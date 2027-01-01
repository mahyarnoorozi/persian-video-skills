"""Create a standalone Canvas episode, preserving existing work."""
import argparse
import json
from pathlib import Path
import shutil

def create(destination):
    base = Path(__file__).resolve().parent
    dest = Path(destination).expanduser().resolve()
    if dest.exists() or (dest.parent / 'خروجی').exists():
        raise ValueError('Choose a fresh episode directory; existing work is protected.')
    names = ('stage.html', 'kit.js', 'art.js', 'scenes.js', 'render.py',
             'OFL.txt', 'Vazirmatn-Black.ttf', 'requirements.txt')
    for name in names:
        if not (base / 'assets' / name).is_file():
            raise ValueError('Missing bundled asset: ' + name)
    dest.mkdir(parents=True)
    for name in names:
        shutil.copy2(base / 'assets' / name, dest / name)
    shutil.copy2(base / 'build.py', dest / 'build.py')
    story = [['روی این دکمه بزن.', 1.5, .45, 0, 'مکث'],
             ['حالا ببین چی شد.', 1.5, .65, 0, 'پایان']]
    (dest / 'story.json').write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding='utf-8')
    return dest

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination')
    args = parser.parse_args()
    try:
        print(create(args.destination))
    except ValueError as error:
        parser.exit(1, str(error) + '\n')
