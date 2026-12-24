"use client";
import { useEffect, useState } from "react";
import { BAN_BAU_CUA, HinhLinhVat, TEN_LINH_VAT, ToUp, type LinhVat } from "@/art/linhvat";
import { MatNguoi, type Mat } from "@/art/nguoi";
import { TUI } from "@/data/mau";
import { ManHinh, Nut, Phinh, SoHat, Thanh } from "@/ui/bits";

const NEN: Record<LinhVat, string> = { nai: "#8FD8C8", bau: "#FFE27A", ga: "#9CCBFF", ca: "#0F7FA8", cua: "#FFF0CF", tom: "#CDE88A" };
const KHACH: Partial<Record<LinhVat, Mat[]>> = { bau: ["ba"], ga: ["ti", "bo"], cua: ["na"] };
type Dat = Partial<Record<LinhVat, number>>;

export function BauCua() {
  const [phinh, setPhinh] = useState(10);
  const [dat, setDat] = useState<Dat>({ cua: 20, ga: 10 });
  const [luc, setLuc] = useState<"dat" | "xoc" | "mo">("dat");
  const [hot, setHot] = useState<LinhVat[]>(["cua", "ga", "cua"]);
  useEffect(() => {
    if (luc !== "xoc") return;
    const t = setTimeout(() => setLuc("mo"), 1300);
    return () => clearTimeout(t);
  }, [luc]);
  const tong = Object.values(dat).reduce((a, b) => a + b, 0);
  const lan = (c: LinhVat) => hot.filter((h) => h === c).length;
  const loi = BAN_BAU_CUA.reduce((t, c) => t + (dat[c] ? (lan(c) ? dat[c]! * lan(c) : -dat[c]!) : 0), 0);
  const mo = luc === "mo";
  const vanMoi = () => { setLuc("dat"); setDat({}); setHot([0, 1, 2].map(() => BAN_BAU_CUA[Math.floor(Math.random() * 6)])); };
  return (
    <ManHinh ten="Bầu cua" className="chieu chieu-quat bc">
      <Thanh tro="Bầu cua" tui={TUI - (mo ? -loi : tong)} />
      <div className="bc-to">
        <ToUp mo={mo} xoc={luc === "xoc"} hot={hot} />
        <p aria-live="polite">{luc === "dat" ? <><MatNguoi ai="me" /> Mẹ làm cái, đặt đi cả nhà!</> : luc === "xoc" ? "Lắc lắc lắc…" : <>{hot.map((h) => TEN_LINH_VAT[h]).join(", ")}: {loi === 0 ? "huề vốn" : <SoHat so={loi} dau />}</>}</p>
      </div>
      <div className="bc-ban">
        {BAN_BAU_CUA.map((c) => (
          <button key={c} type="button" style={{ background: NEN[c] }} className={mo ? (lan(c) ? "trung" : "truot") : ""} disabled={luc !== "dat" || tong + phinh > TUI} onClick={() => setDat((d) => ({ ...d, [c]: (d[c] ?? 0) + phinh }))} aria-label={`${TEN_LINH_VAT[c]}, đã đặt ${dat[c] ?? 0} hạt`}>
            <HinhLinhVat con={c} />
            <b className={c === "ca" ? "sang" : ""}>{TEN_LINH_VAT[c]}</b>
            <span className="bc-khach">{(KHACH[c] ?? []).map((k) => <MatNguoi key={k} ai={k} />)}</span>
            {dat[c] ? <Phinh so={dat[c]!} className="bc-toi" /> : null}
            {mo && lan(c) > 0 && <em><u>×</u>{lan(c)}</em>}
          </button>
        ))}
      </div>
      <footer className="bc-chan">
        <div className="bc-phinh" role="radiogroup" aria-label="Chọn phỉnh">
          {[5, 10, 20, 50].map((p) => <button key={p} type="button" role="radio" aria-checked={p === phinh} aria-label={`${p} hạt`} disabled={luc !== "dat"} onClick={() => setPhinh(p)}><Phinh so={p} /></button>)}
          <button type="button" className="chu-nut" disabled={luc !== "dat" || !tong} onClick={() => setDat({})}>Gom lại</button>
        </div>
        {mo ? <Nut onClick={vanMoi}>Ván mới</Nut> : <Nut disabled={luc === "xoc" || !tong} onClick={() => setLuc("xoc")}>{luc === "xoc" ? "Đang xốc" : tong ? `Đặt xong ${tong} hạt` : "Chạm con để đặt"}</Nut>}
      </footer>
    </ManHinh>
  );
}
