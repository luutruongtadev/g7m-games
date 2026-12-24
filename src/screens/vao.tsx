"use client";
import { useState } from "react";
import { Dep, MatNguoi, type KieuDep, type Mat } from "@/art/nguoi";
import { useUngDung } from "@/client/ung-dung";
import type { Tro } from "@/game/kieu";
import { DS_MAT, TEN_MAT } from "@/game/phong";
import { Lui, ManHinh, Nut } from "@/ui/bits";

const NEN: Record<Mat, string> = { ong: "#8FD0C4", ba: "#F9B9C9", bo: "#FFC61A", me: "#FF8A4C", chi: "#A7D65C", anh: "#6FB1F2", ti: "#FFDB5C", na: "#C9A4E8" };
const DEP: { k: KieuDep; ten: string; mau: string }[] = [
  { k: "lao", ten: "Dép lào", mau: "#17855F" }, { k: "toong", ten: "Tổ ong", mau: "#E9D3A0" },
  { k: "ngang", ten: "Quai ngang", mau: "#1D5FD1" }, { k: "guoc", ten: "Guốc mộc", mau: "#D6202A" },
];

export function Vao({ ma: maDau, tro, may, sua }: { ma?: string; tro?: Tro; may?: boolean; sua?: boolean }) {
  const { di, hoSo, luuHoSo, trai, vao, dangTrai } = useUngDung();
  const nhapMa = maDau !== undefined;
  const [mat, setMat] = useState<Mat>(hoSo?.mat ?? "anh");
  const [ten, setTen] = useState(hoSo?.ten ?? TEN_MAT.anh);
  const [daSua, setDaSua] = useState(!!hoSo && hoSo.ten !== TEN_MAT[hoSo.mat]);
  const [dep, setDep] = useState<KieuDep>(hoSo?.dep ?? "ngang");
  const [ma, setMa] = useState(maDau ?? "");
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const xong = async () => {
    const h = { ten: ten.trim(), mat, dep };
    luuHoSo(h);
    if (sua) return di({ t: "nha" });
    if (may) return di({ t: "chieu", ma: "may" });
    if (!nhapMa) return trai(tro, h);
    setDang(true); setLoi(null);
    try { await vao(ma, h); } catch (e) { setLoi((e as Error).message); setDang(false); }
  };
  const ban = dang || dangTrai;
  return (
    <ManHinh ten="Vào chiếu" className="vao">
      <div className="vao-tren" style={{ background: NEN[mat] }}>
        <Lui onClick={() => di({ t: "nha" })} />
        <h1>Ai đó?</h1>
        <MatNguoi ai={mat} tron={false} className="vao-mat" />
      </div>
      <form className="vao-duoi" onSubmit={(e) => { e.preventDefault(); void xong(); }}>
        <div className="chon-mat" role="radiogroup" aria-label="Chọn mặt">
          {DS_MAT.map((m) => (
            <button key={m} type="button" role="radio" aria-checked={m === mat} aria-label={TEN_MAT[m]} onClick={() => { setMat(m); if (!daSua) setTen(TEN_MAT[m]); }}><MatNguoi ai={m} /></button>
          ))}
        </div>
        <label className="o-nhap"><span>Cả nhà gọi là</span><input id="ten" value={ten} maxLength={14} autoComplete="off" onChange={(e) => { setTen(e.target.value); setDaSua(true); }} /></label>
        <div className="chon-dep" role="radiogroup" aria-label="Chọn dép">
          {DEP.map((d) => <button key={d.k} type="button" role="radio" aria-checked={d.k === dep} onClick={() => setDep(d.k)}><Dep kieu={d.k} mau={d.mau} /><span>{d.ten}</span></button>)}
        </div>
        {nhapMa && (
          <label className="ma"><span className={loi ? "ma-loi" : ""} role={loi ? "alert" : undefined}>{loi ?? "Mã chiếu"}</span>
            <input id="ma" inputMode="numeric" pattern="[0-9]*" maxLength={4} autoComplete="off" value={ma} onChange={(e) => { setMa(e.target.value.replace(/\D/g, "")); setLoi(null); }} />
            <span className="ma-o" aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} className={i === ma.length ? "dang" : ""}>{ma[i] ?? ""}</i>)}</span>
          </label>
        )}
        <Nut type="submit" disabled={ban || !ten.trim() || (nhapMa && ma.length < 4)}>
          {ban ? "Chờ chút…" : sua ? "Xong" : !nhapMa ? "Trải chiếu" : ma.length < 4 ? `Còn thiếu ${4 - ma.length} số` : "Bỏ dép, vào chiếu"}
        </Nut>
      </form>
    </ManHinh>
  );
}
