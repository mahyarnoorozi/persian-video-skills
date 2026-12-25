import plan from '../qa/plan.json';
if(plan.beats[0].id==='hormuz' && !plan.beats[0].template) import('./hormuz.js'); else import('./standard.js');
