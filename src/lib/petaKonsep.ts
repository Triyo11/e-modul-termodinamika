// Isi peta konsep termodinamika (versi 4, 12 Okt 2026; sama dengan Peta-Konsep-Termodinamika versi 3.png).
// Urutan sub materi 1-5 mengikuti urutan penyusunan KB dalam e-modul.

export type Konsep = { nama: string; hubungan?: string; anak?: string[] };
export type SubMateri = {
  nama: string;
  /** Kata penghubung dari judul sub materi ke konsep di bawahnya. */
  hubungan: string;
  /** Kata penghubung ke sub materi berikutnya. */
  keBerikutnya?: string;
  konsep: Konsep[];
};

export const akarPetaKonsep = { nama: "Termodinamika", hubungan: "mencakup" };

export const petaKonsep: SubMateri[] = [
  {
    nama: "Gas Ideal",
    hubungan: "terdiri atas",
    keBerikutnya: "sebagai sistem",
    konsep: [
      { nama: "Pengertian Gas Ideal", hubungan: "ditinjau dari", anak: ["Sifat Makroskopik", "Sifat Mikroskopik"] },
      {
        nama: "Hukum-hukum tentang Gas",
        hubungan: "terdiri atas",
        anak: ["Hukum Boyle", "Hukum Charles", "Hukum Gay-Lussac", "Hukum Avogadro"],
      },
      { nama: "Gas Ideal dan Gas Nyata" },
    ],
  },
  {
    nama: "Konsep Dasar Termodinamika",
    hubungan: "membahas",
    keBerikutnya: "mengalami",
    konsep: [
      {
        nama: "Sistem dan Lingkungan",
        hubungan: "dibedakan menjadi",
        anak: ["Sistem Terbuka", "Sistem Tertutup", "Sistem Terisolasi"],
      },
      { nama: "Sifat-sifat Termodinamika", hubungan: "terdiri atas", anak: ["Sifat Intensif", "Sifat Ekstensif"] },
    ],
  },
  {
    nama: "Proses Termodinamika",
    hubungan: "membahas",
    keBerikutnya: "dijelaskan oleh",
    konsep: [
      { nama: "Diagram p-V" },
      { nama: "Usaha oleh Gas" },
      {
        nama: "Empat Proses Termodinamika",
        hubungan: "terdiri atas",
        anak: ["Isobarik", "Isokhorik", "Isotermal", "Adiabatik"],
      },
    ],
  },
  {
    nama: "Hukum-hukum Termodinamika",
    hubungan: "membahas",
    keBerikutnya: "diterapkan pada",
    konsep: [
      { nama: "Hukum Ke-Nol Termodinamika", hubungan: "membahas", anak: ["Kesetimbangan Termal"] },
      {
        nama: "Hukum Pertama Termodinamika",
        hubungan: "menghubungkan",
        anak: ["Kalor (Q)", "Usaha (W)", "Energi Dalam (ΔU)"],
      },
      {
        nama: "Proses Reversibel dan Ireversibel",
        hubungan: "dibedakan menjadi",
        anak: ["Proses Reversibel", "Proses Ireversibel"],
      },
      {
        nama: "Hukum Kedua Termodinamika",
        hubungan: "membahas",
        anak: ["Rumusan Kelvin-Planck", "Rumusan Clausius", "Entropi"],
      },
    ],
  },
  {
    nama: "Mesin Kalor dan Pompa Kalor",
    hubungan: "membahas",
    konsep: [
      { nama: "Mesin Kalor", hubungan: "membahas", anak: ["Siklus Carnot", "Efisiensi Mesin"] },
      { nama: "Pompa Kalor", hubungan: "membahas", anak: ["Mesin Pendingin", "Koefisien Performansi"] },
    ],
  },
];
