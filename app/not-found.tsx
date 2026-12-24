import Link from "next/link";
import { MatNguoi } from "@/art/nguoi";
export default function KhongThay() {
  return <main className="app"><section className="man gach cho"><MatNguoi ai="ba" /><p>Đi lạc rồi con ơi, nhà mình không có trang này.</p><Link className="nut nut-chinh" href="/">Về nhà</Link></section></main>;
}
