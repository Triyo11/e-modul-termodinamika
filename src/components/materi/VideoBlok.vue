<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { PhCornersIn, PhCornersOut, PhPlay } from "@phosphor-icons/vue";
import MediaKosong from "./MediaKosong.vue";
import type { BlokVideo } from "@/types/kegiatan";

const props = defineProps<{ blok: BlokVideo }>();
const rasioStyle = { aspectRatio: (props.blok.rasio ?? "16/9").replace("/", " / ") };
const adaSubtitle = computed(() => (props.blok.subtitle?.length ?? 0) > 0);
const adaPotongan = computed(() => props.blok.mulai != null || props.blok.selesai != null);
/** API pemutar dipakai untuk subtitle dan untuk menjaga video tetap di dalam potongan. */
const pakaiApi = computed(() => !!props.blok.youtube && (adaSubtitle.value || adaPotongan.value));

// ---- Sampul (fasad) ----
// Sebelum diputar, e-modul menampilkan sampul sendiri (gambar sampul video + tombol putar), bukan
// pratinjau YouTube yang memuat judul kanal, ikon salin tautan, dan tombol "Tonton di YouTube".
// Pemutar YouTube baru dimuat setelah tombol putar ditekan, lalu langsung berjalan.
const diputar = ref(false);
const sampulGagal = ref(false);
const gambarSampul = computed(
  () => props.blok.poster ?? (props.blok.youtube ? `https://i.ytimg.com/vi/${encodeURIComponent(props.blok.youtube)}/hqdefault.jpg` : null),
);
function formatDetik(d: number) {
  return `${Math.floor(d / 60)}:${String(Math.floor(d % 60)).padStart(2, "0")}`;
}
const keteranganPotongan = computed(() => {
  const { mulai, selesai } = props.blok;
  if (mulai == null && selesai == null) return "";
  return `${formatDetik(mulai ?? 0)}–${selesai != null ? formatDetik(selesai) : "selesai"}`;
});
async function putar() {
  diputar.value = true;
  await nextTick();
  void siapkanPemutar();
}

// Sematan YouTube mode privasi (youtube-nocookie). Video tidak diunduh; potongan diatur dengan start/end.
const urlYoutube = computed(() => {
  if (!props.blok.youtube) return null;
  const q = new URLSearchParams({ rel: "0", modestbranding: "1", hl: "id", playsinline: "1", autoplay: "1" });
  if (props.blok.mulai) q.set("start", String(props.blok.mulai));
  if (props.blok.selesai) q.set("end", String(props.blok.selesai));
  if (pakaiApi.value) {
    q.set("enablejsapi", "1");
    q.set("origin", window.location.origin);
  }
  // Subtitle YouTube dimatikan karena e-modul menampilkan subtitle bahasa Indonesia sendiri.
  if (adaSubtitle.value) q.set("cc_load_policy", "0");
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(props.blok.youtube)}?${q}`;
});

// ---- Subtitle: waktu putar dibaca lewat YouTube IFrame API ----
type PemutarYT = {
  getCurrentTime(): number;
  getPlayerState(): number;
  seekTo(detik: number, izinkanCari: boolean): void;
  pauseVideo(): void;
  destroy(): void;
};
type YTGlobal = { Player: new (el: HTMLIFrameElement, opsi: object) => PemutarYT };
const bingkai = ref<HTMLIFrameElement | null>(null);
const waktu = ref(-1);
let pemutar: PemutarYT | null = null;
let pengukur: number | undefined;

function muatApiYoutube(): Promise<YTGlobal> {
  const w = window as unknown as { YT?: YTGlobal & { loaded?: number }; onYouTubeIframeAPIReady?: () => void };
  if (w.YT?.Player) return Promise.resolve(w.YT);
  return new Promise((selesai) => {
    const sebelumnya = w.onYouTubeIframeAPIReady;
    w.onYouTubeIframeAPIReady = () => {
      sebelumnya?.();
      selesai(w.YT as YTGlobal);
    };
    if (!document.querySelector('script[data-yt-api]')) {
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.dataset.ytApi = "1";
      document.head.appendChild(s);
    }
  });
}

async function siapkanPemutar() {
  if (!pakaiApi.value || !bingkai.value || pemutar) return;
  const awal = props.blok.mulai ?? 0;
  const akhir = props.blok.selesai;
  // Kembali ke awal potongan dan berhenti, supaya tombol putar/ulang memutar potongan lagi, bukan dari detik 0.
  const kembaliKeAwal = () => {
    pemutar?.seekTo(awal, true);
    pemutar?.pauseVideo();
  };
  try {
    const YT = await muatApiYoutube();
    if (!bingkai.value) return;
    pemutar = new YT.Player(bingkai.value, {
      events: {
        onStateChange: (e: { data: number }) => {
          if (e.data === 0) kembaliKeAwal(); // 0 = selesai diputar
        },
      },
    });
    pengukur = window.setInterval(() => {
      try {
        const t = pemutar?.getCurrentTime?.() ?? -1;
        waktu.value = t;
        const diputar = pemutar?.getPlayerState?.() === 1;
        if (!diputar || t < 0) return;
        if (t < awal - 0.5) pemutar?.seekTo(awal, true);
        else if (akhir != null && t >= akhir) kembaliKeAwal();
      } catch {
        /* pemutar belum siap */
      }
    }, 200);
  } catch {
    /* API YouTube tidak dapat dimuat: video tetap dapat diputar tanpa subtitle */
  }
}

onBeforeUnmount(() => {
  window.clearInterval(pengukur);
  try {
    pemutar?.destroy();
  } catch {
    /* abaikan */
  }
});

// ---- Layar penuh: yang dibuat layar penuh adalah bingkai (video + subtitle), bukan iframe YouTube ----
const wadah = ref<HTMLDivElement | null>(null);
const layarPenuh = ref(false);
type ElemenLayarPenuh = HTMLElement & { webkitRequestFullscreen?: () => void };
type DokumenLayarPenuh = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
const bisaLayarPenuh =
  typeof document !== "undefined" &&
  !!(document.fullscreenEnabled || (document as unknown as { webkitFullscreenEnabled?: boolean }).webkitFullscreenEnabled);
function perbaruiLayarPenuh() {
  const d = document as DokumenLayarPenuh;
  layarPenuh.value = (d.fullscreenElement ?? d.webkitFullscreenElement) === wadah.value;
}
async function aturLayarPenuh() {
  const d = document as DokumenLayarPenuh;
  try {
    if (layarPenuh.value) {
      if (d.exitFullscreen) await d.exitFullscreen();
      else d.webkitExitFullscreen?.();
    } else {
      const el = wadah.value as ElemenLayarPenuh | null;
      if (el?.requestFullscreen) await el.requestFullscreen();
      else el?.webkitRequestFullscreen?.();
    }
  } catch {
    /* peramban menolak layar penuh */
  }
}
onMounted(() => {
  document.addEventListener("fullscreenchange", perbaruiLayarPenuh);
  document.addEventListener("webkitfullscreenchange", perbaruiLayarPenuh);
});
onBeforeUnmount(() => {
  document.removeEventListener("fullscreenchange", perbaruiLayarPenuh);
  document.removeEventListener("webkitfullscreenchange", perbaruiLayarPenuh);
});

// ---- Mode penyelaras (?selaras=1): guru/peneliti menandai awal tiap baris sambil mendengarkan ----
const modeSelaras = new URLSearchParams(window.location.search).has("selaras");
const tanda = ref<number[]>([]);
function tandaiBaris() {
  if (!props.blok.subtitle || tanda.value.length >= props.blok.subtitle.length) return;
  tanda.value = [...tanda.value, Math.round(waktu.value * 10) / 10];
}
function ulangTanda() {
  tanda.value = [];
}
const hasilSelaras = computed(() => {
  const sub = props.blok.subtitle ?? [];
  const akhir = props.blok.selesai ?? (tanda.value.at(-1) ?? 0) + 4;
  return JSON.stringify(
    sub.slice(0, tanda.value.length).map((s, i) => ({
      mulai: tanda.value[i],
      selesai: tanda.value[i + 1] ?? akhir,
      teks: s.teks,
    })),
    null,
    1,
  );
});
const tersalin = ref(false);
async function salinHasil() {
  try {
    await navigator.clipboard.writeText(hasilSelaras.value);
    tersalin.value = true;
    window.setTimeout(() => (tersalin.value = false), 2000);
  } catch {
    /* salin manual dari kotak teks */
  }
}

const subtitleSekarang = computed(() => {
  const t = waktu.value;
  if (t < 0) return "";
  return props.blok.subtitle?.find((s) => t >= s.mulai && t < s.selesai)?.teks ?? "";
});
</script>

<template>
  <figure class="flex flex-col gap-2">
    <div ref="wadah" class="bingkai-media wadah-video relative w-full overflow-hidden rounded-xl" :style="rasioStyle">
      <button
        v-if="urlYoutube && !diputar"
        type="button"
        class="sampul-video group absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-3"
        :aria-label="`Putar video: ${blok.alt}`"
        @click="putar"
      >
        <img
          v-if="gambarSampul && !sampulGagal"
          :src="gambarSampul"
          alt=""
          loading="lazy"
          class="absolute inset-0 h-full w-full object-cover"
          referrerpolicy="no-referrer"
          @error="sampulGagal = true"
        />
        <span class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/10" aria-hidden="true"></span>
        <span
          class="tombol-retro tombol-retro-bulat relative flex size-16 items-center justify-center bg-pastel-pink text-teks-gelap sm:size-20"
          aria-hidden="true"
        >
          <PhPlay :size="30" weight="fill" class="translate-x-0.5" />
        </span>
        <span
          v-if="keteranganPotongan"
          class="relative rounded-full bg-black/70 px-3 py-0.5 text-sm font-semibold text-ink-900"
          aria-hidden="true"
        >
          Putar bagian {{ keteranganPotongan }}
        </span>
      </button>
      <iframe
        v-else-if="urlYoutube"
        ref="bingkai"
        :src="urlYoutube"
        :title="blok.alt"
        class="h-full w-full"
        :allow="'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture' + (adaSubtitle ? '' : '; fullscreen')"
        referrerpolicy="strict-origin-when-cross-origin"
        :allowfullscreen="!adaSubtitle"
      ></iframe>
      <video
        v-else-if="blok.src"
        :src="blok.src"
        :poster="blok.poster ?? undefined"
        :aria-label="blok.alt"
        controls
        playsinline
        preload="metadata"
        class="h-full w-full object-cover"
      ></video>
      <MediaKosong v-else jenis="video" :alt="blok.alt" />
      <p
        v-if="adaSubtitle && subtitleSekarang"
        class="subtitle-video pointer-events-none absolute inset-x-0 bottom-1 mx-auto w-fit max-w-[92%] rounded-md px-3 py-0.5 text-center text-sm leading-snug sm:bottom-2 sm:text-base"
        aria-live="polite"
      >
        {{ subtitleSekarang }}
      </p>
      <button
        v-if="layarPenuh"
        type="button"
        class="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg tombol-retro tombol-retro-kecil tombol-retro-netral px-3 py-1.5 text-sm font-semibold"
        @click="aturLayarPenuh"
      >
        <PhCornersIn :size="18" weight="bold" aria-hidden="true" /> Keluar layar penuh
      </button>
    </div>
    <div v-if="urlYoutube && adaSubtitle && bisaLayarPenuh" class="flex justify-end">
      <button type="button" class="tombol-retro tombol-retro-kecil tombol-retro-netral inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-sm font-semibold" @click="aturLayarPenuh">
        <PhCornersOut :size="18" weight="bold" aria-hidden="true" /> Layar penuh dengan subtitle
      </button>
    </div>
    <div v-if="modeSelaras && adaSubtitle" class="flex flex-col gap-2 rounded-xl border-2 border-dashed border-ink-300 p-3 text-sm">
      <p class="font-semibold text-ink-900">
        Mode penyelaras subtitle · waktu putar {{ waktu >= 0 ? waktu.toFixed(1) : "-" }} detik
      </p>
      <p class="text-ink-600">
        Putar video dari awal potongan. Tekan tombol tepat saat setiap baris mulai diucapkan.
      </p>
      <ol class="list-decimal pl-5 text-ink-800">
        <li v-for="(s, i) in blok.subtitle" :key="i" :class="i === tanda.length ? 'font-bold text-peran-istilah' : ''">
          <span v-if="tanda[i] !== undefined" class="text-ink-500">[{{ tanda[i].toFixed(1) }}] </span>{{ s.teks }}
        </li>
      </ol>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="tombol-retro tombol-retro-kecil tombol-retro-netral rounded-lg px-3 py-1" :disabled="tanda.length >= (blok.subtitle?.length ?? 0)" @click="tandaiBaris">
          Tandai baris {{ Math.min(tanda.length + 1, blok.subtitle?.length ?? 0) }} mulai sekarang
        </button>
        <button type="button" class="tombol-retro tombol-retro-kecil tombol-retro-netral rounded-lg px-3 py-1" @click="ulangTanda">Ulang</button>
        <button v-if="tanda.length" type="button" class="tombol-retro tombol-retro-kecil tombol-retro-netral rounded-lg px-3 py-1" @click="salinHasil">
          {{ tersalin ? "Tersalin" : "Salin hasil" }}
        </button>
      </div>
      <textarea v-if="tanda.length" readonly class="h-40 w-full rounded-md bg-ink-100 p-2 font-mono text-xs text-ink-800" :value="hasilSelaras"></textarea>
    </div>
    <figcaption v-if="blok.caption" class="keterangan-media text-sm text-ink-600">
      {{ blok.caption }}
      <span v-if="blok.sumber" class="text-ink-500">· {{ blok.sumber }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.sampul-video {
  background: #111;
}
.sampul-video:hover .tombol-retro,
.sampul-video:focus-visible .tombol-retro {
  transform: translate(-1px, -1px) scale(1.06);
}
.sampul-video:focus-visible {
  outline: 3px solid var(--color-pastel-biru);
  outline-offset: -3px;
}
.subtitle-video {
  background: rgba(0, 0, 0, 0.78);
  color: #fff8ec;
}
/* Saat layar penuh, bingkai mengisi layar dan subtitle diperbesar. */
.wadah-video:fullscreen {
  width: 100vw;
  height: 100vh;
  aspect-ratio: auto !important;
  border-radius: 0;
  background: #000;
}
.wadah-video:fullscreen .subtitle-video {
  bottom: 1.25rem;
  font-size: clamp(1.1rem, 2.4vw, 1.8rem);
  padding: 0.25rem 0.9rem;
}

</style>
