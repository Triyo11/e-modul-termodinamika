<script setup lang="ts">
import JudulEmodul from "@/components/JudulEmodul.vue";
import { PhRocketLaunch, PhQuestion, PhInfo } from "@phosphor-icons/vue";

// Tiga menu utama di bawah judul e-modul: "Start learning!" lingkaran besar di kanan atas,
// "Help" dan "About" kotak kecil bertangga di kiri bawah (sketsa pengguna 8 Des 2026).
// Posisi dalam persen terhadap wadah berukuran tetap (rasio 620 : 600), jadi susunannya sama di HP dan laptop.
const menuUtama = [
  {
    judul: "Start learning!",
    tujuan: "materi",
    ikon: PhRocketLaunch,
    warna: "bg-pastel-pink",
    bentuk: "menu-lingkaran",
  },
  {
    judul: "Help",
    tujuan: "petunjuk-penggunaan",
    ikon: PhQuestion,
    warna: "bg-pastel-kuning",
    bentuk: "menu-kotak menu-help",
  },
  {
    judul: "About",
    tujuan: "profil",
    ikon: PhInfo,
    warna: "bg-pastel-mint",
    bentuk: "menu-kotak menu-about",
  },
];
</script>

<template>
  <div class="min-h-dvh text-ink-900">
    <main class="px-5 py-8 pb-16 sm:px-8 lg:px-12">
      <!-- Kotak judul berisi ilustrasi dan tiga menu utama -->
      <JudulEmodul>
        <nav aria-label="Menu utama" class="susunan-menu mx-auto">
          <RouterLink
            v-for="m in menuUtama"
            :key="m.tujuan"
            :to="{ name: m.tujuan }"
            class="menu-brutal absolute flex flex-col items-center justify-center text-center"
            :class="[m.warna, m.bentuk]"
          >
            <component :is="m.ikon" size="1.6em" weight="bold" aria-hidden="true" />
            <span class="font-judul font-extrabold leading-tight tracking-tight">{{ m.judul }}</span>
          </RouterLink>
        </nav>
      </JudulEmodul>
    </main>
  </div>
</template>

<style scoped>
/* Wadah berukuran tetap; ukuran huruf mengikuti lebar wadah (satuan cqw). */
.susunan-menu {
  position: relative;
  width: min(100%, 30rem);
  aspect-ratio: 620 / 600;
  container-type: inline-size;
}
.menu-lingkaran {
  left: 32%;
  top: 0;
  width: 59%;
  aspect-ratio: 1;
  border-radius: 9999px;
  gap: 0.25em;
  padding: 0 6%;
  font-size: 6.4cqw;
}
.menu-kotak {
  width: 24%;
  aspect-ratio: 1;
  border-radius: 0.9rem;
  gap: 0.2em;
  font-size: 4cqw;
}
.menu-help {
  left: 1%;
  top: 43%;
}
.menu-about {
  left: 26.5%;
  top: 70%;
}
</style>
