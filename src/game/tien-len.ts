import { bao, BO_BAI, chung, conChoi, tim, vang, xao } from "./chung";
import { sai, type BanTienLen, type Bo, type Phong } from "./kieu";

/* Tiến lên miền Nam. Bích < chuồn < rô < cơ, 3 nhỏ nhất, 2 (heo) lớn nhất. */

const BAC = ["3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A", "2"];
export const HEO = 12;
export const bac = (l: string) => BAC.indexOf(l.slice(0, -1));
export const tri = (l: string) => bac(l) * 4 + "bcrh".indexOf(l.slice(-1));
export const xep = (ds: string[]) => [...ds].sort((a, b) => tri(a) - tri(b));
export const GIAY_LUOT = 30_000;

export function nhanBo(ds: string[]): Bo | null {
  const n = ds.length;
  if (!n || new Set(ds).size !== n || ds.some((l) => !BO_BAI.includes(l))) return null;
  const la = xep(ds), b = la.map(bac), cao = tri(la[n - 1]);
  if (b.every((x) => x === b[0])) return { kieu: (["rac", "doi", "ba", "tuquy"] as const)[n - 1], dai: n, cao, la };
  if (b[n - 1] === HEO) return null;
  if (n >= 3 && b.every((x, i) => x === b[0] + i)) return { kieu: "sanh", dai: n, cao, la };
  if (n >= 6 && n % 2 === 0 && b.every((x, i) => x === b[0] + (i >> 1))) return { kieu: "thong", dai: n / 2, cao, la };
  return null;
}

export function tenBo(b: Bo): string {
  if (b.kieu === "rac") return bac(b.la[0]) === HEO ? "con heo" : "1 lá";
  if (b.kieu === "doi") return bac(b.la[0]) === HEO ? "đôi heo" : "đôi";
  if (b.kieu === "ba") return "ba con";
  if (b.kieu === "tuquy") return "tứ quý";
  return b.kieu === "sanh" ? `sảnh ${b.dai} lá` : `${b.dai} đôi thông`;
}

const laHeo = (b: Bo) => bac(b.la[0]) === HEO;
/** Bộ này có thuộc loại bị "chặt" không: heo, đôi heo, đôi thông, tứ quý. */
const biChatDuoc = (b: Bo) => (laHeo(b) && b.dai <= 2) || b.kieu === "thong" || b.kieu === "tuquy";

export function chanDuoc(moi: Bo, cu: Bo | null): boolean {
  if (!cu) return true;
  if (moi.kieu === cu.kieu && moi.dai === cu.dai) return moi.cao > cu.cao;
  if (moi.kieu === "thong" && moi.dai >= 4) return biChatDuoc(cu) && !(cu.kieu === "thong" && cu.dai > moi.dai);
  if (moi.kieu === "tuquy") return (laHeo(cu) && cu.dai <= 2) || (cu.kieu === "thong" && cu.dai === 3);
  if (moi.kieu === "thong") return laHeo(cu) && cu.dai === 1;
  return false;
}

/** Trị giá khi bị chặt hoặc thối, tính theo lần cược. Heo đen 1, heo đỏ 2. */
const giaHeo = (l: string) => ("bc".includes(l.slice(-1)) ? 1 : 2);
function giaBo(b: Bo): number {
  if (laHeo(b)) return b.la.reduce((t, l) => t + giaHeo(l), 0);
  return b.kieu === "tuquy" ? 4 : b.kieu === "thong" ? (b.dai >= 4 ? 5 : 3) : 0;
}

function theoBac(tay: string[]) {
  const m: string[][] = BAC.map(() => []);
  for (const l of xep(tay)) m[bac(l)].push(l);
  return m;
}
/** Mọi bộ trong tay đè được `cu`; `cu` trống thì là mọi bộ có thể mở vòng. */
export function lietKe(tay: string[], cu: Bo | null): Bo[] {
  const m = theoBac(tay), ra: Bo[] = [];
  const them = (la: string[]) => { const b = nhanBo(la); if (b && chanDuoc(b, cu)) ra.push(b); };
  for (const g of m) {
    g.forEach((a, i) => { them([a]); g.forEach((b, j) => { if (j > i) { them([a, b]); g.forEach((c, k) => { if (k > j) them([a, b, c]); }); } }); });
    if (g.length === 4) them(g);
  }
  for (let d = 0; d < HEO; d++) {
    const sanh: string[] = [], thong: string[] = [];
    for (let k = d; k < HEO && m[k].length; k++) { if (sanh.length >= 2) for (const top of m[k]) them([...sanh, top]); sanh.push(m[k][0]); }
    for (let k = d; k < HEO && m[k].length >= 2; k++) { if (thong.length >= 4) them([...thong, ...m[k].slice(-2)]); thong.push(m[k][0], m[k][1]); }
  }
  return ra;
}

export function toiTrang(tay: string[]): string | null {
  const m = theoBac(tay);
  if (m[HEO].length === 4) return "tứ quý heo";
  if (m.slice(0, HEO).every((g) => g.length)) return "sảnh rồng";
  let dai = 0;
  for (const g of m.slice(0, HEO)) { dai = g.length >= 2 ? dai + 1 : 0; if (dai === 5) return "5 đôi thông"; }
  return m.reduce((t, g) => t + (g.length >> 1), 0) >= 6 ? "6 đôi" : null;
}

function thoi(tay: string[]): { gia: number; chu: string[] } {
  const m = theoBac(tay), chu: string[] = [];
  let gia = m[HEO].reduce((t, l) => t + giaHeo(l), 0);
  if (m[HEO].length) chu.push(`thối ${m[HEO].length} heo`);
  let dai = 0;
  const chot = () => { if (dai >= 3) { gia += dai >= 4 ? 5 : 3; chu.push(`thối ${dai} đôi thông`); } dai = 0; };
  for (const g of m.slice(0, HEO)) {
    if (g.length === 4) { gia += 4; chu.push("thối tứ quý"); chot(); } else if (g.length >= 2) dai++; else chot();
  }
  chot();
  return { gia, chu };
}

/** Bốn chỗ ngồi. Đông hơn bốn người thì người bét đứng dậy, người chờ lâu nhất vào thế chỗ. */
function chonGhe(p: Phong, now: number): string[] {
  const ds = conChoi(p).filter((n) => !vang(n, now));
  const co = new Set(ds.map((n) => n.id)), truoc = p.nho.tl;
  let ghe = (truoc?.ghe ?? []).filter((id) => co.has(id));
  const cho = ds.filter((n) => !ghe.includes(n.id)).sort((a, b) => a.vanCuoi - b.vanCuoi).map((n) => n.id);
  if (ghe.length === 4 && cho.length && truoc?.bet) ghe = ghe.map((id) => (id === truoc.bet ? cho.shift()! : id));
  while (ghe.length < 4 && cho.length) ghe.push(cho.shift()!);
  return ghe;
}

export function chiaTienLen(p: Phong, now: number, boBai = xao(BO_BAI)) {
  const ghe = chonGhe(p, now);
  if (ghe.length < 2) sai("Tiến lên cần ít nhất 2 người.");
  const tay = Object.fromEntries(ghe.map((id, i) => [id, xep(boBai.slice(i * 13, i * 13 + 13))]));
  const nhat = p.nho.tl?.nhat && ghe.includes(p.nho.tl.nhat) ? p.nho.tl.nhat : null;
  const nho = xep(ghe.map((id) => tay[id][0]))[0];
  p.soVan++;
  for (const id of ghe) tim(p, id).vanCuoi = p.soVan;
  const b: BanTienLen = {
    tro: "tien-len", van: p.soVan, ghe, tay, luot: nhat ?? ghe.find((id) => tay[id][0] === nho)!, luotTu: now, ban: null, cu: null,
    boLuot: [], xong: [], cong: [], phaiCo: nhat ? null : nho, chat: null, thu: {}, giaiDoan: "danh",
  };
  p.ban = b; p.nho.tl = { ghe };
  for (const id of ghe) {
    const ten = toiTrang(tay[id]);
    if (!ten) continue;
    b.luot = null;
    for (const k of ghe) if (k !== id) thuHat(p, b, k, id, 3);
    ket(p, b, now, [id, ...ghe.filter((k) => k !== id)], { ai: id, ten });
    return;
  }
}

function thuHat(p: Phong, b: BanTienLen, tu: string, den: string, lan: number) {
  const so = lan * p.cuoc;
  chung(p, tu, den, so);
  b.thu[tu] = (b.thu[tu] ?? 0) - so; b.thu[den] = (b.thu[den] ?? 0) + so;
}

const dangChoi = (b: BanTienLen, id: string) => !b.xong.includes(id) && !b.cong.includes(id);

/** Người kế tiếp còn quyền đánh trong vòng, hoặc null khi vòng đã hết. */
function keTiep(b: BanTienLen, tu: string): string | null {
  const i = b.ghe.indexOf(tu), n = b.ghe.length;
  for (let k = 1; k <= n; k++) {
    const id = b.ghe[(i + k) % n];
    if (id === b.ban?.ai) return null;
    if (dangChoi(b, id) && !b.boLuot.includes(id)) return id;
  }
  return null;
}

function chuyenLuot(p: Phong, b: BanTienLen, tu: string, now: number) {
  let sau = keTiep(b, tu);
  if (!sau) {
    const chuVong = b.ban!.ai;
    chotChat(p, b);
    b.ban = null; b.cu = null; b.boLuot = [];
    // Người thắng vòng đã hết bài thì người ngồi kế được đi (hưởng sái).
    sau = dangChoi(b, chuVong) ? chuVong : b.ghe.map((_, k) => b.ghe[(b.ghe.indexOf(chuVong) + k + 1) % b.ghe.length]).find((id) => dangChoi(b, id))!;
  }
  b.luot = sau; b.luotTu = now;
}

function chotChat(p: Phong, b: BanTienLen) {
  if (!b.chat) return;
  thuHat(p, b, b.chat.tu, b.chat.den, b.chat.tien);
  tim(p, b.chat.den).dem.chat++; tim(p, b.chat.tu).dem.biChat++;
  b.chat = null;
}

export function danhTienLen(p: Phong, b: BanTienLen, ai: string, la: string[], now: number) {
  if (b.giaiDoan !== "danh") sai("Ván này xong rồi.");
  if (!b.ghe.includes(ai) || !dangChoi(b, ai)) sai("Bạn không còn bài trong ván này.");
  const tay = b.tay[ai];
  const bo = nhanBo(la) ?? sai("Mấy lá này chưa thành bộ.");
  if (!la.every((l) => tay.includes(l))) sai("Bài này không có trong tay bạn.");
  const cu = b.ban?.bo ?? null;
  // Bốn đôi thông được chặt không cần vòng: khác lượt hay đã bỏ lượt vẫn chặt được.
  const chatNgang = bo.kieu === "thong" && bo.dai >= 4 && !!cu && b.ban!.ai !== ai && biChatDuoc(cu);
  if (b.luot !== ai && !chatNgang) sai("Chưa tới lượt bạn.");
  if (!chanDuoc(bo, cu)) sai("Bộ này không chặn được.");
  if (b.phaiCo && !la.includes(b.phaiCo)) sai("Ván đầu phải đánh kèm lá nhỏ nhất.");
  if (cu && biChatDuoc(cu) && (bo.kieu !== cu.kieu || cu.kieu === "thong" || cu.kieu === "tuquy")) {
    // Chặt chồng: người bị chặt sau cùng chịu hết.
    b.chat = { tu: b.ban!.ai, den: ai, tien: (b.chat?.tien ?? 0) + giaBo(cu) };
    bao(p, `${tim(p, ai).ten} chặt ${tenBo(cu)} của ${tim(p, b.ban!.ai).ten}!`, now, ai);
  }
  b.phaiCo = null;
  b.tay[ai] = tay.filter((l) => !la.includes(l));
  b.cu = cu; b.ban = { bo, ai };
  b.boLuot = b.boLuot.filter((x) => x !== ai);
  if (!b.tay[ai].length) {
    b.xong.push(ai);
    if (b.xong.length === 1) b.cong = b.ghe.filter((id) => id !== ai && b.tay[id].length === 13);
    const con = b.ghe.filter((id) => dangChoi(b, id));
    if (con.length <= 1) return tinhTien(p, b, now, con);
  }
  chuyenLuot(p, b, ai, now);
}

export function boTienLen(p: Phong, b: BanTienLen, ai: string, now: number) {
  if (b.giaiDoan !== "danh" || b.luot !== ai) sai("Chưa tới lượt bạn.");
  if (!b.ban) sai("Bạn được đi trước, đánh một bộ đi.");
  b.boLuot.push(ai);
  chuyenLuot(p, b, ai, now);
}

function tinhTien(p: Phong, b: BanTienLen, now: number, con: string[]) {
  chotChat(p, b);
  const hang = [...b.xong, ...con, ...b.cong], nhat = hang[0], n = b.ghe.length;
  const ghi: Record<string, string> = {};
  for (const id of b.cong) { thuHat(p, b, id, nhat, 3); tim(p, id).dem.cong++; ghi[id] = "cóng"; }
  const bet = hang[n - 1], ba = hang[2];
  if (!b.cong.length) thuHat(p, b, bet, nhat, n === 2 ? 1 : 2);
  if (n === 4 && !b.cong.includes(ba)) thuHat(p, b, ba, hang[1], 1);
  for (const id of [...b.cong, ...con]) {
    const t = thoi(b.tay[id]);
    if (!t.gia) continue;
    thuHat(p, b, id, nhat, t.gia);
    ghi[id] = [ghi[id], ...t.chu].filter(Boolean).join(", ");
  }
  ket(p, b, now, hang, undefined, ghi);
}

function ket(p: Phong, b: BanTienLen, now: number, hang: string[], trang?: { ai: string; ten: string }, ghi: Record<string, string> = {}) {
  tim(p, hang[0]).dem.nhat++;
  b.giaiDoan = "het"; b.luot = null; b.hetLuc = now;
  b.ket = { hang, cong: b.cong, trang, thu: b.thu, ghi };
  p.nho.tl = { ghe: b.ghe, nhat: hang[0], bet: hang[hang.length - 1] };
}

export function hanTienLen(p: Phong, b: BanTienLen, now: number): number {
  const n = b.luot ? tim(p, b.luot) : null;
  return b.luotTu + (n?.roi ? 1_200 : n && vang(n, now) ? 6_000 : GIAY_LUOT);
}

/** Bài máy đánh: đi bộ dài có lá nhỏ, chặn bằng bộ nhỏ nhất, giữ heo tới gần cuối. */
export function mayTienLen(b: BanTienLen, ai: string): string[] | null {
  const tay = b.tay[ai];
  const ds = lietKe(tay, b.ban?.bo ?? null).filter((x) => !b.phaiCo || x.la.includes(b.phaiCo));
  if (!ds.length) return null;
  const xong = ds.find((x) => x.la.length === tay.length);
  if (xong) return xong.la;
  const nang = (x: Bo) => (x.kieu === "tuquy" || x.kieu === "thong" || laHeo(x) ? 1 : 0);
  if (!b.ban) return ds.sort((x, y) => nang(x) - nang(y) || tri(x.la[0]) - tri(y.la[0]) || y.la.length - x.la.length)[0].la;
  const nhe = ds.filter((x) => !nang(x) || biChatDuoc(b.ban!.bo)).sort((x, y) => x.cao - y.cao);
  if (nhe.length) return nhe[0].la;
  const sapHet = b.ghe.some((id) => id !== ai && dangChoi(b, id) && b.tay[id].length <= 4);
  return tay.length <= 6 || sapHet ? ds.sort((x, y) => x.cao - y.cao)[0].la : null;
}

export function nhipTienLen(p: Phong, b: BanTienLen, now: number): boolean {
  if (b.giaiDoan !== "danh" || !b.luot) return false;
  const n = tim(p, b.luot);
  if (n.may) {
    if (now - b.luotTu < 1_400) return false;
    const la = mayTienLen(b, n.id);
    if (la) danhTienLen(p, b, n.id, la, now); else boTienLen(p, b, n.id, now);
    return true;
  }
  if (now < hanTienLen(p, b, now)) return false;
  if (b.ban) boTienLen(p, b, n.id, now); else danhTienLen(p, b, n.id, [b.tay[n.id][0]], now);
  return true;
}
