import DetailPageClient from "./DetailPageClient";
import { detailSlugs } from "./detail-data";

export const dynamicParams = true;

export function generateStaticParams() {
  return detailSlugs.map((slug) => ({ slug }));
}

export default async function DetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <DetailPageClient key={slug} slug={slug} />;
}
