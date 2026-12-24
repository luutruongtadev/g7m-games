"use client";
import { useState } from "react";
import { BongMai, HatDua } from "@/art/do";
import { MatNguoi } from "@/art/nguoi";
import { VE } from "@/data/mau";
import { ManHinh, Nut, SoHat, Thanh } from "@/ui/bits";

const DA_KEU = [70, 11, 38, 52, 24, 2, 73, 47, 64, 4, 85, 22, 33];

export function LoTo() {
  const [dat, setDat] = useState<number[]>(DA_KEU.slice(0, -1));
  const [kinh, setKinh] = useState(false);
  const [sai, setSai] = useState<number | null>(null);
  const hangDu = VE.findIndex((h) => h.filter(Boolean).every((n) => dat.includes(n)));
  const cho = VE.findIndex((h) => h.filter(Boolean).filter((n) => !dat.includes(n)).length === 1);
  const thieu = cho >= 0 ? VE[cho].find((n) => n && !dat.includes(n)) : null;
  const bam = (n: number) => {
    if (!DA_KEU.includes(n)) { setSai(n); return; }
    setSai(null);
    setDat((d) => (d.includes(n) ? d.filter((x) => x !== n) : [...d, n]));
  };
  return (
    <ManHinh ten="Lô tô" className="chieu chieu-troi lt">
      <Thanh tro="Lô tô" />
      <div className="lt-keu">
        <span className="co-go" aria-label="Con vừa kêu: 33">33</span>
        <div>
          <p className="lt-ho">Trèo lên cây bưởi hái hoa, bước xuống vườn cà… ra con <b>ba ba!</b></p>
          <div className="lt-truoc"><MatNguoi ai="ba" /><span>Bà Ngoại kêu</span>{[22, 85, 4].map((n) => <i key={n}>{n}</i>)}</div>
        </div>
      </div>
      <div className="ve" role="group" aria-label="Vé lô tô của bạn">
        {[0, 1, 2].map((k) => (
          <div className="ve-khoi" key={k}>
            {VE.slice(k * 3, k * 3 + 3).map((h, r) => h.map((n, c) => n
              ? <button key={`${r}-${c}`} type="button" aria-pressed={dat.includes(n)} aria-label={`Số ${n}`} className={`${hangDu === k * 3 + r ? "du" : ""} ${sai === n ? "sai" : ""}`} onClick={() => bam(n)}>{n}{dat.includes(n) && <HatDua />}</button>
              : <span key={`${r}-${c}`} />))}
          </div>
        ))}
      </div>
      <footer className="lt-chan">
        <p aria-live="polite">{sai ? `Con ${sai} chưa kêu mà!` : hangDu >= 0 ? "Đủ một hàng rồi, kinh lẹ lên!" : thieu ? `Đang chờ con ${thieu}` : "Chưa hàng nào sắp đủ"}</p>
        <Nut className="nut-kinh" disabled={hangDu < 0} onClick={() => setKinh(true)}>Kinh!</Nut>
      </footer>
      {kinh && (
        <div className="phu-kin kinh" role="dialog" aria-modal="true" aria-label="Bạn kinh">
          <div className="roi" aria-hidden="true">{[8, 24, 41, 60, 76, 91, 15, 52, 84].map((x, i) => <BongMai key={i} className={`r${i}`} mau={i % 3 ? "#FFC61A" : "#FF9DB1"} dam={i % 3 ? "#F29A0E" : "#D81E5B"} />)}</div>
          <MatNguoi ai="anh" />
          <strong>Kinh!</strong>
          <div className="kinh-hang">{VE[hangDu].filter(Boolean).map((n) => <i key={n}>{n}</i>)}</div>
          <p>Bạn đủ hàng đầu tiên, gom hết <SoHat so={60} /></p>
          <Nut onClick={() => { setKinh(false); setDat(DA_KEU.slice(0, -1)); }}>Chơi ván nữa</Nut>
        </div>
      )}
    </ManHinh>
  );
}
