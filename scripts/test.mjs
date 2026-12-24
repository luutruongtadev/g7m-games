// Gộp test TypeScript bằng esbuild rồi chạy bằng node:test.
import { build } from "esbuild";
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
const ds = readdirSync("test").filter((f) => f.endsWith(".test.ts") && (!process.argv[2] || f.includes(process.argv[2])));
await build({ entryPoints: ds.map((f) => `test/${f}`), bundle: true, platform: "node", format: "esm", outdir: ".test-build", outExtension: { ".js": ".mjs" }, alias: { "@": "./src" }, jsx: "automatic", logLevel: "error", packages: "external" });
process.exit(spawnSync("node", ["--test", ...ds.map((f) => `.test-build/${f.replace(/\.ts$/, ".mjs")}`)], { stdio: "inherit" }).status ?? 1);
