"use client";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { BongMai, HatDua, LaBai, la } from "@/art/do";
import { MatNguoi, type Mat } from "@/art/nguoi";
import { dan, keu, phao, trong } from "@/client/am-thanh";

export type BoDacBiet = "xi-dach" | "xi-bang" | "ngu-linh";
const CHU: Record<BoDacBiet, [string, string]> = { "xi-dach": ["Xì", "dách!"], "xi-bang": ["Xì", "bàng!"], "ngu-linh": ["Ngũ", "linh!"] };
export const NHIP = { chinh: 3_900, phu: 2_700 };

const SO_PHAO = 9;
/** Viên thứ `i` đếm từ trên xuống nổ lúc nào, tính từ lúc bắt đầu. Hình với tiếng cùng lấy ở đây. */
const gioNo = (i: number, phai: boolean) => 0.62 + (SO_PHAO - 1 - i) * 0.21 + (phai ? 0.1 : 0);
/** Tràng pháo treo từ mép trên, nổ từ dưới lên, nổ tới đâu hết pháo tới đó. */
function TrangPhao({ ben }: { ben: "trai" | "phai" }) {
  return (
    <svg viewBox="0 0 60 440" className={`trang-phao ${ben}`} aria-hidden="true">
      <path d="M30 0V424" stroke="#8a3d0e" strokeWidth="2.5" />
      {Array.from({ length: SO_PHAO }, (_, i) => {
        const y = 22 + i * 46, tre = { "--no": `${gioNo(i, ben === "phai")}s` } as CSSProperties;
        return (
          <g key={i} style={tre}>
            <g className="phao">
              {[-1, 1].map((h) => <g key={h} transform={`translate(30 ${y}) rotate(${h * -34})`}><rect x="-7" y="2" width="14" height="38" rx="2.5" fill="#D6202A" /><rect x="-7" y="7" width="14" height="4" fill="#FFC61A" /><rect x="-7" y="31" width="14" height="4" fill="#FFC61A" /><rect x="2" y="2" width="5" height="38" rx="2" fill="#7E0A14" opacity=".35" /></g>)}
            </g>
            <g transform={`translate(30 ${y + 22})`}><path className="phao-no" d="M0-40L7-15L28-29L15-8L41 0L15 8L28 29L7 15L0 40L-7 15L-28 29L-15 8L-41 0L-15-8L-28-29L-7-15Z" fill="#fff3b0" /><path className="phao-no" d="M0-22L5-7L20 0L5 7L0 22L-5 7L-20 0L-5-7Z" fill="#fff" /></g>
          </g>
        );
      })}
    </svg>
  );
}

/** Xác pháo, hoa mai, hạt dưa rơi. Số cố định nên không cần ngẫu nhiên lúc dựng hình. */
const ROI = Array.from({ length: 46 }, (_, i) => ({
  loai: i % 7 === 3 ? "mai" : i % 7 === 5 ? "hat" : "xac", mau: ["#D6202A", "#F0444E", "#FFC61A", "#FF9DB1"][i % 4],
  kieu: { left: `${((i * 61.8 + 7) % 100).toFixed(1)}%`, "--rong": `${i % 7 === 3 ? 20 + (i % 3) * 7 : i % 7 === 5 ? 17 : 7 + (i % 4) * 2}px`, "--lech": `${((i * 29) % 40) - 20}cqw`, "--xoay": `${300 + ((i * 97) % 500)}deg`, animationDelay: `${(0.5 + ((i * i * 5 + i * 3) % 23) * 0.085).toFixed(2)}s`, animationDuration: `${(1.7 + (i % 6) * 0.22).toFixed(2)}s` } as CSSProperties,
}));

/** Mình vừa có bộ đặc biệt: cả màn hình nổ pháo. Chạm một cái là tắt. `tre`: chờ hai lá chia xong nằm xuống đã. */
export function AnMung({ bo, tay, tre, phu, tat }: { bo: BoDacBiet; tay: string[]; tre: boolean; phu: ReactNode; tat: () => void }) {
  const [tren, duoi] = CHU[bo], [luc] = useState(() => performance.now()); let k = 0;
  // Trống lân đánh từ lúc chớp sáng, pháo nổ tới đâu kêu tới đó.
  useEffect(() => keu((c, r, t) => {
    const dau = t + (tre ? 0.75 : 0); trong(c, r, dau + 0.4, "XTT.TTT.TcTcT.X"); dan(c, r, dau + 0.42, 2);
    phao(c, r, Array.from({ length: SO_PHAO * 2 }, (_, i) => dau + gioNo(i >> 1, i % 2 > 0) + Math.random() * 0.03), 0.8);
  }), [tre]);
  const chu = (s: string) => <span>{[...s].map((c) => <b key={k} style={{ "--i": k++ } as CSSProperties}>{c}</b>)}</span>;
  return (
    <div className={`am am-${bo}`} style={{ "--tre": tre ? ".75s" : "0s" } as CSSProperties} onPointerDown={() => { if (performance.now() - luc > 1_300) tat(); }} role="status" aria-label={`${tren} ${duoi}`}>
      <i className="am-tia" /><i className="am-song" /><i className="am-song hai" />
      <TrangPhao ben="trai" /><TrangPhao ben="phai" />
      <div className="am-roi" aria-hidden="true">{ROI.map((r, i) => <span key={i} style={r.kieu}>{r.loai === "mai" ? <BongMai /> : r.loai === "hat" ? <HatDua /> : <u style={{ background: r.mau }} />}</span>)}</div>
      <div className="am-giua">
        <div className="am-bai">{tay.map((l, i) => <span key={l} style={{ "--i": i, "--g": i - (tay.length - 1) / 2 } as CSSProperties}><LaBai la={la(l)} /></span>)}</div>
        <h2 aria-hidden="true">{chu(tren)}{chu(duoi)}</h2>
        <p>{phu}</p>
      </div>
      <i className="am-chop" />
    </div>
  );
}

/** Người khác có bộ đặc biệt: nổ ở phần trên, chừa bài của mình ra. */
export function MungNguoi({ ds, tre }: { ds: { id: string; ten: string; mat: Mat; bo: BoDacBiet }[]; tre: boolean }) {
  useEffect(() => keu((c, r, t) => { const dau = t + (tre ? 0.75 : 0) + 0.3; trong(c, r, dau, "T.TcX", 0.15, 0.45); phao(c, r, [0.1, 0.27, 0.4, 0.62, 0.75, 0.98, 1.1, 1.3].map((x) => dau + x), 0.35); }), [tre]);
  return (
    <div className="am-nho" style={{ "--tre": tre ? ".75s" : "0s" } as CSSProperties} role="status">
      <i className="am-tia" />
      {ds.slice(0, 3).map((n) => <p key={n.id}><MatNguoi ai={n.mat} /><span>{n.ten}<b>{CHU[n.bo].join(" ")}</b></span></p>)}
      <div className="am-roi" aria-hidden="true">{ROI.slice(0, 24).map((r, i) => <span key={i} style={r.kieu}>{r.loai === "mai" ? <BongMai /> : r.loai === "hat" ? <HatDua /> : <u style={{ background: r.mau }} />}</span>)}</div>
    </div>
  );
}
