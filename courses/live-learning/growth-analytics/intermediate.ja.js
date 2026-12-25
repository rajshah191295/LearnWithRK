/* Growth & Product Analytics track: Intermediate lessons (level 'mid').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one paint(a, k) that sets the whole picture for step k (toolkit TGRA from core.js).
 * Every class and id starts with tgrowthanal- (CSS: intermediate.css + shared pieces in core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var T = window.TGRA, PFX = 'tgrowthanal-';
  var lesson = T.lesson, steps = T.steps, cell = T.cell, pct = T.pct, comma = T.comma;
  var S = [];

  /* ======================= 5. Cohort tables ======================= */
  (function () {
    var L = lesson('ct');
    var NAMES = ['W1', 'W2', 'W3', 'W4'];
    var C = [[400, 160, 120, 108], [500, 225, 170], [450, 216], [600]];
    var R = C.map(function (r) { return r.map(function (n) { return n / r[0]; }); });
    var old = C.filter(function (r) { return r.length > 1; });
    var wk1 = old.reduce(function (s, r) { return s + r[1]; }, 0) / old.reduce(function (s, r) { return s + r[0]; }, 0);
    var plain = (R[0][1] + R[1][1] + R[2][1]) / 3;
    if (R.map(function (r) { return r.map(function (v) { return pct(v); }).join(' '); }).join('|') !== '100% 40% 30% 27%|100% 45% 34%|100% 48%|100%' ||
      pct(wk1, 1) !== '44.5%' || pct(plain, 1) !== '44.3%') throw new Error('ga-cohort-table: data');
    var X = function (c) { return 196 + c * 92; }, Y = function (r) { return 62 + r * 54; };
    var cells = [];
    C.forEach(function (r, i) { r.forEach(function (n, c) { cells.push([i, c]); }); });
    var cid = function (i, c) { return 'c' + i + c; };
    var ROW1 = [[0, 0], [0, 1], [0, 2], [0, 3]], COL1 = [[0, 1], [1, 1], [2, 1]], DIAG = [[0, 3], [1, 2], [2, 1], [3, 0]];
    var inSet = function (set, i, c) { return set.some(function (p) { return p[0] === i && p[1] === c; }); };

    S.push({
      level: 'mid', id: 'ga-cohort-table', title: 'コホート表', pillar: 'リテンション', file: 'cohorts.py',
      tag: '<b>コホート表</b>は登録グループを 1 行ずつ並べ、横に経過週を置きます。<b>行</b>、<b>列</b>、<b>対角線</b>で 3 つの違う話が読めます。',
      code: [
        '# TabiLog weekly cohorts: active users N weeks after sign-up',
        'COHORTS = {        # sign-up week: active in week 0, 1, 2, 3',
        '    "W1": [400, 160, 120, 108],',
        '    "W2": [500, 225, 170],',
        '    "W3": [450, 216],',
        '    "W4": [600],',
        '}',
        'for week, row in COHORTS.items():',
        '    print(week, [f"{n / row[0]:.0%}" for n in row])',
        '# W1 100% 40% 30% 27% | W2 100% 45% 34% | W3 100% 48%',
        '# a column = same age, different cohorts',
        'old = [row for row in COHORTS.values() if len(row) > 1]',
        'wk1 = sum(r[1] for r in old) / sum(r[0] for r in old)',
        'print(f"{wk1:.1%}")    # 44.5% (weighted by cohort size)',
        '# a diagonal = same calendar week, different ages:',
        '# W1 week 3, W2 week 2, W3 week 1, W4 week 0'
      ].join('\n'),
      html:
        T.label(L, 'cap', 20, 10, 'TabiLog · 各コホートのうち、まだアクティブな割合') +
        L.I('h0', 20, 38, 'コホート', { w: 76, cls: PFX + 'tick hidden' }) +
        L.I('h1', 100, 38, 'ユーザー', { w: 80, cls: PFX + 'tick hidden' }) +
        [0, 1, 2, 3].map(function (c) { return L.I('w' + c, X(c), 38, '{n} 週目'.replace('{n}', c), { w: 84, cls: PFX + 'tick c hidden' }); }).join('') +
        NAMES.map(function (n, i) {
          return L.I('n' + i, 20, Y(i), '<b>' + n + '</b>', { w: 70, h: 46, cls: PFX + 'ctl hidden' }) +
            L.I('s' + i, 100, Y(i), comma(C[i][0]), { w: 80, h: 46, cls: PFX + 'ctl m hidden' });
        }).join('') +
        cells.map(function (p) { return L.I(cid(p[0], p[1]), X(p[1]), Y(p[0]), '<b id="' + L.id(cid(p[0], p[1])) + '-v">–</b>', { w: 84, h: 46, cls: PFX + 'cell hidden' }); }).join('') +
        L.I('dg', X(0) - 6, Y(0) - 6, '', { w: 4 * 92 + 4, h: 4 * 54 + 4, cls: PFX + 'diag hidden' }) +
        T.kpi(L, 'k', 584, 62, 196, '1 週目の継続率', 'blue', 70) +
        T.note(L, 'n', 584, 146, 196, 'gray') +
        T.note(L, 'b', 20, 288, 760, 'gray') +
        T.moral(L, 'moral', '行はコホート、列はコホートの比較、対角線は暦の時間'),
      steps: steps([
        [[1, 2, 3, 4, 5, 6], '<b>コホート表</b>は 1 行に 1 コホート、つまり登録した週でまとめたユーザーを置きます。2 列目は開始した人数です。'],
        [[2, 7, 8], 'W1 の行を、その開始人数に対する割合で埋めます。0〜3 週目にまだアクティブなのは <b>100%、40%、30%、27%</b>。'],
        [[3, 4, 5, 8, 9], 'すべての行を埋めます。新しいコホートほど時間が短いので、表は<b>三角形</b>になります。'],
        [[2, 9], '<b>行</b>を読むと 1 つのコホートの継続率曲線が見えます。W1 は 3 週間で 100% から 27% に下がります。'],
        [[10, 11, 12], '<b>列</b>を読むと、同じ経過時点でコホートを比べられます。1 週目の継続率は <b>40% → 45% → 48%</b> と上昇。新しいオンボーディングが効いています。'],
        [[11, 12, 13], '列の平均はコホートの大きさで重み付けします。1,350 人中 601 人で <b>44.5%</b>。3 つの割合の単純平均なら 44.3% です。'],
        [[14, 15], '<b>対角線</b>は同じ暦の週を、違う経過時点で見たものです。障害や祝日は対角線に沿ったへこみとして現れます。'],
        [[5], '最新のコホートには注意します。W4 には 0 週目しかありません。1 つのデータ点はまだ傾向ではありません。'],
        [[0], '多くのプロダクト分析ツールがこの表を描いてくれます。読み方を知っていることが技能です。', 3400]
      ], function (a, k) {
        var on = ['cap', 'h0', 'h1', 'w0', 'w1', 'w2', 'w3', 'n0', 'n1', 'n2', 'n3', 's0', 's1', 's2', 's3'];
        cells.forEach(function (p) { if (k >= 2 || (k === 1 && p[0] === 0)) on.push(cid(p[0], p[1])); });
        if (k >= 4) on.push('k');
        if (k >= 3 && k <= 7) on.push('n');
        if (k >= 1 && k <= 7) on.push('b');
        if (k === 6) on.push('dg');
        if (k === 8) on.push('moral');
        L.only(a, on);
        cells.forEach(function (p) {
          var id = cid(p[0], p[1]), v = R[p[0]][p[1]];
          L.t(a, id + '-v', pct(v));
          L.css(a, id, '--v', String(Math.round(v * 100)));
          var hot = (k === 3 && inSet(ROW1, p[0], p[1])) || ((k === 4 || k === 5) && inSet(COL1, p[0], p[1])) || (k === 6 && inSet(DIAG, p[0], p[1])) || (k === 7 && p[0] === 3);
          L.on(a, id, PFX + 'hot', hot);
          L.on(a, id, PFX + 'off', (k >= 3 && k <= 7) && !hot);
        });
        L.t(a, 'k-v', k === 5 ? '44.5%' : '40 → 45 → 48%');
        if (k === 1) T.setNote(a, L, 'b', 'gray', '各セル = アクティブユーザー ÷ そのコホートの 0 週目の人数。W1：160 ÷ 400 = <b>40%</b>。');
        if (k === 2) T.setNote(a, L, 'b', 'gray', 'W1 は 4 週分、W4 は 1 週分だけ。古い行ほど長くなります。');
        if (k === 3) T.setNote(a, L, 'b', 'blue', '<b>行</b> = 1 つのコホートの推移（継続率曲線）。');
        if (k === 4) T.setNote(a, L, 'b', 'green', '<b>列</b> = 同じ経過時点、違うコホート。オンボーディングの改善はここに出ます。');
        if (k === 5) T.setNote(a, L, 'b', 'green', '(160 + 225 + 216) ÷ (400 + 500 + 450) = 601 ÷ 1,350 = <b>44.5%</b>');
        if (k === 6) T.setNote(a, L, 'b', 'amber', '<b>対角線</b> = 同じ暦の週（ここでは今年の第 4 週）。');
        if (k === 7) T.setNote(a, L, 'b', 'red', 'W4：600 人、0 週目のみ。判断するのは待ちましょう。');
        if (k === 3) T.setNote(a, L, 'n', 'blue', 'W1: 100% → 40% → 30% → 27%');
        if (k === 4) T.setNote(a, L, 'n', 'green', '1 週目：W1 40% · W2 45% · W3 48%');
        if (k === 5) T.setNote(a, L, 'n', 'gray', '加重 44.5% 対 単純 44.3%。コホートの大きさが大きく違うほど差は広がります。');
        if (k === 6) T.setNote(a, L, 'n', 'amber', 'W1 3 週目 · W2 2 週目 · W3 1 週目 · W4 0 週目');
        if (k === 7) T.setNote(a, L, 'n', 'red', '若いコホート：まだ早い。');
        if (k === 4) L.flash(a, 'k');
      })
    });
  })();

  /* ======================= 6. Funnels in SQL ======================= */
  (function () {
    var L = lesson('fq');
    /* per user: [event, day]; S = signed_up, T = trip_created, I = friend_invited */
    var U = [
      ['u1', [['S', 1], ['T', 2], ['I', 3]]],
      ['u2', [['S', 1], ['T', 3]]],
      ['u3', [['S', 2]]],
      ['u4', [['S', 1], ['I', 2], ['T', 4]]],
      ['u5', [['S', 2], ['T', 12]]]
    ];
    var WIN = 7;
    var first = function (ev, e) { var d = ev.filter(function (x) { return x[0] === e; }).map(function (x) { return x[1]; }); return d.length ? Math.min.apply(null, d) : null; };
    var naive = ['S', 'T', 'I'].map(function (e) { return U.filter(function (u) { return first(u[1], e) !== null; }).length; });
    var t1 = U.map(function (u) { return first(u[1], 'S'); });
    var t2 = U.map(function (u, i) { var d = u[1].filter(function (x) { return x[0] === 'T' && x[1] >= t1[i] && x[1] < t1[i] + WIN; }).map(function (x) { return x[1]; }); return d.length ? Math.min.apply(null, d) : null; });
    var inv = U.map(function (u, i) { return t2[i] !== null && u[1].some(function (x) { return x[0] === 'I' && x[1] >= t2[i] && x[1] < t1[i] + WIN; }); });
    var ordered = [t1.length, t2.filter(function (v) { return v !== null; }).length, inv.filter(Boolean).length];
    if (naive.join() !== '5,4,2' || ordered.join() !== '5,3,1' || t2[4] !== null || inv[3] !== false) throw new Error('ga-funnel-sql: data');
    var DX = function (d) { return Math.round(96 + (d - 1) * 32); }, UY = function (i) { return 66 + i * 42; };
    var TONE = { S: 'blue', T: 'green', I: 'purple' };
    var mk = [];
    U.forEach(function (u, i) { u[1].forEach(function (x, j) { mk.push(['m' + i + j, i, x[0], x[1]]); }); });
    var OUT_T = 'm41', OUT_I = 'm31';

    S.push({
      level: 'mid', id: 'ga-funnel-sql', title: 'SQL でファネル', pillar: 'コンバージョン', file: 'funnel.sql', lang: 'sql',
      tag: '正直なファネルは、<b>同じユーザー</b>が<b>順番どおりに</b>、<b>期間内に</b>ステップを進んだ数を数えます。SQL ではステップごとに CTE を 1 つ使います。',
      code: [
        '-- naive: any order, any time',
        'SELECT event, COUNT(DISTINCT user_id) AS users',
        'FROM events GROUP BY event;            -- 5, 4, 2',
        '',
        '-- ordered funnel, 7-day window from sign-up (PostgreSQL)',
        'WITH s AS (                     -- step 1: first sign-up',
        '  SELECT user_id, MIN(ts) AS t1 FROM events',
        "  WHERE event = 'signed_up' GROUP BY user_id",
        '), t AS (                       -- step 2: trip inside the window',
        '  SELECT s.user_id, s.t1, MIN(e.ts) AS t2',
        '  FROM s JOIN events e ON e.user_id = s.user_id',
        "  WHERE e.event = 'trip_created' AND e.ts >= s.t1",
        "    AND e.ts < s.t1 + INTERVAL '7 days'",
        '  GROUP BY s.user_id, s.t1',
        '), i AS (                       -- step 3: invite after the trip',
        '  SELECT DISTINCT t.user_id',
        '  FROM t JOIN events e ON e.user_id = t.user_id',
        "  WHERE e.event = 'friend_invited' AND e.ts >= t.t2",
        "    AND e.ts < t.t1 + INTERVAL '7 days'",
        ')',
        'SELECT (SELECT COUNT(*) FROM s) AS signed_up,',
        '       (SELECT COUNT(*) FROM t) AS created_trip,',
        '       (SELECT COUNT(*) FROM i) AS invited;   -- 5, 3, 1'
      ].join('\n'),
      html:
        T.label(L, 'cap', 20, 10, 'ユーザーごとのイベント · 1〜14 日目') +
        [1, 4, 7, 10, 13].map(function (d) { return L.I('d' + d, DX(d) - 20, 36, '{n} 日目'.replace('{n}', d), { w: 40, cls: PFX + 'tick c hidden' }); }).join('') +
        U.map(function (u, i) {
          return L.I('u' + i, 20, UY(i) + 6, '<b>' + u[0] + '</b>', { w: 50, cls: PFX + 'mono hidden' }) +
            L.I('lane' + i, 76, UY(i) + 16, '', { w: 440, h: 2, cls: PFX + 'lane hidden' }) +
            L.I('win' + i, DX(t1[i]) - 14, UY(i), '', { w: WIN * 32, h: 34, cls: PFX + 'win hidden' });
        }).join('') +
        mk.map(function (m) { return L.I(m[0], DX(m[3]) - 13, UY(m[1]) + 4, m[2], { w: 26, h: 26, cls: PFX + 'ev ' + TONE[m[2]] + ' hidden' }); }).join('') +
        L.I('lg', 20, 282, '<span class="' + PFX + 'key blue">S = signed_up</span><span class="' + PFX + 'key green">T = trip_created</span><span class="' + PFX + 'key purple">I = friend_invited</span>', { w: 500, cls: PFX + 'legend hidden' }) +
        T.bar(L, 'r0', 556, 40, 224, 'signed_up', 'blue', { lw: 96, vw: 46 }) +
        T.bar(L, 'r1', 556, 78, 224, 'trip_created', 'green', { lw: 96, vw: 46 }) +
        T.bar(L, 'r2', 556, 116, 224, '招待', 'purple', { lw: 96, vw: 46 }) +
        T.kpi(L, 'nv', 556, 160, 108, '単純', 'gray', 60) +
        T.kpi(L, 'od', 672, 160, 108, '順序あり', 'green', 60) +
        T.note(L, 'n', 20, 312, 760, 'gray') +
        T.moral(L, 'moral', 'ファネルには、同じユーザー、順番、期間が必要'),
      steps: steps([
        [[4], '5 人のユーザーの 2 週間分の生イベントです。<b>S</b> = 登録、<b>T</b> = 旅行作成、<b>I</b> = 友だち招待。'],
        [[0, 1, 2], '単純なクエリはイベントごとに異なるユーザーを数えます。<b>5 → 4 → 2</b>。順番とタイミングを無視するので、ファネルを良く見せすぎます。'],
        [[5, 6, 7], 'ステップ 1 で各ユーザーの最初の登録時刻 <b>t1</b> を求めます。5 人全員がファネルに入ります。'],
        [[12], '各ユーザーに、自分の登録から始まる <b>7 日間の期間</b>を与えます。期間外のステップは数えません。'],
        [[8, 9, 10, 11, 12, 13], 'ステップ 2 は期間内の旅行だけを残します。u5 は登録から 10 日後の 12 日目に旅行を作成したので、残るのは <b>3</b> 人です。'],
        [[14, 15, 16, 17, 18], 'ステップ 3 は旅行の<b>後の</b>招待が必要です。u4 は旅行を作る前に友だちを招待したので、最後まで進んだのは <b>1</b> 人だけです。'],
        [[20, 21, 22], '正直なファネルは <b>5 → 3 → 1</b>。5 → 4 → 2 ではありません。同じデータでも、話はまったく違います。'],
        [[4], '順番と期間はプロダクトの問いから選び、グラフの横に書き、月ごとに比べるときも固定します。'],
        [[22], '多くの分析ツールにはこうした設定のファネルレポートがあります。SQL を使えば、本当に何を数えているか確かめられます。', 3400]
      ], function (a, k) {
        var on = ['cap', 'd1', 'd4', 'd7', 'd10', 'd13', 'lg'];
        U.forEach(function (u, i) { on.push('u' + i, 'lane' + i); if (k >= 3) on.push('win' + i); });
        mk.forEach(function (m) { on.push(m[0]); });
        if (k >= 1) on.push('r0', 'r1', 'r2', 'nv');
        if (k >= 6) on.push('od');
        if (k >= 1) on.push('n');
        if (k === 8) on.push('moral');
        L.only(a, on);
        var vals = k <= 1 ? naive : k === 2 || k === 3 ? [5, null, null] : k === 4 ? [5, 3, null] : ordered;
        ['r0', 'r1', 'r2'].forEach(function (r, i) { T.setBar(a, L, r, vals[i] === null ? 0 : vals[i] / 5, vals[i] === null ? '–' : String(vals[i])); });
        L.t(a, 'nv-v', '5 · 4 · 2');
        L.t(a, 'od-v', '5 · 3 · 1');
        mk.forEach(function (m) {
          L.on(a, m[0], PFX + 'hot', k === 2 && m[2] === 'S');
          L.on(a, m[0], PFX + 'out', (k >= 4 && m[0] === OUT_T) || (k >= 5 && m[0] === OUT_I));
        });
        L.on(a, 'win4', PFX + 'hot', k === 4);
        if (k === 1) T.setNote(a, L, 'n', 'red', '単純：各イベントを<i>一度でも</i>した人全員。u4 と u5 は、順番どおりにも期間内にも終えていないステップを終えたことになります。');
        if (k === 2) T.setNote(a, L, 'n', 'blue', 't1 = ユーザーごとの最初の signed_up · 5 人');
        if (k === 3) T.setNote(a, L, 'n', 'blue', '期間 = [t1, t1 + 7 日)。u5 は 2 日目に登録したので、期間は 9 日目の前に閉じます。');
        if (k === 4) T.setNote(a, L, 'n', 'amber', 'u5：12 日目の旅行は期間外 → 除外。旅行：u1、u2、u4 = <b>3</b>。');
        if (k === 5) T.setNote(a, L, 'n', 'amber', 'u4：招待が 2 日目、旅行が 4 日目 → 招待が先 → 除外。招待：u1 = <b>1</b>。');
        if (k === 6) T.setNote(a, L, 'n', 'green', '7 日間の期間で順序あり：<b>5 → 3 → 1</b>（100% → 60% → 20%）。');
        if (k >= 7) T.setNote(a, L, 'n', 'purple', 'グラフの横にルールを書きます：<b>順番：厳密 · 期間：登録から 7 日 · 単位：ユーザー</b>。');
        if (k === 6) L.flash(a, 'od');
      })
    });
  })();

  /* ======================= 7. Activation ======================= */
  (function () {
    var L = lesson('ac');
    var B = [[1200, 180], [400, 200], [250, 150], [150, 99]];
    var TOTAL = B.reduce(function (s, b) { return s + b[0]; }, 0);
    var sum = function (arr, j) { return arr.reduce(function (s, b) { return s + b[j]; }, 0); };
    var TH = [1, 2, 3].map(function (k) {
      var hit = B.slice(k), miss = B.slice(0, k);
      return [sum(hit, 0) / TOTAL, sum(hit, 1) / sum(hit, 0), sum(miss, 1) / sum(miss, 0)];
    });
    var SHOW = TH.map(function (t) { return [pct(t[0], 1), pct(t[1]), pct(t[2])]; });
    if (TOTAL !== 2000 || SHOW.map(function (s) { return s.join(' '); }).join('|') !== '40.0% 56% 15%|20.0% 62% 24%|7.5% 66% 29%' ||
      B.map(function (b) { return pct(b[1] / b[0]); }).join() !== '15%,50%,60%,66%') throw new Error('ga-activation: data');
    var LBL = ['招待 0 件', '招待 1 件', '招待 2 件', '招待 3 件以上'];
    var Y = function (i) { return 64 + i * 50; };

    S.push({
      level: 'mid', id: 'ga-activation', title: 'アクティベーションと「アハ体験」', pillar: 'アクティベーション', file: 'activation.py',
      tag: '<b>アクティベーション</b>は、残るユーザーを示す早い段階の行動です。残る人を<b>分け</b>、多くの人が<b>届く</b>しきい値を見つけ、<b>テスト</b>で確かめます。',
      code: [
        '# TabiLog: invites in the first 7 days vs. active in week 4',
        'BUCKETS = {0: (1200, 180), 1: (400, 200),   # invites: (users, retained)',
        '           2: (250, 150), 3: (150, 99)}     # 3 means 3 or more',
        'total = sum(n for n, _ in BUCKETS.values())  # 2000',
        'for k in (1, 2, 3):',
        '    hit = [BUCKETS[b] for b in BUCKETS if b >= k]',
        '    miss = [BUCKETS[b] for b in BUCKETS if b < k]',
        '    reach = sum(n for n, _ in hit) / total',
        '    ret_hit = sum(r for _, r in hit) / sum(n for n, _ in hit)',
        '    ret_miss = sum(r for _, r in miss) / sum(n for n, _ in miss)',
        '    print(k, f"{reach:.1%} {ret_hit:.0%} {ret_miss:.0%}")',
        '# 1 40.0% 56% 15%',
        '# 2 20.0% 62% 24%',
        '# 3 7.5% 66% 29%'
      ].join('\n'),
      html:
        T.label(L, 'cap', 20, 10, '新規ユーザー 2,000 人 · 最初の 7 日間に招待した友だちの数') +
        L.I('hu', 116, 40, 'ユーザー', { w: 120, cls: PFX + 'tick hidden' }) +
        L.I('hr', 380, 40, '4 週目にアクティブ', { w: 200, cls: PFX + 'tick hidden' }) +
        B.map(function (b, i) {
          return T.bar(L, 'u' + i, 20, Y(i), 340, LBL[i], 'blue', { lw: 86, vw: 46, h: 40 }) +
            T.bar(L, 'r' + i, 372, Y(i), 210, '', 'green', { lw: 0, vw: 40, h: 40 });
        }).join('') +
        L.I('cut', 14, Y(1) - 7, '<span id="' + L.id('cut') + '-t">≥ 1</span>', { w: 576, h: 4, cls: PFX + 'cut hidden' }) +
        T.kpi(L, 'k0', 604, 64, 176, 'しきい値に届いた割合', 'blue', 58) +
        T.kpi(L, 'k1', 604, 130, 176, '残った · 届いた人', 'green', 58) +
        T.kpi(L, 'k2', 604, 196, 176, '残った · 届かない人', 'gray', 58) +
        T.note(L, 'n', 20, 276, 760, 'gray') +
        T.moral(L, 'moral', '残る人を分ける早い行動を見つけ、テストで証明する'),
      steps: steps([
        [[0, 1, 2], 'どの早い行動が、新規ユーザーが残ることを予測するでしょうか。新規ユーザー <b>2,000</b> 人について、最初の 7 日間に招待した友だちの数を数えます。'],
        [[1, 2, 3], '大半は誰も招待しません：<b>1,200</b> 人。次に 1 人招待が 400 人、2 人が 250 人、3 人以上が 150 人です。'],
        [[1, 2], '次にグループごとの 4 週目継続率：招待 0 件で <b>15%</b>、続いて 50%、60%、66%。大きく跳ねるのは最初の招待です。'],
        [[4, 5, 6, 7, 8, 9, 10, 11], 'しきい値を<b>招待 1 件以上</b>にすると、40% のユーザーが届き、その 56% が残ります。それ以外の人は 15% です。'],
        [[4, 10, 12], 'しきい値<b>2 件以上</b>：届くのは 20% だけ。彼らは 62% 残り、それ以外は 24% になります。'],
        [[4, 10, 13], 'しきい値<b>3 件以上</b>：届くのはわずか 7.5% で、66%。差は小さく、ほとんど誰も届きません。'],
        [[11], '<b>最初の週に招待 1 件</b>を選びます。差が大きく（56% 対 15%）、多くの人が届き、メッセージも簡単。これがアハ体験の候補です。'],
        [[0], '注意：招待する人は、もともと熱心なだけかもしれません。<b>相関は因果ではありません。</b>新規ユーザーの半分に招待を促し、継続率を比べてテストします。'],
        [[0], 'テストで確かめられたら、アクティベーション率はオンボーディングが担当するインプット指標になります。', 3400]
      ], function (a, k) {
        var on = ['cap', 'hu', 'u0', 'u1', 'u2', 'u3'];
        if (k >= 2) on.push('hr', 'r0', 'r1', 'r2', 'r3');
        if (k >= 3 && k <= 6) on.push('cut', 'k0', 'k1', 'k2');
        if (k >= 1 && k !== 8) on.push('n');
        if (k === 8) on.push('moral', 'k0', 'k1', 'k2', 'cut');
        L.only(a, on);
        var th = k === 4 ? 2 : k === 5 ? 3 : 1;
        B.forEach(function (b, i) {
          T.setBar(a, L, 'u' + i, k >= 1 ? b[0] / 1200 : 0, k >= 1 ? comma(b[0]) : '–');
          T.setBar(a, L, 'r' + i, k >= 2 ? b[1] / b[0] : 0, k >= 2 ? pct(b[1] / b[0]) : '–');
          var hit = k >= 3 && i >= th;
          L.tone(a, 'u' + i, hit ? 'green' : 'blue');
          L.on(a, 'u' + i, PFX + 'off', k >= 3 && !hit);
          L.on(a, 'r' + i, PFX + 'off', k >= 3 && !hit);
        });
        L.move(a, 'cut', 14, Y(th) - 7);
        L.t(a, 'cut-t', '≥ ' + th);
        var s = SHOW[th - 1];
        L.t(a, 'k0-v', s[0]);
        L.t(a, 'k1-v', s[1]);
        L.t(a, 'k2-v', s[2]);
        if (k === 1) T.setNote(a, L, 'n', 'blue', '1,200 + 400 + 250 + 150 = <b>2,000</b> 人。60% は最初の週に誰も招待しません。');
        if (k === 2) T.setNote(a, L, 'n', 'green', '1,200 人中 180 = 15% · 400 人中 200 = 50% · 250 人中 150 = 60% · 150 人中 99 = 66%');
        if (k === 3) T.setNote(a, L, 'n', 'green', '≥ 1：800 人が届く（40%）。800 人中 449 人が残る = <b>56%</b>、1,200 人中 180 人が残る = <b>15%</b>。');
        if (k === 4) T.setNote(a, L, 'n', 'amber', '≥ 2：400 人（20%）。400 人中 249 = <b>62%</b>、残り：1,600 人中 380 = <b>24%</b>。');
        if (k === 5) T.setNote(a, L, 'n', 'amber', '≥ 3：150 人（7.5%）。150 人中 99 = <b>66%</b>、残り：1,850 人中 530 = <b>29%</b>。');
        if (k === 6) T.setNote(a, L, 'n', 'green', 'よいアクティベーションのしきい値：<b>大きな差</b> + <b>多くの人が届く</b> + <b>早い</b> + <b>説明しやすい</b>。');
        if (k === 7) T.setNote(a, L, 'n', 'red', 'A/B テストを行います：新規ユーザーの半分に「旅の仲間を招待」ステップを見せます。その人たちの 4 週目継続率が上がれば、関係は因果です。');
        if (k >= 3 && k <= 5) L.flash(a, 'k1');
      })
    });
  })();

  /* ======================= 8. Tracking plans ======================= */
  (function () {
    var L = lesson('tp');
    var PLAN = { trip_created: ['trip_id', 'city'], friend_invited: ['trip_id', 'via'] };
    var IN = [
      ['e1', 'trip_created', ['trip_id', 'city'], 'trip_id, city'],
      ['e2', 'TripCreated', ['trip_id'], 'trip_id'],
      ['e3', 'friend_invited', ['trip_id', 'via'], 'trip_id, via'],
      ['e3', 'friend_invited', ['trip_id', 'via'], 'trip_id, via'],
      ['e4', 'trip_created', ['trip_id'], 'trip_id']
    ];
    var seen = [], RES = [];
    IN.forEach(function (e) {
      if (seen.indexOf(e[0]) >= 0) { RES.push('dup'); return; }
      seen.push(e[0]);
      if (!PLAN[e[1]]) RES.push('unknown');
      else if (PLAN[e[1]].some(function (p) { return e[2].indexOf(p) < 0; })) RES.push('missing');
      else RES.push('ok');
    });
    var CNT = ['ok', 'unknown', 'missing', 'dup'].map(function (r) { return RES.filter(function (x) { return x === r; }).length; });
    if (RES.join() !== 'ok,unknown,ok,dup,missing' || CNT.join() !== '2,1,1,1') throw new Error('ga-tracking-plan: data');
    /* 16:30 UTC on 1 March 2026 seen from Japan (UTC+9, no daylight saving) */
    var jst = new Date(Date.UTC(2026, 2, 1, 16, 30) + 9 * 3600 * 1000);
    if (jst.getUTCDate() !== 2 || jst.getUTCHours() !== 1 || jst.getUTCMinutes() !== 30) throw new Error('ga-tracking-plan: time');
    var STAT = {
      ok: ['✓ 受理', 'green'], unknown: ['✗ 不明な名前', 'red'], missing: ['✗ city がない', 'red'], dup: ['重複', 'amber']
    };
    var W = [36, 126, 112, 140];
    var STEP_OF = [1, 2, 3, 3, 4];

    S.push({
      level: 'mid', id: 'ga-tracking-plan', title: 'トラッキングプランとデータ品質', pillar: 'トラッキング', file: 'tracking_plan.py',
      tag: '<b>トラッキングプラン</b>はイベントの契約書です。すべてのイベントをそれで<b>検証</b>し、<b>重複</b>を捨て、時刻は <b>UTC</b> で保存します。',
      code: [
        '# TabiLog tracking plan: event names and required properties',
        'PLAN = {"trip_created":   {"trip_id", "city"},',
        '        "friend_invited": {"trip_id", "via"}}',
        'INCOMING = [   # event id, name, properties',
        '  ("e1", "trip_created",   {"trip_id": "t9", "city": "Kyoto"}),',
        '  ("e2", "TripCreated",    {"trip_id": "t10"}),',
        '  ("e3", "friend_invited", {"trip_id": "t9", "via": "line"}),',
        '  ("e3", "friend_invited", {"trip_id": "t9", "via": "line"}),',
        '  ("e4", "trip_created",   {"trip_id": "t11"}),',
        ']',
        'seen, good, bad = set(), [], []',
        'for eid, name, props in INCOMING:',
        '    if eid in seen:',
        '        continue                    # retry: drop the duplicate',
        '    seen.add(eid)',
        '    if name not in PLAN:',
        '        bad.append((eid, "unknown event"))',
        '    elif PLAN[name] - props.keys():',
        '        missing = sorted(PLAN[name] - props.keys())',
        '        bad.append((eid, "missing " + ", ".join(missing)))',
        '    else:',
        '        good.append(eid)',
        'print(good, bad)  # [e1, e3]  [(e2, unknown event), (e4, missing city)]',
        'from datetime import datetime, timedelta, timezone',
        'JST = timezone(timedelta(hours=9))',
        't = datetime(2026, 3, 1, 16, 30, tzinfo=timezone.utc)',
        'print(t.astimezone(JST))   # 2026-03-02 01:30:00+09:00'
      ].join('\n'),
      html:
        T.label(L, 'cap', 20, 10, 'アプリから届くイベント') +
        T.head(L, 'hd', 20, 34, 470, cell(W[0], 'id') + cell(W[1], 'イベント') + cell(W[2], 'プロパティ') + cell(W[3], '判定')) +
        IN.map(function (e, i) {
          return T.row(L, 'r' + i, 20, 58 + i * 40, 470, cell(W[0], '<b>' + e[0] + '</b>', 'm') + cell(W[1], e[1], 'm') + cell(W[2], e[3], 'm') +
            cell(W[3], '<span id="' + L.id('r' + i) + '-s">…</span>', PFX + 'stat'), 'gray', 32);
        }).join('') +
        L.I('plan', 510, 30, '<div class="hd">トラッキングプラン</div><div class="' + PFX + 'mono">trip_created<br><small>· trip_id · city</small><br>friend_invited<br><small>· trip_id · via</small></div>', { w: 270, h: 118, cls: 'card purple hidden' }) +
        T.kpi(L, 'ka', 510, 160, 84, '受理', 'green', 58) +
        T.kpi(L, 'kr', 603, 160, 84, '却下', 'red', 58) +
        T.kpi(L, 'kd', 696, 160, 84, '重複', 'amber', 58) +
        L.I('tz', 510, 230, '<div class="hd">同じ瞬間</div><div class="' + PFX + 'mono">16:30 UTC · 3/1<br>01:30 JST · <b>3/2</b></div>', { w: 270, h: 86, cls: 'card blue hidden' }) +
        T.note(L, 'n', 20, 268, 470, 'gray') +
        T.moral(L, 'moral', 'プランに合意し、すべてのイベントを検証し、時刻は UTC で保存する'),
      steps: steps([
        [[0, 1, 2], '<b>トラッキングプラン</b>はデータの契約書です。各イベント名と、それが必ず持つプロパティを決めます。エンジニアリング、分析、プロダクトが合意します。'],
        [[4, 11, 14, 15, 17, 20, 21], 'アプリからイベントが届きます。e1 は既知の名前で、必須プロパティも両方あります：<b>受理</b>。'],
        [[5, 15, 16], 'e2 は <b>TripCreated</b> という、プランにない名前です。受け入れると 1 つの行動が 2 つの名前に分かれるので、<b>却下</b>します。'],
        [[6, 7, 12, 13], 'e3 は問題なし。続いて e3 が<b>もう一度</b>届きます。電波が弱いときのモバイルの再送です。同じイベント ID は重複なので捨てます。'],
        [[8, 17, 18, 19], 'e4 は <b>city</b> のない旅行です。必須プロパティが欠けていれば却下し、送ったチームに報告します。'],
        [[22], '結果：受理 2、却下 2、重複 1 を破棄。アプリのリリース直後など、却下率が急に上がったらアラートを出します。'],
        [[23, 24, 25, 26], 'タイムゾーン：3 月 1 日 16:30 UTC は、日本では <b>3 月 2 日 01:30</b> です（UTC+9、夏時間なし）。UTC で保存し、チームのタイムゾーンで報告します。'],
        [[1, 2], '個人データはイベントに入れません。メールや電話番号ではなく ID を使います。日本では個人情報保護法（APPI）が個人情報を規律するので、まず公式のガイダンスを確認してください。'],
        [[0], 'プランはコードのように扱います。変更をレビューし、バージョンを付け、リリースごとにイベントをテストします。', 3400]
      ], function (a, k) {
        var on = ['cap', 'hd', 'plan'];
        IN.forEach(function (e, i) { if (k >= 1) on.push('r' + i); });
        if (k >= 1) on.push('ka', 'kr', 'kd');
        if (k >= 6) on.push('tz');
        if (k >= 1 && k <= 7) on.push('n');
        if (k === 8) on.push('moral');
        L.only(a, on);
        var c = { ok: 0, unknown: 0, missing: 0, dup: 0 };
        IN.forEach(function (e, i) {
          var done = k >= STEP_OF[i], st = STAT[RES[i]];
          if (done) c[RES[i]]++;
          L.t(a, 'r' + i + '-s', done ? st[0] : '…');
          L.tone(a, 'r' + i, done ? st[1] : 'gray');
          L.on(a, 'r' + i, PFX + 'off', done && RES[i] === 'dup');
          L.on(a, 'r' + i, PFX + 'hot', k === STEP_OF[i] && k <= 4);
        });
        L.t(a, 'ka-v', String(c.ok));
        L.t(a, 'kr-v', String(c.unknown + c.missing));
        L.t(a, 'kd-v', String(c.dup));
        if (k === 1) T.setNote(a, L, 'n', 'green', 'e1：名前がプランにある ✓ · trip_id ✓ · city ✓');
        if (k === 2) T.setNote(a, L, 'n', 'red', 'e2：「TripCreated」はプランにありません。<b>trip_created</b> を送るようアプリを直します。');
        if (k === 3) T.setNote(a, L, 'n', 'amber', '2 つ目の e3：ID は既出 → 破棄。これがないと再送で招待数が水増しされます。');
        if (k === 4) T.setNote(a, L, 'n', 'red', 'e4：必須プロパティ <b>city</b> がない → 却下して報告。');
        if (k === 5) T.setNote(a, L, 'n', 'purple', 'アプリのバージョンごとに<b>却下率</b>を見ます。ここでは固有のイベント 4 件中 2 件。リリース後に跳ね上がればトラッキングのバグです。');
        if (k === 6) T.setNote(a, L, 'n', 'blue', 'UTC の午前 0 時で区切った「日次」の集計は、日本の 1 日を 09:00 で分けてしまいます。日ごとにまとめる前に JST に変換します。');
        if (k === 7) T.setNote(a, L, 'n', 'red', 'プロパティに個人情報は入れません：<b>user_id</b> を使い、メールや電話番号は使わない。日本では APPI のルールが適用されます（個人情報保護委員会の公式ガイダンスを参照）。');
        if (k >= 1 && k <= 4) L.flash(a, 'r' + IN.map(function (e, i) { return i; }).filter(function (i) { return STEP_OF[i] === k; }).pop());
      })
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ga-cohort-table': {
      facts: [['コホート表', '行 = 開始グループ、列 = 経過時間、セル = まだアクティブな割合'], ['加重平均', 'アクティブ数の合計 ÷ コホート人数の合計。割合の平均ではない'],
        ['対角線', '同じ暦の期間に起きたセル'], ['若いコホート', 'データ点がまだ少ない最近のグループ']],
      pitfalls: ['大きさがまったく違うコホートの割合を平均する。', '最新の 1〜2 コホートから傾向を言い切る。',
        '週次と月次のコホートを 1 つの表に混ぜる。'],
      uses: ['プロダクトの変更で新規ユーザーの初期継続率が上がったかを確かめる。', '障害、祝日（例：ゴールデンウィーク）、キャンペーンを対角線のパターンとして見つける。'],
      interview: [{ q: 'コホート表はどう読みますか？', a: '行は 1 つのコホートの推移、列は同じ経過時点のコホートを比べてプロダクトが改善したかを示し、対角線は障害や祝日などの暦の影響を示します。' }]
    },
    'ga-funnel-sql': {
      facts: [['CTE', '名前付きサブクエリ（WITH ... AS）。クエリの 1 ステップとして使う'], ['順序ありファネル', '各ステップは前のステップの後に起きなければならない'],
        ['コンバージョン期間', '最初のステップから許す時間。例：7 日'], ['COUNT(DISTINCT user_id)', 'イベントではなく人を数える']],
      pitfalls: ['異なるユーザーではなくイベントを数える。', '最初のステップからの 1 つの期間ではなく、ステップごとに別の期間を持たせる。',
        'タイムゾーンでイベントの日付が変わることを忘れる。'],
      uses: ['ベンダーのファネルレポートを自社のデータウェアハウスで検証する。', 'PostgreSQL、BigQuery、Snowflake などのデータウェアハウスでオンボーディングのファネルを作る。'],
      interview: [{ q: '単純なファネルはなぜ転換率を高く見せることがあるのですか？', a: '各イベントを一度でもした人を全員数え、順番とタイミングを無視するからです。順番が違う人や何週間も後に行った人が、後のステップを水増しします。' }]
    },
    'ga-activation': {
      facts: [['アクティベーション', '残る可能性が高い新規ユーザーを示す、早い段階の行動'], ['アハ体験', 'ユーザーがプロダクトの中心的な価値を初めて実感する瞬間'],
        ['アクティベーション率', '期限内にアクティベーションのしきい値に届いた新規ユーザーの割合'], ['交絡', '行動と継続の両方を動かす隠れた要因（やる気など）']],
      pitfalls: ['ほとんど誰も届かないしきい値を選ぶ。', '相関を証拠とみなし、全員にその行動を強制する。',
        'オンボーディングの役に立たないほど遅く起きる行動を選ぶ。'],
      uses: ['1 つの明確な最初の成功を中心にオンボーディングを設計する。', 'アクティベーション率をオンボーディングチームのインプット指標にする。'],
      interview: [{ q: 'アクティベーション指標はどう見つけますか？', a: '早い行動を挙げ、それぞれについて複数のしきい値で、した人としない人の後の継続率を比べます。差が大きく届く人の多いものを選び、実験で因果を確かめます。' }]
    },
    'ga-tracking-plan': {
      facts: [['トラッキングプラン', '合意したイベント名、プロパティ、型、担当者の一覧'], ['イベント ID', 'イベントごとの一意な ID。再送を捨てるのに使う'],
        ['スキーマ検証', 'レポートに届く前に、各イベントをプランと照合すること'], ['UTC', '保存に使う時刻の基準。日本標準時は UTC+9 で夏時間はない']],
      pitfalls: ['プラットフォームごとに勝手な名前を作らせる（tripCreated と trip_created）。', '日本時間で働くチームなのに UTC で日ごとにまとめる。',
        'メールアドレスなどの個人データをイベントのプロパティで送る。'],
      uses: ['新しい画面のトラッキングテストを含むリリースチェックリスト。', 'アプリ更新後に却下率が上がったときのデータ品質アラート。'],
      interview: [{ q: 'あるイベントの数が一晩で 2 倍になりました。まず何を確認しますか？', a: '本当の変化かトラッキングの変化かです。再送による重複、イベントを 2 回送る新バージョン、名前の変わったイベント、プラットフォームとバージョン別の却下率と重複率を見ます。' }]
    }
  });
})();
