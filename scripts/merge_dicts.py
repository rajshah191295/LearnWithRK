"""Fold per-track Japanese dictionaries (written by parallel builders) into the shared Live Learning ones.

    python scripts/merge_dicts.py            merge every scripts/i18n/new/<slug>.ja.json (+ .force.json)
    python scripts/merge_dicts.py --dry-run  report only

Builders of new tracks translate into scripts/i18n/new/<slug>.ja.json so they never edit the shared
scripts/i18n/live-learning.ja.json at the same time (see scripts/wave-brief.md). This merges them:
  - a new English string goes into live-learning.ja.json;
  - a string the shared dictionary already has with a DIFFERENT Japanese keeps the shared value, and the
    track gets its own value through live-learning.force.json (per file: "<slug>/<file>.js"), so every
    track shows exactly the Japanese it was checked with (steps that find lines by text depend on it);
  - <slug>.force.json entries are added to live-learning.force.json.
A merged fragment is moved to scripts/i18n/new/merged/. Run python scripts/build.py afterwards.
"""
import glob
import json
import os
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
I18N = os.path.join(ROOT, "scripts", "i18n")
NEW = os.path.join(I18N, "new")
LL = os.path.join(ROOT, "courses", "live-learning")


def load(p, default):
    return json.load(open(p, encoding="utf-8")) if os.path.exists(p) else default


def save(p, d):
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
        f.write("\n")


def main():
    dry = "--dry-run" in sys.argv
    main_p, force_p = os.path.join(I18N, "live-learning.ja.json"), os.path.join(I18N, "live-learning.force.json")
    shared, force = load(main_p, {}), load(force_p, {})
    frags = sorted(glob.glob(os.path.join(NEW, "*.ja.json")))
    if not frags:
        print("merge_dicts: nothing in scripts/i18n/new/")
        return
    problems = 0
    for fp in frags:
        slug = os.path.basename(fp)[:-len(".ja.json")]
        frag = load(fp, {})
        nulls = [k for k, v in frag.items() if v is None]
        if nulls or not os.path.isdir(os.path.join(LL, slug)):
            print(f"  SKIP {slug}: {len(nulls)} untranslated" if nulls else f"  SKIP {slug}: no track folder")
            problems += 1
            continue
        added = conflicts = 0
        own = {}
        for k, v in frag.items():
            if shared.get(k) is None:
                shared[k] = v
                added += 1
            elif shared[k] != v:
                own[k] = v
                conflicts += 1
        files = [os.path.basename(f) for f in glob.glob(os.path.join(LL, slug, "*.js")) if not f.endswith(".ja.js")]
        if own:
            for f in files:
                force.setdefault(f"{slug}/{f}", {}).update(own)
        for f, entries in load(fp[:-len(".ja.json")] + ".force.json", {}).items():
            key = f if "/" in f else f"{slug}/{f}"
            force.setdefault(key, {}).update(entries)
        print(f"  {slug:22} {len(frag)} strings: {added} new, {conflicts} kept per track")
        if not dry:
            os.makedirs(os.path.join(NEW, "merged"), exist_ok=True)
            for ext in (".ja.json", ".force.json"):
                src = fp[:-len(".ja.json")] + ext
                if os.path.exists(src):
                    shutil.move(src, os.path.join(NEW, "merged", os.path.basename(src)))
    if not dry:
        save(main_p, shared)
        save(force_p, dict(sorted(force.items())))
    print(f"merge_dicts: {len(frags) - problems} merged, {problems} skipped" + (" (dry run)" if dry else ""))


if __name__ == "__main__":
    main()
