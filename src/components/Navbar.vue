<script setup>
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from "vue";

const props = defineProps({
  /** Current chapter, shown as the working directory in the prompt */
  path: { type: String, default: "home" },
  /** Content sits behind the header even though the window itself has not scrolled */
  solid: { type: Boolean, default: false },
  /** A page change is running: stay opaque, so the swap behind never shows through */
  covering: { type: Boolean, default: false },
});

const emit = defineEmits(["navigate"]);

/* ---------- prompt: backspace the old directory, type the new one ---------- */
const DELETE_MS = 26;
const TYPE_MS = 52;
const dirOf = (path) => (path === "home" ? "" : `/${path}`);
const typedDir = ref(dirOf(props.path));
const isTyping = ref(false);
let typeTimer = null;

function typeStep() {
  // Read the target every step, so scrolling past several chapters just retargets
  const target = dirOf(props.path);
  const now = typedDir.value;
  if (now === target) {
    isTyping.value = false;
    return;
  }
  const deleting = !target.startsWith(now);
  typedDir.value = deleting ? now.slice(0, -1) : target.slice(0, now.length + 1);
  typeTimer = setTimeout(typeStep, deleting ? DELETE_MS : TYPE_MS + Math.random() * 30);
}

watch(() => props.path, () => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    typedDir.value = dirOf(props.path);
    return;
  }
  if (isTyping.value) return;
  isTyping.value = true;
  typeStep();
});

const isDark = ref(true);
const hasScrolled = ref(false);

function syncTheme() {
  const root = document.documentElement;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark.value ? "#111729" : "#f2f2ee");
  if (isDark.value) {
    root.classList.add("dark");
    root.style.colorScheme = "dark";
    try { localStorage.setItem("theme", "dark"); } catch {}
  } else {
    root.classList.remove("dark");
    root.style.colorScheme = "light";
    try { localStorage.setItem("theme", "light"); } catch {}
  }
}

async function toggleTheme(event) {
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nextDark = !isDark.value;

  // Instant switch for reduced motion
  if (reduced) {
    isDark.value = nextDark;
    syncTheme();
    return;
  }

  // A "/" sweeps the new theme across the screen (gold band = the gap between both snapshots)
  if (typeof document.startViewTransition === "function") {
    const transition = document.startViewTransition(async () => {
      // Colours must already be final in the new snapshot, not fading underneath the sweep
      root.classList.add("theme-swapping");
      isDark.value = nextDark;
      syncTheme();
      getComputedStyle(document.body).backgroundColor;
      root.classList.remove("theme-swapping");
      await nextTick();
    });

    try {
      await transition.ready;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const lean = h * 0.32;
      const band = Math.min(56, w * 0.06);
      // Light comes out of the toggle on the right; dark rolls back in from the left
      const [from, to] = nextDark ? [-lean - 2, w + 2] : [w + 2, -lean - 2];

      const leftOf = (x) => `polygon(-1px 0, ${x + lean}px 0, ${x}px ${h}px, -1px ${h}px)`;
      const rightOf = (x) => `polygon(${x + lean}px 0, ${w + lean + 99}px 0, ${w + lean + 99}px ${h}px, ${x}px ${h}px)`;
      const stops = [
        [from, 0],
        [(from + to) / 2, band],
        [to, 0],
      ];
      const sweep = (shape, side, layer) =>
        root.animate(
          { clipPath: stops.map(([x, gap]) => shape(x + (side * gap) / 2)) },
          { duration: 680, easing: "cubic-bezier(0.65, 0, 0.2, 1)", fill: "both", pseudoElement: `::view-transition-${layer}(root)` },
        );

      const sweeps = [
        sweep(nextDark ? leftOf : rightOf, nextDark ? -1 : 1, "new"),
        sweep(nextDark ? rightOf : leftOf, nextDark ? 1 : -1, "old"),
      ];
      await transition.finished;
      sweeps.forEach((s) => s.cancel());
    } catch {
      // If animation fails, theme swap already succeeded cleanly
    }
    return;
  }

  // Fallback smooth CSS color fade transition
  root.classList.add("theme-transitioning");
  isDark.value = nextDark;
  syncTheme();
  window.setTimeout(() => {
    root.classList.remove("theme-transitioning");
  }, 480);
}

function onScroll() {
  hasScrolled.value = window.scrollY > 18;
}

onMounted(() => {
  isDark.value = document.documentElement.classList.contains("dark");
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
});

onBeforeUnmount(() => {
  clearTimeout(typeTimer);
  window.removeEventListener("scroll", onScroll);
});
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-50 border-b"
    :class="covering ? 'bg-surface border-rule' : ['transition-colors duration-300', hasScrolled || solid ? 'bg-surface/92 backdrop-blur-md border-rule' : 'bg-transparent border-transparent']"
  >
    <nav
      aria-label="Brand"
      class="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12"
    >
      <!-- Shell prompt: the name is user@host, the working directory follows the chapter -->
      <a
        href="#top"
        @click.prevent="emit('navigate', 'top')"
        class="font-mono inline-flex min-h-11 items-center text-[13px] sm:text-[14px] font-medium text-ink select-none"
        aria-label="Steven Jonathan, back to home"
      >
        <span>steven<span class="text-accent">@</span>jonathan</span>
        <span class="text-ink-3">:~{{ typedDir }}$</span>
        <!-- Like a real terminal, the cursor holds steady while keys are coming in -->
        <span aria-hidden="true" :class="{ 'blink-cursor': !isTyping }" class="ml-2 h-[1.15em] w-[0.55em] bg-accent"></span>
      </a>

      <!-- Theme toggle: the sun folds its rays in and turns into a moon -->
      <button
        type="button"
        data-quiet
        @click="toggleTheme"
        :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
        class="theme-toggle -mr-2.5 flex size-11 items-center justify-center text-ink-2 transition-colors hover:text-ink cursor-pointer"
      >
        <svg viewBox="0 0 24 24" class="size-[21px]" :class="{ 'is-moon': !isDark }" aria-hidden="true">
          <mask id="theme-bite">
            <rect width="24" height="24" fill="#fff" />
            <circle class="bite" cx="17" cy="7.5" r="7" fill="#000" />
          </mask>
          <g mask="url(#theme-bite)">
            <circle class="core" cx="12" cy="12" r="8.5" fill="currentColor" />
          </g>
          <g class="rays" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <line v-for="i in 8" :key="i" x1="12" y1="2" x2="12" y2="4" :transform="`rotate(${i * 45} 12 12)`" />
          </g>
        </svg>
      </button>
    </nav>
  </header>
</template>

<style scoped>
.core,
.bite,
.rays {
  transform-origin: 12px 12px;
  transition: transform 0.55s cubic-bezier(0.34, 1.4, 0.5, 1), opacity 0.3s ease;
}

.core {
  transform: scale(0.52);
}

.bite {
  transform: translate(14px, -10px);
}

.is-moon .core,
.is-moon .bite {
  transform: none;
}

.is-moon .rays {
  opacity: 0;
  transform: rotate(-70deg) scale(0.4);
}

.theme-toggle:active svg {
  scale: 0.85;
}

.theme-toggle svg {
  transition: scale 0.25s ease, rotate 0.3s ease;
}

@media (hover: hover) {
  .theme-toggle:hover svg:not(.is-moon) .rays {
    transform: rotate(45deg);
  }

  .theme-toggle:hover .is-moon {
    rotate: -12deg;
  }
}

@media (prefers-reduced-motion: reduce) {
  .theme-toggle svg,
  .core,
  .bite,
  .rays {
    transition: none;
  }
}
</style>
