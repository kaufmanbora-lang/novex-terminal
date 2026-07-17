export type PortalMode = "terminal" | "client";

export type PortalClientRecord = {
  id: string;
  displayName: string;
  legalName: string;
  edrpou: string;
  billingEmail: string;
  phone: string;
  status: string;
  activeLots: number;
  totalWeightKg: number;
  balanceMinor: number;
};

export type PortalStageRecord = {
  id: string;
  lotId: string;
  sequence: number;
  name: string;
  status: string;
  progressPercent: number;
  plannedFinishAt: string;
  forecastFinishAt: string;
  actualFinishAt?: string | null;
  delayReason?: string | null;
};

export type PortalLotRecord = {
  id: string;
  clientId: string;
  clientName: string;
  requestNumber: string;
  lotNumber: string;
  cropType: string;
  cropGrade: string;
  plannedWeightKg: number;
  receivedWeightKg: number;
  shippedWeightKg: number;
  status: string;
  currentStage: string;
  stageProgress: number;
  plannedFinishAt: string;
  forecastFinishAt: string;
  vesselName: string;
  warehouseLocation: string;
  quoteTotalMinor: number;
  invoiceBalanceMinor: number;
  documentsCount: number;
  updatedAt: string;
};

export type PortalDocumentRecord = {
  id: string;
  clientId: string;
  clientName: string;
  lotId: string;
  title: string;
  documentType: string;
  status: string;
  sizeBytes: number;
  updatedAt: string;
};

export type PortalActivityRecord = {
  id: string;
  clientId: string;
  lotId: string;
  eventType: string;
  message: string;
  createdAt: string;
  visibleToClient: boolean;
};

export type PortalSchemaEntity = {
  name: string;
  label: string;
  description: string;
  rows: number;
  connections: string[];
};

export type PortalDataset = {
  source: "d1" | "demo-fallback";
  generatedAt: string;
  stats: {
    activeClients: number;
    activeLots: number;
    atRisk: number;
    totalWeightKg: number;
    balanceMinor: number;
  };
  clients: PortalClientRecord[];
  lots: PortalLotRecord[];
  stagesByLot: Record<string, PortalStageRecord[]>;
  documents: PortalDocumentRecord[];
  activity: PortalActivityRecord[];
  schemaEntities: PortalSchemaEntity[];
};

const stages = (lotId: string, activeIndex: number, delayed = false): PortalStageRecord[] => {
  const names = [
    "Заявку отримано",
    "Обсяг і тариф погоджено",
    "Транспорт прибув",
    "Лабораторний контроль",
    "Зерно прийнято",
    "Зберігання",
    "Завантаження на судно",
    "Документи оформлено",
  ];

  return names.map((name, index) => ({
    id: `${lotId}-stage-${index + 1}`,
    lotId,
    sequence: index + 1,
    name,
    status: index < activeIndex ? "completed" : index === activeIndex ? (delayed ? "delayed" : "in_progress") : "scheduled",
    progressPercent: index < activeIndex ? 100 : index === activeIndex ? (delayed ? 35 : 62) : 0,
    plannedFinishAt: `2026-08-${String(15 + index).padStart(2, "0")}T15:00:00.000Z`,
    forecastFinishAt: `2026-08-${String(15 + index + (delayed && index >= activeIndex ? 2 : 0)).padStart(2, "0")}T15:00:00.000Z`,
    actualFinishAt: index < activeIndex ? `2026-08-${String(15 + index).padStart(2, "0")}T13:30:00.000Z` : null,
    delayReason: delayed && index === activeIndex ? "Очікується прибуття двох вагонів" : null,
  }));
};

export const fallbackPortalData: PortalDataset = {
  source: "demo-fallback",
  generatedAt: "2026-07-12T09:42:00.000Z",
  stats: {
    activeClients: 3,
    activeLots: 5,
    atRisk: 1,
    totalWeightKg: 17_912_000,
    balanceMinor: 3_677_612,
  },
  clients: [
    {
      id: "client-agrotrade",
      displayName: "ТОВ «AgroTrade»",
      legalName: "Товариство з обмеженою відповідальністю «Агротрейд Південь»",
      edrpou: "41826390",
      billingEmail: "finance@agrotrade.ua",
      phone: "+380 67 310 44 82",
      status: "active",
      activeLots: 2,
      totalWeightKg: 8_200_000,
      balanceMinor: 2_318_112,
    },
    {
      id: "client-dniprograin",
      displayName: "ПП «Dnipro Grain»",
      legalName: "Приватне підприємство «Дніпро Грейн»",
      edrpou: "39216407",
      billingEmail: "office@dniprograin.ua",
      phone: "+380 50 715 92 10",
      status: "active",
      activeLots: 2,
      totalWeightKg: 6_962_000,
      balanceMinor: 1_359_500,
    },
    {
      id: "client-blacksea",
      displayName: "ТОВ «Black Sea Export»",
      legalName: "Товариство з обмеженою відповідальністю «Блек Сі Експорт»",
      edrpou: "40591726",
      billingEmail: "accounts@bse.ua",
      phone: "+380 93 281 57 34",
      status: "active",
      activeLots: 1,
      totalWeightKg: 2_750_000,
      balanceMinor: 0,
    },
  ],
  lots: [
    {
      id: "lot-0048",
      clientId: "client-agrotrade",
      clientName: "ТОВ «AgroTrade»",
      requestNumber: "REQ-2026-0084",
      lotNumber: "NT-2026-0048",
      cropType: "Пшениця",
      cropGrade: "3 клас",
      plannedWeightKg: 5_000_000,
      receivedWeightKg: 4_862_000,
      shippedWeightKg: 0,
      status: "stored",
      currentStage: "Зберігання",
      stageProgress: 62,
      plannedFinishAt: "2026-08-24T18:00:00.000Z",
      forecastFinishAt: "2026-08-24T18:00:00.000Z",
      vesselName: "MV Blue Horizon",
      warehouseLocation: "Силос S-14",
      quoteTotalMinor: 4_318_112,
      invoiceBalanceMinor: 2_318_112,
      documentsCount: 4,
      updatedAt: "2026-07-12T07:42:00.000Z",
    },
    {
      id: "lot-0051",
      clientId: "client-dniprograin",
      clientName: "ПП «Dnipro Grain»",
      requestNumber: "REQ-2026-0091",
      lotNumber: "NT-2026-0051",
      cropType: "Кукурудза",
      cropGrade: "експортна",
      plannedWeightKg: 3_600_000,
      receivedWeightKg: 2_940_000,
      shippedWeightKg: 0,
      status: "receiving",
      currentStage: "Приймання транспорту",
      stageProgress: 44,
      plannedFinishAt: "2026-08-20T17:00:00.000Z",
      forecastFinishAt: "2026-08-22T17:00:00.000Z",
      vesselName: "MV Danube Star",
      warehouseLocation: "Склад W-03",
      quoteTotalMinor: 2_768_400,
      invoiceBalanceMinor: 1_359_500,
      documentsCount: 3,
      updatedAt: "2026-07-12T06:18:00.000Z",
    },
    {
      id: "lot-0044",
      clientId: "client-agrotrade",
      clientName: "ТОВ «AgroTrade»",
      requestNumber: "REQ-2026-0079",
      lotNumber: "NT-2026-0044",
      cropType: "Ячмінь",
      cropGrade: "2 клас",
      plannedWeightKg: 3_200_000,
      receivedWeightKg: 3_200_000,
      shippedWeightKg: 1_480_000,
      status: "loading",
      currentStage: "Завантаження на судно",
      stageProgress: 86,
      plannedFinishAt: "2026-08-18T12:00:00.000Z",
      forecastFinishAt: "2026-08-18T12:00:00.000Z",
      vesselName: "MV Odesa Breeze",
      warehouseLocation: "Силос S-09",
      quoteTotalMinor: 2_481_700,
      invoiceBalanceMinor: 0,
      documentsCount: 7,
      updatedAt: "2026-07-12T08:03:00.000Z",
    },
    {
      id: "lot-0054",
      clientId: "client-dniprograin",
      clientName: "ПП «Dnipro Grain»",
      requestNumber: "REQ-2026-0096",
      lotNumber: "NT-2026-0054",
      cropType: "Ріпак",
      cropGrade: "1 клас",
      plannedWeightKg: 3_362_000,
      receivedWeightKg: 1_420_000,
      shippedWeightKg: 0,
      status: "quality_check",
      currentStage: "Лабораторний контроль",
      stageProgress: 31,
      plannedFinishAt: "2026-08-28T16:00:00.000Z",
      forecastFinishAt: "2026-08-28T16:00:00.000Z",
      vesselName: "Очікує підтвердження",
      warehouseLocation: "Зона Q-02",
      quoteTotalMinor: 2_840_000,
      invoiceBalanceMinor: 0,
      documentsCount: 2,
      updatedAt: "2026-07-11T15:27:00.000Z",
    },
    {
      id: "lot-0039",
      clientId: "client-blacksea",
      clientName: "ТОВ «Black Sea Export»",
      requestNumber: "REQ-2026-0068",
      lotNumber: "NT-2026-0039",
      cropType: "Соя",
      cropGrade: "експортна",
      plannedWeightKg: 2_750_000,
      receivedWeightKg: 2_750_000,
      shippedWeightKg: 2_750_000,
      status: "completed",
      currentStage: "Партію завершено",
      stageProgress: 100,
      plannedFinishAt: "2026-07-03T14:00:00.000Z",
      forecastFinishAt: "2026-07-03T13:20:00.000Z",
      vesselName: "MV Sea Pearl",
      warehouseLocation: "Архів",
      quoteTotalMinor: 2_109_700,
      invoiceBalanceMinor: 0,
      documentsCount: 9,
      updatedAt: "2026-07-03T13:20:00.000Z",
    },
  ],
  stagesByLot: {
    "lot-0048": stages("lot-0048", 5),
    "lot-0051": stages("lot-0051", 2, true),
    "lot-0044": stages("lot-0044", 6),
    "lot-0054": stages("lot-0054", 3),
    "lot-0039": stages("lot-0039", 8),
  },
  documents: [
    { id: "doc-1", clientId: "client-agrotrade", clientName: "ТОВ «AgroTrade»", lotId: "lot-0048", title: "Договір NT-248/26", documentType: "contract", status: "signed", sizeBytes: 1_840_000, updatedAt: "2026-08-02T10:00:00.000Z" },
    { id: "doc-2", clientId: "client-agrotrade", clientName: "ТОВ «AgroTrade»", lotId: "lot-0048", title: "Сертифікат якості", documentType: "quality_report", status: "ready", sizeBytes: 860_000, updatedAt: "2026-08-13T14:40:00.000Z" },
    { id: "doc-3", clientId: "client-agrotrade", clientName: "ТОВ «AgroTrade»", lotId: "lot-0048", title: "Рахунок №1097", documentType: "invoice", status: "awaiting", sizeBytes: 420_000, updatedAt: "2026-08-20T08:30:00.000Z" },
    { id: "doc-4", clientId: "client-dniprograin", clientName: "ПП «Dnipro Grain»", lotId: "lot-0051", title: "Транспортні накладні", documentType: "delivery_note", status: "processing", sizeBytes: 2_320_000, updatedAt: "2026-08-19T17:10:00.000Z" },
    { id: "doc-5", clientId: "client-blacksea", clientName: "ТОВ «Black Sea Export»", lotId: "lot-0039", title: "Акт виконаних робіт", documentType: "act", status: "signed", sizeBytes: 1_120_000, updatedAt: "2026-07-03T13:20:00.000Z" },
  ],
  activity: [
    { id: "event-1", clientId: "client-agrotrade", lotId: "lot-0048", eventType: "stage_completed", message: "4 862 т пшениці прийнято на зберігання", createdAt: "2026-07-12T07:42:00.000Z", visibleToClient: true },
    { id: "event-2", clientId: "client-dniprograin", lotId: "lot-0051", eventType: "deadline_changed", message: "Прогноз приймання перенесено на 22 серпня", createdAt: "2026-07-12T06:18:00.000Z", visibleToClient: true },
    { id: "event-3", clientId: "client-agrotrade", lotId: "lot-0044", eventType: "loading_started", message: "Розпочато завантаження MV Odesa Breeze", createdAt: "2026-07-12T05:55:00.000Z", visibleToClient: true },
    { id: "event-4", clientId: "client-agrotrade", lotId: "lot-0048", eventType: "document_uploaded", message: "Додано сертифікат лабораторного контролю", createdAt: "2026-07-11T14:40:00.000Z", visibleToClient: true },
    { id: "event-5", clientId: "client-dniprograin", lotId: "lot-0054", eventType: "quality_started", message: "Зразки ріпаку передано до лабораторії", createdAt: "2026-07-11T11:27:00.000Z", visibleToClient: true },
  ],
  schemaEntities: [
    { name: "portal_clients", label: "Клієнти", description: "Компанії, реквізити та відповідальні менеджери", rows: 3, connections: ["portal_memberships", "portal_contracts", "portal_cargo_lots"] },
    { name: "portal_users", label: "Користувачі", description: "Клієнтські й внутрішні облікові записи без паролів у D1", rows: 6, connections: ["portal_memberships", "portal_notifications"] },
    { name: "portal_service_requests", label: "Заявки", description: "Запити на перевалку, зберігання та логістику", rows: 5, connections: ["portal_clients", "portal_cargo_lots", "portal_price_quotes"] },
    { name: "portal_cargo_lots", label: "Партії", description: "Культура, вага, судно, склад і поточний статус", rows: 5, connections: ["portal_clients", "portal_lot_stages", "portal_documents"] },
    { name: "portal_lot_stages", label: "Етапи", description: "Планові, прогнозні та фактичні строки кожної операції", rows: 40, connections: ["portal_cargo_lots", "portal_activity_events"] },
    { name: "portal_price_quotes", label: "Розрахунки", description: "Версії погоджених комерційних пропозицій", rows: 5, connections: ["portal_service_requests", "portal_invoices"] },
    { name: "portal_invoices", label: "Рахунки", description: "Нарахування, платежі, залишок і строк оплати", rows: 4, connections: ["portal_clients", "portal_documents"] },
    { name: "portal_documents", label: "Документи", description: "Метадані файлів; самі файли зберігаються у приватному R2", rows: 5, connections: ["portal_cargo_lots", "portal_clients"] },
    { name: "portal_activity_events", label: "Журнал подій", description: "Незмінна історія статусів, строків і документів", rows: 5, connections: ["portal_clients", "portal_cargo_lots"] },
  ],
};
