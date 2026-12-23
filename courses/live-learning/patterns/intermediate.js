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
    level: 'mid', id: 'builder', title: 'Builder', pillar: 'Creational', file: 'Pizza.java',
    tag: 'Build a complex object <b>step by step</b> with named calls, then get a finished, unchangeable result.',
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
      It('bu-b', 290, 30, '<div class="hd">Pizza.Builder</div><div class="dpt-m-sub">mutable · collects the parts</div>' +
        '<div class="field"><span>size</span><b' + idA('bu-fs') + '>null</b></div>' +
        '<div class="field"><span>cheese</span><b' + idA('bu-fc') + '>false</b></div>' +
        '<div class="field"><span>tops</span><b' + idA('bu-ft') + '>[]</b></div>', { w: 240, cls: 'card amber hidden' }) +
      It('bu-ret', 290, 222, '↩ each call returns <code>this</code>', { cls: 'badge amber hidden' }) +
      It('bu-p', 565, 30, '<div class="hd">Pizza</div>' +
        '<div class="field"><span>size</span><b>L</b></div>' +
        '<div class="field"><span>cheese</span><b>true</b></div>' +
        '<div class="field"><span>tops</span><b>' + buList(2) + '</b></div>', { w: 205, cls: 'card green hidden' }) +
      It('bu-lock', 565, 190, '🔒 final fields · no setters', { cls: 'badge green hidden' }) +
      It('bu-tele', 30, 278, '<div class="hd">without a builder: one constructor per mix</div><div class="row">' +
        BU_CTORS.map(function (c) { return '<span class="chip gray">' + c + '</span>'; }).join('') + '</div>' +
        '<div class="dpt-m-sub dpt-m-gap">' + BU_OPT.length + ' optional parts → <b>' + BU_CTORS.length + '</b> constructors · 5 parts → <b>' +
        BU_FIVE + '</b></div>', { w: 480, cls: 'card red hidden' }) +
      It('bu-bad', 30, 290, 'new Pizza.Builder().build()', { cls: 'chip red hidden' }) +
      It('bu-err', 30, 334, '✕ IllegalStateException: size', { cls: 'badge red hidden' }) +
      moral('bu-moral', 'Builder: name each part, check once, get an immutable object'),
    steps: [
      { line: [3, 4, 5], say: 'Without a builder, every mix of optional parts needs its own constructor: ' + BU_OPT.length + ' optional parts → <b>' +
        BU_CTORS.length + '</b> constructors, 5 parts → <b>' + BU_FIVE + '</b>.', run: function (a) {
        a.show($('bu-tele'));
      }, wait: 3000 },
      { line: [6, 7, 8, 9, 22], say: 'A nested <b>Builder</b> holds the parts in ordinary, changeable fields. It starts empty.', run: function (a) {
        a.add($('bu-tele'), 'dim'); a.show($('bu-b bu-c0'));
        buField(a, 'null', 'false', 0);
      }, wait: 2600 },
      { line: [10, 11, 23], say: '<code>size("L")</code> stores the size and <b>returns the builder itself</b>, so the next call can follow on.', run: function (a) {
        a.show($('bu-c1'));
        a.send(P + 'bu-c1', P + 'bu-b', 'size');
        a.later(700, function () { a.set($('bu-fs'), 'L'); a.show($('bu-ret')); });
      }, wait: 2600 },
      { line: [12, 13, 23], say: '<code>cheese()</code> switches one flag on. Every call has a <b>name</b>, so nobody guesses what <code>true</code> means.', run: function (a) {
        a.show($('bu-c2'));
        a.send(P + 'bu-c2', P + 'bu-b', 'cheese');
        a.later(700, function () { a.set($('bu-fc'), 'true'); });
      }, wait: 2500 },
      { line: [14, 15, 24], say: 'Call <code>top()</code> as often as you like. The list grows to <b>' + BU_TOPS.length + '</b> toppings.', run: function (a) {
        a.show($('bu-c3 bu-c4'));
        a.send(P + 'bu-c3', P + 'bu-b', 'olive');
        a.later(700, function () { a.set($('bu-ft'), buList(1)); a.send(P + 'bu-c4', P + 'bu-b', 'basil'); });
        a.later(1400, function () { a.set($('bu-ft'), buList(2)); });
      }, wait: 2800 },
      { line: [16, 19, 24], say: '<code>build()</code> hands the collected parts to the private constructor and returns a finished <b>Pizza</b>.', run: function (a) {
        a.hide($('bu-ret')); a.show($('bu-c5')); a.add($('bu-c5'), 'glow');
        a.later(300, function () { a.spawn(P + 'bu-p', P + 'bu-b'); });
      }, wait: 2600 },
      { line: [1, 2, 3, 4, 5], say: 'The Pizza copies every part into <code>final</code> fields. <code>List.copyOf</code> means even the list cannot change later.', run: function (a) {
        a.rm($('bu-c5'), 'glow'); a.show($('bu-lock')); a.add($('bu-p'), 'glow');
      }, wait: 2800 },
      { line: [16, 17, 18], say: 'Forget the required size? <code>build()</code> refuses, so a half-made Pizza never exists.', run: function (a) {
        a.rm($('bu-p'), 'glow'); a.hide($('bu-tele'));
        a.show($('bu-bad'));
        a.send(P + 'bu-bad', P + 'bu-b', 'build()', 'bad');
        a.later(700, function () { a.show($('bu-err')); a.flash($('bu-b'), 'shake'); });
      }, wait: 2800 },
      { line: [22, 23, 24], say: 'Readable calls, one check in <code>build()</code>, and an object that stays the same.', run: function (a) {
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
    return It(id, x, 24, '<div class="hd">' + name + '</div><div class="dpt-m-sub">extends Exporter</div>' +
      '<div class="field"><span>header()</span><b>✓</b></div>' +
      '<div class="field"><span>line(r)</span><b>✓</b></div>' +
      '<div class="field"><span>footer(n)</span>' + foot + '</div>', { w: 180, cls: 'card ' + tn + ' hidden' });
  };
  var tmGlow = function (a, k) {
    a.rm($('tm-s0 tm-s1 tm-s2'), 'dpt-m-on');
    if (k >= 0) a.add($('tm-s' + k), 'dpt-m-on');
  };

  S.push({
    level: 'mid', id: 'template-method', title: 'Template Method', pillar: 'Behavioral', file: 'Exporter.java',
    tag: 'The base class fixes the <b>order of steps</b>; subclasses fill in only the steps that differ.',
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
      It('tm-rows', 30, 196, '<div class="hd">rows · ' + TM_ROWS.length + '</div>' +
        TM_ROWS.map(function (r) { return '<div class="field"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join(''),
        { w: 320, cls: 'card gray hidden' }) +
      tmSub('tm-csv', 380, 'Csv', 'blue', '<i>default</i>') +
      tmSub('tm-tab', 590, 'Table', 'green', '<b>✓</b>') +
      tmCon('tm-co', 'output · ' + TM_CSV.length + ' lines', TM_CSV, 'tm-c', 'blue') +
      tmCon('tm-to', 'output · ' + TM_TAB.length + ' lines', TM_TAB, 'tm-t', 'green') +
      It('tm-fin', 30, 350, '✕ a subclass cannot override <code>export()</code>', { cls: 'badge red hidden' }) +
      moral('tm-moral', 'Template Method: the base fixes the steps, subclasses fill them in'),
    steps: [
      { line: [0, 1, 5], say: 'The base class owns the algorithm. <code>export()</code> is <b>final</b>, so its order of steps is fixed.', run: function (a) {
        a.show($('tm-sk'));
      }, wait: 2600 },
      { line: [2, 3, 4], say: 'It always runs three steps: a header, <b>one line per row</b>, then a footer.', run: function (a) {
        a.show($('tm-rows')); a.flash($('tm-s0 tm-s1 tm-s2'));
      }, wait: 2400 },
      { line: [6, 7, 8], say: 'Two steps are <b>abstract</b>: every subclass must write them. The footer is a <b>hook</b>: it does nothing unless overridden.', run: function (a) {
        a.set($('tm-k0'), 'abstract'); a.set($('tm-k1'), 'abstract'); a.set($('tm-k2'), 'hook · empty');
      }, wait: 3000 },
      { line: [12, 13, 14, 15], say: '<b>Csv</b> fills in the two abstract steps and keeps the empty footer.', run: function (a) {
        a.show($('tm-csv'));
      }, wait: 2400 },
      { line: [23, 2, 13], say: '<code>new Csv().export(rows)</code> runs the base method. Step ① calls Csv’s <code>header()</code>.', run: function (a) {
        a.show($('tm-co')); tmGlow(a, 0); tmLines(a, 'tm-c', 1, TM_CSV.length);
        a.send(P + 'tm-s0', P + 'tm-csv', 'header()');
      }, wait: 2500 },
      { line: [3, 14, 15, 4], say: 'Step ② runs once per row. The footer hook is empty, so Csv prints <b>' + TM_CSV.length + '</b> lines.', run: function (a) {
        tmGlow(a, 1); tmLines(a, 'tm-c', TM_CSV.length, TM_CSV.length);
        a.later(900, function () { tmGlow(a, 2); });
      }, wait: 2800 },
      { line: [17, 18, 19, 20, 21], say: '<b>Table</b> fills in the same two steps and also overrides the footer hook.', run: function (a) {
        tmGlow(a, -1); a.show($('tm-tab'));
      }, wait: 2400 },
      { line: [24, 1, 2, 3, 4], say: 'Same <code>export()</code>, same order. Table prints <b>' + TM_TAB.length + '</b> lines, ending with “' + TM_ROWS.length + ' rows”.', run: function (a) {
        a.show($('tm-to')); tmLines(a, 'tm-t', 1, TM_TAB.length); tmGlow(a, 0);
        a.later(700, function () { tmLines(a, 'tm-t', TM_TAB.length - 1, TM_TAB.length); tmGlow(a, 1); });
        a.later(1400, function () { tmLines(a, 'tm-t', TM_TAB.length, TM_TAB.length); tmGlow(a, 2); });
      }, wait: 3000 },
      { line: [1], say: 'Because <code>export()</code> is final, no exporter can skip a step or change the order.', run: function (a) {
        tmGlow(a, -1); a.show($('tm-fin')); a.flash($('tm-sk'), 'shake');
      }, wait: 2600 },
      { line: [0, 1, 2, 3, 4, 5], say: 'The shared steps live in one place; each subclass writes only what is different.', run: function (a) {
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
    level: 'mid', id: 'state', title: 'State', pillar: 'Behavioral', file: 'Doc.java',
    tag: 'An object changes its behaviour when its <b>state</b> changes, because each state is its own class.',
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
      It('st-doc', 30, 20, '<div class="hd">Doc (context)</div><div class="field"><span>state</span><b' + idA('st-cur') + '>Draft</b></div>',
        { w: 250, cls: 'card blue hidden' }) +
      It('st-cnt', 320, 30, 'state changes <b' + idA('st-nc') + '>0</b> · ignored <b' + idA('st-ni') + '>0</b>', { cls: 'label hidden' }) +
      It('st-noif', 320, 60, '✓ no <code>if</code> or <code>switch</code> on the state', { cls: 'badge green hidden' }) +
      stNode('d', '<div class="dpt-m-sub">publish → Review</div>', 'gray') +
      stNode('r', '<div class="dpt-m-sub">publish → Live</div><div class="dpt-m-sub">reject → Draft</div>', 'amber') +
      stNode('l', '<div class="dpt-m-sub">no moves out</div>', 'green') +
      It('st-a0', 226, 134, 'publish', { cls: 'label dpt-m-al hidden' }) +
      It('st-a1', 234, 206, 'reject', { cls: 'label dpt-m-al hidden' }) +
      It('st-a2', 500, 154, 'publish', { cls: 'label dpt-m-al hidden' }) +
      It('st-def', 40, 250, 'The base class answers every action with <code>return this</code>: stay in the same state.',
        { w: 720, cls: 'dpt-m-note hidden' }) +
      ST_TR.map(function (t, k) {
        return It('st-l' + k, 30 + k * 150, 300, '<b>' + (k + 1) + '. ' + t.ev + '()</b><span>' +
          (t.ignored ? 'ignored' : '→ ' + ST_NAME[t.to]) + '</span>', { w: 140, h: 52, cls: 'dpt-m-log ' + (t.ignored ? 'red' : 'blue') + ' hidden' });
      }).join('') +
      moral('st-moral', 'State: one class per state, the object delegates to the current one'),
    steps: [
      { line: [12, 13, 17], say: 'A <b>Doc</b> holds a state object. A new document starts as a <b>Draft</b>.', run: function (a) {
        a.show($('st-doc st-nd')); stAt(a, -1);
      }, wait: 2400 },
      { line: [0, 1, 2, 3], say: 'The base <b>State</b> answers every action with <code>return this</code>: by default nothing changes.', run: function (a) {
        a.show($('st-nr st-nl st-def'));
      }, wait: 2800 },
      { line: [4, 5, 7, 8, 9], say: 'Each state class overrides <b>only</b> the actions that move it somewhere. These are the arrows.', run: function (a) {
        a.draw($(['st-wdr', 'st-wrd', 'st-wrl'])); a.show($('st-a0 st-a1 st-a2 st-cnt'));
      }, wait: 2800 },
      { line: [18, 14, 5], say: '<code>doc.publish()</code>: Doc just asks its current state. Draft answers with a new <b>Review</b>.', run: stRun(0), wait: 2600 },
      { line: [19, 15, 9], say: '<code>doc.reject()</code>: Review sends the document back to <b>Draft</b>.', run: stRun(1), wait: 2400 },
      { line: [20, 14, 5], say: 'Publish again: back in <b>Review</b>.', run: stRun(2), wait: 2200 },
      { line: [21, 14, 8], say: 'Publish from Review: the document goes <b>Live</b>.', run: stRun(3), wait: 2400 },
      { line: [22, 11, 1], say: 'Publish while Live? Live keeps the default <code>return this</code>, so the call is <b>ignored</b>. ' +
        ST_TR[4].ch + ' changes, ' + ST_TR[4].ig + ' ignored.', run: stRun(4), wait: 3000 },
      { line: [14, 15], say: 'Doc never checks which state it is in. A new state means a <b>new class</b>, not more <code>if</code> branches.', run: function (a) {
        a.show($('st-noif'));
      }, wait: 2800 },
      { line: [12, 13, 14, 15, 16], say: 'The same call does different things, because a different state object answers it.', run: function (a) {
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
    level: 'mid', id: 'iterator', title: 'Iterator', pillar: 'Behavioral', file: 'Playlist.java',
    tag: 'Walk through a collection <b>one item at a time</b> without knowing how it stores its items.',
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
      It('it-col', 30, 24, '<div class="hd">Playlist</div><div class="dpt-m-sub">private String[] songs · hidden</div>', { w: 396, h: 136, cls: 'card gray hidden' }) +
      IT_SONGS.map(function (s, k) {
        return It('it-c' + k, itCellX(k), 82, '<small>[' + k + ']</small><b>' + s + '</b>', { w: 110, h: 64, cls: 'dpt-m-cell blue hidden' });
      }).join('') +
      It('it-a', itCellX(0) + 8, 186, '▲ it · <span' + idA('it-at') + '>i = 0</span>', { cls: 'chip amber dpt-m-mv hidden' }) +
      It('it-b', itCellX(0) + 8, 222, '▲ it2 · <span' + idA('it-bt') + '>i = 0</span>', { cls: 'chip purple dpt-m-mv hidden' }) +
      It('it-it', 510, 24, '<div class="hd">Iterator (cursor)</div>' +
        '<div class="field"><span>i</span><b' + idA('it-i') + '>0</b></div>' +
        '<div class="field"><span>hasNext()</span><b' + idA('it-h') + '>–</b></div>' +
        '<div class="field"><span>next()</span><b' + idA('it-n') + '>–</b></div>', { w: 260, cls: 'card amber hidden' }) +
      It('it-cl', 510, 224, '<div class="hd">Client: for (s : p)</div>' +
        '<div class="field"><span>playing</span><b' + idA('it-p') + '>–</b></div><div class="row">' +
        IT_SONGS.map(function (s, k) { return '<span class="chip green hidden"' + idA('it-q' + k) + '>♪ ' + s + '</span>'; }).join('') +
        '</div>', { w: 260, cls: 'card blue hidden' }) +
      It('it-cnt', 44, 268, 'hasNext() × <b' + idA('it-ch') + '>0</b> · next() × <b' + idA('it-cn') + '>0</b>', { cls: 'label hidden' }) +
      It('it-own', 44, 300, 'Each <code>iterator()</code> call makes a new cursor with its own <code>i</code>.', { w: 400, cls: 'dpt-m-note hidden' }) +
      It('it-err', 510, 354, '✕ next() → NoSuchElementException', { cls: 'badge red hidden' }) +
      moral('it-moral', 'Iterator: one item at a time, the storage stays hidden'),
    steps: [
      { line: [0, 1, 2, 16], say: 'A <b>Playlist</b> keeps its songs in a private array. Outside code cannot see it.', run: function (a) {
        a.show($('it-col it-c0 it-c1 it-c2'));
      }, wait: 2400 },
      { line: [17], say: 'The client just writes a <b>for-each</b> loop. It never touches the array or an index.', run: function (a) {
        a.show($('it-cl'));
      }, wait: 2400 },
      { line: [18, 19, 3, 4, 5], say: 'Behind the loop, Java calls <code>iterator()</code>. It returns a new object with its <b>own cursor</b>, <code>i = 0</code>.', run: function (a) {
        a.show($('it-it it-a it-cnt')); itAt(a, 0, '–', 0, 0);
      }, wait: 2800 },
      { line: [20, 6, 7, 8, 11], say: '<code>hasNext()</code> is true, so <code>next()</code> returns “' + IT_SONGS[0] + '” and moves the cursor to 1.', run: itStep(1), wait: 2600 },
      { line: [20, 11], say: 'Again: “' + IT_SONGS[1] + '”, cursor 2.', run: itStep(2), wait: 2200 },
      { line: [20, 11], say: 'And “' + IT_SONGS[2] + '”. The cursor is now <b>' + IT_N + '</b>, one past the last song.', run: itStep(3), wait: 2400 },
      { line: [20, 6, 7], say: '<code>hasNext()</code> is now false, so the loop stops. In total: <b>' + IT_H + '</b> hasNext() calls and <b>' + IT_X + '</b> next() calls.', run: function (a) {
        itAt(a, IT_N, 'false', IT_H, IT_X); a.flash($('it-h'));
      }, wait: 3000 },
      { line: [8, 9, 10], say: 'Calling <code>next()</code> anyway is a bug, so it throws instead of returning rubbish.', run: function (a) {
        a.send(P + 'it-cl', P + 'it-it', 'next()', 'bad');
        a.later(700, function () { a.show($('it-err')); a.flash($('it-it'), 'shake'); });
      }, wait: 2600 },
      { line: [3, 4, 5], say: 'A second loop calls <code>iterator()</code> again and gets a <b>fresh cursor</b>. The two loops never disturb each other.', run: function (a) {
        a.hide($('it-err')); a.show($('it-b it-own')); itCur(a, 'it-b', 0);
      }, wait: 3000 },
      { line: [17, 18, 19, 20], say: 'The playlist could switch to a linked list tomorrow. The client loop would not change.', run: function (a) {
        a.hide($('it-own')); a.show($('it-moral'));
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    builder: {
      facts: [
        ['Category', 'Creational (GoF)'],
        ['Intent', 'Separate how a complex object is assembled from the object itself, so the same steps can build it readably.'],
        ['Participants', 'Builder (collects parts), Product (the finished object), optionally a Director that runs a fixed recipe of builder calls.'],
        ['Fluent interface', 'Each setter returns <code>this</code>, so calls chain: <code>.size("L").cheese()</code>.'],
        ['Related', 'Factory picks <i>which</i> class to make; Builder controls <i>how</i> one object is put together.']
      ],
      pitfalls: [
        'Checking required parts in each setter instead of once in <code>build()</code>: a half-filled builder is normal, a half-made product is not.',
        'Copying a mutable list by reference: the product then changes when the builder is reused. Copy it (<code>List.copyOf</code>).',
        'Adding a builder to a class with two fields: a plain constructor is clearer.',
        'Reusing one builder for many objects without thinking: later calls can leak parts from the earlier object.'
      ],
      uses: [
        '<code>StringBuilder</code> and <code>Stream.builder()</code> in the JDK.',
        '<code>HttpRequest.newBuilder()</code> in <code>java.net.http</code>.',
        'Lombok’s <code>@Builder</code> generates this code for you.',
        'Test data builders: <code>anOrder().withItems(3).build()</code>.'
      ],
      interview: [
        { q: 'When would you choose a Builder over a constructor?', a: 'When an object has several optional parts, when arguments of the same type are easy to swap by mistake, or when the result should be immutable but assembled in steps.' },
        { q: 'What is a “telescoping constructor” and how does Builder fix it?', a: 'A chain of overloaded constructors, one per mix of optional arguments. The number grows quickly and calls like <code>new Pizza("L", true, null)</code> are hard to read. A builder replaces them with named calls and one check in <code>build()</code>.' },
        { q: 'How do you make the built object immutable?', a: 'Give it a private constructor that takes the builder, copy every part into <code>final</code> fields, copy collections defensively, and offer no setters.' }
      ]
    },

    'template-method': {
      facts: [
        ['Category', 'Behavioral (GoF)'],
        ['Intent', 'Define the skeleton of an algorithm in a base-class method and let subclasses redefine certain steps without changing its structure.'],
        ['Step kinds', '<b>Abstract</b> steps must be written by every subclass; <b>hooks</b> have a default (often empty) that subclasses may override.'],
        ['Hollywood principle', '“Don’t call us, we’ll call you”: the base class calls the subclass, not the other way round.'],
        ['Related', 'Strategy swaps a whole algorithm by composition; Template Method varies parts of one algorithm by inheritance.']
      ],
      pitfalls: [
        'Forgetting to make the template method <code>final</code>: a subclass can then override it and break the order.',
        'Too many hooks: the base class becomes hard to read and every subclass must learn them all.',
        'Deep inheritance: if steps need to vary independently, composition (Strategy) is usually cleaner.',
        'A subclass that overrides a hook but forgets to call <code>super</code> when the default did real work.'
      ],
      uses: [
        '<code>java.io.InputStream.read(byte[], int, int)</code> is built on the abstract single-byte <code>read()</code>.',
        '<code>AbstractList</code>: implement <code>get</code> and <code>size</code>, and you inherit the rest.',
        'Test frameworks: <code>setUp()</code> / test / <code>tearDown()</code> around every test.',
        'Servlet <code>HttpServlet.service()</code> dispatching to <code>doGet</code> / <code>doPost</code>.'
      ],
      interview: [
        { q: 'Template Method vs Strategy?', a: 'Template Method uses inheritance: the base class fixes the order and subclasses fill in steps at compile time. Strategy uses composition: the whole algorithm is an object you can swap at runtime.' },
        { q: 'What is a hook method?', a: 'A step with a default implementation, often empty, that a subclass may override to add behaviour at a fixed point in the algorithm, like the footer in the lesson.' },
        { q: 'Why mark the template method final?', a: 'So subclasses cannot change the order or skip steps. Only the steps meant to vary can be overridden.' }
      ]
    },

    state: {
      facts: [
        ['Category', 'Behavioral (GoF)'],
        ['Intent', 'Let an object change its behaviour when its internal state changes, as if it had changed its class.'],
        ['Participants', 'Context (Doc) holds the current State; each ConcreteState implements the actions for that state and picks the next one.'],
        ['Who changes state?', 'Here each state returns the next state. Alternatively the context decides, or a transition table does.'],
        ['Related', 'Same shape as Strategy, different purpose: states replace each other by themselves; a strategy is chosen from outside.']
      ],
      pitfalls: [
        'Using it for two states and one action: a boolean is simpler.',
        'Creating a new state object on every call when states hold no data: share one instance of each (an <code>enum</code> works well).',
        'Spreading transition rules so thin that nobody can see the whole state machine: keep a diagram or a table next to the code.',
        'Silently ignoring invalid actions when the caller needs to know: throw or return a result instead.'
      ],
      uses: [
        'Document or order workflows: draft, review, published; placed, paid, shipped.',
        'Network connections: closed, listening, established.',
        'Game characters and UI widgets: idle, running, jumping; enabled, disabled, focused.',
        'Java enums with a method body per constant are a compact State pattern.'
      ],
      interview: [
        { q: 'State vs Strategy: they look the same, so what is the difference?', a: 'Both delegate to an object behind an interface. With State the objects represent conditions and usually switch to each other; with Strategy the client picks an algorithm and the strategies do not know about each other.' },
        { q: 'What problem does State remove?', a: 'Long <code>if</code>/<code>switch</code> blocks on a status field repeated in every method. Each state’s behaviour moves into its own class, so adding a state means adding a class.' },
        { q: 'How would you make illegal transitions visible?', a: 'Make the base class throw an exception (or return an error result) instead of <code>return this</code>, and test every state with every action.' }
      ]
    },

    iterator: {
      facts: [
        ['Category', 'Behavioral (GoF)'],
        ['Intent', 'Access the items of a collection one after another without exposing how the collection stores them.'],
        ['Java contract', '<code>Iterable</code> gives <code>iterator()</code>; <code>Iterator</code> gives <code>hasNext()</code> and <code>next()</code> (and optional <code>remove()</code>).'],
        ['for-each', '<code>for (T x : coll)</code> compiles to an iterator loop for any <code>Iterable</code>.'],
        ['Related', 'Composite (iterate a tree), Factory Method (<code>iterator()</code> creates the right iterator for the collection).']
      ],
      pitfalls: [
        'Calling <code>next()</code> twice per <code>hasNext()</code> check: you skip items or hit <code>NoSuchElementException</code>.',
        'Changing a <code>java.util</code> collection while iterating it: most iterators fail fast with <code>ConcurrentModificationException</code>. Use <code>it.remove()</code>.',
        'Sharing one iterator between two loops or threads: each needs its own cursor.',
        'Returning the internal array “for convenience” and so breaking the hiding the iterator gave you.'
      ],
      uses: [
        'Every <code>java.util</code> collection, and <code>Scanner</code> (an iterator over input tokens).',
        'Database cursors and paged API results that fetch the next page only when needed.',
        'Lazy sequences: generators and <code>Stream</code> sources built on <code>Spliterator</code>.',
        'Tree walks: an iterator that hides depth-first or breadth-first order.'
      ],
      interview: [
        { q: 'Why not just expose the array or a get(i) method?', a: 'Then clients depend on the storage. With an iterator the collection can change to a linked list, a tree or a lazy source and every loop keeps working.' },
        { q: 'What is a fail-fast iterator?', a: 'One that checks a modification counter on each call and throws <code>ConcurrentModificationException</code> if the collection was changed outside the iterator, instead of returning wrong results.' },
        { q: 'Why does each call to iterator() return a new object?', a: 'Each traversal needs its own position. Two nested loops over the same list must not move each other’s cursor.' }
      ]
    }
  });
})();
