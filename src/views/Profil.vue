<script setup lang="ts">
import JudulEmodul from "@/components/JudulEmodul.vue";

// Halaman About: informasi umum e-modul, isi kegiatan belajar, dan capaian pembelajaran.
// Identitas mengikuti bagian Identitas Modul pada modul ajar (suntingan pengguna) dan Bab III proposal
// (6 pertemuan, 15 JP, 3 minggu). Diperbarui 23 Des 2026.
import kb1 from "@/content/kegiatan-01-sistem-gas-ideal.json";
import kb2 from "@/content/kegiatan-02-proses-hukum-pertama.json";
import kb3 from "@/content/kegiatan-03-hukum-kedua.json";

const informasiUmum = {
  "Nama Penyusun": "Triyo Krismantoro, S.T.",
  Instansi: "Universitas Negeri Yogyakarta",
  "Tahun Penyusunan": "2026",
  "Mata Pelajaran": "Fisika",
  "Materi Pokok": "Termodinamika",
  "Kelas / Fase": "XI / F",
  Semester: "Genap",
  "Model Pembelajaran": "STEM-CTL",
  "Keterampilan yang Dilatih": "Keterampilan berpikir kritis dan literasi informasi",
  "Mode Pembelajaran": "Tatap muka",
  "Alokasi Waktu": "15 JP × 45 menit (6 pertemuan dalam 3 minggu)",
  "Sumber Belajar":
    "Buku teks fisika, simulasi interaktif, dan sumber daring yang tercantum pada bagian Referensi di halaman pengantar setiap kegiatan belajar",
  "Hak Cipta": "© 2026 Triyo Krismantoro",
};

/** Judul tugas rancangan diambil dari blok tugas-rancangan di setiap KB agar selalu sama dengan isi e-modul. */
type Blok = { tipe: string; judul?: string };
const daftarKb = [kb1, kb2, kb3].map((k) => ({
  kb: k.kb,
  judul: k.judul,
  tugas: (k.layar as { blok: Blok[] }[]).flatMap((l) => l.blok).find((b) => b.tipe === "tugas-rancangan")?.judul ?? "",
}));
</script>

<template>
  <div
    class="flex-1 text-ink-900 font-sans px-5 py-6 pb-10 sm:px-8 lg:px-12"
  >
    <JudulEmodul ringkas class="mb-8" />

    <div class="flex flex-col gap-8">
      <section
        class="rounded-xl bg-surface p-4 sm:p-5"
        aria-labelledby="judul-informasi-umum"
      >
        <h2 id="judul-informasi-umum" class="pb-4 text-xl font-bold">
          Informasi Umum
        </h2>
        <dl class="flex flex-col">
          <div
            v-for="(value, key) in informasiUmum"
            :key="key"
            class="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 border-t-2 border-ink-200 py-2.5 first:border-t-0"
          >
            <dt class="font-semibold text-ink-600">{{ key }}</dt>
            <dd class="text-ink-900">{{ value }}</dd>
          </div>
        </dl>
      </section>

      <section
        class="rounded-xl bg-surface p-4 sm:p-5"
        aria-labelledby="judul-isi"
      >
        <h2 id="judul-isi" class="pb-4 text-xl font-bold">
          Isi E-modul
        </h2>
        <p class="pb-3 text-ink-700">
          E-modul terdiri atas tiga kegiatan belajar. Setiap kegiatan belajar dipelajari dalam dua pertemuan dan
          memuat tujuh tahap STEM-CTL. Pada setiap kegiatan belajar, kamu dan kelompokmu merancang satu alat untuk
          memecahkan masalah di awal kegiatan.
        </p>
        <dl class="flex flex-col">
          <div
            v-for="k in daftarKb"
            :key="k.kb"
            class="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 border-t-2 border-ink-200 py-2.5 first:border-t-0"
          >
            <dt class="font-semibold text-ink-600">KB {{ k.kb }}. {{ k.judul }}</dt>
            <dd class="text-ink-900">Tugas rancangan: {{ k.tugas }}</dd>
          </div>
        </dl>
      </section>

      <section
        class="rounded-xl bg-surface p-4 sm:p-5"
        aria-labelledby="judul-capaian"
      >
        <h2 id="judul-capaian" class="pb-4 text-xl font-bold">
          Capaian Pembelajaran
        </h2>
        <div class="flex flex-col gap-3">
          <p class="text-ink-700">
            Capaian pembelajaran diadaptasi dari
            <a
              href="https://guru.kemendikdasmen.go.id/dokumen/74r6Yln0zK"
              class="font-semibold text-accent-1 underline"
              >BSKAP Nomor 046/H/KR/2025</a
            >. Setelah mempelajari e-modul ini, murid diharapkan mampu:
          </p>
          <blockquote
            class="rounded-lg border-l-4 border-pastel-mint bg-ink-100 px-4 py-3 italic text-ink-900"
          >
            "Menganalisis hubungan gerak dan gaya serta pemanfaatannya untuk menjelaskan fenomena alam, desain, atau rekayasa struktur; 
            membuat karya yang menunjukkan penerapan hukum fluida dalam kehidupan sehari-hari; menganalisis konsep kalor dan termodinamika 
            serta penerapannya untuk mengidentifikasi fenomena perubahan iklim; menganalisis gejala gelombang dan penerapannya dalam kehidupan 
            sehari-hari; mengevaluasi rangkaian listrik; menganalisis fenomena elektromagnetik; menganalisis teori dasar fisika modern 
            dan pengaruhnya dalam perkembangan teknologi; serta menerapkan teori dasar digital dalam kehidupan sehari-hari."
          </blockquote>
        </div>
      </section>
    </div>
  </div>
</template>
