<script setup lang="ts">
import { computed } from "vue";
import { renderTeksCampuran } from "@/lib/mathText";
import type { BlokTeks } from "@/types/kegiatan";

const props = defineProps<{ blok: BlokTeks }>();
const html = computed(() => renderTeksCampuran(props.blok.isi));
</script>

<template>
  <div class="flex flex-col gap-2">
    <h3 v-if="blok.subjudul" class="subjudul-materi text-xl font-bold leading-snug text-peran-tahap">{{ blok.subjudul }}</h3>
    <p class="teks-materi font-serif text-body leading-relaxed text-ink-800" v-html="html"></p>
  </div>
</template>
