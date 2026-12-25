/* UX Design Basics track: Foundations lessons (level 'core'): what UX is, users and top tasks, user flows.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes() below), so translated notes stay aligned. Every step only adds to the picture or sets values
 * directly, so a jump (which replays the steps instantly) lands on the same picture as playback.
 * Every number on stage comes from the fixed data at the top of each lesson and is checked (throws on drift).
 * Every class and id starts with uxb (shared CSS in core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* f('Text {0} and {1}', x, y): fill numbered holes (keeps whole sentences together for translation) */
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* notes(name, [[key, line], ...]) -> { code, at(key...) } : at() throws if a key is missing */
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  var FIG = '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="uxb-fb" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="uxb-fh" cx="32" cy="20" r="14"/>' +
    '<circle class="uxb-fe" cx="27" cy="18.5" r="1.8"/><circle class="uxb-fe" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="uxb-fm uxb-fm0" d="M27 26.5 L37 26.5"/>' +
    '<path class="uxb-fm uxb-fm1" d="M26 25 Q32 31 38 25"/>' +
    '<path class="uxb-fm uxb-fm2" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + role + '</small>', { w: 64, cls: 'uxb-fig ' + cls });
  };
  var mood = function (a, id, m) { a.rm(id, 'uxb-hap uxb-sad'); if (m) a.add(id, 'uxb-' + m); };
  var pct = function (n, d) { return Math.round(n / d * 100); };

  var S = [];

  /* ======================= 1. What UX Design Is ======================= */
  var wN = notes('ux-what', [
    ['t', '# UX デザインとは'],
    ['ux', 'UX = 目的を達成するまでの体験全体'],
    ['ui', 'UI = その途中にある画面やボタン'],
    ['b0', ''],
    ['h1', '# 人から始める'],
    ['p1', '- 利用者は誰で、目的は何か？'],
    ['p2', '- 今、何が邪魔をしているか？'],
    ['b1', ''],
    ['h2', '# 良い UX とは'],
    ['q1', '- 役に立つ：本当のニーズを満たす'],
    ['q2', '- 使いやすい：覚えやすく、間違えにくい'],
    ['q3', '- アクセシブル：障害のある人にも使える'],
    ['b2', ''],
    ['h3', '# 5つの段階（Jesse James Garrett）'],
    ['g1', '- 戦略、要件、構造、骨格、表層'],
    ['g2', '- UI の仕事はほとんどが表層'],
    ['b3', ''],
    ['h4', '# 推測せずに測る'],
    ['m1', '- タスク成功率、タスク時間、エラー'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['k1', '- 画面ではなく、体験の流れ全体をデザインする']
  ]);
  var W_STEPS = ['クリニックを探す', '予約を開く', '時間を選ぶ', '情報を入力', '確定'];
  var W_N = 10, W_OK_B = 6, W_OK_A = 9, W_MIN_B = 6, W_MIN_A = 2, W_ERR_B = 14, W_ERR_A = 2;
  if (pct(W_OK_B, W_N) !== 60 || pct(W_OK_A, W_N) !== 90 || W_STEPS.length !== 5) throw new Error('ux-what: data drifted');
  var wX = function (k) { return 24 + k * 104; };
  var W_PLANES = [['表層', '見た目'], ['骨格', '画面のレイアウト'], ['構造', '画面どうしの流れ'], ['要件', '機能とコンテンツ'], ['戦略', '利用者と事業の目標']];
  S.push({
    level: 'core', id: 'ux-what', title: 'UX デザインとは', pillar: '基本', file: 'ux-what.md',
    tag: 'UX は、人が目的を達成するまでにたどる<b>体験の流れ全体</b>です。UI はその途中にある画面にすぎません。',
    code: wN.code,
    html:
      svg(wire('uxb1-w-path', 'M 70 176 L 520 176', { cls: 'hidden' })) +
      fig('uxb1-w-ken', 24, 14, '健太', '患者', 'blue hidden') +
      I('uxb1-w-goal', 104, 22, '<b>目的：</b>土曜の午前に歯科検診を予約する', { w: 260, cls: 'uxb-bub blue hidden' }) +
      I('uxb1-w-ux', 12, 112, '<span class="uxb-zl">UX = 体験の流れ全体</span>', { w: 532, h: 136, cls: 'uxb-zone purple hidden' }) +
      W_STEPS.map(function (s, k) {
        return I('uxb1-w-n' + k, wX(k), 144, s, { w: 92, cls: 'uxb-node gray hidden' });
      }).join('') +
      I('uxb1-w-ui', 330, 114, 'UI = 1つの画面', { w: 110, cls: 'uxb-tag purple hidden' }) +
      I('uxb1-w-f1', wX(1) - 14, 206, '空き時間は PDF のみ', { w: 120, cls: 'uxb-tag red hidden' }) +
      I('uxb1-w-f3', wX(3) - 14, 206, 'エラーで入力が消える', { w: 120, cls: 'uxb-tag red hidden' }) +
      I('uxb1-w-q', 12, 258, '<div class="hd">良い UX とは</div>' +
        '<div class="uxb-row"><span>役に立つ</span><b>ニーズを満たす</b></div>' +
        '<div class="uxb-row"><span>使いやすい</span><b>エラーが少ない</b></div>' +
        '<div class="uxb-row"><span>アクセシブル</span><b>誰でも使える</b></div>', { w: 258, cls: 'card green hidden' }) +
      I('uxb1-w-m', 286, 258, '<div class="hd">テスト参加者 ' + W_N + ' 人</div>' +
        '<div class="uxb-row"><span>タスクを完了</span><b id="uxb1-w-m0">' + pct(W_OK_B, W_N) + '%</b></div>' +
        '<div class="uxb-row"><span>予約1件の分数</span><b id="uxb1-w-m1">' + W_MIN_B + '</b></div>' +
        '<div class="uxb-row"><span>見られたエラー</span><b id="uxb1-w-m2">' + W_ERR_B + '</b></div>', { w: 258, cls: 'card amber hidden' }) +
      I('uxb1-w-pl', 566, 14, '<div class="hd">5つの段階</div>' + W_PLANES.map(function (p, k) {
        return '<div class="uxb-row' + (k === 0 ? ' uxb1-ui' : '') + '" id="uxb1-w-p' + k + '"><span>' + p[0] + '</span><small>' + p[1] + '</small></div>';
      }).join('') + '<div class="uxb-cap">上 = 見えるもの · 下 = 理由</div>', { w: 220, cls: 'card uxb1-pl purple hidden' }) +
      moral('uxb1-w-moral', '画面ではなく、体験の流れ全体をデザインする'),
    steps: [
      { line: wN.at('t', 'h1', 'p1'), say: '健太さんには<b>目的</b>があります。土曜日に歯科検診を予約することです。UX デザインは画面ではなく、人と目的から始まります。', run: function (a) {
        a.show('uxb1-w-ken uxb1-w-goal'); a.flash('uxb1-w-goal');
      }, wait: 3400 },
      { line: wN.at('ux'), say: '目的を果たすまでに、クリニック探しから確定まで<b>5つのステップ</b>があります。この流れ全体が体験です。', run: function (a) {
        a.show('uxb1-w-path'); a.draw('uxb1-w-path');
        W_STEPS.forEach(function (s, k) { a.later(200 * k, function () { a.show('uxb1-w-n' + k); }); });
      }, wait: 3400 },
      { line: wN.at('p2'), say: '2つのステップでつまずきます。空き時間は <b>PDF</b> にしか載っておらず、1つ間違えるとフォームが<b>消えてしまう</b>のです。健太さんはあきらめます。', run: function (a) {
        a.show('uxb1-w-f1 uxb1-w-f3'); tone(a, 'uxb1-w-n1 uxb1-w-n3', 'red'); mood(a, 'uxb1-w-ken', 'sad');
        a.flash('uxb1-w-f1 uxb1-w-f3');
      }, wait: 3600 },
      { line: wN.at('ux', 'ui'), say: 'フォーム画面は <b>UI</b>：ボタン、入力欄、色です。<b>UX</b> は、どの画面にも含まれない部分も含めた流れ全体を指します。', run: function (a) {
        a.show('uxb1-w-ux uxb1-w-ui'); a.flash('uxb1-w-ui');
      }, wait: 3600 },
      { line: wN.at('h2', 'q1', 'q2', 'q3'), say: '良い UX は<b>役に立ち</b>（本当のニーズを満たす）、<b>使いやすく</b>（簡単でエラーが少ない）、<b>アクセシブル</b>（障害のある人にも使える）です。', run: function (a) {
        a.show('uxb1-w-q'); a.flash('uxb1-w-q');
      }, wait: 3800 },
      { line: wN.at('h3', 'g1', 'g2'), say: 'Jesse James Garrett は仕事を<b>5つの段階</b>に分けました。いちばん下が戦略、いちばん上が目に見える表層です。UI の仕事のほとんどは表層にあります。', run: function (a) {
        a.show('uxb1-w-pl'); a.flash('uxb1-w-p0');
      }, wait: 3800 },
      { line: wN.at('p2', 'g2'), say: '修正は色の問題ではありません。<b>空き時間をその場で表示</b>し、入力に誤りがあっても<b>入力内容を残す</b>。健太さんは一度で予約できます。', run: function (a) {
        a.text('uxb1-w-f1', '空き時間をその場で表示'); a.text('uxb1-w-f3', '入力内容を保持');
        tone(a, 'uxb1-w-f1 uxb1-w-f3', 'green'); tone(a, 'uxb1-w-n0 uxb1-w-n1 uxb1-w-n2 uxb1-w-n3 uxb1-w-n4', 'green');
        mood(a, 'uxb1-w-ken', 'hap'); a.flash('uxb1-w-f1 uxb1-w-f3');
      }, wait: 3800 },
      { line: wN.at('h4', 'm1'), say: f('<b>{0}人のテスト参加者</b>で前後を測ります。完了率 {1}% → {2}%、所要時間 {3} → {4} 分、見られたエラー {5} → {6}。', W_N, pct(W_OK_B, W_N), pct(W_OK_A, W_N), W_MIN_B, W_MIN_A, W_ERR_B, W_ERR_A), run: function (a) {
        a.show('uxb1-w-m');
        a.later(500, function () {
          a.set('uxb1-w-m0', pct(W_OK_B, W_N) + '% → ' + pct(W_OK_A, W_N) + '%');
          a.set('uxb1-w-m1', W_MIN_B + ' → ' + W_MIN_A);
          a.set('uxb1-w-m2', W_ERR_B + ' → ' + W_ERR_A);
          tone(a, 'uxb1-w-m', 'green');
        });
      }, wait: 4000 },
      { line: wN.at('h5', 'k1'), say: '画面ではなく、<b>体験の流れ全体</b>をデザインしましょう。', run: function (a) {
        a.show('uxb1-w-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. Users and Top Tasks ======================= */
  var tN = notes('ux-users-tasks', [
    ['t', '# 利用者とトップタスク'],
    ['i', '実際の人が行う実際のタスクのためにデザインする'],
    ['b0', ''],
    ['h1', '# 利用者を知る'],
    ['r1', '- 5〜8人と話し、タスクをする様子を観察する'],
    ['r2', '- 推測ではなく、実際の行動を書く'],
    ['b1', ''],
    ['h2', '# パターンを見つける'],
    ['a1', '- メモをテーマごとにまとめる（親和図）'],
    ['a2', '- ペルソナ = 1つのグループを根拠から描いたもの'],
    ['b2', ''],
    ['h3', '# トップタスク'],
    ['v1', '- タスクを一覧にし、利用者が上位3つを選ぶ'],
    ['v2', '- 少数のタスクに票の大半が集まる'],
    ['v3', '- それを速くする。残りの多数は後回しでよい'],
    ['b3', ''],
    ['h4', '# ニーズをジョブストーリーで書く'],
    ['j1', '- 〜のとき、〜したい、そうすれば〜できる'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['k1', '- まず根拠、そしてトップタスクのためにデザイン']
  ]);
  var T_NOTES = [
    ['電車で読書する', 0], ['スマホで貸出延長', 0], ['窓口の行列が苦手', 0],
    ['子ども2人を連れて来る', 1], ['おはなし会を探す', 1], ['絵本を予約する', 1]
  ];
  var T_TASKS = [['貸出を延長', 140], ['蔵書を検索', 120], ['本を予約', 90], ['開館時間', 60], ['イベント情報', 25], ['本を寄贈', 15], ['図書館ニュース', 10]];
  var T_VOTERS = 200, T_TOTAL = 0;
  T_TASKS.forEach(function (t) { T_TOTAL += t[1]; });
  var T_TOP = T_TASKS[0][1] + T_TASKS[1][1] + T_TASKS[2][1];
  var T_SHARE = pct(T_TOP, T_TOTAL), T_MAX = T_TASKS[0][1];
  if (T_TOTAL !== 460 || T_TOP !== 350 || T_SHARE !== 76 || T_TOTAL > T_VOTERS * 3) throw new Error('ux-users-tasks: data drifted');
  for (var tk = 1; tk < T_TASKS.length; tk++) if (T_TASKS[tk][1] > T_TASKS[tk - 1][1]) throw new Error('ux-users-tasks: tasks not sorted');
  var tPos = function (k, grouped) {
    if (!grouped) return [[24, 52], [200, 40], [110, 120], [250, 128], [40, 196], [196, 206]][k];
    var g = T_NOTES[k][1], n = 0;
    for (var j = 0; j < k; j++) if (T_NOTES[j][1] === g) n++;
    return [24 + g * 186, 64 + n * 52];
  };
  S.push({
    level: 'core', id: 'ux-users-tasks', title: '利用者とトップタスク', pillar: 'リサーチ', file: 'users-tasks.md',
    tag: '実際の利用者の行動を知り、<b>パターン</b>にまとめ、まず<b>トップタスク</b>のためにデザインします。',
    code: tN.code,
    html:
      I('uxb1-t-g0', 14, 34, '<span class="uxb-zl">通勤中の読書家</span>', { w: 178, h: 214, cls: 'uxb-zone blue hidden' }) +
      I('uxb1-t-g1', 200, 34, '<span class="uxb-zl">子ども連れの親</span>', { w: 178, h: 214, cls: 'uxb-zone green hidden' }) +
      T_NOTES.map(function (n, k) {
        var p = tPos(k, false);
        return I('uxb1-t-s' + k, p[0], p[1], n[0], { w: 150, cls: 'uxb-sticky amber hidden' });
      }).join('') +
      I('uxb1-t-home', 24, 40, '<div class="uxb-ph-t">市立図書館</div>' +
        '<div class="uxb-ph-btn">' + T_TASKS[0][0] + '</div><div class="uxb-ph-btn">' + T_TASKS[1][0] + '</div><div class="uxb-ph-btn">' + T_TASKS[2][0] + '</div>' +
        '<div class="uxb-ph-btn uxb-ghost">その他…</div>', { w: 170, cls: 'uxb-phone uxb1-home blue hidden' }) +
      I('uxb1-t-tail', 210, 70, '<div class="hd">「その他…」の中</div><div class="uxb-cap">' + T_TASKS.slice(3).map(function (t) { return t[0]; }).join(' · ') + '</div>', { w: 168, cls: 'card gray hidden' }) +
      I('uxb1-t-per', 14, 262, '<div class="hd">ペルソナ：遥、34歳</div><div class="uxb-cap">通勤40分 · 電子書籍を借りる · スマホで延長</div>' +
        '<div class="uxb-row"><span>根拠</span><b>6件中4件の面談</b></div>', { w: 364, cls: 'card blue hidden' }) +
      I('uxb1-t-bars', 396, 34, '<div class="hd">トップ3タスク · ' + T_VOTERS + ' 人</div>' + T_TASKS.map(function (t, k) {
        return '<div class="uxb-brow" id="uxb1-t-r' + k + '"><span>' + t[0] + '</span><div class="uxb-track"><i class="uxb-fill" id="uxb1-t-b' + k + '"></i></div><b>' + t[1] + '</b></div>';
      }).join('') + '<div class="uxb-cap" id="uxb1-t-sum">' + f('上位3つ = {1}票中{0}票 = {2}%', T_TOP, T_TOTAL, T_SHARE) + '</div>', { w: 384, cls: 'card gray hidden' }) +
      I('uxb1-t-job', 396, 300, '<div class="hd">ジョブストーリー</div>忙しい日に返却期限が来たとき、数秒で延長したい。そうすれば延滞料を払わずに済む。', { w: 384, cls: 'card purple hidden' }) +
      moral('uxb1-t-moral', 'まず根拠、そしてトップタスクのためにデザイン'),
    steps: [
      { line: tN.at('t', 'i', 'h1', 'r1'), say: '市立図書館が新しいアプリを作ります。チームはまず<b>6人の利用者と話し</b>、本を借りたり返したりする様子を観察します。', run: function (a) {
        T_NOTES.forEach(function (n, k) { a.later(160 * k, function () { a.show('uxb1-t-s' + k); }); });
      }, wait: 3400 },
      { line: tN.at('r2'), say: '付箋の1枚1枚は、利用者が<b>実際にしたことや言ったこと</b>です。「利用者はもっと機能を求めている」といった推測ではありません。', run: function (a) {
        a.flash('uxb1-t-s0 uxb1-t-s3');
      }, wait: 3200 },
      { line: tN.at('h2', 'a1'), say: '付箋をまとめると<b>2つのパターン</b>が見えます。電車で読む通勤者と、子どもを連れて来る親です。これが<b>親和図</b>です。', run: function (a) {
        a.show('uxb1-t-g0 uxb1-t-g1');
        T_NOTES.forEach(function (n, k) { var p = tPos(k, true); a.move('uxb1-t-s' + k, p[0], p[1]); tone(a, 'uxb1-t-s' + k, n[1] ? 'green' : 'blue'); });
      }, wait: 3800 },
      { line: tN.at('a2'), say: '<b>ペルソナ</b>は、1つのグループを1人の人物として表したものです。遥さんは4件の実際の面談から作られているので、チームは信頼できます。', run: function (a) {
        a.show('uxb1-t-per'); a.flash('uxb1-t-per');
      }, wait: 3600 },
      { line: tN.at('h3', 'v1'), say: f('次は<b>トップタスク</b>調査です。{0}人の利用者が、自分にとって大切なタスクを3つずつ選びます。', T_VOTERS), run: function (a) {
        a.show('uxb1-t-bars'); a.hide('uxb1-t-sum');
        T_TASKS.forEach(function (t, k) { a.later(120 * k, function () { a.css('uxb1-t-b' + k, 'width', pct(t[1], T_MAX) + '%'); }); });
      }, wait: 3600 },
      { line: tN.at('v2'), say: f('票は偏っています。上位3つのタスクが<b>{1}票中{0}票</b>、つまり<b>{2}%</b>を集め、残りの4つで残りを分け合います。', T_TOP, T_TOTAL, T_SHARE), run: function (a) {
        a.show('uxb1-t-sum'); a.add('uxb1-t-r0 uxb1-t-r1 uxb1-t-r2', 'uxb-top');
        [3, 4, 5, 6].forEach(function (k) { a.css('uxb1-t-b' + k, '--c', 'var(--gray)'); });
        a.flash('uxb1-t-sum');
      }, wait: 3800 },
      { line: tN.at('v3'), say: 'そこでホーム画面では、上位3つのタスクに<b>大きなボタン</b>を割り当てます。その他のタスクも「その他…」からワンタップで使えます。', run: function (a) {
        T_NOTES.forEach(function (n, k) { a.hide('uxb1-t-s' + k); }); a.hide('uxb1-t-g0 uxb1-t-g1');
        a.show('uxb1-t-home uxb1-t-tail'); a.flash('uxb1-t-home');
      }, wait: 3800 },
      { line: tN.at('h4', 'j1'), say: 'ニーズを<b>ジョブストーリー</b>で書きます。状況、目的、理由です。チームが利用者の本当の問題からぶれずに済みます。', run: function (a) {
        a.show('uxb1-t-job'); a.flash('uxb1-t-job');
      }, wait: 3600 },
      { line: tN.at('h5', 'k1'), say: 'まず<b>根拠</b>を集め、それからトップタスクのためにデザインしましょう。', run: function (a) {
        a.show('uxb1-t-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. User Flows ======================= */
  var fN = notes('ux-flows', [
    ['t', '# ユーザーフロー'],
    ['i', '利用者が入口から目的までたどる道筋'],
    ['b0', ''],
    ['h1', '# 描いてみる'],
    ['d1', '- 入口：利用者が始める場所'],
    ['d2', '- 四角 = ステップ、ひし形 = 判断'],
    ['d3', '- 終点：目的を達成'],
    ['b1', ''],
    ['h2', '# 問題を探す'],
    ['x1', '- 行き止まり：進むことも戻ることもできない'],
    ['x2', '- システムの都合だけのステップ'],
    ['x3', '- デザインで防げたはずのエラー'],
    ['b2', ''],
    ['h3', '# シンプルにする'],
    ['s1', '- ステップを削る、まとめる'],
    ['s2', '- 入力中にチェックする'],
    ['s3', '- 必ず戻る道を用意する'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['k1', '- ステップを減らし、行き止まりをなくす']
  ]);
  var F_OLD = ['ログイン画面', '「お忘れですか？」をタップ', 'メールを入力', '秘密の質問', 'メールを開く', 'パスワード設定', '再ログイン'];
  var F_NEW = ['「お忘れですか？」をタップ', 'メールを入力', '6桁のコードを入力', 'パスワード設定'];
  var F_DEC_OLD = 2, F_DEAD_OLD = 1, F_DEC_NEW = 0, F_DEAD_NEW = 0;
  if (F_OLD.length !== 7 || F_NEW.length !== 4 || F_OLD.length - F_NEW.length !== 3) throw new Error('ux-flows: data drifted');
  var fX = function (k) { return 20 + k * 110; };
  var fXn = function (k) { return 130 + k * 140; };
  S.push({
    level: 'core', id: 'ux-flows', title: 'ユーザーフロー', pillar: '構造', file: 'user-flows.md',
    tag: '<b>入口</b>から<b>目的</b>までの道筋を描き、ステップを削って行き止まりをなくします。',
    code: fN.code,
    html:
      svg(wire('uxb1-f-w0', 'M 30 96 L 790 96', { cls: 'hidden' }) +
        wire('uxb1-f-w1', 'M 395 118 L 395 168', { cls: 'hidden' }) +
        wire('uxb1-f-w2', 'M 615 118 L 615 168', { cls: 'hidden' }) +
        wire('uxb1-f-w3', 'M 130 318 L 690 318', { cls: 'hidden' })) +
      I('uxb1-f-start', 20, 34, '入口', { w: 90, cls: 'uxb-tag blue hidden' }) +
      I('uxb1-f-goal', 680, 34, '目的', { w: 100, cls: 'uxb-tag green hidden' }) +
      F_OLD.map(function (s, k) {
        return I('uxb1-f-o' + k, fX(k), 74, s, { w: 100, cls: 'uxb-node gray hidden' + (k === 0 || k === F_OLD.length - 1 ? ' uxb-end' : '') });
      }).join('') +
      I('uxb1-f-d0', 355, 162, '正解？', { w: 80, h: 80, cls: 'uxb-dec amber hidden' }) +
      I('uxb1-f-d1', 575, 162, '十分に強い？', { w: 80, h: 80, cls: 'uxb-dec amber hidden' }) +
      I('uxb1-f-dead', 220, 186, 'いいえ → 24時間ロック', { w: 126, cls: 'uxb-tag red hidden' }) +
      I('uxb1-f-err', 440, 186, 'いいえ → 最初から', { w: 126, cls: 'uxb-tag red hidden' }) +
      I('uxb1-f-cnt', 20, 156, '<div class="hd">数える</div>' +
        '<div class="uxb-row"><span>ステップ</span><b id="uxb1-f-c0">' + F_OLD.length + '</b></div>' +
        '<div class="uxb-row"><span>判断</span><b id="uxb1-f-c1">' + F_DEC_OLD + '</b></div>' +
        '<div class="uxb-row"><span>行き止まり</span><b id="uxb1-f-c2">' + F_DEAD_OLD + '</b></div>', { w: 190, cls: 'card amber hidden' }) +
      F_NEW.map(function (s, k) {
        return I('uxb1-f-n' + k, fXn(k), 296, s, { w: 120, cls: 'uxb-node green hidden' + (k === F_NEW.length - 1 ? ' uxb-end' : '') });
      }).join('') +
      I('uxb1-f-live', 676, 344, '入力中にルールが緑になる', { w: 120, cls: 'uxb-tag green hidden' }) +
      I('uxb1-f-auto', 20, 352, 'その後、自動でログイン', { w: 200, cls: 'uxb-tag blue hidden' }) +
      moral('uxb1-f-moral', 'ステップを減らし、行き止まりをなくす'),
    steps: [
      { line: fN.at('t', 'i'), say: 'パスワードを忘れた利用者がいます。<b>ユーザーフロー</b>は、始まりから目的（アカウントに戻ること）までのすべてのステップを示します。', run: function (a) {
        a.show('uxb1-f-start uxb1-f-goal'); a.flash('uxb1-f-start uxb1-f-goal');
      }, wait: 3400 },
      { line: fN.at('h1', 'd1', 'd2', 'd3'), say: f('今のフローは、ログイン画面に始まりログイン画面に戻るまで<b>{0}ステップ</b>です。', F_OLD.length), run: function (a) {
        a.show('uxb1-f-w0'); a.draw('uxb1-f-w0');
        F_OLD.forEach(function (s, k) { a.later(150 * k, function () { a.show('uxb1-f-o' + k); }); });
      }, wait: 3600 },
      { line: fN.at('d2', 'h2', 'x1'), say: 'ひし形は<b>判断</b>です。秘密の質問を間違えると1日ロックされます。これが<b>行き止まり</b>です。', run: function (a) {
        a.show('uxb1-f-w1 uxb1-f-w2 uxb1-f-d0 uxb1-f-d1 uxb1-f-dead uxb1-f-err'); a.draw('uxb1-f-w1 uxb1-f-w2');
        tone(a, 'uxb1-f-o3 uxb1-f-o5', 'amber'); a.flash('uxb1-f-dead');
      }, wait: 3800 },
      { line: fN.at('x1', 'x2', 'x3'), say: f('数えてみます。<b>{0}ステップ</b>、<b>判断{1}つ</b>、<b>行き止まり{2}つ</b>。どれも人があきらめる場所です。', F_OLD.length, F_DEC_OLD, F_DEAD_OLD), run: function (a) {
        a.show('uxb1-f-cnt'); a.flash('uxb1-f-cnt');
      }, wait: 3600 },
      { line: fN.at('x2', 's1'), say: 'システムの都合だけのステップがあります。秘密の質問と2回目のログインは不要です。メールのコードで本人確認はできています。', run: function (a) {
        a.add('uxb1-f-o0 uxb1-f-o3 uxb1-f-o6', 'uxb-cut'); a.hide('uxb1-f-dead'); a.flash('uxb1-f-o3');
      }, wait: 3800 },
      { line: fN.at('h3', 's1'), say: f('新しいフローは<b>{0}ステップ</b>です。メール内の短いコードが、別のアプリでリンクを開く手間に代わります。', F_NEW.length), run: function (a) {
        a.show('uxb1-f-w3'); a.draw('uxb1-f-w3');
        F_NEW.forEach(function (s, k) { a.later(180 * k, function () { a.show('uxb1-f-n' + k); }); });
      }, wait: 3600 },
      { line: fN.at('x3', 's2'), say: 'パスワードのルールは<b>入力中に緑になる</b>ので、「強度が足りません」で最初に戻されることはありません。', run: function (a) {
        a.show('uxb1-f-live'); a.add('uxb1-f-o5 uxb1-f-d1 uxb1-f-err', 'uxb-cut'); a.flash('uxb1-f-live');
      }, wait: 3600 },
      { line: fN.at('s3', 's1'), say: f('新しいパスワードを設定すると<b>自動でログイン</b>します。ステップ {0} → {1}、行き止まり {2} → {3}。', F_OLD.length, F_NEW.length, F_DEAD_OLD, F_DEAD_NEW), run: function (a) {
        a.show('uxb1-f-auto');
        a.set('uxb1-f-c0', F_OLD.length + ' → ' + F_NEW.length); a.set('uxb1-f-c1', F_DEC_OLD + ' → ' + F_DEC_NEW); a.set('uxb1-f-c2', F_DEAD_OLD + ' → ' + F_DEAD_NEW);
        tone(a, 'uxb1-f-cnt', 'green');
      }, wait: 3800 },
      { line: fN.at('h4', 'k1'), say: '<b>ステップを減らし</b>、行き止まりをなくしましょう。', run: function (a) {
        a.show('uxb1-f-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ux-what': {
      facts: [
        ['UX', 'ユーザー体験：製品やサービスで目的を達成しようとする間に、人が出会うすべてのこと'],
        ['UI', 'ユーザーインターフェース：人が使う画面、操作部品、テキスト'],
        ['ユーザビリティ', '人が製品をどれだけ簡単に覚え、エラーなく使い、目的を達成できるか（ISO 9241-11 では有効さ、効率、満足度で表す）'],
        ['5つの段階', 'Jesse James Garrett のモデル：戦略、要件、構造、骨格、表層。抽象から具体へ']
      ],
      pitfalls: [
        'UX を「きれいにすること」と考えること。問題の多くは色ではなく、流れ、コンテンツ、ルールにある。',
        '自分のためにデザインすること。製品をよく知りすぎていて、初めての人がつまずく場所が見えない。',
        '実際の利用者が試す様子を見ずに、会議での意見でデザインを判断すること。'
      ],
      uses: [
        '予約、登録、購入の流れ。離脱した利用者はそのまま売上の損失になる。',
        '社内ツール。わかりやすい画面は、毎日すべてのタスクでスタッフの時間を節約する。'
      ],
      interview: [
        { q: 'UX と UI の違いは何ですか？', a: 'UI は画面と操作部品です。UX は目的を達成するまでの体験全体で、流れ、コンテンツ、速さ、サポート、画面の外で起きることも含みます。美しい UI でも UX が悪いことはあります。' },
        { q: 'リデザインで UX が改善したことを、どう示しますか？', a: '同じタスクを実際の利用者で前後に試し、タスク成功率、タスク時間、エラーを比べます。そのうえで完了率などの実データで確認します。' }
      ]
    },
    'ux-users-tasks': {
      facts: [
        ['ユーザーインタビュー', '要望ではなく、過去の行動について聞く1対1の対話（「最後に〜したときのことを教えてください」）'],
        ['親和図', 'リサーチのメモを似たものどうしでまとめ、テーマを見つける方法'],
        ['ペルソナ', 'リサーチデータから作った、1つの利用者グループの短いプロフィール'],
        ['トップタスク', '調査手法：長い一覧から利用者が最も大切なタスクを選ぶ。たいてい少数のタスクに票が集まる'],
        ['ジョブストーリー', '「［状況］のとき、［動機］したい。そうすれば［結果］できる」']
      ],
      pitfalls: [
        'リサーチの裏付けなしに、会議で作ったペルソナ。',
        '「機能Xを使いますか？」と聞くこと。人は自分の行動を予測するのが苦手。',
        'ホーム画面ですべてのタスクに同じ広さを与え、大切なタスクが埋もれること。'
      ],
      uses: [
        'ホーム画面やメインメニューに何を置くかを決めるとき。',
        '意見ではなくデータで、関係者と優先順位を合意するとき。'
      ],
      interview: [
        { q: '何人にインタビューし、何を聞きますか？', a: '多くの場合、利用者グループごとに5〜8人、答えが繰り返し始めるまでです。何が欲しいかではなく、実際の過去の出来事を聞き、タスクをする様子を観察します。' }
      ]
    },
    'ux-flows': {
      facts: [
        ['ユーザーフロー', '利用者が入口から目的までに通るステップと判断を表した図'],
        ['ハッピーパス', 'すべてがうまくいったときの流れ'],
        ['行き止まり', '進む道も戻る道もはっきりしない状態'],
        ['インラインバリデーション', '送信後ではなく、入力中に内容をチェックすること']
      ],
      pitfalls: [
        'ハッピーパスだけを描き、エラー、タイムアウト、戻るボタンを忘れること。',
        'バックエンドの都合だけで存在するステップを残すこと。',
        '本当のコストであることが多い判断や待ち時間ではなく、画面の数を数えること。'
      ],
      uses: [
        '登録、パスワード再設定、購入、解約の流れを計画するとき。',
        '画面を描く前に、変更内容を開発者やテスターに説明するとき。'
      ],
      interview: [
        { q: '長いフローをどうシンプルにしますか？', a: '図にして、ステップ・判断・行き止まりを数え、利用者の役に立たないステップを削り、入力中のチェックでエラーを防ぎ、必ず戻る道を用意します。' }
      ]
    }
  });
})();
