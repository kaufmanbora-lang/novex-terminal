"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Newspaper } from "lucide-react";
import Breadcrumbs from "../components/Breadcrumbs";
import SiteHeader from "../components/SiteHeader";
import { useLanguage } from "../components/LanguageProvider";
import { translateContent } from "../content-translations";
import { DEFAULT_NEWS_ITEMS, getNewsFallbackImageUrl, NEWS_DATA_KEY, NewsItem, parseNewsItems, resolveNewsImageUrls, sortNewsNewestFirst } from "../site-data";
import styles from "./news.module.css";

function formatDate(value: string, language: "uk" | "en") {
  if (!value) return "";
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

export default function NewsPage() {
  const { language } = useLanguage();
  const english = language === "en";
  const tr = (value: string) => translateContent(value, language);
  const [items, setItems] = useState<NewsItem[]>(() => DEFAULT_NEWS_ITEMS.filter((item) => item.published));
  const [visibleCount, setVisibleCount] = useState(8);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/content", { cache: "no-store", signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Content unavailable");
        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((content) => {
        const source = content[NEWS_DATA_KEY] === undefined
          ? [...DEFAULT_NEWS_ITEMS]
          : parseNewsItems(content[NEWS_DATA_KEY]);
        setItems(sortNewsNewestFirst(source.filter((item) => item.published)));
      })
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
        setError(true);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  const visibleItems = useMemo(() => items.slice(0, visibleCount), [items, visibleCount]);
  const imageUrls = useMemo(() => resolveNewsImageUrls(items), [items]);

  return (
    <div className={styles.page}>
      <SiteHeader spacer />
      <main>
        <section className={styles.hero}>
          <div className={styles.shell}>
            <Breadcrumbs variant="dark" items={[{ label: english ? "Home" : "Головна", href: "/" }, { label: english ? "News" : "Новини" }]} />
            <span className={styles.eyebrow}>Novex Terminal</span>
            <h1>{english ? "All news" : "Усі новини"}</h1>
            <p>{english ? "Updates on the grain terminal’s infrastructure, services and operations." : "Матеріали про інфраструктуру, послуги та роботу зернового термінала."}</p>
          </div>
        </section>

        <section className={`${styles.shell} ${styles.archive}`} aria-labelledby="news-archive-title">
          <div className={styles.archiveHeading}>
            <div>
              <span>{english ? "Publication archive" : "Архів публікацій"}</span>
              <h2 id="news-archive-title">{english ? "Latest articles" : "Останні матеріали"}</h2>
            </div>
          </div>

          {error ? <p className={styles.notice} role="alert">{english ? "The news could not be refreshed. Previously saved articles are shown." : "Не вдалося оновити новини. Показуємо збережені матеріали."}</p> : null}
          {loading ? <p className={styles.notice} role="status">{english ? "Loading news…" : "Завантажуємо новини…"}</p> : null}

          {!loading && !items.length ? (
            <div className={styles.emptyState}>
              <Newspaper size={34} aria-hidden="true" />
              <h2>{english ? "No news has been published yet" : "Новини ще не опубліковано"}</h2>
              <p>{english ? "New articles will appear here soon." : "Нові матеріали з’являться найближчим часом."}</p>
            </div>
          ) : (
            <div className={styles.grid}>
              {visibleItems.map((item, index) => (
                <article className={styles.card} key={item.id}>
                  <Link className={styles.cardMedia} href={`/news/${item.slug}`} aria-label={english ? `Open article: ${tr(item.title)}` : `Відкрити новину: ${item.title}`}>
                    <span className={styles.cardNumber}>{String(index + 1).padStart(2, "0")}</span>
                    <img src={imageUrls.get(item.id) || getNewsFallbackImageUrl(item)} alt="" loading="lazy" onError={(event) => { const fallback = getNewsFallbackImageUrl(item); if (!event.currentTarget.src.endsWith(fallback)) event.currentTarget.src = fallback; else event.currentTarget.hidden = true; }} />
                  </Link>
                  <div className={styles.cardBody}>
                    {item.publishedAt ? <time dateTime={item.publishedAt}><CalendarDays size={14} aria-hidden="true" />{formatDate(item.publishedAt, language)}</time> : null}
                    <h2><Link href={`/news/${item.slug}`}>{tr(item.title)}</Link></h2>
                    <p>{tr(item.summary)}</p>
                    <Link className={styles.moreLink} href={`/news/${item.slug}`}>{english ? "Read more" : "Докладніше"} <ArrowRight size={16} aria-hidden="true" /></Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {visibleCount < items.length ? (
            <button className={styles.loadMore} type="button" onClick={() => setVisibleCount((count) => count + 8)}>
              {english ? "Show 8 more articles" : "Показати ще 8 новин"}
            </button>
          ) : null}
        </section>
      </main>
    </div>
  );
}
