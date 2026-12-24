"use client";
import { taoPhong, nhip, xem, xuLy, type XemPhong } from "@/game/phong";
import type { ChieuMo, Hanh, HoSo, Phong, Tro } from "@/game/kieu";

export type TrangThai = { x: XemPhong | null; goc: string | null; /** Lỗi không cứu được: phòng mất, bị mời ra. */ hong: string | null; matMang: boolean };
export interface Kenh { nghe(cb: (t: TrangThai) => void): () => void; gui(h: Hanh): Promise<void> }

/* ---------- Nhớ trên máy ---------- */
export const doc = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? "null"); } catch { return null; } };
export const ghi = (k: string, v: unknown) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* chế độ ẩn danh */ } };
export const docHoSoMay = () => doc<HoSo>("tc:ho-so");
export const ghiHoSoMay = (h: HoSo) => ghi("tc:ho-so", h);
type GheMay = { id: string; khoa: string; /** Ngồi vào lúc nào. */ luc?: number };
export const docGhe = (ma: string) => doc<GheMay>(`tc:ghe:${ma}`);
export const boGhe = (ma: string) => ghi(`tc:ghe:${ma}`, null);
const giuGhe = (ma: string, d: GheMay) => ghi(`tc:ghe:${ma}`, { id: d.id, khoa: d.khoa, luc: Date.now() });
/** Các ghế máy này còn giữ, mới nhất trước, để hỏi máy chủ chiếu nào còn về lại được. Ghế quá hai ngày thì bỏ. */
function gheCu(): string {
  try {
    const ds = Object.keys(localStorage).filter((k) => /^tc:ghe:\d{4}$/.test(k)).map((k) => ({ ma: k.slice(7), g: doc<GheMay>(k)! })).filter((x) => x.g);
    ds.forEach(({ ma, g }) => { if (g.luc && Date.now() - g.luc > 48 * 3600_000) boGhe(ma); });
    return ds.sort((a, b) => (b.g.luc ?? 0) - (a.g.luc ?? 0)).slice(0, 6).map(({ ma, g }) => `${ma}.${g.id}.${g.khoa}`).join(",");
  } catch { return ""; }
}

/** Trình duyệt trong mấy cái TV đời cũ chưa có AbortSignal.timeout. */
function hetGio(ms: number): AbortSignal { if (AbortSignal.timeout) return AbortSignal.timeout(ms); const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; }
export class LoiMang extends Error { constructor(chu: string, public status = 0, public ma?: string) { super(chu); } }
export async function goi<T>(url: string, o: RequestInit = {}): Promise<T> {
  let r: Response;
  try { r = await fetch(url, { ...o, cache: "no-store", signal: hetGio(12_000) }); } catch { throw new LoiMang("Mất mạng rồi, thử lại nhé."); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new LoiMang(d.loi ?? "Máy chủ trục trặc, thử lại nhé.", r.status, d.ma);
  return d as T;
}
export const guiJson = (d: unknown, them: Record<string, string> = {}): RequestInit => ({ method: "POST", headers: { "Content-Type": "application/json", ...them }, body: JSON.stringify(d) });

export async function taoOnline(hoSo: HoSo, tro: Tro): Promise<string> {
  const d = await goi<{ ma: string } & GheMay>("/api/phong", guiJson({ hoSo, tro }));
  giuGhe(d.ma, d); return d.ma;
}
export async function vaoOnline(ma: string, hoSo: HoSo) {
  const d = await goi<GheMay>(`/api/phong/${ma}/vao`, guiJson({ hoSo }));
  giuGhe(ma, d);
}
export const ganDay = () => goi<ChieuMo[]>("/api/gan-day", { headers: { "x-ghe-cu": gheCu() } });

/** Phòng online: hỏi máy chủ khoảng mỗi giây, ngừng khi tắt màn hình. Không có ghế thì là màn hình TV: chỉ xem, và chưa vào được thì cứ hỏi lại hoài. */
export class KenhMang implements Kenh {
  private t: TrangThai = { x: null, goc: null, hong: null, matMang: false };
  private cb = new Set<(t: TrangThai) => void>();
  private hen?: ReturnType<typeof setTimeout>;
  private hang: Promise<unknown> = Promise.resolve();
  private lo = 0; private dang = false; /** Lần cuối có người thả cảm xúc, và số của hình đó. */ private vui = 0; private soCam = 0;
  constructor(private ma: string, private g: GheMay | null) {}
  private dat(m: Partial<TrangThai>) { this.t = { ...this.t, ...m }; this.cb.forEach((f) => f(this.t)); }
  private nhan(d: { xem?: XemPhong; goc?: string | null }) { this.lo = 0; const x = d.xem; const cam = x?.cam[x.cam.length - 1]?.id ?? 0; if (cam > this.soCam) { this.soCam = cam; this.vui = Date.now(); } if (x && x.v >= (this.t.x?.v ?? 0)) this.dat({ x, goc: d.goc ?? null, hong: null, matMang: false }); else if (this.t.matMang) this.dat({ matMang: false }); }
  private dau = (): Record<string, string> => (this.g ? { "x-ghe": `${this.g.id}.${this.g.khoa}` } : {});
  private hoi = async () => {
    clearTimeout(this.hen);
    if (this.dang || !this.cb.size || (this.t.hong && this.g) || document.hidden) return;
    this.dang = true;
    try { this.nhan(await goi(`/api/phong/${this.ma}${this.g ? "" : "/tv"}?v=${this.t.x?.v ?? -1}`, { headers: this.dau() })); } catch (e) {
      const l = e as LoiMang;
      if (l.status === 403 || l.status === 404) { if (!this.t.x?.dong) this.dat(this.g ? { hong: l.message } : { hong: l.message, x: null }); } else if (++this.lo >= 2) this.dat({ matMang: true });
    } finally { this.dang = false; }
    if (this.cb.size && !(this.t.hong && this.g) && !this.t.x?.dong) this.hen = setTimeout(this.hoi, this.lo ? Math.min(1_000 * 2 ** this.lo, 8_000) : this.nhipHoi());
  };
  /** Chờ người khác thì hỏi nhanh. Tới lượt mình, đang xem kết quả hay ở phòng chờ thì hỏi thưa cho đỡ tốn. */
  private nhipHoi(): number {
    const b = this.t.x?.ban;
    // TV là chỗ cả nhà nhìn vô nên hỏi nhanh nhất, lá bài vừa đánh là phải bay ra liền.
    if (!this.g) return this.t.hong ? 2_500 : !b ? 1_300 : b.giaiDoan === "het" || b.giaiDoan === "mo" ? 1_200 : 600;
    // Đang thả qua thả lại thì hỏi nhanh một lúc cho kịp đối đáp.
    if (Date.now() - this.vui < 10_000) return 900;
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
    const mot = async () => { this.nhan(await goi(`/api/phong/${this.ma}`, guiJson({ hanh }, this.dau()))); };
    // Cảm xúc đi đường riêng, để nước bài bấm ngay sau đó khỏi phải xếp hàng chờ nó.
    if (hanh.t === "cam") return mot();
    const viec = this.hang.then(mot);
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
