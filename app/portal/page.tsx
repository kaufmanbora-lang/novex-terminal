import type { Metadata } from "next";
import PortalWorkspace from "./PortalWorkspace";

export const metadata: Metadata = {
  title: "Novex Data Hub — комп’ютерний кабінет",
  description: "Демонстраційний комп’ютерний кабінет Novex Terminal для клієнтів, партій зерна, строків, фінансів і документів.",
};

export default function PortalPage() {
  return <PortalWorkspace />;
}
