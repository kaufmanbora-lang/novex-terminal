"use client";

import { CargoCountry, getCountryNameUk, IsoCountryCode } from "../site-data";
import { useLanguage } from "./LanguageProvider";
import { translateContent } from "../content-translations";
import styles from "./WorldCargoMap.module.css";

type MapLabelPosition = { left: number; top: number; offsetX?: number; offsetY?: number };

const mapLabelPositions: Partial<Record<IsoCountryCode, MapLabelPosition>> = {
  CA: { left: 21.8, top: 30.3 },
  US: { left: 18.7, top: 41.1, offsetX: 18, offsetY: 4 },
  BR: { left: 28.7, top: 75.5 },
  GB: { left: 43.1, top: 28.2, offsetX: -18, offsetY: -5 },
  FR: { left: 44.6, top: 34.6, offsetX: -32, offsetY: 5 },
  NL: { left: 47.7, top: 29.5, offsetX: 30, offsetY: -9 },
  ES: { left: 42.5, top: 40.2, offsetX: -16, offsetY: 6 },
  IT: { left: 48.1, top: 38.7, offsetX: -18, offsetY: 13 },
  RO: { left: 54.2, top: 38.7, offsetX: -5, offsetY: 16 },
  UA: { left: 56.6, top: 36.5, offsetX: 20, offsetY: -14 },
  TR: { left: 58.7, top: 41, offsetX: 35, offsetY: 14 },
  EG: { left: 54.8, top: 49.6, offsetX: -20, offsetY: 5 },
  IN: { left: 67.5, top: 53.1, offsetX: 20, offsetY: 3 },
  ZA: { left: 48.6, top: 90.1 },
  CN: { left: 82.5, top: 44.1, offsetX: -22, offsetY: 3 },
  JP: { left: 87.2, top: 41.7, offsetX: 13, offsetY: -2 },
};

const compactMapLabels: Partial<Record<IsoCountryCode, string>> = {
  US: "США",
  BR: "Південна Америка",
  GB: "Велика Британія",
};

export default function WorldCargoMap({ countries }: { countries: CargoCountry[] }) {
  const { language } = useLanguage();
  const publishedCountries = countries.filter((country) => country.published);
  const labeledCountries = publishedCountries.flatMap((country) => {
    const position = mapLabelPositions[country.code];
    return position ? [{ country, position }] : [];
  });

  return (
    <section className={`${styles.section} cargo-map-reveal`} aria-labelledby="cargo-map-title">
      <div className={styles.heading}>
        <div>
          <p>{language === "en" ? "CARGO OPERATIONS GEOGRAPHY" : "ГЕОГРАФІЯ ВАНТАЖНИХ ОПЕРАЦІЙ"}</p>
          <h2 id="cargo-map-title">{language === "en" ? "International destinations map" : "Карта міжнародних напрямків"}</h2>
        </div>
        <span>{language === "en" ? "Departure point — Port of Chornomorsk" : "Відправна точка — порт Чорноморськ"}</span>
      </div>

      <figure className={styles.mapFrame}>
        <img
          src="/images/world-shipping-routes-v3.webp"
          alt={language === "en" ? "Map of international sea routes from the Port of Chornomorsk" : "Карта міжнародних морських маршрутів із порту Чорноморськ"}
          loading="lazy"
          decoding="async"
        />
        <div className={styles.mapLabels} aria-hidden="true">
          {labeledCountries.map(({ country, position }) => (
            <span
              className={styles.mapMarker}
              key={country.code}
              style={{ left: `${position.left}%`, top: `${position.top}%` }}
            >
              <b
                style={{
                  transform: `translate(calc(-50% + ${position.offsetX || 0}px), ${position.offsetY || 0}px)`,
                }}
              >
                {language === "en"
                  ? translateContent(country.label || getCountryNameUk(country.code), language)
                  : compactMapLabels[country.code] || country.label || getCountryNameUk(country.code)}
              </b>
            </span>
          ))}
        </div>
      </figure>

      {publishedCountries.length ? (
        <ul className={styles.legend} aria-label={language === "en" ? "Key destination countries" : "Ключові країни призначення"}>
          {publishedCountries.map((country) => (
            <li key={country.code}>
              <strong>{translateContent(country.label || getCountryNameUk(country.code), language)}</strong>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
