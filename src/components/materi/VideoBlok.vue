<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import MediaKosong from "./MediaKosong.vue";
import type { BlokVideo } from "@/types/kegiatan";

const props = defineProps<{ blok: BlokVideo }>();
const rasioStyle = { aspectRatio: (props.blok.rasio ?? "16/9").replace("/", " / ") };
const adaSubtitle = computed(() => (props.blok.subtitle?.length ?? 0) > 0);

// Sematan YouTube mode privasi (youtube-nocookie). Video tidak diunduh; potongan diatur dengan start/end.
const urlYoutube = computed(() => {
  if (!props.blok.youtube) return null;
  const q = new URLSearchParams({ rel: "0", modestbranding: "1", hl: "id", playsinline: "1" });
  if (props.blok.mulai) q.set("start", String(props.blok.mulai));
  if (props.blok.selesai) q.set("end", String(props.blok.selesai));
  if (adaSubtitle.value) {
    // Subtitle YouTube dimatikan karena e-modul menampilkan subtitle bahasa Indonesia sendiri.
    q.set("enablejsapi", "1");
    q.set("origin", window.location.origin);
    q.set("cc_load_policy", "0");
  }
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(props.blok.youtube)}?${q}`;
});

// ---- Subtitle: waktu putar dibaca lewat YouTube IFrame API ----
type PemutarYT = { getCurrentTime(): number; destroy(): void };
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

onMounted(async () => {
  if (!adaSubtitle.value || !bingkai.value) return;
  try {
    const YT = await muatApiYoutube();
    if (!bingkai.value) return;
    pemutar = new YT.Player(bingkai.value, {});
    pengukur = window.setInterval(() => {
      try {
        waktu.value = pemutar?.getCurrentTime?.() ?? -1;
      } catch {
        /* pemutar belum siap */
      }
    }, 200);
  } catch {
    /* API YouTube tidak dapat dimuat: video tetap dapat diputar tanpa subtitle */
  }
});

onBeforeUnmount(() => {
  window.clearInterval(pengukur);
  try {
    pemutar?.destroy();
  } catch {
    /* abaikan */
  }
});

const subtitleSekarang = computed(() => {
  const t = waktu.value;
  if (t < 0) return "";
  return props.blok.subtitle?.find((s) => t >= s.mulai && t < s.selesai)?.teks ?? "";
});
</script>

<template>
  <figure class="flex flex-col gap-2">
    <div class="bingkai-media relative w-full overflow-hidden rounded-xl" :style="rasioStyle">
      <iframe
        v-if="urlYoutube"
        ref="bingkai"
        :src="urlYoutube"
        :title="blok.alt"
        class="h-full w-full"
        :loading="adaSubtitle ? undefined : 'lazy'"
        :allow="'accelerometer; encrypted-media; gyroscope; picture-in-picture' + (adaSubtitle ? '' : '; fullscreen')"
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
        class="subtitle-video pointer-events-none absolute inset-x-0 bottom-12 mx-auto w-fit max-w-[90%] rounded-md px-3 py-1 text-center text-sm leading-snug sm:text-base"
        aria-live="polite"
      >
        {{ subtitleSekarang }}
      </p>
    </div>
    <figcaption v-if="blok.caption" class="keterangan-media text-sm text-ink-600">
      {{ blok.caption }}
      <span v-if="blok.sumber" class="text-ink-500">· {{ blok.sumber }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.subtitle-video {
  background: rgba(0, 0, 0, 0.78);
  color: #fff8ec;
}
</style>
