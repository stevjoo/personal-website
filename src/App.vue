<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import Navbar from "./components/Navbar.vue";
import Hero from "./components/Hero.vue";
import About from "./components/About.vue";
import Work from "./components/Work.vue";
import Projects from "./components/Projects.vue";
import Skills from "./components/Skills.vue";
import Contact from "./components/Contact.vue";
import { profile } from "./data/profile.js";

/**
 * Scroll-driven chapter progression timeline (desktop >= 1024px, motion enabled).
 * Total scrollable distance = TOTAL_UNITS * 100vh.
 * Each chapter rests cleanly in one full viewport while scroll smoothly transitions pages.
 */
const CHAPTERS = [
  { id: "top",      label: "Cover",      num: "00", start: 0.0, end: 1.0, rest: 0.0 },
  { id: "about",    label: "About",      num: "01", start: 1.0, end: 2.0, rest: 1.5 },
  { id: "work",     label: "Work",       num: "02", start: 2.0, end: 3.0, rest: 2.5 },
  { id: "orgs",     label: "Orgs",       num: "03", start: 3.0, end: 4.0, rest: 3.5 },
  { id: "projects", label: "Projects",   num: "04", start: 4.0, end: 8.2, rest: 4.45 },
  { id: "skills",   label: "Toolkit",    num: "05", start: 8.2, end: 9.2, rest: 8.7 },
  { id: "contact",  label: "Contact",    num: "06", start: 9.2, end: 10.2, rest: 10.2 },
];

const TOTAL_UNITS = 10.2;
const FADE = 0.28; // Transition half-window in scroll units for crisp cinematic curtain wipes
const PROJECT_COUNT = profile.projects.length;
const PROJECT_START = 4.35;
const PROJECT_END = 7.85;

const isDeckMode = ref(false);
const targetUnit = ref(0);
const currentUnit = ref(0);
const mobileActiveId = ref("top");
const mobileProgress = ref(0);

let rafId = null;
let mediaDesktop = null;
let mediaMotion = null;

function clamp(v, min = 0, max = 1) {
  return Math.min(max, Math.max(min, v));
}

function easeOutQuint(t) {
  return 1 - Math.pow(1 - t, 5);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const overallProgress = computed(() =>
  isDeckMode.value
    ? clamp(currentUnit.value / TOTAL_UNITS)
    : mobileProgress.value
);

const activeChapterId = computed(() => {
  if (!isDeckMode.value) return mobileActiveId.value;
  const u = currentUnit.value;
  for (let i = CHAPTERS.length - 1; i >= 0; i--) {
    if (u >= CHAPTERS[i].start - 0.12) return CHAPTERS[i].id;
  }
  return CHAPTERS[0].id;
});

const activeChapterMeta = computed(() =>
  CHAPTERS.find((c) => c.id === activeChapterId.value) || CHAPTERS[0]
);

const projectChapterProgress = computed(() => {
  const u = currentUnit.value;
  return clamp((u - PROJECT_START) / (PROJECT_END - PROJECT_START));
});

const activeProjectIndex = computed(() =>
  Math.min(
    PROJECT_COUNT - 1,
    Math.max(0, Math.round(projectChapterProgress.value * (PROJECT_COUNT - 1)))
  )
);

/**
 * Cinematic editorial sheet transition:
 * - Incoming chapter wipes open via clip-path curtain + upward settle
 * - Outgoing chapter recedes with subtle scale-down, fade, and soft depth blur
 */
function getChapterStyle(idx) {
  const ch = CHAPTERS[idx];
  const u = currentUnit.value;
  const isFirst = idx === 0;
  const isLast = idx === CHAPTERS.length - 1;

  const enter = isFirst ? 1 : clamp((u - (ch.start - FADE)) / (FADE * 2));
  const exit = isLast ? 0 : clamp((u - (ch.end - FADE)) / (FADE * 2));

  if (enter <= 0.001 || exit >= 0.999) {
    return {
      opacity: 0,
      visibility: "hidden",
      pointerEvents: "none",
      clipPath: "inset(0% 0% 0% 0%)",
      transform: "translate3d(0, 0, 0)",
      filter: "none",
      zIndex: idx,
    };
  }

  const eIn = isFirst ? 1 : easeOutQuint(enter);
  const eOut = isLast ? 0 : easeInOutCubic(exit);

  // Incoming curtain wipe from bottom edge (100% hidden -> 0% clipped)
  const topClip = isFirst ? 0 : (1 - eIn) * 14;
  const bottomClip = 0;

  // Outgoing recedes backward softly, incoming lifts cleanly into focus
  const translateY = (1 - eIn) * 52 - eOut * 44;
  const scale = 0.985 + 0.015 * eIn - 0.04 * eOut;
  const opacity = (isFirst ? 1 : Math.min(1, eIn * 1.15)) * (1 - Math.pow(eOut, 1.35));
  const blurPx = eOut * 3.5;
  const isInteractive = opacity > 0.55 && eIn > 0.65 && eOut < 0.35;

  return {
    opacity: opacity.toFixed(4),
    visibility: "visible",
    pointerEvents: isInteractive ? "auto" : "none",
    clipPath: `inset(${topClip.toFixed(2)}% 0% ${bottomClip}% 0%)`,
    transform: `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
    filter: blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : "none",
    zIndex: idx * 2 + (eIn > 0.01 && eOut < 0.5 ? 20 : 1),
  };
}

/**
 * Subtle yellow hairline edge sweep during chapter wipe transitions
 */
function getCurtainEdgeStyle() {
  const u = currentUnit.value;
  for (let i = 1; i < CHAPTERS.length; i++) {
    const boundary = CHAPTERS[i].start;
    const p = (u - (boundary - FADE)) / (FADE * 2);
    if (p > 0.02 && p < 0.98) {
      const e = easeOutQuint(p);
      const yPercent = (1 - e) * 100;
      const alpha = Math.sin(p * Math.PI);
      return {
        opacity: (alpha * 0.95).toFixed(3),
        transform: `translate3d(0, ${yPercent.toFixed(2)}vh, 0)`,
      };
    }
  }
  return { opacity: 0, transform: "translate3d(0, 100vh, 0)" };
}

function getMaxScroll() {
  return Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
}

function tick() {
  const diff = targetUnit.value - currentUnit.value;
  if (Math.abs(diff) > 0.0006) {
    currentUnit.value += diff * 0.13;
    rafId = requestAnimationFrame(tick);
  } else {
    currentUnit.value = targetUnit.value;
    rafId = null;
  }
}

function onScroll() {
  const maxScroll = getMaxScroll();
  const ratio = clamp(window.scrollY / maxScroll);

  if (isDeckMode.value) {
    targetUnit.value = ratio * TOTAL_UNITS;
    if (!rafId) rafId = requestAnimationFrame(tick);
  } else {
    mobileProgress.value = ratio;
    const probe = window.scrollY + window.innerHeight * 0.35;
    let current = "top";
    for (const ch of CHAPTERS) {
      const el = document.getElementById(ch.id);
      if (el && el.offsetTop <= probe) {
        current = ch.id;
      }
    }
    mobileActiveId.value = current;
  }
}

function updateDeckMode() {
  const desktop = mediaDesktop?.matches ?? false;
  const reduced = mediaMotion?.matches ?? false;
  const nextMode = desktop && !reduced;
  isDeckMode.value = nextMode;

  if (nextMode) {
    const maxScroll = getMaxScroll();
    const ratio = clamp(window.scrollY / maxScroll);
    targetUnit.value = ratio * TOTAL_UNITS;
    currentUnit.value = targetUnit.value;
  } else {
    onScroll();
  }
}

function scrollToUnit(unit) {
  const ratio = clamp(unit / TOTAL_UNITS);
  const top = ratio * getMaxScroll();
  window.scrollTo({ top, behavior: "smooth" });
}

function handleNavigate(id) {
  if (isDeckMode.value) {
    const ch = CHAPTERS.find((c) => c.id === id);
    if (!ch) return;
    scrollToUnit(ch.rest);
  } else {
    const el = document.getElementById(id);
    if (!el) return;
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }
}

function handleSelectProject(idx) {
  if (!isDeckMode.value) return;
  const u = PROJECT_START + (idx / Math.max(1, PROJECT_COUNT - 1)) * (PROJECT_END - PROJECT_START);
  scrollToUnit(u);
}

function runIntroSequence() {
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const boot = document.getElementById("intro-boot");

  if (reduced || !boot) {
    root.classList.remove("intro-pending", "intro-exiting");
    root.classList.add("intro-ready");
    if (boot) boot.remove();
    return;
  }

  // Block wheel/touch/keyboard scrolling while intro curtain is active
  const blockScroll = (e) => {
    e.preventDefault();
  };
  const blockKeys = (e) => {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Space", "Home", "End"].includes(e.code)) {
      e.preventDefault();
    }
  };
  window.addEventListener("wheel", blockScroll, { passive: false });
  window.addEventListener("touchmove", blockScroll, { passive: false });
  window.addEventListener("keydown", blockKeys, { passive: false });

  const releaseScrollLock = () => {
    window.removeEventListener("wheel", blockScroll);
    window.removeEventListener("touchmove", blockScroll);
    window.removeEventListener("keydown", blockKeys);
  };

  const bar = document.getElementById("intro-boot-bar");
  const pct = document.getElementById("intro-boot-pct");

  // Smoothly sweep loading indicator 00 -> 100 over ~520ms
  const duration = 520;
  const start = performance.now();
  let done = false;

  const fontsPromise = document.fonts?.ready
    ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 650))])
    : Promise.resolve();

  function step(now) {
    const t = clamp((now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    if (bar) bar.style.transform = `scaleX(${eased.toFixed(4)})`;
    if (pct) pct.textContent = String(Math.round(eased * 100)).padStart(2, "0");

    if (t < 1) {
      requestAnimationFrame(step);
    } else if (!done) {
      done = true;
      fontsPromise.then(() => {
        // Trigger curtain upward wipe
        root.classList.add("intro-exiting");
        // Reveal Hero & Navbar with stagger right as curtain clears
        setTimeout(() => {
          root.classList.remove("intro-pending");
          root.classList.add("intro-ready");
        }, 140);
        // Release scroll lock & clean up overlay node once wipe completes
        setTimeout(() => {
          root.classList.remove("intro-exiting");
          releaseScrollLock();
          boot.remove();
        }, 880);
      });
    }
  }

  requestAnimationFrame(step);
}

onMounted(() => {
  mediaDesktop = window.matchMedia("(min-width: 1024px)");
  mediaMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  updateDeckMode();

  // Wait one frame for layout height calculation
  requestAnimationFrame(() => {
    onScroll();
  });

  runIntroSequence();

  mediaDesktop.addEventListener("change", updateDeckMode);
  mediaMotion.addEventListener("change", updateDeckMode);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
});

onBeforeUnmount(() => {
  if (rafId) cancelAnimationFrame(rafId);
  mediaDesktop?.removeEventListener("change", updateDeckMode);
  mediaMotion?.removeEventListener("change", updateDeckMode);
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", onScroll);
});
</script>

<template>
  <div class="min-h-screen bg-surface text-ink">
    <!-- Minimal top brand bar (name + theme toggle only) -->
    <Navbar @navigate="handleNavigate" />

    <!-- DESKTOP: Scroll-driven pinned page-progression stage with IN-FLOW bottom dock (zero overlap!) -->
    <main v-if="isDeckMode" class="relative">
      <div
        class="relative w-full"
        :style="{ height: `${(TOTAL_UNITS + 1) * 100}vh` }"
      >
        <div class="sticky top-0 flex h-[100dvh] w-full flex-col overflow-hidden bg-surface">
          <!-- Slide viewport area: strictly occupies all space ABOVE the bottom progress bar -->
          <div class="relative flex-1 min-h-0 w-full overflow-hidden">
            <!-- Subtle sweeping yellow hairline edge synced with page curtain wipes -->
            <div
              aria-hidden="true"
              class="pointer-events-none absolute inset-x-0 top-0 z-50 h-[1.5px] bg-accent shadow-[0_0_16px_color-mix(in_srgb,var(--accent)_55%,transparent)] will-change-transform"
              :style="getCurtainEdgeStyle()"
            ></div>

            <!-- Slide 00: Cover / Hero -->
            <div
              class="absolute inset-0 overflow-y-auto will-change-transform origin-center"
              :style="getChapterStyle(0)"
            >
              <Hero @navigate="handleNavigate" />
            </div>

            <!-- Slide 01: About -->
            <div
              class="absolute inset-0 overflow-y-auto will-change-transform origin-center"
              :style="getChapterStyle(1)"
            >
              <About />
            </div>

            <!-- Slide 02: Work Experience -->
            <div
              class="absolute inset-0 overflow-y-auto will-change-transform origin-center"
              :style="getChapterStyle(2)"
            >
              <Work mode="work" />
            </div>

            <!-- Slide 03: Organizations & Events (2-col with vertical right hairline) -->
            <div
              class="absolute inset-0 overflow-y-auto will-change-transform origin-center"
              :style="getChapterStyle(3)"
            >
              <Work mode="orgs" />
            </div>

            <!-- Slide 04: Projects Deck (01 -> 07 driven by scroll!) -->
            <div
              class="absolute inset-0 overflow-y-auto will-change-transform origin-center"
              :style="getChapterStyle(4)"
            >
              <Projects
                :deck-mode="true"
                :active-index="activeProjectIndex"
                :chapter-progress="projectChapterProgress"
                @select-project="handleSelectProject"
              />
            </div>

            <!-- Slide 05: Toolkit -->
            <div
              class="absolute inset-0 overflow-y-auto will-change-transform origin-center"
              :style="getChapterStyle(5)"
            >
              <Skills />
            </div>

            <!-- Slide 06: Contact & Footer -->
            <div
              class="absolute inset-0 overflow-y-auto will-change-transform origin-center"
              :style="getChapterStyle(6)"
            >
              <Contact @navigate="handleNavigate" />
            </div>
          </div>

          <!-- In-flow bottom navigation & progress dock — can never overlap slide content -->
          <aside
            aria-label="Reading progress and chapters"
            data-intro="dock"
            style="--intro-delay: 440ms"
            class="shrink-0 relative z-50 border-t border-rule bg-surface"
          >
            <div class="mx-auto flex h-10 w-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
              <nav aria-label="Chapters" class="flex items-center gap-5 overflow-x-auto">
                <button
                  v-for="ch in CHAPTERS"
                  :key="ch.id"
                  type="button"
                  @click="handleNavigate(ch.id)"
                  class="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap"
                  :class="activeChapterId === ch.id ? 'text-accent font-semibold' : 'text-ink-3 hover:text-ink'"
                >
                  <span class="tnum">{{ ch.num }}</span>
                  <span>{{ ch.label }}</span>
                </button>
              </nav>

              <div class="flex items-center gap-3 font-mono text-[10.5px] tracking-[0.06em] text-ink-3 tnum shrink-0">
                <span>{{ Math.round(overallProgress * 100) }}%</span>
                <span aria-hidden="true" class="text-rule">/</span>
                <span>
                  <span class="text-ink font-medium">{{ activeChapterMeta.num }}</span> — 06
                </span>
              </div>
            </div>

            <div aria-hidden="true" class="h-[2px] w-full bg-rule/50">
              <div
                class="h-full bg-accent origin-left will-change-transform"
                :style="{ transform: `scaleX(${Math.min(1, Math.max(0, overallProgress))})` }"
              ></div>
            </div>
          </aside>
        </div>
      </div>
    </main>

    <!-- MOBILE / REDUCED-MOTION: Clean vertical editorial flow with bottom clearance -->
    <template v-else>
      <main class="pb-16">
        <Hero @navigate="handleNavigate" />
        <About />
        <Work mode="all" />
        <Projects :deck-mode="false" />
        <Skills />
        <Contact @navigate="handleNavigate" />
      </main>

      <!-- Fixed compact bottom progress bar on mobile -->
      <aside
        aria-label="Reading progress"
        data-intro="dock"
        style="--intro-delay: 440ms"
        class="fixed inset-x-0 bottom-0 z-50 border-t border-rule bg-surface/95 backdrop-blur-md"
      >
        <div class="mx-auto flex h-10 w-full items-center justify-between gap-4 px-5 sm:px-8">
          <span class="font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-2">
            <span class="text-accent tnum">{{ activeChapterMeta.num }}</span> · {{ activeChapterMeta.label }}
          </span>
          <div class="flex items-center gap-3 font-mono text-[10.5px] tracking-[0.06em] text-ink-3 tnum shrink-0">
            <span>{{ Math.round(overallProgress * 100) }}%</span>
            <span aria-hidden="true" class="text-rule">/</span>
            <span>
              <span class="text-ink font-medium">{{ activeChapterMeta.num }}</span> — 06
            </span>
          </div>
        </div>
        <div aria-hidden="true" class="h-[2px] w-full bg-rule/50">
          <div
            class="h-full bg-accent origin-left will-change-transform"
            :style="{ transform: `scaleX(${Math.min(1, Math.max(0, overallProgress))})` }"
          ></div>
        </div>
      </aside>
    </template>
  </div>
</template>
