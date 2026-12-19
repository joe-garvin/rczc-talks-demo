/* Latest Dharma Talk card for the Red Cedar homepage.
 *
 * Paste into a Wild Apricot content gadget (inside a box headed "Latest Dharma Talk"):
 *   <div id="rczc-latest"></div>
 *   <script src="https://joe-garvin.github.io/rczc-talks-demo/archive/latest.js"></script>
 *
 * It shows the newest talk from data/latest.json, which the weekly rebuild updates,
 * and links to that talk on the Dharma Talk Archive page. Optional: set
 * data-archive="<page url>" on the div to point the links at a different page.
 */
(function () {
  const root = document.getElementById("rczc-latest");
  if (!root) return;
  const BASE = new URL(".", document.currentScript.src).href;
  const PAGE = root.dataset.archive || "https://www.redcedarzen.org/dharma-talk-archive";
  const esc = s => String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const style = document.createElement("style");
  style.textContent = `
    #rczc-latest .rzl-title { display: block; margin: 0 0 6px; line-height: 1.4; }
    #rczc-latest .rzl-meta { font-style: italic; font-size: 0.9em; line-height: 1.5; margin: 0; }
    #rczc-latest .rzl-summary { margin: 10px 0 0; line-height: 1.6; }
    #rczc-latest .rzl-more { border-top: 1px solid #999; margin-top: 14px; padding: 10px 0 0 14px; }
    #rczc-latest .rzl-more a { text-transform: uppercase; }
  `;
  document.head.appendChild(style);

  function longDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    if (!y || !m || !d) return iso;
    const dt = new Date(y, m - 1, d);
    const wd = dt.toLocaleDateString("en-US", { weekday: "long" });
    const mo = dt.toLocaleDateString("en-US", { month: "long" });
    return `${wd}, ${mo} ${String(d).padStart(2, "0")}, ${y}`;
  }
  const firstSentence = s => (String(s || "").match(/^.+?[.!?](?=\s|$)/) || [s || ""])[0];

  fetch(BASE + "data/latest.json", { cache: "no-cache" })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(t => {
      const who = [t.speaker, t.minutes ? t.minutes + " min" : ""].filter(Boolean).join(" • ");
      root.innerHTML = `
        <a class="rzl-title" href="${PAGE}#/talk/${encodeURIComponent(t.id)}">${esc(t.title)}</a>
        <p class="rzl-meta">${esc(longDate(t.date))}</p>
        <p class="rzl-meta">${esc(who)}</p>
        <p class="rzl-summary">${esc(firstSentence(t.summary))}</p>
        <div class="rzl-more"><a href="${PAGE}">All talks &gt;</a></div>`;
    })
    .catch(() => {
      root.innerHTML = `<p><a href="${PAGE}">Browse the Dharma Talk Archive &gt;</a></p>`;
    });
})();
