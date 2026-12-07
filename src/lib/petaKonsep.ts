// Isi peta konsep termodinamika versi 5 (3 KB; keputusan 3 Des 2026, dikukuhkan 7 Des 2026).
// Urutan sub materi 1-3 mengikuti urutan kegiatan belajar dalam e-modul.
// Pengelompokan mengikuti urutan Serway, Vuille, & Faughn (2009): suhu dan Hukum Ke-Nol
// bersama gas ideal, Hukum Pertama bersama proses, Hukum Kedua bersama mesin kalor dan pompa kalor.

export type Konsep = { nama: string; hubungan?: string; anak?: string[] };
export type SubMateri = {
  nama: string;
  /** Kata penghubung dari judul sub materi ke konsep di bawahnya. */
  hubungan: string;
  /** Kata penghubung ke sub materi berikutnya. */
  keBerikutnya?: string;
  konsep: Konsep[];
};

export const akarPetaKonsep = { nama: "Termodinamika", hubungan: "mengkaji" };

export const petaKonsep: SubMateri[] = [
  {
    nama: "Sistem Termodinamika dan Gas Ideal",
    hubungan: "membahas",
    keBerikutnya: "mengalami",
    konsep: [
      { nama: "Suhu", hubungan: "diukur berdasarkan", anak: ["Hukum Ke-Nol (kesetimbangan termal)"] },
      {
        nama: "Sistem dan Lingkungan",
        hubungan: "dibedakan menjadi",
        anak: ["Sistem Terbuka", "Sistem Tertutup", "Sistem Terisolasi"],
      },
      { nama: "Sifat Sistem", hubungan: "digolongkan menjadi", anak: ["Sifat Intensif", "Sifat Ekstensif"] },
      {
        nama: "Persamaan Gas Ideal",
        hubungan: "merangkum",
        anak: ["Hukum Boyle", "Hukum Charles", "Hukum Gay-Lussac", "Hukum Avogadro"],
      },
      { nama: "Gas Ideal dan Gas Nyata" },
    ],
  },
  {
    nama: "Proses Termodinamika dan Hukum Pertama",
    hubungan: "membahas",
    keBerikutnya: "arahnya dibatasi",
    konsep: [
      { nama: "Diagram p-V", hubungan: "luas di bawah kurvanya menyatakan", anak: ["Usaha oleh Gas (W)"] },
      {
        nama: "Hukum Pertama Termodinamika",
        hubungan: "menghubungkan",
        anak: ["Kalor (Q)", "Usaha (W)", "Energi Dalam (ΔU)"],
      },
      {
        nama: "Empat Proses Termodinamika",
        hubungan: "terdiri atas",
        anak: ["Isobarik (p tetap)", "Isokhorik (V tetap)", "Isotermal (T tetap)", "Adiabatik (Q = 0)"],
      },
    ],
  },
  {
    nama: "Hukum Kedua dan Penerapannya",
    hubungan: "membahas",
    konsep: [
      {
        nama: "Proses Reversibel dan Ireversibel",
        hubungan: "dibedakan menjadi",
        anak: ["Proses Reversibel", "Proses Ireversibel"],
      },
      {
        nama: "Hukum Kedua Termodinamika",
        hubungan: "dirumuskan oleh",
        anak: ["Rumusan Kelvin-Planck", "Rumusan Clausius"],
      },
      { nama: "Mesin Kalor", hubungan: "membahas", anak: ["Efisiensi Mesin", "Siklus Carnot"] },
      {
        nama: "Pompa Kalor dan Mesin Pendingin",
        hubungan: "membahas",
        anak: ["Koefisien Performansi"],
      },
      { nama: "Entropi", hubungan: "menunjukkan", anak: ["Arah Proses Alami"] },
    ],
  },
];
