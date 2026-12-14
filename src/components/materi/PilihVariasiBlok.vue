<script setup lang="ts">
import type { BlokPilihVariasi } from "@/types/kegiatan";
import { useVariasiTerpilih } from "@/lib/variasi";
import { renderTeksCampuran } from "@/lib/mathText";

/**
 * Tombol pemilih variasi rancangan. Blok lain yang bertanda `variasi` mengikuti pilihan ini,
 * jadi setiap kelompok hanya melihat kartu tugas variasinya sendiri. Penganalisis dapat berpindah variasi.
 */
const props = defineProps<{ blok: BlokPilihVariasi; kegiatanId: string }>();
const terpilih = useVariasiTerpilih(props.kegiatanId);
</script>

<template>
  <div class="kotak-variasi flex flex-col gap-3" role="group" :aria-label="blok.judul ?? 'Pilih variasi rancangan'">
    <p class="font-judul text-lg font-bold">{{ blok.judul ?? "Pilih variasi kelompokmu" }}</p>
    <p v-if="blok.petunjuk" class="text-sm text-ink-600" v-html="renderTeksCampuran(blok.petunjuk)"></p>
    <div class="grid gap-3 sm:grid-cols-3">
      <button
        v-for="p in blok.pilihan"
        :key="p.kode"
        type="button"
        class="pilihan-variasi flex flex-col items-start gap-1 rounded-xl p-3 text-left"
        :class="{ 'pilihan-aktif': terpilih === p.kode }"
        :aria-pressed="terpilih === p.kode"
        @click="terpilih = p.kode"
      >
        <span class="text-xs font-extrabold uppercase tracking-wide">Variasi {{ p.kode }}</span>
        <span class="font-judul font-bold leading-snug">{{ p.nama }}</span>
        <span v-if="p.ringkas" class="text-xs text-ink-600">{{ p.ringkas }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.kotak-variasi {
  border: 2px solid var(--color-ink-200);
  border-radius: 1rem;
  padding: 1rem;
  background: var(--color-surface);
}
.pilihan-variasi {
  border: 2px solid var(--color-ink-300);
  color: var(--color-ink-900);
  background: var(--color-ink-50);
}
.pilihan-variasi:hover {
  border-color: var(--color-ink-500);
}
.pilihan-variasi:focus-visible {
  outline: 3px solid var(--color-brand-dark);
  outline-offset: 2px;
}
.pilihan-aktif {
  border-color: var(--color-peran-tahap);
  box-shadow: inset 0 0 0 1px var(--color-peran-tahap);
}
.pilihan-aktif > span:first-child {
  color: var(--color-peran-tahap);
}
</style>
