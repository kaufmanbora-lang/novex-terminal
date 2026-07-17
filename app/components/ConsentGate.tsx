"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "./LanguageProvider";
import styles from "./ConsentGate.module.css";

const CONSENT_STORAGE_KEY = "novex-terminal-privacy-consent-v1";
const HUMAN_CHECK_STORAGE_KEY = "novex-terminal-human-check-v1";

type ConsentChoice = "all" | "necessary";

type StoredConsent = {
  choice: ConsentChoice;
  savedAt: string;
};

function readStoredConsent(): StoredConsent | null {
  try {
    const rawValue = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!rawValue) return null;

    const parsed = JSON.parse(rawValue) as Partial<StoredConsent>;
    if (parsed.choice !== "all" && parsed.choice !== "necessary") return null;
    return { choice: parsed.choice, savedAt: typeof parsed.savedAt === "string" ? parsed.savedAt : "" };
  } catch {
    return null;
  }
}

function hasActiveHumanCheck() {
  try {
    const rawValue = window.localStorage.getItem(HUMAN_CHECK_STORAGE_KEY);
    if (!rawValue) return false;
    const parsed = JSON.parse(rawValue) as { expiresAt?: unknown };
    return typeof parsed.expiresAt === "number" && parsed.expiresAt > Date.now();
  } catch {
    return false;
  }
}

export default function ConsentGate() {
  const { language } = useLanguage();
  const english = language === "en";
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const acceptButtonRef = useRef<HTMLButtonElement>(null);
  const isPrivacyPage = pathname === "/privacy";

  useEffect(() => {
    let frame: number | null = null;
    const showConsent = () => {
      frame = window.requestAnimationFrame(() => {
        if (!readStoredConsent()) setOpen(true);
      });
    };

    if (hasActiveHumanCheck()) showConsent();
    else window.addEventListener("novex:human-verified", showConsent, { once: true });

    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      window.removeEventListener("novex:human-verified", showConsent);
    };
  }, []);

  useEffect(() => {
    if (!open || isPrivacyPage) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    acceptButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isPrivacyPage, open]);

  const saveChoice = (choice: ConsentChoice) => {
    const storedConsent: StoredConsent = { choice, savedAt: new Date().toISOString() };

    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(storedConsent));
    } catch {
      // The choice still applies for the current page view when storage is unavailable.
    }

    window.dispatchEvent(new CustomEvent("novex:consent-change", { detail: storedConsent }));
    setOpen(false);
  };

  const keepFocusInside = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;

    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable?.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!open) return null;

  if (isPrivacyPage) {
    return (
      <>
        <div className={styles.policyBarSpacer} aria-hidden="true" />
        <div className={styles.policyBar} role="region" aria-label={english ? "Confirm privacy choice" : "Підтвердження вибору щодо приватності"}>
          <button className={styles.primaryButton} type="button" onClick={() => saveChoice("all")}>
            {english ? "Confirm consent" : "Підтвердити згоду"}
          </button>
          <button className={styles.secondaryButton} type="button" onClick={() => saveChoice("necessary")}>
            {english ? "Necessary only" : "Лише необхідне"}
          </button>
        </div>
      </>
    );
  }

  return (
    <div className={styles.backdrop}>
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-consent-title"
        aria-describedby="privacy-consent-description"
        onKeyDown={keepFocusInside}
      >
        <span className={styles.logo} aria-hidden="true" />
        <h2 id="privacy-consent-title">{english ? "Your privacy choice" : "Ваш вибір щодо приватності"}</h2>
        <p id="privacy-consent-description">
          {english
            ? "The website uses technical local storage to remember your choice and the visitor verification result on this device. Advertising cookies are not used."
            : "Сайт використовує технічне локальне сховище, щоб запам’ятати ваш вибір і результат перевірки відвідувача на цьому пристрої. Рекламні файли cookie не використовуються."}
        </p>
        <p>
          {english
            ? "If you voluntarily submit a contact form, the name, phone number, email address, company name, volume and comment you enter will be sent to Novex Terminal solely to process your enquiry."
            : "Якщо ви добровільно надішлете форму зворотного зв’язку, введені ім’я, телефон, електронна пошта, назва компанії, обсяг і коментар будуть передані Novex Terminal лише для опрацювання вашого звернення."}
        </p>

        <Link className={styles.policyLink} href="/privacy">
          {english ? "Read the full privacy policy" : "Докладніше в політиці приватності"}
        </Link>

        <div className={styles.actions}>
          <button ref={acceptButtonRef} className={styles.primaryButton} type="button" onClick={() => saveChoice("all")}>
            {english ? "I agree" : "Погоджуюся"}
          </button>
          <button className={styles.secondaryButton} type="button" onClick={() => saveChoice("necessary")}>
            {english ? "Necessary only" : "Лише необхідне"}
          </button>
        </div>
      </div>
    </div>
  );
}
