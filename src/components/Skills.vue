<script setup>
import { IconServerCog, IconShieldCheck, IconCode } from "@tabler/icons-vue";
import { profile } from "../data/profile.js";
import { vGlitch } from "../directives/glitch.js";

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
    class="relative flex lg:h-full flex-col justify-center bg-surface border-t border-rule lg:border-t-0 lg:pt-16"
  >
    <div class="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 py-14 lg:py-0">
      <!-- Header -->
      <div class="m-reveal flex flex-wrap items-end justify-between gap-3 border-b border-rule pb-4 mb-8 lg:mb-14">
        <div>
          <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 flex items-center gap-2.5">
            <span class="text-accent tnum">05</span>
            <span>Toolkit</span>
          </p>
          <h2
            v-glitch:columns
            id="toolkit-heading"
            class="glitch-head mt-2.5 font-wide text-[clamp(1.85rem,1.2rem+2.5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.035em] text-ink"
          >
            Tools of the trade<span class="text-accent">.</span>
          </h2>
        </div>
        <p class="max-w-sm text-[13.5px] lg:text-[14.5px] text-ink-2 leading-relaxed">
          From Linux kernel-adjacent tooling and routing tables to the browser layer.
        </p>
      </div>

      <!-- Mobile: label / tools spec sheet | Desktop: 3-column Swiss definition list -->
      <dl class="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-y-12 md:gap-x-10 lg:gap-x-12">
        <div
          v-for="cat in profile.technicalSkills"
          :key="cat.id"
          class="m-reveal relative md:border-l md:border-rule md:pl-6"
        >
          <dt class="flex items-center justify-between gap-3 pb-3.5 border-b border-rule">
            <span class="flex items-center gap-2.5">
              <component :is="getIcon(cat.icon)" class="w-4 h-4 text-accent shrink-0" stroke="1.75" />
              <span class="text-[16px] lg:text-[17px] font-semibold tracking-[-0.015em] text-ink">
                {{ cat.title }}
              </span>
            </span>
            <span class="font-mono text-[10.5px] text-ink-3 tnum">
              {{ cat.count }}
            </span>
          </dt>

          <dd class="md:mt-5 md:space-y-5">
            <div
              v-for="grp in cat.groups"
              :key="grp.label"
              class="grid grid-cols-[7rem_1fr] items-baseline gap-3 border-b border-rule py-3 md:block md:border-0 md:py-0"
            >
              <p class="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-3 md:mb-2">
                {{ grp.label }}
              </p>
              <ul class="flex flex-wrap gap-x-4 gap-y-0.5 md:gap-x-5 md:gap-y-2 text-[15px] md:text-[16px] leading-relaxed text-ink">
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
