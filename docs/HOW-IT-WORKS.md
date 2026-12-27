# Cara kerja

## Percakapan suara (mode AI)
1. Browser membuat `RTCPeerConnection`, menambahkan mikrofon, membuka data channel `oai-events`.
2. SDP offer dikirim ke `POST /api/realtime/session`. Server menambahkan instruksi karakter, suara, deteksi giliran, dan API key, lalu meneruskan ke penyedia.
3. Audio mengalir langsung antara browser dan penyedia. Interupsi ditangani server penyedia (`semantic_vad`, `interrupt_response`).
4. Tiap ucapan yang ditranskripsi dikirim ke `POST /api/turn`; server memperbarui humor dan level, lalu browser menerapkan instruksi baru dengan `session.update`.
5. Koneksi putus dicoba sambung ulang tiga kali dengan ringkasan giliran terakhir. Sesi berhenti setelah 5 menit tanpa suara.

## Adaptive Humor System (`shared/humor.js`)
- Tujuh gaya, masing-masing menyimpan bukti positif dan negatif. Diam tidak dihitung sebagai suka.
- Keluhan berbobot lebih besar daripada pujian, menurunkan "comfort", dan memicu jeda serius.
- Tanda sedih atau stres mematikan candaan untuk beberapa giliran.
- Pengaturan pengguna selalu menang; adaptasi hanya boleh melunakkan, tidak pernah menaikkan intensitas di atas pilihan pengguna.

## Pembelajaran (`shared/learning.js`)
Mulai 10% bahasa target. Porsi naik paling banyak 5 poin per giliran mengikuti apa yang benar-benar dipakai pengguna, dan turun 15 poin saat pengguna bingung.

## Memori
Mati sampai pengguna menyetujuinya saat berkenalan. Fakta pribadi disimpan hanya setelah disetujui satu per satu. Ringkasan, perkembangan, dan selera humor disimpan selama memori aktif.
