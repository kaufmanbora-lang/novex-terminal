"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { type MouseEvent, useEffect, useId, useRef, useState } from "react";
import { useLanguage } from "./LanguageProvider";
import { usePublishedPages } from "./PublishedPagesProvider";
import { translateContent } from "../content-translations";
import { getSiteNavigation } from "./site-navigation";
import styles from "./SiteHeader.module.css";

type SiteHeaderProps = {
  /** Adds room below the fixed header on pages that do not have an overlapping hero. */
  spacer?: boolean;
};

export default function SiteHeader({ spacer = false }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const pendingSection = useRef<string | null>(null);
  const { locale, setLocale } = useLanguage();
  const { publishedPages } = usePublishedPages();
  const navigation = getSiteNavigation(locale);
  const copy = locale === "en"
    ? {
        logoLabel: "Novex Terminal — home page",
        navigationLabel: "Main navigation",
        openMenu: "Open menu",
        closeMenu: "Close menu",
        languageLabel: "Website language",
      }
    : {
        logoLabel: "Novex Terminal — головна сторінка",
        navigationLabel: "Основна навігація",
        openMenu: "Відкрити меню",
        closeMenu: "Закрити меню",
        languageLabel: "Мова сайту",
      };

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("mobile-menu-open");

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.classList.remove("mobile-menu-open");
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (menuOpen || !pendingSection.current) return;
    const section = pendingSection.current;
    pendingSection.current = null;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [menuOpen]);

  const openSection = (event: MouseEvent<HTMLAnchorElement>, section: string) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (window.location.pathname !== "/") {
      setMenuOpen(false);
      return;
    }
    const target = document.getElementById(section);
    if (!target) return;
    event.preventDefault();
    window.history.replaceState(window.history.state, "", "/");
    if (menuOpen) {
      pendingSection.current = section;
      setMenuOpen(false);
      return;
    }
    window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <>
      <header className={styles.siteHeader}>
        <div className={styles.inner}>
          <Link className={styles.logo} href="/" aria-label={copy.logoLabel}>
            <span className={styles.logoImage} aria-hidden="true" />
          </Link>

          <nav id={menuId} className={`${styles.navigation} ${menuOpen ? styles.navigationOpen : ""}`} aria-label={copy.navigationLabel}>
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} prefetch={false} onClick={(event) => openSection(event, item.section)}>
                {item.label}
              </Link>
            ))}
            {publishedPages.map((page) => (
              <Link
                key={page.id}
                href={`/?go=page-${page.slug}`}
                prefetch={false}
                title={translateContent(page.title, locale)}
                onClick={(event) => openSection(event, `page-${page.slug}`)}
              >
                {translateContent(page.title, locale)}
              </Link>
            ))}
          </nav>

          <div className={styles.languageSwitcher} role="group" aria-label={copy.languageLabel}>
            <button
              type="button"
              lang="uk"
              aria-pressed={locale === "uk"}
              className={locale === "uk" ? styles.languageActive : ""}
              onClick={() => setLocale("uk")}
            >
              <span className={styles.languageLong}>Українська</span>
              <span className={styles.languageShort} aria-hidden="true">UA</span>
            </button>
            <button
              type="button"
              lang="en"
              aria-pressed={locale === "en"}
              className={locale === "en" ? styles.languageActive : ""}
              onClick={() => setLocale("en")}
            >
              <span className={styles.languageLong}>English</span>
              <span className={styles.languageShort} aria-hidden="true">EN</span>
            </button>
          </div>

          <button
            className={styles.menuButton}
            type="button"
            aria-label={menuOpen ? copy.closeMenu : copy.openMenu}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen((current) => !current)}
          >
            {menuOpen ? <X aria-hidden="true" size={24} /> : <Menu aria-hidden="true" size={24} />}
          </button>
        </div>
      </header>

      {menuOpen && <button className={styles.menuBackdrop} type="button" aria-label={copy.closeMenu} onClick={() => setMenuOpen(false)} />}
      {spacer && <div className={styles.spacer} aria-hidden="true" />}
    </>
  );
}
