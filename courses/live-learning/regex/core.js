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
    level: 'core', id: 'regex-literals', title: 'Patterns and the Scanning Engine', pillar: 'Basics', file: 'first_match.py',
    tag: 'A regex is a small pattern the engine slides along the text. <b>Letters match themselves</b>; a few <b>metacharacters</b> mean something else.',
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
      I(A('lbl'), X0, 66, 'Input text · ' + A_N + ' characters', { cls: 'label hidden' }) +
      RX.row(A('row'), X0, 88, A_T, { cw: CW }) +
      I(A('cur'), cx(0), 126, '▲', { w: CW, cls: 'tregex-caret hidden' }) +
      I(A('out'), X0, 150, '', { w: 340, cls: 'card blue hidden' }) +
      I(A('meta'), 420, 150, '<div class="hd">14 metacharacters</div><div class="tregex-chips">' +
        A_META.map(function (c) { return '<span class="chip amber">' + esc(c) + '</span>'; }).join('') + '</div>' +
        '<div class="tregex-small">To match one literally, put <b>\\</b> in front, or call <b>re.escape()</b>.</div>',
        { w: 340, cls: 'card amber hidden' }) +
      I(A('raw'), X0, 310, '<div class="hd">Raw strings</div>In a normal Python string <b>\'\\b\'</b> is a backspace character. ' +
        'In <b>r\'\\b\'</b> the backslash reaches <b>re</b>, which reads it as a word boundary.', { w: 720, cls: 'card purple hidden' }) +
      RX.moral(A('moral'), 392, 'Letters match themselves · metacharacters need a backslash'),
    steps: [
      { line: [0, 1], say: 'A <b>regular expression</b> is a tiny pattern language. Python\'s <code>re</code> module slides a pattern along the text, one position at a time.', run: function (a) {
        aPaint(a, A('lbl row')); aMark(a, []);
      }, wait: 3400 },
      { line: [2], say: 'Pattern <code>Osaka</code>. At position 0 the engine compares <code>S</code> with <code>O</code>: no match, so it moves to position 1, 2, 3…', run: function (a) {
        aPaint(a, A('lbl row cur pat')); a.text(A('pat'), RX.pyre(A_RE1)); a.move(A('cur'), cx(0), 126);
        aMark(a, [[0, 1, 'tregex-x']]);
      }, wait: 3400 },
      { line: [2, 3], say: 'At position <b>' + A_M1[0].s + '</b> all five letters match. <code>re.search</code> stops at the <b>first</b> match and remembers where it is.', run: function (a) {
        aPaint(a, A('lbl row cur pat out')); a.text(A('pat'), RX.pyre(A_RE1)); a.move(A('cur'), cx(A_M1[0].s), 126);
        aMark(a, RX.spans(A_M1));
        a.text(A('out'), RX.card('re.search → match object', 'm.start() = ' + A_M1[0].s + '<br>m.group() = \'' + A_M1[0].t + '\''));
      }, wait: 3600 },
      { line: [4, 5], say: 'Now <code>v2.5</code>. The dot is special: it matches <b>any one character</b>, so <code>v2x5</code> matches too. <code>findall</code> returns every match.', run: function (a) {
        aPaint(a, A('lbl row pat out')); a.text(A('pat'), RX.pyre(A_RE2));
        aMark(a, RX.spans(A_M2));
        a.text(A('out'), RX.card('re.findall → ' + A_M2.length + ' matches', RX.py(RX.texts(A_M2))));
      }, wait: 3600 },
      { line: [4], say: 'Look at the third character of each match: a real dot, then an <code>x</code>. The dot accepted both.', run: function (a) {
        aPaint(a, A('lbl row pat out')); a.text(A('pat'), RX.pyre(A_RE2));
        aMark(a, RX.spans(A_M2).concat(A_M2.map(function (m) { return [m.s + 2, m.s + 3, 'tregex-hot', false]; })));
        a.text(A('out'), RX.card('re.findall → ' + A_M2.length + ' matches', RX.py(RX.texts(A_M2))));
      }, wait: 3200 },
      { line: [6, 7], say: 'A backslash <b>escapes</b> the dot: <code>\\.</code> means a real dot. Now only <code>v2.5</code> matches.', run: function (a) {
        aPaint(a, A('lbl row pat out')); a.text(A('pat'), RX.pyre(A_RE3));
        aMark(a, RX.spans(A_M3).concat([[A_M2[1].s, A_M2[1].e, 'tregex-x']]));
        a.text(A('out'), RX.card('re.findall → ' + A_M3.length + ' match', RX.py(RX.texts(A_M3))));
      }, wait: 3400 },
      { line: [8, 9], say: 'These 14 <b>metacharacters</b> have special meanings. Escape one with <code>\\</code>, or let <code>re.escape()</code> escape a whole string for you.', run: function (a) {
        aPaint(a, A('lbl row pat out meta')); a.text(A('pat'), RX.pyre(A_RE3));
        aMark(a, RX.spans(A_M3));
        a.text(A('out'), RX.card('re.findall → ' + A_M3.length + ' match', RX.py(RX.texts(A_M3))));
      }, wait: 3800 },
      { line: [10], say: 'Write patterns as <b>raw strings</b> <code>r\'...\'</code>. Then Python leaves every backslash alone and <code>re</code> sees exactly what you typed.', run: function (a) {
        aPaint(a, A('lbl row pat out meta raw')); a.text(A('pat'), RX.pyre(A_RE3));
        aMark(a, RX.spans(A_M3));
        a.text(A('out'), RX.card('re.findall → ' + A_M3.length + ' match', RX.py(RX.texts(A_M3))));
      }, wait: 3800 },
      { say: 'The engine tries the pattern at each position. Letters match themselves; escape the special characters.', run: function (a) {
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
    a.text(B('out'), RX.card(head, 'Matches: <b>' + B_CNT[k] + '</b><br>' + (B_CNT[k] <= 10 ? RX.py(RX.texts(B_M[k])) : 'every character')));
  };

  S.push({
    level: 'core', id: 'char-classes', title: 'Character Classes', pillar: 'Basics', file: 'classes.py',
    tag: 'Square brackets <b>[...]</b> match <b>one character</b> from a set. Shorthands like <b>\\d \\w \\s</b> name the common sets.',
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
      I(B('lbl'), X0, 66, 'Input text · ' + B_N + ' characters', { cls: 'label hidden' }) +
      RX.row(B('row'), X0, 88, B_T, { cw: CW }) +
      I(B('out'), X0, 140, '', { w: 330, cls: 'card blue hidden' }) +
      I(B('sh'), 400, 140, '<div class="hd">Shorthand classes</div>' +
        '<div class="field"><i>\\d</i><b>digit 0-9</b></div>' +
        '<div class="field"><i>\\w</i><b>letter, digit or _</b></div>' +
        '<div class="field"><i>\\s</i><b>space, tab, newline</b></div>' +
        '<div class="field"><i>\\D \\W \\S</i><b>the opposite</b></div>' +
        '<div class="tregex-small">In Python 3, \\d and \\w also accept non-ASCII digits and letters (such as １ or あ) unless you pass <b>re.ASCII</b>.</div>',
        { w: 360, cls: 'card green hidden' }) +
      RX.moral(B('moral'), 402, 'One class = one character from a set'),
    steps: [
      { line: [0, 1], say: 'A flight board line. A <b>character class</b> in square brackets matches exactly <b>one</b> character, chosen from a set.', run: function (a) {
        bPaint(a, B('lbl row')); bMark(a, -1);
      }, wait: 3200 },
      { line: [2], say: '<code>[AB]</code> means “one A or one B”. Classes are case-sensitive, so the lowercase letters are skipped.', run: function (a) {
        bShow(a, 0, 'findall → one char each');
      }, wait: 3400 },
      { line: [3], say: '<code>[aeiou]</code> finds each vowel on its own: ' + B_CNT[1] + ' separate one-character matches.', run: function (a) {
        bShow(a, 1, 'findall → one char each');
      }, wait: 3200 },
      { line: [4], say: 'A hyphen inside brackets makes a <b>range</b>: <code>[0-9]</code> is any digit. Each digit is its own match, so 12 gives two matches.', run: function (a) {
        bShow(a, 2, 'findall → one char each');
      }, wait: 3600 },
      { line: [5], say: 'A <code>^</code> right after <code>[</code> <b>negates</b> the set. <code>[^\\w\\s]</code> = not a word character and not a space: the punctuation.', run: function (a) {
        bShow(a, 3, 'findall → negated class');
      }, wait: 3600 },
      { line: [6, 7, 8], say: 'Common sets have <b>shorthands</b>. The capital letter is the opposite: <code>\\D</code> is any character that is not a digit.', run: function (a) {
        bShow(a, 3, 'findall → negated class', B('sh'));
      }, wait: 3800 },
      { line: [9], say: '<code>\\s</code> matches whitespace: here the ' + B_CNT[4] + ' spaces. It also covers tabs and newlines.', run: function (a) {
        bShow(a, 4, 'findall → whitespace', B('sh'));
      }, wait: 3200 },
      { line: [10], say: 'The dot is the widest class: any character except a newline. All ' + B_CNT[5] + ' characters match.', run: function (a) {
        bShow(a, 5, 'findall → any character', B('sh'));
      }, wait: 3200 },
      { say: 'Brackets pick one character from a set; ranges, negation and shorthands make sets short to write.', run: function (a) {
        bShow(a, 2, 'findall → one char each', B('sh moral'));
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
    a.text(C('out'), RX.card(head, 'Matches: <b>' + C_M[k].length + '</b><br>' + (C_M[k].length < 10 ? RX.py(RX.texts(C_M[k])) : 'one per digit')));
  };
  var cShowU = function (a, k, extra) {
    cPaint(a, C('lbl row lbl2 row2 pat out') + (extra ? ' ' + extra : ''));
    a.text(C('pat'), RX.pyre(C_URE[k]));
    RX.mark(a, C('row'), C_N, []); RX.mark(a, C('row2'), C_UN, RX.spans(C_UM[k]));
    a.text(C('out'), RX.card('findall', 'Matches: <b>' + C_UM[k].length + '</b><br>' + RX.py(RX.texts(C_UM[k]))));
  };

  S.push({
    level: 'core', id: 'quantifiers', title: 'Quantifiers: How Many?', pillar: 'Basics', file: 'repeat.py',
    tag: 'A quantifier after a token says <b>how many times</b> it may repeat: <b>? * + {n} {n,m}</b>. By default it takes as many as it can.',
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
      I(C('lbl'), X0, 66, 'Text 1', { cls: 'label hidden' }) +
      RX.row(C('row'), X0, 86, C_T, { cw: CW }) +
      I(C('lbl2'), X0, 130, 'Text 2', { cls: 'label hidden' }) +
      RX.row(C('row2'), X0, 150, C_U, { cw: CW }) +
      I(C('out'), X0, 200, '', { w: 330, cls: 'card blue hidden' }) +
      I(C('tab'), 400, 200, '<div class="hd">Quantifiers</div>' +
        '<div class="field tregex-tight"><i>?</i><b>0 or 1</b></div><div class="field tregex-tight"><i>*</i><b>0 or more</b></div>' +
        '<div class="field tregex-tight"><i>+</i><b>1 or more</b></div><div class="field tregex-tight"><i>{3}</i><b>exactly 3</b></div>' +
        '<div class="field tregex-tight"><i>{2,4}</i><b>2 to 4</b></div>', { w: 360, cls: 'card green hidden' }) +
      RX.moral(C('moral'), 408, 'A quantifier repeats the token just before it'),
    steps: [
      { line: [0, 1, 2], say: '<code>\\d</code> alone matches one digit, so 2026 comes back as four separate matches. That is rarely what we want.', run: function (a) {
        cShow(a, 0, 'findall → one digit each');
      }, wait: 3400 },
      { line: [3], say: '<code>+</code> means “one or more”. Now each run of digits is one match: ' + RX.texts(C_M[1]).join(', ') + '.', run: function (a) {
        cShow(a, 1, 'findall → whole numbers');
      }, wait: 3400 },
      { line: [4], say: '<code>{3}</code> means exactly three. Matches never overlap: 2026 gives 202 and leaves the 6; 12345 gives 123 and leaves 45.', run: function (a) {
        cShow(a, 2, 'findall → exactly three');
      }, wait: 4000 },
      { line: [5], say: '<code>{2,4}</code> allows two to four digits and is <b>greedy</b>: it takes four when it can. The 7 is too short; 12345 gives 1234.', run: function (a) {
        cShow(a, 3, 'findall → two to four');
      }, wait: 4000 },
      { line: [6, 7], say: 'A quantifier repeats only the token right before it. <code>u?</code> makes the u optional: both spellings match.', run: function (a) {
        cShowU(a, 0);
      }, wait: 3600 },
      { line: [8], say: '<code>o*</code> allows <b>zero</b> or more o\'s, so even <code>gal</code> matches.', run: function (a) {
        cShowU(a, 1);
      }, wait: 3200 },
      { line: [9], say: '<code>o+</code> needs at least one o, so <code>gal</code> drops out.', run: function (a) {
        cShowU(a, 2);
      }, wait: 3200 },
      { line: [3, 4, 5, 7, 8, 9], say: 'Five quantifiers cover almost every need. <code>{n,}</code> also works: n or more.', run: function (a) {
        cShowU(a, 2, C('tab'));
      }, wait: 3600 },
      { say: 'Put the quantifier right after the thing that repeats, and remember it is greedy by default.', run: function (a) {
        cShow(a, 1, 'findall → whole numbers', C('tab moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'regex-literals': {
      facts: [
        ['re.search', 'Scans the text and returns the first match object, or <code>None</code>'],
        ['re.match', 'Tries only at position 0 (the start of the text)'],
        ['re.findall', 'Returns a list of every non-overlapping match, left to right'],
        ['re.finditer', 'Like findall, but yields match objects with <code>.start()</code>, <code>.end()</code> and groups']
      ],
      pitfalls: [
        'Forgetting that <code>.</code> matches any character: <code>1.5</code> also matches <code>125</code>.',
        'Writing <code>\'\\d\'</code> without the <code>r</code> prefix. It often works by luck, but <code>\'\\b\'</code> silently becomes a backspace.',
        'Using <code>re.match</code> and expecting it to search the whole text: it only looks at the start.',
        'Building a pattern from user input without <code>re.escape()</code>, so a typed <code>+</code> or <code>(</code> breaks it.'
      ],
      uses: [
        'Searching logs and code with grep, ripgrep or an editor\'s find box.',
        'Checking that a string contains a version number, ticket id or error code.',
        'Search features that must treat the user\'s text literally (escape it first).'
      ],
      interview: [
        { q: 'What is the difference between re.search and re.match?', a: '<code>search</code> scans every position until it finds a match; <code>match</code> only tries at the start of the string. For a whole-string check, use <code>re.fullmatch</code>.' },
        { q: 'Why use raw strings for patterns?', a: 'Python processes backslash escapes in normal strings first. <code>r\'...\'</code> passes every backslash to the regex engine unchanged, so <code>\\b</code> stays a word boundary instead of a backspace.' }
      ]
    },
    'char-classes': {
      facts: [
        ['[abc]', 'One character: a, b or c'],
        ['[a-z0-9]', 'Ranges inside a class; combine as many as you like'],
        ['[^...]', 'Negated class: any one character not in the set (newlines included)'],
        ['\\d \\w \\s', 'Digit, word character, whitespace; \\D \\W \\S are their opposites']
      ],
      pitfalls: [
        'Putting a hyphen in the middle by mistake: <code>[a-z-_]</code> is fine, but <code>[+-.]</code> is a range from + to the dot.',
        'Assuming <code>\\d</code> means only 0-9 in Python 3: it also matches full-width and other Unicode digits. Use <code>[0-9]</code> or <code>re.ASCII</code>.',
        'Forgetting that most metacharacters are literal inside brackets: <code>[.]</code> is a real dot.',
        'Using <code>.</code> where a narrower class would be safer and faster.'
      ],
      uses: [
        'Validating a product code such as two letters and four digits.',
        'Stripping punctuation before counting words.',
        'Splitting text on any whitespace with <code>\\s+</code>.'
      ],
      interview: [
        { q: 'What does [^0-9] match?', a: 'Any single character that is not an ASCII digit, including letters, spaces, punctuation and newlines.' },
        { q: 'Is \\w the same as [A-Za-z0-9_] in Python?', a: 'Only with <code>re.ASCII</code>. For <code>str</code> patterns, Python 3 makes <code>\\w</code> Unicode-aware, so it also matches letters such as é or あ.' }
      ]
    },
    'quantifiers': {
      facts: [
        ['? * +', 'Zero or one; zero or more; one or more'],
        ['{n} {n,} {n,m}', 'Exactly n; n or more; between n and m'],
        ['Greedy', 'By default a quantifier takes as many repetitions as it can, then gives back if needed'],
        ['Scope', 'A quantifier applies to the one token before it: a char, a class or a group']
      ],
      pitfalls: [
        '<code>ab+</code> repeats only the b. Use a group, <code>(ab)+</code>, to repeat both.',
        '<code>\\d*</code> also matches the empty string, so findall returns many empty matches.',
        'Writing <code>{2, 4}</code> with a space: Python reads it as literal text, not a quantifier.',
        'Expecting <code>\\d{3}</code> to reject 12345: without anchors or boundaries it happily matches part of it.'
      ],
      uses: [
        'Postal codes, phone numbers and order ids with a fixed number of digits.',
        'Optional parts such as an optional plus sign or a plural s.',
        'Collapsing repeated spaces with <code>re.sub(r\' +\', \' \', text)</code>.'
      ],
      interview: [
        { q: 'What does \\d{2,4} return on "12345"?', a: '<code>1234</code>. The quantifier is greedy, so it takes four digits; the 5 left over is too short for another match.' },
        { q: 'Difference between * and +?', a: '<code>*</code> allows zero repetitions, so it can match nothing; <code>+</code> needs at least one.' }
      ]
    }
  });
})();
