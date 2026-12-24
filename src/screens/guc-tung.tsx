"use client";
import { useEffect, useRef, useState } from "react";
import { MatNguoi } from "@/art/nguoi";
import { Vit } from "@/art/vit";
import { dap, keu, vit } from "@/client/am-thanh";
import { usePhong } from "@/client/phong-ctx";
import { gucTung } from "@/game/cat-te";
import type { XemCT } from "@/game/phong";

const LAU = 2_800;

/** Bỏ lá thứ tư mà chưa có tùng nào: con vịt ló lên kêu cạp cạp rồi gục. Mình gục hay đang ở trên TV thì cả màn hình,
    người khác gục thì chỉ một dải nhỏ. Có TV rồi thì điện thoại chỉ lo phần của mình. */
export function GucTung({ b, laTV }: { b: XemCT; laTV?: boolean }) {
  const { toi, ai, tv } = usePhong(), guc = gucTung(b), cu = useRef(guc), [hien, setHien] = useState<string | null>(null);
  const khoa = guc.join();
  useEffect(() => {
    const moi = guc.filter((id) => !cu.current.includes(id)); cu.current = guc;
    if (!guc.length) return setHien(null);
    const id = moi.includes(toi.id) ? toi.id : tv ? undefined : moi[moi.length - 1];
    if (id) setHien((h) => (h === toi.id && !laTV ? h : id));
  }, [khoa]);
  const lon = !!laTV || hien === toi.id;
  useEffect(() => {
    if (!hien) return;
    if (lon && !laTV) navigator.vibrate?.([60, 90, 60, 250, 60, 90, 60, 400, 180]);
    keu((c, r, t) => { vit(c, r, t + 0.3, lon ? 1 : 0.5); vit(c, r, t + 1.05, lon ? 1 : 0.5); if (lon) dap(c, r, t + 2.05); });
    const h = setTimeout(() => setHien(null), LAU); return () => clearTimeout(h);
  }, [hien, lon, laTV]);
  if (!hien) return null;
  return (
    <div key={hien} className={`guc ${lon ? "guc-lon" : "guc-nho"}`} role="status" onPointerDown={lon ? () => setHien(null) : undefined}>
      {lon && <><h2>Gục tùng!</h2><p>{laTV ? <><MatNguoi ai={ai(hien).mat} />{ai(hien).ten} chưa ăn được vòng nào</> : "Bốn vòng không ăn được vòng nào"}</p></>}
      <div className="guc-vit"><Vit /><b aria-hidden="true">Cạp!</b><b aria-hidden="true">Cạp!</b></div>
      {!lon && <p><MatNguoi ai={ai(hien).mat} /><span>{ai(hien).ten}<strong>Gục tùng!</strong></span></p>}
    </div>
  );
}
