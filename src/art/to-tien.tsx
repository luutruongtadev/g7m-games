import { docTien, tien } from "@/game/li-xi";
import { BongMai } from "./do";
import { MatNguoi, type Mat } from "./nguoi";

/* Tờ tiền mừng tuổi do app tự vẽ, không phỏng theo tờ tiền thật nào. Số tiền nằm phần dưới để kéo gần hết mới thấy.
   Màu đậm dần theo số tiền, nên mới ló ra một chút đã đoán được hên hay không. */
type Mau = { giay: string; nhat: string; vua: string; dam: string };
const MAU_TIEN: [number, Mau][] = [
  [500_000, { giay: "#D6F0EE", nhat: "#A3DCD8", vua: "#3FA5A3", dam: "#0E5A63" }],
  [200_000, { giay: "#FBE3CB", nhat: "#F3C190", vua: "#D9803A", dam: "#8A3D0E" }],
  [100_000, { giay: "#DDF1D8", nhat: "#B0DDA6", vua: "#58AA55", dam: "#1C5C2B" }],
  [50_000, { giay: "#FBDDE6", nhat: "#F4B3C6", vua: "#D9638A", dam: "#8E1C46" }],
  [20_000, { giay: "#D9E8F8", nhat: "#AFCFF0", vua: "#4C8FD0", dam: "#164A86" }],
  [0, { giay: "#F8ECC4", nhat: "#EED791", vua: "#C79A2B", dam: "#71500B" }],
];
const TU = "so-la";
const song = (y: number, cao: number, pha: number) => `M14 ${y}` + Array.from({ length: 34 }, (_, i) => `L${14 + (i + 1) * 8} ${(y + Math.sin((i + 1) * 0.42 + pha) * cao).toFixed(1)}`).join("");

export function ToTien({ so, ten, mat, loi }: { so: number | null; ten: string; mat: Mat; loi: string }) {
  const m = (MAU_TIEN.find(([tu]) => (so ?? 0) >= tu) ?? MAU_TIEN[MAU_TIEN.length - 1])[1], chu = so ? tien(so).slice(0, -1) : "", doc = so ? docTien(so) : "";
  return (
    <svg viewBox="0 0 300 516" className="to-tien" role="img" aria-label={so ? `Tờ tiền ${tien(so)}` : "Tờ tiền"}>
      <rect width="300" height="516" rx="5" fill={m.giay} />
      <g fill="none" stroke={m.vua} strokeWidth=".8" opacity=".5">{Array.from({ length: 26 }, (_, i) => <path key={i} d={song(24 + i * 19, 9, i * 0.55)} />)}</g>
      <rect x="9" y="9" width="282" height="498" rx="3" fill="none" stroke={m.dam} strokeWidth="2.5" /><rect x="14" y="14" width="272" height="488" rx="2" fill="none" stroke={m.vua} strokeWidth="1" />
      <rect x="14" y="14" width="272" height="40" fill={m.dam} /><text x="150" y="42" textAnchor="middle" fontSize="25" fontWeight="800" fill={m.giay} className={TU}>LỘC ĐẦU XUÂN</text>
      <g fill="none" stroke={m.vua} strokeWidth="1">{Array.from({ length: 18 }, (_, i) => <ellipse key={i} cx="150" cy="152" rx="104" ry="40" transform={`rotate(${i * 10} 150 152)`} />)}</g>
      <ellipse cx="150" cy="152" rx="68" ry="80" fill={m.nhat} stroke={m.dam} strokeWidth="3" />
      <clipPath id="khung-mat"><ellipse cx="150" cy="152" rx="66" ry="78" /></clipPath>
      <g clipPath="url(#khung-mat)"><svg x="78" y="88" width="144" height="150" viewBox="2 0 96 100"><MatNguoi ai={mat} tron={false} /></svg></g>
      <ellipse cx="150" cy="152" rx="73" ry="85" fill="none" stroke={m.dam} strokeWidth="1" />
      {[[46, 88], [254, 88], [46, 216], [254, 216]].map(([x, y], i) => <BongMai key={i} x={x} y={y} r={19} mau={i % 3 ? "#FFC61A" : "#FF9DB1"} dam={i % 3 ? "#F29A0E" : "#D81E5B"} xoay={i * 25} />)}
      <rect x="38" y="244" width="224" height="32" rx="4" fill={m.dam} /><text x="150" y="267" textAnchor="middle" fontSize="21" fontWeight="800" fill={m.giay} className={TU}>{`${ten} lì xì`}</text>
      <g fill="none" stroke={m.vua} strokeWidth="1">{Array.from({ length: 24 }, (_, i) => <ellipse key={i} cx="150" cy="372" rx="126" ry="50" transform={`rotate(${i * 7.5} 150 372)`} opacity=".75" />)}</g>
      <rect x="24" y="322" width="252" height="102" rx="8" fill={m.giay} stroke={m.dam} strokeWidth="2" />
      <text x="150" y="392" textAnchor="middle" fontSize="82" fontWeight="900" fill={m.dam} className={TU} textLength={chu.length > 6 ? 232 : undefined} lengthAdjust="spacingAndGlyphs">{chu}</text>
      <text x="150" y="416" textAnchor="middle" fontSize="19" fontWeight="800" fill={m.dam} className={TU}>ĐỒNG</text>
      <rect x="24" y="434" width="252" height="25" rx="4" fill={m.giay} /><text x="150" y="451.500" textAnchor="middle" fontSize="14" fontWeight="700" fill={m.dam} textLength={doc.length > 34 ? 240 : undefined} lengthAdjust="spacingAndGlyphs">{doc}</text>
      <rect x="14" y="470" width="272" height="32" fill={m.dam} /><text x="150" y="491" textAnchor="middle" fontSize="14" fontWeight="600" fill={m.giay} textLength={loi.length > 36 ? 254 : undefined} lengthAdjust="spacingAndGlyphs">{loi}</text>
    </svg>
  );
}
