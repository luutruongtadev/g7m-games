"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { maNgau } from "@/game/chung";
import type { HanhLiXi, Nhan, XemDot } from "@/game/li-xi";
import { doc, ghi, goi, guiJson, LoiMang } from "./kenh";

type Dau = { id: string; khoa: string };
export type DotCuaToi = { ma: string; tong: number; so: number; luc: number };
const TUAN = 7 * 864e5;
export const docDauDot = (ma: string) => doc<Dau>(`tc:lx:${ma}`);
/** Các đợt tôi đã gói mà máy chủ còn giữ, mới nhất đứng đầu. */
export const dotCuaToi = () => (doc<DotCuaToi[]>("tc:lx-cua-toi") ?? []).filter((d) => Date.now() - d.luc < TUAN);
export const docNoiNhan = () => doc<Nhan>("tc:noi-nhan");
export const docTenLiXi = () => doc<string>("tc:ten-lx");

export async function goiLiXi(h: { ten: string; mat: string; tong: number; so: number; hen: boolean; mau: string; loi: string }): Promise<string> {
  const d = await goi<Dau & { ma: string }>("/api/li-xi", guiJson(h));
  ghi(`tc:lx:${d.ma}`, { id: d.id, khoa: d.khoa }); ghi("tc:ten-lx", h.ten);
  ghi("tc:lx-cua-toi", [{ ma: d.ma, tong: h.tong, so: h.so, luc: Date.now() }, ...dotCuaToi()].slice(0, 10));
  return d.ma;
}

type Tra = { xem?: XemDot; v?: number; goc?: string | null };
/** Theo dõi một đợt lì xì: hỏi lại vài giây một lần, ngừng khi tắt màn hình. */
export function useDot(ma: string) {
  const [x, setX] = useState<XemDot | null>(null);
  const [goc, setGoc] = useState<string | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [dangGui, setDangGui] = useState(false);
  const v = useRef(-1);
  const nhan = useCallback((d: Tra) => { if (d.xem && d.xem.v >= v.current) { v.current = d.xem.v; setX(d.xem); setGoc(d.goc ?? null); } }, []);
  const dau = useCallback((): Record<string, string> => { const g = docDauDot(ma); return g ? { "x-lx": `${g.id}.${g.khoa}` } : {}; }, [ma]);
  useEffect(() => {
    let con = true, hen: ReturnType<typeof setTimeout>;
    const hoi = async () => {
      clearTimeout(hen); if (document.hidden) return;
      try { const d = await goi<Tra>(`/api/li-xi/${ma}?v=${v.current}`, { headers: dau() }); if (!con) return; nhan(d); setLoi(null); } catch (e) { if (!con) return; setLoi((e as Error).message); if ((e as LoiMang).status === 404) return; }
      if (con) hen = setTimeout(hoi, 2_500);
    };
    void hoi(); document.addEventListener("visibilitychange", hoi);
    return () => { con = false; clearTimeout(hen); document.removeEventListener("visibilitychange", hoi); };
  }, [ma, dau, nhan]);
  /** Trả về câu báo lỗi, hoặc null nếu xong. */
  const gui = useCallback(async (hanh: HanhLiXi): Promise<string | null> => {
    setDangGui(true);
    try { nhan(await goi<Tra>(`/api/li-xi/${ma}`, guiJson({ hanh }, dau()))); return null; } catch (e) { return (e as Error).message; } finally { setDangGui(false); }
  }, [ma, dau, nhan]);
  const mo = useCallback(async (h: { ten: string; mat: Extract<HanhLiXi, { t: "mo" }>["mat"]; nhan?: Nhan }): Promise<string | null> => {
    setDangGui(true);
    // Khoá do máy này nghĩ ra và nhớ trước khi gửi, nên rớt mạng giữa chừng thì gửi lại vẫn ra đúng bao cũ.
    const k = `tc:lx-khoa:${ma}`, khoa = doc<string>(k) ?? maNgau(24); ghi(k, khoa);
    try { const d = await goi<Tra & Dau>(`/api/li-xi/${ma}`, guiJson({ hanh: { t: "mo", khoa, ...h } })); ghi(`tc:lx:${ma}`, { id: d.id, khoa: d.khoa }); ghi("tc:ten-lx", h.ten); nhan(d); return null; } catch (e) { return (e as Error).message; } finally { setDangGui(false); }
  }, [ma, nhan]);
  return { x, goc, loi, gui, mo, dangGui };
}

/** Đọc mã QR trong một tấm ảnh. Thử vài cỡ, vì ảnh chụp màn hình có khi quá lớn hoặc mã quá nhỏ. */
export async function docAnhQR(tep: File): Promise<string | null> {
  const { default: jsQR } = await import("jsqr");
  const url = URL.createObjectURL(tep);
  try {
    const anh = new Image(); anh.src = url; await anh.decode();
    // Máy nào có sẵn bộ đọc mã thì dùng trước, đọc được cả mã có hoa văn.
    const Co = (globalThis as { BarcodeDetector?: new (o: { formats: string[] }) => { detect(a: ImageBitmapSource): Promise<{ rawValue: string }[]> } }).BarcodeDetector;
    if (Co) { const r = await new Co({ formats: ["qr_code"] }).detect(anh).catch(() => []); if (r[0]?.rawValue) return r[0].rawValue; }
    for (const co of [1000, 600, 1600, 400]) {
      const k = Math.min(1, co / Math.max(anh.naturalWidth, anh.naturalHeight)), w = Math.max(1, Math.round(anh.naturalWidth * k)), h = Math.max(1, Math.round(anh.naturalHeight * k));
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.drawImage(anh, 0, 0, w, h);
      const r = jsQR(g.getImageData(0, 0, w, h).data, w, h); if (r?.data) return r.data;
      if (k === 1) break;
    }
    return null;
  } catch { return null; } finally { URL.revokeObjectURL(url); }
}
