/* Managing Teams track — Real world lessons (level 'pro'): merging two teams, onboarding a new engineer,
 * running a team health check, and moving from handoffs to a cross-functional team.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang 'notes'); each step's `line`
 * (0-indexed) highlights the note it illustrates. Every number on stage is computed from the fixed data
 * below, with a check that throws if it drifts. Every step sets its own end state (a.later runs at once
 * while fast-forwarding), so a deep link lands on the same picture as live playback.
 * Companies and people are fictional. People figures reuse track.css (tm-fig, tm-name, tm-bub);
 * everything new lives in realworld.css, and every class and id here is prefixed dtm-p-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, idl, t) { a.rm(idl, TONES); if (t) a.add(idl, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  var chk = function (ok, msg) { if (!ok) throw new Error('teams realworld: ' + msg); };
  /* id helper: pre('mg')('a b') -> 'dtm-p-mg-a dtm-p-mg-b' */
  var pre = function (p) {
    return function (s) { return String(s).trim().split(/\s+/).map(function (x) { return 'dtm-p-' + p + '-' + x; }).join(' '); };
  };
  var many = function (f, p, n) { return range(n).map(function (k) { return f(p + k); }).join(' '); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fig = function (id, x, y, t, cls) { return I(id, x, y, '', { w: 34, h: 44, cls: 'tm-fig ' + t + (cls ? ' ' + cls : '') }); };
  var path = function (id, d, cls) { return '<path id="' + id + '" class="' + cls + '" d="' + d + '"/>'; };
  var lines = function (n) { return n * (n - 1) / 2; };
  /* top-left of a 34x44 figure on an ellipse, slot k of n, starting at the top */
  var ell = function (cx, cy, rx, ry, k, n) {
    var t = (-90 + 360 * k / n) * Math.PI / 180;
    return [Math.round(cx + rx * Math.cos(t) - 17), Math.round(cy + ry * Math.sin(t) - 22)];
  };
  var mesh = function (pts) {
    var d = '';
    for (var i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) {
      d += 'M' + (pts[i][0] + 17) + ' ' + (pts[i][1] + 22) + 'L' + (pts[j][0] + 17) + ' ' + (pts[j][1] + 22);
    }
    return d;
  };
  var kv = function (id, k, v, cls) {
    return '<div class="dtm-p-kv' + (cls ? ' ' + cls : '') + '" id="' + id + '"><i>' + k + '</i><b id="' + id + '-v">' + v + '</b></div>';
  };

  var S = [];

  /* ======================= 1. Case: merging two teams ======================= */
  var MG = pre('mg');
  var MG_ATLAS = { n: 5, out: 8 }, MG_BIRCH = { n: 4, out: 6 };
  var MG_N = MG_ATLAS.n + MG_BIRCH.n;
  var MG_L0 = lines(MG_ATLAS.n) + lines(MG_BIRCH.n);                 /* 16 */
  var MG_LA = lines(MG_N);                                            /* 36 */
  var MG_SQ = [[0, 1, 5, 2, 6], [3, 7, 4, 8]];                        /* figure indexes per mixed squad */
  var MG_LB = lines(MG_SQ[0].length) + lines(MG_SQ[1].length) + 1;    /* 17: + one lead-to-lead link */
  var MG_OUT0 = MG_ATLAS.out + MG_BIRCH.out;                          /* 14 items a week before */
  var MG_WK = [9, 10, 12, 13, 15, 16];                                /* items a week after the merge */
  var MG_LOW = Math.min.apply(null, MG_WK);
  var MG_DIP = Math.round((MG_OUT0 - MG_LOW) / MG_OUT0 * 100);        /* 36 */
  var MG_BACK = (function () { for (var k = 0; k < MG_WK.length; k++) if (MG_WK[k] >= MG_OUT0) return k + 1; return -1; })();
  var MG_ROTA = [MG_ATLAS.n, MG_BIRCH.n, MG_N].map(function (n) { return Math.round(52 / n); });   /* on-call weeks a year */
  var MG_MAXW = Math.max.apply(null, MG_WK.concat([MG_OUT0]));
  chk(MG_L0 === 16 && MG_LA === 36 && MG_LB === 17 && MG_OUT0 === 14 && MG_DIP === 36 && MG_BACK === 5 &&
    MG_ROTA.join() === '10,13,6' && MG_SQ[0].length + MG_SQ[1].length === MG_N, 'merge data');

  var MG_P0 = range(MG_N).map(function (k) { return k < 5 ? ell(107, 130, 52, 44, k, 5) : ell(292, 130, 46, 40, k - 5, 4); });
  var MG_PA = range(MG_N).map(function (k) { return ell(200, 132, 140, 52, k, MG_N); });
  var MG_PB = [];
  MG_SQ[0].forEach(function (f, s) { MG_PB[f] = ell(107, 130, 52, 44, s, 5); });
  MG_SQ[1].forEach(function (f, s) { MG_PB[f] = ell(292, 130, 46, 40, s, 4); });
  var MG_F = many(MG, 'f', MG_N);
  var mgPlace = function (a, P) { range(MG_N).forEach(function (k) { a.move(MG('f' + k), P[k][0], P[k][1]); }); };
  var MG_H = [
    { k: 'プランニング', a: 'Scrum · 2 週間スプリント', b: 'Kanban · WIP 上限 3', d: 'Kanban ＋ 2 週ごとのレビュー' },
    { k: 'コードレビュー', a: '承認 2 件', b: '承認 1 件', d: '承認 1 件、危険な変更はペアで' },
    { k: 'スタンドアップ', a: '09:30 · 15 分', b: 'チャットで非同期', d: 'スクワッドごとに 15 分のスタンドアップ' },
    { k: 'オンコール', a: '5 人の独自当番表', b: '4 人の独自当番表', d: '9 人で 1 つの共有当番表' }
  ];
  var mgBar = function (k, label, v, t) {
    return '<div class="dtm-p-brow ' + t + ' hidden" id="' + MG('r' + k) + '"><span class="dtm-p-bl">' + label + '</span>' +
      '<span class="dtm-p-trk"><i style="width:' + (v / MG_LA * 100).toFixed(1) + '%"></i></span><b>' + v + '</b></div>';
  };
  var mgCol = function (k, label, v) {
    var t = v >= MG_OUT0 ? 'green' : (k <= 3 ? 'red' : 'amber');
    if (k === 0) t = 'blue';
    return '<span class="dtm-p-col ' + t + ' hidden" id="' + MG('c' + k) + '"><b>' + v + '</b>' +
      '<i style="height:' + Math.round(v / MG_MAXW * 52) + 'px"></i><small>' + label + '</small></span>';
  };

  S.push({
    level: 'pro', id: 'tm-merging-teams', title: 'ケース：2 つのチームの統合', pillar: '組織再編', file: 'merge-plan.md',
    tag: 'Hikari Pay は 2 つの決済チームを 1 つのプロダクトグループに統合します。数字で形を選び、衝突する習慣をオープンに決め、生産性の落ち込みに備えます。',
    code: [
      '# 事例：Hikari Pay が 2 チームを統合',
      'Atlas：5 人、スクラム、週 8 件',
      'Birch：4 人、カンバン、週 6 件',
      '現在の経路：10 + 6 = 16',
      '# 案 A：9 人の 1 チーム',
      '- 9×8/2 = 36 本、9 人のスタンドアップ',
      '# 案 B：顧客フローで 2 スクワッド',
      '- 入金（5）+ 出金（4）、メンバーは混成',
      '- 10 + 6 + リーダー間 1 = 17 本 ✓',
      '# 食い違う習慣：1 つずつ決める',
      '- 計画、コードレビュー、スタンドアップ、オンコール',
      '- 1 つ選び、4 週間試し、振り返りで見直す',
      '- 「大きいチームのやり方が勝つ」ではない',
      '# 9 人全員で 1 つのオンコール当番表',
      '- 以前は 5 週に 1 週（Atlas）、4 週に 1 週（Birch）',
      '- 今は 9 週に 1 週：年に約 6 週',
      '# 落ち込みを想定し、測る',
      '- 第 1～3 週：9、10、12 件（最悪で −36%）',
      '- 第 5 週：15 件、以前の 14 件を上回る',
      '（早く混ぜると「私たち対あの人たち」を防げる）'
    ].join('\n'),
    html: svg(
      path(MG('m0'), mesh(MG_P0.slice(0, 5)) + mesh(MG_P0.slice(5)), 'dtm-p-mesh green dtm-p-off') +
      path(MG('ma'), mesh(MG_PA), 'dtm-p-mesh red dtm-p-off') +
      path(MG('mb'), mesh(MG_SQ[0].map(function (f) { return MG_PB[f]; })) + mesh(MG_SQ[1].map(function (f) { return MG_PB[f]; })), 'dtm-p-mesh green dtm-p-off') +
      path(MG('ml'), 'M 107 86 Q 200 38 292 90', 'dtm-p-mesh dtm-p-link purple dtm-p-off')) +
      I(MG('z0'), 20, 36, '<span class="region-l" id="' + MG('z0l') + '">Atlas · 5 人</span>', { w: 175, h: 188, cls: 'region dtm-p-zone blue hidden' }) +
      I(MG('z1'), 205, 36, '<span class="region-l" id="' + MG('z1l') + '">Birch · 4 人</span>', { w: 175, h: 188, cls: 'region dtm-p-zone amber hidden' }) +
      I(MG('za'), 20, 36, '<span class="region-l">1 チーム · 9 人</span>', { w: 360, h: 188, cls: 'region dtm-p-zone red hidden' }) +
      range(MG_N).map(function (k) { return fig(MG('f' + k), MG_P0[k][0], MG_P0[k][1], k < 5 ? 'blue' : 'amber', 'hidden'); }).join('') +
      I(MG('lines'), 20, 236, '<div class="hd">コミュニケーション経路</div>' +
        mgBar(0, '統合前 · 2 チーム', MG_L0, 'blue') + mgBar(1, 'A · 9 人の 1 チーム', MG_LA, 'red') + mgBar(2, 'B · 混成スクワッド 2 つ', MG_LB, 'green') +
        '<div class="dtm-p-verdict green hidden" id="' + MG('pick') + '">B を選ぶ：経路は 36 本ではなく 17 本</div>', { w: 360, cls: 'card gray hidden' }) +
      I(MG('tbl'), 404, 28, '<div class="dtm-p-hrow dtm-p-hhead"><span></span><span>Atlas</span><span>Birch</span></div>' +
        MG_H.map(function (h, k) {
          return '<div class="dtm-p-hrow gray" id="' + MG('h' + k) + '"><b class="dtm-p-hk">' + h.k + '</b>' +
            '<span class="dtm-p-hc blue" id="' + MG('ha' + k) + '">' + h.a + '</span><span class="dtm-p-hc amber" id="' + MG('hb' + k) + '">' + h.b + '</span>' +
            '<span class="dtm-p-hd hidden" id="' + MG('hd' + k) + '">✓ ' + h.d + '</span></div>';
        }).join(''), { w: 376, cls: 'card purple dtm-p-tbl hidden' }) +
      I(MG('rota'), 20, 236, '<div class="hd">オンコール · 共有当番表 1 つ</div><div class="dtm-p-rota">' +
        range(MG_N).map(function (k) { return '<span class="dtm-p-rc ' + (MG_SQ[0].concat(MG_SQ[1])[k] < 5 ? 'blue' : 'amber') + '">' + (k + 1) + '</span>'; }).join('') + '</div>' +
        kv(MG('rk0'), '統合前 · 1 人あたり', '年 10–13 週') + kv(MG('rk1'), '統合後 · 1 人あたり', '年約 6 週', 'green'),
        { w: 360, cls: 'card green hidden' }) +
      I(MG('chart'), 20, 236, '<div class="hd">週あたりの完了アイテム数</div><div class="dtm-p-chart">' +
        '<i class="dtm-p-base" style="bottom:' + (16 + Math.round(MG_OUT0 / MG_MAXW * 52)) + 'px"></i>' +
        mgCol(0, '前', MG_OUT0) + MG_WK.map(function (v, k) { return mgCol(k + 1, '第' + (k + 1), v); }).join('') +
        '</div><div class="dtm-p-note" id="' + MG('cn') + '">–</div>', { w: 360, cls: 'card blue hidden' }) +
      moral(MG('moral'), '数字で形を選び、習慣はオープンに決め、落ち込みを想定する'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Hikari Pay には 2 つの決済チームがあります：<b>Atlas</b>（5 人）と <b>Birch</b>（4 人）。チーム内のコミュニケーション経路は 10 + 6 = <b>' + MG_L0 + '</b> 本です。', run: function (a) {
        a.show(MG('z0 z1') + ' ' + MG_F + ' ' + MG('lines r0'));
        a.rm(MG('m0'), 'dtm-p-off');
      }, wait: 3000 },
      { line: [4, 5], say: '組織再編で、両チームが 1 つのプロダクトを担当することになりました。<b>案 A</b>：9 人の 1 チーム。経路は <b>' + MG_LA + '</b> 本、スタンドアップは 9 人になります。', run: function (a) {
        a.hide(MG('z0 z1')); a.show(MG('za'));
        a.add(MG('m0'), 'dtm-p-off'); mgPlace(a, MG_PA);
        a.later(600, function () { a.rm(MG('ma'), 'dtm-p-off'); });
        a.show(MG('r1')); a.flash(MG('r1'), 'shake');
      }, wait: 3000 },
      { line: [6, 7, 8], say: '<b>案 B</b>：顧客フローで 2 つのスクワッドに分け、それぞれに両方の旧チームのメンバーを入れます。経路はわずか <b>' + MG_LB + '</b> 本です。', run: function (a) {
        a.hide(MG('za')); a.add(MG('ma'), 'dtm-p-off');
        a.text(MG('z0l'), 'スクワッド · 入金 · 5'); a.text(MG('z1l'), 'スクワッド · 出金 · 4');
        tone(a, MG('z0 z1'), 'green'); a.show(MG('z0 z1'));
        mgPlace(a, MG_PB);
        a.later(600, function () { a.rm(MG('mb ml'), 'dtm-p-off'); });
        a.show(MG('r2 pick'));
      }, wait: 3200 },
      { line: [9, 10], say: '次は<b>習慣</b>です。2 つのチームは、計画、レビュー、ミーティング、オンコールのやり方がそれぞれ違います。', run: function (a) {
        a.show(MG('tbl'));
        tone(a, many(MG, 'h', 4), 'red'); a.flash(MG('tbl'), 'shake');
      }, wait: 2800 },
      { line: [11, 12], say: '1 つずつオープンに決めます：<b>1 つを選び、4 週間試し、振り返りでレビューする</b>。「大きいチームのやり方が勝つ」ではありません。', run: function (a) {
        range(4).forEach(function (k) {
          a.later(k * 350, function () { a.show(MG('hd' + k)); tone(a, MG('h' + k), 'green'); a.add(MG('ha' + k + ' hb' + k), 'dim'); });
        });
      }, wait: 3200 },
      { line: [13, 14, 15], say: '<b>9 人で 1 つのオンコール当番表</b>を共有します：各自の当番は年に約 ' + MG_ROTA[2] + ' 週になります。これまでは年 ' + MG_ROTA[0] + '–' + MG_ROTA[1] + '.', run: function (a) {
        a.hide(MG('lines')); a.show(MG('rota')); a.flash(MG('rk1'), 'changed');
      }, wait: 3000 },
      { line: [16, 17], say: '<b>落ち込み</b>を想定しておきます：以前は週 14 件完了していましたが、第 1 週の完了数は ' + MG_LOW + ' (−' + MG_DIP + '%)。これは混乱期であって、失敗ではありません。', run: function (a) {
        a.hide(MG('rota')); a.show(MG('chart'));
        range(4).forEach(function (k) { a.later(k * 220, function () { a.show(MG('c' + k)); }); });
        a.set(MG('cn'), '−' + MG_DIP + '%（最悪時・第 1 週）');
        tone(a, MG('cn'), 'red');
      }, wait: 3200 },
      { line: [18], say: '推測せずに測ります：<b>第 ' + MG_BACK + '週</b>には、統合後のグループが以前の週 14 件を再び上回ります。', run: function (a) {
        range(3).forEach(function (k) { a.later(k * 220, function () { a.show(MG('c' + (k + 4))); }); });
        a.set(MG('cn'), '第 ' + MG_BACK + '：以前の水準を回復 · 旧 ' + MG_OUT0);
        tone(a, MG('cn'), 'green');
      }, wait: 3000 },
      { line: [19], say: '初日から旧チームをまたいでメンバーを混ぜることで、「私たち対あの人たち」が始まる前に防げます。', run: function (a) {
        a.show(MG('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Case: onboarding a new engineer ======================= */
  var OB = pre('ob');
  var OB_ADHOC = [0, 10, 20, 30, 40, 50, 60, 70];      /* % of a full teammate’s output, weeks 1–8 */
  var OB_PLAN = [10, 30, 50, 65, 80, 90, 100, 100];
  var lost = function (r) { return sum(r.map(function (p) { return 100 - p; })) / 100; };   /* person-weeks */
  var OB_LOST = [lost(OB_ADHOC), lost(OB_PLAN)];
  var OB_BUDDY_H = 4 * 4, OB_WEEK_H = 40;
  var OB_BUDDY = OB_BUDDY_H / OB_WEEK_H;
  var OB_NET = r2(OB_LOST[0] - OB_LOST[1] - OB_BUDDY);
  var OB_FIRST = [12, 2];                               /* day the first change is merged */
  var OB_FULL = OB_PLAN.indexOf(100) + 1;               /* week 7 */
  chk(OB_LOST[0] === 5.2 && OB_LOST[1] === 2.75 && OB_BUDDY === 0.4 && OB_NET === 2.05 && OB_FULL === 7 &&
    OB_ADHOC[7] === 70, 'onboarding data');
  var obX = function (w) { return 74 + (w - 1) * 54; };
  var obY = function (p) { return 222 - p * 1.6; };
  var obCurve = function (r) { return r.map(function (p, k) { return (k ? 'L ' : 'M ') + obX(k + 1) + ' ' + obY(p); }).join(' '); };
  var obGap = function (r) {
    return 'M ' + obX(1) + ' ' + obY(100) + ' L ' + obX(8) + ' ' + obY(100) + ' ' +
      r.slice().reverse().map(function (p, k) { return 'L ' + obX(8 - k) + ' ' + obY(p); }).join(' ') + ' Z';
  };
  /* area between the two curves: the output the plan wins back */
  var obBetween = function () {
    return obCurve(OB_PLAN) + ' ' + OB_ADHOC.slice().reverse().map(function (p, k) { return 'L ' + obX(8 - k) + ' ' + obY(p); }).join(' ') + ' Z';
  };
  var OB_ROWS = [
    ['PC ＋ アクセス権', '3 日目 ✗', '初日までに準備済み ✓'],
    ['バディ', '誰もいない ✗', 'Ken、週 4 時間 ✓'],
    ['最初のタスク', 'なし ✗', '小さな本物のバグ ✓'],
    ['最初の変更のマージ', 'day 12', 'day 2 ✓']
  ];
  chk(OB_ROWS[3][1] === 'day ' + OB_FIRST[0] && OB_ROWS[3][2] === 'day ' + OB_FIRST[1] + ' ✓', 'onboarding rows');
  var obSet = function (a, k, v) { a.set(OB('k' + k + '-v'), OB_ROWS[k][v + 1]); tone(a, OB('k' + k), v ? 'green' : 'red'); };
  var OB_GOALS = [
    ['30 日', '小さな修正を 3 件リリース'],
    ['60 日', '中規模の機能を担当'],
    ['90 日', 'オンコール当番に参加']
  ];

  S.push({
    level: 'pro', id: 'tm-onboarding', title: 'ケース：新しいエンジニアのオンボーディング', pillar: 'オンボーディング', file: 'onboarding-plan.md',
    tag: 'Nori Health は Mia を 2 回採用します。1 回目は計画なし、2 回目はバディ、最初のタスク、30-60-90 日目標つき。そして計画で何が節約できるかを数えます。',
    code: [
      '# 事例：Nori Health が Mia を採用',
      '計画なしの初日：PC は 3 日目、',
      '「誰にでも聞いて」。立ち上がりの担当者なし',
      '- 立ち上がり：第 8 週で一人前の 0% → 70%',
      '- 最初の変更のマージ：12 日目',
      '',
      '# 初日の前に',
      '- PC、アカウント、リポジトリ権限を準備',
      '- 指名されたバディ：Ken、週 4 時間、4 週間',
      '- 小さな本物の最初のタスク',
      '# 30 · 60 · 90 日',
      '30：小さな修正を出し、システム図を描く',
      '60：中規模の機能を担当（レビュー付き）',
      '90：オンコールに参加し、自立して働く',
      '# 8 週間の数字',
      '- 失われた生産量：5.2 → 2.75 人週',
      '- バディのコスト：16 時間 = 0.4 人週',
      '- 正味：1 人の採用で約 2 人週の節約',
      '# 第 2 週のチェックイン：「何がわかりにくかった？」',
      '- つまずいたドキュメントを直す',
      '（採用のたびに次が楽になる）'
    ].join('\n'),
    html: svg(
      path(OB('ax'), 'M 62 50 L 62 222 L 470 222', 'dtm-p-axis hidden') +
      path(OB('top'), 'M 62 ' + obY(100) + ' L 470 ' + obY(100), 'dtm-p-gridl hidden') +
      path(OB('g0'), obBetween(), 'dtm-p-gap green dtm-p-off') +
      path(OB('g1'), obGap(OB_PLAN), 'dtm-p-gap gray dtm-p-off') +
      wire(OB('c0'), obCurve(OB_ADHOC), { cls: 'dtm-p-curve red', marker: 'none' }) +
      wire(OB('c1'), obCurve(OB_PLAN), { cls: 'dtm-p-curve green', marker: 'none' })) +
      I(OB('yl'), 70, 30, '↑ <b>一人前のメンバーに対する生産量の %</b>', { cls: 'label hidden' }) +
      I(OB('y100'), 18, obY(100) - 8, '100%', { w: 40, cls: 'dtm-p-tick hidden' }) +
      I(OB('y0'), 18, obY(0) - 8, '0%', { w: 40, cls: 'dtm-p-tick hidden' }) +
      range(8).map(function (k) { return I(OB('x' + k), obX(k + 1) - 12, 228, String(k + 1), { w: 24, cls: 'dtm-p-tick dtm-p-c hidden' }); }).join('') +
      I(OB('xl'), 230, 244, '入社日からの週数 →', { w: 240, cls: 'dtm-p-tick dtm-p-r hidden' }) +
      I(OB('l0'), 360, 140, '計画なし', { w: 92, cls: 'dtm-p-clab red hidden' }) +
      I(OB('l1'), 330, 36, '計画あり', { w: 104, cls: 'dtm-p-clab green hidden' }) +
      fig(OB('mia'), 500, 30, 'blue') + I(OB('mian'), 483, 76, 'Mia', { w: 68, cls: 'tm-name' }) +
      fig(OB('ken'), 742, 30, 'green', 'hidden') + I(OB('kenn'), 725, 76, 'Ken', { w: 68, cls: 'tm-name hidden' }) +
      I(OB('bub'), 548, 34, '「誰に聞けばいいの？」', { w: 180, cls: 'tm-bub tm-think gray hidden' }) +
      I(OB('list'), 490, 100, '<div class="hd" id="' + OB('lh') + '">Mia のスタート · 計画なし</div>' +
        OB_ROWS.map(function (r, k) { return kv(OB('k' + k), r[0], '–'); }).join(''), { w: 290, cls: 'card gray hidden' }) +
      I(OB('goals'), 20, 262, '<div class="hd">第 1 週に合意した目標</div><div class="dtm-p-goals">' +
        OB_GOALS.map(function (g, k) { return '<div class="dtm-p-goal hidden" id="' + OB('gl' + k) + '"><b>' + g[0] + '</b><span>' + g[1] + '</span></div>'; }).join('') +
        '</div><div class="dtm-p-note hidden" id="' + OB('fix') + '">第 2 週のチェックイン → わかりにくいドキュメントを 3 件修正</div>', { w: 450, cls: 'card purple hidden' }) +
      I(OB('num'), 490, 252, '<div class="hd">8 週間のコスト · 人週</div>' +
        kv(OB('n0'), '失われた生産量 · 計画なし', String(OB_LOST[0]), 'red') +
        kv(OB('n1'), '失われた生産量 · 計画あり', String(OB_LOST[1]), 'green') +
        kv(OB('n2'), 'バディの時間 · ' + OB_BUDDY_H + ' 時間', String(OB_BUDDY), 'amber') +
        '<div class="dtm-p-verdict green">純節約： ' + OB_NET + ' 人週</div>', { w: 290, cls: 'card green hidden' }) +
      moral(OB('moral'), 'オンボーディングは担当者のいる計画であり、「誰にでも聞いて」ではない'),
    steps: [
      { line: [0, 1, 2], say: 'Mia が Nori Health に入社します。<b>計画なし</b>では、PC が届くのは 3 日目で、「誰にでも聞いて」と言われるだけです。', run: function (a) {
        a.show(OB('list bub'));
        range(3).forEach(function (k) { obSet(a, k, 0); });
        a.set(OB('k3-v'), '…'); tone(a, OB('k3'), null);
      }, wait: 3000 },
      { line: [3, 4], say: '生産量の伸びはゆっくりで、第 8 週でも一人前のメンバーの <b>70%</b> にとどまります。最初の変更のマージは <b>day ' + OB_FIRST[0] + '</b>.', run: function (a) {
        a.show(OB('ax top yl y100 y0 xl') + ' ' + many(OB, 'x', 8));
        a.draw(OB('c0'));
        a.later(700, function () { a.show(OB('l0')); });
        obSet(a, 3, 0);
      }, wait: 3000 },
      { line: [6, 7, 8, 9], say: 'もう一度、今度は<b>計画あり</b>で：アクセス権は初日前に準備済み、<b>Ken</b> が指名されたバディで、小さな本物のタスクが待っています。', run: function (a) {
        a.text(OB('lh'), 'Mia のスタート · 計画あり'); tone(a, OB('list'), 'green');
        a.show(OB('ken kenn'));
        range(3).forEach(function (k) { a.later(k * 300, function () { obSet(a, k, 1); }); });
        a.text(OB('bub'), '「Ken、私の修正を見てもらえますか？」'); a.rm(OB('bub'), 'tm-think'); tone(a, OB('bub'), 'blue');
      }, wait: 3200 },
      { line: [9], say: 'Mia は最初のタスクで Ken とペアを組みます。最初の変更のマージは <b>day ' + OB_FIRST[1] + '</b>.', run: function (a) {
        a.send(OB('mia'), OB('ken'), 'PR', 'ok');
        a.later(700, function () { obSet(a, 3, 1); });
        a.text(OB('bub'), '「初めての変更が本番に出ました！」'); tone(a, OB('bub'), 'green');
      }, wait: 2800 },
      { line: [10, 11, 12, 13], say: '第 1 週に <b>30 · 60 · 90 日目標</b>に合意するので、Mia は「うまくやれている」とはどういうことかがわかります。', run: function (a) {
        a.show(OB('goals'));
        range(3).forEach(function (k) { a.later(k * 300, function () { a.show(OB('gl' + k)); }); });
      }, wait: 3000 },
      { line: [14, 15], say: '計画ありでは、Mia は<b>第 ' + OB_FULL + '週で一人前の生産量</b>に達します。灰色の部分は立ち上がり中にまだ失われている生産量、緑の部分は計画で取り戻した分です。', run: function (a) {
        a.draw(OB('c1'));
        a.later(700, function () { a.show(OB('l1')); a.rm(OB('g0 g1'), 'dtm-p-off'); });
      }, wait: 3200 },
      { line: [15, 16, 17], say: '失われる生産量は ' + OB_LOST[0] + ' → ' + OB_LOST[1] + ' 人週に減ります。Ken の ' + OB_BUDDY_H + ' 時間のコストは ' + OB_BUDDY + '人週なので、計画による節約は約 <b>' + OB_NET + '</b>.', run: function (a) {
        a.show(OB('num'));
        range(3).forEach(function (k) { a.later(k * 250, function () { a.flash(OB('n' + k), 'changed'); }); });
      }, wait: 3400 },
      { line: [18, 19], say: '第 2 週のチェックインで「何がわかりにくかった？」と聞き、<b>そのドキュメントを直します</b>。次の新メンバーはもっと早く立ち上がれます。', run: function (a) {
        a.text(OB('bub'), '「デプロイ手順書が古くなっていました。」'); tone(a, OB('bub'), 'purple');
        a.show(OB('fix'));
      }, wait: 3000 },
      { line: [20], say: '良いオンボーディングには担当者と計画があり、新メンバーが入るたびに少しずつ良くなります。', run: function (a) {
        a.show(OB('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Case: a team health check ======================= */
  var HC = pre('hc');
  var HC_N = 7;
  /* votes are [green, amber, red] counts from 7 people */
  var HC_A = [
    { name: '価値の提供', q2: [5, 2, 0], q3: [5, 2, 0] },
    { name: 'リリースのしやすさ', q2: [4, 3, 0], q3: [1, 3, 3] },
    { name: '楽しさ', q2: [4, 2, 1], q3: [4, 3, 0] },
    { name: '学習', q2: [3, 4, 0], q3: [3, 3, 1] },
    { name: '明確なミッション', q2: [5, 2, 0], q3: [6, 1, 0] },
    { name: '周囲からの支援', q2: [3, 3, 1], q3: [2, 4, 1] }
  ];
  var HC_Q4 = [4, 3, 0];                     /* Easy to release, next quarter */
  var hcScore = function (v) { return Math.round((2 * v[0] + v[1]) / (2 * HC_N) * 100); };
  var HC_S2 = HC_A.map(function (r) { return hcScore(r.q2); });
  var HC_S3 = HC_A.map(function (r) { return hcScore(r.q3); });
  var HC_D = HC_S3.map(function (s, k) { return s - HC_S2[k]; });
  var HC_DROP = HC_D.indexOf(Math.min.apply(null, HC_D));
  var HC_LOW2 = range(HC_A.length).sort(function (x, y) { return HC_S3[x] - HC_S3[y]; }).slice(0, 2);
  var HC_S4 = hcScore(HC_Q4);
  chk(HC_A.every(function (r) { return sum(r.q2) === HC_N && sum(r.q3) === HC_N; }) && sum(HC_Q4) === HC_N &&
    HC_S2.join() === '86,79,71,71,86,64' && HC_S3.join() === '86,36,79,64,93,57' &&
    HC_DROP === 1 && HC_D[1] === -43 && HC_LOW2.join() === '1,5' && HC_S4 === 79, 'health data');
  var HC_TONE = ['green', 'amber', 'red'];
  var hcDots = function (v) {
    var out = '';
    v.forEach(function (n, c) { for (var j = 0; j < n; j++) out += '<i class="dtm-p-vote ' + HC_TONE[c] + '"></i>'; });
    return out;
  };
  var hcTone = function (s) { return s >= 75 ? 'green' : s >= 50 ? 'amber' : 'red'; };
  var hcDelta = function (d) { return d > 0 ? '↑ +' + d : d < 0 ? '↓ ' + d : '→ 0'; };
  var HC_ROWS = many(HC, 'r', HC_A.length);

  S.push({
    level: 'pro', id: 'tm-health-check', title: 'ケース：チームのヘルスチェックを行う', pillar: 'チームの健全性', file: 'health-check.md',
    tag: 'Kaze Logistics の Orbit チームは四半期ごとに 6 つの領域に投票し、下がったものを見つけ、理由を聞き、多くても 2 つに取り組みます。',
    code: [
      '# 事例：Kaze Logistics · Orbit チーム',
      '四半期ごとに 7 人が 6 つの領域に投票',
      '- 緑：問題なし · 黄：多少の問題',
      '- 赤：かなり良くない',
      '- 投票は匿名',
      '# スコア = (2 × 緑 + 黄) ÷ (2 × 7)',
      '- 100% = すべて緑、0% = すべて赤',
      '# 前四半期と比べる',
      '- リリースのしやすさ：79% → 36%（−43）',
      '# 直す前に理由を聞く',
      '- 「デプロイは手動で、毎回 2 時間」',
      '- 「不安定なテストが 4 回に 1 回失敗する」',
      '# 手を打つのは最大 2 領域',
      '- 最も低い 2 つ：リリース、支援',
      '- 各アクションに担当者と期日',
      '# 翌四半期に再チェック',
      '- リリースのしやすさ：36% → 79%',
      '# このスコアでチームを順位付けしない',
      '- 良く見せようと緑に投票するようになる',
      '- チームは自分の過去とだけ比べる'
    ].join('\n'),
    html: svg() +
      I(HC('head'), 20, 30, '<span>領域</span><span>7 票</span><span>スコア</span><span>Q2 比</span>', { w: 484, cls: 'dtm-p-arow dtm-p-ahead hidden' }) +
      HC_A.map(function (r, k) {
        return I(HC('r' + k), 20, 54 + k * 42, '<b class="dtm-p-an">' + r.name + '</b>' +
          '<span class="dtm-p-dots hidden" id="' + HC('d' + k) + '">' + hcDots(r.q3) + '</span>' +
          '<span class="dtm-p-sc"><span class="dtm-p-trk"><i id="' + HC('b' + k) + '"></i></span><b id="' + HC('s' + k) + '">–</b></span>' +
          '<b class="dtm-p-dl" id="' + HC('x' + k) + '"></b>', { w: 484, h: 34, cls: 'dtm-p-arow gray hidden' });
      }).join('') +
      I(HC('why'), 520, 26, '<div class="hd">なぜ下がった？ チームに聞く</div>' +
        '<div class="dtm-p-quote">「デプロイが手作業で、1 回 2 時間かかる」</div>' +
        '<div class="dtm-p-quote">「不安定なテストが 4 回に 1 回失敗する」</div>', { w: 260, cls: 'card red hidden' }) +
      I(HC('act'), 520, 140, '<div class="hd">取り組むのは多くても 2 つ</div>' +
        '<div class="dtm-p-act hidden" id="' + HC('a0') + '"><b>リリースのしやすさ</b><span>デプロイを自動化し、不安定なテストを直す</span><small>Lina · 9/30 まで</small></div>' +
        '<div class="dtm-p-act hidden" id="' + HC('a1') + '"><b>周囲からの支援</b><span>毎週のプラットフォーム相談時間</span><small>Tom · 9/15 まで</small></div>',
        { w: 260, cls: 'card amber hidden' }) +
      I(HC('q4'), 520, 302, '<div class="hd">翌四半期に再チェック</div>' +
        '<div class="dtm-p-brow red"><span class="dtm-p-bl" style="width:96px">Q3 · 対策前</span><span class="dtm-p-trk"><i style="width:' + HC_S3[1] + '%"></i></span><b>' + HC_S3[1] + '%</b></div>' +
        '<div class="dtm-p-brow green"><span class="dtm-p-bl" style="width:96px">Q4 · 対策後</span><span class="dtm-p-trk"><i style="width:' + HC_S4 + '%"></i></span><b>' + HC_S4 + '%</b></div>',
        { w: 260, cls: 'card green hidden' }) +
      I(HC('warn'), 20, 314, '<div class="hd">⚠ このスコアでチームを順位付けしない</div>' +
        '<p class="dtm-p-p">マネージャーがチームを比べると、みんな見栄えのために緑に投票し、チェックは本当のことを伝えなくなります。チームは自分たちの過去とだけ比べましょう。</p>',
        { w: 484, cls: 'card red hidden' }) +
      moral(HC('moral'), 'ヘルスチェックは会話の始まりであって、得点表ではない'),
    steps: [
      { line: [0, 1], say: '四半期に 1 回、Kaze Logistics の <b>Orbit</b> チームの 7 人が、チーム生活の<b>6 つの領域</b>を評価します。', run: function (a) {
        a.show(HC('head'));
        range(HC_A.length).forEach(function (k) { a.later(k * 140, function () { a.show(HC('r' + k)); }); });
      }, wait: 2800 },
      { line: [2, 3, 4], say: '各自が領域ごとに<b>緑・黄・赤</b>で投票します。匿名なので、票は正直なままです。', run: function (a) {
        range(HC_A.length).forEach(function (k) { a.later(k * 160, function () { a.show(HC('d' + k)); }); });
      }, wait: 2900 },
      { line: [5, 6], say: '票をスコアにします：<b>(2 × 緑 + 黄) ÷ 14</b>。すべて緑なら 100%、すべて赤なら 0% です。', run: function (a) {
        HC_A.forEach(function (r, k) {
          a.css(HC('b' + k), 'width', HC_S3[k] + '%'); a.set(HC('s' + k), HC_S3[k] + '%');
          tone(a, HC('r' + k), hcTone(HC_S3[k]));
        });
      }, wait: 3000 },
      { line: [7, 8], say: '前四半期と比べます。ほとんどの領域は少し動いただけですが、<b>リリースのしやすさ</b>は ' + HC_S2[1] + '% → ' + HC_S3[1] + '% (' + HC_D[1] + ').', run: function (a) {
        HC_D.forEach(function (d, k) { a.set(HC('x' + k), hcDelta(d)); tone(a, HC('x' + k), d > 0 ? 'green' : d < 0 ? 'red' : 'gray'); });
        a.add(HC('r' + HC_DROP), 'glow'); a.flash(HC('r' + HC_DROP), 'shake');
      }, wait: 3200 },
      { line: [9, 10, 11], say: '何かを直す前に、<b>理由を聞きます</b>。チームは 2 つの原因を挙げます：手作業のデプロイと不安定なテストです。', run: function (a) {
        a.show(HC('why'));
      }, wait: 3000 },
      { line: [12, 13, 14], say: '取り組むのは<b>多くても 2 つ</b>の領域（最も低い 2 つ）だけ。各アクションには<b>担当者と期日</b>を付けます。', run: function (a) {
        a.rm(HC('r' + HC_DROP), 'glow');
        a.add(HC_ROWS, 'dim'); a.rm(HC_LOW2.map(function (k) { return HC('r' + k); }).join(' '), 'dim');
        a.show(HC('act'));
        range(2).forEach(function (k) { a.later(k * 400, function () { a.show(HC('a' + k)); }); });
      }, wait: 3200 },
      { line: [15, 16], say: '翌四半期に再チェック：<b>リリースのしやすさ</b>は ' + HC_S4 + '% に戻りました。アクションは効果がありました。', run: function (a) {
        a.rm(HC_ROWS, 'dim');
        a.show(HC('q4')); a.flash(HC('q4'), 'changed');
      }, wait: 3000 },
      { line: [17, 18, 19], say: '落とし穴が 1 つ：マネージャーがこのスコアで<b>チームを順位付け</b>すると、みんな見栄えのために緑に投票し、チェックが機能しなくなります。', run: function (a) {
        a.show(HC('warn'));
      }, wait: 3200 },
      { say: 'このチェックはチームのためのもの。得点表ではなく、正しい会話を始めるための手段です。', run: function (a) {
        a.show(HC('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Case: from handoffs to a cross-functional team ======================= */
  var CF = pre('cf');
  var CF_SK = ['デザイン', 'バックエンド', 'フロントエンド', 'QA'];
  /* component teams: [lane, wait days, work days]; the last two are the bug bouncing back */
  var CF_PATH = [[0, 4, 3], [1, 6, 5], [2, 5, 4], [3, 4, 2], [1, 3, 2], [3, 0, 1]];
  var CF_FIRST = 4;                                   /* first pass = the first four handoffs */
  var cfSegs = (function () {
    var t = 0, out = [];
    CF_PATH.forEach(function (p, j) {
      if (p[1]) out.push({ lane: p[0], s: t, n: p[1], wait: true, j: j });
      out.push({ lane: p[0], s: t + p[1], n: p[2], wait: false, j: j });
      t += p[1] + p[2];
    });
    return out;
  })();
  var CF_LEAD0 = sum(CF_PATH.map(function (p) { return p[1] + p[2]; }));
  var CF_PASS = sum(CF_PATH.slice(0, CF_FIRST).map(function (p) { return p[1] + p[2]; }));
  var CF_WORK1 = sum(CF_PATH.slice(0, CF_FIRST).map(function (p) { return p[2]; }));
  var CF_WAIT1 = sum(CF_PATH.slice(0, CF_FIRST).map(function (p) { return p[1]; }));
  var CF_HAND = CF_PATH.length;
  /* one team: [row, start, days, skill index or -1 for waiting] */
  var CF_TEAM = [[0, 0, 1, -1], [0, 1, 3, 0], [0, 4, 5, 1], [1, 4, 4, 2], [0, 9, 2, 3], [0, 11, 1, 1]];
  var CF_LEAD1 = Math.max.apply(null, CF_TEAM.map(function (s) { return s[1] + s[2]; }));
  var CF_X = r2(CF_LEAD0 / CF_LEAD1);
  var CF_PPL = [['Aiko', [0]], ['Ben', [1]], ['Chen', [1, 2]], ['Dana', [2]], ['Eli', [3]], ['Fumi', [1]]];
  var CF_NEW = [[2, 0], [3, 3]];                        /* [person, skill] learned by pairing */
  var cfCount = function (extra) {
    return CF_SK.map(function (_, s) {
      return CF_PPL.filter(function (p, i) { return p[1].indexOf(s) !== -1 || (extra && extra.some(function (e) { return e[0] === i && e[1] === s; })); }).length;
    });
  };
  var CF_C0 = cfCount(null), CF_C1 = cfCount(CF_NEW);
  var CF_BUS0 = Math.min.apply(null, CF_C0), CF_BUS1 = Math.min.apply(null, CF_C1);
  chk(CF_LEAD0 === 39 && CF_PASS === 33 && CF_WORK1 === 14 && CF_WAIT1 === 19 && CF_HAND === 6 && CF_LEAD1 === 12 && CF_X === 3.25 &&
    CF_C0.join() === '1,3,2,1' && CF_C1.join() === '2,3,2,2' && CF_BUS0 === 1 && CF_BUS1 === 2, 'cross-functional data');
  var cfx = function (d) { return 132 + d * 16; };
  var CF_LY = function (l) { return 52 + l * 26; };
  var CF_TY = function (r) { return 186 + r * 26; };
  var CF_TONE = ['purple', 'blue', 'green', 'amber'];
  var seg = function (id, x, y, n, t, wait, txt) {
    return I(id, x, y, txt, { w: n * 16 - 2, h: 22, cls: 'dtm-p-seg ' + t + (wait ? ' dtm-p-wait' : '') + ' hidden' });
  };
  var CF_S0 = cfSegs.map(function (g, k) { return CF('s' + k); });
  var cfShow = function (a, from, to) {
    cfSegs.forEach(function (g, k) { if (g.j >= from && g.j < to) a.later(g.j * 260 - from * 260 + (g.wait ? 0 : 130), function () { a.show(CF_S0[k]); }); });
  };
  var CF_COLS = 'grid-template-columns:80px repeat(' + CF_PPL.length + ', 1fr) 62px';

  S.push({
    level: 'pro', id: 'tm-cross-functional', title: 'ケース：引き継ぎ型からクロスファンクショナルチームへ', pillar: '構造', file: 'feature-team.md',
    tag: 'Sora Travel は「グループ予約」を 4 つのスキル別チーム経由で出荷し、次にすべてのスキルを持つ 1 チームで出荷します。そしてバスファクターを確認します。',
    code: [
      '# 事例：Sora Travel · 「グループ予約」',
      'スキルごとに 4 つのコンポーネントチーム：',
      'デザイン → バックエンド → フロントエンド → QA',
      '- 引き継ぎのたびに待ち行列で待つ',
      '- 作業 14 日、待ち 19 日',
      '# QA がバグ発見 → バックエンドに差し戻し',
      '- リードタイム 39 日、引き継ぎ 6 回',
      '# 6 人のクロスファンクショナルチーム',
      '- 4 つのスキルすべて、バックログは 1 つ',
      '- アイデアからリリースまで機能を担当',
      '# 同じ作業、チーム間の待ち行列なし',
      '- バックエンド + フロントエンドを並行：12 日',
      '# スキルマトリクス → バスファクター',
      '- デザインと QA はそれぞれ 1 人に依存',
      '# ペアで T 字型人材を育てる',
      '- Chen はデザイン、Dana はテストを学ぶ',
      '# トレードオフ：希少な専門家は共有のまま',
      '- セキュリティ、データ：早めに予約する',
      '（手を速くするより引き継ぎを減らす）'
    ].join('\n'),
    html: svg(
      wire(CF('back'), 'M ' + cfx(33) + ' ' + (CF_LY(3) + 11) + ' C ' + (cfx(33) + 26) + ' ' + (CF_LY(3) + 11) + ', ' + (cfx(33) + 6) + ' ' + (CF_LY(1) + 11) + ', ' + (cfx(33) + 2) + ' ' + (CF_LY(1) + 22),
        { cls: 'dtm-p-bounce' })) +
      I(CF('h0'), 20, 26, '<b>コンポーネントチーム</b> · 1 つの機能、4 つの待ち行列', { cls: 'label hidden' }) +
      I(CF('leg'), 376, 26, '<i class="dtm-p-lw"></i> 待ち · <i class="dtm-p-lk"></i> 作業 · 数字は日数', { w: 360, cls: 'dtm-p-legend hidden' }) +
      CF_SK.map(function (s, l) { return I(CF('ln' + l), 20, CF_LY(l), s + 'チーム', { w: 104, h: 22, cls: 'dtm-p-lane ' + CF_TONE[l] + ' hidden' }); }).join('') +
      cfSegs.map(function (g, k) {
        return seg(CF_S0[k], cfx(g.s), CF_LY(g.lane), g.n, g.j >= CF_FIRST ? 'red' : CF_TONE[g.lane], g.wait, String(g.n));
      }).join('') +
      I(CF('t0'), 560, 156, '–', { w: 220, cls: 'dtm-p-tot gray hidden' }) +
      I(CF('h1'), 20, 164, '<b>1 つのクロスファンクショナルチーム</b> · 1 つのバックログ', { cls: 'label hidden' }) +
      I(CF('ln4'), 20, CF_TY(0), '1 つのチーム', { w: 104, h: 48, cls: 'dtm-p-lane green hidden' }) +
      CF_TEAM.map(function (s, k) {
        return seg(CF('u' + k), cfx(s[1]), CF_TY(s[0]), s[2], s[3] < 0 ? 'gray' : CF_TONE[s[3]], s[3] < 0, String(s[2]));
      }).join('') +
      I(CF('t1'), 540, 190, CF_LEAD1 + ' 日 · 引き継ぎ 0 回', { w: 220, cls: 'dtm-p-tot green hidden' }) +
      I(CF('cmp'), 540, 214, CF_X + '× リードタイム短縮', { w: 240, cls: 'dtm-p-tot purple hidden' }) +
      I(CF('mx'), 20, 246, '<div class="dtm-p-mx dtm-p-mxh" style="' + CF_COLS + '"><span>スキル</span>' +
        CF_PPL.map(function (p) { return '<span>' + p[0] + '</span>'; }).join('') + '<span class="hidden" id="' + CF('ch') + '">人数</span></div>' +
        CF_SK.map(function (s, si) {
          return '<div class="dtm-p-mx ' + CF_TONE[si] + '" id="' + CF('m' + si) + '" style="' + CF_COLS + '"><b>' + s + '</b>' +
            CF_PPL.map(function (p, i) {
              var has = p[1].indexOf(si) !== -1, nw = CF_NEW.some(function (e) { return e[0] === i && e[1] === si; });
              return '<span>' + (has ? '<i class="dtm-p-dot"></i>' : nw ? '<i class="dtm-p-dot dtm-p-new hidden" id="' + CF('n' + si + '-' + i) + '"></i>' : '') + '</span>';
            }).join('') + '<b class="dtm-p-cnt hidden" id="' + CF('k' + si) + '">' + CF_C0[si] + '</b></div>';
        }).join('') +
        '<div class="dtm-p-mx dtm-p-mxs hidden" id="' + CF('sec') + '" style="grid-template-columns:80px 1fr"><b>セキュリティ</b><span>プラットフォームチームの共有専門家 · 早めに予約</span></div>',
        { w: 446, cls: 'hidden' }) +
      I(CF('bus'), 486, 252, '<div class="hd">バスファクター</div>' +
        '<div class="dtm-p-big"><b id="' + CF('bv') + '">' + CF_BUS0 + '</b><span id="' + CF('bt') + '">デザインと QA は、それぞれ 1 人に依存しています。</span></div>' +
        '<p class="dtm-p-p">どれか 1 つのスキルを持つ人数のうち、最も少ない数。</p>', { w: 294, cls: 'card red hidden' }) +
      moral(CF('moral'), '引き継ぎを減らすほうが、手を速くするより効く'),
    steps: [
      { line: [0, 1, 2], say: 'Sora Travel は「グループ予約」を<b>4 つのコンポーネントチーム</b>（デザイン、バックエンド、フロントエンド、QA）経由で作ります。', run: function (a) {
        a.show(CF('h0 leg') + ' ' + many(CF, 'ln', 4));
      }, wait: 2800 },
      { line: [3, 4], say: '引き継ぎのたびに、チケットは<b>次のチームの待ち行列で待ちます</b>：作業は 14 日なのに、待ちは ' + CF_WAIT1 + ' 日です。', run: function (a) {
        cfShow(a, 0, CF_FIRST);
        a.show(CF('t0')); a.set(CF('t0'), '初回： ' + CF_PASS + ' 日'); tone(a, CF('t0'), 'amber');
      }, wait: 3400 },
      { line: [5, 6], say: 'QA がバグを見つけ、チケットはバックエンドの待ち行列に<b>差し戻されます</b>。リードタイム：<b>' + CF_LEAD0 + ' 日</b>、引き継ぎは ' + CF_HAND + ' 回です。', run: function (a) {
        a.draw(CF('back'));
        cfShow(a, CF_FIRST, CF_PATH.length);
        a.set(CF('t0'), CF_LEAD0 + ' 日 · ' + CF_HAND + ' 回の引き継ぎ'); tone(a, CF('t0'), 'red');
      }, wait: 3200 },
      { line: [7, 8, 9], say: '今度は 6 人の<b>クロスファンクショナルチーム</b>が 4 つのスキルすべてを持ち、アイデアからリリースまで機能を担当します。', run: function (a) {
        a.show(CF('h1 ln4 mx'));
      }, wait: 3000 },
      { line: [10, 11], say: '作業は同じでも、チーム間の待ち行列がありません：バックエンドとフロントエンドは並行して作り、テスターは同じ週にバグを見つけます。<b>' + CF_LEAD1 + ' 日です。</b>', run: function (a) {
        CF_TEAM.forEach(function (s, k) { a.later(k * 220, function () { a.show(CF('u' + k)); }); });
        a.later(CF_TEAM.length * 220, function () { a.show(CF('t1 cmp')); });
      }, wait: 3400 },
      { line: [12, 13], say: '<b>スキルマトリクス</b>でスキルごとの人数を数えます。デザインと QA はそれぞれ 1 人に依存しています：<b>バスファクターは ' + CF_BUS0 + '</b>.', run: function (a) {
        a.show(CF('ch') + ' ' + many(CF, 'k', 4) + ' ' + CF('bus'));
        CF_C0.forEach(function (c, s) { tone(a, CF('k' + s), c < 2 ? 'red' : 'green'); });
        a.flash(CF('bus'), 'shake');
      }, wait: 3200 },
      { line: [14, 15], say: 'ペアリングで <b>T 字型</b>人材を育てます：Chen はデザインを、Dana はテストを学びます。これで全スキルに 2 人ずついます。', run: function (a) {
        CF_NEW.forEach(function (e, k) { a.later(k * 400, function () { a.show(CF('n' + e[1] + '-' + e[0])); }); });
        CF_C1.forEach(function (c, s) { a.set(CF('k' + s), String(c)); tone(a, CF('k' + s), c < 2 ? 'red' : 'green'); });
        a.set(CF('bv'), String(CF_BUS1)); a.text(CF('bt'), 'どのスキルにも少なくとも 2 人います。');
        tone(a, CF('bus'), 'green');
      }, wait: 3200 },
      { line: [16, 17], say: 'トレードオフ：<b>セキュリティ</b>のような希少な専門家を全チームに置くことはできません。共有にして、早めに予約しましょう。', run: function (a) {
        a.show(CF('sec'));
      }, wait: 3000 },
      { line: [18], say: '時間の大半は人の手の中ではなく、人と人の<b>あいだ</b>で失われます。だから、まず引き継ぎを減らしましょう。', run: function (a) {
        a.show(CF('moral'));
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- "Go deeper" for the real-world lessons ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tm-merging-teams': {
      facts: [
        ['コミュニケーション経路', 'n(n−1)/2：9 人の 1 チームは 36 本。5 人と 4 人の 2 スクワッドは 10 + 6 本と、その間の 1 本'],
        ['まず形を決める', 'バックログや儀式を統合する前に、チームの形（1 チームか複数スクワッドか）を決める'],
        ['習慣の衝突', '違うやり方をすべて書き出し、1 つずつオープンに決め、見直す日付を設定する'],
        ['落ち込み', '統合したグループは混乱期に戻る。数週間の生産量低下は普通のことで、計画に織り込むべき']
      ],
      pitfalls: [
        '大きいチームや古いチームのやり方を既定で採用し、もう一方のチームが乗っ取られたと感じること。',
        '新チームの中に旧チームをそのまま残し、「私たち対あの人たち」がいつまでも終わらないこと。',
        '単純に見えるからと 1 つの大きなチームに統合し、誰も楽しめない 9 人のスタンドアップを続けること。',
        '生産量は落ちないとリーダーに約束し、第 2 週で慌てること。'
      ],
      uses: [
        '2 つのチームが 1 つのプロダクトを共有することになる組織再編や買収の計画。',
        'メンバーが抜けた後に 2 つの小さなチームを統合する。',
        '生産量が数週間落ち込む理由と、いつ回復するはずかをリーダーに説明する。'
      ],
      interview: [
        { q: '働き方が大きく違う 2 つのチームを統合しなければなりません。どこから始めますか？', a: 'まず形を選びます（1 チームか混成スクワッドか。チームの人数とコミュニケーション経路で判断）。次に違うやり方を書き出し、試行期間を設けて 1 つずつオープンに決め、共有のオンコール当番表を 1 つ作り、生産量を毎週測って、落ち込みが見えて想定内になるようにします。' },
        { q: '旧チームをまとめておかず、スクワッドをまたいでメンバーを混ぜるのはなぜですか？', a: '旧チームをそのまま残すと、古い仲間意識と「私たち対あの人たち」が残ります。混ぜることで新しい関係が生まれ、両方のコードベースの知識が広がります。' }
      ]
    },
    'tm-onboarding': {
      facts: [
        ['初日より前', 'PC、アカウント、アクセス権の準備。指名されたバディ。小さな本物の最初のタスク'],
        ['バディ', '「初歩的な」質問に答える同僚（マネージャーではない）。最初の 1 か月、週に数時間'],
        ['30-60-90 日目標', '各時点で「うまくやれている」とはどういう状態か。第 1 週に合意する'],
        ['立ち上がりのコスト', '失われた生産量 ＝ 立ち上がり曲線と一人前の生産量との差を、週ごとに合計したもの']
      ],
      pitfalls: [
        '「誰にでも聞いて」と言うこと。それは新メンバーのスタートに誰も責任を持たないという意味です。',
        '本物の仕事の前に何週間も読み物を渡すこと。小さな本物の変更のほうが早く自信につながります。',
        'スプリントを計画するときにバディの時間を忘れること。',
        '新メンバーに何がわかりにくかったかを聞かず、同じ穴が次の人も苦しめること。'
      ],
      uses: [
        'チームのオンボーディングのチェックリストと計画を書く。',
        'バディの時間にはそれだけの価値があると、マネージャーに説明する。',
        '新メンバーが実際にする質問をもとにドキュメントを改善する。'
      ],
      interview: [
        { q: '新しいエンジニアのオンボーディングはどのように行いますか？', a: '初日前にアクセス権と PC を準備し、バディを指名し、最初の数日でリリースできる小さな本物のタスクを用意し、30-60-90 日目標に合意し、チェックインで何がわかりにくかったかを聞いてそのドキュメントを直します。' },
        { q: 'バディにはそれだけの時間をかける価値がありますか？', a: 'たいていはあります。1 か月間、週に数時間かけても、何週間もかかる遅い立ち上がりやチーム全体への割り込みよりずっと安く済みます。どちらも人週で見積もれます。' }
      ]
    },
    'tm-health-check': {
      facts: [
        ['形式', 'チームがいくつかの領域（例：価値、リリース、楽しさ、学習、ミッション、支援）を緑・黄・赤で評価する'],
        ['スコア', '(2 × 緑 + 黄) ÷ (2 × 人数) で、領域ごとに 0–100% になる'],
        ['使い方', '同じチームの推移を見て、理由を聞き、1〜2 つの領域に取り組む'],
        ['グッドハートの法則', '「測定値が目標になると、それは良い測定値ではなくなる」。スコアでチームを順位付けするとチェックが壊れる']
      ],
      pitfalls: [
        'チームを比較したり順位付けしたりして、見栄えのための投票をさせること。',
        'アンケートを取るだけで何も行動せず、「答えても無駄だ」と学ばせること。',
        '6 つの領域すべてを一度に直そうとすること。',
        'なぜそう投票したのかをチームに聞かずに、色だけを読むこと。'
      ],
      uses: [
        'デリバリー指標と並べて行う、四半期ごとのチームの健全性チェック。',
        '問題（つらいリリースなど）が生産量に表れる前に見つける。',
        'チームと焦点を絞った改善の会話を始める。'
      ],
      interview: [
        { q: 'チームのヘルスチェックで、1 つの領域が急に下がりました。どうしますか？', a: '改善策を提案する前にチームに理由を聞き、担当者と期日のある具体的なアクションを 1〜2 つ合意し、翌四半期に同じ領域を再チェックします。' },
        { q: 'ディレクターが、ヘルスチェックのスコアでチームを順位付けしたいと言っています。どう応えますか？', a: 'チェックは票が正直なときにしか機能しないと説明します。順位付けに使われた途端、みんな緑に投票し、データは役に立たなくなります。代わりに、チームごとの推移と実施したアクションを提示します。' }
      ]
    },
    'tm-cross-functional': {
      facts: [
        ['コンポーネントチーム', 'スキルや階層ごとに編成。1 つの機能がいくつもの待ち行列を通る'],
        ['クロスファンクショナルチーム', '機能に必要なすべてのスキルを持ち、1 つのバックログで働き、結果をエンドツーエンドで担う'],
        ['バスファクター', 'スキルや知識が失われるまでに、何人が抜けられるか。少なくとも 2 を目指す'],
        ['T 字型人材', '1 つのスキルに深く、ほかの分野も手伝える。ペアリングとローテーションで育てる']
      ],
      pitfalls: [
        'リリースのたびに別のチームを待っているのに、クロスファンクショナルと呼ぶこと。',
        '全員が何でも得意であることを期待すること。T 字型は「全部型」ではありません。',
        '希少な専門家を 1 つのチームに置き、ほかのすべてのチームがその人を待つこと。',
        '機能がエンドツーエンドでどれだけかかるかではなく、各専門家がどれだけ忙しいかを測ること。'
      ],
      uses: [
        '作業がチーム間で待たされているときに、リードタイムを短くする。',
        'スキルマトリクスで単一障害点を見つける。',
        '知識が広がるようにペアリングとローテーションを計画する。'
      ],
      interview: [
        { q: '同じメンバーなのに、クロスファンクショナルチームのほうが速くなれるのはなぜですか？', a: 'リードタイムの大半は作業ではなく、チーム間の待ちです。引き継ぎをなくせば待ち行列と手戻りのループがなくなり、作業の一部を並行して進められます。' },
        { q: 'バスファクターとは何で、どうすれば上げられますか？', a: '重要なスキルや知識を持つ人数のうち、最も少ない数です。スキルマトリクス、ペアリング、ローテーション、ドキュメント化で、すべての重要なスキルに少なくとも 2 人いる状態まで上げます。' }
      ]
    }
  });
})();
