import { sai, TOI_DA, type NguoiChoi, type Phong, type Tro } from "./kieu";

/** Số ngẫu nhiên đều trong [0, n), lấy từ crypto nên không đoán trước được. */
export function ngau(n: number): number {
  const tran = Math.floor(0x1_0000_0000 / n) * n;
  const o = new Uint32Array(1);
  do crypto.getRandomValues(o); while (o[0] >= tran);
  return o[0] % n;
}
export function xao<T>(ds: T[]): T[] {
  const a = [...ds];
  for (let i = a.length - 1; i > 0; i--) { const j = ngau(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const CHU = "abcdefghijkmnpqrstuvwxyz23456789";
export const maNgau = (n: number) => Array.from({ length: n }, () => CHU[ngau(CHU.length)]).join("");

export const BO_BAI = ["3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A", "2"].flatMap((s) => ["b", "c", "r", "h"].map((c) => s + c));

export const VANG_SAU = 25_000;
export const tim = (p: Phong, id: string): NguoiChoi => p.nguoi.find((n) => n.id === id) ?? sai("Không thấy người này trong chiếu.");
export const vang = (n: NguoiChoi, now: number) => !n.may && (!!n.roi || now - n.luc > VANG_SAU);
export const conChoi = (p: Phong) => p.nguoi.filter((n) => !n.roi);
/** Ai đang ở chiếu thì được chia bài. Người ván trước giữ nguyên chỗ, người mới vào ngồi kế. */
export function xepGhe(p: Phong, now: number, tro: Tro, cu: string[] = []): string[] {
  const ds = conChoi(p).filter((n) => !vang(n, now)).map((n) => n.id);
  return [...cu.filter((id) => ds.includes(id)), ...ds.filter((id) => !cu.includes(id))].slice(0, TOI_DA[tro]);
}

/** Chuyển hạt thắng thua giữa hai người. Luôn cân bằng, hết hạt thì ghi nợ (số âm). */
export function chung(p: Phong, tu: string, den: string, so: number) {
  if (!so || tu === den) return;
  const a = tim(p, tu), b = tim(p, den);
  a.hat -= so; a.lai -= so; b.hat += so; b.lai += so;
}
export function bao(p: Phong, chu: string, now: number, ai?: string) {
  p.tin = [...p.tin, { id: ++p.soTin, chu, ai, luc: now }].slice(-6);
}
/** Hết hạt vẫn được đặt tối đa 50, tính là mượn. */
export const tranDat = (n: NguoiChoi) => Math.max(n.hat, 50);

/** Người làm cái: giữ người cũ nếu còn, không thì chủ chiếu, không nữa thì người đầu tiên. */
export function chonCai(p: Phong, now: number): string {
  const ok = (id?: string) => !!id && p.nguoi.some((n) => n.id === id && !vang(n, now));
  if (!ok(p.nho.cai)) p.nho.cai = ok(p.chu) ? p.chu : (conChoi(p).find((n) => !vang(n, now)) ?? p.nguoi[0]).id;
  return p.nho.cai!;
}
export function nhuongCai(p: Phong, now: number) {
  const ds = conChoi(p).filter((n) => !vang(n, now));
  const i = ds.findIndex((n) => n.id === p.nho.cai);
  p.nho.cai = ds[(i + 1) % ds.length]?.id ?? p.nho.cai;
}
