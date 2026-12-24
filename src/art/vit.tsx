const INK = "#2A1030";
/** Con vịt đang la: hiện ra lúc bài quắc, và là một hình thả cảm xúc. Khung 120×120, cổ chạy xuống tận mép dưới. */
export function Vit({ className }: { className?: string }) { return <svg viewBox="0 0 120 120" className={className} aria-hidden="true"><NetVit /></svg>; }
export function NetVit() {
  return (
    <>
      <path d="M72 14C70 4 78 0 83 3C80 6 80 9 82 13C85 7 92 7 95 12C90 12 87 15 85 20Z" fill="#E3DCEF" />
      <path d="M52 120C50 100 58 92 58 82C44 74 38 58 43 42C48 24 66 14 82 18C101 22 112 40 107 59C104 70 98 76 96 84C95 96 104 104 106 120Z" fill="#FFFDF6" />
      <path d="M82 18C101 22 112 40 107 59C104 70 98 76 96 84C95 96 104 104 106 120H84C87 104 79 92 85 78C94 62 97 36 82 18Z" fill="#DBD2EA" />
      <path d="M46 50C34 41 16 38 3 44C5 53 12 57 22 59C12 66 8 76 12 86C26 87 42 80 50 68Z" fill="#7A1020" />
      <path d="M50 66C42 78 26 88 12 87C6 88 6 82 9 79C20 78 34 72 42 62Z" fill="#F07A12" />
      <path d="M44 41C32 35 14 33 3 40C0 42 0 46 3 47C16 50 34 58 49 60C54 55 53 45 44 41Z" fill="#FF9A2E" />
      <path d="M3 40C14 33 32 35 44 41C34 39 14 38 3 43Z" fill="#FFC06B" /><path d="M31 43.500L36 45" stroke="#B4560A" strokeWidth="2.600" strokeLinecap="round" />
      <path d="M22 80C28 74 36 72 42 71C38 77 30 82 22 84Z" fill="#FF7F8E" />
      <circle cx="68" cy="42" r="11" fill="#fff" stroke={INK} strokeWidth="2.600" /><circle cx="65" cy="43" r="4.600" fill={INK} /><circle cx="63.500" cy="41" r="1.500" fill="#fff" />
      <path d="M53 27C59 24 68 25 75 30" stroke={INK} strokeWidth="4.200" strokeLinecap="round" fill="none" />
      <ellipse cx="76" cy="60" rx="7.500" ry="5" fill="#FFB3C1" opacity=".9" />
    </>
  );
}
