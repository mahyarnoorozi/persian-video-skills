import {audioChunks} from './audio.mjs';
import {detectLanguage} from './engine.mjs';
import {cli, defaultCache, options} from './assets.mjs';
await cli(async () => {
  const a = options(process.argv.slice(2), ['--input','--cache','--candidates','--audio-stream']);
  if (!a['--input'] || a['--input'] === '-') throw Error('Provide a local file; detection reads up to its first 60 seconds');
  const parts = []; let length = 0;
  for await (const pcm of audioChunks(a['--input'], {maxSeconds: 60, stream: Number(a['--audio-stream'] || 0)})) {parts.push(pcm); length += pcm.length;}
  const audio = new Float32Array(length); let offset = 0;
  for (const p of parts) {audio.set(p, offset); offset += p.length;}
  console.log(JSON.stringify(await detectLanguage({cache: a['--cache'] || defaultCache(), audio, candidates: a['--candidates'] || ''})));
});
