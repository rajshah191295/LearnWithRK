"""Create a new exam-prep course from the course template (the AWS AI Strategist engine).

    python scripts/new_course.py <slug> "<Title>" --code SAA-C03 --provider AWS --school cloud-security \
        [--desc "One line"] [--tj "日本語タイトル"] [--dj "日本語の説明"]

What it does
  - courses/<slug>/index.html: the AWS course page with this course's name, code and data files
  - courses/<slug>/app.js: the AWS course engine, made data-driven: roadmap, practice-exam intro, pass
    mark and the "services" heading come from the course data; storage keys use the slug
  - courses/<slug>/data/: starter data from scripts/templates/course/data (one domain, one lesson, a quiz,
    a short exam, exam facts, glossary) with FILL-IN placeholders
  - assets/css/courses/<slug>.css: a copy of the AWS palette, to change to the course's own colours
  - assets/data/schools.json: a course card, listed on its school's page

The data format is documented in scripts/templates/course/README.md. Questions must be our own
(CONTRIBUTING.md, "Originality"). Then: python scripts/schools.py && python scripts/build.py --extract,
translate, python scripts/build.py.
"""
import argparse
import json
import os
import re
import shutil
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import course_engine_fix  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "courses", "aws-ai-strategist")
TPL = os.path.join(ROOT, "scripts", "templates", "course")


def must_sub(pattern, repl, s, what, flags=0, count=0):
    s2, n = re.subn(pattern, repl, s, count=count, flags=flags)
    if not n:
        sys.exit(f"new_course.py: could not find {what} in the AWS course; update the template script")
    return s2


def make_app(src, slug):
    s = src
    s = s.replace("window.AIB_DATA", "window.COURSE_DATA")
    s = must_sub(r'"aib-c01-', f'"{slug}-', s, "storage keys")
    # roadmap from data
    s = must_sub(r"const ROADMAP=\[[\s\S]*?\n\];\n", "const ROADMAP=D.roadmap||[];\n", s, "the roadmap", count=1)
    # practice-exam intro from data
    s = must_sub(r'(<h1>Practice exams</h1><p class="muted small">)[^<]*(</p>)',
                 r'\1${esc((D.examInfo||{}).examsIntro||"")}\2', s, "the practice-exam intro", count=1)
    # services heading from data
    s = must_sub(r"AWS services cheat sheet", '${esc((D.examInfo||{}).servicesTitle||"Key services")}', s, "the services heading")
    # pass mark from data
    s = must_sub(r">=700\b", ">=PASS", s, "the pass mark")
    s = must_sub(r"(const D = window\.COURSE_DATA \|\| \{\};\n)",
                 r"\1const PASS = (D.examInfo && D.examInfo.passingScore) || 700;\n", s, "the data object", count=1)
    return course_engine_fix.generalize(s)    # any number of domains, the course's own pass mark


def make_index(src, slug, title, code, provider, desc):
    s = re.sub(r"<!--rk:([a-z]+)-->[\s\S]*?<!--/rk:\1-->\n?", "", src)
    s = re.sub(r' data-i18n(-a)?="[^"]*"', "", s)
    s = must_sub(r"<title>[^<]*</title>", f"<title>{code} {title}</title>", s, "the title", count=1)
    s = must_sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', s, "the description", count=1)
    s = must_sub(r"AWS · AIB-C01", f"{provider} · {code}", s, "the brand code")
    s = must_sub(r"AI Business Strategist Prep", f"{title}", s, "the brand name")
    scripts = "".join(f'<script src="data/{n}.js"></script>\n' for n in ("domain1", "exam1", "reference"))
    # build.py turns <script src="x.js"> into <script>RK.load("x.js")</script>; accept both forms
    s = must_sub(r'((?:<script src="data/[^"]+"></script>|<script>RK\.load\("data/[^"]+"\)</script>)\n)+', scripts, s,
                 "the data scripts", count=1)
    return s


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug")
    ap.add_argument("title")
    ap.add_argument("--code", required=True, help="exam code, e.g. SAA-C03")
    ap.add_argument("--provider", required=True, help="who runs the exam, e.g. AWS, IPA, PMI")
    ap.add_argument("--school", required=True)
    ap.add_argument("--desc", default=None)
    ap.add_argument("--tj", default=None, help="Japanese title")
    ap.add_argument("--dj", default=None, help="Japanese description")
    a = ap.parse_args()

    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", a.slug):
        sys.exit("slug: lower-case letters, digits and hyphens only")
    out = os.path.join(ROOT, "courses", a.slug)
    if os.path.exists(out):
        sys.exit(f"{out} already exists")
    sp = os.path.join(ROOT, "assets", "data", "schools.json")
    schools = json.load(open(sp, encoding="utf-8"))
    school = next((s for s in schools["schools"] if s["id"] == a.school), None)
    if not school:
        sys.exit("unknown school; one of: " + ", ".join(s["id"] for s in schools["schools"]))
    desc = a.desc or f"Self-study course for the {a.provider} {a.code} exam: lessons, quizzes, timed practice exams, flashcards."

    app = make_app(open(os.path.join(SRC, "app.js"), encoding="utf-8").read(), a.slug)
    page = make_index(open(os.path.join(SRC, "index.html"), encoding="utf-8").read(), a.slug, a.title, a.code, a.provider, desc)

    os.makedirs(os.path.join(out, "data"))
    open(os.path.join(out, "app.js"), "w", encoding="utf-8", newline="\n").write(app)
    open(os.path.join(out, "index.html"), "w", encoding="utf-8", newline="\n").write(page)
    for f in sorted(os.listdir(os.path.join(TPL, "data"))):
        shutil.copy(os.path.join(TPL, "data", f), os.path.join(out, "data", f))
    css_src = os.path.join(ROOT, "assets", "css", "courses", "aws-ai-strategist.css")
    css_dst = os.path.join(ROOT, "assets", "css", "courses", a.slug + ".css")
    css = open(css_src, encoding="utf-8").read()
    open(css_dst, "w", encoding="utf-8", newline="\n").write(
        f"/* {a.title}: palette copied from the AWS course; change it to this course's own colours. */\n" + css)

    schools.setdefault("courses", {})[a.slug] = {
        "url": f"courses/{a.slug}/index.html", "icon": "✎", "cls": "s-" + a.school,
        "t": f"{a.title} ({a.code})", "tj": (a.tj or a.title) + f"（{a.code}）",
        "d": desc, "dj": a.dj or desc,
    }
    school.setdefault("courses", []).append(a.slug)
    with open(sp, "w", encoding="utf-8", newline="\n") as f:
        json.dump(schools, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print(f"created courses/{a.slug}/ ({a.provider} {a.code}) in school {a.school}")
    print("next: write the data (scripts/templates/course/README.md), pick a palette in", os.path.relpath(css_dst, ROOT))
    print("then: python scripts/schools.py && python scripts/build.py --extract, translate, python scripts/build.py")


if __name__ == "__main__":
    main()
