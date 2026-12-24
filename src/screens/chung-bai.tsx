"use client";
import { useEffect, useState } from "react";
import { LaBai, la as doc } from "@/art/do";
import { MatNguoi } from "@/art/nguoi";
import { usePhong } from "@/client/phong-ctx";
import { useVuot } from "@/client/vuot";
import { deDuoc, GIAY_CT, GIAY_SO, lonNhat, SO_LA, tenLa, VONG_TUNG, xepCT } from "@/game/cat-te";
import type { XemCT } from "@/game/phong";
import { DongHo, MatGio, Nut } from "@/ui/bits";

/** Chỗ ngồi quanh chiếu theo chiều kim đồng hồ, tính từ người bên trái mình. */
const CHO: string[][] = [[], ["tren"], ["trai", "phai"], ["trai", "tren", "phai"], ["trai", "tren", "phai", "duoi"]];

/** Lá cuối: đang úp thì thấy lưng, sổ thì lật qua. */
function LatLa({ la }: { la?: string | null }) {
  return <span className={`lat ${la ? "mo" : ""}`}><span><LaBai up /></span><span>{la && <LaBai la={doc(la)} />}</span></span>;
}

/** Hai vòng cuối của cát tê: chưng rồi sổ. Bài của mình nằm ngay trước mặt, bài mọi người nằm quanh chiếu. */
export function ChungBai({ b, khac }: { b: XemCT; khac: string[] }) {
  const { toi, ai, ten, gui, dangGui, tv, nhacNho, up, latBai } = usePhong();
  const [chon, setChon] = useState<string | null>(null);
  const so = b.an.length > VONG_TUNG, gom = b.giaiDoan === "gom", cho = b.giaiDoan === "chung";
  const dua = b.an.length === VONG_TUNG ? b.ra : b.chung ?? [], cuoi = so ? b.ra : [];
  const lonDua = lonNhat(dua), lonCuoi = lonNhat(cuoi);
  const giu = b.an[VONG_TUNG] ?? lonDua?.ai ?? b.an[VONG_TUNG - 1], an = lonCuoi?.ai;
  const quanh = khac.filter((id) => !b.chet.includes(id)), nghi = b.ghe.filter((id) => b.chet.includes(id));
  const conToi = b.ghe.includes(toi.id) && !b.chet.includes(toi.id), luotToi = b.luot === toi.id, gio = { han: b.han, tong: (so ? GIAY_SO : GIAY_CT) / 1000 };
  const tay = b.tay[toi.id] ?? [], duaToi = dua.find((r) => r.ai === toi.id)?.la, cuoiToi = cuoi.find((r) => r.ai === toi.id)?.la;
  const bai = xepCT([duaToi, cuoiToi, ...tay].filter((l): l is string => !!l));

  const dangChon = so ? tay[0] : chon && tay.includes(chon) ? chon : null;
  const gianh = (l: string) => !lonDua || deDuoc(l, lonDua.la);
  const danh = async (la: string) => { const xong = await gui({ t: "ct-danh", la, up: false }); if (xong) setChon(null); return xong; };
  const vuot = useVuot({ mo: !up && !so, chon: (l) => (tay.includes(l) ? [l] : []), danh: async ([l]) => { if (!luotToi) { nhacNho("Chờ tới lượt"); return false; } return danh(l); }, up: async () => { nhacNho(luotToi ? "Chưng bài phải đưa lá ra, không úp được" : "Chờ tới lượt"); return false; } });
  // Có người vừa giành được quyền chưng thì hô lên một tiếng.
  const giua = cho ? null : gom ? (so ? `${ten(an!)} ăn ván!` : `${ten(giu)} giữ chưng`)
    : dua.length > 1 && dua[dua.length - 1].ai === giu ? `${ten(giu)} giành chưng!` : null;
  const loi = gom || cho ? "" : luotToi ? (so ? "Tới bạn sổ bài" : !lonDua ? "Bạn chưng trước" : up ? "Tới lượt bạn" : tay.some(gianh) ? "Giành được!" : "Không giành được") : b.luot ? `Chờ ${ten(b.luot)}${so ? " sổ bài" : ""}` : "";
  const them = !conToi ? (b.chet.includes(toi.id) ? "Bạn chết tùng, ván sau gỡ" : "Bạn ngồi xem ván này")
    : so ? (gom ? "" : giu === toi.id ? "Bạn giữ quyền chưng" : "Lá cuối của bạn sẽ tự lật theo") : duaToi ? "Giữ lại lá này để sổ"
    : lonDua && (up || tay.some(gianh)) ? `Cần lá lớn hơn ${tenLa(lonDua.la)}` : "Đưa ra một lá, giữ lại một lá";
  return (
    <>
      {!tv && <><div className="cb-dau"><h2>{so ? "Sổ bài" : "Chưng bài"}</h2>
        {nghi.length > 0 && <p aria-label={`Chết tùng: ${nghi.map(ten).join(", ")}`}>{nghi.map((id) => <MatNguoi key={id} ai={ai(id).mat} />)}<span>chết tùng</span></p>}</div>
      <div className={`cb-ban ${quanh.length > 3 ? "bon" : ""} ${so && gom ? "cb-so" : ""}`}>
        {quanh.map((id, i) => {
          const l = dua.find((r) => r.ai === id)?.la, c = cuoi.find((r) => r.ai === id)?.la;
          return (
            <div key={id} className={`cb-ghe cb-${CHO[quanh.length][i]} ${b.luot === id ? "dang" : ""} ${giu === id ? "giu" : ""}`}>
              <div className="cb-bai">
                <span key={l ?? "up"} className={l ? `ra ${!so && lonDua?.ai === id ? "lon" : ""}` : ""}>{l ? <LaBai la={doc(l)} /> : <LaBai up />}</span>
                <span className={an === id ? "lon" : ""}><LatLa la={c} /></span>
              </div>
              <div className="cb-ten"><MatGio ghe={id} mat={ai(id).mat} gio={b.luot === id && gio} /><span><b>{ten(id)}</b>{!cho && giu === id && <em>giữ chưng</em>}</span></div>
            </div>
          );
        })}
        {giua && <p key={giua} className="cb-ho" role="status">{giua}</p>}
      </div></>}
      <div className="ct-toi">
        <div className="ct-nhac">
          <div><b aria-live="polite">{loi}</b><small>{them}</small></div>
          {luotToi && <DongHo key={b.an.length} {...gio} />}
        </div>
        {conToi && <>
          <div className={`cb-tay ${so && gom ? "cb-so" : ""}`} {...vuot.khay} role="group" aria-label="Hai lá của bạn">
            {bai.map((l) => {
              const ra = l === duaToi || l === cuoiToi, lon = l === duaToi ? !so && lonDua?.ai === toi.id : l === cuoiToi && an === toi.id;
              return <button key={l} type="button" data-la={l} className={`${ra ? "ra" : vuot.lop(l)} ${lon ? "lon" : ""} ${l === duaToi && so ? "cu" : ""}`} aria-pressed={!ra && dangChon === l && !so} disabled={ra || so || !!duaToi} onClick={() => setChon(dangChon === l ? null : l)}><LaBai la={doc(l)} up={up && !ra} /></button>;
            })}
          </div>
          {up && !so && tay.length > 0 ? <Nut onClick={latBai}>Mở bài</Nut> : <Nut disabled={!luotToi || !dangChon || dangGui} onClick={() => vuot.nem([dangChon!])}>{!luotToi ? (gom || cho ? (so ? "Hết bài" : "Chờ chút") : so ? "Chờ sổ bài" : "Chờ tới lượt") : so ? "Sổ!" : !dangChon ? "Chọn một lá để đưa ra" : !lonDua ? "Chưng lá này" : gianh(dangChon) ? "Giành chưng!" : "Đưa ra lá này"}</Nut>}
        </>}
      </div>
    </>
  );
}

/** Màn đổi cảnh: hai tấm chiếu đỏ khép lại, hô "Chưng bài" rồi mở ra. Chạy hết dù máy chủ đã qua lượt, và không chạy lại khi vào lại giữa chừng. */
export function DoiCanh({ b, xong }: { b: XemCT; xong: (x: true) => void }) {
  const { ai, ten } = usePhong();
  const [hien, setHien] = useState(b.giaiDoan === "chung");
  useEffect(() => { if (!hien) return xong(true); navigator.vibrate?.([50, 60, 50, 60, 140]); const h = setTimeout(() => setHien(false), 3_000); return () => clearTimeout(h); }, [hien, xong]);
  if (!hien) return null;
  return (
    <div className="doi-canh" role="status">
      <i /><i />
      <div>
        <p>Còn {SO_LA - VONG_TUNG} lá</p>
        <strong>Chưng<br />bài</strong>
        <span>{b.ghe.filter((id) => !b.chet.includes(id)).map((id) => <MatNguoi key={id} ai={ai(id).mat} />)}</span>
        <p>{ten(b.an[VONG_TUNG - 1])} chưng trước</p>
      </div>
    </div>
  );
}
