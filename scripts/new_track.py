"""Create a new Live Learning track from the template, ready to fill in.

    python scripts/new_track.py <slug> "<Title>" --school <school-id> --group "<Group title>" \
        [--group-ja "日本語"] [--lang python|notes] [--needs "English" "日本語"] [--desc "One-line description"] [--domain]

Example:
    python scripts/new_track.py retail "Retail" --school industries --group "Wave 1 domains" --lang notes --domain

What it does
  - courses/live-learning/<slug>/: index.html, four level files (core / intermediate / advanced / realworld)
    with one starter lesson each, their CSS, four practice files (quiz + Try-it) and track.js
    (cheat sheet + mini project). Every class and id starts with a prefix made from the slug.
  - adds a card for the track to the Live Learning hub (courses/live-learning/index.html)
  - adds the track to a group of its school in assets/data/schools.json (the group is created if new)
  - adds a NEEDS entry in scripts/hub_meta.py (None = "nothing, a good first track")

--domain uses the fixed outline for industry tracks (CONTRIBUTING.md, "Domain tracks"):
  (1) how the industry makes money, (2) processes, systems, data and KPIs, (3) regulation, risk and AI use
  cases, (4) a client project case and the Japan market; the cheat sheet gets a JP/EN glossary and KPI table.

Every starter lesson passes `sh scripts/llcheck.sh <slug>`. Replace every FILL-IN, add lessons (see
scripts/new-track-brief.md), then rebuild as in README.md. check_site.py fails while any FILL-IN is left,
so a half-finished track cannot go live by accident.
"""
import argparse
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LL = os.path.join(ROOT, "courses", "live-learning")

LEVELS = [  # file, level key, level name
    ("core", "core", "Foundations"),
    ("intermediate", "mid", "Intermediate"),
    ("advanced", "adv", "Advanced"),
    ("realworld", "pro", "Real world"),
]

GENERAL = {
    "core": ("What Is {t}?", "Basics", ["The problem it solves", "The three key ideas", "Where you meet it"]),
    "mid": ("{t} in Practice", "Practice", ["A typical workflow", "The tools people use", "How to tell it works"]),
    "adv": ("{t}: Trade-offs", "Depth", ["What gets hard at scale", "Two ways to do it", "Choosing between them"]),
    "pro": ("{t} at Work", "Real world", ["A client case", "Risks and how to manage them", "A first plan"]),
}
DOMAIN = {
    "core": ("How {t} Makes Money", "Business", ["Customers and what they pay for", "The value chain, step by step", "Key terms"]),
    "mid": ("{t}: Processes, Systems & KPIs", "Operations", ["Core processes", "IT systems and data", "The KPIs that matter"]),
    "adv": ("{t}: Regulation, Risk & AI", "Change", ["Rules and regulators", "Main risks", "Digital and AI use cases"]),
    "pro": ("{t}: A Client Project in Japan", "Real world", ["The client case", "The Japan market", "Your mini project"]),
}


def js(s):
    return "'" + s.replace("\\", "\\\\").replace("'", "\\'") + "'"


def prefix_for(slug):
    p = re.sub(r"[^a-z0-9]", "", slug.lower())[:10]
    return "t" + p + "-"


def level_js(slug, title, lang, lv, key, name, outline, px):
    lt, pillar, points = outline
    lt = lt.format(t=title)
    lid = slug + "-" + lv
    if lang == "notes":
        code = ["# " + lt] + ["- " + p + ": FILL-IN one short line" for p in points] + ["", "# Takeaway", "- FILL-IN the one thing to remember"]
        file = lid + ".md"
    else:
        code = ["# " + lt, "def step_one():", "    return 'FILL-IN: " + points[0] + "'", "",
                "def step_two():", "    return 'FILL-IN: " + points[1] + "'", "",
                "def step_three():", "    return 'FILL-IN: " + points[2] + "'", "",
                "print(step_one(), step_two(), step_three())"]
        file = lid.replace("-", "_") + ".py"
    lines = "[\n      " + ",\n      ".join(js(c) for c in code) + "\n    ]"
    box_ids = [px + lv + "-b" + str(k) for k in range(3)]
    boxes = " +\n      ".join(
        "I(" + js(b) + ", " + str(60 + k * 240) + ", 120, '<div class=\"hd\">" + str(k + 1) + "</div>" + html.escape(p) + "', { w: 200, cls: 'card gray hidden' })"
        for k, (b, p) in enumerate(zip(box_ids, points)))
    if lang == "notes":
        lines_for = [[1], [2], [3], [5, 6]]
    else:
        lines_for = [[1, 2], [4, 5], [7, 8], [10]]
    steps = []
    for k, p in enumerate(points):
        shown = " ".join(box_ids[:k + 1])
        steps.append("      { line: " + json.dumps(lines_for[k]) + ", say: " + js("FILL-IN: explain <b>" + html.escape(p) + "</b> in one or two sentences.") +
                     ", run: function (a) { paint(a, " + js(shown) + "); a.flash(" + js(box_ids[k]) + "); }, wait: 3000 }")
    steps.append("      { line: " + json.dumps(lines_for[3]) + ", say: " + js("FILL-IN: the takeaway of this lesson.") +
                 ", run: function (a) { paint(a, " + js(" ".join(box_ids) + " " + px + lv + "-moral") + "); }, wait: 3000 }")
    all_ids = " ".join(box_ids + [px + lv + "-moral"])
    return f"""/* {title} track: {name} lessons (level '{key}'). Built from scripts/new_track.py; replace every FILL-IN.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with {px} (CSS: {lv_css(lv)}).
 * All people, companies and figures are fictional examples. */
(function () {{
  'use strict';
  var I = LL.item;
  var ALL = {js(all_ids)};
  var paint = function (a, shown) {{
    var on = shown.split(' ');
    var off = ALL.split(' ').filter(function (id) {{ return on.indexOf(id) < 0; }});
    if (off.length) a.hide(off.join(' '));
    a.show(shown);
  }};
  var S = [];

  S.push({{
    level: '{key}', id: '{lid}', title: {js(lt)}, pillar: {js(pillar)}, file: {js(file)},
    tag: {js("FILL-IN: one sentence that says what this lesson shows.")},
    code: {lines}.join('\\n'),
    html:
      {boxes} +
      I({js(px + lv + "-moral")}, 0, 360, '<span>FILL-IN: the takeaway</span>', {{ w: 800, cls: 'moral hidden' }}),
    steps: [
{(","+chr(10)).join(steps)}
    ]
  }});

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {{}}, {{
    {js(lid)}: {{
      facts: [['FILL-IN term', 'FILL-IN what it means'], ['FILL-IN term', 'FILL-IN what it means']],
      pitfalls: ['FILL-IN a common mistake.', 'FILL-IN another common mistake.'],
      uses: ['FILL-IN where this is used at work.', 'FILL-IN another real use.'],
      interview: [{{ q: 'FILL-IN an interview question?', a: 'FILL-IN a short model answer.' }}]
    }}
  }});
}})();
"""


def lv_css(lv):
    return {"core": "core.css", "mid": "intermediate.css", "adv": "advanced.css", "pro": "realworld.css"}[lv]


def practice_js(title, lv, lid, lang):
    quiz = ",\n      ".join(
        "{ q: " + js(f"FILL-IN question {k + 1}?") + ", o: ['FILL-IN right answer', 'FILL-IN wrong answer', 'FILL-IN wrong answer', 'FILL-IN wrong answer'], a: 0,\n        why: " +
        js("FILL-IN why the right answer is right.") + " }" for k in range(4))
    sol = "FILL-IN: a model answer in plain language." if lang == "notes" else "# FILL-IN: a short Python solution\\nprint(\\'done\\')"
    return f"""/* {title} track: "Check yourself" quiz and "Try it" task for the {lv} lessons. Replace every FILL-IN.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {{}}, {{
  {js(lid)}: {{
    quiz: [
      {quiz}
    ],
    tryit: {{
      task: {js("<b>What would you do?</b> FILL-IN: a short, realistic task that uses this lesson.")},
      hint: {js("FILL-IN: one hint that points the way without giving the answer.")},
      solution: '{sol}',
      lang: '{"notes" if lang == "notes" else "python"}'
    }}
  }}
}});
"""


def track_js(title, domain, lang):
    if domain:
        sheets = """    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['FILL-IN English term', 'FILL-IN 日本語 · one-line meaning'],
        ['FILL-IN English term', 'FILL-IN 日本語 · one-line meaning']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['FILL-IN KPI', 'FILL-IN formula · what good looks like'],
        ['FILL-IN KPI', 'FILL-IN formula · what good looks like']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['FILL-IN system', 'FILL-IN what it does · main data'],
        ['FILL-IN system', 'FILL-IN what it does · main data']
      ]
    }"""
    else:
        sheets = """    {
      h: 'FILL-IN section',
      rows: [
        ['FILL-IN term', 'FILL-IN one-line meaning'],
        ['FILL-IN term', 'FILL-IN one-line meaning']
      ]
    }"""
    starter = "'FILL-IN: what to hand in'" if lang == "notes" else "['# FILL-IN: starter code (standard library only)', 'print(\"start\")'].join('\\n')"
    return f"""/* {title} track: cheat sheet + mini project (rendered by renderResource in player.js). Replace every FILL-IN. */
window.LL_TRACK = {{
  cheatsheet: [
{sheets}
  ],
  project: {{
    title: 'FILL-IN project title',
    intro: 'FILL-IN: what the learner builds and why, in two sentences.',
    steps: [
      '<b>FILL-IN step.</b> What to do.',
      '<b>FILL-IN step.</b> What to do.',
      '<b>FILL-IN step.</b> What to do.'
    ],
    starter: {starter},
    done: ['FILL-IN a checkable "done when" item', 'FILL-IN another one'],
    stretch: ['FILL-IN a stretch goal']
  }}
}};
"""


def css(px, lv):
    return f"""/* {lv} lessons: every class and id starts with {px} */
#{px}{lv}-b0, #{px}{lv}-b1, #{px}{lv}-b2 {{ min-height: 120px; }}
"""


def index_html(slug, title, desc, lang, needs_en):
    t = html.escape(title, quote=False)
    d = html.escape(desc)
    levels = "\n".join(f'  <link rel="stylesheet" href="{f}.css">' for f, _, _ in LEVELS)
    scripts = "\n".join(f'  <script>RK.load("{f}.js")</script>' for f, _, _ in LEVELS)
    practice = "\n".join(f'  <script>RK.load("practice-{f}.js")</script>' for f, _, _ in LEVELS)
    label = "Notes" if lang == "notes" else "Python"
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{t} · Live Learning</title>
  <meta name="description" content="{d}">
  <script src="../assets/js/theme.js"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap">
  <link rel="stylesheet" href="../assets/css/style.css">
{levels}
</head>
<body>
<header class="topbar">
    <span class="grow"></span>
    <button class="theme-btn" id="theme-btn" title="Toggle theme" aria-label="Toggle light / dark theme">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18V4a8 8 0 0 1 0 16z"/></svg>
    </button>
  </header>
  <div class="track">
    <aside class="side">
      <div class="side-h"><b>{t}</b><small>0 live demos · {label}</small></div>
      <nav id="scene-list" aria-label="Concepts"></nav>
    </aside>
    <main>
      <div class="scene-head">
        <div class="ll-kicker"><a class="brand" href="../index.html"><span class="brand-mark"></span>Live Learning</a> <span class="crumbs">/ <b>{t}</b></span></div>
        <div class="meta"><span class="pill" id="scene-pillar"></span><small id="scene-count"></small></div>
        <h1 id="scene-title"></h1>
        <p id="scene-tag"></p>
      </div>
      <div id="player"></div>
      <p class="kbd-hint"><kbd>Space</kbd> play / pause · <kbd>←</kbd> <kbd>→</kbd> step · <kbd>R</kbd> restart · <kbd>F</kbd> fullscreen · click the dots to jump</p>
      <nav class="pager">
        <a id="prev-scene" class="none"></a>
        <a id="next-scene" class="none"></a>
      </nav>
    </main>
  </div>
<script>RK.load("../assets/js/player.js")</script>
{scripts}
{practice}
  <script>RK.load("track.js")</script>
  <script>
    LL.mountTrack({{ title: {js(title)}, lang: '{"notes" if lang == "notes" else "python"}', scenes: [] }});
  </script>
</body>
</html>
"""


def hub_card(slug, title, desc, topics):
    t = html.escape(title, quote=False)
    spans = "".join(f"<span>{html.escape(x, quote=False)}</span>" for x in topics[:6])
    return f"""      <a class="track-card ready" href="{slug}/index.html">
        <div class="preview" aria-hidden="true">
          <div class="pv-mlo">{spans}<i class="tok"></i></div>
        </div>
        <div class="tc-body">
          <div class="tc-top"><h3>{t}</h3><span class="pill live" data-n="4"><i></i> 4 live demos</span></div>
          <p>{html.escape(desc, quote=False)}</p>
          <div class="topics">{spans}</div>
          <p class="tc-meta"><b>Needs</b> nothing · About 1 h</p>
          <span class="cta">Start watching →</span>
        </div>
      </a>
"""


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug")
    ap.add_argument("title")
    ap.add_argument("--school", required=True)
    ap.add_argument("--group", required=True, help="group title on the school page (created if new)")
    ap.add_argument("--group-ja", help="Japanese group title; needed when the group is new")
    ap.add_argument("--lang", choices=["python", "notes"], default="python")
    ap.add_argument("--needs", nargs=2, metavar=("EN", "JA"), help="what to know first; omit for none")
    ap.add_argument("--desc", default=None)
    ap.add_argument("--domain", action="store_true", help="industry track: the fixed domain outline")
    a = ap.parse_args()

    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", a.slug):
        sys.exit("slug: lower-case letters, digits and hyphens only (it becomes the URL)")
    out = os.path.join(LL, a.slug)
    if os.path.exists(out):
        sys.exit(f"{out} already exists")
    sp = os.path.join(ROOT, "assets", "data", "schools.json")
    schools = json.load(open(sp, encoding="utf-8"))
    school = next((s for s in schools["schools"] if s["id"] == a.school), None)
    if not school:
        sys.exit("unknown school; one of: " + ", ".join(s["id"] for s in schools["schools"]))
    if not a.group_ja and not any(g["t"] == a.group for g in school["groups"]):
        sys.exit(f"'{a.group}' is a new group in {a.school}: give its Japanese title with --group-ja")

    outline = DOMAIN if a.domain else GENERAL
    desc = a.desc or (f"FILL-IN: one line on what {a.title} covers.")
    px = prefix_for(a.slug)
    os.makedirs(out)

    def w(name, text):
        with open(os.path.join(out, name), "w", encoding="utf-8", newline="\n") as f:
            f.write(text)

    w("index.html", index_html(a.slug, a.title, desc, a.lang, a.needs))
    for f, key, name in LEVELS:
        w(f + ".js", level_js(a.slug, a.title, a.lang, key, key, name, outline[key], px))
        w(f + ".css", css(px, key))
        w("practice-" + f + ".js", practice_js(a.title, name, a.slug + "-" + key, a.lang))
    w("track.js", track_js(a.title, a.domain, a.lang))

    # hub card: after the last track card on the hub (schools.py moves it into its school's section)
    hp = os.path.join(LL, "index.html")
    hub = open(hp, encoding="utf-8").read()
    i = hub.rfind("</a>\n    </section>")
    if i < 0:
        sys.exit("could not find where to add the hub card")
    i += len("</a>\n")
    topics = [o[0].format(t=a.title).replace(a.title + ": ", "") for o in outline.values()]
    hub = hub[:i] + hub_card(a.slug, a.title, desc, topics) + hub[i:]
    open(hp, "w", encoding="utf-8", newline="").write(hub)

    # school group
    g = next((g for g in school["groups"] if g["t"] == a.group), None)
    if not g:
        g = {"t": a.group, "tj": a.group_ja, "tracks": []}
        school["groups"].append(g)
    g["tracks"].append(a.slug)
    with open(sp, "w", encoding="utf-8", newline="\n") as f:
        json.dump(schools, f, ensure_ascii=False, indent=2)
        f.write("\n")

    # NEEDS entry
    hm = os.path.join(ROOT, "scripts", "hub_meta.py")
    src = open(hm, encoding="utf-8").read()
    k = src.index("NEEDS = {")
    end = src.index("\n}\n", k)
    val = "NONE" if not a.needs else "(" + json.dumps(a.needs[0], ensure_ascii=False) + ", " + json.dumps(a.needs[1], ensure_ascii=False) + ")"
    src = src[:end] + f"\n    {json.dumps(a.slug)}: {val},  # added by new_track.py" + src[end:]
    open(hm, "w", encoding="utf-8", newline="").write(src)

    print(f"created courses/live-learning/{a.slug}/ (prefix {px}, {a.lang}{', domain outline' if a.domain else ''})")
    print("next: fill in every FILL-IN (scripts/new-track-brief.md), check with  sh scripts/llcheck.sh " + a.slug)
    print("then rebuild as in README.md and translate the new strings (build.py --extract)")


if __name__ == "__main__":
    main()
