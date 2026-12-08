<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, toRaw, watch, inject, type Component } from "vue";
import { PhFlask, PhX } from "@phosphor-icons/vue";
import BlokRenderer from "@/components/materi/BlokRenderer.vue";
import SimulasiDifusi from "@/components/simulasi/SimulasiDifusi.vue";
import SimulasiEfekRumahKaca from "@/components/simulasi/SimulasiEfekRumahKaca.vue";
import SimulasiEnergiTermal from "@/components/simulasi/SimulasiEnergiTermal.vue";
import SimulasiPartikelGas from "@/components/simulasi/SimulasiPartikelGas.vue";
import type { IdWidgetSimulasi, Kegiatan, Layar } from "@/types/kegiatan";
import { nomorWorksheetKey } from "@/lib/worksheet";
import { daftarPercobaan, panelSimulasi, tutupPanelSimulasi, bukaPanelSimulasi } from "@/lib/panelSimulasi";

/**
 * Panel simulasi per tahap, bentuknya sama dengan panel kuis: tombol mengambang di atas tombol
 * kuis membuka panel yang bergeser masuk dari kanan. Isinya: pilihan percobaan (bila lebih dari
 * satu), langkah kerja, simulasi, dan student e-worksheet yang dikerjakan bersama simulasi.
 */
const props = defineProps<{ kegiatan: Kegiatan; layar: Layar[] }>();
const nomorWorksheet = inject(nomorWorksheetKey, null);

const petaWidget: Record<IdWidgetSimulasi, Component> = {
  "partikel-gas": SimulasiPartikelGas,
  difusi: SimulasiDifusi,
  "energi-termal": SimulasiEnergiTermal,
  "efek-rumah-kaca": SimulasiEfekRumahKaca,
};

const percobaan = computed(() => daftarPercobaan(props.layar));
const aktif = computed(
  () => percobaan.value.find((p) => p.kunci === panelSimulasi.aktif) ?? percobaan.value[0] ?? null,
);

// Widget yang sudah pernah dibuka tetap hidup (v-show) agar pengaturannya tidak hilang.
const dimuat = ref<IdWidgetSimulasi[]>([]);
watch(
  () => [panelSimulasi.terbuka, aktif.value?.sim.widget] as const,
  ([t, w]) => {
    if (t && w && !dimuat.value.includes(w)) dimuat.value.push(w);
  },
);

const tombolBuka = ref<HTMLButtonElement | null>(null);
const tombolTutup = ref<HTMLButtonElement | null>(null);
const isiPanel = ref<HTMLElement | null>(null);

function saatTombol(e: KeyboardEvent) {
  if (e.key === "Escape") tutupPanelSimulasi();
}
watch(
  () => panelSimulasi.terbuka,
  async (t) => {
    document.documentElement.style.overflow = t ? "hidden" : "";
    if (t) {
      window.addEventListener("keydown", saatTombol);
      await nextTick();
      tombolTutup.value?.focus();
      document
        .querySelector('#panel-simulasi nav [aria-current="true"]')
        ?.scrollIntoView({ inline: "center", block: "nearest" });
    } else {
      window.removeEventListener("keydown", saatTombol);
      tombolBuka.value?.focus();
    }
  },
);
// Ganti percobaan: isi panel kembali ke atas.
watch(
  () => aktif.value?.kunci,
  async () => {
    await nextTick();
    isiPanel.value?.scrollTo({ top: 0 });
    document
      .querySelector('#panel-simulasi nav [aria-current="true"]')
      ?.scrollIntoView({ inline: "center", block: "nearest" });
  },
);
// Pindah KB: panel ditutup dan simulasi dimulai dari awal.
watch(
  () => props.kegiatan.id,
  () => {
    tutupPanelSimulasi();
    dimuat.value = [];
    panelSimulasi.aktif = "";
  },
);
onBeforeUnmount(() => {
  tutupPanelSimulasi();
  document.documentElement.style.overflow = "";
  window.removeEventListener("keydown", saatTombol);
});
</script>

<template>
  <!-- Tombol mengambang, di atas tombol kuis -->
  <div
    v-if="percobaan.length"
    class="pointer-events-none fixed inset-x-0 bottom-[5.5rem] z-30 mx-auto flex w-full justify-end px-5 lg:w-2/3"
  >
    <button
      ref="tombolBuka"
      type="button"
      class="tombol-retro tombol-retro-bulat pointer-events-auto relative flex size-14 items-center justify-center bg-pastel-biru"
      :aria-label="`Simulasi interaktif: ${percobaan.length} percobaan di tahap ini`"
      title="Simulasi interaktif"
      :aria-expanded="panelSimulasi.terbuka"
      aria-controls="panel-simulasi"
      @click="bukaPanelSimulasi()"
    >
      <PhFlask :size="28" weight="bold" aria-hidden="true" />
      <span
        v-if="percobaan.length > 1"
        aria-hidden="true"
        class="absolute -right-2 -top-2 rounded-full border-2 border-brand-dark bg-teks-gelap px-1.5 text-[11px] font-bold leading-5 text-ink-900"
      >
        {{ percobaan.length }}
      </span>
    </button>
  </div>

  <!-- Latar gelap; diketuk = panel tertutup -->
  <Transition
    enter-active-class="transition-opacity duration-200"
    enter-from-class="opacity-0"
    leave-active-class="transition-opacity duration-200"
    leave-to-class="opacity-0"
  >
    <div v-if="panelSimulasi.terbuka" class="fixed inset-0 z-40 bg-black/70" aria-hidden="true" @click="tutupPanelSimulasi"></div>
  </Transition>

  <Transition
    enter-active-class="transition-transform duration-250 ease-out"
    enter-from-class="translate-x-full"
    leave-active-class="transition-transform duration-200 ease-in"
    leave-to-class="translate-x-full"
  >
    <aside
      v-show="panelSimulasi.terbuka && aktif"
      id="panel-simulasi"
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-panel-simulasi"
      class="panel fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-ink-50 lg:max-w-[min(64rem,72vw)]"
    >
      <header class="flex items-start gap-3 border-b-[3px] border-brand-dark bg-pastel-biru px-5 py-4 text-teks-gelap">
        <div class="flex min-w-0 flex-1 flex-col gap-0.5">
          <span class="text-xs font-bold uppercase tracking-widest">Simulasi interaktif · KB {{ kegiatan.kb }}</span>
          <h2 id="judul-panel-simulasi" class="text-xl font-extrabold leading-tight">{{ aktif?.sim.judul ?? "Simulasi" }}</h2>
          <p class="mt-0.5 text-sm font-semibold">{{ aktif?.judulLayar }}</p>
        </div>
        <button
          ref="tombolTutup"
          type="button"
          class="tombol-retro tombol-retro-kecil flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink-900 text-teks-gelap"
          style="--tr-tepi: var(--color-teks-gelap)"
          aria-label="Tutup panel simulasi"
          @click="tutupPanelSimulasi"
        >
          <PhX :size="20" weight="bold" class="text-teks-gelap" />
        </button>
      </header>

      <!-- Pilihan percobaan bila tahap ini punya lebih dari satu -->
      <nav
        v-if="percobaan.length > 1"
        aria-label="Pilih percobaan"
        class="flex shrink-0 gap-3 overflow-x-auto border-b-2 border-ink-200 px-5 py-3"
      >
        <button
          v-for="(p, i) in percobaan"
          :key="p.kunci"
          type="button"
          class="tombol-retro tombol-retro-kecil shrink-0 rounded-lg px-3 py-1.5 text-left text-sm font-semibold"
          :class="p.kunci === aktif?.kunci ? 'bg-pastel-biru text-teks-gelap' : 'tombol-retro-netral'"
          :aria-current="p.kunci === aktif?.kunci ? 'true' : undefined"
          @click="panelSimulasi.aktif = p.kunci"
        >
          {{ i + 1 }}. {{ p.judulLayar }}
        </button>
      </nav>

      <div ref="isiPanel" class="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-5 py-5">
        <div v-if="aktif?.sim.instruksi?.length" class="rounded-xl bg-ink-100 p-4 text-base leading-relaxed text-ink-700">
          <p class="mb-1.5 font-semibold text-ink-800">Langkah kerja</p>
          <ol class="flex list-decimal flex-col gap-1 pl-5 marker:font-semibold marker:text-accent-1">
            <li v-for="(langkah, i) in aktif.sim.instruksi" :key="i">{{ langkah }}</li>
          </ol>
        </div>

        <div v-for="w in dimuat" v-show="w === aktif?.sim.widget" :key="w">
          <component :is="petaWidget[w]" />
        </div>

        <BlokRenderer
          v-for="b in aktif?.lembar ?? []"
          :key="'id' in b ? String(b.id) : ''"
          :blok="b"
          :kegiatan-id="kegiatan.id"
          :nomor-worksheet="nomorWorksheet?.get(toRaw(b))"
        />
      </div>
    </aside>
  </Transition>
</template>
