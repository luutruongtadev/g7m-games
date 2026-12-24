import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { TrangTV } from "@/tv/trang-tv";
import "@/tv/tv.css";

export const metadata: Metadata = { title: "Trải Chiếu trên TV" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0B5D45" };

/** /tv/2703 là bàn chung của chiếu 2703, mở trên TV hay laptop. /tv không thì hỏi mã. */
export default async function Page({ params }: { params: Promise<{ ma?: string[] }> }) {
  const [ma, thua] = (await params).ma ?? [];
  if (thua || (ma && !/^\d{4}$/.test(ma))) notFound();
  return <TrangTV key={ma ?? ""} ma={ma ?? null} />;
}
