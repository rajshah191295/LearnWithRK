/* Time & Energy Management track: Foundations lessons (level 'core').
 * Lessons: a one-week time audit, the daily energy curve, and the urgent/important matrix.
 * Stage is 800 x 450 px; the right panel is a NOTES panel. Each note line has a fixed key, and steps point
 * at lines by key (N.at throws if a key is missing), so translations never break the links.
 * Every step calls R(a, k): it paints the whole picture for step k, so a deep link or a jump lands on
 * the same picture as playback. Every class and id starts with tem1- (CSS: core.css).
 * All numbers come from the fixed data at the top of each lesson and are checked (throw on drift).
 * People, companies and figures are fictional examples. */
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

  /* ======================= 1. Where the Week Really Goes (time audit) ======================= */
  (function () {
    var CATS = ['D', 'M', 'E', 'A', 'L'];
    var NAMES = ['ディープワーク', '会議', 'メール・チャット', '事務作業', '学習'];
    var PLAN = [20, 8, 5, 4, 3];
    /* Mei's logged week: one letter per hour, 9:00 to 17:00, Monday to Friday */
    var WEEK = ['MEDEMADE', 'EMMDEAMA', 'DDEMMEAL', 'MEDMEDAM', 'EMDMEADM'];
    var DAYS = ['月', '火', '水', '木', '金'];
    var ACT = CATS.map(function (c) { return WEEK.join('').split(c).length - 1; });
    var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
    /* longest focus: count deep-work runs of 2 h or more */
    var RUNS = WEEK.reduce(function (n, d) { return n + (d.match(/D{2,}/g) || []).length; }, 0);
    var MOVE = 5; /* batching email moves 5 h back to deep work */
    var AFTER = ACT.slice(); AFTER[0] += MOVE; AFTER[2] -= MOVE;
    if (sum(PLAN) !== 40 || sum(ACT) !== 40 || ACT.join() !== '9,13,11,6,1' || RUNS !== 1 || sum(AFTER) !== 40 || AFTER[0] !== 14 || AFTER[2] !== 6)
      throw new Error('te-time-audit: data drifted');
    var GAP = PLAN[0] - ACT[0];
    var MAXH = 20;
    var pct = function (h) { return Math.round(h / MAXH * 100) + '%'; };

    var N = notes('te-time-audit', [
      ['h', '# 1週間は本当はどこへ消えたか'],
      ['h2', '忙しいと感じることと、知っていることは違う'],
      ['', ''],
      ['a', '# 1週間のタイムオーディットをする'],
      ['a1', '- 30分か60分単位で、やったことを記録する'],
      ['a2', '- 金曜に思い出して書くのではなく、その場で記録する'],
      ['a3', '- シンプルなカテゴリーを4〜6個使う'],
      ['', ''],
      ['c', '# 計画と比べる'],
      ['c1', '- カテゴリーごとに計画と実績の時間を比べる'],
      ['c2', '- いちばん大きな差が最初の改善対象'],
      ['c3', '- 漏れを探す：誰も決めていないのに増えたものは？'],
      ['', ''],
      ['p', '# 合計だけでなく形を見る'],
      ['p1', '- 2時間の集中ブロックはいくつあったか？'],
      ['p2', '- ばらばらの1時間では、ディープワークはまず進まない'],
      ['', ''],
      ['f', '# 1つだけ直し、もう一度測る'],
      ['f1', '- 1週間に1つの変更（例：メールは1日3回にまとめる）'],
      ['f2', '- もう一度記録して、効いたかを確かめる']
    ]);

    var grid = '<div class="tem1-gh"><span></span>' + DAYS.map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div>';
    for (var h = 0; h < 8; h++) {
      grid += '<div class="tem1-gr"><span>' + (9 + h) + ':00</span>';
      for (var d = 0; d < 5; d++) grid += '<i class="tem1-c tem1-k' + WEEK[d][h] + '" style="--i:' + (d * 8 + h) + '"></i>';
      grid += '</div>';
    }
    var bars = NAMES.map(function (n, i) {
      return '<div class="tem1-br" id="tem1-a-r' + i + '"><span>' + n + '</span><div class="tem1-tr"><i class="tem1-pl" id="tem1-a-p' + i + '"></i>' +
        '<i class="tem1-ac tem1-k' + CATS[i] + '" id="tem1-a-f' + i + '"></i></div><b id="tem1-a-v' + i + '"></b></div>';
    }).join('');
    var legend = NAMES.map(function (n, i) { return '<span class="tem1-lg"><i class="tem1-k' + CATS[i] + '"></i>' + n + '</span>'; }).join('');
    var ids = 'tem1-a-week tem1-a-q tem1-a-leg tem1-a-bars tem1-a-gap tem1-a-run tem1-a-fix tem1-a-next tem1-a-moral';

    S.push(build({
      level: 'core', id: 'te-time-audit', title: '1週間は本当はどこへ消えたか', pillar: '気づき', file: 'time-audit.md',
      tag: '1週間の<b>タイムオーディット</b>で時間の本当の行き先がわかり、いちばん大きな差から直せます。',
      N: N, ids: ids,
      html:
        I('tem1-a-week', 20, 16, '<div class="hd">メイの1週間（1時間ごと）</div><div class="tem1-grid" id="tem1-a-grid">' + grid + '</div>', { w: 360, cls: 'card gray hidden' }) +
        I('tem1-a-q', 70, 150, '一週間ずっと忙しかった…でも<b>40時間</b>はどこへ？', { w: 260, cls: 'tem1-bub amber hidden' }) +
        I('tem1-a-leg', 20, 346, legend, { w: 370, cls: 'tem1-legend hidden' }) +
        I('tem1-a-bars', 400, 16, '<div class="hd">時間：実績と計画 <small class="tem1-key">▯ 計画</small></div>' + bars, { w: 380, cls: 'card blue hidden' }) +
        I('tem1-a-gap', 400, 232, F('ディープワーク：計画{1} hのうち<b>{0} h</b>（<b>−{2} h</b>）', ACT[0], PLAN[0], GAP), { w: 380, cls: 'card red tem1-note hidden' }) +
        I('tem1-a-run', 400, 290, F('2 h以上の集中ブロック：1週間で<b>{0}</b>回', RUNS), { w: 380, cls: 'card purple tem1-note hidden' }) +
        I('tem1-a-fix', 400, 232, F('1つの改善：メールは1日3回の決まった時間に → ディープワークに<b>{0} h</b>戻る', MOVE), { w: 380, cls: 'card green tem1-note hidden' }) +
        I('tem1-a-next', 400, 310, F('翌週のオーディット：ディープワーク<b>{0} h → {1} h</b>', ACT[0], AFTER[0]), { w: 380, cls: 'card green tem1-note hidden' }) +
        moral('tem1-a-moral', 'まず測り、いちばん大きな差を直そう'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, 'tem1-a-week'], [0, 'tem1-a-q', 0], [1, 'tem1-a-leg'], [2, 'tem1-a-bars'], [3, 'tem1-a-gap', 4],
          [5, 'tem1-a-run', 5], [6, 'tem1-a-fix'], [7, 'tem1-a-next'], [8, 'tem1-a-moral']]));
        a.rm('tem1-a-grid', 'tem1-on tem1-fme tem1-fd');
        if (k >= 1) a.add('tem1-a-grid', 'tem1-on');
        if (k === 4) a.add('tem1-a-grid', 'tem1-fme');
        if (k === 5) a.add('tem1-a-grid', 'tem1-fd');
        var vals = k >= 7 ? AFTER : ACT;
        NAMES.forEach(function (n, i) {
          a.css('tem1-a-f' + i, 'width', k >= 2 ? pct(vals[i]) : '0%');
          a.css('tem1-a-p' + i, 'width', k >= 3 ? pct(PLAN[i]) : '0%');
          a.text('tem1-a-v' + i, k >= 3 ? vals[i] + '/' + PLAN[i] : String(vals[i]));
          tone(a, 'tem1-a-r' + i, null);
        });
        if (k === 3) tone(a, 'tem1-a-r0', 'red');
        if (k === 4) tone(a, 'tem1-a-r1 tem1-a-r2', 'red');
        if (k >= 6) tone(a, 'tem1-a-r0 tem1-a-r2', 'green');
      },
      steps: [
        { l: ['h', 'h2'], say: 'プロダクトデザイナーのメイは一週間ずっと忙しいのに、成果はわずかです。<b>忙しい感覚</b>だけでは、時間の行き先はわかりません。' },
        { l: ['a', 'a1', 'a2', 'a3'], say: 'そこで<b>タイムオーディット</b>をします。1週間、5つのシンプルなカテゴリーで、1時間ごとにその場で記録します。', w: 3800 },
        { l: ['c1'], say: '時間を合計すると<b>実際の</b>内訳が出ます。会議とメールで週の半分以上を使っています。' },
        { l: ['c', 'c2'], say: F('計画と並べると、いちばん大きな差が目に飛び込みます。ディープワークは{1} hのはずが<b>{0} h</b>でした。', ACT[0], PLAN[0]), w: 3600 },
        { l: ['c3'], say: F('<b>漏れ</b>：会議は{0} h、メールは{1} h増えています。誰かが決めたわけではなく、自然にそうなりました。', ACT[1] - PLAN[1], ACT[2] - PLAN[2]), w: 3800 },
        { l: ['p', 'p1', 'p2'], say: F('形も大事です。ディープワークはばらばらの1時間ずつ。2 h以上のブロックは<b>{0}</b>回だけでした。', RUNS), w: 3800 },
        { l: ['f', 'f1'], say: 'メイは<b>1つだけ改善</b>を選びます。メールは一日中ではなく、1日3回の決まった時間に。' },
        { l: ['f2'], say: F('翌週にもう一度記録します。ディープワークは{0} hから<b>{1} h</b>に増え、メールは{2} hに減りました。', ACT[0], AFTER[0], AFTER[2]) },
        { l: [], say: '<b>まず測り</b>、いちばん大きな差を1つずつ直しましょう。' }
      ]
    }));
  })();

  /* ======================= 2. Energy, Not Just Hours (energy curve) ======================= */
  (function () {
    var HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
    var E = [4, 6, 8, 9, 7, 5, 4, 5, 7, 6, 5, 3]; /* Ken's self-rated energy, average of one week (1-10) */
    var PEAK = Math.max.apply(null, E), DIP = Math.min.apply(null, E.slice(3, 8));
    var at = function (hr) { return E[HOURS.indexOf(hr)]; };
    var HARD_OLD = at(14), HARD_NEW = (at(10) + at(11)) / 2;
    if (PEAK !== 9 || HOURS[E.indexOf(PEAK)] !== 11 || DIP !== 4 || HARD_OLD !== 4 || HARD_NEW !== 8.5 || at(16) !== 7)
      throw new Error('te-energy-curve: data drifted');
    /* chart geometry inside the card's svg (440 x 270) */
    var X0 = 40, DX = 34, Y0 = 240, DY = 20;
    var px = function (hr) { return X0 + (hr - 8) * DX; };
    var py = function (e) { return Y0 - e * DY; };
    var path = E.map(function (e, i) { return (i ? 'L' : 'M') + px(HOURS[i]) + ' ' + py(e); }).join(' ');
    var OWL = 3; /* a later chronotype: same shape, three hours later */
    var owl = E.map(function (e, i) { return (i ? 'L' : 'M') + px(HOURS[i] + OWL) + ' ' + py(e); })
      .filter(function (s, i) { return HOURS[i] + OWL <= 19; }).join(' ').replace(/^L/, 'M');
    var CX = 20, CY = 16; /* card position: chips are placed in stage coordinates */
    var chipAt = function (hr, e) { return [CX + 12 + px(hr) - 60, CY + 30 + py(e) - 44]; };

    var N = notes('te-energy-curve', [
      ['h', '# 時間だけでなく、エネルギーも'],
      ['h2', '調子のよい1時間は、最悪の1時間より価値がある'],
      ['', ''],
      ['c', '# 自分のエネルギー曲線を見つける'],
      ['c1', '- 1週間、毎時エネルギーを1〜10で記録する'],
      ['c2', '- 多くの人は午前の遅い時間にピークが来る'],
      ['c3', '- そして午後の早い時間に落ち込む'],
      ['', ''],
      ['m', '# 仕事をエネルギーに合わせる'],
      ['m1', '- いちばん頭を使う仕事 → ピーク'],
      ['m2', '- 定型作業・メール・事務 → 落ち込み'],
      ['m3', '- 話し合いやブレスト → 2回目の山'],
      ['', ''],
      ['s', '# エネルギーの4つの源'],
      ['s1', '- 体：睡眠・食事・運動'],
      ['s2', '- 感情、頭（集中）、意味'],
      ['s3', '- （ローアーとシュワルツによるモデル）'],
      ['', ''],
      ['r', '# 意識して充電する'],
      ['r1', '- 短い休憩、散歩、デスクを離れての昼食'],
      ['r2', '- 曲線は人それぞれ：夜型はピークが遅い'],
      ['r3', '- 一般的な情報であり、医学的な助言ではありません']
    ]);

    var axis = '';
    HOURS.forEach(function (hr) { if (hr % 2 === 0) axis += '<text class="tem1-ax" x="' + px(hr) + '" y="262">' + hr + ':00</text>'; });
    var chart = '<svg class="tem1-svg" width="440" height="270" viewBox="0 0 440 270" aria-hidden="true">' +
      '<rect id="tem1-e-pk" class="tem1-zone tem1-zg hidden" x="' + (px(10) - 10) + '" y="20" width="' + (2 * DX + 20) + '" height="225"/>' +
      '<rect id="tem1-e-dp" class="tem1-zone tem1-zr hidden" x="' + (px(13) - 10) + '" y="20" width="' + (2 * DX + 20) + '" height="225"/>' +
      '<line class="tem1-base" x1="30" y1="' + Y0 + '" x2="430" y2="' + Y0 + '"/>' + axis +
      '<path id="tem1-e-owl" class="tem1-owl hidden" d="' + owl + '" pathLength="1"/>' +
      '<path id="tem1-e-ln" class="tem1-line" d="' + path + '" pathLength="1"/>' +
      '</svg>';
    var srcs = [['体', 6], ['感情', 7], ['頭', 5], ['意味', 8]];
    var srcHtml = srcs.map(function (s, i) {
      return '<div class="tem1-src"><span>' + s[0] + '</span><div class="tem1-tr"><i class="tem1-sf" id="tem1-e-s' + i + '" style="width:' + s[1] * 10 + '%"></i></div></div>';
    }).join('');
    var p0 = chipAt(14, at(14)), p1 = chipAt(10, at(10)), p2 = chipAt(16, at(16));
    var ids = 'tem1-e-chart tem1-e-clk tem1-e-pkl tem1-e-dpl tem1-e-hard tem1-e-easy tem1-e-team tem1-e-score tem1-e-rule tem1-e-src ' +
      'tem1-e-pk tem1-e-dp tem1-e-owl tem1-e-b1 tem1-e-b2 tem1-e-own tem1-e-moral';

    S.push(build({
      level: 'core', id: 'te-energy-curve', title: '時間だけでなく、エネルギーも', pillar: 'エネルギー', file: 'energy-curve.md',
      tag: 'すべての時間が同じではありません。<b>いちばん難しい仕事はエネルギーのピークに</b>、簡単な仕事は落ち込みの時間に置きましょう。',
      N: N, ids: ids,
      html:
        I('tem1-e-chart', CX, CY, '<div class="hd">ケンの1日のエネルギー（1–10）</div>' + chart, { w: 470, cls: 'card gray hidden' }) +
        I('tem1-e-pkl', CX + px(10) - 4, CY + 250, F('ピーク · {0}', PEAK), { cls: 'tem1-tag green hidden' }) +
        I('tem1-e-dpl', CX + px(13) - 4, CY + 250, F('落ち込み · {0}', DIP), { cls: 'tem1-tag red hidden' }) +
        I('tem1-e-hard', p0[0], p0[1], '✎ 提案書（難）', { w: 128, cls: 'tem1-task purple hidden' }) +
        I('tem1-e-easy', p1[0], p1[1], '✉ メール（易）', { w: 128, cls: 'tem1-task gray hidden' }) +
        I('tem1-e-team', p2[0], p2[1], '☺ チームのブレスト', { w: 128, cls: 'tem1-task blue hidden' }) +
        I('tem1-e-b1', CX + 12 + px(12) - 14, CY + 268, '☕', { cls: 'tem1-brk hidden' }) +
        I('tem1-e-b2', CX + 12 + px(15) - 14, CY + 268, '🚶', { cls: 'tem1-brk hidden' }) +
        I('tem1-e-clk', 510, 16, '<div class="hd">同じ60分？</div><div class="tem1-two"><span>10:00–11:00</span><span>14:00–15:00</span></div>' +
          '<div class="tem1-small">カレンダー上の長さは同じ。でも価値は違います。</div>', { w: 270, cls: 'card amber hidden' }) +
        I('tem1-e-score', 510, 136, '<div class="hd">難しい仕事に使えるエネルギー</div><b id="tem1-e-sv" class="tem1-big"></b>', { w: 270, cls: 'card purple hidden' }) +
        I('tem1-e-rule', 510, 136, '<div class="hd">負荷とエネルギーを合わせる</div><div class="tem1-small">頭を使う仕事 → ピーク<br>定型作業 → 落ち込み<br>人・アイデア → 2回目の山</div>',
          { w: 270, cls: 'card green hidden' }) +
        I('tem1-e-src', 510, 136, '<div class="hd">エネルギーの4つの源</div>' + srcHtml, { w: 270, cls: 'card blue hidden' }) +
        I('tem1-e-own', 510, 136, '<div class="hd">曲線は人それぞれ</div><div class="tem1-small">点線は夜型の人。同じ形が<b>' + OWL + ' h遅れて</b>来ます。1週間記録して、自分の曲線を見つけましょう。</div>',
          { w: 270, cls: 'card amber hidden' }) +
        moral('tem1-e-moral', 'いちばん良い時間を、いちばん難しい仕事に'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, 'tem1-e-chart'], [0, 'tem1-e-clk', 1], [2, 'tem1-e-pk tem1-e-dp tem1-e-pkl tem1-e-dpl'], [3, 'tem1-e-hard tem1-e-easy'],
          [3, 'tem1-e-score', 4], [5, 'tem1-e-team'], [5, 'tem1-e-rule', 5], [6, 'tem1-e-src', 6], [7, 'tem1-e-b1 tem1-e-b2'], [8, 'tem1-e-owl tem1-e-own'], [9, 'tem1-e-moral']]));
        a.rm('tem1-e-ln', 'tem1-drawn'); if (k >= 1) a.add('tem1-e-ln', 'tem1-drawn');
        a.rm('tem1-e-owl', 'tem1-drawn'); if (k >= 8) a.add('tem1-e-owl', 'tem1-drawn');
        var hard = k >= 4 ? chipAt(10.5, HARD_NEW) : p0, easy = k >= 4 ? chipAt(14, at(14)) : p1;
        a.move('tem1-e-hard', hard[0], hard[1]); a.move('tem1-e-easy', easy[0], easy[1]);
        a.text('tem1-e-sv', k >= 4 ? HARD_OLD + ' → ' + HARD_NEW : String(HARD_OLD));
        tone(a, 'tem1-e-score', k >= 4 ? 'green' : 'red');
      },
      steps: [
        { l: ['h', 'h2'], say: 'ケンには空き時間が2つあります。10:00と14:00です。カレンダー上では同じに見えますが、<b>価値</b>も同じでしょうか？' },
        { l: ['c', 'c1'], say: 'ケンは1週間、毎時エネルギーを記録します。その平均が<b>エネルギー曲線</b>です。', fx: function (a) { a.flash('tem1-e-chart'); } },
        { l: ['c2', 'c3'], say: F('よくある形：午前の遅い時間に<b>ピーク</b>（11:00に{0}）、昼食後に<b>落ち込み</b>（14:00に{1}）。', PEAK, DIP), w: 3800 },
        { l: ['m'], say: F('ところがケンは大事な提案書を落ち込みの14:00に書き、メールを10:00に処理しています。難しい仕事のエネルギーは<b>{0}</b>です。', HARD_OLD), w: 3800 },
        { l: ['m1', 'm2'], say: F('入れ替えます。提案書は10〜12時へ、メールは落ち込みの時間へ。難しい仕事のエネルギー：<b>{0} → {1}</b>。', HARD_OLD, HARD_NEW), w: 3800 },
        { l: ['m3'], say: '話し合いやブレストは、夕方にエネルギーが戻る<b>2回目の山</b>に向いています。' },
        { l: ['s', 's1', 's2', 's3'], say: 'エネルギーには<b>4つの源</b>があります。体・感情・頭・意味。どれか1つが減ると、ほかも消耗します。', w: 3800 },
        { l: ['r', 'r1'], say: 'ケンは<b>本当の休憩</b>を入れます。デスクを離れての昼食と、15:00の短い散歩。休むことも計画のうちです。' },
        { l: ['r2', 'r3'], say: F('曲線は人によって違います。<b>夜型</b>の人は同じ形が{0}時間遅れて来るかもしれません。計画の前に、自分の1週間を記録しましょう。', OWL), w: 3800 },
        { l: [], say: '<b>いちばん良い時間</b>を、いちばん難しい仕事に。' }
      ]
    }));
  })();

  /* ======================= 3. Urgent vs Important (Eisenhower matrix) ======================= */
  (function () {
    /* [label, urgent, important, hours] */
    var T = [
      ['ログイン不具合の修正', 1, 1, 2],
      ['役員向け報告書（17:00締切）', 1, 1, 1],
      ['次の四半期を計画', 0, 1, 3],
      ['新しいAPIを学ぶ', 0, 1, 2],
      ['レンとの1on1の準備', 0, 1, 1],
      ['業者アンケートへの回答', 1, 0, 1],
      ['週次の進捗電話', 1, 0, 1],
      ['古いフォルダの整理', 0, 0, 1]
    ];
    var q = function (t) { return t[2] ? (t[1] ? 0 : 1) : (t[1] ? 2 : 3); };
    var QH = [0, 0, 0, 0];
    T.forEach(function (t) { QH[q(t)] += t[3]; });
    if (QH.join() !== '3,6,2,1' || T.length !== 8) throw new Error('te-priorities: data drifted');
    var QX = [290, 540, 290, 540], QY = [40, 40, 220, 220];
    var QW = 240, QHT = 172;
    var home = function (i) { return [32, 52 + i * 38]; };
    var slot = function (i) {
      var qi = q(T[i]), n = 0;
      for (var j = 0; j < i; j++) if (q(T[j]) === qi) n++;
      return [QX[qi] + 10, QY[qi] + 58 + n * 36];
    };
    var STEP_OF_Q = [3, 4, 5, 6];
    var QN = [['今すぐやる', '緊急＋重要'], ['予定に入れる', '重要・緊急でない'], ['任せる・まとめる', '緊急・重要でない'], ['やめる', 'どちらでもない']];
    var QT = ['red', 'green', 'amber', 'gray'];

    var N = notes('te-priorities', [
      ['h', '# 緊急と重要'],
      ['h2', '緊急なことは騒がしく、重要なことはめったに声を上げない'],
      ['', ''],
      ['q', '# 2つの質問をする'],
      ['q1', '- 重要：自分の目標を前に進めるか？'],
      ['q2', '- 緊急：締切が近いか、誰かが待っているか？'],
      ['', ''],
      ['x', '# 4つの箱（アイゼンハワー・マトリクス）'],
      ['x1', '- 緊急＋重要 → 今すぐやる'],
      ['x2', '- 重要・緊急でない → 予定に入れる'],
      ['x3', '- 緊急・重要でない → 任せる、まとめる、小さくする'],
      ['x4', '- どちらでもない → やめる'],
      ['', ''],
      ['f', '# 未来がある場所'],
      ['f1', '- 第2の箱（計画・学習・人）が火事を防ぐ'],
      ['f2', '- 週が埋まる前に、第2の箱の時間を先に確保する']
    ]);

    var quads = QN.map(function (n, i) {
      return I('tem1-p-q' + i, QX[i], QY[i], '<div class="hd">' + n[0] + '</div><div class="tem1-qs">' + n[1] + '</div><b class="tem1-qh" id="tem1-p-h' + i + '"></b>',
        { w: QW, h: QHT, cls: 'card ' + QT[i] + ' tem1-quad hidden' });
    }).join('');
    var chips = T.map(function (t, i) {
      var p = home(i);
      return I('tem1-p-t' + i, p[0], p[1], t[0] + ' <em>' + t[3] + ' h</em>', { w: 210, cls: 'tem1-chip hidden' });
    }).join('');
    var ids = 'tem1-p-inbox tem1-p-ask tem1-p-q0 tem1-p-q1 tem1-p-q2 tem1-p-q3 tem1-p-t0 tem1-p-t1 tem1-p-t2 tem1-p-t3 tem1-p-t4 tem1-p-t5 tem1-p-t6 tem1-p-t7 tem1-p-fut tem1-p-moral';

    S.push(build({
      level: 'core', id: 'te-priorities', title: '緊急と重要', pillar: '優先順位', file: 'priorities.md',
      tag: '仕事を<b>緊急</b>と<b>重要</b>で分け、声を上げない重要な仕事を守りましょう。',
      N: N, ids: ids,
      html:
        I('tem1-p-inbox', 20, 16, '<div class="hd">月曜9:00 · ミナのリスト</div>', { w: 236, h: 368, cls: 'card gray hidden' }) +
        I('tem1-p-ask', 330, 110, '<div class="hd">2つの質問</div><div class="tem1-small"><b>重要？</b>自分の目標を進めるか？<br><b>緊急？</b>締切が近い、誰かが待っている？</div>',
          { w: 380, cls: 'card blue hidden' }) +
        quads + chips +
        I('tem1-p-fut', 548, 18, 'この箱を先に確保', { cls: 'tem1-tag green hidden' }) +
        moral('tem1-p-moral', '緊急なことはやる。でも重要なことの時間を確保する'),
      R: function (a, k, paint) {
        var shown = vis(k, [[0, 'tem1-p-inbox tem1-p-t0 tem1-p-t1 tem1-p-t2 tem1-p-t3 tem1-p-t4 tem1-p-t5 tem1-p-t6 tem1-p-t7'], [1, 'tem1-p-ask', 1],
          [2, 'tem1-p-q0 tem1-p-q1 tem1-p-q2 tem1-p-q3'], [8, 'tem1-p-fut'], [9, 'tem1-p-moral']]);
        paint(a, shown);
        T.forEach(function (t, i) {
          var p = k >= STEP_OF_Q[q(t)] ? slot(i) : home(i);
          a.move('tem1-p-t' + i, p[0], p[1]);
          tone(a, 'tem1-p-t' + i, k >= STEP_OF_Q[q(t)] ? QT[q(t)] : null);
        });
        QH.forEach(function (h, i) { a.text('tem1-p-h' + i, k >= 7 ? h + ' h' : ''); });
        a.rm('tem1-p-q1', 'glow'); if (k >= 8) a.add('tem1-p-q1', 'glow');
      },
      steps: [
        { l: ['h', 'h2'], say: '月曜の朝。ミナには<b>8つの仕事</b>があり、どれも「今すぐ」に感じます。' },
        { l: ['q', 'q1', 'q2'], say: '2つの質問で分けます。<b>重要</b>か（目標を進めるか）？<b>緊急</b>か（締切が近いか、誰かが待っているか）？', w: 4000 },
        { l: ['x'], say: '答えから<b>4つの箱</b>ができます。米国のアイゼンハワー大統領にちなんで呼ばれることの多い、緊急・重要マトリクスです。' },
        { l: ['x1'], say: F('<b>今すぐやる</b>：顧客の不具合と、今日締切の報告書。待てない{0}時間です。', QH[0]) },
        { l: ['x2'], say: F('<b>予定に入れる</b>：計画、学習、1on1。重要なのに強制するものがないので、後回しになりがちです。{0}時間。', QH[1]), w: 3800 },
        { l: ['x3'], say: '緊急でも<b>彼女の</b>目標には重要でないもの：アンケートと進捗電話。任せるか、まとめるか、短くします。' },
        { l: ['x4'], say: '<b>やめる</b>：古いフォルダの整理はいつまでも待てます。やめるのも立派な判断です。' },
        { l: ['x1', 'x2', 'x3', 'x4'], say: F('箱ごとの時間：今すぐ{0} h、予定に{1} h、任せる{2} h、やめる{3} h。', QH[0], QH[1], QH[2], QH[3]) },
        { l: ['f', 'f1', 'f2'], say: '第2の箱には<b>未来</b>があります。計画と学習が明日の火事を防ぎます。先に確保しましょう。', w: 3800 },
        { l: [], say: '緊急なことはやる。でも重要なことの<b>時間を確保</b>しよう。' }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'te-time-audit': {
      facts: [['タイムオーディット', '一定期間（多くは1週間）、実際にやったことを記録したもの'],
        ['カテゴリー', '似た仕事のまとまり。パターンを見るには4〜6個で十分'],
        ['漏れ', '誰も決めていないのに、あるカテゴリーが増えた時間'],
        ['集中ブロック', '負荷の高い1つの仕事に使う、途切れない時間。多くは90分〜2時間']],
      pitfalls: ['週末に記憶で記録を埋めること。記憶は自分に甘くなります。',
        'カテゴリーが多すぎること。記録に時間がかかり、2日でやめてしまいます。',
        '5つの習慣を一度に変えること。どれが効いたのかわからなくなります。'],
      uses: ['人員や残業を求める前に、今の時間の使い道を示す。',
        'フリーランスは同じ記録で、どの顧客や仕事が本当に割に合うかを見る。'],
      interview: [{ q: '自分の時間が正しいことに使われていると、どうやってわかりますか？', a: 'ときどき普通の1週間を記録します。いくつかのカテゴリーで時間をつけて計画と比べ、いちばん大きな差から直して、もう一度確かめます。' }]
    },
    'te-energy-curve': {
      facts: [['エネルギー曲線', '1日の中で集中力がどう上がり下がりするか'],
        ['ピーク', '頭を使う仕事にいちばん向いた時間。多くの人は午前の遅い時間'],
        ['昼食後の落ち込み', '多くの人が感じる、午後の早い時間の集中力の低下'],
        ['クロノタイプ', '自分の自然なリズム。ピークが早い人も遅い人もいる']],
      pitfalls: ['自分の曲線を測らず、他人の習慣をまねること。',
        '先に届くからと、ピークの時間をメールや会議で埋めること。',
        '休憩を仕事の一部ではなく、失われた時間と考えること。'],
      uses: ['集中作業はピークに入れ、定型の事務は落ち込みの時間に置く。',
        'チームで会議なしの午前をつくり、全員がピークをディープワークに使う。'],
      interview: [{ q: '1日の計画はどう立てますか？', a: '時間だけでなくエネルギーでも考えます。いちばん難しい仕事は調子のよい時間（たいてい午前の遅い時間）に、定型作業は午後の落ち込みに置き、本当の休憩をとります。' }]
    },
    'te-priorities': {
      facts: [['重要', '自分やチームの目標を前に進めるもの'],
        ['緊急', '締切が近い、または誰かが待っているもの'],
        ['アイゼンハワー・マトリクス', '仕事を分けるための、緊急／重要の2 × 2の表'],
        ['第2の箱', '重要だが緊急でないもの：計画、学習、人間関係、予防']],
      pitfalls: ['送り手が言うからと、すべての依頼を緊急として扱うこと。',
        '第2の箱を予定に入れず、危機になって初めて手をつけること。',
        '第4の箱の仕事をやめずに、やめることに罪悪感を持つこと。'],
      uses: ['月曜に5分で、その週のタスクリストを分ける。',
        '依頼が待つ理由をマネージャーに説明する：相手には緊急でも、チームの目標には重要ではない。'],
      interview: [{ q: '時間より仕事のほうが多いとき、どうしますか？', a: '緊急度と重要度で分けます。緊急かつ重要なものはやり、重要だが緊急でないものは時間を確保し、残りは任せるかまとめ、どちらでもないものはやめます。そのうえでトレードオフをマネージャーと合意します。' }]
    }
  });
})();
