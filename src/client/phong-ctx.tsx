"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Hanh, HinhCam } from "@/game/kieu";
import type { NguoiXem, XemPhong } from "@/game/phong";
import { camXuc, keu, useGiuTieng } from "./am-thanh";
import type { Kenh, TrangThai } from "./kenh";

export type Nhin = "ban" | "hai" | "so";
/** Một hình cảm xúc đang bay trên bàn. `tu` là lúc nó hiện ra (performance.now), để qua ván giữa chừng thì bay tiếp chứ không bay lại. */
export type HinhBay = { so: number; ai: string; hinh: HinhCam; tu: number };
const BAY_LAU = 2_400;
type PhongCtx = {
  x: XemPhong; toi: NguoiXem; goc: string | null; matMang: boolean; cucBo: boolean; laChu: boolean;
  /** Bàn đang hiện trên TV: điện thoại chỉ còn bài và nút của mình. */ tv: boolean;
  /** Mình đang cầm bài, và bài đó đang úp cho khỏi ai ngó. */ coBai: boolean; up: boolean; latBai: () => void;
  ai: (id: string) => NguoiXem; ten: (id: string) => string;
  gui: (h: Hanh) => Promise<boolean>; dangGui: boolean; bayGio: () => number;
  nhin: Nhin; setNhin: (n: Nhin) => void; bang: ReactNode; setBang: (b: ReactNode) => void; nhac: string | null; nhacNho: (chu: string) => void; roi: () => void;
  bay: HinhBay[]; tha: (hinh: HinhCam) => void;
};
const Ctx = createContext<PhongCtx | null>(null);
export const usePhongNeu = () => useContext(Ctx);
export const usePhong = () => { const c = useContext(Ctx); if (!c) throw new Error("Ngoài phòng"); return c; };

export function PhongProvider({ kenh, cucBo, roi, children, cho, hong }: { kenh: Kenh; cucBo: boolean; roi: () => void; children: ReactNode; cho: ReactNode; hong: (chu: string) => ReactNode }) {
  const [t, setT] = useState<TrangThai>({ x: null, goc: null, hong: null, matMang: false });
  const [nhin, setNhin] = useState<Nhin>("ban");
  const [bang, setBang] = useState<ReactNode>(null);
  const [nhac, setNhac] = useState<string | null>(null);
  const [soGui, setSoGui] = useState(0);
  const lech = useRef(0), tinCuoi = useRef<number | null>(null);
  useEffect(() => kenh.nghe((m) => { if (m.x) lech.current = m.x.luc - Date.now(); setT(m); }), [kenh]);
  const nhacNho = useCallback((chu: string) => setNhac(chu), []);
  useEffect(() => { if (!nhac) return; const h = setTimeout(() => setNhac(null), 2_600); return () => clearTimeout(h); }, [nhac]);
  const x = t.x;
  useGiuTieng();
  useEffect(() => {
    if (!x) return;
    const moi = x.tin[x.tin.length - 1];
    // Chuyện chung của ván thì TV hô rồi, điện thoại khỏi hiện lại.
    if (moi && tinCuoi.current !== null && moi.id > tinCuoi.current && !(x.toi && x.ban && x.tv === "co")) setNhac(moi.chu);
    tinCuoi.current = moi?.id ?? 0;
  }, [x]);
  // Giữ màn hình sáng trong lúc chơi, trình duyệt nào không có thì thôi.
  useEffect(() => {
    let khoa: { release(): Promise<void> } | null = null, con = true;
    const xin = async () => { try { if (!document.hidden) khoa = (await (navigator as unknown as { wakeLock?: { request(k: string): Promise<typeof khoa> } }).wakeLock?.request("screen")) ?? null; if (!con) void khoa?.release(); } catch { /* không cho thì thôi */ } };
    void xin(); document.addEventListener("visibilitychange", xin);
    return () => { con = false; document.removeEventListener("visibilitychange", xin); void khoa?.release().catch(() => {}); };
  }, []);
  const gui = useCallback(async (h: Hanh) => {
    setSoGui((n) => n + 1);
    try { await kenh.gui(h); return true; } catch (e) { setNhac((e as Error).message); return false; } finally { setSoGui((n) => n - 1); }
  }, [kenh]);
  // Cảm xúc: của mình thì hiện liền khi bấm, của người khác thì hiện khi máy chủ báo, giữ đúng khoảng cách giữa các hình.
  const [bay, setBay] = useState<HinhBay[]>([]);
  const camCuoi = useRef(0), soBay = useRef(0), vuaTha = useRef<number[]>([]), hen = useRef(new Set<ReturnType<typeof setTimeout>>()), dangNhin = useRef(nhin);
  useEffect(() => { dangNhin.current = nhin; }, [nhin]);
  useEffect(() => { const ds = hen.current; return () => ds.forEach(clearTimeout); }, []);
  const sau = useCallback((ms: number, lam: () => void) => { const h = setTimeout(() => { hen.current.delete(h); lam(); }, ms); hen.current.add(h); }, []);
  const hien = useCallback((ai: string, hinh: HinhCam) => {
    if (dangNhin.current !== "ban" || document.hidden) return;
    const so = ++soBay.current;
    // Mỗi người một hình thôi: hình mới thay luôn hình cũ của họ.
    setBay((ds) => [...ds.filter((b) => b.ai !== ai), { so, ai, hinh, tu: performance.now() }]);
    keu((c, ra, t) => camXuc(c, ra, t, hinh)); sau(BAY_LAU, () => setBay((ds) => ds.filter((b) => b.so !== so)));
  }, [sau]);
  useEffect(() => {
    if (!x) return;
    const gio = Date.now() + lech.current, moi = x.cam.filter((c) => c.id > camCuoi.current && c.ai !== x.toi && gio - c.luc < 6_000);
    camCuoi.current = Math.max(camCuoi.current, ...x.cam.map((c) => c.id));
    if (x.toi && x.ban && x.tv === "co") return;
    moi.forEach((c) => sau(Math.max(0, moi[0].luc - gio) + Math.max(0, c.luc - moi[0].luc), () => hien(c.ai, c.hinh)));
  }, [x, hien, sau]);
  const toiId = x?.toi;
  const tha = useCallback((hinh: HinhCam) => {
    const gio = Date.now(); vuaTha.current = vuaTha.current.filter((t) => gio - t < 5_500);
    if (!toiId) return;
    if (vuaTha.current.length >= 4) return setNhac("Từ từ thôi, cả nhà đang coi.");
    vuaTha.current.push(gio); hien(toiId, hinh); kenh.gui({ t: "cam", hinh }).catch((e: Error) => setNhac(e.message));
  }, [toiId, hien, kenh]);
  // Nhớ theo ván: qua ván mới thì bài lại ngửa, còn đi coi lì xì rồi về thì vẫn úp.
  const vanBai = x?.ban && "tay" in x.ban && x.ban.giaiDoan !== "het" && x.ban.tay[x.toi]?.length ? x.ban.van : null, [upVan, setUpVan] = useState<number | null>(null);
  const latBai = useCallback(() => setUpVan((v) => (v === vanBai ? null : vanBai)), [vanBai]);
  const c = useMemo<PhongCtx | null>(() => {
    if (!x) return null;
    const ai = (id: string) => x.nguoi.find((n) => n.id === id) ?? x.nguoi[0];
    return { x, toi: ai(x.toi), goc: t.goc, matMang: t.matMang, cucBo, laChu: x.chu === x.toi, tv: !!x.toi && x.tv === "co", coBai: vanBai !== null, up: vanBai !== null && upVan === vanBai, latBai, ai, ten: (id) => (id === x.toi ? "Bạn" : ai(id).ten), gui, dangGui: soGui > 0, bayGio: () => Date.now() + lech.current, nhin, setNhin, bang, setBang, nhac, nhacNho, roi, bay, tha };
  }, [vanBai, upVan, latBai, x, t.goc, t.matMang, cucBo, gui, soGui, nhin, bang, nhac, nhacNho, roi, bay, tha]);
  if (t.hong) return <>{hong(t.hong)}</>;
  return c ? <Ctx.Provider value={c}>{children}</Ctx.Provider> : <>{cho}</>;
}

/** Số giây còn lại tới `han` (giờ máy chủ), cập nhật bốn lần một giây. */
export function useConLai(han: number): number {
  const { bayGio } = usePhong();
  const [, tick] = useState(0);
  useEffect(() => { if (!han) return; const h = setInterval(() => tick((n) => n + 1), 250); return () => clearInterval(h); }, [han]);
  return han ? Math.max(0, (han - bayGio()) / 1000) : 0;
}
