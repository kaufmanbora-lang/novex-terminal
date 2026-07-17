import type { Metadata } from "next";
import "./globals.css";
import "./extras.css";
import ConsentGate from "./components/ConsentGate";
import HumanGate from "./components/HumanGate";
import SiteFooter from "./components/SiteFooter";
import LanguageProvider from "./components/LanguageProvider";
import PublishedPagesProvider from "./components/PublishedPagesProvider";

export const metadata: Metadata = {
  title: "Novex Terminal — оператор зернової логістики",
  description: "Приймання, зберігання та перевалка зернових вантажів через морський торговельний порт «Чорноморськ».",
  openGraph: {
    title: "Novex Terminal — оператор зернової логістики",
    description: "Повний логістичний цикл: від приймання вантажу до навантаження на морське судно.",
    images: ["/olk/hero-real.jpg"],
  },
  twitter: { card: "summary_large_image", images: ["/olk/hero-real.jpg"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uk">
      <body>
        <LanguageProvider>
          <PublishedPagesProvider>
            {children}
            <SiteFooter />
            <HumanGate />
            <ConsentGate />
          </PublishedPagesProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
