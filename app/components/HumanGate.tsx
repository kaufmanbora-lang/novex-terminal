"use client";

import { CheckCircle2, LoaderCircle, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "./LanguageProvider";
import styles from "./HumanGate.module.css";

const HUMAN_CHECK_STORAGE_KEY = "novex-terminal-human-check-v1";

type StoredHumanCheck = {
  verifiedAt: string;
  expiresAt: number;
};

function readActiveHumanCheck() {
  try {
    const rawValue = window.localStorage.getItem(HUMAN_CHECK_STORAGE_KEY);
    if (!rawValue) return null;
    const parsed = JSON.parse(rawValue) as Partial<StoredHumanCheck>;
    return typeof parsed.expiresAt === "number" && parsed.expiresAt > Date.now() ? parsed : null;
  } catch {
    return null;
  }
}

export default function HumanGate() {
  const { language } = useLanguage();
  const english = language === "en";
  const [open, setOpen] = useState(true);
  const [checking, setChecking] = useState(false);
  const [challengeId, setChallengeId] = useState("");
  const [error, setError] = useState("");
  const checkboxRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  const completeVerification = useCallback((expiresAt: number) => {
    const verifiedAt = new Date().toISOString();
    try {
      window.localStorage.setItem(HUMAN_CHECK_STORAGE_KEY, JSON.stringify({ verifiedAt, expiresAt } satisfies StoredHumanCheck));
    } catch {
      // The server session still unlocks the current visit when storage is unavailable.
    }
    window.dispatchEvent(new Event("novex:human-verified"));
    setOpen(false);
    setChecking(false);
  }, []);

  const loadChallenge = useCallback(async () => {
    setError("");
    setChallengeId("");
    try {
      const response = await fetch("/api/human-check", { cache: "no-store" });
      const result = await response.json() as { verified?: boolean; challengeId?: string; expiresAt?: number };
      if (!response.ok) throw new Error(english ? "The verification could not be started." : "Не вдалося почати перевірку.");
      if (result.verified) {
        completeVerification(typeof result.expiresAt === "number" ? result.expiresAt : Date.now() + 60_000);
        return;
      }
      if (!result.challengeId) throw new Error(english ? "The verification could not be started." : "Не вдалося почати перевірку.");
      setChallengeId(result.challengeId);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : english ? "Verification is temporarily unavailable." : "Перевірка тимчасово недоступна.");
    }
  }, [completeVerification, english]);

  useEffect(() => {
    const storedCheck = readActiveHumanCheck();
    if (storedCheck?.expiresAt) {
      const storedFrame = window.requestAnimationFrame(() => setOpen(false));
      return () => window.cancelAnimationFrame(storedFrame);
    }
    const frame = window.requestAnimationFrame(() => { void loadChallenge(); });
    return () => window.cancelAnimationFrame(frame);
  }, [loadChallenge]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    checkboxRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  const verify = () => {
    if (checking || !challengeId) return;
    setChecking(true);
    setError("");
    timerRef.current = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/human-check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ challengeId }),
        });
        const result = await response.json() as { verified?: boolean; expiresAt?: number; error?: string };
        if (!response.ok || !result.verified || typeof result.expiresAt !== "number") {
          throw new Error(english ? "Verification failed." : result.error || "Перевірку не пройдено.");
        }
        completeVerification(result.expiresAt);
      } catch (reason) {
        setChecking(false);
        setError(reason instanceof Error ? reason.message : english ? "Verification failed." : "Перевірку не пройдено.");
      }
    }, 120);
  };

  if (!open) return null;

  return (
    <div className={styles.backdrop}>
      <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="human-check-title" onKeyDown={(event) => { if (event.key === "Tab") { event.preventDefault(); checkboxRef.current?.focus(); } }}>
        <span className={styles.logo} aria-hidden="true" />
        <div className={styles.headingIcon}><ShieldCheck size={24} aria-hidden="true" /></div>
        <div>
          <span className={styles.eyebrow}>{english ? "Quick verification" : "Швидка перевірка"}</span>
          <h1 id="human-check-title">{english ? "Confirm that you are human" : "Підтвердьте, що ви людина"}</h1>
          <p>{english ? "One click will open the website. We will not ask again on this device for seven days." : "Один клік відкриє сайт. Повторно на цьому пристрої протягом семи днів не запитуватимемо."}</p>
        </div>

        <label className={`${styles.checkCard} ${checking ? styles.checking : ""}`}>
          <input ref={checkboxRef} type="checkbox" checked={checking} disabled={checking || !challengeId} onChange={(event) => { if (event.target.checked) verify(); }} />
          <span className={styles.checkVisual} aria-hidden="true">
            {checking ? <LoaderCircle size={24} /> : <CheckCircle2 size={24} />}
          </span>
          <strong>{checking ? (english ? "Checking…" : "Перевіряємо…") : challengeId ? (english ? "I am not a robot" : "Я не робот") : (english ? "Preparing verification…" : "Готуємо перевірку…")}</strong>
          <ShieldCheck className={styles.shield} size={30} aria-hidden="true" />
        </label>
        {error ? <div className={styles.error} role="alert"><span>{error}</span><button type="button" onClick={() => { void loadChallenge(); }}>{english ? "Try again" : "Повторити"}</button></div> : null}
      </section>
    </div>
  );
}
