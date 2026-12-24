"use client";
import type { ReactElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { HINH_CHAT, LaBai, la, mauChat } from "@/art/do";
import { LaNan } from "@/art/la-nan";

/* Chuyển lá bài SVG thành ảnh để dán lên lá bài cong. Chữ trong ảnh SVG không xài được phông của trang nên số ở góc vẽ riêng bằng canvas. */

async function anhSvg(e: ReactElement): Promise<HTMLImageElement> {
  await null; // flushSync không được chạy ngay trong effect
  const o = document.createElement("div"), r = createRoot(o); flushSync(() => r.render(e));
  const s = o.querySelector("svg")!; s.setAttribute("width", "1000"); s.setAttribute("height", "1400");
  const chu = new XMLSerializer().serializeToString(s), a = new Image(); setTimeout(() => r.unmount());
  await new Promise((xong, hong) => { a.onload = xong; a.onerror = hong; a.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(chu)}`; });
  return a;
}
let hat: HTMLCanvasElement | null = null;
/** Thớ giấy: hạt mờ, đủ để lá bài không phẳng lì như một mảng màu. */
function thoGiay() {
  if (hat) return hat; hat = document.createElement("canvas"); hat.width = hat.height = 128; const c = hat.getContext("2d")!, d = c.createImageData(128, 128);
  for (let i = 0; i < d.data.length; i += 4) { const s = Math.random() < 0.5 ? 0 : 90; d.data[i] = s + 40; d.data[i + 1] = s + 20; d.data[i + 2] = s; d.data[i + 3] = Math.random() * 13; }
  c.putImageData(d, 0, 0); return hat;
}
async function dung(e: ReactElement, rong: number, them?: (c: CanvasRenderingContext2D) => void): Promise<HTMLCanvasElement> {
  const [a] = await Promise.all([anhSvg(e), Promise.race([document.fonts?.load('800 20px "Phudu Variable"', "A10JQK"), new Promise((x) => setTimeout(x, 400))]).catch(() => null)]);
  const v = document.createElement("canvas"); v.width = rong; v.height = Math.round(rong * 1.4); const c = v.getContext("2d")!;
  c.fillStyle = "#fff"; c.fillRect(0, 0, v.width, v.height); c.drawImage(a, 0, 0, v.width, v.height);
  c.save(); c.scale(rong / 100, rong / 100); them?.(c); c.restore();
  c.fillStyle = c.createPattern(thoGiay(), "repeat")!; c.fillRect(0, 0, v.width, v.height);
  return v;
}
function so(l: string) {
  const { so: chu, chat } = la(l), m = mauChat(chat), hinh = new Path2D(HINH_CHAT[chat]);
  return (c: CanvasRenderingContext2D) => {
    for (const quay of [0, Math.PI]) {
      c.save(); c.translate(50, 70); c.rotate(quay); c.translate(-50, -70); c.fillStyle = m;
      c.save(); c.translate(11, 21); c.font = '800 20px "Phudu Variable", "Arial Narrow", sans-serif'; c.textAlign = "center"; if (chu === "10") c.scale(15 / c.measureText(chu).width, 1); c.fillText(chu, 0, 0); c.restore();
      c.translate(5.5, 23); c.scale(0.46, 0.46); c.fill(hinh); c.restore();
    }
  };
}
const kho = new Map<string, Promise<HTMLCanvasElement>>();
const nho = (k: string, lam: () => Promise<HTMLCanvasElement>) => { let a = kho.get(k); if (!a) { a = lam(); a.catch(() => kho.delete(k)); kho.set(k, a); while (kho.size > 8) kho.delete(kho.keys().next().value!); } return a; };
/** Bề ngang ảnh vừa đủ nét cho máy này. */
export const rongAnh = (px: number) => Math.min(1_100, Math.max(300, Math.round(px * Math.min(devicePixelRatio || 1, 3))));
export const anhLung = (rong: number) => nho(`lung:${rong}`, () => dung(<LaBai up />, rong));
export const anhMat = (l: string, coSo: boolean, rong: number) => nho(`${l}:${coSo}:${rong}`, () => dung(<LaNan la={la(l)} ngua={false} />, rong, coSo ? so(l) : undefined));
