<script setup lang="ts">
// Halaman Help (petunjuk penggunaan). Nama dan penjelas tahap diambil dari lib/tahap.ts
// agar selalu sama dengan yang tampil di halaman kegiatan belajar.
import { labelTahap, penjelasTahap } from "@/lib/tahap";

const urutanTahap = [
  "konstruktivisme",
  "bertanya",
  "inkuiri",
  "pemodelan",
  "masyarakat-belajar",
  "refleksi",
  "penilaian-autentik",
];
const daftarTahap = urutanTahap.map((id) => ({ id, nama: labelTahap[id], penjelas: penjelasTahap[id] }));
</script>

<template>
  <div class="flex-1 text-ink-900 px-5 py-6 pb-10 sm:px-8 lg:px-12">
    <h1 class="mb-5 text-2xl font-bold">Petunjuk Penggunaan</h1>

    <div class="flex flex-col gap-5">
      <section class="rounded-xl bg-surface p-5">
        <h2 class="mb-2 text-lg font-semibold">1. Membuka e-modul</h2>
        <p class="leading-relaxed text-ink-700">
          E-modul ini dibuka lewat peramban (misalnya Chrome) di telepon genggam, tablet, atau komputer. Kamu tidak
          perlu memasang aplikasi. Di halaman awal ada empat menu. Pilih <strong>Mulai belajar!</strong> untuk mulai
          belajar, <strong>Petunjuk</strong> untuk membaca petunjuk ini, <strong>Tentang</strong> untuk melihat informasi
          umum e-modul, dan <strong>Kuis</strong> untuk mengerjakan pretest dan posttest.
        </p>
      </section>

      <section class="rounded-xl bg-surface p-5">
        <h2 class="mb-2 text-lg font-semibold">2. Memilih kegiatan belajar</h2>
        <p class="leading-relaxed text-ink-700">
          Menu Mulai belajar! menampilkan peta konsep dan tiga kegiatan belajar (KB). Kerjakan KB secara berurutan dari
          KB 1 sampai KB 3. Halaman pengantar setiap KB memuat tujuan pembelajaran dan daftar tahap. Tekan tombol
          <strong>Mulai dari Tahap 1</strong>. Jika kamu sudah pernah membuka KB tersebut, tombolnya berubah menjadi
          <strong>Lanjutkan</strong>.
        </p>
      </section>

      <section class="rounded-xl bg-surface p-5">
        <h2 class="mb-2 text-lg font-semibold">3. Tujuh tahap di setiap kegiatan belajar</h2>
        <p class="mb-3 leading-relaxed text-ink-700">Setiap KB terdiri atas tujuh tahap berikut.</p>
        <ol class="flex flex-col gap-2">
          <li v-for="(t, i) in daftarTahap" :key="t.id" class="leading-relaxed text-ink-700">
            <span class="font-semibold text-ink-900">{{ i + 1 }}. {{ t.nama }}.</span> {{ t.penjelas }}
          </li>
        </ol>
        <p class="mt-3 leading-relaxed text-ink-700">
          Penunjuk tahap di bagian atas halaman dipakai untuk berpindah tahap. Ikon rumah membawamu kembali ke halaman
          pengantar KB, sedangkan angka membuka tahap yang dipilih. Tahap yang sudah pernah kamu buka diberi warna
          berbeda.
        </p>
      </section>

      <section class="rounded-xl bg-surface p-5">
        <h2 class="mb-2 text-lg font-semibold">4. Mengisi student e-worksheet</h2>
        <ul class="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-ink-700">
          <li>
            Kotak isian, tabel data, dan langkah rancangan disebut Student e-Worksheet. Tugas yang melatih berpikir kritis diberi
            label menurut kegiatannya: "Ayo rumuskan!" untuk merumuskan masalah, "Ayo beri alasan!" untuk memberi
            argumen, "Ayo bernalar!" untuk menerapkan konsep, dan "Ayo simpulkan!" untuk menarik pola atau kesimpulan. Tugas yang melatih mencari dan memakai informasi juga diberi label menurut kegiatannya: "Ayo petakan!" untuk
            menentukan informasi yang kamu perlukan, "Ayo telusuri!" untuk mencari dan memilih sumber, "Ayo padukan!" untuk
            menggabungkan informasi dari beberapa sumber, dan "Ayo selesaikan!" untuk memakai informasi memecahkan masalah. Lalu,
            tugas merancang solusi bersama kelompok diberi label "Ayo merancang!".
          </li>
          <li>
            Jawabanmu tersimpan otomatis di peramban pada perangkat yang kamu pakai. Gunakan perangkat dan peramban yang
            sama setiap kali belajar.
          </li>
          <li>
            Jangan memakai mode penyamaran (incognito) dan jangan menghapus data peramban, karena jawaban yang tersimpan
            ikut terhapus.
          </li>
          <li>
            Pada tabel data, kolom tertentu dihitung otomatis setelah kamu mengisi angkanya. Hasilnya dapat tampil
            sebagai grafik, misalnya grafik data kelas di tahap Pemaparan dan Peninjauan Konsep.
          </li>
          <li>
            Langkah rancangan dikerjakan bersama kelompok. Jika hasil kelompok berupa gambar atau berkas, tempel tautan
            berkasnya di kotak isian.
          </li>
        </ul>
      </section>

      <section class="rounded-xl bg-surface p-5">
        <h2 class="mb-2 text-lg font-semibold">5. Simulasi, gambar, dan sumber</h2>
        <ul class="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-ink-700">
          <li>Baca instruksi di atas setiap simulasi atau widget sebelum mencobanya, lalu catat hasilnya di tabel.</li>
          <li>Ketuk gambar untuk membukanya lebih besar. Gunakan tombol perbesar dan perkecil untuk melihat bagian kecil.</li>
          <li>
            Di tahap Penyelidikan, kamu mencari sumber sendiri. Tulis pertanyaan dan kata kuncinya, ketuk
            <strong>Cari di Google</strong>, lalu nilai sumber pilihanmu dengan daftar periksa (penulis, tujuan, bukti,
            kebaruan).
          </li>
        </ul>
      </section>

      <section class="rounded-xl bg-surface p-5">
        <h2 class="mb-2 text-lg font-semibold">6. Kuis, rubrik, dan rangkuman</h2>
        <ul class="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-ink-700">
          <li>
            Setiap soal kuis hanya dapat dijawab satu kali. Setelah kamu memilih, jawaban yang benar dan pembahasannya
            langsung tampil. Pikirkan baik-baik sebelum memilih.
          </li>
          <li>
            Rubrik rancangan ditampilkan di tahap Perancangan Solusi. Bacalah kriterianya sebelum merancang, karena guru
            menilai rancangan akhirmu dengan rubrik itu.
          </li>
          <li>Rangkuman KB terbuka setelah kamu mengirim kesimpulanmu di tahap Pemaparan dan Peninjauan Konsep.</li>
        </ul>
      </section>

      <section class="rounded-xl bg-surface p-5">
        <h2 class="mb-2 text-lg font-semibold">7. Untuk guru dan validator</h2>
        <p class="leading-relaxed text-ink-700">
          Tambahkan <code class="rounded bg-ink-100 px-1">?guru=1</code> di akhir alamat e-modul untuk membuka mode
          guru. Mode ini menampilkan nama sintaks STEM-CTL di bawah nama tahap, materi prasyarat, dan kotak Panduan guru
          di setiap layar.
        </p>
      </section>
    </div>
  </div>
</template>
