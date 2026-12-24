import type { KieuDep, Mat } from "@/art/nguoi";
import { chiaTienLen, boTienLen, danhTienLen, hanTienLen, nhipTienLen } from "./tien-len";
import { chiaCatTe, danhCatTe, hanCatTe, nhipCatTe } from "./cat-te";
import { chiaXiDach, danXiDach, datXiDach, diem, GIAY, loai, moXiDach, nanXong, nhipXiDach, rutXiDach, xetXiDach } from "./xi-dach";
import { choLoTo, doiVe, keuLoTo, kinhLoTo, moLoTo, nhipLoTo, traVe } from "./lo-to";
import { datBauCua, GIAY_DAT, gomBauCua, moBauCua, nhipBauCua, xocBauCua, xongBauCua } from "./bau-cua";
import { bao, conChoi, maNgau, ngau, nhuongCai, tim, vang } from "./chung";
import { DS_CAM, LoiLuat, sai, TEN_TRO, TOI_DA, type BanBauCua, type BanCatTe, type BanLoTo, type BanTienLen, type BanXiDach, type Cam, type ChieuMo, type Cua, type Hanh, type HinhCam, type HoSo, type KetXD, type LuotCatTe, type NguoiChoi, type Phong, type ThongKe, type TreoLiXi, type Tro, type TV } from "./kieu";

export const HAT_DAU = 300;
export const DS_MAT: Mat[] = ["ong", "ba", "bo", "me", "chi", "anh", "ti", "na"];
export const TEN_MAT: Record<Mat, string> = { ong: "Ông Ngoại", ba: "Bà Ngoại", bo: "Ba", me: "Mẹ", chi: "Chị Hai", anh: "Cậu Út", ti: "Cu Tí", na: "Bé Na" };
export const DS_DEP: KieuDep[] = ["lao", "toong", "ngang", "guoc"];
export const DS_TRO: Tro[] = ["tien-len", "cat-te", "bau-cua", "lo-to", "xi-dach"];
const MAU_DEP: Record<KieuDep, string[]> = { lao: ["#1D5FD1", "#17855F", "#D6202A"], toong: ["#E9D3A0", "#F3C9A0", "#CFE3B4"], ngang: ["#1D5FD1", "#D81E5B", "#F29A0E"], guoc: ["#D6202A", "#5B2A6E", "#17855F"] };

export function docHoSo(x: unknown): HoSo {
  const h = (x ?? {}) as Partial<HoSo>;
  const ten = String(h.ten ?? "").replace(/\s+/g, " ").trim().slice(0, 14);
  if (!ten) sai("Cho cả nhà biết tên bạn đã.");
  if (!DS_MAT.includes(h.mat!) || !DS_DEP.includes(h.dep!)) sai("Chọn mặt và dép đã.");
  return { ten, mat: h.mat!, dep: h.dep! };
}
/** Bỏ tên người đã về mà không dính tới ván, lì xì hay sổ nợ nào, để phòng không phình ra mãi. */
function donNguoi(p: Phong) {
  if (p.nguoi.length < 16) return;
  const con = JSON.stringify([p.ban, p.liXi]);
  p.nguoi = p.nguoi.filter((n) => !n.roi || n.lai || con.includes(n.id));
}
const demMoi = (): ThongKe => ({ nhat: 0, chat: 0, biChat: 0, cong: 0, nguLinh: 0, xiDach: 0, quac: 0, kinh: 0, bauCua: 0 });
function taoNguoi(p: Phong | null, h: HoSo, now: number, mang?: string, may?: boolean): NguoiChoi {
  const trung = p?.nguoi.filter((n) => n.dep === h.dep).length ?? 0;
  return { ...h, id: maNgau(8), khoa: maNgau(24), mau: MAU_DEP[h.dep][trung % 3], hat: HAT_DAU, lai: 0, may, luc: now, mang, dem: demMoi() };
}

export function taoPhong(ma: string, hoSo: HoSo, tro: Tro, now: number, mang?: string): { p: Phong; toi: NguoiChoi } {
  const toi = taoNguoi(null, hoSo, now, mang);
  return { toi, p: { ma, v: 1, ten: `Chiếu ${toi.ten}`, chu: toi.id, nguoi: [toi], tro: DS_TRO.includes(tro) ? tro : "tien-len", cuoc: 10, khoa: false, dong: false, ban: null, tin: [], soTin: 0, soVan: 0, nho: { datXD: {} }, tao: now } };
}
/** Ghế nhường được khi chiếu hết chỗ: máy đi trước, rồi tới người đã tắt máy hơn hai phút. */
const gheNhuong = (p: Phong, now: number) => conChoi(p).filter((n) => n.may).pop() ?? conChoi(p).find((n) => n.id !== p.chu && now - n.luc > 120_000);
export const hetCho = (p: Phong, now: number) => conChoi(p).length >= TOI_DA[p.tro] && !gheNhuong(p, now);
/** Bớt người cho vừa số chỗ của trò. Dư toàn người thật thì để chủ chiếu tự tính. */
function bopCho(p: Phong, tro: Tro, now: number) {
  while (conChoi(p).length > TOI_DA[tro]) {
    const n = gheNhuong(p, now) ?? sai(`${TEN_TRO[tro]} tối đa ${TOI_DA[tro]} người, chiếu đang có ${conChoi(p).length}.`);
    roiPhong(p, n.id, now);
  }
}
export function vaoPhong(p: Phong, hoSo: HoSo, now: number, mang?: string): NguoiChoi {
  if (p.dong) sai("Chiếu này cuốn rồi.");
  if (p.khoa) sai("Chủ chiếu đang khoá, chưa vào được.");
  if (hetCho(p, now)) sai(`Chiếu ${TEN_TRO[p.tro]} đủ ${TOI_DA[p.tro]} người rồi.`);
  const thay = conChoi(p).length >= TOI_DA[p.tro] ? gheNhuong(p, now) : undefined;
  if (thay) roiPhong(p, thay.id, now);
  let ten = hoSo.ten;
  for (let i = 2; conChoi(p).some((n) => n.ten.toLowerCase() === ten.toLowerCase()); i++) ten = `${hoSo.ten.slice(0, 11)} ${i}`;
  donNguoi(p);
  const n = taoNguoi(p, { ...hoSo, ten }, now, mang);
  p.nguoi.push(n); bao(p, thay ? `${n.ten} vào thế ${thay.ten}` : `${n.ten} vào chiếu`, now, n.id);
  return n;
}

function chiaVan(p: Phong, now: number) {
  bopCho(p, p.tro, now); delete p.sanSang;
  if (p.tro === "tien-len") chiaTienLen(p, now); else if (p.tro === "cat-te") chiaCatTe(p, now); else if (p.tro === "xi-dach") moXiDach(p, now); else if (p.tro === "lo-to") moLoTo(p, now); else moBauCua(p, now);
}
/** Người phải bấm sẵn sàng: người thật còn cầm máy. Máy lúc nào cũng sẵn sàng, ai tắt máy hay bỏ về thì khỏi chờ. */
const phaiSan = (p: Phong, now: number) => conChoi(p).filter((n) => !n.may && !vang(n, now));
/** Cả nhà sẵn sàng hết chưa. Kết quả luôn hiện ít nhất 3 giây. */
function duSan(p: Phong, now: number) {
  const ds = phaiSan(p, now);
  return ds.length > 0 && ds.every((n) => p.sanSang?.includes(n.id)) && now - lucXong(p) >= 3_000;
}
const xongVan = (p: Phong) => !!p.ban && (p.ban.giaiDoan === "het" || p.ban.giaiDoan === "mo");
const lucXong = (p: Phong) => (p.ban?.tro === "bau-cua" ? p.ban.tu : p.ban?.hetLuc ?? 0);

function roiPhong(p: Phong, id: string, now: number) {
  const n = tim(p, id);
  if (n.roi) return;
  n.roi = true;
  if (p.nho.cai === id) nhuongCai(p, now);
  if (p.chu === id) doiChu(p, now);
}
function doiChu(p: Phong, now: number) {
  const moi = conChoi(p).find((n) => !n.may && !vang(n, now));
  if (moi && moi.id !== p.chu) { p.chu = moi.id; bao(p, `${moi.ten} giữ chiếu`, now, moi.id); }
}
function veSanh(p: Phong) { if (p.ban?.tro === "lo-to") traVe(p, p.ban); p.ban = null; delete p.sanSang; }

/** Hình thả ra thì cả chiếu còn thấy trong bấy nhiêu mili giây, đủ cho máy hỏi thưa nhất. */
const SONG_CAM = 8_000;
const camCon = (p: Phong, now: number) => (p.cam ?? []).filter((c) => now - c.luc < SONG_CAM);
/** Chơi một mình với máy mà thả hình thì có khi một máy đáp lại bằng hình này. */
const DAP_CAM: Record<HinhCam, HinhCam[]> = { cuoi: ["cuoi", "tuc"], khoc: ["cuoi", "tim"], tuc: ["cuoi", "khoc"], tim: ["tim"], ngu: ["ngu", "tuc"], vit: ["khoc", "tuc"], phao: ["phao", "cuoi"], dep: ["khoc", "dep"] };
function thaCam(p: Phong, ai: string, hinh: HinhCam, now: number) {
  if (!DS_CAM.includes(hinh)) sai("Không có hình này.");
  const ds = camCon(p, now), them = (ai: string, hinh: HinhCam, luc: number) => { p.soCam = (p.soCam ?? 0) + 1; ds.push({ id: p.soCam, ai, hinh, luc }); };
  if (ds.filter((c) => c.ai === ai && now - c.luc < 5_000).length >= 4) sai("Từ từ thôi, cả nhà đang coi.");
  them(ai, hinh, now);
  const may = conChoi(p).filter((n) => n.may && !ds.some((c) => c.ai === n.id && c.luc > now));
  if (may.length && phaiSan(p, now).length === 1 && ngau(5) < 3) them(may[ngau(may.length)].id, DAP_CAM[hinh][ngau(DAP_CAM[hinh].length)], now + 900 + ngau(1_300));
  p.cam = ds;
}

const lay = <T extends Tro>(p: Phong, tro: T) => (p.ban?.tro === tro ? p.ban : sai("Ván này xong rồi.")) as Extract<NonNullable<Phong["ban"]>, { tro: T }>;

/** Áp một hành động lên phòng. Ném LoiLuat nếu sai luật; người gọi phải bỏ bản nháp khi lỗi. */
export function xuLy(p: Phong, ai: string, h: Hanh, now: number) {
  if (p.dong) sai("Chiếu này cuốn rồi.");
  const n = tim(p, ai);
  const chu = () => { if (p.chu !== ai) sai("Chỉ chủ chiếu làm được việc này."); };
  switch (h.t) {
    case "roi": return roiPhong(p, ai, now);
    case "duoi": chu(); if (h.ai === ai) sai("Không mời mình ra được."); bao(p, `${tim(p, h.ai).ten} rời chiếu`, now); tim(p, h.ai).khoa = maNgau(24); return roiPhong(p, h.ai, now);
    case "tro": chu(); if (!DS_TRO.includes(h.tro)) sai("Không có trò này."); if (p.ban) sai("Đang chơi dở ván."); bopCho(p, h.tro, now); p.tro = h.tro; return;
    case "cuoc": chu(); if (!Number.isInteger(h.cuoc) || h.cuoc < 5 || h.cuoc > 50) sai("Mỗi ván từ 5 tới 50 hạt."); if (p.ban) sai("Đang chơi dở ván."); p.cuoc = h.cuoc; return;
    case "cua": chu(); if (!["khoa", "ma", "moi"].includes(h.cua)) sai("Không hiểu thao tác này."); p.khoa = h.cua === "khoa"; p.mo = h.cua === "moi"; return;
    case "tv": chu(); if (!h.bat) delete p.tv; else p.tv ??= { luc: 0, song: false }; return;
    // Trang mở từ trước khi có "cua" vẫn gửi kiểu này.
    case "khoa": chu(); p.khoa = !!h.bat; if (p.khoa) p.mo = false; return;
    case "them-may": {
      chu(); if (conChoi(p).length >= TOI_DA[p.tro]) sai(`${TEN_TRO[p.tro]} tối đa ${TOI_DA[p.tro]} người.`);
      const mat = DS_MAT.find((m) => !conChoi(p).some((x) => x.mat === m || x.ten === TEN_MAT[m])) ?? "ti";
      let ten = TEN_MAT[mat]; for (let i = 2; conChoi(p).some((x) => x.ten === ten); i++) ten = `${TEN_MAT[mat]} ${i}`;
      donNguoi(p);
      p.nguoi.push(taoNguoi(p, { ten, mat, dep: DS_DEP[p.nguoi.length % 4] }, now, n.mang, true)); return;
    }
    case "bat-dau": chu(); if (p.ban) sai("Đang chơi rồi."); return chiaVan(p, now);
    case "ve-phong": chu(); return veSanh(p);
    case "van-moi":
      if (!xongVan(p)) sai("Ván này chưa xong.");
      // Bấm đúp ở ván trước mà ván này vừa chia đã xong (tới trắng) thì không tính.
      if (now - lucXong(p) < 800 || p.sanSang?.includes(ai)) return;
      p.sanSang = [...p.sanSang ?? [], ai];
      if (duSan(p, now)) chiaVan(p, now);
      return;
    case "nhuong-cai": {
      if (p.ban && !xongVan(p) && p.ban.giaiDoan !== "dat") sai("Xong ván rồi hãy nhường cái.");
      if (p.nho.cai !== ai && p.chu !== ai) sai("Bạn đâu có làm cái.");
      const den = p.nguoi.find((x) => x.id === h.ai) ?? sai("Chọn người để nhường cái.");
      if (den.id === p.nho.cai) sai(`${den.ten} đang làm cái rồi.`);
      if (vang(den, now)) sai(`${den.ten} đang vắng, chọn người khác nhé.`);
      p.nho.cai = den.id; bao(p, `${n.ten} nhường cái cho ${den.ten}`, now, den.id);
      if (p.ban && !xongVan(p)) chiaVan(p, now);
      return;
    }
    case "cuon-chieu": chu(); veSanh(p); p.dong = true; return;
    case "tl-danh": return danhTienLen(p, lay(p, "tien-len"), ai, Array.isArray(h.la) ? h.la.map(String) : [], now);
    case "tl-bo": return boTienLen(p, lay(p, "tien-len"), ai, now);
    case "ct-danh": return danhCatTe(p, lay(p, "cat-te"), ai, String(h.la), !!h.up, now);
    case "xd-dat": return datXiDach(p, lay(p, "xi-dach"), ai, h.so, now);
    case "xd-chia": { const b = lay(p, "xi-dach"); if (b.cai !== ai) sai("Nhà cái mới được chia bài."); return chiaXiDach(p, b, now); }
    case "xd-rut": return rutXiDach(p, lay(p, "xi-dach"), ai, now);
    case "xd-nan": return nanXong(p, lay(p, "xi-dach"), ai, now);
    case "xd-dan": return danXiDach(p, lay(p, "xi-dach"), ai, now);
    case "xd-xet": return xetXiDach(p, lay(p, "xi-dach"), ai, h.ai ?? null, now);
    case "lt-doi-ve": return doiVe(lay(p, "lo-to"), ai);
    case "lt-keu": return keuLoTo(p, lay(p, "lo-to"), ai, now);
    case "lt-cho": return choLoTo(p, lay(p, "lo-to"), ai, now);
    case "lt-kinh": return kinhLoTo(p, lay(p, "lo-to"), ai, now);
    case "bc-dat": return datBauCua(p, lay(p, "bau-cua"), ai, h.con, h.so);
    case "bc-gom": return gomBauCua(lay(p, "bau-cua"), ai);
    case "bc-xong": return xongBauCua(p, lay(p, "bau-cua"), ai, now);
    case "bc-xoc": return xocBauCua(lay(p, "bau-cua"), ai, now);
    case "lx-treo": {
      if (!/^[a-z0-9]{10}$/.test(String(h.ma))) sai("Đợt lì xì này không treo được.");
      const cu = p.liXi ?? [];
      if (cu.some((x) => x.ma === h.ma)) return;
      p.liXi = [...cu, { ma: h.ma, ai }].slice(-5); bao(p, `${n.ten} treo lì xì, vô hái lẹ!`, now, ai); return;
    }
    case "cam": return thaCam(p, ai, h.hinh, now);
    default: sai("Không hiểu thao tác này.");
  }
}

/** Đẩy phòng đi một nhịp: máy đánh, hết giờ, kêu số, mở tô. Trả về true nếu có gì đổi. */
export function nhip(p: Phong, now: number): boolean {
  if (p.dong) return false;
  const chu = p.nguoi.find((n) => n.id === p.chu);
  if (!chu || chu.roi || (now - chu.luc > 90_000 && !chu.may)) { const cu = p.chu; doiChu(p, now); if (p.chu !== cu) return true; }
  // TV tắt hay rớt mạng thì báo cho mấy điện thoại hiện lại cái bàn.
  if (p.tv?.song && now - p.tv.luc > MAT_TV) { p.tv.song = false; return true; }
  const b = p.ban;
  if (!b) return false;
  // Người cuối cùng còn chờ mà tắt máy hay bỏ về thì chia luôn, khỏi ai phải bấm lại.
  if (xongVan(p) && duSan(p, now)) {
    try { chiaVan(p, now); } catch (e) { if (!(e instanceof LoiLuat)) throw e; delete p.sanSang; bao(p, e.message, now); }
    return true;
  }
  return b.tro === "tien-len" ? nhipTienLen(p, b, now) : b.tro === "cat-te" ? nhipCatTe(p, b, now) : b.tro === "xi-dach" ? nhipXiDach(p, b, now) : b.tro === "lo-to" ? nhipLoTo(p, b, now) : nhipBauCua(p, b, now);
}

const MAT_TV = 20_000;
/** TV hỏi thăm. Cũng chỉ ghi khi vừa nối hay cách lần trước trên 7 giây. */
export function diemDanhTV(p: Phong, now: number): boolean {
  if (!p.tv || (p.tv.song && now - p.tv.luc < 7_000)) return false;
  p.tv = { luc: now, song: true }; return true;
}
/** Điểm danh. Chỉ ghi khi cách lần trước trên 10 giây để đỡ ghi kho. */
export function diemDanh(p: Phong, id: string, now: number, mang?: string): boolean {
  const n = tim(p, id);
  if (now - n.luc < 10_000) return false;
  n.luc = now; if (mang) n.mang = mang;
  return true;
}

/* ---------- Góc nhìn của từng người: giấu bài người khác, nọc bài, số sắp kêu ---------- */

export type NguoiXem = HoSo & { id: string; mau: string; hat: number; lai: number; may: boolean; vang: boolean; roi: boolean; xa: boolean; dem: ThongKe };
export type XemTL = Omit<BanTienLen, "tay" | "luotTu" | "chat"> & { tay: Record<string, string[] | null>; soLa: Record<string, number>; han: number };
export type XemCT = Omit<BanCatTe, "tay" | "luotTu" | "ra"> & { tay: Record<string, string[] | null>; ra: (Omit<LuotCatTe, "la"> & { la: string | null })[]; soLa: Record<string, number>; han: number };
export type XemXD = Omit<BanXiDach, "tay" | "bo" | "mayLuc" | "tu"> & { tay: Record<string, string[] | null>; soLa: Record<string, number>; han: number };
export type XemLT = Omit<BanLoTo, "tui" | "ve" | "luc" | "mau"> & { ve: number[][] | null; mau: number; con: number };
export type XemBC = Omit<BanBauCua, "tu"> & { han: number };
export type XemBan = XemTL | XemCT | XemXD | XemLT | XemBC;
export type XemPhong = {
  v: number; luc: number; ma: string; ten: string; chu: string; toi: string; nguoi: NguoiXem[]; tro: Tro; cuoc: number; khoa: boolean; cua: Cua; tv: TV; dong: boolean; soVan: number;
  cai: string | null; ban: XemBan | null; liXi: TreoLiXi[]; tin: Phong["tin"]; sanSang: string[]; cam: Cam[];
};

/** Chiếu này trong danh sách để chọn, hoặc null nếu người đang coi không nên thấy. `ghe` là ghế người đó đang giữ ở đây. */
export function theChieu(p: Phong, now: number, { gan, ghe }: { gan: boolean; ghe?: { id: string; khoa: string } }): ChieuMo | null {
  const con = conChoi(p), dang = con.filter((n) => !vang(n, now)), toi = con.find((n) => ghe && n.id === ghe.id && n.khoa === ghe.khoa && !n.may);
  if (p.dong) return null;
  // Ghế của mình thì lúc nào cũng về lại được, trừ khi cả chiếu bỏ đi lâu rồi.
  if (!(dang.some((n) => !n.may) || (toi && now - toi.luc < 30 * 60_000))) return null;
  if (!toi && (p.khoa || !(gan || p.mo))) return null;
  return { ma: p.ma, ten: p.ten, tro: p.tro, mat: (dang.length ? dang : con).slice(0, 4).map((n) => n.mat), so: con.length, cho: TOI_DA[p.tro], choi: !!p.ban && !xongVan(p), day: !toi && hetCho(p, now), gan, toi: !!toi };
}

/** `toi` để rỗng là màn hình TV: không phải tay chơi nào, nên chỉ thấy những gì ai cũng thấy. */
export function xem(p: Phong, toi: string, now: number): XemPhong {
  const mangChu = p.nguoi.find((n) => n.id === p.chu)?.mang;
  return {
    v: p.v, luc: now, ma: p.ma, ten: p.ten, chu: p.chu, toi, tro: p.tro, cuoc: p.cuoc, khoa: p.khoa, cua: p.khoa ? "khoa" : p.mo ? "moi" : "ma", tv: !p.tv ? "tat" : p.tv.song ? "co" : "cho", dong: p.dong, soVan: p.soVan, cai: p.nho.cai ?? null, tin: p.tin, sanSang: p.sanSang ?? [], cam: camCon(p, now),
    nguoi: p.nguoi.map((n) => ({ id: n.id, ten: n.ten, mat: n.mat, dep: n.dep, mau: n.mau, hat: n.hat, lai: n.lai, may: !!n.may, vang: vang(n, now), roi: !!n.roi, xa: !!mangChu && !!n.mang && n.mang !== mangChu, dem: n.dem })),
    liXi: p.liXi ?? [],
    ban: p.ban && xemBan(p, toi, now),
  };
}

function xemBan(p: Phong, toi: string, now: number): XemBan {
  const b = p.ban!;
  if (b.tro === "tien-len") {
    const { tay, luotTu: _l, chat: _c, ...con } = b;
    return { ...con, tay: Object.fromEntries(b.ghe.map((id) => [id, id === toi || b.giaiDoan === "het" ? tay[id] : null])), soLa: Object.fromEntries(b.ghe.map((id) => [id, tay[id].length])), han: hanTienLen(p, b, now) };
  }
  if (b.tro === "cat-te") {
    const { tay, luotTu: _l, ra, ...con } = b;
    // Lá úp thì chỉ người úp biết.
    return { ...con, ra: ra.map((r) => (r.up && r.ai !== toi ? { ...r, la: null } : r)), tay: Object.fromEntries(b.ghe.map((id) => [id, id === toi || b.giaiDoan === "het" ? tay[id] : null])), soLa: Object.fromEntries(b.ghe.map((id) => [id, tay[id].length])), han: hanCatTe(p, b, now) };
  }
  if (b.tro === "xi-dach") {
    const { tay, bo: _b, mayLuc: _m, tu, ...con } = b;
    const ds = Object.keys(tay);
    // Bài lật ra khi hết ván, khi đã bị xét, hoặc là bài của chính mình. Cái chỉ lộ bài khi hết ván.
    const lo = (id: string) => id === toi || b.giaiDoan === "het" || (id !== b.cai && !!b.ket[id]);
    const gd = b.giaiDoan;
    return { ...con, tay: Object.fromEntries(ds.map((id) => [id, lo(id) ? tay[id] : null])), soLa: Object.fromEntries(ds.map((id) => [id, tay[id].length])), han: gd === "het" ? 0 : tu + GIAY[gd] };
  }
  if (b.tro === "lo-to") {
    const { tui, ve, luc: _k, mau, ...con } = b;
    return { ...con, ve: ve[toi] ?? null, mau: mau[toi] ?? 0, con: tui.length };
  }
  const { tu, ...con } = b;
  return { ...con, han: b.giaiDoan === "dat" ? tu + GIAY_DAT : 0 };
}

export { diem, loai, LoiLuat };
export type { KetXD };
