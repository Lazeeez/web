import base64, json, os, re, shutil, sys, glob
import numpy as np

# Usage: python scripts/extract-data.py <folder with clones of the four project repos, and eng/ with their WebAssembly builds>
HERE = sys.argv[1]
OUT = 'public/data'
os.makedirs(OUT, exist_ok=True)

# ---------- Epzero: the production WebAssembly build and dataset ----------
ez = f'{OUT}/epzero'
os.makedirs(ez, exist_ok=True)
data = f'{HERE}/Epzero/web/public/data/openimages'
shutil.copy(f'{HERE}/eng/ez-epzero.js', f'{ez}/epzero.js')
shutil.copy(f'{HERE}/eng/ez-epzero.wasm', f'{ez}/epzero.wasm')
for f in ('vectors.v2.bin', 'graph.bin'):
    shutil.copy(f'{data}/{f}', f'{ez}/{f}')
manifest = json.load(open(f'{data}/manifest.json', encoding='utf8'))
meta = json.load(open(f'{data}/meta.v2.json', encoding='utf8'))
stages = [s['dims'] for s in manifest['vectors']['stages']]
count, dim = manifest['count'], manifest['dim']
photos = {k: meta[k] for k in ('host', 'path', 'title', 'author', 'owner', 'labels', 'labelNames')}
json.dump(photos, open(f'{ez}/photos.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))

# Rebuild the vectors exactly as the engine's loader does, to pick the opening wall.
blob = open(f'{data}/vectors.v2.bin', 'rb').read()
offset, lo = 0, 0
axes = np.zeros((dim, dim), dtype=np.float32)
scales = np.zeros(dim, dtype=np.float32)
codes = np.zeros((count, dim), dtype=np.int8)
for hi in stages:
    w = hi - lo
    scales[lo:hi] = np.frombuffer(blob, dtype='<f4', count=w, offset=offset)
    rot = np.frombuffer(blob, dtype='<f2', count=w * dim, offset=offset + 4 * w)
    axes[lo:hi] = rot.reshape(w, dim)
    block = np.frombuffer(blob, dtype=np.int8, count=count * w, offset=offset + 4 * w + 2 * w * dim)
    codes[:, lo:hi] = block.reshape(count, w)
    offset += 4 * w + 2 * w * dim + count * w
    lo = hi
vectors = (codes.astype(np.float32) / 127.0) * scales
vectors /= np.linalg.norm(vectors, axis=1, keepdims=True) + 1e-9
examples = json.load(open(f'{HERE}/Epzero/web/src/lib/engine/example-vectors.json', encoding='utf8'))
wall, queries = [], {}
for text, v in examples.items():
    raw = np.frombuffer(base64.b64decode(v), dtype='<f4').copy()
    assert raw.size == dim, raw.size
    v = axes @ (raw / np.linalg.norm(raw))
    queries[text] = examples[text]
    top = np.argsort(-(vectors @ v))[:9]
    wall.append({'query': text, 'ids': [int(i) for i in top]})
ez_config = {
    'count': count, 'dim': dim, 'stages': stages,
    'M': manifest['graph']['M'], 'efConstruction': manifest['graph']['efConstruction'],
    'queries': queries, 'wall': wall,
    'thumb': manifest['thumbnail'], 'attribution': manifest['attribution'],
    'wallPhotos': {str(i): {'host': meta['host'][i], 'path': meta['path'][i], 'title': meta['title'][i], 'author': meta['author'][i]} for w in wall for i in w['ids']},
}
json.dump(ez_config, open(f'{ez}/config.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))

# Library comparison from the dedicated server.
pace = f'{HERE}/Epzero/bench/results/pace/gold6226'
names = sorted(os.path.basename(p) for p in glob.glob(f'{pace}/*'))
print('pace files', [n for n in names if 'sift' in n.lower()])
compare = None
for candidate in ('sift1m-compare.json', 'sift1m-compare-hugepages.json'):
    if os.path.exists(f'{pace}/{candidate}'):
        compare = json.load(open(f'{pace}/{candidate}'))
        break
if compare is None:
    for n in names:
        if 'sift' in n.lower() and n.endswith('.json') and 'compare' in n:
            compare = json.load(open(f'{pace}/{n}'))
            print('using', n)
            break
if compare:
    curves = {lib: [{'recall': s['recall'], 'qps': round(s['qps'])} for s in v['sweep']] for lib, v in compare['libraries'].items()}
    json.dump({'source': 'dedicated Xeon Gold 6226 node', 'curves': curves, 'n': compare.get('n'), 'threads': 1, 'rounds': compare.get('rounds'), 'build': {k: v.get('build_seconds') for k, v in compare['libraries'].items()}}, open(f'{ez}/compare.json', 'w'), separators=(',', ':'))
    print('compare libs', list(curves), 'points', {k: len(v) for k, v in curves.items()})

# ---------- Allfather: every real bug through every stage ----------
af = f'{OUT}/allfather'
os.makedirs(af, exist_ok=True)
STAGES = [
    ('bm25-naive', 'Plain keyword search'),
    ('bm25-code', 'Code-aware tokenizer'),
    ('bm25-code-notests', 'Exclude test files'),
    ('hybrid-notests', 'Add code embeddings'),
    ('ltr-notests', 'Learning to rank'),
    ('ltr-ce-notests', 'Fine-tuned reranker'),
]
runs = {}
for key, _ in STAGES:
    d = json.load(open(f'{HERE}/Allfather/results/{key}_function_lite_test.json', encoding='utf8'))
    runs[key] = {'summary': d['summary'], 'rows': {r['instance_id']: r for r in d['per_instance']}}
final = runs['ltr-ce-notests']['rows']
bugs = []
for iid, row in final.items():
    org_repo, number = iid.rsplit('-', 1)
    owner, repo = org_repo.split('__', 1)
    ranks = []
    for key, _ in STAGES:
        r = runs[key]['rows'].get(iid)
        ranks.append(r.get('first_rank') if r else None)
    bugs.append({'id': iid, 'repo': f'{owner}/{repo}', 'pr': f'https://github.com/{owner}/{repo}/pull/{number}', 'gold': row['gold'][:3], 'top': row['ranked'][:5], 'ranks': ranks})
bugs.sort(key=lambda b: (b['repo'], b['id']))
stage_out = []
for i, (key, label) in enumerate(STAGES):
    hit10 = sum(1 for b in bugs if b['ranks'][i] and b['ranks'][i] <= 10)
    hit1 = sum(1 for b in bugs if b['ranks'][i] == 1)
    published = runs[key]['summary']['hit@10']
    assert abs(hit10 / len(bugs) - published) < 0.002, (key, hit10 / len(bugs), published)
    stage_out.append({'key': key, 'label': label, 'hit10': hit10, 'hit1': hit1, 'recall10': runs[key]['summary']['recall@10']})
live = json.load(open(f'{HERE}/Allfather/results/live/summary.json', encoding='utf8'))
json.dump({'stages': stage_out, 'bugs': bugs, 'live': live.get('last_30_days'), 'generated': live.get('generated')}, open(f'{af}/bugs.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('allfather', [(s['key'], s['hit10'], s['hit1']) for s in stage_out])
print('live', json.dumps(live.get('last_30_days'))[:420])

# ---------- Khonsu: the kernel and real recordings ----------
kh = f'{OUT}/khonsu'
os.makedirs(kh, exist_ok=True)
for f in ('khonsu.mjs', 'khonsu.wasm'):
    shutil.copy(f'{HERE}/eng/{f}', f'{kh}/{f}')
for f in glob.glob(f'{HERE}/Khonsu/web/public/samples/*'):
    shutil.copy(f, kh)

# ---------- Maat: every generated run report ----------
ma = f'{OUT}/maat'
os.makedirs(ma, exist_ok=True)
def table(text, heading):
    m = re.search(rf'## {heading}\n(.*?)(?=\n## |\Z)', text, re.S)
    rows = {}
    if not m:
        return rows
    for line in m.group(1).splitlines():
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        if len(cells) == 2 and cells[0] and not set(cells[0]) <= set('- ') and cells[0] != '':
            rows[cells[0]] = cells[1]
    return rows
ORDER = ['steady', 'peak', 'hot-merchant', 'retry-storm', 'chaos-ledger-kill', 'chaos-payment-kill', 'chaos-merchant-kill', 'chaos-kafka-pause', 'chaos-dynamodb-pause', 'chaos-redis-pause', 'chaos-bank-pause', 'chaos-tidb-pause', 'chaos-everything']
reports = []
for name in ORDER:
    text = open(f'{HERE}/Maat/docs/results/{name}.md', encoding='utf8').read()
    scenario, load, check = table(text, 'Scenario'), table(text, 'Load'), table(text, 'Verification')
    verdict = re.search(r'\*\*(PASS|FAIL)\*\*', text).group(1)
    stamp = re.search(r'on (\d{4}-\d\d-\d\dT[\d:]+Z)', text).group(1)
    latency = re.search(r'\| PAYMENT \| (\d+) \| ([\d.]+) \| ([\d.]+) \| ([\d.]+) \| ([\d.]+)', text)
    reports.append({'name': name, 'verdict': verdict, 'stamp': stamp, 'scenario': scenario, 'load': load, 'checks': check, 'payment': {'p50': latency.group(2), 'p99': latency.group(4)} if latency else None})
text = open(f'{HERE}/Maat/docs/results/verifier-check.txt', encoding='utf8').read()
planted = {}
for line in text.splitlines():
    cells = [c.strip() for c in line.strip().strip('|').split('|')]
    if len(cells) == 2 and cells[0] not in ('Check', '---'):
        planted[cells[0]] = cells[1]
reports.append({'name': 'planted-bug', 'verdict': 'FAIL', 'stamp': None, 'scenario': {'Faults': 'Idempotency-Key ignored on retry, 30 s retry storm'}, 'load': {}, 'checks': planted, 'payment': None})
json.dump(reports, open(f'{ma}/runs.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('maat', [(r['name'], r['verdict'], r['checks'].get('intents with no known outcome when the load ended')) for r in reports])
print('sample scenario', json.dumps(reports[4]['scenario'])[:400])
