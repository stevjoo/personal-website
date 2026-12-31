<script setup>
import { onBeforeUnmount, onMounted, ref, useId } from "vue";

/**
 * Mobile role list: nodes on one link, one role open at a time.
 * Native <details> keeps every bullet in the HTML for crawlers and works without JS,
 * where the shared `name` closes the previous one. With JS the name goes away: the
 * browser would close that row instantly, and it should fold up while the next unfolds.
 */
defineProps({
  /** [{ role, org, period, tag?, bullets }] newest first */
  items: { type: Array, required: true },
});

const DURATION = 440;
const HEADER = 64;
const group = useId();
const hasJs = ref(false);
onMounted(() => (hasJs.value = true));

const isOpen = (details) => details.open && !details.classList.contains("closing");

/**
 * Animates in pixels, so it also runs where CSS can't transition to `height: auto`.
 * Returns the height the panel is heading for and the animation (none with reduced motion).
 */
function setOpen(details, open) {
  const panel = details.querySelector(".panel");
  const from = details.open ? panel.offsetHeight : 0;
  details.classList.toggle("closing", !open);
  details.open = true;
  for (const running of panel.getAnimations()) running.cancel();

  const settle = () => {
    details.open = open;
    details.classList.remove("closing");
  };
  const to = open ? panel.offsetHeight : 0;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    settle();
    return { to };
  }

  const fold = panel.animate(
    { height: [`${from}px`, `${to}px`] },
    { duration: DURATION, easing: "cubic-bezier(0.5, 0, 0.2, 1)", fill: "forwards" },
  );
  fold.onfinish = () => {
    settle();
    fold.cancel();
  };
  return { to, fold };
}

let releaseScroll = () => {};

/**
 * Scrolls in step with the fold. The moment the visitor scrolls, the fold jumps to its end and
 * this lets go, so nothing shifts under the finger or pulls against it.
 */
function scrollAlong(scroller, to, fold) {
  releaseScroll();
  const go = (top) => scroller.scrollTo({ top, behavior: "instant" });
  const from = scroller.scrollTop;
  if (!fold) return go(to);

  let active = true;
  const input = new AbortController();
  releaseScroll = () => {
    active = false;
    input.abort();
  };
  const yieldToVisitor = () => {
    for (const panel of scroller.querySelectorAll(".role .panel")) {
      for (const running of panel.getAnimations()) running.finish();
    }
    go(to);
    releaseScroll();
  };
  for (const type of ["touchmove", "wheel"]) {
    window.addEventListener(type, yieldToVisitor, { passive: true, capture: true, signal: input.signal });
  }
  const step = () => {
    if (!active) return;
    const progress = fold.effect.getComputedTiming().progress ?? 1; // null once it has finished
    go(from + (to - from) * progress);
    if (progress < 1) requestAnimationFrame(step);
    else releaseScroll();
  };
  requestAnimationFrame(step);
}

onBeforeUnmount(() => releaseScroll());

function onTap(event) {
  event.preventDefault();
  const row = event.currentTarget;
  const details = row.parentElement;
  const opening = !isOpen(details);
  const scroller = row.closest(".pager .page") ?? document.scrollingElement;
  const viewHeight = scroller.clientHeight;
  const top = details.getBoundingClientRect().top;
  const ownHeight = details.open ? details.querySelector(".panel").offsetHeight : 0;
  let contentHeight = scroller.scrollHeight - ownHeight;
  let vanishingAbove = 0;

  for (const other of details.closest("ol").querySelectorAll("details[open]")) {
    if (other === details) continue;
    const height = other.querySelector(".panel").offsetHeight;
    contentHeight -= height;
    if (other.compareDocumentPosition(details) & Node.DOCUMENT_POSITION_FOLLOWING) vanishingAbove += height;
    if (isOpen(other)) setOpen(other, false);
  }
  const { to: panelHeight, fold } = setOpen(details, opening);
  contentHeight += panelHeight;

  // Where the row should end up: right where it was tapped, unless its text would not fit below;
  // then just high enough to show all of it, and never under the header
  const blockHeight = row.offsetHeight + panelHeight;
  const restingTop = Math.max(Math.min(top, viewHeight - 12 - blockHeight), HEADER + 8);
  const target = scroller.scrollTop + top - vanishingAbove - restingTop;
  scrollAlong(scroller, Math.min(Math.max(target, 0), Math.max(contentHeight - viewHeight, 0)), fold);
}
</script>

<template>
  <ol class="relative">
    <li v-for="(item, idx) in items" :key="item.org + item.role" class="m-reveal relative pl-7">
      <!-- Link line runs node to node and stops at the last one -->
      <span
        v-if="idx < items.length - 1"
        aria-hidden="true"
        class="absolute left-[4px] top-[2.1rem] -bottom-[1.6rem] w-px bg-rule"
      ></span>
      <!-- Goes live while the role is open: the link lights up to the next node and one packet runs down it -->
      <span
        aria-hidden="true"
        class="rail absolute left-[4px] top-[2.1rem] w-px"
        :class="idx < items.length - 1 ? '-bottom-[1.6rem]' : 'bottom-5'"
      >
        <span class="rail-packet"></span>
      </span>
      <!-- Filled only while its role is open; "Present" in the period marks current roles -->
      <span aria-hidden="true" class="node absolute left-0 top-[1.6rem] size-[9px] border border-ink-3 bg-surface"></span>

      <details class="role" :name="hasJs ? undefined : group" :open="idx === 0">
        <summary @click="onTap" class="sticky top-16 z-[1] flex cursor-pointer items-start justify-between gap-4 bg-surface py-4">
          <span class="min-w-0">
            <span class="block font-mono text-[10.5px] text-ink-3 tnum">
              {{ item.period }}<span v-if="item.tag" class="text-accent"> · {{ item.tag }}</span>
            </span>
            <span role="heading" aria-level="3" class="mt-1 block font-wide text-[17px] font-bold leading-tight tracking-[-0.02em] text-ink">
              {{ item.role }}
            </span>
            <span class="mt-0.5 block text-[14px] text-ink-2">{{ item.org }}</span>
          </span>
          <span aria-hidden="true" class="role-toggle mt-4 shrink-0"></span>
        </summary>
        <div class="panel overflow-clip">
          <ul class="space-y-2.5 pb-5 text-[14px] leading-[1.6] text-ink-2">
            <li v-for="(bullet, bIdx) in item.bullets" :key="bIdx" class="bullet flex gap-2.5" :style="{ '--i': bIdx, '--r': item.bullets.length - 1 - bIdx }">
              <span aria-hidden="true" class="bullet-dash mt-[0.7em] h-px w-2.5 shrink-0 bg-accent"></span>
              <span>{{ bullet }}</span>
            </li>
          </ul>
        </div>
      </details>
    </li>
  </ol>
</template>

<style scoped>
/* With one role open, the others step back */
ol:has(.role[open]:not(.closing)) .role:is(:not([open]), .closing) summary {
  opacity: 0.7;
}

.role summary {
  transition: opacity 0.3s ease;
}

/* Closing: lines leave one by one from the bottom, just ahead of the folding edge */
.bullet {
  opacity: 0;
  transform: translateX(-10px);
  transition: opacity 0.22s ease, transform 0.26s ease-in;
  transition-delay: calc(var(--r) * 45ms);
}

.bullet-dash {
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.2s ease;
  transition-delay: calc(var(--r) * 45ms);
}

/* Opening: each line follows the packet down; its dash draws first, then the text */
.role[open]:not(.closing) .bullet {
  opacity: 1;
  transform: none;
  transition: opacity 0.38s ease, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: calc(110ms + var(--i) * 65ms);

  @starting-style {
    opacity: 0;
    transform: translateX(-10px);
  }
}

.role[open]:not(.closing) .bullet-dash {
  transform: none;
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: calc(170ms + var(--i) * 65ms);

  @starting-style {
    transform: scaleX(0);
  }
}

.rail {
  background: var(--accent);
  clip-path: inset(0 -4px 100%);
  transition: clip-path 0.46s cubic-bezier(0.5, 0, 0.2, 1);
}

li:has(> .role[open]:not(.closing)) > .rail {
  clip-path: inset(0 -4px 0);
  transition: clip-path 0.62s cubic-bezier(0.22, 1, 0.36, 1) 0.06s;
}

.rail-packet {
  position: absolute;
  left: -2px;
  width: 5px;
  height: 14px;
  background: var(--accent);
  opacity: 0;
}

li:has(> .role[open]:not(.closing)) > .rail > .rail-packet {
  animation: packet 0.8s cubic-bezier(0.45, 0, 0.35, 1) 0.1s;
}

@keyframes packet {
  0% { top: 0; opacity: 1; }
  80% { opacity: 1; }
  100% { top: 100%; opacity: 0; }
}

.node {
  transition: background-color 0.25s ease, border-color 0.25s ease;
}

li:has(> .role[open]:not(.closing)) > .node {
  background: var(--accent);
  border-color: var(--accent);
  animation: node-up 0.55s ease-out;
}

@keyframes node-up {
  0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 60%, transparent); }
  100% { box-shadow: 0 0 0 11px transparent; }
}

/* Press feedback; the tap itself opens the row only on release */
.role summary:active .role-toggle {
  scale: 0.7;
}

.role summary {
  list-style: none;
  -webkit-tap-highlight-color: transparent;
}

.role summary::-webkit-details-marker {
  display: none;
}

/* Plus that folds into a minus */
.role-toggle {
  position: relative;
  width: 13px;
  height: 13px;
}

.role-toggle::before,
.role-toggle::after {
  content: "";
  position: absolute;
  inset: 6px 0 auto;
  height: 1.5px;
  background: var(--ink-3);
  transition: transform 0.44s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.3s ease;
}

.role-toggle::after {
  transform: rotate(90deg);
}

/* Half a turn on the way to a minus */
.role[open]:not(.closing) .role-toggle::before,
.role[open]:not(.closing) .role-toggle::after {
  background: var(--accent);
  transform: rotate(180deg);
}

@media (prefers-reduced-motion: reduce) {
  .role *,
  .rail,
  .rail-packet,
  .node {
    animation: none !important;
    transition: none !important;
  }
}
</style>
