/* Clean Code & Refactoring track: Foundations (level 'core'): names, small functions, comments, magic numbers & formatting.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (k.paint shows exactly the listed items, TC.lines sets every code line),
 * so jumping lands on the same picture as playback. Every class and id starts with tcleancode- (CSS: core.css).
 * This file also defines the small stage kit (window.TCLEANCODE) that the other level files reuse; it loads first.
 * Code shown on stage lives under `code` keys, so it is never translated.
 * Hoshi Bento, its people, prices and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;

  /* ======================= stage kit (shared by all levels) ======================= */
  var TC = window.TCLEANCODE = {};
  TC.TONES = 'gray blue green red amber purple';
  TC.MARKS = 'tcleancode-bad tcleancode-good tcleancode-hot tcleancode-cool tcleancode-pur tcleancode-fade tcleancode-gone';
  TC.N = {};
  var KW = /^(def|return|if|elif|else|for|in|while|class|import|from|not|and|or|None|True|False|with|as|raise|try|except|finally|lambda|pass|self|is|assert|yield)$/;
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  TC.esc = esc;
  /* a tiny Python highlighter for stage code */
  TC.hl = function (line) {
    var re = /(#.*$)|([rbf]?"(?:[^"\\]|\\.)*"|[rbf]?'(?:[^'\\]|\\.)*')|([A-Za-z_]\w*)|(\d[\d_]*(?:\.\d+)?)/g;
    var out = '', at = 0, m;
    while ((m = re.exec(line))) {
      out += esc(line.slice(at, m.index));
      if (m[1]) out += '<span class="tcleancode-c">' + esc(m[1]) + '</span>';
      else if (m[2]) out += '<span class="tcleancode-s">' + esc(m[2]) + '</span>';
      else if (m[3]) out += KW.test(m[3]) ? '<span class="tcleancode-k">' + m[3] + '</span>' : esc(m[3]);
      else out += '<span class="tcleancode-n">' + m[4] + '</span>';
      at = re.lastIndex;
    }
    return out + esc(line.slice(at));
  };
  TC.tone = function (a, ids, t) { a.rm(ids, TC.TONES); if (t) a.add(ids, t); };
  TC.comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  TC.yen = function (n) { return (n < 0 ? '−' : '') + '¥' + TC.comma(Math.abs(n)); };
  TC.pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  /* marks: TC.mk('bad', [1, 2], 'good', [4]) -> { 1: 'bad', 2: 'bad', 4: 'good' } */
  TC.mk = function () {
    var o = {}, args = arguments;
    for (var i = 0; i + 1 < args.length; i += 2) {
      var tag = args[i];
      args[i + 1].forEach(function (n) { o[n] = tag; });
    }
    return o;
  };
  TC.span = function (from, to) { var r = []; for (var k = from; k <= to; k++) r.push(k); return r; };
  /* set every line of a code card: text, marks, and which lines just changed */
  TC.lines = function (a, id, lines, marks, changed) {
    var n = TC.N[id];
    if (!n || lines.length > n) throw new Error('tcleancode-card-size');
    var all = [];
    for (var i = 0; i < n; i++) all.push(id + '-' + i);
    a.rm(all, TC.MARKS);
    for (i = 0; i < n; i++) {
      if (i < lines.length) a.text(id + '-' + i, TC.hl(lines[i]));
      else { a.text(id + '-' + i, ''); a.add(id + '-' + i, 'tcleancode-gone'); }
    }
    Object.keys(marks || {}).forEach(function (j) { a.add(id + '-' + j, 'tcleancode-' + marks[j]); });
    (changed || []).forEach(function (j) { a.flash(id + '-' + j, 'changed'); });
  };
  TC.setMeter = function (a, id, frac, val, tn) {
    a.css(id + 'b', 'width', TC.pct(frac));
    a.text(id + 'v', val);
    if (tn) TC.tone(a, id, tn);
  };
  TC.setRow = function (a, id, tn, icon) { TC.tone(a, id, tn); if (icon !== undefined) a.text(id + 'i', icon); };
  /* a lesson kit: builders record their ids, paint(a, shown) shows exactly those ids (wires get drawn) */
  TC.kit = function () {
    var ids = [], wires = [];
    var k = {
      I: function (id, x, y, html, o) {
        o = o || {};
        if (!/(^|\s)hidden(\s|$)/.test(o.cls || '')) o.cls = ((o.cls || '') + ' hidden').trim();
        ids.push(id); return I(id, x, y, html, o);
      },
      card: function (id, x, y, w, title, n, tn) {
        TC.N[id] = n;
        var s = '';
        for (var i = 0; i < n; i++) s += '<div class="tcleancode-ln" id="' + id + '-' + i + '"></div>';
        return k.I(id, x, y, '<div class="tcleancode-fh"><i></i><span id="' + id + 't">' + title + '</span></div><div class="tcleancode-cd">' + s + '</div>',
          { w: w, cls: 'tcleancode-code ' + (tn || 'gray') + ' hidden' });
      },
      meter: function (id, x, y, w, label, tn) {
        return k.I(id, x, y, '<div class="tcleancode-ml">' + label + '</div><div class="tcleancode-mr"><div class="tcleancode-mb"><i id="' + id + 'b"></i></div>' +
          '<b class="tcleancode-mv" id="' + id + 'v">–</b></div>', { w: w, cls: 'tcleancode-meter ' + (tn || 'gray') + ' hidden' });
      },
      note: function (id, x, y, w) { return k.I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'tcleancode-note hidden' }); },
      row: function (id, x, y, w, icon, html, tn) {
        return k.I(id, x, y, '<b class="tcleancode-ic" id="' + id + 'i">' + icon + '</b><span>' + html + '</span>', { w: w, cls: 'tcleancode-row ' + (tn || 'gray') + ' hidden' });
      },
      title: function (id, x, y, w, html) { return k.I(id, x, y, html, { w: w, cls: 'tcleancode-title hidden' }); },
      moral: function (id, text) { return k.I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
      wire: function (id, d, o) { wires.push(id); return LL.wire(id, d, o); },
      paint: function (a, shown) {
        var on = [].concat(shown || []);
        var off = ids.filter(function (id) { return on.indexOf(id) < 0; });
        if (off.length) a.hide(off);
        var onItems = on.filter(function (id) { return wires.indexOf(id) < 0; });
        if (onItems.length) a.show(onItems);
        var wOn = wires.filter(function (id) { return on.indexOf(id) >= 0; });
        var wOff = wires.filter(function (id) { return on.indexOf(id) < 0; });
        if (wOff.length) a.rm(wOff, 'drawn');
        if (wOn.length) a.add(wOn, 'drawn');
      },
      say: function (a, id, tn, html) { TC.tone(a, id, tn); a.text(id + 't', html); }
    };
    return k;
  };

  var S = [];

  /* ======================= 1. Names that explain ======================= */
  (function () {
    var P = 'tcleancode-core-nm-', k = TC.kit();
    var ITEMS = [['karaage', 680, 2], ['salmon', 820, 1]], FEE = 300, TOTAL = 2480;
    var sum = ITEMS.reduce(function (s, it) { return s + it[1] * it[2]; }, 0) + FEE;
    var OPEN = [5, 5, 4, 2, 1, 0];               /* open reader questions after each rename stage */
    var Q = ['What does <code>calc</code> calculate?', 'What is in <code>d</code>?', 'What are <code>x[1]</code> and <code>x[2]</code>?',
      'What does <code>f</code> switch on?', 'What are <code>t</code> and <code>300</code>?'];
    if (sum !== TOTAL || OPEN[0] !== Q.length || OPEN[OPEN.length - 1] !== 0) throw new Error('tcleancode-naming');
    var V = {
      code: [
        ['def calc(d, f):', '    t = 0', '    for x in d:', '        t += x[1] * x[2]', '    if f:', '        t += 300', '    return t'],
        ['def order_total_yen(d, f):', '    t = 0', '    for x in d:', '        t += x[1] * x[2]', '    if f:', '        t += 300', '    return t'],
        ['def order_total_yen(lines, f):', '    t = 0', '    for name, unit_price, quantity in lines:', '        t += unit_price * quantity', '    if f:', '        t += 300', '    return t'],
        ['def order_total_yen(lines, is_delivery):', '    t = 0', '    for name, unit_price, quantity in lines:', '        t += unit_price * quantity', '    if is_delivery:', '        t += 300', '    return t'],
        ['DELIVERY_FEE_YEN = 300', '', 'def order_total_yen(lines, is_delivery):', '    subtotal = 0', '    for name, unit_price, quantity in lines:',
          '        subtotal += unit_price * quantity', '    if is_delivery:', '        subtotal += DELIVERY_FEE_YEN', '    return subtotal']
      ]
    };
    var qIds = Q.map(function (q, i) { return P + 'q' + i; });
    var qs = function (a, solved) {
      qIds.forEach(function (id, i) { if (i < solved) TC.setRow(a, id, 'green', '✓'); else TC.setRow(a, id, 'amber', '?'); });
    };
    var meter = function (a, stage) { TC.setMeter(a, P + 'm', OPEN[stage] / Q.length, String(OPEN[stage]), OPEN[stage] ? 'amber' : 'green'); };
    var base = [P + 'c', P + 'res'];
    S.push({
      level: 'core', id: 'naming', title: 'Names That Explain', pillar: 'Naming', file: 'names.py',
      tag: 'A name is the first <b>documentation</b> a reader sees. Good names say <b>what</b> a thing is or does, so nobody has to decode it.',
      code: [
        '# Hoshi Bento · same logic, two sets of names',
        'def calc(d, f):',
        '    t = 0',
        '    for x in d:',
        '        t += x[1] * x[2]',
        '    if f:',
        '        t += 300',
        '    return t',
        '',
        'DELIVERY_FEE_YEN = 300',
        '',
        'def order_total_yen(lines, is_delivery):',
        '    subtotal = 0',
        '    for name, unit_price, quantity in lines:',
        '        subtotal += unit_price * quantity',
        '    if is_delivery:',
        '        subtotal += DELIVERY_FEE_YEN',
        '    return subtotal',
        '',
        'ITEMS = [("karaage", 680, 2), ("salmon", 820, 1)]',
        'print(calc(ITEMS, True))             # 2480',
        'print(order_total_yen(ITEMS, True))  # 2480'
      ].join('\n'),
      html:
        k.card(P + 'c', 20, 20, 410, 'order.py', 9, 'blue') +
        k.I(P + 'res', 20, 222, '<span class="chip green">→ ¥2,480</span>', {}) +
        k.title(P + 't1', 450, 20, 330, 'Questions a new reader must ask') +
        Q.map(function (q, i) { return k.row(qIds[i], 450, 42 + i * 40, 330, '?', q, 'amber'); }).join('') +
        k.meter(P + 'm', 450, 250, 330, 'Open questions', 'amber') +
        k.title(P + 't2', 450, 20, 330, 'Name length follows scope') +
        k.row(P + 's0', 450, 44, 330, '✓', '<code>i</code> inside a 2-line loop: short is fine', 'green') +
        k.row(P + 's1', 450, 96, 330, '✗', '<code>n</code> used across a 300-line module: too short', 'red') +
        k.row(P + 's2', 450, 148, 330, '✓', '<code>DELIVERY_FEE_YEN</code> used in 4 files: say it in full', 'green') +
        k.title(P + 't3', 450, 20, 330, 'One word per idea') +
        k.row(P + 'w0', 450, 44, 330, '✗', 'Three verbs, one idea: <code>fetch_order</code> · <code>get_customer</code> · <code>retrieve_menu</code>', 'red') +
        k.row(P + 'w1', 450, 120, 330, '✓', 'One verb, one meaning: <code>get_order</code> · <code>get_customer</code> · <code>get_menu</code>', 'green') +
        k.note(P + 'n', 20, 300, 760) +
        k.moral(P + 'moral', 'A good name answers the reader’s question before they ask it'),
      steps: [
        { line: [1, 2, 3, 4, 5, 6, 7, 19, 20], say: 'This function works: it returns <b>¥2,480</b> for Aiko’s lunch order. But read only the names. Can you tell <b>what it does</b>?', run: function (a) {
          k.paint(a, base);
          TC.lines(a, P + 'c', V.code[0], {});
        }, wait: 3400 },
        { line: [1, 3, 4, 5, 6], say: 'A new reader has to ask <b>five questions</b> before they can trust it. Every vague name is a question someone must answer by reading the body.', run: function (a) {
          k.paint(a, base.concat([P + 't1', P + 'm'], qIds));
          TC.lines(a, P + 'c', V.code[0], TC.mk('hot', [0, 2, 3, 4, 5]));
          qs(a, 0); meter(a, 0);
        }, wait: 3600 },
        { line: [11], say: 'Name a function for the <b>result it gives</b>: <code>order_total_yen</code>. The unit is in the name, so nobody wonders if it is yen or cents.', run: function (a) {
          k.paint(a, base.concat([P + 't1', P + 'm'], qIds));
          TC.lines(a, P + 'c', V.code[1], TC.mk('good', [0], 'hot', [2, 3, 4, 5]), [0]);
          qs(a, 1); meter(a, 2);
        }, wait: 3400 },
        { line: [13, 14], say: 'Unpack the tuple into names: <code>unit_price</code> and <code>quantity</code> say what <code>x[1]</code> and <code>x[2]</code> hid.', run: function (a) {
          k.paint(a, base.concat([P + 't1', P + 'm'], qIds));
          TC.lines(a, P + 'c', V.code[2], TC.mk('good', [0, 2, 3], 'hot', [4, 5]), [0, 2, 3]);
          qs(a, 3); meter(a, 3);
        }, wait: 3400 },
        { line: [11, 15], say: 'A boolean reads best as a <b>yes/no question</b>: <code>is_delivery</code>, <code>has_coupon</code>. Then <code>if is_delivery:</code> reads like English.', run: function (a) {
          k.paint(a, base.concat([P + 't1', P + 'm'], qIds));
          TC.lines(a, P + 'c', V.code[3], TC.mk('good', [0, 2, 3, 4], 'hot', [5]), [0, 4]);
          qs(a, 4); meter(a, 4);
        }, wait: 3400 },
        { line: [9, 12, 16, 17], say: 'Last, <code>t</code> becomes <code>subtotal</code> and 300 gets a name. <b>Zero</b> open questions, and the result is still ¥2,480.', run: function (a) {
          k.paint(a, base.concat([P + 't1', P + 'm'], qIds));
          TC.lines(a, P + 'c', V.code[4], TC.mk('good', [0, 2, 3, 4, 5, 6, 7, 8]), [0, 3, 5, 7, 8]);
          qs(a, 5); meter(a, 5);
        }, wait: 3400 },
        { line: [13], say: 'How long should a name be? <b>As long as its scope.</b> A loop counter can be <code>i</code>; a name used across files must say everything.', run: function (a) {
          k.paint(a, base.concat([P + 't2', P + 's0', P + 's1', P + 's2']));
          TC.lines(a, P + 'c', V.code[4], {});
        }, wait: 3400 },
        { line: [11], say: 'Pick <b>one word per idea</b> and keep it. If the team mixes fetch, get and retrieve, readers assume they do different things.', run: function (a) {
          k.paint(a, base.concat([P + 't3', P + 'w0', P + 'w1', P + 'n']));
          TC.lines(a, P + 'c', V.code[4], {});
          k.say(a, P + 'n', 'blue', 'Names are read far more often than they are written. Spending a minute on a name saves every future reader that minute.');
        }, wait: 3600 },
        { line: [20, 21], say: 'Same logic, same ¥2,480. Only the names changed, and the code now <b>explains itself</b>.', run: function (a) {
          k.paint(a, base.concat([P + 't1', P + 'm', P + 'moral'], qIds));
          TC.lines(a, P + 'c', V.code[4], TC.mk('good', [0, 2, 4, 6]));
          qs(a, 5); meter(a, 5);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Small functions, one job ======================= */
  (function () {
    var P = 'tcleancode-core-sf-', k = TC.kit();
    var JOBS = [[1, 5], [6, 8], [9, 10], [11, 12]];        /* before-card line ranges: check, total, format, save */
    var TONE = ['bad', 'cool', 'pur', 'hot'];
    var BEFORE_LINES = 14, AFTER_LINES = 6, ANDS = 3;
    var jobLines = JOBS.reduce(function (s, j) { return s + j[1] - j[0] + 1; }, 0);
    if (jobLines + 2 !== BEFORE_LINES || ANDS !== JOBS.length - 1 || AFTER_LINES !== JOBS.length + 2) throw new Error('tcleancode-small-functions');
    var V = {
      code: {
        before: ['def process_order(order):', '    lines = order["lines"]', '    if not lines:', '        raise ValueError("empty order")',
          '    if sum(q for _, _, q in lines) > 20:', '        raise ValueError("too many boxes")', '    total = 0', '    for _, price, qty in lines:',
          '        total += price * qty', '    text = "Order " + order["id"]', '    text += ": ¥" + format(total, ",")',
          '    with open("receipts.txt", "a") as f:', '        f.write(text + "\\n")', '    return text'],
        after: ['def process_order(order):', '    check_order(order)', '    total = order_total_yen(order)', '    receipt = format_receipt(order, total)',
          '    save_receipt(receipt)', '    return receipt'],
        k0: ['def check_order(order):', '    if not order["lines"]: raise …'],
        k1: ['def order_total_yen(order):', '    return sum(p * q for _, p, q in …)'],
        k2: ['def format_receipt(order, total):', '    return f"Order {…}: ¥{total:,}"'],
        k3: ['def save_receipt(receipt):', '    with open("receipts.txt", "a") as f: …']
      }
    };
    var jobMarks = function (upto, fade) {
      var o = {};
      JOBS.forEach(function (j, n) { TC.span(j[0], j[1]).forEach(function (l) { o[l] = n < fade ? 'fade' : (n < upto ? TONE[n] : undefined); }); });
      Object.keys(o).forEach(function (l) { if (!o[l]) delete o[l]; });
      return o;
    };
    var KC = ['k0', 'k1', 'k2', 'k3'];
    var minis = function (a, n) { KC.forEach(function (c, i) { TC.lines(a, P + c, V.code[c], i < n ? TC.mk(TONE[i], [0]) : {}); }); };
    var legend = [P + 'l0', P + 'l1', P + 'l2', P + 'l3'];
    S.push({
      level: 'core', id: 'small-functions', title: 'Small Functions, One Job', pillar: 'Functions', file: 'orders.py',
      tag: 'A function should do <b>one job</b> at one level of detail. Split a long one into named steps and the top function reads like a <b>table of contents</b>.',
      code: [
        '# Hoshi Bento · one function, one job',
        'MAX_BOXES = 20',
        '',
        'def check_order(order):',
        '    if not order["lines"]:',
        '        raise ValueError("empty order")',
        '    if sum(q for _, _, q in order["lines"]) > MAX_BOXES:',
        '        raise ValueError("too many boxes")',
        '',
        'def order_total_yen(order):',
        '    return sum(p * q for _, p, q in order["lines"])',
        '',
        'def format_receipt(order, total):',
        '    return f"Order {order[\'id\']}: ¥{total:,}"',
        '',
        'def save_receipt(receipt):',
        '    with open("receipts.txt", "a", encoding="utf-8") as f:',
        '        f.write(receipt + "\\n")',
        '',
        'def process_order(order):',
        '    check_order(order)',
        '    total = order_total_yen(order)',
        '    receipt = format_receipt(order, total)',
        '    save_receipt(receipt)',
        '    return receipt',
        '',
        'order = {"id": "A-17", "lines": [("karaage", 680, 2), ("salmon", 820, 1)]}',
        'print(process_order(order))  # Order A-17: ¥2,180'
      ].join('\n'),
      html:
        k.card(P + 'c', 20, 20, 410, 'orders.py', 14, 'blue') +
        k.I(P + 'l0', 20, 298, '<span class="chip red">Check input</span>', {}) +
        k.I(P + 'l1', 126, 298, '<span class="chip blue">Add up</span>', {}) +
        k.I(P + 'l2', 210, 298, '<span class="chip purple">Format</span>', {}) +
        k.I(P + 'l3', 296, 298, '<span class="chip amber">Save</span>', {}) +
        KC.map(function (c, i) { return k.card(P + c, 450, 18 + i * 77, 330, 'extracted', 2, ['red', 'blue', 'purple', 'amber'][i]); }).join('') +
        k.note(P + 'n', 20, 340, 760) +
        k.meter(P + 'm0', 20, 340, 370, 'Lines in the longest function', 'green') +
        k.meter(P + 'm1', 410, 340, 370, 'Jobs you can test on their own', 'green') +
        k.moral(P + 'moral', 'One function, one job: if you need “and” to describe it, split it'),
      steps: [
        { line: [19], say: 'Aiko must change how receipts look. The code lives in <b>process_order</b>: 14 lines that work, but she has to read all of them to find the receipt part.', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, {});
        }, wait: 3600 },
        { line: [19], say: 'Colour each line by what it does. One function holds <b>four jobs</b>: check, add up, format and save.', run: function (a) {
          k.paint(a, [P + 'c'].concat(legend));
          TC.lines(a, P + 'c', V.code.before, jobMarks(4, 0));
        }, wait: 3400 },
        { line: [19], say: 'Try the <b>“and” test</b>: describe the function in one sentence. Every “and” you need is a sign of another job.', run: function (a) {
          k.paint(a, [P + 'c', P + 'n'].concat(legend));
          TC.lines(a, P + 'c', V.code.before, jobMarks(4, 0));
          k.say(a, P + 'n', 'amber', '“It checks the order <b>and</b> adds it up <b>and</b> formats a receipt <b>and</b> saves it.” Three “and”s, four jobs.');
        }, wait: 3800 },
        { line: [3, 4, 5, 6, 7, 9, 10], say: '<b>Extract</b> each job into a function whose name says the job: <code>check_order</code> and <code>order_total_yen</code>.', run: function (a) {
          k.paint(a, [P + 'c', P + 'k0', P + 'k1'].concat(legend));
          TC.lines(a, P + 'c', V.code.before, jobMarks(4, 2));
          minis(a, 2);
        }, wait: 3400 },
        { line: [12, 13, 15, 16, 17], say: 'Then the receipt text and the file write: <code>format_receipt</code> and <code>save_receipt</code>.', run: function (a) {
          k.paint(a, [P + 'c', P + 'k0', P + 'k1', P + 'k2', P + 'k3'].concat(legend));
          TC.lines(a, P + 'c', V.code.before, jobMarks(4, 4));
          minis(a, 4);
        }, wait: 3400 },
        { line: [19, 20, 21, 22, 23, 24], say: 'What is left of <b>process_order</b> reads like a <b>table of contents</b>: four named steps, top to bottom.', run: function (a) {
          k.paint(a, [P + 'c', P + 'k0', P + 'k1', P + 'k2', P + 'k3']);
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [1, 2, 3, 4]), [0, 1, 2, 3, 4, 5]);
          minis(a, 4);
        }, wait: 3400 },
        { line: [20, 21, 22, 23], say: 'Keep <b>one level of detail</b> per function. The top talks about steps; loops, f-strings and files live one level down.', run: function (a) {
          k.paint(a, [P + 'c', P + 'k0', P + 'k1', P + 'k2', P + 'k3', P + 'n']);
          TC.lines(a, P + 'c', V.code.after, TC.mk('cool', [1, 2, 3, 4]));
          minis(a, 4);
          k.say(a, P + 'n', 'blue', 'Mixing levels makes the reader jump between <b>why</b> (the steps) and <b>how</b> (the loops) on every line.');
        }, wait: 3600 },
        { line: [12, 13], say: 'Aiko’s change now touches only <b>format_receipt</b>. The longest function went from <b>14</b> lines to <b>6</b>, and every job can be tested alone.', run: function (a) {
          k.paint(a, [P + 'c', P + 'k0', P + 'k1', P + 'k2', P + 'k3', P + 'm0', P + 'm1']);
          TC.lines(a, P + 'c', V.code.after, {});
          minis(a, 4);
          a.add(P + 'k2-1', 'tcleancode-good');
          TC.setMeter(a, P + 'm0', AFTER_LINES / BEFORE_LINES, BEFORE_LINES + ' → ' + AFTER_LINES);
          TC.setMeter(a, P + 'm1', 1, '0 → ' + JOBS.length);
        }, wait: 3600 },
        { line: [27], say: 'Same output, <b>Order A-17: ¥2,180</b>. Small, well-named functions make the next change cheap.', run: function (a) {
          k.paint(a, [P + 'c', P + 'k0', P + 'k1', P + 'k2', P + 'k3', P + 'moral']);
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [1, 2, 3, 4]));
          minis(a, 4);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Comments vs clear code ======================= */
  (function () {
    var P = 'tcleancode-core-cm-', k = TC.kit();
    var KINDS = ['explains a bad name', 'repeats the code', 'out of date'];
    var WRITTEN = 2023, CHANGED = 2025, OLD_CUT = [10, 0], NEW_CUT = [10, 30], LEAVE = [10, 45];
    if (KINDS.length !== 3 || CHANGED <= WRITTEN || OLD_CUT[1] === NEW_CUT[1] || LEAVE[1] - NEW_CUT[1] !== 15) throw new Error('tcleancode-comments');
    var V = {
      code: {
        before: ['# check time', 'def chk(h, m):', '    # if h is less than 10 return true', '    if h < 10: return True', '    # cutoff is 10:00',
          '    if h == 10 and m <= 30: return True', '    return False'],
        clean: ['SAME_DAY_CUTOFF = (10, 30)', '', 'def can_deliver_today(hour, minute):', '    return (hour, minute) <= SAME_DAY_CUTOFF'],
        why: ['# Orders up to 10:30 go out the same day:', '# the kitchen starts the lunch run at 10:45.', 'SAME_DAY_CUTOFF = (10, 30)', '',
          'def can_deliver_today(hour, minute):', '    return (hour, minute) <= SAME_DAY_CUTOFF']
      }
    };
    var rIds = [P + 'r0', P + 'r1', P + 'r2'];
    S.push({
      level: 'core', id: 'comments', title: 'Comments vs Clear Code', pillar: 'Comments', file: 'cutoff.py',
      tag: 'Code is run and tested; comments are not, so they <b>drift</b>. Say <b>what</b> in the code itself and keep comments for <b>why</b>.',
      code: [
        '# Hoshi Bento · comments that earn their place',
        'from datetime import date',
        '',
        '# Orders up to 10:30 go out the same day:',
        '# the kitchen starts the lunch run at 10:45.',
        'SAME_DAY_CUTOFF = (10, 30)',
        '',
        'def can_deliver_today(hour, minute):',
        '    return (hour, minute) <= SAME_DAY_CUTOFF',
        '',
        'def is_senior(birth_year, today):',
        '    """True if the customer turns 65 or more this calendar year."""',
        '    return today.year - birth_year >= 65',
        '',
        '# TODO(Mira, 2027-01): read the cutoff from the shop settings table.',
        'print(can_deliver_today(10, 15))          # True',
        'print(is_senior(1958, date(2026, 4, 1)))  # True'
      ].join('\n'),
      html:
        k.card(P + 'c', 20, 20, 410, 'cutoff.py', 7, 'blue') +
        k.title(P + 'tv', 450, 20, 330, 'What each comment does') +
        k.row(P + 'r0', 450, 44, 330, '✗', '<code># check time</code> explains a bad name', 'amber') +
        k.row(P + 'r1', 450, 92, 330, '✗', '<code># if h is less…</code> repeats the code', 'amber') +
        k.row(P + 'r2', 450, 140, 330, '✗', '<code># cutoff is 10:00</code> is out of date: it lies', 'red') +
        k.row(P + 'd0', 20, 196, 410, '1', '2023 · Ken writes the check and the comment: cutoff 10:00', 'gray') +
        k.row(P + 'd1', 20, 246, 410, '2', '2025 · the kitchen gets faster. The code moves to 10:30; the comment stays.', 'red') +
        k.meter(P + 'm', 450, 196, 330, 'Comments that add nothing or mislead', 'green') +
        k.title(P + 'tg', 450, 20, 330, 'Comments that earn their place') +
        k.row(P + 'g0', 450, 44, 330, '1', '<b>Why</b>: a business rule or a reason the code cannot show', 'green') +
        k.row(P + 'g1', 450, 96, 330, '2', '<b>Warning</b>: “slow: calls the payment API”', 'green') +
        k.row(P + 'g2', 450, 148, 330, '3', '<b>TODO</b> with an owner and a date', 'green') +
        k.row(P + 'g3', 450, 200, 330, '4', '<b>Docstring</b> on a function other people call', 'green') +
        k.title(P + 'tf', 450, 20, 330, 'Before you write a comment') +
        k.row(P + 'f0', 450, 44, 330, '1', 'Can a <b>better name</b> say it? Rename.', 'blue') +
        k.row(P + 'f1', 450, 96, 330, '2', 'Can a <b>constant or a small function</b> say it? Extract.', 'blue') +
        k.row(P + 'f2', 450, 148, 330, '3', 'Is it <b>why</b>, a warning or public usage? Write it.', 'green') +
        k.row(P + 'f3', 450, 200, 330, '4', 'Otherwise, leave it out.', 'gray') +
        k.note(P + 'n', 20, 300, 760) +
        k.moral(P + 'moral', 'Code says what; comments say why'),
      steps: [
        { line: [7, 8], say: 'Ken’s same-day check has <b>three comments</b> for four lines of code. Do they help the next reader?', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, {});
        }, wait: 3200 },
        { line: [7], say: 'The first comment exists only because <code>chk</code> says nothing. Fix the <b>name</b> and the comment has no job left.', run: function (a) {
          k.paint(a, [P + 'c', P + 'tv', P + 'r0']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [0, 1]));
          TC.setRow(a, P + 'r0', 'amber', '✗');
        }, wait: 3400 },
        { line: [8], say: 'The second one <b>repeats the code</b> in English. Now the reader reads everything twice, and the two copies can disagree.', run: function (a) {
          k.paint(a, [P + 'c', P + 'tv', P + 'r0', P + 'r1']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [2, 3]));
        }, wait: 3400 },
        { line: [5], say: 'The third one <b>lies</b>. In 2025 the cutoff moved to 10:30: the code was changed and tested, the comment was not.', run: function (a) {
          k.paint(a, [P + 'c', P + 'tv', P + 'd0', P + 'd1'].concat(rIds));
          TC.lines(a, P + 'c', V.code.before, TC.mk('bad', [4], 'good', [5]));
        }, wait: 3600 },
        { line: [5, 7, 8], say: 'Rename, give the cutoff a <b>named constant</b>, and delete all three comments. The code now says <b>what</b> it does by itself.', run: function (a) {
          k.paint(a, [P + 'c', P + 'tv', P + 'm'].concat(rIds));
          TC.lines(a, P + 'c', V.code.clean, TC.mk('good', [0, 2, 3]), [0, 2, 3]);
          rIds.forEach(function (id) { TC.setRow(a, id, 'green', '✓'); });
          TC.setMeter(a, P + 'm', 0, KINDS.length + ' → 0', 'green');
        }, wait: 3600 },
        { line: [3, 4, 5], say: 'What code cannot say is <b>why</b> the cutoff is 10:30: the kitchen leaves at 10:45. That comment earns its place.', run: function (a) {
          k.paint(a, [P + 'c', P + 'n']);
          TC.lines(a, P + 'c', V.code.why, TC.mk('cool', [0, 1]), [0, 1]);
          k.say(a, P + 'n', 'blue', 'If the kitchen changes its schedule, this comment tells the next developer <b>which number to move</b> and why.');
        }, wait: 3600 },
        { line: [11, 14], say: 'Other comments that help: a <b>warning</b>, a <b>TODO with an owner</b> and a date, and a <b>docstring</b> on functions others call.', run: function (a) {
          k.paint(a, [P + 'c', P + 'tg', P + 'g0', P + 'g1', P + 'g2', P + 'g3']);
          TC.lines(a, P + 'c', V.code.why, TC.mk('cool', [0, 1]));
        }, wait: 3600 },
        { line: [7, 8], say: 'Before writing a comment, first try to <b>say it in code</b>: a name, a constant or a small function.', run: function (a) {
          k.paint(a, [P + 'c', P + 'tf', P + 'f0', P + 'f1', P + 'f2', P + 'f3']);
          TC.lines(a, P + 'c', V.code.why, {});
        }, wait: 3600 },
        { line: [15, 16], say: 'Fewer comments, but each one is <b>true and useful</b>.', run: function (a) {
          k.paint(a, [P + 'c', P + 'moral']);
          TC.lines(a, P + 'c', V.code.why, TC.mk('cool', [0, 1], 'good', [4, 5]));
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 4. Magic numbers & formatting ======================= */
  (function () {
    var P = 'tcleancode-core-mg-', k = TC.kit();
    var TAX = 0.08, FREE_MIN = 3000, FEE = 300;     /* reduced consumption-tax rate for take-out food in Japan (as of 2026) */
    var total = function (s) { var t = Math.floor(s * TAX + 1e-9); return [t, s >= FREE_MIN ? 0 : FEE, s + t + (s >= FREE_MIN ? 0 : FEE)]; };
    var ORD = [2180, 3260];
    var R = ORD.map(total);
    var HITS = [['order.py', 1], ['cart.py', 1], ['mail.py', 1], ['app.py', 0]];   /* 1 = free-delivery rule, 0 = something else */
    if (R[0].join() !== '174,300,2654' || R[1].join() !== '260,0,3520' || HITS.length !== 4 ||
      HITS.filter(function (h) { return h[1]; }).length !== 3) throw new Error('tcleancode-magic-numbers');
    var V = {
      code: {
        before: ['def total(s):', '    t = int(s * 0.08)', '    if s >= 3000:', '        return s + t', '    return s + t + 300'],
        after: ['TAX_RATE_TAKEOUT = 0.08', 'FREE_DELIVERY_MIN_YEN = 3000', 'DELIVERY_FEE_YEN = 300', '',
          'def total_with_tax_yen(subtotal_yen):', '    tax_yen = int(subtotal_yen * TAX_RATE_TAKEOUT)',
          '    if subtotal_yen >= FREE_DELIVERY_MIN_YEN:', '        return subtotal_yen + tax_yen', '    return subtotal_yen + tax_yen + DELIVERY_FEE_YEN'],
        messy: ['def  delivery_fee_yen( subtotal_yen ):', '  if subtotal_yen>=FREE_DELIVERY_MIN_YEN :', '        return 0', '  return   DELIVERY_FEE_YEN'],
        tidy: ['def delivery_fee_yen(subtotal_yen):', '    if subtotal_yen >= FREE_DELIVERY_MIN_YEN:', '        return 0', '    return DELIVERY_FEE_YEN']
      }
    };
    var hitIds = HITS.map(function (h, i) { return P + 'h' + i; });
    var hits = function (a, judged) {
      HITS.forEach(function (h, i) { TC.setRow(a, hitIds[i], judged ? (h[1] ? 'green' : 'red') : 'amber', judged ? (h[1] ? '✓' : '✗') : '?'); });
    };
    var res = function (a) {
      ORD.forEach(function (s, i) {
        a.text(P + 'o' + i + 'v', TC.yen(s) + ' + ' + TC.yen(R[i][0]) + ' + ' + TC.yen(R[i][1]) + ' = <b>' + TC.yen(R[i][2]) + '</b>');
      });
    };
    S.push({
      level: 'core', id: 'magic-numbers', title: 'Magic Numbers & Formatting', pillar: 'Constants', file: 'pricing.py',
      tag: 'A bare number like <b>3000</b> hides its meaning and its other copies. Give it a <b>name with a unit</b>, then let consistent formatting make the code easy to scan.',
      code: [
        '# Hoshi Bento · named constants · example prices',
        'TAX_RATE_TAKEOUT = 0.08        # reduced rate for take-out food (Japan, as of 2026)',
        'FREE_DELIVERY_MIN_YEN = 3000',
        'DELIVERY_FEE_YEN = 300',
        '',
        '',
        'def delivery_fee_yen(subtotal_yen):',
        '    if subtotal_yen >= FREE_DELIVERY_MIN_YEN:',
        '        return 0',
        '    return DELIVERY_FEE_YEN',
        '',
        '',
        'def total_with_tax_yen(subtotal_yen):',
        '    tax_yen = int(subtotal_yen * TAX_RATE_TAKEOUT)',
        '    return subtotal_yen + tax_yen + delivery_fee_yen(subtotal_yen)',
        '',
        '',
        'print(total_with_tax_yen(2180))  # 2180 + 174 + 300 = 2654',
        'print(total_with_tax_yen(3260))  # 3260 + 260 + 0 = 3520'
      ].join('\n'),
      html:
        k.card(P + 'c', 20, 20, 410, 'pricing.py', 9, 'blue') +
        k.title(P + 'th', 450, 20, 330, 'Search the code for “3000”') +
        HITS.map(function (h, i) {
          var txt = ['order.py · <code>if s >= 3000:</code> free delivery', 'cart.py · <code>if cart_sum >= 3000:</code> free delivery',
            'mail.py · “Free delivery over ¥3000!”', 'app.py · <code>timeout = 3000</code> milliseconds!'][i];
          return k.row(hitIds[i], 450, 44 + i * 46, 330, '?', txt, 'amber');
        }).join('') +
        k.title(P + 'tr', 20, 226, 410, 'Two orders · subtotal + tax + delivery') +
        k.row(P + 'o0', 20, 248, 410, 'A', '<span id="' + P + 'o0v">–</span>', 'blue') +
        k.row(P + 'o1', 20, 284, 410, 'B', '<span id="' + P + 'o1v">–</span>', 'blue') +
        k.title(P + 'tu', 450, 20, 330, 'Put the unit in the name') +
        k.row(P + 'u0', 450, 44, 330, '✗', '<code>TIMEOUT = 3000</code>: seconds or milliseconds?', 'red') +
        k.row(P + 'u1', 450, 92, 330, '✓', '<code>TIMEOUT_MS = 3000</code>', 'green') +
        k.row(P + 'u2', 450, 140, 330, '✗', '<code>FEE = 300</code>: yen? per order or per box?', 'red') +
        k.row(P + 'u3', 450, 188, 330, '✓', '<code>DELIVERY_FEE_YEN = 300</code>', 'green') +
        k.card(P + 'f', 450, 20, 330, 'pricing.py · same logic', 4, 'purple') +
        k.I(P + 'pep', 450, 128, '<div class="tcleancode-chips"><span class="chip green">4-space indents</span><span class="chip green">snake_case names</span>' +
          '<span class="chip green">CAPS for constants</span><span class="chip green">2 blank lines between functions</span><span class="chip blue">a formatter does the rest</span></div>',
          { w: 330, cls: 'hidden' }) +
        k.note(P + 'n', 20, 330, 760) +
        k.moral(P + 'moral', 'Name every number that means something, and let a formatter decide the layout'),
      steps: [
        { line: [12, 13, 14], say: 'Ken’s pricing code works. But what are <b>0.08</b>, <b>3000</b> and <b>300</b>? The code knows; the reader has to <b>guess</b>.', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, {});
        }, wait: 3400 },
        { line: [1, 2, 3], say: 'These are <b>magic numbers</b>: values with a meaning but no name. 0.08 is the take-out tax rate, 3000 the free-delivery minimum, 300 the fee.', run: function (a) {
          k.paint(a, [P + 'c', P + 'n']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [1, 2, 4]));
          k.say(a, P + 'n', 'amber', 'In Japan, take-out food uses the reduced consumption-tax rate of <b>8%</b> (as of 2026). Nothing in <code>0.08</code> tells you that.');
        }, wait: 3600 },
        { line: [2], say: 'Marketing wants free delivery from ¥3,500. A search for 3000 finds <b>four</b> places, and one is a <b>timeout in milliseconds</b>.', run: function (a) {
          k.paint(a, [P + 'c', P + 'th'].concat(hitIds));
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [2]));
          hits(a, false);
        }, wait: 3600 },
        { line: [2], say: 'Three hits are the delivery rule and one is not. Miss one and prices disagree; change the wrong one and the <b>app breaks</b>.', run: function (a) {
          k.paint(a, [P + 'c', P + 'th'].concat(hitIds));
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [2]));
          hits(a, true);
        }, wait: 3600 },
        { line: [1, 2, 3, 12, 13, 14], say: 'Give each number a <b>name</b> in one place. Now the rule change is <b>one line</b>, and the timeout is never touched.', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [0, 1, 2]), [0, 1, 2, 4, 5, 6, 7, 8]);
        }, wait: 3400 },
        { line: [17, 18], say: 'Same results as before: order A pays <b>¥2,654</b>, order B is over ¥3,000 so delivery is free: <b>¥3,520</b>.', run: function (a) {
          k.paint(a, [P + 'c', P + 'tr', P + 'o0', P + 'o1']);
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [0, 1, 2]));
          res(a);
        }, wait: 3600 },
        { line: [1, 2, 3], say: 'Put the <b>unit</b> in the name: <code>_YEN</code>, <code>_MS</code>, <code>_DAYS</code>. Unit mix-ups are a classic, expensive bug.', run: function (a) {
          k.paint(a, [P + 'c', P + 'tu', P + 'u0', P + 'u1', P + 'u2', P + 'u3', P + 'tr', P + 'o0', P + 'o1']);
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [0, 1, 2]));
          res(a);
        }, wait: 3400 },
        { line: [6, 7, 8, 9], say: 'Formatting is the other half of readability. Odd indents and random spaces make the eye <b>stumble</b>, even when the logic is right.', run: function (a) {
          k.paint(a, [P + 'c', P + 'f']);
          TC.lines(a, P + 'c', V.code.after, {});
          TC.lines(a, P + 'f', V.code.messy, TC.mk('bad', [0, 1, 3]));
        }, wait: 3400 },
        { line: [4, 5, 6, 7, 8, 9], say: 'Follow <b>PEP 8</b>, then let a formatter such as Black or Ruff settle the layout, so reviews talk about logic, not spaces.', run: function (a) {
          k.paint(a, [P + 'c', P + 'f', P + 'pep']);
          TC.lines(a, P + 'c', V.code.after, {});
          TC.lines(a, P + 'f', V.code.tidy, TC.mk('good', [0, 1, 3]), [0, 1, 3]);
        }, wait: 3600 },
        { line: [17, 18], say: 'Named numbers and a steady layout: the code reads <b>at a glance</b>.', run: function (a) {
          k.paint(a, [P + 'c', P + 'f', P + 'moral']);
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [0, 1, 2]));
          TC.lines(a, P + 'f', V.code.tidy, {});
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'naming': {
      facts: [['Intention-revealing name', 'Says why the thing exists and what it holds or returns, so the body does not have to be read'],
        ['Boolean naming', 'Phrase it as a question: <code>is_open</code>, <code>has_coupon</code>, <code>can_retry</code>'],
        ['Scope rule', 'The wider a name is used, the longer and more precise it should be'],
        ['PEP 8 casing', '<code>snake_case</code> for functions and variables, <code>CapWords</code> for classes, <code>UPPER_CASE</code> for constants']],
      pitfalls: ['Abbreviations only the author understands (<code>calcTtlAmt</code>, <code>usr_cnt2</code>).',
        'Names that lie after a change: <code>user_list</code> that is now a dict.',
        'Noise words that add nothing: <code>data</code>, <code>info</code>, <code>manager</code>, <code>do_stuff</code>.'],
      uses: ['Code review: “I had to read the body to understand this name” is a fair comment.',
        'Renaming is the cheapest refactoring; editors rename every use safely.'],
      interview: [{ q: 'What makes a variable name good?', a: 'It tells the reader what the value means (and its unit if any) without reading the code around it, it is as long as its scope needs, and it uses the team’s agreed words.' },
        { q: 'How do you name a boolean?', a: 'As a yes/no question that reads well in an <code>if</code>: <code>is_paid</code>, <code>has_stock</code>. Avoid negatives like <code>not_disabled</code>.' }]
    },
    'small-functions': {
      facts: [['Single responsibility (for functions)', 'A function does one job; you can describe it without “and”'],
        ['Level of abstraction', 'All lines in a function work at the same level: steps, or details, not both'],
        ['Stepdown rule', 'Read top to bottom: each function is followed by the ones it calls'],
        ['Extract Function', 'The refactoring that moves a block into a new, named function']],
      pitfalls: ['Splitting into tiny functions with meaningless names (<code>part1</code>, <code>helper2</code>): worse than one clear function.',
        'Extracting functions that need six parameters: a sign the split line is in the wrong place.',
        'Counting lines instead of jobs: a 20-line function with one job can be fine.'],
      uses: ['Making a change safe: Aiko only edits <code>format_receipt</code> and only its test must change.',
        'Unit tests: each small job can be tested without files or databases.'],
      interview: [{ q: 'How small should a function be?', a: 'Small enough to do one job at one level of detail. A good test is whether its name describes everything it does without “and”.' },
        { q: 'Why can many small functions be harder to read?', a: 'If names are vague or the split ignores natural steps, readers must jump around to follow the logic. Split along real jobs and name each one well.' }]
    },
    'comments': {
      facts: [['Redundant comment', 'Repeats what the code already says; costs reading time and can drift'],
        ['Stale comment', 'Was true once; the code changed and the comment did not'],
        ['Why comment', 'Explains a reason, rule or constraint the code cannot express'],
        ['Docstring', 'The first string in a function, class or module; tools such as <code>help()</code> show it (PEP 257)']],
      pitfalls: ['Commenting out old code “just in case”: version control already remembers it.',
        'A TODO with no owner and no date: nobody will ever do it.',
        'Using a comment to excuse a confusing name instead of fixing the name.'],
      uses: ['Explaining a business rule (cutoff times, legal retention periods) next to the constant.',
        'Warnings about surprising cost or side effects: “slow”, “not thread-safe”, “calls a paid API”.'],
      interview: [{ q: 'When is a comment a code smell?', a: 'When it explains what the code does because the code is unclear. Improve names or extract a function, then the comment is not needed.' },
        { q: 'Which comments should stay?', a: 'Ones that say why, warn about consequences, record a TODO with an owner, or document a public API.' }]
    },
    'magic-numbers': {
      facts: [['Magic number', 'A literal with a meaning but no name (<code>0.08</code>, <code>3000</code>)'],
        ['Named constant', 'One <code>UPPER_CASE</code> name in one place; every use refers to it'],
        ['PEP 8 basics', '4-space indents, <code>snake_case</code>, 2 blank lines around top-level functions, limited line length (79 in PEP 8)'],
        ['Formatter', 'A tool (Black, Ruff format) that rewrites layout automatically, so style needs no debate']],
      pitfalls: ['Naming the value instead of the meaning: <code>THREE_THOUSAND = 3000</code>.',
        'One constant reused for two meanings because the numbers happen to match.',
        'Mixing formatting changes with logic changes in one commit: the diff hides the real change.'],
      uses: ['Pricing rules, limits, timeouts and retry counts in a settings or constants module.',
        'A formatter in pre-commit and CI keeps every file in one style.'],
      interview: [{ q: 'Why are magic numbers risky?', a: 'Readers cannot tell what they mean, and when a rule changes you must find every copy, including look-alike numbers that mean something else.' },
        { q: 'Why use an automatic formatter?', a: 'It removes style arguments from reviews, keeps diffs small and consistent, and lets people focus on logic.' }]
    }
  });
})();
