# Nginfoyuk

Portal berita demo bernuansa editorial Indonesia, dibangun dengan Next.js 16 (App Router), React 19, dan Tailwind CSS 4. Konten berita, foto, komentar awal, dan widget berada di `src/data`; halaman mengambil datanya lewat `src/lib/news-service.ts`.

## Menjalankan lokal

```bash
npm ci
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

Perintah lain:

```bash
npm run lint
npm run build
npm start
```

## Keamanan

- Security header diterapkan lewat `next.config.ts`: CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, dan HSTS di produksi Vercel.
- `poweredByHeader: false` untuk menyembunyikan versi framework.
- Input API divalidasi dan dibatasi (ID artikel, panjang komentar, ukuran payload, whitelist sticker).
- Endpoint komentar memiliki rate limit 5 request/menit per IP (memakai `x-real-ip` dari Vercel) dan respons `Cache-Control: no-store`.
- Tidak ada `dangerouslySetInnerHTML`, evaluasi kode dinamis, atau akses filesystem dari request pengguna.
- Dependensi produksi bersih dari kerentanan yang dilaporkan `npm audit`.
- CI menjalankan audit, lint, dan build; Dependabot memeriksa pembaruan npm serta GitHub Actions setiap minggu.

Catatan: komentar disimpan di memori proses. Pada deployment serverless Vercel, komentar baru bersifat sementara dan tidak persisten. Untuk produksi nyata, ganti `src/lib/comments-store.ts` dengan database.

## Deploy ke Vercel

Project ini terhubung ke Vercel lewat integrasi GitHub. Setiap push ke branch `main` akan memicu deployment produksi otomatis. Tidak ada environment variable wajib.

Untuk deploy manual dari CLI:

```bash
npx vercel --prod
```

## Struktur singkat

```text
src/app          halaman App Router dan route API
src/components   komponen layout, beranda, artikel, dan widget
src/data         data editorial statis
src/lib          service data, komentar, rate limit
public/images    aset gambar editorial
```
