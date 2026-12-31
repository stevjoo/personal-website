<script setup>
import { onBeforeUnmount, ref } from "vue";
import { profile } from "../data/profile.js";
import { ping } from "../interactions.js";

// The tone / glitch layers are clipped to the same silhouette as the photo
const layerVars = { "--portrait": `url("${profile.cutoutAvatar}")` };

/**
 * Pressing the portrait pings it: rings, a jacket glitch and a reply line. Press too fast
 * and its "firewall" calls it an ICMP flood and drops everything for a moment.
 */
const FLOOD_AT = 8;
const COMBO_MS = 700;
const BLOCK_MS = 2600;
const FACE_END = 42; // % of the height; tears stay below it, on the jacket

const root = ref(null);
const blocked = ref(false);
let seq = 0;
let combo = 0;
let lastPress = 0;
let blockTimer;

const between = (min, max) => min + Math.random() * (max - min);

/** Shifts a few random strips sideways, starting near the pressed height. */
function tear(yPercent, strength, duration) {
  const steps = Math.round(duration / 60);
  root.value.querySelectorAll(".hero-portrait-slice").forEach((slice, layer) => {
    const frames = Array.from({ length: steps }, (_, i) => {
      const height = layer ? between(1, 3) : between(5, 14);
      const y = (i ? between(FACE_END, 84) : yPercent) - height / 2;
      const top = Math.min(Math.max(y, FACE_END), 90 - height);
      return {
        opacity: layer ? 0.85 : 1,
        clipPath: `inset(${top}% 0 ${100 - top - height}% 0)`,
        transform: `translateX(${(i % 2 ? -1 : 1) * between(0.4, 1) * strength}%)`,
        easing: "steps(1)",
      };
    });
    slice.animate([...frames, { opacity: 0 }], { duration });
  });
}

/** Console line that rises from a point. Lives on <body>: the portrait's fade would clip it. */
function say(text, x, y, { alert = false, duration = 950 } = {}) {
  const line = document.createElement("span");
  line.className = alert ? "portrait-log portrait-log-alert" : "portrait-log";
  line.setAttribute("aria-hidden", "true");
  line.textContent = text;
  document.body.append(line);
  const half = line.offsetWidth / 2 + 12;
  line.style.left = `${Math.min(Math.max(x, half), document.documentElement.clientWidth - half)}px`;
  line.style.top = `${y}px`;
  const rise = alert ? 0 : -58;
  line.animate(
    [
      { opacity: 0, transform: "translate(-50%, 0)" },
      { opacity: 1, transform: `translate(-50%, ${rise * 0.4}px)`, offset: 0.12 },
      { opacity: 1, transform: `translate(-50%, ${rise * 0.8}px)`, offset: 0.75 },
      { opacity: 0, transform: `translate(-50%, ${rise}px)` },
    ],
    { duration, easing: "ease-out", fill: "both" },
  ).onfinish = () => line.remove();
}

function onPress(event) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { clientX: x, clientY: y } = event;
  const box = root.value.getBoundingClientRect();
  seq += 1;
  if (blocked.value) return say("request timed out", x + between(-24, 24), y - 34);

  const now = performance.now();
  combo = now - lastPress < COMBO_MS ? combo + 1 : 1;
  lastPress = now;
  ping(x, y);

  if (combo >= FLOOD_AT) {
    combo = 0;
    blocked.value = true;
    tear(60, 9, 720);
    say("ICMP flood detected · action: drop", box.left + box.width / 2, box.top + box.height * 0.56, {
      alert: true,
      duration: BLOCK_MS,
    });
    blockTimer = setTimeout(() => (blocked.value = false), BLOCK_MS);
    return;
  }

  // Each quick press hits a little harder than the last
  tear(((y - box.top) / box.height) * 100, 2.5 + combo * 0.7, 240 + combo * 20);
  root.value.animate([{ scale: 1 }, { scale: 0.988, offset: 0.3 }, { scale: 1 }], {
    duration: 260,
    easing: "ease-out",
  });
  say(`reply: seq=${seq} time=${Math.ceil(between(0, 4))}ms`, x + between(-24, 24), y - 34);
}

onBeforeUnmount(() => clearTimeout(blockTimer));
</script>

<template>
  <div ref="root" class="hero-portrait" :class="{ 'is-blocked': blocked }" :style="layerVars">
    <img
      :src="profile.cutoutAvatar"
      alt="Steven Jonathan (Stevjo), Network Security Engineer based in Jakarta"
      width="960"
      height="1402"
      fetchpriority="high"
      class="hero-portrait-img"
    />
    <div aria-hidden="true" class="hero-portrait-tone"></div>
    <div aria-hidden="true" class="hero-portrait-slice"></div>
    <div aria-hidden="true" class="hero-portrait-slice hero-portrait-slice-accent"></div>
    <div aria-hidden="true" class="hero-portrait-shield"></div>
    <!-- Follows the silhouette, so the empty corners stay click-through -->
    <div aria-hidden="true" class="hero-portrait-hit" @click="onPress"></div>
  </div>
</template>
