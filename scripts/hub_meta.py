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
       "data-engineering", "finops", "business-japanese", "jlpt-n3", "jlpt-n1", "japanese-it",
       "recsys", "time-series", "vector-db", "typescript", "react", "node-express", "mongodb", "fastapi", "http-web", "api-design", "testing", "clean-code", "linux-shell", "docker-k8s", "prompt-engineering", "ai-apis", "mcp-tooling", "ai-everyday-work", "ai-literacy", "jlpt-n5", "jlpt-n4", "jlpt-n2", "learn-a-domain", "erp", "crm", "regulations", "ai-by-industry", "retail", "ecommerce", "power-plants", "renewables", "power-grid", "healthcare", "banking", "insurance", "manufacturing", "logistics", "it-services"]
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
    "recsys": ("Python basics, Statistics", "Python の基礎、統計"),
    "time-series": ("Python basics, Statistics", "Python の基礎、統計"),
    "vector-db": ("Python basics; Transformers &amp; LLMs helps", "Python の基礎。Transformer &amp; LLM を先に見ると理解しやすい"),
    "typescript": ("JavaScript basics", "JavaScript の基礎"),
    "react": ("JavaScript basics (functions, arrays, objects)", "JavaScript の基礎（関数・配列・オブジェクト）"),
    "node-express": ("JavaScript basics (functions, objects, async/await)", "JavaScript の基礎（関数・オブジェクト・async/await）"),
    "mongodb": ("JavaScript basics; Databases &amp; SQL helps", "JavaScript の基礎。データベースと SQL を先に見ると理解しやすい"),
    "fastapi": ("Python basics", "Python の基礎"),
    "http-web": NONE,
    "api-design": ("HTTP &amp; Web Basics", "HTTP と Web の基礎"),
    "testing": ("Python basics", "Python の基礎"),
    "clean-code": ("Python basics", "Python の基礎"),
    "linux-shell": NONE,
    "docker-k8s": ("Linux &amp; Shell", "Linux とシェル"),
    "prompt-engineering": NONE,
    "ai-apis": ("Python basics; Transformers &amp; LLMs helps", "Python の基礎。Transformer &amp; LLM を先に見ると理解しやすい"),
    "mcp-tooling": ("Python basics, Building with AI APIs", "Python の基礎、AI API で作る"),
    "ai-everyday-work": NONE,
    "ai-literacy": NONE,
    "jlpt-n5": NONE,
    "jlpt-n4": ("Japanese at N5 level", "N5 レベルの日本語"),
    "jlpt-n2": ("Japanese at N3 level", "N3 レベルの日本語"),
    "learn-a-domain": NONE,
    "erp": NONE,
    "crm": NONE,
    "regulations": NONE,
    "ai-by-industry": NONE,
    "retail": NONE,
    "ecommerce": NONE,
    "power-plants": NONE,
    "renewables": ("MW vs MWh and basic percentages; no code", "MW と MWh の違い、基本的な割合の計算。コードは不要"),
    "power-grid": NONE,
    "healthcare": NONE,
    "banking": NONE,
    "insurance": NONE,
    "manufacturing": NONE,
    "logistics": NONE,
    "it-services": NONE,
    "fmcg": NONE,  # added by new_track.py
    "food-beverage": NONE,  # added by new_track.py
    "fashion": NONE,  # added by new_track.py
    "hospitality": NONE,  # added by new_track.py
    "travel-airlines": NONE,  # added by new_track.py
    "electricity-markets": NONE,  # added by new_track.py
    "oil-gas": NONE,  # added by new_track.py
    "water-utilities": NONE,  # added by new_track.py
    "hydrogen-gx": NONE,  # added by new_track.py
    "health-insurance": NONE,  # added by new_track.py
    "pharma": NONE,  # added by new_track.py
    "medical-devices": NONE,  # added by new_track.py
    "digital-health": NONE,  # added by new_track.py
    "elderly-care": NONE,  # added by new_track.py
    "health-data-privacy": NONE,  # added by new_track.py
    "payments": NONE,  # added by new_track.py
    "capital-markets": NONE,  # added by new_track.py
    "wealth-management": NONE,  # added by new_track.py
    "fintech": NONE,  # added by new_track.py
    "accounting-tax": NONE,  # added by new_track.py
    "automotive": NONE,  # added by new_track.py
    "semiconductors": NONE,  # added by new_track.py
    "chemicals": NONE,  # added by new_track.py
    "smart-factory": NONE,  # added by new_track.py
    "construction-realestate": NONE,  # added by new_track.py
    "aerospace": NONE,  # added by new_track.py
    "supply-chain": NONE,  # added by new_track.py
    "railways": NONE,  # added by new_track.py
    "shipping-ports": NONE,  # added by new_track.py
    "maas": NONE,  # added by new_track.py
    "government": NONE,  # added by new_track.py
    "edtech": NONE,  # added by new_track.py
    "smart-cities": NONE,  # added by new_track.py
    "agritech": NONE,  # added by new_track.py
    "sustainability-esg": NONE,  # added by new_track.py
    "nonprofits": NONE,  # added by new_track.py
    "telecom": NONE,  # added by new_track.py
    "media-entertainment": NONE,  # added by new_track.py
    "adtech": NONE,  # added by new_track.py
    "saas-business": NONE,  # added by new_track.py
    "hr-tech": NONE,  # added by new_track.py
    "legaltech": NONE,  # added by new_track.py
    "sports-business": NONE,  # added by new_track.py
    "math-ml": ("Python basics", "Python の基礎"),  # added by new_track.py
    "data-viz": ("Python basics", "Python の基礎"),  # added by new_track.py
    "analytics-engineering": ("SQL", "SQL"),  # added by new_track.py
    "spark": ("Python basics", "Python の基礎"),  # added by new_track.py
    "ab-testing": ("Statistics basics", "統計の基礎"),  # added by new_track.py
    "knowledge-graphs": ("Python basics", "Python の基礎"),  # added by new_track.py
    "search-ranking": ("Python basics", "Python の基礎"),  # added by new_track.py
    "local-models": ("Python basics", "Python の基礎"),  # added by new_track.py
    "ai-infra": ("Python basics", "Python の基礎"),  # added by new_track.py
    "javascript": ("some coding experience", "ある程度のプログラミング経験"),  # added by new_track.py
    "python-deep": ("Python basics", "Python の基礎"),  # added by new_track.py
    "golang": ("some coding experience", "ある程度のプログラミング経験"),  # added by new_track.py
    "java-spring": ("Java basics (OOP track)", "Java の基礎（オブジェクト指向のトラック）"),  # added by new_track.py
    "csharp-dotnet": ("some coding experience", "ある程度のプログラミング経験"),  # added by new_track.py
    "rust": ("some coding experience", "ある程度のプログラミング経験"),  # added by new_track.py
    "regex": NONE,  # added by new_track.py
    "operating-systems": ("some coding experience", "ある程度のプログラミング経験"),  # added by new_track.py
    "db-internals": ("Databases & SQL", "データベースと SQL"),  # added by new_track.py
    "distributed-systems": ("System Design", "システム設計"),  # added by new_track.py
    "compilers": ("some coding experience", "ある程度のプログラミング経験"),  # added by new_track.py
    "coding-interview": ("Data Structures", "データ構造"),  # added by new_track.py
    "html-css": NONE,  # added by new_track.py
    "nextjs": ("React", "React"),  # added by new_track.py
    "graphql": ("API design", "API 設計"),  # added by new_track.py
    "mobile-apps": ("React", "React"),  # added by new_track.py
    "web-performance": ("HTML & CSS", "HTML と CSS"),  # added by new_track.py
    "networks-deep": ("Networking", "ネットワーク"),  # added by new_track.py
    "microservices": ("System Design", "システム設計"),  # added by new_track.py
    "serverless-aws": ("Cloud Computing", "クラウドコンピューティング"),  # added by new_track.py
    "iac": ("Cloud Computing", "クラウドコンピューティング"),  # added by new_track.py
    "observability": ("DevOps", "DevOps"),  # added by new_track.py
    "sre": ("DevOps", "DevOps"),  # added by new_track.py
    "owasp-top10": ("Cybersecurity", "サイバーセキュリティ"),  # added by new_track.py
    "aws-security": ("Cloud Computing", "クラウドコンピューティング"),  # added by new_track.py
    "identity-auth": ("HTTP & the web", "HTTP とウェブ"),  # added by new_track.py
    "secure-ai-apps": ("AI APIs", "AI API"),  # added by new_track.py
    "ux-basics": NONE,  # added by new_track.py
    "ui-design-systems": NONE,  # added by new_track.py
    "user-research": NONE,  # added by new_track.py
    "figma-dev": NONE,  # added by new_track.py
    "growth-analytics": ("Statistics", "統計"),  # added by new_track.py
    "business-analysis": NONE,  # added by new_track.py
    "agile-coaching": ("Methodologies", "開発手法"),  # added by new_track.py
    "startup-basics": NONE,  # added by new_track.py
    "sales-presales": NONE,  # added by new_track.py
    "marketing-basics": NONE,  # added by new_track.py
    "accounting-basics": NONE,  # added by new_track.py
    "it-law": NONE,  # added by new_track.py
    "strategy-models": NONE,  # added by new_track.py
    "technical-writing": NONE,  # added by new_track.py
    "presentation-skills": NONE,  # added by new_track.py
    "interview-prep": NONE,  # added by new_track.py
    "freelancing": NONE,  # added by new_track.py
    "working-in-japan": NONE,  # added by new_track.py
    "kana-7days": NONE,  # added by new_track.py
    "kanji-builder": ("hiragana and katakana", "ひらがなとカタカナ"),  # added by new_track.py
    "grammar-visualized": ("hiragana and katakana", "ひらがなとカタカナ"),  # added by new_track.py
    "keigo-deep-dive": ("Business Japanese & Keigo", "ビジネス日本語と敬語"),  # added by new_track.py
    "pitch-accent": ("hiragana and katakana", "ひらがなとカタカナ"),  # added by new_track.py
    "listening-practice": ("Japanese at about N5", "N5 程度の日本語"),  # added by new_track.py
    "conversation-scenes": ("Japanese at about N5", "N5 程度の日本語"),  # added by new_track.py
    "daily-life-japan": ("Japanese at about N5", "N5 程度の日本語"),  # added by new_track.py
    "jp-email-chat": ("Japanese at about N4", "N4 程度の日本語"),  # added by new_track.py
    "jp-meetings": ("Japanese at about N4", "N4 程度の日本語"),  # added by new_track.py
    "jp-job-hunting": ("Japanese at about N3", "N3 程度の日本語"),  # added by new_track.py
    "onomatopoeia": ("Japanese at about N4", "N4 程度の日本語"),  # added by new_track.py
    "yojijukugo": ("Japanese at about N3", "N3 程度の日本語"),  # added by new_track.py
    "graded-readers": ("hiragana and katakana", "ひらがなとカタカナ"),  # added by new_track.py
    "japanese-tech-reading": ("Japanese at about N4", "N4 程度の日本語"),  # added by new_track.py
    "business-english": NONE,  # added by new_track.py
    "english-writing-eng": NONE,  # added by new_track.py
    "time-energy": NONE,  # added by new_track.py
    "public-speaking": NONE,  # added by new_track.py
    "health-fitness": NONE,  # added by new_track.py
    "personal-finance": NONE,  # added by new_track.py
    "investing-basics": NONE,  # added by new_track.py
    "physics-programmers": ("Python basics, school maths", "Python の基礎、高校までの数学"),  # added by new_track.py
    "economics-basics": NONE,  # added by new_track.py
    "history-computing": NONE,  # added by new_track.py
    "psychology-basics": NONE,  # added by new_track.py
}
JLPT_LINK = {"jlpt-n3": "n3", "jlpt-n1": "n1"}

# Section order on the hub: one section per school, in assets/data/schools.json order
# (scripts/schools.py regroups the cards; this only checks the order and adds the boxes).
def _school_order():
    import html as _h
    s = json.load(open(os.path.join(ROOT, "assets", "data", "schools.json"), encoding="utf-8"))
    return [_h.escape(x["t"], quote=False) for x in s["schools"] if x["groups"]]


ORDER = _school_order()
JLPT_SECTION = "Japanese &amp; Languages"

START_HERE = """<!--hub:start--><section class="start-here" aria-labelledby="sh-h">
      <h2 id="sh-h">New here? Start with…</h2>
      <div class="sh-grid">
        <a class="sh-card" href="oops/index.html"><b>New to coding</b><span>Object-Oriented Programming → Data Structures → Databases &amp; SQL → Git</span></a>
        <a class="sh-card" href="ai/index.html"><b>Curious about AI</b><span>AI &amp; Machine Learning → Neural Networks → Transformers &amp; LLMs</span></a>
        <a class="sh-card" href="communication/index.html"><b>Work skills, no code</b><span>Communication &amp; Influence → Decision Making → Productivity &amp; Habits</span></a>
        <a class="sh-card" href="japanese-culture/index.html"><b>Working with Japan</b><span>Japanese Culture → Business Japanese &amp; Keigo → Japanese for IT Work</span></a>
      </div>
      <p class="sh-more">Every card shows what it needs first and about how long it takes. Want a full route? Follow a <a href="../../paths.html">learning path</a>.</p>
    </section><!--/hub:start-->
"""
JLPT_NOTE = ('<!--hub:jlpt--><p class="sec-note">' + 'JLPT N3 and N1 here are short animated practice sets with original questions. For book-based study of every level from N5 to N1, use <a href="../japanese-jlpt/index.html">JLPT Books Learning</a>, kept as its own section.' + '</p><!--/hub:jlpt-->\n')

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
    'JLPT N3 and N1 here are short animated practice sets with original questions. For book-based study of every level from N5 to N1, use <a href="../japanese-jlpt/index.html">JLPT Books Learning</a>, kept as its own section.':
        'ここにある JLPT N3・N1 は、オリジナル問題による短いアニメーション形式の演習です。N5 から N1 までを書籍にもとづいて学ぶなら、独立したセクションの<a href="../japanese-jlpt/index.html">JLPT 書籍学習</a>をご利用ください。',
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
    nr = src.find('id="no-results"')
    m0 = re.compile(r'<h[23] [^>]*class="sec-h"').search(src, nr)
    first = m0.start() if m0 else -1
    end = src.find("</main>")
    body = src[first:end]
    parts = re.split(r'(?=\n?[ \t]*<h[23] [^>]*class="sec-h")', body)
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
        if name == JLPT_SECTION:
            s = re.sub(r"(</h[23]>\n)", r"\1    " + JLPT_NOTE.replace("\\", r"\\"), s, count=1)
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
            add += (f'<p class="side-meta"><a href="../../japanese-jlpt/{lv}/index.html">JLPT Books Learning {lv.upper()}: '
                    f'vocabulary, kanji, grammar, reading and listening →</a></p>')
            ja[f'<a href="../../japanese-jlpt/{lv}/index.html">JLPT Books Learning {lv.upper()}: vocabulary, kanji, grammar, reading and listening →</a>'] = \
                f'<a href="../../japanese-jlpt/{lv}/index.html">JLPT 書籍学習 {lv.upper()}：語彙・漢字・文法・読解・聴解 →</a>'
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
