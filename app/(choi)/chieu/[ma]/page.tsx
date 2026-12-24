import { notFound } from "next/navigation";
export default async function Page({ params }: { params: Promise<{ ma: string }> }) {
  if (!/^(\d{4}|may)$/.test((await params).ma)) notFound();
  return null;
}
