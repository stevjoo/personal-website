<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { IconSun, IconMoon, IconArrowUpRight } from "@tabler/icons-vue";
import { profile } from "../data/profile.js";

defineProps({
  activeChapter: {
    type: String,
    default: "top",
  },
});

const emit = defineEmits(["navigate"]);

const navItems = [
  { id: "about", label: "About" },
  { id: "work", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Toolkit" },
  { id: "contact", label: "Contact" },
];

const cvLink = profile.links.find((l) => l.label === "CV");

const isDark = ref(true);
const menuOpen = ref(false);
const hasScrolled = ref(false);

function syncTheme() {
  const root = document.documentElement;
  if (isDark.value) {
    root.classList.add("dark");
    root.style.colorScheme = "dark";
    try { localStorage.setItem("theme", "dark"); } catch {}
  } else {
    root.classList.remove("dark");
    root.style.colorScheme = "light";
    try { localStorage.setItem("theme", "light"); } catch {}
  }
}

function toggleTheme() {
  isDark.value = !isDark.value;
  syncTheme();
}

function handleNav(id) {
  menuOpen.value = false;
  emit("navigate", id);
}

function onScroll() {
  hasScrolled.value = window.scrollY > 18;
}

watch(menuOpen, (val) => {
  document.body.style.overflow = val ? "hidden" : "";
});

onMounted(() => {
  isDark.value = document.documentElement.classList.contains("dark");
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
  document.body.style.overflow = "";
});
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-50 transition-colors duration-300"
    :class="hasScrolled ? 'bg-surface/92 backdrop-blur-md border-b border-rule' : 'bg-transparent border-b border-transparent'"
  >
    <nav
      aria-label="Main"
      class="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12"
    >
      <!-- Brand (left, matching reference) -->
      <button
        type="button"
        @click="handleNav('top')"
        class="font-wide inline-flex min-h-11 items-center gap-0.5 text-[16px] sm:text-[17px] font-extrabold tracking-[-0.025em] text-ink cursor-pointer select-none"
        aria-label="Steven Jonathan — Back to cover"
      >
        <span>Steven Jonathan</span>
        <span class="text-accent">.</span>
      </button>

      <!-- Desktop links (right, ultra-clean like reference) -->
      <div class="hidden md:flex items-center gap-6">
        <ul class="flex items-center gap-6 text-[13.5px] font-medium">
          <li v-for="item in navItems" :key="item.id">
            <button
              type="button"
              @click="handleNav(item.id)"
              class="inline-flex min-h-11 items-center transition-colors cursor-pointer"
              :class="activeChapter === item.id || (item.id === 'work' && activeChapter === 'orgs')
                ? 'text-ink'
                : 'text-ink-2 hover:text-ink'"
            >
              <span
                class="link-draw"
                :class="activeChapter === item.id || (item.id === 'work' && activeChapter === 'orgs')
                  ? 'is-active link-draw-accent'
                  : ''"
              >
                {{ item.label }}
              </span>
            </button>
          </li>
        </ul>

        <span aria-hidden="true" class="h-4 w-px bg-rule"></span>

        <a
          v-if="cvLink"
          :href="cvLink.href"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex min-h-11 items-center gap-1 text-[13.5px] font-medium text-ink transition-colors hover:text-accent"
        >
          <span class="link-draw">CV</span>
          <IconArrowUpRight class="w-3.5 h-3.5 text-ink-3" />
        </a>

        <button
          type="button"
          @click="toggleTheme"
          :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
          class="flex size-10 items-center justify-center text-ink-2 transition-colors hover:text-ink cursor-pointer"
        >
          <IconSun v-if="isDark" class="w-[18px] h-[18px]" stroke="1.7" />
          <IconMoon v-else class="w-[18px] h-[18px]" stroke="1.7" />
        </button>
      </div>

      <!-- Mobile controls -->
      <div class="flex items-center gap-1 md:hidden">
        <button
          type="button"
          @click="toggleTheme"
          :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
          class="flex size-11 items-center justify-center text-ink-2 transition-colors hover:text-ink"
        >
          <IconSun v-if="isDark" class="w-[18px] h-[18px]" stroke="1.7" />
          <IconMoon v-else class="w-[18px] h-[18px]" stroke="1.7" />
        </button>
        <button
          type="button"
          :aria-expanded="menuOpen"
          aria-controls="mobile-menu"
          :aria-label="menuOpen ? 'Close menu' : 'Open menu'"
          @click="menuOpen = !menuOpen"
          class="flex size-11 flex-col items-center justify-center gap-[6px] text-ink"
        >
          <span
            aria-hidden="true"
            class="h-[1.5px] w-5 bg-current transition-transform duration-200"
            :class="menuOpen ? 'translate-y-[3.75px] rotate-45' : ''"
          ></span>
          <span
            aria-hidden="true"
            class="h-[1.5px] w-5 bg-current transition-transform duration-200"
            :class="menuOpen ? '-translate-y-[3.75px] -rotate-45' : ''"
          ></span>
        </button>
      </div>
    </nav>

  </header>

  <!-- Mobile full-width minimal drawer -->
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-250 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="menuOpen"
        id="mobile-menu"
        class="fixed inset-x-0 top-16 bottom-0 z-40 bg-surface md:hidden overflow-y-auto border-t border-rule"
      >
        <div class="flex flex-col justify-between min-h-full px-6 py-8">
          <ul class="divide-y divide-rule border-b border-rule">
            <li v-for="(item, idx) in navItems" :key="item.id">
              <button
                type="button"
                @click="handleNav(item.id)"
                class="flex w-full items-baseline justify-between py-5 text-left"
              >
                <span
                  class="font-wide text-2xl font-bold tracking-[-0.02em]"
                  :class="activeChapter === item.id || (item.id === 'work' && activeChapter === 'orgs') ? 'text-accent' : 'text-ink'"
                >
                  {{ item.label }}
                </span>
                <span class="font-mono text-[11px] text-ink-3 tnum">
                  0{{ idx + 1 }}
                </span>
              </button>
            </li>
          </ul>

          <div class="pt-8 flex flex-col gap-3">
            <a
              v-if="cvLink"
              :href="cvLink.href"
              target="_blank"
              rel="noopener noreferrer"
              class="action-btn action-btn-primary justify-center"
            >
              <span>Download CV</span>
              <IconArrowUpRight class="w-4 h-4" />
            </a>
            <p class="font-mono text-[11px] text-ink-3 text-center pt-2">
              {{ profile.location }}
            </p>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
