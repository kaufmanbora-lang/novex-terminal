"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  FileText,
  Globe2,
  Image as ImageIcon,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Newspaper,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  CustomPage,
  createPageDraft,
  parseCustomPagesPayload,
  slugifyPageTitle,
} from "../custom-pages";
import {
  COUNTRIES_DATA_KEY,
  currentCargoCountries,
  DEFAULT_CARGO_COUNTRIES,
  DEFAULT_NEWS_ITEMS,
  getCountryFlag,
  getCountryNameUk,
  getNewsFallbackImageUrl,
  getNewsImageUrl,
  ISO_COUNTRY_CODES,
  NEWS_DATA_KEY,
  normalizeCountryCode,
  parseCargoCountries,
  parseNewsItems,
  type CargoCountry,
  type NewsItem,
} from "../site-data";
import { SERVICE_CONTENT, serviceContentKey, type ServiceId } from "../service-content";
import { announcePublishedPagesChanged } from "../components/PublishedPagesProvider";
import styles from "./admin.module.css";

type TabId = "main" | "news" | "countries" | "galleries" | "pages";
type Notice = { kind: "success" | "error" | "info"; text: string } | null;

const ADMIN_NEWS_DATE_FORMATTER = new Intl.DateTimeFormat("uk-UA", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Kyiv",
});
const ADMIN_NEWS_DATE_ONLY_FORMATTER = new Intl.DateTimeFormat("uk-UA", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function formatAdminNewsDate(value: string) {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = dateOnly
    ? new Date(Date.UTC(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3])))
    : new Date(value);
  if (Number.isNaN(date.getTime())) return "Ще не збережено";
  return dateOnly ? ADMIN_NEWS_DATE_ONLY_FORMATTER.format(date) : ADMIN_NEWS_DATE_FORMATTER.format(date);
}

const DEFAULT_NEWS_IDS = new Set(DEFAULT_NEWS_ITEMS.map((item) => item.id));

type MainContentDraft = {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  aboutTitle: string;
  aboutParagraphOne: string;
  aboutParagraphTwo: string;
  aboutImage: string;
  contactEmail: string;
  contactPhone: string;
  contactLocation: string;
  facts: TextCardDraft[];
  whyTitle: string;
  advantages: TextCardDraft[];
  whySummary: string;
  processTitle: string;
  processSteps: string[];
  principlesTitle: string;
  principles: TextCardDraft[];
};

type TextCardDraft = { title: string; description: string };

type PageBlock = {
  id: string;
  type: "heading" | "paragraph" | "image";
  content: string;
  imageUrl: string;
  align: "left" | "center" | "right";
};

type ServiceDraft = {
  id: ServiceId;
  imageUrl: string;
  title: string;
  description: string;
};

type CountryOption = { code: string; label: string };

const TAB_META: Array<{ id: TabId; label: string; description: string }> = [
  { id: "main", label: "Головний контент", description: "Ключові тексти та зображення сайту" },
  { id: "news", label: "Новини", description: "Публікації та матеріали термінала" },
  { id: "countries", label: "Країни", description: "Географія вантажних операцій" },
  { id: "galleries", label: "Галерея послуг", description: "Картки, тексти та фотографії шести послуг" },
  { id: "pages", label: "Сторінки", description: "Повноекранні блоки головної сторінки" },
];

const TAB_ICONS = {
  main: LayoutDashboard,
  news: Newspaper,
  countries: Globe2,
  galleries: ImageIcon,
  pages: FileText,
} satisfies Record<TabId, typeof LayoutDashboard>;

const DEFAULT_MAIN_CONTENT: MainContentDraft = {
  heroTitle: "Перевалка зерна через порт Чорноморськ",
  heroSubtitle: "Надійна логістика • Сучасний термінал • Міжнародні постачання",
  heroImage: "/olk/hero-real.jpg",
  aboutTitle: "Про компанію",
  aboutParagraphOne:
    "Novex Terminal — сучасний оператор зернової логістики, що забезпечує повний комплекс послуг із приймання, зберігання та перевалки зернових вантажів через Морський торговельний порт Чорноморськ.",
  aboutParagraphTwo:
    "Ми поєднали сучасну інфраструктуру, професійну команду та ефективні логістичні рішення для забезпечення безперервного експортного ланцюга.",
  aboutImage: "/company/port-terminal.jpg",
  contactEmail: "Office@novexterminal.com",
  contactPhone: "0 67 473 7979",
  contactLocation: "вул. Праці, 6, Чорноморськ, Одеська область, Україна",
  facts: [
    { title: "150 000 тонн", description: "одночасного зберігання" },
    { title: "до 200", description: "автомобілів на добу" },
    { title: "до 100", description: "вагонів на добу" },
    { title: "8–12 тис. тонн", description: "навантаження судна за добу" },
  ],
  whyTitle: "Чому обирають Novex Terminal",
  advantages: [
    { title: "Досвідчена команда", description: "Багаторічний досвід у портовій галузі" },
    { title: "Повний комплекс", description: "Послуги в межах єдиного логістичного циклу" },
    { title: "Сучасна інфраструктура", description: "Власні складські, авто- та залізничні потужності" },
    { title: "Оперативне оброблення", description: "Ефективна координація вантажопотоків" },
    { title: "Контроль якості", description: "Перевірка кожної партії на всіх етапах" },
    { title: "Індивідуальний підхід", description: "Конкурентні умови співпраці" },
  ],
  whySummary: "Ми будуємо співпрацю на принципах професіоналізму, прозорості та відповідальності.",
  processTitle: "Повний логістичний цикл",
  processSteps: [
    "Приймання авто або залізницею",
    "Зважування",
    "Лабораторний контроль",
    "Зберігання",
    "Довезення до борту",
    "Навантаження на судно",
  ],
  principlesTitle: "Наші принципи",
  principles: [
    { title: "Надійність", description: "Виконуємо взяті на себе зобов’язання" },
    { title: "Безпека", description: "Контролюємо кожен етап логістичного процесу" },
    { title: "Якість", description: "Дотримуємося високих стандартів обслуговування" },
    { title: "Ефективність", description: "Оптимізуємо логістику для економії часу й коштів" },
    { title: "Партнерство", description: "Будуємо довгострокові взаємовигідні відносини" },
  ],
};

const DEFAULT_SERVICE_DRAFTS: ServiceDraft[] = SERVICE_CONTENT.map((service) => ({
  id: service.id,
  imageUrl: service.fallbackImage,
  title: service.fallbackTitle,
  description: service.fallbackDescription,
}));

const COUNTRY_OPTIONS: CountryOption[] = ISO_COUNTRY_CODES.map((code) => ({
  code,
  label: getCountryNameUk(code),
})).sort((a, b) => a.label.localeCompare(b.label, "uk"));

function uniqueId(prefix: string) {
  const suffix =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}-${suffix}`;
}

function emptyNews(): NewsItem {
  return {
    id: uniqueId("news"),
    slug: "",
    title: "",
    summary: "",
    body: "",
    imageUrl: "",
    publishedAt: new Date().toISOString().slice(0, 10),
    published: false,
  };
}

function emptyBlock(type: PageBlock["type"]): PageBlock {
  return {
    id: uniqueId("block"),
    type,
    content: "",
    imageUrl: "",
    align: "left",
  };
}

function serviceDraftsFromContent(content: Record<string, string>): ServiceDraft[] {
  return SERVICE_CONTENT.map((service) => ({
    id: service.id,
    title: content[serviceContentKey("text", service.titleId)] || service.fallbackTitle,
    description: content[serviceContentKey("text", service.descriptionId)] || service.fallbackDescription,
    imageUrl: content[serviceContentKey("image", service.imageId)] || service.fallbackImage,
  }));
}

function parseBlocks(body: string): PageBlock[] {
  try {
    const parsed: unknown = JSON.parse(body);
    if (Array.isArray(parsed)) {
      const blocks = parsed.flatMap((entry): PageBlock[] => {
        if (!entry || typeof entry !== "object") return [];
        const candidate = entry as Partial<PageBlock>;
        if (!candidate.type || !["heading", "paragraph", "image"].includes(candidate.type)) return [];
        return [
          {
            id: typeof candidate.id === "string" ? candidate.id : uniqueId("block"),
            type: candidate.type,
            content: typeof candidate.content === "string" ? candidate.content : "",
            imageUrl: typeof candidate.imageUrl === "string" ? candidate.imageUrl : "",
            align: ["left", "center", "right"].includes(candidate.align || "")
              ? (candidate.align as PageBlock["align"])
              : "left",
          },
        ];
      });
      if (blocks.length) return blocks;
    }
  } catch {
    // Existing plain-text pages are converted into paragraph blocks in the editor.
  }

  const paragraphs = body
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  return paragraphs.length
    ? paragraphs.map((content) => ({ ...emptyBlock("paragraph"), content }))
    : [emptyBlock("paragraph")];
}

function mainDraftFromContent(content: Record<string, string>): MainContentDraft {
  return {
    heroTitle: content["text:hero-title-v4"] || DEFAULT_MAIN_CONTENT.heroTitle,
    heroSubtitle: content["text:hero-sub-v4"] || DEFAULT_MAIN_CONTENT.heroSubtitle,
    heroImage: content["image:hero-company-v2"] || DEFAULT_MAIN_CONTENT.heroImage,
    aboutTitle: content["text:about-title-v2"] || DEFAULT_MAIN_CONTENT.aboutTitle,
    aboutParagraphOne: content["text:about-text-v3"] || DEFAULT_MAIN_CONTENT.aboutParagraphOne,
    aboutParagraphTwo: content["text:about-team-v1"] || DEFAULT_MAIN_CONTENT.aboutParagraphTwo,
    aboutImage: content["image:about-company-v1"] || DEFAULT_MAIN_CONTENT.aboutImage,
    contactEmail: content["text:contact-email-v1"] || DEFAULT_MAIN_CONTENT.contactEmail,
    contactPhone: content["text:contact-phone-v1"] || DEFAULT_MAIN_CONTENT.contactPhone,
    contactLocation: content["text:contact-location-v1"] || DEFAULT_MAIN_CONTENT.contactLocation,
    facts: DEFAULT_MAIN_CONTENT.facts.map((item, index) => ({
      title: content[`text:fact-v2-${index}`] || item.title,
      description: content[`text:fact-sub-v2-${index}`] || item.description,
    })),
    whyTitle: content["text:why-v2"] || DEFAULT_MAIN_CONTENT.whyTitle,
    advantages: DEFAULT_MAIN_CONTENT.advantages.map((item, index) => ({
      title: content[`text:adv-v2-${index}`] || item.title,
      description: content[`text:adv-sub-v2-${index}`] || item.description,
    })),
    whySummary: content["text:why-summary-v1"] || DEFAULT_MAIN_CONTENT.whySummary,
    processTitle: content["text:process-title-v2"] || DEFAULT_MAIN_CONTENT.processTitle,
    processSteps: DEFAULT_MAIN_CONTENT.processSteps.map((step, index) => content[`text:step-v2-${index}`] || step),
    principlesTitle: content["text:principles-title-v1"] || DEFAULT_MAIN_CONTENT.principlesTitle,
    principles: DEFAULT_MAIN_CONTENT.principles.map((item, index) => ({
      title: content[`text:principle-title-v1-${index}`] || item.title,
      description: content[`text:principle-text-v1-${index}`] || item.description,
    })),
  };
}

function TabIcon({ tab, size = 18 }: { tab: TabId; size?: number }) {
  const Icon = TAB_ICONS[tab];
  return <Icon size={size} aria-hidden="true" />;
}

export default function AdminPage() {
  const [loginPassword, setLoginPassword] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("main");
  const [mobileNavigation, setMobileNavigation] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [dirty, setDirty] = useState<Record<TabId, boolean>>({
    main: false,
    news: false,
    countries: false,
    galleries: false,
    pages: false,
  });

  const [mainDraft, setMainDraft] = useState<MainContentDraft>(DEFAULT_MAIN_CONTENT);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);
  const changedNewsIds = useRef(new Set<string>());
  const [countries, setCountries] = useState<CargoCountry[]>([]);
  const [serviceDrafts, setServiceDrafts] = useState<ServiceDraft[]>(DEFAULT_SERVICE_DRAFTS);
  const [selectedServiceId, setSelectedServiceId] = useState<ServiceId>("service-1");
  const [pages, setPages] = useState<CustomPage[]>([]);
  const [pageDraft, setPageDraft] = useState<CustomPage | null>(null);
  const [pageBlocks, setPageBlocks] = useState<PageBlock[]>([]);

  const selectedNews = useMemo(
    () => news.find((item) => item.id === selectedNewsId) || null,
    [news, selectedNewsId],
  );
  const selectedService = useMemo(
    () => serviceDrafts.find((service) => service.id === selectedServiceId) || null,
    [serviceDrafts, selectedServiceId],
  );
  const activeMeta = TAB_META.find((tab) => tab.id === activeTab) || TAB_META[0];
  const hasUnsavedChanges = Object.values(dirty).some(Boolean);

  const setTabDirty = (tab: TabId, value = true) => {
    setDirty((current) => ({ ...current, [tab]: value }));
  };

  const handleUnauthorized = () => {
    setAuthenticated(false);
    setAdminPassword("");
    setBusy(null);
    setNotice({ kind: "error", text: "Сесію завершено. Увійдіть до адмінпанелі ще раз." });
  };

  const request = async (url: string, init: RequestInit = {}) => {
    const headers = new Headers(init.headers);
    if (adminPassword) headers.set("x-admin-password", adminPassword);
    const response = await fetch(url, { ...init, headers, cache: "no-store" });
    if (response.status === 401) handleUnauthorized();
    return response;
  };

  const enterAdmin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!loginPassword || initializing) return;
    setInitializing(true);
    setNotice(null);
    try {
      const authResponse = await fetch("/api/content", {
        method: "POST",
        cache: "no-store",
        headers: { "x-admin-password": loginPassword },
      });
      if (!authResponse.ok) throw new Error("Неправильний пароль адміністратора.");

      const activePassword = loginPassword;
      const [contentResponse, pagesResponse] = await Promise.all([
        fetch("/api/content", {
          cache: "no-store",
          headers: { "x-admin-password": activePassword },
        }),
        fetch("/api/pages", {
          cache: "no-store",
          headers: { "x-admin-password": activePassword },
        }),
      ]);
      if (!contentResponse.ok || !pagesResponse.ok) {
        throw new Error("Не вдалося завантажити дані адмінпанелі.");
      }

      const contentValue = (await contentResponse.json()) as Record<string, string>;
      const pagesValue: unknown = await pagesResponse.json();
      const loadedPages = parseCustomPagesPayload(pagesValue);
      const loadedNews = contentValue[NEWS_DATA_KEY]
        ? parseNewsItems(contentValue[NEWS_DATA_KEY])
        : [...DEFAULT_NEWS_ITEMS];
      const parsedCountries = contentValue[COUNTRIES_DATA_KEY]
        ? parseCargoCountries(contentValue[COUNTRIES_DATA_KEY])
        : [...DEFAULT_CARGO_COUNTRIES];
      const loadedCountries = currentCargoCountries(parsedCountries);
      const loadedServices = serviceDraftsFromContent(contentValue);

      setAdminPassword(activePassword);
      setMainDraft(mainDraftFromContent(contentValue));
      setNews(loadedNews);
      setSelectedNewsId(loadedNews[0]?.id || null);
      setCountries(loadedCountries);
      setServiceDrafts(loadedServices);
      setPages(loadedPages);
      setPageDraft(loadedPages[0] ? { ...loadedPages[0] } : null);
      setPageBlocks(loadedPages[0] ? parseBlocks(loadedPages[0].body) : []);
      setDirty({ main: false, news: false, countries: false, galleries: false, pages: false });
      changedNewsIds.current.clear();
      setAuthenticated(true);
      setLoginPassword("");
      setNotice({ kind: "success", text: "Дані завантажено. Можна починати роботу." });
    } catch (error) {
      setNotice({
        kind: "error",
        text: error instanceof Error ? error.message : "Не вдалося відкрити адмінпанель.",
      });
    } finally {
      setInitializing(false);
    }
  };

  const logout = () => {
    if (hasUnsavedChanges && !window.confirm("Є незбережені зміни. Вийти без збереження?")) return;
    setAuthenticated(false);
    setAdminPassword("");
    setMobileNavigation(false);
    setNotice(null);
  };

  const changeTab = (tab: TabId) => {
    setActiveTab(tab);
    setMobileNavigation(false);
    setNotice(null);
  };

  const saveContentKey = async (tab: TabId, key: string, value: unknown, successText: string) => {
    const serialized = typeof value === "string" ? value : JSON.stringify(value);
    if (serialized.length > 200_000) {
      setNotice({ kind: "error", text: "Розділ завеликий для збереження. Скоротіть текст або кількість записів." });
      return false;
    }
    setBusy(`save-${tab}`);
    setNotice({ kind: "info", text: "Зберігаємо зміни…" });
    try {
      const response = await request("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value: serialized }),
      });
      if (!response.ok) throw new Error("Не вдалося зберегти зміни.");
      setTabDirty(tab, false);
      setNotice({ kind: "success", text: successText });
      return true;
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Помилка збереження." });
      return false;
    } finally {
      setBusy(null);
    }
  };

  const saveMainContent = async () => {
    setBusy("save-main");
    setNotice({ kind: "info", text: "Зберігаємо головний контент…" });
    const items: Record<string, string> = {
      "text:hero-title-v4": mainDraft.heroTitle,
      "text:hero-sub-v4": mainDraft.heroSubtitle,
      "image:hero-company-v2": mainDraft.heroImage,
      "text:about-title-v2": mainDraft.aboutTitle,
      "text:about-text-v3": mainDraft.aboutParagraphOne,
      "text:about-team-v1": mainDraft.aboutParagraphTwo,
      "image:about-company-v1": mainDraft.aboutImage,
      "text:contact-email-v1": mainDraft.contactEmail,
      "text:contact-phone-v1": mainDraft.contactPhone,
      "text:contact-location-v1": mainDraft.contactLocation,
      "text:why-v2": mainDraft.whyTitle,
      "text:why-summary-v1": mainDraft.whySummary,
      "text:process-title-v2": mainDraft.processTitle,
      "text:principles-title-v1": mainDraft.principlesTitle,
    };
    mainDraft.facts.forEach((item, index) => {
      items[`text:fact-v2-${index}`] = item.title;
      items[`text:fact-sub-v2-${index}`] = item.description;
    });
    mainDraft.advantages.forEach((item, index) => {
      items[`text:adv-v2-${index}`] = item.title;
      items[`text:adv-sub-v2-${index}`] = item.description;
    });
    mainDraft.processSteps.forEach((step, index) => {
      items[`text:step-v2-${index}`] = step;
    });
    mainDraft.principles.forEach((item, index) => {
      items[`text:principle-title-v1-${index}`] = item.title;
      items[`text:principle-text-v1-${index}`] = item.description;
    });
    try {
      const response = await request("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!response.ok) throw new Error("Не вдалося зберегти головний контент.");
      setTabDirty("main", false);
      setNotice({ kind: "success", text: "Головний контент збережено." });
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Помилка збереження." });
    } finally {
      setBusy(null);
    }
  };

  const uploadImage = async (slot: string, file: File) => {
    if (!file.type.startsWith("image/") || file.size > 8_000_000) {
      setNotice({ kind: "error", text: "Виберіть JPG, PNG або WebP розміром до 8 МБ." });
      return null;
    }
    setBusy(`upload-${slot}`);
    setNotice({ kind: "info", text: "Завантажуємо зображення…" });
    const form = new FormData();
    form.append("slot", slot);
    form.append("file", file);
    try {
      const response = await request("/api/upload", {
        method: "POST",
        headers: { "x-defer-content": "true" },
        body: form,
      });
      const result = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !result.url) throw new Error(result.error || "Не вдалося завантажити зображення.");
      setNotice({ kind: "success", text: "Зображення підготовлено. Натисніть «Зберегти», щоб застосувати його." });
      return result.url;
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Помилка завантаження." });
      return null;
    } finally {
      setBusy(null);
    }
  };

  const updateMain = <K extends keyof MainContentDraft>(key: K, value: MainContentDraft[K]) => {
    setMainDraft((current) => ({ ...current, [key]: value }));
    setTabDirty("main");
  };

  const updateMainCard = (
    group: "facts" | "advantages" | "principles",
    index: number,
    field: keyof TextCardDraft,
    value: string,
  ) => {
    setMainDraft((current) => ({
      ...current,
      [group]: current[group].map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item),
    }));
    setTabDirty("main");
  };

  const updateProcessStep = (index: number, value: string) => {
    setMainDraft((current) => ({
      ...current,
      processSteps: current.processSteps.map((step, stepIndex) => stepIndex === index ? value : step),
    }));
    setTabDirty("main");
  };

  const addNews = () => {
    const item = emptyNews();
    changedNewsIds.current.add(item.id);
    setNews((current) => [item, ...current]);
    setSelectedNewsId(item.id);
    setTabDirty("news");
  };

  const updateNews = (patch: Partial<NewsItem>) => {
    if (!selectedNewsId || busy !== null) return;
    changedNewsIds.current.add(selectedNewsId);
    setNews((current) => current.map((item) => (item.id === selectedNewsId ? { ...item, ...patch } : item)));
    setTabDirty("news");
  };

  const updateNewsTitle = (title: string) => {
    if (!selectedNews) return;
    const previousAutoSlug = slugifyPageTitle(selectedNews.title);
    updateNews({
      title,
      slug: !selectedNews.slug || selectedNews.slug === previousAutoSlug ? slugifyPageTitle(title) : selectedNews.slug,
    });
  };

  const removeNews = (id: string) => {
    const item = news.find((entry) => entry.id === id);
    if (!item || !window.confirm(`Видалити новину «${item.title || "Без назви"}»?`)) return;
    const next = news.filter((entry) => entry.id !== id);
    changedNewsIds.current.delete(id);
    setNews(next);
    setSelectedNewsId(next[0]?.id || null);
    setTabDirty("news");
  };

  const saveNews = async () => {
    const savedAt = new Date().toISOString();
    const stampedNews = news.map((item) => changedNewsIds.current.has(item.id) ? { ...item, publishedAt: savedAt } : item);
    const invalid = stampedNews.some(
      (item) => !item.title.trim() || !item.slug.trim() || !item.summary.trim() || !item.body.trim() || !item.publishedAt,
    );
    const slugs = stampedNews.map((item) => item.slug);
    const missingPublishedCover = stampedNews.some((item) => item.published && !item.imageUrl && !DEFAULT_NEWS_IDS.has(item.id));
    if (invalid || missingPublishedCover || new Set(slugs).size !== slugs.length) {
      setNotice({ kind: "error", text: "Заповніть поля, додайте обкладинки до нових опублікованих новин і переконайтеся, що адреси не повторюються." });
      return;
    }
    const saved = await saveContentKey("news", NEWS_DATA_KEY, stampedNews, "Новини збережено, час оновлення змінено автоматично.");
    if (saved) {
      setNews(stampedNews);
      changedNewsIds.current.clear();
    }
  };

  const addCountry = () => {
    const available = COUNTRY_OPTIONS.find((option) => !countries.some((item) => item.code === option.code));
    if (!available) return;
    const code = normalizeCountryCode(available.code);
    if (!code) return;
    setCountries((current) => [...current, { code, label: available.label, cargoTypes: [], published: true }]);
    setTabDirty("countries");
  };

  const updateCountry = (index: number, patch: Partial<CargoCountry>) => {
    setCountries((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
    setTabDirty("countries");
  };

  const changeCountryCode = (index: number, code: string) => {
    const option = COUNTRY_OPTIONS.find((entry) => entry.code === code);
    const normalized = normalizeCountryCode(code);
    if (!option || !normalized) return;
    updateCountry(index, { code: normalized, label: option.label });
  };

  const removeCountry = (index: number) => {
    setCountries((current) => current.filter((_, itemIndex) => itemIndex !== index));
    setTabDirty("countries");
  };

  const saveCountries = async () => {
    const codes = countries.map((country) => country.code);
    if (new Set(codes).size !== codes.length) {
      setNotice({ kind: "error", text: "Кожну країну можна додати лише один раз." });
      return;
    }
    await saveContentKey("countries", COUNTRIES_DATA_KEY, countries, "Країни збережено.");
  };

  const updateService = (id: ServiceId, patch: Partial<Omit<ServiceDraft, "id">>) => {
    setServiceDrafts((current) => current.map((service) => service.id === id ? { ...service, ...patch } : service));
    setTabDirty("galleries");
  };

  const saveServices = async () => {
    const invalid = serviceDrafts.some((service) => (
      !service.title.trim() || !service.description.trim() || !service.imageUrl.trim()
    ));
    const imageUrls = serviceDrafts.map((service) => service.imageUrl.trim());
    if (invalid) {
      setNotice({ kind: "error", text: "Для кожної послуги заповніть заголовок, опис і фотографію." });
      return;
    }
    if (new Set(imageUrls).size !== imageUrls.length) {
      setNotice({ kind: "error", text: "На головній сторінці кожна послуга повинна мати окрему фотографію." });
      return;
    }

    const servicesById = new Map(serviceDrafts.map((service) => [service.id, service]));
    const items = Object.fromEntries(SERVICE_CONTENT.flatMap((definition) => {
      const service = servicesById.get(definition.id);
      if (!service) return [];
      return [
        [serviceContentKey("text", definition.titleId), service.title.trim()],
        [serviceContentKey("text", definition.descriptionId), service.description.trim()],
        [serviceContentKey("image", definition.imageId), service.imageUrl.trim()],
      ];
    }));

    setBusy("save-galleries");
    setNotice({ kind: "info", text: "Зберігаємо послуги…" });
    try {
      const response = await request("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!response.ok) throw new Error("Не вдалося зберегти послуги.");
      setTabDirty("galleries", false);
      setNotice({ kind: "success", text: "Усі шість послуг збережено на сайті." });
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Помилка збереження послуг." });
    } finally {
      setBusy(null);
    }
  };

  const confirmDiscardPageDraft = () =>
    !dirty.pages || window.confirm("Скасувати незбережені зміни поточної сторінки?");

  const selectPage = (page: CustomPage) => {
    if (!confirmDiscardPageDraft()) return;
    setPageDraft({ ...page });
    setPageBlocks(parseBlocks(page.body));
    setTabDirty("pages", false);
  };

  const newPage = () => {
    if (!confirmDiscardPageDraft()) return;
    const draft = createPageDraft();
    setPageDraft({ ...draft, body: "[]" });
    setPageBlocks([emptyBlock("heading"), emptyBlock("paragraph")]);
    setTabDirty("pages");
  };

  const updatePageDraft = (patch: Partial<CustomPage>) => {
    setPageDraft((current) => (current ? { ...current, ...patch } : current));
    setTabDirty("pages");
  };

  const updatePageTitle = (title: string) => {
    if (!pageDraft) return;
    const previousAutoSlug = slugifyPageTitle(pageDraft.title);
    updatePageDraft({
      title,
      slug: !pageDraft.slug || pageDraft.slug === previousAutoSlug ? slugifyPageTitle(title) : pageDraft.slug,
    });
  };

  const addPageBlock = (type: PageBlock["type"]) => {
    setPageBlocks((current) => [...current, emptyBlock(type)]);
    setTabDirty("pages");
  };

  const updatePageBlock = (id: string, patch: Partial<PageBlock>) => {
    setPageBlocks((current) => current.map((block) => (block.id === id ? { ...block, ...patch } : block)));
    setTabDirty("pages");
  };

  const removePageBlock = (id: string) => {
    setPageBlocks((current) => current.filter((block) => block.id !== id));
    setTabDirty("pages");
  };

  const movePageBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= pageBlocks.length) return;
    setPageBlocks((current) => {
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setTabDirty("pages");
  };

  const savePage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pageDraft) return;
    const slug = slugifyPageTitle(pageDraft.slug || pageDraft.title);
    if (!pageDraft.title.trim() || !slug || !pageDraft.category.trim() || !pageDraft.intro.trim()) {
      setNotice({ kind: "error", text: "Заповніть назву, адресу, категорію та короткий опис сторінки." });
      return;
    }
    if (pageDraft.published && !pageDraft.imageUrl) {
      setNotice({ kind: "error", text: "Перед публікацією додайте унікальну обкладинку сторінки." });
      return;
    }
    if (!pageBlocks.length) {
      setNotice({ kind: "error", text: "Додайте до сторінки хоча б один блок." });
      return;
    }
    const pageImageUrls = [
      pageDraft.imageUrl.trim(),
      ...pageBlocks.filter((block) => block.type === "image").map((block) => block.imageUrl.trim()),
    ].filter(Boolean);
    if (new Set(pageImageUrls).size !== pageImageUrls.length) {
      setNotice({ kind: "error", text: "На одній сторінці те саме фото не можна використовувати двічі." });
      return;
    }

    const payload: CustomPage = {
      ...pageDraft,
      slug,
      body: JSON.stringify(pageBlocks),
      imageUrl: pageDraft.imageUrl,
    };
    setBusy("save-pages");
    setNotice({ kind: "info", text: "Зберігаємо сторінку…" });
    try {
      const response = await request("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { page?: CustomPage; error?: string };
      if (!response.ok || !result.page) throw new Error(result.error || "Не вдалося зберегти сторінку.");
      setPages((current) => [result.page!, ...current.filter((item) => item.id !== result.page!.id)]);
      setPageDraft(result.page);
      setPageBlocks(parseBlocks(result.page.body));
      setTabDirty("pages", false);
      announcePublishedPagesChanged();
      setNotice({ kind: "success", text: result.page.published ? "Сторінку збережено й опубліковано." : "Чернетку сторінки збережено." });
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Помилка збереження сторінки." });
    } finally {
      setBusy(null);
    }
  };

  const deletePage = async () => {
    if (!pageDraft) return;
    const existing = pages.find((item) => item.id === pageDraft.id);
    if (!existing) {
      setPageDraft(null);
      setPageBlocks([]);
      setTabDirty("pages", false);
      return;
    }
    if (!window.confirm(`Видалити сторінку «${existing.title}»?`)) return;
    setBusy("delete-page");
    try {
      const response = await request("/api/pages", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: existing.id }),
      });
      if (!response.ok) throw new Error("Не вдалося видалити сторінку.");
      const next = pages.filter((item) => item.id !== existing.id);
      setPages(next);
      setPageDraft(next[0] ? { ...next[0] } : null);
      setPageBlocks(next[0] ? parseBlocks(next[0].body) : []);
      setTabDirty("pages", false);
      announcePublishedPagesChanged();
      setNotice({ kind: "success", text: "Сторінку видалено." });
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Помилка видалення." });
    } finally {
      setBusy(null);
    }
  };

  if (!authenticated) {
    return (
      <main className={styles.loginPage}>
        <div className={styles.loginGlow} aria-hidden="true" />
        <Link className={styles.loginBack} href="/">
          ← Повернутися на сайт
        </Link>
        <section className={styles.loginCard} aria-labelledby="admin-login-title">
          <div className={styles.loginBrand}>
            <img src="/novex-terminal-logo.png" alt="Novex Terminal" />
            <span>Центр керування контентом</span>
          </div>
          <div className={styles.loginIcon} aria-hidden="true">
            <LogIn size={25} />
          </div>
          <p className={styles.eyebrow}>ЗАХИЩЕНИЙ ДОСТУП</p>
          <h1 id="admin-login-title">Вхід до адмінпанелі</h1>
          <p className={styles.loginIntro}>Керуйте сторінками, новинами, зображеннями та географією роботи Novex Terminal.</p>
          <form onSubmit={enterAdmin}>
            <label>
              Пароль адміністратора
              <input
                autoFocus
                type="password"
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                autoComplete="current-password"
                placeholder="Введіть пароль"
                required
              />
            </label>
            <button className={styles.primaryButton} type="submit" disabled={initializing}>
              {initializing ? "Завантажуємо…" : "Увійти до системи"}
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </form>
          {notice ? <p className={`${styles.loginNotice} ${styles[notice.kind]}`} role="alert">{notice.text}</p> : null}
          <small>Дані доступу не зберігаються у браузері після виходу.</small>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.adminPage}>
      <aside className={`${styles.sidebar} ${mobileNavigation ? styles.sidebarOpen : ""}`}>
        <div className={styles.sidebarBrand}>
          <img src="/novex-terminal-logo.png" alt="Novex Terminal" />
          <span>Адмінпанель</span>
        </div>
        <button className={styles.sidebarClose} type="button" onClick={() => setMobileNavigation(false)} aria-label="Закрити навігацію">
          <X size={21} />
        </button>
        <nav aria-label="Розділи адмінпанелі">
          {TAB_META.map((item) => (
            <button
              className={activeTab === item.id ? styles.activeTab : ""}
              type="button"
              key={item.id}
              onClick={() => changeTab(item.id)}
              aria-current={activeTab === item.id ? "page" : undefined}
            >
              <span><TabIcon tab={item.id} /></span>
              <span><strong>{item.label}</strong><small>{item.description}</small></span>
              {dirty[item.id] ? <i aria-label="Є незбережені зміни" /> : null}
            </button>
          ))}
        </nav>
        <div className={styles.sidebarFooter}>
          <Link href="/" target="_blank">
            <ExternalLink size={17} aria-hidden="true" /> Переглянути сайт
          </Link>
          <button type="button" onClick={logout}>
            <LogOut size={17} aria-hidden="true" /> Вийти
          </button>
        </div>
      </aside>

      {mobileNavigation ? <button className={styles.mobileBackdrop} type="button" onClick={() => setMobileNavigation(false)} aria-label="Закрити меню" /> : null}

      <section className={styles.workspace}>
        <header className={styles.topbar}>
          <button className={styles.menuButton} type="button" onClick={() => setMobileNavigation(true)} aria-label="Відкрити навігацію">
            <Menu size={22} />
          </button>
          <div>
            <p className={styles.eyebrow}>NOVEX TERMINAL · КЕРУВАННЯ САЙТОМ</p>
            <h1>{activeMeta.label}</h1>
            <p>{activeMeta.description}</p>
          </div>
          <div className={styles.topbarState}>
            <span className={hasUnsavedChanges ? styles.unsavedDot : styles.savedDot} />
            {hasUnsavedChanges ? "Є незбережені зміни" : "Усі зміни збережено"}
          </div>
        </header>

        {notice ? (
          <div className={`${styles.notice} ${styles[notice.kind]}`} role="status" aria-live="polite">
            {notice.kind === "success" ? <CheckCircle2 size={18} /> : null}
            <span>{notice.text}</span>
            <button type="button" onClick={() => setNotice(null)} aria-label="Закрити повідомлення"><X size={17} /></button>
          </div>
        ) : null}

        <div className={styles.contentArea}>
          {activeTab === "main" ? (
            <section className={styles.tabPanel} aria-labelledby="main-content-heading">
              <div className={styles.panelHeading}>
                <div><p className={styles.sectionNumber}>01</p><h2 id="main-content-heading">Головний екран</h2><p>Заголовки та ключові фотографії головної сторінки.</p></div>
                <button className={styles.saveButton} type="button" onClick={saveMainContent} disabled={!dirty.main || busy !== null}>
                  <Save size={17} /> {busy === "save-main" ? "Зберігаємо…" : "Зберегти зміни"}
                </button>
              </div>
              <div className={styles.formSection}>
                <div className={styles.twoColumns}>
                  <label>Головний заголовок<input value={mainDraft.heroTitle} onChange={(event) => updateMain("heroTitle", event.target.value)} maxLength={220} /></label>
                  <label>Підзаголовок<input value={mainDraft.heroSubtitle} onChange={(event) => updateMain("heroSubtitle", event.target.value)} maxLength={300} /></label>
                </div>
                <div className={styles.imageEditor}>
                  <div className={styles.imagePreview}><img src={mainDraft.heroImage} alt="Головне зображення" /></div>
                  <div><strong>Головне зображення</strong><p>JPG, PNG або WebP до 8 МБ. Нове фото застосовується тільки після збереження.</p><label className={styles.uploadButton}><Upload size={16} /> Завантажити фото<input type="file" accept="image/*" disabled={busy !== null} onChange={async (event) => { const file = event.target.files?.[0]; event.currentTarget.value = ""; if (!file) return; const url = await uploadImage("admin-main-hero", file); if (url) updateMain("heroImage", url); }} /></label></div>
                </div>
              </div>

              <div className={styles.panelHeading}>
                <div><p className={styles.sectionNumber}>02</p><h2>Про компанію</h2><p>Два змістовні абзаци для презентації термінала.</p></div>
              </div>
              <div className={styles.formSection}>
                <label>Назва розділу<input value={mainDraft.aboutTitle} onChange={(event) => updateMain("aboutTitle", event.target.value)} maxLength={160} /></label>
                <label>Перший абзац<textarea rows={5} value={mainDraft.aboutParagraphOne} onChange={(event) => updateMain("aboutParagraphOne", event.target.value)} maxLength={2200} /></label>
                <label>Другий абзац<textarea rows={5} value={mainDraft.aboutParagraphTwo} onChange={(event) => updateMain("aboutParagraphTwo", event.target.value)} maxLength={2200} /></label>
                <div className={styles.imageEditor}>
                  <div className={styles.imagePreview}><img src={mainDraft.aboutImage} alt="Зображення розділу про компанію" /></div>
                  <div><strong>Фото розділу</strong><p>Використовуйте горизонтальне зображення термінала або інфраструктури.</p><label className={styles.uploadButton}><Upload size={16} /> Завантажити фото<input type="file" accept="image/*" disabled={busy !== null} onChange={async (event) => { const file = event.target.files?.[0]; event.currentTarget.value = ""; if (!file) return; const url = await uploadImage("admin-main-about", file); if (url) updateMain("aboutImage", url); }} /></label></div>
                </div>
              </div>

              <div className={styles.panelHeading}>
                <div><p className={styles.sectionNumber}>03</p><h2>Показники термінала</h2><p>Чотири ключові значення під головним екраном сайту.</p></div>
              </div>
              <div className={styles.formSection}>
                <div className={styles.twoColumns}>
                  {mainDraft.facts.map((item, index) => <fieldset className={styles.contentCardEditor} key={`fact-${index}`}>
                    <legend>Показник {index + 1}</legend>
                    <label>Значення<input value={item.title} onChange={(event) => updateMainCard("facts", index, "title", event.target.value)} maxLength={80} /></label>
                    <label>Підпис<input value={item.description} onChange={(event) => updateMainCard("facts", index, "description", event.target.value)} maxLength={160} /></label>
                  </fieldset>)}
                </div>
              </div>

              <div className={styles.panelHeading}>
                <div><p className={styles.sectionNumber}>04</p><h2>Чому обирають нас</h2><p>Заголовок, шість переваг і підсумковий текст.</p></div>
              </div>
              <div className={styles.formSection}>
                <label>Назва розділу<input value={mainDraft.whyTitle} onChange={(event) => updateMain("whyTitle", event.target.value)} maxLength={160} /></label>
                <div className={styles.threeColumns}>
                  {mainDraft.advantages.map((item, index) => <fieldset className={styles.contentCardEditor} key={`advantage-${index}`}>
                    <legend>Перевага {index + 1}</legend>
                    <label>Заголовок<input value={item.title} onChange={(event) => updateMainCard("advantages", index, "title", event.target.value)} maxLength={120} /></label>
                    <label>Опис<textarea rows={3} value={item.description} onChange={(event) => updateMainCard("advantages", index, "description", event.target.value)} maxLength={400} /></label>
                  </fieldset>)}
                </div>
                <label>Підсумковий текст<textarea rows={3} value={mainDraft.whySummary} onChange={(event) => updateMain("whySummary", event.target.value)} maxLength={700} /></label>
              </div>

              <div className={styles.panelHeading}>
                <div><p className={styles.sectionNumber}>05</p><h2>Логістичний цикл</h2><p>Назва розділу та шість послідовних етапів роботи.</p></div>
              </div>
              <div className={styles.formSection}>
                <label>Назва розділу<input value={mainDraft.processTitle} onChange={(event) => updateMain("processTitle", event.target.value)} maxLength={160} /></label>
                <div className={styles.twoColumns}>
                  {mainDraft.processSteps.map((step, index) => <label key={`process-step-${index}`}>Етап {index + 1}<input value={step} onChange={(event) => updateProcessStep(index, event.target.value)} maxLength={180} /></label>)}
                </div>
              </div>

              <div className={styles.panelHeading}>
                <div><p className={styles.sectionNumber}>06</p><h2>Принципи роботи</h2><p>Заголовок і п’ять принципів компанії.</p></div>
              </div>
              <div className={styles.formSection}>
                <label>Назва розділу<input value={mainDraft.principlesTitle} onChange={(event) => updateMain("principlesTitle", event.target.value)} maxLength={160} /></label>
                <div className={styles.twoColumns}>
                  {mainDraft.principles.map((item, index) => <fieldset className={styles.contentCardEditor} key={`principle-${index}`}>
                    <legend>Принцип {index + 1}</legend>
                    <label>Заголовок<input value={item.title} onChange={(event) => updateMainCard("principles", index, "title", event.target.value)} maxLength={120} /></label>
                    <label>Опис<textarea rows={3} value={item.description} onChange={(event) => updateMainCard("principles", index, "description", event.target.value)} maxLength={400} /></label>
                  </fieldset>)}
                </div>
              </div>

              <div className={styles.panelHeading}>
                <div><p className={styles.sectionNumber}>07</p><h2>Контакти</h2><p>Контактні дані для карток і форм сайту.</p></div>
              </div>
              <div className={styles.formSection}>
                <div className={styles.threeColumns}>
                  <label>Електронна пошта<input type="email" value={mainDraft.contactEmail} onChange={(event) => updateMain("contactEmail", event.target.value)} /></label>
                  <label>Телефон<input value={mainDraft.contactPhone} onChange={(event) => updateMain("contactPhone", event.target.value)} /></label>
                  <label>Адреса<input value={mainDraft.contactLocation} onChange={(event) => updateMain("contactLocation", event.target.value)} /></label>
                </div>
              </div>
              <div className={styles.stickyActions}><span>{dirty.main ? "Зміни ще не опубліковані" : "Розділ актуальний"}</span><button className={styles.saveButton} type="button" onClick={saveMainContent} disabled={!dirty.main || busy !== null}><Save size={17} /> Зберегти зміни</button></div>
            </section>
          ) : null}

          {activeTab === "news" ? (
            <section className={styles.tabPanel}>
              <div className={styles.panelHeading}>
                <div><p className={styles.sectionNumber}>{String(news.length).padStart(2, "0")}</p><h2>Редактор новин</h2><p>Створюйте чернетки та керуйте публікацією матеріалів.</p></div>
                <div className={styles.headingActions}><button className={styles.secondaryButton} type="button" onClick={addNews} disabled={busy !== null}><Plus size={17} /> Нова новина</button><button className={styles.saveButton} type="button" onClick={saveNews} disabled={!dirty.news || busy !== null}><Save size={17} /> Зберегти новини</button></div>
              </div>
              <div className={styles.splitEditor}>
                <aside className={styles.itemList}>
                  {news.map((item) => <button type="button" className={selectedNewsId === item.id ? styles.selectedItem : ""} key={item.id} onClick={() => setSelectedNewsId(item.id)}><span className={styles.itemThumb}><img src={getNewsImageUrl(item)} alt="" onError={(event) => { const fallback = getNewsFallbackImageUrl(item); if (!event.currentTarget.src.endsWith(fallback)) event.currentTarget.src = fallback; else event.currentTarget.hidden = true; }}/></span><span><strong>{item.title || "Нова новина"}</strong><small>{item.published ? "Опубліковано" : "Чернетка"} · {formatAdminNewsDate(item.publishedAt)}</small></span></button>)}
                  {!news.length ? <div className={styles.emptyState}><Newspaper size={28} /><strong>Новин ще немає</strong><p>Створіть перший матеріал.</p></div> : null}
                </aside>
                <div className={styles.editorPane}>
                  {selectedNews ? <>
                    <div className={styles.editorToolbar}><span>{selectedNews.published ? "Опублікований матеріал" : "Чернетка"}</span><button className={styles.dangerButton} type="button" disabled={busy !== null} onClick={() => removeNews(selectedNews.id)}><Trash2 size={16} /> Видалити</button></div>
                    <div className={styles.twoColumns}><label>Заголовок<input value={selectedNews.title} disabled={busy !== null} onChange={(event) => updateNewsTitle(event.target.value)} maxLength={160} /></label><label>Адреса сторінки<input value={selectedNews.slug} disabled={busy !== null} onChange={(event) => updateNews({ slug: slugifyPageTitle(event.target.value) })} placeholder="nazva-novyny" maxLength={80} /></label></div>
                    <label>Короткий опис<textarea rows={3} value={selectedNews.summary} disabled={busy !== null} onChange={(event) => updateNews({ summary: event.target.value })} maxLength={800} /></label>
                    <label>Повний текст<textarea rows={10} value={selectedNews.body} disabled={busy !== null} onChange={(event) => updateNews({ body: event.target.value })} maxLength={8000} /></label>
                    <div className={styles.twoColumns}><label>Час останнього оновлення<input type="text" value={formatAdminNewsDate(selectedNews.publishedAt)} readOnly /><small>Оновлюється автоматично після збереження змін.</small></label><label className={styles.checkboxLabel}><input type="checkbox" checked={selectedNews.published} disabled={busy !== null} onChange={(event) => updateNews({ published: event.target.checked })} /><span><strong>Опублікувати</strong><small>Новина буде доступна відвідувачам</small></span></label></div>
                    <div className={styles.imageEditor}><div className={styles.imagePreview}><img src={getNewsImageUrl(selectedNews)} alt="Обкладинка новини" onError={(event) => { const fallback = getNewsFallbackImageUrl(selectedNews); if (!event.currentTarget.src.endsWith(fallback)) event.currentTarget.src = fallback; else event.currentTarget.hidden = true; }}/></div><div><strong>Обкладинка новини</strong><p>Рекомендоване співвідношення сторін 16:9.</p><label className={styles.uploadButton}><Upload size={16} /> Завантажити обкладинку<input type="file" accept="image/*" disabled={busy !== null} onChange={async (event) => { const file = event.target.files?.[0]; event.currentTarget.value = ""; if (!file) return; const url = await uploadImage(`admin-news-${selectedNews.id}`, file); if (url) updateNews({ imageUrl: url }); }} /></label></div></div>
                  </> : <div className={styles.largeEmpty}><Newspaper size={34} /><h3>Оберіть новину</h3><p>Або створіть новий матеріал.</p></div>}
                </div>
              </div>
            </section>
          ) : null}

          {activeTab === "countries" ? (
            <section className={styles.tabPanel}>
              <div className={styles.panelHeading}>
                <div><p className={styles.sectionNumber}>{String(countries.length).padStart(2, "0")}</p><h2>Країни та вантажі</h2><p>Оберіть країни за ISO-кодом і вкажіть типи вантажів.</p></div>
                <div className={styles.headingActions}><button className={styles.secondaryButton} type="button" onClick={addCountry} disabled={busy !== null}><Plus size={17} /> Додати країну</button><button className={styles.saveButton} type="button" onClick={saveCountries} disabled={!dirty.countries || busy !== null}><Save size={17} /> Зберегти країни</button></div>
              </div>
              <div className={styles.countryList}>
                {countries.map((country, index) => <article key={`${country.code}-${index}`}>
                  <span className={styles.countryFlag} aria-hidden="true">{getCountryFlag(country.code)}</span>
                  <label>Країна<select value={country.code} onChange={(event) => changeCountryCode(index, event.target.value)}>{COUNTRY_OPTIONS.map((option) => <option value={option.code} key={option.code}>{getCountryFlag(option.code)} {option.label} · {option.code}</option>)}</select></label>
                  <label>Типи вантажів<input value={country.cargoTypes.join(", ")} onChange={(event) => updateCountry(index, { cargoTypes: event.target.value.split(",").map((value) => value.trim()).filter(Boolean) })} placeholder="Пшениця, кукурудза, ячмінь" /></label>
                  <button className={`${styles.countryPublishButton} ${country.published ? styles.countryPublished : ""}`} type="button" aria-pressed={country.published} onClick={() => updateCountry(index, { published: !country.published })}>{country.published ? "Видима" : "Прихована"}</button>
                  <button className={styles.iconDangerButton} type="button" onClick={() => removeCountry(index)} aria-label={`Видалити ${country.label}`}><Trash2 size={17} /></button>
                </article>)}
                {!countries.length ? <div className={styles.largeEmpty}><Globe2 size={36} /><h3>Список країн порожній</h3><p>Додайте країну та вкажіть вантажі, з якими працює термінал.</p><button className={styles.secondaryButton} type="button" onClick={addCountry}><Plus size={17} /> Додати країну</button></div> : null}
              </div>
            </section>
          ) : null}

          {activeTab === "galleries" ? (
            <section className={styles.tabPanel}>
              <div className={styles.panelHeading}>
                <div><p className={styles.sectionNumber}>{String(serviceDrafts.length).padStart(2, "0")}</p><h2>Редактор послуг</h2><p>Змінюйте реальні картки послуг, які відвідувачі бачать на головній сторінці.</p></div>
                <div className={styles.headingActions}><button className={styles.saveButton} type="button" onClick={saveServices} disabled={!dirty.galleries || busy !== null}><Save size={17} /> {busy === "save-galleries" ? "Зберігаємо…" : "Зберегти послуги"}</button></div>
              </div>
              <div className={styles.splitEditor}>
                <aside className={styles.itemList} aria-label="Список послуг">
                  {serviceDrafts.map((service, index) => <button type="button" className={selectedServiceId === service.id ? styles.selectedItem : ""} key={service.id} onClick={() => setSelectedServiceId(service.id)}><span className={styles.itemThumb}>{service.imageUrl ? <img src={service.imageUrl} alt="" /> : <ImageIcon size={20} />}</span><span><strong>{service.title}</strong><small>Послуга {String(index + 1).padStart(2, "0")} · Опубліковано</small></span></button>)}
                </aside>
                <div className={styles.editorPane}>
                  {selectedService ? <>
                    <div className={styles.editorToolbar}><span>Картка та сторінка послуги</span><Link href={`/details/${selectedService.id}`} target="_blank"><ExternalLink size={15} /> Переглянути</Link></div>
                    <label>Заголовок<input value={selectedService.title} disabled={busy !== null} onChange={(event) => updateService(selectedService.id, { title: event.target.value })} maxLength={160} /></label>
                    <label>Короткий опис<textarea rows={5} value={selectedService.description} disabled={busy !== null} onChange={(event) => updateService(selectedService.id, { description: event.target.value })} maxLength={800} /></label>
                    <div className={styles.imageEditor}><div className={styles.imagePreview}>{selectedService.imageUrl ? <img src={selectedService.imageUrl} alt={`Обкладинка послуги «${selectedService.title}»`} /> : <ImageIcon size={42} />}</div><div><strong>Фотографія послуги</strong><p>Це зображення показується на головній сторінці та на сторінці послуги.</p><label className={styles.uploadButton}><Upload size={16} /> Завантажити фотографію<input type="file" accept="image/*" disabled={busy !== null} onChange={async (event) => { const file = event.target.files?.[0]; event.currentTarget.value = ""; if (!file) return; const url = await uploadImage(`admin-service-${selectedService.id}`, file); if (url) updateService(selectedService.id, { imageUrl: url }); }} /></label></div></div>
                  </> : <div className={styles.largeEmpty}><ImageIcon size={36} /><h3>Оберіть послугу</h3><p>У списку доступні всі шість напрямів Novex Terminal.</p></div>}
                </div>
              </div>
            </section>
          ) : null}

          {activeTab === "pages" ? (
            <section className={styles.tabPanel}>
              <div className={styles.panelHeading}>
                <div><p className={styles.sectionNumber}>{String(pages.length).padStart(2, "0")}</p><h2>Конструктор повноекранних блоків</h2><p>Кожен створений блок займає цілий екран на головній сторінці. Посилання у верхньому й нижньому меню плавно прокручує сайт до нього.</p></div>
                <button className={styles.secondaryButton} type="button" onClick={newPage} disabled={busy !== null}><Plus size={17} /> Нова сторінка</button>
              </div>
              <div className={`${styles.splitEditor} ${styles.pageSplit}`}>
                <aside className={styles.itemList}>
                  {pages.map((page) => <button type="button" className={pageDraft?.id === page.id ? styles.selectedItem : ""} key={page.id} onClick={() => selectPage(page)}><span className={styles.itemThumb}>{page.imageUrl ? <img src={page.imageUrl} alt="" /> : <FileText size={19} />}</span><span><strong>{page.title}</strong><small>{page.published ? `/${page.slug}` : "Чернетка"}</small></span></button>)}
                  {!pages.length ? <div className={styles.emptyState}><FileText size={28} /><strong>Сторінок ще немає</strong><p>Створіть першу сторінку.</p></div> : null}
                </aside>
                <div className={styles.editorPane}>
                  {pageDraft ? <form onSubmit={savePage}>
                    <div className={styles.editorToolbar}><span>{pageDraft.published ? "Сторінку буде опубліковано" : "Сторінка збережеться як чернетка"}</span><div>{pages.some((page) => page.id === pageDraft.id) ? <Link href={`/details/${pageDraft.slug}`} target="_blank"><ExternalLink size={15} /> Переглянути</Link> : null}<button className={styles.dangerButton} type="button" onClick={deletePage} disabled={busy !== null}><Trash2 size={16} /> Видалити</button></div></div>
                    <div className={styles.twoColumns}><label>Назва сторінки<input value={pageDraft.title} onChange={(event) => updatePageTitle(event.target.value)} maxLength={160} required /></label><label>Адреса сторінки<input value={pageDraft.slug} onChange={(event) => updatePageDraft({ slug: slugifyPageTitle(event.target.value) })} maxLength={80} required /></label></div>
                    <div className={styles.twoColumns}><label>Категорія<input value={pageDraft.category} onChange={(event) => updatePageDraft({ category: event.target.value })} maxLength={80} required /></label><label className={styles.checkboxLabel}><input type="checkbox" checked={pageDraft.published} onChange={(event) => updatePageDraft({ published: event.target.checked })} /><span><strong>Опублікувати сторінку</strong><small>Вона стане доступною відвідувачам</small></span></label></div>
                    <label>Короткий опис<textarea rows={3} value={pageDraft.intro} onChange={(event) => updatePageDraft({ intro: event.target.value })} maxLength={2000} required /></label>
                    <div className={styles.coverGrid}><div className={styles.imageEditor}><div className={styles.imagePreview}>{pageDraft.imageUrl ? <img src={pageDraft.imageUrl} alt="Обкладинка сторінки" /> : <ImageIcon size={42} />}</div><div><strong>Обкладинка</strong><label className={styles.uploadButton}><Upload size={16} /> Завантажити<input type="file" accept="image/*" disabled={busy !== null} onChange={async (event) => { const file = event.target.files?.[0]; event.currentTarget.value = ""; if (!file) return; const url = await uploadImage(`admin-page-cover-${pageDraft.id}`, file); if (url) updatePageDraft({ imageUrl: url }); }} /></label></div></div><div className={styles.gradientFields}><label>Початок градієнта<input type="color" value={pageDraft.gradientFrom} onChange={(event) => updatePageDraft({ gradientFrom: event.target.value })} /></label><label>Кінець градієнта<input type="color" value={pageDraft.gradientTo} onChange={(event) => updatePageDraft({ gradientTo: event.target.value })} /></label></div></div>

                    <div className={styles.blockHeading}><div><h3>Блоки сторінки</h3><p>Перетягуйте порядок кнопками зі стрілками.</p></div><div><button type="button" onClick={() => addPageBlock("heading")}><Plus size={15} /> Заголовок</button><button type="button" onClick={() => addPageBlock("paragraph")}><Plus size={15} /> Абзац</button><button type="button" onClick={() => addPageBlock("image")}><Plus size={15} /> Зображення</button></div></div>
                    <div className={styles.blockList}>
                      {pageBlocks.map((block, index) => <article className={styles.blockCard} key={block.id}>
                        <div className={styles.blockCardTop}><span>{block.type === "heading" ? "Заголовок" : block.type === "paragraph" ? "Текстовий абзац" : "Зображення"}</span><div><button type="button" disabled={index === 0} onClick={() => movePageBlock(index, -1)} aria-label="Перемістити блок вище"><ArrowUp size={16} /></button><button type="button" disabled={index === pageBlocks.length - 1} onClick={() => movePageBlock(index, 1)} aria-label="Перемістити блок нижче"><ArrowDown size={16} /></button><button type="button" onClick={() => removePageBlock(block.id)} aria-label="Видалити блок"><Trash2 size={16} /></button></div></div>
                        {block.type === "heading" ? <label>Текст заголовка<input value={block.content} onChange={(event) => updatePageBlock(block.id, { content: event.target.value })} maxLength={240} /></label> : null}
                        {block.type === "paragraph" ? <label>Текст абзацу<textarea rows={6} value={block.content} onChange={(event) => updatePageBlock(block.id, { content: event.target.value })} maxLength={6000} /></label> : null}
                        {block.type === "image" ? <div className={styles.imageEditor}><div className={styles.imagePreview}>{block.imageUrl ? <img src={block.imageUrl} alt={block.content || "Зображення блоку"} /> : <ImageIcon size={42} />}</div><div><label>Опис зображення<input value={block.content} onChange={(event) => updatePageBlock(block.id, { content: event.target.value })} maxLength={300} /></label><label className={styles.uploadButton}><Upload size={16} /> Завантажити зображення<input type="file" accept="image/*" disabled={busy !== null} onChange={async (event) => { const file = event.target.files?.[0]; event.currentTarget.value = ""; if (!file) return; const url = await uploadImage(`admin-page-block-${pageDraft.id}-${block.id}`, file); if (url) updatePageBlock(block.id, { imageUrl: url }); }} /></label></div></div> : null}
                        <div className={styles.alignmentControl}><span>Вирівнювання</span><div>{(["left", "center", "right"] as const).map((align) => <button className={block.align === align ? styles.activeAlign : ""} type="button" key={align} onClick={() => updatePageBlock(block.id, { align })} aria-label={align === "left" ? "Ліворуч" : align === "center" ? "По центру" : "Праворуч"}>{align === "left" ? <AlignLeft size={16} /> : align === "center" ? <AlignCenter size={16} /> : <AlignRight size={16} />}</button>)}</div></div>
                      </article>)}
                    </div>
                    <div className={styles.stickyActions}><span>{dirty.pages ? "Сторінка має незбережені зміни" : "Сторінку синхронізовано"}</span><button className={styles.saveButton} type="submit" disabled={!dirty.pages || busy !== null}><Save size={17} /> {busy === "save-pages" ? "Зберігаємо…" : "Зберегти сторінку"}</button></div>
                  </form> : <div className={styles.largeEmpty}><FileText size={38} /><h3>Створіть або оберіть сторінку</h3><p>Конструктор підтримує заголовки, абзаци, зображення та вирівнювання.</p><button className={styles.secondaryButton} type="button" onClick={newPage}><Plus size={17} /> Нова сторінка</button></div>}
                </div>
              </div>
            </section>
          ) : null}
        </div>
      </section>
    </main>
  );
}
