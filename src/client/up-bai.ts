"use client";
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { keu, lat } from "./am-thanh";
import { doc, ghi } from "./kenh";
import type { usePhongNeu } from "./phong-ctx";

/** Hai cú chạm cách nhau chừng này mili giây, chừng này pixel thì tính là bấm đúp. Giữ lâu hay kéo đi thì không phải chạm. */
const NHIP = 340, GAN = 34, LAU = 280, XE = 12;
/** Hai cú trúng hai lá khác nhau thì phải sát hơn nữa, kẻo chọn nhanh hai lá kề nhau lại thành úp bài. */
const GAN_LA = 14;
/** Bấm đúp mấy chỗ này là đang bấm nút hay coi bảng, không phải úp bài. */
const TRU = "button:not([data-la]), a, input, .phu-kin, .bang-nen, .khay-nen, .am, .guc";
const DA_CHI = "tc:chi-up";

type Cham = { x: number; y: number; luc: number; /** Lá bài nằm dưới ngón tay. */ la: string | null };
const KHONG: Cham = { x: 0, y: 0, luc: 0, la: null };
const laO = (e: { target: EventTarget }) => (e.target as Element).closest<HTMLElement>("[data-la]");

/** Bấm đúp vào màn hình để úp hay mở bài mình, chung cho mọi trò bài. Gắn vào khung `.man`. */
export function useUpBai(p: ReturnType<typeof usePhongNeu>) {
  const co = !!p?.coBai && p.nhin === "ban" && !p.x.dong, up = !!p?.up, latBai = p?.latBai, nhacNho = p?.nhacNho;
  const xuong = useRef({ x: 0, y: 0, luc: 0, up: false }), truoc = useRef<Cham>(KHONG), [vua, setVua] = useState(0);
  // Cú chạm đầu có thể đã chọn một lá. Thành bấm đúp thì trả lá đó lại như cũ, còn cú sau thì bỏ.
  const chonDau = useRef<{ nut: HTMLElement; luc: number } | null>(null), bo = useRef(0);
  useEffect(() => { if (!vua) return; const h = setTimeout(() => setVua(0), 420); return () => clearTimeout(h); }, [vua]);
  // Chỉ một lần trên mỗi máy.
  useEffect(() => { if (!co || doc(DA_CHI)) return; const h = setTimeout(() => { ghi(DA_CHI, 1); nhacNho?.("Bấm đúp vào màn hình để úp bài trên tay, khỏi ai ngó"); }, 4_500); return () => clearTimeout(h); }, [co, nhacNho]);
  if (!co) return { lop: "", khung: {} };
  return {
    lop: `choi-bai ${up ? "dang-up" : ""} ${vua ? "vua-lat" : ""}`,
    khung: {
      onPointerDownCapture: (e: PointerEvent) => { xuong.current = { x: e.clientX, y: e.clientY, luc: e.isPrimary ? e.timeStamp : 0, up }; },
      onPointerUpCapture: (e: PointerEvent) => {
        const d = xuong.current, t = truoc.current, cham = e.isPrimary && d.luc > 0 && e.timeStamp - d.luc < LAU && Math.hypot(e.clientX - d.x, e.clientY - d.y) < XE && !(e.target as Element).closest(TRU);
        if (!cham) { truoc.current = KHONG; return; }
        const la = laO(e)?.dataset.la ?? null, xa = Math.hypot(e.clientX - t.x, e.clientY - t.y);
        if (!t.luc || d.luc - t.luc > NHIP || xa > (la && t.la && la !== t.la ? GAN_LA : GAN)) { truoc.current = { x: e.clientX, y: e.clientY, luc: e.timeStamp, la }; return; }
        truoc.current = KHONG; ghi(DA_CHI, 1);
        const c = chonDau.current; chonDau.current = null; if (c && e.timeStamp - c.luc < NHIP + LAU) c.nut.click();
        bo.current = e.timeStamp; latBai?.(); setVua(e.timeStamp); keu((c, r, s) => lat(c, r, s));
      },
      // Bài đang úp thì chạm vô lá nào cũng không chọn lá đó. `detail` bằng 0 là bấm bằng phím hay do mình tự gọi ở trên.
      onClickCapture: (e: MouseEvent) => {
        const nut = laO(e); if (!nut) return;
        const tay = e.detail > 0, sauDup = tay && e.timeStamp - bo.current < 500;
        if (tay) bo.current = 0;
        if (sauDup || (tay ? xuong.current.up : up)) { e.stopPropagation(); e.preventDefault(); } else if (tay) chonDau.current = { nut, luc: e.timeStamp };
      },
    },
  };
}
