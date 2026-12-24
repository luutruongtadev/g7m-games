"use client";
import { useState } from "react";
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

export function TienLen() {
  const [tay, setTay] = useState(["3c", "4b", "4r", "9b", "10r", "Jc", "Qh", "Ar", "2b", "2h"]);
  const [chon, setChon] = useState<string[]>(["9b", "10r", "Jc", "Qh"]);
  const [danh, setDanh] = useState<string[] | null>(null);
  const [bo, setBo] = useState(false);
  const ten = goiTen(chon.map(la));
  const xong = !!danh || bo;
  const giua = Math.ceil(tay.length / 2);
  const bam = (x: string) => !xong && setChon((c) => (c.includes(x) ? c.filter((y) => y !== x) : [...c, x]));
  const ra = danh ?? ["5b", "6r", "7c", "8h"];
  return (
    <ManHinh ten="Tiến lên" className="chieu chieu-la tl">
      <Thanh tro="Tiến lên" />
      <div className="tl-doi-thu">
        <Ghe ai="bo" phu="8 lá"><SoLa n={8} /></Ghe>
        <Ghe ai="chi" phu="5 lá"><SoLa n={5} /></Ghe>
        <Ghe ai="ti" phu={<strong>Báo 1 lá!</strong>} dang={xong}><SoLa n={1} /></Ghe>
      </div>
      <div className="tl-giua">
        <div className="tl-cu" aria-hidden="true">{(danh ? ["5b", "6r", "7c", "8h"] : ["3b", "4c", "5r", "6h"]).map((x) => <LaBai key={x} la={la(x)} />)}</div>
        <div className="tl-moi" key={danh ? "toi" : "chi"}>{ra.map((x) => <LaBai key={x} la={la(x)} />)}</div>
        <p>{danh ? `Bạn đánh ${goiTen(danh.map(la))}` : "Chị Hai đánh sảnh 4 lá"}</p>
      </div>
      <div className="tl-toi">
        <div className="tl-luot">
          <b>{xong ? "Tới lượt Cu Tí" : "Tới lượt bạn"}</b>
          {!xong && <span className="dong-ho" role="timer" aria-label="Còn 12 giây"><i /><em>12 giây</em></span>}
          <button type="button" className="chu-nut" onClick={() => setChon([])} disabled={!chon.length || xong}>Bỏ chọn</button>
        </div>
        {[tay.slice(0, giua), tay.slice(giua)].map((h, i) => (
          <div className="tay" key={i}>
            {h.map((x) => <button key={x} type="button" aria-pressed={chon.includes(x)} onClick={() => bam(x)}><LaBai la={la(x)} /></button>)}
          </div>
        ))}
        <div className="hai-nut">
          <Nut kieu="phu" disabled={xong} onClick={() => { setBo(true); setChon([]); }}>{bo ? "Đã bỏ" : "Bỏ lượt"}</Nut>
          <Nut disabled={!ten || xong} onClick={() => { const b = [...chon].sort((a, c) => bac(la(a)) - bac(la(c))); setDanh(b); setTay((t) => t.filter((x) => !b.includes(x))); setChon([]); }}>
            {xong ? "Chờ chút" : ten ? `Đánh ${ten}` : chon.length ? "Chưa thành bộ" : "Chọn bài"}
          </Nut>
        </div>
      </div>
    </ManHinh>
  );
}

function SoLa({ n }: { n: number }) {
  return <span className="so-la-con">{n > 1 && <LaBai up />}<LaBai up /></span>;
}
