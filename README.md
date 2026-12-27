# LINGUORA

Teman ngobrol berbasis suara untuk menyerap bahasa asing secara alami. Bahasa awal: Indonesia. Target pertama: Inggris. LINGUORA adalah AI, dengan karakter orisinal yang tenang, deadpan, dan jahil.

## Coba cepat (demo mode, tanpa akun apa pun)

```bash
npm ci
npm start          # buka http://localhost:3000
```

Tanpa konfigurasi, aplikasi berjalan dalam **DEMO MODE** (ada spanduk merah):

- Balasan berasal dari **skrip**, bukan AI. Pemahamannya sangat terbatas.
- Suara memakai pengenalan dan sintesis suara bawaan browser. Dukungannya beda-beda; selalu bisa mengetik. Di Chrome/Edge, audio dapat diproses di server pembuat browser.
- Interupsi lewat tombol **Potong**, bukan dengan menyela lewat suara.
- Data hanya ada di memori server dan hilang saat restart.

## Mode penuh

Butuh Node.js 22+, proyek Supabase, dan API key OpenAI (berbayar).

### 1. Supabase

1. Buat proyek di supabase.com.
2. Jalankan `supabase/migrations/20261227000000_init.sql` di SQL Editor, atau dengan Supabase CLI: `supabase link --project-ref <ref>` lalu `supabase db push`.
3. Di Authentication, aktifkan **Anonymous sign-ins** (tombol "Kenalan tanpa daftar") dan/atau provider **Email** (tautan masuk).
4. Di URL Configuration, isi Site URL dan Redirect URL dengan alamat aplikasimu.
5. Salin Project URL dan **publishable key**.

### 2. OpenAI

Buat API key dan pastikan akunmu punya akses ke model di `.env`. Pasang batas pengeluaran di dashboard.

### 3. Konfigurasi

```bash
cp .env.example .env    # isi nilainya
npm start
```

| Variabel | Fungsi |
|---|---|
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Login dan database. Nilai ini memang publik; keamanan data dijaga RLS. |
| `OPENAI_API_KEY` | Hanya di server. |
| `OPENAI_REALTIME_MODEL` | Model speech-to-speech. |
| `OPENAI_TRANSCRIPTION_MODEL` | Model transkripsi ucapan pengguna. |
| `OPENAI_TEXT_MODEL` | Ringkasan akhir obrolan. |
| `REALTIME_SESSIONS_PER_HOUR` | Batas sesi suara per pengguna. |
| `TRUST_PROXY` | `1` di belakang satu reverse proxy. |

Server menolak start jika konfigurasinya berbahaya (API key AI tanpa login, secret key Supabase di variabel publik, atau production tanpa Supabase).

## Pengujian

```bash
npm run lint       # cek sintaks
npm test           # unit + integrasi (Supabase dan OpenAI ditiru)
npm run test:db    # migrasi + RLS di PostgreSQL lokal (createdb dan psql harus ada)
```

**Belum diuji dengan layanan asli:** panggilan ke OpenAI dan Supabase hanya diuji dengan tiruan karena tidak ada kredensial. Setelah mengisi `.env`, periksa:

- [ ] Login anonim dan tautan email berhasil.
- [ ] "Mulai ngobrol" tersambung dan suara terdengar.
- [ ] Menyela saat LINGUORA bicara menghentikan suaranya.
- [ ] Transkrip ucapanmu muncul (jika tidak, cek `OPENAI_TRANSCRIPTION_MODEL` dan log server).
- [ ] Ringkasan tersimpan setelah "Akhiri".
- [ ] Akun kedua tidak melihat data akun pertama.

## Deployment

Aplikasi ini satu proses Node (bukan situs statis, jadi GitHub Pages tidak cukup). Di Render, Railway, Fly.io, atau VPS:

- Build: `npm ci --omit=dev` — Start: `npm start`
- Isi variabel lingkungan, set `NODE_ENV=production` dan `TRUST_PROXY=1`.
- **Wajib HTTPS**; browser tidak memberi akses mikrofon di HTTP biasa (kecuali localhost).
- Health check: `/healthz`.
- Jalankan satu instance. Konteks sesi dan rate limit disimpan di memori proses; untuk banyak instance, pindahkan ke Redis atau database.

## Upload ke GitHub

```bash
git remote add origin https://github.com/<akun>/linguora.git
git push -u origin main
```

Kalau folder `.git` tidak ada: `git init -b main && git add . && git commit -m "Initial commit"` dulu.

## Struktur

```
server/     Express: config, auth, routes, services (OpenAI, companion), store
shared/     Karakter, humor adaptif, pembelajaran, koreksi, keamanan, demo
public/     UI (ES modules tanpa build), WebRTC, visualizer, avatar
supabase/   Migrasi + Row Level Security
tests/      Unit, integrasi, RLS
docs/       Cara kerja, penyedia API, privasi dan keamanan
```

## Menambah bahasa (Turki, Jepang, Mandarin)

Paket bahasanya sudah ada di `shared/languages.js` dengan status `planned`. Untuk mengaktifkan: ubah ke `available`, lengkapi `markers` atau `script`, tambahkan aturan koreksi dan kalimat demo, lalu uji kualitas suara dan transkripsinya dengan penutur asli. Database sudah menerima `tr`, `ja`, `zh`.

## Batasan yang perlu diketahui

- Level bahasa adalah perkiraan heuristik, bukan penilaian CEFR.
- Deteksi kesalahan di "My Language" hanya beberapa pola tata bahasa umum.
- Selera humor dipelajari dari tombol Suka/Kurang dan kata seperti "wkwk"/"ga lucu". Tawa tanpa kata bisa tidak tertangkap, dan penandaan jenis candaan bergantung pada model.
- Deteksi krisis berbasis kata kunci dan instruksi model; bukan pengganti bantuan profesional.
- Login anonim tanpa CAPTCHA bisa disalahgunakan untuk menguras kuota. Untuk publik, matikan atau tambahkan CAPTCHA.
- Menghapus data tidak menghapus akun di Supabase Auth; lakukan dari dashboard.

Lisensi MIT.
