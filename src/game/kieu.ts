import type { LinhVat } from "@/art/linhvat";
import type { KieuDep, Mat } from "@/art/nguoi";

export type Tro = "tien-len" | "cat-te" | "xi-dach" | "lo-to" | "bau-cua";
export const TEN_TRO: Record<Tro, string> = { "tien-len": "Tiến lên", "cat-te": "Cát tê", "bau-cua": "Bầu cua", "lo-to": "Lô tô", "xi-dach": "Xì dách" };
/** Số người tối đa của từng trò. Chiếu chứa đúng bấy nhiêu, không có ai phải ngồi chờ. Xì dách tính luôn nhà cái. */
export const TOI_DA: Record<Tro, number> = { "tien-len": 4, "cat-te": 6, "xi-dach": 8, "bau-cua": 8, "lo-to": 8 };
export type MauBao = "hen" | "lon" | "luong" | "loc";
export type HoSo = { ten: string; mat: Mat; dep: KieuDep };

export type ThongKe = { nhat: number; chat: number; biChat: number; cong: number; nguLinh: number; xiDach: number; quac: number; kinh: number; bauCua: number; /** Phòng mở trước khi có cát tê thì chưa có số này. */ chetTung?: number };

export type NguoiChoi = HoSo & {
  id: string; mau: string;
  /** Hạt đang có. */ hat: number;
  /** Lời lỗ từ các ván. Cộng cả phòng luôn bằng 0. */ lai: number;
  khoa: string; may?: boolean; luc: number; mang?: string; roi?: boolean; dem: ThongKe;
};

/* ---------- Tiến lên ---------- */
export type BoKieu = "rac" | "doi" | "ba" | "tuquy" | "sanh" | "thong";
/** `dai`: số lá của sảnh, số đôi của đôi thông. `cao`: trị giá lá lớn nhất. */
export type Bo = { kieu: BoKieu; dai: number; cao: number; la: string[] };
export type KetTienLen = { hang: string[]; cong: string[]; trang?: { ai: string; ten: string }; thu: Record<string, number>; ghi: Record<string, string> };
export type BanTienLen = {
  tro: "tien-len"; van: number; ghe: string[]; tay: Record<string, string[]>;
  luot: string | null; luotTu: number;
  ban: { bo: Bo; ai: string } | null; cu: Bo | null;
  boLuot: string[]; xong: string[]; cong: string[]; phaiCo: string | null;
  chat: { tu: string; den: string; tien: number } | null;
  thu: Record<string, number>;
  giaiDoan: "danh" | "het"; ket?: KetTienLen; hetLuc?: number;
};

/* ---------- Cát tê ---------- */
export type LuotCatTe = { ai: string; la: string; up: boolean };
export type KetCatTe = { hang: string[]; trang?: string; thu: Record<string, number>; ghi: Record<string, string> };
export type BanCatTe = {
  tro: "cat-te"; van: number; ghe: string[]; tay: Record<string, string[]>;
  /** Người ăn từng vòng, vòng đang đánh là `an.length + 1`. */ an: string[];
  /** Bài đã ra trong vòng này, theo thứ tự đánh. */ ra: LuotCatTe[];
  luot: string | null; luotTu: number; chet: string[];
  /** Lá mỗi người đưa ra ở vòng 5, để ngửa trên chiếu tới lúc sổ. */ chung?: LuotCatTe[];
  /** `gom`: cho cả nhà coi ai ăn. `chung`: đổi cảnh sang chưng bài. */ giaiDoan: "danh" | "gom" | "chung" | "het"; ket?: KetCatTe; hetLuc?: number;
};

/* ---------- Xì dách ---------- */
export type LoaiXD = "quac" | "diem" | "ngu-linh" | "xi-dach" | "xi-bang";
export type KetXD = { ket: "an" | "thua" | "hue"; so: number; loai: LoaiXD; diem: number };
export type BanXiDach = {
  tro: "xi-dach"; van: number; cai: string; ghe: string[]; giaiDoan: "dat" | "rut" | "cai" | "het";
  dat: Record<string, number>; san: string[]; bo: string[]; tay: Record<string, string[]>; xong: string[];
  ket: Record<string, KetXD>; tu: number; mayLuc: number; hetLuc?: number;
  /** Ai đang nặn lá vừa rút, và rút lúc nào. Chưa nặn xong thì chưa tính quắc hay đủ 5 lá. */
  nan?: Record<string, number>;
};

/* ---------- Lô tô ---------- */
export type BanLoTo = {
  tro: "lo-to"; van: number; keu: string; ghe: string[]; ve: Record<string, number[][]>; mau: Record<string, number>;
  giaiDoan: "ve" | "keu" | "kinh" | "het"; tui: number[]; daKeu: number[]; /** Lúc ra con gần nhất. */ luc: number; hu: number;
  cho: string[]; kinh: { ai: string; hang: number[] }[]; kinhToi?: number; phan: Record<string, number>; hetLuc?: number;
};

/* ---------- Bầu cua ---------- */
export type Dat = Partial<Record<LinhVat, number>>;
export type BanBauCua = {
  tro: "bau-cua"; van: number; cai: string; giaiDoan: "dat" | "xoc" | "mo"; dat: Record<string, Dat>; san: string[];
  hot: LinhVat[] | null; ket: Record<string, number>; tu: number;
};

export type Ban = BanTienLen | BanCatTe | BanXiDach | BanLoTo | BanBauCua;

/** Một đợt lì xì được treo trong chiếu. Tiền và người nhận nằm ở `li-xi.ts`, phòng chỉ nhớ mã. */
export type TreoLiXi = { ma: string; ai: string };

export type Tin = { id: number; chu: string; ai?: string; luc: number };

/** Các hình thả lên bàn. Năm hình đầu là chính mặt mình đang tỏ thái độ. */
export const DS_CAM = ["cuoi", "khoc", "tuc", "tim", "ngu", "vit", "phao", "dep"] as const;
export type HinhCam = (typeof DS_CAM)[number];
/** Một hình vừa thả. `luc` có thể nằm ở lát nữa: máy đáp lại trễ một chút cho giống người. */
export type Cam = { id: number; ai: string; hinh: HinhCam; luc: number };

export type Phong = {
  ma: string; v: number; ten: string; chu: string; nguoi: NguoiChoi[]; tro: Tro; cuoc: number; khoa: boolean; dong: boolean;
  ban: Ban | null; liXi?: TreoLiXi[]; tin: Tin[]; soTin: number; soVan: number; cam?: Cam[]; soCam?: number;
  nho: { tl?: { ghe: string[]; nhat?: string;}; ct?: { ghe: string[]; hang?: string[] }; cai?: string; datXD: Record<string, number> };
  /** Hết ván, ai đã bấm sẵn sàng cho ván sau. */ sanSang?: string[];
  /** Mở cửa: ai mở app cũng thấy chiếu này. Không mở thì chỉ người có mã hoặc cùng Wi-Fi. */ mo?: boolean;
  /** Chủ đã bật màn hình TV. `song`: đang có TV mở link, `luc`: lần cuối nó hỏi thăm. */ tv?: { luc: number; song: boolean };
  tao: number;
};

/** Ai được vào chiếu: không ai nữa, người có mã (hoặc cùng Wi-Fi), hay mọi người. */
export type Cua = "khoa" | "ma" | "moi";
/** Màn hình TV: chưa bật, bật rồi mà chưa có TV nào mở link, hay đang chiếu. */
export type TV = "tat" | "cho" | "co";
/** Một chiếu trong danh sách để chọn. */
export type ChieuMo = { ma: string; ten: string; tro: Tro; mat: Mat[]; so: number; cho: number; /** Đang chơi dở ván. */ choi: boolean; /** Hết chỗ. */ day: boolean; /** Cùng Wi-Fi. */ gan: boolean; /** Mình đang có ghế ở đây. */ toi: boolean };

export type Hanh =
  | { t: "roi" } | { t: "duoi"; ai: string } | { t: "tro"; tro: Tro } | { t: "cuoc"; cuoc: number } | { t: "khoa"; bat: boolean } | { t: "cua"; cua: Cua } | { t: "tv"; bat: boolean }
  | { t: "them-may" } | { t: "bat-dau" } | { t: "ve-phong" } | /** Sẵn sàng cho ván sau. Ai cũng bấm rồi mới chia. */ { t: "van-moi" } | { t: "cuon-chieu" } | { t: "nhuong-cai"; ai: string }
  | { t: "tl-danh"; la: string[] } | { t: "tl-bo" }
  | { t: "ct-danh"; la: string; up: boolean }
  | { t: "xd-dat"; so: number } | { t: "xd-chia" } | { t: "xd-rut" } | { t: "xd-nan" } | { t: "xd-dan" } | { t: "xd-xet"; ai: string | null }
  | { t: "lt-doi-ve" } | { t: "lt-keu" } | { t: "lt-cho" } | { t: "lt-kinh" }
  | { t: "bc-dat"; con: LinhVat; so: number } | { t: "bc-gom" } | { t: "bc-xong" } | { t: "bc-xoc" }
  | { t: "lx-treo"; ma: string } | { t: "cam"; hinh: HinhCam };

/** Lỗi do người chơi làm sai luật, chữ hiện thẳng lên màn hình. */
export class LoiLuat extends Error {}
export const sai = (chu: string): never => { throw new LoiLuat(chu); };
