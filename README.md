# Trải Chiếu

Bộ trò chơi Tết cho cả nhà: tiến lên, xì dách, lô tô, bầu cua và lì xì. Mỗi người một điện thoại, vào chung một chiếu bằng mã bốn số.

**Hiện trạng: bản duyệt giao diện.** Mười màn hình chạm thử được với dữ liệu mẫu trong `src/data/mau.ts`. Chưa có luật chơi đầy đủ, chưa nối mạng.

```bash
npm install
npm run dev
```

- `/` là app, `/duyet` bày cả mười màn cạnh nhau.
- `npm run preview:html` đóng trang duyệt thành một file `preview/index.html`.
- `src/art` hình vẽ SVG, `src/screens` từng màn, `src/ui` thành phần chung và CSS.
