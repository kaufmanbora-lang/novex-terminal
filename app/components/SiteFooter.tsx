"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type MouseEvent } from "react";
import { useLanguage } from "./LanguageProvider";
import { usePublishedPages } from "./PublishedPagesProvider";
import { translateContent } from "../content-translations";
import { getSiteNavigation } from "./site-navigation";
import styles from "./SiteFooter.module.css";

const HIDDEN_FOOTER_ROUTES = ["/admin", "/portal"];

export default function SiteFooter() {
  const pathname = usePathname();
  const { locale } = useLanguage();
  const { publishedPages } = usePublishedPages();
  const footerHidden = HIDDEN_FOOTER_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
  const navigation = getSiteNavigation(locale);
  const copy = locale === "en"
    ? {
        logoLabel: "Novex Terminal — home page",
        description: "A full range of grain logistics services through the Commercial Sea Port of Chornomorsk.",
        navigationLabel: "Footer navigation",
        privacy: "Privacy Policy",
        photoCredits: "Photo credits",
        copyright: "© 2026 Novex Terminal. All rights reserved.",
      }
    : {
        logoLabel: "Novex Terminal — головна сторінка",
        description: "Повний комплекс зернової логістики через морський торговельний порт «Чорноморськ».",
        navigationLabel: "Навігація у нижній частині сайту",
        privacy: "Політика приватності",
        photoCredits: "Джерела фотографій",
        copyright: "© 2026 Novex Terminal. Усі права захищено.",
      };

  if (footerHidden) return null;

  const openSection = (event: MouseEvent<HTMLAnchorElement>, section: string) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0 || pathname !== "/") return;
    const target = document.getElementById(section);
    if (!target) return;
    event.preventDefault();
    window.history.replaceState(window.history.state, "", "/");
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <footer className={styles.siteFooter}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <Link className={styles.logo} href="/" aria-label={copy.logoLabel}>
            <span className={styles.logoImage} aria-hidden="true" />
          </Link>
          <p>{copy.description}</p>
        </div>

        <nav className={styles.navigation} aria-label={copy.navigationLabel}>
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} prefetch={false} onClick={(event) => openSection(event, item.section)}>
              {item.label}
            </Link>
          ))}
          {publishedPages.map((page) => (
            <Link key={page.id} href={`/?go=page-${page.slug}`} prefetch={false} title={translateContent(page.title, locale)} onClick={(event) => openSection(event, `page-${page.slug}`)}>
              {translateContent(page.title, locale)}
            </Link>
          ))}
        </nav>

        <div className={styles.legal}>
          <Link className={styles.privacyButton} href="/privacy">{copy.privacy}</Link>
          <Link className={styles.photoCredits} href="/photo-credits">{copy.photoCredits}</Link>
          <p>{copy.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
