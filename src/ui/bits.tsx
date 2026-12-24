"use client";
import { createContext, useContext, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from "react";
import { BaoLiXi, HatDua } from "@/art/do";
import { MatNguoi, type Mat } from "@/art/nguoi";
import { MA_CHIEU, NHA, TUI, type Man } from "@/data/mau";

const Di = createContext<(man: Man) => void>(() => {});
export const DiProvider = Di.Provider;
export const useDi = () => useContext(Di);

export function ManHinh({ ten, className = "", children }: { ten: string; className?: string; children: ReactNode }) {
  return <section className={`man ${className}`} aria-label={ten}>{children}</section>;
}

export function Nut({ kieu = "chinh", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kieu?: "chinh" | "phu" | "chu" }) {
  return <button type="button" className={`nut nut-${kieu} ${className}`} {...p} />;
}

export function Lui({ ve, nhan = "Quay lại" }: { ve: Man; nhan?: string }) {
  const di = useDi();
  return (
    <button type="button" className="lui" onClick={() => di(ve)} aria-label={nhan}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.500L7.500 12L15 19.500" fill="none" stroke="currentColor" strokeWidth="3.400" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  );
}

export function SoHat({ so, dau }: { so: number; dau?: boolean }) {
  return <span className="so-hat"><HatDua />{dau && so > 0 && <u>+</u>}{so < 0 && <u>−</u>}{Math.abs(so)}</span>;
}

/** Thanh trên của mọi bàn chơi: rời chiếu, túi hạt, và bao lì xì luôn nằm trong tầm tay. */
export function Thanh({ tro, tui = TUI }: { tro: string; tui?: number }) {
  const di = useDi();
  return (
    <header className="thanh">
      <Lui ve="phong" nhan="Về phòng chờ" />
      <div className="thanh-ten"><h1>{tro}</h1><span>Chiếu {MA_CHIEU}</span></div>
      <span className="tui" aria-label={`Túi còn ${tui} hạt`}><SoHat so={tui} /></span>
      <button type="button" className="mo-bao" onClick={() => di("li-xi")} aria-label="Lì xì"><BaoLiXi mau="hen" /></button>
    </header>
  );
}

export function Ghe({ ai, phu, dang, children, style }: { ai: Mat; phu?: ReactNode; dang?: boolean; children?: ReactNode; style?: CSSProperties }) {
  return (
    <div className={`ghe ${dang ? "ghe-dang" : ""}`} style={style}>
      <span className="ghe-mat"><MatNguoi ai={ai} />{children}</span>
      <b>{NHA[ai].ten}</b>
      {phu && <span className="ghe-phu">{phu}</span>}
    </div>
  );
}

const MAU_PHINH: Record<number, [string, string]> = { 5: ["#17855F", "#0B5D45"], 10: ["#1D5FD1", "#154AA6"], 20: ["#D81E5B", "#A81046"], 50: ["#5B2A6E", "#431C54"] };
export function Phinh({ so, className }: { so: number; className?: string }) {
  const bac = so >= 50 ? 50 : so >= 20 ? 20 : so >= 10 ? 10 : 5;
  const [a, b] = MAU_PHINH[bac];
  return (
    <svg viewBox="0 0 60 60" className={`phinh ${className ?? ""}`} aria-hidden="true">
      <circle cx="30" cy="33" r="27" fill="#2A1030" opacity=".3" /><circle cx="30" cy="30" r="27" fill={a} />
      <g stroke="#fff" strokeWidth="7">{[0, 60, 120].map((g) => <path key={g} d="M30 3V10M30 50V57" transform={`rotate(${g} 30 30)`} />)}</g>
      <circle cx="30" cy="30" r="19.500" fill="#fff" /><circle cx="30" cy="30" r="19.500" fill="none" stroke={b} strokeWidth="1.500" />
      <text x="30" y="38.500" textAnchor="middle" fontSize={so > 99 ? 19 : 24} fontWeight="900" fill={b} className="so-la">{so}</text>
    </svg>
  );
}
