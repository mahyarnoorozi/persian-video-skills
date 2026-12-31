import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

export const manifest = JSON.parse(await fs.readFile(new URL('../assets.json', import.meta.url), 'utf8'));
export const defaultCache = () => process.env.TINYASR_CACHE || path.join(os.homedir(), '.cache', 'persian-video-skills', 'tinyasr', manifest.runtimeRevision);
export const digest = bytes => createHash('sha256').update(bytes).digest('hex');
export function verifyAsset(bytes, asset) {
  if (bytes.length !== asset.bytes || digest(bytes) !== asset.sha256) throw Error('Asset integrity mismatch: ' + asset.file);
  return bytes;
}
export async function readAsset(cache, asset) {
  try { return verifyAsset(await fs.readFile(path.join(cache, asset.file)), asset); }
  catch (error) {
    if (error.code === 'ENOENT') throw Error('Missing offline asset ' + asset.file + '. Run setup.mjs explicitly first; transcription never downloads files.');
    throw error;
  }
}
export async function installAsset(cache, asset) {
  try { await readAsset(cache, asset); return {file: asset.file, cached: true}; }
  catch (error) { if (!error.message.startsWith('Missing offline asset')) throw error; }
  const response = await fetch(asset.url, {signal: AbortSignal.timeout(180000)});
  if (!response.ok) throw Error('Download failed (' + response.status + '): ' + asset.file);
  const chunks = []; let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > asset.bytes) throw Error('Download exceeds declared size: ' + asset.file);
    chunks.push(chunk);
  }
  const bytes = verifyAsset(Buffer.concat(chunks), asset);
  await fs.mkdir(cache, {recursive: true});
  const temporary = path.join(cache, asset.file + '.' + process.pid + '.partial');
  try { await fs.writeFile(temporary, bytes, {flag: 'wx'}); await fs.rename(temporary, path.join(cache, asset.file)); }
  finally { await fs.rm(temporary, {force: true}); }
  return {file: asset.file, cached: false, bytes: bytes.length};
}
export function options(argv, allowed) {
  const result = {};
  for (let i = 0; i < argv.length; i++) {
    const name = argv[i];
    if (!allowed.includes(name) || result[name] !== undefined) throw Error('Unknown or repeated option: ' + name);
    if (i + 1 === argv.length || argv[i + 1].startsWith('--')) throw Error('Missing value for ' + name);
    result[name] = argv[++i];
  }
  return result;
}
export function isMain(url) { return process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(url); }
export async function cli(run) { try { await run(); } catch (error) { console.error('STOP:', error.message); process.exitCode = 1; } }
