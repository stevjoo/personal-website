<script setup>
import { ref, nextTick } from "vue";

/**
 * Chapter jump: interlaced strips slam shut, a command is typed, the page swaps behind
 * them, then they tear open. The navbars stay visible (this layer sits below them).
 */
const STRIPS = 9;
const COVER_MS = 240;
const REVEAL_MS = 320;
const EASE = "cubic-bezier(0.76, 0, 0.24, 1)";

const active = ref(false);
const typed = ref("");
const root = ref(null);
let pending = null;

// Uneven but fixed order, so strips land like out-of-sequence packets
const delayFor = (i) => ((i * 5) % STRIPS) * 10;

function sweep(from, to, origins, duration) {
  const strips = [...root.value.querySelectorAll(".hop-strip")];
  return Promise.all(
    strips.map((el, i) => {
      el.style.transformOrigin = origins[i % 2];
      return el.animate(
        [{ transform: `scaleX(${from})` }, { transform: `scaleX(${to})` }],
        { duration, delay: delayFor(i), easing: EASE, fill: "both" }
      ).finished;
    })
  );
}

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
    await sweep(0, 1, ["left", "right"], COVER_MS);
    while (pending) {
      const job = pending;
      pending = null;
      await type(job.command, 180);
      job.swap();
      await nextTick();
      await new Promise((r) => setTimeout(r, 170));
    }
    typed.value = "";
    await sweep(1, 0, ["right", "left"], REVEAL_MS);
  } finally {
    active.value = false;
    // A click during the reveal still has to land somewhere
    if (pending) {
      const job = pending;
      pending = null;
      run(job.command, job.swap);
    }
  }
}

defineExpose({ run });
</script>

<template>
  <div v-if="active" ref="root" aria-hidden="true" class="hop">
    <div v-for="i in STRIPS" :key="i" class="hop-strip"></div>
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
  display: grid;
  grid-auto-rows: 1fr;
}

/* 1px overlap hides sub-pixel seams between strips */
.hop-strip {
  margin-bottom: -1px;
  background: var(--surface-raised);
  border-inline: 3px solid var(--accent);
  transform: scaleX(0);
  will-change: transform;
}

.hop-line {
  position: absolute;
  inset: 0;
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
