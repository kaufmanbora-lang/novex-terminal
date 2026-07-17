"use client";

import Link from "next/link";
import Breadcrumbs from "../components/Breadcrumbs";
import { useLanguage } from "../components/LanguageProvider";
import SiteHeader from "../components/SiteHeader";
import styles from "./privacy.module.css";

const privacyCopy = {
  uk: {
    home: "Головна",
    title: "Політика приватності",
    back: "← Повернутися на головну",
    intro: "Тут пояснено, які дані може опрацьовувати сайт Novex Terminal, навіщо вони потрібні та як звернутися щодо своїх даних.",
    updated: "Оновлено 12 липня 2026 року",
    sections: [
      {
        title: "1. Хто опрацьовує дані",
        paragraphs: ["Ця політика стосується сайту Novex Terminal. Запитання щодо приватності можна надіслати на"],
      },
      {
        title: "2. Які дані опрацьовуються",
        paragraphs: ["Сайт може опрацьовувати лише дані, необхідні для своєї роботи:"],
        items: [
          "технічні дані запиту, які автоматично обробляє хостинг, зокрема IP-адресу, тип браузера, дату й час звернення;",
          "локально збережені на вашому пристрої вибір мови, вибір щодо приватності та результат перевірки «Я не робот»;",
          "дані, які ви добровільно введете у форму: ім’я, назву компанії, код ЄДРПОУ, телефон, електронну пошту, тип і обсяг вантажу, тип перевалки, обсяг накопичення, тип доставки, відомості про судна та коментар.",
        ],
      },
      {
        title: "3. Для чого потрібні дані",
        paragraphs: ["Дані використовуються для забезпечення технічної роботи й безпеки сайту, збереження вашого вибору на пристрої, отримання звернення, підготовки відповіді та зв’язку з вами щодо послуг Novex Terminal. Дані форми не використовуються для автоматизованого ухвалення рішень."],
      },
      {
        title: "4. Форми зворотного зв’язку та заявки",
        paragraphs: ["Форма надсилається лише після того, як ви самостійно натиснете кнопку відправлення та надасте згоду на обробку персональних даних. Для технічної доставки звернення використовується сервіс Web3Forms. Він отримує введені у форму дані лише для їх передавання Novex Terminal."],
      },
      {
        title: "5. Локальне сховище та cookie",
        paragraphs: ["Сайт використовує необхідне локальне сховище браузера, щоб запам’ятати ваш вибір мови, вибір щодо приватності та результат перевірки відвідувача. Перевірка діє на цьому пристрої сім днів, щоб не показувати її на кожній сторінці. Для серверної перевірки створюється захищена технічна сесія: у браузері зберігається HttpOnly cookie, а на сервері — хеш токена та хеш мережевої адреси до семи днів. Рекламні файли cookie на сайті не використовуються."],
      },
      {
        title: "6. Кому можуть передаватися дані",
        paragraphs: ["Доступ може бути наданий лише працівникам або підрядникам, яким він потрібен для відповіді на звернення, а також технічним постачальникам хостингу й доставки форми. Дані не продаються."],
      },
      {
        title: "7. Строк зберігання",
        paragraphs: ["Звернення зберігаються лише протягом часу, необхідного для відповіді, подальшої ділової комунікації та виконання вимог законодавства. Технічні журнали зберігаються протягом строків, установлених постачальником хостингу. Локальний вибір зберігається на вашому пристрої, доки ви не очистите дані браузера."],
      },
      {
        title: "8. Ваші права",
        paragraphs: ["Ви можете попросити повідомити, чи опрацьовуються ваші дані, надати доступ до них, виправити неточності, видалити дані, обмежити їх обробку або відкликати згоду. Для цього напишіть на"],
      },
      {
        title: "9. Оновлення політики",
        paragraphs: ["Політика може змінюватися разом із функціональністю сайту або вимогами законодавства. Чинна редакція завжди публікується на цій сторінці із зазначенням дати оновлення."],
      },
    ],
    phoneJoiner: "або поставити за телефоном",
    rightsSuffix: "та вкажіть достатньо інформації, щоб ми могли знайти ваше звернення.",
  },
  en: {
    home: "Home",
    title: "Privacy Policy",
    back: "← Return to the home page",
    intro: "This page explains what data the Novex Terminal website may process, why it is needed and how to contact us about your data.",
    updated: "Updated 12 July 2026",
    sections: [
      {
        title: "1. Who processes the data",
        paragraphs: ["This policy applies to the Novex Terminal website. Privacy questions may be sent to"],
      },
      {
        title: "2. What data is processed",
        paragraphs: ["The website may process only the data required for its operation:"],
        items: [
          "technical request data automatically processed by the hosting provider, including the IP address, browser type, and the date and time of the request;",
          "your language preference, privacy choice and the result of the “I am not a robot” check, stored locally on your device;",
          "data that you voluntarily enter in a form: your name, company name, EDRPOU company code, telephone number, email address, cargo type and volume, transshipment type, accumulation volume, delivery type, vessel details and comments.",
        ],
      },
      {
        title: "3. Why the data is needed",
        paragraphs: ["The data is used to ensure the technical operation and security of the website, save your choice on your device, receive your enquiry, prepare a response and contact you about Novex Terminal services. Form data is not used for automated decision-making."],
      },
      {
        title: "4. Feedback and request forms",
        paragraphs: ["A form is submitted only after you press the submit button yourself and consent to the processing of personal data. Web3Forms is used for the technical delivery of the enquiry. It receives the information entered in the form solely to transmit it to Novex Terminal."],
      },
      {
        title: "5. Local storage and cookies",
        paragraphs: ["The website uses essential browser local storage to remember your language preference, privacy choice and the result of the visitor check. The check remains valid on this device for seven days so that it is not shown on every page. A protected technical session is created for server-side verification: an HttpOnly cookie is stored in the browser, while a token hash and a network address hash are stored on the server for up to seven days. The website does not use advertising cookies."],
      },
      {
        title: "6. Who may receive the data",
        paragraphs: ["Access may be granted only to employees or contractors who need it to respond to an enquiry, as well as to technical hosting and form-delivery providers. The data is not sold."],
      },
      {
        title: "7. Retention period",
        paragraphs: ["Enquiries are retained only for as long as necessary to respond, continue business communication and meet legal requirements. Technical logs are retained for the periods set by the hosting provider. Your local choice remains on your device until you clear your browser data."],
      },
      {
        title: "8. Your rights",
        paragraphs: ["You may ask whether your data is being processed, request access to it, correct inaccuracies, erase the data, restrict its processing or withdraw your consent. To do so, write to"],
      },
      {
        title: "9. Policy updates",
        paragraphs: ["This policy may change as the website functionality or legal requirements change. The current version is always published on this page together with its revision date."],
      },
    ],
    phoneJoiner: "or call",
    rightsSuffix: "and provide enough information for us to locate your enquiry.",
  },
} as const;

export default function PrivacyContent() {
  const { language, t } = useLanguage();
  const copy = language === "en" ? privacyCopy.en : privacyCopy.uk;
  const homeLabel = language === "en" ? copy.home : t(copy.home);

  return (
    <>
      <SiteHeader spacer />
      <main className={styles.main}>
        <section className={styles.hero}>
          <div>
            <Breadcrumbs variant="dark" items={[{ label: homeLabel, href: "/" }, { label: copy.title }]} />
            <Link className={styles.backLink} href="/">{copy.back}</Link>
            <h1>{copy.title}</h1>
            <p>{copy.intro}</p>
            <small>{copy.updated}</small>
          </div>
        </section>

        <article className={styles.document}>
          {copy.sections.map((section, index) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              {section.paragraphs.map((paragraph) => {
                if (index === 0) {
                  return (
                    <p key={paragraph}>
                      {paragraph} <a href="mailto:Office@novexterminal.com">Office@novexterminal.com</a>{" "}
                      {copy.phoneJoiner} <a href="tel:+380674737979">0 67 473 7979</a>.
                    </p>
                  );
                }
                if (index === 7) {
                  return (
                    <p key={paragraph}>
                      {paragraph} <a href="mailto:Office@novexterminal.com">Office@novexterminal.com</a>{" "}
                      {copy.rightsSuffix}
                    </p>
                  );
                }
                return <p key={paragraph}>{paragraph}</p>;
              })}
              {"items" in section ? <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul> : null}
            </section>
          ))}
        </article>
      </main>
    </>
  );
}
