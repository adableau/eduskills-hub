import concurrent.futures, hashlib, io, json, pathlib, time, urllib.request, urllib.parse, zipfile

root = pathlib.Path(__file__).resolve().parents[1]
data = json.loads((root / 'data/skills.json').read_text(encoding='utf-8'))
def get(url):
    for attempt in range(3):
        try:
            return urllib.request.urlopen(url, timeout=45).read()
        except Exception:
            if attempt == 2: raise
            time.sleep(2 ** attempt)

def verify(s):
    slug = s['source']['url'].rsplit('/', 1)[-1]
    version = s['source']['version']
    query = urllib.parse.urlencode({'slug': slug, 'version': version})
    url = 'https://api.skillhub.cn/api/v1/download?' + query
    listing = json.loads(get(f'https://api.skillhub.cn/api/v1/skills/{slug}/files?version={version}'))
    raw = get(url)
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        names = z.namelist()
        assert any(n == 'SKILL.md' or n.endswith('/SKILL.md') for n in names), names
        mismatches = []
        for f in listing['files']:
            candidates = [n for n in names if n == f['path'] or n.endswith('/' + f['path'])]
            assert len(candidates) == 1, f
            if hashlib.sha256(z.read(candidates[0])).hexdigest() != f['sha256']:
                mismatches.append(f['path'])
        assert all(n == '_meta.json' for n in mismatches), mismatches
        assert z.testzip() is None
    result = {'url': url, 'version': version, 'files': listing['count'], 'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest(), 'verified': '2026-12-11', 'delivery': 'upstream', 'metadataDifferences': mismatches}
    print(s['id'], result['files'], 'files verified', flush=True)
    return s['id'], result

with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    checked = dict(pool.map(verify, [s for s in data if s.get('source', {}).get('platform') == 'skillhub']))
for s in data:
    if s['id'] in checked: s['download'] = checked[s['id']]
(root / 'data/skills.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Verified', len(checked), 'complete archives')
