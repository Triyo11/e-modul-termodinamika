<script setup lang="ts">
import { PhArrowSquareOut, PhClipboardText, PhFlagCheckered } from "@phosphor-icons/vue";

// Menu Kuis (keputusan pengguna 21 Des 2026): pretest dan posttest dikerjakan di Google Form
// untuk ketiga kelas. Isi tautan formulir di sini setelah formulirnya dibuat;
// selama tautan kosong, kartu menampilkan "Tautan belum tersedia".
const TAUTAN_PRETEST = "";
const TAUTAN_POSTTEST = "";

const daftar = [
  {
    judul: "Pretest",
    keterangan: "Dikerjakan pada awal Pertemuan 1, sebelum mulai belajar.",
    ikon: PhClipboardText,
    warna: "bg-pastel-kuning",
    tautan: TAUTAN_PRETEST,
  },
  {
    judul: "Posttest",
    keterangan: "Dikerjakan pada Pertemuan 6, setelah semua kegiatan belajar selesai.",
    ikon: PhFlagCheckered,
    warna: "bg-pastel-mint",
    tautan: TAUTAN_POSTTEST,
  },
];
</script>

<template>
  <div class="flex-1 px-5 py-6 pb-10 text-ink-900 sm:px-8 lg:px-12">
    <h1 class="mb-2 text-2xl font-bold">Kuis</h1>
    <p class="mb-5 leading-relaxed text-ink-700">
      Soal pretest dan posttest dikerjakan di Google Form. Kerjakan hanya ketika gurumu memintanya.
    </p>
    <ul class="grid gap-5 sm:grid-cols-2">
      <li v-for="k in daftar" :key="k.judul" class="flex flex-col items-start gap-3 rounded-xl bg-surface p-5">
        <span class="flex size-12 items-center justify-center rounded-xl text-teks-gelap" :class="k.warna">
          <component :is="k.ikon" :size="28" weight="bold" aria-hidden="true" />
        </span>
        <h2 class="text-xl font-semibold">{{ k.judul }}</h2>
        <p class="leading-relaxed text-ink-700">{{ k.keterangan }}</p>
        <a
          v-if="k.tautan"
          :href="k.tautan"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 rounded-lg tombol-retro bg-pastel-biru px-4 py-2 text-sm font-semibold"
        >
          Buka {{ k.judul }} <PhArrowSquareOut :size="14" weight="bold" aria-hidden="true" />
        </a>
        <p v-else class="rounded-full bg-ink-100 px-3 py-1 text-sm font-semibold text-ink-600">Tautan belum tersedia</p>
      </li>
    </ul>
  </div>
</template>
