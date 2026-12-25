import { ngau } from "@/game/chung";
import { LoiLuat, type Hanh, type Phong, type Tro } from "@/game/kieu";
import { diemDanh, diemDanhTV, docHoSo, nhip, taoPhong, theChieu, vaoPhong, xem, xuLy } from "@/game/phong";
import { moBao, taoDot, timVai, xemDot, xuLyLiXi, type DotLiXi, type HanhLiXi } from "@/game/li-xi";
import { ChuaCoKho, dauMang, layKho, SONG, SONG_LI_XI } from "./kho";

class Loi extends Error { constructor(public ma: number, chu: string) { super(chu); } }
export const tra = (d: unknown, status = 200) => Response.json(d, { status, headers: { "Cache-Control": "no-store" } });
/** Bọc mọi route: lỗi luật chơi trả 400 kèm câu tiếng Việt để hiện cho người chơi. */
export async function chay(f: () => Promise<Response>): Promise<Response> {
  try { return await f(); } catch (e) {
    if (e instanceof LoiLuat) return tra({ loi: e.message }, 400);
    if (e instanceof Loi) return tra({ loi: e.message }, e.ma);
    if (e instanceof ChuaCoKho) return tra({ loi: "Máy chủ chưa nối kho Redis, chưa chơi online được.", ma: "chua-co-kho" }, 503);
    console.error(e); return tra({ loi: "Máy chủ trục trặc, thử lại nhé." }, 500);
  }
}
export async function docThan(r: Request): Promise<Record<string, unknown>> {
  const s = await r.text();
  if (s.length > 4_000) throw new Loi(413, "Gửi nhiều quá.");
  try { const d = JSON.parse(s || "{}"); if (d && typeof d === "object") return d; } catch { /* rơi xuống dưới */ }
  throw new Loi(400, "Dữ liệu gửi lên bị hỏng.");
}
const maHopLe = (ma: string) => { if (!/^\d{4}$/.test(ma)) throw new Loi(404, "Mã chiếu gồm 4 số."); return ma; };
const khongCo = () => new Loi(404, "Không thấy chiếu này. Xem lại mã số nhé.");
/** Phòng không có và ghế không đúng trả lời y như nhau, để không ai dò mã qua đường này. */
const matGhe = () => new Loi(403, "Bạn không còn ngồi ở chiếu này.");

async function gioiHan(khoa: string, toiDa: number, giay: number) { if ((await layKho().dem(khoa, giay)) > toiDa) throw new Loi(429, "Thử nhiều quá, chờ một phút rồi làm lại."); }

/* Nhiều điện thoại cùng hỏi một phòng trong tích tắc thì chỉ đọc kho một lần. Chỉ dùng để xem, mọi lần ghi đều đọc bản mới. */
const GOP = 350;
const vuaDoc = new Map<string, { luc: number; s: Promise<string | null> }>();
function docGop(ma: string): Promise<string | null> {
  const c = vuaDoc.get(ma), now = Date.now();
  if (c && now - c.luc < GOP) return c.s;
  if (vuaDoc.size > 300) vuaDoc.clear();
  const s = layKho().doc(ma);
  vuaDoc.set(ma, { luc: now, s });
  s.catch(() => vuaDoc.delete(ma));
  return s;
}

/** Đọc, sửa trên bản nháp, ghi lại nếu chưa ai ghi trước; đụng nhau thì làm lại từ đầu. */
const capNhat = <T>(ma: string, sua: (p: Phong, now: number) => { doi: boolean; ra: T }, thieu = khongCo) => capNhatKho<Phong, T>(maHopLe(ma), sua, thieu, SONG);
async function capNhatKho<P extends { v: number }, T>(ma: string, sua: (p: P, now: number) => { doi: boolean; ra: T }, thieu: () => Loi, song: number): Promise<T> {
  const kho = layKho();
  for (let i = 0; i < 12; i++) {
    const s = await kho.doc(ma);
    if (!s) throw thieu();
    const p = JSON.parse(s) as P, cu = p.v;
    p.v = cu + 1;
    const { doi, ra } = sua(p, Date.now());
    if (!doi) return ra;
    const moi = JSON.stringify(p);
    if (await kho.ghi(ma, cu, p.v, moi, song)) { vuaDoc.set(ma, { luc: Date.now(), s: Promise.resolve(moi) }); return ra; }
    await new Promise((r) => setTimeout(r, 10 + Math.random() * 40 * (i + 1)));
  }
  throw new Loi(503, "Đông quá, bấm lại giúp nhé.");
}

function coGhe(p: Phong, h: Headers): string | null {
  const [id, khoa] = (h.get("x-ghe") ?? "").split(".");
  const n = p.nguoi.find((x) => x.id === id);
  return n && khoa && n.khoa === khoa && !n.may && !n.roi ? n.id : null;
}
function ghe(p: Phong, h: Headers): string {
  const id = coGhe(p, h);
  if (!id) throw matGhe();
  return id;
}

/** Địa chỉ để người khác vào khi chạy trong mạng nhà (script lan đặt sẵn). */
const goc = () => process.env.TRAI_CHIEU_GOC ?? null;

export async function apiTao(r: Request) {
  const d = await docThan(r), mang = dauMang(r.headers), hoSo = docHoSo(d.hoSo);
  await gioiHan(`tao:${mang}`, process.env.VERCEL ? 20 : 500, 3600);
  for (let i = 0; i < 40; i++) {
    const ma = String(1000 + ngau(9000));
    const { p, toi } = taoPhong(ma, hoSo, d.tro as Tro, Date.now(), mang);
    if (!(await layKho().tao(ma, p.v, JSON.stringify(p)))) continue;
    await layKho().ghiMang(mang, ma);
    return tra({ ma, id: toi.id, khoa: toi.khoa });
  }
  throw new Loi(503, "Hết mã trống, thử lại sau nhé.");
}
export async function apiVao(r: Request, ma: string) {
  const mang = dauMang(r.headers), hoSo = docHoSo((await docThan(r)).hoSo);
  await gioiHan(`vao:${mang}`, process.env.VERCEL ? 40 : 2_000, 60);
  const n = await capNhat(ma, (p, now) => ({ doi: true, ra: vaoPhong(p, hoSo, now, mang) }));
  return tra({ ma, id: n.id, khoa: n.khoa });
}
export async function apiXem(r: Request, ma: string) {
  const coV = Number(new URL(r.url).searchParams.get("v") ?? -1), mang = dauMang(r.headers);
  // Đường nhanh: phòng không có gì phải đổi thì trả lời luôn. Có gì lấn cấn thì đi đường đầy đủ bên dưới.
  const s = await docGop(maHopLe(ma));
  if (s) {
    const p = JSON.parse(s) as Phong, now = Date.now(), v = p.v;
    if (v >= coV && coGhe(p, r.headers) && (p.dong || !diemDanh(p, ghe(p, r.headers), now, mang)) && !nhip(p, now)) return tra(v === coV ? { v, luc: now } : { xem: xem(p, ghe(p, r.headers), now), goc: goc() });
  }
  const x = await capNhat(ma, (p, now) => {
    const id = ghe(p, r.headers);
    const a = !p.dong && diemDanh(p, id, now, mang), b = nhip(p, now), doi = a || b;
    if (!doi) p.v--;
    return { doi, ra: xem(p, id, now) };
  }, matGhe);
  return tra(x.v === coV ? { v: x.v, luc: x.luc } : { xem: x, goc: goc() });
}
/** Màn hình TV: không có ghế, chỉ cần mã, và chỉ chạy khi chủ chiếu đã bật. Chưa bật hay không có chiếu thì trả lời y như nhau. */
const chuaTV = () => new Loi(404, "Chiếu này chưa bật màn hình TV.");
export async function apiXemTV(r: Request, ma: string) {
  const coV = Number(new URL(r.url).searchParams.get("v") ?? -1), s = await docGop(maHopLe(ma)), p = s ? (JSON.parse(s) as Phong) : null;
  if (!p?.tv) { await gioiHan(`tv:${dauMang(r.headers)}`, process.env.VERCEL ? 60 : 2_000, 60); throw chuaTV(); }
  const now = Date.now(), v = p.v;
  if (v >= coV && (p.dong || !diemDanhTV(p, now)) && !nhip(p, now)) return tra(v === coV ? { v, luc: now } : { xem: xem(p, "", now), goc: goc() });
  const x = await capNhat(ma, (p, now) => {
    if (!p.tv) throw chuaTV();
    const a = !p.dong && diemDanhTV(p, now), b = nhip(p, now), doi = a || b;
    if (!doi) p.v--;
    return { doi, ra: xem(p, "", now) };
  }, chuaTV);
  return tra(x.v === coV ? { v: x.v, luc: x.luc } : { xem: x, goc: goc() });
}
export async function apiHanh(r: Request, ma: string) {
  const h = (await docThan(r)).hanh as Hanh;
  if (!h || typeof h.t !== "string") throw new Loi(400, "Không hiểu thao tác này.");
  const x = await capNhat(ma, (p, now) => { const id = ghe(p, r.headers); diemDanh(p, id, now); xuLy(p, id, h, now); return { doi: true, ra: xem(p, id, now) }; }, matGhe);
  if (h.t === "cua" || h.t === "khoa" || (h.t === "cuon-chieu" && x.cua === "moi")) { vuaMo = null; await (x.cua === "moi" && !x.dong ? layKho().ghiMang(SO_MO, ma) : layKho().boMang(SO_MO, [ma])); }
  return tra({ xem: x, goc: goc() });
}

/** Sổ các chiếu mở cửa cho mọi người, để chung chỗ với sổ theo mạng. Nhiều người cùng ngồi ở Nhà thì vài giây mới đọc sổ một lần. */
const SO_MO = "mo-cua";
let vuaMo: { luc: number; s: Promise<string[]> } | null = null;
function docMo(): Promise<string[]> {
  const now = Date.now();
  if (vuaMo && now - vuaMo.luc < 3_000) return vuaMo.s;
  const s = layKho().docMang(SO_MO, 16); s.catch(() => { vuaMo = null; });
  vuaMo = { luc: now, s }; return s;
}
/** Các chiếu người này vào được: đang có ghế, cùng Wi-Fi, hoặc chủ mở cửa. Ghế cũ gửi kèm trong `x-ghe-cu`, có khoá mới tính, nên không ai dò mã qua đây được. */
export async function apiGanDay(r: Request) {
  const kho = layKho(), now = Date.now(), ghe = new Map<string, { id: string; khoa: string }>();
  for (const s of (r.headers.get("x-ghe-cu") ?? "").split(",").slice(0, 6)) { const [ma, id, khoa] = s.split("."); if (/^\d{4}$/.test(ma) && id && khoa) ghe.set(ma, { id, khoa }); }
  const [gan, mo] = await Promise.all([kho.docMang(dauMang(r.headers), 12), docMo()]), ds = [...new Set([...ghe.keys(), ...gan, ...mo])], bo: string[] = [];
  const the = (await kho.docNhieu(ds)).flatMap((s, i) => {
    const ma = ds[i], p = s ? (JSON.parse(s) as Phong) : null;
    // Chiếu trong sổ mở cửa mà đã cuốn, hết hạn hay đóng cửa lại thì gạch luôn.
    if (mo.includes(ma) && (!p || p.dong || !p.mo)) bo.push(ma);
    return (p && theChieu(p, now, { gan: gan.includes(ma), ghe: ghe.get(ma) })) ?? [];
  });
  if (bo.length) { vuaMo = null; await kho.boMang(SO_MO, bo); }
  const hang = (c: (typeof the)[number]) => (c.toi ? 0 : c.day ? 8 : 2) + (c.gan ? 0 : 2) + (c.choi ? 1 : 0);
  return tra(the.sort((a, b) => hang(a) - hang(b)).slice(0, 12));
}

/* ---------- Lì xì ---------- */
const khongDot = () => new Loi(404, "Không thấy đợt lì xì này. Quá 7 ngày thì nó tự xoá.");
const khoaDot = (ma: string) => { if (!/^[a-z0-9]{10}$/.test(ma)) throw khongDot(); return `lx:${ma}`; };
const dauDot = (r: Request) => r.headers.get("x-lx") ?? "";

export async function apiTaoLiXi(r: Request) {
  await gioiHan(`lx-tao:${dauMang(r.headers)}`, process.env.VERCEL ? 20 : 500, 3600);
  const than = await docThan(r);
  for (let i = 0; i < 3; i++) {
    const d = taoDot(than, Date.now());
    if (await layKho().tao(khoaDot(d.ma), d.v, JSON.stringify(d), SONG_LI_XI)) return tra({ ma: d.ma, id: "chu", khoa: d.khoa });
  }
  throw new Loi(503, "Bấm lại giúp nhé.");
}
export async function apiXemLiXi(r: Request, ma: string) {
  const s = await docGop(khoaDot(ma)); if (!s) throw khongDot();
  const d = JSON.parse(s) as DotLiXi, coV = Number(new URL(r.url).searchParams.get("v") ?? -1);
  return tra(d.v === coV ? { v: d.v } : { xem: xemDot(d, timVai(d, dauDot(r))), goc: goc() });
}
export async function apiHanhLiXi(r: Request, ma: string) {
  const h = (await docThan(r)).hanh as HanhLiXi, k = khoaDot(ma);
  if (!h || typeof h.t !== "string") throw new Loi(400, "Không hiểu thao tác này.");
  if (h.t === "mo") {
    await gioiHan(`lx-mo:${dauMang(r.headers)}`, process.env.VERCEL ? 60 : 2_000, 60);
    return tra(await capNhatKho<DotLiXi, unknown>(k, (d, now) => {
      const { nguoi, moi } = moBao(d, h, now); if (!moi) d.v--;
      return { doi: moi, ra: { id: nguoi.id, khoa: nguoi.khoa, xem: xemDot(d, { t: "nhan", id: nguoi.id }), goc: goc() } };
    }, khongDot, SONG_LI_XI));
  }
  return tra(await capNhatKho<DotLiXi, unknown>(k, (d, now) => { const vai = timVai(d, dauDot(r)); xuLyLiXi(d, vai, h, now); return { doi: true, ra: { xem: xemDot(d, vai), goc: goc() } }; }, khongDot, SONG_LI_XI));
}
