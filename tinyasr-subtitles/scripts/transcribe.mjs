import fs from 'node:fs/promises';
import path from 'node:path';
import {audioChunks} from './audio.mjs';
import {openEngine} from './engine.mjs';
import {cli, defaultCache, isMain, manifest, options} from './assets.mjs';
import {captions, joinWords, subtitleText, validateWords} from './formats.mjs';

export async function transcribe({input, output, cache = defaultCache(), model = 'fa', language = 'fa', beam = 4, paragraphs = false, context = {}, audioStream = 0}) {
  if (!input || !output) throw Error('Provide --input local-media and --output new-directory');
  const source = await fs.realpath(input);
  if (!(await fs.stat(source)).isFile()) throw Error('Input must be a local file');
  const destination = path.resolve(output);
  try { await fs.access(destination); throw Error('Choose a NEW output directory; previous work is never overwritten'); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const engine = await openEngine({cache, model, language, beam, paragraphs, context});
  const words = []; let samples = 0;
  try {
    for await (const pcm of audioChunks(source, {stream: audioStream})) {
      samples += pcm.length; words.push(...engine.push(pcm));
    }
    words.push(...engine.finish());
    const duration = samples / 16000, checked = validateWords(words, duration);
    const transcript = {schemaVersion: 1, engine: 'tinyasr', apiVersion: manifest.apiVersion,
      runtimeRevision: manifest.runtimeRevision, modelRevision: manifest.modelRevision, model, language,
      source, sampleRate: 16000, duration, wordTimingSource: 'ASR estimates, not forced alignment or a reviewed transcript',
      reviewRequired: true, paragraphs, contextBiasing: Object.keys(context).length > 0, audioStream, text: joinWords(words), words: checked, rawWords: words, segments: captions(checked)};
    // Commit a complete output bundle atomically. Inference and decoding create no partial deliverable.
    await fs.mkdir(path.dirname(destination), {recursive: true});
    const stage = await fs.mkdtemp(destination + '.partial-');
    try {
      const save = (file, value) => fs.writeFile(path.join(stage, file), value, {flag: 'wx', mode: 0o600});
      await save('transcript.json', JSON.stringify(transcript, null, 2) + '\n');
      await save('transcript.txt', transcript.text + '\n');
      await save('timings.json', JSON.stringify(checked, null, 2) + '\n');
      await save('captions.srt', subtitleText(transcript.segments, 'srt'));
      await save('captions.vtt', subtitleText(transcript.segments, 'vtt'));
      await save('translations.template.json', JSON.stringify(Object.fromEntries(transcript.segments.map(s => [s.id, s.text])), null, 2) + '\n');
      // A concurrent writer must not have created the destination during recognition.
      try { await fs.access(destination); throw Error('Output appeared during recognition; refusing overwrite'); }
      catch (error) { if (error.code !== 'ENOENT') throw error; }
      await fs.rename(stage, destination);
    } finally { await fs.rm(stage, {recursive: true, force: true}); }
    return {directory: destination, words: checked.length, seconds: duration, reviewRequired: true};
  } finally { engine.close(); }
}
if (isMain(import.meta.url)) await cli(async () => {
  const a = options(process.argv.slice(2), ['--input', '--output', '--cache', '--model', '--language', '--beam', '--paragraphs', '--context', '--audio-stream']);
  if (a['--paragraphs'] && !['true', 'false'].includes(a['--paragraphs'])) throw Error('--paragraphs expects true or false');
  const context = a['--context'] ? JSON.parse(await fs.readFile(a['--context'], 'utf8')) : {};
  console.log(JSON.stringify(await transcribe({input: a['--input'], output: a['--output'], cache: a['--cache'],
    paragraphs: a['--paragraphs'] === 'true', context, audioStream: Number(a['--audio-stream'] || 0),
    model: a['--model'], language: a['--language'], beam: a['--beam'] === undefined ? 4 : Number(a['--beam'])})));
});
