/* Learning How to Learn track — Intermediate lessons (level 'mid'): interleaving, deliberate practice,
 * chunking & mental models. Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * People are simple schematic SVG figures; moods change the mouth.
 * Every number on stage is computed from fixed data below, with checks that throw if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: intermediate.css (ll22-*). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };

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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="ll22-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ll22-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="ll22-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ll22-eye" cx="27" cy="18.5" r="1.8"/><circle class="ll22-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ll22-mo ll22-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ll22-mo ll22-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ll22-mo ll22-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'll22-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'll22-hap ll22-sad'); if (m) a.add(id, 'll22-' + m); };
  /* speech bubble; tail: bl (down-left) or lf (pointing left) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'll22-bub ll22-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  /* show exactly one panel of a group */
  var only = function (a, all, key) { all.forEach(function (k) { if (k !== key) a.hide(k); }); if (key) { a.show(key); a.flash(key); } };

  var S = [];

  /* ======================= 1. Interleaving & Variety ======================= */
  var ilCode = [
    '# インターリービングと多様性',
    'ブロック練習：AAAA BBBB CCCC（1 種類ずつ）',
    '交互練習：種類を混ぜる：A B C B A C …',
    '（同じ 12 問、順番だけ違う）',
    '',
    '# ブロック練習は手応えがある',
    '- 問題を読む前に解き方がわかる',
    '- 練習の点数は高く見える',
    '',
    '# 交互練習は難しく感じる',
    '- 毎問：「これはどの種類？」',
    '- 解き方を選ぶことこそ本当のスキル',
    '',
    '# 1 週間後のテスト',
    '- たいてい混ぜた練習が勝つ',
    '- 例：Rohrer & Taylor（2007）、数学の授業',
    '',
    '# 「すらすら」は学習ではない',
    '- 簡単な練習にはだまされやすい',
    '- 「望ましい困難」（Robert Bjork）',
    '',
    '# 多様性も加える',
    '- 数字・言い回し・状況を変える',
    '- 違う場所・違う形式で練習する',
    '',
    '# ブロック練習を使うとき',
    '- まったく新しいスキル：まず短いブロック練習',
    '- その後、以前のトピックと混ぜる',
    '- 似ている種類同士を混ぜる'
  ];
  var ilAt = finder(ilCode, 'interleaving');
  var IL_KIND = [['A', '面積', 'blue'], ['B', '速さ', 'green'], ['C', '比', 'amber']];
  var IL_BLOCK = 'AAAABBBBCCCC', IL_MIX = 'ABCBACACBCAB';
  /* illustrative scores in %, [blocked, mixed]; the pattern follows classroom studies */
  var IL_PRAC = [89, 60], IL_TEST = [20, 63];
  (function () {
    var cnt = function (s, c) { return s.split(c).length - 1; };
    var ok = IL_BLOCK.length === 12 && IL_MIX.length === 12;
    'ABC'.split('').forEach(function (c) { ok = ok && cnt(IL_BLOCK, c) === 4 && cnt(IL_MIX, c) === 4; });
    for (var k = 1; k < IL_MIX.length; k++) ok = ok && IL_MIX[k] !== IL_MIX[k - 1];
    ok = ok && IL_PRAC[0] > IL_PRAC[1] && IL_TEST[1] > IL_TEST[0];
    if (!ok) throw new Error('interleaving: data');
  })();
  var IL_DROP = IL_PRAC[0] - IL_TEST[0], IL_GAIN = IL_TEST[1] - IL_PRAC[1];
  if (IL_DROP !== 69 || IL_GAIN !== 3) throw new Error('interleaving: drop');
  var ilX = function (k) { return 24 + k * 36; };
  var ilTile = function (pre, seq, y) {
    return seq.split('').map(function (c, k) {
      var kd = IL_KIND['ABC'.indexOf(c)];
      return I(pre + k, ilX(k), y, '<b>' + kd[0] + '</b>', { w: 32, h: 34, cls: 'll22-tile ' + kd[2] + ' hidden' });
    }).join('');
  };
  var ilShowRow = function (a, pre) { range(12).forEach(function (k) { a.later(70 * k, function () { a.show(pre + k); }); }); };
  var ilBar = function (a, key, v) { a.css('ll22-il-' + key, 'width', v + '%'); a.set('ll22-il-' + key + 'v', v + '%'); };
  var IL_PANELS = ['ll22-il-p0', 'll22-il-p1', 'll22-il-p2', 'll22-il-p3'];
  var ilRow = function (key, label, t) {
    return '<div class="ll22-brow ' + t + '"><i>' + label + '</i><span class="ll22-track"><span class="ll22-fill" id="ll22-il-' + key + '"></span></span><b id="ll22-il-' + key + 'v">–</b></div>';
  };
  S.push({
    level: 'mid', id: 'interleaving', title: 'インターリービングと多様性', pillar: '練習の設計', file: 'interleaving.md',
    tag: '種類の違う問題を混ぜると、練習中は<b>難しく</b>感じます。しかし、たいていは後で正しい解き方を<b>思い出して選ぶ</b>力が身につきます。',
    code: ilCode.join('\n'),
    html:
      I('ll22-il-leg', 24, 12, IL_KIND.map(function (k) { return '<span class="chip ' + k[2] + '"><b>' + k[0] + '</b> ' + k[1] + '</span>'; }).join(' '),
        { w: 440, cls: 'll22-leg hidden' }) +
      I('ll22-il-lb', 24, 52, '<b>ブロック練習</b><small>1 種類ずつ</small>', { w: 430, cls: 'll22-rowl hidden' }) +
      ilTile('ll22-il-b', IL_BLOCK, 76) +
      I('ll22-il-lm', 24, 124, '<b>交互練習</b><small>種類を混ぜる</small>', { w: 430, cls: 'll22-rowl hidden' }) +
      ilTile('ll22-il-m', IL_MIX, 148) +
      I('ll22-il-q', ilX(4) - 34, 190, '? どの種類', { cls: 'll22-tag purple hidden' }) +
      fig('ll22-il-mina', 40, 288, 'Mina', '学生', 'blue hidden') +
      bub('ll22-il-bm', 120, 262, 300, 'lf', 'blue') +
      I('ll22-il-score', 490, 46, '<div class="hd">点数（例示）</div>' +
        '<div class="ll22-sub">練習中</div>' + ilRow('pb', 'ブロック', 'gray') + ilRow('pm', '混合', 'purple') +
        '<div class="ll22-sub">テスト · 1 週間後</div>' + ilRow('tb', 'ブロック', 'gray') + ilRow('tm', '混合', 'purple'),
        { w: 290, cls: 'card blue hidden' }) +
      I('ll22-il-p0', 490, 258, '<div class="hd">隠れたスキル</div>' +
        '<div class="ll22-flow gray"><i>ブロック</i><span>種類は決まっている</span><b>→</b><span>解く</span></div>' +
        '<div class="ll22-flow purple"><i>混合</i><span>種類を見抜く</span><b>→</b><span>解く</span></div>',
        { w: 290, cls: 'card purple hidden' }) +
      I('ll22-il-p1', 490, 258, '<div class="hd">簡単に感じる ≠ 身についた</div>' +
        '<div class="ll22-flow gray"><i>ブロック</i><span>' + IL_PRAC[0] + '% → ' + IL_TEST[0] + '%</span><b class="ll22-neg">−' + IL_DROP + '</b></div>' +
        '<div class="ll22-flow purple"><i>混合</i><span>' + IL_PRAC[1] + '% → ' + IL_TEST[1] + '%</span><b class="ll22-pos">+' + IL_GAIN + '</b></div>',
        { w: 290, cls: 'card amber hidden' }) +
      I('ll22-il-p2', 490, 258, '<div class="hd">練習に変化をつける</div><div class="ll22-chips">' +
        '<span class="chip green">新しい数値</span><span class="chip green">新しい言い回し</span>' +
        '<span class="chip green">実生活の文脈</span><span class="chip green">別の場面</span></div>',
        { w: 290, cls: 'card green hidden' }) +
      I('ll22-il-p3', 490, 258, '<div class="hd">よい順序</div>' +
        '<div class="ll22-flow blue"><i>1 日目</i><span>新しい種類 D：短いブロック</span></div>' +
        '<div class="ll22-flow purple"><i>その後</i><span>D を A, B, C と混ぜる</span></div>',
        { w: 290, cls: 'card blue hidden' }) +
      moral('ll22-il-moral', '混ぜよう：練習は難しく感じても、学びは長続きする'),
    steps: [
      { line: ilAt('# インターリービング', 'ブロック練習：AAAA'), say: 'Mina には、面積・速さ・比の 3 種類からなる 12 問の数学の問題があります。<b>ブロック</b>練習では、1 種類ずつ解きます。', run: function (a) {
        a.show('ll22-il-leg ll22-il-lb ll22-il-mina'); ilShowRow(a, 'll22-il-b');
      }, wait: 3000 },
      { line: ilAt('# ブロック練習は手応えがある', '- 問題を読む前に解き方', '- 練習の点数は高く見える'), say: 'ブロック練習はスムーズに感じます。問題を読む<b>前</b>から解き方がわかっているからです。練習の点数はとても良く見えます。', run: function (a) {
        mood(a, 'll22-il-mina', 'hap'); talk(a, 'll22-il-bm', '「簡単！また同じ解き方だ。」');
        a.show('ll22-il-score'); ilBar(a, 'pb', IL_PRAC[0]);
      }, wait: 3200 },
      { line: ilAt('交互練習：種類を混ぜる', '（同じ 12 問'), say: '<b>交互</b>練習では同じ 12 問を使い、種類が混ざるように並べ替えるだけです。', run: function (a) {
        a.show('ll22-il-lm'); ilShowRow(a, 'll22-il-m'); mood(a, 'll22-il-mina', null);
        talk(a, 'll22-il-bm', '「同じ問題で、順番が違うだけ。」');
      }, wait: 3000 },
      { line: ilAt('# 交互練習は難しく感じる', '- 毎問', '- 解き方を選ぶ'), say: '今度は、各問題でまず「<b>これはどの種類？</b>」と考える必要があります。練習は難しく感じ、点数も下がります。しかし、解き方を選ぶことこそが本当のスキルです。', run: function (a) {
        mood(a, 'll22-il-mina', 'sad'); talk(a, 'll22-il-bm', '「うーん…これはどの種類だろう？」');
        a.show('ll22-il-q'); a.add('ll22-il-m4', 'glow'); ilBar(a, 'pm', IL_PRAC[1]); only(a, IL_PANELS, 'll22-il-p0');
      }, wait: 3800 },
      { line: ilAt('# 1 週間後のテスト', '- たいてい混ぜた練習', 'Rohrer & Taylor'), say: '1 週間後、種類を混ぜたテストがあります。たいてい交互練習のグループのほうが<b>ずっと良い成績</b>を取ります： ' + IL_TEST[1] + '% 対 ' + IL_TEST[0] + '%（この例の場合）。', run: function (a) {
        a.hide('ll22-il-q'); a.rm('ll22-il-m4', 'glow');
        ilBar(a, 'tb', IL_TEST[0]); a.later(400, function () { ilBar(a, 'tm', IL_TEST[1]); });
        mood(a, 'll22-il-mina', 'hap'); talk(a, 'll22-il-bm', '「混ぜた練習が報われた！」');
      }, wait: 3600 },
      { line: ilAt('# 「すらすら」は学習ではない', '- 簡単な練習', '望ましい困難'), say: '簡単な練習には<b>だまされ</b>やすいものです。ブロック練習は練習からテストで ' + IL_DROP + ' ポイントも下がりましたが、混合練習は持ちこたえました。Bjork は、学びに役立つ苦労を「望ましい困難」と呼びます。', run: function (a) {
        only(a, IL_PANELS, 'll22-il-p1'); mood(a, 'll22-il-mina', null);
        talk(a, 'll22-il-bm', '「すらすら解ける感覚は、わかっていることとは違う。」');
      }, wait: 3800 },
      { line: ilAt('# 多様性も加える', '- 数字・言い回し', '- 違う場所'), say: '<b>多様性</b>も加えましょう。数字・言い回し・状況を変えれば、スキルが 1 つの問われ方に依存しなくなります。', run: function (a) {
        only(a, IL_PANELS, 'll22-il-p2'); talk(a, 'll22-il-bm', '「同じ考え方に、いろいろな顔。」');
      }, wait: 3200 },
      { line: ilAt('# ブロック練習を使うとき', '- まったく新しいスキル', '- その後', '- 似ている種類同士を混ぜる'), say: '<b>まったく新しい</b>スキルなら、まず短いブロック練習で構いません。その後、以前のトピック、特に似ている種類と混ぜましょう。', run: function (a) {
        only(a, IL_PANELS, 'll22-il-p3'); mood(a, 'll22-il-mina', 'hap');
        talk(a, 'll22-il-bm', '「少し覚えてから、混ぜ込む。」');
      }, wait: 3400 },
      { say: '混ぜましょう。練習は<b>難しく</b>感じても、学びは<b>長続き</b>します。', run: function (a) {
        a.show('ll22-il-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Deliberate Practice ======================= */
  var dpCode = [
    '# 意図的練習',
    '（K. Anders Ericsson：熟達者が実際に上達する方法）',
    '時間を増やすだけでなく、時間の質を上げる',
    '',
    '# なんとなくの練習',
    '- 最初から最後まで何度も弾く',
    '- 同じミスが繰り返される',
    '- 上達が止まる：停滞期（プラトー）',
    '',
    '# 1. 弱点を見つける',
    '- 測定：ミスはどこで起きている？',
    '- 9–12 小節にミスの大半が集中',
    '',
    '# 2. 具体的な目標を立てる',
    '- 「9–12 小節を 60% の速さで、3 回連続ノーミス」',
    '',
    '# 3. ストレッチゾーンにとどまる',
    '- コンフォート：簡単で、成長はわずか',
    '- ストレッチ：難しいが、やればできる',
    '- パニック：難しすぎて学べない',
    '',
    '# 4. すぐにフィードバックを得る',
    '- 先生、録音、メトロノーム、解答',
    '',
    '# 5. 繰り返し、それから全体に戻す',
    '- 速さを段階的に上げる',
    '- 曲全体をもう一度弾く',
    '',
    '# 量より質',
    '- 完全な集中は疲れる：短いセッションと休憩',
    '- 休息と睡眠で定着する'
  ];
  var dpAt = finder(dpCode, 'deliberate-practice');
  /* mistakes per bar in one full run, before and after; naive runs; focused sessions [tempo %, mistakes in bars 9–12] */
  var DP_ERR = [0, 0, 1, 0, 0, 1, 0, 0, 3, 4, 3, 2, 0, 1, 0, 0];
  var DP_AFTER = [0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0];
  var DP_NAIVE = [15, 14, 15, 13, 14];
  var DP_FOCUS = [[60, 6], [70, 4], [80, 3], [90, 2], [100, 1]];
  var DP_HARD = [8, 9, 10, 11];
  var dpHard = function (arr) { return sum(DP_HARD.map(function (k) { return arr[k]; })); };
  var DP_TOTAL = sum(DP_ERR), DP_HARD_N = dpHard(DP_ERR), DP_PCT = Math.round(DP_HARD_N / DP_TOTAL * 100);
  var DP_BEFORE = DP_NAIVE[DP_NAIVE.length - 1], DP_FINAL = sum(DP_AFTER);
  var DP_CUT = Math.round((DP_BEFORE - DP_FINAL) / DP_BEFORE * 100);
  if (DP_ERR.length !== 16 || DP_AFTER.length !== 16 || DP_TOTAL !== DP_NAIVE[0] || DP_HARD_N !== 12 || DP_PCT !== 80 ||
      dpHard(DP_AFTER) !== DP_FOCUS[DP_FOCUS.length - 1][1] || DP_FINAL !== 4 || DP_CUT !== 71 || DP_FOCUS[0][0] !== 60) throw new Error('deliberate-practice: data');
  var DP_BASE = 252, DP_PX = 4;
  var dpCx = function (k) { return 62 + k * 82; };
  var heat = function (v) { return v === 0 ? '' : v === 1 ? 'amber' : 'red'; };
  var dpStrip = function (a, arr) {
    arr.forEach(function (v, k) { a.text('ll22-dp-e' + k, v ? String(v) : ''); tone(a, 'll22-dp-s' + k, heat(v)); });
  };
  var dpClear = function (a) { range(16).forEach(function (k) { a.text('ll22-dp-e' + k, ''); tone(a, 'll22-dp-s' + k, null); }); };
  var dpCols = function (a, vals, labels, t, px) {
    vals.forEach(function (v, k) {
      a.later(150 * k, function () {
        var id = 'll22-dp-c' + k;
        a.show(id + ' ll22-dp-l' + k); tone(a, id, t);
        a.move(id, dpCx(k), DP_BASE - v * px); a.css(id, 'height', (v * px) + 'px');
        a.text(id, '<b>' + v + '</b>'); a.text('ll22-dp-l' + k, labels[k]);
      });
    });
  };
  var DP_PANELS = ['ll22-dp-goal', 'll22-dp-zone', 'll22-dp-fb', 'll22-dp-res', 'll22-dp-rest'];
  var DP_RULES = ['弱点を見つける', '具体的な目標を立てる', 'ストレッチゾーンにとどまる', 'すぐにフィードバックを得る', '繰り返し、全体に戻す'];
  var dpRule = function (a, n) { range(5).forEach(function (k) { if (k < n) a.show('ll22-dp-r' + k); a.rm('ll22-dp-r' + k, 'll22-on'); }); if (n) a.add('ll22-dp-r' + (n - 1), 'll22-on'); };
  S.push({
    level: 'mid', id: 'deliberate-practice', title: '意図的練習', pillar: '練習の設計', file: 'deliberate-practice.md',
    tag: '熟達者は、ただ時間をかけるのではなく、明確な目標とすぐのフィードバックを使って<b>難しい部分</b>を意図的に練習することで上達します。',
    code: dpCode.join('\n'),
    html:
      I('ll22-dp-lbl', 20, 14, '<b>Kai のピアノ曲</b><small>16 小節 · 色 = 1 回の通し演奏でのミス</small>', { w: 450, cls: 'll22-rowl hidden' }) +
      range(16).map(function (k) {
        return I('ll22-dp-s' + k, 20 + k * 28, 58, '<small>' + (k + 1) + '</small><b id="ll22-dp-e' + k + '"></b>', { w: 26, h: 42, cls: 'll22-cell hidden' });
      }).join('') +
      I('ll22-dp-br', 20 + 8 * 28 - 4, 53, '', { w: 4 * 28 + 4, h: 52, cls: 'll22-bracket red hidden' }) +
      I('ll22-dp-brt', 20 + 8 * 28 - 30, 110, DP_HARD_N + ' / ' + DP_TOTAL + ' 個のミス · ' + DP_PCT + '%', { cls: 'll22-tag red hidden' }) +
      I('ll22-dp-chart', 20, 140, '<div class="hd" id="ll22-dp-ct">通し演奏ごとのミス</div>', { w: 450, h: 140, cls: 'card gray hidden' }) +
      range(5).map(function (k) {
        return I('ll22-dp-c' + k, dpCx(k), DP_BASE, '', { w: 40, h: 0, cls: 'll22-col gray hidden' }) +
          I('ll22-dp-l' + k, dpCx(k) - 20, DP_BASE + 4, '', { w: 80, cls: 'll22-coll hidden' });
      }).join('') +
      I('ll22-dp-plat', 330, 150, '停滞期', { cls: 'll22-tag gray hidden' }) +
      fig('ll22-dp-kai', 30, 292, 'Kai', '学習者', 'green hidden') +
      bub('ll22-dp-bk', 110, 300, 330, 'lf', 'green') +
      I('ll22-dp-rules', 490, 46, '<div class="hd">意図的練習</div>' + DP_RULES.map(function (r, k) {
        return '<div class="ll22-rule hidden" id="ll22-dp-r' + k + '"><i>' + (k + 1) + '</i><span>' + r + '</span></div>';
      }).join(''), { w: 290, cls: 'card green hidden' }) +
      I('ll22-dp-goal', 490, 270, '<div class="hd">具体的な目標</div>' +
        '<div class="ll22-xrow red">✗ 「もっと練習する」</div>' +
        '<div class="ll22-xrow green">✓ 9–12 小節 · 3 回ノーミス · ' + DP_FOCUS[0][0] + '% の速さ</div>', { w: 290, cls: 'card blue hidden' }) +
      I('ll22-dp-zone', 490, 270, '<div class="hd">3 つのゾーン</div><div class="ll22-zones">' +
        '<div class="green"><b>コンフォート</b><span>1–8 小節、フルスピード</span></div>' +
        '<div class="amber ll22-on"><b>ストレッチ</b><span>9–12 小節 · ' + DP_FOCUS[0][0] + '%</span></div>' +
        '<div class="red"><b>パニック</b><span>9–12 小節、フルスピード</span></div></div>', { w: 290, cls: 'card amber hidden' }) +
      I('ll22-dp-fb', 490, 270, '<div class="hd">すぐのフィードバック</div><div class="ll22-chips">' +
        '<span class="chip purple">先生</span><span class="chip purple">録音</span>' +
        '<span class="chip purple">メトロノーム</span><span class="chip purple">解答</span></div>', { w: 290, cls: 'card purple hidden' }) +
      I('ll22-dp-res', 490, 270, '<div class="hd">曲全体、フルスピード</div>' +
        '<div class="ll22-big"><span class="ll22-neg">' + DP_BEFORE + '</span><b>→</b><span class="ll22-pos">' + DP_FINAL + '</span><small>ミス · −' + DP_CUT + '%</small></div>',
        { w: 290, cls: 'card green hidden' }) +
      I('ll22-dp-rest', 490, 270, '<div class="hd">量より質</div><div class="ll22-chips">' +
        '<span class="chip blue">短く集中したセッション</span><span class="chip blue">休憩</span>' +
        '<span class="chip blue">睡眠</span><span class="chip blue">明日また取り組む</span></div>', { w: 290, cls: 'card blue hidden' }) +
      moral('ll22-dp-moral', '難しい部分を、意図的に、フィードバックを受けて練習する'),
    steps: [
      { line: dpAt('# 意図的練習', '（K. Anders Ericsson', '時間を増やすだけでなく'), say: 'Kai は 16 小節のピアノ曲を練習しています。<b>Anders Ericsson</b> の研究によると、熟達者が上達するのは練習の長さだけでなく、<b>どう</b>練習するかによるものです。', run: function (a) {
        a.show('ll22-dp-lbl ll22-dp-kai ' + ids('ll22-dp-s', 16)); dpClear(a);
        talk(a, 'll22-dp-bk', '「とにかく毎日 1 時間練習しよう！」');
      }, wait: 3400 },
      { line: dpAt('# なんとなくの練習', '- 最初から最後まで', '- 同じミス', '- 上達が止まる'), say: 'Kai は曲全体を最初から最後まで何度も弾きます。<b>同じミス</b>が繰り返され、上達が止まります。停滞期（プラトー）です。', run: function (a) {
        a.show('ll22-dp-chart'); a.set('ll22-dp-ct', '通し演奏ごとのミス');
        dpStrip(a, DP_ERR); dpCols(a, DP_NAIVE, range(5).map(function (k) { return '通し ' + (k + 1); }), 'gray', DP_PX);
        a.later(800, function () { a.show('ll22-dp-plat'); });
        mood(a, 'll22-dp-kai', 'sad'); talk(a, 'll22-dp-bk', '「5 回通しても…まだ ' + DP_BEFORE + ' 個のミス。」');
      }, wait: 3800 },
      { line: dpAt('# 1. 弱点を見つける', '- 測定', '- 9–12 小節に'), say: 'ルール 1：ミスがどこで起きるかを<b>測定</b>します。9–12 小節に ' + DP_HARD_N + ' / ' + DP_TOTAL + ' 個のミスがあります（' + DP_PCT + '%).', run: function (a) {
        a.show('ll22-dp-br ll22-dp-brt ll22-dp-rules'); a.flash('ll22-dp-br'); dpRule(a, 1); mood(a, 'll22-dp-kai', null);
        talk(a, 'll22-dp-bk', '「問題は 9 小節目から 12 小節目なんだ。」');
      }, wait: 3400 },
      { line: dpAt('# 2. 具体的な目標を立てる', '3 回連続ノーミス'), say: 'ルール 2：<b>具体的な</b>目標を立てます。「もっと練習する」ではなく、「9–12 小節を 60% の速さで、3 回連続ノーミス」です。', run: function (a) {
        dpRule(a, 2); only(a, DP_PANELS, 'll22-dp-goal');
        talk(a, 'll22-dp-bk', '「目標が明確だから、達成したらすぐわかる。」');
      }, wait: 3400 },
      { line: dpAt('# 3. ストレッチゾーンにとどまる', '- コンフォート：', '- ストレッチ：', '- パニック：'), say: 'ルール 3：<b>ストレッチ</b>ゾーンで練習します。簡単な小節からはほとんど学べず、難しい小節をフルスピードで弾くとパニックになります。難しい小節をゆっくり弾くのがちょうど良いのです。', run: function (a) {
        dpRule(a, 3); only(a, DP_PANELS, 'll22-dp-zone');
        talk(a, 'll22-dp-bk', '「正確に弾けるくらい遅く、成長できるくらい難しく。」');
      }, wait: 3800 },
      { line: dpAt('# 4. すぐにフィードバックを得る', '- 先生、録音'), say: 'ルール 4：<b>すぐのフィードバック</b>。先生、録音、メトロノームが、何が悪かったかをすぐに正確に示してくれます。', run: function (a) {
        dpRule(a, 4); only(a, DP_PANELS, 'll22-dp-fb');
        talk(a, 'll22-dp-bk', '「録音を聞くと、10 小節目で走っている。」');
      }, wait: 3400 },
      { line: dpAt('# 5. 繰り返し', '- 速さを'), say: 'ルール 5：難しい部分を繰り返し、<b>速さを段階的に上げます</b>。9–12 小節のミスの推移： ' + DP_FOCUS[0][1] + ' → ' + DP_FOCUS[4][1] + '.', run: function (a) {
        dpRule(a, 5); only(a, DP_PANELS, null); a.hide('ll22-dp-plat ll22-dp-fb');
        a.set('ll22-dp-ct', '9–12 小節のミス · セッションごと');
        dpCols(a, DP_FOCUS.map(function (f) { return f[1]; }), DP_FOCUS.map(function (f) { return f[0] + '% の速さ'; }), 'green', DP_PX * 2.5);
        mood(a, 'll22-dp-kai', 'hap'); talk(a, 'll22-dp-bk', '「毎日速くなっても、ノーミスのまま。」');
      }, wait: 3800 },
      { line: dpAt('- 曲全体をもう一度弾く'), say: 'それから Kai は<b>全体に戻し</b>、曲全体をフルスピードで弾きます。ミスは ' + DP_FINAL + ' 個。以前のミス数は ' + DP_BEFORE + '.', run: function (a) {
        a.hide('ll22-dp-br ll22-dp-brt'); dpStrip(a, DP_AFTER); only(a, DP_PANELS, 'll22-dp-res');
        talk(a, 'll22-dp-bk', '「曲全体でミスはたった ' + DP_FINAL + ' 個！」');
      }, wait: 3600 },
      { line: dpAt('# 量より質', '- 完全な集中は疲れる', '- 休息と睡眠'), say: '完全な集中は<b>疲れます</b>。休憩をはさんだ短いセッションと、休息・睡眠のほうが、気が散った長時間の練習に勝ります。', run: function (a) {
        only(a, DP_PANELS, 'll22-dp-rest'); talk(a, 'll22-dp-bk', '「時間を増やすより、時間の質を上げる。」');
      }, wait: 3400 },
      { say: '<b>難しい部分</b>を、意図的に、<b>フィードバック</b>を受けて練習しましょう。', run: function (a) {
        a.show('ll22-dp-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Chunking & Mental Models ======================= */
  var chCode = [
    '# チャンキングとメンタルモデル',
    'ワーキングメモリは小さい：約 4 チャンク',
    '（Cowan, 2001。Miller の「7 ± 2」は初期の推定）',
    '',
    '# バラバラの文字はあふれる',
    'S U N C A T D O G R E D',
    '- 12 個のバラバラな項目：ほとんどがこぼれる',
    '',
    '# チャンクにまとめる',
    'SUN · CAT · DOG · RED',
    '- 同じ 12 文字が、たった 4 チャンクに',
    '',
    '# 漢字もチャンク',
    '語 = 言 + 五 + 口（14 画 → 3 パーツ）',
    '休 = 亻 人 + 木 木：「休む」',
    '- ストーリーがパーツをつなぐ',
    '',
    '# 熟達者はチャンクで見る',
    '- チェスの名人は実戦の局面をよく覚えている',
    '- ランダムな盤面：初心者とほぼ変わらない',
    '- （Chase & Simon, 1973）',
    '',
    '# チャンクを作る',
    '1. 集中：1 つの考えに絞る',
    '2. 理解：核心、なぜうまくいくのか',
    '3. 文脈の中で練習：いつ使うのか',
    '',
    '# チャンクをつなげてメンタルモデルに',
    '氵 = 水 → 海（うみ）· 泳（およぐ）· 池（いけ）',
    '- モデルがあれば新しいものも推測できる'
  ];
  var chAt = finder(chCode, 'chunking');
  var CH_SLOTS = 4, CH_LET = 'SUNCATDOGRED', CH_WORDS = ['SUN', 'CAT', 'DOG', 'RED'];
  var CH_GO = [['言', 7], ['五', 4], ['口', 3]], CH_REST = [['亻', 2, '人'], ['木', 4, '木']];
  /* approximate pieces recalled after a 5-second look (pattern after Chase & Simon, 1973) */
  var CH_CHESS = [['名人 · 実戦', 16, 'green'], ['初心者 · 実戦', 4, 'gray'], ['名人 · ランダム', 3, 'green'], ['初心者 · ランダム', 3, 'gray']];
  var chStrokes = function (p) { return sum(p.map(function (x) { return x[1]; })); };
  if (CH_LET.length !== 12 || CH_WORDS.join('') !== CH_LET || CH_WORDS.length > CH_SLOTS ||
      chStrokes(CH_GO) !== 14 || chStrokes(CH_REST) !== 6 || CH_CHESS[0][1] !== 4 * CH_CHESS[1][1]) throw new Error('chunking: data');
  var CH_DROP = CH_LET.length - CH_SLOTS;
  var slotX = function (k) { return 24 + k * 112; };
  var letX = function (k) { return 24 + k * 37; };
  var grpX = function (k) { return slotX(Math.floor(k / 3)) + 1 + (k % 3) * 34; };
  var chSlots = function (a, arr, t) {
    range(CH_SLOTS).forEach(function (k) { var v = arr[k] || ''; a.text('ll22-ch-s' + k, v); tone(a, 'll22-ch-s' + k, v ? t : null); });
  };
  var CH_PANELS = ['ll22-ch-cnt', 'll22-ch-kan', 'll22-ch-chess', 'll22-ch-build', 'll22-ch-model'];
  var kanRow = function (id, big, parts, note) {
    return '<div class="ll22-kan" id="' + id + '"><b class="ll22-jp">' + big + '</b><span>=</span>' +
      parts.map(function (p) { return '<i class="ll22-jp">' + p[0] + '</i>'; }).join('<span>+</span>') +
      '<small>' + note + '</small></div>';
  };
  S.push({
    level: 'mid', id: 'chunking', title: 'チャンキングとメンタルモデル', pillar: '記憶', file: 'chunking.md',
    tag: 'ワーキングメモリが保持できる項目はわずかです。意味のある<b>チャンク</b>にまとめ、チャンクをつなげて<b>モデル</b>にすれば、はるかに多くを保持できます。',
    code: chCode.join('\n'),
    html:
      I('ll22-ch-lbl', 24, 14, '<b>ワーキングメモリ</b><small>約 ' + CH_SLOTS + ' 枠</small>', { w: 440, cls: 'll22-rowl hidden' }) +
      range(CH_SLOTS).map(function (k) { return I('ll22-ch-s' + k, slotX(k), 46, '', { w: 100, h: 62, cls: 'll22-slot hidden' }); }).join('') +
      I('ll22-ch-inl', 24, 126, '<b>入ってくる情報</b><small>覚えるもの</small>', { w: 440, cls: 'll22-rowl hidden' }) +
      CH_LET.split('').map(function (c, k) { return I('ll22-ch-t' + k, letX(k), 152, '<b>' + c + '</b>', { w: 30, h: 36, cls: 'll22-tile gray hidden' }); }).join('') +
      I('ll22-ch-drop', 200, 196, CH_DROP + ' 個がこぼれる', { cls: 'll22-tag red hidden' }) +
      I('ll22-ch-big', 24, 136, '', { w: 440, cls: 'll22-bigk hidden' }) +
      fig('ll22-ch-aki', 30, 288, 'Aki', 'JLPT 学習者', 'purple hidden') +
      bub('ll22-ch-ba', 110, 296, 340, 'lf', 'purple') +
      I('ll22-ch-cnt', 490, 46, '<div class="hd">同じ文字、少ない項目</div>' +
        '<div class="ll22-flow red" id="ll22-ch-c0"><i>そのまま</i><span>' + CH_LET.length + ' 項目 → ' + CH_DROP + ' 個が失われる</span></div>' +
        '<div class="ll22-flow green hidden" id="ll22-ch-c1"><i>チャンク化</i><span>' + CH_WORDS.length + ' チャンク → すべて収まる ✓</span></div>',
        { w: 290, cls: 'card blue hidden' }) +
      I('ll22-ch-kan', 490, 46, '<div class="hd">チャンクとしての漢字</div>' +
        kanRow('ll22-ch-k0', '語', CH_GO, chStrokes(CH_GO) + ' 画 → ' + CH_GO.length + ' パーツ · 「言語」') +
        kanRow('ll22-ch-k1', '休', CH_REST, '人 + 木 → 「休む」'),
        { w: 290, cls: 'card purple hidden' }) +
      I('ll22-ch-chess', 490, 46, '<div class="hd">思い出せた駒の数</div><div class="ll22-sub">5 秒見た後（概数）</div>' +
        CH_CHESS.map(function (c, k) {
          return '<div class="ll22-brow ' + c[2] + '"><i>' + c[0] + '</i><span class="ll22-track"><span class="ll22-fill" id="ll22-ch-f' + k + '"></span></span><b>' + c[1] + '</b></div>';
        }).join(''), { w: 290, cls: 'card green hidden' }) +
      I('ll22-ch-build', 490, 46, '<div class="hd">チャンクを作る</div>' +
        ['1 つの考えに集中', 'なぜうまくいくかを理解', '文脈の中で練習', '後で思い出す'].map(function (r, k) {
          return '<div class="ll22-rule"><i>' + (k + 1) + '</i><span>' + r + '</span></div>';
        }).join(''), { w: 290, cls: 'card amber hidden' }) +
      I('ll22-ch-model', 490, 46, '<div class="hd">小さなメンタルモデル</div>' +
        '<div class="ll22-root"><b class="ll22-jp">氵</b><small>水</small></div>' +
        '<div class="ll22-kids">' + [['海', '海'], ['泳', '泳ぐ'], ['池', '池']].map(function (k) {
          return '<div><b class="ll22-jp">' + k[0] + '</b><small>' + k[1] + '</small></div>';
        }).join('') + '</div>' +
        '<div class="ll22-guess hidden" id="ll22-ch-g"><b class="ll22-jp">湖</b><span>初見！氵がある → 水… <b>みずうみ</b> ✓</span></div>',
        { w: 290, cls: 'card blue hidden' }) +
      moral('ll22-ch-moral', 'まとめる、意味を与える、つなげる'),
    steps: [
      { line: chAt('# チャンキング', 'ワーキングメモリは小さい', '（Cowan'), say: '<b>ワーキングメモリ</b>は心の作業台で、とても小さなものです。一度に保持できるのは約 ' + CH_SLOTS + ' チャンクだけです。', run: function (a) {
        a.show('ll22-ch-lbl ll22-ch-aki ' + ids('ll22-ch-s', CH_SLOTS)); chSlots(a, [], null);
        talk(a, 'll22-ch-ba', '「4 枠だけ？ 少ないなあ。」');
      }, wait: 3200 },
      { line: chAt('# バラバラの文字はあふれる', 'S U N C A T', '- 12 個のバラバラな項目'), say: 'Aki は 12 個の<b>バラバラな</b>文字を覚えようとします。最初の 4 つは収まりますが、残りの ' + CH_DROP + ' 個はこぼれ落ちます。', run: function (a) {
        a.show('ll22-ch-inl');
        range(12).forEach(function (k) {
          a.later(60 * k, function () { a.show('ll22-ch-t' + k); a.move('ll22-ch-t' + k, letX(k), 152); tone(a, 'll22-ch-t' + k, k < CH_SLOTS ? 'blue' : 'red'); if (k >= CH_SLOTS) a.add('ll22-ch-t' + k, 'll22-drop'); });
        });
        chSlots(a, CH_LET.slice(0, CH_SLOTS).split(''), 'blue');
        a.show('ll22-ch-drop'); only(a, CH_PANELS, 'll22-ch-cnt'); a.hide('ll22-ch-c1');
        mood(a, 'll22-ch-aki', 'sad'); talk(a, 'll22-ch-ba', '「S、U、N、C…次は何だっけ？」');
      }, wait: 3600 },
      { line: chAt('# チャンクにまとめる', 'SUN · CAT', '- 同じ 12 文字'), say: 'では、同じ文字を<b>単語</b>にまとめます：SUN、CAT、DOG、RED。12 文字が ' + CH_WORDS.length + ' チャンクになり、すべて収まります。', run: function (a) {
        a.hide('ll22-ch-drop');
        range(12).forEach(function (k) { a.rm('ll22-ch-t' + k, 'll22-drop'); tone(a, 'll22-ch-t' + k, 'green'); a.move('ll22-ch-t' + k, grpX(k), 152); });
        chSlots(a, CH_WORDS, 'green'); a.show('ll22-ch-c1'); a.flash('ll22-ch-c1');
        mood(a, 'll22-ch-aki', 'hap'); talk(a, 'll22-ch-ba', '「SUN CAT DOG RED。簡単！」');
      }, wait: 3600 },
      { line: chAt('# 漢字もチャンク', '語 = 言'), say: '漢字も同じです。語は ' + chStrokes(CH_GO) + ' 画ありますが、パーツを知っていれば、たった <b>' + CH_GO.length + ' チャンク</b>です：言 + 五 + 口。', run: function (a) {
        a.hide('ll22-ch-inl ' + ids('ll22-ch-t', 12));
        a.show('ll22-ch-big'); a.text('ll22-ch-big', '<b class="ll22-jp">語</b><span>' + chStrokes(CH_GO) + ' 画 → ' + CH_GO.length + ' チャンク</span>');
        chSlots(a, CH_GO.map(function (p) { return p[0]; }), 'purple');
        only(a, CH_PANELS, 'll22-ch-kan'); a.hide('ll22-ch-k1');
        mood(a, 'll22-ch-aki', null); talk(a, 'll22-ch-ba', '“' + chStrokes(CH_GO) + ' 画？ 覚えるのは ' + CH_GO.length + ' パーツだけ。”');
      }, wait: 3600 },
      { line: chAt('休 = 亻', '- ストーリーが'), say: 'ちょっとした<b>ストーリー</b>がパーツをつなぎます。休は人（亻）が木（木）にもたれている形なので、「休む」という意味です。', run: function (a) {
        a.text('ll22-ch-big', '<b class="ll22-jp">休</b><span>' + chStrokes(CH_REST) + ' 画 → ' + CH_REST.length + ' チャンク + ストーリー</span>');
        chSlots(a, CH_REST.map(function (p) { return p[0] + '<small>' + p[2] + '</small>'; }), 'purple');
        a.show('ll22-ch-k1'); a.flash('ll22-ch-k1');
        mood(a, 'll22-ch-aki', 'hap'); talk(a, 'll22-ch-ba', '「木のそばで休む人。これなら忘れない。」');
      }, wait: 3600 },
      { line: chAt('# 熟達者はチャンクで見る', '- チェスの名人', '- ランダムな盤面', '（Chase & Simon'), say: 'チェスの名人は、<b>実戦</b>の局面を初心者よりはるかによく覚えています。しかし<b>ランダム</b>な盤面では、その差はほとんど消えます。名人は記憶の容量が大きいのではなく、チャンクが大きいのです。', run: function (a) {
        a.hide('ll22-ch-big'); chSlots(a, [], null);
        only(a, CH_PANELS, 'll22-ch-chess');
        CH_CHESS.forEach(function (c, k) { a.later(200 * k, function () { a.css('ll22-ch-f' + k, 'width', (c[1] / 20 * 100) + '%'); }); });
        mood(a, 'll22-ch-aki', null); talk(a, 'll22-ch-ba', '「熟達者は枠が多いんじゃなくて、チャンクが大きいんだ。」');
      }, wait: 4000 },
      { line: chAt('# チャンクを作る', '1. 集中', '2. 理解', '3. 文脈の中で練習'), say: 'チャンクを作るには、1 つの考えに<b>集中</b>し、なぜうまくいくのかを<b>理解</b>し、文脈の中で<b>練習</b>します。定着させるために、後で思い出しましょう。', run: function (a) {
        only(a, CH_PANELS, 'll22-ch-build'); talk(a, 'll22-ch-ba', '「集中して、理解して、使って、思い出す。」');
      }, wait: 3600 },
      { line: chAt('# チャンクをつなげて', '氵 = 水', '- モデルがあれば'), say: 'チャンクをつなげて<b>メンタルモデル</b>にします。氵が水を意味すると知っていれば、海・泳・池の意味がわかり、Aki は新しい漢字 湖（みずうみ）も<b>推測</b>できます。', run: function (a) {
        only(a, CH_PANELS, 'll22-ch-model'); chSlots(a, ['氵<small>水</small>'], 'blue');
        a.later(900, function () { a.show('ll22-ch-g'); a.flash('ll22-ch-g'); });
        mood(a, 'll22-ch-aki', 'hap'); talk(a, 'll22-ch-ba', '「湖には氵がある…だから水に関係する。みずうみかな？」');
      }, wait: 4000 },
      { say: 'まとめて、<b>意味</b>を与えて、つなげましょう。', run: function (a) {
        a.show('ll22-ch-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'interleaving': {
      facts: [
        ['ブロック練習', '1 種類の問題をすべて解いてから、次の種類へ進む（AAA BBB CCC）'],
        ['交互練習（インターリービング）', '1 回のセッションで種類を混ぜる（ABC BAC…）。そのため、まず各問題がどの種類かを見抜く必要がある'],
        ['識別', '最大の効果：解き方の使い方だけでなく、<b>どの</b>解き方が合うかを学べる'],
        ['エビデンス', '教室での数学の研究（例：Rohrer &amp; Taylor, 2007）や画風の研究（Kornell &amp; Bjork, 2008）で、後のテストでは混合練習がブロック練習を上回った'],
        ['望ましい困難', '練習中の苦労のうち、長期的な学習を高めるものを指す Robert Bjork の用語'],
        ['多様な練習', '数字・言い回し・状況・形式を変え、スキルが新しい状況にも応用できるようにすること']
      ],
      pitfalls: [
        '練習がスムーズに感じるかどうかで方法を判断する。',
        '一度も見たことのないトピックを混ぜる。まず基本を学ぶ。',
        '無関係な科目同士だけを混ぜる。最も効果が大きいのは、混同しやすい種類同士を混ぜたとき。',
        '混合練習中に点数が下がってあきらめる。その低下は想定内。'
      ],
      uses: [
        '数学や物理の問題集：章をまたいで混ぜる。',
        '語学学習：似ている文法事項を混ぜる（例：は vs が、に vs で）。',
        'スポーツや音楽：ショット、距離、テンポ、曲を変える。',
        'コーディング：同じ型の kata を 10 問ではなく、違うパターンの kata を混ぜる。'
      ],
      interview: [
        { q: 'インターリービングは手応えが悪いのに効果が高いことが多いのはなぜですか？', a: '各問題で正しい解き方を思い出して選ぶ必要があり、労力がかかるため練習の点数は下がります。その労力が問題の種類を見分けるスキルを育て、後の混合テストで効果が表れます。' },
        { q: 'それでもブロック練習を使うのはどんなときですか？', a: 'スキルがまったく新しいときです。短いブロック練習で基本の手順をつかみます。その後は、すぐに以前の内容と混ぜる練習に移ります。' }
      ]
    },
    'deliberate-practice': {
      facts: [
        ['意図的練習', 'K. Anders Ericsson の用語：能力の限界ぎりぎりで、特定の弱点に集中し、フィードバックを受けながら行う練習。通常は先生やコーチが設計する'],
        ['目的のある練習', 'コーチなしで行う同じ考え方：具体的な目標、集中、フィードバック、コンフォートゾーンから出ること（Ericsson &amp; Pool, <i>Peak</i>, 2016）'],
        ['停滞期（プラトー）', 'すでにできることを繰り返しても、伸びなくなる状態'],
        ['ストレッチゾーン', '難しいが、やればできる領域。コンフォートからはほとんど学べず、パニックでは手に負えない'],
        ['制限', 'Ericsson による 1993 年のバイオリン奏者の研究では、トップの学生でも意図的練習が 1 日約 4 時間を超えることはまれだった'],
        ['「1 万時間」', 'よく知られた単純化。必要な時間は分野や人によって大きく異なり、最も重要なのは練習の質']
      ],
      pitfalls: [
        '上達を測らずに、時間だけを数える。',
        'すでに楽しめて、できる部分ばかり弾く。',
        '速すぎるテンポで練習し、ミスが定着するまで繰り返す。',
        'フィードバックがない。見えないものは直せない。',
        '疲れ切っているのに続ける。集中力が落ち、ミスが増える。'
      ],
      uses: [
        '音楽やスポーツ：難しいパッセージや動きを切り出し、ゆっくり練習する。',
        '語学：難しい 1 文を、すらすら言えるまでシャドーイングする。',
        'プレゼンテーション：通し練習を録画し、最も弱い 1 分を直す。',
        'コーディング：1 つのスキルに絞って kata をやり直し、模範解答と比べる。'
      ],
      interview: [
        { q: '意図的練習は、単に練習量を増やすこととどう違いますか？', a: '明確で測定可能な目標を持って特定の弱点を狙い、今の能力を少しだけ超えるレベルにとどまり、すぐのフィードバックを使い、完全に集中して繰り返します。楽な反復の時間を増やしても、停滞期に陥ることが多いです。' },
        { q: 'タイピングを上達させるために 1 日 30 分あります。どう使いますか？', a: 'まず測定します（速度、正確さ、どのキーや単語でミスするか）。最も苦手な文字の組み合わせを、正確さ重視でゆっくり反復し、ツールのフィードバックで確認しながら徐々に速度を上げます。最後に短い総合テストで進捗を記録します。' }
      ]
    },
    'chunking': {
      facts: [
        ['ワーキングメモリ', '今考えていることを置いておく、小さな心の作業スペース'],
        ['容量', 'ほとんどの大人で約 4 チャンク（Cowan, 2001）。George Miller による 1956 年の「7 ± 2」はそれ以前の推定'],
        ['チャンク', '意味で結びついた項目のまとまりで、1 つの単位として扱われるもの。単語、漢字の部首、チェスのパターンなど'],
        ['Chase &amp; Simon（1973）', 'チェスの名人は実戦の局面を初心者よりはるかによく覚えていたが、ランダムな盤面ではその優位がほぼ消えた'],
        ['メンタルモデル', '物事の仕組みを説明し、新しいケースを予測できるようにする、つながったチャンクの集まり'],
        ['長期記憶', 'チャンクはそこに保存される。ワーキングメモリは各チャンクへの「ポインタ」を保持するだけ']
      ],
      pitfalls: [
        '理解せずにバラバラに暗記する。チャンクとしてまとまらない。',
        '一度読んだだけでチャンクができたと思い込む。確かめるには自分をテストする。',
        'ワーキングメモリに詰め込みすぎる。長いリストや、一度に多くの新しい用語。',
        '1 つのメンタルモデルを何にでも当てはめる。モデルは地図であって、土地そのものではない。'
      ],
      uses: [
        '漢字：部首とその意味を覚え、それから漢字全体をパーツ + ストーリーで覚える。',
        '電話番号やコード：グループに分ける（090-1234-5678）。',
        'プログラミング：パターン（リストのループ、filter、map）を 1 つの単位として覚える。',
        '教えるとき：一度に 3〜4 個の考えを示し、それぞれを既知のことと結びつける。'
      ],
      interview: [
        { q: '熟達者が初心者よりはるかに多くの情報を扱えるのはなぜですか？', a: 'ワーキングメモリが大きいからではありません。長期記憶に意味のある大きなチャンクをたくさん持っているので、複雑な状況でも少ない枠に収まるのです。' },
        { q: '新しいチームメンバーが大きなコードベースを早く理解できるよう、どう手助けしますか？', a: 'まずメンタルモデル（主要な構成要素とデータの流れ）を伝え、次に領域ごとにチャンク化し、重要なパターンの背景にある理由を説明し、各領域で小さなタスクを使って練習してもらいます。' }
      ]
    }
  });
})();
