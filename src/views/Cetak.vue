<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, provide, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { PhArrowLeft, PhFilePdf, PhWarningCircle } from "@phosphor-icons/vue";
import { cariKegiatanKb } from "@/content";
import { kegiatanKey } from "@/lib/tabelIsian";
import { bacaIdentitas, namaBerkas, simpanIdentitas, susunIsiCetak } from "@/lib/cetak";
import CetakBlok from "@/components/cetak/CetakBlok.vue";
import "katex/dist/katex.min.css";

// Halaman cetak PDF Student e-Worksheet (keputusan pengguna 19 Des 2026).
// /cetak/1/pertemuan-2 = jawaban individu pertemuan 2 (KB 1); /cetak/1/kelompok = tugas rancangan kelompok KB 1.
// Tombol "Simpan sebagai PDF" membuka dialog cetak peramban; judul dokumen menjadi nama berkas PDF.
const route = useRoute();
const router = useRouter();

const kegiatan = computed(() => cariKegiatanKb(Number(route.params.kb)));
const bagianParam = computed(() => String(route.params.bagian ?? ""));
const kelompok = computed(() => bagianParam.value === "kelompok");
const pertemuan = computed(() => {
  const m = bagianParam.value.match(/^pertemuan-(\d+)$/);
  return m ? Number(m[1]) : null;
});
const valid = computed(
  () => !!kegiatan.value && (kelompok.value || kegiatan.value.pertemuan?.some((p) => p.ke === pertemuan.value)),
);
provide(
  kegiatanKey,
  computed(() => kegiatan.value!),
);

const isi = computed(() =>
  valid.value ? susunIsiCetak(kegiatan.value!, kelompok.value ? "kelompok" : pertemuan.value!) : [],
);

const identitas = reactive(bacaIdentitas());
watch(identitas, () => simpanIdentitas({ ...identitas }), { deep: true });

const identitasLengkap = computed(() =>
  kelompok.value
    ? !!(identitas.kelas.trim() && identitas.kelompok.trim() && identitas.anggota.trim())
    : !!(identitas.nama.trim() && identitas.kelas.trim() && identitas.kelompok.trim()),
);

const jenisLembar = computed(() =>
  kelompok.value ? "Tugas Rancangan Kelompok" : `Student e-Worksheet Pertemuan ${pertemuan.value}`,
);
const tanggal = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

const judulBerkas = computed(() =>
  namaBerkas([
    `KB${kegiatan.value?.kb ?? ""}`,
    kelompok.value ? "Kelompok" : `P${pertemuan.value}`,
    kelompok.value ? `Kelompok ${identitas.kelompok}` : identitas.nama,
    identitas.kelas,
  ]),
);
const judulAsli = document.title;
watch(judulBerkas, (t) => (document.title = t), { immediate: true });
onUnmounted(() => (document.title = judulAsli));

// Jumlah jawaban yang masih kosong, dihitung dari lembar yang sudah tergambar.
const lembar = ref<HTMLElement | null>(null);
const jumlahKosong = ref(0);
onMounted(async () => {
  await nextTick();
  jumlahKosong.value = [...(lembar.value?.querySelectorAll(".ws-cetak") ?? [])].filter((e) => e.querySelector(".ws-kosong")).length;
});

function cetak() {
  document.title = judulBerkas.value;
  window.print();
}

function kembali() {
  if (window.history.length > 1) router.back();
  else router.push({ name: "materi-kb", params: { kb: String(kegiatan.value?.kb ?? 1) } });
}
</script>

<template>
  <div class="flex w-full flex-col gap-6 px-5 py-5 pb-24 sm:px-8 lg:px-12">
    <!-- Bagian layar: tidak ikut tercetak -->
    <div class="tanpa-cetak flex flex-col gap-5">
      <button type="button" class="tombol-ikon size-11" aria-label="Kembali" title="Kembali" @click="kembali">
        <PhArrowLeft :size="22" weight="bold" />
      </button>

      <p v-if="!valid" class="rounded-xl bg-surface p-4 text-ink-800">Halaman cetak ini tidak ditemukan.</p>

      <template v-else>
        <div class="flex flex-col gap-4 rounded-xl bg-surface p-5">
          <div>
            <p class="text-sm font-semibold text-accent">KB {{ kegiatan!.kb }} · {{ kegiatan!.judul }}</p>
            <h1 class="font-judul text-xl font-bold text-ink-900">Cetak {{ jenisLembar }}</h1>
            <p class="mt-1 text-sm text-ink-600">
              <template v-if="kelompok">
                Satu PDF untuk satu kelompok. Cetak dari perangkat yang dipakai kelompokmu mengisi tugas rancangan.
              </template>
              <template v-else>Periksa jawabanmu pada lembar di bawah, lalu simpan sebagai PDF dan kumpulkan ke guru.</template>
            </p>
          </div>

          <div class="grid gap-3 sm:grid-cols-3">
            <label v-if="!kelompok" class="flex flex-col gap-1 text-sm text-ink-700 sm:col-span-3">
              Nama lengkap
              <input v-model="identitas.nama" autocomplete="name" class="kolom-isian" />
            </label>
            <label class="flex flex-col gap-1 text-sm text-ink-700">
              Kelas
              <input v-model="identitas.kelas" placeholder="mis. XI F-3" class="kolom-isian" />
            </label>
            <label class="flex flex-col gap-1 text-sm text-ink-700">
              Nomor/nama kelompok
              <input v-model="identitas.kelompok" placeholder="mis. 2" class="kolom-isian" />
            </label>
            <label v-if="kelompok" class="flex flex-col gap-1 text-sm text-ink-700 sm:col-span-3">
              Nama anggota kelompok (satu nama per baris)
              <textarea v-model="identitas.anggota" rows="4" class="kolom-isian"></textarea>
            </label>
          </div>

          <p v-if="jumlahKosong" class="flex items-start gap-2 rounded-lg bg-brand-light p-3 text-sm text-ink-800">
            <PhWarningCircle :size="20" weight="bold" class="shrink-0 text-accent-2" />
            Ada {{ jumlahKosong }} worksheet yang belum lengkap (bertanda merah "belum diisi"). Kamu tetap bisa mencetak,
            tetapi lengkapi dulu jika masih ada waktu.
          </p>

          <div class="flex flex-col gap-2">
            <button
              type="button"
              class="tombol-retro inline-flex items-center justify-center gap-2 self-start rounded-lg bg-pastel-mint px-5 py-3 font-semibold disabled:opacity-50"
              :disabled="!identitasLengkap"
              @click="cetak"
            >
              <PhFilePdf :size="20" weight="bold" /> Simpan sebagai PDF
            </button>
            <p v-if="!identitasLengkap" class="text-xs text-ink-500">Lengkapi identitas di atas terlebih dahulu.</p>
            <details class="text-sm text-ink-600">
              <summary class="cursor-pointer font-semibold text-ink-800">Cara menyimpan PDF</summary>
              <ul class="mt-2 list-disc pl-5">
                <li>Pada jendela cetak, pilih tujuan <b>Simpan sebagai PDF</b> (Save as PDF), lalu tekan Simpan atau Unduh.</li>
                <li>Nama berkas otomatis: <b>{{ judulBerkas }}.pdf</b>. Jangan diganti.</li>
                <li>Di iPhone/iPad: pada jendela cetak, ketuk ikon bagikan lalu pilih <b>Simpan ke File</b>.</li>
              </ul>
            </details>
          </div>
        </div>
      </template>
    </div>

    <!-- Lembar yang tercetak -->
    <article v-if="valid" ref="lembar" class="lembar-cetak">
      <header class="lembar-kepala">
        <p class="lembar-emodul">E-Modul Termodinamika STEM-CTL · Fisika Kelas XI</p>
        <h2>KB {{ kegiatan!.kb }}: {{ kegiatan!.judul }}</h2>
        <p class="lembar-jenis">{{ jenisLembar }}</p>
        <table class="lembar-identitas">
          <tbody>
            <tr v-if="!kelompok"><th>Nama</th><td>{{ identitas.nama }}</td></tr>
            <tr><th>Kelas</th><td>{{ identitas.kelas }}</td></tr>
            <tr><th>Kelompok</th><td>{{ identitas.kelompok }}</td></tr>
            <tr v-if="kelompok"><th>Anggota</th><td class="ws-pre">{{ identitas.anggota }}</td></tr>
            <tr><th>Dicetak</th><td>{{ tanggal }}</td></tr>
          </tbody>
        </table>
      </header>

      <p v-if="!isi.length" class="ws-kosong">Tidak ada lembar kerja pada bagian ini.</p>
      <section v-for="b in isi" :key="b.tahap" class="lembar-tahap">
        <h3>Tahap {{ b.label }}</h3>
        <CetakBlok
          v-for="(it, i) in b.item"
          :key="`${b.tahap}-${i}`"
          :blok="it.blok"
          :kegiatan-id="kegiatan!.id"
          :nomor="it.nomor"
          :pita="it.pita"
        />
      </section>
    </article>
  </div>
</template>
