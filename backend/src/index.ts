import 'dotenv/config';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { warmUpTranscription } from './services/whisper.service.js';

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
  console.log(`Environment: ${env.NODE_ENV}`);
  // Pre-load the local Whisper model in the background so the first
  // transcription request doesn't pay the model-load cost.
  void warmUpTranscription();
});
