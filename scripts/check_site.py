"""Fast structure checks for the whole site (run in CI on every push, and before a commit).

    python scripts/check_site.py

Fails (exit code 1) when:
  - a track has no school, or a school lists a track that does not exist   (schools.json)
  - a track has no NEEDS entry                                              (hub_meta.py)
  - a track breaks the content standard (CONTRIBUTING.md): lessons in all four levels,
    a quiz and a Try-it task on every lesson, a cheat sheet and a mini project
  - a translation dictionary still has untranslated (null) strings          (scripts/i18n/*.ja.json)
  - a learning path points at a track, lesson, page or school that does not exist (paths.json)
  - a track file still has a FILL-IN placeholder from scripts/new_track.py
  - an exam-prep course's storage prefix is missing from the My progress export list (site-pages.js)

Reads assets/data/catalog.json, so run `node scripts/build_catalog.mjs` first after changing lessons.
Tracks that are known not to meet the standard yet are listed in KNOWN_GAPS with the task that fixes them;
a new track never goes there.
"""
import glob
import json
import os
import re
import sys
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))

LEVELS = ["core", "mid", "adv", "pro"]

# Tracks that do not meet the four-level standard yet, with the TASKS.md item that fixes each one.
KNOWN_GAPS = {}


def load(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        return json.load(f)


def main():
    problems, notes = [], []
    cat = load("assets/data/catalog.json")
    schools = load("assets/data/schools.json")
    paths = load("assets/data/paths.json")
    tracks = {t["f"]: t for t in cat["tracks"]}

    # 1. every track in exactly one school group
    seen = {}
    for s in schools["schools"]:
        for g in s.get("groups", []):
            for t in g["tracks"]:
                if t in seen:
                    problems.append(f"schools.json: track {t} is in {seen[t]} and {s['id']}")
                seen[t] = s["id"]
                if t not in tracks:
                    problems.append(f"schools.json: {s['id']} lists {t}, which is not a track")
    for t in tracks:
        if t not in seen:
            problems.append(f"track {t}: no school (add it to a group in assets/data/schools.json)")

    # 2. NEEDS entry (prerequisites line on the hub card)
    import hub_meta
    for t in tracks:
        if t not in hub_meta.NEEDS:
            problems.append(f"track {t}: no NEEDS entry in scripts/hub_meta.py")

    # 3. content standard per track
    by_track = {}
    for l in cat["lessons"]:
        by_track.setdefault(l["k"], []).append(l)
    for t, info in tracks.items():
        ls = by_track.get(t, [])
        gaps = []
        missing = [lv for lv in LEVELS if not any(l["l"] == lv for l in ls)]
        if missing:
            gaps.append("no lessons at level " + "/".join(missing))
        noquiz = [l["id"] for l in ls if not l.get("q")]
        notry = [l["id"] for l in ls if not l.get("ti")]
        if noquiz:
            gaps.append(f"{len(noquiz)} lessons without a quiz ({', '.join(noquiz[:3])}…)")
        if notry:
            gaps.append(f"{len(notry)} lessons without a Try-it task ({', '.join(notry[:3])}…)")
        if not info.get("cs"):
            gaps.append("no cheat sheet")
        if not info.get("pj"):
            gaps.append("no mini project")
        if gaps and t in KNOWN_GAPS:
            notes.append(f"known gap {t}: {'; '.join(gaps)} -> {KNOWN_GAPS[t]}")
        elif gaps:
            problems.append(f"track {t}: " + "; ".join(gaps))
        elif t in KNOWN_GAPS:
            problems.append(f"track {t} now meets the standard: remove it from KNOWN_GAPS")

    # 3b. no template placeholders left
    for t in tracks:
        for f in sorted(glob.glob(os.path.join(ROOT, "courses", "live-learning", t, "*"))):
            if f.endswith((".js", ".css", ".html")) and not f.endswith(".ja.js"):
                with open(f, encoding="utf-8") as fh:
                    n = fh.read().count("FILL-IN")
                if n:
                    problems.append(f"track {t}: {n} FILL-IN placeholders left in {os.path.basename(f)}")

    # 4. no untranslated strings left in the dictionaries
    for f in sorted(glob.glob(os.path.join(ROOT, "scripts", "i18n", "*.ja.json"))):
        with open(f, encoding="utf-8") as fh:
            d = json.load(fh)
        nulls = [k for k, v in d.items() if v is None]
        if nulls:
            problems.append(f"{os.path.basename(f)}: {len(nulls)} untranslated strings, e.g. {nulls[0][:60]!r}")

    # 5. learning paths point at real things
    school_ids = {s["id"] for s in schools["schools"]}
    for p in paths.get("paths", paths if isinstance(paths, list) else []):
        if p.get("school") not in school_ids:
            problems.append(f"paths.json: {p.get('id')} has unknown school {p.get('school')!r}")
        for step in p.get("steps", []):
            ref = step.get("track")
            if ref and ref not in tracks:
                problems.append(f"paths.json: {p.get('id')} points at unknown track {ref!r}")
            url = step.get("url")
            if url and not os.path.isfile(os.path.join(ROOT, url.split("#")[0].split("?")[0])):
                problems.append(f"paths.json: {p.get('id')} links to missing page {url}")
            if ref and step.get("lessons"):
                ids = {l["id"] for l in by_track.get(ref, [])}
                for lid in step["lessons"]:
                    if lid not in ids:
                        problems.append(f"paths.json: {p.get('id')} lists unknown lesson {ref}#{lid}")

    # Projects and Research: content valid, and the generated pages match it (run library.py after editing)
    r = subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "library.py"), "--check"],
                       capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        problems.append("library.py --check: " + (r.stderr or r.stdout).strip().replace("library.py: ", ""))
    lib = os.path.join(ROOT, "assets", "data", "library.json")
    if os.path.exists(lib):
        L = json.load(open(lib, encoding="utf-8"))
        for kind, folder in (("projects", "projects"), ("papers", "research")):
            for x in L[kind]:
                if not os.path.exists(os.path.join(ROOT, folder, x["id"] + ".html")):
                    problems.append(f"{folder}/{x['id']}.html missing: run python scripts/library.py")

    # Exam-prep courses: My progress export/import/reset must know each course's storage prefix
    pages_js = open(os.path.join(ROOT, "assets", "js", "site-pages.js"), encoding="utf-8").read()
    m = re.search(r"var PREFIXES = \[(.*?)\];", pages_js, re.S)
    known = set(re.findall(r"'([^']+)'", m.group(1))) if m else set()
    for app in sorted(glob.glob(os.path.join(ROOT, "courses", "*", "app.js"))):
        course = os.path.basename(os.path.dirname(app))
        k = re.search(r'USERS_KEY\s*=\s*"([^"]+)-users"', open(app, encoding="utf-8").read())
        if not k:
            problems.append(f"courses/{course}/app.js: no USERS_KEY found (cannot check its storage prefix)")
        elif k.group(1) + "-" not in known:
            problems.append(f"courses/{course}: storage prefix {k.group(1)}- missing from PREFIXES in "
                            "assets/js/site-pages.js (its progress would be left out of export, import and reset)")

    for n in notes:
        print("note ", n)
    for p in problems:
        print("FAIL ", p)
    print(f"check_site: {len(tracks)} tracks, {len(cat['lessons'])} lessons, {len(problems)} problems")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
