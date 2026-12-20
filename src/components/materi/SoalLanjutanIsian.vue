<script setup lang="ts">
import { computed } from "vue";
import { renderTeksCampuran } from "@/lib/mathText";
import { useJawabanTersimpan } from "@/lib/jawabanTersimpan";
import type { SoalLanjutan } from "@/types/kegiatan";

// Soal b, c, dan seterusnya (huruf, karena soal sering memuat penomoran (1), (2) di dalamnya) di dalam satu kotak worksheet isian; jawabannya tersimpan dengan id soal sendiri.
const props = defineProps<{ soal: SoalLanjutan; huruf: string; kegiatanId: string }>();
const jawaban = useJawabanTersimpan<string>(`${props.kegiatanId}:${props.soal.id}`, "");
const pertanyaanHtml = computed(() => renderTeksCampuran(props.soal.pertanyaan));
const petunjukHtml = computed(() => renderTeksCampuran(props.soal.petunjuk ?? ""));
</script>

<template>
  <div class="mt-5 border-t border-ink-200 pt-4">
    <p class="font-medium text-ink-800">
      <span class="mr-1">{{ huruf }}.</span><span v-html="pertanyaanHtml"></span>
    </p>
    <textarea
      v-model="jawaban"
      :rows="soal.baris ?? 3"
      placeholder="Tulis jawabanmu di sini..."
      class="mt-3 w-full resize-y rounded-lg border border-ink-200 p-2.5 text-md text-ink-800 outline-none focus:border-accent"
    ></textarea>
    <details v-if="soal.petunjuk" class="mt-2 text-sm text-ink-500">
      <summary class="cursor-pointer select-none">Petunjuk</summary>
      <p class="mt-1" v-html="petunjukHtml"></p>
    </details>
  </div>
</template>
