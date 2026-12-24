/* Đọc số và câu hò lô tô, xếp vần theo chữ số cuối. */
const CHU = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
export function docSo(n: number): string {
  if (n < 10) return CHU[n];
  const c = Math.floor(n / 10), d = n % 10, dau = c === 1 ? "mười" : `${CHU[c]} mươi`;
  if (!d) return dau;
  return `${dau} ${d === 5 ? "lăm" : d === 1 && c > 1 ? "mốt" : d === 4 && c > 1 ? "tư" : CHU[d]}`;
}
const HO: string[][] = [
  ["Đầu năm sum họp vui cười, chúc nhau một câu thiệt tươi", "Mai vàng nở sớm trước sân, cả nhà ai cũng tươi cười"],
  ["Dĩa hạt dưa đỏ đầy ụ, cắn hoài mà vẫn còn sót", "Chị Hai mặc áo dài mới, đi tới đi lui đúng mốt"],
  ["Pháo hoa nổ sáng đầu ngày, đứng bên hiên vắng đợi ai", "Bánh tét ai gói thiệt dài, cắt hoài không hết, chia hai"],
  ["Trèo lên cây bưởi hái hoa, bước xuống vườn cà", "Đi đâu cũng nhớ về nhà, mùng Một phải ở với ba"],
  ["Tiền vô như nước ào ào, tiền ra thì cứ từ từ", "Nồi bánh canh lửa suốt đêm, buồn ngủ mà không ai trốn"],
  ["Củ kiệu, tôm khô, dưa hành, để dành ăn tới quanh năm", "Mùng Hai áo mới xênh xang, dắt nhau qua ngoại ghé thăm"],
  ["Bà ngồi bà kể chuyện xưa, xúm quanh một bầy con cháu", "Lì xì nhét túi thiệt sâu, đứa nào hỏi mượn là cáu"],
  ["Con nít dậy sớm hơn gà, có áo mới vừa chạy vừa nhảy", "Nồi thịt kho hột vịt đầy, hâm đi hâm lại mùng Bảy"],
  ["Chợ hoa đông nghẹt người ta, chen hoài chưa ra khỏi đám", "Trời trong mây trắng gió hiu, én về lượn quanh một đám"],
  ["Mâm trái cây cúng giao thừa, nải chuối để tới vừa chín", "Dưa hấu bổ ra đỏ au, khỏi thử cũng biết là chín"],
];
export const cauHo = (n: number, van: number) => HO[n % 10][(Math.floor(n / 10) + van) % 2];
let daMoGiong = false;
/** iPhone chỉ cho đọc sau khi đã đọc một lần ngay trong cú bấm. Số thì phải chờ máy chủ mới có, nên lúc bấm thì đọc trước một khoảng trắng. */
export function moGiong() {
  if (daMoGiong) return; daMoGiong = true;
  try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; window.speechSynthesis.speak(u); } catch { /* máy không có giọng đọc */ }
}
export function doc(chu: string) {
  try { const s = window.speechSynthesis; if (!s) return; s.cancel(); const u = new SpeechSynthesisUtterance(chu); u.lang = "vi-VN"; u.rate = 0.95; const g = s.getVoices().find((v) => v.lang.toLowerCase().startsWith("vi")); if (g) u.voice = g; s.speak(u); } catch { /* máy không có giọng đọc */ }
}
