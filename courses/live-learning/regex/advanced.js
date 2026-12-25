/* Regular Expressions track: Advanced lessons (level 'adv'): lookaround, catastrophic backtracking,
 * substitution / split / flags. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Matches and outputs on stage come from running the real pattern (helpers: window.TREGEX from core.js)
 * and are checked against the expected answer, so a drift throws. Every step paints its full end state.
 * Every class and id starts with tregex- (CSS: core.css + advanced.css). */
(function () {
  'use strict';
  var I = LL.item, RX = window.TREGEX;
  var S = [];
  var CW = 18, X0 = 40;
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* ======================= 1. Lookahead and lookbehind ======================= */
  var K = RX.pre('tregex-k-');
  var K_T = 'Pay $40 now, $125 later, 300 pts';
  var K_N = K_T.length;
  var K_RE = [/\d+/, /(?<=\$)\d+/, /\d+(?= pts)/, /(?<!\$)\b\d+/];
  var K_M = K_RE.map(function (re) { return RX.find(re, K_T); });
  RX.same([K_N].concat(K_M.map(RX.texts)), [32, ['40', '125', '300'], ['40', '125'], ['300'], ['300']], 'lookaround');
  /* the text each lookaround inspects (shown dashed, not part of the match) */
  var K_LOOK = [[], K_M[1].map(function (m) { return [m.s - 1, m.s, 'tregex-look', false]; }),
    K_M[2].map(function (m) { return [m.e, m.e + 4, 'tregex-look', false]; }), K_M[3].map(function (m) { return [m.s - 1, m.s, 'tregex-look', false]; })];
  var K_PW = ['sakura2026', 'Sakura2026', 'Sakura!', 'MINATO88'];
  var K_PRE = /^(?=.*\d)(?=.*[A-Z]).{8,}$/;
  var K_CHK = K_PW.map(function (p) { return [/\d/.test(p), /[A-Z]/.test(p), p.length >= 8, K_PRE.test(p)]; });
  var K_NUM = 1234567, K_COM = String(K_NUM).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  RX.same([K_CHK, K_COM], [[[true, false, true, false], [true, true, true, true], [false, true, false, false], [true, true, true, true]], '1,234,567'], 'lookaround-pw');
  var K_COLS = [['input', 150], ['digit?', 90], ['A-Z?', 90], ['8+ chars?', 110], ['match', 90]];
  var kTab = '<div class="tr th">' + K_COLS.map(function (c) { return '<span class="td" style="width:' + c[1] + 'px">' + c[0] + '</span>'; }).join('') + '</div>' +
    K_PW.map(function (p, r) {
      return '<div class="tr" id="' + K('pw-r' + r) + '"><span class="td" style="width:150px">' + p + '</span>' +
        [1, 2, 3, 4].map(function (j) { return '<span class="td" id="' + K('pw-r' + r + '-c' + j) + '" style="width:' + K_COLS[j][1] + 'px">·</span>'; }).join('') + '</div>';
    }).join('');
  var kPaint = RX.paint(K('lbl row pat out forms pw com moral'));
  var kRow = function (a, k, extra) {
    kPaint(a, K('lbl row pat out') + (extra ? ' ' + extra : ''));
    a.text(K('pat'), RX.pyre(K_RE[k]));
    RX.mark(a, K('row'), K_N, RX.spans(K_M[k]).concat(K_LOOK[k]));
    a.text(K('out'), RX.card('findall → ' + K_M[k].length + (K_M[k].length === 1 ? ' match' : ' matches'), RX.py(RX.texts(K_M[k]))));
  };
  var kPw = function (a, filled, extra) {
    kPaint(a, K('pat pw') + (extra ? ' ' + extra : ''));
    a.text(K('pat'), RX.pyre(K_PRE));
    K_PW.forEach(function (p, r) {
      [1, 2, 3, 4].forEach(function (j) {
        var v = K_CHK[r][j - 1];
        a.text(K('pw-r' + r + '-c' + j), filled ? (v ? '<span class="ok">✓</span>' : '<span class="no">✗</span>') : '·');
      });
      a.rm(K('pw-r' + r), 'hot');
      if (filled && !K_CHK[r][3]) a.add(K('pw-r' + r), 'hot');
    });
  };

  S.push({
    level: 'adv', id: 'lookaround', title: 'Lookahead and Lookbehind', pillar: 'Context', file: 'lookaround.py',
    tag: 'Lookarounds <b>check the text next to</b> a match without including it. They are zero-width, like anchors, but you choose the test.',
    code: String.raw`import re
t = 'Pay $40 now, $125 later, 300 pts'
re.findall(r'\d+', t)           # all 3
re.findall(r'(?<=\$)\d+', t)    # after $
re.findall(r'\d+(?= pts)', t)   # pts next
re.findall(r'(?<!\$)\b\d+', t)  # no $
# lookarounds test, but do not consume
PW = r'^(?=.*\d)(?=.*[A-Z]).{8,}$'
re.match(PW, 'Sakura2026')      # match
re.sub(r'\B(?=(\d{3})+(?!\d))', ',',
       '1234567')       # '1,234,567'
# Python: lookbehind must be fixed width`,
    html:
      I(K('pat'), X0, 18, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(K('lbl'), X0, 66, 'Input text · ' + K_N + ' characters', { cls: 'label hidden' }) +
      RX.row(K('row'), X0, 88, K_T, { cw: CW }) +
      I(K('out'), X0, 160, '', { w: 330, cls: 'card blue hidden' }) +
      I(K('forms'), 400, 160, '<div class="hd">Four lookarounds</div>' +
        '<div class="field"><i>(?=x)</i><b>x comes next</b></div><div class="field"><i>(?!x)</i><b>x does not come next</b></div>' +
        '<div class="field"><i>(?&lt;=x)</i><b>x comes before</b></div><div class="field"><i>(?&lt;!x)</i><b>x does not come before</b></div>',
        { w: 360, cls: 'card green hidden' }) +
      I(K('pw'), X0, 80, kTab, { w: 530, cls: 'card gray tregex-tab hidden' }) +
      I(K('com'), X0, 268, '<div class="hd">Thousands separators with a lookahead</div>' +
        '<div class="tregex-code">' + K_NUM + ' → <b>' + K_COM + '</b></div>' +
        '<div class="tregex-small">\\B(?=(\\d{3})+(?!\\d)) matches the empty spots inside the number that have a multiple of 3 digits after them. ' +
        'Python needs a fixed-width lookbehind; lookaheads may be any length.</div>', { w: 720, cls: 'card purple hidden' }) +
      RX.moral(K('moral'), 392, 'Lookarounds check the neighbours · the match stays clean'),
    steps: [
      { line: [1, 2], say: 'Three numbers. <code>\\d+</code> finds them all, but we want only the <b>prices</b>: the numbers that follow a $.', run: function (a) {
        kRow(a, 0);
      }, wait: 3400 },
      { line: [3], say: 'A <b>lookbehind</b> <code>(?&lt;=\\$)</code> checks that a $ comes just before. The $ is checked (dashed) but is <b>not part of the match</b>.', run: function (a) {
        kRow(a, 1);
      }, wait: 4000 },
      { line: [4], say: 'A <b>lookahead</b> <code>(?= pts)</code> checks what comes next: only 300 is followed by “ pts”.', run: function (a) {
        kRow(a, 2);
      }, wait: 3600 },
      { line: [5], say: 'The negative form <code>(?&lt;!\\$)</code> means “no $ before”. The <code>\\b</code> stops it from matching the 25 inside 125.', run: function (a) {
        kRow(a, 3);
      }, wait: 4000 },
      { line: [6], say: 'There are four forms: ahead or behind, positive or negative. All of them are <b>zero-width</b>: they test, then the engine stays where it was.', run: function (a) {
        kRow(a, 3, K('forms'));
      }, wait: 4000 },
      { line: [7], say: 'Because they do not move, several lookaheads at <code>^</code> can each test the <b>whole</b> string: here “has a digit” and “has a capital”, then 8 or more characters.', run: function (a) {
        kPw(a, false);
      }, wait: 4200 },
      { line: [7, 8], say: 'Only Sakura2026 and MINATO88 pass all three checks. Each lookahead is an independent rule, which is easy to read and extend.', run: function (a) {
        kPw(a, true);
      }, wait: 4000 },
      { line: [9, 10, 11], say: 'Lookarounds can also find <b>empty positions</b>: re.sub puts a comma wherever a multiple of three digits follows.', run: function (a) {
        kPw(a, true, K('com'));
      }, wait: 4200 },
      { say: 'Use a lookaround when the context decides the match, but should not end up in the result.', run: function (a) {
        kRow(a, 1, K('forms moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Catastrophic backtracking ======================= */
  var B = RX.pre('tregex-bt-');
  var B_T = 'aaaa!';
  var B_BAD = /^(a+)+$/, B_GOOD = /^a+$/;
  /* every way (a+)+ can split n a's, in the order a backtracking engine tries them (longest first) */
  var splits = function (n) {
    if (!n) return [[]];
    var out = [];
    for (var k = n; k >= 1; k--) splits(n - k).forEach(function (rest) { out.push([k].concat(rest)); });
    return out;
  };
  var B_SP = splits(4);
  var B_GROW = [4, 10, 20, 30].map(function (n) { return [n, Math.pow(2, n - 1)]; });
  if (B_SP.length !== 8 || splits(10).length !== 512 || B_BAD.test(B_T) || B_GOOD.test(B_T) ||
    B_GROW.map(function (g) { return g[1]; }).join() !== '8,512,524288,536870912') throw new Error('catastrophic-backtracking: data');
  var spText = function (sp) { return sp.map(function (k) { return '(' + new Array(k + 1).join('a') + ')'; }).join(''); };
  var BW = 36;
  var bPaint = RX.paint(B('pat lbl row grow redos fix fix2 moral') + ' ' + B_SP.map(function (s, k) { return B('c' + k); }).join(' '));
  var bChips = function (a, n) {
    B_SP.forEach(function (sp, k) { if (k < n) a.show(B('c' + k)); });
  };
  var bRow = function (a, sp) { RX.mark(a, B('row'), B_T.length, sp); };
  var growMax = Math.log(B_GROW[B_GROW.length - 1][1]);

  S.push({
    level: 'adv', id: 'catastrophic-backtracking', title: 'Catastrophic Backtracking', pillar: 'Performance', file: 'redos.py',
    tag: 'A pattern with <b>nested quantifiers</b> can match the same text in a huge number of ways. When the match fails, the engine tries them all.',
    code: String.raw`import re
bad = re.compile(r'^(a+)+$')   # nested +
s = 'aaaa!'                    # almost
bad.match(s)     # None, after 8 splits
# 'a' * 30 + '!' -> 2**29 splits to try
good = re.compile(r'^a+$')     # one +
good.match(s)    # None, in one pass
# Python 3.11+: no giving back
re.compile(r'^(?>a+)+$')       # atomic
re.compile(r'^a++$')           # possessive`,
    html:
      I(B('pat'), X0, 18, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(B('lbl'), X0, 70, 'Input: 4 a\'s and a !', { cls: 'label hidden' }) +
      RX.row(B('row'), X0, 92, B_T, { cw: BW }) +
      B_SP.map(function (sp, k) {
        return I(B('c' + k), 250 + (k % 3) * 172, 62 + Math.floor(k / 3) * 38, spText(sp) + ' ✗', { cls: 'chip red hidden' });
      }).join('') +
      I(B('grow'), X0, 190, '<div class="hd">Splits to try for n a\'s + “!”</div>' +
        B_GROW.map(function (g) {
          return '<div class="tregex-grow"><span class="tregex-gn">n = ' + g[0] + '</span><span class="tregex-gb" style="width:' +
            Math.max(4, Math.round(200 * Math.log(g[1]) / growMax)) + 'px"></span><b>' + comma(g[1]) + '</b></div>';
        }).join('') + '<div class="tregex-small">Bars on a log scale: each extra a doubles the work.</div>', { w: 400, cls: 'card red hidden' }) +
      I(B('redos'), 470, 190, '<div class="hd">ReDoS</div>A visitor sends 30 a\'s and a !. One request can keep a server worker busy for minutes: a <b>regular-expression denial of service</b>.',
        { w: 290, cls: 'card amber hidden' }) +
      I(B('fix'), 470, 190, '<div class="hd">Fix 1: one quantifier</div><b>^a+$</b> matches the same strings, but there is only one way to match, so it fails after one pass.',
        { w: 290, cls: 'card green hidden' }) +
      I(B('fix2'), X0, 190, '<div class="hd">Fix 2: tools</div>Atomic groups <b>(?&gt;...)</b> and possessive <b>++ *+</b> (Python 3.11+) never give back. ' +
        'Also limit input length, and run patterns that users write in an engine with a linear-time guarantee, such as RE2.', { w: 400, cls: 'card blue hidden' }) +
      RX.moral(B('moral'), 400, 'Never nest quantifiers that can match the same text'),
    steps: [
      { line: [1, 2], say: '<code>^(a+)+$</code> reads as “one or more groups of a\'s, to the end”. It looks harmless. The text is four a\'s and a <b>!</b>.', run: function (a) {
        bPaint(a, B('pat lbl row')); a.text(B('pat'), RX.pyre(B_BAD)); bRow(a, []);
      }, wait: 3600 },
      { line: [3], say: 'First try: the group takes all four a\'s. Then <code>$</code> meets the ! and fails.', run: function (a) {
        bPaint(a, B('pat lbl row c0')); a.text(B('pat'), RX.pyre(B_BAD));
        bRow(a, [[0, 4, 'tregex-g1'], [4, 5, 'tregex-x']]);
      }, wait: 3400 },
      { line: [3], say: 'So it <b>backtracks</b>: the inner <code>a+</code> gives back one a, and the outer <code>+</code> starts a second group. Still the !. Then it splits another way…', run: function (a) {
        bPaint(a, B('pat lbl row')); a.text(B('pat'), RX.pyre(B_BAD)); bChips(a, 4);
        bRow(a, [[0, 2, 'tregex-g1'], [2, 4, 'tregex-g2'], [4, 5, 'tregex-x']]);
      }, wait: 4000 },
      { line: [3], say: 'Four a\'s can be split into groups in <b>' + B_SP.length + '</b> ways, and every split fails at the same !. Only then does it answer None.', run: function (a) {
        bPaint(a, B('pat lbl row')); a.text(B('pat'), RX.pyre(B_BAD)); bChips(a, B_SP.length);
        bRow(a, [[0, 1, 'tregex-g1'], [1, 2, 'tregex-g2'], [2, 3, 'tregex-g3'], [3, 4, 'tregex-g1'], [4, 5, 'tregex-x']]);
      }, wait: 4000 },
      { line: [4], say: 'n a\'s give 2<sup>n-1</sup> splits. At 30 a\'s that is ' + comma(B_GROW[3][1]) + ' splits for one short string.', run: function (a) {
        bPaint(a, B('pat lbl row grow')); a.text(B('pat'), RX.pyre(B_BAD)); bChips(a, B_SP.length);
        bRow(a, [[4, 5, 'tregex-x']]);
      }, wait: 4200 },
      { line: [4], say: 'If users can send that input, one request can tie up a worker. This is called <b>ReDoS</b>, and real outages have started with a single bad pattern.', run: function (a) {
        bPaint(a, B('pat lbl row grow redos')); a.text(B('pat'), RX.pyre(B_BAD)); bChips(a, B_SP.length);
        bRow(a, [[4, 5, 'tregex-x']]);
      }, wait: 4200 },
      { line: [5, 6], say: 'Fix 1: remove the nesting. <code>^a+$</code> accepts exactly the same strings, but there is only one way to match, so it fails fast.', run: function (a) {
        bPaint(a, B('pat lbl row grow fix')); a.text(B('pat'), RX.pyre(B_GOOD));
        bRow(a, [[0, 4, 'tregex-g2'], [4, 5, 'tregex-x']]);
      }, wait: 4000 },
      { line: [7, 8, 9], say: 'Fix 2: atomic groups and possessive quantifiers (Python 3.11+) never give characters back. Also cap the input length, and use a linear-time engine such as RE2 for patterns users write.', run: function (a) {
        bPaint(a, B('pat lbl row fix fix2')); a.text(B('pat'), RX.pyre(B_GOOD));
        bRow(a, [[0, 4, 'tregex-g2'], [4, 5, 'tregex-x']]);
      }, wait: 4600 },
      { say: 'Watch for a quantifier inside a quantifier. Make each character matchable in only one way.', run: function (a) {
        bPaint(a, B('pat lbl row fix fix2 moral')); a.text(B('pat'), RX.pyre(B_GOOD));
        bRow(a, [[0, 4, 'tregex-g2'], [4, 5, 'tregex-x']]);
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Substitute, split, flags ======================= */
  var U = RX.pre('tregex-u-');
  var U_T = 'Due 12/25/2026, paid 01/08/2027';
  var U_RE = new RegExp('(\\d{2})/(\\d{2})/(\\d{4})');
  var U_NRE = new RegExp('(?<m>\\d{2})/(?<d>\\d{2})/(?<y>\\d{4})');
  var U_MS = RX.find(U_RE, U_T);
  /* build the output and remember where each group lands (year = group 3, month = 1, day = 2) */
  var U_OUT = '', U_SP = [], at = 0;
  U_MS.forEach(function (m) {
    U_OUT += U_T.slice(at, m.s);
    [3, 1, 2].forEach(function (g, j) {
      if (j) U_OUT += '-';
      U_SP.push([U_OUT.length, U_OUT.length + m.g[g - 1].length, 'tregex-g' + g, false]);
      U_OUT += m.g[g - 1];
    });
    at = m.e;
  });
  U_OUT += U_T.slice(at);
  var U_C = 'Card 9000-1234-5678-4242';
  var U_CRE = /\d{4}-(?=\d)/;
  var U_COUT = U_C.replace(new RegExp(U_CRE.source, 'g'), '****-');
  var U_ITEMS = 'tea, rice;miso;  nori', U_SPLIT = U_ITEMS.split(/[,;]\s*/);
  var U_ONE = U_T.replace(U_RE, '$3-$1-$2');
  RX.same([U_OUT, U_T.replace(new RegExp(U_RE.source, 'g'), '$3-$1-$2'), U_T.replace(new RegExp(U_NRE.source, 'g'), '$<y>-$<m>-$<d>'), U_COUT, U_SPLIT, U_ONE],
    ['Due 2026-12-25, paid 2027-01-08', 'Due 2026-12-25, paid 2027-01-08', 'Due 2026-12-25, paid 2027-01-08', 'Card ****-****-****-4242',
      ['tea', 'rice', 'miso', 'nori'], 'Due 2026-12-25, paid 01/08/2027'], 'sub-split-flags');
  var U_CM = RX.find(U_CRE, U_C);
  var uPaint = RX.paint(U('pat tpl lbl row lbl2 out crow cout split verbose comp moral'));
  var uDate = function (a, named, outOn, extra) {
    uPaint(a, U('pat lbl row') + (outOn ? ' ' + U('tpl lbl2 out') : '') + (extra ? ' ' + extra : ''));
    a.text(U('pat'), RX.pyre(named ? U_NRE : U_RE));
    a.text(U('tpl'), RX.esc(named ? "→ r'\\g<y>-\\g<m>-\\g<d>'" : "→ r'\\3-\\1-\\2'"));
    a.text(U('lbl'), 'Input'); a.text(U('lbl2'), 'Output of re.sub');
    RX.mark(a, U('row'), U_T.length, RX.spans(U_MS, true));
    RX.mark(a, U('out'), U_OUT.length, U_SP);
  };
  var uCard = function (a, extra) {
    uPaint(a, U('pat tpl lbl crow lbl2 cout') + (extra ? ' ' + extra : ''));
    a.text(U('pat'), RX.pyre(U_CRE)); a.text(U('tpl'), RX.esc("→ '****-'"));
    a.text(U('lbl'), 'Input'); a.text(U('lbl2'), 'Output of re.sub');
    RX.mark(a, U('crow'), U_C.length, RX.spans(U_CM).concat(U_CM.map(function (m) { return [m.e, m.e + 1, 'tregex-look', false]; })));
    RX.mark(a, U('cout'), U_COUT.length, U_CM.map(function (m) { return [m.s, m.e]; }));
  };

  S.push({
    level: 'adv', id: 'sub-split-flags', title: 'Substitute, Split and Flags', pillar: 'Transform', file: 'rewrite.py',
    tag: '<b>re.sub</b> rewrites every match, reusing the groups it captured. <b>re.split</b> cuts on a pattern, and <b>flags</b> change how the pattern reads.',
    code: String.raw`import re
t = 'Due 12/25/2026, paid 01/08/2027'
US = r'(\d{2})/(\d{2})/(\d{4})'
re.sub(US, r'\3-\1-\2', t)
# 'Due 2026-12-25, paid 2027-01-08'
NM = (r'(?P<m>\d{2})/(?P<d>\d{2})/'
      r'(?P<y>\d{4})')
re.sub(NM, r'\g<y>-\g<m>-\g<d>', t)
c = 'Card 9000-1234-5678-4242'
re.sub(r'\d{4}-(?=\d)', '****-', c)
items = 'tea, rice;miso;  nori'
re.split(r'[,;]\s*', items)
p = re.compile(r'''
  (\d{2}) / (\d{2}) / (\d{4})  # MM/DD/YYYY
  ''', re.VERBOSE)
p.sub(r'\3-\1-\2', t, count=1)  # 1st only`,
    html:
      I(U('pat'), X0, 18, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(U('tpl'), 250, 134, '', { cls: 'chip green hidden' }) +
      I(U('lbl'), X0, 70, 'Input', { cls: 'label hidden' }) +
      RX.row(U('row'), X0, 92, U_T, { cw: CW }) +
      RX.row(U('crow'), X0, 92, U_C, { cw: CW }) +
      I(U('lbl2'), X0, 144, 'Output of re.sub', { cls: 'label hidden' }) +
      RX.row(U('out'), X0, 166, U_OUT, { cw: CW }) +
      RX.row(U('cout'), X0, 166, U_COUT, { cw: CW }) +
      I(U('split'), X0, 226, '<div class="hd">re.split(r\'[,;]\\s*\', items)</div><div class="tregex-code">' + RX.py(U_SPLIT) + '</div>' +
        '<div class="tregex-small">Cut at a comma or semicolon plus any spaces after it.</div>', { w: 340, cls: 'card blue hidden' }) +
      I(U('verbose'), 420, 226, '<div class="hd">re.VERBOSE</div>Spaces are ignored and # starts a comment, so a long pattern can be laid out and explained line by line.' +
        '<div class="tregex-small">Also common: re.I (ignore case), re.M (multiline), re.S (dot matches newline).</div>', { w: 340, cls: 'card purple hidden' }) +
      I(U('comp'), X0, 226, '<div class="hd">re.compile + count</div>Compile once, reuse many times. <b>count=1</b> replaces only the first match:' +
        '<div class="tregex-code">' + U_ONE + '</div>', { w: 340, cls: 'card green hidden' }) +
      RX.moral(U('moral'), 392, 'Capture once, rearrange in the replacement'),
    steps: [
      { line: [1, 2], say: 'US-style dates, month first. Three groups capture the month, the day and the year.', run: function (a) {
        uDate(a, false, false);
      }, wait: 3400 },
      { line: [3], say: 'The replacement <code>\\3-\\1-\\2</code> writes group 3, a dash, group 1, a dash, group 2. The same pieces come out in a new order.', run: function (a) {
        uDate(a, false, true);
        if (!a.instant) U_MS[0].gi.forEach(function (g, j) { a.send(U('row-c' + g[0]), U('out-c' + U_SP[[1, 2, 0][j]][0]), U_MS[0].g[j]); });
      }, wait: 4000 },
      { line: [3, 4], say: 're.sub rewrites <b>every</b> match and leaves the rest of the text alone. Both dates are now ISO 8601: year-month-day.', run: function (a) {
        uDate(a, false, true);
      }, wait: 3600 },
      { line: [5, 6, 7], say: 'With named groups the replacement says what it means: <code>\\g&lt;y&gt;-\\g&lt;m&gt;-\\g&lt;d&gt;</code>. Same output, easier to review.', run: function (a) {
        uDate(a, true, true);
      }, wait: 4000 },
      { line: [8, 9], say: 'Masking a card number: replace each block of four digits that has <b>more digits after it</b> (a lookahead). The last block survives.', run: function (a) {
        uCard(a);
      }, wait: 4000 },
      { line: [10, 11], say: '<code>re.split</code> cuts wherever the pattern matches, here a comma or semicolon plus any spaces, even when the input is messy.', run: function (a) {
        uCard(a, U('split'));
      }, wait: 3800 },
      { line: [12, 13, 14], say: '<code>re.VERBOSE</code> ignores spaces and allows comments, so a long pattern can be read like code.', run: function (a) {
        uCard(a, U('split verbose'));
      }, wait: 3800 },
      { line: [15], say: 'Compile a pattern you use often. <code>count=1</code> limits re.sub to the first match.', run: function (a) {
        uDate(a, false, true, U('comp verbose'));
      }, wait: 3800 },
      { say: 'Capture the parts once; the replacement can reorder, rename and mask them.', run: function (a) {
        uDate(a, true, true, U('comp verbose moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lookaround': {
      facts: [
        ['(?=...) / (?!...)', 'Positive / negative lookahead: tests the text to the right'],
        ['(?&lt;=...) / (?&lt;!...)', 'Positive / negative lookbehind: tests the text to the left'],
        ['Zero-width', 'A lookaround consumes nothing, so the match text excludes it'],
        ['Fixed width', 'Python\'s re needs lookbehind patterns of a fixed length; the third-party regex module and JavaScript allow variable length']
      ],
      pitfalls: [
        'Writing <code>(?&lt;=\\$\\s*)</code> in Python: variable-width lookbehind raises an error.',
        'Forgetting a boundary, so <code>(?&lt;!\\$)\\d+</code> still matches the tail of $125.',
        'Packing a dozen password rules into one pattern; separate checks give clearer error messages.',
        'Using lookarounds where a capturing group would be simpler.'
      ],
      uses: [
        'Taking a price without its currency sign.',
        'Password and code rules: “must contain a digit” as a lookahead.',
        'Inserting separators at computed positions with re.sub.'
      ],
      interview: [
        { q: 'How is (?<=\\$)\\d+ different from \\$(\\d+)?', a: 'Both find the digits after $. The lookbehind leaves $ out of the match itself; the group version includes $ in group 0 and puts the digits in group 1.' },
        { q: 'Why do several lookaheads at ^ work for password rules?', a: 'Each lookahead tests from the same position without moving, so each can scan the whole string for its own condition.' }
      ]
    },
    'catastrophic-backtracking': {
      facts: [
        ['Backtracking engine', 'Python re, Java, JavaScript, .NET and PCRE try alternatives one by one and back up on failure'],
        ['Danger shape', 'Nested or overlapping quantifiers: <code>(a+)+</code>, <code>(\\w|\\d)+</code>, <code>(.*a){10}</code>'],
        ['ReDoS', 'Denial of service by input that makes a pattern run for a very long time'],
        ['Linear-time engines', 'RE2 and Rust\'s regex crate avoid backtracking, at the cost of features such as backreferences']
      ],
      pitfalls: [
        'Testing a pattern only on inputs that match. The slow case is the near miss that fails at the end.',
        'Accepting regex patterns from users and running them with no time or length limit.',
        'Writing <code>(.*,)*</code> style patterns to parse CSV-like text.',
        'Assuming a timeout exists: Python\'s re has no built-in timeout.'
      ],
      uses: [
        'Code review: flag nested quantifiers in validation and WAF rules.',
        'Security testing: send long near-miss strings to input validators.',
        'Choosing RE2 (for example the google-re2 package) when users supply the patterns.'
      ],
      interview: [
        { q: 'Why is ^(a+)+$ slow on "aaaa…a!"?', a: 'The a\'s can be divided between the inner and outer quantifier in 2<sup>n-1</sup> ways. The final ! makes every way fail, and a backtracking engine tries them all before giving up.' },
        { q: 'How do you fix catastrophic backtracking?', a: 'Rewrite so each character can be matched only one way (remove nesting, use precise classes), use atomic groups or possessive quantifiers, limit input length, or switch to a linear-time engine.' }
      ]
    },
    'sub-split-flags': {
      facts: [
        ['re.sub(p, repl, s)', 'Replace every match; repl can use \\1 or \\g&lt;name&gt;, or be a function that gets the match'],
        ['re.subn', 'Like sub, but also returns how many replacements were made'],
        ['re.split', 'Split on matches; capturing groups in the pattern are kept in the result'],
        ['Flags', 're.I ignore case · re.M multiline · re.S dot matches newline · re.X verbose · re.A ASCII']
      ],
      pitfalls: [
        'Writing the replacement as <code>\'\\1\'</code> without r: Python turns \\1 into the character with code 1.',
        'Using \\10 and meaning group 1 followed by 0; write <code>\\g&lt;1&gt;0</code>.',
        'Putting flags in the wrong argument: <code>re.sub(p, r, s, re.I)</code> sets count, not flags. Use <code>flags=re.I</code>.',
        'Forgetting that a capturing group in re.split adds the separators to the list.'
      ],
      uses: [
        'Normalising dates, phone numbers and IDs before loading data.',
        'Masking personal data in logs before they leave the server.',
        'Splitting free-text tag lists typed by users.'
      ],
      interview: [
        { q: 'How do you call a function for each match in re.sub?', a: 'Pass a function as repl: it receives the match object and returns the replacement string, e.g. <code>re.sub(r\'\\d+\', lambda m: str(int(m[0]) * 2), s)</code>.' },
        { q: 'What is wrong with re.sub(p, r, s, re.IGNORECASE)?', a: 'The fourth positional argument is count, so the flag value is used as a count. Pass it as <code>flags=re.IGNORECASE</code>.' }
      ]
    }
  });
})();
