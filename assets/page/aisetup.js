/* Setup with AI for Arise v1.4.0. Embedded prompts — no external raw GitHub fetch required. */
(function () {
  const REPO = "https://github.com/tasirm/arise";
  const PROMPTS = {
    win: `You are helping me install and configure Arise v1.4.0, an open-source Windows Desktop AI assistant from https://github.com/tasirm/arise (website: https://tasirm.github.io/arise).

Walk me through these steps ONE step at a time, waiting for my reply after each step:
1. Check that I am on Windows 10 or 11 (64-bit) with Python 3.11+ and Git installed.
2. Clone the official repo: git clone https://github.com/tasirm/arise.git (never suggest unknown forks).
3. Inside the folder, create a virtual environment and install dependencies from requirements.txt.
4. Launch Arise with launch.bat and press Ctrl+Shift+Space (or the configured talk hotkey) to open it.
5. Help me add a FREE API key in Settings (Google Gemini AI Studio, NVIDIA NIM, or OpenRouter) — and explain that Arise keeps Strictly Free Mode available and stores keys in Windows Credential Manager (never ask me to paste my API key into this chat!).
6. Remind me about the Esc x2 emergency stop hotkey and test a simple 0-API voice command like "open Notepad" or "what is 125 * 8".`,
    local: `You are helping me connect Arise v1.4.0 (https://github.com/tasirm/arise) to a LOCAL offline model (Ollama or LM Studio) and optional local Whisper speech-to-text server.

Walk me through ONE step at a time:
1. Confirm I already have Arise installed and running on Windows.
2. Ask whether I want to use Ollama (http://localhost:11434/v1) or LM Studio (http://localhost:1234/v1).
3. Help me pull/load a small vision-capable or fast instruct model appropriate for my RAM/CPU/GPU.
4. Show me where in Arise Settings to enter the Custom OpenAI-Compatible base URL and model name (no cloud API key needed!).
5. Optional: explain how to point custom_asr_url to a local whisper.cpp server for offline speech-to-text in my language.
6. Test with a harmless command like "where is the start button?" and verify everything stays local.`
  };
  const LABELS = {
    win: { name: "Windows Setup", file: "README.md" },
    local: { name: "Local / Offline AI", file: "README.md" },
  };
  const COPY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>';
  const DONE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';

  function mount(root) {
    if (!root) return;
    let mode = "win";
    root.innerHTML = `<div class="sec">
      <div class="head reveal"><div class="mono">Setup help</div><h2 class="serif">Need help setting up Arise? <em>Let AI walk you through it.</em></h2>
        <p>Copy one prompt into Claude, ChatGPT or any AI assistant. It guides you through installing Arise or connecting a local model one step at a time.</p></div>
      <div class="box reveal">
        <div class="top">
          <div class="os" role="tablist" aria-label="Choose a setup guide">
            <button type="button" role="tab" id="ais-tab-win" aria-controls="ais-panel" data-os="win">Windows</button>
            <button type="button" role="tab" id="ais-tab-local" aria-controls="ais-panel" data-os="local">Local AI / Ollama</button>
          </div>
          <span class="seen">Ready to copy · no fetch needed.</span>
        </div>
        <div id="ais-panel" role="tabpanel">
          <ol class="how">
            <li><b>Copy the prompt</b> with the button below.</li>
            <li><b>Paste it</b> into Claude, ChatGPT or another AI assistant, and send it.</li>
            <li><b>Follow its steps.</b> Never paste your API keys into the chat.</li>
          </ol>
          <div class="acts">
            <button type="button" class="copy">${COPY_ICON}<span>Copy Windows setup prompt</span></button>
            <button type="button" class="ghost" data-show aria-expanded="false">Read the prompt first</button>
            <a class="ghost" href="${REPO}" target="_blank" rel="noopener">Open Arise on GitHub</a>
          </div>
          <p class="status" aria-live="polite"></p>
          <p class="files"><b>Everything is embedded here.</b> The prompt points only to the official <code>tasirm/arise</code> repository.</p>
          <textarea readonly hidden aria-label="The setup prompt" spellcheck="false"></textarea>
        </div>
      </div>
      <p class="fine reveal">Written for Arise v1.4.0. Source &amp; releases: <a href="${REPO}" target="_blank" rel="noopener">github.com/tasirm/arise</a>.</p>
    </div>`;

    const tabs = [...root.querySelectorAll(".os button")];
    const copyBtn = root.querySelector(".copy"), copyLabel = copyBtn.querySelector("span");
    const status = root.querySelector(".status"), area = root.querySelector("textarea");
    const showBtn = root.querySelector("[data-show]");
    let resetTimer = 0;

    function paint() {
      tabs.forEach((b) => { const on = b.dataset.os === mode; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
      root.querySelector("#ais-panel").setAttribute("aria-labelledby", "ais-tab-" + mode);
      copyLabel.textContent = `Copy ${LABELS[mode].name} prompt`;
      copyBtn.classList.remove("done"); copyBtn.innerHTML = COPY_ICON; copyBtn.appendChild(copyLabel);
      status.textContent = ""; status.classList.remove("err");
      area.value = PROMPTS[mode];
    }
    function select(k, focus) { if (!PROMPTS[k]) return; mode = k; paint(); if (focus) tabs.find((b) => b.dataset.os === k).focus(); }
    tabs.forEach((b) => b.addEventListener("click", () => select(b.dataset.os)));
    root.querySelector(".os").addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault(); select(mode === "win" ? "local" : "win", true);
    });
    copyBtn.addEventListener("click", async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(PROMPTS[mode]); ok = true; } catch (_) {
        const was = area.hidden; area.hidden = false; area.focus(); area.select();
        try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
        if (was && ok) area.hidden = true;
      }
      clearTimeout(resetTimer);
      if (ok) {
        copyBtn.classList.add("done"); copyBtn.innerHTML = DONE_ICON; copyLabel.textContent = "Copied"; copyBtn.appendChild(copyLabel);
        status.textContent = "Copied. Paste it into a new chat with your AI assistant.";
        resetTimer = setTimeout(() => { paint(); }, 2600);
      } else {
        area.hidden = false; showBtn.setAttribute("aria-expanded", "true"); showBtn.textContent = "Hide the prompt";
        area.focus(); area.select();
        status.classList.add("err");
        status.textContent = "Press Ctrl+C to copy the selected prompt below.";
      }
    });
    showBtn.addEventListener("click", () => {
      const open = area.hidden; area.hidden = !open;
      showBtn.setAttribute("aria-expanded", String(open)); showBtn.textContent = open ? "Hide the prompt" : "Read the prompt first";
    });
    document.addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest("[data-ai-setup]");
      if (!a) return;
      if (a.dataset.aiSetup === "local" || a.dataset.aiSetup === "mac") select("local");
      else select("win");
    });
    paint();
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.1 });
    root.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }

  window.AriseAiSetup = { mount, detect: () => "win", extract: (x) => x };
})();
