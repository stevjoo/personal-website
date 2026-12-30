<script setup>
import { profile } from "../data/profile.js";

// The tone / glitch layers are clipped to the same silhouette as the photo
const layerVars = { "--portrait": `url("${profile.cutoutAvatar}")` };
</script>

<template>
  <div class="hero-portrait" :style="layerVars">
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
  </div>
</template>
