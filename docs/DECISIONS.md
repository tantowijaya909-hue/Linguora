# Architecture Decision Records (ADR)

## ADR-001 — Bahasa awal
**Status:** Diterima  
Bahasa awal adalah English (`en`) dan Indonesian (`id`).

## ADR-002 — Cakupan Linguistic Engine
**Status:** Diterima  
Cakupan broad: tujuh dimensi linguistik mendapat dukungan awal. Setiap kemampuan harus memiliki status dukungan dan batasan yang jelas.

## ADR-003 — Eksekusi Linguistic Engine
**Status:** Diterima  
Hybrid: browser dan backend. Rule-based menjadi baseline; model NLP tambahan tidak boleh menjadi ketergantungan inti berbayar.

## ADR-004 — Retensi audio
**Status:** Diterima  
Audio rekaman pengguna yang disimpan di cloud memiliki target retensi 30 hari sejak unggahan berhasil. Penghapusan harus dijalankan di sisi server dan diverifikasi.

## ADR-005 — Offline-first
**Status:** Diterima  
Data aktivitas disimpan lokal terlebih dahulu dan disinkronkan ketika jaringan tersedia.

## ADR-006 — Pendekatan arsitektur
**Status:** Diterima dalam rancangan  
Modular monolith untuk mengurangi kompleksitas operasional dan biaya.

## ADR-007 — Strategi biaya
**Status:** Prinsip proyek  
Free-first. Kuota paket gratis dapat berubah dan bukan jaminan kapasitas tanpa batas. Hindari layanan berbayar sebagai dependency wajib.
