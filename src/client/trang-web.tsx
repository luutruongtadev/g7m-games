"use client";
import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";
import type { Tro } from "@/game/kieu";
import { TRO } from "@/ui/tro";
import { UngDung, type Trang } from "./ung-dung";

/** /vao/2703 là link gửi cho cả nhà, nên giữ thật ngắn. */
export function duong(t: Trang): string {
  if (t.t === "nha") return "/";
  if (t.t === "san") return "/chieu";
  if (t.t === "chieu") return `/chieu/${t.ma}`;
  if (t.t === "li-xi") return t.ma ? `/li-xi/${t.ma}` : "/li-xi";
  const x = t.may ? "may" : t.sua ? "sua" : t.ma !== undefined ? t.ma || "ma" : t.tro;
  return x ? `/vao/${x}` : "/vao";
}
export function docDuong(d: string): Trang | null {
  const [, a = "", b = "", c] = d.split("/");
  if (c) return null;
  if (!a) return { t: "nha" };
  if (a === "chieu" && !b) return { t: "san" };
  if (a === "chieu") return /^\d{4}$/.test(b) || b === "may" ? { t: "chieu", ma: b } : null;
  if (a === "li-xi") return !b ? { t: "li-xi" } : /^[a-z0-9]{10}$/.test(b) ? { t: "li-xi", ma: b } : null;
  if (a !== "vao") return null;
  if (!b) return { t: "vao" };
  if (b === "may") return { t: "vao", may: true };
  if (b === "sua") return { t: "vao", sua: true };
  if (b === "ma") return { t: "vao", ma: "" };
  if (/^\d{4}$/.test(b)) return { t: "vao", ma: b };
  return TRO.some((x) => x.id === b) ? { t: "vao", tro: b as Tro } : null;
}

/** Nằm ở layout nên giữ nguyên trạng thái khi đổi đường dẫn. */
export function TrangWeb() {
  const r = useRouter(), d = usePathname();
  const trang = docDuong(d) ?? { t: "nha" as const };
  // Chỉ đi từ Nhà mới thêm vào lịch sử, để nút quay lại của máy luôn về Nhà.
  const tuNha = trang.t === "nha";
  const di = useCallback((t: Trang) => { if (tuNha) r.push(duong(t)); else r.replace(duong(t)); }, [r, tuNha]);
  return <UngDung trang={trang} di={di} />;
}
