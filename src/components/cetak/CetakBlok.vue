<script setup lang="ts">
import { computed } from "vue";
import { renderPertanyaan, renderTeksCampuran } from "@/lib/mathText";
import { bacaJawaban } from "@/lib/cetak";
import { barisDenganAwal, formatAngka, isiAwal, nilaiBaris, type BarisTabel } from "@/lib/tabelIsian";
import type { Blok, KolomTabelIsian, LangkahRancangan } from "@/types/kegiatan";
import GrafikDataBlok from "@/components/materi/GrafikDataBlok.vue";
import CetakDiagramPV from "./CetakDiagramPV.vue";

// Tampilan cetak satu Student e-Worksheet: soal dan jawaban murid yang tersimpan, tanpa kolom isian.
const props = defineProps<{ blok: Blok; kegiatanId: string; nomor?: string; pita?: string }>();

const html = (t?: string) => renderTeksCampuran(t ?? "");
const htmlSoal = (t?: string) => renderPertanyaan(t ?? "");
const kunci = (id: string) => `${props.kegiatanId}:${id}`;
const kosong = (t: unknown) => typeof t !== "string" || !t.trim();

const labelTahapRancangan: Record<string, string> = {
  "menetapkan-masalah": "Menetapkan masalah",
  "bertukar-pikiran": "Bertukar pikiran menentukan solusi",
  merancang: "Merancang",
  "menguji-prototipe": "Merakit dan menguji prototipe",
  "analisis-kelayakan": "Analisis kelayakan",
  menyajikan: "Menyajikan",
  memperbaiki: "Memperbaiki",
  "menganalisis-cara-kerja": "Menganalisis cara kerja alat",
};

const judul = computed(() => {
  const b = props.blok;
  if (b.tipe === "tabel-isian") return b.judul;
  if (b.tipe === "penelusuran") return b.judul ?? "Penelusuran sumber";
  if (b.tipe === "tugas-rancangan") return b.judul;
  if (b.tipe === "grafik-data") return `Grafik ${b.labelY} terhadap ${b.labelX}`;
  if (b.tipe === "diagram-pv") return "Diagram p-V rancanganmu";
  return undefined;
});

// ---- tabel-isian ----
function labelKolom(k: KolomTabelIsian) {
  return k.satuan && k.satuan !== "-" ? `${k.label} (${k.satuan})` : k.label;
}
const tabel = computed(() => {
  const b = props.blok;
  if (b.tipe !== "tabel-isian") return null;
  const baris = bacaJawaban<BarisTabel[]>(kunci(b.id)) ?? [];
  const sel = Array.from({ length: b.jumlahBaris }, (_, i) => {
    const lengkap = barisDenganAwal(b, baris[i] ?? {}, i);
    const nilai = nilaiBaris(b.kolom, lengkap);
    return b.kolom.map((k, j) => {
      const awal = isiAwal(b, i, j);
      if (awal !== undefined) return awal;
      if (k.tipe === "hitung") return formatAngka(nilai[k.kunci] ?? null);
      return (baris[i]?.[k.kunci] ?? "").trim();
    });
  });
  const terisi = sel.some((r, i) => b.kolom.some((k, j) => k.tipe !== "hitung" && isiAwal(b, i, j) === undefined && r[j]));
  return { kolom: b.kolom.map(labelKolom), sel, terisi };
});

// ---- jawaban lain ----
const teks = computed(() => {
  const b = props.blok;
  return b.tipe === "isian" && b.format !== "pilih-kelompok" ? (bacaJawaban<string>(kunci(b.id)) ?? "") : "";
});
const jawabanLanjutan = (id: string) => bacaJawaban<string>(kunci(id)) ?? "";
const pilihKelompok = computed(() => {
  const b = props.blok;
  if (b.tipe !== "isian" || b.format !== "pilih-kelompok") return [];
  const j = bacaJawaban<Record<string, string>>(kunci(b.id)) ?? {};
  return (b.butir ?? []).map((butir) => ({ butir, pilihan: j[butir] ?? "" }));
});
const kebutuhan = computed(() => {
  const b = props.blok;
  if (b.tipe !== "kebutuhan-informasi") return null;
  return { kolom: b.kolom, baris: bacaJawaban<string[][]>(kunci(b.id)) ?? [] };
});
const refleksi = computed(() => {
  const b = props.blok;
  if (b.tipe !== "refleksi") return null;
  const j = bacaJawaban<string[]>(kunci(b.id)) ?? [];
  return {
    awal: b.tinjauUlang ? (bacaJawaban<string>(kunci(b.tinjauUlang)) ?? "") : null,
    butir: b.pertanyaan.map((p, i) => ({ p, j: j[i] ?? "" })),
  };
});
type Sumber = { judul?: string; url?: string; pembuat?: string; jenis?: string; isi?: string; periksa?: Record<string, string> };
const penelusuran = computed(() => {
  const b = props.blok;
  if (b.tipe !== "penelusuran") return null;
  const j = bacaJawaban<{ masalah?: string; kataKunci?: string; sumber?: Sumber[] }>(kunci(b.id)) ?? {};
  return { masalah: j.masalah ?? "", kataKunci: j.kataKunci ?? "", sumber: j.sumber?.length ? j.sumber : [{}] };
});
const langkahTugas = computed<{ tugasId: string; langkah: LangkahRancangan[] } | null>(() => {
  const b = props.blok;
  if (b.tipe === "tugas-rancangan") return { tugasId: b.id, langkah: b.langkah };
  if (b.tipe === "tugas-rancangan-lanjutan") return { tugasId: b.tugas, langkah: b.langkah };
  return null;
});
function jawabanLangkah(tugasId: string, l: LangkahRancangan) {
  return bacaJawaban<string | string[][]>(kunci(`${tugasId}:${l.id}`));
}
</script>

<template>
  <section class="ws-cetak">
    <header class="ws-kepala">
      <span v-if="nomor" class="ws-nomor">Worksheet {{ nomor }}</span>
      <span v-if="pita" class="ws-pita">{{ pita }}</span>
      <span v-if="judul" class="ws-judul">{{ judul }}</span>
    </header>

    <!-- Isian -->
    <template v-if="blok.tipe === 'isian'">
      <div class="ws-soal">
        <template v-if="blok.soalLanjutan?.length">(1) </template><span v-html="htmlSoal(blok.pertanyaan)"></span>
      </div>
      <table v-if="blok.format === 'pilih-kelompok'" class="ws-tabel">
        <tbody>
          <tr v-for="r in pilihKelompok" :key="r.butir">
            <td v-html="html(r.butir)"></td>
            <td :class="{ 'ws-kosong': !r.pilihan }">{{ r.pilihan || "(belum diisi)" }}</td>
          </tr>
        </tbody>
      </table>
      <div v-else class="ws-jawaban" :class="{ 'ws-kosong': kosong(teks) }">
        {{ kosong(teks) ? "(belum diisi)" : teks }}<template v-if="!kosong(teks) && blok.satuan">{{ " " + blok.satuan }}</template>
      </div>
      <div v-for="(soal, i) in blok.soalLanjutan ?? []" :key="soal.id" class="ws-butir">
        <div class="ws-soal">({{ i + 2 }}) <span v-html="htmlSoal(soal.pertanyaan)"></span></div>
        <div class="ws-jawaban" :class="{ 'ws-kosong': kosong(jawabanLanjutan(soal.id)) }">
          {{ kosong(jawabanLanjutan(soal.id)) ? "(belum diisi)" : jawabanLanjutan(soal.id) }}
        </div>
      </div>
    </template>

    <!-- Kebutuhan informasi -->
    <template v-else-if="kebutuhan && blok.tipe === 'kebutuhan-informasi'">
      <div class="ws-soal" v-html="html(blok.pertanyaan)"></div>
      <table class="ws-tabel">
        <thead>
          <tr><th>No.</th><th v-for="k in kebutuhan.kolom" :key="k">{{ k }}</th></tr>
        </thead>
        <tbody>
          <tr v-for="i in Math.max(blok.jumlahBaris, kebutuhan.baris.length)" :key="i">
            <td>{{ i }}</td>
            <td v-for="(k, j) in kebutuhan.kolom" :key="k" :class="{ 'ws-kosong': kosong(kebutuhan.baris[i - 1]?.[j]) }">
              {{ kebutuhan.baris[i - 1]?.[j] || "–" }}
            </td>
          </tr>
        </tbody>
      </table>
    </template>

    <!-- Tabel isian -->
    <template v-else-if="tabel && blok.tipe === 'tabel-isian'">
      <p v-if="blok.instruksi" class="ws-instruksi" v-html="html(blok.instruksi)"></p>
      <table class="ws-tabel">
        <thead>
          <tr><th>No.</th><th v-for="k in tabel.kolom" :key="k">{{ k }}</th></tr>
        </thead>
        <tbody>
          <tr v-for="(r, i) in tabel.sel" :key="i">
            <td>{{ i + 1 }}</td>
            <td v-for="(c, j) in r" :key="j">{{ c || "–" }}</td>
          </tr>
        </tbody>
      </table>
      <p v-if="!tabel.terisi" class="ws-kosong ws-catatan">(tabel belum diisi)</p>
    </template>

    <!-- Refleksi -->
    <template v-else-if="refleksi && blok.tipe === 'refleksi'">
      <template v-if="refleksi.awal !== null">
        <p class="ws-instruksi">{{ blok.pengantar ?? "Dugaan awalmu:" }}</p>
        <div class="ws-jawaban ws-jawaban-awal" :class="{ 'ws-kosong': kosong(refleksi.awal) }">
          {{ kosong(refleksi.awal) ? "(belum diisi)" : refleksi.awal }}
        </div>
      </template>
      <div v-for="(r, i) in refleksi.butir" :key="i" class="ws-butir">
        <div class="ws-soal">{{ i + 1 }}. <span v-html="html(r.p)"></span></div>
        <div class="ws-jawaban" :class="{ 'ws-kosong': kosong(r.j) }">{{ kosong(r.j) ? "(belum diisi)" : r.j }}</div>
      </div>
    </template>

    <!-- Penelusuran -->
    <template v-else-if="penelusuran && blok.tipe === 'penelusuran'">
      <div class="ws-butir">
        <div class="ws-soal">1. Apa yang ingin kamu ketahui?</div>
        <div class="ws-jawaban" :class="{ 'ws-kosong': kosong(penelusuran.masalah) }">
          {{ kosong(penelusuran.masalah) ? "(belum diisi)" : penelusuran.masalah }}
        </div>
      </div>
      <div class="ws-butir">
        <div class="ws-soal">2. Kata kunci</div>
        <div class="ws-jawaban" :class="{ 'ws-kosong': kosong(penelusuran.kataKunci) }">
          {{ kosong(penelusuran.kataKunci) ? "(belum diisi)" : penelusuran.kataKunci }}
        </div>
      </div>
      <div class="ws-soal">3. Sumber yang kamu pilih</div>
      <table v-for="(s, i) in penelusuran.sumber" :key="i" class="ws-tabel ws-tabel-label">
        <caption>Sumber {{ i + 1 }}</caption>
        <tbody>
          <tr><th>Judul dokumen atau halaman</th><td>{{ s.judul || "–" }}</td></tr>
          <tr><th>Pembuat atau penerbit</th><td>{{ s.pembuat || "–" }}</td></tr>
          <tr><th>Alamat (URL)</th><td class="ws-url">{{ s.url || "–" }}</td></tr>
          <tr v-for="p in blok.daftarPeriksa ?? []" :key="p.id">
            <th>{{ p.aspek }}. {{ p.pertanyaan }}</th>
            <td>{{ s.periksa?.[p.id] || "–" }}</td>
          </tr>
          <tr><th>Jenis dokumen ini dan alasan kamu memilihnya</th><td>{{ s.jenis || "–" }}</td></tr>
          <tr><th>Bagian yang menjawab pertanyaanmu</th><td>{{ s.isi || "–" }}</td></tr>
        </tbody>
      </table>
    </template>

    <!-- Tugas rancangan -->
    <template v-else-if="langkahTugas">
      <template v-if="blok.tipe === 'tugas-rancangan'">
        <div class="ws-soal" v-html="html(blok.masalah)"></div>
      </template>
      <div v-for="l in langkahTugas.langkah" :key="l.id" class="ws-butir">
        <div class="ws-subjudul">{{ labelTahapRancangan[l.tahap] ?? l.tahap }}</div>
        <div class="ws-soal" v-html="html(l.instruksi)"></div>
        <template v-if="l.format === 'tabel'">
          <table class="ws-tabel">
            <thead>
              <tr><th v-for="k in l.kolom ?? []" :key="k">{{ k }}</th></tr>
            </thead>
            <tbody>
              <tr v-for="(r, i) in (jawabanLangkah(langkahTugas.tugasId, l) as string[][] | undefined) ?? [[]]" :key="i">
                <td v-for="(k, j) in l.kolom ?? []" :key="k">{{ r[j] || "–" }}</td>
              </tr>
            </tbody>
          </table>
        </template>
        <p v-else-if="l.format === 'diagram-pv'" class="ws-instruksi">(dikerjakan pada diagram p-V)</p>
        <div
          v-else
          class="ws-jawaban"
          :class="{ 'ws-kosong': kosong(jawabanLangkah(langkahTugas.tugasId, l)) }"
        >
          {{ kosong(jawabanLangkah(langkahTugas.tugasId, l)) ? "(belum diisi)" : jawabanLangkah(langkahTugas.tugasId, l) }}
        </div>
      </div>
    </template>

    <!-- Grafik dari tabel data -->
    <template v-else-if="blok.tipe === 'grafik-data'">
      <div class="ws-grafik">
        <GrafikDataBlok :blok="blok" :kegiatan-id="kegiatanId" />
      </div>
    </template>

    <!-- Diagram p-V rancangan -->
    <template v-else-if="blok.tipe === 'diagram-pv'">
      <p v-if="blok.instruksi" class="ws-instruksi" v-html="html(blok.instruksi)"></p>
      <CetakDiagramPV :blok="blok" :kegiatan-id="kegiatanId" />
    </template>
  </section>
</template>
