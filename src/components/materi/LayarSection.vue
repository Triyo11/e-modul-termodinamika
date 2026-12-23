<script setup lang="ts">
import { computed, inject, toRaw } from "vue";
import { useRoute } from "vue-router";
import BlokRenderer from "./BlokRenderer.vue";
import RangkumanBlok from "./RangkumanBlok.vue";
import { kegiatanKey } from "@/lib/tabelIsian";
import { nomorWorksheetKey } from "@/lib/worksheet";
import { idDiPanel } from "@/lib/panelSimulasi";
import type { Blok, Layar } from "@/types/kegiatan";
import { warnaTahap } from "@/lib/tahap.ts";
import { useVariasiTerpilih } from "@/lib/variasi";
import { tampilDiVersi, useVersi } from "@/lib/versi";
import { useJawabanTersimpan } from "@/lib/jawabanTersimpan";
import { sumberSyarat, syaratTerpenuhi } from "@/lib/kunciBagian";
import { PhLockSimple } from "@phosphor-icons/vue";

const props = defineProps<{
  layar: Layar;
  kegiatanId: string;
}>();

const kegiatan = inject(kegiatanKey, null);
// Blok bertanda variasi hanya tampil jika variasinya sedang dipilih (lihat PilihVariasiBlok).
const variasi = useVariasiTerpilih(props.kegiatanId);
const versi = useVersi();
const nomorWorksheet = inject(nomorWorksheetKey, null);

// Panduan guru boleh merujuk blok dengan {id}, mis. "{lkpd-1-12}" atau "{r1-4}".
// Rujukan diganti nomor yang tampil ke murid, mis. "Student e-Worksheet 1.11".
const nomorPerId = computed(() => {
  const peta = new Map<string, string>();
  for (const l of kegiatan?.value.layar ?? []) {
    for (const b of l.blok) {
      const no = nomorWorksheet?.value.get(toRaw(b));
      if (!no) continue;
      if ("id" in b && b.id) peta.set(b.id, no);
      if (b.tipe === "tugas-rancangan" || b.tipe === "tugas-rancangan-lanjutan")
        for (const s of b.langkah) peta.set(s.id, no);
    }
  }
  return peta;
});
function teksPanduan(teks: string) {
  return teks.replace(/\{([\w-]+)\}/g, (asli, id: string) => {
    const no = nomorPerId.value.get(id);
    return no ? `Student e-Worksheet ${no}` : asli;
  });
}

// ---------- Pengelompokan blok ----------
// Blok materi pembahasan yang berurutan (teks, foto, video, animasi, tabel, rumus, contoh, callout)
// dikumpulkan dalam satu kotak pembahasan. Blok lain (worksheet, simulasi, kuis, dsb.) berdiri sendiri.
const TIPE_PEMBAHASAN = new Set<Blok["tipe"]>(["teks", "gambar", "video", "animasi", "tabel", "rumus", "contoh", "callout", "kutipan"]);
type Kelompok = { pembahasan: boolean; blok: Blok[]; rangkumanSetelah: boolean; tutup?: boolean };

// Nomor soal kuis di tahap Evaluasi Pemahaman (penilaian autentik), urut sesuai kemunculan di layar.
const nomorSoal = computed(() => {
  const peta = new Map<Blok, number>();
  if (props.layar.tahap !== "penilaian-autentik") return peta;
  let n = 0;
  for (const b of props.layar.blok) if (b.tipe === "kuis") peta.set(b, ++n);
  return peta;
});

// Mode guru: buka halaman dengan ?guru=1 agar panduan guru tampil.
const route = useRoute();
const modeGuru = computed(() => route.query.guru !== undefined);

// ---------- Bagian terkunci ----------
// Blok teks atau tautan sumber dengan "kunci" dan semua blok setelahnya baru tampil setelah syaratnya
// terpenuhi (mis. tabel pengamatan simulasi atau jawaban isian sudah terisi). Mode guru (?guru=1) selalu membuka.
const indeksKunci = computed(() =>
  props.layar.blok.findIndex(
    (b) => (b.tipe === "teks" || b.tipe === "tautan-sumber") && !!b.kunci && tampilDiVersi(b, versi.value),
  ),
);
const blokKunci = computed(() => {
  const b = props.layar.blok[indeksKunci.value];
  return b?.tipe === "teks" || b?.tipe === "tautan-sumber" ? b : undefined;
});
const judulKunci = computed(() => {
  const b = blokKunci.value;
  return b?.tipe === "teks" ? b.subjudul : b?.judul;
});
const pesanKunci = computed(() => {
  const k = blokKunci.value?.kunci;
  if (k?.pesan) return k.pesan;
  return k?.isian
    ? "Isi dulu Student e-Worksheet di atas untuk membuka bagian ini."
    : "Selesaikan simulasi di atas dan isi tabel pengamatannya untuk membuka bagian ini.";
});
const jawabanKunci = computed(() => {
  const sumber = blokKunci.value?.kunci ? sumberSyarat(blokKunci.value.kunci) : null;
  return sumber ? useJawabanTersimpan<unknown>(`${props.kegiatanId}:${sumber.id}`, sumber.awal) : null;
});
const terkunci = computed(() => {
  const syarat = blokKunci.value?.kunci;
  if (!syarat || modeGuru.value) return false;
  return !syaratTerpenuhi(syarat, props.layar, jawabanKunci.value?.value);
});

const kelompok = computed<Kelompok[]>(() => {
  const hasil: Kelompok[] = [];
  // Blok yang dikerjakan bersama simulasi tampil di panel simulasi, bukan di alur materi.
  const diPanel = idDiPanel(props.layar);
  for (const [ib, b] of props.layar.blok.entries()) {
    if (terkunci.value && ib >= indeksKunci.value) break;
    if ("id" in b && typeof b.id === "string" && diPanel.has(b.id)) continue;
    if (b.variasi && b.variasi !== variasi.value) continue;
    if (!tampilDiVersi(b, versi.value)) continue;
    const akhir = hasil[hasil.length - 1];
    // Simulasi yang disematkan masuk ke kotak paragraf sebelumnya, lalu kotak itu ditutup.
    if (b.tipe === "simulasi" && b.sematkan && akhir?.pembahasan && !akhir.rangkumanSetelah && !akhir.tutup) {
      akhir.blok.push(b);
      akhir.tutup = true;
      continue;
    }
    const pembahasan = TIPE_PEMBAHASAN.has(b.tipe);
    const kotakBaru = b.tipe === "teks" && b.kotakBaru === true;
    if (pembahasan && akhir?.pembahasan && !akhir.rangkumanSetelah && !akhir.tutup && !kotakBaru) akhir.blok.push(b);
    else hasil.push({ pembahasan, blok: [b], rangkumanSetelah: false });
    // Rangkuman tampil setelah blok tertentu: kelompok ditutup di blok itu.
    if ("id" in b && b.id === kegiatan?.value.rangkuman?.tampilSetelah) hasil[hasil.length - 1]!.rangkumanSetelah = true;
  }
  // Kelompok yang hanya berisi catatan (callout) tampil tanpa kotak pembahasan agar tidak ada kotak di dalam kotak.
  for (const k of hasil) if (k.pembahasan && k.blok.every((b) => b.tipe === "callout")) k.pembahasan = false;
  return hasil;
});

// ---------- Tata letak zig-zag (gaya buku pelajaran) ----------
// Di dalam kotak pembahasan, paragraf yang bersebelahan dengan gambar, animasi, atau video
// dipasangkan. Di layar lebar keduanya berdampingan dan letak medianya bergantian kanan-kiri;
// di HP tetap bertumpuk sesuai urutan konten.
const TIPE_MEDIA = new Set<Blok["tipe"]>(["gambar", "animasi", "video"]);
// Dua media atau lebih yang berurutan (mis. animasi per fase) ditampilkan berjajar sebagai galeri,
// agar gambar tegak tidak terpotong dan urutannya terbaca sekaligus.
type Baris = { blok: Blok } | { pasangan: Blok[]; mediaKiri: boolean } | { galeri: Blok[]; kolom: number };
function rasioTegak(b: Blok): boolean {
  const r = (b as { rasio?: string }).rasio?.split("/").map(Number);
  return !!r && r.length === 2 && r[0]! < r[1]!;
}
function susunBaris(daftar: Blok[]): Baris[] {
  const hasil: Baris[] = [];
  let n = 0;
  for (let i = 0; i < daftar.length; i++) {
    const b = daftar[i]!;
    const awalMedia = TIPE_MEDIA.has(b.tipe) ? i : i + 1;
    let akhir = awalMedia;
    while (akhir < daftar.length && TIPE_MEDIA.has(daftar[akhir]!.tipe)) akhir++;
    if (akhir - awalMedia >= 2 && (b.tipe === "teks" || awalMedia === i)) {
      if (awalMedia !== i) hasil.push({ blok: b });
      const galeri = daftar.slice(awalMedia, akhir);
      const tegak = galeri.every(rasioTegak);
      hasil.push({ galeri, kolom: tegak ? Math.min(galeri.length, 4) : 2 });
      i = akhir - 1;
      continue;
    }
    const berikut = daftar[i + 1];
    const pasang =
      berikut &&
      ((b.tipe === "teks" && TIPE_MEDIA.has(berikut.tipe)) || (TIPE_MEDIA.has(b.tipe) && berikut.tipe === "teks"));
    if (pasang) {
      hasil.push({ pasangan: [b, berikut], mediaKiri: n++ % 2 === 1 });
      i++;
    } else hasil.push({ blok: b });
  }
  return hasil;
}

const warna = computed(() => warnaTahap[props.layar.tahap ?? props.layar.peran ?? ""] ?? "var(--color-peran-tahap)");


</script>

<template>
  <section :data-tahap="layar.tahap" class="isolate flex scroll-mt-24 flex-col gap-6">
    <!-- Judul di dalam label berbentuk jendela. Label tahap dan huruf STEM tampil di penunjuk tahap (StepperTahap) di atas. -->
    <header v-if="layar.judul" class="label-jendela">
      <div class="label-jendela-bilah" :style="{ backgroundColor: warna }" aria-hidden="true"><i></i><i></i><i></i></div>
      <h2 class="label-jendela-isi text-2xl font-bold leading-snug">{{ layar.judul }}</h2>
    </header>

    <details
      v-if="modeGuru && (layar.panduanGuru || layar.peranGuru)"
      class="rounded-xl border border-dashed border-ink-300 bg-ink-100 p-3 text-sm text-ink-700"
    >
      <summary class="cursor-pointer font-semibold text-ink-800">Panduan guru</summary>
      <p v-if="layar.peranGuru" class="mt-2">{{ layar.peranGuru }}</p>
      <template v-if="layar.panduanGuru">
        <p class="mt-2 font-semibold text-ink-800">Kegiatan guru</p>
        <ol class="list-decimal pl-5">
          <li v-for="(k, i) in layar.panduanGuru.kegiatan" :key="i">{{ teksPanduan(k) }}</li>
        </ol>
        <template v-if="layar.panduanGuru.pertanyaanPemantik?.length">
          <p class="mt-2 font-semibold text-ink-800">Pertanyaan pemantik</p>
          <ul class="list-disc pl-5">
            <li v-for="(q, i) in layar.panduanGuru.pertanyaanPemantik" :key="i">{{ teksPanduan(q) }}</li>
          </ul>
        </template>
        <!-- Bagian "Antisipasi kesulitan murid" tidak ditampilkan (permintaan pengguna, 1 Des 2026).
             Isinya tetap tersimpan di panduanGuru.antisipasi pada JSON. -->
      </template>
    </details>

    <template v-for="(k, i) in kelompok" :key="`${layar.id}-${i}-${variasi}-${versi}`">
      <div v-if="k.pembahasan" class="kotak-pembahasan flex flex-col gap-6">
        <template v-for="(r, j) in susunBaris(k.blok)" :key="j">
          <div v-if="'pasangan' in r" class="grid items-center gap-5 lg:grid-cols-2 lg:gap-8">
            <div
              v-for="(b, m) in r.pasangan"
              :key="m"
              class="min-w-0"
              :class="{ 'lg:order-first': r.mediaKiri && TIPE_MEDIA.has(b.tipe) }"
            >
              <BlokRenderer :blok="b" :kegiatan-id="kegiatanId" />
            </div>
          </div>
          <div
            v-else-if="'galeri' in r"
            class="grid gap-5"
            :class="r.kolom === 4 ? 'grid-cols-2 lg:grid-cols-4' : r.kolom === 3 ? 'grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'"
          >
            <div v-for="(b, m) in r.galeri" :key="m" class="min-w-0">
              <BlokRenderer :blok="b" :kegiatan-id="kegiatanId" />
            </div>
          </div>
          <BlokRenderer v-else :blok="r.blok" :kegiatan-id="kegiatanId" />
        </template>
      </div>
      <template v-else>
        <BlokRenderer
          v-for="(b, j) in k.blok"
          :key="j"
          :blok="b"
          :kegiatan-id="kegiatanId"
          :nomor-worksheet="nomorWorksheet?.get(toRaw(b))"
          :tanpa-penanda="layar.tahap === 'penilaian-autentik'"
          :nomor-soal="nomorSoal.get(b)"
        />
      </template>
      <RangkumanBlok v-if="k.rangkumanSetelah" />
    </template>
    <div v-if="terkunci && blokKunci" class="kotak-pembahasan kotak-terkunci flex flex-col items-start gap-3" role="status">
      <h3 v-if="judulKunci" class="subjudul-materi text-xl font-bold leading-snug text-peran-tahap">
        {{ judulKunci }}
      </h3>
      <p class="flex items-start gap-2 text-base leading-relaxed text-ink-700">
        <PhLockSimple :size="22" weight="bold" class="mt-0.5 shrink-0" aria-hidden="true" />
        <span>{{ pesanKunci }}</span>
      </p>
    </div>
  </section>
</template>

