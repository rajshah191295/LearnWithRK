"""Make the course engine work for any number of domains and any pass mark.

new_course.py calls generalize() on every new engine. Run this file directly to patch the
engines of courses already made (all courses/*/app.js except the original AWS course):

    python scripts/course_engine_fix.py [slug ...]   (named slugs: engine only, dictionary left alone)

It is safe to run twice: each change is skipped when it is already there.
"""
import glob
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = {"aws-ai-strategist"}           # the original engine: four domains, pass 700, kept as is
JA_NEW = {"estimated scaled score · pass 700": "推定スケールスコア · 合格 700"}

CHANGES = [
    # every domain the data defines (d1, d2, ... in number order), not only the first four
    ('const DOMAINS = ["d1","d2","d3","d4"].map(k=>D.domains[k]).filter(Boolean);',
     'const DOMAINS = Object.keys(D.domains||{}).sort((a,b)=>parseInt(a.slice(1))-parseInt(b.slice(1))).map(k=>D.domains[k]).filter(Boolean);'),
    # the mixed diagnostic stays about 30 questions however many domains there are
    ('.slice(0,per[d.id]||7)',
     '.slice(0,DOMAINS.length>4?Math.max(3,Math.round(30/DOMAINS.length)):(per[d.id]||7))'),
    # the pass mark on screen is the course's own (the English and Japanese strings both say 700)
    ('"Last exam · est. scaled (pass 700)"', '("Last exam · est. scaled (pass 700)").replace("700",PASS)'),
    ('<span class="muted small">estimated scaled score · pass 700</span>',
     '<span class="muted small">${("estimated scaled score · pass 700").replace("700",PASS)}</span>'),
    ('info.scoring||"Scaled 100–1000, pass 700"', 'info.scoring||("Scaled 100–1000, pass 700").replace("700",PASS)'),
    # exam history: one column per domain
    ('<th>D1</th><th>D2</th><th>D3</th><th>D4</th>', '${DOMAINS.map((d,i)=>"<th>D"+(i+1)+"</th>").join("")}'),
    ('${[1,2,3,4].map(n=>`<td class="num">${h.byDomain', '${DOMAINS.map((d,i)=>i+1).map(n=>`<td class="num">${h.byDomain'),
]


def generalize(s):
    for old, new in CHANGES:
        if new in s:
            continue
        if old not in s:
            raise SystemExit(f"course_engine_fix: cannot find {old[:60]!r}")
        s = s.replace(old, new)
    return s


def main():
    for path in sorted(glob.glob(os.path.join(ROOT, "courses", "*", "app.js"))):
        slug = os.path.basename(os.path.dirname(path))
        if slug in SKIP or slug == "japanese-jlpt":
            continue
        src = open(path, encoding="utf-8").read()
        out = generalize(src)
        if out != src:
            open(path, "w", encoding="utf-8", newline="\n").write(out)
        dpath = os.path.join(ROOT, "scripts", "i18n", f"{slug}.ja.json")
        if os.path.exists(dpath) and slug not in sys.argv[1:]:
            d = json.load(open(dpath, encoding="utf-8"))
            added = {k: v for k, v in JA_NEW.items() if d.get(k) is None}
            if added:
                d.update(added)
                with open(dpath, "w", encoding="utf-8", newline="\n") as f:
                    json.dump(d, f, ensure_ascii=False, indent=1)
                    f.write("\n")
        print(f"  {slug:18} {'patched' if out != src else 'already done'}")


if __name__ == "__main__":
    main()
