# Indeks Dokumentasi LINGUORA

Dokumen desain lengkap disusun bertahap selama percakapan perancangan. File di repositori ini menyediakan indeks dan ringkasan keputusan agar implementasi tetap konsisten. Ringkasan ini **bukan pengganti naskah lengkap** setiap dokumen desain.

## Dokumen perancangan

| No. | Dokumen | Cakupan |
|---:|---|---|
| 01 | Master Concept Document | Visi, filosofi, tujuan, ruang lingkup produk |
| 02 | Software Requirement Specification | Kebutuhan fungsional dan nonfungsional |
| 03 | System Architecture Design | Modular monolith, komponen, aliran data |
| 04 | Database Design | Entitas, relasi, retensi, RLS |
| 05 | API & Backend Design | Kontrak API dan backend hybrid |
| 06 | UX/UI & Interaction Design | Navigasi, alur, dan interaksi |
| 07 | Linguistic Engine & Analysis Specification | Tujuh dimensi linguistik |
| 08 | Assessment & Treatment Engine Design | Penilaian dan personalisasi |
| 09 | Content & Activity Engine Design | Konten dan aktivitas |
| 10 | Offline-First & Synchronization Design | IndexedDB dan sinkronisasi |
| 11 | Testing, QA & Observability Design | Pengujian dan pemantauan |
| 12 | Deployment, Infrastructure & DevOps | Infrastruktur dan deployment |
| 13 | Implementation Roadmap | Tahapan pengembangan |
| 14 | Technical Implementation Blueprint | Struktur teknis dan kontrak domain |
| 15 | — | Nomor belum ditetapkan dalam indeks ringkasan |
| 16 | Database Foundation & Supabase Implementation | Migrasi, RLS, Storage |
| 17 | Authentication & User Profile Implementation | Auth dan profil |
| 18 | Language Profile & Onboarding | Onboarding dan profil bahasa |
| 19 | Reading Lab | Spesifikasi Reading |
| 20 | Listening Lab | Spesifikasi Listening |
| 21 | Writing Lab | Spesifikasi Writing |
| 22 | Speaking Lab | Spesifikasi Speaking |
| 23 | Language DNA & Development Dashboard | Profil perkembangan bahasa |
| 24 | Personalized Treatment & Adaptive Learning Engine | Adaptasi dan treatment |
| 25 | Integrated Learning Orchestration & Session Management | Orkestrasi sesi |
| 26 | Content Governance, Curation & Linguistic Quality Control | Tata kelola konten |
| 27 | Linguistic Dataset, Annotation & Evaluation Framework | Dataset dan evaluasi |
| 28 | Research Methodology, Experimental Design & Longitudinal Learning Analytics | Metodologi penelitian longitudinal |
| 29 | Privacy, Security, Data Governance & User Rights | Dokumen lanjutan yang perlu difinalisasi |

## Keputusan arsitektur yang telah dikonfirmasi

- Bahasa awal: English (`en`) dan Indonesian (`id`).
- Kedalaman Linguistic Engine: broad, mencakup tujuh dimensi dengan tingkat dukungan yang dinyatakan secara jujur.
- Eksekusi Linguistic Engine: hybrid (browser + backend).
- Materi: campuran curated dan generated/template.
- Analisis: hybrid.
- Audio pengguna: cloud storage dengan target retensi 30 hari.
- Offline: penting; simpan lokal terlebih dahulu lalu sinkronkan saat online.
- Target biaya: free-first, tidak menjadikan layanan berbayar sebagai ketergantungan inti.

## Catatan integritas dokumentasi

Dokumen 15 tidak tersedia pada ringkasan keputusan yang dipakai untuk membuat paket ini, dan Dokumen 29 belum disusun lengkap dalam paket ini. Jangan menganggap tabel ini sebagai salinan verbatim seluruh dokumen percakapan. Masukkan naskah final masing-masing dokumen ke folder `docs/specifications/` setelah diverifikasi.
