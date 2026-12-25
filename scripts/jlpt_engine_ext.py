"""Add Japanese-learning features to a JLPT Original course engine (courses/jlpt-original-nX/app.js).

    python scripts/jlpt_engine_ext.py jlpt-original-n5 [jlpt-original-n4 ...]

Run it after scripts/new_course.py. It is safe to run twice (it checks for its own marker).

What it adds to the course data format (documented in scripts/jlpt-original-brief.md):
  - furigana in any text: 漢字{かんじ} shows as ruby; a "ふりがな" button turns readings on and off
  - content block  {"type":"ex", "ja":"…", "en":"…", "note":"…"}        example sentence with a play button
  - content block  {"type":"listen", "title":"…", "lines":[{"who":"…","ja":"…"}], "en":"…"}
                   a dialogue played by the browser's Japanese voice, transcript behind "Show script"
  - question field "passage": a reading text shown above the question (blank lines split paragraphs)
  - question field "audio":   a string or a list of {"who","ja"} lines, played with a button; the text is
                   not shown, so put the script in the explanation
Audio is generated in the browser (Web Speech API, ja-JP), so no audio files are stored (CONTRIBUTING.md A1).
"""
import os

import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MARK = "/* jlpt-ext */"

HELPERS = r'''
/* jlpt-ext */
const KANJI_RUN="[\\u3400-\\u9fff\\uf900-\\ufaff々〆ヶ0-9０-９]+";
const ruby=s=>s.replace(new RegExp("("+KANJI_RUN+")\\{([^{}]+?)\\}","g"),"<ruby>$1<rt>$2</rt></ruby>");
const plainJa=s=>String(s==null?"":s).replace(/\{[^{}]*\}/g,"").replace(/\*\*/g,"");
const SAY=[];
const sayBtn=(lines,label)=>{SAY.push(lines);return `<button type="button" class="say" data-say="${SAY.length-1}" aria-label="Play audio">▶ ${esc(label||"Play")}</button>`;};
function jaVoices(){const v=(window.speechSynthesis&&speechSynthesis.getVoices())||[];return v.filter(x=>/^ja/i.test(x.lang));}
function speak(lines){
  if(!window.speechSynthesis){toast("This browser cannot play Japanese audio");return;}
  speechSynthesis.cancel();
  const list=Array.isArray(lines)?lines:[{ja:lines}];const vs=jaVoices();const who=[];
  if(!vs.length)toast("No Japanese voice found: install one in your system settings");
  list.forEach(l=>{const t=plainJa(typeof l==="string"?l:l.ja);if(!t.trim())return;const u=new SpeechSynthesisUtterance(t);u.lang="ja-JP";u.rate=0.9;
    const w=(l&&l.who)||"";let k=who.indexOf(w);if(k<0){who.push(w);k=who.length-1;}
    if(vs.length)u.voice=vs[k%vs.length];u.pitch=vs.length>1?1:(k%2?0.8:1.15);speechSynthesis.speak(u);});
}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-say]");if(!b)return;e.preventDefault();e.stopPropagation();const l=SAY[+b.dataset.say];if(l)speak(l);},true);
if(window.speechSynthesis)speechSynthesis.onvoiceschanged=()=>{};
function furiToggle(){const k="jlpt-nofuri";if(localStorage.getItem(k)==="1")document.body.classList.add("nofuri");
  const b=document.createElement("button");b.type="button";b.className="furi-toggle";b.textContent="ふりがな";b.title="Show or hide furigana readings";
  b.setAttribute("aria-pressed",String(!document.body.classList.contains("nofuri")));
  b.addEventListener("click",()=>{const off=document.body.classList.toggle("nofuri");localStorage.setItem(k,off?"1":"0");b.setAttribute("aria-pressed",String(!off));});
  document.body.appendChild(b);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",furiToggle);else furiToggle();
const paras=s=>String(s).split(/\n\s*\n/).map(p=>`<p>${md(p).replace(/\n/g,"<br>")}</p>`).join("");
const qhtml=q=>`${q.passage?`<div class="passage" lang="ja">${paras(q.passage)}</div>`:""}${q.audio?`<div class="qaudio">${sayBtn(q.audio,"Play audio")}<span class="muted small">Listen, then answer.</span></div>`:""}${md(stem(q))}`;
'''

BLOCKS = r'''    case "ex":return `<div class="ex"><div class="ja" lang="ja">${md(b.ja)} ${sayBtn([{ja:b.ja}],"")}</div>${b.en?`<div class="en muted">${md(b.en)}</div>`:""}${b.note?`<div class="note small">${md(b.note)}</div>`:""}</div>`;
    case "listen":return `<div class="listen"><div class="row between"><span class="eyebrow">Listening</span>${sayBtn(b.lines||[],"Play")}</div>${b.title?`<div class="t">${md(b.title)}</div>`:""}<details><summary>Show script</summary><div class="script" lang="ja">${(b.lines||[]).map(l=>`<div>${l.who?`<b>${esc(l.who)}：</b>`:""}${md(l.ja)}</div>`).join("")}</div>${b.en?`<div class="muted small" style="margin-top:8px">${md(b.en)}</div>`:""}</details></div>`;
'''

CSS = """
/* jlpt-ext: furigana, example sentences, listening (scripts/jlpt_engine_ext.py) */
ruby rt{font-size:.58em;color:var(--muted);font-weight:400}
body.nofuri ruby rt{visibility:hidden}
.furi-toggle{position:fixed;left:14px;bottom:14px;z-index:60;border:1px solid var(--line);background:var(--surface);color:var(--fg);border-radius:999px;padding:6px 12px;font-size:.85rem;box-shadow:var(--shadow)}
.furi-toggle[aria-pressed="false"]{opacity:.6;text-decoration:line-through}
.say{border:1px solid var(--line);background:var(--surface-2);color:var(--fg);border-radius:999px;padding:2px 10px;font-size:.8rem;line-height:1.6;vertical-align:middle}
.say:hover{border-color:var(--accent)}
.ex{border-left:3px solid var(--accent);padding:8px 12px;margin:10px 0;background:var(--surface-2);border-radius:0 8px 8px 0}
.ex .ja{font-size:1.15rem;line-height:2}
.ex .en{font-size:.92rem}
.ex .note{margin-top:4px}
.listen{border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin:12px 0}
.listen .t{margin:6px 0;font-weight:600}
.listen .script{line-height:2;font-size:1.05rem;margin-top:8px;display:flex;flex-direction:column;gap:2px}
.passage{font-weight:400;border:1px solid var(--line);background:var(--surface-2);border-radius:8px;padding:12px 16px;margin-bottom:12px;line-height:2;font-size:1.05rem;display:flex;flex-direction:column;gap:8px}
.qaudio{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.qtext ruby,.opt ruby{line-height:2.2}
"""


def patch(slug):
    app = os.path.join(ROOT, "courses", slug, "app.js")
    s = open(app, encoding="utf-8").read()
    if MARK in s:
        print(f"{slug}: already extended")
    else:
        # furigana inside md(), applied after escaping
        if s.count("md(stem(q))") != 3:
            sys.exit(f"{slug}: expected 3 question renders, found {s.count('md(stem(q))')}")
        s = s.replace("md(stem(q))", "qhtml(q)")
        if "const md=s=>esc(s)." not in s:
            sys.exit(f"{slug}: md() not found")
        s = s.replace("const md=s=>esc(s).", "const md=s=>ruby(esc(s)).", 1)
        end = s.index("\n", s.index("const md=s=>"))
        s = s[:end + 1] + HELPERS + s[end + 1:]
        if 'case "scenario":' not in s:
            sys.exit(f"{slug}: block() not found")
        s = s.replace('    case "scenario":', BLOCKS + '    case "scenario":', 1)
        open(app, "w", encoding="utf-8", newline="\n").write(s)
        print(f"{slug}: engine extended")
    css = os.path.join(ROOT, "assets", "css", "courses", slug + ".css")
    c = open(css, encoding="utf-8").read()
    c = c.split("\n/* jlpt-ext:")[0]
    open(css, "w", encoding="utf-8", newline="\n").write(c + CSS)


MARK2 = "/* jlpt-ext2 */"
POLISH = [
    # grammar cheat sheet (the engine's "services" view) with grammar labels
    ("<dt>What</dt>", "<dt>Meaning</dt>"),
    ("<dt>Business use</dt>", "<dt>Example</dt>"),
    ("<dt>Pricing</dt>", "<dt>Form</dt>"),
    ("<dt>Choose when</dt>", "<dt>Compared with</dt>"),
    ("<dt>Exam angle</dt>", "<dt>How it is tested</dt>"),
    # furigana in key terms, glossary, flashcards and callout titles
    ("<b>${esc(t.term)}</b>", "<b>${md(t.term)}</b>"),
    ("<b>${esc(g.term)}</b>", "<b>${md(g.term)}</b>"),
    ("${esc(c.front)}", "${ruby(esc(c.front))}"),
    ('<div class="t">${esc(b.title)}</div>', '<div class="t">${ruby(esc(b.title))}</div>'),
]


def polish(slug):
    """Second pass (2026-12-24): grammar labels, furigana in terms/cards/titles, page title."""
    app = os.path.join(ROOT, "courses", slug, "app.js")
    s = open(app, encoding="utf-8").read()
    if MARK2 not in s:
        for old, new in POLISH:
            if old not in s:
                sys.exit(f"{slug}: {old!r} not found")
            s = s.replace(old, new)
        s = s.replace(MARK, MARK + " " + MARK2, 1)
        open(app, "w", encoding="utf-8", newline="\n").write(s)
    page = os.path.join(ROOT, "courses", slug, "index.html")
    h = open(page, encoding="utf-8").read()
    lv = slug.rsplit("-", 1)[1].upper()
    h2 = h.replace(f"<title>{lv} JLPT Original {lv}</title>", f"<title>JLPT Original {lv}</title>")
    if h2 != h:
        open(page, "w", encoding="utf-8", newline="\n").write(h2)
    print(f"{slug}: polished")


if __name__ == "__main__":
    for a in sys.argv[1:] or sys.exit(__doc__):
        patch(a)
        polish(a)
