import type { Metadata } from "next";
import PhotoCreditsContent from "./PhotoCreditsContent";

export const metadata: Metadata = {
  title: "Джерела фотографій — Novex Terminal",
  description: "Автори та ліцензії фотографій, використаних на сайті Novex Terminal.",
};

export default function PhotoCreditsPage() {
  return <PhotoCreditsContent />;
}
