<script setup lang="ts">
import { computed } from "vue";
import { PhQuotes } from "@phosphor-icons/vue";
import type { BlokKutipan } from "@/types/kegiatan";
import { renderTeksCampuran } from "@/lib/mathText";

// Kutipan bunyi hukum atau pernyataan penting: garis tepi neobrutal, aksen koral (warna peran konsep).
const props = defineProps<{ blok: BlokKutipan }>();
const html = computed(() => renderTeksCampuran(props.blok.isi));
</script>

<template>
  <figure class="kutipan relative rounded-xl px-5 py-4 sm:px-7 sm:py-5">
    <PhQuotes :size="40" weight="fill" class="tanda-kutip absolute -top-5 left-4" aria-hidden="true" />
    <figcaption v-if="blok.label" class="mb-1.5 pl-9 text-xs font-bold uppercase tracking-widest text-peran-konsep sm:pl-10">
      {{ blok.label }}
    </figcaption>
    <blockquote class="font-judul text-lg font-semibold leading-relaxed text-ink-900 sm:text-xl" v-html="html"></blockquote>
  </figure>
</template>

<style scoped>
.kutipan {
  background: color-mix(in srgb, var(--color-peran-konsep) 10%, transparent);
  border: 3px solid var(--color-peran-konsep);
  box-shadow: 5px 5px 0 0 var(--color-peran-konsep);
}
.tanda-kutip {
  color: var(--color-peran-konsep);
  background: var(--color-surface, #161616);
  padding: 0 0.2rem;
}
</style>
