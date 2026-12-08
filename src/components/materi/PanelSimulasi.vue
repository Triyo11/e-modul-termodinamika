<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, type Component } from "vue";
import { PhCaretDown, PhCaretUp, PhCursorClick, PhX } from "@phosphor-icons/vue";
import SimulasiDifusi from "@/components/simulasi/SimulasiDifusi.vue";
import SimulasiEfekRumahKaca from "@/components/simulasi/SimulasiEfekRumahKaca.vue";
import SimulasiEnergiTermal from "@/components/simulasi/SimulasiEnergiTermal.vue";
import SimulasiPartikelGas from "@/components/simulasi/SimulasiPartikelGas.vue";
import type { IdWidgetSimulasi } from "@/types/kegiatan";
import { panelSimulasi, tutupSimulasi } from "@/lib/panelSimulasi";

const petaWidget: Record<IdWidgetSimulasi, Component> = {
  "partikel-gas": SimulasiPartikelGas,
  difusi: SimulasiDifusi,
  "energi-termal": SimulasiEnergiTermal,
  "efek-rumah-kaca": SimulasiEfekRumahKaca,
};

// HP: panel bisa diperbesar (hampir layar penuh) atau dikembalikan ke separuh layar.
const besar = ref(false);
// Langkah kerja di panel terbuka otomatis hanya di laptop; di HP sudah terlihat di materi.
const langkahTerbuka = window.matchMedia("(min-width: 1024px)").matches;

function saatTombol(e: KeyboardEvent) {
  if (e.key === "Escape" && panelSimulasi.terbuka) tutupSimulasi();
}
onMounted(() => window.addEventListener("keydown", saatTombol));
onBeforeUnmount(() => window.removeEventListener("keydown", saatTombol));
</script>

<template>
  <aside
    v-show="panelSimulasi.terbuka"
    class="panel-simulasi kotak-simulasi fixed z-40 flex flex-col"
    :class="{ 'panel-besar': besar }"
    :aria-label="panelSimulasi.judul"
  >
    <header class="kepala-simulasi flex shrink-0 items-center gap-3 px-4 py-2.5">
      <span class="flex min-w-0 flex-1 flex-col leading-tight">
        <span class="flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest">
          <PhCursorClick :size="13" weight="bold" /> Simulasi interaktif
        </span>
        <span class="font-judul truncate font-extrabold">{{ panelSimulasi.judul }}</span>
      </span>
      <button
        type="button"
        class="tombol-retro tombol-retro-kecil flex size-9 shrink-0 items-center justify-center rounded-lg bg-ink-900 text-teks-gelap lg:hidden"
        style="--tr-tepi: var(--color-teks-gelap)"
        :aria-label="besar ? 'Perkecil panel simulasi' : 'Perbesar panel simulasi'"
        :title="besar ? 'Perkecil' : 'Perbesar'"
        @click="besar = !besar"
      >
        <component :is="besar ? PhCaretDown : PhCaretUp" :size="18" weight="bold" />
      </button>
      <button
        type="button"
        class="tombol-retro tombol-retro-kecil flex size-9 shrink-0 items-center justify-center rounded-lg bg-ink-900 text-teks-gelap"
        style="--tr-tepi: var(--color-teks-gelap)"
        aria-label="Tutup simulasi"
        title="Tutup simulasi (Esc)"
        @click="tutupSimulasi"
      >
        <PhX :size="18" weight="bold" />
      </button>
    </header>

    <div class="isi-simulasi flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-4">
      <details v-if="panelSimulasi.instruksi.length" class="langkah-panel rounded-xl bg-ink-100 px-4 py-3 text-sm leading-relaxed text-ink-700" :open="langkahTerbuka">
        <summary class="cursor-pointer font-semibold text-ink-800">Langkah kerja</summary>
        <ol class="mt-1.5 flex list-decimal flex-col gap-1 pl-5 marker:font-semibold marker:text-accent-1">
          <li v-for="(langkah, i) in panelSimulasi.instruksi" :key="i">{{ langkah }}</li>
        </ol>
      </details>
      <!-- Semua widget yang pernah dibuka tetap hidup; hanya yang aktif yang tampil. -->
      <div v-for="w in panelSimulasi.dimuat" v-show="w === panelSimulasi.widget" :key="w">
        <component :is="petaWidget[w]" />
      </div>
    </div>
  </aside>
</template>

<style scoped>
/* HP dan tablet: panel bawah setinggi kira-kira separuh layar. */
.panel-simulasi {
  left: 0.5rem;
  right: 0.5rem;
  bottom: 0.5rem;
  height: var(--tinggi-panel-sim);
  transition: height 0.2s;
}
.panel-simulasi.panel-besar {
  height: calc(100dvh - 1rem);
}
/* Laptop: panel samping kanan setinggi layar. */
@media (min-width: 1024px) {
  .panel-simulasi {
    left: auto;
    top: 0.75rem;
    right: 0.75rem;
    bottom: 0.75rem;
    height: auto;
    width: var(--lebar-panel-sim);
  }
}
</style>
