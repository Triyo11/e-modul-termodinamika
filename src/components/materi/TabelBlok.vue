<script setup lang="ts">
import { computed } from "vue";
import { PhCheckCircle, PhLockSimple, PhXCircle } from "@phosphor-icons/vue";
import { renderTeksCampuran } from "@/lib/mathText";
import { useJawabanTersimpan } from "@/lib/jawabanTersimpan";
import { tabelLengkap, useCariBlok, type BarisTabel } from "@/lib/tabelIsian";
import type { BlokTabel, BlokTabelIsian } from "@/types/kegiatan";

const props = defineProps<{ blok: BlokTabel; kegiatanId?: string }>();

// Tabel dengan `tampilSetelah` (mis. tabel rujukan) baru dapat dibuka setelah tabel isian sumbernya lengkap.
const sumber = props.blok.tampilSetelah
  ? (useCariBlok()(props.blok.tampilSetelah) as BlokTabelIsian | undefined)
  : undefined;
const isianSumber = useJawabanTersimpan<BarisTabel[]>(`${props.kegiatanId}:${props.blok.tampilSetelah ?? ""}`, []);
const dibuka = useJawabanTersimpan<boolean>(
  `${props.kegiatanId}:${props.blok.tampilSetelah ?? ""}:rujukan-dibuka`,
  false,
);
const terkunci = computed(() => !!sumber && !dibuka.value);
const sumberLengkap = computed(() => !!sumber && tabelLengkap(sumber, isianSumber.value));

// Sel yang isinya persis "Ya" atau "Tidak" diberi ikon dan warna (kata tetap tampil untuk
// pembaca layar dan cetak hitam-putih).
type Sel = { html: string; yaTidak: "ya" | "tidak" | null };
const baris = computed<Sel[][]>(() =>
  props.blok.baris.map((sel) =>
    sel.map((cell) => {
      const t = cell.trim().toLowerCase();
      return { html: renderTeksCampuran(cell), yaTidak: t === "ya" ? "ya" : t === "tidak" ? "tidak" : null };
    }),
  ),
);
const kolom = computed(() => props.blok.kolom.map((k) => renderTeksCampuran(k)));
</script>

<template>
  <div :id="blok.id" class="flex scroll-mt-28 flex-col gap-2">
    <p v-if="blok.judul" class="font-judul font-semibold text-ink-800">{{ blok.judul }}</p>

    <div v-if="terkunci" class="flex flex-col items-start gap-2 rounded-xl border border-dashed border-ink-300 bg-surface p-4">
      <p class="flex items-center gap-1.5 text-sm text-ink-600">
        <PhLockSimple :size="16" weight="bold" />
        {{
          sumberLengkap
            ? "Tabelmu sudah lengkap. Bandingkan dengan tabel rujukan."
            : `Lengkapi dulu tabel "${sumber?.judul ?? blok.tampilSetelah}" untuk membuka tabel ini.`
        }}
      </p>
      <button
        type="button"
        :disabled="!sumberLengkap"
        class="rounded-lg tombol-retro tombol-retro-kecil bg-brand px-3 py-2 text-sm font-semibold"
        @click="dibuka = true"
      >
        Tampilkan tabel rujukan
      </button>
    </div>

    <template v-else>
    <div v-if="blok.mobile === 'kartu'" class="flex flex-col gap-3 sm:hidden">
      <div v-for="(baris1, i) in baris" :key="i" class="rounded-xl border border-ink-200 p-3">
        <dl class="flex flex-col gap-1.5">
          <div v-for="(sel, j) in baris1" :key="j" class="flex flex-col gap-0.5">
            <dt class="text-xs font-medium uppercase tracking-wide text-ink-500" v-html="kolom[j]"></dt>
            <dd v-if="sel.yaTidak" class="text-sm"><span :class="['sel-ya-tidak', `sel-${sel.yaTidak}`]"><PhCheckCircle v-if="sel.yaTidak === 'ya'" :size="18" weight="fill" aria-hidden="true" /><PhXCircle v-else :size="18" weight="fill" aria-hidden="true" /><span v-html="sel.html"></span></span></dd>
            <dd v-else class="text-sm text-ink-800" v-html="sel.html"></dd>
          </div>
        </dl>
      </div>
    </div>

    <div class="overflow-x-auto" :class="blok.mobile === 'kartu' ? 'hidden sm:block' : ''">
      <table class="w-full border-collapse text-left text-sm">
        <thead>
          <tr class="border-b border-ink-200">
            <th v-for="(k, j) in kolom" :key="j" class="py-2 pr-4 font-semibold text-ink-800" v-html="k"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(baris1, i) in baris" :key="i" class="border-b border-ink-100">
            <template v-for="(sel, j) in baris1" :key="j">
              <td v-if="sel.yaTidak" class="py-2 pr-4 align-top">
                <span :class="['sel-ya-tidak', `sel-${sel.yaTidak}`]">
                  <PhCheckCircle v-if="sel.yaTidak === 'ya'" :size="18" weight="fill" aria-hidden="true" />
                  <PhXCircle v-else :size="18" weight="fill" aria-hidden="true" />
                  <span v-html="sel.html"></span>
                </span>
              </td>
              <td v-else class="py-2 pr-4 align-top text-ink-700" v-html="sel.html"></td>
            </template>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="blok.sumber" class="text-xs text-ink-500">Sumber: {{ blok.sumber }}</p>
    </template>
  </div>
</template>

<style scoped>
.sel-ya-tidak {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-weight: 600;
}
.sel-ya {
  color: var(--color-pastel-mint);
}
.sel-tidak {
  color: #fca5a5;
}
</style>
