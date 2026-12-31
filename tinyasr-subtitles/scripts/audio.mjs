import fs from 'node:fs/promises';
import {spawn} from 'node:child_process';

// Local files or explicitly piped mono f32le/16kHz PCM. No microphone or network access.
export async function* audioChunks(input, {stream = 0, block = 80000, maxSeconds} = {}) {
  if (!Number.isInteger(stream) || stream < 0) throw Error('Audio stream must be a nonnegative integer');
  if (!Number.isInteger(block) || block < 1 || block > 80000) throw Error('Invalid PCM block size');
  let decoder, done, processError, diagnostics = '', readable = process.stdin;
  if (input !== '-') {
    const source = await fs.realpath(input);
    if (!(await fs.stat(source)).isFile()) throw Error('Input must be a local file');
    decoder = spawn('ffmpeg', ['-nostdin', '-v', 'error', '-protocol_whitelist', 'file,pipe', '-copyts', '-start_at_zero', '-i', source,
      '-map', '0:a:' + stream, '-vn', ...(maxSeconds ? ['-t', String(maxSeconds)] : []),
      '-af', 'aresample=16000:async=1:first_pts=0', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_f32le', '-f', 'f32le', 'pipe:1'], {stdio: ['ignore', 'pipe', 'pipe']});
    done = new Promise(resolve => {decoder.once('error', e => {processError = e; resolve(null);}); decoder.once('close', resolve);});
    decoder.stderr.on('data', b => {diagnostics = (diagnostics + b.toString()).slice(-8000);});
    readable = decoder.stdout;
  }
  let pending = Buffer.alloc(0), count = 0;
  const convert = bytes => {
    const pcm = new Float32Array(bytes.length / 4);
    for (let i = 0; i < pcm.length; i++) pcm[i] = bytes.readFloatLE(i * 4);
    count += pcm.length; return pcm;
  };
  try {
    for await (const chunk of readable) {
      pending = Buffer.concat([pending, chunk]);
      while (pending.length >= block * 4) {yield convert(pending.subarray(0, block * 4)); pending = pending.subarray(block * 4);}
    }
    if (decoder) {
      const code = await done;
      if (processError) throw Error('Could not start FFmpeg: ' + processError.message);
      if (code !== 0) throw Error('FFmpeg audio decode failed: ' + diagnostics.trim());
    }
    if (pending.length % 4) throw Error('Truncated float audio');
    if (pending.length) yield convert(pending);
    if (!count) throw Error('Input has no decoded audio');
  } finally {if (decoder && decoder.exitCode === null) decoder.kill();}
}
