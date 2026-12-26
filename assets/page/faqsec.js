/* FAQ — Arise v1.4.0 interactive search with the live Reticle orb. */
(function () {
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FEEDBACK = "#feedback";
  const K = (...k) => k.map((x) => `<kbd>${x}</kbd>`).join(" ");
  const FAQ = [
    { q: "What is Arise?", k: "arise what is desktop ai windows assistant", a: "<b>Arise</b> is a free, open-source Windows Desktop AI assistant built with Python, PySide6, and a lightweight 23 KB C# UIA helper (<code>arise_native.exe</code>). It handles everyday actions locally in milliseconds and uses Vision AI only when it genuinely needs to look at your screen." },
    { q: "Do I need an account?", k: "account sign in login free google", a: "No. Arise has no mandatory account, no subscription gate, and no proxy server in between. Clone or download it, add your own free API key (or a local model), and start talking." },
    { q: "Is it free? Do I need an AI key?", k: "cost price free api key gemini nvidia openrouter", a: "Arise itself is <b>$0 and open source</b>. Simple tasks (opening apps, switching tabs, bare URLs, window tiling, math, diagnostics) run with <b>0 API calls</b>. For Vision reasoning, bring a free key from Google AI Studio (Gemini), NVIDIA NIM, or OpenRouter — Strictly Free Mode blocks accidental paid fallback." },
    { q: "Can I connect a local model or my own speech model?", k: "local ollama lm studio whisper asr language offline", a: "Yes. Point Arise at any OpenAI-compatible server (Ollama, LM Studio, llama.cpp) for the LLM, and set <code>custom_asr_url</code> to a local <code>whisper.cpp</code> server (or another ASR model) for your language." },
    { q: "Is it local? What leaves my computer?", k: "local privacy private data server cloud leave history", a: "Your config, API keys (in Windows Credential Manager), routines, notes, and rolling FTS5 screen history stay on your PC. When Vision reasoning runs on a cloud provider, only the prompt and screenshot go directly from your PC to the provider you chose — there is no Arise server in the middle." },
    { q: "How does Arise click so accurately?", k: "accuracy pixel click uia ocr cdp zoom aim grounding", a: "Arise uses a <b>6-layer screen map</b>: native C# UIA tree, Chrome/Edge CDP DOM, desktop icons, taskbar, WinRT OCR, and icon template matching — plus Set-of-Mark badges, 3× zoom refinement, and local <code>aim()</code> click-snap." },
    { q: "What happens if it tries to do the wrong thing?", k: "stop cancel kill switch esc safety undo password gmail", a: `Press ${K("Esc", "Esc")} twice to abort instantly. Arise also includes <b>SecureFocus</b> password-field protection, an intent-negation guard, a Gmail recipient safety check, and duplicate-action suppression.` },
    { q: "Does it support Hinglish or Indian English?", k: "hinglish hindi indian english voice language", a: "Yes — Arise normalizes common Hinglish and Indian English voice commands (including math and compound browser commands) before routing locally." },
    { q: "Is there a Mac version?", k: "mac apple macos linux", a: "Arise v1.4.0 targets <b>Windows 10 and 11 (x64)</b>. macOS and Linux backends are not shipped yet." },
    { q: "Where is the source code?", k: "open source github code repo license", a: "On GitHub at <a href=\"https://github.com/tasirm/arise\" target=\"_blank\" rel=\"noopener\">github.com/tasirm/arise</a>. Official site: <a href=\"https://tasirm.github.io/arise\" target=\"_blank\" rel=\"noopener\">tasirm.github.io/arise</a>." },
  ];
  const plain = (h) => h.replace(/<[^>]+>/g, "");
  const STOP = ["is", "it", "the", "a", "an", "do", "does", "can", "how", "what", "i", "my", "to", "of", "on", "in", "there", "for"];
  function mount(root) {
    root.innerHTML = `<div class="sec">
      <div class="head reveal"><div class="mono">Questions</div><h2 class="serif">Everything you want to know, <em>answered here.</em></h2><p>Search below, or ask the Reticle orb in the corner.</p></div>
      <label class="ask reveal"><span class="fknot" aria-hidden="true"><canvas></canvas></span><span class="sr">Search the questions</span><input type="text" placeholder="What do you need help with?" autocomplete="off" spellcheck="false"><span class="count">${FAQ.length} questions</span></label>
      <div class="tries reveal" aria-label="Try"><button type="button">Is it free?</button><button type="button">Local model</button><button type="button">Privacy</button><button type="button">Hinglish</button><button type="button">Kill switch</button></div>
      <div class="qlist reveal">${FAQ.map((f, i) => `<div class="qrow" data-i="${i}"><button type="button" class="qh" aria-expanded="false"><span class="qt">${f.q}</span><span class="pl" aria-hidden="true"></span></button>
        <div class="body"><div><div class="bub"><div class="k">Arise</div><div class="ans">${f.a}</div></div></div></div></div>`).join("")}</div>
      <p class="none">Nothing matched. Open an issue on GitHub below.</p>
      <div class="more reveal"><div><b>Didn’t see yours?</b><p>Send a question or feature idea directly to GitHub Issues.</p></div><a class="fbtn" href="${FEEDBACK}">Ask a question</a></div></div>`;
    const input = root.querySelector(".ask input"), count = root.querySelector(".ask .count"), none = root.querySelector(".none"), rows = [...root.querySelectorAll(".qrow")];
    const cv = root.querySelector(".fknot canvas"), knot = window.AriseReticle3D ? AriseReticle3D.mount(cv) : null, st = (s) => knot && knot.setState && knot.setState(s);
    const open = (r, on) => { r.classList.toggle("open", on); r.querySelector(".qh").setAttribute("aria-expanded", on); };
    rows.forEach((r) => r.querySelector(".qh").addEventListener("click", () => open(r, !r.classList.contains("open"))));
    const words = (s) => s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.includes(w));
    let t = 0;
    function run() {
      const ws = words(input.value.trim());
      if (!ws.length) { rows.forEach((r) => { r.classList.remove("hide"); r.querySelector(".qt").innerHTML = FAQ[+r.dataset.i].q; }); count.textContent = FAQ.length + " questions"; none.classList.remove("on"); st("idle"); return; }
      st("thinking");
      const scored = rows.map((r) => { const f = FAQ[+r.dataset.i], hay = (f.q + " " + f.k + " " + plain(f.a)).toLowerCase(); let s = 0;
        ws.forEach((w) => { if (f.q.toLowerCase().includes(w)) s += 3; if (f.k.includes(w)) s += 2; else if (hay.includes(w)) s += 1; }); return { r, s, f }; });
      let shown = 0;
      scored.forEach(({ r, s, f }) => { const hit = s > 0; r.classList.toggle("hide", !hit); if (hit) shown++; open(r, false);
        let qt = f.q; ws.forEach((w) => { qt = qt.replace(new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"), "<mark>$1</mark>"); }); r.querySelector(".qt").innerHTML = qt; });
      const best = scored.filter((x) => x.s > 0).sort((a, b) => b.s - a.s)[0];
      count.textContent = shown ? `${shown} ${shown === 1 ? "answer" : "answers"}` : "No match"; none.classList.toggle("on", !shown);
      clearTimeout(t); t = setTimeout(() => { if (best) { open(best.r, true); st("ready"); } else st("idle"); }, reduce ? 0 : 350);
    }
    window.AriseFaq.find = (text) => {
      const flat = (x) => x.toLowerCase().replace(/[’']/g, "");
      const vague = ["arise", "have", "has", "version", "get", "use", "need", "you", "your", "me", "be", "with", "about", "will", "if", "and", "or", "this", "that", "app", "work", "works"];
      const ws = words(flat(text)).filter((w) => !vague.includes(w)); if (!ws.length) return null;
      const best = rows.map((r) => { const f = FAQ[+r.dataset.i]; let s = 0;
        ws.forEach((w) => { if (flat(f.q).includes(w)) s += 3; if (f.k.includes(w)) s += 2; else if ((f.q + " " + plain(f.a)).toLowerCase().includes(w)) s += 1; }); return { r, s }; })
        .sort((a, b) => b.s - a.s)[0];
      return best.s >= 2 ? { row: best.r, open() { if (input.value) { input.value = ""; run(); } rows.forEach((x) => open(x, x === best.r)); } } : null;
    };
    input.addEventListener("input", run);
    root.querySelectorAll(".tries button").forEach((b) => b.addEventListener("click", () => { input.value = b.textContent; run(); input.focus({ preventScroll: true }); }));
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.1 });
    root.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }
  window.AriseFaq = { mount };
})();
