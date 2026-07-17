export type CustomPage = {
  id: string;
  slug: string;
  title: string;
  category: string;
  intro: string;
  body: string;
  imageUrl: string;
  gradientFrom: string;
  gradientTo: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

const transliteration: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y",
  к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f",
  х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  і: "i", ї: "yi", є: "ye", ґ: "g",
};

export function slugifyPageTitle(value: string) {
  const transliterated = value.toLowerCase().split("").map((character) => transliteration[character] ?? character).join("");
  return transliterated
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function createPageDraft(): CustomPage {
  const now = new Date().toISOString();
  return {
    id: `page-${Date.now().toString(36)}`,
    slug: "",
    title: "",
    category: "Матеріали",
    intro: "",
    body: "",
    imageUrl: "",
    gradientFrom: "#0b6fae",
    gradientTo: "#65c9f1",
    published: true,
    createdAt: now,
    updatedAt: now,
  };
}

export function parseCustomPagesPayload(value: unknown): CustomPage[] {
  if (!value || typeof value !== "object" || !("pages" in value) || !Array.isArray(value.pages)) return [];
  return value.pages.filter((page): page is CustomPage => {
    if (!page || typeof page !== "object") return false;
    const candidate = page as Partial<CustomPage>;
    return typeof candidate.id === "string" && typeof candidate.slug === "string" && typeof candidate.title === "string";
  });
}
