/* Agile Coaching & Scrum Master track: Advanced lessons (level 'adv'): coaching conversations with GROW,
 * flow metrics (WIP, throughput, cycle time, Little's Law), scaling carefully. Uses the stage kit from core.js.
 * Every step paints its full end state; every number comes from the fixed data below, checked at load.
 * People and teams are fictional. Every class and id starts with tagilecoach- (CSS: advanced.css). */
(function () {
  'use strict';
  var K = window.TAGILECOACH, hd = K.hd, li = K.li;
  var S = [];

  /* ======================= 7. Coaching conversations with GROW ======================= */
  (function () {
    var L = K.lesson('a1');
    var N = K.notes('coaching-grow', [
      ['t', '# コーチング：本人が自分の答えを見つける手助け'],
      ['t1', '指示は服従を生み、問いかけは当事者意識を生む'],
      ['', ''],
      ['grow', '# GROW モデル（ジョン・ウィットモアが広めた）'],
      ['g', '- Goal（目標）：何を望んでいるか？'],
      ['r', '- Reality（現状）：今何が起きているか？責めずに事実を'],
      ['o', '- Options（選択肢）：何ができるか？ほかには？'],
      ['w', '- Will（意思）：何を、いつまでにやるか？'],
      ['', ''],
      ['sk', '# 基本のスキル'],
      ['sk1', '- オープンな質問：何を、どうやって、ほかには'],
      ['sk2', '- 最後まで聴く。沈黙を待つ'],
      ['sk3', '- 聞いたことを言い返して確かめる'],
      ['', ''],
      ['fu', '# フォローアップ'],
      ['fu1', '- 約束した時期に結果を一緒に確かめる'],
      ['', ''],
      ['take', '# まとめ'],
      ['take1', '- 問いかけて、答えを本人のものにする']
    ]);
    var BEFORE = [11, 3], AFTER = [5, 8];
    var B_ALL = BEFORE[0] + BEFORE[1], A_ALL = AFTER[0] + AFTER[1];
    var QS = 8, TIPS = 1;
    if (B_ALL !== 14 || A_ALL !== 13 || QS + TIPS !== 9) throw new Error('coaching-grow: data');
    var G = [['G', '目標', 'green'], ['R', '現状', 'blue'], ['O', '選択肢', 'amber'], ['W', '意思', 'purple']];
    var GK = 's0 s1 s2 s3';
    var stage = function (a, k) {
      L.mark(a, GK, k < 0 ? '' : 's' + k, 'tagilecoach-on');
      L.mark(a, GK, G.map(function (g, j) { return j < k ? 's' + j : ''; }).join(' '), 'tagilecoach-a1-past');
    };
    var talk = function (a, q, ans, ansTone) {
      L.text(a, 'q', q); L.text(a, 'ans', ans); L.tone(a, 'ans', ansTone || 'blue');
    };
    var bars = function (pair, all) {
      return '<div class="tagilecoach-a1-br"><span>Kenji</span><i class="tagilecoach-bar red" style="width:' + pair[0] * 12 + 'px"></i><b>' + pair[0] + '</b></div>' +
        '<div class="tagilecoach-a1-br"><span>若手</span><i class="tagilecoach-bar green" style="width:' + pair[1] * 12 + 'px"></i><b>' + pair[1] + '</b></div>' +
        '<div class="tagilecoach-cap">' + all + ' 件のバグをスプリント中に修正</div>';
    };
    var BASE = 'kai kenji q ans';
    S.push({
      level: 'adv', id: 'coaching-grow', title: 'GROW でコーチングの対話をする', pillar: 'コーチング', file: 'coaching.md',
      tag: '指示する代わりに<b>問いかける</b>：Goal、Reality、Options、Will。本人が自分の計画を持って帰ります。',
      code: N.code,
      html:
        G.map(function (g, k) { return L.I('s' + k, 140 + k * 100, 12, '<b>' + g[0] + '</b><small>' + g[1] + '</small>', { w: 84, h: 52, cls: 'tagilecoach-a1-st ' + g[2] }); }).join('') +
        LL.svg(L.W('path', 'M 226 38 L 238 38 M 326 38 L 338 38 M 426 38 L 438 38', { marker: 'none', cls: 'tagilecoach-a1-link' })) +
        L.fig('kai', 18, 90, 'Kai', 'スクラムマスター', 'green') +
        L.fig('kenji', 18, 236, 'Kenji', 'テックリード', 'blue') +
        L.I('q', 120, 92, '', { w: 360, cls: 'tagilecoach-bub green' }) +
        L.I('ans', 120, 238, '', { w: 360, cls: 'tagilecoach-bub blue' }) +
        L.I('sit', 500, 80, hd('状況') + li('Kenji はどの質問にも真っ先に答えてしまう。') + li('若手は発言しなくなった。') + li('本人も疲れていて、毎日残業している。'), { w: 280, cls: 'card gray tagilecoach-box' }) +
        L.I('real', 500, 80, hd('現状・前回のスプリント') + bars(BEFORE, B_ALL), { w: 280, cls: 'card blue tagilecoach-box' }) +
        L.I('opt', 500, 80, hd('Kenji の選択肢') + li('バグ対応をペアで。打つのは若手') + li('自分で直さず、修正をレビューする') + li('答える前に 10 分待つ'), { w: 280, cls: 'card amber tagilecoach-box' }) +
        L.I('will', 500, 80, hd('確約') + li('このスプリントで <b>2 件のバグ</b>をペアで。主導は若手') + li('レトロスペクティブで一緒に確かめる'), { w: 280, cls: 'card purple tagilecoach-box' }) +
        L.I('skill', 500, 80, hd('Kai がしたこと') + li('<b>' + QS + '</b> 個のオープンな質問、提案は <b>' + TIPS + '</b> 回') + li('Kenji の言葉をそのまま言い返した') + li('沈黙を待った'), { w: 280, cls: 'card green tagilecoach-box' }) +
        L.I('after', 500, 80, hd('次のスプリント') + bars(AFTER, A_ALL), { w: 280, cls: 'card green tagilecoach-box' }) +
        L.I('def', 120, 350, '✗ 指示する → 反発される', { w: 220, cls: 'tagilecoach-tag red' }) +
        L.moral('問いかけて、答えを本人のものにする'),
      steps: [
        { line: N.at('t', 't1'), say: '優秀なテックリードの Kenji は、どの質問にも真っ先に答えてしまいます。Kai は最初、やめるように<b>指示</b>しました。Kenji は身構えてしまいます。', run: function (a) {
          stage(a, -1);
          talk(a, '「Kenji さん、会議で真っ先に答えるのはやめた方がいいですよ」', '「助けようとしているだけです。誰かがやらないと」', 'red');
          L.show(a, BASE + ' sit def');
        }, wait: 4000 },
        { line: N.at('grow'), say: 'Kai は<b>コーチング</b>の対話に切り替え、<b>GROW</b> を使います：Goal、Reality、Options、Will。', run: function (a) {
          stage(a, -1);
          talk(a, '「20 分ほど、チームのことを一緒に考えてみませんか？」', '「いいですよ。コーヒーでも？」');
          L.show(a, BASE + ' sit s0 s1 s2 s3', 'path');
        }, wait: 3600 },
        { line: N.at('g'), say: 'まず<b>目標</b>：Kenji 自身は何を望んでいるのか？本人の言葉で語られた目標が、その後の原動力になります。', run: function (a) {
          stage(a, 0);
          talk(a, '「あなたにとって、最高のスプリントとはどんなものですか？」', '「若手が私を待たずにバグを直せること。それと、定時に帰れることです」');
          L.show(a, BASE + ' sit s0 s1 s2 s3', 'path');
        }, wait: 4000 },
        { line: N.at('r'), say: '<b>現状</b>：責めずに事実を。前回のスプリントで Kenji は <b>14 件中 11 件</b>のバグを自分で直しました。本人がパターンに気づきます。', run: function (a) {
          stage(a, 1);
          talk(a, '「今、バグが来たら何が起きていますか？」', '「私が取ります。その方が早いので…だから若手が育たないんですね」');
          L.show(a, BASE + ' real s0 s1 s2 s3', 'path');
        }, wait: 4000 },
        { line: N.at('o'), say: '<b>選択肢</b>：「ほかには？」を少なくとも 2 回聞きます。最初のアイデアが最良であることはまれです。', run: function (a) {
          stage(a, 2);
          talk(a, '「何を試せそうですか？…ほかには？」', '「ペアでやる。レビューだけにする。答える前に少し待つ」');
          L.show(a, BASE + ' opt s0 s1 s2 s3', 'path');
        }, wait: 3800 },
        { line: N.at('w'), say: '<b>意思</b>：具体的な一歩、期限、確認方法。Kenji が自分で選ぶので、自分のものになります。', run: function (a) {
          stage(a, 3);
          talk(a, '「どれを、いつまでにやりますか？」', '「このスプリントでバグ 2 件をペアでやります。打つのは若手です」', 'purple');
          L.show(a, BASE + ' will s0 s1 s2 s3', 'path');
        }, wait: 3800 },
        { line: N.at('sk', 'sk1', 'sk2', 'sk3'), say: '背景にあるスキル：<b>オープンな質問</b>、本気の傾聴、言い返し、そして沈黙を待つこと。Kai の提案は 1 回だけでした。', run: function (a) {
          stage(a, 4);
          talk(a, '「つまり、若手に自立してほしいし、夜の時間も取り戻したい、ということですね？」', '「…はい。両方です」');
          L.show(a, BASE + ' skill s0 s1 s2 s3', 'path');
        }, wait: 4000 },
        { line: N.at('fu', 'fu1'), say: '<b>フォローアップ</b>。次のスプリントでは若手が <b>13 件中 8 件</b>のバグを直しました。Kenji は助けに入らず、レビューに回りました。', run: function (a) {
          stage(a, 4);
          talk(a, '「ペアはどうでしたか？」', '「最初は遅かったです。今は私より先にお互いに聞いています」', 'green');
          L.show(a, BASE + ' after s0 s1 s2 s3', 'path');
        }, wait: 3800 },
        { line: N.at('take', 'take1'), say: '本人が答えを見つけられるならコーチし、知識が足りないなら教える。どちらでも、<b>次の一歩は本人のもの</b>です。', run: function (a) {
          stage(a, 4);
          talk(a, '「次は何を試してみたいですか？」', '「次の設計の話し合いは若手に進めてもらいます」', 'green');
          L.show(a, BASE + ' after s0 s1 s2 s3 moral', 'path');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 8. Flow metrics ======================= */
  (function () {
    var L = K.lesson('a2');
    var N = K.notes('flow-metrics', [
      ['t', '# フローメトリクス'],
      ['t1', '- WIP：着手したがまだ終わっていない項目'],
      ['t2', '- スループット：1 週間に終わる項目数'],
      ['t3', '- サイクルタイム：項目ごとの着手から完了まで'],
      ['', ''],
      ['law', '# リトルの法則（平均値・安定したシステム）'],
      ['law1', '平均サイクルタイム ＝ 平均 WIP ÷ 平均スループット'],
      ['', ''],
      ['wip', '# WIP を制限する'],
      ['wip1', '- 同時に持つ項目を減らす → 1 つずつ早く終わる'],
      ['', ''],
      ['pct', '# 平均ではなくパーセンタイル'],
      ['pct1', '- 85 パーセンタイル：項目の 85% がその日数以内に終わった'],
      ['pct2', '- 項目の経過日数を見る：古い項目には助けが必要'],
      ['', ''],
      ['fc', '# 幅を持たせて予測する'],
      ['fc1', '- 残りの項目数 ÷ スループットの幅'],
      ['', ''],
      ['take', '# まとめ'],
      ['take1', '- 始めるのをやめて、終わらせることを始めよう']
    ]);
    var WIP = 12, TP = 4, WIP2 = 6;
    var CT = WIP / TP, CT2 = WIP2 / TP;
    var DAYS = [6, 3, 9, 2, 5, 14, 4, 3, 7, 5];
    var SORTED = DAYS.slice().sort(function (x, y) { return x - y; });
    var P85 = SORTED[Math.ceil(0.85 * DAYS.length) - 1];
    var WITHIN = DAYS.filter(function (d) { return d <= P85; }).length;
    var OUT = DAYS.indexOf(Math.max.apply(null, DAYS));
    var LEFT = 20, TP_LO = 3, TP_HI = 6;
    var WK_MID = LEFT / TP, WK_FAST = Math.ceil(LEFT / TP_HI), WK_SLOW = Math.ceil(LEFT / TP_LO);
    if (CT !== 3 || CT2 !== 1.5 || P85 !== 9 || WITHIN !== 9 || OUT !== 5 || WK_MID !== 5 || WK_FAST !== 4 || WK_SLOW !== 7) throw new Error('flow-metrics: data');
    /* tokens: 12 in progress (4 x 3 grid); with the limit, 6 go back to "Ready" */
    var tok = function (k, limited) {
      if (!limited || k < WIP2) return { x: 160 + (k % 4) * 52, y: 110 + Math.floor(k / 4) * 52 };
      var j = k - WIP2; return { x: 36 + (j % 2) * 52, y: 110 + Math.floor(j / 2) * 52 };
    };
    var TK = []; for (var t = 0; t < WIP; t++) TK.push('k' + t);
    var TKS = TK.join(' ');
    var place = function (a, limited) { TK.forEach(function (k, j) { var p = tok(j, limited); L.move(a, k, p.x, p.y); }); };
    var BOARD = 'ready doing done ' + TKS;
    var CX = 60, CB = 330, CPX = 16, CSTEP = 42;
    var DK = DAYS.map(function (d, k) { return 'p' + k; }).join(' ');
    var CHART = 'chart yax ' + DK;
    var DEFS = hd('3 つのフローメトリクス') + li('<b>WIP</b>：着手済み・未完了') + li('<b>スループット</b>：1 週間の完了数') + li('<b>サイクルタイム</b>：着手 → 完了（項目ごと）');
    S.push({
      level: 'adv', id: 'flow-metrics', title: 'フローメトリクス：WIP、スループット、サイクルタイム', pillar: 'メトリクス', file: 'flow.md',
      tag: '同時に持つ項目が少ないほど、1 つずつ早く終わる：<b>リトルの法則</b>、パーセンタイル、正直な予測。',
      code: N.code,
      html:
        L.I('ready', 20, 60, '<span class="tagilecoach-rl">準備済み</span>', { w: 124, h: 220, cls: 'tagilecoach-region gray' }) +
        L.I('doing', 150, 60, '<span class="tagilecoach-rl">進行中</span>', { w: 220, h: 220, cls: 'tagilecoach-region blue' }) +
        L.I('done', 376, 60, '<span class="tagilecoach-rl">完了</span><div class="tagilecoach-big green" style="margin-top:64px">' + TP + '<small>件／週</small></div>', { w: 104, h: 220, cls: 'tagilecoach-region green' }) +
        TK.map(function (k, j) { var p = tok(j, false); return L.I(k, p.x, p.y, '#' + (j + 1), { w: 40, h: 40, cls: 'tagilecoach-note blue' }); }).join('') +
        L.I('lim', 160, 290, 'WIP 上限：<b>' + WIP2 + '</b>', { w: 200, cls: 'tagilecoach-tag amber' }) +
        L.I('def', 500, 60, DEFS, { w: 280, cls: 'card gray tagilecoach-box' }) +
        L.I('law', 500, 60, hd('リトルの法則') + li('サイクルタイム ＝ WIP ÷ スループット') +
          '<div class="tagilecoach-big red">' + WIP + ' ÷ ' + TP + ' = ' + CT + '<small>週／項目（平均）</small></div>', { w: 280, cls: 'card red tagilecoach-box' }) +
        L.I('law2', 500, 60, hd('リトルの法則・上限あり') + li('サイクルタイム ＝ WIP ÷ スループット') +
          '<div class="tagilecoach-big green">' + WIP2 + ' ÷ ' + TP + ' = ' + CT2 + '<small>週／項目（平均）</small></div>', { w: 280, cls: 'card green tagilecoach-box' }) +
        L.I('chart', 20, 60, '<span class="tagilecoach-rl">直近 10 項目のサイクルタイム（日）</span>', { w: 460, h: 300, cls: 'tagilecoach-region gray' }) +
        L.I('yax', CX - 14, CB, '', { w: 10 * CSTEP + 10, cls: 'tagilecoach-axis' }) +
        DAYS.map(function (d, k) { return L.I('p' + k, CX + k * CSTEP, CB - d * CPX - 8, '<span>' + d + '</span>', { w: 16, h: 16, cls: 'tagilecoach-a2-dot' }); }).join('') +
        L.I('p85', CX - 14, CB - P85 * CPX, '<span>85 パーセンタイル： ' + P85 + ' 日</span>', { w: 10 * CSTEP + 10, cls: 'tagilecoach-a2-line' }) +
        L.I('pc', 500, 60, hd('ステークホルダーへの伝え方') + li('「新しい項目はたいてい <b>' + P85 + ' 日以内</b>で終わります」') + li(WITHIN + ' / ' + DAYS.length + ' 項目（直近）が ' + P85 + ' 日以内に終わりました。') + li('平均（' + (K.sum(DAYS) / DAYS.length) + ' 日）では長い裾野が隠れます。'),
          { w: 280, cls: 'card purple tagilecoach-box' }) +
        L.I('age', 500, 60, hd('14 日かかった項目') + li('ベンダーの回答を 8 日待っていた') + li('ボード上で古くなっていくのに誰も気づかなかった') + li('対策：経過日数を表示し、デイリースクラムで古い項目を確認'),
          { w: 280, cls: 'card red tagilecoach-box' }) +
        L.I('fc', 500, 60, hd('予測・ ' + LEFT + ' 項目が残り') + li('平均 ' + TP + ' 件／週 → 約 <b>' + WK_MID + ' 週間</b>') +
          li('週あたりスループット ' + TP_LO + '–' + TP_HI + ' → <b>' + WK_FAST + '〜' + WK_SLOW + ' 週間</b>') + li('幅で伝え、毎週更新する'),
          { w: 280, cls: 'card blue tagilecoach-box' }) +
        L.moral('始めるのをやめて、終わらせることを始めよう'),
      steps: [
        { line: N.at('t', 't1', 't2', 't3'), say: 'ベロシティはチームがどれだけ終えたかを示します。<b>フローメトリクス</b>は顧客がどれだけ待つかを示します。チーム Orca は <b>12 項目</b>を同時に進めています。', run: function (a) {
          place(a, false); L.show(a, BOARD + ' def');
        }, wait: 3800 },
        { line: N.at('t2'), say: '1 週間に終わるのは約 <b>4 項目</b>。これがスループットです。', run: function (a) {
          place(a, false); L.show(a, BOARD + ' def');
          L.send(a, 'k3', 'done', '✓', 'ok');
        }, wait: 3400 },
        { line: N.at('law', 'law1'), say: '<b>リトルの法則</b>がこれらを結びます：12 項目 ÷ 週 4 項目 ＝ 平均で 1 項目 <b>3 週間</b>。さらに着手すると、1 つずつが遅くなるだけです。', run: function (a) {
          place(a, false); L.show(a, BOARD + ' law');
        }, wait: 4000 },
        { line: N.at('wip', 'wip1'), say: 'チームは <b>WIP 上限 6</b> に合意します：1 つ終わるまで新しい項目は始めません。スループットが同じなら、1 項目 <b>1.5 週間</b>です。', run: function (a) {
          place(a, true); L.show(a, BOARD + ' lim law2');
        }, wait: 4000 },
        { line: N.at('t3'), say: '次に各項目の<b>サイクルタイム</b>を見ます。ほとんどは 2〜9 日、1 つだけ 14 日でした。', run: function (a) {
          L.show(a, CHART + ' def');
        }, wait: 3600 },
        { line: N.at('pct', 'pct1'), say: '<b>85 パーセンタイル</b>は 9 日：10 項目中 9 項目がその日数以内に終わりました。平均よりずっと正直な答えです。', run: function (a) {
          a.rm(L.id('p' + OUT), 'tagilecoach-a2-out');
          L.show(a, CHART + ' p85 pc');
        }, wait: 4000 },
        { line: N.at('pct2'), say: '14 日の項目は、誰にも気づかれずに 8 日間ベンダーを待っていました。<b>経過日数</b>を見ましょう。古い項目は助けを求めるサインです。', run: function (a) {
          a.add(L.id('p' + OUT), 'tagilecoach-a2-out');
          L.show(a, CHART + ' p85 age');
        }, wait: 3800 },
        { line: N.at('fc', 'fc1'), say: '残りは 20 項目。週 4 項目なら約 5 週間。実際の幅である週 3〜6 項目で考えると、<b>4〜7 週間</b>と伝えます。', run: function (a) {
          a.add(L.id('p' + OUT), 'tagilecoach-a2-out');
          L.show(a, CHART + ' p85 fc');
        }, wait: 4000 },
        { line: N.at('take', 'take1'), say: 'フローについてのスクラムマスターの合言葉：<b>始めるのをやめて、終わらせることを始めよう</b>。', run: function (a) {
          place(a, true); L.show(a, BOARD + ' lim law2 moral');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 9. Scaling carefully ======================= */
  (function () {
    var L = K.lesson('a3');
    var N = K.notes('scaling-carefully', [
      ['t', '# 人が増えると、つながりはもっと増える'],
      ['t1', 'コミュニケーション経路 ＝ n × (n − 1) ÷ 2'],
      ['', ''],
      ['comp', '# コンポーネントチーム'],
      ['c1', '- 層ごとに 1 チーム：UI、API、データ、テスト'],
      ['c2', '- どの機能も全チームをまたぐ：引き継ぎと待ち'],
      ['', ''],
      ['feat', '# フィーチャーチーム'],
      ['f1', '- 各チームが機能を端から端まで丸ごと作る'],
      ['f2', '- プロダクトバックログは 1 つ、プロダクトオーナーは 1 人'],
      ['f3', '- スプリントごとに統合されたインクリメントを 1 つ'],
      ['', ''],
      ['fw', '# フレームワーク（それぞれの公式ガイドを確認）'],
      ['fw1', '- Nexus：3〜9 のスクラムチームと Nexus 統合チーム'],
      ['fw2', '- LeSS：最大 8 チームに 1 人のプロダクトオーナーと 1 つのバックログ'],
      ['fw3', '- SAFe：約 50〜125 人のアジャイルリリーストレイン'],
      ['', ''],
      ['warn', '# スケールする前に'],
      ['w1', '- 1 チームですでにうまく届けられているか？'],
      ['w2', '- 依存関係を管理する代わりに、なくせないか？'],
      ['', ''],
      ['take', '# まとめ'],
      ['take1', '- プロセスを足す前に依存関係を取り除く']
    ]);
    var paths = function (n) { return n * (n - 1) / 2; };
    var N1 = 7, N2 = 30;
    var P1 = paths(N1), P2 = paths(N2);
    var LAYERS = ['UI', 'API', 'データ', 'テスト'];
    var HAND = LAYERS.length - 1;
    if (P1 !== 21 || P2 !== 435 || HAND !== 3) throw new Error('scaling-carefully: data');
    /* chord diagram of n people on a circle, as one inline svg */
    var chords = function (n, r, cls) {
      var cx = r + 8, cy = r + 8, pts = [], d = '';
      for (var k = 0; k < n; k++) { var t = 2 * Math.PI * k / n - Math.PI / 2; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
      for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) d += 'M' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1) + 'L' + pts[j][0].toFixed(1) + ' ' + pts[j][1].toFixed(1);
      var dots = pts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (n > 10 ? 4 : 7) + '"/>'; }).join('');
      return '<svg class="tagilecoach-a3-ch ' + cls + '" viewBox="0 0 ' + (2 * r + 16) + ' ' + (2 * r + 16) + '" width="' + (2 * r + 16) + '" height="' + (2 * r + 16) + '" aria-hidden="true"><path d="' + d + '"/>' + dots + '</svg>';
    };
    var TEAMS = [0, 1, 2, 3];
    var TX = function (k) { return 30 + k * 190; };
    /* component teams: one layer each; feature teams: all layers each */
    var team = function (k, feature) {
      var chips = feature ? LAYERS.map(function (l) { return '<span class="chip blue">' + l + '</span>'; }).join('') : '<span class="chip amber">' + LAYERS[k] + ' のみ</span>';
      return hd('チーム ' + (k + 1)) + '<div class="row">' + chips + '</div>';
    };
    var CW = 'h0 h1 h2';
    S.push({
      level: 'adv', id: 'scaling-carefully', title: '慎重にスケールする', pillar: 'スケーリング', file: 'scaling.md',
      tag: 'つながりは人数よりずっと速く増えます。まず<b>依存関係</b>を減らし、スケーリングのフレームワークは本当に必要なときだけ。',
      code: N.code,
      html:
        LL.svg(L.W('h0', 'M 182 166 L 216 166') + L.W('h1', 'M 372 166 L 406 166') + L.W('h2', 'M 562 166 L 596 166') +
          TEAMS.map(function (k) { return L.W('b' + k, 'M 400 70 L ' + (TX(k) + 76) + ' 126'); }).join('')) +
        L.I('c7', 60, 60, chords(N1, 120, 'green'), {}) +
        L.I('c30', 60, 60, chords(N2, 140, 'red'), {}) +
        L.I('cnt', 420, 90, '', { w: 340, cls: 'card gray tagilecoach-box' }) +
        TEAMS.map(function (k) { return L.I('t' + k, TX(k), 126, '', { w: 152, h: 96, cls: 'card gray tagilecoach-box' }); }).join('') +
        L.I('feat', 30, 240, '機能「再注文ボタン」には<b>4 チームすべて</b>が必要 → 引き継ぎ ' + HAND + ' 回、そのたびに待ち', { w: 740, cls: 'tagilecoach-tag red' }) +
        L.I('feat2', 30, 240, '機能「再注文ボタン」→ <b>チーム 2 だけ</b>で最初から最後まで', { w: 740, cls: 'tagilecoach-tag green' }) +
        L.I('pb', 250, 40, 'プロダクトバックログは 1 つ・PO：<b>Mika</b>', { w: 300, cls: 'tagilecoach-tag purple' }) +
        L.I('coord', 30, 290, hd('軽い調整') + '<div class="row"><span class="chip green">完成の定義は 1 つ</span><span class="chip green">統合されたインクリメントは 1 つ</span><span class="chip green">必要なときに代表が集まる</span></div>',
          { w: 740, cls: 'card green tagilecoach-box' }) +
        L.I('fw', 30, 270, '<div class="tagilecoach-a3-fw"><div><b>Nexus</b><small>3〜9 スクラムチーム・Nexus 統合チーム</small></div>' +
          '<div><b>LeSS</b><small>PO 1 人、バックログ 1 つ・最大 8 チーム</small></div><div><b>SAFe</b><small>アジャイルリリーストレイン・約 50〜125 人</small></div></div>',
          { w: 740, cls: 'card blue tagilecoach-box' }) +
        L.I('chk', 420, 60, hd('スケールする前に問う') + li('<b>1 つ</b>のチームが、すでに完成したインクリメントを届けているか？', 'tagilecoach-no') +
          li('依存関係を管理する代わりに、なくせないか？') + li('少数精鋭の方が速くないか？'), { w: 340, cls: 'card amber tagilecoach-box' }) +
        L.moral('プロセスを足す前に依存関係を取り除く'),
      steps: [
        { line: N.at('t', 't1'), say: '7 人のチームのコミュニケーション経路は <b>21</b>。まだ全員が全員と話せます。', run: function (a) {
          L.text(a, 'cnt', hd('コミュニケーション経路') + li('n × (n − 1) ÷ 2') + '<div class="tagilecoach-big green">' + N1 + ' 人 → ' + P1 + '</div>');
          L.show(a, 'c7 cnt');
        }, wait: 3600 },
        { line: N.at('t1'), say: '30 人の 1 グループになると <b>435</b> 経路。人数は 4 倍、つながりは 20 倍。だから大きなグループは遅くなります。', run: function (a) {
          L.text(a, 'cnt', hd('コミュニケーション経路') + li('n × (n − 1) ÷ 2') + '<div class="tagilecoach-big red">' + N2 + ' 人 → ' + P2 + '</div>');
          L.show(a, 'c30 cnt');
        }, wait: 4000 },
        { line: N.at('comp', 'c1', 'c2'), say: 'そこで層ごとに 4 チームに分けました：<b>コンポーネントチーム</b>です。すると、どの機能も 4 チームすべてをまたぎ、引き継ぎが 3 回発生します。', run: function (a) {
          TEAMS.forEach(function (k) { L.text(a, 't' + k, team(k, false)); }); L.tone(a, 't0 t1 t2 t3', 'amber');
          L.show(a, 't0 t1 t2 t3 feat', CW);
        }, wait: 4000 },
        { line: N.at('feat', 'f1'), say: '<b>フィーチャーチーム</b>は必要なスキルをすべて持ちます。機能は最初から最後まで 1 チームの中で完結し、引き継ぎがありません。', run: function (a) {
          TEAMS.forEach(function (k) { L.text(a, 't' + k, team(k, true)); }); L.tone(a, 't0 t1 t2 t3', 'blue');
          L.show(a, 't0 t1 t2 t3 feat2');
          L.flash(a, 't1');
        }, wait: 3800 },
        { line: N.at('f2'), say: '4 チームすべてが、1 人のプロダクトオーナーが持つ<b>1 つのプロダクトバックログ</b>から取ります。4 つではなく、1 つのプロダクトに取り組むためです。', run: function (a) {
          TEAMS.forEach(function (k) { L.text(a, 't' + k, team(k, true)); }); L.tone(a, 't0 t1 t2 t3', 'blue');
          L.show(a, 'pb t0 t1 t2 t3 feat2', 'b0 b1 b2 b3');
        }, wait: 3800 },
        { line: N.at('f3'), say: '調整は<b>軽く</b>：完成の定義は 1 つ、スプリントごとに統合されたインクリメントを 1 つ、メンバーは必要なときに集まります。', run: function (a) {
          TEAMS.forEach(function (k) { L.text(a, 't' + k, team(k, true)); }); L.tone(a, 't0 t1 t2 t3', 'blue');
          L.show(a, 'pb t0 t1 t2 t3 coord', 'b0 b1 b2 b3');
        }, wait: 3800 },
        { line: N.at('fw', 'fw1', 'fw2', 'fw3'), say: 'もっと構造が必要なら、<b>Nexus</b>、<b>LeSS</b>、<b>SAFe</b> などのフレームワークがあります。足すものの量はかなり違うので、それぞれの公式ガイドを読みましょう。', run: function (a) {
          TEAMS.forEach(function (k) { L.text(a, 't' + k, team(k, true)); }); L.tone(a, 't0 t1 t2 t3', 'blue');
          L.show(a, 'pb t0 t1 t2 t3 fw', 'b0 b1 b2 b3');
        }, wait: 4200 },
        { line: N.at('warn', 'w1', 'w2'), say: 'まだ届けられないチームをスケールしても、問題が増えるだけです。スクラムマスターは、誰かがフレームワークを導入する<b>前に</b>これを問います。', run: function (a) {
          L.text(a, 'cnt', hd('コミュニケーション経路') + li('n × (n − 1) ÷ 2') + '<div class="tagilecoach-big red">' + N2 + ' 人 → ' + P2 + '</div>');
          L.show(a, 'c30 chk');
        }, wait: 4000 },
        { line: N.at('take', 'take1'), say: '最良のスケーリングは、会議を増やすことではなく依存関係を減らすことが多いのです：スケールする前に<b>デスケール</b>。', run: function (a) {
          TEAMS.forEach(function (k) { L.text(a, 't' + k, team(k, true)); }); L.tone(a, 't0 t1 t2 t3', 'blue');
          L.show(a, 'pb t0 t1 t2 t3 feat2 moral', 'b0 b1 b2 b3');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'coaching-grow': {
      facts: [
        ['GROW', 'Goal、Reality、Options、Will：ジョン・ウィットモアが広めたコーチングの枠組み'],
        ['オープンな質問', '「何を」「どうやって」で始まり、はい・いいえでは答えられない質問'],
        ['言い返し（リフレクション）', '聞いたことを言葉にして返し、本人にも聞こえるようにすること'],
        ['コーチと教える', '答えが本人の中にあるならコーチし、知識が足りないなら教える']
      ],
      pitfalls: ['助言を隠した誘導質問：「〜した方がいいと思いませんか？」', '現状を飛ばして解決策に飛びつく。', 'フォローアップがなく、確約が薄れていく。'],
      uses: ['テックリードやプロダクトオーナーとの 1on1。', 'チームが自分たちでレトロスペクティブのアクションを選ぶ手助け。'],
      interview: [{ q: 'コーチングを望まない人を、どうコーチしますか？', a: '許可を求め、本人の目標から始めます。それでも望まないなら尊重し、教える・ファシリテートするなど別のスタンスで支援します。' }]
    },
    'flow-metrics': {
      facts: [
        ['リトルの法則', '平均サイクルタイム ＝ 平均 WIP ÷ 平均スループット（安定したシステムの場合）'],
        ['85 パーセンタイル', '項目の 85% がその値以内に終わった、という値'],
        ['経過日数（アイテムエイジ）', '未完了の項目が進行中になってからの日数'],
        ['WIP 上限', '進行中の項目数の上限。何かが終わったときだけ新しい作業を始める']
      ],
      pitfalls: ['サイクルタイムに長い裾野があるのに、平均値で約束する。', 'WIP 上限を決めたのに、忙しいときに無視する。', '項目の大きさが違うのに、スループットでチームを比べる。'],
      uses: ['「いつ終わる？」に幅で答える。', 'デイリースクラムで止まっている項目を見つける。'],
      interview: [{ q: 'チームは 20 項目を進行中で、週 5 項目終えています。平均サイクルタイムは？どうすれば短くできますか？', a: '約 4 週間（20 ÷ 5）。WIP を下げます：新しい項目を始める前に終わらせ、古い項目に皆で取り組み、障害を取り除きます。' }]
    },
    'scaling-carefully': {
      facts: [
        ['コミュニケーション経路', 'n × (n − 1) ÷ 2：7 人なら 21、30 人なら 435'],
        ['フィーチャーチーム', '機能を端から端まで丸ごと届ける、職能横断型のチーム'],
        ['Nexus', 'Scrum.org による、1 つのプロダクトに取り組む約 3〜9 スクラムチーム向けのフレームワーク'],
        ['LeSS / SAFe', 'LeSS：最大 8 チームに PO 1 人とバックログ 1 つ。SAFe：約 50〜125 人のアジャイルリリーストレイン']
      ],
      pitfalls: ['届けられない 1 チームを直すためにフレームワークを導入する。', 'コンポーネントチームで、最後にまとめて統合フェーズを置く。', '1 つのプロダクトに複数のプロダクトオーナーがいて、それぞれ別のバックログを持つ。'],
      uses: ['大きくなったチームをフィーチャーチームに分ける。', 'チーム間で共通の完成の定義に合意する。'],
      interview: [{ q: 'リーダーが来期、12 チームに「アジャイルをスケール」したいと言っています。最初に何を聞きますか？', a: '既存のチームが完成したインクリメントを届けているか、どの依存関係を取り除けるか、スケーリングでどんな問題を解きたいのか。そのうえで、それを解ける最も軽い構造を選びます。' }]
    }
  });
})();
