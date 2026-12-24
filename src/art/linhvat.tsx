"use client";
import { useId } from "react";

/* Sáu con trên bàn bầu cua. Khung vẽ 120×120, ánh sáng từ góc trái trên. */

const INK = "#2A1030";

export type LinhVat = "nai" | "bau" | "ga" | "ca" | "cua" | "tom";
export const TEN_LINH_VAT: Record<LinhVat, string> = {
  nai: "Nai", bau: "Bầu", ga: "Gà", ca: "Cá", cua: "Cua", tom: "Tôm",
};
export const BAN_BAU_CUA: LinhVat[] = ["nai", "bau", "ga", "ca", "cua", "tom"];

function Nai() {
  const horn = (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M49 40C40 34 30 28 28 10M31 24C24 23 18 19 16 12M39 32C38 24 41 17 44 12" stroke="#7A3E1D" strokeWidth="6.5" />
      <path d="M47 37C39 32 31 26 29.500 12" stroke="#A65E30" strokeWidth="2.200" />
    </g>
  );
  const ear = (
    <g>
      <path d="M42 50C32 40 18 40 10 46C16 58 30 62 43 58Z" fill="#C9702F" />
      <path d="M39 52C31 46 23 46 17 48.500C22 55 31 57 40 55.500Z" fill="#FFC9B0" />
    </g>
  );
  return (
    <g>
      <path d="M36 120C36 98 44 88 60 88C76 88 84 98 84 120Z" fill="#C9702F" />
      <path d="M60 88C76 88 84 98 84 120H66C70 108 68 96 60 88Z" fill="#A9551F" />
      <path d="M52 120C52 106 55 100 60 100C65 100 68 106 68 120Z" fill="#FFE9CF" />
      {horn}
      <g transform="matrix(-1 0 0 1 120 0)">{horn}</g>
      {ear}
      <g transform="matrix(-1 0 0 1 120 0)">{ear}</g>
      <path d="M60 34C76 34 85 44 83 59C81 70 75 76 73 86C71 95 66 99 60 99C54 99 49 95 47 86C45 76 39 70 37 59C35 44 44 34 60 34Z" fill="#DE8640" />
      <path d="M60 34C76 34 85 44 83 59C81 70 75 76 73 86C71 95 66 99 60 99C68 84 72 60 60 34Z" fill="#C9702F" />
      <path d="M60 70C67 70 71 77 70.500 85C70 94 66 99 60 99C54 99 50 94 49.500 85C49 77 53 70 60 70Z" fill="#FFE9CF" />
      <path d="M53.500 82C53.500 78.500 56 77 60 77C64 77 66.500 78.500 66.500 82C66.500 86 63 88 60 88C57 88 53.500 86 53.500 82Z" fill={INK} />
      <ellipse cx="57.500" cy="80.500" rx="2" ry="1.300" fill="#fff" opacity=".7" />
      <path d="M60 88V92M54.500 92.500C57 94.500 63 94.500 65.500 92.500" stroke={INK} strokeWidth="1.800" fill="none" strokeLinecap="round" />
      <ellipse cx="46.500" cy="62" rx="4.200" ry="5.200" fill={INK} /><ellipse cx="73.500" cy="62" rx="4.200" ry="5.200" fill={INK} />
      <circle cx="45" cy="60" r="1.500" fill="#fff" /><circle cx="72" cy="60" r="1.500" fill="#fff" />
      <g fill="#FFE9CF"><circle cx="60" cy="43" r="2.800" /><circle cx="53" cy="48.500" r="2.200" /><circle cx="67" cy="48.500" r="2.200" /><circle cx="60" cy="53.500" r="2" /></g>
    </g>
  );
}

function Bau({ id }: { id: string }) {
  const body = "M60 25C73 25 79 34 78 44C77 52 72 54 74 58C89 62 98 73 98 86C98 103 82 113 60 113C38 113 22 103 22 86C22 73 31 62 46 58C48 54 43 52 42 44C41 34 47 25 60 25Z";
  return (
    <g>
      <path d="M61 27C58 17 62 11 71 7" stroke="#0B5D45" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M62 17C50 4 33 4 23 12C31 25 47 29 62 17Z" fill="#17855F" />
      <path d="M62 17C48 13 35 12 25 12.500" stroke="#0B5D45" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M70 14C84 10 92 18 88 25C85 30 78 27 81 22" stroke="#17855F" strokeWidth="3" fill="none" strokeLinecap="round" />
      <clipPath id={id}><path d={body} /></clipPath>
      <path d={body} fill="#B9D94A" />
      <g clipPath={`url(#${id})`}>
        <path d="M68 20C84 50 76 58 88 72C98 92 84 108 58 116H110V20Z" fill="#8DB92B" />
        <path d="M50 30C46 38 47 45 51 51" stroke="#E6F5A0" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M33 78C29 88 33 96 40 101" stroke="#E6F5A0" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M36 53H84V62H36Z" fill="#D6202A" /><path d="M66 53H84V62H66Z" fill="#A81420" />
      </g>
      <path d="M60 59C50 60 45 68 47 76C54 75 59 69 60 60C61 69 66 75 73 76C75 68 70 60 60 59Z" fill="#D6202A" />
      <circle cx="60" cy="60" r="5" fill="#FFC61A" />
    </g>
  );
}

function Ga() {
  return (
    <g>
      <g fill="none" strokeLinecap="round" strokeWidth="9">
        <path d="M78 74C98 70 108 56 106 40" stroke="#0B5D45" />
        <path d="M76 68C92 60 98 46 93 30" stroke="#1D5FD1" />
        <path d="M74 64C84 54 86 40 79 25" stroke="#FFC61A" />
        <path d="M80 80C98 80 110 72 112 60" stroke="#17855F" />
      </g>
      <path d="M48 98V110M48 110L39 113M48 110L48 115M48 110L56 113M64 98V110M64 110L55 113M64 110V115M64 110L72 113" stroke="#F08A00" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M34 28C46 24 54 32 54 44C56 56 70 60 84 60C90 78 80 101 57 102C36 103 22 88 24 66C25 52 28 40 26 36C26 32 29 29 34 28Z" fill="#E8532A" />
      <path d="M84 60C90 78 80 101 57 102C47 102 39 99 33 93C58 96 74 82 76 60Z" fill="#B93215" />
      <path d="M26 36C26 32 29 29 34 28C46 24 54 32 54 44C55 51 59 55 66 58C54 66 36 70 24 66C25 52 28 40 26 36Z" fill="#FFC61A" />
      <path d="M54 44C55 51 59 55 66 58C62 60.500 57 63 51 65C49 57 48 50 48 42Z" fill="#F29A0E" />
      <path d="M30 60L34 68L39 60L44 68.500L49 59L55 65" stroke="#F29A0E" strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M46 78C56 70 72 72 76 80C70 92 54 94 46 78Z" fill="#7A1C10" />
      <path d="M52 79C60 76 68 77 73 81M55 85C61 84 66 84 70 86" stroke="#E8532A" strokeWidth="2.400" fill="none" strokeLinecap="round" />
      <path d="M28 30C22 25 24 17 30 18C31 11 39 11 40 17C46 13 52 19 48 26C44 31 34 32 28 30Z" fill="#D6202A" />
      <path d="M27 42C22 44 21 53 26 55C31 55 32 46 30 42Z" fill="#D6202A" />
      <path d="M27 34L12 39L27 43Z" fill="#F08A00" /><path d="M12 39L27 43V39Z" fill="#C96A00" />
      <circle cx="35" cy="36" r="4.800" fill="#fff" /><circle cx="34" cy="36" r="2.800" fill={INK} />
    </g>
  );
}

function Ca({ id }: { id: string }) {
  const body = "M8 64C16 42 38 30 62 34C78 37 88 48 98 58C90 72 76 88 54 90C32 92 14 82 8 64Z";
  const scales = [];
  for (let c = 0; c < 6; c++) for (let r = 0; r < 7; r++)
    scales.push(<path key={`${c}-${r}`} d={`M${46 + c * 10} ${32 + r * 10 + (c % 2) * 5}a6.500 6.500 0 0 1 0 10`} />);
  return (
    <g>
      <path d="M88 58C96 44 104 34 116 30C110 44 110 50 104 60C112 70 112 80 118 94C104 90 94 78 88 66Z" fill="#FFC61A" />
      <path d="M88 62C98 62 108 72 118 94C104 90 94 78 88 66Z" fill="#F29A0E" />
      <path d="M40 38C44 20 62 14 78 20C72 26 74 34 78 42Z" fill="#FFC61A" />
      <path d="M46 34C50 26 56 22 62 20M58 34C61 28 66 24 71 22" stroke="#F29A0E" strokeWidth="2.600" strokeLinecap="round" fill="none" />
      <path d="M46 86C44 98 52 106 62 108C60 100 64 94 68 86Z" fill="#F29A0E" />
      <clipPath id={id}><path d={body} /></clipPath>
      <path d={body} fill="#F0432A" />
      <g clipPath={`url(#${id})`}>
        <path d="M8 66C30 84 70 80 100 54V96H4Z" fill="#FFE3C2" />
        <path d="M40 78C64 78 82 68 100 54V70C80 84 60 90 40 88Z" fill="#FFC48F" />
        <g fill="none" stroke="#B3240F" strokeWidth="2.200" strokeLinecap="round">{scales}</g>
        <path d="M4 40H34C42 54 42 76 32 92H4Z" fill="#F0432A" />
        <path d="M4 68C14 74 26 76 38 75C36 84 34 88 32 92H4Z" fill="#FFE3C2" />
      </g>
      <path d="M35 42C42 54 42 74 34 86" stroke="#B3240F" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M46 66C58 64 64 74 58 82C50 82 44 76 46 66Z" fill="#FFC61A" />
      <circle cx="23" cy="56" r="7" fill="#fff" /><circle cx="22" cy="56" r="4" fill={INK} /><circle cx="20.500" cy="54.500" r="1.300" fill="#fff" />
      <path d="M9 67C13 70 17 70 20 69" stroke={INK} strokeWidth="2.200" fill="none" strokeLinecap="round" />
      <path d="M10 71C6 75 6 80 9 83" stroke="#B3240F" strokeWidth="2.600" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Cua({ id }: { id: string }) {
  const half = (
    <g>
      <g fill="none" stroke="#C22A12" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M34 74L16 70L8 80" /><path d="M34 82L17 84L11 96" /><path d="M38 90L24 97L22 109" />
      </g>
      <path d="M34 62C24 60 18 54 18 44" stroke="#E8432A" strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M19 48C6 44 2 30 10 18C12 26 16 30 20 31C20 24 24 17 32 14C38 28 34 44 19 48Z" fill="#F0532E" />
      <path d="M32 14C38 28 34 44 19 48C26 40 30 28 32 14Z" fill="#C22A12" />
      <path d="M50 52V38" stroke="#C22A12" strokeWidth="5" strokeLinecap="round" />
      <circle cx="50" cy="35" r="6.500" fill="#fff" /><circle cx="51" cy="35" r="3.600" fill={INK} />
    </g>
  );
  const shell = "M60 48C82 48 98 60 97 74C96 91 80 101 60 101C40 101 24 91 23 74C22 60 38 48 60 48Z";
  return (
    <g>
      {half}<g transform="matrix(-1 0 0 1 120 0)">{half}</g>
      <clipPath id={id}><path d={shell} /></clipPath>
      <path d={shell} fill="#F0532E" />
      <g clipPath={`url(#${id})`}>
        <path d="M20 80C40 96 84 96 102 66V106H20Z" fill="#C22A12" />
        <path d="M34 62C40 55 50 53 58 53" stroke="#FF9C73" strokeWidth="5" strokeLinecap="round" fill="none" />
      </g>
      <g fill="#FFC61A"><circle cx="44" cy="70" r="4" /><circle cx="76" cy="70" r="4" /><circle cx="60" cy="64" r="3" /></g>
      <path d="M48 82C54 89 66 89 72 82" stroke={INK} strokeWidth="3.200" strokeLinecap="round" fill="none" />
    </g>
  );
}

function Tom() {
  const seg = [
    { x: 40, y: 38, r: 19, a: -20 }, { x: 57, y: 36, r: 18.500, a: 8 }, { x: 72, y: 43, r: 17, a: 34 },
    { x: 82, y: 56, r: 15, a: 66 }, { x: 85, y: 70, r: 13, a: 96 }, { x: 81, y: 83, r: 11, a: 124 }, { x: 72, y: 92, r: 9, a: 150 },
  ];
  return (
    <g>
      <g fill="none" stroke="#C22A12" strokeWidth="3" strokeLinecap="round">
        <path d="M20 34C4 26 4 10 18 6" /><path d="M22 30C12 18 20 6 36 8" />
      </g>
      <g fill="none" stroke="#E8532A" strokeWidth="4.200" strokeLinecap="round">
        <path d="M38 52C36 62 30 66 24 68" /><path d="M48 54C48 66 42 72 36 75" /><path d="M58 54C60 66 54 75 48 80" /><path d="M67 58C69 68 64 76 58 82" />
      </g>
      <path d="M70 90C58 84 46 88 40 98C52 98 60 98 68 97Z" fill="#D6202A" />
      <path d="M70 94C58 96 50 106 52 115C62 112 70 104 74 96Z" fill="#F0532E" />
      {[...seg].reverse().map((s, i) => (
        <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.a})`}>
          <ellipse rx={s.r * 0.72} ry={s.r} fill={i % 2 ? "#FF7A4D" : "#F0532E"} />
          <path d={`M${-s.r * 0.1} ${-s.r * 0.82}A${s.r * 0.72} ${s.r} 0 0 1 ${-s.r * 0.1} ${s.r * 0.82}`} transform={`translate(${s.r * 0.12} 0)`} fill="none" stroke="#C22A12" strokeWidth="2.400" strokeLinecap="round" />
        </g>
      ))}
      <path d="M46 20C30 16 14 24 6 40C14 52 32 58 48 54C52 44 52 30 46 20Z" fill="#FF7A4D" />
      <path d="M6 40C14 52 32 58 48 54C50 50 51 45 51 40C36 48 20 46 6 40Z" fill="#D9421F" />
      <path d="M40 19L4 24L30 29Z" fill="#D6202A" />
      <circle cx="27" cy="34" r="5.600" fill="#fff" /><circle cx="26" cy="34" r="3.300" fill={INK} />
    </g>
  );
}

export function HinhLinhVat({ con, className }: { con: LinhVat; className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      {con === "nai" && <Nai />}
      {con === "bau" && <Bau id={id} />}
      {con === "ga" && <Ga />}
      {con === "ca" && <Ca id={id} />}
      {con === "cua" && <Cua id={id} />}
      {con === "tom" && <Tom />}
    </svg>
  );
}

/** Tô con gà úp trên dĩa, nhìn ngang. `mo` nhấc tô lên để lộ ba hột. */
export function ToUp({ mo, xoc, hot, className }: { mo: boolean; xoc?: boolean; hot: LinhVat[]; className?: string }) {
  const id = useId();
  const bowl = "M22 118C24 66 52 34 72 28H128C148 34 176 66 178 118Z";
  return (
    <svg viewBox="0 0 200 160" className={`${className ?? ""} ${xoc ? "dang-xoc" : ""}`} role="img" aria-label={mo ? `Ba hột ra ${hot.map((h) => TEN_LINH_VAT[h]).join(", ")}` : "Tô đang úp"}>
      <ellipse cx="100" cy="142" rx="88" ry="12" fill="#2A1030" opacity=".22" />
      <path d="M4 118H196C190 134 166 144 100 144C34 144 10 134 4 118Z" fill="#E9F0F5" />
      <path d="M120 144C172 142 191 133 196 118H150C146 130 138 140 120 144Z" fill="#C6D3DE" />
      <ellipse cx="100" cy="118" rx="96" ry="13" fill="#fff" />
      <ellipse cx="100" cy="118" rx="84" ry="10" fill="none" stroke="#1D5FD1" strokeWidth="2.500" />
      <g className="hot">
        {hot.map((h, i) => (
          <g key={i} transform={`translate(${[36, 80, 122][i]} ${[70, 78, 68][i]}) rotate(${[-7, 4, 9][i]} 22 22)`}>
            <rect x="0" y="5" width="44" height="44" rx="9" fill="#C9B9A0" />
            <rect width="44" height="44" rx="9" fill="#FFFDF6" />
            <svg x="4" y="4" width="36" height="36" viewBox="0 0 120 120"><HinhTrong con={h} /></svg>
          </g>
        ))}
      </g>
      <g className={mo ? "to to-mo" : "to"}>
        <clipPath id={id}><path d={bowl} /></clipPath>
        <path d="M74 30L77 17H123L126 30Z" fill="#D5DFE8" /><path d="M108 17H123L126 30H110Z" fill="#B4C2CF" />
        <path d={bowl} fill="#fff" />
        <g clipPath={`url(#${id})`}>
          <path d="M136 26C158 60 160 92 154 120H182V26Z" fill="#D5DFE8" />
          <path d="M20 106H180M20 112H180" stroke="#1D5FD1" strokeWidth="2.500" />
          <path d="M44 34H156" stroke="#1D5FD1" strokeWidth="2.500" />
          <svg x="66" y="38" width="66" height="66" viewBox="0 0 120 120"><Ga /></svg>
          <path d="M34 98C42 86 48 82 60 80M40 90C36 84 36 80 38 74M48 85C46 78 48 74 52 70" stroke="#17855F" strokeWidth="4" fill="none" strokeLinecap="round" />
          <g fill="#D81E5B"><circle cx="146" cy="82" r="8" /><circle cx="156" cy="92" r="6" /><circle cx="140" cy="94" r="6" /></g>
          <circle cx="147" cy="88" r="4" fill="#FFC61A" />
        </g>
      </g>
    </svg>
  );
}

function HinhTrong({ con }: { con: LinhVat }) {
  const id = useId();
  return con === "nai" ? <Nai /> : con === "bau" ? <Bau id={id} /> : con === "ga" ? <Ga /> : con === "ca" ? <Ca id={id} /> : con === "cua" ? <Cua id={id} /> : <Tom />;
}
