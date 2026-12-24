import assert from "node:assert/strict";
import { test } from "node:test";
import { maNgau } from "@/game/chung";
import { chiaTien, docTien, loiGoi, moBao, taoDot, tien, timVai, TOI_THIEU, xemDot, xuLyLiXi, type DotLiXi, type Nhan } from "@/game/li-xi";
import { HAY_DUNG, NGAN_HANG_KHAC } from "@/game/ngan-hang";
import { boDau, crc, docSdt, ganTien, laMaMomo, laVietQR, qrTaiKhoan, taiKhoan } from "@/game/vietqr";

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
  assert.throws(() => mo(d, "Tí 2", "+84 901 234 567"), /có bao rồi/); assert.throws(() => mo(d, "X", "123"), /10 số/); assert.throws(() => mo(d, "", "0907654321"), /Ghi tên/);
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
  const VCB = "00020101021238570010A00000072701270006970436011300110012345670208QRIBFTTA53037045405380005802VN62160812Li xi Cau Ut6304DDB2";
  // Hai chuỗi dưới lấy từ thư viện vietnam-qr-pay với cùng dữ liệu.
  assert.equal(ganTien(qrTaiKhoan("970436", "0011001234567"), 38_000, "Lì xì Cậu Út"), VCB);
  assert.equal(ganTien(MOMO_MOI, 20_000, "Li xi Ba"), "00020101021238620010A000000727013200069710250118PSP1234567890000000208QRIBFTTA53037045405200005802VN62310515MOMOW2W123456780808Li xi Ba63046592");
  for (const m of [MOMO_MOI, MOMO_CU, qrTaiKhoan("970422", "0901234567")]) { assert.ok(laVietQR(m)); const g = ganTien(m, 5_000, "x"); assert.ok(laVietQR(g)); assert.equal(ganTien(g, 5_000, "x"), g, "gắn lại không đổi"); assert.equal(taiKhoan(g), taiKhoan(m), "tiền vẫn về đúng tài khoản"); }
  assert.equal(taiKhoan(MOMO_MOI), "971025:PSP123456789000000"); assert.equal(taiKhoan(qrTaiKhoan("970422", "0901234567")), "970422:0901234567");
  for (const s of ["", "https://me.momo.vn/abc", "2|99|0901234567|TEN||0|0|0||transfer_myqr", MOMO_MOI.slice(0, -1) + "0", MOMO_MOI.replace("PSP1", "PSP2")]) assert.ok(!laVietQR(s), s);
  const d = dot(), nhan: Nhan = { kieu: "qr", qr: MOMO_MOI }; const n = moBao(d, { t: "mo", ten: "Bà", mat: "ba", khoa: maNgau(24), nhan }, 1).nguoi;
  assert.ok(xemDot(d, { t: "chu" }).nguoi[0].qr!.includes("540520000")); assert.equal(xemDot(d, { t: "chu" }).nguoi[0].goc, MOMO_MOI, "luôn có mã gốc y nguyên"); assert.throws(() => moBao(d, { t: "mo", ten: "Bà 2", mat: "ba", khoa: maNgau(24), nhan: { kieu: "qr", qr: ganTien(MOMO_MOI, 9_000, "z") } }, 1), /có bao rồi/, "cùng tài khoản dù ảnh khác"); assert.ok(n);
});

test("mở bao trước, đưa chỗ nhận tiền sau", () => {
  const d = dot(), a = moBao(d, { t: "mo", ten: "Tí", mat: "ti", khoa: maNgau(24) }, 1).nguoi, b = moBao(d, { t: "mo", ten: "Na", mat: "na", khoa: maNgau(24) }, 1).nguoi;
  const cua = (id: string) => ({ t: "nhan", id }) as const, xem = (id: string) => xemDot(d, { t: "chu" }).nguoi.find((n) => n.id === id)!;
  assert.equal(xem(a.id).so, 20_000); assert.equal(xem(a.id).noi, undefined); assert.equal(xem(a.id).qr, undefined);
  xuLyLiXi(d, cua(a.id), { t: "doi-nhan", nhan: { kieu: "sdt", sdt: "0901234567" } }, 2); assert.equal(xem(a.id).momo, "0901234567"); assert.equal(xem(a.id).quet, "ngan-hang", "app MoMo từ chối mã này"); assert.ok(xem(a.id).qr!.includes("0006971025011009012345670208QRIBFTTA5303704540520000"));
  xuLyLiXi(d, cua(a.id), { t: "doi-nhan", nhan: { kieu: "qr", qr: MOMO_MOI } }, 3); assert.equal(xem(a.id).noi, "Mã MoMo"); assert.equal(xem(a.id).quet, "ca-hai"); assert.ok(laVietQR(xem(a.id).qr!));
  assert.throws(() => xuLyLiXi(d, cua(b.id), { t: "doi-nhan", nhan: { kieu: "qr", qr: MOMO_MOI } }, 4), /có người dùng/);
  xuLyLiXi(d, cua(b.id), { t: "doi-nhan", nhan: { kieu: "nh", bin: "970436", stk: "0011 0012 34567" } }, 5); assert.equal(xem(b.id).noi, "Vietcombank"); assert.equal(xem(b.id).soNhan, "0011001234567"); assert.ok(xem(b.id).qr!.includes("540520000"));
  for (const nhan of [{ kieu: "nh", bin: "971025", stk: "0901234567" }, { kieu: "nh", bin: "970436", stk: "12<b>" }, { kieu: "qr", qr: "https://momo.vn.la-dao.com/x" }, {}] as Nhan[]) assert.throws(() => xuLyLiXi(d, cua(b.id), { t: "doi-nhan", nhan }, 6));
});

test("người nhận báo tiền tới, người lì xì thấy ngay", () => {
  const d = dot(), a = mo(d, "Tí", "0901234567").nguoi, b = mo(d, "Na", "0907654321").nguoi, chu = { t: "chu" } as const, xem = (id: string) => xemDot(d, chu).nguoi.find((n) => n.id === id)!;
  xuLyLiXi(d, chu, { t: "chuyen", ai: a.id, roi: true }, 3); assert.ok(xem(a.id).chuyen && !xem(a.id).daToi, "đã chuyển chưa phải đã nhận");
  assert.throws(() => xuLyLiXi(d, chu, { t: "da-toi" }, 4), /người nhận/); assert.throws(() => xuLyLiXi(d, { t: "khach" }, { t: "da-toi" }, 4));
  xuLyLiXi(d, { t: "nhan", id: a.id }, { t: "da-toi" }, 5); assert.ok(xem(a.id).daToi); assert.ok(!xem(b.id).daToi, "không báo giùm người khác");
  assert.throws(() => xuLyLiXi(d, chu, { t: "chuyen", ai: a.id, roi: false }, 6), /báo nhận/);
  xuLyLiXi(d, { t: "nhan", id: b.id }, { t: "da-toi" }, 7); assert.ok(xem(b.id).chuyen, "quên đánh dấu thì đánh dấu giùm"); assert.equal(xemDot(d, chu).daChuyen, 40_000);
});

test("mã MoMo thật: tài khoản là số điện thoại, giữ nguyên mã tham chiếu", () => {
  // Cùng cấu trúc với mã tải từ MoMo tháng 12/2026, số và mã tham chiếu là giả.
  const than = "00020101021138540010A00000072701240006971025011009012345670208QRIBFTTA53037045802VN62450515MOMOW2W123456780622MN-0ab-0abCDefGHijKLmn6304", that = than + crc(than);
  assert.ok(laVietQR(that)); const g = ganTien(that, 15_000, "Lì xì Cậu Út");
  assert.ok(laVietQR(g)); assert.ok(g.includes("5405150005802VN62610515MOMOW2W123456780622MN-0ab-0abCDefGHijKLmn0812Li xi Cau Ut6304")); assert.equal(taiKhoan(g), "971025:0901234567");
  const d = dot(), n = moBao(d, { t: "mo", ten: "Tí", mat: "ti", khoa: maNgau(24), nhan: { kieu: "qr", qr: that } }, 1).nguoi, x = xemDot(d, { t: "nhan", id: n.id }).toi!;
  assert.equal(x.momo, "0901234567"); assert.equal(x.noi, "Mã MoMo"); assert.equal(x.goc, that);
  assert.throws(() => mo(d, "Tí 2", "0901234567"), /có bao rồi/, "đưa ảnh rồi đưa số thì vẫn là một người");
});

test("mã chỉ dùng trong MoMo: không có số tài khoản, chỉ có mã tham chiếu", () => {
  // Cùng cấu trúc với mã tải từ MoMo, mã tham chiếu là giả.
  const lam = (ref: string) => { const t = `00020101021138380010A0000007270108000001000208QRIBFTTA53037045802VN62450515MOMOW2W${ref}0622E-0aB1cD2eF3gH4iJ5kL6m6304`; return t + crc(t); };
  const that = lam("12345678"); assert.ok(laVietQR(that)); assert.equal(taiKhoan(that), "momo:MOMOW2W12345678");
  const g = ganTien(that, 15_000, "Lì xì"); assert.ok(laVietQR(g)); assert.ok(g.includes("5405150005802VN")); assert.equal(taiKhoan(g), taiKhoan(that));
  const d = dot(), m = (ten: string, qr: string) => moBao(d, { t: "mo", ten, mat: "ti", khoa: maNgau(24), nhan: { kieu: "qr", qr } }, 1).nguoi, a = m("Tí", that), x = xemDot(d, { t: "nhan", id: a.id }).toi!;
  assert.equal(x.noi, "Mã MoMo"); assert.equal(x.quet, "momo"); assert.equal(x.momo, undefined); assert.equal(x.goc, that);
  assert.throws(() => m("Tí 2", that), /có bao rồi/); m("Na", lam("87654321"));
  // Không có tài khoản lẫn mã tham chiếu thì không biết tiền về đâu.
  const rong = "00020101021138380010A000000727010800000100" + "0208QRIBFTTA53037045802VN6304"; assert.ok(!laVietQR(rong + crc(rong)));
});

test("mã riêng của MoMo dùng nguyên bản", () => {
  for (const s of ["2|99|0901234567|TEN||0|0|0||transfer_myqr", "https://me.momo.vn/abc", "https://momo.vn/x"]) assert.ok(laMaMomo(s), s);
  for (const s of ["", "http://me.momo.vn/a", "https://momo.vn.xau.com", "https://xaumomo.vn", "javascript:alert(1)", "2|99|abc|"]) assert.ok(!laMaMomo(s), s);
  const d = dot(), n = moBao(d, { t: "mo", ten: "Bà", mat: "ba", khoa: maNgau(24), nhan: { kieu: "qr", qr: "https://me.momo.vn/abc" } }, 1).nguoi, x = xemDot(d, { t: "nhan", id: n.id }).toi!;
  assert.equal(x.qr, x.goc); assert.equal(x.qr, "https://me.momo.vn/abc"); assert.equal(x.noi, "Mã MoMo");
});

test("link mở BIDV mang theo nơi nhận và số tiền", () => {
  const d = dot(), xem = (nhan: Nhan) => { const n = moBao(d, { t: "mo", ten: "Tí", mat: "ti", khoa: maNgau(24), nhan }, 1).nguoi; return xemDot(d, { t: "nhan", id: n.id }).toi!; };
  assert.equal(xem({ kieu: "sdt", sdt: "0901234567" }).bidv, "https://dl.vietqr.io/pay?app=bidv&ba=0901234567@momo&am=20000&tn=Li%20xi%20Cau%20Ut");
  assert.equal(xem({ kieu: "nh", bin: "970436", stk: "0011001234567" }).bidv, "https://dl.vietqr.io/pay?app=bidv&ba=0011001234567@vcb&am=20000&tn=Li%20xi%20Cau%20Ut");
  assert.equal(xem({ kieu: "qr", qr: "https://me.momo.vn/abc" }).bidv, undefined, "không biết số tài khoản thì không có link");
  assert.ok(!JSON.stringify(xemDot(d, { t: "khach" })).includes("dl.vietqr.io"), "khách không thấy link");
});

test("danh sách ngân hàng không trùng, không có MoMo", () => {
  const ds = [...HAY_DUNG, ...NGAN_HANG_KHAC].map(([b]) => b); assert.equal(new Set(ds).size, ds.length); assert.ok(ds.every((b) => /^\d{6}$/.test(b))); assert.ok(!ds.includes("971025"));
});

test("số điện thoại, bỏ dấu, viết tiền", () => {
  assert.equal(docSdt("090 123.45-67"), "0901234567"); assert.equal(docSdt("84901234567"), "0901234567"); assert.equal(docSdt("0123456789"), null); assert.equal(docSdt("090123456"), null);
  assert.equal(boDau("Đặng Thuỳ Trâm, lì xì!"), "Dang Thuy Tram li xi"); assert.equal(tien(1_250_000), "1.250.000đ"); assert.equal(tien(0), "0đ"); assert.equal(tien(500), "500đ");
});

test("đọc số tiền thành chữ trên tờ tiền", () => {
  const cap: [number, string][] = [[1_000, "Một nghìn đồng"], [10_000, "Mười nghìn đồng"], [15_000, "Mười lăm nghìn đồng"], [21_000, "Hai mươi mốt nghìn đồng"], [105_000, "Một trăm lẻ năm nghìn đồng"], [500_000, "Năm trăm nghìn đồng"], [1_000_000, "Một triệu đồng"], [2_034_000, "Hai triệu không trăm ba mươi tư nghìn đồng"], [10_005_000, "Mười triệu không trăm lẻ năm nghìn đồng"]];
  for (const [n, chu] of cap) assert.equal(docTien(n), chu);
});
