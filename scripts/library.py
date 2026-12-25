"""Write the Projects and Research pages from scripts/content/ (see scripts/content/README.md).

    python scripts/library.py          write projects/*.html, research/*.html, assets/data/library.json
                                       and the dictionaries scripts/i18n/projects.ja.json, research.ja.json
    python scripts/library.py --check  validate the content only (add --loose while other papers are still missing)

Every text in the content is an ["English", "日本語"] pair, so the Japanese dictionaries are written here
in full: build.py then finds no untranslated text in these pages. Run it before build.py.
"""
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, "scripts", "content")
I18N = os.path.join(ROOT, "scripts", "i18n")
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import build  # noqa: E402  (annotate, norm: the same text units build.py translates)

GROUPS = ["beginner", "intermediate", "ai", "japanese", "capstone"]
LEVELS = ["beginner", "intermediate", "advanced"]
FAMILIES = ["skills", "transformer", "scaling", "alignment", "reasoning", "retrieval", "efficiency",
            "generative", "vision", "interpretability", "applied", "deep-learning", "cs-classics", "systems"]

L = {  # fixed labels: (English, Japanese)
    "projects": ("Projects", "プロジェクト"),
    "research": ("Research", "研究"),
    "g-beginner": ("Beginner · a weekend", "初級 · 週末で完成"),
    "g-intermediate": ("Intermediate · 1–2 weeks", "中級 · 1〜2 週間"),
    "g-ai": ("AI projects", "AI プロジェクト"),
    "g-japanese": ("Japanese projects", "日本語プロジェクト"),
    "g-capstone": ("Capstone projects · 4–8 weeks", "キャップストーン · 4〜8 週間"),
    "beginner": ("Beginner", "初級"), "intermediate": ("Intermediate", "中級"), "advanced": ("Advanced", "上級"),
    "learn": ("What you will learn", "身につくこと"),
    "build": ("What you will build", "完成するもの"),
    "steps": ("Steps", "手順"),
    "done": ("Done when", "完了の条件"),
    "pitfalls": ("Common pitfalls", "よくある落とし穴"),
    "stretch": ("Stretch goals", "発展課題"),
    "show": ("Show it off", "成果の見せ方"),
    "before": ("Good to know first", "先に学んでおくと良いトラック"),
    "skills": ("Skills", "スキル"),
    "stack": ("Tools", "使うツール"),
    "mine": ("Your project", "あなたのプロジェクト"),
    "f-skills": ("Reading & research skills", "論文の読み方・研究スキル"),
    "f-transformer": ("Transformers & language models", "Transformer と言語モデル"),
    "f-scaling": ("Scaling", "スケーリング"),
    "f-alignment": ("Alignment & feedback", "アラインメントとフィードバック"),
    "f-reasoning": ("Reasoning & tools", "推論とツール利用"),
    "f-retrieval": ("Retrieval", "検索（リトリーバル）"),
    "f-efficiency": ("Efficiency", "効率化"),
    "f-generative": ("Image generation", "画像生成"),
    "f-vision": ("Vision", "ビジョン"),
    "f-interpretability": ("Interpretability", "解釈可能性"),
    "f-applied": ("AI in industry", "産業での AI"),
    "f-deep-learning": ("Deep learning foundations", "ディープラーニングの基礎"),
    "f-cs-classics": ("Classic computer science", "コンピュータサイエンスの古典"),
    "f-systems": ("Distributed systems", "分散システム"),
    "problem": ("The problem", "課題"),
    "idea": ("The key idea", "中心となるアイデア"),
    "how": ("How it works", "仕組み"),
    "results": ("What it showed", "示された結果"),
    "why": ("Why it matters", "なぜ重要か"),
    "limits": ("Limits", "限界"),
    "next": ("What came next", "その後の展開"),
    "read": ("How to read it", "読み方のコツ"),
    "terms": ("Key terms", "重要な用語"),
    "quiz": ("Check yourself", "理解度チェック"),
    "buildsOn": ("Builds on", "土台になった論文"),
    "ledTo": ("Led to", "つながった論文"),
    "tracks": ("Related tracks", "関連するトラック"),
    "paper": ("Read the paper", "論文を読む"),
    "track-of": ("Live Learning track", "Live Learning トラック"),
    # self-review rubric on every project page (TASKS 8.6; scored in assets/js/library.js)
    "review": ("Self-review", "セルフレビュー"),
    "rv-intro": ("When your project works, score it honestly against each line below. Your scores are saved only "
                 "in this browser.",
                 "プロジェクトが動いたら、下の各項目を正直に採点してください。点数はこのブラウザにだけ保存されます。"),
    "rv-scale": ("0 not yet · 1 partly · 2 done · 3 done well", "0 まだ · 1 一部 · 2 できた · 3 よくできた"),
    "rv-done-h": ("From “Done when”", "「完了の条件」から"),
    "rv-quality-h": ("Quality", "品質"),
    "rv-code": ("Code quality: clear names, small functions, no dead code and one consistent style",
                "コードの品質：わかりやすい名前、小さな関数、不要なコードがなく、書き方が統一されている"),
    "rv-readme": ("README and demo: someone else can set it up from the README and see it working (screenshots or a live link)",
                  "README とデモ：他の人が README だけでセットアップでき、動く様子を確認できる（スクリーンショットや公開リンク）"),
    "rv-tests": ("Tests: the main paths are checked by automated tests, or by a written test plan you ran",
                 "テスト：主な動作が自動テスト、または実際に実行した手順書のテストで確認されている"),
    "rv-stretch": ("Stretch goals: you finished one or more of the stretch goals",
                   "発展課題：発展課題を 1 つ以上やり遂げた"),
    "rv-0": ("Not yet", "まだ"), "rv-1": ("Partly", "一部"), "rv-2": ("Done", "できた"), "rv-3": ("Done well", "よくできた"),
    "rv-total": ("Total: {n} of {t} ({p}%)", "合計：{t} 点中 {n} 点（{p}%）"),
    "rv-none": ("Not scored yet.", "まだ採点していません。"),
    "rv-left": ("{n} lines still to score.", "未採点の項目が {n} 個あります。"),
    "rv-lv0": ("Level: getting started", "レベル：作り始め"),
    "rv-lv1": ("Level: working", "レベル：動く段階"),
    "rv-lv2": ("Level: solid", "レベル：しっかり完成"),
    "rv-lv3": ("Level: portfolio-ready", "レベル：ポートフォリオに載せられる"),
    "rv-copy": ("Copy Markdown summary", "Markdown のまとめをコピー"),
    "rv-print": ("Print summary", "まとめを印刷"),
    "rv-reset": ("Clear scores", "点数を消去"),
    "rv-copied": ("Copied. Paste it into your portfolio or README.", "コピーしました。ポートフォリオや README に貼り付けてください。"),
    "rv-copyfail": ("Could not copy. Select the text below and copy it.", "コピーできませんでした。下のテキストを選択してコピーしてください。"),
    "rv-cleared": ("Scores cleared.", "点数を消去しました。"),
    "rv-md": ("Markdown summary", "Markdown のまとめ"),
    "rv-md-crit": ("Criterion", "項目"),
    "rv-md-score": ("Score", "点数"),
    "rv-md-page": ("Project brief", "プロジェクトの説明"),
    "rv-md-repo": ("Repo or demo", "リポジトリまたはデモ"),
    "rv-md-date": ("Reviewed on {d}", "{d} にレビュー"),
}

# fixed rubric lines after the project's own "done" checks
REVIEW_FIXED = ["code", "readme", "tests", "stretch"]


LOOSE = "--loose" in sys.argv   # --check --loose: allow "builds" ids whose files are not written yet


def die(msg):
    sys.exit("library.py: " + msg)


# ------------------------------------------------------------------ text
def md(s):
    """Escape, then `code` and **bold**."""
    s = html.escape(s, quote=False)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    return re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", s)


class Page:
    """Collects the English → Japanese pairs of everything it writes."""

    def __init__(self, pairs):
        self.pairs = pairs

    def add(self, en_html, ja_html):
        k = build.norm(en_html)
        old = self.pairs.get(k)
        if old is not None and old != build.norm(ja_html):
            # same English, two translations: keep the first, it is used for both
            return
        self.pairs[k] = build.norm(ja_html)

    def t(self, tag, pair, attrs=""):
        en, ja = md(pair[0]), md(pair[1])
        self.add(en, ja)
        return f"<{tag}{attrs}>{en}</{tag}>"

    def raw(self, tag, en_html, ja_html, attrs=""):
        self.add(en_html, ja_html)
        return f"<{tag}{attrs}>{en_html}</{tag}>"

    def lab(self, tag, key, attrs=""):
        return self.t(tag, L[key], attrs)

    def attr(self, pair):
        """An attribute value (aria-label, placeholder, meta description): translated by build.py too."""
        self.add(html.escape(pair[0]), html.escape(pair[1]))
        return html.escape(pair[0], quote=True)


def is_pair(x):
    return (isinstance(x, list) and len(x) == 2 and all(isinstance(s, str) and s.strip() for s in x))


# ------------------------------------------------------------------ data
def load_json(p):
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except json.JSONDecodeError as e:
        die(f"{os.path.relpath(p, ROOT)}: {e}")


def site_data():
    schools = {s["id"]: (s["t"], s["tj"]) for s in load_json(os.path.join(ROOT, "assets", "data", "schools.json"))["schools"]}
    cat = load_json(os.path.join(ROOT, "assets", "data", "catalog.json"))
    tracks = {t["f"]: (t["t"], t.get("tj") or t["t"], t.get("n", 0)) for t in cat["tracks"]}
    return schools, tracks


def load_dir(name):
    d = os.path.join(CONTENT, name)
    out = []
    for f in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        if f.endswith(".json"):
            x = load_json(os.path.join(d, f))
            if x.get("id") != f[:-5]:
                die(f"{name}/{f}: id must be the file name")
            out.append(x)
    return out


def check_project(p, schools, tracks):
    e = []
    need_pairs = ["title", "summary", "show"]
    need_lists = {"skills": (3, 6), "learn": (3, 5), "build": (4, 7), "done": (4, 6), "pitfalls": (2, 4), "stretch": (2, 4)}
    for k in need_pairs:
        if not is_pair(p.get(k)):
            e.append(f"{k}: needs an [English, 日本語] pair")
    for k, (lo, hi) in need_lists.items():
        v = p.get(k)
        if not isinstance(v, list) or not all(is_pair(x) for x in v):
            e.append(f"{k}: needs a list of pairs")
        elif not lo <= len(v) <= hi:
            e.append(f"{k}: {len(v)} items (want {lo}–{hi})")
    st = p.get("steps")
    if not isinstance(st, list) or not 5 <= len(st) <= 8 or not all(is_pair(s.get("t")) and is_pair(s.get("d")) for s in st):
        e.append("steps: needs 5–8 {t, d} pairs")
    if p.get("group") not in GROUPS:
        e.append(f"group: one of {GROUPS}")
    if p.get("level") not in LEVELS:
        e.append(f"level: one of {LEVELS}")
    if p.get("school") not in schools:
        e.append(f"school: unknown {p.get('school')!r}")
    if not isinstance(p.get("hours"), (int, float)) or not 1 <= p["hours"] <= 200:
        e.append("hours: a number 1–200")
    if not isinstance(p.get("stack"), list) or not p["stack"]:
        e.append("stack: a list of tool names")
    for t in p.get("before", []):
        if t not in tracks:
            e.append(f"before: unknown track {t!r}")
    return e


def check_paper(x, tracks, ids):
    e = []
    if x.get("kind") not in ("paper", "skill"):
        return ["kind: paper or skill"]
    pairs = ["title", "short", "one"] + (["problem", "idea", "why"] if x["kind"] == "paper" else [])
    lists = {"terms": None}
    if x["kind"] == "paper":
        lists.update({"how": (3, 6), "results": (2, 4), "limits": (2, 3), "next": (2, 3), "read": (3, 4)})
    for k in pairs:
        if not is_pair(x.get(k)):
            e.append(f"{k}: needs an [English, 日本語] pair")
    for k, rng in lists.items():
        if k == "terms":
            continue
        v = x.get(k)
        if not isinstance(v, list) or not all(is_pair(y) for y in v):
            e.append(f"{k}: needs a list of pairs")
        elif rng and not rng[0] <= len(v) <= rng[1]:
            e.append(f"{k}: {len(v)} items (want {rng[0]}–{rng[1]})")
    terms = x.get("terms")
    if not isinstance(terms, list) or not 3 <= len(terms) <= 6 or not all(is_pair(t.get("t")) and is_pair(t.get("d")) for t in terms):
        e.append("terms: 3–6 {t, d} pairs")
    quiz = x.get("quiz")
    if not isinstance(quiz, list) or len(quiz) != 3:
        e.append("quiz: exactly 3 questions")
    else:
        for i, q in enumerate(quiz):
            if not (is_pair(q.get("q")) and is_pair(q.get("e")) and isinstance(q.get("o"), list) and len(q["o"]) == 4
                    and all(is_pair(o) for o in q["o"]) and q.get("a") in (0, 1, 2, 3)):
                e.append(f"quiz {i + 1}: needs q, 4 options o, a (0–3) and e")
    if x.get("family") not in FAMILIES:
        e.append(f"family: one of {FAMILIES}")
    for t in x.get("tracks", []):
        if t not in tracks:
            e.append(f"tracks: unknown track {t!r}")
    if x["kind"] == "paper":
        if not isinstance(x.get("year"), int) or not 1940 <= x["year"] <= 2030:
            e.append("year: a number")
        for k in ("authors", "org", "venue", "url"):
            if not isinstance(x.get(k), str) or not x[k].strip():
                e.append(f"{k}: needed")
        if not str(x.get("url", "")).startswith("https://"):
            e.append("url: https:// link to the paper")
        for b in x.get("builds", []):
            if b not in ids and not LOOSE:
                e.append(f"builds: unknown paper {b!r}")
    else:
        if not isinstance(x.get("n"), int):
            e.append("n: order number")
        secs = x.get("sections")
        if not isinstance(secs, list) or not 4 <= len(secs) <= 6:
            e.append("sections: 4–6")
        else:
            for i, s in enumerate(secs):
                if not is_pair(s.get("h")) or not (s.get("p") or s.get("list")):
                    e.append(f"sections {i + 1}: needs h and p or list")
                for k in ("p", "list"):
                    if k in s and not all(is_pair(y) for y in s[k]):
                        e.append(f"sections {i + 1}.{k}: list of pairs")
    return e


# ------------------------------------------------------------------ page shell
def shell(depth, title_pair, desc_pair, body, pg, feature, css=("hub.css", "features.css", "library.css")):
    p = "../" * depth
    title_en = html.escape(title_pair[0] + " · Learn With RK", quote=False)
    pg.add(title_en, html.escape(title_pair[1] + " · Learn With RK", quote=False))
    links = "\n".join(f'  <link rel="stylesheet" href="{p}assets/css/{c}">' for c in css)
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title_en}</title>
  <meta name="description" content="{pg.attr(desc_pair)}">
  <link rel="manifest" href="{p}manifest.webmanifest">
{links}
</head>
<body data-feature="{feature}">
<main class="hub" id="main">
{body}
</main>
<script src="{p}assets/js/library.js"></script>
</body>
</html>
"""


def ul(pg, items, cls=""):
    a = f' class="{cls}"' if cls else ""
    return f"<ul{a}>" + "".join(pg.t("li", x) for x in items) + "</ul>"


def track_link(pg, f, tracks, p):
    t, tj, n = tracks[f]
    href = f"{p}courses/live-learning/{f}/index.html"
    en = f'<a href="{href}">{html.escape(t, quote=False)}</a> · {n} lessons'
    ja = f'<a href="{href}">{html.escape(tj, quote=False)}</a> · {n} レッスン'
    return pg.raw("li", en, ja)


def chips(pg, items):
    en = "".join(f'<span class="lb-chip">{md(x[0])}</span>' for x in items)
    ja = "".join(f'<span class="lb-chip">{md(x[1])}</span>' for x in items)
    return pg.raw("p", en, ja, ' class="lb-chips"')


def crumb(pg, key):
    en, ja = L[key]
    return (f'<nav class="lb-crumb" aria-label="{pg.attr(["Breadcrumb", "パンくずリスト"])}">'
            + pg.raw("p", f'<a href="index.html">{en}</a> <span aria-hidden="true">›</span>',
                     f'<a href="index.html">{ja}</a> <span aria-hidden="true">›</span>') + "</nav>")


def hours_pair(h):
    h = int(h) if float(h).is_integer() else h
    return [f"About {h} h", f"約 {h} 時間"]


# ------------------------------------------------------------------ projects
def project_page(x, schools, tracks, pairs):
    pg = Page(pairs)
    p = "../"
    sc = schools[x["school"]]
    head = (crumb(pg, "projects") + f'<section class="ft-head">{pg.t("p", L["g-" + x["group"]], " class=\"rk-kicker\"")}'
            f'{pg.t("h1", x["title"], " class=\"rk-h1\"")}{pg.t("p", x["summary"], " class=\"rk-lead\"")}'
            + chips(pg, [L[x["level"]], hours_pair(x["hours"]), list(sc)]) + "</section>")
    steps = "".join(f'<li>{pg.t("h3", s["t"])}{pg.t("p", s["d"])}</li>' for s in x["steps"])
    main = (f'<section class="rk-card lb-sec">{pg.lab("h2", "learn")}{ul(pg, x["learn"])}</section>'
            f'<section class="rk-card lb-sec">{pg.lab("h2", "build")}{ul(pg, x["build"])}</section>'
            f'<section class="rk-card lb-sec">{pg.lab("h2", "steps")}<ol class="lb-steps">{steps}</ol></section>'
            f'<section class="rk-card lb-sec">{pg.lab("h2", "done")}{ul(pg, x["done"], "lb-done")}</section>'
            f'<section class="rk-card lb-sec">{pg.lab("h2", "pitfalls")}{ul(pg, x["pitfalls"])}</section>'
            f'<section class="rk-card lb-sec">{pg.lab("h2", "stretch")}{ul(pg, x["stretch"])}</section>'
            f'<section class="rk-card lb-sec">{pg.lab("h2", "show")}{pg.t("p", x["show"])}</section>'
            + review_html(pg, x))
    side = (f'<section class="rk-card lb-side lb-mine" id="lb-mine" data-project="{x["id"]}" hidden>'
            f'{pg.lab("h2", "mine")}</section>'
            f'<section class="rk-card lb-side">{pg.lab("h2", "stack")}'
            + pg.raw("p", *[" ".join(f"<code>{html.escape(s, quote=False)}</code>" for s in x["stack"])] * 2, ' class="lb-tags"')
            + "</section>"
            f'<section class="rk-card lb-side">{pg.lab("h2", "skills")}{ul(pg, x["skills"])}</section>')
    if x.get("before"):
        side += (f'<section class="rk-card lb-side">{pg.lab("h2", "before")}<ul>'
                 + "".join(track_link(pg, f, tracks, p) for f in x["before"]) + "</ul></section>")
    body = head + f'<div class="lb-grid"><div class="lb-main">{main}</div><aside class="lb-aside">{side}</aside></div>'
    return shell(1, x["title"], x["summary"], body, pg, "project")


def review_html(pg, x):
    """Self-review rubric: one 0–3 radio group per "done" check and per fixed criterion; library.js scores it."""
    def line(k, pair):
        opts = ""
        for v in range(4):
            inp = f'<input type="radio" name="rv-{k}" value="{v}">'
            word = pg.lab("span", f"rv-{v}", ' class="lb-rv-w"')
            opts += f'<label class="lb-rv-o">{inp}<span class="lb-rv-n">{v}</span> {word}</label>'
        return (f'<div class="lb-rv" role="radiogroup" aria-labelledby="rv-t-{k}" data-k="{k}">'
                f'{pg.t("p", pair, f' class="lb-rv-t" id="rv-t-{k}"')}<div class="lb-rv-opts">{opts}</div></div>')
    done = "".join(line(f"d{i}", d) for i, d in enumerate(x["done"]))
    fixed = "".join(line(k, L["rv-" + k]) for k in REVIEW_FIXED)
    # strings the script needs, translated like any other text on the page (read after RK.tr)
    keys = ["rv-total", "rv-none", "rv-left", "rv-lv0", "rv-lv1", "rv-lv2", "rv-lv3", "rv-copied", "rv-copyfail",
            "rv-cleared", "rv-md-crit", "rv-md-score", "rv-md-page", "rv-md-repo", "rv-md-date", "review"]
    strs = "".join(pg.lab("p", k, f' data-k="{k}"') for k in keys)
    return (f'<section class="rk-card lb-sec lb-review" id="lb-review" data-project="{x["id"]}">'
            f'{pg.lab("h2", "review")}{pg.lab("p", "rv-intro")}{pg.lab("p", "rv-scale", " class=\"lb-rv-scale\"")}'
            f'{pg.lab("h3", "rv-done-h")}{done}{pg.lab("h3", "rv-quality-h")}{fixed}'
            f'<div class="lb-rv-sum"><p class="lb-rv-total" id="lb-rv-total" role="status" aria-live="polite"></p>'
            f'<div class="lb-rv-bar" aria-hidden="true"><span id="lb-rv-fill"></span></div></div>'
            f'<p class="lb-rv-act">{pg.lab("button", "rv-copy", " type=\"button\" class=\"rk-btn-p\" id=\"lb-rv-copy\"")}'
            f'{pg.lab("button", "rv-print", " type=\"button\" class=\"rk-btn-g\" id=\"lb-rv-print\"")}'
            f'{pg.lab("button", "rv-reset", " type=\"button\" class=\"rk-btn-g\" id=\"lb-rv-reset\"")}</p>'
            f'<p class="lb-msg" id="lb-rv-msg" role="status"></p>'
            f'<textarea class="lb-rv-md" id="lb-rv-md" rows="10" readonly hidden aria-label="{pg.attr(L["rv-md"])}"></textarea>'
            f'<div class="lb-rv-str" id="lb-rv-str" hidden>{strs}</div></section>')


INTRO_P = {
    "kicker": ("Build something real", "実際に作ってみよう"),
    "lead": ("Hands-on projects with clear steps and a checklist for when you are done. Each one builds on Live Learning "
             "tracks and ends with something you can show in your portfolio.",
             "明確な手順と「完了の条件」チェックリスト付きの実践プロジェクトです。どれも Live Learning のトラックを土台にしていて、"
             "最後にはポートフォリオで見せられる成果物ができます。"),
    "desc": ("Hands-on projects for every level: web, Python, data, cloud, AI and Japanese, each with steps, a done-when "
             "checklist and stretch goals.",
             "Web、Python、データ、クラウド、AI、日本語など、レベル別の実践プロジェクト。手順、完了の条件、発展課題付き。"),
    "filter": ("Filter projects", "プロジェクトを絞り込む"),
    "level": ("Level", "レベル"), "all": ("All", "すべて"), "school": ("School", "スクール"),
    "time": ("Time", "時間"), "t-short": ("Up to 12 h", "12 時間まで"), "t-mid": ("12–40 h", "12〜40 時間"),
    "t-long": ("Over 40 h", "40 時間以上"), "skill": ("Skill", "スキル"),
    "search": ("Search projects", "プロジェクトを検索"),
    "none": ("No projects match these filters.", "条件に合うプロジェクトはありません。"),
}


def project_card(pg, x, schools):
    sc = schools[x["school"]]
    skills = "|".join(s[0].lower() for s in x["skills"])
    attrs = (f' class="rk-card lb-card s-{x["school"]}" data-level="{x["level"]}" data-school="{x["school"]}"'
             f' data-hours="{x["hours"]}" data-skills="{html.escape(skills, quote=True)}"')
    return (f'<li{attrs}><a class="lb-card-a" href="{x["id"]}.html">{pg.t("h3", x["title"])}</a>'
            f'{pg.t("p", x["summary"])}'
            + chips(pg, [L[x["level"]], hours_pair(x["hours"]), list(sc)]) + "</li>")


def projects_index(items, schools, pairs):
    pg = Page(pairs)
    I = INTRO_P
    used = [s for s in schools if any(x["school"] == s for x in items)]
    skills = sorted({tuple(s) for x in items for s in x["skills"]}, key=lambda s: s[0].lower())
    opt = lambda v, pair: f'<option value="{v}" data-ja="{html.escape(pair[1], quote=True)}">{html.escape(pair[0], quote=False)}</option>'
    sel = lambda id_, label, opts: (f'<label class="lb-f">{pg.t("span", label)}<select id="{id_}">'
                                    + opt("", I["all"]) + "".join(opts) + "</select></label>")
    filt = (f'<form class="lb-filters" id="lb-filters" role="search" aria-label="{pg.attr(I["filter"])}">'
            f'<input type="search" id="lb-q" placeholder="{pg.attr(I["search"])}" aria-label="{pg.attr(I["search"])}">'
            + sel("lb-level", I["level"], [opt(v, L[v]) for v in LEVELS])
            + sel("lb-school", I["school"], [opt(s, list(schools[s])) for s in used])
            + sel("lb-time", I["time"], [opt("s", I["t-short"]), opt("m", I["t-mid"]), opt("l", I["t-long"])])
            + sel("lb-skill", I["skill"], [opt(html.escape(s[0].lower(), quote=True), list(s)) for s in skills])
            + "</form>")
    secs = ""
    for g in GROUPS:
        gi = sorted((x for x in items if x["group"] == g), key=lambda x: (x["hours"], x["title"][0]))
        if not gi:
            continue
        secs += (f'<section class="lb-group" data-group="{g}"><div class="ft-sec">{pg.lab("h2", "g-" + g)}'
                 f'<span>{len(gi)}</span></div><ul class="lb-cards">'
                 + "".join(project_card(pg, x, schools) for x in gi) + "</ul></section>")
    body = (f'<section class="ft-head">{pg.t("p", I["kicker"], " class=\"rk-kicker\"")}{pg.lab("h1", "projects", " class=\"rk-h1\"")}'
            f'{pg.t("p", I["lead"], " class=\"rk-lead\"")}</section>{filt}'
            f'{pg.t("p", I["none"], " class=\"rk-card lb-none\" id=\"lb-none\" hidden")}{secs}')
    return shell(1, L["projects"], I["desc"], body, pg, "projects")


# ------------------------------------------------------------------ research
def paper_meta(x):
    return f"{x['authors']} · {x['org']} · {x['venue']}"


def paper_link(pg, y, p="", tag="li"):
    href = f"{p}{y['id']}.html"
    year = f"{y['year']} · " if y["kind"] == "paper" else ""
    en = f'<a href="{href}">{md(y["short"][0])}</a> <small>{year}{md(y["title"][0])}</small>'
    ja = f'<a href="{href}">{md(y["short"][1])}</a> <small>{year}{md(y["title"][1])}</small>'
    return pg.raw(tag, en, ja)


def quiz_html(pg, quiz):
    out = ""
    for i, q in enumerate(quiz):
        opts = "".join(
            f'<li>{pg.t("button", o, f' type="button" class="lb-opt" data-ok="{1 if j == q["a"] else 0}"')}</li>'
            for j, o in enumerate(q["o"]))
        out += (f'<div class="lb-q">{pg.t("p", q["q"], " class=\"lb-qt\"")}<ol class="lb-opts" type="A">{opts}</ol>'
                f'{pg.t("p", q["e"], " class=\"lb-exp\" hidden")}</div>')
    return out


def paper_page(x, by_id, led_to, tracks, pairs):
    pg = Page(pairs)
    p = "../"
    kicker = ([f"{x['year']} · " + L["f-" + x["family"]][0], f"{x['year']} · " + L["f-" + x["family"]][1]]
              if x["kind"] == "paper" else list(L["f-skills"]))
    head = (crumb(pg, "research") + f'<section class="ft-head">{pg.t("p", kicker, " class=\"rk-kicker\"")}'
            f'{pg.t("h1", x["title"], " class=\"rk-h1\"")}{pg.t("p", x["one"], " class=\"rk-lead\"")}')
    if x["kind"] == "paper":
        meta = html.escape(paper_meta(x), quote=False)
        head += (pg.raw("p", meta, meta.replace(" et al.", " ほか"), ' class="lb-by"')
                 + pg.raw("p", f'<a class="rk-btn-g" href="{html.escape(x["url"], quote=True)}" rel="noopener">{L["paper"][0]} ↗</a>',
                          f'<a class="rk-btn-g" href="{html.escape(x["url"], quote=True)}" rel="noopener">{L["paper"][1]} ↗</a>',
                          ' class="lb-by"'))
    head += "</section>"
    sec = lambda key, inner: f'<section class="rk-card lb-sec">{pg.lab("h2", key)}{inner}</section>'
    if x["kind"] == "paper":
        main = (sec("problem", pg.t("p", x["problem"])) + sec("idea", pg.t("p", x["idea"]))
                + sec("how", "<ol>" + "".join(pg.t("li", s) for s in x["how"]) + "</ol>")
                + sec("results", ul(pg, x["results"])) + sec("why", pg.t("p", x["why"]))
                + sec("limits", ul(pg, x["limits"])) + sec("next", ul(pg, x["next"]))
                + sec("read", ul(pg, x["read"])))
    else:
        main = ""
        for s in x["sections"]:
            inner = "".join(pg.t("p", y) for y in s.get("p", [])) + (ul(pg, s["list"]) if s.get("list") else "")
            main += f'<section class="rk-card lb-sec">{pg.t("h2", s["h"])}{inner}</section>'
    terms = "".join(f'{pg.t("dt", t["t"])}{pg.t("dd", t["d"])}' for t in x["terms"])
    main += sec("terms", f'<dl class="lb-terms">{terms}</dl>')
    main += f'<section class="rk-card lb-sec lb-quiz">{pg.lab("h2", "quiz")}{quiz_html(pg, x["quiz"])}</section>'
    side = f'<section class="rk-card lb-side lb-mine" id="lb-read" data-paper="{x["id"]}" hidden></section>'
    b = [by_id[i] for i in x.get("builds", [])]
    if b:
        side += f'<section class="rk-card lb-side">{pg.lab("h2", "buildsOn")}<ul class="lb-plist">' + "".join(paper_link(pg, y) for y in b) + "</ul></section>"
    if led_to.get(x["id"]):
        side += (f'<section class="rk-card lb-side">{pg.lab("h2", "ledTo")}<ul class="lb-plist">'
                 + "".join(paper_link(pg, by_id[i]) for i in led_to[x["id"]]) + "</ul></section>")
    if x.get("tracks"):
        side += (f'<section class="rk-card lb-side">{pg.lab("h2", "tracks")}<ul>'
                 + "".join(track_link(pg, f, tracks, p) for f in x["tracks"]) + "</ul></section>")
    body = head + f'<div class="lb-grid"><div class="lb-main">{main}</div><aside class="lb-aside">{side}</aside></div>'
    return shell(1, x["title"] if x["kind"] == "skill" else [x["short"][0] + ": " + x["title"][0], x["short"][1] + "：" + x["title"][1]],
                 x["one"], body, pg, "paper")


INTRO_R = {
    "kicker": ("Read the papers behind AI", "AI を支える論文を読む"),
    "lead": ("The research papers that shaped today’s AI, explained in our own words: the problem, the key idea, how it "
             "works and what came next. Start with the reading skills, or follow a reading path.",
             "今日の AI を形づくった研究論文を、独自の言葉で解説します。課題、中心となるアイデア、仕組み、その後の展開がわかります。"
             "まずは論文の読み方から、または読書パスに沿って読み進めてください。"),
    "desc": ("Landmark AI research papers explained in plain words, with a timeline, family tree, reading paths and "
             "paper-reading skills.",
             "AI の重要論文をやさしく解説。年表、系譜、読書パス、論文の読み方付き。"),
    "skills-h": ("Start here: how to read research", "はじめに：研究論文の読み方"),
    "paths-h": ("Reading paths", "読書パス"),
    "time-h": ("Timeline", "年表"),
    "time-s": ("Each paper shows the papers it builds on", "各論文に、土台になった論文を表示しています"),
    "family": ("Family", "分野"), "all": ("All", "すべて"),
    "on": ("builds on", "土台"),
}


def research_index(papers, paths, by_id, pairs):
    pg = Page(pairs)
    I = INTRO_R
    skills = sorted((x for x in papers if x["kind"] == "skill"), key=lambda x: x["n"])
    rest = sorted((x for x in papers if x["kind"] == "paper"), key=lambda x: (x["year"], x["short"][0]))
    sk = "".join(f'<li class="rk-card lb-card s-ai-data"><a class="lb-card-a" href="{x["id"]}.html">{pg.t("h3", x["title"])}</a>'
                 f'{pg.t("p", x["one"])}</li>' for x in skills)
    ph = ""
    for r in paths:
        steps = "".join(
            f'<li>{paper_link(pg, by_id[s["p"]], tag="p")}{pg.t("p", s["note"], " class=\"lb-note\"")}</li>'
            for s in r["steps"])
        ph += (f'<section class="rk-card lb-path" id="path-{r["id"]}">{pg.t("h3", r["title"])}{pg.t("p", r["why"])}'
               f'<ol class="lb-psteps">{steps}</ol></section>')
    fams = [f for f in FAMILIES if f != "skills" and any(x["family"] == f for x in rest)]
    filt = (f'<p class="lb-fams" id="lb-fams" role="group" aria-label="{pg.attr(I["family"])}">'
            + pg.t("button", I["all"], ' type="button" class="lb-fam on" data-f="" aria-pressed="true"')
            + "".join(pg.lab("button", "f-" + f, f' type="button" class="lb-fam f-{f}" data-f="{f}" aria-pressed="false"')
                      for f in fams) + "</p>")
    years, tl = None, ""
    for x in rest:
        if x["year"] != years:
            if years is not None:
                tl += "</ul></li>"
            years = x["year"]
            tl += f'<li class="lb-year"><span class="lb-y">{years}</span><ul>'
        on = ""
        if x.get("builds"):
            en = " · ".join(md(by_id[b]["short"][0]) for b in x["builds"])
            ja = " · ".join(md(by_id[b]["short"][1]) for b in x["builds"])
            on = pg.raw("p", f"{md(I['on'][0])}: {en}", f"{md(I['on'][1])}：{ja}", ' class="lb-on"')
        link = lambda i: f'<a href="{x["id"]}.html">{md(x["short"][i])}</a>'
        tl += (f'<li class="lb-tp f-{x["family"]}" data-f="{x["family"]}">{pg.raw("p", link(0), link(1), " class=\"lb-tp-t\"")}'
               f'{pg.t("p", x["one"])}{on}</li>')
    tl += "</ul></li>"
    body = (f'<section class="ft-head">{pg.t("p", I["kicker"], " class=\"rk-kicker\"")}{pg.lab("h1", "research", " class=\"rk-h1\"")}'
            f'{pg.t("p", I["lead"], " class=\"rk-lead\"")}</section>'
            f'<div class="ft-sec">{pg.t("h2", I["skills-h"])}</div><ul class="lb-cards">{sk}</ul>'
            + (f'<div class="ft-sec">{pg.t("h2", I["paths-h"])}</div><div class="lb-paths">{ph}</div>' if ph else "")
            + f'<div class="ft-sec">{pg.t("h2", I["time-h"])}{pg.t("span", I["time-s"])}</div>{filt}'
            f'<ol class="lb-time" id="lb-time">{tl}</ol>')
    return shell(1, L["research"], I["desc"], body, pg, "research")


# ------------------------------------------------------------------ write
def write_dict(name, pairs):
    with open(os.path.join(I18N, f"{name}.ja.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(dict(sorted(pairs.items())), f, ensure_ascii=False, indent=1)
        f.write("\n")


def write_page(rel, src):
    path = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    old = open(path, encoding="utf-8").read() if os.path.exists(path) else None
    # build.py adds the shell and data-i18n to the page; compare without them so an unchanged page stays unchanged
    if old is not None and strip_built(old) == strip_built(src):
        return
    with open(path, "w", encoding="utf-8", newline="") as f:
        f.write(src)


def strip_built(s):
    s = build.SHELL_RE.sub("", s)
    return re.sub(r'\s+data-i18n(?:-a)?="[^"]*"', "", s)


def untranslated(src, pairs):
    """Texts build.py would collect from this page that the dictionary does not have."""
    miss = []
    build.annotate(src, lambda text, attr=False: miss.append(text) if text not in pairs else None)
    return miss


def main():
    check_only = "--check" in sys.argv
    schools, tracks = site_data()
    projects = load_dir("projects")
    papers = load_dir("papers")
    rp = os.path.join(CONTENT, "reading-paths.json")
    paths = load_json(rp) if os.path.exists(rp) else []
    by_id = {x["id"]: x for x in papers}
    errors = []
    for x in projects:
        errors += [f"projects/{x['id']}.json: {m}" for m in check_project(x, schools, tracks)]
    for x in papers:
        errors += [f"papers/{x['id']}.json: {m}" for m in check_paper(x, tracks, by_id)]
    for r in paths:
        if not (is_pair(r.get("title")) and is_pair(r.get("why")) and r.get("steps")):
            errors.append(f"reading-paths {r.get('id')}: needs title, why, steps")
        for s in r.get("steps", []):
            if (s.get("p") not in by_id and not LOOSE) or not is_pair(s.get("note")):
                errors.append(f"reading-paths {r.get('id')}: step {s.get('p')!r} unknown paper or no note")
    if errors:
        die("\n  " + "\n  ".join(errors))
    led_to = {}
    if LOOSE:
        print(f"  ok (loose check: {len(projects)} projects, {len(papers)} papers)")
        return
    for x in papers:
        for b in x.get("builds", []):
            led_to.setdefault(b, []).append(x["id"])
    for v in led_to.values():
        v.sort(key=lambda i: (by_id[i].get("year", 0), i))

    pp, rpairs, out = {}, {}, {}
    for x in projects:
        out[f"projects/{x['id']}.html"] = (project_page(x, schools, tracks, pp), pp)
    if projects:
        out["projects/index.html"] = (projects_index(projects, schools, pp), pp)
    for x in papers:
        out[f"research/{x['id']}.html"] = (paper_page(x, by_id, led_to, tracks, rpairs), rpairs)
    if papers:
        out["research/index.html"] = (research_index(papers, paths, by_id, rpairs), rpairs)

    for rel, (src, pairs) in out.items():
        miss = untranslated(src, pairs)
        if miss:
            die(f"{rel}: text with no Japanese (a block holds text written outside Page.t): {miss[:3]}")
    print(f"  projects: {len(projects)} · papers: {sum(x['kind'] == 'paper' for x in papers)} · "
          f"skills: {sum(x['kind'] == 'skill' for x in papers)} · reading paths: {len(paths)}")
    if check_only:
        return
    for rel, (src, _) in out.items():
        write_page(rel, src)
    for folder, items in (("projects", projects), ("research", papers)):
        live = {f"{x['id']}.html" for x in items} | {"index.html"}
        d = os.path.join(ROOT, folder)
        for f in os.listdir(d) if os.path.isdir(d) else []:
            if f.endswith(".html") and f not in live:
                os.remove(os.path.join(d, f))
                print(f"  removed {folder}/{f}")
    write_dict("projects", pp)
    write_dict("research", rpairs)
    lib = {
        "projects": [{"id": x["id"], "t": x["title"][0], "tj": x["title"][1], "d": x["summary"][0], "dj": x["summary"][1],
                      "g": x["group"], "lv": x["level"], "h": x["hours"], "s": x["school"]} for x in projects],
        "papers": [{"id": x["id"], "k": x["kind"], "y": x.get("year"), "t": x["title"][0], "tj": x["title"][1],
                    "s": x["short"][0], "sj": x["short"][1], "d": x["one"][0], "dj": x["one"][1], "f": x["family"]}
                   for x in sorted(papers, key=lambda x: (x.get("year") or 0, x["id"]))],
    }
    with open(os.path.join(ROOT, "assets", "data", "library.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(lib, f, ensure_ascii=False, separators=(",", ":"))
        f.write("\n")


if __name__ == "__main__":
    main()
