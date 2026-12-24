"use client";
import { useEffect, useSyncExternalStore } from "react";
import type { HinhCam } from "@/game/kieu";
import { doc, ghi } from "./kenh";

/* Tiếng động tự tổng hợp bằng Web Audio, không tải file nào. Phần trên là từng thứ tiếng, vẽ thẳng vô một mốc giờ `t`
   nên kết xuất ra file để kiểm tra cũng được. Phần dưới lo chuyện máy: mở khoá bằng cú chạm, qua nút im lặng của iPhone, tắt khi rời màn hình. */

type C = BaseAudioContext;
const kho = new WeakMap<C, Map<string, AudioBuffer>>();
function mau(c: C, ten: string, dai: number, lam: (d: Float32Array, sr: number) => void) {
  let k = kho.get(c); if (!k) kho.set(c, (k = new Map()));
  let b = k.get(ten); if (!b) { b = c.createBuffer(1, Math.ceil(c.sampleRate * dai), c.sampleRate); lam(b.getChannelData(0), c.sampleRate); k.set(ten, b); }
  return b;
}
const trang = (c: C) => mau(c, "trang", 1.5, (d) => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
/** Sột soạt: nhiễu trắng mà độ lớn nhảy vài trăm lần một giây, nghe ra thớ giấy chứ không ra tiếng gió. */
const giay = (c: C) => mau(c, "giay", 2.5, (d, sr) => {
  const nhip = Math.round(sr / 430), noi = Math.round(sr * 0.06), n = d.length - noi; let bien = 0.4, dich = 0.4;
  for (let i = 0; i < d.length; i++) { if (i % nhip === 0) dich = 0.18 + Math.random() ** 2 * 1.2; bien += (dich - bien) * 0.03; d[i] = (Math.random() * 2 - 1) * bien; }
  for (let i = 0; i < noi; i++) { const k = i / noi; d[i] = d[i] * k + d[n + i] * (1 - k); }
});
const VONG_GIAY = 2.44;

const lechBen = (c: C, ra: AudioNode, ben = 0): AudioNode => { if (!ben || !c.createStereoPanner) return ra; const p = c.createStereoPanner(); p.pan.value = ben; p.connect(ra); return p; };
type Hoi = { loc: BiquadFilterType; tu: number; den?: number; q?: number; to: number; /** Giây lên tới đỉnh, rồi giây tắt dần. */ len: number; tat: number; giay?: boolean };
/** Một hơi nhiễu qua bộ lọc: xoẹt, vụt, tách. */
function hoi(c: C, ra: AudioNode, t: number, o: Hoi) {
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), het = t + o.len + o.tat;
  s.buffer = o.giay ? giay(c) : trang(c); s.loop = true;
  f.type = o.loc; f.Q.value = o.q ?? 0.7; f.frequency.setValueAtTime(o.tu, t); if (o.den) f.frequency.exponentialRampToValueAtTime(o.den, het);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.to, t + o.len); g.gain.exponentialRampToValueAtTime(0.0004, het);
  s.connect(f); f.connect(g); g.connect(ra); s.start(t, Math.random() * 1.2); s.stop(het + 0.02);
}
type Not = { tu: number; den?: number; /** Giây tụt từ `tu` xuống `den`. */ tut?: number; to: number; tat: number; dang?: OscillatorType };
/** Một tiếng có cao độ, thường tụt nhanh từ trên xuống: gõ, thụp, tim đập. */
function go(c: C, ra: AudioNode, t: number, o: Not) {
  const s = c.createOscillator(), g = c.createGain();
  s.type = o.dang ?? "sine"; s.frequency.setValueAtTime(o.tu, t); if (o.den) s.frequency.exponentialRampToValueAtTime(o.den, t + (o.tut ?? o.tat));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.to, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0004, t + o.tat);
  s.connect(g); g.connect(ra); s.start(t); s.stop(t + o.tat + 0.02);
}

/** Dây đàn tranh (Karplus–Strong): một nhúm nhiễu chạy vòng, mỗi vòng mềm đi một chút. */
const dayDan = (c: C, tan: number) => {
  const N = Math.round(c.sampleRate / tan);
  return mau(c, `day${N}`, 1.7, (d) => {
    let truoc = 0, tong = 0;
    for (let i = 0; i < N; i++) { const x = Math.random() * 2 - 1; d[i] = truoc = 0.35 * truoc + 0.65 * x; tong += truoc; }
    for (let i = 0; i < N; i++) d[i] -= tong / N;
    const giam = 0.9965 - Math.min(0.004, 0.9 / N * 0.2);
    for (let i = N; i < d.length; i++) d[i] = giam * (0.52 * d[i - N] + 0.48 * d[i - N + 1]);
    for (let i = d.length - 6_000; i < d.length; i++) d[i] *= (d.length - i) / 6_000;
    // Nhúm nhiễu mỗi lần một khác, cân lại cho dây nào gảy lên cũng to bằng nhau.
    const m = Math.min(d.length, 8_000); let to = 0; for (let i = 0; i < m; i++) to += d[i] * d[i]; to = 0.16 / Math.sqrt(to / m); for (let i = 0; i < d.length; i++) d[i] *= to;
  });
};
function gay(c: C, ra: AudioNode, t: number, tan: number, to: number, rung = 0) {
  const s = c.createBufferSource(), g = c.createGain(), dung = (tan * (Math.round(c.sampleRate / tan) - 0.48)) / c.sampleRate;
  s.buffer = dayDan(c, tan); s.playbackRate.setValueAtTime(dung, t); g.gain.value = to;
  if (rung) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 6.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(dung * rung, t + 0.35); l.connect(lg); lg.connect(s.playbackRate); l.start(t); l.stop(t + 1.7); }
  s.connect(g); g.connect(ra); s.start(t);
}

/** Lá bài đáp xuống chiếu. */
export function cach(c: C, ra: AudioNode, t: number, manh = 1) {
  go(c, ra, t, { tu: 230, den: 105, tut: 0.04, to: 0.34 * manh, tat: 0.07 }); go(c, ra, t, { tu: 700, den: 310, tut: 0.025, to: 0.3 * manh, tat: 0.05, dang: "triangle" }); hoi(c, ra, t, { loc: "highpass", tu: 1_800, to: 0.46 * manh, len: 0.001, tat: 0.04 });
}
/** Lá bài tuột khỏi bộ bài rồi về tới tay. */
export function xoet(c: C, ra: AudioNode, t: number, manh = 1) {
  hoi(c, ra, t, { loc: "bandpass", tu: 2_300, den: 5_200, to: 0.85 * manh, len: 0.02, tat: 0.17, giay: true }); hoi(c, ra, t + 0.05, { loc: "bandpass", tu: 900, den: 1_900, to: 0.16 * manh, len: 0.08, tat: 0.16 });
}
/** Lá che vừa thắng ma sát, nhúc nhích được. */
export function kit(c: C, ra: AudioNode, t: number) { hoi(c, ra, t, { loc: "bandpass", tu: 2_900, den: 1_700, q: 1.2, to: 1, len: 0.004, tat: 0.07, giay: true }); }
/** Lá che văng ra, lá dưới bật lên: vụt, chát, cạch. */
export function lat(c: C, ra: AudioNode, t: number) {
  hoi(c, ra, t, { loc: "bandpass", tu: 800, den: 4_600, q: 0.8, to: 0.5, len: 0.05, tat: 0.13 });
  hoi(c, ra, t + 0.07, { loc: "highpass", tu: 1_500, to: 0.85, len: 0.001, tat: 0.05 }); go(c, ra, t + 0.07, { tu: 520, den: 150, tut: 0.03, to: 0.5, tat: 0.07, dang: "triangle" });
  cach(c, ra, t + 0.3, 0.45);
}
/** Tim đập, thình thịch. Loa điện thoại không ra tiếng thật trầm nên có thêm một lớp giữa. */
export function tim(c: C, ra: AudioNode, t: number, manh = 1) {
  for (const [tre, k] of [[0, 1], [0.17, 0.62]]) {
    go(c, ra, t + tre, { tu: 175 - 25 * (1 - k), den: 48, tut: 0.09, to: 0.85 * k * manh, tat: 0.2 });
    go(c, ra, t + tre, { tu: 470, den: 190, tut: 0.05, to: 0.55 * k * manh, tat: 0.1, dang: "triangle" });
    hoi(c, ra, t + tre, { loc: "lowpass", tu: 760, den: 260, to: 0.7 * k * manh, len: 0.004, tat: 0.08 });
  }
}
/** Quắc: con vịt kêu hai tiếng, tiếng sau dài và xệ xuống. */
export function vit(c: C, ra: AudioNode, t: number, to = 1) {
  for (const [tre, dai, cao, manh] of [[0, 0.15, 1, 0.8], [0.21, 0.34, 0.94, 1]]) {
    const b = t + tre, s = c.createOscillator(), g = c.createGain(), rung = c.createOscillator(), rg = c.createGain(), tong = c.createGain();
    s.type = "sawtooth"; s.frequency.setValueAtTime(330 * cao, b); s.frequency.linearRampToValueAtTime(410 * cao, b + 0.03); s.frequency.exponentialRampToValueAtTime(235 * cao, b + dai);
    // Cổ họng rè: âm lượng run 58 lần một giây.
    rung.type = "square"; rung.frequency.value = 58; rg.gain.value = 0.28; tong.gain.value = 0.72; rung.connect(rg); rg.connect(tong.gain); s.connect(tong);
    g.gain.setValueAtTime(0, b); g.gain.linearRampToValueAtTime(0.95 * manh * to, b + 0.012); g.gain.setValueAtTime(0.95 * manh * to, b + dai * 0.55); g.gain.exponentialRampToValueAtTime(0.0005, b + dai);
    for (const [tu, den, q, k] of [[850, 1_250, 5, 1], [2_000, 1_700, 7, 0.7], [3_100, 2_700, 8, 0.35]]) { const f = c.createBiquadFilter(), fg = c.createGain(); f.type = "bandpass"; f.Q.value = q; f.frequency.setValueAtTime(tu, b); f.frequency.linearRampToValueAtTime(den, b + 0.05); f.frequency.linearRampToValueAtTime(tu * 0.9, b + dai); fg.gain.value = k; tong.connect(f); f.connect(fg); fg.connect(g); }
    g.connect(ra); s.start(b); rung.start(b); s.stop(b + dai + 0.02); rung.stop(b + dai + 0.02);
  }
}
/** Chữ đóng xuống bàn. */
export function dap(c: C, ra: AudioNode, t: number, manh = 1) { go(c, ra, t, { tu: 190, den: 50, tut: 0.1, to: 0.78 * manh, tat: 0.24 }); go(c, ra, t, { tu: 560, den: 190, tut: 0.04, to: 0.6 * manh, tat: 0.1, dang: "triangle" }); hoi(c, ra, t, { loc: "lowpass", tu: 2_400, den: 400, to: 0.85 * manh, len: 0.002, tat: 0.1 }); }
const NGU_CUNG = [392, 440, 523.25, 587.33, 659.26, 783.99, 880, 1046.5, 1174.7, 1318.5];
/** Đàn tranh. 0: một tiếng. 1: ba tiếng đi lên. 2: vuốt một dải rồi gảy mạnh hai dây. */
export function dan(c: C, ra: AudioNode, t: number, bac: 0 | 1 | 2) {
  if (bac === 0) return gay(c, ra, t, NGU_CUNG[2], 0.5, 0.004);
  if (bac === 1) { [2, 4, 5].forEach((n, i) => gay(c, ra, t + i * 0.085, NGU_CUNG[n], 0.42 + i * 0.09, i === 2 ? 0.007 : 0)); return; }
  for (let i = 0; i < 9; i++) gay(c, ra, t + i * 0.036, NGU_CUNG[9 - i], 0.2 + i * 0.018);
  gay(c, ra, t + 0.36, NGU_CUNG[2], 0.5, 0.007); gay(c, ra, t + 0.37, NGU_CUNG[7], 0.46, 0.007); gay(c, ra, t + 0.56, NGU_CUNG[5], 0.42); gay(c, ra, t + 0.68, NGU_CUNG[7], 0.5, 0.01);
}
/** Từng viên pháo nổ, mỗi viên một giờ, một cỡ, một bên tai. */
export function phao(c: C, ra: AudioNode, ds: number[], to = 1) {
  for (const t of ds) {
    const k = 0.5 + Math.random() * 0.5, r = lechBen(c, ra, Math.random() * 1.4 - 0.7);
    hoi(c, r, t, { loc: "lowpass", tu: 3_000 + Math.random() * 5_000, den: 700, to: 0.95 * k * to, len: 0.0008, tat: 0.06 + Math.random() * 0.09 }); go(c, r, t, { tu: 320 + Math.random() * 120, den: 75, tut: 0.035, to: 0.55 * k * to, tat: 0.08 });
  }
}
/** Trống lân: T là mặt trống, c là gõ vành, X là trống kèm chập choã. */
export function trong(c: C, ra: AudioNode, t: number, bai: string, nhip = 0.145, to = 1) {
  [...bai].forEach((k, i) => {
    const b = t + i * nhip;
    if (k === "T" || k === "X") { const m = k === "X" ? 1 : 0.72 + 0.12 * ((i * 7) % 3); go(c, ra, b, { tu: 205, den: 92, tut: 0.06, to: 0.85 * m * to, tat: 0.36 }); go(c, ra, b, { tu: 330, den: 170, tut: 0.04, to: 0.26 * m * to, tat: 0.13, dang: "triangle" }); hoi(c, ra, b, { loc: "lowpass", tu: 1_900, den: 500, to: 0.34 * m * to, len: 0.001, tat: 0.05 }); }
    if (k === "c") { go(c, ra, b, { tu: 1_150, den: 820, tut: 0.02, to: 0.3 * to, tat: 0.045, dang: "triangle" }); hoi(c, ra, b, { loc: "bandpass", tu: 2_600, q: 2, to: 0.42 * to, len: 0.001, tat: 0.03 }); }
    if (k === "X") {
      const g = c.createGain(), f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 3_600; g.gain.setValueAtTime(0, b); g.gain.linearRampToValueAtTime(0.11 * to, b + 0.004); g.gain.exponentialRampToValueAtTime(0.0004, b + 0.85); f.connect(g); g.connect(ra);
      for (const h of [1, 1.342, 1.5207, 1.8113, 2.3411, 2.6714]) { const s = c.createOscillator(); s.type = "square"; s.frequency.value = 613 * h; s.connect(f); s.start(b); s.stop(b + 0.9); }
      hoi(c, ra, b, { loc: "highpass", tu: 5_200, to: 0.26 * to, len: 0.002, tat: 0.42 });
    }
  });
}
/** Cảm xúc bật ra: một tiếng bóc nhỏ, cao thấp tuỳ hình. */
export function boc(c: C, ra: AudioNode, t: number, cao = 1, to = 1) {
  const s = c.createOscillator(), g = c.createGain();
  s.frequency.setValueAtTime(300 * cao, t); s.frequency.exponentialRampToValueAtTime(860 * cao, t + 0.055);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.42 * to, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.1);
  s.connect(g); g.connect(ra); s.start(t); s.stop(t + 0.12); hoi(c, ra, t, { loc: "bandpass", tu: 1_800 * cao, q: 1.5, to: 0.12 * to, len: 0.002, tat: 0.03 });
}

/** Tiếng của từng hình cảm xúc, ngắn dưới một giây để cả nhà thả qua thả lại không loạn. */
export function camXuc(c: C, ra: AudioNode, t: number, hinh: HinhCam) {
  boc(c, ra, t, hinh === "tuc" || hinh === "ngu" ? 0.62 : 1, 0.9);
  if (hinh === "cuoi") [0.1, 0.2, 0.3, 0.4].forEach((d, i) => boc(c, ra, t + d, 1.15 + (i % 2) * 0.22, 0.62));
  else if (hinh === "khoc") for (const [d, tu, den] of [[0.1, 560, 400], [0.36, 500, 300]]) go(c, ra, t + d, { tu, den, tut: 0.2, to: 0.3, tat: 0.24, dang: "triangle" });
  else if (hinh === "tuc") { hoi(c, ra, t + 0.1, { loc: "bandpass", tu: 1_500, den: 4_200, q: 1.4, to: 0.5, len: 0.05, tat: 0.3 }); dap(c, ra, t + 0.1, 0.5); }
  else if (hinh === "tim") { gay(c, ra, t + 0.07, 659.26, 0.4); gay(c, ra, t + 0.18, 880, 0.42, 0.006); }
  else if (hinh === "ngu") { hoi(c, ra, t + 0.12, { loc: "bandpass", tu: 260, den: 420, q: 2.2, to: 1.5, len: 0.24, tat: 0.12, giay: true }); hoi(c, ra, t + 0.52, { loc: "bandpass", tu: 1_100, den: 600, q: 1.2, to: 0.5, len: 0.08, tat: 0.3 }); }
  else if (hinh === "vit") vit(c, ra, t + 0.06, 0.8);
  else if (hinh === "phao") phao(c, ra, [0.1, 0.17, 0.21, 0.29, 0.34, 0.38, 0.47, 0.52, 0.6, 0.72].map((d) => t + d), 0.62);
  else if (hinh === "dep") { hoi(c, ra, t + 0.14, { loc: "bandpass", tu: 500, den: 2_600, q: 0.9, to: 0.4, len: 0.15, tat: 0.05 }); lech(c, ra, t + 0.34); lech(c, ra, t + 0.72, 0.7); }
}
/** Dép đét xuống chiếu. */
function lech(c: C, ra: AudioNode, t: number, manh = 1) { hoi(c, ra, t, { loc: "bandpass", tu: 1_500, den: 900, q: 0.6, to: 0.95 * manh, len: 0.001, tat: 0.06 }); go(c, ra, t, { tu: 330, den: 120, tut: 0.04, to: 0.5 * manh, tat: 0.09, dang: "triangle" }); }

/** Đường ra loa: ghì đỉnh lại cho khỏi bể tiếng, thêm chút vang của căn phòng. */
export function duongRa(c: C): GainNode {
  const vao = c.createGain(), ghi_ = c.createDynamicsCompressor(), vang = c.createConvolver(), vg = c.createGain();
  vao.gain.value = 1.15; ghi_.threshold.value = -13; ghi_.knee.value = 8; ghi_.ratio.value = 10; ghi_.attack.value = 0.002; ghi_.release.value = 0.14;
  const ir = c.createBuffer(2, Math.ceil(c.sampleRate * 0.55), c.sampleRate);
  for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let l = 0; for (let i = 0; i < d.length; i++) { l += ((Math.random() * 2 - 1) - l) * 0.42; d[i] = l * (1 - i / d.length) ** 3.2; } }
  vang.buffer = ir; vg.gain.value = 0.2; vao.connect(ghi_); vao.connect(vang); vang.connect(vg); vg.connect(ghi_); ghi_.connect(c.destination);
  return vao;
}

/* ---------- Máy ---------- */
const KHOA = "tc:tieng";
/** Máy đang ngủ thì chờ nó dậy tới chừng này mili giây rồi vẫn kêu. Lâu hơn nữa thì tiếng lạc hẳn với hình, bỏ. */
const CHO_DAY = 900;
let ctx: AudioContext | null = null, ra: GainNode | null = null, bat = true, daDoc = false, daMo = false, giu = 0, soBo = 0, ngu: ReturnType<typeof setTimeout> | undefined;
/** Lúc bắt đầu xin chạy mà chưa được (0 là đang chạy), giờ của máy lần cuối nhìn tới và lúc nhìn. */
let xin = 0, gioMay = -1, lucNhin = 0;
const nghe = new Set<() => void>();
const coBat = () => { if (!daDoc && typeof localStorage !== "undefined") { daDoc = true; bat = doc<boolean>(KHOA) !== false; } return bat; };

/** iPhone coi tiếng của trang web là tiếng nền, gạt nút im lặng bên hông là tắt theo. Ngồi ở chiếu thì xin được coi như đang phát nhạc,
    rời chiếu hay tắt tiếng thì trả lại. Máy trước iOS 16.4 không có chỗ xin, nhưng thấy một thẻ audio đang chạy thì cũng cho, nên phát một khúc im lặng. */
let khucIm: HTMLAudioElement | null = null;
function quaNutIm(can: boolean) {
  const s = (navigator as unknown as { audioSession?: { type: string } }).audioSession, kieu = can ? "playback" : "auto";
  if (s) { try { if (s.type !== kieu) s.type = kieu; } catch { /* bị nhúng trong trang khác thì không đổi được */ } return; }
  if (!can) return khucIm?.pause();
  if (!khucIm) {
    if (!CSS.supports("-webkit-touch-callout", "none")) return;
    // Nửa giây im lặng: WAV 8 bit, 8 kHz, một kênh.
    const n = 4_000, d = new DataView(new ArrayBuffer(44 + n)), chu = (o: number, t: string) => [...t].forEach((k, i) => d.setUint8(o + i, k.charCodeAt(0)));
    chu(0, "RIFF"); d.setUint32(4, 36 + n, true); chu(8, "WAVEfmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8_000, true); d.setUint32(28, 8_000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); chu(36, "data"); d.setUint32(40, n, true); new Uint8Array(d.buffer).fill(128, 44);
    khucIm = new Audio(`data:audio/wav;base64,${btoa(String.fromCharCode(...new Uint8Array(d.buffer)))}`); khucIm.loop = true; khucIm.setAttribute("playsinline", ""); khucIm.setAttribute("x-webkit-airplay", "deny");
  }
  if (khucIm.paused) void khucIm.play().catch(() => {});
}

/** Ngoài chiếu thì không có tiếng gì, mở khoá xong là cho nghỉ, đỡ hao pin. */
const henNgu = () => { clearTimeout(ngu); ngu = setTimeout(() => { if (!giu) void ctx?.suspend().catch(() => {}); }, 6_000); };
let daSan = false;
/** Dựng sẵn tiếng giấy với mấy dây đàn lúc rảnh tay, để tới lúc mở bài khỏi khựng hình. */
const dungSan = () => { const c = ctx; if (!c || !giu || daSan) return; daSan = true; setTimeout(() => { giay(c); trang(c); }, 200); NGU_CUNG.forEach((n, i) => setTimeout(() => dayDan(c, n), 400 + i * 70)); };
/** Sau cuộc gọi hay lúc ở app khác về, iPhone có khi báo đang chạy mà giờ đứng im, hoặc xin hoài không dậy. Chờ hơn một giây mới kết luận vì tai nghe không dây khởi động chậm. */
const biKet = (c: AudioContext) => {
  const luc = performance.now(); if (c.state !== "running") return xin > 0 && luc - xin > (daMo ? 2_500 : 6_000);
  if (c.currentTime !== gioMay) { gioMay = c.currentTime; lucNhin = luc; return false; } return luc - lucNhin > 1_200;
};
const day = () => { if (!ctx || ctx.state === "running") return; xin ||= performance.now(); void ctx.resume().catch(() => {}); };
/** Gọi trong một cú chạm: dựng máy, mở khoá, đánh thức. Máy kẹt thì bỏ, dựng cái khác. */
function mo() {
  if (!coBat()) return;
  const K = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; if (!K) return;
  if (giu) quaNutIm(true);
  if (ctx && soBo < 5 && biKet(ctx)) { soBo++; hetCoGiay(); void ctx.close().catch(() => {}); ctx = null; daSan = false; }
  if (!ctx) {
    try { const c = new K({ latencyHint: "interactive" }); ra = duongRa(c); ctx = c; xin = 0; gioMay = -1; c.addEventListener("statechange", () => { if (c === ctx && c.state === "running") { xin = 0; gioMay = -1; if (!daMo) { daMo = true; nghe.forEach((f) => f()); } } }); } catch { ctx = null; return; }
  }
  day(); henNgu(); dungSan();
}
/** Gắn một lần cho cả app. iPhone chỉ cho mở tiếng lúc nhấc tay hay bấm trúng nút; `pointerup` không chắc được tính, kéo rồi nhấc cũng không,
    nên cú nào cũng thử lại tới khi máy chạy thật. */
export function moTieng() {
  const an = () => { if (document.hidden) { void ctx?.suspend().catch(() => {}); khucIm?.pause(); } else if (giu && ctx && coBat()) { quaNutIm(true); day(); } };
  const ds = ["touchend", "click", "keydown"], cham = () => { if (giu || !daMo) mo(); };
  ds.forEach((d) => addEventListener(d, cham, { capture: true, passive: true })); document.addEventListener("visibilitychange", an);
  return () => { ds.forEach((d) => removeEventListener(d, cham, { capture: true })); document.removeEventListener("visibilitychange", an); };
}
/** Kêu một tiếng, trả về hàm để ngắt giữa chừng. Máy chưa ai chạm vô lần nào thì bỏ luôn, không dồn lại kêu trễ. */
export function keu(lam: (c: C, ra: AudioNode, t: number) => void): () => void {
  if (!coBat() || !ctx || !ra || document.hidden) return () => {};
  const c = ctx, g = c.createGain(), luc = performance.now(); let bo = false;
  const phat = () => { if (bo || performance.now() - luc > CHO_DAY) return; try { lam(c, g, c.currentTime + 0.012); } catch { /* máy không phát được thì chơi im */ } };
  g.connect(ra); henNgu();
  if (c.state === "running") phat(); else void c.resume().then(phat).catch(() => {});
  return () => { bo = true; g.gain.setTargetAtTime(0, c.currentTime, 0.06); };
}

let co: { s: AudioBufferSourceNode; f: BiquadFilterNode; g: GainNode; c: AudioContext } | null = null;
/** Tiếng hai lá bài cọ vào nhau, to nhỏ theo tốc độ kéo (bề ngang lá một giây). Số 0 là đứng yên. */
export function coGiay(toc: number) {
  if (!ctx || ctx.state !== "running" || !ra || !coBat()) return;
  if (!co) {
    if (toc < 0.02) return;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = giay(ctx); s.loop = true; s.loopEnd = VONG_GIAY; f.type = "bandpass"; f.Q.value = 0.55; g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(ra); s.start(0, Math.random() * 2); co = { s, f, g, c: ctx };
  }
  const t = ctx.currentTime, v = Math.min(1, toc / 3.2);
  co.g.gain.setTargetAtTime(toc < 0.02 ? 0 : 0.1 + 0.75 * v ** 0.75, t, 0.028); co.f.frequency.setTargetAtTime(1_700 + 3_300 * v, t, 0.05); co.s.playbackRate.setTargetAtTime(0.72 + 0.6 * v, t, 0.05);
}
export function hetCoGiay() { if (!co) return; const { s, g, c } = co; co = null; g.gain.setTargetAtTime(0, c.currentTime, 0.03); try { s.stop(c.currentTime + 0.25); } catch { /* tắt rồi */ } }

/** Bật lên thì gảy thử một tiếng đàn, cho biết máy có ra tiếng không. */
export function datTieng(b: boolean) {
  bat = b; daDoc = true; ghi(KHOA, b ? null : false); nghe.forEach((f) => f());
  if (b) { mo(); keu((c, r, t) => dan(c, r, t, 0)); } else { hetCoGiay(); quaNutIm(false); void ctx?.suspend().catch(() => {}); }
}
const dangKy = (f: () => void) => { nghe.add(f); return () => { nghe.delete(f); }; };
/** Đã có ai chạm vô cho máy ra tiếng chưa. TV chưa ai bấm gì thì phải nhắc. */
export const useDaMo = () => useSyncExternalStore(dangKy, () => daMo, () => true);
export const useTieng = () => useSyncExternalStore(dangKy, coBat, () => true);
/** Đang ngồi ở chiếu nào đó: giữ máy thức suốt, vì cảm xúc hay lá bài kêu lúc nào không biết trước. */
export function useGiuTieng() {
  useEffect(() => { giu++; if (ctx && coBat() && !document.hidden) { quaNutIm(true); day(); } dungSan(); return () => { giu--; hetCoGiay(); if (!giu) quaNutIm(false); henNgu(); }; }, []);
}
