"use client";
import { datTieng, useTieng } from "@/client/am-thanh";
import { usePhong } from "@/client/phong-ctx";
import type { Tro } from "@/game/kieu";
import { Bang, Nut } from "./bits";
import { CuaChieu } from "./cua";
import { NhuongCai, nhuongDuoc } from "./nhuong-cai";
import { BangTV } from "./tay-cam";

export const LUAT: Record<Tro, string[]> = {
  "tien-len": [
    "Luật miền Nam: 3 nhỏ nhất, 2 (heo) lớn nhất; bích, chuồn, rô, cơ. Ván đầu ai có lá nhỏ nhất thì đi trước.",
    "3 đôi thông chặt 1 heo. Tứ quý chặt 1 heo, đôi heo, 3 đôi thông. 4 đôi thông chặt hết các bộ đó, không cần vòng.",
    "Bét trả nhất 2 lần cược (2 người chơi thì 1 lần). Bốn người thì ba trả nhì 1 lần.",
    "Heo đen 1 lần, heo đỏ 2 lần, 3 đôi thông 3 lần, tứ quý 4 lần, 4 đôi thông 5 lần, tính cho cả chặt lẫn thối. Chặt chồng thì người bị chặt sau cùng trả hết.",
    "Cóng (chưa ra lá nào) trả nhất 3 lần. Tới trắng ăn mỗi nhà 3 lần: tứ quý heo, sảnh rồng, 5 đôi thông, 6 đôi.",
  ],
  "cat-te": [
    "Kéo lá bài lên để đánh, kéo xuống để úp. Bấm chọn rồi dùng nút cũng được.",
    "Mỗi người 6 lá. Át lớn nhất, 2 nhỏ nhất, không có chất chủ. Muốn chặn thì ra lá cùng chất lớn hơn, không thì úp một lá.",
    "Ai ăn vòng nào thì có một tùng và đi đầu vòng sau. Hết 4 vòng mà chưa có tùng là chết tùng, nghỉ luôn.",
    "Còn 2 lá thì chưng. Người ăn vòng 4 đưa ra một lá ngửa, lần lượt theo chiều kim đồng hồ, ai ra lá cùng chất lớn hơn thì giành quyền chưng. Không giành cũng phải đưa ra một lá ngửa.",
    "Lá cuối thì sổ. Người giữ quyền chưng sổ là hết ván: các lá còn lại tự lật theo, ai có lá cùng chất lớn hơn thì ăn, không ai có thì người giữ chưng ăn.",
    "Thua chưng trả 1 lần cược, chết tùng trả 2 lần. Tới trắng ăn mỗi nhà 3 lần: tứ quý, 6 lá cùng chất, 6 lá đều dưới 6.",
  ],
  "xi-dach": [
    "J, Q, K tính 10. Át tính 1, 10 hoặc 11; từ bốn lá trở lên chỉ tính 1. Quá 21 là quắc.",
    "Con phải đủ 16 mới dằn, cái đủ 15 mới xét. Rút tối đa 5 lá.",
    "Kéo lá trên bộ bài về phía mình để rút, rồi kéo lá che qua một bên để nặn. Quá 20 giây thì lá tự mở.",
    "Xì bàng (2 át) ăn 3 lần. Xì dách và ngũ linh ăn 2 lần. Cùng điểm hay cùng quắc thì huề.",
  ],
  "lo-to": ["Người kêu bấm Kêu số, mỗi lần bấm ra một con.", "Mỗi vé một lần cược bỏ vào hũ. Ai đủ 5 số trên một hàng thì bấm Kinh.", "Kinh trùng trong 3 giây thì chia đều hũ."],
  "bau-cua": ["Đặt hạt lên con nào cũng được. Ra bao nhiêu hột trùng thì ăn bấy nhiêu lần, không ra thì cái ăn.", "Người làm cái không đặt, chỉ xốc và chung hạt."],
};

export function Menu() {
  const { x, laChu, gui, setBang, setNhin, roi, cucBo } = usePhong(), tieng = useTieng();
  const lam = (f: () => unknown) => () => { setBang(null); void f(); };
  return (
    <Bang ten={x.ban ? "Luật chơi" : "Tuỳ chọn"}>
      {x.ban && <ul className="luat">{"tay" in x.ban && <li>Bấm đúp vào màn hình để úp bài mình xuống, bấm đúp lần nữa để mở ra.</li>}{LUAT[x.tro].map((l) => <li key={l}>{l}</li>)}</ul>}
      <div className="bang-nut">
        <Nut kieu="phu" onClick={lam(() => setNhin("so"))}>Kết sổ</Nut>
        {nhuongDuoc(x) && <Nut kieu="phu" onClick={() => setBang(<NhuongCai />)}>Nhường cái</Nut>}
        {laChu && x.ban && <Nut kieu="phu" onClick={lam(() => gui({ t: "ve-phong" }))}>Nghỉ ván, đổi trò</Nut>}
        <Nut kieu="phu" onClick={() => datTieng(!tieng)}>{tieng ? "Tắt tiếng" : "Bật tiếng"}</Nut>
        {!cucBo && (laChu || x.tv !== "tat") && <Nut kieu="phu" onClick={() => setBang(<BangTV />)}>Màn hình TV</Nut>}
        {laChu && !cucBo && <Nut kieu="phu" onClick={() => setBang(<CuaChieu />)}>Ai được vào?</Nut>}
        <Nut kieu="phu" className="nut-do" onClick={lam(roi)}>Rời chiếu</Nut>
      </div>
    </Bang>
  );
}
