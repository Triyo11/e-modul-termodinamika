<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { PhMagnifyingGlassMinus, PhMagnifyingGlassPlus, PhX } from "@phosphor-icons/vue";

// Selain gambar (src), komponen ini dapat memperbesar isi slot, mis. SVG peta konsep.
const props = defineProps<{
  src?: string;
  alt: string;
  caption?: string;
  /** Lebar asli gambar dalam piksel, dipakai sebagai batas atas zoom 1x di layar lebar. */
  lebarAsli?: number;
}>();

const ZOOM_MIN = 1;
const ZOOM_MAX = 4;
const ZOOM_STEP = 0.5;

const terbuka = ref(false);
const zoom = ref(ZOOM_MIN);

const lebarGambar = computed(
  () => `calc(${zoom.value} * min(100%, ${props.lebarAsli ?? 900}px))`
);

function buka() {
  zoom.value = ZOOM_MIN;
  terbuka.value = true;
}

function tutup() {
  terbuka.value = false;
}

function ubahZoom(delta: number) {
  zoom.value = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom.value + delta));
}

function toggleZoom() {
  zoom.value = zoom.value > ZOOM_MIN ? ZOOM_MIN : 2.5;
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape") tutup();
}

watch(terbuka, (aktif) => {
  document.body.style.overflow = aktif ? "hidden" : "";
  if (aktif) window.addEventListener("keydown", onKeydown);
  else window.removeEventListener("keydown", onKeydown);
});

onBeforeUnmount(() => {
  document.body.style.overflow = "";
  window.removeEventListener("keydown", onKeydown);
});
</script>

<template>
  <figure class="flex flex-col gap-2">
    <button
      type="button"
      @click="buka"
      class="group relative block w-full cursor-zoom-in"
    >
      <div v-if="$slots.default" class="w-full transition-opacity group-hover:opacity-90">
        <slot />
      </div>
      <img
        v-else
        :src="src"
        :alt="alt"
        class="mx-auto block max-h-[60vh] w-auto max-w-full rounded-lg object-contain transition-opacity group-hover:opacity-90"
      />
      <!-- Untuk isi slot (mis. peta konsep), label diletakkan di bawah agar tidak menutupi isi. -->
      <span
        :class="
          $slots.default
            ? 'mt-2 ml-auto flex w-fit items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-ink-700'
            : 'absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-ink-50/85 px-3 py-1 text-xs font-semibold text-white'
        "
      >
        <PhMagnifyingGlassPlus :size="16" />
        Ketuk untuk memperbesar
      </span>
    </button>
    <figcaption v-if="caption" class="text-sm text-ink-600">
      {{ caption }}
    </figcaption>
  </figure>

  <Teleport to="body">
    <div
      v-if="terbuka"
      role="dialog"
      aria-modal="true"
      :aria-label="alt"
      class="fixed inset-0 z-50 flex flex-col bg-ink-50"
    >
      <div
        class="flex items-center justify-between gap-2 px-3 py-2 text-white pt-[max(0.5rem,env(safe-area-inset-top))]"
      >
        <p class="pl-2 text-xs text-ink-600">
          Cubit atau ketuk dua kali untuk memperbesar
        </p>
        <div class="flex items-center gap-1">
          <button
            type="button"
            aria-label="Perkecil"
            :disabled="zoom <= ZOOM_MIN"
            @click="ubahZoom(-ZOOM_STEP)"
            class="flex size-11 items-center justify-center rounded-lg hover:bg-white/15 disabled:opacity-40"
          >
            <PhMagnifyingGlassMinus :size="24" />
          </button>
          <button
            type="button"
            aria-label="Perbesar"
            :disabled="zoom >= ZOOM_MAX"
            @click="ubahZoom(ZOOM_STEP)"
            class="flex size-11 items-center justify-center rounded-lg hover:bg-white/15 disabled:opacity-40"
          >
            <PhMagnifyingGlassPlus :size="24" />
          </button>
          <button
            type="button"
            aria-label="Tutup"
            @click="tutup"
            class="flex size-11 items-center justify-center rounded-lg hover:bg-white/15"
          >
            <PhX :size="24" />
          </button>
        </div>
      </div>

      <div
        class="flex-1 overflow-auto p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        @click.self="tutup"
      >
        <div
          v-if="$slots.default"
          @dblclick="toggleZoom"
          :style="{ width: lebarGambar }"
          class="mx-auto max-w-none rounded-lg bg-surface p-2"
          :class="zoom > ZOOM_MIN ? 'cursor-zoom-out' : 'cursor-zoom-in'"
        >
          <slot />
        </div>
        <img
          v-else
          :src="src"
          :alt="alt"
          @dblclick="toggleZoom"
          :style="{ width: lebarGambar }"
          class="mx-auto block h-auto max-w-none rounded-lg bg-surface"
          :class="zoom > ZOOM_MIN ? 'cursor-zoom-out' : 'cursor-zoom-in'"
        />
      </div>
    </div>
  </Teleport>
</template>
