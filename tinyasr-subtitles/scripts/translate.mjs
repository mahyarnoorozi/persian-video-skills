import fs from 'node:fs/promises';
import {cli, options} from './assets.mjs';
import {subtitleText, translatedSegments} from './formats.mjs';
await cli(async () => {
  const a = options(process.argv.slice(2), ['--transcript', '--translations', '--language', '--output']);
  if (Object.values(a).length !== 4 || !/^[a-z]{2,3}(?:-[A-Za-z0-9]+)*$/.test(a['--language'])) throw Error('Provide --transcript, --translations, --language and --output');
  const original = JSON.parse(await fs.readFile(a['--transcript'], 'utf8'));
  const translations = JSON.parse(await fs.readFile(a['--translations'], 'utf8'));
  const segments = translatedSegments(original.segments, translations);
  const prefix = a['--output'];
  // Translation text comes from the user's selected translator. This command makes no network or model call.
  const files = [[prefix + '.srt', subtitleText(segments, 'srt')], [prefix + '.vtt', subtitleText(segments, 'vtt')],
    [prefix + '.json', JSON.stringify({schemaVersion: 1, language: a['--language'], sourceLanguage: original.language,
      translated: true, reviewRequired: true, segments}, null, 2) + '\n']];
  for (const [name] of files) {
    try { await fs.access(name); throw Error('Output already exists: ' + name); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  for (const [name, value] of files) await fs.writeFile(name, value, {flag: 'wx', mode: 0o600});
  console.log('Translated subtitles saved; source word timestamps were preserved. Review the translation before delivery.');
});
