/* Communication & Influence track — Intermediate lessons (level 'mid'): persuasion with integrity,
 * presenting, writing clearly. Stage is 800 x 450 px; the right-hand panel is a NOTES panel
 * (lang: 'notes'). Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * People are simple schematic SVG figures (managers wear a tie); moods change the mouth.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: intermediate.css (cm2-*). */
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="cm2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="cm2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="cm2-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="cm2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="cm2-eye" cx="27" cy="18.5" r="1.8"/><circle class="cm2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="cm2-mo cm2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="cm2-mo cm2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="cm2-mo cm2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b id="' + id + '-n">' + name + '</b><small id="' + id + '-r">' + (role || '') + '</small>',
      { w: 64, cls: 'cm2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'cm2-hap cm2-sad'); if (m) a.add(id, 'cm2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'cm2-bub cm2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html, t) { a.text(id, html); if (t) tone(a, id, t); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. Persuasion with Integrity ======================= */
  var psCode = [
    '# 誠実な説得',
    '目標：「イエス」が相手のためになる理由を理解してもらう',
    '（だまして言わせるのではない）',
    '',
    '# アリストテレスの 3 つの説得要素',
    'Ethos：信頼性（なぜあなたを信頼できるのか？）',
    'Logos：論理と証拠',
    'Pathos：感情と価値観',
    '- 強い主張は 3 つすべてを使う',
    '',
    '# Asha が Ken にテストツールを依頼',
    'Ethos：「バグ報告のトリアージを 6 か月担当してきました」',
    'Logos：「先四半期、42 件のバグが顧客まで届きました」',
    '  「ツールを使うチームはそれを半減させています」',
    'Pathos：「金曜夜の障害はもう誰も望んでいません」',
    '',
    '# Cialdini の原理（『Influence』、1984 年）',
    '返報性、コミットメント、社会的証明、',
    '権威、好意、希少性、一体性（2016 年に追加）',
    '',
    '# 誠実に使う',
    '✓ 社会的証明：「すでに 2 チームが使っています」（事実）',
    '✓ コミットメント：小さなパイロットから始める',
    '✓ 返報性：「パイロットは私が運営します」',
    '✗ 偽の希少性：「明日には価格が 2 倍になります！」',
    '',
    '# 誠実さのテスト',
    '- すべての主張は真実か？',
    '- 相手にとっても良いことか？',
    '- 自分のやり方を相手に見られても平気か？'
  ];
  var psAt = finder(psCode, 'persuasion');
  /* Ken's buy-in (0-100): start, then + ethos, + logos, + pathos, + honest principles */
  var BUY = [20], GAIN = [15, 25, 20, 10], FAKE = 30;
  GAIN.forEach(function (g, k) { BUY.push(BUY[k] + g); });
  /* the evidence: escaped bugs, cut rate, hours to fix each one after release */
  var BUGS = 42, CUT = 0.5, FIX_H = 3, FEWER = BUGS * CUT, SAVED = FEWER * FIX_H;
  if (BUY[4] !== 90 || FAKE >= BUY[1] || FEWER !== 21 || SAVED !== 63) throw new Error('persuasion: data');
  /* Cialdini's seven principles: [name, short meaning] */
  var CIAL = [['返報性', '先に与える'], ['コミットメント', 'まず小さな「イエス」'], ['社会的証明', '自分たちのような人もやっている'],
    ['権威', '本物の専門性'], ['好意', '好きな人の言うこと'], ['希少性', '希少・まもなく終了'], ['一体性', '共通の「私たち」']];
  if (CIAL.length !== 7) throw new Error('persuasion: principles');
  var NODES = [['ethos', 'Ethos', '信頼性', 175, 44, 'blue'], ['logos', 'Logos', '根拠', 40, 112, 'green'], ['pathos', 'Pathos', '感情', 310, 112, 'purple']];
  var node = function (a, on) { /* on: list of node indexes lit */
    NODES.forEach(function (n, k) { var id = 'cm2-ps-' + n[0]; tone(a, id, on.indexOf(k) >= 0 ? n[5] : 'gray'); a.rm(id, 'cm2-on'); if (on.indexOf(k) >= 0) a.add(id, 'cm2-on'); });
  };
  var buy = function (a, v, label, t) {
    a.css('cm2-ps-fill', 'width', v + '%'); a.set('cm2-ps-val', v + ' / 100'); a.text('cm2-ps-lab', label); tone(a, 'cm2-ps-meter', t);
  };
  /* marks on the principle rows: m = { index: 'ok' | 'no' } */
  var cmark = function (a, m) {
    CIAL.forEach(function (c, k) {
      var r = 'cm2-ps-c' + k, v = m[k];
      tone(a, r, v === 'ok' ? 'green' : v === 'no' ? 'red' : 'gray');
      a.text('cm2-ps-m' + k, v === 'ok' ? '✓' : v === 'no' ? '✗' : '');
    });
  };
  S.push({
    level: 'mid', id: 'persuasion', title: '誠実な説得', pillar: '影響力', file: 'persuasion.md',
    tag: '信頼性・証拠・感情（<b>エトス、ロゴス、パトス</b>）と Cialdini の原理を、誠実に使います。',
    code: psCode.join('\n'),
    html: svg(
      wire('cm2-ps-l1', 'M 230 88 L 120 114', { cls: 'dashed', marker: 'none' }) +
      wire('cm2-ps-l2', 'M 230 88 L 340 114', { cls: 'dashed', marker: 'none' }) +
      wire('cm2-ps-l3', 'M 150 136 L 310 136', { cls: 'dashed', marker: 'none' })) +
      NODES.map(function (n) {
        return I('cm2-ps-' + n[0], n[3], n[4], '<b>' + n[1] + '</b><small>' + n[2] + '</small>', { w: 110, cls: 'cm2-node gray hidden' });
      }).join('') +
      fig('cm2-ps-asha', 70, 290, 'Asha', 'QA リーダー', 'blue hidden') +
      fig('cm2-ps-ken', 362, 290, 'Ken', '開発マネージャー', 'amber cm2-mgr hidden') +
      bub('cm2-ps-ba', 20, 188, 262, 'bl', 'blue') +
      bub('cm2-ps-bk', 292, 206, 160, 'br', 'amber') +
      I('cm2-ps-tag', 330, 250, '', { cls: 'cm2-tag gray hidden' }) +
      I('cm2-ps-meter', 490, 46, '<div class="hd">Ken の納得度</div><div class="cm2-bar"><span class="cm2-fill" id="cm2-ps-fill" style="width:' + BUY[0] + '%"></span></div>' +
        '<div class="cm2-scl"><span id="cm2-ps-lab">まだ迷っている</span><b id="cm2-ps-val">' + BUY[0] + ' / 100</b></div>', { w: 290, cls: 'card gray hidden' }) +
      I('cm2-ps-ev', 490, 146, '<div class="hd">証拠（ロゴス）</div>' +
        '<div class="cm2-kv"><span>先四半期に顧客まで届いたバグ</span><b>' + BUGS + '</b></div>' +
        '<div class="cm2-kv"><span>ツール導入チームでの削減率</span><b>' + Math.round(CUT * 100) + '%</b></div>' +
        '<div class="cm2-kv"><span>流出バグの削減</span><b>' + FEWER + '</b></div>' +
        '<div class="cm2-kv"><span>リリース後の 1 件あたり修正時間</span><b>' + FIX_H + ' h</b></div>' +
        '<div class="cm2-kv cm2-tot"><span>四半期あたりの節約時間</span><b>' + SAVED + ' h</b></div>', { w: 290, cls: 'card green hidden' }) +
      I('cm2-ps-cial', 490, 146, '<div class="hd">Cialdini の原理</div>' + CIAL.map(function (c, k) {
        return '<div class="cm2-crow gray" id="cm2-ps-c' + k + '"><b>' + c[0] + '</b><span>' + c[1] + '</span><i id="cm2-ps-m' + k + '"></i></div>';
      }).join(''), { w: 290, cls: 'card purple hidden' }) +
      I('cm2-ps-test', 490, 146, '<div class="hd">誠実さのテスト</div>' +
        '<div class="cm2-q green"><i>1</i>すべての主張は真実か？</div>' +
        '<div class="cm2-q green"><i>2</i>相手にとっても良いことか？</div>' +
        '<div class="cm2-q green"><i>3</i>自分のやり方を相手に見られても平気か？</div>', { w: 290, cls: 'card green hidden' }) +
      moral('cm2-ps-moral', '相手のためにもなる、真実の理由で説得する'),
    steps: [
      { line: psAt('目標：「イエス」', '（だまして'), say: '説得とは、<b>イエス</b>が相手のためになる理由を理解してもらうことです。だまして言わせることではありません。', run: function (a) {
        a.show('cm2-ps-asha cm2-ps-ken cm2-ps-meter'); buy(a, BUY[0], 'まだ迷っている', 'gray');
        talk(a, 'cm2-ps-ba', '「自動テストツールを購入できませんか？」');
        a.later(600, function () { talk(a, 'cm2-ps-bk', '「うーん。なぜ？」'); });
      }, wait: 3000 },
      { line: psAt('Ethos：信頼性', 'Logos：論理', 'Pathos：感情', '- 強い主張'), say: 'アリストテレスは 3 つの説得要素を挙げました。<b>エトス</b>（信頼性）、<b>ロゴス</b>（証拠）、<b>パトス</b>（感情）です。強い主張は 3 つすべてを使います。', run: function (a) {
        a.hide('cm2-ps-ba cm2-ps-bk');
        a.show('cm2-ps-ethos cm2-ps-logos cm2-ps-pathos'); a.draw('cm2-ps-l1 cm2-ps-l2 cm2-ps-l3'); node(a, []);
        NODES.forEach(function (n, k) { a.later(k * 300, function () { a.flash('cm2-ps-' + n[0]); }); });
      }, wait: 3200 },
      { line: psAt('Ethos：「バグ報告'), say: 'まずは<b>エトス</b>です。この件で、なぜ Ken は Asha を信頼すべきでしょうか？ Asha は 6 か月間、バグ報告のトリアージを担当してきました。', run: function (a) {
        node(a, [0]); a.hide('cm2-ps-bk');
        talk(a, 'cm2-ps-ba', '「バグ報告のトリアージを 6 か月担当してきました。」');
        buy(a, BUY[1], '聞いている', 'blue');
      }, wait: 3200 },
      { line: psAt('Logos：「先四半期、42 件', '「ツールを使うチーム'), say: '<b>ロゴス</b>：証拠です。 ' + BUGS + ' 件のバグが顧客まで届きました。これを半減できれば、四半期で約 <b>' + SAVED + ' 時間</b>の節約になります。', run: function (a) {
        node(a, [0, 1]); a.show('cm2-ps-ev'); a.hide('cm2-ps-cial cm2-ps-test');
        talk(a, 'cm2-ps-ba', '“' + BUGS + ' 件のバグが先四半期に顧客まで届きました。ツールを使うチームはそれを半減させています。”');
        buy(a, BUY[2], '興味あり', 'green');
      }, wait: 3600 },
      { line: psAt('Pathos：「金曜夜'), say: '<b>パトス</b>：Ken が大切にしていることにつなげます。金曜夜の障害はもう誰も望んでいません。', run: function (a) {
        node(a, [0, 1, 2]); a.hide('cm2-ps-tag');
        talk(a, 'cm2-ps-ba', '「金曜夜の障害は、もう誰も望んでいませんよね。」');
        a.later(600, function () { talk(a, 'cm2-ps-bk', '「確かに。あれはきつかった。」'); });
        mood(a, 'cm2-ps-ken', 'hap'); buy(a, BUY[3], 'イエスに傾いている', 'green');
      }, wait: 3400 },
      { line: psAt('# Cialdini', '返報性、コミットメント', '権威、好意'), say: 'Robert Cialdini は、人が「イエス」と言いたくなる<b>原理</b>を示しました。効果があるからこそ、役にも立てば害にもなります。', run: function (a) {
        a.hide('cm2-ps-ev cm2-ps-test cm2-ps-ba cm2-ps-bk cm2-ps-tag'); a.show('cm2-ps-cial'); cmark(a, {});
        mood(a, 'cm2-ps-ken', null); mood(a, 'cm2-ps-asha', null); buy(a, BUY[3], 'イエスに傾いている', 'green');
      }, wait: 3200 },
      { line: psAt('✓ 社会的証明', '✓ コミットメント', '✓ 返報性'), say: '<b>誠実に</b>使います。事実に基づく社会的証明、まず小さなパイロット（コミットメント）、そして Asha が自ら運営を申し出ること（返報性）です。', run: function (a) {
        a.hide('cm2-ps-tag'); mood(a, 'cm2-ps-ken', 'hap'); mood(a, 'cm2-ps-asha', null);
        cmark(a, { 0: 'ok', 1: 'ok', 2: 'ok' });
        talk(a, 'cm2-ps-ba', '「すでに 2 チームが使っています。4 週間のパイロットを試しませんか？ 私が運営します。」', 'blue');
        buy(a, BUY[4], '試す気になった', 'green');
      }, wait: 3600 },
      { line: psAt('✗ 偽の希少性'), say: '誘惑は<b>偽の</b>緊急性です。事実でないと Ken に知られたら、この依頼だけでなく信頼そのものが崩れます。', run: function (a) {
        cmark(a, { 0: 'ok', 1: 'ok', 2: 'ok', 5: 'no' }); a.hide('cm2-ps-bk');
        talk(a, 'cm2-ps-ba', '✗ 「今決めてください、明日には価格が 2 倍です！」', 'red');
        mood(a, 'cm2-ps-ken', 'sad'); mood(a, 'cm2-ps-asha', null);
        a.show('cm2-ps-tag'); a.text('cm2-ps-tag', '信頼 ↓'); tone(a, 'cm2-ps-tag', 'red'); a.flash('cm2-ps-tag', 'shake');
        buy(a, FAKE, '彼に知られたら', 'red');
      }, wait: 3600 },
      { line: psAt('- すべての主張', '- 相手にとっても', '- 自分のやり方'), say: '<b>誠実さのテスト</b>：すべての主張が真実で、相手のためにもなり、自分のやり方を相手に見られても平気であること。', run: function (a) {
        a.hide('cm2-ps-cial cm2-ps-tag cm2-ps-ba cm2-ps-bk'); a.show('cm2-ps-test'); a.flash('cm2-ps-test');
        mood(a, 'cm2-ps-ken', null); buy(a, BUY[4], '試す気になった', 'green');
      }, wait: 3400 },
      { line: psAt('目標：「イエス」'), say: 'Ken は<b>パイロット</b>に同意します。誠実な説得は「イエス」を勝ち取り、次回のための信頼も守ります。', run: function (a) {
        talk(a, 'cm2-ps-bk', '「わかった、4 週間のパイロットをやろう。」');
        mood(a, 'cm2-ps-ken', 'hap'); mood(a, 'cm2-ps-asha', 'hap'); a.show('cm2-ps-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Presenting ======================= */
  var prCode = [
    '# プレゼンテーション',
    '発表は文書ではない：',
    '- 聞き手はスクロールして戻れない',
    '- 聞くか読むか、どちらか一方だけ',
    '',
    '# 1 スライドに 1 つのアイデア',
    '- タイトル = メッセージを文で書く',
    '  ✗ “Q3 チェックアウト報告”',
    '  ✓ “チェックアウトのエラーが 40% 減少”',
    '- 数字か図を 1 つ、言葉は少なく',
    '',
    '# シンプルな構成',
    'オープニング：なぜ重要か + 結論',
    '本論：3 つのポイント、道しるべ付き',
    'クロージング：まとめ + 明確な依頼を 1 つ',
    '',
    '# 10 分間のプラン',
    'オープニング 1 分 · 3 つのポイント × 2.5 分 · クロージング 1.5 分',
    '',
    '# 声に出してリハーサル',
    '- 時間を計る。速く話さず、内容を削る',
    '- 通し 3 回：13:40 → 11:20 → 9:50',
    '',
    '# 話し方',
    '- 要点の後に間を取る',
    '- スライドではなく人を見る',
    '- 緊張は普通のこと。ゆっくり話す'
  ];
  var prAt = finder(prCode, 'presenting');
  /* talk plan in minutes: [label, minutes, tone] */
  var PLAN = [['open', 1, 'blue'], ['ポイント 1', 2.5, 'green'], ['ポイント 2', 2.5, 'green'], ['ポイント 3', 2.5, 'green'], ['close', 1.5, 'amber']];
  var TOTAL = PLAN.reduce(function (s, p) { return s + p[1]; }, 0);
  /* rehearsal run times in seconds vs the 10-minute slot */
  var RUNS = [13 * 60 + 40, 11 * 60 + 20, 9 * 60 + 50], SLOT = 600, MAXS = 900;
  var mmss = function (s) { var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; };
  /* the headline number: failed checkouts 5% (June) -> 3% (September) */
  var ERR0 = 5, ERR1 = 3, DROP = Math.round((ERR0 - ERR1) / ERR0 * 100);
  if (TOTAL !== 10 || RUNS[0] <= SLOT || RUNS[2] > SLOT || mmss(RUNS[2]) !== '9:50' || DROP !== 40) throw new Error('presenting: data');
  /* slides: [title, big, sub]. 0 = title slide, 1 = wall of text, 2..6 = the five one-idea slides */
  var WALL = ['6 月から 9 月にかけてチェックアウトのエラー率が改善', '根本原因分析：カードのタイムアウト、住所のバグ', 'リトライ処理を 7 月に追加、8 月にテスト',
    '住所検証を書き直し（shared lib v2）', 'オンコール向けに監視ダッシュボードを更新', 'モバイルアプリは旧チェックアウトコードのまま',
    '提案：Q1 に修正をモバイルへ移植', 'エンジニア 2 名 × 6 週間、加えて QA の時間が必要'];
  var SL = [
    ['チェックアウト プロジェクト', '', 'チーム報告 · ShopCo'],
    ['Q3 チェックアウト報告', '', ''],
    ['以前はチェックアウトの 20 回に 1 回が失敗', ERR0 + '%', '6 月に失敗したチェックアウトの割合'],
    ['チェックアウトのエラー減少率 ' + DROP + '%', ERR0 + '% → ' + ERR1 + '%', '失敗したチェックアウト（6 月 vs 9 月）'],
    ['失敗の大半はカードのタイムアウト', '70%', '失敗したチェックアウトに占める割合'],
    ['次はモバイル：同じ修正で、より多くの利用者へ', '60%', 'モバイル経由の注文の割合'],
    ['依頼：3 月 1 日までにモバイル展開の承認を', '2 × 6', 'エンジニア × 週']
  ];
  var THUMB = ['open', '1', '2', '3', 'ask'];
  var slide = function (a, k) {
    var s = SL[k], body;
    if (k === 1) body = '<ul class="cm2-wall">' + WALL.map(function (w) { return '<li>' + w + '</li>'; }).join('') + '</ul>';
    else body = (s[1] ? '<div class="cm2-big">' + s[1] + '</div>' : '') + (s[2] ? '<div class="cm2-sub">' + s[2] + '</div>' : '');
    a.text('cm2-pr-slide', '<div class="cm2-st' + (k === 1 ? ' cm2-small' : '') + '">' + s[0] + '</div>' + body);
    tone(a, 'cm2-pr-slide', k === 1 ? 'red' : k === 6 ? 'amber' : 'blue');
    THUMB.forEach(function (t, j) { a.rm('cm2-pr-t' + j, 'cm2-on'); if (j === k - 2) a.add('cm2-pr-t' + j, 'cm2-on'); });
  };
  var seg = function (a, on) { PLAN.forEach(function (p, j) { a.rm('cm2-pr-g' + j, 'cm2-on'); if (on.indexOf(j) >= 0) a.add('cm2-pr-g' + j, 'cm2-on'); }); };
  var row = function (a, on) { [0, 1, 2].forEach(function (j) { a.rm('cm2-pr-p' + j, 'cm2-on'); if (j === on) a.add('cm2-pr-p' + j, 'cm2-on'); }); };
  var aud = function (a, m) { a.rm('cm2-pr-a0 cm2-pr-a1 cm2-pr-a2', 'cm2-hap cm2-sad'); if (m) a.add('cm2-pr-a0 cm2-pr-a1 cm2-pr-a2', 'cm2-' + m); };
  var runs = function (a, n) { RUNS.forEach(function (r, j) { if (j < n) a.show('cm2-pr-r' + j); else a.hide('cm2-pr-r' + j); }); };
  S.push({
    level: 'mid', id: 'presenting', title: 'プレゼンテーション', pillar: '話す', file: 'presenting.md',
    tag: '明確な<b>構成</b>、1 スライドに 1 つのアイデア、声に出した<b>リハーサル</b>で、ただの報告が記憶に残る発表に変わります。',
    code: prCode.join('\n'),
    html:
      I('cm2-pr-slide', 20, 44, '', { w: 300, h: 170, cls: 'cm2-slide blue hidden' }) +
      I('cm2-pr-thumbs', 20, 224, THUMB.map(function (t, j) { return '<span class="cm2-th" id="cm2-pr-t' + j + '">' + t + '</span>'; }).join(''), { w: 300, cls: 'cm2-thumbs hidden' }) +
      fig('cm2-pr-you', 384, 222, 'Asha', 'presenting', 'blue hidden') +
      fig('cm2-pr-a0', 40, 300, 'Ken', 'マネージャー', 'amber cm2-mgr hidden') +
      fig('cm2-pr-a1', 150, 300, 'Mia', 'プロダクト', 'purple hidden') +
      fig('cm2-pr-a2', 260, 300, 'Raj', '経理', 'green hidden') +
      bub('cm2-pr-bub', 326, 112, 150, 'br', 'blue') +
      I('cm2-pr-tag', 92, 264, '聞かずに読んでいる', { cls: 'cm2-tag red hidden' }) +
      I('cm2-pr-ttl', 490, 46, '<div class="hd">スライドのタイトル</div>' +
        '<div class="cm2-xrow red">✗ Q3 チェックアウト報告 <small>話題</small></div>' +
        '<div class="cm2-xrow green">✓ チェックアウトのエラーが ' + DROP + '% 減少 <small>メッセージ</small></div>', { w: 290, cls: 'card gray hidden' }) +
      I('cm2-pr-plan', 490, 46, '<div class="hd">発表プラン · ' + TOTAL + ' 分</div>' +
        '<div class="cm2-prow blue" id="cm2-pr-p0"><b>オープニング</b><span>なぜ重要か + 結論</span></div>' +
        '<div class="cm2-prow green" id="cm2-pr-p1"><b>本論</b><span>3 つのポイント、道しるべ付き</span></div>' +
        '<div class="cm2-prow amber" id="cm2-pr-p2"><b>クロージング</b><span>まとめ + 明確な依頼を 1 つ</span></div>' +
        '<div class="cm2-segs hidden" id="cm2-pr-segs">' + PLAN.map(function (p, j) {
          return '<span class="cm2-seg ' + p[2] + '" id="cm2-pr-g' + j + '" style="width:' + (p[1] / TOTAL * 100) + '%">' + p[1] + '</span>';
        }).join('') + '</div>', { w: 290, cls: 'card gray hidden' }) +
      I('cm2-pr-runs', 490, 234, '<div class="hd">リハーサル（声に出して）</div>' + RUNS.map(function (r, j) {
        var t = r > SLOT ? 'red' : 'green';
        return '<div class="cm2-run ' + t + ' hidden" id="cm2-pr-r' + j + '"><b>通し ' + (j + 1) + '</b><span class="cm2-rbar"><span style="width:' + (r / MAXS * 100) + '%"></span>' +
          '<i style="left:' + (SLOT / MAXS * 100) + '%"></i></span><em>' + mmss(r) + '</em></div>';
      }).join('') + '<div class="cm2-rnote">線 = ' + (SLOT / 60) + '分の持ち時間</div>', { w: 290, cls: 'card gray hidden' }) +
      I('cm2-pr-dlv', 490, 234, '<div class="hd">話し方</div>' +
        '<div class="row"><span class="chip blue">⏸ 要点の後に間を取る</span><span class="chip green">👀 人を見る</span>' +
        '<span class="chip purple">🐢 ゆっくり話す</span></div>', { w: 290, cls: 'card gray hidden' }) +
      moral('cm2-pr-moral', '要点を伝え、アイデアは 1 つずつ見せ、声に出してリハーサルする'),
    steps: [
      { line: prAt('発表は文書ではない', '- 聞き手はスクロール'), say: '発表は<b>文書ではありません</b>。聞き手は一度しか聞けず、スクロールして戻ることもできません。', run: function (a) {
        a.show('cm2-pr-slide cm2-pr-you cm2-pr-a0 cm2-pr-a1 cm2-pr-a2'); a.hide('cm2-pr-thumbs cm2-pr-tag cm2-pr-bub');
        slide(a, 0); aud(a, null);
      }, wait: 3000 },
      { line: prAt('- 聞くか読むか'), say: '文字だらけのスライドは注意を分散させます。聞き手は話を聞かずに、スライドを<b>読んで</b>しまいます。', run: function (a) {
        slide(a, 1); a.hide('cm2-pr-thumbs cm2-pr-ttl'); aud(a, 'sad');
        a.show('cm2-pr-tag'); a.flash('cm2-pr-tag');
        talk(a, 'cm2-pr-bub', '「ええと、ここにあるように…」');
      }, wait: 3200 },
      { line: prAt('# 1 スライドに 1 つのアイデア', '- タイトル = メッセージ', '✗ “Q3', '✓ “チェックアウトのエラー', '- 数字か図を 1 つ'), say: '<b>1 スライドに 1 つのアイデア</b>。タイトルでメッセージを文として述べ、1 つの数字でそれを支えます。', run: function (a) {
        slide(a, 3); a.hide('cm2-pr-tag cm2-pr-bub cm2-pr-plan'); a.show('cm2-pr-thumbs cm2-pr-ttl'); a.flash('cm2-pr-ttl'); aud(a, null);
      }, wait: 3600 },
      { line: prAt('# シンプルな構成', 'オープニング：なぜ', '本論：3 つ', 'クロージング：まとめ'), say: 'シンプルな構成：結論を示す<b>オープニング</b>、3 つのポイントからなる<b>本論</b>、依頼を 1 つ示す<b>クロージング</b>です。', run: function (a) {
        a.hide('cm2-pr-ttl cm2-pr-bub'); a.show('cm2-pr-plan'); a.hide('cm2-pr-segs'); row(a, -1); seg(a, []);
        slide(a, 2);
        [0, 1, 2].forEach(function (j) { a.later(j * 300, function () { a.flash('cm2-pr-p' + j); }); });
      }, wait: 3400 },
      { line: prAt('オープニング：なぜ', 'オープニング 1 分'), say: '持ち時間 <b>' + TOTAL + ' 分</b>の配分を決めます。冒頭では、<b>聞き手</b>にとってなぜ重要かを伝えます。以前はチェックアウトの 20 回に 1 回が失敗していました。', run: function (a) {
        a.show('cm2-pr-plan cm2-pr-segs'); row(a, 0); seg(a, [0]); slide(a, 2); aud(a, null);
        talk(a, 'cm2-pr-bub', '「以前は、チェックアウトの 20 回に 1 回が失敗していました。」');
      }, wait: 3600 },
      { line: prAt('本論：3 つ', 'オープニング 1 分'), say: '各ポイントに<b>道しるべ</b>を付け、今どこにいるのかを聞き手に伝えます。「2 つ目：なぜうまくいったのか。」', run: function (a) {
        a.show('cm2-pr-plan cm2-pr-segs'); row(a, 1); seg(a, [1, 2, 3]); slide(a, 4); aud(a, 'hap');
        talk(a, 'cm2-pr-bub', '「2 つ目：なぜうまくいったのか。」');
      }, wait: 3400 },
      { line: prAt('# 声に出してリハーサル', '- 時間を計る', '- 通し 3 回'), say: 'タイマーを使って<b>声に出して</b>リハーサルします。1 回目は ' + mmss(RUNS[0]) + 'で時間オーバー。速く話すのではなく、内容を削ります。3 回目で収まりました。', run: function (a) {
        a.hide('cm2-pr-bub cm2-pr-dlv'); a.show('cm2-pr-runs'); runs(a, 1); a.flash('cm2-pr-r0');
        a.later(700, function () { runs(a, 2); a.flash('cm2-pr-r1'); });
        a.later(1400, function () { runs(a, 3); a.flash('cm2-pr-r2'); });
      }, wait: 3800 },
      { line: prAt('- 要点の後に', '- スライドではなく人を見る', '- 緊張は普通のこと'), say: '話し方：要点の後に<b>間</b>を取り、スライドではなく人を見ます。緊張するのは普通のことです。ゆっくり話しましょう。', run: function (a) {
        a.hide('cm2-pr-runs'); a.show('cm2-pr-dlv'); a.flash('cm2-pr-dlv'); aud(a, 'hap');
        talk(a, 'cm2-pr-bub', '「40% の減少です。」 <small>（間）</small>');
      }, wait: 3400 },
      { line: prAt('クロージング：まとめ', 'オープニング 1 分'), say: '短いまとめと、期限付きの<b>明確な依頼を 1 つ</b>で締めくくります。その後で質問を受けます。', run: function (a) {
        a.hide('cm2-pr-dlv cm2-pr-runs'); a.show('cm2-pr-plan cm2-pr-segs'); row(a, 2); seg(a, [4]); slide(a, 6); aud(a, 'hap');
        talk(a, 'cm2-pr-bub', '「3 月 1 日までにモバイル展開を承認していただけますか？」');
        a.show('cm2-pr-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Writing Clearly ======================= */
  /* word counts of the "before" and "after" email bodies (counted once from the text below) */
  var WORDS = [92, 52], WPM = 200;
  var SECS = WORDS.map(function (w) { return Math.round(w / WPM * 60); });
  if (SECS[0] !== 28 || SECS[1] !== 16 || WORDS[1] >= WORDS[0]) throw new Error('writing-clearly: data');
  var wcCode = [
    '# 明快に書く',
    '忙しい読み手は流し読みする。多くは数秒で判断する',
    '30 秒で行動できるように書く',
    '',
    '# 件名 = 話題 + 必要なこと',
    '✗ 「更新」',
    '✓ 「木曜までに決定：ログベンダーは A か B か？」',
    '',
    '# 依頼を最初に',
    '- 1 行目：何が必要か、誰から、いつまでに',
    '- 背景はその後',
    '',
    '# 短い段落',
    '- 1 段落に 1 つのアイデア、2〜3 文',
    '- 余白があると流し読みしやすい',
    '',
    '# 選択肢と手順はリストで',
    '- 選択肢は箇条書き、手順は番号付き',
    '',
    '# 次のステップを明確に',
    '- 誰が、何を、いつまでに',
    '',
    '# 役に立たない部分を削る',
    '- ' + WORDS[0] + ' 語 → ' + WORDS[1] + ' 語',
    '- 約 ' + SECS[0] + ' s → ' + SECS[1] + ' s で読める（' + WPM + ' 語/分）',
    '',
    '# 送信する前に',
    '- 読み手の立場で読み返す',
    '- メール 1 通に話題は 1 つ',
    '- 文書：要約を先に、見出しは明確に'
  ];
  var wcAt = finder(wcCode, 'writing-clearly');
  var SUBJ = ['近況報告', '木曜までに決定：ログベンダーは A か B か？'];
  var P = function (t, c) { return '<p' + (c ? ' class="' + c + '"' : '') + '>' + t + '</p>'; };
  var ASK = '<b>木曜 17 時</b>までに、ログベンダー A と B のどちらにするか決めていただけますか？';
  var BURIED = 'どちらがよいか、できれば木曜までに教えていただけると助かります。';
  /* the email body at each stage of the rewrite */
  var BODY = [
    P('Ken さん') + P('お疲れさまです。ご存じのとおり、チームでは数週間前からログベンダーを検討しており、何度か打ち合わせも重ねてきました。 ' +
      'さまざまな意見があり、価格、サポート、セットアップも比較しました。Vendor A は月 ¥40k と安いですが、Vendor B には夜間の障害対応に重要な 24 時間 365 日サポートがあります。 ' +
      '<mark class="cm2-bury">' + BURIED + '</mark>現在の契約が金曜に終わるため、署名の時間が必要です。よろしくお願いします！'),
    P('Ken さん') + P(ASK, 'cm2-ask') + P('お疲れさまです。ご存じのとおり、チームでは数週間前からログベンダーを検討しており、何度か打ち合わせも重ねてきました。 ' +
      'さまざまな意見があり、価格、サポート、セットアップも比較しました。Vendor A は月 ¥40k と安いですが、Vendor B には夜間の障害対応に重要な 24 時間 365 日サポートがあります。現在の契約は金曜に終わります。'),
    P('Ken さん') + P(ASK, 'cm2-ask') + P('現在の契約が金曜に終わるため、今週中に署名が必要です。') +
      P('価格、サポート、セットアップを比較しました。A は安く（月 ¥40k）、B は夜間障害向けの 24 時間 365 日サポートがあります。'),
    P('Ken さん') + P(ASK, 'cm2-ask') + P('現在の契約が金曜に終わるため、今週中に署名が必要です。') +
      '<ul class="cm2-opts"><li><b>A：</b>月 ¥40k、メールサポート</li><li><b>B：</b>月 ¥55k、夜間障害向けの 24 時間 365 日サポート</li></ul>' + P('私のおすすめ：<b>B</b>。'),
    P('Ken さん') + P(ASK, 'cm2-ask') + P('現在の契約が金曜に終わるため、今週中に署名が必要です。') +
      '<ul class="cm2-opts"><li><b>A：</b>月 ¥40k、メールサポート</li><li><b>B：</b>月 ¥55k、夜間障害向けの 24 時間 365 日サポート</li></ul>' + P('私のおすすめ：<b>B</b>。') +
      P('ご返信をいただければ、<b>金曜に私が署名します</b>。', 'cm2-next') + P('Asha')
  ];
  var CHECKS = ['件名で用件を伝える', '依頼を最初に', '段落は短く', '選択肢はリストで', '次のステップ：誰が、何を、いつ', '役に立たない部分を削る'];
  var mail = function (a, s, b) {
    a.text('cm2-wc-subj', SUBJ[s]); tone(a, 'cm2-wc-sline', s ? 'green' : 'red');
    a.text('cm2-wc-body', BODY[b]);
  };
  var ticks = function (a, n) {
    CHECKS.forEach(function (c, k) { var r = 'cm2-wc-k' + k; tone(a, r, k < n ? 'green' : 'gray'); a.text('cm2-wc-km' + k, k < n ? '✓' : ''); });
    if (n > 0 && n <= CHECKS.length) a.flash('cm2-wc-k' + (n - 1));
  };
  S.push({
    level: 'mid', id: 'writing-clearly', title: '明快に書く', pillar: '書く', file: 'writing-clearly.md',
    tag: '忙しい読み手が <b>30 秒</b>で行動できるメールと文書：明確な件名、依頼を最初に、短い段落。',
    code: wcCode.join('\n'),
    html:
      I('cm2-wc-mail', 20, 44, '<div class="cm2-mh"><span>宛先：<b>Ken</b></span><span>差出人：<b>Asha</b></span></div>' +
        '<div class="cm2-ms red" id="cm2-wc-sline"><i>件名：</i> <b id="cm2-wc-subj">' + SUBJ[0] + '</b></div>' +
        '<div class="cm2-mb" id="cm2-wc-body"></div>', { w: 440, h: 342, cls: 'cm2-mail hidden' }) +
      I('cm2-wc-chk', 490, 46, '<div class="hd">チェックリスト</div>' + CHECKS.map(function (c, k) {
        return '<div class="cm2-ck gray" id="cm2-wc-k' + k + '"><i id="cm2-wc-km' + k + '"></i>' + c + '</div>';
      }).join(''), { w: 290, cls: 'card gray hidden' }) +
      I('cm2-wc-stats', 490, 286, '<div class="hd">長さ</div>' +
        '<div class="cm2-kv"><span>修正前</span><b class="cm2-red">' + WORDS[0] + ' 語 · 約' + SECS[0] + ' s</b></div>' +
        '<div class="cm2-kv"><span>修正後</span><b class="cm2-grn">' + WORDS[1] + ' 語 · 約' + SECS[1] + ' s</b></div>' +
        '<div class="cm2-rnote">読む速さ：1 分あたり ' + WPM + ' 語</div>', { w: 290, cls: 'card green hidden' }) +
      I('cm2-wc-tips', 490, 286, '<div class="hd">送信する前に</div>' +
        '<div class="row"><span class="chip blue">読み手の立場で読み返す</span><span class="chip purple">メール 1 通に話題 1 つ</span>' +
        '<span class="chip green">文書：要約を先に</span></div>', { w: 290, cls: 'card gray hidden' }) +
      I('cm2-wc-reply', 238, 300, '<i>Re: 木曜までに決定</i>「B で。進めてください、ありがとう！」 <small>Ken · 4 分後</small>', { w: 220, cls: 'cm2-reply green hidden' }) +
      I('cm2-wc-flag', 300, 52, '依頼が埋もれている', { cls: 'cm2-tag red hidden' }) +
      moral('cm2-wc-moral', '依頼から書き始め、短くまとめ、次のステップを明確にする'),
    steps: [
      { line: wcAt('忙しい読み手は流し読み', '30 秒で行動できるように'), say: '忙しい読み手は<b>流し読み</b>します。このメールでは、Asha が何を求めているのかを知るために、Ken は全文を読まなければなりません。', run: function (a) {
        a.show('cm2-wc-mail cm2-wc-chk cm2-wc-flag'); a.hide('cm2-wc-stats cm2-wc-tips cm2-wc-reply');
        mail(a, 0, 0); ticks(a, 0); a.flash('cm2-wc-flag', 'shake');
      }, wait: 3400 },
      { line: wcAt('# 件名', '✗ 「更新」', '✓ 「木曜までに決定'), say: '件名：話題<b>と</b>必要なことを書きます。「更新」では Ken に何も伝わりません。', run: function (a) {
        a.show('cm2-wc-flag'); mail(a, 1, 0); ticks(a, 1); a.flash('cm2-wc-sline');
      }, wait: 3200 },
      { line: wcAt('# 依頼を最初に', '- 1 行目', '- 背景はその後'), say: '<b>依頼を最初に</b>書きます。何が必要か、誰から、いつまでに。背景はその後です。', run: function (a) {
        a.hide('cm2-wc-flag'); mail(a, 1, 1); ticks(a, 2);
      }, wait: 3200 },
      { line: wcAt('- 1 段落に 1 つのアイデア', '- 余白'), say: '<b>短い段落</b>に、それぞれ 1 つのアイデア。余白があるとメールを流し読みしやすくなります。', run: function (a) {
        a.hide('cm2-wc-flag'); mail(a, 1, 2); ticks(a, 3);
      }, wait: 3000 },
      { line: wcAt('- 選択肢は箇条書き'), say: '選択肢は<b>リスト</b>で並べ、おすすめも添えます。Ken はひと目で比較できます。', run: function (a) {
        a.hide('cm2-wc-flag'); mail(a, 1, 3); ticks(a, 4);
      }, wait: 3200 },
      { line: wcAt('- 誰が、何を'), say: '<b>次のステップ</b>を明確にします。誰が、何を、いつまでに。Ken は自分の返信で何が動くのかが正確にわかります。', run: function (a) {
        a.hide('cm2-wc-flag'); mail(a, 1, 4); ticks(a, 5);
      }, wait: 3200 },
      { line: wcAt('# 役に立たない部分を削る', '- ' + WORDS[0] + ' 語', '- 約'), say: '削った結果：<b>' + WORDS[0] + ' → ' + WORDS[1] + ' 語</b>、読む時間は約 ' + SECS[0] + ' s → ' + SECS[1] + ' s になり、役立つ情報は何も失われていません。', run: function (a) {
        a.hide('cm2-wc-flag cm2-wc-tips'); mail(a, 1, 4); ticks(a, 6); a.show('cm2-wc-stats'); a.flash('cm2-wc-stats');
      }, wait: 3400 },
      { line: wcAt('- 読み手の立場で', '- メール 1 通に話題は 1 つ', '- 文書：要約'), say: '送信前に<b>読み手の立場で読み返します</b>。メール 1 通に話題は 1 つ。文書も同じで、要約を先に書きます。', run: function (a) {
        a.hide('cm2-wc-flag cm2-wc-stats'); mail(a, 1, 4); ticks(a, 6); a.show('cm2-wc-tips'); a.flash('cm2-wc-tips');
      }, wait: 3400 },
      { line: wcAt('30 秒で行動できるように'), say: 'Ken は 4 分で返信します。明快な文章は<b>より速い</b>意思決定につながります。', run: function (a) {
        a.hide('cm2-wc-flag cm2-wc-stats cm2-wc-tips'); mail(a, 1, 4); ticks(a, 6);
        a.show('cm2-wc-reply'); a.flash('cm2-wc-reply'); a.show('cm2-wc-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'persuasion': {
      facts: [
        ['Ethos', '信頼性：経験、実績、限界についての正直さ。話す前に築かれていることが多い'],
        ['Logos', '理由と証拠：データ、事例、問題から提案までの明確なつながり'],
        ['Pathos', '感情と価値観：自分だけでなく、<b>この</b>相手にとってなぜ重要か'],
        ['Cialdini', '『Influence』（1984 年）：返報性、コミットメントと一貫性、社会的証明、権威、好意、希少性。一体性は『Pre-Suasion』（2016 年）で追加'],
        ['説得と操作の違い', '説得は相手が確かめられる真実の理由を示す。操作は手法や事実を隠す']
      ],
      pitfalls: [
        '論理だけで感情がない：立派なスプレッドシートでも、誰も関心を持ちません。',
        '感情だけで証拠がない：一度は通用しても、やがてあなたの話は信用されなくなります。',
        '偽の緊急性、偽の人気、借り物の権威：発覚すれば、長い間信頼を失います。',
        '相手が何を必要としているかを聞かずに、<b>自分</b>の望みばかりを主張する。'
      ],
      uses: [
        '予算、人員、時間を求めるとき。',
        'チームにプロセスの変更を提案するとき。',
        '大きな約束の代わりに、パイロットへの同意をステークホルダーから得るとき。',
        '提案書の「なぜ」のセクションを書くとき。'
      ],
      interview: [
        { q: '懐疑的なマネージャーに新しいツールを試してもらうには、どう説得しますか？', a: '信頼性を築き（自分が直接見てきたこと）、証拠を示し（数字、他チームの成果）、相手が大切にしていることに結びつけ、自分で運営する小規模で期間限定のパイロットでリスクを下げます。' },
        { q: '説得と操作の境界線はどこにありますか？', a: '誠実さのテストを使います。自分の主張はすべて真実か、相手にとっても良いことか、どのように主張を組み立てたかを相手にそのまま見られても平気か。どれか 1 つでも「いいえ」なら、それは操作です。' }
      ]
    },
    'presenting': {
      facts: [
        ['1 スライドに 1 つのアイデア', '完全な文になったスライドタイトル（「主張」）と、それを支えるビジュアル 1 つの組み合わせは、箇条書きの羅列より理解しやすい'],
        ['注意の分散', '人は文字の多いテキストを読みながら話を聞くのが苦手。文字の多いスライドは話し手と注意を奪い合う'],
        ['道しるべ（サインポスト）', '「2 つ目は…」「まとめると…」のような短いフレーズで、聞き手に今どこにいるかを伝える'],
        ['3 の法則', '3 つのポイントは覚えやすく、道しるべも付けやすい'],
        ['リハーサル', '時間を計って声に出すと、黙読では見逃す問題が見つかる']
      ],
      pitfalls: [
        'スライドを読み上げる。',
        '背景から話し始め、最後にようやく要点にたどり着く。',
        '内容を削らずに早口で話し、それでも時間をオーバーする。',
        '明確な依頼や次のステップがないまま「何か質問はありますか？」で終える。'
      ],
      uses: [
        'チームへの報告とデモ。',
        '経営層に意思決定や予算を求めるとき。',
        'カンファレンスや勉強会での発表。',
        'オンライン発表：1 スライドに 1 つのアイデアと明確な道しるべが、さらに重要になる。'
      ],
      interview: [
        { q: '経営層にプロジェクトの成果を 10 分で発表します。どのように構成しますか？', a: '1 分のオープニングでなぜ重要かと結論を示し、道しるべを付けた約 2.5 分ずつの 3 つのポイントを話し、まとめと明確な依頼 1 つでクロージングします。持ち時間に収まるよう、声に出してリハーサルします。' },
        { q: 'リハーサルで 3 分オーバーしました。どうしますか？', a: '速さではなく内容を削ります。最も弱いポイントや詳細を外し、補足データは付録に回し、タイマーを使ってもう一度リハーサルします。' }
      ]
    },
    'writing-clearly': {
      facts: [
        ['BLUF（結論ファースト）', '「bottom line up front」：結論や依頼を先に述べ、詳細はその後'],
        ['件名', '話題に加え、何がいつまでに必要かを書く。例：「木曜までに決定：ベンダー A か B か？」'],
        ['流し読み', '読み手は、続きを読むか決める前に、冒頭の数行・見出し・リストにざっと目を通すことが多い'],
        ['読む速さ', '多くの成人で 1 分あたり約 200〜250 語（英語の場合）。短い文章ほど読まれる'],
        ['話題は 1 つ', '話題ごとにメールを分けると、返信・検索・転送がしやすくなる']
      ],
      pitfalls: [
        '依頼を最後の段落に埋もれさせる。',
        '「更新」「質問」「こんにちは」のような曖昧な件名。',
        '複数の話題が混ざった文字だらけの文章。',
        '期限も担当者もなく、何も進まない。'
      ],
      uses: [
        '意思決定、承認、情報を求めるメール。',
        '状況報告：要約を先に、詳細は後に。',
        '設計書や提案書：冒頭に要約セクションを置く。',
        'チャットメッセージ：同じルールが使え、さらに短くする。'
      ],
      interview: [
        { q: '多忙な部長から、メールで素早く判断をもらう必要があります。どのように書きますか？', a: '件名に決めてほしいことと期限を書き、1 行目に依頼を置き、選択肢を短いリストにして自分のおすすめを添え、返信後の次のステップを示します。できれば 100 語（英語の場合）未満に収めます。' },
        { q: '長い設計書を使いやすくするにはどうしますか？', a: '冒頭に短い要約（問題、提案、必要な意思決定）を置き、明確な見出し、短い段落、比較にはリストや表を使い、詳細は付録に移します。' }
      ]
    }
  });
})();
