<script setup lang="ts">
import { computed, type Component } from "vue";
import { renderTeksCampuran } from "@/lib/mathText";
import type { BlokCallout } from "@/types/kegiatan";
import { PhWarning, PhPushPin, PhLightbulb } from "@phosphor-icons/vue";

const props = defineProps<{ blok: BlokCallout }>();
const html = computed(() => renderTeksCampuran(props.blok.isi));

// Catatan di dalam kotak pembahasan: garis kiri dan ikon berwarna pastel sesuai jenis catatan.
type Gaya = { ikon: Component; warna: string; label: string };
const INGAT: Gaya = { ikon: PhPushPin, warna: "var(--color-pastel-biru)", label: "Ingat" };
const daftarGaya: Record<string, Gaya> = {
  "hati-hati": { ikon: PhWarning, warna: "var(--color-pastel-peach)", label: "Hati-hati" },
  ingat: INGAT,
  tahukah: { ikon: PhLightbulb, warna: "var(--color-pastel-kuning)", label: "Tahukah kamu" },
};
const gaya = computed<Gaya>(() => daftarGaya[props.blok.gaya] ?? INGAT);
</script>

<template>
  <aside class="catatan flex gap-3 rounded-lg p-4" :style="{ '--warna-catatan': gaya.warna }">
    <component :is="gaya.ikon" :size="22" weight="bold" class="mt-0.5 shrink-0" :style="{ color: gaya.warna }" />
    <div class="min-w-0">
      <p class="font-bold" :style="{ color: gaya.warna }">
        <span class="sr-only">{{ gaya.label }}: </span>{{ blok.judul ?? gaya.label }}
      </p>
      <p class="mt-1 text-base leading-relaxed text-ink-800" v-html="html"></p>
    </div>
  </aside>
</template>

<style scoped>
.catatan {
  border-left: 4px solid var(--warna-catatan);
  background-color: color-mix(in srgb, var(--warna-catatan) 9%, transparent);
}
</style>
