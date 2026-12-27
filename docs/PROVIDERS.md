# Penyedia dan dokumentasi resmi

Diperiksa Desember 2026. API berubah; cek ulang sebelum deploy.

| Dipakai | Dokumentasi |
|---|---|
| `POST /v1/realtime/calls` (unified interface), data channel `oai-events` | https://developers.openai.com/api/docs/guides/voice-webrtc |
| `session.update`, function calling, interupsi WebRTC | https://developers.openai.com/api/docs/guides/realtime-conversations |
| `semantic_vad` | https://developers.openai.com/api/docs/guides/realtime-vad |
| `gpt-live-transcribe`, `languages` | https://developers.openai.com/api/docs/guides/realtime-transcription |
| Responses API + structured output | https://developers.openai.com/api/docs/guides/structured-outputs |
| Supabase Auth dan JWT | https://supabase.com/docs/guides/auth/jwts |
| Row Level Security | https://supabase.com/docs/guides/database/postgres/row-level-security |

Yang perlu diverifikasi dengan kunci asli: opsi `audio.output.speed`, daftar suara selain `marin`, dan kombinasi `gpt-live-transcribe` dengan `semantic_vad` dalam sesi speech-to-speech (dokumen transkripsi membahas sesi khusus transkripsi).
