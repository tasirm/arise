/* Arise Feedback: routes notes directly to GitHub Issues (https://github.com/tasirm/arise/issues/new).
 * No third-party database, no tracking beacons, no background uploads. */
(function () {
  if (window.AriseFeedback) return;
  var ISSUES_URL = "https://github.com/tasirm/arise/issues/new";

  function buildIssueUrl(msg, where) {
    var title = "[Arise Feedback] " + msg.slice(0, 60).replace(/\s+/g, " ").trim();
    var body = msg + "\n\n---\nSource: landing (" + (where || "page") + ")\nUser-Agent: " + navigator.userAgent;
    return ISSUES_URL + "?title=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(body);
  }

  function injectStyle() {
    if (document.getElementById("arise-fb-style")) return;
    var s = document.createElement("style");
    s.id = "arise-fb-style";
    s.textContent = [
      '.nfb-form{display:flex;flex-direction:column;gap:12px}',
      '.nfb-msg{width:100%;min-height:110px;resize:vertical;border-radius:14px;border:1px solid rgba(206,216,246,.2);background:rgba(12,16,34,.75);color:#f1ecdf;padding:14px 16px;font:400 15px/1.5 var(--font-body,sans-serif);outline:none}',
      '.nfb-msg:focus{border-color:#7890ff}',
      '.nfb-row{display:flex;align-items:center;gap:14px;flex-wrap:wrap}',
      '.nfb-send{border:0;border-radius:999px;padding:12px 24px;background:#f1ecdf;color:#060810;font:600 14.5px var(--font-body,sans-serif);cursor:pointer;transition:transform .2s}',
      '.nfb-send:hover{transform:scale(1.03)}',
      '.nfb-hint{font-size:13px;color:#b9c1d3}',
      '.nfb-done-title{font-family:var(--font-display,serif);font-size:26px;color:#f1ecdf;margin-bottom:6px}',
      '.nfb-done-sub{font-size:14px;color:#b9c1d3;margin-bottom:14px}',
      '.nfb-done-sub a{color:#d1a75f}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function mountForm(host) {
    var where = host.getAttribute("data-arise-feedback-form") || host.getAttribute("data-arise-feedback-form") || "landing";
    host.innerHTML =
      '<form class="nfb-form">' +
      '<textarea class="nfb-msg" maxlength="1500" required placeholder="What broke, felt slow, or could Arise do better?"></textarea>' +
      '<div class="nfb-row"><button type="submit" class="nfb-send">Open GitHub Issue</button><span class="nfb-hint">Opens github.com/tasirm/arise/issues/new pre-filled with your note.</span></div>' +
      '</form>' +
      '<div class="nfb-done" hidden tabindex="-1"><p class="nfb-done-title">Ready on GitHub.</p><p class="nfb-done-sub">If a new tab didn’t open, <a class="nfb-link" href="' + ISSUES_URL + '" target="_blank" rel="noopener">click here to submit your issue</a>.</p><button type="button" class="nfb-send nfb-again">Write another</button></div>';
    var form = host.querySelector(".nfb-form");
    var done = host.querySelector(".nfb-done");
    var link = host.querySelector(".nfb-link");
    var area = host.querySelector(".nfb-msg");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var txt = (area.value || "").trim();
      if (!txt) { area.focus(); return; }
      var url = buildIssueUrl(txt, where);
      link.href = url;
      window.open(url, "_blank", "noopener");
      form.hidden = true;
      done.hidden = false;
      done.focus({ preventScroll: true });
    });
    host.querySelector(".nfb-again").addEventListener("click", function () {
      area.value = "";
      done.hidden = true;
      form.hidden = false;
      area.focus();
    });
  }

  function init() {
    injectStyle();
    document.querySelectorAll("[data-arise-feedback-form],[data-arise-feedback-form]").forEach(mountForm);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.AriseFeedback = {
    open: function () {
      var el = document.getElementById("feedback");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    },
    send: function (msg) {
      window.open(buildIssueUrl(String(msg || ""), "direct"), "_blank", "noopener");
    }
  };
})();
