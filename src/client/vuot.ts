"use client";
import { useRef, useState, type MouseEvent, type PointerEvent } from "react";

/** Kéo quá chừng này pixel rồi nhấc tay là ăn thua, chưa tới thì lá bài về chỗ. */
const DU = 56;
type Keo = { id: number; x: number; y: number; las: string[]; len: number; khay: HTMLElement; xoay: boolean; di: boolean };

/** Vuốt lá bài lên để đánh, có `up` thì vuốt xuống để úp. Mỗi lá trên tay phải có `data-la`.
    `chon`: chạm lá này thì những lá nào đi cùng. `danh` trả về false là không đánh được, bài tự về chỗ. */
export function useVuot({ mo, chon, danh, up }: { mo: boolean; chon: (la: string) => string[]; danh: (las: string[]) => Promise<boolean>; up?: (las: string[]) => Promise<boolean> }) {
  const keo = useRef<Keo | null>(null), chan = useRef(false);
  const [cam, setCam] = useState<string[]>([]), [bay, setBay] = useState<string[]>([]);
  /** 1: đã kéo lên đủ xa. -1: đã kéo xuống đủ xa. Lúc bay thì là chiều bay. */ const [huong, setHuong] = useState<-1 | 0 | 1>(0);
  const nem = async (las: string[], xuong = false) => {
    if (!las.length) return; setBay(las); setHuong(xuong ? -1 : 1);
    const xong = await (xuong && up ? up : danh)(las);
    // Được rồi thì đợi lá đó rời tay hẳn mới quên, kẻo ván sau chia trúng nó lại bay mất.
    if (xong) await new Promise((r) => setTimeout(r, 500));
    setBay((b) => (b === las ? [] : b)); if (!keo.current) setHuong(0);
  };
  const tha = (e: PointerEvent, bo: boolean) => {
    const k = keo.current; if (!k || k.id !== e.pointerId) return;
    keo.current = null; setCam([]); setHuong(0); k.khay.style.removeProperty("--keo");
    if (k.di) { chan.current = true; setTimeout(() => { chan.current = false; }, 60); if (!bo && Math.abs(k.len) > DU) void nem(k.las, k.len < 0); }
  };
  return {
    /** Đang được ngón tay kéo, và đang bay lên TV. */
    lop: (la: string) => (bay.includes(la) ? (huong < 0 ? "bay xuong" : "bay") : cam.includes(la) ? "keo" : ""), nem,
    /** Lá đang kéo, và nhấc tay lúc này thì sẽ ra sao. */ cam: cam[0] as string | undefined, huong,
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
        if (!k.di) { if (Math.abs(len) < 9 || (len < 0 && !up) || ngang > Math.abs(len) * 1.3) return; k.di = true; setCam(k.las); try { k.khay.setPointerCapture(k.id); } catch { /* ngón vừa nhấc */ } }
        k.len = len; k.khay.style.setProperty("--keo", `${-(up ? len : Math.max(0, len))}px`); setHuong(len > DU ? 1 : up && len < -DU ? -1 : 0);
      },
      onPointerUp: (e: PointerEvent) => tha(e, false), onPointerCancel: (e: PointerEvent) => tha(e, true),
      onClickCapture: (e: MouseEvent) => { if (chan.current) { e.stopPropagation(); e.preventDefault(); } },
    },
  };
}
