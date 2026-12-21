<script setup>
import { profile } from "../data/profile.js";
</script>

<template>
  <section
    id="about"
    aria-labelledby="about-heading"
    class="relative flex min-h-[100dvh] lg:h-[100dvh] flex-col justify-center pt-16 lg:pb-10 bg-surface"
  >
    <div class="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 lg:py-0">
      <!-- Chapter label -->
      <div class="flex items-center justify-between border-b border-rule pb-4 mb-10 lg:mb-12">
        <h2
          id="about-heading"
          class="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 flex items-center gap-2.5"
        >
          <span class="text-accent tnum">01</span>
          <span>About</span>
        </h2>
        <span class="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3 hidden sm:inline">
          Profile · Background
        </span>
      </div>

      <!-- Editorial asymmetric bio grid (matching reference rhythm) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-x-12 items-start">
        <div class="lg:col-span-8">
          <p class="text-balance text-[clamp(1.45rem,0.95rem+1.75vw,2.55rem)] font-medium leading-[1.18] tracking-[-0.025em] text-ink">
            {{ profile.about.lead }}
          </p>
        </div>

        <div class="lg:col-span-4 lg:pt-1.5 space-y-5">
          <p class="text-[15.5px] sm:text-[16.5px] leading-[1.68] text-ink-2">
            {{ profile.about.body }}
          </p>
          <p class="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
            {{ profile.headline }}
          </p>
        </div>
      </div>

      <!-- Ruled bottom metadata: Metrics + Education + Languages -->
      <div class="mt-12 lg:mt-16 border-t border-rule pt-8 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-12">
        <!-- Metrics -->
        <div class="lg:col-span-5 grid grid-cols-3 gap-6">
          <div
            v-for="metric in profile.about.metrics"
            :key="metric.label"
            class="border-l border-rule pl-4"
          >
            <div class="font-wide text-[clamp(2rem,1.4rem+1.8vw,3.1rem)] font-extrabold leading-none tracking-[-0.03em] text-ink tnum">
              {{ metric.value.replace('+', '') }}<span class="text-accent">+</span>
            </div>
            <div class="mt-2.5 text-[12.5px] leading-snug text-ink-2">
              {{ metric.label }}
            </div>
          </div>
        </div>

        <!-- Education -->
        <div class="lg:col-span-4 border-l border-rule pl-5">
          <p class="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
            Education
          </p>
          <div v-for="edu in profile.education" :key="edu.school" class="mt-3">
            <h3 class="text-[16.5px] font-semibold leading-snug text-ink">
              {{ edu.school }}
            </h3>
            <p class="mt-1 text-[14px] text-ink-2">
              {{ edu.degree }}
            </p>
            <p class="mt-2 font-mono text-[11px] text-ink-3 tnum">
              {{ edu.period }} <span class="text-rule mx-1">·</span>
              <span class="text-accent font-medium">GPA {{ edu.gpa }}</span>
            </p>
          </div>
        </div>

        <!-- Spoken Languages -->
        <div class="lg:col-span-3 border-l border-rule pl-5">
          <p class="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
            Languages
          </p>
          <ul class="mt-3 divide-y divide-rule">
            <li
              v-for="lang in profile.spokenLanguages"
              :key="lang.name"
              class="flex items-baseline justify-between py-2 first:pt-0 last:pb-0 text-[14.5px]"
            >
              <span class="text-ink font-medium">{{ lang.name }}</span>
              <span class="font-mono text-[11px] text-ink-3">{{ lang.level }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
