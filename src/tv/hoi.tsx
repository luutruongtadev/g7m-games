"use client";
import { useEffect, useState, type ReactNode } from "react";
import { BongMai } from "@/art/do";
import { HinhLinhVat, TEN_LINH_VAT, ToUp, type LinhVat } from "@/art/linhvat";
import { MatNguoi } from "@/art/nguoi";
import { cach, dan, dap, keu, phao, trong, useTieng } from "@/client/am-thanh";
import { usePhong } from "@/client/phong-ctx";
import { cauHo, doc, docSo } from "@/client/tho";
import { CON, GIAY_DAT, GIAY_XOC, tongDat } from "@/game/bau-cua";
import { TEN_TRO, TOI_DA } from "@/game/kieu";
import type { XemBC, XemLT } from "@/game/phong";
import { NEN } from "@/screens/bau-cua";
import { Phinh, SoHat } from "@/ui/bits";
import { MaQR } from "@/ui/qr";
import { DoTro } from "@/ui/tro";
import { GheTV, KetGiua, LopVat, ngoai, truoc, useCho, useKhiDoi, useKhung, useTre, type Vat } from "./ban";

/* ---------- Bầu cua ---------- */
const O = { w: 236, h: 240, k: 8 };
export function BauCuaTV({ b }: { b: XemBC }) {
  const { x, ai } = usePhong(), { W, H } = useKhung(), nha = x.nguoi.filter((n) => !n.roi).map((n) => n.id), cho = useCho(nha);
  const mo = b.giaiDoan === "mo", xoc = b.giaiDoan === "xoc", hot = b.hot ?? [], lan = (c: LinhVat) => hot.filter((h) => h === c).length;
  const thay = useTre(mo, 700), gom = useTre(mo, 2_000), lo = useTre(mo, 3_000);
  const cot = 3 * O.w + 2 * O.k, trai = W / 2 - (cot + 420) / 2 + 420, tren = H / 2 - O.h - O.k / 2;
  const soHat = Object.values(b.dat).reduce((t, d) => t + tongDat(d), 0);
  useKhiDoi(soHat, (cu) => { if (soHat > cu) keu((c, r, t) => dap(c, r, t + 0.34, 0.32)); });
  useKhiDoi(b.giaiDoan, () => {
    if (xoc) return void keu((c, r, t) => { for (let i = 0; i < GIAY_XOC / 90; i++) { cach(c, r, t + i * 0.09 + Math.random() * 0.03, 0.7 + Math.random() * 0.6); if (i % 3 === 0) dap(c, r, t + i * 0.09, 0.22); } });
    if (mo) keu((c, r, t) => { dap(c, r, t + 0.2, 0.7); trong(c, r, t + 0.7, "XTTX.X", 0.13, 0.7); dan(c, r, t + 0.8, 1); });
  });
  const khach = nha.filter((id) => id !== b.cai), ds: Vat[] = [];
  // Phỉnh xếp từ góc dưới bên phải mỗi ô, hai cột, chừa tên con vật ra.
  CON.forEach((c, i) => khach.filter((id) => b.dat[id]?.[c]).forEach((id, j) => {
    const so = b.dat[id]![c]!; if (!cho[id] || (gom && !lan(c))) return;
    ds.push({ k: `${id}:${c}:${so}`, w: 66, z: 2 + j, x: trai + (i % 3) * (O.w + O.k) + O.w - 44 - (j % 2) * 72, y: tren + Math.floor(i / 3) * (O.h + O.k) + O.h - 42 - Math.floor(j / 2) * 54, tu: ngoai(cho[id]), ve: mo && cho[b.cai] ? truoc(cho[b.cai], 0) : undefined, lop: mo && thay && lan(c) ? "trung" : "", noi: <span className="tv-phinh"><Phinh so={so} /><MatNguoi ai={ai(id).mat} /></span> });
  }));
  const coDat = soHat > 0, chua = x.nguoi.filter((n) => !n.roi && !n.vang && n.id !== b.cai && !b.san.includes(n.id)), gio = coDat && b.giaiDoan === "dat" && { han: b.han, tong: GIAY_DAT / 1000 };
  const phu = (id: string): ReactNode => {
    const k = b.ket[id], chip = id === b.cai && <strong className="vang">Cái</strong>, d = tongDat(b.dat[id]);
    if (lo && (k !== undefined || id === b.cai)) return <>{chip}<SoHat so={k ?? 0} dau /></>;
    return <>{chip}{id === b.cai ? "" : b.giaiDoan === "dat" ? (b.san.includes(id) ? (d ? `Đặt xong ${d}` : "Bỏ qua") : d ? `Đặt ${d}…` : "Đang chọn…") : d ? `Đặt ${d}` : ""}</>;
  };
  return (
    <>
      <div className={`tv-to ${mo ? "mo" : ""}`} style={{ left: trai - 420, top: H / 2 }}>
        <ToUp mo={mo} xoc={xoc} hot={mo ? hot : ["cua", "ga", "bau"]} />
        {!lo && <p>{thay ? hot.map((h) => TEN_LINH_VAT[h]).join(", ") : mo ? "" : xoc ? "Lắc lắc lắc…" : coDat && !chua.length ? `${ai(b.cai).ten} xốc tô đi!` : "Đặt đi cả nhà!"}</p>}
      </div>
      <div className="tv-ban-bc" style={{ left: trai, top: tren, gridTemplateColumns: `repeat(3, ${O.w}px)`, gridAutoRows: O.h, gap: O.k }}>
        {CON.map((c) => <div key={c} style={{ background: NEN[c] }} className={thay ? (lan(c) ? "trung" : "truot") : ""}><HinhLinhVat con={c} /><b className={c === "ca" ? "sang" : ""}>{TEN_LINH_VAT[c]}</b>{thay && lan(c) > 0 && <em>×{lan(c)}</em>}</div>)}
      </div>
      {nha.map((id) => <GheTV key={id} n={ai(id)} cho={cho[id]} gio={gio && (id === b.cai ? !chua.length : chua.some((n) => n.id === id)) && gio} phu={phu(id)} lop={lo && (b.ket[id] ?? 0) > 0 ? "an" : ""} />)}
      <LopVat ds={ds} />
      {lo && <div className="tv-ket-bc" style={{ left: trai - 420, top: H / 2 + 200 }}><KetGiua tua={hot.map((h) => TEN_LINH_VAT[h]).join(", ")} /></div>}
    </>
  );
}

/* ---------- Lô tô ---------- */
export function LoToTV({ b }: { b: XemLT }) {
  const { x, ai } = usePhong(), { W, H } = useKhung(), cho = useCho(b.ghe), tieng = useTieng(), vua = b.daKeu[b.daKeu.length - 1], het = b.giaiDoan === "het";
  // TV là người đọc số cho cả nhà nghe.
  useKhiDoi(vua, () => { if (!vua) return; keu((c, r, t) => { cach(c, r, t + 0.3, 1); dap(c, r, t + 0.42, 0.4); }); if (tieng && b.giaiDoan === "keu") doc(docSo(vua)); });
  const kinh = b.kinh.length > 0;
  useKhiDoi(kinh, () => { if (kinh) { if (tieng) doc("Kinh!"); keu((c, r, t) => { trong(c, r, t, "XTT.TTT.X", 0.14, 1); dan(c, r, t + 0.1, 2); phao(c, r, Array.from({ length: 12 }, (_, i) => t + 0.5 + i * 0.13), 0.5); }); } });
  const keuC = cho[b.keu], cot = 15, o = 50, rongBang = cot * (o + 6) - 6, traiBang = W / 2 - (rongBang + 380) / 2 + 380;
  const ds: Vat[] = b.daKeu.slice(-1).map((n) => ({ k: `so${n}`, w: 280, x: traiBang - 220, y: H / 2 - 60, tu: keuC ? ngoai(keuC) : { x: W / 2, y: -200 }, noi: <span className="tv-co-go">{n}</span>, ve: { x: traiBang + ((n - 1) % cot) * (o + 6) + o / 2, y: H / 2 - 170 + Math.floor((n - 1) / cot) * (o + 6) + o / 2 } }));
  const phu = (id: string): ReactNode => { const k = b.kinh.some((y) => y.ai === id); return het ? <SoHat so={(b.phan[id] ?? 0) - x.cuoc} dau /> : k ? <strong className="vang">Kinh!</strong> : b.cho.includes(id) ? <strong>Đang chờ!</strong> : id === b.keu ? "Người kêu" : ""; };
  return (
    <>
      <div className="tv-ho-lt" style={{ left: traiBang - 400, top: H / 2 + 106 }}>{vua ? <p key={vua}>{cauHo(vua, b.van)}… ra con <b>{docSo(vua)}!</b></p> : <p>{b.giaiDoan === "ve" ? "Coi vé trên điện thoại, chưa ưng thì đổi." : "Lắc túi, lắc túi…"}</p>}</div>
      {!vua && <div className="tv-co-go cho" style={{ left: traiBang - 360, top: H / 2 - 200 }}><BongMai mau="#D6202A" dam="#7E0A14" /></div>}
      <div className="tv-bang-so" style={{ left: traiBang, top: H / 2 - 170, gridTemplateColumns: `repeat(${cot}, ${o}px)`, gridAutoRows: o }}>
        {Array.from({ length: 90 }, (_, i) => i + 1).map((n) => <i key={n} className={n === vua ? "vua" : b.daKeu.includes(n) ? "ra" : ""}>{n}</i>)}
      </div>
      <p className="tv-hu" style={{ left: traiBang, width: rongBang, top: H / 2 + 178 }}>Hũ <SoHat so={b.hu || x.cuoc * b.ghe.length} /><span>{b.daKeu.length ? `Đã kêu ${b.daKeu.length} con` : ""}</span></p>
      {b.ghe.map((id) => <GheTV key={id} n={ai(id)} cho={cho[id]} gio={null} phu={phu(id)} lop={b.kinh.some((k) => k.ai === id) ? "an" : b.cho.includes(id) && !kinh ? "cho" : ""} />)}
      <LopVat ds={ds} />
      {kinh && <KetGiua tua="Kinh!" phu={<>{b.kinh.map((k) => ai(k.ai).ten).join(", ")} {het ? <>{b.kinh.length > 1 ? "mỗi người " : "gom "}<SoHat so={b.phan[b.kinh[0].ai] ?? 0} /></> : "đủ hàng! Coi có ai kinh trùng…"}</>}><div className="tv-hang">{b.kinh[0].hang.map((n) => <i key={n}>{n}</i>)}</div></KetGiua>}
      {het && !kinh && <KetGiua tua="Hết số" phu="Không ai kinh, chia lại hũ." />}
    </>
  );
}

/* ---------- Phòng chờ, kết sổ ---------- */
export function PhongTV() {
  const { x, ai, goc } = usePhong(), con = x.nguoi.filter((n) => !n.roi), cho = useCho(con.map((n) => n.id)), [noi, setNoi] = useState("");
  useEffect(() => setNoi(goc ?? location.origin), [goc]);
  useKhiDoi(con.length, (cu) => { if (con.length > cu) keu((c, r, t) => dan(c, r, t, 0)); });
  return (
    <>
      <div className="tv-moi">
        {noi && <MaQR chu={`${noi}/vao/${x.ma}`} nhan="Mã QR vào chiếu" le={2} />}
        <div>
          <p>Quét mã để ngồi vô chiếu</p><b>{x.ma}</b><small>hay mở {noi.replace(/^https?:\/\//, "")} rồi nhập mã</small>
          <div className="tv-tro"><DoTro tro={x.tro} /><span><strong>{TEN_TRO[x.tro]}</strong>{con.length < TOI_DA[x.tro] ? `${con.length}/${TOI_DA[x.tro]} người` : `Đủ ${con.length} người`}, mỗi ván <SoHat so={x.cuoc} /></span></div>
        </div>
      </div>
      {con.map((n) => <GheTV key={n.id} n={n} cho={cho[n.id]} phu={n.id === x.chu ? "Chủ chiếu" : n.may ? "máy" : n.xa ? "ở xa" : ""} lop="vo" />)}
      <p className="tv-doi">{con.length < 2 ? "Chờ thêm người" : `${ai(x.chu).ten} bấm Bắt đầu trên điện thoại`}</p>
    </>
  );
}

export function KetSoTV() {
  const { x } = usePhong(), ds = [...x.nguoi].sort((a, b) => b.lai - a.lai).slice(0, 8);
  return (
    <div className="tv-ket-so">
      <h2>{ds[0]?.lai > 0 ? `${ds[0].ten} ăn cả chiếu` : "Chưa ai ăn ai"}</h2>
      <ol>{ds.map((n) => <li key={n.id}><MatNguoi ai={n.mat} /><b>{n.ten}</b><SoHat so={n.lai} dau /></li>)}</ol>
      <p>Chiếu cuốn rồi. Trải chiếu mới thì bật lại màn hình TV trên điện thoại.</p>
    </div>
  );
}
