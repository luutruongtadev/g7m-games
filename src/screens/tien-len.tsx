"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { LaBai, la } from "@/art/do";
import { MatNguoi } from "@/art/nguoi";
import { usePhong } from "@/client/phong-ctx";
import { useVuot } from "@/client/vuot";
import type { XemTL } from "@/game/phong";
import { chanDuoc, GIAY_LUOT, lietKe, nhanBo, tenBo } from "@/game/tien-len";
import { ChoXong, VuaToi } from "./toi-nhat";
import { NutCam } from "@/ui/cam-xuc";
import { KetToi } from "@/ui/tay-cam";
import { BaiNho, DenLuot, DongHo, Ghe, ManHinh, Nut, SoHat, Thanh, VanMoi } from "@/ui/bits";

let daNhac = false;

/** Bàn tiến lên luôn nằm ngang. Máy đang cầm dọc (hoặc khoá xoay) thì cả bàn tự quay 90 độ, xem .khung-ngang. */
export function TienLen({ b }: { b: XemTL }) {
  const { x, toi, ai, ten, gui, dangGui, tv, nhacNho, up, latBai } = usePhong();
  const [chon, setChon] = useState<string[]>([]);
  const [nhac, setNhac] = useState(!daNhac);
  useEffect(() => { daNhac = true; const t = setTimeout(() => setNhac(false), 2600); return () => clearTimeout(t); }, []);
  const ngoi = b.ghe.indexOf(toi.id), tay = b.tay[toi.id] ?? [], het = b.giaiDoan === "het";
  // Ghế xếp theo chiều đánh: trái, trên, phải, rồi tới mình. Người xem thì ghế cuối nằm ở hàng dưới.
  const vong = ngoi >= 0 ? b.ghe.map((_, k) => b.ghe[(ngoi + k + 1) % b.ghe.length]).slice(0, -1) : b.ghe;
  const [trai, tren, phai, duoi] = vong.length === 1 ? [null, vong[0]] : vong.length === 2 ? [vong[0], null, vong[1]] : vong;
  const luotToi = b.luot === toi.id && !het;
  // Có người vừa hết bài thì diễn một chút, kể cả khi ván xong ngay lúc đó: bảng kết quả chờ diễn xong mới hiện.
  const hang = b.xong.indexOf(toi.id);
  const [soXong, setSoXong] = useState(b.xong.length);
  const [vua, setVua] = useState<{ ai: string; hang: number } | null>(null);
  if (b.xong.length !== soXong) {
    setSoXong(b.xong.length);
    if (hang >= soXong && (hang === 0 || !het)) setVua({ ai: toi.id, hang }); else if (soXong === 0 && !het) setVua({ ai: b.xong[0], hang: 0 });
  }
  useEffect(() => { if (!vua) return; if (vua.ai === toi.id) navigator.vibrate?.(vua.hang ? 60 : [40, 50, 160]); const t = setTimeout(() => setVua(null), 2_400); return () => clearTimeout(t); }, [vua, toi.id]);

  const dangChon = chon.filter((l) => tay.includes(l));
  const cu = b.ban?.bo ?? null;
  const conChoi = ngoi >= 0 && tay.length > 0 && !b.cong.includes(toi.id) && !het;
  const xet = (la: string[]) => {
    const bo = nhanBo(la), chatNgang = !luotToi && conChoi && bo?.kieu === "thong" && bo.dai >= 4 && !!cu && b.ban!.ai !== toi.id && cu.kieu !== "sanh" && chanDuoc(bo, cu);
    const duoc = !!bo && chanDuoc(bo, cu) && (luotToi || chatNgang) && (!b.phaiCo || la.includes(b.phaiCo));
    return { duoc, chu: duoc ? (cu && bo.kieu !== cu.kieu ? "Chặt!" : `Đánh ${tenBo(bo)}`) : !la.length ? "Chọn bài" : !bo ? "Chưa thành bộ" : luotToi && b.phaiCo && !la.includes(b.phaiCo) ? "Phải có lá nhỏ nhất" : luotToi ? "Không chặn được" : "Chờ tới lượt" };
  };
  const { duoc, chu: chuNut } = xet(dangChon);
  const danh = async (la: string[]) => {
    const k = xet(la); if (!k.duoc) { setChon(la); nhacNho(k.chu); return false; }
    const xong = await gui({ t: "tl-danh", la }); if (xong) setChon([]); return xong;
  };
  const vuot = useVuot({ mo: tv && conChoi && !up, chon: (l) => (dangChon.includes(l) ? dangChon : [...dangChon, l]), danh });
  const bi = luotToi && !!cu && !lietKe(tay, cu).length;

  const hangToi = b.ket ? b.ket.hang.indexOf(toi.id) : -1;
  const tuaToi = !b.ket ? "" : b.ket.trang ? (b.ket.trang.ai === toi.id ? "Tới trắng!" : "Thua tới trắng") : b.cong.includes(toi.id) ? "Cóng!" : hangToi === 0 ? "Tới nhất!" : hangToi === b.ghe.length - 1 ? "Về bét" : ["", "Về nhì", "Về ba"][hangToi];
  const tua = !b.ket ? "" : b.ket.trang ? `${ten(b.ket.trang.ai)} tới trắng, ${b.ket.trang.ten}!` : `${ten(b.ket.hang[0])} tới nhất!`;
  const ghe = (id: string | null | undefined) => id && (
    <Ghe n={ai(id)} la={b.soLa[id]} gio={b.luot === id && { han: b.han, tong: GIAY_LUOT / 1000 }} phu={
      b.xong.includes(id) ? ["Tới nhất", "Về nhì", "Về ba"][b.xong.indexOf(id)] : b.cong.includes(id) ? "Cóng" : b.soLa[id] === 1 ? <strong>Báo 1 lá!</strong>
        : `${b.soLa[id]} lá${ai(id).vang ? ", đang vắng" : b.boLuot.includes(id) ? ", bỏ lượt" : b.ban?.ai === id ? ", vừa đánh" : ""}`} />
  );
  return (
    <div className="khung-ngang">
      <ManHinh ten="Tiến lên" className="chieu chieu-la tl">
        <Thanh tro="Tiến lên" />
        {!tv && <><div className="tl-tren">{ghe(tren)}</div>
        <div className="tl-ban">
          <div>{ghe(trai)}</div>
          <div className="tl-giua">
            {b.ban ? <>
              {b.cu && <div className="tl-cu" aria-hidden="true" style={{ "--n": b.cu.la.length } as CSSProperties}>{b.cu.la.map((l) => <LaBai key={l} la={la(l)} />)}</div>}
              <div className="tl-moi" key={b.ban.bo.la.join()} style={{ "--n": b.ban.bo.la.length } as CSSProperties}>{b.ban.bo.la.map((l) => <LaBai key={l} la={la(l)} />)}</div>
            </> : !het && <p className="tl-trong">{b.luot === toi.id ? (b.phaiCo ? "Bạn có lá nhỏ nhất, đi trước!" : "Bạn đi trước, đánh gì cũng được") : `${b.luot ? ten(b.luot) : ""} đi trước`}</p>}
          </div>
          <div>{ghe(phai)}</div>
        </div></>}
        {hang >= 0 && !tay.length ? <ChoXong b={b} hang={hang} dangDien={vua?.ai === toi.id} /> : ngoi >= 0 ? <>
          <div className="tl-luot">
            <Nut kieu="phu" disabled={!luotToi || !cu || dangGui} onClick={async () => { if (await gui({ t: "tl-bo" })) setChon([]); }}>Bỏ lượt</Nut>
            <div>
              <b aria-live="polite">{luotToi ? (bi && !up ? "Không đỡ được rồi" : "Tới lượt bạn") : b.luot ? `Chờ ${ten(b.luot)}` : ""}</b>
              {luotToi && <DongHo han={b.han} tong={GIAY_LUOT / 1000} />}
              {dangChon.length > 0 && !up && <button type="button" className="chu-nut" onClick={() => setChon([])}>Bỏ chọn</button>}
            </div>
            {up ? <Nut onClick={latBai}>Mở bài</Nut> : <Nut disabled={!duoc || dangGui} onClick={() => vuot.nem(dangChon)}>{chuNut}</Nut>}
          </div>
          <div className="tay" {...vuot.khay} role="group" aria-label={`Bài của bạn, ${tay.length} lá`}>
            {tay.map((l) => <button key={l} type="button" data-la={l} className={vuot.lop(l)} aria-pressed={chon.includes(l)} onClick={() => setChon((c) => (c.includes(l) ? c.filter((y) => y !== l) : [...c, l]))}><LaBai la={la(l)} up={up} /></button>)}
          </div>
        </> : <div className="tl-xem">{!tv && ghe(duoi)}<p>Ván này chia bài rồi, ván sau bạn vô nhé.</p></div>}
        {luotToi && !vua && <DenLuot />}
        {vua && (!tv || vua.ai === toi.id) && <VuaToi key={vua.ai} {...vua} />}
        {het && b.ket && !vua && tv && ngoi >= 0 && <KetToi tua={tuaToi} so={b.ket.thu[toi.id] ?? 0} ghi={b.ket.ghi[toi.id]} />}
        {het && b.ket && !vua && !(tv && ngoi >= 0) && (
          <div className="phu-kin tl-ket" role="dialog" aria-label="Kết quả ván">
            <NutCam className="cam-goc" />
            <h2 style={{ "--dai": tua.length } as CSSProperties}>{tua}</h2>
            <ol>
              {b.ket.hang.map((id, i) => (
                <li key={id} data-ghe={id} className={i === 0 ? "nhat" : ""}>
                  <MatNguoi ai={ai(id).mat} /><b>{ten(id)}</b><SoHat so={b.ket!.thu[id] ?? 0} dau />
                  <small>{b.ket!.ghi[id] ?? (b.ket!.trang ? "" : i === 0 ? "Nhất" : i === b.ghe.length - 1 ? "Bét" : ["", "Nhì", "Ba"][i])}</small>
                  {!!b.tay[id]?.length && <BaiNho tay={b.tay[id]} heo />}
                </li>
              ))}
            </ol>
            <VanMoi chu="Ván nữa" />
          </div>
        )}
      </ManHinh>
      {nhac && (
        <p className="nhac-xoay">
          <svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="3.600" strokeLinecap="round" strokeLinejoin="round"><rect x="7" y="5" width="17" height="30" rx="3.500" /><path d="M31 15C38 17 42 23 41 31M41 31L36.500 26M41 31L45 25.500" /><path d="M29 41H42" /></g></svg>
          Cầm ngang máy
        </p>
      )}
    </div>
  );
}
