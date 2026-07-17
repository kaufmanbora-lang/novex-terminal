import type { Metadata } from "next";
import QuotePageClient from "./QuotePageClient";

export const metadata: Metadata = {
  title: "Отримати розрахунок — Novex Terminal",
  description: "Заявка на розрахунок перевалки зернових вантажів із параметрами перевалки, накопичення та доставки.",
};

export default function QuotePage() {
  return <QuotePageClient mode="quote" />;
}
