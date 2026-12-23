"""Keep the Live Learning hub honest: section order, a "Start here" box, a "Needs · time" line on every
track card and track page, real lesson counts, and the "New" badge only on recently added tracks.

    python scripts/hub_meta.py      then   python scripts/build.py --extract

Safe to run any number of times: everything it writes is recognised and replaced on the next run.
Lesson counts come from assets/data/catalog.json (made by scripts/build_catalog.mjs).
The Japanese for every string it writes goes into scripts/i18n/live-learning.ja.json (only where the
dictionary has no value yet), so the Japanese pages stay complete.
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LL = os.path.join(ROOT, "courses", "live-learning")
HUB = os.path.join(LL, "index.html")
DICT = os.path.join(ROOT, "scripts", "i18n", "live-learning.ja.json")

# Tracks added in the latest release. They carry "New" until NEW_UNTIL (home.js removes it after).
NEW = ["multimodal-ai", "ai-evaluation", "fine-tuning", "generative-media", "voice-ai", "ai-safety",
       "ai-governance", "ai-product", "project-management", "product-management", "system-design",
       "data-engineering", "finops", "business-japanese", "jlpt-n3", "jlpt-n1", "japanese-it"]
NEW_UNTIL = "2027-01-31"

# What a learner should know first (English, Japanese). None = nothing needed.
NONE = None
NEEDS = {
    # Programming Fundamentals
    "oops": NONE, "sql": NONE, "git": NONE,
    "ds": ("Java basics (OOP track)", "Java の基礎（オブジェクト指向のトラック）"),
    "algorithms": ("Data Structures", "データ構造"),
    "patterns": ("Object-Oriented Programming", "オブジェクト指向プログラミング"),
    # AI & Data
    "ai": ("Python basics, school maths", "Python の基礎、高校までの数学"),
    "neural": ("Python basics, school maths", "Python の基礎、高校までの数学"),
    "llm": ("Neural Networks", "ニューラルネットワーク"),
    "cv": ("Neural Networks", "ニューラルネットワーク"),
    "nlp": ("Neural Networks", "ニューラルネットワーク"),
    "rl": ("AI &amp; Machine Learning", "AI と機械学習"),
    "mlops": ("AI &amp; Machine Learning, Git", "AI と機械学習、Git"),
    "agents": ("Transformers &amp; LLMs", "Transformer &amp; LLM"),
    "applied-ai": ("Transformers &amp; LLMs", "Transformer &amp; LLM"),
    "physical-ai": ("AI &amp; Machine Learning", "AI と機械学習"),
    "emotional-ai": ("AI &amp; Machine Learning", "AI と機械学習"),
    "rag": ("Transformers &amp; LLMs", "Transformer &amp; LLM"),
    "coding-ai": ("some coding experience", "ある程度のプログラミング経験"),
    "multimodal-ai": ("Transformers &amp; LLMs, Computer Vision", "Transformer &amp; LLM、コンピュータビジョン"),
    "ai-evaluation": ("Transformers &amp; LLMs, Statistics", "Transformer &amp; LLM、統計"),
    "fine-tuning": ("Transformers &amp; LLMs", "Transformer &amp; LLM"),
    "generative-media": ("Neural Networks", "ニューラルネットワーク"),
    "voice-ai": ("Transformers &amp; LLMs", "Transformer &amp; LLM"),
    "ai-safety": ("Transformers &amp; LLMs (no coding)", "Transformer &amp; LLM（コードは不要）"),
    "ai-governance": ("no coding; AI Safety helps", "コードは不要。AI 安全性を先に見ると理解しやすい"),
    "ai-product": ("no coding; Product Management helps", "コードは不要。プロダクトマネジメントを先に見ると理解しやすい"),
    # Data & Analytics
    "stats": ("school maths", "高校までの数学"),
    "datasci": ("Python basics, Statistics", "Python の基礎、統計"),
    "anomaly": ("Statistics", "統計"),
    # Networking & Security
    "networking": NONE,
    "security": ("Networking", "ネットワーク"),
    # Cloud & DevOps
    "cloud": ("Networking, a terminal", "ネットワーク、ターミナルの基本操作"),
    "devops": ("Git, Cloud Computing", "Git、クラウドコンピューティング"),
    # Projects & Delivery
    "methodologies": NONE, "project-management": NONE, "product-management": NONE,
    "system-design": ("Databases &amp; SQL, Networking, Cloud Computing", "データベースと SQL、ネットワーク、クラウドコンピューティング"),
    "data-engineering": ("Python basics, Databases &amp; SQL", "Python の基礎、データベースと SQL"),
    "finops": ("Cloud Computing", "クラウドコンピューティング"),
    # Mind & People
    "behavior": NONE, "philosophy": NONE, "people": NONE, "communication": NONE, "decision-making": NONE,
    "emotional-intelligence": NONE, "negotiation": NONE, "cross-cultural": NONE, "productivity": NONE,
    "learning-to-learn": NONE, "wellbeing": NONE, "leadership": NONE,
    "teams": ("Managing People", "人のマネジメント"),
    "coaching": ("Communication &amp; Influence", "コミュニケーションと影響力"),
    # Language & Culture
    "japanese-culture": NONE,
    "business-japanese": ("kana and basic Japanese (about N4)", "かなと基本の日本語（N4 程度）"),
    "japanese-it": ("Japanese at about N4", "N4 程度の日本語"),
    "jlpt-n3": ("Japanese at N4 level", "N4 レベルの日本語"),
    "jlpt-n1": ("Japanese at N2 level", "N2 レベルの日本語"),
}
JLPT_LINK = {"jlpt-n3": "n3", "jlpt-n1": "n1"}

# Section order on the hub: the basics first.
ORDER = ["Programming Fundamentals", "AI &amp; Data", "Data &amp; Analytics", "Networking &amp; Security",
         "Cloud &amp; DevOps", "Projects &amp; Delivery", "Mind &amp; People", "Language &amp; Culture"]

START_HERE = """<!--hub:start--><section class="start-here" aria-labelledby="sh-h">
      <h3 id="sh-h">New here? Start with…</h3>
      <div class="sh-grid">
        <a class="sh-card" href="oops/index.html"><b>New to coding</b><span>Object-Oriented Programming → Data Structures → Databases &amp; SQL → Git</span></a>
        <a class="sh-card" href="ai/index.html"><b>Curious about AI</b><span>AI &amp; Machine Learning → Neural Networks → Transformers &amp; LLMs</span></a>
        <a class="sh-card" href="communication/index.html"><b>Work skills, no code</b><span>Communication &amp; Influence → Decision Making → Productivity &amp; Habits</span></a>
        <a class="sh-card" href="japanese-culture/index.html"><b>Working with Japan</b><span>Japanese Culture → Business Japanese &amp; Keigo → Japanese for IT Work</span></a>
      </div>
      <p class="sh-more">Every card shows what it needs first and about how long it takes. Want a full route? Follow a <a href="../../paths.html">learning path</a>.</p>
    </section><!--/hub:start-->
"""
JLPT_NOTE = ('<!--hub:jlpt--><p class="sec-note">JLPT N3 and N1 here are short animated practice sets. '
             'For full study of every level from N5 to N1, use the <a href="../japanese-jlpt/index.html">Japanese JLPT course</a>.</p><!--/hub:jlpt-->\n')

JA = {
    "New here? Start with…": "はじめての方は、ここから",
    "<b>New to coding</b><span>Object-Oriented Programming → Data Structures → Databases &amp; SQL → Git</span>":
        "<b>プログラミングがはじめて</b><span>オブジェクト指向プログラミング → データ構造 → データベースと SQL → Git</span>",
    "<b>Curious about AI</b><span>AI &amp; Machine Learning → Neural Networks → Transformers &amp; LLMs</span>":
        "<b>AI に興味がある</b><span>AI と機械学習 → ニューラルネットワーク → Transformer &amp; LLM</span>",
    "<b>Work skills, no code</b><span>Communication &amp; Influence → Decision Making → Productivity &amp; Habits</span>":
        "<b>仕事のスキル（コード不要）</b><span>コミュニケーションと影響力 → 意思決定 → 生産性と習慣</span>",
    "<b>Working with Japan</b><span>Japanese Culture → Business Japanese &amp; Keigo → Japanese for IT Work</span>":
        "<b>日本と働く</b><span>日本文化 → ビジネス日本語と敬語 → IT 業務のための日本語</span>",
    'Every card shows what it needs first and about how long it takes. Want a full route? Follow a <a href="../../paths.html">learning path</a>.':
        'どのカードにも、前提となる知識とおおよその所要時間を示しています。順番に学びたいときは<a href="../../paths.html">学習パス</a>をどうぞ。',
    'JLPT N3 and N1 here are short animated practice sets. For full study of every level from N5 to N1, use the <a href="../japanese-jlpt/index.html">Japanese JLPT course</a>.':
        'ここにある JLPT N3・N1 は、短いアニメーション形式の演習です。N5 から N1 までをしっかり学ぶなら、<a href="../japanese-jlpt/index.html">日本語 JLPT コース</a>をご利用ください。',
}


def hours(n):
    h = round(n * 10 / 30) / 2          # about 10 minutes a lesson: watch, quiz, try it
    return ("%g" % h)


def meta_en(slug, n):
    nd = NEEDS[slug]
    need = nd[0] if nd else "nothing, a good first track"
    return f"<b>Needs</b> {need} · About {hours(n)} h"


def meta_ja(slug, n):
    nd = NEEDS[slug]
    need = nd[1] if nd else "なし（最初の一歩に最適）"
    return f"<b>前提</b> {need} · 約 {hours(n)} 時間"


def main():
    cat = json.load(open(os.path.join(ROOT, "assets", "data", "catalog.json"), encoding="utf-8"))
    count = {t["f"]: t["n"] for t in cat["tracks"]}
    missing = sorted(set(count) - set(NEEDS))
    if missing:
        raise SystemExit("hub_meta.py: add NEEDS for " + ", ".join(missing))
    ja = dict(JA)
    src = open(HUB, encoding="utf-8").read()

    # 1. cards: pill (real count, New only for NEW) and the Needs · time line
    def card(m):
        html, slug = m.group(0), m.group(1)
        n = count.get(slug)
        if n is None:
            return html
        if slug in NEW:
            pill = f'<span class="pill live" data-n="{n}" data-new-until="{NEW_UNTIL}"><i></i> New · {n} live demos</span>'
            ja[f"<i></i> New · {n} live demos"] = f"<i></i> 新着 · ライブデモ {n} 本"
        else:
            pill = f'<span class="pill ok" data-n="{n}">{n} live demos</span>'
            ja[f"{n} live demos"] = f"ライブデモ {n} 本"
        html = re.sub(r'<span (?:data-i18n="\w+" )?class="pill[^"]*"[^>]*>.*?</span>(?=</div>)', pill, html, count=1, flags=re.S)
        html = re.sub(r'\s*<p (?:data-i18n="\w+" )?class="tc-meta">.*?</p>', "", html, flags=re.S)
        line = f'<p class="tc-meta">{meta_en(slug, n)}</p>'
        ja[meta_en(slug, n)] = meta_ja(slug, n)
        html = re.sub(r'(\n(\s*)<span (?:data-i18n="\w+" )?class="cta")', lambda k: "\n" + k.group(2) + line + k.group(1), html, count=1)
        return html
    src = re.sub(r'<a class="track-card[^"]*" href="([\w-]+)/index\.html">.*?</a>', card, src, flags=re.S)

    # 2. sections in ORDER, the Start-here box before them, the JLPT note under Language & Culture
    src = re.sub(r"<!--hub:(\w+)-->.*?<!--/hub:\1-->\s*", "", src, flags=re.S)
    first = src.find('<h3 ', src.find('id="no-results"'))
    end = src.find("</main>")
    body = src[first:end]
    parts = re.split(r'(?=\n?[ \t]*<h3 [^>]*class="sec-h")', body)
    secs = {}
    for p in parts:
        m = re.search(r'class="sec-h">(.*?) <small>', p)
        if m:
            secs[m.group(1)] = p.strip("\n")
    if sorted(secs) != sorted(ORDER):
        raise SystemExit(f"hub_meta.py: sections changed: {sorted(secs)}")
    out = []
    for name in ORDER:
        s = "    " + secs[name].lstrip()
        if name == "Language &amp; Culture":
            s = re.sub(r"(</h3>\n)", r"\1    " + JLPT_NOTE.replace("\\", r"\\"), s, count=1)
        out.append(s.rstrip() + "\n")
    src = src[:first] + START_HERE + "\n" + "\n".join(out) + "  " + src[end:]
    open(HUB, "w", encoding="utf-8", newline="\n").write(src)

    # 3. track pages: the same Needs · time line under the side title (+ a link to the JLPT course)
    for slug, n in count.items():
        p = os.path.join(LL, slug, "index.html")
        t = open(p, encoding="utf-8").read()
        t = re.sub(r"<!--hub:meta-->.*?<!--/hub:meta-->\s*", "", t, flags=re.S)
        add = f'<p class="side-meta">{meta_en(slug, n)}</p>'
        if slug in JLPT_LINK:
            lv = JLPT_LINK[slug]
            add += (f'<p class="side-meta"><a href="../../japanese-jlpt/{lv}/index.html">Full {lv.upper()} course: '
                    f'vocabulary, kanji, grammar, reading and listening →</a></p>')
            ja[f'<a href="../../japanese-jlpt/{lv}/index.html">Full {lv.upper()} course: vocabulary, kanji, grammar, reading and listening →</a>'] = \
                f'<a href="../../japanese-jlpt/{lv}/index.html">{lv.upper()} の本格コース：語彙・漢字・文法・読解・聴解 →</a>'
        t, k = re.subn(r'(<div (?:data-i18n="\w+" )?class="side-h">.*?</div>\n)(\s*)',
                       lambda m: m.group(1) + m.group(2) + "<!--hub:meta-->" + add + "<!--/hub:meta-->\n" + m.group(2), t, count=1, flags=re.S)
        if not k:
            raise SystemExit(f"hub_meta.py: no side title in {slug}/index.html")
        open(p, "w", encoding="utf-8", newline="\n").write(t)

    # 4. Japanese for what was written (never overwrite a value already there)
    d = json.load(open(DICT, encoding="utf-8"))
    added = 0
    for k, v in ja.items():
        if d.get(k) is None:
            d[k] = v
            added += 1
    with open(DICT, "w", encoding="utf-8", newline="\n") as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(f"hub_meta: {len(count)} tracks, {len(NEW)} marked New until {NEW_UNTIL}, {added} Japanese strings added")


if __name__ == "__main__":
    main()
