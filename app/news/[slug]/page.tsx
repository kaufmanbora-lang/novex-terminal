"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Newspaper } from "lucide-react";
import Breadcrumbs from "../../components/Breadcrumbs";
import SiteHeader from "../../components/SiteHeader";
import { useLanguage } from "../../components/LanguageProvider";
import { translateContent } from "../../content-translations";
import {
  DEFAULT_NEWS_ITEMS,
  getNewsFallbackImageUrl,
  NEWS_DATA_KEY,
  NewsItem,
  parseNewsItems,
  resolveNewsImageUrls,
  sortNewsNewestFirst,
} from "../../site-data";
import styles from "./news-article.module.css";

type LoadState = "loading" | "ready" | "error";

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

export default function NewsArticlePage() {
  const { language } = useLanguage();
  const english = language === "en";
  const tr = (value: string) => translateContent(value, language);
  const params = useParams<{ slug?: string | string[] }>();
  const routeSlug = Array.isArray(params.slug) ? params.slug[0] || "" : params.slug || "";
  const defaultItems = useMemo(
    () => sortNewsNewestFirst(DEFAULT_NEWS_ITEMS.filter((item) => item.published)),
    [],
  );
  const [items, setItems] = useState<NewsItem[]>(() => defaultItems);
  const [loadState, setLoadState] = useState<LoadState>(() => defaultItems.some((item) => item.slug === routeSlug) ? "ready" : "loading");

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
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setLoadState(defaultItems.some((item) => item.slug === routeSlug) ? "ready" : "error");
      });

    return () => controller.abort();
  }, [defaultItems, routeSlug]);

  const article = useMemo(
    () => items.find((item) => item.slug === routeSlug) || null,
    [items, routeSlug],
  );
  const articleIndex = useMemo(
    () => items.findIndex((item) => item.slug === routeSlug),
    [items, routeSlug],
  );
  const previousArticle = articleIndex > 0 ? items[articleIndex - 1] : null;
  const nextArticle = articleIndex >= 0 && articleIndex < items.length - 1 ? items[articleIndex + 1] : null;
  const paragraphs = useMemo(
    () => article ? translateContent(article.body, language).split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean) : [],
    [article, language],
  );
  const imageUrls = useMemo(() => resolveNewsImageUrls(items), [items]);
  const articleImage = article ? imageUrls.get(article.id) || getNewsFallbackImageUrl(article) : "";

  return (
    <div className={styles.page}>
      <SiteHeader spacer />
      <main className={styles.main}>
        {loadState === "loading" ? (
          <section className={styles.state} role="status">
            <Newspaper size={36} aria-hidden="true" />
            <h1>{english ? "Loading article…" : "Завантажуємо новину…"}</h1>
          </section>
        ) : loadState === "error" ? (
          <section className={styles.state} role="alert">
            <Newspaper size={36} aria-hidden="true" />
            <h1>{english ? "The article could not be loaded" : "Не вдалося завантажити новину"}</h1>
            <p>{english ? "Please refresh the page later." : "Спробуйте оновити сторінку пізніше."}</p>
            <Link href="/news">{english ? "Back to news" : "Повернутися до новин"}</Link>
          </section>
        ) : !article ? (
          <section className={styles.state}>
            <Newspaper size={36} aria-hidden="true" />
            <h1>{english ? "This article does not exist" : "Такої новини немає"}</h1>
            <p>{english ? "The article was not found or has not been published yet." : "Матеріал не знайдено або його ще не опубліковано."}</p>
            <Link href="/news">{english ? "Back to news" : "Повернутися до новин"}</Link>
          </section>
        ) : (
          <article className={styles.article}>
            <div className={styles.shell}>
              <Breadcrumbs items={[{ label: english ? "Home" : "Головна", href: "/" }, { label: english ? "News" : "Новини", href: "/news" }, { label: tr(article.title) }]} />
              <Link className={styles.backLink} href="/news">
                <ArrowLeft size={18} aria-hidden="true" />
                {english ? "All news" : "Усі новини"}
              </Link>

              <header className={styles.articleHeader}>
                {article.publishedAt ? (
                  <time dateTime={article.publishedAt}>
                    <CalendarDays size={17} aria-hidden="true" />
                    {formatDate(article.publishedAt, language)}
                  </time>
                ) : null}
                <h1>{tr(article.title)}</h1>
                {article.summary ? <p>{tr(article.summary)}</p> : null}
              </header>

              {articleImage ? (
                <div className={styles.heroImage}>
                  <span aria-hidden="true">Novex Terminal</span>
                  <img
                    src={articleImage}
                    alt={tr(article.title)}
                    onError={(event) => { const fallback = getNewsFallbackImageUrl(article); if (!event.currentTarget.src.endsWith(fallback)) event.currentTarget.src = fallback; else event.currentTarget.hidden = true; }}
                  />
                </div>
              ) : null}

              {paragraphs.length ? (
                <div className={styles.articleBody}>
                  {paragraphs.map((paragraph, index) => <p key={`${index}-${paragraph.slice(0, 32)}`}>{paragraph}</p>)}
                </div>
              ) : null}

              {previousArticle || nextArticle ? (
                <nav className={styles.articleNavigation} aria-label={english ? "Navigate between articles" : "Навігація між новинами"}>
                  {previousArticle ? (
                    <Link className={styles.previousArticle} href={`/news/${previousArticle.slug}`}>
                      <ArrowLeft size={20} aria-hidden="true" />
                      <span>
                        <small>{english ? "Previous article" : "Попередня новина"}</small>
                        <strong>{tr(previousArticle.title)}</strong>
                      </span>
                    </Link>
                  ) : null}
                  {nextArticle ? (
                    <Link className={styles.nextArticle} href={`/news/${nextArticle.slug}`}>
                      <span>
                        <small>{english ? "Next article" : "Наступна новина"}</small>
                        <strong>{tr(nextArticle.title)}</strong>
                      </span>
                      <ArrowRight size={20} aria-hidden="true" />
                    </Link>
                  ) : null}
                </nav>
              ) : null}

              <footer className={styles.articleFooter}>
                <Link href="/news">
                  <ArrowLeft size={17} aria-hidden="true" />
                  {english ? "Back to news" : "Повернутися до новин"}
                </Link>
              </footer>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
