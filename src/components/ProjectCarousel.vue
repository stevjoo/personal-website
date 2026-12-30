<script setup>
import { ref } from "vue";
import { IconArrowLeft, IconArrowRight, IconArrowUpRight, IconBrandGithub } from "@tabler/icons-vue";
import { profile } from "../data/profile.js";
import { vGlitch } from "../directives/glitch.js";

const total = profile.projects.length;
const track = ref(null);
const index = ref(0);

function cardStep() {
  const [a, b] = track.value.children;
  return b.offsetLeft - a.offsetLeft;
}

function onScroll() {
  const el = track.value;
  // The last card can never reach the left edge, so the scroll end counts as "last"
  const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
  index.value = atEnd ? total - 1 : Math.min(total - 1, Math.round(el.scrollLeft / cardStep()));
}

function go(i) {
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  track.value.scrollTo({ left: i * cardStep(), behavior: smooth ? "smooth" : "instant" });
}

// Full URLs never fit on a phone: name the destination instead
const isGithub = (url) => url.includes("github.com");
const linkText = (p) => (isGithub(p.link) ? "View on GitHub" : p.linkLabel);
</script>

<template>
  <div class="m-reveal">
    <div class="mb-4 flex items-center justify-between">
      <p class="font-mono text-[13px] text-ink-3 tnum" aria-live="polite">
        <span class="font-semibold text-accent">{{ profile.projects[index].num }}</span> / 0{{ total }}
      </p>
      <div class="flex gap-2">
        <button
          type="button"
          aria-label="Previous project"
          :disabled="index === 0"
          class="flex size-11 items-center justify-center border border-rule text-ink disabled:opacity-30"
          @click="go(index - 1)"
        >
          <IconArrowLeft class="size-4" stroke="1.75" />
        </button>
        <button
          type="button"
          aria-label="Next project"
          :disabled="index === total - 1"
          class="flex size-11 items-center justify-center border border-rule text-ink disabled:opacity-30"
          @click="go(index + 1)"
        >
          <IconArrowRight class="size-4" stroke="1.75" />
        </button>
      </div>
    </div>

    <!-- Bleeds to the screen edge so the next card always peeks in -->
    <ul
      ref="track"
      tabindex="0"
      aria-label="Projects, swipe to browse"
      class="no-scrollbar relative -mx-5 flex items-start snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 sm:-mx-8 sm:scroll-px-8 sm:px-8"
      @scroll.passive="onScroll"
    >
      <li
        v-for="project in profile.projects"
        :key="project.num"
        class="flex w-[84vw] max-w-[400px] shrink-0 snap-start flex-col border border-rule bg-surface-raised p-5"
      >
        <div class="flex items-start justify-between gap-3">
          <p class="font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-3">
            <span class="block font-semibold text-accent">{{ project.glyph }}</span>
            <span class="mt-1 block tnum">{{ project.date }}</span>
          </p>
          <span aria-hidden="true" class="font-wide text-[52px] font-extrabold leading-[0.75] tracking-[-0.045em] text-rule tnum select-none">
            {{ project.num }}
          </span>
        </div>

        <h3 v-glitch:decode class="mt-7 font-wide text-[1.6rem] font-extrabold leading-[1.02] tracking-[-0.03em] text-ink">
          {{ project.name }}
        </h3>
        <p class="mt-3 font-mono text-[11px] leading-[1.7] text-ink-2">
          {{ project.tags.join(" · ") }}
        </p>

        <ul class="mt-5 mb-6 divide-y divide-rule border-t border-rule text-[13.5px] leading-[1.55] text-ink-2">
          <li v-for="(bullet, bIdx) in project.bullets" :key="bIdx" class="py-2.5">{{ bullet }}</li>
        </ul>

        <div class="mt-auto flex gap-2">
          <a
            v-if="project.link"
            :href="project.link"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="`${project.name}: ${project.linkLabel}`"
            class="action-btn action-btn-primary flex-1 justify-center"
          >
            <span>{{ linkText(project) }}</span>
            <IconArrowUpRight class="size-4 shrink-0" stroke="2" />
          </a>
          <a
            v-if="project.repo"
            :href="project.repo"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="`${project.name}: source code`"
            class="action-btn action-btn-icon"
          >
            <IconBrandGithub class="size-4" stroke="1.75" />
          </a>
          <span
            v-if="!project.link && !project.repo"
            class="flex h-11 flex-1 items-center justify-center border border-rule font-mono text-[11px] text-ink-3"
          >
            Archived, site offline
          </span>
        </div>
      </li>
    </ul>
  </div>
</template>
