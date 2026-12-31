import fs from 'node:fs/promises';
import {once} from 'node:events';
import {openEngine} from './engine.mjs';
import {audioChunks} from './audio.mjs';
import {cli, defaultCache, options} from './assets.mjs';
await cli(async () => {
  const a = options(process.argv.slice(2), ['--input', '--cache', '--model', '--language', '--beam', '--context', '--paragraphs', '--audio-stream', '--low-cpu']);
  if (!a['--input']) throw Error('Provide --input local-media or - for piped mono f32le 16kHz PCM');
  for (const key of ['--paragraphs', '--low-cpu']) if (a[key] && !['true','false'].includes(a[key])) throw Error(key + ' expects true or false');
  const engine = await openEngine({cache: a['--cache'] || defaultCache(), model: a['--model'] || 'fa', language: a['--language'] || 'fa',
    beam: Number(a['--beam'] || 4), mode: 'stream', paragraphs: a['--paragraphs'] === 'true', lowCpu: a['--low-cpu'] === 'true',
    context: a['--context'] ? JSON.parse(await fs.readFile(a['--context'], 'utf8')) : {}});
  const emit = async events => {for (const event of events) if (!process.stdout.write(JSON.stringify(event) + '\n')) await once(process.stdout, 'drain');};
  try {
    for await (const pcm of audioChunks(a['--input'], {block: 1600, stream: Number(a['--audio-stream'] || 0)})) await emit(engine.push(pcm));
    await emit(engine.finish());
  } finally {engine.close();}
});
