<script setup>
import { profile } from "../data/profile.js";
</script>

<template>
  <dl class="w-full border-t border-rule">
    <div
      v-for="fact in profile.keyFacts"
      :key="fact.label"
      class="grid grid-cols-[5.6rem_1fr] items-baseline gap-3 border-b border-rule py-3 lg:py-2.5"
    >
      <dt class="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-3">{{ fact.label }}</dt>
      <dd class="text-[14px] leading-[1.45] lg:text-[13px]">
        <span class="block font-medium text-ink">{{ fact.title }}</span>
        <span v-if="fact.sub" class="block text-[13px] text-ink-2 lg:text-[12px]">{{ fact.sub }}</span>
      </dd>
    </div>
  </dl>
</template>
