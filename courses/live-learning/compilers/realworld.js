/* Compilers & How Code Runs track: Real-world lessons (level 'pro').
 * One running client story: Hoshizora Mart, a fictional supermarket chain in Japan, gets a small discount-rule
 * language so merchandisers can change campaigns without a software release. All people, companies, prices and
 * timings are fictional examples; numbers on stage are computed below, and a check throws if they drift.
 * Every step calls draw(a, k), which paints the full picture of step k. Every class and id starts with tcompilers-
 * (shared CSS in core.css, extras in realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var flat = function (list) { return [].concat.apply([], list.map(function (x) { return [].concat(x); })); };
  var paint = function (a, all, on) {
    on = flat(on);
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var wires = function (a, all, on) {
    on = flat(on);
    all.forEach(function (id) { if (on.indexOf(id) >= 0) { a.rm(id, 'hidden'); a.add(id, 'drawn'); } else a.rm(id, 'drawn'); });
  };
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var yen = function (n) { return '¥' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

  var S = [];

  /* ======================= 10. A discount rule language ======================= */
  var RD_RULES = [{ tests: [['total', '>=', 5000], ['member']], pct: 10 }, { tests: [['items', '>=', 3]], pct: 5 }];
  var RD_CARTS = [['A', 6200, true, 2], ['B', 4800, true, 3], ['C', 9000, false, 1], ['D', 5500, true, 4]];
  var rdMatch = function (rule, cart) {
    var v = { total: cart[1], member: cart[2], items: cart[3] };
    return rule.tests.every(function (t) { return t.length === 1 ? !!v[t[0]] : v[t[0]] >= t[2]; });
  };
  var RD_OUT = RD_CARTS.map(function (c) {
    var pcts = RD_RULES.filter(function (r) { return rdMatch(r, c); }).map(function (r) { return r.pct; });
    var best = pcts.length ? Math.max.apply(null, pcts) : 0;
    return { n: pcts.length, pct: best, off: Math.floor(c[1] * best / 100) };
  });
  if (RD_OUT.map(function (o) { return o.off; }).join() !== '620,240,0,550' || RD_OUT[3].n !== 2) throw new Error('rule-dsl: data');
  var RD_TEXT = ['when total >= 5000 and member: discount 10%', 'when items >= 3: discount 5%'];
  var rdNodes = [['and', 'and', 250, 150, 'purple', 0], ['ge', '>=', 165, 220, 'purple', 0], ['mem', 'member', 335, 220, 'blue', 1],
    ['tot', 'total', 115, 290, 'blue', 1], ['num', '5000', 215, 290, 'green', 1]];
  var rdEdges = [['and', 'ge'], ['and', 'mem'], ['ge', 'tot'], ['ge', 'num']];
  var rdAt = {}; rdNodes.forEach(function (n) { rdAt[n[0]] = n; });
  var rdN = rdNodes.map(function (n) { return 'tcompilers-rd-x' + n[0]; });
  var rdE = rdEdges.map(function (e) { return 'tcompilers-rd-x' + e[0] + '-' + e[1]; });
  var rdCart = range(4).map(function (i) { return 'tcompilers-rd-c' + i; });
  var RD_ALL = flat(['tcompilers-rd-ed', 'tcompilers-rd-eval', 'tcompilers-rd-gr', rdN, 'tcompilers-rd-pct', 'tcompilers-rd-err', 'tcompilers-rd-ch', rdCart, 'tcompilers-rd-n', 'tcompilers-rd-moral']);
  var RD_ST = [
    { n: ['gray', 'Today every campaign change is a ticket to IT and a release. The merchandisers want to edit rules like these themselves.'] },
    { ev: true, n: ['red', '<code>eval(rule_text)</code> would run <b>any Python</b> typed into the form, including code that reads files or deletes data. It is not an option.'] },
    { gr: true, n: ['blue', 'The language can say only what the grammar allows: three fields, comparisons with numbers, <code>and</code>, and a discount.'] },
    { gr: true, tree: true, n: ['purple', 'Rule 1 parses into a tree: an <code>and</code> of two tests, with the discount attached.'] },
    { gr: true, err: true, n: ['red', 'The checker knows the only allowed fields, so a typo is caught <b>when the rule is saved</b>, not during the sale.'] },
    { tree: true, carts: 3, n: ['green', 'Compiled rules are plain Python functions. Cart A gets 10% (' + yen(RD_OUT[0].off) + '), cart B 5% (' + yen(RD_OUT[1].off) + '), cart C nothing.'] },
    { tree: true, carts: 4, hotD: true, n: ['amber', 'Cart D matches <b>both</b> rules. The language needs a policy; the client chose “best discount wins”: 10%, ' + yen(RD_OUT[3].off) + '.'] },
    { carts: 4, gr: true, n: ['blue', 'Every rule change runs these <b>golden carts</b> in CI, and rule sets are versioned, so a bad change is visible and easy to roll back.'] },
    { carts: 4, gr: true, moral: true, n: ['green', 'No loops and no function calls: every rule finishes fast and can be explained to the person who wrote it.'] }
  ];
  var rdDraw = function (a, k) {
    var s = RD_ST[k], P = 'tcompilers-rd-';
    var on = [P + 'ed', P + 'n'];
    if (s.ev) on.push(P + 'eval');
    if (s.gr) on.push(P + 'gr');
    if (s.tree) on.push(rdN, P + 'pct');
    if (s.err) on.push(P + 'err');
    if (s.carts) on.push(P + 'ch', rdCart.slice(0, s.carts));
    if (s.moral) on.push(P + 'moral');
    paint(a, RD_ALL, on);
    wires(a, rdE, s.tree ? rdE : []);
    rdCart.forEach(function (id, i) { a.rm(id, 'tcompilers-on'); if (s.hotD && i === 3) a.add(id, 'tcompilers-on'); });
    tone(a, P + 'n', s.n[0]); a.text(P + 'nt', s.n[1]);
  };
  S.push({
    level: 'pro', id: 'rule-dsl', title: 'Client Project: A Discount Rule Language', pillar: 'Client project', file: 'rules.py',
    tag: 'A supermarket chain wants staff to write discount rules. Instead of <code>eval</code>, you build a <b>tiny language</b>: small grammar, a checker with friendly errors, rules compiled to functions, and golden tests.',
    code: [
      'import difflib, operator',
      '',
      'FIELDS = {"total", "items", "member"}   # the only names a rule may use',
      'OPS = {">=": operator.ge, "<": operator.lt, "==": operator.eq}',
      '',
      'def check_names(tree):',
      '    for field, *_ in tree["tests"]:',
      '        if field not in FIELDS:',
      '            near = difflib.get_close_matches(field, FIELDS, n=1)',
      '            raise RuleError(f"unknown field {field!r}", near)',
      '',
      'def compile_rule(tree):',
      '    tests = [(f, OPS[op] if op else None, v)',
      '             for f, op, v in tree["tests"]]',
      '    def matches(cart):',
      '        return all(cart[f] if op is None else op(cart[f], v)',
      '                   for f, op, v in tests)',
      '    return matches, tree["pct"]',
      '',
      'def best_discount(cart, rules):',
      '    pcts = [pct for matches, pct in rules if matches(cart)]',
      '    return cart["total"] * max(pcts, default=0) // 100',
      '',
      '# never: eval(rule_text) -- it runs any Python a user types'
    ].join('\n'),
    html: svg(rdEdges.map(function (e, i) {
      var f = rdAt[e[0]], t = rdAt[e[1]];
      return wire(rdE[i], 'M ' + f[2] + ' ' + (f[3] + 23) + ' L ' + t[2] + ' ' + (t[3] - 23), { cls: 'tcompilers-edge', marker: 'none' });
    }).join('')) +
      I('tcompilers-rd-ed', 20, 16, '<div class="hd">campaign rules · Hoshizora Mart</div>' + RD_TEXT.map(function (t, i) { return '<div class="tcompilers-line"><i>' + (i + 1) + '</i>' + esc(t) + '</div>'; }).join(''), { w: 470, cls: 'tcompilers-box gray hidden' }) +
      I('tcompilers-rd-eval', 510, 16, '<div class="hd">shortcut: eval()</div>A user could type <code>__import__("os")…</code> and the server would run it.', { w: 270, cls: 'tcompilers-box red hidden' }) +
      I('tcompilers-rd-gr', 510, 16, '<div class="hd">the whole grammar</div><pre class="tcompilers-pre">rule  := "when" test ("and" test)*\n         ":" "discount" NUMBER "%"\ntest  := FIELD (OP NUMBER)?\nFIELD := total | items | member</pre>', { w: 270, cls: 'tcompilers-box blue hidden' }) +
      rdNodes.map(function (n, i) {
        var hw = n[5] ? 35 : 23;
        return I(rdN[i], n[2] - hw, n[3] - 23, n[1], { cls: 'tcompilers-node ' + (n[5] ? 'tcompilers-wide ' : '') + n[4] + ' hidden' });
      }).join('') +
      I('tcompilers-rd-pct', 290, 132, '→ discount 10%', { cls: 'tcompilers-val hidden' }) +
      I('tcompilers-rd-err', 20, 330, '<b>Rule 1:</b> unknown field <code>totl</code>. Did you mean <code>total</code>?', { w: 470, cls: 'tcompilers-note red hidden' }) +
      I('tcompilers-rd-ch', 470, 150, '<span class="tcompilers-cap">golden carts: total · member? · items</span>', { w: 310, cls: 'hidden' }) +
      RD_CARTS.map(function (c, i) {
        var o = RD_OUT[i];
        return I(rdCart[i], 470, 172 + i * 36, '<i>' + c[0] + '</i>' + yen(c[1]) + ' · ' + (c[2] ? 'yes' : 'no') + ' · ' + c[3] + ' → <em>' + (o.pct ? o.pct + '% = ' + yen(o.off) : '0') + '</em>', { w: 310, h: 30, cls: 'tcompilers-ins ' + (o.pct ? 'green' : 'gray') + ' hidden' });
      }).join('') +
      I('tcompilers-rd-n', 20, 330, '<span id="tcompilers-rd-nt">–</span>', { w: 470, cls: 'tcompilers-note hidden', style: 'min-height:56px' }) +
      moral('tcompilers-rd-moral', 'A small language says only what you allow'),
    steps: [
      { line: [2], say: '<b>Hoshizora Mart</b>, a supermarket chain, wants its merchandisers to change campaign discounts without waiting for a software release.', run: function (a) { rdDraw(a, 0); }, wait: 3400 },
      { line: [23], say: 'The tempting shortcut is to write rules in Python and <code>eval</code> them. That hands every user a way to run any code on the server.', run: function (a) { rdDraw(a, 1); }, wait: 3800 },
      { line: [2, 3], say: 'Instead, design a <b>tiny language</b>. Its grammar fits on one card, and it cannot express anything you did not allow.', run: function (a) { rdDraw(a, 2); }, wait: 3600 },
      { line: [5, 6], say: 'The same front end as before: lexer, then parser. Each rule becomes a tree, here an <code>and</code> of two tests.', run: function (a) { rdDraw(a, 3); }, wait: 3400 },
      { line: [5, 6, 7, 8, 9], say: 'The checker rejects unknown names and suggests the closest valid one with <code>difflib</code>. Staff fix it on the spot.', run: function (a) { rdDraw(a, 4); }, wait: 3600 },
      { line: [11, 12, 13, 14, 15, 16, 17, 19, 20, 21], say: 'Compile each tree to a small function once, then run carts through it. No parsing happens at checkout time.', run: function (a) { rdDraw(a, 5); }, wait: 3800 },
      { line: [19, 20, 21], say: 'Two rules can match the same cart. Which wins is a <b>business decision</b>, so write it down and code it once, in one place.', run: function (a) { rdDraw(a, 6); }, wait: 3800 },
      { line: [19, 20, 21], say: 'Treat rules like code: tests that must pass, versions, and a record of who changed what.', run: function (a) { rdDraw(a, 7); }, wait: 3400 },
      { line: [2, 3, 23], say: 'Small, safe and explainable beats powerful for a language that non-programmers write.', run: function (a) { rdDraw(a, 8); }, wait: 3000 }
    ]
  });

  /* ======================= 11. Japanese input in source text ======================= */
  var FW_SRC = 'total\u3000>\uFF1D \uFF15\uFF10\uFF10\uFF10';
  var FW_NORM = FW_SRC.normalize('NFKC');
  var fwWidth = function (ch) { var c = ch.codePointAt(0); return c === 0x3000 || (c >= 0xFF01 && c <= 0xFF60) ? 2 : 1; };
  var fwCol = function (i) { return FW_SRC.slice(0, i).split('').reduce(function (s, ch) { return s + fwWidth(ch); }, 0); };
  var FW_BAD = FW_SRC.split('').map(function (ch, i) { return fwWidth(ch) === 2 ? i : -1; }).filter(function (i) { return i >= 0; });
  var FW_KANA = '\uFF8E\uFF9F\uFF72\uFF9D\uFF84', FW_KANA_N = FW_KANA.normalize('NFKC');
  if (FW_SRC.length !== 13 || FW_NORM !== 'total >= 5000' || FW_BAD.join() !== '5,7,9,10,11,12' || fwCol(7) !== 8 ||
    FW_KANA_N !== 'ポイント' || FW_KANA.length !== 5 || FW_KANA_N.length !== 4 || '\u2460'.normalize('NFKC') !== '1' ||
    '\u3231'.normalize('NFKC') !== '(株)') throw new Error('fullwidth: data');
  var hex = function (ch) { return 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'); };
  var fwC = range(13).map(function (i) { return 'tcompilers-fw-c' + i; });
  var fwU = FW_BAD.map(function (i) { return 'tcompilers-fw-u' + i; });
  var FW_ALL = flat(['tcompilers-fw-hl', fwC, fwU, 'tcompilers-fw-err', 'tcompilers-fw-col', 'tcompilers-fw-nfkc', 'tcompilers-fw-pit', 'tcompilers-fw-map', 'tcompilers-fw-plan', 'tcompilers-fw-n', 'tcompilers-fw-moral']);
  var FW_ST = [
    { n: ['gray', 'The rule looks fine on screen: <code>total &gt;= 5000</code>. The lexer says <b>bad char at col 5</b> and the merchandiser is confused.'] },
    { u: true, n: ['amber', 'Six characters are not ASCII. A full-width <b>５</b> is <b>U+FF15</b>, not <b>5</b> (U+0035). To the lexer they are as different as <b>5</b> and <b>S</b>.'] },
    { u: true, err: true, n: ['blue', '<b>Option A</b>: keep rejecting, but say what happened in words staff understand, and how to fix it.'] },
    { u: true, col: true, n: ['purple', 'Full-width characters take <b>two columns</b> in a terminal or a monospaced editor. Count display width, not characters, to place a caret.'] },
    { norm: true, nfkc: true, n: ['green', '<b>Option B</b>: Unicode <b>NFKC</b> normalization maps full-width ASCII to plain ASCII and U+3000 to a space. The rule now parses.'] },
    { norm: true, pit: true, n: ['red', 'NFKC also rewrites data. Half-width kana, circled digits and symbols like ㈱ change, so normalize <b>code only</b>, never text inside quotes.'] },
    { norm: true, map: true, n: ['purple', 'Normalization can change lengths (㈱ → 3 characters). Keep a map from new positions to the original ones, so errors point at what the user typed.'] },
    { norm: true, plan: true, n: ['blue', 'The team’s decision: normalize code outside quotes, show a gentle hint in the editor, and add IME-typed rules to the test set.'] },
    { norm: true, plan: true, moral: true, n: ['green', 'In Japan, full-width input is normal input. Design for it from day one.'] }
  ];
  var fwDraw = function (a, k) {
    var s = FW_ST[k], P = 'tcompilers-fw-';
    var on = [P + 'hl', fwC, P + 'n'];
    if (s.u) on.push(fwU);
    ['err', 'col', 'nfkc', 'pit', 'map', 'plan'].forEach(function (x) { if (s[x]) on.push(P + x); });
    if (s.moral) on.push(P + 'moral');
    paint(a, FW_ALL, on);
    var src = s.norm ? FW_NORM : FW_SRC;
    fwC.forEach(function (id, i) {
      a.text(id + 't', src[i] === ' ' ? '·' : src[i] === '\u3000' ? '□' : src[i]);
      tone(a, id, s.norm ? (FW_BAD.indexOf(i) >= 0 ? 'green' : null) : (s.u && FW_BAD.indexOf(i) >= 0 ? 'red' : null));
    });
    a.text(P + 'hl', s.norm ? 'After NFKC normalization' : 'What the merchandiser typed (IME on)');
    tone(a, P + 'n', s.n[0]); a.text(P + 'nt', s.n[1]);
  };
  S.push({
    level: 'pro', id: 'fullwidth-input', title: 'Japanese Input: Full-Width Characters', pillar: 'Japan market', file: 'normalize.py',
    tag: 'With a Japanese IME on, users type <b>full-width</b> digits, symbols and spaces that look like ASCII but are not. A lexer must either explain the problem clearly or <b>normalize</b> code safely, without touching the data.',
    code: [
      'import unicodedata',
      '',
      'def normalize_code(src):',
      '    out, in_str = [], False',
      '    for ch in src:',
      '        if ch == \'"\':',
      '            in_str = not in_str',
      '        out.append(ch if in_str else unicodedata.normalize("NFKC", ch))',
      '    return "".join(out)',
      '',
      'def width(ch):',
      '    return 2 if unicodedata.east_asian_width(ch) in "FW" else 1',
      '',
      'def caret(line, col):',
      '    pad = sum(width(c) for c in line[:col])',
      '    return line + "\\n" + " " * pad + "^"',
      '',
      'rule = "when total\\u3000>\\uff1d \\uff15\\uff10\\uff10\\uff10 and member: discount 10%"',
      'print(normalize_code(rule))',
      '# when total >= 5000 and member: discount 10%'
    ].join('\n'),
    html: svg() +
      I('tcompilers-fw-hl', 100, 18, '–', { cls: 'tcompilers-cap hidden' }) +
      fwC.map(function (id, i) {
        var ch = FW_SRC[i];
        return I(id, 100 + i * 46, 40, '<span id="' + id + 't">' + (ch === ' ' ? '·' : ch === '\u3000' ? '□' : ch) + '</span><small>' + i + '</small>', { cls: 'tcompilers-ch tcompilers-chw hidden' });
      }).join('') +
      FW_BAD.map(function (i) {
        return I('tcompilers-fw-u' + i, 100 + i * 46 - 6, 86, hex(FW_SRC[i]).replace('U+', 'U+<br>'), { w: 52, cls: 'tcompilers-cp hidden' });
      }).join('') +
      I('tcompilers-fw-err', 20, 134, '<div class="hd">message the user sees</div>Rule 1, column 6: a <b>full-width space</b> (U+3000). Please type a normal space. Full-width digits such as ５ also need to be half-width.', { w: 470, cls: 'tcompilers-box blue hidden' }) +
      I('tcompilers-fw-col', 510, 134, '<div class="hd">where is ＝ ?</div><div class="tcompilers-kv"><i>character index</i><b>7</b></div><div class="tcompilers-kv"><i>display column</i><b>' + fwCol(7) + '</b></div><small>t o t a l = 5, □ = 2, &gt; = 1</small>', { w: 270, cls: 'tcompilers-box purple hidden' }) +
      I('tcompilers-fw-nfkc', 20, 134, '<div class="hd">unicodedata.normalize("NFKC", …)</div><code>□</code> → space · <code>＝</code> → <code>=</code> · <code>５０００</code> → <code>5000</code><br>Result: <code>' + FW_NORM + '</code>', { w: 470, cls: 'tcompilers-box green hidden' }) +
      I('tcompilers-fw-pit', 510, 134, '<div class="hd">NFKC changes data too</div><code>' + FW_KANA + '</code> → <code>' + FW_KANA_N + '</code><br><code>①</code> → <code>1</code> · <code>㈱</code> → <code>(株)</code>', { w: 270, cls: 'tcompilers-box red hidden' }) +
      I('tcompilers-fw-map', 510, 134, '<div class="hd">keep a position map</div>new index → original index, so “column 6” still means the character the user typed.', { w: 270, cls: 'tcompilers-box purple hidden' }) +
      I('tcompilers-fw-plan', 510, 134, '<div class="hd">team decision</div>1. NFKC on code outside quotes<br>2. editor hint: “full-width input fixed”<br>3. IME-typed rules in the tests', { w: 270, cls: 'tcompilers-box blue hidden' }) +
      I('tcompilers-fw-n', 20, 290, '<span id="tcompilers-fw-nt">–</span>', { w: 760, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-fw-moral', 'Normalize the code, keep the data, point at what the user typed'),
    steps: [
      { line: [17], say: 'A merchandiser at the Osaka store types a rule with the Japanese IME still on. It looks right, but the lexer rejects it.', run: function (a) { fwDraw(a, 0); }, wait: 3600 },
      { line: [17], say: 'Look at the <b>code points</b>: an ideographic space (U+3000), a full-width equals sign and full-width digits. Same look, different characters.', run: function (a) { fwDraw(a, 1); }, wait: 3800 },
      { line: [13, 14, 15], say: 'One fix is a <b>better error</b>: name the character, its position and the fix, in plain words.', run: function (a) { fwDraw(a, 2); }, wait: 3400 },
      { line: [10, 11, 13, 14, 15], say: 'A caret under the error must count <b>display width</b>: <code>east_asian_width</code> says F or W for characters that take two columns.', run: function (a) { fwDraw(a, 3); }, wait: 3800 },
      { line: [2, 3, 4, 7, 8, 18, 19], say: 'The other fix: <b>normalize</b> before lexing. NFKC turns compatibility characters, such as full-width ASCII, into their plain forms.', run: function (a) { fwDraw(a, 4); }, wait: 3800 },
      { line: [5, 6, 7], say: 'But NFKC is not only for code. Run it on a product name in quotes and the shop’s data changes. That is why the loop skips quoted text.', run: function (a) { fwDraw(a, 5); }, wait: 3800 },
      { line: [7, 8], say: 'Errors must still point at the <b>original</b> text, even when normalization changed lengths.', run: function (a) { fwDraw(a, 6); }, wait: 3400 },
      { line: [2, 18], say: 'The final design accepts what people really type, tells them what changed, and is covered by tests.', run: function (a) { fwDraw(a, 7); }, wait: 3400 },
      { line: [0, 2, 10], say: 'Any tool used in Japan, from compilers to web forms, meets this on day one.', run: function (a) { fwDraw(a, 8); }, wait: 3000 }
    ]
  });

  /* ======================= 12. Incident: rules got slow at peak ======================= */
  var PC_RULES = 40, PC_COMPILE = 0.25, PC_EVAL = 0.002, PC_RPS = 900, PC_CORES = 12;   /* ms per rule, ms per rule, requests/s */
  var PC_BEFORE = PC_RULES * (PC_COMPILE + PC_EVAL), PC_AFTER = PC_RULES * PC_EVAL;     /* ms per request */
  var PC_SHARE = PC_RULES * PC_COMPILE / PC_BEFORE;
  var PC_CB = PC_BEFORE * PC_RPS / 1000, PC_CA = PC_AFTER * PC_RPS / 1000;                /* busy cores */
  var r2 = function (x) { return Math.round(x * 100) / 100; };
  if (r2(PC_BEFORE) !== 10.08 || r2(PC_AFTER) !== 0.08 || (100 * PC_SHARE).toFixed(1) !== '99.2' || PC_CB.toFixed(1) !== '9.1' ||
    PC_CA.toFixed(3) !== '0.072') throw new Error('parse-cache: data');
  var PC_ALL = ['tcompilers-pc-al', 'tcompilers-pc-prof', 'tcompilers-pc-code', 'tcompilers-pc-math', 'tcompilers-pc-fix', 'tcompilers-pc-ver', 'tcompilers-pc-safe', 'tcompilers-pc-n', 'tcompilers-pc-moral'];
  var PC_ST = [
    { box: ['al'], n: ['red', 'Year-end sale, 20:00. Checkout is slow and the 12-core service is almost full. Traffic is high, but not higher than the load test.'] },
    { box: ['al', 'prof'], n: ['amber', 'The profiler: <b>' + (100 * PC_SHARE).toFixed(1) + '%</b> of each request is lexing, parsing, checking and compiling rules. Evaluating them is almost free.'] },
    { box: ['prof', 'code'], n: ['purple', 'The cause: the handler builds the rules <b>on every request</b>. It was fine with 5 rules in testing; the campaign team now has 40.'] },
    { box: ['prof', 'math'], n: ['red', PC_RPS + ' requests/s × ' + r2(PC_BEFORE) + ' ms = <b>' + PC_CB.toFixed(1) + ' cores</b> busy, almost all of it repeating the same compile.'] },
    { box: ['code', 'fix'], n: ['green', 'Fix: compile once per <b>rules version</b> and keep the result. The version is a hash of the rules text.'] },
    { box: ['prof', 'math'], after: true, n: ['green', 'After the fix: ' + r2(PC_AFTER) + ' ms per request, <b>' + PC_CA.toFixed(3) + ' cores</b>. The sale continues.'] },
    { box: ['fix', 'ver'], n: ['blue', 'Publishing new rules compiles them <b>once</b> and swaps in the new list. Requests already running finish with the old list.'] },
    { box: ['ver', 'safe'], n: ['amber', 'If new rules fail to compile, the old version stays live and the author gets the error. Limits on rule count and size keep the compile step cheap.'] },
    { box: ['prof', 'safe'], after: true, moral: true, n: ['green', 'Postmortem: parse and compile are build-time work. Do them when the input changes, not on every request.'] }
  ];
  var pcDraw = function (a, k) {
    var s = PC_ST[k], P = 'tcompilers-pc-';
    paint(a, PC_ALL, [s.box.map(function (b) { return P + b; }), P + 'n', s.moral ? P + 'moral' : []]);
    var mx = PC_BEFORE;
    a.css(P + 'b0', 'width', (100 * (s.after ? 0 : PC_RULES * PC_COMPILE) / mx).toFixed(1) + '%');
    a.css(P + 'b1', 'width', Math.max(1, 100 * PC_RULES * PC_EVAL / mx).toFixed(1) + '%');
    a.text(P + 'v0', s.after ? '0 ms (cached)' : r2(PC_RULES * PC_COMPILE) + ' ms');
    a.text(P + 'mv', s.after ? PC_CA.toFixed(3) + ' of ' + PC_CORES + ' cores' : PC_CB.toFixed(1) + ' of ' + PC_CORES + ' cores');
    a.text(P + 'mr', s.after ? r2(PC_AFTER) + ' ms' : r2(PC_BEFORE) + ' ms');
    tone(a, P + 'math', s.after ? 'green' : 'red');
    tone(a, P + 'n', s.n[0]); a.text(P + 'nt', s.n[1]);
  };
  S.push({
    level: 'pro', id: 'parse-cache', title: 'Incident: Rules Got Slow at Peak', pillar: 'Incident', file: 'cache.py',
    tag: 'During a sale, checkout slows down. The profile shows the service <b>re-compiling the same rules on every request</b>. The fix: compile once per version, swap safely, and keep the old version when a new one fails.',
    code: [
      'import hashlib',
      '_cache = {}                     # rules hash -> compiled rules',
      '',
      'def compiled_rules(text):',
      '    key = hashlib.sha256(text.encode()).hexdigest()',
      '    if key not in _cache:',
      '        rules = [compile_rule(parse(line))',
      '                 for line in text.splitlines() if line.strip()]',
      '        _cache.clear()          # keep only the live version',
      '        _cache[key] = rules',
      '    return _cache[key]',
      '',
      '# BEFORE: every request re-built all 40 rules',
      '# def handle(cart):',
      '#     rules = [compile_rule(parse(l)) for l in load_rules()]',
      '',
      'def handle(cart):',
      '    rules = compiled_rules(current_rules_text())   # once per version',
      '    return best_discount(cart, rules)'
    ].join('\n'),
    html: svg() +
      I('tcompilers-pc-al', 20, 16, '<div class="hd">alert · checkout</div>p95 latency far above normal<br>CPU: 9 of 12 cores busy', { w: 300, cls: 'tcompilers-box red hidden' }) +
      I('tcompilers-pc-prof', 340, 16, '<div class="hd">profile of one request (40 rules)</div>' +
        '<div class="tcompilers-brow amber"><span class="tcompilers-bl">lex, parse, check, compile</span><span class="tcompilers-bar"><i id="tcompilers-pc-b0"></i></span><b id="tcompilers-pc-v0">–</b></div>' +
        '<div class="tcompilers-brow green"><span class="tcompilers-bl">evaluate</span><span class="tcompilers-bar"><i id="tcompilers-pc-b1"></i></span><b>' + r2(PC_RULES * PC_EVAL) + ' ms</b></div>', { w: 440, cls: 'tcompilers-box amber hidden' }) +
      I('tcompilers-pc-code', 20, 16, '<div class="hd">handler, before</div><pre class="tcompilers-pre">def handle(cart):\n    rules = [compile_rule(parse(l))\n             for l in load_rules()]\n    return best_discount(cart, rules)</pre>', { w: 300, cls: 'tcompilers-box purple hidden' }) +
      I('tcompilers-pc-math', 20, 150, '<div class="hd">cost at ' + PC_RPS + ' requests/s</div><div class="tcompilers-kv"><i>per request</i><b id="tcompilers-pc-mr">–</b></div><div class="tcompilers-kv"><i>CPU</i><b id="tcompilers-pc-mv">–</b></div>', { w: 300, cls: 'tcompilers-box red hidden' }) +
      I('tcompilers-pc-fix', 340, 150, '<div class="hd">fix</div>Compile once per rules version (sha256 of the text) and reuse the compiled list until the text changes.', { w: 440, cls: 'tcompilers-box green hidden' }) +
      I('tcompilers-pc-ver', 20, 150, '<div class="hd">publishing v42 → v43</div>compile v43 once · swap one reference · requests in flight finish on v42', { w: 300, cls: 'tcompilers-box blue hidden' }) +
      I('tcompilers-pc-safe', 340, 150, '<div class="hd">safety rails</div>compile error → v42 stays live, author is told · max 200 rules, 500 characters each', { w: 440, cls: 'tcompilers-box amber hidden' }) +
      I('tcompilers-pc-n', 20, 290, '<span id="tcompilers-pc-nt">–</span>', { w: 760, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-pc-moral', 'Compile when the input changes, not on every request'),
    steps: [
      { line: [16, 17], say: 'Hoshizora Mart’s year-end sale. The on-call engineer sees checkout latency climbing and CPU nearly full.', run: function (a) { pcDraw(a, 0); }, wait: 3400 },
      { line: [16, 17], say: 'Profile before guessing. Almost the whole request is spent turning rule text into functions, not running them.', run: function (a) { pcDraw(a, 1); }, wait: 3600 },
      { line: [12, 13, 14], say: 'The handler calls the whole front end and compiler for every cart. The rules change a few times a day; requests come hundreds of times a second.', run: function (a) { pcDraw(a, 2); }, wait: 3800 },
      { line: [12, 13, 14], say: 'Multiply it out: the service spends about ' + PC_CB.toFixed(1) + ' cores re-doing identical work.', run: function (a) { pcDraw(a, 3); }, wait: 3400 },
      { line: [0, 1, 3, 4, 5, 6, 7, 8, 9, 10], say: 'Cache the compiled rules, keyed by a hash of the text. A new text gives a new key, so stale rules are never used.', run: function (a) { pcDraw(a, 4); }, wait: 3800 },
      { line: [16, 17, 18], say: 'Deployed as a hotfix: compile cost drops to zero per request and CPU falls back to normal.', run: function (a) { pcDraw(a, 5); }, wait: 3400 },
      { line: [5, 6, 7, 8, 9], say: 'Changing rules is now a <b>publish</b> step: compile once, then replace the list in one move. Compiled lists are never edited in place.', run: function (a) { pcDraw(a, 6); }, wait: 3800 },
      { line: [6, 7], say: 'Guard the compile step itself: a broken or huge rule set must not take checkout down.', run: function (a) { pcDraw(a, 7); }, wait: 3400 },
      { line: [3, 16, 17], say: 'The same lesson appears in regex caches, template engines and SQL prepared statements.', run: function (a) { pcDraw(a, 8); }, wait: 3000 }
    ]
  });

  /* ======================= 13. Error messages people can fix ======================= */
  var DG_SRC = ['when total >= 5000 and: discount 10%', 'when itms >= 3: discount 5%', 'when member discount 3%'];
  var DG_AT = [DG_SRC[0].indexOf(':'), DG_SRC[1].indexOf('itms'), DG_SRC[2].indexOf('discount')];
  var DG_MSG = [
    ['E102', 'expected a condition after "and", found ":"', 'add a test such as member or items >= 2'],
    ['E201', 'unknown field "itms"', 'did you mean "items"?'],
    ['E103', 'expected ":" before "discount"', 'put a colon after the last test']
  ];
  var DG_TICKETS = [46, 9];
  if (DG_AT.join() !== '22,5,12' || DG_TICKETS[0] <= DG_TICKETS[1]) throw new Error('diagnostics: data');
  var dgRow = range(3).map(function (i) { return 'tcompilers-dg-r' + i; });
  var dgD = range(3).map(function (i) { return 'tcompilers-dg-d' + i; });
  var DG_ALL = flat(['tcompilers-dg-tk', 'tcompilers-dg-an', 'tcompilers-dg-fl', dgRow, dgD, 'tcompilers-dg-ja', 'tcompilers-dg-res', 'tcompilers-dg-n', 'tcompilers-dg-moral']);
  var DG_ST = [
    { tk: true, d: 0, n: ['red', 'One message for every problem, and no location. Each ticket costs a developer and a merchandiser half an hour.'] },
    { an: true, d: 0, n: ['blue', 'A useful diagnostic answers four questions: <b>where</b>, <b>what</b> was expected and found, <b>how to fix</b> it, and a stable <b>code</b> to search for.'] },
    { an: true, d: 1, hot: 0, n: ['red', 'Line 1: after <code>and</code> the parser expected a test but found <code>:</code>. The message says exactly that, with line and column.'] },
    { an: true, d: 1, hot: 1, rec: true, n: ['amber', '<b>Error recovery</b>: record the error, skip to the next rule boundary (the end of the line) and keep parsing. One run, many errors.'] },
    { an: true, d: 2, hot: 1, n: ['purple', 'Line 2 parses, but the checker finds an unknown field and suggests the nearest valid name.'] },
    { an: true, d: 3, hot: 2, n: ['red', 'Line 3: the colon is missing. Because the parser knows what it expected, it can say so.'] },
    { d: 3, all: true, n: ['green', 'All three problems in <b>one</b> run. The merchandiser fixes everything at once instead of one error per save.'] },
    { d: 1, ja: true, n: ['blue', 'Staff work in Japanese. Messages live in a catalog keyed by code, so E102 has an English and a Japanese text, and the code stays the same in both.'] },
    { d: 3, res: true, n: ['green', 'Example result for the client: rule-error tickets fell from ' + DG_TICKETS[0] + ' to ' + DG_TICKETS[1] + ' a month.'] },
    { d: 3, res: true, moral: true, n: ['green', 'An error message is part of the product. Good ones turn support tickets into self-service.'] }
  ];
  var dgDraw = function (a, k) {
    var s = DG_ST[k], P = 'tcompilers-dg-';
    var on = [P + 'fl', dgRow, dgD.slice(0, s.d), P + 'n'];
    if (s.tk) on.push(P + 'tk');
    if (s.an) on.push(P + 'an');
    if (s.ja) on.push(P + 'ja');
    if (s.res) on.push(P + 'res');
    if (s.moral) on.push(P + 'moral');
    paint(a, DG_ALL, on);
    dgRow.forEach(function (id, i) {
      a.rm(id, 'tcompilers-on'); if (s.hot === i) a.add(id, 'tcompilers-on');
      tone(a, id, s.d > i || s.all ? 'red' : 'gray');
    });
    tone(a, P + 'n', s.n[0]); a.text(P + 'nt', s.n[1]);
  };
  var dgLine = function (t, at, len) { return esc(t.slice(0, at)) + '<u>' + esc(t.slice(at, at + len)) + '</u>' + esc(t.slice(at + len)); };
  S.push({
    level: 'pro', id: 'diagnostics', title: 'Error Messages People Can Fix', pillar: 'Usability', file: 'diagnose.py',
    tag: 'Users judge a language by its errors. Good <b>diagnostics</b> give the place, what was expected, a fix and a stable code. <b>Error recovery</b> reports every problem in one run, and a message catalog serves Japanese and English.',
    code: [
      'class Diagnostic:',
      '    def __init__(self, code, line, col, msg, hint=None):',
      '        self.code, self.line, self.col = code, line, col',
      '        self.msg, self.hint = msg, hint',
      '',
      '    def render(self, lines, lang="en"):',
      '        text = CATALOG[lang][self.code].format(**self.msg)',
      '        out = [f"rules.txt:{self.line}:{self.col + 1}: {self.code} {text}",',
      '               "  " + lines[self.line - 1],',
      '               "  " + " " * self.col + "^"]',
      '        if self.hint:',
      '            out.append("  hint: " + self.hint)',
      '        return "\\n".join(out)',
      '',
      'def check_all(src):',
      '    errors = []',
      '    for n, line in enumerate(src.splitlines(), 1):',
      '        try:',
      '            check_names(parse_rule(line, n))',
      '        except RuleError as e:      # recover: note it, go on',
      '            errors.append(e.diagnostic)',
      '    return errors'
    ].join('\n'),
    html: svg() +
      I('tcompilers-dg-tk', 20, 16, '<div class="hd">support ticket #318</div>“The tool only says <b>Error: unexpected token</b>. Which rule?”', { w: 400, cls: 'tcompilers-box red hidden' }) +
      I('tcompilers-dg-an', 440, 16, '<div class="hd">a good diagnostic</div>where · what · how to fix · code', { w: 340, cls: 'tcompilers-box blue hidden' }) +
      I('tcompilers-dg-ja', 440, 16, '<div class="hd">same code, Japanese text</div><code>rules.txt:1:23 E102</code> 「and」の後に条件がありません', { w: 340, cls: 'tcompilers-box blue hidden' }) +
      I('tcompilers-dg-res', 440, 16, '<div class="hd">rule-error tickets per month</div><span class="tcompilers-big">' + DG_TICKETS[0] + ' → ' + DG_TICKETS[1] + '</span> <small>(example)</small>', { w: 340, cls: 'tcompilers-box green hidden' }) +
      I('tcompilers-dg-fl', 20, 100, 'rules.txt', { cls: 'tcompilers-cap hidden' }) +
      DG_SRC.map(function (t, i) {
        var len = [1, 4, 8][i];
        return I(dgRow[i], 20, 120 + i * 34, '<i>' + (i + 1) + '</i>' + dgLine(t, DG_AT[i], len), { w: 400, h: 28, cls: 'tcompilers-ins gray hidden' });
      }).join('') +
      DG_MSG.map(function (m, i) {
        return I(dgD[i], 440, 94 + i * 68, '<code>rules.txt:' + (i + 1) + ':' + (DG_AT[i] + 1) + ' ' + m[0] + '</code><br>' + m[1] + '<br><small>hint: ' + m[2] + '</small>', { w: 340, cls: 'tcompilers-box red tcompilers-diag hidden' });
      }).join('') +
      I('tcompilers-dg-n', 20, 300, '<span id="tcompilers-dg-nt">–</span>', { w: 400, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-dg-moral', 'Where, what, how to fix, and every error in one run'),
    steps: [
      { line: [14], say: 'Support tickets keep arriving: “Error: unexpected token.” Which rule? Which word? The merchandisers cannot fix what they cannot find.', run: function (a) { dgDraw(a, 0); }, wait: 3600 },
      { line: [0, 1, 2, 3], say: 'Design the message first. A <code>Diagnostic</code> object carries a code, a line, a column, the message and an optional hint.', run: function (a) { dgDraw(a, 1); }, wait: 3600 },
      { line: [5, 6, 7, 8, 9], say: 'Line 1 gets a precise message: what the parser <b>expected</b>, what it <b>found</b>, where, and how to fix it.', run: function (a) { dgDraw(a, 2); }, wait: 3600 },
      { line: [16, 17, 18, 19, 20], say: 'Instead of stopping, the checker catches the error, records it and <b>moves on</b> to the next rule.', run: function (a) { dgDraw(a, 3); }, wait: 3600 },
      { line: [10, 11], say: 'Line 2 is valid grammar with a typo in a field name. The hint does the thinking for the user.', run: function (a) { dgDraw(a, 4); }, wait: 3400 },
      { line: [7, 8, 9], say: 'Line 3 is missing its colon. The diagnostic names the missing piece and where it belongs.', run: function (a) { dgDraw(a, 5); }, wait: 3400 },
      { line: [14, 15, 21], say: 'Three errors, one save. Recovery turns a frustrating loop into a single round of fixes.', run: function (a) { dgDraw(a, 6); }, wait: 3400 },
      { line: [5, 6], say: 'The text comes from a <b>catalog</b> per language. The code (E102) never changes, so support and users can search for it in either language.', run: function (a) { dgDraw(a, 7); }, wait: 3800 },
      { line: [7, 8, 9, 10, 11], say: 'Clear diagnostics paid off quickly for the client: fewer tickets and faster campaign changes.', run: function (a) { dgDraw(a, 8); }, wait: 3400 },
      { line: [0, 14], say: 'Compilers are judged by their error messages as much as by their speed.', run: function (a) { dgDraw(a, 9); }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rule-dsl': {
      facts: [['DSL', 'Domain-specific language: a small language for one job'], ['Sandbox', 'Running untrusted input so it cannot reach anything you did not allow'],
        ['Golden test', 'A fixed input with a known correct output, checked on every change'], ['Conflict policy', 'The rule for which result wins when several rules match']],
      pitfalls: ['Using <code>eval</code> or <code>exec</code> on user text, even with “filters”: they are very hard to make safe.',
        'Growing the DSL into a full programming language (loops, functions) until nobody but its author can read the rules.',
        'Leaving the conflict policy implicit, so the result depends on the order rules happen to be stored in.'],
      uses: ['Pricing and discount rules, feature flags, alert conditions, search filters, access policies.', 'Spreadsheet-style formula fields in business apps.',
        'Policy languages in cloud tools follow the same pattern: small grammar, strong checker, safe evaluation.'],
      interview: [{ q: 'Why not let users write rules in Python and eval them?', a: 'eval runs arbitrary code with the server’s permissions. A small DSL can only express allowed operations, is checked before use, and its errors can be explained to non-programmers.' },
        { q: 'How would you test a rule language?', a: 'Unit tests for the lexer, parser and checker, plus golden carts with known discounts that run on every rule change, and property tests such as “a discount never exceeds the total”.' }]
    },
    'fullwidth-input': {
      facts: [['Full-width form', 'Wide versions of ASCII characters, U+FF01 to U+FF5E, typed with a Japanese IME'], ['U+3000', 'Ideographic (full-width) space'],
        ['NFKC', 'Unicode normalization that maps compatibility characters to their plain forms'], ['East Asian Width', 'Unicode property: F and W characters take two terminal columns']],
      pitfalls: ['Running NFKC over the whole input, which silently changes product names, addresses and other data.',
        'Placing a caret by character count, so it points at the wrong place on lines with Japanese text.',
        'Rejecting full-width input with a bare “invalid character” message that users cannot act on.'],
      uses: ['Forms in Japan: phone numbers, postcodes and amounts are often typed full-width.', 'Search: normalize both the query and the index so ５０００ finds 5000.',
        'Python itself normalizes identifiers with NFKC (PEP 3131), so full-width letters in a variable name mean the same name.'],
      interview: [{ q: 'What does NFKC do to “ＡＢＣ１２３”?', a: 'It maps the full-width compatibility characters to plain ASCII: “ABC123”.' },
        { q: 'Why not apply NFKC to every string in a program?', a: 'It changes meaningful data: half-width kana are composed into full-width kana, ① becomes 1 and ㈱ becomes (株). Apply it to code or to fields where it is the intended behaviour.' }]
    },
    'parse-cache': {
      facts: [['Hot path', 'Code that runs on every request'], ['Cache key', 'What identifies a cached result; here a hash of the rule text'],
        ['Immutable snapshot', 'A compiled rule list that is replaced, never edited in place'], ['Profiling', 'Measuring where time goes before changing code']],
      pitfalls: ['Testing with a handful of rules and shipping to a team that writes hundreds.',
        'Caching by a key that misses part of the input (for example the file name but not its content), so stale rules keep running.',
        'Editing the live compiled list in place while requests read it.'],
      uses: ['Regex libraries cache compiled patterns (Python’s <code>re</code> keeps a small cache).', 'Template engines compile templates once.',
        'Databases reuse query plans for prepared statements.'],
      interview: [{ q: 'How do you find out why a service is slow under load?', a: 'Profile it under realistic load first, find where the time goes, then fix the biggest item. Here the profile showed 99% in rule compilation on the hot path.' },
        { q: 'How do you update a compiled cache safely while requests are running?', a: 'Build the new version completely, then swap a single reference. Readers either see the old version or the new one, never half of each, and a failed build leaves the old one live.' }]
    },
    'diagnostics': {
      facts: [['Diagnostic', 'A structured error or warning: code, location, message, hint'], ['Error recovery', 'Continuing after an error to find more of them'],
        ['Panic mode', 'Recovery by skipping tokens up to a safe point such as a line end or ;'], ['Message catalog', 'Texts per language, looked up by a stable code']],
      pitfalls: ['Cascading errors: after one real mistake, the parser reports ten fake ones. Skip to a clear boundary before continuing.',
        'Translating error codes or changing them between versions, which breaks searches and support scripts.',
        'Messages written for the compiler author (“unexpected TOKEN_COLON”) instead of for the user.'],
      uses: ['Compilers such as Rust, Elm and recent Python versions invest heavily in hints and suggestions.', 'Form validation and config tools reuse the same where-what-fix pattern.',
        'Editors show diagnostics live through the Language Server Protocol.'],
      interview: [{ q: 'What makes a compiler error message good?', a: 'It gives an exact location, says what was expected and what was found, suggests a fix when it can, uses the user’s vocabulary, and has a stable code.' },
        { q: 'How can a parser report several errors in one run?', a: 'Catch the error, record a diagnostic, skip input to a synchronisation point such as the next line or semicolon, and continue parsing from there.' }]
    }
  });
})();
