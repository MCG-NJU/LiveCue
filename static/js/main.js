// LiveCue project page interactions: results tabs, demo tabs, lightbox, BibTeX copy.
(function () {
  const BENCH = ["ProactiveVideoQA", "OVO-Timing", "OmniMMI-PA", "ViSpeak", "InteractionBench", "OmniStar-RNG", "Overall"];

  // Table 1 of the paper (native streaming settings).
  const TRAINED = [
    ["Mage-VL", [25.7, 21.7, 5.5, 12.1, 31.0, 15.3, 18.5]],
    ["JoyAI-VL-Interaction", [32.3, 21.3, 16.0, 39.5, 31.2, 54.8, 32.5]],
    ["AURA", [39.0, 11.7, 44.0, 15.6, 29.1, 0.0, 23.2]],
    ["MOSS-VL-Realtime (11B)", [41.1, 38.7, 57.5, 48.4, 37.3, 24.8, 41.3]],
    ["VideoChat3", [30.6, 33.6, 23.0, 18.3, 31.6, 34.5, 28.6]],
  ];
  const BACKBONES = {
    "27b": { name: "Qwen3.8-27B", rows: [
      ["Direct (streaming prompt)", [41.9, 19.4, 49.5, 59.1, 40.9, 21.8, 38.8]],
      ["+ JoyAI system", [47.2, 11.2, 19.0, 59.5, 36.5, 52.9, 37.7]],
      ["+ IPI-Agent", [24.6, 13.0, 15.5, 43.1, 35.9, 31.2, 27.2]],
      ["+ LiveCue", [47.9, 41.1, 61.5, 63.1, 52.6, 59.1, 54.2]],
    ] },
    "35b": { name: "Qwen3.6-35B-A3B", rows: [
      ["Direct (streaming prompt)", [36.3, 12.6, 18.0, 9.9, 25.0, 35.4, 22.8]],
      ["+ JoyAI system", [45.4, 16.3, 1.5, 30.1, 21.5, 50.6, 27.6]],
      ["+ IPI-Agent", [24.3, 11.7, 5.0, 45.3, 28.6, 37.0, 25.3]],
      ["+ LiveCue", [47.3, 32.3, 40.5, 58.9, 44.8, 53.1, 46.1]],
    ] },
    "4b": { name: "Qwen3.5-4B", rows: [
      ["Direct (streaming prompt)", [37.1, 13.0, 17.0, 28.6, 19.4, 29.3, 24.1]],
      ["+ JoyAI system", [29.2, 19.6, 18.5, 44.2, 26.2, 21.1, 26.4]],
      ["+ IPI-Agent", [18.8, 9.0, 2.0, 4.2, 25.1, 28.0, 14.5]],
      ["+ LiveCue", [42.4, 25.2, 43.5, 51.6, 39.8, 56.0, 43.1]],
    ] },
  };

  function renderTable(key) {
    const b = BACKBONES[key];
    const all = TRAINED.map(r => r[1]).concat(b.rows.map(r => r[1]));
    const best = BENCH.map((_, j) => Math.max(...all.map(v => v[j])));
    const base = b.rows[0][1];
    const head = "<thead><tr><th>System</th>" + BENCH.map(x => `<th>${x.replace("-", "-<br>")}</th>`).join("") + "</tr></thead>";
    const cell = (v, j, delta) => {
      const cls = v === best[j] ? ' class="best"' : "";
      let d = "";
      if (delta !== undefined) {
        const diff = +(v - delta).toFixed(1);
        d = diff >= 0 ? `<span class="d up">+${diff.toFixed(1)}</span>` : `<span class="d dn">${diff.toFixed(1)}</span>`;
      }
      return `<td${cls}>${v.toFixed(1)}${d}</td>`;
    };
    let body = '<tbody><tr class="group"><td colspan="8">Streaming-trained models</td></tr>';
    TRAINED.forEach(([n, v]) => { body += `<tr><td>${n}</td>${v.map((x, j) => cell(x, j)).join("")}</tr>`; });
    body += `<tr class="group sep"><td colspan="8">Frozen ${b.name}</td></tr>`;
    b.rows.forEach(([n, v], i) => {
      const oc = n === "+ LiveCue";
      body += `<tr${oc ? ' class="oc"' : ""}><td>${n}</td>${v.map((x, j) => cell(x, j, i ? base[j] : undefined)).join("")}</tr>`;
    });
    body += "</tbody>";
    document.getElementById("res-table").innerHTML = head + body;
  }

  function wireTabs(group, onSelect) {
    const tabs = document.querySelectorAll(`[data-tabs="${group}"] .tab`);
    tabs.forEach(t => t.addEventListener("click", () => {
      tabs.forEach(x => x.setAttribute("aria-selected", "false"));
      t.setAttribute("aria-selected", "true");
      onSelect(t.dataset.key);
    }));
  }


  // Answer content on windows answered by both LiveCue and each trained model (appendix Table "content-pair").
  const CONTENT = [
    { name: "ProactiveVideoQA", max: 2, rows: [["Mage-VL", 1.36, 0.75], ["JoyAI-VL-Interaction", 1.27, 1.05], ["AURA", 1.33, 1.16], ["MOSS-VL-Realtime", 1.33, 1.10], ["VideoChat3", 1.32, 0.87]] },
    { name: "ViSpeak", max: 5, rows: [["Mage-VL", 3.97, 1.40], ["JoyAI-VL-Interaction", 3.88, 3.58], ["AURA", 4.56, 3.33], ["MOSS-VL-Realtime", 3.96, 3.10], ["VideoChat3", 3.92, 2.72]] },
    { name: "InteractionBench", max: 1, rows: [["Mage-VL", 0.58, 0.44], ["JoyAI-VL-Interaction", 0.56, 0.24], ["AURA", 0.52, 0.27], ["MOSS-VL-Realtime", 0.64, 0.28], ["VideoChat3", 0.69, 0.43]] },
    { name: "OmniStar-RNG", max: 10, rows: [["Mage-VL", 4.45, 0.53], ["JoyAI-VL-Interaction", 5.11, 4.55], ["MOSS-VL-Realtime", 4.81, 4.16], ["VideoChat3", 4.65, 3.80]] },
  ];
  const cc = document.getElementById("content-chart");
  if (cc) {
    let html = "";
    CONTENT.forEach(b => {
      html += `<div class="cpanel"><div class="ct">${b.name} <span>score 0–${b.max}</span></div>`;
      b.rows.forEach(([m, o, t]) => {
        const po = 100 * o / b.max, pt = 100 * t / b.max;
        html += `<div class="drow"><div>${m}</div><div class="track" title="${m}: ${t.toFixed(2)} → LiveCue ${o.toFixed(2)}">
          <span class="seg" style="left:${pt}%;width:${po - pt}%"></span>
          <span class="pt tr" style="left:${pt}%"></span><span class="pt oc" style="left:${po}%"></span>
          <span class="v" style="left:calc(${po}% + 9px)">${o.toFixed(2)}</span></div></div>`;
      });
      html += "</div>";
    });
    html += '<div class="axis"><div></div><div><span>0</span><span>50%</span><span>100% of max</span></div></div>';
    cc.innerHTML = html;
  }

  wireTabs("backbone", renderTable);
  renderTable("27b");

  wireTabs("demo", key => {
    document.querySelectorAll(".demo-panel").forEach(p => { p.hidden = p.dataset.key !== key; if (p.hidden) p.querySelectorAll("video").forEach(v => v.pause()); });
  });

  // Demo videos: show the cover without browser controls; the first click starts playback and reveals them.
  document.querySelectorAll(".demo video").forEach(v => {
    v.tabIndex = 0;
    v.setAttribute("aria-label", "Play demo video");
    const start = () => { if (!v.controls) { v.controls = true; v.play(); } };
    v.addEventListener("click", start);
    v.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); start(); } });
  });

  // Lightbox for figures.
  const lb = document.getElementById("lightbox");
  const lbImg = lb.querySelector("img");
  document.querySelectorAll(".fig").forEach(f => f.addEventListener("click", () => {
    const img = f.querySelector("img");
    lbImg.src = img.src; lbImg.alt = img.alt; lb.classList.add("open");
  }));
  lb.addEventListener("click", () => lb.classList.remove("open"));
  document.addEventListener("keydown", e => { if (e.key === "Escape") lb.classList.remove("open"); });

  // Copy BibTeX.
  const copy = document.getElementById("copy-bib");
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById("bibtex").innerText);
      copy.textContent = "Copied";
    } catch (e) { copy.textContent = "Select and copy"; }
    setTimeout(() => { copy.textContent = "Copy BibTeX"; }, 1600);
  });
})();
