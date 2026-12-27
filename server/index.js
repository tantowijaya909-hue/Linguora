import { loadConfig } from './config.js';
import { createApp } from './app.js';

const config = loadConfig();
createApp(config).listen(config.port, () => {
  console.log(`LINGUORA di http://localhost:${config.port}`);
  if (config.demoAuth) console.log('  DEMO: tanpa Supabase, data hanya di memori server.');
  if (config.demoVoice) console.log('  DEMO: tanpa OPENAI_API_KEY, balasan berasal dari skrip, bukan AI.');
});
