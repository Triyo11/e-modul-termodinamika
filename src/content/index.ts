import type { Kegiatan } from "@/types/kegiatan";
import kb1 from "./kegiatan-01-sistem-gas-ideal.json";
import kb2 from "./kegiatan-02-proses-hukum-pertama.json";
import kb3 from "./kegiatan-03-hukum-kedua.json";

/** Semua kegiatan belajar, urut berdasarkan nomor KB (3 KB sejak 7 Des 2026). Tambahkan berkas baru di sini. */
export const daftarKegiatan: Kegiatan[] = ([kb1, kb2, kb3] as unknown as Kegiatan[]).sort(
  (a, b) => (a.kb ?? 0) - (b.kb ?? 0),
);

export function cariKegiatanKb(kb: number): Kegiatan | undefined {
  return daftarKegiatan.find((k) => k.kb === kb);
}
