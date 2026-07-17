import type { SiteLocale } from "./LanguageProvider";

const UKRAINIAN_NAVIGATION = [
  { href: "/?go=about", section: "about", label: "Про компанію" },
  { href: "/?go=services", section: "services", label: "Послуги" },
  { href: "/?go=infrastructure", section: "infrastructure", label: "Інфраструктура" },
  { href: "/?go=news", section: "news", label: "Новини" },
  { href: "/?go=destinations", section: "destinations", label: "Напрямки" },
  { href: "/?go=contact-info", section: "contact-info", label: "Контакти" },
] as const;

const ENGLISH_NAVIGATION = [
  { href: "/?go=about", section: "about", label: "About us" },
  { href: "/?go=services", section: "services", label: "Services" },
  { href: "/?go=infrastructure", section: "infrastructure", label: "Infrastructure" },
  { href: "/?go=news", section: "news", label: "News" },
  { href: "/?go=destinations", section: "destinations", label: "Destinations" },
  { href: "/?go=contact-info", section: "contact-info", label: "Contacts" },
] as const;

export const SITE_NAVIGATION = UKRAINIAN_NAVIGATION;

export function getSiteNavigation(locale: SiteLocale) {
  return locale === "en" ? ENGLISH_NAVIGATION : UKRAINIAN_NAVIGATION;
}
