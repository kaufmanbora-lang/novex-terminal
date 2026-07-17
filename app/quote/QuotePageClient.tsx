"use client";

import Breadcrumbs from "../components/Breadcrumbs";
import SiteHeader from "../components/SiteHeader";
import { useLanguage } from "../components/LanguageProvider";
import QuoteForm, { RequestMode } from "./QuoteForm";
import styles from "./quote.module.css";

export default function QuotePageClient({ mode }: { mode: RequestMode }) {
  const { language } = useLanguage();
  const english = language === "en";
  const application = mode === "application";
  const title = application
    ? (english ? "Submit an application" : "Залишити заявку")
    : (english ? "Request a quotation" : "Отримати розрахунок");

  return (
    <>
      <SiteHeader spacer />
      <main className={styles.page}>
        <div className={styles.breadcrumbRow}>
          <Breadcrumbs items={[{ label: english ? "Home" : "Головна", href: "/" }, { label: title }]} />
        </div>
        <section className={styles.intro}>
          <p>{application ? (english ? "ENQUIRY TO NOVEX TERMINAL" : "ЗАПИТ ДО NOVEX TERMINAL") : (english ? "COMMERCIAL ENQUIRY" : "КОМЕРЦІЙНИЙ ЗАПИТ")}</p>
          <h1>{title}</h1>
          <span>{application
            ? (english ? "Enter the company, cargo and logistics details. Add a vessel if it is already known, or submit the application without one." : "Заповніть дані компанії, вантажу та логістичні параметри. Судно можна додати, якщо воно вже відоме, або надіслати заявку без нього.")
            : (english ? "Enter the company, cargo, transshipment type, accumulation volume and delivery method. The request will be saved and sent to the Novex Terminal team." : "Заповніть дані компанії, вантажу, тип перевалки, обсяг накопичення та спосіб доставки. Заявка буде збережена й надіслана команді Novex Terminal.")}</span>
        </section>
        <QuoteForm mode={mode} />
      </main>
    </>
  );
}
