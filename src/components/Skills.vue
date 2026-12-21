<script setup>
import { IconServerCog, IconShieldCheck, IconCode } from "@tabler/icons-vue";
import { profile } from "../data/profile.js";

const iconMap = {
  ServerCog: IconServerCog,
  ShieldCheck: IconShieldCheck,
  Code2: IconCode,
};

function getIcon(name) {
  return iconMap[name] || IconServerCog;
}
</script>

<template>
  <section
    id="skills"
    aria-labelledby="toolkit-heading"
    class="relative flex min-h-[100dvh] lg:h-[100dvh] flex-col justify-center pt-16 lg:pb-10 bg-surface"
  >
    <div class="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 lg:py-0">
      <!-- Header -->
      <div class="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5 mb-12 lg:mb-14">
        <div>
          <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 flex items-center gap-2.5">
            <span class="text-accent tnum">05</span>
            <span>Toolkit</span>
          </p>
          <h2
            id="toolkit-heading"
            class="mt-3 font-wide text-[clamp(2rem,1.2rem+2.5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.035em] text-ink"
          >
            Tools of the trade<span class="text-accent">.</span>
          </h2>
        </div>
        <p class="max-w-sm text-[14.5px] text-ink-2 leading-relaxed">
          From Linux kernel-adjacent tooling and routing tables to the browser layer.
        </p>
      </div>

      <!-- 3-column Swiss definition-list layout -->
      <dl class="grid grid-cols-1 md:grid-cols-3 gap-y-12 md:gap-x-12">
        <div
          v-for="cat in profile.technicalSkills"
          :key="cat.id"
          class="relative border-l border-rule pl-6"
        >
          <dt class="flex items-center justify-between gap-3 pb-4 border-b border-rule">
            <span class="flex items-center gap-2.5">
              <component :is="getIcon(cat.icon)" class="w-4 h-4 text-accent" stroke="1.75" />
              <span class="text-[17px] font-semibold tracking-[-0.015em] text-ink">
                {{ cat.title }}
              </span>
            </span>
            <span class="font-mono text-[11px] text-ink-3 tnum">
              {{ cat.count }}
            </span>
          </dt>

          <dd class="mt-6 space-y-6">
            <div v-for="grp in cat.groups" :key="grp.label">
              <p class="font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-3 mb-2.5">
                {{ grp.label }}
              </p>
              <ul class="flex flex-wrap gap-x-5 gap-y-2 text-[16px] leading-relaxed text-ink">
                <li
                  v-for="item in grp.items"
                  :key="item"
                  class="hover:text-accent transition-colors"
                >
                  {{ item }}
                </li>
              </ul>
            </div>
          </dd>
        </div>
      </dl>
    </div>
  </section>
</template>
