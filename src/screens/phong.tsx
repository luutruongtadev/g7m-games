"use client";
import { useMemo, useState } from "react";
import qrcode from "qrcode-generator";
import { Dep, MatNguoi, type Mat } from "@/art/nguoi";
import { MA_CHIEU, NHA, TOI } from "@/data/mau";
import { Lui, ManHinh, Nut, SoHat, useDi } from "@/ui/bits";
import { DoTro, TRO, type Tro } from "@/ui/tro";

function MaQR({ chu }: { chu: string }) {
  const { d, n } = useMemo(() => {
    const q = qrcode(0, "M"); q.addData(chu); q.make();
    const n = q.getModuleCount(); let d = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return { d, n };
  }, [chu]);
  return <svg viewBox={`0 0 ${n} ${n}`} className="qr" role="img" aria-label="Mã QR vào chiếu" shapeRendering="crispEdges"><path d={d} fill="#2A1030" /></svg>;
}

const NGOI: { ai: Mat; x: number; y: number }[] = [
  { ai: "ba", x: 22, y: 8 }, { ai: "bo", x: 50, y: 2 }, { ai: "me", x: 78, y: 8 },
  { ai: "ti", x: 5, y: 50 }, { ai: "chi", x: 95, y: 50 }, { ai: TOI, x: 50, y: 84 },
];

export function Phong() {
  const di = useDi();
  const [tro, setTro] = useState<Tro>("tien-len");
  const [cuoc, setCuoc] = useState(10);
  return (
    <ManHinh ten="Phòng chờ" className="gach phong">
      <header className="phong-dau"><Lui ve="nha" nhan="Rời chiếu" /><h1>Nhà Ngoại</h1></header>
      <div className="ma-phong">
        <MaQR chu={`CHIEU ${MA_CHIEU}`} />
        <div><span>Quét mã, hoặc nhập số</span><b>{MA_CHIEU}</b></div>
      </div>
      <div className="phong-san">
        <div className="chieu-hoa"><span className="giua"><DoTro tro={tro} /></span></div>
        {NGOI.map((n) => (
          <span key={n.ai} className="nguoi-ngoi" style={{ left: `${n.x}%`, top: `${n.y}%` }}>
            <MatNguoi ai={n.ai} /><b>{n.ai === TOI ? "Bạn" : NHA[n.ai].ten}</b>{NHA[n.ai].xa && <small>ở xa</small>}
          </span>
        ))}
      </div>
      <div className="hang-dep">
        {NGOI.map((n) => <Dep key={n.ai} kieu={NHA[n.ai].dep} mau={NHA[n.ai].mau} />)}
        <span>6 đôi dép,<br />còn chỗ cho 2</span>
      </div>
      <footer className="phong-chan">
        <div className="chon-tro" role="radiogroup" aria-label="Chọn trò">
          {TRO.map((t) => <button key={t.id} type="button" role="radio" aria-checked={t.id === tro} onClick={() => setTro(t.id)}>{t.ten}</button>)}
        </div>
        <div className="phong-cuoi">
          <div className="buoc"><button type="button" aria-label="Bớt hạt mỗi ván" disabled={cuoc <= 5} onClick={() => setCuoc(cuoc - 5)}>−</button><span><SoHat so={cuoc} /><small>mỗi ván</small></span><button type="button" aria-label="Thêm hạt mỗi ván" disabled={cuoc >= 50} onClick={() => setCuoc(cuoc + 5)}>+</button></div>
          <Nut onClick={() => di(tro)}>Bắt đầu</Nut>
        </div>
      </footer>
    </ManHinh>
  );
}
