/* Vẽ hai lá bài lúc nặn: lá cong theo tay kéo, bắt đèn, đổ bóng xuống lá nằm dưới. WebGL thuần, không thư viện.
   Chiều dài tính theo bề ngang một lá (rộng 1, cao 1,4), trục y hướng xuống như màn hình, trục z hướng về phía mắt. */

export type LaChe = { x: number; y: number; z: number; xoay: number; /** Hướng đang bị kéo tới; mép đối diện vênh lên `cong`. */ hx: number; hy: number; cong: number; /** Chỗ ngón tay đè và đè sâu cỡ nào. */ anx: number; any: number; an: number };
export type LaDuoi = { x: number; y: number; z: number; xoay: number; /** Gợn sóng lúc bật lên. */ song: number; pha: number; /** 0: còn úp lưng. 1: ngửa mặt. */ ngua: boolean; /** Số ở góc hiện tới đâu. */ so: number; xam: number; /** Vệt sáng quét ngang, nằm ngoài khoảng −1…1 là không thấy. */ chop: number };
export type Canh = { che: LaChe; duoi: LaDuoi; nghieng: [number, number]; phong: number; /** Độ khum tự nhiên của lá bài cầm trên tay. */ khum: number };
export type Khung = { w: number; h: number; /** Tâm lá bài và bề ngang lá, theo pixel CSS. */ tx: number; ty: number; la: number };

const BO = 0.075, LE = 0.012, COT = 26, HANG = 36;
const CHUNG = `
uniform vec4 u_cvt, u_ccong;
const float BO = ${BO};
float hop(vec2 p) { vec2 q = abs(p) - vec2(.5 - BO, .7 - BO); return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - BO; }
float venh(vec2 l, vec4 k) { float e = abs(k.x) * .5 + abs(k.y) * .7; float q = clamp((.14 - dot(l, k.xy)) / (e + .14), 0., 1.); return k.z * q * q; }
vec2 vao(vec2 w, vec4 t) { w -= t.xy; float c = cos(t.w), s = sin(t.w); return vec2(c * w.x + s * w.y, c * w.y - s * w.x); }
float cao(vec2 w) { return u_cvt.z + venh(clamp(vao(w, u_cvt), vec2(-.5, -.7), vec2(.5, .7)), u_ccong); }
/* Đèn treo trên cao, bóng rộng: sát mép thì đậm, càng vênh càng loang và lệch xuống dưới bên phải. */
float bongChe(vec2 w, float nen) {
  float h = max(cao(w) - nen, 0.); vec2 xe = vec2(.22, .42) * h;
  float gan = 1. - smoothstep(-.012, .03 + h * .5, hop(vao(w, u_cvt)));
  float xa = 1. - smoothstep(-.02 - h * .5, .03 + h * .9, hop(vao(w - xe, u_cvt)));
  return clamp(.5 * gan / (1. + h * 2.4) + .36 * xa, 0., .78);
}`;
const DINH = `
attribute vec2 a;
uniform vec4 u_vt, u_cong, u_song, u_khung; uniform vec3 u_an, u_nghieng; uniform float u_la;
varying vec2 v_l, v_w; varying vec3 v_n;
vec3 uon(vec2 p) {
  float e = abs(u_cong.x) * .5 + abs(u_cong.y) * .7, L = e + .14, q = clamp((.14 - dot(p, u_cong.xy)) / L, 0., 1.), b = u_cong.z;
  float z = b * q * q - u_cong.w * p.x * p.x; vec2 r = p + u_cong.xy * (2. * b * b * q * q * q / (3. * L));
  z += u_song.x * sin(dot(p, u_song.zw) * 5.5 - u_song.y);
  vec2 d = p - u_an.xy; z -= u_an.z * exp(-dot(d, d) * 16.);
  return vec3(r, z);
}
vec3 quay(vec3 p) { float c = cos(u_vt.w), s = sin(u_vt.w); return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); }
vec3 nghieng(vec3 p) {
  float c = cos(u_nghieng.x), s = sin(u_nghieng.x); p = vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x);
  c = cos(u_nghieng.y); s = sin(u_nghieng.y); return vec3(p.x, c * p.y + s * p.z, c * p.z - s * p.y);
}
void main() {
  vec2 p = (a - .5) * vec2(${(1 + 2 * LE).toFixed(3)}, ${(1.4 + 2 * LE).toFixed(3)});
  vec3 g = uon(p), n = cross(uon(p + vec2(.008, 0.)) - g, uon(p + vec2(0., .008)) - g), w = quay(g) + u_vt.xyz, m = nghieng(w);
  v_l = p; v_w = w.xy; v_n = nghieng(quay(normalize(n)));
  float k = 4.2 / (4.2 - m.z) * u_nghieng.z; vec2 px = u_khung.zw + m.xy * k * u_la;
  gl_Position = vec4(px.x / u_khung.x * 2. - 1., 1. - px.y / u_khung.y * 2., 0., 1.);
}`;
const MAT = `
varying vec2 v_l, v_w; varying vec3 v_n;
uniform sampler2D u_a, u_b; uniform vec4 u_pha; uniform float u_px, u_coChe, u_nen;
${CHUNG}
void main() {
  float d = hop(v_l), aa = NET, mo = clamp(.5 - d / aa, 0., 1.); if (mo <= 0.) discard;
  vec2 uv = v_l / vec2(1., 1.4) + .5; vec3 m = mix(texture2D(u_a, uv).rgb, texture2D(u_b, uv).rgb, u_pha.x);
  vec3 n = normalize(v_n), l = normalize(vec3(-.36, -.64, 1.)), h = normalize(l + vec3(0., 0., 1.));
  float s = .985 * mix(1., max(dot(n, l), 0.) / l.z, .8);
  // Mép giấy: cạnh hứng đèn thì sáng, cạnh khuất thì sẫm, nhờ vậy lá bài có bề dày.
  float mep = smoothstep(-.011, -.002, d); s *= 1. + mep * .2 * dot(normalize(v_l * vec2(1.4, 1.) + 1e-4), vec2(-.5, -.86));
  if (u_coChe > .5) s *= 1. - bongChe(v_w, u_nen);
  m *= min(s, 1.08) * vec3(1., .992, .972);
  // Lớp bóng ngoài lá bài: chỗ nào cong về phía đèn thì loá lên một dải.
  m += .2 * pow(max(dot(n, h), 0.), 150.) + .06 * pow(max(dot(n, h), 0.), 24.);
  m += .5 * (1. - smoothstep(0., .17, abs(dot(v_l, vec2(.8, .6)) - u_pha.z)));
  m = mix(m, vec3(dot(m, vec3(.3, .55, .15))) * vec3(.74, .7, .78), u_pha.y);
  gl_FragColor = vec4(m * mo, mo);
}`;
/* Bóng của cả hai lá đổ xuống chiếu. */
const DINH_NEN = `attribute vec2 a; uniform vec4 u_khung; uniform float u_la; varying vec2 v_w; void main() { v_w = (a * u_khung.xy - u_khung.zw) / u_la; gl_Position = vec4(a.x * 2. - 1., 1. - a.y * 2., 0., 1.); }`;
const NEN = `varying vec2 v_w; uniform vec4 u_dvt;
${CHUNG}
void main() {
  float h = .07 + u_dvt.z, g = hop(vao(v_w - vec2(.16, .34) * h, u_dvt)), b = .72 * (1. - smoothstep(-h * .5, .03 + h * 1.5, g));
  b = 1. - (1. - b) * (1. - bongChe(v_w, -.07)); gl_FragColor = vec4(0., 0., 0., b * .9);
}`;

type Ct = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
export type TenAnh = "lung" | "che" | "moi" | "moiSo";

export class BanNan {
  readonly canvas = document.createElement("canvas"); hong = false;
  private g: WebGLRenderingContext; private la!: Ct; private nen!: Ct; private anh: Partial<Record<TenAnh, WebGLTexture>> = {}; private luoi!: WebGLBuffer; private o!: WebGLBuffer; private chi!: WebGLBuffer; private so = 0;
  private k: Khung = { w: 1, h: 1, tx: 0, ty: 0, la: 1 }; private min = 1;
  constructor() {
    const g = this.canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
    if (!g) throw new Error("Máy này không có WebGL"); this.g = g;
    const dao = !!g.getExtension("OES_standard_derivatives");
    const dau = `${dao ? "#extension GL_OES_standard_derivatives : enable\n" : ""}#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n#define NET ${dao ? "max(fwidth(d), .0008) * 1.15" : "u_px"}\n`;
    this.la = this.ct(DINH, dau + MAT, ["u_vt", "u_cong", "u_song", "u_khung", "u_an", "u_nghieng", "u_la", "u_a", "u_b", "u_pha", "u_px", "u_coChe", "u_nen", "u_cvt", "u_ccong"]);
    this.nen = this.ct(DINH_NEN, dau + NEN, ["u_khung", "u_la", "u_dvt", "u_cvt", "u_ccong"]);
    const diem: number[] = [], chi: number[] = [];
    for (let j = 0; j <= HANG; j++) for (let i = 0; i <= COT; i++) diem.push(i / COT, j / HANG);
    for (let j = 0; j < HANG; j++) for (let i = 0; i < COT; i++) { const a = j * (COT + 1) + i, b = a + COT + 1; chi.push(a, a + 1, b, b, a + 1, b + 1); }
    this.so = chi.length; this.luoi = g.createBuffer()!; g.bindBuffer(g.ARRAY_BUFFER, this.luoi); g.bufferData(g.ARRAY_BUFFER, new Float32Array(diem), g.STATIC_DRAW);
    this.chi = g.createBuffer()!; g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.chi); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(chi), g.STATIC_DRAW);
    this.o = g.createBuffer()!; g.bindBuffer(g.ARRAY_BUFFER, this.o); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
    this.canvas.addEventListener("webglcontextlost", () => { this.hong = true; });
  }
  private ct(v: string, f: string, ten: string[]): Ct {
    const g = this.g, p = g.createProgram()!;
    for (const [loai, ma] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]] as const) { const s = g.createShader(loai)!; g.shaderSource(s, ma); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s) ?? "shader"); g.attachShader(p, s); }
    g.bindAttribLocation(p, 0, "a"); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) ?? "link");
    return { p, u: Object.fromEntries(ten.map((t) => [t, g.getUniformLocation(p, t)])) };
  }
  nap(ten: TenAnh, nguon: HTMLCanvasElement) {
    const g = this.g, t = (this.anh[ten] ??= g.createTexture()!);
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, nguon);
    for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]] as const) g.texParameteri(g.TEXTURE_2D, k, v);
  }
  /** `min`: số pixel thật trên một pixel CSS. */
  khung(k: Khung, min: number) {
    this.k = k; this.min = min; const w = Math.max(1, Math.round(k.w * min)), h = Math.max(1, Math.round(k.h * min));
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; } this.g.viewport(0, 0, w, h);
  }
  ve({ che: c, duoi: d, nghieng, phong, khum }: Canh) {
    if (this.hong) return; const g = this.g, { w, h, tx, ty, la } = this.k, cvt = [c.x, c.y, c.z, c.xoay] as const, ccong = [c.hx, c.hy, c.cong, khum] as const;
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.enableVertexAttribArray(0);
    let u = this.nen.u; g.useProgram(this.nen.p); g.bindBuffer(g.ARRAY_BUFFER, this.o); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.uniform4f(u.u_khung, w, h, tx, ty); g.uniform1f(u.u_la, la * phong); g.uniform4f(u.u_dvt, d.x, d.y, d.z, d.xoay); g.uniform4f(u.u_cvt, ...cvt); g.uniform4f(u.u_ccong, ...ccong); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    u = this.la.u; g.useProgram(this.la.p); g.bindBuffer(g.ARRAY_BUFFER, this.luoi); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.chi);
    g.uniform4f(u.u_khung, w, h, tx, ty); g.uniform1f(u.u_la, la); g.uniform3f(u.u_nghieng, nghieng[0], nghieng[1], phong); g.uniform1f(u.u_px, 1.4 / (la * this.min)); g.uniform4f(u.u_cvt, ...cvt); g.uniform4f(u.u_ccong, ...ccong); g.uniform1i(u.u_a, 0); g.uniform1i(u.u_b, 1);
    const buoc = (a: TenAnh, b: TenAnh, f: () => void) => { const x = this.anh[a], y = this.anh[b] ?? x; if (!x || !y) return; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, x); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, y); f(); g.drawElements(g.TRIANGLES, this.so, g.UNSIGNED_SHORT, 0); };
    buoc(d.ngua ? "moi" : "lung", d.ngua ? "moiSo" : "lung", () => { g.uniform4f(u.u_vt, d.x, d.y, d.z, d.xoay); g.uniform4f(u.u_cong, 0, 1, 0, khum); g.uniform4f(u.u_song, d.song, d.pha, .55, .85); g.uniform3f(u.u_an, 0, 0, 0); g.uniform4f(u.u_pha, d.so, d.xam, d.chop, 0); g.uniform1f(u.u_coChe, 1); g.uniform1f(u.u_nen, d.z); });
    // Bay khuất khỏi màn hình rồi thì khỏi vẽ.
    if (Math.abs(c.x) < 3.2 && Math.abs(c.y) < 4.4) buoc("che", "che", () => { g.uniform4f(u.u_vt, ...cvt); g.uniform4f(u.u_cong, ...ccong); g.uniform4f(u.u_song, 0, 0, 0, 0); g.uniform3f(u.u_an, c.anx, c.any, c.an); g.uniform4f(u.u_pha, 0, 0, 9, 0); g.uniform1f(u.u_coChe, 0); });
  }
}

let chung: BanNan | null | undefined;
/** Cả ván dùng chung một canvas. Máy không vẽ được thì trả về null, màn nặn tự chuyển sang bản DOM. */
export function layBan(): BanNan | null {
  if (chung?.hong) chung = undefined;
  if (chung === undefined) { try { chung = new BanNan(); } catch { chung = null; } }
  return chung;
}
