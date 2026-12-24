import type { Canh } from "@/art/bai-cong";

/* Tay nặn bài: lá che có ma sát, kéo góc nào thì quay theo góc đó, giằng thì vênh, buông thì nằm yên.
   Chỉ tính toán, không đụng tới màn hình, nên vẽ bằng WebGL hay DOM đều dùng chung.
   Chiều dài tính theo bề ngang lá bài, giờ tính bằng giây. */

/** Lò xo: `x` chạy về `dich`, `tan` càng nhỏ càng nhún lâu. */
type LoXo = { x: number; v: number };
const nhun = (o: LoXo, dich: number, w: number, tan: number, dt: number) => { o.v += (w * w * (dich - o.x) - 2 * tan * w * o.v) * dt; o.x += o.v * dt; };
const kep = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const em = (x: number) => { const k = kep(x, 0, 1); return k * k * (3 - 2 * k); };

/** Kéo quá mức này là mở, buông tay lúc đã quá `BUONG` cũng mở. */
export const MO = 0.86, BUONG = 0.6;
export const VAO = 0.42;

export class TayNan implements Canh {
  che = { x: 0, y: 2, z: 0.4, xoay: 0.18, hx: 0, hy: 1, cong: 0.12, anx: 0, any: 0.3, an: 0 };
  duoi = { x: 0, y: 0, z: 0, xoay: 0, song: 0, pha: 0, ngua: false, so: 0, xam: 0, chop: 9 };
  nghieng: [number, number] = [0, 0]; phong = 1; khum = 0.13;
  /** Hồi hộp từ 0 tới 1, theo phần đã hé. `dap`: nhịp tim vừa đập, tắt dần. */ hoi = 0; dap = 0;
  /** Lá che đang trượt nhanh cỡ nào, để kêu sột soạt. */ toc = 0;
  /** Vừa thắng ma sát trong lần tính này. */ vuaTruot = false; vuaDap = false; vuaDat = false;
  giai: "vao" | "nam" | "mo" = "vao";
  private t = 0; private cham = 0; private tay: { x: number; y: number; cx: number; cy: number } | null = null; private truot = false;
  private bv: LoXo = { x: 0.12, v: 0 }; private dx: LoXo = { x: 0, v: 0 }; private dy: LoXo = { x: 0, v: 0 }; private dz: LoXo = { x: 0, v: 0 }; private dr: LoXo = { x: 0, v: 0 }; private nx: LoXo = { x: 0, v: 0 }; private ny: LoXo = { x: 0, v: 0 };
  private bay = { x: 0, y: 0, r: 0 }; private tMo = 0; private tim = 0; private hong = false;
  constructor(private it = false) { if (it) { Object.assign(this.che, { x: 0, y: 0, z: 0.012, xoay: 0, cong: 0.03 }); this.bv.x = 0.03; this.t = VAO; this.duoi.ngua = true; } }

  /** Đã hé được bao nhiêu phần, theo chiều hé nhiều hơn. */
  get lo() { return Math.max(Math.abs(this.che.x), Math.abs(this.che.y) / 1.4); }
  get dangCam() { return !!this.tay; }
  xuong(x: number, y: number) {
    if (this.giai !== "nam") return;
    // Đổi chỗ chạm về toạ độ trên lá che. Chạm ra ngoài lá thì coi như nắm ở mép gần nhất.
    const c = this.che, cs = Math.cos(c.xoay), sn = Math.sin(c.xoay), lx = x - c.x, ly = y - c.y;
    const cx = kep(cs * lx + sn * ly, -0.46, 0.46), cy = kep(cs * ly - sn * lx, -0.66, 0.66);
    this.lx = x - (c.x + cs * cx - sn * cy); this.ly = y - (c.y + sn * cx + cs * cy); this.tay = { x: x - this.lx, y: y - this.ly, cx, cy }; this.truot = false; this.cham = this.t; c.anx = cx; c.any = cy;
  }
  private lx = 0; private ly = 0;
  toi(x: number, y: number) { if (this.tay) { this.tay.x = x - this.lx; this.tay.y = y - this.ly; this.cham = this.t; } }
  tha() { this.tay = null; this.truot = false; this.cham = this.t; }
  /** Hất lá che đi. Đang nằm giữa thì hất qua phải. */
  mo(quac: boolean) {
    if (this.giai === "mo") return; const c = this.che, xa = Math.hypot(c.x, c.y), [hx, hy] = xa < 0.05 ? [0.96, 0.28] : [c.x / xa, c.y / xa];
    const quay = this.tay ? this.tay.cx * hy - this.tay.cy * hx : 0.2 * (hx || 1);
    this.giai = "mo"; this.tMo = this.t; this.tay = null; this.hong = quac; c.hx = hx; c.hy = hy; this.bay = { x: hx * 5.4, y: hy * 6.4, r: kep(quay * 9, -4.5, 4.5) || 1.6 }; this.dz.v = 5.5; this.duoi.ngua = true;
  }
  buoc(dt: number) { this.vuaTruot = this.vuaDap = this.vuaDat = false; dt = Math.min(dt, 0.1); const n = Math.ceil(dt / 0.006); for (let i = 0; i < n; i++) this.mot(dt / n); }
  private mot(dt: number) {
    const c = this.che, d = this.duoi; this.t += dt; const t = this.t, truocX = c.x, truocY = c.y;
    let vien = 0;
    if (this.giai === "vao") {
      const k = kep(t / VAO, 0, 1), e = 1 - (1 - k) ** 3; c.y = 1.95 * (1 - e); c.x = -0.12 * (1 - e); c.z = 0.012 + 0.36 * (1 - e); c.xoay = 0.2 * (1 - e); c.hx = 0; c.hy = -1; vien = 0.02 + 0.26 * (1 - e);
      if (k >= 1) { this.giai = "nam"; this.vuaDat = true; d.ngua = true; this.cham = t; Object.assign(c, { x: 0, y: 0, z: 0.012, xoay: 0 }); this.dy.v = -0.12; this.bv.v = 1.1; }
    } else if (this.giai === "nam") {
      let gx = 0, gy = 0;
      if (this.tay) {
        const cs = Math.cos(c.xoay), sn = Math.sin(c.xoay), rx = cs * this.tay.cx - sn * this.tay.cy, ry = sn * this.tay.cx + cs * this.tay.cy;
        gx = this.tay.x - c.x - rx; gy = this.tay.y - c.y - ry; const g = Math.hypot(gx, gy);
        // Ma sát nghỉ: nhích một chút thì lá chỉ vênh lên, quá tay mới trượt.
        if (!this.truot && g > 0.012) { this.truot = true; this.vuaTruot = true; }
        if (this.truot) { const k = 1 - Math.exp(-42 * dt); c.x += gx * k; c.y += gy * k; c.xoay += (rx * gy - ry * gx) * 24 * dt; if (g < 0.0014) this.truot = false; }
        c.xoay = kep(c.xoay - c.xoay * 1.6 * dt, -0.24, 0.24);
      } else if (this.lo < 0.02 && !this.it) {
        // Chưa ai đụng vô thì lá che tự nhúc nhích mời kéo.
        const q = (t - this.cham - 1.1) % 2.6, m = q > 0 ? em(q / 0.35) * (1 - em((q - 0.4) / 0.5)) : 0; c.x = m * 0.055; vien = m * 0.07; if (m > 0) { c.hx = 1; c.hy = 0; } else if (Math.abs(c.x) < 0.001) c.x = 0;
      }
      const giang = Math.hypot(gx, gy), xa = Math.hypot(c.x, c.y);
      // Vênh về phía ngược chiều kéo. Mới nhích thì theo lực kéo, kéo xa rồi thì theo chỗ lá đang nằm.
      let mx = c.x + gx * 3, my = c.y + gy * 3; const mm = Math.hypot(mx, my);
      if (mm > 0.004) { mx /= mm; my /= mm; const k = 1 - Math.exp(-14 * dt); let hx = c.hx + (mx - c.hx) * k, hy = c.hy + (my - c.hy) * k; if (Math.hypot(hx, hy) < 0.2) { hx = mx; hy = my; } const hh = Math.hypot(hx, hy); c.hx = hx / hh; c.hy = hy / hh; }
      if (this.tay || xa > 0.03) vien = 0.03 + 0.14 * em(xa / 0.35) + (this.tay ? 0.05 + 1.5 * Math.min(giang, 0.085) : 0);
      c.z = 0.012;
    } else {
      const q = t - this.tMo; c.x += this.bay.x * dt * (0.5 + Math.min(q * 9, 1)); c.y += this.bay.y * dt * (0.5 + Math.min(q * 9, 1)); c.z = Math.min(c.z + 1.9 * dt, 0.9); c.xoay += this.bay.r * dt; vien = 0.4;
      d.so = kep((q - 0.05) / 0.16, 0, 1); d.song = 0.055 * Math.exp(-q * 6.5); d.pha = q * 30;
      d.chop = this.hong ? 9 : -1.3 + 4.6 * (q - 0.12); if (this.hong) d.xam = em((q - 0.1) / 0.3) * 0.62;
    }
    nhun(this.bv, vien, 30, 0.42, dt); c.cong = Math.max(this.bv.x, -0.02);
    const an = this.tay ? 0.022 : 0; c.an += (an - c.an) * (1 - Math.exp(-22 * dt));
    this.toc = this.giai === "nam" && this.tay ? Math.hypot(c.x - truocX, c.y - truocY) / dt : 0;
    // Lá dưới bị rê theo một chút, bật lên lúc mở.
    const mo = this.giai === "mo", keo = this.tay && !mo ? 1 : 0;
    nhun(this.dx, keo * kep(c.x * 0.06, -0.022, 0.022), 24, 0.5, dt); nhun(this.dy, mo && this.hong ? 0.05 : keo * kep(c.y * 0.06, -0.022, 0.022), 24, 0.5, dt); nhun(this.dz, mo ? (this.hong ? 0 : 0.2) : 0, 17, 0.42, dt); nhun(this.dr, mo && this.hong ? -0.1 : keo * c.xoay * 0.1, 19, 0.4, dt);
    d.x = this.dx.x; d.y = this.dy.x; d.z = Math.max(this.dz.x, 0); d.xoay = this.dr.x;
    // Hé càng nhiều tim đập càng dồn, khung hình ghé sát lại.
    const hoi = this.giai === "nam" ? em((this.lo - 0.04) / 0.55) : 0; this.hoi += (hoi - this.hoi) * (1 - Math.exp(-(mo ? 9 : 5) * dt)); this.dap *= Math.exp(-7 * dt);
    if (this.giai === "nam" && this.hoi > 0.05) { this.tim += dt / (1.02 - 0.56 * this.hoi); if (this.tim >= 1) { this.tim = 0; this.vuaDap = true; this.dap = 0.45 + 0.55 * this.hoi; } } else this.tim = 0.8;
    const tho = this.it ? 0 : 1; this.phong = 1 + (this.it ? 0 : 0.075 * this.hoi + 0.008 * this.dap);
    nhun(this.nx, tho * (0.045 * Math.sin(t * 0.8) + (mo ? 0 : 0.2 * kep(c.x, -0.7, 0.7) + 0.9 * kep(this.tay ? this.tay.x - c.x - this.tay.cx : 0, -0.08, 0.08))), 9, 0.7, dt);
    nhun(this.ny, tho * (0.05 * Math.sin(t * 0.63 + 1) - 0.06 + (mo ? 0 : 0.14 * kep(c.y, -0.8, 0.8))), 9, 0.7, dt);
    this.nghieng[0] = this.nx.x; this.nghieng[1] = this.ny.x;
  }
}
