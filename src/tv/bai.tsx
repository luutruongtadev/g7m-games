"use client";
import { useEffect, useState, type ReactNode } from "react";
import { MatNguoi } from "@/art/nguoi";
import { cach, dan, dap, keu, lat, trong, xoet } from "@/client/am-thanh";
import { usePhong } from "@/client/phong-ctx";
import { gucTung, GIAY_CT, GIAY_SO, lonNhat, SO_LA, soTung, VONG_TUNG } from "@/game/cat-te";
import type { XemCT, XemTL, XemXD } from "@/game/phong";
import { GIAY_LUOT } from "@/game/tien-len";
import { diem, GIAY, loai } from "@/game/xi-dach";
import { GucTung } from "@/screens/guc-tung";
import { AnMung, NHIP, type BoDacBiet } from "@/screens/an-mung";
import { DoiCanh } from "@/screens/chung-bai";
import { Phinh, SoHat } from "@/ui/bits";
import { GheTV, KetGiua, LaHaiMat, LaNgua, laNgang, LopVat, LungBai, ngoai, QuatBai, truoc, useCho, useKhiDoi, useKhung, useTre, type Vat } from "./ban";

/** Quăng `n` lá xuống bàn. */
const nem = (n: number) => keu((c, r, t) => { for (let i = 0; i < Math.min(n, 6); i++) { xoet(c, r, t + i * 0.06, 0.6); cach(c, r, t + 0.36 + i * 0.06, 0.8); } });

/* ---------- Tiến lên ---------- */
type Dong = { ai: string | null; la: string[] };
/** Mỗi bộ nằm hơi lệch một kiểu, tính từ chính mấy lá đó nên vẽ lại vẫn y chỗ cũ. */
const lech = (la: string[]) => ([...la.join("")].reduce((t, c) => t + c.charCodeAt(0), 0) % 9) - 4;

export function TienLenTV({ b }: { b: XemTL }) {
  const { x, ai } = usePhong(), { W, H } = useKhung(), cho = useCho(b.ghe), het = b.giaiDoan === "het", ket = b.ket;
  // Bài đánh ra trong vòng này nằm chồng lên nhau giữa bàn. Máy chủ chỉ nhớ hai bộ trên cùng, TV tự nhớ thêm mấy bộ dưới.
  const khoa = b.ban ? b.ban.bo.la.join() : "";
  const dauVong = (): Dong[] => (b.ban ? [...(b.cu ? [{ ai: null, la: b.cu.la }] : []), { ai: b.ban.ai, la: b.ban.bo.la }] : []);
  const [dong, setDong] = useState(() => ({ khoa, ds: dauVong() }));
  if (dong.khoa !== khoa) {
    const tren = dong.ds[dong.ds.length - 1], noi = b.ban && b.cu && tren?.la.join() === b.cu.la.join();
    setDong({ khoa, ds: noi ? [...dong.ds, { ai: b.ban!.ai, la: b.ban!.bo.la }].slice(-4) : dauVong() });
  }
  useKhiDoi(khoa, () => { if (b.ban) nem(b.ban.bo.la.length); });
  const lo = useTre(het, 1_500);
  useKhiDoi(b.xong.length, (cu) => { if (!cu && b.xong.length) keu((c, r, t) => { trong(c, r, t + 0.4, "XT.TX", 0.13, 0.8); dan(c, r, t + 0.45, 1); }); });

  const ds: Vat[] = [];
  dong.ds.forEach((d, i) => {
    const c = d.ai ? cho[d.ai] : undefined, duoi = dong.ds.length - 1 - i, n = d.la.length, rong = 134;
    const buoc = Math.min(68, (W - 720 - rong) / Math.max(1, n - 1)), g = lech(d.la), xa = duoi ? 66 + duoi * 20 : 12;
    const t = c ? truoc({ ...c, x: 0, y: 0 }, -xa) : { x: 0, y: -xa };
    d.la.forEach((l, j) => ds.push({
      k: l, w: rong, z: i * 14 + j, x: W / 2 + t.x * (laNgang(c ?? { x: 0, y: 0, phia: "tren" }) ? 1.25 : 1) + (j - (n - 1) / 2) * buoc, y: H / 2 + t.y + (j - (n - 1) / 2) * g * 0.9 + (j % 2) * 5, g: g + (j % 2 ? 2 : -2),
      tu: c ? ngoai(c) : { x: W / 2, y: H / 2 }, tre: j * 60, lop: het && lo ? "mo hai" : duoi ? (duoi > 1 ? "mo hai" : "mo") : "", ve: b.luot && cho[b.luot] ? truoc(cho[b.luot], 40) : { x: W / 2, y: H / 2 }, noi: <LaNgua la={l} />,
    }));
  });
  // Hết ván thì bài còn lại lật ngửa trước mặt từng người.
  if (lo) for (const id of b.ghe) {
    const la = b.tay[id] ?? [], c = cho[id], ben = laNgang(c), hang = ben ? 7 : 13, d = truoc(c, ben ? 262 : 142);
    la.forEach((l, i) => { const h = Math.floor(i / hang), n = Math.min(hang, la.length - h * hang), so = Math.ceil(la.length / hang); ds.push({ k: l, w: 78, z: 60 + i, x: d.x + (i % hang - (n - 1) / 2) * 38, y: d.y + (h - (so - 1) / 2) * 62, tu: truoc(c, 60), tre: i * 25, noi: <LaNgua la={l} /> }); });
  }
  const phu = (id: string): ReactNode => het && ket ? <><SoHat so={ket.thu[id] ?? 0} dau />{ket.ghi[id] && <small>{ket.ghi[id]}</small>}</>
    : b.xong.includes(id) ? <strong className="vang">{["Tới nhất", "Về nhì", "Về ba"][b.xong.indexOf(id)]}</strong> : b.cong.includes(id) ? "Cóng"
    : b.soLa[id] === 1 ? <strong>Báo 1 lá!</strong> : b.boLuot.includes(id) && b.ban ? "Bỏ lượt" : `${b.soLa[id]} lá`;
  return (
    <>
      {!b.ban && !het && b.luot && <p className="tv-loi"><MatNguoi ai={ai(b.luot).mat} />{ai(b.luot).ten} đi trước{b.phaiCo ? ", có lá nhỏ nhất" : ""}</p>}
      {b.ghe.map((id) => <GheTV key={id} n={ai(id)} cho={cho[id]} gio={!het && b.luot === id && { han: b.han, tong: GIAY_LUOT / 1000 }} mo={!het && !!b.ban && b.boLuot.includes(id)} phu={phu(id)} lop={het && ket?.hang[0] === id ? "an" : ""} />)}
      {!lo && b.ghe.map((id) => <QuatBai key={id} cho={cho[id]} n={b.soLa[id]} />)}
      <LopVat ds={ds} />
      {!het && b.xong.length === 1 && <p key="nhat" className="tv-ho" role="status">{ai(b.xong[0]).ten} tới nhất!</p>}
      {lo && ket && <KetGiua tua={ket.trang ? `${ai(ket.trang.ai).ten} tới trắng!` : `${ai(ket.hang[0]).ten} tới nhất!`} phu={ket.trang ? ket.trang.ten : ket.hang.length > 2 ? `Rồi tới ${ket.hang.slice(1).map((id) => ai(id).ten).join(", ")}` : `Mỗi ván ${x.cuoc} hạt`} />}
    </>
  );
}

/* ---------- Cát tê ---------- */
export function CatTeTV({ b }: { b: XemCT }) {
  const { ai } = usePhong(), { W, H } = useKhung(), cho = useCho(b.ghe), het = b.giaiDoan === "het", gom = b.giaiDoan === "gom", ket = b.ket;
  const chung = b.an.length >= VONG_TUNG && b.ghe.length - b.chet.length > 1, vong = Math.min(SO_LA, b.an.length + 1), so = b.an.length > VONG_TUNG;
  const lon = lonNhat(b.ra), dua = b.an.length === VONG_TUNG ? b.ra : b.chung ?? [], cuoi = so ? b.ra : [];
  const lonDua = lonNhat(dua), giu = b.an[VONG_TUNG] ?? lonDua?.ai ?? b.an[VONG_TUNG - 1], anCuoi = lonNhat(cuoi)?.ai;
  const lo = useTre(het, chung ? 3_200 : 1_600), [canh, setCanh] = useState(!CSS.supports("width", "1cqw"));
  useKhiDoi(b.ra.length + b.an.length * 10, () => { if (b.ra.length) nem(1); });
  useKhiDoi(cuoi.length, () => { if (cuoi.length > 1) keu((c, r, t) => { lat(c, r, t + 0.5); trong(c, r, t + 1, "XTTX", 0.12, 0.7); }); });

  const ds: Vat[] = [], xong = b.an[b.an.length - 1], ve = xong && cho[xong] ? truoc(cho[xong], 60) : { x: W / 2, y: H / 2 };
  if (!chung) b.ra.forEach((r) => {
    const c = cho[r.ai];
    ds.push({ k: `v${b.an.length}:${r.ai}`, w: 106, z: r.ai === lon?.ai ? 9 : 1, ...truoc(c, laNgang(c) ? 288 : 218), g: lech([r.la ?? r.ai]), tu: ngoai(c), ve, lop: r.ai === lon?.ai ? "lon" : r.up ? "up" : "", noi: r.la && !r.up ? <LaNgua la={r.la} /> : <LungBai /> });
  });
  else for (const id of b.ghe) {
    if (b.chet.includes(id)) continue;
    const c = cho[id], d = truoc(c, laNgang(c) ? 290 : 156), l = dua.find((r) => r.ai === id)?.la, s = cuoi.find((r) => r.ai === id)?.la, toi = truoc({ ...c, x: 0, y: 0 }, 26);
    ds.push({ k: `${id}:chung`, w: 118, x: d.x - 65 + (l && !so ? toi.x : 0), y: d.y + (l && !so ? toi.y : 0), g: -3, z: 2, tu: truoc(c, 0), lop: `${l ? "ra" : ""} ${!so && lonDua?.ai === id ? "lon" : ""} ${so ? "cu" : ""}`, noi: <LaHaiMat la={l} /> });
    ds.push({ k: `${id}:so`, w: 118, x: d.x + 65 + (s ? toi.x : 0), y: d.y + (s ? toi.y : 0), g: 3, z: 1, tu: truoc(c, 0), lop: `${s ? "ra" : ""} ${anCuoi === id ? "lon" : ""} ${id === giu ? "" : "sau"}`, noi: <LaHaiMat la={s} /> });
  }
  if (lo && ket?.trang) (b.tay[ket.hang[0]] ?? []).forEach((l, i, t) => { const c = cho[ket.hang[0]], d = truoc(c, laNgang(c) ? 330 : 190); ds.push({ k: `t${l}`, w: 112, z: i, x: d.x + (i - (t.length - 1) / 2) * 60, y: d.y, tu: truoc(c, 0), tre: i * 60, noi: <LaNgua la={l} /> }); });
  const phu = (id: string): ReactNode => { const n = soTung(b, id); return het && ket ? <><SoHat so={ket.thu[id] ?? 0} dau />{ket.ghi[id] && <small>{ket.ghi[id]}</small>}</> : gucTung(b).includes(id) ? <strong>Gục tùng</strong> : chung && id === giu ? <strong className="vang">Giữ chưng</strong> : n ? `${n} tùng` : "chưa tùng"; };
  const loi = gom ? (so ? `${ai(anCuoi!).ten} ăn ván!` : chung ? `${ai(giu).ten} giữ chưng` : `${ai(lon!.ai).ten} ăn vòng ${vong}`)
    : chung && dua.length > 1 && !so && dua[dua.length - 1].ai === giu ? `${ai(giu).ten} giành chưng!` : b.luot ? `${ai(b.luot).ten} ${so ? "sổ bài" : b.ra.length ? "tới lượt" : chung ? "chưng trước" : "đi đầu"}` : "";
  return (
    <>
      {!lo && <div className="tv-vong" style={{ top: H / 2 }}>
        <ol>{Array.from({ length: SO_LA }, (_, i) => <li key={i} className={`${i === b.an.length && !het ? "dang" : ""} ${i >= VONG_TUNG ? "chung" : ""}`}>{b.an[i] ? <MatNguoi ai={ai(b.an[i]).mat} /> : i + 1}</li>)}</ol>
        <p>{loi || (chung ? "Chưng bài" : `Vòng ${vong}`)}</p>
      </div>}
      {b.ghe.map((id) => <GheTV key={id} n={ai(id)} cho={cho[id]} gio={!het && b.luot === id && { han: b.han, tong: (so ? GIAY_SO : GIAY_CT) / 1000 }} mo={!het && b.chet.includes(id)} phu={phu(id)} lop={lo && ket?.hang[0] === id ? "an" : ""} />)}
      {!chung && !lo && b.ghe.map((id) => <QuatBai key={id} cho={cho[id]} n={b.soLa[id]} />)}
      <LopVat ds={ds} />
      <GucTung b={b} laTV />
      {chung && !canh && <DoiCanh b={b} xong={setCanh} />}
      {lo && ket && <KetGiua tua={`${ai(ket.hang[0]).ten} ${ket.trang ? "tới trắng!" : b.an.length === VONG_TUNG ? "ăn hết tùng!" : "ăn ván này!"}`} phu={ket.trang && ket.trang[0].toUpperCase() + ket.trang.slice(1)} />}
    </>
  );
}

/* ---------- Xì dách ---------- */
const TEN_LOAI = { quac: "Quắc", "ngu-linh": "Ngũ linh", "xi-dach": "Xì dách", "xi-bang": "Xì bàng", diem: "" };
const tenBai = (t: string[]) => TEN_LOAI[loai(t)] || `${diem(t)} điểm`;
const dacBiet = (t?: string[] | null) => !!t?.length && !["diem", "quac"].includes(loai(t));

export function XiDachTV({ b }: { b: XemXD }) {
  const { ai } = usePhong(), { W, H } = useKhung(), nha = [b.cai, ...b.ghe], cho = useCho(nha), het = b.giaiDoan === "het", dat = b.giaiDoan === "dat";
  const loiCai = -Object.values(b.ket).reduce((t, k) => t + k.so, 0), giua = { x: W / 2, y: H / 2, g: 0 };
  const tong = Object.values(b.soLa).reduce((t, n) => t + n, 0), thuTu = nha.filter((id) => cho[id]).sort((a, c) => (a === b.cai ? 1 : c === b.cai ? -1 : 0));
  useKhiDoi(tong, (cu) => { if (!cu) keu((c, r, t) => { for (let i = 0; i < Math.min(tong, 16); i++) xoet(c, r, t + i * 0.09, 0.55); }); else if (tong > cu) nem(tong - cu); });
  const soLo = nha.filter((id) => b.tay[id]).length;
  useKhiDoi(soLo, (cu) => { if (soLo > cu) keu((c, r, t) => { for (let i = 0; i < soLo - cu; i++) lat(c, r, t + 0.1 + i * 0.12); }); });
  const soDat = b.san.length; useKhiDoi(soDat, () => { if (dat) keu((c, r, t) => dap(c, r, t + 0.3, 0.35)); });
  // Bộ nào đặc biệt vừa lật ra thì nổ pháo cả màn hình, lần lượt từng người.
  const co = nha.filter((id) => dacBiet(b.tay[id])), [roi, setRoi] = useState<string[]>(dat ? [] : co), mung = CSS.supports("width", "1cqw") ? co.find((id) => !roi.includes(id)) : undefined;
  useEffect(() => { if (!mung) return; const h = setTimeout(() => setRoi((r) => [...r, mung]), NHIP.chinh + 750); return () => clearTimeout(h); }, [mung]);
  const lo = useTre(het && !mung, 1_100);

  const ds: Vat[] = [];
  for (const id of nha) {
    const c = cho[id], n = b.soLa[id] ?? 0; if (!c) continue;
    const ben = laNgang(c), d = truoc(c, ben ? 240 : 150), buoc = n < 3 ? 96 : 58, tt = thuTu.indexOf(id);
    for (let i = 0; i < n; i++) {
      const nan = b.nan?.[id] !== undefined && i === n - 1;
      ds.push({ k: `${id}:${i}`, w: 92, z: 2 + i, x: d.x + (i - (n - 1) / 2) * buoc, y: d.y - (nan ? 8 : 0), g: nan ? 5 : (i - (n - 1) / 2) * 2, tu: giua, tre: i < 2 ? (i * thuTu.length + tt) * 90 : 0, lop: `${nan ? "nan" : ""} ${b.ket[id]?.ket === "thua" && het ? "mo" : ""}`, noi: <LaHaiMat la={b.tay[id]?.[i]} /> });
    }
    if (id !== b.cai && !lo && (b.san.includes(id) || !dat)) {
      const p = truoc(c, ben ? 440 : 262), k = b.ket[id];
      ds.push({ k: `${id}:hat`, w: 62, z: 1, ...p, tu: ngoai(c), ve: truoc(cho[k?.ket === "thua" ? b.cai : id] ?? c, 0), noi: <Phinh so={b.dat[id]} /> });
    }
  }
  const phu = (id: string): ReactNode => {
    const n = b.soLa[id] ?? 0, k = b.ket[id], t = b.tay[id], chip = id === b.cai && <strong className="vang">Cái</strong>;
    if (k || (het && t)) return <>{chip}{t ? tenBai(t) : ""} <SoHat so={id === b.cai ? loiCai : k?.so ?? 0} dau /></>;
    return <>{chip}{b.nan?.[id] !== undefined ? "Đang nặn…" : dat ? (id === b.cai ? "" : b.san.includes(id) ? "Đặt rồi" : "Đang đặt…") : id === b.cai ? (b.giaiDoan === "cai" ? "Đang rút" : `${n} lá`) : b.xong.includes(id) ? `Dằn ${n} lá` : b.giaiDoan === "rut" ? "Đang nghĩ…" : `${n} lá`}</>;
  };
  const gio = !het && { han: b.han, tong: GIAY[b.giaiDoan as "dat"] / 1000 }, duDat = b.ghe.every((id) => b.san.includes(id) || ai(id).vang);
  const dang = (id: string) => (dat ? (id === b.cai ? duDat : !b.san.includes(id)) : b.giaiDoan === "rut" ? id !== b.cai && !b.xong.includes(id) : id === b.cai);
  return (
    <>
      {!lo && <div className="tv-bo" style={{ left: W / 2, top: H / 2 }}><LungBai /><LungBai /><LungBai /><p>{dat ? "Cả nhà đặt hạt đi" : b.giaiDoan === "rut" ? "Rút hay dằn?" : b.giaiDoan === "cai" ? `${ai(b.cai).ten} xét bài` : ""}</p></div>}
      {nha.map((id) => cho[id] && <GheTV key={id} n={ai(id)} cho={cho[id]} gio={dang(id) && gio} phu={phu(id)} lop={lo && (id === b.cai ? loiCai > 0 : b.ket[id]?.ket === "an") ? "an" : ""} />)}
      <LopVat ds={ds} />
      {lo && !mung && <KetGiua tua={loiCai > 0 ? "Nhà cái ăn" : loiCai < 0 ? "Nhà cái chung" : "Huề vốn"} />}
      {mung && b.tay[mung] && <AnMung key={mung} bo={loai(b.tay[mung]!) as BoDacBiet} tay={b.tay[mung]!} tre={b.tay[mung]!.length === 2} tat={() => setRoi((r) => [...r, mung])} phu={ai(mung).ten} />}
    </>
  );
}
