"use client";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { HinhTha, TEN_CAM } from "@/art/cam-xuc";
import { MatNguoi } from "@/art/nguoi";
import { usePhong, type HinhBay } from "@/client/phong-ctx";
import { DS_CAM, type HinhCam, type Tro } from "@/game/kieu";

type Diem = { x: number; y: number };
/** Tâm của một phần tử, tính trong khung `.man`. Bàn tiến lên có khi đang xoay 90 độ, bàn trên TV thì phóng to thu nhỏ, nên phải tính ngược lại. */
function tam(man: HTMLElement, e: Element): Diem | null {
  const r = e.getBoundingClientRect(), k = man.getBoundingClientRect(), bien = getComputedStyle(man).transform; if (!r.width) return null;
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  return bien !== "none" && new DOMMatrixReadOnly(bien).b > .5 ? { x: y - k.top, y: k.right - x } : { x: (x - k.left) * man.offsetWidth / k.width, y: (y - k.top) * man.offsetHeight / k.height };
}
const kep = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Mặt mình, bấm vô là mở khay cảm xúc. Hình mình thả cũng bay lên từ đây. */
export function NutCam({ className = "" }: { className?: string }) {
  const { toi, setBang } = usePhong();
  return (
    <button type="button" className={`nut-cam ${className}`} data-ghe={toi.id} aria-label="Thả cảm xúc" aria-haspopup="dialog"
      onClick={(e) => { const o = e.currentTarget, man = o.closest<HTMLElement>(".man")!; setBang(<KhayCam neo={tam(man, o)!} duoi={tam(man, o)!.y > man.offsetHeight / 2} />); }}>
      <MatNguoi ai={toi.mat} />
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#fff" /><circle cx="12" cy="12" r="9.800" fill="#FFC61A" /><path d="M7.200 13C8 16.300 9.800 17.600 12 17.600C14.200 17.600 16 16.300 16.800 13Z" fill="#7A1020" /><circle cx="8.700" cy="9.300" r="1.600" fill="#2A1030" /><circle cx="15.300" cy="9.300" r="1.600" fill="#2A1030" /></svg>
    </button>
  );
}

/** Khay tám hình, mở ra cạnh mặt mình, có đuôi chỉ về đó. Chạm một hình là thả liền. */
function KhayCam({ neo, duoi }: { neo: Diem; duoi: boolean }) {
  const { toi, setBang, tha } = usePhong(), dong = () => setBang(null), chon = (h: HinhCam) => { dong(); tha(h); };
  return (
    <div className="khay-nen" onClick={(e) => { if (e.target === e.currentTarget) dong(); }}>
      <div className={`khay ${duoi ? "khay-duoi" : ""}`} role="dialog" aria-modal="true" aria-label="Thả cảm xúc" style={{ "--nx": `${neo.x}px`, "--ny": `${neo.y}px` } as CSSProperties} onKeyDown={(e) => { if (e.key === "Escape") dong(); }}>
        {DS_CAM.map((h, i) => <button key={h} type="button" autoFocus={!i} onClick={() => chon(h)}><HinhTha hinh={h} n={toi} /><span>{TEN_CAM[h]}</span></button>)}
      </div>
    </div>
  );
}

/* Trò không có hàng ghế, hay người đang đứng coi ván dở, thì hình hiện ở mấy chỗ này. Mỗi người một chỗ cố định, tính theo phần trăm của màn. */
const CHO: Partial<Record<Tro, [number, number][]>> = { "bau-cua": [[16, 15], [84, 15], [16, 27], [84, 27]], "lo-to": [[84, 15], [58, 15], [84, 28], [58, 28]], "tien-len": [[30, 34], [70, 34]] };
const CHO_KHAC: [number, number][] = [[17, 40], [83, 40], [17, 54], [83, 54]];

/** Lớp trong suốt phủ trên bàn, chỗ mấy hình cảm xúc bay lên. Không chặn tay. */
export function LopCam() {
  const { bay, x } = usePhong();
  return <div className="lop-cam">{bay.filter((b) => x.nguoi.some((n) => n.id === b.ai)).map((b) => <MotHinh key={b.so} b={b} />)}</div>;
}
function MotHinh({ b }: { b: HinhBay }) {
  const { x, ai, ten } = usePhong(), o = useRef<HTMLDivElement>(null), luc = useRef({ x, b });
  useLayoutEffect(() => {
    const e = o.current!, man = e.closest<HTMLElement>(".man")!, { x, b } = luc.current, co = e.offsetWidth, W = man.offsetWidth, H = man.offsetHeight;
    // Có bảng kết quả che bàn thì tìm mặt người đó trên bảng, không thì ở ghế.
    const phu = man.querySelector(".phu-kin"), ds = [...man.querySelectorAll(`[data-ghe="${b.ai}"]`)], g = phu ? ds.find((d) => phu.contains(d)) : ds[0], t = g && tam(man, g.querySelector("svg") ?? g);
    const cho = (x.ban && CHO[x.ban.tro]) ?? CHO_KHAC, k = cho[x.nguoi.filter((n) => n.id !== x.toi).findIndex((n) => n.id === b.ai) % cho.length] ?? cho[0];
    const den = t ? { x: t.x, y: t.y - co * .3 } : { x: W * k[0] / 100, y: H * k[1] / 100 }, tu = t ?? { x: den.x, y: den.y + co * .7 };
    den.x = kep(den.x, co / 2 + 4, W - co / 2 - 4); den.y = kep(den.y, co / 2 + 2, H - co / 2 - 26);
    for (const [ten, v] of [["left", den.x], ["top", den.y], ["--dx", tu.x - den.x], ["--dy", tu.y - den.y]] as const) e.style.setProperty(ten, `${v.toFixed(1)}px`);
    e.style.setProperty("--tre", `${Math.round(b.tu - performance.now())}ms`);
  }, []);
  return <div ref={o} className="cam-bay" role="status" aria-label={`${ten(b.ai)}: ${TEN_CAM[b.hinh]}`}><HinhTha hinh={b.hinh} n={ai(b.ai)} /><b>{ten(b.ai)}</b></div>;
}
