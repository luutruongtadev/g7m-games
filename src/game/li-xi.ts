import { bao, conChoi, maNgau, ngau, tim } from "./chung";
import { sai, type MauBao, type Phong } from "./kieu";

export const MAU: MauBao[] = ["hen", "lon", "luong", "loc"];

/** Chia ngẫu nhiên `tong` hạt cho `n` bao, bao nào cũng có ít nhất một phần năm mức trung bình. */
export function henXui(tong: number, n: number): number[] {
  const san = Math.max(1, Math.floor(tong / n / 5));
  let con = tong - san * n;
  const can = Array.from({ length: n }, () => 1 + ngau(100)), t = can.reduce((a, b) => a + b, 0);
  const ra = can.map((c) => { const x = Math.floor((con * c) / t); return san + x; });
  con = tong - ra.reduce((a, b) => a + b, 0);
  ra[ngau(n)] += con;
  return ra;
}

export function guiLiXi(p: Phong, tu: string, h: { mau: MauBao; cho: string[]; so: number; loi: string; henXui: boolean }, now: number) {
  const nguoi = tim(p, tu);
  const cho = [...new Set(h.cho)].filter((id) => id !== tu && conChoi(p).some((n) => n.id === id));
  if (!cho.length) sai("Chọn người nhận đã.");
  if (!MAU.includes(h.mau) || !Number.isInteger(h.so) || h.so < 1 || h.so > 500) sai("Bao lì xì này không gửi được.");
  const tong = h.so * cho.length;
  if (tong > nguoi.hat) sai(`Bạn còn ${nguoi.hat} hạt, không đủ ${tong} hạt.`);
  const loi = String(h.loi ?? "").trim().slice(0, 48) || "Chúc mừng năm mới";
  nguoi.hat -= tong;
  const dot = maNgau(6), chia = h.henXui ? henXui(tong, cho.length) : cho.map(() => h.so);
  cho.forEach((id, i) => p.bao.push({ id: maNgau(8), dot, tu, mau: h.mau, loi, so: chia[i], cho: h.henXui ? cho : [id], luc: now }));
  // Giữ tối đa 60 bao: bỏ bớt bao đã mở lâu nhất, không bao giờ bỏ bao chưa mở.
  while (p.bao.length > 60) { const i = p.bao.findIndex((b) => b.nguoi); if (i < 0) break; p.bao.splice(i, 1); }
  bao(p, `${nguoi.ten} lì xì ${cho.length === 1 ? tim(p, cho[0]).ten : `${cho.length} người`}!`, now, tu);
}

export const moDuoc = (p: Pick<Phong, "bao">, id: string) =>
  p.bao.filter((b) => !b.nguoi && b.cho.includes(id) && !p.bao.some((x) => x.dot === b.dot && x.nguoi === id));

export function haiLiXi(p: Phong, ai: string, id: string) {
  const b = p.bao.find((x) => x.id === id) ?? sai("Bao này không còn trên cành.");
  if (b.nguoi) sai("Có người hái mất rồi!");
  if (!moDuoc(p, ai).includes(b)) sai(b.cho.includes(ai) ? "Đợt này bạn hái rồi." : "Bao này không phải của bạn.");
  b.nguoi = ai; tim(p, ai).hat += b.so;
}

/** Bao gửi cho người đã rời chiếu thì trả lại người gửi. */
export function thuHoi(p: Phong) {
  const con = new Set(conChoi(p).map((n) => n.id));
  p.bao = p.bao.filter((b) => {
    if (b.nguoi || b.cho.some((id) => con.has(id) && moDuoc(p, id).includes(b))) return true;
    const n = p.nguoi.find((x) => x.id === b.tu); if (n) n.hat += b.so;
    return false;
  });
}
