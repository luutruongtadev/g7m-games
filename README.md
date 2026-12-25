# Trải Chiếu

Trò chơi Tết cho cả nhà: tiến lên miền Nam, cát tê, xì dách, lô tô, bầu cua và lì xì. Các ván chơi bằng hạt dưa, không dính tới tiền thật. Mỗi người một điện thoại, vào chung chiếu bằng mã 4 số hoặc mã QR.

## Chơi online, đưa lên Vercel

1. Vào [vercel.com/new](https://vercel.com/new), chọn repo này rồi bấm Deploy.
2. Trong project vừa tạo, mở **Storage**, thêm **Upstash for Redis** (có gói miễn phí), chọn vùng Singapore rồi nối vào project. Vercel tự điền `KV_REST_API_URL` và `KV_REST_API_TOKEN`.
3. Mở **Deployments** và bấm **Redeploy** để bản đang chạy nhận hai biến đó.

Chưa làm bước 2 thì trang vẫn mở được nhưng báo "Máy chủ chưa nối kho Redis" khi trải chiếu.

`vercel.json` đặt máy chủ ở Singapore (`sin1`) cho gần Việt Nam. Nhà ở nơi khác thì đổi vùng, và đặt Redis cùng vùng đó.

## Tự dựng Redis trên VPS (Upstash làm dự phòng)

Không cần sửa code. App gọi Redis qua REST kiểu Upstash, nên `vps/Dockerfile` gói chung Redis, cổng REST [serverless-redis-http](https://github.com/hiett/serverless-redis-http) và Caddy lo HTTPS vào một container.

Cần một VPS có Docker (nên ở Singapore, cùng vùng với Vercel) và một tên miền trỏ về VPS. Tường lửa chỉ mở cổng 80, 443 và SSH.

Chép file `vps/Dockerfile` lên VPS, đứng cùng thư mục với nó rồi build:

```bash
docker build -t redis-trai-chieu - < Dockerfile
```

Chạy một lần, nhớ thay tên miền của mình. Từ đó VPS khởi động lại thì nó cũng tự lên:

```bash
docker run -d --name redis-trai-chieu --restart unless-stopped -p 80:80 -p 443:443 -v redis-trai-chieu:/data -e TEN_MIEN=redis.example.com redis-trai-chieu
```

Không muốn build trên VPS thì lấy image từ Docker Hub: thêm hai secret `DOCKERHUB_USERNAME` và `DOCKERHUB_TOKEN` vào repo (**Settings → Secrets and variables → Actions**), GitHub sẽ tự build và đẩy lên mỗi khi `vps/Dockerfile` trên `main` thay đổi, hoặc khi bấm **Run workflow** trong tab **Actions**. Rồi bỏ bước build, và thay chữ `redis-trai-chieu` cuối lệnh chạy bằng `<tên Docker Hub>/redis-trai-chieu`.

Token tự tạo ở lần chạy đầu và giữ nguyên về sau (muốn tự đặt thì thêm `-e SRH_TOKEN=...`). Xem token:

```bash
docker exec redis-trai-chieu cat /data/token
```

Thử, thấy `{"result":"PONG"}` là được:

```bash
curl https://redis.example.com -H "Authorization: Bearer $(docker exec redis-trai-chieu cat /data/token)" -H "Content-Type: application/json" -d '["PING"]'
```

Rồi sang Vercel. Giữ nguyên Upstash làm kho dự phòng, chỉ thêm hai biến trong **Settings → Environment Variables** rồi bấm **Redeploy**:

| Biến | Giá trị |
| --- | --- |
| `REDIS_CHINH_URL` | `https://` cộng tên miền |
| `REDIS_CHINH_TOKEN` | token vừa xem |

Có đủ hai kho thì:

- Chiếu và lì xì mới vào kho chính (VPS). Kho chính lỗi hay quá 2,5 giây không trả lời thì chiếu mới vào Upstash, khoảng 15 giây sau mới thử lại kho chính.
- Mỗi chiếu ở hẳn kho nó được tạo ra, không chép qua lại. Chiếu cũ trên Upstash vẫn chơi tiếp được. Còn chiếu đang ở VPS mà VPS sập thì phải chờ VPS sống lại, hoặc trải chiếu mới.

Không có Upstash thì chỉ cần hai biến trên. Dữ liệu và token nằm trong volume `redis-trai-chieu`: xoá container không mất, xoá volume mới mất.

## Chơi trong nhà, không cần internet

Cần một máy tính có Node 20.9 trở lên, nối cùng Wi-Fi với điện thoại. Cài một lần lúc còn mạng:

```bash
npm install
```

```bash
npm run build
```

Mỗi lần chơi:

```bash
npm run lan
```

Máy tính hiện mã QR, cả nhà quét để vào. Tắt cửa sổ đó là mất ván đang chơi. Điện thoại không vào được thì xem tường lửa của máy tính có chặn cổng 3000 không.

## Vào chiếu và trong lúc chơi

- Cùng Wi-Fi thì tự thấy chiếu của nhau ở trang đầu. Có từ hai chiếu thì bấm "Chọn" để coi từng chiếu đang chơi trò gì, mấy người, còn chỗ không, rồi chạm vào là vô. Chiếu đang dở ván thì chờ ván sau.
- Chủ chiếu chọn ai được vào, ngay ở phòng chờ hoặc trong bảng chọn: **người có mã** (mặc định, gồm cả người cùng Wi-Fi), **ai cũng được** (chiếu hiện ra cho mọi người đang mở app, kể cả người lạ), hoặc **không ai nữa**.
- Bấm đúp vào màn hình để úp bài mình xuống, bấm đúp lần nữa (hoặc nút "Mở bài") để mở ra. Có ở tiến lên, cát tê và xì dách, kể cả khi bàn ở trên TV. Lúc úp thì điểm với gợi ý cũng giấu luôn. Qua ván mới bài lại ngửa.
- Bấm vô mặt mình trên bàn để thả cảm xúc, cả chiếu cùng thấy hình bay lên. Mỗi người thả được 4 hình trong 5 giây. Chơi một mình với máy thì máy cũng đáp lại.
- Tiếng bật sẵn, tắt trong bảng chọn của từng trò. iPhone gạt im lặng vẫn nghe được, đổi lại nhạc đang mở ở app khác sẽ dừng khi vào chiếu. Tắt tiếng thì app không đụng tới loa nữa.

## Màn hình TV

Bàn chung hiện trên TV hay laptop, điện thoại mỗi người chỉ còn bài và nút của mình.

1. Chủ chiếu bấm **TV** ở phòng chờ, hoặc **Màn hình TV** trong bảng chọn khi đang chơi.
2. Mở `<địa chỉ trang>/tv/<mã chiếu>` trên TV hay laptop. Mở `/tv` thì gõ mã bốn số. Laptop mở trang đầu cũng có sẵn nút "Dùng máy này làm màn hình TV".
3. Bấm OK (hoặc bấm chuột) một cái trên TV để có tiếng.

- Tiến lên và cát tê: chọn bài rồi bấm nút, hoặc vuốt lá bài lên, lá đó bay vào bàn từ phía người đánh. Cát tê kéo xuống là úp, và kéo được cả khi không có TV.
- Tới lượt ai thì máy người đó rung, lắc màn hình và gõ cộc cộc, mười giây chưa đánh thì gọi lại. Trình duyệt trên iPhone không có lệnh rung, app dùng một cách thay thế có từ iOS 18 nên bản iOS nào không chịu thì chỉ còn lắc màn hình và tiếng.
- TV chỉ nhận những gì cả nhà đều được thấy, máy chủ không gửi bài trên tay ai cho nó. Khi đã bật thì ai có mã chiếu cũng mở được trang này để xem.
- Tắt TV thì chừng 20 giây sau bàn tự hiện lại trên điện thoại.
- TV đời cũ mà trình duyệt không mở được thì nối laptop vào TV, hoặc chiếu màn hình laptop lên.

## Luật đang dùng

Mỗi người vào chiếu có 300 hạt. Hết hạt vẫn chơi tiếp được, số âm là đang nợ. "Lần" bên dưới là số lần tiền cược.

Mỗi chiếu chứa đúng số người tối đa của trò đang chọn: tiến lên 4, cát tê 6, xì dách, bầu cua và lô tô 8. Chiếu có máy thì người thật vào sẽ thế chỗ máy. Đổi sang trò ít chỗ hơn thì máy rời trước, còn dư người thì chủ chiếu phải mời bớt ra.

**Hết ván** thì ai cũng bấm "Sẵn sàng" mới chia ván sau. Ghế do máy chơi thì khỏi bấm, ai tắt điện thoại quá 25 giây hoặc bỏ về thì khỏi chờ.

**Tiến lên miền Nam**, 2 đến 4 người.

- Ván đầu ai có lá nhỏ nhất đi trước và phải đánh kèm lá đó. Các ván sau người tới nhất đi trước.
- 3 đôi thông chặt 1 heo. Tứ quý chặt 1 heo, đôi heo, 3 đôi thông. 4 đôi thông chặt tất cả các bộ đó và không cần vòng.
- Bét trả nhất 2 lần (hai người chơi thì 1 lần). Bốn người thì ba trả nhì 1 lần.
- Heo đen 1 lần, heo đỏ 2 lần, 3 đôi thông 3 lần, tứ quý 4 lần, 4 đôi thông 5 lần; tính cho cả bị chặt lẫn thối. Chặt chồng thì người bị chặt sau cùng trả hết.
- Cóng trả nhất 3 lần. Tới trắng ăn mỗi nhà 3 lần: tứ quý heo, sảnh rồng, 5 đôi thông, 6 đôi.
- Mỗi lượt 30 giây, hết giờ thì tự bỏ lượt.

**Cát tê** (bài tùng), 2 đến 6 người.

- Mỗi người 6 lá, át lớn nhất, 2 nhỏ nhất, không có chất chủ. Muốn chặn thì ra lá cùng chất lớn hơn, không thì úp một lá.
- Ai ăn vòng thì có tùng và đi đầu vòng sau. Hết 4 vòng mà chưa có tùng là gục tùng, nghỉ luôn. Chỉ còn một người có tùng thì người đó ăn ván.
- Còn 2 lá thì chưng. Người ăn vòng 4 đưa ra một lá ngửa, rồi lần lượt theo chiều kim đồng hồ, ai ra lá cùng chất lớn hơn thì giành quyền chưng. Không giành được, hoặc không muốn giành, cũng phải đưa ra một lá ngửa và giữ lại một lá.
- Lá cuối thì sổ. Người giữ quyền chưng sổ là hết ván: lá cuối của những người còn lại tự lật theo, ai có lá cùng chất lớn hơn thì ăn, không ai có thì người giữ chưng ăn. Người giữ chưng 8 giây không bấm thì tự sổ.
- Thua chưng trả 1 lần, gục tùng trả 2 lần. Tới trắng ăn mỗi nhà 3 lần: tứ quý, 6 lá cùng chất, 6 lá đều dưới 6; trùng thì xét theo thứ tự đó.
- Ván đầu bốc thăm người đi trước, các ván sau người thắng đi trước. Mỗi lượt 30 giây, hết giờ thì tự bỏ ra lá nhỏ nhất.

**Xì dách**, 2 đến 8 người. Rút bằng cách kéo lá từ bộ bài về phía mình, rồi nặn: lá mới nằm úp dưới lá cũ, kéo lá trên ra từ từ theo hướng nào cũng được. Chưa nặn xong (tối đa 20 giây) thì chưa ai thấy kết quả. Con đủ 16 mới dằn, cái đủ 15 mới xét, tối đa 5 lá. Xì bàng ăn 3 lần, xì dách và ngũ linh ăn 2 lần. Cùng điểm hoặc cùng quắc thì huề.

**Lô tô**, cả nhà. Chủ chiếu bấm "Kêu số", mỗi lần bấm ra một con; chủ chiếu vắng thì người khác kêu thay. Mỗi vé một lần cược vào hũ, đủ 5 số một hàng thì kinh. Kinh trùng trong 3 giây thì chia hũ.

**Bầu cua**, cả nhà. Ra bao nhiêu hột trùng thì cái trả bấy nhiêu lần.

Xì dách và bầu cua: người làm cái bấm "Nhường cái" rồi chọn người làm thay, lúc chưa chia bài hoặc khi hết ván.

**Lì xì (tiền thật, qua MoMo).** Đặt tổng tiền và số bao, chọn chia đều hoặc hên xui. Cả nhà quét chung một mã QR, mỗi người vuốt tờ tiền ra khỏi bao, thấy số tiền kèm mã nhận tiền của mình để người lì xì quét và chuyển. App không giữ và không tự chuyển tiền.

- Người nhận mở bao trước, rồi chọn chỗ nhận tiền. App gắn sẵn số tiền vào mã:
  - **Số MoMo**: gõ số là xong. Người lì xì quét bằng **app ngân hàng** (đã thử với BIDV). App MoMo từ chối mã này vì thiếu mã tham chiếu riêng của ví, chuyển bằng MoMo thì phải gõ số.
  - **Mã MoMo**: đưa ảnh mã tải từ MoMo (Nhận tiền, Tải xuống), để người lì xì quét bằng app MoMo. Có nút dùng mã gốc nếu app không chịu mã đã gắn số tiền.
  - **Ngân hàng**: chọn ngân hàng, ghi số tài khoản.
- Khi thử thì dùng hai tài khoản MoMo khác nhau, đừng tự chuyển cho chính mình.
- Chuyển ngay trên điện thoại đang cầm: bấm **Chia sẻ mã**, chọn BIDV, rồi **Quét QR** ([hướng dẫn của BIDV](https://omni.bidv.com.vn/static/bidv/hdsd_mb/pages/hdsd-bidv-mb/hdsd.html?name=chia-se-anh-qr-thanh-toan)). Cách này không qua bên thứ ba.
- Trên điện thoại, người lì xì có nút **Mở BIDV**, gửi kèm người nhận và số tiền. Nút này đi qua `dl.vietqr.io` của VietQR, nên khi bấm thì dịch vụ đó thấy số tài khoản và số tiền.
- Người nhận bấm "Tôi nhận được tiền rồi" thì người lì xì thấy ngay. App không đọc được giao dịch MoMo, nên đây là lời báo của người nhận.
- Chỗ nhận tiền chỉ người lì xì và chính chủ thấy. Dữ liệu tự xoá sau 7 ngày kể từ lần thay đổi cuối.
- Mỗi chỗ nhận tiền được một bao. Mỗi bao ít nhất 2.000đ, chẵn nghìn, tối đa 50 bao và 50 triệu một đợt.

## Trong repo có gì

| Thư mục | Nội dung |
| --- | --- |
| `src/game` | Luật chơi, thuần TypeScript, không dính giao diện hay mạng |
| `src/server` | API và kho phòng (Redis hoặc bộ nhớ) |
| `src/client` | Kênh nối phòng, trạng thái ứng dụng, câu hò lô tô |
| `src/screens`, `src/ui`, `src/art` | Màn hình, thành phần chung, hình vẽ SVG |
| `src/tv` | Bàn chung trên TV |
| `test` | Kiểm thử luật và máy chủ |

Bài được giữ ở máy chủ. Mỗi điện thoại chỉ nhận bài của người cầm nó, nên mở công cụ nhà phát triển cũng không xem được bài người khác. Phòng tự xoá sau 12 giờ không ai chơi.

```bash
npm test
```

```bash
npm run dev
```

`npm run preview:html` đóng bản chơi với máy thành một file `preview/index.html`.
