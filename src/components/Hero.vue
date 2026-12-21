<script setup>
import {
  IconArrowDown,
  IconFileText,
  IconBrandLinkedin,
  IconBrandGithub,
  IconBrandWhatsapp,
} from "@tabler/icons-vue";
import { profile } from "../data/profile.js";

const emit = defineEmits(["navigate"]);

const cv = profile.links.find((l) => l.label === "CV");
const linkedIn = profile.links.find((l) => l.label === "LinkedIn");
const gitHub = profile.links.find((l) => l.label === "GitHub");
</script>

<template>
  <section
    id="top"
    aria-labelledby="hero-heading"
    class="relative flex min-h-[100dvh] lg:h-[100dvh] flex-col pt-16 bg-surface"
  >
    <div class="mx-auto grid w-full max-w-[1440px] flex-1 grid-rows-[1fr_auto] px-5 sm:px-8 lg:px-12">
      <!-- Main asymmetric editorial spread -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center py-8 lg:py-0">
        <!-- Left column: eyebrow + strong editorial headline + actions -->
        <div class="lg:col-span-8">
          <p class="font-mono text-[11px] sm:text-[12px] tracking-[0.04em] text-ink-2 flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span class="inline-block size-1.5 bg-accent" aria-hidden="true"></span>
            <span>Network &amp; Security Engineer</span>
            <span class="text-ink-3" aria-hidden="true">·</span>
            <span class="text-ink-3">{{ profile.location }}</span>
          </p>

          <h1
            id="hero-heading"
            class="mt-6 sm:mt-7 max-w-[16ch] text-balance text-[clamp(2.2rem,0.9rem+4.1vw,4.55rem)] font-medium leading-[1.03] tracking-[-0.032em] text-ink"
          >
            I build secure <span class="font-wide font-extrabold">networks</span>, defensive labs, and fullstack web systems.
          </h1>

          <p class="mt-6 max-w-[54ch] text-[15.5px] sm:text-[17px] leading-[1.6] text-ink-2">
            From configuring segmented infrastructure and monitoring Linux endpoints to shipping fast web platforms — built to hold up outside a demo.
          </p>

          <!-- Clean action row -->
          <div class="mt-8 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              @click="emit('navigate', 'projects')"
              class="action-btn action-btn-primary"
            >
              <span>Selected work</span>
              <IconArrowDown class="w-4 h-4" stroke="2" />
            </button>

            <a
              v-if="profile"
              :href="profile.links.find((l) => l.label === 'WhatsApp').href"
              target="_blank"
              rel="noopener noreferrer"
              class="action-btn"
            >
              <IconBrandWhatsapp class="w-4 h-4 text-ink-2" stroke="1.75" />
              <span>Whatsapp</span>
            </a>

            <a
              v-if="linkedIn"
              :href="linkedIn.href"
              target="_blank"
              rel="noopener noreferrer"
              class="action-btn"
              aria-label="LinkedIn"
            >
              <IconBrandLinkedin class="w-4 h-4 text-ink-2" stroke="1.75" />
              <span class="hidden sm:inline">LinkedIn</span>
            </a>

            <a
              v-if="gitHub"
              :href="gitHub.href"
              target="_blank"
              rel="noopener noreferrer"
              class="action-btn"
              aria-label="GitHub"
            >
              <IconBrandGithub class="w-4 h-4 text-ink-2" stroke="1.75" />
              <span class="hidden sm:inline">GitHub</span>
            </a>
          </div>
        </div>

        <!-- Right column: architectural studio portrait plate -->
        <div class="lg:col-span-4 max-w-[340px] lg:max-w-none w-full">
          <div class="relative p-2.5 border border-rule plate-grid">
            <!-- Technical corner ticks matching reference aesthetic -->
            <span aria-hidden="true" class="absolute -left-px -top-px size-3 border-l-[1.5px] border-t-[1.5px] border-ink"></span>
            <span aria-hidden="true" class="absolute -right-px -top-px size-3 border-r-[1.5px] border-t-[1.5px] border-ink"></span>
            <span aria-hidden="true" class="absolute -bottom-px -left-px size-3 border-b-[1.5px] border-l-[1.5px] border-ink"></span>
            <span aria-hidden="true" class="absolute -bottom-px -right-px size-3 border-b-[1.5px] border-r-[1.5px] border-ink"></span>

            <div class="portrait-frame">
              <img :src="profile.avatar" alt="Steven Jonathan portrait" />
            </div>
          </div>

          <div class="mt-2.5 flex items-center justify-between font-mono text-[10.5px] tracking-[0.04em] text-ink-3 uppercase">
            <span>Fig. 01 · Stevjo</span>
            <span>Jakarta, ID</span>
          </div>
        </div>
      </div>

      <!-- Bottom key-facts hairline strip + scroll cue -->
      <div class="border-t border-rule py-5 grid grid-cols-2 lg:grid-cols-12 gap-y-4 gap-x-6 items-end">
        <div
          v-for="fact in profile.keyFacts"
          :key="fact.label"
          class="col-span-1 lg:col-span-2"
        >
          <p class="font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-3">
            {{ fact.label }}
          </p>
          <p class="mt-1.5 text-[13.5px] leading-snug text-ink font-medium">
            {{ fact.title }}
          </p>
          <p v-if="fact.sub" class="text-[12.5px] text-ink-2">
            {{ fact.sub }}
          </p>
        </div>

        <div class="hidden lg:flex lg:col-span-4 justify-end items-center">
          <button
            type="button"
            @click="emit('navigate', 'about')"
            class="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 hover:text-accent transition-colors cursor-pointer"
          >
            <span>Scroll to progress</span>
            <IconArrowDown class="w-3.5 h-3.5 animate-bounce" stroke="1.75" />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
