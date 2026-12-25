/* Operating Systems track: Advanced lessons (level 'adv'): race conditions, deadlock, files and fsync.
 * Stage is 800 x 450 px. Steps name their code lines by text (step.code -> step.line, see fin()).
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with tos- (CSS: core.css + advanced.css). People and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var WTONES = 'tos-hot tos-okw tos-badw';
  var lesson = function (p) {
    var all = [], wires = [];
    var full = function (s) { return String(s).split(' ').filter(Boolean).map(function (k) { return p + k; }); };
    return {
      id: function (k) { return p + k; },
      i: function (k, x, y, html, o) {
        o = o || {}; all.push(p + k);
        return I(p + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      w: function (k, d, o) { o = o || {}; wires.push(p + k); return wire(p + k, d, { cls: o.cls, marker: o.marker }); },
      paint: function (a, s) {
        var on = full(s);
        var off = all.filter(function (id) { return on.indexOf(id) < 0; });
        if (off.length) a.hide(off.join(' '));
        wires.forEach(function (id) { if (on.indexOf(id) >= 0) a.add(id, 'drawn'); else a.rm(id, 'drawn'); });
        var show = on.filter(function (id) { return wires.indexOf(id) < 0; });
        if (show.length) a.show(show.join(' '));
      },
      tone: function (a, s, t) { var ids = full(s).join(' '); a.rm(ids, TONES); if (t) a.add(ids, t); },
      glow: function (a, s, on) { var ids = full(s).join(' '); if (on) a.add(ids, 'tos-on'); else a.rm(ids, 'tos-on'); },
      wc: function (a, s, c) { var ids = full(s).join(' '); a.rm(ids, WTONES); if (c) a.add(ids, c); },
      put: function (a, k, html) { a.text(p + k, html); }
    };
  };
  var fin = function (s) {
    var lines = s.code.split('\n');
    s.steps.forEach(function (st) {
      if (!st.code) return;
      st.line = [].concat(st.code).map(function (t) {
        for (var k = 0; k < lines.length; k++) if (lines[k].indexOf(t) >= 0) return k;
        throw new Error(s.id + ': no code line ' + t);
      });
      delete st.code;
    });
    return s;
  };
  var moral = function (L, text) { return L.i('moral', 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var S = [];

  /* ======================= 7. Race conditions and mutexes ======================= */
  var R_START = 41, R_DEPOSITS = 2;
  /* the bad interleaving: T1 load, T2 load, T2 add, T2 store, T1 add, T1 store */
  var lost = (function () { var b = R_START, t1 = b, t2 = b; t2 = t2 + 1; b = t2; t1 = t1 + 1; b = t1; return b; })();
  var safe = R_START + R_DEPOSITS;
  if (lost !== 42 || safe !== 43) throw new Error('os-race: data drifted');
  (function () {
    var L = lesson('tos-x-');
    var BASE = 'mem t1 t2 tl res';
    var chip = function (c) { return '<span class="chip ' + (c[1] || 'gray') + '">' + c[0] + '</span>'; };
    /* o: bal, a/b = [tmp, step] of T1/T2, lock 0/1/2, wait (T2 blocked), tl = list of [text, tone], res = [text, tone] */
    var set = function (a, o) {
      L.put(a, 'balv', String(o.bal));
      L.tone(a, 'mem', o.res && o.res[1] === 'red' ? 'red' : o.res && o.res[1] === 'green' ? 'green' : 'blue');
      [['t1', o.a], ['t2', o.b]].forEach(function (t, k) {
        var v = t[1] || ['–', '準備完了'];
        L.put(a, t[0] + 'tmp', String(v[0]));
        L.put(a, t[0] + 'st', v[1]);
        L.glow(a, t[0], o.run === k + 1);
      });
      L.put(a, 'lockv', o.lock ? '保持: T' + o.lock : '空き');
      L.tone(a, 'lock', o.lock ? 'amber' : 'gray');
      L.put(a, 'tlv', (o.tl || []).map(chip).join(' '));
      L.put(a, 'resv', o.res ? o.res[0] : '');
      L.tone(a, 'res', o.res ? o.res[1] : 'gray');
    };
    var EXPECT = ['1ずつ2回入金するので、43になるはずです。', 'gray'];
    var BAD = ['43のはずが42に。入金が1回分消えました。', 'red'];
    var tlBad = [['T1 読込 41', 'blue'], ['T2 読込 41', 'purple'], ['T2 加算 → 42', 'purple'], ['T2 書込 42', 'purple'], ['T1 加算 → 42', 'blue'], ['T1 書込 42', 'red']];
    S.push(fin({
      level: 'adv', id: 'os-race', title: '競合状態とミューテックス', pillar: '並行処理', file: 'race.py',
      tag: '2つのスレッドが共有データを更新し、結果が<b>どちらがいつ動くか</b>で変わるなら、それは<b>競合状態</b>です。<b>ミューテックス</b>を使うと、更新を分割できない1つの操作にできます。',
      code: [
        'import threading',
        'balance = 41',
        'lock = threading.Lock()',
        'def deposit_unsafe():',
        '    global balance',
        '    tmp = balance        # 1. load',
        '    tmp = tmp + 1        # 2. add',
        '    balance = tmp        # 3. store',
        'def deposit_safe():',
        '    global balance',
        '    with lock:           # one at a time',
        '        tmp = balance',
        '        balance = tmp + 1',
        'ts = [threading.Thread(target=deposit_safe)',
        '      for _ in range(2)]',
        'for t in ts: t.start()',
        'for t in ts: t.join()',
        'print(balance)           # always 43'
      ].join('\n'),
      html:
        L.i('mem', 300, 24, '<div class="hd">共有メモリ</div><div class="field"><i>balance</i><b class="tos-big" id="tos-x-balv">41</b></div>', { w: 200, cls: 'card blue' }) +
        L.i('t1', 40, 120, '<div class="hd">スレッド T1</div><div class="field"><i>tmp</i><b id="tos-x-t1tmp">–</b></div><div class="field"><i>状態</i><b id="tos-x-t1st">ready</b></div>', { w: 220, cls: 'card blue' }) +
        L.i('t2', 540, 120, '<div class="hd">スレッド T2</div><div class="field"><i>tmp</i><b id="tos-x-t2tmp">–</b></div><div class="field"><i>状態</i><b id="tos-x-t2st">ready</b></div>', { w: 220, cls: 'card purple' }) +
        L.i('lock', 300, 150, '<div class="hd">ミューテックス</div><b id="tos-x-lockv">空き</b>', { w: 200, cls: 'card gray' }) +
        L.i('tl', 30, 262, '<div class="tos-lbl">CPU が実行した順序</div><div class="row" id="tos-x-tlv"></div>', { w: 740 }) +
        L.i('res', 30, 340, '<span id="tos-x-resv"></span>', { w: 740, cls: 'tos-note gray' }) +
        moral(L, '共有されて変わるデータはロックし、ロック区間は短く。'),
      steps: [
        { code: 'balance = 41', say: '共有の<b>balance</b>は41で、2つのスレッドがそれぞれ1を入金します。タイミングがどうであれ、答えは<b>43</b>になるべきです。',
          run: function (a) { L.paint(a, BASE); set(a, { bal: 41, res: EXPECT }); }, wait: 3400 },
        { code: ['# 1. load', '# 2. add', '# 3. store'], say: '<b>balance += 1</b>は1ステップに見えますが、CPU は3つの操作をします。値をレジスタに<b>読み込み</b>、1を<b>加算</b>し、<b>書き戻す</b>のです。',
          run: function (a) { L.paint(a, BASE); set(a, { bal: 41, res: EXPECT, tl: [['読み込み'], ['加算'], ['書き込み']] }); }, wait: 3800 },
        { code: '# 1. load', say: 'T1 が tmp に<b>41</b>を読み込みます。ここでスケジューラがスレッドを切り替えます。切り替えはどの2命令の間でも起こり得ます。',
          run: function (a) { L.paint(a, BASE); set(a, { bal: 41, a: [41, '読込済'], run: 1, res: EXPECT, tl: tlBad.slice(0, 1) }); a.send(L.id('mem'), L.id('t1'), '41'); }, wait: 3600 },
        { code: '# 1. load', say: 'T2 も<b>41</b>を読み込みます。両方のスレッドが同じ古い値を持っています。まだ何も壊れていません。',
          run: function (a) { L.paint(a, BASE); set(a, { bal: 41, a: [41, '中断'], b: [41, '読込済'], run: 2, res: EXPECT, tl: tlBad.slice(0, 2) }); a.send(L.id('mem'), L.id('t2'), '41'); }, wait: 3400 },
        { code: ['# 2. add', '# 3. store'], say: 'T2 が加算して<b>42</b>を書き込みます。ここまでは正しく、入金1回分が完了しました。',
          run: function (a) { L.paint(a, BASE); set(a, { bal: 42, a: [41, '中断'], b: [42, '書込済'], run: 2, res: EXPECT, tl: tlBad.slice(0, 4) }); a.send(L.id('t2'), L.id('mem'), '42'); }, wait: 3400 },
        { code: ['# 2. add', '# 3. store'], say: 'T1 が古い41のまま再開し、1を足して<b>42</b>を上書きします。T2 の入金は消えました。<b>更新の消失</b>です。',
          run: function (a) { L.paint(a, BASE); set(a, { bal: 42, a: [42, '書込済'], b: [42, '完了'], run: 1, res: BAD, tl: tlBad }); a.send(L.id('t1'), L.id('mem'), '42'); a.flash(L.id('mem'), 'shake'); }, wait: 3800 },
        { code: 'def deposit_unsafe', say: 'これが<b>競合状態</b>です。ほとんどの実行では43になり、読み込みと書き込みの間で切り替えが起きたときだけ失敗します。テストは通り、本番でお金が消えます。',
          run: function (a) { L.paint(a, BASE); set(a, { bal: 42, a: [42, '完了'], b: [42, '完了'], res: BAD, tl: tlBad }); }, wait: 4000 },
        { code: 'with lock:', say: '<b>ミューテックス</b>で直します。41からやり直し、T1 がロックを取って読み込みます。T2 はロックを要求しますが、保持されているので<b>ブロック</b>されます。',
          run: function (a) { L.paint(a, BASE + ' lock'); set(a, { bal: 41, a: [41, '読込済'], b: ['–', 'ブロック'], lock: 1, run: 1, res: EXPECT, tl: [['T1 ロック', 'amber'], ['T1 読込 41', 'blue'], ['T2 ロック? 待ち', 'gray']] }); a.send(L.id('t1'), L.id('lock'), 'lock'); }, wait: 4000 },
        { code: ['balance = tmp + 1', 'print(balance)'], say: 'T1 が42を書き込んでロックを解放します。そのあとで初めて T2 が入り、<b>42</b>を読み込んで<b>43</b>を書き込みます。3つの操作が1つとして動きました。',
          run: function (a) {
            L.paint(a, BASE + ' lock');
            set(a, { bal: 43, a: [42, '完了'], b: [43, '完了'], res: ['常に43。ロックが2つの更新を順番に並べました。', 'green'],
              tl: [['T1 ロック', 'amber'], ['T1 読込 41', 'blue'], ['T1 書込 42', 'blue'], ['T1 解放', 'amber'], ['T2 ロック', 'amber'], ['T2 読込 42', 'purple'], ['T2 書込 43', 'green']] });
          }, wait: 4200 },
        { code: 'print(balance)', say: 'まとめ: <b>共有されて変わるならロックする</b>。ロック区間は短くするか、共有そのものを避けます。キュー、アトミック操作、データごとに持ち主を1つにする方法があります。',
          run: function (a) {
            L.paint(a, BASE + ' lock moral');
            set(a, { bal: 43, a: [42, '完了'], b: [43, '完了'], res: ['常に43。ロックが2つの更新を順番に並べました。', 'green'],
              tl: [['T1 ロック', 'amber'], ['T1 読込 41', 'blue'], ['T1 書込 42', 'blue'], ['T1 解放', 'amber'], ['T2 ロック', 'amber'], ['T2 読込 42', 'purple'], ['T2 書込 43', 'green']] });
          }, wait: 3800 }
      ]
    }));
  })();

  /* ======================= 8. Deadlock ======================= */
  var COFFMAN = ['相互排他', '保持しながら待つ', '横取りなし', '循環待ち'];
  if (COFFMAN.length !== 4) throw new Error('os-deadlock: data drifted');
  (function () {
    var L = lesson('tos-d-');
    var WS = 'h1a h1b h2a h2b q1a q1b q2a q2b';
    var BASE = 'lg t1 t2 la lb';
    var CH = 'c0 c1 c2 c3';
    var html = svg(
      L.w('h1a', 'M 330 72 L 212 158') + L.w('h1b', 'M 330 270 L 212 204') + L.w('h2a', 'M 470 72 L 588 158') + L.w('h2b', 'M 470 270 L 588 204') +
      L.w('q1a', 'M 212 166 L 328 84', { cls: 'dashed' }) + L.w('q1b', 'M 212 196 L 328 262', { cls: 'dashed' }) +
      L.w('q2a', 'M 588 166 L 472 84', { cls: 'dashed' }) + L.w('q2b', 'M 588 196 L 472 262', { cls: 'dashed' }));
    html += L.i('lg', 20, 14, '実線の矢印: ロック → それを<b>保持</b>するスレッド · 破線: スレッドがロックを<b>待つ</b>', { w: 560, cls: 'tos-lbl' });
    html += L.i('t1', 40, 142, '<div class="hd">T1 · A → B へ移動</div><div class="field"><i>状態</i><b id="tos-d-t1v">running</b></div>', { w: 172, cls: 'card blue' });
    html += L.i('t2', 588, 142, '<div class="hd">T2 · B → A へ移動</div><div class="field"><i>状態</i><b id="tos-d-t2v">running</b></div>', { w: 172, cls: 'card purple' });
    html += L.i('la', 330, 44, '<div class="hd center">ロック A</div><div class="tos-axis" id="tos-d-lav">free</div>', { w: 140, cls: 'card gray' });
    html += L.i('lb', 330, 242, '<div class="hd center">ロック B</div><div class="tos-axis" id="tos-d-lbv">free</div>', { w: 140, cls: 'card gray' });
    COFFMAN.forEach(function (c, k) { html += L.i('c' + k, 20 + k * 195, 334, c, { w: 180, h: 40, cls: 'tos-cell gray' }); });
    html += L.i('tools', 20, 330, '他の対策: 取得に<b>タイムアウト</b>を付ける、粗いロック1つにまとめる、または<b>検出</b>する。データベースは循環を見つけてトランザクションを1つ中止します。', { w: 760, cls: 'tos-note green' });
    html += moral(L, 'ロックを全体で決めた1つの順序で取れば、待ちの循環は決してできません。');
    /* o: t1/t2 state text + tone, a/b holder text, chips tone list, wires on */
    var set = function (a, o) {
      L.put(a, 't1v', o.s1[0]); L.tone(a, 't1', o.s1[1]);
      L.put(a, 't2v', o.s2[0]); L.tone(a, 't2', o.s2[1]);
      L.put(a, 'lav', o.la ? '保持: ' + o.la : '空き'); L.tone(a, 'la', o.la ? 'amber' : 'gray');
      L.put(a, 'lbv', o.lb ? '保持: ' + o.lb : '空き'); L.tone(a, 'lb', o.lb ? 'amber' : 'gray');
      L.wc(a, 'h1a h1b h2a h2b', 'tos-okw'); L.wc(a, 'q1a q1b q2a q2b', o.cycle ? 'tos-badw' : 'tos-hot');
      COFFMAN.forEach(function (_, k) {
        var t = o.ch ? o.ch[k] : 'gray';
        L.tone(a, 'c' + k, t);
        a.rm(L.id('c' + k), 'tos-strike'); if (t === 'green') a.add(L.id('c' + k), 'tos-strike');
      });
    };
    var RUN = ['実行中', 'blue'], RUN2 = ['実行中', 'purple'];
    var STUCK = ['永久に待機', 'red'];
    S.push(fin({
      level: 'adv', id: 'os-deadlock', title: 'デッドロックとロックの順序', pillar: '並行処理', file: 'deadlock.py',
      tag: '2つのスレッドがそれぞれロックを1つ持ち、相手のロックを待ちます。どちらも永久に動けません。これが<b>デッドロック</b>で、<b>ロックの順序</b>を固定すれば防げます。',
      code: [
        'import threading',
        'locks = {"A": threading.Lock(),',
        '         "B": threading.Lock()}',
        'def transfer_bad(src, dst):',
        '    with locks[src]:      # T1: A, then B',
        '        with locks[dst]:  # T2: B, then A',
        '            pass          # may wait forever',
        'def transfer_ok(src, dst):',
        '    first, second = sorted([src, dst])',
        '    with locks[first]:    # always A first',
        '        with locks[second]:',
        '            pass',
        't1 = threading.Thread(target=transfer_ok,',
        '                      args=("A", "B"))',
        't2 = threading.Thread(target=transfer_ok,',
        '                      args=("B", "A"))',
        't1.start(); t2.start(); t1.join(); t2.join()',
        'print("no deadlock")'
      ].join('\n'),
      html: html,
      steps: [
        { code: ['locks = {', 'def transfer_bad'], say: '銀行が A → B への送金と、同時に B → A への送金を行います。どちらの送金も<b>両方</b>の口座ロックが必要です。',
          run: function (a) { L.paint(a, BASE); set(a, { s1: RUN, s2: RUN2 }); }, wait: 3600 },
        { code: 'with locks[src]', say: 'T1 が送金元の<b>A</b>をロックします。',
          run: function (a) { L.paint(a, BASE + ' h1a'); set(a, { s1: RUN, s2: RUN2, la: 'T1' }); }, wait: 2800 },
        { code: 'with locks[src]', say: '同時に T2 が送金元の<b>B</b>をロックします。',
          run: function (a) { L.paint(a, BASE + ' h1a h2b'); set(a, { s1: RUN, s2: RUN2, la: 'T1', lb: 'T2' }); }, wait: 2800 },
        { code: 'with locks[dst]', say: '次に T1 が B を要求します。B は T2 が保持しているので、T1 は A を持ったまま<b>待ちます</b>。',
          run: function (a) { L.paint(a, BASE + ' h1a h2b q1b'); set(a, { s1: ['B を待機中', 'amber'], s2: RUN2, la: 'T1', lb: 'T2' }); }, wait: 3400 },
        { code: ['with locks[dst]', 'may wait forever'], say: 'T2 が A を要求しますが、A は T1 が保持しています。互いに相手を待つ<b>循環</b>です。タイムアウトがないので、2つとも<b>永久に</b>待ちます。',
          run: function (a) { L.paint(a, BASE + ' h1a h2b q1b q2a'); set(a, { s1: STUCK, s2: STUCK, la: 'T1', lb: 'T2', cycle: 1 }); a.flash(L.id('t1') + ' ' + L.id('t2'), 'shake'); }, wait: 3800 },
        { code: 'may wait forever', say: 'デッドロックには<b>4つの条件すべて</b>が同時に必要です。排他的なロック、保持しながらの待ち、強制解放なし、そして循環待ち。どれか1つを崩せば起こりません。',
          run: function (a) { L.paint(a, BASE + ' h1a h2b q1b q2a ' + CH); set(a, { s1: STUCK, s2: STUCK, la: 'T1', lb: 'T2', cycle: 1, ch: ['red', 'red', 'red', 'red'] }); }, wait: 4400 },
        { code: ['sorted([src, dst])', 'always A first'], say: 'よくある直し方: 全員が<b>全体で1つの順序</b>でロックを取ります。A が先、B が後です。これで T2 も先に A を要求し、<b>何も</b>持たずに待ちます。',
          run: function (a) { L.paint(a, BASE + ' h1a q2a ' + CH); set(a, { s1: RUN, s2: ['A を待機中', 'amber'], la: 'T1', ch: ['red', 'red', 'red', 'green'] }); }, wait: 4200 },
        { code: 'with locks[second]', say: 'T1 は B も取って処理を終え、両方を解放します。続いて T2 が A、次に B を取って終わります。循環は起こり得ません。',
          run: function (a) {
            L.paint(a, BASE + ' h1a h1b q2a ' + CH); set(a, { s1: RUN, s2: ['A を待機中', 'amber'], la: 'T1', lb: 'T1', ch: ['red', 'red', 'red', 'green'] });
            if (a.instant) { L.paint(a, BASE + ' h2a h2b ' + CH); set(a, { s1: ['完了', 'green'], s2: RUN2, la: 'T2', lb: 'T2', ch: ['red', 'red', 'red', 'green'] }); return; }
            a.later(1600, function () { L.paint(a, BASE + ' h2a h2b ' + CH); set(a, { s1: ['完了', 'green'], s2: RUN2, la: 'T2', lb: 'T2', ch: ['red', 'red', 'red', 'green'] }); });
          }, wait: 4000 },
        { code: 'print("no deadlock")', say: '2つの送金が完了しました。他の対策: 取得に<b>タイムアウト</b>を付ける、粗いロック1つにまとめる、またはデータベースのように<b>検出</b>する。循環を見つけて片方を中止します。',
          run: function (a) { L.paint(a, BASE + ' tools'); set(a, { s1: ['完了', 'green'], s2: ['完了', 'green'] }); }, wait: 4200 },
        { code: 'print("no deadlock")', say: 'まとめ: <b>ロックは全体で1つの順序で取る</b>。そうすれば待ちの循環は決してできません。',
          run: function (a) { L.paint(a, BASE + ' tools moral'); set(a, { s1: ['完了', 'green'], s2: ['完了', 'green'] }); }, wait: 3400 }
      ]
    }));
  })();

  /* ======================= 9. Files, inodes and fsync ======================= */
  var F_SIZE = 10000, F_BLOCK = 4096, F_BLOCKS = [812, 813, 2051];
  var F_LAST = F_SIZE - (F_BLOCKS.length - 1) * F_BLOCK;
  if (Math.ceil(F_SIZE / F_BLOCK) !== F_BLOCKS.length || F_LAST !== 1808) throw new Error('os-filesystem: data drifted');
  (function () {
    var L = lesson('tos-f-');
    var html = svg(L.w('w0', 'M 130 76 L 130 96') + L.w('w1', 'M 130 152 L 130 172') + L.w('w2', 'M 232 222 L 268 120') +
      L.w('w3', 'M 502 112 L 528 112') + L.w('wa', 'M 182 306 L 258 306') + L.w('wb', 'M 462 306 L 538 306'));
    html += L.i('d0', 30, 24, '<div class="hd">/ · inode 2</div><small>home → 131</small>', { w: 200, cls: 'card gray' });
    html += L.i('d1', 30, 98, '<div class="hd">home · inode 131</div><small>aki → 2201</small>', { w: 200, cls: 'card gray' });
    html += L.i('d2', 30, 174, '<div class="hd">aki · inode 2201</div><small id="tos-f-d2v"></small>', { w: 200, cls: 'card gray' });
    html += L.i('ino', 270, 24, '<div class="hd">inode 1834</div><div class="tos-rows">' +
      '<div><i>サイズ</i><span>' + F_SIZE + ' B</span></div><div><i>所有者</i><span>aki</span></div><div><i>モード</i><span>rw-r--r--</span></div>' +
      '<div><i>リンク数</i><b id="tos-f-lnv">1</b></div><div><i>ブロック</i><span>' + F_BLOCKS.join(' ') + '</span></div><div><i>名前</i><span>なし</span></div></div>', { w: 232, cls: 'card purple' });
    F_BLOCKS.forEach(function (b, k) {
      var used = k < F_BLOCKS.length - 1 ? F_BLOCK : F_LAST;
      html += L.i('b' + k, 530, 48 + k * 44, 'ブロック ' + b + '<small>' + used + ' / ' + F_BLOCK + ' B 使用</small>', { w: 240, h: 38, cls: 'tos-cell blue' });
    });
    html += L.i('bl', 530, 18, '4 KiB のディスクブロック', { cls: 'tos-lbl' });
    html += L.i('app', 30, 284, '<div class="hd">python</div><small>f.write()</small>', { w: 150, cls: 'card blue' });
    html += L.i('pc', 260, 284, '<div class="hd">ページキャッシュ (RAM)</div><b id="tos-f-pcv">clean</b>', { w: 200, cls: 'card gray' });
    html += L.i('dk', 540, 284, '<div class="hd">ディスク</div><b id="tos-f-dkv">古いデータ</b>', { w: 200, cls: 'card gray' });
    html += L.i('nt', 30, 350, '<span id="tos-f-ntv"></span>', { w: 740, cls: 'tos-note amber' });
    html += moral(L, '名前は inode を指すだけ。データがディスク上で安全になるのは fsync の後です。');
    var TREE = 'd0 d1 d2 w0 w1 w2';
    var IO = 'app pc dk wa wb';
    /* o: names 1 | 2 | 'link', links, pc 'clean'|'dirty', dk 'old'|'new', note */
    var set = function (a, o) {
      L.put(a, 'd2v', o.names === 2 ? 'notes.txt → 1834<br>notes-link.txt → 1834' : o.names === 'link' ? 'notes-link.txt → 1834' : 'notes.txt → 1834');
      L.put(a, 'lnv', String(o.links || 1));
      L.put(a, 'pcv', o.pc === 'dirty' ? 'ダーティ: 10000 B がディスク未反映' : 'クリーン');
      L.tone(a, 'pc', o.pc === 'dirty' ? 'amber' : 'gray');
      L.put(a, 'dkv', o.dk === 'new' ? '新しいデータ、永続化済み' : '古いデータ');
      L.tone(a, 'dk', o.dk === 'new' ? 'green' : 'gray');
      L.put(a, 'ntv', o.note || '');
    };
    S.push(fin({
      level: 'adv', id: 'os-filesystem', title: 'ファイル、inode と fsync', pillar: 'ストレージ', file: 'files.py',
      tag: 'ファイル名は<b>inode</b>を指すポインタにすぎず、inode がメタデータとブロックの一覧を持ちます。書き込みはまず RAM に入り、停電に耐えられるようにするのは<b>fsync</b>です。',
      code: [
        'import os',
        'path = "notes.txt"',
        'with open(path, "w") as f:',
        '    f.write("x" * 10000)  # to page cache',
        '    f.flush()             # to the kernel',
        '    os.fsync(f.fileno())  # to the disk',
        'st = os.stat(path)',
        'print(st.st_ino, st.st_size, st.st_nlink)',
        'os.link(path, "notes-link.txt")  # 2nd name',
        'print(os.stat(path).st_nlink)    # 2',
        'os.remove(path)          # name gone',
        'print(open("notes-link.txt").read(3))  # xxx'
      ].join('\n'),
      html: html,
      steps: [
        { code: 'path = "notes.txt"', say: '<b>/home/aki/notes.txt</b>を開くときは、ルートディレクトリ (inode 2) から始めます。ディレクトリは<b>名前 → inode 番号</b>の表です。',
          run: function (a) { L.paint(a, 'd0'); set(a, {}); }, wait: 3600 },
        { code: 'path = "notes.txt"', say: 'カーネルは / → home → aki とたどり、<b>notes.txt → inode 1834</b>を見つけます。各段階で権限を確認します。',
          run: function (a) { L.paint(a, TREE); set(a, {}); }, wait: 3600 },
        { code: ['st = os.stat', 'print(st.st_ino'], say: '<b>inode</b>はサイズ、所有者、モード、リンク数、データの場所を持ちます。<b>持っていない</b>ものに注意してください。それはファイルの名前です。',
          run: function (a) { L.paint(a, TREE + ' ino'); set(a, {}); a.flash(L.id('ino')); }, wait: 3800 },
        { code: 'st = os.stat', say: '10,000 バイトには 4 KiB の<b>ブロックが3つ</b>必要です。最後の1つは一部 (1,808 バイト) しか使わず、ブロックは隣り合っている必要もありません。',
          run: function (a) { L.paint(a, TREE + ' ino w3 bl b0 b1 b2'); set(a, {}); }, wait: 3800 },
        { code: 'f.write(', say: '<b>write()</b>はバイトが RAM の<b>ページキャッシュ</b>に入った時点で戻ります。ページは<b>ダーティ</b>と印が付き、ディスクにはまだ古いデータがあります。',
          run: function (a) { L.paint(a, TREE + ' ino w3 bl b0 b1 b2 nt ' + IO); set(a, { pc: 'dirty', note: '速いですが、今停電するとこのバイトは失われます。' }); a.send(L.id('app'), L.id('pc'), '10000 B'); }, wait: 4000 },
        { code: ['f.flush()', 'os.fsync'], say: '<b>flush()</b>は Python 自身のバッファをカーネルへ渡し、<b>fsync()</b>はカーネルにディスクへの書き込みをさせて完了を待ちます。ここで初めてデータは永続化されます。',
          run: function (a) { L.paint(a, TREE + ' ino w3 bl b0 b1 b2 nt ' + IO); set(a, { pc: 'クリーン', dk: 'new', note: 'データベースがコミット時に fsync を呼ぶのはまさにこのためです。' }); a.send(L.id('pc'), L.id('dk'), 'fsync'); }, wait: 4000 },
        { code: 'os.link(', say: '<b>ハードリンク</b>は同じ inode に2つ目の名前を付けます。リンク数は<b>2</b>になりますが、データの実体は1つのままです。',
          run: function (a) { L.paint(a, TREE + ' ino w3 bl b0 b1 b2 ' + IO); set(a, { names: 2, links: 2, dk: 'new' }); a.flash(L.id('lnv')); }, wait: 3600 },
        { code: 'os.remove(', say: '<b>remove()</b>が消すのは<b>名前</b>で、データではありません。リンク数は1に減り、ファイルは notes-link.txt としてまだ読めます。',
          run: function (a) { L.paint(a, TREE + ' ino w3 bl b0 b1 b2 nt ' + IO); set(a, { names: 'link', links: 1, dk: 'new', note: 'ブロックが解放されるのは、リンク数が0になり、どのプロセスもファイルを開いていないときだけです。' }); }, wait: 4000 },
        { code: 'read(3)', say: 'まとめ: <b>名前は inode を指す</b>。データがディスク上で安全になるのは<b>fsync</b>の後です。',
          run: function (a) { L.paint(a, TREE + ' ino w3 bl b0 b1 b2 ' + IO + ' moral'); set(a, { names: 'link', links: 1, dk: 'new' }); }, wait: 3400 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'os-race': {
      facts: [['競合状態', 'スレッドやプロセスのタイミングで結果が変わること'],
        ['クリティカルセクション', '共有データに触れ、2つのスレッドで同時に実行してはいけないコード'],
        ['ミューテックス', '同時に1つのスレッドだけが持てるロック。他は解放されるまでブロックされる'],
        ['アトミック操作', 'ハードウェアが分割できない1つの操作として行う更新 (compare-and-swap、fetch-add)']],
      pitfalls: ['ソースコードで1行だからと "x += 1" を安全だと思い込む。',
        '書き込みではロックするのに、複数フィールドの値を読むときにロックしない。',
        '遅い I/O の間ロックを持ち続け、他のスレッドがすべてその後ろに並ぶ。'],
      uses: ['リクエスト処理スレッドが共有するメモリ内キャッシュやカウンターを守る。',
        '二重予約や二重支払いを防ぐ。同じ競合は2つの Web リクエストとデータベースの1行の間でも起こる。'],
      interview: [{ q: '競合状態がすべてのテストを通ってしまうのはなぜですか?', a: '特定の瞬間にコンテキストスイッチが起きる必要があるからです。静かなテスト環境ではまれで、多コアの実負荷ではよく起こります。' },
        { q: 'ミューテックス以外の方法を挙げてください。', a: 'アトミック操作、キューによるメッセージ受け渡し、不変データ、またはデータごとに持ち主のスレッドを1つにする方法です。' }]
    },
    'os-deadlock': {
      facts: [['デッドロック', '複数のタスクが、互いに他が持つ資源を待っている状態'],
        ['Coffman の条件', '相互排他、保持しながら待つ、横取りなし、循環待ち。4つすべてが必要'],
        ['ロックの順序', 'ロックを常に全体で1つの順序で取得する。循環待ちをなくす'],
        ['ライブロック', 'タスクが互いに反応して状態を変え続けるのに、処理が進まない状態']],
      pitfalls: ['ロックを持ったまま未知のコード (コールバックやログ処理) を呼ぶ。それが別のロックを取るかもしれない。',
        '引数の順番など、呼び出しごとに変わるものでロックの順序を決める。',
        'タイムアウト後に一斉に再試行し、デッドロックをライブロックに変えてしまう。'],
      uses: ['データベースのトランザクションで、行を一定の順序 (例えば主キー順) で更新する。',
        'スレッドダンプを読み、互いに相手の持つロックを「waiting to lock」している2つのスレッドを見つける。'],
      interview: [{ q: '実務ではデッドロックをどう防ぎますか?', a: '全体で決めたロックの順序を使い、持つロックはできるだけ少なく短くし、順序を決められない場所ではバックオフ付きのタイムアウトを使います。' },
        { q: 'データベースはデッドロックにどう対処しますか?', a: '待ちグラフの循環を検出してトランザクションを1つ中止します。アプリケーションはそれを再試行するべきです。' }]
    },
    'os-filesystem': {
      facts: [['inode', 'ファイルごとの記録: サイズ、所有者、モード、時刻、リンク数、ブロックへのポインタ'],
        ['ディレクトリ', '名前を inode 番号に対応づける特別なファイル'],
        ['ハードリンク / シンボリックリンク', 'ハードリンク: 同じ inode の別名。シンボリックリンク: パスを入れた小さなファイル'],
        ['fsync', 'ファイルのダーティなデータ (とメタデータ) を安定したストレージに書くようカーネルに頼み、完了を待つ']],
      pitfalls: ['close() や write() でデータが永続化されると思い込む。',
        'プロセスが開いたままの巨大なログファイルを削除する。閉じられるまでディスク容量は解放されない。',
        '設定ファイルをその場で書き換える。一時ファイルに書いて fsync し、古いファイルの上に rename する。'],
      uses: ['一時ファイルへの書き込み、fsync、rename によるアトミックなファイル更新。',
        '小さなファイルが大量にあって inode が尽きるのに、df では空きがあるように見える。df -i で確認する。'],
      interview: [{ q: 'ファイルの名前はどこに保存されていますか?', a: 'inode ではなくディレクトリエントリです。だから1つの inode が複数の名前 (ハードリンク) を持てます。' },
        { q: '大きなファイルを削除したのに df がディスク満杯と表示するのはなぜですか?', a: 'プロセスがまだそのファイルを開いているからです。最後のディスクリプタが閉じられるまで、inode とブロックは割り当てられたままです。' }]
    }
  });
})();
