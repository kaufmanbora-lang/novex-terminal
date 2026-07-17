import type { Metadata } from "next";
import QuotePageClient from "../quote/QuotePageClient";

export const metadata: Metadata = {
  title: "Залишити заявку — Novex Terminal",
  description: "Заявка на послуги Novex Terminal із параметрами перевалки, накопичення, доставки та, за наявності, суден.",
};

export default function RequestPage() {
  return <QuotePageClient mode="application" />;
}
