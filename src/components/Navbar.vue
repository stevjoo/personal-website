<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { IconSun, IconMoon } from "@tabler/icons-vue";

const emit = defineEmits(["navigate"]);

const isDark = ref(true);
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

function onScroll() {
  hasScrolled.value = window.scrollY > 18;
}

onMounted(() => {
  isDark.value = document.documentElement.classList.contains("dark");
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
});
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-50 transition-colors duration-300"
    :class="hasScrolled ? 'bg-surface/92 backdrop-blur-md border-b border-rule' : 'bg-transparent border-b border-transparent'"
  >
    <nav
      aria-label="Brand"
      data-intro="nav"
      style="--intro-delay: 40ms"
      class="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12"
    >
      <!-- Name only (kept clean on top, navigation lives in bottom bar) -->
      <button
        type="button"
        @click="emit('navigate', 'top')"
        class="font-wide inline-flex min-h-11 items-center gap-0.5 text-[16px] sm:text-[17px] font-extrabold tracking-[-0.025em] text-ink cursor-pointer select-none"
        aria-label="Steven Jonathan — Back to cover"
      >
        <span>Steven Jonathan</span>
        <span class="text-accent">.</span>
      </button>

      <!-- Minimal theme toggle -->
      <button
        type="button"
        @click="toggleTheme"
        :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
        class="flex size-10 items-center justify-center text-ink-2 transition-colors hover:text-ink cursor-pointer"
      >
        <IconSun v-if="isDark" class="w-[18px] h-[18px]" stroke="1.7" />
        <IconMoon v-else class="w-[18px] h-[18px]" stroke="1.7" />
      </button>
    </nav>
  </header>
</template>
