export function validateWords(raw, duration) {
  if (!Array.isArray(raw) || !Number.isFinite(duration) || duration <= 0) throw Error('Invalid transcription');
  const words = raw.filter(w => typeof w.text === 'string' && w.text.trim());
  for (const [i, w] of words.entries()) {
    if (!Number.isFinite(w.start) || !Number.isFinite(w.end) || w.start < 0 || w.end <= w.start ||
        w.end > duration + 0.001 || (i && w.start < words[i - 1].end - 0.00001)) throw Error('Invalid or overlapping word timestamp at ' + i + '; review the raw recognition instead of inventing times');
  }
  return words.map(w => ({text: w.text, start: w.start, end: w.end, ...(w.join ? {join: true} : {})}));
}
export function joinWords(words) {
  return words.map((w, i) => (i && !w.join ? ' ' : '') + w.text).join('');
}
export function captions(words, {maxWords = 7, maxCharacters = 48, maxSeconds = 4, pause = 0.6} = {}) {
  const groups = []; let current = [], start = 0;
  const flush = () => {
    if (current.length) groups.push({id: 'asr-' + (groups.length + 1), text: joinWords(current),
      start: current[0].start, end: current.at(-1).end, speech: [start, start + current.length - 1]});
    current = [];
  };
  for (const [i, w] of words.entries()) {
    const previous = current.at(-1);
    if (current.length && (current.length >= maxWords || joinWords([...current, w]).length > maxCharacters ||
      w.end - current[0].start > maxSeconds || w.start - previous.end >= pause || /[.!?؟。！]$/u.test(previous.text))) flush();
    if (!current.length) start = i;
    current.push(w);
  }
  flush(); return groups;
}
export function timestamp(seconds, separator = '.') {
  const ms = Math.round(seconds * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(Math.floor(ms / 1000) % 60).padStart(2, '0') + separator + String(ms % 1000).padStart(3, '0');
}
function cueText(text, vtt = false) {
  if (typeof text !== 'string' || !text.trim() || /[\r\n]/u.test(text) || text.includes('-->')) throw Error('Invalid subtitle text');
  return vtt ? text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : text;
}
export function subtitleText(segments, format) {
  if (!['srt', 'vtt'].includes(format)) throw Error('Choose srt or vtt');
  return (format === 'vtt' ? 'WEBVTT\n\n' : '') + segments.map((s, i) => {
    if (!(s.start >= 0 && s.end > s.start) || Math.round(s.end * 1000) <= Math.round(s.start * 1000)) throw Error('Invalid subtitle duration');
    return (format === 'srt' ? i + 1 : s.id) + '\n' + timestamp(s.start, format === 'srt' ? ',' : '.') + ' --> ' +
      timestamp(s.end, format === 'srt' ? ',' : '.') + '\n' + cueText(s.text, format === 'vtt') + '\n\n';
  }).join('');
}
export function translatedSegments(segments, translations) {
  if (!translations || Array.isArray(translations) || typeof translations !== 'object') throw Error('Translations must map every cue ID to text');
  const ids = new Set(segments.map(s => s.id));
  if (Object.keys(translations).length !== ids.size || Object.keys(translations).some(id => !ids.has(id))) throw Error('Translation IDs differ from the source subtitles');
  return segments.map(s => ({...s, text: cueText(translations[s.id])}));
}
export function proposePlan(plan, transcript, {narration, timingsPath = 'qa/timings.json'} = {}) {
  if (!narration || !Number.isInteger(plan.frames) || plan.frames <= 1 || !Number.isFinite(plan.fps) || plan.fps <= 0) throw Error('A video plan and a real narration path are required');
  if (transcript.duration > (plan.frames + 1) / plan.fps) throw Error('Speech is longer than the recorded video brief; do not silently retime the project');
  if (!transcript.words.length || !transcript.segments.length) throw Error('No recognized speech to attach');
  const kept = plan.cues.filter(c => c.role !== 'caption'), ids = new Set(kept.map(c => c.id));
  const cues = transcript.segments.map(s => {
    const id = 'tinyasr-' + s.id;
    if (ids.has(id)) throw Error('Caption ID collision');
    const from = Math.round(s.start * plan.fps), to = Math.round(s.end * plan.fps);
    if (from < 0 || to > plan.frames || to <= from) throw Error('Subtitle is shorter than a frame or outside the video; review its segmentation');
    return {id, role: 'caption', text: s.text, from, to, speech: [...s.speech]};
  });
  return {...plan, voice: 'words', narration, alignmentSource: 'TinyASR ASR word estimates; verify by listening before release',
    inputs: [...new Set([...(plan.inputs || []), timingsPath])], cues: [...kept, ...cues]};
}
