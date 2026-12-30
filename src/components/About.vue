<script setup>
import { profile } from "../data/profile.js";
import { vGlitch } from "../directives/glitch.js";
</script>

<template>
  <section
    id="about"
    aria-labelledby="about-heading"
    class="relative flex lg:h-full flex-col justify-center bg-surface border-t border-rule lg:border-t-0 lg:pt-16"
  >
    <div class="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 py-14 lg:py-0">
      <!-- Chapter label -->
      <div class="m-reveal flex items-center justify-between border-b border-rule pb-3.5 mb-8 lg:mb-12">
        <h2
          v-glitch:flicker
          id="about-heading"
          class="glitch-head font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 flex items-center gap-2.5"
        >
          <span class="text-accent tnum">01</span>
          <span>About</span>
        </h2>
        <span class="font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-3">
          Profile
        </span>
      </div>

      <!-- Editorial asymmetric bio grid -->
      <div class="m-reveal grid grid-cols-1 lg:grid-cols-12 gap-y-6 lg:gap-x-12 items-start">
        <div class="lg:col-span-8">
          <p class="text-balance text-[clamp(1.3rem,1rem+1.6vw,2.55rem)] font-medium leading-[1.22] lg:leading-[1.18] tracking-[-0.024em] text-ink">
            {{ profile.about.lead }}
          </p>
        </div>

        <div class="lg:col-span-4 lg:pt-1.5 space-y-4">
          <p class="text-[14.5px] sm:text-[16px] leading-[1.68] text-ink-2">
            {{ profile.about.body }}
          </p>
          <p class="font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-3 leading-relaxed">
            {{ profile.headline }}
          </p>
        </div>
      </div>

      <!-- Metrics + Education + Languages (clean bordered grid on mobile, hairline columns on desktop) -->
      <div class="m-reveal mt-10 lg:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-x-12 lg:border-t lg:border-rule lg:pt-8">
        <!-- Metrics -->
        <div class="lg:col-span-5 grid grid-cols-3 border-t lg:border-t-0 border-rule divide-x divide-rule lg:divide-x-0">
          <div
            v-for="(metric, mIdx) in profile.about.metrics"
            :key="metric.label"
            class="py-4 px-2 sm:px-4 first:pl-0 lg:border-l lg:border-rule lg:pl-4 lg:py-0"
          >
            <div v-glitch:digits="mIdx * 1.3" class="font-wide text-[clamp(1.75rem,6vw,3.1rem)] font-extrabold leading-none tracking-[-0.03em] text-ink tnum">
              {{ metric.value.replace('+', '') }}<span class="text-accent">+</span>
            </div>
            <div class="mt-2 text-[11px] sm:text-[12.5px] leading-snug text-ink-2">
              {{ metric.label }}
            </div>
          </div>
        </div>

        <!-- Education -->
        <div class="lg:col-span-4 border-t border-rule pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
          <p class="font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-3">
            Education
          </p>
          <div v-for="edu in profile.education" :key="edu.school" class="mt-2.5">
            <h3 class="text-[16px] font-semibold leading-snug text-ink">
              {{ edu.school }}
            </h3>
            <p class="mt-1 text-[13.5px] text-ink-2">
              {{ edu.degree }}
            </p>
            <p class="mt-2 font-mono text-[10.5px] text-ink-3 tnum">
              {{ edu.period }} <span class="text-rule mx-1">·</span>
              <span class="text-accent font-medium">GPA {{ edu.gpa }}</span>
            </p>
          </div>
        </div>

        <!-- Spoken Languages -->
        <div class="lg:col-span-3 border-t border-rule pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
          <p class="font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-3">
            Languages
          </p>
          <ul class="mt-2.5 divide-y divide-rule">
            <li
              v-for="lang in profile.spokenLanguages"
              :key="lang.name"
              class="flex items-baseline justify-between py-2 first:pt-0 last:pb-0 text-[14px]"
            >
              <span class="text-ink font-medium">{{ lang.name }}</span>
              <span class="font-mono text-[10.5px] text-ink-3">{{ lang.level }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
