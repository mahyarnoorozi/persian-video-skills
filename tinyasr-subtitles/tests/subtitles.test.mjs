import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {captions, joinWords, proposePlan, subtitleText, timestamp, translatedSegments, validateWords} from '../scripts/formats.mjs';
import {digest, installAsset, manifest, options, readAsset, verifyAsset} from '../scripts/assets.mjs';
import {openEngine} from '../scripts/engine.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const words = [
  {text: 'سلام', start: .2, end: .6}, {text: 'دوست', start: .65, end: 1},
  {text: 'من.', start: 1.1, end: 1.5}, {text: 'خوبی؟', start: 2.8, end: 3.4}
];
const data = () => ({duration: 5, language: 'fa', words: structuredClone(words), segments: captions(words)});

test('keep genuine Persian words, punctuation, join and observed times', () => {
  assert.deepEqual(validateWords(words, 5), words);
  assert.equal(joinWords(words), 'سلام دوست من. خوبی؟');
  assert.equal(joinWords([{text: 'آ', start: 0, end: 1}, {text: 'ب', join: true, start: 1, end: 2}]), 'آب');
  for (const bad of [[{...words[0], start: -1}], [{...words[0], end: NaN}], [words[0], {...words[1], start: .3}], [{...words[0], end: 6}]]) {
    assert.throws(() => validateWords(bad, 5));
  }
});
test('segment at real pauses and punctuation with exact source spans', () => {
  const rows = captions(words);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0].speech, [0, 2]);
  assert.equal(rows[0].start, .2); assert.equal(rows[0].end, 1.5);
  assert.deepEqual(rows[1].speech, [3, 3]);
  const limited = captions(words, {maxWords: 1});
  assert.equal(limited.length, 4);
  assert.deepEqual(limited.map(s => s.start), words.map(w => w.start));
  assert.deepEqual(captions([]), []);
});
test('SRT/VTT use media time without reversing Persian or mixing millisecond units', () => {
  const rows = captions(words), srt = subtitleText(rows, 'srt'), vtt = subtitleText(rows, 'vtt');
  assert.match(srt, /00:00:00,200 --> 00:00:01,500/);
  assert.match(srt, /سلام دوست من\./); assert(vtt.startsWith('WEBVTT\n\n'));
  assert.equal(timestamp(3599.9996), '01:00:00.000');
  assert.match(subtitleText([{id: 'x', start: 0, end: 1, text: '<test>&'}], 'vtt'), /&lt;test&gt;&amp;/);
  assert.throws(() => subtitleText([{start: 0, end: 1, text: 'one\n\ntwo'}], 'srt'));
});
test('translation requires every exact ID and preserves source boundaries', () => {
  const source = captions(words), target = translatedSegments(source, {'asr-1': 'Hello my friend.', 'asr-2': 'How are you?'});
  assert.deepEqual(target.map(({text, ...s}) => s), source.map(({text, ...s}) => s));
  assert.equal(source[0].text, 'سلام دوست من.');
  for (const bad of [{}, {'asr-1': 'Hi'}, {'asr-1': '', 'asr-2': 'x'}, {'asr-1': 'x', other: 'y'}]) assert.throws(() => translatedSegments(source, bad));
});
test('proposed plan works with the unmodified timing validator of all twelve kits', async () => {
  let checked = 0;
  for (const directory of await fs.readdir(root)) {
    const file = path.join(root, directory, 'templates/motion.json');
    let plan;
    try { plan = JSON.parse(await fs.readFile(file, 'utf8')); } catch { continue; }
    const {prepare} = await import(new URL('../../' + directory + '/video-qa/checks.mjs', import.meta.url));
    const before = structuredClone(plan), next = proposePlan(plan, data(), {narration: 'public/voice.wav'});
    prepare(next, words); checked++;
    assert.deepEqual(plan, before);
    assert.deepEqual(next.beats, before.beats);
    assert.deepEqual(next.cues.filter(c => c.role !== 'caption'), before.cues.filter(c => c.role !== 'caption'));
    assert.equal(next.voice, 'words'); assert.equal(next.narration, 'public/voice.wav');
    assert(!('visual' in next));
  }
  assert.equal(checked, 12);
});
test('refuse narration longer than the brief and empty speech', () => {
  const plan = {fps: 30, frames: 180, cues: []};
  assert.throws(() => proposePlan(plan, {...data(), duration: 10}, {narration: 'voice.wav'}));
  assert.throws(() => proposePlan(plan, {...data(), words: []}, {narration: 'voice.wav'}));
  assert.throws(() => proposePlan(plan, data()));
});
test('corrupt or missing offline assets never trigger a network request', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'tinyasr-assets-'));
  const previous = globalThis.fetch;
  globalThis.fetch = () => { throw Error('NETWORK MUST NOT BE USED'); };
  try {
    await assert.rejects(readAsset(directory, manifest.runtime), /Missing offline asset/);
    await assert.rejects(openEngine({cache: directory}), /Missing offline asset/);
    await fs.writeFile(path.join(directory, manifest.runtime.file), 'corrupt');
    await assert.rejects(installAsset(directory, manifest.runtime), /integrity mismatch/);
    await assert.rejects(openEngine({cache: directory, language: 'en', model: 'fa'}), /not supported/);
  } finally { globalThis.fetch = previous; await fs.rm(directory, {recursive: true, force: true}); }
});
test('pin byte length and SHA-256 before accepting an asset', () => {
  const bytes = Buffer.from('synthetic test data'), asset = {file: 'x', bytes: bytes.length, sha256: digest(bytes)};
  assert.equal(verifyAsset(bytes, asset), bytes);
  assert.throws(() => verifyAsset(Buffer.from('wrong'), asset));
  assert.throws(() => options(['--language'], ['--language']));
  assert.throws(() => options(['--secret', 'x'], ['--language']));
});
test('CLI missing input and missing assets fail without creating output', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'tinyasr-cli-'));
  try {
    const source = path.join(directory, 'source.bin'); await fs.writeFile(source, 'test');
    const output = path.join(directory, 'result');
    const run = spawnSync(process.execPath, [fileURLToPath(new URL('../scripts/transcribe.mjs', import.meta.url)), '--input', source, '--output', output, '--cache', directory], {encoding: 'utf8'});
    assert.equal(run.status, 1); assert.match(run.stderr, /Missing offline asset/);
    await assert.rejects(fs.access(output));
  } finally { await fs.rm(directory, {recursive: true, force: true}); }
});

test('ASR captions preserve full-bleed briefs and geometry for all twelve kits',async()=>{
 let checked=0;
 for(const directory of await fs.readdir(root)){
  let template;try{template=JSON.parse(await fs.readFile(path.join(root,directory,'templates/motion.json'),'utf8'));}catch{continue;}
  const {normalize,projectPlan,checkBrief}=await import(new URL('../../'+directory+'/scripts/brief.mjs',import.meta.url));
  const {prepare}=await import(new URL('../../'+directory+'/video-qa/checks.mjs',import.meta.url));
  const brief=normalize({topic:'آزمون اتصال زیرنویس',width:1920,height:1080,seconds:6,fps:30,language:'fa-IR',audio:'provided',captions:true},true);
  const plan=projectPlan(template,brief),before=structuredClone(plan),next=proposePlan(plan,data(),{narration:'public/voice.wav'});
  assert.equal(next.framing,'fullbleed');assert.deepEqual(next.beats,before.beats);assert.deepEqual(plan,before);
  checkBrief({...brief,mode:'project'},next,template);prepare(next,words);checked++;
 }
 assert.equal(checked,12);
});
