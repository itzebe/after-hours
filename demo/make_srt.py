import json
from pathlib import Path
d = json.loads(Path('durations.json').read_text())
offset = 0.0
out = []
idx = 1
for name in d:
    for line in Path(f'{name}.srt').read_text().splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            obj = json.loads(line)
        except Exception:
            continue
        if obj.get('type') not in ('SentenceBoundary', 'WordBoundary'):
            continue
        start = obj['offset'] / 10_000_000 + offset
        end = (obj['offset'] + obj['duration']) / 10_000_000 + offset
        text = obj.get('text', '').strip()
        if not text:
            continue
        def fmt(x):
            h = int(x // 3600); m = int((x % 3600) // 60); s = x % 60
            return f'{h:02d}:{m:02d}:{s:06.3f}'.replace('.', ',')
        out.append(f'{idx}\n{fmt(start)} --> {fmt(end)}\n{text}\n')
        idx += 1
    offset += d[name]
Path('voice.srt').write_text('\n'.join(out))
print('srt entries', idx - 1)
