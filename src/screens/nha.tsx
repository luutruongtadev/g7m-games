"use client";
import { useEffect, useState } from "react";
import { BaoLiXi } from "@/art/do";
import { Dep, MatNguoi, type Mat } from "@/art/nguoi";
import { MUNG_MOT, NHA } from "@/data/mau";
import { ManHinh, Nut, useDi } from "@/ui/bits";
import { DoTro, TRO } from "@/ui/tro";

function useConNgay() {
  const [n, set] = useState<number | null>(null);
  useEffect(() => {
    const d = new Date();
    set(Math.round((Date.UTC(MUNG_MOT.nam, MUNG_MOT.thang - 1, MUNG_MOT.ngay) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5));
  }, []);
  return n;
}

/** Dĩa hạt dưa giữa chiếu, chỉ hiện khi máy đủ cao. */
function DiaHat() {
  const h = [[34, 42, 20], [48, 34, 95], [60, 44, 150], [42, 54, 60], [55, 56, 10], [68, 52, 80], [30, 54, 130], [50, 45, 45], [63, 33, 30], [38, 32, 170], [104, 46, 40], [116, 62, 110], [-10, 58, 75], [-22, 38, 20], [130, 40, 160]];
  return (
    <svg viewBox="-30 0 170 92" className="dia-hat" aria-hidden="true">
      <circle cx="51" cy="50" r="40" fill="#2A1030" opacity=".25" /><circle cx="50" cy="45" r="40" fill="#fff" /><circle cx="50" cy="45" r="35.500" fill="none" stroke="#1D5FD1" strokeWidth="2.500" /><circle cx="50" cy="45" r="29" fill="#D5DFE8" />
      {h.map(([x, y, a], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(.62)`}><path d="M0-11C5-7 8-2 8 3C8 8 4 11 0 11C-4 11-8 8-8 3C-8-2-5-7 0-11Z" fill="#9C101B" /><path d="M-3-3C-4 0-4.500 2-4 5" stroke="#FF8088" strokeWidth="2" strokeLinecap="round" fill="none" /></g>)}
    </svg>
  );
}

export function Nha() {
  const di = useDi();
  const con = useConNgay();
  const trongNha: Mat[] = ["ba", "bo", "me", "ti"];
  return (
    <ManHinh ten="Nhà" className="gach nha">
      <header className="nha-dau">
        <h1>Trải Chiếu</h1>
        <p>{con !== null && con > 0 ? <>Còn <b>{con} ngày</b> tới mùng Một Tết {MUNG_MOT.ten}</> : <>Chúc mừng năm mới {MUNG_MOT.ten}</>}</p>
      </header>
      <div className="nha-san">
        <div className="chieu-hoa">
          <DiaHat />
          {TRO.map((t) => (
            <button key={t.id} type="button" className={`vat vat-${t.id}`} onClick={() => di(t.id)}>
              <DoTro tro={t.id} /><b>{t.ten}</b>
            </button>
          ))}
          <button type="button" className="vat vat-li-xi" onClick={() => di("li-xi")}><BaoLiXi mau="lon" /><BaoLiXi mau="hen" /><b>Lì xì</b></button>
        </div>
        <div className="nha-dep">{(["ba", "bo", "me", "ti"] as Mat[]).map((a) => <Dep key={a} kieu={NHA[a].dep} mau={NHA[a].mau} />)}</div>
      </div>
      <footer className="nha-chan">
        <button type="button" className="gan-day" onClick={() => di("phong")}>
          <span className="chong-mat">{trongNha.map((a) => <MatNguoi key={a} ai={a} />)}</span>
          <span><b>Nhà Ngoại đang chơi</b><small>4 người, cùng Wi-Fi</small></span>
          <em>Vào</em>
        </button>
        <div className="hai-nut"><Nut onClick={() => di("phong")}>Trải chiếu mới</Nut><Nut kieu="phu" onClick={() => di("vao")}>Nhập mã</Nut></div>
      </footer>
    </ManHinh>
  );
}
