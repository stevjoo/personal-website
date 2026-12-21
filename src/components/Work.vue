<script setup>
import { IconArrowRight } from "@tabler/icons-vue";
import { profile } from "../data/profile.js";

defineProps({
  /**
   * 'work' -> full-screen Work Experience slide (desktop deck)
   * 'orgs' -> full-screen Organizations & Events slide (desktop deck)
   * 'all'  -> stacked mobile view showing both sections
   */
  mode: {
    type: String,
    default: "all",
  },
});
</script>

<template>
  <!-- Mode: Work Experience (or top part of 'all') -->
  <section
    v-if="mode === 'work' || mode === 'all'"
    id="work"
    aria-labelledby="work-exp-heading"
    class="relative flex flex-col justify-center bg-surface"
    :class="mode === 'work' ? 'h-[100dvh] pt-16 pb-10' : 'py-20 pt-24 border-t border-rule'"
  >
    <div class="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
      <!-- Header -->
      <div class="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5 mb-8 lg:mb-10">
        <div>
          <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 flex items-center gap-2.5">
            <span class="text-accent tnum">02</span>
            <span>Experience · Work</span>
          </p>
          <h2
            id="work-exp-heading"
            class="mt-3 font-wide text-[clamp(2rem,1.2rem+2.6vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.035em] text-ink"
          >
            Where I work<span class="text-accent">.</span>
          </h2>
        </div>
        <p class="max-w-sm text-[14px] leading-relaxed text-ink-2">
          Hands-on industry experience across enterprise networking and client-facing web engineering.
        </p>
      </div>

      <!-- 3-column hairline-separated editorial rows -->
      <div class="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-rule border-b border-rule">
        <article
          v-for="(job, idx) in profile.work"
          :key="job.role + job.company"
          class="py-6 lg:py-7"
          :class="[
            idx === 0 ? 'lg:pr-8' : '',
            idx === 1 ? 'lg:px-8' : '',
            idx === 2 ? 'lg:pl-8' : '',
          ]"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-mono text-[10.5px] uppercase tracking-[0.06em] text-accent">
              {{ job.category }}
            </span>
            <span class="font-mono text-[10.5px] text-ink-3 tnum">
              {{ job.period }}
            </span>
          </div>

          <h3 class="mt-3 font-wide text-[clamp(1.25rem,1rem+0.7vw,1.55rem)] font-bold leading-tight tracking-[-0.025em] text-ink">
            {{ job.role }}
          </h3>
          <p class="mt-1 text-[14.5px] font-medium text-ink-2">
            {{ job.company }}
          </p>

          <ul class="mt-4 space-y-2 text-[13.5px] leading-[1.55] text-ink-2">
            <li
              v-for="(bullet, bIdx) in job.bullets"
              :key="bIdx"
              class="flex items-start gap-2"
            >
              <IconArrowRight class="w-3.5 h-3.5 mt-1 shrink-0 text-accent" stroke="2" />
              <span>{{ bullet }}</span>
            </li>
          </ul>
        </article>
      </div>
    </div>
  </section>

  <!-- Mode: Organizations & Events (2-column grid WITH vertical right-side hairline rule) -->
  <section
    v-if="mode === 'orgs' || mode === 'all'"
    id="orgs"
    aria-labelledby="orgs-heading"
    class="relative flex flex-col justify-center bg-surface"
    :class="mode === 'orgs' ? 'h-[100dvh] pt-16 pb-10' : 'py-20 border-t border-rule'"
  >
    <div class="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
      <!-- Header -->
      <div class="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-4 mb-6 lg:mb-7">
        <div>
          <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 flex items-center gap-2.5">
            <span class="text-accent tnum">03</span>
            <span>Experience · Leadership</span>
          </p>
          <h2
            id="orgs-heading"
            class="mt-2.5 font-wide text-[clamp(1.8rem,1.1rem+2.2vw,3.15rem)] font-extrabold leading-[0.95] tracking-[-0.035em] text-ink"
          >
            Organizations &amp; Events<span class="text-accent">.</span>
          </h2>
        </div>
        <p class="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3 tnum">
          {{ profile.experience.length }} roles · 2024 — 2026
        </p>
      </div>

      <!-- 2-column grid with explicit right-side hairline border on every column -->
      <div class="grid grid-cols-1 lg:grid-cols-2 border-t border-rule">
        <article
          v-for="(item, idx) in profile.experience"
          :key="item.org + item.role"
          class="border-b border-rule lg:border-r py-4 lg:py-3.5 pr-4 lg:pr-7 transition-colors hover:bg-[var(--wash)]"
          :class="idx % 2 === 1 ? 'lg:pl-7' : 'lg:pl-2'"
        >
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h3 class="text-[15px] font-semibold tracking-[-0.015em] text-ink flex items-center gap-2.5">
              <span
                aria-hidden="true"
                class="org-blink-dot inline-block size-2 shrink-0 rounded-full"
                :style="{ animationDelay: `${idx * 0.8}s` }"
              ></span>
              <span>{{ item.role }}</span>
            </h3>
            <span class="font-mono text-[10.5px] text-ink-3 tnum shrink-0">
              {{ item.period }}
            </span>
          </div>

          <p class="mt-0.5 pl-3.5 text-[13px] font-medium text-ink-2">
            {{ item.org }}
          </p>

          <ul class="mt-1.5 pl-3.5 space-y-0.5 text-[11.5px] leading-[1.42] text-ink-3" :class="mode === 'all' ? 'text-[13px] space-y-1.5 leading-[1.55]' : ''">
            <li v-for="(bullet, bIdx) in item.bullets" :key="bIdx" class="flex gap-2">
              <span class="text-accent select-none">—</span>
              <span>{{ bullet }}</span>
            </li>
          </ul>
        </article>
      </div>
    </div>
  </section>
</template>
