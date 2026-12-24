"use client";
import { BongMai } from "@/art/do";
import { MatNguoi } from "@/art/nguoi";
import { usePhong } from "@/client/phong-ctx";
import type { NguoiXem } from "@/game/phong";
import { Bang, ManHinh, Nut, SoHat } from "@/ui/bits";

/** Một câu kể về người chơi, lấy chuyện đáng nói nhất trong các ván đã chơi. */
function ke(n: NguoiXem): string {
  const d = n.dem;
  const ds: [number, string][] = [
    [d.kinh * 4, `Kinh ${d.kinh} ván lô tô`], [d.chat * 5, `Chặt được ${d.chat} lần`], [d.nguLinh * 5, `Ngũ linh ${d.nguLinh} lần`], [d.xiDach * 4, `Xì dách ${d.xiDach} lần`],
    [d.biChat * 5, `Bị chặt ${d.biChat} lần`], [d.cong * 5, `Cóng ${d.cong} lần`], [(d.chetTung ?? 0) * 3, `Chết tùng ${d.chetTung} lần`], [d.quac * 2, `Quắc ${d.quac} lần`], [d.nhat * 3, `Tới nhất ${d.nhat} ván`], [d.bauCua * 2, `Trúng bầu cua ${d.bauCua} ván`],
  ];
  const [diem, chu] = ds.sort((a, b) => b[0] - a[0])[0];
  return diem ? chu : n.roi ? "Về sớm" : n.lai ? "Chơi hiền" : "Chưa có gì để kể";
}

export function KetSo() {
  const { x, ten, laChu, cucBo, gui, setBang, setNhin, roi } = usePhong();
  const ds = x.nguoi.filter((n) => !n.roi || n.lai).sort((a, b) => b.lai - a.lai);
  const max = Math.max(1, ...ds.map((n) => Math.abs(n.lai))), nhat = ds[0];
  const cuon = () => setBang(
    <Bang ten="Cuốn chiếu?"><p>Cả nhà sẽ nghỉ chơi và mã {x.ma} hết dùng được.</p>
      <div className="bang-nut"><Nut kieu="phu" className="nut-do" onClick={() => { setBang(null); void gui({ t: "cuon-chieu" }); }}>Cuốn chiếu</Nut></div></Bang>);
  return (
    <ManHinh ten="Kết sổ" className="ks">
      <div className="ks-tren">
        <div className="ks-hoa" aria-hidden="true">{[[80, 5, 88], [91, 58, 60], [-5, 72, 84], [22, 58, 46]].map(([l, t, w], i) => <span key={i} style={{ left: `${l}%`, top: `${t}%`, width: w, rotate: `${i * 29}deg` }}><BongMai mau={i % 2 ? "#FFE27A" : "#fff"} dam={i % 2 ? "#F29A0E" : "#FF9DB1"} /></span>)}</div>
        <h1>{nhat.lai > 0 ? <>{ten(nhat.id)}<br />ăn cả chiếu</> : <>Chưa ai<br />ăn ai</>}</h1>
        <MatNguoi ai={nhat.mat} tron={false} className="ks-ba" />
      </div>
      <ol className="ks-ds">
        {ds.map((n) => (
          <li key={n.id}>
            <MatNguoi ai={n.mat} />
            <div><b>{ten(n.id)}</b><small>{ke(n)}</small></div>
            <span className={`ks-thanh ${n.lai < 0 ? "am" : ""}`}><i style={{ width: `${(Math.abs(n.lai) / max) * 50}%` }} /></span>
            <SoHat so={n.lai} dau />
          </li>
        ))}
      </ol>
      <footer className="hai-nut ks-chan">
        {x.dong ? <Nut onClick={roi}>Về nhà</Nut> : <>
          {laChu && !cucBo ? <Nut kieu="phu" onClick={cuon}>Cuốn chiếu</Nut> : <Nut kieu="phu" onClick={roi}>Rời chiếu</Nut>}
          <Nut onClick={() => setNhin("ban")}>Chơi tiếp</Nut>
        </>}
      </footer>
    </ManHinh>
  );
}
