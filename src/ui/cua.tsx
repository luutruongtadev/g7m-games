"use client";
import { usePhong } from "@/client/phong-ctx";
import type { Cua } from "@/game/kieu";
import { Bang } from "./bits";

export const TEN_CUA: Record<Cua, string> = { ma: "Có mã là vào được", moi: "Ai cũng vào được", khoa: "Đang khoá, không ai vào thêm" };
const CHON: { cua: Cua; ten: string; giai: string }[] = [
  { cua: "ma", ten: "Người có mã", giai: "Quét mã, bấm link, hoặc đang ở cùng Wi-Fi" },
  { cua: "moi", ten: "Ai cũng được", giai: "Hiện ở mục Chọn chiếu cho mọi người mở app thấy, kể cả người lạ" },
  { cua: "khoa", ten: "Không ai nữa", giai: "Khoá cửa, đủ người rồi" },
];
export function HinhCua({ cua }: { cua: Cua }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {cua === "khoa" ? <><rect x="4.500" y="10.500" width="15" height="10.500" rx="2.500" fill="currentColor" /><path d="M8 10.500V7.500C8 5 9.700 3.300 12 3.300C14.300 3.300 16 5 16 7.500V10.500" fill="none" stroke="currentColor" strokeWidth="2.600" /></>
        : cua === "moi" ? <><path d="M4 21V4.500C4 3.700 4.700 3 5.500 3H18.500C19.300 3 20 3.700 20 4.500V21" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" /><path d="M7 5.500L14 8V22.500L7 20Z" fill="currentColor" /></>
        : <><rect x="5" y="3" width="14" height="18.500" rx="1.800" fill="currentColor" /><circle cx="15.300" cy="12.500" r="1.700" fill="var(--nen-cua, #fff)" /></>}
    </svg>
  );
}

/** Chủ chiếu chọn ai được vào. */
export function CuaChieu() {
  const { x, gui, setBang, dangGui } = usePhong();
  return (
    <Bang ten="Ai được vào chiếu?">
      <div className="chon-cua" role="radiogroup" aria-label="Ai được vào chiếu?">
        {CHON.map((c) => <button key={c.cua} type="button" role="radio" aria-checked={x.cua === c.cua} disabled={dangGui} onClick={() => { if (x.cua === c.cua) return setBang(null); void gui({ t: "cua", cua: c.cua }).then((duoc) => { if (duoc) setBang(null); }); }}><HinhCua cua={c.cua} /><span><b>{c.ten}</b><small>{c.giai}</small></span></button>)}
      </div>
    </Bang>
  );
}
