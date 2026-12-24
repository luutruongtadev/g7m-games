"use client";
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { LaBai, la as docLa } from "@/art/do";
import { MatNguoi } from "@/art/nguoi";
import { usePhong } from "@/client/phong-ctx";
import type { NguoiXem } from "@/game/phong";
import { choSan, MatGio, type Gio } from "@/ui/bits";

/* Mặt bàn trên TV. Vẽ bằng pixel trên một khung cao chừng 900 rồi phóng cho vừa màn hình, nên TV nào cũng ra y nhau
   và không cần tới mấy thứ CSS mà trình duyệt của TV đời cũ chưa có. */
export type Khung = { W: number; H: number };
export const KhungCtx = createContext<Khung>({ W: 1600, H: 900 });
export const useKhung = () => useContext(KhungCtx);

export type Diem = { x: number; y: number; g?: number };
export type Phia = "duoi" | "trai" | "tren" | "phai";
export type Cho = Diem & { phia: Phia };

/** Chỗ ngồi quanh bàn, đi theo chiều kim đồng hồ từ cạnh dưới. Số là độ lệch so với giữa cạnh. */
const NGOI: [Phia, number][][] = [
  [], [["duoi", 0]], [["duoi", 0], ["tren", 0]], [["duoi", 0], ["trai", 0], ["phai", 0]], [["duoi", 0], ["trai", 0], ["tren", 0], ["phai", 0]],
  [["duoi", 0], ["trai", 0], ["tren", -280], ["tren", 280], ["phai", 0]], [["duoi", 280], ["duoi", -280], ["trai", 0], ["tren", -280], ["tren", 280], ["phai", 0]],
  [["duoi", 280], ["duoi", -280], ["trai", 0], ["tren", -400], ["tren", 0], ["tren", 400], ["phai", 0]],
  [["duoi", 400], ["duoi", 0], ["duoi", -400], ["trai", 0], ["tren", -400], ["tren", 0], ["tren", 400], ["phai", 0]],
];
const LE = 94, LE_BEN = 116;
export function choNgoi(n: number, { W, H }: Khung): Cho[] {
  return NGOI[Math.min(n, 8)].map(([phia, d]) => phia === "duoi" ? { phia, x: W / 2 + d, y: H - LE } : phia === "tren" ? { phia, x: W / 2 + d, y: LE } : { phia, x: phia === "trai" ? LE_BEN : W - LE_BEN, y: H / 2 });
}
const HUONG: Record<Phia, [number, number]> = { duoi: [0, -1], tren: [0, 1], trai: [1, 0], phai: [-1, 0] };
/** Điểm cách chỗ ngồi `xa` về phía giữa bàn. Số âm là lùi ra sau lưng, ngoài mép TV: bài bay vô từ đó. */
export const truoc = (c: Cho, xa: number): Diem => ({ x: c.x + HUONG[c.phia][0] * xa, y: c.y + HUONG[c.phia][1] * xa });
export const ngoai = (c: Cho): Diem => ({ ...truoc(c, -260), g: { duoi: -24, tren: 200, trai: 70, phai: -80 }[c.phia] });
export const laNgang = (c: Cho) => c.phia === "trai" || c.phia === "phai";

/** Ai ngồi đâu: xếp theo thứ tự vào chiếu, nên qua ván mới hay đổi trò vẫn ngồi yên chỗ cũ, mà chiều đánh vẫn theo kim đồng hồ. */
export function useCho(ds: string[]): Record<string, Cho> {
  const { x } = usePhong(), k = useKhung();
  const xep = x.nguoi.map((n) => n.id).filter((id) => ds.includes(id)), cho = choNgoi(xep.length, k);
  return Object.fromEntries(xep.map((id, i) => [id, cho[i]]));
}

export function GheTV({ n, cho, phu, gio, mo, lop = "" }: { n: NguoiXem; cho: Cho; phu?: ReactNode; gio?: Gio | null | false; mo?: boolean; lop?: string }) {
  return (
    <div className={`tv-ghe tv-${cho.phia} ${gio ? "dang" : ""} ${mo || n.vang ? "mo" : ""} ${lop}`} style={{ left: cho.x, top: cho.y }}>
      <MatGio mat={n.mat} gio={gio} ghe={n.id} />
      <div><b>{n.ten}</b><span>{n.vang && !phu ? "đang vắng" : phu}</span></div>
    </div>
  );
}

/* ---------- Bài và phỉnh bay trên bàn ---------- */
/** Một món nằm trên bàn, `x` `y` là tâm. Mới có thì bay từ `tu` tới, mất đi thì bay về `ve`. */
export type Vat = Diem & { k: string; w: number; z?: number; lop?: string; tu: Diem; tre?: number; ve?: Diem; noi: ReactNode };
const VE_LAU = 620;
export function LopVat({ ds }: { ds: Vat[] }) {
  const cu = useRef(ds), khoa = ds.map((d) => d.k).join("|");
  const [ht, setHt] = useState<{ khoa: string; di: Vat[] }>({ khoa, di: [] });
  if (khoa !== ht.khoa) {
    const con = new Set(ds.map((d) => d.k));
    setHt({ khoa, di: [...ht.di, ...cu.current].filter((d, i, t) => !con.has(d.k) && t.findIndex((e) => e.k === d.k) === i) });
  }
  useEffect(() => { cu.current = ds; });
  useEffect(() => {
    if (!ht.di.length) return;
    const h = setTimeout(() => setHt((t) => ({ ...t, di: t.di.filter((d) => !ht.di.includes(d)) })), VE_LAU); return () => clearTimeout(h);
  }, [ht]);
  // Luôn xếp theo khoá: đổi thứ tự trong DOM là hiệu ứng bay của mấy lá nằm yên chạy lại từ đầu.
  const het = [...ht.di.map((d) => ({ d, di: true })), ...ds.map((d) => ({ d, di: false }))].sort((a, b) => (a.d.k < b.d.k ? -1 : 1));
  return <div className="tv-vat-lop">{het.map(({ d, di }) => {
    const o = di && d.ve ? d.ve : d;
    return <div key={d.k} className={`tv-vat ${d.lop ?? ""} ${di ? "di" : ""}`} style={{ width: d.w, marginLeft: -d.w / 2, zIndex: d.z, transform: `translate(${o.x}px, ${o.y}px) translateY(-50%) rotate(${d.g ?? 0}deg)`, animationDelay: `${d.tre ?? 0}ms`, "--tx": `${d.tu.x}px`, "--ty": `${d.tu.y}px`, "--tg": `${d.tu.g ?? 0}deg` } as CSSProperties}>{d.noi}</div>;
  })}</div>;
}

export const LungBai = () => <i className="tv-lung" />;
/** Lá bài hai mặt: chưa biết là lá gì thì thấy lưng, biết rồi thì lật qua. */
export function LaHaiMat({ la }: { la?: string | null }) {
  return <span className={`tv-la ${la ? "mo" : ""}`}><span><LungBai /></span><span>{la && <LaBai la={docLa(la)} />}</span></span>;
}
export const LaNgua = ({ la }: { la: string }) => <span className="tv-la-ngua"><LaBai la={docLa(la)} /></span>;

/** Bài còn trên tay ai, nhìn từ lưng, xoè ra trước mặt họ. */
export function QuatBai({ cho, n }: { cho: Cho; n: number }) {
  if (!n) return null;
  const d = truoc(cho, laNgang(cho) ? 142 : 96), g = { duoi: 0, tren: 180, trai: 90, phai: -90 }[cho.phia], mo = Math.min(5, 46 / n);
  return <div className="tv-quat" style={{ left: d.x, top: d.y, transform: `rotate(${g}deg)` }}>{Array.from({ length: n }, (_, i) => <span key={i} style={{ transform: `rotate(${((i - (n - 1) / 2) * mo).toFixed(2)}deg)` }}><LungBai /></span>)}</div>;
}

/* ---------- Giữa bàn ---------- */
/** Hết ván: ai ăn, và cả nhà đã ai bấm sẵn sàng trên điện thoại. */
export function KetGiua({ tua, phu, children, tre = 0 }: { tua: ReactNode; phu?: ReactNode; children?: ReactNode; tre?: number }) {
  const { x } = usePhong(), { ds, chua } = choSan(x);
  return (
    <div className="tv-ket" role="status" style={{ animationDelay: `${tre}ms` }}>
      <h2>{tua}</h2>{phu && <p>{phu}</p>}{children}
      <div className="tv-san">
        {ds.map((n) => <span key={n.id} className={chua.includes(n) ? "" : "roi-day"}><MatNguoi ai={n.mat} /><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" /><path d="M5.500 10.500L8.700 13.700L14.500 7" /></svg></span>)}
        <em>{!chua.length ? "Chia bài…" : chua.length === ds.length ? "Bấm Sẵn sàng trên điện thoại" : `Chờ ${chua.length > 2 ? `${chua.length} người` : chua.map((n) => n.ten).join(" và ")}`}</em>
      </div>
    </div>
  );
}

/** Chạy `lam` mỗi khi `gt` đổi, không chạy lúc mới mở trang. */
export function useKhiDoi<T>(gt: T, lam: (cu: T) => void) {
  const cu = useRef(gt), f = useRef(lam);
  useEffect(() => { f.current = lam; });
  useEffect(() => { if (cu.current === gt) return; const c = cu.current; cu.current = gt; f.current(c); }, [gt]);
}
/** Đúng một lúc sau khi `bat` thành true. */
export function useTre(bat: boolean, ms: number) {
  const [xong, setXong] = useState(false);
  useEffect(() => { if (!bat) return setXong(false); const h = setTimeout(() => setXong(true), ms); return () => clearTimeout(h); }, [bat, ms]);
  return bat && xong;
}
