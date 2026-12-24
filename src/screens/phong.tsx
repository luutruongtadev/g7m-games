"use client";
import { Dep, MatNguoi } from "@/art/nguoi";
import { usePhong } from "@/client/phong-ctx";
import { TOI_DA } from "@/game/kieu";
import type { NguoiXem } from "@/game/phong";
import { Bang, lxCho, ManHinh, Nut, NutMenu, SoHat } from "@/ui/bits";
import { NutCam } from "@/ui/cam-xuc";
import { CuaChieu, HinhCua, TEN_CUA } from "@/ui/cua";
import { guiLink, MaQR } from "@/ui/qr";
import { BangTV, HinhTV } from "@/ui/tay-cam";
import { DoTro, TRO } from "@/ui/tro";

const T = [50, 2], TT = [22, 8], TP = [78, 8], L = [5, 50], R = [95, 50], DT = [18, 86], DP = [82, 86];
const CHO: number[][][] = [[], [T], [TT, TP], [TT, T, TP], [L, TT, TP, R], [L, TT, T, TP, R], [DT, L, TT, TP, R, DP], [DT, L, TT, T, TP, R, DP]];

export function Phong() {
  const { x, toi, laChu, gui, dangGui, goc, cucBo, setBang, setNhin, nhacNho, ten, ai } = usePhong();
  const con = x.nguoi.filter((n) => !n.roi);
  const cho = TOI_DA[x.tro], that = con.filter((n) => !n.may).length;
  const khac = con.filter((n) => n.id !== toi.id);
  const link = `${goc ?? location.origin}/vao/${x.ma}`;
  const gui1 = async () => { const l = await guiLink(link); if (l) nhacNho(l); };
  const moiRa = (n: NguoiXem) => setBang(
    <Bang ten={n.ten}><p>{n.may ? "Người chơi máy." : n.xa ? "Đang chơi từ xa." : "Đang ở cùng Wi-Fi."}</p>
      <div className="bang-nut"><Nut kieu="phu" className="nut-do" onClick={() => { setBang(null); void gui({ t: "duoi", ai: n.id }); }}>Mời {n.ten} ra khỏi chiếu</Nut></div></Bang>);
  return (
    <ManHinh ten="Phòng chờ" className="gach phong">
      <header className="phong-dau"><NutMenu /><h1>{x.ten}</h1>{!cucBo && <button type="button" className="chu-nut" onClick={() => setNhin("hai")}>Lì xì{lxCho(x) ? ` (${lxCho(x)})` : ""}</button>}</header>
      <div className="phong-than">
      {!cucBo && (
        <div className="ma-phong">
          <MaQR chu={link} nhan="Mã QR vào chiếu" />
          <div><span>{x.khoa ? "Chiếu đang khoá" : "Quét, hoặc nhập mã"}</span><b>{x.ma}</b></div>
          <button type="button" className="gui-link" onClick={gui1} aria-label="Gửi link cho cả nhà"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.500M12 3.500L7.500 8M12 3.500L16.500 8M4.500 13V18.500C4.500 19.600 5.400 20.500 6.500 20.500H17.500C18.600 20.500 19.500 19.600 19.500 18.500V13" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" /></svg>Gửi link</button>
          {(laChu || x.tv !== "tat") && <div className="phong-cua">{laChu && <button type="button" className={`cua-chieu ${x.cua}`} onClick={() => setBang(<CuaChieu />)}><HinhCua cua={x.cua} /><span>{TEN_CUA[x.cua]}</span><u>Đổi</u></button>}
            <button type="button" className={`nut-tv ${x.tv}`} onClick={() => setBang(<BangTV />)} aria-label="Màn hình TV"><HinhTV />{x.tv === "co" ? "Đang chiếu" : "TV"}</button></div>}
        </div>
      )}
      <div className="phong-san">
        <div className="chieu-hoa"><span className="giua"><DoTro tro={x.tro} /></span></div>
        {khac.map((n, i) => {
          const [l, t] = (CHO[khac.length] ?? CHO[7])[i] ?? T;
          return (
            <button key={n.id} type="button" data-ghe={n.id} className={`nguoi-ngoi ${n.vang ? "ghe-vang" : ""}`} style={{ left: `${l}%`, top: `${t}%` }} disabled={!laChu} onClick={() => moiRa(n)} aria-label={laChu ? `${n.ten}, mời ra` : n.ten}>
              <MatNguoi ai={n.mat} /><b>{n.ten}</b>{n.may ? <small>máy</small> : n.xa ? <small>ở xa</small> : null}
            </button>
          );
        })}
        <span className="nguoi-ngoi" style={{ left: "50%", top: "84%" }}><NutCam /><b>Bạn</b></span>
      </div>
      <div className="hang-dep">
        {con.map((n) => <Dep key={n.id} kieu={n.dep} mau={n.mau} />)}
        <span>{con.length < cho ? `${con.length}/${cho} người` : `Đủ ${cho} người`}</span>
        {laChu && con.length < cho && <button type="button" className="chu-nut" disabled={dangGui} onClick={() => gui({ t: "them-may" })}>Thêm máy</button>}
      </div>
      </div>
      <footer className="phong-chan">
        <div className="chon-tro" role="radiogroup" aria-label="Chọn trò">
          {TRO.map((t) => <button key={t.id} type="button" role="radio" aria-checked={t.id === x.tro} className={that > TOI_DA[t.id] ? "qua-dong" : ""} disabled={!laChu} onClick={() => gui({ t: "tro", tro: t.id })}>{t.ten}</button>)}
        </div>
        <div className="phong-cuoi">
          <div className="buoc"><button type="button" aria-label="Bớt hạt mỗi ván" disabled={!laChu || x.cuoc <= 5} onClick={() => gui({ t: "cuoc", cuoc: x.cuoc - 5 })}>−</button><span><SoHat so={x.cuoc} /><small>mỗi ván</small></span><button type="button" aria-label="Thêm hạt mỗi ván" disabled={!laChu || x.cuoc >= 50} onClick={() => gui({ t: "cuoc", cuoc: x.cuoc + 5 })}>+</button></div>
          {laChu ? <Nut disabled={con.length < 2 || dangGui} onClick={() => gui({ t: "bat-dau" })}>{con.length < 2 ? "Chờ thêm người" : "Bắt đầu"}</Nut> : <p className="cho-chu">Chờ {ai(x.chu).id === toi.id ? "bạn" : ten(x.chu)} bắt đầu</p>}
        </div>
      </footer>
    </ManHinh>
  );
}
