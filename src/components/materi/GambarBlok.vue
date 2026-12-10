<script setup lang="ts">
import MediaKosong from "./MediaKosong.vue";
import { renderTeksCampuran } from "@/lib/mathText";
import type { BlokGambar } from "@/types/kegiatan";

const props = defineProps<{ blok: BlokGambar }>();
const rasioStyle = {
  ...(props.blok.rasio ? { aspectRatio: props.blok.rasio.replace("/", " / ") } : {}),
  ...(props.blok.lebarMaks ? { maxWidth: `${props.blok.lebarMaks}px` } : {}),
};
</script>

<template>
  <figure class="flex flex-col gap-2">
    <div class="bingkai-media overflow-hidden max-h-80 lg:max-h-96 w-full rounded-xl" :class="{ 'mx-auto': blok.lebarMaks }" :style="rasioStyle">
      <img v-if="blok.src" :src="blok.src" :alt="blok.alt" class="h-full w-full object-contain" loading="lazy" />
      <MediaKosong v-else jenis="gambar" :alt="blok.alt" />
    </div>
    <figcaption v-if="blok.caption" class="keterangan-media text-sm text-ink-600">
      <span v-html="renderTeksCampuran(blok.caption)"></span>
      <span v-if="blok.sumber" class="text-ink-500"> (Sumber: {{ blok.sumber }})</span>
    </figcaption>
  </figure>
</template>
