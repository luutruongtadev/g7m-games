"use client";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { BAO, BongMai } from "@/art/do";
import { MatNguoi, type Mat } from "@/art/nguoi";
import { ToTien } from "@/art/to-tien";
import { doc, ghi } from "@/client/kenh";
import { docNoiNhan, docTenLiXi, type useDot } from "@/client/li-xi";
import { useUngDung } from "@/client/ung-dung";
import { ngau } from "@/game/chung";
import { tien, type XemDot } from "@/game/li-xi";
import { DS_MAT, TEN_MAT } from "@/game/phong";
import { Lui, ManHinh, Nut } from "@/ui/bits";

const cho = (ms: number) => new Promise((r) => setTimeout(r, ms));
const HOA_ROI = Array.from({ length: 16 }, (_, i) => ({ left: `${(i * 37 + 5) % 97}%`, width: `${18 + ((i * 13) % 20)}px`, animationDelay: `${(i % 8) * 0.13}s`, animationDuration: `${2 + (i % 5) * 0.35}s` }));

/** Người vừa quét mã: bao lì xì phủ kín màn hình, vuốt lên thì tờ tiền chạy theo tay ra khỏi bao.
    kin: bao còn dán, he: nắp đã mở, ra: tiền đã rút hết. */
export function RutTien({ x, dot, lui, batDau, xong }: { x: XemDot; dot: ReturnType<typeof useDot>; lui: () => void; batDau: (co: boolean) => void; xong: () => void }) {
  const { hoSo } = useUngDung();
  const [mat, setMat] = useState<Mat>(() => hoSo?.mat ?? doc<Mat>("tc:mat-lx") ?? DS_MAT[ngau(DS_MAT.length)]);
  const [ten, setTen] = useState(() => hoSo?.ten ?? docTenLiXi() ?? "");
  const [buoc, setBuoc] = useState<"kin" | "he" | "ra">("kin");
  const [kieu, setKieu] = useState<"" | "dang-keo" | "tu-rut">("");
  const [loi, setLoi] = useState<string | null>(null);
  const san = useRef<HTMLDivElement>(null), oTen = useRef<HTMLInputElement>(null);
  const tay = useRef<{ y: number; goc: number; sau: number; luc: number; toc: number } | null>(null);
  const keo = useRef(0), mo = useRef(false), xin = useRef<Promise<boolean> | null>(null), nac = useRef(0);
  const so = x.toi?.so ?? null, bao = BAO[x.mau], cao = () => san.current?.clientHeight ?? 640;
  const dat = (px: number) => {
    keo.current = px; san.current?.style.setProperty("--keo", `${px}px`);
    const n = Math.floor(px / 46); if (n > nac.current) navigator.vibrate?.(7); nac.current = n;
  };
  const thieuTen = () => { if (ten.trim()) return false; setLoi("Ghi tên bạn lên bao đã nhé"); oTen.current?.focus(); return true; };
  /** Hỏi máy chủ coi trúng bao nhiêu. Chỉ hỏi một lần, rút hụt thì lần sau vẫn là bao đó. */
  const layBao = () => (xin.current ??= (async () => {
    setLoi(null); batDau(true); ghi("tc:mat-lx", mat);
    const l = await dot.mo({ ten: ten.trim(), mat, nhan: docNoiNhan() ?? undefined });
    if (!l) return true;
    xin.current = null; mo.current = false; tay.current = null; dat(0); setKieu(""); setBuoc("kin"); setLoi(l); batDau(false);
    return false;
  })());
  const moNap = () => { mo.current = true; setBuoc("he"); void layBao(); };
  const rutHet = async () => { setKieu(""); if (!(await layBao())) return; navigator.vibrate?.([20, 40, 90]); setBuoc("ra"); };
  /** Không vuốt được thì bấm: bao tự mở, tiền tự chạy ra. */
  const tuRut = async () => { if (thieuTen()) return; setKieu("tu-rut"); if (!mo.current) { moNap(); await cho(420); } if (!(await layBao())) return; dat(cao() * 0.29); await cho(1_250); void rutHet(); };

  const xuong = (e: PointerEvent) => {
    if (buoc === "ra" || kieu === "tu-rut" || (e.target as Element).closest("input, button")) return;
    oTen.current?.blur(); san.current?.setPointerCapture(e.pointerId);
    tay.current = { y: e.clientY, goc: keo.current, sau: e.clientY, luc: e.timeStamp, toc: 0 };
  };
  const di = (e: PointerEvent) => {
    const t = tay.current; if (!t) return;
    if (!mo.current) {
      if (t.y - e.clientY < 10) return;
      if (thieuTen()) { tay.current = null; return; }
      moNap(); t.y = e.clientY;
    }
    if (kieu !== "dang-keo") setKieu("dang-keo");
    const dt = e.timeStamp - t.luc; if (dt > 0) { t.toc = 0.6 * t.toc + 0.4 * ((t.sau - e.clientY) / dt); t.sau = e.clientY; t.luc = e.timeStamp; }
    // Chưa biết số tiền, hoặc kéo quá tay, thì tờ tiền rít lại.
    const k = t.goc + t.y - e.clientY, tran = cao() * (so ? 0.3 : 0.05);
    dat(k < 0 ? 0 : k > tran ? tran + (k - tran) * 0.12 : k);
  };
  const len = () => {
    const t = tay.current; if (!t) return; tay.current = null;
    if (!mo.current) return;
    const h = cao() * 0.3;
    if (keo.current > h * 0.55 || (t.toc > 0.6 && keo.current > h * 0.08)) void rutHet(); else { setKieu(""); dat(0); }
  };
  return (
    <ManHinh ten="Bao lì xì" className={`rut rut-${buoc} ${kieu}`}>
      <div className="rut-san" ref={san} style={{ "--nen": bao.nen, "--nap": bao.nap, "--in": bao.chu, "--long": x.mau === "lon" ? "#C01A2B" : bao.nap } as CSSProperties} onPointerDown={xuong} onPointerMove={di} onPointerUp={len} onPointerCancel={len}>
        <div className="rt-lung"><svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40V34C14 12 32 0 50 0S86 12 100 34V40Z" /></svg></div>
        <div className="rt-tien" aria-hidden={buoc !== "ra"}><div><ToTien so={so} ten={x.ten} mat={x.mat} loi={x.loi} /></div></div>
        <div className="rt-truoc">
          <svg className="rt-than" viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H36C40 0 41 5 50 5S60 0 64 0H100V200H0Z" /></svg>
          <div className="rt-in" inert={buoc !== "kin"}>
            <p className={`rt-chu ${bao.dong.length > 3 ? "bon" : ""}`} aria-hidden="true">{bao.dong.map((d) => <span key={d}>{d}</span>)}</p>
            <div className="rt-tu"><MatNguoi ai={x.mat} /><p><b>{x.ten} lì xì</b>{x.loi}</p></div>
            <form className="rt-ten" onSubmit={(e) => { e.preventDefault(); oTen.current?.blur(); }}>
              <button type="button" onClick={() => setMat(DS_MAT[(DS_MAT.indexOf(mat) + 1) % DS_MAT.length])} aria-label={`Mặt ${TEN_MAT[mat]}, bấm để đổi`}><MatNguoi ai={mat} /></button>
              <label><span>Mừng tuổi</span><input ref={oTen} id="ten-nhan" value={ten} maxLength={14} autoComplete="off" enterKeyHint="done" placeholder="Tên bạn" onChange={(e) => { setTen(e.target.value); setLoi(null); }} /></label>
            </form>
            {(loi || dot.loi) && <p className="rt-loi" role="alert">{loi ?? dot.loi}</p>}
          </div>
          <div className="rt-nap"><svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0V6C14 28 32 40 50 40S86 28 100 6V0Z" /></svg><span><BongMai mau="#fff" dam="#F29A0E" /></span></div>
        </div>
        <div className="rt-nhac" inert={buoc === "ra" || kieu !== ""}><svg viewBox="0 0 40 44" aria-hidden="true"><path d="M8 18L20 6L32 18M8 38L20 26L32 38" /></svg><b>Vuốt lên để rút tiền</b><button type="button" className="chu-nut" onClick={() => void tuRut()}>hoặc bấm vào đây</button></div>
      </div>
      {buoc !== "ra" ? <header className="hl-dau rt-dau"><Lui onClick={lui} /><span>Còn {x.con} bao</span></header> : <>
        <div className="rt-hoa" aria-hidden="true">{HOA_ROI.map((h, i) => <span key={i} style={h}><BongMai mau={i % 3 ? "#FFC61A" : "#FF9DB1"} dam={i % 3 ? "#F29A0E" : "#D81E5B"} /></span>)}</div>
        <footer className="rt-chan"><p role="status"><b>{ten.trim()} được {tien(so!)}!</b><span>{x.ten} sẽ chuyển tiền thật cho bạn</span></p><Nut onClick={xong}>Nhận tiền</Nut></footer>
      </>}
    </ManHinh>
  );
}
