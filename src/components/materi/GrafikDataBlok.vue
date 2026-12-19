<script setup lang="ts">
import { computed } from "vue";
import { useJawabanTersimpan } from "@/lib/jawabanTersimpan";
import { barisDenganAwal, formatAngka, nilaiBaris, useCariBlok, type BarisTabel } from "@/lib/tabelIsian";
import type { BlokGrafikData, BlokTabelIsian } from "@/types/kegiatan";

const props = defineProps<{ blok: BlokGrafikData; kegiatanId: string }>();

const sumber = useCariBlok()(props.blok.sumberData) as BlokTabelIsian | undefined;
const baris = useJawabanTersimpan<BarisTabel[]>(
  `${props.kegiatanId}:${props.blok.sumberData}`,
  Array.from({ length: sumber?.jumlahBaris ?? 0 }, () => ({})),
);

type Titik = { x: number; y: number };

/** Daftar seri: dari `seri` bila ada, jika tidak satu seri dari `sumbuY`. */
/** Garis acuan mendatar selalu dalam bentuk daftar. */
const acuan = computed(() => {
  const g = props.blok.garisAcuanY;
  return g ? (Array.isArray(g) ? g : [g]) : [];
});

const daftarSeri = computed(() => props.blok.seri ?? [{ kunci: props.blok.sumbuY, label: props.blok.labelY }]);
const banyakSeri = computed(() => daftarSeri.value.length > 1);

const nilaiSemua = computed(() => {
  if (!sumber) return [];
  return baris.value.map((b, i) => nilaiBaris(sumber.kolom, barisDenganAwal(sumber, b, i)));
});

const seriTitik = computed(() =>
  daftarSeri.value.map((s) => ({
    ...s,
    titik: nilaiSemua.value
      .map((n) => ({ x: n[props.blok.sumbuX] ?? null, y: n[s.kunci] ?? null }))
      .filter((t): t is Titik => t.x !== null && t.y !== null),
  })),
);

const titik = computed(() => seriTitik.value.flatMap((s) => s.titik));

// Ukuran area gambar dalam satuan SVG.
const L = 320;
const T = 220;
const pad = { kiri: 48, bawah: 36, atas: 12, kanan: 12 };
const lebar = L - pad.kiri - pad.kanan;
const tinggi = T - pad.atas - pad.bawah;

const melaluiNol = computed(() => props.blok.garisTren === "linear-melalui-nol");

const skala = computed(() => {
  const xs = titik.value.map((t) => t.x);
  const ys = titik.value.map((t) => t.y);
  acuan.value.forEach((a) => ys.push(a.nilai));
  const minX = melaluiNol.value ? Math.min(0, ...xs) : Math.min(...xs);
  const minY = melaluiNol.value || props.blok.yMulaiNol ? Math.min(0, ...ys) : Math.min(...ys);
  const rentangX = Math.max(...xs) - minX || 1;
  const rentangY = Math.max(...ys) - minY || 1;
  return { minX, minY, maxX: minX + rentangX * 1.08, maxY: minY + rentangY * 1.08 };
});

const px = (x: number) => pad.kiri + ((x - skala.value.minX) / (skala.value.maxX - skala.value.minX)) * lebar;
const py = (y: number) => pad.atas + tinggi - ((y - skala.value.minY) / (skala.value.maxY - skala.value.minY)) * tinggi;

/** Gradien garis kuadrat terkecil yang dipaksa melalui titik nol: k = Σxy / Σx² (hanya untuk satu seri). */
const gradien = computed(() => {
  if (!melaluiNol.value || banyakSeri.value || titik.value.length < 2) return null;
  const sxy = titik.value.reduce((s, t) => s + t.x * t.y, 0);
  const sxx = titik.value.reduce((s, t) => s + t.x * t.x, 0);
  return sxx ? sxy / sxx : null;
});

const garis = computed(() => {
  if (gradien.value === null) return null;
  const x2 = skala.value.maxX;
  return { x1: px(0), y1: py(0), x2: px(x2), y2: py(gradien.value * x2) };
});

const polyline = (ts: Titik[]) =>
  [...ts]
    .sort((a, b) => a.x - b.x)
    .map((t) => `${px(t.x)},${py(t.y)}`)
    .join(" ");

// Seri pertama: lingkaran pink; seri kedua: persegi mint; seri ketiga: segitiga kuning.
const warna = ["fill-accent-3 stroke-accent-3", "fill-accent-4 stroke-accent-4", "fill-accent-2 stroke-accent-2"];

const tick = (min: number, max: number) => [0, 0.5, 1].map((f) => min + (max - min) * f);

/** Jika semua x bilangan bulat (misalnya nomor kelompok atau menit), tanda sumbu X memakai bilangan bulat. */
const tickX = computed(() => {
  const xs = titik.value.map((t) => t.x);
  const bulat = xs.length > 0 && xs.every((x) => Number.isInteger(x));
  const { minX, maxX } = skala.value;
  if (!bulat) return tick(minX, maxX);
  const akhir = Math.floor(maxX);
  const kasar = (akhir - minX) / 8;
  const langkah = [1, 2, 5, 10, 20, 50, 100].find((l) => l >= kasar) ?? Math.ceil(kasar);
  const hasil: number[] = [];
  for (let v = Math.ceil(minX / langkah) * langkah; v <= akhir; v += langkah) hasil.push(v);
  return hasil;
});
</script>

<template>
  <div class="flex flex-col gap-2 rounded-xl border border-ink-200 bg-surface p-4">
    <p v-if="blok.instruksi" class="text-sm text-ink-700">{{ blok.instruksi }}</p>

    <p v-if="!sumber" class="text-sm text-salah">Tabel data "{{ blok.sumberData }}" tidak ditemukan.</p>
    <p v-else-if="titik.length < 2" class="rounded-lg bg-ink-100 p-3 text-sm text-ink-600">
      Grafik akan muncul setelah minimal dua baris pada tabel "{{ sumber.judul ?? blok.sumberData }}" terisi.
    </p>

    <template v-else>
      <svg
        :viewBox="`0 0 ${L} ${T}`"
        class="w-full max-w-md self-center"
        role="img"
        :aria-label="`Grafik ${blok.labelY} terhadap ${blok.labelX}`"
      >
        <line :x1="pad.kiri" :y1="pad.atas + tinggi" :x2="pad.kiri + lebar" :y2="pad.atas + tinggi" class="stroke-ink-400" />
        <line :x1="pad.kiri" :y1="pad.atas" :x2="pad.kiri" :y2="pad.atas + tinggi" class="stroke-ink-400" />

        <g class="fill-ink-500 text-[9px]">
          <text v-for="v in tickX" :key="`x${v}`" :x="px(v)" :y="pad.atas + tinggi + 12" text-anchor="middle">
            {{ formatAngka(v) }}
          </text>
          <text v-for="v in tick(skala.minY, skala.maxY)" :key="`y${v}`" :x="pad.kiri - 4" :y="py(v) + 3" text-anchor="end">
            {{ formatAngka(v) }}
          </text>
        </g>
        <text :x="pad.kiri + lebar / 2" :y="T - 4" text-anchor="middle" class="fill-ink-700 text-[10px]">{{ blok.labelX }}</text>
        <text
          :x="10"
          :y="pad.atas + tinggi / 2"
          text-anchor="middle"
          :transform="`rotate(-90 10 ${pad.atas + tinggi / 2})`"
          class="fill-ink-700 text-[10px]"
        >
          {{ blok.labelY }}
        </text>

        <g v-for="a in acuan" :key="a.label">
          <line
            :x1="pad.kiri"
            :x2="pad.kiri + lebar"
            :y1="py(a.nilai)"
            :y2="py(a.nilai)"
            class="stroke-ink-500"
            stroke-width="1"
            stroke-dasharray="4 3"
          />
          <text :x="pad.kiri + lebar - 2" :y="py(a.nilai) - 4" text-anchor="end" class="fill-ink-600 text-[9px]">
            {{ a.label }}
          </text>
        </g>

        <line v-if="garis" v-bind="garis" class="stroke-accent-1" stroke-width="1.5" stroke-dasharray="4 3" />

        <g v-for="(s, si) in seriTitik" :key="s.kunci" :class="warna[si % warna.length]">
          <polyline v-if="blok.hubungkanTitik && s.titik.length > 1" :points="polyline(s.titik)" fill="none" stroke-width="1.5" />
          <template v-for="(t, i) in s.titik" :key="i">
            <circle v-if="si % 3 === 0" :cx="px(t.x)" :cy="py(t.y)" r="4" />
            <rect v-else-if="si % 3 === 1" :x="px(t.x) - 3.5" :y="py(t.y) - 3.5" width="7" height="7" />
            <polygon v-else :points="`${px(t.x)},${py(t.y) - 4.5} ${px(t.x) - 4.5},${py(t.y) + 3.5} ${px(t.x) + 4.5},${py(t.y) + 3.5}`" />
          </template>
        </g>
      </svg>

      <ul v-if="banyakSeri" class="flex flex-wrap justify-center gap-4 text-xs text-ink-700">
        <li v-for="(s, si) in seriTitik" :key="s.kunci" class="flex items-center gap-1.5">
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" :class="warna[si % warna.length]">
            <circle v-if="si % 3 === 0" cx="6" cy="6" r="4" />
            <rect v-else-if="si % 3 === 1" x="2.5" y="2.5" width="7" height="7" />
            <polygon v-else points="6,1.5 1.5,9.5 10.5,9.5" />
          </svg>
          {{ s.label }}
        </li>
      </ul>
    </template>

    <p v-if="gradien !== null && titik.length >= 2" class="text-xs text-ink-500">
      Garis putus-putus: garis lurus terbaik yang melalui titik nol, gradien ≈ {{ formatAngka(gradien) }}.
    </p>
  </div>
</template>
