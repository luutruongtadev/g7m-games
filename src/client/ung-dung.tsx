"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { HoSo, Tro } from "@/game/kieu";
import { Chieu } from "@/screens/chieu";
import { TaoLiXi, XemLiXi } from "@/screens/li-xi";
import { Nha } from "@/screens/nha";
import { San } from "@/screens/san";
import { Vao } from "@/screens/vao";
import { moTieng } from "./am-thanh";
import { boGhe, docGhe, docHoSoMay, ghiHoSoMay, KenhMang, KenhMay, LoiMang, taoOnline, vaoOnline, type Kenh } from "./kenh";

/** `may`: chơi với máy. `sua`: chỉ sửa tên và mặt. `ma` có giá trị (kể cả rỗng) là đang nhập mã. */
export type Trang = { t: "nha" } | /** Các chiếu đang mở, để chọn. */ { t: "san" } | { t: "vao"; ma?: string; tro?: Tro; may?: boolean; sua?: boolean } | { t: "chieu"; ma: string } | { t: "li-xi"; ma?: string };
type Ud = {
  di: (t: Trang) => void; hoSo: HoSo | null; luuHoSo: (h: HoSo) => void; cucBo: boolean;
  trai: (tro?: Tro, hoSo?: HoSo) => Promise<void>; vao: (ma: string, hoSo: HoSo) => Promise<void>; dangTrai: boolean; loi: string | null; troMay: Tro;
};
const Ctx = createContext<Ud | null>(null);
export const useUngDung = () => useContext(Ctx)!;

/** Toàn bộ app. `cucBo` là bản chơi thử không có máy chủ, chỉ chơi với máy. */
export function UngDung({ trang, di, cucBo = false }: { trang: Trang; di: (t: Trang) => void; cucBo?: boolean }) {
  const [hoSo, setHoSo] = useState<HoSo | null>(null);
  const [san, setSan] = useState(false);
  const [dangTrai, setDangTrai] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const [troMay, setTroMay] = useState<Tro>("tien-len");
  useEffect(() => { setHoSo(docHoSoMay()); setSan(true); }, []);
  useEffect(moTieng, []);
  // Quét lại mã của chiếu đang ngồi thì vào thẳng, khỏi khai tên lần nữa.
  const maVao = trang.t === "vao" ? trang.ma : undefined;
  useEffect(() => { if (maVao && docGhe(maVao)) di({ t: "chieu", ma: maVao }); }, [maVao, di]);
  const luuHoSo = useCallback((h: HoSo) => { ghiHoSoMay(h); setHoSo(h); }, []);
  const trai = useCallback(async (tro: Tro = "tien-len", h: HoSo | null = hoSo) => {
    setTroMay(tro); setLoi(null);
    if (cucBo) return di({ t: "chieu", ma: "may" });
    setDangTrai(true);
    try { di({ t: "chieu", ma: await taoOnline(h!, tro) }); } catch (e) { setLoi((e as LoiMang).message); di({ t: "nha" }); } finally { setDangTrai(false); }
  }, [cucBo, di, hoSo]);
  const vao = useCallback(async (ma: string, h: HoSo) => { await vaoOnline(ma, h); di({ t: "chieu", ma }); }, [di]);
  const c = useMemo<Ud>(() => ({ di, hoSo, luuHoSo, cucBo, trai, vao, dangTrai, loi, troMay }), [di, hoSo, luuHoSo, cucBo, trai, vao, dangTrai, loi, troMay]);
  return (
    <main className="app"><Ctx.Provider value={c}>
      {trang.t === "nha" ? <Nha /> : !san ? null : trang.t === "san" ? <San /> : trang.t === "vao" ? <Vao key={trang.ma} {...trang} /> : trang.t === "chieu" ? <MoChieu key={trang.ma} ma={trang.ma} />
        : trang.ma ? <XemLiXi key={trang.ma} ma={trang.ma} lui={() => di({ t: "nha" })} taoMoi={() => di({ t: "li-xi" })} /> : <TaoLiXi lui={() => di({ t: "nha" })} xong={(ma) => di({ t: "li-xi", ma })} />}
    </Ctx.Provider></main>
  );
}

function MoChieu({ ma }: { ma: string }) {
  const { di, hoSo, troMay } = useUngDung();
  const [kenh, setKenh] = useState<Kenh | null>(null);
  const laMay = ma === "may";
  useEffect(() => {
    if (laMay) return setKenh(new KenhMay(hoSo ?? { ten: "Cậu Út", mat: "anh", dep: "ngang" }, troMay));
    const g = docGhe(ma);
    if (g) setKenh(new KenhMang(ma, g)); else di({ t: "vao", ma });
    // Chỉ mở kênh một lần cho mỗi mã.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ma]);
  const roi = useCallback(async () => {
    if (!laMay) { await kenh?.gui({ t: "roi" }).catch(() => {}); boGhe(ma); }
    di({ t: "nha" });
  }, [di, kenh, laMay, ma]);
  return kenh && <Chieu kenh={kenh} cucBo={laMay} roi={roi} boGhe={() => boGhe(ma)} ma={ma} />;
}
