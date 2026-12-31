import {cli, defaultCache, installAsset, manifest, options} from './assets.mjs';
await cli(async () => {
  const a = options(process.argv.slice(2), ['--cache', '--model', '--extras']);
  const model = a['--model'] || 'fa', asset = manifest.models[model];
  if (!asset) throw Error('Unknown model; choose a key in assets.json: ' + Object.keys(manifest.models).join(', '));
  const extras = a['--extras'] ? a['--extras'].split(',') : [];
  if (extras.some(k => !['lid','paragraph'].includes(k))) throw Error('Choose --extras lid,paragraph');
  const cache = a['--cache'] || defaultCache();
  for (const file of [manifest.runtime, manifest.vad, asset, ...extras.map(k => manifest[k])]) console.log(JSON.stringify(await installAsset(cache, file)));
  console.log('Offline assets ready: ' + cache);
});
