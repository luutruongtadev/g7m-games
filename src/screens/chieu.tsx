"use client";
import { useEffect } from "react";
import { MatNguoi } from "@/art/nguoi";
import type { Kenh } from "@/client/kenh";
import { PhongProvider, usePhong } from "@/client/phong-ctx";
import { useUngDung } from "@/client/ung-dung";
import type { XemBC, XemCT, XemLT, XemTL, XemXD } from "@/game/phong";
import { choSan, ManHinh, Nut } from "@/ui/bits";
import { BauCua } from "./bau-cua";
import { CatTe } from "./cat-te";
import { KetSo } from "./ket-so";
import { LiXiTrongChieu } from "./li-xi";
import { LoTo } from "./lo-to";
import { Phong } from "./phong";
import { TienLen } from "./tien-len";
import { XiDach } from "./xi-dach";

/** Một chiếu đang trải: phòng chờ, bàn chơi, lì xì và kết sổ. */
export function Chieu({ kenh, cucBo, roi, boGhe, ma }: { kenh: Kenh; cucBo: boolean; roi: () => void; boGhe: () => void; ma: string }) {
  const { di } = useUngDung();
  return (
    <PhongProvider kenh={kenh} cucBo={cucBo} roi={roi}
      cho={<ManHinh ten="Đang vào" className="gach cho"><p>Đang vào chiếu…</p></ManHinh>}
      hong={(chu) => (
        <ManHinh ten="Không vào được" className="gach cho"><MatNguoi ai="ba" /><p>{chu}</p>
          <div className="hai-nut"><Nut kieu="phu" onClick={() => { boGhe(); di({ t: "nha" }); }}>Về nhà</Nut><Nut onClick={() => { boGhe(); di({ t: "vao", ma }); }}>Vào lại</Nut></div></ManHinh>
      )}>
      <TrongChieu />
    </PhongProvider>
  );
}

function TrongChieu() {
  const { x, nhin, nhacNho } = usePhong();
  // Đang coi lì xì mà cả nhà chỉ còn chờ mình thì nhắc một tiếng.
  const nho = nhin !== "ban" && x.sanSang.length > 0 && choSan(x).chiCho;
  useEffect(() => { if (nho) nhacNho("Cả nhà chờ bạn sẵn sàng ván mới"); }, [nho, nhacNho]);
  if (x.dong || nhin === "so") return <KetSo />;
  if (nhin === "hai") return <LiXiTrongChieu />;
  const b = x.ban;
  if (!b) return <Phong />;
  // `key` theo ván để mỗi ván mới là một màn sạch.
  if (b.tro === "tien-len") return <TienLen key={b.van} b={b as XemTL} />;
  if (b.tro === "cat-te") return <CatTe key={b.van} b={b as XemCT} />;
  if (b.tro === "xi-dach") return <XiDach key={b.van} b={b as XemXD} />;
  if (b.tro === "lo-to") return <LoTo key={b.van} b={b as XemLT} />;
  return <BauCua b={b as XemBC} />;
}
