import {gunzipSync} from 'node:zlib';
import {performance} from 'node:perf_hooks';
import {manifest, readAsset} from './assets.mjs';

async function runtime(cache) {
  const wasm = await readAsset(cache, manifest.runtime);
  const {instance} = await WebAssembly.instantiate(wasm, {env: {now: () => performance.now() / 1000}});
  const x = instance.exports;
  if (x.tinyasr_version() !== manifest.apiVersion) throw Error('Unsupported TinyASR API version');
  const allocations = new Map();
  const alloc = size => {
    const p = x.tinyasr_alloc(size);
    if (!p) throw Error('TinyASR allocation failed');
    allocations.set(p, size); return p;
  };
  const free = p => { if (allocations.has(p)) { x.tinyasr_dealloc(p, allocations.get(p)); allocations.delete(p); } };
  const put = data => { const p = alloc(data.length); new Uint8Array(x.memory.buffer).set(data, p); return p; };
  const string = value => {
    if (typeof value !== 'string' || value.includes('\0')) throw Error('Expected text without NUL');
    return put(new TextEncoder().encode(value + '\0'));
  };
  const text = p => {
    if (!p) throw Error('Missing TinyASR result');
    const memory = new Uint8Array(x.memory.buffer), end = memory.indexOf(0, p);
    if (end < p) throw Error('Invalid TinyASR string');
    return new TextDecoder('utf-8', {fatal: true}).decode(memory.subarray(p, end));
  };
  const pcm = data => {
    if (!(data instanceof Float32Array) || !data.length || data.some(v => !Number.isFinite(v) || Math.abs(v) > 1)) throw Error('Expected nonempty finite mono float PCM in [-1,1]');
    const p = alloc(data.byteLength); new Float32Array(x.memory.buffer, p, data.length).set(data); return p;
  };
  const compressed = async asset => gunzipSync(await readAsset(cache, asset), {maxOutputLength: 256 * 1024 * 1024});
  return {x, alloc, free, put, string, text, pcm, compressed, close() {for (const p of [...allocations.keys()]) free(p);}};
}

export async function openEngine({cache, model = 'fa', language = 'fa', beam = 4, mode = 'file', paragraphs = false, context = {}, lowCpu = false}) {
  const asset = manifest.models[model];
  if (!asset || !asset.languages.includes(language)) throw Error('Language is not supported by the selected model; see assets.json');
  if (!['file', 'stream'].includes(mode)) throw Error('Choose file or stream mode');
  if (!Number.isInteger(beam) || beam < 1 || beam > 16) throw Error('Beam must be an integer from 1 to 16');
  const r = await runtime(cache), {x, alloc, free, put, string, text} = r;
  let models = 0, handle = 0, finished = false, closed = false;
  const prefix = mode === 'file' ? 'tinyasr_file_' : 'tinyasr_session_';
  const close = () => {
    if (closed) return; closed = true;
    if (handle) x[prefix + 'free'](handle);
    if (models) x.tinyasr_free(models);
    r.close();
  };
  try {
    const audio = await r.compressed(asset), vad = await r.compressed(manifest.vad);
    const ap = put(audio), vp = put(vad), err = alloc(1024);
    new Uint8Array(x.memory.buffer).fill(0, err, err + 1024);
    models = x.tinyasr_load(ap, audio.length, vp, vad.length, err, 1024); free(ap); free(vp);
    if (!models) throw Error(text(err) || 'TinyASR model load failed');
    if (paragraphs) {
      const para = await r.compressed(manifest.paragraph), pp = put(para);
      const ok = x.tinyasr_set_para(models, pp, para.length, err, 1024); free(pp);
      if (!ok) throw Error(text(err) || 'Tinypar load failed');
    }
    const lp = string(language);
    handle = mode === 'file' ? x.tinyasr_file_new(models, lp, beam, err, 1024) :
      x.tinyasr_session_new(models, lp, x.tinyasr_clock(), beam, lowCpu ? 1 : 0, err, 1024);
    free(lp);
    if (!handle) throw Error(text(err) || 'TinyASR recognition initialization failed');
    free(err);
    const contextPointers = ['title', 'description', 'caption'].map(k => string(context[k] || ''));
    const score = context.score ?? 1.5;
    if (!Number.isFinite(score) || score <= 0) throw Error('Context score must be positive');
    x[prefix + 'set_context'](handle, ...contextPointers, score); contextPointers.forEach(free);
    const drain = () => {
      const words = [];
      for (let p; (p = x.tinyasr_file_next(handle));) words.push(...JSON.parse(text(p)));
      return words;
    };
    return {
      push(data) {
        if (closed || finished) throw Error('Recognition has already finished');
        const p = r.pcm(data);
        try {
          const result = x[prefix + 'push'](handle, p, data.length);
          return mode === 'file' ? drain() : JSON.parse(text(result));
        } finally { free(p); }
      },
      finish() {
        if (closed || finished) throw Error('Recognition has already finished');
        finished = true; const result = x[prefix + 'finish'](handle);
        return mode === 'file' ? drain() : JSON.parse(text(result));
      },
      progress() { return mode === 'file' ? {fraction: x.tinyasr_file_progress(handle), seconds: x.tinyasr_file_position(handle)} : null; },
      close
    };
  } catch (error) { close(); throw error; }
}

export async function detectLanguage({cache, audio, candidates = ''}) {
  const r = await runtime(cache), {x, put, alloc, free, text, string} = r;
  let lid = 0;
  try {
    const bytes = await r.compressed(manifest.lid), p = put(bytes);
    lid = x.tinylid_load(p, bytes.length); free(p);
    if (!lid) throw Error('Tinylid load failed');
    const vad = await r.compressed(manifest.vad), vp = put(vad);
    const status = x.tinylid_set_vad(lid, vp, vad.length); free(vp);
    if (status !== 0) throw Error('Tinylid VAD load failed');
    const pcm = r.pcm(audio), cp = string(candidates), out = alloc(64), probability = alloc(4);
    const code = x.tinylid_detect(lid, pcm, audio.length, cp, out, 64, probability);
    if (code < 0) throw Error('Language detection failed');
    const language = text(out), confidence = new Float32Array(x.memory.buffer, probability, 1)[0];
    return {language: code === 1 ? language : null, confidence: code === 1 ? confidence : null,
      speechDetected: code === 1, candidates: candidates || 'all', reviewRequired: true};
  } finally { if (lid) x.tinylid_free(lid); r.close(); }
}
