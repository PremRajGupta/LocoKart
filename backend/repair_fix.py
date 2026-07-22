from pathlib import Path

root = Path('src/java')
for p in root.rglob('*.java'):
    data = p.read_text(encoding='utf-8', errors='replace')
    if '\\n' in data or '\\r' in data:
        fixed = data.replace('\\r\\n', '\n').replace('\\n', '\n').replace('\\r', '\n')
        p.write_text(fixed, encoding='utf-8')
        print('fixed', p)
