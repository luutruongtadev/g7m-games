"use client";
import { useEffect, useState } from "react";
import { BaoLiXi } from "@/art/do";
import { Dep, MatNguoi, type KieuDep } from "@/art/nguoi";
import { useGanDay, useVaoChieu } from "@/client/gan-day";
import { useUngDung } from "@/client/ung-dung";
import { TEN_TRO, type Tro } from "@/game/kieu";
import { ManHinh, Nut } from "@/ui/bits";
import { HinhTV } from "@/ui/tay-cam";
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
  const { vaoChieu, dang, loi: loiVao } = useVaoChieu();
  // Có một chiếu thì vào thẳng, từ hai chiếu thì qua sân mà chọn.
  const mo1 = (useGanDay(8_000) ?? []).filter((c) => !c.day), gan = mo1[0], loiHien = loi ?? loiVao;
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
        {loiHien ? (
          <div className="gan-day loi-nha" role="alert"><span><b>{loiHien}</b></span><button type="button" onClick={() => (hoSo ? di({ t: "chieu", ma: "may" }) : di({ t: "vao", may: true }))}><em>Chơi với máy</em></button></div>
        ) : mo1.length > 1 ? (
          <button type="button" className="gan-day" onClick={() => di({ t: "san" })}>
            <span className="chong-mat">{mo1.slice(0, 4).map((c) => <MatNguoi key={c.ma} ai={c.mat[0]} />)}</span>
            <span><b className="mot-dong">{mo1.length} chiếu đang mở</b><small className="mot-dong">{mo1.map((c) => c.ten.replace(/^Chiếu /, "")).join(", ")}</small></span>
            <em>Chọn</em>
          </button>
        ) : gan && (
          <button type="button" className="gan-day" disabled={!!dang} onClick={() => void vaoChieu(gan)}>
            <span className="chong-mat">{gan.mat.map((a, i) => <MatNguoi key={i} ai={a} />)}</span>
            <span><b className="mot-dong">{gan.ten}</b><small className="mot-dong">{gan.toi ? "Bạn đang ngồi ở đây" : `${TEN_TRO[gan.tro]}, ${gan.so}/${gan.cho} người`}</small></span>
            <em>{dang ? "Chờ…" : gan.toi ? "Về lại" : "Vào"}</em>
          </button>
        )}
        {cucBo ? <Nut onClick={() => mo()}>Chơi với máy</Nut> : <div className="hai-nut"><Nut disabled={dangTrai} onClick={() => mo()}>{dangTrai ? "Đang trải…" : "Trải chiếu mới"}</Nut><Nut kieu="phu" onClick={() => di({ t: "vao", ma: "" })}>Nhập mã</Nut></div>}
      </footer>
      {!cucBo && <a className="mo-tv" href="/tv"><HinhTV />Dùng máy này làm màn hình TV</a>}
    </ManHinh>
  );
}
