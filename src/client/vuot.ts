"use client";
import { useRef, useState, type MouseEvent, type PointerEvent } from "react";

/** Kéo lên quá chừng này pixel rồi nhấc tay là quăng lá bài lên TV. */
const DU = 56;
type Keo = { id: number; x: number; y: number; las: string[]; len: number; khay: HTMLElement; xoay: boolean; di: boolean };

/** Vuốt lá bài lên để đánh, dùng khi bàn đang ở trên TV. Mỗi lá trên tay phải có `data-la`.
    `chon`: chạm lá này thì những lá nào đi cùng. `danh` trả về false là không đánh được, bài tự về chỗ. */
export function useVuot({ mo, chon, danh }: { mo: boolean; chon: (la: string) => string[]; danh: (las: string[]) => Promise<boolean> }) {
  const keo = useRef<Keo | null>(null), chan = useRef(false);
  const [cam, setCam] = useState<string[]>([]), [bay, setBay] = useState<string[]>([]);
  const nem = async (las: string[]) => { if (!las.length) return; setBay(las); if (!(await danh(las))) setBay([]); };
  const tha = (e: PointerEvent, bo: boolean) => {
    const k = keo.current; if (!k || k.id !== e.pointerId) return;
    keo.current = null; setCam([]); k.khay.style.removeProperty("--keo");
    if (k.di) { chan.current = true; setTimeout(() => { chan.current = false; }, 60); if (!bo && k.len > DU) void nem(k.las); }
  };
  return {
    /** Đang được ngón tay kéo, và đang bay lên TV. */
    lop: (la: string) => (bay.includes(la) ? "bay" : cam.includes(la) ? "keo" : ""), nem,
    khay: !mo ? {} : {
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        const la = (e.target as Element).closest<HTMLElement>("[data-la]")?.dataset.la, man = e.currentTarget.closest(".man"); if (!la || keo.current || !man) return;
        const m = getComputedStyle(man).transform, xoay = m !== "none" && new DOMMatrixReadOnly(m).b > .5;
        keo.current = { id: e.pointerId, x: e.clientX, y: e.clientY, las: chon(la), len: 0, khay: e.currentTarget, xoay, di: false };
      },
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        const k = keo.current; if (!k || k.id !== e.pointerId) return;
        // Bàn tiến lên quay 90 độ thì "lên" của bàn là "sang phải" của máy.
        const dx = e.clientX - k.x, dy = e.clientY - k.y, len = k.xoay ? dx : -dy, ngang = Math.abs(k.xoay ? dy : dx);
        if (!k.di) { if (len < 9 || ngang > len * 1.3) return; k.di = true; setCam(k.las); try { k.khay.setPointerCapture(k.id); } catch { /* ngón vừa nhấc */ } }
        k.len = len; k.khay.style.setProperty("--keo", `${-Math.max(0, len)}px`);
      },
      onPointerUp: (e: PointerEvent) => tha(e, false), onPointerCancel: (e: PointerEvent) => tha(e, true),
      onClickCapture: (e: MouseEvent) => { if (chan.current) { e.stopPropagation(); e.preventDefault(); } },
    },
  };
}
