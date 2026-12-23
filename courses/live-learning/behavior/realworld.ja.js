/* How Human Behaviour Works — Real world lessons (level 'pro'): behaviour science applied at work.
 * 1. a habit app that keeps users, 2. getting a team to adopt a new tool (COM-B),
 * 3. pricing plans and the decoy effect, 4. nudge or dark pattern? (an ethics audit).
 * Stage is 800 x 450 px. The right panel shows plain-language NOTES (lang: 'notes'); a step's `line`
 * is the 0-indexed notes line it highlights.
 * Every number on stage is computed from the fixed data next to its lesson, with a check that throws
 * if it drifts. Every step paints its full end state through a view() function, so a deep link or
 * fast-forward lands on the same picture as live playback.
 * All companies and people are fictional. CSS: realworld.css (every class and id prefixed dbh-p-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, idl, t) { a.rm(idl, TONES); if (t) a.add(idl, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var pc = function (n, d) { return Math.round(100 * n / d); };
  var money = function (v) { return '$' + String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* show exactly the ids in `on` among the toggleable ids in `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  /* a horizontal meter row: label · track · value */
  var mrow = function (id, label, cls) {
    return '<div class="dbh-p-mr ' + (cls || '') + '" id="' + id + '"><i>' + label + '</i><span class="dbh-p-tr"><i id="' + id + '-b"></i></span><b id="' + id + '-v">–</b></div>';
  };
  var setRow = function (a, id, w, label) { a.css(id + '-b', 'width', w + '%'); a.text(id + '-v', label); };
  /* the track's person figure (styled by track.css .bh-p) */
  var FIG = '<svg viewBox="0 0 30 46" aria-hidden="true"><circle cx="15" cy="9" r="8"/><path d="M2 46 V33 a13 13 0 0 1 26 0 V46 Z"/></svg>';
  var person = function (id, x, y, w, cls) { return I(id, x, y, FIG, { w: w, h: Math.round(w * 46 / 30), cls: 'bh-p ' + (cls || 'gray') }); };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b>' + title + '</b><small>' + sub + '</small>', { w: w, h: h, cls: 'dbh-p-box ' + (cls || 'gray') + ' hidden' });
  };

  var S = [];

  /* ======================= 1. Case: a habit app that keeps users ======================= */
  /* still active out of 1,000 sign-ups on [day 0, day 1, day 7, day 30] */
  var HA = { A: [1000, 520, 210, 80], B: [1000, 610, 330, 150] };
  var HA_DAYS = ['1 日目', '7 日目', '30 日目'];
  var HA_R30 = [pc(HA.A[3], HA.A[0]), pc(HA.B[3], HA.B[0])];
  var HA_BRK = { n: 400, quitNo: 180, quitFr: 100 };      /* users who broke a streak; quit within a week */
  var HA_Q = [pc(HA_BRK.quitNo, HA_BRK.n), pc(HA_BRK.quitFr, HA_BRK.n)];
  var HA_LIFT = (HA.B[3] / HA.A[3]).toFixed(1);
  if (HA_R30.join() !== '8,15' || HA_Q.join() !== '45,25' || HA_LIFT !== '1.9' ||
      HA.A.some(function (v, k) { return k && v > HA.A[k - 1]; }) || HA.B.some(function (v, k) { return k && v > HA.B[k - 1]; })) throw new Error('bh-habit-app: data');

  var HA_ROWS = [
    ['きっかけ', '正午にランダムなプッシュ通知', '朝のコーヒーの後'],
    ['労力', '最初のレッスンは 15 分', '最初のレッスンは 2 分'],
    ['報酬', '最後の最後にポイント', 'progress bar fills at once'],
    ['繰り返す', '時間があるときに', '同じ時間、同じ場所']
  ];
  var HA_BASE = 260, HA_SC = 0.2, HA_GX = [446, 562, 678], HA_BW = 38;
  var haBarX = function (g, v) { return HA_GX[g] + v * (HA_BW + 6); };
  var haBar = function (v, g) {
    var id = 'dbh-p-hb' + v + g, x = haBarX(g, v);
    return I(id, x, HA_BASE, '', { w: HA_BW, h: 0, cls: 'dbh-p-bar dbh-p-zero ' + (v ? 'green' : 'gray') }) +
      I(id + 'v', x - 6, HA_BASE - 20, '–', { w: HA_BW + 12, cls: 'dbh-p-bv ' + (v ? 'green' : 'gray') + ' hidden' });
  };
  var haSetBars = function (a, v, on) {
    var d = v ? HA.B : HA.A;
    range(3).forEach(function (g) {
      var id = 'dbh-p-hb' + v + g, h = on ? Math.round(d[g + 1] * HA_SC) : 0;
      a.css(id, 'height', h + 'px'); a.css(id, 'top', (HA_BASE - h) + 'px');
      if (on) a.rm(id, 'dbh-p-zero'); else a.add(id, 'dbh-p-zero');
      a.move(id + 'v', haBarX(g, v) - 6, HA_BASE - h - 20);
      a.text(id + 'v', String(d[g + 1]));
      if (on) a.show(id + 'v'); else a.hide(id + 'v');
    });
  };
  var HA_ALL = ['dbh-p-hl', 'dbh-p-hc', 'dbh-p-hs', 'dbh-p-hm'];
  /* s: { loop: rows redesigned (-1 = card hidden), A, B: bars shown, r30: show day-30 rates, streak: 0 | 1 | 2, moral } */
  var haView = function (a, s) {
    var on = ['dbh-p-hc'];
    if (s.loop >= 0) on.push('dbh-p-hl');
    if (s.streak) on.push('dbh-p-hs');
    if (s.moral) on.push('dbh-p-hm');
    paint(a, HA_ALL, on);
    HA_ROWS.forEach(function (r, k) {
      if (k < s.loop) a.add('dbh-p-hr' + k, 'dbh-p-done'); else a.rm('dbh-p-hr' + k, 'dbh-p-done');
      a.rm('dbh-p-hr' + k, 'glow');
    });
    if (s.loop > 0 && s.loop <= HA_ROWS.length && !s.B) a.add('dbh-p-hr' + (s.loop - 1), 'glow');
    haSetBars(a, 0, s.A); haSetBars(a, 1, s.B);
    a.text('dbh-p-h30', s.r30 ? '<span class="gray">A · ' + HA_R30[0] + '%</span> → <span class="green">B · ' + HA_R30[1] + '%</span>' : '');
    setRow(a, 'dbh-p-hq0', s.streak >= 1 ? HA_Q[0] : 0, s.streak >= 1 ? HA_Q[0] + '%' : '–');
    setRow(a, 'dbh-p-hq1', s.streak >= 2 ? HA_Q[1] : 0, s.streak >= 2 ? HA_Q[1] + '%' : '–');
  };

  S.push({
    level: 'pro', id: 'bh-habit-app', title: 'ケース：ユーザーが定着する習慣アプリ', pillar: 'プロダクト',
    file: 'pebble-habits.md',
    tag: '語学アプリの Pebble は、新規ユーザーの大半を 1 週間で失っています。<b>きっかけ・労力・報酬</b>を設計し直すと、30 日目の継続率がほぼ 2 倍になります。',
    code: [
      '# ケース：語学学習アプリ Pebble',
      '目標：30 日目も利用を続ける学習者を増やす',
      'コホート A（従来のオンボーディング）：新規登録 1,000 件',
      '- 1 日目：520 · 7 日目：210 · 30 日目：80',
      '診断：安定したきっかけがなく、最初の課題が大きい',
      '',
      '# 習慣ループで再設計する',
      '1. きっかけ：「朝のコーヒーの後に…」',
      '2. 簡単：最初のレッスンは 2 分',
      '3. 報酬：進捗をすぐに表示',
      '4. 繰り返し：毎日同じ時間、同じ場所',
      '',
      '# テスト：コホート B、新規登録 1,000 件',
      '- 1 日目：610 · 7 日目：330 · 30 日目：150',
      '30 日目の継続率：8% → 15%',
      '',
      '# トレードオフ：連続記録',
      '- 連続記録で毎日の起動は増える…',
      '- …が、途切れるとやめてしまう人も',
      '- 対策：週 1 回の「連続記録フリーズ」',
      '途切れた後にやめる割合：45% → 25%',
      '',
      '教訓：きっかけと最初の小さな成功を設計する'
    ].join('\n'),
    html: svg() +
      I('dbh-p-hl', 20, 30, '<div class="hd">習慣ループ · 変更前 → 変更後</div>' +
        HA_ROWS.map(function (r, k) {
          return '<div class="dbh-p-lr" id="dbh-p-hr' + k + '"><span class="dbh-p-lk">' + r[0] + '</span>' +
            '<span class="dbh-p-lt"><s>' + r[1] + '</s><b>' + r[2] + '</b></span></div>';
        }).join(''), { w: 370, cls: 'card blue hidden' }) +
      I('dbh-p-hc', 410, 30, '<div class="hd">利用継続中 · 新規登録 1,000 件中</div>' +
        '<div class="dbh-p-leg"><span class="dbh-p-key gray"></span>A · 従来のオンボーディング<span class="dbh-p-key green"></span>B · 新方式</div>' +
        '<div class="dbh-p-r30" id="dbh-p-h30"></div>', { w: 370, h: 262, cls: 'card gray hidden' }) +
      I('dbh-p-hax', 426, HA_BASE, '', { w: 338, h: 2, cls: 'dbh-p-axis' }) +
      HA_DAYS.map(function (d, g) { return I('dbh-p-hd' + g, HA_GX[g] - 6, HA_BASE + 6, d, { w: 2 * HA_BW + 18, cls: 'dbh-p-tick' }); }).join('') +
      range(3).map(function (g) { return haBar(0, g) + haBar(1, g); }).join('') +
      I('dbh-p-hs', 20, 306, '<div class="hd">連続記録が途切れた後 · ' + HA_BRK.n + ' 人 · 1 週間以内にやめた割合</div>' +
        '<div class="dbh-p-two">' + mrow('dbh-p-hq0', 'フリーズなし', 'red') + mrow('dbh-p-hq1', '週 1 回のフリーズ', 'green') + '</div>',
        { w: 760, cls: 'card amber hidden' }) +
      moral('dbh-p-hm', 'きっかけと最初の小さな成功を設計し、30 日目に残っている人を数えよう'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Pebble の新規登録は週 1,000 件です。従来のオンボーディングでは、30 日目にまだ利用しているのはわずか <b>' + HA.A[3] + '</b> 人、つまり <b>' + HA_R30[0] + '%</b>.', run: function (a) {
        haView(a, { loop: -1, A: true });
        a.flash('dbh-p-hb02v', 'pulse');
      }, wait: 3000 },
      { line: [4], say: '従来のデザインを習慣ループで見てみます。ランダムなきっかけ、<b>大きな</b>最初のタスク、遅い報酬、決まっていない時間。これでは何も自動化されません。', run: function (a) {
        haView(a, { loop: 0, A: true });
      }, wait: 3200 },
      { line: [6, 7], say: '<b>きっかけ：</b>学習者は、毎日すでにしていること（「朝のコーヒーの後」）にレッスンを結びつけます。', run: function (a) {
        haView(a, { loop: 1, A: true });
      }, wait: 2800 },
      { line: [8], say: '<b>労力：</b>最初のレッスンを 15 分から <b>2</b> 分に縮めます。始めることが一番難しいので、ごく小さくします。', run: function (a) {
        haView(a, { loop: 2, A: true });
      }, wait: 2800 },
      { line: [9], say: '<b>報酬：</b>長いセッションの後ではなく、レッスンが終わった瞬間に進捗が表示されます。', run: function (a) {
        haView(a, { loop: 3, A: true });
      }, wait: 2600 },
      { line: [10], say: '<b>繰り返し：</b>毎日同じ時間、同じ場所で。安定した状況こそが、選択を習慣に変えます。', run: function (a) {
        haView(a, { loop: 4, A: true });
      }, wait: 2800 },
      { line: [12, 13, 14], say: '新しいデザインのコホート B（新規登録 1,000 件）では、30 日目にも <b>' + HA.B[3] + '</b> 人が利用を続けています。継続率は ' + HA_R30[0] + '% から <b>' + HA_R30[1] + '%</b> へ、約 ' + HA_LIFT + '×.', run: function (a) {
        haView(a, { loop: 4, A: true, B: true, r30: true });
        a.flash('dbh-p-hb12v', 'pulse');
      }, wait: 3400 },
      { line: [16, 17, 18], say: 'トレードオフ：連続記録は毎日人を呼び戻しますが、連続記録が途切れたユーザー ' + HA_BRK.n + ' 人のうち <b>' + HA_Q[0] + '%</b> が 1 週間以内にやめました。習慣よりも、失ったものの方が大きく感じられたのです。', run: function (a) {
        haView(a, { loop: 4, A: true, B: true, r30: true, streak: 1 });
        a.flash('dbh-p-hq0', 'shake');
      }, wait: 3400 },
      { line: [19, 20], say: '週 1 回の「連続記録フリーズ」があれば、1 日休んでもすべてを失わずに済みます。途切れた後にやめる人の割合は <b>' + HA_Q[1] + '%</b>.', run: function (a) {
        haView(a, { loop: 4, A: true, B: true, r30: true, streak: 2 });
      }, wait: 3200 },
      { line: [22], say: '習慣アプリは<b>きっかけ</b>と<b>最初の小さな成功</b>で勝負が決まります。そして「定着させる」機能は、どれも残る人の数で確かめます。', run: function (a) {
        haView(a, { loop: 4, A: true, B: true, r30: true, streak: 2, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Case: getting a team to adopt a new tool (COM-B) ======================= */
  var CW = { staff: 200, weeks: ['0 週目', '2 週目', '4 週目', '6 週目'], users: [60, 116, 144, 172] };
  /* why non-adopters (staff - users[0]) still used the old form: [barrier, quote, count, tone] */
  var CW_WHY = [
    ['能力', '「やり方がわからない」', 28, 'blue'],
    ['機会', '「古い用紙の方が楽」', 70, 'amber'],
    ['動機づけ', '「意味がわからない」', 42, 'purple']
  ];
  var CW_NON = CW.staff - CW.users[0];
  var CW_PCT = CW.users.map(function (u) { return pc(u, CW.staff); });
  var CW_WP = CW_WHY.map(function (w) { return pc(w[2], CW_NON); });
  var CW_FIG = CW.users.map(function (u) { return Math.round(u / 10); });
  var CW_TOP = CW_WP.indexOf(Math.max.apply(null, CW_WP));
  if (sum(CW_WHY.map(function (w) { return w[2]; })) !== CW_NON || CW_PCT.join() !== '30,58,72,86' || CW_WP.join() !== '20,50,30' ||
      CW_FIG.join() !== '6,12,14,17' || CW_TOP !== 1 || 100 - CW_PCT[3] !== 14) throw new Error('bh-change-at-work: data');

  /* [step barrier index, title, sub] — fixed in order of the biggest barrier first */
  var CW_FIX = [
    [1, '1 · 機会', 'デフォルトのリンク · 古い用紙は廃止'],
    [0, '2 · 能力', '10 分のデモ · 1 ページのガイド'],
    [2, '3 · 動機づけ', 'リーダーが先に使う · チームの進捗']
  ];
  var CW_FX = [20, 280, 540];
  var cwY = function (k) { return 30 + 74 * k; };
  var CW_ALL = ['dbh-p-cp', 'dbh-p-ca', 'dbh-p-cb0', 'dbh-p-cb1', 'dbh-p-cb2', 'dbh-p-cbh', 'dbh-p-cmemo', 'dbh-p-cfair',
    'dbh-p-cf0', 'dbh-p-cf1', 'dbh-p-cf2', 'dbh-p-cm'].concat(range(20).map(function (k) { return 'dbh-p-cg' + k; }));
  /* s: { wk: weeks reached (0..3), com: show COM-B, why: survey filled, memo, fix: fixes shown (0..3), fair, moral } */
  var cwView = function (a, s) {
    var on = ['dbh-p-cp', 'dbh-p-ca'].concat(range(20).map(function (k) { return 'dbh-p-cg' + k; }));
    if (s.com) on.push('dbh-p-cb0', 'dbh-p-cb1', 'dbh-p-cb2', 'dbh-p-cbh');
    if (s.memo) on.push('dbh-p-cmemo');
    if (s.fair) on.push('dbh-p-cfair');
    range(s.fix || 0).forEach(function (k) { on.push('dbh-p-cf' + k); });
    if (s.moral) on.push('dbh-p-cm');
    paint(a, CW_ALL, on);
    range(20).forEach(function (k) {
      tone(a, 'dbh-p-cg' + k, k < CW_FIG[s.wk] ? 'green' : (s.fair ? 'amber' : 'gray'));
    });
    a.text('dbh-p-cpn', CW.users[s.wk] + ' / ' + CW.staff + ' 人が利用');
    range(4).forEach(function (w) {
      if (w <= s.wk) a.rm('dbh-p-cw' + w, 'dbh-p-off'); else a.add('dbh-p-cw' + w, 'dbh-p-off');
      setRow(a, 'dbh-p-cw' + w, w <= s.wk ? CW_PCT[w] : 0, w <= s.wk ? CW_PCT[w] + '%' : '–');
    });
    CW_WHY.forEach(function (w, k) {
      a.css('dbh-p-cb' + k + '-b', 'width', (s.why ? CW_WP[k] * 2 : 0) + '%');
      a.text('dbh-p-cb' + k + '-v', s.why ? CW_WP[k] + '%' : '–');
      var fixed = CW_FIX.some(function (f, j) { return j < (s.fix || 0) && f[0] === k; });
      tone(a, 'dbh-p-cb' + k, fixed ? 'green' : w[3]);
      a.rm('dbh-p-cb' + k, 'glow');
    });
    if (s.why && !s.fix && !s.memo) a.add('dbh-p-cb' + CW_TOP, 'glow');
    if (s.memo && !s.fix) a.add('dbh-p-cb2', 'glow');
    a.rm('dbh-p-cf0 dbh-p-cf1 dbh-p-cf2', 'glow');
    if (s.fix && !s.fair) a.add('dbh-p-cf' + (s.fix - 1), 'glow');
    if (s.com) a.draw('dbh-p-cw-0 dbh-p-cw-1 dbh-p-cw-2'); else a.rm('dbh-p-cw-0 dbh-p-cw-1 dbh-p-cw-2', 'drawn');
  };

  S.push({
    level: 'pro', id: 'bh-change-at-work', title: 'ケース：チームに新しいツールを定着させる', pillar: '変化',
    file: 'ridgeline-change.md',
    tag: '通達メモでは、Ridgeline Freight の新しい経費ツールの利用率は 30% にとどまりました。COM-B で<b>本当の障壁</b>を見つけると、86% まで上がりました。',
    code: [
      '# ケース：Ridgeline Freight の新しい経費ツール',
      '社員 200 人 · メモ：「新しいツールを使ってください」',
      '0 週目の利用率：200 人中 60 人 = 30%',
      '',
      '# COM-B で診断する（Michie ら、2011 年）',
      '行動には 3 つすべてが同時に必要：',
      '- 能力：「やり方がわからない」（20%）',
      '- 機会：「古い用紙の方が楽」（50%）',
      '- 動機づけ：「意味がわからない」（30%）',
      'メモが働きかけるのは動機づけだけ',
      '',
      '# 最大の障壁から先に直す',
      '1. 機会：ツールをデフォルトのリンクにし、',
      '   古い用紙は廃止 → 2 週目：58%',
      '2. 能力：10 分のデモ + 1 ページのガイド',
      '   → 4 週目：72%',
      '3. 動機づけ：チームリーダーが先に使い、',
      '   各チームが進捗を見る → 6 週目：86%',
      '',
      '# 公平さを保つ',
      '- まれなケースのために代替手段を残す',
      '- 残る 14% に何が妨げかを聞く',
      '',
      '教訓：メモだけでなく状況を変える'
    ].join('\n'),
    html: svg(range(3).map(function (k) {
        return wire('dbh-p-cw-' + k, 'M 640 ' + (cwY(k) + 32) + ' C 660 ' + (cwY(k) + 32) + ', 662 ' + (130 + 20 * k) + ', 684 ' + (130 + 20 * k));
      }).join('')) +
      I('dbh-p-cp', 20, 30, '<div class="hd">社員 200 人 · 1 人の図 = 10 人</div>', { w: 370, h: 126, cls: 'card gray hidden' }) +
      range(20).map(function (k) { return person('dbh-p-cg' + k, 34 + (k % 10) * 35, 62 + Math.floor(k / 10) * 42, 22, 'gray hidden'); }).join('') +
      I('dbh-p-ca', 20, 168, '<div class="hd">週ごとの利用率</div><div class="dbh-p-big" id="dbh-p-cpn">–</div>' +
        CW.weeks.map(function (w, k) { return mrow('dbh-p-cw' + k, w, 'green dbh-p-off'); }).join(''), { w: 370, cls: 'card green hidden' }) +
      CW_WHY.map(function (w, k) {
        return I('dbh-p-cb' + k, 420, cwY(k), '<b>' + w[0] + '</b><small>' + w[1] + '</small>' +
          '<span class="dbh-p-tr"><i id="dbh-p-cb' + k + '-b"></i></span><em id="dbh-p-cb' + k + '-v">–</em>',
          { w: 220, h: 64, cls: 'dbh-p-com ' + w[3] + ' hidden' });
      }).join('') +
      I('dbh-p-cbh', 686, 98, '<b>行動</b><small>ツールを使う</small>', { w: 94, h: 84, cls: 'dbh-p-box green hidden' }) +
      I('dbh-p-cmemo', 420, 256, '✉ メモが働きかけたのは<b>動機づけ</b>だけ', { w: 360, cls: 'dbh-p-note red hidden' }) +
      I('dbh-p-cfair', 420, 256, '✓ 代替手段を残す · 残る <b>' + (100 - CW_PCT[3]) + '%</b> に理由を聞く', { w: 360, cls: 'dbh-p-note amber hidden' }) +
      CW_FIX.map(function (f, k) { return box('dbh-p-cf' + k, CW_FX[k], 306, 240, 64, f[1], f[2], 'green'); }).join('') +
      moral('dbh-p-cm', 'メモだけでなく状況を変えよう。最大の障壁から先に取り除く'),
    steps: [
      { line: [0, 1, 2], say: 'Ridgeline Freight は「新しい経費ツールを使ってください」というメモを送ります。1 週間後、使っている社員は <b>' + CW.users[0] + ' / ' + CW.staff + '</b> 人で、利用率は ' + CW_PCT[0] + '%.', run: function (a) {
        cwView(a, { wk: 0 });
      }, wait: 3000 },
      { line: [4, 5], say: '<b>COM-B</b>：行動が起きるのは、<b>能力</b>（自分にできるか？）、<b>機会</b>（環境がそれを許すか？）、<b>動機づけ</b>（自分がやりたいか？）がそろったときだけです。', run: function (a) {
        cwView(a, { wk: 0, com: true });
      }, wait: 3200 },
      { line: [6, 7, 8], say: 'まだ紙を使っている ' + CW_NON + ' 人に理由を聞きます。最大の障壁は<b>機会</b>です： ' + CW_WP[1] + '% が「古い用紙の方が単に手に取りやすい」と答えています。', run: function (a) {
        cwView(a, { wk: 0, com: true, why: true });
      }, wait: 3200 },
      { line: [9], say: 'メモが高めようとしたのは<b>動機づけ</b>だけで、これは能力に次いで小さな問題でした。行き詰まったのも当然です。', run: function (a) {
        cwView(a, { wk: 0, com: true, why: true, memo: true });
        a.flash('dbh-p-cmemo', 'shake');
      }, wait: 3000 },
      { line: [11, 12, 13], say: 'まず機会を改善します。ツールを<b>デフォルト</b>のリンクにし、古い用紙は廃止します。2 週目：<b>' + CW_PCT[1] + '%</b>.', run: function (a) {
        cwView(a, { wk: 1, com: true, why: true, fix: 1 });
      }, wait: 3200 },
      { line: [14, 15], say: '次に能力：10 分のデモと 1 ページのガイド。4 週目：<b>' + CW_PCT[2] + '%</b>.', run: function (a) {
        cwView(a, { wk: 2, com: true, why: true, fix: 2 });
      }, wait: 3000 },
      { line: [16, 17], say: '次に動機づけ：チームリーダーが先に使い、各チームが自分たちの進捗を見られるようにします。6 週目：<b>' + CW_PCT[3] + '%</b>.', run: function (a) {
        cwView(a, { wk: 3, com: true, why: true, fix: 3 });
      }, wait: 3200 },
      { line: [19, 20, 21], say: '公平さも保ちます。まれなケースのための代替手段を残し、<b>質問</b>もします。残る ' + (100 - CW_PCT[3]) + '% の人に、まだ何が妨げになっているかを聞くのです。本当の理由があるかもしれません。', run: function (a) {
        cwView(a, { wk: 3, com: true, why: true, fix: 3, fair: true });
      }, wait: 3200 },
      { line: [23], say: '人が理由もなく変化に抵抗することはめったにありません。<b>障壁</b>を見つけ、強く押す前に環境を変えましょう。', run: function (a) {
        cwView(a, { wk: 3, com: true, why: true, fix: 3, fair: true, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Case: pricing plans and the decoy effect ======================= */
  /* plans: [name, $ per month, storage, sharing (1/0), tone] */
  var PL = [
    ['Basic', 5, '5 GB', 0, 'gray'],
    ['Plus Storage', 11, '100 GB', 0, 'amber'],
    ['Plus', 12, '100 GB', 1, 'blue']
  ];
  var PA = [64, 0, 36], PB = [42, 4, 54];                 /* buyers per 100 on price page A / B */
  var PCH = { A: [8, 10, 10], B: [8, 10, 15] };           /* % cancelled by month 3, per plan */
  var plRev = function (sh) { return sum(sh.map(function (n, k) { return n * PL[k][1]; })); };
  var plKept = function (sh, ch) { return sum(sh.map(function (n, k) { return n * (100 - ch[k]) * PL[k][1] / 100; })); };
  var PR = [plRev(PA), plRev(PB)];
  var PK = [plKept(PA, PCH.A), plKept(PB, PCH.B)];
  var PR_UP = pc(PR[1] - PR[0], PR[0]), PK_UP = pc(PK[1] - PK[0], PK[0]);
  if (sum(PA) !== 100 || sum(PB) !== 100 || PR.join() !== '752,902' || Math.round(PK[0]) !== 683 || Math.round(PK[1]) !== 784 ||
      PR_UP !== 20 || PK_UP !== 15) throw new Error('bh-pricing: data');

  var PX = [20, 150, 280], PW = 118, P_MAX = 1000;
  var plCard = function (p, k) {
    return I('dbh-p-pc' + k, PX[k], 30, '<b class="dbh-p-pn">' + p[0] + '</b><div class="dbh-p-pp">$' + p[1] + '<small>/月</small></div>' +
      '<div class="dbh-p-pf">' + p[2] + '</div><div class="dbh-p-pf ' + (p[3] ? 'dbh-p-yes' : 'dbh-p-no') + '">' + (p[3] ? '✓ 共有' : '✗ 共有') + '</div>',
      { w: PW, h: 126, cls: 'dbh-p-plan ' + p[4] + (k === 1 ? ' dbh-p-decoy' : '') + ' hidden' }) +
      I('dbh-p-ps' + k, PX[k], 166, '<span class="dbh-p-tr"><i id="dbh-p-ps' + k + '-b"></i></span><b id="dbh-p-ps' + k + '-v">–</b>',
        { w: PW, cls: 'dbh-p-share ' + p[4] + ' hidden' });
  };
  var P_ALL = ['dbh-p-pc0', 'dbh-p-pc1', 'dbh-p-pc2', 'dbh-p-ps0', 'dbh-p-ps1', 'dbh-p-ps2', 'dbh-p-pvs', 'dbh-p-prv', 'dbh-p-pk',
    'dbh-p-pr1', 'dbh-p-pkc', 'dbh-p-pkr', 'dbh-p-pkrw', 'dbh-p-ph0', 'dbh-p-ph1', 'dbh-p-ph2', 'dbh-p-pm'];
  /* s: { page: 'A' | 'B', decoy, rev: 0..2 rows, kept: 0..2, honest, moral } */
  var plView = function (a, s) {
    var sh = s.page === 'B' ? PB : PA;
    var on = ['dbh-p-pc0', 'dbh-p-pc2', 'dbh-p-ps0', 'dbh-p-ps2'];
    if (s.decoy) on.push('dbh-p-pc1', 'dbh-p-pvs');
    if (s.page === 'B') on.push('dbh-p-ps1');
    if (s.rev) on.push('dbh-p-prv');
    if (s.rev >= 2) on.push('dbh-p-pr1');
    if (s.kept) on.push('dbh-p-pk', 'dbh-p-pkc');
    if (s.kept >= 2) on.push('dbh-p-pkr', 'dbh-p-pkrw');
    if (s.honest) on.push('dbh-p-ph0', 'dbh-p-ph1', 'dbh-p-ph2');
    if (s.moral) on.push('dbh-p-pm');
    paint(a, P_ALL, on);
    PL.forEach(function (p, k) { setRow(a, 'dbh-p-ps' + k, sh[k], sh[k] + ' / 100'); });
    if (s.decoy && !s.rev2) a.add('dbh-p-pc1 dbh-p-pc2', 'dbh-p-vs'); else a.rm('dbh-p-pc1 dbh-p-pc2', 'dbh-p-vs');
    setRow(a, 'dbh-p-pr0', s.rev ? 100 * PR[0] / P_MAX : 0, s.rev ? money(PR[0]) : '–');
    setRow(a, 'dbh-p-pr1', s.rev >= 2 ? 100 * PR[1] / P_MAX : 0, s.rev >= 2 ? money(PR[1]) + ' · +' + PR_UP + '%' : '–');
    setRow(a, 'dbh-p-pkc0', s.kept ? PCH.A[2] * 4 : 0, s.kept ? PCH.A[2] + '%' : '–');
    setRow(a, 'dbh-p-pkc1', s.kept ? PCH.B[2] * 4 : 0, s.kept ? PCH.B[2] + '%' : '–');
    setRow(a, 'dbh-p-pkr0', s.kept >= 2 ? 100 * PK[0] / P_MAX : 0, s.kept >= 2 ? money(PK[0]) : '–');
    setRow(a, 'dbh-p-pkr1', s.kept >= 2 ? 100 * PK[1] / P_MAX : 0, s.kept >= 2 ? money(PK[1]) + ' · +' + PK_UP + '%' : '–');
  };

  S.push({
    level: 'pro', id: 'bh-pricing', title: 'ケース：料金プランとおとり', pillar: '価格設定',
    file: 'cloudjar-pricing.md',
    tag: 'CloudJar がほとんど誰も買わないプランを追加すると、Plus の売上が跳ね上がります。<b>おとり効果</b>は効きますが、3 か月後にどんな代償があるかを確かめましょう。',
    code: [
      '# ケース：CloudJar のストレージプラン',
      '価格ページ A、購入者 100 人あたり：',
      '- Basic $5：64 · Plus $12：36',
      '売上：購入者 100 人あたり月 $752',
      '',
      '# おとり効果（Huber, Payne & Puto, 1982）',
      'あるプランより少し劣る選択肢を',
      'ほぼ同じ価格で加える：',
      '- Plus Storage $11：100 GB、共有なし',
      'その隣では Plus がお買い得に見える',
      '',
      '# テスト：価格ページ B',
      '- Basic：42 · Plus Storage：4 · Plus：54',
      '売上：購入者 100 人あたり $902（+20%）',
      '',
      '# 喜ぶ前に確認する',
      '- 3 か月目：Plus の解約率 10% → 15%',
      '- 残った売上：$683 → $784（+15%）',
      '- 効果は市場で異なる：必ず A/B テスト',
      '',
      '# 正直さを保つ',
      '- すべてのプランが本物で、表示どおりに販売',
      '- 隠れた料金なし、ダウングレードも簡単',
      '',
      '教訓：比較を設計し、そして測る'
    ].join('\n'),
    html: svg() +
      PL.map(plCard).join('') +
      I('dbh-p-pvs', 20, 212, '<b>Plus Storage</b> と <b>Plus</b>：1 ドル足すだけで共有が付く', { w: 378, cls: 'dbh-p-note amber hidden' }) +
      I('dbh-p-prv', 420, 30, '<div class="hd">月間売上 · 購入者 100 人あたり</div>' +
        mrow('dbh-p-pr0', 'ページ A', 'gray') + '<div id="dbh-p-pr1w">' + mrow('dbh-p-pr1', 'ページ B', 'blue hidden') + '</div>', { w: 360, cls: 'card blue hidden' }) +
      I('dbh-p-pk', 420, 128, '<div class="hd">3 か月目のチェック</div>' +
        '<div class="dbh-p-sub" id="dbh-p-pkc">Plus の解約率</div>' + mrow('dbh-p-pkc0', 'ページ A', 'gray') + mrow('dbh-p-pkc1', 'ページ B', 'red') +
        '<div class="dbh-p-sub hidden" id="dbh-p-pkr">継続して支払われる収益</div>' +
        '<div class="dbh-p-pkrw hidden" id="dbh-p-pkrw">' + mrow('dbh-p-pkr0', 'ページ A', 'gray') + mrow('dbh-p-pkr1', 'ページ B', 'blue') + '</div>', { w: 360, cls: 'card amber hidden' }) +
      box('dbh-p-ph0', 20, 312, 240, 60, 'すべてのプランが本物', '表示どおりに販売', 'green') +
      box('dbh-p-ph1', 280, 312, 240, 60, '隠れた料金なし', 'ダウングレードも簡単', 'green') +
      box('dbh-p-ph2', 540, 312, 240, 60, 'A/B テストする', 'その後 3 か月目を確認', 'green') +
      moral('dbh-p-pm', '比較は正直に設計し、人々が残したものを測ろう'),
    steps: [
      { line: [0, 1, 2], say: 'CloudJar は 2 つのプランを販売しています。購入者 100 人あたり <b>' + PA[0] + '</b> 人が Basic、<b>' + PA[2] + '</b> 人が Plus を選びます。', run: function (a) {
        plView(a, { page: 'A' });
      }, wait: 2800 },
      { line: [3], say: 'これは購入者 100 人あたり月 <b>' + money(PR[0]) + '</b> です。チームは Plus を選ぶ人を増やしたいと考えています。', run: function (a) {
        plView(a, { page: 'A', rev: 1 });
      }, wait: 2600 },
      { line: [5, 6, 7, 8, 9], say: '<b>おとり</b>：$11 の「Plus Storage」は Plus と同じ容量ですが、共有ができません。買う人はほとんどいませんが、隣に並ぶと Plus が明らかにお得に見えます。', run: function (a) {
        plView(a, { page: 'A', rev: 1, decoy: true });
        a.flash('dbh-p-pc1', 'pulse');
      }, wait: 3400 },
      { line: [11, 12], say: '新規訪問者で価格ページ B をテストします。おとりを選ぶのは 100 人中わずか <b>' + PB[1] + '</b> 人ですが、Plus は ' + PA[2] + ' → <b>' + PB[2] + '</b>。', run: function (a) {
        plView(a, { page: 'B', rev: 1, decoy: true, rev2: true });
      }, wait: 3200 },
      { line: [13], say: '購入者 100 人あたりの売上： ' + money(PR[0]) + ' → <b>' + money(PR[1]) + '</b>、 ' + PR_UP + '% 増。お祝いの時間でしょうか？', run: function (a) {
        plView(a, { page: 'B', rev: 2, decoy: true, rev2: true });
      }, wait: 3000 },
      { line: [15, 16], say: 'まだです。3 か月目までに、新しい Plus 購入者の <b>' + PCH.B[2] + '%</b> が解約しました。以前は ' + PCH.A[2] + '% でした。一部の人は、必要のないプランへ誘導されていたのです。', run: function (a) {
        plView(a, { page: 'B', rev: 2, decoy: true, rev2: true, kept: 1 });
        a.flash('dbh-p-pkc1', 'shake');
      }, wait: 3400 },
      { line: [17, 18], say: '支払いを続けている人からの売上： ' + money(PK[0]) + ' → <b>' + money(PK[1]) + '</b>。まだ増えていますが、<b>' + PK_UP + '%</b> であり、 ' + PR_UP + '% ではありません。効果の大きさは市場によっても変わるので、テストしましょう。', run: function (a) {
        plView(a, { page: 'B', rev: 2, decoy: true, rev2: true, kept: 2 });
      }, wait: 3600 },
      { line: [20, 21, 22], say: '正直さを保ちます。すべてのプランは本物で表示どおりに販売し、隠れた料金はなく、ダウングレードも簡単です。', run: function (a) {
        plView(a, { page: 'B', rev: 2, decoy: true, rev2: true, kept: 2, honest: true });
      }, wait: 3000 },
      { line: [24], say: '価格は常に<b>比較の中で</b>見られます。比較は意図して設計し、顧客が使い続けるもので評価しましょう。', run: function (a) {
        plView(a, { page: 'B', rev: 2, decoy: true, rev2: true, kept: 2, honest: true, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Case: nudge or dark pattern? ======================= */
  /* design choices and the three checks: [open, free, for them] (1 = passes) */
  var EP = [
    ['デフォルトで紙なしの e チケット', [1, 1, 1]],
    ['チェックイン 24 時間前のリマインダーメール', [1, 1, 1]],
    ['保険のチェックボックスが最初からオン（+$19）', [0, 1, 0]],
    ['すべてのホテルに「残り 2 室！」', [0, 1, 0]],
    ['「いいえ、高く払う方が好きです」', [1, 0, 0]],
    ['解約は電話のみ', [1, 0, 0]]
  ];
  var EP_OK = EP.map(function (e) { return e[1].every(Boolean); });
  var EP_NOK = EP_OK.filter(Boolean).length;
  /* insurance per 1,000 bookings: [pre-ticked, clear opt-in] */
  var INS = { buy: [380, 150], refund: [160, 6], price: 19, repeat: [240, 310], margin: 40 };
  var INS_KEPT = [0, 1].map(function (v) { return INS.buy[v] - INS.refund[v]; });
  var INS_REV = INS_KEPT.map(function (n) { return n * INS.price; });
  var INS_REP = INS.repeat.map(function (n) { return n * INS.margin; });
  var INS_TOT = [0, 1].map(function (v) { return INS_REV[v] + INS_REP[v]; });
  var INS_MAX = 16000;
  if (EP_NOK !== 2 || INS_KEPT.join() !== '220,144' || INS_REV.join() !== '4180,2736' || INS_REP.join() !== '9600,12400' ||
      INS_TOT.join() !== '13780,15136' || INS_TOT[1] <= INS_TOT[0] || INS_TOT[1] > INS_MAX) throw new Error('bh-ethical-persuasion: data');

  var epRow = function (e, k) {
    return I('dbh-p-er' + k, 20, 62 + k * 38, '<span class="dbh-p-en">' + e[0] + '</span>' +
      range(3).map(function (c) { return '<span class="dbh-p-ec" id="dbh-p-er' + k + 'c' + c + '">·</span>'; }).join('') +
      '<span class="dbh-p-ev" id="dbh-p-er' + k + 'v">?</span>', { w: 480, h: 32, cls: 'dbh-p-erow gray hidden' });
  };
  var INS_ROWS = [
    ['保険を購入', INS.buy],
    ['返金を求める', INS.refund],
    ['継続した保険', INS_KEPT],
    ['翌年のリピート予約', INS.repeat]
  ];
  var E_ALL = ['dbh-p-eh', 'dbh-p-et', 'dbh-p-ei', 'dbh-p-ey', 'dbh-p-em'].concat(range(EP.length).map(function (k) { return 'dbh-p-er' + k; }))
    .concat(range(INS_ROWS.length).map(function (k) { return 'dbh-p-ei' + k; }));
  /* s: { judged: rows with verdicts (0..6), ins: insurance rows shown (0..4), total, moral } */
  var epView = function (a, s) {
    var on = ['dbh-p-eh'].concat(range(EP.length).map(function (k) { return 'dbh-p-er' + k; }));
    if (s.test) on.push('dbh-p-et');
    if (s.ins) on.push('dbh-p-ei');
    range(s.ins || 0).forEach(function (k) { on.push('dbh-p-ei' + k); });
    if (s.total) on.push('dbh-p-ey');
    if (s.moral) on.push('dbh-p-em');
    paint(a, E_ALL, on);
    EP.forEach(function (e, k) {
      var done = k < (s.judged || 0);
      range(3).forEach(function (c) {
        var id = 'dbh-p-er' + k + 'c' + c;
        a.text(id, done ? (e[1][c] ? '✓' : '✗') : '·');
        tone(a, id, done ? (e[1][c] ? 'green' : 'red') : null);
      });
      a.text('dbh-p-er' + k + 'v', done ? (EP_OK[k] ? 'ナッジ' : 'ダーク') : '?');
      tone(a, 'dbh-p-er' + k, done ? (EP_OK[k] ? 'green' : 'red') : 'gray');
      a.rm('dbh-p-er' + k, 'glow');
    });
    (s.hi || []).forEach(function (k) { a.add('dbh-p-er' + k, 'glow'); });
    setRow(a, 'dbh-p-ey0', s.total ? 100 * INS_TOT[0] / INS_MAX : 0, s.total ? money(INS_TOT[0]) : '–');
    setRow(a, 'dbh-p-ey1', s.total ? 100 * INS_TOT[1] / INS_MAX : 0, s.total ? money(INS_TOT[1]) : '–');
  };

  S.push({
    level: 'pro', id: 'bh-ethical-persuasion', title: 'ケース：ナッジかダークパターンか？', pillar: '倫理',
    file: 'fernway-audit.md',
    tag: 'Fernway Travel は予約フローを<b>3 つの質問テスト</b>で監査します。数字を見ると、正直なデザインは 1 年を通しても勝っています。',
    code: [
      '# ケース：Fernway Travel の予約フロー',
      '6 つのデザイン：ナッジかダークパターンか？',
      '',
      '# 3 つの質問によるテスト',
      '1. 公開：ユーザーに見えても機能するか？',
      '2. 自由：断ることや取り消しは簡単か？',
      '3. 本人のため：ユーザーは後で感謝するか？',
      '1 つでも不合格 → 公開前に修正',
      '',
      '# 監査',
      '- デフォルトで e チケット、リマインダーメール → 合格',
      '- 保険が最初からチェック済み（+$19）→ 不合格',
      '- すべてのホテルに「残り 2 室！」→ 不合格',
      '- 「いいえ、高く払う方が好きです」→ 不合格',
      '- 解約は電話のみ → 不合格',
      '',
      '# 保険、予約 1,000 件あたり',
      '- 事前チェック：380 件購入、160 件が返金要求',
      '- 明確なオプトイン：150 件購入、6 件が返金要求',
      '- 翌年のリピート予約：240 対 310',
      '1 年間の合計：$13,780 対 $15,136',
      '（EU では有料オプションの事前チェックはすでに違法）',
      '',
      '教訓：舞台の上で説明できるやり方で説得する'
    ].join('\n'),
    html: svg() +
      I('dbh-p-eh', 20, 34, '<span class="dbh-p-en">設計の選択</span><span class="dbh-p-ec">公開</span><span class="dbh-p-ec">自由</span>' +
        '<span class="dbh-p-ec">本人のため</span><span class="dbh-p-ev">判定</span>', { w: 480, h: 22, cls: 'dbh-p-erow dbh-p-ehd hidden' }) +
      EP.map(epRow).join('') +
      I('dbh-p-et', 520, 34, '<div class="hd">3 つの質問テスト</div>' +
        '<p class="dbh-p-q"><b>1 · 公開</b> ユーザーがはっきり見ても、それでも機能するか？</p>' +
        '<p class="dbh-p-q"><b>2 · 自由</b> 断ることや取り消すことは簡単か？</p>' +
        '<p class="dbh-p-q"><b>3 · 本人のため</b> ユーザーは後で感謝するか？</p>' +
        '<p class="dbh-p-q dbh-p-qr">1 つでも不合格 → 公開前に修正</p>', { w: 260, cls: 'card purple hidden' }) +
      I('dbh-p-ei', 520, 34, '<div class="hd">保険 · 1,000 件あたり</div>' +
        '<div class="dbh-p-ig dbh-p-igh"><span></span><b class="red">事前チェック</b><b class="green">オプトイン</b></div>' +
        INS_ROWS.map(function (r, k) {
          return '<div class="dbh-p-ig hidden" id="dbh-p-ei' + k + '"><span>' + r[0] + '</span><b class="red">' + r[1][0] + '</b><b class="green">' + r[1][1] + '</b></div>';
        }).join(''), { w: 260, cls: 'card amber hidden' }) +
      I('dbh-p-ey', 20, 306, '<div class="hd">予約 1,000 件あたりの 1 年間の合計 · 継続した保険 × $' + INS.price + ' + リピート予約 × $' + INS.margin + ' の利益</div>' +
        '<div class="dbh-p-two">' + mrow('dbh-p-ey0', 'pre-ticked', 'red') + mrow('dbh-p-ey1', '明確なオプトイン', 'green') + '</div>', { w: 760, cls: 'card green hidden' }) +
      moral('dbh-p-em', '舞台の上で説明できるやり方でのみ説得しよう'),
    steps: [
      { line: [0, 1], say: 'Fernway Travel の予約フローには、人を誘導するデザイン上の選択が 6 つあります。どれが公正な<b>ナッジ</b>で、どれが<b>ダークパターン</b>でしょうか？', run: function (a) {
        epView(a, {});
      }, wait: 3000 },
      { line: [3, 4, 5, 6, 7], say: '3 つの質問によるシンプルなテストです。<b>公開</b>されているか、ユーザーは断る<b>自由</b>があるか、そして<b>本人のため</b>か？ 1 つでも満たさなければ修正が必要です。', run: function (a) {
        epView(a, { test: true });
      }, wait: 3400 },
      { line: [9, 10], say: '紙なしのデフォルトとリマインダーメールは 3 つすべてに合格します。ユーザーはそれを見ることも変えることもでき、ありがたいと感じます。', run: function (a) {
        epView(a, { test: true, judged: 2, hi: [0, 1] });
      }, wait: 3000 },
      { line: [11], say: '<b>事前チェック</b>された保険のボックスは、人が見落とすからこそ機能し、多くの人は望んでいませんでした。<b>公開</b>と<b>本人のため</b>に不合格です。', run: function (a) {
        epView(a, { test: true, judged: 3, hi: [2] });
        a.flash('dbh-p-er2', 'shake');
      }, wait: 3200 },
      { line: [12, 13], say: '<b>すべての</b>ホテルに表示される「残り 2 室！」は偽りの緊急性です。「いいえ、高く払う方が好きです」は、断る人に恥をかかせます。', run: function (a) {
        epView(a, { test: true, judged: 5, hi: [3, 4] });
      }, wait: 3200 },
      { line: [14], say: '電話でしか解約できないのは、意図的に離脱を難しくしています。最終集計：ナッジ <b>' + EP_NOK + '</b> 件、修正すべきダークパターン <b>' + (EP.length - EP_NOK) + '</b> 件。', run: function (a) {
        epView(a, { test: true, judged: 6, hi: [5] });
      }, wait: 3200 },
      { line: [16, 17, 18], say: 'それでも事前チェックは「儲かる」。予約 1,000 件あたり <b>' + INS.buy[0] + '</b> 件の保険が売れますが、 ' + INS.refund[0] + ' 件は返金を求めます。明確なオプトインでは売れるのは ' + INS.buy[1] + '件で、返金はわずか ' + INS.refund[1] + ' 件です。', run: function (a) {
        epView(a, { judged: 6, ins: 3 });
      }, wait: 3600 },
      { line: [19], say: 'だまされたと感じた顧客は戻ってきにくくなります。翌年のリピート予約は、事前チェックで <b>' + INS.repeat[0] + '</b> 件、オプトインで <b>' + INS.repeat[1] + '</b>。', run: function (a) {
        epView(a, { judged: 6, ins: 4 });
      }, wait: 3000 },
      { line: [20, 21], say: '1 年間では、正直なフローの方が多く稼ぎます：<b>' + money(INS_TOT[1]) + '</b> 対 ' + money(INS_TOT[0]) + '。しかも EU では、有料オプションを事前チェックしておくことはすでに違法です。', run: function (a) {
        epView(a, { judged: 6, ins: 4, total: true });
      }, wait: 3600 },
      { line: [23], say: 'ユーザーの前で、舞台の上で説明するのが恥ずかしいデザインなら、それはナッジではありません。', run: function (a) {
        epView(a, { judged: 6, ins: 4, total: true, moral: true });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- "Go deeper" for the Real world lessons ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'bh-habit-app': {
      facts: [
        ['リテンション', '新規登録コホートのうち、N 日後もまだ利用している人の割合。1 日目、7 日目、30 日目がよく使われるチェックポイント'],
        ['習慣 = 状況 + 繰り返し', 'Lally ら（2010 年）：自動性は中央値で約 66 日かけて高まり、同じ状況で行動を繰り返したときほど速かった'],
        ['実行意図', '「[既存のルーチン] の後に、[新しい行動] をする」（Gollwitzer）：きっかけを安定したものに結びつける'],
        ['小さな最初の一歩', '最初の行動を小さくすると、労力の壁が下がる（習慣ループの「簡単にする」ステップ）'],
        ['連続記録のリスク', '長い連続記録は失いたくないものになるため、1 日休んだだけで失敗に感じられ、習慣が終わってしまうことがある']
      ],
      pitfalls: [
        '望む行動ではなく起動回数を測ること。通知で起動回数は増えても、学習は横ばいのままかもしれません。',
        '「きっかけ」としてプッシュ通知を増やすこと。ユーザーが自分で選び、すでに生活の一部になっているきっかけは、ランダムな通知に勝ります。',
        '季節や広告キャンペーンが異なるコホートを比較すること。新規登録をランダムに分け、A と B を同時に実施しましょう。',
        '罪悪感や損失への恐れで動かす機能を作ること。短期的な数字は上がりますが、信頼を損ないます。'
      ],
      uses: [
        '頻繁に使う必要があるアプリや社内ツールのオンボーディング（勤怠入力、学習プラットフォーム、フィットネス）。',
        '自分の習慣づくり：アンカーを選び、最初の一歩を小さくし、進捗を見えるようにする。',
        '「ゲーミフィケーション」の提案のレビュー：連続記録が途切れた日に、人に何が起きるかを問う。'
      ],
      interview: [
        { q: '7 日目の継続率が低いです。最初にどこを見ますか？', a: '最初のセッションです。最初のタスクは小さいか、早い段階で報酬があるか、戻ってくるための安定したきっかけがあるかを見ます。次に、最も多くの人が離脱するファネルのステップを確認します。' },
        { q: '連続記録は良いものですか、悪いものですか？', a: '両方です。毎日のきっかけと報酬を加えますが、途切れると損失のように感じられます。それを和らげ（フリーズ、週単位の目標）、途切れた後の離脱を測ります。' },
        { q: 'リデザインが効果的だったことをどう証明しますか？', a: '新規登録を、同じ期間に従来と新しいオンボーディングへランダムに振り分け、指標（30 日目の利用継続）を事前に決め、2 回目の実施でも結果が再現するかを確認します。' }
      ]
    },
    'bh-change-at-work': {
      facts: [
        ['COM-B', 'Michie、van Stralen & West（2011 年）：行動は、能力（Capability）、機会（Opportunity）、動機づけ（Motivation）がすべてそろったときに起こる'],
        ['能力', '身体的・心理的なもの：スキル、知識、やり方を知っていること'],
        ['機会', '物理的なもの（時間、ツール、デフォルト、アクセス）と社会的なもの（周りの人がしていること）'],
        ['動機づけ', '内省的なもの（計画、信念）と自動的なもの（習慣、感情）'],
        ['行動変容ホイール（Behaviour Change Wheel）', '各障壁を介入の種類に結びつける：トレーニング、環境の変更、説得、手本を示すことなど']
      ],
      pitfalls: [
        'あらゆる定着の問題を動機づけの問題として扱い、メモをさらに送ること。',
        '尋ねずに障壁を推測すること。5 分のアンケートや数回のインタビューで、計画が変わることはよくあります。',
        '代替手段を残さずに古いやり方を廃止すること。本当に例外的なケースを抱える人が困ります。',
        '最後まで残る人を、理由も聞かずに「抵抗勢力」と呼ぶこと。彼らは本当の不備を知っていることが多いのです。'
      ],
      uses: [
        '職場での新しいツール、プロセス、方針の展開。',
        'トレーニングの計画：本当の障壁が能力である場合にだけ価値がある。',
        '顧客プロジェクトでの変更要求：新しいやり方を古いやり方より難しくしているものを洗い出す。'
      ],
      interview: [
        { q: '新しいシステムの定着が進みません。どうしますか？', a: '使っていない人に理由を聞き、回答を能力・機会・動機づけに分類し、最大のものから直します。多くの場合、新しいやり方を簡単なデフォルトにすることで解決します。' },
        { q: 'トレーニングが役に立たないことがあるのはなぜですか？', a: 'やり方はすでに知っているのに古いやり方の方が手近にあるなら、障壁は機会です。その場合、トレーニングは時間がかかるだけでほとんど何も変わりません。' },
        { q: '社会的な機会とは何ですか？', a: '周りの人からの影響です。規範や、チームリーダーの行動などです。リーダーが先に使うことは、それを変える方法の 1 つです。' }
      ]
    },
    'bh-pricing': {
      facts: [
        ['おとり効果', '非対称優位：あるプランより明らかに劣る（が、もう一方より劣るわけではない）選択肢があると、それによって良く見えるプランへ選択が移る（Huber、Payne & Puto、1982 年）'],
        ['妥協効果', '極端な選択肢を加えると、真ん中の選択肢がより安全に見える（Simonson、1989 年）'],
        ['相対的な判断', '人は絶対的な尺度ではなく、ページ上の選択肢同士を比べて価値を判断する'],
        ['再現', '効果は実在するが、実験室の課題よりも、情報の多い現実の製品では小さいことが多い（例：Frederick、Lee & Baskin、2014 年）'],
        ['購入者あたりの売上', 'Σ（割合 × 価格）。解約と返金の後にもう一度確認する']
      ],
      pitfalls: [
        '有名な事例をまねして、同じ効果を期待すること。自社の訪問者でテストしましょう。',
        '初月の売上だけでテストを評価すること。必要のないプランへ誘導した結果は、後で解約として現れます。',
        '実際には販売していないおとりや、比較を変えてしまう隠れた料金。これは誤解を招き、多くの地域で違法です。',
        'プランが多すぎること。長いリストは、人に何も選ばせなくしてしまうことがあります。'
      ],
      uses: [
        '2〜3 段階の料金ページの設計。',
        'メニューの設計、セット商品、サブスクリプションのオファー。',
        '他社の価格を読み解く：別の選択肢を良く見せるために主に置かれているのはどれか？'
      ],
      interview: [
        { q: 'どんな選択肢がおとりになりますか？', a: '重要な属性のすべてで 1 つのターゲットの選択肢より劣るのに、価格はそれに近い選択肢です。そのため、ターゲットが明らかにお得に見えます。' },
        { q: 'おとりのテストで売上が 20% 上がりました。リリースしますか？', a: 'まず長期的な数字を確認します：解約、返金、サポートへの問い合わせ。この例では継続した売上は 15% 増えたので、まだ効果はありますが、小さくなります。' },
        { q: 'おとりを使うのは倫理的ですか？', a: 'すべての選択肢が本物で、明確に説明され、公正な価格で、簡単にダウングレードできるなら、倫理的でありえます。情報を隠したり人を閉じ込めたりすると、それは操作になります。' }
      ]
    },
    'bh-ethical-persuasion': {
      facts: [
        ['ナッジ', '選択肢を禁止したりインセンティブを大きく変えたりせずに、選択の見せ方を変えて人を誘導すること（Thaler & Sunstein、2008 年）'],
        ['公開性テスト', 'ナッジは、公の場で擁護できるものであるべき（Thaler。Rawls の公開性原理に基づく）'],
        ['ダークパターン', '人が理解していればしないような選択へ、だまして誘導するデザイン（Harry Brignull が 2010 年に命名）'],
        ['よくある種類', 'かごへのこっそり追加、偽りの緊急性、コンファームシェイミング、解約しにくい「ゴキブリホイホイ（roach motel）」、隠れたコスト'],
        ['法律', 'EU の消費者権利指令（2011 年）は追加の支払いに明示的な同意を求めるため、有料オプションの事前チェックは認められない']
      ],
      pitfalls: [
        'コンバージョン率だけでデザインを評価すること。返金、苦情、チャージバック、リピートの喪失は後から来ます。',
        '「本当だけど常に表示」なら問題ないと考えること。決して変わらない品薄メッセージは情報ではありません。',
        'ユーザーが技術的にはオプトアウトできるから公正だと考えること。断る方法が隠されていたり、断ると恥をかかされたりするなら、自由ではありません。',
        '倫理を最後の 1 回のレビューに任せ、3 つの質問をすべてのデザインレビューに組み込まないこと。'
      ],
      uses: [
        'デザインレビューやプロダクトレビューのチェックリスト。',
        '数字で正直な選択肢を主張する：返金、リピート率、サポートコスト、法的リスク。',
        '自社の登録、アップグレード、解約のフローの監査。'
      ],
      interview: [
        { q: 'ナッジとダークパターンの違いは何ですか？', a: 'ナッジは透明で、簡単に断ることができ、本人の利益になります。ダークパターンは、人が気づかないことや断れないことに頼り、本人の犠牲のうえで会社に利益をもたらします。' },
        { q: '事前チェックのボックスの方がよく売れます。どう反論しますか？', a: '返金、苦情、リピート予約、法的リスクといった全体のコストを数えます。この例では、明確なオプトインの方が 1 年間で多く稼ぎました。' },
        { q: 'ダークパターンを 3 つ挙げてください。', a: 'かごへの商品のこっそり追加（事前チェックされたオプション）、偽りの緊急性（常に「残り 2 つ！」）、コンファームシェイミング、そして登録よりはるかに難しい解約です。' }
      ]
    }
  });
})();
