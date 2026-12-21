# MyKomik v1.4.0 All In One

Pakej standalone untuk GitHub Pages. Versi ini buat semua ikut turutan B, A, C.

## B. OPDS, Giliran, batch save, export CBZ

- Nav baharu: Pustaka, Teroka, Giliran, Tetapan.
- Setiap bab MangaDex ada butang Baca, Simpan dan CBZ.
- Simpan masukkan bab ke Giliran, muat turun halaman, bina CBZ dan simpan ke pustaka luar talian.
- CBZ export fail .cbz dengan ComicInfo.xml.
- Butang batch simpan atau export semua bab yang sudah dimuat dalam senarai bab.
- Giliran ada status menunggu, sedang proses, siap, gagal, progress halaman, cuba lagi dan buang.
- Tetapan > Server OPDS untuk katalog Komga, Stump atau server OPDS sendiri.
- Entry OPDS boleh dibuka sebagai katalog seterusnya atau diimport ke pustaka melalui Giliran.

## A. Source Store versi web

- Tetapan > Source Store tambah URL repo index.json.
- Repo senaraikan adapter JSON deklaratif. MyKomik tidak menjalankan JavaScript pihak ketiga.
- Sumber yang dihidupkan muncul sebagai pilihan dalam Teroka.
- Adapter sokong popular, latest, search, details, chapters, pages, baca, simpan luar talian dan export CBZ.
- Contoh format ada dalam source-repo.example.json. Tukar api.example.com kepada API sumber yang kau ada hak guna atau API awam yang benarkan akses.

Format ringkas adapter:

```json
{
  "name": "Repo Saya",
  "sources": [{
    "id": "sumber-saya",
    "name": "Sumber Saya",
    "lang": "en",
    "version": "1.0.0",
    "baseUrl": "https://api.example.com",
    "endpoints": {
      "popular": "/manga/popular?page={page}",
      "latest": "/manga/latest?page={page}",
      "search": "/manga/search?q={query}&page={page}",
      "details": "/manga/{id}",
      "chapters": "/manga/{id}/chapters",
      "pages": "/manga/{id}/chapters/{chapterId}/pages"
    },
    "map": {
      "items": "data", "id": "id", "title": "title", "cover": "coverUrl",
      "description": "description", "chapterItems": "data", "chapterId": "id",
      "chapterNumber": "number", "chapterTitle": "title", "pageItems": "data", "pageUrl": "url"
    }
  }]
}
```

## C. Terjemahan OCR prototype

- Dalam reader tekan Terjemah, pilih bahasa sasaran, tekan OCR dan terjemah halaman ini.
- OCR guna Tesseract.js yang dimuat dari CDN bila butang ditekan.
- Kotak OCR dilukis atas halaman semasa.
- Terjemahan perlukan endpoint serasi LibreTranslate dalam Tetapan > Terjemahan OCR.
- Jika endpoint kosong, teks OCR asal ditunjuk.

## Worker

cloudflare-worker.js dinaikkan ke v1.4.0. Ia tambah endpoint /fetch?url= untuk OPDS, Source Store dan halaman adapter yang disekat CORS.

Penting: sebelum guna /fetch, tukar ALLOWED_ORIGIN dalam Worker kepada origin GitHub Pages kau, contoh https://username.github.io. Jika dibiar *, orang lain boleh guna Worker kau sebagai proxy.

## Deploy

1. Extract zip.
2. Upload semua fail ke root repo GitHub Pages termasuk .nojekyll.
3. Deploy cloudflare-worker.js v1.4.0 ke Cloudflare Worker sedia ada.
4. Buka MyKomik dan refresh sekali supaya service worker v1.4.0 ambil alih cache.
5. Tetapan > Sumber Online pastikan URL proksi betul, kemudian Uji Sambungan.

Nota jujur: OPDS dan adapter bergantung pada server sasaran. Jika server perlukan login khas, header auth atau Cloudflare challenge, MyKomik mungkin tidak dapat buka katalog itu. OCR prototype bergantung pada kualiti teks dan bahasa yang dipilih.
