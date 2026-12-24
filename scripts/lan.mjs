// Chơi trong nhà không cần internet: một máy tính chạy lệnh này, điện thoại cùng Wi-Fi quét mã để vào.
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { networkInterfaces } from "node:os";
import qrcode from "qrcode-generator";

const cong = process.env.PORT ?? "3000";
const diem = (ip) => (ip.startsWith("192.168.") ? 0 : ip.startsWith("10.") ? 1 : /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ? 2 : 3);
const ds = Object.values(networkInterfaces()).flat().filter((x) => x && x.family === "IPv4" && !x.internal).map((x) => x.address).sort((a, b) => diem(a) - diem(b));
if (!ds.length) { console.error("Máy này chưa nối Wi-Fi hay mạng dây nào."); process.exit(1); }
const goc = `http://${process.env.IP ?? ds[0]}:${cong}`;
const next = ["node_modules/next/dist/bin/next"];
if (!existsSync(".next/BUILD_ID")) { const r = spawnSync(process.execPath, [...next, "build"], { stdio: "inherit" }); if (r.status) process.exit(r.status); }
const q = qrcode(0, "L"); q.addData(goc); q.make();
console.log(`\n${q.createASCII(1, 2)}\n\n  Cả nhà nối cùng Wi-Fi rồi quét mã, hoặc mở  ${goc}\n${ds.length > 1 ? `  Không vào được thì thử: ${ds.slice(1).map((x) => `http://${x}:${cong}`).join("  ")}\n` : ""}  Giữ cửa sổ này mở trong lúc chơi. Tắt là mất ván.\n`);
const c = spawn(process.execPath, [...next, "start", "-H", "0.0.0.0", "-p", cong], { stdio: "inherit", env: { ...process.env, TRAI_CHIEU_GOC: goc } });
c.on("exit", (m) => process.exit(m ?? 0));
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => c.kill(s));
