"use client";
import { MatNguoi, type Mat } from "./nguoi";

/* Đồ vật trên chiếu: lá bài, bao lì xì, hạt dưa, bông mai, con heo. */

const INK = "#2A1030";
export type Chat = "bich" | "chuon" | "ro" | "co";
export type La = { so: string; chat: Chat };
export const la = (s: string): La => {
  const chat = ({ b: "bich", c: "chuon", r: "ro", h: "co" } as const)[s.slice(-1) as "b" | "c" | "r" | "h"];
  return { so: s.slice(0, -1), chat };
};
export const TEN_CHAT: Record<Chat, string> = { bich: "bích", chuon: "chuồn", ro: "rô", co: "cơ" };

export const HINH_CHAT: Record<Chat, string> = {
  co: "M12 21.500C5 16 1.500 12.500 1.500 8C1.500 4.600 4.100 2.200 7.100 2.200C9.200 2.200 11 3.300 12 5.300C13 3.300 14.800 2.200 16.900 2.200C19.900 2.200 22.500 4.600 22.500 8C22.500 12.500 19 16 12 21.500Z",
  ro: "M12 1.200C14.400 5.200 17.200 8.700 20.800 12C17.200 15.300 14.400 18.800 12 22.800C9.600 18.800 6.800 15.300 3.200 12C6.800 8.700 9.600 5.200 12 1.200Z",
  bich: "M12 1.500C14 6 22 9.500 22 15C22 18.200 19.800 20 17.300 20C15.500 20 14 19.200 13.100 17.800C13.300 20 14 21.500 15.500 22.700H8.500C10 21.500 10.700 20 10.900 17.800C10 19.200 8.500 20 6.700 20C4.200 20 2 18.200 2 15C2 9.500 10 6 12 1.500Z",
  chuon: "M12 1.500C14.900 1.500 17 3.700 17 6.400C17 7.700 16.500 8.900 15.700 9.800C16.200 9.600 16.800 9.500 17.500 9.500C20.300 9.500 22.500 11.700 22.500 14.400C22.500 17.200 20.300 19.400 17.500 19.400C15.600 19.400 14 18.400 13.100 16.900C13.200 19.500 14 21.500 15.600 22.700H8.400C10 21.500 10.800 19.500 10.900 16.900C10 18.400 8.400 19.400 6.500 19.400C3.700 19.400 1.500 17.200 1.500 14.400C1.500 11.700 3.700 9.500 6.500 9.500C7.200 9.500 7.800 9.600 8.300 9.800C7.500 8.900 7 7.700 7 6.400C7 3.700 9.100 1.500 12 1.500Z",
};
export const mauChat = (c: Chat) => (c === "co" || c === "ro" ? "#D6202A" : INK);

/** Lá 2 trong tiến lên gọi là "heo", nên lá 2 vẽ con heo. */
function Heo({ den }: { den: boolean }) {
  const [a, b, c] = den ? ["#4A3350", "#2A1030", "#8C7A93"] : ["#FF9DB1", "#F0708C", "#FFC6D2"];
  return (
    <g>
      <path d="M12 26C6 16 10 8 14 8C22 8 26 14 28 18Z" fill={b} /><path d="M68 26C74 16 70 8 66 8C58 8 54 14 52 18Z" fill={b} />
      <path d="M40 14C60 14 70 26 70 42C70 58 58 68 40 68C22 68 10 58 10 42C10 26 20 14 40 14Z" fill={a} />
      <path d="M56 18C66 24 70 32 70 42C70 58 58 68 40 68C58 60 64 38 56 18Z" fill={b} />
      <ellipse cx="38" cy="47" rx="14" ry="10.500" fill={c} /><ellipse cx="33" cy="47" rx="2.800" ry="4" fill={den ? INK : "#C23F5E"} /><ellipse cx="43" cy="47" rx="2.800" ry="4" fill={den ? INK : "#C23F5E"} />
      <circle cx="24" cy="33" r="3.600" fill={den ? "#fff" : INK} /><circle cx="53" cy="33" r="3.600" fill={den ? "#fff" : INK} />
      <path d="M31 61C35 64 42 64 46 61" stroke={den ? "#fff" : INK} strokeWidth="2.400" fill="none" strokeLinecap="round" />
    </g>
  );
}

export const TAY: Record<string, Mat> = { J: "anh", Q: "chi", K: "ong" };

export function LaBai({ la: l, className = "", up }: { la?: La; className?: string; up?: boolean }) {
  if (up || !l) {
    return (
      <svg viewBox="0 0 100 140" className={`la ${className}`} role="img" aria-label="Lá úp">
        <rect width="100" height="140" rx="12" fill="#fff" />
        <rect x="6" y="6" width="88" height="128" rx="8" fill="#D81E5B" />
        <g fill="#FFC61A">{[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <path key={`${r}${c}`} transform={`translate(${22 + c * 28} ${24 + r * 31})`} d="M0-9L9 0L0 9L-9 0Z" />))}</g>
        <g fill="#fff">{[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={22 + c * 28} cy={24 + r * 31} r="3" />))}</g>
        <g fill="#8E0F3C">{[0, 1, 2].map((r) => [0, 1].map((c) => <path key={`${r}${c}`} transform={`translate(${36 + c * 28} ${39.500 + r * 31})`} d="M0-6L6 0L0 6L-6 0Z" />))}</g>
      </svg>
    );
  }
  const m = mauChat(l.chat);
  const tay = TAY[l.so];
  return (
    <svg viewBox="0 0 100 140" className={`la ${className}`} role="img" aria-label={`${l.so} ${TEN_CHAT[l.chat]}`}>
      <rect width="100" height="140" rx="12" fill="#fff" />
      {tay && <g><path d="M34 140V62C34 54 40 50 48 50H100V128C100 135 95 140 88 140Z" fill={m === INK ? "#DCD3F2" : "#FFD5DC"} /><svg x="32" y="52" width="70" height="88" viewBox="2 0 96 100" preserveAspectRatio="xMidYMax slice"><MatNguoi ai={tay} tron={false} /></svg></g>}
      {l.so === "2" && <svg x="28" y="62" width="70" height="66" viewBox="4 2 72 70"><Heo den={m === INK} /></svg>}
      {!tay && l.so !== "2" && <path transform={l.so === "A" ? "translate(30 62) scale(2.750)" : "translate(43 80) scale(2)"} d={HINH_CHAT[l.chat]} fill={m} />}
      <text x="8" y="41" fontSize="43" fontWeight="800" fill={m} className="so-la" textLength={l.so === "10" ? 38 : undefined} lengthAdjust="spacingAndGlyphs">{l.so}</text>
      <path transform="translate(8 49) scale(.98)" d={HINH_CHAT[l.chat]} fill={m} />
    </svg>
  );
}

export function HatDua({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`hat ${className ?? ""}`} aria-hidden="true">
      <g transform="rotate(28 12 12)"><path d="M12 1.500C16.500 5 19 10 19 14.500C19 19.500 16 22.500 12 22.500C8 22.500 5 19.500 5 14.500C5 10 7.500 5 12 1.500Z" fill="#B8141F" /><path d="M12 1.500C16.500 5 19 10 19 14.500C19 19.500 16 22.500 12 22.500C15 17 15 8 12 1.500Z" fill="#7E0A14" /><path d="M9 9.500C8 12 7.800 14 8.300 16.500" stroke="#FF8088" strokeWidth="1.800" strokeLinecap="round" fill="none" /></g>
    </svg>
  );
}

export function BongMai({ mau = "#FFC61A", dam = "#F29A0E", className, x, y, r, xoay = 0 }: { mau?: string; dam?: string; className?: string; x?: number; y?: number; r?: number; xoay?: number }) {
  const canh = [0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d="M0-3C-12-10-13-26-3-29C-1-29.500 0-27.500 0-27.500C0-27.500 1-29.500 3-29C13-26 12-10 0-3Z" fill={mau} />);
  const trong = (
    <>
      {canh}
      {[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d="M0-6V-15" stroke={dam} strokeWidth="1.800" strokeLinecap="round" />)}
      <circle r="6" fill="#B8341F" /><g fill="#FFE27A">{[36, 108, 180, 252, 324].map((a) => <circle key={a} transform={`rotate(${a})`} cy="-9" r="1.900" />)}</g>
    </>
  );
  if (r) return <g transform={`translate(${x} ${y}) rotate(${xoay}) scale(${r / 30})`}>{trong}</g>;
  return <svg viewBox="-30 -30 60 60" className={className} aria-hidden="true">{trong}</svg>;
}

/* Bao lì xì chữ to, câu chúc kiểu nhà mình. */
export type MauBao = "hen" | "lon" | "luong" | "loc";
export const BAO: Record<MauBao, { nen: string; nap: string; chu: string; dong: string[]; ten: string }> = {
  hen: { nen: "#D6202A", nap: "#A81420", chu: "#FFC61A", dong: ["HÊN", "CẢ", "NĂM"], ten: "Hên cả năm" },
  lon: { nen: "#FFC61A", nap: "#F29A0E", chu: "#B8141F", dong: ["MAU", "ĂN", "CHÓNG", "LỚN"], ten: "Mau ăn chóng lớn" },
  luong: { nen: "#D81E5B", nap: "#A81046", chu: "#fff", dong: ["MIỄN", "HỎI", "LƯƠNG"], ten: "Miễn hỏi lương" },
  loc: { nen: "#0B5D45", nap: "#074231", chu: "#FFDB5C", dong: ["LỘC", "LÁ", "ĐẦY", "NHÀ"], ten: "Lộc lá đầy nhà" },
};

export function BaoLiXi({ mau, className }: { mau: MauBao; className?: string }) {
  const b = BAO[mau];
  const cao = b.dong.length === 3 ? 33 : 26;
  const dau = b.dong.length === 3 ? 82 : 74;
  return (
    <svg viewBox="0 0 100 172" className={`bao ${className ?? ""}`} role="img" aria-label={`Bao lì xì ${b.ten}`}>
      <rect width="100" height="172" rx="7" fill={b.nen} />
      <path d="M0 7C0 3 3 0 7 0H93C97 0 100 3 100 7V22C84 40 66 46 50 46C34 46 16 40 0 22Z" fill={b.nap} />
      <circle cx="50" cy="43" r="12.500" fill={mau === "lon" ? "#D6202A" : "#FFC61A"} />
      <BongMai x={50} y={43} r={9} mau="#fff" dam="#F29A0E" />
      {b.dong.map((d, i) => {
        const rong = d.length >= 5 ? 82 : undefined;
        return <text key={d} x="50" y={dau + i * cao + 6} fontSize={b.dong.length === 3 ? 34 : 27} fontWeight="900" textAnchor="middle" fill={b.chu} className="so-la" textLength={rong} lengthAdjust="spacingAndGlyphs">{d}</text>;
      })}
      <path d="M88 60V160C88 163 86 165 83 165H70" stroke={b.chu} strokeWidth="0" fill="none" />
    </svg>
  );
}
