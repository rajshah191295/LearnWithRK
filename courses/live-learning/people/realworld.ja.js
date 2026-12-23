/* Managing People track — Real world lessons (level 'pro'): people management applied at work.
 * 1. turning around underperformance, 2. telling a team about a reorg,
 * 3. inheriting a team (a people plan and a time budget), 4. conflict between two teams.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); a step's `line`
 * lists the 0-indexed notes lines it highlights.
 * Every number on stage is computed from the fixed data next to its lesson, with a check that throws
 * if it drifts. Every step paints its full end state through a view() function, so a deep link or
 * fast-forward lands on the same picture as live playback.
 * All companies and people are fictional. Figures and bubbles reuse track.css (pp-*);
 * everything new is in realworld.css (every class and id prefixed dpp-p-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, idl, t) { a.rm(idl, TONES); if (t) a.add(idl, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var avg = function (xs) { return sum(xs) / xs.length; };
  var median = function (xs) {
    var s = xs.slice().sort(function (p, q) { return p - q; }), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* show exactly the ids in `on` among the toggleable ids in `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var glowOnly = function (a, all, on) { a.rm(all, 'glow'); if (on.length) a.add(on, 'glow'); };

  /* ---- the track's person figure (track.css pp-fig): head, body, three mouths, tie for managers ---- */
  var FIG = '<svg class="pp-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pp-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="pp-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="pp-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pp-eye" cx="27" cy="18.5" r="1.8"/><circle class="pp-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pp-mo pp-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pp-mo pp-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pp-mo pp-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small id="' + id + '-r">' + (role || '&nbsp;') + '</small>', { w: 64, cls: 'pp-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'pp-hap pp-sad'); if (m) a.add(id, 'pp-' + m); };
  /* speech bubble (track.css pp-bub); tail: l / r / bl / br / nt (none) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'pp-bub pp-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  /* vertical bar + its value label (label id = id + 'v') */
  var bar = function (id, x, base, w, t) {
    return I(id, x, base, '', { w: w, h: 0, cls: 'dpp-p-bar dpp-p-zero ' + (t || 'blue') }) +
      I(id + 'v', x - 8, base - 18, '', { w: w + 16, cls: 'dpp-p-bv hidden' });
  };
  var setBar = function (a, id, x, base, px, txt, t) {
    a.css(id, 'height', px + 'px'); a.css(id, 'top', (base - px) + 'px');
    if (px) a.rm(id, 'dpp-p-zero'); else a.add(id, 'dpp-p-zero');
    tone(a, id + ' ' + id + 'v', t);
    a.move(id + 'v', x - 8, base - px - 18);
    a.text(id + 'v', px ? txt : '');
    if (px) a.show(id + 'v'); else a.hide(id + 'v');
  };
  /* dashed horizontal reference line with its label to the right */
  var hline = function (id, x, y, w, label, t) {
    return I(id, x, y, '<span class="dpp-p-hll">' + label + '</span>', { w: w, h: 0, cls: 'dpp-p-hl ' + t + ' hidden' });
  };
  /* a labelled meter row: label · track · value (ids id-b, id-v) */
  var mrow = function (id, label, t) {
    return '<div class="dpp-p-mr ' + (t || 'gray') + '" id="' + id + '"><i>' + label + '</i><span class="dpp-p-tr"><i id="' + id + '-b"></i></span><b id="' + id + '-v">–</b></div>';
  };
  var setRow = function (a, id, pct, label) { a.css(id + '-b', 'width', Math.max(0, Math.min(100, pct)) + '%'); a.text(id + '-v', label); };

  var S = [];

  /* ======================= 1. Case: turning around underperformance ======================= */
  var UP = {
    team: [26, 29, 30, 32, 35],                            /* colleagues' weekly averages */
    om: [31, 29, 30, 19, 17, 16, 20, 23, 25, 27, 28, 29],  /* Omar, tickets resolved in weeks 1..12 */
    share: 0.85, planFrom: 6, due: 9                       /* plan starts in week 7; target due in week 10 */
  };
  var UP_MED = median(UP.team);
  var UP_BEF = Math.round(avg(UP.om.slice(0, 3)));
  var UP_AFT = Math.round(avg(UP.om.slice(3, 6)));
  var UP_DROP = Math.round(100 * (1 - avg(UP.om.slice(3, 6)) / avg(UP.om.slice(0, 3))));
  var UP_TGT = Math.ceil(UP.share * UP_MED);
  var UP_HIT = -1;
  UP.om.forEach(function (v, k) { if (UP_HIT < 0 && k >= UP.planFrom && v >= UP_TGT) UP_HIT = k; });
  if (UP_MED !== 30 || UP_BEF !== 30 || UP_AFT !== 17 || UP_DROP !== 42 || UP_TGT !== 26 || UP_HIT !== UP.due ||
      UP.om[UP_HIT] !== 27 || UP.om.slice(UP.planFrom, UP_HIT).join() !== '20,23,25' || UP.om.slice(10).join() !== '28,29') throw new Error('pp-underperformer: data');

  var UPB = 246, UPS = 5;                                  /* chart baseline y, px per ticket */
  var upX = function (k) { return 40 + k * 31; };
  var UP_DX = [
    ['できない', 'スキルや知識'],
    ['やらない', '意欲や適性'],
    ['阻まれている', 'ツール、プロセス、負荷']
  ];
  /* diagnosis after the talk: [status text, tone] */
  var UP_DXR = [['はい · 請求業務は初めて', 'amber'], ['いいえ · 助けを求めている', 'gray'], ['はい · 研修を受けていない', 'amber']];
  var UP_PLAN = [
    '目標：' + UP_TGT + ' 件/週 · 期限：第 ' + (UP.due + 1),
    '請求業務の研修 + ペア作業、週 2 時間',
    '毎週金曜にチェックイン、15 分'
  ];
  var UP_SAY = [
    ['「第 4 週から、解決件数が週 30 件ではなく約 17 件になっています。何が変わりましたか？」', ''],
    ['「第 4 週から、解決件数が週 30 件ではなく約 17 件になっています。何が変わりましたか？」', '「請求業務に移ってから、いろいろ変わったと思います。研修を受けていないんです。」'],
    ['「研修とペア作業をしながら、第 10 週までに週 26 件を目指しましょう。」', '「それはとても助かります。ありがとうございます。」']
  ];
  var UP_ALL = ['dpp-p-u-ch', 'dpp-p-u-reg', 'dpp-p-u-med', 'dpp-p-u-tgt', 'dpp-p-u-facts', 'dpp-p-u-dx', 'dpp-p-u-plan',
    'dpp-p-u-nad', 'dpp-p-u-om', 'dpp-p-u-sn', 'dpp-p-u-so', 'dpp-p-u-f0', 'dpp-p-u-f1', 'dpp-p-u-res', 'dpp-p-u-m'];
  /* s: { wk: weeks shown, red: mark weeks 4-6, facts, dx: -1 | 0 | 1, plan, closed, talk: index into UP_SAY, fork, res, moral } */
  var upView = function (a, s) {
    var on = ['dpp-p-u-ch', 'dpp-p-u-med'];
    if (s.facts && !s.plan) on.push('dpp-p-u-facts');
    if (s.dx >= 0) on.push('dpp-p-u-dx');
    if (s.plan) on.push('dpp-p-u-plan', 'dpp-p-u-tgt', 'dpp-p-u-reg');
    if (s.talk >= 0 || s.fork) on.push('dpp-p-u-nad', 'dpp-p-u-om');
    if (s.talk >= 0) { on.push('dpp-p-u-sn'); if (s.talk > 0) on.push('dpp-p-u-so'); }
    if (s.fork) on.push('dpp-p-u-f0', 'dpp-p-u-f1');
    if (s.res) on.push('dpp-p-u-res');
    if (s.moral) on.push('dpp-p-u-m');
    paint(a, UP_ALL, on);
    UP.om.forEach(function (v, k) {
      var t = k < 3 ? 'blue' : k < UP.planFrom ? (s.red ? 'red' : 'blue') : v >= UP_TGT ? 'green' : 'amber';
      setBar(a, 'dpp-p-u-w' + k, upX(k), UPB, k < s.wk ? v * UPS : 0, String(v), t);
    });
    a.rm('dpp-p-u-w' + UP_HIT, 'glow');
    if (s.res && s.wk === UP_HIT + 1) a.add('dpp-p-u-w' + UP_HIT, 'glow');
    UP_DX.forEach(function (d, k) {
      var r = s.dx > 0 ? UP_DXR[k] : ['?', 'gray'];
      a.text('dpp-p-u-x' + k, r[0]); tone(a, 'dpp-p-u-x' + k + ' dpp-p-u-xr' + k, r[1]);
      if (s.dx > 0 && k === 1) a.add('dpp-p-u-xr' + k, 'dpp-p-out'); else a.rm('dpp-p-u-xr' + k, 'dpp-p-out');
      if (s.dx > 0) a.add('dpp-p-u-xr' + k, 'dpp-p-done'); else a.rm('dpp-p-u-xr' + k, 'dpp-p-done');
    });
    a.text('dpp-p-u-ph', s.closed ? '支援計画 · 終了 ✓' : '支援計画 · 6 週間');
    tone(a, 'dpp-p-u-plan', s.closed ? 'green' : 'blue');
    if (s.talk >= 0) { a.text('dpp-p-u-sn', UP_SAY[s.talk][0]); a.text('dpp-p-u-so', UP_SAY[s.talk][1]); }
    mood(a, 'dpp-p-u-om', s.talk === 0 ? 'sad' : s.talk === 2 || s.fork ? 'hap' : null);
  };

  S.push({
    level: 'pro', id: 'pp-underperformer', title: 'ケース：成果不振を立て直す', pillar: 'パフォーマンス',
    file: 'underperformance.md',
    tag: 'Omar の成果が 42% 落ちました。まず事実、次に<b>診断</b>（できない、やらない、阻まれている？）、数値を入れた公正な<b>支援計画</b>。あとは推移が判断します。',
    code: [
      '# ケース：Omar の成果が落ちた',
      'チームの中央値：週 30 件のチケット',
      'Omar、第 4–6 週：週 約 17 件',
      '',
      '# 1. 感情より先に事実',
      '- 1 日の不調ではなく数週間分を見る',
      '- レッテルなし：「怠けている」「やる気がない」',
      '',
      '# 2. 診断：できない、やらない、阻まれている？',
      '- できない：スキルや知識の不足',
      '- やらない：動機、適性、個人的な問題',
      '- 阻まれている：ツール、プロセス、業務量',
      '判明：課金担当に異動し、研修なし',
      '',
      '# 3. 支援計画に合意する（6 週間）',
      '目標：中央値の 85% = 第 10 週までに週 26 件',
      '- 課金の研修 + Lina とペア作業、週 2 時間',
      '- 毎週金曜にチェックイン、15 分',
      '',
      '# 4. 推移で判断する',
      '- 順調：計画を終了し、そう伝える',
      '- 改善なし：人事（HR）と正式な手続き',
      '結果：第 10 週に 27 件 → 計画終了'
    ].join('\n'),
    html: svg() +
      I('dpp-p-u-ch', 16, 14, '<div class="hd">Omar · 週あたりの解決チケット数</div>', { w: 480, h: 252, cls: 'card gray hidden' }) +
      I('dpp-p-u-reg', upX(UP.planFrom) - 5, 54, '<span class="dpp-p-regl">サポート計画</span>', { w: upX(11) - upX(UP.planFrom) + 32, h: UPB - 54, cls: 'dpp-p-reg green hidden' }) +
      hline('dpp-p-u-med', 32, UPB - UP_MED * UPS, 382, '中央値 ' + UP_MED, 'purple') +
      hline('dpp-p-u-tgt', 32, UPB - UP_TGT * UPS, 382, '目標 ' + UP_TGT, 'green') +
      UP.om.map(function (v, k) {
        return bar('dpp-p-u-w' + k, upX(k), UPB, 22, 'blue') + I('dpp-p-u-t' + k, upX(k) - 4, UPB + 3, String(k + 1), { w: 30, cls: 'dpp-p-tick' });
      }).join('') +
      I('dpp-p-u-facts', 510, 14, '<div class="hd">事実 · 第 1–3 週 vs 第 4–6 週</div>' +
        '<div class="field"><i>第 1–3 週</i><b>' + UP_BEF + ' 件/週</b></div>' +
        '<div class="field"><i>第 4–6 週</i><b>' + UP_AFT + ' 件/週</b></div>' +
        '<div class="field"><i>変化</i><b class="dpp-p-v red">−' + UP_DROP + '%</b></div>' +
        '<div class="pp-li red dpp-p-strike">✗ 「Omar は怠けている」</div>', { w: 274, cls: 'card purple hidden' }) +
      I('dpp-p-u-plan', 510, 14, '<div class="hd" id="dpp-p-u-ph">支援計画 · 6 週間</div>' +
        UP_PLAN.map(function (t) { return '<div class="pp-li green">' + t + '</div>'; }).join(''), { w: 274, cls: 'card blue hidden' }) +
      I('dpp-p-u-dx', 510, 194, '<div class="hd">できない、やらない、阻まれている？</div>' +
        UP_DX.map(function (d, k) {
          return '<div class="dpp-p-dxr gray" id="dpp-p-u-xr' + k + '"><b>' + d[0] + '</b><small>' + d[1] + '</small><em id="dpp-p-u-x' + k + '">?</em></div>';
        }).join(''), { w: 274, cls: 'card amber hidden' }) +
      I('dpp-p-u-res', 510, 340, '第 10 週：<b>' + UP.om[UP_HIT] + '</b> ≥ ' + UP_TGT + ' ✓ 計画終了', { w: 274, cls: 'dpp-p-pill green hidden' }) +
      fig('dpp-p-u-nad', 26, 284, 'Nadia', 'マネージャー', 'blue pp-mgr') +
      fig('dpp-p-u-om', 420, 284, 'Omar', 'サポート', 'gray') +
      bub('dpp-p-u-sn', 104, 280, 300, 'l', 'blue') +
      bub('dpp-p-u-so', 104, 334, 300, 'r', 'gray') +
      I('dpp-p-u-f0', 104, 288, '順調 → 計画を終了し、そう伝える', { w: 300, cls: 'pp-li green dpp-p-fork hidden' }) +
      I('dpp-p-u-f1', 104, 336, '改善なし → 人事（HR）と正式な手続きへ', { w: 300, cls: 'pp-li gray dpp-p-fork hidden' }) +
      moral('dpp-p-u-m', '事実、診断、公正な計画。あとは推移に判断させる'),
    steps: [
      { line: [0, 1, 2], say: 'Omar は以前、週に約 <b>' + UP_BEF + '</b> 件のチケットを解決していて、チームの中央値 ' + UP_MED + 'と同水準でした。第 4 週からは週に約 <b>' + UP_AFT + '</b>.', run: function (a) {
        upView(a, { wk: 6, dx: -1, talk: -1 });
      }, wait: 3000 },
      { line: [4, 5, 6], say: 'レッテルではなく、数週間分の事実から始めます。第 1–3 週の平均は ' + UP_BEF + '、第 4–6 週の平均は ' + UP_AFT + '：<b>' + UP_DROP + '% の減少</b>です。', run: function (a) {
        upView(a, { wk: 6, red: true, facts: true, dx: -1, talk: -1 });
        a.flash('dpp-p-u-facts', 'pulse');
      }, wait: 3200 },
      { line: [8, 9, 10, 11], say: '行動する前に<b>診断</b>します：できない（スキル）、やらない（意欲）、阻まれている（ツール、プロセス、負荷）のどれでしょう？ 事実を示して尋ねます。推測はしません。', run: function (a) {
        upView(a, { wk: 6, red: true, facts: true, dx: 0, talk: 0 });
      }, wait: 3400 },
      { line: [12], say: 'Omar は請求対応キューに移ったのに、研修を受けていませんでした。原因は努力不足ではなく、<b>会社が生んだスキルのギャップ</b>です。', run: function (a) {
        upView(a, { wk: 6, red: true, facts: true, dx: 1, talk: 1 });
        a.flash('dpp-p-u-xr0 dpp-p-u-xr2', 'pulse');
      }, wait: 3600 },
      { line: [14, 15, 16, 17], say: '<b>支援計画</b>を一緒に合意します。明確な目標（中央値の 85% = 週 <b>' + UP_TGT + '</b> 件、期限は第 ' + (UP.due + 1) + '週）、実際の支援、毎週のチェックインです。', run: function (a) {
        upView(a, { wk: 6, red: true, dx: 1, plan: true, talk: 2 });
      }, wait: 3600 },
      { line: [17], say: '金曜のチェックインで推移を追います：<b>' + UP.om.slice(UP.planFrom, UP_HIT).join(', ') + '</b>。上向きですがまだ届いていないので、支援を続けます。', run: function (a) {
        upView(a, { wk: UP_HIT, red: true, dx: 1, plan: true, talk: -1 });
      }, wait: 3200 },
      { line: [19, 20, 22], say: '第 ' + (UP_HIT + 1) + ': <b>' + UP.om[UP_HIT] + '</b> 件で、目標の ' + UP_TGT + '件を上回りました。計画を終了し、終了したことを Omar にはっきり伝えます。', run: function (a) {
        upView(a, { wk: UP_HIT + 1, red: true, dx: 1, plan: true, closed: true, talk: -1, res: true });
      }, wait: 3200 },
      { line: [21], say: '改善がなければ、次は<b>人事（HR）と進める正式な手続き</b>です。それが公正といえるのは、先に本当の支援をしたからです。', run: function (a) {
        upView(a, { wk: UP_HIT + 1, red: true, dx: 1, plan: true, closed: true, talk: -1, res: true, fork: true });
      }, wait: 3200 },
      { line: [22], say: '第 11 週と第 12 週も <b>' + UP.om.slice(10).join(' and ') + '</b> を維持。警告だけでは直せなかったことを、支援と明確な目標が直しました。', run: function (a) {
        upView(a, { wk: 12, red: true, dx: 1, plan: true, closed: true, talk: -1, res: true });
      }, wait: 3000 },
      { line: [4, 8, 14, 19], say: '事実、診断、数値のある公正な計画。そのうえで、気分ではなく<b>推移</b>が判断します。', run: function (a) {
        upView(a, { wk: 12, red: true, dx: 1, plan: true, closed: true, talk: -1, res: true, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Case: telling a team about a reorg ======================= */
  /* [name, impact h|m|l, new squad p|a] */
  var RO = [
    ['Carl', 'h', 'a'], ['Gia', 'h', 'a'], ['Hugo', 'h', 'p'], ['Bea', 'm', 'p'], ['Dara', 'm', 'p'],
    ['Eli', 'm', 'a'], ['Finn', 'm', 'p'], ['Iris', 'm', 'a'], ['Jae', 'l', 'p'], ['Kit', 'l', 'a']
  ];
  var RO_IMP = { h: ['大', 'red'], m: ['中', 'amber'], l: ['小', 'green'] };
  var RO_SQ = { p: '決済', a: 'アカウント' };
  var RO_MIN = { h: 30, huddle: 20, team: 30 };
  var roCount = function (i) { return RO.filter(function (p) { return p[1] === i; }).length; };
  var RO_N = { h: roCount('h'), m: roCount('m'), l: roCount('l') };
  var RO_H = RO.filter(function (p) { return p[1] === 'h'; });
  var RO_START = 9 * 60;
  var hm = function (t) { return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); };
  /* the day plan: [label, minutes, who hears: impact keys or squad, row tone] */
  var RO_ROWS = RO_H.map(function (p) { return ['1:1 · ' + p[0], RO_MIN.h, 'h:' + p[0], 'red']; }).concat([
    ['決済スクワッドの打ち合わせ', RO_MIN.huddle, 'm:p', 'amber'],
    ['アカウントスクワッドの打ち合わせ', RO_MIN.huddle, 'm:a', 'amber'],
    ['チームミーティング · 10 人全員', RO_MIN.team, 'all', 'blue']
  ]);
  var RO_T = [RO_START];
  RO_ROWS.forEach(function (r) { RO_T.push(RO_T[RO_T.length - 1] + r[1]); });
  var RO_TOTAL = sum(RO_ROWS.map(function (r) { return r[1]; }));
  var RO_END = hm(RO_START + RO_TOTAL);
  if (RO.length !== 10 || RO_N.h !== 3 || RO_N.m !== 5 || RO_N.l !== 2 || RO_TOTAL !== 160 || RO_END !== '11:40' ||
      RO.filter(function (p) { return p[2] === 'p'; }).length !== 5) throw new Error('pp-team-reorg: data');
  /* who has been told after the first n rows of the day plan */
  var roTold = function (n) {
    return RO.map(function (p) {
      return RO_ROWS.slice(0, n).some(function (r) {
        return r[2] === 'all' || r[2] === 'h:' + p[0] || (p[1] === 'm' && r[2] === 'm:' + p[2]);
      });
    });
  };
  var roX = function (k) { return 30 + (k % 5) * 72; };
  var roY = function (k) { return 158 + Math.floor(k / 5) * 116; };
  var RO_FAQ = [['スクワッドとリーダー', '開始日：3 月 1 日'], ['座席配置', 'オンコール当番表']];
  var RO_ALL = ['dpp-p-r-why', 'dpp-p-r-reg', 'dpp-p-r-leg', 'dpp-p-r-tl', 'dpp-p-r-tot', 'dpp-p-r-sc', 'dpp-p-r-sh', 'dpp-p-r-faq', 'dpp-p-r-fu', 'dpp-p-r-m']
    .concat(RO.map(function (p, k) { return 'dpp-p-r-p' + k; }))
    .concat(RO_ROWS.map(function (r, k) { return 'dpp-p-r-row' + k; })).concat(['dpp-p-r-row' + RO_ROWS.length]);
  var RO_FIGS = RO.map(function (p, k) { return 'dpp-p-r-p' + k; });
  /* s: { imp, rows: rows of the day shown (7 = with FAQ row), talk, faq, fu, moral, glow: list of person indexes } */
  var roView = function (a, s) {
    var on = ['dpp-p-r-why', 'dpp-p-r-reg'].concat(RO_FIGS);
    if (s.imp) on.push('dpp-p-r-leg');
    if (s.rows) on.push('dpp-p-r-tl');
    range(Math.min(s.rows, RO_ROWS.length + 1)).forEach(function (k) { on.push('dpp-p-r-row' + k); });
    if (s.rows >= RO_ROWS.length) on.push('dpp-p-r-tot');
    if (s.talk) on.push('dpp-p-r-sc', 'dpp-p-r-sh');
    if (s.faq) on.push('dpp-p-r-faq');
    if (s.fu) on.push('dpp-p-r-fu');
    if (s.moral) on.push('dpp-p-r-m');
    paint(a, RO_ALL, on);
    var told = roTold(Math.min(s.rows, RO_ROWS.length));
    RO.forEach(function (p, k) {
      var id = 'dpp-p-r-p' + k;
      tone(a, id, s.imp ? RO_IMP[p[1]][1] : 'gray');
      a.text(id + '-r', told[k] ? RO_SQ[p[2]] : '&nbsp;');
      mood(a, id, s.fu && k === RO.length - 1 ? 'sad' : null);
    });
    glowOnly(a, RO_FIGS.concat(range(RO_ROWS.length + 1).map(function (k) { return 'dpp-p-r-row' + k; })),
      (s.glow || []).map(function (k) { return 'dpp-p-r-p' + k; }).concat((s.gr || []).map(function (k) { return 'dpp-p-r-row' + k; })));
    range(RO.length).forEach(function (k) { if (s.fu) a.add('dpp-p-r-d' + k, 'dpp-p-on'); else a.rm('dpp-p-r-d' + k, 'dpp-p-on'); });
  };

  S.push({
    level: 'pro', id: 'pp-team-reorg', title: 'ケース：組織変更をチームに伝える', pillar: '変化',
    file: 'reorg-day.md',
    tag: 'Hana は 10 人のチームを 2 つのスクワッドに分けます。<b>一人ひとりへの影響</b>を洗い出し、<b>1 日のうちに順番に</b>伝え、全員にフォローアップします。',
    code: [
      '# ケース：コアチーム → 2 つのスクワッド',
      '理由：アカウントの修正が決済の後ろで 9 日待ち',
      '10 人 · 新スクワッド：決済とアカウント',
      '',
      '# 1. 一人ひとりへの影響を洗い出す',
      '大：上司や役割が変わる（3 人）',
      '中：新スクワッド、役割は同じ（5 人）',
      '小：仕事は同じ、チーム名が変わる（2 人）',
      '',
      '# 2. 順番に、1 日のうちに伝える',
      '1. 影響大から：個別の 1on1、各 30 分',
      '2. 影響中：スクワッドごとに集まる、各 20 分',
      '3. 全員：チームミーティング、30 分',
      '4. 同じ日の午後に書面の FAQ',
      '合計：160 分、11:40 までに完了',
      '',
      '# 3. どの話し合いでも',
      '- まず理由、次にあなたにとっての変化',
      '- 決定事項と未決事項',
      '- 反応させる：聴いて、反論しない',
      '',
      '# 4. フォローアップ',
      '- 1 週間以内に一人ひとりと 1on1',
      '- 大きな反発だけでなく静かな不安にも注意'
    ].join('\n'),
    html: svg() +
      I('dpp-p-r-why', 16, 14, '<div class="hd">なぜ変えるのか？</div>' +
        '<div class="field"><i>アカウント修正の待ち</i><b class="dpp-p-v red">9 日</b></div>' +
        '<div class="field"><i>目標</i><b class="dpp-p-v green">3 日未満</b></div>', { w: 380, cls: 'card purple hidden' }) +
      I('dpp-p-r-reg', 16, 124, '<span class="region-l">Core チーム · 10 人</span>', { w: 380, h: 262, cls: 'region hidden' }) +
      I('dpp-p-r-leg', 184, 130, ['h', 'm', 'l'].map(function (i) {
        return '<span class="dpp-p-key ' + RO_IMP[i][1] + '"><i></i>' + RO_IMP[i][0] + ' ' + RO_N[i] + '</span>';
      }).join(''), { w: 206, cls: 'dpp-p-leg hidden' }) +
      RO.map(function (p, k) { return fig('dpp-p-r-p' + k, roX(k), roY(k), p[0], '', 'gray'); }).join('') +
      I('dpp-p-r-tl', 410, 14, '<div class="hd">火曜日 · 誰が何を、どの順で聞くか</div>' +
        RO_ROWS.map(function (r, k) {
          return '<div class="dpp-p-tlr ' + r[3] + ' hidden" id="dpp-p-r-row' + k + '"><i>' + hm(RO_T[k]) + '</i><span>' + r[0] + '</span><b>' + r[1] + ' 分</b></div>';
        }).join('') +
        '<div class="dpp-p-tlr purple hidden" id="dpp-p-r-row' + RO_ROWS.length + '"><i>14:00</i><span>全員に書面の FAQ</span><b>メール</b></div>' +
        '<div class="dpp-p-tot hidden" id="dpp-p-r-tot">合計 <b>' + RO_TOTAL + ' 分</b> · 全員への伝達完了 <b>' + RO_END + '</b></div>',
        { w: 374, cls: 'card blue hidden' }) +
      bub('dpp-p-r-sc', 410, 278, 374, 'nt', 'red') +
      bub('dpp-p-r-sh', 410, 326, 374, 'nt', 'blue') +
      I('dpp-p-r-faq', 410, 278, '<div class="hd">FAQ · 未決事項も正直に</div><div class="dpp-p-two">' +
        '<div><small class="dpp-p-lbl green">決定</small>' + RO_FAQ[0].map(function (t) { return '<div class="pp-li green">' + t + '</div>'; }).join('') + '</div>' +
        '<div><small class="dpp-p-lbl amber">未決</small>' + RO_FAQ[1].map(function (t) { return '<div class="pp-li amber">' + t + '</div>'; }).join('') + '</div>' +
        '</div>', { w: 374, cls: 'card purple hidden' }) +
      I('dpp-p-r-fu', 410, 278, '<div class="hd">フォローアップの 1on1 · 1 週間以内</div>' +
        '<div class="dpp-p-dots">' + RO.map(function (p, k) { return '<i id="dpp-p-r-d' + k + '"></i>'; }).join('') + '</div>' +
        '<div class="pp-li amber">Kit：影響は小さいが、静かに不安を抱えている</div>', { w: 374, cls: 'card green hidden' }) +
      moral('dpp-p-r-m', '最も影響を受ける人から伝え、全員に 1 日で伝え、一人ひとりにフォローアップする'),
    steps: [
      { line: [0, 1, 2], say: 'アカウント修正は決済の作業の後回しになり、<b>9 日</b>待たされています。そこで Hana は 10 人の Core チームを 2 つのスクワッドに分けます。まずは<b>理由</b>から。', run: function (a) {
        roView(a, { rows: 0 });
      }, wait: 3000 },
      { line: [4, 5, 6, 7], say: '<b>一人ひとりへの影響</b>を洗い出します： ' + RO_N.h + ' 人は役割か上司が変わり、 ' + RO_N.m + ' 人は同じ役割のままスクワッドを移り、 ' + RO_N.l + ' 人は仕事が変わりません。', run: function (a) {
        roView(a, { imp: true, rows: 0 });
      }, wait: 3200 },
      { line: [9, 10], say: 'The ' + RO_N.h + ' 人、つまり最も影響を受ける人たちが<b>最初に個別で</b>聞きます。1 人 ' + RO_MIN.h + ' 分ずつです。自分自身の変更を集団の場で知る人がいてはいけません。', run: function (a) {
        roView(a, { imp: true, rows: RO_N.h, glow: [0, 1, 2], gr: [0, 1, 2] });
      }, wait: 3200 },
      { line: [16, 17, 19], say: 'Carl が反応します。Hana は理由と Carl にとっての意味を伝え、反論せずに<b>耳を傾けます</b>。', run: function (a) {
        roView(a, { imp: true, rows: RO_N.h, talk: true, glow: [0] });
        a.text('dpp-p-r-sc', '<i class="dpp-p-who">Carl</i>「じゃあ、もうテックリードではないんですか？」');
        a.text('dpp-p-r-sh', '<i class="dpp-p-who">Hana</i>「アカウントスクワッドを率いてもらいます。いちばん気になっていることは何ですか？」');
        mood(a, 'dpp-p-r-p0', 'sad');
      }, wait: 3600 },
      { line: [11], say: '次に、<b>スクワッドごとに短い打ち合わせ</b>を開き、移る ' + RO_N.m + ' 人に、スクワッドのメンバーと変わらないことを伝えます。', run: function (a) {
        roView(a, { imp: true, rows: RO_N.h + 2, glow: [3, 4, 5, 6, 7], gr: [3, 4] });
      }, wait: 3200 },
      { line: [12, 14], say: '続いて<b>チーム全体</b>で。合計 ' + RO_TOTAL + ' 分で、<b>' + RO_END + '</b> までに全員が知ります。噂が立つ前です。', run: function (a) {
        roView(a, { imp: true, rows: RO_ROWS.length, gr: [5] });
      }, wait: 3200 },
      { line: [13, 18], say: '同じ日の午後に書面の <b>FAQ</b>。何が決まっていて、何が<b>まだ未定</b>かをはっきり伝えます。推測されるより「まだ決まっていません」のほうがましです。', run: function (a) {
        roView(a, { imp: true, rows: RO_ROWS.length + 1, faq: true, gr: [RO_ROWS.length] });
      }, wait: 3400 },
      { line: [21, 22, 23], say: '1 週間以内に<b>一人ひとりと 1on1</b>。Kit は「影響小」でしたが、静かに不安を抱えています。声高な反発は目に見えますが、静かな不安は見えません。', run: function (a) {
        roView(a, { imp: true, rows: RO_ROWS.length + 1, fu: true, glow: [9] });
      }, wait: 3400 },
      { line: [4, 9, 16, 21], say: '影響を洗い出し、最も影響を受ける人から伝え、<b>1 日のうちに</b>全員に伝え、その後一人ひとりにフォローアップします。', run: function (a) {
        roView(a, { imp: true, rows: RO_ROWS.length + 1, fu: true, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Case: inheriting a team (a people plan) ======================= */
  /* [name, skill 0-100, will 0-100] on each person's main task */
  var FT = [['Ravi', 20, 85], ['Jonas', 40, 35], ['Mei', 70, 45], ['Theo', 85, 30], ['Lina', 90, 85], ['Ana', 75, 70]];
  var FT_REVIEW = { who: 1, sk: 62, wi: 35 };              /* Jonas at the week-13 review */
  /* approach by quadrant: [name, hint, hours a week, tone] (core lesson: Situational Leadership) */
  var FT_AP = {
    S1: ['指示型', '新人、意欲的', 2, 'blue'], S2: ['コーチ型', '学習中、意欲低め', 1.5, 'purple'],
    S3: ['援助型', '能力あり、自信なし', 1, 'green'], S4: ['委任型', '能力あり、意欲的', 0.5, 'amber']
  };
  var FT_KEYS = ['S1', 'S2', 'S3', 'S4'];
  var ftAp = function (sk, wi) { return sk < 50 ? (wi >= 50 ? 'S1' : 'S2') : (wi >= 50 ? 'S4' : 'S3'); };
  var FT_CAP = 6, FT_MENTOR = 0.5;                         /* hours available; time saved when Lina mentors Ravi */
  var ftHours = function (fix, review) {
    return FT.map(function (p, k) {
      var sk = review && k === FT_REVIEW.who ? FT_REVIEW.sk : p[1], wi = review && k === FT_REVIEW.who ? FT_REVIEW.wi : p[2];
      return FT_AP[ftAp(sk, wi)][2] - (fix && k === 0 ? FT_MENTOR : 0);
    });
  };
  var FT_TOT = [sum(ftHours(false, false)), sum(ftHours(true, false)), sum(ftHours(true, true))];
  if (FT.map(function (p) { return ftAp(p[1], p[2]); }).join() !== 'S1,S2,S3,S3,S4,S4' || FT_TOT.join() !== '6.5,6,5.5' ||
      ftAp(FT_REVIEW.sk, FT_REVIEW.wi) !== 'S3') throw new Error('pp-first-90-days: data');
  var FT_ORDER = [3, 0, 1, 2, 4, 5];                       /* week-1 1:1s: Theo first */
  /* map plot inside the card */
  var FX0 = 60, FY0 = 50, FW = 310, FH = 240;
  var ftPx = function (sk) { return FX0 + Math.round(sk / 100 * FW); };
  var ftPy = function (wi) { return FY0 + FH - Math.round(wi / 100 * FH); };
  var FT_Q = { S1: [FX0, FY0], S4: [FX0 + FW / 2, FY0], S2: [FX0, FY0 + FH / 2], S3: [FX0 + FW / 2, FY0 + FH / 2] };
  var FT_PH = ['第 1 週', '第 2–4 週', '第 5–8 週', '第 9–13 週'];
  var fh = function (h) { return h + ' h'; };
  var FT_ALL = ['dpp-p-f-meet', 'dpp-p-f-st', 'dpp-p-f-sn', 'dpp-p-f-map', 'dpp-p-f-ax', 'dpp-p-f-ay', 'dpp-p-f-ap', 'dpp-p-f-bud', 'dpp-p-f-ml', 'dpp-p-f-m']
    .concat(FT_KEYS.map(function (q) { return 'dpp-p-f-q' + q; })).concat(FT.map(function (p, k) { return 'dpp-p-f-d' + k; }));
  /* s: { ph: phase 0-3, met: 1:1s done, talk, map, ap, bud, fix, review, moral } */
  var ftView = function (a, s) {
    var on = ['dpp-p-f-map', 'dpp-p-f-ax', 'dpp-p-f-ay'];
    if (!s.ap) on.push('dpp-p-f-meet'); else on.push('dpp-p-f-ap');
    if (s.talk) on.push('dpp-p-f-st', 'dpp-p-f-sn');
    if (s.ap) FT_KEYS.forEach(function (q) { on.push('dpp-p-f-q' + q); });
    if (s.map) FT.forEach(function (p, k) { on.push('dpp-p-f-d' + k); });
    if (s.bud) on.push('dpp-p-f-bud');
    if (s.moral) on.push('dpp-p-f-m');
    paint(a, FT_ALL, on);
    range(4).forEach(function (k) { if (k === s.ph) a.add('dpp-p-f-p' + k, 'dpp-p-on'); else a.rm('dpp-p-f-p' + k, 'dpp-p-on'); });
    FT_ORDER.forEach(function (k, j) {
      var done = j < s.met;
      a.text('dpp-p-f-c' + k, (done ? '✓ ' : '') + FT[k][0]);
      tone(a, 'dpp-p-f-c' + k, done ? 'green' : 'gray');
    });
    a.rm('dpp-p-f-c3', 'glow'); if (s.talk) a.add('dpp-p-f-c3', 'glow');
    if (s.fix) a.show('dpp-p-f-ment dpp-p-f-ml'); else a.hide('dpp-p-f-ment dpp-p-f-ml');
    var hrs = ftHours(s.fix, s.review);
    FT.forEach(function (p, k) {
      var rv = s.review && k === FT_REVIEW.who, sk = rv ? FT_REVIEW.sk : p[1], wi = rv ? FT_REVIEW.wi : p[2];
      var q = ftAp(sk, wi);
      a.move('dpp-p-f-d' + k, ftPx(sk) - 30, ftPy(wi) - 11);
      tone(a, 'dpp-p-f-d' + k, s.ap ? FT_AP[q][3] : 'gray');
      setRow(a, 'dpp-p-f-h' + k, hrs[k] / 2 * 100, fh(hrs[k]));
      tone(a, 'dpp-p-f-h' + k, FT_AP[q][3]);
    });
    glowOnly(a, ['dpp-p-f-d0', 'dpp-p-f-d1', 'dpp-p-f-d4', 'dpp-p-f-h0', 'dpp-p-f-h1'],
      s.review ? ['dpp-p-f-d1', 'dpp-p-f-h1'] : s.fix ? ['dpp-p-f-d0', 'dpp-p-f-d4', 'dpp-p-f-h0'] : []);
    var tot = sum(hrs);
    a.css('dpp-p-f-tb', 'width', (tot / 8 * 100) + '%');
    a.text('dpp-p-f-tv', fh(tot) + ' / ' + fh(FT_CAP));
    tone(a, 'dpp-p-f-tot', tot > FT_CAP ? 'red' : 'green');
  };

  S.push({
    level: 'pro', id: 'pp-first-90-days', title: 'ケース：チームを引き継ぐ', pillar: 'リーダーシップ',
    file: 'people-plan.md',
    tag: 'Nadia は 6 人のチームを引き継ぎます。全員と会い、<b>スキルと意欲</b>を見極め、一人ひとりに合うアプローチを選び、週 <b>6 時間</b>の時間予算に収まるか確かめます。',
    code: [
      '# ケース：Nadia が 6 人のチームを引き継ぐ',
      '目標：一人ひとりを知り、それぞれ違うやり方で導く',
      '',
      '# 第 1 週：全員と最初の 1on1',
      '- Theo が最初：同じポジションに応募していた',
      '- 尋ねる：「何を残すべき？ 何を変えるべき？」',
      '- 尋ねる：「どのようにフィードバックを受けたい？」',
      '',
      '# 第 2–4 週：スキルと意欲を見極める（主な仕事）',
      '一人ひとりのアプローチと週の時間：',
      '- 指示型（新人、意欲的）：2 時間',
      '- コーチ型（学習中、意欲低め）：1.5 時間',
      '- 援助型（能力あり、自信なし）：1 時間',
      '- 委任型（能力あり、意欲的）：0.5 時間',
      '',
      '# 第 5–8 週：時間予算を確かめる',
      '計画：週 6.5 時間 · 使える時間：6 時間',
      '対策：Lina が Ravi のメンターに → Ravi 1.5 時間',
      '（Lina にとっても挑戦）',
      '',
      '# 第 9–13 週：マップを見直す',
      '- 人は成長する：アプローチを更新',
      'Jonas → 援助型：合計 5.5 時間',
      '- 各人の計画を本人と共有する'
    ].join('\n'),
    html: svg() +
      I('dpp-p-f-ment', ftPx(FT[0][1]) + 32, ftPy(FT[0][2]), '<i class="dpp-p-arr"></i>', { w: ftPx(FT[4][1]) - ftPx(FT[0][1]) - 64, h: 0, cls: 'dpp-p-ment hidden' }) +
      I('dpp-p-f-map', 16, 14, '<div class="hd">スキルと意欲 · 各人の主な仕事</div>', { w: 380, h: 300, cls: 'card gray hidden' }) +
      FT_KEYS.map(function (q) {
        return I('dpp-p-f-q' + q, FT_Q[q][0], FT_Q[q][1], '<span>' + FT_AP[q][0] + '</span>', { w: FW / 2, h: FH / 2, cls: 'dpp-p-quad ' + FT_AP[q][3] + ' hidden' });
      }).join('') +
      I('dpp-p-f-ax', FX0, FY0 + FH + 4, 'スキル →', { w: FW, cls: 'dpp-p-axl hidden' }) +
      I('dpp-p-f-ay', 24, FY0 + 2, '意欲 ↑', { w: 34, cls: 'dpp-p-axl dpp-p-vert hidden' }) +
      I('dpp-p-f-ml', Math.round((ftPx(FT[0][1]) + ftPx(FT[4][1])) / 2) - 40, ftPy(FT[0][2]) - 26, 'メンター', { w: 80, cls: 'dpp-p-axl dpp-p-c hidden' }) +
      FT.map(function (p, k) { return I('dpp-p-f-d' + k, ftPx(p[1]) - 30, ftPy(p[2]) - 11, p[0], { w: 60, cls: 'dpp-p-dot gray hidden' }); }).join('') +
      I('dpp-p-f-ph', 16, 326, FT_PH.map(function (t, k) { return '<span id="dpp-p-f-p' + k + '">' + t + '</span>'; }).join(''), { w: 380, cls: 'dpp-p-phase' }) +
      I('dpp-p-f-meet', 410, 14, '<div class="hd">第 1 週 · 一人ひとりと最初の 1on1</div>' +
        '<div class="dpp-p-chips">' + FT_ORDER.map(function (k) { return '<span class="chip gray" id="dpp-p-f-c' + k + '">' + FT[k][0] + '</span>'; }).join('') + '</div>' +
        '<div class="pp-li blue">「何を残すべき？ 何を変えるべき？」</div>' +
        '<div class="pp-li blue">「どのようにフィードバックを受けたいですか？」</div>', { w: 374, cls: 'card blue hidden' }) +
      I('dpp-p-f-st', 410, 208, '<i class="dpp-p-who">Theo</i>「私もこのポジションに応募していました。正直、つらいです。」', { w: 374, cls: 'pp-bub pp-nt amber hidden' }) +
      I('dpp-p-f-sn', 410, 274, '<i class="dpp-p-who">Nadia</i>「話してくれてありがとう。API の再設計をリードしてほしいと思っています。一緒に計画しませんか？」', { w: 374, cls: 'pp-bub pp-nt blue hidden' }) +
      I('dpp-p-f-ap', 410, 14, '<div class="hd">アプローチ · あなたが使う週の時間</div>' +
        FT_KEYS.map(function (q) {
          return '<div class="pp-li ' + FT_AP[q][3] + ' dpp-p-apr"><b>' + FT_AP[q][0] + '</b><span>' + FT_AP[q][1] + '</span><em>' + fh(FT_AP[q][2]) + '</em></div>';
        }).join(''), { w: 374, cls: 'card gray hidden' }) +
      I('dpp-p-f-bud', 410, 172, '<div class="hd">メンバーに使う週の時間 · 一人ずつ</div>' +
        FT.map(function (p, k) { return mrow('dpp-p-f-h' + k, p[0], 'gray'); }).join('') +
        '<div class="dpp-p-mr dpp-p-totr red" id="dpp-p-f-tot"><i>合計</i><span class="dpp-p-tr"><i id="dpp-p-f-tb"></i><em style="left:' + (FT_CAP / 8 * 100) + '%"></em></span><b id="dpp-p-f-tv">–</b></div>',
        { w: 374, cls: 'card purple hidden' }) +
      moral('dpp-p-f-m', '一人ひとりを知り、それぞれ違うやり方で導き、時間が足りるか確かめる'),
    steps: [
      { line: [0, 1], say: 'Nadia は 6 人のチームを引き継ぎます。90 日の目標は<b>一人ひとりを知る</b>こと。そのうえで、それぞれ違うやり方で導きます。', run: function (a) {
        ftView(a, { ph: 0, met: 0 });
      }, wait: 2800 },
      { line: [3, 5, 6], say: '第 1 週：<b>全員と最初の 1on1</b>。全員に同じ質問をします：何を残すか、何を変えるか、どうフィードバックを受けたいか。', run: function (a) {
        ftView(a, { ph: 0, met: FT.length });
        FT_ORDER.forEach(function (k, j) { a.later(j * 200, function () { a.flash('dpp-p-f-c' + k, 'pulse'); }); });
      }, wait: 3200 },
      { line: [4], say: 'Theo が<b>最初</b>です。Theo はこのポジションに応募していました。そのことに触れ、正直に話してくれたことに感謝し、本当の裁量を渡します。', run: function (a) {
        ftView(a, { ph: 0, met: FT.length, talk: true });
      }, wait: 3600 },
      { line: [8], say: '第 2–4 週：実際の仕事ぶりを見て、主な仕事についての<b>スキル</b>と<b>意欲</b>で各人を位置づけます。', run: function (a) {
        ftView(a, { ph: 1, met: FT.length, map: true });
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 13], say: 'マップの 4 つの区画には、それぞれ違うアプローチが必要で、毎週<b>あなたが使う時間</b>も違います。', run: function (a) {
        ftView(a, { ph: 1, met: FT.length, map: true, ap: true });
      }, wait: 3400 },
      { line: [15, 16], say: '合計すると週 <b>' + fh(FT_TOT[0]) + '</b>。しかし Nadia がメンバーに使える時間は ' + fh(FT_CAP) + ' しかありません。計画が収まりません。', run: function (a) {
        ftView(a, { ph: 2, met: FT.length, map: true, ap: true, bud: true });
        a.flash('dpp-p-f-tot', 'shake');
      }, wait: 3400 },
      { line: [17, 18], say: '対策：エキスパートの Lina が <b>Ravi のメンターになります</b>。Ravi は ' + fh(FT_AP.S1[2] - FT_MENTOR) + 'に減り、合計は <b>' + fh(FT_TOT[1]) + '</b>。Lina にとっても挑戦になります。', run: function (a) {
        ftView(a, { ph: 2, met: FT.length, map: true, ap: true, bud: true, fix: true });
      }, wait: 3400 },
      { line: [20, 21, 22], say: '第 9–13 週：マップを見直します。Jonas は成長して<b>援助型</b>に移るので、合計は減って ' + fh(FT_TOT[2]) + '.', run: function (a) {
        ftView(a, { ph: 3, met: FT.length, map: true, ap: true, bud: true, fix: true, review: true });
      }, wait: 3400 },
      { line: [23], say: '各人の計画を<b>本人と</b>共有します。一人ひとりを違うやり方で導き、時間が足りるか確かめましょう。', run: function (a) {
        ftView(a, { ph: 3, met: FT.length, map: true, ap: true, bud: true, fix: true, review: true, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Case: conflict between two teams ======================= */
  var CT = {
    before: [3, 14, 9, 21, 6, 12, 18, 5],                  /* days Mobile waited for each API change, last quarter */
    after: [4, 6, 3, 7, 5, 4],                             /* the quarter after the change */
    asks: [['モバイル', 8], ['Web', 11], ['データ', 7], ['課金', 5]],
    room: 20, loan: 5, dropped: 6, hireMonths: 6
  };
  var CT_ASK = sum(CT.asks.map(function (t) { return t[1]; }));
  var CT_LOAD = Math.round(100 * CT_ASK / CT.room);
  var CT_ASK2 = CT_ASK - CT.dropped, CT_ROOM2 = CT.room + CT.loan;
  var CT_LOAD2 = Math.round(100 * CT_ASK2 / CT_ROOM2);
  var CT_MED = [median(CT.before), median(CT.after)];
  if (CT_ASK !== 31 || CT_LOAD !== 155 || CT_ASK2 !== 25 || CT_ROOM2 !== 25 || CT_LOAD2 !== 100 ||
      CT_MED.join() !== '10.5,4.5' || CT.asks[0][1] !== CT.before.length) throw new Error('pp-cross-team-conflict: data');
  var CTB = 292, CTS = 4;
  var ctX = function (k) { return 36 + k * 32; };
  var CT_OPT = [
    ['A · 新規採用を待つ', '約 ' + CT.hireMonths + ' か月先'],
    ['B · モバイルのエンジニアを半分の時間で貸し出す', '処理枠 ' + CT.room + ' → ' + CT_ROOM2 + ' / 四半期'],
    ['C · 毎週の受付ミーティング', '除外 ' + CT.dropped + ' 件の低価値な依頼： ' + CT_ASK + ' → ' + CT_ASK2]
  ];
  var CT_SAY = {
    chat: ['<i class="dpp-p-who">モバイルチームのチャット</i>「またプラットフォームに止められた。」', '<i class="dpp-p-who">プラットフォームチームのチャット</i>「モバイルは何でも緊急だと言う。」'],
    talk: ['「私たちは同じ問題を抱えています。一緒に事実を見てみませんか？」', '「ええ。うちのチームも同じように感じています。」'],
    tell: ['「目標は同じです：モバイルは予定どおりリリースし、プラットフォームは火消しが減る。」', '「そして小さな依頼には 5 日以内に回答します。」']
  };
  var CT_ALL = ['dpp-p-c-nad', 'dpp-p-c-kof', 'dpp-p-c-bl', 'dpp-p-c-br', 'dpp-p-c-iw', 'dpp-p-c-ik', 'dpp-p-c-wt', 'dpp-p-c-med', 'dpp-p-c-dm', 'dpp-p-c-m']
    .concat(CT_OPT.map(function (o, k) { return 'dpp-p-c-o' + k; }));
  /* s: { bub: 'chat' | 'talk' | 'tell' | '', dm: demand card, after: decision applied, int, opt: options shown, pick, res, moral } */
  var ctView = function (a, s) {
    var on = ['dpp-p-c-nad', 'dpp-p-c-kof', 'dpp-p-c-wt', 'dpp-p-c-med'];
    if (s.bub) on.push('dpp-p-c-bl', 'dpp-p-c-br');
    if (s.int) on.push('dpp-p-c-iw', 'dpp-p-c-ik');
    if (s.dm) on.push('dpp-p-c-dm');
    range(s.opt || 0).forEach(function (k) { on.push('dpp-p-c-o' + k); });
    if (s.moral) on.push('dpp-p-c-m');
    paint(a, CT_ALL, on);
    if (s.bub) {
      var t = CT_SAY[s.bub], chat = s.bub === 'chat';
      a.text('dpp-p-c-bl', chat ? t[0] : '<i class="dpp-p-who">Nadia</i>' + t[0]);
      a.text('dpp-p-c-br', chat ? t[1] : '<i class="dpp-p-who">Kofi</i>' + t[1]);
      tone(a, 'dpp-p-c-bl dpp-p-c-br', chat ? 'red' : s.bub === 'tell' ? 'green' : 'blue');
    }
    mood(a, 'dpp-p-c-nad', s.bub === 'chat' ? 'sad' : s.res || s.bub === 'tell' ? 'hap' : null);
    mood(a, 'dpp-p-c-kof', s.bub === 'chat' ? 'sad' : s.res || s.bub === 'tell' ? 'hap' : null);
    var w = s.res ? CT.after : CT.before;
    range(CT.before.length).forEach(function (k) {
      var v = w[k];
      setBar(a, 'dpp-p-c-w' + k, ctX(k), CTB, v === undefined ? 0 : v * CTS, String(v), s.res ? 'green' : v > 10 ? 'red' : 'amber');
    });
    var med = CT_MED[s.res ? 1 : 0];
    a.move('dpp-p-c-med', 30, CTB - Math.round(med * CTS));
    a.text('dpp-p-c-medl', '中央値 ' + med);
    tone(a, 'dpp-p-c-med', s.res ? 'green' : 'red');
    a.text('dpp-p-c-wh', s.res ? 'モバイルの依頼 · 待ち日数 · 翌四半期' : 'モバイルの依頼 · 待ち日数 · 前四半期');
    var ask = s.after ? CT_ASK2 : CT_ASK, room = s.after ? CT_ROOM2 : CT.room, load = s.after ? CT_LOAD2 : CT_LOAD;
    setRow(a, 'dpp-p-c-ra', ask / 35 * 100, String(ask));
    setRow(a, 'dpp-p-c-rr', room / 35 * 100, String(room));
    a.text('dpp-p-c-ld', load + '%');
    tone(a, 'dpp-p-c-ldr', load > 100 ? 'red' : 'green');
    CT_OPT.forEach(function (o, k) {
      var id = 'dpp-p-c-o' + k;
      a.rm(id, 'glow dim');
      tone(a, id, s.pick ? (k ? 'green' : 'gray') : ['gray', 'blue', 'purple'][k]);
      if (s.pick && !k) a.add(id, 'dim');
      if (s.pick && k && !s.res) a.add(id, 'glow');
    });
  };

  S.push({
    level: 'pro', id: 'pp-cross-team-conflict', title: 'ケース：2 つのチーム間の対立', pillar: '対立',
    file: 'mobile-vs-platform.md',
    tag: 'モバイルはプラットフォームを 10.5 日待ち、チャットは責め合いに。2 人のマネージャーが事実をすり合わせ、<b>利害</b>を見つけ、<b>数字で</b>選択肢を選びます。',
    code: [
      '# ケース：モバイルがプラットフォームを待つ',
      '前四半期の API 依頼 8 件',
      '待ち時間の中央値：10.5 日 · スプリント目標未達 2 回',
      'チャット：「またプラットフォームに止められた」',
      '',
      '# 1. マネージャー同士で、個別に',
      '- 誰かがエスカレーションする前に Nadia が Kofi と話す',
      '- 「同じ問題を抱えています。一緒に見ませんか？」',
      '',
      '# 2. 事実を一緒にすり合わせる',
      'プラットフォーム：四半期に依頼 31 件、処理枠 20（155%）',
      '',
      '# 3. 立場ではなく利害',
      'モバイル：予測できる日程',
      'プラットフォーム：急な割り込みを減らす',
      '',
      '# 4. 数字付きの選択肢',
      'A. 新規採用を待つ：約 6 か月',
      'B. モバイルのエンジニアを半分貸し出す：処理枠 20 → 25',
      'C. 毎週の受付、低価値な依頼 6 件をやめる：31 → 25',
      '決定：1 四半期は B + C（負荷 100%）',
      '',
      '# 5. プロセスだけでなくチームも修復する',
      '- 両チームに一緒に発表する',
      '翌四半期：待ち時間の中央値 4.5 日'
    ].join('\n'),
    html: svg() +
      fig('dpp-p-c-nad', 30, 16, 'Nadia', 'モバイルのリード', 'blue pp-mgr') +
      fig('dpp-p-c-kof', 706, 16, 'Kofi', 'プラットフォームのリード', 'purple pp-mgr') +
      bub('dpp-p-c-bl', 112, 16, 300, 'l', 'red') +
      bub('dpp-p-c-br', 388, 72, 300, 'r', 'red') +
      I('dpp-p-c-iw', 16, 126, '望み：予測できる日程', { w: 230, cls: 'chip blue dpp-p-int hidden' }) +
      I('dpp-p-c-ik', 514, 126, '望み：急な割り込みを減らす', { w: 270, cls: 'chip purple dpp-p-int hidden' }) +
      I('dpp-p-c-wt', 16, 162, '<div class="hd" id="dpp-p-c-wh">モバイルの依頼 · 待ち日数</div>', { w: 370, h: 146, cls: 'card gray hidden' }) +
      CT.before.map(function (v, k) { return bar('dpp-p-c-w' + k, ctX(k), CTB, 22, 'amber'); }).join('') +
      I('dpp-p-c-med', 30, CTB - Math.round(CT_MED[0] * CTS), '<span class="dpp-p-hll" id="dpp-p-c-medl">中央値</span>', { w: 262, h: 0, cls: 'dpp-p-hl red hidden' }) +
      I('dpp-p-c-dm', 404, 162, '<div class="hd">プラットフォーム · 四半期あたりの依頼数</div>' +
        '<div class="dpp-p-chips">' + CT.asks.map(function (t) { return '<span class="dpp-p-key gray"><i></i>' + t[0] + ' ' + t[1] + '</span>'; }).join('') + '</div>' +
        mrow('dpp-p-c-ra', '依頼', 'amber') + mrow('dpp-p-c-rr', '処理枠', 'blue') +
        '<div class="field dpp-p-ldr red" id="dpp-p-c-ldr"><i>負荷</i><b id="dpp-p-c-ld">–</b></div>', { w: 380, cls: 'card purple hidden' }) +
      CT_OPT.map(function (o, k) {
        return I('dpp-p-c-o' + k, 16 + k * 260, 320, '<b>' + o[0] + '</b><small>' + o[1] + '</small>', { w: 248, h: 66, cls: 'dpp-p-opt gray hidden' });
      }).join('') +
      moral('dpp-p-c-m', '事実をすり合わせ、利害を見つけ、数字で選ぶ。一緒に'),
    steps: [
      { line: [0, 1, 2, 3], say: 'モバイルはプラットフォームに API の変更を頼む必要があります。前四半期の<b>待ち時間の中央値は ' + CT_MED[0] + ' 日</b>で、チームのチャットは責め合いになりました。', run: function (a) {
        ctView(a, { bub: 'chat' });
      }, wait: 3200 },
      { line: [5, 6, 7], say: 'Nadia は誰かがエスカレーションする前に、<b>マネージャー同士で個別に</b> Kofi と話します。勝ち負けを争うのではなく、共通の問題です。', run: function (a) {
        ctView(a, { bub: 'talk' });
      }, wait: 3200 },
      { line: [9, 10], say: '2 人は一緒に事実をすり合わせます：プラットフォームは 4 チームから四半期に <b>' + CT_ASK + ' 件の依頼</b>を受けますが、処理できるのは ' + CT.room + '件です。負荷は <b>' + CT_LOAD + '%</b>。怠けている人はいません。仕組みが過負荷なのです。', run: function (a) {
        ctView(a, { bub: 'talk', dm: true });
        a.flash('dpp-p-c-ldr', 'shake');
      }, wait: 3600 },
      { line: [12, 13, 14], say: '立場の背後には<b>利害</b>があります：モバイルは予測できる日程を、プラットフォームは急な割り込みの削減を望んでいます。どちらも両立しえます。', run: function (a) {
        ctView(a, { dm: true, int: true });
      }, wait: 3200 },
      { line: [16, 17, 18], say: '数字付きの選択肢。<b>A</b>：新規採用は約 ' + CT.hireMonths + ' か月先。<b>B</b>：モバイルがエンジニアを半分の時間で貸し出すので、処理枠は ' + CT.room + ' → ' + CT_ROOM2 + '.', run: function (a) {
        ctView(a, { dm: true, int: true, opt: 2 });
      }, wait: 3400 },
      { line: [19], say: '<b>C</b>：4 チームすべてが依頼に優先順位をつける毎週の受付ミーティング。 ' + CT.dropped + ' 件の低価値な依頼をやめるので、需要は ' + CT_ASK + ' → ' + CT_ASK2 + '.', run: function (a) {
        ctView(a, { dm: true, int: true, opt: 3 });
      }, wait: 3400 },
      { line: [20], say: '決定：1 四半期は <b>B + C</b>。依頼 ' + CT_ASK2 + ' 件に対して処理枠 ' + CT_ROOM2 + ' 件で、負荷は <b>' + CT_LOAD2 + '%</b>。A は後のためにリストに残します。', run: function (a) {
        ctView(a, { dm: true, int: true, opt: 3, pick: true, after: true });
      }, wait: 3400 },
      { line: [22, 23], say: 'プロセスだけでなく、チームの関係も修復します。2 人のマネージャーが<b>一緒に発表する</b>ので、チャットでの責め合いが止まります。', run: function (a) {
        ctView(a, { bub: 'tell', dm: true, opt: 3, pick: true, after: true });
      }, wait: 3400 },
      { line: [24], say: '翌四半期、待ち時間の中央値は <b>' + CT_MED[1] + ' 日</b>になりました。改善前は ' + CT_MED[0] + '.', run: function (a) {
        ctView(a, { dm: true, opt: 3, pick: true, after: true, res: true });
      }, wait: 3200 },
      { line: [9, 12, 16, 22], say: '事実をすり合わせ、利害を見つけ、数字で選ぶ。それを<b>一緒に</b>行い、両チームにも一緒に伝えます。', run: function (a) {
        ctView(a, { dm: true, opt: 3, pick: true, after: true, res: true, moral: true });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pp-underperformer': {
      facts: [
        ['できない / やらない / 阻まれている', '3 つの異なる原因には 3 つの異なる対策が必要：研修、動機についての話し合い、障害の除去'],
        ['推移を見る', '1 日の不調ではなく、数週間分を本人の過去とチームの中央値と比べる'],
        ['支援計画', '明確な目標 1 つ、提供する支援、チェックインの日程、終了日を書いた計画'],
        ['正式な手続き', '本当の支援がうまくいかなかった後に限り、人事（HR）と一緒に。公正で明確にするため、最初から記録を残す']
      ],
      pitfalls: [
        'レッテルから始める（「怠けている」「やる気がない」）。相手は身構え、本当の原因は聞けません。',
        '何か月も待って、自然に直るのを期待する。本人もチームも苦しみ、差は広がります。',
        '数値も期限もない計画。うまくいったかどうか、誰にも判断できません。',
        '計画の終了を伝え忘れる。終わったことをはっきり伝えないと、不安が残ります。'
      ],
      uses: [
        '新しい仕事、新しいツール、新しい上司に変わった後の落ち込み。',
        '個人的な問題が仕事に表れている場合：支援と柔軟な働き方を提示し、目標は現実的に保つ。',
        '役割と強みのミスマッチ：別の役割が最善の計画であることもある。'
      ],
      interview: [
        { q: '成果を出していたメンバーのアウトプットが 6 週間落ちています。まず何をしますか？', a: '数週間分の事実を集め、個別の 1on1 でその事実を示しながら、何が変わったかを尋ねます。対策を選ぶ前に、スキル、動機、障害のどれなのかを診断します。' },
        { q: '業績改善計画を公正なものにするのは何ですか？', a: '明確で測定できる目標 1 つ、現実的な期間、本当の支援（研修、ペア作業、時間）、記録を伴う定期的なチェックイン、そして計画を終了するにせよエスカレーションするにせよ、明確な終わりです。' },
        { q: '人事（HR）はいつ関与すべきですか？', a: '早い段階から、助言役として関与してもらいます。そうすればプロセスが公正で適法になります。正式な手続きは、支援をしても推移が改善しないときにだけ始めます。' }
      ]
    },
    'pp-team-reorg': {
      facts: [
        ['影響マップ', '一人ひとりについて：何が変わるか（上司、役割、スクワッド、変化なし）と、その人にとってどれほど重要か'],
        ['伝える順番', '最も影響を受ける人から個別に。次に小グループ、次に全員、最後に書面で'],
        ['1 日で', '数時間のうちに全員に伝え、自分の変更を噂で聞く人がいないようにする'],
        ['決定事項と未決事項', '未決のことも伝える。「まだ決まっていません。金曜までにお伝えします」は推測に勝る']
      ],
      pitfalls: [
        '全員に一度に発表し、同僚の前で自分の役割変更を知らされる人が出る。',
        '話し合いを数日に分ける。最初に聞いた人が話し、残りの人は噂で聞くことになります。',
        '最初の反応に反論する。反応させて耳を傾け、フォローアップで改めて話しましょう。',
        '声高に反発する人にだけフォローアップし、静かな人を見落とす。'
      ],
      uses: [
        'チームの分割や統合、誰が誰に報告するかの変更。',
        '新しいプロジェクトや拠点への異動。',
        '役割、上司、日々の仕事に関わるあらゆる変更。'
      ],
      interview: [
        { q: '組織変更をチームにどう伝えますか？', a: '一人ひとりへの影響を洗い出し、最も影響を受ける人に個別の 1on1 で最初に伝え、次に小グループ、次にチーム全体へ。すべて 1 日のうちに行い、書面の FAQ と、一人ひとりとのフォローアップの 1on1 を添えます。' },
        { q: '新しい役割の知らせに、怒って反応した人がいます。どうしますか？', a: '反論せずに耳を傾けて受け止め、理由とその人にとっての意味を説明し、未決事項を伝え、考える時間をとった後にフォローアップの場を設けます。' },
        { q: 'なぜ、まだ決まっていないことまで伝えるのですか？', a: '人は空白を推測で埋め、その推測はたいてい現実より悪いものです。何が未決で、いつ決まるかを正直に伝えると信頼が築かれます。' }
      ]
    },
    'pp-first-90-days': {
      facts: [
        ['最初の 1on1', '第 1 週に全員と同じオープンな質問で会い、同じ条件で比べられるようにする'],
        ['スキルと意欲', '仕事ごとに：その人はどれだけできるか、どれだけ意欲があるか？ それが指示型、コーチ型、援助型、委任型のどれかを示す'],
        ['時間予算', 'アプローチによって必要な時間は違う。合計して、本当に使える時間に収まるか確かめる'],
        ['社内の候補者', 'あなたのポジションを望んでいた人：早めに話し、そのことを認め、本当の裁量を渡す']
      ],
      pitfalls: [
        '今のやり方の理由を理解する前に、第 1 週から物事を変える。',
        '全員に同じスタイル：エキスパートをマイクロマネジメントし、新人を放っておく。',
        '実際より多くのメンバー時間を計画し、真っ先に 1on1 を取りやめる。',
        'ポジションを望んでいた人を避ける。避けることで、失望が距離に変わります。'
      ],
      uses: [
        '新任または昇進したマネージャーとして、既存のチームを引き継ぐ。',
        '成長して、誰に何が必要かを見直すべきチーム。',
        'マネージャーとしての時間の使い方を年に一度見直す。'
      ],
      interview: [
        { q: '6 人のチームを引き継ぎました。最初の数週間で何をしますか？', a: '全員と最初の 1on1 を行い、何を残し何を変えるかを尋ね、実際の仕事を見て、主な仕事について各人のスキルと意欲をマッピングし、一人ひとりに合うアプローチを選びます。' },
        { q: 'あなたのポジションに応募していたメンバーに、どう対応しますか？', a: '最初に、早めに話し、失望を正直に受け止め、その人の強みを生かせる本当の裁量や挑戦を見つけます。そして約束を最後まで守ります。' },
        { q: '計画に必要な時間が、手持ちの時間より多い。何を変えられますか？', a: 'チームを活用します：エキスパートを新人のメンターにする、能力も意欲もある人にもっと任せる、人の成長に合わせてマップをこまめに見直す。' }
      ]
    },
    'pp-cross-team-conflict': {
      facts: [
        ['マネージャー同士', 'エスカレーションの前に、相手チームのマネージャーと個別に話す。必要なら一緒にエスカレーションする'],
        ['共通の事実', '解決策を話す前に、数字（依頼数、処理能力、待ち時間）で合意する'],
        ['利害', '各チームが立場の背後で本当に必要としているもの。例：予測できる日程 vs 割り込みの削減'],
        ['負荷', '需要 ÷ 処理能力。100% を超えると、誰が何をしても待ち行列は伸びる']
      ],
      pitfalls: [
        'まず自分の上司にエスカレーションし、相手のマネージャーに不意打ちだと感じさせる。',
        '仕組みの問題で人を責める：過負荷は、外からは怠けているように見えます。',
        'プロセスは直したが、チーム間の関係は傷ついたまま。変更は一緒に発表しましょう。',
        '数字のない選択肢を選び、うまくいったかどうか誰にもわからない。'
      ],
      uses: [
        'あるチームが別のチームの仕事（プラットフォーム、データ、デザイン、法務）に依存している。',
        '2 つのチームが同じ人、予算、優先順位を取り合っている。',
        'チャットや会議での、チーム間の責め合いや皮肉。'
      ],
      interview: [
        { q: 'あなたのチームが、別のチームを待たされ続けています。どうしますか？', a: '相手のマネージャーと個別に話し、データで事実をすり合わせ、双方の利害を見つけ、数字で選択肢を比べ、一緒に決め、両チームに一緒に伝えます。' },
        { q: 'チーム間の対立は、いつエスカレーションすべきですか？', a: '2 人のマネージャーだけでは解決できないとき、たとえば人員や優先順位の変更が必要なときです。苦情としてではなく、共通の事実と選択肢を持って一緒にエスカレーションします。' },
        { q: '対策がうまくいったと、どうやってわかりますか？', a: '始める前に待ち時間の中央値などの指標を決め、一定期間の後に比べます。チーム間の責め合いが止んだかも確かめます。' }
      ]
    }
  });
})();
