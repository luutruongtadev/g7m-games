/* Mã VietQR (chuẩn EMVCo, NAPAS 247).
   Mã MoMo cũng theo chuẩn này: ngân hàng 971025, số tài khoản là số điện thoại, kèm hai mã tham chiếu riêng của MoMo (62-05, 62-06).
   Mã tự ghép từ số điện thoại chỉ quét được bằng app ngân hàng (đã thử thật với BIDV, 12/2026). Thiếu mã tham chiếu thì app MoMo
   coi như chuyển sang ngân hàng khác và báo "Tài khoản chưa được hỗ trợ". Đừng bịa mã tham chiếu, tiền có thể đi nhầm người. */
export const BIN_MOMO = "971025";

const NAPAS = "A000000727";
type O = [string, string];

export function crc(s: string): string {
  let c = 0xffff;
  for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (let k = 0; k < 8; k++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff; }
  return c.toString(16).toUpperCase().padStart(4, "0");
}
const ghep = (ds: O[]) => ds.map(([k, v]) => k + String(v.length).padStart(2, "0") + v).join("");
function tach(s: string): O[] | null {
  const ra: O[] = [];
  for (let i = 0; i < s.length;) {
    const dau = s.slice(i, i + 4); if (!/^\d{4}$/.test(dau)) return null;
    const n = +dau.slice(2), v = s.slice(i + 4, i + 4 + n); if (v.length !== n) return null;
    ra.push([dau.slice(0, 2), v]); i += 4 + n;
  }
  return ra;
}
const dong = (ds: O[]) => { const s = ghep(ds) + "6304"; return s + crc(s); };

/** Bỏ dấu, chỉ giữ chữ và số, vì nhiều ngân hàng không nhận nội dung có dấu. */
export const boDau = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/[^A-Za-z0-9 ]/g, "").replace(/ +/g, " ").trim();

export function docSdt(x: unknown): string | null {
  const s = String(x ?? "").replace(/[\s.\-()]/g, "").replace(/^(\+?84)(?=\d{9}$)/, "0");
  return /^0[35789]\d{8}$/.test(s) ? s : null;
}

export const qrTaiKhoan = (bin: string, stk: string) => dong([["00", "01"], ["01", "11"], ["38", ghep([["00", NAPAS], ["01", ghep([["00", bin], ["01", stk]])], ["02", "QRIBFTTA"]])], ["53", "704"], ["58", "VN"]]);

/** Link mở app BIDV qua dịch vụ deeplink của VietQR. `noi` dạng "số tài khoản@mã ngắn".
    Bên gọi phải thêm `&url=` (trang quay về). Thiếu nó thì dịch vụ chỉ mở app trống, không kèm người nhận và số tiền (đã đo, 12/2026). */
export const linkBidv = (noi: string, tien: number, noiDung: string) => `https://dl.vietqr.io/pay?app=bidv&ba=${encodeURIComponent(noi).replace("%40", "@")}&am=${tien}&tn=${encodeURIComponent(boDau(noiDung).slice(0, 25))}`;

/** Mã người nhận tự tải lên: phải là VietQR còn nguyên vẹn. */
export function laVietQR(s: string): boolean {
  if (s.length > 400 || !/^[\x20-\x7e]+$/.test(s) || crc(s.slice(0, -4)) !== s.slice(-4).toUpperCase()) return false;
  const nhan = tach(s)?.find(([k]) => k === "38");
  return !!nhan && !!tach(nhan[1])?.some(([k, v]) => k === "00" && v === NAPAS) && /^(\d{6}:\w+|momo:MOMOW2W\w+)$/.test(taiKhoan(s));
}

/** Mã riêng của MoMo, không theo VietQR: dùng nguyên bản, không gắn số tiền vào được. */
export function laMaMomo(s: string): boolean {
  if (s.length > 400 || !/^[\x20-\x7e]+$/.test(s)) return false;
  if (/^2\|\d+\|0\d{9}\|/.test(s)) return true;
  try { const u = new URL(s); return u.protocol === "https:" && /(^|\.)momo\.vn$/.test(u.hostname); } catch { return false; }
}

/** Tài khoản sẽ nhận tiền trong một mã VietQR, dạng "mã ngân hàng:số tài khoản".
    MoMo còn một loại mã chỉ dùng trong MoMo: ngân hàng và số tài khoản để trống, chỉ có mã tham chiếu. Loại đó trả về "momo:mã tham chiếu". */
export function taiKhoan(qr: string): string {
  const lay = (s: string, k: string) => tach(s)?.find(([x]) => x === k)?.[1] ?? "", b = lay(lay(qr, "38"), "01");
  const bin = lay(b, "00"), stk = lay(b, "01");
  return bin || stk ? `${bin}:${stk}` : `momo:${lay(lay(qr, "62"), "05")}`;
}

/** Gắn số tiền và nội dung vào một mã VietQR, thay luôn số tiền cũ nếu có. */
export function ganTien(qr: string, tien: number, noiDung: string): string {
  const o = tach(qr)!.filter(([k]) => k !== "54" && k !== "63");
  const loi: O = ["08", boDau(noiDung).slice(0, 25)];
  const phu = [...(tach(o.find(([k]) => k === "62")?.[1] ?? "") ?? []).filter(([k]) => k !== "08"), loi];
  const ra: O[] = [];
  for (const [k, v] of o) {
    if (k === "62") continue;
    ra.push([k, k === "01" ? "12" : v]);
    if (k === "53") ra.push(["54", String(tien)]);
  }
  const i = ra.findIndex(([k]) => +k > 62);
  ra.splice(i < 0 ? ra.length : i, 0, ["62", ghep(phu)]);
  return dong(ra);
}
