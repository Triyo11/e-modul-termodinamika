<script setup lang="ts">
import { ref } from "vue";
import { RouterView, useRoute, useRouter } from "vue-router";
import { PhArrowLeft } from "@phosphor-icons/vue";
import { sisaJedaTekan } from "@/lib/efekTekan";
import LoadingScreen from '@/components/LoadingScreen.vue';

const router = useRouter();
const route = useRoute();

// Layar muat tampil saat pertama kali dibuka dan saat pindah halaman.
// Penundaan 150 ms mencegah kedip bila halaman sudah ada di cache.
const memuat = ref(true);
let timer: ReturnType<typeof setTimeout> | undefined;

router.beforeEach(() => {
  clearTimeout(timer);
  // Sisa jeda efek tekan tombol (lib/efekTekan.ts) ditambahkan agar layar muat tidak muncul karena jeda itu.
  timer = setTimeout(() => (memuat.value = true), 150 + sisaJedaTekan());
});

const selesai = () => {
  clearTimeout(timer);
  memuat.value = false;
};
router.afterEach(selesai);
router.onError(selesai);
router.isReady().then(selesai, selesai);
</script>

<template>
  <main class="mx-auto flex min-h-dvh w-full flex-col lg:w-2/3">
    <Transition
      leave-active-class="transition-opacity duration-200"
      leave-to-class="opacity-0"
    >
      <LoadingScreen v-if="memuat" />
    </Transition>
    <!-- Navbar bawah dihapus; halaman selain Beranda mendapat tombol kembali ke Beranda di atas. -->
    <div v-if="route.name && route.name !== 'home' && !route.meta.tombolBerandaSendiri" class="px-5 pt-5 sm:px-8 lg:px-12">
      <!-- Sama dengan tombol kembali di Daftar Materi dan halaman tahap. -->
      <button
        type="button"
        class="tombol-ikon size-11"
        aria-label="Kembali ke Beranda"
        title="Kembali ke Beranda"
        @click="router.push({ name: 'home' })"
      >
        <PhArrowLeft :size="22" weight="bold" />
      </button>
    </div>
    <RouterView />
  </main>
</template>
