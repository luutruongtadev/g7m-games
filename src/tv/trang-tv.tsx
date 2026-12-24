"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { MatNguoi } from "@/art/nguoi";
import { moTieng, useDaMo, useTieng } from "@/client/am-thanh";
import { KenhMang, type Kenh } from "@/client/kenh";
import { PhongProvider, usePhong } from "@/client/phong-ctx";
import { moGiong } from "@/client/tho";
import { TEN_TRO, type Tro } from "@/game/kieu";
import type { XemBC, XemCT, XemLT, XemTL, XemXD } from "@/game/phong";
import { LopCam } from "@/ui/cam-xuc";
import { NutTieng } from "@/ui/nut-tieng";
import { CatTeTV, TienLenTV, XiDachTV } from "./bai";
import { KhungCtx, type Khung } from "./ban";
import { BauCuaTV, KetSoTV, LoToTV, PhongTV } from "./hoi";

const MAU: Record<Tro, string> = { "tien-len": "chieu-la", "cat-te": "chieu-man", "xi-dach": "chieu-sen", "lo-to": "chieu-troi", "bau-cua": "chieu-quat" };

/** Màn hình TV: bàn chung của một chiếu, mở bằng link trên TV hay laptop. Chỉ xem, không bấm gì được vào ván. */
export function TrangTV({ ma }: { ma: string | null }) {
  const [kenh, setKenh] = useState<Kenh | null>(null), [san, setSan] = useState(false);
  useEffect(moTieng, []);
  useEffect(() => { setSan(true); if (ma) setKenh(new KenhMang(ma, null)); }, [ma]);
  if (!san) return <main className="tv" />;
  if (!ma) return <Ban im><NhapMa /></Ban>;
  return kenh && (
    <PhongProvider kenh={kenh} cucBo={false} roi={() => {}}
      cho={<Ban><div className="tv-bao"><h1>Đang trải chiếu…</h1></div></Ban>}
      hong={(chu) => <Ban><ChuaBat ma={ma} chu={chu} /></Ban>}>
      <TrongTV />
    </PhongProvider>
  );
}

/** Khung vẽ cao chừng 900, rộng theo hình màn hình, rồi phóng cho vừa khít. Màn hình đứng thì vẫn vẽ ngang, chừa trên dưới. */
function useVua(): Khung & { k: number } {
  const [v, setV] = useState({ W: 1600, H: 900, k: 1 });
  useEffect(() => {
    const do_ = () => { const w = innerWidth, h = innerHeight, W = Math.round(Math.min(2_100, Math.max(1_460, (900 * w) / h))), H = Math.round(Math.min(1_100, Math.max(900, (W * h) / w))); setV({ W, H, k: Math.min(w / W, h / H) }); };
    do_(); addEventListener("resize", do_); return () => removeEventListener("resize", do_);
  }, []);
  return v;
}

function Ban({ lop = "", mau = "chieu-la", im, children }: { lop?: string; mau?: string; /** Chưa có gì để kêu thì khỏi nhắc bật tiếng. */ im?: boolean; children: ReactNode }) {
  const { W, H, k } = useVua(), [chuot, setChuot] = useState(false);
  // Để yên thì giấu con trỏ với mấy cái nút, nhúc nhích chuột mới hiện.
  useEffect(() => {
    let h: ReturnType<typeof setTimeout>; const dong = () => { setChuot(true); clearTimeout(h); h = setTimeout(() => setChuot(false), 3_000); };
    addEventListener("pointermove", dong); addEventListener("keydown", dong); return () => { clearTimeout(h); removeEventListener("pointermove", dong); removeEventListener("keydown", dong); };
  }, []);
  return (
    <main className={`tv chieu ${mau} ${chuot ? "" : "yen"}`}>
      <section className={`man tv-ban ${lop}`} aria-label="Bàn chung" style={{ width: W, height: H, transform: `translate(-50%, -50%) scale(${k})` } as CSSProperties}>
        <KhungCtx.Provider value={{ W, H }}>{children}</KhungCtx.Provider>
      </section>
      {!im && <MoTiengTV />}
    </main>
  );
}

/** Trình duyệt không cho tự kêu: phải có người bấm một cái. Nút nhận sẵn phím OK của điều khiển TV. */
function MoTiengTV() {
  const daMo = useDaMo(), bat = useTieng();
  if (daMo || !bat) return <div className="tv-nut"><NutTieng /><button type="button" className="nut-tieng" aria-label="Toàn màn hình" onClick={() => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen?.().catch(() => {}); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" /></svg></button></div>;
  return <button type="button" autoFocus className="tv-mo-tieng" onClick={() => { moGiong(); void document.documentElement.requestFullscreen?.().catch(() => {}); }}>Bấm OK để bật tiếng</button>;
}

function NhapMa() {
  const r = useRouter(), [ma, setMa] = useState("");
  const di = (m: string) => { if (/^\d{4}$/.test(m)) r.replace(`/tv/${m}`); };
  return (
    <form className="tv-bao" onSubmit={(e) => { e.preventDefault(); di(ma); }}>
      <h1>Màn hình TV</h1>
      <p>Nhập mã bốn số của chiếu</p>
      <input inputMode="numeric" autoComplete="off" autoFocus maxLength={4} aria-label="Mã chiếu" value={ma} onChange={(e) => { const m = e.target.value.replace(/\D/g, "").slice(0, 4); setMa(m); di(m); }} />
    </form>
  );
}
function ChuaBat({ ma, chu }: { ma: string; chu: string }) {
  return (
    <div className="tv-bao">
      <MatNguoi ai="ba" />
      <h1>Chờ chiếu {ma} bật TV</h1>
      <p>Trên điện thoại của chủ chiếu: mở bảng chọn, bấm <b>Màn hình TV</b>. Trang này tự hiện bàn, khỏi tải lại.</p>
      <small>{chu.startsWith("Chiếu") ? "" : chu}</small>
    </div>
  );
}

function TrongTV() {
  const { x, nhac, matMang } = usePhong(), b = x.ban, tro = b?.tro ?? x.tro;
  if (x.dong) return <Ban mau="chieu-la"><KetSoTV /></Ban>;
  const ngoai = b && "ghe" in b ? x.nguoi.filter((n) => !n.roi && !b.ghe.includes(n.id) && !("cai" in b && b.cai === n.id)) : [];
  const chung = b?.tro === "cat-te" && (b as XemCT).an.length >= 4 && (b as XemCT).ghe.length - (b as XemCT).chet.length > 1;
  return (
    <Ban mau={`${MAU[tro]} ${chung ? "ct-chung" : ""}`} lop={`tv-${tro}`}>
      <i className="tv-hoa" aria-hidden="true" />
      {b && <header className="tv-goc"><b>{TEN_TRO[tro]}</b><span>Chiếu {x.ma}</span></header>}
      {!b ? <PhongTV /> : b.tro === "tien-len" ? <TienLenTV key={b.van} b={b as XemTL} /> : b.tro === "cat-te" ? <CatTeTV key={b.van} b={b as XemCT} /> : b.tro === "xi-dach" ? <XiDachTV key={b.van} b={b as XemXD} /> : b.tro === "lo-to" ? <LoToTV key={b.van} b={b as XemLT} /> : <BauCuaTV key={b.van} b={b as XemBC} />}
      {ngoai.length > 0 && <p className="tv-xem">{ngoai.slice(0, 4).map((n) => <MatNguoi key={n.id} ai={n.mat} />)}<span>{ngoai.length > 1 ? `${ngoai.length} người` : ngoai[0].ten} chờ ván sau</span></p>}
      {(matMang || nhac) && <p key={matMang ? "mat" : nhac} className={`tv-tin ${matMang ? "mat" : ""}`} role="status">{matMang ? "Mất mạng, đang nối lại…" : nhac}</p>}
      <LopCam />
    </Ban>
  );
}
