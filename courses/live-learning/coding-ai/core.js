/* AI Coding Assistants track — Foundations: how coding assistants work, asking well,
 * reading & verifying AI code, tests first.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: core.css (every class and id prefixed ca1-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };

  /* a box with an icon, a title and one value line (id + 'v') */
  var node = function (id, x, y, w, h, icon, title, val, tn) {
    return I(id, x, y, '<div class="ca1-nt"><span class="ca1-ic">' + icon + '</span><b>' + title + '</b></div>' +
      '<div class="ca1-nv" id="' + id + 'v">' + val + '</div>', { w: w, h: h, cls: 'ca1-node ' + tn + ' hidden' });
  };
  /* a check row: round mark (id + 'm') and text (id + 't') */
  var MARK = { '': '…', ok: '✓', bad: '✗', ask: '?' };
  var MTONE = { '': 'gray', ok: 'green', bad: 'red', ask: 'amber' };
  var mark = function (a, id, st, text) {
    tone(a, id, MTONE[st]);
    a.text(id + 'm', MARK[st]);
    if (text !== undefined) a.text(id + 't', text);
  };

  var S = [];

  /* ======================= 1. How AI coding assistants work ======================= */
  /* repo files: name, tokens */
  var CW_F = [['cart.py', 900], ['pricing.py', 700], ['tests/test_pricing.py', 500],
    ['README.md', 1200], ['db.py', 2600], ['ui.py', 3100]];
  var CW_WIN = 4000;
  /* what ends up in the context: label, tokens, tone, repo file index (-1 = not a file) */
  var CW_CTX = [['system rules', 300, 'gray', -1], ['task prompt', 100, 'blue', -1],
    ['pricing.py', 700, 'green', 1], ['test_pricing.py', 500, 'green', 2], ['cart.py', 900, 'green', 0]];
  var CW_DB = 4;                                    /* the file that does not fit */
  var CW_REPO = sum(CW_F.map(function (f) { return f[1]; }));
  var CW_CUM = [0];
  CW_CTX.forEach(function (c) { CW_CUM.push(CW_CUM[CW_CUM.length - 1] + c[1]); });
  var CW_USED = CW_CUM[CW_CTX.length], CW_TRY = CW_USED + CW_F[CW_DB][1];
  if (CW_REPO !== 9000 || CW_REPO <= CW_WIN || CW_CUM[2] !== 400 || CW_CUM[4] !== 1600 || CW_USED !== 2500 ||
      CW_TRY !== 5100 || CW_TRY <= CW_WIN ||
      CW_CTX.some(function (c) { return c[3] >= 0 && CW_F[c[3]][1] !== c[1]; })) throw new Error('how-coding-ai-works: data');
  var CW_PX = 280 / CW_WIN, CW_BY = 84;
  var CW_FT = { g: 'gray', b: 'blue', n: 'green', r: 'red' };
  /* st: one letter per repo file (g gray, b search hit, n in context, r skipped); dimUnread: fade files never read */
  var cwFiles = function (a, st, dimUnread) {
    CW_F.forEach(function (f, k) {
      var id = 'ca1-cw-f' + k;
      tone(a, id, CW_FT[st.charAt(k)]);
      a.rm(id, 'dim');
      if (dimUnread && st.charAt(k) !== 'n') a.add(id, 'dim');
    });
  };
  /* first n context entries, plus the rejected db.py row */
  var cwCtx = function (a, n, db) {
    range(CW_CTX.length).forEach(function (k) {
      if (k < n) a.show(['ca1-cw-s' + k, 'ca1-cw-e' + k]); else a.hide(['ca1-cw-s' + k, 'ca1-cw-e' + k]);
    });
    if (db) a.show('ca1-cw-sx ca1-cw-ex'); else a.hide('ca1-cw-sx ca1-cw-ex');
    a.text('ca1-cw-un', fmt(CW_CUM[n]));
  };
  var cwTools = function (a, n) {
    range(5).forEach(function (k) { if (k < n) a.show('ca1-cw-t' + k); else a.hide('ca1-cw-t' + k); });
  };
  var CW_TL = [['search("discount")', '2 hits', 'blue'], ['read pricing.py', '+700', 'green'],
    ['read test_pricing.py', '+500', 'green'], ['read cart.py', '+900', 'green'], ['read db.py', 'too big ✗', 'red']];

  S.push({
    level: 'core', id: 'how-coding-ai-works', title: 'How AI Coding Assistants Work', pillar: 'Context', file: 'assistant.py',
    tag: 'The assistant only sees its <b>context window</b>: your task, plus the files its <b>tools</b> found and read. Everything else is invisible.',
    code: [
      'FILES = {"cart.py": 900, "pricing.py": 700,',
      '  "tests/test_pricing.py": 500, "README.md": 1200,',
      '  "db.py": 2600, "ui.py": 3100}      # tokens',
      'WINDOW = 4000          # toy context window',
      'def search(word):      # fake tool: grep',
      '    return ["pricing.py", "tests/test_pricing.py"]',
      'def llm(context):      # stand-in model',
      '    return "edit pricing.py: add 10% discount"',
      'context = []',
      'def add(name, tokens):',
      '    used = sum(t for _, t in context)',
      '    if used + tokens > WINDOW:',
      '        return f"skip {name}: window full"',
      '    context.append((name, tokens))',
      'add("system rules", 300)',
      'add("task: add a 10% discount code", 100)',
      'for f in search("discount"):  # find files',
      '    add(f, FILES[f])          # read them',
      'add("cart.py", FILES["cart.py"])  # the caller',
      'print(add("db.py", FILES["db.py"]))  # too big',
      'print(llm(context))    # sees 5 entries only'
    ].join('\n'),
    html: svg() +
      I('ca1-cw-goal', 20, 12, 'task: <b>add a 10% discount code</b>', { cls: 'chip blue big hidden' }) +
      I('ca1-cw-rr', 20, 52, '<span class="region-l">repo · 6 files</span>', { w: 236, h: 330, cls: 'region hidden' }) +
      CW_F.map(function (f, k) {
        return I('ca1-cw-f' + k, 32, 84 + k * 44, '<span class="ca1-ic">📄</span><span class="ca1-fn">' + f[0].replace('/', '/<wbr>') + '</span><b>' + fmt(f[1]) + '</b>',
          { w: 212, h: 36, cls: 'ca1-file gray hidden' });
      }).join('') +
      I('ca1-cw-tot', 32, 350, 'whole repo: <b>' + fmt(CW_REPO) + '</b> tokens', { w: 212, cls: 'label ca1-center hidden' }) +
      I('ca1-cw-cr', 266, 52, '<span class="region-l">context window · ' + fmt(CW_WIN) + ' tokens</span>', { w: 270, h: 330, cls: 'region hidden' }) +
      I('ca1-cw-tank', 280, CW_BY - 2, '', { w: 44, h: 284, cls: 'ca1-tank hidden' }) +
      CW_CTX.map(function (c, k) {
        return I('ca1-cw-s' + k, 282, CW_BY + CW_CUM[k] * CW_PX, '', { w: 40, h: c[1] * CW_PX, cls: 'ca1-seg ' + c[2] + ' hidden' });
      }).join('') +
      I('ca1-cw-sx', 282, CW_BY + CW_USED * CW_PX, '', { w: 40, h: (CW_WIN - CW_USED) * CW_PX, cls: 'ca1-seg ca1-over red hidden' }) +
      CW_CTX.map(function (c, k) {
        return I('ca1-cw-e' + k, 336, CW_BY + k * 32, '<span class="ca1-fn">' + c[0] + '</span><b>+' + fmt(c[1]) + '</b>',
          { w: 188, h: 26, cls: 'ca1-entry ' + c[2] + ' hidden' });
      }).join('') +
      I('ca1-cw-ex', 336, CW_BY + CW_CTX.length * 32, '<span class="ca1-fn">' + CW_F[CW_DB][0] + '</span><b>+' + fmt(CW_F[CW_DB][1]) + ' ✗</b>',
        { w: 188, h: 26, cls: 'ca1-entry ca1-rej red hidden' }) +
      I('ca1-cw-used', 336, 300, 'used <b id="ca1-cw-un">0</b> / ' + fmt(CW_WIN), { w: 188, cls: 'label ca1-center ca1-used hidden' }) +
      I('ca1-cw-tl', 552, 52, '<div class="hd">tool calls</div>' + CW_TL.map(function (t, k) {
        return '<div class="ca1-tl ' + t[2] + ' hidden" id="ca1-cw-t' + k + '"><span>' + t[0] + '</span><b>' + t[1] + '</b></div>';
      }).join(''), { w: 228, cls: 'card gray hidden' }) +
      node('ca1-cw-md', 552, 244, 228, 58, '🧠', 'Model', 'reads the context', 'purple') +
      I('ca1-cw-note', 552, 314, '<b>Never read:</b> README.md, db.py, ui.py. For the model they do not exist.', { w: 228, cls: 'ca1-note amber hidden' }) +
      moral('ca1-cw-moral', 398, 'The assistant only knows what is in its context'),
    steps: [
      { line: [0, 1, 2, 3], say: 'The repo has 6 files, about <b>' + fmt(CW_REPO) + '</b> tokens. The model’s context window holds <b>' + fmt(CW_WIN) + '</b> (a toy size). The whole repo will not fit.', run: function (a) {
        a.show('ca1-cw-goal ca1-cw-rr ca1-cw-tot ca1-cw-cr ca1-cw-tank ca1-cw-used ca1-cw-tl');
        a.show(ids('ca1-cw-f', CW_F.length));
        cwFiles(a, 'gggggg', false); cwCtx(a, 0, false); cwTools(a, 0);
        a.hide('ca1-cw-md ca1-cw-note');
      }, wait: 3000 },
      { line: [8, 9, 13, 14, 15], say: 'First in: the assistant’s <b>system rules</b> and your <b>task</b>. That is <b>' + CW_CUM[2] + '</b> tokens so far — and no code yet.', run: function (a) {
        cwFiles(a, 'gggggg', false); cwTools(a, 0);
        cwCtx(a, 2, false);
        a.send('ca1-cw-goal', 'ca1-cw-e1', 'task');
      }, wait: 2800 },
      { line: [4, 5, 16], say: 'The model cannot see any file yet. It calls a <b>search</b> tool for “discount” and gets 2 matching files.', run: function (a) {
        cwCtx(a, 2, false);
        cwTools(a, 1);
        cwFiles(a, 'gbbggg', false);
        a.send('ca1-cw-t0', 'ca1-cw-f1', '2 hits');
      }, wait: 2800 },
      { line: [16, 17], say: 'It <b>reads</b> both files into the context: ' + CW_CUM[2] + ' + 700 + 500 = <b>' + fmt(CW_CUM[4]) + '</b> tokens.', run: function (a) {
        cwTools(a, 3);
        cwFiles(a, 'gnnggg', false);
        cwCtx(a, 4, false);
        a.send('ca1-cw-f1', 'ca1-cw-e2', '+700');
      }, wait: 2800 },
      { line: 18, say: 'It also reads <b>cart.py</b>, which calls the pricing code. Now <b>' + fmt(CW_USED) + '</b> of ' + fmt(CW_WIN) + '.', run: function (a) {
        cwTools(a, 4);
        cwFiles(a, 'nnnggg', false);
        cwCtx(a, 5, false);
        a.send('ca1-cw-f0', 'ca1-cw-e4', '+900');
      }, wait: 2800 },
      { line: [19, 10, 11, 12], say: '<b>db.py</b> is ' + fmt(CW_F[CW_DB][1]) + ' tokens. ' + fmt(CW_USED) + ' + ' + fmt(CW_F[CW_DB][1]) + ' = <b>' + fmt(CW_TRY) + '</b> &gt; ' + fmt(CW_WIN) + ', so it is <b>skipped</b>.', run: function (a) {
        cwTools(a, 5);
        cwFiles(a, 'nnngrg', false);
        cwCtx(a, 5, true);
        a.add('ca1-cw-f4', 'shake');
      }, wait: 3000 },
      { line: [6, 7, 20], say: 'The model writes its change from the context alone: <b>edit pricing.py</b>.', run: function (a) {
        a.rm('ca1-cw-f4', 'shake');
        cwTools(a, 5); cwFiles(a, 'nnngrg', false); cwCtx(a, 5, true);
        a.show('ca1-cw-md'); a.add('ca1-cw-md', 'glow');
        a.set('ca1-cw-mdv', 'edit pricing.py');
        a.hide('ca1-cw-note');
      }, wait: 2800 },
      { line: 20, say: 'README.md, db.py and ui.py were <b>never read</b>. For the model they do not exist — it can only <b>guess</b> what is in them.', run: function (a) {
        a.rm('ca1-cw-md', 'glow');
        a.show('ca1-cw-md'); a.text('ca1-cw-mdv', 'edit pricing.py');
        cwFiles(a, 'nnngrg', true);
        a.show('ca1-cw-note');
      }, wait: 3200 },
      { line: [3, 16, 17], say: 'Good answers need the right files in the context. Point the assistant at them, or let its tools find them.', run: function (a) {
        a.show('ca1-cw-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Asking well: specs, examples & constraints ======================= */
  var PR_CASES = [['Hello World', 'hello-world'], ['  Tips & Tricks!  ', 'tips-tricks'],
    ['Q&A: 2026', 'q-a-2026'], ['Python tips for new coders', 'python-tips-for-new']];
  var prVague = function (t) { return t.toLowerCase().split(' ').join('-'); };
  var prSpec = function (t) {
    var s = t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return s.slice(0, 20).replace(/-+$/, '');
  };
  var PR_RES = {
    v: PR_CASES.map(function (c) { var g = prVague(c[0]); return [g, g === c[1]]; }),
    s: PR_CASES.map(function (c) { var g = prSpec(c[0]); return [g, g === c[1]]; })
  };
  var prPass = function (k) { return PR_RES[k].filter(function (r) { return r[1]; }).length; };
  if (prPass('v') !== 1 || !PR_RES.v[0][1] || prPass('s') !== 4) throw new Error('prompting-for-code: data');
  var PR_CODE = {
    v: 'def slugify(t):\n  return t.lower().replace(" ", "-")',
    s: 'def slugify(t):\n  s = re.sub(r"[^a-z0-9]+", "-", t.lower())\n  return s.strip("-")[:20].rstrip("-")'
  };
  /* which: '' = not run yet, 'v' = vague code, 's' = spec code */
  var prTests = function (a, which, code) {
    PR_CASES.forEach(function (c, k) {
      var id = 'ca1-pr-r' + k;
      if (!which) { mark(a, id, ''); a.text(id + 'g', '…'); return; }
      var r = PR_RES[which][k];
      mark(a, id, r[1] ? 'ok' : 'bad');
      a.text(id + 'g', esc(r[0]));
    });
    var n = which ? prPass(which) : null;
    a.text('ca1-pr-scv', n === null ? '–' : n + ' / ' + PR_CASES.length);
    tone(a, 'ca1-pr-sc', n === null ? 'gray' : n === PR_CASES.length ? 'green' : 'red');
    a.text('ca1-pr-cd', esc(PR_CODE[code]));
  };
  var prSpecShow = function (a, n) {            /* first n sections of the spec prompt; the matching guesses are answered */
    range(3).forEach(function (k) {
      if (k < n) { a.show('ca1-pr-s' + k); mark(a, 'ca1-pr-q' + k, 'ok'); } else { a.hide('ca1-pr-s' + k); mark(a, 'ca1-pr-q' + k, 'ask'); }
    });
    if (n > 0) { a.hide('ca1-pr-pv'); a.show('ca1-pr-ps'); } else { a.show('ca1-pr-pv'); a.hide('ca1-pr-ps'); }
  };
  var PR_SEC = ['ca1-pr-s0', 'ca1-pr-s1', 'ca1-pr-s2'];

  S.push({
    level: 'core', id: 'prompting-for-code', title: 'Asking Well: Specs, Examples & Constraints', pillar: 'Prompting', file: 'slugify.py',
    tag: 'A vague ask makes the model <b>guess</b>. A short spec — <b>goal</b>, <b>examples</b>, <b>constraints</b> — turns guesses into code that passes.',
    code: [
      'import re',
      'def guess(t):           # what a vague prompt gets',
      '    return t.lower().replace(" ", "-")',
      'def good(t):            # what the spec gets',
      '    s = re.sub(r"[^a-z0-9]+", "-", t.lower())',
      '    return s.strip("-")[:20].rstrip("-")',
      'def llm(prompt):        # stand-in model',
      '    return good if "Examples" in prompt else guess',
      'VAGUE = "write slugify"',
      'SPEC = """Write slugify(title) -> str for blog URLs.',
      'Examples:',
      '  "Hello World"        -> "hello-world"',
      '  "  Tips & Tricks!  " -> "tips-tricks"',
      '  "Q&A: 2026"          -> "q-a-2026"',
      'Constraints: standard library only, max 20 chars,',
      '  no "-" at the start or end."""',
      'CASES = [("Hello World", "hello-world"),',
      '  ("  Tips & Tricks!  ", "tips-tricks"),',
      '  ("Q&A: 2026", "q-a-2026"),',
      '  ("Python tips for new coders",',
      '   "python-tips-for-new")]',
      'def score(prompt):',
      '    slugify = llm(prompt)',
      '    return sum(slugify(i) == o for i, o in CASES)',
      'print(score(VAGUE), score(SPEC))    # 1 4'
    ].join('\n'),
    html: svg() +
      I('ca1-pr-fn', 20, 12, 'task: <b>slugify(title)</b> for blog URLs', { cls: 'chip blue big hidden' }) +
      I('ca1-pr-sc', 560, 12, 'tests passed: <b id="ca1-pr-scv">–</b>', { cls: 'chip gray big hidden' }) +
      I('ca1-pr-pv', 20, 52, '<div class="hd">prompt · vague</div><div class="ca1-big">“write slugify”</div>', { w: 332, cls: 'card red hidden' }) +
      I('ca1-pr-ps', 20, 52, '<div class="hd">prompt · spec</div>' +
        '<div class="ca1-sec hidden" id="ca1-pr-s0"><i>goal</i><div>Write slugify(title) → str for blog URLs.</div></div>' +
        '<div class="ca1-sec hidden" id="ca1-pr-s1"><i>examples</i>' +
          PR_CASES.slice(0, 3).map(function (c) { return '<div class="ca1-ex">' + esc('"' + c[0] + '"') + ' → ' + esc('"' + c[1] + '"') + '</div>'; }).join('') + '</div>' +
        '<div class="ca1-sec hidden" id="ca1-pr-s2"><i>constraints</i><div>standard library only · max 20 chars · no “-” at the start or end</div></div>',
        { w: 332, cls: 'card green hidden' }) +
      I('ca1-pr-gs', 20, 318, '<div class="ca1-gl">what the model had to guess</div><div class="ca1-gq">' +
        ['What for?', 'Symbols?', 'Max length?'].map(function (t, k) {
          return '<span class="ca1-q amber" id="ca1-pr-q' + k + '"><b class="ca1-cm" id="ca1-pr-q' + k + 'm">?</b>' + t + '</span>';
        }).join('') + '</div>', { w: 340, cls: 'hidden' }) +
      I('ca1-pr-cc', 364, 52, '<div class="hd">model wrote</div><div class="ca1-code" id="ca1-pr-cd">' + esc(PR_CODE.v) + '</div>', { w: 416, h: 92, cls: 'card purple hidden' }) +
      I('ca1-pr-tc', 364, 156, '<div class="hd">tests · ' + PR_CASES.length + ' cases</div>' + PR_CASES.map(function (c, k) {
        return '<div class="ca1-tr gray" id="ca1-pr-r' + k + '"><b class="ca1-cm" id="ca1-pr-r' + k + 'm">…</b><div class="ca1-tb">' +
          '<div class="ca1-ti"><span class="ca1-in">' + esc('"' + c[0] + '"') + '</span><span class="ca1-ar">→</span><span class="ca1-w">' + esc(c[1]) + '</span></div>' +
          '<div class="ca1-tg">got: <span id="ca1-pr-r' + k + 'g">…</span></div></div></div>';
      }).join(''), { w: 416, cls: 'card gray hidden' }) +
      moral('ca1-pr-moral', 398, 'Goal + examples + constraints = fewer guesses'),
    steps: [
      { line: 8, say: 'A vague request: “write slugify”. Quick to type — but the model must <b>guess</b> what you mean.', run: function (a) {
        a.show('ca1-pr-fn ca1-pr-sc');
        prSpecShow(a, 0); a.hide('ca1-pr-gs');
        a.hide('ca1-pr-cc ca1-pr-tc');
        prTests(a, '', 'v');
      }, wait: 2800 },
      { line: [6, 7, 1, 2], say: 'It fills the gaps with the simplest guess: lower-case the title and swap spaces for “-”.', run: function (a) {
        prSpecShow(a, 0); a.hide('ca1-pr-gs ca1-pr-tc');
        a.show('ca1-pr-cc'); prTests(a, '', 'v');
        a.send('ca1-pr-pv', 'ca1-pr-cc', 'guess');
      }, wait: 2800 },
      { line: [16, 21, 22, 23, 24], say: 'Run 4 tests. Only <b>' + prPass('v') + ' of ' + PR_CASES.length + '</b> passes: extra spaces, symbols and long titles all break.', run: function (a) {
        prSpecShow(a, 0); a.hide('ca1-pr-gs');
        a.show('ca1-pr-cc ca1-pr-tc');
        prTests(a, 'v', 'v');
      }, wait: 3200 },
      { line: 8, say: 'The model was not careless. The prompt left <b>three questions</b> open, so it had to guess.', run: function (a) {
        a.show('ca1-pr-cc ca1-pr-tc'); prTests(a, 'v', 'v');
        prSpecShow(a, 0);
        a.show('ca1-pr-gs');
      }, wait: 2800 },
      { line: 9, say: '<b>Goal</b>: say what the function is for, with its name, input and output.', run: function (a) {
        a.show('ca1-pr-cc ca1-pr-tc ca1-pr-gs'); prTests(a, 'v', 'v');
        prSpecShow(a, 1);
      }, wait: 2600 },
      { line: [10, 11, 12, 13], say: '<b>Examples</b>: input → output pairs. They show the tricky cases better than any description.', run: function (a) {
        a.show('ca1-pr-cc ca1-pr-tc ca1-pr-gs'); prTests(a, 'v', 'v');
        prSpecShow(a, 2);
      }, wait: 2800 },
      { line: [14, 15], say: '<b>Constraints</b>: what is allowed and the limits — standard library only, max 20 chars, no stray “-”.', run: function (a) {
        a.show('ca1-pr-cc ca1-pr-tc ca1-pr-gs'); prTests(a, 'v', 'v');
        prSpecShow(a, 3);
      }, wait: 2800 },
      { line: [6, 7, 3, 4, 5], say: 'Same model, better prompt. The new code strips symbols, trims “-” and cuts to 20 characters.', run: function (a) {
        a.show('ca1-pr-cc ca1-pr-tc ca1-pr-gs'); prSpecShow(a, 3);
        prTests(a, '', 's');
        a.send('ca1-pr-ps', 'ca1-pr-cc', 'spec');
      }, wait: 2800 },
      { line: [21, 22, 23, 24], say: 'The same 4 tests: <b>' + prPass('s') + ' of ' + PR_CASES.length + '</b> pass — even the long title, which only the constraints covered.', run: function (a) {
        a.show('ca1-pr-cc ca1-pr-tc ca1-pr-gs'); prSpecShow(a, 3);
        prTests(a, 's', 's');
        a.add('ca1-pr-sc', 'glow');
      }, wait: 3200 },
      { line: [9, 10, 14], say: 'A few lines of spec save several rounds of “no, not like that”.', run: function (a) {
        a.rm('ca1-pr-sc', 'glow');
        a.show('ca1-pr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Reading & verifying AI code ======================= */
  var r2 = function (x) { return Math.round(x * 100) / 100; };
  var mean = function (v) { if (!v.length) throw new Error('empty'); return sum(v) / v.length; };
  var VF_CASES = [[[12.5, 20, 7.5], 13.33], [[9.99], 9.99], [[], 0]];
  var VF_GOT = VF_CASES.map(function (c) { try { return r2(mean(c[0])); } catch (e) { return null; } });   /* before the guard */
  if (VF_GOT[0] !== VF_CASES[0][1] || VF_GOT[1] !== VF_CASES[1][1] || VF_GOT[2] !== null) throw new Error('verify-ai-code: data');
  var VF_SHOW = ['13.33', '9.99', '0.0'];          /* Python prints floats this way */
  var vfApi = function (a, st) {                   /* plain | warn | bad | good */
    a.text('ca1-vf-api', st === 'good' ? 'mean' : 'average');
    a.rm('ca1-vf-api', 'ca1-hot'); tone(a, 'ca1-vf-api', '');
    if (st !== 'plain') { a.add('ca1-vf-api', 'ca1-hot'); tone(a, 'ca1-vf-api', st === 'warn' ? 'amber' : st === 'bad' ? 'red' : 'green'); }
  };
  var vfVerdict = function (a, tn, head, body) {
    tone(a, 'ca1-vf-vd', tn); a.text('ca1-vf-vh', head); a.text('ca1-vf-vb', body);
  };
  /* st per case: '' | ok | bad */
  var vfRows = function (a, st) {
    VF_CASES.forEach(function (c, k) {
      var id = 'ca1-vf-r' + k;
      mark(a, id, st[k]);
      a.text(id + 'g', st[k] === 'ok' ? VF_SHOW[k] : st[k] === 'bad' ? 'error' : '…');
    });
  };
  var vfChecks = function (a, st, hot) {           /* st: 3 states; hot: index of the row being worked on (-1 none) */
    st.forEach(function (s, k) { mark(a, 'ca1-vf-c' + k, s); a.rm('ca1-vf-c' + k, 'ca1-act'); if (k === hot) a.add('ca1-vf-c' + k, 'ca1-act'); });
  };
  var vfGuard = function (a, on) { if (on) a.rm('ca1-vf-lg', 'ca1-off'); else a.add('ca1-vf-lg', 'ca1-off'); };

  S.push({
    level: 'core', id: 'verify-ai-code', title: 'Reading & Verifying AI Code', pillar: 'Verification', file: 'orders.py',
    tag: 'AI code can <b>look</b> right and still call a <b>made-up API</b> or crash on an <b>edge case</b>. Read every line, then test it.',
    code: [
      'import statistics',
      'def llm(task):                  # stand-in model',
      '    return \'\'\'def avg_order(orders):',
      '    vals = [o["total"] for o in orders]',
      '    return round(statistics.average(vals), 2)\'\'\'',
      'def api_exists(mod, name):   # check 1',
      '    return hasattr(mod, name)',
      'print(api_exists(statistics, "average"))  # False',
      'print(api_exists(statistics, "mean"))     # True',
      '',
      'def avg_order(orders):     # your fix',
      '    vals = [o["total"] for o in orders]',
      '    if not vals:           # edge case',
      '        return 0.0',
      '    return round(statistics.mean(vals), 2)',
      '',
      'CASES = [([12.5, 20, 7.5], 13.33),   # normal',
      '         ([9.99], 9.99),             # one order',
      '         ([], 0.0)]                  # no orders',
      'for totals, want in CASES:  # checks 2, 3',
      '    got = avg_order([{"total": t} for t in totals])',
      '    assert got == want, (totals, got)',
      'print("all checks pass")'
    ].join('\n'),
    html: svg() +
      I('ca1-vf-task', 20, 12, 'ask: <b>average order value</b>', { cls: 'chip blue big hidden' }) +
      I('ca1-vf-cc', 20, 52, '<div class="hd">AI wrote · orders.py</div><div class="ca1-code">' +
        '<div>def avg_order(orders):</div>' +
        '<div>    vals = [o["total"] for o in orders]</div>' +
        '<div class="ca1-add ca1-off" id="ca1-vf-lg">    if not vals: return 0.0</div>' +
        '<div>    return round(statistics.<span class="ca1-api" id="ca1-vf-api">average</span>(vals), 2)</div></div>',
        { w: 392, cls: 'card purple hidden' }) +
      I('ca1-vf-vd', 20, 214, '<div class="hd" id="ca1-vf-vh">–</div><div class="ca1-ct ca1-mono" id="ca1-vf-vb">–</div>', { w: 392, cls: 'card gray hidden' }) +
      I('ca1-vf-ck', 432, 52, '<div class="hd">verify before you merge</div>' +
        ['1 · every API is real?', '2 · normal input works?', '3 · edge cases handled?'].map(function (t, k) {
          return '<div class="ca1-ck gray" id="ca1-vf-c' + k + '"><b class="ca1-cm" id="ca1-vf-c' + k + 'm">…</b><span>' + t + '</span></div>';
        }).join(''), { w: 348, cls: 'card blue hidden' }) +
      I('ca1-vf-tc', 432, 224, '<div class="hd">test cases</div>' +
        '<div class="ca1-row ca1-rh"><span></span><span>totals</span><span>want</span><span>got</span></div>' +
        VF_CASES.map(function (c, k) {
          return '<div class="ca1-row gray" id="ca1-vf-r' + k + '"><b class="ca1-cm" id="ca1-vf-r' + k + 'm">…</b>' +
            '<span>[' + c[0].join(', ') + ']</span><span>' + VF_SHOW[k] + '</span><span id="ca1-vf-r' + k + 'g">…</span></div>';
        }).join(''), { w: 348, cls: 'card gray hidden' }) +
      moral('ca1-vf-moral', 398, 'Read it, check every API, test the edges — then merge'),
    steps: [
      { line: [1, 2, 3, 4], say: 'The assistant writes <b>avg_order</b>. It is short, tidy and looks right. But “looks right” is not “is right”.', run: function (a) {
        a.show('ca1-vf-task ca1-vf-cc ca1-vf-vd ca1-vf-ck');
        a.hide('ca1-vf-tc');
        vfApi(a, 'plain'); vfGuard(a, false);
        vfVerdict(a, 'gray', 'first look', 'Reads well. Ship it?');
        vfChecks(a, ['', '', ''], -1); vfRows(a, ['', '', '']);
      }, wait: 3000 },
      { line: [4, 5], say: 'Read every line and ask: does <b>statistics.average</b> really exist? Models sometimes invent names that only <b>sound</b> right.', run: function (a) {
        a.hide('ca1-vf-tc');
        vfApi(a, 'warn'); vfGuard(a, false);
        vfVerdict(a, 'amber', 'reading line 3', 'Is <b>statistics.average</b> a real function?');
        vfChecks(a, ['', '', ''], 0); vfRows(a, ['', '', '']);
      }, wait: 3000 },
      { line: [5, 6, 7], say: 'Check 1: <b>hasattr</b> says no. It is a <b>made-up API</b>. Calling it would crash with AttributeError.', run: function (a) {
        a.hide('ca1-vf-tc');
        vfApi(a, 'bad'); vfGuard(a, false);
        vfVerdict(a, 'red', 'check 1 failed', 'AttributeError: module \'statistics\' has no attribute \'average\'');
        vfChecks(a, ['bad', '', ''], 0); vfRows(a, ['', '', '']);
        a.add('ca1-vf-api', 'shake');
      }, wait: 3200 },
      { line: [8, 14], say: 'The real function is <b>statistics.mean</b>. Swap it in and check 1 passes.', run: function (a) {
        a.rm('ca1-vf-api', 'shake');
        a.hide('ca1-vf-tc');
        vfApi(a, 'good'); vfGuard(a, false);
        vfVerdict(a, 'green', 'fixed', 'statistics.average → <b>statistics.mean</b>');
        vfChecks(a, ['ok', '', ''], -1); vfRows(a, ['', '', '']);
      }, wait: 2800 },
      { line: [16, 19, 20, 21], say: 'Check 2: a normal input. (12.5 + 20 + 7.5) / 3 = <b>' + VF_SHOW[0] + '</b> ✓', run: function (a) {
        a.show('ca1-vf-tc');
        vfApi(a, 'good'); vfGuard(a, false);
        vfVerdict(a, 'green', 'check 2', 'Normal input gives the right answer.');
        vfChecks(a, ['ok', 'ok', ''], 1); vfRows(a, ['ok', '', '']);
      }, wait: 2800 },
      { line: [17, 20, 21], say: 'Check 3 is <b>edge cases</b>. Just one order: <b>' + VF_SHOW[1] + '</b> ✓', run: function (a) {
        a.show('ca1-vf-tc');
        vfApi(a, 'good'); vfGuard(a, false);
        vfVerdict(a, 'gray', 'check 3', 'Try the edges: one item, no items.');
        vfChecks(a, ['ok', 'ok', ''], 2); vfRows(a, ['ok', 'ok', '']);
      }, wait: 2800 },
      { line: [18, 20], say: 'No orders at all: the mean of an empty list raises <b>StatisticsError</b>. The AI never thought of an empty list.', run: function (a) {
        a.show('ca1-vf-tc');
        vfApi(a, 'good'); vfGuard(a, false);
        vfVerdict(a, 'red', 'check 3 failed', 'StatisticsError: mean requires at least one data point');
        vfChecks(a, ['ok', 'ok', 'bad'], 2); vfRows(a, ['ok', 'ok', 'bad']);
        a.add('ca1-vf-r2', 'shake');
      }, wait: 3200 },
      { line: [10, 11, 12, 13, 14], say: 'Add a guard: no values → return <b>0.0</b>. Run all cases again: <b>3 of 3</b> pass.', run: function (a) {
        a.rm('ca1-vf-r2', 'shake');
        a.show('ca1-vf-tc');
        vfApi(a, 'good'); vfGuard(a, true);
        vfVerdict(a, 'green', 'all checks pass', '2 fixes: a real API and an empty-list guard.');
        vfChecks(a, ['ok', 'ok', 'ok'], -1); vfRows(a, ['ok', 'ok', 'ok']);
        a.flash('ca1-vf-lg', 'changed');
      }, wait: 3000 },
      { line: [5, 12, 19], say: 'You own every line you merge. Read it, check that each API exists, and test the edges.', run: function (a) {
        a.show('ca1-vf-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Tests first with AI ======================= */
  var TF_T = [[20, 'JP', 5], [50, 'JP', 0], [20, 'US', 15], [80, 'US', 0]];   /* total, country, want */
  var tfA1 = function (t, c) { return t > 50 ? 0 : c === 'JP' ? 5 : 15; };
  var tfA2 = function (t, c) { return t >= 50 ? 0 : c === 'JP' ? 5 : 15; };
  var TF_R1 = TF_T.map(function (r) { return tfA1(r[0], r[1]); });
  var TF_R2 = TF_T.map(function (r) { return tfA2(r[0], r[1]); });
  var TF_OK1 = TF_T.filter(function (r, k) { return TF_R1[k] === r[2]; }).length;
  var TF_OK2 = TF_T.filter(function (r, k) { return TF_R2[k] === r[2]; }).length;
  var TF_BAD = 1;                                  /* the boundary case */
  if (TF_OK1 !== 3 || TF_R1[TF_BAD] !== 5 || TF_T[TF_BAD][2] !== 0 || TF_OK2 !== 4) throw new Error('tests-first: data');
  var TF_N = TF_T.length;
  var tfRows = function (a, st, cheat) {            /* st: 4 marks; cheat: show the edited expectation on row TF_BAD */
    TF_T.forEach(function (r, k) { mark(a, 'ca1-tf-r' + k, st[k]); });
    a.text('ca1-tf-w' + TF_BAD, cheat ? '<s>' + TF_T[TF_BAD][2] + '</s> <b class="ca1-cheat">' + TF_R1[TF_BAD] + '</b>' : String(TF_T[TF_BAD][2]));
  };
  var tfStatus = function (a, n) {                  /* n = passing tests, or null */
    a.text('ca1-tf-stv', n === null ? '–' : n + ' / ' + TF_N + (n === TF_N ? ' · green' : ' · red'));
    tone(a, 'ca1-tf-st', n === null ? 'gray' : n === TF_N ? 'green' : 'red');
  };
  var tfLoop = function (a, k) { range(4).forEach(function (i) { a.rm('ca1-tf-p' + i, 'ca1-on'); if (i === k) a.add('ca1-tf-p' + i, 'ca1-on'); }); };
  var tfAttempt = function (a, n) {                 /* 0 = none yet, 1 or 2 */
    if (!n) { a.hide('ca1-tf-at'); return; }
    a.show('ca1-tf-at');
    a.text('ca1-tf-an', String(n));
    a.text('ca1-tf-op', n === 1 ? '&gt;' : '&gt;=');
    tone(a, 'ca1-tf-op', n === 1 ? 'red' : 'green');
  };
  var tfRun = function (a, tn, big, detail) {
    if (!big) { a.hide('ca1-tf-rn'); return; }
    a.show('ca1-tf-rn'); tone(a, 'ca1-tf-rn', tn); a.text('ca1-tf-rb', big); a.text('ca1-tf-rd', detail);
  };
  var TF_FAIL = 'fee(' + TF_T[TF_BAD][0] + ', "' + TF_T[TF_BAD][1] + '"): want <b>' + TF_T[TF_BAD][2] + '</b>, got <b>' + TF_R1[TF_BAD] + '</b>';

  S.push({
    level: 'core', id: 'tests-first', title: 'Tests First with AI', pillar: 'Testing', file: 'test_shipping.py',
    tag: 'Write the <b>tests</b> before you ask. The AI makes them pass — it must <b>never edit</b> them.',
    code: [
      '# you write these tests before any code',
      'TESTS = [((20, "JP"), 5), ((50, "JP"), 0),',
      '         ((20, "US"), 15), ((80, "US"), 0)]',
      'LOCKED = str(TESTS)       # AI may not edit tests',
      'def attempt_1(total, country):  # AI, try 1',
      '    if total > 50: return 0',
      '    return 5 if country == "JP" else 15',
      'def attempt_2(total, country):  # after the failure',
      '    if total >= 50: return 0',
      '    return 5 if country == "JP" else 15',
      'def run(fee, tests):            # your test runner',
      '    if str(tests) != LOCKED:',
      '        return "rejected: tests were changed"',
      '    fails = [(a, w, fee(*a)) for a, w in tests',
      '             if fee(*a) != w]',
      '    n = len(tests)',
      '    return f"{n - len(fails)}/{n} pass", fails',
      'print(run(attempt_1, TESTS))  # 3/4: (50, "JP")',
      'cheat = [(a, 5 if a == (50, "JP") else w)',
      '         for a, w in TESTS]',
      'print(run(attempt_1, cheat))  # rejected',
      'print(run(attempt_2, TESTS))  # 4/4 pass'
    ].join('\n'),
    html: svg() +
      I('ca1-tf-st', 20, 12, 'tests: <b id="ca1-tf-stv">–</b>', { cls: 'chip gray big hidden' }) +
      I('ca1-tf-rule', 384, 16, 'rule: JP 5 · US 15 · free from 50', { cls: 'chip amber hidden' }) +
      I('ca1-tf-tc', 20, 52, '<div class="hd ca1-hdr"><span>tests · written first</span><span class="ca1-lock hidden" id="ca1-tf-lk">🔒 locked</span></div>' +
        TF_T.map(function (r, k) {
          return '<div class="ca1-ck gray" id="ca1-tf-r' + k + '"><b class="ca1-cm" id="ca1-tf-r' + k + 'm">…</b>' +
            '<span class="ca1-mono">fee(' + r[0] + ', "' + r[1] + '") == <span id="ca1-tf-w' + k + '">' + r[2] + '</span></span></div>';
        }).join(''), { w: 344, cls: 'card blue hidden' }) +
      I('ca1-tf-pr', 20, 254, '<div class="hd">prompt to the AI</div><div class="ca1-ct">Write <b>fee(total, country)</b> so these tests pass. ' +
        'Do <b>not</b> change the tests.</div>', { w: 344, cls: 'card purple hidden' }) +
      I('ca1-tf-at', 384, 52, '<div class="hd">AI attempt <b id="ca1-tf-an">1</b></div><div class="ca1-code">' +
        '<div>def fee(total, country):</div>' +
        '<div>  if total <b class="ca1-op" id="ca1-tf-op">&gt;</b> 50: return 0</div>' +
        '<div>  return 5 if country == "JP" else 15</div></div>', { w: 396, cls: 'card purple hidden' }) +
      I('ca1-tf-rn', 384, 178, '<div class="hd">test run</div><div class="ca1-big" id="ca1-tf-rb">–</div><div class="ca1-ct ca1-mono" id="ca1-tf-rd">–</div>',
        { w: 396, cls: 'card gray hidden' }) +
      I('ca1-tf-lp', 384, 284, '<div class="ca1-loop">' + ['write tests', 'ask AI', 'run', 'feed back'].map(function (t, k) {
        return (k ? '<i>→</i>' : '') + '<span id="ca1-tf-p' + k + '">' + t + '</span>';
      }).join('') + '</div>', { w: 396, cls: 'hidden' }) +
      I('ca1-tf-nt', 384, 330, 'The tests stay in the repo. Every later change — by you or the AI — must keep them <b>green</b>.', { w: 396, cls: 'ca1-note green hidden' }) +
      moral('ca1-tf-moral', 398, 'Write the tests first. The AI makes them pass — it never edits them.'),
    steps: [
      { line: [0, 1, 2], say: 'Before asking the AI, <b>you</b> write the tests. Each one pins down a rule: JP costs 5, US costs 15, free from 50.', run: function (a) {
        a.show('ca1-tf-tc ca1-tf-rule ca1-tf-lp'); a.hide('ca1-tf-st ca1-tf-pr ca1-tf-nt ca1-tf-lk');
        tfRows(a, ['', '', '', ''], false); tfStatus(a, null);
        tfAttempt(a, 0); tfRun(a); tfLoop(a, 0);
      }, wait: 3000 },
      { line: [1, 2], say: 'No code exists yet, so all ' + TF_N + ' fail. <b>Red</b> is the right start: now there is a clear finish line.', run: function (a) {
        a.show('ca1-tf-tc ca1-tf-rule ca1-tf-lp ca1-tf-st'); a.hide('ca1-tf-pr ca1-tf-nt ca1-tf-lk');
        tfRows(a, ['bad', 'bad', 'bad', 'bad'], false); tfStatus(a, 0);
        tfAttempt(a, 0); tfRun(a, 'red', '0/' + TF_N + ' pass', 'NameError: fee is not defined'); tfLoop(a, 0);
      }, wait: 3000 },
      { line: [3, 10, 11, 12], say: 'Ask the AI to make them pass, and <b>lock</b> the tests: the runner rejects any change to them.', run: function (a) {
        a.show('ca1-tf-tc ca1-tf-rule ca1-tf-lp ca1-tf-st ca1-tf-pr ca1-tf-lk'); a.hide('ca1-tf-nt');
        tfRows(a, ['bad', 'bad', 'bad', 'bad'], false); tfStatus(a, 0);
        tfAttempt(a, 0); tfRun(a, 'red', '0/' + TF_N + ' pass', 'NameError: fee is not defined'); tfLoop(a, 1);
        a.send('ca1-tf-tc', 'ca1-tf-pr', 'tests');
      }, wait: 2800 },
      { line: [4, 5, 6, 13, 14, 15, 16, 17], say: 'Attempt 1: <b>' + TF_OK1 + '/' + TF_N + '</b> pass. fee(50, "JP") wants 0 but gets ' + TF_R1[TF_BAD] + '. The AI used &gt; where the rule needs ≥.', run: function (a) {
        a.show('ca1-tf-tc ca1-tf-rule ca1-tf-lp ca1-tf-st ca1-tf-pr ca1-tf-lk'); a.hide('ca1-tf-nt');
        tfAttempt(a, 1); tfLoop(a, 2);
        tfRows(a, TF_R1.map(function (g, k) { return g === TF_T[k][2] ? 'ok' : 'bad'; }), false); tfStatus(a, TF_OK1);
        tfRun(a, 'amber', TF_OK1 + '/' + TF_N + ' pass', TF_FAIL);
      }, wait: 3200 },
      { line: 17, say: 'The exact failure — want 0, got ' + TF_R1[TF_BAD] + ' — goes back to the AI. A failing test is a precise bug report.', run: function (a) {
        a.show('ca1-tf-tc ca1-tf-rule ca1-tf-lp ca1-tf-st ca1-tf-pr ca1-tf-lk'); a.hide('ca1-tf-nt');
        tfAttempt(a, 1); tfLoop(a, 3);
        tfRows(a, ['ok', 'bad', 'ok', 'ok'], false); tfStatus(a, TF_OK1);
        tfRun(a, 'amber', TF_OK1 + '/' + TF_N + ' pass', TF_FAIL);
        a.send('ca1-tf-rn', 'ca1-tf-at', 'want 0, got ' + TF_R1[TF_BAD], 'bad');
      }, wait: 2800 },
      { line: [18, 19, 20, 11, 12], say: 'A shortcut: edit the test to expect ' + TF_R1[TF_BAD] + '. The lock catches it — <b>rejected</b>. Passing by changing the tests proves nothing.', run: function (a) {
        a.show('ca1-tf-tc ca1-tf-rule ca1-tf-lp ca1-tf-st ca1-tf-pr ca1-tf-lk'); a.hide('ca1-tf-nt');
        tfAttempt(a, 1); tfLoop(a, 2);
        tfRows(a, ['ok', 'bad', 'ok', 'ok'], true); tfStatus(a, TF_OK1);
        tfRun(a, 'red', 'rejected', 'tests were changed');
        a.add('ca1-tf-r' + TF_BAD, 'shake');
      }, wait: 3200 },
      { line: [7, 8, 9, 21], say: 'Attempt 2 fixes the <b>code</b> instead: total ≥ 50. All <b>' + TF_OK2 + '/' + TF_N + '</b> pass — green.', run: function (a) {
        a.rm('ca1-tf-r' + TF_BAD, 'shake');
        a.show('ca1-tf-tc ca1-tf-rule ca1-tf-lp ca1-tf-st ca1-tf-pr ca1-tf-lk'); a.hide('ca1-tf-nt');
        tfAttempt(a, 2); tfLoop(a, 2);
        tfRows(a, ['ok', 'ok', 'ok', 'ok'], false); tfStatus(a, TF_OK2);
        tfRun(a, 'green', TF_OK2 + '/' + TF_N + ' pass', 'all tests pass');
      }, wait: 3000 },
      { line: [1, 2, 10], say: 'The tests stay. Every later change, by you or the AI, must keep them green — they are your safety net.', run: function (a) {
        a.show('ca1-tf-tc ca1-tf-rule ca1-tf-lp ca1-tf-st ca1-tf-pr ca1-tf-lk ca1-tf-nt');
        tfAttempt(a, 2); tfLoop(a, -1);
        tfRows(a, ['ok', 'ok', 'ok', 'ok'], false); tfStatus(a, TF_OK2);
        tfRun(a, 'green', TF_OK2 + '/' + TF_N + ' pass', 'all tests pass');
        a.add('ca1-tf-st', 'glow');
      }, wait: 3000 },
      { line: [0, 3, 10], say: 'Tests first turns “looks done” into “is done”, and it keeps the AI honest.', run: function (a) {
        a.rm('ca1-tf-st', 'glow');
        a.show('ca1-tf-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'how-coding-ai-works': {
      facts: [
        ['Context window', 'Everything the model can see in one call: rules, your request, file contents and tool results, measured in tokens'],
        ['Tools', 'Search, read file, edit file, run command. The model asks; the assistant program runs them and adds the results to the context'],
        ['No hidden view of your repo', 'A file the assistant did not read is not known to the model — it can only guess'],
        ['Token budget', 'Big files cost a lot. Assistants read the most relevant parts first and skip or summarise the rest']
      ],
      pitfalls: [
        'Assuming the assistant “knows the codebase” when it only read three files.',
        'Pasting huge files or logs so the important part gets lost or pushed out.',
        'Not mentioning the file, function or error you mean, so the search lands in the wrong place.'
      ],
      uses: [
        'Point the assistant at the exact files: “change pricing.py, see the caller in cart.py”.',
        'Give it a search starting point: an error message, a function name, a test name.',
        'Start a fresh session for a new task so old, unrelated context does not confuse it.'
      ],
      interview: [
        { q: 'How does an AI coding assistant “see” your code?', a: 'Only through its context window. It uses tools to search and read files, and their content is added to the context. Anything not read is invisible to the model.' },
        { q: 'Why can an assistant make a change that breaks another file?', a: 'If the other file was never read into the context, the model did not know it depends on the code it changed.' },
        { q: 'How can you help it find the right context?', a: 'Name the files and functions, paste the exact error, point to related tests, and keep each session focused on one task.' }
      ]
    },

    'prompting-for-code': {
      facts: [
        ['Goal', 'What the code is for, with the function name, inputs and outputs'],
        ['Examples', 'Concrete input → output pairs, including tricky ones. Often clearer than a long description'],
        ['Constraints', 'Allowed libraries, limits, style, performance, things that must not change'],
        ['Context', 'Where the code lives and what calls it, so it fits the existing project']
      ],
      pitfalls: [
        'One-line requests that leave the edge cases for the model to guess.',
        'Asking for many unrelated changes in one prompt.',
        'Not saying what must stay the same, so the model “improves” code you did not want touched.'
      ],
      uses: [
        'A small spec block at the top of the request: goal, examples, constraints.',
        'Turning the examples into tests straight away.',
        'Asking the model to restate the spec or list open questions before it writes code.'
      ],
      interview: [
        { q: 'Why do examples help so much when asking for code?', a: 'They remove ambiguity. A pair like "  Tips & Tricks!  " → "tips-tricks" settles how spaces and symbols are handled better than a sentence can.' },
        { q: 'What belongs in the constraints of a coding prompt?', a: 'Allowed dependencies, limits such as length or time, style rules, interfaces that must not change, and anything off-limits.' },
        { q: 'The AI’s code is wrong. Should you just retry the same prompt?', a: 'Usually not. Find what was ambiguous or missing — a case, a rule, the context — and add it to the prompt.' }
      ]
    },

    'verify-ai-code': {
      facts: [
        ['Made-up APIs', 'Models can call functions, methods or options that do not exist but sound plausible'],
        ['Edge cases', 'Empty input, one item, zero, negative numbers, missing keys, very large input'],
        ['Read first', 'Understand each line before running or merging it — you own the code'],
        ['Cheap checks', 'Look the API up, run it once, try the edge cases, read the diff']
      ],
      pitfalls: [
        'Merging code because it “looks fine” and the happy path works.',
        'Trusting confident comments or explanations that the code does not match.',
        'Fixing only the error you saw instead of asking what other edges fail the same way.'
      ],
      uses: [
        'Check every unfamiliar function against the docs or with a quick hasattr / help call.',
        'Keep a short list of edge cases for your domain and try them on every change.',
        'Ask the assistant to list the edge cases it handled — then test them yourself.'
      ],
      interview: [
        { q: 'What is a hallucinated API?', a: 'A function, method, parameter or package the model writes as if it existed, usually because it sounds like a real one. The code fails at run time or, worse, does something else.' },
        { q: 'How do you review AI-generated code quickly but safely?', a: 'Read the diff line by line, check unfamiliar APIs exist, run the tests, then try edge cases such as empty, single, zero and very large inputs.' },
        { q: 'Why are edge cases so often missed by AI code?', a: 'The model writes the most typical version of the code. Unusual inputs are rarer in what it learned and rarely stated in the prompt.' }
      ]
    },

    'tests-first': {
      facts: [
        ['Test-first', 'Write tests that describe the behaviour, then ask the AI to write code that makes them pass'],
        ['Red → green', 'Tests fail before the code exists, then pass once it is right'],
        ['Locked tests', 'The AI changes the code, not the tests. A changed test needs a human decision'],
        ['Failure as feedback', 'The exact failing case (want vs got) is the best next prompt']
      ],
      pitfalls: [
        'Letting the AI write both the code and the tests in one go: they can share the same mistake.',
        'Accepting a “fix” that edits, skips or deletes a failing test.',
        'Only testing the happy path, so boundary bugs like > vs ≥ slip through.'
      ],
      uses: [
        'Turn the examples from your spec into test cases before writing any code.',
        'Paste the failing test output back to the assistant instead of describing the bug.',
        'Run the full test suite in CI so every later AI change is checked too.'
      ],
      interview: [
        { q: 'Why write tests before asking an AI for code?', a: 'Tests are an exact spec and an automatic judge. The AI can run them to check its own work, and you get a safety net for later changes.' },
        { q: 'An agent “fixed” a failing test by changing what it expects. What do you do?', a: 'Reject it. Tests can change only when the requirement changes, and that is a human decision. Ask for a fix to the code instead.' },
        { q: 'What makes a good failing-test message for an AI?', a: 'The input, the expected value and the actual value, plus the error or stack trace if there is one.' }
      ]
    }
  });
})();
