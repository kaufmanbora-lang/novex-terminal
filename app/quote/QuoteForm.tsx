"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { Building2, CheckCircle2, Plus, ShieldCheck, Ship, Trash2 } from "lucide-react";
import { useLanguage } from "../components/LanguageProvider";
import styles from "./quote.module.css";

export type RequestMode = "quote" | "application";

type QuoteFormProps = {
  mode?: RequestMode;
};

export default function QuoteForm({ mode = "quote" }: QuoteFormProps) {
  const { language } = useLanguage();
  const english = language === "en";
  const [vessels, setVessels] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const startedAt = useRef(0);
  const isApplication = mode === "application";

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const addVessel = () => {
    if (vessels.length >= 5) return;
    setVessels((current) => [...current, ""]);
  };

  const removeVessel = (index: number) => {
    setVessels((current) => current.filter((_, vesselIndex) => vesselIndex !== index));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setMessage(english ? "Sending your request…" : "Надсилаємо заявку…");
    const payload = {
      requestType: mode,
      locale: language,
      companyName: data.get("companyName"),
      companyEdrpou: data.get("companyEdrpou"),
      contactName: data.get("contactName"),
      phone: data.get("phone"),
      email: data.get("email"),
      cargoType: data.get("cargoType"),
      cargoVolume: data.get("cargoVolume"),
      transferType: data.get("transferType"),
      accumulationTons: data.get("accumulationTons"),
      deliveryType: data.get("deliveryType"),
      comment: data.get("comment"),
      consent: data.get("consent") === "on",
      website: data.get("website"),
      vessels: vessels.map((vessel) => vessel.trim()).filter(Boolean),
      startedAt: startedAt.current || Date.now(),
    };

    try {
      const response = await fetch("/api/quote-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { ok?: boolean; error?: string; requestNumber?: string };
      if (!response.ok || !result.ok) {
        throw new Error(english ? "The request could not be sent. Please try again." : result.error || "Не вдалося надіслати заявку.");
      }
      setStatus("success");
      setMessage(english
        ? `${isApplication ? "Application" : "Request"} ${result.requestNumber || ""} has been received. We will contact you.`
        : `${isApplication ? "Заявку" : "Запит"} ${result.requestNumber || ""} прийнято. Ми зв’яжемося з вами.`);
      form.reset();
      setVessels([]);
      startedAt.current = Date.now();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : english ? "The request could not be sent. Please try again." : "Не вдалося надіслати заявку.");
    }
  };

  return (
    <form className={styles.form} onSubmit={submit} lang={language}>
      <section className={styles.formSection}>
        <div className={styles.sectionHeading}><Building2 aria-hidden="true"/><div><span>{english ? "Step 1" : "Крок 1"}</span><h2>{english ? "Company and contact person" : "Компанія та контактна особа"}</h2></div></div>
        <div className={styles.fieldsGrid}>
          <label>{english ? "Company name*" : "Назва компанії*"}<input name="companyName" required maxLength={160} autoComplete="organization" placeholder={english ? "Company name" : "ТОВ «Назва компанії»"}/></label>
          <label>{english ? "Company registration code (EDRPOU)*" : "Код ЄДРПОУ компанії*"}<input name="companyEdrpou" required maxLength={8} minLength={8} inputMode="numeric" pattern="[0-9]{8}" autoComplete="off" placeholder="12345678"/></label>
          <label>{english ? "Contact person*" : "Контактна особа*"}<input name="contactName" required maxLength={120} autoComplete="name" placeholder={english ? "First and last name" : "Ім’я та прізвище"}/></label>
          <label>{english ? "Phone number*" : "Номер телефону*"}<input name="phone" required maxLength={40} type="tel" autoComplete="tel" placeholder="+380"/></label>
          <label className={styles.wide}>{english ? "Email address*" : "Електронна пошта*"}<input name="email" required maxLength={160} type="email" autoComplete="email" placeholder="office@company.com"/></label>
        </div>
      </section>

      <section className={styles.formSection}>
        <div className={styles.sectionHeading}><Ship aria-hidden="true"/><div><span>{english ? "Step 2" : "Крок 2"}</span><h2>{english ? "Cargo and vessels" : "Вантаж і судна"}</h2></div></div>
        <div className={styles.fieldsGrid}>
          <label>{english ? "Grain cargo type*" : "Тип зернового вантажу*"}<input name="cargoType" required maxLength={120} placeholder={english ? "Wheat, corn, barley…" : "Пшениця, кукурудза, ячмінь…"}/></label>
          <label>{english ? "Estimated volume*" : "Орієнтовний обсяг*"}<input name="cargoVolume" required maxLength={40} placeholder={english ? "For example, 25,000 tonnes" : "Наприклад, 25 000 тонн"}/></label>
          <label>{english ? "Transshipment type*" : "Тип перевалки*"}<select name="transferType" required defaultValue=""><option value="" disabled>{english ? "Select transshipment type" : "Оберіть тип перевалки"}</option><option value="direct">{english ? "Direct" : "Пряма"}</option><option value="storage">{english ? "Via storage" : "Через склад"}</option></select></label>
          <label>{english ? "Delivery type*" : "Тип доставки*"}<select name="deliveryType" required defaultValue=""><option value="" disabled>{english ? "Select delivery type" : "Оберіть тип доставки"}</option><option value="auto">{english ? "Road" : "Авто"}</option><option value="rail">{english ? "Rail" : "Залізниця"}</option><option value="both">{english ? "Road and rail" : "Авто та залізниця"}</option></select></label>
          <label className={styles.wide}>{english ? "Accumulation volume, tonnes*" : "Обсяг накопичення, тонн*"}<input name="accumulationTons" required type="number" min="0" max="1000000000" step="0.001" inputMode="decimal" placeholder={english ? "For example, 15000" : "Наприклад, 15000"}/></label>
        </div>
        <div className={styles.vesselsHeader}><div><h3>{english ? "Vessels — optional" : "Судна — необов’язково"}</h3><p>{english ? "If the vessel is already known, enter its name or IMO number. This field may be left blank." : "Якщо судно вже відоме, вкажіть його назву або IMO-номер. Поле можна залишити порожнім."}</p></div><button type="button" onClick={addVessel} disabled={vessels.length >= 5}><Plus size={18}/> {english ? "Add vessel" : "Додати судно"}</button></div>
        <div className={styles.vessels}>
          {vessels.length === 0 ? <p className={styles.vesselsEmpty}>{english ? "No vessel added. You may submit the request without one." : "Судно не додано. Ви можете надіслати заявку без нього."}</p> : null}
          {vessels.map((vessel, index) => (
            <div className={styles.vesselRow} key={`vessel-${index}`}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <label>{english ? `Vessel ${index + 1}` : `Судно ${index + 1}`}<input value={vessel} onChange={(changeEvent) => setVessels((current) => current.map((value, vesselIndex) => vesselIndex === index ? changeEvent.target.value : value))} maxLength={120} placeholder={english ? "Name or IMO number" : "Назва або IMO-номер"}/></label>
              <button type="button" onClick={() => removeVessel(index)} aria-label={english ? `Remove vessel ${index + 1}` : `Видалити судно ${index + 1}`}><Trash2 size={18}/></button>
            </div>
          ))}
        </div>
        <label>{english ? "Additional comment" : "Додатковий коментар"}<textarea name="comment" rows={5} maxLength={3000} placeholder={english ? "Route, timing, special terms or other important information" : "Маршрут, строки, особливі умови або інша важлива інформація"}/></label>
      </section>

      <section className={styles.securitySection}>
        <div className={styles.sectionHeading}><ShieldCheck aria-hidden="true"/><div><span>{english ? "Step 3" : "Крок 3"}</span><h2>{english ? "Data confirmation" : "Підтвердження даних"}</h2></div></div>
        <label className={styles.consent}><input type="checkbox" name="consent" required/> <span>{english ? <>I consent to the processing of data {isApplication ? "for handling the application" : "for preparing the quotation"} and have read the <Link href="/privacy">privacy policy</Link>.</> : <>Я погоджуюся на обробку даних {isApplication ? "для опрацювання заявки" : "для підготовки розрахунку"} та ознайомився з <Link href="/privacy">політикою приватності</Link>.</>}</span></label>
        <input className={styles.honeypot} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"/>
      </section>

      <button className={styles.submit} type="submit" disabled={status === "sending"}>{status === "sending" ? (english ? "Sending…" : "Надсилаємо…") : isApplication ? (english ? "Submit application" : "Надіслати заявку") : (english ? "Request a quotation" : "Надіслати на розрахунок")}</button>
      <div className={`${styles.status} ${status === "success" ? styles.statusSuccess : status === "error" ? styles.statusError : ""}`} role="status" aria-live="polite">{status === "success" && <CheckCircle2 size={18}/>} {message}</div>
    </form>
  );
}
