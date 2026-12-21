/* Managing People track — advanced lessons (goals & OKRs, difficult conversations, GROW coaching).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of the notes in `code`.
 * Every step sets its own end state directly (a.later runs immediately while fast-forwarding),
 * so deep links land on the same picture as live playback. CSS lives in advanced.css (xpp-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var NONE = { marker: 'none' };

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };

  /* a simple person: head + shoulders, tinted by the tone class, name underneath */
  var fig = function (id, x, y, name, t) {
    return I(id, x, y, '<svg viewBox="0 0 64 70" width="64" height="70" aria-hidden="true">' +
      '<circle class="xpp-head" cx="32" cy="16" r="13"/><path class="xpp-body" d="M8 70 C8 44 18 34 32 34 C46 34 56 44 56 70 Z"/></svg>' +
      '<span>' + name + '</span>', { w: 76, cls: 'xpp-fig ' + (t || 'gray') + ' hidden' });
  };
  /* speech bubble: who + text (text lives in #id-t so steps can rewrite it) */
  var bub = function (id, x, y, w, who, tail, t) {
    return I(id, x, y, '<i class="xpp-who">' + who + '</i><span id="' + id + '-t"></span>', { w: w, cls: 'xpp-bub ' + tail + ' ' + (t || 'gray') + ' hidden' });
  };
  var say = function (a, id, text) { a.text(id + '-t', text); a.show(id); };

  var S = [];

  /* ======================= A1. Setting Goals: SMART & OKRs ======================= */
  var KR = [
    { n: '初回返信時間', from: 8, to: 2, mid: 5.6, end: 3.2, u: 'h' },
    { n: '満足度スコア', from: 80, to: 90, mid: 82, end: 86, u: '%' },
    { n: '公開中のヘルプ記事', from: 40, to: 100, mid: 64, end: 82, u: '' }
  ];
  var score = function (k, v) { return Math.round((v - k.from) / (k.to - k.from) * 10) / 10; };
  var AVG = KR.reduce(function (s, k) { return s + score(k, k.end); }, 0) / KR.length;   /* 0.70 */
  var krY = function (k) { return 170 + 62 * k; };
  var span = function (k) { return k.from + k.u + ' → ' + k.to + k.u; };
  var WEEKS = 12, MIDWEEK = 6;
  var SMART = ['S', 'M', 'A', 'R', 'T'];

  S.push({
    id: 'goals-okrs', title: '目標設定：SMART と OKR', pillar: '目標', file: 'team-goals.md',
    tag: '漠然とした願いを <b>SMART</b> な目標に変え、<b>OKR</b> でチームの方向をそろえます。野心的な目標 1 つと、測定可能な主要な成果をいくつか設定します。',
    code: [
      '# Setting goals',
      'Vague: “Improve support”',
      '(done when? measured how?)',
      '',
      '# SMART check',
      '- Specific: which metric, which team?',
      '- Measurable: a number to track',
      '- Achievable: a stretch, not a fantasy',
      '- Relevant: it matters to customers',
      '- Time-bound: a clear deadline',
      'SMART: “Cut first reply time',
      '  from 8h to 2h by 30 June”',
      '',
      '# OKR = Objective + Key Results',
      'Objective: “Delight customers with',
      '  fast, friendly help” (inspiring)',
      'KR1: first reply time 8h → 2h',
      'KR2: satisfaction 80% → 90%',
      'KR3: help articles live 40 → 100',
      '',
      '# Cascade and align',
      '- Company objective sits on top',
      '- Team OKRs ladder up to it',
      '- Draft them with the team',
      '',
      '# Check in weekly',
      '- Confidence per KR: on track?',
      '- Change tactics, keep the objective',
      '',
      '# Score at quarter end',
      '- Each KR 0.0–1.0 (share of the gap)',
      '- About 0.7 on a stretch OKR = good',
      '- Always 1.0? Goals were too safe'
    ].join('\n'),
    html: svg(
      wire('go-wc', 'M 535 62 L 535 86') +
      wire('go-trunk', 'M 344 158 L 344 ' + (krY(2) + 28), NONE) +
      range(3).map(function (k) { return wire('go-br' + k, 'M 344 ' + (krY(k) + 28) + ' L 358 ' + (krY(k) + 28)); }).join('')
    ) +
      /* left column: vague -> SMART */
      I('gv', 16, 16, '<div class="hd">曖昧な目標</div><div class="xpp-big" id="gv-t">「サポートを改善する」' +
        '<span class="xpp-q">?</span><span class="xpp-q">?</span></div>', { w: 296, cls: 'card red hidden' }) +
      I('gl', 16, 96, SMART.map(function (c, k) { return '<span class="xpp-tile" id="gl' + k + '">' + c + '</span>'; }).join(''), { w: 296, cls: 'xpp-tiles hidden' }) +
      I('gh', 16, 146, '具体的 · 測定可能 · 達成可能<br>関連性 · 期限付き', { w: 296, cls: 'xpp-hint hidden' }) +
      I('gs', 16, 190, '<div class="hd">SMART な目標</div><div class="xpp-big"><b>6 月 30 日</b>までに<br><b>初回返信時間</b>を<b>8 時間から 2 時間</b>に短縮</div>', { w: 296, cls: 'card green hidden' }) +
      I('gc', 16, 286, '<div class="hd" id="gc-h">チェックイン · 週 ' + MIDWEEK + ' of ' + WEEKS + '</div>' +
        '<div class="xpp-weeks">' + range(WEEKS).map(function (w) { return '<i id="gw' + w + '"></i>'; }).join('') + '</div>' +
        '<div class="row">' + range(3).map(function (k) { return '<span class="chip gray xpp-chip" id="gcc' + k + '">KR' + (k + 1) + '</span>'; }).join('') + '</div>',
        { w: 296, cls: 'card blue hidden' }) +
      /* right side: company -> team objective -> key results */
      I('gco', 400, 10, '<div class="hd">会社の目標</div><div class="xpp-mid">「お客様が何度でも戻ってきたくなる」</div>', { w: 270, cls: 'card purple xpp-tight hidden' }) +
      I('go', 330, 88, '<div class="hd">目標 · サポートチーム</div><div class="xpp-big">「迅速で親切なサポートでお客様を喜ばせる」</div>', { w: 454, cls: 'card blue hidden' }) +
      I('gsc', 676, 98, 'スコア <b id="gsc-v">–</b>', { w: 96, cls: 'xpp-score green hidden' }) +
      KR.map(function (k, j) {
        return I('gk' + j, 360, krY(j), '<div class="xpp-krh"><span><b>KR' + (j + 1) + '</b> ' + k.n + '</span><small id="gk' + j + '-n">' + span(k) + '</small></div>' +
          '<div class="xpp-krb"><span class="xpp-track"><i id="gk' + j + '-f"></i><em></em></span><b id="gk' + j + '-s">0.0</b></div>',
          { w: 424, cls: 'card gray xpp-kr hidden' });
      }).join('') +
      I('gtick', 360 + 12 + Math.round(0.7 * 358) - 40, krY(2) + 60, '0.7 ≈ 良好', { w: 80, cls: 'xpp-tag hidden' }) +
      moral(396, 'SMART は 1 つの目標を明確にし、OKR はチーム全体の野心をそろえる'),
    steps: [
      { line: [0, 1, 2], say: '「サポートを改善する」は良さそうに聞こえますが、いつ<b>達成</b>なのか、月曜日に何をすればいいのか、誰にも分かりません。', run: function (a) {
        a.show('gv'); a.add('gv', 'glow');
      }, wait: 2600 },
      { line: [4, 5, 6, 7, 8, 9], say: '<b>SMART</b> に当てはめます：具体的（Specific）、測定可能（Measurable）、達成可能（Achievable）、関連性（Relevant）、期限付き（Time-bound）。', run: function (a) {
        a.rm('gv', 'glow'); a.show('gl gh');
        SMART.forEach(function (c, k) { a.later(250 + k * 300, function () { a.add('gl' + k, 'xpp-on'); }); });
      }, wait: 3000 },
      { line: [10, 11], say: 'これで検証可能になりました：<b>6 月 30 日までに初回返信時間を 8 時間から 2 時間に</b>短縮します。', run: function (a) {
        a.add('gl', 'dim'); a.add('gv-t', 'xpp-strike'); a.add('gv', 'dim');
        a.show('gs'); a.add('gs', 'glow');
      }, wait: 2800 },
      { line: [13, 14, 15], say: '<b>OKR</b> は<b>Objective（目標）</b>から始まります。短く、意欲をかき立てる定性的なもので、チームが向かう先を示します。', run: function (a) {
        a.rm('gs', 'glow'); a.show('go'); a.add('go', 'glow');
      }, wait: 2600 },
      { line: [16, 17, 18], say: '3 つの<b>Key Results（主要な成果）</b>で測定可能にします。それぞれに開始値と目標値があります。KR1 は先ほどの SMART な目標です。', run: function (a) {
        a.rm('go', 'glow'); a.show(ids('gk', 3)); a.draw('go-trunk ' + ids('go-br', 3));
        a.add('gk0 gs', 'glow');
      }, wait: 3000 },
      { line: [20, 21, 22, 23], say: '<b>カスケード</b>：チームの目標は会社の目標につながります。上から押し付けるのではなく、チーム<b>と一緒に</b>作ります。', run: function (a) {
        a.rm('gk0 gs', 'glow'); a.show('gco'); a.draw('go-wc'); a.add('gco', 'glow');
      }, wait: 2900 },
      { line: [25, 26, 27], say: '毎週の<b>チェックイン</b>：KR2 が<b>危険な状態</b>なので、チームは戦術を変えます。目標はそのままです。', run: function (a) {
        a.rm('gco', 'glow'); a.show('gc');
        a.text('gc-h', 'チェックイン · 週 ' + MIDWEEK + ' of ' + WEEKS);
        a.rm(ids('gw', WEEKS), 'xpp-on'); a.add(ids('gw', MIDWEEK), 'xpp-on');
        KR.forEach(function (k, j) {
          var s = score(k, k.mid), risk = j === 1;
          a.css('gk' + j + '-f', 'width', (s * 100) + '%');
          a.text('gk' + j + '-s', s.toFixed(1));
          a.text('gk' + j + '-n', span(k) + ' · 現在 ' + k.mid + k.u);
          tone(a, 'gk' + j + ' gcc' + j, risk ? 'amber' : 'green');
          a.text('gcc' + j, 'KR' + (j + 1) + (risk ? ' at risk' : ' ✓'));
        });
        a.flash('gk1', 'shake');
      }, wait: 3200 },
      { line: [29, 30, 31, 32], say: '四半期末：各 KR を 0.0〜1.0 で採点します。ストレッチ OKR で平均 <b>' + AVG.toFixed(1) + '</b> なら<b>良い</b>結果です。', run: function (a) {
        a.text('gc-h', '四半期末 · 週 ' + WEEKS + ' of ' + WEEKS);
        a.add(ids('gw', WEEKS), 'xpp-on');
        KR.forEach(function (k, j) {
          var s = score(k, k.end);
          a.css('gk' + j + '-f', 'width', (s * 100) + '%');
          a.text('gk' + j + '-n', span(k) + ' · 現在 ' + k.end + k.u);
          a.set('gk' + j + '-s', s.toFixed(1));
          tone(a, 'gk' + j + ' gcc' + j, s >= 0.7 ? 'green' : 'amber');
          a.text('gcc' + j, 'KR' + (j + 1) + ' ' + s.toFixed(1));
        });
        a.show('gsc gtick'); a.text('gsc-v', AVG.toFixed(2)); a.add('gsc', 'glow');
      }, wait: 3400 },
      { say: '明確な目標：1 つの目標には <b>SMART</b>、チーム全体を同じ方向に向けるには <b>OKR</b>。', run: function (a) {
        a.rm('gsc', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A2. Difficult Conversations ======================= */
  var GC = { x: 74, y: 74, r: 56 };
  var gp = function (v) { var f = Math.PI * (1 - v / 100); return [GC.x + GC.r * Math.cos(f), GC.y - GC.r * Math.sin(f)]; };
  var arc = function (v0, v1, cls) {
    var p = gp(v0), q = gp(v1);
    return '<path class="xpp-arc ' + cls + '" d="M ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' A ' + GC.r + ' ' + GC.r + ' 0 0 1 ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + '"/>';
  };
  var gauge = '<svg viewBox="0 0 148 84" width="148" height="84" aria-hidden="true">' +
    arc(0, 39, 'green') + arc(41, 69, 'amber') + arc(71, 100, 'red') +
    '<g class="xpp-needle" id="dc-nd"><line x1="' + GC.x + '" y1="' + GC.y + '" x2="' + GC.x + '" y2="' + (GC.y - GC.r + 10) + '"/>' +
    '<circle cx="' + GC.x + '" cy="' + GC.y + '" r="5"/></g></svg>';
  var stress = function (a, v) {
    a.css('dc-nd', '--a', (-90 + 1.8 * v) + 'deg');
    a.text('dc-gv', String(v));
    tone(a, 'dc-gl', v >= 70 ? 'red' : v >= 40 ? 'amber' : 'green');
  };
  var LAYERS = [
    ['何が起きたのか？', '事実 · 意図 · 責任', 'blue'],
    ['感情', '相手の感情と自分の感情', 'amber'],
    ['アイデンティティ', '「自分は仕事ができているのか？」', 'purple']
  ];
  var STEPS3 = ['プロジェクト B を同僚に移す', '毎週の 1on1 でリスクを早めに伝える', '2 週間後に一緒に振り返る'];

  S.push({
    id: 'difficult-conversations', title: '難しい対話', pillar: '対話', file: 'tough-talk.md',
    tag: '事実を準備し、中立的に切り出し、<b>まず聴き</b>、責任追及を「寄与」に置き換え、次のステップを決めて終えます。',
    code: [
      '# Difficult conversations',
      'Three conversations in one:',
      '- What happened? (facts, blame)',
      '- Feelings (theirs and yours)',
      '- Identity (“Am I good at my job?”)',
      '',
      '# Prepare',
      'Facts: 3 deadlines slipped ~1 week',
      'Intent: help them get back on track',
      '',
      '# Open: neutral and specific',
      '✗ “You’re unreliable.”',
      '✓ “The last three deadlines slipped',
      '  by about a week. Can we talk?”',
      '',
      '# Listen, then acknowledge',
      'Ask: “What’s going on from your side?”',
      'Echo: “That sounds like a lot.”',
      '(acknowledging is not agreeing)',
      '',
      '# From blame to contribution',
      'Blame: “Whose fault is it?”',
      'Contribution: “What did we each add?”',
      '',
      '# Agree next steps',
      '1. ' + STEPS3[0],
      '2. ' + STEPS3[1],
      '3. ' + STEPS3[2]
    ].join('\n'),
    html: svg() +
      LAYERS.map(function (l, k) {
        return I('dl' + k, 16 + 8 * k, 16 + 52 * k, '<b>' + l[0] + '</b><small>' + l[1] + '</small>', { w: 230 - 16 * k, cls: 'xpp-layer ' + l[2] + ' hidden' });
      }).join('') +
      I('dp', 16, 174, '<div class="hd">準備</div>' +
        '<div class="xpp-line"><i>事実</i>締め切り 3 回、約 1 週間の遅れ</div>' +
        '<div class="xpp-line"><i>意図</i>勝つためではなく助けるため</div>', { w: 230, cls: 'card blue hidden' }) +
      I('db', 16, 278, '<div class="hd">責任追及 → 寄与</div>' +
        '<div class="xpp-line xpp-strike red">✗「誰のせいだ？」</div>' +
        '<div class="xpp-line green">✓「お互い何をしたか？」</div>', { w: 230, cls: 'card green hidden' }) +
      I('dbad', 262, 240, '✗「あなたは頼りにならない。」', { w: 200, cls: 'xpp-bad red hidden' }) +
      bub('dm', 256, 16, 220, 'マネージャー', 'xpp-tl', 'blue') +
      bub('de', 488, 16, 190, '社員', 'xpp-tl', 'gray') +
      fig('dfm', 290, 120, 'マネージャー', 'blue') +
      fig('dfe', 520, 120, '社員', 'gray') +
      I('dtab', 276, 222, '', { w: 340, h: 12, cls: 'xpp-table hidden' }) +
      I('dg', 636, 112, gauge, { w: 148, h: 84, cls: 'xpp-gauge hidden' }) +
      I('dc-gl', 636, 200, 'ストレス <b id="dc-gv">0</b>', { w: 148, cls: 'xpp-glabel gray hidden' }) +
      I('dn', 262, 246, '<div class="hd">次のステップ · 合意済み</div>' +
        STEPS3.map(function (s, k) { return '<div class="xpp-line" id="dn' + k + '"><i>' + (k + 1) + '.</i>' + s + '</div>'; }).join(''),
        { w: 360, cls: 'card green hidden' }) +
      moral(396, '準備し、中立的に切り出し、まず聴き、自分の責任を認め、次のステップに合意する'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: '難しい対話は、実は<b>3 つ</b>の対話です：何が起きたのか、感情、そしてそれぞれの<b>アイデンティティ</b>にとっての意味です。', run: function (a) {
        range(3).forEach(function (k) { a.later(k * 450, function () { a.show('dl' + k); }); });
      }, wait: 3000 },
      { line: [6, 7, 8], say: '<b>準備</b>：事実を正確に整理し、自分の<b>意図</b>を確認します。勝つためではなく、助けるためです。', run: function (a) {
        a.show('dp dfm dtab'); a.add('dp', 'glow');
      }, wait: 2600 },
      { line: [10, 11, 12, 13], say: '<b>中立的で具体的な</b>言葉で切り出します。「頼りにならない」のようなレッテルではなく、事実です。', run: function (a) {
        a.rm('dp', 'glow'); a.show('dfe dg dc-gl dbad');
        say(a, 'dm', '「直近 3 回の締め切りが、それぞれ 1 週間ほど遅れました。そのことについて話せますか？」');
        a.add('dl0', 'glow'); stress(a, 80);
      }, wait: 3200 },
      { line: [15, 16], say: '次に<b>聴きます</b>：相手の言い分を尋ねます。聞いてもらえたと感じるにつれて、相手のストレスが下がり始めます。', run: function (a) {
        a.rm('dl0', 'glow'); a.hide('dbad');
        say(a, 'dm', '「あなたの側では何が起きていますか？」');
        say(a, 'de', '「3 月から 2 つのプロジェクトを掛け持ちしているんです。」');
        a.add('dfm', 'glow'); stress(a, 62);
      }, wait: 3200 },
      { line: [17, 18], say: '感情を言葉にして<b>受け止めます</b>。同意することではなく、聞いたことを示すためです。', run: function (a) {
        say(a, 'dm', '「それは大変そうですね。気付いていませんでした。」');
        say(a, 'de', '「正直、対応できないと思われるのが心配でした。」');
        a.add('dl1 dl2', 'glow'); stress(a, 45);
      }, wait: 3200 },
      { line: [20, 21, 22], say: '<b>責任追及</b>から<b>寄与</b>へ：ここに至るまでに、お互い何をしたでしょうか？', run: function (a) {
        a.rm('dl1 dl2 dfm', 'glow'); a.show('db');
        say(a, 'dm', '「あなたの負荷を確認せずに、プロジェクト B を追加してしまいました。」');
        say(a, 'de', '「それに、私も早めに伝えませんでした。」');
        stress(a, 30);
      }, wait: 3200 },
      { line: [24, 25, 26, 27], say: '担当者と振り返りの日付を決めて、具体的な<b>次のステップ</b>に合意し、その後フォローアップします。', run: function (a) {
        a.show('dn'); a.add('dn', 'glow');
        say(a, 'dm', '「では、B は同僚に移して、2 週間後に振り返りましょうか？」');
        say(a, 'de', '「はい、それで大丈夫です。」');
        tone(a, 'dfe', 'green'); stress(a, 20);
      }, wait: 3200 },
      { say: '落ち着いて、具体的に、好奇心を持って：難しい話し合いが<b>共通の計画</b>になります。', run: function (a) {
        a.rm('dn', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A3. Coaching with GROW ======================= */
  var MX = [130, 310, 490, 670];   /* milestone centres on the path */
  var PY = 84;
  var MS = [['G', '目的'], ['R', '現状'], ['O', '選択肢'], ['W', '意志 · 今後の進め方']];
  var OPTS = [['同僚とリハーサルする', 150, 172], ['スライドを 5 枚に減らす', 338, 150], ['想定される質問をリストにする', 504, 182]];
  var SPX = function (f) { return 100 + Math.round(600 * f) - 10; };   /* spectrum 0 (tell) .. 1 (ask) -> marker x */
  var mark = function (a, f) { a.move('cs-m', SPX(f), 334); };
  var lit = function (a, n) {
    range(4).forEach(function (k) {
      a.rm('cm' + k, 'xpp-on glow');
      if (k < n) a.add('cm' + k, 'xpp-on');
      if (k === n - 1) a.add('cm' + k, 'glow');
      if (k < n) a.draw('cp' + k); else a.rm('cp' + k, 'drawn');
    });
  };

  S.push({
    id: 'coaching-grow', title: 'GROW によるコーチング', pillar: 'コーチング', file: 'coaching.md',
    tag: 'オープンな質問で <b>Goal → Reality → Options → Will</b> の道筋をたどり、答えもコミットメントも<b>相手自身のもの</b>にします。',
    code: [
      '# Coaching with GROW',
      '(Alexander, Fine & Whitmore, 1980s)',
      'Tell: “Just cut it to five slides.”',
      '(quick, but it’s your answer)',
      '',
      '# G · Goal',
      'Ask: “What do you want from this?”',
      '',
      '# R · Reality',
      'Ask: “What’s happening right now?”',
      'Ask: “What have you tried so far?”',
      '',
      '# O · Options',
      'Ask: “What could you do?”',
      'Ask: “What else?” (then stay quiet)',
      '',
      '# W · Will (way forward)',
      'Ask: “Which will you do, by when?”',
      'Ask: “How sure are you, 1–10?”',
      '',
      '# Tell ↔ Ask spectrum',
      '- Tell: urgent, safety, brand-new',
      '- Ask: growth, ownership, skill',
      '- Default to asking; tell when needed'
    ].join('\n'),
    html: svg(
      '<path class="xpp-road" d="M 40 ' + PY + ' L 760 ' + PY + '"/>' +
      range(4).map(function (k) { return wire('cp' + k, 'M ' + (k ? MX[k - 1] : 40) + ' ' + PY + ' L ' + MX[k] + ' ' + PY, { marker: 'none', cls: 'xpp-prog' }); }).join('')
    ) +
      MS.map(function (m, k) {
        return I('cm' + k, MX[k] - 24, PY - 24, m[0], { w: 48, h: 48, cls: 'xpp-mile green hidden' }) +
          I('cml' + k, MX[k] - 70, PY + 30, m[1], { w: 140, cls: 'xpp-mlabel hidden' });
      }).join('') +
      fig('cfm', 30, 168, 'マネージャー', 'blue') +
      fig('cfr', 700, 168, '部下', 'gray') +
      bub('cq', 116, 150, 262, 'マネージャーが尋ねる', 'xpp-tL', 'blue') +
      bub('ca', 400, 204, 286, '部下', 'xpp-tR', 'gray') +
      I('cconf', 690, 136, '確信度 8/10', { w: 96, cls: 'xpp-score green hidden' }) +
      OPTS.map(function (o, k) { return I('co' + k, o[1], 280, o[0], { w: o[2], cls: 'chip purple xpp-opt hidden' }); }).join('') +
      I('cs-l', 30, 330, '教える', { w: 60, cls: 'xpp-end amber hidden' }) +
      I('cs-r', 710, 330, '尋ねる', { w: 60, cls: 'xpp-end green hidden' }) +
      I('cs-b', 100, 337, '', { w: 600, h: 12, cls: 'xpp-spec hidden' }) +
      I('cs-m', SPX(0), 334, '', { w: 20, h: 20, cls: 'xpp-knob blue hidden' }) +
      I('cs-tl', 100, 356, '教えるとき：緊急 · 安全 · 完全な新人', { cls: 'xpp-note amber hidden' }) +
      I('cs-tr', 440, 356, '尋ねるとき：成長 · オーナーシップ', { w: 260, cls: 'xpp-note green xpp-right hidden' }) +
      moral(396, '教えずに尋ねる：相手の答え、相手のコミットメント'),
    steps: [
      { line: [0, 1], say: '<b>GROW</b> はコーチングの道筋です：<b>G</b>oal（目標）→ <b>R</b>eality（現状）→ <b>O</b>ptions（選択肢）→ <b>W</b>ill（意志、今後の進め方）。', run: function (a) {
        a.show(ids('cm', 4) + ' ' + ids('cml', 4));
        range(4).forEach(function (k) { a.later(k * 300, function () { a.flash('cm' + k, 'pulse'); }); });
      }, wait: 2800 },
      { line: [2, 3], say: 'よくある習慣は<b>教える</b>ことです。手っ取り早いですが、それはあなたの答えであり、相手は次の答えを待つことを覚えてしまいます。', run: function (a) {
        a.show('cfm cfr cs-l cs-r cs-b cs-m'); mark(a, 0);
        a.add('cfr', 'dim'); tone(a, 'cq', 'amber');
        a.text('cq', '<i class="xpp-who">マネージャーが教える</i><span id="cq-t">「とにかくスライドを 5 枚に減らして。」</span>'); a.show('cq');
      }, wait: 3000 },
      { line: [5, 6], say: '<b>Goal</b>：代わりに、この対話から、そしてプレゼンから何を得たいのかを尋ねます。', run: function (a) {
        a.rm('cfr', 'dim'); tone(a, 'cq', 'blue'); lit(a, 1); mark(a, 0.35);
        a.text('cq', '<i class="xpp-who">マネージャーが尋ねる</i><span id="cq-t"></span>');
        say(a, 'cq', '「ここから何を得たいですか？」');
        say(a, 'ca', '「四半期の結果を落ち着いて発表して、質問にも対応したいです。」');
      }, wait: 3200 },
      { line: [8, 9, 10], say: '<b>Reality</b>：今何が起きているか、何を試したか。まだ評価も解決もしません。', run: function (a) {
        lit(a, 2); mark(a, 0.55);
        say(a, 'cq', '「前回は何が起きましたか？ 何を試しましたか？」');
        say(a, 'ca', '「焦ってしまい、時間をオーバーして、ある質問で固まってしまいました。」');
      }, wait: 3200 },
      { line: [12, 13, 14], say: '<b>Options</b>：アイデアは相手が出します。「他には？」と聞いたら、黙って相手に考えさせます。', run: function (a) {
        lit(a, 3); mark(a, 0.75);
        say(a, 'cq', '「何を試せそうですか？ …他には？」');
        say(a, 'ca', '「いくつかアイデアが…」');
        a.rm(ids('co', 3), 'dim glow');
        range(3).forEach(function (k) { a.later(200 + k * 420, function () { a.spawn('co' + k, 'cfr'); }); });
      }, wait: 3400 },
      { line: [16, 17, 18], say: '<b>Will</b>：相手がステップを選び、日付を決め、自信の度合いを評価します。相手の計画、相手のコミットメントです。', run: function (a) {
        lit(a, 4); mark(a, 0.85);
        a.show(ids('co', 3));
        say(a, 'cq', '「どれを、いつまでにやりますか？ 確信度は 1〜10 でどのくらい？」');
        say(a, 'ca', '「木曜日に同僚とリハーサルして、金曜日までに質問をリストにします。」');
        a.add('co1', 'dim'); a.add('co0 co2', 'glow'); tone(a, 'co0 co2', 'green');
        a.show('cconf'); tone(a, 'cfr', 'green');
      }, wait: 3400 },
      { line: [20, 21, 22, 23], say: '教える ↔ 尋ねるは<b>連続したもの</b>です。緊急時、安全に関わる問題、相手が完全な新人のときは教え、それ以外は尋ねます。', run: function (a) {
        a.rm('co0 co2', 'glow'); a.show('cs-tl cs-tr'); mark(a, 0.85);
        a.add('cs-m', 'glow');
      }, wait: 3200 },
      { say: '良いコーチングは教えるより尋ねる方が多く、相手は次のステップを<b>自分のもの</b>として持ち帰ります。', run: function (a) {
        a.rm('cs-m', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.LL_ADVANCED = S;
})();
