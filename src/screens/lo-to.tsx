"use client";
import { useEffect, useRef, useState } from "react";
import { BongMai, HatDua } from "@/art/do";
import { MatNguoi } from "@/art/nguoi";
import { datTieng, useTieng } from "@/client/am-thanh";
import { usePhong } from "@/client/phong-ctx";
import { cauHo, doc, docSo, moGiong } from "@/client/tho";
import { hangCho, hangDu, NGHI_KEU } from "@/game/lo-to";
import type { XemLT } from "@/game/phong";
import { ManHinh, Nut, SoHat, Thanh, VanMoi } from "@/ui/bits";
import { NutCam } from "@/ui/cam-xuc";
import { KetToi } from "@/ui/tay-cam";

const MAU_VE = [["#ff8fb3", "#a81046"], ["#8fd8a8", "#0b5d45"], ["#ffb27a", "#b5490a"], ["#c6a4ea", "#5b2a6e"], ["#ffd95c", "#a86a00"]];
const kho = (ma: string, van: number) => `tc:ve:${ma}:${van}`;

export function LoTo({ b }: { b: XemLT }) {
  const { x, toi, ai, ten, gui, dangGui, laChu, tv } = usePhong();
  const [dat, setDat] = useState<number[]>(() => { try { return JSON.parse(sessionStorage.getItem(kho(x.ma, b.van)) ?? "[]"); } catch { return []; } });
  const laKeu = b.keu === toi.id || laChu;
  const tieng = useTieng(), [muonDoc, setMuonDoc] = useState(b.keu === toi.id), doTo = muonDoc && tieng && !tv;
  const [sai, setSai] = useState<number | null>(null);
  const daCho = useRef(false);
  useEffect(() => { try { sessionStorage.setItem(kho(x.ma, b.van), JSON.stringify(dat)); } catch { /* bỏ qua */ } }, [dat, x.ma, b.van]);
  const vua = b.daKeu[b.daKeu.length - 1];
  useEffect(() => { if (vua && doTo && b.giaiDoan === "keu") doc(docSo(vua)); }, [vua, doTo, b.giaiDoan]);
  // Vừa ra một con thì khoá nút một nhịp, bấm nhầm hai cái không ra hai con.
  const [nghi, setNghi] = useState(false);
  useEffect(() => { if (!b.daKeu.length) return; setNghi(true); const h = setTimeout(() => setNghi(false), NGHI_KEU); return () => clearTimeout(h); }, [b.daKeu.length]);
  const ve = b.ve, du = ve && hangDu(ve, dat), cho = ve ? hangCho(ve, dat) : [];
  const coCho = cho.length > 0;
  useEffect(() => { if (coCho && b.giaiDoan === "keu" && !daCho.current) { daCho.current = true; void gui({ t: "lt-cho" }); } }, [coCho, b.giaiDoan, gui]);
  const keu = () => { if (doTo) moGiong(); void gui({ t: "lt-keu" }); };
  const bam = (n: number) => {
    if (b.giaiDoan === "ve") return;
    if (!b.daKeu.includes(n)) { setSai(n); return; }
    setSai(null); setDat((d) => (d.includes(n) ? d.filter((y) => y !== n) : [...d, n]));
  };
  const dangVe = b.giaiDoan === "ve", xong = b.giaiDoan === "kinh" || b.giaiDoan === "het";
  const [nhat, dam] = MAU_VE[b.mau];
  const kinh = <Nut className="nut-kinh" disabled={!du || dangGui || xong} onClick={() => gui({ t: "lt-kinh" })}>Kinh!</Nut>;
  const toiKinh = b.kinh.some((k) => k.ai === toi.id);
  return (
    <ManHinh ten="Lô tô" className="chieu chieu-troi lt">
      <Thanh tro="Lô tô" />
      {!tv && <div className="lt-keu">
        <span className="co-go" key={vua} aria-label={vua ? `Con vừa kêu: ${vua}` : "Chưa kêu"}>{vua ?? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7C4 11 3 14 3 17C3 20.500 6.500 22 12 22C17.500 22 21 20.500 21 17C21 14 20 11 17 7ZM7 7H17M8 3L9.500 6.500H14.500L16 3C13.500 4 10.500 4 8 3Z" fill="#A81420" stroke="#A81420" strokeWidth="1.500" strokeLinejoin="round" /></svg>}</span>
        <div>
          <p className="lt-ho" aria-live="polite">{vua ? <>{cauHo(vua, b.van)}… ra con <b>{docSo(vua)}!</b></> : dangVe ? "Coi vé đã vừa ý chưa, chưa thì đổi. Mỗi vé một phần hũ." : "Lắc túi, lắc túi…"}</p>
          <div className="lt-truoc"><MatNguoi ai={ai(b.keu).mat} /><span>{ten(b.keu)} kêu</span>{b.daKeu.slice(-4, -1).reverse().map((n) => <i key={n}>{n}</i>)}
            <button type="button" className="doc-to" aria-pressed={doTo} aria-label="Đọc số thành tiếng" onClick={() => { setMuonDoc(!doTo); if (doTo) return; moGiong(); if (!tieng) datTieng(true); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500H8L13 5V19L8 14.500H4Z" fill="currentColor" stroke="currentColor" strokeWidth="1.600" strokeLinejoin="round" />{doTo ? <path d="M16.500 9C18 10.500 18 13.500 16.500 15M19 6.500C22 9.500 22 14.500 19 17.500" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" /> : <path d="M17 9.500L22 14.500M22 9.500L17 14.500" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" />}</svg></button></div>
        </div>
      </div>}
      {ve ? (
        <div className="ve" role="group" aria-label="Vé lô tô của bạn" style={{ "--ve-nhat": nhat, "--ve-dam": dam } as React.CSSProperties}>
          {[0, 1, 2].map((k) => (
            <div className="ve-khoi" key={k}>
              {ve.slice(k * 3, k * 3 + 3).map((h, r) => h.map((n, c) => n
                ? <button key={`${r}-${c}`} type="button" aria-pressed={dat.includes(n)} aria-label={`Số ${n}`} className={`${du && h.includes(du[0]) ? "du" : ""} ${sai === n ? "sai" : ""} ${cho.includes(n) ? "cho" : ""}`} onClick={() => bam(n)}>{n}{dat.includes(n) && <HatDua />}</button>
                : <span key={`${r}-${c}`} />))}
            </div>
          ))}
        </div>
      ) : <p className="lt-khongve">Ván này chia vé rồi, ván sau bạn vô nhé.</p>}
      <footer className="lt-chan">
        {dangVe ? <>
          <p>Hũ <SoHat so={x.cuoc * b.ghe.length} /></p>
          <div className="hai-nut"><Nut kieu="phu" disabled={!ve || dangGui} onClick={() => gui({ t: "lt-doi-ve" })}>Đổi vé</Nut>{laKeu ? <Nut disabled={dangGui} onClick={keu}>Kêu số</Nut> : <Nut disabled>Chờ kêu</Nut>}</div>
        </> : <>
          <p aria-live="polite">{sai && !b.daKeu.includes(sai) ? `Con ${sai} chưa kêu mà!` : du ? "Đủ hàng rồi, kinh lẹ lên!" : cho.length ? `Đang chờ con ${cho.slice(0, 3).join(", ")}` : <>Hũ <SoHat so={b.hu} /></>}</p>
          {laKeu
            ? <div className="hai-nut"><Nut kieu={du ? "phu" : "chinh"} disabled={b.giaiDoan !== "keu" || dangGui || nghi} onClick={keu}>{b.con ? "Kêu số" : "Hết số, chia hũ"}</Nut>{kinh}</div>
            : kinh}
        </>}
      </footer>
      {tv && b.giaiDoan === "het" && ve && <KetToi tua={toiKinh ? "Kinh!" : b.kinh.length ? `${b.kinh.map((k) => ten(k.ai)).join(", ")} kinh` : "Hết số"} so={(b.phan[toi.id] ?? 0) - x.cuoc} />}
      {xong && b.kinh.length > 0 && !(tv && ve && b.giaiDoan === "het") && (
        <div className="phu-kin kinh" role="dialog" aria-label="Có người kinh">
          <NutCam className="cam-goc" />
          <div className="roi" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <BongMai key={i} className={`r${i}`} mau={i % 3 ? "#FFC61A" : "#FF9DB1"} dam={i % 3 ? "#F29A0E" : "#D81E5B"} />)}</div>
          <div className="kinh-mat">{b.kinh.map((k) => <MatNguoi key={k.ai} ai={ai(k.ai).mat} />)}</div>
          <strong>Kinh!</strong>
          <div className="kinh-hang">{b.kinh[0].hang.map((n) => <i key={n}>{n}</i>)}</div>
          <p>{b.kinh.map((k) => ten(k.ai)).join(", ")} {b.giaiDoan === "het" ? <>{b.kinh.length > 1 ? "mỗi người " : "gom "}<SoHat so={b.phan[b.kinh[0].ai] ?? 0} /></> : "đủ hàng!"}</p>
          {b.giaiDoan === "kinh" && !toiKinh && du ? <Nut disabled={dangGui} onClick={() => gui({ t: "lt-kinh" })}>Mình cũng kinh!</Nut> : b.giaiDoan === "het" ? <VanMoi chu="Ván nữa" /> : <Nut disabled>Coi có ai kinh trùng…</Nut>}
        </div>
      )}
    </ManHinh>
  );
}
