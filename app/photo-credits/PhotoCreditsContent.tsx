"use client";

import Link from "next/link";
import Breadcrumbs from "../components/Breadcrumbs";
import { useLanguage } from "../components/LanguageProvider";
import SiteHeader from "../components/SiteHeader";
import styles from "../privacy/privacy.module.css";

const credits = [
  {
    title: "Bulk carrier at Halifax Grain Elevator",
    author: "Quintin Soloviev",
    source: "https://commons.wikimedia.org/wiki/File:Bulk_carrier_at_Halifax_Grain_Elevator.jpg",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
  },
  {
    title: "Bulk carrier Ji Xian Feng at Pier 86 Grain Terminal",
    author: "LemonSmints",
    source: "https://commons.wikimedia.org/wiki/File:Bulk_carrier_Ji_Xian_Feng_at_Pier_86_Grain_Terminal,_sunset,_September_24,_2021.png",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  },
  {
    title: "Bunge Destrehan Export Terminal and grain bulk carrier ship",
    author: "Spatms",
    source: "https://commons.wikimedia.org/wiki/File:Bunge_Destrehan_Export_Terminal_and_Bunge_Chevron_Ag_Renewables_Destrehan_Plant,_Louisiana_-_Shipping_Gallery_and_Grain_Bulk_Carrier_Ship.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  },
  {
    title: "Chinese freighter loading grain, from Brighton Park",
    author: "Roy Luck",
    source: "https://commons.wikimedia.org/wiki/File:Chinese_freighter_loading_grain,_from_Brighton_Park.jpg",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
  },
  {
    title: "Albany Port Ship Loading",
    author: "Hughesdarren",
    source: "https://commons.wikimedia.org/wiki/File:Albany_Port_Ship_Loading.JPG",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  },
  {
    title: "CN grain train in Chicago",
    author: "G Pei",
    source: "https://commons.wikimedia.org/wiki/File:CN_grain_train_in_Chicago_(Surprise_Run).jpg",
    license: "Public domain",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
  },
  {
    title: "Grain train 2",
    author: "Wikideas1",
    source: "https://commons.wikimedia.org/wiki/File:Grain_train-2.jpg",
    license: "CC0 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  },
  {
    title: "Grain train 3",
    author: "Wikideas1",
    source: "https://commons.wikimedia.org/wiki/File:Grain_train-3.jpg",
    license: "CC0 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  },
  {
    title: "Grain train 4",
    author: "Wikideas1",
    source: "https://commons.wikimedia.org/wiki/File:Grain_train-4.jpg",
    license: "CC0 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  },
  {
    title: "WSDOT Grain Train outside Spokane",
    author: "Ac530",
    source: "https://commons.wikimedia.org/wiki/File:WSDOT_Grain_Train_outside_Spokane.jpg",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
  },
  {
    title: "A semi truck driving down the road in the desert",
    author: "Tom Jackson",
    source: "https://unsplash.com/photos/a-semi-truck-driving-down-the-road-in-the-desert-Rhwj3CPwc6o",
    license: "Unsplash License",
    licenseUrl: "https://unsplash.com/license",
  },
] as const;

const copy = {
  uk: {
    home: "Головна",
    title: "Джерела фотографій",
    back: "← Повернутися на головну",
    intro: "Реальні фотографії транспорту та зернової інфраструктури з відкритими ліцензіями.",
    verified: "Ліцензії та авторство перевірено 12 липня 2026 року",
    author: "Автор",
    original: "Оригінал фотографії",
    license: "Ліцензія",
    adaptation: "Фотографію адаптовано до розміру картки без зміни змісту.",
    unsplashTitle: "Фотографії Unsplash",
    unsplashPrefix: "Інші стокові фотографії на сайті взято з Unsplash і використано відповідно до",
    unsplashLink: "ліцензії Unsplash",
  },
  en: {
    home: "Home",
    title: "Photo Credits",
    back: "← Return to the home page",
    intro: "Real photographs of transport and grain infrastructure available under open licences.",
    verified: "Licences and attribution verified on 12 July 2026",
    author: "Author",
    original: "Original photograph",
    license: "Licence",
    adaptation: "The photograph was resized for the card without altering its content.",
    unsplashTitle: "Unsplash photographs",
    unsplashPrefix: "Other stock photographs on this website were sourced from Unsplash and used under the",
    unsplashLink: "Unsplash Licence",
  },
} as const;

export default function PhotoCreditsContent() {
  const { language, t } = useLanguage();
  const text = language === "en" ? copy.en : copy.uk;
  const homeLabel = language === "en" ? text.home : t(text.home);

  return (
    <>
      <SiteHeader spacer />
      <main className={styles.main}>
        <section className={styles.hero}>
          <div>
            <Breadcrumbs variant="dark" items={[{ label: homeLabel, href: "/" }, { label: text.title }]} />
            <Link className={styles.backLink} href="/">{text.back}</Link>
            <h1>{text.title}</h1>
            <p>{text.intro}</p>
            <small>{text.verified}</small>
          </div>
        </section>

        <article className={styles.document}>
          {credits.map((credit, index) => (
            <section key={credit.source}>
              <h2>{index + 1}. {credit.title}</h2>
              <p>
                {text.author}: {credit.author}. <a href={credit.source} target="_blank" rel="noreferrer">{text.original}</a>. {text.license}:{" "}
                <a href={credit.licenseUrl} target="_blank" rel="noreferrer">{credit.license}</a>. {text.adaptation}
              </p>
            </section>
          ))}
          <section>
            <h2>{text.unsplashTitle}</h2>
            <p>
              {text.unsplashPrefix}{" "}
              <a href="https://unsplash.com/license" target="_blank" rel="noreferrer">{text.unsplashLink}</a>.
            </p>
          </section>
        </article>
      </main>
    </>
  );
}
