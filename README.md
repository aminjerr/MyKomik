# MyKomik

Pembaca komik, manhwa dan webtoon sebagai PWA.

- **Pustaka:** import CBZ, ZIP, EPUB bergambar atau beberapa imej. Fail disimpan dalam browser peranti dan boleh dibaca luar talian.
- **Teroka:** senarai popular dan terkini dari MangaDex, carian tajuk, tapisan Manhwa, Manga dan Manhua, bahasa bab EN, ID atau MS.
- **Pembaca:** skrol menegak untuk webtoon, satu halaman, dua halaman, arah LTR atau RTL, jurang halaman dan kecerahan.
- **Sumber Online:** proksi Cloudflare Worker sudah diisi dalam Tetapan. Data dan bab daripada MangaDex.
- Tiada akaun, tiada iklan, tiada donate.

## Cara upload ke GitHub Pages

1. Extract fail `mykomik-github-pages.zip`.
2. Buka GitHub dan buat repository baru, contohnya nama `mykomik`. Pilih **Public**.
3. Dalam repository, tekan **Add file**, kemudian **Upload files**.
4. Upload **semua fail** dalam folder yang sudah extract. Jangan upload fail zip itu sendiri. Semua fail memang sengaja diletak rata tanpa folder supaya senang pilih dari telefon.
5. Pastikan `index.html` berada di root repository, bukan dalam folder lain.
6. Tekan **Commit changes**.
7. Pergi **Settings**, kemudian **Pages**.
8. Pada **Build and deployment**, pilih **Deploy from a branch**.
9. Branch pilih **main**, folder pilih **/(root)**, kemudian tekan **Save**.
10. Tunggu GitHub siap deploy. URL app akan jadi lebih kurang `https://username.github.io/mykomik/`.
11. Buka URL itu dalam Chrome. Pergi **Tetapan > Sumber Online**, tekan **Uji Sambungan**, kemudian buka tab **Teroka**.

## Pasang sebagai app

- **Android Chrome:** menu titik tiga, pilih **Pasang aplikasi** atau **Tambah ke skrin utama**.
- **iPhone Safari:** butang Kongsi, pilih **Tambah ke Skrin Utama**.

Fail `cloudflare-worker.js` ialah backup kod proksi yang sudah deploy. Dia boleh ikut upload, GitHub Pages tidak guna fail itu untuk app.

## Nota penting

- Komik import disimpan dalam IndexedDB browser. Kalau data site dibersihkan atau app PWA dibuang bersama data browser, pustaka boleh hilang. Simpan fail CBZ asal sebagai backup.
- URL halaman MangaDex bersifat sementara, jadi bab dalam talian perlukan internet setiap kali dibuka.
- Selepas URL GitHub Pages diketahui, lebih selamat tukar `ALLOWED_ORIGIN` dalam Cloudflare Worker daripada `"*"` kepada origin GitHub Pages sahaja, contohnya `"https://username.github.io"`. Jangan masukkan nama repository dalam origin.
- Untuk update app, upload fail baru dan gantikan fail lama dalam repository. Selepas commit, refresh app. Jika versi lama masih keluar, tutup dan buka semula PWA.


## Kemas kini v1.1.1

Betulkan halaman bab online yang keluar ikon imej rosak.

1. Ganti `index.html` dan `sw.js` dalam repository GitHub dengan versi dalam zip ini.
2. Buka Cloudflare Worker `mykomik-mangadex-proxy`, ganti seluruh kod dengan `cloudflare-worker.js` versi ini, tekan **Deploy**.
3. Refresh app MyKomik dan buka semula bab.

Worker v1.1.1 tambah endpoint `/page/{chapterId}/{data|data-saver}/{index}`. App minta halaman melalui Worker, Worker pula ambil dari pelayan MangaDex@Home dengan `forcePort443=true`. Kalau laluan proksi gagal, app cuba host asal `uploads.mangadex.org` dengan `referrerpolicy="no-referrer"`.
