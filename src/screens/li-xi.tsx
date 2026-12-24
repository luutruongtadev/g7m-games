"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BAO, BaoLiXi, BongMai } from "@/art/do";
import { MatNguoi, type Mat } from "@/art/nguoi";
import { doc, ghi } from "@/client/kenh";
import { docAnhQR, docDauDot, docNoiNhan, docTenLiXi, dotCuaToi, goiLiXi, useDot, type DotCuaToi } from "@/client/li-xi";
import { usePhong } from "@/client/phong-ctx";
import { useUngDung } from "@/client/ung-dung";
import { docStk, loiGoi, MAU, tien, TOI_DA_BAO, type Nhan, type XemDot, type XemNguoi } from "@/game/li-xi";
import { DS_MAT, TEN_MAT } from "@/game/phong";
import { HAY_DUNG, NGAN_HANG_KHAC } from "@/game/ngan-hang";
import { docSdt, laMaMomo, laVietQR } from "@/game/vietqr";
import { BangTrong, Lui, ManHinh, Nut } from "@/ui/bits";
import { guiLink, luuAnhMa, MaQR } from "@/ui/qr";

const LOI_CHUC = ["Mau ăn chóng lớn nghe con", "Năm mới bớt thức khuya", "Sống lâu trăm tuổi", "Tiền vô như nước"];
const NHANH = [50_000, 100_000, 200_000, 500_000];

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
  const ds = [...x.nguoi].sort((a, b) => Number(a.chuyen) + Number(a.daToi) - Number(b.chuyen) - Number(b.daToi));
  // Có người vừa báo nhận được tiền thì nhắc một câu.
  const daBao = useRef(new Set(x.nguoi.filter((n) => n.daToi).map((n) => n.id)));
  useEffect(() => { for (const n of x.nguoi) if (n.daToi && !daBao.current.has(n.id)) { daBao.current.add(n.id); setNhac(`${n.ten} nhận được tiền rồi`); } }, [x.nguoi]);
  return (
    <ManHinh ten="Lì xì của bạn" className="gui lx-chu">
      <header className="hl-dau"><Lui onClick={lui} /><div><h1>Phát lì xì</h1></div><button type="button" className="chu-nut" onClick={taoMoi}>Đợt mới</button></header>
      <div className={`lx-ma ${x.nguoi.length ? "" : "lx-ma-to"}`}>
        <MaQR chu={link} nhan="Mã QR nhận lì xì, một mã cho cả nhà" le={2} />
        <div><b>{x.con ? `Còn ${x.con} bao` : "Hết bao rồi"}</b><p>{x.dong ? "Đang ngưng phát" : x.con ? "Cả nhà quét chung mã này" : `${x.so} bao có chủ hết`}</p>
          <button type="button" className="nut nut-phu" onClick={async () => { const l = await guiLink("Có bao lì xì cho bạn", `${x.ten} lì xì nè, vô mở bao lẹ!`, link); if (l) setNhac(l); }}>Gửi link</button></div>
      </div>
      <div className="lx-ds">
        {!ds.length && <p className="lx-trong">Ai mở bao thì tên, số tiền và mã MoMo của người đó hiện ở đây để bạn chuyển.</p>}
        <ul>{ds.map((n) => (
          <li key={n.id}><MatNguoi ai={n.mat} /><div><b>{n.ten}</b><small>{n.daToi ? "Báo tiền tới rồi" : n.chuyen ? "Chưa báo nhận" : n.qr ? n.noi : n.momo ? "Số MoMo" : "Chưa đưa mã"}</small></div><strong>{tien(n.so!)}</strong>
            <button type="button" className={n.daToi ? "xong" : n.chuyen ? "da-gui" : n.noi ? "" : "cho-ma"} onClick={() => setXem(n.id)} aria-label={`${n.daToi ? "Đã tới tay" : n.chuyen ? "Đã chuyển cho" : "Chuyển cho"} ${n.ten}`}>{n.daToi ? "Đã nhận" : n.chuyen ? "Đã gửi" : n.noi ? "Chuyển" : "Chờ mã"}</button></li>
        ))}</ul>
      </div>
      <footer className="lx-chan"><p>Đã chuyển <b>{tien(x.daChuyen ?? 0)}</b> / {tien(x.tong ?? 0)}</p>{(x.con > 0 || x.dong) && <button type="button" className="chu-nut" disabled={dot.dangGui} onClick={() => lam({ t: "dong", dong: !x.dong })}>{x.dong ? "Phát tiếp" : "Ngưng phát"}</button>}</footer>
      {ai && (
        <BangChuyen key={ai.id} ai={ai} chu={x.ten} dang={dot.dangGui} lam={lam} nhac={setNhac} dong={() => setXem(null)} />
      )}
      <Nhac chu={nhac ?? dot.loi} />
    </ManHinh>
  );
}
/** `momo://` chỉ mở app. Link nhận tiền thì mong app điền sẵn số và tiền, nhưng MoMo không có tài liệu chính thức cho link này. */
const MO_APP = "momo://";
const linkMomo = (sdt: string, so: number) => `https://nhantien.momo.vn/${sdt}/${so}`;

function BangChuyen({ ai, chu, dang, lam, nhac, dong }: { ai: XemNguoi; chu: string; dang: boolean; lam: (h: Parameters<P["dot"]["gui"]>[0]) => Promise<boolean>; nhac: (s: string) => void; dong: () => void }) {
  const [goc, setGoc] = useState(false);
  const gan = !!ai.qr && ai.qr !== ai.goc, ma = goc ? ai.goc : ai.qr, so = tien(ai.so!);
  const chep = async (s: string, ten: string) => { try { await navigator.clipboard.writeText(s); nhac(`Chép ${ten} rồi`); } catch { nhac(`Máy này không chép được, ${ten} là ${s}`); } };
  // Đã chuyển thì cất mã đi, để không lỡ tay chuyển hai lần.
  if (ai.chuyen) return (
    <BangTrong ten={ai.ten} dong={dong}>
      <div className="lx-chuyen"><strong>{so}</strong>
        {ai.daToi ? <p className="lx-cho"><b>{ai.ten} báo nhận được tiền rồi.</b></p>
          : <p className="lx-cho"><b>Bạn đã chuyển, {ai.ten} chưa báo nhận.</b> Muốn chắc thì mở lịch sử giao dịch trong app bạn vừa chuyển để coi.</p>}</div>
      {ai.daToi ? <Nut onClick={dong}>Đóng</Nut> : <div className="bang-nut"><Nut kieu="phu" disabled={dang} onClick={() => lam({ t: "chuyen", ai: ai.id, roi: false })}>Chưa chuyển, hiện lại mã</Nut></div>}
    </BangTrong>
  );
  return (
    <BangTrong ten={`Chuyển cho ${ai.ten}`} dong={dong}>
      <div className="lx-chuyen">
        <strong>{so}</strong>
        {ma ? <>
          <MaQR chu={ma} nhan={`Mã chuyển ${so} cho ${ai.ten}`} le={4} />
          <p>{gan && !goc ? <>{ai.soNhan && !ai.momo ? <b>{ai.noi} {ai.soNhan}. </b> : null}Quét bằng MoMo{!ai.chiMomo && " hoặc app ngân hàng"}. Coi đúng tên người nhận rồi hãy bấm chuyển.</>
              : <>Mã gốc của {ai.ten}, quét xong bạn tự nhập <b>{so}</b>.</>}</p>
          <div className="lx-hai">
            {gan && <button type="button" className="chu-nut" onClick={() => setGoc(!goc)}>{goc ? "Mã có sẵn tiền" : "Dùng mã gốc"}</button>}
            {ai.momo && <a className="chu-nut mo-app" href={MO_APP} onClick={() => void chep(ai.momo!, "số MoMo")}>Chỉ mở app MoMo</a>}
          </div>
        </> : ai.momo ? <>
          <b className="lx-so">{ai.noi}</b>
          <p>Trong MoMo chọn <b>Chuyển tiền</b>, gõ số này rồi nhập <b>{so}</b>. Coi đúng tên người nhận nhé.</p>
          <div className="lx-hai"><a className="chu-nut mo-app" href={MO_APP} onClick={() => void chep(ai.momo!, "số MoMo")}>Chỉ mở app MoMo</a></div>
        </> : <p className="lx-cho">{ai.ten} chưa đưa chỗ nhận tiền. Nhắc {ai.ten} mở lại trang lì xì để gửi mã MoMo, hoặc bạn đưa tiền mặt cũng được.</p>}
      </div>
      {ma && <div className="bang-nut">
        <Nut kieu="phu" onClick={() => luuAnhMa(ma, [`${ai.ten}, ${so}`, `${chu} lì xì`], `li-xi-${ai.id}`).catch((e) => nhac((e as Error).message))}>Lưu ảnh mã</Nut>
        {ai.momo ? <a className="nut nut-phu lx-mo-app mo-app" href={linkMomo(ai.momo, ai.so!)} target="_blank" rel="noopener noreferrer" onClick={() => void chep(ai.momo!, "số MoMo")}>Mở MoMo</a>
          : <a className="nut nut-phu mo-app" href={MO_APP}>Mở MoMo</a>}
      </div>}
      {!ma && ai.momo && <>
        <div className="bang-nut mo-app"><a className="nut nut-phu lx-mo-app" href={linkMomo(ai.momo, ai.so!)} target="_blank" rel="noopener noreferrer" onClick={() => void chep(ai.momo!, "số MoMo")}>Mở MoMo</a></div>
        <div className="bang-nut"><Nut kieu="phu" onClick={() => chep(ai.momo!, "số MoMo")}>Chép số</Nut><Nut kieu="phu" onClick={() => chep(String(ai.so), "số tiền")}>Chép số tiền</Nut></div>
      </>}
      <Nut disabled={dang} onClick={async () => { if (await lam({ t: "chuyen", ai: ai.id, roi: true })) dong(); }}>Tôi chuyển rồi</Nut>
      <button type="button" className="chu-nut lx-thu" disabled={dang} onClick={async () => { if (await lam({ t: "thu", ai: ai.id })) dong(); }}>Không quen người này, lấy bao lại</button>
    </BangTrong>
  );
}
const Nhac = ({ chu }: { chu: string | null }) => <div className="nhac" role="status" aria-live="polite">{chu && <span key={chu}>{chu}</span>}</div>;

type Chon = { cach: Nhan["kieu"]; qr: string | null; bin: string; stk: string; sdt: string };
const CACH: [Nhan["kieu"], string][] = [["qr", "Mã MoMo"], ["nh", "Ngân hàng"], ["sdt", "Số MoMo"]];
/** Chỗ nhận tiền: ảnh mã QR lấy từ MoMo, tài khoản ngân hàng, hoặc số MoMo để người lì xì tự gõ. */
function ONhan({ gia, doi, chu }: { gia: Chon; doi: (g: Chon) => void; chu: string }) {
  const [loi, setLoi] = useState<string | null>(null);
  const [dang, setDang] = useState(false);
  const chon = async (tep?: File) => {
    if (!tep) return;
    setDang(true); setLoi(null);
    const s = await docAnhQR(tep); setDang(false);
    if (!s) return setLoi("Không thấy mã QR trong ảnh. Chọn đúng ảnh mã, hoặc chụp lại cho rõ.");
    if (!laVietQR(s) && !laMaMomo(s)) return setLoi("Mã này không phải mã nhận tiền. Lấy mã trong mục Nhận tiền của MoMo nhé.");
    doi({ ...gia, qr: s });
  };
  const anh = (nhan: string, lop: string) => <label className={lop}>{dang ? "Đang đọc…" : nhan}<input type="file" accept="image/*" onChange={(e) => { void chon(e.target.files?.[0]); e.target.value = ""; }} /></label>;
  return (
    <div className="lx-nhan">
      <div className="chon-tro ba" role="radiogroup" aria-label="Nhận tiền về đâu">{CACH.map(([c, ten]) => <button key={c} type="button" role="radio" aria-checked={gia.cach === c} onClick={() => { setLoi(null); doi({ ...gia, cach: c }); }}>{ten}</button>)}</div>
      {gia.cach === "qr" ? (gia.qr
        ? <p className="lx-qr-ok">Đã đọc mã của bạn{anh("Đổi ảnh", "chu-nut lx-anh")}</p>
        : <>{anh("Chọn ảnh mã MoMo", "nut lx-anh lx-anh-to")}<p className="lx-ghi">Mở MoMo, bấm <b>Nhận tiền</b>, bấm <b>Tải xuống</b>, rồi quay lại đây chọn ảnh đó. Máy này nhớ cho lần sau.</p></>)
        : gia.cach === "nh" ? (
          <div className="lx-nh">
            <label className="o-nhap"><span>Ngân hàng</span><select id="nh" value={gia.bin} onChange={(e) => doi({ ...gia, bin: e.target.value })}><option value="" disabled>Chọn</option><optgroup label="Hay dùng">{HAY_DUNG.map(([b, t]) => <option key={b} value={b}>{t}</option>)}</optgroup><optgroup label="Ngân hàng khác">{NGAN_HANG_KHAC.map(([b, t]) => <option key={b} value={b}>{t}</option>)}</optgroup></select></label>
            <label className="o-nhap"><span>Số tài khoản</span><input id="stk" inputMode="numeric" autoComplete="off" maxLength={24} value={gia.stk} onChange={(e) => doi({ ...gia, stk: e.target.value })} /></label>
          </div>
        ) : <><label className="o-nhap"><span>Số MoMo</span><input id="sdt" type="tel" inputMode="tel" autoComplete="tel" maxLength={16} placeholder="09…" value={gia.sdt} onChange={(e) => doi({ ...gia, sdt: e.target.value })} /></label><p className="lx-ghi">MoMo không quét được theo số, {chu} phải tự gõ số của bạn. Đưa <b>Mã MoMo</b> thì lẹ hơn.</p></>}
      {loi && <p className="lx-loi" role="alert">{loi}</p>}
    </div>
  );
}
function thanhNhan(g: Chon): Nhan | null {
  if (g.cach === "qr") return g.qr ? { kieu: "qr", qr: g.qr } : null;
  if (g.cach === "nh") { const stk = docStk(g.stk); return g.bin && stk ? { kieu: "nh", bin: g.bin, stk } : null; }
  const s = docSdt(g.sdt); return s ? { kieu: "sdt", sdt: s } : null;
}
const CON_THIEU: Record<Nhan["kieu"], string> = { qr: "Chưa có mã MoMo", nh: "Chọn ngân hàng, ghi số tài khoản", sdt: "Nhập số MoMo 10 số" };
/** Lần trước nhận về đâu thì điền sẵn chỗ đó. Riêng số MoMo thì vẫn gợi ý đưa mã, vì mã quét được. */
const tuNho = (): Chon => {
  const n = docNoiNhan(), g: Chon = { cach: n?.kieu === "nh" ? "nh" : "qr", qr: null, bin: "", stk: "", sdt: "" };
  return n?.kieu === "qr" ? { ...g, qr: n.qr } : n?.kieu === "nh" ? { ...g, bin: n.bin, stk: n.stk } : n ? { ...g, sdt: n.sdt } : g;
};

const CANH = [{ x: 13, y: 34, day: 9 }, { x: 38, y: 26, day: 12 }, { x: 63, y: 18.5, day: 10 }, { x: 87, y: 11.5, day: 9 }, { x: 27, y: 57, day: 8 }, { x: 52, y: 49, day: 12 }, { x: 77, y: 43, day: 9 }];
const HOA = [[8, 30, 16], [22, 33, 12], [31, 22, 18], [47, 25, 13], [55, 15, 19], [70, 18, 13], [79, 8, 17], [94, 10, 14], [18, 50, 14], [40, 48, 17], [60, 45, 13], [68, 38, 15], [88, 37, 16], [4, 58, 12]];

/** Người vừa quét mã: cành mai treo bao, ghi tên rồi hái. */
function ChuaMo({ x, dot, lui }: P) {
  const { hoSo } = useUngDung();
  const [mat, setMat] = useState<Mat>(() => hoSo?.mat ?? doc<Mat>("tc:mat-lx") ?? "ti");
  const [ten, setTen] = useState(() => hoSo?.ten ?? docTenLiXi() ?? "");
  const [loi, setLoi] = useState<string | null>(null);
  const oTen = useRef<HTMLInputElement>(null);
  const het = !x.con || x.dong;
  const hai = async () => {
    if (!ten.trim()) return oTen.current?.focus();
    const n = docNoiNhan();
    ghi("tc:mat-lx", mat); setLoi(await dot.mo({ ten: ten.trim(), mat, nhan: n && n.kieu !== "sdt" ? n : undefined }));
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
        <form className="gui-duoi" onSubmit={(e) => { e.preventDefault(); void hai(); }}>
          {!hoSo && <div className="chon-mat" role="radiogroup" aria-label="Chọn mặt">{DS_MAT.map((m) => <button key={m} type="button" role="radio" aria-checked={m === mat} aria-label={TEN_MAT[m]} onClick={() => setMat(m)}><MatNguoi ai={m} /></button>)}</div>}
          <label className="o-nhap"><span>Tên bạn</span><input ref={oTen} id="ten-nhan" value={ten} maxLength={14} autoComplete="off" onChange={(e) => setTen(e.target.value)} /></label>
          {(loi || dot.loi) && <p className="lx-loi" role="alert">{loi ?? dot.loi}</p>}
          <Nut type="submit" disabled={dot.dangGui || !ten.trim()}>{dot.dangGui ? "Đang mở…" : ten.trim() ? "Mở bao lì xì" : "Ghi tên bạn"}</Nut>
        </form>
      )}
      {het && <footer className="hl-chan"><Nut onClick={lui}>Quay lại</Nut></footer>}
    </ManHinh>
  );
}

/** Đã mở bao: số tiền, rồi đưa mã nhận tiền của mình cho người lì xì quét. */
function DaMo({ x, dot, lui, taoMoi, toi }: P & { toi: XemNguoi }) {
  const [loiToi, setLoiToi] = useState<string | null>(null);
  const [doi, setDoi] = useState(false);
  const [g, setG] = useState(tuNho);
  const [loi, setLoi] = useState<string | null>(null);
  const nhan = thanhNhan(g), nhat = x.hen && !x.con && x.nguoi.length > 1 ? x.nguoi.reduce((a, b) => (b.so! > a.so! ? b : a)) : null;
  const luu = async () => { const l = await dot.gui({ t: "doi-nhan", nhan: nhan! }); setLoi(l); if (!l) { ghi("tc:noi-nhan", nhan); setDoi(false); } };
  const daToi = (chu: string, lop: string) => <button type="button" className={lop} disabled={dot.dangGui} onClick={async () => setLoiToi(await dot.gui({ t: "da-toi" }))}>{chu}</button>;
  const khung = <>
    <ONhan gia={g} chu={x.ten} doi={(n) => { setG(n); setLoi(null); }} />
    {loi && <p className="lx-loi" role="alert">{loi}</p>}
    <Nut disabled={!nhan || dot.dangGui} onClick={luu}>{nhan ? `Gửi cho ${x.ten}` : CON_THIEU[g.cach]}</Nut>
  </>;
  return (
    <ManHinh ten="Bao lì xì của bạn" className="lx-mo">
      <header className="hl-dau"><Lui onClick={lui} /><div /><button type="button" className="chu-nut" onClick={taoMoi}>Tôi cũng lì xì</button></header>
      <div className="lx-the">
        <div className="lx-giay">
          <p className="lx-tu"><MatNguoi ai={x.mat} /><span><b>{x.ten} lì xì {toi.ten}</b>{x.loi}</span></p>
          <strong aria-live="polite">{tien(toi.so!)}</strong>
          {toi.daToi ? <p className="lx-roi">Tiền tới tay rồi. {x.ten} cũng biết rồi nha!</p> : toi.chuyen ? <><p className="lx-roi">{x.ten} chuyển rồi. Mở app coi tiền vô chưa nhé!</p>{daToi("Tôi nhận được tiền rồi", "nut nut-chinh lx-toi")}</> : toi.noi ? <>
            {toi.qr ? <><MaQR chu={toi.qr} nhan={`Mã nhận ${tien(toi.so!)} của ${toi.ten}`} le={3} /><p className="lx-dua">Đưa mã này cho {x.ten} quét để chuyển tiền</p></>
              : <><p className="lx-dua lx-dua-so">{x.ten} sẽ chuyển vào {toi.noi}</p><Nut className="lx-toi" onClick={() => { setG({ ...g, cach: "qr" }); setDoi(true); }}>Đưa mã MoMo cho lẹ</Nut></>}
            <div className="lx-hai"><button type="button" className="chu-nut" onClick={() => setDoi(true)}>{toi.qr ? "Đổi mã" : "Đổi số"}</button>{daToi("Tiền vô rồi", "chu-nut")}</div>
          </> : <div className="lx-dien"><p><b>Nhận tiền về đâu?</b> Chỉ {x.ten} thấy.</p>{khung}</div>}
          {nhat && toi.noi && <p className="lx-nhat">Hên nhất: {nhat.id === toi.id ? "chính bạn" : nhat.ten}, {tien(nhat.so!)}</p>}
        </div>
        {(toi.noi || toi.chuyen) && <BaoLiXi mau={x.mau} />}
      </div>
      {doi && <BangTrong ten="Nhận tiền về đâu?" dong={() => setDoi(false)}>{khung}</BangTrong>}
      <Nhac chu={loiToi ?? dot.loi} />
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
