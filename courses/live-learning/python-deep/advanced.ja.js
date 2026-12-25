/* Python Deep Dive track: Advanced lessons (level 'adv'): asyncio, profiling, protocols and generics.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state through one draw(a, k) per lesson, so jumping lands on the same
 * picture as playback. Every class and id starts with tpythondeep- (shared pieces in core.css).
 * All timings are fictional example numbers; people and companies are fictional. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpythondeep-';
  var TONES = 'gray blue green red amber purple';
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

  /* ======================= 7. asyncio ======================= */
  (function () {
    var L = kit('as-');
    var SHOPS = ['osaka', 'kobe', 'nara'], DUR = [1.0, 1.5, 0.5], CPU = 2.0;
    var SEQ = DUR.reduce(function (s, d) { return s + d; }, 0), PAR = Math.max.apply(null, DUR);
    var START = [0, DUR[0], DUR[0] + DUR[1]];
    if (SEQ !== 3.0 || PAR !== 1.5 || START.join() !== '0,1,2.5') throw new Error('py-asyncio: data');
    var X0 = 130, PX = 160, LY = [40, 84, 128];
    var X = function (t) { return X0 + t * PX; };
    var html = svg(L.wire('tot', 'M ' + X(SEQ) + ' 30 L ' + X(SEQ) + ' 216') + L.wire('tot2', 'M ' + X(PAR) + ' 30 L ' + X(PAR) + ' 216')) +
      SHOPS.map(function (s, i) { return L.box('n' + i, 20, LY[i] + 6, 'fetch("' + s + '")', { cls: 'label' }); }).join('') +
      SHOPS.map(function (s, i) { return L.box('b' + i, X(0), LY[i], DUR[i].toFixed(1) + ' s', { w: DUR[i] * PX, cls: 'tpythondeep-blk blue' }); }).join('') +
      L.box('ncpu', 20, 178, 'crunch()', { cls: 'label' }) +
      L.box('cpu', X(0), 172, 'CPU 2.0 s', { w: CPU * PX, cls: 'tpythondeep-blk red' }) +
      L.box('ax', X0, 222, [0, 1, 2, 3].map(function (t) { return '<span style="left:' + t * PX + 'px">' + t + ' s</span>'; }).join(''), { w: 3 * PX, h: 20, cls: 'tpythondeep-axis' }) +
      L.box('tl', X(SEQ) + 6, 30, '合計 3.0 s', { cls: 'label' }) +
      L.box('tl2', X(PAR) + 6, 30, '合計 1.5 s', { cls: 'label' }) +
      L.box('loop', 624, 14, '<div class="hd">イベントループ · 1 スレッド</div>' +
        '<div class="tpythondeep-k">実行中</div><div class="tpythondeep-small"><b id="' + L.id('lr') + '">–</b></div>' +
        '<div class="tpythondeep-k" style="margin-top:6px">待機中</div><div class="tpythondeep-small"><b id="' + L.id('lw') + '">–</b></div>', { w: 156, cls: 'card purple tpythondeep-card' }) +
      L.box('nt', 20, 270, '–', { w: 760, cls: 'tpythondeep-note blue' }) +
      L.box('moral', 0, 395, '<span>await はループにほかのタスクを動かす機会を与える：待つには最適、計算には無力</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: '<code>async def</code> 関数を呼ぶと<b>コルーチン</b>が返ります。await するかスケジュールするまで何も実行されません。',
      1: '1 件ずつ：osaka の 1.0 s の間、プログラムはただ待っています。',
      2: '順番の await は足し算になります：1.0 + 1.5 + 0.5 = <b>3.0 s</b>。',
      3: '<code>asyncio.gather</code> は 3 つを同時に始めるので、合計は一番遅い呼び出しの <b>1.5 s</b>、半分の時間です。',
      4: '<code>await</code> のたびにタスクは制御を返し、ループは準備のできたタスクを再開します。スレッドは不要です。',
      5: 'これは<b>並行処理</b>（待ち時間の重ね合わせ）で、CPU の並列計算ではありません。ネットワーク、ディスク、データベースの呼び出しで力を発揮します。',
      6: 'CPU を使い続ける処理は await しないので、ループが 2.0 s 止まり、すべての fetch が遅れて終わります。',
      7: '<b>ProcessPoolExecutor</b> を使った <code>run_in_executor</code> で、重い計算を別プロセスへ移します。fetch はまた時間どおりに終わります。',
      8: 'Python 3.11 以降は <code>asyncio.TaskGroup</code> と <code>asyncio.timeout()</code> で、タスクのグループと期限をより安全に扱えます。'
    };
    var draw = function (a, k) {
      var on = 'n0 n1 n2 ax loop nt';
      if (k >= 1) on += ' b0';
      if (k >= 2) on += ' b1 b2';
      if (k === 2) on += ' tot tl';
      if (k >= 3 && k !== 6) on += ' tot2 tl2';
      if (k >= 6) on += ' ncpu cpu';
      if (k >= 8) on += ' moral';
      L.paint(a, on);
      var seq = k <= 2;
      SHOPS.forEach(function (s, i) {
        var st = seq ? START[i] : 0;
        var w = k === 6 ? CPU : DUR[i];
        a.move(L.id('b' + i), X(st), LY[i]);
        a.css(L.id('b' + i), 'width', (w * PX) + 'px');
        a.text(L.id('b' + i), k === 6 ? '2.0 s で完了' : DUR[i].toFixed(1) + ' s');
        L.tone(a, 'b' + i, k === 6 ? 'amber' : 'blue');
      });
      L.tone(a, 'cpu', k >= 7 ? 'purple' : 'red');
      a.text(L.id('cpu'), k >= 7 ? '別プロセス · 2.0 s' : 'ループを止める · 2.0 s');
      a.text(L.id('ncpu'), k >= 7 ? 'プロセスプール' : 'crunch()');
      a.text(L.id('lr'), k === 6 ? 'crunch' : k >= 3 ? '準備できたタスク' : k >= 1 ? 'fetch 1 件' : '–');
      a.text(L.id('lw'), k === 6 ? 'fetch 3 件' : k >= 3 ? '3 つの sleep' : k >= 1 ? 'ほかになし' : '–');
      L.cls(a, 'loop', 'glow', k === 4 || k === 6);
      a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 6 ? 'red' : k === 3 || k === 7 ? 'green' : k === 2 ? 'amber' : 'blue');
    };
    S.push({
      level: 'adv', id: 'py-asyncio', title: 'asyncio：ブロックせずに待つ', pillar: '非同期', file: 'stock.py',
      tag: '<b>asyncio</b> では 1 つのスレッドが待ち中の多くのタスクをさばきます。<b>await</b> のたびに制御が<b>イベントループ</b>へ戻ります。待ちを重ねると 3.0 s が 1.5 s に。CPU 処理には別プロセスが必要です。',
      code: [
        'import asyncio',
        '',
        'async def fetch(shop: str, secs: float):',
        '    await asyncio.sleep(secs)  # network',
        '    return f"{shop}: ok"',
        '',
        'async def one_by_one():',
        '    for shop, s in [("osaka", 1.0),',
        '                    ("kobe", 1.5),',
        '                    ("nara", 0.5)]:',
        '        print(await fetch(shop, s))',
        '    # total 3.0 s',
        '',
        'async def together():',
        '    rs = await asyncio.gather(',
        '        fetch("osaka", 1.0),',
        '        fetch("kobe", 1.5),',
        '        fetch("nara", 0.5))',
        '    print(rs)        # total 1.5 s',
        '',
        'def crunch(n: int) -> int:   # CPU-bound',
        '    return sum(i * i for i in range(n))',
        '',
        'async def bad():',
        '    crunch(50_000_000)   # blocks the loop',
        '',
        'async def good(pool):',
        '    loop = asyncio.get_running_loop()',
        '    return await loop.run_in_executor(',
        '        pool, crunch, 50_000_000)',
        '',
        'asyncio.run(together())'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[2, 3, 4], '<b>async def</b> はコルーチン関数を作ります。<b>await asyncio.sleep()</b> はネットワーク呼び出しの代わりです。時間は過ぎますが、CPU にはやることがありません。', 3800],
        [[6, 7, 10], '店舗を<b>1 件ずつ</b> await すると、1 件目が終わるまで 2 件目のリクエストは始まりもしません。', 3400],
        [[7, 8, 9, 10, 11], 'そのため時間は足し算で <b>3.0 s</b>。ほとんどがネットワーク待ちです。', 3400],
        [[13, 14, 15, 16, 17, 18], '<b>asyncio.gather()</b> は待つ前に 3 つすべてを開始します。待ちが重なり、合計は一番遅い呼び出しの <b>1.5 s</b> です。', 3800],
        [[3, 14], '仕組みは？ <b>await</b> のたびにそのタスクは一時停止し、制御を<b>イベントループ</b>に渡します。ループは準備のできたタスクを再開します。すべて 1 つのスレッドです。', 4000],
        [[3], 'これは<b>並行処理</b>、つまり待ちの重ね合わせです。Python の計算が速くなるわけではないので、HTTP、データベース、ファイルなど I/O 待ちの処理に向いています。', 3800],
        [[20, 21, 23, 24], '危険：<b>CPU バウンド</b>な関数は決して await しません。crunch() が 2.0 s 動く間ループは凍りつき、速い fetch でさえ遅れて終わります。', 4000],
        [[26, 27, 28, 29], 'CPU 処理はループの外へ：ProcessPoolExecutor を使う <b>run_in_executor</b> で別プロセスで実行すれば、fetch は時間どおりに終わります。', 4000],
        [[31], '<b>asyncio.run()</b> がループを開始します。待つなら await、重ねるなら gather、計算ならプロセスプール。', 3600]
      ])
    });
  })();

  /* ======================= 8. Profile before you optimise ======================= */
  (function () {
    var L = kit('pf-');
    var ROWS = [['report', 1, 12.40], ['dedupe_slow', 1, 11.60], ['load_csv', 1, 0.52], ['format_rows', 1, 0.26]];
    var OTHER = 0.02, FAST = 0.01, N = 20000;
    var TOTAL = ROWS[0][2];
    var AFTER = Math.round((TOTAL - ROWS[1][2] + FAST) * 100) / 100;
    var CMP_LIST = N * (N - 1) / 2;
    var SAVE_FMT = Math.round(ROWS[3][2] * 0.9 * 1000) / 1000;
    if (Math.abs(ROWS[1][2] + ROWS[2][2] + ROWS[3][2] + OTHER - TOTAL) > 1e-9 || AFTER !== 0.81 || CMP_LIST !== 199990000 ||
      Math.round(100 * ROWS[1][2] / TOTAL) !== 94 || Math.round(TOTAL / AFTER) !== 15 || SAVE_FMT !== 0.234 || Math.round(100 * ROWS[2][2] / TOTAL) !== 4) throw new Error('py-profiling: data');
    var html =
      L.box('hd', 20, 14, '<span>関数</span><span>cumtime</span>', { w: 470, h: 26, cls: 'tpythondeep-row gray tpythondeep-k' }) +
      ROWS.map(function (r, i) {
        return L.box('r' + i, 20, 46 + i * 42, '<div class="tpythondeep-bars" style="flex:1"><b id="' + L.id('r' + i + 'n') + '">' + r[0] + '()</b><span class="tpythondeep-track"><i id="' + L.id('r' + i + 'b') + '"></i></span><em id="' + L.id('r' + i + 'v') + '">' + r[2].toFixed(2) + ' s</em></div>', { w: 470, h: 34, cls: 'tpythondeep-row ' + (i === 0 ? 'blue' : 'gray') });
      }).join('') +
      L.box('g', 510, 14, '<div class="hd">チームの推測</div><div class="tpythondeep-small">「CSV の読み込みが遅いに違いない」。load_csv() は <b>4%</b> だけ。</div>', { w: 270, cls: 'card amber tpythondeep-card' }) +
      L.box('ls', 20, 230, '<div class="hd">x in list · 走査</div><div class="tpythondeep-small">要素を 1 つずつ確認。重複のない id 20,000 件なら：</div><div class="field"><i>比較</i><b>199,990,000</b></div>', { w: 370, cls: 'card red tpythondeep-card' }) +
      L.box('st', 410, 230, '<div class="hd">x in set · ハッシュ検索</div><div class="tpythondeep-small">平均して 1 つのバケットへ直行：</div><div class="field"><i>検索</i><b>20,000</b></div>', { w: 370, cls: 'card green tpythondeep-card' }) +
      L.box('nt', 510, 120, '–', { w: 270, cls: 'tpythondeep-note blue' }) +
      L.box('moral', 0, 395, '<span>計測し、一番大きな行を直し、また計測する</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: 'report() は <b>12.40 s</b> かかります。何かを変える前に、時間がどこで使われているか調べます。',
      1: '<code>cProfile</code> はすべての呼び出しを記録し、<code>pstats</code> が累積時間で並べ替えます。',
      2: '<b>dedupe_slow()</b> が 12.40 s のうち 11.60 s、<b>94%</b> です。まず攻めるべきはこの行だけです。',
      3: 'リストに対する <code>x not in seen</code> は、x をそれまでの全要素と比べます。仕事量は n² で増えます。',
      4: 'set は x をハッシュして 1 か所だけ確認するので、set がどれだけ大きくても 1 回の検索コストはほぼ同じです。',
      5: '再計測：12.40 → <b>0.81 s</b>。出力は同じで約 15× 速くなりました。',
      6: 'format_rows() を 10× 速くしても、節約は <b>0.234 s</b> だけ。プロファイルが示す場所を最適化します。',
      7: '細かい選択は <code>python -m timeit</code> で確かめ、10 行ではなく現実的なデータ量でテストします。'
    };
    var draw = function (a, k) {
      var on = 'hd r0 nt';
      if (k >= 1) on += ' r1 r2 r3';
      if (k === 0 || k === 1) on += ' g';
      if (k === 3 || k === 4) on += ' ls';
      if (k === 4) on += ' st';
      if (k >= 8) on += ' moral';
      if (k >= 8) on = on.replace(' nt', '');
      L.paint(a, on);
      var fixed = k >= 5;
      ROWS.forEach(function (r, i) {
        var v = i === 0 && fixed ? AFTER : i === 1 && fixed ? FAST : r[2];
        var max = fixed ? AFTER : TOTAL;
        a.css(L.id('r' + i + 'b'), 'width', (k >= 1 || i === 0 ? Math.max(1, 100 * v / max) : 0) + '%');
        a.text(L.id('r' + i + 'v'), v.toFixed(2) + ' s');
      });
      a.text(L.id('r1n'), fixed ? 'dedupe_fast()' : 'dedupe_slow()');
      L.tone(a, 'r1', k === 2 || k === 3 ? 'red' : fixed ? 'green' : 'gray');
      L.tone(a, 'r3', k === 6 ? 'amber' : 'gray');
      L.tone(a, 'r2', k === 0 || k === 1 ? 'amber' : 'gray');
      L.cls(a, 'r1', 'glow', k === 2 || k === 5);
      L.cls(a, 'r3', 'glow', k === 6);
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 2 || k === 3 ? 'red' : k === 4 || k === 5 ? 'green' : k === 6 ? 'amber' : 'blue');
    };
    S.push({
      level: 'adv', id: 'py-profiling', title: '最適化の前にプロファイル', pillar: 'パフォーマンス', file: 'dedupe.py',
      tag: 'コードのどこが遅いかの推測はたいてい外れます。<b>cProfile</b> は時間が本当に使われている場所を示します。ここでは 1 つの<b>リスト</b>検索がレポートを二乗の計算量にし、<b>set</b> が解決しました。',
      code: [
        'import cProfile, pstats',
        '',
        'def dedupe_slow(ids):',
        '    seen = []            # list: scans',
        '    out = []',
        '    for x in ids:',
        '        if x not in seen:',
        '            seen.append(x)',
        '            out.append(x)',
        '    return out',
        '',
        'def dedupe_fast(ids):',
        '    seen = set()         # hash lookup',
        '    out = []',
        '    for x in ids:',
        '        if x not in seen:',
        '            seen.add(x)',
        '            out.append(x)',
        '    return out',
        '',
        '# same result, keeps order:',
        '# list(dict.fromkeys(ids))',
        '',
        'cProfile.run("report()", "prof.out")',
        'st = pstats.Stats("prof.out")',
        'st.sort_stats("cumulative").print_stats(5)'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[23], '夜間レポートに <b>12.40 s</b> かかります（例の時間です）。チームは CSV の読み込みが原因だと確信しています。推測せず、計測しましょう。', 3600],
        [[23, 24, 25], '<b>cProfile</b> の下で実行し、<b>累積</b>時間で並べます。各関数が呼び出す先を含めた時間です。', 3600],
        [[2, 25], '答えは明らかです：<b>dedupe_slow()</b> が 11.60 s、実行の <b>94%</b>。CSV の読み込みは 4% だけでした。', 3600],
        [[3, 6], 'なぜ？ リストに対する <b>x not in seen</b> は、x を保存済みの各要素と比べます。重複のない 20,000 件の id なら <b>199,990,000</b> 回の比較：n × (n − 1) / 2 です。', 4200],
        [[12, 15], '<b>set</b> はハッシュで要素をほぼ一定時間で見つけます。id 20,000 件なら、速い検索が約 20,000 回です。', 3600],
        [[11, 12, 13, 14, 15, 16, 17, 18, 23], 'dedupe_fast() に差し替えて<b>もう一度計測</b>：レポートは 12.40 s から <b>0.81 s</b> へ。出力は同じで約 15× 速くなりました。', 3800],
        [[25], '比較：format_rows() を 10 倍速くしても節約は <b>0.234 s</b> だけ。全体は、速くした部分の分しか縮みません。', 3800],
        [[20, 21], '細かい選択には <b>timeit</b>。順序を保つ重複除去なら <b>dict.fromkeys</b> が便利な 1 行です。必ず現実的なサイズでテストします。', 3600],
        [[0, 25], 'プロファイルし、一番上の行を直し、再計測する。これがパフォーマンス改善の流れのすべてです。', 3400]
      ])
    });
  })();

  /* ======================= 9. Protocols and generics ======================= */
  (function () {
    var L = kit('pg-');
    var CLS = [['EmailNotifier', 'send(to, text) → bool', true], ['SmsNotifier', 'send(to, text) → bool', true], ['AuditLog', 'write(text) → None', false]];
    if (CLS.filter(function (c) { return c[2]; }).length !== 2) throw new Error('py-protocols-generics: data');
    var CY = [14, 92, 170];
    var html = svg(CY.map(function (y, i) { return L.wire('w' + i, 'M 232 ' + (y + 34) + ' L 330 ' + (60 + i * 14)); }).join('') +
      L.wire('g0', 'M 196 300 L 266 300') + L.wire('g1', 'M 494 300 L 560 300') + L.wire('g2', 'M 196 346 L 266 346') + L.wire('g3', 'M 494 346 L 560 346')) +
      CLS.map(function (c, i) {
        return L.box('c' + i, 20, CY[i], '<div class="hd">' + c[0] + '</div><div class="tpythondeep-k">' + c[1] + '</div>', { w: 210, cls: 'card gray tpythondeep-card' });
      }).join('') +
      CLS.map(function (c, i) { return L.box('k' + i, 250, CY[i] + 10, c[2] ? '✓ 適合' : '✗ send なし', { w: 70, cls: 'tpythondeep-ptr ' + (c[2] ? 'green' : 'red') }); }).join('') +
      L.box('pr', 334, 30, '<div class="hd">Notifier (Protocol)</div><div class="field"><i>必要</i><b>send(to, text) → bool</b></div>', { w: 250, cls: 'card purple tpythondeep-card' }) +
      L.box('fn', 604, 30, '<div class="hd">alert(n: Notifier)</div><div class="tpythondeep-small">正しい send() を持つオブジェクトなら何でも受け取る</div>', { w: 176, cls: 'card blue tpythondeep-card' }) +
      L.box('nt', 334, 140, '–', { w: 446, cls: 'tpythondeep-note blue' }) +
      L.box('i0', 20, 284, '[3, 1, 4]', { w: 176, h: 34, cls: 'tpythondeep-row blue tpythondeep-flow' }) +
      L.box('f', 270, 284, '<div class="hd">first[T](items: list[T]) → T</div>', { w: 222, cls: 'card purple tpythondeep-card tpythondeep-flow' }) +
      L.box('o0', 564, 284, 'int', { w: 120, h: 34, cls: 'tpythondeep-row blue tpythondeep-flow' }) +
      L.box('i1', 20, 330, '["a", "b"]', { w: 176, h: 34, cls: 'tpythondeep-row green tpythondeep-flow' }) +
      L.box('o1', 564, 330, 'str', { w: 120, h: 34, cls: 'tpythondeep-row green tpythondeep-flow' }) +
      L.box('moral', 0, 395, '<span>Protocol は必要な形を型にし、ジェネリクスは型を通り抜けさせる</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: '<b>Protocol</b> は形を表します：「bool を返す send(to, text) を持つ」。チェックするのはツールで、実行時ではありません。',
      1: 'EmailNotifier は Notifier に一言も触れていませんが<b>適合</b>します。チェッカーがメソッドを比べるからです。静的なダックタイピングです。',
      2: 'SmsNotifier も適合します。alert() や基底クラスに触れずに新しい通知手段を追加できます。',
      3: 'alert() は形だけに依存するので、テストでは小さな偽の notifier を渡せます。',
      4: 'mypy：<code>Argument 1 to "alert" has incompatible type "AuditLog"; expected "Notifier"</code>。send がないという注記も付きます。',
      5: 'ABC は明示的な継承が必要です。Protocol なら、変更できないライブラリのクラスにも適合させられます。',
      6: '<b>ジェネリック</b>関数は型パラメータ T を持ちます。list[int] を渡せば、チェッカーは結果が int だと分かります。',
      7: '同じ関数で list[str] を渡せば str が返ります。代わりに <b>Any</b> を返すと、知らないうちにチェックが切れてしまいます。'
    };
    var draw = function (a, k) {
      var on = 'pr nt';
      if (k >= 1) on += ' c0 w0 k0';
      if (k >= 2) on += ' c1 w1 k1';
      if (k >= 3) on += ' fn';
      if (k >= 4) on += ' c2 w2 k2';
      if (k >= 6) on += ' f i0 o0 g0 g1';
      if (k >= 7) on += ' i1 o1 g2 g3';
      if (k >= 8) on += ' moral';
      if (k >= 8) on = on.replace(' nt', '');
      L.paint(a, on);
      L.tone(a, 'c0', k >= 1 ? 'green' : 'gray'); L.tone(a, 'c1', k >= 2 ? 'green' : 'gray'); L.tone(a, 'c2', k >= 4 ? 'red' : 'gray');
      L.cls(a, 'c2', 'glow', k === 4); L.cls(a, 'pr', 'glow', k === 0); L.cls(a, 'fn', 'glow', k === 3);
      L.cls(a, 'f', 'glow', k === 6 || k === 7);
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 4 ? 'red' : k === 1 || k === 2 ? 'green' : k >= 6 ? 'purple' : 'blue');
    };
    S.push({
      level: 'adv', id: 'py-protocols-generics', title: 'Protocol とジェネリクス', pillar: '型付け', file: 'notify.py',
      tag: '<b>Protocol</b> はオブジェクトを基底クラスではなく持っているメソッドで型付けします。<b>ジェネリクス</b>を使えば、1 つの関数が通り抜ける値の正確な型を保てます。',
      code: [
        'from typing import Protocol',
        '',
        'class Notifier(Protocol):',
        '    def send(self, to: str,',
        '             text: str) -> bool: ...',
        '',
        'class EmailNotifier:      # no base class',
        '    def send(self, to: str,',
        '             text: str) -> bool:',
        '        return True',
        '',
        'class SmsNotifier:',
        '    def send(self, to: str,',
        '             text: str) -> bool:',
        '        return True',
        '',
        'class AuditLog:',
        '    def write(self, text: str) -> None: ...',
        '',
        'def alert(n: Notifier, to: str) -> bool:',
        '    return n.send(to, "stock low")',
        '',
        'alert(EmailNotifier(), "ops@example.com")',
        'alert(AuditLog(), "ops")   # mypy error',
        '',
        'def first[T](items: list[T]) -> T:  # 3.12+',
        '    return items[0]',
        '',
        'n = first([3, 1, 4])        # int',
        's = first(["a", "b"])       # str',
        '# before 3.12: T = TypeVar("T")'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 2, 3, 4], '<b>Protocol</b> は型が持つべきメソッドを並べます。Notifier の意味は「bool を返す send(to, text) を持つものなら何でも」です。', 3600],
        [[6, 7, 8, 9], '<b>EmailNotifier</b> は Notifier を継承していませんが、send() が一致するのでチェッカーは受け入れます。これが<b>構造的</b>型付けです。', 3800],
        [[11, 12, 13, 14], '<b>SmsNotifier</b> も一致します。共通の基底クラスなしで新しい通知手段を差し込めます。', 3400],
        [[19, 20, 22], '<b>alert()</b> は自分が使う形だけを求めます。単体テスト用の小さな偽物も含め、一致するオブジェクトなら何でも動きます。', 3600],
        [[16, 17, 23], '<b>AuditLog</b> にあるのは write() で、send() はありません。実行時に失敗する前に、チェッカーが呼び出しを拒否します。', 3600],
        [[2], '<b>抽象基底クラス</b>は明示的な継承が必要です（名前的型付け）。Protocol はサードパーティのクラスなど、自分のものではないコードに向いています。', 3800],
        [[25, 26, 28], '次は<b>ジェネリクス</b>。first[T] は「入ってきた要素の型と同じ型が出てくる」という意味です。[3, 1, 4] なら T は int です。', 3800],
        [[29], '文字列なら T は str。関数は 1 つで、チェッカーは何が返ってきたかを正確に把握したままです。', 3400],
        [[25, 30], '[T] の書き方は Python 3.12 からです。古いコードは <b>T = TypeVar("T")</b> と宣言します。考え方もチェックも同じです。', 3600]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'py-asyncio': {
      facts: [['コルーチン', 'async def の呼び出しが返すオブジェクト。await されるかタスクに包まれると実行される'],
        ['イベントループ', '1 つのスレッドでタスクを実行し、待っているものの準備ができたら各タスクを再開する'],
        ['gather / TaskGroup', '複数の awaitable を並行に実行。TaskGroup（3.11+）は 1 つが失敗すると残りをキャンセルする'],
        ['run_in_executor / to_thread', 'ブロックするコードをスレッドやプロセスのプールで実行し、ループを止めない']],
      pitfalls: ['async コードの中でブロックするライブラリ（time.sleep、requests、重い CPU 処理）を呼び、すべてのタスクを止めてしまう。',
        'await を忘れ、コルーチンが作られるだけで実行されない（Python は "was never awaited" と警告する）。',
        '何千ものリクエストを一度に始めてサーバーに負荷をかける。Semaphore で制限する。'],
      uses: ['多くのネットワーク呼び出しを待つ Web サーバーや API クライアント（FastAPI、aiohttp、httpx）。',
        '複数のパートナー API を同時に呼ぶクローラーや連携処理。',
        '多くの接続を開いたままにするチャットボットや WebSocket サービス。'],
      interview: [{ q: 'asyncio が役に立たないのはどんなとき？', a: 'CPU バウンドの処理です。計算するコルーチンは await しないので、ループは切り替えられず、何も並列には動きません。CPU 処理には multiprocessing やプロセスプールを、多数の同時待ちには asyncio を使います。' }]
    },
    'py-profiling': {
      facts: [['cProfile', '組み込みの決定論的プロファイラ。関数ごとの呼び出し回数と時間を数える'],
        ['tottime vs cumtime', 'tottime = 関数自身の時間、cumtime = 呼び出し先の関数を含む時間'],
        ['timeit', '小さなコードを何度も実行して公平にマイクロベンチマークする'],
        ['サンプリングプロファイラ', 'py-spy などのツールは動作中のプロセスを低いオーバーヘッドでサンプリングし、本番環境でも使える']],
      pitfalls: ['プロファイルが示す場所ではなく、怪しいと思う場所を最適化してしまう。',
        '小さな入力でベンチマークし、本物のデータが来るまで二乗の計算量のコードが問題なく見えてしまう。',
        '最適化の途中で動作を変えてしまう。テストを通したまま、出力を比べる。'],
      uses: ['データ増加でバッチ処理やレポートが遅くなった理由を探す。',
        'データ構造を選ぶ：所属判定には set や dict、キューには deque。',
        'プルリクエストに変更前後の数値を載せて、改善効果を示す。'],
      interview: [{ q: '入力が 10× になったら関数が 100× 遅くなりました。何を疑いますか？', a: '二乗の振る舞い、つまり n² で増える仕事です。ループの中でのリストの所属判定や、文字列の繰り返し連結などです。プロファイルで確かめ、set や dict を使うか、join で結果を一度に組み立てます。' }]
    },
    'py-protocols-generics': {
      facts: [['Protocol', 'typing.Protocol：継承ではなく、メソッドと属性で一致を判断する構造的な型'],
        ['@runtime_checkable', 'Protocol で isinstance() を使えるようにする。確認するのはメソッドがあるかどうかだけ'],
        ['TypeVar / [T]', '型パラメータ。def f[T](x: T) -> T が Python 3.12+ の書き方'],
        ['Any', 'その値の型チェックを切る。object や TypeVar を優先する']],
      pitfalls: ['エラーを黙らせるために Any を使い、バグがチェックされずに流れていく。',
        '@runtime_checkable なしで Protocol が実行時に強制されると思い込む（付けてもメソッド名しか確認されない）。',
        '古い Python もサポートするプロジェクトで 3.12 の [T] 構文を書いてしまう。'],
      uses: ['テストで偽物に置き換えられる差し込み口（通知、ストレージ、決済サービス）。',
        '要素の型を保つ型付きヘルパー：キャッシュ、リポジトリ、結果のラッパー。',
        'クラスを変更せずにサードパーティのオブジェクトを型付けする。'],
      interview: [{ q: 'プラグインのインターフェースには Protocol と ABC のどちらを選びますか？', a: '実装する側に自分のコードの import や継承を求めたくないとき、または既存クラスをそのまま適合させたいときは Protocol。共通の実装、実行時の登録、メソッドが欠けていればインスタンス化の時点でエラーにしたいときは ABC です。' }]
    }
  });
})();
