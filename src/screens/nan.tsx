"use client";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { layBan } from "@/art/bai-cong";
import { BongMai, HatDua, LaBai, la } from "@/art/do";
import { LaNan } from "@/art/la-nan";
import { Vit } from "@/art/vit";
import { cach, coGiay, dan, dap, hetCoGiay, keu, kit, lat, tim, vit } from "@/client/am-thanh";
import { anhLung, anhMat, rongAnh } from "@/client/anh-la";
import { BUONG, MO, TayNan } from "@/client/tay-nan";
import { diem, GIAY, loai } from "@/game/xi-dach";
import { DongHo } from "@/ui/bits";

const HANG = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
/** Câu nhẩm trong bụng lúc nặn: trúng lá nào thì quắc. */
export function nham(tay: string[]): string {
  const quac = HANG.map((h) => diem([...tay, `${h}b`]) > 21), n = quac.filter(Boolean).length, d = `Đang có ${diem(tay)} điểm`, i = quac.indexOf(true);
  if (!n) return tay.length === 4 ? `${d}, lá nào cũng thành ngũ linh` : `${d}, lá nào cũng không quắc`;
  if (n === HANG.length) return `${d}, lá nào cũng quắc`;
  if (tay.length === 4) return `${d}, ${HANG[i - 1] === "A" ? "trúng át" : `${HANG[i - 1]} trở xuống`} là ngũ linh`;
  return `${d}, ${HANG[i] === "10" ? "trúng 10 hay tây" : `từ ${HANG[i]} trở lên`} là quắc`;
}
const GOI = { quac: "Quắc!", "ngu-linh": "Ngũ linh!", "xi-dach": "", "xi-bang": "", diem: "" };
/** Mai văng ra sau lá bài lúc được bài đẹp. Góc và quãng bay cố định cho đều tay. */
const HOA = Array.from({ length: 16 }, (_, i) => ({ "--goc": `${i * 22.5 + (i % 2) * 8}deg`, "--xa": `${[78, 98, 88][i % 3]}cqw`, "--to": `${[34, 22, 28][i % 3]}px`, animationDelay: `${0.14 + (i % 4) * 0.035}s` }) as CSSProperties);

type P = { /** Bài đang cầm, chưa kể lá đang nặn. */ tay: string[]; moi: string; hanNan: number; /** Máy chủ đã tự mở giùm vì hết giờ. */ hetGio: boolean; nanRoi: () => void; xong: () => void };
/** Lá mới nằm dưới, lá đang cầm nằm trên. Kéo lá trên ra phía nào cũng được, buông tay thì nó nằm yên đó. */
export function Nan({ tay, moi, hanNan, hetGio, nanRoi, xong }: P) {
  // cho: đang dựng hình. gl: lá bài cong thật. dom: máy không có WebGL thì trượt hai tấm hình.
  const [kieu, setKieu] = useState<"cho" | "gl" | "dom">("cho"), [san, setSan] = useState(false), [mo, setMo] = useState(false), [cham, setCham] = useState(false);
  const [n] = useState(() => new TayNan(matchMedia("(prefers-reduced-motion: reduce)").matches));
  const o = useRef<HTMLDivElement>(null), canh = useRef<HTMLDivElement>(null), che = useRef<HTMLDivElement>(null), duoi = useRef<HTMLDivElement>(null), toi = useRef<HTMLElement>(null), nut = useRef<HTMLButtonElement>(null), roi = useRef(false), moRef = useRef(() => {});
  const cu = tay[tay.length - 1], het = [...tay, moi], d = diem(het), l = loai(het), quac = l === "quac", bac = quac || l === "ngu-linh" || d < 18 ? 0 : d === 21 ? 2 : 1;
  const moRa = () => {
    if (roi.current) return; roi.current = true; n.mo(quac); hetCoGiay(); setMo(true); nanRoi(); navigator.vibrate?.(quac ? [0, 90, 70, 60, 130] : bac === 2 ? [0, 60, 40, 30, 40, 30, 40, 90] : 30);
    keu((c, r, t) => { lat(c, r, t); if (quac) { dap(c, r, t + 0.2); vit(c, r, t + 0.36); } else if (l !== "ngu-linh") dan(c, r, t + 0.24, bac); });
    setTimeout(xong, l === "ngu-linh" ? 700 : quac || bac === 2 ? 2_000 : 1_500);
  };
  useEffect(() => { moRef.current = moRa; if (hetGio && san) moRa(); });

  useEffect(() => {
    let con = true; const ban = layBan(), dom = () => { if (con) { con = false; setKieu("dom"); } }; if (!ban) return dom();
    const cho = setTimeout(dom, 1_200), rong = rongAnh(o.current!.clientWidth);
    Promise.all([anhLung(rong), anhMat(cu, true, rong), anhMat(moi, false, rong), anhMat(moi, true, rong)]).then(([a, b, c, e]) => { if (!con) return; clearTimeout(cho); ban.nap("lung", a); ban.nap("che", b); ban.nap("moi", c); ban.nap("moiSo", e); setKieu("gl"); }).catch(dom);
    return () => { con = false; clearTimeout(cho); ban.canvas.remove(); };
  }, [cu, moi]);

  useEffect(() => {
    if (kieu === "cho") return;
    const ban = kieu === "gl" ? layBan() : null, hop = o.current!, khung = hop.closest<HTMLElement>(".rb")!; let id = 0, truoc = performance.now(), trungBinh = 0.016, dem = 0, daSan = false, la = 1;
    let min = Math.min(devicePixelRatio || 1, 2.5);
    const doKhung = () => { const a = khung.getBoundingClientRect(), b = hop.getBoundingClientRect(); if (!b.width) return; la = b.width; min = Math.min(min, Math.sqrt(2.6e6 / (a.width * a.height))); ban?.khung({ w: a.width, h: a.height, tx: b.x + b.width / 2 - a.x, ty: b.y + b.height / 2 - a.y, la }, min); };
    const veDom = () => { const { x, y, z, xoay } = n.che, e = n.duoi; if (che.current) che.current.style.transform = `translate(${x * la}px, ${y * la}px) rotate(${xoay}rad) scale(${1 + z * 0.3})`; if (duoi.current) duoi.current.style.transform = `translate(${e.x * la}px, ${e.y * la}px) rotate(${e.xoay}rad) scale(${(1 + e.z * 0.3) * n.phong})`; };
    const ve = () => (ban && !ban.hong ? ban.ve(n) : veDom());
    doKhung(); ve(); if (ban) canh.current!.append(ban.canvas);
    const ro = new ResizeObserver(() => { doKhung(); ve(); }); ro.observe(khung);
    const vong = (luc: number) => {
      id = requestAnimationFrame(vong); const dt = Math.max(0, (luc - truoc) / 1000); truoc = luc; n.buoc(dt);
      if (n.vuaDat) keu((c, r, t) => cach(c, r, t, 0.7)); if (n.vuaTruot) keu(kit); if (n.vuaDap) { const manh = 0.3 + 0.7 * n.hoi; keu((c, r, t) => tim(c, r, t, manh)); }
      coGiay(n.toc); if (!daSan && n.giai === "nam") { daSan = true; setSan(true); }
      if (n.dangCam && n.lo > MO) moRef.current();
      if (toi.current) toi.current.style.opacity = (0.28 + 0.6 * n.hoi + 0.14 * n.dap).toFixed(3);
      nut.current?.classList.toggle("bi-che", n.che.y > 0.05);
      ve();
      // Máy yếu vẽ không kịp thì bớt nét, đừng để giật.
      trungBinh += (Math.min(dt, 0.1) - trungBinh) * 0.08; if (++dem > 30 && trungBinh > 0.028 && min > 1 && ban) { min = Math.max(1, min * 0.7); dem = 0; doKhung(); }
      if (ban?.hong) setKieu("dom");
    };
    id = requestAnimationFrame(vong); return () => { cancelAnimationFrame(id); ro.disconnect(); hetCoGiay(); };
  }, [kieu, n]);

  const nac = useRef(0);
  const choTay = (e: PointerEvent) => { const b = o.current!.getBoundingClientRect(); return [(e.clientX - b.x - b.width / 2) / b.width, (e.clientY - b.y - b.height / 2) / b.width] as const; };
  const xuong = (e: PointerEvent) => { if (!san || roi.current) return; e.currentTarget.setPointerCapture(e.pointerId); n.xuong(...choTay(e)); nac.current = Math.floor(n.lo * 12); setCham(true); };
  const di = (e: PointerEvent) => { if (!n.dangCam) return; n.toi(...choTay(e)); const k = Math.floor(n.lo * 12); if (k > nac.current) navigator.vibrate?.(5); nac.current = k; };
  const tha = () => { if (!n.dangCam) return; n.tha(); if (n.lo > BUONG) moRa(); };
  const rung = mo && quac ? "bi-rung" : "";
  return (
    <>
      <i className="nan-nen" /><i className="nan-toi" ref={toi} />
      {!mo && <div className="nan-lop"><div className="nan-chan"><DongHo han={hanNan} tong={GIAY.nan / 1000} /></div></div>}
      {mo && bac === 2 && <i className="nan-tia" />}
      {mo && (quac || bac === 2) && <i className={`nan-chop ${quac ? "do" : ""}`} />}
      {mo && quac && <div className="nan-lop"><Vit className="nan-vit" /></div>}
      <div className={`nan-canh ${rung}`} ref={canh} />
      <div className={`rb-o ${kieu === "gl" ? "co-gl" : ""} ${rung}`} ref={o}>
        <div className={`nan-duoi ${mo && quac ? "xam" : ""}`} ref={duoi}>{san || kieu === "gl" ? <LaNan la={la(moi)} ngua={mo} /> : <LaBai up />}</div>
        {kieu !== "cho" && <div className="nan-tren" ref={che} hidden={mo && kieu === "gl"}><LaNan la={la(cu)} ngua /></div>}
        <div className="nan-tay" onPointerDown={xuong} onPointerMove={di} onPointerUp={tha} onPointerCancel={tha} />
        {mo && bac > 0 && <div className="nan-hoa" aria-hidden="true">{HOA.slice(0, bac === 2 ? 16 : 8).map((s, i) => <span key={i} style={bac === 2 ? s : { ...s, "--goc": `${i * 45 + 14}deg` } as CSSProperties}>{i % 4 === 3 ? <HatDua /> : <BongMai mau={i % 3 ? "#FFC61A" : "#FF9DB1"} dam={i % 3 ? "#F29A0E" : "#D81E5B"} />}</span>)}</div>}
        <div className={`nan-chu ${cham && !mo ? "dang-nan" : ""}`} aria-live="polite">{mo ? <strong className={quac ? "quac" : bac === 2 ? "dep" : bac ? "" : "thuong"}>{GOI[l] || `${d} điểm${bac === 2 ? "!" : ""}`}</strong> : <><b>Nặn bài</b><p>{nham(tay)}</p></>}</div>
        {!mo && <button type="button" className="chu-nut nan-lat" ref={nut} disabled={!san} onClick={moRa}>Lật luôn</button>}
      </div>
    </>
  );
}
