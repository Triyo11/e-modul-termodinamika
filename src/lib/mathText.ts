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

/**
 * Merender pertanyaan worksheet. Bila pertanyaan memuat butir berurutan
 * "a) … b) … c) …", butir itu ditampilkan sebagai daftar ke bawah;
 * kalimat sebelum butir a) tetap menjadi pengantar di atasnya.
 */
export function renderPertanyaan(teks: string): string {
  const butir: string[] = [];
  let sisa = teks;
  let pengantar = "";
  for (let i = 0; i < 26; i++) {
    const huruf = String.fromCharCode(97 + i);
    const pola = new RegExp(`(^|\\s)${huruf}\\)\\s`);
    const m = pola.exec(sisa);
    if (!m) break;
    const awal = m.index + m[1].length;
    if (i === 0) pengantar = sisa.slice(0, awal).trim();
    else butir.push(sisa.slice(0, awal).trim());
    sisa = sisa.slice(awal + 2).trim();
  }
  if (butir.length === 0) return renderTeksCampuran(teks);
  butir.push(sisa);
  const daftar = butir
    .map(
      (b, i) =>
        `<li><span class="butir-soal-label">${String.fromCharCode(97 + i)})</span><span>${renderTeksCampuran(b)}</span></li>`,
    )
    .join("");
  return `${pengantar ? renderTeksCampuran(pengantar) : ""}<ol class="butir-soal">${daftar}</ol>`;
}
