"use client";
import { useId, type ReactNode } from "react";

/* Người nhà: tám gương mặt để chọn, khung 100×100. */

export type Mat = "ong" | "ba" | "bo" | "me" | "chi" | "anh" | "ti" | "na";

const INK = "#2A1030";
type NetMat = { nen: string; da: string; bong: string; ao: string; aoBong: string; sau?: ReactNode; truoc: ReactNode; mat?: ReactNode; mieng?: ReactNode; ma?: string };

const matThuong = <g fill={INK}><circle cx="40" cy="52" r="3" /><circle cx="60" cy="52" r="3" /></g>;
const matCuoi = <path d="M35.500 53C37.500 49.500 42 49.500 44 53M56 53C58 49.500 62.500 49.500 64.500 53" stroke={INK} strokeWidth="2.800" fill="none" strokeLinecap="round" />;
const cuoiHa = <g><path d="M41 63H59C59 71 54 74.500 50 74.500C46 74.500 41 71 41 63Z" fill="#7A1020" /><path d="M42 63H58V66H42Z" fill="#fff" /><path d="M45 72.500C48 70 52 70 55 72.500C53.500 74 51.500 74.500 50 74.500C48.500 74.500 46.500 74 45 72.500Z" fill="#FF7F8E" /></g>;
const cuoiMim = <path d="M42 65C46 70 54 70 58 65" stroke={INK} strokeWidth="2.800" fill="none" strokeLinecap="round" />;

const NGUOI: Record<Mat, NetMat> = {
  ong: {
    nen: "#8FD0C4", da: "#F2BE8E", bong: "#DD9F6B", ao: "#5B2A6E", aoBong: "#431C54",
    sau: <path d="M22 54C18 40 24 30 32 28H68C76 30 82 40 78 54L74 62H26Z" fill="#F4F1EC" />,
    mat: <g>{matCuoi}<g fill="none" stroke={INK} strokeWidth="2.200"><circle cx="40" cy="52" r="8.500" /><circle cx="60" cy="52" r="8.500" /><path d="M48.500 51C49.500 50 50.500 50 51.500 51" /></g></g>,
    mieng: <g><path d="M36 80C38 96 46 102 50 102C54 102 62 96 64 80Z" fill="#F4F1EC" /><path d="M50 63C44 60 35 62 32 70C40 73 47 71 50 67C53 71 60 73 68 70C65 62 56 60 50 63Z" fill="#fff" /><path d="M46 73C48 75 52 75 54 73" stroke={INK} strokeWidth="2.400" fill="none" strokeLinecap="round" /></g>,
    truoc: <g><path d="M30 41C34 37 40 37 45 40M55 40C60 37 66 37 70 41" stroke="#F4F1EC" strokeWidth="4.500" fill="none" strokeLinecap="round" /><path d="M42 24C47 22 54 22 58 24" stroke="#FFDDB8" strokeWidth="3" fill="none" strokeLinecap="round" /></g>,
  },
  ba: {
    nen: "#F9B9C9", da: "#F4C495", bong: "#E0A673", ao: "#7B3FA0", aoBong: "#5E2C7E",
    sau: <g><circle cx="50" cy="13" r="12" fill="#D9D5E0" /><path d="M58 4C64 9 64 18 57 24C61 17 61 10 58 4Z" fill="#B7B1C2" /><path d="M20 56C14 30 30 16 50 16C70 16 86 30 80 56Z" fill="#D9D5E0" /></g>,
    mat: matCuoi, mieng: cuoiHa, ma: "#F2837B",
    truoc: <g><path d="M24 48C24 30 36 22 50 22C64 22 76 30 76 48C70 40 62 33 50 32C38 33 30 40 24 48Z" fill="#EDEAF2" /><path d="M50 22C64 22 76 30 76 48C70 40 62 33 50 32Z" fill="#C9C4D3" /><circle cx="23.500" cy="62" r="3.200" fill="#17855F" /><circle cx="76.500" cy="62" r="3.200" fill="#17855F" /></g>,
  },
  bo: {
    nen: "#FFC61A", da: "#E5A66E", bong: "#CC8850", ao: "#1D5FD1", aoBong: "#154AA6",
    sau: <path d="M24 50C20 26 34 16 52 16C70 16 80 28 76 50Z" fill="#241626" />,
    mat: matThuong,
    mieng: <g><path d="M38 64C42 59 48 60 50 62C52 60 58 59 62 64C57 66 53 65.500 50 64.500C47 65.500 43 66 38 64Z" fill="#241626" /><path d="M43 69C47 73 53 73 57 69" stroke={INK} strokeWidth="2.600" fill="none" strokeLinecap="round" /></g>,
    truoc: <g><path d="M24 46C22 26 36 14 56 17C70 19 79 30 76 46C72 40 70 36 68 32C56 36 42 34 34 30C30 35 27 40 24 46Z" fill="#241626" /><path d="M36 24C42 20 50 19 56 21" stroke="#5A4560" strokeWidth="3" fill="none" strokeLinecap="round" /><path d="M34 44C37 42 42 42 45 44M55 44C58 42 63 42 66 44" stroke="#241626" strokeWidth="3.400" fill="none" strokeLinecap="round" /></g>,
  },
  me: {
    nen: "#FF8A4C", da: "#F2BE8E", bong: "#DD9F6B", ao: "#D81E5B", aoBong: "#AE1246",
    sau: <g fill="#4A2020"><circle cx="50" cy="22" r="16" /><circle cx="32" cy="26" r="14" /><circle cx="68" cy="26" r="14" /><circle cx="21" cy="41" r="13" /><circle cx="79" cy="41" r="13" /><circle cx="19" cy="58" r="12" /><circle cx="81" cy="58" r="12" /><circle cx="25" cy="71" r="9" /><circle cx="75" cy="71" r="9" /></g>,
    mat: <g>{matThuong}<path d="M35 49L32 46.500M65 49L68 46.500" stroke={INK} strokeWidth="2.200" strokeLinecap="round" /></g>,
    mieng: <g><path d="M41 64C45 61.500 48 62 50 63C52 62 55 61.500 59 64C56 70 53 71.500 50 71.500C47 71.500 44 70 41 64Z" fill="#D6202A" /><path d="M42 64.500C47 66 53 66 58 64.500" stroke="#7A1020" strokeWidth="1.500" fill="none" /></g>, ma: "#F2837B",
    truoc: <g><g fill="#4A2020"><circle cx="37" cy="32" r="9" /><circle cx="50" cy="29" r="9.500" /><circle cx="63" cy="32" r="9" /></g><path d="M29 21C31 18 34 17 37 17M46 12C49 10.500 53 10.500 56 12M66 18C69 18 71 20 72.500 22" stroke="#7D4040" strokeWidth="3" fill="none" strokeLinecap="round" /><path d="M35 43.500C38 41 42 41 44.500 42.500M55.500 42.500C58 41 62 41 65 43.500" stroke="#4A2020" strokeWidth="2.200" fill="none" strokeLinecap="round" /></g>,
  },
  chi: {
    nen: "#A7D65C", da: "#F6CDA0", bong: "#E4AF7D", ao: "#fff", aoBong: "#D8D5E2",
    sau: <path d="M50 14C74 14 82 32 81 54C80 74 84 88 86 100H14C16 88 20 74 19 54C18 32 26 14 50 14Z" fill="#33203A" />,
    mat: <g>{matThuong}<path d="M35 49.500L32 47.500M65 49.500L68 47.500" stroke={INK} strokeWidth="2.200" strokeLinecap="round" /></g>, mieng: cuoiMim, ma: "#F79A8B",
    truoc: <g><path d="M50 21C36 21 26 32 24 54C32 48 45 40 50 21Z" fill="#33203A" /><path d="M50 21C64 21 74 32 76 54C68 48 55 40 50 21Z" fill="#33203A" /><path d="M28 28C32 21 40 18 46 17.500" stroke="#6B4A74" strokeWidth="3" fill="none" strokeLinecap="round" /><circle cx="25" cy="70" r="5" fill="none" stroke="#FFC61A" strokeWidth="2.800" /><circle cx="75" cy="70" r="5" fill="none" stroke="#FFC61A" strokeWidth="2.800" /></g>,
  },
  anh: {
    nen: "#6FB1F2", da: "#E9B07A", bong: "#D1925B", ao: "#2A1030", aoBong: "#17061C",
    sau: <path d="M26 54C24 40 26 32 32 28H68C74 32 76 40 74 54Z" fill="#241626" />,
    mat: <g><path d="M31 47H48V52C48 58 45 60 39.500 60C34 60 31 57 31 52Z" fill={INK} /><path d="M52 47H69V52C69 57 66 60 60.500 60C55 60 52 58 52 52Z" fill={INK} /><path d="M47 48.500H53" stroke={INK} strokeWidth="3" /><path d="M35 51L39 49.500M56 51L60 49.500" stroke="#8C7A93" strokeWidth="2" strokeLinecap="round" /></g>,
    mieng: <path d="M43 67C48 71 55 70 59 65" stroke={INK} strokeWidth="2.800" fill="none" strokeLinecap="round" />,
    truoc: <g><path d="M25 38C24 20 36 11 50 11C64 11 76 20 75 38Z" fill="#D6202A" /><path d="M50 11C64 11 76 20 75 38H60C61 26 57 17 50 11Z" fill="#A81420" /><path d="M21 37C34 32 66 32 86 40C88 44 85 46 82 45C64 40 38 40 24 43C20 43 19 39 21 37Z" fill="#D6202A" /><circle cx="46" cy="25" r="6.500" fill="#FFC61A" /></g>,
  },
  ti: {
    nen: "#FFDB5C", da: "#F2BE8E", bong: "#DD9F6B", ao: "#17855F", aoBong: "#0B5D45",
    sau: <path d="M24 48C20 26 34 15 50 15C66 15 80 26 76 48Z" fill="#241626" />,
    mat: <g fill={INK}><circle cx="39.500" cy="53" r="3.600" /><circle cx="60.500" cy="53" r="3.600" /><circle cx="38.500" cy="51.800" r="1.100" fill="#fff" /><circle cx="59.500" cy="51.800" r="1.100" fill="#fff" /></g>,
    mieng: <g><path d="M40 63H60C60 72 55 76 50 76C45 76 40 72 40 63Z" fill="#7A1020" /><path d="M41 63H47.500V67.500H41.800ZM52.500 63H59L58.300 67.500H52.500Z" fill="#fff" /></g>, ma: "#F2837B",
    truoc: <g><path d="M23 47C20 24 34 14 50 14C66 14 80 24 77 47L70 40L64 42L58 39L50 42L42 39L36 42L30 40Z" fill="#241626" /><path d="M46 15C46 8 52 4 57 6C54 8 54 12 55 15Z" fill="#241626" /><path d="M33 25C38 21 44 20 48 20" stroke="#5A4560" strokeWidth="3" fill="none" strokeLinecap="round" /></g>,
  },
  na: {
    nen: "#C9A4E8", da: "#F6CDA0", bong: "#E4AF7D", ao: "#FFC61A", aoBong: "#F29A0E",
    sau: <g><circle cx="17" cy="30" r="13" fill="#4A2C2A" /><circle cx="83" cy="30" r="13" fill="#4A2C2A" /><path d="M23 50C19 28 32 16 50 16C68 16 81 28 77 50Z" fill="#4A2C2A" /><g fill="#D6202A"><path d="M27 27L18 20V34ZM27 27L36 20V34ZM73 27L64 20V34ZM73 27L82 20V34Z" /></g></g>,
    mat: <g fill={INK}><circle cx="39.500" cy="53" r="3.600" /><circle cx="60.500" cy="53" r="3.600" /><circle cx="38.500" cy="51.800" r="1.100" fill="#fff" /><circle cx="59.500" cy="51.800" r="1.100" fill="#fff" /></g>,
    mieng: cuoiMim, ma: "#F58E9A",
    truoc: <path d="M24 46C24 28 36 21 50 21C64 21 76 28 76 46C72 41 68 40 64 40H36C32 40 28 41 24 46Z" fill="#4A2C2A" />,
  },
};

export function MatNguoi({ ai, className, tron = true }: { ai: Mat; className?: string; tron?: boolean }) {
  const id = useId();
  const n = NGUOI[ai];
  const mat = "M50 20C67 20 77 32 76 50C75 70 64 82 50 82C36 82 25 70 24 50C23 32 33 20 50 20Z";
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <clipPath id={`${id}v`}>{tron ? <circle cx="50" cy="50" r="50" /> : <rect width="100" height="100" />}</clipPath>
      <clipPath id={`${id}m`}><path d={mat} /></clipPath>
      <g clipPath={`url(#${id}v)`}>
        {tron && <rect width="100" height="100" fill={n.nen} />}
        {n.sau}
        <path d="M10 104C12 88 30 84 40 82H60C70 84 88 88 90 104Z" fill={n.ao} />
        <path d="M60 82C70 84 88 88 90 104H64C68 96 66 88 60 82Z" fill={n.aoBong} />
        <path d="M41 74H59V84C57 91 43 91 41 84Z" fill={n.bong} />
        <circle cx="24" cy="54" r="6.500" fill={n.da} /><circle cx="76" cy="54" r="6.500" fill={n.bong} />
        <path d={mat} fill={n.da} />
        <path d="M66 18C74 40 70 70 48 84H82V18Z" fill={n.bong} clipPath={`url(#${id}m)`} />
        {n.ma && <g fill={n.ma} opacity=".75"><ellipse cx="32.500" cy="62" rx="5" ry="3.600" /><ellipse cx="67.500" cy="62" rx="5" ry="3.600" /></g>}
        <path d="M50 54C48.500 57 48 59 50.500 59.500" stroke={n.bong} strokeWidth="2.600" fill="none" strokeLinecap="round" />
        {n.mat}{n.mieng}{n.truoc}
      </g>
    </svg>
  );
}

/* Dép để ngoài mép chiếu: mỗi người vào phòng là thêm một đôi. */
export type KieuDep = "lao" | "toong" | "ngang" | "guoc";

export function Dep({ kieu, mau, className }: { kieu: KieuDep; mau: string; className?: string }) {
  const sole = "M15 4C23 4 27 11 26 22C25 30 23 34 24 42C25 52 21 58 15 58C9 58 6 52 7 43C8 34 4 29 4 20C4 10 8 4 15 4Z";
  const chiec = (
    <g>
      <path d={sole} transform="translate(2 3)" fill="#2A1030" opacity=".28" />
      {kieu === "lao" && <><path d={sole} fill="#FFF6E0" /><path d={sole} transform="translate(2.200 4.200) scale(.86)" fill={mau} /><path d="M15 12C13 20 8 23 5.500 28M15 12C18 19 22 22 25.500 27" stroke="#fff" strokeWidth="4.600" fill="none" strokeLinecap="round" /><circle cx="15" cy="12" r="2.600" fill="#2A1030" /></>}
      {kieu === "toong" && <><path d={sole} fill={mau} /><path d="M3 15C7 9 24 9 27 15V33C22 37 9 37 5 33Z" fill="#FFF3D6" /><g fill="#D9B978">{[14, 20, 26].map((y, r) => [8, 13, 18, 23].map((x) => <circle key={`${x}${y}`} cx={x - (r % 2) * 1.500} cy={y + 1} r="1.700" />))}</g><path d="M8 40C8 48 9 53 15 54C21 53 22 48 22 40" fill="none" stroke="#D9B978" strokeWidth="1.600" /></>}
      {kieu === "ngang" && <><path d={sole} fill="#33203A" /><path d={sole} transform="translate(2.200 4.200) scale(.86)" fill="#5A4560" /><path d="M2 14C8 9 23 9 28 14V29C22 25 9 25 2 29Z" fill={mau} /><path d="M2 20C9 16 22 16 28 20" stroke="#fff" strokeWidth="2.600" fill="none" /></>}
      {kieu === "guoc" && <><path d={sole} fill="#C98A4B" /><path d="M12 38C12 46 11 50 14 56M18 38C19 46 18 50 17 56M10 8C9 12 8 14 8 17" stroke="#9C6330" strokeWidth="1.600" fill="none" strokeLinecap="round" /><path d="M3 17C9 13 22 13 27 17V29C22 26 9 26 4 29Z" fill={mau} /></>}
    </g>
  );
  return (
    <svg viewBox="-2 0 66 66" className={className} aria-hidden="true">
      {chiec}<g transform="matrix(-1 0 0 1 62 1.500)">{chiec}</g>
    </svg>
  );
}
