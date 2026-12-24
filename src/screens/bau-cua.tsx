"use client";
import { useState } from "react";
import { HinhLinhVat, TEN_LINH_VAT, ToUp, type LinhVat } from "@/art/linhvat";
import { MatNguoi } from "@/art/nguoi";
import { usePhong } from "@/client/phong-ctx";
import { CON, GIAY_DAT, tongDat } from "@/game/bau-cua";
import type { XemBC } from "@/game/phong";
import { choSan, DenLuot, DongHo, MatGio, ManHinh, Nut, Phinh, SoHat, Thanh, VanMoi } from "@/ui/bits";
import { NhuongCai, nhuongDuoc } from "@/ui/nhuong-cai";

export const NEN: Record<LinhVat, string> = { nai: "#8FD8C8", bau: "#FFE27A", ga: "#9CCBFF", ca: "#0F7FA8", cua: "#FFF0CF", tom: "#CDE88A" };

export function BauCua({ b }: { b: XemBC }) {
  const { x, toi, ai, ten, gui, dangGui, setBang, tv } = usePhong();
  const [phinh, setPhinh] = useState(10);
  const laCai = b.cai === toi.id, dat = b.dat[toi.id] ?? {}, tong = tongDat(dat);
  const mo = b.giaiDoan === "mo", dangDat = b.giaiDoan === "dat", san = b.san.includes(toi.id);
  const hot = b.hot ?? [], lan = (c: LinhVat) => hot.filter((h) => h === c).length;
  const con = x.nguoi.filter((n) => !n.roi && !n.vang && n.id !== b.cai), loi = b.ket[toi.id];
  const tran = Math.max(toi.hat, 50), coDat = Object.values(b.dat).some((d) => tongDat(d));
  // Có người đặt rồi mới tính giờ. Đặt đủ thì tới lượt cái xốc.
  const chua = con.filter((n) => !b.san.includes(n.id)), gio = coDat && { han: b.han, tong: GIAY_DAT / 1000 }, luotCai = dangDat && coDat && !chua.length;
  const dangCho = <>{chua.slice(0, 4).map((n) => <MatGio key={n.id} mat={n.mat} gio={gio} />)}{chua.length > 4 && <i>+{chua.length - 4}</i>}</>;
  return (
    <ManHinh ten="Bầu cua" className="chieu chieu-quat bc">
      <Thanh tro="Bầu cua" giu={mo ? 0 : tong} />
      <div className="bc-to">
        {(!tv || laCai) && <ToUp mo={mo} xoc={b.giaiDoan === "xoc"} hot={mo ? hot : ["cua", "ga", "bau"]} />}
        <p aria-live="polite">{dangDat ? laCai ? <><MatGio mat={toi.mat} /> {luotCai ? "Đặt xong hết rồi, xốc đi!" : `Bạn làm cái, ${con.length - chua.length}/${con.length} đặt xong`}</>
          : san && chua.length ? <>{dangCho} đang đặt</> : <><MatGio mat={ai(b.cai).mat} gio={luotCai && gio} /> {luotCai ? `Chờ ${ten(b.cai)} xốc tô` : `${ten(b.cai)} làm cái, đặt đi cả nhà!`}</>
          : !mo ? "Lắc lắc lắc…" : <>{hot.map((h) => TEN_LINH_VAT[h]).join(", ")}{loi !== undefined && <>: {loi === 0 ? "huề vốn" : <SoHat so={loi} dau />}</>}</>}</p>
      </div>
      {!(tv && laCai) && <div className="bc-ban">
        {CON.map((c) => {
          const khach = Object.entries(b.dat).filter(([id, d]) => id !== toi.id && d[c]);
          return (
            <button key={c} type="button" style={{ background: NEN[c] }} className={mo ? (lan(c) ? "trung" : "truot") : ""} disabled={!dangDat || laCai || tong + phinh > tran} onClick={() => gui({ t: "bc-dat", con: c, so: phinh })} aria-label={`${TEN_LINH_VAT[c]}, bạn đặt ${dat[c] ?? 0} hạt`}>
              <HinhLinhVat con={c} />
              <b className={c === "ca" ? "sang" : ""}>{TEN_LINH_VAT[c]}</b>
              <span className="bc-khach">{!tv && khach.slice(0, 3).map(([id]) => <MatNguoi key={id} ai={ai(id).mat} />)}{!tv && khach.length > 3 && <i>+{khach.length - 3}</i>}</span>
              {laCai ? khach.length > 0 && <Phinh so={khach.reduce((t, [, d]) => t + d[c]!, 0)} className="bc-toi" /> : dat[c] ? <Phinh so={dat[c]!} className="bc-toi" /> : null}
              {mo && lan(c) > 0 && <em><u>×</u>{lan(c)}</em>}
            </button>
          );
        })}
      </div>}
      <footer className="bc-chan">
        {laCai ? <div className="bc-phinh bc-cai">{luotCai && gio ? <DongHo {...gio} /> : dangDat && chua.length ? <p>{dangCho} đang đặt</p> : null}{mo && (nhuongDuoc(x) ? <button type="button" className="chu-nut" disabled={dangGui} onClick={() => setBang(<NhuongCai />)}>Nhường cái</button> : <p>Ván sau {ten(x.cai ?? b.cai)} làm cái</p>)}</div> : !(mo && choSan(x).ds.length > 1) && (
          <div className="bc-phinh" role="radiogroup" aria-label="Chọn phỉnh">
            {[5, 10, 20, 50].map((p) => <button key={p} type="button" role="radio" aria-checked={p === phinh} aria-label={`${p} hạt`} disabled={!dangDat} onClick={() => setPhinh(p)}><Phinh so={p} /></button>)}
            {dangDat && !san && gio && <DongHo {...gio} />}
            <button type="button" className="chu-nut" disabled={!dangDat || !tong} onClick={() => gui({ t: "bc-gom" })}>Gom lại</button>
          </div>
        )}
        {mo ? <VanMoi chu="Ván mới" />
          : !dangDat ? <Nut disabled>Đang xốc</Nut>
          : laCai ? <Nut disabled={!coDat || dangGui} onClick={() => gui({ t: "bc-xoc" })}>{coDat ? "Xốc tô" : "Chờ cả nhà đặt"}</Nut>
          : <Nut disabled={san || dangGui} onClick={() => gui({ t: "bc-xong" })}>{san ? (!chua.length ? `Chờ ${ten(b.cai)} xốc tô` : "Chờ cả nhà đặt xong") : tong ? `Đặt xong ${tong} hạt` : "Bỏ qua ván này"}</Nut>}
      </footer>
      {((laCai && luotCai) || (tv && dangDat && !laCai && !san && !tong)) && <DenLuot key={b.van} />}
    </ManHinh>
  );
}
