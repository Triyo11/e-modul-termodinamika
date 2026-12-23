import type { Kegiatan, Layar } from "@/types/kegiatan";

/**
 * Nama tahap yang tampil ke murid (bahasa murid, keputusan pengguna 29 Nov 2026;
 * bertanya dan pemodelan diganti 21 Des 2026 mengikuti isi tahap yang baru).
 * Nama sintaks STEM-CTL tetap dipakai di tesis dan panduan guru: lihat namaSintaks.
 */
export const labelTahap: Record<string, string> = {
  apersepsi: "Apersepsi",
  konsep: "Konsep",
  penerapan: "Penerapan",
  latihan: "Latihan",
  konstruktivisme: "Pengenalan Masalah",
  inkuiri: "Penyelidikan",
  bertanya: "Pertanyaan Pemantik",
  "masyarakat-belajar": "Perancangan Solusi",
  pemodelan: "Demonstrasi Alat",
  refleksi: "Pemaparan dan Peninjauan Konsep",
  "penilaian-autentik": "Evaluasi Pemahaman",
};

/** Nama sintaks STEM-CTL (Tabel 2.3); hanya ditampilkan di mode guru (?guru=1). */
export const namaSintaks: Record<string, string> = {
  konstruktivisme: "Konstruktivisme",
  inkuiri: "Inkuiri",
  bertanya: "Bertanya",
  "masyarakat-belajar": "Masyarakat belajar",
  pemodelan: "Pemodelan",
  refleksi: "Refleksi",
  "penilaian-autentik": "Penilaian autentik",
};

/** Kalimat penjelas: apa yang murid lakukan di setiap tahap (mengikuti kegiatan murid di Tabel 2.3). */
export const penjelasTahap: Record<string, string> = {
  konstruktivisme: "Amati kejadiannya, tulis dugaanmu, lalu rumuskan pertanyaan dan informasi yang kamu butuhkan.",
  inkuiri: "Coba simulasi, kumpulkan data, dan cari sumber terpercaya untuk menguji dugaanmu.",
  bertanya: "Jawab pertanyaan pemantik dari gurumu beserta alasannya, lalu tulis pertanyaan lanjutan dan informasi yang perlu kamu cari.",
  "masyarakat-belajar": "Bersama kelompokmu, tetapkan masalah, bandingkan gagasan, lalu rancang, rakit, dan uji alatmu.",
  pemodelan: "Amati alat dasar yang diperagakan gurumu, jelaskan prinsip kerjanya, lalu usulkan cara mengembangkannya.",
  refleksi: "Paparkan alat rancanganmu dan beri umpan balik, olah data kelas, tinjau dugaan awalmu dan tulis kesimpulanmu, lalu jawab masalah di awal kegiatan.",
  "penilaian-autentik": "Kerjakan kuis dan kumpulkan hasil kerjamu untuk dinilai guru.",
};

/** Warna pastel per tahap STEM-CTL (token di style.css), untuk judul dan label tahap. */
// Judul dan label semua tahap memakai satu warna (peach); urutan tahap ditunjukkan
// oleh angka 1-7 (keputusan 7 Des 2026). Warna pastel lama: pink, biru, kuning, mint, peach, lavender, pink.
export const warnaTahap: Record<string, string> = {
  konstruktivisme: "var(--color-peran-tahap)",
  inkuiri: "var(--color-peran-tahap)",
  bertanya: "var(--color-peran-tahap)",
  "masyarakat-belajar": "var(--color-peran-tahap)",
  pemodelan: "var(--color-peran-tahap)",
  refleksi: "var(--color-peran-tahap)",
  "penilaian-autentik": "var(--color-peran-tahap)",
};

/** Kepanjangan huruf STEM pada label layar. */
export const labelStem: Record<string, string> = {
  S: "Sains (Science)",
  T: "Teknologi (Technology)",
  E: "Rekayasa (Engineering)",
  R: "Rekayasa (Engineering)",
  M: "Matematika (Mathematics)",
};

export interface Tahap {
  /** Dipakai di URL, mis. /materi/1/inkuiri. */
  id: string;
  label: string;
  /** Semua layar milik tahap ini, urut seperti di berkas konten (KB 1 punya dua layar inkuiri). */
  layar: Layar[];
}

export function idTahapLayar(l: Layar): string {
  return l.tahap ?? l.peran ?? l.id;
}

/** Mengelompokkan layar kegiatan per tahap, urut menurut kemunculan pertama tiap tahap. */
export function kelompokkanTahap(kegiatan: Kegiatan): Tahap[] {
  const peta = new Map<string, Layar[]>();
  for (const l of kegiatan.layar) {
    const id = idTahapLayar(l);
    const daftar = peta.get(id);
    if (daftar) daftar.push(l);
    else peta.set(id, [l]);
  }
  return [...peta].map(([id, layar]) => ({ id, label: labelTahap[id] ?? layar[0]!.judul, layar }));
}

// ---------- Riwayat tahap per KB (localStorage) ----------
const kunciDibuka = (kb: number) => `materi:tahap-dibuka:${kb}`;
const kunciTerakhir = (kb: number) => `materi:tahap-terakhir:${kb}`;

export function bacaTahapDibuka(kb: number): string[] {
  try {
    const isi = JSON.parse(localStorage.getItem(kunciDibuka(kb)) ?? "[]");
    return Array.isArray(isi) ? isi.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function catatTahapDibuka(kb: number, id: string): string[] {
  const daftar = bacaTahapDibuka(kb);
  if (!daftar.includes(id)) daftar.push(id);
  try {
    localStorage.setItem(kunciDibuka(kb), JSON.stringify(daftar));
    localStorage.setItem(kunciTerakhir(kb), id);
  } catch {
    /* localStorage tidak tersedia */
  }
  return daftar;
}

export function bacaTahapTerakhir(kb: number): string | null {
  try {
    return localStorage.getItem(kunciTerakhir(kb));
  } catch {
    return null;
  }
}
