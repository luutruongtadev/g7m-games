"use client";
import { useState } from "react";
import { LaBai, la } from "@/art/do";
import { MatNguoi } from "@/art/nguoi";
import { Ghe, ManHinh, Nut, SoHat, Thanh } from "@/ui/bits";

const CHO_RUT = ["4b", "3r", "8c", "Jr"];

/** Tính điểm để hiện số lớn trên bàn. Át tính 1, 10 hoặc 11 khi có từ ba lá trở xuống. */
function diem(ds: string[]) {
  const s = ds.map((x) => la(x).so);
  let t = s.filter((x) => x !== "A").reduce((a, x) => a + ("JQK".includes(x) ? 10 : +x), 0);
  let at = s.length - s.filter((x) => x !== "A").length;
  for (; at > 0; at--) {
    const thu = ds.length <= 3 ? [11, 10, 1] : [1];
    t += thu.find((v) => t + v + (at - 1) <= 21) ?? 1;
  }
  return t;
}

export function XiDach() {
  const [bai, setBai] = useState(["6h", "7c"]);
  const [dan, setDan] = useState(false);
  const d = diem(bai);
  const quac = d > 21;
  const linh = !quac && bai.length === 5;
  const mo = dan || quac || linh;
  const cai = diem(["Kb", "8h"]);
  const tinh = quac ? "Quắc!" : linh ? "Ngũ linh!" : d < 16 ? "Chưa đủ tuổi, rút thêm" : "Đủ tuổi, dằn được rồi";
  const kq = quac ? "Thua nhà cái" : linh || d > cai ? "Ăn nhà cái" : d === cai ? "Huề" : "Thua nhà cái";
  const an = kq === "Huề" ? 0 : kq === "Ăn nhà cái" ? 20 : -20;
  return (
    <ManHinh ten="Xì dách" className="chieu chieu-sen xd">
      <Thanh tro="Xì dách" />
      <div className="xd-cai">
        <MatNguoi ai="bo" />
        <div><b>Ba làm cái</b><span>{mo ? `Lật bài, ${cai} điểm` : "Chờ mọi người rút xong"}</span></div>
        <div className="xd-bai-cai"><LaBai la={la("Kb")} up={!mo} /><LaBai la={la("8h")} up={!mo} /></div>
      </div>
      <div className="xd-tu">
        <Ghe ai="me" phu={mo ? "20 điểm" : "Dằn, 3 lá"}><Up n={3} /></Ghe>
        <Ghe ai="ti" phu="Quắc!"><Up n={4} /></Ghe>
        <Ghe ai="na" phu={mo ? "19 điểm" : "Đang nghĩ"} dang={!mo}><Up n={2} /></Ghe>
        <Ghe ai="chi" phu={mo ? "16 điểm" : "Chờ, 2 lá"}><Up n={2} /></Ghe>
      </div>
      <div className="xd-toi">
        <div className="xd-diem" aria-live="polite">
          <strong className={quac ? "quac" : ""}>{d}</strong>
          <div><b>{mo ? kq : tinh}</b><span>{mo ? <><SoHat so={an} dau /> {quac ? "Quắc mất rồi" : linh ? "Ngũ linh, năm lá không quắc" : `${d} so với ${cai}`}</> : <>Đặt <SoHat so={20} /></>}</span></div>
        </div>
        <div className="xd-tay">{bai.map((x) => <LaBai key={x} la={la(x)} />)}</div>
        <div className="hai-nut">
          {mo ? <Nut onClick={() => { setBai(["6h", "7c"]); setDan(false); }}>Chia ván mới</Nut> : <>
            <Nut kieu="phu" disabled={d < 16} onClick={() => setDan(true)}>Dằn</Nut>
            <Nut onClick={() => setBai((b) => [...b, CHO_RUT[b.length - 2]])}>Rút thêm</Nut>
          </>}
        </div>
      </div>
    </ManHinh>
  );
}

function Up({ n }: { n: number }) {
  return <span className="so-la-con">{Array.from({ length: Math.min(n, 3) }, (_, i) => <LaBai key={i} up />)}</span>;
}
