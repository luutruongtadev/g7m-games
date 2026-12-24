import { useId } from "react";
import type { HinhCam } from "@/game/kieu";
import { ChiecDep, MatCam, type KieuDep, type Mat } from "./nguoi";
import { NetVit } from "./vit";

export const TEN_CAM: Record<HinhCam, string> = { cuoi: "Cười", khoc: "Khóc", tuc: "Tức", tim: "Thương", ngu: "Ngủ gục", vit: "Quắc!", phao: "Đốt pháo", dep: "Ăn dép" };

/** Ngôi sao nhiều cánh: tiếng nổ, cú đập. */
const sao = (x: number, y: number, ngoai: number, trong: number, canh: number, xoay = 0) => `M${Array.from({ length: canh * 2 }, (_, i) => { const g = (Math.PI * i) / canh + xoay, r = i % 2 ? trong : ngoai; return `${(x + r * Math.sin(g)).toFixed(1)} ${(y - r * Math.cos(g)).toFixed(1)}`; }).join("L")}Z`;

function Phao() {
  return (
    <g>
      <path d="M50 -9C47 6 53 20 50 58" stroke="#A86A00" strokeWidth="3.600" fill="none" strokeLinecap="round" />
      {[0, 15, 30, 45].map((y) => [-1, 1].map((b) => (
        <g key={`${y}${b}`} transform={`translate(50 ${y}) rotate(${b * -34})`}>
          <rect x="-6" y="0" width="12" height="28" rx="3" fill="#D6202A" /><path d="M1.500 0H3C4.700 0 6 1.300 6 3V25C6 26.700 4.700 28 3 28H1.500Z" fill="#A81420" /><path d="M-6 6H6V10H-6ZM-6 19H6V23H-6Z" fill="#FFC61A" />
        </g>
      )))}
      <g className="cx-no"><path d={sao(50, 80, 33, 19, 11)} fill="#FF7A1F" /><path d={sao(50, 80, 23, 13, 9, .3)} fill="#FFE27A" /><circle cx="50" cy="80" r="9" fill="#fff" /></g>
      <g className="cx-no tre"><path d={sao(17, 62, 17, 9, 8)} fill="#FF7A1F" /><path d={sao(17, 62, 10, 5.500, 7, .3)} fill="#fff" /></g>
      <g className="cx-no tre hai"><path d={sao(85, 56, 19, 10, 8, .2)} fill="#FF7A1F" /><path d={sao(85, 56, 11, 6, 7)} fill="#fff" /></g>
      <g fill="#D6202A">{[[4, 84, 20], [97, 82, -30], [28, 100, 60], [76, 101, 15], [-4, 44, -40], [105, 34, 35]].map(([x, y, g], i) => <rect key={i} className={`cx-xac ${i % 2 ? "tre" : ""}`} x="-3.500" y="-2.500" width="7" height="5" transform={`translate(${x} ${y}) rotate(${g})`} />)}</g>
    </g>
  );
}

/** Một hình thả lên bàn: mặt của chính người đó đang tỏ thái độ, hoặc con vịt, dây pháo, chiếc dép của họ. Khung 128×128. */
export function HinhTha({ hinh, n, className = "" }: { hinh: HinhCam; n: { mat: Mat; dep: KieuDep; mau: string }; className?: string }) {
  const id = useId();
  if (hinh !== "vit" && hinh !== "phao" && hinh !== "dep") return <MatCam ai={n.mat} cam={hinh} className={`hinh-tha cx-${hinh} ${className}`} />;
  return (
    <svg viewBox="-14 -14 128 128" className={`hinh-tha cx-${hinh} ${className}`} aria-hidden="true">
      {/* Phần trên được thò ra khỏi khung, phần dưới cắt theo vòng tròn. */}
      <clipPath id={id}><path d="M-14 -14H114V50H100A50 50 0 0 1 0 50H-14Z" /></clipPath>
      <circle cx="50" cy="50" r="53" fill="#fff" /><circle cx="50" cy="50" r="50" fill={{ vit: "#6CC4EE", phao: "#2E9E74", dep: "#FFB3C7" }[hinh]} />
      {hinh === "vit" && <g clipPath={`url(#${id})`}><g className="cx-than" transform="translate(-13 -9) scale(.98)"><NetVit /></g></g>}
      {hinh === "phao" && <Phao />}
      {hinh === "dep" && <>
        <g className="cx-gio" stroke="#fff" strokeWidth="4.600" fill="none" strokeLinecap="round"><path d="M22 20C15 27 11 35 9 44" /><path d="M35 14C28 21 24 29 22 38" /></g>
        <g className="cx-dap"><path d={sao(24, 80, 32, 18, 10, .15)} fill="#fff" /><path d={sao(24, 80, 25, 14, 10, .15)} fill="#FFC61A" /></g>
        <g transform="translate(69 -22) rotate(33) scale(1.740)"><g className="cx-than"><ChiecDep kieu={n.dep} mau={n.mau} bong={false} /></g></g>
      </>}
    </svg>
  );
}
