"use client";
import { MatNguoi } from "@/art/nguoi";
import { usePhong } from "@/client/phong-ctx";
import type { XemPhong } from "@/game/phong";
import { Bang } from "./bits";

/** Mình đang giữ cái, và ván chưa chia hoặc đã xong: lúc đó mới nhường được. */
export const nhuongDuoc = (x: XemPhong) => x.cai === x.toi && (x.ban?.tro === "xi-dach" || x.ban?.tro === "bau-cua") && ["dat", "het", "mo"].includes(x.ban.giaiDoan);

/** Nhường cái thì phải chọn người: ai đang ngồi chiếu cũng được, kể cả máy. */
export function NhuongCai() {
  const { x, gui, setBang } = usePhong();
  const ds = x.nguoi.filter((n) => !n.roi && !n.vang && n.id !== x.toi);
  return (
    <Bang ten="Nhường cái cho ai?">
      <div className="chon-nguoi">
        {ds.map((n) => <button key={n.id} type="button" onClick={() => { setBang(null); void gui({ t: "nhuong-cai", ai: n.id }); }}><MatNguoi ai={n.mat} /><b>{n.ten}</b>{n.may && <small>máy</small>}</button>)}
      </div>
    </Bang>
  );
}
