/* JavaScript track: Real-world lessons (level 'pro'). Uses the stage kit window.TJS from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the full picture of step k.
 * Every class and id starts with tjavascript- (CSS: core.css, realworld.css).
 * Companies, tickets and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TJS, esc = K.esc, P = K.P;
  var S = [];

  /* ======================= 10. Incident: the search box race ======================= */
  var Q10 = ['k', 'ky', 'kyo', 'kyot', 'kyoto'];
  var SEND10 = [0, 120, 240, 360, 480], DUR10 = [400, 350, 900, 300, 250];
  var ARR10 = SEND10.map(function (s, i) { return s + DUR10[i]; });
  var LAST10 = ARR10.indexOf(Math.max.apply(null, ARR10));
  var WAIT10 = 300, FIRE10 = SEND10[4] + WAIT10, DONE10 = FIRE10 + DUR10[4];
  var PSEND10 = SEND10[2] + WAIT10, PDUR10 = 600;
  if (ARR10.join() !== '400,470,1140,660,730' || LAST10 !== 2 || FIRE10 !== 780 || DONE10 !== 1030 ||
      PSEND10 !== 540 || PSEND10 + PDUR10 <= DONE10) throw new Error('search-race: timings');
  var X10 = 170, PX10 = 0.45, Y10 = [40, 74, 108, 142, 176];
  var px10 = function (ms) { return Math.round(ms * PX10); };
  var C10 = { code: {
    q: Q10.map(function (q) { return 'q = "' + q + '"'; }),
    scrBad: 'screen: results for "kyo"', scrOk: 'screen: results for "kyoto"',
    ticks: ['0', '600 ms', '1200 ms'], ab: 'aborted'
  } };
  var R10 = function (a, k) {
    var tl = k >= 1 && k <= 6;
    K.on(a, 'v10-tk', k === 0);
    K.on(a, 'v10-ax v10-t0 v10-t1 v10-t2', tl);
    Q10.forEach(function (q, i) {
      K.on(a, 'v10-l' + i, tl);
      var showB = k === 1 || k === 2 || (i === 4 && k >= 4 && k <= 6);
      K.on(a, 'v10-b' + i, showB);
      var start = (i === 4 && k >= 4) ? FIRE10 : SEND10[i];
      var w = k === 1 ? 10 : DUR10[i];
      K.mv(a, 'v10-b' + i, X10 + px10(start), Y10[i]);
      K.css(a, 'v10-b' + i, 'width', px10(w) + 'px');
      a.text(P + 'v10-b' + i, k === 1 ? '' : DUR10[i] + ' ms');
      K.tone(a, 'v10-b' + i, k === 2 ? (i === LAST10 ? 'red' : 'gray') : k >= 4 ? 'green' : 'blue');
      K.on(a, 'v10-d' + i, k === 3 || k === 4);
    });
    K.on(a, 'v10-p', k === 5 || k === 6);
    K.css(a, 'v10-p', 'width', px10(k === 6 ? FIRE10 - PSEND10 : PDUR10) + 'px');
    a.text(P + 'v10-p', k === 6 ? C10.code.ab : PDUR10 + ' ms');
    K.tone(a, 'v10-p', k === 6 ? 'gray' : 'red');
    var bad = k === 2 || k === 5;
    K.on(a, 'v10-scr', k === 2 || k >= 4 && k <= 6);
    a.text(P + 'v10-scr', esc(bad ? C10.code.scrBad : C10.code.scrOk));
    K.tone(a, 'v10-scr', bad ? 'red' : 'green');
    K.on(a, 'v10-n1', k === 1);
    K.on(a, 'v10-n2', k === 2);
    K.on(a, 'v10-n3', k === 3);
    K.on(a, 'v10-n4', k === 4);
    K.on(a, 'v10-n5', k === 5);
    K.on(a, 'v10-n6', k === 6);
    K.on(a, 'v10-res', k >= 7);
    K.on(a, 'v10-moral', k === 8);
  };
  S.push({
    level: 'pro', id: 'search-race', title: '障害対応: 検索ボックスの競合', pillar: '障害', file: 'search.js',
    tag: 'ライブ検索は<b>キーごと</b>にリクエストを送り、遅い古い答えが最後に届きます。<b>デバウンス</b>と、古いリクエストの<b>中止</b>で直します。',
    code: [
      '// Hoshi Travel · fictional · search box',
      'input.addEventListener("input", (e) => {',
      '  search(e.target.value);   // every key!',
      '});',
      '',
      'async function search(q) {',
      '  const url = "/api/places?q=" +',
      '    encodeURIComponent(q);',
      '  const res = await fetch(url);',
      '  render(await res.json()); // last wins',
      '}',
      '',
      '// fix 1: wait for a pause in typing',
      'function debounce(fn, ms) {',
      '  let t;',
      '  return (...args) => {',
      '    clearTimeout(t);',
      '    t = setTimeout(() => fn(...args), ms);',
      '  };',
      '}',
      'input.addEventListener("input",',
      '  debounce((e) => search(e.target.value), 300));',
      '',
      '// fix 2: cancel the stale request',
      'let ctrl;',
      'async function search(q) {',
      '  ctrl?.abort();           // stop the old one',
      '  ctrl = new AbortController();',
      '  const res = await fetch(urlFor(q),',
      '    { signal: ctrl.signal });',
      '  render(await res.json());',
      '}   // (catch and ignore AbortError)'
    ].join('\n'),
    html:
      K.box('v10-tk', 20, 30, 760, '<div class="hd">チケット HT-482 ·「検索で違う都市が出る」</div>' +
        K.field('v10-k0', '今週の報告件数', '37') + K.field('v10-k1', '1 回の検索あたりのリクエスト数', '5') +
        K.field('v10-k2', 'API のレート制限エラー(429)', '毎日') +
        '<div class="tjavascript-sub">ユーザーが "kyoto" と入力すると、"kyo" のホテルが表示されます。</div>', 'red') +
      Q10.map(function (q, i) {
        return K.plain('v10-l' + i, 20, Y10[i] + 2, K.code(C10.code.q[i]), { w: 140 }) +
          K.plain('v10-b' + i, X10 + px10(SEND10[i]), Y10[i], '', { cls: 'tjavascript-bar blue', style: 'width:' + px10(DUR10[i]) + 'px;' }) +
          K.plain('v10-d' + i, X10 + px10(SEND10[i]), Y10[i], i === 4 ? WAIT10 + ' ms' : 'リセット', { cls: 'tjavascript-bar amber', style: 'width:' + px10(i === 4 ? WAIT10 : SEND10[i + 1] - SEND10[i]) + 'px;' });
      }).join('') +
      K.plain('v10-p', X10 + px10(PSEND10), Y10[2], '', { cls: 'tjavascript-bar red', style: 'width:' + px10(PDUR10) + 'px;' }) +
      K.plain('v10-ax', X10, 210, '', { w: px10(1200), cls: 'tjavascript-axis' }) +
      C10.code.ticks.map(function (t, i) { return K.plain('v10-t' + i, X10 + px10(i * 600) - 4, 218, t, { cls: 'tjavascript-tick' }); }).join('') +
      K.chip('v10-scr', 20, 244, '', 'red') +
      K.note('v10-n1', 20, 290, 760, 'キーを押すたびにリクエストが飛びます: 1 つの単語で 5 回です。サーバーは 5 倍の仕事をします。', 'blue') +
      K.note('v10-n2', 20, 290, 760, '答えは順不同で戻ってきます。"kyo" の遅いリクエストが<b>最後に</b>届き、その結果が正しい結果を上書きします。', 'red') +
      K.note('v10-n3', 20, 290, 760, '<b>デバウンス</b>: キーのたびに 300 ms のタイマーをやり直します。ユーザーが手を止めたときだけタイマーが終わります。', 'amber') +
      K.note('v10-n4', 20, 290, 760, '5 回ではなく 1 回のリクエストを、780 ms に単語全体で送ります。画面は正しくなります。', 'green') +
      K.note('v10-n5', 20, 290, 760, 'でもデバウンスだけでは直りません: "kyo" のあとで手を止めると、そのリクエストが "kyoto" より後に届くことがあります。', 'red') +
      K.note('v10-n6', 20, 290, 760, '新しい検索のたびに前の検索を<b>中止</b>します。キャンセルされたリクエストは決して描画されないので、最後に<b>入力した</b>クエリが勝ちます。', 'green') +
      K.box('v10-res', 20, 30, 760, '<div class="hd">修正後(2 週間、架空の数字)</div>' +
        K.field('v10-r0', '1 回の検索あたりのリクエスト数', '5 → 1.2') + K.field('v10-r1', '違う都市が出るという報告', '37 → 0') +
        K.field('v10-r2', 'API のレート制限エラー', '毎日 → なし') +
        '<div class="tjavascript-sub">ポストモーテムの対策: デバウンスと中止を組み込んだ共通の useSearch ヘルパー。</div>', 'green') +
      K.moral('v10-moral', '手が止まるのを待ち、古いものは中止する'),
    steps: K.steps(R10, [
      [[0], '架空の旅行サイトへのサポートチケット: "kyoto" と入力すると "kyo" の結果が出ます。', 3600],
      [[1, 2, 3], '入力ハンドラーは<b>キーのたびに</b> search を呼びます: 1 つの単語を打つ間に 5 回のリクエストです。', 3600],
      [[5, 6, 7, 8, 9, 10], 'リクエストごとにかかる時間は違います。"kyo" のリクエストが一番遅く、<b>最後に届く</b>ので、画面に違う都市が出ます。', 4000, 'v10-scr'],
      [[12, 13, 14, 15, 16, 17, 18, 19], '<b>debounce</b> はキーのたびにタイマーをクリアしてやり直します。300 ms より速く打つ間は、リセットされ続けます。', 3800],
      [[20, 21], '300 ms 手が止まると、単語全体 "kyoto" でリクエストが 1 回送られます。', 3400, 'v10-b4'],
      [[20, 21], 'ゆっくり打つ人では、まだ競合が起きます: "kyo" のあとで手を止めると、遅いリクエストが送られて最後に届きます。', 3800, 'v10-scr'],
      [[23, 24, 25, 26, 27, 28, 29, 30, 31], '修正 2: <b>AbortController</b> を持っておきます。新しい検索を始めると古いリクエストが中止され、決して描画されません。', 4000, 'v10-p'],
      [[21, 26], '両方の修正を合わせると: リクエストは少なく、答えは常に正しくなります。', 3400, 'v10-res'],
      [[13, 26], '「入力しながら」の機能すべてに: デバウンスで仕事を減らし、中止で正しさを保つ。', 3400]
    ])
  });

  /* ======================= 11. Incident: the memory leak ======================= */
  var V11 = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  var BEFORE11 = V11.map(function (v) { return 60 + 105 * v; });
  var AFTER11 = [60, 72, 64, 70, 66, 71, 65, 70, 66];
  var CNT11 = { before: [V11.length, V11.length, V11.length - 1], after: [1, 1, 0] };
  if (BEFORE11[8] !== 900 || Math.max.apply(null, AFTER11) > 80 || CNT11.before.join() !== '9,9,8') throw new Error('leak-incident: data');
  var CX11 = function (i) { return 52 + i * 44; }, BASE11 = 280, KY11 = 0.24;
  var C11 = { code: {
    ch: ['window', 'resize listener', 'old map DOM'], ticks: ['900 MB', '0']
  } };
  var DEV11 = ['1. Memory パネル → ヒープスナップショットを取る', '2. 地図のページを開いて離れる操作を 5 回繰り返す', '3. 2 つ目のスナップショットを取る → Comparison ビュー', '4. "Detached" で絞り込む: 切り離された地図のツリーが 5 つ', '5. Retainers: onResize → window が保持している'];
  var CNT11L = ['resize リスナー', 'interval', '切り離された地図のツリー'];
  var R11 = function (a, k) {
    var chart = k <= 3 || k === 6 || k === 8, fixed = k >= 6;
    K.on(a, 'v11-ax v11-t0 v11-t1 v11-xl', chart);
    V11.forEach(function (v, i) {
      K.on(a, 'v11-c' + i, chart);
      var h = Math.round((fixed ? AFTER11[i] : BEFORE11[i]) * KY11);
      K.mv(a, 'v11-c' + i, CX11(i), BASE11 - h);
      K.css(a, 'v11-c' + i, 'height', h + 'px');
      K.tone(a, 'v11-c' + i, fixed ? 'green' : 'red');
    });
    K.on(a, 'v11-cnt', k === 2 || k === 3 || k === 6 || k === 8);
    CNT11L.forEach(function (c, i) {
      a.text(P + 'v11-f' + i + 'v', String(fixed ? CNT11.after[i] : CNT11.before[i]));
      K.cls(a, 'v11-f' + i, 'tjavascript-badf', !fixed && (k === 2 && i < 2 || k === 3 && i === 2));
      K.cls(a, 'v11-f' + i, 'tjavascript-goodf', fixed);
    });
    a.text(P + 'v11-cnth', fixed ? '9 回の訪問後 · 修正済み' : '9 回の訪問後');
    var chain = k === 1 || k === 3 || k === 5;
    K.on(a, 'v11-h0 v11-h1 v11-h2 v11-hw0 v11-hw1', chain);
    K.tone(a, 'v11-h2', k === 3 ? 'red' : 'gray');
    K.wt(a, 'v11-hw0', k === 5 ? 'tjavascript-ok' : k === 3 ? 'tjavascript-bad' : '');
    K.on(a, 'v11-cut', k === 5);
    K.on(a, 'v11-n0', k === 0);
    K.on(a, 'v11-n1', k === 1);
    K.on(a, 'v11-n3', k === 3);
    K.on(a, 'v11-dev', k === 4);
    K.on(a, 'v11-n5', k === 5);
    K.on(a, 'v11-n7', k === 7);
    K.on(a, 'v11-moral', k === 8);
  };
  S.push({
    level: 'pro', id: 'leak-incident', title: '障害対応: メモリリーク', pillar: '障害', file: 'map-widget.js',
    tag: 'ダッシュボードのタブが一日中だんだん遅くなります。訪問のたびに<b>削除されない</b>リスナーとタイマーが追加され、古い DOM を生かし続けます。',
    code: [
      '// Sakura Logistics · fictional · live map',
      'function mountMap(el) {',
      '  const onResize = () => redraw(el);',
      '  window.addEventListener("resize", onResize);',
      '  setInterval(() => poll(el), 5000);',
      '  // unmount only removes the DOM:',
      '  return () => el.remove();',
      '}',
      '',
      '// fixed: every add has a remove',
      'function mountMap(el) {',
      '  const ctrl = new AbortController();',
      '  window.addEventListener("resize",',
      '    () => redraw(el), { signal: ctrl.signal });',
      '  const id = setInterval(() => poll(el), 5000);',
      '  return () => {',
      '    ctrl.abort();      // removes the listener',
      '    clearInterval(id);',
      '    el.remove();',
      '  };',
      '}',
      '',
      '// test: mount + unmount 100 times;',
      '// the listener count must not grow'
    ].join('\n'),
    html: K.svg(K.wire('v11-hw0', 'M 534 222 L 584 222') + K.wire('v11-hw1', 'M 650 232 L 650 248')) +
      V11.map(function (v, i) {
        var h = Math.round(BEFORE11[i] * KY11);
        return K.plain('v11-c' + i, CX11(i), BASE11 - h, '', { w: 30, h: h, cls: 'tjavascript-col red' });
      }).join('') +
      K.plain('v11-ax', 40, BASE11, '', { w: 400, cls: 'tjavascript-axis' }) +
      K.plain('v11-t0', 40, BASE11 - Math.round(900 * KY11) - 18, C11.code.ticks[0], { cls: 'tjavascript-tick' }) +
      K.plain('v11-t1', 26, BASE11 - 6, C11.code.ticks[1], { cls: 'tjavascript-tick' }) +
      K.plain('v11-xl', 40, BASE11 + 10, 'ページ訪問ごとの JS ヒープ(1〜9 回目)', { cls: 'tjavascript-tick' }) +
      K.box('v11-cnt', 470, 20, 310, '<div class="hd" id="' + P + 'v11-cnth"></div>' +
        CNT11L.map(function (c, i) { return K.field('v11-f' + i, c, '0'); }).join(''), 'gray') +
      K.chip('v11-h0', 470, 206, C11.code.ch[0], 'blue') +
      K.chip('v11-h1', 588, 206, C11.code.ch[1], 'amber') +
      K.chip('v11-h2', 600, 250, C11.code.ch[2], 'gray') +
      K.chip('v11-cut', 470, 166, 'ctrl.abort() がこのつながりを切る', 'green') +
      K.note('v11-n0', 470, 30, 310, 'ユーザーはタブを一日中開いたままです。夕方には <b>900 MB</b> を使い、地図がカクつきます(架空の数字)。', 'red') +
      K.note('v11-n1', 470, 30, 310, 'window はタブが開いている限り生きています。そのリスナーがアロー関数を持ち、アロー関数が <b>el</b> を持っています。', 'amber') +
      K.note('v11-n3', 470, 300, 310, '地図はページから消えたのに、まだ<b>到達可能</b>なので、ガベージコレクターは解放できません: 切り離された(detached)DOM ツリーです。', 'red') +
      K.box('v11-dev', 20, 20, 760, '<div class="hd">Chrome DevTools で見つける</div>' +
        DEV11.map(function (d, i) { return '<div class="field" id="' + P + 'v11-d' + i + '"><i>' + esc(d) + '</i></div>'; }).join(''), 'purple') +
      K.note('v11-n5', 470, 300, 310, '1 つの <b>AbortController</b> で、そのシグナルを使ったリスナーをすべて削除できます。clearInterval でタイマーを止めます。', 'green') +
      K.note('v11-n7', 20, 30, 760, '再発防止: ウィジェットを 100 回マウント・アンマウントしてリスナー数を確認するテストと、レビューのルール: <b>addEventListener、setInterval、subscribe には必ず対になるクリーンアップを</b>。', 'blue') +
      K.moral('v11-moral', '追加したら必ず削除'),
    steps: K.steps(R11, [
      [[0], '報告: 運用ダッシュボードが一日中だんだん遅くなります。地図のページを<b>訪問するたびに</b>ヒープが増えます。', 3800],
      [[1, 2, 3, 4], 'mountMap は <b>window</b> に resize リスナーを追加し、5 秒ごとのポーリングを始めます。', 3600],
      [[5, 6], 'アンマウントは DOM を消すだけです。9 回の訪問後、<b>9 個のリスナー</b>と <b>9 個のタイマー</b>がまだ動いています。', 3800, 'v11-cnt'],
      [[2, 6], '忘れられたリスナーは、それぞれ古い地図の要素を指したままです: 決して解放されない 8 つの<b>切り離された</b>ツリーです。', 3800, 'v11-h2'],
      [[0], '証明の方法: 2 つの<b>ヒープスナップショット</b>を比べ、"Detached" で絞り込みます。保持パスを見れば、誰が持っているかが分かります。', 4000, 'v11-dev'],
      [[10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], '修正: addEventListener に AbortController の <b>signal</b> を渡し、interval の id を持っておき、両方を片付けます。', 4000, 'v11-cut'],
      [[15, 16, 17, 18, 19], '修正後、メモリは上下しますが、一日を通して<b>横ばい</b>です: リスナー 1、タイマー 1、切り離されたツリー 0。', 3800, 'v11-cnt'],
      [[22, 23], '直った状態を保つ: マウント・アンマウントのテストとコードレビューのルール。', 3600],
      [[9], '長く開いたままのページ(ダッシュボード、チャット、管理画面)では、小さなリークが本当の障害になります。', 3400]
    ])
  });

  /* ======================= 12. Japanese forms: yen, dates, full-width input ======================= */
  var ZIP12 = '\uFF11\uFF12\uFF13\uFF0D\uFF14\uFF15\uFF16\uFF17';
  var RE12 = /^\d{3}-\d{4}$/;
  var CLEAN12 = ZIP12.normalize('NFKC');
  var KANA12 = '\uFF76\uFF80\uFF76\uFF85'.normalize('NFKC');
  var PRICE12 = 1980, TAX12 = Math.floor(PRICE12 * 10 / 100), TOTAL12 = PRICE12 + TAX12;
  if (RE12.test(ZIP12) || CLEAN12 !== '123-4567' || !RE12.test(CLEAN12) || KANA12 !== '\u30AB\u30BF\u30AB\u30CA' ||
      TAX12 !== 198 || TOTAL12 !== 2178) throw new Error('japan-forms: data');
  var fmt12 = function (n) {
    try { return new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(n); } catch (e) { return '\uFFE5' + n; }
  };
  var D12 = new Date(2026, 11, 25);
  var date12 = function (loc, o) { try { return new Intl.DateTimeFormat(loc, o).format(D12); } catch (e) { return '2026/12/25'; } };
  var ERA12 = { x0: 30, y0: 1985, py: 740 / 45, heisei: [1989, 2019 + 4 / 12], reiwa: [2019 + 4 / 12, 2030] };
  var ex12 = function (y) { return Math.round(ERA12.x0 + (y - ERA12.y0) * ERA12.py); };
  if (2026 - 2019 + 1 !== 8) throw new Error('japan-forms: era');
  var C12 = { code: {
    zip: ZIP12, clean: CLEAN12, kanaIn: '\uFF76\uFF80\uFF76\uFF85', kana: KANA12,
    cp: [['1  →  U+0031', '\uFF11  →  U+FF11'], ['-  →  U+002D', '\uFF0D  →  U+FF0D']],
    nf: 'normalize("NFKC")', re: '/^\\d{3}-\\d{4}$/',
    yenIn: '1234567', yen: fmt12(1234567), price: [['price', fmt12(PRICE12)], ['tax 10%', fmt12(TAX12)], ['total', fmt12(TOTAL12)]],
    full: date12('ja-JP', { dateStyle: 'full' }),
    era: date12('ja-JP-u-ca-japanese', { era: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    zipLbl: '〒 '
  } };
  var R12 = function (a, k) {
    K.on(a, 'v12-tk', k === 0);
    K.on(a, 'v12-in', k <= 3);
    a.text(P + 'v12-inv', esc(k >= 3 ? C12.code.clean : C12.code.zip));
    K.tone(a, 'v12-in', k >= 3 ? 'green' : 'red');
    K.on(a, 'v12-ine', k <= 2);
    K.on(a, 'v12-ino', k === 3);
    K.on(a, 'v12-cp v12-n1', k === 1);
    K.on(a, 'v12-z0 v12-z1 v12-z2 v12-zw0 v12-zw1', k === 2 || k === 3);
    K.on(a, 'v12-k0 v12-k1 v12-k2 v12-kw0 v12-kw1', k === 2);
    K.on(a, 'v12-n3', k === 3);
    K.on(a, 'v12-y0 v12-y1 v12-yw v12-n4', k === 4);
    K.on(a, 'v12-px v12-n5', k === 5);
    K.on(a, 'v12-dt v12-n6 v12-e0 v12-e1 v12-em', k === 6);
    K.on(a, 'v12-res', k >= 7);
    K.on(a, 'v12-moral', k === 8);
  };
  S.push({
    level: 'pro', id: 'japan-forms', title: '日本のユーザー向けのフォーム', pillar: '日本', file: 'checkout.js',
    tag: '日本のユーザーはよく<b>全角</b>文字を入力し、価格は整数の<b>円</b>で、日付には<b>和暦</b>を使うこともあります。normalize() と Intl で 3 つとも扱えます。',
    code: [
      '// Komorebi Mart · fictional · checkout',
      'const zip = "１２３－４５６７"; // from an IME',
      '/^\\d{3}-\\d{4}$/.test(zip);    // false',
      '',
      'const clean = zip.normalize("NFKC");',
      'clean;                        // "123-4567"',
      '/^\\d{3}-\\d{4}$/.test(clean);  // true',
      '"ｶﾀｶﾅ".normalize("NFKC");     // "カタカナ"',
      '',
      'const yen = new Intl.NumberFormat("ja-JP",',
      '  { style: "currency", currency: "JPY" });',
      'yen.format(1234567);          // "￥1,234,567"',
      '',
      'const price = 1980;           // before tax',
      'const tax = Math.floor(price * 10 / 100);',
      'yen.format(price + tax);      // "￥2,178"',
      '',
      'const d = new Date(2026, 11, 25);',
      'new Intl.DateTimeFormat("ja-JP",',
      '  { dateStyle: "full" }).format(d);',
      '// "2026年12月25日金曜日"',
      'new Intl.DateTimeFormat("ja-JP-u-ca-japanese",',
      '  { era: "long", year: "numeric",',
      '    month: "long", day: "numeric" }).format(d);',
      '// "令和8年12月25日"'
    ].join('\n'),
    html: K.svg(K.wire('v12-zw0', 'M 152 150 L 196 150') + K.wire('v12-zw1', 'M 356 150 L 416 150') +
        K.wire('v12-kw0', 'M 76 210 L 196 210') + K.wire('v12-kw1', 'M 356 210 L 416 210') + K.wire('v12-yw', 'M 212 120 L 330 120')) +
      K.box('v12-tk', 20, 120, 760, '<div class="hd">チケット KM-77 ·「郵便番号がはじかれる」</div>' +
        K.field('v12-t0', '住所の入力で失敗する日本の注文', '18%') +
        K.field('v12-t1', '失敗に共通するパターン', '日本語 IME で入力') +
        '<div class="tjavascript-sub">Komorebi Mart は日本で開店する架空のお店です。</div>', 'red') +
      K.plain('v12-in', 20, 20, esc(C12.code.zipLbl) + '<span id="' + P + 'v12-inv"></span>' +
        '<small id="' + P + 'v12-ine">郵便番号が正しくありません</small><small id="' + P + 'v12-ino">OK · 123-4567 で保存</small>', { w: 300, cls: 'tjavascript-input red' }) +
      K.box('v12-cp', 20, 120, 420, '<div class="tjavascript-hd">見た目は同じ、文字は別</div>' +
        C12.code.cp.map(function (r, i) { return K.field('v12-c' + i, esc(r[0]), esc(r[1])); }).join(''), 'amber') +
      K.note('v12-n1', 460, 120, 320, '<b>\\d</b> が一致するのは ASCII の数字 0〜9 だけです。IME からの全角数字は別の文字なので、パターンに一致しません。', 'red') +
      K.chip('v12-z0', 20, 134, esc(C12.code.zip), 'red') + K.chip('v12-z1', 200, 134, esc(C12.code.nf), 'purple') + K.chip('v12-z2', 420, 134, esc(C12.code.clean), 'green') +
      K.chip('v12-k0', 20, 194, esc(C12.code.kanaIn), 'amber') + K.chip('v12-k1', 200, 194, esc(C12.code.nf), 'purple') + K.chip('v12-k2', 420, 194, esc(C12.code.kana), 'green') +
      K.note('v12-n3', 20, 250, 760, '入力欄からフォーカスが外れたときと、サーバーでもう一度正規化し、検証して<b>きれいな</b>値を保存します。ユーザーが意図したものをはじいてはいけません。', 'green') +
      K.chip('v12-y0', 120, 104, esc(C12.code.yenIn), 'gray') + K.chip('v12-y1', 336, 104, esc(C12.code.yen), 'green') +
      K.note('v12-n4', 20, 170, 760, '円には<b>小数がなく</b>、Intl はそれを知っています。ja-JP では記号は全角の <b>￥</b>、en-US では ¥ です。', 'blue') +
      K.box('v12-px', 20, 30, 380, '<div class="tjavascript-hd">円は整数で、浮動小数点は使わない</div>' +
        C12.code.price.map(function (r, i) { return K.field('v12-p' + i, esc(r[0]), esc(r[1])); }).join(''), 'blue') +
      K.note('v12-n5', 420, 30, 360, '日本の消費税の標準税率は 10% です(食品など一部の品目には 8% の軽減税率が適用されます)。1 円未満の端数をどう丸めるかはビジネスのルールです。ここでの内容は学習用なので、<b>公式の情報を確認してください</b>。', 'amber') +
      K.box('v12-dt', 20, 30, 460, '<div class="tjavascript-hd">1 つの日付、2 つの日本の書式</div>' +
        K.field('v12-d0', 'dateStyle: full', esc(C12.code.full)) + K.field('v12-d1', '和暦', esc(C12.code.era)), 'purple') +
      K.plain('v12-e0', ex12(ERA12.heisei[0]), 190, '平成 · 1989–2019', { cls: 'tjavascript-bar gray', style: 'width:' + (ex12(ERA12.heisei[1]) - ex12(ERA12.heisei[0])) + 'px;' }) +
      K.plain('v12-e1', ex12(ERA12.reiwa[0]), 190, '令和 · 2019–', { cls: 'tjavascript-bar purple', style: 'width:' + (ex12(ERA12.reiwa[1]) - ex12(ERA12.reiwa[0])) + 'px;' }) +
      K.chip('v12-em', ex12(2026) - 120, 230, '▲ 2026 = 令和 8 年', 'purple') +
      K.note('v12-n6', 500, 30, 280, '日本の多くのフォームや書類は<b>和暦の年</b>を表示します(令和 8 年 = 2026 年)。Intl が変換してくれるので、和暦の計算を自分で書いてはいけません。', 'purple') +
      K.box('v12-res', 20, 30, 760, '<div class="hd">リリース後(架空の数字)</div>' +
        K.field('v12-r0', '住所の入力で失敗する注文', '18% → 0.3%') +
        K.field('v12-r1', 'チェックリスト', '正規化 · 整数の円 · Intl の日付') +
        '<div class="tjavascript-sub">同じヘルパーを商品の検索ボックスでも使うようになり、"ｶﾒﾗ" で "カメラ" が見つかります。</div>', 'green') +
      K.moral('v12-moral', '入ってくるものは正規化し、出ていくものは整形する'),
    steps: K.steps(R12, [
      [[0, 1], '架空のお店が日本で開店し、注文のほぼ 5 件に 1 件が郵便番号で失敗しています。', 3600, 'v12-tk'],
      [[1, 2], 'ユーザーは<b>全角</b>の数字と全角のダッシュを入力しました。見た目は正しくても、別の文字です。', 3800, 'v12-cp'],
      [[4, 5, 7], '<b>normalize("NFKC")</b> は全角の英数字を ASCII に、半角カタカナを通常のカタカナにそろえます。', 4000, 'v12-z2'],
      [[6], '正規化した値を検証します: 同じパターンが今度は通り、注文が完了します。', 3400, 'v12-in'],
      [[9, 10, 11], 'ja-JP と JPY を指定した <b>Intl.NumberFormat</b> は、円記号とカンマを付け、小数は付けません。', 3600, 'v12-y1'],
      [[13, 14, 15], 'お金は整数の円で持ち、整数で計算します: 1980 + 198 = <b>2178</b>。', 3800, 'v12-px'],
      [[17, 18, 19, 20, 21, 22, 23, 24], '<b>Intl.DateTimeFormat</b> は日本語の完全な日付を書き、和暦カレンダーを使えば<b>和暦</b>の年も書けます。', 4000, 'v12-dt'],
      [[4, 9, 21], '3 つの小さなヘルパーで、失敗する注文は 18% から 0.3% に減りました。', 3400, 'v12-res'],
      [[4, 11], '最初から日本向けに作る: 入力は正規化し、円は整数で持ち、出力の整形は Intl に任せる。', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'search-race': {
      facts: [['競合状態(レースコンディション)', 'どの非同期処理が先に終わるかで結果が変わること'],
        ['デバウンス', '呼び出しが一定時間止まってから一度だけ実行する(入力しながらの検索に向く)'],
        ['スロットル', '一定時間に最大 1 回だけ実行する(スクロールやリサイズに向く)'],
        ['AbortController', 'fetch をキャンセルする。Promise は AbortError で reject される']],
      pitfalls: ['デバウンスで競合がなくなったと思うこと: 遅いリクエストはまだ最後に届くことがあります。',
        '想定どおりの意図したキャンセルである AbortError に、エラーのトーストを出すこと。',
        'URL を単純な文字列連結で作ること: クエリは encodeURIComponent でエンコードします。'],
      uses: ['入力しながら API を呼ぶ検索ボックス、オートコンプリート、フィルター。',
        '新しいリクエストが古いリクエストを置き換えるべき画面(タブ、ページ送り)。'],
      interview: [{ q: 'デバウンスとスロットルの違いは?', a: 'デバウンスは呼び出しが N ms 止まるまで待ってから一度だけ実行します。スロットルは呼び出しが続く間、N ms に最大 1 回実行します。' },
        { q: '古いレスポンスが新しいものを上書きしないようにするには?', a: '前のリクエストを AbortController で中止するか、各リクエストに印を付けて最新でないレスポンスを無視します。' }]
    },
    'leak-incident': {
      facts: [['ガベージコレクション', '到達できるものが何も指さなくなったときにメモリが解放される'],
        ['切り離された DOM ツリー', 'ページから外されたのに、JavaScript からまだ参照されている要素'],
        ['保持パス', 'ヒープスナップショットで、オブジェクトを生かしている参照のつながり'],
        ['signal オプション', 'addEventListener(type, fn, { signal }) は、シグナルが中止されるとリスナーを削除する']],
      pitfalls: ['マウントのたびに window や document にリスナーを追加し、削除しないこと。',
        '対になるクリーンアップのない setInterval や WebSocket の購読。',
        '永遠に増え続ける Map のキャッシュ。サイズの上限を設けるか、オブジェクトをキーにした WeakMap を使います。'],
      uses: ['何時間も開いたままのシングルページアプリやダッシュボード。',
        'UI フレームワークのクリーンアップ関数(たとえば React の effect のクリーンアップ)も同じルールに従います。'],
      interview: [{ q: 'Web アプリのメモリリークはどうやって見つけますか?', a: '再現し、操作を繰り返す前後でヒープスナップショットを取って比べ、増え続けるオブジェクトや切り離された DOM を探し、保持パスをたどります。' },
        { q: 'フロントエンドのコードでよくあるリークの原因を 2 つ挙げてください。', a: '削除されないイベントリスナーやタイマーと、もう不要なはずのオブジェクトへの長く生きる参照(クロージャ、キャッシュ、グローバル変数)です。' }]
    },
    'japan-forms': {
      facts: [['全角', 'ASCII の英数字の幅の広い形。日本語 IME からよく入力される'],
        ['NFKC', '互換文字をそろえる Unicode 正規化: 全角 → ASCII、半角カタカナ → カタカナ'],
        ['Intl.NumberFormat', 'ロケールに合わせた数値と金額。JPY には補助単位がない'],
        ['ja-JP-u-ca-japanese', 'Intl に和暦カレンダーを求めるロケールタグ']],
      pitfalls: ['全角の入力を正規化せずに拒否すること。',
        '円を浮動小数点数で持ち、1.1 を掛けること: 整数と明示的な丸めのルールを使います。',
        '改元の年を自分のコードにハードコードすること。Intl に任せましょう。'],
      uses: ['日本のお客さま向けの購入・登録フォーム(郵便番号、電話番号、フリガナ)。',
        '円の書式と、お客さまによっては和暦の日付が必要な請求書や領収書。'],
      interview: [{ q: '日本のユーザーが郵便番号を全角数字で入力しました。どうしますか?', a: 'NFKC で正規化し(クライアントで、そしてサーバーでもう一度)、検証してから正規化した値を保存します。' },
        { q: '日本向けに ¥1,234,567 を整形するには?', a: 'new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" }).format(1234567) で、小数のない "￥1,234,567" になります。' }]
    }
  });
})();
