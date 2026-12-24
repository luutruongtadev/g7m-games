"use client";
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from "react";
import { BaoLiXi, HatDua, LaBai } from "@/art/do";
import { MatNguoi, type Mat } from "@/art/nguoi";
import type { NguoiXem, XemPhong } from "@/game/phong";
import { dap, keu } from "@/client/am-thanh";
import { docDauDot } from "@/client/li-xi";
import { useConLai, usePhong, usePhongNeu } from "@/client/phong-ctx";
import { rungMay } from "@/client/rung";
import { useUpBai } from "@/client/up-bai";
import { LopCam, NutCam } from "./cam-xuc";
import { Menu } from "./menu";

/** Khung của mọi màn. Lời nhắc và bảng chọn nằm bên trong để quay ngang theo bàn tiến lên. */
export function ManHinh({ ten, className = "", children }: { ten: string; className?: string; children: ReactNode }) {
  const p = usePhongNeu(), { lop, khung } = useUpBai(p);
  return (
    <section {...khung} className={`man ${className} ${lop} ${p?.tv && p.x.ban && p.nhin === "ban" && !p.x.dong ? "tc" : ""}`} aria-label={ten}>
      {children}
      {p && p.nhin === "ban" && !p.x.dong && <LopCam />}
      {p?.bang}
      <div className="nhac" role="status" aria-live="polite">{p?.matMang ? <span className="mat-mang">Mất mạng, đang nối lại…</span> : p?.nhac && <span key={p.nhac}>{p.nhac}</span>}</div>
    </section>
  );
}

export function Nut({ kieu = "chinh", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kieu?: "chinh" | "phu" }) {
  return <button type="button" className={`nut nut-${kieu} ${className}`} {...p} />;
}
export function Lui({ onClick, nhan = "Quay lại" }: { onClick: () => void; nhan?: string }) {
  return (
    <button type="button" className="lui" onClick={onClick} aria-label={nhan}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.500L7.500 12L15 19.500" fill="none" stroke="currentColor" strokeWidth="3.400" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  );
}
export function SoHat({ so, dau }: { so: number; dau?: boolean }) {
  return <span className="so-hat"><HatDua />{dau && so > 0 && <u>+</u>}{so < 0 && <u>−</u>}{Math.abs(so)}</span>;
}

/** Bảng trượt lên từ dưới, bấm ra ngoài thì đóng. */
export function BangTrong({ ten, dong, children }: { ten: string; dong: () => void; children: ReactNode }) {
  return (
    <div className="bang-nen" onClick={(e) => { if (e.target === e.currentTarget) dong(); }}>
      <div className="bang" role="dialog" aria-modal="true" aria-label={ten} onKeyDown={(e) => { if (e.key === "Escape") dong(); }}>
        <header><h2>{ten}</h2><button type="button" className="dong" autoFocus onClick={dong} aria-label="Đóng"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19" stroke="currentColor" strokeWidth="3.400" strokeLinecap="round" /></svg></button></header>
        {children}
      </div>
    </div>
  );
}
/** Bảng mở từ trong chiếu. */
export function Bang({ ten, children }: { ten: string; children: ReactNode }) {
  const { setBang } = usePhong();
  return <BangTrong ten={ten} dong={() => setBang(null)}>{children}</BangTrong>;
}

export function NutMenu() {
  const { x, setBang } = usePhong();
  return (
    <button type="button" className="lui" aria-label={x.ban ? "Luật chơi và tuỳ chọn" : "Tuỳ chọn"} onClick={() => setBang(<Menu />)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6H20M4 12H20M4 18H14" stroke="currentColor" strokeWidth="3.400" strokeLinecap="round" /></svg>
    </button>
  );
}

/** Bài đã lật của người khác, ghi gọn bằng số và màu. */
export function BaiNho({ tay, heo }: { tay: string[]; heo?: boolean }) {
  return <span className="con-lai">{tay.map((l) => <i key={l} className={"rh".includes(l.slice(-1)) ? "do" : ""}>{heo && l[0] === "2" ? "heo" : l.slice(0, -1)}</i>)}</span>;
}

/** Cả nhà phải bấm sẵn sàng mới chia ván sau: những người đang cầm máy, và ai trong đó chưa bấm. */
export function choSan(x: XemPhong) {
  const ds = x.nguoi.filter((n) => !n.roi && !n.may && !n.vang), chua = ds.filter((n) => !x.sanSang.includes(n.id));
  return { ds, chua, chiCho: ds.length > 1 && chua.length === 1 && chua[0].id === x.toi };
}
/** Cuối ván: ai cũng bấm sẵn sàng thì chia ván mới, chủ chiếu có thêm nút đổi trò. Chơi một mình với máy thì bấm là chia. */
export function VanMoi({ chu }: { chu: string }) {
  const { x, toi, laChu, gui, dangGui } = usePhong(), { ds, chua, chiCho } = choSan(x), roi = x.sanSang.includes(toi.id);
  useEffect(() => { if (chiCho) navigator.vibrate?.([60, 60, 60]); }, [chiCho]);
  const nut = <Nut className={chiCho ? "cho-ban" : ""} disabled={dangGui || roi} onClick={() => gui({ t: "van-moi" })}>{ds.length < 2 ? chu : !roi ? "Sẵn sàng" : chua.length === 1 ? `Chờ ${chua[0].ten}` : chua.length ? `Chờ ${chua.length} người` : "Chia bài…"}</Nut>;
  return (
    <div className="van-moi">
      {ds.length > 1 && <p className="san-sang" role="status" aria-label={chua.length ? `Chưa sẵn sàng: ${chua.map((n) => n.ten).join(", ")}` : "Cả nhà sẵn sàng"}>
        {ds.map((n) => <span key={n.id} data-ghe={n.id} className={chua.includes(n) ? "" : "da-san"}><MatNguoi ai={n.mat} /><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" /><path d="M5.500 10.500L8.700 13.700L14.500 7" /></svg></span>)}
      </p>}
      {laChu ? <div className="hai-nut"><Nut kieu="phu" disabled={dangGui} onClick={() => gui({ t: "ve-phong" })}>Đổi trò</Nut>{nut}</div> : nut}
    </div>
  );
}

/** Số đợt lì xì trong chiếu mà máy này chưa hái. */
export const lxCho = (x: XemPhong) => x.liXi.filter((l) => !docDauDot(l.ma)).length;

/** Thanh trên của mọi bàn chơi: bảng chọn, mặt mình (bấm để thả cảm xúc) với túi hạt, và bao lì xì luôn nằm trong tầm tay. */
export function Thanh({ tro, giu = 0 }: { tro: string; /** Hạt đang đặt trên chiếu, chưa trừ ở máy chủ. */ giu?: number }) {
  const { x, toi, setNhin, cucBo, tv } = usePhong();
  const cho = lxCho(x);
  return (
    <header className="thanh">
      <NutMenu />
      <div className="thanh-ten"><h1>{tro}</h1><span>{cucBo ? "Chơi với máy" : tv ? "Đang chiếu TV" : `Chiếu ${x.ma}`}</span></div>
      <div className="tui tui-toi"><NutCam /><span role="img" aria-label={`Túi còn ${toi.hat - giu} hạt`}><SoHat so={toi.hat - giu} /></span></div>
      {!cucBo && <button type="button" className="mo-bao" onClick={() => setNhin("hai")} aria-label={cho ? `Lì xì, ${cho} đợt chờ bạn hái` : "Lì xì"}><BaoLiXi mau="hen" />{cho > 0 && <em>{cho}</em>}</button>}
    </header>
  );
}

/** Giờ của một lượt: hạn chót (theo giờ máy chủ) và cả lượt dài mấy giây. */
export type Gio = { han: number; tong: number };
/** Giờ của người khác: viền chạy quanh mặt họ, vơi dần theo chiều kim đồng hồ. Giờ của mình thì dùng DongHo. */
function VongGio({ han, tong }: Gio) {
  const con = useConLai(han);
  return <i className={`vong-gio ${con <= 6 ? "gap" : ""}`} style={{ "--p": Math.min(100, (con / tong) * 100).toFixed(1) } as CSSProperties} aria-hidden="true" />;
}
export function MatGio({ mat, gio, ghe }: { mat: Mat; gio?: Gio | null | false; /** Đây là chỗ ngồi của người này: cảm xúc của họ bay lên từ đây. */ ghe?: string }) {
  return <span className="mat-gio" data-ghe={ghe}><MatNguoi ai={mat} />{gio && <VongGio {...gio} />}</span>;
}

/** Vừa tới lượt mình thì dải chữ chạy ngang màn hình 2 giây. Không chặn tay: đang hiện vẫn bấm bài được. */
export function DenLuot() {
  const { tv } = usePhong(), [hien, setHien] = useState(true), o = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!tv) navigator.vibrate?.([70, 50, 70]); const t = setTimeout(() => setHien(false), 2_000); return () => clearTimeout(t); }, [tv]);
  // Mắt đang nhìn lên TV nên phải gọi cho mạnh: máy rung, màn hình lắc, gõ cộc cộc. Chưa đánh thì mười giây gọi lại một lần.
  useEffect(() => {
    if (!tv) return;
    const man = o.current?.closest(".man"), goi = () => {
      // Đang rút, đang nặn, đang kéo bài thì đừng lắc tay người ta.
      if (man?.querySelector(".rb, .keo")) return;
      rungMay(); man?.classList.remove("rung"); void (man as HTMLElement | null)?.offsetWidth; man?.classList.add("rung");
      keu((c, r, t) => { dap(c, r, t, 0.7); dap(c, r, t + 0.15, 0.7); dap(c, r, t + 0.3, 1); });
    };
    goi(); const t = setInterval(goi, 10_000); return () => { clearInterval(t); man?.classList.remove("rung"); };
  }, [tv]);
  return <div ref={o} className="den-luot-o">{hien && <div className="den-luot" role="status"><b>Đến lượt bạn</b></div>}</div>;
}

/** `gio`: đang tới lượt người này. */
export function Ghe({ n, phu, gio, la = 0, onClick, nhan }: { n: NguoiXem; phu?: ReactNode; gio?: Gio | null | false; la?: number; onClick?: () => void; nhan?: string }) {
  const trong = (
    <>
      <span className="ghe-mat" data-ghe={n.id}><MatNguoi ai={n.mat} />{gio && <VongGio {...gio} />}{la > 0 && <span className="so-la-con">{Array.from({ length: Math.min(la, 3) }, (_, i) => <LaBai key={i} up />)}</span>}</span>
      <b>{n.ten}</b>
      {phu && <span className="ghe-phu">{phu}</span>}
    </>
  );
  const lop = `ghe ${n.vang ? "ghe-vang" : ""}`;
  return onClick ? <button type="button" className={`${lop} ghe-bam`} onClick={onClick} aria-label={nhan}>{trong}</button> : <div className={lop}>{trong}</div>;
}

/** Giờ của chính mình, chỉ hiện khi tới lượt mình. */
export function DongHo({ han, tong }: Gio) {
  const con = useConLai(han);
  return <span className={`dong-ho ${con <= 6 ? "gap" : ""}`} role="timer" aria-label={`Còn ${Math.ceil(con)} giây`}><i style={{ width: `${Math.min(100, (con / tong) * 100)}%` }} /><em>{Math.ceil(con)}<span> giây</span></em></span>;
}

const MAU_PHINH: Record<number, [string, string]> = { 5: ["#17855F", "#0B5D45"], 10: ["#1D5FD1", "#154AA6"], 20: ["#D81E5B", "#A81046"], 50: ["#5B2A6E", "#431C54"] };
export function Phinh({ so, className }: { so: number; className?: string }) {
  const [a, b] = MAU_PHINH[so >= 50 ? 50 : so >= 20 ? 20 : so >= 10 ? 10 : 5];
  return (
    <svg viewBox="0 0 60 60" className={`phinh ${className ?? ""}`} aria-hidden="true">
      <circle cx="30" cy="33" r="27" fill="#2A1030" opacity=".3" /><circle cx="30" cy="30" r="27" fill={a} />
      <g stroke="#fff" strokeWidth="7">{[0, 60, 120].map((g) => <path key={g} d="M30 3V10M30 50V57" transform={`rotate(${g} 30 30)`} />)}</g>
      <circle cx="30" cy="30" r="19.500" fill="#fff" /><circle cx="30" cy="30" r="19.500" fill="none" stroke={b} strokeWidth="1.500" />
      <text x="30" y="38.500" textAnchor="middle" fontSize={so > 99 ? 19 : 24} fontWeight="900" fill={b} className="so-la">{so}</text>
    </svg>
  );
}
