import type { KieuDep, Mat } from "@/art/nguoi";

/* Dữ liệu mẫu cho bản duyệt giao diện. Khi code game, chỗ này thay bằng trạng thái phòng thật. */

export type Nguoi = { ten: string; dep: KieuDep; mau: string; xa?: boolean };
export const NHA: Record<Mat, Nguoi> = {
  ong: { ten: "Ông Ngoại", dep: "guoc", mau: "#5B2A6E" },
  ba: { ten: "Bà Ngoại", dep: "guoc", mau: "#D6202A" },
  bo: { ten: "Ba", dep: "toong", mau: "#E9D3A0" },
  me: { ten: "Mẹ", dep: "ngang", mau: "#D81E5B" },
  chi: { ten: "Chị Hai", dep: "lao", mau: "#17855F", xa: true },
  anh: { ten: "Cậu Út", dep: "ngang", mau: "#1D5FD1" },
  ti: { ten: "Cu Tí", dep: "lao", mau: "#1D5FD1" },
  na: { ten: "Bé Na", dep: "lao", mau: "#D6202A" },
};
export const TOI: Mat = "anh";
export const MA_CHIEU = "2703";
export const TUI = 340;

export type Man = "nha" | "vao" | "phong" | "tien-len" | "xi-dach" | "lo-to" | "bau-cua" | "li-xi" | "gui-li-xi" | "ket-so";
export const MAN: { id: Man; ten: string; xem: string }[] = [
  { id: "nha", ten: "Nhà", xem: "Bốn trò bày sẵn trên chiếu, chạm món nào vào trò đó." },
  { id: "vao", ten: "Vào chiếu", xem: "Chọn mặt, xưng tên, chọn dép, nhập mã bốn số." },
  { id: "phong", ten: "Phòng chờ", xem: "Ai vào thì có thêm một đôi dép ngoài mép chiếu." },
  { id: "tien-len", ten: "Tiến lên", xem: "Cầm ngang máy, đủ 13 lá nằm một hàng. Chạm lá để chọn, rồi bấm Đánh." },
  { id: "xi-dach", ten: "Xì dách", xem: "Thử Rút tới khi quắc, hoặc Dằn để so bài với nhà cái." },
  { id: "lo-to", ten: "Lô tô", xem: "Đặt hạt dưa lên số 33 để đủ hàng, rồi bấm Kinh." },
  { id: "bau-cua", ten: "Bầu cua", xem: "Chọn phỉnh, chạm con muốn đặt, rồi bấm Đặt xong." },
  { id: "li-xi", ten: "Hái lộc", xem: "Chạm một bao trên cành để mở." },
  { id: "gui-li-xi", ten: "Gửi lì xì", xem: "Lướt chọn bao, chọn người nhận, số hạt và lời chúc." },
  { id: "ket-so", ten: "Kết sổ", xem: "Tổng kết cả buổi, ai thắng ai thua bao nhiêu hạt." },
];

/** Vé lô tô chín hàng, mỗi hàng năm số, cột theo hàng chục. */
const o = 0;
export const VE: number[][] = [
  [o, 11, o, 33, o, 52, o, 70, 85],
  [4, o, 26, o, 47, o, 61, o, 88],
  [8, 17, o, 38, o, 59, o, 76, o],
  [o, 12, 24, o, 41, o, 66, o, 80],
  [2, o, 29, 35, o, o, o, 73, 82],
  [6, o, o, o, 49, 55, 68, 79, o],
  [o, 15, o, 31, o, 50, 64, o, 87],
  [1, o, 22, o, 43, 57, o, 71, o],
  [9, 19, o, 36, o, o, 69, o, 90],
];

/** Mùng Một Tết Đinh Mùi. */
export const MUNG_MOT = { nam: 2027, thang: 2, ngay: 6, ten: "Đinh Mùi" };
