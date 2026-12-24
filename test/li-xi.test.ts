import assert from "node:assert/strict";
import { test } from "node:test";
import { maNgau } from "@/game/chung";
import { chiaTien, loiGoi, moBao, taoDot, tien, timVai, TOI_THIEU, xemDot, xuLyLiXi, type DotLiXi, type Nhan } from "@/game/li-xi";
import { boDau, crc, docSdt, ganTien, laVietQR, qrMomo, taiKhoan } from "@/game/vietqr";

const MOMO_MOI = "00020101021138620010A000000727013200069710250118PSP1234567890000000208QRIBFTTA53037045802VN62190515MOMOW2W123456786304821F";
const MOMO_CU = "00020101021138620010A00000072701320006970454011899MM24011M348750800208QRIBFTTA53037045802VN62190515MOMOW2W3487508080030466304EBC8";
const dot = (h = {}) => taoDot({ ten: "Cậu Út", mat: "anh", tong: 100_000, so: 5, hen: false, mau: "lon", loi: "", ...h }, 1);
const mo = (d: DotLiXi, ten: string, sdt: string, khoa = maNgau(24)) => moBao(d, { t: "mo", ten, mat: "ti", khoa, nhan: { kieu: "sdt", sdt } }, 2);

test("chia tiền: đủ tổng, chẵn nghìn, bao nào cũng từ 2.000đ", () => {
  assert.deepEqual(chiaTien(100_000, 5, false), Array(5).fill(20_000));
  assert.deepEqual(chiaTien(100_000, 3, false).sort(), [33_000, 33_000, 34_000]);
  for (let i = 0; i < 2_000; i++) {
    const so = 1 + (i % 50), tong = (so * 2 + (i % 97)) * 1_000, c = chiaTien(tong, so, true);
    assert.equal(c.length, so); assert.equal(c.reduce((a, b) => a + b, 0), tong); assert.ok(c.every((x) => x % 1_000 === 0 && x >= TOI_THIEU), `${tong}/${so}: ${c}`);
  }
  assert.ok(new Set(chiaTien(1_000_000, 10, true)).size > 3, "hên xui thì phải khác nhau");
});

test("gói lì xì sai số thì báo rõ", () => {
  assert.equal(loiGoi(100_000, 5), null); assert.equal(loiGoi(10_000, 5), null); assert.match(loiGoi(9_000, 5)!, /2.000đ/);
  assert.match(loiGoi(100_500, 5)!, /chẵn nghìn/); assert.match(loiGoi(0, 5)!, /Nhập/); assert.match(loiGoi(60_000_000, 5)!, /50 triệu/); assert.match(loiGoi(100_000, 51)!, /50 bao/); assert.ok(loiGoi(NaN, 5)); assert.ok(loiGoi(1e5, 2.5));
  assert.throws(() => dot({ ten: " " }), /ai lì xì/); assert.throws(() => dot({ tong: "abc" }));
});

test("mỗi người một bao, hết bao thì thôi", () => {
  const d = dot({ so: 2 }), k = maNgau(24), a = mo(d, "Tí", "0901234567", k);
  assert.equal(a.nguoi.so, 50_000); assert.ok(a.moi);
  const lai = mo(d, "Tí", "0901234567", k); assert.equal(lai.nguoi.id, a.nguoi.id); assert.ok(!lai.moi, "rớt mạng gửi lại thì ra bao cũ");
  assert.throws(() => mo(d, "Tí 2", "+84 901 234 567"), /nhận bao rồi/); assert.throws(() => mo(d, "X", "123"), /10 số/); assert.throws(() => mo(d, "", "0907654321"), /Ghi tên/);
  mo(d, "Na", "0907654321"); assert.throws(() => mo(d, "Trễ", "0912345678"), /Hết bao/);
});

test("người lì xì: đánh dấu đã chuyển, lấy bao lại, ngưng phát", () => {
  const d = dot(), chu = timVai(d, `chu.${d.khoa}`), a = mo(d, "Tí", "0901234567").nguoi, vaiA = timVai(d, `${a.id}.${a.khoa}`);
  assert.equal(chu.t, "chu"); assert.equal(vaiA.t, "nhan"); assert.equal(timVai(d, `chu.${a.khoa}`).t, "khach"); assert.equal(timVai(d, a.id).t, "khach"); assert.equal(timVai(d, "").t, "khach");
  assert.throws(() => xuLyLiXi(d, vaiA, { t: "chuyen", ai: a.id, roi: true }, 3), /người lì xì/); assert.throws(() => xuLyLiXi(d, { t: "khach" }, { t: "doi-nhan", nhan: { kieu: "sdt", sdt: "0901111111" } }, 3));
  xuLyLiXi(d, vaiA, { t: "doi-nhan", nhan: { kieu: "sdt", sdt: "0901111111" } }, 3);
  xuLyLiXi(d, chu, { t: "chuyen", ai: a.id, roi: true }, 4); assert.equal(xemDot(d, chu).daChuyen, 20_000);
  assert.throws(() => xuLyLiXi(d, chu, { t: "thu", ai: a.id }, 5), /chuyển rồi/); assert.throws(() => xuLyLiXi(d, vaiA, { t: "doi-nhan", nhan: { kieu: "sdt", sdt: "0902222222" } }, 5), /chuyển rồi/);
  const la = mo(d, "Lạ", "0908888888").nguoi; assert.equal(d.con.length, 3); xuLyLiXi(d, chu, { t: "thu", ai: la.id }, 6); assert.equal(d.con.length, 4);
  assert.equal(d.con.reduce((x, y) => x + y, 0) + d.nguoi.reduce((x, y) => x + y.so, 0), d.tong, "tiền không hụt không dư");
  xuLyLiXi(d, chu, { t: "dong", dong: true }, 7); assert.throws(() => mo(d, "Na", "0907654321"), /ngưng phát/);
});

test("số điện thoại chỉ người lì xì và chính chủ thấy, bao chưa mở thì không ai biết bao nhiêu", () => {
  const d = dot({ hen: true }), a = mo(d, "Tí", "0901234567").nguoi, b = mo(d, "Na", "0907654321").nguoi;
  const khach = JSON.stringify(xemDot(d, { t: "khach" })), cuaA = JSON.stringify(xemDot(d, { t: "nhan", id: a.id })), chu = JSON.stringify(xemDot(d, { t: "chu" }));
  assert.ok(!khach.includes("0901234567") && !khach.includes(String(a.so))); assert.ok(cuaA.includes("0901234567") && !cuaA.includes("0907654321")); assert.ok(chu.includes("0901234567") && chu.includes("0907654321"));
  for (const s of [khach, cuaA, chu]) for (const k of [d.khoa, a.khoa, b.khoa]) assert.ok(!s.includes(k), "không lộ khoá");
  assert.equal(typeof xemDot(d, { t: "chu" }).con, "number");
});

test("mã VietQR", () => {
  assert.equal(crc("123456789"), "29B1");
  // Hai chuỗi dưới lấy từ thư viện vietnam-qr-pay với cùng dữ liệu.
  assert.equal(ganTien(qrMomo("0901234567"), 38_000, "Lì xì Cậu Út"), "00020101021238540010A00000072701240006971025011009012345670208QRIBFTTA53037045405380005802VN62160812Li xi Cau Ut630492B1");
  assert.equal(ganTien(MOMO_MOI, 20_000, "Li xi Ba"), "00020101021238620010A000000727013200069710250118PSP1234567890000000208QRIBFTTA53037045405200005802VN62310515MOMOW2W123456780808Li xi Ba63046592");
  for (const m of [MOMO_MOI, MOMO_CU, qrMomo("0901234567")]) { assert.ok(laVietQR(m)); const g = ganTien(m, 5_000, "x"); assert.ok(laVietQR(g)); assert.equal(ganTien(g, 5_000, "x"), g, "gắn lại không đổi"); assert.equal(taiKhoan(g), taiKhoan(m), "tiền vẫn về đúng tài khoản"); }
  assert.equal(taiKhoan(MOMO_MOI), "971025:PSP123456789000000"); assert.equal(taiKhoan(qrMomo("0901234567")), "971025:0901234567");
  for (const s of ["", "https://me.momo.vn/abc", "2|99|0901234567|TEN||0|0|0||transfer_myqr", MOMO_MOI.slice(0, -1) + "0", MOMO_MOI.replace("PSP1", "PSP2")]) assert.ok(!laVietQR(s), s);
  const d = dot(), nhan: Nhan = { kieu: "qr", qr: MOMO_MOI }; const n = moBao(d, { t: "mo", ten: "Bà", mat: "ba", khoa: maNgau(24), nhan }, 1).nguoi;
  assert.ok(xemDot(d, { t: "chu" }).nguoi[0].qr!.includes("540520000")); assert.throws(() => moBao(d, { t: "mo", ten: "Bà 2", mat: "ba", khoa: maNgau(24), nhan: { kieu: "qr", qr: ganTien(MOMO_MOI, 9_000, "z") } }, 1), /nhận bao rồi/, "cùng tài khoản dù ảnh khác"); assert.ok(n);
});

test("số điện thoại, bỏ dấu, viết tiền", () => {
  assert.equal(docSdt("090 123.45-67"), "0901234567"); assert.equal(docSdt("84901234567"), "0901234567"); assert.equal(docSdt("0123456789"), null); assert.equal(docSdt("090123456"), null);
  assert.equal(boDau("Đặng Thuỳ Trâm, lì xì!"), "Dang Thuy Tram li xi"); assert.equal(tien(1_250_000), "1.250.000đ"); assert.equal(tien(0), "0đ"); assert.equal(tien(500), "500đ");
});
