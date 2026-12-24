import { HINH_CHAT, mauChat, TAY, TEN_CHAT, type La } from "./do";
import { MatNguoi } from "./nguoi";

/* Mặt lá bài kiểu xưa, nút xếp hàng như bài thật, để nặn: hé cạnh thấy hai nút hay ba nút, thấy viền là có tây.
   Số ở góc giấu đi lúc đang nặn (ngón tay che góc), mở ra rồi mới hiện. */
const T = 31, P = 69, G = 50, BON: [number, number][] = [[T, 25], [P, 25], [T, 115], [P, 115]];
const SAU: [number, number][] = [...BON, [T, 70], [P, 70]], TAM: [number, number][] = [...BON, [T, 55], [P, 55], [T, 85], [P, 85]];
const NUT: Record<string, [number, number][]> = {
  A: [[G, 70]], "2": [[G, 25], [G, 115]], "3": [[G, 25], [G, 70], [G, 115]], "4": BON, "5": [...BON, [G, 70]], "6": SAU,
  "7": [...SAU, [G, 47]], "8": [...SAU, [G, 47], [G, 93]], "9": [...TAM, [G, 70]], "10": [...TAM, [G, 40], [G, 100]],
};

export function LaNan({ la: l, ngua }: { la: La; /** Đã mở hẳn, hiện số ở góc. */ ngua: boolean }) {
  const m = mauChat(l.chat), tay = TAY[l.so], co = l.so === "A" ? 2.5 : .94;
  const goc = <><text x="11" y="21" textAnchor="middle" fontSize="20" fontWeight="800" fill={m} className="so-la" textLength={l.so === "10" ? 15 : undefined} lengthAdjust="spacingAndGlyphs">{l.so}</text><path transform="translate(5.500 23) scale(.46)" d={HINH_CHAT[l.chat]} fill={m} /></>;
  return (
    <svg viewBox="0 0 100 140" className="la la-nan" role="img" aria-label={ngua ? `${l.so} ${TEN_CHAT[l.chat]}` : "Lá đang nặn"}>
      <rect width="100" height="140" rx="12" fill="#fff" />
      {tay ? <g>
        <rect x="19" y="11" width="62" height="118" rx="2" fill={m === "#D6202A" ? "#FFE3E7" : "#E7E0F6"} stroke={m} strokeWidth="1.600" />
        <svg x="20" y="40" width="60" height="88" viewBox="2 0 96 100" preserveAspectRatio="xMidYMax slice"><MatNguoi ai={tay} tron={false} /></svg>
        <path transform="translate(23 15) scale(.8)" d={HINH_CHAT[l.chat]} fill={m} /><path transform="translate(58 15) scale(.8)" d={HINH_CHAT[l.chat]} fill={m} />
      </g> : NUT[l.so].map(([x, y]) => <path key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${y > 70 ? 180 : 0}) scale(${co}) translate(-12 -12)`} d={HINH_CHAT[l.chat]} fill={m} />)}
      {ngua && <g className="goc-la">{goc}<g transform="rotate(180 50 70)">{goc}</g></g>}
    </svg>
  );
}
