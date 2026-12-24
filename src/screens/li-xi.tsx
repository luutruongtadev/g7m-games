"use client";
import { useRef, useState, type CSSProperties } from "react";
import { BAO, BaoLiXi, BongMai, type MauBao } from "@/art/do";
import { MatNguoi } from "@/art/nguoi";
import { usePhong } from "@/client/phong-ctx";
import type { XemBao } from "@/game/phong";
import { Lui, ManHinh, Nut, SoHat } from "@/ui/bits";

const CANH = [{ x: 13, y: 34, day: 9 }, { x: 38, y: 26, day: 12 }, { x: 63, y: 18.5, day: 10 }, { x: 87, y: 11.5, day: 9 }, { x: 27, y: 57, day: 8 }, { x: 52, y: 49, day: 12 }, { x: 77, y: 43, day: 9 }];
const HOA = [[8, 30, 16], [22, 33, 12], [31, 22, 18], [47, 25, 13], [55, 15, 19], [70, 18, 13], [79, 8, 17], [94, 10, 14], [18, 50, 14], [40, 48, 17], [60, 45, 13], [68, 38, 15], [88, 37, 16], [4, 58, 12]];

/** Xếp bao lên bảy chỗ trên cành. Bao đã treo thì đứng yên, bao mới lấp chỗ trống trước rồi mới thế bao đã mở. */
function xepCanh(cu: (string | null)[], bao: XemBao[]): (string | null)[] {
  const theo = new Map(bao.map((b) => [b.id, b]));
  const cho = cu.map((id) => (id && theo.has(id) ? id : null));
  const uuTien = (b: XemBao) => (b.moDuoc ? 0 : b.nguoi ? 2 : 1);
  for (const b of [...bao].sort((a, c) => uuTien(a) - uuTien(c))) {
    if (cho.includes(b.id)) continue;
    let i = cho.indexOf(null);
    if (i < 0 && b.moDuoc) i = cho.findIndex((id) => !theo.get(id!)!.moDuoc);
    if (i < 0) break;
    cho[i] = b.id;
  }
  return cho;
}

export function HaiLoc() {
  const { x, toi, ai, ten, gui, dangGui, setNhin } = usePhong();
  const cho = useRef<(string | null)[]>(CANH.map(() => null));
  const [mo, setMo] = useState<string | null>(null);
  cho.current = xepCanh(cho.current, x.bao);
  const duoc = x.bao.filter((b) => b.moDuoc);
  const cuaToi = x.bao.filter((b) => b.tu === toi.id && !b.nguoi).length;
  const vua = mo ? x.bao.find((b) => b.id === mo && b.nguoi === toi.id) : undefined;
  return (
    <ManHinh ten="Hái lộc" className="hai-loc">
      <header className="hl-dau"><Lui onClick={() => setNhin("ban")} /><div><h1>Hái lộc</h1><p aria-live="polite">{
        duoc.length ? `Có ${duoc.length} bao bạn hái được. Chạm vào bao để mở.` : cuaToi ? `Bao bạn treo còn ${cuaToi} cái chưa ai hái.` : x.bao.length ? "Hết bao cho bạn rồi. Chờ đợt sau nhé." : "Cành chưa có bao nào. Ai mở hàng đây?"}</p></div></header>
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
        {HOA.map(([hx, y, r], i) => <span key={i} className="hoa" style={{ left: `${hx}%`, top: `${y}%`, width: `${r * 2.4}px`, rotate: `${i * 37}deg` }}><BongMai mau={i % 4 === 3 ? "#FFE27A" : "#FFC61A"} /></span>)}
        {cho.current.map((id, i) => {
          const b = id && x.bao.find((y) => y.id === id);
          if (!b) return null;
          const vt = CANH[i];
          return (
            <button key={b.id} type="button" className={`treo ${b.nguoi ? "da-hai" : ""} ${b.moDuoc ? "" : "cua-khac"}`} style={{ left: `${vt.x}%`, top: `${vt.y}%`, "--day": `${vt.day * 2}px`, "--tre": `${i * -0.7}s` } as CSSProperties}
              disabled={!b.moDuoc || dangGui} onClick={async () => { if (await gui({ t: "lx-hai", bao: b.id })) setMo(b.id); }}
              aria-label={b.nguoi ? `${ten(b.nguoi)} hái được ${b.so} hạt` : b.moDuoc ? `Hái ${BAO[b.mau].ten} của ${ten(b.tu)}` : `${BAO[b.mau].ten}, để dành người khác`}>
              {b.nguoi ? <span className="nguoi-hai"><MatNguoi ai={ai(b.nguoi).mat} /><small>{b.so}</small></span> : <BaoLiXi mau={b.mau} />}
            </button>
          );
        })}
      </div>
      <footer className="hl-chan"><Nut onClick={() => setNhin("gui")}>Lì xì cho cả nhà</Nut></footer>
      {vua && (
        <div className="phu-kin mo-bao-ra" role="dialog" aria-modal="true" aria-label="Mở bao lì xì">
          <div className="ruot"><div className="thiep"><MatNguoi ai={ai(vua.tu).mat} /><p>{vua.loi}</p><strong><SoHat so={vua.so ?? 0} /></strong><small>{ten(vua.tu)} lì xì</small></div><BaoLiXi mau={vua.mau} /></div>
          <Nut autoFocus onClick={() => setMo(null)}>Cảm ơn {ten(vua.tu)}</Nut>
        </div>
      )}
    </ManHinh>
  );
}

const LOI_CHUC = ["Mau ăn chóng lớn nghe con", "Năm mới bớt thức khuya", "Sống lâu trăm tuổi", "Tiền vô như nước"];
const DS: MauBao[] = ["lon", "hen", "luong", "loc"];

export function GuiLiXi() {
  const { x, toi, gui, dangGui, setNhin } = usePhong();
  const khac = x.nguoi.filter((n) => !n.roi && n.id !== toi.id);
  const cuon = useRef<HTMLDivElement>(null);
  const [mau, setMau] = useState(0);
  const [nhan, setNhan] = useState<string[]>(() => khac.filter((n) => !n.may).map((n) => n.id));
  const [so, setSo] = useState(20);
  const [hen, setHen] = useState(false);
  const [loi, setLoi] = useState(LOI_CHUC[0]);
  const chon = nhan.filter((id) => khac.some((n) => n.id === id)), tong = chon.length * so, thieu = tong > toi.hat;
  const toiBao = (i: number) => cuon.current?.scrollTo({ left: i * (cuon.current.scrollWidth - cuon.current.clientWidth) / (DS.length - 1), behavior: "smooth" });
  return (
    <ManHinh ten="Gửi lì xì" className="gui">
      <header className="hl-dau"><Lui onClick={() => setNhin("hai")} /><div><h1>Gửi lì xì</h1></div><span className="tui"><SoHat so={toi.hat} /></span></header>
      <div className="gui-bao" ref={cuon} onScroll={(e) => { const t = e.currentTarget; setMau(Math.round((t.scrollLeft / Math.max(1, t.scrollWidth - t.clientWidth)) * (DS.length - 1))); }}>
        {DS.map((m, i) => <button key={m} type="button" aria-label={`Chọn ${BAO[m].ten}`} aria-pressed={i === mau} onClick={() => toiBao(i)}><BaoLiXi mau={m} /></button>)}
      </div>
      <div className="gui-duoi">
        <div className="gui-nhan" role="group" aria-label="Lì xì cho ai" style={{ "--n": Math.max(4, khac.length) } as CSSProperties}>
          {khac.map((n) => <button key={n.id} type="button" aria-pressed={chon.includes(n.id)} onClick={() => setNhan((d) => (d.includes(n.id) ? d.filter((y) => y !== n.id) : [...d, n.id]))}><MatNguoi ai={n.mat} /><span>{n.ten}</span></button>)}
          {!khac.length && <p>Chờ cả nhà vào chiếu rồi hãy phát lì xì nhé.</p>}
        </div>
        <div className="gui-so" role="radiogroup" aria-label="Số hạt mỗi bao">{[20, 50, 68, 100].map((n) => <button key={n} type="button" role="radio" aria-checked={n === so} onClick={() => setSo(n)}><SoHat so={n} /></button>)}</div>
        <div className="chon-tro chia" role="radiogroup" aria-label="Cách chia">
          <button type="button" role="radio" aria-checked={!hen} onClick={() => setHen(false)}>Bao nào cũng {so}</button>
          <button type="button" role="radio" aria-checked={hen} onClick={() => setHen(true)}>Hên xui</button>
        </div>
        <label className="o-nhap"><span>Lời chúc</span><input id="loi-chuc" value={loi} maxLength={48} autoComplete="off" onChange={(e) => setLoi(e.target.value)} /></label>
        <div className="gui-loi">{LOI_CHUC.filter((l) => l !== loi).map((l) => <button key={l} type="button" onClick={() => setLoi(l)}>{l}</button>)}</div>
        <Nut disabled={!chon.length || thieu || dangGui} onClick={async () => { if (await gui({ t: "lx-gui", mau: DS[mau], cho: chon, so, loi, henXui: hen })) setNhin("hai"); }}>{!chon.length ? "Chọn người nhận" : thieu ? `Thiếu ${tong - toi.hat} hạt` : `Gửi ${chon.length} bao, ${tong} hạt`}</Nut>
      </div>
    </ManHinh>
  );
}
