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
    warna: "warna-pink",
    bentuk: "menu-lingkaran",
  },
  {
    judul: "Help",
    tujuan: "petunjuk-penggunaan",
    ikon: PhQuestion,
    warna: "warna-kuning",
    bentuk: "menu-kotak menu-help",
  },
  {
    judul: "About",
    tujuan: "profil",
    ikon: PhInfo,
    warna: "warna-mint",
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
  aspect-ratio: 620 / 600;
  container-type: inline-size;
}

/* ---- Tombol bergaya tombol mesin game retro ----
   Lapisan: dudukan gelap (bezel) → badan tombol yang menonjol (bayangan tebal di bawah)
   → muka tombol cembung dengan kilap di kiri atas. Saat ditekan, tombol turun ke dudukannya. */
.warna-pink { --muka: #f9a8d4; --terang: #fdd5ea; --gelap: #d9679f; --dasar: #9c3f6f; }
.warna-kuning { --muka: #fde68a; --terang: #fff4c4; --gelap: #e0b53b; --dasar: #a37c14; }
.warna-mint { --muka: #86efac; --terang: #c8f9d8; --gelap: #3fbf74; --dasar: #227a47; }

.tombol-arkade {
  --tebal: 0.075em; /* tinggi tonjolan tombol */
  display: block;
  padding: 0.16em; /* dudukan */
  background: radial-gradient(circle at 50% 35%, #34343c, #16161a 70%);
  border: 0.05em solid #fff8ec;
  box-shadow: 0 0.06em 0 0 #fff8ec, 0 0.35em 0.5em rgb(0 0 0 / 0.55);
  color: #141414;
  -webkit-tap-highlight-color: transparent;
}
.muka-tombol {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  gap: 0.2em;
  border: 0.045em solid #141414;
  background: radial-gradient(circle at 32% 26%, var(--terang) 0%, var(--muka) 38%, var(--gelap) 100%);
  box-shadow:
    0 var(--tebal) 0 0 var(--dasar),
    0 var(--tebal) 0 0.045em #141414,
    inset 0 -0.06em 0.08em rgb(0 0 0 / 0.18);
  transform: translateY(calc(var(--tebal) * -1));
  transition: transform 0.07s, box-shadow 0.07s, filter 0.15s;
}
/* Kilap plastik */
.muka-tombol::before {
  content: "";
  position: absolute;
  left: 14%;
  top: 8%;
  width: 42%;
  height: 22%;
  border-radius: 50%;
  background: linear-gradient(rgb(255 255 255 / 0.75), rgb(255 255 255 / 0));
  transform: rotate(-18deg);
  pointer-events: none;
}
.muka-tombol > * {
  position: relative;
  text-shadow: 0 0.03em 0 rgb(255 255 255 / 0.55);
}
.tombol-arkade:hover .muka-tombol {
  filter: brightness(1.06);
  transform: translateY(calc(var(--tebal) * -1.25));
  box-shadow:
    0 calc(var(--tebal) * 1.25) 0 0 var(--dasar),
    0 calc(var(--tebal) * 1.25) 0 0.045em #141414,
    inset 0 -0.06em 0.08em rgb(0 0 0 / 0.18);
}
.tombol-arkade:active .muka-tombol,
.tombol-arkade.sedang-ditekan .muka-tombol {
  transform: translateY(0);
  box-shadow:
    0 0 0 0 var(--dasar),
    0 0 0 0.045em #141414,
    inset 0 0.06em 0.12em rgb(0 0 0 / 0.3);
}
.tombol-arkade:focus-visible {
  outline: 3px solid var(--color-pastel-biru);
  outline-offset: 4px;
}

/* Lingkaran besar: tombol utama ala tombol arkade */
.menu-lingkaran {
  left: 32%;
  top: 0;
  width: 59%;
  aspect-ratio: 1;
  border-radius: 9999px;
  font-size: 6.4cqw;
}
.menu-lingkaran {
  padding: 0.38em;
}
.menu-lingkaran .muka-tombol {
  padding: 0 8%;
  --tebal: 0.2em;
}
/* Kotak kecil: tombol ala tombol pilih (keycap) */
.menu-kotak {
  width: 24%;
  aspect-ratio: 1;
  border-radius: 22%;
  font-size: 4cqw;
}
.menu-kotak {
  padding: 0.3em;
}
.menu-kotak .muka-tombol {
  --tebal: 0.26em;
  background:
    linear-gradient(var(--terang), var(--muka) 45%, var(--gelap)) padding-box;
}
.menu-kotak .muka-tombol::before {
  left: 12%;
  top: 7%;
  width: 76%;
  height: 16%;
  border-radius: 999px;
  transform: none;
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
