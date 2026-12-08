<script setup lang="ts">
import { computed } from "vue";
import { PhPlay, PhX } from "@phosphor-icons/vue";
import type { BlokSimulasi } from "@/types/kegiatan";
import { bukaSimulasi, kunciPemicu, panelSimulasi, tutupSimulasi } from "@/lib/panelSimulasi";

// Pengganti tampilan simulasi di dalam materi: langkah kerja untuk bagian ini + tombol pembuka panel.
const props = defineProps<{ blok: BlokSimulasi }>();

const sedangTerbuka = computed(() => panelSimulasi.terbuka && panelSimulasi.pemicu === kunciPemicu(props.blok));

function klik() {
  if (sedangTerbuka.value) tutupSimulasi();
  else bukaSimulasi(props.blok);
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <div v-if="blok.instruksi?.length" class="rounded-xl bg-ink-100 p-4 text-base leading-relaxed text-ink-700">
      <p class="mb-1.5 font-semibold text-ink-800">Langkah kerja</p>
      <ol class="flex list-decimal flex-col gap-1 pl-5 marker:font-semibold marker:text-accent-1">
        <li v-for="(langkah, i) in blok.instruksi" :key="i">{{ langkah }}</li>
      </ol>
    </div>
    <button
      type="button"
      class="tombol-retro inline-flex items-center justify-center gap-2 self-start rounded-lg px-4 py-2.5 font-semibold"
      :class="sedangTerbuka ? 'tombol-retro-netral' : 'bg-pastel-biru'"
      :aria-pressed="sedangTerbuka"
      @click="klik"
    >
      <component :is="sedangTerbuka ? PhX : PhPlay" :size="18" weight="bold" aria-hidden="true" />
      {{ sedangTerbuka ? "Tutup simulasi" : "Buka simulasi" }}
    </button>
    <p class="text-sm text-ink-500">
      Simulasi terbuka di samping atau di bawah layar, jadi kamu bisa mengisi tabel sambil mengamatinya.
    </p>
  </div>
</template>
