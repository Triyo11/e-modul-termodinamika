// Nama indikator mengikuti hasil sintesis Bab II proposal:
// berpikir kritis (Tabel 2.5) dan literasi informasi (Tabel 2.7, revisi 20 Nov 2026).
export const namaIndikator: Record<string, string> = {
  BK1: "Merumuskan masalah",
  BK2: "Memberikan argumen",
  BK3: "Melakukan deduksi",
  BK4: "Melakukan induksi",
  BK5: "Menarik kesimpulan",
  LI1: "Menganalisis kebutuhan informasi",
  LI2: "Menentukan strategi penelusuran informasi",
  LI3: "Mengevaluasi informasi dan sumbernya",
  LI4: "Mengintegrasikan informasi dari berbagai sumber",
  LI5: "Menggunakan informasi untuk memecahkan masalah",
};

/** Kode indikator sebuah blok. Rubrik memakai gabungan kode dari setiap aspeknya. */
export function kodeIndikatorBlok(blok: unknown): string[] {
  const b = blok as { indikatorVariabel?: string[]; kriteria?: { indikatorVariabel?: string[] }[] };
  const kode = new Set<string>(b.indikatorVariabel ?? []);
  for (const k of b.kriteria ?? []) for (const x of k.indikatorVariabel ?? []) kode.add(x);
  return [...kode].sort();
}
