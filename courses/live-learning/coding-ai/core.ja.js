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
  var CW_CTX = [['システムルール', 300, 'gray', -1], ['タスクのプロンプト', 100, 'blue', -1],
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
  var CW_TL = [['search("discount")', '2 件', 'blue'], ['read pricing.py', '+700', 'green'],
    ['read test_pricing.py', '+500', 'green'], ['read cart.py', '+900', 'green'], ['read db.py', '大きすぎ ✗', 'red']];

  S.push({
    level: 'core', id: 'how-coding-ai-works', title: 'AI コーディングアシスタントの仕組み', pillar: '文脈', file: 'assistant.py',
    tag: 'アシスタントに見えるのは<b>コンテキストウィンドウ</b>の中身だけです。あなたのタスクと、<b>ツール</b>で見つけて読み込んだファイルです。それ以外は見えません。',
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
      I('ca1-cw-goal', 20, 12, 'タスク：<b>10% 割引コードを追加</b>', { cls: 'chip blue big hidden' }) +
      I('ca1-cw-rr', 20, 52, '<span class="region-l">リポジトリ · 6 ファイル</span>', { w: 236, h: 330, cls: 'region hidden' }) +
      CW_F.map(function (f, k) {
        return I('ca1-cw-f' + k, 32, 84 + k * 44, '<span class="ca1-ic">📄</span><span class="ca1-fn">' + f[0].replace('/', '/<wbr>') + '</span><b>' + fmt(f[1]) + '</b>',
          { w: 212, h: 36, cls: 'ca1-file gray hidden' });
      }).join('') +
      I('ca1-cw-tot', 32, 350, 'リポジトリ全体：<b>' + fmt(CW_REPO) + '</b> トークン', { w: 212, cls: 'label ca1-center hidden' }) +
      I('ca1-cw-cr', 266, 52, '<span class="region-l">コンテキストウィンドウ · ' + fmt(CW_WIN) + ' トークン</span>', { w: 270, h: 330, cls: 'region hidden' }) +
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
      I('ca1-cw-used', 336, 300, '使用 <b id="ca1-cw-un">0</b> / ' + fmt(CW_WIN), { w: 188, cls: 'label ca1-center ca1-used hidden' }) +
      I('ca1-cw-tl', 552, 52, '<div class="hd">ツール呼び出し</div>' + CW_TL.map(function (t, k) {
        return '<div class="ca1-tl ' + t[2] + ' hidden" id="ca1-cw-t' + k + '"><span>' + t[0] + '</span><b>' + t[1] + '</b></div>';
      }).join(''), { w: 228, cls: 'card gray hidden' }) +
      node('ca1-cw-md', 552, 244, 228, 58, '🧠', 'モデル', 'コンテキストを読む', 'purple') +
      I('ca1-cw-note', 552, 314, '<b>一度も読まれていない：</b>README.md、db.py、ui.py。モデルにとっては存在しないのと同じです。', { w: 228, cls: 'ca1-note amber hidden' }) +
      moral('ca1-cw-moral', 398, 'アシスタントが知っているのはコンテキストの中身だけ'),
    steps: [
      { line: [0, 1, 2, 3], say: 'リポジトリには 6 個のファイルがあり、合計約 <b>' + fmt(CW_REPO) + '</b> トークンです。モデルのコンテキストウィンドウに入るのは <b>' + fmt(CW_WIN) + '</b>（説明用の小さなサイズ）です。リポジトリ全体は入りきりません。', run: function (a) {
        a.show('ca1-cw-goal ca1-cw-rr ca1-cw-tot ca1-cw-cr ca1-cw-tank ca1-cw-used ca1-cw-tl');
        a.show(ids('ca1-cw-f', CW_F.length));
        cwFiles(a, 'gggggg', false); cwCtx(a, 0, false); cwTools(a, 0);
        a.hide('ca1-cw-md ca1-cw-note');
      }, wait: 3000 },
      { line: [8, 9, 13, 14, 15], say: '最初に入るのは、アシスタントの<b>システムルール</b>とあなたの<b>タスク</b>です。ここまでで <b>' + CW_CUM[2] + '</b> トークン。まだコードは 1 行も入っていません。', run: function (a) {
        cwFiles(a, 'gggggg', false); cwTools(a, 0);
        cwCtx(a, 2, false);
        a.send('ca1-cw-goal', 'ca1-cw-e1', 'タスク');
      }, wait: 2800 },
      { line: [4, 5, 16], say: 'モデルにはまだどのファイルも見えません。<b>検索</b>ツールで「discount」を探し、一致する 2 つのファイルを得ます。', run: function (a) {
        cwCtx(a, 2, false);
        cwTools(a, 1);
        cwFiles(a, 'gbbggg', false);
        a.send('ca1-cw-t0', 'ca1-cw-f1', '2 件');
      }, wait: 2800 },
      { line: [16, 17], say: '両方のファイルをコンテキストに<b>読み込みます</b>： ' + CW_CUM[2] + ' + 700 + 500 = <b>' + fmt(CW_CUM[4]) + '</b> トークンです。', run: function (a) {
        cwTools(a, 3);
        cwFiles(a, 'gnnggg', false);
        cwCtx(a, 4, false);
        a.send('ca1-cw-f1', 'ca1-cw-e2', '+700');
      }, wait: 2800 },
      { line: 18, say: '価格計算のコードを呼び出している <b>cart.py</b> も読み込みます。これで <b>' + fmt(CW_USED) + '</b> / ' + fmt(CW_WIN) + '.', run: function (a) {
        cwTools(a, 4);
        cwFiles(a, 'nnnggg', false);
        cwCtx(a, 5, false);
        a.send('ca1-cw-f0', 'ca1-cw-e4', '+900');
      }, wait: 2800 },
      { line: [19, 10, 11, 12], say: '<b>db.py</b> は ' + fmt(CW_F[CW_DB][1]) + ' トークンです。 ' + fmt(CW_USED) + ' + ' + fmt(CW_F[CW_DB][1]) + ' = <b>' + fmt(CW_TRY) + '</b> &gt; ' + fmt(CW_WIN) + '、入りきらないので<b>スキップ</b>されます。', run: function (a) {
        cwTools(a, 5);
        cwFiles(a, 'nnngrg', false);
        cwCtx(a, 5, true);
        a.add('ca1-cw-f4', 'shake');
      }, wait: 3000 },
      { line: [6, 7, 20], say: 'モデルはコンテキストだけを頼りに変更を書きます：<b>edit pricing.py</b>。', run: function (a) {
        a.rm('ca1-cw-f4', 'shake');
        cwTools(a, 5); cwFiles(a, 'nnngrg', false); cwCtx(a, 5, true);
        a.show('ca1-cw-md'); a.add('ca1-cw-md', 'glow');
        a.set('ca1-cw-mdv', 'edit pricing.py');
        a.hide('ca1-cw-note');
      }, wait: 2800 },
      { line: 20, say: 'README.md、db.py、ui.py は<b>一度も読まれていません</b>。モデルにとっては存在しないのと同じで、中身は<b>推測</b>するしかありません。', run: function (a) {
        a.rm('ca1-cw-md', 'glow');
        a.show('ca1-cw-md'); a.text('ca1-cw-mdv', 'edit pricing.py');
        cwFiles(a, 'nnngrg', true);
        a.show('ca1-cw-note');
      }, wait: 3200 },
      { line: [3, 16, 17], say: '良い回答には、正しいファイルがコンテキストに入っていることが必要です。アシスタントにファイルを指定するか、ツールで見つけさせましょう。', run: function (a) {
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
    level: 'core', id: 'prompting-for-code', title: '上手な頼み方：仕様・例・制約', pillar: 'プロンプト', file: 'slugify.py',
    tag: '曖昧な依頼では、モデルは<b>推測</b>するしかありません。<b>目的</b>・<b>例</b>・<b>制約</b>からなる短い仕様があれば、推測がテストに通るコードに変わります。',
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
      I('ca1-pr-fn', 20, 12, 'タスク：ブログ URL 用の <b>slugify(title)</b>', { cls: 'chip blue big hidden' }) +
      I('ca1-pr-sc', 560, 12, 'テスト合格：<b id="ca1-pr-scv">–</b>', { cls: 'chip gray big hidden' }) +
      I('ca1-pr-pv', 20, 52, '<div class="hd">プロンプト · 曖昧</div><div class="ca1-big">“write slugify”</div>', { w: 332, cls: 'card red hidden' }) +
      I('ca1-pr-ps', 20, 52, '<div class="hd">プロンプト · 仕様</div>' +
        '<div class="ca1-sec hidden" id="ca1-pr-s0"><i>目的</i><div>ブログ URL 用の slugify(title) → str を書く。</div></div>' +
        '<div class="ca1-sec hidden" id="ca1-pr-s1"><i>例</i>' +
          PR_CASES.slice(0, 3).map(function (c) { return '<div class="ca1-ex">' + esc('"' + c[0] + '"') + ' → ' + esc('"' + c[1] + '"') + '</div>'; }).join('') + '</div>' +
        '<div class="ca1-sec hidden" id="ca1-pr-s2"><i>制約</i><div>標準ライブラリのみ · 最大 20 文字 · 先頭と末尾に「-」を付けない</div></div>',
        { w: 332, cls: 'card green hidden' }) +
      I('ca1-pr-gs', 20, 318, '<div class="ca1-gl">モデルが推測するしかなかったこと</div><div class="ca1-gq">' +
        ['用途は？', '記号は？', '最大長は？'].map(function (t, k) {
          return '<span class="ca1-q amber" id="ca1-pr-q' + k + '"><b class="ca1-cm" id="ca1-pr-q' + k + 'm">?</b>' + t + '</span>';
        }).join('') + '</div>', { w: 340, cls: 'hidden' }) +
      I('ca1-pr-cc', 364, 52, '<div class="hd">モデルが書いたコード</div><div class="ca1-code" id="ca1-pr-cd">' + esc(PR_CODE.v) + '</div>', { w: 416, h: 92, cls: 'card purple hidden' }) +
      I('ca1-pr-tc', 364, 156, '<div class="hd">テスト · ' + PR_CASES.length + ' 件</div>' + PR_CASES.map(function (c, k) {
        return '<div class="ca1-tr gray" id="ca1-pr-r' + k + '"><b class="ca1-cm" id="ca1-pr-r' + k + 'm">…</b><div class="ca1-tb">' +
          '<div class="ca1-ti"><span class="ca1-in">' + esc('"' + c[0] + '"') + '</span><span class="ca1-ar">→</span><span class="ca1-w">' + esc(c[1]) + '</span></div>' +
          '<div class="ca1-tg">結果：<span id="ca1-pr-r' + k + 'g">…</span></div></div></div>';
      }).join(''), { w: 416, cls: 'card gray hidden' }) +
      moral('ca1-pr-moral', 398, '目的 + 例 + 制約 = 推測が減る'),
    steps: [
      { line: 8, say: '曖昧な依頼：「write slugify」。すぐに打てますが、モデルはあなたの意図を<b>推測</b>するしかありません。', run: function (a) {
        a.show('ca1-pr-fn ca1-pr-sc');
        prSpecShow(a, 0); a.hide('ca1-pr-gs');
        a.hide('ca1-pr-cc ca1-pr-tc');
        prTests(a, '', 'v');
      }, wait: 2800 },
      { line: [6, 7, 1, 2], say: 'モデルは足りない部分を最も単純な推測で埋めます。タイトルを小文字にして、空白を「-」に置き換えるだけです。', run: function (a) {
        prSpecShow(a, 0); a.hide('ca1-pr-gs ca1-pr-tc');
        a.show('ca1-pr-cc'); prTests(a, '', 'v');
        a.send('ca1-pr-pv', 'ca1-pr-cc', '推測');
      }, wait: 2800 },
      { line: [16, 21, 22, 23, 24], say: '4 つのテストを実行します。合格は <b>' + prPass('v') + ' / ' + PR_CASES.length + '</b> だけです。余分な空白、記号、長いタイトルはすべて失敗します。', run: function (a) {
        prSpecShow(a, 0); a.hide('ca1-pr-gs');
        a.show('ca1-pr-cc ca1-pr-tc');
        prTests(a, 'v', 'v');
      }, wait: 3200 },
      { line: 8, say: 'モデルが不注意だったわけではありません。プロンプトが<b>3 つの疑問</b>を残したので、推測するしかなかったのです。', run: function (a) {
        a.show('ca1-pr-cc ca1-pr-tc'); prTests(a, 'v', 'v');
        prSpecShow(a, 0);
        a.show('ca1-pr-gs');
      }, wait: 2800 },
      { line: 9, say: '<b>目的</b>：関数名、入力、出力とともに、その関数が何のためのものかを伝えます。', run: function (a) {
        a.show('ca1-pr-cc ca1-pr-tc ca1-pr-gs'); prTests(a, 'v', 'v');
        prSpecShow(a, 1);
      }, wait: 2600 },
      { line: [10, 11, 12, 13], say: '<b>例</b>：入力 → 出力のペアです。難しいケースを、どんな説明よりもはっきり示せます。', run: function (a) {
        a.show('ca1-pr-cc ca1-pr-tc ca1-pr-gs'); prTests(a, 'v', 'v');
        prSpecShow(a, 2);
      }, wait: 2800 },
      { line: [14, 15], say: '<b>制約</b>：使ってよいものと上限です。標準ライブラリのみ、最大 20 文字、余計な「-」なし。', run: function (a) {
        a.show('ca1-pr-cc ca1-pr-tc ca1-pr-gs'); prTests(a, 'v', 'v');
        prSpecShow(a, 3);
      }, wait: 2800 },
      { line: [6, 7, 3, 4, 5], say: '同じモデルでも、プロンプトが良くなりました。新しいコードは記号を取り除き、「-」を削り、20 文字で切ります。', run: function (a) {
        a.show('ca1-pr-cc ca1-pr-tc ca1-pr-gs'); prSpecShow(a, 3);
        prTests(a, '', 's');
        a.send('ca1-pr-ps', 'ca1-pr-cc', '仕様');
      }, wait: 2800 },
      { line: [21, 22, 23, 24], say: '同じ 4 つのテストで <b>' + prPass('s') + ' / ' + PR_CASES.length + '</b> 合格。制約でしかカバーしていなかった長いタイトルも通ります。', run: function (a) {
        a.show('ca1-pr-cc ca1-pr-tc ca1-pr-gs'); prSpecShow(a, 3);
        prTests(a, 's', 's');
        a.add('ca1-pr-sc', 'glow');
      }, wait: 3200 },
      { line: [9, 10, 14], say: '数行の仕様で、「いや、そうじゃない」のやり取りを何往復も減らせます。', run: function (a) {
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
      a.text(id + 'g', st[k] === 'ok' ? VF_SHOW[k] : st[k] === 'bad' ? 'エラー' : '…');
    });
  };
  var vfChecks = function (a, st, hot) {           /* st: 3 states; hot: index of the row being worked on (-1 none) */
    st.forEach(function (s, k) { mark(a, 'ca1-vf-c' + k, s); a.rm('ca1-vf-c' + k, 'ca1-act'); if (k === hot) a.add('ca1-vf-c' + k, 'ca1-act'); });
  };
  var vfGuard = function (a, on) { if (on) a.rm('ca1-vf-lg', 'ca1-off'); else a.add('ca1-vf-lg', 'ca1-off'); };

  S.push({
    level: 'core', id: 'verify-ai-code', title: 'AI が書いたコードを読んで検証する', pillar: '検証', file: 'orders.py',
    tag: 'AI のコードは正しく<b>見えて</b>も、<b>存在しない API</b> を呼んだり、<b>エッジケース</b>でクラッシュしたりします。すべての行を読み、それからテストしましょう。',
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
      I('ca1-vf-task', 20, 12, '依頼：<b>平均注文額</b>', { cls: 'chip blue big hidden' }) +
      I('ca1-vf-cc', 20, 52, '<div class="hd">AI が書いたコード · orders.py</div><div class="ca1-code">' +
        '<div>def avg_order(orders):</div>' +
        '<div>    vals = [o["total"] for o in orders]</div>' +
        '<div class="ca1-add ca1-off" id="ca1-vf-lg">    if not vals: return 0.0</div>' +
        '<div>    return round(statistics.<span class="ca1-api" id="ca1-vf-api">average</span>(vals), 2)</div></div>',
        { w: 392, cls: 'card purple hidden' }) +
      I('ca1-vf-vd', 20, 214, '<div class="hd" id="ca1-vf-vh">–</div><div class="ca1-ct ca1-mono" id="ca1-vf-vb">–</div>', { w: 392, cls: 'card gray hidden' }) +
      I('ca1-vf-ck', 432, 52, '<div class="hd">マージ前に検証</div>' +
        ['1 · すべての API は実在する？', '2 · 通常の入力で動く？', '3 · エッジケースに対応している？'].map(function (t, k) {
          return '<div class="ca1-ck gray" id="ca1-vf-c' + k + '"><b class="ca1-cm" id="ca1-vf-c' + k + 'm">…</b><span>' + t + '</span></div>';
        }).join(''), { w: 348, cls: 'card blue hidden' }) +
      I('ca1-vf-tc', 432, 224, '<div class="hd">テストケース</div>' +
        '<div class="ca1-row ca1-rh"><span></span><span>totals</span><span>want</span><span>got</span></div>' +
        VF_CASES.map(function (c, k) {
          return '<div class="ca1-row gray" id="ca1-vf-r' + k + '"><b class="ca1-cm" id="ca1-vf-r' + k + 'm">…</b>' +
            '<span>[' + c[0].join(', ') + ']</span><span>' + VF_SHOW[k] + '</span><span id="ca1-vf-r' + k + 'g">…</span></div>';
        }).join(''), { w: 348, cls: 'card gray hidden' }) +
      moral('ca1-vf-moral', 398, '読む、API を確認する、エッジをテストする。それからマージ'),
    steps: [
      { line: [1, 2, 3, 4], say: 'アシスタントが <b>avg_order</b> を書きます。短く整っていて、正しく見えます。しかし「正しく見える」は「正しい」ではありません。', run: function (a) {
        a.show('ca1-vf-task ca1-vf-cc ca1-vf-vd ca1-vf-ck');
        a.hide('ca1-vf-tc');
        vfApi(a, 'plain'); vfGuard(a, false);
        vfVerdict(a, 'gray', '第一印象', '読みやすい。このまま出す？');
        vfChecks(a, ['', '', ''], -1); vfRows(a, ['', '', '']);
      }, wait: 3000 },
      { line: [4, 5], say: 'すべての行を読んで確かめます。<b>statistics.average</b> は本当に存在するでしょうか？ モデルは、もっともらしく<b>聞こえる</b>だけの名前を作り出すことがあります。', run: function (a) {
        a.hide('ca1-vf-tc');
        vfApi(a, 'warn'); vfGuard(a, false);
        vfVerdict(a, 'amber', '3 行目を確認中', '<b>statistics.average</b> は実在する関数？');
        vfChecks(a, ['', '', ''], 0); vfRows(a, ['', '', '']);
      }, wait: 3000 },
      { line: [5, 6, 7], say: 'チェック 1：<b>hasattr</b> の結果は「なし」。<b>存在しない API</b> です。呼び出すと AttributeError でクラッシュします。', run: function (a) {
        a.hide('ca1-vf-tc');
        vfApi(a, 'bad'); vfGuard(a, false);
        vfVerdict(a, 'red', 'チェック 1 失敗', 'AttributeError: module \'statistics\' has no attribute \'average\'');
        vfChecks(a, ['bad', '', ''], 0); vfRows(a, ['', '', '']);
        a.add('ca1-vf-api', 'shake');
      }, wait: 3200 },
      { line: [8, 14], say: '本物の関数は <b>statistics.mean</b> です。置き換えると、チェック 1 は合格します。', run: function (a) {
        a.rm('ca1-vf-api', 'shake');
        a.hide('ca1-vf-tc');
        vfApi(a, 'good'); vfGuard(a, false);
        vfVerdict(a, 'green', '修正済み', 'statistics.average → <b>statistics.mean</b>');
        vfChecks(a, ['ok', '', ''], -1); vfRows(a, ['', '', '']);
      }, wait: 2800 },
      { line: [16, 19, 20, 21], say: 'チェック 2：通常の入力。(12.5 + 20 + 7.5) / 3 = <b>' + VF_SHOW[0] + '</b> ✓', run: function (a) {
        a.show('ca1-vf-tc');
        vfApi(a, 'good'); vfGuard(a, false);
        vfVerdict(a, 'green', 'チェック 2', '通常の入力では正しい答えが出ます。');
        vfChecks(a, ['ok', 'ok', ''], 1); vfRows(a, ['ok', '', '']);
      }, wait: 2800 },
      { line: [17, 20, 21], say: 'チェック 3 は<b>エッジケース</b>です。注文が 1 件だけ：<b>' + VF_SHOW[1] + '</b> ✓', run: function (a) {
        a.show('ca1-vf-tc');
        vfApi(a, 'good'); vfGuard(a, false);
        vfVerdict(a, 'gray', 'チェック 3', '端のケースを試す：1 件、0 件。');
        vfChecks(a, ['ok', 'ok', ''], 2); vfRows(a, ['ok', 'ok', '']);
      }, wait: 2800 },
      { line: [18, 20], say: '注文が 1 件もない場合：空のリストの平均は <b>StatisticsError</b> になります。AI は空のリストを考えていませんでした。', run: function (a) {
        a.show('ca1-vf-tc');
        vfApi(a, 'good'); vfGuard(a, false);
        vfVerdict(a, 'red', 'チェック 3 失敗', 'StatisticsError: mean requires at least one data point');
        vfChecks(a, ['ok', 'ok', 'bad'], 2); vfRows(a, ['ok', 'ok', 'bad']);
        a.add('ca1-vf-r2', 'shake');
      }, wait: 3200 },
      { line: [10, 11, 12, 13, 14], say: 'ガードを追加します：値がなければ <b>0.0</b> を返す。全ケースを再実行すると、<b>3 件中 3 件</b>合格です。', run: function (a) {
        a.rm('ca1-vf-r2', 'shake');
        a.show('ca1-vf-tc');
        vfApi(a, 'good'); vfGuard(a, true);
        vfVerdict(a, 'green', 'all checks pass', '修正は 2 つ：実在する API と、空リストのガード。');
        vfChecks(a, ['ok', 'ok', 'ok'], -1); vfRows(a, ['ok', 'ok', 'ok']);
        a.flash('ca1-vf-lg', 'changed');
      }, wait: 3000 },
      { line: [5, 12, 19], say: 'マージしたコードの責任は、すべてあなたにあります。読んで、各 API が存在するか確かめ、エッジケースをテストしましょう。', run: function (a) {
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
    a.text('ca1-tf-stv', n === null ? '–' : n + ' / ' + TF_N + (n === TF_N ? ' · グリーン' : ' · レッド'));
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
    level: 'core', id: 'tests-first', title: 'AI とテストファースト', pillar: 'テスト', file: 'test_shipping.py',
    tag: '依頼する前に<b>テスト</b>を書きます。AI はそれを通すコードを書き、テストを<b>決して編集してはいけません</b>。',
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
      I('ca1-tf-st', 20, 12, 'テスト：<b id="ca1-tf-stv">–</b>', { cls: 'chip gray big hidden' }) +
      I('ca1-tf-rule', 384, 16, 'ルール：JP 5 · US 15 · 50 以上は無料', { cls: 'chip amber hidden' }) +
      I('ca1-tf-tc', 20, 52, '<div class="hd ca1-hdr"><span>テスト · 先に書く</span><span class="ca1-lock hidden" id="ca1-tf-lk">🔒 ロック済み</span></div>' +
        TF_T.map(function (r, k) {
          return '<div class="ca1-ck gray" id="ca1-tf-r' + k + '"><b class="ca1-cm" id="ca1-tf-r' + k + 'm">…</b>' +
            '<span class="ca1-mono">fee(' + r[0] + ', "' + r[1] + '") == <span id="ca1-tf-w' + k + '">' + r[2] + '</span></span></div>';
        }).join(''), { w: 344, cls: 'card blue hidden' }) +
      I('ca1-tf-pr', 20, 254, '<div class="hd">AI へのプロンプト</div><div class="ca1-ct">これらのテストが通るように <b>fee(total, country)</b> を書いてください。 ' +
        'テストは変更<b>しないで</b>ください。</div>', { w: 344, cls: 'card purple hidden' }) +
      I('ca1-tf-at', 384, 52, '<div class="hd">AI の試行 <b id="ca1-tf-an">1</b></div><div class="ca1-code">' +
        '<div>def fee(total, country):</div>' +
        '<div>  if total <b class="ca1-op" id="ca1-tf-op">&gt;</b> 50: return 0</div>' +
        '<div>  return 5 if country == "JP" else 15</div></div>', { w: 396, cls: 'card purple hidden' }) +
      I('ca1-tf-rn', 384, 178, '<div class="hd">テスト実行</div><div class="ca1-big" id="ca1-tf-rb">–</div><div class="ca1-ct ca1-mono" id="ca1-tf-rd">–</div>',
        { w: 396, cls: 'card gray hidden' }) +
      I('ca1-tf-lp', 384, 284, '<div class="ca1-loop">' + ['テストを書く', 'AI に依頼', '実行', 'フィードバック'].map(function (t, k) {
        return (k ? '<i>→</i>' : '') + '<span id="ca1-tf-p' + k + '">' + t + '</span>';
      }).join('') + '</div>', { w: 396, cls: 'hidden' }) +
      I('ca1-tf-nt', 384, 330, 'テストはリポジトリに残ります。この後の変更は、あなたのものでも AI のものでも、テストを<b>グリーン</b>に保たなければなりません。', { w: 396, cls: 'ca1-note green hidden' }) +
      moral('ca1-tf-moral', 398, 'テストを先に書く。AI はそれを通す。テストは決して編集させない。'),
    steps: [
      { line: [0, 1, 2], say: 'AI に頼む前に、<b>あなた</b>がテストを書きます。それぞれがルールを 1 つ固定します。JP は 5、US は 15、50 以上は無料です。', run: function (a) {
        a.show('ca1-tf-tc ca1-tf-rule ca1-tf-lp'); a.hide('ca1-tf-st ca1-tf-pr ca1-tf-nt ca1-tf-lk');
        tfRows(a, ['', '', '', ''], false); tfStatus(a, null);
        tfAttempt(a, 0); tfRun(a); tfLoop(a, 0);
      }, wait: 3000 },
      { line: [1, 2], say: 'まだコードがないので、テスト ' + TF_N + ' 件すべてが失敗します。<b>レッド</b>から始めるのが正解です。これで明確なゴールができました。', run: function (a) {
        a.show('ca1-tf-tc ca1-tf-rule ca1-tf-lp ca1-tf-st'); a.hide('ca1-tf-pr ca1-tf-nt ca1-tf-lk');
        tfRows(a, ['bad', 'bad', 'bad', 'bad'], false); tfStatus(a, 0);
        tfAttempt(a, 0); tfRun(a, 'red', '0/' + TF_N + ' pass', 'NameError: fee is not defined'); tfLoop(a, 0);
      }, wait: 3000 },
      { line: [3, 10, 11, 12], say: 'AI にテストを通すよう依頼し、テストを<b>ロック</b>します。テストランナーはテストへの変更をすべて却下します。', run: function (a) {
        a.show('ca1-tf-tc ca1-tf-rule ca1-tf-lp ca1-tf-st ca1-tf-pr ca1-tf-lk'); a.hide('ca1-tf-nt');
        tfRows(a, ['bad', 'bad', 'bad', 'bad'], false); tfStatus(a, 0);
        tfAttempt(a, 0); tfRun(a, 'red', '0/' + TF_N + ' pass', 'NameError: fee is not defined'); tfLoop(a, 1);
        a.send('ca1-tf-tc', 'ca1-tf-pr', 'テスト');
      }, wait: 2800 },
      { line: [4, 5, 6, 13, 14, 15, 16, 17], say: '試行 1：<b>' + TF_OK1 + '/' + TF_N + '</b> 合格。fee(50, "JP") は 0 を期待していますが、結果は ' + TF_R1[TF_BAD] + 'でした。ルールでは ≥ が必要なところで、AI は &gt; を使いました。', run: function (a) {
        a.show('ca1-tf-tc ca1-tf-rule ca1-tf-lp ca1-tf-st ca1-tf-pr ca1-tf-lk'); a.hide('ca1-tf-nt');
        tfAttempt(a, 1); tfLoop(a, 2);
        tfRows(a, TF_R1.map(function (g, k) { return g === TF_T[k][2] ? 'ok' : 'bad'; }), false); tfStatus(a, TF_OK1);
        tfRun(a, 'amber', TF_OK1 + '/' + TF_N + ' pass', TF_FAIL);
      }, wait: 3200 },
      { line: 17, say: '失敗の正確な内容「want 0, got ' + TF_R1[TF_BAD] + ' 」を AI に返します。失敗したテストは、正確なバグレポートです。', run: function (a) {
        a.show('ca1-tf-tc ca1-tf-rule ca1-tf-lp ca1-tf-st ca1-tf-pr ca1-tf-lk'); a.hide('ca1-tf-nt');
        tfAttempt(a, 1); tfLoop(a, 3);
        tfRows(a, ['ok', 'bad', 'ok', 'ok'], false); tfStatus(a, TF_OK1);
        tfRun(a, 'amber', TF_OK1 + '/' + TF_N + ' pass', TF_FAIL);
        a.send('ca1-tf-rn', 'ca1-tf-at', 'want 0, got ' + TF_R1[TF_BAD], 'bad');
      }, wait: 2800 },
      { line: [18, 19, 20, 11, 12], say: '近道として、テストの期待値を ' + TF_R1[TF_BAD] + 'に書き換えてみます。ロックがそれを検出し、<b>却下</b>されます。テストを変えて合格させても、何の証明にもなりません。', run: function (a) {
        a.show('ca1-tf-tc ca1-tf-rule ca1-tf-lp ca1-tf-st ca1-tf-pr ca1-tf-lk'); a.hide('ca1-tf-nt');
        tfAttempt(a, 1); tfLoop(a, 2);
        tfRows(a, ['ok', 'bad', 'ok', 'ok'], true); tfStatus(a, TF_OK1);
        tfRun(a, 'red', 'rejected', 'tests were changed');
        a.add('ca1-tf-r' + TF_BAD, 'shake');
      }, wait: 3200 },
      { line: [7, 8, 9, 21], say: '試行 2 では、代わりに<b>コード</b>を直します：total ≥ 50。<b>' + TF_OK2 + '/' + TF_N + '</b> すべて合格、グリーンです。', run: function (a) {
        a.rm('ca1-tf-r' + TF_BAD, 'shake');
        a.show('ca1-tf-tc ca1-tf-rule ca1-tf-lp ca1-tf-st ca1-tf-pr ca1-tf-lk'); a.hide('ca1-tf-nt');
        tfAttempt(a, 2); tfLoop(a, 2);
        tfRows(a, ['ok', 'ok', 'ok', 'ok'], false); tfStatus(a, TF_OK2);
        tfRun(a, 'green', TF_OK2 + '/' + TF_N + ' pass', 'all tests pass');
      }, wait: 3000 },
      { line: [1, 2, 10], say: 'テストは残します。この後の変更は、あなたのものでも AI のものでも、テストをグリーンに保つ必要があります。テストはあなたのセーフティネットです。', run: function (a) {
        a.show('ca1-tf-tc ca1-tf-rule ca1-tf-lp ca1-tf-st ca1-tf-pr ca1-tf-lk ca1-tf-nt');
        tfAttempt(a, 2); tfLoop(a, -1);
        tfRows(a, ['ok', 'ok', 'ok', 'ok'], false); tfStatus(a, TF_OK2);
        tfRun(a, 'green', TF_OK2 + '/' + TF_N + ' pass', 'all tests pass');
        a.add('ca1-tf-st', 'glow');
      }, wait: 3000 },
      { line: [0, 3, 10], say: 'テストファーストは「できたように見える」を「できた」に変え、AI にごまかしをさせません。', run: function (a) {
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
        ['コンテキストウィンドウ', '1 回の呼び出しでモデルが見られるすべて。ルール、依頼、ファイルの内容、ツールの結果を含み、トークンで測る'],
        ['ツール', '検索、ファイル読み込み、ファイル編集、コマンド実行。モデルが要求し、アシスタントのプログラムが実行して結果をコンテキストに追加する'],
        ['リポジトリを裏で見ることはできない', 'アシスタントが読まなかったファイルをモデルは知らない。推測するしかない'],
        ['トークン予算', '大きなファイルはコストが高い。アシスタントは最も関連する部分から読み、残りはスキップするか要約する']
      ],
      pitfalls: [
        '3 つのファイルしか読んでいないのに、アシスタントが「コードベースを知っている」と思い込む。',
        '巨大なファイルやログを貼り付けて、重要な部分が埋もれたり押し出されたりする。',
        '対象のファイル、関数、エラーを伝えず、検索が的外れな場所に行き着く。'
      ],
      uses: [
        'アシスタントに正確なファイルを指定する：「pricing.py を変更して。呼び出し元は cart.py を参照」。',
        '検索の手がかりを与える：エラーメッセージ、関数名、テスト名。',
        '新しいタスクでは新しいセッションを始め、古い無関係なコンテキストで混乱させない。'
      ],
      interview: [
        { q: 'AI コーディングアシスタントは、どのようにあなたのコードを「見て」いますか？', a: 'コンテキストウィンドウを通してだけです。ツールでファイルを検索して読み込み、その内容がコンテキストに追加されます。読まれていないものはモデルには見えません。' },
        { q: 'アシスタントの変更が、別のファイルを壊してしまうことがあるのはなぜですか？', a: 'そのファイルがコンテキストに一度も読み込まれていなければ、モデルはそれが変更したコードに依存していることを知らないからです。' },
        { q: '正しいコンテキストを見つけてもらうには、どう手助けしますか？', a: 'ファイル名と関数名を伝え、エラーをそのまま貼り付け、関連するテストを示し、1 つのセッションは 1 つのタスクに集中させます。' }
      ]
    },

    'prompting-for-code': {
      facts: [
        ['目標', 'コードが何のためのものか。関数名、入力、出力も含める'],
        ['例', '難しいものも含めた、具体的な入力 → 出力のペア。長い説明より明確なことが多い'],
        ['制約', '使ってよいライブラリ、上限、スタイル、性能、変えてはいけないもの'],
        ['文脈', 'コードがどこにあり、何から呼ばれるか。既存のプロジェクトに合わせるため']
      ],
      pitfalls: [
        '1 行だけの依頼で、エッジケースをモデルの推測に任せてしまう。',
        '1 つのプロンプトで、無関係な変更をいくつも頼む。',
        '変えてはいけない部分を伝えず、触ってほしくないコードまでモデルに「改善」される。'
      ],
      uses: [
        '依頼の冒頭に、目的・例・制約からなる小さな仕様ブロックを置く。',
        '例をすぐにテストにする。',
        'コードを書く前に、仕様の言い直しや未解決の疑問の列挙をモデルに頼む。'
      ],
      interview: [
        { q: 'コードを頼むとき、例がそれほど役立つのはなぜですか？', a: '曖昧さをなくせるからです。"  Tips & Tricks!  " → "tips-tricks" のようなペアは、空白や記号の扱いを文章よりもはっきり決めてくれます。' },
        { q: 'コーディング用プロンプトの制約には何を書きますか？', a: '使ってよい依存関係、長さや時間などの上限、スタイルのルール、変えてはいけないインターフェース、そして禁止事項です。' },
        { q: 'AI のコードが間違っています。同じプロンプトで再試行すべきですか？', a: '通常はすべきではありません。曖昧だった点や足りなかった点（ケース、ルール、コンテキスト）を見つけて、プロンプトに追加します。' }
      ]
    },

    'verify-ai-code': {
      facts: [
        ['存在しない API', 'モデルは、もっともらしいが存在しない関数、メソッド、オプションを呼ぶことがある'],
        ['エッジケース', '空の入力、1 件だけ、ゼロ、負の数、キーの欠落、非常に大きな入力'],
        ['まず読む', '実行やマージの前に各行を理解する。コードの責任はあなたにある'],
        ['手軽なチェック', 'API を調べる、一度実行する、エッジケースを試す、差分を読む']
      ],
      pitfalls: [
        '「良さそうに見える」し正常系が動くからといって、コードをマージする。',
        'コードと合っていない、自信ありげなコメントや説明を信じる。',
        '見えたエラーだけを直し、同じように失敗する他のエッジケースを考えない。'
      ],
      uses: [
        '見慣れない関数は、ドキュメントか手早い hasattr / help の呼び出しですべて確認する。',
        '自分の領域のエッジケースを短いリストにしておき、変更のたびに試す。',
        '対応したエッジケースをアシスタントに列挙させ、それを自分でテストする。'
      ],
      interview: [
        { q: 'ハルシネーションによる API とは何ですか？', a: 'モデルが、あたかも存在するかのように書く関数、メソッド、パラメータ、パッケージです。多くは本物らしく聞こえるために生まれます。コードは実行時に失敗するか、さらに悪いことに別の動作をします。' },
        { q: 'AI が生成したコードを、素早くかつ安全にレビューするにはどうしますか？', a: '差分を 1 行ずつ読み、見慣れない API が存在するか確かめ、テストを実行し、空・1 件・ゼロ・非常に大きな入力などのエッジケースを試します。' },
        { q: 'AI のコードでエッジケースがよく見落とされるのはなぜですか？', a: 'モデルは最も典型的なコードを書くからです。珍しい入力は学習データにも少なく、プロンプトに書かれることもまれです。' }
      ]
    },

    'tests-first': {
      facts: [
        ['テストファースト', '振る舞いを表すテストを書き、それを通すコードを AI に書かせる'],
        ['レッド → グリーン', 'コードがない間はテストが失敗し、正しくなれば合格する'],
        ['ロックされたテスト', 'AI が変えるのはコードで、テストではない。テストの変更には人の判断が必要'],
        ['失敗をフィードバックに', '正確な失敗ケース（期待値と実際の値）が、次の最良のプロンプトになる']
      ],
      pitfalls: [
        'コードとテストの両方を AI に一度に書かせる。両方に同じ間違いが入りうる。',
        '失敗するテストを編集・スキップ・削除する「修正」を受け入れる。',
        '正常系しかテストせず、> と ≥ の取り違えのような境界のバグを見逃す。'
      ],
      uses: [
        'コードを書く前に、仕様の例をテストケースにする。',
        'バグを説明する代わりに、失敗したテストの出力をそのままアシスタントに貼り付ける。',
        'CI でテストスイート全体を実行し、この後の AI の変更もすべてチェックする。'
      ],
      interview: [
        { q: 'AI にコードを頼む前にテストを書くのはなぜですか？', a: 'テストは正確な仕様であり、自動の審判だからです。AI はテストを実行して自分の作業を確認でき、あなたは今後の変更に対するセーフティネットを得られます。' },
        { q: 'エージェントが、失敗するテストの期待値を変えて「修正」しました。どうしますか？', a: '却下します。テストを変えてよいのは要件が変わったときだけで、それは人が判断することです。代わりにコードの修正を依頼します。' },
        { q: 'AI に渡す失敗テストのメッセージとして、良いものとは何ですか？', a: '入力、期待値、実際の値です。エラーやスタックトレースがあれば、それも加えます。' }
      ]
    }
  });
})();
