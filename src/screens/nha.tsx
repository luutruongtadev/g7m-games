"use client";
import { useEffect, useState } from "react";
import { BaoLiXi } from "@/art/do";
import { Dep, MatNguoi, type KieuDep } from "@/art/nguoi";
import { ganDay, type GanDay } from "@/client/kenh";
import { useUngDung } from "@/client/ung-dung";
import type { Tro } from "@/game/kieu";
import { ManHinh, Nut } from "@/ui/bits";
import { DoTro, TRO } from "@/ui/tro";

/** Mùng Một các năm tới, theo lịch Việt Nam. */
const TET = [{ ngay: [2027, 2, 6], ten: "Đinh Mùi" }, { ngay: [2028, 1, 26], ten: "Mậu Thân" }, { ngay: [2029, 2, 13], ten: "Kỷ Dậu" }];
function useTet() {
  const [n, set] = useState<{ con: number; ten: string } | null>(null);
  useEffect(() => {
    const d = new Date(), nay = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    // Qua mùng Mười mới đếm sang năm sau.
    const t = TET.map((x) => ({ con: Math.round((Date.UTC(x.ngay[0], x.ngay[1] - 1, x.ngay[2]) - nay) / 864e5), ten: x.ten })).find((x) => x.con > -10);
    if (t) set(t);
  }, []);
  return n;
}

const DEP_NGOAI: [KieuDep, string][] = [["guoc", "#D6202A"], ["toong", "#E9D3A0"], ["ngang", "#D81E5B"], ["lao", "#1D5FD1"]];

export function Nha() {
  const { di, hoSo, trai, dangTrai, loi, cucBo } = useUngDung();
  const tet = useTet();
  const [nhac, setNhac] = useState<string | null>(null);
  const [gan, setGan] = useState<GanDay | null>(null);
  useEffect(() => {
    if (cucBo) return;
    let con = true;
    const hoi = () => { if (!document.hidden) ganDay().then((d) => con && setGan(d[0] ?? null), () => {}); };
    hoi(); const h = setInterval(hoi, 8_000);
    return () => { con = false; clearInterval(h); };
  }, [cucBo]);
  const mo = (tro?: Tro) => (hoSo ? trai(tro) : di({ t: "vao", tro }));
  return (
    <ManHinh ten="Nhà" className="gach nha">
      <header className="nha-dau">
        <h1>Trải Chiếu</h1>
        <div>
          <p>{tet && tet.con > 0 ? <>Còn <b>{tet.con} ngày</b> tới mùng Một Tết {tet.ten}</> : tet ? <>Chúc mừng năm mới {tet.ten}</> : "Trò chơi Tết cho cả nhà"}</p>
          {hoSo && <button type="button" className="mat-toi" onClick={() => di({ t: "vao", sua: true })} aria-label={`${hoSo.ten}, đổi tên và mặt`}><MatNguoi ai={hoSo.mat} /></button>}
        </div>
      </header>
      <div className="nha-san">
        <div className="chieu-hoa">
          {TRO.map((t) => (
            <button key={t.id} type="button" disabled={dangTrai} aria-label={t.ten} className={`vat vat-${t.id}`} onClick={() => mo(t.id)}><DoTro tro={t.id} /><b>{t.ten}</b></button>
          ))}
          <button type="button" disabled={dangTrai} aria-label="Lì xì" className="vat vat-li-xi" onClick={() => (cucBo ? setNhac("Lì xì qua MoMo chỉ có ở bản online") : di({ t: "li-xi" }))}><BaoLiXi mau="lon" /><BaoLiXi mau="hen" /><b>Lì xì</b></button>
        </div>
        <div className="nha-dep">{DEP_NGOAI.map(([k, m]) => <Dep key={k} kieu={k} mau={m} />)}</div>
      </div>
      <footer className="nha-chan">
        {nhac && <p className="gan-day" role="status"><b>{nhac}</b></p>}
        {loi ? (
          <div className="gan-day loi-nha" role="alert"><span><b>{loi}</b></span><button type="button" onClick={() => (hoSo ? di({ t: "chieu", ma: "may" }) : di({ t: "vao", may: true }))}><em>Chơi với máy</em></button></div>
        ) : gan && (
          <button type="button" className="gan-day" onClick={() => di({ t: "vao", ma: gan.ma })}>
            <span className="chong-mat">{gan.mat.map((a, i) => <MatNguoi key={i} ai={a} />)}</span>
            <span><b>{gan.ten}</b><small>{gan.so} người, cùng Wi-Fi</small></span>
            <em>Vào</em>
          </button>
        )}
        {cucBo ? <Nut onClick={() => mo()}>Chơi với máy</Nut> : <div className="hai-nut"><Nut disabled={dangTrai} onClick={() => mo()}>{dangTrai ? "Đang trải…" : "Trải chiếu mới"}</Nut><Nut kieu="phu" onClick={() => di({ t: "vao", ma: "" })}>Nhập mã</Nut></div>}
      </footer>
    </ManHinh>
  );
}
