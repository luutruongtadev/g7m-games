"use client";
import { useEffect, useState } from "react";
import { LaBai, la as doc } from "@/art/do";
import { MatNguoi } from "@/art/nguoi";
import { usePhong } from "@/client/phong-ctx";
import { doc as nho, ghi } from "@/client/kenh";
import { useVuot } from "@/client/vuot";
import { deDuoc, GIAY_CT, gucTung, lonNhat, SO_LA, soTung, VONG_TUNG } from "@/game/cat-te";
import type { XemCT } from "@/game/phong";
import { ChungBai, DoiCanh } from "./chung-bai";
import { GucTung } from "./guc-tung";
import { DenLuot, DongHo, Ghe, ManHinh, Nut, SoHat, Thanh, VanMoi } from "@/ui/bits";
import { NutCam } from "@/ui/cam-xuc";
import { KetToi } from "@/ui/tay-cam";

const O_VONG = Array.from({ length: SO_LA }, (_, i) => i);

export function CatTe({ b }: { b: XemCT }) {
  const { toi, ai, ten, gui, dangGui, tv, nhacNho, up, latBai } = usePhong();
  const [chon, setChon] = useState<string | null>(null);
  const ngoi = b.ghe.indexOf(toi.id), het = b.giaiDoan === "het", gom = b.giaiDoan === "gom";
  const tay = b.tay[toi.id] ?? [], chet = b.chet.includes(toi.id), vong = Math.min(SO_LA, b.an.length + 1);
  const khac = ngoi >= 0 ? b.ghe.map((_, k) => b.ghe[(ngoi + k + 1) % b.ghe.length]).slice(0, -1) : b.ghe;
  const luotToi = b.luot === toi.id && !het;
  const [xongCanh, setXongCanh] = useState(false);

  // Hết bốn vòng tùng mà còn ít nhất hai người thì đổi sang cảnh chưng bài.
  const chung = b.an.length >= VONG_TUNG && b.ghe.length - b.chet.length > 1;
  const lon = lonNhat(b.ra), dangChon = chon && tay.includes(chon) ? chon : null;
  const chanDuoc = (l: string) => !lon || deDuoc(l, lon.la), bi = luotToi && !tay.some(chanDuoc);
  const danh = async (la: string, up: boolean) => { const xong = await gui({ t: "ct-danh", la, up }); if (xong) setChon(null); return xong; };
  // Kéo lên là đánh, kéo xuống là úp. Kéo sai thì nói rồi trả lá về chỗ, đừng tự làm việc khác.
  const tu = (cau: string) => { ghi("tc:chi-keo", 1); nhacNho(cau); return false; };
  const vuot = useVuot({ mo: !chet && !up && !chung, chon: (l) => [l],
    danh: async ([l]) => (!luotToi ? tu("Chờ tới lượt") : !chanDuoc(l) ? tu("Lá này không chặn được, kéo xuống để úp") : danh(l, false)),
    up: async ([l]) => (!luotToi ? tu("Chờ tới lượt") : !lon ? tu("Bạn đi đầu, phải đánh một lá") : danh(l, true)) });
  // Chỉ cách kéo một lần trên mỗi máy, lúc đang chặn hay úp.
  const canChi = luotToi && !!lon && !chung;
  useEffect(() => { if (!canChi || nho("tc:chi-keo")) return; const h = setTimeout(() => { if (nho("tc:chi-keo")) return; ghi("tc:chi-keo", 1); nhacNho("Kéo lá bài lên để đánh, kéo xuống để úp"); }, 2_300); return () => clearTimeout(h); }, [canChi, nhacNho]);
  // Vòng vừa đánh xong thì tính luôn, khỏi chờ gom bài.
  const tung = soTung(b, toi.id) + (gom && lon?.ai === toi.id ? 1 : 0), con = VONG_TUNG + 1 - vong - (gom ? 1 : 0);
  const keo = vuot.cam && luotToi && vuot.huong ? (vuot.huong > 0 ? (chanDuoc(vuot.cam) ? "Thả tay để đánh" : "Không chặn được") : lon ? "Thả tay để úp" : "Đi đầu phải đánh") : "";
  const loi = keo ? keo : gom ? `${ten(lon!.ai)} ăn vòng ${vong}`
    : luotToi ? (!lon ? "Bạn đi đầu" : up ? "Tới lượt bạn" : bi ? "Đành úp một lá" : "Chặn hay úp?") : b.luot ? `Chờ ${ten(b.luot)}` : "";
  const guc = gucTung(b), phu = (id: string) => { const n = soTung(b, id); return guc.includes(id) ? <strong>Gục tùng</strong> : n ? `${n} tùng` : "chưa tùng"; };
  return (
    <ManHinh ten="Cát tê" className={`chieu chieu-man ct ${chung ? "ct-chung" : ""}`}>
      <Thanh tro="Cát tê" />
      {chung ? <><ChungBai b={b} khac={khac} />{!tv && <DoiCanh b={b} xong={setXongCanh} />}</> : <>
      {!tv && <><ol className="ct-vong" aria-label="Người ăn từng vòng">
        {O_VONG.map((i) => (
          <li key={i} className={`${i === b.an.length && !het ? "dang" : ""} ${i >= VONG_TUNG ? "chung" : ""}`} aria-label={b.an[i] ? `Vòng ${i + 1}, ${ten(b.an[i])} ăn` : `Vòng ${i + 1}`}>
            {b.an[i] ? <MatNguoi ai={ai(b.an[i]).mat} /> : <i>{i + 1}</i>}
          </li>
        ))}
        <span>Tùng</span><span>Chưng</span>
      </ol>
      <div className="ct-tu">
        {khac.map((id) => <div key={id} className={b.chet.includes(id) ? "ct-nghi" : ""}><Ghe n={ai(id)} la={b.soLa[id]} gio={b.luot === id && { han: b.han, tong: GIAY_CT / 1000 }} phu={phu(id)} /></div>)}
      </div>
      <div className="ct-ban" aria-label="Bài trên chiếu">
        {b.ra.length ? b.ra.map((r) => (
          <figure key={r.ai} className={r.ai === lon?.ai ? "lon" : r.up ? "up" : ""} aria-label={`${ten(r.ai)}${r.up ? " úp bài" : ""}`}>
            {/* Lá mình úp thì mình cũng thấy mặt sau, cho giống trên chiếu. */}
            {r.la && !r.up ? <LaBai la={doc(r.la)} /> : <LaBai up />}
            <MatNguoi ai={ai(r.ai).mat} />
          </figure>
        )) : !het && <p>{b.luot === toi.id ? "Đánh lá nào cũng được" : `${b.luot ? ten(b.luot) : ""} đi đầu`}</p>}
      </div></>}
      <div className="ct-toi">
        <div className="ct-nhac">
          <div><b aria-live="polite">{loi}</b>
            {ngoi >= 0 && <small className={!tung && con <= 1 && !chet ? "gap" : ""}>{tung ? `Bạn có ${tung} tùng` : chet || guc.includes(toi.id) || con < 1 ? "Bạn gục tùng, ván sau gỡ" : con === 1 ? "Không ăn là gục tùng!" : `Chưa có tùng, còn ${con} vòng`}</small>}</div>
          {luotToi && <DongHo han={b.han} tong={GIAY_CT / 1000} />}
        </div>
        {ngoi < 0 ? <p className="ct-xem">Ván này chia bài rồi, ván sau bạn vô nhé.</p> : <>
          <div className="tay ct-tay" {...vuot.khay} role="group" aria-label={`Bài của bạn, ${tay.length} lá`}>
            {tay.map((l) => <button key={l} type="button" data-la={l} className={`${luotToi && !up && !chanDuoc(l) && !bi ? "mo" : ""} ${vuot.lop(l)}`} aria-pressed={dangChon === l} disabled={chet} onClick={() => setChon(dangChon === l ? null : l)}><LaBai la={doc(l)} up={up || (!!lon && luotToi && vuot.huong < 0 && !!vuot.lop(l))} /></button>)}
          </div>
          <div className="hai-nut">
            <Nut kieu="phu" disabled={!luotToi || !lon || !dangChon || dangGui || up} onClick={() => vuot.nem([dangChon!], true)}>Úp bài</Nut>
            {up ? <Nut onClick={latBai}>Mở bài</Nut> : <Nut disabled={!luotToi || !dangChon || !chanDuoc(dangChon) || dangGui} onClick={() => vuot.nem([dangChon!])}>{!luotToi ? "Chờ tới lượt" : !dangChon ? "Chọn một lá" : !chanDuoc(dangChon) ? "Không chặn được" : lon ? "Chặn!" : "Đánh lá này"}</Nut>}
          </div>
        </>}
      </div>
      </>}
      {ngoi >= 0 || !tv ? <GucTung b={b} /> : null}
      {luotToi && (!chung || xongCanh || tv) && <DenLuot key={chung ? b.an.length : 0} />}
      {het && b.ket && tv && ngoi >= 0 && <KetToi tua={b.ket.hang[0] === toi.id ? (b.ket.trang ? "Tới trắng!" : "Bạn ăn!") : chet ? "Gục tùng" : "Thua rồi"} so={b.ket.thu[toi.id] ?? 0} ghi={b.ket.ghi[toi.id]} />}
      {het && b.ket && !(tv && ngoi >= 0) && (
        <div className="phu-kin ct-ket" role="dialog" aria-label="Kết quả ván">
          <NutCam className="cam-goc" />
          <MatNguoi ai={ai(b.ket.hang[0]).mat} />
          <h2>{ten(b.ket.hang[0])} {b.ket.trang ? "tới trắng!" : b.an.length === VONG_TUNG ? "ăn hết tùng!" : "ăn ván này!"}</h2>
          {b.ket.trang && <><p>{b.ket.trang[0].toUpperCase() + b.ket.trang.slice(1)}</p><div className="ct-bo">{b.tay[b.ket.hang[0]]?.map((l) => <LaBai key={l} la={doc(l)} />)}</div></>}
          <ol>
            {b.ket.hang.map((id) => {
              const cuoi = b.an.length === SO_LA ? b.ra.find((r) => r.ai === id)?.la : null, n = soTung(b, id);
              return (
                <li key={id} data-ghe={id}>
                  <MatNguoi ai={ai(id).mat} /><div><b>{ten(id)}</b><small>{[n ? `${n} tùng` : "", b.ket!.ghi[id]].filter(Boolean).join(", ")}</small></div>
                  {cuoi && <LaBai la={doc(cuoi)} />}<SoHat so={b.ket!.thu[id] ?? 0} dau />
                </li>
              );
            })}
          </ol>
          <VanMoi chu="Ván nữa" />
        </div>
      )}
    </ManHinh>
  );
}
