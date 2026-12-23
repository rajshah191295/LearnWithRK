/* Design Patterns track — intermediate lessons: Builder, Template Method, State, Iterator.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage are computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly so fast-forward lands on the same picture as playback.
 * CSS: intermediate.css. Every element id and class is prefixed dpt-m-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var P = 'dpt-m-';
  var $ = function (s) { return (Array.isArray(s) ? s : String(s).split(' ')).map(function (x) { return P + x; }); };
  var It = function (id, x, y, html, o) { return I(P + id, x, y, html, o); };
  var idA = function (x) { return ' id="' + P + x + '"'; };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm($(ids), TONES); if (t) a.add($(ids), t); };
  var moral = function (id, text) { return It(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  var S = [];

  /* ======================= 1. Builder ======================= */
  var BU_OPT = ['cheese', 'tops'];                       /* optional parts of a Pizza */
  var BU_CTORS = range(Math.pow(2, BU_OPT.length)).map(function (m) {
    return 'Pizza(' + ['size'].concat(BU_OPT.filter(function (o, j) { return m & (1 << j); })).join(', ') + ')';
  });
  var BU_FIVE = Math.pow(2, 5);
  var BU_TOPS = ['olive', 'basil'];
  var buList = function (n) { return '[' + BU_TOPS.slice(0, n).join(', ') + ']'; };
  if (BU_CTORS.length !== 4 || BU_FIVE !== 32 || buList(2) !== '[olive, basil]') throw new Error('builder: data');
  var BU_CHAIN = ['new Pizza.Builder()', '.size("L")', '.cheese()', '.top("olive")', '.top("basil")', '.build()'];
  var buChips = range(BU_CHAIN.length).map(function (k) { return 'bu-c' + k; });
  var buField = function (a, size, cheese, n) {
    a.text($('bu-fs'), size); a.text($('bu-fc'), cheese); a.text($('bu-ft'), buList(n));
  };

  S.push({
    level: 'mid', id: 'builder', title: 'Builder', pillar: '生成', file: 'Pizza.java',
    tag: '複雑なオブジェクトを名前付きの呼び出しで<b>段階的に</b>組み立て、完成した変更不可の結果を受け取ります。',
    code: [
      'class Pizza {',
      '    final String size; final boolean cheese;',
      '    final List<String> tops;',
      '    private Pizza(Builder b) {',
      '        size = b.size; cheese = b.cheese;',
      '        tops = List.copyOf(b.tops); }',
      '    static class Builder {',
      '        String size; boolean cheese;',
      '        List<String> tops =',
      '            new ArrayList<>();',
      '        Builder size(String s)',
      '            { size = s; return this; }',
      '        Builder cheese()',
      '            { cheese = true; return this; }',
      '        Builder top(String t)',
      '            { tops.add(t); return this; }',
      '        Pizza build() {',
      '            if (size == null) throw new',
      '              IllegalStateException("size");',
      '            return new Pizza(this); }',
      '    }',
      '}',
      'Pizza p = new Pizza.Builder()',
      '    .size("L").cheese()',
      '    .top("olive").top("basil").build();'
    ].join('\n'),
    html: svg() +
      BU_CHAIN.map(function (c, k) {
        return It('bu-c' + k, 30, 30 + k * 40, c, { cls: 'chip ' + (k === 5 ? 'green' : 'blue') + ' hidden' });
      }).join('') +
      It('bu-b', 290, 30, '<div class="hd">Pizza.Builder</div><div class="dpt-m-sub">可変 · パーツを集める</div>' +
        '<div class="field"><span>size</span><b' + idA('bu-fs') + '>null</b></div>' +
        '<div class="field"><span>cheese</span><b' + idA('bu-fc') + '>false</b></div>' +
        '<div class="field"><span>tops</span><b' + idA('bu-ft') + '>[]</b></div>', { w: 240, cls: 'card amber hidden' }) +
      It('bu-ret', 290, 222, '↩ 各呼び出しは <code>this</code> を返す', { cls: 'badge amber hidden' }) +
      It('bu-p', 565, 30, '<div class="hd">Pizza</div>' +
        '<div class="field"><span>size</span><b>L</b></div>' +
        '<div class="field"><span>cheese</span><b>true</b></div>' +
        '<div class="field"><span>tops</span><b>' + buList(2) + '</b></div>', { w: 205, cls: 'card green hidden' }) +
      It('bu-lock', 565, 190, '🔒 final フィールド · setter なし', { cls: 'badge green hidden' }) +
      It('bu-tele', 30, 278, '<div class="hd">Builder なし：組み合わせごとにコンストラクタ</div><div class="row">' +
        BU_CTORS.map(function (c) { return '<span class="chip gray">' + c + '</span>'; }).join('') + '</div>' +
        '<div class="dpt-m-sub dpt-m-gap">' + BU_OPT.length + ' 個の任意パーツ → <b>' + BU_CTORS.length + '</b> 個のコンストラクタ · 5 個 → <b>' +
        BU_FIVE + '</b></div>', { w: 480, cls: 'card red hidden' }) +
      It('bu-bad', 30, 290, 'new Pizza.Builder().build()', { cls: 'chip red hidden' }) +
      It('bu-err', 30, 334, '✕ IllegalStateException: size', { cls: 'badge red hidden' }) +
      moral('bu-moral', 'Builder：パーツに名前を付け、チェックは 1 回、不変オブジェクトを得る'),
    steps: [
      { line: [3, 4, 5], say: 'Builder がないと、任意パーツの組み合わせごとにコンストラクタが必要です： ' + BU_OPT.length + ' 個の任意パーツ → <b>' +
        BU_CTORS.length + '</b> 個のコンストラクタ、5 個 → <b>' + BU_FIVE + '</b>.', run: function (a) {
        a.show($('bu-tele'));
      }, wait: 3000 },
      { line: [6, 7, 8, 9, 22], say: '入れ子の <b>Builder</b> は、パーツを普通の変更可能なフィールドに保持します。最初は空です。', run: function (a) {
        a.add($('bu-tele'), 'dim'); a.show($('bu-b bu-c0'));
        buField(a, 'null', 'false', 0);
      }, wait: 2600 },
      { line: [10, 11, 23], say: '<code>size("L")</code> はサイズを保存し、<b>Builder 自身を返す</b>ので、次の呼び出しを続けて書けます。', run: function (a) {
        a.show($('bu-c1'));
        a.send(P + 'bu-c1', P + 'bu-b', 'size');
        a.later(700, function () { a.set($('bu-fs'), 'L'); a.show($('bu-ret')); });
      }, wait: 2600 },
      { line: [12, 13, 23], say: '<code>cheese()</code> はフラグを 1 つオンにします。どの呼び出しにも<b>名前</b>があるので、<code>true</code> の意味を推測する必要はありません。', run: function (a) {
        a.show($('bu-c2'));
        a.send(P + 'bu-c2', P + 'bu-b', 'cheese');
        a.later(700, function () { a.set($('bu-fc'), 'true'); });
      }, wait: 2500 },
      { line: [14, 15, 24], say: '<code>top()</code> は何度でも呼べます。リストは <b>' + BU_TOPS.length + '</b> 個のトッピングになります。', run: function (a) {
        a.show($('bu-c3 bu-c4'));
        a.send(P + 'bu-c3', P + 'bu-b', 'olive');
        a.later(700, function () { a.set($('bu-ft'), buList(1)); a.send(P + 'bu-c4', P + 'bu-b', 'basil'); });
        a.later(1400, function () { a.set($('bu-ft'), buList(2)); });
      }, wait: 2800 },
      { line: [16, 19, 24], say: '<code>build()</code> は集めたパーツを private コンストラクタに渡し、完成した <b>Pizza</b> を返します。', run: function (a) {
        a.hide($('bu-ret')); a.show($('bu-c5')); a.add($('bu-c5'), 'glow');
        a.later(300, function () { a.spawn(P + 'bu-p', P + 'bu-b'); });
      }, wait: 2600 },
      { line: [1, 2, 3, 4, 5], say: 'Pizza はすべてのパーツを <code>final</code> フィールドにコピーします。<code>List.copyOf</code> により、リストも後から変更できません。', run: function (a) {
        a.rm($('bu-c5'), 'glow'); a.show($('bu-lock')); a.add($('bu-p'), 'glow');
      }, wait: 2800 },
      { line: [16, 17, 18], say: '必須のサイズを忘れたら？ <code>build()</code> が拒否するので、作りかけの Pizza は存在しません。', run: function (a) {
        a.rm($('bu-p'), 'glow'); a.hide($('bu-tele'));
        a.show($('bu-bad'));
        a.send(P + 'bu-bad', P + 'bu-b', 'build()', 'bad');
        a.later(700, function () { a.show($('bu-err')); a.flash($('bu-b'), 'shake'); });
      }, wait: 2800 },
      { line: [22, 23, 24], say: '読みやすい呼び出し、<code>build()</code> での 1 回のチェック、そして変わらないオブジェクト。', run: function (a) {
        a.hide($('bu-bad bu-err')); a.show($('bu-moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Template Method ======================= */
  var TM_ROWS = [['apple', 12], ['bread', 4], ['milk', 7]];
  var TM_CSV = ['item,qty'].concat(TM_ROWS.map(function (r) { return r[0] + ',' + r[1]; }));
  var tmPad = function (a, b) { return a + new Array(Math.max(1, 7 - a.length) + 1).join(' ') + b; };
  var TM_TAB = [tmPad('ITEM', 'QTY')].concat(TM_ROWS.map(function (r) {
    return tmPad(r[0].toUpperCase(), ('   ' + r[1]).slice(-3));
  })).concat([TM_ROWS.length + ' rows']);
  if (TM_CSV.length !== 4 || TM_TAB.length !== 5 || TM_TAB[0] !== 'ITEM   QTY' || TM_TAB[1] !== 'APPLE   12') throw new Error('template: data');
  var tmLines = function (a, key, n, total) {
    range(total).forEach(function (k) { if (k < n) a.show($(key + k)); else a.hide($(key + k)); });
  };
  var tmCon = function (id, title, lines, key, tn) {
    return It(id, id === 'tm-co' ? 380 : 590, 196, '<div class="hd">' + title + '</div><div class="dpt-m-con">' +
      lines.map(function (l, k) { return '<div class="dpt-m-ln hidden"' + idA(key + k) + '>' + l + '</div>'; }).join('') + '</div>',
      { w: 180, h: 150, cls: 'card ' + tn + ' hidden' });
  };
  var tmSub = function (id, x, name, tn, foot) {
    return It(id, x, 24, '<div class="hd">' + name + '</div><div class="dpt-m-sub">Exporter を継承</div>' +
      '<div class="field"><span>header()</span><b>✓</b></div>' +
      '<div class="field"><span>line(r)</span><b>✓</b></div>' +
      '<div class="field"><span>footer(n)</span>' + foot + '</div>', { w: 180, cls: 'card ' + tn + ' hidden' });
  };
  var tmGlow = function (a, k) {
    a.rm($('tm-s0 tm-s1 tm-s2'), 'dpt-m-on');
    if (k >= 0) a.add($('tm-s' + k), 'dpt-m-on');
  };

  S.push({
    level: 'mid', id: 'template-method', title: 'Template Method', pillar: '振る舞い', file: 'Exporter.java',
    tag: '基底クラスが<b>ステップの順序</b>を固定し、サブクラスは異なるステップだけを埋めます。',
    code: [
      'abstract class Exporter {',
      '    final void export(List<Row> rows) {',
      '        print(header());',
      '        for (Row r : rows) print(line(r));',
      '        footer(rows.size());',
      '    }',
      '    abstract String header();',
      '    abstract String line(Row r);',
      '    void footer(int n) { }   // hook',
      '    void print(String s)',
      '        { System.out.println(s); }',
      '}',
      'class Csv extends Exporter {',
      '    String header() { return "item,qty"; }',
      '    String line(Row r)',
      '        { return r.item() + "," + r.qty(); }',
      '}',
      'class Table extends Exporter {',
      '    String header() { return "ITEM   QTY"; }',
      '    String line(Row r) { return pad(r); }',
      '    void footer(int n)',
      '        { print(n + " rows"); }',
      '}',
      'new Csv().export(rows);',
      'new Table().export(rows);'
    ].join('\n'),
    html: svg() +
      It('tm-sk', 30, 24, '<div class="hd">Exporter.export() <span class="chip purple dpt-m-tag">final</span></div>' +
        '<div class="field"' + idA('tm-s0') + '><span>① header()</span><i' + idA('tm-k0') + '>step</i></div>' +
        '<div class="field"' + idA('tm-s1') + '><span>② line(r) per row</span><i' + idA('tm-k1') + '>step</i></div>' +
        '<div class="field"' + idA('tm-s2') + '><span>③ footer(n)</span><i' + idA('tm-k2') + '>step</i></div>', { w: 320, cls: 'card blueprint purple hidden' }) +
      It('tm-rows', 30, 196, '<div class="hd">データ行 · ' + TM_ROWS.length + '</div>' +
        TM_ROWS.map(function (r) { return '<div class="field"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join(''),
        { w: 320, cls: 'card gray hidden' }) +
      tmSub('tm-csv', 380, 'Csv', 'blue', '<i>デフォルト</i>') +
      tmSub('tm-tab', 590, 'Table', 'green', '<b>✓</b>') +
      tmCon('tm-co', '出力 · ' + TM_CSV.length + ' 行', TM_CSV, 'tm-c', 'blue') +
      tmCon('tm-to', '出力 · ' + TM_TAB.length + ' 行', TM_TAB, 'tm-t', 'green') +
      It('tm-fin', 30, 350, '✕ サブクラスは <code>export()</code> をオーバーライドできない', { cls: 'badge red hidden' }) +
      moral('tm-moral', 'Template Method：基底クラスがステップを決め、サブクラスが中身を埋める'),
    steps: [
      { line: [0, 1, 5], say: 'アルゴリズムは基底クラスが持ちます。<code>export()</code> は <b>final</b> なので、ステップの順序は固定です。', run: function (a) {
        a.show($('tm-sk'));
      }, wait: 2600 },
      { line: [2, 3, 4], say: '必ず 3 つのステップを実行します。ヘッダー、<b>行ごとに 1 行</b>、そしてフッターです。', run: function (a) {
        a.show($('tm-rows')); a.flash($('tm-s0 tm-s1 tm-s2'));
      }, wait: 2400 },
      { line: [6, 7, 8], say: '2 つのステップは<b>抽象</b>で、すべてのサブクラスが実装しなければなりません。フッターは<b>フック</b>で、オーバーライドしない限り何もしません。', run: function (a) {
        a.set($('tm-k0'), 'abstract'); a.set($('tm-k1'), 'abstract'); a.set($('tm-k2'), 'フック · 空');
      }, wait: 3000 },
      { line: [12, 13, 14, 15], say: '<b>Csv</b> は 2 つの抽象ステップを埋め、空のフッターはそのまま使います。', run: function (a) {
        a.show($('tm-csv'));
      }, wait: 2400 },
      { line: [23, 2, 13], say: '<code>new Csv().export(rows)</code> は基底クラスのメソッドを実行します。ステップ ① は Csv の <code>header()</code> を呼び出します。', run: function (a) {
        a.show($('tm-co')); tmGlow(a, 0); tmLines(a, 'tm-c', 1, TM_CSV.length);
        a.send(P + 'tm-s0', P + 'tm-csv', 'header()');
      }, wait: 2500 },
      { line: [3, 14, 15, 4], say: 'ステップ ② は行ごとに 1 回実行されます。フッターのフックは空なので、Csv が出力するのは <b>' + TM_CSV.length + '</b> 行です。', run: function (a) {
        tmGlow(a, 1); tmLines(a, 'tm-c', TM_CSV.length, TM_CSV.length);
        a.later(900, function () { tmGlow(a, 2); });
      }, wait: 2800 },
      { line: [17, 18, 19, 20, 21], say: '<b>Table</b> も同じ 2 つのステップを埋め、さらにフッターのフックもオーバーライドします。', run: function (a) {
        tmGlow(a, -1); a.show($('tm-tab'));
      }, wait: 2400 },
      { line: [24, 1, 2, 3, 4], say: '同じ <code>export()</code>、同じ順序です。Table は <b>' + TM_TAB.length + '</b> 行を出力し、最後の行は「' + TM_ROWS.length + ' rows」です。', run: function (a) {
        a.show($('tm-to')); tmLines(a, 'tm-t', 1, TM_TAB.length); tmGlow(a, 0);
        a.later(700, function () { tmLines(a, 'tm-t', TM_TAB.length - 1, TM_TAB.length); tmGlow(a, 1); });
        a.later(1400, function () { tmLines(a, 'tm-t', TM_TAB.length, TM_TAB.length); tmGlow(a, 2); });
      }, wait: 3000 },
      { line: [1], say: '<code>export()</code> は final なので、どの Exporter もステップを飛ばしたり順序を変えたりできません。', run: function (a) {
        tmGlow(a, -1); a.show($('tm-fin')); a.flash($('tm-sk'), 'shake');
      }, wait: 2600 },
      { line: [0, 1, 2, 3, 4, 5], say: '共通のステップは 1 か所にまとまり、各サブクラスは違う部分だけを書きます。', run: function (a) {
        a.hide($('tm-fin')); a.show($('tm-moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. State ======================= */
  var ST_T = { d: { publish: 'r' }, r: { publish: 'l', reject: 'd' }, l: {} };   /* state → action → next state */
  var ST_KEYS = ['d', 'r', 'l'];
  var ST_NAME = { d: 'Draft', r: 'Review', l: 'Live' };
  var ST_EV = ['publish', 'reject', 'publish', 'publish', 'publish'];
  var ST_TR = [];
  (function () {
    var cur = 'd', ch = 0, ig = 0;
    ST_EV.forEach(function (ev) {
      var nxt = ST_T[cur][ev] || cur, same = nxt === cur;
      if (same) ig++; else ch++;
      ST_TR.push({ ev: ev, from: cur, to: nxt, ignored: same, ch: ch, ig: ig });
      cur = nxt;
    });
  })();
  if (ST_TR.map(function (t) { return t.to; }).join('') !== 'rdrll' || ST_TR[4].ch !== 4 || ST_TR[4].ig !== 1) throw new Error('state: data');
  var ST_X = { d: 40, r: 315, l: 590 };
  var stWire = function (from, to) { return from + to; };
  var stNode = function (k, sub, tn) {
    return It('st-n' + k, ST_X[k], 128, '<div class="hd">' + ST_NAME[k] + '</div>' + sub, { w: 170, h: 100, cls: 'card dpt-m-node ' + tn + ' hidden' });
  };
  /* end state after event i (−1 = start) */
  var stAt = function (a, i) {
    var cur = i < 0 ? 'd' : ST_TR[i].to;
    a.text($('st-cur'), ST_NAME[cur]);
    ST_KEYS.forEach(function (k) { if (k === cur) a.add($('st-n' + k), 'glow'); else a.rm($('st-n' + k), 'glow'); });
    a.text($('st-nc'), String(i < 0 ? 0 : ST_TR[i].ch)); a.text($('st-ni'), String(i < 0 ? 0 : ST_TR[i].ig));
    range(ST_EV.length).forEach(function (k) { if (k <= i) a.show($('st-l' + k)); else a.hide($('st-l' + k)); });
    a.rm($(['st-wdr', 'st-wrd', 'st-wrl']), 'dpt-m-hot');
    if (i >= 0 && !ST_TR[i].ignored) a.add($('st-w' + stWire(ST_TR[i].from, ST_TR[i].to)), 'dpt-m-hot');
  };
  var stRun = function (i) {
    return function (a) {
      var t = ST_TR[i];
      a.send(P + 'st-doc', P + 'st-n' + t.from, t.ev + '()');
      a.later(750, function () {
        stAt(a, i);
        if (t.ignored) a.flash($('st-n' + t.from), 'shake'); else a.flash($('st-n' + t.to));
      });
    };
  };

  S.push({
    level: 'mid', id: 'state', title: 'State', pillar: '振る舞い', file: 'Doc.java',
    tag: 'オブジェクトの<b>状態</b>が変わると振る舞いも変わります。状態ごとに独立したクラスがあるからです。',
    code: [
      'abstract class State {',
      '    State publish() { return this; }',
      '    State reject()  { return this; }',
      '}',
      'class Draft extends State {',
      '    State publish() { return new Review(); }',
      '}',
      'class Review extends State {',
      '    State publish() { return new Live(); }',
      '    State reject()  { return new Draft(); }',
      '}',
      'class Live extends State { }   // done',
      'class Doc {',
      '    private State s = new Draft();',
      '    void publish() { s = s.publish(); }',
      '    void reject()  { s = s.reject(); }',
      '}',
      'Doc doc = new Doc();',
      'doc.publish();  // Draft  -> Review',
      'doc.reject();   // Review -> Draft',
      'doc.publish();  // Draft  -> Review',
      'doc.publish();  // Review -> Live',
      'doc.publish();  // Live: nothing happens'
    ].join('\n'),
    html: svg(
      wire(P + 'st-wdr', 'M 212 158 L 311 158', { cls: 'dpt-m-arr' }) +
      wire(P + 'st-wrd', 'M 313 200 L 214 200', { cls: 'dpt-m-arr' }) +
      wire(P + 'st-wrl', 'M 487 178 L 586 178', { cls: 'dpt-m-arr' })) +
      It('st-doc', 30, 20, '<div class="hd">Doc（コンテキスト）</div><div class="field"><span>state</span><b' + idA('st-cur') + '>Draft</b></div>',
        { w: 250, cls: 'card blue hidden' }) +
      It('st-cnt', 320, 30, '状態変化 <b' + idA('st-nc') + '>0</b> · 無視 <b' + idA('st-ni') + '>0</b>', { cls: 'label hidden' }) +
      It('st-noif', 320, 60, '✓ 状態による <code>if</code> や <code>switch</code> がない', { cls: 'badge green hidden' }) +
      stNode('d', '<div class="dpt-m-sub">publish → Review</div>', 'gray') +
      stNode('r', '<div class="dpt-m-sub">publish → Live</div><div class="dpt-m-sub">reject → Draft</div>', 'amber') +
      stNode('l', '<div class="dpt-m-sub">遷移なし</div>', 'green') +
      It('st-a0', 226, 134, 'publish', { cls: 'label dpt-m-al hidden' }) +
      It('st-a1', 234, 206, 'reject', { cls: 'label dpt-m-al hidden' }) +
      It('st-a2', 500, 154, 'publish', { cls: 'label dpt-m-al hidden' }) +
      It('st-def', 40, 250, '基底クラスはどのアクションにも <code>return this</code> で答えます。つまり同じ状態にとどまります。',
        { w: 720, cls: 'dpt-m-note hidden' }) +
      ST_TR.map(function (t, k) {
        return It('st-l' + k, 30 + k * 150, 300, '<b>' + (k + 1) + '. ' + t.ev + '()</b><span>' +
          (t.ignored ? '無視' : '→ ' + ST_NAME[t.to]) + '</span>', { w: 140, h: 52, cls: 'dpt-m-log ' + (t.ignored ? 'red' : 'blue') + ' hidden' });
      }).join('') +
      moral('st-moral', 'State：状態ごとに 1 クラス、オブジェクトは現在の状態に委譲する'),
    steps: [
      { line: [12, 13, 17], say: '<b>Doc</b> は状態オブジェクトを保持します。新しいドキュメントは <b>Draft</b> から始まります。', run: function (a) {
        a.show($('st-doc st-nd')); stAt(a, -1);
      }, wait: 2400 },
      { line: [0, 1, 2, 3], say: '基底の <b>State</b> はどのアクションにも <code>return this</code> で答えます。デフォルトでは何も変わりません。', run: function (a) {
        a.show($('st-nr st-nl st-def'));
      }, wait: 2800 },
      { line: [4, 5, 7, 8, 9], say: '各状態クラスは、別の状態へ移るアクション<b>だけ</b>をオーバーライドします。それがこの矢印です。', run: function (a) {
        a.draw($(['st-wdr', 'st-wrd', 'st-wrl'])); a.show($('st-a0 st-a1 st-a2 st-cnt'));
      }, wait: 2800 },
      { line: [18, 14, 5], say: '<code>doc.publish()</code>：Doc は現在の状態に尋ねるだけです。Draft は新しい <b>Review</b> を返します。', run: stRun(0), wait: 2600 },
      { line: [19, 15, 9], say: '<code>doc.reject()</code>：Review はドキュメントを <b>Draft</b> に戻します。', run: stRun(1), wait: 2400 },
      { line: [20, 14, 5], say: 'もう一度 publish：<b>Review</b> に戻ります。', run: stRun(2), wait: 2200 },
      { line: [21, 14, 8], say: 'Review から publish：ドキュメントは <b>Live</b> になります。', run: stRun(3), wait: 2400 },
      { line: [22, 11, 1], say: 'Live のときに publish すると？ Live はデフォルトの <code>return this</code> のままなので、呼び出しは<b>無視</b>されます。 ' +
        ST_TR[4].ch + ' 回変化、 ' + ST_TR[4].ig + ' 回無視。', run: stRun(4), wait: 3000 },
      { line: [14, 15], say: 'Doc は自分がどの状態かを確認しません。新しい状態は<b>新しいクラス</b>を意味し、<code>if</code> 分岐を増やすことではありません。', run: function (a) {
        a.show($('st-noif'));
      }, wait: 2800 },
      { line: [12, 13, 14, 15, 16], say: '同じ呼び出しでも、答える状態オブジェクトが違うので、違う動作になります。', run: function (a) {
        a.hide($('st-def')); a.show($('st-moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Iterator ======================= */
  var IT_SONGS = ['Rain', 'Sun', 'Wind'];
  var IT_N = IT_SONGS.length;
  /* after the loop has read k songs (k = 0..N), and after the final failing hasNext() */
  var IT_H = IT_N + 1, IT_X = IT_N;                    /* hasNext() and next() calls for a full loop */
  if (IT_H !== 4 || IT_X !== 3) throw new Error('iterator: data');
  var itCellX = function (i) { return 44 + i * 120; };
  var itCur = function (a, id, i) { a.move($(id), itCellX(i) + 8, id === 'it-a' ? 186 : 222); a.text($(id + 't'), 'i = ' + i); };
  /* full end state: cursor a at i, hasNext result text, last next() value, call counts */
  var itAt = function (a, i, has, h, x) {
    itCur(a, 'it-a', i);
    a.text($('it-i'), String(i));
    a.text($('it-h'), has);
    a.text($('it-n'), i > 0 ? '"' + IT_SONGS[i - 1] + '"' : '–');
    a.text($('it-p'), i > 0 ? IT_SONGS[i - 1] : '–');
    range(IT_N).forEach(function (k) {
      if (k < i) a.show($('it-q' + k)); else a.hide($('it-q' + k));
      if (k === i - 1) a.add($('it-c' + k), 'glow'); else a.rm($('it-c' + k), 'glow');
    });
    a.text($('it-ch'), String(h)); a.text($('it-cn'), String(x));
  };
  var itStep = function (i) {
    return function (a) {
      a.send(P + 'it-it', P + 'it-c' + (i - 1), 'next()');
      a.later(700, function () { itAt(a, i, 'true', i, i); a.send(P + 'it-c' + (i - 1), P + 'it-cl', IT_SONGS[i - 1], 'ok'); });
    };
  };

  S.push({
    level: 'mid', id: 'iterator', title: 'Iterator', pillar: '振る舞い', file: 'Playlist.java',
    tag: 'コレクションの格納方法を知らずに、<b>1 つずつ</b>要素をたどります。',
    code: [
      'class Playlist implements Iterable<String> {',
      '    private final String[] songs;',
      '    Playlist(String... s) { songs = s; }',
      '    public Iterator<String> iterator() {',
      '        return new Iterator<>() {',
      '            int i = 0;   // own cursor',
      '            public boolean hasNext()',
      '                { return i < songs.length; }',
      '            public String next() {',
      '                if (!hasNext()) throw new',
      '                  NoSuchElementException();',
      '                return songs[i++];',
      '            }',
      '        };',
      '    }',
      '}',
      'var p = new Playlist("Rain", "Sun", "Wind");',
      'for (String s : p) play(s);',
      '// the for-each above is short for:',
      'Iterator<String> it = p.iterator();',
      'while (it.hasNext()) play(it.next());'
    ].join('\n'),
    html: svg() +
      It('it-col', 30, 24, '<div class="hd">Playlist</div><div class="dpt-m-sub">private String[] songs · 非公開</div>', { w: 396, h: 136, cls: 'card gray hidden' }) +
      IT_SONGS.map(function (s, k) {
        return It('it-c' + k, itCellX(k), 82, '<small>[' + k + ']</small><b>' + s + '</b>', { w: 110, h: 64, cls: 'dpt-m-cell blue hidden' });
      }).join('') +
      It('it-a', itCellX(0) + 8, 186, '▲ it · <span' + idA('it-at') + '>i = 0</span>', { cls: 'chip amber dpt-m-mv hidden' }) +
      It('it-b', itCellX(0) + 8, 222, '▲ it2 · <span' + idA('it-bt') + '>i = 0</span>', { cls: 'chip purple dpt-m-mv hidden' }) +
      It('it-it', 510, 24, '<div class="hd">Iterator（カーソル）</div>' +
        '<div class="field"><span>i</span><b' + idA('it-i') + '>0</b></div>' +
        '<div class="field"><span>hasNext()</span><b' + idA('it-h') + '>–</b></div>' +
        '<div class="field"><span>next()</span><b' + idA('it-n') + '>–</b></div>', { w: 260, cls: 'card amber hidden' }) +
      It('it-cl', 510, 224, '<div class="hd">クライアント：for (s : p)</div>' +
        '<div class="field"><span>再生中</span><b' + idA('it-p') + '>–</b></div><div class="row">' +
        IT_SONGS.map(function (s, k) { return '<span class="chip green hidden"' + idA('it-q' + k) + '>♪ ' + s + '</span>'; }).join('') +
        '</div>', { w: 260, cls: 'card blue hidden' }) +
      It('it-cnt', 44, 268, 'hasNext() × <b' + idA('it-ch') + '>0</b> · next() × <b' + idA('it-cn') + '>0</b>', { cls: 'label hidden' }) +
      It('it-own', 44, 300, '<code>iterator()</code> を呼ぶたびに、独自の <code>i</code> を持つ新しいカーソルが作られる', { w: 400, cls: 'dpt-m-note hidden' }) +
      It('it-err', 510, 354, '✕ next() → NoSuchElementException', { cls: 'badge red hidden' }) +
      moral('it-moral', 'Iterator：1 つずつ取り出し、格納方法は隠れたまま'),
    steps: [
      { line: [0, 1, 2, 16], say: '<b>Playlist</b> は曲を private な配列に保持します。外部のコードからは見えません。', run: function (a) {
        a.show($('it-col it-c0 it-c1 it-c2'));
      }, wait: 2400 },
      { line: [17], say: 'クライアントは <b>for-each</b> ループを書くだけです。配列にもインデックスにも触れません。', run: function (a) {
        a.show($('it-cl'));
      }, wait: 2400 },
      { line: [18, 19, 3, 4, 5], say: 'ループの裏で、Java は <code>iterator()</code> を呼び出します。これは<b>独自のカーソル</b> <code>i = 0</code> を持つ新しいオブジェクトを返します。', run: function (a) {
        a.show($('it-it it-a it-cnt')); itAt(a, 0, '–', 0, 0);
      }, wait: 2800 },
      { line: [20, 6, 7, 8, 11], say: '<code>hasNext()</code> が true なので、<code>next()</code> は「' + IT_SONGS[0] + '」を返し、カーソルを 1 に進めます。', run: itStep(1), wait: 2600 },
      { line: [20, 11], say: 'もう一度：「' + IT_SONGS[1] + '」、カーソルは 2。', run: itStep(2), wait: 2200 },
      { line: [20, 11], say: 'さらに「' + IT_SONGS[2] + '」。カーソルは <b>' + IT_N + '</b> になり、最後の曲の 1 つ先を指しています。', run: itStep(3), wait: 2400 },
      { line: [20, 6, 7], say: '<code>hasNext()</code> が false になったので、ループは終わります。合計：<b>' + IT_H + '</b> 回の hasNext() 呼び出しと <b>' + IT_X + '</b> 回の next() 呼び出し。', run: function (a) {
        itAt(a, IT_N, 'false', IT_H, IT_X); a.flash($('it-h'));
      }, wait: 3000 },
      { line: [8, 9, 10], say: 'それでも <code>next()</code> を呼ぶのはバグなので、でたらめな値を返す代わりに例外を投げます。', run: function (a) {
        a.send(P + 'it-cl', P + 'it-it', 'next()', 'bad');
        a.later(700, function () { a.show($('it-err')); a.flash($('it-it'), 'shake'); });
      }, wait: 2600 },
      { line: [3, 4, 5], say: '2 つ目のループは再び <code>iterator()</code> を呼び、<b>新しいカーソル</b>を受け取ります。2 つのループが互いに干渉することはありません。', run: function (a) {
        a.hide($('it-err')); a.show($('it-b it-own')); itCur(a, 'it-b', 0);
      }, wait: 3000 },
      { line: [17, 18, 19, 20], say: 'プレイリストが明日、連結リストに切り替わっても、クライアントのループは変わりません。', run: function (a) {
        a.hide($('it-own')); a.show($('it-moral'));
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    builder: {
      facts: [
        ['カテゴリ', '生成（GoF）'],
        ['意図', '複雑なオブジェクトの組み立て方をオブジェクト自体から切り離し、同じ手順で読みやすく組み立てられるようにします。'],
        ['登場人物', 'Builder（パーツを集める）、Product（完成したオブジェクト）、必要に応じて Builder の呼び出しを決まった手順で実行する Director。'],
        ['流れるようなインターフェース（Fluent interface）', '各 setter が <code>this</code> を返すので、呼び出しを連鎖できます：<code>.size("L").cheese()</code>。'],
        ['関連', 'Factory は<i>どの</i>クラスを作るかを選び、Builder は 1 つのオブジェクトを<i>どう</i>組み立てるかを制御します。']
      ],
      pitfalls: [
        '必須パーツのチェックを <code>build()</code> で 1 回ではなく各 setter で行うこと。埋めかけの Builder は普通ですが、作りかけの製品はそうではありません。',
        '可変リストを参照のままコピーすること。Builder を再利用すると製品も変わってしまいます。コピーしましょう（<code>List.copyOf</code>）。',
        'フィールドが 2 つしかないクラスに Builder を追加すること。普通のコンストラクタのほうが明快です。',
        '1 つの Builder を考えなしに多くのオブジェクトで再利用すること。後の呼び出しに前のオブジェクトのパーツが漏れることがあります。'
      ],
      uses: [
        'JDK の <code>StringBuilder</code> と <code>Stream.builder()</code>。',
        '<code>java.net.http</code> の <code>HttpRequest.newBuilder()</code>。',
        'Lombok の <code>@Builder</code> はこのコードを自動生成します。',
        'テストデータビルダー：<code>anOrder().withItems(3).build()</code>。'
      ],
      interview: [
        { q: 'コンストラクタではなく Builder を選ぶのはどんなときですか？', a: '任意のパーツが複数あるとき、同じ型の引数を取り違えやすいとき、または結果を不変にしつつ段階的に組み立てたいときです。' },
        { q: '「テレスコーピングコンストラクタ」とは何で、Builder はそれをどう解決しますか？', a: '任意引数の組み合わせごとに 1 つずつ用意した、オーバーロードされたコンストラクタの連なりです。数はすぐに増え、<code>new Pizza("L", true, null)</code> のような呼び出しは読みにくくなります。Builder はそれらを名前付きの呼び出しと <code>build()</code> での 1 回のチェックに置き換えます。' },
        { q: '組み立てたオブジェクトを不変にするにはどうしますか？', a: 'Builder を受け取る private コンストラクタを用意し、すべてのパーツを <code>final</code> フィールドにコピーし、コレクションは防御的にコピーし、setter を提供しないことです。' }
      ]
    },

    'template-method': {
      facts: [
        ['カテゴリ', '振る舞い（GoF）'],
        ['意図', 'アルゴリズムの骨組みを基底クラスのメソッドで定義し、構造を変えずに特定のステップだけをサブクラスで再定義できるようにします。'],
        ['ステップの種類', '<b>抽象</b>ステップはすべてのサブクラスが実装しなければなりません。<b>フック</b>にはデフォルト（多くは空）があり、サブクラスは必要ならオーバーライドします。'],
        ['ハリウッドの原則', '「こちらから呼ぶので、そちらからは呼ばないで」。基底クラスがサブクラスを呼び出し、その逆ではありません。'],
        ['関連', 'Strategy はコンポジションでアルゴリズム全体を交換し、Template Method は継承で 1 つのアルゴリズムの一部を変えます。']
      ],
      pitfalls: [
        'テンプレートメソッドを <code>final</code> にし忘れること。サブクラスがオーバーライドして順序を壊せてしまいます。',
        'フックが多すぎること。基底クラスが読みにくくなり、すべてのサブクラスがそれをすべて覚えなければなりません。',
        '深い継承。ステップを独立して変える必要があるなら、通常はコンポジション（Strategy）のほうがすっきりします。',
        'デフォルトが実際の処理をしていたのに、フックをオーバーライドしたサブクラスが <code>super</code> の呼び出しを忘れること。'
      ],
      uses: [
        '<code>java.io.InputStream.read(byte[], int, int)</code> は、1 バイトを読む抽象メソッド <code>read()</code> の上に作られています。',
        '<code>AbstractList</code>：<code>get</code> と <code>size</code> を実装すれば、残りは継承できます。',
        'テストフレームワーク：各テストの前後に <code>setUp()</code> / テスト / <code>tearDown()</code>。',
        'Servlet の <code>HttpServlet.service()</code> が <code>doGet</code> / <code>doPost</code> に振り分ける仕組み。'
      ],
      interview: [
        { q: 'Template Method と Strategy の違いは？', a: 'Template Method は継承を使います。基底クラスが順序を固定し、サブクラスがコンパイル時にステップを埋めます。Strategy はコンポジションを使います。アルゴリズム全体が、実行時に交換できるオブジェクトです。' },
        { q: 'フックメソッドとは何ですか？', a: 'デフォルト実装（多くは空）を持つステップで、サブクラスがオーバーライドすると、アルゴリズムの決まった位置に振る舞いを追加できます。レッスンのフッターがその例です。' },
        { q: 'なぜテンプレートメソッドを final にするのですか？', a: 'サブクラスが順序を変えたりステップを飛ばしたりできないようにするためです。オーバーライドできるのは、変えることを意図したステップだけです。' }
      ]
    },

    state: {
      facts: [
        ['カテゴリ', '振る舞い（GoF）'],
        ['意図', 'オブジェクトの内部状態が変わったときに、まるでクラスが変わったかのように振る舞いを変えられるようにします。'],
        ['登場人物', 'Context（Doc）が現在の State を保持し、各 ConcreteState がその状態でのアクションを実装して次の状態を選びます。'],
        ['誰が状態を変えるのか？', 'ここでは各状態が次の状態を返します。代わりにコンテキストが決めたり、遷移表が決めたりする方法もあります。'],
        ['関連', '構造は Strategy と同じですが、目的が違います。状態は自分たちで互いに入れ替わり、ストラテジーは外部から選ばれます。']
      ],
      pitfalls: [
        '状態が 2 つでアクションが 1 つしかないのに使うこと。boolean のほうがシンプルです。',
        '状態がデータを持たないのに、呼び出しのたびに新しい状態オブジェクトを作ること。各状態のインスタンスを 1 つ共有しましょう（<code>enum</code> が便利です）。',
        '遷移ルールを細かく分散させすぎて、状態マシン全体が誰にも見えなくなること。コードの横に図や表を置きましょう。',
        '呼び出し側が知る必要があるのに、無効なアクションを黙って無視すること。代わりに例外を投げるか、結果を返しましょう。'
      ],
      uses: [
        'ドキュメントや注文のワークフロー：下書き、レビュー、公開済み。注文済み、支払い済み、発送済み。',
        'ネットワーク接続：closed、listening、established。',
        'ゲームキャラクターや UI ウィジェット：待機、走る、ジャンプ。有効、無効、フォーカス。',
        '定数ごとにメソッド本体を持つ Java の enum は、コンパクトな State パターンです。'
      ],
      interview: [
        { q: 'State と Strategy は見た目が同じですが、何が違いますか？', a: 'どちらもインターフェースの背後にあるオブジェクトに委譲します。State ではオブジェクトが状態を表し、通常は互いに切り替わります。Strategy ではクライアントがアルゴリズムを選び、ストラテジー同士はお互いを知りません。' },
        { q: 'State はどんな問題を取り除きますか？', a: 'ステータスフィールドに対する長い <code>if</code>/<code>switch</code> ブロックが、すべてのメソッドで繰り返される問題です。各状態の振る舞いが専用のクラスに移るので、状態の追加はクラスの追加になります。' },
        { q: '不正な遷移を見えるようにするにはどうしますか？', a: '基底クラスで <code>return this</code> の代わりに例外を投げる（またはエラー結果を返す）ようにし、すべての状態をすべてのアクションでテストします。' }
      ]
    },

    iterator: {
      facts: [
        ['カテゴリ', '振る舞い（GoF）'],
        ['意図', 'コレクションの格納方法を公開せずに、その要素に 1 つずつ順番にアクセスします。'],
        ['Java の約束事', '<code>Iterable</code> は <code>iterator()</code> を提供し、<code>Iterator</code> は <code>hasNext()</code> と <code>next()</code>（任意で <code>remove()</code>）を提供します。'],
        ['for-each', '<code>for (T x : coll)</code> は、どの <code>Iterable</code> に対してもイテレーターのループにコンパイルされます。'],
        ['関連', 'Composite（木をたどる）、Factory Method（<code>iterator()</code> がコレクションに合ったイテレーターを作る）。']
      ],
      pitfalls: [
        '1 回の <code>hasNext()</code> チェックにつき <code>next()</code> を 2 回呼ぶこと。要素を飛ばすか、<code>NoSuchElementException</code> になります。',
        '<code>java.util</code> のコレクションを反復中に変更すること。ほとんどのイテレーターは <code>ConcurrentModificationException</code> ですぐに失敗します（フェイルファスト）。<code>it.remove()</code> を使いましょう。',
        '1 つのイテレーターを 2 つのループやスレッドで共有すること。それぞれに専用のカーソルが必要です。',
        '「便利だから」と内部の配列を返し、イテレーターが与えてくれた隠蔽を壊すこと。'
      ],
      uses: [
        'すべての <code>java.util</code> コレクションと <code>Scanner</code>（入力トークンを順にたどるイテレーター）。',
        '必要になったときだけ次のページを取得するデータベースカーソルやページ分割された API の結果。',
        '遅延シーケンス：ジェネレーターや、<code>Spliterator</code> の上に作られた <code>Stream</code> のソース。',
        '木の走査：深さ優先や幅優先の順序を隠すイテレーター。'
      ],
      interview: [
        { q: '配列や get(i) メソッドをそのまま公開すればよいのでは？', a: 'それではクライアントが格納方法に依存してしまいます。イテレーターを使えば、コレクションを連結リストや木、遅延ソースに変えても、すべてのループがそのまま動きます。' },
        { q: 'フェイルファストなイテレーターとは何ですか？', a: '呼び出しのたびに変更カウンターを確認し、イテレーターの外でコレクションが変更されていたら、誤った結果を返す代わりに <code>ConcurrentModificationException</code> を投げるイテレーターです。' },
        { q: 'なぜ iterator() を呼ぶたびに新しいオブジェクトが返されるのですか？', a: '走査ごとに専用の位置が必要だからです。同じリストに対する 2 つの入れ子ループが、互いのカーソルを動かしてはいけません。' }
      ]
    }
  });
})();
