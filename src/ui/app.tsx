"use client";
import { useRouter } from "next/navigation";
import type { Man } from "@/data/mau";
import { MAN_HINH } from "@/screens";
import { DiProvider } from "./bits";

export function App({ man }: { man: Man }) {
  const r = useRouter();
  const M = MAN_HINH[man];
  return <main className="app"><DiProvider value={(m) => r.push(m === "nha" ? "/" : `/${m}`)}><M /></DiProvider></main>;
}
