"use client";
import { useState } from "react";
import { Dep, MatNguoi, type KieuDep, type Mat } from "@/art/nguoi";
import { NHA, TOI } from "@/data/mau";
import { Lui, ManHinh, Nut, useDi } from "@/ui/bits";

const NEN: Record<Mat, string> = { ong: "#8FD0C4", ba: "#F9B9C9", bo: "#FFC61A", me: "#FF8A4C", chi: "#A7D65C", anh: "#6FB1F2", ti: "#FFDB5C", na: "#C9A4E8" };
const DEP: { k: KieuDep; ten: string; mau: string }[] = [
  { k: "lao", ten: "Dép lào", mau: "#17855F" }, { k: "toong", ten: "Tổ ong", mau: "#E9D3A0" },
  { k: "ngang", ten: "Quai ngang", mau: "#1D5FD1" }, { k: "guoc", ten: "Guốc mộc", mau: "#D6202A" },
];

export function Vao() {
  const di = useDi();
  const [ai, setAi] = useState<Mat>(TOI);
  const [ten, setTen] = useState(NHA[TOI].ten);
  const [sua, setSua] = useState(false);
  const [dep, setDep] = useState<KieuDep>("ngang");
  const [ma, setMa] = useState("270");
  return (
    <ManHinh ten="Vào chiếu" className="vao">
      <div className="vao-tren" style={{ background: NEN[ai] }}>
        <Lui ve="nha" />
        <h1>Ai đó?</h1>
        <MatNguoi ai={ai} tron={false} className="vao-mat" />
      </div>
      <div className="vao-duoi">
        <div className="chon-mat" role="radiogroup" aria-label="Chọn mặt">
          {(Object.keys(NHA) as Mat[]).map((m) => (
            <button key={m} type="button" role="radio" aria-checked={m === ai} aria-label={NHA[m].ten} onClick={() => { setAi(m); if (!sua) setTen(NHA[m].ten); }}><MatNguoi ai={m} /></button>
          ))}
        </div>
        <label className="o-nhap"><span>Cả nhà gọi là</span><input id="ten" value={ten} maxLength={14} autoComplete="off" onChange={(e) => { setTen(e.target.value); setSua(true); }} /></label>
        <div className="chon-dep" role="radiogroup" aria-label="Chọn dép">
          {DEP.map((d) => <button key={d.k} type="button" role="radio" aria-checked={d.k === dep} onClick={() => setDep(d.k)}><Dep kieu={d.k} mau={d.mau} /><span>{d.ten}</span></button>)}
        </div>
        <label className="ma"><span>Mã chiếu</span>
          <input id="ma" inputMode="numeric" pattern="[0-9]*" maxLength={4} autoComplete="off" value={ma} onChange={(e) => setMa(e.target.value.replace(/\D/g, ""))} />
          <span className="ma-o" aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} className={i === ma.length ? "dang" : ""}>{ma[i] ?? ""}</i>)}</span>
        </label>
        <Nut disabled={ma.length < 4 || !ten.trim()} onClick={() => di("phong")}>{ma.length < 4 ? `Còn thiếu ${4 - ma.length} số` : "Bỏ dép, vào chiếu"}</Nut>
      </div>
    </ManHinh>
  );
}
