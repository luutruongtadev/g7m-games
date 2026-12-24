"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { LaBai, la } from "@/art/do";
import { keu, xoet } from "@/client/am-thanh";
import { usePhong } from "@/client/phong-ctx";
import type { KetXD } from "@/game/kieu";
import type { XemXD } from "@/game/phong";
import { diem, GIAY, loai, TUOI_CAI, TUOI_CON } from "@/game/xi-dach";
import { AnMung, MungNguoi, NHIP, type BoDacBiet } from "./an-mung";
import { RutBai } from "./rut-bai";
import { BaiNho, DenLuot, DongHo, Ghe, ManHinh, Nut, Phinh, SoHat, Thanh, VanMoi } from "@/ui/bits";

const goiLoai = (tay: string[]) => ({ quac: "Quắc!", "ngu-linh": "Ngũ linh!", "xi-dach": "Xì dách!", "xi-bang": "Xì bàng!", diem: "" })[loai(tay)];
const goiKet = (k: KetXD) => (k.loai === "quac" ? "Quắc" : k.loai === "ngu-linh" ? "Ngũ linh" : k.loai === "xi-dach" ? "Xì dách" : k.loai === "xi-bang" ? "Xì bàng" : `${k.diem} điểm`);

const dacBiet = (tay?: string[] | null): BoDacBiet | null => { const l = tay?.length ? loai(tay) : "diem"; return l === "diem" || l === "quac" ? null : l; };
/** Chỗ nằm của từng lá, tính theo bề ngang và bề cao một lá: từ ba lá thì xếp hai tầng cho lá nào cũng lớn mà vẫn thấy số. */
const XEP: [number, number][][] = [[], [[0, 0]], [[0, 0], [.4, .19]], [[.27, 0], [0, .43], [.54, .43]], [[0, 0], [.52, 0], [.06, .44], [.58, .44]], [[.11, 0], [.61, 0], [0, .44], [.36, .44], [.72, .44]]];
export function XiDach({ b }: { b: XemXD }) {
  const { x, toi, ai, ten, gui, dangGui, tv, up, latBai } = usePhong();
  const laCai = b.cai === toi.id, laCon = b.ghe.includes(toi.id), het = b.giaiDoan === "het";
  // Lá vừa rút còn đang nặn thì chưa tính vô bài, điểm và kết quả cũng chờ mở xong mới hiện.
  const tayThat = b.tay[toi.id] ?? [], laMoi = b.nan?.[toi.id] ? tayThat[tayThat.length - 1] : null;
  const [nan, setNan] = useState<{ la: string; cu: string[]; han: number } | null>(null), [daNan, setDaNan] = useState<string | null>(null), [mo, setMo] = useState(false);
  if (laMoi && laMoi !== daNan && laMoi !== nan?.la) setNan({ la: laMoi, cu: tayThat.slice(0, -1), han: b.nan![toi.id] + GIAY.nan });
  const tay = nan?.cu ?? tayThat, d = tay.length ? diem(tay) : 0, cai = b.tay[b.cai];
  const [so, setSo] = useState(b.dat[toi.id] ?? x.cuoc);
  const ket = b.ket[toi.id], an = up && !ket, xongToi = b.xong.includes(toi.id), rutTiep = tay.length < 5 && d <= 21;
  const loiCai = -Object.values(b.ket).reduce((t, k) => t + k.so, 0);
  const tuoi = laCai ? TUOI_CAI : TUOI_CON;
  const dangRut = b.giaiDoan === "rut" && laCon && !xongToi, dangCai = b.giaiDoan === "cai" && laCai;
  const phai = d < tuoi, rutDuoc = (dangRut || dangCai) && rutTiep && !nan;
  // Ai chưa đặt thì tới lượt người đó đặt, đặt đủ rồi thì tới lượt cái chia.
  const datXong = (id: string) => b.san.includes(id) || ai(id).vang, dangChia = b.giaiDoan === "dat" && b.ghe.every(datXong);
  // Vừa chia xong thì nghe bài trượt ra từng lá. Mở lại trang giữa ván thì thôi.
  const daChia = useRef(b.giaiDoan !== "dat");
  useEffect(() => { if (b.giaiDoan === "dat" || daChia.current) return; daChia.current = true; keu((c, r, t) => { for (let i = 0; i < 4; i++) xoet(c, r, t + i * 0.12, 0.5); }); }, [b.giaiDoan]);
  const gio = b.giaiDoan !== "het" && { han: b.han, tong: GIAY[b.giaiDoan] / 1000 };
  // Chưa đủ tuổi thì bộ bài tự hiện ra, chừa một chút để nhìn bài mình (và chữ "Đến lượt bạn") trước đã.
  useEffect(() => { if (!rutDuoc || !phai || mo || an) return; const t = setTimeout(() => setMo(true), tay.length === 2 ? 2_300 : 1_300); return () => clearTimeout(t); }, [rutDuoc, phai, mo, an, tay.length]);
  // Ai vừa có xì dách, xì bàng, ngũ linh mà mình nhìn thấy được thì mừng một lần. Mở lại trang giữa ván thì thôi.
  const coBo = [b.cai, ...b.ghe].filter((id) => dacBiet(id === toi.id ? (laMoi || nan || an ? null : tay) : b.tay[id]));
  const [daMung, setDaMung] = useState<string[]>(b.giaiDoan === "dat" ? [] : coBo), [cuaToi, setCuaToi] = useState<{ bo: BoDacBiet; tre: boolean } | null>(null), [cuaAi, setCuaAi] = useState<{ ds: string[]; tre: boolean } | null>(null);
  const moiCo = coBo.filter((id) => !daMung.includes(id));
  if (moiCo.length) {
    const khac = moiCo.filter((id) => id !== toi.id), bo = dacBiet(tay);
    setDaMung([...daMung, ...moiCo]);
    if (khac.length < moiCo.length && bo) setCuaToi({ bo, tre: tay.length === 2 });
    if (khac.length) setCuaAi({ ds: khac, tre: b.tay[khac[0]]!.length === 2 });
  }
  useEffect(() => { if (!cuaToi) return; navigator.vibrate?.([0, cuaToi.tre ? 1_200 : 450, 90, 60, 30, 50, 30, 40, 30, 60, 30, 40, 30, 50, 120]); const t = setTimeout(() => setCuaToi(null), NHIP.chinh + (cuaToi.tre ? 750 : 0)); return () => clearTimeout(t); }, [cuaToi]);
  useEffect(() => { if (!cuaAi || cuaToi) return; const t = setTimeout(() => setCuaAi(null), NHIP.phu + (cuaAi.tre ? 750 : 0)); return () => clearTimeout(t); }, [cuaAi, cuaToi]);
  const duocMay = laCai ? (het ? loiCai : null) : ket ? ket.so : null, gap = cuaToi?.bo === "xi-bang" ? "gấp ba" : "gấp đôi";
  const xep = XEP[Math.max(1, tay.length)];
  const chipCai = <strong className="chip-cai">Cái</strong>;
  const tinh = goiLoai(tay) || (d < tuoi ? `Chưa đủ ${tuoi}` : "Đủ tuổi");
  return (
    <ManHinh ten="Xì dách" className="chieu chieu-sen xd">
      <Thanh tro="Xì dách" />
      {/* Bàn ở trên TV thì khỏi hiện người khác, trừ lúc mình làm cái phải chạm vô từng người mà xét. */}
      {(!tv || dangCai) && <div className="xd-tren">
      <div className="xd-tu">
        {!laCai && <Ghe n={ai(b.cai)} la={cai ? 0 : b.soLa[b.cai] ?? 0} gio={(b.giaiDoan === "cai" || dangChia) && gio} phu={<>{chipCai} {cai ? <>{goiLoai(cai) || `${diem(cai)} điểm`}<br /><SoHat so={loiCai} dau /><BaiNho tay={cai} /></> : b.giaiDoan === "cai" ? (b.nan?.[b.cai] ? "Đang nặn…" : "Đang rút") : b.soLa[b.cai] ? `${b.soLa[b.cai]} lá` : ""}</>} />}
        {b.ghe.filter((id) => id !== toi.id).map((id) => {
          const k = b.ket[id], xong = b.xong.includes(id), n = b.soLa[id] ?? 0;
          return <Ghe key={id} n={ai(id)} la={b.tay[id] ? 0 : n} gio={(b.giaiDoan === "rut" ? !xong : b.giaiDoan === "dat" && !datXong(id)) && gio} nhan={`Xét ${ten(id)}`}
            onClick={dangCai && !k && !an && d >= TUOI_CAI && !nan ? () => void gui({ t: "xd-xet", ai: id }) : undefined}
            phu={k ? <>{goiKet(k)}<br /><SoHat so={k.so} dau />{b.tay[id] && b.ghe.length <= 3 && <BaiNho tay={b.tay[id]} />}</> : b.giaiDoan === "dat" ? (b.san.includes(id) ? <SoHat so={b.dat[id]} /> : "Đang đặt") : xong ? `Xong, ${n} lá` : b.nan?.[id] ? "Đang nặn…" : "Đang nghĩ"} />;
        })}
      </div>
      {!cuaToi && cuaAi && !nan && !mo && !tv && <MungNguoi key={cuaAi.ds.join()} tre={cuaAi.tre} ds={cuaAi.ds.map((id) => ({ id, ten: ten(id), mat: ai(id).mat, bo: dacBiet(b.tay[id]) ?? "xi-dach" }))} />}
      </div>}
      {b.giaiDoan === "dat" ? (
        <div className="xd-toi xd-dat">
          {gio && (laCai ? dangChia : laCon && !b.san.includes(toi.id)) && <DongHo {...gio} />}
          {laCon ? <>
            <h2>Đặt mấy hạt?</h2>
            <div className="bc-phinh" role="radiogroup" aria-label="Số hạt đặt">{[5, 10, 20, 50].map((p) => <button key={p} type="button" role="radio" aria-checked={p === so} aria-label={`${p} hạt`} onClick={() => setSo(p)}><Phinh so={p} /></button>)}</div>
            <Nut disabled={dangGui} onClick={() => gui({ t: "xd-dat", so })}>{b.san.includes(toi.id) && b.dat[toi.id] === so ? "Đặt rồi, chờ chia bài" : `Đặt ${so} hạt`}</Nut>
          </> : laCai ? <><h2>Cả nhà đang đặt hạt</h2><p className="xd-dem">Bạn làm cái, {b.san.length}/{b.ghe.length} người đặt xong</p><Nut disabled={dangGui} onClick={() => gui({ t: "xd-chia" })}>Chia bài</Nut></> : <h2>Ván sau bạn vô nhé</h2>}
        </div>
      ) : (
        <div className="xd-toi xd-choi">
          {(laCon || laCai) ? <>
            <div className="xd-diem" aria-live="polite">
              <strong className={d > 21 && !an ? "quac" : ""}>{an ? "?" : d}</strong>
              <div>
                <b>{laCai && !het && chipCai}{het || ket ? (laCai ? (loiCai > 0 ? "Cái ăn" : loiCai < 0 ? "Cái chung" : "Huề vốn") : ket ? { an: "Ăn nhà cái", thua: "Thua nhà cái", hue: "Huề" }[ket.ket] : "") : an ? "Bài đang úp" : tinh}</b>
                <span>{het || ket ? <><SoHat so={laCai ? loiCai : ket?.so ?? 0} dau /> {goiLoai(tay)}</> : laCai ? (dangCai ? "Chạm người để xét" : "Xét bài khi mọi người xong") : <>Đặt <SoHat so={b.dat[toi.id]} /></>}</span>
              </div>
              {(dangRut || dangCai) && !nan && gio && <DongHo {...gio} />}
            </div>
            <div className="xd-tay" style={{ "--ngang": 1 + Math.max(...xep.map((v) => v[0])), "--cao": 1 + Math.max(...xep.map((v) => v[1])) } as CSSProperties}>{tay.map((l, i) => <span key={l} style={{ "--x": xep[i][0], "--y": xep[i][1] } as CSSProperties}><LaBai la={la(l)} up={an} /></span>)}</div>
          </> : <h2>Bạn ngồi xem, ván sau vô nhé</h2>}
          {het ? <VanMoi chu="Ván mới" /> : <div className="hai-nut">
            {an ? <Nut onClick={latBai}>Mở bài</Nut> : dangRut ? <><Nut kieu="phu" disabled={d < TUOI_CON || dangGui} onClick={() => gui({ t: "xd-dan" })}>Dằn</Nut><Nut disabled={!rutDuoc || dangGui} onClick={() => setMo(true)}>Rút thêm</Nut></>
              : dangCai ? <><Nut kieu="phu" disabled={!rutDuoc || dangGui} onClick={() => setMo(true)}>Rút</Nut><Nut disabled={d < TUOI_CAI || dangGui} onClick={() => gui({ t: "xd-xet", ai: null })}>Xét hết</Nut></>
              : <Nut disabled>{b.giaiDoan === "cai" ? `Chờ ${ten(b.cai)} xét bài` : "Chờ cả nhà rút xong"}</Nut>}
          </div>}
        </div>
      )}
      {(dangRut || dangCai || (laCai && dangChia) || (tv && b.giaiDoan === "dat" && laCon && !b.san.includes(toi.id))) && <DenLuot key={b.giaiDoan} />}
      {cuaToi && <AnMung bo={cuaToi.bo} tay={tay} tre={cuaToi.tre} tat={() => setCuaToi(null)} phu={duocMay === null ? `Ăn ${gap}!` : duocMay > 0 ? `Ăn ${gap}: ${duocMay} hạt` : duocMay === 0 ? "Huề với nhà" + (laCai ? " con" : " cái") : laCai ? "Mà có nhà còn lớn hơn!" : "Mà nhà cái còn lớn hơn!"} />}
      {(nan || (mo && rutDuoc)) && (
        <RutBai key={tay.length} up={an} tay={tay} nan={nan?.la ?? null} tuoi={tuoi} phai={phai} hanRut={b.han} tongRut={GIAY[dangCai ? "cai" : "rut"] / 1000} hanNan={nan?.han ?? 0} hetGio={!!nan && laMoi !== nan.la}
          rut={() => gui({ t: "xd-rut" })} nanRoi={() => { setDaNan(nan!.la); void gui({ t: "xd-nan" }); }} xong={() => { setNan(null); setMo(false); }} thoi={() => setMo(false)} />
      )}
    </ManHinh>
  );
}
