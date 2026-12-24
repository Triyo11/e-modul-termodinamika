import { createRouter, createWebHistory } from "vue-router";

const routes = [
  {
    path: "/",
    name: "home",
    component: () => import("../views/Home.vue"),
  },
  {
    // Isi Identitas dipindah ke menu profil; alamat lama dialihkan agar tautan lama tetap jalan.
    path: "/informasi-umum",
    redirect: { name: "profil" },
  },
  {
    // Capaian Pembelajaran dipindah ke halaman About (profil); alamat lama dialihkan.
    path: "/capaian-pembelajaran",
    redirect: { name: "profil" },
  },
  {
    path: "/tujuan-pembelajaran",
    name: "tujuan-pembelajaran",
    component: () => import("../views/Pendahuluan/TujuanPembelajaran.vue"),
  },
  {
    // Peta konsep dipindah ke menu materi (di atas daftar KB); alamat lama dialihkan.
    path: "/peta-konsep",
    redirect: { name: "materi" },
  },
  {
    path: "/prasyarat",
    name: "prasyarat",
    component: () => import("../views/Home.vue"),
  },
  {
    path: "/petunjuk-penggunaan",
    name: "petunjuk-penggunaan",
    component: () => import("../views/Bantuan.vue"),
  },
  {
    // /materi menampilkan pilihan kegiatan belajar; /materi/3 membuka KB 3.
    path: "/materi",
    name: "materi",
    component: () => import("../views/DaftarMateri.vue"),
    // Halaman ini punya tombol kembali sendiri di dalam kartunya.
    meta: { tombolBerandaSendiri: true },
  },
  {
    // /materi/3 = pengantar KB 3; /materi/3/inkuiri = halaman tahap inkuiri KB 3.
    path: "/materi/:kb(\\d+)/:tahap?",
    name: "materi-kb",
    component: () => import("../views/Materi.vue"),
    // Tombol kembali ada di penunjuk tahap (StepperTahap).
    meta: { tombolBerandaSendiri: true },
  },
  {
    path: "/kuis",
    name: "kuis",
    component: () => import("../views/Kuis.vue"),
  },
  {
    // Cetak PDF jawaban: /cetak/1/pertemuan-2 (individu) atau /cetak/1/kelompok (tugas rancangan).
    path: "/cetak/:kb(\\d+)/:bagian",
    name: "cetak",
    component: () => import("../views/Cetak.vue"),
    meta: { tombolBerandaSendiri: true },
  },
  {
    path: "/profil",
    name: "profil",
    component: () => import("../views/Profil.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  // Setiap halaman dibuka langsung dari paling atas, termasuk saat tombol kembali ditekan
  // (keputusan pengguna 24 Des 2026). Halaman KB mengatur guliran sendiri (lihat Materi.vue).
  scrollBehavior(to) {
    if (to.name === "materi-kb") return false;
    return { top: 0, left: 0, behavior: "instant" };
  },
});

// Versi e-modul (?versi=2) dibawa ke halaman berikutnya, supaya tidak hilang saat murid berpindah halaman.
router.beforeEach((to, from) => {
  if (from.query.versi !== undefined && to.query.versi === undefined) {
    return { ...to, query: { ...to.query, versi: from.query.versi } };
  }
});

export default router;
