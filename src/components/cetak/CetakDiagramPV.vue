<script setup lang="ts">
import { computed } from "vue";
import { bacaJawaban } from "@/lib/cetak";
import { formatDesimal, labelProses, sampelLintasan, satuanUsaha, usahaProses, type TitikPV } from "@/lib/prosesPV";
import type { BlokDiagramPV, ProsesPV } from "@/types/kegiatan";

// Gambar statis siklus yang disusun murid pada diagram p-V (mode rancang), untuk PDF.
const props = defineProps<{ blok: BlokDiagramPV; kegiatanId: string }>();

interface Alternatif {
  titik: TitikPV[];
  proses: ProsesPV[];
  tertutup: boolean;
}
const daftar = computed(() =>
  (bacaJawaban<Alternatif[]>(`${props.kegiatanId}:${props.blok.id}`) ?? []).filter((a) => a?.titik?.length),
);

const L = 300;
const T = 200;
const pad = { kiri: 40, bawah: 30, atas: 10, kanan: 10 };
const s = props.blok.sumbu;
const x = (V: number) => pad.kiri + ((V - s.VMin) / (s.VMax - s.VMin)) * (L - pad.kiri - pad.kanan);
const y = (p: number) => T - pad.bawah - ((p - s.pMin) / (s.pMax - s.pMin)) * (T - pad.bawah - pad.atas);

function sisi(a: Alternatif) {
  return a.proses.map((proses, i) => {
    const dari = a.titik[i]!;
    const ke = a.titik[i + 1] ?? a.titik[0]!;
    return { proses, dari, ke };
  });
}
function jalur(a: Alternatif) {
  return sisi(a)
    .map(({ proses, dari, ke }) =>
      sampelLintasan(proses, dari, ke)
        .map((t, i) => `${i ? "L" : "M"}${x(t.V).toFixed(1)},${y(t.p).toFixed(1)}`)
        .join(" "),
    )
    .join(" ");
}
const satuanW = satuanUsaha(s.satuanP, s.satuanV);
</script>

<template>
  <p v-if="!daftar.length" class="ws-kosong ws-catatan">(diagram belum dikerjakan)</p>
  <div v-for="(a, k) in daftar" :key="k" class="ws-butir">
    <p class="ws-subjudul">Alternatif {{ k + 1 }}{{ a.tertutup ? "" : " (siklus belum tertutup)" }}</p>
    <svg :viewBox="`0 0 ${L} ${T}`" class="ws-svg" role="img" :aria-label="`Diagram p-V alternatif ${k + 1}`">
      <line :x1="pad.kiri" :y1="T - pad.bawah" :x2="L - pad.kanan" :y2="T - pad.bawah" stroke="#333" />
      <line :x1="pad.kiri" :y1="pad.atas" :x2="pad.kiri" :y2="T - pad.bawah" stroke="#333" />
      <text :x="L - pad.kanan" :y="T - 6" text-anchor="end" font-size="10">V ({{ s.satuanV }})</text>
      <text x="4" :y="pad.atas + 8" font-size="10">p ({{ s.satuanP }})</text>
      <text :x="pad.kiri - 4" :y="y(s.pMax) + 3" text-anchor="end" font-size="9">{{ s.pMax }}</text>
      <text :x="pad.kiri - 4" :y="y(s.pMin) + 3" text-anchor="end" font-size="9">{{ s.pMin }}</text>
      <text :x="x(s.VMin)" :y="T - pad.bawah + 11" text-anchor="middle" font-size="9">{{ s.VMin }}</text>
      <text :x="x(s.VMax)" :y="T - pad.bawah + 11" text-anchor="middle" font-size="9">{{ s.VMax }}</text>
      <path :d="jalur(a)" fill="none" stroke="#1d4ed8" stroke-width="2" />
      <g v-for="(t, i) in a.titik" :key="i">
        <circle :cx="x(t.V)" :cy="y(t.p)" r="3" fill="#111" />
        <text :x="x(t.V) + 5" :y="y(t.p) - 5" font-size="10">{{ i + 1 }}</text>
      </g>
    </svg>
    <table class="ws-tabel">
      <thead>
        <tr><th>Sisi</th><th>Proses</th><th>Dari (p, V)</th><th>Ke (p, V)</th><th>Usaha ({{ satuanW }})</th></tr>
      </thead>
      <tbody>
        <tr v-for="(d, i) in sisi(a)" :key="i">
          <td>{{ i + 1 }}–{{ i + 2 > a.titik.length ? 1 : i + 2 }}</td>
          <td>{{ labelProses[d.proses] }}</td>
          <td>{{ formatDesimal(d.dari.p, 0) }}; {{ formatDesimal(d.dari.V, 2) }}</td>
          <td>{{ formatDesimal(d.ke.p, 0) }}; {{ formatDesimal(d.ke.V, 2) }}</td>
          <td>{{ formatDesimal(usahaProses(d.proses, d.dari, d.ke), 0) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
