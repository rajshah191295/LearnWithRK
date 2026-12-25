/* Health & Fitness Basics track: Foundations lessons (level 'core'): the desk-worker day, sleep, how much movement.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; step `line` numbers are 0-indexed note lines.
 * Every step paints its full end state: lesson() shows exactly the items whose [from, to] step range holds the
 * step, and go(a, k) sets every changing value from fixed data, so a jump lands on the same picture as playback.
 * Every number on stage comes from the data arrays at the top of each lesson, with checks that throw if they drift.
 * Every class and id starts with hfb- (CSS: core.css holds the shared pieces).
 * General education, not medical advice. People and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];
  /* o.vis = { id: [fromStep, toStep] } ; o.steps = [[lines, say, wait]] ; o.go(a, k) sets values for step k */
  var lesson = function (o) {
    var ids = Object.keys(o.vis);
    var paint = function (a, k) {
      var on = [], off = [];
      ids.forEach(function (id) { var r = o.vis[id]; (k >= r[0] && k <= (r.length > 1 ? r[1] : 99) ? on : off).push(id); });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
    S.push({
      level: 'core', id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.join('\n'), html: o.html,
      steps: o.steps.map(function (s, k) {
        return { line: s[0], say: s[1], wait: s[2] || 3600, run: function (a) { paint(a, k); if (o.go) o.go(a, k); } };
      })
    });
  };
  var H = '時間', MIN = '分';

  /* ======================= 1. The Desk-Worker Day ======================= */
  var DD_PX = 22;                                   /* px per hour in the 24 h bars */
  var DD_LBL = ['睡眠', '座位', '軽い活動', '運動'];
  var DD_TONE = ['purple', 'red', 'blue', 'green'];
  var DD_B = [6, 12, 6, 0];                         /* Ken today */
  var DD_A = [7.5, 9.5, 6.5, 0.5];                  /* Ken with small changes */
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var DESK_H = 8, BREAK_EVERY = 30, BREAK_MIN = 2;
  var BREAKS = DESK_H * 60 / BREAK_EVERY, MOVE_MIN = BREAKS * BREAK_MIN;
  if (sum(DD_B) !== 24 || sum(DD_A) !== 24 || BREAKS !== 16 || MOVE_MIN !== 32) throw new Error('hf-desk-day: data drifted');
  var dDelta = DD_A.map(function (v, k) { return v - DD_B[k]; });
  if (dDelta[0] !== 1.5 || dDelta[1] !== -2.5 || dDelta[3] !== 0.5) throw new Error('hf-desk-day: deltas drifted');
  var ddBar = function (p, row) {
    return '<div class="hfb-stack">' + row.map(function (h, k) {
      return '<div class="hfb-seg ' + DD_TONE[k] + '" id="hfb-dd-' + p + k + '" style="width:' + (h * DD_PX) + 'px">' +
        (h >= 3 ? DD_LBL[k] + ' ' + h + H : '') + '</div>';
    }).join('') + '</div>';
  };
  var zcells = '';
  for (var z = 0; z < 6; z++) zcells += (z ? '<i class="hfb-zb"></i>' : '') + '<div class="hfb-zc">' + BREAK_EVERY + MIN + '</div>';
  lesson({
    id: 'hf-desk-day', title: 'デスクワーカーの1日', pillar: '全体像', file: 'desk-day.md',
    tag: 'デスクワークの1日はほとんどが<b>座位</b>。24時間の配分を少し変えるだけで効果が積み重なります。',
    notes: [
      '# デスクワーカーの1日',
      '1日は24時間：睡眠 + 座位 + 動く時間',
      '多くのデスクワーカーは起きている時間の大半を座って過ごす',
      '',
      '# 座りっぱなしが問題な理由',
      '- 長く続く座位は健康リスクと関連する',
      '- 運動している人でも同じ',
      '- WHO 2020年ガイドライン：座る時間を減らし、もっと動く',
      '',
      '# 区切る',
      '- 30分ごとに2分立って動く',
      '- 8時間のデスクワーク = 16回の休憩 = 32分の運動',
      '',
      '# 配分を変える',
      '- 少し多めに眠る',
      '- 座る時間の一部を軽い活動に',
      '- 短い早歩きを足す',
      '',
      '# 4つの柱',
      '- 睡眠・運動・食事・習慣',
      '',
      '# まとめ',
      '- 小さな毎日の変化は、壮大な計画に勝る'
    ],
    html:
      I('hfb-dd-before', 20, 20, '<div class="hd">ケンの今日の1日・24時間</div>' + ddBar('b', DD_B), { w: 560, cls: 'card gray hidden' }) +
      I('hfb-dd-after', 20, 122, '<div class="hd">少し変えたケンの1日</div>' + ddBar('a', DD_A) +
        '<div class="hfb-cap">緑の細い部分 = 30分の早歩き</div>', { w: 560, cls: 'card green hidden' }) +
      I('hfb-dd-sitc', 600, 20, '<div class="hd">1日の座位時間</div><div class="hfb-big" id="hfb-dd-sit"></div>', { w: 180, cls: 'card red hidden' }) +
      I('hfb-dd-delta', 600, 122, '<div class="hd">変化</div><div class="hfb-chips">' +
        '<span class="chip purple">+' + dDelta[0] + H + 'の睡眠</span><span class="chip red">' + dDelta[1] + H + 'の座位</span>' +
        '<span class="chip green">+' + (dDelta[3] * 60) + MIN + 'のウォーキング</span></div>', { w: 180, cls: 'card green hidden' }) +
      I('hfb-dd-zoom', 20, 256, '<div class="hd">09:00〜12:00 デスクで</div><div class="hfb-zrow">' + zcells + '</div>' +
        '<div class="hfb-cap" id="hfb-dd-zcap"></div>', { w: 560, cls: 'card gray hfb-dd-zoom hidden' }) +
      I('hfb-dd-math', 600, 256, '<div class="hd">休憩</div><div class="hfb-txt">' + DESK_H + '時間 ÷ ' + BREAK_EVERY + MIN + ' = <b>' + BREAKS + '</b>回の休憩</div>' +
        '<div class="hfb-txt">' + BREAKS + ' × ' + BREAK_MIN + MIN + ' = <b>' + MOVE_MIN + MIN + '</b>の運動</div>', { w: 180, cls: 'card green hidden' }) +
      I('hfb-dd-p0', 20, 256, '<div class="hfb-ico">☾</div><b>睡眠</b><small>十分な時間を、決まった時刻に</small>', { w: 178, cls: 'card purple hfb-pil hidden' }) +
      I('hfb-dd-p1', 214, 256, '<div class="hfb-ico">⇡</div><b>運動</b><small>座位を区切る、歩く、筋力をつける</small>', { w: 178, cls: 'card green hfb-pil hidden' }) +
      I('hfb-dd-p2', 408, 256, '<div class="hfb-ico">◐</div><b>食事</b><small>バランスのよい皿、十分なたんぱく質</small>', { w: 178, cls: 'card amber hfb-pil hidden' }) +
      I('hfb-dd-p3', 602, 256, '<div class="hfb-ico">↻</div><b>習慣</b><small>自然に回る小さな習慣</small>', { w: 178, cls: 'card blue hfb-pil hidden' }) +
      moral('hfb-dd-moral', '小さな毎日の変化は、壮大な計画に勝る'),
    vis: {
      'hfb-dd-before': [0], 'hfb-dd-sitc': [0], 'hfb-dd-after': [4], 'hfb-dd-delta': [5],
      'hfb-dd-zoom': [2, 5], 'hfb-dd-math': [3, 5],
      'hfb-dd-p0': [6], 'hfb-dd-p1': [6], 'hfb-dd-p2': [6], 'hfb-dd-p3': [6], 'hfb-dd-moral': [7]
    },
    go: function (a, k) {
      a.text('hfb-dd-sit', (k >= 4 ? DD_A[1] : DD_B[1]) + '<small>時間</small>');
      tone(a, 'hfb-dd-sitc', k >= 4 ? 'green' : 'red');
      a.rm('hfb-dd-b1', 'hfb-hot'); if (k >= 1 && k < 4) a.add('hfb-dd-b1', 'hfb-hot');
      a.rm('hfb-dd-zoom', 'hfb-solid'); if (k === 2) a.add('hfb-dd-zoom', 'hfb-solid');
      tone(a, 'hfb-dd-zoom', k === 2 ? 'red' : 'green');
      a.text('hfb-dd-zcap', k === 2 ? '途切れない1ブロック：3時間立ち上がらない' : '同じ3時間でも、30分ごとに2分歩く');
    },
    steps: [
      [[0, 1, 2], 'ケンは開発者です。今日の24時間は<b>睡眠6時間、座位12時間</b>、軽い活動6時間で、運動はゼロです。'],
      [[4, 5, 6, 7], '座位が一番大きなブロックです。<b>長く続く座位</b>は運動している人でも健康リスクと関連するため、WHOは今、座る時間を減らすよう勧めています。', 4000],
      [[5], 'その多くはこのような長いブロックです：デスクで<b>3時間</b>立ち上がらない。'],
      [[9, 10, 11], 'シンプルなルール：<b>30分ごとに2分</b>立って動く。8時間のデスクワークなら16回の休憩、32分の運動になります。', 4000],
      [[13, 14, 15, 16], 'さらにいくつか変えます：90分早く寝る、<b>30分の早歩き</b>、座る時間の一部を軽い活動に。'],
      [[13], '同じ24時間で新しい配分：<b>睡眠+1.5時間、座位−2.5時間、ウォーキング+30分</b>。極端なことも、お金のかかることもありません。'],
      [[18, 19], 'このトラックは4つの柱を扱います：<b>睡眠、運動、食事、習慣</b>。どれかがよくなると、ほかも楽になります。'],
      [[21, 22], '目標は完璧な1日ではありません。<b>少しよい配分</b>を、ほとんどの日にくり返すことです。']
    ]
  });

  /* ======================= 2. Sleep: Cycles, Hours and Caffeine ======================= */
  /* stage depth: 0 awake, 1 REM, 2 N1, 3 N2, 4 N3 (deep) ; a stylised sample night of five 90-minute cycles */
  var SL_C = [
    [[2, 10], [3, 25], [4, 40], [3, 10], [1, 5]],
    [[2, 5], [3, 30], [4, 30], [3, 10], [1, 15]],
    [[2, 5], [3, 45], [4, 10], [3, 10], [1, 20]],
    [[2, 5], [3, 50], [1, 35]],
    [[2, 5], [3, 45], [1, 40]]
  ];
  var SL_CYCLE = 90, SL_CUT = 360;
  var slTot = function (st, from) {
    var t = 0;
    SL_C.forEach(function (c, ci) { if (ci >= (from || 0)) c.forEach(function (s) { if (s[0] === st) t += s[1]; }); });
    return t;
  };
  SL_C.forEach(function (c) { if (sum(c.map(function (s) { return s[1]; })) !== SL_CYCLE) throw new Error('hf-sleep: cycle length'); });
  var SL_NIGHT = SL_C.length * SL_CYCLE, REM = slTot(1), DEEP = slTot(4), REM_LOST = slTot(1, SL_CUT / SL_CYCLE);
  var DEEP_EARLY = slTot(4) - slTot(4, 2);
  var CUT_PCT = Math.round((SL_NIGHT - SL_CUT) / SL_NIGHT * 100), REM_PCT = Math.round(REM_LOST / REM * 100);
  if (SL_NIGHT !== 450 || REM !== 115 || DEEP !== 80 || REM_LOST !== 40 || CUT_PCT !== 20 || REM_PCT !== 35 || DEEP_EARLY !== 70) throw new Error('hf-sleep: data drifted');
  var SLX = function (m) { return 52 + m * 470 / SL_NIGHT; };
  var SLY = [12, 38, 64, 90, 116];
  var slPath = function (only) {          /* only = stage to draw as separate thick pieces; otherwise the full step line */
    var m = 0, d = only === undefined ? 'M ' + SLX(0) + ' ' + SLY[0] : '', prev = 0;
    SL_C.forEach(function (c) {
      c.forEach(function (s) {
        if (only === undefined) d += ' V ' + SLY[s[0]] + ' H ' + SLX(m + s[1]).toFixed(1);
        else if (s[0] === only) d += ' M ' + SLX(m).toFixed(1) + ' ' + SLY[s[0]] + ' H ' + SLX(m + s[1]).toFixed(1);
        m += s[1]; prev = s[0];
      });
    });
    if (only === undefined) d += ' V ' + SLY[0];
    return d;
  };
  var slCyc = '';
  for (var c = 0; c < SL_C.length; c++) {
    slCyc += '<rect class="hfb-sl-cyc" id="hfb-sl-cy' + c + '" x="' + SLX(c * SL_CYCLE).toFixed(1) + '" y="2" width="' + (SLX(SL_CYCLE) - SLX(0) - 3).toFixed(1) + '" height="124" rx="6"/>' +
      '<text id="hfb-sl-cyt' + c + '" x="' + SLX(c * SL_CYCLE + 45).toFixed(1) + '" y="142" text-anchor="middle">' + (c + 1) + '</text>';
  }
  var slHyp = '<svg class="hfb-svg" width="530" height="150" viewBox="0 0 530 150" aria-hidden="true">' + slCyc +
    '<text x="0" y="16">覚醒</text><text x="0" y="42">REM</text><text x="0" y="68">N1</text><text x="0" y="94">N2</text><text x="0" y="120">深睡眠</text>' +
    '<rect class="hfb-sl-cut" id="hfb-sl-cut" x="' + SLX(SL_CUT).toFixed(1) + '" y="2" width="' + (SLX(SL_NIGHT) - SLX(SL_CUT)).toFixed(1) + '" height="124" rx="6"/>' +
    '<path class="hfb-ln gray" id="hfb-sl-ln" d="' + slPath() + '"/>' +
    '<path class="hfb-ln blue" id="hfb-sl-deep" style="stroke-width:7" d="' + slPath(4) + '"/>' +
    '<path class="hfb-ln red" id="hfb-sl-rem" style="stroke-width:7" d="' + slPath(1) + '"/></svg>';
  /* caffeine: amount left = dose x 0.5^(hours / half-life) */
  var CF_DOSE = 100, CF_HALF = 5, CF_BED = 23, CF_LATE = 15, CF_EARLY = 10, CF_X0 = 8;
  var left = function (from, at) { return at < from ? 0 : CF_DOSE * Math.pow(0.5, (at - from) / CF_HALF); };
  var BED_LATE = Math.round(left(CF_LATE, CF_BED)), BED_EARLY = Math.round(left(CF_EARLY, CF_BED));
  if (BED_LATE !== 33 || BED_EARLY !== 16) throw new Error('hf-sleep: caffeine drifted');
  var CFX = function (h) { return 40 + (h - CF_X0) * 30; }, CFY = function (mg) { return 96 - mg * 0.85; };
  var cfPath = function (from) {
    var d = 'M ' + CFX(from) + ' ' + CFY(0) + ' L ' + CFX(from) + ' ' + CFY(CF_DOSE).toFixed(1);
    for (var t = from + 0.5; t <= 24.001; t += 0.5) d += ' L ' + CFX(t).toFixed(1) + ' ' + CFY(left(from, t)).toFixed(1);
    return d;
  };
  var cfSvg = '<svg class="hfb-svg" width="530" height="118" viewBox="0 0 530 118" aria-hidden="true">' +
    '<path class="hfb-ax" d="M 40 96 H 520"/>' +
    [8, 12, 16, 20, 24].map(function (h) { return '<text x="' + CFX(h) + '" y="112" text-anchor="middle">' + h + ':00</text>'; }).join('') +
    '<text x="0" y="' + CFY(100) + '">100</text><text x="0" y="' + CFY(50) + '">50</text><text x="0" y="99">0 mg</text>' +
    '<path class="hfb-grid" d="M 40 ' + CFY(50) + ' H 520"/>' +
    '<path class="hfb-ln amber" id="hfb-sl-cl" d="' + cfPath(CF_LATE) + '"/>' +
    '<path class="hfb-ln green" id="hfb-sl-ce" d="' + cfPath(CF_EARLY) + '"/>' +
    '<path class="hfb-ax" style="stroke:var(--purple);stroke-dasharray:4 3" d="M ' + CFX(CF_BED) + ' 4 V 96"/>' +
    '<text class="hfb-lbl" x="' + (CFX(CF_BED) - 4) + '" y="12" text-anchor="end">就寝 23:00</text></svg>';
  lesson({
    id: 'hf-sleep', title: '睡眠：サイクル、時間、カフェイン', pillar: '睡眠', file: 'sleep.md',
    tag: '睡眠は<b>サイクル</b>で進みます。夜を短くすると、削った時間以上のものを失います。',
    notes: [
      '# 睡眠：サイクル、時間、カフェイン',
      '睡眠は1つの状態ではなく、段階の連なり',
      '',
      '# サイクル',
      '- 1サイクル ≈ 90分（多くは70〜120分）',
      '- 深睡眠（N3）は主に前半のサイクル',
      '- レム睡眠は後半のサイクルで長くなる',
      '- 短い夜はレムの多い終盤を削る',
      '',
      '# どれくらい眠るか',
      '- 米国の睡眠学会：成人は7時間以上',
      '- 時間と同じくらい、規則正しさが大事',
      '',
      '# カフェイン',
      '- 半減期は約5時間（個人差が大きい）',
      '- 15:00のコーヒーは寝るときもまだ残る',
      '- 早めの締め切り時刻を決める',
      '',
      '# 1日の錨',
      '- 同じ起床時刻、朝の日光'
    ],
    html:
      I('hfb-sl-hyp', 20, 16, '<div class="hd">ある夜の例・7.5時間</div>' + slHyp, { w: 560, cls: 'card purple hidden' }) +
      I('hfb-sl-info', 600, 16, '<div class="hd">この夜</div><div class="hfb-mid" id="hfb-sl-iv"></div><div class="hfb-cap" id="hfb-sl-ic"></div>', { w: 180, cls: 'card purple hidden' }) +
      I('hfb-sl-cf', 20, 224, '<div class="hd">100 mgのコーヒー1杯から残るカフェイン</div>' + cfSvg, { w: 560, cls: 'card amber hidden' }) +
      I('hfb-sl-cinfo', 600, 224, '<div class="hd">23:00時点</div><div class="hfb-mid" id="hfb-sl-cv"></div><div class="hfb-cap" id="hfb-sl-cc"></div>', { w: 180, cls: 'card amber hidden' }) +
      moral('hfb-sl-moral', '夜全体を守る：規則正しい時刻、朝の日光、カフェインは早めに'),
    vis: { 'hfb-sl-hyp': [0], 'hfb-sl-info': [1], 'hfb-sl-cf': [6], 'hfb-sl-cinfo': [6], 'hfb-sl-moral': [8] },
    go: function (a, k) {
      var cy = [0, 1, 2, 3, 4].map(function (i) { return 'hfb-sl-cy' + i + ' hfb-sl-cyt' + i; }).join(' ');
      a.rm(cy + ' hfb-sl-deep hfb-sl-rem hfb-sl-cut hfb-sl-cl hfb-sl-ce', 'hfb-off');
      if (k < 1) a.add(cy, 'hfb-off');
      if (k !== 2) a.add('hfb-sl-deep', 'hfb-off');
      if (k < 3 || k === 5) a.add('hfb-sl-rem', 'hfb-off');
      if (k < 4) a.add('hfb-sl-cut', 'hfb-off');
      if (k < 6) a.add('hfb-sl-cl', 'hfb-off');
      if (k < 7) a.add('hfb-sl-ce', 'hfb-off');
      var info = [null, [SL_C.length + 'サイクル', '各約' + SL_CYCLE + '分'],
        [DEEP_EARLY + '分 / ' + DEEP + MIN, '深睡眠はサイクル1〜2に'],
        [REM + MIN + ' 分のレム', 'サイクル4〜5で最長'],
        ['−' + REM_PCT + '%のレム', '6時間の夜で時間は ' + CUT_PCT + '%減るだけ'],
        ['7+' + H, '成人に推奨']];
      var iv = info[Math.min(k, 5)] || ['', ''];
      a.text('hfb-sl-iv', iv[0]); a.text('hfb-sl-ic', iv[1]);
      tone(a, 'hfb-sl-info', k === 4 ? 'red' : k === 5 ? 'green' : 'purple');
      a.text('hfb-sl-cv', (k >= 7 ? BED_EARLY : BED_LATE) + ' mg残る');
      a.text('hfb-sl-cc', k >= 7 ? '10:00のコーヒー：約半分' : '15:00のコーヒー、半減期 ' + CF_HALF + H);
      tone(a, 'hfb-sl-cinfo', k >= 7 ? 'green' : 'amber');
    },
    steps: [
      [[0, 1], '睡眠は一様な状態ではありません。この夜の例では、脳が<b>段階のあいだ</b>を何度も行き来しています。'],
      [[3, 4], '段階は<b>約90分のサイクル</b>（多くは70〜120分）でくり返します。7.5時間の夜なら約5サイクルです。'],
      [[5], '<b>深睡眠</b>（N3）は主に前半のサイクルに来ます。ここでは80分のうち70分がサイクル1と2にあります。'],
      [[6], '記憶や気分と関わる<b>レム睡眠</b>は、後半のサイクルほど長くなります。'],
      [[7], '夜を6時間にすると最後のサイクルが消えます。時間では20%だけですが、この夜の<b>レムの35%</b>です。', 4200],
      [[9, 10, 11], '米国の睡眠医学の学会は、成人に<b>7時間以上</b>を推奨しています。<b>決まった時刻</b>に寝て起きることも大切です。', 4000],
      [[13, 14, 15], 'カフェインはゆっくり抜けます。<b>半減期が約5時間</b>なら、15:00のコーヒーは23:00にもまだ約33 mg残っています。', 4200],
      [[16], '同じ1杯を10:00に飲めば、寝るときに残るのは約16 mgだけ。<b>早めの締め切り</b>が睡眠を守ります。'],
      [[18, 19], '1日に錨を下ろしましょう：<b>同じ起床時刻</b>、起きたらすぐ日光、カフェインは午前中だけ。']
    ]
  });

  /* ======================= 3. How Much Movement Is Enough? ======================= */
  var MV_DAYS = ['月', '火', '水', '木', '金', '土', '日'];
  var MV_MIN = [30, 0, 30, 0, 30, 25, 20];          /* minutes of activity */
  var MV_VIG = [0, 0, 0, 0, 0, 1, 0];               /* 1 = vigorous (a run) */
  var MV_STR = [0, 1, 0, 1, 0, 0, 0];               /* strength sessions */
  var MV_LOW = 150, MV_HIGH = 300, MV_SCALE = 320, MV_PX = 2.4;
  var mvEq = function (upto, dbl) {
    var t = 0;
    for (var d = 0; d <= upto; d++) t += MV_MIN[d] * (dbl && MV_VIG[d] ? 2 : 1);
    return t;
  };
  var MV_A = mvEq(2), MV_B = mvEq(6), MV_C = mvEq(6, true), MV_S = sum(MV_STR);
  if (MV_A !== 60 || MV_B !== 135 || MV_C !== 160 || MV_S !== 2 || !(MV_B < MV_LOW && MV_C >= MV_LOW)) throw new Error('hf-move: data drifted');
  var pctOf = function (v) { return (v / MV_SCALE * 100).toFixed(1) + '%'; };
  var mvWeek = MV_DAYS.map(function (d, k) {
    return '<div class="hfb-mv-day"><span class="hfb-mv-st" id="hfb-mv-s' + k + '">' + (MV_STR[k] ? '筋トレ' : '') + '</span>' +
      '<div class="hfb-mv-blk ' + (MV_VIG[k] ? 'amber' : 'green') + '" id="hfb-mv-b' + k + '"><span id="hfb-mv-v' + k + '"></span></div><em>' + d + '</em></div>';
  }).join('');
  lesson({
    id: 'hf-move', title: 'どれくらい動けば十分？', pillar: '運動', file: 'movement.md',
    tag: 'WHOの目標は週<b>150〜300分</b>の中強度の活動と、週2日の筋トレです。',
    notes: [
      '# どれくらい動けば十分？',
      'WHO 2020年ガイドライン、成人18〜64歳',
      '',
      '# 1週間の有酸素活動',
      '- 中強度150〜300分、または',
      '- 高強度75〜150分、または組み合わせ',
      '- 高強度1分 ≈ 中強度2分',
      '',
      '# トークテスト',
      '- 中強度：話せるが歌えない',
      '- 高強度：一度に数語しか話せない',
      '',
      '# 筋トレ',
      '- 筋力を高める活動を週2日以上',
      '',
      '# 日本（2023年ガイド、成人）',
      '- 歩行程度以上の活動を1日約60分',
      '- 約8,000歩。公式資料で確認を',
      '',
      '# まとめ',
      '- 少しでも動くほうが、まったく動かないよりよい'
    ],
    html:
      I('hfb-mv-who', 20, 16, '<div class="hd">WHO 2020・成人18〜64歳</div>' +
        '<div class="hfb-txt">中強度を週<b>150〜300分</b></div><div class="hfb-txt">または高強度を<b>75〜150分</b></div>' +
        '<div class="hfb-txt">+ 筋トレを<b>週2日以上</b></div>', { w: 360, cls: 'card blue hidden' }) +
      I('hfb-mv-talk', 400, 16, '<div class="hd">トークテスト</div>' +
        '<div class="hfb-tk gray"><b>低強度</b><span>歌える</span></div>' +
        '<div class="hfb-tk green"><b>中強度</b><span>話せるが歌えない</span></div>' +
        '<div class="hfb-tk amber"><b>高強度</b><span>一度に数語だけ</span></div>', { w: 380, cls: 'card gray hfb-talk hidden' }) +
      I('hfb-mv-jp', 400, 16, '<div class="hd">日本・2023年の活動ガイド</div>' +
        '<div class="hfb-txt">歩行程度以上の活動を1日約<b>60分</b></div><div class="hfb-txt">1日約<b>8,000歩</b></div>' +
        '<div class="hfb-cap">成人・厚生労働省の公式ガイドで確認を</div>', { w: 380, cls: 'card purple hidden' }) +
      I('hfb-mv-wk', 20, 150, '<div class="hd">ミアの1週間・分</div><div class="hfb-mv-week">' + mvWeek + '</div>', { w: 520, cls: 'card gray hidden' }) +
      I('hfb-mv-tot', 560, 150, '<div class="hd">中強度換算</div><div class="hfb-big" id="hfb-mv-n"></div>' +
        '<div class="hfb-meter"><i class="hfb-fill" id="hfb-mv-f"></i>' +
        '<span class="hfb-mark" style="left:' + pctOf(MV_LOW) + '"><em>150</em></span><span class="hfb-mark" style="left:' + pctOf(MV_HIGH) + '"><em>300</em></span></div>' +
        '<div class="hfb-chk" id="hfb-mv-c1" style="margin-top:28px"><i>✓</i><span>週150分</span></div>' +
        '<div class="hfb-chk" id="hfb-mv-c2"><i>✓</i><span>筋トレ週2日</span></div>', { w: 220, cls: 'card gray hidden' }) +
      moral('hfb-mv-moral', '少しでも動くほうがよい：目標に向けて少しずつ増やそう'),
    vis: { 'hfb-mv-who': [0], 'hfb-mv-talk': [1, 5], 'hfb-mv-jp': [6], 'hfb-mv-wk': [2], 'hfb-mv-tot': [2], 'hfb-mv-moral': [7] },
    go: function (a, k) {
      var upto = k >= 3 ? 6 : k === 2 ? 2 : -1, dbl = k >= 4;
      MV_DAYS.forEach(function (d, i) {
        var m = i <= upto ? MV_MIN[i] * (dbl && MV_VIG[i] ? 2 : 1) : 0;
        a.css('hfb-mv-b' + i, 'height', (m * MV_PX) + 'px');
        a.text('hfb-mv-v' + i, m ? String(m) : '');
        a.rm('hfb-mv-s' + i, 'hfb-off'); if (!MV_STR[i] || k < 5) a.add('hfb-mv-s' + i, 'hfb-off');
      });
      var tot = upto < 0 ? 0 : mvEq(upto, dbl);
      a.text('hfb-mv-n', tot + '<small>分</small>');
      a.css('hfb-mv-f', 'width', pctOf(tot));
      tone(a, 'hfb-mv-f', tot >= MV_LOW ? 'green' : 'amber');
      tone(a, 'hfb-mv-tot', tot >= MV_LOW ? 'green' : 'gray');
      a.rm('hfb-mv-c1 hfb-mv-c2', 'hfb-done');
      if (tot >= MV_LOW) a.add('hfb-mv-c1', 'hfb-done');
      if (k >= 5) a.add('hfb-mv-c2', 'hfb-done');
    },
    steps: [
      [[0, 1, 3, 4, 5], 'WHOの2020年ガイドラインは成人に週の目標を示しています：中強度の活動を<b>150〜300分</b>、または高強度ならその半分です。', 4000],
      [[8, 9, 10], '中強度とはどのくらい？ <b>トークテスト</b>を使います：中強度なら話せるが歌えない、高強度なら数語しか出ません。', 4000],
      [[3, 4], 'ミア（架空のデザイナー）が1週間を計画します。月曜と水曜は<b>30分の早歩き</b>。累計60分。'],
      [[4, 5], '金曜もウォーキング、土曜は<b>25分のランニング</b>、日曜は20分。単純に足すと135分で、150にわずかに届きません。'],
      [[6], 'でもランニングは高強度で、<b>高強度1分は中強度約2分</b>に相当します。土曜は50分になり、週は160分に。', 4000],
      [[12, 13], '火曜と木曜は短い<b>筋トレ</b>。週2日の筋力を高める活動で、ガイドラインを満たします。'],
      [[15, 16, 17], '日本の2023年の活動ガイドは1日単位で示しています：成人は歩行程度以上の活動を約<b>60分</b>、およそ<b>8,000歩</b>。', 4000],
      [[19, 20], 'まだ届かない？ WHOは<b>少しでも動くほうがよい</b>とはっきり述べています。小さく始めて、週ごとに分数を足しましょう。']
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hf-desk-day': {
      facts: [
        ['座位行動', '起きている間に、座ったり横になったりしてエネルギー消費が少ない時間：デスクワーク、座っての通勤、画面を見る時間'],
        ['軽い活動', '立つ、ゆっくり歩く、家事：座位よりは多く、早歩きよりは少ない'],
        ['座位を区切る', '長く座る時間の途中に、短く立ったり歩いたりする'],
        ['WHO 2020', 'ガイドラインに、座位時間を減らし、強度を問わず活動に置き換える助言が加わった']
      ],
      pitfalls: [
        'ジムに1回行けば1日中座りっぱなしでも帳消しだと思う。',
        '睡眠、食事、運動を同じ週に全部変えようとする。',
        '道具（スタンディングデスク、活動量計）を買えば、それだけで行動が変わると期待する。'
      ],
      uses: [
        '30分のタイマーや時計のリマインダーで、立って給水所まで歩く。',
        '画面が要らない電話は、立ったり歩いたりしながら受ける。',
        '1駅手前で降りる、階段を使うなどで、通勤に軽い活動を足す。'
      ],
      interview: [
        { q: 'デスクワーカーにとって「週3回運動している」だけでは不十分なのはなぜ？', a: '運動と座位はある程度別のもの。運動の目標を満たす人でも長く続く座位は健康リスクと関連するので、座位を区切ることも大切。' },
        { q: '忙しいデスクワーカーに最初に勧める変化は？', a: '大きな計画の前に、30分ごとの2分の散歩や決まった就寝時刻など、小さくくり返せる変化を1つ。' }
      ]
    },
    'hf-sleep': {
      facts: [
        ['睡眠サイクル', '浅い睡眠、深睡眠、レム睡眠をひと通り進む単位。約90分、多くは70〜120分'],
        ['N3（深睡眠）', '徐波睡眠。大半は夜の前半'],
        ['レム睡眠', '急速眼球運動をともない、鮮明な夢を見る睡眠。最も長い時間帯は夜の後半'],
        ['半減期', '体が物質の半分を取り除くまでの時間。カフェインは平均約5時間で、個人差が大きい'],
        ['概日リズム', '体のおよそ24時間の時計。朝の光はそれを合わせる強い合図']
      ],
      pitfalls: [
        '布団の中にいた時間を睡眠時間として数える。',
        '週末にとても遅くまで寝る：体内時計がずれ、月曜がつらくなる。',
        '「自分には効かないから」と夕方にコーヒーやエナジードリンクを飲む。',
        '寝つくためにお酒を飲む：夜の後半の眠りが浅く、途切れやすくなることがある。'
      ],
      uses: [
        'まず起床時刻を固定し、7時間以上になるよう就寝時刻を動かす。',
        '起きてから1時間以内に、10分でも外に出る。',
        '自分のカフェインの締め切り（例：正午）を決め、2週間試す。'
      ],
      interview: [
        { q: '6時間の夜が、1.5時間分の睡眠以上の損失になりうるのはなぜ？', a: '睡眠はサイクルで進み、レムは最後のほうのサイクルに集中しているので、夜の終わりを削ると総時間より大きな割合のレムが失われるから。' },
        { q: 'カフェインはどのくらい体に残る？', a: '半減期は平均約5時間なので、午後に飲んだ量の4分の1が10時間後にもまだ残りうる。個人差は大きい。' }
      ]
    },
    'hf-move': {
      facts: [
        ['中強度の活動', '呼吸と心拍が上がる。話せるが歌えない（早歩き、楽なサイクリング）'],
        ['高強度の活動', '息が上がり、一度に数語しか話せない（ランニング、速いサイクリング）'],
        ['同等の組み合わせ', '中強度と高強度を混ぜ、高強度1分を中強度約2分として数える'],
        ['筋力を高める活動', '主要な筋肉群に負荷をかける運動を週2日以上']
      ],
      pitfalls: [
        '150分を「全部か無か」と考え、届かない週にやめてしまう。',
        'ジム通いだけを数え、歩く通勤や散歩を無視する。',
        '有酸素のほうが「運動らしい」と感じて筋トレを省く。',
        '何年も運動していないのに、いきなり高強度のトレーニングを始める。少しずつ増やし、持病があれば医師に相談を。'
      ],
      uses: [
        '150分を5日 × 30分に分ける、または食後の短い散歩にする。',
        '通勤を活かす：一部を歩くか自転車にする。',
        '20分の筋トレを週2回、会議のようにカレンダーに入れる。'
      ],
      interview: [
        { q: '週に25分走り、100分早歩きする人は、WHOの目標を満たしている？', a: '満たしている。高強度25分は中強度約50分なので、50 + 100 = 中強度換算150分：目標の下限。' },
        { q: '機器なしで運動強度を判断する一番簡単な方法は？', a: 'トークテスト：話せるが歌えないなら中強度、数語しか話せないなら高強度。' }
      ]
    }
  });
})();
