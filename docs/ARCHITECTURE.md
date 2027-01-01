# Ringkasan Arsitektur LINGUORA

## Pola arsitektur

Gunakan **modular monolith**, bukan microservices. Modul berbagi satu aplikasi dan satu backend terkelola, tetapi memiliki batas domain yang jelas.

## Komponen utama

1. Next.js App Router: UI dan server routes.
2. Linguistic Engine: analisis rule-based sebagai baseline, dengan adapter local/server NLP.
3. Acquisition Engine: siklus exposure, noticing, processing, production, feedback, development.
4. Assessment Engine: evaluasi empat keterampilan dan tujuh dimensi.
5. Treatment Engine: pemilihan aktivitas adaptif dan retrieval practice.
6. Supabase: Auth, PostgreSQL, private Storage.
7. Offline layer: IndexedDB, service worker, sync queue.

## Empat keterampilan

- Reading
- Listening
- Writing
- Speaking

## Tujuh dimensi linguistik

- Lexical
- Morphological
- Syntactic
- Semantic
- Pragmatic
- Phonological
- Discourse

## Batas klaim ilmiah

LINGUORA hanya dapat mengamati indikator perilaku yang tersedia dari aktivitas pengguna. Aplikasi tidak dapat menyimpulkan aktivitas otak, perubahan struktur otak, atau neuroplasticity secara langsung.

## Offline-first

- Simpan respons dan metadata sesi di perangkat terlebih dahulu.
- Gunakan UUID dan operasi idempotent.
- Simpan operasi tertunda di antrean sinkronisasi.
- Jangan menghapus audio lokal sebelum unggahan cloud terkonfirmasi.
- Penanganan konflik harus eksplisit dan dapat diaudit.

## Keamanan

- RLS wajib untuk tabel privat.
- Storage audio privat.
- Service role key hanya pada lingkungan server tepercaya.
- Validasi input di server.
- Jangan menganggap anon key sebagai pengganti RLS.
