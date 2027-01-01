<script setup>
import { ref, computed, nextTick, watch, onMounted, onBeforeUnmount } from "vue";
import Navbar from "./components/Navbar.vue";
import Hero from "./components/Hero.vue";
import About from "./components/About.vue";
import Work from "./components/Work.vue";
import Projects from "./components/Projects.vue";
import Skills from "./components/Skills.vue";
import Contact from "./components/Contact.vue";
import PageTransition from "./components/PageTransition.vue";
import { startInteractions } from "./interactions.js";
import { createPullNext } from "./pullNext.js";
import { profile } from "./data/profile.js";

/**
 * Scroll-driven chapter progression timeline (desktop >= 1024px, motion enabled).
 * Total scrollable distance = TOTAL_UNITS * 100vh.
 * Each chapter rests cleanly in one full viewport while scroll smoothly transitions pages.
 */
const CHAPTERS = [
  { id: "top",      label: "Home",       num: "00", start: 0.0, end: 1.0, rest: 0.0 },
  { id: "about",    label: "About",      num: "01", start: 1.0, end: 2.0, rest: 1.5 },
  { id: "work",     label: "Work",       num: "02", start: 2.0, end: 3.0, rest: 2.5 },
  { id: "orgs",     label: "Orgs",       num: "03", start: 3.0, end: 4.0, rest: 3.5 },
  { id: "projects", label: "Projects",   num: "04", start: 4.0, end: 8.2, rest: 4.45 },
  { id: "skills",   label: "Toolkit",    num: "05", start: 8.2, end: 9.2, rest: 8.7 },
  { id: "contact",  label: "Contact",    num: "06", start: 9.2, end: 9.5, rest: 9.5 },
];

const TOTAL_UNITS = 9.5; // the scroll ends as soon as the last chapter has settled in
const FADE = 0.28; // Transition half-window in scroll units for crisp cinematic curtain wipes
const PROJECT_COUNT = profile.projects.length;
const PROJECT_START = 4.35;
const PROJECT_END = 7.85;

const isDeckMode = ref(false);
// Phones and tablets: every chapter is its own page, swiped sideways like an app.
// Without JS or with reduced motion the same markup stays one vertical document.
const isPager = ref(false);
const pager = ref(null);
const pageScrolled = ref(false);
const targetUnit = ref(0);
const currentUnit = ref(0);
const mobileActiveId = ref("top");
const mobilePosition = ref(0);
const tabBar = ref(null);
const transition = ref(null);

let rafId = null;
let mediaDesktop = null;
let mediaMotion = null;
let mobileObserver = null;

function clamp(v, min = 0, max = 1) {
  return Math.min(max, Math.max(min, v));
}

function easeOutQuint(t) {
  return 1 - Math.pow(1 - t, 5);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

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

/**
 * Progress bar: an equal stretch per chapter, one line on phones and a piece per tab on desktop.
 * Position 2.4 is 40% into the third. A stretch is empty on landing and fills by reading on;
 * the last one has nothing after it, so arriving there completes the bar.
 */
const deckPosition = computed(() => {
  const u = currentUnit.value;
  const i = Math.max(0, CHAPTERS.findLastIndex((c) => u >= c.start));
  const { start, rest, end } = CHAPTERS[i];
  const from = rest < end ? rest : start;
  return i + clamp((u - from) / (end - from));
});
const livePosition = computed(() => (isDeckMode.value ? deckPosition.value : mobilePosition.value));
const slidingPosition = ref(null);
const barPosition = computed(() => slidingPosition.value ?? livePosition.value);
const chapterFill = (i) => clamp(barPosition.value - i).toFixed(4);
const barStyle = computed(() => ({ transform: `scaleX(${(barPosition.value / CHAPTERS.length).toFixed(4)})` }));

/** After a jump the bar slides to its new place, passing everything in between. */
const SLIDE_MS = 520;
let slide = null;

function slideBar(from) {
  const to = livePosition.value;
  if (slide?.to === to) return; // already on its way there
  cancelAnimationFrame(slide?.frame);
  const start = performance.now();
  const step = (now) => {
    const t = clamp((now - start) / SLIDE_MS);
    if (t === 1) {
      slide = slidingPosition.value = null;
      return;
    }
    slidingPosition.value = from + (livePosition.value - from) * easeInOutCubic(t);
    slide.frame = requestAnimationFrame(step);
  };
  slidingPosition.value = from;
  slide = { to, frame: requestAnimationFrame(step) };
}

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

  if (isPager.value) return;
  if (isDeckMode.value) {
    targetUnit.value = ratio * TOTAL_UNITS;
    if (!rafId) rafId = requestAnimationFrame(tick);
  } else {
    const lead = window.innerHeight * 0.35;
    const starts = CHAPTERS.map((ch, i) => (i ? (document.getElementById(ch.id)?.offsetTop ?? Infinity) - lead : 0));
    const i = Math.max(0, starts.findLastIndex((top) => top <= window.scrollY));
    const end = Math.min(starts[i + 1] ?? maxScroll, maxScroll);
    mobileActiveId.value = CHAPTERS[i].id;
    mobilePosition.value = i + clamp((window.scrollY - starts[i]) / Math.max(1, end - starts[i]));
  }
}

function updateDeckMode() {
  const desktop = mediaDesktop?.matches ?? false;
  const reduced = mediaMotion?.matches ?? false;
  const nextMode = desktop && !reduced;
  isDeckMode.value = nextMode;
  isPager.value = !desktop && !reduced;

  if (nextMode) {
    mobileObserver?.disconnect();
    const maxScroll = getMaxScroll();
    const ratio = clamp(window.scrollY / maxScroll);
    targetUnit.value = ratio * TOTAL_UNITS;
    currentUnit.value = targetUnit.value;
  } else {
    onScroll();
    requestAnimationFrame(() => setupMobileReveals());
  }
}

function onModeChange() {
  const ch = activeChapterMeta.value;
  updateDeckMode();
  nextTick(() => jumpTo(ch));
}

function scrollToUnit(unit) {
  const ratio = clamp(unit / TOTAL_UNITS);
  const top = ratio * getMaxScroll();
  window.scrollTo({ top, behavior: "smooth" });
}

const pathOf = (ch) => ch.label.toLowerCase();

const pageAt = (i) => pager.value?.querySelectorAll(":scope > .page")[i];
const activeIndex = () => CHAPTERS.findIndex((c) => c.id === mobileActiveId.value);

/** How far page i has been read, 0 to 1. A last page that fits the screen is read on arrival. */
function readingOf(i) {
  const page = pageAt(i);
  const distance = page.scrollHeight - page.clientHeight - 1;
  if (distance > 1) return clamp(page.scrollTop / distance);
  return i === CHAPTERS.length - 1 ? 1 : 0;
}

function onPagerScroll() {
  const el = pager.value;
  if (!isPager.value || !el) return;
  const x = clamp(el.scrollLeft / el.clientWidth, 0, CHAPTERS.length - 1);
  const i = Math.round(x);
  // Between two pages the bar travels from where the one was read to where the other was
  const left = Math.floor(x);
  const right = Math.ceil(x);
  const from = left + readingOf(left);
  const to = right + readingOf(right);
  mobilePosition.value = from + (to - from) * (x - left);
  mobileActiveId.value = CHAPTERS[i].id;
  pageScrolled.value = i > 0 || pageAt(i).scrollTop > 18;
}

// The next page glides in from the side, as if swiped; only the tabs run a command
function slideTo(i) {
  if (!CHAPTERS[i]) return;
  if (i > activeIndex()) pageAt(i).scrollTop = 0;
  pager.value.scrollTo({ left: i * pager.value.clientWidth, behavior: "smooth" });
}

const pullNext = createPullNext(slideTo);

function onPageScroll() {
  pullNext.scrolled();
  onPagerScroll();
}

function jumpTo(ch) {
  if (isPager.value) {
    const i = CHAPTERS.indexOf(ch);
    pageAt(i).scrollTop = 0;
    pager.value.scrollTo({ left: i * pager.value.clientWidth, behavior: "instant" });
    onPagerScroll();
    return;
  }
  if (isDeckMode.value) {
    window.scrollTo({ top: (ch.rest / TOTAL_UNITS) * getMaxScroll(), behavior: "instant" });
  } else {
    // Stop slightly early: the fixed header is taller than the section padding
    const top = ch.id === "top" ? 0 : (document.getElementById(ch.id)?.offsetTop ?? 0) - 24;
    window.scrollTo({ top, behavior: "instant" });
  }
  onScroll();
  currentUnit.value = targetUnit.value;
}

function handleNavigate(id) {
  const ch = CHAPTERS.find((c) => c.id === id);
  if (!ch) return;

  // Already there: just settle back to the chapter's resting position
  if (id === activeChapterId.value && isDeckMode.value) return scrollToUnit(ch.rest);
  if (id === activeChapterId.value && isPager.value) {
    return pageAt(activeIndex()).scrollTo({ top: 0, behavior: "smooth" });
  }
  if (mediaMotion?.matches || !transition.value) return jumpTo(ch);

  transition.value.run(`show ${pathOf(ch)}`, () => {
    const from = barPosition.value;
    jumpTo(ch);
    slideBar(from);
  });
}

watch(activeChapterId, (id) => {
  const bar = tabBar.value;
  const tab = bar?.querySelector(`[data-tab="${id}"]`);
  if (!tab) return;
  bar.scrollTo({
    left: tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2,
    behavior: mediaMotion?.matches ? "instant" : "smooth",
  });
}, { flush: "post" });

function setupMobileReveals() {
  mobileObserver?.disconnect();
  if (isDeckMode.value) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nodes = document.querySelectorAll(".m-reveal");
  if (reduced || typeof IntersectionObserver === "undefined") {
    nodes.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  mobileObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          mobileObserver?.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.05, rootMargin: "0px 0px -24px 0px" }
  );

  nodes.forEach((el) => {
    mobileObserver.observe(el);
  });
}

function handleSelectProject(idx) {
  if (!isDeckMode.value) return;
  const u = PROJECT_START + (idx / Math.max(1, PROJECT_COUNT - 1)) * (PROJECT_END - PROJECT_START);
  scrollToUnit(u);
}

/**
 * A reload should land where the visitor was. The browser cannot do that here: it restores the
 * deck's scroll while the page is still the much shorter plain document, and the pager's not at all.
 */
const PLACE_KEY = "last-place";

function savePlace() {
  const place = { id: activeChapterId.value };
  if (isDeckMode.value) place.unit = targetUnit.value;
  if (isPager.value) place.top = pageAt(activeIndex()).scrollTop;
  try {
    sessionStorage.setItem(PLACE_KEY, JSON.stringify(place));
  } catch {}
}

/** Returns whether it moved the page. The plain document is left to the browser. */
function restorePlace() {
  if (!isDeckMode.value && !isPager.value) return false;
  history.scrollRestoration = "manual";
  const [visit] = performance.getEntriesByType("navigation");
  if (!visit || visit.type === "navigate") return false;

  let place;
  try {
    place = JSON.parse(sessionStorage.getItem(PLACE_KEY));
  } catch {}
  const ch = CHAPTERS.find((c) => c.id === place?.id);
  if (!ch) return false;

  jumpTo(ch);
  if (isDeckMode.value && place.unit !== undefined) {
    window.scrollTo({ top: (place.unit / TOTAL_UNITS) * getMaxScroll(), behavior: "instant" });
  }
  if (isPager.value && place.top) {
    pageAt(activeIndex()).scrollTop = place.top;
    onPagerScroll();
  }
  return true;
}

let stopInteractions;

onMounted(() => {
  stopInteractions = startInteractions();
  mediaDesktop = window.matchMedia("(min-width: 1024px)");
  mediaMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  updateDeckMode();

  // Once the final (deck or stacked) layout is in the DOM, snap to the current scroll
  // position and tell the boot screen in Layout.astro that the page behind it is complete.
  nextTick(() => {
    requestAnimationFrame(() => {
      const linked = CHAPTERS.find((c) => `#${c.id}` === window.location.hash);
      if (!restorePlace() && linked) jumpTo(linked);
      onScroll();
      currentUnit.value = targetUnit.value;
      setupMobileReveals();
      requestAnimationFrame(() => document.dispatchEvent(new Event("app:ready")));
    });
  });

  mediaDesktop.addEventListener("change", onModeChange);
  mediaMotion.addEventListener("change", onModeChange);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  window.addEventListener("pagehide", savePlace);
  // Phones may drop a background tab without a pagehide
  document.addEventListener("visibilitychange", savePlace);
});

onBeforeUnmount(() => {
  stopInteractions?.();
  pullNext.stop();
  if (rafId) cancelAnimationFrame(rafId);
  cancelAnimationFrame(slide?.frame);
  mobileObserver?.disconnect();
  mediaDesktop?.removeEventListener("change", onModeChange);
  mediaMotion?.removeEventListener("change", onModeChange);
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", onScroll);
  window.removeEventListener("pagehide", savePlace);
  document.removeEventListener("visibilitychange", savePlace);
});
</script>

<template>
  <div class="min-h-screen bg-surface text-ink">
    <!-- Minimal top brand bar (name + theme toggle only) -->
    <Navbar :path="pathOf(activeChapterMeta)" :solid="isPager && pageScrolled" :covering="transition?.active" @navigate="handleNavigate" />
    <PageTransition ref="transition" />

    <!-- DESKTOP: Scroll-driven pinned page-progression stage with IN-FLOW bottom dock (zero overlap!) -->
    <main v-if="isDeckMode" class="relative">
      <div
        class="relative w-full"
        :style="{ height: `${(TOTAL_UNITS + 1) * 100}vh` }"
      >
        <div class="sticky top-0 flex h-[100dvh] w-full flex-col overflow-hidden bg-surface">
          <!-- Slide viewport area: strictly occupies all space ABOVE the bottom progress bar -->
          <div class="relative flex-1 min-h-0 w-full overflow-hidden">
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
              :class="{ 'is-active': activeChapterId === 'about' }"
              :style="getChapterStyle(1)"
            >
              <About />
            </div>

            <!-- Slide 02: Work Experience -->
            <div
              class="absolute inset-0 overflow-y-auto will-change-transform origin-center"
              :class="{ 'is-active': activeChapterId === 'work' }"
              :style="getChapterStyle(2)"
            >
              <Work mode="work" />
            </div>

            <!-- Slide 03: Organizations & Events (2-col with vertical right hairline) -->
            <div
              class="absolute inset-0 overflow-y-auto will-change-transform origin-center"
              :class="{ 'is-active': activeChapterId === 'orgs' }"
              :style="getChapterStyle(3)"
            >
              <Work mode="orgs" />
            </div>

            <!-- Slide 04: Projects Deck (01 -> 07 driven by scroll!) -->
            <div
              class="absolute inset-0 overflow-y-auto will-change-transform origin-center"
              :class="{ 'is-active': activeChapterId === 'projects' }"
              :style="getChapterStyle(4)"
            >
              <Projects
                :deck-mode="true"
                :active-index="activeProjectIndex"
                @select-project="handleSelectProject"
              />
            </div>

            <!-- Slide 05: Toolkit -->
            <div
              class="absolute inset-0 overflow-y-auto will-change-transform origin-center"
              :class="{ 'is-active': activeChapterId === 'skills' }"
              :style="getChapterStyle(5)"
            >
              <Skills />
            </div>

            <!-- Slide 06: Contact & Footer -->
            <div
              class="absolute inset-0 overflow-y-auto will-change-transform origin-center"
              :class="{ 'is-active': activeChapterId === 'contact' }"
              :style="getChapterStyle(6)"
            >
              <Contact @navigate="handleNavigate" />
            </div>
          </div>

          <!-- In-flow bottom navigation & progress dock — can never overlap slide content -->
          <aside
            aria-label="Reading progress and chapters"
            class="shrink-0 relative z-50 bg-surface"
          >
            <!-- Navigation and progress are one element: each chapter owns a segment that fills as you scroll -->
            <nav aria-label="Chapters" class="mx-auto grid w-full max-w-[1440px] grid-cols-7 gap-1.5 px-5 sm:px-8 lg:px-12">
              <a
                v-for="(ch, i) in CHAPTERS"
                :key="ch.id"
                :href="`#${ch.id}`"
                @click.prevent="handleNavigate(ch.id)"
                :aria-current="activeChapterId === ch.id ? 'true' : undefined"
                class="group flex h-12 flex-col"
              >
                <span aria-hidden="true" class="block h-[2px] w-full bg-rule transition-colors group-hover:bg-ink-3">
                  <span
                    class="block h-full origin-left bg-accent"
                    :style="{ transform: `scaleX(${chapterFill(i)})` }"
                  ></span>
                </span>
                <span
                  class="flex flex-1 items-center font-mono text-[12px] transition-colors"
                  :class="activeChapterId === ch.id ? 'text-ink font-semibold' : 'text-ink-3 group-hover:text-ink'"
                >
                  <span :class="{ 'tab-typed': activeChapterId === ch.id }" :style="{ '--n': pathOf(ch).length + 1 }"><span aria-hidden="true" :class="activeChapterId === ch.id ? 'text-accent' : ''">/</span>{{ pathOf(ch) }}</span>
                  <span
                    v-if="activeChapterId === ch.id"
                    aria-hidden="true"
                    class="tab-cursor blink-cursor ml-1 h-[1.1em] w-[0.55em] bg-accent"
                    :style="{ '--n': pathOf(ch).length + 1 }"
                  ></span>
                </span>
              </a>
            </nav>
          </aside>
        </div>
      </div>
    </main>

    <!-- MOBILE: swipeable pages | REDUCED-MOTION / NO JS: one vertical document -->
    <template v-else>
      <main
        ref="pager"
        :class="isPager ? 'pager no-scrollbar' : 'pb-12'"
        @scroll.passive="onPagerScroll"
      >
        <div
          v-for="(ch, i) in CHAPTERS"
          :key="ch.id"
          class="page no-scrollbar"
          @scroll.passive="onPageScroll"
          @touchstart.passive="pullNext.start($event, i)"
          @touchmove.passive="pullNext.move"
          @touchend.passive="pullNext.end"
          @touchcancel.passive="pullNext.stop"
        >
          <div class="page-body">
            <Hero v-if="ch.id === 'top'" @navigate="handleNavigate" />
            <About v-else-if="ch.id === 'about'" />
            <Work v-else-if="ch.id === 'work'" mode="work" stacked />
            <Work v-else-if="ch.id === 'orgs'" mode="orgs" stacked />
            <Projects v-else-if="ch.id === 'projects'" :deck-mode="false" />
            <Skills v-else-if="ch.id === 'skills'" />
            <Contact v-else @navigate="handleNavigate" />

            <button
              v-if="isPager && CHAPTERS[i + 1]"
              type="button"
              class="next-page mt-auto flex h-16 w-full shrink-0 items-center justify-between border-t border-rule px-5 font-mono text-[13px] text-ink-2 sm:px-8"
              @click="slideTo(i + 1)"
            >
              <span><span class="next-page-label text-ink-3">next:</span> <span class="text-accent">/</span><span class="next-page-label">{{ pathOf(CHAPTERS[i + 1]) }}</span></span>
              <span aria-hidden="true" class="next-page-arrow text-accent">→</span>
            </button>
          </div>
        </div>
      </main>

      <!-- Same path tabs as the desktop dock; the active one keeps itself centred -->
      <aside
        aria-label="Reading progress and chapters"
        class="fixed inset-x-0 bottom-0 z-50 h-12 bg-surface"
      >
        <div aria-hidden="true" class="absolute inset-x-0 top-0 h-[2px] bg-rule">
          <div class="h-full origin-left bg-accent" :style="barStyle"></div>
        </div>
        <nav
          ref="tabBar"
          aria-label="Chapters"
          class="no-scrollbar tab-fade relative flex h-full overflow-x-auto overscroll-x-contain px-2 sm:justify-center"
        >
          <a
            v-for="ch in CHAPTERS"
            :key="ch.id"
            :href="`#${ch.id}`"
            :data-tab="ch.id"
            @click.prevent="handleNavigate(ch.id)"
            :aria-current="activeChapterId === ch.id ? 'true' : undefined"
            class="flex h-full shrink-0 items-center px-3 font-mono text-[13px] transition-colors"
            :class="activeChapterId === ch.id ? 'text-ink font-semibold' : 'text-ink-3'"
          >
            <span :class="{ 'tab-typed': activeChapterId === ch.id }" :style="{ '--n': pathOf(ch).length + 1 }"><span aria-hidden="true" :class="activeChapterId === ch.id ? 'text-accent' : ''">/</span>{{ pathOf(ch) }}</span>
          </a>
        </nav>
      </aside>
    </template>
  </div>
</template>
