"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { CustomPage, parseCustomPagesPayload } from "../../custom-pages";
import Breadcrumbs from "../../components/Breadcrumbs";
import SiteHeader from "../../components/SiteHeader";
import { useLanguage } from "../../components/LanguageProvider";
import { translateContent } from "../../content-translations";
import { getDetailDefinition } from "./detail-data";
import styles from "./details.module.css";

type DetailPageClientProps = {
  slug: string;
};

type PageBlock = {
  id: string;
  type: "heading" | "paragraph" | "image";
  content: string;
  imageUrl: string;
  align: "left" | "center" | "right";
};

function parsePageBlocks(body: string): PageBlock[] {
  try {
    const value: unknown = JSON.parse(body);
    if (Array.isArray(value)) {
      return value.flatMap((entry, index): PageBlock[] => {
        if (!entry || typeof entry !== "object" || Array.isArray(entry)) return [];
        const candidate = entry as Partial<PageBlock>;
        if (!candidate.type || !["heading", "paragraph", "image"].includes(candidate.type)) return [];
        return [{
          id: typeof candidate.id === "string" && candidate.id ? candidate.id : `block-${index + 1}`,
          type: candidate.type,
          content: typeof candidate.content === "string" ? candidate.content : "",
          imageUrl: typeof candidate.imageUrl === "string" ? candidate.imageUrl : "",
          align: candidate.align === "center" || candidate.align === "right" ? candidate.align : "left",
        }];
      });
    }
  } catch {
    // Older pages stored plain text; keep rendering them as paragraphs.
  }

  return body
    .split(/\n\s*\n/)
    .map((content, index) => ({
      id: `paragraph-${index + 1}`,
      type: "paragraph" as const,
      content: content.trim(),
      imageUrl: "",
      align: "left" as const,
    }))
    .filter((block) => block.content);
}

export default function DetailPageClient({ slug }: DetailPageClientProps) {
  const { language } = useLanguage();
  const english = language === "en";
  const tr = (value: string) => translateContent(value, language);
  const detail = useMemo(() => getDetailDefinition(slug), [slug]);
  const [content, setContent] = useState<Record<string, string>>({});
  const [customPage, setCustomPage] = useState<CustomPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    Promise.allSettled([
      fetch("/api/content", { cache: "no-store", signal: controller.signal }).then((response) => response.ok ? response.json() : Promise.reject(new Error("Content unavailable"))),
      detail
        ? Promise.resolve({ pages: [] })
        : fetch(`/api/pages?slug=${encodeURIComponent(slug)}`, { cache: "no-store", signal: controller.signal }).then((response) => response.ok ? response.json() : Promise.reject(new Error("Page unavailable"))),
    ])
      .then(([contentResult, pagesResult]) => {
        if (!active) return;
        if (contentResult.status === "fulfilled" && contentResult.value && typeof contentResult.value === "object" && !Array.isArray(contentResult.value)) {
          setContent(contentResult.value as Record<string, string>);
        }
        if (!detail) {
          if (pagesResult.status === "fulfilled") setCustomPage(parseCustomPagesPayload(pagesResult.value)[0] || null);
          else setLoadError(true);
        }
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; controller.abort(); };
  }, [detail, slug]);

  useEffect(() => {
    if (detail || !customPage) return;
    window.location.replace(`/?go=page-${customPage.slug}`);
  }, [customPage, detail]);

  if (!detail && loading) {
    return <><SiteHeader spacer/><main className={styles.page}><section className={styles.notFound}><img src="/novex-terminal-logo.png" alt="Novex Terminal"/><p>{english ? "Loading page…" : "Завантажуємо сторінку…"}</p></section></main></>;
  }

  if (!detail && loadError) {
    return <><SiteHeader spacer/><main className={styles.page}><section className={styles.notFound}><img src="/novex-terminal-logo.png" alt="Novex Terminal"/><p>{english ? "The page could not be loaded. Please try again later." : "Не вдалося завантажити сторінку. Спробуйте оновити її пізніше."}</p><Link className={styles.primaryButton} href="/">{english ? "Back to home" : "Повернутися на головну"}</Link></section></main></>;
  }

  if (!detail && !customPage) {
    return (
      <><SiteHeader spacer/><main className={styles.page}>
        <section className={styles.notFound}>
          <img src="/novex-terminal-logo.png" alt="Novex Terminal" />
          <p>{english ? "This page does not exist yet." : "Такої сторінки поки немає."}</p>
          <Link className={styles.primaryButton} href="/">
            {english ? "Back to home" : "Повернутися на головну"}
          </Link>
        </section>
      </main></>
    );
  }

  const fallbackImage = detail?.fallbackImage || "/web/grain-silos-structure.jpg";
  const title = detail ? content[detail.titleKey] || detail.fallbackTitle : customPage!.title;
  const image = detail ? content[detail.imageKey] || detail.fallbackImage : customPage!.imageUrl || fallbackImage;
  const intro = detail ? (detail.introKey && content[detail.introKey]) || detail.fallbackIntro : customPage!.intro;
  const category = detail?.category || customPage!.category;
  const date = detail
    ? detail.date
    : customPage
      ? `${english ? "Updated" : "Оновлено"} ${new Intl.DateTimeFormat(english ? "en-GB" : "uk-UA", { day: "numeric", month: "long", year: "numeric" }).format(new Date(customPage.updatedAt))}`
      : "";
  const paragraphs = detail?.paragraphs || [];
  const pageBlocks = customPage ? parsePageBlocks(customPage.body) : [];
  const contactEmail = content["text:contact-email-v1"] || "Office@novexterminal.com";
  const contactPhone = content["text:contact-phone-v1"] || "0 67 473 7979";
  const contactPhoneHref = `tel:${contactPhone.replace(/[^\d+]/g, "")}`;
  const contactLocation = content["text:contact-location-v1"] || "Порт Чорноморськ, Україна";

  if (customPage) {
    return (
      <main className={`${styles.page} ${styles.customPage}`}>
        <SiteHeader spacer />

        <article className={styles.customArticle}>
          <section className={styles.customHero} aria-labelledby="custom-page-title">
            <img
              className={styles.customHeroImage}
              src={image}
              alt={tr(title)}
              fetchPriority="high"
              onError={(event) => {
                if (!event.currentTarget.src.endsWith(fallbackImage)) event.currentTarget.src = fallbackImage;
              }}
            />
            <span
              className={styles.customHeroOverlay}
              style={{ background: `linear-gradient(112deg, ${customPage.gradientFrom}f2 0%, ${customPage.gradientFrom}c7 42%, ${customPage.gradientTo}59 100%), linear-gradient(180deg, transparent 48%, rgba(2, 28, 43, .72) 100%)` }}
              aria-hidden="true"
            />

            <div className={styles.customHeroInner}>
              <Breadcrumbs
                variant="dark"
                className={styles.customBreadcrumbs}
                items={[
                  { label: english ? "Home" : "Головна", href: "/" },
                  { label: tr(title) },
                ]}
              />
              <Link className={styles.customBackLink} href="/">
                <ArrowLeft size={18} aria-hidden="true" />
                {english ? "Back to home" : "Повернутися на головну"}
              </Link>
              <div className={styles.customHeroCopy}>
                <p>{tr(category)}</p>
                <h1 id="custom-page-title">{tr(title)}</h1>
                <div>{tr(intro)}</div>
                <a className={styles.customScrollLink} href="#page-content">
                  {english ? "Explore page" : "Переглянути сторінку"}
                  <ArrowDown size={19} aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>

          <section className={styles.customContent} id="page-content" aria-label={english ? "Page content" : "Вміст сторінки"}>
            <div className={styles.customContentInner}>
              {pageBlocks.length ? pageBlocks.map((block) => {
                const alignmentClass = block.align === "center"
                  ? styles.blockCenter
                  : block.align === "right"
                    ? styles.blockRight
                    : styles.blockLeft;

                if (block.type === "heading") {
                  return <h2 className={`${styles.customBlockHeading} ${alignmentClass}`} key={block.id}>{tr(block.content)}</h2>;
                }
                if (block.type === "image" && block.imageUrl) {
                  return (
                    <figure className={`${styles.customBlockImage} ${alignmentClass}`} key={block.id}>
                      <img src={block.imageUrl} alt={tr(block.content || title)} loading="lazy" />
                      {block.content ? <figcaption>{tr(block.content)}</figcaption> : null}
                    </figure>
                  );
                }
                return block.content
                  ? <p className={`${styles.customBlockParagraph} ${alignmentClass}`} key={block.id}>{tr(block.content)}</p>
                  : null;
              }) : (
                <p className={styles.customBlockParagraph}>{tr(intro)}</p>
              )}

              <section className={styles.customContactStrip} aria-label={english ? "Contact Novex Terminal" : "Зв’язатися з Novex Terminal"}>
                <div>
                  <p>{english ? "NOVEX TERMINAL" : "NOVEX TERMINAL"}</p>
                  <h2>{english ? "Ready to discuss your requirements?" : "Готові обговорити ваше завдання?"}</h2>
                  <span>{english ? "Leave an application and our team will contact you." : "Залиште заявку, і наша команда зв’яжеться з вами."}</span>
                </div>
                <div className={styles.customContactActions}>
                  <a href={contactPhoneHref}><Phone size={18} aria-hidden="true" />{contactPhone}</a>
                  <a href={`mailto:${contactEmail}`}><Mail size={18} aria-hidden="true" />{contactEmail}</a>
                  <Link className={styles.primaryButton} href="/request">
                    {english ? "Submit an application" : "Залишити заявку"}
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </section>
            </div>
          </section>
        </article>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <SiteHeader spacer />

      <div className={styles.shell}>
        <Breadcrumbs items={[{ label: english ? "Home" : "Головна", href: "/" }, { label: tr(category), href: detail ? (slug === "about" ? "/?go=about" : "/?go=services") : undefined }, { label: tr(title) }]} />

        <Link className={styles.backLink} href="/">
          <ArrowLeft size={18} aria-hidden="true" />
          {english ? "Back to home" : "Повернутися на головну"}
        </Link>

        <article>
          <div className={styles.heroImage}>
            <img
              src={image}
              alt={tr(title)}
              onError={(event) => {
                if (!event.currentTarget.src.endsWith(fallbackImage)) {
                  event.currentTarget.src = fallbackImage;
                }
              }}
            />
            {customPage && <span className={styles.customGradient} style={{ background: `linear-gradient(135deg, ${customPage.gradientFrom}aa, ${customPage.gradientTo}55)` }} aria-hidden="true"/>}
          </div>

          <div className={styles.articleGrid}>
            <div className={styles.articleBody}>
              <div className={styles.meta}>
                <span>{tr(category)}</span>
                {date ? <time>{date}</time> : null}
              </div>
              <h1>{tr(title)}</h1>
              <p className={styles.lead}>{tr(intro)}</p>
              {detail?.metrics?.length ? (
                <section className={styles.metrics} aria-labelledby="service-metrics-title">
                  <div className={styles.metricsHeading}>
                    <h2 id="service-metrics-title">{english ? "Volumes, timing and capabilities" : "Обсяги, строки та можливості"}</h2>
                  </div>
                  <div className={styles.metricsGrid}>
                    {detail.metrics.map((metric) => (
                      <article key={metric.label}>
                        <small>{tr(metric.label)}</small>
                        <strong>{tr(metric.value)}</strong>
                        <p>{tr(metric.note)}</p>
                      </article>
                    ))}
                  </div>
                </section>
              ) : null}
              {paragraphs.length ? (
                <section className={styles.serviceCopy} aria-labelledby="service-copy-title">
                  <h2 id="service-copy-title">{slug === "about" ? (english ? "About the company and infrastructure" : "Про компанію та інфраструктуру") : (english ? "How the service is organised" : "Як організована послуга")}</h2>
                  {paragraphs.map((paragraph) => <p key={paragraph}>{tr(paragraph)}</p>)}
                </section>
              ) : null}
              {pageBlocks.map((block) => {
                const alignmentClass = block.align === "center"
                  ? styles.blockCenter
                  : block.align === "right"
                    ? styles.blockRight
                    : styles.blockLeft;

                if (block.type === "heading") {
                  return <h2 className={`${styles.pageBlockHeading} ${alignmentClass}`} key={block.id}>{tr(block.content)}</h2>;
                }
                if (block.type === "image" && block.imageUrl) {
                  return (
                    <figure className={`${styles.pageBlockImage} ${alignmentClass}`} key={block.id}>
                      <img src={block.imageUrl} alt={tr(block.content || title)} loading="lazy" />
                      {block.content ? <figcaption>{tr(block.content)}</figcaption> : null}
                    </figure>
                  );
                }
                return block.content
                  ? <p className={alignmentClass} key={block.id}>{tr(block.content)}</p>
                  : null;
              })}
              <div className={styles.closingNote}>
                <strong>{english ? "Ready to discuss your requirements?" : "Готові обговорити ваше завдання?"}</strong>
                <span>{english ? "Leave your contact details and our team will get in touch." : "Залиште контактні дані, і наша команда зв’яжеться з вами."}</span>
              </div>
            </div>

            <aside className={styles.contactCard} aria-label={english ? "Novex Terminal contacts" : "Контакти Novex Terminal"}>
              <p className={styles.contactEyebrow}>{english ? "Contact the terminal" : "Зв’язатися з терміналом"}</p>
              <h2>{english ? "Request a consultation" : "Отримайте консультацію"}</h2>
              <p>{english ? "Tell us about the cargo, volume and estimated timing — we will answer your questions and suggest the next step." : "Розкажіть про вантаж, обсяг і орієнтовні строки — відповімо на запитання та запропонуємо наступний крок."}</p>
              <div className={styles.contactLinks}>
                <a href={contactPhoneHref}>
                  <Phone size={18} aria-hidden="true" />
                  <span>
                    <small>{english ? "Phone" : "Телефон"}</small>
                    {contactPhone}
                  </span>
                </a>
                <a href={`mailto:${contactEmail}`}>
                  <Mail size={18} aria-hidden="true" />
                  <span>
                    <small>{english ? "Email" : "Електронна пошта"}</small>
                    {contactEmail}
                  </span>
                </a>
                <a href="https://www.google.com/maps/search/?api=1&query=Sea+Port+of+Chornomorsk,+6+Pratsi+Street,+Chornomorsk,+Ukraine" target="_blank" rel="noreferrer">
                  <MapPin size={18} aria-hidden="true" />
                  <span>
                    <small>{english ? "Location" : "Місцезнаходження"}</small>
                    {tr(contactLocation)}
                  </span>
                </a>
              </div>
              <Link className={styles.primaryButton} href="/request">
                {english ? "Submit an application" : "Залишити заявку"}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </aside>
          </div>

        </article>
      </div>

    </main>
  );
}
