import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@/ui/chu.css";
import "@/ui/ui.css";
import "@/ui/duyet.css";

export const metadata: Metadata = { title: "Trải Chiếu", description: "Tiến lên, xì dách, lô tô, bầu cua và lì xì cho cả nhà chơi Tết." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#FFC61A" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="vi"><body>{children}</body></html>;
}
