import type { LinhVat } from "@/art/linhvat";
import { chonCai, chung, conChoi, ngau, tim, tranDat, vang } from "./chung";
import { sai, type BanBauCua, type Phong } from "./kieu";

export const CON: LinhVat[] = ["nai", "bau", "ga", "ca", "cua", "tom"];
export const GIAY_DAT = 30_000, GIAY_XOC = 2_000;

export function moBauCua(p: Phong, now: number) {
  const cai = chonCai(p, now);
  if (conChoi(p).filter((n) => !vang(n, now)).length < 2) sai("Bầu cua cần ít nhất 2 người.");
  p.soVan++;
  p.ban = { tro: "bau-cua", van: p.soVan, cai, giaiDoan: "dat", dat: {}, san: [], hot: null, ket: {}, tu: now };
}
export const tongDat = (d: BanBauCua["dat"][string] | undefined) => Object.values(d ?? {}).reduce((a, b) => a + b, 0);
/** Những người phải bấm "Đặt xong": người thật, có mặt, không làm cái. */
const conDat = (p: Phong, b: BanBauCua, now: number) => conChoi(p).filter((n) => n.id !== b.cai && !vang(n, now));

export function datBauCua(p: Phong, b: BanBauCua, ai: string, con: LinhVat, so: number) {
  if (b.giaiDoan !== "dat") sai("Đang xốc rồi, chờ ván sau nhé.");
  if (ai === b.cai) sai("Bạn làm cái, không đặt được.");
  if (!CON.includes(con) || ![5, 10, 20, 50].includes(so)) sai("Không đặt được con này.");
  if (tongDat(b.dat[ai]) + so > tranDat(tim(p, ai))) sai("Không đủ hạt.");
  (b.dat[ai] ??= {})[con] = (b.dat[ai][con] ?? 0) + so;
  b.san = b.san.filter((x) => x !== ai);
}
export function gomBauCua(b: BanBauCua, ai: string) {
  if (b.giaiDoan !== "dat") sai("Đang xốc rồi.");
  delete b.dat[ai]; b.san = b.san.filter((x) => x !== ai);
}
export function xongBauCua(p: Phong, b: BanBauCua, ai: string, now: number) {
  if (b.giaiDoan !== "dat" || ai === b.cai) return;
  if (!b.san.includes(ai)) b.san.push(ai);
  thuXoc(p, b, now);
}
/** Cả nhà đặt xong mà cái là máy hoặc đang vắng thì tự xốc. Cái có mặt thì để cái tự tay xốc. */
function thuXoc(p: Phong, b: BanBauCua, now: number): boolean {
  const con = conDat(p, b, now), cai = tim(p, b.cai);
  if (!cai.may && !vang(cai, now)) return false;
  if (!con.length || !con.every((n) => b.san.includes(n.id)) || !Object.values(b.dat).some((d) => tongDat(d))) return false;
  xoc(b, now); return true;
}
function xoc(b: BanBauCua, now: number) { b.giaiDoan = "xoc"; b.tu = now; }
export function xocBauCua(b: BanBauCua, ai: string, now: number) {
  if (ai !== b.cai) sai("Nhà cái mới được xốc.");
  if (b.giaiDoan !== "dat") return;
  if (!Object.values(b.dat).some((d) => tongDat(d))) sai("Chưa ai đặt con nào.");
  xoc(b, now);
}
/** Mỗi hột trùng con đã đặt thì cái trả một lần tiền đặt, không trùng thì cái ăn. */
export const loiBauCua = (d: BanBauCua["dat"][string], hot: LinhVat[]) =>
  CON.reduce((t, c) => { const x = d[c] ?? 0, n = hot.filter((h) => h === c).length; return t + (n ? x * n : -x); }, 0);
export function moTo(p: Phong, b: BanBauCua, now: number, hot: LinhVat[] = [0, 1, 2].map(() => CON[ngau(6)])) {
  b.hot = hot; b.giaiDoan = "mo"; b.tu = now;
  let cai = 0;
  for (const [id, d] of Object.entries(b.dat)) {
    if (!tongDat(d)) continue;
    const loi = loiBauCua(d, hot);
    b.ket[id] = loi; cai -= loi;
    if (loi > 0) { chung(p, b.cai, id, loi); tim(p, id).dem.bauCua++; } else chung(p, id, b.cai, -loi);
  }
  b.ket[b.cai] = cai;
}
export function nhipBauCua(p: Phong, b: BanBauCua, now: number): boolean {
  if (b.giaiDoan === "xoc") { if (now - b.tu < GIAY_XOC) return false; moTo(p, b, now); return true; }
  if (b.giaiDoan !== "dat") return false;
  const may = conDat(p, b, now).find((n, i) => n.may && !b.san.includes(n.id) && now - b.tu > 1_200 + i * 700);
  if (may) {
    for (let i = 1 + ngau(3); i > 0; i--) { const so = [5, 10, 10, 20][ngau(4)]; if (tongDat(b.dat[may.id]) + so <= tranDat(may)) datBauCua(p, b, may.id, CON[ngau(6)], so); }
    xongBauCua(p, b, may.id, now); return true;
  }
  if (thuXoc(p, b, now)) return true;
  const coDat = Object.values(b.dat).some((d) => tongDat(d));
  if (now - b.tu > GIAY_DAT && coDat) { xoc(b, now); return true; }
  return false;
}
