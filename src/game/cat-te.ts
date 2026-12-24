import { bao, BO_BAI, chung, ngau, tim, vang, xao, xepGhe } from "./chung";
import { sai, type BanCatTe, type KetCatTe, type Phong } from "./kieu";

/* Cát tê (bài tùng). Mỗi người 6 lá, át lớn nhất, 2 nhỏ nhất, không có chất chủ.
   Bốn vòng đầu ai ăn được vòng nào thì có tùng, trắng tay là gục tùng.
   Còn 2 lá thì chưng: vòng 5 lần lượt đưa ra một lá ngửa để giành quyền chưng.
   Vòng 6 người giữ chưng sổ là xong ván: ai cũng chỉ còn một lá, không có gì để chọn nên lật ra so luôn. */

const BAC = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];
export const SO_LA = 6, VONG_TUNG = 4;
export const GIAY_CT = 30_000, GIAY_SO = 8_000;
/** Để bài nằm trên chiếu một lúc cho cả nhà coi ai ăn. Lúc sổ thì đủ cho các lá cuối lật xong. */
const GOM = 1_600, GOM_CHUNG = 2_200, GOM_CUOI = 2_000, GOM_GUC = 2_900;
/** Thời gian đổi cảnh sang chưng bài. */
export const DOI_CANH = 3_000;

export const bacCT = (l: string) => BAC.indexOf(l.slice(0, -1));
const chat = (l: string) => l.slice(-1);
/** Xếp theo chất rồi tới lớn nhỏ, vì chặn được hay không là nhờ cùng chất. */
export const xepCT = (ds: string[]) => [...ds].sort((a, b) => "bcrh".indexOf(chat(a)) - "bcrh".indexOf(chat(b)) || bacCT(a) - bacCT(b));
export const deDuoc = (la: string, cu: string) => chat(la) === chat(cu) && bacCT(la) > bacCT(cu);

const TEN_CHAT: Record<string, string> = { b: "bích", c: "chuồn", r: "rô", h: "cơ" };
export const tenLa = (l: string) => `${l.slice(0, -1)} ${TEN_CHAT[chat(l)]}`;

/** Lá đang lớn nhất vòng: cùng chất với lá đi đầu và cao nhất. Lá úp không tính. */
export function lonNhat<T extends { la: string | null; up: boolean }>(ra: T[]): (T & { la: string }) | null {
  let m: (T & { la: string }) | null = null;
  for (const r of ra) if (!r.up && r.la && (!m || deDuoc(r.la, m.la))) m = r as T & { la: string };
  return m;
}
export const soTung = (b: { an: string[] }, id: string) => b.an.slice(0, VONG_TUNG).filter((x) => x === id).length;
/** Ai đã chắc chắn gục tùng: bỏ lá vòng bốn rồi mà không giữ được vòng đó, và chưa có tùng nào. Biết liền, không cần đợi hết vòng. */
export function gucTung(b: { an: string[]; chet: string[]; ra: { ai: string; la: string | null; up: boolean }[] }): string[] {
  if (b.an.length !== VONG_TUNG - 1) return b.chet;
  const lon = lonNhat(b.ra)?.ai;
  return b.ra.filter((r) => r.ai !== lon && !soTung(b, r.ai)).map((r) => r.ai);
}
const conBai = (b: BanCatTe) => b.ghe.filter((id) => !b.chet.includes(id));

export function toiTrangCT(tay: string[]): { hang: number; cao: number; ten: string } | null {
  const cao = Math.max(...tay.map(bacCT));
  const quy = BAC.findIndex((_, k) => tay.filter((l) => bacCT(l) === k).length === 4);
  if (quy >= 0) return { hang: 3, cao: quy, ten: `tứ quý ${BAC[quy]}` };
  if (tay.every((l) => chat(l) === chat(tay[0]))) return { hang: 2, cao, ten: "6 lá cùng chất" };
  return cao < BAC.indexOf("6") ? { hang: 1, cao, ten: "6 lá dưới 6" } : null;
}

export function chiaCatTe(p: Phong, now: number, boBai = xao(BO_BAI)) {
  const ghe = xepGhe(p, now, "cat-te", p.nho.ct?.ghe);
  if (ghe.length < 2) sai("Cát tê cần ít nhất 2 người.");
  const truoc = p.nho.ct?.hang?.[0], dau = truoc && ghe.includes(truoc) ? truoc : ghe[ngau(ghe.length)];
  const tay = Object.fromEntries(ghe.map((id, i) => [id, xepCT(boBai.slice(i * SO_LA, i * SO_LA + SO_LA))]));
  p.soVan++;
  const b: BanCatTe = { tro: "cat-te", van: p.soVan, ghe, tay, an: [], ra: [], luot: dau, luotTu: now, chet: [], giaiDoan: "danh" };
  p.ban = b; p.nho.ct = { ghe };
  // Nhiều người cùng tới trắng thì tính bộ lớn nhất, bằng nhau thì ai gần người đi đầu hơn.
  let trang: { id: string; bo: NonNullable<ReturnType<typeof toiTrangCT>> } | null = null;
  for (const id of tuNguoi(ghe, dau)) {
    const bo = toiTrangCT(tay[id]);
    if (bo && (!trang || bo.hang > trang.bo.hang || (bo.hang === trang.bo.hang && bo.cao > trang.bo.cao))) trang = { id, bo };
  }
  if (trang) ket(p, b, trang.id, now, trang.bo.ten);
}

const tuNguoi = (ds: string[], id: string) => { const i = ds.indexOf(id); return [...ds.slice(i), ...ds.slice(0, i)]; };

export function danhCatTe(p: Phong, b: BanCatTe, ai: string, la: string, up: boolean, now: number) {
  if (b.giaiDoan !== "danh" || b.luot !== ai) sai("Chưa tới lượt bạn.");
  if (!b.tay[ai].includes(la)) sai("Bài này không có trong tay bạn.");
  const lon = lonNhat(b.ra);
  if (b.an.length >= VONG_TUNG) {
    // Chưng và sổ: lá nào đưa ra cũng ngửa cho cả nhà coi. Cùng chất lớn hơn thì ăn, không thì vẫn phải bỏ ra.
    if (up) sai("Chưng bài thì phải đưa ngửa, không được úp.");
  } else if (!lon && up) sai("Bạn đi đầu, phải đánh ngửa.");
  else if (lon && !up && !deDuoc(la, lon.la)) sai("Phải cùng chất và lớn hơn mới chặn được.");
  b.ra.push({ ai, la, up });
  b.tay[ai] = b.tay[ai].filter((l) => l !== la);
  b.luotTu = now;
  let con = tuNguoi(b.ghe, ai).slice(1).filter((id) => !b.chet.includes(id) && !b.ra.some((r) => r.ai === id));
  if (b.an.length === SO_LA - 1) {
    for (const id of con) { b.ra.push({ ai: id, la: b.tay[id][0], up: false }); b.tay[id] = []; }
    con = [];
  }
  if (con.length) b.luot = con[0]; else { b.luot = null; b.giaiDoan = "gom"; }
}

/** Chốt vòng vừa đánh rồi mở vòng sau. Người ăn vòng 4 chưng trước, người giữ quyền chưng sổ trước. */
function sangVong(p: Phong, b: BanCatTe, now: number) {
  const an = lonNhat(b.ra)!.ai;
  b.an.push(an); b.luotTu = now;
  if (b.an.length === VONG_TUNG) {
    b.chet = b.ghe.filter((id) => !soTung(b, id));
    for (const id of b.chet) { const d = tim(p, id).dem; d.chetTung = (d.chetTung ?? 0) + 1; }
    if (b.chet.length) bao(p, `${b.chet.map((id) => tim(p, id).ten).join(", ")} gục tùng`, now, b.chet[0]);
  }
  if (b.an.length === SO_LA || conBai(b).length === 1) return ket(p, b, an, now);
  if (b.an.length === SO_LA - 1) b.chung = b.ra;
  b.ra = [];
  if (b.an.length === VONG_TUNG) b.giaiDoan = "chung"; else { b.luot = an; b.giaiDoan = "danh"; }
}

function ket(p: Phong, b: BanCatTe, nhat: string, now: number, trang?: string) {
  const k: KetCatTe = { hang: [nhat, ...b.ghe.filter((id) => id !== nhat).sort((x, y) => soTung(b, y) - soTung(b, x))], trang, thu: {}, ghi: {} };
  for (const id of k.hang.slice(1)) {
    const lan = trang ? 3 : b.chet.includes(id) ? 2 : 1, so = lan * p.cuoc;
    chung(p, id, nhat, so);
    k.thu[id] = -so; k.thu[nhat] = (k.thu[nhat] ?? 0) + so;
    k.ghi[id] = trang ? "" : lan === 2 ? "gục tùng" : "thua chưng";
  }
  tim(p, nhat).dem.nhat++;
  b.giaiDoan = "het"; b.luot = null; b.hetLuc = now; b.ket = k;
  p.nho.ct = { ghe: b.ghe, hang: k.hang };
}

export function hanCatTe(p: Phong, b: BanCatTe, now: number): number {
  const n = b.luot ? tim(p, b.luot) : null;
  return n ? b.luotTu + (n.roi ? 1_200 : b.an.length === SO_LA - 1 ? GIAY_SO : vang(n, now) ? 6_000 : GIAY_CT) : 0;
}

/** Máy chỉ nhìn bài mình và bài trên chiếu. Chưa có tùng thì tranh bằng lá to, có rồi thì giữ lá to để chưng. */
export function mayCatTe(b: BanCatTe, ai: string): { la: string; up: boolean } {
  const tay = [...b.tay[ai]].sort((x, y) => bacCT(x) - bacCT(y)), nho = tay[0], to = tay[tay.length - 1];
  const tung = soTung(b, ai), vong = b.an.length + 1, lon = lonNhat(b.ra);
  if (!lon) return { la: tung && vong <= VONG_TUNG ? nho : to, up: false };
  const chan = tay.filter((l) => deDuoc(l, lon.la)), chot = b.ra.length === conBai(b).length - 1;
  if (!chan.length) return { la: nho, up: vong <= VONG_TUNG };
  if (tung && vong < VONG_TUNG && !(chot && bacCT(chan[0]) <= BAC.indexOf("J"))) return { la: nho, up: true };
  return { la: chot ? chan[0] : chan[chan.length - 1], up: false };
}

export function nhipCatTe(p: Phong, b: BanCatTe, now: number): boolean {
  if (b.giaiDoan === "het") return false;
  if (b.giaiDoan === "gom") {
    if (now - b.luotTu < (b.an.length === SO_LA - 1 ? GOM_CUOI : b.an.length === VONG_TUNG ? GOM_CHUNG : gucTung(b).length ? GOM_GUC : GOM)) return false;
    sangVong(p, b, now); return true;
  }
  if (b.giaiDoan === "chung") {
    if (now - b.luotTu < DOI_CANH) return false;
    b.luot = b.an[VONG_TUNG - 1]; b.luotTu = now; b.giaiDoan = "danh"; return true;
  }
  const chung = b.an.length >= VONG_TUNG;
  const n = tim(p, b.luot!);
  if (n.may ? now - b.luotTu < (chung ? 1_700 : 1_200) : now < hanCatTe(p, b, now)) return false;
  const m = mayCatTe(b, n.id), nho = [...b.tay[n.id]].sort((x, y) => bacCT(x) - bacCT(y))[0];
  // Người thật hết giờ thì chỉ bỏ ra lá nhỏ nhất, úp nếu được úp, không đánh thay.
  if (n.may) danhCatTe(p, b, n.id, m.la, m.up, now); else danhCatTe(p, b, n.id, nho, !chung && b.ra.length > 0, now);
  return true;
}
