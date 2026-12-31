// Opt in with local, authorized speech. No audio/transcript fixture is published.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {openEngine, detectLanguage} from '../scripts/engine.mjs';
import {audioChunks} from '../scripts/audio.mjs';
import {transcribe} from '../scripts/transcribe.mjs';
import {validateWords} from '../scripts/formats.mjs';
const source = process.env.ASR_TEST_AUDIO, cache = process.env.TINYASR_CACHE;
const enabled = Boolean(source && cache), real = (name, fn) => test(name, {skip: !enabled}, fn);
async function collect(file, opts) {
  const chunks = []; let size = 0;
  for await (const pcm of audioChunks(file, opts)) {chunks.push(pcm); size += pcm.length;}
  const audio = new Float32Array(size); let offset = 0;
  for (const p of chunks) {audio.set(p, offset); offset += p.length;}
  return audio;
}
real('real offline file ASR writes parseable bundles; source and previous output stay intact', async () => {
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'tinyasr-real-test-'));
  const before = await fs.stat(source), previous = globalThis.fetch;
  globalThis.fetch = () => {throw Error('NETWORK FORBIDDEN DURING INFERENCE');};
  try {
    const output = path.join(folder, 'bundle');
    const result = await transcribe({input: source, output, cache, paragraphs: true, context: {title: 'OpenCode'}});
    assert(result.words > 20);
    const data = JSON.parse(await fs.readFile(path.join(output, 'transcript.json'), 'utf8'));
    validateWords(data.words, data.duration);
    assert.match(data.text, /[\u0600-\u06ff]/u);
    assert((await fs.readFile(path.join(output, 'captions.srt'), 'utf8')).includes('-->'));
    assert((await fs.readFile(path.join(output, 'captions.vtt'), 'utf8')).startsWith('WEBVTT'));
    assert.deepEqual(JSON.parse(await fs.readFile(path.join(output, 'timings.json'), 'utf8')), data.words);
    await assert.rejects(transcribe({input: source, output, cache}), /NEW output/);
    const after = await fs.stat(source); assert.equal(after.size, before.size); assert.equal(after.mtimeMs, before.mtimeMs);
  } finally {globalThis.fetch = previous; await fs.rm(folder, {recursive: true, force: true});}
});
real('real live engine yields replaceable partials and committed words; closes safely', async () => {
  const engine = await openEngine({cache, mode: 'stream', paragraphs: true, lowCpu: true, context: {caption: 'OpenCode'}});
  const events = [];
  try {
    for await (const pcm of audioChunks(source, {block: 1600})) events.push(...engine.push(pcm));
    events.push(...engine.finish());
    assert(events.some(e => e.type === 'partial'));
    assert(events.some(e => e.type === 'commit' && e.words.length));
    assert(events.every(e => ['partial','commit','eou','replace'].includes(e.type)));
    assert.throws(() => engine.push(new Float32Array(1600)), /finished/);
  } finally {engine.close(); engine.close();}
});
real('real tinylid recognizes Persian and does not invent a language for silence', async () => {
  const audio = await collect(source, {maxSeconds: 15});
  const found = await detectLanguage({cache, audio, candidates: 'fa,en'});
  assert.equal(found.language, 'fa'); assert(found.confidence > .5);
  const silent = await detectLanguage({cache, audio: new Float32Array(16000 * 3), candidates: 'fa,en'});
  assert.equal(silent.language, null); assert.equal(silent.speechDetected, false);
});
real('real file engine returns no words for silence and refuses invalid PCM', async () => {
  const engine = await openEngine({cache});
  try {
    assert.throws(() => engine.push(new Float32Array([NaN])), /PCM/);
    assert.throws(() => engine.push(new Float32Array([2])), /PCM/);
    assert.deepEqual([...engine.push(new Float32Array(48000)), ...engine.finish()], []);
  } finally {engine.close();}
});
real('video without audio fails cleanly with no output bundle', async () => {
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'tinyasr-noaudio-'));
  try {
    const input = path.join(folder, 'silent.mp4'), output = path.join(folder, 'result');
    const made = spawnSync('ffmpeg', ['-v','error','-f','lavfi','-i','color=s=32x32:d=1','-an','-c:v','libx264', input]);
    assert.equal(made.status, 0);
    await assert.rejects(transcribe({input, output, cache}), /audio decode failed/);
    await assert.rejects(fs.access(output));
  } finally {await fs.rm(folder, {recursive: true, force: true});}
});
real('audio decoding preserves a delayed audio stream on the video timeline', async () => {
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'tinyasr-offset-'));
  try {
    const input = path.join(folder, 'offset.mp4');
    const made = spawnSync('ffmpeg', ['-v','error','-itsoffset','2','-i',source,'-f','lavfi','-i','color=s=32x32:d=6:r=10',
      '-map','1:v:0','-map','0:a:0','-t','6','-c:v','libx264','-c:a','aac',input]);
    assert.equal(made.status,0);
    const audio = await collect(input);
    assert(Math.abs(audio.length / 16000 - 6) < .1);
    assert(Math.max(...audio.subarray(0, 30000).map(Math.abs)) < 1e-6);
    assert(audio.subarray(33000).some(v => Math.abs(v) > .01));
  } finally {await fs.rm(folder, {recursive:true,force:true});}
});
