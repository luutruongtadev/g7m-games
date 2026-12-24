"use client";
import { taoPhong, nhip, xem, xuLy, type XemPhong } from "@/game/phong";
import type { Hanh, HoSo, Phong, Tro } from "@/game/kieu";

export type TrangThai = { x: XemPhong | null; goc: string | null; /** Lỗi không cứu được: phòng mất, bị mời ra. */ hong: string | null; matMang: boolean };
export interface Kenh { nghe(cb: (t: TrangThai) => void): () => void; gui(h: Hanh): Promise<void> }

/* ---------- Nhớ trên máy ---------- */
export const doc = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? "null"); } catch { return null; } };
export const ghi = (k: string, v: unknown) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* chế độ ẩn danh */ } };
export const docHoSoMay = () => doc<HoSo>("tc:ho-so");
export const ghiHoSoMay = (h: HoSo) => ghi("tc:ho-so", h);
type GheMay = { id: string; khoa: string };
export const docGhe = (ma: string) => doc<GheMay>(`tc:ghe:${ma}`);
export const boGhe = (ma: string) => ghi(`tc:ghe:${ma}`, null);

export class LoiMang extends Error { constructor(chu: string, public status = 0, public ma?: string) { super(chu); } }
export async function goi<T>(url: string, o: RequestInit = {}): Promise<T> {
  let r: Response;
  try { r = await fetch(url, { ...o, cache: "no-store", signal: AbortSignal.timeout(12_000) }); } catch { throw new LoiMang("Mất mạng rồi, thử lại nhé."); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new LoiMang(d.loi ?? "Máy chủ trục trặc, thử lại nhé.", r.status, d.ma);
  return d as T;
}
export const guiJson = (d: unknown, them: Record<string, string> = {}): RequestInit => ({ method: "POST", headers: { "Content-Type": "application/json", ...them }, body: JSON.stringify(d) });

export async function taoOnline(hoSo: HoSo, tro: Tro): Promise<string> {
  const d = await goi<{ ma: string } & GheMay>("/api/phong", guiJson({ hoSo, tro }));
  ghi(`tc:ghe:${d.ma}`, { id: d.id, khoa: d.khoa }); return d.ma;
}
export async function vaoOnline(ma: string, hoSo: HoSo) {
  const d = await goi<GheMay>(`/api/phong/${ma}/vao`, guiJson({ hoSo }));
  ghi(`tc:ghe:${ma}`, { id: d.id, khoa: d.khoa });
}
export type GanDay = { ma: string; ten: string; mat: HoSo["mat"][]; so: number };
export const ganDay = () => goi<GanDay[]>("/api/gan-day");

/** Phòng online: hỏi máy chủ khoảng mỗi giây, ngừng khi tắt màn hình. */
export class KenhMang implements Kenh {
  private t: TrangThai = { x: null, goc: null, hong: null, matMang: false };
  private cb = new Set<(t: TrangThai) => void>();
  private hen?: ReturnType<typeof setTimeout>;
  private hang: Promise<unknown> = Promise.resolve();
  private lo = 0; private dang = false;
  constructor(private ma: string, private g: GheMay) {}
  private dat(m: Partial<TrangThai>) { this.t = { ...this.t, ...m }; this.cb.forEach((f) => f(this.t)); }
  private nhan(d: { xem?: XemPhong; goc?: string | null }) { this.lo = 0; const x = d.xem; if (x && x.v >= (this.t.x?.v ?? 0)) this.dat({ x, goc: d.goc ?? null, matMang: false }); else if (this.t.matMang) this.dat({ matMang: false }); }
  private dau = () => ({ "x-ghe": `${this.g.id}.${this.g.khoa}` });
  private hoi = async () => {
    clearTimeout(this.hen);
    if (this.dang || !this.cb.size || this.t.hong || document.hidden) return;
    this.dang = true;
    try { this.nhan(await goi(`/api/phong/${this.ma}?v=${this.t.x?.v ?? -1}`, { headers: this.dau() })); } catch (e) {
      const l = e as LoiMang;
      if (l.status === 403 || l.status === 404) { if (!this.t.x?.dong) this.dat({ hong: l.message }); } else if (++this.lo >= 2) this.dat({ matMang: true });
    } finally { this.dang = false; }
    if (this.cb.size && !this.t.hong && !this.t.x?.dong) this.hen = setTimeout(this.hoi, this.lo ? Math.min(1_000 * 2 ** this.lo, 8_000) : this.nhipHoi());
  };
  /** Chờ người khác thì hỏi nhanh. Tới lượt mình, đang xem kết quả hay ở phòng chờ thì hỏi thưa cho đỡ tốn. */
  private nhipHoi(): number {
    const b = this.t.x?.ban;
    if (!b) return 1_700;
    if (b.giaiDoan === "het" || b.giaiDoan === "mo") return 1_500;
    if (b.tro === "tien-len" || b.tro === "cat-te") return b.luot === this.g.id ? 2_500 : 900;
    return b.tro === "lo-to" ? 1_100 : 1_000;
  }
  nghe(cb: (t: TrangThai) => void) {
    this.cb.add(cb); cb(this.t);
    if (this.cb.size === 1) { document.addEventListener("visibilitychange", this.hoi); addEventListener("online", this.hoi); void this.hoi(); }
    return () => { this.cb.delete(cb); if (!this.cb.size) { clearTimeout(this.hen); document.removeEventListener("visibilitychange", this.hoi); removeEventListener("online", this.hoi); } };
  }
  gui(hanh: Hanh) {
    if (this.t.x?.dong) return Promise.resolve();
    const viec = this.hang.then(async () => { this.nhan(await goi(`/api/phong/${this.ma}`, guiJson({ hanh }, this.dau()))); });
    this.hang = viec.catch(() => {});
    return viec;
  }
}

/** Chơi với máy ngay trên trình duyệt, không cần máy chủ. Cùng một bộ luật với bản online. */
export class KenhMay implements Kenh {
  private p: Phong; private id: string; private cb = new Set<(t: TrangThai) => void>(); private dong?: ReturnType<typeof setInterval>;
  constructor(hoSo: HoSo, tro: Tro, soMay = 3) {
    const { p, toi } = taoPhong("0000", hoSo, tro, Date.now());
    for (let i = 0; i < soMay; i++) xuLy(p, toi.id, { t: "them-may" }, Date.now());
    p.ten = "Chơi với máy"; this.p = p; this.id = toi.id;
  }
  private phat() { this.p.nguoi.find((n) => n.id === this.id)!.luc = Date.now(); const t: TrangThai = { x: xem(this.p, this.id, Date.now()), goc: null, hong: null, matMang: false }; this.cb.forEach((f) => f(t)); }
  nghe(cb: (t: TrangThai) => void) {
    this.cb.add(cb); this.phat();
    this.dong ??= setInterval(() => { this.p.nguoi.find((n) => n.id === this.id)!.luc = Date.now(); if (nhip(this.p, Date.now())) { this.p.v++; this.phat(); } }, 300);
    return () => { this.cb.delete(cb); if (!this.cb.size) { clearInterval(this.dong); this.dong = undefined; } };
  }
  async gui(h: Hanh) { const nhap = structuredClone(this.p); xuLy(nhap, this.id, h, Date.now()); nhap.v++; this.p = nhap; this.phat(); }
}
