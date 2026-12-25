/* Time & Energy Management track: Advanced lessons (level 'adv').
 * Lessons: WIP limits and Little's Law, working in focus/recovery cycles, and guarding capacity (meeting load).
 * Stage is 800 x 450 px; the right panel is a NOTES panel. Steps point at note lines by fixed keys.
 * Every step calls R(a, k), which paints the whole picture for step k (deep links match playback).
 * Every class and id starts with tem3- (CSS: advanced.css). Numbers come from fixed data, checked in code.
 * People, companies and figures are fictional examples; meeting costs are example prices. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* F('Saved <b>{0} h</b>', 5): one translatable sentence with numbered slots */
  var F = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function (list) {
        return (list || []).map(function (key) {
          var i = keys.indexOf(key);
          if (i < 0) throw new Error(name + ': note key not found: ' + key);
          return i;
        });
      }
    };
  };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* vis(k, [[from, 'ids'], [from, 'ids', to]]) -> the ids visible at step k */
  var vis = function (k, map) {
    return map.filter(function (m) { return k >= m[0] && (m[2] === undefined || k <= m[2]); }).map(function (m) { return m[1]; }).join(' ');
  };
  var build = function (o) {
    var all = o.ids.split(/\s+/).filter(Boolean);
    var paint = function (a, shown) {
      var on = shown.split(/\s+/).filter(Boolean);
      var off = all.filter(function (x) { return on.indexOf(x) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
    return {
      level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.N.code, html: o.html,
      steps: o.steps.map(function (s, k) {
        return {
          line: o.N.at(s.l), say: s.say, wait: s.w || 3400,
          run: function (a) { o.R(a, k, paint); if (s.fx) s.fx(a); }
        };
      })
    };
  };
  var S = [];

  /* ======================= 7. Fewer Things at Once (WIP limits, Little's Law) ======================= */
  (function () {
    var ITEMS = ['予算表', '求人票', 'Q3の資料', 'APIドキュメント', '業者との契約', 'チームアンケート', 'バグの仕分け', '新人向けガイド'];
    var NEWREQ = '価格の更新';
    var DONE_5D = 10, DAYS = 5, LIMIT = 3;
    var TP = DONE_5D / DAYS;
    var LT0 = ITEMS.length / TP, LT1 = LIMIT / TP;
    if (TP !== 2 || LT0 !== 4 || LT1 !== 1.5 || ITEMS.length !== 8) throw new Error('te-wip-limits: data drifted');
    var COLX = [24, 186, 348], CW = 150, CY0 = 74, RH = 34;
    var cardAt = function (col, row) { return [COLX[col] + 6, CY0 + row * RH]; };
    /* where item i sits at step k: column + row */
    var place = function (i, k) {
      if (k < 5) return [1, i];
      if (k < 7) return i < LIMIT ? [1, i] : [0, i - LIMIT];
      if (i === 0) return [2, 5];              /* finished: joins Done */
      if (i < LIMIT) return [1, i - 1];
      if (i === LIMIT) return [1, LIMIT - 1];  /* pulled from Ready into the free slot */
      return [0, i - LIMIT - 1];
    };
    var html = '';
    ['待ち', '作業中', '完了'].forEach(function (c, j) {
      html += I('tem3-w-c' + j, COLX[j], 16, '<div class="hd" id="tem3-w-ch' + j + '">' + c + '</div>', { w: CW, h: 344, cls: 'card gray tem3-col hidden' });
    });
    ITEMS.forEach(function (t, i) { var p = cardAt(1, i); html += I('tem3-w-i' + i, p[0], p[1], t, { w: CW - 12, cls: 'tem3-card hidden' }); });
    for (var d = 0; d < DONE_5D; d++) html += I('tem3-w-d' + d, COLX[2] + 6 + (d % 2) * 70, CY0 + Math.floor(d / 2) * RH, '✓', { w: 64, cls: 'tem3-done hidden' });
    var D_IDS = []; for (var dd = 0; dd < DONE_5D; dd++) D_IDS.push('tem3-w-d' + dd); D_IDS = D_IDS.join(' ');
    var I_IDS = ITEMS.map(function (t, i) { return 'tem3-w-i' + i; }).join(' ');
    var ids = 'tem3-w-c0 tem3-w-c1 tem3-w-c2 tem3-w-new tem3-w-busy tem3-w-tp tem3-w-law tem3-w-wait tem3-w-loops tem3-w-pull tem3-w-note tem3-w-moral ' + I_IDS + ' ' + D_IDS;

    var N = notes('te-wip-limits', [
      ['h', '# 同時に抱える数を減らす'],
      ['h2', '始めるのは簡単。大事なのは終えること'],
      ['', ''],
      ['l', '# リトルの法則（待ち行列理論より）'],
      ['l1', '- リードタイム ＝ 仕掛かり中の数 ÷ スループット'],
      ['l2', '- 安定した期間の平均について成り立つ'],
      ['l3', '- スループット：1日に終える件数'],
      ['', ''],
      ['w', '# WIP上限を決める'],
      ['w1', '- WIP＝仕掛かり中の仕事：始めたが、終わっていないもの'],
      ['w2', '- 上限を決める（例：同時に3件まで）'],
      ['w3', '- 枠が空いたときだけ、次の仕事を引き込む'],
      ['', ''],
      ['y', '# なぜ効くのか'],
      ['y1', '- 1件ずつが早く終わり、成果が早く届く'],
      ['y2', '- 待ち行列は変えられる：いつでも並べ替えられる'],
      ['y3', '- 気がかりが減り、切り替えも減る']
    ]);

    S.push(build({
      level: 'adv', id: 'te-wip-limits', title: '同時に抱える数を減らす', pillar: 'フロー', file: 'wip-limits.md',
      tag: '同じ処理量なら、<b>仕掛かりを減らす</b>ほど1件ずつが早く終わります。これがリトルの法則です。',
      N: N, ids: ids,
      html: html +
        I('tem3-w-new', COLX[0] + 6, CY0, '✚ ' + NEWREQ, { w: CW - 12, cls: 'tem3-card amber hidden' }) +
        I('tem3-w-busy', 518, 16, '<div class="hd">金曜日のダイチ</div><div class="tem3-small">「一週間がんばったのに、なぜ何も終わっていないんだろう？」</div>', { w: 262, cls: 'card amber hidden' }) +
        I('tem3-w-tp', 518, 16, F('<div class="hd">スループット</div>{1}日で{0}件完了 ＝ <b>1日{2}件</b>', DONE_5D, DAYS, TP), { w: 262, cls: 'card green tem3-small hidden' }) +
        I('tem3-w-law', 518, 108, '<div class="hd">リトルの法則</div><div class="tem3-small">リードタイム ＝ WIP ÷ スループット</div><b class="tem3-big" id="tem3-w-lv"></b>', { w: 262, cls: 'card purple hidden' }) +
        I('tem3-w-wait', 518, 236, F('新しい依頼は{0}件の後ろで待つ：約<b>{1}日</b>', ITEMS.length, LT0), { w: 262, cls: 'card red tem3-small hidden' }) +
        I('tem3-w-loops', 518, 236, F('頭の中に<b>{0}個の気がかり</b>。毎日、全部に少しずつ手をつけています。', ITEMS.length), { w: 262, cls: 'card red tem3-small hidden' }) +
        I('tem3-w-pull', 518, 236, '<b>プルのルール：</b>1件終えたら次を始める。始めるのをやめて、終わらせよう。', { w: 262, cls: 'card green tem3-small hidden' }) +
        I('tem3-w-note', 518, 236, '待ち行列は残りますが、1件ずつが<b>早く終わり</b>、待ち行列はいつでも並べ替えられます。', { w: 262, cls: 'card blue tem3-small hidden' }) +
        moral('tem3-w-moral', '始めるより、終わらせよう'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, 'tem3-w-c0 tem3-w-c1 tem3-w-c2 ' + I_IDS], [0, 'tem3-w-busy', 0], [1, D_IDS + ' tem3-w-tp'], [2, 'tem3-w-law'], [3, 'tem3-w-new tem3-w-wait', 3],
          [4, 'tem3-w-loops', 4], [7, 'tem3-w-pull', 7], [8, 'tem3-w-note'], [9, 'tem3-w-moral']]));
        ITEMS.forEach(function (t, i) {
          var p = place(i, k), xy = cardAt(p[0], p[1]);
          if (p[0] === 2) xy = [COLX[2] + 6, CY0 + p[1] * RH];
          a.move('tem3-w-i' + i, xy[0], xy[1]);
          tone(a, 'tem3-w-i' + i, p[0] === 1 ? (k >= 5 ? 'green' : 'blue') : p[0] === 2 ? 'gray' : null);
        });
        a.text('tem3-w-ch1', k >= 5 ? F('作業中（上限{0}）', LIMIT) : '作業中');
        a.text('tem3-w-lv', k >= 5 ? F('{0} ÷ {1} ＝ {2}日', LIMIT, TP, LT1) : F('{0} ÷ {1} ＝ {2}日', ITEMS.length, TP, LT0));
        tone(a, 'tem3-w-c1', k >= 5 ? 'green' : k >= 4 && k < 5 ? 'red' : 'gray');
      },
      steps: [
        { l: ['h', 'h2'], say: F('ダイチは<b>{0}件を同時に進めて</b>います。一週間がんばっても、何も終わらない気がします。', ITEMS.length) },
        { l: ['l3'], say: F('この{0}日で終えたのは{1}件。<b>スループット</b>は1日{2}件です。', DAYS, DONE_5D, TP) },
        { l: ['l', 'l1', 'l2'], say: F('<b>リトルの法則</b>：平均リードタイム ＝ 仕掛かり数 ÷ スループット。{0} ÷ {1} ＝ 1件あたり<b>{2}日</b>です。', ITEMS.length, TP, LT0), w: 4000 },
        { l: ['l1'], say: F('新しい依頼は列の最後に並びます。小さな依頼でも約<b>{0}日</b>かかります。', LT0) },
        { l: ['y3'], say: 'しかも8つの気がかりは注意力を奪います。毎日それぞれを手に取っては置く。<b>切り替え</b>だらけです。' },
        { l: ['w', 'w1', 'w2'], say: F('<b>WIP上限を{0}</b>に設定します。5件は「待ち」に戻します。未着手ですが、忘れてはいません。', LIMIT) },
        { l: ['l1', 'y1'], say: F('スループットは同じでも計算が変わります：{0} ÷ {1} ＝ 着手から完了まで<b>{2}日</b>。', LIMIT, TP, LT1) },
        { l: ['w3'], say: '1件終わって枠が空いたので、次の1件を<b>引き込み</b>ます。3件を超えることはありません。' },
        { l: ['y2'], say: '待ち行列は消えませんが、1件ずつが<b>早く終わり</b>、優先度が変われば待ちの仕事を並べ替えられます。', w: 4000 },
        { l: [], say: '<b>始めるのをやめて</b>、終わらせよう。' }
      ]
    }));
  })();

  /* ======================= 8. Work in Cycles (focus + recovery) ======================= */
  (function () {
    var T = [0, 30, 60, 90, 120, 150, 180, 210, 240]; /* minutes after 9:00 */
    var GRIND = [8, 8, 7, 6, 5, 4, 4, 3, 3];        /* Asha's energy log, no breaks */
    var CYCLE = [8, 7, 8, 7, 8, 7, 8, 7, 7];        /* her log on a day with cycles */
    var ERR_G = [1, 2, 4, 5], ERR_C = [1, 1, 0, 1]; /* mistakes found later, per hour */
    var FOC = 25, BRK = 5, LONG = 20;
    /* the cycle plan: 4 x (25 + 5), a long break, then 3 x (25 + 5) */
    var PLAN = [];
    for (var i = 0; i < 4; i++) PLAN.push(['f', FOC], ['b', BRK]);
    PLAN.push(['l', LONG]);
    for (var j = 0; j < 3; j++) PLAN.push(['f', FOC], ['b', BRK]);
    var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
    var FMIN = sum(PLAN.filter(function (p) { return p[0] === 'f'; }).map(function (p) { return p[1]; }));
    var TOTAL = sum(PLAN.map(function (p) { return p[1]; }));
    var EG = sum(ERR_G), EC = sum(ERR_C);
    if (FMIN !== 175 || TOTAL !== 230 || EG !== 12 || EC !== 3 || T.length !== GRIND.length) throw new Error('te-work-cycles: data drifted');
    /* chart: svg 460 x 200 inside a card at (16, 16) */
    var X0 = 36, PXM = 1.7, Y0 = 180, DY = 18;
    var px = function (m) { return X0 + m * PXM; };
    var py = function (e) { return Y0 - e * DY; };
    var line = function (vals) { return vals.map(function (v, k) { return (k ? 'L' : 'M') + px(T[k]) + ' ' + py(v); }).join(' '); };
    var ax = '';
    [0, 60, 120, 180, 240].forEach(function (m) { ax += '<text class="tem3-ax" x="' + px(m) + '" y="198">' + (9 + m / 60) + ':00</text>'; });
    var chart = '<svg class="tem3-svg" width="460" height="204" viewBox="0 0 460 204" aria-hidden="true"><line class="tem3-base" x1="30" y1="' + Y0 + '" x2="450" y2="' + Y0 + '"/>' + ax +
      '<path id="tem3-c-g" class="tem3-ln tem3-red" d="' + line(GRIND) + '" pathLength="1"/>' +
      '<path id="tem3-c-c" class="tem3-ln tem3-green" d="' + line(CYCLE) + '" pathLength="1"/></svg>';
    /* schedule strips (stage coords) */
    var SX = 16 + 14 + X0, SY0 = 292, SY1 = 342;
    var strip = I('tem3-c-s0', SX, SY0, F('休憩なし · {0}分', 240), { w: Math.round(240 * PXM), h: 30, cls: 'tem3-seg red hidden' });
    var t = 0, segIds = [];
    PLAN.forEach(function (p, k) {
      var id = 'tem3-c-p' + k;
      segIds.push(id);
      strip += I(id, SX + Math.round(t * PXM), SY1, '', { w: Math.round(p[1] * PXM) - 2, h: 30, cls: 'tem3-seg ' + (p[0] === 'f' ? 'green' : p[0] === 'l' ? 'blue tem3-brk' : 'gray tem3-brk') + ' hidden' });
      t += p[1];
    });
    var first = segIds.slice(0, 9).join(' '), all = segIds.join(' ');
    var errBars = function (id, vals, cls) {
      return '<div class="tem3-err" id="' + id + '">' + vals.map(function (v) { return '<i class="' + cls + '" style="height:' + v * 9 + 'px"></i>'; }).join('') + '</div>';
    };
    var R2 = 30, CIRC = 2 * Math.PI * R2;
    var ring = '<svg width="80" height="80" viewBox="0 0 80 80" aria-hidden="true"><circle class="tem3-rbg" cx="40" cy="40" r="' + R2 + '"/>' +
      '<circle id="tem3-c-arc" class="tem3-arc" cx="40" cy="40" r="' + R2 + '" style="stroke-dasharray:' + CIRC.toFixed(1) + ';stroke-dashoffset:' + CIRC.toFixed(1) + '"/></svg>';
    var ids = 'tem3-c-chart tem3-c-s0 tem3-c-l0 tem3-c-l1 tem3-c-eg tem3-c-ec tem3-c-ring tem3-c-var tem3-c-moral ' + all;

    var N = notes('te-work-cycles', [
      ['h', '# サイクルで働く'],
      ['h2', '集中力は筋肉と同じ：使ったら回復させる'],
      ['', ''],
      ['g', '# 休まず続ける長時間作業'],
      ['g1', '- 休まず何時間も続けると、はかどった気がする'],
      ['g2', '- エネルギーと正確さが落ち、後半にミスが増える'],
      ['', ''],
      ['p', '# ポモドーロ・テクニック（フランチェスコ・シリロ）'],
      ['p1', '- 25分集中したら、5分休憩'],
      ['p2', '- 4回ごとに長めの休憩（15〜30分）'],
      ['', ''],
      ['v', '# 仕事に合わせてサイクルを選ぶ'],
      ['v1', '- ディープワーク：50/10や90/20を試す'],
      ['v2', '- 休憩とは、体を動かす・水を飲む・画面から目を離すこと'],
      ['v3', '- フィードを眺めるのは、頭の休憩にならない'],
      ['', ''],
      ['t', '# トレードオフ'],
      ['t1', '- 机に向かう時間は減るが、質の高い時間になる']
    ]);

    S.push(build({
      level: 'adv', id: 'te-work-cycles', title: 'サイクルで働く', pillar: 'リズム', file: 'work-cycles.md',
      tag: '<b>集中と本当の回復</b>を交互に。机に向かう時間は減っても、質は上がります。',
      N: N, ids: ids,
      html:
        I('tem3-c-chart', 16, 16, '<div class="hd">アシャのエネルギー 9:00–13:00（1–10）</div>' + chart, { w: 490, cls: 'card gray hidden' }) +
        I('tem3-c-l0', SX, SY0 - 18, '1日目：休みなし', { cls: 'tem3-rl hidden' }) +
        I('tem3-c-l1', SX, SY1 - 18, F('2日目：サイクル · 集中 {0}／{1}分', FMIN, 240), { cls: 'tem3-rl hidden' }) + strip +
        I('tem3-c-eg', 530, 44, '<div class="hd">1時間あたりのミス</div>' + errBars('tem3-c-egb', ERR_G, 'tem3-r') + F('<div class="tem3-small">休みなし：<b>{0}</b></div>', EG), { w: 120, cls: 'card red hidden' }) +
        I('tem3-c-ec', 660, 44, '<div class="hd">サイクルあり</div>' + errBars('tem3-c-ecb', ERR_C, 'tem3-g') + F('<div class="tem3-small">サイクル：<b>{0}</b></div>', EC), { w: 120, cls: 'card green hidden' }) +
        I('tem3-c-ring', 530, 214, ring + '<div class="tem3-rt"><b id="tem3-c-rv"></b><span id="tem3-c-tom"></span></div>', { w: 250, cls: 'card purple tem3-ringc hidden' }) +
        I('tem3-c-var', 530, 214, '<div class="hd">仕事に合わせてサイクルを選ぶ</div><div class="tem3-small">ディープワーク：50/10や90/20<br>休憩＝動く・水・目を離す<br>フィードは休憩ではない</div>',
          { w: 250, cls: 'card blue hidden' }) +
        moral('tem3-c-moral', 'サイクルで働く：集中したら、しっかり休む'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, 'tem3-c-chart tem3-c-s0 tem3-c-l0'], [1, 'tem3-c-eg'], [2, 'tem3-c-ring', 7], [3, 'tem3-c-l1'], [3, segIds.slice(0, 2).join(' '), 3],
          [4, first, 4], [5, all], [7, 'tem3-c-ec'], [8, 'tem3-c-var'], [9, 'tem3-c-moral']]));
        a.rm('tem3-c-g', 'tem3-drawn'); a.add('tem3-c-g', 'tem3-drawn');
        a.rm('tem3-c-c', 'tem3-drawn'); if (k >= 6) a.add('tem3-c-c', 'tem3-drawn');
        a.css('tem3-c-arc', 'stroke-dashoffset', (k >= 3 ? 0 : CIRC).toFixed(1));
        var tom = k >= 5 ? 7 : k >= 4 ? 4 : k >= 3 ? 1 : 0;
        a.text('tem3-c-rv', k >= 3 ? FOC + ' + ' + BRK + ' 分' : FOC + ' 分');
        a.text('tem3-c-tom', tom ? new Array(tom + 1).join('●') + ' ' + F('{0}ラウンド', tom) : F('{0}ラウンド', 0));
      },
      steps: [
        { l: ['h', 'g', 'g1'], say: '1日目、アシャは9:00から13:00まで<b>休憩なし</b>で働きます。自分で記録したエネルギーは8から3へ下がります。' },
        { l: ['g2'], say: F('後で見つかったミスも一緒に増えます。最後の1時間に{0}件、合計<b>{1}件</b>です。', ERR_G[3], EG) },
        { l: ['h2', 'p'], say: '2日目は<b>サイクル</b>を試します。集中したら本当の休憩をとる。その代表がポモドーロ・テクニックです。', w: 3800 },
        { l: ['p1'], say: F('1つの仕事に<b>{0}分</b>集中し、{1}分休憩。これで1ラウンドです。', FOC, BRK) },
        { l: ['p2'], say: F('4ラウンドごとに<b>長めの休憩</b>をとります。ここでは{0}分です。', LONG) },
        { l: ['t', 't1'], say: F('午前中に7ラウンド入ります。集中時間は{1}分ではなく<b>{0}分</b>。机に向かう時間は減ります。', FMIN, 240), w: 3800 },
        { l: ['t1'], say: 'それでもエネルギーは午前中ずっと7〜8を保ちます。疲れ切る前に、休憩で<b>充電</b>できるからです。' },
        { l: ['t1'], say: F('ミスは{0}件から<b>{1}件</b>に減ります。時間は少なくても、質の高い時間です。', EG, EC) },
        { l: ['v', 'v1', 'v2', 'v3'], say: '仕事に合わせてサイクルを選びます。ディープワークには<b>50/10や90/20</b>のような長めのラウンドを。休憩はスクロールではなく、体を動かすことです。', w: 4000 },
        { l: [], say: '<b>サイクル</b>で働く：集中したら、しっかり休む。' }
      ]
    }));
  })();

  /* ======================= 9. Guard Your Capacity (meeting load, saying no) ======================= */
  (function () {
    /* [meeting, hours a week, people, decision, hours after] */
    var M = [
      ['スプリント計画', 2, 8, 'keep', 2],
      ['定例の進捗会議', 2, 10, 'async', 0],
      ['アーキテクチャレビュー', 2, 6, 'keep', 2],
      ['業者との定例（議題なし）', 1, 5, 'decline', 0],
      ['顧客との週次会議', 2, 6, 'shorten', 1],
      ['部門横断の調整会議', 3, 12, 'delegate', 0],
      ['部下4人との1on1', 4, 2, 'keep', 4],
      ['デザインレビュー', 2, 7, 'shorten', 1]
    ];
    var FOCUS = 20, REACT = 6, CAP = 40, RATE = 6000; /* example cost per person-hour, yen */
    var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
    var MB = sum(M.map(function (m) { return m[1]; })), MA = sum(M.map(function (m) { return m[4]; }));
    var OVER = MB + FOCUS + REACT - CAP, SLACK = CAP - (MA + FOCUS + REACT);
    var STATUS_COST = M[1][1] * M[1][2] * RATE;
    if (MB !== 18 || MA !== 10 || OVER !== 4 || SLACK !== 4 || STATUS_COST !== 120000) throw new Error('te-capacity: data drifted');
    var yen = function (n) { return '¥' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
    var DEC = { keep: ['継続', 'gray'], async: ['文書で報告', 'blue'], decline: ['議題を依頼', 'red'], shorten: ['一部だけ参加', 'amber'], delegate: ['任せる', 'purple'] };
    var STEP = { keep: 99, decline: 2, async: 3, shorten: 4, delegate: 5 };
    var BX = 40, PXH = 16, BY = 44;
    var seg = function (id, from, h, cls, label) { return I(id, BX + from * PXH, BY, label, { w: h * PXH - 2, h: 34, cls: 'tem3-cap ' + cls }); };
    var rows = M.map(function (m, i) {
      return '<div class="tem3-mr" id="tem3-k-m' + i + '"><span>' + m[0] + '</span><b id="tem3-k-h' + i + '"></b><i>' + F('{0}人', m[2]) + '</i><em id="tem3-k-d' + i + '"></em></div>';
    }).join('');
    var ids = 'tem3-k-bar tem3-k-cap tem3-k-list tem3-k-r1 tem3-k-r2 tem3-k-r3 tem3-k-r4 tem3-k-cost tem3-k-sum tem3-k-no tem3-k-yes tem3-k-moral';

    var N = notes('te-capacity', [
      ['h', '# 自分のキャパシティを守る'],
      ['h2', '「はい」と言うたびに、もうない時間を使っている'],
      ['', ''],
      ['c', '# 負荷を見える化する'],
      ['c1', '- キャパシティ：本当に使える時間'],
      ['c2', '- 会議＋集中作業＋突発対応が収まらなければならない'],
      ['', ''],
      ['r', '# 会議の4つのルール'],
      ['r1', '- 議題がなければ会議もない：まず議題を頼む'],
      ['r2', '- 情報共有だけ → 文書で報告'],
      ['r3', '- 一部だけ必要 → その部分だけ参加'],
      ['r4', '- 他の人でもよい → 任せて、メモを共有してもらう'],
      ['', ''],
      ['n', '# 上手に断る'],
      ['n1', '- 「できません、でも…」：できることを提案する'],
      ['n2', '- 何を守るためか、理由を伝える'],
      ['n3', '- これに「はい」は、何か別のことに「いいえ」']
    ]);

    S.push(build({
      level: 'adv', id: 'te-capacity', title: '自分のキャパシティを守る', pillar: '境界線', file: 'capacity.md',
      tag: '会議・集中作業・突発対応は、本当に使える時間に収める必要があります。<b>会議の負荷を減らし</b>、上手に断りましょう。',
      N: N, ids: ids,
      html:
        I('tem3-k-bar', 0, 0, '<div id="tem3-k-mt"></div>' + seg('tem3-k-sm', 0, MB, 'amber', '') + seg('tem3-k-sf', MB, FOCUS, 'purple', F('集中 {0} h', FOCUS)) +
          seg('tem3-k-sr', MB + FOCUS, REACT, 'blue', F('突発 {0} h', REACT)), { w: 800, h: 90, cls: 'tem3-barw hidden' }) +
        I('tem3-k-cap', BX + CAP * PXH - 1, BY - 4, F('{0} h', CAP), { w: 2, h: 42, cls: 'tem3-capl hidden' }) +
        I('tem3-k-list', 30, 104, '<div class="hd">ユウトの週次会議</div>' + rows, { w: 470, cls: 'card gray hidden' }) +
        I('tem3-k-r1', 520, 104, '<b>議題がなければ会議もない。</b>まず議題を頼みます。', { w: 260, cls: 'card red tem3-small hidden' }) +
        I('tem3-k-r2', 520, 104, '<b>情報共有だけ？</b>代わりに文書で報告します。', { w: 260, cls: 'card blue tem3-small hidden' }) +
        I('tem3-k-r3', 520, 104, '<b>一部だけ必要？</b>その部分だけ参加します。', { w: 260, cls: 'card amber tem3-small hidden' }) +
        I('tem3-k-r4', 520, 104, '<b>他の人でもよい？</b>任せて、メモを共有してもらいます。', { w: 260, cls: 'card purple tem3-small hidden' }) +
        I('tem3-k-cost', 520, 190, F('進捗会議：{0}人 × {1} h × {2} ＝ <b>週{3}</b>', M[1][2], M[1][1], yen(RATE), yen(STATUS_COST)) +
          '<div class="tem3-tiny">1人1時間あたりのコスト（例）</div>', { w: 260, cls: 'card blue tem3-small hidden' }) +
        I('tem3-k-sum', 520, 104, F('<div class="hd">ルール適用後</div>会議は週<b>{0} h → {1} h</b>、余裕{2} h', MB, MA, SLACK), { w: 260, cls: 'card green tem3-small hidden' }) +
        I('tem3-k-no', 520, 200, '<div class="hd">「できません、でも…」</div><div class="tem3-small">「木曜は参加できませんが、水曜までにコメントを送ります。」</div>', { w: 260, cls: 'card purple hidden' }) +
        I('tem3-k-yes', 520, 200, '<div class="hd">「はい」には代償がある</div><div class="tem3-small">毎週の会議が1時間増えれば、集中作業が1時間減ります。</div>', { w: 260, cls: 'card amber hidden' }) +
        moral('tem3-k-moral', 'キャパシティを守ろう：「はい」は別の何かへの「いいえ」'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, 'tem3-k-bar tem3-k-cap'], [1, 'tem3-k-list'], [2, 'tem3-k-r1', 2], [3, 'tem3-k-r2', 3], [3, 'tem3-k-cost', 3], [4, 'tem3-k-r3', 4], [5, 'tem3-k-r4', 5],
          [6, 'tem3-k-sum'], [7, 'tem3-k-no', 7], [8, 'tem3-k-yes'], [9, 'tem3-k-moral']]));
        var cut = function (m) { return k >= STEP[m[3]]; };
        var mh = sum(M.map(function (m) { return cut(m) ? m[4] : m[1]; }));
        a.css('tem3-k-sm', 'width', (mh * PXH - 2) + 'px'); a.text('tem3-k-sm', F('会議 {0} h', mh));
        a.move('tem3-k-sf', BX + mh * PXH, BY); a.move('tem3-k-sr', BX + (mh + FOCUS) * PXH, BY);
        var total = mh + FOCUS + REACT;
        a.text('tem3-k-mt', total > CAP ? F('ユウトの週：{1} hに対して<b>{0} h</b>の仕事 · <b>{2} hの残業</b>', total, CAP, total - CAP) : F('ユウトの週：{1} hに対して<b>{0} h</b>の仕事 · 余裕{2} h', total, CAP, CAP - total));
        tone(a, 'tem3-k-bar', total > CAP ? 'red' : 'green');
        M.forEach(function (m, i) {
          var done = cut(m);
          a.text('tem3-k-h' + i, done && m[4] !== m[1] ? m[1] + '→' + m[4] + ' h' : m[1] + ' h');
          a.text('tem3-k-d' + i, done || (k >= 6 && m[3] === 'keep') ? DEC[m[3]][0] : '');
          tone(a, 'tem3-k-m' + i, done ? DEC[m[3]][1] : null);
          a.rm('tem3-k-m' + i, 'tem3-now'); if (k === STEP[m[3]]) a.add('tem3-k-m' + i, 'tem3-now');
        });
      },
      steps: [
        { l: ['h', 'c', 'c1', 'c2'], say: F('テックリードのユウトの持ち時間は週{0}時間。会議に{1}時間、集中作業に{2}時間、突発対応に{3}時間必要で、<b>{4}時間オーバー</b>です。', CAP, MB, FOCUS, REACT, OVER), w: 4200 },
        { l: ['c2'], say: F('定例会議をすべて書き出すと、週<b>{0}時間</b>。本当に彼が必要な会議はどれでしょう？', MB) },
        { l: ['r', 'r1'], say: 'ルール1、<b>議題がなければ会議もない</b>：業者との定例には議題がありません。受ける前に議題を頼みます。' },
        { l: ['r2'], say: F('ルール2、<b>情報共有だけ</b>：進捗会議は文書での報告に変えます。毎週{0}人が{1}時間ずつ使っていた会議です。', M[1][2], M[1][1]), w: 3800 },
        { l: ['r3'], say: 'ルール3、<b>自分の部分だけ参加</b>：顧客との週次会議とデザインレビューは、半分だけ出ます。' },
        { l: ['r4'], say: 'ルール4、<b>任せる</b>：部門横断の会議にはチームメイトが出て、メモを共有します。その人の成長の機会にもなります。', w: 3800 },
        { l: ['c2'], say: F('会議は{0}時間から<b>{1}時間</b>に減りました。これで週に収まり、{2}時間の余裕もあります。', MB, MA, SLACK) },
        { l: ['n', 'n1', 'n2'], say: '上手な断り方：<b>「できません、でも…」</b>で、できることを提案し、何を守りたいのかを伝えます。' },
        { l: ['n3'], say: '「はい」には代償があります。毎週の会議が1時間増えれば、集中作業が<b>1時間減ります</b>。' },
        { l: [], say: 'キャパシティを守ろう：<b>「はい」</b>は別の何かへの「いいえ」です。' }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'te-wip-limits': {
      facts: [['WIP', '仕掛かり中の仕事：始めたが、まだ終わっていないもの'],
        ['スループット', '一定期間に終える件数'],
        ['リードタイム', '着手から完了までの時間'],
        ['リトルの法則', '平均リードタイム ＝ 平均WIP ÷ 平均スループット（安定したシステムの場合）']],
      pitfalls: ['WIP上限を決めたのに、「今回だけ」とこっそり破ること。',
        '止まっている仕事を仕掛かりに数えないこと。注意力はやはり奪われます。',
        '上限だけでバックログが減ると期待すること。速くなるのは1件ずつで、待ち行列全体ではありません。'],
      uses: ['「作業中」の列に上限をつけた個人用カンバンボード。',
        'レビューやテストが滞らないよう、1人あたりの仕掛かりを制限するチーム。'],
      interview: [{ q: 'なぜ仕掛かり中の仕事を制限するのですか？', a: 'リトルの法則により、スループットが同じならWIPが少ないほどリードタイムは短くなります。1件ずつが早く終わり、切り替えが減り、待ち行列も優先度の変更に対応しやすくなります。' }]
    },
    'te-work-cycles': {
      facts: [['ポモドーロ・テクニック', '25分集中して5分休憩。4ラウンドごとに長めの休憩'],
        ['回復', '本当にエネルギーを取り戻す休み方：動く、水を飲む、画面から目を離す'],
        ['スプリントと回復', '強い集中と、短い本当の休憩を交互にくり返すこと'],
        ['50/10, 90/20', 'ディープワーク向けの長めのサイクル']],
      pitfalls: ['「乗っている」からと毎回休憩を飛ばし、最後に力尽きること。',
        '休憩中にフィードを眺め、頭を休ませないこと。',
        'タイマーに厳密に従いすぎて、あと5分で終わるディープワークを途中で切ること。'],
      uses: ['長い執筆やコーディングを、本当の休憩をはさんだラウンドに分ける。',
        '試験勉強で、2時間ごとに長めの休憩を計画しておく。'],
      interview: [{ q: '長時間の作業でも集中力を保つには、どうしていますか？', a: 'サイクルで働きます。短い本当の休憩をはさんだ集中ラウンドで進め、ディープワークには長めのラウンドを使います。机に向かった時間ではなく、成果の質を見ます。' }]
    },
    'te-capacity': {
      facts: [['キャパシティ', '1週間で本当に仕事に使える時間'],
        ['突発対応', '予定外の依頼、質問、修正'],
        ['会議のコスト', '人数 × 時間 × 1人1時間あたりのコスト'],
        ['「できません、でも…」', '断りながら、自分にできる代わりの案を出すこと']],
      pitfalls: ['断るのは失礼だと感じて、招待をすべて受けること。',
        '理由も代案もなく断り、信頼を損なうこと。',
        '守ってくれる人がいないからと、自分の集中時間から削ること。'],
      uses: ['定例会議を年に1回か四半期ごとに見直す「会議の棚卸し」。',
        '進捗会議をやめ、チームが都合のよいときに読める文書の報告に替える。'],
      interview: [{ q: 'また新しい週次会議に呼ばれました。どうしますか？', a: '自分が必要かを確かめます。議題はあるか、情報共有だけか、一部だけ必要か、他の人でもよいか。断るときは、文書でのコメントなど代わりの案を出します。' }]
    }
  });
})();
