<script setup>
import { IconArrowRight } from "@tabler/icons-vue";
import { profile } from "../data/profile.js";
import { vGlitch } from "../directives/glitch.js";
import RoleTimeline from "./RoleTimeline.vue";

const jobs = profile.work.map((j) => ({ ...j, org: j.company, tag: j.category.replace(/^Current — /, "") }));

/** Desktop orgs fill the left column top to bottom, then carry on in the right one */
const orgRows = Math.ceil(profile.experience.length / 2);

defineProps({
  /** Which half of the experience to show; each one is its own page */
  mode: { type: String, required: true, validator: (v) => ["work", "orgs"].includes(v) },
  /** Phones and reduced motion get the expandable timeline instead of columns */
  stacked: { type: Boolean, default: false },
});
</script>

<template>
  <!-- Work Experience -->
  <section
    v-if="mode === 'work'"
    id="work"
    aria-labelledby="work-exp-heading"
    class="relative flex flex-col justify-center bg-surface"
    :class="!stacked ? 'h-full pt-16' : 'py-14 border-t border-rule'"
  >
    <div class="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
      <!-- Header -->
      <div class="m-reveal flex flex-wrap items-end justify-between gap-3 border-b border-rule pb-4 mb-6 lg:mb-10">
        <div>
          <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 flex items-center gap-2.5">
            <span class="text-accent tnum">02</span>
            <span>Experience · Work</span>
          </p>
          <h2
            v-glitch:slice
            id="work-exp-heading"
            class="glitch-head mt-2.5 font-wide text-[clamp(1.85rem,1.2rem+2.5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.035em] text-ink"
          >
            Where I work<span class="text-accent">.</span>
          </h2>
        </div>
        <p class="max-w-sm text-[13.5px] leading-relaxed text-ink-2">
          Hands-on industry experience across enterprise networking and client-facing web engineering.
        </p>
      </div>

      <!-- Stacked: expandable timeline | Deck: 3-column hairline split -->
      <RoleTimeline v-if="stacked" :items="jobs" />
      <div v-else class="grid grid-cols-1 gap-4 lg:gap-0 lg:grid-cols-3 lg:divide-x divide-rule lg:border-b lg:border-rule">
        <article
          v-for="(job, idx) in profile.work"
          :key="job.role + job.company"
          class="m-reveal border border-rule bg-surface-raised/60 p-5 lg:border-0 lg:bg-transparent lg:py-7 lg:px-0"
          :class="[
            idx === 0 ? 'lg:pr-8' : '',
            idx === 1 ? 'lg:px-8' : '',
            idx === 2 ? 'lg:pl-8' : '',
          ]"
        >
          <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-rule/70 lg:border-b-0 lg:pb-0">
            <span class="font-mono text-[10px] uppercase tracking-[0.06em] text-accent font-semibold">
              {{ job.category }}
            </span>
            <span class="font-mono text-[10px] text-ink-3 tnum">
              {{ job.period }}
            </span>
          </div>

          <h3 class="mt-3 font-wide text-[clamp(1.2rem,1rem+0.7vw,1.55rem)] font-bold leading-tight tracking-[-0.025em] text-ink">
            {{ job.role }}
          </h3>
          <p class="mt-1 text-[14px] font-medium text-ink-2">
            {{ job.company }}
          </p>

          <ul class="mt-4 space-y-2 text-[13.5px] leading-[1.58] text-ink-2">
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

  <!-- Organizations & Events -->
  <section
    v-else
    id="orgs"
    aria-labelledby="orgs-heading"
    class="relative flex flex-col justify-center bg-surface"
    :class="!stacked ? 'h-full pt-16' : 'py-14 border-t border-rule'"
  >
    <div class="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
      <!-- Header -->
      <div class="m-reveal flex flex-wrap items-end justify-between gap-3 border-b border-rule pb-4 mb-6 lg:mb-7">
        <div>
          <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 flex items-center gap-2.5">
            <span class="text-accent tnum">03</span>
            <span>Experience · Leadership</span>
          </p>
          <h2
            v-glitch:rgb
            id="orgs-heading"
            class="glitch-head mt-2.5 font-wide text-[clamp(1.7rem,1.1rem+2.2vw,3.15rem)] font-extrabold leading-[0.95] tracking-[-0.035em] text-ink"
          >
            Organizations &amp; Events<span class="text-accent">.</span>
          </h2>
        </div>
        <p class="font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-3 tnum">
          {{ profile.experience.length }} roles · 2024 - 2026
        </p>
      </div>

      <!-- Stacked: expandable timeline | Deck: 2 columns, read down then across -->
      <RoleTimeline v-if="stacked" :items="profile.experience" />
      <div
        v-else
        class="grid grid-flow-col grid-cols-2 border-t border-rule"
        :style="{ gridTemplateRows: `repeat(${orgRows}, auto)` }"
      >
        <article
          v-for="(item, idx) in profile.experience"
          :key="item.org + item.role"
          class="m-reveal border border-rule bg-surface-raised/50 p-4 lg:bg-transparent lg:border-0 lg:border-b lg:border-rule lg:border-r lg:py-3.5 lg:pr-7 transition-colors hover:bg-[var(--wash)]"
          :class="idx >= orgRows ? 'lg:pl-7' : 'lg:pl-2'"
        >
          <div class="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-2">
            <h3 class="text-[14.5px] lg:text-[15px] font-semibold tracking-[-0.015em] text-ink flex items-center gap-2.5">
              <span
                aria-hidden="true"
                class="org-blink-dot inline-block size-2 shrink-0 rounded-full"
                :style="{ animationDelay: `${idx * 0.8}s` }"
              ></span>
              <span>{{ item.role }}</span>
            </h3>
            <span class="font-mono text-[10px] lg:text-[10.5px] text-ink-3 tnum shrink-0 pl-[18px] sm:pl-0">
              {{ item.period }}
            </span>
          </div>

          <p class="mt-0.5 pl-[18px] text-[13px] font-medium text-ink-2">
            {{ item.org }}
          </p>

          <ul
            class="mt-2 pl-[18px] space-y-1 text-[12.5px] leading-[1.52] text-ink-3 lg:text-[11.5px] lg:leading-[1.42] lg:space-y-0.5"
          >
            <li v-for="(bullet, bIdx) in item.bullets" :key="bIdx" class="flex gap-2">
              <span class="text-accent select-none shrink-0">—</span>
              <span>{{ bullet }}</span>
            </li>
          </ul>
        </article>
      </div>
    </div>
  </section>
</template>
