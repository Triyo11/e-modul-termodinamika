<script setup lang="ts">
import JudulEmodul from "@/components/JudulEmodul.vue";
import { PhRocketLaunch, PhQuestion, PhInfo, PhListChecks } from "@phosphor-icons/vue";

// Empat menu utama di bawah judul e-modul: "Mulai belajar!" lingkaran besar di tengah atas, lalu "Petunjuk",
// "Tentang", dan "Kuis" berupa kotak kecil sejajar di bawahnya (keputusan pengguna 15 Des 2026).
// Posisi dalam persen terhadap wadah berukuran tetap (rasio 100 : 85), jadi susunannya sama di HP dan laptop.
const menuUtama = [
  {
    judul: "Mulai belajar!",
    tujuan: "materi",
    ikon: PhRocketLaunch,
    warna: "warna-biru",
    bentuk: "menu-lingkaran",
  },
  {
    judul: "Petunjuk",
    tujuan: "petunjuk-penggunaan",
    ikon: PhQuestion,
    warna: "warna-kuning",
    bentuk: "menu-kotak menu-help",
  },
  {
    judul: "Tentang",
    tujuan: "profil",
    ikon: PhInfo,
    warna: "warna-mint",
    bentuk: "menu-kotak menu-about",
  },
  {
    judul: "Kuis",
    tujuan: "kuis",
    ikon: PhListChecks,
    warna: "warna-pink",
    bentuk: "menu-kotak menu-kuis",
  },
];
</script>

<template>
  <div class="flex-1 text-ink-900">
    <main class="px-5 pt-5 pb-4 sm:px-8 sm:py-8 lg:px-12">
      <!-- Kotak judul berisi ilustrasi dan empat menu utama -->
      <JudulEmodul>
        <nav aria-label="Menu utama" class="susunan-menu mx-auto">
          <RouterLink
            v-for="m in menuUtama"
            :key="m.tujuan"
            :to="{ name: m.tujuan }"
            class="tombol-arkade absolute"
            :class="[m.warna, m.bentuk]"
          >
            <span class="muka-tombol flex flex-col items-center justify-center text-center">
              <component :is="m.ikon" size="1.6em" weight="bold" aria-hidden="true" />
              <span class="font-judul font-extrabold leading-tight tracking-tight">{{ m.judul }}</span>
            </span>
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
  margin-bottom: 0.5rem; /* ruang untuk bayangan tombol */
  aspect-ratio: 100 / 85;
  container-type: inline-size;
}
/* Di layar lebar, menu diperkecil bila tinggi layar pendek, supaya beranda muat tanpa digulir. */
@media (min-width: 1024px) {
  .susunan-menu {
    width: min(100%, 30rem, max(18rem, calc((100dvh - var(--tinggi-kepala-beranda, 23rem)) * 100 / 85)));
  }
}

/* ---- Tombol game retro datar + neobrutalism ----
   Neobrutalism: garis tepi tebal, bayangan padat bergeser tanpa blur, warna datar.
   Retro: pita bayangan bulan sabit bertepi tegas di bawah muka tombol dan kilap putih datar.
   Saat ditekan, tombol bergeser menutup bayangannya dan pita pindah ke atas. */
.warna-pink { --muka: #f9a8d4; --gelap: #e47db3; }
.warna-biru { --muka: #93c5fd; --gelap: #5ea0e9; }
.warna-kuning { --muka: #fde68a; --gelap: #e9c25a; }
.warna-mint { --muka: #86efac; --gelap: #52cf83; }

.tombol-arkade {
  --geser: 0.2em;
  display: block;
  color: #141414;
  background: var(--muka);
  border: 0.1em solid var(--color-brand-dark);
  box-shadow: var(--geser) var(--geser) 0 0 var(--color-brand-dark);
  transition: transform 0.08s, box-shadow 0.08s;
  -webkit-tap-highlight-color: transparent;
}
.muka-tombol {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  gap: 0.2em;
  box-shadow: inset 0 -0.16em 0 0 var(--gelap);
}
/* Kilap datar: satu kapsul dan satu titik putih */
.muka-tombol::before,
.muka-tombol::after {
  content: "";
  position: absolute;
  background: #fffdf6;
  pointer-events: none;
}
.muka-tombol::before {
  left: 16%;
  top: 13%;
  width: 22%;
  height: 9%;
  border-radius: 999px;
  transform: rotate(-35deg);
}
.muka-tombol::after {
  left: 12%;
  top: 27%;
  width: 6%;
  height: 6%;
  border-radius: 50%;
}
.muka-tombol > * {
  position: relative;
}
.tombol-arkade:hover {
  transform: translate(-0.05em, -0.05em);
  box-shadow: calc(var(--geser) + 0.05em) calc(var(--geser) + 0.05em) 0 0 var(--color-brand-dark);
}
.tombol-arkade:active,
.tombol-arkade.sedang-ditekan {
  transform: translate(var(--geser), var(--geser));
  box-shadow: 0 0 0 0 var(--color-brand-dark);
}
.tombol-arkade:active .muka-tombol,
.tombol-arkade.sedang-ditekan .muka-tombol {
  box-shadow: inset 0 0.16em 0 0 var(--gelap);
}
.tombol-arkade:active .muka-tombol::before,
.tombol-arkade:active .muka-tombol::after,
.tombol-arkade.sedang-ditekan .muka-tombol::before,
.tombol-arkade.sedang-ditekan .muka-tombol::after {
  opacity: 0;
}
/* Efek memantul: tombol naik-turun pelan bergantian. Memakai properti translate agar
   tidak bertabrakan dengan transform efek tekan/hover. */
.tombol-arkade {
  animation: memantul-menu 2.4s ease-in-out infinite;
}
.menu-help { animation-delay: -0.8s; }
.menu-about { animation-delay: -1.6s; }
.menu-kuis { animation-delay: -0.4s; }
.tombol-arkade:hover,
.tombol-arkade:active {
  animation-play-state: paused;
}
@keyframes memantul-menu {
  0%, 100% { translate: 0 0; }
  50% { translate: 0 -8px; }
}
@media (prefers-reduced-motion: reduce) {
  .tombol-arkade { animation: none; }
}
.tombol-arkade:focus-visible {
  outline: 3px solid var(--color-pastel-biru);
  outline-offset: 4px;
}

/* Lingkaran besar: tombol utama ala tombol arkade */
.menu-lingkaran {
  left: 25%;
  top: 0;
  width: 50%;
  aspect-ratio: 1;
  border-radius: 9999px;
  font-size: 5.5cqw;
}
.menu-lingkaran {
  --geser: 0.26em;
  border-width: clamp(2.5px, 0.11em, 4px);
}
.menu-lingkaran .muka-tombol {
  padding: 0 8%;
}
/* Kotak kecil: tombol ala tombol pilih (keycap) */
.menu-kotak {
  top: 68%;
  width: 24%;
  aspect-ratio: 1;
  border-radius: 22%;
  font-size: 4cqw;
}
.menu-kotak {
  --geser: 0.34em;
  border-width: clamp(2.5px, 0.17em, 4px);
}
.menu-kotak .muka-tombol {
  box-shadow: inset 0 -0.24em 0 0 var(--gelap);
}
.tombol-arkade.menu-kotak:active .muka-tombol,
.tombol-arkade.menu-kotak.sedang-ditekan .muka-tombol {
  box-shadow: inset 0 0.24em 0 0 var(--gelap);
}
.menu-kotak .muka-tombol::before {
  left: 13%;
  top: 11%;
  width: 30%;
  height: 9%;
  transform: none;
}
.menu-kotak .muka-tombol::after {
  left: 48%;
  top: 11%;
  width: 9%;
  height: 9%;
}
.menu-help { left: 7%; }
.menu-about { left: 38%; }
.menu-kuis { left: 69%; }
</style>
