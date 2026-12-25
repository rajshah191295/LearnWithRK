/* Node.js & Express APIs track — Foundations (level 'core'): the event loop and non-blocking I/O, modules & npm,
 * a first Express server, routes.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state through scene() below (shown items, tones, glows, positions, texts,
 * bar widths), so a jump or deep link lands on the same picture as playback.
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * Every class and id starts with nx-a- (CSS: core.css, which also holds the shared nx- pieces).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var TONES = 'gray blue green red amber purple';
  var words = function (s) { return s ? String(s).split(' ').filter(Boolean) : []; };

  /* scene(prefix, items, wires, steps) -> { html, steps }
   *   items: name -> [x, y, html, { w, h, cls, tone, style }]
   *   wires: name -> [svg path, extra class]
   *   steps: { l: lines, s: caption, on: 'names shown (items and wires)', t: { name: tone }, g: 'glowing names',
   *            m: { name: [x, y] }, x: { name: html }, w: { elementSuffix: '40%' }, f: 'flash names',
   *            p: [[from, to, label, cls]], wait }
   * Anything a step does not set goes back to its default, so every step is a full picture. */
  var scene = function (pfx, items, wires, steps) {
    var names = Object.keys(items), wn = Object.keys(wires || {});
    var id = function (n) { return pfx + n; };
    var html = LL.svg(wn.map(function (n) { return LL.wire(id(n), wires[n][0], { cls: wires[n][1] || '' }); }).join('')) +
      names.map(function (n) {
        var it = items[n], o = it[3] || {};
        return LL.item(id(n), it[0], it[1], it[2], { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + (o.tone ? ' ' + o.tone : '') + ' hidden' });
      }).join('');
    var toned = {}, movers = {}, texts = {}, widths = {};
    names.forEach(function (n) { if ((items[n][3] || {}).tone) toned[n] = 1; });
    steps.forEach(function (s) {
      Object.keys(s.t || {}).forEach(function (k) { toned[k] = 1; });
      Object.keys(s.m || {}).forEach(function (k) { movers[k] = 1; });
      Object.keys(s.x || {}).forEach(function (k) { texts[k] = 1; });
      Object.keys(s.w || {}).forEach(function (k) { widths[k] = 1; });
    });
    return {
      html: html,
      steps: steps.map(function (s) {
        return {
          line: s.l, say: s.s, wait: s.wait || 3600,
          run: function (a) {
            var on = words(s.on);
            var off = names.filter(function (n) { return on.indexOf(n) < 0; });
            if (off.length) a.hide(off.map(id));
            var shown = on.filter(function (n) { return items[n]; });
            if (shown.length) a.show(shown.map(id));
            wn.forEach(function (n) { if (on.indexOf(n) >= 0) a.add(id(n), 'drawn'); else a.rm(id(n), 'drawn'); });
            Object.keys(toned).forEach(function (n) {
              a.rm(id(n), TONES);
              var tn = (s.t && s.t[n]) || (items[n][3] || {}).tone;
              if (tn) a.add(id(n), tn);
            });
            a.rm(names.map(id), 'glow');
            if (s.g) a.add(words(s.g).map(id), 'glow');
            Object.keys(movers).forEach(function (n) {
              var mv = s.m && s.m[n];
              a.move(id(n), mv ? mv[0] : items[n][0], mv ? mv[1] : items[n][1]);
            });
            Object.keys(texts).forEach(function (n) { a.text(id(n), s.x && s.x[n] !== undefined ? s.x[n] : items[n][2]); });
            Object.keys(widths).forEach(function (k) { a.css(pfx + k, 'width', (s.w && s.w[k]) || '0%'); });
            if (s.f) a.flash(words(s.f).map(id));
            (s.p || []).forEach(function (pk) { a.send(id(pk[0]), id(pk[1]), pk[2], pk[3]); });
          }
        };
      })
    };
  };
  var moral = function (text) { return [0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }]; };
  var note = function (x, y, w) { return [x, y, '', { w: w, cls: 'nx-note', tone: 'blue' }]; };
  /* shared with intermediate.js, advanced.js and realworld.js (loaded after this file) */
  window.NXL = { scene: scene, note: note, moral: moral };

  var S = [];

  /* ======================= 1. The event loop & non-blocking I/O ======================= */
  var EL_FILE = 5, EL_TIMER = 50, EL_BLOCK = 200;           /* ms: file read finishes, timer delay, blocking loop */
  var EL_SYNC = ['A', 'B'], EL_MICRO = ['B2'];
  var EL_LATER = [['C', EL_FILE], ['D', EL_TIMER]].sort(function (p, q) { return p[1] - q[1]; });
  var EL_ORDER = EL_SYNC.concat(EL_MICRO, EL_LATER.map(function (p) { return p[0]; }));
  var EL_LATE = Math.max(EL_TIMER, EL_BLOCK);                /* the timer cannot run while the loop is blocked */
  if (EL_ORDER.join() !== 'A,B,B2,C,D' || EL_LATE !== 200 || EL_LATE - EL_TIMER !== 150) throw new Error('event-loop: data');
  var EL_PX = 2;                                             /* timeline: 2 px per ms, 250 ms wide */
  var elTerm = function (n) {
    var lines = { A: 'A: start', B: 'B: end of script', B2: 'B2: microtask', C: 'C: file read', D: 'D: timer' };
    return '<div class="hd">ターミナル</div>$ node server.js\n' + EL_ORDER.slice(0, n).map(function (k) { return lines[k]; }).join('\n');
  };
  var el = scene('nx-a-el-', {
    stk: [20, 14, '<div class="hd">コールスタック</div><small>1つのスレッドがJSを実行</small>', { w: 200, h: 182, cls: 'nx-box', tone: 'blue' }],
    f0: [32, 82, 'メインスクリプト', { w: 176, h: 30, cls: 'nx-row', tone: 'blue' }],
    f1: [32, 118, 'fs.readFile()', { w: 176, h: 30, cls: 'nx-row', tone: 'purple' }],
    fe: [32, 82, '(空)', { w: 176, h: 30, cls: 'nx-row', tone: 'gray' }],
    uv: [250, 14, '<div class="hd">libuv · OS</div><small>ファイル・ソケット・タイマーを待機</small>', { w: 280, h: 182, cls: 'nx-box', tone: 'purple' }],
    wfs: [262, 82, 'menu.json を読み込み中 …', { w: 256, h: 30, cls: 'nx-row', tone: 'purple' }],
    wtm: [262, 118, 'タイマー 50 ms …', { w: 256, h: 30, cls: 'nx-row', tone: 'purple' }],
    term: [556, 14, elTerm(0), { w: 224, h: 182, cls: 'nx-term' }],
    mql: [20, 214, 'マイクロタスクキュー <small>(Promise)</small>', { w: 300, h: 30, cls: 'nx-row', tone: 'amber' }],
    mq0: [36, 250, '.then → B2 を出力', { w: 200, h: 28, cls: 'nx-row', tone: 'amber' }],
    cql: [20, 290, 'コールバックキュー <small>(I/O・タイマー)</small>', { w: 300, h: 30, cls: 'nx-row', tone: 'green' }],
    cq0: [36, 326, 'readFile cb → C を出力', { w: 200, h: 28, cls: 'nx-row', tone: 'green' }],
    cq1: [36, 326, 'タイマー cb → D を出力', { w: 200, h: 28, cls: 'nx-row', tone: 'green' }],
    loop: [356, 222, 'イベント<br>ループ', { w: 120, h: 120, cls: 'nx-a-loop' }],
    tl0: [20, 226, '<div class="nx-a-tl" style="width:' + (250 * EL_PX) + 'px"><span class="nx-a-seg red" style="left:0;width:' + (EL_BLOCK * EL_PX) + 'px">whileループ · ' + EL_BLOCK + ' ms</span></div>', { w: 500 }],
    tl1: [20, 268, '<div class="nx-a-tl" style="width:' + (250 * EL_PX) + 'px"><span class="nx-a-seg amber" style="left:' + (EL_TIMER * EL_PX - 4) + 'px;width:8px"></span>' +
      '<span class="nx-a-seg green" style="left:' + (EL_LATE * EL_PX) + 'px;width:' + ((250 - EL_LATE) * EL_PX) + 'px">D</span></div>', { w: 500 }],
    tlx: [20, 308, '予定 <b>' + EL_TIMER + ' ms</b> → 実行は <b>' + EL_LATE + ' ms</b>', { cls: 'label' }],
    note: note(500, 222, 280),
    moral: moral('1つのスレッドを止めない：I/O を開始してすぐ戻り、ループからの呼び出しを待つ')
  }, {}, [
    { l: [0, 2], s: 'Node は JavaScript を<b>1つのスレッド</b>で実行します。スクリプトは<b>コールスタック</b>上で始まり、上から下へ実行されます。',
      on: 'stk f0 term', x: { term: elTerm(1), note: '1つのスレッドに1つのコールスタック。同時に実行される JavaScript は常に1つだけです。' } },
    { l: [3, 4, 5], s: '<b>fs.readFile</b> はディスクを待ちません。処理を <b>libuv</b> に渡し、コールバックを覚えておいて、すぐに戻ります。',
      on: 'stk f0 f1 uv wfs term note', p: [['f1', 'wfs', 'read']], x: { term: elTerm(1), note: 'libuv はファイルには小さなスレッドプールを、ソケットには OS を使います。その間もコードは進みます。' }, t: { note: 'purple' } },
    { l: [6, 7, 8], s: '<b>setTimeout</b> もすぐに戻ります。<b>' + EL_TIMER + ' ms</b> のタイマーも libuv で待機中です。',
      on: 'stk f0 uv wfs wtm term note', x: { term: elTerm(1), note: '何もブロックされていません。2つの処理がスレッドの外で待っています。' }, t: { note: 'purple' } },
    { l: [9, 10, 11], s: '解決済みの Promise は <b>.then</b> のコールバックを<b>マイクロタスクキュー</b>に入れます。現在のコードが終わるとすぐに実行されます。',
      on: 'stk f0 uv wfs wtm term mql mq0 note', x: { term: elTerm(1), note: 'マイクロタスク（Promise のコールバック）は、どのタイマーや I/O コールバックよりも先に実行されます。' }, t: { note: 'amber' } },
    { l: [12], s: '最後の行が <b>B</b> を出力します。スクリプトは終わり、コールスタックは<b>空</b>ですが、プログラムはまだ終わっていません。',
      on: 'stk fe uv wfs wtm term mql mq0 cql loop note', x: { term: elTerm(2), note: '保留中のもの（ファイル、タイマー、ソケット）がある限り、プロセスは動き続けます。' } },
    { l: [9, 10], s: 'スタックが空になると、<b>イベントループ</b>はまずマイクロタスクキューを空にします。<b>B2</b> が出力されます。',
      on: 'stk fe uv wfs wtm term mql cql loop note', g: 'loop', p: [['mq0', 'loop', 'B2']], x: { term: elTerm(3), note: 'ここまでの順序：同期コード、次にすべてのマイクロタスク。' }, t: { note: 'amber' } },
    { l: [3, 4], s: '約 <b>' + EL_FILE + ' ms</b> 後にファイルの読み込みが終わります。そのコールバックが<b>コールバックキュー</b>に入り、ループが実行します：<b>C</b>。',
      on: 'stk fe uv wfs wtm term mql cql cq0 loop note', g: 'cq0', p: [['wfs', 'cq0', 'done']], t: { wfs: 'green', note: 'green' },
      x: { wfs: 'menu.json 読み込み ✓ ' + EL_FILE + ' ms', term: elTerm(4), note: 'ループは準備のできたコールバックを1つずつ取り出し、空のスタックに載せます。' } },
    { l: [6, 7, 8], s: '<b>' + EL_TIMER + ' ms</b> でタイマーの時間になり、コールバックが実行されます：<b>D</b>。最終的な順序： ' + EL_ORDER.join(' → ') + '.',
      on: 'stk fe uv wfs wtm term mql cql cq1 loop note', g: 'cq1', t: { wfs: 'green', wtm: 'green', note: 'green' },
      x: { wfs: 'menu.json 読み込み ✓ ' + EL_FILE + ' ms', wtm: 'タイマー ✓ ' + EL_TIMER + ' ms', term: elTerm(5), note: '順序を決めるのはキューであり、行の並び順ではありません。' } },
    { l: [14, 15, 16], s: 'ここで <b>' + EL_BLOCK + ' ms</b> のビジーループを加えます。タイマーの期限は ' + EL_TIMER + ' ms ですが、実行できるのは <b>' + EL_LATE + ' ms</b>。1つしかないスレッドがふさがっていたからです。',
      on: 'stk f0 term tl0 tl1 tlx note', g: 'tl0', t: { f0: 'red', note: 'red' },
      x: { f0: 'while (…) {}  実行中', term: elTerm(2), note: 'サーバーでは、他のリクエストもすべて待たされます。ここでは ' + (EL_LATE - EL_TIMER) + ' ms の遅れですが、実際の負荷下では数秒になります。' } },
    { l: [3, 16], s: 'I/O を開始し、すぐに戻り、コールバックに反応する。こうして1つのスレッドが数千の接続をさばきます。',
      on: 'stk fe uv wfs wtm term mql cql loop moral', x: { wfs: 'menu.json 読み込み ✓ ' + EL_FILE + ' ms', wtm: 'タイマー ✓ ' + EL_TIMER + ' ms', term: elTerm(5) },
      t: { wfs: 'green', wtm: 'green' }, wait: 4000 }
  ]);
  S.push({
    level: 'core', id: 'event-loop', title: 'イベントループとノンブロッキング I/O', pillar: 'ランタイム', file: 'loop.js',
    tag: 'Node は JavaScript を<b>1つのスレッド</b>で実行します。遅い処理（ファイル、ネットワーク、タイマー）は外に任せ、結果がそろうと<b>イベントループ</b>が各コールバックを実行します。',
    code: [
      "const fs = require('node:fs');",
      '',
      "console.log('A: start');",
      "fs.readFile('menu.json', 'utf8', (err, text) => {",
      "  console.log('C: file read');",
      '});',
      'setTimeout(() => {',
      "  console.log('D: timer');",
      '}, 50);',
      'Promise.resolve().then(() => {',
      "  console.log('B2: microtask');",
      '});',
      "console.log('B: end of script');",
      '',
      '// what NOT to do on the main thread:',
      'const t0 = Date.now();',
      'while (Date.now() - t0 < 200) {}  // 200 ms blocked'
    ].join('\n'),
    html: el.html,
    steps: el.steps
  });

  /* ======================= 2. Modules & npm ======================= */
  var MN_TAX = 1.1, MN_PRICE = 1200, MN_WITH = Math.round(MN_PRICE * MN_TAX);
  var MN_VERS = ['5.0.1', '5.1.0', '5.1.3', '5.2.0', '6.0.0'];
  var mnParse = function (v) { return v.split('.').map(Number); };
  var mnGte = function (v, b) { for (var k = 0; k < 3; k++) { if (v[k] !== b[k]) return v[k] > b[k]; } return true; };
  var mnCaret = function (s, base) { var v = mnParse(s), b = mnParse(base); return v[0] === b[0] && mnGte(v, b); };
  var mnTilde = function (s, base) { var v = mnParse(s), b = mnParse(base); return v[0] === b[0] && v[1] === b[1] && mnGte(v, b); };
  var MN_CARET = MN_VERS.map(function (v) { return mnCaret(v, '5.1.0'); });
  var MN_TIL = MN_VERS.map(function (v) { return mnTilde(v, '5.1.0'); });
  if (MN_WITH !== 1320 || MN_CARET.join() !== 'false,true,true,true,false' || MN_TIL.join() !== 'false,true,true,false,false') throw new Error('modules-npm: data');
  var mnTones = function (ok) { var t = {}; ok.forEach(function (y, k) { t['v' + k] = y ? 'green' : 'red'; }); return t; };
  var mnTerm = function (lines) { return '<div class="hd">ターミナル</div>' + lines.join('\n'); };
  var MN_T_INIT = ['$ npm init -y', '<i>Wrote to package.json</i>'];
  var MN_T_INST = MN_T_INIT.concat(['$ npm install express', '<b>added express@5.1.0</b>', '<i>+ 依存パッケージ</i>']);
  var MN_T_RUN = MN_T_INST.concat(['$ node server.js', '<b>' + MN_WITH + '</b>']);
  var mnItems = {
    tree: [20, 14, '<div class="hd">paperkite-api/</div>', { w: 250, h: 214, cls: 'nx-box', tone: 'gray' }],
    r0: [32, 52, 'package.json', { w: 226, h: 28, cls: 'nx-row', tone: 'blue' }],
    r1: [32, 86, 'package-lock.json', { w: 226, h: 28, cls: 'nx-row', tone: 'purple' }],
    r2: [32, 120, 'node_modules/', { w: 226, h: 28, cls: 'nx-row', tone: 'purple' }],
    r3: [32, 154, 'server.js', { w: 226, h: 28, cls: 'nx-row', tone: 'gray' }],
    r4: [32, 188, 'prices.js', { w: 226, h: 28, cls: 'nx-row', tone: 'gray' }],
    reg: [296, 14, 'npm レジストリ<small>公開パッケージ</small>', { w: 220, h: 62, cls: 'nx-box', tone: 'purple' }],
    k0: [296, 96, "'node:path' → 組み込み", { w: 220, h: 30, cls: 'nx-row', tone: 'blue' }],
    k1: [296, 134, "'express' → node_modules", { w: 220, h: 30, cls: 'nx-row', tone: 'purple' }],
    k2: [296, 172, "'./prices' → prices.js", { w: 220, h: 30, cls: 'nx-row', tone: 'green' }],
    term: [540, 14, mnTerm(MN_T_INIT), { w: 240, h: 214, cls: 'nx-term' }],
    svl: [20, 250, 'npm が入れてよいバージョンは？', { cls: 'label' }],
    v0: [20, 280, '5.0.1', { w: 92, h: 30, cls: 'nx-row', tone: 'gray' }],
    v1: [122, 280, '5.1.0', { w: 92, h: 30, cls: 'nx-row', tone: 'gray' }],
    v2: [224, 280, '5.1.3', { w: 92, h: 30, cls: 'nx-row', tone: 'gray' }],
    v3: [326, 280, '5.2.0', { w: 92, h: 30, cls: 'nx-row', tone: 'gray' }],
    v4: [428, 280, '6.0.0', { w: 92, h: 30, cls: 'nx-row', tone: 'gray' }],
    svr: [20, 322, '', { cls: 'label' }],
    note: note(540, 250, 240),
    moral: moral('package.json は必要なものを、ロックファイルは実際に入ったものを正確に固定する')
  };
  var MN_BASE = 'tree r0 r3 r4 term note';
  var MN_ALL = 'tree r0 r1 r2 r3 r4 ';
  var mn = scene('nx-a-mn-', mnItems, {}, [
    { l: [0, 1, 2, 3, 4, 5], s: 'すべての Node プロジェクトには <b>package.json</b> があります。名前、<b>scripts</b>、そして<b>依存</b>するパッケージが書かれています。',
      on: MN_BASE, g: 'r0', x: { note: '<code>npm init -y</code> で最初の package.json が作られます。ただの JSON なので、きれいに保ってコミットしましょう。' } },
    { l: [4], s: '<b>npm install express</b> は Express とその依存パッケージを<b>レジストリ</b>から <b>node_modules</b> にダウンロードします。',
      on: MN_ALL + 'reg term note', g: 'r2', p: [['reg', 'r2', 'express']], x: { term: mnTerm(MN_T_INST), note: 'さらに dependencies に <code>"express": "^5.1.0"</code> を追加し、<b>package-lock.json</b> を書き出します。' }, t: { note: 'purple' } },
    { l: [7, 8, 9], s: '自分のファイルもモジュールです。<b>prices.js</b> は <b>module.exports</b> で関数を公開し、それ以外はファイルの外に漏れません。',
      on: MN_ALL + 'term note', g: 'r4', x: { term: mnTerm(MN_T_INST), note: 'ファイルごとに独自のスコープがあります。export したものだけが他から require できます。' }, t: { r4: 'green', note: 'green' } },
    { l: [12, 13, 14], s: '<b>require</b> は3種類のモジュールを探します：<b>組み込み</b>（node:）、node_modules 内の<b>パッケージ</b>、そして<b>自分のファイル</b>（./ で始まるパス）。',
      on: MN_ALL + 'k0 k1 k2 term note', g: 'k0 k1 k2', x: { term: mnTerm(MN_T_INST), note: 'fs、path、http などの組み込みモジュールはインストール不要です。<code>node:</code> を付けるとそれが明確になります。' } },
    { l: [15, 16], s: 'モジュールは<b>キャッシュ</b>されます。2回目の require は<b>同じオブジェクト</b>を返し、prices.js は1回しか実行されません。出力は ' + MN_WITH + '.',
      on: MN_ALL + 'k2 term note', g: 'k2', f: 'k2', x: { term: mnTerm(MN_T_RUN), note: MN_PRICE + ' 円 × ' + MN_TAX + ' (税10%) = <b>' + MN_WITH + '</b>。モジュールのキャッシュのおかげで、共有の設定や DB プールを1つだけ作って使い回せます。' }, t: { note: 'green' } },
    { l: [4], s: '<b>^5.1.0</b> は「5.1.0 以上、ただし<b>メジャー 5</b> のまま」という意味です。新機能や修正は入りますが、破壊的変更（6.0.0）は入りません。',
      on: MN_ALL + 'term svl v0 v1 v2 v3 v4 svr note', t: mnTones(MN_CARET),
      x: { term: mnTerm(MN_T_RUN), svr: '<b>^5.1.0</b> の許可: ' + MN_CARET.filter(Boolean).length + ' / ' + MN_VERS.length, note: 'セマンティックバージョニング：MAJOR.MINOR.PATCH。新しいメジャーはコードを壊す可能性があります。' } },
    { l: [4], s: '<b>~5.1.0</b> はより厳しく、5.1 の<b>パッチ</b>だけを許可します（5.1.3 は可、5.2.0 は不可）。',
      on: MN_ALL + 'term svl v0 v1 v2 v3 v4 svr note', t: mnTones(MN_TIL),
      x: { term: mnTerm(MN_T_RUN), svr: '<b>~5.1.0</b> の許可: ' + MN_TIL.filter(Boolean).length + ' / ' + MN_VERS.length, note: '範囲は新規インストールで選ばれるバージョンを決めます。だから2台の PC で違うバージョンになることがあるのです。' } },
    { l: [4], s: '<b>ロックファイル</b>はすべてのパッケージの正確なバージョンを固定します。<b>npm ci</b> はそのツリーをそのままインストールするので、どの PC でも CI でも同じコードになります。',
      on: MN_ALL + 'term note', g: 'r1', t: { r2: 'red', note: 'purple' },
      x: { r2: 'node_modules/ <small>.gitignore</small>', term: mnTerm(['$ npm ci', '<b>installed from package-lock.json</b>']), note: 'package.json とロックファイルはコミットします。node_modules は決してコミットしません。この2つから再構築できるからです。' } },
    { l: [3], s: '<b>scripts</b> は名前付きコマンドです。<b>npm run dev</b> は node --watch で保存のたびに再起動し、<b>npm test</b> は組み込みのテストランナーを実行します。',
      on: MN_ALL + 'term note', g: 'r0', x: { term: mnTerm(['$ npm run dev', '<i>> node --watch server.js</i>', '<b>' + MN_WITH + '</b>', '<u>restarting: prices.js changed</u>']), note: 'scripts があれば、チーム全員が同じ短いコマンドを使えます。' } },
    { l: [0, 4, 12, 13, 14], s: 'マニフェスト、ロックファイル、モジュール。Node プロジェクトはこれだけでできています。',
      on: MN_ALL + 'reg k0 k1 k2 term moral', x: { term: mnTerm(MN_T_RUN) }, wait: 4000 }
  ]);
  S.push({
    level: 'core', id: 'modules-npm', title: 'モジュールと npm', pillar: 'パッケージ', file: 'server.js',
    tag: '各ファイルは独自のスコープを持つ<b>モジュール</b>です。<b>npm</b> は <b>package.json</b> に書かれたパッケージをインストールし、<b>ロックファイル</b>がどのインストールも同じ結果にします。',
    code: [
      '// package.json (npm init -y, then npm install express)',
      '// { "name": "paperkite-api",',
      '//   "version": "1.0.0",',
      '//   "scripts": { "dev": "node --watch server.js", "test": "node --test" },',
      '//   "dependencies": { "express": "^5.1.0" } }',
      '',
      '// prices.js: your own module',
      'function withTax(yen) {',
      '  return Math.round(yen * 1.1);  // 10% consumption tax',
      '}',
      'module.exports = { withTax };',
      '',
      "// server.js",
      "const path = require('node:path');      // built in",
      "const express = require('express');      // node_modules",
      "const { withTax } = require('./prices'); // your file",
      "const again = require('./prices');       // cached: same object",
      'console.log(withTax(1200));               // 1320'
    ].join('\n'),
    html: mn.html,
    steps: mn.steps
  });

  /* ======================= 3. A first Express server ======================= */
  var FS_PORT = 3000, FS_NOTE = { id: 1, text: 'buy tea' };
  var FS_BODY = JSON.stringify({ text: FS_NOTE.text }), FS_OUT = JSON.stringify(FS_NOTE);
  if (FS_BODY !== '{"text":"buy tea"}' || FS_OUT !== '{"id":1,"text":"buy tea"}') throw new Error('first-server: data');
  var fsHttp = function (hd, lines) { return '<div class="hd">' + hd + '</div>' + lines.join('\n'); };
  var FS_Q_H = fsHttp('リクエスト', ['<u>GET</u> /health HTTP/1.1', 'Host: localhost:' + FS_PORT]);
  var FS_A_H = fsHttp('レスポンス', ['HTTP/1.1 <b>200 OK</b>', 'Content-Type: application/json', '', '{"ok":true}']);
  var FS_Q_P = fsHttp('リクエスト', ['<u>POST</u> /notes HTTP/1.1', 'Content-Type: application/json', '', FS_BODY]);
  var FS_A_P = fsHttp('レスポンス', ['HTTP/1.1 <b>201 Created</b>', 'Content-Type: application/json', '', FS_OUT]);
  var FS_Q_X = fsHttp('リクエスト', ['<u>GET</u> /nope HTTP/1.1']);
  var FS_A_X = fsHttp('レスポンス', ['HTTP/1.1 <em>404 Not Found</em>', '', 'Cannot GET /nope']);
  var FS_A_E = fsHttp('レスポンス', ['HTTP/1.1 <em>500 Internal Server Error</em>', '', "TypeError: Cannot read properties", "of undefined (reading 'text')"]);
  var FS_LIVE = fsHttp('ターミナル', ['$ npm run dev', '<b>PaperKite API on :' + FS_PORT + '</b>']);
  var fsS = scene('nx-a-fs-', {
    cli: [20, 70, 'クライアント<small>curl やブラウザ</small>', { w: 150, h: 62, cls: 'nx-box', tone: 'gray' }],
    srv: [230, 14, '<div class="hd">app</div>', { w: 300, h: 230, cls: 'nx-box', tone: 'blue' }],
    port: [430, 22, ':' + FS_PORT, { cls: 'nx-tag green' }],
    mw: [244, 60, 'express.json()', { w: 272, h: 32, cls: 'nx-row', tone: 'purple' }],
    r0: [244, 104, 'GET  /health', { w: 272, h: 32, cls: 'nx-row', tone: 'blue' }],
    r1: [244, 148, 'POST /notes', { w: 272, h: 32, cls: 'nx-row', tone: 'blue' }],
    rx: [244, 192, '(一致なし) → 404', { w: 272, h: 32, cls: 'nx-row', tone: 'gray' }],
    term: [556, 14, fsHttp('ターミナル', ['$ npm run dev']), { w: 224, h: 104, cls: 'nx-term' }],
    note: note(556, 136, 224),
    req: [20, 262, FS_Q_H, { w: 372, h: 120, cls: 'nx-term' }],
    res: [408, 262, FS_A_H, { w: 372, h: 120, cls: 'nx-term' }],
    moral: moral('Express アプリはルートの一覧：メソッドとパスで照合し、レスポンスを1つ返す')
  }, {}, [
    { l: [0, 1], s: '<b>express()</b> は<b>アプリ</b>を作ります。ルートとミドルウェアを順番に並べたリストを持つリクエストハンドラーです。',
      on: 'cli srv term note', x: { note: 'Express は Node の組み込み <code>http</code> モジュールの上に乗り、面倒な下準備を肩代わりしてくれます。' } },
    { l: [14, 15, 16], s: '<b>app.listen(' + FS_PORT + ')</b> でポートを開いて待ち受けます。サーバーの準備ができるとコールバックが実行されます。',
      on: 'cli srv port r0 r1 mw term note', t: { srv: 'green' }, x: { term: FS_LIVE, note: 'これでプロセスは動き続けます。開いたサーバーソケットがイベントループを動かし続けるからです。' } },
    { l: [5, 6, 7], s: 'クライアントが <b>GET /health</b> を送ります。Express がリストを順にたどり、最初のルートで<b>メソッドとパス</b>が一致します。',
      on: 'cli srv port mw r0 r1 term req note', g: 'r0', p: [['cli', 'r0', 'GET /health']], x: { term: FS_LIVE, note: 'リクエストは、メソッド、パス、ヘッダー、そして任意のボディでできています。' } },
    { l: [6], s: '<b>res.json()</b> はステータス <b>200</b> を送り、<b>Content-Type: application/json</b> を設定してボディを書き込みます。1つのリクエストに1つのレスポンスです。',
      on: 'cli srv port mw r0 r1 term req res note', g: 'r0', t: { r0: 'green', note: 'green' }, p: [['r0', 'cli', '200']], x: { term: FS_LIVE, note: 'ヘルスチェック用のルートがあれば、ロードバランサーがアプリの稼働を確認できます。' } },
    { l: [9, 10], s: '<b>POST /notes</b> は JSON ボディを運びます。まず <b>express.json()</b> を通り、それから自分のルートに届きます。',
      on: 'cli srv port mw r0 r1 term req note', g: 'mw r1', p: [['cli', 'mw', 'POST /notes']], x: { term: FS_LIVE, req: FS_Q_P, note: 'ボディはソケット経由で生のバイト列として届きます。' } },
    { l: [3, 10], s: '<b>express.json()</b> がバイト列を読み取り、<b>req.body</b> = { text: “buy tea” } に変換しました。',
      on: 'cli srv port mw r0 r1 term req note', g: 'mw', t: { mw: 'green', note: 'purple' }, x: { term: FS_LIVE, req: FS_Q_P, note: '解析するのは Content-Type が <code>application/json</code> のリクエストだけです。' } },
    { l: [11], s: '<b>201 Created</b> は新しいものが作られたことを示し、レスポンスは新しい id 付きでそれを返します。',
      on: 'cli srv port mw r0 r1 term req res note', g: 'r1', t: { r1: 'green', mw: 'green', note: 'green' }, p: [['r1', 'cli', '201']], x: { term: FS_LIVE, req: FS_Q_P, res: FS_A_P, note: '事実どおりのステータスコードを選びましょう：200 OK、201 Created、204 No Content。' } },
    { l: [5, 9], s: '<b>GET /nope</b> はどのルートにも一致しないので、Express は組み込みの <b>404</b> で応答します。',
      on: 'cli srv port mw r0 r1 rx term req res note', g: 'rx', t: { rx: 'red', note: 'red' }, p: [['cli', 'rx', 'GET /nope']], x: { term: FS_LIVE, req: FS_Q_X, res: FS_A_X, note: 'ルートは順番に試されます。何も一致しなかったので、リクエストはリストの最後まで素通りしました。' } },
    { l: [3, 10], s: '<b>express.json()</b> を忘れると <b>req.body</b> は undefined になります。.text を読むと例外が起き、クライアントには <b>500</b> が返ります。',
      on: 'cli srv port r0 r1 term req res note', g: 'r1', t: { r1: 'red', note: 'red' }, x: { term: fsHttp('ターミナル', ['$ npm run dev', '<b>PaperKite API on :' + FS_PORT + '</b>', '<em>TypeError: Cannot read …</em>']), req: FS_Q_P, res: FS_A_E, note: 'よくある最初のバグです。パーサーは、それを必要とするルートより<b>前</b>に登録する必要があります。' } },
    { l: [0, 3, 5, 9, 14], s: 'アプリを作り、パーサーを追加し、ルートを追加して、listen する。どの Express API もここから始まります。',
      on: 'cli srv port mw r0 r1 rx term moral', t: { srv: 'green' }, x: { term: FS_LIVE }, wait: 4000 }
  ]);
  S.push({
    level: 'core', id: 'first-server', title: 'はじめての Express サーバー', pillar: 'Express', file: 'server.js',
    tag: 'Express アプリはポートで<b>待ち受け</b>、各リクエストの<b>メソッドとパス</b>をルートと照合し、必ず<b>1つのレスポンス</b>を返します。',
    code: [
      "const express = require('express');",
      'const app = express();',
      '',
      'app.use(express.json());           // parse JSON bodies',
      '',
      "app.get('/health', (req, res) => {",
      '  res.json({ ok: true });',
      '});',
      '',
      "app.post('/notes', (req, res) => {",
      '  const note = { id: 1, text: req.body.text };',
      '  res.status(201).json(note);',
      '});',
      '',
      'app.listen(3000, () => {',
      "  console.log('PaperKite API on :3000');",
      '});'
    ].join('\n'),
    html: fsS.html,
    steps: fsS.steps
  });

  /* ======================= 4. Routes, params & query ======================= */
  var RT_BOOKS = [[1, 'Tea Basics', 2021], [2, 'Kyoto Walks', 2023], [3, 'Node Notes', 2024]];
  var RT_ROUTES = [['GET', '/'], ['GET', '/new'], ['GET', '/:id'], ['DELETE', '/:id']];
  var rtMatch = function (order, method, path) {
    for (var k = 0; k < order.length; k++) {
      var r = RT_ROUTES[order[k]];
      if (r[0] !== method) continue;
      if (r[1] === path || (r[1] === '/:id' && /^\/[^/]+$/.test(path))) return order[k];
    }
    return -1;
  };
  var RT_N = [0, 1, 2, 3], RT_SWAP = [0, 2, 1, 3];
  var rtFind = function (s) { var n = Number(s); return RT_BOOKS.filter(function (b) { return b[0] === n; })[0]; };
  var RT_LIMIT = RT_BOOKS.slice(0, Number('2'));
  if (rtMatch(RT_N, 'GET', '/') !== 0 || rtMatch(RT_N, 'GET', '/2') !== 2 || rtMatch(RT_N, 'GET', '/new') !== 1 || rtMatch(RT_SWAP, 'GET', '/new') !== 2 ||
    rtMatch(RT_N, 'DELETE', '/3') !== 3 || rtMatch(RT_N, 'POST', '/') !== -1 || rtFind('2')[1] !== 'Kyoto Walks' || rtFind('9') || rtFind('new') ||
    RT_LIMIT.length !== 2 || '2' === 2) throw new Error('routing: data');
  /* tones for rows: tried and skipped = red, matched = green, never reached = gray */
  var rtTones = function (order, method, path) {
    var hit = rtMatch(order, method, path), t = {}, done = false;
    order.forEach(function (k) {
      if (done) { t['r' + k] = 'gray'; return; }
      if (k === hit) { t['r' + k] = 'green'; done = true; } else t['r' + k] = 'red';
    });
    return t;
  };
  var rtX = function (o, extra) { for (var k in extra) o[k] = extra[k]; return o; };
  var RT_Y = [96, 138, 180, 222];
  var rtPos = function (order) { var m = {}; order.forEach(function (k, i) { m['r' + k] = [20, RT_Y[i]]; }); return m; };
  var rtOut = function (lines) { return '<div class="hd">ハンドラーの入力 · 応答</div>' + lines.join('\n'); };
  var rtBook = function (b) { return '{ id: ' + b[0] + ', title: "' + b[1] + '" }'; };
  var rt = scene('nx-a-rt-', {
    reqb: [20, 14, '', { w: 340, h: 40, cls: 'nx-row', tone: 'blue', style: 'font-size:14px;font-weight:700' }],
    pre: [20, 66, '<b>/api/books</b> にマウント', { cls: 'label' }],
    r0: [20, RT_Y[0], 'GET    /', { w: 340, h: 34, cls: 'nx-row', tone: 'gray' }],
    r1: [20, RT_Y[1], 'GET    /new', { w: 340, h: 34, cls: 'nx-row', tone: 'gray' }],
    r2: [20, RT_Y[2], 'GET    /:id', { w: 340, h: 34, cls: 'nx-row', tone: 'gray' }],
    r3: [20, RT_Y[3], 'DELETE /:id', { w: 340, h: 34, cls: 'nx-row', tone: 'gray' }],
    out: [392, 14, rtOut([]), { w: 388, h: 160, cls: 'nx-term' }],
    note: note(392, 192, 388),
    moral: moral('ルートはメソッドとパスで上から順に照合され、パラメーターとクエリは文字列で届く')
  }, {}, [
    { l: [1, 19, 20], s: '<b>Router</b> は小さなアプリです。<b>app.use(\'/api/books\', books)</b> でマウントするので、その中のルートはこのプレフィックスからの相対パスで書きます。',
      on: 'pre r0 r1 r2 r3 note', x: { note: 'ルートはリソースごとにまとめましょう。対象（books、users、orders）ごとに1つのルーターを、それぞれ別ファイルに置きます。' } },
    { l: [7, 8, 9], s: '<b>GET /api/books?limit=2</b>：最初のルートが一致します。<b>?</b> の後ろは<b>クエリ</b>なので、req.query.limit は “2” です。',
      on: 'reqb pre r0 r1 r2 r3 out note', t: rtTones(RT_N, 'GET', '/'), g: 'r0',
      x: { reqb: 'GET /api/books?limit=2', out: rtOut(['req.query = { limit: "2" }', '', '<b>200</b> [' + RT_LIMIT.map(function (b) { return b[0]; }).join(', ') + ']  <i>' + RT_LIMIT.length + ' / ' + RT_BOOKS.length + ' 冊</i>']), note: 'クエリは省略可能なもののためにあります：絞り込み、並べ替え、ページング。' } },
    { l: [12, 13, 15], s: '<b>GET /api/books/2</b>：“/” と “/new” は一致せず、<b>/:id</b> が一致して <b>req.params.id = “2”</b> を取り出します。',
      on: 'reqb pre r0 r1 r2 r3 out note', t: rtTones(RT_N, 'GET', '/2'), g: 'r2',
      x: { reqb: 'GET /api/books/2', out: rtOut(['req.params = { id: "2" }', '', '<b>200</b> ' + rtBook(rtFind('2'))]), note: 'パスパラメーターは1つのものを指します：<code>/books/2</code> は2番の本です。' } },
    { l: [13], s: 'パラメーターとクエリの値は常に<b>文字列</b>です。“2” === 2 は false なので、比較する前に <b>Number()</b> で変換します。',
      on: 'reqb pre r0 r1 r2 r3 out note', t: rtX(rtTones(RT_N, 'GET', '/2'), { note: 'amber' }), g: 'r2',
      x: { reqb: 'GET /api/books/2', out: rtOut(['"2" === 2        <em>false</em>', 'Number("2") === 2 <b>true</b>']), note: 'これを忘れると <code>find()</code> は一致せず、どの本も見つからないように見えます。' } },
    { l: [14], s: '<b>GET /api/books/9</b> はルートに一致しますが、id 9 の本はありません。わかりやすいエラーボディ付きで <b>404</b> を返します。',
      on: 'reqb pre r0 r1 r2 r3 out note', t: rtX(rtTones(RT_N, 'GET', '/9'), { note: 'red' }), g: 'r2',
      x: { reqb: 'GET /api/books/9', out: rtOut(['req.params = { id: "9" }', '', '<em>404</em> { error: "not found" }']), note: '<code>return res.status(404)…</code>：<b>return</b> によって、2つ目のレスポンスを送る前にハンドラーが止まります。' } },
    { l: [11], s: '<b>GET /api/books/new</b> は <b>/new</b> に一致します。/:id より<b>前</b>にあるからです。Express は最初に一致したものを使います。',
      on: 'reqb pre r0 r1 r2 r3 out note', t: rtTones(RT_N, 'GET', '/new'), g: 'r1',
      x: { reqb: 'GET /api/books/new', out: rtOut(['<b>200</b> フォーム']), note: '固定パスが先、パターンは後。' } },
    { l: [11, 12], s: '2つのルートを入れ替えると、<b>/:id</b> が先に “new” を捕まえます。Number(“new”) は NaN なので、ユーザーには <b>404</b> が返ります。',
      on: 'reqb pre r0 r1 r2 r3 out note', m: rtPos(RT_SWAP), t: rtX(rtTones(RT_SWAP, 'GET', '/new'), { note: 'red' }), g: 'r2',
      x: { reqb: 'GET /api/books/new', out: rtOut(['req.params = { id: "new" }', 'Number("new") → NaN', '', '<em>404</em> { error: "not found" }']), note: '順序のバグはエラーメッセージを出しません。ただリクエストを間違ったハンドラーに送るだけです。' } },
    { l: [17], s: '<b>DELETE /api/books/3</b>：メソッドも一致する必要があります。GET のルートは飛ばされ、応答は <b>204 No Content</b> です。',
      on: 'reqb pre r0 r1 r2 r3 out note', t: rtTones(RT_N, 'DELETE', '/3'), g: 'r3',
      x: { reqb: 'DELETE /api/books/3', out: rtOut(['req.params = { id: "3" }', '', '<b>204</b> <i>(ボディなし)</i>']), note: '同じパスでもメソッドが違えば別のルート。これが REST のスタイルです。' } },
    { l: [7, 12, 17], s: '<b>POST /api/books</b> にはルートがまったくないので、Express の <b>404</b> まで素通りします。Express が自動で 405 を返すことはありません。',
      on: 'reqb pre r0 r1 r2 r3 out note', t: rtX(rtTones(RT_N, 'POST', '/'), { note: 'amber' }),
      x: { reqb: 'POST /api/books', out: rtOut(['POST / のルートなし', '', '<em>404</em> Cannot POST /api/books']), note: '405 Method Not Allowed を返したいなら、<code>router.route(\'/\').all(…)</code> で自分で追加します。' } },
    { l: [1, 11, 12, 20], s: 'メソッドとパス、最初の一致が勝ち、入力は文字列、出力は正直なステータス。',
      on: 'pre r0 r1 r2 r3 moral', wait: 4000 }
  ]);
  S.push({
    level: 'core', id: 'routing', title: 'ルート・パラメーター・クエリ', pillar: 'Express', file: 'books.js',
    tag: 'ルートは<b>メソッドとパス</b>で上から順に照合されます。<b>:params</b> は1つのものを指し、<b>クエリ</b>はオプションを加え、どちらも<b>文字列</b>で届きます。',
    code: [
      "const express = require('express');",
      'const books = express.Router();',
      'const BOOKS = [',
      "  { id: 1, title: 'Tea Basics', year: 2021 },",
      "  { id: 2, title: 'Kyoto Walks', year: 2023 },",
      "  { id: 3, title: 'Node Notes', year: 2024 },",
      '];',
      "books.get('/', (req, res) => {",
      '  const limit = Number(req.query.limit ?? 10);',
      '  res.json(BOOKS.slice(0, limit));',
      '});',
      "books.get('/new', (req, res) => res.send('form'));",
      "books.get('/:id', (req, res) => {",
      '  const book = BOOKS.find(b => b.id === Number(req.params.id));',
      "  if (!book) return res.status(404).json({ error: 'not found' });",
      '  res.json(book);',
      '});',
      "books.delete('/:id', (req, res) => res.sendStatus(204));",
      '',
      'const app = express();',
      "app.use('/api/books', books);",
      'app.listen(3000);'
    ].join('\n'),
    html: rt.html,
    steps: rt.steps
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'event-loop': {
      facts: [
        ['イベントループ', '完了した処理を待ってそのコールバックを実行するループ。Node の土台にある C ライブラリ libuv の中にあります'],
        ['コールスタック', '実行中の JavaScript がいる場所。一度に実行される関数は1つだけです'],
        ['マイクロタスク', 'Promise のコールバック（と <code>queueMicrotask</code>）。現在のコードの直後、タイマーや I/O より前に実行されます'],
        ['スレッドプール', 'libuv はファイルシステム、DNS 解決、一部の暗号処理、zlib を、デフォルトで4つのワーカースレッドで実行します（<code>UV_THREADPOOL_SIZE</code>）'],
        ['ノンブロッキング I/O', 'ネットワークソケットは OS（epoll、kqueue、IOCP）が監視するので、1つのスレッドで数千の接続を保持できます']
      ],
      pitfalls: [
        'リクエストハンドラー内で <code>fs.readFileSync</code> などの <code>*Sync</code> 呼び出しを使う：他のリクエストがすべて待たされます。',
        '<code>setTimeout(fn, 0)</code> が解決済みの Promise より先に実行されると思い込む：マイクロタスクが常に先です。',
        '長い CPU 処理（巨大な JSON、ハッシュ計算、数百万件のループ）をメインスレッドで行う。',
        '「非同期」を「並列」だと思い込む：JavaScript は今も一度に1つずつ実行されます。'
      ],
      uses: [
        '主にデータベースや他のサービスを待つ API サーバー：Node が最も得意とする分野です。',
        'チャット、通知、ストリーミングなど、多くの接続が開いたまま待機している用途。',
        'イベントループ遅延のメトリクス（<code>perf_hooks.monitorEventLoopDelay</code>）で、本番環境のループのブロックを見つける。'
      ],
      interview: [
        { q: 'シングルスレッドのサーバーが、どうやって数千のクライアントをさばけるのですか？', a: 'ほとんどの時間、各リクエストは I/O を待っています。Node は I/O を開始してすぐ戻り、完了すると OS や libuv がイベントループに知らせます。スレッドは短いコールバックを実行するだけなので、多くのリクエストを交互に処理できます。' },
        { q: '同期コード、Promise のコールバック、タイマーはどの順で実行されますか？', a: 'まずすべての同期コード、次にマイクロタスクキュー（Promise のコールバック）、その後タイマーや I/O などイベントループの各フェーズのコールバックが実行され、そのたびに新しいマイクロタスクが続きます。' },
        { q: 'イベントループをブロックするものは何ですか？', a: '同期的で遅いものすべてです：CPU を多く使うループ、同期のファイル API、巨大な JSON.parse や stringify、破滅的なバックトラックを起こす正規表現。ストリーミング、処理の分割、ワーカースレッドへの移動で解決します。' }
      ]
    },
    'modules-npm': {
      facts: [
        ['CommonJS', '<code>require()</code> と <code>module.exports</code>。長年 .js ファイルのデフォルトでした'],
        ['ES モジュール', '<code>import</code> / <code>export</code>。.mjs ファイル、または package.json に <code>"type": "module"</code> がある場合の .js で使われます'],
        ['Semver', 'MAJOR.MINOR.PATCH。<code>^5.1.0</code> = &gt;=5.1.0 &lt;6.0.0、<code>~5.1.0</code> = &gt;=5.1.0 &lt;5.2.0'],
        ['package-lock.json', 'ツリー内のすべてのパッケージの正確なバージョンと整合性ハッシュ。<code>npm ci</code> はそのとおりにインストールします'],
        ['devDependencies', 'ビルドやテストにだけ必要なツール（テスト用ヘルパー、リンター）。<code>npm ci --omit=dev</code> でスキップされます']
      ],
      pitfalls: [
        'node_modules をコミットする、またはロックファイルをコミットしない。',
        'CI で <code>npm ci</code> ではなく <code>npm install</code> を実行し、ビルドがずれていく。',
        'ルールを理解しないまま、1つのプロジェクトで <code>require</code> と <code>import</code> を混在させる。',
        '1行で済む処理のためにパッケージを追加する：依存はすべて、信頼して更新し続けなければならないコードです。'
      ],
      uses: [
        '手早いローカル開発のための、<code>node --watch</code> を使った <code>dev</code> スクリプト。',
        '<code>npm audit</code> と自動の更新プルリクエストで、依存関係にパッチを当て続ける。',
        'API をルート、サービス、データのモジュールに分け、各ファイルの役割を1つにする。'
      ],
      interview: [
        { q: 'npm install と npm ci の違いは何ですか？', a: '<code>npm install</code> はバージョン範囲を解決し、ロックファイルを更新することがあります。<code>npm ci</code> は node_modules を削除してロックファイルのとおりにインストールし、package.json と合わなければ失敗します。パイプラインでは ci を使いましょう。' },
        { q: '何度 require しても、モジュールが1回しか実行されないのはなぜですか？', a: 'Node は最初の読み込み後、解決済みのパスをキーにして各モジュールをキャッシュします。以降の require は同じ exports オブジェクトを返すので、モジュールは共有のプールや設定を1つ置くのに自然な場所になります。' },
        { q: '^5.1.0 のキャレットは何を許可しますか？', a: '5.1.0 以上 6.0.0 未満のすべてのバージョンです。新しいマイナーリリースとパッチリリースで、semver ではこれらの後方互換性が約束されています。' }
      ]
    },
    'first-server': {
      facts: [
        ['app', '<code>express()</code> が返すもの：ミドルウェアとルートを順番に積んだスタックを持つリクエストハンドラー'],
        ['app.listen(port)', 'Node の <code>http.Server</code> を作って待ち受けを始め、そのサーバーオブジェクトを返します'],
        ['req / res', 'Node のリクエストオブジェクトとレスポンスオブジェクトに、<code>req.body</code>、<code>res.json()</code>、<code>res.status()</code> などのヘルパーを加えたもの'],
        ['express.json()', 'JSON ボディを解析して <code>req.body</code> に入れる組み込みミドルウェア（デフォルトのサイズ上限は 100 kB）'],
        ['Express 5', '現在のメジャーバージョン（5.1 は 2025 年に npm のデフォルトになりました）。Node 18 以降が必要です']
      ],
      pitfalls: [
        '<code>req.body</code> を読むルートより後に <code>express.json()</code> を登録する。',
        '2回レスポンスを送る（例：<code>res.json()</code> を2回）：Node が “Cannot set headers after they are sent” を投げます。',
        'リクエストに一切応答しない：クライアントはタイムアウトまで待たされます。',
        '<code>process.env.PORT</code> を読まずにポートをハードコードする。'
      ],
      uses: [
        'ロードバランサーやコンテナ基盤のための <code>/health</code> ルート。',
        '小規模な社内 API や、SPA・モバイルアプリのバックエンド。',
        'フロントエンド開発やテスト用の手早いモックサーバー。'
      ],
      interview: [
        { q: 'app.use(express.json()) は何をしますか？', a: 'ミドルウェアを登録します。Content-Type が JSON のリクエストについて、ボディのストリームを読んで解析し、後続のルートが実行される前に結果を req.body に入れます。' },
        { q: 'リソースを作成した後は、どのステータスコードを返しますか？', a: '201 Created です。通常は新しいリソースを（多くは Location ヘッダーも）付けます。200 は通常の読み取り成功、204 はボディのない成功に使います。' },
        { q: 'どのルートにも一致しないリクエストはどうなりますか？', a: 'スタックの最後まで進み、Express の最終ハンドラーが 404 “Cannot GET /path” を返します。多くのアプリは、JSON を返すために全ルートの後に独自の 404 ハンドラーを追加します。' }
      ]
    },
    'routing': {
      facts: [
        ['ルート', 'メソッド + パス + ハンドラー。例：<code>router.get(\'/:id\', fn)</code>'],
        ['req.params', 'パスの名前付き部分（<code>/:id</code>）。常に文字列です'],
        ['req.query', '解析済みのクエリ文字列（<code>?limit=2</code>）。値は文字列または文字列の配列です'],
        ['express.Router()', '独自のルートとミドルウェアを持つ小さなアプリ。<code>app.use(prefix, router)</code> でマウントします'],
        ['Express 5 のパス', 'ワイルドカードには名前が必要で（<code>/*splat</code>）、省略可能な部分は波かっこで囲みます（<code>/:file{.:ext}</code>）']
      ],
      pitfalls: [
        '<code>/new</code> のような固定パスより上に、汎用の <code>/:id</code> ルートを置く。',
        '<code>req.params.id</code>（文字列）を <code>===</code> で数値と比較する。',
        '404 を送った後に <code>return</code> を忘れ、2つ目のレスポンスを送ってしまう。',
        'HTTP メソッドを使わず、パスに動作を入れる（<code>/getBooks</code>）。'
      ],
      uses: [
        'REST リソース：<code>GET /books</code>、<code>GET /books/:id</code>、<code>POST /books</code>、<code>DELETE /books/:id</code>。',
        'クエリパラメーターによる一覧のページングと絞り込み（<code>?limit=20&amp;cursor=…</code>）。',
        'ルーターを <code>/api/v1</code> と <code>/api/v2</code> にマウントしたバージョン付き API。'
      ],
      interview: [
        { q: 'パスパラメーターとクエリパラメーターは、それぞれいつ使いますか？', a: 'パスパラメーターはリソースを特定します（/books/2）。クエリパラメーターはコレクションの返し方を変えます：絞り込み、並び順、ページング。' },
        { q: 'Express でルートの順序が重要なのはなぜですか？', a: 'Express は追加された順にルートを調べ、最初に一致したものを実行します。/:id のようなパターンを /new より前に置くと、“new” が id として捕まります。' },
        { q: '本の API ではどのステータスコードを使いますか？', a: '読み取りには 200、作成後は 201、ボディのない削除後は 204、不正な入力には 400、本が存在しないときは 404、予期しないサーバーエラーには 500 です。' }
      ]
    }
  });
})();
