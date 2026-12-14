<script setup lang="ts">
import { PhArrowLeft, PhCaretDown, PhCheck, PhHouse, PhListBullets, PhX } from "@phosphor-icons/vue";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { labelStem, namaSintaks, warnaTahap, type Tahap } from "@/lib/tahap";

/**
 * Penunjuk tahap yang menempel di atas layar (satu baris agar tinggi layar konten tidak berkurang).
 * Tombol nama tahap membuka daftar tahap: menu tarik-turun (dropdown) di layar lebar (>= 768 px)
 * dan menu samping (sidebar) di HP. Daftar berisi pengantar KB dan tujuh tahap STEM-CTL;
 * tahap aktif ditonjolkan, tahap yang pernah dibuka diberi centang.
 */
const props = defineProps<{
  kb: number;
  judulKb: string;
  tahap: Tahap[];
  /** Indeks tahap aktif; -1 berarti halaman pengantar KB. */
  aktif: number;
  dibuka: string[];
}>();

const emit = defineEmits<{ pilih: [id: string | null]; kembali: [] }>();

// Mode guru (?guru=1): nama sintaks STEM-CTL ikut tampil di bawah nama tahap.
const route = useRoute();
const modeGuru = computed(() => route.query.guru !== undefined);

// Label tahap aktif + huruf STEM gabungan dari semua layar tahap itu (tanpa duplikat).
const tahapAktif = computed(() => (props.aktif >= 0 ? props.tahap[props.aktif] : undefined));
const stemAktif = computed(() => [...new Set(tahapAktif.value?.layar.flatMap((l) => l.stem ?? []) ?? [])]);
const warnaAktif = computed(() =>
  tahapAktif.value ? (warnaTahap[tahapAktif.value.id] ?? "var(--color-peran-tahap)") : "var(--color-peran-tahap)",
);

// ---------- Menu daftar tahap ----------
const terbuka = ref(false);
const tombolMenu = ref<HTMLButtonElement | null>(null);
const panel = ref<HTMLElement | null>(null);
const mqLebar = typeof window !== "undefined" ? window.matchMedia("(min-width: 768px)") : null;
const layarLebar = ref(mqLebar?.matches ?? true);
const ubahLebar = (e: MediaQueryListEvent) => (layarLebar.value = e.matches);

function buka() {
  terbuka.value = true;
  nextTick(() => panel.value?.querySelector<HTMLElement>("[aria-current]")?.focus() ??
    panel.value?.querySelector<HTMLElement>("button")?.focus());
}
function tutup(kembalikanFokus = true) {
  if (!terbuka.value) return;
  terbuka.value = false;
  if (kembalikanFokus) nextTick(() => tombolMenu.value?.focus());
}
function pilih(id: string | null) {
  tutup(false);
  emit("pilih", id);
}
function tekanTombol(e: KeyboardEvent) {
  if (e.key === "Escape") tutup();
}
function klikLuar(e: PointerEvent) {
  if (!terbuka.value || !layarLebar.value) return;
  const t = e.target as Node;
  if (!panel.value?.contains(t) && !tombolMenu.value?.contains(t)) tutup(false);
}
onMounted(() => {
  mqLebar?.addEventListener("change", ubahLebar);
  document.addEventListener("keydown", tekanTombol);
  document.addEventListener("pointerdown", klikLuar);
});
onBeforeUnmount(() => {
  mqLebar?.removeEventListener("change", ubahLebar);
  document.removeEventListener("keydown", tekanTombol);
  document.removeEventListener("pointerdown", klikLuar);
  document.body.style.overflow = "";
});
// Menu samping di HP mengunci gulir halaman di belakangnya.
watch([terbuka, layarLebar], ([t, l]) => (document.body.style.overflow = t && !l ? "hidden" : ""));
// Tutup menu ketika tahap berganti lewat tombol lain (misalnya Lanjut/Kembali di bawah halaman).
watch(() => props.aktif, () => tutup(false));
</script>

<template>
  <nav
    aria-label="Tahap pembelajaran"
    class="kepala-tahap sticky top-0 z-20 bg-ink-50 px-3 py-2 sm:px-6"
  >
    <!-- Baris 1: tombol kembali dan judul KB di kiri; nama tahap aktif dan huruf STEM berderet di kanan. -->
    <div class="flex items-center gap-2.5 px-1">
      <button
        type="button"
        class="tombol-ikon size-9 shrink-0"
        aria-label="Kembali ke Daftar Materi"
        title="Kembali ke Daftar Materi"
        @click="emit('kembali')"
      >
        <PhArrowLeft :size="18" weight="bold" />
      </button>
      <!-- Di HP hanya nomor KB yang tampil agar nama tahap dan huruf STEM muat dalam satu baris. -->
      <p class="flex min-w-0 flex-1 items-baseline gap-1 text-sm text-ink-500">
        <span class="shrink-0 whitespace-nowrap font-semibold text-accent-4-teks">KB {{ kb }}</span>
        <span class="hidden truncate sm:inline">· {{ judulKb }}</span>
      </p>
      <span v-if="stemAktif.length" class="hidden items-center gap-1 sm:flex">
        <span
          v-for="st in stemAktif"
          :key="st"
          :title="labelStem[st]"
          class="flex size-6 items-center justify-center rounded-full border border-accent-4/60 bg-surface text-[11px] font-semibold text-accent-4-teks"
        >
          {{ st }}
        </span>
      </span>

      <!-- Tombol pembuka daftar tahap: nomor dan nama tahap aktif -->
      <div class="relative shrink-0">
        <button
          ref="tombolMenu"
          type="button"
          class="tombol-pilih-tahap flex items-center gap-2 rounded-full py-1.5 pr-3 pl-1.5"
          :aria-expanded="terbuka"
          aria-controls="daftar-tahap-menu"
          aria-haspopup="true"
          @click="terbuka ? tutup() : buka()"
        >
          <span
            class="flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-teks-gelap"
            :style="{ background: warnaAktif }"
            aria-hidden="true"
          >
            <PhHouse v-if="!tahapAktif" :size="14" weight="bold" />
            <template v-else>{{ aktif + 1 }}</template>
          </span>
          <span class="flex flex-col items-start text-left">
            <span
              class="max-w-[8.5rem] truncate text-xs font-bold uppercase leading-tight tracking-wide sm:max-w-none"
              :style="{ color: warnaAktif }"
            >
              {{ tahapAktif?.label ?? "Pengantar" }}
            </span>
            <span v-if="modeGuru && tahapAktif && namaSintaks[tahapAktif.id]" class="text-[11px] text-ink-500">
              Sintaks: {{ namaSintaks[tahapAktif.id] }}
            </span>
          </span>
          <span class="sr-only">, buka daftar tahap</span>
          <PhCaretDown v-if="layarLebar" :size="14" weight="bold" class="transition-transform" :class="{ 'rotate-180': terbuka }" aria-hidden="true" />
          <PhListBullets v-else :size="18" weight="bold" aria-hidden="true" />
        </button>

        <!-- Layar lebar: menu tarik-turun di bawah tombol -->
        <Transition name="turun">
          <div
            v-if="terbuka && layarLebar"
            id="daftar-tahap-menu"
            ref="panel"
            class="panel-tahap absolute right-0 top-full z-30 mt-2 w-80 p-2"
          >
            <ol class="flex flex-col gap-0.5">
              <li>
                <button type="button" class="butir-tahap" :aria-current="aktif === -1 ? 'page' : undefined" @click="pilih(null)">
                  <span class="nomor-tahap" :class="{ 'nomor-aktif': aktif === -1 }"><PhHouse :size="14" weight="bold" /></span>
                  <span class="flex-1">Pengantar KB {{ kb }}</span>
                </button>
              </li>
              <li v-for="(t, i) in tahap" :key="t.id">
                <button
                  type="button"
                  class="butir-tahap"
                  :aria-current="aktif === i ? 'step' : undefined"
                  :aria-label="`Tahap ${i + 1}: ${t.label}${dibuka.includes(t.id) ? ', sudah dibuka' : ''}`"
                  @click="pilih(t.id)"
                >
                  <span class="nomor-tahap" :class="{ 'nomor-aktif': aktif === i, 'nomor-dibuka': dibuka.includes(t.id) && aktif !== i }">{{ i + 1 }}</span>
                  <span class="flex flex-1 flex-col">
                    <span>{{ t.label }}</span>
                    <span v-if="modeGuru && namaSintaks[t.id]" class="text-[11px] font-normal text-ink-500">Sintaks: {{ namaSintaks[t.id] }}</span>
                  </span>
                  <PhCheck v-if="dibuka.includes(t.id)" :size="14" weight="bold" class="text-accent-4-teks" aria-hidden="true" />
                </button>
              </li>
            </ol>
          </div>
        </Transition>
      </div>
    </div>

    <!-- HP: menu samping dari kanan -->
    <Teleport to="body">
      <Transition name="pudar">
        <div v-if="terbuka && !layarLebar" class="fixed inset-0 z-40 bg-black/60" aria-hidden="true" @click="tutup()"></div>
      </Transition>
      <Transition name="geser">
        <div
          v-if="terbuka && !layarLebar"
          id="daftar-tahap-menu"
          ref="panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="judul-menu-tahap"
          class="menu-samping fixed inset-y-0 right-0 z-50 flex w-[min(20rem,86vw)] flex-col p-4"
        >
          <div class="mb-3 flex items-center gap-2">
            <p id="judul-menu-tahap" class="flex-1 font-judul text-lg font-bold">
              <span class="text-accent-4-teks">KB {{ kb }}</span>
              <span class="block text-sm font-normal text-ink-500">{{ judulKb }}</span>
            </p>
            <button type="button" class="tombol-ikon size-9 shrink-0" aria-label="Tutup daftar tahap" @click="tutup()">
              <PhX :size="18" weight="bold" />
            </button>
          </div>
          <ol class="flex flex-col gap-1 overflow-y-auto">
            <li>
              <button type="button" class="butir-tahap" :aria-current="aktif === -1 ? 'page' : undefined" @click="pilih(null)">
                <span class="nomor-tahap" :class="{ 'nomor-aktif': aktif === -1 }"><PhHouse :size="14" weight="bold" /></span>
                <span class="flex-1">Pengantar</span>
              </button>
            </li>
            <li v-for="(t, i) in tahap" :key="t.id">
              <button
                type="button"
                class="butir-tahap"
                :aria-current="aktif === i ? 'step' : undefined"
                :aria-label="`Tahap ${i + 1}: ${t.label}${dibuka.includes(t.id) ? ', sudah dibuka' : ''}`"
                @click="pilih(t.id)"
              >
                <span class="nomor-tahap" :class="{ 'nomor-aktif': aktif === i, 'nomor-dibuka': dibuka.includes(t.id) && aktif !== i }">{{ i + 1 }}</span>
                <span class="flex flex-1 flex-col">
                  <span>{{ t.label }}</span>
                  <span v-if="modeGuru && namaSintaks[t.id]" class="text-[11px] font-normal text-ink-500">Sintaks: {{ namaSintaks[t.id] }}</span>
                </span>
                <PhCheck v-if="dibuka.includes(t.id)" :size="14" weight="bold" class="text-accent-4-teks" aria-hidden="true" />
              </button>
            </li>
          </ol>
        </div>
      </Transition>
    </Teleport>

    <p class="sr-only" aria-live="polite">
      <template v-if="tahapAktif">Tahap {{ aktif + 1 }} dari {{ tahap.length }}: {{ tahapAktif.label }}</template>
      <template v-else>Pengantar</template>
    </p>
  </nav>
</template>

<style scoped>
/* Latar dan garis bawah penunjuk tahap dilebarkan selebar layar lewat bayangan yang dipotong
   clip-path. Efek ini dipasang di ::before (bukan di nav) supaya menu tarik-turun di bawah
   kepala tidak ikut terpotong. */
.kepala-tahap::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--color-ink-50);
  box-shadow:
    0 0 0 100vmax var(--color-ink-50),
    0 1px 0 100vmax var(--color-ink-200);
  clip-path: inset(0 -100vmax -1px -100vmax);
}
.tombol-pilih-tahap {
  background: var(--color-surface);
  border: 2px solid var(--color-ink-200);
}
.tombol-pilih-tahap:hover {
  border-color: var(--color-ink-400);
}
.tombol-pilih-tahap:focus-visible {
  outline: 3px solid var(--color-brand-dark);
  outline-offset: 2px;
}
.panel-tahap,
.menu-samping {
  background: var(--color-surface);
  border: 2px solid var(--color-ink-200);
}
.panel-tahap {
  border-radius: 1rem;
  box-shadow: 0 16px 40px -10px rgb(0 0 0 / 0.6);
}
.menu-samping {
  border-width: 0 0 0 2px;
  box-shadow: -16px 0 40px -10px rgb(0 0 0 / 0.6);
}
.butir-tahap {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 0.75rem;
  border-radius: 0.75rem;
  padding: 0.55rem 0.6rem;
  text-align: left;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-ink-900);
}
.butir-tahap:hover,
.butir-tahap:focus-visible {
  background: var(--color-ink-100);
  outline: none;
}
.butir-tahap[aria-current] {
  background: var(--color-ink-100);
  box-shadow: inset 3px 0 0 var(--color-brand);
}
.nomor-tahap {
  display: flex;
  width: 1.75rem;
  height: 1.75rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 800;
  border: 2px solid var(--color-ink-300);
  color: var(--color-ink-700);
}
.nomor-dibuka {
  border-color: var(--color-accent-4);
  color: var(--color-accent-4-teks);
}
.nomor-aktif {
  border-color: var(--color-brand);
  background: var(--color-brand);
  color: var(--color-teks-gelap);
}

.turun-enter-active,
.turun-leave-active,
.pudar-enter-active,
.pudar-leave-active,
.geser-enter-active,
.geser-leave-active {
  transition: opacity 0.15s ease, transform 0.2s ease;
}
.turun-enter-from,
.turun-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
.pudar-enter-from,
.pudar-leave-to {
  opacity: 0;
}
.geser-enter-from,
.geser-leave-to {
  transform: translateX(100%);
}
@media (prefers-reduced-motion: reduce) {
  .turun-enter-active, .turun-leave-active, .pudar-enter-active, .pudar-leave-active,
  .geser-enter-active, .geser-leave-active { transition: none; }
}
</style>
