export const NEWS_DATA_KEY = "news:data-v1" as const;
export const PARTNERS_DATA_KEY = "partners:data-v1" as const;
export const COUNTRIES_DATA_KEY = "countries:data-v1" as const;
export const SERVICE_GALLERIES_DATA_KEY = "service-galleries:data-v1" as const;

export const SITE_CONTENT_KEYS = {
  news: NEWS_DATA_KEY,
  partners: PARTNERS_DATA_KEY,
  countries: COUNTRIES_DATA_KEY,
  serviceGalleries: SERVICE_GALLERIES_DATA_KEY,
} as const;

export const ISO_COUNTRY_CODES = [
  "AD", "AE", "AF", "AG", "AI", "AL", "AM", "AO", "AQ", "AR", "AS", "AT", "AU", "AW", "AX", "AZ",
  "BA", "BB", "BD", "BE", "BF", "BG", "BH", "BI", "BJ", "BL", "BM", "BN", "BO", "BQ", "BR", "BS", "BT", "BV", "BW", "BY", "BZ",
  "CA", "CC", "CD", "CF", "CG", "CH", "CI", "CK", "CL", "CM", "CN", "CO", "CR", "CU", "CV", "CW", "CX", "CY", "CZ",
  "DE", "DJ", "DK", "DM", "DO", "DZ", "EC", "EE", "EG", "EH", "ER", "ES", "ET",
  "FI", "FJ", "FK", "FM", "FO", "FR", "GA", "GB", "GD", "GE", "GF", "GG", "GH", "GI", "GL", "GM", "GN", "GP", "GQ", "GR", "GS", "GT", "GU", "GW", "GY",
  "HK", "HM", "HN", "HR", "HT", "HU", "ID", "IE", "IL", "IM", "IN", "IO", "IQ", "IR", "IS", "IT",
  "JE", "JM", "JO", "JP", "KE", "KG", "KH", "KI", "KM", "KN", "KP", "KR", "KW", "KY", "KZ",
  "LA", "LB", "LC", "LI", "LK", "LR", "LS", "LT", "LU", "LV", "LY",
  "MA", "MC", "MD", "ME", "MF", "MG", "MH", "MK", "ML", "MM", "MN", "MO", "MP", "MQ", "MR", "MS", "MT", "MU", "MV", "MW", "MX", "MY", "MZ",
  "NA", "NC", "NE", "NF", "NG", "NI", "NL", "NO", "NP", "NR", "NU", "NZ",
  "OM", "PA", "PE", "PF", "PG", "PH", "PK", "PL", "PM", "PN", "PR", "PS", "PT", "PW", "PY", "QA",
  "RE", "RO", "RS", "RU", "RW", "SA", "SB", "SC", "SD", "SE", "SG", "SH", "SI", "SJ", "SK", "SL", "SM", "SN", "SO", "SR", "SS", "ST", "SV", "SX", "SY", "SZ",
  "TC", "TD", "TF", "TG", "TH", "TJ", "TK", "TL", "TM", "TN", "TO", "TR", "TT", "TV", "TW", "TZ",
  "UA", "UG", "UM", "US", "UY", "UZ", "VA", "VC", "VE", "VG", "VI", "VN", "VU", "WF", "WS", "YE", "YT", "ZA", "ZM", "ZW",
] as const;

export type IsoCountryCode = (typeof ISO_COUNTRY_CODES)[number];

export type NewsItem = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  imageUrl: string;
  publishedAt: string;
  published: boolean;
};

export type PartnerItem = {
  id: string;
  name: string;
  logoUrl: string;
  website: string;
  description: string;
  published: boolean;
};

export type CargoCountry = {
  code: IsoCountryCode;
  label: string;
  cargoTypes: string[];
  published: boolean;
};

export type ServiceGalleryCard = {
  id: string;
  imageUrl: string;
  title: string;
  subtitle: string;
};

export type ServiceGalleryMap = Record<string, ServiceGalleryCard[]>;

export const NEWS_FALLBACK_IMAGES = [
  "/web/industrial-conveyor.jpg",
  "/web/grain-port-loading-albany.jpg",
  "/web/grain-trucks-three.jpg",
  "/web/grain-train-2.jpg",
  "/web/grain-silos-field.jpg",
  "/web/lab-test-tubes.jpg",
  "/web/grain-bulk-pier86.jpg",
  "/web/port-sunset-cranes.jpg",
  "/web/grain-train-3.jpg",
  "/web/grain-train-4.jpg",
  "/web/grain-train-wsdot.jpg",
  "/web/grain-bulk-bunge.jpg",
  "/web/grain-silos-blue.jpg",
  "/web/grain-silos-clear.jpg",
  "/web/grain-silos-industrial.jpg",
  "/web/lab-microscope-white.jpg",
  "/web/lab-microscopes-row.jpg",
  "/web/grain-silo-barn.jpg",
  "/web/grain-silo-equipment.jpg",
  "/web/grain-trucks-rural.jpg",
] as const;

const NEWS_IMAGE_BY_ID: Readonly<Record<string, string>> = Object.freeze({
  "news-transfer-cycle": NEWS_FALLBACK_IMAGES[0],
  "news-vessel-loading": NEWS_FALLBACK_IMAGES[1],
  "news-road-logistics": NEWS_FALLBACK_IMAGES[2],
  "news-rail-logistics": NEWS_FALLBACK_IMAGES[3],
  "news-storage": NEWS_FALLBACK_IMAGES[4],
  "news-laboratory": NEWS_FALLBACK_IMAGES[5],
  "news-complex-rate": NEWS_FALLBACK_IMAGES[6],
  "news-principles": NEWS_FALLBACK_IMAGES[7],
});

function stableNewsImageIndex(id: string) {
  let hash = 0;
  for (const character of id) hash = ((hash * 31) + character.charCodeAt(0)) >>> 0;
  return hash % NEWS_FALLBACK_IMAGES.length;
}

export function getNewsFallbackImageUrl(item: Pick<NewsItem, "id">) {
  return NEWS_IMAGE_BY_ID[item.id] || NEWS_FALLBACK_IMAGES[stableNewsImageIndex(item.id)];
}

export function getNewsImageUrl(item: Pick<NewsItem, "id" | "imageUrl">) {
  return item.imageUrl || getNewsFallbackImageUrl(item);
}

export function resolveNewsImageUrls(items: readonly Pick<NewsItem, "id" | "imageUrl">[]) {
  const result = new Map<string, string>();
  const used = new Set<string>();

  items.forEach((item) => {
    const preferred = getNewsImageUrl(item);
    let selected = !used.has(preferred) ? preferred : "";
    if (!selected) {
      const start = stableNewsImageIndex(item.id);
      for (let offset = 0; offset < NEWS_FALLBACK_IMAGES.length; offset += 1) {
        const candidate = NEWS_FALLBACK_IMAGES[(start + offset) % NEWS_FALLBACK_IMAGES.length];
        if (!used.has(candidate)) {
          selected = candidate;
          break;
        }
      }
    }
    selected ||= preferred;
    result.set(item.id, selected);
    used.add(selected);
  });

  return result;
}

export function sortNewsNewestFirst<T extends Pick<NewsItem, "publishedAt">>(items: readonly T[]) {
  return [...items].sort((left, right) => {
    const rightTime = new Date(right.publishedAt).getTime();
    const leftTime = new Date(left.publishedAt).getTime();
    return (Number.isNaN(rightTime) ? 0 : rightTime) - (Number.isNaN(leftTime) ? 0 : leftTime);
  });
}

export const DEFAULT_NEWS_ITEMS: readonly NewsItem[] = Object.freeze([
  {
    id: "news-transfer-cycle",
    slug: "kompleksna-perevalka-zerna",
    title: "Як організована комплексна перевалка зерна",
    summary: "Від прибуття вантажу до навантаження на морське судно — один узгоджений логістичний цикл.",
    body: "Комплексна перевалка охоплює приймання вантажу автомобільним або залізничним транспортом, зважування, лабораторний контроль, зберігання та формування суднової партії.\n\nПісля підготовки партії команда координує доставку до порту, експедирування, навантаження на борт судна й оформлення супровідних документів.",
    imageUrl: NEWS_FALLBACK_IMAGES[0],
    publishedAt: "2026-07-12",
    published: true,
  },
  {
    id: "news-vessel-loading",
    slug: "mozhlyvosti-navantazhennia-suden",
    title: "Можливості навантаження суден",
    summary: "Термінал працює із суднами класу Coaster–Panamax та узгоджує програму з параметрами кожної партії.",
    body: "Орієнтовна продуктивність навантаження судна становить 8–12 тисяч тонн на добу. Параметри операції залежать від характеристик вантажу, судна, причалу та погодженого графіка.\n\nДля суднонавантажувальних операцій використовується понад десять одиниць спеціалізованої техніки.",
    imageUrl: NEWS_FALLBACK_IMAGES[1],
    publishedAt: "2026-07-12",
    published: true,
  },
  {
    id: "news-road-logistics",
    slug: "avtomobilne-pryimannia-vantazhiv",
    title: "Автомобільне приймання вантажів",
    summary: "Організований рух до 200 автомобілів на добу, дві вагові та накопичувальний майданчик.",
    body: "Автомобільна інфраструктура допомагає підтримувати стабільний ритм приймання зернових вантажів і скорочувати час очікування.\n\nГрафік надходження транспорту погоджується з формуванням суднової партії та подальшими етапами перевалки.",
    imageUrl: NEWS_FALLBACK_IMAGES[2],
    publishedAt: "2026-07-12",
    published: true,
  },
  {
    id: "news-rail-logistics",
    slug: "zaliznychna-infrastruktura-kompleksu",
    title: "Залізнична інфраструктура комплексу",
    summary: "Власні колії, накопичувальний парк і маневровий локомотив для роботи з вагонопотоком.",
    body: "Novex Terminal може розвантажувати до 100 вагонів на добу. Власна інфраструктура дає змогу організовувати подавання вагонів і координувати їх із роботою складу.\n\nЗалізничне приймання синхронізується з лабораторним контролем, зберіганням і графіком навантаження судна.",
    imageUrl: NEWS_FALLBACK_IMAGES[3],
    publishedAt: "2026-07-12",
    published: true,
  },
  {
    id: "news-storage",
    slug: "skladskyi-kompleks-150000-tonn",
    title: "Складський комплекс місткістю 150 000 тонн",
    summary: "Бетонні підлогові та металеві склади підтримують безперервний експортний ланцюг.",
    body: "Складський комплекс розташований за межами території морського порту. Таке розміщення допомагає мінімізувати операційні ризики й підтримувати стабільну роботу.\n\nУ межах комплексної ставки передбачене зберігання вантажу до 30 діб із подальшим формуванням суднової партії.",
    imageUrl: NEWS_FALLBACK_IMAGES[4],
    publishedAt: "2026-07-12",
    published: true,
  },
  {
    id: "news-laboratory",
    slug: "tsilodobovyi-laboratornyi-kontrol",
    title: "Цілодобовий лабораторний контроль",
    summary: "Контроль кожної партії зернових культур і продуктів їх переробки на ключових етапах логістики.",
    body: "Лабораторія працює цілодобово та проводить необхідні аналізи відповідно до чинних стандартів.\n\nРезультати використовуються під час приймання, зберігання, формування суднової партії та навантаження на судно.",
    imageUrl: NEWS_FALLBACK_IMAGES[5],
    publishedAt: "2026-07-12",
    published: true,
  },
  {
    id: "news-complex-rate",
    slug: "shcho-vkhodyt-do-kompleksnoi-stavky",
    title: "Що входить до комплексної ставки",
    summary: "Єдиний набір послуг від приймання вантажу до оформлення супровідних документів.",
    body: "Комплексна ставка об’єднує приймання, перевезення на склад, перевантаження, зберігання до 30 діб, лабораторний контроль і формування суднової партії.\n\nДо неї також входять доставка до порту, експедирування, навантаження на борт судна та оформлення супровідних документів.",
    imageUrl: NEWS_FALLBACK_IMAGES[6],
    publishedAt: "2026-07-12",
    published: true,
  },
  {
    id: "news-principles",
    slug: "pryntsypy-roboty-novex-terminal",
    title: "Принципи роботи Novex Terminal",
    summary: "Надійність, безпека, якість, ефективність і довгострокове партнерство.",
    body: "Команда будує співпрацю на професіоналізмі, прозорості та відповідальності. Контроль кожного етапу допомагає виконувати взяті зобов’язання й підтримувати якість обслуговування.\n\nЛогістичні рішення адаптуються до завдання клієнта, характеристик вантажу та погодженого графіка.",
    imageUrl: NEWS_FALLBACK_IMAGES[7],
    publishedAt: "2026-07-12",
    published: true,
  },
]);
export const DEFAULT_PARTNER_ITEMS: readonly PartnerItem[] = Object.freeze([]);
export const DEFAULT_CARGO_COUNTRIES: readonly CargoCountry[] = Object.freeze([
  { code: "CA", label: "Канада", cargoTypes: ["Зернові вантажі"], published: true },
  { code: "US", label: "Сполучені Штати Америки", cargoTypes: ["Зернові вантажі"], published: true },
  { code: "BR", label: "Південна Америка", cargoTypes: ["Зернові вантажі"], published: true },
  { code: "UA", label: "Україна", cargoTypes: ["Зернові вантажі"], published: true },
  { code: "RO", label: "Румунія", cargoTypes: ["Зернові вантажі"], published: true },
  { code: "GB", label: "Велика Британія", cargoTypes: ["Зернові вантажі"], published: true },
  { code: "FR", label: "Франція", cargoTypes: ["Зернові вантажі"], published: true },
  { code: "NL", label: "Нідерланди", cargoTypes: ["Зернові вантажі"], published: true },
  { code: "ES", label: "Іспанія", cargoTypes: ["Зернові вантажі"], published: true },
  { code: "IT", label: "Італія", cargoTypes: ["Зернові вантажі"], published: true },
  { code: "TR", label: "Туреччина", cargoTypes: ["Зернові вантажі"], published: true },
  { code: "EG", label: "Єгипет", cargoTypes: ["Зернові вантажі"], published: true },
  { code: "IN", label: "Індія", cargoTypes: ["Зернові вантажі"], published: true },
  { code: "ZA", label: "Африка", cargoTypes: ["Зернові вантажі"], published: true },
  { code: "CN", label: "Китай", cargoTypes: ["Зернові вантажі"], published: true },
  { code: "JP", label: "Японія", cargoTypes: ["Зернові вантажі"], published: true },
]);
export const DEFAULT_SERVICE_GALLERIES: Readonly<ServiceGalleryMap> = Object.freeze({
  "service-1": [
    { id: "service-1-acceptance", imageUrl: "/web/grain-silos-metal.jpg", title: "Приймання вантажу", subtitle: "Послідовне приймання та підготовка зернових партій до наступних операцій." },
    { id: "service-1-control", imageUrl: "/web/lab-glassware-counter.jpg", title: "Контроль партії", subtitle: "Лабораторія працює цілодобово та контролює кожну партію вантажу." },
    { id: "service-1-storage", imageUrl: "/web/grain-silo-field.jpg", title: "Підготовка до зберігання", subtitle: "Вантаж розміщується у складському комплексі загальною місткістю 150 000 тонн." },
    { id: "service-1-transfer", imageUrl: "/web/industrial-conveyor.jpg", title: "Перевалка зерна", subtitle: "Конвеєрне обладнання підтримує безперервний рух зерна між етапами." },
  ],
  "service-2": [
    { id: "service-2-planning", imageUrl: "/web/grain-bulk-pier86.jpg", title: "Планування суднової партії", subtitle: "Формування партії узгоджується з характеристиками вантажу, судна та графіком." },
    { id: "service-2-berth", imageUrl: "/web/port-cranes-a.jpg", title: "Робота біля причалу", subtitle: "Термінал працює із суднами класу Coaster–Panamax та осадкою 9–15 метрів." },
    { id: "service-2-loading", imageUrl: "/web/grain-port-loading-albany.jpg", title: "Навантаження на борт", subtitle: "Продуктивність суднонавантаження становить 8–12 тисяч тонн на добу." },
    { id: "service-2-departure", imageUrl: "/web/grain-bulk-bunge.jpg", title: "Відправлення судна", subtitle: "Команда координує завантаження, документи та завершення суднової операції." },
  ],
  "service-3": [
    { id: "service-3-arrival", imageUrl: "/web/grain-trucks-three.jpg", title: "Прибуття автотранспорту", subtitle: "Автомобільна інфраструктура комплексу приймає до 200 машин на добу." },
    { id: "service-3-route", imageUrl: "/web/grain-silo-barn.jpg", title: "Координація маршруту", subtitle: "Час подачі та рух зерновозів узгоджується з операційним графіком." },
    { id: "service-3-yard", imageUrl: "/web/grain-silo-equipment.jpg", title: "Накопичувальний майданчик", subtitle: "Великий майданчик допомагає впорядкувати чергу та скоротити очікування." },
    { id: "service-3-unloading", imageUrl: "/web/grain-trucks-rural.jpg", title: "Подача до зерносховища", subtitle: "Зерновози послідовно подаються до зон зважування, контролю та приймання." },
  ],
  "service-4": [
    { id: "service-4-arrival", imageUrl: "/web/grain-train-2.jpg", title: "Прибуття вагонів", subtitle: "Залізнична інфраструктура дозволяє розвантажувати до 100 вагонів на добу." },
    { id: "service-4-rail", imageUrl: "/web/grain-train-3.jpg", title: "Залізнична інфраструктура", subtitle: "Комплекс має власні колії та накопичувальний парк для зернових вагонів." },
    { id: "service-4-movement", imageUrl: "/web/grain-train-4.jpg", title: "Маневрові операції", subtitle: "Власний маневровий локомотив забезпечує організовану подачу вагонів." },
    { id: "service-4-terminal", imageUrl: "/web/grain-train-wsdot.jpg", title: "Доставка до комплексу", subtitle: "Подача вагонів синхронізується зі складською та судновою програмами." },
  ],
  "service-5": [
    { id: "service-5-complex", imageUrl: "/web/grain-silos-field.jpg", title: "Складський комплекс", subtitle: "Одночасне зберігання до 150 000 тонн зернових вантажів." },
    { id: "service-5-capacity", imageUrl: "/web/grain-silos-blue.jpg", title: "Потужності зберігання", subtitle: "У комплексній ставці передбачено зберігання вантажу до 30 діб." },
    { id: "service-5-warehouse", imageUrl: "/web/grain-silos-industrial.jpg", title: "Рух вантажу на складі", subtitle: "Бетонні підлогові та металеві склади поєднані з перевантажувальним обладнанням." },
    { id: "service-5-control", imageUrl: "/web/grain-silos-clear.jpg", title: "Збереження якості", subtitle: "Лабораторний контроль супроводжує вантаж під час приймання та зберігання." },
  ],
  "service-6": [
    { id: "service-6-sampling", imageUrl: "/web/lab-test-tubes.jpg", title: "Відбір проб", subtitle: "Контроль проводиться для кожної партії зернових культур і продуктів переробки." },
    { id: "service-6-analysis", imageUrl: "/web/lab-microscope-white.jpg", title: "Лабораторний аналіз", subtitle: "Лабораторія працює цілодобово та оперативно надає результати." },
    { id: "service-6-equipment", imageUrl: "/web/lab-microscopes-row.jpg", title: "Сучасне обладнання", subtitle: "Дослідження виконуються за сертифікованими методиками та чинними стандартами." },
    { id: "service-6-result", imageUrl: "/web/lab-glassware-shelf.jpg", title: "Результати контролю", subtitle: "Дані аналізів супроводжують вантаж на всіх основних етапах перевалки." },
  ],
});

const COUNTRY_CODE_SET = new Set<string>(ISO_COUNTRY_CODES);
const UKRAINIAN_REGION_NAMES = new Intl.DisplayNames(["uk"], { type: "region" });

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function boolean(value: unknown, fallback = true) {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    if (value.toLowerCase() === "false") return false;
    if (value.toLowerCase() === "true") return true;
  }
  return fallback;
}

function slug(value: unknown) {
  return text(value)
    .toLocaleLowerCase("uk")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

function imageUrl(value: unknown) {
  const candidate = text(value);
  if (candidate.startsWith("/") && !candidate.startsWith("//")) return candidate;
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : "";
  } catch {
    return "";
  }
}

function externalUrl(value: unknown) {
  const candidate = text(value);
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : "";
  } catch {
    return "";
  }
}

function stringList(value: unknown) {
  const values = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(/[,;\n]/)
      : [];
  return [...new Set(values.map(text).filter(Boolean))].slice(0, 24);
}

function parseJson(value: unknown): unknown {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}

function listFrom(value: unknown, aliases: string[]) {
  const parsed = parseJson(value);
  if (Array.isArray(parsed)) return parsed;
  if (!isRecord(parsed)) return [];
  for (const alias of aliases) {
    if (Array.isArray(parsed[alias])) return parsed[alias];
  }
  return [];
}

function uniqueBy<T>(items: T[], identity: (item: T) => string) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = identity(item);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function normalizeCountryCode(value: unknown): IsoCountryCode | null {
  const code = text(value).toUpperCase();
  return COUNTRY_CODE_SET.has(code) ? code as IsoCountryCode : null;
}

export function getCountryFlag(value: string) {
  const code = normalizeCountryCode(value);
  if (!code) return "";
  return String.fromCodePoint(...[...code].map((character) => 127397 + character.charCodeAt(0)));
}

export function getCountryNameUk(value: string) {
  const code = normalizeCountryCode(value);
  if (!code) return "";
  return UKRAINIAN_REGION_NAMES.of(code) || code;
}

export function parseNewsItems(value: unknown): NewsItem[] {
  const result = listFrom(value, ["items", "news"]).flatMap((entry): NewsItem[] => {
    if (!isRecord(entry)) return [];
    const itemSlug = slug(entry.slug || entry.id || entry.title);
    const title = text(entry.title || entry.name);
    if (!itemSlug || !title) return [];
    return [{
      id: text(entry.id) || itemSlug,
      slug: itemSlug,
      title,
      summary: text(entry.summary || entry.excerpt || entry.intro),
      body: text(entry.body || entry.content || entry.text),
      imageUrl: imageUrl(entry.imageUrl || entry.image || entry.photoUrl),
      publishedAt: text(entry.publishedAt || entry.date || entry.createdAt),
      published: boolean(entry.published, true),
    }];
  });
  return uniqueBy(result, (item) => item.slug);
}

export function parsePartnerItems(value: unknown): PartnerItem[] {
  const result = listFrom(value, ["items", "partners"]).flatMap((entry): PartnerItem[] => {
    if (!isRecord(entry)) return [];
    const name = text(entry.name || entry.title);
    const id = text(entry.id) || slug(name);
    if (!id || !name) return [];
    return [{
      id,
      name,
      logoUrl: imageUrl(entry.logoUrl || entry.logo || entry.imageUrl),
      website: externalUrl(entry.website || entry.websiteUrl || entry.url),
      description: text(entry.description || entry.summary),
      published: boolean(entry.published, true),
    }];
  });
  return uniqueBy(result, (item) => item.id);
}

export function parseCargoCountries(value: unknown): CargoCountry[] {
  const result = listFrom(value, ["items", "countries", "destinations"]).flatMap((entry): CargoCountry[] => {
    if (!isRecord(entry)) return [];
    const code = normalizeCountryCode(entry.code || entry.countryCode || entry.isoCode);
    if (!code) return [];
    return [{
      code,
      label: text(entry.label || entry.name),
      cargoTypes: stringList(entry.cargoTypes || entry.cargos || entry.cargo || entry.products || entry.commodities),
      published: boolean(entry.published, true),
    }];
  });
  return uniqueBy(result, (item) => item.code);
}

export function currentCargoCountries(items: readonly CargoCountry[]) {
  const codes = new Set(items.map((item) => item.code));
  const isLegacyLongList = items.length >= 24
    && ["BD", "ID", "KR", "PK", "VN"].every((code) => codes.has(code as IsoCountryCode));
  return items.length && !isLegacyLongList ? [...items] : [...DEFAULT_CARGO_COUNTRIES];
}

export function parseServiceGalleryMap(value: unknown): ServiceGalleryMap {
  const parsed = parseJson(value);
  if (!isRecord(parsed)) return {};
  const source = isRecord(parsed.galleries)
    ? parsed.galleries
    : isRecord(parsed.services)
      ? parsed.services
      : parsed;

  const galleries: ServiceGalleryMap = {};
  for (const [rawKey, rawCards] of Object.entries(source)) {
    const key = slug(rawKey);
    if (!key || !Array.isArray(rawCards)) continue;

    const cards = rawCards.flatMap((entry, index): ServiceGalleryCard[] => {
      if (!isRecord(entry)) return [];
      const cardImageUrl = imageUrl(entry.imageUrl || entry.image || entry.photoUrl);
      if (!cardImageUrl) return [];
      return [{
        id: text(entry.id) || `${key}-${index + 1}`,
        imageUrl: cardImageUrl,
        title: text(entry.title || entry.name),
        subtitle: text(entry.subtitle || entry.description || entry.caption),
      }];
    });

    const uniqueCards = uniqueBy(cards, (card) => card.id);
    if (uniqueCards.length) galleries[key] = uniqueCards;
  }
  return galleries;
}
