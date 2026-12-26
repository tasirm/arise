/* Final CTA + footer for Arise v1.4.0. */
(function () {
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const sm = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const REPO = "https://github.com/tasirm/arise";
  const REL = "https://github.com/tasirm/arise/releases";
  const SITE = "https://tasirm.github.io/arise";
  const ISSUES = "https://github.com/tasirm/arise/issues/new";
  const buttons = () =>
    `<div class="btns"><a class="cbtn solid" href="${REL}" target="_blank" rel="noopener">Get Arise v1.4.0</a><a class="cbtn ghost" href="${REPO}" target="_blank" rel="noopener">View on GitHub</a></div>
    <p class="fine">Windows 10 or 11. Free &amp; open source. Bring a free API key or connect a local model.</p>`;
  const HEAD = `<div class="kick mono">Your move</div><h2 class="serif">Download Arise, <em>free.</em></h2>`;

  function full(root) {
    root.innerHTML = `<div class="track"><div class="stage"><div class="orbbox"></div><div class="copy">${HEAD}${buttons()}</div></div></div>`;
    const track = root.querySelector(".track"), copy = root.querySelector(".copy");
    const orb = window.AriseOrb ? new AriseOrb(root.querySelector(".orbbox"), { tasks: false }) : null;
    let trackTop = 0, trackHeight = 1, pending = 0, lastProgress = -1;
    function measure() { trackTop = track.getBoundingClientRect().top + scrollY; trackHeight = track.offsetHeight; lastProgress = -1; queue(); }
    function queue() { if (!pending) pending = requestAnimationFrame(onScroll); }
    function onScroll() {
      pending = 0;
      const p = clamp((scrollY - trackTop) / Math.max(1, trackHeight - innerHeight));
      if (p === lastProgress) return;
      lastProgress = p;
      if (orb) orb.setStory(reduce ? 1 : 0.5 + 0.5 * sm(p, 0, 0.7));
      const a = reduce ? 1 : sm(p, 0.45, 0.75); copy.style.opacity = a; copy.style.transform = `translateY(${(1 - a) * 24}px)`; copy.style.pointerEvents = a > 0.5 ? "" : "none";
    }
    let near = false; new IntersectionObserver((es) => { near = es[0].isIntersecting; if (near) onScroll(); }, { rootMargin: "100% 0px" }).observe(track);
    addEventListener("scroll", () => near && queue(), { passive: true });
    AriseMotion.onLayout(measure); measure();
  }
  function words(root) {
    const W = ["Start", "with", "step", "one."];
    root.innerHTML = `<div class="track"><div class="stage"><h2 class="serif">${W.map((w) => `<span>${w}</span>`).join("")}</h2><div class="after">${buttons()}</div></div></div>`;
    const track = root.querySelector(".track"), spans = [...root.querySelectorAll("h2 span")], after = root.querySelector(".after");
    function onScroll() { const r = track.getBoundingClientRect(), p = reduce ? 1 : clamp(-r.top / Math.max(1, track.offsetHeight - innerHeight) + 0.15);
      spans.forEach((s, i) => s.classList.toggle("on", p > 0.12 + i * 0.13)); after.classList.toggle("on", p > 0.7); }
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }
  function card(root) {
    root.innerHTML = `<div class="wrap"><div class="box"><div class="inner"><div>${HEAD}<p class="fine" style="margin-top:14px;font-size:16px;color:var(--mist)">A more capable you, one step at a time.</p>${buttons()}</div><div class="knotbig"><canvas aria-hidden="true"></canvas></div></div></div></div>`;
    const cv = root.querySelector(".knotbig canvas");
    if (window.AriseReticle3D) { const k = AriseReticle3D.mount(cv); cv.parentElement.addEventListener("mouseenter", () => k.setState && k.setState("listening")); cv.parentElement.addEventListener("mouseleave", () => k.setState && k.setState("idle")); }
  }
  function footer(root) {
    root.innerHTML = `<div class="top">
      <div class="brand"><b>Arise</b><p>A more capable <em>you.</em> Fast, open-source Windows voice AI that acts locally and shows you the rest.</p><div class="status mono"><span>Arise v1.4.0 for Windows</span><span>Open Source · tasirm.github.io/arise</span></div></div>
      <div><h4 class="mono">Get it</h4><ul><li><a href="${REL}" target="_blank" rel="noopener">Arise v1.4.0</a></li><li><a href="${SITE}" target="_blank" rel="noopener">tasirm.github.io/arise</a></li></ul></div>
      <div><h4 class="mono">Set up</h4><ul><li><a href="#setup" data-guide="companion">Windows setup</a></li><li><a href="#pricing">Pricing</a></li><li><a href="#faq">Questions</a></li></ul></div>
      <div><h4 class="mono">Open</h4><ul><li><a href="${REPO}" target="_blank" rel="noopener">GitHub</a></li><li><a href="${REL}" target="_blank" rel="noopener">All releases</a></li><li><a href="#ai-setup">AI setup prompt</a></li></ul></div>
      <div><h4 class="mono">Talk to us</h4><ul><li><a href="#feedback">Give feedback</a></li><li><a href="${ISSUES}" target="_blank" rel="noopener">Open an issue</a></li></ul></div></div>
      <div class="meta"><span>Arise, ${new Date().getFullYear()} · Rebranded landing layout adapted under Apache-2.0</span><span>Your notes, routines, and screen history stay local on your PC.</span></div>
      <div class="mark" aria-hidden="true"><div class="w" style="font-size:26vw">ARISE</div></div>`;
    const mark = root.querySelector(".mark");
    let rise = -1;
    function onScroll() { const r = mark.getBoundingClientRect(), v = reduce ? 1 : +clamp((innerHeight - r.top) / (r.height + 200)).toFixed(3); if (v !== rise) mark.style.setProperty("--rise", (rise = v)); }
    let near = false; new IntersectionObserver((es) => { near = es[0].isIntersecting; if (near) onScroll(); }, { rootMargin: "100% 0px" }).observe(mark);
    addEventListener("scroll", () => near && onScroll(), { passive: true }); addEventListener("resize", onScroll); onScroll();
  }
  window.AriseEnd = { mount: (el, kind) => ({ full, words, card })[kind](el), footer };
})();
