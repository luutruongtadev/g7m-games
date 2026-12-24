"use client";
import { datTieng, useTieng } from "@/client/am-thanh";

/** Cái loa: bật tắt tiếng động của app. */
export function NutTieng() {
  const bat = useTieng();
  return (
    <button type="button" className="nut-tieng" aria-pressed={bat} aria-label="Tiếng động" onClick={() => datTieng(!bat)}>
      <HinhLoa bat={bat} />
    </button>
  );
}
export function HinhLoa({ bat }: { bat: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500H8L13 5V19L8 14.500H4Z" fill="currentColor" stroke="currentColor" strokeWidth="1.600" strokeLinejoin="round" />
      {bat ? <path d="M16.500 9C18 10.500 18 13.500 16.500 15M19 6.500C22 9.500 22 14.500 19 17.500" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" /> : <path d="M17 9.500L22 14.500M22 9.500L17 14.500" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" />}</svg>
  );
}
