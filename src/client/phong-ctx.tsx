"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Hanh } from "@/game/kieu";
import type { NguoiXem, XemPhong } from "@/game/phong";
import type { Kenh, TrangThai } from "./kenh";

export type Nhin = "ban" | "hai" | "gui" | "so";
type PhongCtx = {
  x: XemPhong; toi: NguoiXem; goc: string | null; matMang: boolean; cucBo: boolean; laChu: boolean;
  ai: (id: string) => NguoiXem; ten: (id: string) => string;
  gui: (h: Hanh) => Promise<boolean>; dangGui: boolean; bayGio: () => number;
  nhin: Nhin; setNhin: (n: Nhin) => void; bang: ReactNode; setBang: (b: ReactNode) => void; nhac: string | null; nhacNho: (chu: string) => void; roi: () => void;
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
  useEffect(() => {
    if (!x) return;
    const moi = x.tin[x.tin.length - 1];
    if (moi && tinCuoi.current !== null && moi.id > tinCuoi.current) setNhac(moi.chu);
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
  const c = useMemo<PhongCtx | null>(() => {
    if (!x) return null;
    const ai = (id: string) => x.nguoi.find((n) => n.id === id) ?? x.nguoi[0];
    return { x, toi: ai(x.toi), goc: t.goc, matMang: t.matMang, cucBo, laChu: x.chu === x.toi, ai, ten: (id) => (id === x.toi ? "Bạn" : ai(id).ten), gui, dangGui: soGui > 0, bayGio: () => Date.now() + lech.current, nhin, setNhin, bang, setBang, nhac, nhacNho, roi };
  }, [x, t.goc, t.matMang, cucBo, gui, soGui, nhin, bang, nhac, nhacNho, roi]);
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
