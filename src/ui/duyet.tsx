"use client";
import { useEffect, useState } from "react";
import { MAN, type Man } from "@/data/mau";
import { MAN_HINH } from "@/screens";
import { DiProvider } from "./bits";

function May({ dau }: { dau: Man }) {
  const [man, di] = useState(dau);
  const [lan, setLan] = useState(0);
  const M = MAN_HINH[man];
  const t = MAN.find((x) => x.id === dau)!;
  return (
    <article className={dau === "tien-len" ? "o-may o-ngang" : "o-may"}>
      <div className={dau === "tien-len" && man === "tien-len" ? "may may-ngang" : "may"}><DiProvider value={di}><M key={lan} /></DiProvider></div>
      <div><h2>{t.ten}</h2><p>{t.xem}</p>
      <button type="button" className="chu-nut" onClick={() => { di(dau); setLan(lan + 1); }}>Về lại màn này</button></div>
    </article>
  );
}

/** Bày cả mười màn để duyệt. Trên điện thoại thì xem từng màn, bấm mũi tên để qua màn kế. */
export function Duyet() {
  const [man, setMan] = useState<Man>("nha");
  useEffect(() => {
    const doc = () => { const h = location.hash.slice(1); if (MAN.some((m) => m.id === h)) setMan(h as Man); };
    doc(); addEventListener("hashchange", doc); return () => removeEventListener("hashchange", doc);
  }, []);
  const di = (m: Man) => { setMan(m); location.hash = m; };
  const i = MAN.findIndex((m) => m.id === man);
  const M = MAN_HINH[man];
  return (
    <main className="duyet">
      <div className="duyet-rong">
        <h1>Trải Chiếu, bản duyệt giao diện</h1>
        <p>Mười màn hình, chạm thử được ngay trong từng khung. Người chơi, bài và số hạt là dữ liệu mẫu.</p>
        <div className="luoi">{MAN.map((m) => <May key={m.id} dau={m.id} />)}</div>
      </div>
      <div className="duyet-hep">
        <nav className="thanh-duyet" aria-label="Chuyển màn duyệt">
          <button type="button" aria-label="Màn trước" onClick={() => di(MAN[(i + MAN.length - 1) % MAN.length].id)}>‹</button>
          <span>{i + 1}/{MAN.length} {MAN[i].ten}</span>
          <button type="button" aria-label="Màn kế" onClick={() => di(MAN[(i + 1) % MAN.length].id)}>›</button>
        </nav>
        <div className="app"><DiProvider value={di}><M key={man} /></DiProvider></div>
      </div>
    </main>
  );
}
