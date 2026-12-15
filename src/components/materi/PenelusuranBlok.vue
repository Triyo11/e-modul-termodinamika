<script setup lang="ts">
import { computed } from "vue";
import { PhArrowSquareOut, PhMagnifyingGlass, PhPlus, PhTrash } from "@phosphor-icons/vue";
import { useJawabanTersimpan } from "@/lib/jawabanTersimpan";
import { renderTeksCampuran } from "@/lib/mathText";
import type { BlokPenelusuran } from "@/types/kegiatan";

const props = defineProps<{ blok: BlokPenelusuran; kegiatanId: string }>();

type KunciTeks = "judul" | "url" | "pembuat" | "jenis" | "isi";
/** periksa: jawaban daftar periksa per aspek, mis. { penulis: "Ya" }. */
type Sumber = Record<KunciTeks, string> & { periksa: Record<string, string> };
const PILIHAN = ["Ya", "Tidak", "Tidak jelas"];
type Isian = {
  masalah: string;
  kataKunci: string;
  sumber: Sumber[];
};
const sumberKosong = (): Sumber => ({ judul: "", url: "", pembuat: "", jenis: "", isi: "", periksa: {} });

const isian = useJawabanTersimpan<Isian>(`${props.kegiatanId}:${props.blok.id}`, {
  masalah: "",
  kataKunci: "",
  sumber: [sumberKosong()],
});
// Jaga bentuk data lama atau rusak.
const d = computed<Isian>(() => {
  const v = (isian.value ?? {}) as Partial<Isian>;
  return {
    masalah: v.masalah ?? "",
    kataKunci: v.kataKunci ?? "",
    sumber: Array.isArray(v.sumber) && v.sumber.length ? v.sumber.map((x) => ({ ...sumberKosong(), ...x })) : [sumberKosong()],
  };
});
function ubah(perubahan: Partial<Isian>) {
  isian.value = { ...d.value, ...perubahan };
}
function periksaSumber(i: number, aspek: string, nilai: string) {
  const sumber = d.value.sumber.map((s) => ({ ...s }));
  sumber[i]!.periksa = { ...sumber[i]!.periksa, [aspek]: nilai };
  ubah({ sumber });
}
function ubahSumber(i: number, kunci: KunciTeks, nilai: string) {
  const sumber = d.value.sumber.map((s) => ({ ...s }));
  sumber[i]![kunci] = nilai;
  ubah({ sumber });
}
function tambahSumber() {
  ubah({ sumber: [...d.value.sumber.map((s) => ({ ...s })), sumberKosong()] });
}
function hapusSumber(i: number) {
  const sumber = d.value.sumber.filter((_, j) => j !== i);
  ubah({ sumber: sumber.length ? sumber : [sumberKosong()] });
}
const kueri = computed(() => d.value.kataKunci.trim());
const siapCari = computed(() => d.value.masalah.trim().length > 0 && d.value.kataKunci.trim().length > 0);

function cari() {
  if (!siapCari.value) return;
  const url = new URL("https://www.google.com/search");
  url.searchParams.set("q", kueri.value);
  url.searchParams.set("hl", "id");
  window.open(url.toString(), "_blank", "noopener");
}

function urlAman(u: string) {
  try {
    const x = new URL(u.trim());
    return x.protocol === "http:" || x.protocol === "https:" ? x.toString() : null;
  } catch {
    return null;
  }
}

const contohKunci = computed(() => props.blok.contohKataKunci ?? '"kaleng aerosol" komposisi');
/** Frasa di antara tanda kutip pada contoh, untuk penjelasan arti tanda kutip. */
const contohFrasa = computed(() => contohKunci.value.match(/"[^"]+"/)?.[0]);

const pengantarHtml = computed(() => renderTeksCampuran(props.blok.pengantar ?? ""));
const petunjukHtml = computed(() => renderTeksCampuran(props.blok.petunjuk ?? ""));
const id = (bagian: string) => `${props.blok.id}-${bagian}`;
</script>

<template>
  <div class="flex flex-col gap-4 rounded-xl border border-ink-200 p-4">
    <div v-if="blok.pengantar" class="flex flex-col gap-1">
      <p v-if="blok.pengantar" class="text-ink-800" v-html="pengantarHtml"></p>
    </div>

    <div class="flex flex-col gap-1.5">
      <label :for="id('masalah')" class="text-sm font-semibold text-ink-800">1. Apa yang ingin kamu ketahui?</label>
      <textarea
        :id="id('masalah')"
        :value="d.masalah"
        rows="2"
        placeholder="Tulis pertanyaan yang ingin kamu jawab dengan penelusuran ini..."
        class="w-full resize-y rounded-lg border border-ink-200 p-2.5 text-md text-ink-800 outline-none focus:border-accent"
        @input="ubah({ masalah: ($event.target as HTMLTextAreaElement).value })"
      ></textarea>
    </div>

    <div class="flex flex-col gap-1.5">
      <label :for="id('kunci')" class="text-sm font-semibold text-ink-800">2. Kata kunci</label>
      <input
        :id="id('kunci')"
        :value="d.kataKunci"
        type="text"
        :placeholder="`Misalnya: ${contohKunci}`"
        class="w-full rounded-lg border border-ink-200 p-2.5 text-md text-ink-800 outline-none focus:border-accent"
        @input="ubah({ kataKunci: ($event.target as HTMLInputElement).value })"
      />
      <p v-if="contohFrasa" class="text-xs text-ink-500">
        Tanda kutip membuat Google mencari frasa itu persis, misalnya {{ contohFrasa }}.
      </p>
    </div>


    <div class="-mt-2 flex flex-col gap-2">
      <div class="flex flex-wrap items-center gap-3">
        <button
          type="button"
          :disabled="!siapCari"
          class="inline-flex items-center gap-2 rounded-lg tombol-retro bg-pastel-biru px-4 py-2 text-sm font-semibold disabled:opacity-50"
          @click="cari"
        >
          <PhMagnifyingGlass :size="18" weight="bold" aria-hidden="true" /> Cari di Google
          <PhArrowSquareOut :size="14" weight="bold" aria-hidden="true" />
        </button>
        <span v-if="!siapCari" class="text-xs text-ink-500">Isi pertanyaan dan kata kunci untuk mulai mencari.</span>
        <span v-else class="text-xs text-ink-500">Hasil terbuka di tab baru. Kembali ke tab ini untuk mencatat sumbermu.</span>
      </div>
    </div>

    <div class="flex flex-col gap-2">
      <p class="text-sm font-semibold text-ink-800">
        3. Sumber yang kamu pilih
        <span class="font-normal text-ink-500">(minimal {{ blok.minSumber ?? 1 }})</span>
      </p>
      <div v-for="(s, i) in d.sumber" :key="i" class="flex flex-col gap-2 rounded-lg border border-ink-100 p-3">
        <div class="grid gap-2 sm:grid-cols-2">
          <label class="flex flex-col gap-1 text-xs text-ink-600">
            Judul dokumen atau halaman
            <input
              :value="s.judul"
              type="text"
              class="rounded-lg border border-ink-200 p-2 text-sm text-ink-800 outline-none focus:border-accent"
              @input="ubahSumber(i, 'judul', ($event.target as HTMLInputElement).value)"
            />
          </label>
          <label class="flex flex-col gap-1 text-xs text-ink-600">
            Pembuat atau penerbit
            <input
              :value="s.pembuat"
              type="text"
              class="rounded-lg border border-ink-200 p-2 text-sm text-ink-800 outline-none focus:border-accent"
              @input="ubahSumber(i, 'pembuat', ($event.target as HTMLInputElement).value)"
            />
          </label>
        </div>
        <label class="flex flex-col gap-1 text-xs text-ink-600">
          Alamat (URL)
          <input
            :value="s.url"
            type="url"
            inputmode="url"
            placeholder="https://..."
            class="rounded-lg border border-ink-200 p-2 text-sm text-ink-800 outline-none focus:border-accent"
            @input="ubahSumber(i, 'url', ($event.target as HTMLInputElement).value)"
          />
        </label>
        <a
          v-if="urlAman(s.url)"
          :href="urlAman(s.url)!"
          target="_blank"
          rel="noopener noreferrer"
          class="tautan-dalam self-start text-xs"
        >Buka sumber ini</a>
        <fieldset v-if="blok.daftarPeriksa?.length" class="flex flex-col gap-2 border-t border-ink-100 pt-2">
          <legend class="sr-only">Daftar periksa sumber {{ i + 1 }}</legend>
          <p class="text-xs font-semibold text-ink-800" aria-hidden="true">Periksa sumber ini</p>
          <div
            v-for="p in blok.daftarPeriksa"
            :key="p.id"
            class="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
          >
            <p :id="id(`${i}-${p.id}`)" class="text-sm text-ink-800">
              <span class="font-semibold">{{ p.aspek }}.</span> {{ p.pertanyaan }}
            </p>
            <div class="flex shrink-0 gap-2" role="group" :aria-labelledby="id(`${i}-${p.id}`)">
              <button
                v-for="opsi in PILIHAN"
                :key="opsi"
                type="button"
                :aria-pressed="s.periksa[p.id] === opsi"
                class="rounded-lg tombol-retro tombol-retro-kecil px-2.5 py-1 text-xs"
                :class="s.periksa[p.id] === opsi ? 'bg-accent-1 text-teks-gelap' : 'tombol-retro-netral'"
                @click="periksaSumber(i, p.id, opsi)"
              >
                {{ opsi }}
              </button>
            </div>
          </div>
        </fieldset>
        <label class="flex flex-col gap-1 text-xs text-ink-600">
          Jenis dokumen ini dan alasan kamu memilihnya
          <textarea
            :value="s.jenis"
            rows="2"
            placeholder="Misalnya: laporan resmi dari sebuah lembaga, karena..."
            class="resize-y rounded-lg border border-ink-200 p-2 text-sm text-ink-800 outline-none focus:border-accent"
            @input="ubahSumber(i, 'jenis', ($event.target as HTMLTextAreaElement).value)"
          ></textarea>
        </label>
        <label class="flex flex-col gap-1 text-xs text-ink-600">
          Bagian yang menjawab pertanyaanmu
          <textarea
            :value="s.isi"
            rows="2"
            class="resize-y rounded-lg border border-ink-200 p-2 text-sm text-ink-800 outline-none focus:border-accent"
            @input="ubahSumber(i, 'isi', ($event.target as HTMLTextAreaElement).value)"
          ></textarea>
        </label>
        <button
          v-if="d.sumber.length > 1"
          type="button"
          class="inline-flex items-center gap-1 self-end text-xs text-ink-500 hover:text-salah"
          @click="hapusSumber(i)"
        >
          <PhTrash :size="14" aria-hidden="true" /> Hapus sumber ini
        </button>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 self-start rounded-lg tombol-retro tombol-retro-kecil tombol-retro-netral px-3 py-1.5 text-sm"
        @click="tambahSumber"
      >
        <PhPlus :size="14" weight="bold" aria-hidden="true" /> Tambah sumber
      </button>
    </div>

    <details v-if="blok.petunjuk" class="text-sm text-ink-500">
      <summary class="cursor-pointer select-none">Petunjuk</summary>
      <p class="mt-1" v-html="petunjukHtml"></p>
    </details>
  </div>
</template>

