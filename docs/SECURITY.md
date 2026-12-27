# Keamanan dan privasi

- API key AI hanya di server. Tidak ada secret/service_role key Supabase sama sekali.
- Setiap query memakai JWT pengguna sehingga RLS berlaku; `anon` tidak punya hak akses tabel.
- Validasi skema (zod) di semua input, batas ukuran body, rate limit per IP dan per pengguna.
- CSP ketat (tanpa skrip inline/CDN), teks pengguna selalu dirender sebagai teks.
- Memori ditaruh dalam instruksi sebagai data berpagar; nomor kartu/identitas/kata sandi ditolak dengan filter pola (tidak sempurna).
- Audio dan transkrip penuh tidak disimpan di database. Keduanya diproses penyedia AI sesuai kebijakan mereka; ringkasan diminta dengan `store: false`.
- Instruksi sesi dapat diubah oleh pengguna di browsernya sendiri lewat data channel. Ini hanya memengaruhi sesinya, tetapi jangan menaruh rahasia di instruksi.
- Sebelum dibuka ke publik: tulis kebijakan privasi (termasuk ketentuan untuk anak) dan pasang batas biaya.
