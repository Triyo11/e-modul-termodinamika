<script setup lang="ts">
import { PhArrowSquareOut, PhSealQuestion } from "@phosphor-icons/vue";
import { useJawabanTersimpan } from "@/lib/jawabanTersimpan";
import type { BlokKlaimUji } from "@/types/kegiatan";

const props = defineProps<{ blok: BlokKlaimUji; kegiatanId: string }>();

/** Penilaian per sumber per aspek, mis. { s1: { penulis: "Ya" } }. */
const penilaian = useJawabanTersimpan<Record<string, Record<string, string>>>(
  `${props.kegiatanId}:${props.blok.id}`,
  {},
);

/** Isian teks per sumber per aspek, mis. { s1: { penulis: "Auto2000, diler resmi" } }. */
const isian = useJawabanTersimpan<Record<string, Record<string, string>>>(
  `${props.kegiatanId}:${props.blok.id}:isian`,
  {},
);

function tulis(sumberId: string, aspekId: string, teks: string) {
  isian.value = {
    ...isian.value,
    [sumberId]: { ...isian.value[sumberId], [aspekId]: teks },
  };
}

function nilai(sumberId: string, aspekId: string, pilihan: string) {
  penilaian.value = {
    ...penilaian.value,
    [sumberId]: { ...penilaian.value[sumberId], [aspekId]: pilihan },
  };
}

function tanggal(t?: string) {
  if (!t) return "";
  return new Date(t).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}
</script>

<template>
  <div class="flex flex-col gap-4 rounded-xl border border-accent-1/30 bg-accent-1/5 p-4">
    <div class="flex gap-3">
      <PhSealQuestion :size="32" class="shrink-0 text-accent-1" weight="bold" />
      <div>
        <p class="text-xs font-semibold uppercase tracking-wide text-accent-1">Uji klaim</p>
        <p class="font-semibold text-ink-900">“{{ blok.klaim }}”</p>
        <!-- <p v-if="blok.konteks" class="mt-1 text-sm text-ink-600">{{ blok.konteks }}</p> -->
      </div>
    </div>

    <div v-for="s in blok.sumber" :key="s.id" class="flex flex-col gap-3 rounded-lg border border-ink-200 bg-surface p-3">
      <div class="flex flex-col gap-0.5">
        <span class="text-xs font-semibold uppercase text-ink-500">Sumber {{ s.id }}</span>
        <a
          :href="s.url"
          target="_blank"
          rel="noopener"
          class="inline-flex items-center gap-1 font-medium text-accent-1 underline underline-offset-2"
        >
          {{ s.judul }} <PhArrowSquareOut :size="14" />
        </a>
        <span class="text-xs text-ink-500">
          {{ s.penerbit }}<template v-if="s.penulis"> · {{ s.penulis }}</template>
          <template v-if="s.tanggal"> · {{ tanggal(s.tanggal) }}</template>
          <template v-if="s.tanggalPembaruan"> (diperbarui {{ tanggal(s.tanggalPembaruan) }})</template>
        </span>
        <!-- <span v-if="s.jenis" class="text-xs text-ink-500">
          {{ s.jenis }}<template v-if="s.bahasa"> · Bahasa {{ s.bahasa }}</template>
        </span> -->
      </div>

      <div v-for="p in blok.daftarPeriksa" :key="p.id" class="flex flex-col gap-1.5 border-t border-ink-100 pt-2">
        <template v-if="p.isian">
          <label :for="`${blok.id}-${s.id}-${p.id}`" class="text-sm text-ink-800">
            <span class="font-semibold">{{ p.aspek }}.</span> {{ p.isian }}
          </label>
          <textarea
            :id="`${blok.id}-${s.id}-${p.id}`"
            :value="isian[s.id]?.[p.id] ?? ''"
            rows="2"
            placeholder="Tulis temuanmu dari sumber ini..."
            class="w-full resize-y rounded-lg border border-ink-200 p-2 text-sm text-ink-800 outline-none focus:border-accent"
            @input="tulis(s.id, p.id, ($event.target as HTMLTextAreaElement).value)"
          ></textarea>
          <p class="text-sm text-ink-800">{{ p.pertanyaan }}</p>
        </template>
        <p v-else class="text-sm text-ink-800">
          <span class="font-semibold">{{ p.aspek }}.</span> {{ p.pertanyaan }}
        </p>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="opsi in blok.pilihanPenilaian"
            :key="opsi"
            type="button"
            class="rounded-lg tombol-retro tombol-retro-kecil px-3 py-1 text-sm"
            :class="
              penilaian[s.id]?.[p.id] === opsi
                ? 'bg-accent-1'
                : 'tombol-retro-netral'
            "
            @click="nilai(s.id, p.id, opsi)"
          >
            {{ opsi }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
