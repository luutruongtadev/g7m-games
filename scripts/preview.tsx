import { useState } from "react";
import { createRoot } from "react-dom/client";
import "@/ui/chu.css";
import "@/ui/ui.css";
import { UngDung, type Trang } from "@/client/ung-dung";
/* Bản chơi thử một file: cùng luật và giao diện, chỉ chơi với máy vì không có máy chủ. */
function ChoiThu() { const [t, di] = useState<Trang>({ t: "nha" }); return <UngDung trang={t} di={di} cucBo />; }
createRoot(document.getElementById("goc")!).render(<ChoiThu />);
