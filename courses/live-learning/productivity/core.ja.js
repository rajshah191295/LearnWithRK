/* Productivity & Habits track — Foundations lessons (level 'core'): the habit loop, prioritising
 * (Eisenhower matrix) and time-blocking. Stage is 800 x 450 px; the right-hand panel is a NOTES panel
 * (lang: 'notes'). Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: core.css (pd1-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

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
  var FIG = '<svg class="pd1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pd1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="pd1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pd1-eye" cx="27" cy="18.5" r="1.8"/><circle class="pd1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pd1-mo pd1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pd1-mo pd1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pd1-mo pd1-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'pd1-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'pd1-hap pd1-sad'); if (m) a.add(id, 'pd1-' + m); };

  var S = [];

  /* ======================= 1. The Habit Loop ======================= */
  var hlCode = [
    '# 習慣ループ',
    '習慣：脳が自動で実行する行動',
    '  automatically in a familiar context',
    '1. きっかけ（cue）：引き金',
    '2. ルーチン（routine）：行動',
    '3. 報酬（reward）：見返り',
    '（ループを回すたびに結びつきが強まる）',
    '',
    '# きっかけを見つける（よくある 5 種類）',
    '- 時間 · 場所 · 感情',
    '- 他の人 · 直前の行動',
    '',
    '# 習慣を変える',
    '- きっかけと報酬はそのまま',
    '- ルーチンをより良いものに置き換える',
    '',
    '# 新しい習慣をつくる',
    '- 既存の習慣に結びつける：「___ したら、___ する」',
    '- 小さく始める：2 分以内',
    '- 簡単にする：事前に準備しておく',
    '- 古い習慣は難しくする：摩擦を加える',
    '- すぐにご褒美を与える',
    '',
    '# 定着にかかる期間',
    '- ある研究（Lally et al., 2010）：18–254 日',
    '- 中央値は約 66 日で自動的に感じられるように',
    '- 1 日抜けても進歩は失われなかった',
    '- 1 日休んだら、翌日また始める'
  ];
  var hlAt = finder(hlCode, 'habit-loop');
  /* Lally et al. (2010): 96 people, days until a new habit felt automatic */
  var LALLY = { lo: 18, med: 66, hi: 254, n: 96 }, AX = 260;
  var TRACK = [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1];
  var DONE = TRACK.reduce(function (s, v) { return s + v; }, 0);
  if (!(LALLY.lo < LALLY.med && LALLY.med < LALLY.hi && LALLY.hi <= AX) || TRACK.length !== 14 || DONE !== 13) throw new Error('habit-loop: data');
  var pct = function (v) { return (v / AX * 100).toFixed(1) + '%'; };
  var CUES = ['時間', '場所', '気分', '周りの人', '直前の行動'], KEN_CUES = [0, 1, 4];
  var NODE = [['1 · きっかけ', '引き金', 'blue', 150, 46], ['2 · ルーチン', '行動', 'amber', 290, 268], ['3 · 報酬', '見返り', 'green', 10, 268]];
  var node = function (a, k, txt) { a.set('pd1-hl-n' + k + 't', txt); };
  var focus = function (a, k) { a.rm('pd1-hl-n0 pd1-hl-n1 pd1-hl-n2', 'glow'); if (k >= 0) a.add('pd1-hl-n' + k, 'glow'); };
  var row = function (a, k, txt, t) { a.show('pd1-hl-r' + k); a.set('pd1-hl-c' + k, txt); if (t) tone(a, 'pd1-hl-r' + k, t); };
  S.push({
    level: 'core', id: 'habit-loop', title: '習慣のループ', pillar: '習慣', file: 'habit-loop.md',
    tag: 'どの習慣もループで動きます：<b>きっかけ</b>、<b>ルーチン</b>、<b>報酬</b>。きっかけと報酬はそのままに、ルーチンを置き換えます。',
    code: hlCode.join('\n'),
    html: svg(
      wire('pd1-hl-w0', 'M 302 84 Q 378 120 372 262', { cls: 'pd1-arw blue' }) +
      wire('pd1-hl-w1', 'M 286 312 L 166 312', { cls: 'pd1-arw amber' }) +
      wire('pd1-hl-w2', 'M 80 262 Q 76 120 146 84', { cls: 'pd1-arw green' })) +
      NODE.map(function (n, k) {
        return I('pd1-hl-n' + k, n[3], n[4], '<i>' + n[0] + '</i><b id="pd1-hl-n' + k + 't">' + n[1] + '</b>', { w: 150, cls: 'pd1-node ' + n[2] + ' hidden' });
      }).join('') +
      fig('pd1-hl-ken', 193, 146, 'Ken', 'サポートリーダー', 'blue hidden') +
      I('pd1-hl-ph', 262, 170, 'スマホ', { cls: 'pd1-tag amber hidden' }) +
      I('pd1-hl-cnt', 150, 360, '', { w: 150, cls: 'pd1-tag gray hidden' }) +
      I('pd1-hl-card', 470, 46, '<div class="hd">Ken の 9:00 のループ</div>' +
        ['きっかけ', 'ルーチン', '報酬'].map(function (r, k) {
          return '<div class="pd1-row ' + NODE[k][2] + ' hidden" id="pd1-hl-r' + k + '"><i>' + r + '</i><span id="pd1-hl-c' + k + '">–</span></div>';
        }).join(''), { w: 310, cls: 'card gray hidden' }) +
      I('pd1-hl-cues', 470, 196, '<div class="hd">よくある 5 種類のきっかけ</div><div class="row">' +
        CUES.map(function (c, k) { return '<span class="chip gray" id="pd1-hl-q' + k + '">' + c + '</span>'; }).join('') + '</div>',
        { w: 310, cls: 'card blue hidden' }) +
      I('pd1-hl-stack', 470, 196, '<div class="hd">既存の習慣に結びつける</div>' +
        '<div class="pd1-sent"><b class="pd1-k blue">デスクに座った</b>ら、<br><b class="pd1-k green">今日のトップ 3 タスクを書き出す</b>。</div>',
        { w: 310, cls: 'card green hidden' }) +
      I('pd1-hl-tips', 470, 300, '<div class="row">' +
        '<span class="chip green">小さく：2 分</span><span class="chip blue">付箋を準備</span>' +
        '<span class="chip red">スマホは引き出しへ</span><span class="chip green">チェックを付ける ✓</span></div>', { w: 310, cls: 'hidden' }) +
      I('pd1-hl-chart', 470, 196, '<div class="hd">自動的に感じるまでどのくらい？</div>' +
        '<div class="pd1-trk">' + TRACK.map(function (v) { return '<span class="' + (v ? 'pd1-y' : 'pd1-n') + '"></span>'; }).join('') + '</div>' +
        '<div class="pd1-cap">Ken：<b>' + DONE + ' / ' + TRACK.length + '</b> 日 · 1 回の抜けは問題なし</div>' +
        '<div class="pd1-axis"><span class="pd1-rng" style="left:' + pct(LALLY.lo) + ';width:' + pct(LALLY.hi - LALLY.lo) + '"></span>' +
        '<span class="pd1-med" style="left:' + pct(LALLY.med) + '"></span></div>' +
        '<div class="pd1-axl"><span style="left:' + pct(LALLY.lo) + '">' + LALLY.lo + '</span>' +
        '<b style="left:' + pct(LALLY.med) + '">' + LALLY.med + ' 日（中央値）</b>' +
        '<span class="pd1-end" style="left:' + pct(LALLY.hi) + '">' + LALLY.hi + ' 日</span></div>' +
        '<div class="pd1-cap">' + LALLY.n + ' 人 · Lally et al., 2010</div>',
        { w: 310, cls: 'card purple hidden' }) +
      moral('pd1-hl-moral', 'きっかけを見つけ、ルーチンを置き換え、報酬は残し、繰り返す'),
    steps: [
      { line: hlAt('習慣：', '  automatically'), say: '<b>習慣</b>とは、慣れた状況で脳が自動操縦のように実行する行動です。どの習慣も同じループで動きます。', run: function (a) {
        a.show('pd1-hl-n0 pd1-hl-n1 pd1-hl-n2 pd1-hl-ken');
        ['pd1-hl-w0', 'pd1-hl-w1', 'pd1-hl-w2'].forEach(function (w, k) { a.later(k * 300, function () { a.draw(w); }); });
      }, wait: 3000 },
      { line: hlAt('1. きっかけ'), say: '9:00。Ken がデスクに座ります。その瞬間が<b>きっかけ</b>、つまりループを始める引き金です。', run: function (a) {
        a.show('pd1-hl-card'); focus(a, 0); node(a, 0, 'デスクに座る、9:00'); row(a, 0, 'デスクに座る、9:00');
      }, wait: 3000 },
      { line: hlAt('2. ルーチン'), say: 'Ken は何も考えずにスマホを手に取り、20 分間スクロールします。これが<b>ルーチン</b>です。', run: function (a) {
        focus(a, 1); node(a, 1, 'スマホをスクロール、20 分'); row(a, 1, 'スマホをスクロール、20 分');
        a.show('pd1-hl-ph'); a.flash('pd1-hl-ph');
      }, wait: 3000 },
      { line: hlAt('3. 報酬', '（ループを回すたびに'), say: '<b>報酬</b>：何か新しい情報と、大変な最初のタスクの前のひと休みです。ループを回すたびに結びつきが強まります。', run: function (a) {
        focus(a, 2); node(a, 2, 'ニュース + ちょっとした逃避'); row(a, 2, 'ニュース + ちょっとした逃避'); mood(a, 'pd1-hl-ken', 'hap');
        a.show('pd1-hl-cnt'); a.text('pd1-hl-cnt', 'ループ × 朝 200 回'); tone(a, 'pd1-hl-cnt', 'amber');
        a.add('pd1-hl-w0 pd1-hl-w1 pd1-hl-w2', 'pd1-thick');
      }, wait: 3400 },
      { line: hlAt('# きっかけを見つける', '- 時間 · 場所', '- 他の人'), say: '習慣を変えるには、まず<b>きっかけを見つけます</b>。ほとんどのきっかけは 5 種類のどれかです。Ken の場合は、時間、場所、そして直前の行動です。', run: function (a) {
        focus(a, 0); a.show('pd1-hl-cues');
        KEN_CUES.forEach(function (k, i) { a.later(300 + i * 300, function () { tone(a, 'pd1-hl-q' + k, 'blue'); a.flash('pd1-hl-q' + k); }); });
      }, wait: 3600 },
      { line: hlAt('- きっかけと報酬は', '- ルーチンを'), say: 'きっかけと報酬はそのままに、<b>ルーチンを置き換えます</b>。Ken は 9:00 に今日のトップ 3 タスクを書き出すようになりました。すぐに小さな達成感が得られ、そのあとコーヒーです。', run: function (a) {
        a.hide('pd1-hl-cues pd1-hl-ph'); focus(a, 1); mood(a, 'pd1-hl-ken', null);
        a.rm('pd1-hl-w0 pd1-hl-w1 pd1-hl-w2', 'pd1-thick');
        node(a, 1, 'トップ 3 タスクを書く'); tone(a, 'pd1-hl-n1', 'purple');
        row(a, 1, '<s>スマホをスクロール</s> → トップ 3 タスクを書く', 'purple');
        node(a, 2, '小さな達成 + コーヒー'); row(a, 2, '小さな達成 + コーヒー');
        a.text('pd1-hl-cnt', '新しいループ × 1'); tone(a, 'pd1-hl-cnt', 'purple');
      }, wait: 3800 },
      { line: hlAt('- 既存の習慣に結びつける'), say: '新しい習慣は、すでにしていることに<b>結びつけます</b>。「…したら、…する」というはっきりした文が効果的です。', run: function (a) {
        focus(a, -1); a.show('pd1-hl-stack'); a.flash('pd1-hl-stack');
      }, wait: 3200 },
      { line: hlAt('- 小さく始める', '- 簡単にする', '- 古い習慣は難しくする', '- すぐにご褒美'), say: '<b>小さく</b>始め、新しい習慣は<b>簡単に</b>、古い習慣は<b>難しく</b>します。スマホは引き出しへ。そして終わったらすぐにチェックを付けます。', run: function (a) {
        a.show('pd1-hl-tips'); a.flash('pd1-hl-tips'); mood(a, 'pd1-hl-ken', 'hap');
        a.text('pd1-hl-cnt', '新しいループ × 14'); tone(a, 'pd1-hl-cnt', 'green');
      }, wait: 3600 },
      { line: hlAt('# 定着にかかる期間', '- ある研究', '- 中央値は約 66', '- 1 日抜けても', '- 1 日休んだら'), say: 'どのくらいかかるのでしょうか？ ある研究では <b>18〜254</b> 日かかり、中央値は約 <b>66</b> 日でした。1 日抜けても進歩は失われませんでした。', run: function (a) {
        a.hide('pd1-hl-stack pd1-hl-tips'); a.show('pd1-hl-chart'); a.flash('pd1-hl-chart');
      }, wait: 4000 },
      { say: 'きっかけを見つけ、ルーチンを置き換え、報酬は残して、<b>繰り返します</b>。', run: function (a) {
        a.hide('pd1-hl-cnt'); a.show('pd1-hl-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Prioritising ======================= */
  var prCode = [
    '# 優先順位付け',
    '忙しいことと生産的であることは別物',
    '各タスクに 2 つの質問をする：',
    '  重要？（目標を前に進めるか）',
    '  緊急？（すぐに対応が必要か）',
    '',
    '# アイゼンハワー・マトリクス',
    '1. 実行：緊急 + 重要',
    '2. 予定に入れる：重要、緊急ではない',
    '3. 任せる・まとめる：緊急、重要ではない',
    '4. やめる：どちらでもない',
    '',
    '# 価値はどこにあるか',
    '- 第 2 象限があなたの未来をつくる：',
    '  計画、学習、人間関係',
    '- 時間を確保する。さもないと緊急の仕事に押しのけられる',
    '',
    '# 緊急性の罠',
    '- 緊急のタスクは重要に感じる',
    '  （「単なる緊急性効果」）',
    '- 自問する：1 日待ったらどうなる？',
    '',
    '# 今日',
    '- トップ 3 を選ぶ',
    '- 少なくとも 1 つは第 2 象限から',
    '（任せられない？ まとめる、小さくする、または相談する）'
  ];
  var prAt = finder(prCode, 'prioritising');
  /* [label, urgent, important] */
  var TASKS = [
    ['決済のバグ修正', 1, 1], ['17:00 締切のレポート', 1, 1], ['次の四半期の計画', 0, 1], ['SQL の学習', 0, 1],
    ['新入社員との 1:1', 0, 1], ['会議室の予約', 1, 0], ['「ちょっと質問いい？」の通知', 1, 0], ['古いフォルダの整理', 0, 0]
  ];
  var QD = [['1 · 今すぐ実行', '緊急 + 重要', 'red'], ['2 · 予定に入れる', '重要、緊急ではない', 'blue'],
    ['3 · 任せる / まとめる', '緊急、重要ではない', 'amber'], ['4 · やめる', 'どちらでもない', 'gray']];
  var quad = function (t) { return t[2] ? (t[1] ? 0 : 1) : (t[1] ? 2 : 3); };
  var QN = [0, 0, 0, 0], SLOT = TASKS.map(function (t) { var q = quad(t); return [q, QN[q]++]; });
  if (QN.join() !== '2,3,2,1' || TASKS.length !== 8) throw new Error('prioritising: data');
  var QX = function (q) { return 290 + (q % 2) * 237; }, QY = function (q) { return 70 + Math.floor(q / 2) * 152; };
  var place = function (a, q) {
    TASKS.forEach(function (t, k) {
      if (SLOT[k][0] !== q) return;
      a.add('pd1-pr-t' + k, 'pd1-gone');
      a.later(SLOT[k][1] * 300, function () { a.spawn('pd1-pr-k' + k, 'pd1-pr-t' + k); });
    });
    a.show('pd1-pr-n' + q); a.flash('pd1-pr-q' + q);
  };
  var PLAN = [[0, '1', 'red'], [1, '1', 'red'], [2, '2', 'blue']];
  S.push({
    level: 'core', id: 'prioritising', title: '優先順位付け（アイゼンハワー・マトリクス）', pillar: '集中', file: 'prioritising.md',
    tag: 'タスクを<b>重要度</b>と<b>緊急度</b>で分類します。実行する、予定に入れる、任せる、やめる。そして大切なことには時間を確保します。',
    code: prCode.join('\n'),
    html:
      I('pd1-pr-list', 20, 46, '<div class="hd">Mei の今日のタスク</div>' + TASKS.map(function (t, k) {
        return '<div class="pd1-li" id="pd1-pr-t' + k + '"><i>' + (k + 1) + '</i>' + t[0] + '</div>';
      }).join(''), { w: 226, cls: 'card gray hidden' }) +
      I('pd1-pr-plan', 20, 46, '<div class="hd">Mei の今日のトップ 3</div>' + PLAN.map(function (p, k) {
        return '<div class="pd1-li ' + p[2] + '"><i>' + (k + 1) + '</i>' + TASKS[p[0]][0] + '<em>Q' + p[1] + '</em></div>';
      }).join('') + '<div class="pd1-cap">Q2 のタスクを予約：<b>10:00–11:30</b></div>', { w: 226, cls: 'card green hidden' }) +
      I('pd1-pr-ax0', 290, 44, '緊急', { w: 233, cls: 'pd1-ax hidden' }) +
      I('pd1-pr-ax1', 527, 44, '緊急でない', { w: 233, cls: 'pd1-ax hidden' }) +
      I('pd1-pr-ay0', 260, 70, '<span>重要</span>', { w: 24, h: 148, cls: 'pd1-ay hidden' }) +
      I('pd1-pr-ay1', 260, 222, '<span>重要でない</span>', { w: 24, h: 148, cls: 'pd1-ay hidden' }) +
      QD.map(function (d, q) {
        return I('pd1-pr-q' + q, QX(q), QY(q), '<b>' + d[0] + '</b><small>' + d[1] + '</small>' +
          '<span class="pd1-qn hidden" id="pd1-pr-n' + q + '">' + QN[q] + '</span>', { w: 233, h: 148, cls: 'pd1-q ' + d[2] + ' hidden' });
      }).join('') +
      TASKS.map(function (t, k) {
        var q = SLOT[k][0];
        return I('pd1-pr-k' + k, QX(q) + 12, QY(q) + 50 + SLOT[k][1] * 31, t[0], { cls: 'pd1-tk ' + QD[q][2] + ' hidden' });
      }).join('') +
      I('pd1-pr-trap', 290, 378, '緊急のタスクは大声で叫び · 重要なタスクは静かに待つ', { w: 470, cls: 'pd1-tag red hidden' }) +
      moral('pd1-pr-moral', '緊急より重要を先に：大切なことに時間を確保する'),
    steps: [
      { line: prAt('# 優先順位付け', '忙しいことと'), say: 'Mei には <b>8 件のタスク</b>があり、時間は 1 日だけです。どれもが「今すぐ！」と叫んでいます。忙しいことと生産的であることは別物です。', run: function (a) {
        a.show('pd1-pr-list'); a.flash('pd1-pr-list');
      }, wait: 3000 },
      { line: prAt('2 つの質問をする', '  重要？', '  緊急？'), say: '2 つの質問をします。<b>重要か？</b> 自分の目標を前に進めるか。<b>緊急か？</b> すぐに対応が必要か。', run: function (a) {
        a.show('pd1-pr-ax0 pd1-pr-ax1 pd1-pr-ay0 pd1-pr-ay1');
      }, wait: 3200 },
      { line: prAt('# アイゼンハワー', '1. 実行', '2. 予定に入れる', '3. 任せる', '4. やめる'), say: '2 つの質問から 4 つの箱ができます。これが<b>アイゼンハワー・マトリクス</b>です。実行する、予定に入れる、任せる、やめる。', run: function (a) {
        QD.forEach(function (d, q) { a.later(q * 250, function () { a.show('pd1-pr-q' + q); }); });
      }, wait: 3200 },
      { line: prAt('1. 実行'), say: '緊急<b>かつ</b>重要：顧客の作業が止まっていて、レポートは今日が締切です。これらは今すぐ<b>実行</b>します。', run: function (a) {
        place(a, 0);
      }, wait: 3000 },
      { line: prAt('2. 予定に入れる', '- 第 2 象限が', '  計画、学習'), say: '重要だが緊急<b>ではない</b>：計画、学習、人との関係。今日やらなければならない理由がないので、<b>予定に入れます</b>。', run: function (a) {
        place(a, 1); a.add('pd1-pr-q1', 'glow');
      }, wait: 3400 },
      { line: prAt('3. 任せる'), say: '緊急だが <b>Mei の</b>目標にとっては重要でない：会議室の予約、「ちょっと質問いい？」の通知。これらは<b>任せる</b>か、まとめて処理します。', run: function (a) {
        a.rm('pd1-pr-q1', 'glow'); place(a, 2);
      }, wait: 3200 },
      { line: prAt('4. やめる'), say: '緊急でも重要でもない：古いフォルダの整理は後回しにできます。もしかするとずっと。<b>やめましょう</b>。', run: function (a) {
        place(a, 3);
      }, wait: 2800 },
      { line: prAt('# 緊急性の罠', '- 緊急のタスクは', '  （「単なる', '- 自問する'), say: '罠：緊急のタスクは重要に<b>感じられます</b>。研究ではこれを「単なる緊急性効果（mere urgency effect）」と呼びます。自問しましょう。これを 1 日待ったらどうなるか？', run: function (a) {
        a.show('pd1-pr-trap'); a.flash('pd1-pr-q2', 'shake'); a.add('pd1-pr-q1', 'glow');
      }, wait: 3600 },
      { line: prAt('- トップ 3 を選ぶ', '- 少なくとも', '- 時間を確保'), say: 'Mei は<b>トップ 3</b> を選びます。「今すぐ実行」から 2 つ、「予定に入れる」から 1 つ。後者には時間を予約します。', run: function (a) {
        a.hide('pd1-pr-list'); a.show('pd1-pr-plan'); a.flash('pd1-pr-plan');
      }, wait: 3400 },
      { line: prAt('（任せられない？'), say: '任せる相手がいない？ まとめる、小さくする、または相談しましょう。そして常に<b>重要</b>なことを緊急なことより先に。', run: function (a) {
        a.hide('pd1-pr-trap'); a.rm('pd1-pr-q1', 'glow'); a.show('pd1-pr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Time-Blocking ======================= */
  var tbCode = [
    '# タイムブロッキング',
    'To-Do リストは「何を」、カレンダーは「いつ」を示す',
    '重要なタスクごとに時間のブロックを割り当てる',
    '',
    '# 1. 固定の予定を先に置く',
    '- 会議、昼食、子どもの送り迎え…',
    '',
    '# 2. 最良の時間帯を最重要タスクに',
    '- 集中ブロック 1 つにタスク 1 つ、60–120 分',
    '- 多くの人は朝に最も集中できる。',
    '  find your own peak',
    '',
    '# 3. 見積もりに余裕を持たせる',
    '- 人はよく過小評価する（計画錯誤）',
    '- 各見積もりに 25–50% を上乗せ',
    '',
    '# 4. 浅い仕事はまとめて処理',
    '- メールとチャットは決めた 2–3 枠で',
    '',
    '# 5. バッファを残す',
    '- 予定外の仕事は必ず来る。見込んでおく',
    '- 来たらバッファを使う。',
    '  大きければ、その日の残りを計画し直す',
    '',
    '# 6. ブロックを守る',
    '- カレンダーは「予定あり」、通知はオフ',
    '',
    '# 7. 終業し、明日を計画する',
    '- 終わったことを確認し、残りは移す',
    '（計画は変わる。やめずに計画し直す）'
  ];
  var tbAt = finder(tbCode, 'time-blocking');
  var DAY0 = 540, DAY1 = 1020, PX = 0.7, TOP = 46; /* 9:00–17:00, 0.7 px per minute */
  /* [key, start, end, label, tone, kind] in minutes since midnight */
  var BL = [
    ['su', 540, 570, 'スタンドアップ', 'purple', 'fixed'], ['e1', 570, 600, 'メール & チャット', 'amber', 'shallow'],
    ['fo', 600, 720, '集中：提案書を書く', 'blue', 'task'], ['lu', 720, 780, '昼食', 'gray', 'fixed'],
    ['rv', 780, 840, 'デザインのレビュー', 'green', 'task'], ['oo', 840, 870, 'Sam との 1:1', 'purple', 'fixed'],
    ['bf', 870, 930, 'バッファ', 'gray', 'buffer'], ['ex', 930, 990, '経費 & 事務', 'green', 'task'],
    ['e2', 990, 1020, 'メール & 終業', 'amber', 'shallow']
  ];
  /* [task, estimate in min, block key] */
  var TODO = [['提案書を書く', 90, 'fo'], ['デザインのレビュー', 45, 'rv'], ['経費 & 事務', 45, 'ex']];
  var dur = function (k) { for (var i = 0; i < BL.length; i++) if (BL[i][0] === k) return BL[i][2] - BL[i][1]; return 0; };
  var KIND = { fixed: 0, task: 0, shallow: 0, buffer: 0 };
  BL.forEach(function (b, i) {
    if (b[1] !== (i ? BL[i - 1][2] : DAY0)) throw new Error('time-blocking: data');
    KIND[b[5]] += b[2] - b[1];
  });
  var EST = TODO.reduce(function (s, t) { return s + t[1]; }, 0), BLK = TODO.reduce(function (s, t) { return s + dur(t[2]); }, 0);
  var PAD = Math.round((BLK - EST) / EST * 100), TOTAL = KIND.fixed + KIND.task + KIND.shallow + KIND.buffer;
  if (BL[BL.length - 1][2] !== DAY1 || TOTAL !== DAY1 - DAY0 || BLK !== KIND.task || PAD < 25 || PAD > 50) throw new Error('time-blocking: data');
  var hhmm = function (m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); };
  var blk = function (a, keys) { keys.split(' ').forEach(function (k, i) { a.later(i * 250, function () { a.show('pd1-tb-' + k); a.flash('pd1-tb-' + k); }); }); };
  var side = function (a, id) { a.hide('pd1-tb-cap pd1-tb-int pd1-tb-pro pd1-tb-shut'); if (id) { a.show(id); a.flash(id); } };
  var CAP = [['固定の予定', KIND.fixed, 'purple'], ['タスクブロック', KIND.task, 'green'], ['メールのまとめ処理', KIND.shallow, 'amber'], ['buffer', KIND.buffer, 'gray']];
  S.push({
    level: 'core', id: 'time-blocking', title: 'タイムブロッキング', pillar: 'プランニング', file: 'time-blocking.md',
    tag: 'To-Do リストをカレンダーに変えます。固定の予定を先に置き、大切なことには<b>集中ブロック</b>を、想定外の事態には<b>バッファ</b>を用意します。',
    code: tbCode.join('\n'),
    html:
      I('pd1-tb-cal', 70, TOP, '', { w: 260, h: (DAY1 - DAY0) * PX, cls: 'pd1-cal hidden' }) +
      [9, 10, 11, 12, 13, 14, 15, 16, 17].map(function (h) {
        return I('pd1-tb-h' + h, 10, TOP + (h * 60 - DAY0) * PX - 8, h + ':00', { w: 52, cls: 'pd1-hr hidden' });
      }).join('') +
      BL.map(function (b) {
        return I('pd1-tb-' + b[0], 73, TOP + (b[1] - DAY0) * PX + 1, '<span id="pd1-tb-' + b[0] + 'l">' + b[3] + '</span><em>' + hhmm(b[1]) + '</em>',
          { w: 254, h: (b[2] - b[1]) * PX - 2, cls: 'pd1-blk ' + b[4] + (b[5] === 'buffer' ? ' pd1-buf' : '') + ' hidden' });
      }).join('') +
      I('pd1-tb-todo', 370, 46, '<div class="hd">Mei の To-Do · 「何を」だけで「いつ」がない</div>' + TODO.map(function (t, k) {
        return '<div class="pd1-td"><span>' + t[0] + '</span><i>~' + t[1] + ' 分</i><b class="blue hidden" id="pd1-tb-p' + k + '">→ ' + dur(t[2]) + ' 分</b></div>';
      }).join('') + '<div class="pd1-td"><span>メール & チャット</span><i>一日中？</i><b class="blue hidden" id="pd1-tb-p3">→ 2 × 30 分</b></div>',
        { w: 410, cls: 'card gray hidden' }) +
      I('pd1-tb-cap', 370, 222, '<div class="hd">1 日の合計は合う？</div>' + CAP.map(function (c) {
        return '<div class="pd1-td ' + c[2] + '"><span>' + c[0] + '</span><b>' + c[1] + ' 分</b></div>';
      }).join('') + '<div class="pd1-cap">合計 <b>' + TOTAL + ' / ' + (DAY1 - DAY0) + ' 分</b> · 見積もりの余裕 +' + PAD + '%</div>',
        { w: 410, cls: 'card blue hidden' }) +
      I('pd1-tb-int', 370, 222, '<div class="hd">14:20 · 緊急の依頼</div>' +
        '<div class="pd1-td red"><span>顧客：データのエクスポートが動かない</span><b>約 45 分</b></div>' +
        '<div class="pd1-cap">→ <b>14:30 のバッファ</b>に入れる。ほかは何も動かさない。</div>' +
        '<div class="pd1-cap">バッファより大きい？ 午後を計画し直す。</div>', { w: 410, cls: 'card red hidden' }) +
      I('pd1-tb-pro', 370, 222, '<div class="hd">集中ブロックを守る</div><div class="row">' +
        '<span class="chip blue">カレンダー：予定あり</span><span class="chip blue">通知オフ</span>' +
        '<span class="chip blue">スマホは遠ざける</span><span class="chip blue">タスクは 1 つだけ</span></div>', { w: 410, cls: 'card blue hidden' }) +
      I('pd1-tb-shut', 370, 222, '<div class="hd">16:30 · 終業</div>' +
        '<div class="pd1-td green"><span>✓ 提案書の下書き、デザインのレビュー完了</span></div>' +
        '<div class="pd1-td amber"><span>→ 経費は半分完了：明日へ移動</span></div>' +
        '<div class="pd1-td blue"><span>明日の集中ブロックを予約済み</span><b>10:00–12:00</b></div>', { w: 410, cls: 'card green hidden' }) +
      moral('pd1-tb-moral', '大切な仕事に時間を与え、想定外のための余白を残す'),
    steps: [
      { line: tbAt('To-Do リストは', '重要なタスクごとに'), say: 'To-Do リストは<b>何を</b>するかを示し、カレンダーは<b>いつ</b>するかを示します。タイムブロッキングでは、重要なタスクそれぞれに枠を割り当てます。', run: function (a) {
        a.show('pd1-tb-todo pd1-tb-cal'); [9, 10, 11, 12, 13, 14, 15, 16, 17].forEach(function (h) { a.show('pd1-tb-h' + h); });
      }, wait: 3000 },
      { line: tbAt('# 1. 固定の予定', '- 会議、昼食'), say: 'まず<b>固定</b>の予定を置きます。スタンドアップ、昼食、1:1 です。残りが本当に自由に使える時間です。', run: function (a) {
        blk(a, 'su lu oo');
      }, wait: 3000 },
      { line: tbAt('# 2. 最良の時間帯', '- 集中ブロック 1 つに', '- 多くの人は', '  find your own'), say: '最も重要なタスクには<b>最良の時間帯</b>を充てます。Mei の場合は午前中、10:00–12:00 に 1 つのタスクだけです。', run: function (a) {
        blk(a, 'fo'); a.add('pd1-tb-fo', 'glow');
      }, wait: 3200 },
      { line: tbAt('# 3. 見積もり', '- 人はよく', '- 各見積もりに'), say: '私たちは所要時間をよく<b>過小評価</b>します（計画錯誤）。Mei は見積もりに余裕を持たせます。合計 ' + EST + ' 分 → ' + BLK + ' (+' + PAD + '%).', run: function (a) {
        a.rm('pd1-tb-fo', 'glow'); TODO.forEach(function (t, k) { a.show('pd1-tb-p' + k); a.flash('pd1-tb-p' + k); });
        blk(a, 'rv ex');
      }, wait: 3600 },
      { line: tbAt('# 4. 浅い仕事', '- メールとチャット'), say: '浅い仕事は<b>まとめて処理</b>します。メールとチャットは一日中ではなく、決めた 2 つの枠で行います。', run: function (a) {
        a.show('pd1-tb-p3'); a.flash('pd1-tb-p3'); blk(a, 'e1 e2');
      }, wait: 3000 },
      { line: tbAt('# 5. バッファを残す', '- 予定外の仕事'), say: '<b>バッファ</b>を残します。予定外の仕事は必ず来るからです。これで 1 日の合計が合いました： ' + TOTAL + ' / ' + (DAY1 - DAY0) + ' 分。', run: function (a) {
        blk(a, 'bf'); side(a, 'pd1-tb-cap');
      }, wait: 3400 },
      { line: tbAt('- 来たら', '  大きければ'), say: '14:20、顧客から緊急の依頼です。約 45 分かかります。これは<b>バッファ</b>に入れ、ほかは何も動かしません。', run: function (a) {
        side(a, 'pd1-tb-int'); a.text('pd1-tb-bfl', '顧客対応（元バッファ）'); a.rm('pd1-tb-bf', 'pd1-buf'); tone(a, 'pd1-tb-bf', 'red'); a.flash('pd1-tb-bf');
      }, wait: 3600 },
      { line: tbAt('# 6. ブロックを守る', '- カレンダーは「予定あり」'), say: '集中ブロックは会議と同じように<b>守ります</b>。「予定あり」と表示し、通知を切り、スマホをしまいます。', run: function (a) {
        side(a, 'pd1-tb-pro'); a.add('pd1-tb-fo', 'glow');
      }, wait: 3200 },
      { line: tbAt('# 7. 終業', '- 終わったこと'), say: '16:30 に短い<b>終業</b>の時間をとります。終わったことにチェックを付け、残りを移し、明日の最重要タスクの枠を確保します。', run: function (a) {
        a.rm('pd1-tb-fo', 'glow'); side(a, 'pd1-tb-shut');
        a.add('pd1-tb-su pd1-tb-e1 pd1-tb-fo pd1-tb-lu pd1-tb-rv pd1-tb-oo pd1-tb-bf', 'pd1-done'); a.add('pd1-tb-ex', 'pd1-half');
      }, wait: 3600 },
      { line: tbAt('（計画は変わる'), say: '計画は変わります。それで構いません。計画をやめずに、<b>計画し直しましょう</b>。', run: function (a) {
        a.show('pd1-tb-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'habit-loop': {
      facts: [
        ['習慣', '安定した状況できっかけによって自動的に始まる行動。繰り返しによって学習される'],
        ['きっかけ → ルーチン → 報酬', 'Charles Duhigg の <i>The Power of Habit</i>（2012）で広まったループ。James Clear の <i>Atomic Habits</i> は「欲求（craving）」を加えている'],
        ['自動性', 'Lally et al.（2010）：96 人、18–254 日。新しい習慣が自動的に感じられるまでの中央値は約 66 日'],
        ['実行意図', 'Peter Gollwitzer の「if-then」プラン（「X が起きたら Y をする」）は、実行率を確実に高める'],
        ['タイニーハビット', 'BJ Fogg：ごく小さな行動を既存のルーチンに結びつけ、すぐにそれを祝う'],
        ['摩擦', '手間の小さな変化（スマホを別の部屋に置くなど）は、意志力よりも行動を大きく変える']
      ],
      pitfalls: [
        'きっかけや環境を変えずに、意志力だけに頼る。',
        '小さく始めて育てるのではなく、大きく始めすぎる（「毎日 1 時間勉強」）。',
        'ルーチンを置き換えずに、習慣を消そうとする。',
        '1 日抜けただけで諦める。1 回の抜けで進歩はリセットされない。'
      ],
      uses: [
        '朝の計画習慣：メールの前にトップ 3 タスクを決める。',
        '学習：「コーヒーを注いだら、フラッシュカードを 10 枚復習する。」',
        '健康：ドアのそばに靴を置き、仕事後の散歩のきっかけにする。',
        'チーム：9:15 の定例スタンドアップが共通のきっかけになる。'
      ],
      interview: [
        { q: '数分おきにチャットを確認してしまいます。この習慣をどう変えますか？', a: 'きっかけ（通知、退屈な瞬間）を見つけ、報酬（ちょっとした休憩、つながっている感覚）はそのままにし、ルーチンを置き換え（チャットは決めた時間にだけ確認する。代わりに立ってストレッチする）、摩擦を加えます（通知をオフにする）。' },
        { q: '習慣が身につくまでどのくらいかかりますか？', a: '大きく異なります。Lally et al.（2010）では 18–254 日かかり、中央値は約 66 日でした。単純な習慣ほど早く身につきます。1 日抜けても進歩は失われませんでした。' }
      ]
    },
    'prioritising': {
      facts: [
        ['アイゼンハワー・マトリクス', '米国大統領 Dwight Eisenhower にちなんで名付けられた。Stephen Covey が「時間管理のマトリックス」として広めた'],
        ['重要', '自分の目標、チームの目標、または自分の価値観を前に進めるもの'],
        ['緊急', 'すぐに対応が必要なもの。誰かが待っている、または締切が近いことが多い'],
        ['第 2 象限', '重要だが緊急ではない：計画、学習、予防、人間関係。Covey は、ここで成果を上げる力が育つと主張した'],
        ['単なる緊急性効果', 'Zhu, Yang & Hsee（2018）：人は、見返りの大きいより重要なタスクよりも、緊急のタスクを選びがち']
      ],
      pitfalls: [
        'すべてを第 1 象限に入れる。すべてが緊急なら、何も優先されていない。',
        '第 2 象限の時間を確保しないため、危機になってから初めて手を付ける。',
        '「任せる」を「丸投げ」と同じに扱う。背景と明確な成果を一緒に渡す。',
        '誰が一番大声で叫んでいるかで重要度を判断する。'
      ],
      uses: [
        '朝 5 分で、その日のリストを分類する。',
        'チームでのスプリント計画や週次計画。',
        '他人にとっては緊急でも、自分の目標にとって重要でない依頼を断る。',
        '第 2 象限の対策（自動化、トレーニング）で防げる、繰り返し起きる第 1 象限の火事を見つける。'
      ],
      interview: [
        { q: 'すべてが優先事項のとき、何に取り組むかをどう決めますか？', a: '重要度（目標への影響）と緊急度（締切）で分類します。緊急かつ重要な仕事を先にやり、重要だが緊急でない仕事には時間を確保し、残りはまとめるか人に任せます。2 つの「最優先事項」がぶつかったときは、ステークホルダーとトレードオフを合意します。' },
        { q: 'なぜ第 2 象限はおろそかになりやすいのですか？', a: '今日やらなければならない理由がなく、緊急のタスクは実際以上に重要に感じられるからです。決まった時間を確保するのが最も確実な対策です。' }
      ]
    },
    'time-blocking': {
      facts: [
        ['タイムブロッキング', '勤務日のあらゆる時間を、特定のタスクや仕事の種類に割り当てること'],
        ['タイムボクシング', '近い手法：タスクに固定の制限時間を設ける。時間が来たら手を止めて振り返る'],
        ['計画錯誤（Planning fallacy）', 'Kahneman & Tversky（1979）：人は自分のタスクにかかる時間を過小評価する'],
        ['深い仕事と浅い仕事', '集中を要する負荷の高い仕事と、メールのような簡単な事務作業。浅い仕事をまとめると集中を守れる'],
        ['バッファ', '予定を入れない時間。想定外の事態を吸収し、計画の残りを守る']
      ],
      pitfalls: [
        'バッファなしでカレンダーを 100% 埋める。',
        '本当に集中するには短すぎるブロック（会議の合間の 15 分）。',
        '計画し直さずに、最初の中断で計画全体を諦める。',
        '集中ブロックを見えなくしておく。同僚に見えなければ、その上に予定を入れられてしまう。'
      ],
      uses: [
        '毎日の終業時に 10 分で明日のブロックを計画する。',
        'テーマのある日や半日（例：火曜は会議、木曜は執筆）。',
        '会議を入れないチーム共通の「集中時間」。',
        '学習計画：復習のための固定ブロック。'
      ],
      interview: [
        { q: 'タイムブロッキングした 1 日が、11:00 の緊急の問題で崩れました。どうしますか？', a: '問題に対処し、そのあと 2 分でその日の残りを計画し直します。ブロックを動かすか縮め、最も重要度の低いものをやめ、影響を受ける人に伝えます。計画は道具であって、契約ではありません。' },
        { q: '1 日のどのくらいを予定で埋めるべきですか？', a: 'すべてではありません。想定外の事態に備えてバッファ（多くは 10–25%）を残し、人は過小評価しがちなので見積もりに余裕を持たせます。' }
      ]
    }
  });
})();
