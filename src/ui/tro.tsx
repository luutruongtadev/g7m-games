"use client";
import { LaBai, la, HatDua } from "@/art/do";
import { ToUp } from "@/art/linhvat";
import type { Tro } from "@/game/kieu";

/* Năm trò, vẽ bằng chính món đồ của trò đó. Dùng ở Nhà và Phòng chờ. */
export const TRO: { id: Tro; ten: string; ghi: string }[] = [
  { id: "tien-len", ten: "Tiến lên", ghi: "2 đến 4 người" },
  { id: "cat-te", ten: "Cát tê", ghi: "2 đến 6 người" },
  { id: "bau-cua", ten: "Bầu cua", ghi: "Cả nhà" },
  { id: "lo-to", ten: "Lô tô", ghi: "Cả nhà" },
  { id: "xi-dach", ten: "Xì dách", ghi: "2 đến 8 người" },
];

export function VeNho() {
  const s = [[4, 0, 26, 0, 47], [0, 17, 0, 33, 0], [8, 0, 29, 0, 52]];
  return <span className="ve-nho">{s.flat().map((n, i) => <i key={i} className={n ? "" : "trong"}>{n || ""}{(n === 26 || n === 17 || n === 52) && <HatDua />}</i>)}</span>;
}

export function DoTro({ tro }: { tro: Tro }) {
  if (tro === "tien-len") return <span className="xoe">{["10b", "Jh", "Qc", "Kr", "2h"].map((x) => <LaBai key={x} la={la(x)} />)}</span>;
  if (tro === "cat-te") return <span className="tung"><LaBai up /><LaBai up /><LaBai la={la("Ac")} /></span>;
  if (tro === "xi-dach") return <span className="doi"><LaBai la={la("Kb")} /><LaBai la={la("Ah")} /></span>;
  if (tro === "lo-to") return <VeNho />;
  return <ToUp mo={false} hot={["cua", "ga", "bau"]} className="to-nho" />;
}
