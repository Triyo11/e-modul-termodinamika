<script setup lang="ts">
import { akarPetaKonsep, petaKonsep } from "@/lib/petaKonsep";

// Peta konsep digambar dengan HTML agar gayanya sama dengan komponen e-modul lain dan tetap
// terbaca di layar HP. Warna sub materi sama dengan warna kartu KB di Daftar Materi.
const WARNA = [
  "var(--color-pastel-pink)",
  "var(--color-pastel-kuning)",
  "var(--color-pastel-mint)",
  "var(--color-pastel-lavender)",
  "var(--color-pastel-biru)",
];
</script>

<template>
  <figure class="peta flex flex-col">
    <p class="akar self-start rounded-xl px-5 py-2.5 text-2xl font-extrabold tracking-tight">
      {{ akarPetaKonsep.nama }}
    </p>

    <div class="batang">
      <p class="hubungan pl-3 pt-2">{{ akarPetaKonsep.hubungan }}</p>
      <ol class="flex flex-col">
        <li v-for="(s, i) in petaKonsep" :key="s.nama" class="cabang" :style="{ '--warna': WARNA[i % WARNA.length] }">
          <article class="kartu rounded-xl p-4 sm:p-5">
            <header class="flex items-center gap-3">
              <span class="nomor flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold">
                {{ i + 1 }}
              </span>
              <h3 class="judul text-lg font-extrabold leading-snug tracking-tight sm:text-xl">{{ s.nama }}</h3>
            </header>

            <p class="hubungan mt-3">{{ s.hubungan }}</p>
            <ul class="mt-1.5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <li v-for="k in s.konsep" :key="k.nama" class="flex flex-col">
                <span class="konsep self-start rounded-lg px-3 py-1.5 font-bold leading-snug">{{ k.nama }}</span>
                <template v-if="k.anak?.length">
                  <p class="hubungan ml-4 mt-1.5">{{ k.hubungan }}</p>
                  <ul class="anak ml-4 mt-1 flex flex-col gap-1.5">
                    <li v-for="a in k.anak" :key="a" class="anak-item">
                      <span class="sub-konsep inline-block rounded-md px-2.5 py-1 text-sm font-semibold leading-snug">{{
                        a
                      }}</span>
                    </li>
                  </ul>
                </template>
              </li>
            </ul>
          </article>

          <p v-if="s.keBerikutnya" class="penghubung">
            <span class="sr-only">{{ s.nama }}</span>
            <span class="label-penghubung rounded-full px-3 py-0.5 text-sm italic">{{ s.keBerikutnya }}</span>
            <span class="sr-only">{{ petaKonsep[i + 1]?.nama }}</span>
          </p>
        </li>
      </ol>
    </div>

    <figcaption class="mt-4 text-sm italic text-ink-500">
      Angka 1–5 menunjukkan urutan penyusunan sub materi dalam e-modul.
    </figcaption>
  </figure>
</template>

<style scoped>
.akar {
  color: var(--color-teks-gelap);
  background-color: var(--color-brand-dark);
  border: 3px solid var(--color-brand-dark);
  box-shadow: 5px 5px 0 0 var(--color-brand);
}

/* Batang "mencakup": garis vertikal dari Termodinamika ke setiap sub materi. */
.batang {
  margin-left: 1.5rem;
}
.cabang {
  position: relative;
  padding-left: 1.75rem;
}
.cabang::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  border-left: 2px solid var(--color-ink-300);
}
.cabang:last-child::before {
  bottom: auto;
  height: 2.6rem;
}
.cabang::after {
  content: "";
  position: absolute;
  left: 0;
  top: 2.6rem;
  width: 1.75rem;
  border-top: 2px solid var(--color-ink-300);
}
.batang > .hubungan {
  border-left: 2px solid var(--color-ink-300);
  padding-bottom: 0.75rem;
  margin: 0;
}

.kartu {
  background-color: var(--color-surface);
  border: 3px solid var(--color-brand-dark);
  box-shadow: 5px 5px 0 0 var(--warna);
}
.nomor {
  background-color: var(--warna);
  color: var(--color-teks-gelap);
}
.judul {
  color: var(--warna);
}
.hubungan {
  font-size: 0.8rem;
  font-style: italic;
  color: var(--color-ink-500);
}
.konsep {
  color: var(--color-ink-900);
  border: 2px solid var(--warna);
  background-color: color-mix(in srgb, var(--warna) 16%, transparent);
}
.sub-konsep {
  color: var(--color-ink-800);
  border: 1.5px solid color-mix(in srgb, var(--warna) 60%, transparent);
}

/* Garis cabang dari konsep ke sub konsep. */
.anak {
  position: relative;
  padding-left: 1rem;
}
.anak-item {
  position: relative;
}
.anak-item::before {
  content: "";
  position: absolute;
  left: -1rem;
  top: -0.375rem;
  bottom: 0;
  border-left: 2px solid var(--color-ink-300);
}
.anak-item:last-child::before {
  bottom: auto;
  height: calc(0.375rem + 1.05rem);
}
.anak-item::after {
  content: "";
  position: absolute;
  left: -1rem;
  top: 1.05rem;
  width: 0.875rem;
  border-top: 2px solid var(--color-ink-300);
}

/* Kata penghubung antarsub materi: panah ke bawah dengan label di tengahnya. */
.penghubung {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.25rem 0 0.5rem;
}
.penghubung::before,
.penghubung::after {
  content: "";
  height: 0.9rem;
  border-left: 2px solid var(--warna);
}
.penghubung::after {
  height: 0.6rem;
  border-left: 0;
  width: 0;
  border-left: 7px solid transparent;
  border-right: 7px solid transparent;
  border-top: 9px solid var(--warna);
  margin-top: -1px;
}
.label-penghubung {
  color: var(--color-ink-800);
  border: 1.5px solid var(--color-ink-300);
  background-color: var(--color-ink-50);
}
</style>
