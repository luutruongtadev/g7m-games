"use client";
import { useState } from "react";
import { LaBai, la } from "@/art/do";
import { MatNguoi } from "@/art/nguoi";
import { usePhong } from "@/client/phong-ctx";
import type { KetXD } from "@/game/kieu";
import type { XemXD } from "@/game/phong";
import { diem, GIAY, loai, TUOI_CAI, TUOI_CON } from "@/game/xi-dach";
import { BaiNho, DongHo, Ghe, ManHinh, Nut, Phinh, SoHat, Thanh, VanMoi } from "@/ui/bits";

const goiLoai = (tay: string[]) => ({ quac: "Quắc!", "ngu-linh": "Ngũ linh!", "xi-dach": "Xì dách!", "xi-bang": "Xì bàng!", diem: "" })[loai(tay)];
const goiKet = (k: KetXD) => (k.loai === "quac" ? "Quắc" : k.loai === "ngu-linh" ? "Ngũ linh" : k.loai === "xi-dach" ? "Xì dách" : k.loai === "xi-bang" ? "Xì bàng" : `${k.diem} điểm`);

export function XiDach({ b }: { b: XemXD }) {
  const { x, toi, ai, ten, gui, dangGui } = usePhong();
  const laCai = b.cai === toi.id, laCon = b.ghe.includes(toi.id), het = b.giaiDoan === "het";
  const tay = b.tay[toi.id] ?? [], d = tay.length ? diem(tay) : 0, cai = b.tay[b.cai];
  const [so, setSo] = useState(b.dat[toi.id] ?? x.cuoc);
  const ket = b.ket[toi.id], xongToi = b.xong.includes(toi.id), rutTiep = tay.length < 5 && d <= 21;
  const loiCai = -Object.values(b.ket).reduce((t, k) => t + k.so, 0);
  const tuoi = laCai ? TUOI_CAI : TUOI_CON;
  const dangRut = b.giaiDoan === "rut" && laCon && !xongToi, dangCai = b.giaiDoan === "cai" && laCai;
  const tinh = goiLoai(tay) || (d < tuoi ? `Chưa đủ ${tuoi}, ${laCai && !dangCai ? "lát rút thêm" : "rút thêm"}` : "Đủ tuổi rồi");
  return (
    <ManHinh ten="Xì dách" className="chieu chieu-sen xd">
      <Thanh tro="Xì dách" />
      <div className="xd-cai">
        <MatNguoi ai={ai(b.cai).mat} />
        <div><b>{laCai ? "Bạn làm cái" : `${ten(b.cai)} làm cái`}</b><span>{
          b.giaiDoan === "dat" ? `${b.san.length}/${b.ghe.length} người đặt xong` : b.giaiDoan === "rut" ? "Chờ cả nhà rút bài" : b.giaiDoan === "cai" ? (laCai ? "Chạm từng người để xét" : "Đang rút bài") : cai ? goiLoai(cai) || `Lật bài, ${diem(cai)} điểm` : ""}</span></div>
        {b.soLa[b.cai] > 0 && !laCai && <div className="xd-bai-cai">{cai ? cai.map((l) => <LaBai key={l} la={la(l)} />) : Array.from({ length: b.soLa[b.cai] }, (_, i) => <LaBai key={i} up />)}</div>}
      </div>
      <div className="xd-tu">
        {b.ghe.filter((id) => id !== toi.id).map((id) => {
          const k = b.ket[id], xong = b.xong.includes(id), n = b.soLa[id] ?? 0;
          return <Ghe key={id} n={ai(id)} la={b.tay[id] ? 0 : n} dang={b.giaiDoan === "rut" ? !xong : dangCai && !k} nhan={`Xét ${ten(id)}`}
            onClick={dangCai && !k && d >= TUOI_CAI ? () => void gui({ t: "xd-xet", ai: id }) : undefined}
            phu={k ? <>{goiKet(k)}<br /><SoHat so={k.so} dau />{b.tay[id] && b.ghe.length <= 5 && <BaiNho tay={b.tay[id]} />}</> : b.giaiDoan === "dat" ? (b.san.includes(id) ? <SoHat so={b.dat[id]} /> : "Đang đặt") : xong ? `Xong, ${n} lá` : "Đang nghĩ"} />;
        })}
      </div>
      {b.giaiDoan === "dat" ? (
        <div className="xd-toi xd-dat">
          <DongHo han={b.han} tong={GIAY.dat / 1000} />
          {laCon ? <>
            <h2>Đặt mấy hạt?</h2>
            <div className="bc-phinh" role="radiogroup" aria-label="Số hạt đặt">{[5, 10, 20, 50].map((p) => <button key={p} type="button" role="radio" aria-checked={p === so} aria-label={`${p} hạt`} onClick={() => setSo(p)}><Phinh so={p} /></button>)}</div>
            <Nut disabled={dangGui} onClick={() => gui({ t: "xd-dat", so })}>{b.san.includes(toi.id) && b.dat[toi.id] === so ? "Đặt rồi, chờ chia bài" : `Đặt ${so} hạt`}</Nut>
          </> : laCai ? <><h2>Cả nhà đang đặt hạt</h2><Nut disabled={dangGui} onClick={() => gui({ t: "xd-chia" })}>Chia bài</Nut></> : <h2>Ván sau bạn vô nhé</h2>}
        </div>
      ) : (
        <div className="xd-toi">
          {(laCon || laCai) ? <>
            <div className="xd-diem" aria-live="polite">
              <strong className={d > 21 ? "quac" : ""}>{d}</strong>
              <div>
                <b>{het || ket ? (laCai ? (loiCai > 0 ? "Cái ăn" : loiCai < 0 ? "Cái chung" : "Huề vốn") : ket ? { an: "Ăn nhà cái", thua: "Thua nhà cái", hue: "Huề" }[ket.ket] : "") : tinh}</b>
                <span>{het || ket ? <><SoHat so={laCai ? loiCai : ket?.so ?? 0} dau /> {goiLoai(tay)}</> : laCai ? (dangCai ? "Chạm từng người, hoặc xét hết" : "Xét bài khi mọi người xong") : <>Đặt <SoHat so={b.dat[toi.id]} /></>}</span>
              </div>
            </div>
            <div className="xd-tay">{tay.map((l) => <LaBai key={l} la={la(l)} />)}</div>
          </> : <h2>Bạn ngồi xem, ván sau vô nhé</h2>}
          {(dangRut || dangCai) && <DongHo han={b.han} tong={GIAY[dangRut ? "rut" : "cai"] / 1000} />}
          {het ? <VanMoi chu="Ván mới" /> : <div className="hai-nut">
            {dangRut ? <><Nut kieu="phu" disabled={d < TUOI_CON || dangGui} onClick={() => gui({ t: "xd-dan" })}>Dằn</Nut><Nut disabled={!rutTiep || dangGui} onClick={() => gui({ t: "xd-rut" })}>Rút thêm</Nut></>
              : dangCai ? <><Nut kieu="phu" disabled={!rutTiep || dangGui} onClick={() => gui({ t: "xd-rut" })}>Rút</Nut><Nut disabled={d < TUOI_CAI || dangGui} onClick={() => gui({ t: "xd-xet", ai: null })}>Xét hết</Nut></>
              : <Nut disabled>{b.giaiDoan === "cai" ? `Chờ ${ten(b.cai)} xét bài` : "Chờ cả nhà rút xong"}</Nut>}
          </div>}
        </div>
      )}
    </ManHinh>
  );
}
