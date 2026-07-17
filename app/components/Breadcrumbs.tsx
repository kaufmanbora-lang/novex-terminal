"use client";

import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import styles from "./Breadcrumbs.module.css";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbsProps = {
  items: BreadcrumbItem[];
  variant?: "light" | "dark";
  className?: string;
};

export default function Breadcrumbs({ items, variant = "light", className = "" }: BreadcrumbsProps) {
  const { language } = useLanguage();

  return (
    <nav
      className={`${styles.breadcrumbs} ${variant === "dark" ? styles.dark : ""} ${className}`}
      aria-label={language === "en" ? "Breadcrumbs" : "Навігаційний ланцюжок"}
    >
      <ol itemScope itemType="https://schema.org/BreadcrumbList">
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;
          const isStructured = Boolean(item.href) || isCurrent;
          const structuredPosition = items
            .slice(0, index + 1)
            .filter((candidate, candidateIndex) => Boolean(candidate.href) || candidateIndex === items.length - 1)
            .length;
          return (
            <li
              key={`${item.label}-${index}`}
              {...(isStructured ? {
                itemProp: "itemListElement",
                itemScope: true,
                itemType: "https://schema.org/ListItem",
              } : {})}
            >
              {item.href && !isCurrent ? (
                <Link href={item.href} itemProp="item">
                  <span itemProp="name">{item.label}</span>
                </Link>
              ) : (
                <span itemProp="name" aria-current={isCurrent ? "page" : undefined}>{item.label}</span>
              )}
              {isStructured && <meta itemProp="position" content={String(structuredPosition)} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
