import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { createServer, type Server } from "node:http";
import { connect } from "node:net";
import { after, before, beforeEach, describe, test } from "node:test";
import { apiGanDay, apiHanh, apiHanhLiXi, apiTao, apiTaoLiXi, apiVao, apiXem, apiXemLiXi, apiXemTV, chay } from "@/server/api";
import { ChuaCoKho, dauMang, KhoDuPhong, layKho, type Kho } from "@/server/kho";
import { maNgau } from "@/game/chung";
import type { ChieuMo, Hanh } from "@/game/kieu";
import type { XemDot } from "@/game/li-xi";
import type { XemPhong } from "@/game/phong";

const G = globalThis as unknown as { __khoTraiChieu?: unknown };
const hs = (ten: string, mat = "anh") => ({ ten, mat, dep: "lao" });
type Ghe = { ma: string; id: string; khoa: string };
const yc = (d?: unknown, h: Record<string, string> = {}, url = "http://x/api") => new Request(url, d === undefined ? { headers: h } : { method: "POST", body: JSON.stringify(d), headers: h });
const goi = async <T = Record<string, never>>(f: () => Promise<Response>) => { const r = await chay(f); return { s: r.status, d: (await r.json()) as T }; };
const dau = (g: Ghe) => ({ "x-ghe": `${g.id}.${g.khoa}` });
const tao = async (tro = "tien-len", h = {}) => (await goi<Ghe>(() => apiTao(yc({ hoSo: hs("Út"), tro }, h)))).d;
const vao = (ma: string, ten: string, h = {}) => goi<Ghe & { loi?: string }>(() => apiVao(yc({ hoSo: hs(ten, "ba") }, h), ma));
const lam = (g: Ghe, hanh: Hanh) => goi<{ xem: XemPhong; loi?: string }>(() => apiHanh(yc({ hanh }, dau(g)), g.ma));
const xem = (g: Ghe, v = -1) => goi<{ xem?: XemPhong; v?: number; loi?: string }>(() => apiXem(yc(undefined, dau(g), `http://x/api?v=${v}`), g.ma));

function bo(ten: string) {
  test(`${ten}: vào chiếu, sai mã, sai khoá`, async () => {
    const ut = await tao();
    assert.match(ut.ma, /^\d{4}$/);
    assert.equal((await vao("12a4", "Mẹ")).s, 404);
    assert.equal((await vao("0000", "Mẹ")).s, 404);
    const me = (await vao(ut.ma, "Mẹ")).d;
    assert.equal((await xem(me)).d.xem!.nguoi.length, 2);
    assert.equal((await xem({ ...me, khoa: ut.khoa })).s, 403);
    assert.equal((await xem({ ...me, khoa: "" })).s, 403);
    assert.deepEqual(await xem({ ...ut, ma: "0000" }), await xem({ ...ut, khoa: "sai" }), "không dò được mã phòng");
    assert.equal((await lam(me, { t: "bat-dau" })).s, 400);
    assert.equal((await goi(() => apiVao(yc({ hoSo: { ten: "  ", mat: "anh", dep: "lao" } }), ut.ma))).s, 400);
    assert.equal((await goi(() => apiVao(yc({ hoSo: { ten: "x", mat: "__proto__", dep: "lao" } }), ut.ma))).s, 400);
    assert.equal((await goi(() => apiVao(new Request("http://x", { method: "POST", body: "{hỏng" }), ut.ma))).s, 400);
    const v = (await xem(me)).d.xem!.v;
    assert.deepEqual(Object.keys((await xem(me, v)).d).sort(), ["luc", "v"], "không đổi gì thì chỉ trả phiên bản");
  });

  test(`${ten}: không ai thấy bài người khác`, async () => {
    const ut = await tao(), me = (await vao(ut.ma, "Mẹ")).d;
    let a: XemPhong;
    do { await lam(ut, { t: "ve-phong" }); a = (await lam(ut, { t: "bat-dau" })).d.xem; } while (a.ban!.giaiDoan === "het");
    type Tay = { tay: Record<string, string[] | null> };
    const c = (await xem(me)).d.xem!, ta = (a.ban as unknown as Tay).tay, tc = (c.ban as unknown as Tay).tay;
    assert.equal(ta[ut.id]!.length, 13);
    assert.equal(ta[me.id], null);
    assert.equal(tc[me.id]!.length, 13);
    assert.equal(tc[ut.id], null);
    // Lá nhỏ nhất (phaiCo) là thông tin công khai của ván đầu nên không tính là lộ.
    const chu = JSON.stringify({ ...c, ban: { ...c.ban, phaiCo: null } });
    for (const l of ta[ut.id]!) assert.ok(!chu.includes(`"${l}"`), `lộ lá ${l}`);
    assert.ok(!chu.includes(ut.khoa) && !chu.includes(me.khoa));
    assert.ok(!JSON.stringify(a).includes(me.khoa));
  });

  test(`${ten}: màn hình TV phải bật mới xem được, và không thấy bài ai`, async () => {
    const tv = (ma: string, v = -1) => goi<{ xem?: XemPhong; v?: number; loi?: string }>(() => apiXemTV(yc(undefined, {}, `http://x/api?v=${v}`), ma));
    for (const tro of ["tien-len", "cat-te", "xi-dach", "lo-to"]) {
      const ut = await tao(tro), me = (await vao(ut.ma, "Mẹ")).d;
      assert.equal((await tv(ut.ma)).s, 404); assert.deepEqual(await tv(ut.ma), await tv("0000"), "không dò được mã phòng");
      assert.equal((await lam(me, { t: "tv", bat: true })).s, 400, "chỉ chủ bật được");
      assert.equal((await lam(ut, { t: "tv", bat: true })).d.xem.tv, "cho");
      assert.equal((await tv(ut.ma)).d.xem!.tv, "co"); assert.equal((await xem(me)).d.xem!.tv, "co");
      let a: XemPhong; do { await lam(ut, { t: "ve-phong" }); a = (await lam(ut, { t: "bat-dau" })).d.xem; } while (a.ban!.giaiDoan === "het");
      if (tro === "xi-dach") { await lam(me, { t: "xd-dat", so: 5 }); await lam(ut, { t: "xd-chia" }); a = (await xem(ut)).d.xem!; assert.notEqual(a.ban!.giaiDoan, "dat"); }
      if ((a.ban!.giaiDoan as string) === "het") continue;
      const x = (await tv(ut.ma)).d.xem!, b = (await xem(me)).d.xem!, chu = JSON.stringify({ ...x, ban: { ...x.ban, phaiCo: null } });
      assert.equal(x.toi, ""); assert.ok(!chu.includes(ut.khoa) && !chu.includes(me.khoa));
      if (tro === "lo-to") assert.equal((x.ban as unknown as { ve: unknown }).ve, null);
      else for (const [y, g] of [[a, ut], [b, me]] as const) { const tay = (y.ban as unknown as { tay: Record<string, string[]> }).tay[g.id]; assert.ok(tay.length >= 2); for (const l of tay) assert.ok(!chu.includes(`"${l}"`), `${tro}: TV lộ lá ${l}`); }
      assert.deepEqual(Object.keys((await tv(ut.ma, x.v)).d).sort(), ["luc", "v"]);
      await lam(ut, { t: "tv", bat: false }); assert.equal((await tv(ut.ma)).s, 404); assert.equal((await xem(me)).d.xem!.tv, "tat");
    }
  });

  test(`${ten}: cả nhà bấm sẵn sàng cùng lúc thì chỉ chia một ván`, async () => {
    const ut = await tao("bau-cua"), con = (await Promise.all(["Ba", "Mẹ", "Tí"].map((t) => vao(ut.ma, t)))).map((r) => r.d), nha = [ut, ...con];
    await lam(ut, { t: "bat-dau" }); await lam(con[0], { t: "bc-dat", con: "cua", so: 5 }); await lam(ut, { t: "bc-xoc" });
    for (let i = 0; i < 40 && (await xem(ut)).d.xem!.ban!.giaiDoan !== "mo"; i++) await new Promise((r) => setTimeout(r, 100));
    await new Promise((r) => setTimeout(r, 900)); const kq = await Promise.all(nha.map((g) => lam(g, { t: "van-moi" }))); assert.ok(kq.every((r) => r.s === 200));
    let x = (await xem(ut)).d.xem!; assert.equal(x.soVan, 1); assert.equal(new Set(x.sanSang).size, 4);
    for (let i = 0; i < 40 && x.soVan === 1; i++) { await new Promise((r) => setTimeout(r, 100)); x = (await Promise.all(nha.map((g) => xem(g))))[0].d.xem!; }
    assert.equal(x.soVan, 2); assert.equal(x.ban!.giaiDoan, "dat"); assert.deepEqual(x.sanSang, []);
  });

  test(`${ten}: bảy người bấm đúp nút rút cùng lúc, không ai trùng lá ai`, async () => {
    const ut = await tao("xi-dach"), con = (await Promise.all(["Ba", "Mẹ", "Hai", "Tí", "Na", "Ông", "Bà"].map((t) => vao(ut.ma, t)))).map((r) => r.d);
    type Ban = { tay: Record<string, string[] | null>; giaiDoan: string; soLa: Record<string, number> };
    const nhin = async (g: Ghe) => (await xem(g)).d.xem!.ban as unknown as Ban;
    await lam(ut, { t: "bat-dau" }); await Promise.all(con.map((g) => lam(g, { t: "xd-dat", so: 5 })));
    for (let v = 0; v < 3; v++) {
      if ((await nhin(ut)).giaiDoan !== "rut") break;
      const truoc = await Promise.all(con.map(async (g) => (await nhin(g)).tay[g.id]!.length));
      const kq = await Promise.all(con.map((g) => Promise.all([lam(g, { t: "xd-rut" }), lam(g, { t: "xd-rut" })])));
      const tay = await Promise.all([ut, ...con].map(async (g) => (await nhin(g)).tay[g.id]!)), ds = tay.flat();
      assert.equal(new Set(ds).size, ds.length, `trùng lá: ${ds.join(" ")}`);
      for (const [i, hai] of kq.entries()) { const trung = hai.filter((r) => r.s === 200).length; assert.ok(trung <= 1, "bấm đúp chỉ được một lá"); assert.equal(tay[i + 1].length, truoc[i] + trung); }
      await Promise.all(con.map((g) => lam(g, { t: "xd-nan" })));
    }
  });

  test(`${ten}: tám người bấm cùng lúc không mất thao tác nào`, async () => {
    const ut = await tao("bau-cua"), con: Ghe[] = [];
    const kq = await Promise.all(["Ba", "Mẹ", "Hai", "Tí", "Na", "Ông", "Bà", "Dư"].map((t) => vao(ut.ma, t)));
    for (const k of kq) if (k.s === 200) con.push(k.d);
    assert.equal(con.length, 7, "chiếu chỉ chứa 8 người");
    assert.equal(new Set(con.map((g) => g.id)).size, 7);
    await lam(ut, { t: "bat-dau" });
    for (let v = 0; v < 4; v++) {
      const r = await Promise.all(con.map((g) => lam(g, { t: "bc-dat", con: "cua", so: 5 })));
      assert.ok(r.every((x) => x.s === 200), JSON.stringify(r.map((x) => x.d.loi)));
    }
    const b = (await xem(ut)).d.xem!.ban as unknown as { dat: Record<string, { cua: number }> };
    assert.deepEqual(con.map((g) => b.dat[g.id].cua), con.map(() => 20));
  });

  test(`${ten}: tám người cùng quét một mã, năm bao, không ai được hai và không mất đồng nào`, async () => {
    const d = (await goi<Ghe>(() => apiTaoLiXi(yc({ ten: "Út", mat: "anh", tong: 100_000, so: 5, hen: true })))).d;
    const mo = (i: number, khoa = maNgau(24)) => goi<Ghe & { xem: XemDot; loi?: string }>(() => apiHanhLiXi(yc({ hanh: { t: "mo", ten: `N${i}`, mat: "ti", khoa, nhan: { kieu: "sdt", sdt: `090000000${i}` } } }), d.ma));
    const r = await Promise.all([...Array(8).keys()].map((i) => mo(i)));
    assert.equal(r.filter((x) => x.s === 200).length, 5); assert.ok(r.filter((x) => x.s !== 200).every((x) => /Hết bao/.test(x.d.loi!)));
    const coi = (g: { id: string; khoa: string }) => goi<{ xem: XemDot }>(() => apiXemLiXi(yc(undefined, { "x-lx": `${g.id}.${g.khoa}` }), d.ma));
    const x = (await coi(d)).d.xem; assert.equal(x.vai, "chu"); assert.equal(x.con, 0); assert.equal(x.nguoi.reduce((t, n) => t + n.so!, 0), 100_000);
    const a = r.find((k) => k.s === 200)!.d; assert.equal((await coi(a)).d.xem.toi!.so, a.xem.toi!.so); assert.equal((await coi({ id: "chu", khoa: a.khoa })).d.xem.vai, "khach");
    assert.equal((await goi(() => apiHanhLiXi(yc({ hanh: { t: "chuyen", ai: a.id, roi: true } }, { "x-lx": `${a.id}.${a.khoa}` }), d.ma))).s, 400);
    assert.equal((await goi(() => apiXemLiXi(yc(), "aaaaaaaaaa"))).s, 404); assert.equal((await goi(() => apiXemLiXi(yc(), "1234"))).s, 404);
  });

  test(`${ten}: rớt mạng lúc mở bao, gửi lại không tốn bao thứ hai`, async () => {
    const d = (await goi<Ghe>(() => apiTaoLiXi(yc({ ten: "Út", tong: 50_000, so: 2 })))).d, khoa = maNgau(24);
    const mo = () => goi<Ghe & { xem: XemDot }>(() => apiHanhLiXi(yc({ hanh: { t: "mo", ten: "Bà", mat: "ba", khoa, nhan: { kieu: "sdt", sdt: "0901234567" } } }), d.ma));
    const [a, b] = await Promise.all([mo(), mo()]); assert.equal(a.d.id, b.d.id); assert.equal((await mo()).d.xem.con, 1);
  });

  test(`${ten}: rời chiếu thì mất ghế, cuốn chiếu thì hết vào`, async () => {
    const ut = await tao(), me = (await vao(ut.ma, "Mẹ")).d;
    assert.equal((await lam(me, { t: "roi" })).s, 200);
    assert.equal((await xem(me)).s, 403);
    await lam(ut, { t: "cuon-chieu" });
    assert.equal((await vao(ut.ma, "Mẹ")).s, 400);
    assert.equal((await xem(ut)).d.xem!.dong, true);
    assert.equal((await lam(ut, { t: "bat-dau" })).s, 400);
  });

  test(`${ten}: thả cảm xúc thì máy kia hỏi là thấy, thả dồn thì bị chặn mà bàn không hư`, async () => {
    const ut = await tao(), me = (await vao(ut.ma, "Mẹ")).d, v = (await xem(me)).d.xem!.v;
    const ds = await Promise.all([lam(ut, { t: "cam", hinh: "cuoi" }), lam(me, { t: "cam", hinh: "dep" }), lam(ut, { t: "cam", hinh: "vit" })]);
    assert.deepEqual(ds.map((d) => d.s), [200, 200, 200]);
    const thay = (await xem(me, v)).d.xem!.cam; assert.equal(thay.length, 3); assert.deepEqual(thay.map((c) => `${c.ai === ut.id}${c.hinh}`).sort(), ["falsedep", "truecuoi", "truevit"]);
    assert.equal((await lam(ut, { t: "cam", hinh: "<b>" as never })).s, 400);
    await lam(ut, { t: "cam", hinh: "phao" }); await lam(ut, { t: "cam", hinh: "phao" });
    const chan = await lam(ut, { t: "cam", hinh: "phao" }); assert.equal(chan.s, 400); assert.match(chan.d.loi!, /Từ từ/);
    assert.equal((await xem(ut)).d.xem!.cam.length, 5); assert.equal((await lam({ ...me, khoa: ut.khoa }, { t: "cam", hinh: "tim" })).s, 403);
  });

  test(`${ten}: gần đây chỉ hiện chiếu còn mở`, async () => {
    const ut = await tao();
    const co = async () => (await goi<{ ma: string }[]>(() => apiGanDay(yc()))).d.some((x) => x.ma === ut.ma);
    assert.ok(await co());
    await lam(ut, { t: "khoa", bat: true });
    assert.ok(!(await co()));
  });

  test(`${ten}: nhiều chiếu cùng Wi-Fi thì hiện đủ, kèm trò, số người, còn chỗ hay hết`, async () => {
    const ds = async () => (await goi<ChieuMo[]>(() => apiGanDay(yc()))).d;
    const a = await tao("tien-len"), b = await tao("xi-dach"), c = await tao("bau-cua");
    await vao(b.ma, "Mẹ"); for (const t of ["Ba", "Mẹ", "Tí"]) await vao(a.ma, t);
    await vao(c.ma, "Ba"); await lam(c, { t: "bat-dau" });
    const kq = await ds(), tim = (g: Ghe) => kq.find((x) => x.ma === g.ma)!;
    assert.deepEqual(tim(b), { ma: b.ma, ten: "Chiếu Út", tro: "xi-dach", mat: ["anh", "ba"], so: 2, cho: 8, choi: false, day: false, gan: true, toi: false });
    assert.equal(tim(a).day, true, "đủ bốn người thì báo hết chỗ"); assert.equal(tim(a).so, 4); assert.equal(tim(c).choi, true);
    const vt = (g: Ghe) => kq.findIndex((x) => x.ma === g.ma); assert.ok(vt(b) < vt(c) && vt(c) < vt(a), "còn chờ đứng trước, đang chơi đứng sau, hết chỗ đứng cuối");
    // Có máy ngồi thì người thật vẫn thế chỗ được, nên chưa phải hết chỗ.
    const m = await tao("tien-len"); for (let i = 0; i < 3; i++) await lam(m, { t: "them-may" });
    const x = (await ds()).find((k) => k.ma === m.ma)!; assert.equal(x.so, 4); assert.equal(x.day, false);
  });

  test(`${ten}: khác mạng chỉ thấy chiếu chủ mở cửa, với chiếu mình đang ngồi`, async () => {
    process.env.VERCEL = "1";
    try {
      const nha = { "x-real-ip": "198.51.100.7" }, xa = { "x-real-ip": "198.51.100.8" };
      const ut = await tao("xi-dach", nha), me = (await vao(ut.ma, "Mẹ", nha)).d;
      const thay = async (h: Record<string, string>) => (await goi<ChieuMo[]>(() => apiGanDay(yc(undefined, h)))).d.find((x) => x.ma === ut.ma);
      assert.equal((await thay(nha))!.gan, true); assert.equal(await thay(xa), undefined, "chưa mở cửa thì người lạ không thấy");
      assert.equal((await lam(me, { t: "cua", cua: "moi" })).s, 400, "chỉ chủ chiếu mở cửa được"); assert.equal(await thay(xa), undefined);
      assert.equal((await lam(ut, { t: "cua", cua: "moi" })).d.xem.cua, "moi"); assert.equal((await thay(xa))!.gan, false); assert.equal((await thay(nha))!.gan, true);
      assert.equal((await vao(ut.ma, "Lạ", xa)).s, 200);
      await lam(ut, { t: "cua", cua: "ma" }); assert.equal(await thay(xa), undefined, "đóng cửa lại là hết thấy");
      // Đổi mạng mà đang có ghế thì vẫn thấy chiếu mình, kể cả lúc khoá. Khoá ghế sai thì không.
      await lam(ut, { t: "cua", cua: "khoa" }); assert.equal(await thay(nha), undefined); const cu = { ...xa, "x-ghe-cu": `9999.a.b,${me.ma}.${me.id}.${me.khoa}` };
      assert.equal((await thay(cu))!.toi, true); assert.equal((await thay(cu))!.day, false); assert.equal(await thay({ ...xa, "x-ghe-cu": `${me.ma}.${me.id}.sai` }), undefined);
      await lam(me, { t: "roi" }); assert.equal(await thay(cu), undefined, "rời chiếu rồi thì thôi");
      await lam(ut, { t: "cua", cua: "moi" }); assert.ok(await thay(xa)); await lam(ut, { t: "cuon-chieu" }); assert.equal(await thay(xa), undefined);
      assert.equal((await lam(await tao("xi-dach", nha), { t: "cua", cua: "sai" as "ma" })).s, 400);
      assert.ok(!JSON.stringify((await goi<ChieuMo[]>(() => apiGanDay(yc(undefined, nha)))).d).includes(ut.khoa));
    } finally { process.env.VERCEL = ""; }
  });
}

describe("kho trong bộ nhớ", () => {
  before(() => { G.__khoTraiChieu = undefined; });
  bo("bộ nhớ");
});

/* Cổng REST kiểu Upstash đặt trước một redis-server thật. */
type Kq = string | number | null | Kq[];
function doc(b: Buffer, i = 0): [Kq, number] | null {
  const e = b.indexOf("\r\n", i);
  if (e < 0) return null;
  const k = String.fromCharCode(b[i]), s = b.toString("utf8", i + 1, e);
  let p = e + 2;
  if (k === "+" || k === "-") return [k === "-" ? `!${s}` : s, p];
  if (k === ":") return [+s, p];
  if (k === "$") {
    if (+s < 0) return [null, p];
    return b.length < p + +s + 2 ? null : [b.toString("utf8", p, p + +s), p + +s + 2];
  }
  const ra: Kq[] = [];
  for (let n = +s; n > 0; n--) { const x = doc(b, p); if (!x) return null; ra.push(x[0]); p = x[1]; }
  return [ra, p];
}
const coRedis = await new Promise<boolean>((r) => { const c = spawn("redis-server", ["--version"]); c.on("error", () => r(false)); c.on("exit", (m) => r(m === 0)); });

describe("kho Redis", { skip: !coRedis && "máy này không có redis-server" }, () => {
  let redis: ChildProcess, cong: Server, soLenh = 0;
  before(async () => {
    redis = spawn("redis-server", ["--port", "6399", "--save", "", "--appendonly", "no"], { stdio: "ignore" });
    const lenh = (l: string[]) => new Promise<Kq>((ok, hong) => {
      const c = connect(6399, "127.0.0.1");
      let b = Buffer.alloc(0);
      c.on("error", hong);
      c.on("data", (d) => { b = Buffer.concat([b, d]); const x = doc(b); if (x) { c.end(); ok(x[0]); } });
      c.write(`*${l.length}\r\n${l.map((s) => `$${Buffer.byteLength(s)}\r\n${s}\r\n`).join("")}`);
    });
    for (let i = 0; i < 50; i++) { try { await lenh(["PING"]); break; } catch { await new Promise((r) => setTimeout(r, 60)); } }
    cong = createServer(async (q, r) => {
      let s = "";
      soLenh++;
      for await (const x of q) s += x;
      const kq = q.headers.authorization === "Bearer thu" ? await lenh(JSON.parse(s)) : "!UNAUTHORIZED";
      const hong = typeof kq === "string" && kq[0] === "!";
      r.writeHead(hong ? 400 : 200, { "content-type": "application/json" }).end(JSON.stringify(hong ? { error: (kq as string).slice(1) } : { result: kq }));
    }).listen(6398);
    G.__khoTraiChieu = undefined;
    Object.assign(process.env, { KV_REST_API_URL: "http://127.0.0.1:6398", KV_REST_API_TOKEN: "thu" });
    layKho();
    Object.assign(process.env, { KV_REST_API_URL: "", KV_REST_API_TOKEN: "" });
  });
  after(() => { redis.kill(); cong.close(); cong.closeAllConnections(); G.__khoTraiChieu = undefined; });
  bo("Redis");
  test("Redis: tám máy hỏi liên tục mà không tốn lệnh", async (t) => {
    const ut = await tao("lo-to"), ds = [ut];
    for (const n of ["A", "B", "C", "D", "E", "F", "G"]) ds.push((await vao(ut.ma, n)).d);
    await lam(ut, { t: "bat-dau" }); await lam(ut, { t: "lt-keu" });
    const dau = soLenh; let hoi = 0;
    await Promise.all(ds.map(async (g, i) => {
      await new Promise((r) => setTimeout(r, i * 130));
      for (let k = 0, v = -1; k < 8; k++) { const d = (await xem(g, v)).d; hoi++; v = d.xem?.v ?? d.v!; await new Promise((r) => setTimeout(r, 1_000)); }
    }));
    t.diagnostic(`${hoi} lần hỏi, ${soLenh - dau} lệnh Redis`);
    assert.ok(soLenh - dau < hoi * 0.6);
  });
  test("Redis: chặn dò mã theo mạng", async () => {
    process.env.VERCEL = "1";
    try {
      let s = 0;
      for (let i = 0; i < 45; i++) s = (await vao("0000", "Lạ", { "x-real-ip": "203.0.113.9" })).s;
      assert.equal(s, 429);
      assert.equal((await vao("0000", "Lạ", { "x-real-ip": "203.0.113.10" })).s, 404, "mạng khác không bị vạ lây");
    } finally { process.env.VERCEL = ""; }
  });
});

/* Kho giả bật tắt được. `treo`: ghi xong rồi mới báo lỗi, như lúc hết hạn chờ. */
function khoThu() {
  const p = new Map<string, { v: number; json: string }>(), m = new Map<string, Set<string>>(), so = new Map<string, number>();
  const t = { sap: false, treo: false, lenh: 0, p, kho: null as unknown as Kho };
  const goc: Kho = {
    doc: async (ma) => p.get(ma)?.json ?? null, docNhieu: async (ds) => ds.map((ma) => p.get(ma)?.json ?? null),
    tao: async (ma, v, json) => { if (p.has(ma)) return false; p.set(ma, { v, json }); return true; },
    ghi: async (ma, cu, v, json) => { if (p.get(ma)?.v !== cu) return false; p.set(ma, { v, json }); return true; },
    ghiMang: async (k, ma) => { m.set(k, (m.get(k) ?? new Set()).add(ma)); }, docMang: async (k) => [...(m.get(k) ?? [])], boMang: async (k, ds) => { ds.forEach((x) => m.get(k)?.delete(x)); },
    dem: async (k) => { so.set(k, (so.get(k) ?? 0) + 1); return so.get(k)!; },
  };
  t.kho = new Proxy(goc, { get: (g, k) => async (...a: unknown[]) => { t.lenh++; if (t.sap) throw new Error("sập"); const x = await (g[k as keyof Kho] as (...a: unknown[]) => unknown)(...a); if (t.treo) throw new Error("hết hạn"); return x; } });
  return t;
}
describe("đủ hai kho", () => {
  before(() => { G.__khoTraiChieu = new KhoDuPhong(khoThu().kho, khoThu().kho); });
  after(() => { G.__khoTraiChieu = undefined; });
  bo("hai kho");
});
describe("kho chính và kho phụ", () => {
  let c: ReturnType<typeof khoThu>, d: typeof c;
  const may = () => new KhoDuPhong(c.kho, d.kho), log = console.error;
  before(() => { console.error = () => {}; });
  after(() => { console.error = log; G.__khoTraiChieu = undefined; });
  beforeEach(() => { c = khoThu(); d = khoThu(); G.__khoTraiChieu = may(); });
  const nghiXong = () => { G.__khoTraiChieu = may(); }; // máy mới, chưa biết kho chính từng hỏng

  test("bình thường thì chơi trên kho chính, kho phụ không giữ gì", async () => {
    const ut = await tao(); await vao(ut.ma, "Mẹ"); const dau = d.lenh;
    for (let i = 0; i < 5; i++) assert.equal((await lam(ut, { t: "khoa", bat: i % 2 === 0 })).s, 200);
    assert.ok(c.p.has(ut.ma)); assert.equal(d.p.size, 0); assert.equal(d.lenh, dau, "đang chơi thì không tốn lệnh kho phụ");
  });
  test("kho chính sập: chiếu mới chạy trên kho phụ, kho chính sống lại vẫn chơi tiếp", async () => {
    c.sap = true;
    const ut = await tao(); assert.ok(d.p.has(ut.ma)); assert.equal((await vao(ut.ma, "Mẹ")).s, 200);
    c.sap = false; nghiXong();
    assert.equal((await vao(ut.ma, "Ba")).s, 200); assert.equal((await lam(ut, { t: "khoa", bat: true })).s, 200);
    assert.ok(!c.p.has(ut.ma), "không chép qua kho chính"); assert.equal(JSON.parse(d.p.get(ut.ma)!.json).nguoi.length, 3);
    assert.ok(c.p.has((await tao()).ma), "chiếu mới về lại kho chính");
  });
  test("chiếu đang ở kho chính mà kho đó sập thì báo trục trặc chứ không báo mất chiếu, sống lại là chơi tiếp", async () => {
    const ut = await tao(); c.sap = true;
    for (let i = 0; i < 3; i++) assert.equal((await lam(ut, { t: "khoa", bat: true })).s, 500);
    c.sap = false; assert.equal((await lam(ut, { t: "khoa", bat: true })).s, 200, "sống lại là vào được ngay"); assert.equal(d.p.size, 0);
  });
  test("tạo chiếu bị hết hạn chờ thì bỏ mã đó, không để hai kho cùng một chiếu", async () => {
    c.treo = true; const ut = await tao();
    assert.ok(d.p.has(ut.ma)); assert.ok(!c.p.has(ut.ma));
  });
  test("lì xì cũng qua kho phụ được, và đợt cũ trên kho phụ vẫn mở được", async () => {
    c.sap = true;
    const r = await goi<{ ma: string }>(() => apiTaoLiXi(yc({ ten: "Út", tong: 50_000, so: 2 }))); assert.equal(r.s, 200, JSON.stringify(r.d));
    c.sap = false; nghiXong(); assert.equal((await goi(() => apiXemLiXi(yc(), r.d.ma))).s, 200);
  });
  test("kho phụ sập thì không ảnh hưởng gì", async () => {
    d.sap = true; const ut = await tao();
    assert.equal((await vao(ut.ma, "Mẹ")).s, 200); assert.equal((await vao("0000", "Mẹ")).s, 404); assert.equal((await goi(() => apiGanDay(yc()))).s, 200);
  });
  test("cả hai sập thì báo trục trặc", async () => { const ut = await tao(); c.sap = d.sap = true; assert.equal((await vao(ut.ma, "Mẹ")).s, 500); });
});

test("trên Vercel mà chưa nối kho thì báo rõ", async () => {
  G.__khoTraiChieu = undefined;
  process.env.VERCEL = "1";
  try {
    assert.throws(() => layKho(), ChuaCoKho);
    const r = await goi<{ ma: string }>(() => apiTao(yc({ hoSo: hs("Út") })));
    assert.equal(r.s, 503);
    assert.equal(r.d.ma, "chua-co-kho");
    assert.ok(!dauMang(new Headers({ "x-real-ip": "203.0.113.9" })).includes("203.0"));
  } finally { process.env.VERCEL = ""; }
});
