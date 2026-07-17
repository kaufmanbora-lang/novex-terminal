export const SERVICE_CONTENT = [
  {
    id: "service-1",
    titleId: "service-title-v3-0",
    descriptionId: "service-text-v3-0",
    imageId: "service-img-v2-0",
    fallbackTitle: "Комплексна перевалка зерна",
    fallbackDescription: "Повний комплекс послуг — від моменту прибуття вантажу до його навантаження на морське судно.",
    fallbackImage: "/web/grain-bulk-halifax.jpg",
  },
  {
    id: "service-2",
    titleId: "service-title-v3-1",
    descriptionId: "service-text-v3-1",
    imageId: "service-img-v2-1",
    fallbackTitle: "Навантаження суден",
    fallbackDescription: "8–12 тис. тонн на добу. Робота із суднами класу Coaster–Panamax; осадка біля причалів — від 9 до 15 метрів.",
    fallbackImage: "/web/grain-ship-loading.jpg",
  },
  {
    id: "service-3",
    titleId: "service-title-v3-2",
    descriptionId: "service-text-v3-2",
    imageId: "service-img-v3-2",
    fallbackTitle: "Автомобільна логістика",
    fallbackDescription: "До 200 автомобілів на добу, дві сучасні вагові, великий накопичувальний майданчик і оперативне оформлення документів.",
    fallbackImage: "/web/auto-logistics-truck-unsplash.jpg",
  },
  {
    id: "service-4",
    titleId: "service-title-v3-3",
    descriptionId: "service-text-v3-3",
    imageId: "service-img-v2-3",
    fallbackTitle: "Залізнична логістика",
    fallbackDescription: "До 100 вагонів на добу, власні колії, накопичувальний парк, маневровий локомотив і швидке розвантаження.",
    fallbackImage: "/web/grain-train-cn.jpg",
  },
  {
    id: "service-5",
    titleId: "service-title-v3-4",
    descriptionId: "service-text-v3-4",
    imageId: "service-img-v2-4",
    fallbackTitle: "Безпечне зберігання",
    fallbackDescription: "Складський комплекс на 150 000 тонн розташований за межами території морського порту.",
    fallbackImage: "/web/grain-silos-winter.jpg",
  },
  {
    id: "service-6",
    titleId: "service-title-v3-5",
    descriptionId: "service-text-v3-5",
    imageId: "service-img-v2-5",
    fallbackTitle: "Лабораторний контроль",
    fallbackDescription: "Цілодобові аналізи зернових культур і продуктів їх переробки відповідно до чинних стандартів.",
    fallbackImage: "/company/grain-laboratory.jpg",
  },
] as const;

export type ServiceId = (typeof SERVICE_CONTENT)[number]["id"];

export function serviceContentKey(kind: "text" | "image", id: string) {
  return `${kind}:${id}`;
}
