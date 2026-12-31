<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import {
  IconArrowDown,
  IconFileText,
  IconMail,
  IconBrandWhatsapp,
} from "@tabler/icons-vue";
import { profile } from "../data/profile.js";
import HeroPortrait from "./HeroPortrait.vue";
import HeroFacts from "./HeroFacts.vue";

const emit = defineEmits(["navigate"]);

const cv = profile.links.find((l) => l.label === "CV");
const whatsApp = profile.links.find((l) => l.label === "WhatsApp");

// Subtle mouse-driven depth parallax (desktop fine pointer only)
const px = ref(0);
const py = ref(0);
let tx = 0;
let ty = 0;
let rafId = null;
let heroEl = null;
const field = ref(null);
let pointer = null;

function handlePointerMove(e) {
  const w = window.innerWidth || 1;
  const h = window.innerHeight || 1;
  tx = (e.clientX / w - 0.5) * 2; // -1 .. 1
  ty = (e.clientY / h - 0.5) * 2; // -1 .. 1
  pointer = e;
  if (!rafId) rafId = requestAnimationFrame(stepParallax);
}

function handlePointerLeave() {
  tx = 0;
  ty = 0;
  if (!rafId) rafId = requestAnimationFrame(stepParallax);
}

function stepParallax() {
  if (pointer && field.value) {
    const box = field.value.getBoundingClientRect();
    field.value.style.setProperty("--mx", `${(pointer.clientX - box.left).toFixed(1)}px`);
    field.value.style.setProperty("--my", `${(pointer.clientY - box.top).toFixed(1)}px`);
    pointer = null;
  }
  px.value += (tx - px.value) * 0.08;
  py.value += (ty - py.value) * 0.08;
  if (Math.abs(tx - px.value) > 0.002 || Math.abs(ty - py.value) > 0.002) {
    rafId = requestAnimationFrame(stepParallax);
  } else {
    px.value = tx;
    py.value = ty;
    rafId = null;
  }
}

onMounted(() => {
  if (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    heroEl = document.getElementById("top");
    heroEl?.addEventListener("pointermove", handlePointerMove, { passive: true });
    heroEl?.addEventListener("pointerleave", handlePointerLeave, { passive: true });
  }
});

onBeforeUnmount(() => {
  if (rafId) cancelAnimationFrame(rafId);
  heroEl?.removeEventListener("pointermove", handlePointerMove);
  heroEl?.removeEventListener("pointerleave", handlePointerLeave);
});
</script>

<template>
  <section
    id="top"
    aria-labelledby="hero-heading"
    class="relative flex lg:h-full flex-col pt-16 bg-surface overflow-x-clip"
  >
    <!-- One real h1 for every viewport; the giant lettering below is its decorative twin -->
    <h1 id="hero-heading" class="sr-only">
      Steven Jonathan (Stevjo) | Network Security Engineer &amp; Cybersecurity Analyst in Jakarta
    </h1>

    <!-- =======================================================
         DESKTOP / TABLET (lg+): Layered Poster / Monograph Cover
         ======================================================= -->
    <div class="hidden lg:block flex-1 min-h-0 w-full relative">
      <!-- Main interactive poster stage -->
      <div class="relative w-full h-full overflow-hidden">
        <!-- Subtle vertical Swiss grid guide lines -->
        <div aria-hidden="true" class="pointer-events-none absolute inset-0 mx-auto max-w-[1440px] px-12">
          <div class="h-full w-full border-x border-rule/45 grid grid-cols-3">
            <div class="border-r border-rule/30"></div>
            <div class="border-r border-rule/30"></div>
            <div></div>
          </div>
        </div>

        <!-- Borderless dot field + soft glow: melts into the page instead of framing the portrait -->
        <div
          ref="field"
          aria-hidden="true"
          class="hero-field hero-field-live pointer-events-none absolute inset-x-0 mx-auto bottom-0 w-[min(72vw,1040px)] h-[92%] z-[1] will-change-transform"
          :style="{ transform: `translate3d(${(px * -10).toFixed(2)}px, ${(py * -6).toFixed(2)}px, 0)` }"
        ></div>

        <!-- BACK LAYER (z-0 / z-[2]): Giant full-width edge-to-edge typography behind Steven -->
        <div
          aria-hidden="true"
          class="pointer-events-none select-none absolute inset-x-0 top-[9%] xl:top-[7%] z-[2] flex flex-col items-center justify-center leading-[0.82] will-change-transform"
          :style="{ transform: `translate3d(${(px * -16).toFixed(2)}px, ${(py * -8).toFixed(2)}px, 0)` }"
        >
          <div
            data-text="Steven"
            class="glitch-title font-wide font-extrabold uppercase tracking-[-0.055em] text-[clamp(5.2rem,14.2vw,14rem)] text-ink"
          >
            Steven
          </div>
          <div
            class="font-wide font-extrabold uppercase tracking-[-0.055em] text-[clamp(4.2rem,12.2vw,11.6rem)] text-stroke-editorial mt-[-0.02em]"
          >
            Jonathan<span class="text-accent blink-cursor" style="-webkit-text-stroke: 0">.</span>
          </div>
        </div>

        <!-- MIDDLE LAYER (z-10): Steven's transparent cutout standing FLUSH on the floor line -->
        <div
          class="pointer-events-none select-none absolute inset-x-0 bottom-0 z-10 flex justify-center h-[86%] max-h-[min(750px,47vw)]"
        >
          <HeroPortrait
            class="will-change-transform"
            :style="{ transform: `translate3d(${(px * 0.9).toFixed(2)}%, ${(py * 8).toFixed(2)}px, 0)` }"
          />
        </div>

        <!-- FOREGROUND LAYER (z-20): Crisp Swiss editorial text & actions framing the subject -->
        <div class="relative z-20 mx-auto h-full w-full max-w-[1440px] px-12 py-8 flex flex-col justify-between pointer-events-none">
          <!-- Top framing metadata -->
          <div class="flex items-start justify-between gap-6">
            <p
              class="pointer-events-auto font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 flex items-center gap-2.5 bg-surface/80 backdrop-blur-sm border border-rule px-3 py-1.5"
            >
              <span class="led inline-block size-1.5 bg-accent" aria-hidden="true"></span>
              <span>Network &amp; Security</span>
              <span class="text-rule" aria-hidden="true">/</span>
              <span class="text-ink-3">{{ profile.location }}</span>
            </p>

            <div
              class="pointer-events-auto text-right font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-3 leading-relaxed bg-surface/80 backdrop-blur-sm border border-rule px-3.5 py-2"
            >
              <div class="text-accent font-semibold">Available · Collab</div>
              <div class="text-ink-2">Jakarta · UTC+7</div>
            </div>
          </div>

          <!-- Bottom framing columns (Left: Headline + CTAs | Right: Role & tagline) -->
          <div class="grid grid-cols-12 items-end gap-6 pb-2">
            <!-- Bottom-left: Concise identity statement + crisp buttons -->
            <div class="col-span-5 xl:col-span-4 pointer-events-auto">
              <p
                class="text-[clamp(1.25rem,0.9rem+0.95vw,1.8rem)] font-medium leading-[1.22] tracking-[-0.02em] text-ink max-w-[20ch] xl:max-w-[26ch]"
              >
                Securing enterprise <span class="font-wide font-extrabold text-accent">networks</span>, Linux hosts &amp; fullstack web development.
              </p>

              <div
                class="mt-5 flex items-center gap-2"
              >
                <button
                  type="button"
                  @click="emit('navigate', 'projects')"
                  class="action-btn action-btn-primary"
                >
                  <span>Selected work</span>
                  <IconArrowDown class="w-4 h-4" stroke="2" />
                </button>

                <a
                  v-if="cv"
                  :href="cv.href"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="action-btn bg-surface/90 backdrop-blur-sm"
                  aria-label="CV (PDF)"
                >
                  <IconFileText class="w-4 h-4 text-accent" stroke="1.75" />
                  <span>CV</span>
                </a>

                <a
                  :href="`mailto:${profile.email}`"
                  class="action-btn action-btn-icon"
                  aria-label="Email Steven Jonathan"
                  title="Email"
                >
                  <IconMail class="w-[18px] h-[18px]" stroke="1.75" />
                </a>

                <a
                  v-if="whatsApp"
                  :href="whatsApp.href"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="action-btn action-btn-icon"
                  aria-label="WhatsApp"
                  title="WhatsApp"
                >
                  <IconBrandWhatsapp class="w-[18px] h-[18px]" stroke="1.75" />
                </a>
              </div>
            </div>

            <!-- Spacer letting Steven occupy center stage uninterrupted -->
            <div class="col-span-3 xl:col-span-4"></div>

            <!-- Bottom-right: spec sheet (kept out of the floor so it never reads as a second navbar) -->
            <div class="col-span-4 pointer-events-auto flex flex-col items-end">
              <HeroFacts class="max-w-[370px]" />

              <button
                type="button"
                @click="emit('navigate', 'about')"
                class="mt-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 hover:text-accent transition-colors cursor-pointer"
              >
                <span>Scroll to explore</span>
                <IconArrowDown class="w-3.5 h-3.5 animate-bounce" stroke="1.75" />
              </button>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- =======================================================
         MOBILE / TABLET (< lg): one-screen poster, then the spec sheet
         ======================================================= -->
    <div class="lg:hidden">
      <!-- Exactly the space between header (4rem) and tab bar (3rem) -->
      <div class="relative h-[calc(100svh-7rem)] min-h-[500px] max-h-[840px] overflow-hidden">
        <div aria-hidden="true" class="hero-field absolute inset-0"></div>

        <div class="relative flex items-center justify-between px-5 pt-2 font-mono text-[10.5px] uppercase tracking-[0.06em] sm:px-8">
          <p class="flex items-center gap-2 text-ink-2">
            <span class="led inline-block size-1.5 bg-accent" aria-hidden="true"></span>
            <span>Network &amp; Security</span>
          </p>
          <span class="text-ink-3">Jakarta · UTC+7</span>
        </div>

        <!-- Name runs edge to edge -->
        <div
          aria-hidden="true"
          class="pointer-events-none relative mt-4 flex select-none flex-col items-center leading-[0.84]"
        >
          <span
            data-text="Steven"
            class="glitch-title font-wide font-extrabold uppercase tracking-[-0.05em] text-[min(21.6vw,9.5rem)] text-ink"
          >
            Steven
          </span>
          <span class="font-wide font-extrabold uppercase tracking-[-0.05em] text-[min(15.4vw,6.8rem)] text-stroke-editorial">
            Jonathan<span class="text-accent blink-cursor" style="-webkit-text-stroke: 0">.</span>
          </span>
        </div>

        <div class="absolute inset-x-0 bottom-[6%] flex h-[77%] justify-center">
          <HeroPortrait />
        </div>

        <!-- Portrait sinks into the page so the copy can sit on top of it -->
        <div aria-hidden="true" class="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-linear-to-t from-surface from-38% to-transparent"></div>

        <div class="pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-5 sm:px-8">
          <p class="max-w-[24ch] text-[clamp(1.35rem,6.1vw,2rem)] font-medium leading-[1.16] tracking-[-0.025em] text-ink">
            Securing enterprise <span class="font-wide font-extrabold text-accent">networks</span>, Linux hosts &amp; fullstack web development.
          </p>
          <div class="pointer-events-auto mt-4 flex gap-2">
            <button
              type="button"
              @click="emit('navigate', 'projects')"
              class="action-btn action-btn-primary flex-1 justify-center sm:max-w-xs"
            >
              <span>Selected work</span>
              <IconArrowDown class="w-4 h-4" stroke="2" />
            </button>
            <a
              v-if="cv"
              :href="cv.href"
              target="_blank"
              rel="noopener noreferrer"
              class="action-btn action-btn-icon"
              aria-label="CV (PDF)"
            >
              <span>CV</span>
            </a>
            <a
              :href="`mailto:${profile.email}`"
              class="action-btn action-btn-icon"
              aria-label="Email Steven Jonathan"
            >
              <IconMail class="w-[18px] h-[18px]" stroke="1.75" />
            </a>
            <a
              v-if="whatsApp"
              :href="whatsApp.href"
              target="_blank"
              rel="noopener noreferrer"
              class="action-btn action-btn-icon"
              aria-label="WhatsApp"
            >
              <IconBrandWhatsapp class="w-[18px] h-[18px]" stroke="1.75" />
            </a>
          </div>
        </div>
      </div>

      <div class="px-5 pt-6 pb-12 sm:px-8">
        <HeroFacts />
      </div>
    </div>
  </section>
</template>
