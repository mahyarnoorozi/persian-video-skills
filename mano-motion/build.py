"""Build provisional timing, subtitles and a non-musical click effect."""
from pathlib import Path
import json
import math
import struct
import wave

def stamp(t):
    h, ms = divmod(round(t * 1000), 3600000)
    m, ms = divmod(ms, 60000)
    return f'{h:02}:{m:02}:{ms//1000:02},{ms%1000:03}'

def timing(story):
    if not isinstance(story, list) or not story:
        raise ValueError('Story must contain at least one row.')
    rows, caps, frame, fps = [], [], 8, 24
    for item in story:
        if not isinstance(item, list) or len(item) != 5:
            raise ValueError('Each row needs text, duration, gap, split, rest.')
        text, duration, gap, split, rest = item
        if not isinstance(text, str) or not text.strip() or '\n' in text or '-->' in text:
            raise ValueError('Invalid subtitle text.')
        if any(type(x) not in (int, float) or not math.isfinite(x) for x in (duration, gap)) or duration < .4 or gap < 0:
            raise ValueError('Invalid duration or gap.')
        words = text.split()
        if type(split) is not int or not 0 <= split < len(words) or not isinstance(rest, str):
            raise ValueError('Invalid split or rest.')
        start = frame / fps
        frame += round(duration * fps)
        end = frame / fps
        frame += round(gap * fps)
        rows.append(dict(text=text, start=start, end=end, rest=rest))
        if split:
            cut = round(fps * (start + (end-start)*split/len(words))) / fps
            if not start < cut < end:
                raise ValueError('Subtitle split is shorter than one frame.')
            caps.extend([dict(text=' '.join(words[:split]), start=start, end=cut),
                         dict(text=' '.join(words[split:]), start=cut, end=end)])
        else:
            caps.append(dict(text=text, start=start, end=end))
    return dict(rows=rows, caps=caps, calls=[], fps=fps, frames=frame, duration=frame/fps)

def build(root):
    data = timing(json.loads((root/'story.json').read_text(encoding='utf-8')))
    out = root.parent/'خروجی'
    out.mkdir(exist_ok=True)
    (root/'timing.json').write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')
    (out/'روایت.srt').write_text(''.join(f"{i+1}\n{stamp(q['start'])} --> {stamp(q['end'])}\n{q['text']}\n\n" for i,q in enumerate(data['caps'])), encoding='utf-8-sig')
    sr = 48000
    audio = bytearray(data['frames']*(sr//data['fps'])*4)
    first = data['rows'][0]
    at = round((first['start']+.9*(first['end']-first['start']))*sr)
    for i in range(min(round(.1*sr), len(audio)//4-at)):
        s = i/sr
        v = round(4100*math.exp(-58*s)*math.sin(math.tau*870*s))
        struct.pack_into('<hh', audio, 4*(at+i), v, v)
    with wave.open(str(out/'افکت‌ها.wav'),'wb') as w:
        w.setparams((2,2,sr,0,'NONE',''))
        w.writeframes(audio)
    return data

if __name__ == '__main__':
    build(Path(__file__).resolve().parent)
