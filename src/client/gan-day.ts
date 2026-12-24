"use client";
import { useCallback, useEffect, useState } from "react";
import type { ChieuMo } from "@/game/kieu";
import { ganDay } from "./kenh";
import { useUngDung } from "./ung-dung";

/** Các chiếu vào được lúc này, hỏi lại đều đều. `null` là chưa hỏi xong lần nào. */
export function useGanDay(moi: number): ChieuMo[] | null {
  const { cucBo } = useUngDung(), [ds, setDs] = useState<ChieuMo[] | null>(null);
  useEffect(() => {
    if (cucBo) return;
    let con = true; const hoi = () => { if (!document.hidden) ganDay().then((d) => { if (con) setDs(d); }, () => { if (con) setDs((c) => c ?? []); }); };
    hoi(); const h = setInterval(hoi, moi); document.addEventListener("visibilitychange", hoi);
    return () => { con = false; clearInterval(h); document.removeEventListener("visibilitychange", hoi); };
  }, [cucBo, moi]);
  return ds;
}

/** Bấm một cái là vào: còn ghế thì về chỗ cũ, biết tên rồi thì ngồi luôn, chưa thì qua chỗ khai tên. */
export function useVaoChieu() {
  const { di, hoSo, vao } = useUngDung(), [dang, setDang] = useState<string | null>(null), [loi, setLoi] = useState<string | null>(null);
  const vaoChieu = useCallback(async ({ ma, toi }: ChieuMo) => {
    // Tin máy chủ: ghế đã bị thay hay bị mời ra thì máy này vẫn còn nhớ khoá cũ, phải ngồi lại từ đầu.
    if (toi) return di({ t: "chieu", ma }); if (!hoSo) return di({ t: "vao", ma });
    setDang(ma); setLoi(null); try { await vao(ma, hoSo); } catch (e) { setLoi((e as Error).message); setDang(null); }
  }, [di, hoSo, vao]);
  useEffect(() => { if (!loi) return; const h = setTimeout(() => setLoi(null), 4_000); return () => clearTimeout(h); }, [loi]);
  return { vaoChieu, dang, loi };
}
