// Đóng cả bộ trò chơi (chơi với máy) thành một file HTML để gửi link chơi thử.
import { build } from "esbuild";
import { mkdir, writeFile } from "node:fs/promises";

const r = await build({
  entryPoints: ["scripts/preview.tsx"], bundle: true, write: false, outdir: "preview", minify: true, charset: "utf8",
  jsx: "automatic", alias: { "@": "./src" }, loader: { ".woff2": "dataurl", ".woff": "empty" }, target: ["safari16", "chrome111"],
  define: { "process.env.NODE_ENV": '"production"' }, logLevel: "error",
});
const lay = (e) => r.outputFiles.find((f) => f.path.endsWith(e)).text;
const html = `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8">
<title>Trải Chiếu</title>
<meta name="claude:search" content="Trải Chiếu, bộ trò chơi Tết Việt Nam: tiến lên miền Nam, cát tê, xì dách, lô tô và bầu cua bằng hạt dưa. Bản chơi thử với máy ngay trong trình duyệt, tối ưu cho điện thoại.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<style>${lay(".css")}</style></head>
<body><div id="goc" style="height:100%"></div>
<script>${lay(".js").replaceAll("</script", "<\\/script")}</script></body></html>`;
await mkdir("preview", { recursive: true });
await writeFile("preview/index.html", html);
console.log(`preview/index.html ${(html.length / 1024).toFixed(0)} KB`);
