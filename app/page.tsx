"use client";

import { createContext, FormEvent, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Award, Boxes, Clock3, Gauge, Handshake, Mail, MapPin, Microscope, PackageCheck, Phone, Ship, ShieldCheck, TrainFront, Truck, UsersRound, Warehouse, Wheat, Zap } from "lucide-react";
import { createPageDraft, CustomPage, parseCustomPagesPayload, slugifyPageTitle } from "./custom-pages";
import SiteHeader from "./components/SiteHeader";
import WorldCargoMap from "./components/WorldCargoMap";
import { useLanguage } from "./components/LanguageProvider";
import { announcePublishedPagesChanged, usePublishedPages } from "./components/PublishedPagesProvider";
import { translateContent } from "./content-translations";
import {
  COUNTRIES_DATA_KEY,
  currentCargoCountries,
  DEFAULT_CARGO_COUNTRIES,
  DEFAULT_NEWS_ITEMS,
  getNewsFallbackImageUrl,
  NEWS_DATA_KEY,
  parseCargoCountries,
  parseNewsItems,
  resolveNewsImageUrls,
  sortNewsNewestFirst,
} from "./site-data";
import { SERVICE_CONTENT } from "./service-content";

const heroPhoto = "/olk/hero-real.jpg";
const aboutPhoto = "/company/port-terminal.jpg";
const galleryPhotos = [
  "/olk/terminal-real.jpg",
  "/olk/truck-real.jpg",
  "/olk/buhler-1.jpg",
  "/olk/buhler-2.jpg",
  "/web/cargo-ship-redblue.jpg",
];
const additionalPhotos = [
  "/olk/gallery-1.jpg",
  "/olk/gallery-2.jpg",
  "/olk/gallery-3.jpg",
  "/olk/gallery-4.jpg",
  "/olk/gallery-5.jpg",
  "/olk/gallery-6.jpg",
];
const web3FormsAccessKey = "8a2d4eec-fbfb-4e0f-9abb-c9b322607d04";
const googleMapsUrl = "https://www.google.com/maps/search/?api=1&query=Sea+Port+of+Chornomorsk,+6+Pratsi+Street,+Chornomorsk,+Ukraine";
function formatNewsDate(value: string, language: "uk" | "en") {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = dateOnly
    ? new Date(Date.UTC(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3])))
    : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const locale = language === "en" ? "en-GB" : "uk-UA";
  const options: Intl.DateTimeFormatOptions = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }
    : { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Kyiv" };
  return new Intl.DateTimeFormat(locale, options).format(date);
}

const facts = [["150 000 тонн", "одночасного зберігання"], ["до 200", "автомобілів на добу"], ["до 100", "вагонів на добу"], ["8–12 тис. тонн", "навантаження судна за добу"]];
const process = ["Приймання авто або залізницею", "Зважування", "Лабораторний контроль", "Зберігання", "Довезення до борту", "Навантаження на судно"];
const serviceIcons = [Wheat, Ship, Truck, TrainFront, Warehouse, Microscope];
const factIcons = [Boxes, Truck, TrainFront, Ship];
const advantageIcons = [Zap, Award, UsersRound, ShieldCheck, Clock3, Handshake];
const processIcons = [PackageCheck, Gauge, Microscope, Warehouse, Truck, Ship];

const principles = [
  ["Надійність", "Виконуємо взяті на себе зобов’язання"],
  ["Безпека", "Контролюємо кожен етап логістичного процесу"],
  ["Якість", "Дотримуємося високих стандартів обслуговування"],
  ["Ефективність", "Оптимізуємо логістику для економії часу й коштів"],
  ["Партнерство", "Будуємо довгострокові взаємовигідні відносини"],
];

const capabilityCards: Array<[string, string, number]> = [
  ["ЗБЕРІГАННЯ", "Складський комплекс місткістю 150 000 тонн", 5],
  ["АВТОЛОГІСТИКА", "Приймання до 200 автомобілів на добу", 3],
  ["ЗАЛІЗНИЦЯ", "Розвантаження до 100 вагонів на добу", 4],
  ["ЛАБОРАТОРІЯ", "Цілодобовий контроль кожної партії", 6],
  ["СУДНОНАВАНТАЖЕННЯ", "Понад 10 одиниць власної техніки", 2],
  ["КОМПЛЕКСНА СТАВКА", "Зберігання до 30 діб і повний супровід", 1],
];

type ContentStore = {
  content: Record<string, string>;
  adminPassword: string;
  stageContent: (key: string, value: string) => void;
  uploadImage: (slot: string, file: File, stage?: boolean) => Promise<string>;
};
const ContentContext = createContext<ContentStore>({ content: {}, adminPassword: "", stageContent: () => {}, uploadImage: async () => "" });

function Editable({ id, children, admin, tag = "span", className = "" }: { id: string; children: React.ReactNode; admin: boolean; tag?: "span" | "p" | "h1" | "h2" | "h3"; className?: string }) {
  const { language } = useLanguage();
  const Tag = tag;
  const { content, stageContent } = useContext(ContentContext);
  const valueBeforeEditing = useRef("");
  const value = content[`text:${id}`];
  const resolved = value ?? children;
  const displayValue = !admin && typeof resolved === "string" ? translateContent(resolved, language) : resolved;
  return <Tag className={`${className} ${admin ? "editable" : ""}`} contentEditable={admin} suppressContentEditableWarning onFocus={(event) => { valueBeforeEditing.current = event.currentTarget.innerText; }} onBlur={(event) => { if (event.currentTarget.innerText !== valueBeforeEditing.current) stageContent(`text:${id}`, event.currentTarget.innerText); }}>{displayValue}</Tag>;
}

function HeroTitle({ admin }: { admin: boolean }) {
  const { language } = useLanguage();
  const { content, stageContent } = useContext(ContentContext);
  const valueBeforeEditing = useRef("");
  const rawValue = (content["text:hero-title-v4"] || "Перевалка зерна через порт Чорноморськ").replace(/\s+/g, " ").trim();
  const value = admin ? rawValue : translateContent(rawValue, language);
  const structured = language === "en" && !admin
    ? /^(.*?)(Grain)\s+(via the Port\s+.+)$/iu.exec(value)
    : /^(.*?)(зерна)\s+(через порт\s+.+)$/iu.exec(value);

  return (
    <h1
      className={admin ? "editable" : ""}
      contentEditable={admin}
      suppressContentEditableWarning
      onFocus={(event) => { valueBeforeEditing.current = event.currentTarget.innerText; }}
      onBlur={(event) => { if (event.currentTarget.innerText !== valueBeforeEditing.current) stageContent("text:hero-title-v4", event.currentTarget.innerText); }}
    >
      {structured ? <>{structured[1]}<em>{structured[2]}</em><br/>{structured[3]}</> : value}
    </h1>
  );
}

function EditableImage({ id, src, alt, admin, className = "", priority = false, onPreview }: { id: string; src: string; alt: string; admin: boolean; className?: string; priority?: boolean; onPreview?: (image: string, altText: string, trigger: HTMLButtonElement) => void }) {
  const { language } = useLanguage();
  const { content, uploadImage } = useContext(ContentContext);
  const input = useRef<HTMLInputElement>(null);
  const image = content[`image:${id}`] || src;
  const altText = translateContent(alt, language);
  const change = async (file?: File) => { if (file) await uploadImage(id, file); };
  const imageElement = <img src={image} alt={altText} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async"/>;

  if (onPreview && !admin) {
    return <button className={`image-wrap gallery-photo-trigger ${className}`} type="button" onClick={(event) => onPreview(image, altText, event.currentTarget)} aria-label={language === "en" ? `Open full screen: ${altText}` : `Відкрити на весь екран: ${altText}`}>{imageElement}</button>;
  }

  return <div className={`image-wrap ${className} ${admin ? "admin-image" : ""}`} onClick={() => admin && input.current?.click()}>{imageElement}<input ref={input} hidden type="file" accept="image/*" onChange={(e) => change(e.target.files?.[0])} />{admin && <span className="change-photo">Змінити фото</span>}</div>;
}

type GalleryPhoto = { src: string; alt: string };

function CustomPageSection({ page, language }: { page: CustomPage; language: "uk" | "en" }) {
  const translate = (value: string) => translateContent(value, language);
  return (
    <section className="custom-page-section" id={`page-${page.slug}`} aria-labelledby={`page-title-${page.id}`}>
      <img
        className="custom-page-section-image"
        src={page.imageUrl || "/web/grain-silos-structure.jpg"}
        alt={translate(page.title)}
        loading="lazy"
        decoding="async"
        onError={(event) => {
          const fallback = "/web/grain-silos-structure.jpg";
          if (!event.currentTarget.src.endsWith(fallback)) event.currentTarget.src = fallback;
        }}
      />
      <span
        className="custom-page-section-overlay"
        style={{ background: `linear-gradient(105deg, ${page.gradientFrom}ee 0%, ${page.gradientFrom}b8 42%, ${page.gradientTo}3f 100%), linear-gradient(180deg, transparent 45%, rgba(2, 28, 43, .72) 100%)` }}
        aria-hidden="true"
      />
      <div className="custom-page-section-copy">
        <p>{translate(page.category)}</p>
        <h2 id={`page-title-${page.id}`}>{translate(page.title)}</h2>
        <div>{translate(page.intro)}</div>
      </div>
    </section>
  );
}

export default function Home() {
  const { language } = useLanguage();
  const { publishedPages: navigationPages } = usePublishedPages();
  const english = language === "en";
  const tr = (value: string) => translateContent(value, language);
  const router = useRouter();
  const [admin, setAdmin] = useState(false);
  const [login, setLogin] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [selectedGalleryPhoto, setSelectedGalleryPhoto] = useState<GalleryPhoto | null>(null);
  const [content, setContent] = useState<Record<string, string>>({});
  const [savedContent, setSavedContent] = useState<Record<string, string>>({});
  const [pendingContent, setPendingContent] = useState<Record<string, string>>({});
  const [contentSaving, setContentSaving] = useState(false);
  const [mainSaveStatus, setMainSaveStatus] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [formStatus, setFormStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [customPages, setCustomPages] = useState<CustomPage[]>([]);
  const [pageEditor, setPageEditor] = useState(false);
  const [pageDraft, setPageDraft] = useState<CustomPage>(() => createPageDraft());
  const [pageSaving, setPageSaving] = useState(false);
  const [pageUploading, setPageUploading] = useState(false);
  const [pageEditorMessage, setPageEditorMessage] = useState("");
  const publishedNewsItems = sortNewsNewestFirst(
    (content[NEWS_DATA_KEY] === undefined ? [...DEFAULT_NEWS_ITEMS] : parseNewsItems(content[NEWS_DATA_KEY]))
      .filter((item) => item.published),
  );
  const newsImageUrls = resolveNewsImageUrls(publishedNewsItems);
  const newsItems = publishedNewsItems.slice(0, 3);
  const savedCargoCountries = content[COUNTRIES_DATA_KEY] === undefined
    ? [...DEFAULT_CARGO_COUNTRIES]
    : parseCargoCountries(content[COUNTRIES_DATA_KEY]);
  const cargoCountries = currentCargoCountries(savedCargoCountries)
    .filter((item) => item.published);
  const contactEmail = content["text:contact-email-v1"] || "Office@novexterminal.com";
  const contactPhone = content["text:contact-phone-v1"] || "0 67 473 7979";
  const contactPhoneHref = `tel:${contactPhone.replace(/[^\d+]/g, "")}`;
  const contactLocation = content["text:contact-location-v1"] || "вул. Праці, 6, Чорноморськ, Одеська область, Україна";
  const publishedPages = admin ? customPages.filter((page) => page.published) : navigationPages;
  const pendingContentCount = Object.keys(pendingContent).length;
  const mainRef = useRef<HTMLElement>(null);
  const pageEditorRef = useRef<HTMLDivElement>(null);
  const pageEditorReturnFocus = useRef<HTMLElement | null>(null);
  const pageUploadInput = useRef<HTMLInputElement>(null);
  const galleryLightboxRef = useRef<HTMLDivElement>(null);
  const galleryLightboxCloseRef = useRef<HTMLButtonElement>(null);
  const galleryLightboxReturnFocus = useRef<HTMLButtonElement | null>(null);

  useLayoutEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";

    const resetToTop = () => {
      if (window.location.hash) {
        window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}`);
      }
      const previousBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      document.documentElement.style.scrollBehavior = previousBehavior;
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) resetToTop();
    };

    resetToTop();
    const frame = window.requestAnimationFrame(() => {
      if (!window.location.hash) resetToTop();
      window.history.scrollRestoration = previousRestoration;
    });
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pageshow", handlePageShow);
      window.history.scrollRestoration = previousRestoration;
    };
  }, []);

  useEffect(() => {
    fetch("/api/content", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : {})
      .then((value: Record<string, string>) => { setContent(value); setSavedContent(value); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      ["/quote", "/request", "/news", "/details/about", ...SERVICE_CONTENT.map((service) => `/details/${service.id}`)]
        .forEach((route) => router.prefetch(route));
    }, 650);
    return () => window.clearTimeout(timer);
  }, [router]);

  useEffect(() => {
    if (!pendingContentCount) return;
    const warnAboutUnsavedChanges = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnAboutUnsavedChanges);
    return () => window.removeEventListener("beforeunload", warnAboutUnsavedChanges);
  }, [pendingContentCount]);

  useEffect(() => {
    const url = new URL(window.location.href);
    const sectionId = url.searchParams.get("go");
    const allowedSections = new Set(["about", "services", "infrastructure", "news", "destinations", "contact-info", "contacts", ...publishedPages.map((page) => `page-${page.slug}`)]);
    if (!sectionId || !allowedSections.has(sectionId)) return;
    const target = document.getElementById(sectionId);
    if (!target) return;
    const frame = window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      url.searchParams.delete("go");
      window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}`);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [publishedPages]);

  useEffect(() => {
    if (!pageEditor) return;
    const editor = pageEditorRef.current;
    const root = mainRef.current;
    if (!editor || !root) return;
    const previousOverflow = document.body.style.overflow;
    const backgroundElements = Array.from(root.children).filter((element) => element !== editor);
    const previousInert = backgroundElements.map((element) => (element as HTMLElement).inert);
    backgroundElements.forEach((element) => { (element as HTMLElement).inert = true; });

    const focusableElements = () => Array.from(editor.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'));
    const handleEditorKeys = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setPageEditor(false); return; }
      if (event.key !== "Tab") return;
      const focusable = focusableElements();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEditorKeys);
    const focusFrame = window.requestAnimationFrame(() => focusableElements()[0]?.focus());

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEditorKeys);
      backgroundElements.forEach((element, index) => { (element as HTMLElement).inert = previousInert[index]; });
      const returnTarget = pageEditorReturnFocus.current;
      window.requestAnimationFrame(() => {
        if (returnTarget?.isConnected) returnTarget.focus();
        else root.querySelector<HTMLElement>(".logo")?.focus();
      });
    };
  }, [pageEditor]);

  useEffect(() => {
    if (!selectedGalleryPhoto) return;
    const lightbox = galleryLightboxRef.current;
    const root = mainRef.current;
    if (!lightbox || !root) return;
    const previousOverflow = document.body.style.overflow;
    const backgroundElements = Array.from(root.children).filter((element) => element !== lightbox);
    const previousInert = backgroundElements.map((element) => (element as HTMLElement).inert);
    backgroundElements.forEach((element) => { (element as HTMLElement).inert = true; });

    const handleLightboxKeys = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setSelectedGalleryPhoto(null);
        return;
      }
      if (event.key === "Tab") {
        event.preventDefault();
        galleryLightboxCloseRef.current?.focus();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleLightboxKeys);
    const focusFrame = window.requestAnimationFrame(() => galleryLightboxCloseRef.current?.focus());

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleLightboxKeys);
      backgroundElements.forEach((element, index) => { (element as HTMLElement).inert = previousInert[index]; });
      const returnTarget = galleryLightboxReturnFocus.current;
      window.requestAnimationFrame(() => {
        if (returnTarget?.isConnected) returnTarget.focus();
      });
    };
  }, [selectedGalleryPhoto]);

  useLayoutEffect(() => {
    const root = mainRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const groups: Array<{ selector: string; variant: string; step?: number; heading?: boolean; alternate?: boolean }> = [
      { selector: ".facts > div", variant: "reveal-pop", step: 85 },
      { selector: ".about .copy", variant: "reveal-left" },
      { selector: ".about > .image-wrap", variant: "reveal-right" },
      { selector: ".section > h2", variant: "reveal-up", heading: true },
      { selector: ".service-grid article", variant: "reveal-left", step: 75, alternate: true },
      { selector: ".service-cta", variant: "reveal-up" },
      { selector: ".adv-grid > div", variant: "reveal-pop", step: 65 },
      { selector: ".advantages-summary", variant: "reveal-up" },
      { selector: ".process > .eyebrow", variant: "reveal-up" },
      { selector: ".steps > div", variant: "reveal-up", step: 75 },
      { selector: ".principles > .eyebrow", variant: "reveal-up" },
      { selector: ".principles-grid article", variant: "reveal-pop", step: 65 },
      { selector: ".gallery-grid > .image-wrap", variant: "reveal-zoom", step: 70 },
      { selector: ".gallery > .gold-btn", variant: "reveal-up" },
      { selector: ".news-grid article", variant: "reveal-pop", step: 70 },
      { selector: ".all-news", variant: "reveal-up" },
      { selector: ".cargo-map-reveal", variant: "reveal-up" },
      { selector: ".contact-info-copy", variant: "reveal-left" },
      { selector: ".contact-menu > a", variant: "reveal-pop", step: 75 },
      { selector: ".contact-photo", variant: "reveal-left" },
      { selector: ".contact form", variant: "reveal-right" },
      { selector: "footer > *", variant: "reveal-up", step: 70 },
    ];

    const elements = new Set<HTMLElement>();
    groups.forEach(({ selector, variant, step = 0, heading, alternate }) => {
      root.querySelectorAll<HTMLElement>(selector).forEach((element, index) => {
        const direction = alternate && index % 2 ? "reveal-right" : variant;
        element.classList.add("reveal-item", direction);
        if (heading) element.classList.add("reveal-heading");
        element.style.setProperty("--reveal-delay", `${Math.min(index * step, 360)}ms`);
        elements.add(element);
      });
    });

    root.classList.add("motion-ready");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const element = entry.target as HTMLElement;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.12) {
          element.classList.add("is-visible");
          return;
        }

        const viewportBottom = entry.rootBounds?.bottom ?? window.innerHeight;
        if (entry.boundingClientRect.top >= viewportBottom) {
          element.classList.remove("is-visible");
        }
      });
    }, { threshold: [0, 0.12], rootMargin: "0px" });

    elements.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
    };
  }, [newsItems.length]);

  const stageContent = (key: string, value: string) => {
    setContent((current) => ({ ...current, [key]: value }));
    setPendingContent((current) => {
      const next = { ...current };
      if (savedContent[key] === value) delete next[key];
      else next[key] = value;
      return next;
    });
    setMainSaveStatus("Є незбережені зміни.");
  };

  const savePendingContent = async () => {
    if (!adminPassword || contentSaving || !pendingContentCount) return;
    const changes = { ...pendingContent };
    setContentSaving(true);
    setMainSaveStatus("Зберігаємо зміни…");
    try {
      const response = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
        body: JSON.stringify({ items: changes }),
      });
      if (!response.ok) throw new Error("Не вдалося зберегти зміни");
      setSavedContent((current) => ({ ...current, ...changes }));
      setPendingContent((current) => {
        const next = { ...current };
        Object.entries(changes).forEach(([key, value]) => {
          if (next[key] === value) delete next[key];
        });
        return next;
      });
      setMainSaveStatus("Зміни збережено й опубліковано для всіх відвідувачів.");
    } catch {
      setMainSaveStatus("Не вдалося зберегти зміни. Спробуйте ще раз.");
    } finally {
      setContentSaving(false);
    }
  };

  const uploadImage = async (slot: string, file: File, stage = true) => {
    const form = new FormData(); form.append("slot", slot); form.append("file", file);
    const response = await fetch("/api/upload", { method: "POST", headers: { "x-admin-password": adminPassword, "x-defer-content": "true" }, body: form });
    if (!response.ok) throw new Error("Не вдалося завантажити зображення");
    const result = await response.json() as { url: string };
    if (stage) stageContent(`image:${slot}`, result.url);
    return result.url;
  };

  const beginNewPage = () => {
    setPageDraft(createPageDraft());
    setPageEditorMessage("");
  };

  const editPage = (page: CustomPage) => {
    setPageDraft({ ...page });
    setPageEditorMessage("");
  };

  const updatePageTitle = (title: string) => {
    setPageDraft((current) => {
      const currentAutoSlug = slugifyPageTitle(current.title);
      const slug = !current.slug || current.slug === currentAutoSlug ? slugifyPageTitle(title) : current.slug;
      return { ...current, title, slug };
    });
  };

  const uploadPageCover = async (file?: File) => {
    if (!file) return;
    const draftId = pageDraft.id;
    setPageUploading(true);
    setPageEditorMessage("");
    try {
      const url = await uploadImage(`custom-page-${draftId}`, file, false);
      setPageDraft((current) => current.id === draftId ? { ...current, imageUrl: url } : current);
      setPageEditorMessage("Зображення завантажено. Збережіть сторінку, щоб опублікувати зміни.");
    } catch {
      setPageEditorMessage("Не вдалося завантажити зображення. Використовуйте JPG, PNG або WebP до 8 МБ.");
    } finally {
      setPageUploading(false);
    }
  };

  const savePage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pageSaving) return;
    const draftId = pageDraft.id;
    const slug = slugifyPageTitle(pageDraft.slug || pageDraft.title);
    if (!pageDraft.title.trim() || !slug || !pageDraft.category.trim() || !pageDraft.intro.trim() || !pageDraft.body.trim()) {
      setPageEditorMessage("Заповніть назву, короткий опис і повний текст сторінки.");
      return;
    }

    setPageSaving(true);
    setPageEditorMessage("");
    try {
      const response = await fetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
        body: JSON.stringify({ ...pageDraft, slug }),
      });
      const result = await response.json() as { page?: CustomPage; error?: string; code?: string };
      if (!response.ok || !result.page) {
        const message = result.code === "SLUG_CONFLICT"
          ? "Така адреса сторінки вже використовується. Змініть поле адреси."
          : result.code === "RESERVED_SLUG"
            ? "Цю адресу вже використовує вбудована сторінка сайту. Виберіть іншу."
            : result.error || "Не вдалося зберегти сторінку";
        throw new Error(message);
      }
      setCustomPages((current) => [result.page!, ...current.filter((page) => page.id !== result.page!.id)]);
      setPageDraft((current) => current.id === draftId ? result.page! : current);
      announcePublishedPagesChanged();
      setPageEditorMessage(result.page.published ? "Сторінку збережено й опубліковано." : "Сторінку збережено як чернетку.");
    } catch (saveError) {
      setPageEditorMessage(saveError instanceof Error ? saveError.message : "Не вдалося зберегти сторінку.");
    } finally {
      setPageSaving(false);
    }
  };

  const deletePage = async () => {
    const existing = customPages.find((page) => page.id === pageDraft.id);
    if (!existing) { beginNewPage(); return; }
    if (!window.confirm(`Видалити сторінку «${existing.title}»?`)) return;

    setPageSaving(true);
    setPageEditorMessage("");
    try {
      const response = await fetch("/api/pages", {
        method: "DELETE",
        headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
        body: JSON.stringify({ id: existing.id }),
      });
      if (!response.ok) throw new Error("Не вдалося видалити сторінку");
      const nextPages = customPages.filter((page) => page.id !== existing.id);
      setCustomPages(nextPages);
      setPageDraft(nextPages[0] ? { ...nextPages[0] } : createPageDraft());
      announcePublishedPagesChanged();
      setPageEditorMessage("Сторінку видалено.");
    } catch (deleteError) {
      setPageEditorMessage(deleteError instanceof Error ? deleteError.message : "Не вдалося видалити сторінку.");
    } finally {
      setPageSaving(false);
    }
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (formStatus === "sending") return;

    const form = e.currentTarget;
    const data = new FormData(form);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    setFormStatus("sending");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          access_key: web3FormsAccessKey,
          subject: english ? "New enquiry from the Novex Terminal website" : "Нова заявка із сайту Novex Terminal",
          from_name: english ? "Novex Terminal website" : "Сайт Novex Terminal",
          name: data.get("name"),
          company: data.get("company") || "—",
          phone: data.get("phone"),
          email: data.get("email") || undefined,
          volume: data.get("volume") || "—",
          comment: data.get("comment") || "—",
          consent: data.get("consent") || (english ? "Not selected" : "Не позначено"),
          botcheck: Boolean(data.get("botcheck")),
        }),
      });
      const result = await response.json() as { success?: boolean };
      if (!response.ok || !result.success) throw new Error("Web3Forms rejected the submission");
      form.reset();
      setFormStatus("success");
    } catch {
      setFormStatus("error");
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const openPageEditor = () => {
    pageEditorReturnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setPageDraft(customPages[0] ? { ...customPages[0] } : createPageDraft());
    setPageEditorMessage("");
    setPageEditor(true);
  };

  const exitAdmin = () => {
    if (pendingContentCount && !window.confirm("Є незбережені зміни. Вийти з редактора та скасувати їх?")) return;
    setContent(savedContent);
    setPendingContent({});
    setMainSaveStatus("");
    setAdmin(false);
    setAdminPassword("");
    setPageEditor(false);
  };

  const enter = async (event: FormEvent) => {
    event.preventDefault();
    const response = await fetch("/api/content", { method: "POST", headers: { "x-admin-password": password } });
    if (!response.ok) { setError(true); return; }

    const activePassword = password;
    setAdminPassword(activePassword);
    setAdmin(true);
    setLogin(false);
    setPassword("");
    setError(false);
    pageEditorReturnFocus.current = mainRef.current?.querySelector<HTMLElement>(".logo") || null;

    try {
      const pagesResponse = await fetch("/api/pages", { cache: "no-store", headers: { "x-admin-password": activePassword } });
      const pages = pagesResponse.ok ? parseCustomPagesPayload(await pagesResponse.json()) : [];
      setCustomPages(pages);
      setPageDraft(pages[0] ? { ...pages[0] } : createPageDraft());
    } catch {
      setPageDraft(createPageDraft());
    }
    setPageEditorMessage("");
    setPageEditor(true);
  };
  return <ContentContext.Provider value={{ content, adminPassword, stageContent, uploadImage }}><main className="home-main" ref={mainRef} lang={language}>
    {admin && <div className="adminbar"><span role="status" aria-live="polite">{mainSaveStatus || "Редактор увімкнено — внесіть зміни та натисніть «Зберегти зміни»"}</span><div><button className={`admin-save-button ${pendingContentCount ? "has-changes" : ""}`} type="button" disabled={!pendingContentCount || contentSaving} onClick={savePendingContent}>{contentSaving ? "Зберігаємо…" : "Зберегти зміни"}</button><button type="button" onClick={openPageEditor}>Сторінки</button><button type="button" disabled={contentSaving} onClick={exitAdmin}>Вийти</button></div></div>}
    <SiteHeader />

    <section id="home" className="hero">
      <div className="hero-bg"><EditableImage id="hero-company-v2" src={heroPhoto} alt="Зерновий термінал і вантажне судно в порту" admin={admin} priority /></div>
      <div className="hero-shade" />
      <div className="hero-content">
        <HeroTitle admin={admin}/>
        <Editable id="hero-sub-v4" tag="p" admin={admin}>Надійна логістика • Сучасний термінал • Міжнародні постачання</Editable>
        <div className="hero-actions"><Link className="outline-btn" href="/quote">{english ? "Request a quotation" : "Отримати розрахунок"}</Link><a className="gold-btn" href="#contacts">{english ? "Contact us" : "Зв’язатися"}</a></div>
      </div>
    </section>

    <section className="facts">{facts.map(([a,b],i) => { const Icon = factIcons[i]; return <div key={a}><span className={`fact-icon tone-${i}`}><Icon size={22}/></span><Editable id={`fact-v2-${i}`} tag="h3" admin={admin}>{a}</Editable><Editable id={`fact-sub-v2-${i}`} tag="p" admin={admin}>{b}</Editable></div>; })}</section>

    <section id="about" className="section about">
      <div className="copy">
        <Editable id="about-title-v2" tag="h2" admin={admin}>Про компанію</Editable>
        <Editable id="about-text-v3" tag="p" admin={admin}>Novex Terminal — сучасний оператор зернової логістики, що забезпечує повний комплекс послуг із приймання, зберігання та перевалки зернових вантажів через морський торговельний порт «Чорноморськ».</Editable>
        <Editable id="about-team-v1" tag="p" admin={admin}>Основою компанії є команда професіоналів із багаторічним досвідом роботи у портовій галузі. Наші спеціалісти забезпечили перевалку мільйонів тонн зернових вантажів, співпрацюючи з провідними українськими та міжнародними компаніями.</Editable>
        <Link className="outline-btn" href="/details/about">{english ? "Read more" : "Докладніше"}</Link>
      </div>
      <EditableImage id="about-company-v1" src={aboutPhoto} alt="Портові крани біля води" admin={admin} />
    </section>

    <section id="services" className="section">
      <p className="eyebrow">{english ? "COMPLETE LOGISTICS CYCLE" : "ПОВНИЙ ЛОГІСТИЧНИЙ ЦИКЛ"}</p>
      <Editable id="services-title-v2" tag="h2" admin={admin}>Наші послуги</Editable>
      <div className="service-grid">{SERVICE_CONTENT.map((service, i) => { const Icon = serviceIcons[i]; return <article key={service.id}><EditableImage id={service.imageId} src={service.fallbackImage} alt={`${service.fallbackTitle} — реальна фотографія зернової логістики`} admin={admin}/><div className="service-copy"><span className={`service-icon tone-${i}`}><Icon size={20}/></span><Editable id={service.titleId} tag="h3" admin={admin}>{service.fallbackTitle}</Editable><Editable id={service.descriptionId} tag="p" admin={admin}>{service.fallbackDescription}</Editable><Link href={`/details/${service.id}`}>{english ? "Read more" : "Докладніше"}</Link></div></article>; })}</div>
      <div className="service-cta"><b>{english ? "Need advice on grain transshipment?" : "Потрібна консультація щодо перевалки?"}</b><a className="outline-btn" href="#contacts">{english ? "Request an offer" : "Отримати пропозицію"}</a></div>
    </section>

    <section className="section advantages">
      <Editable id="why-v2" tag="h2" admin={admin}>Чому обирають Novex Terminal</Editable>
      <div className="adv-grid">{[["Досвідчена команда","Багаторічний досвід у портовій галузі"],["Повний комплекс","Послуги в межах єдиного логістичного циклу"],["Сучасна інфраструктура","Власні складські, авто- та залізничні потужності"],["Оперативне оброблення","Ефективна координація вантажопотоків"],["Контроль якості","Перевірка кожної партії на всіх етапах"],["Індивідуальний підхід","Конкурентні умови співпраці"]].map((x,i)=>{ const Icon = advantageIcons[i]; return <div key={x[0]}><i className={`feature-icon tone-${i}`}><Icon size={21}/></i><Editable id={`adv-v2-${i}`} tag="h3" admin={admin}>{x[0]}</Editable><Editable id={`adv-sub-v2-${i}`} tag="p" admin={admin}>{x[1]}</Editable></div>; })}</div>
      <Editable id="why-summary-v1" tag="p" admin={admin} className="advantages-summary">Ми будуємо співпрацю на принципах професіоналізму, прозорості та відповідальності.</Editable>
    </section>

    <section id="process" className="process section"><p className="eyebrow">{english ? "FROM CARGO ARRIVAL TO VESSEL" : "ВІД ПРИБУТТЯ ВАНТАЖУ ДО СУДНА"}</p><Editable id="process-title-v2" tag="h2" admin={admin}>Повний логістичний цикл</Editable><div className="steps">{process.map((p,i)=>{ const Icon = processIcons[i]; return <div key={p}><b>{String(i+1).padStart(2,"0")}</b><span className={`tone-${i}`}><Icon size={18}/></span><Editable id={`step-v2-${i}`} tag="p" admin={admin}>{p}</Editable></div>; })}</div></section>

    <section className="section principles">
      <p className="eyebrow">{english ? "PROFESSIONALISM, TRANSPARENCY AND RESPONSIBILITY" : "ПРОФЕСІОНАЛІЗМ, ПРОЗОРІСТЬ І ВІДПОВІДАЛЬНІСТЬ"}</p>
      <Editable id="principles-title-v1" tag="h2" admin={admin}>Наші принципи</Editable>
      <div className="principles-grid">{principles.map(([title, text], index) => <article key={title}><b>{String(index + 1).padStart(2, "0")}</b><Editable id={`principle-title-v1-${index}`} tag="h3" admin={admin}>{title}</Editable><Editable id={`principle-text-v1-${index}`} tag="p" admin={admin}>{text}</Editable></article>)}</div>
    </section>

    <section id="gallery" className="section gallery"><Editable id="gallery-title-v2" tag="h2" admin={admin}>Логістика та портові операції</Editable><div className="gallery-grid">{galleryPhotos.map((p,i)=><EditableImage key={p} id={`gallery-company-v1-${i}`} src={p} alt={`Зернова логістика та портові операції — фото ${i+1}`} admin={admin} onPreview={(src, alt, trigger) => { galleryLightboxReturnFocus.current = trigger; setSelectedGalleryPhoto({ src, alt }); }}/>)}</div><button className="gold-btn" type="button" onClick={() => setGalleryOpen(true)}>{english ? "View all photos" : "Переглянути всі фото"}</button></section>

    <section id="infrastructure" className="section news"><Editable id="capabilities-title-v1" tag="h2" admin={admin}>Інфраструктура та сервіс</Editable><div className="news-grid capability-grid">{capabilityCards.map(([label, title, serviceNumber],i)=>{ const Icon = serviceIcons[serviceNumber - 1]; return <article key={`${label}-${i}`}><div className={`capability-icon tone-${i}`}><Icon size={28}/></div><small>{tr(label)}</small><Editable id={`capability-title-v1-${i}`} tag="h3" admin={admin}>{title}</Editable><Link href={`/details/service-${serviceNumber}`}>{english ? "Read more →" : "Докладніше →"}</Link></article>; })}</div><a className="gold-btn all-news" href="#contacts">{english ? "Request an offer" : "Отримати пропозицію"}</a></section>

    {publishedPages.map((page) => <CustomPageSection key={page.id} page={page} language={language} />)}

    <section id="news" className="section news home-news">
      <p className="eyebrow">{english ? "NEWS AND ARTICLES" : "НОВИНИ ТА МАТЕРІАЛИ"}</p>
      <h2>{english ? "Latest news" : "Останні новини"}</h2>
      <div className="news-grid">
        {newsItems.map((item) => <article key={item.id}>
          <div className="image-wrap"><img src={newsImageUrls.get(item.id) || getNewsFallbackImageUrl(item)} alt={tr(item.title)} loading="lazy" onError={(event) => { const fallback = getNewsFallbackImageUrl(item); if (!event.currentTarget.src.endsWith(fallback)) event.currentTarget.src = fallback; else event.currentTarget.hidden = true; }}/></div>
          <small>{item.publishedAt ? formatNewsDate(item.publishedAt, language) : "Novex Terminal"}</small>
          <h3>{tr(item.title)}</h3>
          <Link href={`/news/${item.slug}`}>{english ? "Read more →" : "Докладніше →"}</Link>
        </article>)}
      </div>
      <Link className="gold-btn all-news" href="/news">{english ? "All news" : "Усі новини"}</Link>
    </section>

    <section id="destinations" className="section home-destinations">
      <WorldCargoMap countries={cargoCountries} />
    </section>

    <section id="contact-info" className="contact-info section">
      <div className="contact-info-copy">
        <p className="eyebrow">{english ? "NOVEX TERMINAL CONTACTS" : "КОНТАКТИ NOVEX TERMINAL"}</p>
        <h2>{english ? "Always in touch" : "Завжди на зв’язку"}</h2>
        <p>{english ? "Email us, call us or open the port location in Google Maps." : "Напишіть, зателефонуйте або відкрийте розташування порту на Картах Google."}</p>
      </div>
      <div className="contact-menu" aria-label={english ? "Contact information" : "Контактна інформація"}>
        <a href={`mailto:${contactEmail}`}>
          <span className="contact-card-icon tone-1"><Mail size={22}/></span>
          <span><small>{english ? "Email" : "Електронна пошта"}</small><strong>{contactEmail}</strong><em>{english ? "We will respond to your grain transshipment enquiry" : "Відповімо на запит щодо перевалки зерна"}</em></span>
          <ArrowUpRight size={18}/>
        </a>
        <a href={contactPhoneHref}>
          <span className="contact-card-icon tone-2"><Phone size={22}/></span>
          <span><small>{english ? "Phone" : "Телефон"}</small><strong>{contactPhone}</strong><em>{english ? "Tap to call" : "Натисніть, щоб зателефонувати"}</em></span>
          <ArrowUpRight size={18}/>
        </a>
        <a href={googleMapsUrl} target="_blank" rel="noreferrer">
          <span className="contact-card-icon tone-4"><MapPin size={22}/></span>
          <span><small>{english ? "Location" : "Розташування"}</small><strong>{english ? "Port of Chornomorsk, Ukraine" : "Морський порт Чорноморськ, Україна"}</strong><em>{tr(contactLocation)}</em></span>
          <ArrowUpRight size={18}/>
        </a>
      </div>
    </section>

    <section id="contacts" className="contact section">
      <div className="contact-photo"><EditableImage id="contact-logo-v3" src="/novex-terminal-logo.png" alt="Логотип Novex Terminal" admin={admin} className="contact-logo-art"/></div>
      <form action="https://api.web3forms.com/submit" method="POST" onSubmit={submit} aria-busy={formStatus === "sending"}>
        <Editable id="contact-title" tag="h2" admin={admin}>Зворотний зв’язок</Editable>
        <input type="hidden" name="access_key" value={web3FormsAccessKey}/>
        <input type="hidden" name="subject" value={english ? "New enquiry from the Novex Terminal website" : "Нова заявка із сайту Novex Terminal"}/>
        <input type="hidden" name="from_name" value={english ? "Novex Terminal website" : "Сайт Novex Terminal"}/>
        <div className="form-grid">
          <label>{english ? "Name*" : "Ім’я*"}<input name="name" required autoComplete="name" placeholder={english ? "Your name" : "Ваше ім’я"}/></label>
          <label>{english ? "Company" : "Компанія"}<input name="company" autoComplete="organization" placeholder={english ? "Company name" : "Назва компанії"}/></label>
          <label>{english ? "Phone*" : "Телефон*"}<input name="phone" type="tel" inputMode="tel" required autoComplete="tel" placeholder="+380"/></label>
          <label>{english ? "Email" : "Електронна пошта"}<input name="email" type="email" autoComplete="email" placeholder="mail@company.com"/></label>
        </div>
        <label>{english ? "Grain volume (tonnes)" : "Обсяг зерна (тонн)"}<input name="volume" type="number" min="1" placeholder={english ? "For example, 5,000" : "Наприклад, 5 000"}/></label>
        <label>{english ? "Comment" : "Коментар"}<textarea name="comment" rows={4} placeholder={english ? "Tell us about your requirements" : "Розкажіть про завдання"}/></label>
        <label className="consent"><input type="checkbox" name="consent" value={english ? "Consent provided" : "Згоду надано"} required/> {english ? "I consent to the processing of my personal data" : "Я погоджуюся на обробку персональних даних"}</label>
        <input className="form-honeypot" type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true"/>
        <button className="gold-btn submit" type="submit" disabled={formStatus === "sending"}>{formStatus === "sending" ? (english ? "Sending…" : "Надсилаємо…") : (english ? "Submit enquiry" : "Надіслати заявку")}</button>
        <div className={`form-status ${formStatus}`} role="status" aria-live="polite" aria-atomic="true">{formStatus === "sending" ? (english ? "Sending your enquiry…" : "Надсилаємо заявку…") : formStatus === "success" ? (english ? "Thank you! Your enquiry has been sent. We will call you shortly." : "Дякуємо! Заявку надіслано. Ми невдовзі вам зателефонуємо.") : formStatus === "error" ? (english ? `The enquiry could not be sent. Please try again or call ${contactPhone}.` : `Не вдалося надіслати заявку. Спробуйте ще раз або зателефонуйте: ${contactPhone}.`) : (english ? `Your enquiry will be sent automatically to ${contactEmail}.` : `Заявка автоматично надійде на ${contactEmail}.`)}</div>
      </form>
    </section>

    <section className="application-cta section" aria-label={english ? "Submit an application" : "Залишити заявку"}>
      <div className="application-cta-logo" aria-hidden="true">
        <span className="brand-logo-image" />
      </div>
      <div className="application-cta-copy">
        <Link className="gold-btn application-cta-button" href="/request">{english ? "Submit an application" : "Надіслати заявку"}</Link>
      </div>
    </section>

    {galleryOpen && <div className="gallery-modal" role="dialog" aria-modal="true" aria-label={english ? "Novex Terminal photo gallery" : "Фотогалерея Novex Terminal"} onMouseDown={(e)=>e.target===e.currentTarget&&setGalleryOpen(false)}><div className="gallery-panel"><button className="close" type="button" onClick={()=>setGalleryOpen(false)} aria-label={english ? "Close gallery" : "Закрити галерею"}>×</button><h2>{english ? "Logistics, infrastructure and port operations" : "Логістика, інфраструктура та портові операції"}</h2><div className="more-gallery">{additionalPhotos.map((src,i)=><EditableImage key={src} id={`gallery-more-v1-${i}`} src={src} alt={english ? `Grain logistics and port operations — photo ${i+1}` : `Зернова логістика та портові операції — фото ${i+1}`} admin={admin} onPreview={(image, alt, trigger) => { galleryLightboxReturnFocus.current = trigger; setSelectedGalleryPhoto({ src: image, alt }); }}/>)}</div></div></div>}

    {selectedGalleryPhoto && <div ref={galleryLightboxRef} className="gallery-lightbox" role="dialog" aria-modal="true" aria-label={english ? "Full-screen photo preview" : "Перегляд фотографії на весь екран"} onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedGalleryPhoto(null); }}><button ref={galleryLightboxCloseRef} className="gallery-lightbox-close" type="button" onClick={() => setSelectedGalleryPhoto(null)} aria-label={english ? "Close full-screen photo" : "Закрити фотографію"}>×</button><img className="gallery-lightbox-image" src={selectedGalleryPhoto.src} alt={selectedGalleryPhoto.alt} onMouseDown={(event) => event.stopPropagation()}/></div>}

    {pageEditor && admin && <div ref={pageEditorRef} className="page-editor-overlay" role="dialog" aria-modal="true" aria-label="Редактор сторінок" onMouseDown={(event)=>event.target===event.currentTarget&&setPageEditor(false)}>
      <section className="page-editor-panel">
        <div className="page-editor-header"><div><small>ПАНЕЛЬ АДМІНІСТРАТОРА NOVEX TERMINAL</small><h2>Редактор сторінок</h2><p>Створюйте нові матеріали та змінюйте їхній вміст без редагування коду.</p></div><button type="button" onClick={()=>setPageEditor(false)} aria-label="Закрити редактор">×</button></div>
        <div className="page-editor-workspace">
          <aside className="page-editor-list">
            <button className="page-new-button" type="button" disabled={pageSaving || pageUploading} onClick={beginNewPage}>＋ Нова сторінка</button>
            <div className="page-editor-items">
              {customPages.map((page) => <button className={page.id === pageDraft.id ? "active" : ""} type="button" disabled={pageSaving || pageUploading} key={page.id} onClick={()=>editPage(page)}><span>{page.title}</span><small>{page.published ? `/${page.slug}` : "Чернетка"}</small></button>)}
              {customPages.length === 0 && <p>Поки що немає створених сторінок. Натисніть «Нова сторінка».</p>}
            </div>
          </aside>

          <form className="page-editor-form" onSubmit={savePage}>
            <div className="page-editor-form-head"><div><small>{customPages.some((page)=>page.id===pageDraft.id) ? "РЕДАГУВАННЯ" : "НОВА СТОРІНКА"}</small><h3>{pageDraft.title || "Без назви"}</h3></div>{customPages.some((page)=>page.id===pageDraft.id) && pageDraft.published && <a href={`/details/${pageDraft.slug}`} target="_blank" rel="noreferrer">Відкрити сторінку ↗</a>}</div>

            <div className="page-editor-fields">
              <label>Назва сторінки*<input value={pageDraft.title} onChange={(event)=>updatePageTitle(event.target.value)} maxLength={160} required placeholder="Наприклад, Новий зерновий маршрут"/></label>
              <label>Адреса сторінки*<span className="page-slug-input"><b>/details/</b><input value={pageDraft.slug} onChange={(event)=>setPageDraft((current)=>({...current,slug:slugifyPageTitle(event.target.value)}))} maxLength={80} required placeholder="novyi-marshrut"/></span></label>
              <label>Категорія*<input value={pageDraft.category} onChange={(event)=>setPageDraft((current)=>({...current,category:event.target.value}))} maxLength={80} required placeholder="Матеріали компанії"/></label>
              <label className="page-wide-field">Короткий опис*<textarea value={pageDraft.intro} onChange={(event)=>setPageDraft((current)=>({...current,intro:event.target.value}))} maxLength={1000} rows={3} required placeholder="Короткий текст для картки та початку сторінки"/></label>
              <label className="page-wide-field">Повний текст*<textarea value={pageDraft.body} onChange={(event)=>setPageDraft((current)=>({...current,body:event.target.value}))} maxLength={10000} rows={9} required placeholder={'Основний текст сторінки.\n\nРозділяйте абзаци порожнім рядком.'}/></label>
            </div>

            <div className="page-visual-editor">
              <div className="page-cover-preview"><img src={pageDraft.imageUrl || "/web/grain-silos-structure.jpg"} alt="Попередній перегляд обкладинки"/><span style={{background:`linear-gradient(135deg, ${pageDraft.gradientFrom}cc, ${pageDraft.gradientTo}66)`}}/><b>{pageDraft.title || "Заголовок сторінки"}</b></div>
              <div className="page-visual-controls">
                <button className="page-upload-button" type="button" disabled={pageUploading || pageSaving} onClick={()=>pageUploadInput.current?.click()}>{pageUploading ? "Завантаження…" : "Завантажити обкладинку"}</button>
                <input ref={pageUploadInput} className="page-upload-input" type="file" accept="image/*" tabIndex={-1} disabled={pageUploading || pageSaving} onChange={(event)=>{ uploadPageCover(event.target.files?.[0]); event.currentTarget.value = ""; }}/>
                <div className="page-color-controls"><label>Перший колір<input type="color" value={pageDraft.gradientFrom} onChange={(event)=>setPageDraft((current)=>({...current,gradientFrom:event.target.value}))}/></label><label>Другий колір<input type="color" value={pageDraft.gradientTo} onChange={(event)=>setPageDraft((current)=>({...current,gradientTo:event.target.value}))}/></label></div>
                <label className="page-publish-toggle"><input type="checkbox" checked={pageDraft.published} onChange={(event)=>setPageDraft((current)=>({...current,published:event.target.checked}))}/><span><b>Опублікована</b><small>Сторінка доступна відвідувачам</small></span></label>
              </div>
            </div>

            <div className="page-editor-actions"><button className="page-delete-button" type="button" disabled={pageSaving} onClick={deletePage}>Видалити</button><span role="status" aria-live="polite">{pageEditorMessage}</span><button className="gold-btn" type="submit" disabled={pageSaving || pageUploading}>{pageSaving ? "Зберігаємо…" : "Зберегти сторінку"}</button></div>
          </form>
        </div>
      </section>
    </div>}

    {login && <div className="modal" role="dialog" aria-modal="true" onMouseDown={(e)=>e.target===e.currentTarget&&setLogin(false)}><form onSubmit={enter}><button type="button" className="close" onClick={()=>setLogin(false)}>×</button><span className="brand-logo-image modal-brand-logo" aria-hidden="true" /><h2>Вхід до редактора</h2><p>Введіть пароль адміністратора</p><input autoFocus type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Пароль"/><button className="gold-btn" type="submit">Увійти</button>{error&&<small className="error">Неправильний пароль</small>}</form></div>}
  </main></ContentContext.Provider>;
}
