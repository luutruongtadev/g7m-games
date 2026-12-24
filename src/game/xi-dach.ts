import { bao, BO_BAI, chonCai, chung, conChoi, tim, tranDat, vang, xao } from "./chung";
import { sai, TOI_DA, type BanXiDach, type KetXD, type LoaiXD, type Phong } from "./kieu";

/* Xì dách nhà cái. Con đủ tuổi từ 16, cái từ 15, tối đa 5 lá. */

export const TUOI_CON = 16, TUOI_CAI = 15;
export const GIAY = { dat: 25_000, rut: 45_000, cai: 60_000, nan: 20_000 };

/** Át tính 1, 10 hoặc 11 khi có từ ba lá trở xuống; từ bốn lá chỉ còn tính 1. */
export function diem(tay: string[]): number {
  const s = tay.map((l) => l.slice(0, -1));
  const at = s.filter((x) => x === "A").length;
  const nen = s.reduce((t, x) => t + (x === "A" ? 0 : "JQK".includes(x) ? 10 : +x), 0);
  let ds = [nen];
  for (let i = 0; i < at; i++) ds = ds.flatMap((t) => (tay.length <= 3 ? [t + 11, t + 10, t + 1] : [t + 1]));
  const vua = ds.filter((t) => t <= 21);
  return vua.length ? Math.max(...vua) : Math.min(...ds);
}
export function loai(tay: string[]): LoaiXD {
  if (tay.length === 2) {
    const s = tay.map((l) => l.slice(0, -1)), at = s.filter((x) => x === "A").length;
    if (at === 2) return "xi-bang";
    if (at === 1 && s.some((x) => ["10", "J", "Q", "K"].includes(x))) return "xi-dach";
  }
  if (diem(tay) > 21) return "quac";
  return tay.length >= 5 ? "ngu-linh" : "diem";
}
const HANG: Record<LoaiXD, number> = { quac: 0, diem: 1, "ngu-linh": 2, "xi-dach": 3, "xi-bang": 4 };
const NHAN: Record<LoaiXD, number> = { quac: 1, diem: 1, "ngu-linh": 2, "xi-dach": 2, "xi-bang": 3 };

/** Dương là con ăn, âm là cái ăn, trị tuyệt đối là số lần cược. */
export function soBai(con: string[], cai: string[]): number {
  const a = loai(con), b = loai(cai);
  if (HANG[a] !== HANG[b]) return HANG[a] > HANG[b] ? NHAN[a] : -NHAN[b];
  return a === "diem" ? Math.sign(diem(con) - diem(cai)) : 0;
}

export function moXiDach(p: Phong, now: number) {
  const cai = chonCai(p, now);
  const ghe = conChoi(p).filter((n) => n.id !== cai && !vang(n, now)).slice(0, TOI_DA["xi-dach"] - 1).map((n) => n.id);
  if (!ghe.length) sai("Xì dách cần ít nhất 2 người.");
  p.soVan++;
  const dat = Object.fromEntries(ghe.map((id) => [id, Math.min(p.nho.datXD[id] ?? p.cuoc, tranDat(tim(p, id)))]));
  p.ban = { tro: "xi-dach", van: p.soVan, cai, ghe, giaiDoan: "dat", dat, san: ghe.filter((id) => tim(p, id).may), bo: [], tay: {}, xong: [], ket: {}, tu: now, mayLuc: now };
}

export function datXiDach(p: Phong, b: BanXiDach, ai: string, so: number, now: number) {
  if (b.giaiDoan !== "dat") sai("Chia bài rồi, không đổi hạt được nữa.");
  if (!b.ghe.includes(ai)) sai("Bạn đang làm cái.");
  if (!Number.isInteger(so) || so < 5 || so > 200 || so > tranDat(tim(p, ai))) sai("Số hạt này không đặt được.");
  b.dat[ai] = so; p.nho.datXD[ai] = so;
  if (!b.san.includes(ai)) b.san.push(ai);
  if (b.san.length === b.ghe.length) chiaXiDach(p, b, now);
}

export function chiaXiDach(p: Phong, b: BanXiDach, now: number, boBai = xao(BO_BAI)) {
  if (b.giaiDoan !== "dat") sai("Ván này chia rồi.");
  b.bo = [...boBai];
  for (const id of [...b.ghe, b.cai]) b.tay[id] = b.bo.splice(0, 2);
  b.giaiDoan = "rut"; b.tu = now; b.mayLuc = now;
  if (HANG[loai(b.tay[b.cai])] >= 3) { bao(p, `${tim(p, b.cai).ten} có ${loai(b.tay[b.cai]) === "xi-bang" ? "xì bàng" : "xì dách"}!`, now, b.cai); return xetHet(p, b, now); }
  for (const id of b.ghe) if (HANG[loai(b.tay[id])] >= 3) {
    tim(p, id).dem.xiDach++;
    bao(p, `${tim(p, id).ten} có ${loai(b.tay[id]) === "xi-bang" ? "xì bàng" : "xì dách"}!`, now, id);
    b.xong.push(id); xetMot(p, b, id);
  }
  quaCai(b, p, now);
}

function xetMot(p: Phong, b: BanXiDach, id: string) {
  if (b.ket[id]) return;
  const lan = soBai(b.tay[id], b.tay[b.cai]), so = lan * b.dat[id];
  const k: KetXD = { ket: lan > 0 ? "an" : lan < 0 ? "thua" : "hue", so, loai: loai(b.tay[id]), diem: diem(b.tay[id]) };
  b.ket[id] = k;
  if (k.loai === "quac") tim(p, id).dem.quac++;
  if (k.loai === "ngu-linh") tim(p, id).dem.nguLinh++;
  if (so > 0) chung(p, b.cai, id, so); else chung(p, id, b.cai, -so);
}
function xetHet(p: Phong, b: BanXiDach, now: number) {
  for (const id of b.ghe) xetMot(p, b, id);
  if (loai(b.tay[b.cai]) === "quac") tim(p, b.cai).dem.quac++;
  if (loai(b.tay[b.cai]) === "ngu-linh") tim(p, b.cai).dem.nguLinh++;
  b.giaiDoan = "het"; b.hetLuc = now;
}
function quaCai(b: BanXiDach, p: Phong, now: number) {
  if (b.giaiDoan !== "rut" || b.ghe.some((id) => !b.xong.includes(id))) return;
  if (b.ghe.every((id) => b.ket[id])) { b.giaiDoan = "het"; b.hetLuc = now; return; }
  b.giaiDoan = "cai"; b.tu = now; b.mayLuc = now;
}

const dangNan = (b: BanXiDach, id: string) => b.nan?.[id] !== undefined;
/** Giờ chung còn ít quá thì nới ra cho đủ `it` mili giây nữa. */
const noiGio = (b: BanXiDach, it: number, now: number) => { if (b.giaiDoan === "rut" || b.giaiDoan === "cai") b.tu = Math.max(b.tu, now + it - GIAY[b.giaiDoan]); };
/** `tu` là máy chủ rút giùm. Người thật tự rút thì được nặn, kết quả lá đó chờ nặn xong mới tính. */
export function rutXiDach(p: Phong, b: BanXiDach, ai: string, now: number, tu = false) {
  const laCai = ai === b.cai;
  if (laCai ? b.giaiDoan !== "cai" : b.giaiDoan !== "rut" || !b.ghe.includes(ai) || b.xong.includes(ai)) sai("Chưa rút được lúc này.");
  if (dangNan(b, ai)) sai("Nặn xong lá này đã.");
  const tay = b.tay[ai];
  if (tay.length >= 5 || diem(tay) > 21) sai("Không rút thêm được nữa.");
  tay.push(b.bo.shift()!);
  if (tu || tim(p, ai).may) return chotRut(p, b, ai, now);
  (b.nan ??= {})[ai] = now; noiGio(b, GIAY.nan + 10_000, now);
}
export function nanXong(p: Phong, b: BanXiDach, ai: string, now: number) {
  if (!dangNan(b, ai)) return;
  delete b.nan![ai]; noiGio(b, 15_000, now); chotRut(p, b, ai, now);
}
function chotRut(p: Phong, b: BanXiDach, ai: string, now: number) {
  const tay = b.tay[ai], laCai = ai === b.cai, het = tay.length >= 5 || diem(tay) > 21;
  if (laCai) { if (het) xetHet(p, b, now); else b.tu = now; } else if (het) { b.xong.push(ai); quaCai(b, p, now); }
}
export function danXiDach(p: Phong, b: BanXiDach, ai: string, now: number) {
  if (b.giaiDoan !== "rut" || !b.ghe.includes(ai) || b.xong.includes(ai)) sai("Chưa dằn được lúc này.");
  if (dangNan(b, ai)) sai("Nặn xong lá này đã.");
  if (diem(b.tay[ai]) < TUOI_CON) sai("Chưa đủ 16 điểm, phải rút thêm.");
  b.xong.push(ai); quaCai(b, p, now);
}
/** Cái đủ 15 điểm thì được xét từng nhà, hoặc xét hết (`id` là null). */
export function xetXiDach(p: Phong, b: BanXiDach, ai: string, id: string | null, now: number) {
  if (ai !== b.cai || b.giaiDoan !== "cai") sai("Chưa tới lúc xét bài.");
  if (dangNan(b, ai)) sai("Nặn xong lá này đã.");
  if (diem(b.tay[ai]) < TUOI_CAI) sai("Cái chưa đủ 15 điểm, phải rút thêm.");
  if (id === null) return xetHet(p, b, now);
  if (!b.ghe.includes(id) || b.ket[id]) sai("Nhà này xét rồi.");
  xetMot(p, b, id); b.tu = now;
  if (b.ghe.every((x) => b.ket[x])) { b.giaiDoan = "het"; b.hetLuc = now; }
}

export function nhipXiDach(p: Phong, b: BanXiDach, now: number): boolean {
  const vangMat = (id: string) => vang(tim(p, id), now);
  if (b.giaiDoan === "dat") {
    const cai = tim(p, b.cai);
    const nguoi = b.ghe.filter((id) => !b.san.includes(id) && !vangMat(id));
    if (now - b.tu < (nguoi.length ? GIAY.dat : cai.may || cai.roi ? 2_500 : GIAY.dat)) return false;
    chiaXiDach(p, b, now); return true;
  }
  const tuDong = (id: string, tuoi: number) => { if (diem(b.tay[id]) < tuoi) rutXiDach(p, b, id, now, true); else if (id === b.cai) xetXiDach(p, b, id, null, now); else danXiDach(p, b, id, now); };
  // Nặn lâu quá, hay đang nặn mà tắt máy, thì coi như đã mở lá đó ra.
  const tre = Object.entries(b.nan ?? {}).find(([id, tu]) => now - tu > GIAY.nan || (vangMat(id) && now - tu > 3_000));
  if (tre) { nanXong(p, b, tre[0], now); return true; }
  if (b.giaiDoan === "rut") {
    const qua = now - b.tu > GIAY.rut;
    const id = b.ghe.find((x) => !b.xong.includes(x) && !dangNan(b, x) && (qua || tim(p, x).may || tim(p, x).roi || (vangMat(x) && now - b.tu > 8_000)));
    if (!id || (!qua && now - b.mayLuc < 1_100)) return false;
    b.mayLuc = now; tuDong(id, tim(p, id).may ? 17 : TUOI_CON); return true;
  }
  if (b.giaiDoan === "cai" && !dangNan(b, b.cai)) {
    const c = tim(p, b.cai);
    if (now - b.tu > GIAY.cai || ((c.may || vang(c, now)) && now - b.tu > 1_500)) { tuDong(b.cai, c.may ? 17 : TUOI_CAI); return true; }
  }
  return false;
}
