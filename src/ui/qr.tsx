"use client";
import { useMemo } from "react";
import qrcode from "qrcode-generator";

function oDen(chu: string) {
  const q = qrcode(0, "M"); q.addData(chu); q.make();
  const n = q.getModuleCount(), o: [number, number][] = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) o.push([x, y]);
  return { n, o };
}
/** `le`: viền trắng quanh mã, tính bằng số ô. Mã chuyển tiền cần viền thì app ngân hàng mới bắt nhanh. */
export function MaQR({ chu, nhan, le = 0 }: { chu: string; nhan: string; le?: number }) {
  const { n, d } = useMemo(() => { const { n, o } = oDen(chu); return { n, d: o.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join("") }; }, [chu]);
  return <svg viewBox={`${-le} ${-le} ${n + 2 * le} ${n + 2 * le}`} className="qr" role="img" aria-label={nhan} shapeRendering="crispEdges">{le > 0 && <rect x={-le} y={-le} width={n + 2 * le} height={n + 2 * le} fill="#fff" />}<path d={d} fill={le ? "#000" : "#2A1030"} /></svg>;
}

/** Lưu mã thành ảnh PNG, để mở MoMo trên chính máy này rồi quét từ thư viện ảnh. */
export async function luuAnhMa(chu: string, dong: string[], ten: string) {
  const { n, o } = oDen(chu), k = Math.floor(880 / (n + 8)), canh = k * (n + 8), c = document.createElement("canvas");
  c.width = 1000; c.height = canh + 190;
  const g = c.getContext("2d")!, le = (1000 - canh) / 2 + 4 * k;
  g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#000";
  for (const [x, y] of o) g.fillRect(le + x * k, 4 * k + y * k, k, k);
  g.fillStyle = "#2A1030"; g.textAlign = "center"; g.font = "700 54px 'Be Vietnam Pro', sans-serif"; g.fillText(dong[0], 500, canh + 60); g.font = "500 38px 'Be Vietnam Pro', sans-serif"; g.fillText(dong[1], 500, canh + 122);
  // Không dùng toBlob: nó có khi chờ vài giây, lúc đó iPhone không cho mở bảng chia sẻ nữa.
  const s = atob(c.toDataURL("image/png").split(",")[1] ?? ""); if (!s) throw new Error("Máy này không lưu ảnh được, chụp màn hình giúp nhé.");
  const tep = new File([Uint8Array.from(s, (k) => k.charCodeAt(0))], `${ten}.png`, { type: "image/png" });
  if (navigator.canShare?.({ files: [tep] })) { try { await navigator.share({ files: [tep] }); return; } catch (e) { if ((e as Error).name === "AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(tep); a.download = tep.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5_000);
}

/** Mở bảng chia sẻ của máy, không có thì chép link. Trả về câu để nhắc, hoặc null nếu không cần nhắc. */
export async function guiLink(ten: string, chu: string, url: string): Promise<string | null> {
  try {
    if (navigator.share) { await navigator.share({ title: ten, text: chu, url }); return null; }
    await navigator.clipboard.writeText(url); return "Chép link rồi, dán gửi cả nhà nhé";
  } catch (e) { return (e as Error).name === "AbortError" ? null : "Máy này không chép được, cho cả nhà quét mã nhé"; }
}
