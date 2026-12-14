import { toRaw, type InjectionKey, type Ref } from "vue";
import type { Blok, Kegiatan } from "@/types/kegiatan";
import { tampilDiVersi } from "@/lib/versi";

/** Tipe blok yang dikerjakan murid dan diberi label "Student e-Worksheet". Kuis dan rubrik tidak termasuk. */
const TIPE_WORKSHEET = new Set<Blok["tipe"]>([
  "isian",
  "kebutuhan-informasi",
  "tabel-isian",
  "klaim-uji",
  "refleksi",
  "tugas-rancangan",
  "tugas-rancangan-lanjutan",
  "penelusuran",
]);

/**
 * Menomori blok worksheet sesuai urutan kemunculan di seluruh layar satu KB, mis. "1.3".
 * Nomor tidak diambil dari id blok (mis. lkpd-1-12) karena urutan id tidak berurutan.
 * Kunci peta adalah objek bloknya, sebab tugas-rancangan-lanjutan tidak punya id.
 */
export function hitungNomorWorksheet(kegiatan: Kegiatan, versi = "1"): Map<Blok, string> {
  const nomor = new Map<Blok, string>();
  let n = 0;
  // Blok bertanda variasi (A, B, C) dinomori sejajar: setiap variasi melanjutkan dari nomor yang sama,
  // lalu blok tanpa variasi berikutnya melanjutkan dari nomor variasi terbesar.
  let perVariasi = new Map<string, number>();
  const tulis = (blok: Blok, k: number) =>
    nomor.set(toRaw(blok), kegiatan.kb === undefined ? String(k) : `${kegiatan.kb}.${k}`);
  for (const layar of kegiatan.layar) {
    for (const blok of layar.blok) {
      if (!TIPE_WORKSHEET.has(blok.tipe) || !tampilDiVersi(blok, versi)) continue;
      if (blok.variasi) {
        const k = (perVariasi.get(blok.variasi) ?? n) + 1;
        perVariasi.set(blok.variasi, k);
        tulis(blok, k);
        continue;
      }
      if (perVariasi.size) {
        n = Math.max(n, ...perVariasi.values());
        perVariasi = new Map();
      }
      n += 1;
      tulis(blok, n);
    }
  }
  return nomor;
}

export const nomorWorksheetKey: InjectionKey<Readonly<Ref<Map<Blok, string>>>> = Symbol("nomorWorksheet");
