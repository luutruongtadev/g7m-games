import { notFound } from "next/navigation";
import { MAN } from "@/data/mau";
import { App } from "@/ui/app";

export const dynamicParams = false;
export const generateStaticParams = () => MAN.filter((m) => m.id !== "nha").map((m) => ({ man: m.id }));

export default async function Page({ params }: { params: Promise<{ man: string }> }) {
  const { man } = await params;
  const m = MAN.find((x) => x.id === man);
  if (!m) notFound();
  return <App man={m.id} />;
}
