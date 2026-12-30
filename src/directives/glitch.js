/**
 * v-glitch:<variant>="offsetSeconds" gives each section its own recurring glitch.
 *
 *   slice    horizontal tears            flicker  failing neon tube, per child
 *   rgb      channels drift apart        lines    each line slips on its own beat
 *   scan     bright scanline sweep       columns  vertical blocks drop out of place
 *   decode   text resolves from noise    digits   counters re-roll
 *
 * Extra layers only ever exist in the browser, so the server-rendered HTML
 * (what crawlers and screen readers get) keeps each heading exactly once.
 */
const LAYERS = { slice: 2, rgb: 2, scan: 1, columns: 2 };
const SCRAMBLE = {
  decode: { glyphs: "<>/[]{}=+*#%01", every: 5600, length: 620 },
  digits: { glyphs: "0123456789", every: 4300, length: 520 },
};

function addLayer(el, className) {
  const layer = document.createElement("span");
  layer.className = `glitch-layer ${className}`;
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = el.dataset.glitchSource;
  el.append(layer);
  return layer;
}

function isOnScreen(el) {
  if (document.hidden || getComputedStyle(el).visibility === "hidden") return false;
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
}

/** Runs on an overlay while the real text is transparent, so nothing ever reflows. */
function scramble(el, { glyphs, length }) {
  const layer = addLayer(el, "glitch-layer-scramble");
  const walker = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push([walker.currentNode, walker.currentNode.data]);
  el.classList.add("is-scrambling");

  const start = performance.now();
  let last = 0;
  const frame = (now) => {
    const t = (now - start) / length;
    if (t >= 1 || !el.isConnected) {
      layer.remove();
      el.classList.remove("is-scrambling");
      return;
    }
    if (now - last > 45) {
      last = now;
      for (const [node, text] of nodes) {
        const settled = Math.floor(t * text.length);
        node.data = [...text]
          .map((c, i) => (i < settled || !/[\p{L}\p{N}]/u.test(c) ? c : glyphs[Math.floor(Math.random() * glyphs.length)]))
          .join("");
      }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

export const vGlitch = {
  mounted(el, { arg: variant = "slice", value: offset = 0 }) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.glitchSource = el.innerHTML;
    el.classList.add("glitch-loop", `glitch-${variant}`);
    el.style.setProperty("--glitch-offset", `${offset}s`);

    for (let i = 0; i < (LAYERS[variant] ?? 0); i++) addLayer(el, `glitch-layer-${"ab"[i]}`);

    const config = SCRAMBLE[variant];
    if (config) {
      const beat = () => isOnScreen(el) && scramble(el, config);
      el._glitchTimers = [
        setTimeout(() => {
          beat();
          el._glitchTimers.push(setInterval(beat, config.every));
        }, 1400 + offset * 1000),
      ];
    }
  },
  beforeUnmount(el) {
    // Browser timers share one id space, so this clears both kinds
    el._glitchTimers?.forEach((id) => { clearTimeout(id); clearInterval(id); });
  },
};
