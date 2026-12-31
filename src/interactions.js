/**
 * Site-wide pointer feedback, delegated so components need no wiring:
 * button labels decrypt on hover, and every click sends out a ping.
 */
const GLYPHS = "01<>/#$%&=+*";
const DECODE_MS = 340;
const CLICKABLE = "a, button, summary";
// The bottom tabs and the theme toggle answer a click with an animation of their own
const QUIET = "aside, [data-quiet]";

const decoding = new WeakSet();

/** Labels are monospaced, so swapping characters never changes the button's width. */
function decode(label) {
  if (decoding.has(label)) return;
  decoding.add(label);
  const text = label.textContent;
  const start = performance.now();
  let shown = text;

  const step = (now) => {
    // Vue changed the label (or removed it) meanwhile: its text wins
    if (label.textContent !== shown || !label.isConnected) return decoding.delete(label);
    const settled = Math.floor(((now - start) / DECODE_MS) * text.length);
    shown = [...text]
      .map((c, i) => (i < settled || !/[\w]/.test(c) ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
      .join("");
    label.textContent = shown;
    if (settled < text.length) requestAnimationFrame(step);
    else decoding.delete(label);
  };
  requestAnimationFrame(step);
}

export function ping(x, y) {
  for (const delay of [0, 110]) {
    const ring = document.createElement("span");
    ring.className = "click-ping";
    ring.setAttribute("aria-hidden", "true");
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    document.body.append(ring);
    ring.animate(
      [
        { transform: "translate(-50%, -50%) scale(0.15)", opacity: 1 },
        { opacity: 0.9, offset: 0.65 },
        { transform: "translate(-50%, -50%) scale(1)", opacity: 0 },
      ],
      { duration: 520, delay, easing: "cubic-bezier(0.2, 0.6, 0.35, 1)", fill: "both" },
    ).onfinish = () => ring.remove();
  }
}

/** Returns a function that removes the listeners. */
export function startInteractions() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const onOver = (e) => {
    if (e.pointerType !== "mouse" || reduced.matches) return;
    const button = e.target.closest?.(".action-btn");
    if (!button || button.contains(e.relatedTarget)) return;
    const label = button.querySelector(":scope > span");
    if (label && !label.childElementCount) decode(label);
  };

  const onClick = (e) => {
    const target = e.target.closest?.(CLICKABLE);
    if (!target || target.closest(QUIET) || reduced.matches) return;
    // Keyboard clicks carry no position: ping from the middle of the control
    const box = target.getBoundingClientRect();
    if (e.detail === 0) ping(box.left + box.width / 2, box.top + box.height / 2);
    else ping(e.clientX, e.clientY);
  };

  document.addEventListener("pointerover", onOver, { passive: true });
  document.addEventListener("click", onClick, { capture: true, passive: true });
  return () => {
    document.removeEventListener("pointerover", onOver);
    document.removeEventListener("click", onClick, { capture: true });
  };
}
