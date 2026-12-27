import 'dotenv/config';

const bool = (v) => v === 'true' || v === '1';

export function loadConfig(env = process.env) {
  const supabaseUrl = env.SUPABASE_URL?.trim() || '';
  const supabaseKey = env.SUPABASE_PUBLISHABLE_KEY?.trim() || '';
  if (/^sb_secret_/.test(supabaseKey)) throw new Error('SUPABASE_PUBLISHABLE_KEY contains a secret key. It is sent to browsers; use the publishable key.');
  if (Boolean(supabaseUrl) !== Boolean(supabaseKey)) throw new Error('Set both SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY, or neither.');
  const config = {
    port: Number(env.PORT) || 3000,
    production: env.NODE_ENV === 'production',
    trustProxy: Number(env.TRUST_PROXY) || 0,
    supabaseUrl, supabaseKey,
    openaiKey: env.OPENAI_API_KEY?.trim() || '',
    openaiBaseUrl: env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1',
    realtimeModel: env.OPENAI_REALTIME_MODEL?.trim() || 'gpt-realtime-2.1',
    transcriptionModel: env.OPENAI_TRANSCRIPTION_MODEL?.trim() || 'gpt-live-transcribe',
    textModel: env.OPENAI_TEXT_MODEL?.trim() || 'gpt-4o-mini',
    sessionsPerHour: Number(env.REALTIME_SESSIONS_PER_HOUR) || 20,
    allowDemo: bool(env.ALLOW_DEMO),
    allowUnauthenticatedAi: bool(env.ALLOW_UNAUTHENTICATED_AI),
  };
  config.demoAuth = !config.supabaseUrl;
  config.demoVoice = !config.openaiKey;
  if (config.production && config.demoAuth && !config.allowDemo) {
    throw new Error('Production without Supabase is refused. Configure Supabase, or set ALLOW_DEMO=true for a public demo.');
  }
  if (config.demoAuth && !config.demoVoice && (config.production || !config.allowUnauthenticatedAi)) {
    throw new Error('OPENAI_API_KEY without Supabase would let anyone spend your credit. Configure Supabase (or, for local development only, set ALLOW_UNAUTHENTICATED_AI=true).');
  }
  return config;
}
