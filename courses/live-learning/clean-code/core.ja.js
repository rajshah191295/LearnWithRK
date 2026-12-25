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
    var Q = ['<code>calc</code> は何を計算する？', '<code>d</code> の中身は？', '<code>x[1]</code> と <code>x[2]</code> は何？',
      '<code>f</code> は何を切り替える？', '<code>t</code> と <code>300</code> は何？'];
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
      level: 'core', id: 'naming', title: '意味が伝わる名前', pillar: '命名', file: 'names.py',
      tag: '名前は、読み手が最初に目にする<b>ドキュメント</b>です。良い名前はそれが<b>何</b>であり何をするかを伝えるので、誰も解読しなくて済みます。',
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
        k.title(P + 't1', 450, 20, 330, '初めての読み手が抱く疑問') +
        Q.map(function (q, i) { return k.row(qIds[i], 450, 42 + i * 40, 330, '?', q, 'amber'); }).join('') +
        k.meter(P + 'm', 450, 250, 330, '未解決の疑問', 'amber') +
        k.title(P + 't2', 450, 20, 330, '名前の長さはスコープに合わせる') +
        k.row(P + 's0', 450, 44, 330, '✓', '2 行のループ内の <code>i</code>：短くて大丈夫', 'green') +
        k.row(P + 's1', 450, 96, 330, '✗', '300 行のモジュール全体で使う <code>n</code>：短すぎる', 'red') +
        k.row(P + 's2', 450, 148, 330, '✓', '4 つのファイルで使う <code>DELIVERY_FEE_YEN</code>：省略しない', 'green') +
        k.title(P + 't3', 450, 20, 330, '一つの概念に一つの言葉') +
        k.row(P + 'w0', 450, 44, 330, '✗', '一つの概念に三つの動詞：<code>fetch_order</code> · <code>get_customer</code> · <code>retrieve_menu</code>', 'red') +
        k.row(P + 'w1', 450, 120, 330, '✓', '一つの動詞に一つの意味：<code>get_order</code> · <code>get_customer</code> · <code>get_menu</code>', 'green') +
        k.note(P + 'n', 20, 300, 760) +
        k.moral(P + 'moral', '良い名前は、読み手が聞く前に疑問に答える'),
      steps: [
        { line: [1, 2, 3, 4, 5, 6, 7, 19, 20], say: 'この関数は動きます。アイコのランチ注文に対して <b>¥2,480</b> を返します。でも名前だけを読んでみてください。<b>何をするか</b>分かりますか？', run: function (a) {
          k.paint(a, base);
          TC.lines(a, P + 'c', V.code[0], {});
        }, wait: 3400 },
        { line: [1, 3, 4, 5, 6], say: '初めての読み手は、信用する前に<b>5 つの疑問</b>を抱きます。あいまいな名前の一つひとつが、本体を読まないと答えられない疑問です。', run: function (a) {
          k.paint(a, base.concat([P + 't1', P + 'm'], qIds));
          TC.lines(a, P + 'c', V.code[0], TC.mk('hot', [0, 2, 3, 4, 5]));
          qs(a, 0); meter(a, 0);
        }, wait: 3600 },
        { line: [11], say: '関数には<b>返す結果</b>で名前を付けます：<code>order_total_yen</code>。単位が名前に入っているので、円なのか銭なのか迷いません。', run: function (a) {
          k.paint(a, base.concat([P + 't1', P + 'm'], qIds));
          TC.lines(a, P + 'c', V.code[1], TC.mk('good', [0], 'hot', [2, 3, 4, 5]), [0]);
          qs(a, 1); meter(a, 2);
        }, wait: 3400 },
        { line: [13, 14], say: 'タプルを名前付きで展開します。<code>unit_price</code> と <code>quantity</code> が、<code>x[1]</code> と <code>x[2]</code> に隠れていた意味を伝えます。', run: function (a) {
          k.paint(a, base.concat([P + 't1', P + 'm'], qIds));
          TC.lines(a, P + 'c', V.code[2], TC.mk('good', [0, 2, 3], 'hot', [4, 5]), [0, 2, 3]);
          qs(a, 3); meter(a, 3);
        }, wait: 3400 },
        { line: [11, 15], say: '真偽値は<b>はい/いいえで答える質問</b>の形が読みやすいです：<code>is_delivery</code>、<code>has_coupon</code>。すると <code>if is_delivery:</code> が文章のように読めます。', run: function (a) {
          k.paint(a, base.concat([P + 't1', P + 'm'], qIds));
          TC.lines(a, P + 'c', V.code[3], TC.mk('good', [0, 2, 3, 4], 'hot', [5]), [0, 4]);
          qs(a, 4); meter(a, 4);
        }, wait: 3400 },
        { line: [9, 12, 16, 17], say: '最後に <code>t</code> を <code>subtotal</code> にし、300 に名前を付けます。未解決の疑問は<b>ゼロ</b>、結果は変わらず ¥2,480 です。', run: function (a) {
          k.paint(a, base.concat([P + 't1', P + 'm'], qIds));
          TC.lines(a, P + 'c', V.code[4], TC.mk('good', [0, 2, 3, 4, 5, 6, 7, 8]), [0, 3, 5, 7, 8]);
          qs(a, 5); meter(a, 5);
        }, wait: 3400 },
        { line: [13], say: '名前の長さは？ <b>スコープと同じだけ。</b>ループのカウンタは <code>i</code> でよく、ファイルをまたいで使う名前はすべてを語る必要があります。', run: function (a) {
          k.paint(a, base.concat([P + 't2', P + 's0', P + 's1', P + 's2']));
          TC.lines(a, P + 'c', V.code[4], {});
        }, wait: 3400 },
        { line: [11], say: '<b>一つの概念に一つの言葉</b>を選び、使い続けます。fetch、get、retrieve が混ざっていると、読み手は別々の動きをすると思い込みます。', run: function (a) {
          k.paint(a, base.concat([P + 't3', P + 'w0', P + 'w1', P + 'n']));
          TC.lines(a, P + 'c', V.code[4], {});
          k.say(a, P + 'n', 'blue', '名前は書かれる回数よりはるかに多く読まれます。名前に 1 分かければ、未来の読み手全員のその 1 分を節約できます。');
        }, wait: 3600 },
        { line: [20, 21], say: '同じロジック、同じ ¥2,480。変わったのは名前だけで、コードは<b>自分で自分を説明する</b>ようになりました。', run: function (a) {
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
      level: 'core', id: 'small-functions', title: '小さな関数、一つの仕事', pillar: '関数', file: 'orders.py',
      tag: '関数は一つの詳しさのレベルで<b>一つの仕事</b>をするべきです。長い関数を名前付きのステップに分けると、上位の関数は<b>目次</b>のように読めます。',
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
        k.I(P + 'l0', 20, 298, '<span class="chip red">入力チェック</span>', {}) +
        k.I(P + 'l1', 126, 298, '<span class="chip blue">合計</span>', {}) +
        k.I(P + 'l2', 210, 298, '<span class="chip purple">整形</span>', {}) +
        k.I(P + 'l3', 296, 298, '<span class="chip amber">保存</span>', {}) +
        KC.map(function (c, i) { return k.card(P + c, 450, 18 + i * 77, 330, 'extracted', 2, ['red', 'blue', 'purple', 'amber'][i]); }).join('') +
        k.note(P + 'n', 20, 340, 760) +
        k.meter(P + 'm0', 20, 340, 370, '最も長い関数の行数', 'green') +
        k.meter(P + 'm1', 410, 340, 370, '単独でテストできる仕事', 'green') +
        k.moral(P + 'moral', '一つの関数に一つの仕事：説明に「そして」が要るなら分ける'),
      steps: [
        { line: [19], say: 'アイコはレシートの見た目を変えなければなりません。コードは <b>process_order</b> にあります。動く 14 行ですが、レシートの部分を見つけるには全部読む必要があります。', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, {});
        }, wait: 3600 },
        { line: [19], say: '各行を役割で色分けします。一つの関数に<b>4 つの仕事</b>が入っています：チェック、合計、整形、保存。', run: function (a) {
          k.paint(a, [P + 'c'].concat(legend));
          TC.lines(a, P + 'c', V.code.before, jobMarks(4, 0));
        }, wait: 3400 },
        { line: [19], say: '<b>「そして」テスト</b>を試しましょう。関数を一文で説明します。「そして」が必要になるたびに、別の仕事がある印です。', run: function (a) {
          k.paint(a, [P + 'c', P + 'n'].concat(legend));
          TC.lines(a, P + 'c', V.code.before, jobMarks(4, 0));
          k.say(a, P + 'n', 'amber', '「注文をチェックし、<b>そして</b>合計し、<b>そして</b>レシートを整形し、<b>そして</b>保存する」。「そして」が 3 つ、仕事は 4 つです。');
        }, wait: 3800 },
        { line: [3, 4, 5, 6, 7, 9, 10], say: 'それぞれの仕事を、名前が仕事を表す関数に<b>抽出</b>します：<code>check_order</code> と <code>order_total_yen</code>。', run: function (a) {
          k.paint(a, [P + 'c', P + 'k0', P + 'k1'].concat(legend));
          TC.lines(a, P + 'c', V.code.before, jobMarks(4, 2));
          minis(a, 2);
        }, wait: 3400 },
        { line: [12, 13, 15, 16, 17], say: '次にレシートの文面とファイル書き込み：<code>format_receipt</code> と <code>save_receipt</code>。', run: function (a) {
          k.paint(a, [P + 'c', P + 'k0', P + 'k1', P + 'k2', P + 'k3'].concat(legend));
          TC.lines(a, P + 'c', V.code.before, jobMarks(4, 4));
          minis(a, 4);
        }, wait: 3400 },
        { line: [19, 20, 21, 22, 23, 24], say: '残った <b>process_order</b> は<b>目次</b>のように読めます。名前の付いた 4 つのステップが上から順に並びます。', run: function (a) {
          k.paint(a, [P + 'c', P + 'k0', P + 'k1', P + 'k2', P + 'k3']);
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [1, 2, 3, 4]), [0, 1, 2, 3, 4, 5]);
          minis(a, 4);
        }, wait: 3400 },
        { line: [20, 21, 22, 23], say: '関数ごとに<b>詳しさのレベルを一つ</b>に保ちます。上位はステップを語り、ループや f 文字列やファイルは一段下に置きます。', run: function (a) {
          k.paint(a, [P + 'c', P + 'k0', P + 'k1', P + 'k2', P + 'k3', P + 'n']);
          TC.lines(a, P + 'c', V.code.after, TC.mk('cool', [1, 2, 3, 4]));
          minis(a, 4);
          k.say(a, P + 'n', 'blue', 'レベルが混ざると、読み手は一行ごとに<b>なぜ</b>（ステップ）と<b>どうやって</b>（ループ）の間を行き来することになります。');
        }, wait: 3600 },
        { line: [12, 13], say: 'アイコの変更は <b>format_receipt</b> だけで済むようになりました。最長の関数は <b>14</b> 行から <b>6</b> 行に減り、どの仕事も単独でテストできます。', run: function (a) {
          k.paint(a, [P + 'c', P + 'k0', P + 'k1', P + 'k2', P + 'k3', P + 'm0', P + 'm1']);
          TC.lines(a, P + 'c', V.code.after, {});
          minis(a, 4);
          a.add(P + 'k2-1', 'tcleancode-good');
          TC.setMeter(a, P + 'm0', AFTER_LINES / BEFORE_LINES, BEFORE_LINES + ' → ' + AFTER_LINES);
          TC.setMeter(a, P + 'm1', 1, '0 → ' + JOBS.length);
        }, wait: 3600 },
        { line: [27], say: '出力は同じ、<b>Order A-17: ¥2,180</b>。小さくて名前の良い関数は、次の変更を安くします。', run: function (a) {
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
    var KINDS = ['悪い名前の言い訳', 'コードの繰り返し', '古くなっている'];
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
      level: 'core', id: 'comments', title: 'コメントと明快なコード', pillar: 'コメント', file: 'cutoff.py',
      tag: 'コードは実行されテストされますが、コメントはされないので<b>ずれて</b>いきます。<b>何を</b>するかはコード自身で語り、コメントは<b>なぜ</b>のために取っておきます。',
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
        k.title(P + 'tv', 450, 20, 330, '各コメントの役割') +
        k.row(P + 'r0', 450, 44, 330, '✗', '<code># check time</code> は悪い名前の言い訳', 'amber') +
        k.row(P + 'r1', 450, 92, 330, '✗', '<code># if h is less…</code> はコードの繰り返し', 'amber') +
        k.row(P + 'r2', 450, 140, 330, '✗', '<code># cutoff is 10:00</code> は古い：うそをついている', 'red') +
        k.row(P + 'd0', 20, 196, 410, '1', '2023 · ケンがチェックとコメントを書く：締め切り 10:00', 'gray') +
        k.row(P + 'd1', 20, 246, 410, '2', '2025 · 厨房が速くなる。コードは 10:30 に変わり、コメントはそのまま。', 'red') +
        k.meter(P + 'm', 450, 196, 330, '何も足さない、または誤解させるコメント', 'green') +
        k.title(P + 'tg', 450, 20, 330, '存在する価値のあるコメント') +
        k.row(P + 'g0', 450, 44, 330, '1', '<b>なぜ</b>：業務ルールや、コードでは示せない理由', 'green') +
        k.row(P + 'g1', 450, 96, 330, '2', '<b>警告</b>：「遅い：決済 API を呼ぶ」', 'green') +
        k.row(P + 'g2', 450, 148, 330, '3', '担当者と日付付きの <b>TODO</b>', 'green') +
        k.row(P + 'g3', 450, 200, 330, '4', '他の人が呼ぶ関数の <b>docstring</b>', 'green') +
        k.title(P + 'tf', 450, 20, 330, 'コメントを書く前に') +
        k.row(P + 'f0', 450, 44, 330, '1', '<b>より良い名前</b>で言える？ 名前を変える。', 'blue') +
        k.row(P + 'f1', 450, 96, 330, '2', '<b>定数や小さな関数</b>で言える？ 抽出する。', 'blue') +
        k.row(P + 'f2', 450, 148, 330, '3', '<b>なぜ</b>、警告、公開された使い方？ それなら書く。', 'green') +
        k.row(P + 'f3', 450, 200, 330, '4', 'それ以外は書かない。', 'gray') +
        k.note(P + 'n', 20, 300, 760) +
        k.moral(P + 'moral', 'コードは何を、コメントはなぜを語る'),
      steps: [
        { line: [7, 8], say: 'ケンの当日配達チェックには、4 行のコードに<b>3 つのコメント</b>があります。次の読み手の助けになるでしょうか？', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, {});
        }, wait: 3200 },
        { line: [7], say: '最初のコメントは、<code>chk</code> が何も語らないから存在しています。<b>名前</b>を直せば、コメントの仕事はなくなります。', run: function (a) {
          k.paint(a, [P + 'c', P + 'tv', P + 'r0']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [0, 1]));
          TC.setRow(a, P + 'r0', 'amber', '✗');
        }, wait: 3400 },
        { line: [8], say: '2 つ目はコードを英語で<b>繰り返している</b>だけです。読み手はすべてを 2 回読むことになり、2 つの写しは食い違う可能性があります。', run: function (a) {
          k.paint(a, [P + 'c', P + 'tv', P + 'r0', P + 'r1']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [2, 3]));
        }, wait: 3400 },
        { line: [5], say: '3 つ目は<b>うそ</b>です。2025 年に締め切りが 10:30 に変わり、コードは変更・テストされましたが、コメントはそのままでした。', run: function (a) {
          k.paint(a, [P + 'c', P + 'tv', P + 'd0', P + 'd1'].concat(rIds));
          TC.lines(a, P + 'c', V.code.before, TC.mk('bad', [4], 'good', [5]));
        }, wait: 3600 },
        { line: [5, 7, 8], say: '名前を変え、締め切りに<b>名前付き定数</b>を与え、3 つのコメントをすべて消します。これでコードは自分で<b>何を</b>するかを語ります。', run: function (a) {
          k.paint(a, [P + 'c', P + 'tv', P + 'm'].concat(rIds));
          TC.lines(a, P + 'c', V.code.clean, TC.mk('good', [0, 2, 3]), [0, 2, 3]);
          rIds.forEach(function (id) { TC.setRow(a, id, 'green', '✓'); });
          TC.setMeter(a, P + 'm', 0, KINDS.length + ' → 0', 'green');
        }, wait: 3600 },
        { line: [3, 4, 5], say: 'コードが語れないのは、締め切りが 10:30 である<b>理由</b>です。厨房が 10:45 に出発するからです。このコメントには存在価値があります。', run: function (a) {
          k.paint(a, [P + 'c', P + 'n']);
          TC.lines(a, P + 'c', V.code.why, TC.mk('cool', [0, 1]), [0, 1]);
          k.say(a, P + 'n', 'blue', '厨房の予定が変われば、このコメントが次の開発者に<b>どの数字を動かすか</b>とその理由を教えてくれます。');
        }, wait: 3600 },
        { line: [11, 14], say: '他に役立つコメント：<b>警告</b>、担当者と日付付きの <b>TODO</b>、他の人が呼ぶ関数の <b>docstring</b>。', run: function (a) {
          k.paint(a, [P + 'c', P + 'tg', P + 'g0', P + 'g1', P + 'g2', P + 'g3']);
          TC.lines(a, P + 'c', V.code.why, TC.mk('cool', [0, 1]));
        }, wait: 3600 },
        { line: [7, 8], say: 'コメントを書く前に、まず<b>コードで言えないか</b>試します：名前、定数、小さな関数。', run: function (a) {
          k.paint(a, [P + 'c', P + 'tf', P + 'f0', P + 'f1', P + 'f2', P + 'f3']);
          TC.lines(a, P + 'c', V.code.why, {});
        }, wait: 3600 },
        { line: [15, 16], say: 'コメントは減りましたが、どれも<b>正しくて役に立つ</b>ものです。', run: function (a) {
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
      level: 'core', id: 'magic-numbers', title: 'マジックナンバーとフォーマット', pillar: '定数', file: 'pricing.py',
      tag: '<b>3000</b> のような裸の数字は、意味もほかの写しも隠してしまいます。<b>単位付きの名前</b>を与え、一貫したフォーマットで読みやすくしましょう。',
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
        k.title(P + 'th', 450, 20, 330, 'コードから「3000」を検索') +
        HITS.map(function (h, i) {
          var txt = ['order.py · <code>if s >= 3000:</code> 送料無料', 'cart.py · <code>if cart_sum >= 3000:</code> 送料無料',
            'mail.py · 「¥3000 以上で送料無料！」', 'app.py · <code>timeout = 3000</code> ミリ秒！'][i];
          return k.row(hitIds[i], 450, 44 + i * 46, 330, '?', txt, 'amber');
        }).join('') +
        k.title(P + 'tr', 20, 226, 410, '2 つの注文 · 小計 + 税 + 送料') +
        k.row(P + 'o0', 20, 248, 410, 'A', '<span id="' + P + 'o0v">–</span>', 'blue') +
        k.row(P + 'o1', 20, 284, 410, 'B', '<span id="' + P + 'o1v">–</span>', 'blue') +
        k.title(P + 'tu', 450, 20, 330, '名前に単位を入れる') +
        k.row(P + 'u0', 450, 44, 330, '✗', '<code>TIMEOUT = 3000</code>：秒？ ミリ秒？', 'red') +
        k.row(P + 'u1', 450, 92, 330, '✓', '<code>TIMEOUT_MS = 3000</code>', 'green') +
        k.row(P + 'u2', 450, 140, 330, '✗', '<code>FEE = 300</code>：円？ 注文ごと？ 箱ごと？', 'red') +
        k.row(P + 'u3', 450, 188, 330, '✓', '<code>DELIVERY_FEE_YEN = 300</code>', 'green') +
        k.card(P + 'f', 450, 20, 330, 'pricing.py · 同じロジック', 4, 'purple') +
        k.I(P + 'pep', 450, 128, '<div class="tcleancode-chips"><span class="chip green">インデントは 4 スペース</span><span class="chip green">名前は snake_case</span>' +
          '<span class="chip green">定数は大文字</span><span class="chip green">関数の間は 2 行空ける</span><span class="chip blue">残りはフォーマッタ任せ</span></div>',
          { w: 330, cls: 'hidden' }) +
        k.note(P + 'n', 20, 330, 760) +
        k.moral(P + 'moral', '意味のある数字にはすべて名前を付け、レイアウトはフォーマッタに決めさせる'),
      steps: [
        { line: [12, 13, 14], say: 'ケンの価格計算コードは動きます。でも <b>0.08</b>、<b>3000</b>、<b>300</b> とは何でしょう？ コードは知っていますが、読み手は<b>推測</b>するしかありません。', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.before, {});
        }, wait: 3400 },
        { line: [1, 2, 3], say: 'これが<b>マジックナンバー</b>、意味はあるのに名前のない値です。0.08 は持ち帰りの税率、3000 は送料無料の下限、300 は送料です。', run: function (a) {
          k.paint(a, [P + 'c', P + 'n']);
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [1, 2, 4]));
          k.say(a, P + 'n', 'amber', '日本では、持ち帰りの飲食料品には軽減税率 <b>8%</b> が適用されます（2026 年時点）。<code>0.08</code> からはそれが分かりません。');
        }, wait: 3600 },
        { line: [2], say: 'マーケティングは ¥3,500 から送料無料にしたいと言います。3000 を検索すると<b>4 か所</b>見つかり、そのうち 1 つは<b>ミリ秒単位のタイムアウト</b>です。', run: function (a) {
          k.paint(a, [P + 'c', P + 'th'].concat(hitIds));
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [2]));
          hits(a, false);
        }, wait: 3600 },
        { line: [2], say: '3 つは配達のルールで、1 つは違います。1 つ見落とせば価格が食い違い、間違ったものを変えれば<b>アプリが壊れます</b>。', run: function (a) {
          k.paint(a, [P + 'c', P + 'th'].concat(hitIds));
          TC.lines(a, P + 'c', V.code.before, TC.mk('hot', [2]));
          hits(a, true);
        }, wait: 3600 },
        { line: [1, 2, 3, 12, 13, 14], say: 'それぞれの数字に、一か所で<b>名前</b>を付けます。これでルール変更は<b>1 行</b>で済み、タイムアウトには触れません。', run: function (a) {
          k.paint(a, [P + 'c']);
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [0, 1, 2]), [0, 1, 2, 4, 5, 6, 7, 8]);
        }, wait: 3400 },
        { line: [17, 18], say: '結果は以前と同じです。注文 A は <b>¥2,654</b>、注文 B は ¥3,000 を超えるので送料無料で <b>¥3,520</b>。', run: function (a) {
          k.paint(a, [P + 'c', P + 'tr', P + 'o0', P + 'o1']);
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [0, 1, 2]));
          res(a);
        }, wait: 3600 },
        { line: [1, 2, 3], say: '名前に<b>単位</b>を入れます：<code>_YEN</code>、<code>_MS</code>、<code>_DAYS</code>。単位の取り違えは、昔からある高くつくバグです。', run: function (a) {
          k.paint(a, [P + 'c', P + 'tu', P + 'u0', P + 'u1', P + 'u2', P + 'u3', P + 'tr', P + 'o0', P + 'o1']);
          TC.lines(a, P + 'c', V.code.after, TC.mk('good', [0, 1, 2]));
          res(a);
        }, wait: 3400 },
        { line: [6, 7, 8, 9], say: 'フォーマットは読みやすさのもう半分です。ばらばらのインデントや余計な空白は、ロジックが正しくても目を<b>つまずかせます</b>。', run: function (a) {
          k.paint(a, [P + 'c', P + 'f']);
          TC.lines(a, P + 'c', V.code.after, {});
          TC.lines(a, P + 'f', V.code.messy, TC.mk('bad', [0, 1, 3]));
        }, wait: 3400 },
        { line: [4, 5, 6, 7, 8, 9], say: '<b>PEP 8</b> に従い、レイアウトは Black や Ruff のようなフォーマッタに任せます。レビューでは空白ではなくロジックの話ができます。', run: function (a) {
          k.paint(a, [P + 'c', P + 'f', P + 'pep']);
          TC.lines(a, P + 'c', V.code.after, {});
          TC.lines(a, P + 'f', V.code.tidy, TC.mk('good', [0, 1, 3]), [0, 1, 3]);
        }, wait: 3600 },
        { line: [17, 18], say: '名前の付いた数字と安定したレイアウト。コードが<b>ひと目で</b>読めます。', run: function (a) {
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
      facts: [['意図が伝わる名前', 'それが存在する理由と、何を持つか・返すかを語るので、本体を読まずに済む'],
        ['真偽値の命名', '質問の形にする：<code>is_open</code>、<code>has_coupon</code>、<code>can_retry</code>'],
        ['スコープのルール', '広く使われる名前ほど、長く正確にする'],
        ['PEP 8 の大文字小文字', '関数と変数は <code>snake_case</code>、クラスは <code>CapWords</code>、定数は <code>UPPER_CASE</code>']],
      pitfalls: ['書いた本人しか分からない略語（<code>calcTtlAmt</code>、<code>usr_cnt2</code>）。',
        '変更後にうそになる名前：今は dict なのに <code>user_list</code>。',
        '何も足さないノイズ語：<code>data</code>、<code>info</code>、<code>manager</code>、<code>do_stuff</code>。'],
      uses: ['コードレビュー：「この名前を理解するのに本体を読む必要があった」は正当な指摘です。',
        '名前の変更は最も安いリファクタリングです。エディタはすべての使用箇所を安全に変更してくれます。'],
      interview: [{ q: '良い変数名とは？', a: '周りのコードを読まなくても、値の意味（あれば単位も）が分かること。スコープに見合った長さで、チームで合意した言葉を使っていることです。' },
        { q: '真偽値にはどう名前を付けますか？', a: '<code>if</code> の中で自然に読める、はい/いいえの質問の形にします：<code>is_paid</code>、<code>has_stock</code>。<code>not_disabled</code> のような否定形は避けます。' }]
    },
    'small-functions': {
      facts: [['単一責任（関数の場合）', '関数は一つの仕事をする。「そして」なしで説明できる'],
        ['抽象度のレベル', '関数のすべての行が同じレベルで動く：ステップか詳細のどちらかで、両方ではない'],
        ['ステップダウンのルール', '上から下へ読む：各関数のすぐ後に、それが呼ぶ関数が続く'],
        ['関数の抽出', 'ブロックを新しい名前付きの関数に移すリファクタリング']],
      pitfalls: ['意味のない名前（<code>part1</code>、<code>helper2</code>）の小さな関数に分けること。分かりやすい関数一つより悪くなります。',
        '引数が 6 つも必要な関数を抽出すること。分ける線の位置が間違っている印です。',
        '仕事ではなく行数を数えること。仕事が一つなら 20 行の関数でも問題ありません。'],
      uses: ['変更を安全にする：アイコは <code>format_receipt</code> だけを編集し、変えるべきテストもそれだけです。',
        'ユニットテスト：小さな仕事はそれぞれ、ファイルやデータベースなしでテストできます。'],
      interview: [{ q: '関数はどれくらい小さくするべきですか？', a: '一つの詳しさのレベルで一つの仕事をする程度に小さく。名前が「そして」なしで関数のすべてを説明できるかが良い目安です。' },
        { q: '小さな関数がたくさんあると、なぜ読みにくくなることがあるのですか？', a: '名前があいまいだったり、自然なステップを無視して分けたりすると、読み手はロジックを追うためにあちこち飛ぶことになります。本当の仕事に沿って分け、それぞれに良い名前を付けましょう。' }]
    },
    'comments': {
      facts: [['冗長なコメント', 'コードがすでに語っていることを繰り返す。読む時間がかかり、ずれることもある'],
        ['古くなったコメント', 'かつては正しかった。コードが変わり、コメントは変わらなかった'],
        ['「なぜ」のコメント', 'コードでは表せない理由、ルール、制約を説明する'],
        ['docstring', '関数・クラス・モジュールの最初の文字列。<code>help()</code> などのツールで表示される（PEP 257）']],
      pitfalls: ['「念のため」古いコードをコメントアウトして残すこと。バージョン管理がすでに覚えています。',
        '担当者も日付もない TODO。誰も実行しません。',
        '名前を直す代わりに、分かりにくい名前の言い訳をコメントで書くこと。'],
      uses: ['業務ルール（締め切り時刻、法定の保存期間）を定数の横で説明する。',
        '意外なコストや副作用の警告：「遅い」「スレッドセーフではない」「有料 API を呼ぶ」。'],
      interview: [{ q: 'コメントがコードの臭いになるのはどんなときですか？', a: 'コードが分かりにくいせいで、コードが何をするかを説明しているときです。名前を改善するか関数を抽出すれば、そのコメントは不要になります。' },
        { q: 'どんなコメントを残すべきですか？', a: '理由を述べるもの、結果について警告するもの、担当者付きの TODO、公開 API の説明です。' }]
    },
    'magic-numbers': {
      facts: [['マジックナンバー', '意味はあるが名前のないリテラル（<code>0.08</code>、<code>3000</code>）'],
        ['名前付き定数', '一か所に一つの <code>UPPER_CASE</code> の名前。すべての使用箇所がそれを参照する'],
        ['PEP 8 の基本', 'インデントは 4 スペース、<code>snake_case</code>、トップレベル関数の前後に 2 行の空行、行の長さの制限（PEP 8 では 79）'],
        ['フォーマッタ', 'レイアウトを自動で書き直すツール（Black、Ruff format）。スタイルの議論が不要になる']],
      pitfalls: ['意味ではなく値に名前を付けること：<code>THREE_THOUSAND = 3000</code>。',
        '数字がたまたま同じだからと、一つの定数を二つの意味で使い回すこと。',
        'フォーマットの変更とロジックの変更を一つのコミットに混ぜること。差分が本当の変更を隠します。'],
      uses: ['価格ルール、上限、タイムアウト、リトライ回数を設定モジュールや定数モジュールに置く。',
        'pre-commit と CI でフォーマッタを動かし、すべてのファイルを一つのスタイルに保つ。'],
      interview: [{ q: 'マジックナンバーはなぜ危険なのですか？', a: '読み手には意味が分からず、ルールが変わったときはすべての写しを探す必要があります。別の意味を持つそっくりな数字まで含めてです。' },
        { q: 'なぜ自動フォーマッタを使うのですか？', a: 'レビューからスタイルの議論がなくなり、差分が小さく一貫し、ロジックに集中できるからです。' }]
    }
  });
})();
