<script setup lang="ts">
import { akarPetaKonsep, petaKonsep } from "@/lib/petaKonsep";

// Peta konsep digambar ulang sebagai SVG dengan struktur yang sama seperti
// peta konsep e-modul: akar di atas, cabang kegiatan belajar berjajar,
// kata penghubung antarcabang, dan pohon konsep di bawah setiap cabang.
// Gaya bentuk mengikuti komponen e-modul: kotak neobrutalism (garis tegas + bayangan geser)
// dengan warna sub materi yang sama dengan kartu KB.

// Warna menurut peran: topik, sub materi, konsep, dan sub konsep masing-masing satu warna;
// urutan cabang ditunjukkan oleh angka (keputusan 7 Des 2026).
const WARNA = ["var(--color-peran-submateri)"];

// Ukuran (satuan viewBox).
const KIRI = 30;
const JARAK_KOLOM = 420;
const LEBAR_KEPALA = 270;
const X_ANAK = 40;
const LEBAR_ANAK = 290;
const X_CUCU = 80;
const LEBAR_CUCU = 250;
const Y_AKAR = 24;
const TINGGI_AKAR = 84;
const LEBAR_AKAR = 380;
const Y_KURUNG = 170;
const Y_KEPALA = 214;
const FONT = { kepala: 21, anak: 17, cucu: 15.5, label: 14 };

/** Memecah teks menjadi baris dengan perkiraan lebar huruf Atkinson Hyperlegible Next. */
function pecah(teks: string, lebarMaks: number, ukuran: number, faktor: number): string[] {
  const baris: string[] = [];
  let kini = "";
  for (const kata of teks.split(" ")) {
    const coba = kini ? `${kini} ${kata}` : kata;
    if (kini && coba.length * ukuran * faktor > lebarMaks) {
      baris.push(kini);
      kini = kata;
    } else kini = coba;
  }
  if (kini) baris.push(kini);
  return baris;
}

type Simpul = { x: number; y: number; w: number; h: number; baris: string[] };
type Label = { x: number; y: number; teks: string };
type Garis = { x1: number; y1: number; x2: number; y2: number };
type Kolom = {
  nama: string;
  i: number;
  kepala: Simpul;
  garis: Garis[];
  label: Label[];
  anak: Simpul[];
  cucu: Simpul[];
};

// Tinggi kepala seragam mengikuti nama terpanjang.
const barisKepala = petaKonsep.map((s) => pecah(s.nama, LEBAR_KEPALA - 36, FONT.kepala, 0.6));
const TINGGI_KEPALA = 26 + Math.max(...barisKepala.map((b) => b.length)) * 26;
const BAWAH_KEPALA = Y_KEPALA + TINGGI_KEPALA;

let tinggiTotal = 0;
const kolom: Kolom[] = petaKonsep.map((s, i) => {
  const x0 = KIRI + i * JARAK_KOLOM;
  const k: Kolom = {
    nama: s.nama,
    i,
    kepala: { x: x0, y: Y_KEPALA, w: LEBAR_KEPALA, h: TINGGI_KEPALA, baris: barisKepala[i]! },
    garis: [],
    label: [{ x: x0 + 28, y: BAWAH_KEPALA + 22, teks: s.hubungan }],
    anak: [],
    cucu: [],
  };

  let y = BAWAH_KEPALA + 38;
  let tengahAnakTerakhir = y;
  for (const kon of s.konsep) {
    const baris = pecah(kon.nama, LEBAR_ANAK - 28, FONT.anak, 0.63);
    const h = 20 + baris.length * 22;
    k.anak.push({ x: x0 + X_ANAK, y, w: LEBAR_ANAK, h, baris });
    tengahAnakTerakhir = y + h / 2;
    k.garis.push({ x1: x0 + 18, y1: tengahAnakTerakhir, x2: x0 + X_ANAK, y2: tengahAnakTerakhir });
    y += h;
    if (kon.anak?.length) {
      const bawahAnak = y;
      k.label.push({ x: x0 + 72, y: y + 20, teks: kon.hubungan ?? "" });
      y += 32;
      let tengahCucu = y;
      for (const c of kon.anak) {
        const bc = pecah(c, LEBAR_CUCU - 24, FONT.cucu, 0.56);
        const hc = 16 + bc.length * 20;
        k.cucu.push({ x: x0 + X_CUCU, y, w: LEBAR_CUCU, h: hc, baris: bc });
        tengahCucu = y + hc / 2;
        k.garis.push({ x1: x0 + 60, y1: tengahCucu, x2: x0 + X_CUCU, y2: tengahCucu });
        y += hc + 10;
      }
      y -= 10;
      k.garis.push({ x1: x0 + 60, y1: bawahAnak, x2: x0 + 60, y2: tengahCucu });
    }
    y += 26;
  }
  // Batang kolom dari kepala sampai konsep terakhir.
  k.garis.push({ x1: x0 + 18, y1: BAWAH_KEPALA, x2: x0 + 18, y2: tengahAnakTerakhir });
  tinggiTotal = Math.max(tinggiTotal, y);
  return k;
});

const LEBAR = KIRI * 2 + (petaKonsep.length - 1) * JARAK_KOLOM + X_ANAK + LEBAR_ANAK + 8;
const TINGGI = tinggiTotal + 40;
const tengahKepala = (i: number) => KIRI + i * JARAK_KOLOM + LEBAR_KEPALA / 2;
const tengahX = (tengahKepala(0) + tengahKepala(petaKonsep.length - 1)) / 2;

// Garis "mencakup": dari akar ke kurung horizontal, lalu turun ke setiap kepala.
const garisAkar: Garis[] = [
  { x1: tengahX, y1: Y_AKAR + TINGGI_AKAR, x2: tengahX, y2: Y_KURUNG },
  { x1: tengahKepala(0), y1: Y_KURUNG, x2: tengahKepala(petaKonsep.length - 1), y2: Y_KURUNG },
  ...petaKonsep.map((_, i) => ({ x1: tengahKepala(i), y1: Y_KURUNG, x2: tengahKepala(i), y2: Y_KEPALA })),
];

// Penghubung antarkepala.
const yPenghubung = Y_KEPALA + TINGGI_KEPALA / 2;
const penghubung = petaKonsep.slice(0, -1).map((s, i) => ({
  x1: KIRI + i * JARAK_KOLOM + LEBAR_KEPALA,
  x2: KIRI + (i + 1) * JARAK_KOLOM,
  teks: s.keBerikutnya ?? "",
}));

const ringkasan = `Peta konsep termodinamika. ${akarPetaKonsep.nama} ${akarPetaKonsep.hubungan} ${petaKonsep.length} kegiatan belajar: ${petaKonsep
  .map((s, i) => `${i + 1}. ${s.nama}`)
  .join("; ")}.`;
</script>

<template>
  <svg
    :viewBox="`0 0 ${LEBAR} ${TINGGI}`"
    class="peta block h-auto w-full"
    role="img"
    :aria-label="ringkasan"
    xmlns="http://www.w3.org/2000/svg"
  >
    <!-- Garis "mencakup" -->
    <g class="garis">
      <line v-for="(g, j) in garisAkar" :key="`a${j}`" v-bind="g" />
    </g>
    <text :x="tengahX + 12" :y="Y_KURUNG - 10" class="label" :font-size="FONT.label">{{ akarPetaKonsep.hubungan }}</text>

    <!-- Akar -->
    <rect
      :x="tengahX - LEBAR_AKAR / 2 + 6" :y="Y_AKAR + 6" :width="LEBAR_AKAR" :height="TINGGI_AKAR" rx="18"
      class="bayangan-akar"
    />
    <rect :x="tengahX - LEBAR_AKAR / 2" :y="Y_AKAR" :width="LEBAR_AKAR" :height="TINGGI_AKAR" rx="18" class="akar" />
    <text :x="tengahX" :y="Y_AKAR + TINGGI_AKAR / 2" class="teks-akar" text-anchor="middle" dominant-baseline="central">
      {{ akarPetaKonsep.nama }}
    </text>

    <!-- Penghubung antarsub materi -->
    <g v-for="(p, j) in penghubung" :key="`p${j}`">
      <line :x1="p.x1" :y1="yPenghubung" :x2="p.x2" :y2="yPenghubung" class="garis" />
      <text :x="(p.x1 + p.x2) / 2" :y="yPenghubung - 10" class="label" text-anchor="middle" :font-size="FONT.label">
        {{ p.teks }}
      </text>
    </g>

    <!-- Kolom sub materi -->
    <g v-for="k in kolom" :key="k.nama" :style="{ '--warna': WARNA[k.i % WARNA.length] }">
      <g class="garis">
        <line v-for="(g, j) in k.garis" :key="j" v-bind="g" />
      </g>
      <text v-for="(l, j) in k.label" :key="`l${j}`" :x="l.x" :y="l.y" class="label" :font-size="FONT.label">
        {{ l.teks }}
      </text>

      <!-- Kepala sub materi -->
      <rect
        :x="k.kepala.x + 6" :y="k.kepala.y + 6" :width="k.kepala.w" :height="k.kepala.h" rx="22"
        class="bayangan-kepala"
      />
      <rect :x="k.kepala.x" :y="k.kepala.y" :width="k.kepala.w" :height="k.kepala.h" rx="22" class="kepala" />
      <text
        :y="k.kepala.y + k.kepala.h / 2 - ((k.kepala.baris.length - 1) * 26) / 2"
        class="teks-kepala" text-anchor="middle" dominant-baseline="central" :font-size="FONT.kepala"
      >
        <tspan v-for="(b, j) in k.kepala.baris" :key="j" :x="k.kepala.x + k.kepala.w / 2 + 8" :dy="j === 0 ? 0 : 26">
          {{ b }}
        </tspan>
      </text>
      <circle :cx="k.kepala.x + 16" :cy="k.kepala.y + 2" r="16" class="nomor" />
      <text :x="k.kepala.x + 16" :y="k.kepala.y + 3" class="teks-nomor" text-anchor="middle" dominant-baseline="central">
        {{ k.i + 1 }}
      </text>

      <!-- Konsep -->
      <g v-for="(a, j) in k.anak" :key="`k${j}`">
        <rect :x="a.x + 4" :y="a.y + 4" :width="a.w" :height="a.h" rx="12" class="bayangan-anak" />
        <rect :x="a.x" :y="a.y" :width="a.w" :height="a.h" rx="12" class="anak" />
        <text
          :y="a.y + a.h / 2 - ((a.baris.length - 1) * 22) / 2"
          class="teks-anak" text-anchor="middle" dominant-baseline="central" :font-size="FONT.anak"
        >
          <tspan v-for="(b, n) in a.baris" :key="n" :x="a.x + a.w / 2" :dy="n === 0 ? 0 : 22">{{ b }}</tspan>
        </text>
      </g>

      <!-- Sub konsep -->
      <g v-for="(c, j) in k.cucu" :key="`c${j}`">
        <rect :x="c.x" :y="c.y" :width="c.w" :height="c.h" rx="10" class="cucu" />
        <text
          :y="c.y + c.h / 2 - ((c.baris.length - 1) * 20) / 2"
          class="teks-cucu" text-anchor="middle" dominant-baseline="central" :font-size="FONT.cucu"
        >
          <tspan v-for="(b, n) in c.baris" :key="n" :x="c.x + c.w / 2" :dy="n === 0 ? 0 : 20">{{ b }}</tspan>
        </text>
      </g>
    </g>

    <text :x="KIRI" :y="TINGGI - 14" class="label" :font-size="FONT.label">
      Angka 1–3 menunjukkan urutan kegiatan belajar dalam e-modul.
    </text>
  </svg>
</template>

<style scoped>
.peta {
  font-family: var(--font-sans);
}
.garis,
.garis line {
  stroke: var(--color-ink-400);
  stroke-width: 2.5;
  fill: none;
}
.label {
  fill: var(--color-ink-500);
  font-style: italic;
}

.akar {
  fill: var(--color-peran-topik);
  stroke: var(--color-netral-garis);
  stroke-width: 3;
}
.bayangan-akar {
  fill: var(--color-netral-garis);
}
.teks-akar {
  fill: var(--color-teks-gelap);
  font-size: 36px;
  font-weight: 800;
}

/* Kepala cabang: seperti kartu KB (isi abu-abu muda, garis dan bayangan putih). */
.kepala {
  fill: var(--warna);
  stroke: var(--color-netral-garis);
  stroke-width: 3;
}
.bayangan-kepala {
  fill: var(--color-netral-garis);
}
.teks-kepala {
  fill: var(--color-teks-gelap);
  font-weight: 800;
}
.nomor {
  fill: var(--color-surface);
  stroke: var(--color-netral-garis);
  stroke-width: 2.5;
}
.teks-nomor {
  fill: var(--color-netral-garis);
  font-size: 17px;
  font-weight: 800;
}

/* Konsep: kotak gelap bergaris warna konsep dengan bayangan. */
.anak {
  fill: var(--color-surface);
  stroke: var(--color-peran-konsep);
  stroke-width: 2.5;
}
.bayangan-anak {
  fill: var(--color-peran-konsep);
  opacity: 0.55;
}
.teks-anak {
  fill: var(--color-ink-900);
  font-weight: 700;
}

/* Sub konsep: garis tipis warna sub konsep tanpa bayangan. */
.cucu {
  fill: var(--color-surface);
  stroke: color-mix(in srgb, var(--color-peran-subkonsep) 75%, transparent);
  stroke-width: 1.75;
}
.teks-cucu {
  fill: var(--color-ink-800);
  font-weight: 600;
}
</style>
