"use client";
import { useEffect, useState } from "react";
import { LaBai, la, type La } from "@/art/do";
import { Ghe, ManHinh, Nut, Thanh } from "@/ui/bits";

const BAC = ["3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A", "2"];
const bac = (l: La) => BAC.indexOf(l.so);

/** Chỉ để gọi tên bộ bài trên nút Đánh. Luật chặn bài sẽ nằm ở phần code game. */
function goiTen(ds: La[]): string | null {
  const n = ds.length;
  if (n === 0) return null;
  const s = ds.map(bac).sort((a, b) => a - b);
  if (s.every((x) => x === s[0])) return n === 1 ? "1 lá" : n === 2 ? "đôi" : n === 3 ? "ba con" : "tứ quý";
  if (n >= 3 && s[n - 1] < 12 && s.every((x, i) => i === 0 || x === s[i - 1] + 1)) return `sảnh ${n} lá`;
  if (n >= 6 && n % 2 === 0 && s[n - 1] < 12 && s.every((x, i) => x === s[0] + (i >> 1))) return `${n / 2} đôi thông`;
  return null;
}

const BAI_BA = ["3b", "4c", "5r", "6h"];
const BAI_CHI = ["5b", "6r", "7c", "8h"];

/** Bàn tiến lên luôn nằm ngang. Máy đang cầm dọc (hoặc khoá xoay) thì cả bàn tự quay 90 độ, xem .khung-ngang. */
export function TienLen() {
  const [tay, setTay] = useState(["3c", "4b", "4r", "7r", "9b", "10r", "Jc", "Qh", "Kb", "Kr", "Ar", "2b", "2h"]);
  const [chon, setChon] = useState<string[]>(["9b", "10r", "Jc", "Qh"]);
  const [danh, setDanh] = useState<string[] | null>(null);
  const [bo, setBo] = useState(false);
  const [nhac, setNhac] = useState(true);
  useEffect(() => { const t = setTimeout(() => setNhac(false), 2600); return () => clearTimeout(t); }, []);
  const ten = goiTen(chon.map(la));
  // Bản mẫu chỉ có một thế bài: phải ra sảnh 4 lá lớn hơn 8 cơ.
  const chan = ten === "sảnh 4 lá" && Math.max(...chon.map((x) => bac(la(x)))) > bac(la("8h"));
  const xong = !!danh || bo;
  const bam = (x: string) => !xong && setChon((c) => (c.includes(x) ? c.filter((y) => y !== x) : [...c, x]));
  const danhBai = () => {
    const b = [...chon].sort((a, c) => bac(la(a)) - bac(la(c)));
    setDanh(b); setTay((t) => t.filter((x) => !b.includes(x))); setChon([]);
  };
  return (
    <div className="khung-ngang">
      <ManHinh ten="Tiến lên" className="chieu chieu-la tl">
        <Thanh tro="Tiến lên" />
        <div className="tl-tren"><Ghe ai="chi" phu={danh ? "9 lá" : "9 lá, vừa đánh sảnh 4"}><SoLa /></Ghe></div>
        <div className="tl-ban">
          <Ghe ai="bo" phu="9 lá" dang={xong}><SoLa /></Ghe>
          <div className="tl-giua">
            <div className="tl-cu" aria-hidden="true">{(danh ? BAI_CHI : BAI_BA).map((x) => <LaBai key={x} la={la(x)} />)}</div>
            <div className="tl-moi" key={danh ? "toi" : "chi"}>{(danh ?? BAI_CHI).map((x) => <LaBai key={x} la={la(x)} />)}</div>
          </div>
          <Ghe ai="ti" phu="13 lá, bỏ lượt"><SoLa /></Ghe>
        </div>
        <div className="tl-luot">
          <Nut kieu="phu" disabled={xong} onClick={() => { setBo(true); setChon([]); }}>{bo ? "Đã bỏ" : "Bỏ lượt"}</Nut>
          <div>
            <b aria-live="polite">{danh ? `Bạn đánh ${goiTen(danh.map(la))}, tới lượt Ba` : bo ? "Tới lượt Ba" : "Tới lượt bạn"}</b>
            {!xong && <span className="dong-ho" role="timer" aria-label="Còn 12 giây"><i /><em>12<span> giây</span></em></span>}
            {!xong && <button type="button" className="chu-nut" onClick={() => setChon([])} disabled={!chon.length}>Bỏ chọn</button>}
          </div>
          <Nut disabled={!chan || xong} onClick={danhBai}>{xong ? "Chờ chút" : chan ? `Đánh ${ten}` : ten ? "Không chặn được" : chon.length ? "Chưa thành bộ" : "Chọn bài"}</Nut>
        </div>
        <div className="tay" role="group" aria-label={`Bài của bạn, ${tay.length} lá`}>
          {tay.map((x) => <button key={x} type="button" aria-pressed={chon.includes(x)} onClick={() => bam(x)}><LaBai la={la(x)} /></button>)}
        </div>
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

const SoLa = () => <span className="so-la-con"><LaBai up /><LaBai up /></span>;
