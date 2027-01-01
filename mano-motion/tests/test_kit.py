import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
import wave

ROOT = Path(__file__).resolve().parents[1]
def load(name):
    spec = importlib.util.spec_from_file_location(name, ROOT/(name+'.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

new, build = load('new'), load('build')

class KitTests(unittest.TestCase):
    def test_portable_project_build_and_audio_length(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest = new.create(Path(tmp)/'قسمت تازه'/'motion')
            data = build.build(dest)
            self.assertGreater(data['frames'], 0)
            self.assertEqual(data['duration'], data['frames']/24)
            self.assertTrue((dest/'Vazirmatn-Black.ttf').is_file())
            self.assertTrue((dest/'scenes.js').is_file())
            with wave.open(str(dest.parent/'خروجی'/'افکت‌ها.wav')) as audio:
                self.assertEqual(audio.getnframes()/audio.getframerate(), data['duration'])
            self.assertIn('-->', (dest.parent/'خروجی'/'روایت.srt').read_text(encoding='utf-8-sig'))

    def test_existing_project_and_sibling_outputs_are_preserved(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest = new.create(Path(tmp)/'motion')
            before = (dest/'story.json').read_bytes()
            with self.assertRaises(ValueError): new.create(dest)
            self.assertEqual((dest/'story.json').read_bytes(), before)
            build.build(dest)
            with self.assertRaises(ValueError): new.create(Path(tmp)/'other')
            self.assertFalse((Path(tmp)/'other').exists())

    def test_invalid_story_never_writes_outputs(self):
        for story in [[], [['x', float('nan'), 0, 0, '']], [['x', .4, -1, 0, '']],
                      [['x', .4, 0, 1, '']], [['x', .4, 0, True, '']], [['x\ny', 1, 0, 0, '']]]:
            with self.subTest(story=story), tempfile.TemporaryDirectory() as tmp:
                dest = Path(tmp)/'motion'; dest.mkdir()
                (dest/'story.json').write_text(json.dumps(story))
                with self.assertRaises(ValueError): build.build(dest)
                self.assertFalse((dest/'timing.json').exists())
                self.assertFalse((dest.parent/'خروجی').exists())

    def test_split_caps_keep_row_boundaries_and_pauses(self):
        data = build.timing([['یک دو سه چهار', 2, .5, 2, 'مکث'], ['تمام شد', 1, 0, 0, 'پایان']])
        self.assertEqual(len(data['caps']), 3)
        self.assertEqual(data['caps'][0]['end'], data['caps'][1]['start'])
        self.assertEqual(data['caps'][1]['end'], data['rows'][0]['end'])
        self.assertEqual(data['rows'][1]['start']-data['rows'][0]['end'], .5)
        self.assertEqual(build.stamp(3661.123), '01:01:01,123')

    def test_short_valid_story_click_is_clipped_to_buffer(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest = new.create(Path(tmp)/'motion')
            (dest/'story.json').write_text(json.dumps([['پایان', .4, 0, 0, '']]))
            build.build(dest)

if __name__ == '__main__': unittest.main()
