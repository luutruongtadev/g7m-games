/* Rung máy. Android có sẵn lệnh. iPhone không cho trang web rung, nhưng từ iOS 18 gạt một cái công tắc thì máy khẽ giật,
   nên giấu một cái công tắc mà gạt. Bản iOS nào không chịu thì thôi: màn hình vẫn lắc và vẫn có tiếng. */
let nhan: HTMLLabelElement | null = null;
function gat() {
  if (!nhan) {
    nhan = document.createElement("label"); nhan.setAttribute("aria-hidden", "true"); nhan.style.cssText = "position:fixed;left:-99px;top:0;opacity:0;pointer-events:none";
    const o = document.createElement("input"); o.type = "checkbox"; o.setAttribute("switch", ""); o.tabIndex = -1; nhan.append(o); document.body.append(nhan);
  }
  nhan.click();
}
export function rungMay(nhip: number[] = [90, 60, 90, 60, 160]) {
  if (typeof navigator.vibrate === "function") { navigator.vibrate(nhip); return; }
  if (CSS.supports("-webkit-touch-callout", "none")) { let t = 0; for (let i = 0; i < nhip.length; i += 2) { setTimeout(gat, t); t += nhip[i] + (nhip[i + 1] ?? 0); } }
}
