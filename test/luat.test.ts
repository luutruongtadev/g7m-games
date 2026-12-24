import assert from "node:assert/strict";
import { test } from "node:test";
import { BO_BAI, xao } from "@/game/chung";
import type { BanLoTo, BanTienLen, BanXiDach, Phong, Tro } from "@/game/kieu";
import { boTienLen, chanDuoc, chiaTienLen, danhTienLen, lietKe, nhanBo, tenBo, toiTrang } from "@/game/tien-len";
import { chiaXiDach, diem, loai, soBai } from "@/game/xi-dach";
import { hangDu, taoVe } from "@/game/lo-to";
import { loiBauCua, moTo } from "@/game/bau-cua";
import { henXui } from "@/game/li-xi";
import { nhip, taoPhong, vaoPhong, xem, xuLy } from "@/game/phong";

const b = (s: string) => s.split(" ");
const bo = (s: string) => nhanBo(b(s));
const chan = (a: string, c: string) => chanDuoc(bo(a)!, bo(c)!);

function phong(soMay: number, tro: Tro = "tien-len") {
  const { p, toi } = taoPhong("1234", { ten: "Út", mat: "anh", dep: "lao" }, tro, 0);
  for (let i = 0; i < soMay; i++) xuLy(p, toi.id, { t: "them-may" }, 0);
  return { p, toi: toi.id };
}
const tongLai = (p: Phong) => p.nguoi.reduce((t, n) => t + n.lai, 0);
/** Chia đúng bài mong muốn, phần còn lại lấy từ bộ bài. */
function chia(p: Phong, tay: string[]) {
  const dung = tay.flatMap(b); const du = BO_BAI.filter((l) => !dung.includes(l));
  const bai = tay.flatMap((t) => { const x = b(t); return [...x, ...du.splice(0, 13 - x.length)]; });
  chiaTienLen(p, 0, [...bai, ...du]);
  return p.ban as BanTienLen;
}

test("nhận bộ bài", () => {
  assert.equal(tenBo(bo("3b 4c 5r")!), "sảnh 3 lá");
  assert.equal(bo("Kb Ac 2r"), null, "sảnh không được có heo");
  assert.equal(bo("3b 4c"), null);
  assert.equal(tenBo(bo("5b 5c 6b 6c 7b 7c")!), "3 đôi thông");
  assert.equal(bo("Ab Ac 2b 2c Kb Kc"), null, "đôi thông không được có heo");
  assert.equal(bo("3b 3b"), null, "không được nhân đôi một lá");
  assert.equal(tenBo(bo("9b 9c 9r 9h")!), "tứ quý");
  assert.equal(tenBo(bo("10r Jc Qh Kb Ar")!), "sảnh 5 lá");
});

test("chặn bài cùng loại", () => {
  assert.ok(chan("3h", "3r")); assert.ok(!chan("3c", "3r"));
  assert.ok(chan("5b 6b 7h", "5c 6c 7r")); assert.ok(!chan("5b 6b 7b 8b", "3b 4b 5r"), "khác số lá");
  assert.ok(chan("4b 4h", "4c 4r")); assert.ok(!chan("4b 4c 4r", "3b 3c"));
});

test("chặt heo và chặt chồng", () => {
  const thong3 = "5b 5c 6b 6c 7b 7c", thong4 = "5b 5c 6b 6c 7b 7c 8b 8c", tuQuy = "9b 9c 9r 9h";
  assert.ok(chan(thong3, "2h")); assert.ok(!chan(thong3, "2b 2h")); assert.ok(!chan(thong3, "Ah"));
  assert.ok(chan(tuQuy, "2h")); assert.ok(chan(tuQuy, "2b 2h")); assert.ok(chan(tuQuy, thong3)); assert.ok(!chan(tuQuy, "2b 2c 2r"));
  assert.ok(chan(thong4, tuQuy)); assert.ok(chan(thong4, thong3)); assert.ok(chan(thong4, "2b 2h")); assert.ok(!chan(tuQuy, thong4));
  assert.ok(!chan(thong3, "8b 8c 9b 9c 10b 10c")); assert.ok(chan("10b 10c 10r 10h", tuQuy));
});

test("tới trắng", () => {
  assert.equal(toiTrang(b("2b 2c 2r 2h 3b 5c 6c 8r 9h Jb Qc Kr Ah")), "tứ quý heo");
  assert.equal(toiTrang(b("3b 4c 5r 6h 7b 8c 9r 10h Jb Qc Kr Ah Ab")), "sảnh rồng");
  assert.equal(toiTrang(b("3b 3c 4b 4c 5b 5c 6b 6c 7b 7c 9h Jb Kr")), "5 đôi thông");
  assert.equal(toiTrang(b("3b 3c 5b 5c 7b 7c 9b 9c Jb Jc Kb Kc 2h")), "6 đôi");
  assert.equal(toiTrang(b("3b 3c 5b 5c 7b 7c 9b 9c Jb Jc Kb Ac 2h")), null);
});

test("lá nhỏ nhất đi trước và phải đánh kèm", () => {
  const { p } = phong(1);
  const x = chia(p, ["4b 5c 6r 9b 10c Jr Qh Kb Ac 2b 7h 8h 4h", "3b 3c 5b 5r 7b 7c 9r 9c Jb Qc Kr Ar 2h"]);
  const [a, c] = x.ghe;
  assert.equal(x.luot, c);
  assert.throws(() => danhTienLen(p, x, a, ["4b"], 1), /Chưa tới lượt/);
  assert.throws(() => danhTienLen(p, x, c, ["5b"], 1), /lá nhỏ nhất/);
  assert.throws(() => danhTienLen(p, x, c, ["3b", "4b"], 1));
  assert.throws(() => boTienLen(p, x, c, 1), /đi trước/);
  danhTienLen(p, x, c, ["3b"], 1);
  assert.equal(x.luot, a);
});

test("chặt chồng: người bị chặt sau cùng chịu hết", () => {
  const { p } = phong(2);
  const x = chia(p, ["3b 2h 4b 6h 8h 10h Qb Kb Ab Jh 7h 5h 4h", "5b 5c 6b 6c 7b 7c 9b 10b Jb Qc Kc Ac 8b", "9c 9r 9h 3h 10r 10c Jc Jr Qr Kr Ar 8r 8c"]);
  // đổi 3h của nhà ba lấy lá 9b của nhà hai để có tứ quý
  x.tay[x.ghe[2]] = x.tay[x.ghe[2]].map((l) => (l === "3h" ? "9b" : l)); x.tay[x.ghe[1]] = x.tay[x.ghe[1]].map((l) => (l === "9b" ? "3h" : l));
  const [A, B, C] = x.ghe;
  danhTienLen(p, x, A, ["3b"], 1); danhTienLen(p, x, B, ["3h"], 1); boTienLen(p, x, C, 1);
  danhTienLen(p, x, A, ["2h"], 2);
  danhTienLen(p, x, B, b("5b 5c 6b 6c 7b 7c"), 3);
  assert.equal(x.thu[A], undefined, "chưa tính tiền khi vòng chưa xong");
  assert.throws(() => danhTienLen(p, x, C, b("9b 9c 9r 9h"), 4), /Chưa tới lượt/, "đã bỏ lượt thì tứ quý không chặt ngang được");
  x.boLuot = []; x.luot = C;
  danhTienLen(p, x, C, b("9b 9c 9r 9h"), 5);
  boTienLen(p, x, A, 6); boTienLen(p, x, B, 6);
  // heo đỏ 2 lần + ba đôi thông 3 lần = 5 lần cược 10 hạt, nhà B trả hết
  assert.equal(x.thu[A] ?? 0, 0); assert.equal(x.thu[B], -50); assert.equal(x.thu[C], 50);
  assert.equal(x.luot, C); assert.equal(x.ban, null); assert.equal(tongLai(p), 0);
});

test("bốn đôi thông chặt không cần vòng", () => {
  const { p } = phong(2);
  const x = chia(p, ["3b 2h 4b 9c 10c Jc Qc Kc Ah 4r 6h 7h 9h", "5b 5c 6b 6c 7b 7c 8b 8c 3r 10h Qh Kr Ab", "9b 10r Jr 3c 3h 4c 5r 6r 8r Qb Kb Ac 2b"]);
  const [A, B, C] = x.ghe;
  danhTienLen(p, x, A, ["3b"], 1); boTienLen(p, x, B, 1); boTienLen(p, x, C, 1);
  danhTienLen(p, x, A, ["2h"], 2); boTienLen(p, x, B, 2);
  assert.equal(x.luot, C);
  danhTienLen(p, x, B, b("5b 5c 6b 6c 7b 7c 8b 8c"), 3);
  assert.equal(x.ban!.ai, B); assert.equal(x.luot, C);
});

test("hết bài: hưởng sái, cóng, thối heo", () => {
  const { p } = phong(3);
  do chiaTienLen(p, 0); while ((p.ban as BanTienLen).giaiDoan === "het");
  for (const n of p.nguoi) { n.hat = 300; n.lai = 0; }
  const x = p.ban as BanTienLen, [A, B, C, D] = x.ghe;
  x.luot = A;
  x.tay = { [A]: ["Ah"], [B]: ["4c", "9b"], [C]: ["5r", "2h"], [D]: xao(BO_BAI).slice(0, 13).filter((l) => !["Ah", "4c", "9b", "5r", "2h"].includes(l)) };
  while (x.tay[D].length < 13) x.tay[D].push(BO_BAI.find((l) => !Object.values(x.tay).flat().includes(l))!);
  const thoiD = x.tay[D]; x.phaiCo = null;
  danhTienLen(p, x, A, ["Ah"], 1);
  assert.deepEqual(x.cong, [D]);
  boTienLen(p, x, B, 1); boTienLen(p, x, C, 1);
  assert.equal(x.luot, B, "người kế người về nhất được đi");
  danhTienLen(p, x, B, ["9b"], 2); boTienLen(p, x, C, 2); danhTienLen(p, x, B, ["4c"], 3);
  assert.equal(x.giaiDoan, "het"); assert.deepEqual(x.ket!.hang, [A, B, C, D]);
  assert.equal(x.thu[C], -10 - 20, "ba trả nhì 10, thối heo đỏ 20 cho nhất");
  assert.equal(x.thu[B], 10); assert.ok(x.thu[D] <= -30, "cóng trả 30 trở lên"); assert.ok(thoiD.length === 13);
  assert.equal(tongLai(p), 0);
});

test("xì dách: tính điểm và so bài", () => {
  assert.equal(diem(b("Ab 9c")), 20); assert.equal(diem(b("Ab 9c 5r")), 15); assert.equal(diem(b("Ab 5c 5r")), 21); assert.equal(diem(b("Ab 2c 3r 9h")), 15);
  assert.equal(diem(b("Ab Ac 9r")), 21); assert.equal(diem(b("Kb Qc 5r")), 25);
  assert.equal(loai(b("Ab Ac")), "xi-bang"); assert.equal(loai(b("Ab Kc")), "xi-dach"); assert.equal(loai(b("Ab 10c")), "xi-dach"); assert.equal(loai(b("2b 3c 4r 5h 6b")), "ngu-linh"); assert.equal(loai(b("Kb Kc 5r")), "quac");
  assert.equal(soBai(b("Ab Ac"), b("Kb 9c")), 3); assert.equal(soBai(b("Kb 9c"), b("Ab Kc")), -2); assert.equal(soBai(b("Kb 9c"), b("Kc 9b")), 0);
  assert.equal(soBai(b("Kb Qc 5r"), b("Jb Qr 7c")), 0, "cùng quắc thì huề"); assert.equal(soBai(b("Kb 6c"), b("Jb Qr 7c")), 1); assert.equal(soBai(b("2b 3c 4r 5h 6b"), b("Kc 9b")), 2);
});

test("xì dách: giấu bài, con phải đủ 16, cái phải đủ 15", () => {
  const { p, toi } = phong(1, "xi-dach");
  xuLy(p, toi, { t: "bat-dau" }, 0);
  const x = p.ban as BanXiDach, con = x.ghe[0];
  assert.equal(x.cai, toi); assert.throws(() => xuLy(p, con, { t: "xd-chia" }, 0), /Nhà cái/);
  chiaXiDach(p, x, 0, b("10b 5c 9r 4h 2b 7c 8c"));
  assert.throws(() => xuLy(p, con, { t: "xd-dan" }, 1), /16/);
  const nhin = xem(p, toi, 1).ban as unknown as { tay: Record<string, unknown> };
  assert.equal(nhin.tay[con], null); assert.ok(!JSON.stringify(xem(p, toi, 1)).includes('"5c"'));
  xuLy(p, con, { t: "xd-rut" }, 1); xuLy(p, con, { t: "xd-dan" }, 1);
  assert.equal(x.giaiDoan, "cai"); assert.throws(() => xuLy(p, toi, { t: "xd-xet", ai: null }, 2), /15/);
  xuLy(p, toi, { t: "xd-rut" }, 2); xuLy(p, toi, { t: "xd-xet", ai: null }, 2);
  assert.equal(x.giaiDoan, "het"); assert.equal(x.ket[con].ket, "thua"); assert.equal(tongLai(p), 0);
});

test("vé lô tô đúng khuôn", () => {
  for (let i = 0; i < 400; i++) {
    const v = taoVe();
    assert.ok(v.every((h) => h.filter(Boolean).length === 5));
    for (let c = 0; c < 9; c++) {
      const s = v.map((h) => h[c]).filter(Boolean);
      assert.equal(s.length, 5); assert.equal(new Set(s).size, 5);
      assert.ok(s.every((n) => n >= (c ? c * 10 : 1) && n <= (c === 8 ? 90 : c * 10 + 9)));
      for (let k = 0; k < 9; k += 3) { const g = v.slice(k, k + 3).map((h) => h[c]).filter(Boolean); assert.deepEqual(g, [...g].sort((a, z) => a - z)); }
    }
  }
});

test("lô tô: không kinh hụt được, kinh trùng chia hũ", () => {
  const { p, toi } = phong(2, "lo-to");
  xuLy(p, toi, { t: "bat-dau" }, 0); const x = p.ban as BanLoTo;
  assert.throws(() => xuLy(p, toi, { t: "lt-kinh" }, 0));
  xuLy(p, toi, { t: "lt-keu" }, 0); assert.equal(x.hu, 30);
  assert.throws(() => xuLy(p, toi, { t: "lt-kinh" }, 1), /Kinh hụt/);
  assert.ok(!("tui" in xem(p, toi, 1).ban!), "không lộ số sắp kêu");
  const [a, c] = x.ghe; x.ve[c] = x.ve[a].map((h) => [...h]); x.daKeu = x.ve[a][0].filter(Boolean);
  xuLy(p, a, { t: "lt-kinh" }, 100); xuLy(p, c, { t: "lt-kinh" }, 900); nhip(p, 3_200);
  assert.equal(x.giaiDoan, "het"); assert.deepEqual([x.phan[a], x.phan[c]], [15, 15]); assert.equal(tongLai(p), 0);
  assert.deepEqual(x.kinh[0].hang, hangDu(x.ve[a], x.daKeu));
});

test("lô tô: bấm một lần ra một con, không bấm thì không tự kêu", () => {
  const { p, toi } = phong(2, "lo-to"); xuLy(p, toi, { t: "bat-dau" }, 1); const x = p.ban as BanLoTo;
  const cho = (tu: number, den: number) => { for (let t = tu; t < den; t += 500) { p.nguoi[0].luc = t; nhip(p, t); } };
  cho(1, 60_000); assert.equal(x.giaiDoan, "ve", "chưa bấm thì chưa thu tiền vé");
  xuLy(p, toi, { t: "lt-keu" }, 60_000); assert.equal(x.daKeu.length, 1); assert.equal(x.hu, 30);
  xuLy(p, toi, { t: "lt-keu" }, 60_300); assert.equal(x.daKeu.length, 1, "bấm nhầm hai cái");
  cho(60_500, 600_000); assert.equal(x.daKeu.length, 1, "chờ mười phút vẫn không tự kêu");
  xuLy(p, toi, { t: "lt-keu" }, 600_000); assert.equal(x.daKeu.length, 2); assert.equal(x.hu, 30, "không thu tiền vé lần nữa");
  assert.throws(() => xuLy(p, p.nguoi[1].id, { t: "lt-keu" }, 602_000), /Người kêu/);
});

test("lô tô: người kêu vắng thì giao cho người thật khác", () => {
  const { p, toi } = phong(1, "lo-to"); const me = vaoPhong(p, { ten: "Mẹ", mat: "me", dep: "lao" }, 0);
  xuLy(p, toi, { t: "bat-dau" }, 1); xuLy(p, toi, { t: "lt-keu" }, 1); const x = p.ban as BanLoTo; assert.equal(x.keu, toi);
  for (let t = 1; t < 40_000; t += 500) { me.luc = t; nhip(p, t); }
  assert.equal(x.keu, me.id); assert.equal(x.daKeu.length, 1);
  xuLy(p, me.id, { t: "lt-keu" }, 40_000); assert.equal(x.daKeu.length, 2);
});

test("lô tô: kêu dồn dập thì máy vẫn kịp kinh", () => {
  const { p, toi } = phong(3, "lo-to"); xuLy(p, toi, { t: "bat-dau" }, 1); const x = p.ban as BanLoTo;
  let t = 1; for (; x.giaiDoan === "ve" || x.giaiDoan === "keu"; t += 1_050) { p.nguoi[0].luc = t; xuLy(p, toi, { t: "lt-keu" }, t); nhip(p, t + 500); assert.ok(x.daKeu.length < 90); }
  assert.ok(p.nguoi.find((n) => n.id === x.kinh[0].ai)!.may);
});

test("bầu cua trả đúng số hột", () => {
  assert.equal(loiBauCua({ cua: 20, ga: 10 }, ["cua", "ga", "cua"]), 50); assert.equal(loiBauCua({ nai: 10 }, ["cua", "ga", "cua"]), -10); assert.equal(loiBauCua({ tom: 5 }, ["tom", "tom", "tom"]), 15);
  const { p, toi } = phong(1, "bau-cua"); xuLy(p, toi, { t: "bat-dau" }, 0);
  assert.throws(() => xuLy(p, toi, { t: "bc-dat", con: "cua", so: 10 }, 0), /làm cái/);
  const con = p.nguoi[1].id; xuLy(p, con, { t: "bc-dat", con: "cua", so: 20 }, 0);
  assert.throws(() => xuLy(p, con, { t: "bc-dat", con: "cua", so: 7 }, 0));
  moTo(p, p.ban as never, 5, ["cua", "cua", "nai"]);
  assert.deepEqual(p.nguoi.map((n) => n.lai), [-40, 40]);
});

test("bầu cua: cái có mặt thì tự tay xốc, cái là máy hay vắng thì tự xốc", () => {
  const dat = () => { const { p, toi } = phong(1, "bau-cua"); xuLy(p, toi, { t: "bat-dau" }, 0); xuLy(p, p.nguoi[1].id, { t: "bc-dat", con: "ga", so: 5 }, 1); return { p, toi, con: p.nguoi[1].id }; };
  const a = dat(); xuLy(a.p, a.con, { t: "bc-xong" }, 2); nhip(a.p, 3); assert.equal(a.p.ban!.giaiDoan, "dat"); xuLy(a.p, a.toi, { t: "bc-xoc" }, 4); assert.equal(a.p.ban!.giaiDoan, "xoc");
  const c = dat(); xuLy(c.p, c.con, { t: "bc-xong" }, 2); nhip(c.p, 26_000); assert.equal(c.p.ban!.giaiDoan, "xoc", "cái vắng");
  const d = dat(); d.p.nguoi[0].may = true; xuLy(d.p, d.con, { t: "bc-xong" }, 2); assert.equal(d.p.ban!.giaiDoan, "xoc", "cái là máy");
});

test("lì xì: chia đủ, mỗi người một bao, không hái bao người khác", () => {
  for (let i = 0; i < 300; i++) { const c = henXui(137, 6); assert.equal(c.reduce((a, z) => a + z, 0), 137); assert.ok(c.every((x) => x >= 1)); }
  const { p, toi } = phong(0); const vao = (ten: string) => { p.nguoi.push({ ...p.nguoi[0], id: ten, ten, hat: 300 }); return ten; };
  const [a, c] = [vao("a"), vao("c")];
  xuLy(p, toi, { t: "lx-gui", mau: "hen", cho: [a, c], so: 50, loi: " Mau lớn ", henXui: true }, 1);
  assert.equal(p.nguoi[0].hat, 200); const [x, y] = p.bao;
  assert.equal(xem(p, a, 1).bao[0].so, null, "chưa mở thì không thấy số");
  xuLy(p, a, { t: "lx-hai", bao: x.id }, 2); assert.throws(() => xuLy(p, a, { t: "lx-hai", bao: y.id }, 2), /hái rồi/); assert.throws(() => xuLy(p, c, { t: "lx-hai", bao: x.id }, 2), /hái mất/);
  xuLy(p, c, { t: "roi" }, 3); assert.equal(p.nguoi.reduce((t, n) => t + n.hat, 0), 900, "bao không ai hái thì trả lại");
  assert.throws(() => xuLy(p, toi, { t: "lx-gui", mau: "hen", cho: [a], so: 500, loi: "", henXui: false }, 4), /không đủ/);
});

test("khoá chiếu, mời ra, đổi chủ", () => {
  const { p, toi } = phong(2);
  assert.throws(() => xuLy(p, p.nguoi[1].id, { t: "bat-dau" }, 0), /chủ chiếu/);
  const khoa = p.nguoi[1].khoa; xuLy(p, toi, { t: "duoi", ai: p.nguoi[1].id }, 0);
  assert.ok(p.nguoi[1].roi); assert.notEqual(p.nguoi[1].khoa, khoa);
  assert.throws(() => xuLy(p, toi, { t: "tl-bo" }, 0));
  assert.ok(!JSON.stringify(xem(p, toi, 0)).includes(p.nguoi[0].khoa), "không lộ khoá ghế");
});

/* Cho máy đánh liên tục, thời gian giả, kiểm bất biến sau từng nhịp. */
function cay(tro: Tro, soNguoi: number, soVan: number) {
  const { p, toi } = phong(soNguoi - 1, tro);
  p.nguoi[0].may = true;
  let now = 1_000; xuLy(p, toi, { t: "bat-dau" }, now);
  const dem = { van: 0, chat: 0, trang: 0, cong: 0 };
  for (let buoc = 0; dem.van < soVan; buoc++) {
    assert.ok(buoc < soVan * 3_000, `${tro} ${soNguoi} người bị treo ở ${JSON.stringify(p.ban).slice(0, 400)}`);
    now += 700; nhip(p, now);
    const x = p.ban!;
    if (x.tro === "tien-len") {
      const la = Object.values(x.tay).flat(); assert.equal(new Set(la).size, la.length, "trùng bài");
      if (x.giaiDoan === "danh") { assert.ok(x.luot && x.tay[x.luot].length, "tới lượt người hết bài"); assert.ok(!x.ban || x.ban.ai !== x.luot, "tự chặn mình"); }
    }
    if (x.giaiDoan === "het" || x.giaiDoan === "mo") {
      assert.equal(tongLai(p), 0, `${tro}: hạt không cân`);
      if (x.tro === "tien-len") { assert.equal(new Set(x.ket!.hang).size, x.ghe.length); assert.equal(Object.values(x.thu).reduce((a, z) => a + z, 0), 0); if (x.ket!.trang) dem.trang++; if (x.cong.length) dem.cong++; }
      dem.van++; now += 5_000; xuLy(p, toi, { t: "van-moi" }, now);
    }
  }
  dem.chat = p.nguoi.reduce((t, n) => t + n.dem.chat, 0);
  return dem;
}
for (const n of [2, 3, 4, 7]) test(`tiến lên ${n} người, 700 ván`, (t) => t.diagnostic(JSON.stringify(cay("tien-len", n, 700))));
for (const n of [2, 8]) test(`xì dách ${n} người, 700 ván`, () => void cay("xi-dach", n, 700));
for (const n of [2, 8]) test(`bầu cua ${n} người, 700 ván`, () => void cay("bau-cua", n, 700));
for (const n of [2, 8]) test(`lô tô ${n} người, 60 ván`, () => void cay("lo-to", n, 60));

test("người thật bỏ máy: hết giờ thì tự đánh, ván vẫn xong", () => {
  for (const tro of ["tien-len", "xi-dach", "lo-to"] as Tro[]) {
    const { p, toi } = phong(2, tro); let now = 1; xuLy(p, toi, { t: "bat-dau" }, now);
    for (let i = 0; i < 4_000 && p.ban!.giaiDoan !== "het"; i++) nhip(p, (now += 1_000));
    assert.equal(p.ban!.giaiDoan, "het", tro); assert.equal(tongLai(p), 0);
  }
});

test("liệt kê bộ luôn hợp lệ", () => {
  for (let i = 0; i < 200; i++) { const t = xao(BO_BAI).slice(0, 13), cu = lietKe(xao(BO_BAI).slice(0, 13), null)[i % 8] ?? null; for (const x of lietKe(t, cu)) { assert.ok(nhanBo(x.la)); assert.ok(chanDuoc(x, cu)); assert.ok(x.la.every((l) => t.includes(l))); } }
});
