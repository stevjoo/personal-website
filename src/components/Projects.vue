<script setup>
import { computed } from "vue";
import {
  IconShieldCheck,
  IconWorld,
  IconSparkles,
  IconActivity,
  IconCamera,
  IconOrbit,
  IconServerCog,
  IconArrowUpRight,
  IconBrandGithub,
  IconArrowLeft,
  IconArrowRight,
} from "@tabler/icons-vue";
import { profile } from "../data/profile.js";

const props = defineProps({
  deckMode: {
    type: Boolean,
    default: false,
  },
  activeIndex: {
    type: Number,
    default: 0,
  },
  /** Normalized progress within the projects chapter (0..1) */
  chapterProgress: {
    type: Number,
    default: 0,
  },
});

const emit = defineEmits(["select-project"]);

const iconMap = {
  ShieldAlert: IconShieldCheck,
  Globe: IconWorld,
  Sparkles: IconSparkles,
  Activity: IconActivity,
  Camera: IconCamera,
  Orbit: IconOrbit,
  ServerCog: IconServerCog,
};

function getIcon(name) {
  return iconMap[name] || IconWorld;
}

const total = profile.projects.length;
const safeIndex = computed(() =>
  Math.min(total - 1, Math.max(0, props.activeIndex))
);
const currentProject = computed(() => profile.projects[safeIndex.value]);

function select(idx) {
  const clamped = Math.min(total - 1, Math.max(0, idx));
  emit("select-project", clamped);
}
</script>

<template>
  <!-- DESKTOP DECK MODE: single viewport, scroll turns project dossier pages 01 -> 07 -->
  <section
    v-if="deckMode"
    id="projects"
    aria-labelledby="projects-heading-deck"
    class="relative flex h-[100dvh] flex-col justify-between pt-16 pb-10 bg-surface"
  >
    <div class="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-5 sm:px-8 lg:px-12 py-6 lg:py-8">
      <!-- Top bar -->
      <div class="flex items-end justify-between gap-6 border-b border-rule pb-4">
        <div>
          <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 flex items-center gap-2.5">
            <span class="text-accent tnum">04</span>
            <span>Selected Work</span>
          </p>
          <h2
            id="projects-heading-deck"
            class="mt-2 font-wide text-[clamp(1.75rem,1.1rem+2vw,2.85rem)] font-extrabold leading-[0.95] tracking-[-0.035em] text-ink"
          >
            Projects<span class="text-accent">.</span>
          </h2>
        </div>

        <div class="flex items-center gap-5">
          <p class="hidden xl:block text-[13px] text-ink-3 max-w-[28ch] text-right leading-snug">
            Keep scrolling to step through each build, or select an index below.
          </p>
          <div class="flex items-center gap-2 font-mono text-[12px] text-ink-2 tnum">
            <button
              type="button"
              @click="select(safeIndex - 1)"
              :disabled="safeIndex === 0"
              aria-label="Previous project"
              class="flex size-9 items-center justify-center border border-rule text-ink transition-colors hover:border-ink disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <IconArrowLeft class="w-4 h-4" stroke="1.75" />
            </button>
            <span class="min-w-[4.5rem] text-center">
              <span class="text-accent font-semibold">{{ currentProject.num }}</span>
              <span class="text-ink-3"> / 0{{ total }}</span>
            </span>
            <button
              type="button"
              @click="select(safeIndex + 1)"
              :disabled="safeIndex === total - 1"
              aria-label="Next project"
              class="flex size-9 items-center justify-center border border-rule text-ink transition-colors hover:border-ink disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <IconArrowRight class="w-4 h-4" stroke="1.75" />
            </button>
          </div>
        </div>
      </div>

      <!-- Active Project Dossier Slide (cross-fade + crisp vertical settle) -->
      <div class="relative flex-1 flex items-center py-6 min-h-0">
        <Transition
          mode="out-in"
          enter-active-class="transition duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]"
          enter-from-class="opacity-0 translate-x-8"
          enter-to-class="opacity-100 translate-x-0"
          leave-active-class="transition duration-220 ease-[cubic-bezier(0.4,0,1,1)]"
          leave-from-class="opacity-100 translate-x-0"
          leave-to-class="opacity-0 -translate-x-8"
        >
          <article
            :key="currentProject.num"
            class="w-full grid grid-cols-12 gap-8 lg:gap-12 items-start"
          >
            <!-- Left column: Giant index + Title + Discipline + Links -->
            <div class="col-span-12 lg:col-span-6 flex flex-col justify-between">
              <div>
                <div class="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                  <span class="inline-flex items-center gap-1.5 text-accent">
                    <component :is="getIcon(currentProject.icon)" class="w-4 h-4" stroke="1.75" />
                    <span>{{ currentProject.glyph }}</span>
                  </span>
                  <span v-if="currentProject.date" class="text-rule" aria-hidden="true">·</span>
                  <span v-if="currentProject.date" class="tnum text-ink-3">{{ currentProject.date }}</span>
                </div>

                <div class="mt-4 flex items-baseline gap-5">
                  <span
                    aria-hidden="true"
                    class="font-wide text-[clamp(3.2rem,2rem+4.5vw,5.8rem)] font-extrabold leading-[0.82] tracking-[-0.045em] text-rule tnum select-none"
                  >
                    {{ currentProject.num }}
                  </span>
                  <h3 class="font-wide text-[clamp(1.85rem,1.2rem+2.2vw,3.1rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-ink">
                    {{ currentProject.name }}
                  </h3>
                </div>

                <!-- Hairline-separated stack list (clean Swiss typography, zero pill soup) -->
                <div class="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 font-mono text-[11.5px] text-ink-2">
                  <template v-for="(tag, tIdx) in currentProject.tags" :key="tag">
                    <span>{{ tag }}</span>
                    <span v-if="tIdx < currentProject.tags.length - 1" class="text-accent" aria-hidden="true">·</span>
                  </template>
                </div>
              </div>

              <!-- Links -->
              <div class="mt-8 flex flex-wrap items-center gap-3">
                <a
                  v-if="currentProject.link"
                  :href="currentProject.link"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="action-btn action-btn-primary"
                >
                  <span>{{ currentProject.linkLabel }}</span>
                  <IconArrowUpRight class="w-4 h-4" stroke="2" />
                </a>

                <a
                  v-if="currentProject.repo"
                  :href="currentProject.repo"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="action-btn"
                >
                  <IconBrandGithub class="w-4 h-4" stroke="1.75" />
                  <span>Source</span>
                </a>

                <span
                  v-if="!currentProject.link && !currentProject.repo"
                  class="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3 border border-rule px-3.5 h-11 inline-flex items-center"
                >
                  Archived · Site Offline
                </span>
              </div>
            </div>

            <!-- Right column: Engineering breakdown bullets with crisp left rule -->
            <div class="col-span-12 lg:col-span-6 lg:border-l border-rule lg:pl-10">
              <p class="font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-3 mb-4">
                Technical Notes
              </p>
              <ul class="divide-y divide-rule border-t border-b border-rule">
                <li
                  v-for="(bullet, bIdx) in currentProject.bullets"
                  :key="bIdx"
                  class="py-3.5 flex items-baseline gap-4 text-[15px] leading-[1.6] text-ink-2"
                >
                  <span class="font-mono text-[10.5px] text-accent tnum shrink-0">
                    0{{ bIdx + 1 }}
                  </span>
                  <span>{{ bullet }}</span>
                </li>
              </ul>
            </div>
          </article>
        </Transition>
      </div>

      <!-- Bottom interactive index bar + live progress rule -->
      <div class="border-t border-rule pt-4">
        <div class="relative h-px bg-rule mb-3 -mt-[17px]">
          <div
            class="absolute inset-y-[-0.5px] left-0 bg-accent origin-left will-change-transform"
            :style="{ width: '100%', transform: `scaleX(${Math.min(1, Math.max(0, chapterProgress))})` }"
          ></div>
        </div>

        <nav aria-label="Project index" class="grid grid-cols-7 gap-2">
          <button
            v-for="(proj, idx) in profile.projects"
            :key="proj.num"
            type="button"
            @click="select(idx)"
            class="group text-left py-1.5 transition-colors cursor-pointer"
          >
            <span
              class="block font-mono text-[10.5px] tnum transition-colors"
              :class="idx === safeIndex ? 'text-accent font-semibold' : 'text-ink-3 group-hover:text-ink'"
            >
              {{ proj.num }}
            </span>
            <span
              class="mt-0.5 block truncate text-[12px] font-medium transition-colors"
              :class="idx === safeIndex ? 'text-ink' : 'text-ink-3 group-hover:text-ink-2'"
            >
              {{ proj.name }}
            </span>
          </button>
        </nav>
      </div>
    </div>
  </section>

  <!-- MOBILE / REDUCED-MOTION STACKED VIEW: crisp editorial ruled list -->
  <section
    v-else
    id="projects"
    aria-labelledby="projects-heading-mobile"
    class="py-20 border-t border-rule bg-surface"
  >
    <div class="mx-auto w-full max-w-[1440px] px-5 sm:px-8">
      <div class="border-b border-rule pb-5 mb-8">
        <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 flex items-center gap-2.5">
          <span class="text-accent tnum">04</span>
          <span>Selected Work</span>
        </p>
        <h2
          id="projects-heading-mobile"
          class="mt-3 font-wide text-[clamp(2rem,1.2rem+3vw,3.4rem)] font-extrabold leading-[0.95] tracking-[-0.035em] text-ink"
        >
          Projects<span class="text-accent">.</span>
        </h2>
      </div>

      <div class="divide-y divide-rule border-b border-rule">
        <article
          v-for="project in profile.projects"
          :key="project.num"
          class="py-8"
        >
          <div class="flex items-center justify-between gap-3 font-mono text-[11px] text-ink-3">
            <span class="inline-flex items-center gap-1.5 text-accent">
              <component :is="getIcon(project.icon)" class="w-3.5 h-3.5" stroke="1.75" />
              <span>{{ project.num }} · {{ project.glyph }}</span>
            </span>
            <span v-if="project.date" class="tnum text-ink-3">{{ project.date }}</span>
          </div>

          <h3 class="mt-2 font-wide text-2xl font-extrabold tracking-[-0.025em] text-ink">
            {{ project.name }}
          </h3>

          <div class="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-ink-3">
            <template v-for="(tag, tIdx) in project.tags" :key="tag">
              <span>{{ tag }}</span>
              <span v-if="tIdx < project.tags.length - 1" class="text-accent">·</span>
            </template>
          </div>

          <ul class="mt-4 space-y-2 text-[14px] leading-[1.6] text-ink-2">
            <li v-for="(bullet, bIdx) in project.bullets" :key="bIdx" class="flex gap-2.5">
              <span class="text-accent select-none">—</span>
              <span>{{ bullet }}</span>
            </li>
          </ul>

          <div class="mt-5 flex flex-wrap items-center gap-4">
            <a
              v-if="project.link"
              :href="project.link"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 text-[13.5px] font-medium text-ink hover:text-accent transition-colors"
            >
              <span class="link-draw">{{ project.linkLabel }}</span>
              <IconArrowUpRight class="w-3.5 h-3.5" stroke="2" />
            </a>
            <a
              v-if="project.repo"
              :href="project.repo"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 text-[13.5px] text-ink-2 hover:text-ink transition-colors"
            >
              <IconBrandGithub class="w-3.5 h-3.5" stroke="1.75" />
              <span class="link-draw">Source</span>
            </a>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
