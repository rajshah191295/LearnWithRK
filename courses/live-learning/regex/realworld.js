/* Regular Expressions track: Real world lessons (level 'pro'): parsing logs in an incident, Japanese form
 * data (full-width digits, NFKC, katakana), validation trade-offs on a client project.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every result on stage comes from running the real pattern (helpers: window.TREGEX from core.js) and is
 * checked against the expected answer, so a drift throws. Every step paints its full end state.
 * Hoshizora Mart, Minato Denki and Kumo Travel are fictional companies; every log line and id is made up.
 * Every class and id starts with tregex- (CSS: core.css + realworld.css). */
(function () {
  'use strict';
  var I = LL.item, RX = window.TREGEX;
  var S = [];
  var X0 = 40;
  var OK = '<span class="ok">✓</span>', NO = '<span class="no">✗</span>';
  var yn = function (v) { return v ? OK : NO; };
  var full = function (re, s) { return new RegExp('^(?:' + re.source + ')$', re.flags.replace(/[gd]/g, '')).exec(s); };
  /* table: cols = [[head, width]], rows = [[cell html]]; cell ids <id>-r<k>-c<j>, row ids <id>-r<k> */
  var tab = function (id, cols, rows) {
    return '<div class="tr th">' + cols.map(function (c) { return '<span class="td" style="width:' + c[1] + 'px">' + c[0] + '</span>'; }).join('') + '</div>' +
      rows.map(function (r, k) {
        return '<div class="tr" id="' + id + '-r' + k + '">' + r.map(function (v, j) {
          return '<span class="td" id="' + id + '-r' + k + '-c' + j + '" style="width:' + cols[j][1] + 'px">' + v + '</span>';
        }).join('') + '</div>';
      }).join('');
  };
  var setCol = function (a, id, n, j, vals) { for (var k = 0; k < n; k++) a.text(id + '-r' + k + '-c' + j, vals ? vals[k] : '·'); };
  var hot = function (a, id, n, flags) { for (var k = 0; k < n; k++) { a.rm(id + '-r' + k, 'hot'); if (flags && flags[k]) a.add(id + '-r' + k, 'hot'); } };

  /* ======================= 1. Parsing logs in an incident ======================= */
  var P = RX.pre('tregex-p-');
  var P_LOG = [
    '10.0.4.21 GET /cart 200 84ms',
    '10.0.4.37 POST /pay 503 2410ms',
    '10.0.4.21 GET /item/77 200 61ms',
    '10.0.4.52 POST /pay 503 2390ms',
    'healthcheck ok',
    '10.0.4.37 POST /pay 200 230ms',
    '10.0.4.60 POST /pay 504 3005ms'
  ];
  var P_RE = /^(?<ip>\S+) (?<verb>[A-Z]+) (?<path>\S+) (?<status>\d{3}) (?<ms>\d+)ms$/;
  var P_QRE = / 5\d\d /;
  var P_M = P_LOG.map(function (l) { return RX.find(P_RE, l); });
  var P_Q = P_LOG.map(function (l) { return RX.find(P_QRE, l); });
  var P_ROWS = [], P_BAD = [];
  P_M.forEach(function (m, k) { if (m.length) P_ROWS.push(m[0].g); else P_BAD.push(P_LOG[k]); });
  var P_ERR = P_ROWS.filter(function (r) { return r[3].charAt(0) === '5'; });
  var P_OKR = P_ROWS.filter(function (r) { return r[3].charAt(0) === '2'; });
  var P_BY = {};
  P_ERR.forEach(function (r) { P_BY[r[2]] = (P_BY[r[2]] || 0) + 1; });
  var avg = function (rs) { return Math.round(rs.reduce(function (s, r) { return s + Number(r[4]); }, 0) / rs.length); };
  var P_AERR = avg(P_ERR), P_AOK = avg(P_OKR);
  RX.same([P_ROWS.length, P_BAD, P_ERR.length, P_BY, P_AERR, P_AOK, P_Q.filter(function (q) { return q.length; }).length],
    [6, ['healthcheck ok'], 3, { '/pay': 3 }, 2602, 125, 3], 'log-parsing');
  var PCW = 11, PY = 80;
  var pTab = tab(P('t'), [['path', 100], ['status', 100], ['ms', 60]], P_ROWS.map(function (r) {
    return [r[2], r[3].charAt(0) === '5' ? '<span class="no">' + r[3] + '</span>' : r[3], r[4]];
  }));
  var pPaint = RX.paint(P('pat lbl alert t bad cnt find moral') + ' ' + P_LOG.map(function (l, k) { return P('l' + k); }).join(' '));
  var pRows = function () { return P_LOG.map(function (l, k) { return P('l' + k); }).join(' '); };
  var pMark = function (a, mode) {
    P_LOG.forEach(function (l, k) {
      var sp = [];
      if (mode === 'q') sp = RX.spans(P_Q[k]);
      if (mode === 'one' && k === 0) sp = RX.spans(P_M[k], true);
      if (mode === 'all') sp = P_M[k].length ? RX.spans(P_M[k], true) : [[0, l.length, 'tregex-x']];
      RX.mark(a, P('l' + k), l.length, sp);
    });
  };
  var pShow = function (a, mode, shown) {
    pPaint(a, P('lbl') + ' ' + pRows() + ' ' + shown);
    a.text(P('pat'), mode === 'q' ? RX.pyre(P_QRE) : RX.pyre(P_RE));
    pMark(a, mode);
  };

  S.push({
    level: 'pro', id: 'log-parsing', title: 'Parsing Logs During an Incident', pillar: 'Operations', file: 'triage.py',
    tag: 'At 02:10 JST checkout errors jump. A quick search finds the pattern; <b>named groups</b> turn raw lines into fields you can count.',
    code: String.raw`import re
from collections import Counter
LINE = re.compile(
    r'^(?P<ip>\S+) (?P<verb>[A-Z]+) '
    r'(?P<path>\S+) (?P<status>\d{3}) '
    r'(?P<ms>\d+)ms$')
rows, bad = [], []
for line in open('access.log'):
    m = LINE.match(line.rstrip('\n'))
    if m: rows.append(m.groupdict())
    else: bad.append(line)
errs = [r for r in rows
        if r['status'].startswith('5')]
Counter(r['path'] for r in errs)
# Counter({'/pay': 3})
len(bad)                 # 1 unparsed`,
    html:
      I(P('pat'), X0, 16, '', { cls: 'chip purple tregex-pat tregex-pat-sm hidden' }) +
      I(P('lbl'), X0, 56, 'access.log · Hoshizora Mart · ' + P_LOG.length + ' lines', { cls: 'label hidden' }) +
      P_LOG.map(function (l, k) { return RX.row(P('l' + k), X0, PY + k * 30, l, { cw: PCW, cls: 'sm' }); }).join('') +
      I(P('alert'), 430, 70, '<div class="hd">02:10 JST · alert</div>Checkout error rate is above 5%. You are on call. ' +
        'First question: <b>which requests fail, and how?</b>', { w: 330, cls: 'card red hidden' }) +
      I(P('t'), 430, 70, pTab, { w: 300, cls: 'card gray tregex-tab hidden' }) +
      I(P('bad'), X0, 304, '<div class="hd">Unparsed: ' + P_BAD.length + '</div>“' + P_BAD[0] + '” did not match. Count such lines; never drop them silently.',
        { w: 230, cls: 'card amber hidden' }) +
      I(P('cnt'), 285, 304, '<div class="hd">5xx by path</div>' + Object.keys(P_BY).map(function (k) {
        return '<div class="field"><i>' + k + '</i><b>' + P_BY[k] + ' of ' + P_ERR.length + '</b></div>';
      }).join(''), { w: 220, cls: 'card blue hidden' }) +
      I(P('find'), 520, 304, '<div class="hd">Finding</div>Every 5xx is POST /pay, at ' + P_AERR.toLocaleString('en-US') + ' ms on average vs ' + P_AOK +
        ' ms for 2xx. It looks like a timeout towards the payment service.', { w: 240, cls: 'card green hidden' }) +
      RX.moral(P('moral'), 400, 'Parse with named groups · count what did not match'),
    steps: [
      { line: [7], say: 'An alert at 02:10 JST: checkout errors are up at Hoshizora Mart, a fictional online shop. Here is a slice of the access log.', run: function (a) {
        pShow(a, 'none', P('alert'));
      }, wait: 3600 },
      { say: 'First, a quick search, like grep: <code> 5\\d\\d </code> finds the 5xx status codes. ' + P_Q.filter(function (q) { return q.length; }).length + ' lines hit. Useful, but we cannot count or sort them yet.', run: function (a) {
        pShow(a, 'q', P('pat alert'));
      }, wait: 4000 },
      { line: [2, 3, 4, 5], say: 'A full pattern with <b>named groups</b>, one per field: ip, verb, path, status, ms. Line 1 splits cleanly.', run: function (a) {
        pShow(a, 'one', P('pat alert'));
      }, wait: 4000 },
      { line: [7, 8, 9, 10], say: 'Run it on every line. ' + P_ROWS.length + ' lines parse; the health-check line does not fit the format (red).', run: function (a) {
        pShow(a, 'all', P('pat alert'));
      }, wait: 3800 },
      { line: [9], say: '<code>groupdict()</code> turns each line into a record. Now the log is a <b>table</b> we can filter and count.', run: function (a) {
        pShow(a, 'all', P('pat t'));
        if (!a.instant) a.send(P('l1'), P('t-r1'), 'groupdict()', 'ok');
      }, wait: 3800 },
      { line: [10, 15], say: 'Keep the lines that did not match and count them. If a deploy changes the log format, a silent drop would hide the problem.', run: function (a) {
        pShow(a, 'all', P('pat t bad'));
      }, wait: 4000 },
      { line: [11, 12, 13, 14], say: 'Filter the 5xx rows and count them by path: all ' + P_ERR.length + ' are <code>/pay</code>.', run: function (a) {
        pShow(a, 'all', P('pat t bad cnt'));
      }, wait: 3600 },
      { line: [11, 12], say: 'The failing calls take ' + P_AERR.toLocaleString('en-US') + ' ms on average, against ' + P_AOK + ' ms for the good ones. That points to a timeout towards the payment service: a lead, now confirm it in that service\'s metrics.', run: function (a) {
        pShow(a, 'all', P('pat t bad cnt find'));
      }, wait: 4600 },
      { say: 'Search to look around, parse to count. And always count what your pattern did not match.', run: function (a) {
        pShow(a, 'all', P('pat t moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Japanese form data ======================= */
  var J = RX.pre('tregex-j-');
  var J_IN = ['150-0001', '〒150-0001', '１５０－０００１', '1500001', '150ー0001'];
  var J_N = J_IN.length;
  /* Python's \d also matches full-width digits; emulate that for the patterns that use \d */
  var pyD = function (re) { return new RegExp(re.source.replace(/\\d/g, '[0-9０-９]'), re.flags); };
  var J_NAIVE = /\d{3}-\d{4}/, J_BETTER = /〒?(\d{3})-?(\d{4})/, J_ZIP = /〒?([0-9]{3})[-ー‐−]?([0-9]{4})/;
  var J_NORM = J_IN.map(function (s) { return s.normalize('NFKC'); });
  var J_R1 = J_IN.map(function (s) { return !!full(pyD(J_NAIVE), s); });
  var J_R2 = J_NORM.map(function (s) { return !!full(pyD(J_BETTER), s); });
  var J_R3 = J_NORM.map(function (s) { return full(J_ZIP, s); });
  var J_OUT = J_R3.map(function (m) { return m ? m[1] + '-' + m[2] : '—'; });
  var J_KT = 'ミナト電機 サポート窓口';
  var J_KRE = /[ァ-ヶー]+/;
  var J_KM = RX.find(J_KRE, J_KT);
  RX.same([J_NORM, J_R1, J_R2, J_OUT, RX.texts(J_KM), !!full(pyD(/\d+/), '１５０')],
    [['150-0001', '〒150-0001', '150-0001', '1500001', '150ー0001'], [true, false, false, false, false], [true, true, true, true, false],
      ['150-0001', '150-0001', '150-0001', '150-0001', '150-0001'], ['ミナト', 'サポート'], true], 'japanese-text');
  var J_COLS = [['typed', 150], ['NFKC', 120], ['naive', 66], ['better', 66], ['final', 66], ['stored', 110]];
  var jTab = tab(J('t'), J_COLS, J_IN.map(function (s) { return [s, '·', '·', '·', '·', '·']; }));
  var jPaint = RX.paint(J('pat t ctx trap klbl krow uni moral'));
  var jShow = function (a, upTo, pat, shown) {
    jPaint(a, J('t pat') + (shown ? ' ' + shown : ''));
    a.text(J('pat'), pat);
    setCol(a, J('t'), J_N, 1, upTo >= 2 ? J_NORM : null);
    setCol(a, J('t'), J_N, 2, upTo >= 1 ? J_R1.map(yn) : null);
    setCol(a, J('t'), J_N, 3, upTo >= 3 ? J_R2.map(yn) : null);
    setCol(a, J('t'), J_N, 4, upTo >= 4 ? J_R3.map(function (m) { return yn(!!m); }) : null);
    setCol(a, J('t'), J_N, 5, upTo >= 4 ? J_OUT : null);
    hot(a, J('t'), J_N, upTo === 1 ? J_R1.map(function (v) { return !v; }) : upTo === 3 ? J_R2.map(function (v) { return !v; }) : null);
  };

  S.push({
    level: 'pro', id: 'japanese-text', title: 'Regex for Japanese Form Data', pillar: 'Japan', file: 'postal.py',
    tag: 'Customers in Japan type postal codes in full-width, half-width, with 〒, without a hyphen. <b>Normalise first</b>, then match a small, explicit pattern.',
    code: String.raw`import re, unicodedata
codes = ['150-0001', '〒150-0001',
         '１５０－０００１', '1500001',
         '150ー0001']
naive = r'\d{3}-\d{4}'
[re.fullmatch(naive, c) for c in codes]
re.fullmatch(r'\d+', '１５０')  # matches!
norm = [unicodedata.normalize('NFKC', c)
        for c in codes]
BETTER = r'〒?(\d{3})-?(\d{4})'
ZIP = r'〒?([0-9]{3})[-ー‐−]?([0-9]{4})'
for c in norm:
    m = re.fullmatch(ZIP, c)
    print(f'{m[1]}-{m[2]}')   # 150-0001
name = 'ミナト電機 サポート窓口'
re.findall(r'[ァ-ヶー]+', name)
# ['ミナト', 'サポート']`,
    html:
      I(J('pat'), X0, 16, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(J('t'), X0, 66, jTab, { w: 620, cls: 'card gray tregex-tab tregex-jt hidden' }) +
      I(J('ctx'), X0, 290, '<div class="hd">Minato Denki · web form</div>The same postal code, typed five ways by real customers. ' +
        'The database should store one form: <b>150-0001</b>.', { w: 720, cls: 'card blue hidden' }) +
      I(J('trap'), X0, 290, '<div class="hd">Trap: \\d is Unicode in Python 3</div><b>re.fullmatch(r\'\\d+\', \'１５０\')</b> matches. ' +
        'So \\d lets full-width digits into your data. Write [0-9] or pass re.ASCII when you mean 0-9 only.', { w: 720, cls: 'card amber hidden' }) +
      I(J('klbl'), X0, 278, 'Katakana in a company name', { cls: 'label hidden' }) +
      RX.row(J('krow'), X0, 300, J_KT, { cw: 24, cls: 'jp' }) +
      I(J('uni'), 380, 280, '<div class="hd">Script ranges</div>Katakana [ァ-ヶー], hiragana [ぁ-ゖ]. ' +
        'Python\'s re has no \\p{...} classes; the third-party regex module adds them, such as \\p{Katakana} and \\p{Han}.', { w: 380, cls: 'card green hidden' }) +
      RX.moral(J('moral'), 404, 'Normalise first (NFKC), then match a small, explicit pattern'),
    steps: [
      { line: [1, 2, 3], say: 'Minato Denki, a fictional electronics maker, collects postal codes on a web form. Customers type the same code in five different ways.', run: function (a) {
        jShow(a, 0, 'fullmatch', J('ctx'));
      }, wait: 4000 },
      { line: [4, 5], say: 'The naive pattern <code>\\d{3}-\\d{4}</code> with fullmatch accepts only the first one. The 〒 mark, the full-width hyphen and the missing hyphen all fail.', run: function (a) {
        jShow(a, 1, RX.pyre(J_NAIVE));
      }, wait: 4200 },
      { line: [6], say: 'A trap: in Python 3, <code>\\d</code> matches <b>any</b> Unicode digit, including full-width １５０. Without care, mixed digit widths reach your database.', run: function (a) {
        jShow(a, 1, RX.pyre(J_NAIVE), J('trap'));
      }, wait: 4200 },
      { line: [7, 8], say: '<b>NFKC normalisation</b> turns full-width digits and the full-width hyphen into plain ASCII. The 〒 mark and the long-vowel mark ー stay as they are.', run: function (a) {
        jShow(a, 2, 'unicodedata.normalize(\'NFKC\', c)');
      }, wait: 4400 },
      { line: [9], say: 'On the normalised text, an optional 〒 and an optional hyphen make four of five pass. The last one used ー, the katakana long-vowel mark, which looks like a dash.', run: function (a) {
        jShow(a, 3, RX.pyre(J_BETTER));
      }, wait: 4600 },
      { line: [10, 11, 12, 13], say: 'The final pattern accepts the dash look-alikes and uses <code>[0-9]</code> to be explicit. Every row passes, and the groups rebuild one clean form: 150-0001.', run: function (a) {
        jShow(a, 4, RX.pyre(J_ZIP));
      }, wait: 4600 },
      { line: [14, 15, 16], say: 'Unicode ranges pick out a script. <code>[ァ-ヶー]+</code> finds the katakana runs in a company name.', run: function (a) {
        jShow(a, 4, RX.pyre(J_KRE), J('klbl krow'));
        RX.mark(a, J('krow'), Array.from(J_KT).length, RX.spans(J_KM));
      }, wait: 3800 },
      { line: [15], say: 'Python\'s built-in re has no <code>\\p{Katakana}</code>. Use ranges, or the third-party <code>regex</code> module when you need script classes.', run: function (a) {
        jShow(a, 4, RX.pyre(J_KRE), J('klbl krow uni'));
        RX.mark(a, J('krow'), Array.from(J_KT).length, RX.spans(J_KM));
      }, wait: 4200 },
      { say: 'Japanese input needs a normalisation step before any pattern. Then keep the pattern small and explicit.', run: function (a) {
        jShow(a, 4, RX.pyre(J_ZIP), J('moral'));
        RX.mark(a, J('krow'), Array.from(J_KT).length, []);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Validation trade-offs ======================= */
  var V = RX.pre('tregex-v-');
  var V_IN = ['KT-204816', 'kt-204816', 'XKT-2048160', 'KT-20481', ' KT-204816 '];
  var V_N = V_IN.length;
  var V_LOOSE = /KT-\d{6}/, V_STRICT = /KT-[0-9]{6}/;
  var V_R1 = V_IN.map(function (s) { return V_LOOSE.test(s); });
  var V_R2 = V_IN.map(function (s) { return !!full(V_STRICT, s.trim().toUpperCase()); });
  var V_EMAIL = /[^@\s]+@[^@\s]+\.[^@\s]+/;
  var V_EIN = ['yui@example.jp', 'yui@@example.jp', 'yui example.jp', 'yui@localhost'];
  var V_ER = V_EIN.map(function (s) { return !!full(V_EMAIL, s); });
  var V_D = '2026-02-30';
  var V_DM = !!full(/\d{4}-\d{2}-\d{2}/, V_D);
  var V_DAYS = new Date(2026, 2, 0).getDate();
  var V_DOK = Number(V_D.slice(8)) <= V_DAYS;
  RX.same([V_R1, V_R2, V_ER, V_DM, V_DAYS, V_DOK],
    [[true, false, true, false, true], [true, true, false, false, true], [true, false, false, false], true, 28, false], 'validation-tradeoffs');
  var vis = function (s) { return RX.esc(s).replace(/ /g, '<span class="tregex-dot">·</span>'); };
  var vTab = tab(V('t'), [['input', 150], ['loose', 80], ['strict', 80]], V_IN.map(function (s) { return [vis(s), '·', '·']; }));
  var vPaint = RX.paint(V('pat t ctx why email date parse tests moral'));
  var vShow = function (a, upTo, pat, shown) {
    vPaint(a, V('t pat') + (shown ? ' ' + shown : ''));
    a.text(V('pat'), pat);
    setCol(a, V('t'), V_N, 1, upTo >= 1 ? V_R1.map(yn) : null);
    setCol(a, V('t'), V_N, 2, upTo >= 2 ? V_R2.map(yn) : null);
    hot(a, V('t'), V_N, upTo === 1 ? [false, false, true, false, false] : null);
  };

  S.push({
    level: 'pro', id: 'validation-tradeoffs', title: 'Validation Trade-offs on a Client Project', pillar: 'Judgement', file: 'validate.py',
    tag: 'A pattern that <b>finds</b> is not a pattern that <b>validates</b>. Anchor it, normalise the input, and know when a parser or a real check does the job better.',
    code: String.raw`import re
from datetime import datetime
ids = ['KT-204816', 'kt-204816',
       'XKT-2048160', 'KT-20481',
       ' KT-204816 ']
def loose(s):                 # a bug
    return re.search(r'KT-\d{6}', s)
def strict(s):
    s = s.strip().upper()
    return re.fullmatch(r'KT-[0-9]{6}', s)
EMAIL = r'[^@\s]+@[^@\s]+\.[^@\s]+'
re.fullmatch(EMAIL, 'yui@example.jp')
d = '2026-02-30'
re.fullmatch(r'\d{4}-\d{2}-\d{2}', d)  # ok
datetime.strptime(d, '%Y-%m-%d')
# ValueError: no 30 February
# keep good and bad examples as tests`,
    html:
      I(V('pat'), 450, 16, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(V('t'), X0, 16, vTab, { w: 360, cls: 'card gray tregex-tab hidden' }) +
      I(V('ctx'), 450, 70, '<div class="hd">Kumo Travel · booking form</div>The client says: order ids look like <b>KT-</b> plus six digits. ' +
        'Support staff paste them from e-mails, so expect spaces and lowercase.', { w: 310, cls: 'card blue hidden' }) +
      I(V('why'), 450, 70, '<div class="hd">Why the bug?</div><b>re.search</b> finds the pattern <b>anywhere</b>, so XKT-2048160 contains a valid-looking id. ' +
        'Validation needs <b>re.fullmatch</b>, after strip() and upper().', { w: 310, cls: 'card red hidden' }) +
      I(V('email'), X0, 222, '<div class="hd">E-mail: keep it loose</div>' +
        V_EIN.map(function (s, k) { return '<div class="field tregex-tight"><i>' + s + '</i><b>' + yn(V_ER[k]) + '</b></div>'; }).join(''),
        { w: 350, cls: 'card purple hidden' }) +
      I(V('date'), 410, 222, '<div class="hd">Shape is not meaning</div>' +
        '<div class="field"><i>regex ' + V_D + '</i><b>' + yn(V_DM) + '</b></div>' +
        '<div class="field"><i>strptime ' + V_D + '</i><b>' + yn(V_DOK) + '</b></div>' +
        '<div class="tregex-small">February 2026 has ' + V_DAYS + ' days. The regex checks digits; datetime checks the calendar.</div>', { w: 350, cls: 'card amber hidden' }) +
      I(V('parse'), 450, 70, '<div class="hd">Use a parser instead</div>' +
        '<div class="field"><i>HTML</i><b>html.parser</b></div><div class="field"><i>JSON</i><b>json</b></div>' +
        '<div class="field"><i>CSV</i><b>csv</b></div><div class="field"><i>dates</i><b>datetime</b></div>', { w: 310, cls: 'card green hidden' }) +
      I(V('tests'), X0, 222, '<div class="hd">Lock it in with tests</div>Keep every example from this table, good and bad, in a test list (for example pytest.mark.parametrize). ' +
        'When someone “improves” the pattern later, the tests show exactly what changed.', { w: 720, cls: 'card blue hidden' }) +
      RX.moral(V('moral'), 400, 'Validate with fullmatch · normalise first · check meaning with real code'),
    steps: [
      { line: [2, 3, 4], say: 'Kumo Travel, a fictional client, needs its booking form to check order ids: KT- plus six digits. Five realistic inputs.', run: function (a) {
        vShow(a, 0, 'KT- + 6 digits', V('ctx'));
      }, wait: 3800 },
      { line: [5, 6], say: 'The first version uses <code>re.search</code>. It accepts XKT-2048160, which has seven digits and an extra X. A real bug that passed review.', run: function (a) {
        vShow(a, 1, RX.pyre(V_LOOSE), V('ctx'));
      }, wait: 4200 },
      { line: [6], say: '<code>search</code> looks <b>anywhere</b> in the string, so any text that <b>contains</b> a valid id passes. Validation must cover the whole value.', run: function (a) {
        vShow(a, 1, RX.pyre(V_LOOSE), V('why'));
      }, wait: 4000 },
      { line: [7, 8, 9], say: 'The fix: strip spaces, upper-case, then <code>fullmatch</code>. The pasted id with spaces and the lowercase one pass; the two wrong ids fail.', run: function (a) {
        vShow(a, 2, RX.pyre(V_STRICT), V('why'));
      }, wait: 4200 },
      { line: [10, 11], say: 'For e-mail, do not try to write the full standard as a regex. Check the rough shape, then send a confirmation mail: the only real proof.', run: function (a) {
        vShow(a, 2, RX.pyre(V_EMAIL), V('why email'));
      }, wait: 4200 },
      { line: [12, 13, 14, 15], say: 'A regex checks <b>shape</b>, not <b>meaning</b>. 2026-02-30 has the right digits, but datetime rejects it: February 2026 has ' + V_DAYS + ' days.', run: function (a) {
        vShow(a, 2, RX.pyre(V_STRICT), V('why email date'));
      }, wait: 4400 },
      { line: [14], say: 'For structured formats, a parser is safer than any pattern: html.parser, json, csv and datetime handle the edge cases for you.', run: function (a) {
        vShow(a, 2, RX.pyre(V_STRICT), V('parse email date'));
      }, wait: 4000 },
      { line: [16], say: 'Turn every example into a test. When the pattern changes later, the tests show what started or stopped matching.', run: function (a) {
        vShow(a, 2, RX.pyre(V_STRICT), V('parse tests'));
      }, wait: 4000 },
      { say: 'Anchor validation with fullmatch, normalise first, and let real code check meaning.', run: function (a) {
        vShow(a, 2, RX.pyre(V_STRICT), V('parse moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'log-parsing': {
      facts: [
        ['re.compile', 'Compile once outside the loop; the module also caches recent patterns, but explicit is clearer'],
        ['groupdict()', 'Named groups → a dict per line, ready for csv, JSON or pandas'],
        ['Non-matches', 'Count and sample lines that fail the pattern; a format change shows up there first'],
        ['Structured logs', 'If you own the service, log JSON so nobody needs a regex later']
      ],
      pitfalls: [
        'Using <code>.*</code> between fields: it can swallow the next field when a path contains spaces.',
        'Dropping unparsed lines silently, so a new log format looks like a drop in traffic.',
        'Matching status codes with <code>5\\d\\d</code> without spaces or boundaries, which also hits numbers like 1503 ms.',
        'Treating one slice of a log as proof; confirm a lead with metrics before acting.'
      ],
      uses: [
        'Incident triage: which endpoint, which status, since when.',
        'Turning web server or application logs into a table for a postmortem.',
        'Log pipelines whose parsers are named-group regexes, such as Fluent Bit\'s regex parser.'
      ],
      interview: [
        { q: 'How would you parse an access log in Python?', a: 'Compile a pattern with one named group per field, call match() on each line, collect groupdict() results, and keep a count of lines that did not match.' },
        { q: 'Why count lines that do not match?', a: 'They reveal format changes, truncated lines and attacks. Without the count, missing data looks like normal data.' }
      ]
    },
    'japanese-text': {
      facts: [
        ['NFKC', '<code>unicodedata.normalize(\'NFKC\', s)</code> maps full-width ASCII to half-width and half-width katakana to full-width'],
        ['\\d in Python 3', 'Matches any Unicode decimal digit for str patterns; use [0-9] or re.ASCII for 0-9 only'],
        ['Look-alikes', 'ー (long-vowel mark), ‐ (hyphen), − (minus) and - (hyphen-minus) are different characters'],
        ['Script classes', 'Built-in re: ranges such as [ァ-ヶー]; the third-party regex module: \\p{Katakana}, \\p{Han}']
      ],
      pitfalls: [
        'Validating before normalising, so a full-width code is rejected or, with \\d, stored as full-width.',
        'Assuming NFKC fixes every dash: ー is a letter (the long-vowel mark), not a dash, and it stays.',
        'Using \\b on Japanese text: without spaces, it does not find word edges. Use a tokenizer such as MeCab or Sudachi for words.',
        'Normalising names or addresses blindly: NFKC can change characters people care about, so keep the original too.'
      ],
      uses: [
        'Cleaning postal codes, phone numbers and member numbers from Japanese web forms.',
        'Extracting katakana product names from catalogue text.',
        'Matching kana-only fields such as フリガナ (name readings).'
      ],
      interview: [
        { q: 'A Japanese form receives "１５０－０００１". How do you validate it?', a: 'Normalise with NFKC to get "150-0001", then fullmatch an explicit pattern such as <code>〒?([0-9]{3})-?([0-9]{4})</code> and store the canonical form built from the groups.' },
        { q: 'Why might \\d accept input you did not expect?', a: 'In Python 3, \\d on str patterns matches all Unicode decimal digits, such as full-width digits. Use [0-9] or the re.ASCII flag.' }
      ]
    },
    'validation-tradeoffs': {
      facts: [
        ['search vs fullmatch', 'search finds a match anywhere; fullmatch requires the whole string'],
        ['$ vs \\Z', '$ also matches before a trailing newline; fullmatch and \\Z do not'],
        ['Shape vs meaning', 'A regex checks characters; a date, checksum or existence check needs real code'],
        ['Test lists', 'Good and bad examples in a parametrized test document what the pattern means']
      ],
      pitfalls: [
        'Validating with search or match and forgetting the end of the string.',
        'Writing a giant e-mail regex that rejects real addresses.',
        'Checking a date with a regex only, so 2026-02-30 gets in.',
        'Validating only in the browser: always repeat the check on the server.'
      ],
      uses: [
        'Form validation for ids, codes and phone numbers.',
        'Input checks at API boundaries before data reaches a database.',
        'Data quality rules in ETL jobs that flag malformed values.'
      ],
      interview: [
        { q: 'Why is re.search a bad choice for validation?', a: 'It succeeds if the pattern appears anywhere, so "XKT-2048160" passes a KT-\\d{6} check. Use re.fullmatch so the whole value must fit.' },
        { q: 'How do you validate e-mail addresses in practice?', a: 'A loose shape check (something@something.something), then a confirmation e-mail. Only delivery proves the address works.' }
      ]
    }
  });
})();
