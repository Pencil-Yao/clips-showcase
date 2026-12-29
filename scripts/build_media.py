#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# build_media.py - build the deployable media/ tree for the showcase.
#
#   clips/showcase/media/
#   ├── fonts/                        one shared copy of the engine fonts
#   └── <block>/<clip>/
#       ├── index.html spec.js blocks.js core.js compositor.js main.js log.svg
#       ├── references/blocks.md  SKILL.md
#       └── assets/<clip>.mp4  <clip>.jpg
#
# The clips are re-encoded to H.264 CRF 20 (same codec / level / fps / size as the
# masters), which keeps every browser and device working while cutting the payload
# to roughly a third of the original. The engine page's font paths are rewritten to
# point at the shared fonts/ folder.
import os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

SHOW = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # clips/showcase
CLIPS = os.path.dirname(SHOW)                                       # clips
MEDIA = os.path.join(SHOW, 'media')

CRF = os.environ.get('MEDIA_CRF', '26')
TUNE = os.environ.get('MEDIA_TUNE', 'ssim')   # x264 ssim tune: same quality, smaller file
PRESET = os.environ.get('MEDIA_PRESET', 'slow')
JOBS = int(os.environ.get('MEDIA_JOBS', '4'))

ENGINE_FILES = ['spec.js', 'blocks.js', 'core.js', 'compositor.js', 'main.js', 'log.svg']

# the case films a clip shows inside its own window (the Round block): they are copied once,
# small, into media/cases/ and the spec paths point there
CASE_RE = re.compile(r'"(web/skills/cases/clips/[^"]+)"')

def rows():
    out = []
    for line in open(os.path.join(CLIPS, 'layout.txt')):
        p = line.split()
        if p:
            out.append((p[0], p[1].lower()))
    return out

def encode(src, dst):
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', src,
           '-c:v', 'libx264', '-crf', CRF, '-preset', PRESET, '-level', '4.2',
           '-pix_fmt', 'yuv420p', '-g', '48',
           '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
           '-movflags', '+faststart']
    if TUNE:
        cmd += ['-tune', TUNE]
    cmd.append(dst)
    subprocess.run(cmd, check=True)

def encode_case(src, dst):
    """the case films only fill a small card on screen, so a small copy is enough"""
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', 'scale=960:540',
           '-c:v', 'libx264', '-crf', '30', '-preset', 'slow', '-level', '4.2',
           '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dst]
    subprocess.run(cmd, check=True)


def link_cases(dst_dir):
    """point a clip's spec at the shared case films, and make them"""
    spec = os.path.join(dst_dir, 'spec.js')
    if not os.path.exists(spec):
        return
    text = open(spec, encoding='utf-8').read()
    refs = sorted(set(CASE_RE.findall(text)))
    if not refs:
        return
    for rel in refs:
        src = os.path.join(CLIPS, 'master', rel)
        name = os.path.basename(rel)
        dst = os.path.join(MEDIA, 'cases', name)
        if os.path.exists(src) and not os.path.exists(dst):
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            encode_case(src, dst)
    text = CASE_RE.sub(lambda m: '"../../cases/' + os.path.basename(m.group(1)) + '"', text)
    open(spec, 'w', encoding='utf-8').write(text)


def build(name, block):
    src_dir = os.path.join(CLIPS, block, name)
    dst_dir = os.path.join(MEDIA, block, name)
    os.makedirs(os.path.join(dst_dir, 'assets'), exist_ok=True)
    # engine page + spec + shared assets
    for f in ENGINE_FILES:
        s = os.path.join(src_dir, f)
        if os.path.exists(s):
            shutil.copy2(s, os.path.join(dst_dir, f))
    # the font paths point one level deeper than in the source tree
    html = open(os.path.join(src_dir, 'index.html'), encoding='utf-8').read()
    html = html.replace('url(fonts/', 'url(../../fonts/')
    open(os.path.join(dst_dir, 'index.html'), 'w', encoding='utf-8').write(html)
    ref = os.path.join(src_dir, 'references', 'blocks.md')
    if os.path.exists(ref):
        os.makedirs(os.path.join(dst_dir, 'references'), exist_ok=True)
        shutil.copy2(ref, os.path.join(dst_dir, 'references', 'blocks.md'))
    skill = os.path.join(src_dir, 'SKILL.md')
    if os.path.exists(skill):
        shutil.copy2(skill, os.path.join(dst_dir, 'SKILL.md'))
    # poster
    jpg = os.path.join(src_dir, 'assets', name + '.jpg')
    if os.path.exists(jpg):
        shutil.copy2(jpg, os.path.join(dst_dir, 'assets', name + '.jpg'))
    link_cases(dst_dir)
    # re-encoded clip
    src = os.path.join(src_dir, 'assets', name + '.mp4')
    dst = os.path.join(dst_dir, 'assets', name + '.mp4')
    encode(src, dst)
    a = os.path.getsize(src)
    b = os.path.getsize(dst)
    return name, a, b

def prune(items):
    """Remove media/<block>/<clip> folders that are no longer in layout.txt."""
    keep = set(items)   # rows() yields (name, block) pairs
    removed = []
    if not os.path.isdir(MEDIA):
        return removed
    for block in sorted(os.listdir(MEDIA)):
        bdir = os.path.join(MEDIA, block)
        if not os.path.isdir(bdir) or block in ('fonts', 'cases'):
            continue
        for clip in sorted(os.listdir(bdir)):
            if (clip, block) in keep:
                continue
            shutil.rmtree(os.path.join(bdir, clip), ignore_errors=True)
            removed.append('%s/%s' % (block, clip))
    return removed

def contact_sheet(items):
    """the overview of every clip, built from the posters that are published right now"""
    montage = os.path.join(os.path.dirname(CLIPS), 'scripts', 'montage.py')
    if not os.path.exists(montage):
        return False
    posters = [os.path.join(CLIPS, block, name, 'assets', name + '.jpg') for name, block in items]
    posters = [p for p in posters if os.path.exists(p)]
    if not posters:
        return False
    py = '/home/ypf/.venvs/kinetic-film/bin/python' if os.path.exists('/home/ypf/.venvs/kinetic-film/bin/python') else sys.executable
    out = os.path.join(MEDIA, 'contact-sheet.jpg')
    os.makedirs(MEDIA, exist_ok=True)
    r = subprocess.run([py, montage, out, '6', '480'] + posters, capture_output=True, text=True)
    return r.returncode == 0 and os.path.exists(out)


def main():
    # one shared copy of the fonts
    fsrc = os.path.join(CLIPS, 'words', 'charge-true', 'fonts')
    if os.path.isdir(fsrc):
        shutil.copytree(fsrc, os.path.join(MEDIA, 'fonts'), dirs_exist_ok=True)
    items = rows()
    removed = prune(items)
    if removed:
        print('pruned %d stale clip folder(s): %s' % (len(removed), ', '.join(removed)))
    print('encoding %d clips to H.264 crf %s preset %s tune %s, %d jobs'
          % (len(items), CRF, PRESET, TUNE or 'none', JOBS))
    with ThreadPoolExecutor(max_workers=JOBS) as ex:
        results = list(ex.map(lambda it: build(*it), items))
    total_a = sum(r[1] for r in results)
    total_b = sum(r[2] for r in results)
    print('%-22s %10s %10s' % ('clip', 'before', 'after'))
    for name, a, b in sorted(results, key=lambda r: -r[1])[:8]:
        print('%-22s %8.1f MB %8.1f MB  %+.0f%%' % (name, a/1048576, b/1048576, (b-a)*100.0/a))
    print('total %.1f MB -> %.1f MB  (%.0f%%)' % (total_a/1048576, total_b/1048576, (total_b-total_a)*100.0/total_a))
    print('contact sheet: %s' % ('written' if contact_sheet(items) else 'skipped'))

if __name__ == '__main__':
    main()
