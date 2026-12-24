<script setup lang="ts">
// Halaman Help (petunjuk penggunaan). Nama dan penjelas tahap diambil dari lib/tahap.ts dan
// label Student e-Worksheet dari lib/indikator.ts agar selalu sama dengan yang tampil di kegiatan belajar.
// Tangkapan layar di public/media/petunjuk/ diambil dari e-modul (KB 1), 23 Des 2026.
import GambarZoom from "@/components/micro/GambarZoom.vue";
import { labelPitaBk, labelPitaLi } from "@/lib/indikator";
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

const labelBk = [
  { teks: labelPitaBk.BK1, guna: "merumuskan masalah atau pertanyaan" },
  { teks: labelPitaBk.BK2, guna: "memberi argumen dan alasan" },
  { teks: labelPitaBk.BK3, guna: "menerapkan konsep untuk bernalar" },
  { teks: labelPitaBk.BK4, guna: "menarik pola atau kesimpulan" },
];
const labelLi = [
  { teks: labelPitaLi.LI1, guna: "menentukan informasi yang kamu perlukan" },
  { teks: labelPitaLi.LI2, guna: "mencari sumber informasi" },
  { teks: labelPitaLi.LI3, guna: "menggabungkan informasi dari beberapa sumber" },
  { teks: labelPitaLi.LI4, guna: "memakai informasi untuk memecahkan masalah" },
];

/** Tangkapan layar diambil pada skala 1,5x; lebar tampil = lebar berkas / 1,5 agar teksnya seukuran aslinya. */
const gambar = {
  menu: { src: "/media/petunjuk/menu-utama.webp", lebar: 460, alt: "Halaman awal e-modul dengan menu Mulai belajar!, Petunjuk, Tentang, dan Kuis" },
  daftarKb: { src: "/media/petunjuk/daftar-kb.webp", lebar: 560, alt: "Daftar tiga kegiatan belajar di menu Mulai belajar!" },
  jalur: { src: "/media/petunjuk/jalur-tahap.webp", lebar: 340, alt: "Jalur tujuh tahap di halaman pengantar KB 1, tahap 1 bertanda Mulai di sini" },
  daftarTahap: { src: "/media/petunjuk/daftar-tahap.webp", lebar: 420, alt: "Daftar tahap yang terbuka dari tombol nama tahap di pojok kanan atas" },
  bagian: { src: "/media/petunjuk/tombol-bagian.webp", lebar: 640, alt: "Tombol Bagian 1 sampai Bagian 4 di tahap Penyelidikan KB 1" },
  worksheet: { src: "/media/petunjuk/worksheet-label.webp", lebar: 560, alt: "Student e-Worksheet berlabel Ayo rumuskan! dengan kotak jawaban dan tombol Petunjuk" },
  simulasi: { src: "/media/petunjuk/panel-simulasi.webp", lebar: 660, alt: "Panel simulasi partikel udara dalam wadah tertutup beserta langkah kerjanya" },
  penelusuran: { src: "/media/petunjuk/penelusuran.webp", lebar: 560, alt: "Student e-Worksheet berlabel Ayo telusuri! dengan kolom pertanyaan, kata kunci, tombol Cari di Google, dan daftar periksa sumber" },
  rancangan: { src: "/media/petunjuk/tugas-rancangan.webp", lebar: 560, alt: "Tugas rancangan kelompok berlabel Ayo merancang! dengan kriteria dan batasan" },
  cetak: { src: "/media/petunjuk/cetak-pdf.webp", lebar: 560, alt: "Kotak Pertemuan 1 selesai dengan tombol Cetak PDF Pertemuan 1" },
  kuis: { src: "/media/petunjuk/kuis.webp", lebar: 470, alt: "Halaman Kuis berisi kartu Pretest dan Posttest" },
  guruSintaks: { src: "/media/petunjuk/guru-sintaks.webp", lebar: 360, alt: "Nama sintaks STEM-CTL tampil di bawah nama tahap pada mode guru" },
  panduanGuru: { src: "/media/petunjuk/panduan-guru.webp", lebar: 560, alt: "Kotak Panduan guru yang sudah dibuka" },
};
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
          umum e-modul, dan <strong>Kuis</strong> untuk membuka pretest dan posttest.
        </p>
        <p class="mt-3 leading-relaxed text-ink-700">
          E-modul juga dapat dipasang di layar utama seperti aplikasi. Di Chrome, pilih menu titik tiga lalu
          <strong>Tambahkan ke layar utama</strong> atau <strong>Instal aplikasi</strong>. Di Safari (iPhone), ketuk
          tombol bagikan lalu <strong>Tambah ke Layar Utama</strong>. Buka e-modul sekali dengan internet dan biarkan
          terbuka sekitar satu menit. Setelah itu, semua halaman dapat dibuka tanpa internet, kecuali video YouTube,
          pretest dan posttest, serta pencarian Google.
        </p>
        <div class="gambar-petunjuk" :style="{ maxWidth: `${gambar.menu.lebar}px` }">
          <GambarZoom :src="gambar.menu.src" :alt="gambar.menu.alt" caption="Gambar 1. Menu di halaman awal." :lebar-asli="gambar.menu.lebar" />
        </div>
      </section>

      <section class="rounded-xl bg-surface p-5">
        <h2 class="mb-2 text-lg font-semibold">2. Memilih kegiatan belajar</h2>
        <p class="leading-relaxed text-ink-700">
          Menu Mulai belajar! menampilkan peta konsep dan tiga kegiatan belajar (KB). Kerjakan KB secara berurutan dari
          KB 1 sampai KB 3. Ketuk kartu KB untuk membuka halaman pengantarnya.
        </p>
        <div class="gambar-petunjuk" :style="{ maxWidth: `${gambar.daftarKb.lebar}px` }">
          <GambarZoom :src="gambar.daftarKb.src" :alt="gambar.daftarKb.alt" caption="Gambar 2. Daftar kegiatan belajar." :lebar-asli="gambar.daftarKb.lebar" />
        </div>
        <p class="mt-4 leading-relaxed text-ink-700">
          Halaman pengantar memuat tujuan pembelajaran dan jalur tujuh tahap. Ketuk tahap 1 yang bertanda
          <strong>Mulai di sini</strong>. Jika kamu sudah pernah membuka KB tersebut, tandanya berubah menjadi
          <strong>Lanjutkan</strong> dan menunjuk tahap terakhir yang kamu buka.
        </p>
        <div class="gambar-petunjuk" :style="{ maxWidth: `${gambar.jalur.lebar}px` }">
          <GambarZoom :src="gambar.jalur.src" :alt="gambar.jalur.alt" caption="Gambar 3. Jalur tahap di halaman pengantar KB." :lebar-asli="gambar.jalur.lebar" />
        </div>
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
          Untuk berpindah tahap, ketuk tombol nama tahap di pojok kanan atas. Daftar tahap akan terbuka. Pilih
          <strong>Pengantar KB</strong> untuk kembali ke halaman pengantar, atau pilih nomor tahap yang ingin kamu buka.
          Tahap yang sudah pernah kamu buka diberi tanda centang. Huruf S, T, E, dan M di sebelah tombol itu menunjukkan
          unsur STEM yang kamu pelajari di tahap tersebut.
        </p>
        <div class="gambar-petunjuk" :style="{ maxWidth: `${gambar.daftarTahap.lebar}px` }">
          <GambarZoom :src="gambar.daftarTahap.src" :alt="gambar.daftarTahap.alt" caption="Gambar 4. Daftar tahap untuk berpindah tahap." :lebar-asli="gambar.daftarTahap.lebar" />
        </div>
        <p class="mt-4 leading-relaxed text-ink-700">
          Isi tahap Penyelidikan cukup panjang, sehingga dibagi menjadi beberapa bagian. Tombol bagian ada di bagian atas
          halaman. Kerjakan bagian secara berurutan. Setelah selesai, tekan tombol bagian berikutnya di akhir halaman.
        </p>
        <div class="gambar-petunjuk" :style="{ maxWidth: `${gambar.bagian.lebar}px` }">
          <GambarZoom :src="gambar.bagian.src" :alt="gambar.bagian.alt" caption="Gambar 5. Tombol bagian di tahap Penyelidikan." :lebar-asli="gambar.bagian.lebar" />
        </div>
      </section>

      <section class="rounded-xl bg-surface p-5">
        <h2 class="mb-2 text-lg font-semibold">4. Mengisi Student e-Worksheet</h2>
        <p class="leading-relaxed text-ink-700">
          Kotak isian dan tabel tempat kamu menulis jawaban disebut Student e-Worksheet. Label di pojok kiri atas kotak
          menunjukkan kegiatan yang kamu lakukan. Label hijau melatih berpikir kritis:
        </p>
        <ul class="mt-2 flex list-disc flex-col gap-1 pl-5 leading-relaxed text-ink-700">
          <li v-for="l in labelBk" :key="l.teks"><strong>{{ l.teks }}</strong> untuk {{ l.guna }};</li>
        </ul>
        <p class="mt-3 leading-relaxed text-ink-700">Label kuning melatih mencari dan memakai informasi:</p>
        <ul class="mt-2 flex list-disc flex-col gap-1 pl-5 leading-relaxed text-ink-700">
          <li v-for="l in labelLi" :key="l.teks"><strong>{{ l.teks }}</strong> untuk {{ l.guna }};</li>
        </ul>
        <p class="mt-3 leading-relaxed text-ink-700">
          Tugas merancang bersama kelompok diberi label <strong>Ayo merancang!</strong>. Kotak tanpa label dipakai untuk
          mencatat hasil pengamatan, misalnya tabel data simulasi.
        </p>
        <div class="gambar-petunjuk" :style="{ maxWidth: `${gambar.worksheet.lebar}px` }">
          <GambarZoom :src="gambar.worksheet.src" :alt="gambar.worksheet.alt" caption="Gambar 6. Student e-Worksheet berlabel Ayo rumuskan!." :lebar-asli="gambar.worksheet.lebar" />
        </div>
        <ul class="mt-4 flex list-disc flex-col gap-2 pl-5 leading-relaxed text-ink-700">
          <li>Ketuk <strong>Petunjuk</strong> di bawah kotak jawaban jika kamu membutuhkan bantuan.</li>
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
        </ul>
      </section>

      <section class="rounded-xl bg-surface p-5">
        <h2 class="mb-2 text-lg font-semibold">5. Simulasi, gambar, dan sumber</h2>
        <p class="leading-relaxed text-ink-700">
          Ketuk tombol <strong>Buka simulasi</strong> untuk membuka simulasi interaktif. Simulasi terbuka di panel
          bersama langkah kerja dan tabel pengamatannya. Ikuti langkah kerjanya, catat hasilnya di tabel, lalu tutup
          panel dengan tombol silang di pojok kanan atas.
        </p>
        <div class="gambar-petunjuk" :style="{ maxWidth: `${gambar.simulasi.lebar}px` }">
          <GambarZoom :src="gambar.simulasi.src" :alt="gambar.simulasi.alt" caption="Gambar 7. Panel simulasi interaktif." :lebar-asli="gambar.simulasi.lebar" />
        </div>
        <p class="mt-4 leading-relaxed text-ink-700">
          Ketuk gambar untuk membukanya lebih besar. Gunakan tombol perbesar dan perkecil untuk melihat bagian kecil.
        </p>
        <p class="mt-3 leading-relaxed text-ink-700">
          Pada kotak <strong>{{ labelPitaLi.LI2 }}</strong>, kamu mencari sumber sendiri di internet. Tulis pertanyaan dan
          kata kuncinya, ketuk <strong>Cari di Google</strong>, lalu catat sumber pilihanmu. Nilai setiap sumber dengan
          daftar periksa: penulis, tujuan, bukti, dan kebaruan. Ketuk <strong>Tambah sumber</strong> jika kamu memakai
          lebih dari satu sumber.
        </p>
        <div class="gambar-petunjuk" :style="{ maxWidth: `${gambar.penelusuran.lebar}px` }">
          <GambarZoom :src="gambar.penelusuran.src" :alt="gambar.penelusuran.alt" caption="Gambar 8. Kotak penelusuran sumber." :lebar-asli="gambar.penelusuran.lebar" />
        </div>
      </section>

      <section class="rounded-xl bg-surface p-5">
        <h2 class="mb-2 text-lg font-semibold">6. Tugas rancangan kelompok</h2>
        <p class="leading-relaxed text-ink-700">
          Tugas rancangan ada di tahap Perancangan Solusi dan dikerjakan bersama kelompok. Kotak tugas memuat kriteria
          yang harus dipenuhi rancanganmu, batasan yang harus ditaati, serta alat dan bahan yang dipakai semua kelompok.
          Bentuk alat dan bahan lainnya bebas sesuai kreativitas kelompokmu. Baca juga rubrik di akhir tahap itu,
          karena guru menilai rancangan akhirmu dengan rubrik tersebut.
        </p>
        <div class="gambar-petunjuk" :style="{ maxWidth: `${gambar.rancangan.lebar}px` }">
          <GambarZoom :src="gambar.rancangan.src" :alt="gambar.rancangan.alt" caption="Gambar 9. Tugas rancangan kelompok." :lebar-asli="gambar.rancangan.lebar" />
        </div>
      </section>

      <section class="rounded-xl bg-surface p-5">
        <h2 class="mb-2 text-lg font-semibold">7. Mengumpulkan jawaban</h2>
        <p class="leading-relaxed text-ink-700">
          Setiap KB dipelajari dalam dua pertemuan. Di akhir tahap terakhir setiap pertemuan ada tombol
          <strong>Cetak PDF Pertemuan</strong>. Simpan jawaban Student e-Worksheet sebagai PDF, lalu kumpulkan ke gurumu.
          Pada pertemuan kedua, satu anggota kelompok juga mencetak PDF tugas rancangan kelompok.
        </p>
        <div class="gambar-petunjuk" :style="{ maxWidth: `${gambar.cetak.lebar}px` }">
          <GambarZoom :src="gambar.cetak.src" :alt="gambar.cetak.alt" caption="Gambar 10. Tombol cetak PDF di akhir pertemuan." :lebar-asli="gambar.cetak.lebar" />
        </div>
      </section>

      <section class="rounded-xl bg-surface p-5">
        <h2 class="mb-2 text-lg font-semibold">8. Kuis dan rangkuman</h2>
        <ul class="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-ink-700">
          <li>
            Menu <strong>Kuis</strong> di halaman awal berisi pretest dan posttest dalam bentuk Google Form. Kerjakan
            hanya ketika gurumu memintanya.
          </li>
          <li>
            Kuis di tahap Evaluasi Pemahaman hanya dapat dijawab satu kali. Setelah kamu memilih, jawaban yang benar dan
            pembahasannya langsung tampil. Pikirkan baik-baik sebelum memilih.
          </li>
          <li>
            Rangkuman KB ada di tahap Pemaparan dan Peninjauan Konsep. Tulis kesimpulanmu, lalu ketuk
            <strong>Kirim kesimpulan dan buka rangkuman</strong>.
          </li>
        </ul>
        <div class="gambar-petunjuk" :style="{ maxWidth: `${gambar.kuis.lebar}px` }">
          <GambarZoom :src="gambar.kuis.src" :alt="gambar.kuis.alt" caption="Gambar 11. Halaman Kuis untuk pretest dan posttest." :lebar-asli="gambar.kuis.lebar" />
        </div>
      </section>

      <section class="rounded-xl bg-surface p-5">
        <h2 class="mb-2 text-lg font-semibold">9. Untuk guru dan validator</h2>
        <p class="leading-relaxed text-ink-700">
          Tambahkan <code class="rounded bg-ink-100 px-1">?guru=1</code> di akhir alamat e-modul untuk membuka mode
          guru. Mode ini menampilkan nama sintaks STEM-CTL di bawah nama tahap, materi prasyarat di halaman pengantar KB,
          nomor Student e-Worksheet di samping labelnya, dan kotak <strong>Panduan guru</strong> di setiap layar. Ketuk
          kotak Panduan guru untuk membuka kegiatan guru dan pertanyaan pemantik.
        </p>
        <div class="gambar-petunjuk" :style="{ maxWidth: `${gambar.guruSintaks.lebar}px` }">
          <GambarZoom :src="gambar.guruSintaks.src" :alt="gambar.guruSintaks.alt" caption="Gambar 12. Nama sintaks pada mode guru." :lebar-asli="gambar.guruSintaks.lebar" />
        </div>
        <div class="gambar-petunjuk" :style="{ maxWidth: `${gambar.panduanGuru.lebar}px` }">
          <GambarZoom :src="gambar.panduanGuru.src" :alt="gambar.panduanGuru.alt" caption="Gambar 13. Kotak Panduan guru." :lebar-asli="gambar.panduanGuru.lebar" />
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.gambar-petunjuk {
  margin-top: 1rem;
  width: 100%;
}
</style>
