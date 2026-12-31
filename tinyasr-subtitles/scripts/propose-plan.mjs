import fs from 'node:fs/promises';
import {cli, options} from './assets.mjs';
import {proposePlan} from './formats.mjs';
await cli(async () => {
  const a = options(process.argv.slice(2), ['--plan', '--transcript', '--narration', '--output']);
  if (Object.keys(a).length !== 4) throw Error('Provide --plan, --transcript, --narration and --output');
  const plan = JSON.parse(await fs.readFile(a['--plan'], 'utf8'));
  const transcript = JSON.parse(await fs.readFile(a['--transcript'], 'utf8'));
  const proposed = proposePlan(plan, transcript, {narration: a['--narration']});
  await fs.writeFile(a['--output'], JSON.stringify(proposed, null, 2) + '\n', {flag: 'wx', mode: 0o600});
  console.log('Proposed plan saved. Review text, real audio sync and brief, then copy timings.json and adopt the plan. Existing plan and QA approvals were not changed.');
});
