import type { Metadata } from "next";
import { notFound } from "next/navigation";

const HOP_LE = /^(\d{4}|ma|may|sua|tien-len|cat-te|xi-dach|lo-to|bau-cua)$/;
type P = { params: Promise<{ x?: string[] }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const ma = (await params).x?.[0];
  return ma && /^\d{4}$/.test(ma) ? { title: `Vào chiếu ${ma}`, openGraph: { title: `Vào chiếu ${ma}`, description: "Cả nhà đang chờ, bỏ dép vô chơi!" } } : {};
}
export default async function Page({ params }: P) {
  const { x = [] } = await params;
  if (x.length > 1 || (x[0] && !HOP_LE.test(x[0]))) notFound();
  return null;
}
