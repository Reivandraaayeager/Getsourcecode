# CodeSnip

Ambil (get) source code HTML, CSS, dan JavaScript dari website mana saja hanya dengan menempelkan URL-nya. Dibuat untuk developer yang ingin menginspeksi atau mempelajari kode dari sebuah halaman web dengan cepat.

## Fitur

- **Tempel URL, dapat kodenya** — halaman diambil lewat proxy sisi server (Supabase Edge Function) sehingga tidak terkena blokir CORS di browser.
- **Tab HTML / CSS / JavaScript** — kode otomatis dipisahkan per jenis.
- **File eksternal vs inline** — stylesheet/script eksternal dipisahkan dari kode yang tertanam di halaman (`<style>` / `<script>`), lengkap dengan filter.
- **Syntax highlighting** — tampilan kode berwarna dan nyaman dibaca.
- **Copy & unduh** — salin satu klik dengan konfirmasi "Tersalin", atau unduh per file.
- **Responsive** — nyaman dipakai dari mobile sampai desktop.

## Cara Pakai

1. Tempel URL website di halaman utama (mis. `example.com`).
2. Klik **Ambil Kode**.
3. Pilih tab **HTML**, **CSS**, atau **JavaScript**.
4. Salin atau unduh file yang dibutuhkan.

## Teknologi

- [Vite](https://vitejs.dev) + [React](https://react.dev) + [TypeScript](https://typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com)
- [Lucide React](https://lucide.dev) untuk ikon
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions) sebagai proxy fetch URL

## Menjalankan Secara Lokal

```bash
# Install dependencies
npm install

# Jalankan dev server
npm run dev

# Build untuk produksi
npm run build
```

### Supabase

Tools ini butuh satu Edge Function bernama `fetch-source` (ada di `supabase/functions/fetch-source/`) sebagai proxy pengambil halaman. Cara deploy:

```bash
supabase functions deploy fetch-source
```

Environment variable yang dibutuhkan frontend:

```
VITE_SUPABASE_URL=<url proyek supabase>
VITE_SUPABASE_ANON_KEY=<anon key proyek supabase>
```

## Struktur Proyek

```
src/
  App.tsx                  # Halaman utama: input URL, tab, daftar file
  components/
    CodeBlock.tsx          # Viewer kode dengan syntax highlighting
  lib/
    fetchSource.ts         # Klien untuk memanggil edge function
supabase/
  functions/fetch-source/  # Edge function proxy fetch + ekstraksi aset
```

## Keterbatasan

- Situs yang memblokir akses server (mis. via Cloudflare/WAF) atau merender seluruh kontennya lewat JavaScript kompleks mungkin tidak menampilkan semua CSS/JS-nya. Tools akan menampilkan pesan bila itu terjadi.
- Konten yang hanya ada setelah interaksi pengguna (klik, scroll) tidak tercakup.

## Lisensi

[MIT](LICENSE)
