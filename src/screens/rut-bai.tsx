"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { layBan } from "@/art/bai-cong";
import { LaBai } from "@/art/do";
import { cach, coGiay, hetCoGiay, keu, xoet } from "@/client/am-thanh";
import { anhLung, anhMat, rongAnh } from "@/client/anh-la";
import { diem } from "@/game/xi-dach";
import { DongHo } from "@/ui/bits";
import { NutTieng } from "@/ui/nut-tieng";
import { Nan } from "./nan";

const cho = (ms: number) => new Promise((r) => setTimeout(r, ms));
type P = {
  /** Bài đang úp: giấu điểm, còn đang nặn thì che hết. */ up: boolean;
  /** Bài đang cầm, chưa kể lá đang nặn. */ tay: string[]; nan: string | null; tuoi: number; phai: boolean;
  /** Hạn rút của ván và hạn nặn của lá này. */ hanRut: number; tongRut: number; hanNan: number; /** Máy chủ đã tự mở giùm vì hết giờ. */ hetGio: boolean;
  rut: () => Promise<boolean>; nanRoi: () => void; xong: () => void; thoi: () => void;
};

/** Rút một lá: kéo lá trên cùng của bộ bài về phía mình, rồi luồn nó xuống dưới một lá đang cầm mà nặn. */
export function RutBai(p: P) {
  const { tay, nan, phai, tuoi, thoi, up } = p;
  // nam: bộ bài đang chờ. bay: lá vừa bị kéo ra, đang về tay. toi: về tới nơi, máy chủ nhận rồi.
  const [buoc, setBuoc] = useState<"nam" | "bay" | "toi">("nam");
  const o = useRef<HTMLDivElement>(null), noc = useRef<HTMLDivElement>(null), tren = useRef<HTMLDivElement>(null);
  const keo = useRef<{ x: number; y: number; sx: number; sy: number; luc: number; toc: number; rung: boolean } | null>(null);
  useEffect(() => hetCoGiay, []);
  // Dựng sẵn hình lưng bài với lá che trong lúc còn ngắm bộ bài, tới lúc nặn là có liền.
  const che = tay[tay.length - 1];
  useEffect(() => { if (!o.current || !layBan()) return; const r = rongAnh(o.current.clientWidth); anhLung(r).catch(() => {}); anhMat(che, true, r).catch(() => {}); }, [che]);
  const dat = (kieu: string) => { if (tren.current) tren.current.style.transform = kieu; };
  const layLa = async () => {
    if (buoc !== "nam") return;
    setBuoc("bay"); keo.current = null; navigator.vibrate?.(18); hetCoGiay(); keu((c, r, t) => { xoet(c, r, t); cach(c, r, t + 0.33, 0.6); });
    const a = noc.current!.getBoundingClientRect(), b = o.current!.getBoundingClientRect();
    dat(`perspective(900px) translate(${b.x + b.width / 2 - a.x - a.width / 2}px, ${b.y + b.height / 2 - a.y - a.height / 2}px) rotateX(0deg) rotate(0deg) scale(${b.width / a.width})`);
    const [duoc] = await Promise.all([p.rut(), cho(360)]);
    if (duoc) setBuoc("toi"); else { dat(""); setBuoc("nam"); }
  };
  const xuong = (e: PointerEvent) => { if (buoc !== "nam") return; e.currentTarget.setPointerCapture(e.pointerId); keo.current = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, luc: e.timeStamp, toc: 0, rung: false }; e.currentTarget.classList.add("dang-keo"); };
  const di = (e: PointerEvent) => {
    const k = keo.current; if (!k) return;
    const x = e.clientX - k.x, y = e.clientY - k.y, dt = e.timeStamp - k.luc;
    if (dt > 0) { k.toc = 0.6 * k.toc + 0.4 * ((e.clientY - k.sy) / dt); coGiay((Math.hypot(e.clientX - k.sx, e.clientY - k.sy) / dt) * 1000 / noc.current!.clientWidth * 0.7); k.sx = e.clientX; k.sy = e.clientY; k.luc = e.timeStamp; }
    if (y > 30 && !k.rung) { k.rung = true; navigator.vibrate?.(8); }
    // Kéo ra khỏi bộ bài thì mép gần mình chúi xuống, xéo theo tay.
    dat(`perspective(900px) translate(${x * 0.9}px, ${y < 0 ? y * 0.12 : y}px) rotateX(${(-Math.min(Math.max(y, 0), 160) * 0.13).toFixed(1)}deg) rotate(${(x * 0.05).toFixed(2)}deg) scale(1)`);
  };
  const tha = (e: PointerEvent) => {
    const k = keo.current; e.currentTarget.classList.remove("dang-keo"); hetCoGiay(); if (!k) return; keo.current = null;
    if (e.type === "pointerup" && (e.clientY - k.y > 85 || (k.toc > 0.5 && e.clientY - k.y > 25))) void layLa(); else dat("");
  };
  const dangNan = nan && buoc !== "bay";
  return (
    <div className={`rb ${dangNan ? "rb-nan" : `rb-rut rb-${buoc}`}`} role="dialog" aria-label={dangNan ? "Nặn bài" : "Rút bài"}>
      {dangNan ? <Nan key={nan} tay={tay} moi={nan} hanNan={p.hanNan} hetGio={p.hetGio} nanRoi={p.nanRoi} xong={p.xong} /> : <>
        <div className="rb-noc" ref={noc}>
          {[4, 3, 2, 1].map((i) => <span key={i} style={{ transform: `translateY(${i * 2.5}px)` }}><LaBai up /></span>)}
          <div className="rb-tren" ref={tren} onPointerDown={xuong} onPointerMove={di} onPointerUp={tha} onPointerCancel={tha}><LaBai up /></div>
        </div>
        <div className="rb-nhac"><svg viewBox="0 0 40 44" aria-hidden="true"><path d="M8 6L20 18L32 6M8 26L20 38L32 26" /></svg><b>Kéo lá bài về phía bạn</b></div>
        <div className="rb-chan">
          <p>{up ? "Bài đang úp, bấm đúp để mở" : phai ? `Mới ${diem(tay)} điểm, chưa đủ ${tuoi} nên phải rút` : `Đang có ${diem(tay)} điểm`}</p>
          <DongHo han={p.hanRut} tong={p.tongRut} />
          <div><button type="button" className="chu-nut" onClick={() => void layLa()}>Bấm để rút</button>{(!phai || up) && <button type="button" className="chu-nut" onClick={thoi}>Thôi, không rút</button>}</div>
        </div>
        <div className="rb-o" ref={o} />
      </>}
      {up && dangNan && <div className="rb-up"><LaBai up /><p>Bấm đúp để mở bài</p></div>}
      <NutTieng />
    </div>
  );
}
