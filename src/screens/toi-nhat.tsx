"use client";
import { type CSSProperties } from "react";
import { BongMai } from "@/art/do";
import { usePhong } from "@/client/phong-ctx";
import type { XemTL } from "@/game/phong";

const HANG = ["Nhất", "Nhì", "Ba"];
/** Mai văng ra quanh chữ: góc và quãng bay cố định, nên lần nào cũng đều tay. */
const MAI = Array.from({ length: 18 }, (_, i) => ({ "--goc": `${i * 20 + (i % 2) * 7}deg`, "--xa": `${[44, 62, 52][i % 3]}cqh`, "--to": `${[34, 24, 42][i % 3]}px`, animationDelay: `${.16 + (i % 3) * .05}s` }) as CSSProperties);

/** Lúc vừa có người hết bài. Mình tới thì đập chữ ra giữa bàn, người khác tới nhất thì chỉ hô một tiếng. */
export function VuaToi({ ai: id, hang }: { ai: string; hang: number }) {
  const { toi, ten } = usePhong();
  if (id !== toi.id) return <p className="cb-ho" role="status">{ten(id)} tới nhất!</p>;
  return (
    <div className={`vua-toi hang-${hang}`} role="status">
      {hang === 0 && <><i aria-hidden="true" />{MAI.map((m, i) => <span key={i} style={m} aria-hidden="true"><BongMai mau={i % 3 ? "#FFC61A" : "#FF9DB1"} dam={i % 3 ? "#F29A0E" : "#D81E5B"} /></span>)}</>}
      <b>{hang === 0 ? "Tới nhất!" : `Về ${HANG[hang].toLowerCase()}!`}</b>
    </div>
  );
}

/** Mình hết bài rồi: diễn xong thì chữ Nhất đóng xuống chỗ cầm bài, nằm đó chờ mấy người kia đánh xong. */
export function ChoXong({ b, hang, dangDien }: { b: XemTL; hang: number; dangDien: boolean }) {
  const { toi, ten } = usePhong();
  const con = b.ghe.filter((id) => id !== toi.id && !b.xong.includes(id) && !b.cong.includes(id)).map((id) => ten(id).replace(/ /g, "\u00a0"));
  if (dangDien) return <div className="cho-xong" />;
  return (
    <div className={`cho-xong hang-${hang}`}>
      <strong>{HANG[hang]}</strong>
      <p><b>{hang === 0 ? "Bạn tới nhất!" : `Bạn về ${HANG[hang].toLowerCase()}`}</b>{con.length > 0 && `Chờ ${con.length > 1 ? `${con.slice(0, -1).join(", ")} và ${con[con.length - 1]}` : con[0]} đánh xong`}</p>
    </div>
  );
}
