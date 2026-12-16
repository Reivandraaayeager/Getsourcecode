# Project memory

## Product intent & audience

- **CodeSnip**: tools "Get Source Code dari URL" — pengguna menempel URL website, aplikasi mengambil dan menampilkan source code-nya (HTML, CSS, JavaScript).
- Audiens: developer yang ingin menginspeksi/mengambil kode dari halaman web. Bahasa UI: Indonesia.
- Fitur inti: input URL → fetch via edge function (proxy sisi server agar tidak kena CORS) → tab **HTML / CSS / JavaScript**; memisahkan file eksternal vs kode inline (`<style>`/`<script>`) dengan filter; copy satu klik (konfirmasi "Tersalin") dan unduh per file; syntax highlighting; file besar otomatis dipotong.

## Brand personality & voice

- Tone santai-dev-friendly, copy UI dalam bahasa Indonesia.
- Nama produk "CodeSnip" — identitas developer-tool yang ramah.

## Visual design & UX direction

- Tema gelap modern dengan aksen hijau mint.
- Layout: hero dengan input URL besar, tab pilihan bahasa, panel kode dengan syntax highlighting berwarna.
- Interaksi: tombol copy dengan feedback "Tersalin", filter file eksternal/inline, pesan error jelas saat URL gagal diambil atau diblokir.
- Responsif dari mobile hingga desktop.

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind, lucide-react; modul via alias `@/` (instruksi global ada di `.bolt/prompt`).
- Fetch URL lewat **edge function yang sudah terdeploy** sebagai proxy — browser tidak langsung memfetch target.
- Keterbatasan teknis dikomunikasikan ke pengguna: situs yang memblokir akses server atau merender via JS kompleks mungkin tidak menampilkan semua CSS/JS-nya.
- **Keputusan open source**: pengguna ingin mempublikasikan project ke GitHub (repo, proses upload dijalankan sendiri oleh pengguna dari komputernya). Sudah disiapkan: `README.md` (Indonesia: fitur, cara pakai, run lokal, deploy edge function, keterbatasan), `LICENSE` **MIT**, `.gitignore` dirapikan agar kredensial internal & file status deploy tidak ikut ter-upload.
- Upload GitHub: tanpa `node_modules` dan `dist` (dibuat ulang otomatis).
- Saran yang sudah disampaikan: tambahkan pembatasan pemakaian (mis. rate limit request) bila nanti dideploy publik untuk mencegah penyalahgunaan scraping massal — pengguna belum mengonfirmasi.
- Direkomendasikan testing dengan URL sederhana (mis. `example.com`). Galeri snippet statis lama sudah dihapus.

## Open questions & assumptions

- Apakah rate limit / pembatasan request akan diimplementasikan untuk deployment publik?
- Belum jelas apakah perlu fitur lanjutan: rekursif mengambil aset bertingkat, riwayat URL, ekspor ZIP.
- Belum ada autentikasi/persistence; asumsi client-only + edge function sampai diminta.
- Perlu verifikasi robustness parsing terhadap halaman SPA yang kontennya dirender penuh via JS.