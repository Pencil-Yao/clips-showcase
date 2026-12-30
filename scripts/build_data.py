#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# build_data.py - regenerate src/data/effects.ts from clips/layout.txt + the metadata tables
# + the per-clip spec.js that build_all.py wrote.
import os, re, sys, json

SHOW = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # clips/showcase
CLIPS = os.path.dirname(SHOW)                                       # clips
sys.path.insert(0, CLIPS)
import meta_new
from meta_new import BLOCK_DESC, POSTER
import build_skills as legacy

META = {}
for c in legacy.CLIPS:
    META[c['name']] = dict(title=c['title'], desc=c['description'], note=c['body'], intro=c.get('intro', ''))
for nm, (title, desc, note) in meta_new.META.items():
    META[nm] = dict(title=title, desc=desc, note=note, intro='')

SCENE_HEAD = re.compile(r'scenes:\s*\[\s*\[\s*\n\s*(\w+),\s*\n\s*([\d.]+),\s*\n\s*([\d.]+),\s*\n', re.S)
PARAM_RE = re.compile(r'\n        (\w+):\s*(.+?)(?=\n        \w+:|\n      \},|\Z)', re.S)

def balanced(text, start):
    """the end of the brace-balanced object that starts at text[start]"""
    depth = 0
    i = start
    while i < len(text):
        if text[i] == '{':
            depth += 1
        elif text[i] == '}':
            depth -= 1
            if depth == 0:
                return i
        i += 1
    return len(text) - 1

def collapse_inner(opts):
    """the rewind clip carries a whole nested film; on the page it is one line, the rest is in spec.js"""
    i = opts.find('inner:')
    if i < 0:
        return opts
    j = opts.find('{', i)
    if j < 0:
        return opts
    k = balanced(opts, j)
    return opts[:j] + '{ /* the nested film: the opening of the library, written out in full in spec.js */ }' + opts[k + 1:]

def scene_of(spec_text):
    m = SCENE_HEAD.search(spec_text)
    if not m:
        return None
    start = m.end()
    end = balanced(spec_text, start)
    opts = spec_text[start:end + 1].strip()
    return dict(block=m.group(1), k0=m.group(2), k1=m.group(3), opts=collapse_inner(opts))

def params_of(opts):
    rows = []
    for m in PARAM_RE.finditer(opts):
        key = m.group(1)
        val = ' '.join(m.group(2).split())
        rows.append((key, val))
    return rows

def ts(value):
    return json.dumps(value, ensure_ascii=False)

rows = []
for line in open(os.path.join(CLIPS, 'layout.txt')):
    p = line.split()
    if not p:
        continue
    name, block = p[0], p[1]
    f0, f1 = [int(x) for x in p[-1].split('-')]
    k0, k1 = [float(x) for x in p[p.index('beats') + 1].split('-')]
    beats = round(k1 - k0, 3)
    spec_path = os.path.join(CLIPS, block.lower(), name, 'spec.js')
    spec_text = open(spec_path, encoding='utf-8').read()
    sc = scene_of(spec_text)
    if sc is None:
        raise SystemExit('cannot parse scene in ' + spec_path)
    m = META.get(name, {})
    pct = POSTER.get(name, 0.6)
    poster_frame = min(f1 - f0 - 1, max(0, int(round((f1 - f0) * pct))))
    rows.append(dict(
        id=name, block=block, blockDir=block.lower(),
        title=m.get('title', name),
        tagline=(m.get('desc') or '').split('：')[0],
        note=(m.get('intro') or m.get('note') or '').strip(),
        desc=(m.get('desc') or '').strip(),
        frames=f1 - f0, duration=round((f1 - f0) / 24.0, 2), beats=beats,
        posterFrame=poster_frame,
        params=[dict(key=k, value=v) for k, v in params_of(sc['opts'])],
        source=sc['opts'],
        specBlock=sc['block'],
    ))

blocks = []
for b in BLOCK_DESC:
    members = [r for r in rows if r['block'] == b]
    if not members:
        continue
    blocks.append(dict(id=b.lower(), title=b, blurb=BLOCK_DESC[b],
                       count=len(members),
                       frames=sum(r['frames'] for r in members)))

# ---- the four categories the site is paged by -------------------------------------
# words: the kinetic typography block.  data: the charts on the light ground.
# transition: three blocks - the outro endings, the scene swaps and the outtakes.
# combine: every other block - the ones that put a ui, a photo or a camera in the frame.
CATEGORY_DEFS = [
    ('words', 'Words', '文字动效',
     '一句一拍的 kinetic typography：砸落、擦除、乱码、撕裂、接管……每一段只放一个文字动作。',
     ['words']),
    ('data', 'Data', '数据图表',
     '浅底墨线的一组图：每一段只做一个动作——图表有反超、重排、重标、排名、构成、散点、分布、流向与条纹，数组有排序与分组，仪表有示波、扫针、滚带、时间轴与准星。',
     ['data']),
    ('transition', 'Transition', '转场收尾',
     '三个块：片尾收场（砂化凝聚、收束成字标、三行霓虹跑马灯、全员合影、界面蒸发、界面变成品牌）、场景转场（翻面、翻飞、光圈、上推、对开门、墨渗、撕裂、百叶、瓦片重排、线条接力、渐变、藏切、闪白降维、穿窗）、出场收束（碎片飞散、字形接管、失焦淡出）。',
     ['outro', 'swap', 'outtake']),
    ('combine', 'Combine', '其他组合类',
     '把界面、图形、案例片和镜头组合起来的效果：时间线、环轨、曲线、落版、倒放……',
     None),
]
categories = []
for cid, title, name, blurb, want in CATEGORY_DEFS:
    members = [b for b in blocks if (want is None and b['id'] not in ('words', 'data', 'outro', 'swap', 'outtake')) or (want is not None and b['id'] in want)]
    rows_c = [r for r in rows if r['blockDir'] in [b['id'] for b in members]]
    if not rows_c:
        continue
    categories.append(dict(id=cid, title=title, name=name, blurb=blurb,
                           count=len(rows_c),
                           frames=sum(r['frames'] for r in rows_c),
                           blocks=[b['id'] for b in members]))

out = []
out.append('// GENERATED by scripts/build_data.py - do not edit by hand.')
out.append('// Source: clips/layout.txt + clips/meta_new.py + each clip\'s spec.js')
out.append('')
out.append("import type { BlockMeta, CategoryMeta, ClipMeta } from '../types'")
out.append('')
out.append('export const blocks: BlockMeta[] = ' + ts(blocks))
out.append('')
out.append('export const clips: ClipMeta[] = ' + ts(rows))
out.append('')
out.append('export const categories: CategoryMeta[] = ' + ts(categories))
out.append('')
open(os.path.join(SHOW, 'src', 'data', 'effects.ts'), 'w', encoding='utf-8').write('\n'.join(out))
print('effects.ts written: %d clips in %d blocks' % (len(rows), len(blocks)))
