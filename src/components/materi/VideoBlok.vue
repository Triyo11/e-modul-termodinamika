<script setup lang="ts">
import { computed } from "vue";
import MediaKosong from "./MediaKosong.vue";
import type { BlokVideo } from "@/types/kegiatan";

const props = defineProps<{ blok: BlokVideo }>();
const rasioStyle = { aspectRatio: (props.blok.rasio ?? "16/9").replace("/", " / ") };

// Sematan YouTube mode privasi (youtube-nocookie): tidak menyimpan kuki sebelum video diputar.
const urlYoutube = computed(() => {
  if (!props.blok.youtube) return null;
  const q = new URLSearchParams({ rel: "0", modestbranding: "1", hl: "id", cc_lang_pref: "id" });
  if (props.blok.mulai) q.set("start", String(props.blok.mulai));
  if (props.blok.selesai) q.set("end", String(props.blok.selesai));
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(props.blok.youtube)}?${q}`;
});
</script>

<template>
  <figure class="flex flex-col gap-2">
    <div class="bingkai-media overflow-hidden w-full rounded-xl" :style="rasioStyle">
      <iframe
        v-if="urlYoutube"
        :src="urlYoutube"
        :title="blok.alt"
        class="h-full w-full"
        loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen
      ></iframe>
      <video
        v-else-if="blok.src"
        :src="blok.src"
        :poster="blok.poster ?? undefined"
        :aria-label="blok.alt"
        controls
        playsinline
        preload="metadata"
        class="h-full w-full object-cover"
      ></video>
      <MediaKosong v-else jenis="video" :alt="blok.alt" />
    </div>
    <figcaption v-if="blok.caption" class="keterangan-media text-sm text-ink-600">
      {{ blok.caption }}
      <span v-if="blok.sumber" class="text-ink-500">· {{ blok.sumber }}</span>
    </figcaption>
  </figure>
</template>
