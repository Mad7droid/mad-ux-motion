"""Copy one frozen task into an empty external directory; never start an agent."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
SCENARIOS = ('interruption', 'reduced-motion', 'scroll-ownership', 'project-tokens')


def prepare(output, scenario, condition):
    if scenario not in SCENARIOS or condition not in ('with-skill', 'without-skill'):
        raise ValueError('Unknown scenario or condition.')
    output = Path(output).expanduser().resolve()
    # Avoid inheriting this repository's instructions and installed local skill.
    if output == ROOT or ROOT in output.parents:
        raise ValueError('Choose an output directory outside this repository.')
    if output.exists() and (not output.is_dir() or any(output.iterdir())):
        raise ValueError('Output must be absent or an empty directory; nothing was overwritten.')
    starter = ROOT / 'evaluations' / 'starters' / scenario
    prompt = (ROOT / 'evaluations' / 'prompts' / f'{scenario}.md').read_text()
    output.mkdir(parents=True, exist_ok=True)
    hashes = {}
    for source in sorted(starter.iterdir()):
        shutil.copy2(source, output / source.name)
        hashes[source.name] = hashlib.sha256(source.read_bytes()).hexdigest()
    task = prompt
    skill_hashes = {}
    if condition == 'with-skill':
        skill = ROOT / 'skills' / 'ux-motion'
        shutil.copytree(skill, output / 'skill')
        for source in sorted(skill.rglob('*')):
            if source.is_file():
                skill_hashes[str(source.relative_to(skill))] = hashlib.sha256(source.read_bytes()).hexdigest()
        task = 'Read skill/SKILL.md in full before working on this task. Load its reference only when relevant.\n\n' + prompt
    (output / 'TASK.md').write_text(task)
    shutil.copy2(ROOT / 'evaluations' / 'result-template.md', output / 'RESULTS.md')
    manifest = {
        'scenario': scenario, 'condition': condition,
        'source_commit': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(),
        'starter_sha256': hashes,
        'prompt_sha256': hashlib.sha256(prompt.encode()).hexdigest(),
        'task_sha256': hashlib.sha256(task.encode()).hexdigest(),
        'skill_sha256': skill_hashes,
    }
    (output / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
    return output


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--scenario', required=True, choices=SCENARIOS)
    parser.add_argument('--condition', required=True, choices=('with-skill', 'without-skill'))
    parser.add_argument('--output', required=True)
    args = parser.parse_args()
    try:
        print(prepare(args.output, args.scenario, args.condition))
    except ValueError as exc:
        parser.error(str(exc))
