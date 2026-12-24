import { createApp } from "vue";
import "./style.css";
import App from "./App.vue";
import router from "./router";
import { hapusJawabanKb3Lama } from "./lib/jawabanTersimpan";
import { pasangEfekTekan } from "./lib/efekTekan";

hapusJawabanKb3Lama();

// Setelah versi baru dipasang (PWA atau deploy baru), halaman yang masih terbuka bisa meminta berkas JS versi
// lama yang sudah dihapus, sehingga tombol menu tidak merespons. Jika itu terjadi, muat ulang halaman tujuan
// agar versi baru dipakai. Dijaga agar tidak memuat ulang berulang-ulang (sekali per 10 detik).
function muatUlangVersiBaru(tujuan?: string) {
    const kunci = "muat-ulang-versi-baru";
    try {
        const terakhir = Number(sessionStorage.getItem(kunci) ?? 0);
        if (Date.now() - terakhir < 10_000) return;
        sessionStorage.setItem(kunci, String(Date.now()));
    } catch {
        /* sessionStorage tidak tersedia: tetap muat ulang */
    }
    window.location.assign(tujuan ?? window.location.href);
}
// Galat muat berkas saat pindah halaman ditangani router.onError (memakai alamat tujuan). Galat yang tidak
// berasal dari perpindahan halaman ditangani di sini setelah jeda singkat, dengan memuat ulang halaman ini.
window.addEventListener("vite:preloadError", () => {
    setTimeout(() => muatUlangVersiBaru(), 1000);
});
router.onError((err, to) => {
    const pesan = String((err as Error)?.message ?? err);
    if (/dynamically imported module|Importing a module script failed|error loading dynamically imported|Unable to preload CSS/i.test(pesan)) {
        muatUlangVersiBaru(to.fullPath);
    }
});
// Dipasang sebelum App dibuat agar jeda tekan berjalan sebelum penjaga layar muat di App.vue.
pasangEfekTekan(router);

createApp(App)
    .use(router)
    .mount("#app");
