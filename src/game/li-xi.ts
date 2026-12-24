import { maNgau, ngau, xao } from "./chung";
import { sai, type MauBao } from "./kieu";
import type { Mat } from "@/art/nguoi";
import { maNganHang, tenNganHang } from "./ngan-hang";
import { BIN_MOMO, docSdt, ganTien, laMaMomo, laVietQR, linkBidv, qrTaiKhoan, taiKhoan } from "./vietqr";

/* Lì xì tiền thật: người lì xì gói sẵn các bao, cả nhà quét chung một mã, mỗi người mở một bao
   và đưa mã nhận tiền của mình cho người lì xì chuyển. App không giữ và không chuyển tiền. */

export const MAU: MauBao[] = ["lon", "hen", "luong", "loc"];
export const TOI_THIEU = 2_000, TOI_DA_TONG = 50_000_000, TOI_DA_BAO = 50;

/** Chỗ nhận tiền: ảnh mã QR, tài khoản ngân hàng, hoặc số MoMo để người lì xì tự gõ. */
export type Nhan = { kieu: "qr"; qr: string } | { kieu: "nh"; bin: string; stk: string } | { kieu: "sdt"; sdt: string };
export type NguoiNhan = { id: string; khoa: string; ten: string; mat: Mat; so: number; /** Chưa có là chưa đưa chỗ nhận tiền. */ nhan?: Nhan; luc: number; chuyen?: number; /** Người nhận tự báo tiền đã vô. */ toi?: number };
export type DotLiXi = {
  ma: string; v: number; khoa: string; ten: string; mat: Mat; mau: MauBao; loi: string;
  tong: number; so: number; hen: boolean; /** Các bao chưa mở, đã xáo. */ con: number[]; nguoi: NguoiNhan[]; dong: boolean; tao: number;
};
export type HanhLiXi =
  | { t: "mo"; ten: string; mat: Mat; nhan?: Nhan; khoa: string } | { t: "doi-nhan"; nhan: Nhan } | { t: "da-toi" }
  | { t: "chuyen"; ai: string; roi: boolean } | { t: "thu"; ai: string } | { t: "dong"; dong: boolean };

/** Chia ngẫu nhiên `tong` phần cho `n` bao. Bao nào cũng có ít nhất `itNhat` và ít nhất một phần năm mức trung bình. */
export function henXui(tong: number, n: number, itNhat = 1): number[] {
  const san = Math.max(itNhat, Math.floor(tong / n / 5)), con = tong - san * n;
  const can = Array.from({ length: n }, () => 1 + ngau(100)), t = can.reduce((a, b) => a + b, 0);
  const ra = can.map((c) => san + Math.floor((con * c) / t));
  ra[ngau(n)] += tong - ra.reduce((a, b) => a + b, 0);
  return ra;
}
/** Chia theo nghìn đồng cho dễ chuyển. Chia đều mà lẻ thì vài bao hơn một nghìn. */
export function chiaTien(tong: number, so: number, hen: boolean): number[] {
  const k = tong / 1_000;
  const ra = hen ? henXui(k, so, TOI_THIEU / 1_000) : Array.from({ length: so }, (_, i) => Math.floor(k / so) + (i < k % so ? 1 : 0));
  return xao(ra).map((x) => x * 1_000);
}
/** Lý do chưa gói được, hoặc null nếu ổn. Dùng chung cho màn hình và máy chủ. */
export function loiGoi(tong: number, so: number): string | null {
  if (!Number.isInteger(so) || so < 1 || so > TOI_DA_BAO) return `Từ 1 tới ${TOI_DA_BAO} bao`;
  if (!Number.isInteger(tong) || tong <= 0) return "Nhập số tiền";
  if (tong % 1_000) return "Tiền chẵn nghìn giúp nhé";
  if (tong > TOI_DA_TONG) return "Tối đa 50 triệu một đợt";
  return tong < so * TOI_THIEU ? "Mỗi bao ít nhất 2.000đ" : null;
}

const chu = (x: unknown, dai: number) => String(x ?? "").replace(/\s+/g, " ").trim().slice(0, dai);
const MAT: Mat[] = ["ong", "ba", "bo", "me", "chi", "anh", "ti", "na"];
const docMat = (x: unknown): Mat => (MAT.includes(x as Mat) ? (x as Mat) : "anh");

export function taoDot(h: Record<string, unknown>, now: number): DotLiXi {
  const ten = chu(h.ten, 14) || sai("Cho cả nhà biết ai lì xì đã."), tong = Number(h.tong), so = Number(h.so), hen = !!h.hen;
  const loi = loiGoi(tong, so); if (loi) sai(`${loi}.`);
  return {
    ma: maNgau(10), v: 1, khoa: maNgau(24), ten, mat: docMat(h.mat), mau: MAU.includes(h.mau as MauBao) ? (h.mau as MauBao) : "lon", loi: chu(h.loi, 48) || "Chúc mừng năm mới",
    tong, so, hen, con: chiaTien(tong, so, hen), nguoi: [], dong: false, tao: now,
  };
}

function docNhan(x: unknown): Nhan {
  const n = (x ?? {}) as { kieu?: string; sdt?: unknown; qr?: unknown; bin?: unknown; stk?: unknown };
  if (n.kieu === "qr") { const qr = String(n.qr ?? ""); if (!laVietQR(qr) && !laMaMomo(qr)) sai("Ảnh này không phải mã nhận tiền MoMo hay ngân hàng."); return { kieu: "qr", qr }; }
  if (n.kieu === "nh") { const bin = String(n.bin ?? ""); if (!tenNganHang(bin)) sai("Chọn ngân hàng giúp nhé."); return { kieu: "nh", bin, stk: docStk(n.stk) ?? sai("Số tài khoản chưa đúng.") }; }
  return { kieu: "sdt", sdt: docSdt(n.sdt) ?? sai("Số MoMo chưa đúng, gồm 10 số.") };
}
export function docStk(x: unknown): string | null { const s = String(x ?? "").replace(/[\s.\-]/g, "").toUpperCase(); return /^[0-9A-Z]{5,19}$/.test(s) ? s : null; }
/** Cùng một nơi nhận tiền thì chỉ được một bao. */
const noiNhan = (n: Nhan) => (n.kieu === "sdt" ? `${BIN_MOMO}:${n.sdt}` : n.kieu === "nh" ? `${n.bin}:${n.stk}` : laVietQR(n.qr) ? taiKhoan(n.qr) : n.qr);
function trung(d: DotLiXi, n: Nhan, tru?: string) {
  const k = noiNhan(n);
  return d.nguoi.find((x) => x.id !== tru && x.nhan && noiNhan(x.nhan) === k);
}
/** Tên ngắn của chỗ nhận tiền, để người lì xì nhận ra. */
function tenNoi(n: Nhan): string {
  if (n.kieu === "sdt") return `MoMo ${n.sdt.replace(/(\d{4})(\d{3})(\d+)/, "$1 $2 $3")}`;
  const [bin, stk] = n.kieu === "nh" ? [n.bin, n.stk] : laVietQR(n.qr) ? taiKhoan(n.qr).split(":") : [BIN_MOMO, ""];
  return bin === BIN_MOMO || bin === "momo" || stk.startsWith("99MM") ? "Mã MoMo" : tenNganHang(bin) ?? "Mã ngân hàng";
}

/** Mở một bao. Gửi lại cùng `khoa` (mạng chập chờn) thì trả đúng bao đã mở, không tốn bao mới. */
export function moBao(d: DotLiXi, h: Extract<HanhLiXi, { t: "mo" }>, now: number): { nguoi: NguoiNhan; moi: boolean } {
  const khoa = String(h.khoa ?? ""); if (!/^[a-z0-9]{24}$/.test(khoa)) sai("Tải lại trang rồi mở lại nhé.");
  const cu = d.nguoi.find((n) => n.khoa === khoa); if (cu) return { nguoi: cu, moi: false };
  const ten = chu(h.ten, 14) || sai("Ghi tên để người lì xì biết ai."), nhan = h.nhan ? docNhan(h.nhan) : undefined;
  if (nhan && trung(d, nhan)) sai("Chỗ nhận tiền này có bao rồi, mỗi người một bao thôi.");
  if (d.dong) sai(`${d.ten} ngưng phát rồi.`);
  if (!d.con.length) sai("Hết bao mất rồi!");
  const nguoi: NguoiNhan = { id: maNgau(8), khoa, ten, mat: docMat(h.mat), so: d.con.shift()!, nhan, luc: now };
  d.nguoi.push(nguoi);
  return { nguoi, moi: true };
}

export type Vai = { t: "chu" } | { t: "nhan"; id: string } | { t: "khach" };
export function timVai(d: DotLiXi, dau: string): Vai {
  const [id, khoa] = dau.split(".");
  if (!khoa) return { t: "khach" };
  if (id === "chu") return khoa === d.khoa ? { t: "chu" } : { t: "khach" };
  return d.nguoi.some((n) => n.id === id && n.khoa === khoa) ? { t: "nhan", id } : { t: "khach" };
}

export function xuLyLiXi(d: DotLiXi, vai: Vai, h: Exclude<HanhLiXi, { t: "mo" }>, now: number) {
  const tim = (id: string) => d.nguoi.find((n) => n.id === id) ?? sai("Không thấy người này.");
  if (h.t === "doi-nhan") {
    if (vai.t !== "nhan") return sai("Bạn chưa mở bao nào.");
    const n = tim(vai.id), nhan = docNhan(h.nhan);
    if (n.chuyen) sai("Tiền chuyển rồi, không đổi được nữa.");
    if (trung(d, nhan, n.id)) sai("Chỗ nhận tiền này có người dùng rồi.");
    n.nhan = nhan; return;
  }
  if (h.t === "da-toi") {
    if (vai.t !== "nhan") return sai("Chỉ người nhận mới báo được.");
    // Người lì xì chuyển mà quên đánh dấu thì đánh dấu giùm luôn.
    const n = tim(vai.id); n.toi ??= now; n.chuyen ??= now; return;
  }
  if (vai.t !== "chu") return sai("Chỉ người lì xì làm được việc này.");
  if (h.t === "chuyen") { const n = tim(h.ai); if (n.toi) sai(`${n.ten} báo nhận được tiền rồi.`); n.chuyen = h.roi ? now : undefined; return; }
  if (h.t === "dong") { d.dong = !!h.dong; return; }
  if (h.t === "thu") {
    const n = tim(h.ai); if (n.chuyen) sai("Tiền chuyển rồi, không thu lại được.");
    d.nguoi = d.nguoi.filter((x) => x !== n); d.con = xao([...d.con, n.so]); return;
  }
  sai("Không hiểu thao tác này.");
}

/** `qr`: mã đã gắn số tiền. `goc`: mã y nguyên người nhận đưa, dùng khi app không chịu mã đã gắn. Bằng nhau nghĩa là không gắn được. */
export type XemNguoi = { id: string; ten: string; mat: Mat; so: number | null; chuyen: boolean; daToi: boolean; noi?: string; soNhan?: string; /** Số MoMo, để mở app chuyển thẳng. */ momo?: string; /** Mã này quét được bằng app nào. */ quet?: "momo" | "ngan-hang" | "ca-hai"; /** Link mở app BIDV, thêm trang quay về rồi mới dùng, xem `linkBidv`. */ bidv?: string; qr?: string; goc?: string };
export type XemDot = {
  v: number; ma: string; ten: string; mat: Mat; mau: MauBao; loi: string; so: number; con: number; hen: boolean; dong: boolean;
  vai: Vai["t"]; toi: XemNguoi | null; nguoi: XemNguoi[]; tong: number | null; daChuyen: number | null;
};
/** Số điện thoại và mã nhận tiền chỉ người lì xì và chính người đó thấy. Số tiền của nhau thì mở bao xong mới thấy. */
export function xemDot(d: DotLiXi, vai: Vai): XemDot {
  const laChu = vai.t === "chu";
  const kin = (n: NguoiNhan): XemNguoi => {
    const x = { id: n.id, ten: n.ten, mat: n.mat, so: n.so, chuyen: !!n.chuyen, daToi: !!n.toi }, h = n.nhan;
    if (!h) return x;
    const goc = h.kieu === "sdt" ? qrTaiKhoan(BIN_MOMO, h.sdt) : h.kieu === "nh" ? qrTaiKhoan(h.bin, h.stk) : h.qr;
    const [bin, stk] = laVietQR(goc) ? taiKhoan(goc).split(":") : ["", ""], momo = (bin === BIN_MOMO && docSdt(stk)) || undefined, ma = momo ? "momo" : maNganHang(bin);
    return { ...x, noi: tenNoi(h), soNhan: h.kieu === "nh" ? h.stk : momo, momo, bidv: ma && linkBidv(`${stk}@${ma}`, n.so, `Li xi ${d.ten}`), quet: h.kieu === "sdt" ? "ngan-hang" : !laVietQR(goc) || bin === "momo" ? "momo" : "ca-hai", goc, qr: laVietQR(goc) ? ganTien(goc, n.so, `Li xi ${d.ten}`) : goc };
  };
  const toi = vai.t === "nhan" ? d.nguoi.find((n) => n.id === vai.id) : undefined;
  return {
    v: d.v, ma: d.ma, ten: d.ten, mat: d.mat, mau: d.mau, loi: d.loi, so: d.so, con: d.con.length, hen: d.hen, dong: d.dong, vai: vai.t, toi: toi ? kin(toi) : null,
    nguoi: d.nguoi.map((n) => (laChu ? kin(n) : { id: n.id, ten: n.ten, mat: n.mat, so: toi ? n.so : null, chuyen: !!n.chuyen, daToi: !!n.toi })),
    tong: laChu ? d.tong : null, daChuyen: laChu ? d.nguoi.reduce((t, n) => t + (n.chuyen ? n.so : 0), 0) : null,
  };
}
export const tien = (n: number) => `${String(n).replace(/\B(?=(\d{3})+$)/g, ".")}đ`;

const CHU_SO = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
function docBa(n: number, du: boolean): string[] {
  const tram = Math.floor(n / 100), chuc = Math.floor(n / 10) % 10, le = n % 10, ra: string[] = [];
  if (tram || du) ra.push(CHU_SO[tram], "trăm");
  if (chuc === 1) ra.push("mười"); else if (chuc) ra.push(CHU_SO[chuc], "mươi"); else if (le && (tram || du)) ra.push("lẻ");
  if (le) ra.push(le === 1 && chuc > 1 ? "mốt" : le === 4 && chuc > 1 ? "tư" : le === 5 && chuc ? "lăm" : CHU_SO[le]);
  return ra;
}
/** Đọc số tiền thành chữ, chẵn nghìn, như in trên tờ tiền. */
export function docTien(n: number): string {
  const trieu = Math.floor(n / 1e6), nghin = Math.floor((n % 1e6) / 1e3);
  const s = [...(trieu ? [...docBa(trieu, false), "triệu"] : []), ...(nghin ? [...docBa(nghin, trieu > 0), "nghìn"] : []), "đồng"].join(" ");
  return s[0].toUpperCase() + s.slice(1);
}
