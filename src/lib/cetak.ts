import type { Blok, Kegiatan, Layar } from "@/types/kegiatan";
import { kodeIndikatorBlok, labelBk, labelLi } from "@/lib/indikator";
import { hitungNomorWorksheet } from "@/lib/worksheet";
import { idTahapLayar, labelTahap } from "@/lib/tahap";

/**
 * Fitur cetak PDF (keputusan pengguna 19 Des 2026): murid mengumpulkan PDF hasil pengerjaan, guru mengoreksi dari PDF.
 * - PDF individu per pertemuan: semua Student e-Worksheet pada tahap-tahap pertemuan itu (lihat `pertemuan` di konten).
 * - PDF kelompok per KB: tugas rancangan dan lanjutannya, serta tabel dan grafik data kelompok di tahap masyarakat belajar.
 * Kuis tidak ikut dicetak karena sudah berumpan balik otomatis.
 */

/** Tipe blok yang jawabannya dicetak. */
const TIPE_CETAK = new Set<Blok["tipe"]>([
  "isian",
  "kebutuhan-informasi",
  "tabel-isian",
  "refleksi",
  "tugas-rancangan",
  "tugas-rancangan-lanjutan",
  "penelusuran",
  "grafik-data",
  "diagram-pv",
]);

/** Blok milik kelompok: tugas rancangan, atau tabel/grafik data uji di tahap masyarakat belajar. */
export function blokKelompok(blok: Blok, layar: Layar): boolean {
  if (blok.tipe === "tugas-rancangan" || blok.tipe === "tugas-rancangan-lanjutan") return true;
  return idTahapLayar(layar) === "masyarakat-belajar" && (blok.tipe === "tabel-isian" || blok.tipe === "grafik-data");
}

export interface ItemCetak {
  blok: Blok;
  layar: Layar;
  nomor?: string;
  pita?: string;
}

export interface BagianCetak {
  tahap: string;
  label: string;
  item: ItemCetak[];
}

export function pitaBlok(blok: Blok): string | undefined {
  if (blok.tipe === "tugas-rancangan" || blok.tipe === "tugas-rancangan-lanjutan") return "Ayo merancang!";
  const kode = kodeIndikatorBlok(blok);
  const urutan = ((blok as { indikatorVariabel?: string[] }).indikatorVariabel ?? kode).map((k) => k.slice(0, 2));
  const teks = [...new Set(urutan)]
    .filter((k) => k === "BK" || k === "LI")
    .map((k) => (k === "BK" ? labelBk(kode) : labelLi(kode)));
  return teks.length ? teks.join(" · ") : undefined;
}

/** Isi PDF: `pertemuan` = nomor pertemuan untuk PDF individu, atau "kelompok" untuk PDF kelompok satu KB. */
export function susunIsiCetak(kegiatan: Kegiatan, bagian: number | "kelompok"): BagianCetak[] {
  const nomor = hitungNomorWorksheet(kegiatan);
  const tahapDipilih =
    bagian === "kelompok" ? null : new Set(kegiatan.pertemuan?.find((p) => p.ke === bagian)?.tahap ?? []);
  const hasil: BagianCetak[] = [];
  for (const layar of kegiatan.layar) {
    const tahap = idTahapLayar(layar);
    if (tahapDipilih && !tahapDipilih.has(tahap)) continue;
    for (const blok of layar.blok) {
      if (!TIPE_CETAK.has(blok.tipe)) continue;
      if ((bagian === "kelompok") !== blokKelompok(blok, layar)) continue;
      // Grafik dan diagram p-V tanpa kode indikator hanya alat bantu; yang dicetak hanya yang dinilai.
      if ((blok.tipe === "grafik-data" || blok.tipe === "diagram-pv") && bagian !== "kelompok" && !kodeIndikatorBlok(blok).length && !(blok.tipe === "diagram-pv" && blok.mode === "rancang")) continue;
      let b = hasil[hasil.length - 1];
      if (!b || b.tahap !== tahap) {
        b = { tahap, label: labelTahap[tahap] ?? layar.judul, item: [] };
        hasil.push(b);
      }
      b.item.push({ blok, layar, nomor: nomor.get(blok), pita: pitaBlok(blok) });
    }
  }
  return hasil;
}

/** Daftar pertemuan satu KB beserta label tahapnya, untuk tombol cetak. */
export function pertemuanKb(kegiatan: Kegiatan) {
  return (kegiatan.pertemuan ?? []).map((p) => ({ ...p, label: p.tahap.map((t) => labelTahap[t] ?? t) }));
}

/** Pertemuan yang tahap terakhirnya adalah `tahap` (tombol cetak muncul di akhir tahap itu). */
export function pertemuanBerakhirDi(kegiatan: Kegiatan, tahap: string, urutanTahap: string[]): number | undefined {
  for (const p of kegiatan.pertemuan ?? []) {
    const ada = urutanTahap.filter((t) => p.tahap.includes(t));
    // Tahap penilaian autentik berisi kuis yang tidak dicetak, jadi tombol muncul di tahap sebelumnya.
    const terakhir = ada.filter((t) => t !== "penilaian-autentik").pop();
    if (terakhir === tahap) return p.ke;
  }
  return undefined;
}

// ---------- Identitas murid (dipakai juga oleh halaman tes) ----------
export interface Identitas {
  nama: string;
  kelas: string;
  kelompok: string;
  anggota: string;
}
const KUNCI_IDENTITAS = "identitas-murid";

export function bacaIdentitas(): Identitas {
  const kosong: Identitas = { nama: "", kelas: "", kelompok: "", anggota: "" };
  try {
    return { ...kosong, ...JSON.parse(localStorage.getItem(KUNCI_IDENTITAS) ?? "{}") };
  } catch {
    return kosong;
  }
}

export function simpanIdentitas(i: Identitas) {
  try {
    localStorage.setItem(KUNCI_IDENTITAS, JSON.stringify(i));
  } catch {
    /* localStorage tidak tersedia */
  }
}

/** Nama berkas PDF (judul dokumen menjadi nama berkas saat disimpan sebagai PDF). */
export function namaBerkas(bagian: string[]): string {
  return bagian
    .map((b) => b.trim().replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, " "))
    .filter(Boolean)
    .join(" - ");
}

/** Baca jawaban tersimpan apa adanya (tanpa membuat state reaktif). */
export function bacaJawaban<T>(kunci: string): T | undefined {
  try {
    const m = localStorage.getItem(kunci);
    return m === null ? undefined : (JSON.parse(m) as T);
  } catch {
    return undefined;
  }
}
