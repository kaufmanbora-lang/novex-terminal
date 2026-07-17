import type { Metadata } from "next";
import PrivacyContent from "./PrivacyContent";

export const metadata: Metadata = {
  title: "Політика приватності — Novex Terminal",
  description: "Інформація про обробку даних і локальне сховище на сайті Novex Terminal.",
};

export default function PrivacyPage() {
  return <PrivacyContent />;
}
