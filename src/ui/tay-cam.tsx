"use client";
import { useEffect, type ReactNode } from "react";
import { MatNguoi } from "@/art/nguoi";
import { usePhong } from "@/client/phong-ctx";
import { Bang, Nut, SoHat, VanMoi } from "./bits";
import { NutCam } from "./cam-xuc";
import { guiLink } from "./qr";

/* Khi bàn đang ở trên TV, điện thoại chỉ còn phần của mình. */

export const HinhTV = () => <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="13.500" rx="2.500" fill="none" stroke="currentColor" strokeWidth="2.600" /><path d="M8 21H16" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" /></svg>;

/** Hết ván: phần của mình thôi, cả nhà coi trên TV. */
export function KetToi({ tua, so, ghi, chu = "Ván nữa", children }: { tua: string; so?: number; ghi?: ReactNode; chu?: string; children?: ReactNode }) {
  const { toi } = usePhong();
  return (
    <div className="phu-kin kt" role="dialog" aria-label="Kết quả của bạn">
      <NutCam className="cam-goc" />
      <div className="kt-toi"><MatNguoi ai={toi.mat} /><div><h2>{tua}</h2>{so !== undefined && <SoHat so={so} dau />}{ghi && <p>{ghi}</p>}</div></div>
      {children}
      <VanMoi chu={chu} />
    </div>
  );
}

/** Bật, tắt bàn chung trên TV. Chủ mở bảng này ra là bật luôn, khỏi bấm thêm. */
export function BangTV() {
  const { x, laChu, goc, gui, dangGui, setBang, nhacNho } = usePhong();
  const link = `${goc ?? location.origin}/tv/${x.ma}`, tat = x.tv === "tat";
  // Chỉ bật lúc vừa mở bảng.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (laChu && tat) void gui({ t: "tv", bat: true }); }, []);
  return (
    <Bang ten="Màn hình TV">
      <p>Mở link này trên TV hay laptop. Bàn hiện ở đó, điện thoại mỗi người chỉ còn bài của mình.</p>
      <b className="tv-link">{link.replace(/^https?:\/\//, "")}</b>
      <p className={`tv-dang ${x.tv === "co" ? "co" : ""}`} role="status"><HinhTV />{x.tv === "co" ? "TV đang chiếu" : tat ? "Đang tắt" : "Chờ TV mở link…"}</p>
      <div className="bang-nut">
        <Nut className="nut-rong" onClick={async () => { const l = await guiLink(link); if (l) nhacNho(l); }}>Gửi link</Nut>
        {laChu && (tat ? <Nut kieu="phu" className="nut-rong" disabled={dangGui} onClick={() => gui({ t: "tv", bat: true })}>Bật màn hình TV</Nut> : <Nut kieu="phu" className="nut-do nut-rong" disabled={dangGui} onClick={() => { setBang(null); void gui({ t: "tv", bat: false }); }}>Tắt màn hình TV</Nut>)}
      </div>
    </Bang>
  );
}
