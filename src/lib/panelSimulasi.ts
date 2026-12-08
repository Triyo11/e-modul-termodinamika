import { reactive } from "vue";
import type { Blok, BlokSimulasi, Layar } from "@/types/kegiatan";

/**
 * Panel simulasi (keputusan pengguna 8 Des 2026): simulasi interaktif beserta student
 * e-worksheet yang dikerjakan bersamanya ditampilkan di panel tersendiri, seperti panel kuis.
 * Di alur materi hanya ada kartu penunjuk dengan tombol pembuka panel.
 *
 * Satu "percobaan" = satu blok simulasi + blok-blok yang id-nya tercantum di `lembarKerja`.
 * Widget simulasi yang sudah pernah dibuka tetap hidup selama di KB yang sama, jadi
 * pengaturannya tidak hilang saat panel ditutup atau murid berpindah tahap.
 */
export type Percobaan = { kunci: string; judulLayar: string; sim: BlokSimulasi; lembar: Blok[] };

export const panelSimulasi = reactive({
  terbuka: false,
  /** Kunci percobaan yang sedang ditampilkan. */
  aktif: "",
});

export function kunciPercobaan(layarId: string) {
  return `sim:${layarId}`;
}

/** Percobaan berbasis simulasi dalam daftar layar (satu tahap), urut sesuai kemunculan. */
export function daftarPercobaan(layar: Layar[]): Percobaan[] {
  const hasil: Percobaan[] = [];
  for (const l of layar) {
    for (const b of l.blok) {
      if (b.tipe !== "simulasi") continue;
      const ids = new Set(b.lembarKerja ?? []);
      hasil.push({
        kunci: kunciPercobaan(l.id),
        judulLayar: l.judul,
        sim: b,
        lembar: l.blok.filter((x) => "id" in x && typeof x.id === "string" && ids.has(x.id)),
      });
    }
  }
  return hasil;
}

/** Id blok yang dipindah ke panel simulasi (tidak ditampilkan di alur materi). */
export function idDiPanel(layar: Layar): Set<string> {
  const ids = new Set<string>();
  for (const b of layar.blok) if (b.tipe === "simulasi") for (const id of b.lembarKerja ?? []) ids.add(id);
  return ids;
}

export function bukaPanelSimulasi(kunci?: string) {
  if (kunci) panelSimulasi.aktif = kunci;
  panelSimulasi.terbuka = true;
}

export function tutupPanelSimulasi() {
  panelSimulasi.terbuka = false;
}
