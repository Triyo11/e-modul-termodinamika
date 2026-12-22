export interface KeteranganSimbol {
  simbol: string;
  arti: string;
  satuan: string;
}

export interface BlokGambar {
  tipe: "gambar";
  src: string | null;
  alt: string;
  rasio?: string;
  /** Lebar maksimum bingkai (px), agar teks di dalam SVG tidak membesar melebihi teks isi. */
  lebarMaks?: number;
  caption?: string;
  sumber?: string | null;
  status?: string;
}

export interface BlokVideo {
  tipe: "video";
  src: string | null;
  /** ID video YouTube (mis. "0KiUCm-1B6k"). Jika diisi, video disematkan dari YouTube, bukan dari src. */
  youtube?: string;
  /** Detik awal dan akhir potongan video YouTube yang diputar (opsional). */
  mulai?: number;
  selesai?: number;
  /** Subtitle bahasa Indonesia buatan sendiri; waktu dalam detik video asli. */
  subtitle?: { mulai: number; selesai: number; teks: string }[];
  poster?: string | null;
  alt: string;
  rasio?: string;
  caption?: string;
  sumber?: string | null;
  status?: string;
}

export interface BlokTeks {
  tipe: "teks";
  /** Subjudul kecil di atas paragraf (gaya buku pelajaran). */
  subjudul?: string;
  /** Paragraf; istilah penting ditandai **tebal**, rumus ditulis $...$. */
  isi: string;
  /** true = mulai kotak materi baru (topik berbeda dari paragraf sebelumnya). */
  kotakBaru?: boolean;
  /** Blok ini dan semua blok setelahnya di layar yang sama terkunci sampai syaratnya terpenuhi. */
  kunci?: SyaratKunci;
}

/**
 * Syarat membuka bagian terkunci. Pakai salah satu:
 * - tabel: tabel isian (mis. di panel simulasi) sudah terisi. minBaris = jumlah baris yang semua kolom
 *   angkanya terisi; samaKolom = dua kolom yang nilainya harus sama (selisih <= toleransi) pada salah satu baris.
 * - isian: jawaban isian teks sudah ditulis, paling sedikit minKarakter huruf (bawaan 20).
 */
export interface SyaratKunci {
  tabel?: string;
  isian?: string;
  minBaris?: number;
  samaKolom?: [string, string];
  toleransi?: number;
  minKarakter?: number;
  pesan?: string;
}

/** Kutipan: bunyi hukum, definisi resmi, atau pernyataan penting yang ditonjolkan. */
export interface BlokKutipan {
  tipe: "kutipan";
  /** Label kecil di atas kutipan, mis. "Bunyi Hukum Ke-Nol Termodinamika". */
  label?: string;
  isi: string;
}

export interface BlokIsian {
  tipe: "isian";
  id: string;
  format: "teks-panjang" | "angka" | "pilih-kelompok";
  inputmode?: string;
  pertanyaan: string;
  petunjuk?: string;
  baris?: number;
  satuan?: string;
  toleransi?: number;
  jawabanRujukan?: number;
  indikatorVariabel?: string[];
  /** Khusus format "pilih-kelompok". */
  butir?: string[];
  kelompok?: string[];
  kunci?: Record<string, string>;
  wajibSumber?: boolean;
  minSumber?: number;
  /**
   * Soal tambahan di dalam kotak worksheet yang sama (format teks panjang). Setiap soal punya id
   * sendiri sehingga jawabannya tersimpan terpisah. Dipakai bila beberapa soal melatih variabel yang sama.
   */
  soalLanjutan?: SoalLanjutan[];
}

export interface SoalLanjutan {
  id: string;
  pertanyaan: string;
  petunjuk?: string;
  baris?: number;
  indikatorVariabel?: string[];
}

export interface BlokTabel {
  tipe: "tabel";
  /** Jangkar untuk tautan [teks](#id) dari bagian lain. */
  id?: string;
  judul?: string;
  mobile?: "kartu" | string;
  kolom: string[];
  baris: string[][];
  sumber?: string;
  /** id blok tabel-isian yang harus diisi murid dulu sebelum tabel ini (mis. tabel rujukan) dibuka. */
  tampilSetelah?: string;
}

export interface BlokCallout {
  tipe: "callout";
  id?: string;
  gaya: "hati-hati" | "ingat" | "tahukah" | string;
  judul?: string;
  isi: string;
}

export type IdWidgetSimulasi = "partikel-gas" | "difusi" | "energi-termal" | "efek-rumah-kaca";

export interface BlokSimulasi {
  tipe: "simulasi";
  widget: IdWidgetSimulasi;
  judul?: string;
  /** Langkah kerja, ditampilkan sebagai daftar bernomor. */
  instruksi?: string[];
  /**
   * Id blok di layar yang sama (tabel data, isian, catatan) yang dikerjakan bersama simulasi.
   * Blok-blok ini dipindah ke panel simulasi dan tidak tampil di alur materi.
   */
  lembarKerja?: string[];
  /** true = tombol "Buka simulasi" tampil di dalam kotak paragraf sebelumnya, bukan sebagai kartu sendiri. */
  sematkan?: boolean;
}

export interface BlokRumus {
  tipe: "rumus";
  /** Jangkar tautan dalam untuk rumus tanpa nomor, mis. [teks](#rumus-perubahan-tekanan-volume). */
  id?: string;
  nomor?: string;
  tex: string;
  keterangan?: KeteranganSimbol[];
}

export interface BlokContoh {
  tipe: "contoh";
  judul?: string;
  soal: string;
  langkah: string[];
  catatan?: string;
}

export interface OpsiKuis {
  id: string;
  teks: string;
}

export interface BlokKuis {
  tipe: "kuis";
  id: string;
  pertanyaan: string;
  opsi: OpsiKuis[];
  kunci: string;
  pembahasan?: string;
  indikatorVariabel?: string[];
  jenisPenilaian?: "formatif" | "autentik";
}

export interface BlokAnimasi {
  tipe: "animasi";
  mp4: string;
  webm?: string;
  poster?: string;
  alt: string;
  rasio?: string;
  caption?: string;
  sumber?: string;
}

export interface BlokKebutuhanInformasi {
  tipe: "kebutuhan-informasi";
  id: string;
  pertanyaan: string;
  petunjuk?: string;
  kolom: string[];
  jumlahBaris: number;
  indikatorVariabel?: string[];
}

export interface KolomTabelIsian {
  kunci: string;
  label: string;
  satuan: string;
  tipe: "angka" | "hitung" | "teks";
  /** Ekspresi aritmetika sederhana memakai kunci kolom lain, mis. "p*V" atau "1/V". */
  hitung?: string;
}

export interface BlokTabelIsian {
  tipe: "tabel-isian";
  id: string;
  judul?: string;
  instruksi?: string;
  kolom: KolomTabelIsian[];
  jumlahBaris: number;
  /** Isi awal yang terkunci, per baris lalu per kolom (mis. nama proses di kolom pertama). */
  barisAwal?: string[][];
  indikatorVariabel?: string[];
  /** Tabel pengamatan pada simulasi interaktif: tetap di kotak worksheet, tanpa label pita atau nomor (keputusan 22 Des 2026). */
  tanpaLabel?: boolean;
}

export interface TautanSumber {
  judul: string;
  penerbit: string;
  url: string;
  kegunaan?: string;
  bahasa?: string;
}

export interface BlokTautanSumber {
  tipe: "tautan-sumber";
  judul?: string;
  /** Blok ini dan semua blok setelahnya di layar yang sama terkunci sampai syaratnya terpenuhi. */
  kunci?: SyaratKunci;
  daftar: TautanSumber[];
}

export interface LangkahRancangan {
  id: string;
  tahap: string;
  instruksi: string;
  format: "teks-panjang" | "tabel" | "unggah-atau-teks" | "diagram-pv";
  kolom?: string[];
  jumlahBaris?: number;
}

export interface BlokTugasRancangan {
  tipe: "tugas-rancangan";
  id: string;
  judul: string;
  masalah: string;
  kriteria: string[];
  batasan: string[];
  /** Tabel alat dan bahan yang disediakan, tampil di dalam kotak tugas di bawah kriteria dan batasan. */
  alatBahan?: BlokTabel;
  peranKelompok: { peran: string; tugas: string }[];
  langkah: LangkahRancangan[];
  produk?: string;
  rubrik?: string;
  indikatorVariabel?: string[];
}

export interface BlokTugasRancanganLanjutan {
  tipe: "tugas-rancangan-lanjutan";
  tugas: string;
  langkah: LangkahRancangan[];
}

export interface BlokGrafikData {
  tipe: "grafik-data";
  id: string;
  /** id blok tabel-isian yang datanya dipakai. */
  sumberData: string;
  sumbuX: string;
  sumbuY: string;
  labelX: string;
  labelY: string;
  garisTren?: "linear-melalui-nol" | string;
  instruksi?: string;
  /** Beberapa seri pada sumbu Y (menggantikan sumbuY bila diisi); tiap seri diberi legenda. */
  seri?: { kunci: string; label: string }[];
  /** Hubungkan titik-titik setiap seri dengan garis (untuk data terhadap waktu). */
  hubungkanTitik?: boolean;
  /** Garis acuan mendatar, misalnya nilai ramalan. */
  garisAcuanY?: { nilai: number; label: string } | { nilai: number; label: string }[];
  /** Sumbu Y dimulai dari nol agar perubahan kecil tidak tampak dilebih-lebihkan. */
  yMulaiNol?: boolean;
}

export interface BlokRefleksi {
  tipe: "refleksi";
  id: string;
  /** id blok isian yang jawabannya ditampilkan ulang. */
  tinjauUlang?: string;
  pengantar?: string;
  pertanyaan: string[];
  indikatorVariabel?: string[];
}

export interface BlokRubrik {
  tipe: "rubrik";
  id: string;
  judul: string;
  untuk?: string;
  skala: number[];
  /** stem: unsur STEM yang dinilai aspek itu (S, T, E, M), mengikuti tahap penilaian autentik Maryani et al. (2024). */
  kriteria: { aspek: string; indikatorVariabel?: string[]; stem?: string[]; deskriptor: Record<string, string> }[];
  jenisPenilaian?: "formatif" | "autentik";
}

export type ProsesPV = "isobarik" | "isokhorik" | "isotermal" | "adiabatik";

export interface BlokDiagramPV {
  tipe: "diagram-pv";
  id: string;
  /** jelajah: satu proses dari keadaan awal. rancang: murid menyusun siklus tertutup. */
  mode: "jelajah" | "rancang";
  untukLangkah?: string;
  sumbu: { pMin: number; pMax: number; VMin: number; VMax: number; satuanP: string; satuanV: string };
  keadaanAwal?: { p: number; V: number };
  batas?: { pMin: number; pMax: number; VMin: number; VMax: number };
  prosesTersedia: ProsesPV[];
  /** Tetapan Laplace untuk proses adiabatik (pV^gamma = konstan). Bawaan 1,4 (udara, gas diatomik). */
  gamma?: number;
  maksAlternatif?: number;
  tampilkanLuas?: boolean;
  instruksi?: string;
}

export interface RentangSuhu {
  min: number;
  max: number;
  awal: number;
  langkah: number;
  satuan: string;
}

export interface BlokWidgetCarnot {
  tipe: "widget-carnot";
  id: string;
  TH: RentangSuhu;
  TC: RentangSuhu;
  tampilkan: ("siklus-pv" | "efisiensi-carnot" | "koefisien-performansi-carnot")[];
  instruksi?: string;
}

/** Pemilih variasi rancangan: blok lain yang memiliki field `variasi` hanya tampil jika variasinya dipilih. */
export interface BlokPilihVariasi {
  tipe: "pilih-variasi";
  id: string;
  judul?: string;
  petunjuk?: string;
  pilihan: { kode: string; nama: string; ringkas?: string }[];
}

/** Field bersama: blok bertanda variasi (mis. "A") hanya tampil jika variasi itu dipilih di blok pilih-variasi. */
/**
 * Field bersama:
 * - variasi (mis. "A"): blok hanya tampil jika variasi itu dipilih di blok pilih-variasi.
 * - versi (mis. "2"): blok hanya tampil di versi e-modul itu. Versi dipilih dengan ?versi=2 di URL;
 *   tanpa parameter berarti versi "1". Blok tanpa versi tampil di semua versi.
 */
export type Blok = BlokDasar & { variasi?: string; versi?: string };

/**
 * Penelusuran mandiri: murid menulis pertanyaan penelusuran dan kata kunci. E-modul membuka hasil Google
 * di tab baru, lalu murid mencatat sumber yang dipilihnya, menilainya dengan daftar periksa, dan
 * menuliskan alasan memilihnya.
 */
export interface BlokPenelusuran {
  tipe: "penelusuran";
  id: string;
  judul?: string;
  pengantar?: string;
  petunjuk?: string;
  minSumber?: number;
  /** Contoh kata kunci di kotak isian, mis. '"kaleng aerosol" komposisi'. */
  contohKataKunci?: string;
  /** Daftar periksa yang dijawab murid untuk setiap sumber (penulis, tujuan, bukti, kebaruan). */
  daftarPeriksa?: { id: string; aspek: string; pertanyaan: string }[];
  indikatorVariabel?: string[];
}

export type BlokDasar =
  | BlokDiagramPV
  | BlokWidgetCarnot
  | BlokGambar
  | BlokVideo
  | BlokKebutuhanInformasi
  | BlokTabelIsian
  | BlokTautanSumber
  | BlokTugasRancangan
  | BlokTugasRancanganLanjutan
  | BlokGrafikData
  | BlokRefleksi
  | BlokRubrik
  | BlokTeks
  | BlokKutipan
  | BlokIsian
  | BlokTabel
  | BlokCallout
  | BlokSimulasi
  | BlokRumus
  | BlokContoh
  | BlokKuis
  | BlokAnimasi
  | BlokPilihVariasi
  | BlokPenelusuran;

export interface Layar {
  id: string;
  judul: string;
  /** Skema 1.x */
  peran?: string;
  /** Skema stem-ctl-2.0 */
  tahap?: string;
  /** Tahap yang panjang dapat dibagi menjadi beberapa bagian (halaman) bernomor 1, 2, 3, ... */
  bagian?: number;
  /** Judul bagian; cukup ditulis pada layar pertama bagian itu. */
  judulBagian?: string;
  stem?: string[];
  indikatorTahap?: { bk?: string[]; li?: string[] };
  peranGuru?: string;
  /** Panduan rinci untuk guru. Hanya tampil dalam mode guru (?guru=1). */
  panduanGuru?: PanduanGuru;
  blok: Blok[];
}

export interface PanduanGuru {
  kegiatan: string[];
  pertanyaanPemantik?: string[];
  antisipasi?: string[];
}

export interface TujuanPembelajaranBerkode {
  kode: string;
  teks: string;
  kajianTeori?: string[];
}

export interface Glosarium {
  istilah: string;
  arti: string;
}

export interface Rangkuman {
  judul: string;
  /** id blok isian kesimpulan di tahap refleksi; rangkuman tampil tepat setelah blok ini. */
  tampilSetelah: string;
  /** Satu poin per kode tujuan pembelajaran. */
  poin: { tp: string; teks: string }[];
  literasiInformasi: string;
  /** Nomor blok rumus di berkas yang sama, mis. ["1.1", "1.2"]. */
  rumusKunci: string[];
}

export interface Kegiatan {
  id: string;
  versi: string;
  skema?: string;
  kb?: number;
  model?: string;
  fenomena?: string[];
  simulasiUtama?: string[];
  catatanPengembang?: string[];
  revisiTerakhir: string;
  statusValidasi: string;
  judul: string;
  subJudul: string;
  bab: string;
  fase: string;
  kelas: string;
  alokasiWaktu: number | null;
  prasyarat: string[];
  tujuanPembelajaran: (string | TujuanPembelajaranBerkode)[];
  /** Pembagian tahap per pertemuan tatap muka (nomor pertemuan dihitung sejak KB 1). Dipakai halaman cetak PDF. */
  pertemuan?: { ke: number; tahap: string[] }[];
  layar: Layar[];
  rangkuman?: Rangkuman;
  glosarium: Glosarium[];
  referensi: string[];
}
