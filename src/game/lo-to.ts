import { bao, conChoi, ngau, tim, vang, xao } from "./chung";
import { sai, type BanLoTo, type Phong } from "./kieu";

export const NHIP_KEU = 5_000;

/** Vé 9 hàng 9 cột: mỗi hàng 5 số, mỗi cột 5 số, cột theo hàng chục (1-9, 10-19, …, 80-90). */
export function taoVe(): number[][] {
  const hang = xao([...Array(9).keys()]), cot = xao([...Array(9).keys()]);
  // Ma trận vòng có tổng hàng và cột đều bằng 5, rồi tráo từng cặp ô để hết quy luật.
  const o = Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => ((hang[r] + cot[c]) % 9 < 5 ? 1 : 0)));
  for (let i = 0; i < 400; i++) {
    const [a, b, c, d] = [ngau(9), ngau(9), ngau(9), ngau(9)];
    if (o[a][c] && o[b][d] && !o[a][d] && !o[b][c]) { o[a][c] = o[b][d] = 0; o[a][d] = o[b][c] = 1; }
  }
  const ve = Array.from({ length: 9 }, () => Array<number>(9).fill(0));
  for (let c = 0; c < 9; c++) {
    const dau = c === 0 ? 1 : c * 10, cuoi = c === 8 ? 90 : c * 10 + 9;
    const so = xao(Array.from({ length: cuoi - dau + 1 }, (_, i) => dau + i)).slice(0, 5);
    const r = [...Array(9).keys()].filter((x) => o[x][c]);
    for (let k = 0; k < 3; k++) { const kh = r.filter((x) => Math.floor(x / 3) === k); so.splice(0, kh.length).sort((x, y) => x - y).forEach((n, i) => { ve[kh[i]][c] = n; }); }
  }
  return ve;
}
export const hangDu = (ve: number[][], co: number[]) => ve.map((h) => h.filter(Boolean)).find((h) => h.every((n) => co.includes(n))) ?? null;
export const hangCho = (ve: number[][], co: number[]) => ve.map((h) => h.filter((n) => n && !co.includes(n))).filter((h) => h.length === 1).map((h) => h[0]);

export function moLoTo(p: Phong, now: number) {
  const ghe = conChoi(p).filter((n) => !vang(n, now)).map((n) => n.id);
  if (ghe.length < 2) sai("Lô tô cần ít nhất 2 người.");
  p.soVan++;
  const keu = ghe.includes(p.chu) ? p.chu : ghe[0];
  p.ban = {
    tro: "lo-to", van: p.soVan, keu, ghe, ve: Object.fromEntries(ghe.map((id) => [id, taoVe()])), mau: Object.fromEntries(ghe.map((id, i) => [id, i % 5])),
    giaiDoan: "ve", tui: xao(Array.from({ length: 90 }, (_, i) => i + 1)), daKeu: [], keTiep: 0, dung: false, hu: 0, cho: [], kinh: [], phan: {},
  };
}
export function doiVe(b: BanLoTo, ai: string) {
  if (b.giaiDoan !== "ve" || !b.ve[ai]) sai("Kêu số rồi, không đổi vé được.");
  b.ve[ai] = taoVe(); b.mau[ai] = (b.mau[ai] + 1) % 5;
}
export function keuLoTo(p: Phong, b: BanLoTo, ai: string, now: number) {
  if (ai !== b.keu && ai !== p.chu) sai("Người kêu số mới bấm được.");
  if (b.giaiDoan !== "ve") return;
  for (const id of b.ghe) { const n = tim(p, id); n.hat -= p.cuoc; n.lai -= p.cuoc; b.hu += p.cuoc; }
  b.giaiDoan = "keu"; b.keTiep = now + 1_500;
}
/** Người kêu sốt ruột thì kêu con kế luôn, nhưng chừa hơn một giây cho cả nhà dò. */
export function raLoTo(p: Phong, b: BanLoTo, ai: string, now: number) {
  if (ai !== b.keu && ai !== p.chu) sai("Người kêu số mới bấm được.");
  if (b.giaiDoan !== "keu" || b.dung || b.keTiep - now > NHIP_KEU - 1_200) return;
  b.keTiep = now;
}
export function dungLoTo(p: Phong, b: BanLoTo, ai: string, dung: boolean, now: number) {
  if (ai !== b.keu && ai !== p.chu) sai("Người kêu số mới bấm được.");
  if (b.giaiDoan !== "keu") return;
  b.dung = dung; if (!dung) b.keTiep = now + 800;
}
export function choLoTo(p: Phong, b: BanLoTo, ai: string, now: number) {
  if (b.giaiDoan !== "keu" || b.cho.includes(ai) || !b.ve[ai] || !hangCho(b.ve[ai], b.daKeu).length) return;
  b.cho.push(ai); bao(p, `${tim(p, ai).ten} chờ rồi!`, now, ai);
}
export function kinhLoTo(p: Phong, b: BanLoTo, ai: string, now: number) {
  if (b.giaiDoan !== "keu" && b.giaiDoan !== "kinh") sai("Ván này xong rồi.");
  if (!b.ve[ai]) sai("Ván này bạn không có vé.");
  if (b.kinh.some((k) => k.ai === ai)) return;
  const hang = hangDu(b.ve[ai], b.daKeu) ?? sai("Kinh hụt! Chưa đủ hàng nào.");
  b.kinh.push({ ai, hang });
  tim(p, ai).dem.kinh++;
  // Kinh trùng: chừa ba giây cho người khác cùng đủ hàng, rồi chia hũ.
  if (b.giaiDoan === "keu") { b.giaiDoan = "kinh"; b.kinhToi = now + 3_000; }
}
function chiaHu(p: Phong, b: BanLoTo, now: number) {
  const ds = b.kinh.length ? b.kinh.map((k) => k.ai) : b.ghe;
  ds.forEach((id, i) => { const so = Math.floor(b.hu / ds.length) + (i < b.hu % ds.length ? 1 : 0); const n = tim(p, id); n.hat += so; n.lai += so; b.phan[id] = so; });
  b.giaiDoan = "het"; b.hetLuc = now;
}
/** Nghỉ giữa chừng thì trả lại tiền vé. */
export function traVe(p: Phong, b: BanLoTo) {
  if (b.giaiDoan !== "keu" && b.giaiDoan !== "kinh") return;
  for (const id of b.ghe) { const n = tim(p, id); n.hat += p.cuoc; n.lai += p.cuoc; }
}
export function nhipLoTo(p: Phong, b: BanLoTo, now: number): boolean {
  if (b.giaiDoan === "ve") {
    if (!b.keTiep) { b.keTiep = now; return true; }
    const k = tim(p, b.keu);
    if ((k.may || vang(k, now)) && now - b.keTiep > 6_000) { keuLoTo(p, b, b.keu, now); return true; }
    return false;
  }
  if (b.giaiDoan === "kinh") {
    const may = b.ghe.find((id) => tim(p, id).may && !b.kinh.some((k) => k.ai === id) && hangDu(b.ve[id], b.daKeu));
    if (may) { kinhLoTo(p, b, may, now); return true; }
    if (now >= b.kinhToi!) { chiaHu(p, b, now); return true; }
    return false;
  }
  if (b.giaiDoan !== "keu" || b.dung) return false;
  const vuaKeu = b.keTiep - NHIP_KEU;
  if (now - vuaKeu > 2_200) {
    // Máy (và người mất mạng) tự dò vé, chậm hơn người một nhịp.
    const tu = b.ghe.filter((id) => tim(p, id).may || vang(tim(p, id), now));
    const du = tu.find((id) => hangDu(b.ve[id], b.daKeu));
    if (du) { kinhLoTo(p, b, du, now); return true; }
    const cho = tu.find((id) => !b.cho.includes(id) && hangCho(b.ve[id], b.daKeu).length);
    if (cho) { choLoTo(p, b, cho, now); return true; }
  }
  if (now < b.keTiep) return false;
  if (!b.tui.length) { chiaHu(p, b, now); return true; }
  b.daKeu.push(b.tui.shift()!); b.keTiep = now + NHIP_KEU;
  return true;
}
