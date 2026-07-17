"use client";

import Link from "next/link";
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  Bell,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  CircleDollarSign,
  ClipboardList,
  Clock3,
  Copy,
  Database,
  FileCheck2,
  FileText,
  FolderOpen,
  Gauge,
  HardDrive,
  LayoutDashboard,
  Menu,
  Milestone,
  RefreshCw,
  Search,
  Ship,
  ShieldCheck,
  TableProperties,
  UserRound,
  Warehouse,
  Wheat,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import styles from "./portal.module.css";
import {
  fallbackPortalData,
  PortalActivityRecord,
  PortalDataset,
  PortalDocumentRecord,
  PortalLotRecord,
  PortalMode,
  PortalSchemaEntity,
} from "./portal-data";

type ActiveView = "overview" | "clients" | "requests" | "lots" | "stages" | "finance" | "documents" | "activity" | "schema";
type DetailTab = "overview" | "stages" | "finance" | "documents";

const navigation: Array<{
  group: string;
  items: Array<{ id: ActiveView; label: string; icon: typeof LayoutDashboard; terminalOnly?: boolean }>;
}> = [
  {
    group: "ОПЕРАЦІЇ",
    items: [
      { id: "overview", label: "Операційний центр", icon: LayoutDashboard },
      { id: "clients", label: "Клієнти", icon: Building2, terminalOnly: true },
      { id: "requests", label: "Заявки", icon: ClipboardList },
      { id: "lots", label: "Партії зерна", icon: Wheat },
      { id: "stages", label: "Етапи та строки", icon: Milestone },
    ],
  },
  {
    group: "ОБЛІК",
    items: [
      { id: "finance", label: "Фінанси", icon: CircleDollarSign },
      { id: "documents", label: "Документи", icon: FolderOpen },
      { id: "activity", label: "Журнал подій", icon: Activity },
    ],
  },
  {
    group: "СИСТЕМА",
    items: [{ id: "schema", label: "Структура даних", icon: Database, terminalOnly: true }],
  },
];

const viewCopy: Record<ActiveView, { title: string; description: string }> = {
  overview: { title: "Операційний центр", description: "Єдина картина перевалки, строків і розрахунків" },
  clients: { title: "База клієнтів", description: "Компанії, реквізити, договори та відповідальні менеджери" },
  requests: { title: "Заявки на послуги", description: "Від запиту клієнта до погодженої партії та розрахунку" },
  lots: { title: "Операційна база партій", description: "Фактична вага, поточний етап, строки, судно та фінанси" },
  stages: { title: "Етапи та строки", description: "Планові, прогнозні й фактичні дати кожної операції" },
  finance: { title: "Фінансовий облік", description: "Комерційні пропозиції, рахунки, оплати та залишок" },
  documents: { title: "Документи", description: "Договори, сертифікати, рахунки й акти з версіями" },
  activity: { title: "Журнал подій", description: "Незмінна історія змін статусів, строків і документів" },
  schema: { title: "Структура бази даних", description: "Реальні D1-сутності та зв’язки майбутнього порталу" },
};

const statusMeta: Record<string, { label: string; tone: string }> = {
  planned: { label: "Заплановано", tone: "info" },
  awaiting_arrival: { label: "Очікує прибуття", tone: "neutral" },
  receiving: { label: "Приймання", tone: "info" },
  quality_check: { label: "Контроль якості", tone: "violet" },
  stored: { label: "На зберіганні", tone: "success" },
  loading: { label: "Завантаження", tone: "cyan" },
  completed: { label: "Завершено", tone: "success" },
  blocked: { label: "Заблоковано", tone: "danger" },
  in_progress: { label: "У роботі", tone: "info" },
  scheduled: { label: "Заплановано", tone: "neutral" },
  delayed: { label: "Затримка", tone: "danger" },
  signed: { label: "Підписано", tone: "success" },
  ready: { label: "Готово", tone: "info" },
  awaiting: { label: "Очікує", tone: "warning" },
  processing: { label: "Обробляється", tone: "violet" },
  active: { label: "Активний", tone: "success" },
};

const formatWeight = (kilograms: number) => `${new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 0 }).format(kilograms / 1000)} т`;
const formatMoney = (minor: number) => new Intl.NumberFormat("uk-UA", { style: "currency", currency: "USD" }).format(minor / 100);
const formatDate = (value?: string | null, withTime = false) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("uk-UA", withTime
    ? { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }
    : { day: "2-digit", month: "short", year: "numeric" }).format(date);
};
const formatBytes = (bytes: number) => bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1).replace(".", ",")} МБ` : `${Math.round(bytes / 1000)} КБ`;

type ApiClient = Partial<PortalDataset["clients"][number]> & { outstandingMinor?: number; totalLots?: number };
type ApiSchemaEntity = Partial<PortalSchemaEntity> & { recordCount?: number; fields?: string[] };
type ApiPayload = {
  source?: string;
  generatedAt?: string;
  stats?: Record<string, string | number | boolean>;
  clients?: ApiClient[];
  lots?: Array<Partial<PortalLotRecord>>;
  stagesByLot?: Record<string, Array<Partial<PortalDataset["stagesByLot"][string][number]>>>;
  documents?: Array<Partial<PortalDocumentRecord>>;
  activity?: Array<Partial<PortalActivityRecord>>;
  schemaEntities?: ApiSchemaEntity[];
};

const numeric = (value: unknown, fallback = 0) => typeof value === "number" && Number.isFinite(value) ? value : fallback;

function normalizePortalPayload(input: unknown): PortalDataset {
  const raw = (input && typeof input === "object" ? input : {}) as ApiPayload;
  const lots: PortalLotRecord[] = (raw.lots ?? []).map((lot, index) => ({
    id: lot.id ?? `api-lot-${index}`,
    clientId: lot.clientId ?? "unknown-client",
    clientName: lot.clientName ?? "Клієнт",
    requestNumber: lot.requestNumber ?? "—",
    lotNumber: lot.lotNumber ?? `LOT-${index + 1}`,
    cropType: lot.cropType ?? "Зернова культура",
    cropGrade: lot.cropGrade ?? "—",
    plannedWeightKg: numeric(lot.plannedWeightKg),
    receivedWeightKg: numeric(lot.receivedWeightKg),
    shippedWeightKg: numeric(lot.shippedWeightKg),
    status: lot.status ?? "planned",
    currentStage: lot.currentStage ?? "Заплановано",
    stageProgress: numeric(lot.stageProgress),
    plannedFinishAt: lot.plannedFinishAt ?? "",
    forecastFinishAt: lot.forecastFinishAt ?? lot.plannedFinishAt ?? "",
    vesselName: lot.vesselName ?? "Не призначено",
    warehouseLocation: lot.warehouseLocation ?? "Не призначено",
    quoteTotalMinor: numeric(lot.quoteTotalMinor),
    invoiceBalanceMinor: numeric(lot.invoiceBalanceMinor),
    documentsCount: numeric(lot.documentsCount),
    updatedAt: lot.updatedAt ?? raw.generatedAt ?? new Date().toISOString(),
  }));

  const clients: PortalDataset["clients"] = (raw.clients ?? []).map((client, index) => {
    const clientId = client.id ?? `api-client-${index}`;
    const clientLots = lots.filter((lot) => lot.clientId === clientId);
    return {
      id: clientId,
      displayName: client.displayName ?? client.legalName ?? "Клієнт",
      legalName: client.legalName ?? client.displayName ?? "Клієнт",
      edrpou: client.edrpou ?? "—",
      billingEmail: client.billingEmail ?? "—",
      phone: client.phone ?? "—",
      status: client.status ?? "active",
      activeLots: numeric(client.activeLots, clientLots.filter((lot) => lot.status !== "completed").length),
      totalWeightKg: numeric(client.totalWeightKg, clientLots.reduce((sum, lot) => sum + lot.plannedWeightKg, 0)),
      balanceMinor: numeric(client.balanceMinor, numeric(client.outstandingMinor, clientLots.reduce((sum, lot) => sum + lot.invoiceBalanceMinor, 0))),
    };
  });

  const stagesByLot: PortalDataset["stagesByLot"] = {};
  for (const [lotId, stageRows] of Object.entries(raw.stagesByLot ?? {})) {
    stagesByLot[lotId] = stageRows.map((stage, index) => ({
      id: stage.id ?? `${lotId}-stage-${index + 1}`,
      lotId,
      sequence: numeric(stage.sequence, index + 1),
      name: stage.name ?? `Етап ${index + 1}`,
      status: stage.status ?? "scheduled",
      progressPercent: numeric(stage.progressPercent),
      plannedFinishAt: stage.plannedFinishAt ?? "",
      forecastFinishAt: stage.forecastFinishAt ?? stage.plannedFinishAt ?? "",
      actualFinishAt: stage.actualFinishAt,
      delayReason: stage.delayReason,
    }));
  }

  const documents: PortalDataset["documents"] = (raw.documents ?? []).map((document, index) => ({
    id: document.id ?? `api-document-${index}`,
    clientId: document.clientId ?? "unknown-client",
    clientName: document.clientName ?? clients.find((client) => client.id === document.clientId)?.displayName ?? "Клієнт",
    lotId: document.lotId ?? "",
    title: document.title ?? "Документ",
    documentType: document.documentType ?? "other",
    status: document.status ?? "ready",
    sizeBytes: numeric(document.sizeBytes),
    updatedAt: document.updatedAt ?? raw.generatedAt ?? new Date().toISOString(),
  }));

  const activity: PortalDataset["activity"] = (raw.activity ?? []).map((event, index) => ({
    id: event.id ?? `api-event-${index}`,
    clientId: event.clientId ?? "unknown-client",
    lotId: event.lotId ?? "",
    eventType: event.eventType ?? "system",
    message: event.message ?? "Оновлення даних",
    createdAt: event.createdAt ?? raw.generatedAt ?? new Date().toISOString(),
    visibleToClient: event.visibleToClient ?? true,
  }));

  const fallbackSchema = new Map(fallbackPortalData.schemaEntities.map((entity) => [entity.name, entity]));
  const schemaEntities: PortalSchemaEntity[] = (raw.schemaEntities ?? []).map((entity, index) => {
    const name = entity.name ?? `portal_entity_${index + 1}`;
    const fallback = fallbackSchema.get(name);
    return {
      name,
      label: entity.label ?? fallback?.label ?? name,
      description: entity.description ?? fallback?.description ?? "Структуровані дані порталу",
      rows: numeric(entity.rows, numeric(entity.recordCount)),
      connections: entity.connections ?? fallback?.connections ?? [],
    };
  });

  const stats = raw.stats ?? {};
  return {
    source: "d1",
    generatedAt: raw.generatedAt ?? new Date().toISOString(),
    stats: {
      activeClients: numeric(stats.activeClients, numeric(stats.clients, clients.filter((client) => client.status === "active").length)),
      activeLots: numeric(stats.activeLots, lots.filter((lot) => lot.status !== "completed").length),
      atRisk: numeric(stats.atRisk, lots.filter((lot) => lot.forecastFinishAt > lot.plannedFinishAt).length),
      totalWeightKg: numeric(stats.totalWeightKg, numeric(stats.receivedWeightKg, lots.reduce((sum, lot) => sum + lot.receivedWeightKg, 0))),
      balanceMinor: numeric(stats.balanceMinor, numeric(stats.outstandingMinor, lots.reduce((sum, lot) => sum + lot.invoiceBalanceMinor, 0))),
    },
    clients,
    lots,
    stagesByLot,
    documents,
    activity,
    schemaEntities,
  };
}

function StatusPill({ status, label }: { status: string; label?: string }) {
  const meta = statusMeta[status] ?? { label: label ?? status, tone: "neutral" };
  return <span className={`${styles.statusPill} ${styles[`tone_${meta.tone}`]}`}>{label ?? meta.label}</span>;
}

export default function PortalWorkspace() {
  const [dataset, setDataset] = useState<PortalDataset>(fallbackPortalData);
  const [syncState, setSyncState] = useState<"loading" | "synced" | "fallback">("loading");
  const [mode, setMode] = useState<PortalMode>("terminal");
  const [activeView, setActiveView] = useState<ActiveView>("lots");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedLotId, setSelectedLotId] = useState("lot-0048");
  const [detailTab, setDetailTab] = useState<DetailTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [documentPreview, setDocumentPreview] = useState<PortalDocumentRecord | null>(null);
  const [selectedEntity, setSelectedEntity] = useState<PortalSchemaEntity | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  }, []);

  const refresh = useCallback(async () => {
    setSyncState("loading");
    try {
      const response = await fetch("/api/portal-demo", { cache: "no-store" });
      if (!response.ok) throw new Error("Portal demo API unavailable");
      const next = normalizePortalPayload(await response.json());
      if (!Array.isArray(next.lots) || !Array.isArray(next.clients)) throw new Error("Invalid portal payload");
      setDataset({ ...next, source: "d1" });
      setSyncState("synced");
    } catch {
      setDataset(fallbackPortalData);
      setSyncState("fallback");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/portal-demo", { cache: "no-store", signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Portal demo API unavailable");
        return response.json() as Promise<unknown>;
      })
      .then((payload) => {
        const next = normalizePortalPayload(payload);
        if (!Array.isArray(next.lots) || !Array.isArray(next.clients)) throw new Error("Invalid portal payload");
        setDataset({ ...next, source: "d1" });
        setSyncState("synced");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setDataset(fallbackPortalData);
        setSyncState("fallback");
      });
    return () => controller.abort();
  }, []);

  const clientScopeId = dataset.clients[0]?.id;
  const scopedLots = useMemo(
    () => mode === "client" ? dataset.lots.filter((lot) => lot.clientId === clientScopeId) : dataset.lots,
    [clientScopeId, dataset.lots, mode],
  );
  const scopedDocuments = useMemo(
    () => mode === "client" ? dataset.documents.filter((document) => document.clientId === clientScopeId) : dataset.documents,
    [clientScopeId, dataset.documents, mode],
  );
  const scopedActivity = useMemo(
    () => dataset.activity.filter((event) => (mode === "terminal" || event.clientId === clientScopeId) && (mode === "terminal" || event.visibleToClient)),
    [clientScopeId, dataset.activity, mode],
  );

  const filteredLots = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("uk-UA");
    return scopedLots.filter((lot) => {
      const matchesStatus = statusFilter === "all" || (statusFilter === "risk"
        ? lot.forecastFinishAt > lot.plannedFinishAt
        : statusFilter === "active" ? lot.status !== "completed" : lot.status === statusFilter);
      const haystack = `${lot.lotNumber} ${lot.clientName} ${lot.cropType} ${lot.vesselName} ${lot.currentStage}`.toLocaleLowerCase("uk-UA");
      return matchesStatus && (!normalized || haystack.includes(normalized));
    });
  }, [query, scopedLots, statusFilter]);

  const selectedLot = scopedLots.find((lot) => lot.id === selectedLotId) ?? filteredLots[0] ?? scopedLots[0];
  const selectedStages = selectedLot ? dataset.stagesByLot[selectedLot.id] ?? [] : [];
  const selectedDocuments = selectedLot ? scopedDocuments.filter((document) => document.lotId === selectedLot.id) : [];

  const switchMode = (next: PortalMode) => {
    setMode(next);
    if (next === "client" && (activeView === "clients" || activeView === "schema")) setActiveView("lots");
    setStatusFilter("all");
    setQuery("");
    setSidebarOpen(false);
  };

  const selectView = (view: ActiveView) => {
    setActiveView(view);
    setSidebarOpen(false);
  };

  const exportLots = () => {
    const rows = [
      ["Номер", "Клієнт", "Культура", "План, т", "Прийнято, т", "Етап", "Статус", "Прогноз завершення"],
      ...filteredLots.map((lot) => [
        lot.lotNumber,
        lot.clientName,
        `${lot.cropType} ${lot.cropGrade}`,
        String(lot.plannedWeightKg / 1000),
        String(lot.receivedWeightKg / 1000),
        lot.currentStage,
        statusMeta[lot.status]?.label ?? lot.status,
        formatDate(lot.forecastFinishAt),
      ]),
    ];
    const csv = `\uFEFF${rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(";")).join("\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `novex-terminal-lots-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    notify("Таблицю партій завантажено у CSV");
  };

  const copyLotNumber = async () => {
    if (!selectedLot) return;
    try {
      await navigator.clipboard.writeText(selectedLot.lotNumber);
      notify(`Номер ${selectedLot.lotNumber} скопійовано`);
    } catch {
      notify(`Номер партії: ${selectedLot.lotNumber}`);
    }
  };

  const activeStats = useMemo(() => {
    const lots = scopedLots.filter((lot) => lot.status !== "completed");
    return {
      activeLots: lots.length,
      received: scopedLots.reduce((sum, lot) => sum + lot.receivedWeightKg, 0),
      atRisk: lots.filter((lot) => lot.forecastFinishAt > lot.plannedFinishAt).length,
      balance: scopedLots.reduce((sum, lot) => sum + lot.invoiceBalanceMinor, 0),
    };
  }, [scopedLots]);

  return (
    <div className={styles.portalShell}>
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ""}`} aria-label="Навігація порталу">
        <div className={styles.brandBlock}>
          <div className={styles.brandLogo} role="img" aria-label="Novex Terminal" />
          <button className={styles.sidebarClose} onClick={() => setSidebarOpen(false)} aria-label="Закрити меню"><X size={20} /></button>
          <div className={styles.productLabel}><Database size={13} /> CLIENT DATA HUB</div>
        </div>

        <div className={styles.modeSwitch} aria-label="Режим перегляду">
          <button className={mode === "terminal" ? styles.modeActive : ""} onClick={() => switchMode("terminal")}>
            <ShieldCheck size={15} /> Novex
          </button>
          <button className={mode === "client" ? styles.modeActive : ""} onClick={() => switchMode("client")}>
            <UserRound size={15} /> Клієнт
          </button>
        </div>

        <nav className={styles.portalNav}>
          {navigation.map((section) => {
            const items = section.items.filter((item) => mode === "terminal" || !item.terminalOnly);
            if (!items.length) return null;
            return (
              <div className={styles.navGroup} key={section.group}>
                <span className={styles.navGroupLabel}>{section.group}</span>
                {items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button key={item.id} className={activeView === item.id ? styles.navActive : ""} onClick={() => selectView(item.id)}>
                      <Icon size={18} />
                      <span>{item.label}</span>
                      {item.id === "lots" && <b>{scopedLots.length}</b>}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.databaseState}>
            <span className={syncState === "synced" ? styles.liveDot : styles.demoDot} />
            <div><b>{syncState === "synced" ? "D1 синхронізовано" : syncState === "loading" ? "Синхронізація…" : "Резервне демо"}</b><small>{dataset.schemaEntities.length} сутностей · R2 документи</small></div>
          </div>
          <Link href="/" className={styles.backToSite}>Повернутися на сайт <ArrowRight size={15} /></Link>
        </div>
      </aside>

      {sidebarOpen && <button className={styles.sidebarBackdrop} onClick={() => setSidebarOpen(false)} aria-label="Закрити навігацію" />}

      <div className={styles.portalMain}>
        <header className={styles.topbar}>
          <button className={styles.menuButton} onClick={() => setSidebarOpen(true)} aria-label="Відкрити меню"><Menu size={21} /></button>
          <div className={styles.breadcrumbs}><span>Novex Data Hub</span><b>/</b><strong>{viewCopy[activeView].title}</strong></div>
          <div className={styles.topbarActions}>
            <span className={styles.demoBadge}>ДЕМОНСТРАЦІЙНИЙ РЕЖИМ</span>
            <button onClick={() => selectView("activity")} className={styles.iconButton} aria-label="Відкрити події"><Bell size={19} /><i>3</i></button>
            <button className={styles.profileButton} onClick={() => notify(mode === "terminal" ? "Профіль: Операційний менеджер" : "Профіль: ТОВ «AgroTrade»") }>
              <span>{mode === "terminal" ? "НТ" : "AT"}</span>
              <div><b>{mode === "terminal" ? "Наталія Ткаченко" : "Олександр Коваленко"}</b><small>{mode === "terminal" ? "Операційний менеджер" : "ТОВ «AgroTrade»"}</small></div>
              <ChevronDown size={15} />
            </button>
          </div>
        </header>

        <main className={styles.workspace}>
          <section className={styles.workspaceHeading}>
            <div>
              <div className={styles.eyebrow}><TableProperties size={14} /> {mode === "terminal" ? "ОПЕРАЦІЙНА БАЗА NOVEX" : "КАБІНЕТ КЛІЄНТА"}</div>
              <h1>{viewCopy[activeView].title}</h1>
              <p>{viewCopy[activeView].description}</p>
            </div>
            <div className={styles.headingActions}>
              <button className={styles.secondaryButton} onClick={() => void refresh()} disabled={syncState === "loading"}><RefreshCw size={17} className={syncState === "loading" ? styles.spin : ""} /> Оновити</button>
              <button className={styles.primaryButton} onClick={exportLots}><ArrowDownToLine size={17} /> Експорт CSV</button>
            </div>
          </section>

          <section className={styles.kpiGrid} aria-label="Ключові показники">
            <article className={styles.kpiCard}>
              <span className={`${styles.kpiIcon} ${styles.iconBlue}`}><Ship size={20} /></span>
              <div><small>Активні партії</small><strong>{activeStats.activeLots}</strong><p>{mode === "terminal" ? `${dataset.clients.length} компанії у базі` : "партії вашої компанії"}</p></div>
              <i className={styles.kpiTrend}>+2 за тиждень</i>
            </article>
            <article className={styles.kpiCard}>
              <span className={`${styles.kpiIcon} ${styles.iconCyan}`}><Gauge size={20} /></span>
              <div><small>Прийнято зерна</small><strong>{formatWeight(activeStats.received)}</strong><p>фактична вага з D1</p></div>
              <i className={styles.kpiTrend}>97,2% плану</i>
            </article>
            <article className={styles.kpiCard}>
              <span className={`${styles.kpiIcon} ${activeStats.atRisk ? styles.iconAmber : styles.iconGreen}`}><CalendarClock size={20} /></span>
              <div><small>Потребують уваги</small><strong>{activeStats.atRisk}</strong><p>прогноз пізніше плану</p></div>
              <i className={activeStats.atRisk ? styles.kpiWarning : styles.kpiTrend}>{activeStats.atRisk ? "Перевірити" : "За планом"}</i>
            </article>
            <article className={styles.kpiCard}>
              <span className={`${styles.kpiIcon} ${styles.iconViolet}`}><CircleDollarSign size={20} /></span>
              <div><small>Залишок до сплати</small><strong>{formatMoney(activeStats.balance)}</strong><p>за активними рахунками</p></div>
              <i className={styles.kpiTrend}>USD</i>
            </article>
          </section>

          {activeView === "overview" && <OverviewView lots={scopedLots} activity={scopedActivity} onSelectLot={(id) => { setSelectedLotId(id); setActiveView("lots"); }} />}
          {activeView === "clients" && <ClientsView dataset={dataset} onOpen={(clientId) => { const lot = dataset.lots.find((item) => item.clientId === clientId); if (lot) setSelectedLotId(lot.id); setActiveView("lots"); }} />}
          {activeView === "requests" && <RequestsView lots={filteredLots} onOpen={(id) => { setSelectedLotId(id); setActiveView("lots"); }} />}
          {activeView === "lots" && (
            <LotsWorkspace
              lots={filteredLots}
              selectedLot={selectedLot}
              stages={selectedStages}
              documents={selectedDocuments}
              query={query}
              statusFilter={statusFilter}
              detailTab={detailTab}
              onQueryChange={setQuery}
              onFilterChange={setStatusFilter}
              onSelectLot={(id) => { setSelectedLotId(id); setDetailTab("overview"); }}
              onDetailTabChange={setDetailTab}
              onCopy={copyLotNumber}
              onPreviewDocument={setDocumentPreview}
              onPrint={() => window.print()}
            />
          )}
          {activeView === "stages" && <StagesView lots={scopedLots} stagesByLot={dataset.stagesByLot} onOpen={(id) => { setSelectedLotId(id); setDetailTab("stages"); setActiveView("lots"); }} />}
          {activeView === "finance" && <FinanceView lots={scopedLots} onOpen={(id) => { setSelectedLotId(id); setDetailTab("finance"); setActiveView("lots"); }} />}
          {activeView === "documents" && <DocumentsView documents={scopedDocuments} onPreview={setDocumentPreview} />}
          {activeView === "activity" && <ActivityView activity={scopedActivity} lots={dataset.lots} />}
          {activeView === "schema" && <SchemaView entities={dataset.schemaEntities} selected={selectedEntity} onSelect={setSelectedEntity} />}
        </main>
      </div>

      {documentPreview && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={() => setDocumentPreview(null)}>
          <section className={styles.documentModal} role="dialog" aria-modal="true" aria-labelledby="document-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className={styles.modalClose} onClick={() => setDocumentPreview(null)} aria-label="Закрити"><X size={20} /></button>
            <span className={`${styles.largeDocumentIcon} ${styles.iconBlue}`}><FileText size={27} /></span>
            <div><span className={styles.modalEyebrow}>МЕТАДАНІ З D1 · ФАЙЛ У R2</span><h2 id="document-title">{documentPreview.title}</h2><p>У робочій версії файл відкриється через захищений маршрут після перевірки компанії та ролі.</p></div>
            <dl className={styles.documentMeta}>
              <div><dt>Тип</dt><dd>{documentPreview.documentType}</dd></div>
              <div><dt>Статус</dt><dd><StatusPill status={documentPreview.status} /></dd></div>
              <div><dt>Розмір</dt><dd>{formatBytes(documentPreview.sizeBytes)}</dd></div>
              <div><dt>Партія</dt><dd>{dataset.lots.find((lot) => lot.id === documentPreview.lotId)?.lotNumber ?? "—"}</dd></div>
              <div><dt>Оновлено</dt><dd>{formatDate(documentPreview.updatedAt, true)}</dd></div>
              <div><dt>Власник</dt><dd>{documentPreview.clientName}</dd></div>
            </dl>
            <div className={styles.modalActions}>
              <button className={styles.secondaryButton} onClick={() => { void navigator.clipboard?.writeText(documentPreview.title); notify("Назву документа скопійовано"); }}><Copy size={16} /> Скопіювати назву</button>
              <button className={styles.primaryButton} onClick={() => setDocumentPreview(null)}>Готово</button>
            </div>
          </section>
        </div>
      )}

      {toast && <div className={styles.toast} role="status"><CheckCircle2 size={18} /> {toast}</div>}
    </div>
  );
}

function OverviewView({ lots, activity, onSelectLot }: { lots: PortalLotRecord[]; activity: PortalActivityRecord[]; onSelectLot: (id: string) => void }) {
  return (
    <div className={styles.overviewGrid}>
      <section className={styles.panel}>
        <div className={styles.panelHeading}><div><span>ЖИВА ОПЕРАЦІЙНА ЧЕРГА</span><h2>Найближчі операції</h2></div><Ship size={20} /></div>
        <div className={styles.queueList}>
          {lots.filter((lot) => lot.status !== "completed").slice(0, 4).map((lot) => (
            <button key={lot.id} onClick={() => onSelectLot(lot.id)}>
              <span className={styles.queueTime}>{formatDate(lot.forecastFinishAt)}</span>
              <span className={styles.queueLine}><i /><b>{lot.lotNumber}</b><small>{lot.currentStage}</small></span>
              <span className={styles.queueCrop}>{lot.cropType}<ArrowRight size={15} /></span>
            </button>
          ))}
        </div>
      </section>
      <section className={styles.panel}>
        <div className={styles.panelHeading}><div><span>ОСТАННІ ЗМІНИ</span><h2>Потік подій</h2></div><Activity size={20} /></div>
        <div className={styles.activityCompact}>
          {activity.slice(0, 5).map((event) => <div key={event.id}><span><Check size={14} /></span><p><b>{event.message}</b><small>{formatDate(event.createdAt, true)}</small></p></div>)}
        </div>
      </section>
    </div>
  );
}

function ClientsView({ dataset, onOpen }: { dataset: PortalDataset; onOpen: (id: string) => void }) {
  return (
    <section className={styles.panel}>
      <div className={styles.tableToolbar}><div><span>portal_clients</span><b>{dataset.clients.length} записи</b></div><label><Search size={17} /><input placeholder="Пошук компанії або ЄДРПОУ" /></label></div>
      <div className={styles.clientGrid}>
        {dataset.clients.map((client, index) => (
          <button className={styles.clientCard} key={client.id} onClick={() => onOpen(client.id)}>
            <span className={`${styles.clientMonogram} ${styles[`monogram_${index % 3}`]}`}>{client.displayName.replace(/[^A-ZА-ЯІЇЄ]/gi, "").slice(0, 2).toUpperCase()}</span>
            <div className={styles.clientTitle}><b>{client.displayName}</b><small>ЄДРПОУ {client.edrpou}</small></div>
            <StatusPill status={client.status} />
            <dl><div><dt>Активні партії</dt><dd>{client.activeLots}</dd></div><div><dt>Обсяг</dt><dd>{formatWeight(client.totalWeightKg)}</dd></div><div><dt>Баланс</dt><dd>{formatMoney(client.balanceMinor)}</dd></div></dl>
            <span className={styles.clientContact}>{client.billingEmail}<ArrowRight size={15} /></span>
          </button>
        ))}
      </div>
    </section>
  );
}

function RequestsView({ lots, onOpen }: { lots: PortalLotRecord[]; onOpen: (id: string) => void }) {
  return (
    <section className={styles.panel}>
      <div className={styles.panelHeading}><div><span>portal_service_requests</span><h2>Заявки, пов’язані з партіями</h2></div><ClipboardList size={21} /></div>
      <div className={styles.requestList}>
        {lots.map((lot) => (
          <button key={lot.id} onClick={() => onOpen(lot.id)}>
            <span className={styles.requestIcon}><ClipboardList size={19} /></span>
            <div><b>{lot.requestNumber}</b><small>{lot.clientName} · Перевалка зерна</small></div>
            <div><b>{lot.cropType}, {formatWeight(lot.plannedWeightKg)}</b><small>Пов’язана партія {lot.lotNumber}</small></div>
            <StatusPill status={lot.status} />
            <ArrowRight size={17} />
          </button>
        ))}
      </div>
    </section>
  );
}

type LotsWorkspaceProps = {
  lots: PortalLotRecord[];
  selectedLot?: PortalLotRecord;
  stages: PortalDataset["stagesByLot"][string];
  documents: PortalDocumentRecord[];
  query: string;
  statusFilter: string;
  detailTab: DetailTab;
  onQueryChange: (value: string) => void;
  onFilterChange: (value: string) => void;
  onSelectLot: (id: string) => void;
  onDetailTabChange: (tab: DetailTab) => void;
  onCopy: () => void;
  onPreviewDocument: (document: PortalDocumentRecord) => void;
  onPrint: () => void;
};

function LotsWorkspace(props: LotsWorkspaceProps) {
  const { lots, selectedLot, stages, documents, query, statusFilter, detailTab } = props;
  return (
    <div className={styles.databaseWorkspace}>
      <section className={styles.tablePanel}>
        <div className={styles.tableToolbar}>
          <div><span><HardDrive size={14} /> portal_cargo_lots</span><b>{lots.length} записів у представленні</b></div>
          <label><Search size={17} /><input value={query} onChange={(event) => props.onQueryChange(event.target.value)} placeholder="Номер, клієнт, культура, судно…" /></label>
        </div>
        <div className={styles.filterBar}>
          {[
            ["all", "Усі"],
            ["active", "Активні"],
            ["risk", "Ризик строку"],
            ["stored", "Зберігання"],
            ["loading", "Завантаження"],
            ["completed", "Завершені"],
          ].map(([value, label]) => <button key={value} className={statusFilter === value ? styles.filterActive : ""} onClick={() => props.onFilterChange(value)}>{label}{value === "risk" && <i>{lots.filter((lot) => lot.forecastFinishAt > lot.plannedFinishAt).length}</i>}</button>)}
        </div>
        <div className={styles.tableScroll}>
          <table className={styles.dataTable}>
            <thead><tr><th>Партія</th><th>Клієнт / культура</th><th>Вага</th><th>Поточний етап</th><th>Прогрес</th><th>Прогноз</th><th>Статус</th><th aria-label="Дії" /></tr></thead>
            <tbody>
              {lots.map((lot) => {
                const selected = selectedLot?.id === lot.id;
                const late = lot.forecastFinishAt > lot.plannedFinishAt;
                return (
                  <tr key={lot.id} className={selected ? styles.rowSelected : ""} onClick={() => props.onSelectLot(lot.id)} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") props.onSelectLot(lot.id); }}>
                    <td><b className={styles.lotNumber}>{lot.lotNumber}</b><small>{lot.requestNumber}</small></td>
                    <td><b>{lot.clientName}</b><small><Wheat size={13} /> {lot.cropType} · {lot.cropGrade}</small></td>
                    <td><b>{formatWeight(lot.receivedWeightKg)}</b><small>із {formatWeight(lot.plannedWeightKg)}</small></td>
                    <td><b>{lot.currentStage}</b><small><Warehouse size={13} /> {lot.warehouseLocation}</small></td>
                    <td><div className={styles.tableProgress}><span><i style={{ width: `${lot.stageProgress}%` }} /></span><b>{lot.stageProgress}%</b></div></td>
                    <td><b className={late ? styles.lateText : ""}>{formatDate(lot.forecastFinishAt)}</b><small>{late ? <><CircleAlert size={13} /> +2 дні до плану</> : <><CheckCircle2 size={13} /> За планом</>}</small></td>
                    <td><StatusPill status={lot.status} /></td>
                    <td><ArrowRight size={17} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!lots.length && <div className={styles.emptyState}><Search size={28} /><b>Записів не знайдено</b><p>Змініть пошуковий запит або фільтр.</p></div>}
        </div>
        <div className={styles.tableFooter}><span>Показано {lots.length} записів</span><span><Database size={13} /> Представлення <b>v_portal_dashboard</b></span></div>
      </section>

      {selectedLot && (
        <aside className={styles.detailPanel} aria-label={`Деталі партії ${selectedLot.lotNumber}`}>
          <div className={styles.detailCover}>
            <div><span>ПАРТІЯ ЗЕРНА</span><h2>{selectedLot.lotNumber}</h2><p>{selectedLot.cropType} · {selectedLot.cropGrade}</p></div>
            <StatusPill status={selectedLot.status} />
            <div className={styles.detailProgress}><span><i style={{ width: `${selectedLot.stageProgress}%` }} /></span><b>{selectedLot.stageProgress}%</b></div>
          </div>
          <div className={styles.detailTabs} role="tablist">
            {(["overview", "stages", "finance", "documents"] as DetailTab[]).map((tab) => <button key={tab} role="tab" aria-selected={detailTab === tab} className={detailTab === tab ? styles.detailTabActive : ""} onClick={() => props.onDetailTabChange(tab)}>{({ overview: "Огляд", stages: "Етапи", finance: "Фінанси", documents: "Файли" } as Record<DetailTab, string>)[tab]}</button>)}
          </div>
          <div className={styles.detailBody}>
            {detailTab === "overview" && <LotOverview lot={selectedLot} />}
            {detailTab === "stages" && <StageTimeline stages={stages} />}
            {detailTab === "finance" && <LotFinance lot={selectedLot} />}
            {detailTab === "documents" && <LotDocuments documents={documents} onPreview={props.onPreviewDocument} />}
          </div>
          <div className={styles.detailActions}><button onClick={props.onCopy}><Copy size={15} /> Копіювати номер</button><button onClick={props.onPrint}><FileCheck2 size={15} /> Звіт</button></div>
        </aside>
      )}
    </div>
  );
}

function LotOverview({ lot }: { lot: PortalLotRecord }) {
  const completion = Math.round((lot.receivedWeightKg / Math.max(lot.plannedWeightKg, 1)) * 100);
  return (
    <div className={styles.detailStack}>
      <div className={styles.entityPath}><Database size={14} /><span>portal_clients</span><ArrowRight size={13} /><span>portal_service_requests</span><ArrowRight size={13} /><b>portal_cargo_lots</b></div>
      <section className={styles.detailSection}><h3>Клієнт і логістика</h3><dl className={styles.keyValues}><div><dt>Клієнт</dt><dd>{lot.clientName}</dd></div><div><dt>Судно</dt><dd>{lot.vesselName}</dd></div><div><dt>Розміщення</dt><dd>{lot.warehouseLocation}</dd></div><div><dt>Прогноз</dt><dd>{formatDate(lot.forecastFinishAt)}</dd></div></dl></section>
      <section className={styles.detailSection}><div className={styles.sectionRow}><h3>Фактична вага</h3><b>{completion}%</b></div><div className={styles.weightBar}><i style={{ width: `${Math.min(completion, 100)}%` }} /></div><div className={styles.weightValues}><span><small>Прийнято</small><b>{formatWeight(lot.receivedWeightKg)}</b></span><span><small>План</small><b>{formatWeight(lot.plannedWeightKg)}</b></span><span><small>Відвантажено</small><b>{formatWeight(lot.shippedWeightKg)}</b></span></div></section>
      <section className={styles.nextAction}><span><CalendarClock size={18} /></span><div><small>ПОТОЧНИЙ ЕТАП</small><b>{lot.currentStage}</b><p>Планове завершення: {formatDate(lot.plannedFinishAt)}</p></div></section>
    </div>
  );
}

function StageTimeline({ stages }: { stages: PortalDataset["stagesByLot"][string] }) {
  return (
    <div className={styles.stageTimeline}>
      {stages.map((stage, index) => (
        <div key={stage.id} className={`${styles.stageRow} ${styles[`stage_${stage.status}`]}`}>
          <div className={styles.stageRail}><span>{stage.status === "completed" ? <Check size={14} /> : stage.status === "delayed" ? <CircleAlert size={14} /> : index + 1}</span>{index < stages.length - 1 && <i />}</div>
          <div><b>{stage.name}</b><small>{stage.status === "completed" ? `Факт: ${formatDate(stage.actualFinishAt)}` : `План: ${formatDate(stage.plannedFinishAt)}`}</small>{stage.delayReason && <p>{stage.delayReason}</p>}</div>
          <StatusPill status={stage.status} />
        </div>
      ))}
    </div>
  );
}

function LotFinance({ lot }: { lot: PortalLotRecord }) {
  const paid = Math.max(lot.quoteTotalMinor - lot.invoiceBalanceMinor, 0);
  return (
    <div className={styles.detailStack}>
      <section className={styles.financeHero}><small>ПОПЕРЕДНІЙ РОЗРАХУНОК</small><strong>{formatMoney(lot.quoteTotalMinor)}</strong><p>Погоджена ревізія комерційної пропозиції</p></section>
      <section className={styles.detailSection}><h3>Стан розрахунків</h3><dl className={styles.financeBreakdown}><div><dt>Нараховано</dt><dd>{formatMoney(lot.quoteTotalMinor)}</dd></div><div><dt>Сплачено</dt><dd className={styles.successText}>{formatMoney(paid)}</dd></div><div><dt>Залишок</dt><dd>{formatMoney(lot.invoiceBalanceMinor)}</dd></div></dl><div className={styles.weightBar}><i style={{ width: `${Math.round((paid / Math.max(lot.quoteTotalMinor, 1)) * 100)}%` }} /></div></section>
      <p className={styles.infoNote}><ShieldCheck size={16} /> Суми зберігаються у D1 цілими числами в центах. Прийнята пропозиція не переписується — зміна створює нову ревізію.</p>
    </div>
  );
}

function LotDocuments({ documents, onPreview }: { documents: PortalDocumentRecord[]; onPreview: (document: PortalDocumentRecord) => void }) {
  return <div className={styles.lotDocuments}>{documents.length ? documents.map((document) => <button key={document.id} onClick={() => onPreview(document)}><span><FileText size={18} /></span><div><b>{document.title}</b><small>{formatBytes(document.sizeBytes)} · {formatDate(document.updatedAt)}</small></div><StatusPill status={document.status} /></button>) : <div className={styles.emptyMini}><FolderOpen size={25} /><b>Файлів ще немає</b></div>}</div>;
}

function StagesView({ lots, stagesByLot, onOpen }: { lots: PortalLotRecord[]; stagesByLot: PortalDataset["stagesByLot"]; onOpen: (id: string) => void }) {
  return (
    <section className={styles.panel}>
      <div className={styles.panelHeading}><div><span>portal_lot_stages</span><h2>Контроль строків по партіях</h2></div><Milestone size={21} /></div>
      <div className={styles.stageBoard}>
        {lots.filter((lot) => lot.status !== "completed").map((lot) => {
          const stages = stagesByLot[lot.id] ?? [];
          return <button key={lot.id} onClick={() => onOpen(lot.id)}><div className={styles.stageBoardTitle}><span><b>{lot.lotNumber}</b><small>{lot.clientName} · {lot.cropType}</small></span><StatusPill status={lot.status} /></div><div className={styles.stageDots}>{stages.map((stage) => <i key={stage.id} className={styles[`dot_${stage.status}`]} title={stage.name} />)}</div><div className={styles.stageBoardMeta}><span>Зараз: <b>{lot.currentStage}</b></span><span className={lot.forecastFinishAt > lot.plannedFinishAt ? styles.lateText : ""}>{formatDate(lot.forecastFinishAt)}</span></div></button>;
        })}
      </div>
    </section>
  );
}

function FinanceView({ lots, onOpen }: { lots: PortalLotRecord[]; onOpen: (id: string) => void }) {
  const total = lots.reduce((sum, lot) => sum + lot.quoteTotalMinor, 0);
  const balance = lots.reduce((sum, lot) => sum + lot.invoiceBalanceMinor, 0);
  return (
    <div className={styles.financePage}>
      <section className={styles.financeOverview}><div><small>ЗАГАЛЬНА ВАРТІСТЬ</small><strong>{formatMoney(total)}</strong><span>за представленими партіями</span></div><div><small>СПЛАЧЕНО</small><strong>{formatMoney(total - balance)}</strong><span className={styles.successText}>платежі підтверджено</span></div><div><small>ЗАЛИШОК</small><strong>{formatMoney(balance)}</strong><span>активні рахунки</span></div></section>
      <section className={styles.panel}><div className={styles.panelHeading}><div><span>portal_price_quotes + portal_invoices</span><h2>Розрахунки за партіями</h2></div><CircleDollarSign size={21} /></div><div className={styles.financeRows}>{lots.map((lot) => <button key={lot.id} onClick={() => onOpen(lot.id)}><div><b>{lot.lotNumber}</b><small>{lot.clientName}</small></div><span>{formatWeight(lot.receivedWeightKg)}</span><div><small>Пропозиція</small><b>{formatMoney(lot.quoteTotalMinor)}</b></div><div><small>До сплати</small><b className={lot.invoiceBalanceMinor ? styles.lateText : styles.successText}>{formatMoney(lot.invoiceBalanceMinor)}</b></div><ArrowRight size={17} /></button>)}</div></section>
    </div>
  );
}

function DocumentsView({ documents, onPreview }: { documents: PortalDocumentRecord[]; onPreview: (document: PortalDocumentRecord) => void }) {
  return (
    <section className={styles.panel}>
      <div className={styles.panelHeading}><div><span>D1 МЕТАДАНІ · R2 ФАЙЛИ</span><h2>Документи та версії</h2></div><FolderOpen size={21} /></div>
      <div className={styles.documentGrid}>{documents.map((document) => <button key={document.id} onClick={() => onPreview(document)}><span className={`${styles.documentIcon} ${styles.iconBlue}`}><FileText size={22} /></span><div><b>{document.title}</b><small>{document.clientName}</small><p>{document.documentType} · {formatBytes(document.sizeBytes)}</p></div><StatusPill status={document.status} /><ArrowRight size={17} /></button>)}</div>
    </section>
  );
}

function ActivityView({ activity, lots }: { activity: PortalActivityRecord[]; lots: PortalLotRecord[] }) {
  return (
    <section className={styles.panel}>
      <div className={styles.panelHeading}><div><span>portal_activity_events</span><h2>Незмінна історія операцій</h2></div><ShieldCheck size={21} /></div>
      <div className={styles.activityTable}>{activity.map((event) => { const lot = lots.find((item) => item.id === event.lotId); return <article key={event.id}><span className={styles.eventIcon}>{event.eventType.includes("deadline") ? <Clock3 size={18} /> : event.eventType.includes("document") ? <FileText size={18} /> : <CheckCircle2 size={18} />}</span><div><b>{event.message}</b><small>{lot?.lotNumber ?? "Системна подія"} · {formatDate(event.createdAt, true)}</small></div><StatusPill status={event.eventType.includes("deadline") ? "delayed" : "completed"} label={event.eventType.includes("deadline") ? "Строк змінено" : "Записано"} /></article>; })}</div>
    </section>
  );
}

function SchemaView({ entities, selected, onSelect }: { entities: PortalSchemaEntity[]; selected: PortalSchemaEntity | null; onSelect: (entity: PortalSchemaEntity) => void }) {
  const entityMap = new Map(entities.map((entity) => [entity.name, entity]));
  return (
    <div className={styles.schemaLayout}>
      <section className={styles.panel}>
        <div className={styles.panelHeading}><div><span>CLOUDFLARE D1 · SQLITE</span><h2>Сутності робочої бази</h2></div><Database size={21} /></div>
        <p className={styles.schemaIntro}>Це не декоративна схема: ці таблиці створюються у D1. Кожний бізнес-запис містить <code>client_id</code>, а документи зберігають у D1 лише захищені метадані файлів із R2.</p>
        <div className={styles.schemaGrid}>{entities.map((entity) => <button key={entity.name} className={selected?.name === entity.name ? styles.schemaSelected : ""} onClick={() => onSelect(entity)}><span><Database size={17} /></span><div><b>{entity.label}</b><code>{entity.name}</code><p>{entity.description}</p></div><i>{entity.rows}</i></button>)}</div>
      </section>
      <aside className={styles.schemaDetail}>
        {selected ? <><span className={styles.largeDatabaseIcon}><Database size={25} /></span><small>ВИБРАНА СУТНІСТЬ</small><h2>{selected.label}</h2><code>{selected.name}</code><p>{selected.description}</p><dl><div><dt>Демо-записів</dt><dd>{selected.rows}</dd></div><div><dt>Сховище</dt><dd>Cloudflare D1</dd></div><div><dt>Ізоляція</dt><dd>client_id</dd></div></dl><h3>Пов’язані таблиці</h3><div className={styles.relationList}>{selected.connections.map((name) => <button key={name} onClick={() => { const entity = entityMap.get(name); if (entity) onSelect(entity); }}><TableProperties size={14} /> {name}</button>)}</div></> : <><span className={styles.largeDatabaseIcon}><TableProperties size={25} /></span><small>СТРУКТУРА ДАНИХ</small><h2>{entities.length} сутностей</h2><p>Оберіть таблицю, щоб побачити її призначення та зв’язки.</p><div className={styles.schemaLegend}><span><i className={styles.liveDot} /> D1 — структуровані дані</span><span><i className={styles.r2Dot} /> R2 — приватні файли</span></div></>}
      </aside>
    </div>
  );
}
