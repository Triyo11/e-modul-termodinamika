import type { Ref } from "vue";
import { useJawabanTersimpan } from "@/lib/jawabanTersimpan";

/**
 * Variasi rancangan yang sedang dipilih di satu KB (mis. "A"). Disimpan per kegiatan sehingga
 * pilihan di tahap Perancangan Solusi ikut berlaku di tahap Pengolahan Data dan Perbaikan.
 */
export function useVariasiTerpilih(kegiatanId: string): Ref<string> {
  return useJawabanTersimpan<string>(`${kegiatanId}:variasi`, "A");
}
