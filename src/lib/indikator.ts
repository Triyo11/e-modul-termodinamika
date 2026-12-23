// Nama indikator mengikuti hasil sintesis Bab II proposal:
// berpikir kritis (Tabel 2.5) dan literasi informasi (Tabel 2.7), masing-masing empat indikator sejak 15 Des 2026.
export const namaIndikator: Record<string, string> = {
  BK1: "Merumuskan masalah",
  BK2: "Memberikan argumen",
  BK3: "Melakukan deduksi",
  BK4: "Melakukan induksi",
  LI1: "Menganalisis kebutuhan informasi",
  LI2: "Menelusuri dan memilih sumber informasi",
  LI3: "Mengintegrasikan informasi dari berbagai sumber",
  LI4: "Menggunakan informasi untuk memecahkan masalah",
};

/** Kode indikator sebuah blok. Rubrik memakai gabungan kode dari setiap aspeknya. */
export function kodeIndikatorBlok(blok: unknown): string[] {
  const b = blok as {
    indikatorVariabel?: string[];
    kriteria?: { indikatorVariabel?: string[] }[];
    soalLanjutan?: { indikatorVariabel?: string[] }[];
  };
  const kode = new Set<string>(b.indikatorVariabel ?? []);
  for (const k of b.kriteria ?? []) for (const x of k.indikatorVariabel ?? []) kode.add(x);
  for (const k of b.soalLanjutan ?? []) for (const x of k.indikatorVariabel ?? []) kode.add(x);
  return [...kode].sort();
}

/**
 * Label pita untuk tugas berpikir kritis, menurut indikatornya (keputusan pengguna 23 Des 2026):
 * BK1 "Ayo rumuskan!", BK2 "Ayo beri alasan!", BK3 "Ayo bernalar!", BK4 "Ayo simpulkan!".
 */
export const labelPitaBk: Record<string, string> = {
  BK1: "Ayo rumuskan!",
  BK2: "Ayo beri alasan!",
  BK3: "Ayo bernalar!",
  BK4: "Ayo simpulkan!",
};
export function labelBk(kode: string[]): string {
  const bk = kode.find((k) => k.startsWith("BK"));
  return (bk && labelPitaBk[bk]) || "Ayo bernalar!";
}

/**
 * Label pita untuk tugas literasi informasi, menurut indikatornya (keputusan pengguna 23 Des 2026):
 * LI1 "Ayo petakan!", LI2 "Ayo telusuri!", LI3 "Ayo padukan!", LI4 "Ayo selesaikan!".
 */
export const labelPitaLi: Record<string, string> = {
  LI1: "Ayo petakan!",
  LI2: "Ayo telusuri!",
  LI3: "Ayo padukan!",
  LI4: "Ayo selesaikan!",
};
export function labelLi(kode: string[]): string {
  const li = kode.find((k) => k.startsWith("LI"));
  return (li && labelPitaLi[li]) || "Ayo berliterasi!";
}
