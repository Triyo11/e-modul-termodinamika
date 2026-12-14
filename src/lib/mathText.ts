import katex from "katex";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Merender teks campuran (kalimat biasa + potongan TeX yang diapit `$...$`)
 * menjadi HTML aman-pakai untuk v-html.
 */
export function renderTeksCampuran(teks: string): string {
  return teks
    .split(/(\$[^$]+\$)/g)
    .map((bagian) => {
      if (bagian.startsWith("$") && bagian.endsWith("$") && bagian.length > 1) {
        try {
          return katex.renderToString(bagian.slice(1, -1), {
            throwOnError: false,
            displayMode: false,
          });
        } catch {
          return escapeHtml(bagian);
        }
      }
      // Istilah penting ditulis **istilah** di konten dan ditampilkan tebal.
      // Tautan ke bagian lain ditulis [teks](#jangkar), mis. [Persamaan 1.1](#persamaan-1-1).
      return escapeHtml(bagian)
        .replace(/\*\*(.+?)\*\*/g, '<strong class="istilah">$1</strong>')
        .replace(
          /\[([^\]]+)\]\(#([a-z0-9-]+)\)/g,
          '<a class="tautan-dalam" href="#$2" data-jangkar="$2">$1</a>',
        );
    })
    .join("");
}

/** Merender satu ekspresi TeX murni (tanpa delimiter `$`) menjadi HTML inline. */
export function renderTexInline(tex: string): string {
  try {
    return katex.renderToString(tex, { throwOnError: false, displayMode: false });
  } catch {
    return escapeHtml(tex);
  }
}

/** Id elemen (jangkar) untuk blok rumus bernomor, mis. "1.1" → "persamaan-1-1". */
export function jangkarPersamaan(nomor: string): string {
  return `persamaan-${nomor.replace(/\./g, "-")}`;
}
