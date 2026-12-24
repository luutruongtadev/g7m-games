import assert from "node:assert/strict";
import { test } from "node:test";
import { TOI_DA } from "@/game/kieu";
import { BO_BAI, xao } from "@/game/chung";
import type { BanCatTe, BanLoTo, BanTienLen, BanXiDach, BanBauCua, Phong, Tro } from "@/game/kieu";
import { boTienLen, chanDuoc, chiaTienLen, danhTienLen, lietKe, nhanBo, tenBo, toiTrang } from "@/game/tien-len";
import { chiaXiDach, diem, loai, soBai } from "@/game/xi-dach";
import { chiaCatTe, danhCatTe, gucTung, lonNhat, mayCatTe, nhipCatTe, soTung, toiTrangCT } from "@/game/cat-te";
import { hangDu, taoVe } from "@/game/lo-to";
import { loiBauCua, moTo } from "@/game/bau-cua";
import { diemDanhTV, nhip, taoPhong, vaoPhong, xem, xuLy } from "@/game/phong";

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
  xuLy(p, toi, { t: "xd-rut" }, 2); assert.throws(() => xuLy(p, toi, { t: "xd-xet", ai: null }, 2), /Nặn xong/); xuLy(p, toi, { t: "xd-nan" }, 2); xuLy(p, toi, { t: "xd-xet", ai: null }, 2);
  assert.equal(x.giaiDoan, "het"); assert.equal(x.ket[con].ket, "thua"); assert.equal(tongLai(p), 0);
});

test("xì dách: đang nặn thì chưa ai biết quắc hay chưa", () => {
  const dung = (bai: string) => { const { p, toi } = phong(0, "xi-dach"), me = vaoPhong(p, { ten: "Mẹ", mat: "me", dep: "lao" }, 0); xuLy(p, toi, { t: "bat-dau" }, 0); const x = p.ban as BanXiDach; chiaXiDach(p, x, 0, b(bai)); return { p, toi, me: me.id, x, song: (t: number) => { for (const n of p.nguoi) n.luc = t; } }; };
  // Mẹ 15 điểm rút trúng K là quắc, cái 19.
  const a = dung("10b 5c 10r 9h Kb 2c 3c 4c"); xuLy(a.p, a.me, { t: "xd-rut" }, 1_000);
  assert.deepEqual(a.x.xong, []); assert.equal(a.x.giaiDoan, "rut"); assert.deepEqual(a.x.ket, {}); assert.equal(a.p.nguoi.find((n) => n.id === a.me)!.dem.quac, 0);
  const cai = xem(a.p, a.toi, 1_000).ban as unknown as { tay: Record<string, unknown>; nan: Record<string, number>; soLa: Record<string, number> };
  assert.equal(cai.tay[a.me], null); assert.ok(!JSON.stringify(cai).includes('"Kb"'), "người khác không thấy lá đang nặn"); assert.equal(cai.soLa[a.me], 3); assert.ok(a.me in cai.nan);
  assert.ok(JSON.stringify(xem(a.p, a.me, 1_000)).includes('"Kb"')); assert.throws(() => xuLy(a.p, a.me, { t: "xd-rut" }, 1_500), /Nặn xong/); assert.throws(() => xuLy(a.p, a.me, { t: "xd-dan" }, 1_500), /Nặn xong/);
  xuLy(a.p, a.me, { t: "xd-nan" }, 5_000); assert.deepEqual(a.x.xong, [a.me]); assert.equal(a.x.giaiDoan, "cai"); xuLy(a.p, a.me, { t: "xd-nan" }, 5_001);
  // Để quên thì 20 giây sau tự mở, tắt máy thì mở sớm hơn.
  const c = dung("10b 5c 10r 9h Kb 2c 3c 4c"); c.song(1_000); xuLy(c.p, c.me, { t: "xd-rut" }, 1_000); c.song(20_500); nhip(c.p, 20_500); assert.equal(c.x.giaiDoan, "rut"); c.song(21_500); nhip(c.p, 21_500); assert.equal(c.x.giaiDoan, "cai");
  // Rút sát giờ vẫn đủ thời gian nặn rồi tính tiếp, không bị máy rút giùm.
  const e = dung("2b 5c 10r 9h 3b 2c 3c 4c"); e.song(44_000); xuLy(e.p, e.me, { t: "xd-rut" }, 44_000); e.song(60_000); nhip(e.p, 60_000); assert.equal(e.x.tay[e.me].length, 3); xuLy(e.p, e.me, { t: "xd-nan" }, 62_000); nhip(e.p, 70_000); assert.equal(e.x.tay[e.me].length, 3); e.song(80_000); nhip(e.p, 80_000); assert.equal(e.x.tay[e.me].length, 4, "hết giờ thì máy chủ rút giùm"); assert.deepEqual(e.x.nan, {});
  // Cái nặn trúng lá quắc thì cũng chờ mở xong mới chung tiền.
  const g = dung("10b 7c 10r 4h Kb 2c 3c"); xuLy(g.p, g.me, { t: "xd-dan" }, 1); xuLy(g.p, g.toi, { t: "xd-rut" }, 2); assert.equal(g.x.giaiDoan, "cai"); xuLy(g.p, g.toi, { t: "xd-nan" }, 3); assert.equal(g.x.giaiDoan, "het"); assert.equal(g.x.ket[g.me].ket, "an"); assert.equal(tongLai(g.p), 0);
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

/** Ba người, người đầu đi trước. Bài chia theo thứ tự ghế. */
function chiaCT(tay: string[], cuoc = 10) {
  const { p, toi } = phong(tay.length - 1, "cat-te"); p.cuoc = cuoc;
  const id = p.nguoi.map((n) => n.id); p.nho.ct = { ghe: id, hang: [toi] };
  chiaCatTe(p, 0, tay.flatMap(b)); const x = p.ban as BanCatTe; let now = 0;
  const danh = (i: number, la: string, up = false) => danhCatTe(p, x, id[i], la, up, now);
  const gom = () => { assert.equal(x.giaiDoan, "gom"); assert.equal(nhipCatTe(p, x, now + 100), false, "chưa kịp coi đã gom"); now += 3_000; assert.ok(nhipCatTe(p, x, now)); };
  return { p, x, id, danh, gom, lai: () => p.nguoi.map((n) => n.lai) };
}

test("cát tê: chặn phải cùng chất và lớn hơn, đi đầu không được úp", () => {
  const { x, id, danh, gom } = chiaCT(["9b 2c 3c 4c 5r 6r", "10b Kr 7h 8h 9h 10h", "8b Ab Qc Jc 2h 3h"]);
  assert.throws(() => danh(1, "10b"), /lượt/); assert.throws(() => danh(0, "9b", true), /đi đầu/); assert.throws(() => danh(0, "Ab"), /không có/);
  danh(0, "9b"); assert.throws(() => danh(1, "Kr"), /cùng chất/); danh(1, "10b");
  assert.throws(() => danh(2, "8b"), /lớn hơn/, "phải lớn hơn lá đang lớn nhất, không phải lá đi đầu"); danh(2, "Ab");
  assert.equal(lonNhat(x.ra)!.ai, id[2]); assert.equal(x.luot, null); assert.throws(() => danh(0, "2c"), /lượt/); gom();
  assert.deepEqual(x.an, [id[2]]); assert.equal(x.luot, id[2], "ăn vòng thì đi đầu"); assert.equal(soTung(x, id[2]), 1);
  danh(2, "2h"); danh(0, "2c", true); danh(1, "10h", true); gom(); assert.equal(x.luot, id[2], "lá úp không ăn được, dù cùng chất lớn hơn");
});

/** Ba người đánh xong bốn vòng: người 0 và 1 có tùng, người 2 gục tùng, người 1 ăn vòng 4. */
function toiChung() {
  const v = chiaCT(["Ab Kb 2c 3c Kr 5h", "Ac Kc 2b 3b 4r 9h", "2r 3r 5r 6r 7r Kh"]), { danh, gom, x, p } = v;
  danh(0, "Ab"); danh(1, "2b", true); danh(2, "2r", true); gom(); danh(0, "Kb"); danh(1, "3b", true); danh(2, "3r", true); gom();
  danh(0, "2c"); danh(1, "Kc"); danh(2, "5r", true); gom(); danh(1, "Ac"); danh(2, "6r", true); danh(0, "3c", true); gom();
  const canh = () => { const t = x.luotTu; assert.equal(x.giaiDoan, "chung"); assert.equal(x.luot, null); assert.equal(nhipCatTe(p, x, t + 1_000), false, "chưa đổi cảnh xong"); assert.ok(nhipCatTe(p, x, t + 3_000)); };
  return { ...v, canh };
}

test("cát tê: chưng bài, giành quyền chưng rồi sổ", () => {
  const { x, p, id, danh, gom, canh, lai } = toiChung();
  assert.deepEqual(x.chet, [id[2]]); assert.throws(() => danh(1, "4r"), /lượt/, "đang đổi cảnh"); canh();
  assert.equal(x.luot, id[1], "người ăn vòng 4 chưng trước"); assert.throws(() => danh(1, "4r", true), /đưa ngửa/);
  danh(1, "4r"); assert.throws(() => danh(0, "5h", true), /đưa ngửa/); danh(0, "Kr"); assert.equal(lonNhat(x.ra)!.ai, id[0], "rô lớn hơn thì giành quyền chưng"); gom();
  assert.deepEqual(x.chung!.map((r) => r.la), ["4r", "Kr"], "bài chưng còn nằm trên chiếu"); assert.equal(x.giaiDoan, "danh"); assert.equal(x.luot, id[0], "người giữ chưng sổ trước");
  const thay = JSON.stringify(xem(p, id[2], 0).ban); assert.ok(thay.includes('"Kr"') && thay.includes('"4r"')); assert.ok(!thay.includes('"9h"') && !thay.includes('"5h"'), "lá cuối chưa sổ thì chưa ai biết");
  assert.throws(() => danh(1, "9h"), /lượt/, "chưa ai sổ thì chưa được lật"); danh(0, "5h");
  assert.equal(x.giaiDoan, "gom", "người giữ chưng sổ là hết ván, khỏi chờ ai"); assert.equal(x.luot, null); assert.deepEqual(x.ra, [{ ai: id[0], la: "5h", up: false }, { ai: id[1], la: "9h", up: false }], "người gục tùng không lật"); assert.throws(() => danh(1, "9h"), /lượt/);
  const mo = JSON.stringify(xem(p, id[2], 0).ban); assert.ok(mo.includes('"9h"') && mo.includes('"5h"'), "sổ rồi thì ai cũng thấy"); gom();
  assert.equal(x.giaiDoan, "het"); assert.equal(x.ket!.hang[0], id[1], "9 cơ lớn hơn 5 cơ"); assert.deepEqual(lai(), [-10, 30, -20]);
});

test("cát tê: không giành được vẫn phải đưa ra một lá ngửa", () => {
  const { x, p, id, danh, gom, canh } = toiChung(); canh();
  danh(1, "4r"); danh(0, "5h"); assert.equal(lonNhat(x.ra)!.ai, id[1], "khác chất thì không giành được, có rô lớn hơn mà không ra thì thôi");
  assert.ok(JSON.stringify(xem(p, id[1], 0).ban).includes('"5h"'), "lá đưa ra ai cũng thấy"); gom();
  assert.equal(x.luot, id[1]); danh(1, "9h"); assert.deepEqual(x.ra.map((r) => r.la), ["9h", "Kr"]); gom(); assert.equal(x.ket!.hang[0], id[1], "không ai có lá cơ lớn hơn thì người chưng ăn");
});

test("cát tê: tới lúc sổ mà không bấm thì tự lật", () => {
  const { x, p, id, danh, gom, canh } = toiChung(); canh(); danh(1, "4r"); danh(0, "Kr"); gom();
  p.nguoi[0].luc = x.luotTu; assert.equal(nhipCatTe(p, x, x.luotTu + 7_000), false); assert.ok(nhipCatTe(p, x, x.luotTu + 8_000)); assert.deepEqual(x.ra.map((r) => [r.ai, r.la, r.up]), [[id[0], "5h", false], [id[1], "9h", false]]);
});

test("cát tê: úp ở vòng bốn mà chưa có tùng là gục liền, khỏi đợi hết vòng", () => {
  const { x, id, danh, gom } = chiaCT(["Ab Kb 2c 3c Kr 5h", "Ac Kc 2b 3b 4r 9h", "2r 3r 5r 6r 7r Kh"]);
  danh(0, "Ab"); danh(1, "2b", true); danh(2, "2r", true); assert.deepEqual(gucTung(x), []); gom(); danh(0, "Kb"); danh(1, "3b", true); danh(2, "3r", true); gom();
  danh(0, "2c"); danh(1, "Kc"); danh(2, "5r", true); assert.deepEqual(gucTung(x), [], "còn 3 lá thì vẫn còn một vòng để gỡ"); gom();
  danh(1, "Ac"); assert.deepEqual(gucTung(x), []); danh(2, "6r", true); assert.deepEqual(gucTung(x), [id[2]]); assert.deepEqual(x.chet, []);
  danh(0, "3c", true); assert.deepEqual(gucTung(x), [id[2]], "có tùng rồi thì úp cũng không gục"); gom(); assert.deepEqual(gucTung(x), x.chet);
});

test("cát tê: ăn hết bốn vòng thì khỏi chưng", () => {
  const { x, id, danh, gom, lai } = chiaCT(["Ab Kb Qb Jb 2c 3c", "2b 3b 4b 5b 6r 7r"]);
  for (const [a, c] of [["Ab", "2b"], ["Kb", "3b"], ["Qb", "4b"], ["Jb", "5b"]]) { danh(0, a); danh(1, c, true); gom(); }
  assert.equal(x.giaiDoan, "het"); assert.deepEqual(x.an, Array(4).fill(id[0])); assert.deepEqual(lai(), [20, -20]);
});

test("cát tê: tới trắng", () => {
  const T = (x: string) => toiTrangCT(b(x))?.ten;
  assert.equal(T("9b 9c 9r 9h 2b Kc"), "tứ quý 9"); assert.equal(T("2b 5b 7b 9b Jb Ab"), "6 lá cùng chất"); assert.equal(T("2b 2c 3r 4h 5b 5c"), "6 lá dưới 6");
  assert.equal(T("2b 2c 3r 4h 5b 6c"), undefined); assert.equal(T("Ab 2c 3r 4h 5b 5c"), undefined, "át là lá lớn nhất");
  const a = chiaCT(["2b 2c 3r 4h 5b 5c", "9b 9c 9r 9h Kb Kc", "2r 5r 7r Jr Qr Ar"]);
  assert.equal(a.x.ket!.trang, "tứ quý 9"); assert.deepEqual(a.lai(), [-30, 60, -30]);
  const c = chiaCT(["2b 5b 7b 9b Jb Kb", "3c 6c 7c 9c Jc Ac"]); assert.equal(c.x.ket!.hang[0], c.id[1], "cùng loại thì so lá lớn nhất");
});

test("cát tê: không lộ bài tay và lá úp của người khác", () => {
  const { p, x, id, danh } = chiaCT(["9b 2c 3c 4c 5r 6r", "10b Kr 7h 8h 9h 10h", "8b Ab Qc Jc 2h 3h"]);
  danh(0, "9b"); danh(1, "Kr", true);
  const thay = (i: number) => JSON.stringify(xem(p, id[i], 0).ban);
  for (const l of ["Kr", "7h", "10b"]) assert.ok(!thay(0).includes(`"${l}"`), l); assert.ok(thay(1).includes('"Kr"'), "mình úp thì mình biết");
  assert.ok(thay(0).includes('"9b"')); assert.deepEqual((xem(p, id[0], 0).ban as { soLa: object }).soLa, { [id[0]]: 5, [id[1]]: 5, [id[2]]: 6 });
  assert.equal(mayCatTe(x, id[2]).la, "Ab", "chưa có tùng thì chặn");
});

const hs = (ten: string) => ({ ten, mat: "me", dep: "lao" }) as const;
test("chiếu chỉ chứa đúng số người của từng trò", () => {
  for (const [tro, so, ten] of [["tien-len", 4, "Tiến lên"], ["cat-te", 6, "Cát tê"], ["xi-dach", 8, "Xì dách"], ["bau-cua", 8, "Bầu cua"], ["lo-to", 8, "Lô tô"]] as const) {
    const { p, toi } = phong(0, tro); for (let i = 1; i < so; i++) vaoPhong(p, hs(`N${i}`), 0);
    assert.throws(() => vaoPhong(p, hs("Dư"), 0), new RegExp(`Chiếu ${ten} đủ ${so} người`)); assert.throws(() => xuLy(p, toi, { t: "them-may" }, 0), new RegExp(`tối đa ${so} người`));
    xuLy(p, toi, { t: "bat-dau" }, 0); const b = p.ban!; if ("ghe" in b) assert.equal(new Set([...b.ghe, ..."cai" in b ? [b.cai] : []]).size, so, `${ten}: ai cũng có bài`);
  }
});

test("người thật vào thì máy nhường ghế, đang dở ván cũng được", () => {
  for (const tro of ["tien-len", "cat-te", "xi-dach", "bau-cua", "lo-to"] as const) {
    const { p, toi } = phong(TOI_DA[tro] - 1, tro); let now = 0; xuLy(p, toi, { t: "bat-dau" }, now); for (let i = 0; i < 6; i++) nhip(p, (now += 900));
    const me = vaoPhong(p, hs("Mẹ 9"), now), con = () => p.nguoi.filter((n) => !n.roi); assert.equal(con().length, TOI_DA[tro]); assert.ok(con().some((n) => n.id === me.id)); assert.match(p.tin.at(-1)!.chu, /Mẹ 9 vào thế /);
    for (let i = 0; i < 3_000 && p.ban && p.ban.giaiDoan !== "het" && p.ban.giaiDoan !== "mo"; i++) { now += 900; for (const n of con()) n.luc = now; nhip(p, now); if (p.ban?.tro === "lo-to" && p.ban.keu === toi) try { xuLy(p, toi, { t: "lt-keu" }, now); } catch { /* chưa tới lúc kêu */ } }
    assert.ok(p.ban && ["het", "mo"].includes(p.ban.giaiDoan), `${tro} xong ván`); assert.equal(p.nguoi.reduce((a, n) => a + n.lai, 0), 0, `${tro} cân hạt`);
    now += 9_000; for (const n of p.nguoi) n.luc = now; const cu = p.soVan; xuLy(p, toi, { t: "van-moi" }, now); assert.equal(p.soVan, cu, `${tro}: Mẹ chưa sẵn sàng thì chưa chia`); xuLy(p, me.id, { t: "van-moi" }, now); assert.equal(p.soVan, cu + 1); const b = p.ban!; if ("ghe" in b) { assert.ok([...b.ghe, ..."cai" in b ? [b.cai] : []].includes(me.id), `${tro}: ván sau Mẹ có bài`); assert.ok(b.ghe.every((id) => !p.nguoi.find((n) => n.id === id)!.roi)); }
  }
});

/** Ba người thật và một máy, ván đầu vừa xong lúc `xong`. */
function hetVan() {
  const { p, toi } = phong(1, "bau-cua"), me = vaoPhong(p, hs("Mẹ 9"), 0).id, ti = vaoPhong(p, hs("Tí 9"), 0).id; const co = (now: number, ...ds: string[]) => { for (const n of p.nguoi) if (ds.includes(n.id)) n.luc = now; };
  let now = 0; xuLy(p, toi, { t: "bat-dau" }, now); assert.throws(() => xuLy(p, me, { t: "van-moi" }, now), /chưa xong/);
  while (p.ban!.giaiDoan !== "mo") { now += 1_000; co(now, toi, me, ti); if (p.ban!.giaiDoan === "dat") for (const id of [me, ti]) if (id !== (p.ban as BanBauCua).cai) xuLy(p, id, { t: "bc-xong" }, now); nhip(p, now); if (p.ban!.giaiDoan === "dat" && now > 6_000) xuLy(p, (p.ban as BanBauCua).cai, { t: "bc-xoc" }, now); }
  return { p, toi, me, ti, co, xong: now };
}

test("hết ván: ai cũng sẵn sàng mới chia ván mới", () => {
  { const { p, toi, me, ti, co, xong } = hetVan(); const now = xong + 5_000; co(now, toi, me, ti);
    xuLy(p, me, { t: "van-moi" }, now); xuLy(p, me, { t: "van-moi" }, now); assert.deepEqual(p.sanSang, [me], "bấm hai lần vẫn tính một"); assert.equal(nhip(p, now), false); assert.equal(p.soVan, 1);
    xuLy(p, toi, { t: "van-moi" }, now); assert.equal(p.soVan, 1, "chủ chiếu bấm cũng phải chờ"); assert.deepEqual(xem(p, ti, now).sanSang, [me, toi]);
    xuLy(p, ti, { t: "van-moi" }, now); assert.equal(p.soVan, 2); assert.equal(p.ban!.giaiDoan, "dat"); assert.deepEqual(xem(p, ti, now).sanSang, [], "ván mới thì bấm lại từ đầu"); }
  { const { p, toi, me, ti, co, xong } = hetVan(); xuLy(p, me, { t: "van-moi" }, xong + 500); assert.equal(p.sanSang, undefined, "bấm dính từ ván trước thì không tính");
    for (const id of [toi, me, ti]) xuLy(p, id, { t: "van-moi" }, xong + 1_000); assert.equal(p.soVan, 1, "kết quả hiện ít nhất 3 giây"); co(xong + 3_000, toi, me, ti); assert.equal(nhip(p, xong + 2_900), false); assert.ok(nhip(p, xong + 3_000)); assert.equal(p.soVan, 2); }
  { const { p, toi, me, ti, co, xong } = hetVan(); let now = xong + 5_000; for (const id of [toi, me]) xuLy(p, id, { t: "van-moi" }, now); now += 20_000; co(now, toi, me); assert.equal(nhip(p, now), false, "Tí mới im 20 giây thì còn chờ");
    now += 10_000; co(now, toi, me); assert.ok(nhip(p, now), "Tí tắt máy thì khỏi chờ"); assert.equal(p.soVan, 2); assert.ok(p.nguoi.some((n) => n.id === ti && !n.roi)); }
  { const { p, toi, me, ti, co, xong } = hetVan(); const now = xong + 5_000; co(now, toi, me, ti); for (const id of [toi, me]) xuLy(p, id, { t: "van-moi" }, now); xuLy(p, ti, { t: "roi" }, now); assert.ok(nhip(p, now), "Tí bỏ về thì chia luôn"); assert.equal(p.soVan, 2); }
  { const { p, toi, me, co, ti, xong } = hetVan(); const now = xong + 5_000; co(now, toi, me, ti); xuLy(p, me, { t: "van-moi" }, now); xuLy(p, toi, { t: "ve-phong" }, now); assert.equal(p.sanSang, undefined, "đổi trò thì bỏ hết"); assert.equal(nhip(p, now), false); }
  { const { p, toi } = phong(0, "bau-cua"), me = vaoPhong(p, hs("Mẹ 9"), 0).id; xuLy(p, toi, { t: "bat-dau" }, 0); xuLy(p, me, { t: "bc-dat", con: "cua", so: 5 }, 0); xuLy(p, me, { t: "bc-xong" }, 0); xuLy(p, toi, { t: "bc-xoc" }, 0); nhip(p, 3_000);
    xuLy(p, toi, { t: "van-moi" }, 8_000); xuLy(p, me, { t: "roi" }, 8_000); assert.ok(nhip(p, 8_000)); assert.equal(p.soVan, 1); assert.match(p.tin.at(-1)!.chu, /ít nhất 2 người/, "còn một mình thì báo, không treo"); assert.equal(nhip(p, 8_100), false); }
});

test("nhường cái thì phải chọn người", () => {
  for (const tro of ["bau-cua", "xi-dach"] as const) {
    const { p, toi } = phong(1, tro), me = vaoPhong(p, hs("Mẹ 9"), 0).id, ti = vaoPhong(p, hs("Tí 9"), 0).id, may = p.nguoi.find((n) => n.may)!.id; xuLy(p, toi, { t: "bat-dau" }, 0); const cai = () => (p.ban as BanXiDach).cai, gd = (): string => p.ban!.giaiDoan; assert.equal(cai(), toi);
    for (const ai of [undefined, "la", ""]) assert.throws(() => xuLy(p, toi, { t: "nhuong-cai", ai: ai as string }, 0), /Chọn người/);
    assert.throws(() => xuLy(p, toi, { t: "nhuong-cai", ai: toi }, 0), /đang làm cái rồi/); assert.throws(() => xuLy(p, me, { t: "nhuong-cai", ai: ti }, 0), /đâu có làm cái/);
    p.nguoi.find((n) => n.id === toi)!.luc = 30_000; assert.throws(() => xuLy(p, toi, { t: "nhuong-cai", ai: me }, 30_000), /đang vắng/); for (const n of p.nguoi) n.luc = 30_000;
    xuLy(p, toi, { t: "nhuong-cai", ai: ti }, 30_000); assert.equal(cai(), ti, `${tro}: đúng người được chọn, không phải người kế`); assert.match(p.tin.at(-1)!.chu, /Út nhường cái cho Tí 9/); assert.equal(p.ban!.giaiDoan, "dat"); assert.equal(xem(p, ti, 30_000).cai, ti);
    xuLy(p, ti, { t: "nhuong-cai", ai: may }, 30_000); assert.equal(cai(), may, "nhường cho máy cũng được"); xuLy(p, toi, { t: "nhuong-cai", ai: me }, 30_000); assert.equal(cai(), me, "chủ chiếu đổi được cái");
    if (tro === "bau-cua") { xuLy(p, toi, { t: "bc-dat", con: "cua", so: 5 }, 30_000); xuLy(p, me, { t: "bc-xoc" }, 30_000); assert.throws(() => xuLy(p, me, { t: "nhuong-cai", ai: ti }, 30_000), /Xong ván rồi/); nhip(p, 33_000); assert.equal(p.ban!.giaiDoan, "mo"); }
    else { xuLy(p, me, { t: "xd-chia" }, 30_000); if (gd() !== "het") assert.throws(() => xuLy(p, me, { t: "nhuong-cai", ai: ti }, 30_000), /Xong ván rồi/); let now = 30_000; while (gd() !== "het") { now += 1_200; for (const n of p.nguoi) n.luc = now; nhip(p, now); assert.ok(now < 900_000); } }
    const now = 1_000_000; for (const n of p.nguoi) n.luc = now; xuLy(p, me, { t: "nhuong-cai", ai: ti }, now); assert.equal(cai(), me, "ván vừa xong vẫn ghi đúng cái cũ"); for (const id of [toi, me, ti]) xuLy(p, id, { t: "van-moi" }, now); assert.equal(cai(), ti, `${tro}: ván sau người được chọn làm cái`);
  }
});

test("đổi sang trò ít chỗ hơn: bớt máy, dư người thật thì báo", () => {
  const { p, toi } = phong(5, "bau-cua"); vaoPhong(p, hs("Mẹ 9"), 0); xuLy(p, toi, { t: "tro", tro: "tien-len" }, 0);
  assert.equal(p.tro, "tien-len"); const con = p.nguoi.filter((n) => !n.roi); assert.equal(con.length, 4); assert.equal(con.filter((n) => !n.may).length, 2);
  const q = phong(0, "cat-te"); for (let i = 1; i < 6; i++) vaoPhong(q.p, hs(`N${i}`), 0);
  assert.throws(() => xuLy(q.p, q.toi, { t: "tro", tro: "tien-len" }, 0), /Tiến lên tối đa 4 người, chiếu đang có 6/); assert.equal(q.p.tro, "cat-te");
});

test("người tắt máy hơn hai phút thì nhường ghế, mới tắt thì còn giữ", () => {
  const { p, toi } = phong(0, "tien-len"); const [a] = ["A", "B", "C"].map((t) => vaoPhong(p, hs(t), 0)); const song = (now: number) => { for (const n of p.nguoi) if (n !== a) n.luc = now; };
  song(100_000); assert.throws(() => vaoPhong(p, hs("Dư"), 100_000), /đủ 4 người/);
  song(130_000); const du = vaoPhong(p, hs("Dư"), 130_000); assert.ok(a.roi); assert.ok(!du.roi); assert.equal(p.nguoi.find((n) => n.id === toi)!.roi, undefined);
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

test("thả cảm xúc: cả chiếu thấy, thả dồn thì chặn, cũ thì thôi hiện", () => {
  const { p, toi } = phong(0), a = p.nguoi[0], b = vaoPhong(p, { ten: "Mẹ", mat: "me", dep: "lao" }, 0); let g = 1_000_000; assert.equal(a.id, toi);
  p.nguoi.forEach((n) => { n.luc = g; });
  xuLy(p, a.id, { t: "cam", hinh: "cuoi" }, g); xuLy(p, b.id, { t: "cam", hinh: "vit" }, g + 100);
  assert.deepEqual(xem(p, b.id, g + 200).cam.map((c) => [c.ai, c.hinh]), [[a.id, "cuoi"], [b.id, "vit"]]);
  assert.throws(() => xuLy(p, a.id, { t: "cam", hinh: "bom" as never }, g), /Không có hình/);
  for (let i = 1; i < 4; i++) xuLy(p, a.id, { t: "cam", hinh: "phao" }, g + i * 300);
  assert.throws(() => xuLy(p, a.id, { t: "cam", hinh: "phao" }, g + 1_500), /Từ từ/);
  xuLy(p, b.id, { t: "cam", hinh: "tim" }, g + 1_500);
  g += 5_100; xuLy(p, a.id, { t: "cam", hinh: "dep" }, g);
  const so = p.cam!.map((c) => c.id); assert.deepEqual(so, [...new Set(so)].sort((x, y) => x - y), "số thứ tự tăng dần, không trùng");
  assert.equal(xem(p, b.id, g + 7_900).cam.length, 1); assert.equal(xem(p, b.id, g + 8_100).cam.length, 0);
  xuLy(p, a.id, { t: "cam", hinh: "ngu" }, g + 60_000); assert.equal(p.cam!.length, 1, "hình cũ được dọn");
});

test("thả cảm xúc: chơi một mình thì máy đáp lại, có người khác thì máy im", () => {
  const { p } = phong(2), a = p.nguoi[0]; let g = 1_000_000, dap = 0;
  for (let i = 0; i < 60; i++) { g += 20_000; a.luc = g; xuLy(p, a.id, { t: "cam", hinh: "vit" }, g); const m = p.cam!.filter((c) => c.ai !== a.id); assert.ok(m.length <= 1); if (m.length) { dap++; assert.ok(m[0].luc >= g + 900 && m[0].luc < g + 2_200 && p.nguoi.find((n) => n.id === m[0].ai)!.may); } }
  assert.ok(dap > 15 && dap < 55, `máy đáp ${dap}/60 lần`);
  const b = vaoPhong(p, { ten: "Mẹ", mat: "me", dep: "lao" }, g);
  for (let i = 0; i < 40; i++) { g += 20_000; a.luc = b.luc = g; xuLy(p, a.id, { t: "cam", hinh: "cuoi" }, g); assert.equal(p.cam!.length, 1); }
});

test("treo lì xì trong chiếu: cả nhà thấy mã, không nhận mã bậy", () => {
  const { p, toi } = phong(1); xuLy(p, toi, { t: "lx-treo", ma: "abcdefghij" }, 1); xuLy(p, toi, { t: "lx-treo", ma: "abcdefghij" }, 2);
  assert.deepEqual(xem(p, p.nguoi[1].id, 2).liXi, [{ ma: "abcdefghij", ai: toi }]); assert.throws(() => xuLy(p, toi, { t: "lx-treo", ma: "../../x" }, 3));
  delete p.liXi; assert.deepEqual(xem(p, toi, 4).liXi, [], "phòng tạo trước bản này");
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
/** Đếm bài sau từng nước đi: lá nào cũng có thật, không lá nào có hai bản, đã rời tay thì không quay lại tay ai. */
function demBai() {
  let van = -1, goc = new Set<string>(), daRa = new Set<string>();
  return (x: NonNullable<Phong["ban"]>) => {
    if (x.tro !== "tien-len" && x.tro !== "cat-te" && x.tro !== "xi-dach") return;
    if (x.tro === "xi-dach") { if (x.giaiDoan !== "dat") assert.deepEqual([...x.bo, ...Object.values(x.tay).flat()].sort(), [...BO_BAI].sort(), "bài trên tay cộng bộ còn lại phải đúng 52 lá"); return; }
    const tay = Object.values(x.tay).flat();
    if (x.van !== van) { van = x.van; goc = new Set(tay); daRa = new Set(); assert.equal(tay.length, x.ghe.length * (x.tro === "cat-te" ? 6 : 13)); for (const l of tay) assert.ok(BO_BAI.includes(l), l); }
    assert.equal(new Set(tay).size, tay.length, "hai lá trùng nhau");
    for (const l of tay) assert.ok(goc.has(l) && !daRa.has(l), `${l} ở đâu ra`);
    for (const l of goc) if (!tay.includes(l)) daRa.add(l);
    for (const l of x.tro === "cat-te" ? [...x.ra, ...(x.chung ?? [])].map((r) => r.la) : x.ban?.bo.la ?? []) assert.ok(daRa.has(l), `${l} vừa trên chiếu vừa trên tay`);
  };
}

test("bộ bài: đúng 52 lá khác nhau, xáo xong vẫn đủ 52", () => {
  assert.equal(BO_BAI.length, 52); assert.equal(new Set(BO_BAI).size, 52);
  for (let i = 0; i < 5_000; i++) assert.equal(new Set(xao(BO_BAI)).size, 52);
  assert.equal(new Set(BO_BAI).size, 52, "xáo không đụng tới bộ gốc");
});

test("xì dách tám người thật cùng rút và nặn: lúc nào cũng đủ 52 lá", () => {
  const { p, toi } = phong(0, "xi-dach"); for (let i = 1; i < 8; i++) vaoPhong(p, { ten: `N${i}`, mat: "me", dep: "lao" }, 0);
  const dem = demBai(); let rut = 0, now = 0;
  for (let van = 0; van < 400; van++) {
    now += 10_000; for (const n of p.nguoi) n.luc = now; if (van) for (const n of p.nguoi) xuLy(p, n.id, { t: "van-moi" }, now); else xuLy(p, toi, { t: "bat-dau" }, now); const x = p.ban as BanXiDach; xuLy(p, x.cai, { t: "xd-chia" }, now); dem(x);
    for (let v = 0; v < 6 && x.giaiDoan !== "het"; v++) for (const id of [...x.ghe, x.cai]) {
      if (p.ban!.giaiDoan === "het" || (id === x.cai ? x.giaiDoan !== "cai" : x.xong.includes(id) || x.giaiDoan !== "rut")) continue;
      if (x.tay[id].length < 5 && diem(x.tay[id]) < 20) { xuLy(p, id, { t: "xd-rut" }, now); rut++; dem(x); assert.throws(() => xuLy(p, id, { t: "xd-rut" }, now)); xuLy(p, id, { t: "xd-nan" }, now); }
      else xuLy(p, id, id === x.cai ? { t: "xd-xet", ai: null } : { t: "xd-dan" }, now);
      dem(x);
    }
    assert.equal(x.giaiDoan, "het");
  }
  assert.ok(rut > 2_000); assert.equal(tongLai(p), 0);
});

function cay(tro: Tro, soNguoi: number, soVan: number) {
  const demLa = demBai();
  const { p, toi } = phong(soNguoi - 1, tro);
  p.nguoi[0].may = true;
  let now = 1_000; xuLy(p, toi, { t: "bat-dau" }, now);
  const dem = { van: 0, chat: 0, trang: 0, cong: 0 };
  for (let buoc = 0; dem.van < soVan; buoc++) {
    assert.ok(buoc < soVan * 3_000, `${tro} ${soNguoi} người bị treo ở ${JSON.stringify(p.ban).slice(0, 400)}`);
    now += 700; nhip(p, now);
    const x = p.ban!; demLa(x);
    if (x.tro === "tien-len") {
      const la = Object.values(x.tay).flat(); assert.equal(new Set(la).size, la.length, "trùng bài");
      if (x.giaiDoan === "danh") { assert.ok(x.luot && x.tay[x.luot].length, "tới lượt người hết bài"); assert.ok(!x.ban || x.ban.ai !== x.luot, "tự chặn mình"); }
    }
    if (x.tro === "cat-te" && x.giaiDoan === "danh") {
      const con = x.ghe.filter((id) => !x.chet.includes(id)), la = [...Object.values(x.tay).flat(), ...x.ra.map((r) => r.la)];
      assert.equal(new Set(la).size, la.length, "trùng bài"); assert.ok(con.includes(x.luot!) && !x.ra.some((r) => r.ai === x.luot), "tới lượt người đã đánh hoặc gục tùng");
      for (const id of con) assert.equal(x.tay[id].length, 6 - x.an.length - (x.ra.some((r) => r.ai === id) ? 1 : 0));
    }
    if (x.giaiDoan === "het" || x.giaiDoan === "mo") {
      assert.equal(tongLai(p), 0, `${tro}: hạt không cân`);
      if (x.tro === "tien-len") { assert.equal(new Set(x.ket!.hang).size, x.ghe.length); assert.equal(Object.values(x.thu).reduce((a, z) => a + z, 0), 0); if (x.ket!.trang) dem.trang++; if (x.cong.length) dem.cong++; }
      if (x.tro === "cat-te") { if (x.ket!.trang) dem.trang++; dem.cong += x.chet.length; if (x.an.length === 4) dem.chat++; assert.equal(new Set(x.ket!.hang).size, x.ghe.length); assert.ok(!x.chet.includes(x.ket!.hang[0])); }
      dem.van++; now += 5_000; xuLy(p, toi, { t: "van-moi" }, now);
    }
  }
  if (tro === "tien-len") dem.chat = p.nguoi.reduce((t, n) => t + n.dem.chat, 0);
  return dem;
}
for (const n of [2, 3, 4]) test(`tiến lên ${n} người, 700 ván`, (t) => t.diagnostic(JSON.stringify(cay("tien-len", n, 700))));
for (const n of [2, 3, 4, 5, 6]) test(`cát tê ${n} người, 700 ván`, (t) => t.diagnostic(JSON.stringify(cay("cat-te", n, 700))));
for (const n of [2, 8]) test(`xì dách ${n} người, 700 ván`, () => void cay("xi-dach", n, 700));
for (const n of [2, 8]) test(`bầu cua ${n} người, 700 ván`, () => void cay("bau-cua", n, 700));
for (const n of [2, 8]) test(`lô tô ${n} người, 60 ván`, () => void cay("lo-to", n, 60));

test("người thật bỏ máy: hết giờ thì tự đánh, ván vẫn xong", () => {
  for (const tro of ["tien-len", "cat-te", "xi-dach", "lo-to"] as Tro[]) {
    const { p, toi } = phong(2, tro); let now = 1; xuLy(p, toi, { t: "bat-dau" }, now);
    for (let i = 0; i < 4_000 && p.ban!.giaiDoan !== "het"; i++) nhip(p, (now += 1_000));
    assert.equal(p.ban!.giaiDoan, "het", tro); assert.equal(tongLai(p), 0);
  }
});

test("liệt kê bộ luôn hợp lệ", () => {
  for (let i = 0; i < 200; i++) { const t = xao(BO_BAI).slice(0, 13), cu = lietKe(xao(BO_BAI).slice(0, 13), null)[i % 8] ?? null; for (const x of lietKe(t, cu)) { assert.ok(nhanBo(x.la)); assert.ok(chanDuoc(x, cu)); assert.ok(x.la.every((l) => t.includes(l))); } }
});

test("màn hình TV: chủ bật mới có, TV tắt máy thì báo cho điện thoại hiện lại bàn", () => {
  const { p, toi } = phong(2), tv = (now: number) => xem(p, toi, now).tv;
  assert.equal(tv(0), "tat"); assert.equal(diemDanhTV(p, 0), false, "chưa bật thì TV hỏi cũng không tính");
  const { id: ba } = vaoPhong(p, { ten: "Ba", mat: "bo", dep: "lao" }, 0); assert.throws(() => xuLy(p, ba, { t: "tv", bat: true }, 0));
  xuLy(p, toi, { t: "tv", bat: true }, 0); assert.equal(tv(0), "cho");
  assert.equal(diemDanhTV(p, 1_000), true); assert.equal(tv(1_000), "co"); assert.equal(diemDanhTV(p, 2_000), false, "hỏi dồn dập thì không ghi hoài");
  xuLy(p, toi, { t: "tv", bat: true }, 3_000); assert.equal(tv(3_000), "co", "bấm bật lần nữa không làm rớt TV");
  nhip(p, 15_000); assert.equal(tv(15_000), "co"); assert.equal(nhip(p, 22_000), true); assert.equal(tv(22_000), "cho");
  assert.equal(diemDanhTV(p, 23_000), true); assert.equal(tv(23_000), "co", "mở lại là nối lại");
  assert.equal(xem(p, "", 23_000).nguoi.length, 4, "TV không tính là người chơi");
  xuLy(p, toi, { t: "tv", bat: false }, 24_000); assert.equal(tv(24_000), "tat");
});
