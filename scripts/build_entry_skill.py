"""Build the agent-readable catalogue and self-contained entry skill ZIP."""
import datetime
import html
import json
from pathlib import Path
import re
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://adableau.github.io/eduskills-hub/'
resources = []
for item in json.loads((ROOT / 'data/skills.json').read_text(encoding='utf-8')):
    local = {**item, **item.get('zh', {})}
    source = item.get('source', {})
    download = item.get('download', {}).get('url')
    if source and source.get('platform') != 'skillhub':
        path = f'downloads/skills/{item["id"]}.zip'
        assert (ROOT / path).exists(), path
        download = SITE + path
    resources.append(dict(
        id=item['id'], kind='skill', name=local['name'], description=local['description'],
        category=local['categoryLabel'], tags=local['tags'],
        delivery='external-zip' if source else 'bundled-instructions',
        instructions_file=None if source else 'data/skills.json',
        detail_url=SITE + 'index.html#skill-' + item['id'],
        source_url=source.get('url', SITE), download_url=download,
        version=source.get('version'), license=item.get('license'), author=item['author']))

def plain(value):
    return html.unescape(re.sub('<[^>]+>', '', value))

for path in sorted(ROOT.glob('interactive-*.html')):
    page = path.read_text(encoding='utf-8')
    title = plain(re.search(r'<h1[^>]*>(.*?)</h1>', page, re.S)[1])
    prompt = html.unescape(re.search(r'<textarea[^>]*id="resourcePrompt"[^>]*>(.*?)</textarea>', page, re.S)[1])
    experience = re.search(r'<a class="btn btn-primary" href="([^"]+)"', page)[1]
    provenance = re.search(r'<section class="resource-panel provenance">(.*?)</section>', page, re.S)[1]
    resources.append(dict(id=path.stem, kind='interactive-resource', name=title,
        detail_url=SITE + path.name, experience_url=experience,
        teaching_prompt=prompt, provenance=plain(provenance)))

index = dict(schema_version=1, generated_at=datetime.datetime.now(datetime.timezone.utc).isoformat(),
             learning_paths_file='data/learning-planets.json', learning_paths_url=SITE + 'planets.html',
             skill_count=sum(r['kind'] == 'skill' for r in resources),
             interactive_count=sum(r['kind'] == 'interactive-resource' for r in resources), resources=resources)
(ROOT / 'references/resource-index.json').write_text(json.dumps(index, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
paths = ['SKILL.md', 'references/resource-guide.md', 'references/resource-index.json',
         'assets/lesson-template.md', 'assets/interactive-brief.md', 'data/skills.json', 'data/learning-planets.json']
target = ROOT / 'downloads/skills/eduskills-hub.zip'
with zipfile.ZipFile(target, 'w', compression=zipfile.ZIP_DEFLATED) as archive:
    for path in paths:
        archive.write(ROOT / path, 'eduskills-hub/' + path)
with zipfile.ZipFile(target) as archive:
    assert archive.testzip() is None
    assert len(archive.namelist()) == len(paths)
    for path in paths:
        assert archive.read('eduskills-hub/' + path) == (ROOT / path).read_bytes()
print(f'Built {target.name}: {index["skill_count"]} skills, {index["interactive_count"]} interactive resources; {len(paths)} files.')
