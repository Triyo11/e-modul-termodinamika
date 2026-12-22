<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { PhArrowLeft, PhArrowRight, PhArrowUUpLeft, PhFilePdf, PhFlagCheckered, PhUsersThree } from "@phosphor-icons/vue";
import LayarSection from "@/components/materi/LayarSection.vue";
import StepperTahap from "@/components/materi/StepperTahap.vue";
import JalurTahap from "@/components/materi/JalurTahap.vue";
import PanelSimulasi from "@/components/materi/PanelSimulasi.vue";
import { jangkarPersamaan, renderTeksCampuran } from "@/lib/mathText";
import { cariKegiatanKb, daftarKegiatan } from "@/content";
import type { Layar } from "@/types/kegiatan";
import { kegiatanKey } from "@/lib/tabelIsian";
import { hitungNomorWorksheet, nomorWorksheetKey } from "@/lib/worksheet";
import { versiDariQuery } from "@/lib/versi";
import { pertemuanBerakhirDi } from "@/lib/cetak";
import {
  bacaTahapDibuka,
  bacaTahapTerakhir,
  catatTahapDibuka,
  idTahapLayar,
  kelompokkanTahap,
} from "@/lib/tahap";

const KUNCI_KB_TERAKHIR = "materi:kb-terakhir";
const route = useRoute();
const router = useRouter();

// KB aktif dibaca dari /materi/:kb agar dapat dibagikan lewat tautan.
const kbAktif = computed(() => {
  const n = Number(route.params.kb);
  return cariKegiatanKb(n) ? n : (daftarKegiatan[0]?.kb ?? 1);
});

const data = computed(() => cariKegiatanKb(kbAktif.value) ?? daftarKegiatan[0]!);
provide(kegiatanKey, data);
provide(
  nomorWorksheetKey,
  computed(() => hitungNomorWorksheet(data.value, versiDariQuery(route.query.versi))),
);

// Mode guru: buka halaman dengan ?guru=1 (sama seperti panduan guru di LayarSection).
// Query ikut dibawa saat berpindah halaman supaya mode guru tidak hilang.
const modeGuru = computed(() => route.query.guru !== undefined);

// ---------- Tahap ----------
const daftarTahap = computed(() => kelompokkanTahap(data.value));
const idTahapUrl = computed(() => (typeof route.params.tahap === "string" ? route.params.tahap : ""));
/** -1 = halaman pengantar KB. */
const indeksTahap = computed(() => daftarTahap.value.findIndex((t) => t.id === idTahapUrl.value));
const tahapAktif = computed(() => daftarTahap.value[indeksTahap.value]);
const tahapSebelumnya = computed(() => (indeksTahap.value > 0 ? daftarTahap.value[indeksTahap.value - 1] : undefined));
const tahapBerikutnya = computed(() => daftarTahap.value[indeksTahap.value + 1]);

// ---------- Bagian dalam satu tahap ----------
// Tahap yang panjang dibagi menjadi beberapa bagian (layar.bagian = 1, 2, 3, ...), satu halaman per bagian.
// Bagian aktif dibaca dari ?bagian=n. Tahap tanpa pembagian tampil utuh dalam satu halaman.
const daftarBagian = computed(() => {
  const layar = tahapAktif.value?.layar ?? [];
  if (!layar.some((l) => l.bagian !== undefined)) return [];
  const peta = new Map<number, Layar[]>();
  for (const l of layar) {
    const n = l.bagian ?? 1;
    peta.set(n, [...(peta.get(n) ?? []), l]);
  }
  return [...peta]
    .sort(([a], [b]) => a - b)
    .map(([nomor, isi]) => ({ nomor, judul: isi.find((l) => l.judulBagian)?.judulBagian ?? "", layar: isi }));
});
const indeksBagian = computed(() => {
  if (!daftarBagian.value.length) return -1;
  const n = Number(route.query.bagian);
  const i = daftarBagian.value.findIndex((b) => b.nomor === n);
  return i === -1 ? 0 : i;
});
const bagianAktif = computed(() => (indeksBagian.value >= 0 ? daftarBagian.value[indeksBagian.value] : undefined));
const bagianSebelumnya = computed(() => (indeksBagian.value > 0 ? daftarBagian.value[indeksBagian.value - 1] : undefined));
const bagianBerikutnya = computed(() =>
  indeksBagian.value >= 0 ? daftarBagian.value[indeksBagian.value + 1] : undefined,
);
/** Layar yang tampil di halaman: satu bagian, atau seluruh tahap bila tidak dibagi. */
const layarTampil = computed(() => bagianAktif.value?.layar ?? tahapAktif.value?.layar ?? []);
function bukaBagian(nomor: number) {
  router.push({ name: "materi-kb", params: route.params, query: { ...route.query, bagian: String(nomor) } });
}

// Tombol cetak PDF muncul di akhir tahap terakhir setiap pertemuan (fitur cetak, 19 Des 2026).
const cetakPertemuan = computed(() =>
  tahapAktif.value
    ? pertemuanBerakhirDi(
        data.value,
        tahapAktif.value.id,
        daftarTahap.value.map((t) => t.id),
      )
    : undefined,
);
const pertemuanTerakhir = computed(() => {
  const p = data.value.pertemuan ?? [];
  return p.length ? p[p.length - 1]!.ke : undefined;
});

const kbBerikutnya = computed(() => daftarKegiatan[daftarKegiatan.indexOf(data.value) + 1]);

const tahapDibuka = ref<string[]>([]);
const tahapTerakhir = ref<string | null>(null);
/** Tahap yang dituju tombol utama di pengantar: lanjutkan tahap terakhir, atau mulai dari tahap 1. */
const tahapLanjutan = computed(
  () => daftarTahap.value.find((t) => t.id === tahapTerakhir.value) ?? daftarTahap.value[0],
);

function buka(kb: number, tahap: string | null, bagian?: number) {
  // ?bagian hanya berlaku di tahap yang sedang dibuka, jadi tidak ikut terbawa ke tahap lain.
  const { bagian: _lama, ...query } = route.query;
  router.push({
    name: "materi-kb",
    params: { kb: String(kb), tahap: tahap ?? "" },
    query: bagian !== undefined ? { ...query, bagian: String(bagian) } : query,
  });
}
function bukaTahap(id: string | null) {
  if ((id ?? "") === idTahapUrl.value) return;
  buka(kbAktif.value, id);
}

// KB yang tidak ada → pilihan materi; tahap yang tidak ada → pengantar KB.
watch(
  () => [route.params.kb, route.params.tahap],
  () => {
    if (route.name !== "materi-kb") return;
    if (!cariKegiatanKb(Number(route.params.kb))) router.replace({ name: "materi" });
    else if (idTahapUrl.value && indeksTahap.value === -1)
      router.replace({ name: "materi-kb", params: { kb: String(kbAktif.value) }, query: route.query });
  },
  { immediate: true },
);

// ---------- Posisi gulir per halaman (pengantar atau tahap) ----------
// Tiap halaman mengingat posisi gulir terakhirnya; halaman yang belum pernah dibuka mulai dari atas.
const kunciHalaman = computed(
  () => `${kbAktif.value}:${idTahapUrl.value || "pengantar"}${bagianAktif.value ? `:bagian-${bagianAktif.value.nomor}` : ""}`,
);
const kunciPosisi = (halaman: string) => `materi:posisi-gulir:${halaman}`;

function bacaPosisi(halaman: string): number {
  try {
    const y = Number(localStorage.getItem(kunciPosisi(halaman)));
    return Number.isFinite(y) && y > 0 ? y : 0;
  } catch {
    return 0;
  }
}
function simpanPosisi(halaman: string, y: number) {
  try {
    localStorage.setItem(kunciPosisi(halaman), String(Math.round(y)));
  } catch {
    /* abaikan */
  }
}

// Selama posisi dipulihkan, gulir dari browser (mis. halaman memendek saat konten berganti) tidak disimpan.
let sedangMemulihkan = false;
let idPemulihan = 0;

function pulihkanPosisi(target: number) {
  const id = ++idPemulihan;
  sedangMemulihkan = true;
  const mulai = performance.now();
  // Gambar dan media bisa memperpanjang halaman setelah tampil, jadi coba lagi sampai
  // halaman cukup tinggi untuk mencapai posisi tujuan (paling lama ~1,5 detik).
  const coba = () => {
    if (id !== idPemulihan) return;
    window.scrollTo({ top: target });
    const cukupTinggi = document.documentElement.scrollHeight - window.innerHeight >= target;
    if (cukupTinggi || performance.now() - mulai > 1500) {
      sedangMemulihkan = false;
      return;
    }
    requestAnimationFrame(coba);
  };
  requestAnimationFrame(coba);
}

let menungguFrame = false;
function saatGulir() {
  if (menungguFrame || sedangMemulihkan) return;
  menungguFrame = true;
  requestAnimationFrame(() => {
    menungguFrame = false;
    if (!sedangMemulihkan) simpanPosisi(kunciHalaman.value, window.scrollY);
  });
}
function hentikanPemulihan() {
  // Murid menggulir sendiri saat pemulihan berjalan: hormati guliran mereka.
  if (sedangMemulihkan) {
    idPemulihan++;
    sedangMemulihkan = false;
  }
}
// ---------- Tautan ke bagian lain ([teks](#jangkar) di konten) ----------
// Jangkar di halaman tahap yang sama digulir langsung; jangkar di tahap lain dibuka dulu tahapnya.
let jangkarTertunda: string | null = null;
// Asal tautan, supaya murid bisa kembali ke soal yang sedang dikerjakan.
const asalTautan = ref<{ halaman: string; y: number; jangkar: string; elemen: HTMLElement } | null>(null);
function kembaliKeAsal() {
  const asal = asalTautan.value;
  if (!asal) return;
  asalTautan.value = null;
  if (asal.halaman !== kunciHalaman.value) {
    router.back();
    return;
  }
  idPemulihan++;
  window.scrollTo({ top: asal.y, behavior: "smooth" });
  if (asal.elemen.isConnected) asal.elemen.focus({ preventScroll: true });
}
function tahapJangkar(jangkar: string): { tahap: string; bagian?: number } | undefined {
  for (const l of data.value.layar) {
    for (const b of l.blok) {
      const cocok = (b.tipe === "rumus" && b.nomor && jangkarPersamaan(b.nomor) === jangkar) || ("id" in b && b.id === jangkar);
      if (cocok) return { tahap: idTahapLayar(l), bagian: l.bagian };
    }
  }
  return undefined;
}
function sorotJangkar(jangkar: string) {
  const id = ++idPemulihan;
  sedangMemulihkan = false;
  const mulai = performance.now();
  const coba = () => {
    if (id !== idPemulihan) return;
    const el = document.getElementById(jangkar);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      el.classList.remove("sorot-jangkar");
      void el.offsetWidth;
      el.classList.add("sorot-jangkar");
      window.setTimeout(() => el.classList.remove("sorot-jangkar"), 2200);
      return;
    }
    if (performance.now() - mulai < 1500) requestAnimationFrame(coba);
  };
  requestAnimationFrame(coba);
}
function saatKlikTautan(e: MouseEvent) {
  const a = (e.target as HTMLElement | null)?.closest?.("a[data-jangkar]") as HTMLAnchorElement | null;
  if (!a) return;
  e.preventDefault();
  const jangkar = a.dataset.jangkar!;
  asalTautan.value = { halaman: kunciHalaman.value, y: window.scrollY, jangkar, elemen: a };
  if (document.getElementById(jangkar)) return sorotJangkar(jangkar);
  const tujuanJangkar = tahapJangkar(jangkar);
  if (!tujuanJangkar) return;
  jangkarTertunda = jangkar;
  buka(kbAktif.value, tujuanJangkar.tahap, tujuanJangkar.bagian);
}

onMounted(() => {
  document.addEventListener("click", saatKlikTautan);
  window.addEventListener("scroll", saatGulir, { passive: true });
  window.addEventListener("wheel", hentikanPemulihan, { passive: true });
  window.addEventListener("touchstart", hentikanPemulihan, { passive: true });
});
onBeforeUnmount(() => {
  document.removeEventListener("click", saatKlikTautan);
  idPemulihan++;
  window.removeEventListener("scroll", saatGulir);
  window.removeEventListener("wheel", hentikanPemulihan);
  window.removeEventListener("touchstart", hentikanPemulihan);
});

watch(
  kunciHalaman,
  (halaman) => {
    const kb = kbAktif.value;
    try {
      localStorage.setItem(KUNCI_KB_TERAKHIR, String(kb));
    } catch {
      /* abaikan */
    }
    tahapDibuka.value = tahapAktif.value ? catatTahapDibuka(kb, tahapAktif.value.id) : bacaTahapDibuka(kb);
    tahapTerakhir.value = bacaTahapTerakhir(kb);

    // Baca posisi sebelum konten berganti, lalu pulihkan setelah konten halaman baru tampil.
    if (!jangkarTertunda && asalTautan.value && asalTautan.value.halaman !== halaman) asalTautan.value = null;
    if (jangkarTertunda) {
      // Dibuka dari tautan ke bagian lain: langsung ke bagian itu, bukan ke posisi gulir terakhir.
      const j = jangkarTertunda;
      jangkarTertunda = null;
      nextTick(() => sorotJangkar(j));
      return;
    }
    const target = bacaPosisi(halaman);
    sedangMemulihkan = true;
    nextTick(() => pulihkanPosisi(target));
  },
  { immediate: true },
);

const tujuan = computed(() =>
  data.value.tujuanPembelajaran.map((t) => (typeof t === "string" ? { kode: null, teks: t } : t)),
);
</script>

<template>
  <div class="flex-1 text-ink-900 font-sans">
    <StepperTahap
      :kb="data.kb ?? kbAktif"
      :judul-kb="data.judul"
      :tahap="daftarTahap"
      :aktif="indeksTahap"
      :dibuka="tahapDibuka"
      @pilih="bukaTahap"
      @kembali="router.push({ name: 'materi', query: route.query })"
    />

    <!-- ===================== Halaman pengantar KB ===================== -->
    <main
      v-if="!tahapAktif"
      :key="`${data.id}:pengantar`"
      class="flex w-full flex-col gap-12 px-5 py-8 pb-32 sm:px-8 lg:px-12"
    >
      <section class="flex flex-col gap-3">
        <header class="flex flex-col gap-1">
          <span class="text-sm font-bold uppercase tracking-wide text-accent-4-teks">Kegiatan Belajar {{ data.kb }}</span>
          <h1 class="text-3xl font-bold leading-tight text-ink-900">{{ data.judul }}</h1>
          <span v-if="data.alokasiWaktu" class="text-sm text-ink-500">Alokasi waktu: {{ data.alokasiWaktu }} menit</span>
        </header>
        <!-- Materi prasyarat hanya untuk guru (?guru=1). -->
        <span v-if="modeGuru && data.prasyarat.length" class="font-medium text-ink-800 pt-4">Materi Prasyarat</span>
        <div v-if="modeGuru && data.prasyarat.length" class="flex flex-wrap gap-1.5">
          <span
            v-for="p in data.prasyarat"
            :key="p"
            class="rounded-full bg-ink-100 px-2.5 py-1 text-sm text-ink-600"
          >
            {{ p }}
          </span>
        </div>

        <div class="rounded-xl border border-ink-200 bg-surface p-4">
          <p class="font-semibold text-ink-800">Tujuan pembelajaran</p>
          <ul class="mt-2 flex list-disc flex-col gap-2 pl-5 text-base leading-relaxed text-ink-700">
            <li v-for="t in tujuan" :key="t.teks">
              <span v-if="t.kode" class="mr-1.5 font-semibold text-ink-800">{{ t.kode }}</span><span v-html="renderTeksCampuran(t.teks)"></span>
            </li>
          </ul>
        </div>
      </section>

      <section class="flex flex-col gap-3" aria-labelledby="judul-daftar-tahap">
        <h2 id="judul-daftar-tahap" class="text-xl font-semibold text-ink-900">Tahap pembelajaran</h2>


        <JalurTahap
          class="mt-2"
          :tahap="daftarTahap"
          :dibuka="tahapDibuka"
          :sorot="tahapLanjutan?.id ?? null"
          :lanjutkan="!!tahapTerakhir && tahapLanjutan?.id === tahapTerakhir"
          :mode-guru="modeGuru"
          @pilih="bukaTahap"
        />
      </section>

      <section v-if="data.glosarium.length" class="flex flex-col gap-3">
        <h2 class="text-xl font-semibold text-ink-900">Glosarium</h2>
        <dl class="flex flex-col gap-3 rounded-xl border border-ink-200 bg-surface p-4">
          <div v-for="g in data.glosarium" :key="g.istilah">
            <dt class="font-medium text-ink-800">{{ g.istilah }}</dt>
            <dd class="text-sm text-ink-600" v-html="renderTeksCampuran(g.arti)"></dd>
          </div>
        </dl>
      </section>

      <section v-if="data.referensi.length" class="flex flex-col gap-2">
        <h2 class="text-xl font-semibold text-ink-900">Referensi</h2>
        <div class="kotak-bacaan">
          <ol class="flex list-decimal flex-col gap-1 pl-5 text-sm wrap-break-word text-ink-600">
            <li v-for="r in data.referensi" :key="r">{{ r }}</li>
          </ol>
        </div>
      </section>
    </main>

    <!-- ===================== Halaman satu tahap ===================== -->
    <main
      v-else
      :key="`${data.id}:${tahapAktif.id}:${bagianAktif?.nomor ?? 0}`"
      class="flex w-full flex-col gap-14 px-5 py-8 pb-32 sm:px-8 lg:px-12"
    >
      <!-- Pilihan bagian untuk tahap yang dibagi menjadi beberapa halaman -->
      <nav v-if="daftarBagian.length" aria-label="Bagian tahap ini" class="flex flex-col gap-2">
        <span class="text-sm font-semibold text-ink-600">
          {{ tahapAktif.label }} terdiri atas {{ daftarBagian.length }} bagian
        </span>
        <div class="grid gap-2 sm:grid-cols-2" :class="daftarBagian.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'">
          <button
            v-for="b in daftarBagian"
            :key="b.nomor"
            type="button"
            class="tombol-retro flex flex-col items-start gap-0.5 rounded-lg px-4 py-2.5 text-left"
            :class="b.nomor === bagianAktif?.nomor ? 'bg-pastel-mint' : 'tombol-retro-netral'"
            :aria-current="b.nomor === bagianAktif?.nomor ? 'page' : undefined"
            @click="bukaBagian(b.nomor)"
          >
            <span class="text-xs font-bold">Bagian {{ b.nomor }}</span>
            <span v-if="b.judul" class="text-sm font-semibold">{{ b.judul }}</span>
          </button>
        </div>
      </nav>

      <LayarSection
        v-for="l in layarTampil"
        :key="l.id"
        :layar="l"
        :kegiatan-id="data.id"
      />

      <section
        v-if="cetakPertemuan !== undefined && !bagianBerikutnya"
        class="flex flex-col gap-3 rounded-xl bg-brand-light p-5"
        aria-label="Cetak jawaban"
      >
        <p class="font-judul font-semibold text-ink-900">Pertemuan {{ cetakPertemuan }} selesai</p>
        <p class="text-sm text-ink-700">
          Simpan jawaban Student e-Worksheet pertemuan ini sebagai PDF, lalu kumpulkan ke guru.
          <template v-if="cetakPertemuan === pertemuanTerakhir">
            Satu anggota kelompok juga mencetak PDF tugas rancangan kelompok.
          </template>
        </p>
        <div class="flex flex-wrap gap-3">
          <RouterLink
            :to="{ name: 'cetak', params: { kb: String(data.kb), bagian: `pertemuan-${cetakPertemuan}` } }"
            class="tombol-retro inline-flex items-center gap-2 rounded-lg bg-pastel-mint px-4 py-2.5 text-sm font-semibold"
          >
            <PhFilePdf :size="18" weight="bold" /> Cetak PDF Pertemuan {{ cetakPertemuan }}
          </RouterLink>
          <RouterLink
            v-if="cetakPertemuan === pertemuanTerakhir"
            :to="{ name: 'cetak', params: { kb: String(data.kb), bagian: 'kelompok' } }"
            class="tombol-retro inline-flex items-center gap-2 rounded-lg bg-pastel-pink px-4 py-2.5 text-sm font-semibold"
          >
            <PhUsersThree :size="18" weight="bold" /> Cetak PDF tugas kelompok
          </RouterLink>
        </div>
      </section>

      <nav aria-label="Tahap sebelumnya dan berikutnya" class="grid grid-cols-2 gap-3">
        <button
          v-if="bagianSebelumnya"
          type="button"
          class="tombol-brutal col-start-1 flex flex-col items-start gap-0.5 rounded-lg bg-brand px-5 py-3 text-left"
          @click="bukaBagian(bagianSebelumnya.nomor)"
        >
          <span class="flex items-center gap-1 text-xs font-semibold">
            <PhArrowLeft :size="14" weight="bold" /> Bagian {{ bagianSebelumnya.nomor }}
          </span>
          <span class="text-sm font-semibold">{{ bagianSebelumnya.judul || tahapAktif.label }}</span>
        </button>
        <button
          v-else
          type="button"
          class="tombol-brutal col-start-1 flex flex-col items-start gap-0.5 rounded-lg bg-brand px-5 py-3 text-left"
          @click="bukaTahap(tahapSebelumnya?.id ?? null)"
        >
          <span class="flex items-center gap-1 text-xs font-semibold">
            <PhArrowLeft :size="14" weight="bold" />
            <template v-if="tahapSebelumnya">Tahap {{ indeksTahap }}</template>
            <template v-else>Pengantar</template>
          </span>
          <span class="text-sm font-semibold">{{ tahapSebelumnya?.label ?? `KB ${data.kb}` }}</span>
        </button>

        <button
          v-if="bagianBerikutnya"
          type="button"
          class="tombol-brutal col-start-2 flex flex-col items-end gap-0.5 rounded-lg bg-pastel-mint px-5 py-3 text-right"
          @click="bukaBagian(bagianBerikutnya.nomor)"
        >
          <span class="flex items-center gap-1 text-xs font-semibold">
            Bagian {{ bagianBerikutnya.nomor }} <PhArrowRight :size="14" weight="bold" />
          </span>
          <span class="text-sm font-semibold">{{ bagianBerikutnya.judul || tahapAktif.label }}</span>
        </button>
        <button
          v-else-if="tahapBerikutnya"
          type="button"
          class="tombol-brutal col-start-2 flex flex-col items-end gap-0.5 rounded-lg bg-pastel-mint px-5 py-3 text-right"
          @click="bukaTahap(tahapBerikutnya.id)"
        >
          <span class="flex items-center gap-1 text-xs font-semibold">
            Tahap {{ indeksTahap + 2 }} <PhArrowRight :size="14" weight="bold" />
          </span>
          <span class="text-sm font-semibold">{{ tahapBerikutnya.label }}</span>
        </button>
        <button
          v-else-if="kbBerikutnya"
          type="button"
          class="col-start-2 flex flex-col items-end gap-0.5 rounded-lg bg-brand px-5 py-3 text-right"
          @click="buka(kbBerikutnya.kb!, null)"
        >
          <span class="flex items-center gap-1 text-xs font-semibold">
            <PhFlagCheckered :size="14" weight="bold" /> KB {{ kbBerikutnya.kb }}
            <PhArrowRight :size="14" weight="bold" />
          </span>
          <span class="font-judul text-sm font-semibold">{{ kbBerikutnya.judul }}</span>
        </button>
        <button
          v-else
          type="button"
          class="col-start-2 flex flex-col items-end gap-0.5 rounded-lg bg-brand px-5 py-3 text-right"
          @click="router.push({ name: 'materi', query: route.query })"
        >
          <span class="flex items-center gap-1 text-xs font-semibold">
            <PhFlagCheckered :size="14" weight="bold" /> Selesai
          </span>
          <span class="text-sm font-semibold">Kembali ke daftar materi</span>
        </button>
      </nav>
    </main>

    <!-- Panel simulasi per tahap: simulasi + student e-worksheet yang dikerjakan bersamanya -->
    <PanelSimulasi v-if="tahapAktif" :kegiatan="data" :layar="layarTampil" />

    <div v-if="asalTautan" class="fixed bottom-5 left-1/2 z-40 -translate-x-1/2">
      <button
        type="button"
        class="tombol-retro inline-flex items-center gap-2 rounded-lg bg-pastel-kuning px-4 py-2.5 text-sm font-semibold"
        @click="kembaliKeAsal"
      >
        <PhArrowUUpLeft :size="18" weight="bold" aria-hidden="true" /> Kembali ke soal
      </button>
    </div>
  </div>
</template>
