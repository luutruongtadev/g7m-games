"use client";
import { useRef, useState } from "react";
import { BAO, BaoLiXi, BongMai, type MauBao } from "@/art/do";
import { MatNguoi, type Mat } from "@/art/nguoi";
import { NHA } from "@/data/mau";
import { Lui, ManHinh, Nut, SoHat, useDi } from "@/ui/bits";

type Treo = { mau: MauBao; x: number; y: number; day: number; tay?: Mat; so: number };
const CANH: Treo[] = [
  { mau: "hen", x: 13, y: 34, day: 9, so: 68 }, { mau: "lon", x: 38, y: 26, day: 12, tay: "ti", so: 88 }, { mau: "luong", x: 63, y: 18.500, day: 10, so: 36 },
  { mau: "loc", x: 87, y: 11.500, day: 9, so: 50 }, { mau: "lon", x: 27, y: 57, day: 8, so: 20 }, { mau: "hen", x: 52, y: 49, day: 12, tay: "na", so: 45 }, { mau: "luong", x: 77, y: 43, day: 9, so: 90 },
];
const HOA = [[8, 30, 16], [22, 33, 12], [31, 22, 18], [47, 25, 13], [55, 15, 19], [70, 18, 13], [79, 8, 17], [94, 10, 14], [18, 50, 14], [40, 48, 17], [60, 45, 13], [68, 38, 15], [88, 37, 16], [4, 58, 12]];

export function LiXi() {
  const di = useDi();
  const [mo, setMo] = useState<number | null>(null);
  const [cuaToi, setCuaToi] = useState<number | null>(null);
  const bao = mo === null ? null : CANH[mo];
  return (
    <ManHinh ten="Hái lộc" className="hai-loc">
      <header className="hl-dau"><Lui ve="phong" /><div><h1>Hái lộc</h1><p>{cuaToi === null ? "Bà Ngoại treo 7 bao. Bạn được hái một." : `Bạn hái được ${CANH[cuaToi].so} hạt từ Bà Ngoại.`}</p></div></header>
      <div className="canh">
        <svg viewBox="0 0 390 520" preserveAspectRatio="none" className="may-troi" aria-hidden="true"><path d="M-20 74C0 40 46 44 56 66C80 48 118 60 116 88H-20ZM250 470C252 440 292 428 310 448C330 424 380 430 386 456C400 452 420 462 420 486H250ZM-30 520V462C-4 440 40 446 48 470C70 462 92 474 92 496C130 490 150 504 152 520Z" fill="#fff" /></svg>
        <svg viewBox="0 0 390 520" preserveAspectRatio="none" aria-hidden="true">
          <g fill="none" stroke="#5C1A12" strokeLinecap="round" strokeLinejoin="round">
            <path d="M-20 190C60 182 120 150 190 120C260 92 320 70 420 34" stroke="#5C1A12" strokeWidth="17" />
            <path d="M118 152C160 176 190 236 210 250C260 262 330 220 410 214" strokeWidth="10" /><path d="M20 187C40 220 50 280 88 300M-10 330C30 318 60 300 96 304C140 300 170 268 206 250" strokeWidth="9" />
            <path d="M190 120C196 92 214 76 226 56M300 78C312 60 330 46 336 24M70 176C80 150 98 138 104 116" strokeWidth="7" />
            <path d="M-20 185C60 177 120 145 190 115C260 87 320 65 420 29" stroke="#8A3322" strokeWidth="5" />
          </g>
        </svg>
        {HOA.map(([x, y, r], i) => <span key={i} className="hoa" style={{ left: `${x}%`, top: `${y}%`, width: `${r * 2.4}px`, rotate: `${i * 37}deg` }}><BongMai mau={i % 4 === 3 ? "#FFE27A" : "#FFC61A"} /></span>)}
        {CANH.map((b, i) => {
          const da = b.tay || i === cuaToi;
          return (
            <button key={i} type="button" className={`treo ${da ? "da-hai" : ""}`} style={{ left: `${b.x}%`, top: `${b.y}%`, ["--day" as string]: `${b.day * 2}px`, ["--tre" as string]: `${i * -0.7}s` }} disabled={!!da || cuaToi !== null} onClick={() => setMo(i)} aria-label={da ? `${b.tay ? NHA[b.tay].ten : "Bạn"} đã hái` : `Hái bao ${BAO[b.mau].ten}`}>
              {da ? <span className="nguoi-hai"><MatNguoi ai={b.tay ?? "anh"} /><small>{b.so}</small></span> : <BaoLiXi mau={b.mau} />}
            </button>
          );
        })}
      </div>
      <footer className="hl-chan"><Nut onClick={() => di("gui-li-xi")}>Lì xì cho cả nhà</Nut></footer>
      {bao && (
        <div className="phu-kin mo-bao-ra" role="dialog" aria-modal="true" aria-label="Mở bao lì xì">
          <div className="ruot"><div className="thiep"><MatNguoi ai="ba" /><p>Con ráng học, ráng ăn, mau lớn nghe con.</p><strong><SoHat so={bao.so} /></strong><small>Bà Ngoại lì xì</small></div><BaoLiXi mau={bao.mau} /></div>
          <Nut onClick={() => { setCuaToi(mo); setMo(null); }}>Dạ, con cảm ơn Bà</Nut>
        </div>
      )}
    </ManHinh>
  );
}

const LOI_CHUC = ["Mau ăn chóng lớn nghe con", "Năm mới bớt thức khuya", "Sống lâu trăm tuổi", "Tiền vô như nước"];
const NHAN: Mat[] = ["ba", "bo", "me", "chi", "ti", "na"];

export function GuiLiXi() {
  const di = useDi();
  const ds = ["lon", "hen", "luong", "loc"] as MauBao[];
  const cuon = useRef<HTMLDivElement>(null);
  const [mau, setMau] = useState(0);
  const [nhan, setNhan] = useState<Mat[]>(["ti", "na"]);
  const [so, setSo] = useState(68);
  const [loi, setLoi] = useState(LOI_CHUC[0]);
  const [gui, setGui] = useState(false);
  const toi = (i: number) => cuon.current?.scrollTo({ left: i * (cuon.current.scrollWidth - cuon.current.clientWidth) / (ds.length - 1), behavior: "smooth" });
  return (
    <ManHinh ten="Gửi lì xì" className="gui">
      <header className="hl-dau"><Lui ve="li-xi" /><div><h1>Gửi lì xì</h1></div></header>
      <div className="gui-bao" ref={cuon} onScroll={(e) => { const t = e.currentTarget; setMau(Math.round((t.scrollLeft / Math.max(1, t.scrollWidth - t.clientWidth)) * (ds.length - 1))); }}>
        {ds.map((m, i) => <button key={m} type="button" aria-label={`Chọn bao ${BAO[m].ten}`} aria-pressed={i === mau} onClick={() => toi(i)}><BaoLiXi mau={m} /></button>)}
      </div>
      <div className="gui-duoi">
        <div className="gui-nhan" role="group" aria-label="Lì xì cho ai">
          {NHAN.map((a) => <button key={a} type="button" aria-pressed={nhan.includes(a)} onClick={() => { setGui(false); setNhan((n) => (n.includes(a) ? n.filter((x) => x !== a) : [...n, a])); }}><MatNguoi ai={a} /><span>{NHA[a].ten}</span></button>)}
        </div>
        <div className="gui-so" role="radiogroup" aria-label="Số hạt mỗi bao">{[20, 50, 68, 100].map((n) => <button key={n} type="button" role="radio" aria-checked={n === so} onClick={() => { setGui(false); setSo(n); }}><SoHat so={n} /></button>)}</div>
        <label className="o-nhap"><span>Lời chúc</span><input id="loi-chuc" value={loi} maxLength={48} autoComplete="off" onChange={(e) => setLoi(e.target.value)} /></label>
        <div className="gui-loi">{LOI_CHUC.slice(1).map((l) => <button key={l} type="button" onClick={() => setLoi(l)}>{l}</button>)}</div>
        <Nut disabled={!nhan.length} onClick={() => (gui ? di("li-xi") : setGui(true))}>{gui ? "Đã gửi, xem cành lộc" : nhan.length ? `Gửi ${nhan.length} bao, ${nhan.length * so} hạt` : "Chọn người nhận"}</Nut>
      </div>
    </ManHinh>
  );
}
