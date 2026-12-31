<script setup>
import {
  IconMail,
  IconBrandWhatsapp,
  IconBrandLinkedin,
  IconBrandGithub,
  IconBrandInstagram,
  IconArrowUpRight,
  IconArrowUp,
} from "@tabler/icons-vue";
import { profile } from "../data/profile.js";
import { vGlitch } from "../directives/glitch.js";

const emit = defineEmits(["navigate"]);

const linkedIn = profile.links.find((l) => l.label === "LinkedIn");
const gitHub = profile.links.find((l) => l.label === "GitHub");
const instagram = profile.links.find((l) => l.label === "Instagram");
const whatsApp = profile.links.find((l) => l.label === "WhatsApp");

const socialRows = [
  linkedIn && { ...linkedIn, icon: IconBrandLinkedin },
  gitHub && { ...gitHub, icon: IconBrandGithub },
  instagram && { ...instagram, icon: IconBrandInstagram },
].filter(Boolean);
</script>

<template>
  <section
    id="contact"
    aria-labelledby="contact-heading"
    class="relative flex lg:h-full flex-col justify-between bg-surface border-t border-rule lg:border-t-0 lg:pt-16"
  >
    <div class="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-5 sm:px-8 lg:px-12 py-14 lg:py-8">
      <!-- Top chapter eyebrow -->
      <div class="m-reveal flex items-center justify-between border-b border-rule pb-3.5">
        <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 flex items-center gap-2.5">
          <span class="text-accent tnum">06</span>
          <span>Contact</span>
        </p>
        <span class="font-mono text-[10.5px] text-ink-3 uppercase tracking-[0.06em]">
          {{ profile.location }}
        </span>
      </div>

      <!-- Monumental closing statement -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-12 items-end my-auto py-8">
        <div class="m-reveal lg:col-span-7">
          <h2
            v-glitch:lines
            id="contact-heading"
            class="glitch-head font-wide text-[clamp(2rem,8.5vw,5.4rem)] font-extrabold leading-[0.95] tracking-[-0.038em] text-ink"
          >
            <span class="block">Secure the network.</span>
            <span class="block">Defend the host.</span>
            <span class="block text-accent">Ship the system.</span>
          </h2>

          <p class="mt-5 lg:mt-7 max-w-[46ch] text-[14.5px] lg:text-[16px] leading-[1.65] text-ink-2">
            Open for projects, freelance fullstack work, and cybersecurity collaborations. I usually respond within a day.
          </p>

          <div class="mt-6 lg:mt-7 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
            <a
              :href="`mailto:${profile.email}`"
              class="action-btn action-btn-primary justify-center sm:justify-start"
            >
              <IconMail class="w-4 h-4 shrink-0" stroke="2" />
              <span class="truncate">{{ profile.email }}</span>
            </a>

            <!-- WhatsApp lives here only: it is a way to write, not a profile to visit -->
            <a
              v-if="whatsApp"
              :href="whatsApp.href"
              target="_blank"
              rel="noopener noreferrer"
              class="action-btn justify-center sm:justify-start"
            >
              <IconBrandWhatsapp class="w-4 h-4 text-accent shrink-0" stroke="1.75" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        <!-- Right column: Clean hairline social directory -->
        <div class="m-reveal lg:col-span-5">
          <p class="font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-3 mb-3">
            Elsewhere
          </p>
          <ul class="divide-y divide-rule border-t border-b border-rule">
            <li v-for="row in socialRows" :key="row.label">
              <a
                :href="row.href"
                target="_blank"
                rel="noopener noreferrer"
                class="signal-row group flex items-center justify-between gap-4 py-3.5 text-[14.5px] transition-colors hover:text-accent"
              >
                <span class="flex items-center gap-3 text-ink group-hover:text-accent transition-colors font-medium">
                  <component :is="row.icon" class="w-4 h-4 text-ink-3 group-hover:text-accent transition-colors" stroke="1.75" />
                  <span class="link-draw">{{ row.label }}</span>
                </span>
                <span class="font-mono text-[11px] text-ink-3 group-hover:text-ink transition-colors flex items-center gap-1 min-w-0">
                  <span class="truncate max-w-[140px] sm:max-w-none">{{ row.display }}</span>
                  <IconArrowUpRight class="w-3.5 h-3.5 shrink-0" stroke="1.75" />
                </span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <!-- Minimal grounded footer -->
      <footer class="border-t border-rule pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-[10.5px] text-ink-3 uppercase tracking-[0.05em]">
        <span>© 2026 {{ profile.name }}</span>
        <span class="hidden sm:inline">Stevjo · Network &amp; Security</span>
        <button
          type="button"
          @click="emit('navigate', 'top')"
          class="inline-flex min-h-11 lg:min-h-0 items-center gap-1.5 text-ink-2 hover:text-accent transition-colors cursor-pointer"
        >
          <IconArrowUp class="w-3.5 h-3.5" stroke="1.75" />
          <span>Back to home</span>
        </button>
      </footer>
    </div>
  </section>
</template>
