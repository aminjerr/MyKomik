# MyKomik v1.3.0 Liquid Glass

Pakej standalone untuk GitHub Pages.

## Cara deploy

1. Extract zip ini.
2. Upload semua fail ke root repo GitHub Pages, termasuk fail tersembunyi `.nojekyll`.
3. Pastikan `index.html`, `sw.js`, `manifest.webmanifest` dan ikon berada di root yang sama.
4. Buka laman GitHub Pages dan refresh sekali supaya service worker v1.3.0 mengambil alih cache lama.

## Yang baharu dalam v1.3.0

- Tema Liquid Glass moden dan aktif secara lalai selepas kemas kini ini.
- Pilihan tema dalam Tetapan: Cerah, Gelap, Liquid Glass.
- Header dan nav bawah kaca terapung, panel dan kad frosted glass, ikon SVG.
- Susunan mobile dikemas: butang di tengah, kad tidak terkeluar kanan, fokus keyboard jelas.
- Tiada pautan atau kad peraturan reka bentuk dalam UI. Peraturan dipakai senyap dalam reka bentuk sahaja.

## Fungsi standalone

- Import CBZ, ZIP, EPUB bergambar, PDF dan beberapa imej.
- Fail import disimpan dalam browser peranti ini dan boleh dibaca luar talian.
- Teroka MangaDex melalui Cloudflare Worker proksi yang sudah diisi dalam Tetapan.
- Mod bacaan skrol menegak, satu halaman dan dua halaman, arah LTR atau RTL.

Fail `cloudflare-worker.js` disertakan sebagai rujukan proksi MangaDex. Ia tidak perlu diupload ke GitHub Pages jika Worker sedia ada masih digunakan.
