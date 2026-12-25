"""Build the Schools structure of Learn With RK from assets/data/schools.json.

    node scripts/build_catalog.mjs     (lesson counts, titles)
    python scripts/schools.py          this script
    python scripts/hub_meta.py         (Needs · time lines, Start-here box)
    python scripts/build.py            (shell + Japanese layer)
    node scripts/build_catalog.mjs     (catalog sections are now the schools)

What it does (safe to run any number of times):
1. Checks schools.json: every Live Learning track in exactly one group, every path in a known school.
2. Regroups the Live Learning hub (courses/live-learning/index.html) into one section per school,
   in school and group order. Track cards are moved, never rewritten.
3. Writes schools/index.html (all schools) and schools/<id>.html (one page per school).
4. Writes the school tiles and the site numbers on the home page (between <!--sc:...--> markers).
5. Puts the Japanese for every string it writes into scripts/i18n/site.ja.json and
   live-learning.ja.json (only where the dictionary has no value yet).

JLPT Books Learning (courses/japanese-jlpt) is never touched: it is only linked to.
Markers here are <!--sc:...-->, never <!--rk:...--> (build.py strips rk: blocks).
"""
import datetime
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPTS = os.path.join(ROOT, "scripts")
sys.path.insert(0, SCRIPTS)
import hub_meta  # noqa: E402  (NEEDS, hours, NEW, NEW_UNTIL)

DATA = os.path.join(ROOT, "assets", "data")
HUB = os.path.join(ROOT, "courses", "live-learning", "index.html")
HOME = os.path.join(ROOT, "index.html")
OUT = os.path.join(ROOT, "schools")
SITE_DICT = os.path.join(SCRIPTS, "i18n", "site.ja.json")
LL_DICT = os.path.join(SCRIPTS, "i18n", "live-learning.ja.json")

site_ja, ll_ja = {}, {}


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def write(p, text):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def e(s):
    """Text for HTML (no quotes escaped, as the build's keys keep them)."""
    return html.escape(s, quote=False)


def ea(s):
    return html.escape(s, quote=True)


def tr(en, ja, d=None):
    """Register the Japanese for one block of HTML (en / ja are HTML) and return the English."""
    (site_ja if d is None else d)[en] = ja
    return en


def tra(en, ja):
    """Same for an attribute value (the build keys attributes by their unescaped text)."""
    site_ja[html.unescape(en)] = html.unescape(ja)
    return ea(en)


def plural(n, one, many):
    return one if n == 1 else many


# ------------------------------------------------------------------ data
S = json.load(open(os.path.join(DATA, "schools.json"), encoding="utf-8"))
SCHOOLS, COURSES = S["schools"], S["courses"]
CAT = json.load(open(os.path.join(DATA, "catalog.json"), encoding="utf-8"))
PATHS = json.load(open(os.path.join(DATA, "paths.json"), encoding="utf-8"))["paths"]
TRACK = {t["f"]: t for t in CAT["tracks"]}
NLESS = {}
for l in CAT["lessons"]:
    NLESS[l["k"]] = NLESS.get(l["k"], 0) + 1


def n_of(f):
    return NLESS.get(f) or TRACK[f]["n"]


def check():
    seen = {}
    ids = [s["id"] for s in SCHOOLS]
    for s in SCHOOLS:
        for g in s["groups"]:
            for f in g["tracks"]:
                if f in seen:
                    raise SystemExit(f"schools.py: {f} is in {seen[f]} and {s['id']}")
                if f not in TRACK:
                    raise SystemExit(f"schools.py: {s['id']} lists {f}, which is not a Live Learning track")
                seen[f] = s["id"]
        for c in s["courses"]:
            if c not in COURSES:
                raise SystemExit(f"schools.py: {s['id']} lists course {c}, which is not in 'courses'")
    missing = sorted(set(TRACK) - set(seen))
    if missing:
        raise SystemExit("schools.py: give these tracks a school in schools.json: " + ", ".join(missing))
    for p in PATHS:
        if p.get("school") not in ids:
            raise SystemExit(f"schools.py: path {p['id']} needs a 'school' (one of {', '.join(ids)})")
    pids = {p["id"] for p in PATHS}
    for st in S.get("start", []):
        for f in st["tracks"]:
            if f not in TRACK:
                raise SystemExit(f"schools.py: start '{st['id']}' lists {f}, which is not a track")
        if st.get("path") and st["path"] not in pids:
            raise SystemExit(f"schools.py: start '{st['id']}' points at unknown path {st['path']}")
    return seen


def tracks_of(s):
    return [f for g in s["groups"] for f in g["tracks"]]


def lessons_of(s):
    return sum(n_of(f) for f in tracks_of(s))


def is_new(f):
    return f in hub_meta.NEW and datetime.date.today().isoformat() <= hub_meta.NEW_UNTIL


# ------------------------------------------------------------------ 2. Live Learning hub
def regroup_hub():
    src = read(HUB)
    src = re.sub(r"<!--hub:(\w+)-->.*?<!--/hub:\1-->\s*", "", src, flags=re.S)
    cards = {}
    for m in re.finditer(r'[ \t]*(<a class="track-card[^"]*" href="([\w-]+)/index\.html">.*?</a>)', src, flags=re.S):
        cards[m.group(2)] = m.group(1)
    missing = sorted(set(TRACK) - set(cards))
    if missing:
        raise SystemExit("schools.py: no hub card for " + ", ".join(missing))
    first = re.search(r"<h[23] ", src[src.find('id="no-results"'):])
    first = src.find('id="no-results"') + first.start() if first else -1
    end = src.find("</main>")
    if first < 0 or end < first:
        raise SystemExit("schools.py: could not find the hub sections")
    out = []
    for s in SCHOOLS:
        if not s["groups"]:
            continue
        head = tr(f'{e(s["t"])} <small>{e(s["d"])}</small>', f'{e(s["tj"])} <small>{e(s["dj"])}</small>', ll_ja)
        # sections are h2, track cards h3 (the page title is the h1)
        body = "\n".join("      " + re.sub(r'(<div class="tc-top">)<h2\b([^>]*)>([\s\S]*?)</h2>', r'\1<h3\2>\3</h3>', cards[f])
                          for f in tracks_of(s))
        out.append(f'    <h2 class="sec-h">{head}</h2>\n    <section class="tracks">\n{body}\n    </section>\n')
    src = src[:first] + "\n".join(out) + "\n  " + src[end:]
    write(HUB, src)


# ------------------------------------------------------------------ shared pieces
NEW_EN, NEW_JA = "New", "新着"


def tile(s, p):
    """One school tile (home page and schools/index.html). p = path prefix to the site root."""
    ts = tracks_of(s)
    if ts:
        count = tr(f'<b>{len(ts)}</b> {plural(len(ts), "track", "tracks")} · <b>{lessons_of(s)}</b> lessons',
                   f'<b>{len(ts)}</b> トラック · <b>{lessons_of(s)}</b> レッスン')
        names = [TRACK[f] for f in ts[:4]]
        top = tr(" · ".join(e(t["t"]) for t in names) + (" · …" if len(ts) > 4 else ""),
                 " · ".join(e(t.get("tj") or t["t"]) for t in names) + (" · …" if len(ts) > 4 else ""))
    else:
        k = len(s["soon"])
        count = tr(f"<b>Coming soon</b> · {k} topics planned", f"<b>近日公開</b> · {k} テーマを予定")
        top = tr(" · ".join(e(x["t"]) for x in s["soon"][:4]) + " · …",
                 " · ".join(e(x["tj"]) for x in s["soon"][:4]) + " · …")
    soon = " sc-soon-tile" if not ts else ""
    return (f'      <a class="rk-card sc-tile s-{s["id"]}{soon}" href="{p}schools/{s["id"]}.html" data-school="{s["id"]}">\n'
            f'        <span class="sc-ic" aria-hidden="true">{e(s["icon"])}</span>\n'
            f'        <h3>{tr(e(s["t"]), e(s["tj"]))}</h3>\n'
            f'        <p>{tr(e(s["d"]), e(s["dj"]))}</p>\n'
            f'        <p class="sc-count">{count}</p>\n'
            f'        <p class="sc-top">{top}</p>\n'
            f'      </a>')


def course_card(cid, p):
    c = COURSES[cid]
    return (f'      <a class="rk-card sc-course {c["cls"]}" href="{p}{c["url"]}">\n'
            f'        <span class="sc-cic" aria-hidden="true">{e(c["icon"])}</span>\n'
            f'        <div class="sc-ct"><h3>{tr(e(c["t"]), e(c["tj"]))}</h3>'
            f'<p>{tr(e(c["d"]), e(c["dj"]))}</p></div>\n'
            f'      </a>')


def page(title_en, title_ja, desc_en, desc_ja, body, feature, school=""):
    t = tr(e(title_en), e(title_ja))
    d = tra(desc_en, desc_ja)
    ds = f' data-school="{school}"' if school else ""
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{t}</title>
  <meta name="description" content="{d}">
  <link rel="manifest" href="../manifest.webmanifest">
  <link rel="stylesheet" href="../assets/css/hub.css">
  <link rel="stylesheet" href="../assets/css/features.css">
  <link rel="stylesheet" href="../assets/css/schools.css">
</head>
<body data-feature="{feature}"{ds}>
<main class="hub sc-page" id="main">
{body}
  </main>
<script src="../assets/js/site-schools.js"></script>
</body>
</html>
"""


# ------------------------------------------------------------------ 3a. schools/index.html
def schools_index():
    live = [s for s in SCHOOLS if s["groups"]]
    nt = sum(len(tracks_of(s)) for s in SCHOOLS)
    nl = sum(lessons_of(s) for s in SCHOOLS)
    lead = tr(f"Everything on Learn With RK, grouped into {len(SCHOOLS)} schools. Pick a school to see its tracks, "
              f"courses and learning paths. {nt} animated tracks and {nl} lessons so far, with more on the way.",
              f"Learn With RK のすべてを {len(SCHOOLS)} つのスクールにまとめました。スクールを選ぶと、そのトラック・コース・"
              f"学習パスが見られます。現在、アニメーションのトラックは {nt}、レッスンは {nl}。今後も増えていきます。")
    tiles = "\n".join(tile(s, "../") for s in SCHOOLS)
    courses = "\n".join(course_card(c, "../") for c in COURSES)
    body = f"""    <section class="ft-head">
      <p class="rk-kicker">{tr("Learn With RK", "Learn With RK")}</p>
      <h1 class="rk-h1">{tr("Schools", "スクール")}</h1>
      <p class="rk-lead">{lead}</p>
    </section>
    <h2 class="rk-sr" id="sc-all-h">{tr("All schools", "すべてのスクール")}</h2>
    <section class="sc-tiles" aria-labelledby="sc-all-h">
{tiles}
    </section>

    <div class="hub-sec-title"><h2>{tr("Courses", "コース")}</h2><span>{tr("Long courses with their own look", "独自のデザインを持つ長めのコース")}</span></div>
    <section class="sc-courses">
{courses}
      <a class="rk-card sc-course c-live" href="../courses/live-learning/index.html">
        <span class="sc-cic" aria-hidden="true">▶</span>
        <div class="sc-ct"><h3>{tr("All Live Learning tracks", "ライブラーニングの全トラック")}</h3><p>{tr(f"Every animated track on one page: {nt} tracks, {nl} lessons, with search and category tabs.", f"アニメーションのトラックを 1 ページで一覧：{nt} トラック・{nl} レッスン。検索とカテゴリのタブ付き。")}</p></div>
      </a>
    </section>"""
    write(os.path.join(OUT, "index.html"),
          page("Schools · Learn With RK", "スクール · Learn With RK",
               f"All {len(SCHOOLS)} schools of Learn With RK: AI & Data, Software Engineering, Cloud, Product, Business, Japanese, Mind & Life and Industries.",
               f"Learn With RK の {len(SCHOOLS)} つのスクール：AI & データ、ソフトウェアエンジニアリング、クラウド、プロダクト、ビジネス、日本語、心と暮らし、業界。",
               body, "schools"))
    return len(live)


# ------------------------------------------------------------------ 3b. schools/<id>.html
def need(f):
    nd = hub_meta.NEEDS.get(f)
    return (nd[0], nd[1]) if nd else ("nothing, a good first track", "なし（最初の一歩に最適）")


def jlpt_choices():
    """TASKS 3.14: per JLPT level, three clear ways to study. JLPT Books Learning is only linked to, never changed."""
    rows = []
    for lv in ["n5", "n4", "n3", "n2", "n1"]:
        L = lv.upper()
        ll, og, bk = (f"../courses/live-learning/jlpt-{lv}/index.html", f"../courses/jlpt-original-{lv}/index.html",
                      f"../courses/japanese-jlpt/{lv}/index.html")
        def row(live, ani, orig, full, mock, books, book):
            return (f'<span class="sc-jl-lv">{L}</span>'
                    f' <a class="sc-jl-c" href="{ll}"><b>{live}</b><span>{ani}</span></a>'
                    f' <a class="sc-jl-c" href="{og}"><b>{orig}</b><span>{full}</span></a>'
                    f' <a class="sc-jl-c sc-jl-x" href="{og}#exams">{mock}</a>'
                    f' <a class="sc-jl-c" href="{bk}"><b>{books}</b><span>{book}</span></a>')
        en = row("Live Learning", "Animated lessons, four levels", f"JLPT Original {L}", "Full course, our own material",
                 "Mock exams", f"JLPT Books Learning {L}", "Book-based course")
        ja = row("ライブラーニング", "アニメーションで学ぶ 4 段階", f"JLPT オリジナル {L}", "オリジナル教材のフルコース",
                 "模擬試験", f"JLPT 書籍学習 {L}", "書籍にもとづくコース")
        rows.append(f'        <li class="sc-jl-row">{tr(en, ja)}</li>')
    rows_html = "\n".join(rows)
    return f"""    <section class="rk-card sc-jlpt" aria-labelledby="sc-jl-h">
      <h2 id="sc-jl-h">{tr("JLPT: three ways to study each level", "JLPT：レベルごとに 3 つの学び方")}</h2>
      <p>{tr("Watch the ideas animated, take the full original course with mock exams, or use the book-based course.",
             "アニメーションで考え方を見る、模擬試験つきのオリジナルコースで学ぶ、書籍にもとづくコースを使う、の 3 つから選べます。")}</p>
      <ul class="sc-jl">
{rows_html}
      </ul>
    </section>"""


def track_card(f):
    t, n = TRACK[f], n_of(f)
    h = hub_meta.hours(n)
    ne, nj = need(f)
    new = ""
    if is_new(f):
        new = f'\n          <span class="sc-new" data-new-until="{hub_meta.NEW_UNTIL}">{tr(NEW_EN, NEW_JA)}</span>'
    beg = " data-beg" if not hub_meta.NEEDS.get(f) else ""
    nw = " data-new" if new else ""
    return (f'        <a class="rk-card sc-track" href="../courses/live-learning/{f}/index.html" data-f="{f}" data-n="{n}"{beg}{nw}>{new}\n'
            f'          <h3>{tr(e(t["t"]), e(t.get("tj") or t["t"]))}</h3>\n'
            f'          <p>{tr(e(t["d"]), e(t.get("dj") or t["d"]))}</p>\n'
            f'          <p class="sc-meta">{tr(f"<b>{n}</b> lessons · About {h} h", f"<b>{n}</b> レッスン · 約 {h} 時間")}</p>\n'
            f'          <p class="sc-need">{tr(f"<b>Needs</b> {ne}", f"<b>前提</b> {nj}")}</p>\n'
            f'        </a>')


def school_page(i, s):
    ts = tracks_of(s)
    paths = [p for p in PATHS if p["school"] == s["id"]]
    nl = lessons_of(s)
    facts = []
    if ts:
        facts.append(tr(f'<b>{len(ts)}</b> {plural(len(ts), "track", "tracks")}', f"<b>{len(ts)}</b> トラック"))
        facts.append(tr(f"<b>{nl}</b> lessons", f"<b>{nl}</b> レッスン"))
    if paths:
        facts.append(tr(f'<b>{len(paths)}</b> {plural(len(paths), "learning path", "learning paths")}', f"<b>{len(paths)}</b> 学習パス"))
    if s["courses"]:
        k = len(s["courses"])
        facts.append(tr(f'<b>{k}</b> {plural(k, "course", "courses")}', f"<b>{k}</b> コース"))
    if not ts:
        facts.append(tr(f'<b>{len(s["soon"])}</b> topics planned', f'<b>{len(s["soon"])}</b> テーマを予定'))
    facts_html = "".join(f"<li>{x}</li>" for x in facts)

    parts = [f"""    <p class="sc-crumbs">{tr(f'<a href="index.html">Schools</a> <span aria-hidden="true">›</span> {e(s["t"])}', f'<a href="index.html">スクール</a> <span aria-hidden="true">›</span> {e(s["tj"])}')}</p>
    <section class="sc-hero s-{s["id"]}">
      <span class="sc-ic sc-ic-lg" aria-hidden="true">{e(s["icon"])}</span>
      <div>
        <p class="rk-kicker">{tr(f"School {i + 1} of {len(SCHOOLS)}", f"スクール {i + 1} / {len(SCHOOLS)}")}</p>
        <h1 class="rk-h1">{tr(e(s["t"]), e(s["tj"]))}</h1>
        <p class="rk-lead">{tr(e(s["d"]), e(s["dj"]))}</p>
        <ul class="sc-facts">{facts_html}</ul>
      </div>
    </section>"""]

    if s["id"] == "japanese":
        parts.append(jlpt_choices())

    if ts:
        parts.append(f"""    <div class="sc-tools">
      <label class="sc-find"><span class="ft-sr">{tr("Filter tracks", "トラックを絞り込む")}</span><input id="sc-q" type="search" autocomplete="off" placeholder="{tra("Filter tracks in this school…", "このスクールのトラックを絞り込む…")}"></label>
      <div class="sc-chips" role="group" aria-label="{tra("Show", "表示")}">
        <button type="button" class="ft-chip on" data-show="all" aria-pressed="true">{tr("All", "すべて")}</button>
        <button type="button" class="ft-chip" data-show="beg" aria-pressed="false">{tr("No prerequisites", "前提なし")}</button>
        <button type="button" class="ft-chip" data-show="started" aria-pressed="false">{tr("Started", "学習中")}</button>
        <button type="button" class="ft-chip" data-show="new" aria-pressed="false">{tr("New", "新着")}</button>
      </div>
    </div>
    <p class="ft-empty sc-none" id="sc-none" hidden>{tr("No tracks match. Try another word or show all.", "一致するトラックはありません。別の語で試すか、「すべて」を選んでください。")}</p>""")
        for gi, g in enumerate(s["groups"]):
            cards = "\n".join(track_card(f) for f in g["tracks"])
            parts.append(f"""    <section class="sc-group" aria-labelledby="g{gi}">
      <h2 class="sc-gh" id="g{gi}">{tr(f'{e(g["t"])} <small>{len(g["tracks"])} {plural(len(g["tracks"]), "track", "tracks")}</small>', f'{e(g["tj"])} <small>{len(g["tracks"])} トラック</small>')}</h2>
      <div class="sc-grid">
{cards}
      </div>
    </section>""")

    if s["courses"]:
        cc = "\n".join(course_card(c, "../") for c in s["courses"])
        note = ""
        if "japanese-jlpt" in s["courses"]:
            note = (f'\n    <p class="sc-note">{tr("JLPT Books Learning is the book-based JLPT course, kept as its own separate section. "
                                                    "The JLPT tracks above are original animated practice.",
                                                    "JLPT 書籍学習は書籍にもとづく JLPT コースで、独立したセクションとして残しています。"
                                                    "上の JLPT トラックはオリジナルのアニメーション演習です。")}</p>')
        parts.append(f"""    <div class="hub-sec-title"><h2>{tr("Courses", "コース")}</h2></div>
    <section class="sc-courses">
{cc}
    </section>{note}""")

    if paths:
        pc = "\n".join(
            f'      <a class="rk-card sc-path" href="../paths.html#{p["id"]}"><span class="sc-cic" aria-hidden="true">{e(p.get("icon", ""))}</span>'
            f'<div class="sc-ct"><h3>{tr(e(p["t"]), e(p["tj"]))}</h3><p>{tr(e(p["d"]), e(p["dj"]))}</p></div></a>'
            for p in paths)
        parts.append(f"""    <div class="hub-sec-title"><h2>{tr("Learning paths", "学習パス")}</h2><span>{tr("Guided routes through these tracks", "トラックを順番にたどるルート")}</span></div>
    <section class="sc-courses">
{pc}
    </section>""")

    if s["soon"]:
        items = "".join(f'<li>{tr(e(x["t"]), e(x["tj"]))}</li>' for x in s["soon"])
        title = tr("Coming soon", "近日公開") if not ts else tr("Planned next", "今後の予定")
        parts.append(f"""    <section class="rk-card sc-soon">
      <h2>{title}</h2>
      <p>{tr("On the roadmap, not available yet.", "ロードマップに入っている予定のテーマです（まだ公開していません）。")}</p>
      <ul>{items}</ul>
    </section>""")

    others = "".join(
        "<li>" + tr(f'<a class="s-{o["id"]}" href="{o["id"]}.html"><span aria-hidden="true">{e(o["icon"])}</span> {e(o["t"])}</a>',
                    f'<a class="s-{o["id"]}" href="{o["id"]}.html"><span aria-hidden="true">{e(o["icon"])}</span> {e(o["tj"])}</a>') + "</li>"
        for o in SCHOOLS if o is not s)
    parts.append(f"""    <nav class="sc-other" aria-label="{tra("Other schools", "ほかのスクール")}">
      <h2>{tr("Other schools", "ほかのスクール")}</h2>
      <ul>{others}</ul>
    </nav>""")

    write(os.path.join(OUT, f'{s["id"]}.html'),
          page(f'{s["t"]} · Schools · Learn With RK', f'{s["tj"]} · スクール · Learn With RK',
               s["d"], s["dj"], "\n\n".join(parts), "school", s["id"]))


# ------------------------------------------------------------------ 4. home page
def start_picker():
    """"Start here if you're new to…": one tab per topic, each with four first tracks in order and a path.
    Without JavaScript every panel shows; site-schools.js turns the buttons into tabs."""
    paths = {p["id"]: p for p in PATHS}
    tabs, panels = [], []
    for k, st in enumerate(S.get("start", [])):
        sel = "true" if k == 0 else "false"
        tabs.append(f'        <button type="button" role="tab" id="st-t-{st["id"]}" aria-controls="st-{st["id"]}" '
                    f'aria-selected="{sel}"{"" if k == 0 else " tabindex=\"-1\""}>{tr(e(st["t"]), e(st["tj"]))}</button>')
        items = []
        for f in st["tracks"]:
            t = TRACK[f]
            h = hub_meta.hours(n_of(f))
            en = f'<a href="courses/live-learning/{f}/index.html"><b>{e(t["t"])}</b><span>About {h} h · {n_of(f)} lessons</span></a>'
            ja = f'<a href="courses/live-learning/{f}/index.html"><b>{e(t.get("tj") or t["t"])}</b><span>約 {h} 時間 · {n_of(f)} レッスン</span></a>'
            items.append(f'            <li data-track="{f}">{tr(en, ja)}</li>')
        more = ""
        if st.get("path"):
            p = paths[st["path"]]
            more = ('          <p class="sc-start-more">' +
                    tr(f'Want the full route? Follow the <a href="paths.html#{p["id"]}">{e(p["t"])}</a> learning path →',
                       f'全体の道のりは学習パス「<a href="paths.html#{p["id"]}">{e(p["tj"])}</a>」へ →') + '</p>\n')
        panels.append(f'        <div class="rk-card sc-start-panel" role="tabpanel" id="st-{st["id"]}" aria-labelledby="st-t-{st["id"]}">\n'
                      f'          <ol class="sc-start-steps">\n' + "\n".join(items) + '\n          </ol>\n' + more +
                      '        </div>')
    return ('      <div class="sc-start-tabs" role="tablist" aria-label="' + tra("Topics", "テーマ") + '">\n' +
            "\n".join(tabs) + '\n      </div>\n' + "\n".join(panels))


def home():
    src = read(HOME)
    nt = sum(len(tracks_of(s)) for s in SCHOOLS)
    nl = sum(lessons_of(s) for s in SCHOOLS)
    stats = "\n".join([
        f'        <div class="rk-card hub-stat">{tr(f"<b>{len(SCHOOLS)}</b><span>Schools</span>", f"<b>{len(SCHOOLS)}</b><span>スクール</span>")}</div>',
        f'        <div class="rk-card hub-stat">{tr(f"<b>{nt}</b><span>Animated tracks</span>", f"<b>{nt}</b><span>アニメーションのトラック</span>")}</div>',
        f'        <div class="rk-card hub-stat">{tr(f"<b>{nl}</b><span>Live lessons</span>", f"<b>{nl}</b><span>ライブレッスン</span>")}</div>',
        f'        <div class="rk-card hub-stat">{tr(f"<b>{len(PATHS)}</b><span>Learning paths</span>", f"<b>{len(PATHS)}</b><span>学習パス</span>")}</div>',
    ])
    tiles = "\n".join(tile(s, "") for s in SCHOOLS)
    for name, block in (("stats", stats), ("schools", tiles), ("start", start_picker())):
        src, k = re.subn(r"(<!--sc:%s-->).*?(<!--/sc:%s-->)" % (name, name),
                         lambda m: m.group(1) + "\n" + block + "\n      " + m.group(2), src, flags=re.S)
        if not k:
            raise SystemExit(f"schools.py: no <!--sc:{name}--> marker in index.html")
    write(HOME, src)


# ------------------------------------------------------------------ 5. dictionaries
def merge(path, ja):
    d = json.load(open(path, encoding="utf-8"))
    added = 0
    for k, v in ja.items():
        if d.get(k) is None:
            d[k] = v
            added += 1
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
        f.write("\n")
    return added


def main():
    check()
    regroup_hub()
    live = schools_index()
    for i, s in enumerate(SCHOOLS):
        school_page(i, s)
    home()
    a = merge(SITE_DICT, site_ja)
    b = merge(LL_DICT, ll_ja)
    print(f"schools: {len(SCHOOLS)} schools ({live} with tracks), {len(TRACK)} tracks, {len(PATHS)} paths; "
          f"{a + b} Japanese strings added")


if __name__ == "__main__":
    main()
