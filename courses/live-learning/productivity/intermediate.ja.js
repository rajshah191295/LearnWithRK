/* Productivity & Habits track — Intermediate lessons (level 'mid'): deep work, managing energy,
 * saying no kindly. Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * People are simple schematic SVG figures (managers wear a tie); moods change the mouth.
 * Every number on stage is computed from fixed data below, with checks that throw if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: intermediate.css (pd2-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="pd2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pd2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="pd2-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="pd2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pd2-eye" cx="27" cy="18.5" r="1.8"/><circle class="pd2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pd2-mo pd2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pd2-mo pd2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pd2-mo pd2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'pd2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'pd2-hap pd2-sad'); if (m) a.add(id, 'pd2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'pd2-bub pd2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  /* show exactly one of a set of right-hand cards */
  var only = function (a, prefix, n, k) {
    for (var j = 0; j < n; j++) { if (j === k) a.show(prefix + j); else a.hide(prefix + j); }
  };
  /* a segment inside a bar: from/to in units, total = full bar */
  var seg = function (id, from, to, total, t, label, extra) {
    return '<i id="' + id + '" class="pd2-seg ' + t + ' ' + (extra || '') + '" style="left:' + (100 * from / total) + '%;width:' + (100 * (to - from) / total) + '%">' + (label || '') + '</i>';
  };

  var S = [];

  /* ======================= 1. Deep Work & Focus ======================= */
  var dwCode = [
    '# ディープワークと集中',
    'ディープワーク：邪魔の入らない状態での難しい思考',
    'シャローワーク：メール、チャット、事務作業（簡単で、急ぎのことが多い）',
    '（用語の出典：Cal Newport、2016 年）',
    '',
    '# 切り替えのコストが大きい理由',
    '- 中断のたびに、対応する時間がかかる',
    '- さらに、頭が元の作業に戻るまでにも時間がかかる',
    '- 「注意残余（attention residue）」（Sophie Leroy、2009 年）',
    '',
    '# 集中ブロックを計画する',
    '- タスクは 1 つ、明確なゴールを決める',
    '- 60–90 分、カレンダーに予定として入れる',
    '- エネルギーの高い時間帯に置く',
    '',
    '# まず気が散るものを取り除く',
    '- スマホは別の部屋へ、通知はオフ',
    '- チャットとメールを閉じる',
    '- ステータスを設定：「10:30 まで集中」',
    '',
    '# ブロック中',
    '- 雑念が浮かんだら？ 書き留めて続ける',
    '- 行き詰まったら？ あと数分粘る',
    '',
    '# ブロックの後',
    '- 本当の休憩を取る：体を動かす、水を飲む、日光を浴びる',
    '- シャローワークは決まった枠にまとめる',
    '',
    '# 小さく始める',
    '- 1 日 1 ブロックでも十分な第一歩',
    '- 多くの人が深く集中できるのは 1 日 2–4 時間で、8 時間ではない'
  ];
  var dwAt = finder(dwCode, 'deep-work');
  /* One morning, 9:00–12:00 (180 min). Illustrative costs: 5 min to handle a ping, 10 min to get back in. */
  var DW_MIN = 180, PINGS = [15, 35, 50, 80, 100, 125, 150, 165], REPLY = 5, REFOCUS = 10;
  var SEG_A = [], tA = 0;
  PINGS.forEach(function (p) {
    if (p < tA) throw new Error('deep-work: data');
    if (p > tA) SEG_A.push([tA, p, 'green']);
    SEG_A.push([p, p + REPLY, 'red']); SEG_A.push([p + REPLY, p + REPLY + REFOCUS, 'amber']);
    tA = p + REPLY + REFOCUS;
  });
  if (tA < DW_MIN) SEG_A.push([tA, DW_MIN, 'green']);
  /* protected morning: deep 90, break 15, shallow batch 30, deep 45 */
  var SEG_B = [[0, 90, 'green', 'ディープ · 90 分'], [90, 105, 'gray', ''], [105, 135, 'blue', 'メール'], [135, 180, 'green', 'ディープ · 45']];
  var mins = function (segs, t) { return sum(segs.filter(function (s) { return s[2] === t; }).map(function (s) { return s[1] - s[0]; })); };
  var FOCUS_A = mins(SEG_A, 'green'), FOCUS_B = mins(SEG_B, 'green');
  var LOST_A = PINGS.length * (REPLY + REFOCUS);
  SEG_B.forEach(function (s, k) { if (s[0] !== (k ? SEG_B[k - 1][1] : 0)) throw new Error('deep-work: data'); });
  if (tA > DW_MIN || FOCUS_A !== 60 || FOCUS_A + LOST_A !== DW_MIN || FOCUS_B !== 135 || SEG_B[SEG_B.length - 1][1] !== DW_MIN || PINGS.length !== 8) throw new Error('deep-work: data');
  var PCH = [['チャット · 「ちょっと質問いい？」', 150, 50, 'blue'], ['メール · 請求書', 316, 50, 'amber'],
    ['スマホ · ニュース通知', 150, 92, 'red'], ['チャット · 「ランチ行く？」', 316, 92, 'blue']];
  var TICKS = [0, 60, 120, 180], TL = ['9:00', '10:00', '11:00', '12:00'];
  var dwCard = function (a, k) { only(a, 'pd2-dw-c', 6, k); };
  S.push({
    level: 'mid', id: 'deep-work', title: 'ディープワークと集中', pillar: '集中', file: 'deep-work.md',
    tag: '最も難しい仕事のために<b>長く静かなブロックを 1 つ</b>守り、細かな作業は専用の枠にまとめます。',
    code: dwCode.join('\n'),
    html:
      fig('pd2-dw-asha', 40, 46, 'Asha', '開発者', 'blue hidden') +
      PCH.map(function (p, k) { return I('pd2-dw-p' + k, p[1], p[2], p[0], { cls: 'chip ' + p[3] + ' hidden' }); }).join('') +
      I('pd2-dw-st', 150, 50, 'ステータス · 10:30 まで集中', { cls: 'chip blue big hidden' }) +
      I('pd2-dw-ph', 150, 96, 'スマホ · 別の部屋', { cls: 'chip gray hidden' }) +
      I('pd2-dw-nt', 306, 96, '通知 · オフ', { cls: 'chip gray hidden' }) +
      I('pd2-dw-note', 150, 46, '<b>あとで</b><span>歯医者を予約</span><span>API について Ravi に聞く</span>', { w: 170, cls: 'pd2-note hidden' }) +
      I('pd2-dw-stuck', 150, 122, '行き詰まった？ あと 5 分粘る', { cls: 'pd2-tag purple hidden' }) +
      I('pd2-dw-ra', 40, 162, '<div class="pd2-bh"><b>中断だらけの朝</b><span id="pd2-dw-ra-v">–</span></div>' +
        '<div class="pd2-bar">' + SEG_A.map(function (s, k) { return seg('pd2-dw-a' + k, s[0], s[1], DW_MIN, s[2], '', 'pd2-off'); }).join('') + '</div>',
        { w: 400, cls: 'hidden' }) +
      I('pd2-dw-rb', 40, 236, '<div class="pd2-bh"><b>守られた朝</b><span id="pd2-dw-rb-v">–</span></div>' +
        '<div class="pd2-bar">' + SEG_B.map(function (s, k) { return seg('pd2-dw-b' + k, s[0], s[1], DW_MIN, s[2], s[3], 'pd2-off'); }).join('') + '</div>' +
        '<div class="pd2-axis">' + TICKS.map(function (t, k) { return '<span style="left:' + (100 * t / DW_MIN) + '%">' + TL[k] + '</span>'; }).join('') + '</div>',
        { w: 400, cls: 'hidden' }) +
      I('pd2-dw-leg', 40, 330, '<span class="pd2-key green">集中</span><span class="pd2-key red">通知への対応</span>' +
        '<span class="pd2-key amber">集中に戻る時間</span><span class="pd2-key blue">メールのまとめ処理</span><span class="pd2-key gray">休憩</span>', { w: 420, cls: 'pd2-legend hidden' }) +
      I('pd2-dw-c0', 490, 46, '<div class="hd">2 種類の仕事</div>' +
        '<div class="pd2-li green"><b>ディープ</b> · 決済画面のバグ修正<small>難しく、価値が高く、静かな環境が必要</small></div>' +
        '<div class="pd2-li gray"><b>シャロー</b> · メール、チャット、事務作業<small>簡単で急ぎが多いが、これも必要</small></div>', { w: 290, cls: 'card green hidden' }) +
      I('pd2-dw-c1', 490, 46, '<div class="hd">今朝 9:00–12:00</div>' +
        '<div class="pd2-li red pd2-off" id="pd2-dw-c1a"><b>' + PINGS.length + '</b> 回の割り込み</div>' +
        '<div class="pd2-li red pd2-off" id="pd2-dw-c1b"><b>~' + REPLY + ' 分</b>：1 件ごとの対応時間</div>' +
        '<div class="pd2-li amber pd2-off" id="pd2-dw-c1c"><b>~' + REFOCUS + ' 分</b>：毎回、集中に戻るまでの時間</div>' +
        '<div class="pd2-li green pd2-off" id="pd2-dw-c1d"><b>' + FOCUS_A + ' / ' + DW_MIN + ' 分</b> 本当に集中</div>' +
        '<div class="pd2-fine">数値は説明用の例</div>', { w: 290, cls: 'card red hidden' }) +
      I('pd2-dw-c2', 490, 46, '<div class="hd">集中ブロックの計画</div>' +
        '<div class="pd2-kv"><i>タスク</i><b>決済画面のバグ修正</b></div>' +
        '<div class="pd2-kv"><i>ゴール</i><b>テストが通り、PR を作成</b></div>' +
        '<div class="pd2-kv"><i>時間</i><b>9:00–10:30（90 分）</b></div>' +
        '<div class="pd2-kv"><i>理由</i><b>エネルギーのピーク</b></div>' +
        '<div class="pd2-kv"><i>カレンダー</i><b>予約済み ✓</b></div>', { w: 290, cls: 'card blue hidden' }) +
      I('pd2-dw-c3', 490, 46, '<div class="hd">ブロック開始前</div>' +
        ['スマホは別の部屋', '通知オフ', 'チャットとメールを閉じた', 'ステータス設定済み', '雑念メモ用の紙'].map(function (t, k) {
          return '<div class="pd2-chk pd2-off" id="pd2-dw-k' + k + '"><i>✓</i>' + t + '</div>';
        }).join(''), { w: 290, cls: 'card blue hidden' }) +
      I('pd2-dw-c4', 490, 46, '<div class="hd">ブロックの後</div>' +
        '<div class="pd2-li gray"><b>10:30</b> · 15 分休憩：散歩、水分補給</div>' +
        '<div class="pd2-li blue"><b>10:45</b> · メールとチャットをまとめて処理、30 分<small>全 ' + PINGS.length + ' 件のメッセージに返信</small></div>' +
        '<div class="pd2-li green"><b>11:15</b> · 2 つ目のブロック、45 分</div>', { w: 290, cls: 'card blue hidden' }) +
      I('pd2-dw-c5', 490, 46, '<div class="hd">同じ朝、同じメッセージ</div>' +
        '<div class="pd2-big"><div class="red"><b>' + FOCUS_A + '</b><span>分集中</span><small>割り込みあり</small></div>' +
        '<div class="green"><b>' + FOCUS_B + '</b><span>分集中</span><small>守られた時間</small></div></div>' +
        '<div class="pd2-li green pd2-off" id="pd2-dw-c5s"><b>小さく始める</b> · 1 日 1 ブロックから、少しずつ増やす</div>', { w: 290, cls: 'card green hidden' }) +
      moral('pd2-dw-moral', '最も難しい仕事のために静かなブロックを 1 つ守り、残りはまとめて処理する'),
    steps: [
      { line: dwAt('ディープワーク：', 'シャローワーク：', '（用語の出典'), say: '<b>ディープワーク</b>とは、邪魔の入らない状態で難しいことを考える仕事です。<b>シャローワーク</b>（メール、チャット、事務作業）は簡単で、急ぎのことが多い仕事です。', run: function (a) {
        a.show('pd2-dw-asha'); dwCard(a, 0); a.flash('pd2-dw-c0');
      }, wait: 3200 },
      { line: dwAt('- 中断のたびに'), say: 'Asha の朝：3 時間で<b>通知が 8 回</b>。1 件ごとに対応に数分かかります。', run: function (a) {
        a.show('pd2-dw-ra pd2-dw-leg'); dwCard(a, 1); mood(a, 'pd2-dw-asha', 'sad');
        PCH.forEach(function (p, k) { a.later(k * 250, function () { a.show('pd2-dw-p' + k); a.flash('pd2-dw-p' + k); }); });
        SEG_A.forEach(function (s, k) { a.later(150 + k * 60, function () { a.rm('pd2-dw-a' + k, 'pd2-off'); }); });
        a.later(600, function () { a.rm('pd2-dw-c1a', 'pd2-off'); });
        a.later(900, function () { a.rm('pd2-dw-c1b', 'pd2-off'); });
      }, wait: 3600 },
      { line: dwAt('- さらに、頭が', '「注意残余（attention residue）」'), say: 'さらに、頭が<b>元の作業に戻る</b>までにも時間がかかります（注意残余）。本当に集中できたのは <b>' + FOCUS_A + ' / ' + DW_MIN + '</b> 分だけでした。', run: function (a) {
        SEG_A.forEach(function (s, k) { if (s[2] === 'amber') a.add('pd2-dw-a' + k, 'pd2-hl'); });
        a.rm('pd2-dw-c1c', 'pd2-off');
        a.later(600, function () { a.rm('pd2-dw-c1d', 'pd2-off'); a.set('pd2-dw-ra-v', FOCUS_A + ' 分集中'); tone(a, 'pd2-dw-ra-v', 'red'); });
      }, wait: 3600 },
      { line: dwAt('- タスクは 1 つ', '- 60–90 分', '- エネルギーの高い'), say: '翌日、彼女は<b>集中ブロック</b>を計画します。タスクは 1 つ、明確なゴール、一番調子のよい時間帯に 90 分、カレンダーにも予約済みです。', run: function (a) {
        a.hide('pd2-dw-p0 pd2-dw-p1 pd2-dw-p2 pd2-dw-p3'); mood(a, 'pd2-dw-asha', null);
        SEG_A.forEach(function (s, k) { a.rm('pd2-dw-a' + k, 'pd2-hl'); });
        a.show('pd2-dw-rb'); a.rm('pd2-dw-b0', 'pd2-off'); a.flash('pd2-dw-b0');
        dwCard(a, 2);
      }, wait: 3600 },
      { line: dwAt('- スマホは別の部屋', '- チャットとメール', '- ステータスを設定'), say: '始める前に<b>気が散るものを取り除きます</b>。スマホを遠ざけ、通知をオフにし、チャットを閉じ、いつ戻るかをステータスで知らせます。', run: function (a) {
        a.hide('pd2-dw-note pd2-dw-stuck'); a.show('pd2-dw-st pd2-dw-ph pd2-dw-nt'); dwCard(a, 3);
        [0, 1, 2, 3, 4].forEach(function (k) { a.later(k * 280, function () { a.rm('pd2-dw-k' + k, 'pd2-off'); }); });
      }, wait: 3600 },
      { line: dwAt('- 雑念が浮かんだら', '- 行き詰まったら？'), say: '雑念が浮かんだら？ <b>書き留めて</b>作業を続けます。行き詰まったら？ あと数分、その問題に向き合います。', run: function (a) {
        a.hide('pd2-dw-st pd2-dw-ph pd2-dw-nt'); a.show('pd2-dw-note'); a.flash('pd2-dw-note');
        a.later(700, function () { a.show('pd2-dw-stuck'); });
        mood(a, 'pd2-dw-asha', 'hap');
      }, wait: 3400 },
      { line: dwAt('- 本当の休憩を取る', '- シャローワークは'), say: 'その後は<b>本当の休憩</b>を取り、メールとチャットをまとめて処理し（8 件すべてに返信）、短めの 2 つ目のブロックに入ります。', run: function (a) {
        a.hide('pd2-dw-note pd2-dw-stuck'); dwCard(a, 4);
        [1, 2, 3].forEach(function (k, j) { a.later(j * 350, function () { a.rm('pd2-dw-b' + k, 'pd2-off'); a.flash('pd2-dw-b' + k); }); });
      }, wait: 3600 },
      { line: dwAt('# 集中ブロックを計画する', '- シャローワークは'), say: '同じ朝、同じメッセージでも、集中できたのは <b>' + FOCUS_B + '</b> 分。中断だらけの朝は <b>' + FOCUS_A + '</b>.', run: function (a) {
        [0, 1, 2, 3].forEach(function (k) { a.rm('pd2-dw-b' + k, 'pd2-off'); });
        a.set('pd2-dw-rb-v', FOCUS_B + ' 分集中'); tone(a, 'pd2-dw-rb-v', 'green');
        dwCard(a, 5); a.flash('pd2-dw-c5');
      }, wait: 3600 },
      { line: dwAt('- 1 日 1 ブロック', '- 多くの人が'), say: '小さく始めましょう：<b>1 日 1 ブロック</b>から。多くの人が深く集中できるのは 1 日 2–4 時間で、8 時間ではありません。', run: function (a) {
        dwCard(a, 5); a.rm('pd2-dw-c5s', 'pd2-off'); a.show('pd2-dw-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Managing Energy, Not Just Time ======================= */
  var enCode = [
    '# 時間だけでなくエネルギーを管理する',
    '- 時間は固定：誰にとっても 24 時間',
    '- エネルギーは上下し、回復させることもできる',
    '（考え方の出典：Loehr & Schwartz、2003 年）',
    '',
    '# エネルギーの 4 つの源',
    '- 身体：睡眠、食事、運動',
    '- 感情：仕事をどう感じているか',
    '- 思考：一度に 1 つのことに集中する',
    '- 目的：その仕事が自分にとってなぜ大切か',
    '',
    '# 1 日のエネルギー曲線を見つける',
    '- 1 週間、1 時間ごとにエネルギーを 1–5 で採点する',
    '- 多くの人は午前の遅めの時間にピークが来る',
    '- 昼食後の落ち込みはよくあること',
    '- 朝型（ひばり）の人もいれば、夜型（ふくろう）の人もいる',
    '',
    '# タスクをエネルギーに合わせる',
    '- 高エネルギー：難しい仕事、創造的な仕事',
    '- 中エネルギー：会議、共同作業',
    '- 低エネルギー：メール、事務作業、片付け',
    '',
    '# 波のリズムで働く',
    '- 60–90 分集中したら、本当の休憩を取る',
    '- 休憩：散歩、水分補給、日光、雑談',
    '',
    '# エネルギーを奪うもの・高めるものに気づく',
    '- 奪うもの：続けざまの通話、昼食抜き',
    '- 高めるもの：十分な睡眠、短い散歩、誰かを手助けすること',
    '（一般的なアドバイスです：疲れが何週間も続く場合は、医師に相談してください）'
  ];
  var enAt = finder(enCode, 'energy-management');
  /* Ken's average energy score (1-5) for each hour, 8:00 to 17:00, from one week of tracking */
  var HRS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17], EN = [3, 4, 5, 5, 3, 2, 2, 3, 4, 3];
  var band = function (e) { return e >= 4 ? 'hard' : e === 3 ? 'med' : 'low'; };
  var hx = function (k) { return 70 + k * 42; }, ey = function (e) { return 274 - e * 38; };
  var hi = function (h) { var k = HRS.indexOf(h); if (k < 0) throw new Error('energy-management: data'); return k; };
  /* tasks: label, kind, chip row; hours in Ken's old plan and the new plan */
  var TASK = [['設計書', 'hard', 0], ['コードレビュー', 'hard', 1], ['チーム会議', 'med', 0], ['メールと事務', 'low', 1]];
  var OLD = [13, 16, 10, 9], NEW = [10, 16, 15, 13];
  var fits = function (plan, k) { return band(EN[hi(plan[k])]) === TASK[k][1]; };
  var matched = function (plan) { return TASK.filter(function (t, k) { return fits(plan, k); }).length; };
  var EMAX = Math.max.apply(null, EN), EMIN = Math.min.apply(null, EN);
  var PEAK = HRS.filter(function (h, k) { return EN[k] === EMAX; }), DIP = HRS.filter(function (h, k) { return EN[k] === EMIN; });
  var hlab = function (hs) { return hs[0] + ':00–' + (hs[hs.length - 1] + 1) + ':00'; };
  if (EN.length !== HRS.length || matched(OLD) !== 1 || matched(NEW) !== 4 || PEAK.join() !== '10,11' || DIP.join() !== '13,14') throw new Error('energy-management: data');
  var TW = 108;
  var chipX = function (plan, k) { return hx(hi(plan[k])) - TW / 2; }, chipY = function (k) { return 292 + TASK[k][2] * 36; };
  var place = function (a, plan) {
    TASK.forEach(function (t, k) {
      var ok = fits(plan, k);
      a.move('pd2-en-t' + k, chipX(plan, k), chipY(k)); tone(a, 'pd2-en-t' + k, ok ? 'green' : 'red');
      a.text('pd2-en-t' + k + 'm', ok ? '✓' : '✗');
    });
  };
  var KIND = { hard: '高いエネルギーが必要', med: '中程度のエネルギーが必要', low: '低くても大丈夫' };
  var CURVE = 'M ' + EN.map(function (e, k) { return hx(k) + ' ' + ey(e); }).join(' L ');
  var SRC = [['身体', '睡眠 · 食事 · 運動', 'green'], ['感情', '気分', 'red'], ['思考', '一度に 1 つ', 'blue'], ['目的', 'なぜ重要か', 'purple']];
  var enCard = function (a, k) { only(a, 'pd2-en-c', 6, k); };
  var WAVE = [[90, 'green', '集中 90'], [15, 'gray', ''], [90, 'green', '集中 90'], [15, 'gray', ''], [60, 'green', '集中 60']];
  var WAVE_T = sum(WAVE.map(function (w) { return w[0]; }));
  if (WAVE_T !== 270) throw new Error('energy-management: data');
  S.push({
    level: 'mid', id: 'energy-management', title: '時間だけでなくエネルギーを管理する', pillar: 'エネルギー', file: 'energy.md',
    tag: '時間は固定でも、<b>エネルギー</b>は変わります。1 日のエネルギー曲線を見つけ、その頂点に最も難しい仕事を置きましょう。',
    code: enCode.join('\n'),
    html: svg(
      '<g id="pd2-en-grid" class="pd2-grid pd2-off">' +
        [1, 2, 3, 4, 5].map(function (e) { return '<line x1="50" x2="470" y1="' + ey(e) + '" y2="' + ey(e) + '"/><text x="38" y="' + (ey(e) + 4) + '">' + e + '</text>'; }).join('') +
        HRS.map(function (h, k) { return '<text class="pd2-hx" x="' + hx(k) + '" y="' + (ey(0) + 2) + '">' + h + '</text>'; }).join('') +
      '</g>' +
      '<rect id="pd2-en-bh" class="pd2-band green pd2-off" x="50" y="' + ey(5.5) + '" width="420" height="' + (ey(3.5) - ey(5.5)) + '"/>' +
      '<rect id="pd2-en-bl" class="pd2-band amber pd2-off" x="50" y="' + ey(2.5) + '" width="420" height="' + (ey(0.6) - ey(2.5)) + '"/>' +
      wire('pd2-en-curve', CURVE, { marker: 'none', cls: 'pd2-curve' }) +
      EN.map(function (e, k) { return '<circle id="pd2-en-d' + k + '" class="pd2-dot pd2-off" cx="' + hx(k) + '" cy="' + ey(e) + '" r="5"/>'; }).join('')) +
      I('pd2-en-blab', 54, ey(5.5) + 3, 'high', { cls: 'pd2-lab green hidden' }) +
      I('pd2-en-llab', 54, ey(0.6) - 19, 'low', { cls: 'pd2-lab amber hidden' }) +
      I('pd2-en-ylab', 276, 44, 'Ken の時間帯別エネルギー（1–5）', { cls: 'pd2-lab hidden' }) +
      I('pd2-en-peak', hx(hi(PEAK[0])) - 4, ey(EMAX) - 32, 'ピーク ' + hlab(PEAK), { cls: 'pd2-tag green hidden' }) +
      I('pd2-en-dip', hx(hi(DIP[0])) - 10, ey(EMIN) + 12, '落ち込み ' + hlab(DIP), { cls: 'pd2-tag amber hidden' }) +
      TASK.map(function (t, k) {
        return I('pd2-en-t' + k, chipX(OLD, k), chipY(k), '<b>' + t[0] + '</b><i id="pd2-en-t' + k + 'm">–</i>', { w: TW, cls: 'pd2-task gray hidden' });
      }).join('') +
      fig('pd2-en-ken', 60, 170, 'Ken', 'プロダクトデザイナー', 'purple hidden') +
      I('pd2-en-clock', 170, 144, '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26"/><path d="M30 30 L30 12 M30 30 L42 36"/></svg><b>24 時間</b><small>誰でも同じ</small>', { w: 96, cls: 'pd2-clock hidden' }) +
      I('pd2-en-batt', 300, 132, '<div class="pd2-cap"></div><div class="pd2-cell"><i id="pd2-en-fill" style="height:80%"></i></div><b>エネルギー</b><small id="pd2-en-bv">上がったり下がったり</small>', { w: 130, cls: 'pd2-batt hidden' }) +
      I('pd2-en-c0', 490, 46, '<div class="hd">時間 vs エネルギー</div>' +
        '<div class="pd2-li gray"><b>時間</b>は固定<small>誰にとっても 24 時間</small></div>' +
        '<div class="pd2-li green"><b>エネルギー</b>は上下する<small>そして回復させられる</small></div>' +
        '<div class="pd2-li purple">同じ 1 時間でも成果は違う<small>疲れた 1 時間ではあまり進まない</small></div>', { w: 290, cls: 'card purple hidden' }) +
      I('pd2-en-c1', 490, 46, '<div class="hd">エネルギーの 4 つの源</div><div class="pd2-tiles">' +
        SRC.map(function (s, k) { return '<div class="pd2-tile ' + s[2] + '" id="pd2-en-s' + k + '"><b>' + s[0] + '</b><small>' + s[1] + '</small></div>'; }).join('') +
        '</div>', { w: 290, cls: 'card purple hidden' }) +
      I('pd2-en-c2', 490, 46, '<div class="hd">1 週間の記録</div>' +
        '<div class="pd2-li gray">Ken は 1 時間ごとにエネルギーを <b>1–5</b> で採点。これは 1 週間の平均</div>' +
        '<div class="pd2-li green pd2-off" id="pd2-en-c2p"><b>ピーク</b> · ' + hlab(PEAK) + ' (スコア ' + EMAX + ')</div>' +
        '<div class="pd2-li amber pd2-off" id="pd2-en-c2d"><b>落ち込み</b> · ' + hlab(DIP) + ' (スコア ' + EMIN + ')</div>' +
        '<div class="pd2-li purple pd2-off" id="pd2-en-c2l">Ken は<b>朝型</b>。夜型の人のピークはもっと遅い</div>', { w: 290, cls: 'card purple hidden' }) +
      I('pd2-en-c3', 490, 46, '<div class="hd" id="pd2-en-c3h">Ken の以前の計画</div>' +
        TASK.map(function (t, k) { return '<div class="pd2-kv"><i>' + t[0] + '</i><b>' + KIND[t[1]] + '</b></div>'; }).join('') +
        '<div class="pd2-score"><span id="pd2-en-sc">' + matched(OLD) + ' / ' + TASK.length + '</span> 件のタスクがエネルギーに合う</div>', { w: 290, cls: 'card gray hidden' }) +
      I('pd2-en-c4', 490, 46, '<div class="hd">波のリズムで働く</div>' +
        '<div class="pd2-wave">' + WAVE.map(function (w) { return '<i class="' + w[1] + '" style="flex:' + w[0] + '">' + w[2] + '</i>'; }).join('') + '</div>' +
        '<div class="pd2-li gray"><b>休憩</b> = 本当の休憩：散歩、水分補給、日光、雑談</div>' +
        '<div class="pd2-li red">休憩ではないもの：デスクでのスマホ閲覧</div>', { w: 290, cls: 'card green hidden' }) +
      I('pd2-en-c5', 490, 46, '<div class="hd">Ken のエネルギーを奪うもの・高めるもの</div>' +
        '<div class="pd2-two"><div><div class="pd2-sub red">消耗させるもの</div>' +
        ['続けざまの通話', '昼食抜き', '夜遅くまで画面'].map(function (t) { return '<div class="pd2-li red">− ' + t + '</div>'; }).join('') +
        '</div><div><div class="pd2-sub green">回復させるもの</div>' +
        ['十分な睡眠', '10 分の散歩', '誰かを手伝う'].map(function (t) { return '<div class="pd2-li green">+ ' + t + '</div>'; }).join('') +
        '</div></div>', { w: 290, cls: 'card purple hidden' }) +
      moral('pd2-en-moral', '最も難しい仕事は、エネルギーが最も高いときに'),
    steps: [
      { line: enAt('- 時間は固定', '- エネルギーは上下し', '（考え方の出典'), say: '誰にでも <b>24 時間</b>があります。変わるのは<b>エネルギー</b>です。エネルギーは上がったり下がったりし、回復させることもできます。', run: function (a) {
        a.show('pd2-en-ken pd2-en-clock pd2-en-batt'); enCard(a, 0);
        a.css('pd2-en-fill', 'height', '80%'); a.later(900, function () { a.css('pd2-en-fill', 'height', '35%'); });
        a.later(1800, function () { a.css('pd2-en-fill', 'height', '80%'); });
      }, wait: 3400 },
      { line: enAt('- 身体：', '- 感情：', '- 思考：', '- 目的：'), say: 'エネルギーには<b>4 つの源</b>があります。身体、感情、思考、目的です。どれもエネルギーを奪うことも、満たすこともあります。', run: function (a) {
        enCard(a, 1);
        SRC.forEach(function (s, k) { a.later(k * 300, function () { a.flash('pd2-en-s' + k); }); });
      }, wait: 3400 },
      { line: enAt('- 1 週間、1 時間ごとにエネルギー'), say: 'Ken は 1 週間、1 時間ごとにエネルギーを <b>1～5</b> で採点します。その平均が彼の<b>1 日のエネルギー曲線</b>になります。', run: function (a) {
        a.hide('pd2-en-ken pd2-en-clock pd2-en-batt'); a.show('pd2-en-ylab'); a.rm('pd2-en-grid', 'pd2-off'); enCard(a, 2);
        EN.forEach(function (e, k) { a.later(k * 120, function () { a.rm('pd2-en-d' + k, 'pd2-off'); }); });
        a.later(1300, function () { a.draw('pd2-en-curve'); });
      }, wait: 3600 },
      { line: enAt('- 多くの人は午前', '- 昼食後の落ち込み', '- 朝型'), say: '彼の<b>ピーク</b>は ' + hlab(PEAK) + 'で、昼食後には<b>落ち込み</b>があります。朝型の人は早めに、夜型の人は遅めにピークが来ます。', run: function (a) {
        a.show('pd2-en-peak'); a.flash('pd2-en-peak'); a.rm('pd2-en-c2p', 'pd2-off');
        a.later(500, function () { a.show('pd2-en-dip'); a.flash('pd2-en-dip'); a.rm('pd2-en-c2d', 'pd2-off'); });
        a.later(1000, function () { a.rm('pd2-en-c2l', 'pd2-off'); });
      }, wait: 3600 },
      { line: enAt('# タスクをエネルギーに合わせる'), say: 'Ken の以前の計画：ピークにメール、落ち込みの時間に設計書。エネルギーに合っているタスクは <b>' + matched(OLD) + ' / ' + TASK.length + '</b> だけです。', run: function (a) {
        a.add('pd2-en-c3', 'gray'); a.rm('pd2-en-c3', 'green'); a.set('pd2-en-c3h', 'Ken の以前の計画'); a.text('pd2-en-sc', matched(OLD) + ' / ' + TASK.length);
        a.hide('pd2-en-blab pd2-en-llab'); a.add('pd2-en-bh pd2-en-bl', 'pd2-off');
        enCard(a, 3); a.show('pd2-en-t0 pd2-en-t1 pd2-en-t2 pd2-en-t3'); place(a, OLD);
      }, wait: 3800 },
      { line: enAt('- 高エネルギー：', '- 中エネルギー：', '- 低エネルギー：'), say: '合わせましょう：<b>難しい</b>仕事はピークに、<b>会議</b>は中くらいの時間に、<b>メール</b>は落ち込みの時間に。これで ' + matched(NEW) + ' / ' + TASK.length + ' が合っています。', run: function (a) {
        a.rm('pd2-en-bh pd2-en-bl', 'pd2-off'); a.show('pd2-en-blab pd2-en-llab'); enCard(a, 3);
        a.later(500, function () {
          place(a, NEW); a.set('pd2-en-c3h', 'Ken の新しい計画'); a.text('pd2-en-sc', matched(NEW) + ' / ' + TASK.length);
          a.rm('pd2-en-c3', 'gray'); a.add('pd2-en-c3', 'green');
        });
      }, wait: 3800 },
      { line: enAt('- 60–90 分集中', '- 休憩：'), say: '彼は<b>波のリズム</b>で働きます。60–90 分集中したら、本当の休憩を取ってエネルギーを補給します。', run: function (a) {
        enCard(a, 4); a.flash('pd2-en-c4');
      }, wait: 3400 },
      { line: enAt('- 奪うもの：', '- 高めるもの：'), say: '自分のエネルギーを<b>奪うもの</b>と<b>高めるもの</b>に気づき、1 日の中に小さな「高めるもの」を組み込みます。', run: function (a) {
        enCard(a, 5); a.flash('pd2-en-c5');
      }, wait: 3400 },
      { line: enAt('（一般的なアドバイス'), say: '最も難しい仕事は、エネルギーが最も高いときに。これは一般的なアドバイスです。疲れが<b>何週間も</b>続く場合は、医師に相談してください。', run: function (a) {
        a.show('pd2-en-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Saying No Kindly ======================= */
  var snCode = [
    '# 感じよく断る',
    '- 「イエス」のたびに、二度と使えない時間を使う',
    '- 感じのよい「ノー」が最優先事項を守る',
    '- 断るのは依頼であって、人ではない',
    '',
    '# 回答する前に',
    '- 間を置く：「確認して 15 時までに返信します」',
    '- 自分の最優先事項に合っているか？',
    '- 本当に時間はあるか？',
    '',
    '# 感じのよい「ノー」の 3 つの要素',
    '1. 感謝：相手を大切に思っていることを示す',
    '2. はっきりした「ノー」と、短く正直な理由',
    '3. 代案（あれば）',
    '',
    '# 役立つ代案',
    '- 今ではなく：後の日程を提案する',
    '- 全部ではなく：一部だけ引き受ける',
    '- 自分ではなく：もっと適した人を紹介する',
    '',
    '# 上司から頼まれたとき',
    '- 「これを入れるには、どれを外せばよいですか？」',
    '- トレードオフを見せて、相手に選んでもらう',
    '',
    '# 避けること',
    '- 長い言い訳や小さな嘘',
    '- あいまいな「たぶん」（後になって「ノー」に変わる）',
    '',
    '（「イエス・ノー・イエス」：William Ury『The Power of a Positive No』、2007 年）'
  ];
  var snAt = finder(snCode, 'saying-no');
  /* Mei's week in hours. The bar shows 0–48 h so overload past the 40 h limit is visible. */
  var CAP = 40, SCALE = 48;
  var WK = [['launch', 22, 'blue'], ['cleanup', 8, 'purple'], ['meet', 6, 'gray']];
  var BASE = sum(WK.map(function (w) { return w[1]; }));
  var ASK_R = 6, ALT_R = 1, ASK_L = 8;
  var CLEAN = WK[1][1];
  var T_ASK = BASE + ASK_R, T_ALT = BASE + ALT_R, T_LENA = T_ALT + ASK_L, T_SWAP = T_ALT + ASK_L - CLEAN;
  if (BASE !== 36 || T_ASK !== 42 || T_ALT !== 37 || T_LENA !== 45 || T_SWAP !== 37 || CLEAN !== ASK_L || CAP - BASE !== 4) throw new Error('saying-no: data');
  var wkFrom = function (k) { return sum(WK.slice(0, k).map(function (w) { return w[1]; })); };
  var hrs = function (a, total) {
    a.set('pd2-sn-tot', total + ' / ' + CAP + ' h'); tone(a, 'pd2-sn-tot', total > CAP ? 'red' : 'green');
  };
  var setFree = function (a, from) {
    a.css('pd2-sn-free', 'left', (100 * from / SCALE) + '%'); a.css('pd2-sn-free', 'width', (100 * (CAP - from) / SCALE) + '%');
    a.text('pd2-sn-free', (CAP - from) + 'h');
  };
  var snCard = function (a, k) { only(a, 'pd2-sn-c', 5, k); };
  var part = function (a, n) { [0, 1, 2].forEach(function (k) { if (k < n) a.add('pd2-sn-pt' + k, 'pd2-on'); else a.rm('pd2-sn-pt' + k, 'pd2-on'); }); };
  var PARTS = [['1', '感謝', '相手を大切に思っていると示す'], ['2', 'はっきりした「ノー」', '短く正直な理由'], ['3', '代案', 'あれば']];
  var ALTS = [['今ではなく', '「来週ならできます。」', 'blue'], ['全部ではなく', '「作成は無理ですが、レビューならできます。」', 'green'], ['自分ではなく', '「そのツールなら Aiko が一番詳しいですよ。」', 'purple']];
  S.push({
    level: 'mid', id: 'saying-no', title: '感じよく断る', pillar: '境界線', file: 'saying-no.md',
    tag: '一呼吸置いて優先事項を確認し、代案を添えて<b>感じよく、はっきり断ります</b>。上司にはトレードオフを選んでもらいます。',
    code: snCode.join('\n'),
    html:
      I('pd2-sn-week', 20, 46, '<div class="pd2-bh"><b>Mei の 1 週間</b><span id="pd2-sn-tot" class="green">' + BASE + ' / ' + CAP + ' h</span></div>' +
        '<div class="pd2-bar pd2-tall">' +
        WK.map(function (w, k) { return seg('pd2-sn-' + w[0], wkFrom(k), wkFrom(k) + w[1], SCALE, w[2], w[1] + 'h'); }).join('') +
        seg('pd2-sn-rep', wkFrom(1), wkFrom(1) + ASK_L, SCALE, 'amber', ASK_L + 'h', 'pd2-off') +
        seg('pd2-sn-free', BASE, CAP, SCALE, 'gray', (CAP - BASE) + 'h', 'pd2-free') +
        seg('pd2-sn-gr', BASE, T_ASK, SCALE, 'red', '+' + ASK_R + 'h', 'pd2-ghost pd2-off') +
        seg('pd2-sn-rv', BASE, T_ALT, SCALE, 'green', '', 'pd2-off') +
        seg('pd2-sn-gl', T_ALT, T_LENA, SCALE, 'red', '+' + ASK_L + 'h', 'pd2-ghost pd2-off') +
        '<span class="pd2-cap40" style="left:' + (100 * CAP / SCALE) + '%"></span></div>' +
        '<div class="pd2-legend pd2-wkleg"><span class="pd2-key blue">リリース（金）</span><span class="pd2-key purple" id="pd2-sn-k1">クリーンアップ</span>' +
        '<span class="pd2-key gray">会議</span><span class="pd2-lim">│ ' + CAP + ' 時間の上限</span></div>',
        { w: 440, cls: 'hidden' }) +
      fig('pd2-sn-mei', 60, 262, 'Mei', 'エンジニア（あなた）', 'blue hidden') +
      fig('pd2-sn-ravi', 380, 262, 'Ravi', '同僚', 'green hidden') +
      fig('pd2-sn-lena', 380, 262, 'Lena', 'あなたの上司', 'amber pd2-mgr hidden') +
      bub('pd2-sn-bm', 20, 160, 220, 'bl', 'blue') +
      bub('pd2-sn-bo', 250, 160, 210, 'br', 'green') +
      I('pd2-sn-c0', 490, 46, '<div class="hd">Mei の最優先事項</div>' +
        '<div class="pd2-li blue"><b>1</b> · 金曜日にリリースする</div>' +
        '<div class="pd2-li purple"><b>2</b> · ダッシュボードのクリーンアップ</div>' +
        '<div class="pd2-li gray">+ チーム会議</div>' +
        '<div class="pd2-fine">' + (CAP - BASE) + ' 時間は不測の事態に備えて空けておく</div>', { w: 290, cls: 'card blue hidden' }) +
      I('pd2-sn-c1', 490, 46, '<div class="hd">答える前に</div>' +
        '<div class="pd2-li gray"><b>一呼吸置く</b> · 「15 時までに返信します」</div>' +
        '<div class="pd2-li red pd2-off" id="pd2-sn-q1"><b>✗</b> 優先事項に合っている？<small>スライド作成はリストにない</small></div>' +
        '<div class="pd2-li red pd2-off" id="pd2-sn-q2"><b>✗</b> 本当に時間はある？<small>必要なのは ' + ASK_R + ' 時間、空きは ' + (CAP - BASE) + ' 時間</small></div>', { w: 290, cls: 'card amber hidden' }) +
      I('pd2-sn-c2', 490, 46, '<div class="hd">感じのよい「ノー」：3 つの要素</div>' +
        PARTS.map(function (p, k) { return '<div class="pd2-part" id="pd2-sn-pt' + k + '"><i>' + p[0] + '</i><b>' + p[1] + '</b><small>' + p[2] + '</small></div>'; }).join(''),
        { w: 290, cls: 'card green hidden' }) +
      I('pd2-sn-c3', 490, 46, '<div class="hd">役立つ代案</div>' +
        ALTS.map(function (p, k) { return '<div class="pd2-li ' + p[2] + '" id="pd2-sn-al' + k + '"><b>' + p[0] + '</b><small>' + p[1] + '</small></div>'; }).join(''),
        { w: 290, cls: 'card green hidden' }) +
      I('pd2-sn-c4', 490, 46, '<div class="hd">避けること</div>' +
        '<div class="pd2-li red">✗ 長い言い訳や小さな嘘</div>' +
        '<div class="pd2-li red">✗ 後で「ノー」に変わるあいまいな「たぶん」</div>' +
        '<div class="hd pd2-mt">すること</div>' +
        '<div class="pd2-li green">✓ 早めに、はっきり答える</div>' +
        '<div class="pd2-li green">✓ 相手には温かく接する</div>', { w: 290, cls: 'card gray hidden' }) +
      moral('pd2-sn-moral', '依頼には「ノー」、相手と自分の優先事項には「イエス」'),
    steps: [
      { line: snAt('# 感じよく断る', '- 感じのよい「ノー」が', '- 断るのは依頼'), say: 'Mei の 1 週間は、すでに <b>' + BASE + ' / ' + CAP + '</b> 時間の予定で埋まっています。感じのよい「ノー」は、彼女の最優先事項を守り、関係も保ちます。', run: function (a) {
        a.show('pd2-sn-week pd2-sn-mei'); snCard(a, 0); hrs(a, BASE); setFree(a, BASE);
        a.text('pd2-sn-k1', 'cleanup'); tone(a, 'pd2-sn-k1', 'purple');
      }, wait: 3400 },
      { line: snAt('- 「イエス」のたびに'), say: 'Ravi が <b>' + ASK_R + ' 時間</b>分の手伝いを頼んできます。すぐに引き受けると、1 週間が <b>' + T_ASK + ' 時間</b>になり、上限を超えてしまいます。', run: function (a) {
        a.show('pd2-sn-ravi'); talk(a, 'pd2-sn-bo', '「金曜日用のスライドを作ってもらえますか？ だいたい ' + ASK_R + ' 時間です。」');
        a.later(700, function () { a.rm('pd2-sn-gr', 'pd2-off'); hrs(a, T_ASK); a.flash('pd2-sn-week', 'shake'); mood(a, 'pd2-sn-mei', 'sad'); });
      }, wait: 3600 },
      { line: snAt('- 間を置く：'), say: 'まず、その場で答えずに<b>一呼吸置きます</b>。', run: function (a) {
        talk(a, 'pd2-sn-bm', '「今週の予定を確認して、15 時までに返信しますね。」'); mood(a, 'pd2-sn-mei', null);
        snCard(a, 1);
      }, wait: 3000 },
      { line: snAt('- 自分の最優先事項に合って', '- 本当に時間'), say: '2 つの確認：彼女の<b>優先事項</b>に合っているか？ 本当に<b>時間</b>はあるか？ どちらの答えも「ノー」です。', run: function (a) {
        snCard(a, 1); a.rm('pd2-sn-q1', 'pd2-off');
        a.later(600, function () { a.rm('pd2-sn-q2', 'pd2-off'); });
      }, wait: 3400 },
      { line: snAt('1. 感謝', '2. はっきりした「ノー」'), say: '返事はまず<b>感謝</b>から。次に、短く正直な理由を添えて<b>はっきり断ります</b>。', run: function (a) {
        snCard(a, 2); part(a, 2); mood(a, 'pd2-sn-ravi', null);
        talk(a, 'pd2-sn-bm', '「声をかけてくれてありがとう！ 今週は作れません。金曜日にリリースがあるんです。」');
      }, wait: 3600 },
      { line: snAt('3. 代案', '- 全部ではなく'), say: 'そして<b>代案</b>：自分にできる小さな部分を提案します。1 週間は <b>' + T_ALT + ' 時間</b>に収まり、Ravi も手伝ってもらえます。', run: function (a) {
        snCard(a, 2); part(a, 3);
        talk(a, 'pd2-sn-bm', '「木曜日に 1 時間、レビューならできますよ。」');
        a.add('pd2-sn-gr', 'pd2-off'); a.rm('pd2-sn-rv', 'pd2-off'); setFree(a, T_ALT); hrs(a, T_ALT);
        a.later(800, function () { talk(a, 'pd2-sn-bo', '「助かります、ありがとう！」'); mood(a, 'pd2-sn-ravi', 'hap'); mood(a, 'pd2-sn-mei', 'hap'); });
      }, wait: 3800 },
      { line: snAt('- 今ではなく', '- 全部ではなく', '- 自分ではなく'), say: '役立つ代案は 3 つ：<b>今ではなく</b>（後で）、<b>全部ではなく</b>（一部）、<b>自分ではなく</b>（もっと適した人）。', run: function (a) {
        snCard(a, 3);
        [0, 1, 2].forEach(function (k) { a.later(k * 300, function () { a.flash('pd2-sn-al' + k); }); });
      }, wait: 3400 },
      { line: snAt('# 上司から頼まれた', '- 「これを入れるには、どれを外せば'), say: '上司の Lena が <b>' + ASK_L + '時間</b>かかるレポートを頼んできます。Mei は断りません。どの優先事項を<b>外す</b>かを尋ねます。', run: function (a) {
        a.hide('pd2-sn-ravi pd2-sn-bo'); a.show('pd2-sn-lena'); mood(a, 'pd2-sn-mei', null);
        a.rm('pd2-sn-gl', 'pd2-off'); hrs(a, T_LENA); a.flash('pd2-sn-week', 'shake');
        talk(a, 'pd2-sn-bo', '「今週中に Q3 レポートを書いてもらえますか？ だいたい ' + ASK_L + ' 時間です。」'); tone(a, 'pd2-sn-bo', 'amber');
        a.later(800, function () { talk(a, 'pd2-sn-bm', '「喜んで。どちらを外しましょう？ リリースですか、クリーンアップですか？」'); });
      }, wait: 4000 },
      { line: snAt('- トレードオフを見せ'), say: 'トレードオフが見えるので、Lena は<b>選べます</b>。クリーンアップは一時停止。1 週間は <b>' + T_SWAP + ' h</b>.', run: function (a) {
        talk(a, 'pd2-sn-bo', '「たしかに。クリーンアップは来週まで止めておきましょう。」'); mood(a, 'pd2-sn-lena', 'hap'); mood(a, 'pd2-sn-mei', 'hap');
        a.add('pd2-sn-gl pd2-sn-cleanup', 'pd2-off'); a.rm('pd2-sn-rep', 'pd2-off');
        a.text('pd2-sn-k1', 'Q3 レポート'); tone(a, 'pd2-sn-k1', 'amber'); hrs(a, T_SWAP);
      }, wait: 3600 },
      { line: snAt('- 長い言い訳', '- あいまいな「たぶん」', '（「イエス・ノー・イエス」'), say: '長い言い訳やあいまいな「たぶん」は避けましょう。はっきり、早めに、温かく断るほうが、誰にとっても楽です。', run: function (a) {
        snCard(a, 4); a.show('pd2-sn-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'deep-work': {
      facts: [
        ['ディープワーク', 'Cal Newport の用語（『Deep Work』、2016 年）：邪魔の入らない状態で集中して行う、自分のスキルを限界まで使う、他人がまねしにくい仕事'],
        ['シャローワーク', '気が散っていてもできる簡単な事務的タスク：メール、チャット、日程調整、ほとんどの事務作業'],
        ['注意残余（attention residue）', 'Sophie Leroy（2009 年）：タスクを切り替えた後も注意の一部が前のタスクに残るため、新しいタスクの質が落ちる'],
        ['フロー', 'Mihaly Csikszentmihalyi の考え方：タスクが難しいが達成可能で、目標が明確なときに生まれる深い没頭状態'],
        ['バッチ処理（まとめ処理）', '似た小さなタスクをまとめて処理し（メールはすべて 11:00 と 16:00 に）、中断を減らすこと']
      ],
      pitfalls: [
        '初日から 4 時間を確保する：ほとんどの人は最初からそれほど長く集中できません。60 分から伸ばしましょう。',
        'あいまいなタスク（「プロジェクトを進める」）：ゴールがないと、いつの間にかシャローワークに流れてしまいます。',
        'スマホを机の上に伏せて置く：それでも注意を引きつけます。手の届かない場所に置きましょう。',
        'すべてのメッセージを緊急扱いする：代わりに、チームで返信の目安時間を決めましょう（例：チャットは 2 時間以内）。',
        'シャローワークに罪悪感を持つ：それも必要な仕事です。目的は、専用の枠に入れることです。'
      ],
      uses: [
        '設計書、提案書、難しいメールを書くとき。',
        'デバッグ、データ分析、試験勉強（例：JLPT の漢字の復習）。',
        'チームの「集中タイム」：全員 9:00–11:00 は会議なし。',
        '同僚から見えるカレンダーのブロックと、ステータスメッセージ。'
      ],
      interview: [
        { q: 'メッセージが多いとき、難しい仕事のための時間をどう守りますか？', a: '明確なタスク 1 つのために 60–90 分のブロックを 1 つ予約し、通知をオフにしてステータスを設定します。メールとチャットは 1 日 2～3 回の枠にまとめ、返信の目安時間をチームで決めておきます。' },
        { q: '2 分の中断が、2 分よりはるかに大きなコストになるのはなぜですか？', a: '集中に戻るまでの時間があるからです。切り替えによる注意残余のため、再び完全に集中するまでにしばらくかかります。小さな中断が重なると、午前中の大半が失われることもあります。' }
      ]
    },
    'energy-management': {
      facts: [
        ['時間ではなくエネルギー', 'Jim Loehr & Tony Schwartz『The Power of Full Engagement』（2003 年）：身体、感情、思考、目的の 4 つの面でエネルギーを管理する'],
        ['ウルトラディアンリズム', 'Nathaniel Kleitman が約 90 分の休息と活動のサイクルを示しました。多くの人にとって 60–90 分の集中ブロックがうまく機能します'],
        ['クロノタイプ', '生まれつきの活動リズム：「朝型（ひばり）」は早く、「夜型（ふくろう）」は遅くピークが来ます。ほとんどの人はその中間です'],
        ['昼食後の落ち込み', '午後の早い時間によく起こる覚醒度の低下。食事だけでなく、体内時計も一因です'],
        ['エネルギー監査', '1 週間、1 時間ごとにエネルギーを 1–5 で採点し、ピークと落ち込み、そしてそれぞれの直前に何があったかを探します']
      ],
      pitfalls: [
        'ピークにメールをして、落ち込みの時間に難しい仕事をする。',
        'デスクでのスマホ閲覧を休憩とみなす：本当の休憩には、体を動かす、水分補給、日光、人との交流が含まれます。',
        '他人のルーティンをまねする：あなたのエネルギー曲線は違うかもしれません。',
        '睡眠を改善せず、何週間もカフェインで睡眠不足をごまかす。',
        '長引く疲れを放置する：何週間も続く場合は、医師に相談してください。'
      ],
      uses: [
        '1 週間の計画：ディープワークをピークの時間帯に入れる。',
        '会議を中エネルギーの時間帯に入れる。',
        'チームの取り決め：全員のピークである午前中は会議を入れない。',
        '学習計画：元気なときは難しい新しい内容、疲れたときは復習。'
      ],
      interview: [
        { q: '最高の仕事をするために、1 日をどう計画しますか？', a: '自分のエネルギー曲線を把握しています。ピークは午前の遅めの時間なので、そこは最も難しいタスクのために守ります。会議は日中の中ほどに、メールは午後の落ち込みの時間に入れます。60–90 分ごとに本当の休憩を取ります。' },
        { q: '時間の管理だけでは不十分なのはなぜですか？', a: 'すべての 1 時間が同じではないからです。疲れた 1 時間は、元気な 1 時間よりずっと進みません。そのため、タスクにかける時間の長さと同じくらい、いつ行うかが重要です。' }
      ]
    },
    'saying-no': {
      facts: [
        ['ポジティブな「ノー」', 'William Ury（2007 年）：（自分の利益に）イエス – （依頼に）ノー – （代案を添えて、関係に）イエス'],
        ['機会費用', '「イエス」のたびに、ほかのことに使えた時間を使います。コストとは、あきらめた選択肢のうち最良のものです'],
        ['時間を稼ぐ', '「確認して 15 時までに返信します」と言えば、相手を待たせっぱなしにせずに、慌てた「イエス」を避けられます'],
        ['トレードオフの質問', '「これを入れるには、どれを外せばよいですか？」は、「ノー」を上司との共同の意思決定に変えます'],
        ['今ではなく / 全部ではなく / 自分ではなく', '抱え込みすぎずに力になり続ける 3 つの代案']
      ],
      pitfalls: [
        'その場で引き受けて、結局遅れたり質が下がったりする。',
        '長い言い訳や小さな嘘：議論を招き、信頼を損なうことがあります。',
        'あいまいな「たぶん」：相手はそれを前提に計画を立てるので、後からの「ノー」はより大きな痛手になります。',
        'トレードオフを示さず、上司の依頼を真っ向から断る。',
        'いつも断る：寛大さも大切です。「ノー」は優先事項を損なうものに取っておきましょう。'
      ],
      uses: [
        '同僚からの依頼や、実はすぐには終わらない「ちょっとしたお願い」。',
        '自分が必要ない会議への招待：代わりに議事メモを頼む。',
        'プロジェクトのスコープクリープ：「今回のリリースには入れず、次に追加しましょう。」',
        '多文化チーム：文化によっては率直な「ノー」がきつく感じられるため、温かい切り出しと代案がさらに重要になります。'
      ],
      interview: [
        { q: 'すでに手一杯のときに、上司から新しい緊急タスクを頼まれました。どうしますか？', a: '断ることも、黙って抱え込むこともしません。今の優先事項を示し、どれを外すか延期するかを尋ねます。そうすれば、上司は十分な情報をもとにトレードオフを判断できます。' },
        { q: '関係を損なわずに、同僚に「ノー」と言うにはどうしますか？', a: '感謝を伝え、短く正直な理由を添えてはっきり断り、代案を出します。後の日程、一部だけ、もっと適した人などです。相手が計画を立てられるよう、早めに返事をします。' }
      ]
    }
  });
})();
