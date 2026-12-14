import { computed } from "vue";
import { useRoute } from "vue-router";
import type { Blok } from "@/types/kegiatan";

/** Versi e-modul dari URL: ?versi=2 → "2", selain itu "1". */
export function versiDariQuery(nilai: unknown): string {
  const v = Array.isArray(nilai) ? nilai[0] : nilai;
  return typeof v === "string" && v.trim() ? v.trim() : "1";
}

export function useVersi() {
  const route = useRoute();
  return computed(() => versiDariQuery(route.query.versi));
}

/** Blok tanpa versi tampil di semua versi; blok bertanda versi hanya tampil di versinya. */
export function tampilDiVersi(blok: Blok, versi: string): boolean {
  return !blok.versi || blok.versi === versi;
}
