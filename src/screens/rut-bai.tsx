"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { LaBai, la } from "@/art/do";
import { LaNan } from "@/art/la-nan";
import { diem, GIAY, loai } from "@/game/xi-dach";
import { DongHo } from "@/ui/bits";

const cho = (ms: number) => new Promise((r) => setTimeout(r, ms));
type P = {
  /** Bài đang cầm, chưa kể lá đang nặn. */ tay: string[]; nan: string | null; tuoi: number; phai: boolean;
  /** Hạn rút của ván và hạn nặn của lá này. */ hanRut: number; tongRut: number; hanNan: number; /** Máy chủ đã tự mở giùm vì hết giờ. */ hetGio: boolean;
  rut: () => Promise<boolean>; nanRoi: () => void; xong: () => void; thoi: () => void;
};

/** Rút một lá: kéo lá trên cùng của bộ bài về phía mình, rồi luồn nó xuống dưới một lá đang cầm mà nặn. */
export function RutBai(p: P) {
  const { tay, nan, phai, tuoi, thoi } = p;
  // nam: bộ bài đang chờ. bay: lá vừa bị kéo ra, đang về tay. toi: về tới nơi, máy chủ nhận rồi.
  const [buoc, setBuoc] = useState<"nam" | "bay" | "toi">("nam");
  const o = useRef<HTMLDivElement>(null), noc = useRef<HTMLDivElement>(null), tren = useRef<HTMLDivElement>(null);
  const keo = useRef<{ x: number; y: number; sau: number; luc: number; toc: number; rung: boolean } | null>(null);
  const dat = (kieu: string) => { if (tren.current) tren.current.style.transform = kieu; };
  const layLa = async () => {
    if (buoc !== "nam") return;
    setBuoc("bay"); keo.current = null; navigator.vibrate?.(18);
    const a = noc.current!.getBoundingClientRect(), b = o.current!.getBoundingClientRect();
    dat(`translate(${b.x + b.width / 2 - a.x - a.width / 2}px, ${b.y + b.height / 2 - a.y - a.height / 2}px) scale(${b.width / a.width})`);
    const [duoc] = await Promise.all([p.rut(), cho(360)]);
    if (duoc) setBuoc("toi"); else { dat(""); setBuoc("nam"); }
  };
  const xuong = (e: PointerEvent) => { if (buoc !== "nam") return; e.currentTarget.setPointerCapture(e.pointerId); keo.current = { x: e.clientX, y: e.clientY, sau: e.clientY, luc: e.timeStamp, toc: 0, rung: false }; e.currentTarget.classList.add("dang-keo"); };
  const di = (e: PointerEvent) => {
    const k = keo.current; if (!k) return;
    const x = e.clientX - k.x, y = e.clientY - k.y, dt = e.timeStamp - k.luc;
    if (dt > 0) { k.toc = 0.6 * k.toc + 0.4 * ((e.clientY - k.sau) / dt); k.sau = e.clientY; k.luc = e.timeStamp; }
    if (y > 30 && !k.rung) { k.rung = true; navigator.vibrate?.(8); }
    dat(`translate(${x * 0.9}px, ${y < 0 ? y * 0.12 : y}px) rotate(${(x * 0.04).toFixed(2)}deg)`);
  };
  const tha = (e: PointerEvent) => {
    const k = keo.current; e.currentTarget.classList.remove("dang-keo"); if (!k) return; keo.current = null;
    if (e.type === "pointerup" && (e.clientY - k.y > 85 || (k.toc > 0.5 && e.clientY - k.y > 25))) void layLa(); else dat("");
  };
  const dangNan = nan && buoc !== "bay";
  return (
    <div className={`rb ${dangNan ? "rb-nan" : `rb-rut rb-${buoc}`}`} role="dialog" aria-label={dangNan ? "Nặn bài" : "Rút bài"}>
      {!dangNan && <>
        <div className="rb-noc" ref={noc}>
          {[4, 3, 2, 1].map((i) => <span key={i} style={{ transform: `translateY(${i * 2.5}px)` }}><LaBai up /></span>)}
          <div className="rb-tren" ref={tren} onPointerDown={xuong} onPointerMove={di} onPointerUp={tha} onPointerCancel={tha}><LaBai up /></div>
        </div>
        <div className="rb-nhac"><svg viewBox="0 0 40 44" aria-hidden="true"><path d="M8 6L20 18L32 6M8 26L20 38L32 26" /></svg><b>Kéo lá bài về phía bạn</b></div>
        <div className="rb-chan">
          <p>{phai ? `Mới ${diem(tay)} điểm, chưa đủ ${tuoi} nên phải rút` : `Đang có ${diem(tay)} điểm`}</p>
          <DongHo han={p.hanRut} tong={p.tongRut} />
          <div><button type="button" className="chu-nut" onClick={() => void layLa()}>Bấm để rút</button>{!phai && <button type="button" className="chu-nut" onClick={thoi}>Thôi, không rút</button>}</div>
        </div>
      </>}
      <div className="rb-o" ref={o}>{dangNan && <Nan {...p} moi={nan} />}</div>
    </div>
  );
}

const GOI = { quac: "Quắc!", "ngu-linh": "Ngũ linh!", "xi-dach": "", "xi-bang": "", diem: "" };
/** Lá mới nằm dưới, lá đang cầm nằm trên. Kéo lá trên ra phía nào cũng được, buông tay thì nó nằm yên đó. */
function Nan({ tay, moi, hanNan, hetGio, nanRoi, xong }: P & { moi: string }) {
  const [san, setSan] = useState(false), [mo, setMo] = useState(false);
  const che = useRef<HTMLDivElement>(null), vt = useRef({ x: 0, y: 0 }), keo = useRef<{ x: number; y: number; x0: number; y0: number; nac: number } | null>(null), roi = useRef(false);
  useEffect(() => { const t = setTimeout(() => setSan(true), 420); return () => clearTimeout(t); }, []);
  const het = [...tay, moi], d = diem(het), kq = GOI[loai(het)];
  const dat = () => { if (che.current) che.current.style.transform = `translate(${vt.current.x}px, ${vt.current.y}px)`; };
  const moRa = () => {
    if (roi.current) return; roi.current = true; keo.current = null;
    const { x, y } = vt.current, xa = Math.hypot(x, y), [hx, hy] = xa < 8 ? [0, 1] : [x / xa, y / xa], bay = (che.current?.clientHeight ?? 400) * 2.1;
    che.current?.classList.remove("dang-keo"); vt.current = { x: hx * bay, y: hy * bay }; dat();
    if (che.current) che.current.style.opacity = "0";
    navigator.vibrate?.(d > 21 ? [70, 50, 110] : 30); setMo(true); nanRoi(); setTimeout(xong, loai(het) === "ngu-linh" ? 700 : 1_500);
  };
  useEffect(() => { if (hetGio && san) moRa(); });
  const lo = () => { const e = che.current!; return Math.max(Math.abs(vt.current.x) / e.clientWidth, Math.abs(vt.current.y) / e.clientHeight); };
  const xuong = (e: PointerEvent) => { if (!san || roi.current) return; e.currentTarget.setPointerCapture(e.pointerId); keo.current = { x: e.clientX, y: e.clientY, x0: vt.current.x, y0: vt.current.y, nac: 0 }; che.current?.classList.add("dang-keo"); };
  const di = (e: PointerEvent) => {
    const k = keo.current; if (!k) return;
    vt.current = { x: k.x0 + e.clientX - k.x, y: k.y0 + e.clientY - k.y }; dat();
    const n = Math.floor(lo() * 9); if (n > k.nac) navigator.vibrate?.(5); k.nac = n;
    if (lo() > 0.86) moRa();
  };
  const tha = () => { if (!keo.current) return; keo.current = null; che.current?.classList.remove("dang-keo"); if (lo() > 0.6) moRa(); };
  return (
    <>
      <div className="nan-duoi">{san ? <LaNan la={la(moi)} ngua={mo} /> : <LaBai up />}</div>
      <div className="nan-tren" ref={che}><LaBai la={la(tay[tay.length - 1])} /></div>
      <div className="nan-tay" onPointerDown={xuong} onPointerMove={di} onPointerUp={tha} onPointerCancel={tha} />
      <div className="nan-chu" aria-live="polite">{mo ? <strong className={d > 21 ? "quac" : ""}>{kq || `${d} điểm`}</strong> : <><b>Nặn bài</b><p>Đang có {diem(tay)} điểm. Kéo lá trên qua một bên, từ từ thôi</p></>}</div>
      {!mo && <div className="nan-chan"><DongHo han={hanNan} tong={GIAY.nan / 1000} /><button type="button" className="chu-nut" disabled={!san} onClick={moRa}>Lật luôn</button></div>}
    </>
  );
}
