import type { BlokTabelIsian, Layar, SyaratKunci } from "@/types/kegiatan";
import { barisDenganAwal, nilaiBaris, type BarisTabel } from "@/lib/tabelIsian";

/** Id blok isian yang jawabannya menjadi syarat, dan nilai awal penyimpanannya (harus sama dengan bloknya). */
export function sumberSyarat(syarat: SyaratKunci): { id: string; awal: unknown } | null {
  if (syarat.isian) return { id: syarat.isian, awal: "" };
  if (syarat.tabel) return { id: syarat.tabel, awal: [] };
  return null;
}

/** Apakah syarat kunci terpenuhi oleh jawaban murid. */
export function syaratTerpenuhi(syarat: SyaratKunci, layar: Layar, nilai: unknown): boolean {
  if (syarat.isian) {
    const teks = typeof nilai === "string" ? nilai.trim() : "";
    return teks.length >= (syarat.minKarakter ?? 20);
  }
  const tabel = layar.blok.find((b): b is BlokTabelIsian => b.tipe === "tabel-isian" && b.id === syarat.tabel);
  if (!tabel) return true;
  const baris = Array.isArray(nilai) ? (nilai as BarisTabel[]) : [];
  const kolomAngka = tabel.kolom.filter((k) => k.tipe === "angka");
  const terisi = Array.from({ length: tabel.jumlahBaris }, (_, i) =>
    nilaiBaris(tabel.kolom, barisDenganAwal(tabel, baris[i] ?? {}, i)),
  ).filter((n) => kolomAngka.every((k) => n[k.kunci] !== null && n[k.kunci] !== undefined));
  if (terisi.length < (syarat.minBaris ?? 1)) return false;
  if (syarat.samaKolom) {
    const [a, b] = syarat.samaKolom;
    const tol = syarat.toleransi ?? 0;
    return terisi.some((n) => Math.abs((n[a] ?? NaN) - (n[b] ?? NaN)) <= tol);
  }
  return true;
}
