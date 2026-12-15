<script setup lang="ts">
import { PhClipboardText, PhFlagCheckered } from "@phosphor-icons/vue";

// Menu Kuis (keputusan pengguna 15 Des 2026): tempat soal pretest dan posttest.
// Isinya belum ditentukan, jadi kedua kartu belum dapat dibuka.
const daftar = [
  { judul: "Pretest", keterangan: "Dikerjakan sebelum mulai belajar.", ikon: PhClipboardText, warna: "bg-pastel-kuning" },
  { judul: "Posttest", keterangan: "Dikerjakan setelah semua kegiatan belajar selesai.", ikon: PhFlagCheckered, warna: "bg-pastel-mint" },
];
</script>

<template>
  <div class="flex-1 px-5 py-6 pb-10 text-ink-900 sm:px-8 lg:px-12">
    <h1 class="mb-5 text-2xl font-bold">Kuis</h1>
    <ul class="grid gap-5 sm:grid-cols-2">
      <li v-for="k in daftar" :key="k.judul" class="flex flex-col items-start gap-3 rounded-xl bg-surface p-5">
        <span class="flex size-12 items-center justify-center rounded-xl text-teks-gelap" :class="k.warna">
          <component :is="k.ikon" :size="28" weight="bold" aria-hidden="true" />
        </span>
        <h2 class="text-xl font-semibold">{{ k.judul }}</h2>
        <p class="leading-relaxed text-ink-700">{{ k.keterangan }}</p>
        <p class="rounded-full bg-ink-100 px-3 py-1 text-sm font-semibold text-ink-600">Soal belum tersedia</p>
      </li>
    </ul>
  </div>
</template>
