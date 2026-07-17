import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const source = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("keeps Ukrainian as the default while enabling the bilingual public site", async () => {
  const [page, layout, details, detailData, customPages, cargoMap] = await Promise.all([
    source("app/page.tsx"),
    source("app/layout.tsx"),
    source("app/details/[slug]/DetailPageClient.tsx"),
    source("app/details/[slug]/detail-data.ts"),
    source("app/custom-pages.ts"),
    source("app/components/WorldCargoMap.tsx"),
  ]);

  const visibleSource = [page, layout, details, detailData, customPages].join("\n");
  assert.match(layout, /<html lang="uk">/);
  assert.match(layout, /<LanguageProvider>/);
  assert.match(page, /function HeroTitle/);
  assert.match(page, /Перевалка зерна через порт Чорноморськ/);
  assert.match(page, /<em>\{structured\[2\]\}<\/em><br\/>/);
  assert.match(page, /150 000 тонн/);
  assert.match(page, /8–12 тис\. тонн/);
  assert.match(page, /Зворотний зв’язок/);
  assert.match(page, /id="destinations"[\s\S]*<WorldCargoMap/);
  assert.match(cargoMap, /Карта міжнародних напрямків/);
  assert.doesNotMatch(page, /Наші партнери|home-partner|href="\/partners"/);
  assert.doesNotMatch(page, /Інфраструктура термінала|Один тариф — повний комплекс логістичних послуг/);
  assert.match(details, /uk-UA/);
  assert.doesNotMatch(detailData, /Інформація з презентації Novex Terminal/);
  assert.doesNotMatch(details, /Дані з презентації|Інформацію синхронізовано|Матеріали Novex Terminal/);
  assert.doesNotMatch(detailData, /Новий контракт|відвантажено 50 000|Митний супровід/);
  assert.match(customPages, /category: "Матеріали"/);
  assert.doesNotMatch(
    visibleSource,
    /Главная|О компании|Услуги|Новости|Подробнее|Обратная связь|Черноморск|Не удалось|Сохранить страницу|Вход в редактор/,
  );
});

test("switches and persists Ukrainian and English across every public surface", async () => {
  const [provider, header, footer, navigation, home, news, article, details, quoteForm, quoteClient, privacy, credits, gates, map, translations] = await Promise.all([
    source("app/components/LanguageProvider.tsx"),
    source("app/components/SiteHeader.tsx"),
    source("app/components/SiteFooter.tsx"),
    source("app/components/site-navigation.ts"),
    source("app/page.tsx"),
    source("app/news/page.tsx"),
    source("app/news/[slug]/page.tsx"),
    source("app/details/[slug]/DetailPageClient.tsx"),
    source("app/quote/QuoteForm.tsx"),
    source("app/quote/QuotePageClient.tsx"),
    source("app/privacy/PrivacyContent.tsx"),
    source("app/photo-credits/PhotoCreditsContent.tsx"),
    Promise.all([source("app/components/HumanGate.tsx"), source("app/components/ConsentGate.tsx")]).then((values) => values.join("\n")),
    source("app/components/WorldCargoMap.tsx"),
    source("app/content-translations.ts"),
  ]);

  assert.match(provider, /novex-terminal-language-v1/);
  assert.match(provider, /document\.documentElement\.lang = locale/);
  assert.match(provider, /window\.localStorage\.setItem/);
  assert.match(provider, /window\.addEventListener\("storage"/);
  assert.match(header, /Українська/);
  assert.match(header, /English/);
  assert.match(header, /aria-pressed=\{locale === "uk"\}/);
  assert.match(header, /aria-pressed=\{locale === "en"\}/);
  assert.match(navigation, /label: "About us"/);
  assert.match(navigation, /label: "Destinations"/);
  assert.match(footer, /Privacy Policy/);
  assert.match(home, /translateContent/);
  assert.match(home, /Request a quotation/);
  assert.match(news, /en-GB/);
  assert.match(article, /en-GB/);
  assert.match(details, /Volumes, timing and capabilities/);
  assert.match(quoteForm, /Company and contact person/);
  assert.match(quoteClient, /COMMERCIAL ENQUIRY/);
  assert.match(privacy, /Privacy Policy/);
  assert.match(credits, /Photo Credits/);
  assert.match(gates, /I am not a robot/);
  assert.match(gates, /Your privacy choice/);
  assert.match(map, /International destinations map/);
  assert.match(translations, /Grain Transshipment via the Port of Chornomorsk/);
});

test("keeps main-page edits as a draft until the explicit save action", async () => {
  const [page, contentRoute, uploadRoute] = await Promise.all([
    source("app/page.tsx"),
    source("app/api/content/route.ts"),
    source("app/api/upload/route.ts"),
  ]);

  assert.match(page, /stageContent/);
  assert.match(page, /pendingContent/);
  assert.match(page, /Зберегти зміни/);
  assert.match(page, /JSON\.stringify\(\{ items: changes \}\)/);
  assert.match(page, /"x-defer-content": "true"/);
  assert.match(contentRoute, /body\.items/);
  assert.match(contentRoute, /DB\.batch/);
  assert.match(uploadRoute, /deferContentUpdate/);
});

test("translates already persisted Russian overrides during deployment", async () => {
  const migration = await source("drizzle/0002_translate_content_ukrainian.sql");
  assert.match(migration, /text:hero-title-v2/);
  assert.match(migration, /Перевалка зерна через порт Чорноморськ/);
  assert.match(migration, /text:news-v2-5/);
  assert.match(migration, /Збільшення швидкості завантаження суден/);
});

test("shows compact consent controls instead of blocking the privacy policy", async () => {
  const [gate, styles] = await Promise.all([
    source("app/components/ConsentGate.tsx"),
    source("app/components/ConsentGate.module.css"),
  ]);

  assert.match(gate, /usePathname/);
  assert.match(gate, /pathname === "\/privacy"/);
  assert.match(gate, /if \(isPrivacyPage\)[\s\S]*styles\.policyBar/);
  assert.match(gate, /Підтвердити згоду/);
  assert.match(gate, /Лише необхідне/);
  assert.match(styles, /\.policyBar \{/);
});

test("gates the first visit on the server and keeps the quote form free of the old math challenge", async () => {
  const [layout, humanGate, humanRoute, humanServer, quoteForm, quoteRoute] = await Promise.all([
    source("app/layout.tsx"),
    source("app/components/HumanGate.tsx"),
    source("app/api/human-check/route.ts"),
    source("app/server/human-check.ts"),
    source("app/quote/QuoteForm.tsx"),
    source("app/api/quote-request/route.ts"),
  ]);

  assert.match(layout, /<HumanGate \/>/);
  assert.match(humanGate, /Я не робот/);
  assert.match(humanGate, /fetch\("\/api\/human-check"/);
  assert.match(humanGate, /novex:human-verified/);
  assert.match(humanRoute, /Set-Cookie/);
  assert.match(humanServer, /human_check_sessions/);
  assert.match(humanServer, /HttpOnly; Secure; SameSite=Lax/);
  assert.doesNotMatch(quoteForm, /Антибот-приклад|grecaptcha|challengeAnswer/);
  assert.doesNotMatch(quoteRoute, /verifyFallbackChallenge|verifyRecaptcha/);
  assert.match(quoteRoute, /hasHumanSession/);
  assert.match(quoteRoute, /consumeRateLimit/);
});

test("supports separate quote and application flows with optional vessels and EDRPOU", async () => {
  const [page, quotePage, requestPage, quotePageClient, quoteForm, quoteRoute] = await Promise.all([
    source("app/page.tsx"),
    source("app/quote/page.tsx"),
    source("app/request/page.tsx"),
    source("app/quote/QuotePageClient.tsx"),
    source("app/quote/QuoteForm.tsx"),
    source("app/api/quote-request/route.ts"),
  ]);

  assert.match(page, /className="application-cta section"/);
  assert.match(page, /href="\/request">\{english \? "Submit an application" : "Надіслати заявку"\}/);
  assert.match(quotePage, /<QuotePageClient mode="quote" \/>/);
  assert.match(requestPage, /<QuotePageClient mode="application" \/>/);
  assert.match(quotePageClient, /<QuoteForm mode=\{mode\} \/>/);
  assert.match(quotePageClient, /Отримати розрахунок/);
  assert.match(quotePageClient, /Залишити заявку/);
  assert.match(quoteForm, /useState<string\[\]>\(\[\]\)/);
  assert.match(quoteForm, /Судна — необов’язково/);
  assert.match(quoteForm, /Ви можете надіслати заявку без нього/);
  assert.match(quoteForm, /name="companyEdrpou"/);
  assert.doesNotMatch(quoteForm, /IBAN|name="companyAccount"/);
  assert.match(quoteRoute, /payload\.vessels\.length > 5/);
  assert.doesNotMatch(quoteRoute, /payload\.vessels\.length < 1/);
  assert.match(quoteRoute, /\^\\d\{8\}\$/);
  assert.match(quoteRoute, /idPrefix = requestType === "application" \? "AP" : "QR"/);
  assert.match(quoteRoute, /"Код ЄДРПОУ"/);
  assert.match(quoteRoute, /company_edrpou/);
  assert.match(quoteRoute, /company_account, company_edrpou/);
});

test("collects and delivers the selected transshipment and delivery logistics", async () => {
  const [quoteForm, quoteRoute, schema, migration, privacy] = await Promise.all([
    source("app/quote/QuoteForm.tsx"),
    source("app/api/quote-request/route.ts"),
    source("db/schema.ts"),
    source("drizzle/0008_quote_request_logistics.sql"),
    source("app/privacy/PrivacyContent.tsx"),
  ]);

  assert.match(quoteForm, /name="transferType" required defaultValue=""/);
  assert.match(quoteForm, /value="direct">\{english \? "Direct" : "Пряма"\}<\/option>/);
  assert.match(quoteForm, /value="storage">\{english \? "Via storage" : "Через склад"\}<\/option>/);
  assert.match(quoteForm, /name="deliveryType" required defaultValue=""/);
  assert.match(quoteForm, /value="auto">\{english \? "Road" : "Авто"\}<\/option>/);
  assert.match(quoteForm, /value="rail">\{english \? "Rail" : "Залізниця"\}<\/option>/);
  assert.match(quoteForm, /value="both">\{english \? "Road and rail" : "Авто та залізниця"\}<\/option>/);
  assert.match(quoteForm, /name="accumulationTons" required type="number" min="0" max="1000000000" step="0\.001"/);
  assert.match(quoteForm, /transferType: data\.get\("transferType"\)/);
  assert.match(quoteForm, /accumulationTons: data\.get\("accumulationTons"\)/);
  assert.match(quoteForm, /deliveryType: data\.get\("deliveryType"\)/);

  assert.match(quoteRoute, /readChoice\(payload\.transferType, "transferType", transferTypeLabels\)/);
  assert.match(quoteRoute, /readAccumulationTons\(payload\.accumulationTons\)/);
  assert.match(quoteRoute, /readChoice\(payload\.deliveryType, "deliveryType", deliveryTypeLabels\)/);
  assert.match(quoteRoute, /"Тип перевалки": transferTypeLabels\[transferType\]/);
  assert.match(quoteRoute, /"Обсяг накопичення, тонн": accumulationTons/);
  assert.match(quoteRoute, /"Тип доставки": deliveryTypeLabels\[deliveryType\]/);
  assert.match(quoteRoute, /transfer_type, accumulation_tons, delivery_type/);

  assert.match(schema, /transferType: text\("transfer_type"\)/);
  assert.match(schema, /accumulationTons: text\("accumulation_tons"\)/);
  assert.match(schema, /deliveryType: text\("delivery_type"\)/);
  assert.match(migration, /ADD COLUMN `transfer_type`/);
  assert.match(migration, /ADD COLUMN `accumulation_tons`/);
  assert.match(migration, /ADD COLUMN `delivery_type`/);
  assert.match(privacy, /тип перевалки, обсяг накопичення, тип доставки/);
});

test("scrolls the sticky desktop navigation immediately and adds breadcrumbs to internal pages", async () => {
  const [header, breadcrumbs, details, news, article, quote, request, privacy] = await Promise.all([
    source("app/components/SiteHeader.tsx"),
    source("app/components/Breadcrumbs.tsx"),
    source("app/details/[slug]/DetailPageClient.tsx"),
    source("app/news/page.tsx"),
    source("app/news/[slug]/page.tsx"),
    source("app/quote/QuotePageClient.tsx"),
    source("app/quote/QuotePageClient.tsx"),
    source("app/privacy/PrivacyContent.tsx"),
  ]);

  assert.match(header, /if \(menuOpen\)[\s\S]*pendingSection\.current = section[\s\S]*return;/);
  assert.match(header, /target\.scrollIntoView\(\{ behavior: "smooth", block: "start" \}\)/);
  assert.match(breadcrumbs, /BreadcrumbList/);
  assert.match(breadcrumbs, /language === "en" \? "Breadcrumbs" : "Навігаційний ланцюжок"/);
  for (const internalPage of [details, news, article, quote, request, privacy]) {
    assert.match(internalPage, /<Breadcrumbs/);
  }
  assert.match(details, /\{ label: tr\(title\) \}/);
});

test("shows expanded, presentation-backed service information", async () => {
  const [details, data] = await Promise.all([
    source("app/details/[slug]/DetailPageClient.tsx"),
    source("app/details/[slug]/detail-data.ts"),
  ]);

  assert.match(details, /metric\.note/);
  assert.match(details, /Як організована послуга/);
  assert.match(data, /Автомобільна ділянка приймає до 200 машин на добу/);
  assert.match(data, /понад 10 одиниць власної техніки/);
  assert.match(data, /бетонні підлогові та металеві склади/);
  assert.match(data, /власний маневровий локомотив/);
  assert.match(data, /Лабораторія проводить необхідні аналізи/);
  assert.doesNotMatch(data, /митн|власний автопарк|річн.*потужн/i);
});

test("uses topic images and automatic news timestamps without the removed equipment strip", async () => {
  const [serviceContent, page, data, admin, details] = await Promise.all([
    source("app/service-content.ts"),
    source("app/page.tsx"),
    source("app/site-data.ts"),
    source("app/admin/page.tsx"),
    source("app/details/[slug]/DetailPageClient.tsx"),
  ]);

  assert.match(serviceContent, /auto-logistics-truck-unsplash\.jpg/);
  assert.match(page, /SERVICE_CONTENT\.map/);
  assert.match(data, /NEWS_FALLBACK_IMAGES/);
  assert.match(data, /resolveNewsImageUrls/);
  assert.match(admin, /changedNewsIds/);
  assert.match(admin, /new Date\(\)\.toISOString\(\)/);
  assert.doesNotMatch(details, /Наша техніка|serviceGallery|addEventListener\("wheel"/);
});

test("opens logistics gallery photos in an accessible fullscreen viewer", async () => {
  const [page, styles] = await Promise.all([
    source("app/page.tsx"),
    source("app/extras.css"),
  ]);

  assert.match(page, /const \[selectedGalleryPhoto, setSelectedGalleryPhoto\] = useState<GalleryPhoto \| null>\(null\)/);
  assert.match(page, /className=\{`image-wrap gallery-photo-trigger/);
  assert.match(page, /galleryPhotos\.map\([\s\S]*onPreview=\{[\s\S]*setSelectedGalleryPhoto\(\{ src, alt \}\)/);
  assert.match(page, /className="gallery-lightbox"[\s\S]*role="dialog"[\s\S]*aria-modal="true"/);
  assert.match(page, /className="gallery-lightbox-image"/);
  assert.match(page, /className="gallery-lightbox-close"[\s\S]*setSelectedGalleryPhoto\(null\)/);
  assert.match(page, /event\.key === "Escape"[\s\S]*setSelectedGalleryPhoto\(null\)/);
  assert.match(page, /event\.target === event\.currentTarget[\s\S]*setSelectedGalleryPhoto\(null\)/);
  assert.match(styles, /\.gallery-lightbox \{[\s\S]*position: fixed;[\s\S]*inset: 0;[\s\S]*z-index:/);
  assert.match(styles, /\.gallery-lightbox-image \{[\s\S]*width: 100%;[\s\S]*height: 100%;[\s\S]*min-height: 0;[\s\S]*max-height: calc\(100dvh[\s\S]*object-fit: contain;/);
  assert.doesNotMatch(styles, /\.gallery-lightbox-image \{[^}]*object-fit: cover;/);
});

test("uses one shared public footer with navigation and privacy access", async () => {
  const [layout, header, footer, navigation, footerStyles, page, details] = await Promise.all([
    source("app/layout.tsx"),
    source("app/components/SiteHeader.tsx"),
    source("app/components/SiteFooter.tsx"),
    source("app/components/site-navigation.ts"),
    source("app/components/SiteFooter.module.css"),
    source("app/page.tsx"),
    source("app/details/[slug]/DetailPageClient.tsx"),
  ]);

  assert.match(layout, /import SiteFooter/);
  assert.match(layout, /<SiteFooter \/>/);
  assert.match(header, /navigation\.map/);
  assert.match(footer, /navigation\.map/);
  assert.match(footer, /href="\/" aria-label=\{copy\.logoLabel\}/);
  assert.match(footer, /href="\/privacy">\{copy\.privacy\}/);
  assert.match(footer, /HIDDEN_FOOTER_ROUTES = \["\/admin", "\/portal"\]/);
  assert.match(footer, /target\.scrollIntoView\(\{ behavior: "smooth", block: "start" \}\)/);
  for (const label of ["Про компанію", "Послуги", "Інфраструктура", "Новини", "Напрямки", "Контакти"]) {
    assert.match(navigation, new RegExp(`label: "${label}"`));
  }
  assert.match(footerStyles, /\.siteFooter \.navigation a \{[\s\S]*width: auto;[\s\S]*height: auto;/);
  assert.doesNotMatch(page, /<footer>/);
  assert.doesNotMatch(details, /className=\{styles\.footer\}/);
});

test("edits the six real services instead of the removed detail gallery", async () => {
  const [admin, serviceContent, contentRoute] = await Promise.all([
    source("app/admin/page.tsx"),
    source("app/service-content.ts"),
    source("app/api/content/route.ts"),
  ]);

  assert.equal([...serviceContent.matchAll(/id: "service-[1-6]"/g)].length, 6);
  for (const title of [
    "Комплексна перевалка зерна",
    "Навантаження суден",
    "Автомобільна логістика",
    "Залізнична логістика",
    "Безпечне зберігання",
    "Лабораторний контроль",
  ]) {
    assert.match(serviceContent, new RegExp(`fallbackTitle: "${title}"`));
  }
  assert.match(admin, /serviceDraftsFromContent/);
  assert.match(admin, /className=\{styles\.splitEditor\}/);
  assert.match(admin, /className=\{styles\.itemList\} aria-label="Список послуг"/);
  assert.match(admin, /className=\{styles\.editorPane\}/);
  assert.match(admin, /Фотографія послуги/);
  assert.match(admin, /saveServices/);
  assert.doesNotMatch(admin, /SERVICE_GALLERIES_DATA_KEY|addGalleryItem|removeGalleryItem|moveGalleryItem|saveServiceGalleries/);
  assert.doesNotMatch(contentRoute, /service-galleries:data-v1/);
  assert.match(contentRoute, /SERVICE_CONTENT\.flatMap/);
  for (const key of [
    "service-title-v3-0", "service-text-v3-0", "service-img-v2-0",
    "service-title-v3-5", "service-text-v3-5", "service-img-v2-5",
    "service-img-v3-2",
  ]) {
    assert.match(serviceContent, new RegExp(key));
  }
});

test("keeps destinations on the home page and links adjacent news articles", async () => {
  const [navigation, partnersRedirect, map, mapStyles, newsArticle, newsStyles, extras] = await Promise.all([
    source("app/components/site-navigation.ts"),
    source("app/partners/page.tsx"),
    source("app/components/WorldCargoMap.tsx"),
    source("app/components/WorldCargoMap.module.css"),
    source("app/news/[slug]/page.tsx"),
    source("app/news/[slug]/news-article.module.css"),
    source("app/extras.css"),
  ]);

  assert.match(navigation, /section: "destinations", label: "Напрямки"/);
  assert.doesNotMatch(navigation, /label: "Партнери"/);
  assert.match(partnersRedirect, /redirect\("\/\?go=destinations"\)/);
  assert.match(map, /Карта міжнародних напрямків/);
  assert.match(newsArticle, /Попередня новина/);
  assert.match(newsArticle, /Наступна новина/);
  assert.match(newsArticle, /previousArticle[\s\S]*nextArticle/);
  assert.doesNotMatch(newsStyles, /first-child::first-letter/);
  assert.match(newsStyles, /\.articleHeader \{[\s\S]*position: static;[\s\S]*display: block;/);
  assert.match(newsStyles, /\.articleFooter \{[\s\S]*min-height: 0;[\s\S]*display: block;/);
  assert.match(newsStyles, /\.articleNavigation \{[\s\S]*position: static;[\s\S]*inset: auto;[\s\S]*background: none;/);
  assert.match(extras, /\.home-main > \.section\[id\] \{ scroll-margin-top: 92px; \}/);
  assert.match(mapStyles, /font-size: 7px;/);
});

test("warms internal routes and avoids re-running the human check on every page", async () => {
  const [page, humanGate] = await Promise.all([
    source("app/page.tsx"),
    source("app/components/HumanGate.tsx"),
  ]);

  assert.match(page, /router\.prefetch/);
  assert.match(page, /\.\.\.SERVICE_CONTENT\.map\(\(service\) => `\/details\/\$\{service\.id\}`\)/);
  assert.doesNotMatch(page, /services\.map/);
  assert.match(page, /loading=\{priority \? "eager" : "lazy"\}/);
  assert.match(humanGate, /readActiveHumanCheck/);
  assert.match(humanGate, /setOpen\(false\)/);
});

test("keeps the admin top bar inside the workspace instead of under the sidebar", async () => {
  const adminStyles = await source("app/admin/admin.module.css");
  assert.match(adminStyles, /\.topbar \{[\s\S]*position: sticky;[\s\S]*inset: auto;[\s\S]*width: 100%;/);
  assert.match(adminStyles, /\.topbar > div:nth-child\(2\) \{ min-width: 0; flex: 1; \}/);
});

test("round-trips the operational homepage cards through the admin using the public content IDs", async () => {
  const [admin, contentRoute] = await Promise.all([
    source("app/admin/page.tsx"),
    source("app/api/content/route.ts"),
  ]);

  const draftType = admin.match(/type MainContentDraft = \{([\s\S]*?)\n\};/)?.[1] || "";
  for (const collection of ["facts", "advantages", "processSteps", "principles"]) {
    assert.match(draftType, new RegExp(`\\b${collection}:`), `${collection} must be part of MainContentDraft`);
    assert.match(admin, new RegExp(`mainDraft\\.${collection}\\.map\\(`), `${collection} must have visible admin inputs`);
  }

  const loadBlock = admin.match(/function mainDraftFromContent\([\s\S]*?\n\}/)?.[0] || "";
  const saveBlock = admin.match(/const saveMainContent = async \(\) => \{([\s\S]*?)\n  \};/)?.[0] || "";
  const contentIdPrefixes = [
    "fact-v2",
    "fact-sub-v2",
    "adv-v2",
    "adv-sub-v2",
    "step-v2",
    "principle-title-v1",
    "principle-text-v1",
  ];

  for (const prefix of contentIdPrefixes) {
    const contentKey = new RegExp(`text:${prefix}-\\$\\{[^}]+\\}`);
    assert.match(loadBlock, contentKey, `${prefix} must load the value shown on the public homepage`);
    assert.match(saveBlock, contentKey, `${prefix} must save back to the value shown on the public homepage`);
    assert.match(contentRoute, contentKey, `${prefix} must be accepted by the content API`);
  }
  assert.match(contentRoute, /Array\.from\(\{ length: 4 \}[\s\S]*text:fact-v2-/);
  assert.match(contentRoute, /Array\.from\(\{ length: 6 \}[\s\S]*text:adv-v2-[\s\S]*text:step-v2-/);
  assert.match(contentRoute, /Array\.from\(\{ length: 5 \}[\s\S]*text:principle-title-v1-/);
});

test("adds every published custom page to both shared public navigation surfaces", async () => {
  const [layout, provider, header, footer, admin] = await Promise.all([
    source("app/layout.tsx"),
    source("app/components/PublishedPagesProvider.tsx"),
    source("app/components/SiteHeader.tsx"),
    source("app/components/SiteFooter.tsx"),
    source("app/admin/page.tsx"),
  ]);

  assert.match(layout, /<LanguageProvider>[\s\S]*<PublishedPagesProvider>[\s\S]*<SiteFooter \/>[\s\S]*<\/PublishedPagesProvider>[\s\S]*<\/LanguageProvider>/);
  assert.match(provider, /fetch\("\/api\/pages"/);
  assert.match(provider, /cache: "no-store"/);
  assert.match(provider, /parseCustomPagesPayload/);
  assert.match(provider, /\.filter\(\(page\) => page\.published/);
  assert.match(provider, /export function usePublishedPages/);
  assert.match(provider, /window\.addEventListener\("storage", refreshOnStorage\)/);
  assert.match(admin, /announcePublishedPagesChanged/);
  assert.ok([...admin.matchAll(/announcePublishedPagesChanged\(\)/g)].length >= 2, "page saves and deletions must refresh shared navigation");

  for (const navigationSurface of [header, footer]) {
    assert.match(navigationSurface, /usePublishedPages\(\)/);
    assert.match(navigationSurface, /publishedPages\.map\(\(page\) =>/);
    assert.match(navigationSurface, /href=\{`\/\?go=page-\$\{page\.slug\}`\}/);
    assert.match(navigationSurface, /openSection\(event, `page-\$\{page\.slug\}`\)/);
    assert.match(navigationSurface, /translateContent\(page\.title, locale\)/);
  }
});

test("renders admin-created pages as full-screen sections inside the homepage instead of separate routes or news cards", async () => {
  const [home, extras, admin] = await Promise.all([
    source("app/page.tsx"),
    source("app/extras.css"),
    source("app/admin/page.tsx"),
  ]);

  assert.doesNotMatch(home, /className="custom-pages section"/);
  assert.doesNotMatch(home, /className="custom-page-grid"/);
  assert.match(home, /function CustomPageSection/);
  assert.match(home, /className="custom-page-section" id=\{`page-\$\{page\.slug\}`\}/);
  assert.match(home, /publishedPages\.map\(\(page\) => <CustomPageSection/);
  assert.match(home, /publishedPages\.map\(\(page\) => `page-\$\{page\.slug\}`\)/);
  assert.match(extras, /\.custom-page-section \{[\s\S]*min-height: 100svh/);
  assert.match(extras, /\.custom-page-section-copy h2 \{[\s\S]*font-size: clamp\(58px, 8\.2vw, 112px\)/);
  assert.match(admin, /Повноекранні блоки головної сторінки/);
  assert.match(admin, /плавно прокручує сайт до нього/);
});

test("keeps the homepage hero free of the removed video button", async () => {
  const page = await source("app/page.tsx");
  assert.doesNotMatch(page, /setVideoEditor|videoEditor/);
  assert.doesNotMatch(page, /video-link|Дивитися, як ми працюємо|Встановити відео YouTube/);
});

test("uses a clickable full-screen blurred mobile menu", async () => {
  const [header, styles] = await Promise.all([
    source("app/components/SiteHeader.tsx"),
    source("app/components/SiteHeader.module.css"),
  ]);
  assert.match(styles, /\.navigation \{[\s\S]*inset: 68px 0 0;[\s\S]*background: transparent;[\s\S]*pointer-events: none;/);
  assert.match(styles, /\.navigationOpen \{[\s\S]*pointer-events: auto;/);
  assert.match(styles, /\.menuBackdrop \{[\s\S]*z-index: 99;[\s\S]*blur\(18px\)/);
  assert.match(styles, /\.siteHeader \{[\s\S]*z-index: 100;/);
  assert.match(header, /document\.body\.style\.overflow = "hidden"/);
  assert.match(header, /document\.body\.classList\.add\("mobile-menu-open"\)/);
  assert.match(header, /pendingSection\.current = section/);
  assert.match(styles, /body\.mobile-menu-open[\s\S]*filter: blur\(10px\)/);
});

test("uses a raster shipping map and a concise list of key maritime destinations", async () => {
  const [map, mapStyles, data] = await Promise.all([
    source("app/components/WorldCargoMap.tsx"),
    source("app/components/WorldCargoMap.module.css"),
    source("app/site-data.ts"),
  ]);

  assert.match(map, /world-shipping-routes-v3\.webp/);
  assert.match(map, /loading="lazy"/);
  assert.doesNotMatch(map, /<svg|routePath|countryPositions/);
  assert.match(mapStyles, /\.mapFrame img \{/);
  assert.match(data, /code: "CA"/);
  assert.match(data, /code: "US"/);
  assert.match(data, /code: "UA"/);
  assert.match(data, /code: "FR"/);
  assert.match(data, /code: "RO"/);
  assert.match(data, /code: "IN"/);
  assert.match(data, /code: "ZA"/);
  assert.match(data, /code: "BR"/);
  assert.doesNotMatch(data, /code: "ID"/);
  assert.match(map, /mapLabelPositions/);
  assert.match(map, /className=\{styles\.mapMarker\}/);
});

test("applies invisible server-side hardening to admin, uploads, media, and browser responses", async () => {
  const [worker, auth, content, pages, upload, media, migration] = await Promise.all([
    source("worker/index.ts"),
    source("app/server/admin-auth.ts"),
    source("app/api/content/route.ts"),
    source("app/api/pages/route.ts"),
    source("app/api/upload/route.ts"),
    source("app/api/media/[...path]/route.ts"),
    source("drizzle/0006_admin_security.sql"),
  ]);

  assert.match(worker, /Content-Security-Policy/);
  assert.match(worker, /X-Content-Type-Options/);
  assert.match(worker, /Strict-Transport-Security/);
  assert.match(auth, /fixedTimeEqual/);
  assert.match(auth, /sec-fetch-site/);
  assert.match(auth, /ATTEMPT_LIMIT = 8/);
  assert.match(auth, /admin_auth_limits/);
  assert.match(auth, /RETURNING window_started_at, failure_count/);
  assert.match(content, /hasCredential \? await requireAdminRequest/);
  assert.match(pages, /hasCredential \? await requireAdminRequest/);
  assert.match(content, /includeDrafts \? row\.value : publicValue/);
  assert.match(content, /published === true/);
  assert.match(upload, /detectedImageType/);
  assert.match(upload, /crypto\.randomUUID/);
  assert.doesNotMatch(upload, /image\/avif/);
  assert.match(media, /segments\[0\] !== "site-images"/);
  assert.match(media, /Cross-Origin-Resource-Policy/);
  assert.match(migration, /admin_auth_limits/);
});

test("publishes standard and client-requested crawler instruction files", async () => {
  const [robots, robot] = await Promise.all([
    source("public/robots.txt"),
    source("public/robot.txt"),
  ]);

  assert.equal(robot, robots);
  assert.match(robots, /^# Novex Terminal$/m);
  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Allow: \/$/m);
  assert.match(robots, /^Disallow: \/admin$/m);
  assert.match(robots, /^Disallow: \/api\/$/m);
  assert.match(robots, /^Disallow: \/portal$/m);
  assert.match(robots, /^Disallow: \/request$/m);
});

test("publishes a domain-aware sitemap with public Novex Terminal pages only", async () => {
  const sitemap = await source("app/sitemap.xml/route.ts");

  assert.match(sitemap, /new URL\(request\.url\)\.origin/);
  assert.match(sitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(sitemap, /"Content-Type": "application\/xml; charset=utf-8"/);
  assert.match(sitemap, /path: "\/"/);
  assert.match(sitemap, /path: "\/details\/about"/);
  assert.match(sitemap, /path: "\/details\/service-6"/);
  assert.match(sitemap, /path: "\/news\/kompleksna-perevalka-zerna"/);
  assert.match(sitemap, /path: "\/news\/pryntsypy-roboty-novex-terminal"/);
  assert.match(sitemap, /path: "\/privacy"/);
  assert.doesNotMatch(sitemap, /path: "\/admin/);
  assert.doesNotMatch(sitemap, /path: "\/api/);
  assert.doesNotMatch(sitemap, /path: "\/portal/);
});
