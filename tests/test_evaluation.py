"""Preparation safety and paired-input integrity, independent of agent behavior."""
import importlib.util
import hashlib
import json
from pathlib import Path
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('prepare_evaluation', ROOT / 'scripts' / 'prepare_evaluation.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class EvaluationPreparation(unittest.TestCase):
    def test_pairs_share_starting_files_and_prompt(self):
        with tempfile.TemporaryDirectory() as parent:
            for scenario in module.SCENARIOS:
                baseline = module.prepare(Path(parent) / scenario / 'without', scenario, 'without-skill')
                treatment = module.prepare(Path(parent) / scenario / 'with', scenario, 'with-skill')
                a = json.loads((baseline / 'manifest.json').read_text())
                b = json.loads((treatment / 'manifest.json').read_text())
                self.assertEqual(set(a['starter_sha256']), {'index.html', 'styles.css', 'app.js'})
                self.assertEqual(a['starter_sha256'], b['starter_sha256'])
                self.assertEqual(a['prompt_sha256'], b['prompt_sha256'])
                self.assertFalse((baseline / 'skill').exists())
                self.assertTrue((treatment / 'skill' / 'SKILL.md').is_file())
                self.assertTrue((treatment / 'TASK.md').read_text().endswith((baseline / 'TASK.md').read_text()))
                self.assertTrue(b['skill_sha256'])
                for name, digest in a['starter_sha256'].items():
                    self.assertEqual(hashlib.sha256((baseline / name).read_bytes()).hexdigest(), digest)
                    self.assertEqual((baseline / name).read_bytes(), (treatment / name).read_bytes())

    def test_nonempty_output_is_not_modified(self):
        with tempfile.TemporaryDirectory() as parent:
            marker = Path(parent) / 'keep.txt'
            marker.write_text('keep me')
            with self.assertRaises(ValueError):
                module.prepare(parent, 'interruption', 'without-skill')
            self.assertEqual(marker.read_text(), 'keep me')
            self.assertEqual(list(Path(parent).iterdir()), [marker])

    def test_repository_output_is_rejected(self):
        with self.assertRaises(ValueError):
            module.prepare(ROOT / '.context' / 'do-not-create', 'interruption', 'without-skill')


if __name__ == '__main__':
    unittest.main()
