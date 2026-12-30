<script setup>
import {
  IconArrowDown,
  IconFileText,
  IconMail,
  IconBrandWhatsapp,
} from "@tabler/icons-vue";
import { profile } from "../data/profile.js";

const emit = defineEmits(["navigate"]);

const cv = profile.links.find((l) => l.label === "CV");
const whatsApp = profile.links.find((l) => l.label === "WhatsApp");
</script>

<template>
  <section
    id="top"
    aria-labelledby="hero-heading"
    class="relative flex min-h-[100dvh] lg:min-h-0 lg:h-full flex-col pt-16 bg-surface"
  >
    <div class="mx-auto grid w-full max-w-[1440px] flex-1 min-h-0 grid-rows-[1fr_auto] px-5 sm:px-8 lg:px-12">
      <!-- Main asymmetric editorial spread -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center py-6 lg:py-4">
        <!-- Left column: eyebrow + strong editorial headline + actions -->
        <div class="lg:col-span-8">
          <p
            data-intro
            style="--intro-delay: 90ms"
            class="font-mono text-[11px] sm:text-[12px] tracking-[0.04em] text-ink-2 flex flex-wrap items-center gap-x-2.5 gap-y-1"
          >
            <span class="inline-block size-1.5 bg-accent" aria-hidden="true"></span>
            <span>Network &amp; Security Engineer</span>
            <span class="text-ink-3" aria-hidden="true">·</span>
            <span class="text-ink-3">{{ profile.location }}</span>
          </p>

          <h1
            id="hero-heading"
            data-intro
            style="--intro-delay: 160ms"
            class="mt-5 sm:mt-6 max-w-[16ch] text-balance text-[clamp(2.2rem,0.9rem+3.9vw,4.35rem)] font-medium leading-[1.03] tracking-[-0.032em] text-ink"
          >
            I build secure <span class="font-wide font-extrabold">networks</span>, defensive labs, and fullstack web systems.
          </h1>

          <p
            data-intro
            style="--intro-delay: 240ms"
            class="mt-5 max-w-[54ch] text-[15px] sm:text-[16.5px] leading-[1.6] text-ink-2"
          >
            From configuring segmented infrastructure and monitoring Linux endpoints to shipping fast web platforms — built to hold up outside a demo.
          </p>

          <!-- Clean action row: Selected work, CV, Email, WhatsApp -->
          <div
            data-intro
            style="--intro-delay: 320ms"
            class="mt-7 flex flex-wrap items-center gap-2.5"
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
              class="action-btn"
            >
              <IconFileText class="w-4 h-4 text-accent" stroke="1.75" />
              <span>CV</span>
            </a>

            <a
              :href="`mailto:${profile.email}`"
              class="action-btn"
              aria-label="Email Steven Jonathan"
            >
              <IconMail class="w-4 h-4 text-accent" stroke="1.75" />
              <span>Email</span>
            </a>

            <a
              v-if="whatsApp"
              :href="whatsApp.href"
              target="_blank"
              rel="noopener noreferrer"
              class="action-btn"
              aria-label="WhatsApp"
            >
              <IconBrandWhatsapp class="w-4 h-4 text-accent" stroke="1.75" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        <!-- Right column: architectural studio portrait plate -->
        <div
          data-intro-plate
          style="--intro-delay: 210ms"
          class="lg:col-span-4 max-w-[320px] lg:max-w-[360px] xl:max-w-none w-full justify-self-start lg:justify-self-end"
        >
          <div class="relative p-2.5 border border-rule plate-grid">
            <!-- Technical corner ticks -->
            <span aria-hidden="true" class="absolute -left-px -top-px size-3 border-l-[1.5px] border-t-[1.5px] border-ink"></span>
            <span aria-hidden="true" class="absolute -right-px -top-px size-3 border-r-[1.5px] border-t-[1.5px] border-ink"></span>
            <span aria-hidden="true" class="absolute -bottom-px -left-px size-3 border-b-[1.5px] border-l-[1.5px] border-ink"></span>
            <span aria-hidden="true" class="absolute -bottom-px -right-px size-3 border-b-[1.5px] border-r-[1.5px] border-ink"></span>

            <div class="portrait-frame">
              <img :src="profile.avatar" alt="Steven Jonathan portrait" />
            </div>
          </div>

          <div class="mt-2 flex items-center justify-between font-mono text-[10.5px] tracking-[0.04em] text-ink-3 uppercase">
            <span>Fig. 01 · Stevjo</span>
            <span>Jakarta, ID</span>
          </div>
        </div>
      </div>

      <!-- Bottom key-facts hairline strip + scroll cue -->
      <div
        data-intro
        style="--intro-delay: 390ms"
        class="border-t border-rule py-4 grid grid-cols-2 lg:grid-cols-12 gap-y-3 gap-x-6 items-end"
      >
        <div
          v-for="fact in profile.keyFacts"
          :key="fact.label"
          class="col-span-1 lg:col-span-2"
        >
          <p class="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-3">
            {{ fact.label }}
          </p>
          <p class="mt-1 text-[13px] leading-snug text-ink font-medium">
            {{ fact.title }}
          </p>
          <p v-if="fact.sub" class="text-[12px] text-ink-2">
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
