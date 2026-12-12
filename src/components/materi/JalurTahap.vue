<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, type Component } from "vue";
import {
  PhArrowsClockwise,
  PhChartLine,
  PhChatsCircle,
  PhCheck,
  PhClipboardText,
  PhDrop,
  PhFire,
  PhFlask,
  PhGear,
  PhLightbulb,
  PhSnowflake,
  PhThermometerSimple,
  PhUsersThree,
} from "@phosphor-icons/vue";
import { namaSintaks, type Tahap } from "@/lib/tahap";

/**
 * Jalur belajar (learning path) di halaman pengantar KB: satu lingkaran per tahap STEM-CTL,
 * berkelok kiri-kanan dan dihubungkan garis putus-putus. Nama tombol = jenis tahap.
 * Tahap yang pernah dibuka bercentang; tahap tujuan (lanjutkan/mulai) diperbesar dan diberi label.
 */
const props = defineProps<{
  tahap: Tahap[];
  dibuka: string[];
  /** Id tahap yang dituju tombol mulai/lanjutkan. */
  sorot: string | null;
  /** true = murid pernah membuka tahap di KB ini (label "Lanjutkan"), false = "Mulai di sini". */
  lanjutkan: boolean;
  modeGuru: boolean;
}>();
const emit = defineEmits<{ pilih: [id: string] }>();

const ikonTahap: Record<string, Component> = {
  konstruktivisme: PhLightbulb,
  inkuiri: PhFlask,
  bertanya: PhChatsCircle,
  "masyarakat-belajar": PhUsersThree,
  pemodelan: PhChartLine,
  refleksi: PhArrowsClockwise,
  "penilaian-autentik": PhClipboardText,
};

// Hiasan kecil bertema kalor di sisi jalur yang kosong (hanya dekorasi, disembunyikan dari pembaca layar).
const hiasan: { ikon: Component; warna: string }[] = [
  { ikon: PhFire, warna: "var(--color-pastel-peach)" },
  { ikon: PhSnowflake, warna: "var(--color-pastel-biru)" },
  { ikon: PhThermometerSimple, warna: "var(--color-pastel-pink)" },
  { ikon: PhGear, warna: "var(--color-pastel-mint)" },
  { ikon: PhDrop, warna: "var(--color-pastel-biru)" },
  { ikon: PhFire, warna: "var(--color-pastel-kuning)" },
];

// ---------- Tata letak ----------
const JARAK = 150; // jarak vertikal antartahap (px)
const ATAS = 64; // ruang di atas tahap pertama untuk label "Mulai di sini"
const R = 34; // jari-jari lingkaran biasa
const R_SOROT = 42; // jari-jari lingkaran tahap tujuan
const POLA = [0.5, 0.8, 0.5, 0.2]; // posisi mendatar berulang: tengah, kanan, tengah, kiri

const wadah = ref<HTMLElement | null>(null);
const lebar = ref(360);
let pengamat: ResizeObserver | undefined;
onMounted(() => {
  if (!wadah.value) return;
  lebar.value = wadah.value.clientWidth;
  pengamat = new ResizeObserver(([e]) => (lebar.value = e!.contentRect.width));
  pengamat.observe(wadah.value);
});
onBeforeUnmount(() => pengamat?.disconnect());

const titik = computed(() =>
  props.tahap.map((t, i) => {
    const x = POLA[i % POLA.length]! * lebar.value;
    const r = t.id === props.sorot ? R_SOROT : R;
    // Label nama tahap (lebar maks 8rem) tidak boleh keluar dari wadah.
    const xLabel = Math.min(Math.max(x, 66), lebar.value - 66);
    return { t, i, x, y: ATAS + i * JARAK + R_SOROT, r, xLabel };
  }),
);

const tinggi = computed(() => ATAS + (props.tahap.length - 1) * JARAK + R_SOROT * 2 + 64);

// Garis: keluar dari sisi lingkaran ke arah tahap berikutnya, lalu melengkung turun masuk dari atas.
const jalur = computed(() =>
  titik.value
    .slice(0, -1)
    .map((a, k) => {
      const b = titik.value[k + 1]!;
      const arah = Math.sign(b.x - a.x) || 1;
      return `M ${a.x + arah * a.r} ${a.y} Q ${b.x} ${a.y} ${b.x} ${b.y - b.r}`;
    })
    .join(" "),
);

// Hiasan di sisi yang kosong: berseberangan dengan tahap yang berada di kiri/kanan.
const letakHiasan = computed(() =>
  titik.value
    .filter((p) => POLA[p.i % POLA.length] !== 0.5)
    .map((p, k) => ({
      ...hiasan[k % hiasan.length]!,
      x: (POLA[p.i % POLA.length]! > 0.5 ? 0.2 : 0.8) * lebar.value,
      y: p.y + (k % 2 ? 10 : -8),
    })),
);
</script>

<template>
  <div ref="wadah" class="jalur relative mx-auto w-full max-w-xl" :style="{ height: `${tinggi}px` }">
    <svg class="absolute inset-0" :width="lebar" :height="tinggi" aria-hidden="true">
      <path :d="jalur" fill="none" class="garis-jalur" />
    </svg>

    <component
      :is="h.ikon"
      v-for="(h, k) in letakHiasan"
      :key="`hiasan-${k}`"
      :size="30"
      weight="duotone"
      class="hiasan absolute"
      :style="{ left: `${h.x - 15}px`, top: `${h.y - 15}px`, color: h.warna }"
      aria-hidden="true"
    />

    <ol class="contents">
      <li v-for="p in titik" :key="p.t.id" class="contents">
        <span
          v-if="p.t.id === sorot"
          class="label-sorot absolute"
          :style="{ left: `${p.x}px`, top: `${p.y - p.r - 40}px` }"
          aria-hidden="true"
        >{{ lanjutkan ? "Lanjutkan" : "Mulai di sini" }}</span>

        <button
          type="button"
          class="simpul absolute flex items-center justify-center rounded-full"
          :class="{ 'simpul-dibuka': dibuka.includes(p.t.id), 'simpul-sorot': p.t.id === sorot }"
          :style="{ left: `${p.x - p.r}px`, top: `${p.y - p.r}px`, width: `${p.r * 2}px`, height: `${p.r * 2}px` }"
          :aria-label="`Tahap ${p.i + 1}: ${p.t.label}${dibuka.includes(p.t.id) ? ', sudah dibuka' : ''}`"
          @click="emit('pilih', p.t.id)"
        >
          <component :is="ikonTahap[p.t.id] ?? PhLightbulb" :size="p.r" weight="bold" aria-hidden="true" />
          <span class="nomor absolute flex items-center justify-center rounded-full" aria-hidden="true">
            <PhCheck v-if="dibuka.includes(p.t.id)" :size="13" weight="bold" />
            <template v-else>{{ p.i + 1 }}</template>
          </span>
        </button>

        <span
          class="nama-tahap absolute flex flex-col items-center text-center"
          :style="{ left: `${p.xLabel}px`, top: `${p.y + p.r + 8}px` }"
          aria-hidden="true"
        >
          <span class="font-judul text-sm font-extrabold leading-tight">{{ p.t.label }}</span>
          <span v-if="modeGuru && namaSintaks[p.t.id]" class="text-xs text-ink-500">{{ namaSintaks[p.t.id] }}</span>
        </span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.garis-jalur {
  stroke: var(--color-ink-500);
  stroke-width: 3;
  stroke-dasharray: 9 9;
  stroke-linecap: round;
}
.hiasan {
  opacity: 0.55;
  pointer-events: none;
}

/* Lingkaran tahap: belum dibuka = gelap bergaris sian; sudah dibuka = bidang sian. */
.simpul {
  color: var(--color-peran-tahap);
  background: var(--color-surface);
  border: 3px solid var(--color-peran-tahap);
  box-shadow: 0 5px 0 0 #2a8fa0;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.simpul-dibuka {
  color: var(--color-teks-gelap);
  background: var(--color-peran-tahap);
  border-color: var(--color-brand-dark);
}
.simpul-sorot {
  color: var(--color-teks-gelap);
  background: var(--color-pastel-pink);
  border-color: var(--color-brand-dark);
  box-shadow: 0 6px 0 0 #c0679a;
  animation: denyut 2.2s ease-in-out infinite;
}
.simpul:hover {
  transform: translateY(-2px);
}
.simpul:active {
  transform: translateY(4px);
  box-shadow: 0 1px 0 0 #2a8fa0;
}
.simpul:focus-visible {
  outline: 3px solid var(--color-brand-dark);
  outline-offset: 4px;
}
.nomor {
  right: -4px;
  top: -4px;
  width: 22px;
  height: 22px;
  font-size: 12px;
  font-weight: 800;
  color: var(--color-teks-gelap);
  background: var(--color-brand-dark);
  border: 2px solid var(--color-teks-gelap);
}

.nama-tahap {
  width: 8rem;
  transform: translateX(-50%);
  color: var(--color-ink-900);
  pointer-events: none;
}
.label-sorot {
  transform: translateX(-50%);
  white-space: nowrap;
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 800;
  color: var(--color-teks-gelap);
  background: var(--color-brand-dark);
  box-shadow: 0 3px 0 0 var(--color-ink-400);
}

@keyframes denyut {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.06); }
}
@media (prefers-reduced-motion: reduce) {
  .simpul-sorot { animation: none; }
}
</style>
