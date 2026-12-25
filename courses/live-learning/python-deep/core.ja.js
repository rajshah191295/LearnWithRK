/* Python Deep Dive track: Foundations lessons (level 'core'): the iterator protocol, generators, type hints.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state through one draw(a, k) per lesson, so jumping lands on the same
 * picture as playback. Every class and id starts with tpythondeep- (CSS: core.css holds the shared pieces).
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpythondeep-';
  var TONES = 'gray blue green red amber purple';
  /* one kit per lesson: el() records every id, paint() shows exactly the listed ones */
  var kit = function (pre) {
    var all = [];
    var full = function (s) { return s.split(' ').filter(Boolean).map(function (x) { return P + pre + x; }).join(' '); };
    return {
      id: function (s) { return P + pre + s; },
      box: function (id, x, y, html, o) {
        o = o || {}; all.push(P + pre + id);
        return I(P + pre + id, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (id, d) { all.push(P + pre + id); return wire(P + pre + id, d, { cls: 'drawn hidden' }); },
      paint: function (a, shown) {
        var on = full(shown).split(' ').filter(Boolean);
        var off = all.filter(function (x) { return on.indexOf(x) < 0; });
        if (off.length) a.hide(off.join(' '));
        if (on.length) a.show(on.join(' '));
      },
      tone: function (a, s, t) { a.rm(full(s), TONES); if (t) a.add(full(s), t); },
      cls: function (a, s, c, on) { if (on) a.add(full(s), c); else a.rm(full(s), c); }
    };
  };
  var steps = function (draw, list) {
    return list.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { draw(a, k); } };
    });
  };
  var S = [];

  /* ======================= 1. The iterator protocol ======================= */
  (function () {
    var L = kit('it-');
    var NUMS = [3, 1, 4];
    var CX = function (k) { return 40 + k * 64; };
    var PTR = [CX(0), CX(0), CX(1), CX(3), CX(3)];
    if (NUMS.length !== 3 || NUMS.join() !== '3,1,4' || CX(3) !== 232) throw new Error('py-iter-protocol: data');
    var html = svg(
      L.wire('w0', 'M 455 72 L 455 104') + L.wire('w1', 'M 455 152 L 455 184') +
      L.wire('w2', 'M 360 208 C 320 208 320 128 360 128') + L.wire('w3', 'M 550 128 L 588 128')) +
      L.box('lbl', 20, 12, 'nums = [3, 1, 4] · <b>イテラブル</b>', { cls: 'label' }) +
      NUMS.map(function (v, k) { return L.box('c' + k, CX(k), 40, String(v), { w: 52, h: 52, cls: 'tpythondeep-cell blue' }); }).join('') +
      L.box('ptr', CX(0), 98, '▲<br>次', { w: 52, cls: 'tpythondeep-ptr amber' }) +
      L.box('itc', 20, 150, '<div class="hd">it = iter(nums)</div><div class="tpythondeep-small">list_iterator：覚えているのは<b>今の位置</b>だけ。</div>' +
        '<div class="field"><i>次の位置</i><b id="' + L.id('pos') + '">0</b></div>', { w: 270, cls: 'card amber tpythondeep-card' }) +
      L.box('out', 20, 272, '<span>next(it)</span><span id="' + L.id('outv') + '">3</span>', { w: 270, h: 40, cls: 'tpythondeep-row green' }) +
      L.box('ftt', 360, 12, '<b>for n in nums:</b> が実際にしていること', { cls: 'label' }) +
      L.box('f0', 360, 40, 'it = iter(nums)', { w: 190, h: 32, cls: 'tpythondeep-row blue tpythondeep-flow' }) +
      L.box('f1', 360, 106, 'n = next(it)', { w: 190, h: 44, cls: 'tpythondeep-row amber tpythondeep-flow' }) +
      L.box('f2', 360, 186, 'ループ本体：print(n)', { w: 190, h: 44, cls: 'tpythondeep-row green tpythondeep-flow' }) +
      L.box('f3', 592, 106, 'StopIteration<br>→ ループを抜ける', { w: 190, h: 44, cls: 'tpythondeep-row red tpythondeep-flow tpythondeep-wrap' }) +
      L.box('ex0', 360, 262, '<span>list(it)</span><span>[]  使い切り</span>', { w: 420, h: 38, cls: 'tpythondeep-row red' }) +
      L.box('ex1', 360, 308, '<span>list(nums)</span><span>[3, 1, 4]  新しいイテレータ</span>', { w: 420, h: 38, cls: 'tpythondeep-row green' }) +
      L.box('ib', 360, 258, '<div class="hd">ほかのイテラブル</div><div class="tpythondeep-chips">' +
        '<span class="chip blue">str → 文字</span><span class="chip purple">dict → キー</span>' +
        '<span class="chip green">file → 行</span><span class="chip amber">range → 数</span></div>', { w: 420, cls: 'card gray tpythondeep-card' }) +
      L.box('moral', 0, 395, '<span>for ループは iter() を 1 回、あとは StopIteration まで next() を呼ぶだけ</span>', { w: 800, cls: 'moral' });

    var draw = function (a, k) {
      var on = 'lbl c0 c1 c2';
      if (k >= 1) on += ' itc ptr';
      if (k >= 2) on += ' out';
      if (k >= 5) on += ' ftt f0 f1 f2 f3 w0 w1 w2 w3';
      if (k === 6) on += ' ex0 ex1';
      if (k >= 7) on += ' ib';
      if (k >= 8) on += ' moral';
      L.paint(a, on);
      var used = k >= 4 ? 3 : k === 3 ? 3 : k === 2 ? 1 : 0;
      NUMS.forEach(function (v, i) { L.tone(a, 'c' + i, i < used ? 'gray' : 'blue'); L.cls(a, 'c' + i, 'dim', i < used); });
      a.move(L.id('ptr'), PTR[Math.min(k, 4)], 98);
      L.tone(a, 'ptr', k >= 4 ? 'red' : 'amber');
      a.text(L.id('pos'), String(used));
      a.text(L.id('outv'), k === 2 ? '→ 3' : k === 3 ? '→ 1、次に → 4' : 'StopIteration');
      L.tone(a, 'out', k >= 4 ? 'red' : 'green');
      L.cls(a, 'f1', 'glow', k === 5);
    };

    S.push({
      level: 'core', id: 'py-iter-protocol', title: 'イテレータと for ループ', pillar: '反復', file: 'loop.py',
      tag: 'どの <b>for</b> ループも <b>iter()</b> を 1 回呼び、その後 <b>StopIteration</b> まで <b>next()</b> を呼びます。これが分かると、2 回ループできるものと 1 回しかできないものがある理由が分かります。',
      code: [
        'nums = [3, 1, 4]',
        'it = iter(nums)        # list -> iterator',
        'next(it)               # 3',
        'next(it)               # 1',
        'next(it)               # 4',
        'next(it)               # StopIteration',
        '',
        '# what `for n in nums: print(n)` does',
        'it = iter(nums)',
        'while True:',
        '    try:',
        '        n = next(it)',
        '    except StopIteration:',
        '        break',
        '    print(n)',
        '',
        'list(it)               # [] used up',
        'list(nums)             # [3, 1, 4] again'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0], 'リストは<b>イテラブル</b>、つまりイテレータを渡せるものです。リスト自身は「今どこにいるか」を知りません。', 3200],
        [[1], '<b>iter(nums)</b> はリストに<b>イテレータ</b>を求めます。次の位置を覚えることだけが仕事の小さなオブジェクトです。', 3400],
        [[2], '<b>next(it)</b> のたびに値を 1 つ返し、位置を進めます。最初の呼び出しは <b>3</b> を返します。', 3200],
        [[3, 4], 'さらに 2 回呼ぶと <b>1</b>、次に <b>4</b>。イテレータは末尾の先を指しています。', 3200],
        [[5], 'もう 1 回 <b>next()</b> を呼ぶと <b>StopIteration</b> が発生します。この例外は「もう要素がない」という普通の合図で、バグではありません。', 3600],
        [[7, 8, 9, 10, 11, 12, 13, 14], '<b>for</b> ループはまさにこれです。<b>iter()</b> を 1 回呼び、<b>next()</b> を何度も呼び、<b>StopIteration</b> で静かに抜けます。', 4000],
        [[16, 17], 'イテレータは 1 回通ると<b>使い切られ</b>、<b>list(it)</b> は空になります。リストのほうは使えます。ループのたびに<b>新しい</b>イテレータを求めるからです。', 4000],
        [[0, 1], '文字列、dict、ファイル、<b>range</b> もイテラブルです。<b>__iter__</b> を持つものなら for ループでも <b>list()</b>、<b>sum()</b>、<b>zip()</b> でも使えます。', 3600],
        [[8, 11, 12], '2 つの役割を覚えましょう：<b>イテラブル</b>はイテレータを作り、<b>イテレータ</b>は 1 回だけ歩きます。', 3600]
      ])
    });
  })();

  /* ======================= 2. Generators: lazy pipelines ======================= */
  (function () {
    var L = kit('gen-');
    var LOG = ['01:00 INFO start', '01:02 ERROR db timeout', '01:03 INFO retry ok', '01:07 ERROR disk 91%', '01:09 INFO job done', '01:12 ERROR cache miss'];
    var IS_ERR = LOG.map(function (l) { return l.indexOf(' ERROR ') >= 0; });
    var N = 2;
    /* lines read before first(2) stops: up to and including the 2nd error */
    var READ = (function () { var hits = 0; for (var i = 0; i < LOG.length; i++) { if (IS_ERR[i]) hits++; if (hits === N) return i + 1; } return LOG.length; })();
    var LIST_MB = 8, GEN_KB = 1;
    if (READ !== 4 || IS_ERR.join() !== 'false,true,false,true,false,true') throw new Error('py-generators: data');
    /* per step: lines read so far, lines printed so far */
    var RD = [0, 1, 2, 4, 4, 4, 4, 4, 4], PR = [0, 0, 1, 2, 2, 2, 2, 2, 2];
    var html = svg(L.wire('w0', 'M 410 96 L 410 136') + L.wire('w1', 'M 410 196 L 410 236') + L.wire('w2', 'M 512 266 C 540 266 540 70 560 70')) +
      L.box('ftl', 20, 12, 'app.log', { cls: 'label' }) +
      LOG.map(function (l, i) { return L.box('l' + i, 20, 40 + i * 44, l, { w: 250, h: 36, cls: 'tpythondeep-row gray' }); }).join('') +
      L.box('s0', 310, 40, '<div class="hd">read_lines()</div><div class="tpythondeep-k" id="' + L.id('v0') + '">–</div>', { w: 200, cls: 'card blue tpythondeep-card' }) +
      L.box('s1', 310, 140, '<div class="hd">errors()</div><div class="tpythondeep-k" id="' + L.id('v1') + '">–</div>', { w: 200, cls: 'card amber tpythondeep-card' }) +
      L.box('s2', 310, 240, '<div class="hd">first(2, …)</div><div class="tpythondeep-k" id="' + L.id('v2') + '">–</div>', { w: 200, cls: 'card purple tpythondeep-card' }) +
      L.box('ptl', 560, 12, '出力', { cls: 'label' }) +
      L.box('p0', 560, 40, '01:02 ERROR db timeout', { w: 220, h: 36, cls: 'tpythondeep-row green' }) +
      L.box('p1', 560, 84, '01:07 ERROR disk 91%', { w: 220, h: 36, cls: 'tpythondeep-row green' }) +
      L.box('cnt', 560, 134, '<span>読んだ行</span><span id="' + L.id('cntv') + '">0 / 6</span>', { w: 220, h: 36, cls: 'tpythondeep-row blue' }) +
      L.box('mem', 560, 180, '<div class="hd">2 倍にした数 1,000,000 個</div>' +
        '<div class="tpythondeep-bars"><b>リスト</b><em>≈ ' + LIST_MB + ' MB</em></div><div class="tpythondeep-track"><i id="' + L.id('mb0') + '"></i></div>' +
        '<div class="tpythondeep-bars" style="margin-top:8px"><b>ジェネレータ</b><em>&lt; ' + GEN_KB + ' KB</em></div><div class="tpythondeep-track green"><i id="' + L.id('mb1') + '"></i></div>', { w: 220, cls: 'card gray tpythondeep-card' }) +
      L.box('nt', 310, 330, '–', { w: 470, cls: 'tpythondeep-note blue' }) +
      L.box('moral', 0, 395, '<span>ジェネレータは必要なときに値を作る：誰も求めないものは読まない</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: 'ジェネレータ関数を呼んでも<b>コードは実行されません</b>。一時停止したジェネレータオブジェクトが返ります。',
      4: '2 件の後 <b>first()</b> は return します。5 行目と 6 行目は<b>一度も読まれません</b>。',
      5: '各ジェネレータは<b>yield で一時停止</b>し、ローカル変数を保持しています。',
      6: 'リストはすべての値を一度に保存し、ジェネレータは現在の状態だけを保存します。',
      7: 'ジェネレータは<b>1 回だけ</b>動きます。<code>itertools.islice(hits, 2)</code> は first() と同じ仕事をします。'
    };
    var draw = function (a, k) {
      var on = 'ftl s0 s1 s2 w0 w1 w2 ptl cnt l0 l1 l2 l3 l4 l5';
      if (PR[k] >= 1) on += ' p0';
      if (PR[k] >= 2) on += ' p1';
      if (k === 6) on += ' mem';
      if (NOTE[k]) on += ' nt';
      if (k >= 8) on += ' moral';
      L.paint(a, on);
      LOG.forEach(function (l, i) {
        var read = i < RD[k];
        L.tone(a, 'l' + i, read && IS_ERR[i] ? 'green' : 'gray');
        L.cls(a, 'l' + i, 'dim', (read && !IS_ERR[i]) || (k >= 4 && i >= READ));
        L.cls(a, 'l' + i, 'glow', read && i === RD[k] - 1 && k >= 1 && k <= 3);
      });
      a.text(L.id('cntv'), RD[k] + ' / ' + LOG.length);
      var paused = 'yield で停止中';
      var v = k === 0 ? ['未開始', '未開始', '未開始'] :
        k === 1 ? ['yield “01:00 INFO…”', 'スキップ：ERROR なし', '待機中'] :
        k === 2 ? ['yield “01:02 ERROR…”', 'そのまま yield', 'yield #1'] :
        k === 3 ? ['yield “01:07 ERROR…”', 'そのまま yield', 'yield #2'] :
        k === 4 ? [paused, paused, 'return（完了）'] : [paused, paused, 'return（完了）'];
      a.text(L.id('v0'), v[0]); a.text(L.id('v1'), v[1]); a.text(L.id('v2'), v[2]);
      a.css(L.id('mb0'), 'width', k === 6 ? '100%' : '0%');
      a.css(L.id('mb1'), 'width', k === 6 ? '1.5%' : '0%');
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 4 ? 'amber' : k === 7 ? 'purple' : 'blue');
    };
    S.push({
      level: 'core', id: 'py-generators', title: 'ジェネレータ：遅延パイプライン', pillar: '反復', file: 'logs.py',
      tag: '<b>yield</b> を含む関数はジェネレータになります。値を 1 つ渡して<b>一時停止</b>し、求められたときだけ続きを実行します。ジェネレータをつなげると、大きなファイルを全部読み込まずに処理できます。',
      code: [
        'def read_lines(path):',
        '    with open(path) as f:',
        '        for line in f:',
        '            yield line.rstrip("\\n")',
        '',
        'def errors(lines):',
        '    for line in lines:',
        '        if " ERROR " in line:',
        '            yield line',
        '',
        'def first(n, items):',
        '    for i, x in enumerate(items):',
        '        yield x',
        '        if i + 1 == n:',
        '            return',
        '',
        'lines = read_lines("app.log")  # lazy',
        'hits = errors(lines)           # lazy',
        'for e in first(2, hits):       # pulls',
        '    print(e)',
        '',
        'big = [x * 2 for x in range(1_000_000)]',
        'lazy = (x * 2 for x in range(1_000_000))'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[16, 17], '<b>read_lines()</b> と <b>errors()</b> を呼んでも、まだどちらのコードも実行されません。どちらも最初の行の前で一時停止した<b>ジェネレータオブジェクト</b>を返します。', 3800],
        [[18, 0, 1, 2, 3, 6, 7], 'for ループが <b>first()</b> に値を求め、first() は <b>errors()</b> に、errors() は <b>read_lines()</b> に求めます。1 行目は INFO なので errors() は捨てて、もう一度求めます。', 4200],
        [[3, 8, 12, 19], '2 行目は <b>ERROR</b> です。それぞれの <b>yield</b> を通って上がっていき、表示されます。メモリにあるのは一度に 1 行だけです。', 3800],
        [[3, 7, 8, 12, 19], '3 行目は捨てられ、4 行目が 2 つ目の ERROR として表示されます。ここまでで読んだのは <b>4 行</b>です。', 3600],
        [[13, 14], '2 件の後 <b>first()</b> が return してループが終わり、5 行目と 6 行目は<b>一度も読まれません</b>。遅延評価が仕事を省きました。', 3800],
        [[3, 8, 12], '呼び出しの合間、各ジェネレータは<b>yield で一時停止</b>し、ローカル変数を保持しています。だから止まったところから続けられるのです。', 3800],
        [[21, 22], '角かっこは 100 万個の数のリストを一度に作ります（ポインタだけで約 <b>8 MB</b>）。丸かっこは状態だけを持つ<b>ジェネレータ式</b>を作ります。', 4200],
        [[16, 17, 18], 'ジェネレータは<b>1 回だけ</b>動きます。hits をもう一度ループしても何も出てきません。<b>itertools</b> モジュール（islice、chain、groupby）にはパイプライン用の部品がそろっています。', 3800],
        [[0, 5, 10], '小さなジェネレータをつなぐ。読みやすく、メモリにやさしく、十分な数がそろった時点で止まります。', 3600]
      ])
    });
  })();

  /* ======================= 3. Type hints and a type checker ======================= */
  (function () {
    var L = kit('th-');
    var RATE = 0.10, PRICE = 1200;
    var WITH_TAX = Math.round(PRICE * (1 + RATE));
    if (WITH_TAX !== 1320 || Math.round(2400 * (1 + RATE)) !== 2640) throw new Error('py-type-hints: data');
    var ROWS = [
      ['tax_included(1200)', '1320'],
      ['tax_included("1200")', 'mypy エラー'],
      ['p = find_price("cup-9", PRICES)', 'None'],
      ['tax_included(p)', 'mypy エラー'],
      ['if p is not None: tax_included(p)', 'OK'],
    ];
    var TL = [['編集', '数秒', 'green'], ['CI での mypy', '数分', 'green'], ['テスト', '数時間', 'amber'], ['本番', 'インシデント', 'red']];
    var html =
      L.box('sig', 20, 14, 'def tax_included(<b>price: int</b>, <b>rate: float = 0.10</b>) <b>-&gt; int</b>', { w: 490, cls: 'tpythondeep-code blue' }) +
      ROWS.map(function (r, i) { return L.box('r' + i, 20, 64 + i * 46, '<span>' + r[0] + '</span><span>' + r[1] + '</span>', { w: 490, h: 38, cls: 'tpythondeep-row gray' }); }).join('') +
      L.box('nt', 525, 34, '–', { w: 260, cls: 'tpythondeep-note blue' }) +
      L.box('ann', 525, 200, '<i>&gt;&gt;&gt; tax_included.__annotations__</i>\n{\'price\': &lt;class \'int\'&gt;,\n \'rate\': &lt;class \'float\'&gt;,\n \'return\': &lt;class \'int\'&gt;}', { w: 260, cls: 'tpythondeep-code purple' }) +
      TL.map(function (t, i) {
        return L.box('t' + i, 20 + i * 192, 304, '<div class="hd">' + t[0] + '</div><div class="tpythondeep-small">発見： ' + t[1] + '</div>', { w: 180, cls: 'card ' + t[2] + ' tpythondeep-card' });
      }).join('') +
      L.box('moral', 0, 395, '<span>ヒントは実行時のコストゼロ。チェッカーがユーザーより先にバグを見つける</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: 'ヒントは何が<b>入り</b>、何が<b>出る</b>かを表します。エディタや mypy、pyright などのチェッカーがそれを読みます。',
      1: '<code>round(1200 × 1.10)</code> = <b>1320</b>。型が合っているので、チェッカーは何も言いません。',
      2: 'mypy：<code>Argument 1 to "tax_included" has incompatible type "str"; expected "int"</code>。チェッカーがなければ、その行を実行したときに初めて <b>TypeError</b> になります。',
      3: '<code>dict.get()</code> はキーがないと <b>None</b> を返すので、正直な戻り値の型は <code>int | None</code> です。',
      4: 'mypy：<code>incompatible type "int | None"; expected "int"</code>。チェッカーが、値がない場合の処理を書かせます。',
      5: '<code>if p is not None</code> の後、チェッカーは p を int に<b>絞り込み</b>ます。バグは消えました。',
      6: 'Python 自身は実行時にヒントを<b>チェックしません</b>。ただのデータとして保存されます。',
      7: '型のバグは見つかるのが遅いほど高くつきます。チェッカーをエディタと CI で動かしましょう。'
    };
    var draw = function (a, k) {
      var on = 'sig nt';
      for (var i = 0; i < ROWS.length; i++) if (k >= i + 1) on += ' r' + i;
      if (k === 6) on += ' ann';
      if (k >= 7) on += ' t0 t1 t2 t3';
      if (k >= 8) on += ' moral';
      if (k >= 8) on = on.replace(' nt', '');
      L.paint(a, on);
      var tones = ['green', 'red', 'amber', 'red', 'green'];
      ROWS.forEach(function (r, i) { L.tone(a, 'r' + i, k >= i + 1 ? tones[i] : 'gray'); L.cls(a, 'r' + i, 'glow', k === i + 1); });
      L.cls(a, 'sig', 'glow', k === 0);
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 2 || k === 4 ? 'red' : k === 5 || k === 1 ? 'green' : k === 6 ? 'purple' : 'blue');
    };
    S.push({
      level: 'core', id: 'py-type-hints', title: '型ヒントと型チェッカー', pillar: '型付け', file: 'prices.py',
      tag: '<b>型ヒント</b>は関数が何を受け取り何を返すかを表します。Python は実行時に無視しますが、<b>型チェッカー</b>はそれを使い、実行前にバグを見つけます。',
      code: [
        'def tax_included(price: int,',
        '                 rate: float = 0.10) -> int:',
        '    return round(price * (1 + rate))',
        '',
        'def find_price(sku: str,',
        '               table: dict[str, int]',
        '               ) -> int | None:',
        '    return table.get(sku)',
        '',
        'PRICES = {"tea-500": 1200, "mug-01": 2400}',
        'tax_included(1200)        # 1320',
        'tax_included("1200")      # mypy error',
        'p = find_price("cup-9", PRICES)',
        'tax_included(p)           # mypy error',
        'if p is not None:',
        '    tax_included(p)       # ok: int',
        '',
        '# Python does not enforce hints:',
        'print(tax_included.__annotations__)'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 1], '<b>型ヒント</b>は引数の後のコロンに続けて書き、<b>-&gt; type</b> が戻り値の型を表します。ここでは int の価格、float の税率、int の戻り値です。', 3800],
        [[2, 9, 10], 'int で呼べばすべてかみ合います：<b>1,200</b> 円に 10% の税で <b>1,320</b> です。', 3200],
        [[11], '<b>文字列</b> "1200" を渡すのはバグです。<b>mypy</b> などのチェッカーは入力中に指摘しますが、素の Python ではその行を実行したときに初めてクラッシュします。', 4000],
        [[4, 5, 6, 7, 12], '<b>find_price</b> は <b>int | None</b> を返します。SKU がないと dict.get() は None を返し、"cup-9" は表にありません。', 3800],
        [[13], 'p をそのまま渡すと指摘されます：<b>None かもしれない</b>からです。これは型チェックが見つける本物のバグで一番多いものです。', 3600],
        [[14, 15], '先に確認します。<b>if p is not None</b> の後、チェッカーは p を int に<b>絞り込み</b>、呼び出しは安全になります。', 3400],
        [[17, 18], '実行時、ヒントは <b>__annotations__</b> にあるただのデータです。Python は間違った型を止めません。チェッカーは別の工程です。', 3800],
        [[11, 13], 'エディタで見つかるバグは数秒の損失、同じバグが本番で見つかればインシデントです。チェッカーを <b>CI</b> に入れて、すべての変更をチェックしましょう。', 3800],
        [[0, 1, 4, 5, 6], '境界にヒントを書き、チェッカーを動かし、None を扱う。高くつくバグを防ぐ安い習慣です。', 3600]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'py-iter-protocol': {
      facts: [['イテラブル', '新しいイテレータを返す __iter__ を持つオブジェクト（list、str、dict、file、range）'],
        ['イテレータ', '__next__（と自分自身を返す __iter__）を持ち、データを 1 回だけ歩くオブジェクト'],
        ['StopIteration', '要素がもうないときに next() が発生させる例外。for ループが代わりに捕まえる'],
        ['next(it, default)', 'イテレータが空のとき、StopIteration の代わりに default を返す']],
      pitfalls: ['同じイテレータ（ファイル、ジェネレータ、map()）を 2 回ループし、2 回目は何も得られない。',
        'ループ中にリストを変更して要素が飛ばされる。コピーをループするか、新しいリストを作る。',
        '空かもしれないものに default なしで next() を呼び、StopIteration が外に漏れる。'],
      uses: ['ファイル全体を読み込まずに 1 行ずつ読む。',
        '__iter__ を追加して、for ループで使える自作クラスを書く。',
        'zip()、map()、filter() が 1 回きりのイテレータを返す理由を理解する。'],
      interview: [{ q: 'イテラブルとイテレータの違いは何ですか？', a: 'イテラブルはイテレータを作れるもの（__iter__ を持つ）で、何度でもループできます。イテレータは __next__ を持ち、位置を覚えていて 1 回しか歩けません。for ループはイテラブルに iter() を呼び、StopIteration まで next() を呼びます。' }]
    },
    'py-generators': {
      facts: [['yield', '値を呼び出し元に渡し、次の next() まで関数を一時停止する'],
        ['ジェネレータ式', '(x * 2 for x in data)：リスト内包表記に似ているが遅延評価'],
        ['yield from', '別のイテラブルやジェネレータの値をすべて渡す'],
        ['itertools', '遅延評価の部品を集めた標準モジュール：islice、chain、groupby、batched（3.12+）']],
      pitfalls: ['呼んだ時点でジェネレータが動くと思い込む。ループするまで何も起きない。',
        '使い切ったジェネレータを再利用し、知らないうちに値が 1 つも得られない。',
        '「確認のため」にジェネレータを list() で包み、全部を読み込んで使い切ってしまう。'],
      uses: ['大きなログや CSV ファイルを、少なく安定したメモリで処理する。',
        'データベースや API の行をページごとにストリーミングする。',
        '小さくテストしやすい手順から、読みやすいデータパイプラインを作る。'],
      interview: [{ q: 'ジェネレータではなくリストを返すのはどんなとき？', a: '呼び出し側がデータを 2 回以上使うとき、len() やインデックスが必要なとき、またはデータが小さいときです。大きいデータや終わりのないデータ、呼び出し側が途中でやめるかもしれないときはジェネレータを使います。' }]
    },
    'py-type-hints': {
      facts: [['アノテーション', '引数と変数には name: type、戻り値には -> type'],
        ['int | None', '| で書く Union（Python 3.10+）。Optional[int] も同じ意味'],
        ['絞り込み（narrowing）', '確認（is not None、isinstance）の後、チェッカーはより狭い型を知っている'],
        ['mypy / pyright', 'プログラムを実行せずにヒントを読む静的型チェッカー']],
      pitfalls: ['ヒントが実行時に強制されると思い込む。Python は操作が失敗するまで間違った型のまま動く。',
        'あちこちで Any を使い、その値のチェックを切ってしまう。',
        '可変のデフォルト値を list と注釈しながら、呼び出し間で 1 つのリストを共有してしまう。'],
      uses: ['None のバグや間違った引数を、レビュー前に CI で見つける。',
        '大きなコードベースでのエディタ補完の向上と、より安全なリファクタリング。',
        'API を文書化し、新しいメンバーがデータの形をすぐ理解できるようにする。'],
      interview: [{ q: '型ヒントで Python は実行時に速く、または安全になりますか？', a: 'それだけではなりません。CPython は実行時にヒントを無視します。mypy や pyright などのツールで実行前に間違いを見つけられるので安全になり、意図の文書にもなります。pydantic などのライブラリはヒントを読んで実行時にデータを検証します。' }]
    }
  });
})();
