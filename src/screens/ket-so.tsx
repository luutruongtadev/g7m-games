"use client";
import { BongMai } from "@/art/do";
import { MatNguoi, type Mat } from "@/art/nguoi";
import { NHA } from "@/data/mau";
import { ManHinh, Nut, SoHat, useDi } from "@/ui/bits";

const SO: { ai: Mat; so: number; ghi: string }[] = [
  { ai: "ba", so: 145, ghi: "Kinh 4 ván lô tô" }, { ai: "anh", so: 60, ghi: "Ngũ linh 1 lần" }, { ai: "me", so: 25, ghi: "Làm cái bầu cua" },
  { ai: "ti", so: -35, ghi: "Quắc 5 lần" }, { ai: "chi", so: -80, ghi: "Đặt cá suốt buổi" }, { ai: "bo", so: -115, ghi: "Bị chặt heo 3 lần" },
];

export function KetSo() {
  const di = useDi();
  const max = 145;
  return (
    <ManHinh ten="Kết sổ" className="ks">
      <div className="ks-tren">
        <div className="ks-hoa" aria-hidden="true">{[[80, 5, 88], [91, 58, 60], [-5, 72, 84], [22, 58, 46]].map(([x, y, w], i) => <span key={i} style={{ left: `${x}%`, top: `${y}%`, width: w, rotate: `${i * 29}deg` }}><BongMai mau={i % 2 ? "#FFE27A" : "#fff"} dam={i % 2 ? "#F29A0E" : "#FF9DB1"} /></span>)}</div>
        <h1>Bà Ngoại<br />ăn cả chiếu</h1>
        <MatNguoi ai="ba" tron={false} className="ks-ba" />
      </div>
      <ol className="ks-ds">
        {SO.map((s) => (
          <li key={s.ai}>
            <MatNguoi ai={s.ai} />
            <div><b>{s.ai === "anh" ? "Bạn" : NHA[s.ai].ten}</b><small>{s.ghi}</small></div>
            <span className={`ks-thanh ${s.so < 0 ? "am" : ""}`}><i style={{ width: `${(Math.abs(s.so) / max) * 50}%` }} /></span>
            <SoHat so={s.so} dau />
          </li>
        ))}
      </ol>
      <footer className="hai-nut ks-chan"><Nut kieu="phu" onClick={() => di("nha")}>Cuốn chiếu</Nut><Nut onClick={() => di("phong")}>Chơi tiếp</Nut></footer>
    </ManHinh>
  );
}
