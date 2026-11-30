<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { kodeIndikatorBlok, namaIndikator } from "@/lib/indikator";

// Penanda indikator yang dilatih sebuah tugas. Untuk sementara hanya tampil di mode guru (?guru=1).
const props = defineProps<{ blok: unknown }>();
const route = useRoute();
const modeGuru = computed(() => route.query.guru !== undefined);
const kode = computed(() => kodeIndikatorBlok(props.blok));
</script>

<template>
  <ul v-if="modeGuru && kode.length" class="flex flex-wrap gap-1.5" aria-label="Indikator yang dilatih">
    <li
      v-for="k in kode"
      :key="k"
      class="penanda rounded-md border px-2 py-0.5 text-xs font-semibold"
      :class="k.startsWith('BK') ? 'penanda-bk' : 'penanda-li'"
      :title="k.startsWith('BK') ? 'Berpikir kritis' : 'Literasi informasi'"
    >
      {{ k.startsWith("BK") ? "Berpikir kritis" : "Literasi informasi" }} · {{ k }} {{ namaIndikator[k] ?? "" }}
    </li>
  </ul>
</template>

<style scoped>
.penanda-bk {
  color: var(--color-pastel-pink);
  border-color: color-mix(in srgb, var(--color-pastel-pink) 55%, transparent);
  background-color: color-mix(in srgb, var(--color-pastel-pink) 10%, transparent);
}
.penanda-li {
  color: var(--color-pastel-biru);
  border-color: color-mix(in srgb, var(--color-pastel-biru) 55%, transparent);
  background-color: color-mix(in srgb, var(--color-pastel-biru) 10%, transparent);
}
</style>
