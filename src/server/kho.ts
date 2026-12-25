import { createHash } from "node:crypto";

/* Kho giữ các phòng đang chơi. Trên Vercel dùng Redis qua REST kiểu Upstash (của Upstash, hoặc tự dựng bằng thư mục vps), ở nhà hay lúc dev thì để trong bộ nhớ. */

export const SONG = 12 * 3600;
/** Lì xì giữ lâu hơn, vì có khi mấy hôm sau mới chuyển hết. */
export const SONG_LI_XI = 7 * 24 * 3600;
export interface Kho {
  doc(ma: string): Promise<string | null>;
  docNhieu(ds: string[]): Promise<(string | null)[]>;
  tao(ma: string, v: number, json: string, song?: number): Promise<boolean>;
  /** Chỉ ghi khi bản trong kho còn đúng phiên bản `cu`. */
  ghi(ma: string, cu: number, v: number, json: string, song?: number): Promise<boolean>;
  ghiMang(mang: string, ma: string): Promise<void>;
  /** Các chiếu ghi vào sổ `mang`, mới nhất trước. */
  docMang(mang: string, toiDa: number): Promise<string[]>;
  boMang(mang: string, ds: string[]): Promise<void>;
  /** Đếm số lần trong cửa sổ `giay`, để chặn dò mã. */
  dem(khoa: string, giay: number): Promise<number>;
}

class KhoNho implements Kho {
  private phong = new Map<string, { v: number; json: string; het: number }>();
  private mang = new Map<string, Map<string, number>>();
  private so = new Map<string, { n: number; het: number }>();
  private don() { const now = Date.now(); for (const [k, x] of this.phong) if (x.het < now) this.phong.delete(k); for (const [k, x] of this.so) if (x.het < now) this.so.delete(k); }
  async doc(ma: string) { const x = this.phong.get(ma); return x && x.het > Date.now() ? x.json : null; }
  async docNhieu(ds: string[]) { return Promise.all(ds.map((ma) => this.doc(ma))); }
  async tao(ma: string, v: number, json: string, song = SONG) { this.don(); if (this.phong.has(ma)) return false; this.phong.set(ma, { v, json, het: Date.now() + song * 1000 }); return true; }
  async ghi(ma: string, cu: number, v: number, json: string, song = SONG) { const x = this.phong.get(ma); if (!x || x.v !== cu) return false; this.phong.set(ma, { v, json, het: Date.now() + song * 1000 }); return true; }
  async ghiMang(mang: string, ma: string) { const m = this.mang.get(mang) ?? new Map(); m.set(ma, Date.now()); this.mang.set(mang, m); }
  async docMang(mang: string, toiDa: number) { return [...(this.mang.get(mang) ?? [])].filter(([, luc]) => Date.now() - luc < SONG * 1000).sort((a, b) => b[1] - a[1]).slice(0, toiDa).map(([ma]) => ma); }
  async boMang(mang: string, ds: string[]) { ds.forEach((ma) => this.mang.get(mang)?.delete(ma)); }
  async dem(khoa: string, giay: number) { const now = Date.now(), x = this.so.get(khoa); if (!x || x.het < now) { this.so.set(khoa, { n: 1, het: now + giay * 1000 }); return 1; } return ++x.n; }
}

const GHI = `local c=redis.call('GET',KEYS[1]) if not c then return 0 end if string.match(c,'^(%d+)|')~=ARGV[1] then return 0 end redis.call('SET',KEYS[1],ARGV[2],'EX',ARGV[3]) return 1`;
const DEM = `local n=redis.call('INCR',KEYS[1]) if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end return n`;
export class KhoRedis implements Kho {
  constructor(private url: string, private token: string, private han = 0) {}
  private async goi<T>(...lenh: (string | number)[]): Promise<T> {
    const r = await fetch(this.url, { method: "POST", headers: { Authorization: `Bearer ${this.token}`, "Content-Type": "application/json" }, body: JSON.stringify(lenh.map(String)), cache: "no-store", signal: this.han ? AbortSignal.timeout(this.han) : undefined });
    const d = (await r.json().catch(() => ({}))) as { result?: T; error?: string };
    if (!r.ok || d.error) throw new Error(`Redis: ${d.error ?? r.status}`);
    return d.result as T;
  }
  async doc(ma: string) { const s = await this.goi<string | null>("GET", `tc:p:${ma}`); return s ? s.slice(s.indexOf("|") + 1) : null; }
  async docNhieu(ds: string[]) { return ds.length ? (await this.goi<(string | null)[]>("MGET", ...ds.map((ma) => `tc:p:${ma}`))).map((s) => (s ? s.slice(s.indexOf("|") + 1) : null)) : []; }
  async tao(ma: string, v: number, json: string, song = SONG) { return (await this.goi<string | null>("SET", `tc:p:${ma}`, `${v}|${json}`, "EX", song, "NX")) === "OK"; }
  async ghi(ma: string, cu: number, v: number, json: string, song = SONG) { return (await this.goi<number>("EVAL", GHI, 1, `tc:p:${ma}`, cu, `${v}|${json}`, song)) === 1; }
  async ghiMang(mang: string, ma: string) { await this.goi("ZADD", `tc:m:${mang}`, Date.now(), ma); await this.goi("EXPIRE", `tc:m:${mang}`, SONG); }
  async docMang(mang: string, toiDa: number) { return this.goi<string[]>("ZRANGE", `tc:m:${mang}`, 0, toiDa - 1, "REV"); }
  async boMang(mang: string, ds: string[]) { if (ds.length) await this.goi("ZREM", `tc:m:${mang}`, ...ds); }
  async dem(khoa: string, giay: number) { return this.goi<number>("EVAL", DEM, 1, `tc:d:${khoa}`, giay); }
}

const NGHI = 15_000;
/** Kho chính trước, hỏng thì qua kho phụ. Mỗi chiếu ở hẳn kho nó được tạo ra, không chép qua lại, nên không bao giờ có hai bản lệch nhau.
    Chiếu nằm ở kho chính lúc kho đó sập thì báo lỗi để máy khách thử lại, chứ không nói là không có chiếu. */
export class KhoDuPhong implements Kho {
  /** Kho chính vừa hỏng thì hỏi kho phụ trước cho tới lúc này, khỏi lần nào cũng chờ hết hạn. */
  private nghiDen = 0;
  private nha = new Map<string, Kho>();
  /** Mã vừa hỏi mà kho phụ không có, để trang đầu khỏi hỏi lại hoài. */
  private vang = new Map<string, number>();
  constructor(private chinh: Kho, private phu: Kho) {}
  private get nghi() { return Date.now() < this.nghiDen; }
  private hong(e: unknown) { if (!this.nghi) console.error("Kho chính hỏng, tạm qua kho phụ:", e); this.nghiDen = Date.now() + NGHI; }
  private async hoiChinh<T>(f: (k: Kho) => Promise<T>): Promise<T> { try { return await f(this.chinh); } catch (e) { this.hong(e); throw e; } }
  private async thu<T>(f: (k: Kho) => Promise<T>): Promise<T> {
    if (this.nghi) try { return await f(this.phu); } catch { return this.hoiChinh(f); }
    try { return await this.hoiChinh(f); } catch { return f(this.phu); }
  }
  private nho(ma: string, k: Kho) { if (this.nha.size > 1_000) this.nha.clear(); this.nha.set(ma, k); }
  private async docPhu(ma: string) { const s = await this.phu.doc(ma); if (s) this.nho(ma, this.phu); return s; }
  private async docChinh(ma: string) { const s = await this.hoiChinh((k) => k.doc(ma)); if (s) this.nho(ma, this.chinh); return s; }
  async doc(ma: string) {
    if (this.nghi) return (await this.docPhu(ma).catch(() => null)) ?? this.docChinh(ma);
    let s: string | null;
    try { s = await this.docChinh(ma); } catch (e) { s = await this.docPhu(ma).catch(() => null); if (!s) throw e; }
    // Kho phụ hỏng thì coi như không có, trừ khi biết chắc chiếu này ở đó.
    return s ?? this.docPhu(ma).catch((e) => { if (this.nha.get(ma) === this.phu) throw e; return null; });
  }
  async docNhieu(ds: string[]) {
    const ra = await this.thu((k) => k.docNhieu(ds)), now = Date.now();
    if (this.vang.size > 1_000) this.vang.clear();
    const thieu = this.nghi ? [] : ds.filter((ma, i) => !ra[i] && now - (this.vang.get(ma) ?? 0) > 30_000);
    if (!thieu.length) return ra;
    const them = await this.phu.docNhieu(thieu).catch(() => [] as null[]);
    thieu.forEach((ma, i) => { if (them[i]) ra[ds.indexOf(ma)] = them[i]; else this.vang.set(ma, now); });
    return ra;
  }
  async tao(ma: string, v: number, json: string, song = SONG) {
    let k = this.chinh, duoc: boolean;
    if (this.nghi) {
      try { duoc = await this.phu.tao(ma, v, json, song); k = this.phu; } catch { duoc = await this.hoiChinh((c) => c.tao(ma, v, json, song)); }
    } else {
      if (await this.phu.doc(ma).catch(() => null)) return false;
      // Hết hạn chờ thì có khi kho chính đã ghi rồi, nên bỏ hẳn mã này. Bên gọi thử lại bằng mã khác và sẽ vào kho phụ.
      try { duoc = await this.hoiChinh((c) => c.tao(ma, v, json, song)); } catch { return false; }
    }
    if (duoc) this.nho(ma, k);
    return duoc;
  }
  /** Đọc ở kho nào thì ghi lại đúng kho đó. */
  async ghi(ma: string, cu: number, v: number, json: string, song = SONG) { return this.nha.get(ma) === this.phu ? this.phu.ghi(ma, cu, v, json, song) : this.hoiChinh((k) => k.ghi(ma, cu, v, json, song)); }
  async ghiMang(mang: string, ma: string) { return this.thu((k) => k.ghiMang(mang, ma)); }
  async docMang(mang: string, toiDa: number) { return this.thu((k) => k.docMang(mang, toiDa)); }
  async boMang(mang: string, ds: string[]) { return this.thu((k) => k.boMang(mang, ds)); }
  async dem(khoa: string, giay: number) { return this.thu((k) => k.dem(khoa, giay)); }
}

export class ChuaCoKho extends Error {}
const G = globalThis as unknown as { __khoTraiChieu?: Kho };
export function layKho(): Kho {
  if (G.__khoTraiChieu) return G.__khoTraiChieu;
  const e = process.env, url = e.KV_REST_API_URL ?? e.UPSTASH_REDIS_REST_URL, token = e.KV_REST_API_TOKEN ?? e.UPSTASH_REDIS_REST_TOKEN;
  const phu = url && token ? new KhoRedis(url, token) : null, chinh = e.REDIS_CHINH_URL && e.REDIS_CHINH_TOKEN ? new KhoRedis(e.REDIS_CHINH_URL, e.REDIS_CHINH_TOKEN, 2_500) : null;
  if (chinh && phu) return (G.__khoTraiChieu = new KhoDuPhong(chinh, phu));
  if (chinh ?? phu) return (G.__khoTraiChieu = (chinh ?? phu)!);
  // Trên Vercel mỗi yêu cầu có thể vào một máy khác nhau, nên bộ nhớ trong không dùng chung được.
  if (e.VERCEL) throw new ChuaCoKho();
  return (G.__khoTraiChieu = new KhoNho());
}

/** Dấu của mạng nhà: cùng Wi-Fi thì ra cùng dấu. Chỉ lưu bản băm, không lưu địa chỉ IP. */
export function dauMang(h: Headers): string {
  if (!process.env.VERCEL) return "nha";
  const ip = (h.get("x-real-ip") ?? h.get("x-forwarded-for") ?? "").split(",")[0].trim();
  return createHash("sha256").update(`trai-chieu:${ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip}`).digest("hex").slice(0, 16);
}
