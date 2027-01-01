<script setup>
import { ref, nextTick } from "vue";

/**
 * Chapter jump, one window doing one thing: a framed window opens from a line in the middle and
 * covers the page, a command is typed in it while the page swaps behind, and it closes back into
 * the line. The window alone hides and shows the pages, nothing fades before or after it. This layer runs on behind the top navbar, which turns opaque meanwhile, so no
 * gap can open along its edge.
 */
const OPEN_MS = 340;
const CLOSE_MS = 360;
const HEADER = 65; // with its hairline

const active = ref(false);
const typed = ref("");
const root = ref(null);
const frame = ref(null);
let pending = null;

/** The window's three shapes; pixels, so its 2px frame never gets stretched. */
function shapes() {
  const { clientWidth: width, clientHeight: height } = root.value;
  const gap = width < 1024 ? 12 : 20;
  const middle = (height - HEADER) / 2 - 1;
  // The margin around the frame is part of the window; it reaches a little past the screen edges
  const box = (top, side, bottom, margin = 0) => ({
    top: `${top}px`,
    left: `${side}px`,
    right: `${side}px`,
    bottom: `${bottom}px`,
    boxShadow: `inset 0 0 0 2px var(--accent), 0 0 0 ${margin}px var(--surface)`,
  });
  return {
    dot: box(HEADER + middle, width / 2, middle),
    line: box(HEADER + middle, gap, middle),
    open: box(HEADER + gap, gap, gap, gap + 8),
  };
}

function openWindow() {
  const { dot, line, open } = shapes();
  return frame.value.animate(
    [
      { ...dot, easing: "cubic-bezier(0.3, 0, 0.3, 1)" },
      { ...line, offset: 0.3, easing: "cubic-bezier(0.45, 0, 0.5, 0.95)" },
      open,
    ],
    { duration: OPEN_MS, fill: "both" },
  ).finished;
}

function closeWindow() {
  const { dot, line, open } = shapes();
  return frame.value.animate(
    [
      { ...open, easing: "cubic-bezier(0.6, 0, 0.2, 1)" },
      { ...line, offset: 0.72, easing: "cubic-bezier(0.5, 0, 0.8, 0.4)" },
      dot,
    ],
    { duration: CLOSE_MS, fill: "both" },
  ).finished;
}

const nextFrame = () => new Promise(requestAnimationFrame);

function type(text, duration) {
  return new Promise((resolve) => {
    const start = performance.now();
    const step = (now) => {
      const n = Math.ceil(((now - start) / duration) * text.length);
      typed.value = text.slice(0, Math.max(0, n));
      if (n < text.length) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

/** `swap` runs while the page is fully covered. Clicking again mid-run retargets it. */
async function run(command, swap) {
  pending = { command, swap };
  if (active.value) return;
  active.value = true;
  typed.value = "";
  await nextTick();
  try {
    await openWindow();
    while (pending) {
      const job = pending;
      pending = null;
      await type(job.command, 180);
      job.swap();
      await nextTick();
      await new Promise((r) => setTimeout(r, 170));
      // A swipe still gliding when the tab was tapped can drag the pager off again
      if (!pending) job.swap();
    }
    typed.value = "";
    // Let the new page paint before anything opens
    await nextFrame();
    await nextFrame();
    await closeWindow();
  } finally {
    active.value = false;
    // A click while the window closes still has to land somewhere
    if (pending) {
      const job = pending;
      pending = null;
      run(job.command, job.swap);
    }
  }
}

defineExpose({ run, active });
</script>

<template>
  <div v-if="active" ref="root" aria-hidden="true" class="hop">
    <div ref="frame" class="hop-window"></div>
    <p v-show="typed" class="hop-line font-mono">
      <span class="text-ink-3">stevjo-core-01#</span> {{ typed }}<span class="hop-cursor"></span>
    </p>
  </div>
</template>

<style scoped>
.hop {
  position: fixed;
  inset: 0 0 48px; /* both docks are 3rem tall */
  z-index: 40;
  overflow: hidden;
}

/* The phone dock sits above this layer, so reach under its edge as well */
@media (max-width: 1023px) {
  .hop {
    bottom: 47px;
  }
}

/* Framed by an inset shadow (see shapes) rather than a border, so it can flatten into a 2px line */
.hop-window {
  position: absolute;
  background: var(--surface-raised);
}

.hop-line {
  position: absolute;
  inset: 65px 0 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6em;
  font-size: clamp(13px, 1.5vw, 19px);
  color: var(--ink);
}

.hop-cursor {
  width: 0.6em;
  height: 1.15em;
  margin-left: -0.5em;
  background: var(--accent);
}
</style>
