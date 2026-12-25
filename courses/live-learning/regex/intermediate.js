/* Regular Expressions track: Intermediate lessons (level 'mid'): anchors and word boundaries, groups and
 * captures, greedy vs lazy. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Matches on stage come from running the real pattern (helpers: window.TREGEX from core.js) and are
 * checked against the expected answer, so a drift throws. Every step paints its full end state.
 * Every class and id starts with tregex- (CSS: core.css + intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, RX = window.TREGEX;
  var S = [];
  var CW = 18, X0 = 40;
  var cx = function (k) { return X0 + k * CW; };

  /* ======================= 1. Anchors and word boundaries ======================= */
  var D = RX.pre('tregex-d-');
  var D_T = 'cat concat cat. scatter cat';
  var D_N = D_T.length;
  var D_RE = [/cat/, /\bcat\b/, /^cat/, /cat$/];
  var D_M = D_RE.map(function (re) { return RX.find(re, D_T); });
  var D_BD = RX.find(/\b/, D_T).map(function (m) { return m.s; });
  var D_LOG = ['ERROR disk full', 'INFO ERROR count=0', 'ERROR timeout'];
  var D_JOIN = D_LOG.join('\n');
  var D_LRE = [/^ERROR/, /^ERROR/m];
  /* map a match offset in the joined log to [line, column] */
  var D_START = D_LOG.map(function (l, k) { return D_LOG.slice(0, k).join('\n').length + (k ? 1 : 0); });
  var dLine = function (off) { var k = D_START.length - 1; while (D_START[k] > off) k--; return [k, off - D_START[k]]; };
  var D_LM = D_LRE.map(function (re) { return RX.find(re, D_JOIN).map(function (m) { return dLine(m.s); }); });
  var D_FULL = ['2026', '20261'].map(function (x) { return /^\d{4}$/.test(x); });
  RX.same([D_N, D_M.map(function (m) { return m.map(function (x) { return x.s; }); }), D_BD.length, D_LM, D_FULL],
    [27, [[0, 7, 11, 17, 24], [0, 11, 24], [0], [24]], 10, [[[0, 0]], [[0, 0], [2, 0]]], [true, false]], 'anchors-boundaries');
  var dPaint = RX.paint(D('lbl row bd pat out l0 l1 l2 llbl full moral'));
  var dRow = function (a, k, extra) {
    dPaint(a, D('lbl row pat out') + (extra ? ' ' + extra : ''));
    a.text(D('pat'), RX.pyre(D_RE[k]));
    RX.mark(a, D('row'), D_N, RX.spans(D_M[k]));
    a.text(D('out'), RX.card('findall → ' + D_M[k].length + (D_M[k].length === 1 ? ' match' : ' matches'),
      'at ' + D_M[k].map(function (m) { return m.s; }).join(', ')));
  };
  var dLog = function (a, k, extra) {
    dPaint(a, D('llbl l0 l1 l2 pat out') + (extra ? ' ' + extra : ''));
    a.text(D('pat'), RX.pyre(D_LRE[k]) + (k ? ', re.M' : ''));
    D_LOG.forEach(function (l, j) {
      var hit = D_LM[k].filter(function (p) { return p[0] === j; });
      RX.mark(a, D('l' + j), l.length, hit.map(function (p) { return [p[1], p[1] + 5]; }));
    });
    a.text(D('out'), RX.card('findall → ' + D_LM[k].length + (D_LM[k].length === 1 ? ' match' : ' matches'),
      'lines ' + D_LM[k].map(function (p) { return p[0] + 1; }).join(', ')));
  };

  S.push({
    level: 'mid', id: 'anchors-boundaries', title: 'Anchors and Word Boundaries', pillar: 'Positions', file: 'anchors.py',
    tag: '<b>^ $ \\b</b> match <b>positions</b>, not characters: the start, the end, or the edge of a word. They are zero characters wide.',
    code: String.raw`import re
s = 'cat concat cat. scatter cat'
re.findall(r'cat', s)       # 5, in words too
re.findall(r'\bcat\b', s)   # whole words
re.findall(r'^cat', s)      # start of text
re.findall(r'cat$', s)      # end of text
log = '''ERROR disk full
INFO ERROR count=0
ERROR timeout'''
re.findall(r'^ERROR', log)          # 1
re.findall(r'^ERROR', log, re.M)    # 2
re.fullmatch(r'\d{4}', '2026')      # match
re.fullmatch(r'\d{4}', '20261')     # None`,
    html:
      I(D('pat'), X0, 18, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(D('lbl'), X0, 66, 'Input text · ' + D_N + ' characters', { cls: 'label hidden' }) +
      RX.row(D('row'), X0, 88, D_T, { cw: CW }) +
      I(D('bd'), X0, 82, D_BD.map(function (k) { return '<span class="tregex-bar" style="left:' + (k * CW - 1) + 'px"></span>'; }).join(''),
        { w: D_N * CW, h: 44, cls: 'tregex-bds hidden' }) +
      I(D('llbl'), X0, 66, 'A log with 3 lines', { cls: 'label hidden' }) +
      D_LOG.map(function (l, j) { return RX.row(D('l' + j), X0, 88 + j * 42, l, { cw: CW }); }).join('') +
      I(D('out'), 420, 160, '', { w: 340, cls: 'card blue hidden' }) +
      I(D('full'), X0, 240, '<div class="hd">Whole-string check</div>' +
        '<div class="field"><i>fullmatch(r\'\\d{4}\', \'2026\')</i><b>' + (D_FULL[0] ? 'match' : 'None') + '</b></div>' +
        '<div class="field"><i>fullmatch(r\'\\d{4}\', \'20261\')</i><b>' + (D_FULL[1] ? 'match' : 'None') + '</b></div>' +
        '<div class="tregex-small">fullmatch must cover the whole string. It is safer than ^...$, because $ also matches just before a final newline.</div>',
        { w: 720, cls: 'card green hidden' }) +
      RX.moral(D('moral'), 392, 'Anchors match positions, not characters'),
    steps: [
      { line: [1, 2], say: 'Plain <code>cat</code> finds ' + D_M[0].length + ' matches, including the cat inside <b>concat</b> and <b>scatter</b>. Usually we want whole words.', run: function (a) {
        dRow(a, 0);
      }, wait: 3600 },
      { line: [3], say: '<code>\\b</code> is a <b>word boundary</b>: the position between a word character and a non-word character, or the edge of the text. The red bars show all ' + D_BD.length + '.', run: function (a) {
        dRow(a, 0, D('bd'));
      }, wait: 4000 },
      { line: [3], say: '<code>\\bcat\\b</code> needs a boundary on both sides, so only the ' + D_M[1].length + ' whole words match. The boundaries use up no characters.', run: function (a) {
        dRow(a, 1, D('bd'));
      }, wait: 3600 },
      { line: [4], say: '<code>^</code> matches the <b>start of the text</b>. Only the first cat sits there.', run: function (a) {
        dRow(a, 2);
      }, wait: 3200 },
      { line: [5], say: '<code>$</code> matches the <b>end of the text</b>, so only the last cat matches.', run: function (a) {
        dRow(a, 3);
      }, wait: 3200 },
      { line: [6, 7, 8, 9], say: 'A log with three lines. Without flags, <code>^</code> means the start of the whole string, so only line 1 counts.', run: function (a) {
        dLog(a, 0);
      }, wait: 3600 },
      { line: [10], say: 'With <code>re.M</code> (MULTILINE), <code>^</code> and <code>$</code> also match at each line. Lines 1 and 3 start with ERROR; line 2 has ERROR in the middle, so it does not count.', run: function (a) {
        dLog(a, 1);
      }, wait: 4200 },
      { line: [11, 12], say: 'To check a <b>whole</b> value, use <code>re.fullmatch</code>. <code>\\d{4}</code> alone would find 2026 inside 20261.', run: function (a) {
        dLog(a, 1, D('full'));
      }, wait: 4000 },
      { say: 'Anchors and boundaries pin the pattern to a place without using up characters.', run: function (a) {
        dRow(a, 1, D('full moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Groups and captures ======================= */
  var G = RX.pre('tregex-g-');
  var G_T = 'Ship 2026-12-25, return 2027-01-08';
  var G_F = 'logo.png cat.jpg notes.txt icon.PNG';
  var G_W = 'the the plan is is done';
  var G_RE = [/\d{4}-\d{2}-\d{2}/, /(\d{4})-(\d{2})-(\d{2})/, /(?<y>\d{4})-(?<m>\d{2})-(?<d>\d{2})/];
  var G_FRE = [/\w+\.(?:png|jpg)/, /\w+\.(png|jpg)/];
  var G_WRE = /\b(\w+) \1\b/;
  var G_M = G_RE.map(function (re) { return RX.find(re, G_T); });
  var G_FM = G_FRE.map(function (re) { return RX.find(re, G_F); });
  var G_WM = RX.find(G_WRE, G_W);
  var G_NAMES = ['y', 'm', 'd'];
  RX.same([RX.findall(G_M[0]), RX.findall(G_M[1]), G_M[2][0].g, RX.findall(G_FM[0]), RX.findall(G_FM[1]), RX.texts(G_WM), RX.findall(G_WM)],
    [['2026-12-25', '2027-01-08'], [['2026', '12', '25'], ['2027', '01', '08']], ['2026', '12', '25'], ['logo.png', 'cat.jpg'],
      ['png', 'jpg'], ['the the', 'is is'], ['the', 'is']], 'groups-captures');
  var gPaint = RX.paint(G('lbl row frow wrow pat out dict moral'));
  var gDate = function (a, k, groups, out, extra) {
    gPaint(a, G('lbl row pat out') + (extra ? ' ' + extra : ''));
    a.text(G('lbl'), 'Input text · ' + G_T.length + ' characters');
    a.text(G('pat'), RX.pyre(G_RE[k]));
    RX.mark(a, G('row'), G_T.length, RX.spans(groups === 1 ? G_M[k].slice(0, 1) : G_M[k], !!groups));
    a.text(G('out'), out);
  };
  var gTable = function (k, named) {
    var m = G_M[k][0];
    return RX.card('first match', '<div class="field"><i>group(0)</i><b>' + m.t + '</b></div>' +
      m.g.map(function (v, j) {
        return '<div class="field tregex-gf' + (j + 1) + '"><i>' + (named ? 'group(\'' + G_NAMES[j] + '\')' : 'group(' + (j + 1) + ')') + '</i><b>' + v + '</b></div>';
      }).join(''));
  };
  var DICT = '{' + G_NAMES.map(function (n, j) { return '\'' + n + '\': \'' + G_M[2][0].g[j] + '\''; }).join(', ') + '}';

  S.push({
    level: 'mid', id: 'groups-captures', title: 'Groups and Captures', pillar: 'Structure', file: 'groups.py',
    tag: 'Parentheses do two jobs: they <b>group</b> tokens so a quantifier or <b>|</b> applies to all of them, and they <b>capture</b> the text they matched.',
    code: String.raw`import re
s = 'Ship 2026-12-25, return 2027-01-08'
re.findall(r'\d{4}-\d{2}-\d{2}', s)
DATE = r'(\d{4})-(\d{2})-(\d{2})'
m = re.search(DATE, s)
m.group(1), m.group(2), m.group(3)
re.findall(DATE, s)    # list of tuples
NAMED = (r'(?P<y>\d{4})-'
         r'(?P<m>\d{2})-(?P<d>\d{2})')
re.search(NAMED, s).groupdict()
f = 'logo.png cat.jpg notes.txt icon.PNG'
re.findall(r'\w+\.(?:png|jpg)', f)
re.findall(r'\w+\.(png|jpg)', f)  # groups!
w = 'the the plan is is done'
re.findall(r'\b(\w+) \1\b', w)  # repeats`,
    html:
      I(G('pat'), X0, 18, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(G('lbl'), X0, 66, '', { cls: 'label hidden' }) +
      RX.row(G('row'), X0, 88, G_T, { cw: CW }) +
      RX.row(G('frow'), X0, 88, G_F, { cw: CW }) +
      RX.row(G('wrow'), X0, 88, G_W, { cw: CW }) +
      I(G('out'), X0, 150, '', { w: 340, cls: 'card blue hidden' }) +
      I(G('dict'), 420, 150, '<div class="hd">groupdict()</div><div class="tregex-code">' + DICT + '</div>' +
        '<div class="tregex-small">Names make code readable: m[\'y\'] instead of m.group(1).</div>', { w: 340, cls: 'card green hidden' }) +
      RX.moral(G('moral'), 392, 'Group to repeat or choose · capture to pull values out'),
    steps: [
      { line: [1, 2], say: 'Find the dates. Without parentheses each match is one piece of text: <code>' + RX.texts(G_M[0]).join('</code> and <code>') + '</code>.', run: function (a) {
        gDate(a, 0, 0, RX.card('findall → ' + G_M[0].length + ' matches', RX.py(RX.findall(G_M[0]))));
      }, wait: 3400 },
      { line: [3, 4, 5], say: 'Put each part in parentheses. The match is the same, but now <b>group 1, 2 and 3</b> hold the year, month and day.', run: function (a) {
        gDate(a, 1, 1, gTable(1));
      }, wait: 3800 },
      { line: [6], say: 'With groups, <code>findall</code> changes what it returns: one <b>tuple of groups</b> per match, not the whole text.', run: function (a) {
        gDate(a, 1, 2, RX.card('findall → list of tuples', RX.py(RX.findall(G_M[1]))));
      }, wait: 3800 },
      { line: [7, 8], say: '<code>(?P&lt;name&gt;...)</code> gives a group a <b>name</b>. Python spells it with a P; JavaScript and .NET write <code>(?&lt;name&gt;...)</code>.', run: function (a) {
        gDate(a, 2, 1, gTable(2, true));
      }, wait: 4000 },
      { line: [9], say: '<code>groupdict()</code> returns the named groups as a dictionary, ready to save or turn into a date.', run: function (a) {
        gDate(a, 2, 1, gTable(2, true), G('dict'));
        G_NAMES.forEach(function (n, j) { a.send(G('row-c' + (G_M[2][0].gi[j][0] + 1)), G('dict'), G_M[2][0].g[j], 'ok'); });
      }, wait: 3800 },
      { line: [10, 11], say: '<code>|</code> means “or”. <code>(?:png|jpg)</code> groups the choice <b>without capturing</b>, so findall returns the whole file names. icon.PNG fails: matching is case-sensitive.', run: function (a) {
        gPaint(a, G('lbl frow pat out'));
        a.text(G('lbl'), 'File names'); a.text(G('pat'), RX.pyre(G_FRE[0]));
        RX.mark(a, G('frow'), G_F.length, RX.spans(G_FM[0]));
        a.text(G('out'), RX.card('findall → whole matches', RX.py(RX.findall(G_FM[0]))));
      }, wait: 4200 },
      { line: [12], say: 'Drop the <code>?:</code> and the group captures again. Now findall returns only the group: <code>' + RX.findall(G_FM[1]).join(', ') + '</code>. A classic surprise.', run: function (a) {
        gPaint(a, G('lbl frow pat out'));
        a.text(G('lbl'), 'File names'); a.text(G('pat'), RX.pyre(G_FRE[1]));
        RX.mark(a, G('frow'), G_F.length, RX.spans(G_FM[1], true));
        a.text(G('out'), RX.card('findall → group 1 only', RX.py(RX.findall(G_FM[1]))));
      }, wait: 4000 },
      { line: [13, 14], say: 'A <b>backreference</b> <code>\\1</code> matches the same text group 1 captured. It finds doubled words: ' + RX.texts(G_WM).join(', ') + '.', run: function (a) {
        gPaint(a, G('lbl wrow pat out'));
        a.text(G('lbl'), 'A sentence with typos'); a.text(G('pat'), RX.pyre(G_WRE));
        RX.mark(a, G('wrow'), G_W.length, RX.spans(G_WM, true));
        a.text(G('out'), RX.card('finditer → group(0)', RX.py(RX.texts(G_WM))));
      }, wait: 4000 },
      { say: 'Parentheses group, capture and name. Use <code>(?:...)</code> when you only need the grouping.', run: function (a) {
        gDate(a, 2, 1, gTable(2, true), G('dict moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Greedy vs lazy ======================= */
  var L = RX.pre('tregex-l-');
  var L_T = 'A <b>Sale</b> or <i>new</i>!';
  var L_N = L_T.length;
  var L_RE = [/<.+>/, /<.+?>/, /<[^>]+>/];
  var L_M = L_RE.map(function (re) { return RX.find(re, L_T); });
  var L_LT = L_T.indexOf('<'), L_GT = L_T.lastIndexOf('>');
  RX.same([L_N, RX.texts(L_M[0]), RX.texts(L_M[1]), RX.texts(L_M[2]), L_LT, L_GT],
    [28, ['<b>Sale</b> or <i>new</i>'], ['<b>', '</b>', '<i>', '</i>'], ['<b>', '</b>', '<i>', '</i>'], 2, 26], 'greedy-lazy');
  var lPaint = RX.paint(L('lbl row cur pat out tips moral'));
  var lOut = function (k, head, tone) { return RX.card(head, RX.py(RX.texts(L_M[k]))); };
  var lShow = function (a, k, sp, head, curAt, extra) {
    lPaint(a, L('lbl row pat out') + (curAt >= 0 ? ' ' + L('cur') : '') + (extra ? ' ' + extra : ''));
    a.text(L('pat'), RX.pyre(L_RE[k]));
    RX.mark(a, L('row'), L_N, sp);
    if (curAt >= 0) a.move(L('cur'), cx(curAt), 126);
    a.text(L('out'), head);
  };

  S.push({
    level: 'mid', id: 'greedy-lazy', title: 'Greedy vs Lazy', pillar: 'Matching', file: 'tags.py',
    tag: 'A greedy quantifier grabs <b>as much as it can</b> and gives back only when forced. Add <b>?</b> to make it lazy: <b>as little as it can</b>.',
    code: String.raw`import re
html = 'A <b>Sale</b> or <i>new</i>!'
re.findall(r'<.+>', html)     # greedy
# ['<b>Sale</b> or <i>new</i>']
re.findall(r'<.+?>', html)    # lazy
# ['<b>', '</b>', '<i>', '</i>']
re.findall(r'<[^>]+>', html)  # no > inside
# lazy forms: *?  +?  ??  {2,5}?
# real HTML: use an HTML parser`,
    html:
      I(L('pat'), X0, 18, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(L('lbl'), X0, 66, 'Goal: pull out each HTML tag', { cls: 'label hidden' }) +
      RX.row(L('row'), X0, 88, L_T, { cw: CW }) +
      I(L('cur'), cx(0), 126, '▲', { w: CW, cls: 'tregex-caret hidden' }) +
      I(L('out'), X0, 160, '', { w: 400, cls: 'card blue hidden' }) +
      I(L('tips'), 480, 160, '<div class="hd">Lazy forms</div>' +
        '<div class="field"><i>*?  +?</i><b>as few as possible</b></div>' +
        '<div class="field"><i>??  {2,5}?</i><b>prefer the smaller count</b></div>' +
        '<div class="tregex-small">For real HTML, use a parser such as Python\'s html.parser. Regex cannot follow nested tags reliably.</div>',
        { w: 280, cls: 'card green hidden' }) +
      RX.moral(L('moral'), 392, 'Greedy takes the most · lazy takes the least · a narrow class needs neither'),
    steps: [
      { line: [0, 1], say: 'We want each tag: <code>&lt;b&gt;</code>, <code>&lt;/b&gt;</code> and so on. A first try: <code>&lt;.+&gt;</code>, “a &lt;, some characters, a &gt;”.', run: function (a) {
        lShow(a, 0, [], RX.card('Goal', '4 tags'), -1);
      }, wait: 3600 },
      { line: [2], say: '<code>&lt;</code> matches at position ' + L_LT + '. Then <code>.+</code> is <b>greedy</b>: it runs all the way to the end of the text.', run: function (a) {
        lShow(a, 0, [[L_LT, L_LT + 1, 'tregex-m'], [L_LT + 1, L_N, 'tregex-g1']], RX.card('Engine', '.+ took ' + (L_N - L_LT - 1) + ' characters'), L_N - 1);
      }, wait: 3800 },
      { line: [2], say: 'Now <code>&gt;</code> has nothing left to match. The engine <b>backtracks</b>: <code>.+</code> gives back one character at a time until a &gt; follows.', run: function (a) {
        lShow(a, 0, [[L_LT, L_LT + 1, 'tregex-m'], [L_LT + 1, L_GT, 'tregex-g1'], [L_GT, L_GT + 1, 'tregex-m'], [L_GT + 1, L_N, 'tregex-x']],
          RX.card('Engine', 'gave back ' + (L_N - L_GT - 1) + ' character, found &gt;'), L_GT);
      }, wait: 4000 },
      { line: [2, 3], say: 'Result: <b>one</b> match from the first &lt; to the <b>last</b> &gt;. Greedy did exactly what we asked, not what we wanted.', run: function (a) {
        lShow(a, 0, RX.spans(L_M[0], false, 'tregex-x'), lOut(0, 'findall → 1 match (too much)'), -1);
      }, wait: 3800 },
      { line: [4], say: 'Lazy <code>.+?</code> takes <b>one</b> character, then tries <code>&gt;</code>; if that fails it takes one more. After <code>b</code> the &gt; fits: <code>&lt;b&gt;</code>.', run: function (a) {
        lShow(a, 1, [[L_M[1][0].s, L_M[1][0].s + 1, 'tregex-m'], [L_M[1][0].s + 1, L_M[1][0].e - 1, 'tregex-g1'], [L_M[1][0].e - 1, L_M[1][0].e, 'tregex-m']],
          RX.card('Engine', 'first match: ' + RX.esc(L_M[1][0].t)), L_M[1][0].e - 1);
      }, wait: 4000 },
      { line: [4, 5], say: 'The search goes on from there and finds all ' + L_M[1].length + ' tags.', run: function (a) {
        lShow(a, 1, RX.spans(L_M[1]), lOut(1, 'findall → ' + L_M[1].length + ' matches'), -1);
      }, wait: 3200 },
      { line: [6], say: 'Often better: say what may <b>not</b> appear. <code>[^&gt;]+</code> can never run past a &gt;, so there is nothing to give back. Same answer, less work.', run: function (a) {
        lShow(a, 2, RX.spans(L_M[2]), lOut(2, 'findall → ' + L_M[2].length + ' matches'), -1);
      }, wait: 4000 },
      { line: [7, 8], say: 'Every quantifier has a lazy form. And for real web pages, use an HTML parser: tags can nest, and attributes can contain &gt;.', run: function (a) {
        lShow(a, 2, RX.spans(L_M[2]), lOut(2, 'findall → ' + L_M[2].length + ' matches'), -1, L('tips'));
      }, wait: 4000 },
      { say: 'Greedy grabs the most, lazy the least. A narrow class often makes both unnecessary.', run: function (a) {
        lShow(a, 2, RX.spans(L_M[2]), lOut(2, 'findall → ' + L_M[2].length + ' matches'), -1, L('tips moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'anchors-boundaries': {
      facts: [
        ['^ and $', 'Start and end of the text; with <code>re.M</code>, also the start and end of every line'],
        ['\\A and \\Z', 'Start and end of the whole text, whatever the flags (Python\'s \\Z is the very end)'],
        ['\\b and \\B', 'A word boundary, and any position that is not one'],
        ['re.fullmatch', 'Succeeds only if the pattern covers the entire string']
      ],
      pitfalls: [
        'Validating with <code>re.search(r\'\\d{4}\', s)</code>: it accepts 20261 and abc2026xyz.',
        'Forgetting that <code>$</code> also matches before a trailing newline, so <code>\'2026\\n\'</code> passes <code>^\\d{4}$</code>.',
        'Using <code>^</code> on multi-line text without <code>re.M</code> and wondering why only the first line matches.',
        'Expecting <code>\\b</code> to split Japanese words: there are no spaces, so every run of letters is one “word”.'
      ],
      uses: [
        'Whole-word search and replace, e.g. renaming a variable without touching longer names.',
        'Picking log lines that start with a level such as ERROR or WARN.',
        'Form validation with <code>fullmatch</code>.'
      ],
      interview: [
        { q: 'Why are anchors called zero-width?', a: 'They test a position and consume no characters, so the match text does not include them and the next token starts at the same place.' },
        { q: 'How do you match ERROR only at the start of each line?', a: '<code>re.findall(r\'^ERROR\', text, re.M)</code>. Without MULTILINE, ^ only matches at the very start of the text.' }
      ]
    },
    'groups-captures': {
      facts: [
        ['( ... )', 'Capturing group: groups tokens and remembers the text, numbered from 1 by its opening bracket'],
        ['(?: ... )', 'Non-capturing group: grouping only'],
        ['(?P&lt;name&gt; ... )', 'Named group in Python; read with <code>m[\'name\']</code> or <code>groupdict()</code>'],
        ['\\1 / (?P=name)', 'Backreference: the same text a group already captured']
      ],
      pitfalls: [
        'Adding a capturing group to a findall pattern and getting only the group back instead of the whole match.',
        'Writing <code>a|b c</code> and expecting <code>(a|b) c</code>: alternation has the lowest priority.',
        'Counting groups wrong after editing a pattern; named groups avoid that.',
        'Using <code>\\1</code> in a normal string, where it becomes the character with code 1. Use raw strings.'
      ],
      uses: [
        'Splitting a date, version number or address into parts.',
        'Extracting fields from log lines into a dict, then a DataFrame.',
        'Finding doubled words or repeated characters in text checks.'
      ],
      interview: [
        { q: 'When would you use (?:...) instead of (...)?', a: 'When you need grouping for a quantifier or alternation but do not need the value. It keeps group numbers stable and findall output simple.' },
        { q: 'What does re.findall return when the pattern has two groups?', a: 'A list of tuples, one tuple of the two group values per match.' }
      ]
    },
    'greedy-lazy': {
      facts: [
        ['Greedy', '<code>* + ? {n,m}</code> take as many as possible, then backtrack'],
        ['Lazy', '<code>*? +? ?? {n,m}?</code> take as few as possible, then grow'],
        ['Negated class', '<code>[^&gt;]+</code> stops at the first &gt; without any backtracking'],
        ['Same result?', 'Lazy and greedy can find the same match; they differ in where the engine tries first']
      ],
      pitfalls: [
        '<code>&lt;.*&gt;</code> on a line with two tags swallows everything between them.',
        'Using lazy <code>.*?</code> everywhere: it can still be slow, and a precise class is clearer.',
        'Assuming lazy means “shortest match in the text”: the engine still returns the leftmost match.',
        'Parsing nested HTML or JSON with regex instead of a parser.'
      ],
      uses: [
        'Pulling quoted strings out of a line with <code>"[^"]*"</code>.',
        'Stripping simple markup from short, trusted text.',
        'Grabbing the text between two known markers with <code>START(.*?)END</code>.'
      ],
      interview: [
        { q: 'What does <.+> return on "<a><b>"?', a: 'One match, <code>&lt;a&gt;&lt;b&gt;</code>: the greedy .+ runs to the end and backtracks only to the last &gt;.' },
        { q: 'Why prefer [^"]* over .*? for quoted strings?', a: 'It states exactly what is allowed, cannot cross the closing quote and avoids backtracking, so it is clearer and usually faster.' }
      ]
    }
  });
})();
