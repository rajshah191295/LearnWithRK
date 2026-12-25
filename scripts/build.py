"""Add the RK Innovation shell (header, footer, theme) and the Japanese layer to every page.

    python scripts/build.py            rebuild everything (safe to run any number of times)
    python scripts/build.py --extract  also add new English strings to scripts/i18n/*.ja.json

How the Japanese layer works
- Text in HTML pages: each block of text gets data-i18n="<key>". Its Japanese HTML is in
  <course>/i18n.ja.js, which rk.js loads and applies when the visitor picked 日本語.
- Text in JavaScript: scripts/i18n-strings.mjs writes <file>.ja.js beside each script, with
  the English strings swapped for Japanese. Pages load scripts through RK.load(), which picks
  the .ja.js copy when the visitor picked 日本語.
- The dictionaries are scripts/i18n/<course>.ja.json: { "English": "日本語" }. A value of null
  means "not translated yet" (English is shown); "=" means "keep the English".
The Japanese JLPT course is not translated: it only gets the shell.
"""
import hashlib
import html
import json
import os
import re
import subprocess
import sys
from html import escape as html_escape, unescape as html_unescape
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPTS = os.path.join(ROOT, "scripts")
I18N = os.path.join(SCRIPTS, "i18n")
# Courses with a Japanese layer: every folder in courses/ except JLPT Books Learning, which is kept as
# it is (only the shared header switches language there).
TRANSLATED = tuple(sorted(d for d in os.listdir(os.path.join(ROOT, "courses"))
                          if d != "japanese-jlpt" and os.path.isfile(os.path.join(ROOT, "courses", d, "index.html"))))
JS_SKIP = {"theme.js", "changes.js", "simpler.js", "tutor.js"}   # changes.js / simpler.js (Live Learning) carry their own Japanese
SITE_URL = "https://rajshah191295.github.io/LearnWithRK/"
OG_IMAGE = SITE_URL + "assets/img/og-image.png"
# Top-level folders written by scripts/library.py: each has its own dictionary and <folder>/i18n.ja.js,
# so their long texts do not weigh down site.ja.js on every other page.
SECTIONS = ("projects", "research")
NO_INDEX = ("404.html", "login.html", "exam.html", "certificate.html")   # never in the sitemap, never given share tags
# (exam.html and certificate.html only work with ?t=<track>)

INLINE = {"a", "abbr", "b", "bdi", "bdo", "br", "cite", "code", "data", "dfn", "em", "i", "kbd",
          "mark", "q", "s", "samp", "small", "span", "strong", "sub", "sup", "time", "u", "var",
          "wbr", "img", "label", "del", "ins"}
SKIP = {"script", "style", "svg", "pre", "textarea", "select", "noscript", "template", "math", "canvas"}
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source",
        "track", "wbr", "param"}
ATTRS = ("title", "aria-label", "placeholder", "alt")
WORDS = re.compile(r"[A-Za-z]{2,}")


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def write(p, text):
    with open(p, "w", encoding="utf-8", newline="") as f:
        f.write(text)


def norm(s):
    return re.sub(r"\s+", " ", s).strip()


def key_of(text):
    return hashlib.sha1(text.encode("utf-8")).hexdigest()[:10]


# ------------------------------------------------------------------ HTML text blocks
class Node:
    __slots__ = ("tag", "start", "open_end", "close_start", "end", "children", "words", "parent", "attrs")

    def __init__(self, tag, start, open_end, attrs, parent):
        self.tag, self.start, self.open_end, self.attrs, self.parent = tag, start, open_end, attrs, parent
        self.close_start = self.end = None
        self.children, self.words = [], False


class Finder(HTMLParser):
    def __init__(self, src):
        super().__init__(convert_charrefs=True)
        self.src = src
        self.lines = [0]
        for m in re.finditer("\n", src):
            self.lines.append(m.end())
        self.root = Node("#root", 0, 0, [], None)
        self.cur = self.root
        self.skip_depth = 0
        self.title = None
        self.attr_units = []    # (open_end_offset_of_tag, node_start, [(attr, text)])

    def off(self):
        line, col = self.getpos()
        return self.lines[line - 1] + col

    def handle_starttag(self, tag, attrs):
        start = self.off()
        raw = self.get_starttag_text()
        open_end = start + len(raw)
        units = [(a, v) for a, v in attrs if a in ATTRS and v and WORDS.search(v)]
        if tag == "meta" and dict(attrs).get("name") == "description" and dict(attrs).get("content"):
            units.append(("content", dict(attrs)["content"]))
        if units and not self.skip_depth:
            self.attr_units.append((start, raw, units))
        if tag in VOID or raw.endswith("/>"):
            if tag not in INLINE:
                self.cur.words = self.cur.words  # a void block element (input, hr) breaks inline-only
                if self.cur is not self.root:
                    self.cur.children.append(Node(tag, start, open_end, attrs, self.cur))
            else:
                self.cur.children.append(Node(tag, start, open_end, attrs, self.cur))
                self.cur.children[-1].close_start = self.cur.children[-1].end = open_end
            return
        node = Node(tag, start, open_end, attrs, self.cur)
        self.cur.children.append(node)
        self.cur = node
        if tag in SKIP:
            self.skip_depth += 1

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        n = self.cur
        while n is not self.root and n.tag != tag:
            n = n.parent
        if n is self.root:
            return       # stray end tag
        start = self.off()
        m = re.compile(r"</\s*" + re.escape(tag) + r"\s*>", re.I).match(self.src, start)
        n.close_start, n.end = start, (m.end() if m else start)
        # close every unclosed node inside n (their end stays unknown)
        while self.cur is not n:
            if self.cur.tag in SKIP:
                self.skip_depth -= 1
            self.cur = self.cur.parent
        if n.tag in SKIP:
            self.skip_depth -= 1
        if n.tag == "title":
            self.title = n
        self.cur = n.parent

    def handle_data(self, data):
        if not self.skip_depth and WORDS.search(data):
            self.cur.words = True


def inline_only(n):
    if n.close_start is None:
        return False
    for c in n.children:
        if c.tag not in INLINE or not inline_only(c):
            return False
    return True


def has_words(n):
    return n.words or any(has_words(c) for c in n.children if c.tag not in SKIP)


def units_of(n, out):
    for c in n.children:
        if c.tag in SKIP:
            continue
        if c.close_start is not None and inline_only(c) and has_words(c) and c.tag not in ("title", "option"):
            out.append(c)
        elif c.tag not in VOID:
            units_of(c, out)


def find_units(src):
    f = Finder(src)
    f.feed(src)
    f.close()
    units = []
    body = next((c for c in walk_nodes(f.root) if c.tag == "body"), f.root)
    units_of(body, units)
    return f, units


def walk_nodes(n):
    for c in n.children:
        yield c
        yield from walk_nodes(c)


def annotate(src, collect):
    """Return src with data-i18n / data-i18n-a attributes; collect(text) records each English text."""
    src = re.sub(r'\s+data-i18n(?:-a)?="[^"]*"', "", src)
    f, units = find_units(src)
    inserts = {}   # offset just after "<tag" -> attribute text

    def add(node_start, raw_tag, attr):
        m = re.match(r"<[A-Za-z][\w:-]*", raw_tag)
        inserts.setdefault(node_start + m.end(), []).append(attr)

    for u in units:
        inner = src[u.open_end:u.close_start]
        text = norm(inner)
        collect(text)
        add(u.start, src[u.start:u.open_end], f'data-i18n="{key_of(text)}"')
    if f.title is not None:
        text = norm(src[f.title.open_end:f.title.close_start])
        if WORDS.search(text):
            collect(text)
            add(f.title.start, src[f.title.start:f.title.open_end], f'data-i18n="{key_of(text)}"')
    for start, raw, attrs in f.attr_units:
        parts = []
        for a, v in attrs:
            v = norm(v)
            collect(v, attr=True)
            parts.append(f"{a}:{key_of(v)}")
        add(start, raw, f'data-i18n-a="{",".join(parts)}"')
    out, at = [], 0
    for pos in sorted(inserts):
        out.append(src[at:pos])
        out.append("".join(" " + a for a in inserts[pos]))
        at = pos
    out.append(src[at:])
    return "".join(out)


# ------------------------------------------------------------------ shell
SHELL_RE = re.compile(r"<!--rk:(\w+)-->.*?<!--/rk:\1-->\s*", re.S)


def school_links(p):
    """The Schools menu, from assets/data/schools.json (English text, Japanese in data-ja for rk.js)."""
    data = json.load(open(os.path.join(ROOT, "assets", "data", "schools.json"), encoding="utf-8"))
    return "\n".join(
        f'        <a class="s-{x["id"]}" href="{p}schools/{x["id"]}.html" data-ja="{html_escape(x["tj"], quote=True)}">'
        f'<i aria-hidden="true">{html_escape(x["icon"])}</i><span>{html_escape(x["t"])}</span></a>'
        for x in data["schools"])


def header(p):
    return f"""<!--rk:header--><header class="rk-bar" id="rk-bar">
  <a class="rk-brand" href="{p}index.html"><span class="rk-logo" aria-hidden="true">RK</span><span class="rk-titles"><b>RK Innovation</b><small>Learn With RK</small></span></a>
  <nav class="rk-nav" id="rk-nav" aria-label="Courses">
    <div class="rk-dd" data-sec="schools">
      <button class="rk-dd-btn" type="button" aria-expanded="false" aria-controls="rk-dd-schools"><span data-rk="schools">Schools</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5z"/></svg></button>
      <div class="rk-dd-panel" id="rk-dd-schools">
{school_links(p)}
        <span class="rk-dd-sep" role="presentation"></span>
        <a class="rk-dd-more" href="{p}schools/index.html" data-rk="s-all">All schools</a>
        <a class="rk-dd-more" href="{p}courses/live-learning/index.html" data-rk="live-all">All Live Learning tracks</a>
        <a class="rk-dd-more" href="{p}courses/aws-ai-strategist/index.html" data-rk="aws">AWS AI Strategist</a>
      </div>
    </div>
    <a href="{p}paths.html" data-rk="nav-paths" data-sec="paths">Paths</a>
    <a href="{p}projects/index.html" data-rk="nav-projects" data-sec="projects">Projects</a>
    <a href="{p}research/index.html" data-rk="nav-research" data-sec="research">Research</a>
    <a href="{p}practice.html" data-rk="nav-practice" data-sec="practice">Practice</a>
    <a href="{p}exams.html" data-rk="nav-exams" data-sec="exams">Exams</a>
    <a href="{p}progress.html" data-rk="progress" data-sec="progress">My progress</a>
    <a href="{p}courses/japanese-jlpt/index.html" data-rk="jlpt" data-sec="japanese-jlpt">JLPT Books</a>
  </nav>
  <div class="rk-tools">
    <label class="rk-lang"><span class="rk-sr" data-rk="language">Language</span>
      <select id="rk-lang" aria-label="Language"><option value="en">English</option><option value="ja">日本語</option></select>
    </label>
    <button class="rk-btn" id="rk-theme" type="button" aria-label="Light or dark theme" title="Light or dark theme"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18V4a8 8 0 0 1 0 16z"/></svg></button>
    <button class="rk-btn rk-menu" id="rk-menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="rk-nav"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"/></svg></button>
  </div>
</header><!--/rk:header-->
"""


def footer(p):
    return f"""<!--rk:footer--><footer class="rk-foot">
  <span>© 2026 <b>RK Innovation</b> · Learn With RK · <a href="{p}about.html" data-rk="foot-about">About RK</a></span>
  <span data-rk="free">Free to use · Progress stays in your browser</span>
</footer><!--/rk:footer-->
"""


def page_url(rel):
    return SITE_URL + (rel[:-len("index.html")] if rel.endswith("index.html") else rel)


def is_redirect(src):
    return re.search(r'<meta[^>]+http-equiv=["\']refresh', src, re.I) is not None


def esc(t):
    return html_escape(html_unescape(re.sub(r"<[^>]+>", "", t)).strip(), quote=True)


def seo(src, rel, course):
    """Canonical link, English/Japanese alternates and share tags (Open Graph, Twitter) for one page."""
    if os.path.basename(rel) in NO_INDEX or is_redirect(src):
        return ""
    t = re.search(r"<title[^>]*>(.*?)</title>", src, re.I | re.S)
    d = re.search(r'<meta[^>]*name=["\']description["\'][^>]*content=["\']([^"\']*)["\']', src, re.I)
    title = esc(t.group(1)) if t else "RK Innovation · Learn With RK"
    desc = esc(d.group(1)) if d else ""
    url = page_url(rel)
    out = [f'<link rel="canonical" href="{url}">']
    if course != "japanese-jlpt":
        out += [f'<link rel="alternate" hreflang="en" href="{url}?lang=en">',
                f'<link rel="alternate" hreflang="ja" href="{url}?lang=ja">',
                f'<link rel="alternate" hreflang="x-default" href="{url}">']
    out += ['<meta property="og:type" content="website">',
            '<meta property="og:site_name" content="RK Innovation · Learn With RK">',
            '<meta property="og:locale" content="en_US">']
    if course != "japanese-jlpt":
        out.append('<meta property="og:locale:alternate" content="ja_JP">')
    out += [f'<meta property="og:title" content="{title}">',
            f'<meta property="og:description" content="{desc}">' if desc else "",
            f'<meta property="og:url" content="{url}">',
            f'<meta property="og:image" content="{OG_IMAGE}">',
            '<meta property="og:image:width" content="1200">',
            '<meta property="og:image:height" content="630">',
            '<meta property="og:image:alt" content="RK Innovation · Learn With RK: free animated lessons in English and Japanese.">',
            '<meta name="twitter:card" content="summary_large_image">',
            f'<meta name="twitter:title" content="{title}">',
            f'<meta name="twitter:description" content="{desc}">' if desc else "",
            f'<meta name="twitter:image" content="{OG_IMAGE}">']
    return "<!--rk:seo-->" + "".join(x for x in out if x) + "<!--/rk:seo-->\n"


def write_sitemap(rels):
    urls = sorted({page_url(r) for r in rels})
    body = "".join(f"  <url><loc>{html_escape(u)}</loc></url>\n" for u in urls)
    write(os.path.join(ROOT, "sitemap.xml"),
          '<?xml version="1.0" encoding="UTF-8"?>\n'
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + "</urlset>\n")
    write(os.path.join(ROOT, "robots.txt"), f"User-agent: *\nAllow: /\n\nSitemap: {SITE_URL}sitemap.xml\n")
    return len(urls)


# The JLPT course is copied in by sync.py (which replaces the folder), so its links to the
# animated JLPT practice tracks in Live Learning are added here, at build time.
JLPT_XLINK = {
    "courses/japanese-jlpt/index.html": [("n3", "N3"), ("n1", "N1")],
    "courses/japanese-jlpt/n3/index.html": [("n3", "N3")],
    "courses/japanese-jlpt/n1/index.html": [("n1", "N1")],
}


def jlpt_xlink(src, rel):
    links = JLPT_XLINK.get(rel)
    if not links:
        return src
    p = "../" * (rel.count("/") - 1)
    a = " ".join(f'<a href="{p}live-learning/jlpt-{k}/index.html">Animated practice for {lv} →</a>' for k, lv in links)
    box = ('<!--rk:xlink--><aside class="rk-xlink"><b>Want quick practice?</b> Live Learning has short animated '
           f'practice sets with original questions. {a}</aside><!--/rk:xlink-->\n')
    m = re.search(r'<section class="(?:hero-home|level-hero)"[\s\S]*?</section>\s*', src)
    return src[:m.end()] + box + src[m.end():] if m else src


def inject(src, p, course, ja_dict, rel=""):
    src = SHELL_RE.sub("", src)
    if course == "japanese-jlpt":
        src = jlpt_xlink(src, rel)
    ja_attr = f' data-ja="{ja_dict}"' if ja_dict else ""
    page_attr = ' data-page="about"' if course == "site" and re.search(r'<body[^>]*data-page="about"', src) else ""
    head = (f'<!--rk:head--><script src="{p}assets/js/rk.js" data-root="{p}" data-course="{course}"{ja_attr}{page_attr}>'
            f'</script><!--/rk:head-->\n')
    css = f'<!--rk:css--><link rel="stylesheet" href="{p}assets/css/rk.css">'
    if course != "site":
        css += f'<link rel="stylesheet" href="{p}assets/css/courses/{course}.css">'
    css += '<!--/rk:css-->\n'
    m = (re.search(r"<!--rk:anchor-->\s*", src) or re.search(r"<meta\s+charset=[^>]*>\s*", src, re.I)
         or re.search(r"<head[^>]*>\s*", src, re.I))
    src = src[:m.end()] + head + seo(src, rel, course) + src[m.end():]
    i = src.lower().rfind("</head>")
    src = src[:i] + css + src[i:]
    m = re.search(r"<body[^>]*>\s*", src, re.I)
    src = src[:m.end()] + header(p) + src[m.end():]
    i = src.lower().rfind("</body>")
    src = src[:i] + footer(p) + src[i:]
    if ja_dict:
        # Translate the page's text before the page's own scripts run.
        m = re.search(r"<script\b", src[src.find("<!--/rk:header-->"):])
        if m:
            at = src.find("<!--/rk:header-->") + m.start()
            src = src[:at] + '<!--rk:tr--><script>RK.tr()</script><!--/rk:tr-->\n' + src[at:]
    return src


def use_loader(src, page_dir, js_set):
    def repl(m):
        target = os.path.normpath(os.path.join(page_dir, m.group(1)))
        if target in js_set:
            return f'<script>RK.load("{m.group(1)}")</script>'
        return m.group(0)
    src = re.sub(r'<script>RK\.load\("([^"]+)"\)</script>', r'<script src="\1"></script>', src)
    return re.sub(r'<script src="([^":]+\.js)"></script>', repl, src)


# ------------------------------------------------------------------ dictionaries
def load_dict(name):
    p = os.path.join(I18N, f"{name}.ja.json")
    return json.load(open(p, encoding="utf-8")) if os.path.exists(p) else {}


def save_dict(name, d):
    os.makedirs(I18N, exist_ok=True)
    with open(os.path.join(I18N, f"{name}.ja.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
        f.write("\n")


def js_files(course_dir):
    out = []
    for dp, _, fs in os.walk(course_dir):
        for f in fs:
            if f.endswith(".js") and not f.endswith(".ja.js") and f not in JS_SKIP and f != "i18n.ja.js":
                out.append(os.path.normpath(os.path.join(dp, f)))
    return sorted(out)


def node(cmd, dict_path, *files):
    # Windows caps a command line at ~32k characters, so pass the files in chunks.
    for i in range(0, max(len(files), 1), 150):
        r = subprocess.run(["node", os.path.join(SCRIPTS, "i18n-strings.mjs"), cmd, dict_path, *files[i:i + 150]],
                           capture_output=True, text=True, encoding="utf-8")
        if r.returncode:
            sys.exit(r.stderr)
        if r.stdout.strip():
            print(r.stdout.rstrip())


def build(extract):
    pages = []
    for dp, dns, fs in os.walk(ROOT):
        rel = os.path.relpath(dp, ROOT).replace("\\", "/")
        if rel.startswith(("scripts", ".git", "assets")):
            dns[:] = []
            continue
        for f in fs:
            if f.endswith(".html"):
                pages.append(os.path.join(dp, f))

    indexed = []
    sections = {name: {"dict": load_dict(name), "seen": {}} for name in ("site",) + SECTIONS + TRANSLATED}
    js_sets = {c: js_files(os.path.join(ROOT, "courses", c)) for c in TRANSLATED}

    if extract:
        for c in TRANSLATED:
            dict_path = os.path.join(I18N, f"{c}.ja.json")
            os.makedirs(I18N, exist_ok=True)
            if not os.path.exists(dict_path):
                save_dict(c, {})
            node("extract", dict_path, *js_sets[c])
            sections[c]["dict"] = load_dict(c)

    for path in pages:
        rel = os.path.relpath(path, ROOT).replace("\\", "/")
        depth = rel.count("/")
        p = "../" * depth
        parts = rel.split("/")
        course = parts[1] if parts[0] == "courses" and len(parts) > 2 else "site"
        src = SHELL_RE.sub("", read(path))
        if course == "japanese-jlpt":
            ja_dict = ""
        else:
            dict_name = parts[0] if parts[0] in SECTIONS and len(parts) > 1 else course
            sec = sections[dict_name]

            def collect(text, attr=False, sec=sec):
                sec["seen"][key_of(text)] = text
                if extract and text not in sec["dict"]:
                    sec["dict"][text] = None
            src = annotate(src, collect)
            base = "" if course == "site" else f"courses/{course}/"
            ja_dict = p + (base + "i18n.ja.js" if course != "site" else
                           f"{dict_name}/i18n.ja.js" if dict_name in SECTIONS else "assets/js/site.ja.js")
        if course in js_sets:
            src = use_loader(src, os.path.dirname(path), set(js_sets[course]))
        if os.path.basename(rel) not in NO_INDEX and not is_redirect(src):
            indexed.append(rel)
        src = inject(src, p, course, ja_dict, rel)
        write(path, src)

    for name, sec in sections.items():
        d = sec["dict"]
        if extract:
            save_dict(name, d)
        page = {k: d[t] for k, t in sec["seen"].items() if d.get(t) not in (None, "=")}
        target = (os.path.join(ROOT, "assets", "js", "site.ja.js") if name == "site"
                  else os.path.join(ROOT, name, "i18n.ja.js") if name in SECTIONS
                  else os.path.join(ROOT, "courses", name, "i18n.ja.js"))
        if name in SECTIONS and not os.path.isdir(os.path.dirname(target)):
            continue
        write(target, "window.RK_JA=" + json.dumps(page, ensure_ascii=False, separators=(",", ":")) + ";\n")
        missing = sum(1 for t in d if d[t] is None)
        print(f"  {name:18} {len(d)} strings, {missing} untranslated")

    for c in TRANSLATED:
        node("apply", os.path.join(I18N, f"{c}.ja.json"), *js_sets[c])
    print(f"  {len(pages)} pages built, {write_sitemap(indexed)} in sitemap.xml")


if __name__ == "__main__":
    build("--extract" in sys.argv)
