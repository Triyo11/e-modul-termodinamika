<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { kodeIndikatorBlok, labelBk, labelLi } from "@/lib/indikator";
import GambarBlok from "./GambarBlok.vue";
import VideoBlok from "./VideoBlok.vue";
import TeksBlok from "./TeksBlok.vue";
import IsianBlok from "./IsianBlok.vue";
import TabelBlok from "./TabelBlok.vue";
import CalloutBlok from "./CalloutBlok.vue";
import KutipanBlok from "./KutipanBlok.vue";
import PenandaIndikator from "./PenandaIndikator.vue";
import PemicuSimulasi from "./PemicuSimulasi.vue";
import RumusBlok from "./RumusBlok.vue";
import ContohBlok from "./ContohBlok.vue";
import KuisBlok from "./KuisBlok.vue";
import Animasi from "./Animasi.vue";
import KebutuhanInformasiBlok from "./KebutuhanInformasiBlok.vue";
import TabelIsianBlok from "./TabelIsianBlok.vue";
import TautanSumberBlok from "./TautanSumberBlok.vue";
import TugasRancanganBlok from "./TugasRancanganBlok.vue";
import TugasRancanganLanjutanBlok from "./TugasRancanganLanjutanBlok.vue";
import GrafikDataBlok from "./GrafikDataBlok.vue";
import RefleksiBlok from "./RefleksiBlok.vue";
import RubrikBlok from "./RubrikBlok.vue";
import DiagramPVBlok from "./DiagramPVBlok.vue";
import WidgetCarnotBlok from "./WidgetCarnotBlok.vue";
import KotakSimulasi from "./KotakSimulasi.vue";
import PilihVariasiBlok from "./PilihVariasiBlok.vue";
import PenelusuranBlok from "./PenelusuranBlok.vue";
import type { Blok } from "@/types/kegiatan";

// tanpaPenanda: label indikator tidak ditampilkan (dipakai di tahap Evaluasi Pemahaman/penilaian autentik).
const props = defineProps<{ blok: Blok; kegiatanId: string; nomorWorksheet?: string; tanpaPenanda?: boolean; nomorSoal?: number }>();
// Label pita menggantikan label "Student e-Worksheet x.y" menurut indikator yang dilatih:
// berpikir kritis → label menurut indikatornya (labelPitaBk: BK1 "Ayo rumuskan!", BK2 "Ayo beri alasan!",
// BK3 "Ayo bernalar!", BK4 "Ayo simpulkan!"; semuanya mint), literasi informasi → label menurut indikatornya
// (labelPitaLi: LI1 "Ayo petakan!", LI2 "Ayo telusuri!", LI3 "Ayo padukan!", LI4 "Ayo selesaikan!"; semuanya kuning).
// Tugas rancangan dan lanjutannya melatih beberapa indikator dalam satu alur, jadi diberi satu pita
// netral "Ayo merancang!" (pink); rincian indikatornya ada di rubrik dan penanda mode guru.
// Worksheet lain yang masih melatih keduanya mendapat dua pita berdampingan, sesuai urutan kodenya.
// Nomor worksheet hanya tampil kecil di mode guru. Worksheet tanpa kode indikator dan tahap
// penilaian (tanpaPenanda) tetap memakai label biasa.
const route = useRoute();
const modeGuru = computed(() => route.query.guru !== undefined);
type Pita = { jenis: "bk" | "li" | "rancang"; teks: string };
const pita = computed<Pita[]>(() => {
  if (props.tanpaPenanda) return [];
  if (props.blok.tipe === "tugas-rancangan" || props.blok.tipe === "tugas-rancangan-lanjutan")
    return [{ jenis: "rancang", teks: "Ayo merancang!" }];
  const hasil: Pita[] = [];
  for (const k of kodeIndikatorBlok(props.blok)) {
    const jenis = k.startsWith("BK") ? "bk" : k.startsWith("LI") ? "li" : null;
    if (!jenis || hasil.some((p) => p.jenis === jenis)) continue;
    hasil.push({ jenis, teks: jenis === "bk" ? labelBk(kodeIndikatorBlok(props.blok)) : labelLi(kodeIndikatorBlok(props.blok)) });
  }
  // Urutan pita mengikuti urutan kode di konten (indikatorVariabel), bukan urutan abjad.
  const urutan: string[] = ((props.blok as { indikatorVariabel?: string[] }).indikatorVariabel ?? []).map((k) =>
    k.startsWith("BK") ? "bk" : "li",
  );
  return hasil.sort((a, b) => urutan.indexOf(a.jenis) - urutan.indexOf(b.jenis));
});
// Tabel pengamatan simulasi tidak diberi label apa pun.
const tanpaLabel = computed(() => (props.blok as { tanpaLabel?: boolean }).tanpaLabel === true);
const warnaKotak = computed(() => {
  if (pita.value.length !== 1) return undefined;
  const jenis = pita.value[0]!.jenis;
  return jenis === "bk" ? "kotak-worksheet-bk" : jenis === "rancang" ? "kotak-worksheet-rancang" : undefined;
});
</script>

<template>
  <!-- Blok worksheet dibungkus kotak-worksheet (style.css). Tanpa nomor worksheet, pembungkus memakai
       display: contents agar tata letak blok tidak berubah. -->
  <div
    :class="nomorWorksheet ? ['kotak-worksheet flex flex-col gap-2', { 'kotak-worksheet-pita': pita.length, 'kotak-worksheet-polos': tanpaLabel }, warnaKotak] : 'contents'"
    :role="nomorWorksheet ? 'group' : undefined"
    :aria-label="nomorWorksheet ? `Student e-Worksheet ${nomorWorksheet}` : undefined"
  >
    <div v-if="nomorWorksheet && pita.length && !tanpaLabel" aria-hidden="true" class="label-worksheet label-pita-grup">
      <span v-for="p in pita" :key="p.jenis" class="pita" :class="`pita-${p.jenis}`"><span>{{ p.teks }}</span></span>
      <small v-if="modeGuru" class="nomor-pita">{{ nomorWorksheet }}</small>
    </div>
    <p v-else-if="nomorWorksheet && !tanpaLabel" aria-hidden="true" class="label-worksheet rounded-full px-3 py-0.5 text-xs font-bold">
      Student e-Worksheet {{ nomorWorksheet }}
    </p>
    <PenandaIndikator v-if="!tanpaPenanda" :blok="blok" />
    <GambarBlok v-if="blok.tipe === 'gambar'" :blok="blok" />
    <VideoBlok v-else-if="blok.tipe === 'video'" :blok="blok" />
    <TeksBlok v-else-if="blok.tipe === 'teks'" :blok="blok" />
    <IsianBlok v-else-if="blok.tipe === 'isian'" :blok="blok" :kegiatan-id="kegiatanId" />
    <TabelBlok v-else-if="blok.tipe === 'tabel'" :blok="blok" :kegiatan-id="kegiatanId" />
    <CalloutBlok v-else-if="blok.tipe === 'callout'" :blok="blok" />
    <KutipanBlok v-else-if="blok.tipe === 'kutipan'" :blok="blok" />
    <PemicuSimulasi v-else-if="blok.tipe === 'simulasi' && blok.sematkan" :blok="blok" sematkan />
    <KotakSimulasi v-else-if="blok.tipe === 'simulasi'" :judul="blok.judul">
      <PemicuSimulasi :blok="blok" />
    </KotakSimulasi>
    <RumusBlok v-else-if="blok.tipe === 'rumus'" :blok="blok" />
    <ContohBlok v-else-if="blok.tipe === 'contoh'" :blok="blok" />
    <KuisBlok v-else-if="blok.tipe === 'kuis'" :blok="blok" :kegiatan-id="kegiatanId" :nomor="nomorSoal" />
    <Animasi v-else-if="blok.tipe === 'animasi'" :blok="blok" />
    <KebutuhanInformasiBlok v-else-if="blok.tipe === 'kebutuhan-informasi'" :blok="blok" :kegiatan-id="kegiatanId" />
    <TabelIsianBlok v-else-if="blok.tipe === 'tabel-isian'" :blok="blok" :kegiatan-id="kegiatanId" />
    <TautanSumberBlok v-else-if="blok.tipe === 'tautan-sumber'" :blok="blok" />
    <TugasRancanganBlok v-else-if="blok.tipe === 'tugas-rancangan'" :blok="blok" :kegiatan-id="kegiatanId" />
    <TugasRancanganLanjutanBlok
      v-else-if="blok.tipe === 'tugas-rancangan-lanjutan'"
      :blok="blok"
      :kegiatan-id="kegiatanId"
    />
    <PenelusuranBlok v-else-if="blok.tipe === 'penelusuran'" :blok="blok" :kegiatan-id="kegiatanId" />
    <GrafikDataBlok v-else-if="blok.tipe === 'grafik-data'" :blok="blok" :kegiatan-id="kegiatanId" />
    <RefleksiBlok v-else-if="blok.tipe === 'refleksi'" :blok="blok" :kegiatan-id="kegiatanId" />
    <RubrikBlok v-else-if="blok.tipe === 'rubrik'" :blok="blok" />
    <KotakSimulasi v-else-if="blok.tipe === 'diagram-pv'" judul="Diagram p–V">
      <DiagramPVBlok :blok="blok" :kegiatan-id="kegiatanId" />
    </KotakSimulasi>
    <PilihVariasiBlok v-else-if="blok.tipe === 'pilih-variasi'" :blok="blok" :kegiatan-id="kegiatanId" />
    <KotakSimulasi v-else-if="blok.tipe === 'widget-carnot'" judul="Siklus Carnot">
      <WidgetCarnotBlok :blok="blok" />
    </KotakSimulasi>
  </div>
</template>
