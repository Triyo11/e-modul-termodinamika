<script setup lang="ts">
import IlustrasiTermo from "@/components/IlustrasiTermo.vue";

// Judul e-modul (tanpa kotak pembungkus; langsung di atas latar bertitik).
// 24 Des 2026: label, sorotan judul, dan chip dijadikan teks biasa (tanpa kotak, garis tepi, dan bayangan)
// agar tidak tampak seperti tombol; bentuk kotak timbul hanya untuk tombol menu.
// ringkas = versi kecil tanpa ilustrasi untuk halaman selain Beranda.
// Slot bawaan tampil di dalam kartu, di bawah judul dan ilustrasi (dipakai untuk menu Beranda).
withDefaults(defineProps<{ ringkas?: boolean }>(), { ringkas: false });
</script>

<template>
  <header
    class="judul-kartu relative"
    :class="{ ringkas }"
  >
    <div class="tata-atas relative">
      <h1 class="flex flex-col items-start gap-2 sm:gap-3">
        <!-- Logo UNY di samping label e-modul. -->
        <span class="flex items-center gap-3">
          <img
            src="/media/logo-uny.png"
            alt="Logo Universitas Negeri Yogyakarta"
            width="192"
            height="196"
            class="h-auto shrink-0"
            :class="ringkas ? 'w-12' : 'w-14 sm:w-24'"
          />
          <span
            class="font-bold uppercase tracking-[0.2em] text-pastel-pink"
            :class="ringkas ? 'text-[11px]' : 'text-xs sm:text-sm'"
          >E-modul Interaktif</span>
        </span>

        <span class="flex flex-col leading-[0.95]">
          <span class="ukuran-judul font-judul font-extrabold tracking-tight text-ink-900">Fisika</span>
          <span class="ukuran-judul font-judul font-extrabold tracking-tight text-pastel-lavender">Termodinamika</span>
        </span>

        <!-- Keterangan kelas dan model berupa teks biasa (bukan chip) agar tidak mirip tombol menu. -->
        <span
          class="mt-1 flex flex-wrap items-center gap-x-2 font-semibold text-ink-600"
          :class="ringkas ? 'text-xs' : 'text-sm sm:text-base'"
        >
          <span>Kelas XI</span>
          <span aria-hidden="true" class="text-pastel-mint">•</span>
          <span>Model STEM-CTL</span>
        </span>
      </h1>

      <IlustrasiTermo v-if="!ringkas" class="ilustrasi" />
    </div>

    <div v-if="$slots.default" class="relative mt-7">
      <slot />
    </div>
  </header>
</template>

<style scoped>
/* Ukuran judul mengikuti lebar kartu (container query), bukan lebar layar,
   agar kata "Termodinamika" (lebar kira-kira 8,4 em) selalu muat. */
.judul-kartu {
  container-type: inline-size;
}
.ukuran-judul {
  font-size: min(calc((100cqi - 26px) / 8.6), 2.6rem);
}
.ringkas .ukuran-judul {
  font-size: min(calc((100cqi - 26px) / 8.6), 2.1rem);
}

/* HP: judul di atas, ilustrasi selebar kartu di bawahnya. */
.tata-atas {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.ilustrasi {
  width: 100%;
  max-width: 26rem;
  height: auto;
  align-self: center;
}

/* Kartu lebar: judul di kiri, ilustrasi di kanan. */
@container (min-width: 600px) {
  .tata-atas {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
  .judul-kartu:not(.ringkas) .ukuran-judul {
    font-size: min(calc((50cqi - 30px) / 8.6), 3.5rem);
  }
  .ilustrasi {
    width: 46%;
    max-width: none;
  }
}

</style>
