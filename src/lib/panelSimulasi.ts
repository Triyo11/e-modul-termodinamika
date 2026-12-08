import { reactive } from "vue";
import type { BlokSimulasi, IdWidgetSimulasi } from "@/types/kegiatan";

/**
 * Panel simulasi bersama (keputusan pengguna 8 Des 2026).
 * Setiap widget simulasi hanya punya SATU tampilan per KB, di panel samping (laptop) atau
 * panel bawah (HP). Blok simulasi di materi menjadi pemicu: langkah kerja + tombol "Buka simulasi".
 * Widget yang sudah pernah dibuka tetap hidup (v-show), jadi pengaturannya tidak hilang saat
 * panel ditutup atau saat murid berpindah tahap di KB yang sama.
 */
export const panelSimulasi = reactive({
  terbuka: false,
  widget: null as IdWidgetSimulasi | null,
  judul: "",
  instruksi: [] as string[],
  /** Penanda pemicu yang terakhir membuka panel (widget + langkah kerja). */
  pemicu: "",
  /** Widget yang sudah pernah dibuka di KB ini (urutan pertama dibuka). */
  dimuat: [] as IdWidgetSimulasi[],
});

function aturKelasHalaman(terbuka: boolean) {
  document.documentElement.classList.toggle("sim-terbuka", terbuka);
}

export function bukaSimulasi(blok: BlokSimulasi) {
  panelSimulasi.widget = blok.widget;
  panelSimulasi.judul = blok.judul ?? "Simulasi interaktif";
  panelSimulasi.instruksi = blok.instruksi ?? [];
  panelSimulasi.pemicu = kunciPemicu(blok);
  if (!panelSimulasi.dimuat.includes(blok.widget)) panelSimulasi.dimuat.push(blok.widget);
  panelSimulasi.terbuka = true;
  aturKelasHalaman(true);
}

export function tutupSimulasi() {
  panelSimulasi.terbuka = false;
  aturKelasHalaman(false);
}

/** Dipanggil saat KB berganti atau halaman materi ditinggalkan: semua simulasi dibuang. */
export function kosongkanSimulasi() {
  tutupSimulasi();
  panelSimulasi.widget = null;
  panelSimulasi.dimuat = [];
}

export function kunciPemicu(blok: BlokSimulasi) {
  return `${blok.widget}|${(blok.instruksi ?? []).join("|")}`;
}
