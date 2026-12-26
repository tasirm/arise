/* Page wiring, loaded last: Setup guide links open the matching Setup tab, download and Pro links carry
   and old #ideaform links reach the
   feedback page. */
(() => {
  const toFeedback = () => location.hash === "#ideaform" && location.replace("#feedback");
  addEventListener("hashchange", toFeedback); if (toFeedback()) return;
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-guide]"); if (!a) return;
    const tab = document.querySelector(`#setup .prod button[data-p="${a.dataset.guide}"]`);
    if (tab && !tab.classList.contains("on")) tab.click();
  });
  const name = (a) => {
    const h = a.href, sec = (a.closest("section, footer") || {}).id || "nav";
    if (/Arise$/.test(h)) return `download-windows-companion-${sec}`;
    if (/Arise$/.test(h)) return `download-mac-companion-${sec}`;
    if (/pro\.html$/.test(h)) return `pro-click-${sec}`;
    if (/feedback\.html$/.test(h)) return `feedback-${sec}`;
    return null;
  };
  // analytics removed
  // decode the app screenshots while idle, so their first appearance in Two ways in never stalls a frame
  const warm = () => document.querySelectorAll("#ways img, #setup img").forEach((img) => img.decode && img.decode().catch(() => {}));
  addEventListener("load", () => (window.requestIdleCallback ? requestIdleCallback(warm, { timeout: 3000 }) : setTimeout(warm, 1500)));
})();
