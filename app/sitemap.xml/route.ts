export const dynamic = "force-dynamic";

type SitemapEntry = {
  path: string;
  changeFrequency: "weekly" | "monthly" | "yearly";
  priority: string;
};

const PUBLIC_ROUTES: readonly SitemapEntry[] = [
  { path: "/", changeFrequency: "weekly", priority: "1.0" },
  { path: "/news", changeFrequency: "weekly", priority: "0.8" },
  { path: "/details/about", changeFrequency: "monthly", priority: "0.8" },
  { path: "/details/service-1", changeFrequency: "monthly", priority: "0.8" },
  { path: "/details/service-2", changeFrequency: "monthly", priority: "0.8" },
  { path: "/details/service-3", changeFrequency: "monthly", priority: "0.8" },
  { path: "/details/service-4", changeFrequency: "monthly", priority: "0.8" },
  { path: "/details/service-5", changeFrequency: "monthly", priority: "0.8" },
  { path: "/details/service-6", changeFrequency: "monthly", priority: "0.8" },
  { path: "/news/kompleksna-perevalka-zerna", changeFrequency: "monthly", priority: "0.7" },
  { path: "/news/mozhlyvosti-navantazhennia-suden", changeFrequency: "monthly", priority: "0.7" },
  { path: "/news/avtomobilne-pryimannia-vantazhiv", changeFrequency: "monthly", priority: "0.7" },
  { path: "/news/zaliznychna-infrastruktura-kompleksu", changeFrequency: "monthly", priority: "0.7" },
  { path: "/news/skladskyi-kompleks-150000-tonn", changeFrequency: "monthly", priority: "0.7" },
  { path: "/news/tsilodobovyi-laboratornyi-kontrol", changeFrequency: "monthly", priority: "0.7" },
  { path: "/news/shcho-vkhodyt-do-kompleksnoi-stavky", changeFrequency: "monthly", priority: "0.7" },
  { path: "/news/pryntsypy-roboty-novex-terminal", changeFrequency: "monthly", priority: "0.7" },
  { path: "/quote", changeFrequency: "monthly", priority: "0.6" },
  { path: "/privacy", changeFrequency: "yearly", priority: "0.3" },
  { path: "/photo-credits", changeFrequency: "yearly", priority: "0.2" },
] as const;

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const urls = PUBLIC_ROUTES.map(
    ({ path, changeFrequency, priority }) => `  <url>
    <loc>${escapeXml(new URL(path, origin).toString())}</loc>
    <changefreq>${changeFrequency}</changefreq>
    <priority>${priority}</priority>
  </url>`,
  ).join("\n");

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(sitemap, {
    headers: {
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
      "Content-Type": "application/xml; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
