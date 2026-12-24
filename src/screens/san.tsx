"use client";
import { MatNguoi } from "@/art/nguoi";
import { useGanDay, useVaoChieu } from "@/client/gan-day";
import { useUngDung } from "@/client/ung-dung";
import { TEN_TRO, type ChieuMo, type Tro } from "@/game/kieu";
import { Lui, ManHinh, Nut } from "@/ui/bits";
import { DoTro } from "@/ui/tro";

/** Màu chiếu nhỏ đi theo màu bàn thật của trò đó. */
const MAU: Record<Tro, string> = { "tien-len": "var(--la)", "cat-te": "#5b2a6e", "xi-dach": "#d81e5b", "lo-to": "var(--troi)", "bau-cua": "var(--quat)" };
const tinh = (c: ChieuMo) => (c.toi ? "Bạn đang ngồi đây" : c.day ? "Đủ người rồi" : c.choi ? "Đang chơi, ván sau vô" : "Đang chờ thêm người");

/** Sân nhà: các chiếu đang trải, chạm chiếu nào là vô chiếu đó. */
export function San() {
  const { di, hoSo, trai, dangTrai } = useUngDung(), ds = useGanDay(4_000), { vaoChieu, dang, loi } = useVaoChieu();
  // Chiếu nào cũng cùng Wi-Fi thì khỏi ghi, có lẫn chiếu ở xa mới cần phân biệt.
  const lan = ds?.some((c) => !c.gan);
  return (
    <ManHinh ten="Chọn chiếu" className="gach san">
      <header className="phong-dau"><Lui onClick={() => di({ t: "nha" })} /><h1>Chọn chiếu</h1></header>
      <div className="san-ds">
        {ds?.map((c) => (
          <button key={c.ma} type="button" className={`o-chieu ${c.day ? "het-cho" : ""}`} disabled={c.day || !!dang} onClick={() => void vaoChieu(c)} aria-label={`${c.ten}, ${TEN_TRO[c.tro]}, ${c.so} trên ${c.cho} người, ${tinh(c)}${c.gan ? ", cùng Wi-Fi" : ""}`}>
            <span className="chieu-hoa" style={{ "--sen": MAU[c.tro] } as React.CSSProperties}><span className="giua"><DoTro tro={c.tro} /></span>{lan && c.gan && <i>Cùng Wi-Fi</i>}<span className="chong-mat">{c.mat.map((m, i) => <MatNguoi key={i} ai={m} />)}</span></span>
            <b>{c.ten}</b><small>{TEN_TRO[c.tro]}, {c.so}/{c.cho} người</small>
            <em className={c.toi ? "toi" : ""}>{dang === c.ma ? "Đang vào…" : c.toi ? "Về lại chỗ" : c.day ? "Đủ người" : c.choi ? "Vào, chờ ván sau" : "Vào"}</em>
          </button>
        ))}
        {ds && !ds.length && <div className="san-trong"><MatNguoi ai="ba" /><p><b>Chưa có chiếu nào mở</b>Trải một chiếu mới rồi rủ cả nhà vô, hoặc xin mã của người đang chơi.</p></div>}
      </div>
      <footer className="nha-chan">
        {loi && <p className="gan-day loi-nha" role="alert"><b>{loi}</b></p>}
        <div className="hai-nut"><Nut disabled={dangTrai} onClick={() => (hoSo ? trai() : di({ t: "vao" }))}>{dangTrai ? "Đang trải…" : "Trải chiếu mới"}</Nut><Nut kieu="phu" onClick={() => di({ t: "vao", ma: "" })}>Nhập mã</Nut></div>
      </footer>
    </ManHinh>
  );
}
