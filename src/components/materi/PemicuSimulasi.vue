<script setup lang="ts">
import { computed, inject, toRaw } from "vue";
import { PhArrowSquareOut } from "@phosphor-icons/vue";
import type { BlokSimulasi } from "@/types/kegiatan";
import { kegiatanKey } from "@/lib/tabelIsian";
import { nomorWorksheetKey } from "@/lib/worksheet";
import { bukaPanelSimulasi, kunciPercobaan } from "@/lib/panelSimulasi";

// Kartu penunjuk di alur materi: simulasi dan student e-worksheet-nya ada di panel simulasi.
// sematkan: hanya tombol (dengan keterangan kecil), dipasang di dalam kotak paragraf.
const props = defineProps<{ blok: BlokSimulasi; sematkan?: boolean }>();
const kegiatan = inject(kegiatanKey, null);
const nomorWorksheet = inject(nomorWorksheetKey, null);

const layar = computed(() => kegiatan?.value.layar.find((l) => l.blok.some((b) => toRaw(b) === toRaw(props.blok))));

// Rentang nomor student e-worksheet yang ada di panel, mis. "1.10–1.12".
const rentang = computed(() => {
  const ids = new Set(props.blok.lembarKerja ?? []);
  const nomor = (layar.value?.blok ?? [])
    .filter((b) => "id" in b && typeof b.id === "string" && ids.has(b.id))
    .map((b) => nomorWorksheet?.value.get(toRaw(b)))
    .filter((n): n is string => !!n);
  if (!nomor.length) return "";
  return nomor.length === 1 ? nomor[0]! : `${nomor[0]}–${nomor[nomor.length - 1]}`;
});
</script>

<template>
  <div
    v-if="sematkan"
    class="-mt-2 flex flex-wrap items-center gap-x-4 gap-y-2"
    :data-percobaan="layar ? kunciPercobaan(layar.id) : undefined"
  >
    <button
      type="button"
      class="tombol-retro inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-pastel-biru px-4 py-2.5 font-semibold"
      @click="layar && bukaPanelSimulasi(kunciPercobaan(layar.id))"
    >
      <PhArrowSquareOut :size="18" weight="bold" aria-hidden="true" /> Buka simulasi
    </button>
    <p class="text-sm leading-snug text-ink-600">
      Langkah kerja<template v-if="rentang"> dan Student e-Worksheet {{ rentang }}</template> ada di panel simulasi.
    </p>
  </div>
  <div v-else class="flex flex-col gap-3 sm:flex-row sm:items-center" :data-percobaan="layar ? kunciPercobaan(layar.id) : undefined">
    <p class="flex-1 text-base leading-relaxed text-ink-700">
      Langkah kerja, simulasi<template v-if="rentang">, dan Student e-Worksheet {{ rentang }}</template>
      ada di panel simulasi.
    </p>
    <button
      type="button"
      class="tombol-retro inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-pastel-biru px-4 py-2.5 font-semibold sm:self-auto"
      @click="layar && bukaPanelSimulasi(kunciPercobaan(layar.id))"
    >
      <PhArrowSquareOut :size="18" weight="bold" aria-hidden="true" /> Buka simulasi
    </button>
  </div>
</template>
