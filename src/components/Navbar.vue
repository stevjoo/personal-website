<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
import { IconSun, IconMoon } from "@tabler/icons-vue";

const props = defineProps({
  /** Current chapter, shown as the working directory in the prompt */
  path: { type: String, default: "home" },
  /** Content sits behind the header even though the window itself has not scrolled */
  solid: { type: Boolean, default: false },
});

const emit = defineEmits(["navigate"]);

/* ---------- prompt: backspace the old directory, type the new one ---------- */
const DELETE_MS = 26;
const TYPE_MS = 52;
const dirOf = (path) => (path === "home" ? "" : `/${path}`);
const typedDir = ref(dirOf(props.path));
const isTyping = ref(false);
let typeTimer = null;

function typeStep() {
  // Read the target every step, so scrolling past several chapters just retargets
  const target = dirOf(props.path);
  const now = typedDir.value;
  if (now === target) {
    isTyping.value = false;
    return;
  }
  const deleting = !target.startsWith(now);
  typedDir.value = deleting ? now.slice(0, -1) : target.slice(0, now.length + 1);
  typeTimer = setTimeout(typeStep, deleting ? DELETE_MS : TYPE_MS + Math.random() * 30);
}

watch(() => props.path, () => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    typedDir.value = dirOf(props.path);
    return;
  }
  if (isTyping.value) return;
  isTyping.value = true;
  typeStep();
});

const isDark = ref(true);
const hasScrolled = ref(false);

function syncTheme() {
  const root = document.documentElement;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark.value ? "#111729" : "#f2f2ee");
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

async function toggleTheme(event) {
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nextDark = !isDark.value;

  // Instant switch for reduced motion
  if (reduced) {
    isDark.value = nextDark;
    syncTheme();
    return;
  }

  // Smooth expanding radial reveal via View Transitions API when supported
  if (typeof document.startViewTransition === "function") {
    const x = event?.clientX ?? window.innerWidth - 40;
    const y = event?.clientY ?? 32;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      isDark.value = nextDark;
      syncTheme();
    });

    try {
      await transition.ready;
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 560,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    } catch {
      // If animation fails, theme swap already succeeded cleanly
    }
    return;
  }

  // Fallback smooth CSS color fade transition
  root.classList.add("theme-transitioning");
  isDark.value = nextDark;
  syncTheme();
  window.setTimeout(() => {
    root.classList.remove("theme-transitioning");
  }, 480);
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
  clearTimeout(typeTimer);
  window.removeEventListener("scroll", onScroll);
});
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-50 transition-colors duration-300"
    :class="hasScrolled || solid ? 'bg-surface/92 backdrop-blur-md border-b border-rule' : 'bg-transparent border-b border-transparent'"
  >
    <nav
      aria-label="Brand"
      class="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12"
    >
      <!-- Shell prompt: the name is user@host, the working directory follows the chapter -->
      <a
        href="#top"
        @click.prevent="emit('navigate', 'top')"
        class="font-mono inline-flex min-h-11 items-center text-[13px] sm:text-[14px] font-medium text-ink select-none"
        aria-label="Steven Jonathan, back to home"
      >
        <span>steven<span class="text-accent">@</span>jonathan</span>
        <span class="text-ink-3">:~{{ typedDir }}$</span>
        <!-- Like a real terminal, the cursor holds steady while keys are coming in -->
        <span aria-hidden="true" :class="{ 'blink-cursor': !isTyping }" class="ml-2 h-[1.15em] w-[0.55em] bg-accent"></span>
      </a>

      <!-- Minimal theme toggle with smooth icon swap -->
      <button
        type="button"
        @click="toggleTheme"
        :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
        class="relative flex size-10 items-center justify-center text-ink-2 transition-colors hover:text-ink cursor-pointer overflow-hidden"
      >
        <Transition
          mode="out-in"
          enter-active-class="transition duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
          enter-from-class="opacity-0 -rotate-90 scale-75"
          enter-to-class="opacity-100 rotate-0 scale-100"
          leave-active-class="transition duration-180 ease-in"
          leave-from-class="opacity-100 rotate-0 scale-100"
          leave-to-class="opacity-0 rotate-90 scale-75"
        >
          <IconSun v-if="isDark" key="sun" class="w-[18px] h-[18px]" stroke="1.7" />
          <IconMoon v-else key="moon" class="w-[18px] h-[18px]" stroke="1.7" />
        </Transition>
      </button>
    </nav>
  </header>
</template>
