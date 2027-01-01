# LINGUORA

**Personalized Language Acquisition & Internalization System**

LINGUORA adalah aplikasi pengembangan bahasa jangka panjang yang mengintegrasikan Reading, Listening, Writing, dan Speaking. Sistem dirancang untuk mengamati perkembangan kemampuan berbahasa melalui bukti penggunaan, memberikan latihan adaptif, dan membantu pengguna membangun kebiasaan berbahasa.

> Language is not merely something to be learned, but something to be acquired, processed, experienced, and internalized.

## Status repositori

Repositori ini merupakan **fondasi implementasi awal (starter foundation)** berdasarkan rancangan LINGUORA. Struktur, konfigurasi, tipe domain, utilitas, dan migrasi awal disediakan agar pengembangan dapat dimulai secara konsisten. Ini belum merupakan aplikasi produksi lengkap dan belum mengimplementasikan seluruh fitur dalam dokumen desain.

## Prinsip produk

- Fokus pada pemerolehan dan internalisasi bahasa, bukan simulasi TOEFL/IELTS.
- Empat keterampilan: Reading, Listening, Writing, Speaking.
- Tujuh dimensi linguistik: lexical, morphological, syntactic, semantic, pragmatic, phonological, discourse.
- Analisis linguistik hybrid: browser dan backend.
- Fondasi analisis rule-based; NLP lokal/server bersifat tambahan.
- Offline-first: simpan lokal terlebih dahulu, sinkronkan saat jaringan tersedia.
- Bahasa awal: English (`en`) dan Indonesian (`id`).
- Rekaman suara pengguna di cloud memiliki retensi target 30 hari sejak unggahan berhasil.
- Tidak mengklaim mengukur aktivitas otak atau neuroplasticity secara langsung.

## Teknologi

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Auth, PostgreSQL, Storage
- IndexedDB untuk penyimpanan offline (akan diimplementasikan bertahap)
- Vitest untuk pengujian unit

## Mulai lokal

### Prasyarat

- Node.js versi LTS yang kompatibel dengan versi Next.js pada `package.json`
- npm
- Akun Supabase (opsional untuk menjalankan halaman awal; diperlukan untuk fitur backend)

### Instalasi

```bash
npm install
cp .env.example .env.local
npm run dev
```

Buka `http://localhost:3000`.

### Environment variables

Isi `.env.local` dengan kredensial proyek Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Jangan pernah menaruh `SUPABASE_SERVICE_ROLE_KEY` di variabel `NEXT_PUBLIC_*` atau mengirimkannya ke browser.

## Struktur

```text
linguora/
├── docs/                 # Dokumentasi desain dan keputusan
├── public/
├── src/
│   ├── app/              # Next.js App Router
│   ├── components/       # Komponen UI
│   ├── features/         # Modul fitur
│   ├── lib/              # Utilitas dan integrasi
│   └── types/            # Tipe domain
├── supabase/
│   └── migrations/       # Migrasi SQL
├── .env.example
├── .gitignore
└── package.json
```

## Status implementasi

| Area | Status awal |
|---|---|
| Next.js app shell | Fondasi |
| Domain types | Fondasi |
| Supabase client | Fondasi |
| Authentication | Belum lengkap |
| Database/RLS | Migrasi fondasi; wajib ditinjau dan diuji |
| Linguistic Engine | Kontrak dan rule-based awal |
| Four Labs | Belum lengkap |
| Offline sync | Rancangan; implementasi bertahap |
| Audio retention automation | Belum dikonfigurasi |
| Research analytics | Rancangan |

## Keamanan penting

1. Aktifkan Row Level Security (RLS) pada seluruh tabel yang menyimpan data pengguna.
2. Uji kebijakan RLS dengan lebih dari satu akun sebelum menyimpan data nyata.
3. Gunakan bucket Storage privat untuk audio pengguna.
4. Jangan pernah mengekspos service-role key ke client.
5. Siapkan proses server-side untuk penghapusan rekaman setelah masa retensi.
6. Jangan unggah file `.env.local` ke GitHub.

## Dokumen

Lihat [`docs/README.md`](docs/README.md) untuk indeks dokumen dan statusnya.

## Lisensi

Belum ditetapkan. Tentukan lisensi sebelum repositori dipublikasikan atau menerima kontribusi eksternal.
