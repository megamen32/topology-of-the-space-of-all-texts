"""Deterministic sentence prefixes from the training portion only."""
from pathlib import Path
import random,re
with open('datasets/cache_v1/normalized.txt') as f:source=f.read(5300000)
choices=re.findall(r'(?<=[.!?] )([а-яё]{2,15}(?: [а-яё]{2,15}){5})(?=[ ,])',source)
random.Random(271828).shuffle(choices)
seen=set()
prompts=[]
for c in choices:
    if c[:8] in seen:continue
    seen.add(c[:8])
    prompts.append(c.capitalize())
    if len(prompts)==300:break
Path('prompts.txt').write_text('\n'.join(prompts)+'\n')
