import type { BlokTabelIsian, Layar, SyaratKunci } from "@/types/kegiatan";
import { barisDenganAwal, nilaiBaris, type BarisTabel } from "@/lib/tabelIsian";

/** Apakah syarat kunci terpenuhi oleh isian tabel murid. */
export function syaratTerpenuhi(syarat: SyaratKunci, layar: Layar, baris: BarisTabel[]): boolean {
  const tabel = layar.blok.find((b): b is BlokTabelIsian => b.tipe === "tabel-isian" && b.id === syarat.tabel);
  if (!tabel) return true;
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
