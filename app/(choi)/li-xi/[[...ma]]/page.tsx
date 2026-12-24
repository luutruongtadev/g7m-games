import type { Metadata } from "next";
import { notFound } from "next/navigation";
type P = { params: Promise<{ ma?: string[] }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  return (await params).ma ? { title: "Có bao lì xì cho bạn", robots: { index: false }, openGraph: { title: "Có bao lì xì cho bạn", description: "Bấm vào mở bao, coi được bao nhiêu!" } } : { title: "Gửi lì xì" };
}
export default async function Page({ params }: P) {
  const { ma = [] } = await params;
  if (ma.length > 1 || (ma[0] && !/^[a-z0-9]{10}$/.test(ma[0]))) notFound();
  return null;
}
