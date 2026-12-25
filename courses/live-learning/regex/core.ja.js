/* Regular Expressions track: Foundations lessons (level 'core'): literals and the scanning engine,
 * character classes, quantifiers. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * The text on stage is a row of character cells; every highlighted match is computed by running the real
 * pattern (JavaScript RegExp, same syntax as Python's re for these patterns) and checked against the
 * expected answer, so a drift throws. The pattern shown on stage is printed from the same RegExp.
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * This file also defines window.TREGEX, the shared helpers the other level files use.
 * Every class and id starts with tregex- (CSS: core.css). All people and companies are fictional. */
(function () {
  'use strict';
  var I = LL.item;
  var MARKS = 'tregex-m tregex-g1 tregex-g2 tregex-g3 tregex-x tregex-look tregex-hot tregex-s tregex-e';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };

  var RX = {
    esc: esc,
    range: range,
    TONES: 'gray blue green red amber purple',
    /* pre('tregex-a-')('row pat') -> 'tregex-a-row tregex-a-pat' */
    pre: function (p) {
      return function (s) {
        return (Array.isArray(s) ? s : String(s).split(' ')).filter(Boolean).map(function (x) { return p + x; }).join(' ');
      };
    },
    moral: function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    /* a row of character cells: ids <id>-c0 ... ; o.cw = cell width in px */
    row: function (id, x, y, s, o) {
      o = o || {};
      var cw = o.cw || 18, ch = Array.from(s);
      var h = ch.map(function (c, k) {
        return '<span class="tregex-ch' + (c === ' ' ? ' tregex-sp' : '') + '" id="' + id + '-c' + k + '" style="width:' + cw + 'px">' +
          (c === ' ' ? '·' : esc(c)) + '</span>';
      }).join('');
      return I(id, x, y, h, { w: ch.length * cw, cls: 'tregex-row ' + (o.cls || '') + ' hidden' });
    },
    cells: function (id, s, e) { return range(Math.max(0, e - s)).map(function (k) { return id + '-c' + (s + k); }).join(' '); },
    /* paint marks on a row: spans = [[start, end, cls, edges?]]; clears every old mark first */
    mark: function (a, id, n, spans) {
      a.rm(RX.cells(id, 0, n), MARKS);
      (spans || []).forEach(function (sp) {
        if (sp[1] <= sp[0]) return;
        a.add(RX.cells(id, sp[0], sp[1]), sp[2] || 'tregex-m');
        if (sp[3] !== false) { a.add(id + '-c' + sp[0], 'tregex-s'); a.add(id + '-c' + (sp[1] - 1), 'tregex-e'); }
      });
    },
    /* every match of re in s: { s, e, t, g: [group texts], gi: [[s, e] | undefined] } */
    find: function (re, s) {
      var r = new RegExp(re.source, re.flags.replace(/[gd]/g, '') + 'gd'), out = [], m;
      while ((m = r.exec(s))) {
        out.push({ s: m.index, e: m.index + m[0].length, t: m[0], g: m.slice(1), gi: m.indices.slice(1) });
        if (!m[0].length) r.lastIndex++;
      }
      return out;
    },
    /* match spans (+ group overlays in blue / green / purple) */
    spans: function (ms, groups, cls) {
      var sp = [];
      ms.forEach(function (m) {
        sp.push([m.s, m.e, cls || 'tregex-m']);
        if (groups) m.gi.forEach(function (g, i) { if (g) sp.push([g[0], g[1], 'tregex-g' + (i % 3 + 1), false]); });
      });
      return sp;
    },
    texts: function (ms) { return ms.map(function (m) { return m.t; }); },
    /* what Python's findall returns: whole matches, or group 1, or tuples of groups */
    findall: function (ms) {
      return ms.map(function (m) { return !m.g.length ? m.t : m.g.length === 1 ? (m.g[0] || '') : m.g.map(function (x) { return x || ''; }); });
    },
    /* Python list / tuple repr of strings */
    py: function (arr) { return '[' + arr.map(function (x) { return Array.isArray(x) ? RX.tup(x) : "'" + esc(x) + "'"; }).join(', ') + ']'; },
    tup: function (arr) { return '(' + arr.map(function (x) { return "'" + esc(x) + "'"; }).join(', ') + ')'; },
    /* the Python spelling of a JS RegExp: r'...' with (?P<name>...) for named groups */
    pyre: function (re) { return "r'" + esc(re.source.replace(/\(\?<(?![=!])/g, '(?P<').replace(/\\\//g, '/')) + "'"; },
    /* show exactly the listed ids of a lesson, hide the rest */
    paint: function (all) {
      return function (a, shown) {
        var on = String(shown).split(' ').filter(Boolean);
        var off = String(all).split(' ').filter(function (id) { return id && on.indexOf(id) < 0; });
        if (off.length) a.hide(off.join(' '));
        if (on.length) a.show(on.join(' '));
      };
    },
    /* result card body: heading + monospace lines */
    card: function (head, body) { return '<div class="hd">' + head + '</div><div class="tregex-code">' + body + '</div>'; },
    same: function (got, want, name) {
      if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(name + ': data drifted ' + JSON.stringify(got));
    }
  };
  window.TREGEX = RX;

  var S = [];
  var CW = 18, X0 = 40;
  var cx = function (k) { return X0 + k * CW; };

  /* ======================= 1. Literals and the scanning engine ======================= */
  var A = RX.pre('tregex-a-');
  var A_T = 'Ship v2.5 to Osaka; v2x5 failed.';
  var A_N = A_T.length;
  var A_RE1 = /Osaka/, A_RE2 = /v2.5/, A_RE3 = /v2\.5/;
  var A_M1 = RX.find(A_RE1, A_T), A_M2 = RX.find(A_RE2, A_T), A_M3 = RX.find(A_RE3, A_T);
  RX.same([A_N, A_M1[0].s, RX.texts(A_M2), RX.texts(A_M3)], [32, 13, ['v2.5', 'v2x5'], ['v2.5']], 'regex-literals');
  var A_META = ['.', '^', '$', '*', '+', '?', '{', '}', '[', ']', '\\', '|', '(', ')'];
  if (A_META.length !== 14) throw new Error('regex-literals: metachar count');
  var aPaint = RX.paint(A('lbl row cur pat out meta raw moral'));
  var aMark = function (a, sp) { RX.mark(a, A('row'), A_N, sp); };

  S.push({
    level: 'core', id: 'regex-literals', title: 'パターンと走査エンジン', pillar: '基礎', file: 'first_match.py',
    tag: '正規表現は、エンジンがテキストに沿って滑らせていく小さなパターンです。<b>文字はその文字自身にマッチ</b>し、いくつかの<b>メタ文字</b>だけが別の意味を持ちます。',
    code: String.raw`import re
text = 'Ship v2.5 to Osaka; v2x5 failed.'
m = re.search(r'Osaka', text)
print(m.start(), m.group())   # 13 Osaka
re.findall(r'v2.5', text)     # . = any
# ['v2.5', 'v2x5']
re.findall(r'v2\.5', text)    # \. = dot
# ['v2.5']
# special: . ^ $ * + ? { } [ ] \ | ( )
re.escape('v2.5')             # 'v2\\.5'
# raw strings r'...' keep backslashes`,
    html:
      I(A('pat'), X0, 18, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(A('lbl'), X0, 66, '入力テキスト · ' + A_N + ' 文字', { cls: 'label hidden' }) +
      RX.row(A('row'), X0, 88, A_T, { cw: CW }) +
      I(A('cur'), cx(0), 126, '▲', { w: CW, cls: 'tregex-caret hidden' }) +
      I(A('out'), X0, 150, '', { w: 340, cls: 'card blue hidden' }) +
      I(A('meta'), 420, 150, '<div class="hd">14 個のメタ文字</div><div class="tregex-chips">' +
        A_META.map(function (c) { return '<span class="chip amber">' + esc(c) + '</span>'; }).join('') + '</div>' +
        '<div class="tregex-small">文字どおりにマッチさせるには前に <b>\\</b> を付けるか、<b>re.escape()</b> を呼びます。</div>',
        { w: 340, cls: 'card amber hidden' }) +
      I(A('raw'), X0, 310, '<div class="hd">raw 文字列</div>通常の Python 文字列では <b>\'\\b\'</b> はバックスペース文字です。 ' +
        '<b>r\'\\b\'</b> ならバックスラッシュが <b>re</b> まで届き、単語境界として読まれます。', { w: 720, cls: 'card purple hidden' }) +
      RX.moral(A('moral'), 392, '文字はそれ自身にマッチ · メタ文字にはバックスラッシュ'),
    steps: [
      { line: [0, 1], say: '<b>正規表現</b>は小さなパターン言語です。Python の <code>re</code> モジュールは、パターンをテキストに沿って 1 位置ずつ滑らせます。', run: function (a) {
        aPaint(a, A('lbl row')); aMark(a, []);
      }, wait: 3400 },
      { line: [2], say: 'パターン <code>Osaka</code>。位置 0 でエンジンは <code>S</code> と <code>O</code> を比べます。一致しないので、位置 1、2、3… と進みます。', run: function (a) {
        aPaint(a, A('lbl row cur pat')); a.text(A('pat'), RX.pyre(A_RE1)); a.move(A('cur'), cx(0), 126);
        aMark(a, [[0, 1, 'tregex-x']]);
      }, wait: 3400 },
      { line: [2, 3], say: '位置 <b>' + A_M1[0].s + '</b> で 5 文字すべてが一致します。<code>re.search</code> は<b>最初の</b>マッチで止まり、その場所を覚えます。', run: function (a) {
        aPaint(a, A('lbl row cur pat out')); a.text(A('pat'), RX.pyre(A_RE1)); a.move(A('cur'), cx(A_M1[0].s), 126);
        aMark(a, RX.spans(A_M1));
        a.text(A('out'), RX.card('re.search → マッチオブジェクト', 'm.start() = ' + A_M1[0].s + '<br>m.group() = \'' + A_M1[0].t + '\''));
      }, wait: 3600 },
      { line: [4, 5], say: '次は <code>v2.5</code>。ドットは特別で、<b>任意の 1 文字</b>にマッチします。だから <code>v2x5</code> もマッチします。<code>findall</code> はすべてのマッチを返します。', run: function (a) {
        aPaint(a, A('lbl row pat out')); a.text(A('pat'), RX.pyre(A_RE2));
        aMark(a, RX.spans(A_M2));
        a.text(A('out'), RX.card('re.findall → ' + A_M2.length + ' 件', RX.py(RX.texts(A_M2))));
      }, wait: 3600 },
      { line: [4], say: '各マッチの 3 文字目を見てください。本物のドットと <code>x</code> です。ドットはどちらも受け入れました。', run: function (a) {
        aPaint(a, A('lbl row pat out')); a.text(A('pat'), RX.pyre(A_RE2));
        aMark(a, RX.spans(A_M2).concat(A_M2.map(function (m) { return [m.s + 2, m.s + 3, 'tregex-hot', false]; })));
        a.text(A('out'), RX.card('re.findall → ' + A_M2.length + ' 件', RX.py(RX.texts(A_M2))));
      }, wait: 3200 },
      { line: [6, 7], say: 'バックスラッシュでドットを<b>エスケープ</b>します。<code>\\.</code> は本物のドットです。今度は <code>v2.5</code> だけがマッチします。', run: function (a) {
        aPaint(a, A('lbl row pat out')); a.text(A('pat'), RX.pyre(A_RE3));
        aMark(a, RX.spans(A_M3).concat([[A_M2[1].s, A_M2[1].e, 'tregex-x']]));
        a.text(A('out'), RX.card('re.findall → ' + A_M3.length + ' 件', RX.py(RX.texts(A_M3))));
      }, wait: 3400 },
      { line: [8, 9], say: 'この 14 個の<b>メタ文字</b>には特別な意味があります。1 つなら <code>\\</code> でエスケープし、文字列全体なら <code>re.escape()</code> に任せます。', run: function (a) {
        aPaint(a, A('lbl row pat out meta')); a.text(A('pat'), RX.pyre(A_RE3));
        aMark(a, RX.spans(A_M3));
        a.text(A('out'), RX.card('re.findall → ' + A_M3.length + ' 件', RX.py(RX.texts(A_M3))));
      }, wait: 3800 },
      { line: [10], say: 'パターンは <b>raw 文字列</b> <code>r\'...\'</code> で書きます。Python はバックスラッシュに手を付けず、<code>re</code> は書いたとおりの内容を受け取ります。', run: function (a) {
        aPaint(a, A('lbl row pat out meta raw')); a.text(A('pat'), RX.pyre(A_RE3));
        aMark(a, RX.spans(A_M3));
        a.text(A('out'), RX.card('re.findall → ' + A_M3.length + ' 件', RX.py(RX.texts(A_M3))));
      }, wait: 3800 },
      { say: 'エンジンは各位置でパターンを試します。文字はそれ自身にマッチし、特別な文字はエスケープします。', run: function (a) {
        aPaint(a, A('lbl row pat meta moral')); a.text(A('pat'), RX.pyre(A_RE3));
        aMark(a, RX.spans(A_M3));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Character classes ======================= */
  var B = RX.pre('tregex-b-');
  var B_T = 'Gate A7 opens 9:45, gate B12 at 10:05';
  var B_N = B_T.length;
  var B_RES = [/[AB]/, /[aeiou]/, /[0-9]/, /[^\w\s]/, /\s/, /./];
  var B_M = B_RES.map(function (re) { return RX.find(re, B_T); });
  var B_CNT = B_M.map(function (m) { return m.length; });
  RX.same([B_N, B_CNT, RX.texts(B_M[0]), RX.texts(B_M[3])], [37, [2, 7, 10, 3, 7, 37], ['A', 'B'], [':', ',', ':']], 'char-classes');
  var bPaint = RX.paint(B('lbl row pat out sh moral'));
  var bMark = function (a, k) { RX.mark(a, B('row'), B_N, k < 0 ? [] : RX.spans(B_M[k])); };
  var bShow = function (a, k, head, extra) {
    bPaint(a, B('lbl row pat out') + (extra ? ' ' + extra : ''));
    a.text(B('pat'), RX.pyre(B_RES[k])); bMark(a, k);
    a.text(B('out'), RX.card(head, 'マッチ数: <b>' + B_CNT[k] + '</b><br>' + (B_CNT[k] <= 10 ? RX.py(RX.texts(B_M[k])) : 'すべての文字')));
  };

  S.push({
    level: 'core', id: 'char-classes', title: '文字クラス', pillar: '基礎', file: 'classes.py',
    tag: '角かっこ <b>[...]</b> は集合の中から<b>1 文字</b>にマッチします。<b>\\d \\w \\s</b> のような略記は、よく使う集合に付けた名前です。',
    code: String.raw`import re
t = 'Gate A7 opens 9:45, gate B12 at 10:05'
re.findall(r'[AB]', t)      # A or B
re.findall(r'[aeiou]', t)   # a vowel
re.findall(r'[0-9]', t)     # a digit
re.findall(r'[^\w\s]', t)   # NOT these
# shorthands:
# \d digit  \w letter/digit/_  \s space
# \D \W \S  = the opposite sets
re.findall(r'\s', t)        # 7 spaces
re.findall(r'.', t)         # any char`,
    html:
      I(B('pat'), X0, 18, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(B('lbl'), X0, 66, '入力テキスト · ' + B_N + ' 文字', { cls: 'label hidden' }) +
      RX.row(B('row'), X0, 88, B_T, { cw: CW }) +
      I(B('out'), X0, 140, '', { w: 330, cls: 'card blue hidden' }) +
      I(B('sh'), 400, 140, '<div class="hd">略記の文字クラス</div>' +
        '<div class="field"><i>\\d</i><b>数字 0-9</b></div>' +
        '<div class="field"><i>\\w</i><b>英字・数字・_</b></div>' +
        '<div class="field"><i>\\s</i><b>空白・タブ・改行</b></div>' +
        '<div class="field"><i>\\D \\W \\S</i><b>その逆</b></div>' +
        '<div class="tregex-small">Python 3 では、<b>re.ASCII</b> を指定しない限り、\\d と \\w は ASCII 以外の数字や文字(１ や あ など)も受け入れます。</div>',
        { w: 360, cls: 'card green hidden' }) +
      RX.moral(B('moral'), 402, '1 つの文字クラス = 集合から 1 文字'),
    steps: [
      { line: [0, 1], say: '空港の案内板の 1 行です。角かっこの<b>文字クラス</b>は、集合から選んだちょうど<b>1 文字</b>にマッチします。', run: function (a) {
        bPaint(a, B('lbl row')); bMark(a, -1);
      }, wait: 3200 },
      { line: [2], say: '<code>[AB]</code> は「A か B のどちらか 1 文字」です。大文字と小文字は区別されるので、小文字は飛ばされます。', run: function (a) {
        bShow(a, 0, 'findall → 1 文字ずつ');
      }, wait: 3400 },
      { line: [3], say: '<code>[aeiou]</code> は母音を 1 つずつ見つけます。1 文字のマッチが ' + B_CNT[1] + ' 個、別々に返ります。', run: function (a) {
        bShow(a, 1, 'findall → 1 文字ずつ');
      }, wait: 3200 },
      { line: [4], say: '角かっこの中のハイフンは<b>範囲</b>を作ります。<code>[0-9]</code> は任意の数字です。数字は 1 つずつ別のマッチなので、12 からは 2 つのマッチが出ます。', run: function (a) {
        bShow(a, 2, 'findall → 1 文字ずつ');
      }, wait: 3600 },
      { line: [5], say: '<code>[</code> の直後の <code>^</code> は集合を<b>否定</b>します。<code>[^\\w\\s]</code> = 単語文字でも空白でもないもの、つまり句読点です。', run: function (a) {
        bShow(a, 3, 'findall → 否定クラス');
      }, wait: 3600 },
      { line: [6, 7, 8], say: 'よく使う集合には<b>略記</b>があります。大文字は逆の意味です。<code>\\D</code> は数字以外の任意の 1 文字です。', run: function (a) {
        bShow(a, 3, 'findall → 否定クラス', B('sh'));
      }, wait: 3800 },
      { line: [9], say: '<code>\\s</code> は空白にマッチします。ここでは ' + B_CNT[4] + ' 個のスペースです。タブや改行も含みます。', run: function (a) {
        bShow(a, 4, 'findall → 空白', B('sh'));
      }, wait: 3200 },
      { line: [10], say: 'ドットは最も広い文字クラスで、改行以外の任意の文字です。全 ' + B_CNT[5] + ' 文字すべてがマッチします。', run: function (a) {
        bShow(a, 5, 'findall → 任意の文字', B('sh'));
      }, wait: 3200 },
      { say: '角かっこは集合から 1 文字を選びます。範囲・否定・略記で、集合を短く書けます。', run: function (a) {
        bShow(a, 2, 'findall → 1 文字ずつ', B('sh moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Quantifiers ======================= */
  var C = RX.pre('tregex-c-');
  var C_T = 'Codes: 7, 42, 365, 2026 and 12345';
  var C_U = 'color colour gal goal gooal';
  var C_N = C_T.length, C_UN = C_U.length;
  var C_RE = [/\d/, /\d+/, /\d{3}/, /\d{2,4}/];
  var C_URE = [/colou?r/, /go*al/, /go+al/];
  var C_M = C_RE.map(function (re) { return RX.find(re, C_T); });
  var C_UM = C_URE.map(function (re) { return RX.find(re, C_U); });
  RX.same([C_M[0].length, RX.texts(C_M[1]), RX.texts(C_M[2]), RX.texts(C_M[3]), RX.texts(C_UM[0]), RX.texts(C_UM[1]), RX.texts(C_UM[2])],
    [15, ['7', '42', '365', '2026', '12345'], ['365', '202', '123'], ['42', '365', '2026', '1234'], ['color', 'colour'],
      ['gal', 'goal', 'gooal'], ['goal', 'gooal']], 'quantifiers');
  var cPaint = RX.paint(C('lbl row lbl2 row2 pat out tab moral'));
  var cShow = function (a, k, head, extra) {
    cPaint(a, C('lbl row pat out') + (extra ? ' ' + extra : ''));
    a.text(C('pat'), RX.pyre(C_RE[k]));
    RX.mark(a, C('row'), C_N, RX.spans(C_M[k])); RX.mark(a, C('row2'), C_UN, []);
    a.text(C('out'), RX.card(head, 'マッチ数: <b>' + C_M[k].length + '</b><br>' + (C_M[k].length < 10 ? RX.py(RX.texts(C_M[k])) : '1 桁ずつ')));
  };
  var cShowU = function (a, k, extra) {
    cPaint(a, C('lbl row lbl2 row2 pat out') + (extra ? ' ' + extra : ''));
    a.text(C('pat'), RX.pyre(C_URE[k]));
    RX.mark(a, C('row'), C_N, []); RX.mark(a, C('row2'), C_UN, RX.spans(C_UM[k]));
    a.text(C('out'), RX.card('findall', 'マッチ数: <b>' + C_UM[k].length + '</b><br>' + RX.py(RX.texts(C_UM[k]))));
  };

  S.push({
    level: 'core', id: 'quantifiers', title: '量指定子: 何回?', pillar: '基礎', file: 'repeat.py',
    tag: 'トークンの後ろの量指定子は、それを<b>何回</b>繰り返してよいかを表します: <b>? * + {n} {n,m}</b>。標準では、できるだけ多く取ります。',
    code: String.raw`import re
t = 'Codes: 7, 42, 365, 2026 and 12345'
re.findall(r'\d', t)        # one digit
re.findall(r'\d+', t)       # 1 or more
re.findall(r'\d{3}', t)     # exactly 3
re.findall(r'\d{2,4}', t)   # 2 to 4
u = 'color colour gal goal gooal'
re.findall(r'colou?r', u)   # 0 or 1
re.findall(r'go*al', u)     # 0 or more
re.findall(r'go+al', u)     # 1 or more`,
    html:
      I(C('pat'), X0, 18, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(C('lbl'), X0, 66, 'テキスト 1', { cls: 'label hidden' }) +
      RX.row(C('row'), X0, 86, C_T, { cw: CW }) +
      I(C('lbl2'), X0, 130, 'テキスト 2', { cls: 'label hidden' }) +
      RX.row(C('row2'), X0, 150, C_U, { cw: CW }) +
      I(C('out'), X0, 200, '', { w: 330, cls: 'card blue hidden' }) +
      I(C('tab'), 400, 200, '<div class="hd">量指定子</div>' +
        '<div class="field tregex-tight"><i>?</i><b>0 回か 1 回</b></div><div class="field tregex-tight"><i>*</i><b>0 回以上</b></div>' +
        '<div class="field tregex-tight"><i>+</i><b>1 回以上</b></div><div class="field tregex-tight"><i>{3}</i><b>ちょうど 3 回</b></div>' +
        '<div class="field tregex-tight"><i>{2,4}</i><b>2〜4 回</b></div>', { w: 360, cls: 'card green hidden' }) +
      RX.moral(C('moral'), 408, '量指定子は直前のトークンを繰り返す'),
    steps: [
      { line: [0, 1, 2], say: '<code>\\d</code> だけでは 1 桁にしかマッチしないので、2026 は 4 つの別々のマッチになります。これは普通、欲しい結果ではありません。', run: function (a) {
        cShow(a, 0, 'findall → 1 桁ずつ');
      }, wait: 3400 },
      { line: [3], say: '<code>+</code> は「1 回以上」です。これで数字の並びがそれぞれ 1 つのマッチになります: ' + RX.texts(C_M[1]).join(', ') + '.', run: function (a) {
        cShow(a, 1, 'findall → 数全体');
      }, wait: 3400 },
      { line: [4], say: '<code>{3}</code> はちょうど 3 回です。マッチは重なりません。2026 からは 202 が取れて 6 が残り、12345 からは 123 が取れて 45 が残ります。', run: function (a) {
        cShow(a, 2, 'findall → ちょうど 3 桁');
      }, wait: 4000 },
      { line: [5], say: '<code>{2,4}</code> は 2〜4 桁を許し、<b>貪欲</b>です。取れるときは 4 桁取ります。7 は短すぎ、12345 からは 1234 が取れます。', run: function (a) {
        cShow(a, 3, 'findall → 2〜4 桁');
      }, wait: 4000 },
      { line: [6, 7], say: '量指定子が繰り返すのは直前のトークンだけです。<code>u?</code> で u が省略可能になり、2 つのつづりがどちらもマッチします。', run: function (a) {
        cShowU(a, 0);
      }, wait: 3600 },
      { line: [8], say: '<code>o*</code> は o が<b>0 個</b>以上でよいので、<code>gal</code> までマッチします。', run: function (a) {
        cShowU(a, 1);
      }, wait: 3200 },
      { line: [9], say: '<code>o+</code> は o が少なくとも 1 つ必要なので、<code>gal</code> は外れます。', run: function (a) {
        cShowU(a, 2);
      }, wait: 3200 },
      { line: [3, 4, 5, 7, 8, 9], say: 'ほとんどの用途は 5 つの量指定子で足ります。<code>{n,}</code>(n 回以上)も使えます。', run: function (a) {
        cShowU(a, 2, C('tab'));
      }, wait: 3600 },
      { say: '量指定子は繰り返したいものの直後に置きます。標準では貪欲なことも覚えておきましょう。', run: function (a) {
        cShow(a, 1, 'findall → 数全体', C('tab moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'regex-literals': {
      facts: [
        ['re.search', 'テキストを走査し、最初のマッチオブジェクトか <code>None</code> を返す'],
        ['re.match', '位置 0(テキストの先頭)だけで試す'],
        ['re.findall', '重ならないマッチをすべて、左から順にリストで返す'],
        ['re.finditer', 'findall と同じだが、<code>.start()</code>、<code>.end()</code>、グループを持つマッチオブジェクトを順に返す']
      ],
      pitfalls: [
        '<code>.</code> が任意の文字にマッチするのを忘れること。<code>1.5</code> は <code>125</code> にもマッチします。',
        '<code>r</code> を付けずに <code>\'\\d\'</code> と書くこと。たまたま動くことが多いですが、<code>\'\\b\'</code> は黙ってバックスペースになります。',
        '<code>re.match</code> がテキスト全体を探すと思い込むこと。先頭しか見ません。',
        'ユーザー入力から <code>re.escape()</code> なしでパターンを作り、入力された <code>+</code> や <code>(</code> で壊れること。'
      ],
      uses: [
        'grep、ripgrep、エディタの検索ボックスでログやコードを探す。',
        '文字列にバージョン番号、チケット ID、エラーコードが含まれるかを確かめる。',
        'ユーザーの入力を文字どおりに扱う必要がある検索機能(先にエスケープする)。'
      ],
      interview: [
        { q: 're.search と re.match の違いは何ですか?', a: '<code>search</code> はマッチが見つかるまですべての位置を調べ、<code>match</code> は文字列の先頭だけで試します。文字列全体のチェックには <code>re.fullmatch</code> を使います。' },
        { q: 'パターンに raw 文字列を使うのはなぜですか?', a: 'Python は通常の文字列のバックスラッシュエスケープを先に処理します。<code>r\'...\'</code> ならすべてのバックスラッシュがそのまま正規表現エンジンに渡るので、<code>\\b</code> はバックスペースではなく単語境界のままです。' }
      ]
    },
    'char-classes': {
      facts: [
        ['[abc]', '1 文字: a、b、c のどれか'],
        ['[a-z0-9]', '文字クラスの中の範囲。いくつでも組み合わせられる'],
        ['[^...]', '否定クラス: 集合にない任意の 1 文字(改行も含む)'],
        ['\\d \\w \\s', '数字・単語文字・空白。\\D \\W \\S はその逆']
      ],
      pitfalls: [
        'うっかり途中にハイフンを置くこと。<code>[a-z-_]</code> は問題ありませんが、<code>[+-.]</code> は + からドットまでの範囲になります。',
        'Python 3 の <code>\\d</code> は 0-9 だけだと思い込むこと。全角などの Unicode の数字にもマッチします。<code>[0-9]</code> か <code>re.ASCII</code> を使います。',
        '角かっこの中ではほとんどのメタ文字が普通の文字になることを忘れること。<code>[.]</code> は本物のドットです。',
        'もっと狭い文字クラスの方が安全で速い場面で <code>.</code> を使うこと。'
      ],
      uses: [
        '英字 2 文字と数字 4 桁のような製品コードをチェックする。',
        '単語を数える前に句読点を取り除く。',
        '<code>\\s+</code> で、どんな空白でもテキストを分割する。'
      ],
      interview: [
        { q: '[^0-9] は何にマッチしますか?', a: 'ASCII の数字以外の任意の 1 文字です。英字、空白、句読点、改行も含みます。' },
        { q: 'Python で \\w は [A-Za-z0-9_] と同じですか?', a: '<code>re.ASCII</code> を付けたときだけです。<code>str</code> のパターンでは Python 3 の <code>\\w</code> は Unicode 対応なので、é や あ のような文字にもマッチします。' }
      ]
    },
    'quantifiers': {
      facts: [
        ['? * +', '0 回か 1 回、0 回以上、1 回以上'],
        ['{n} {n,} {n,m}', 'ちょうど n 回、n 回以上、n〜m 回'],
        ['貪欲', '標準の量指定子はできるだけ多く繰り返し、必要なら返す'],
        ['効く範囲', '量指定子が効くのは直前の 1 トークン(1 文字、文字クラス、グループ)']
      ],
      pitfalls: [
        '<code>ab+</code> が繰り返すのは b だけです。両方を繰り返すにはグループ <code>(ab)+</code> を使います。',
        '<code>\\d*</code> は空文字列にもマッチするので、findall が空のマッチをたくさん返すこと。',
        '<code>{2, 4}</code> と空白を入れて書くこと。Python は量指定子ではなく普通のテキストとして読みます。',
        '<code>\\d{3}</code> が 12345 を拒否すると期待すること。アンカーや境界がなければ、一部に平気でマッチします。'
      ],
      uses: [
        '桁数が決まった郵便番号・電話番号・注文 ID。',
        '省略できる部分。省略可能なプラス記号や複数形の s など。',
        '<code>re.sub(r\' +\', \' \', text)</code> で連続する空白を 1 つにまとめる。'
      ],
      interview: [
        { q: '"12345" に対して \\d{2,4} は何を返しますか?', a: '<code>1234</code> です。量指定子は貪欲なので 4 桁取り、残った 5 は次のマッチには短すぎます。' },
        { q: '* と + の違いは?', a: '<code>*</code> は 0 回を許すので何もない所にもマッチします。<code>+</code> は少なくとも 1 回必要です。' }
      ]
    }
  });
})();
