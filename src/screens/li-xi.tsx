"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BAO, BaoLiXi, BongMai } from "@/art/do";
import { MatNguoi, type Mat } from "@/art/nguoi";
import { doc, ghi } from "@/client/kenh";
import { docAnhQR, docDauDot, docNoiNhan, docTenLiXi, dotCuaToi, goiLiXi, useDot, type DotCuaToi } from "@/client/li-xi";
import { usePhong } from "@/client/phong-ctx";
import { useUngDung } from "@/client/ung-dung";
import { loiGoi, MAU, tien, TOI_DA_BAO, type Nhan, type XemDot, type XemNguoi } from "@/game/li-xi";
import { DS_MAT, TEN_MAT } from "@/game/phong";
import { docSdt, laVietQR } from "@/game/vietqr";
import { BangTrong, Lui, ManHinh, Nut } from "@/ui/bits";
import { guiLink, luuAnhMa, MaQR } from "@/ui/qr";

const LOI_CHUC = ["Mau ăn chóng lớn nghe con", "Năm mới bớt thức khuya", "Sống lâu trăm tuổi", "Tiền vô như nước"];
const NHANH = [50_000, 100_000, 200_000, 500_000];
const cachSdt = (s: string) => s.replace(/(\d{4})(\d{3})(\d+)/, "$1 $2 $3");

/* ---------- Gói lì xì ---------- */

export function TaoLiXi({ lui, xong }: { lui: () => void; xong: (ma: string) => void }) {
  const { hoSo } = useUngDung();
  const cuon = useRef<HTMLDivElement>(null);
  const [mau, setMau] = useState(0);
  const [tong, setTong] = useState(100_000);
  const [so, setSo] = useState(5);
  const [hen, setHen] = useState(false);
  const [loi, setLoi] = useState(LOI_CHUC[0]);
  const [ten, setTen] = useState(() => hoSo?.ten ?? docTenLiXi() ?? "");
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState<string | null>(null);
  const [cu, setCu] = useState<DotCuaToi | null>(null);
  useEffect(() => setCu(dotCuaToi()[0] ?? null), []);
  const sai = loiGoi(tong, so), tb = Math.floor(tong / so / 1_000) * 1_000;
  const toiBao = (i: number) => cuon.current?.scrollTo({ left: (i * (cuon.current.scrollWidth - cuon.current.clientWidth)) / (MAU.length - 1), behavior: "smooth" });
  const goi = async () => {
    setDang(true); setBao(null);
    try { xong(await goiLiXi({ ten: ten.trim(), mat: hoSo?.mat ?? "anh", tong, so, hen, mau: MAU[mau], loi })); } catch (e) { setBao((e as Error).message); setDang(false); }
  };
  return (
    <ManHinh ten="Gửi lì xì" className="gui">
      <header className="hl-dau"><Lui onClick={lui} /><div><h1>Gửi lì xì</h1></div>{cu && <button type="button" className="chu-nut" onClick={() => xong(cu.ma)}>Đợt {tien(cu.tong)}</button>}</header>
      <div className="gui-bao" ref={cuon} onScroll={(e) => { const t = e.currentTarget; setMau(Math.round((t.scrollLeft / Math.max(1, t.scrollWidth - t.clientWidth)) * (MAU.length - 1))); }}>
        {MAU.map((m, i) => <button key={m} type="button" aria-label={`Chọn ${BAO[m].ten}`} aria-pressed={i === mau} onClick={() => toiBao(i)}><BaoLiXi mau={m} /></button>)}
      </div>
      <form className="gui-duoi" onSubmit={(e) => { e.preventDefault(); void goi(); }}>
        {!hoSo && <label className="o-nhap"><span>Người lì xì</span><input id="ten-lx" value={ten} maxLength={14} autoComplete="off" onChange={(e) => setTen(e.target.value)} /></label>}
        <div className="lx-tien">
          <label className="o-nhap"><span>Tổng tiền</span><input id="tong" inputMode="numeric" autoComplete="off" value={tong ? tien(tong).slice(0, -1) : ""} onChange={(e) => setTong(Number(e.target.value.replace(/\D/g, "").slice(0, 8)))} /></label>
          <div className="buoc"><button type="button" aria-label="Bớt một bao" disabled={so <= 1} onClick={() => setSo(so - 1)}>−</button><span><b>{so}</b><small>bao</small></span><button type="button" aria-label="Thêm một bao" disabled={so >= TOI_DA_BAO} onClick={() => setSo(so + 1)}>+</button></div>
        </div>
        <div className="gui-so" role="group" aria-label="Chọn nhanh tổng tiền">{NHANH.map((n) => <button key={n} type="button" aria-pressed={n === tong} onClick={() => setTong(n)}>{n / 1_000}k</button>)}</div>
        <div className="chon-tro chia" role="radiogroup" aria-label="Cách chia">
          <button type="button" role="radio" aria-checked={!hen} onClick={() => setHen(false)}>Đều nhau{!sai && ` ${tb / 1_000}${tb * so < tong ? `–${tb / 1_000 + 1}` : ""}k`}</button>
          <button type="button" role="radio" aria-checked={hen} onClick={() => setHen(true)}>Hên xui</button>
        </div>
        <label className="o-nhap"><span>Lời chúc</span><input id="loi-chuc" value={loi} maxLength={48} autoComplete="off" onChange={(e) => setLoi(e.target.value)} /></label>
        <div className="gui-loi">{LOI_CHUC.filter((l) => l !== loi).map((l) => <button key={l} type="button" onClick={() => setLoi(l)}>{l}</button>)}</div>
        {bao && <p className="lx-loi" role="alert">{bao}</p>}
        <Nut type="submit" disabled={!!sai || !ten.trim() || dang}>{dang ? "Đang gói…" : sai ?? (ten.trim() ? `Gói ${so} bao, ${tien(tong)}` : "Ghi tên người lì xì")}</Nut>
      </form>
    </ManHinh>
  );
}

/* ---------- Xem một đợt: người lì xì, người nhận, người vừa quét mã ---------- */

export function XemLiXi({ ma, lui, taoMoi }: { ma: string; lui: () => void; taoMoi: () => void }) {
  const dot = useDot(ma), { x, loi } = dot;
  if (!x) return <ManHinh ten="Lì xì" className="gach cho"><MatNguoi ai="ba" /><p role={loi ? "alert" : undefined}>{loi ?? "Đang lấy bao ra…"}</p>{loi && <Nut onClick={lui}>Quay lại</Nut>}</ManHinh>;
  const p = { x, dot, lui, taoMoi };
  return x.vai === "chu" ? <CuaChu {...p} /> : x.toi ? <DaMo {...p} toi={x.toi} /> : <ChuaMo {...p} />;
}
type P = { x: XemDot; dot: ReturnType<typeof useDot>; lui: () => void; taoMoi: () => void };

function CuaChu({ x, dot, lui, taoMoi }: P) {
  const [xem, setXem] = useState<string | null>(null);
  const [nhac, setNhac] = useState<string | null>(null);
  useEffect(() => { if (!nhac) return; const h = setTimeout(() => setNhac(null), 2_800); return () => clearTimeout(h); }, [nhac]);
  const link = `${dot.goc ?? location.origin}/li-xi/${x.ma}`, ai = x.nguoi.find((n) => n.id === xem);
  const lam = async (h: Parameters<typeof dot.gui>[0]) => { const l = await dot.gui(h); if (l) setNhac(l); return !l; };
  const ds = [...x.nguoi].sort((a, b) => Number(a.chuyen) - Number(b.chuyen));
  return (
    <ManHinh ten="Lì xì của bạn" className="gui lx-chu">
      <header className="hl-dau"><Lui onClick={lui} /><div><h1>Phát lì xì</h1></div><button type="button" className="chu-nut" onClick={taoMoi}>Đợt mới</button></header>
      <div className={`lx-ma ${x.nguoi.length ? "" : "lx-ma-to"}`}>
        <MaQR chu={link} nhan="Mã QR nhận lì xì, một mã cho cả nhà" le={2} />
        <div><b>{x.con ? `Còn ${x.con} bao` : "Hết bao rồi"}</b><p>{x.dong ? "Đang ngưng phát" : x.con ? "Cả nhà quét chung mã này" : `${x.so} bao có chủ hết`}</p>
          <button type="button" className="nut nut-phu" onClick={async () => { const l = await guiLink("Có bao lì xì cho bạn", `${x.ten} lì xì nè, vô mở bao lẹ!`, link); if (l) setNhac(l); }}>Gửi link</button></div>
      </div>
      <div className="lx-ds">
        {!ds.length && <p className="lx-trong">Ai mở bao thì tên và mã MoMo của người đó hiện ở đây để bạn chuyển.</p>}
        <ul>{ds.map((n) => (
          <li key={n.id}><MatNguoi ai={n.mat} /><div><b>{n.ten}</b><small>{n.sdt ? cachSdt(n.sdt) : "Mã QR nhận tiền"}</small></div><strong>{tien(n.so!)}</strong>
            <button type="button" className={n.chuyen ? "xong" : ""} onClick={() => setXem(n.id)} aria-label={`${n.chuyen ? "Đã chuyển cho" : "Chuyển cho"} ${n.ten}`}>{n.chuyen ? "Xong" : "Chuyển"}</button></li>
        ))}</ul>
      </div>
      <footer className="lx-chan"><p>Đã chuyển <b>{tien(x.daChuyen ?? 0)}</b> trong {tien(x.tong ?? 0)}</p>{(x.con > 0 || x.dong) && <button type="button" className="chu-nut" disabled={dot.dangGui} onClick={() => lam({ t: "dong", dong: !x.dong })}>{x.dong ? "Phát tiếp" : "Ngưng phát"}</button>}</footer>
      {ai && (
        <BangTrong ten={`Chuyển cho ${ai.ten}`} dong={() => setXem(null)}>
          <div className="lx-chuyen">
            <strong>{tien(ai.so!)}</strong>
            <MaQR chu={ai.qr!} nhan={`Mã chuyển ${tien(ai.so!)} cho ${ai.ten}`} le={4} />
            <p>Quét bằng MoMo hoặc app ngân hàng. Coi đúng tên người nhận rồi hãy bấm chuyển.</p>
          </div>
          <div className="bang-nut">
            <Nut kieu="phu" onClick={() => luuAnhMa(ai.qr!, [`${ai.ten}, ${tien(ai.so!)}`, `${x.ten} lì xì`], `li-xi-${ai.id}`).catch((e) => setNhac((e as Error).message))}>Lưu ảnh mã</Nut>
            {ai.sdt && <Nut kieu="phu" onClick={() => navigator.clipboard?.writeText(ai.sdt!).then(() => setNhac("Chép số rồi"), () => setNhac(`Số MoMo: ${cachSdt(ai.sdt!)}`)) ?? setNhac(`Số MoMo: ${cachSdt(ai.sdt!)}`)}>Chép số</Nut>}
          </div>
          <Nut disabled={dot.dangGui} onClick={async () => { if (await lam({ t: "chuyen", ai: ai.id, roi: !ai.chuyen }) && !ai.chuyen) setXem(null); }}>{ai.chuyen ? "Chưa chuyển, đánh dấu lại" : "Tôi chuyển rồi"}</Nut>
          {!ai.chuyen && <button type="button" className="chu-nut lx-thu" disabled={dot.dangGui} onClick={async () => { if (await lam({ t: "thu", ai: ai.id })) setXem(null); }}>Không quen người này, lấy bao lại</button>}
        </BangTrong>
      )}
      <Nhac chu={nhac ?? dot.loi} />
    </ManHinh>
  );
}
const Nhac = ({ chu }: { chu: string | null }) => <div className="nhac" role="status" aria-live="polite">{chu && <span key={chu}>{chu}</span>}</div>;

/** Chỗ nhận tiền: gõ số MoMo, hoặc đưa ảnh mã QR lấy từ MoMo hay ngân hàng. */
function ONhan({ gia, doi, ghiChu }: { gia: { sdt: string; qr: string | null }; doi: (g: { sdt: string; qr: string | null }) => void; ghiChu: ReactNode }) {
  const [loi, setLoi] = useState<string | null>(null);
  const [doc, setDoc] = useState(false);
  const chon = async (tep?: File) => {
    if (!tep) return;
    setDoc(true); setLoi(null);
    const s = await docAnhQR(tep); setDoc(false);
    if (!s) return setLoi("Không thấy mã QR trong ảnh. Lấy ảnh rõ hơn nhé.");
    if (!laVietQR(s)) return setLoi("Đây không phải mã nhận tiền. Trong MoMo chọn Nhận tiền rồi tải mã xuống.");
    doi({ ...gia, qr: s });
  };
  return (
    <div className="lx-nhan">
      {gia.qr ? <div className="o-nhap"><span>Chỗ nhận tiền</span><p className="lx-qr-ok">Đã đọc mã QR của bạn<button type="button" className="chu-nut" onClick={() => doi({ ...gia, qr: null })}>Gõ số</button></p></div>
        : <label className="o-nhap"><span>Số MoMo của bạn</span><input id="sdt" type="tel" inputMode="tel" autoComplete="tel" maxLength={16} placeholder="09…" value={gia.sdt} onChange={(e) => { doi({ ...gia, sdt: e.target.value }); setLoi(null); }} /></label>}
      <div className="lx-ghi">{loi ? <p className="lx-loi" role="alert">{loi}</p> : <p>{ghiChu}</p>}
        <label className="chu-nut">{doc ? "Đang đọc…" : gia.qr ? "Đổi ảnh khác" : "Dùng ảnh mã QR"}<input type="file" accept="image/*" onChange={(e) => { void chon(e.target.files?.[0]); e.target.value = ""; }} /></label></div>
    </div>
  );
}
const thanhNhan = (g: { sdt: string; qr: string | null }): Nhan | null => { if (g.qr) return { kieu: "qr", qr: g.qr }; const s = docSdt(g.sdt); return s ? { kieu: "sdt", sdt: s } : null; };
const tuNho = () => { const n = docNoiNhan(); return { sdt: n?.kieu === "sdt" ? n.sdt : "", qr: n?.kieu === "qr" ? n.qr : null }; };

const CANH = [{ x: 13, y: 34, day: 9 }, { x: 38, y: 26, day: 12 }, { x: 63, y: 18.5, day: 10 }, { x: 87, y: 11.5, day: 9 }, { x: 27, y: 57, day: 8 }, { x: 52, y: 49, day: 12 }, { x: 77, y: 43, day: 9 }];
const HOA = [[8, 30, 16], [22, 33, 12], [31, 22, 18], [47, 25, 13], [55, 15, 19], [70, 18, 13], [79, 8, 17], [94, 10, 14], [18, 50, 14], [40, 48, 17], [60, 45, 13], [68, 38, 15], [88, 37, 16], [4, 58, 12]];

/** Người vừa quét mã: cành mai treo bao, điền chỗ nhận tiền rồi hái. */
function ChuaMo({ x, dot, lui }: P) {
  const { hoSo } = useUngDung();
  const [mat, setMat] = useState<Mat>(() => hoSo?.mat ?? doc<Mat>("tc:mat-lx") ?? "ti");
  const [ten, setTen] = useState(() => hoSo?.ten ?? docTenLiXi() ?? "");
  const [g, setG] = useState(tuNho);
  const [loi, setLoi] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const nhan = thanhNhan(g), het = !x.con || x.dong, du = !!ten.trim() && !!nhan;
  const hai = async () => {
    if (!nhan || !ten.trim()) { form.current?.querySelector<HTMLInputElement>(ten.trim() ? "#sdt" : "#ten-nhan")?.focus(); return; }
    ghi("tc:mat-lx", mat); setLoi(await dot.mo({ ten: ten.trim(), mat, nhan }));
  };
  // Tối đa bảy chỗ trên cành: người đã hái đứng trước, bao còn lại đứng sau.
  const soBao = Math.min(x.con, CANH.length), daHai = x.nguoi.slice(-Math.max(0, Math.min(x.nguoi.length, CANH.length - soBao))).slice(0, CANH.length - soBao);
  return (
    <ManHinh ten="Hái lộc" className="hai-loc">
      <header className="hl-dau"><Lui onClick={lui} /><div><h1>{x.ten} lì xì</h1><p aria-live="polite">{x.dong ? "Đang ngưng phát, chờ chút nhé." : x.con ? `Còn ${x.con} bao, hái lẹ kẻo hết!` : "Hết bao mất rồi, hẹn đợt sau nhé."}</p></div></header>
      <div className="canh">
        <svg viewBox="0 0 390 520" preserveAspectRatio="none" className="may-troi" aria-hidden="true"><path d="M-20 74C0 40 46 44 56 66C80 48 118 60 116 88H-20ZM250 470C252 440 292 428 310 448C330 424 380 430 386 456C400 452 420 462 420 486H250ZM-30 520V462C-4 440 40 446 48 470C70 462 92 474 92 496C130 490 150 504 152 520Z" fill="#fff" /></svg>
        <svg viewBox="0 0 390 520" preserveAspectRatio="none" aria-hidden="true">
          <g fill="none" stroke="#5C1A12" strokeLinecap="round" strokeLinejoin="round">
            <path d="M-20 190C60 182 120 150 190 120C260 92 320 70 420 34" stroke="#5C1A12" strokeWidth="17" />
            <path d="M118 152C160 176 190 236 210 250C260 262 330 220 410 214" strokeWidth="10" /><path d="M20 187C40 220 50 280 88 300M-10 330C30 318 60 300 96 304C140 300 170 268 206 250" strokeWidth="9" />
            <path d="M190 120C196 92 214 76 226 56M300 78C312 60 330 46 336 24M70 176C80 150 98 138 104 116" strokeWidth="7" />
            <path d="M-20 185C60 177 120 145 190 115C260 87 320 65 420 29" stroke="#8A3322" strokeWidth="5" />
          </g>
        </svg>
        {HOA.map(([hx, y, r], i) => <span key={i} className="hoa" style={{ left: `${hx}%`, top: `${y}%`, width: `${r * 2.4}px`, rotate: `${i * 37}deg` }}><BongMai mau={i % 4 === 3 ? "#FFE27A" : "#FFC61A"} /></span>)}
        {CANH.slice(0, daHai.length + soBao).map((c, i) => {
          const n = daHai[i], kieu = { left: `${c.x}%`, top: `${c.y}%`, "--day": `${c.day * 2}px`, "--tre": `${i * -0.7}s` } as CSSProperties;
          return n ? <span key={i} className="treo da-hai" style={kieu}><span className="nguoi-hai"><MatNguoi ai={n.mat} /><small>{n.ten}</small></span></span>
            : <button key={i} type="button" className="treo" style={kieu} disabled={het || dot.dangGui} onClick={hai} aria-label={`Hái ${BAO[x.mau].ten}`}><BaoLiXi mau={x.mau} /></button>;
        })}
      </div>
      {!het && (
        <form ref={form} className="gui-duoi" onSubmit={(e) => { e.preventDefault(); void hai(); }}>
          {!hoSo && <div className="chon-mat" role="radiogroup" aria-label="Chọn mặt">{DS_MAT.map((m) => <button key={m} type="button" role="radio" aria-checked={m === mat} aria-label={TEN_MAT[m]} onClick={() => setMat(m)}><MatNguoi ai={m} /></button>)}</div>}
          <label className="o-nhap"><span>Tên bạn</span><input id="ten-nhan" value={ten} maxLength={14} autoComplete="off" onChange={(e) => setTen(e.target.value)} /></label>
          <ONhan gia={g} doi={(n) => { setG(n); setLoi(null); }} ghiChu={`Chỉ ${x.ten} thấy số này.`} />
          {(loi || dot.loi) && <p className="lx-loi" role="alert">{loi ?? dot.loi}</p>}
          <Nut type="submit" disabled={dot.dangGui || !du}>{dot.dangGui ? "Đang mở…" : !ten.trim() ? "Ghi tên bạn" : !nhan ? "Nhập số MoMo 10 số" : "Mở bao lì xì"}</Nut>
        </form>
      )}
      {het && <footer className="hl-chan"><Nut onClick={lui}>Quay lại</Nut></footer>}
    </ManHinh>
  );
}

/** Đã mở bao: số tiền, và mã MoMo của mình để người lì xì quét. */
function DaMo({ x, dot, lui, taoMoi, toi }: P & { toi: XemNguoi }) {
  const [doi, setDoi] = useState(false);
  const [g, setG] = useState(tuNho);
  const [loi, setLoi] = useState<string | null>(null);
  const nhan = thanhNhan(g), nhat = x.hen && !x.con && x.nguoi.length > 1 ? x.nguoi.reduce((a, b) => (b.so! > a.so! ? b : a)) : null;
  return (
    <ManHinh ten="Bao lì xì của bạn" className="lx-mo">
      <header className="hl-dau"><Lui onClick={lui} /><div /><button type="button" className="chu-nut" onClick={taoMoi}>Tôi cũng lì xì</button></header>
      <div className="lx-the">
        <div className="lx-giay">
          <p className="lx-tu"><MatNguoi ai={x.mat} /><span><b>{x.ten} lì xì {toi.ten}</b>{x.loi}</span></p>
          <strong aria-live="polite">{tien(toi.so!)}</strong>
          {toi.chuyen ? <p className="lx-roi">{x.ten} chuyển rồi. Mở MoMo coi tiền vô chưa nhé!</p> : <>
            <MaQR chu={toi.qr!} nhan={`Mã nhận ${tien(toi.so!)} của ${toi.ten}`} le={3} />
            <p className="lx-dua">Đưa mã này cho {x.ten} quét để chuyển tiền</p>
            <button type="button" className="chu-nut" onClick={() => setDoi(true)}>{toi.sdt ? `Tiền về số ${cachSdt(toi.sdt)}. Đổi` : "Đổi chỗ nhận tiền"}</button>
          </>}
          {nhat && <p className="lx-nhat">Hên nhất: {nhat.id === toi.id ? "chính bạn" : nhat.ten}, {tien(nhat.so!)}</p>}
        </div>
        <BaoLiXi mau={x.mau} />
      </div>
      {doi && (
        <BangTrong ten="Đổi chỗ nhận tiền" dong={() => setDoi(false)}>
          <ONhan gia={g} doi={(n) => { setG(n); setLoi(null); }} ghiChu={`${x.ten} quét số không được thì dùng ảnh mã trong MoMo: Nhận tiền, Tải xuống.`} />
          {loi && <p className="lx-loi" role="alert">{loi}</p>}
          <Nut disabled={!nhan || dot.dangGui} onClick={async () => { const l = await dot.gui({ t: "doi-nhan", nhan: nhan! }); setLoi(l); if (!l) { ghi("tc:noi-nhan", nhan); setDoi(false); } }}>Đổi mã</Nut>
        </BangTrong>
      )}
      <Nhac chu={dot.loi} />
    </ManHinh>
  );
}

/** Lì xì mở từ trong chiếu: ưu tiên đợt mình chưa hái, không có đợt nào thì gói đợt mới. */
export function LiXiTrongChieu() {
  const { x, gui, setNhin } = usePhong();
  const [ma, setMa] = useState<string | null>(() => ([...x.liXi].reverse().find((l) => !docDauDot(l.ma)) ?? x.liXi[x.liXi.length - 1])?.ma ?? null);
  const lui = () => setNhin("ban");
  return ma ? <XemLiXi key={ma} ma={ma} lui={lui} taoMoi={() => setMa(null)} /> : <TaoLiXi lui={lui} xong={(m) => { setMa(m); void gui({ t: "lx-treo", ma: m }); }} />;
}
