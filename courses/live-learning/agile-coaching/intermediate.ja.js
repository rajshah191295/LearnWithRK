/* Agile Coaching & Scrum Master track: Intermediate lessons (level 'mid'): Sprint Planning with real capacity,
 * a Daily Scrum that helps, a Retrospective that changes things. Uses the stage kit from core.js (window.TAGILECOACH).
 * Every step paints its full end state; every number comes from the fixed data below, checked at load.
 * People and teams are fictional. Every class and id starts with tagilecoach- (CSS: intermediate.css). */
(function () {
  'use strict';
  var K = window.TAGILECOACH, hd = K.hd, li = K.li;
  var S = [];

  /* ======================= 4. Sprint Planning with real capacity ======================= */
  (function () {
    var L = K.lesson('m1');
    var N = K.notes('sprint-planning', [
      ['t', '# スプリントプランニング：3 つのトピック'],
      ['why', '- なぜこのスプリントは価値があるのか？ → スプリントゴール'],
      ['what', '- このスプリントで何を完成できるか？ → 選んだ項目'],
      ['how', '- どのように仕事を終わらせるか？ → 計画'],
      ['', ''],
      ['fc', '# データから予測する'],
      ['vel', '- ベロシティ：最近のスプリントで完成したポイント'],
      ['cap', '- キャパシティ：実際に誰が稼働できるか'],
      ['fc1', '- 予測 ＝ 平均ベロシティ × 稼働率'],
      ['', ''],
      ['sel', '# ゴールのために選ぶ'],
      ['sel1', '- ゴールに役立ち、収まる間は順番に取り込む'],
      ['sel2', '- 収まらないものは飛ばし、小さい項目を取る'],
      ['', ''],
      ['plan', '# 計画を立てる'],
      ['plan1', '- 開発者が項目を小さなタスクに分ける'],
      ['plan2', '- 約束ではなく予測：ゴールは固定'],
      ['', ''],
      ['take', '# まとめ'],
      ['take1', '- まずゴール、次にデータ、最後にチームが持つ計画']
    ]);
    var VEL = [24, 19, 23];
    var AVG = K.sum(VEL) / VEL.length;
    var PEOPLE = [['Aya', 10], ['Ben', 10], ['Chen', 7], ['Dai', 10], ['Emi', 5]];
    var DAYS = 10, AV = K.sum(PEOPLE.map(function (p) { return p[1]; })), MAXD = PEOPLE.length * DAYS;
    var PCT = Math.round(100 * AV / MAXD);
    var FC = Math.round(AVG * AV / MAXD);
    /* candidates in Product Backlog order: [title, points, serves the goal?] */
    var ITEMS = [['注文履歴の一覧', 8, 1], ['注文詳細ページ', 5, 1], ['再注文ボタン', 3, 1], ['クーポン財布', 5, 0], ['レシートのフォント修正', 2, 1]];
    var PICK = [0, 1, 2, 4];
    var PICKED = K.sum(PICK.map(function (k) { return ITEMS[k][1]; }));
    var FIRST3 = ITEMS[0][1] + ITEMS[1][1] + ITEMS[2][1];
    if (AVG !== 22 || AV !== 42 || PCT !== 84 || FC !== 18 || FIRST3 !== 16 || PICKED !== 18 || FIRST3 + ITEMS[3][1] <= FC) throw new Error('sprint-planning: data');
    var VB = 292, VPX = 6;
    var itemRow = function (k) { return L.I('i' + k, 532, 132 + k * 34, ITEMS[k][0] + '<b style="float:right">' + ITEMS[k][1] + '</b>', { w: 236, h: 28, cls: 'tagilecoach-row gray' }); };
    var IK = 'i0 i1 i2 i3 i4';
    var items = function (a, state) {
      /* state: per item '' (candidate), 'in', 'out' */
      ITEMS.forEach(function (it, k) {
        var s = state[k] || '';
        L.tone(a, 'i' + k, s === 'in' ? 'green' : s === 'out' ? 'red' : 'gray');
        if (s === 'out') a.add(L.id('i' + k), 'tagilecoach-strike'); else a.rm(L.id('i' + k), 'tagilecoach-strike');
      });
    };
    var VEL_K = 'vel v0 v1 v2 vl0 vl1 vl2 avg';
    var CAP_K = 'cap c0 c1 c2 c3 c4 ctot';
    S.push({
      level: 'mid', id: 'sprint-planning', title: '実際のキャパシティでスプリントプランニング', pillar: 'プランニング', file: 'sprint-planning.md',
      tag: '<b>スプリントゴール</b>から始め、ベロシティと実際の稼働から予測し、進め方はチームに計画してもらいます。',
      code: N.code,
      html:
        L.I('why', 20, 12, '<b>なぜ？</b> → スプリントゴール', { w: 240, cls: 'tagilecoach-tag purple' }) +
        L.I('what', 280, 12, '<b>何を？</b> → 選んだ項目', { w: 240, cls: 'tagilecoach-tag blue' }) +
        L.I('how', 540, 12, '<b>どのように？</b> → 計画', { w: 240, cls: 'tagilecoach-tag green' }) +
        L.I('vel', 20, 56, hd('ベロシティ・完成ポイント'), { w: 220, h: 262, cls: 'card blue tagilecoach-box' }) +
        VEL.map(function (v, k) {
          return L.I('v' + k, 44 + k * 62, VB - v * VPX, v, { w: 46, h: v * VPX, cls: 'tagilecoach-vbar blue' }) +
            L.I('vl' + k, 44 + k * 62, VB + 4, 'S' + (7 + k), { w: 46, cls: 'tagilecoach-cap tagilecoach-m1-vl' });
        }).join('') +
        L.I('avg', 30, VB - AVG * VPX, '<span>平均 ' + AVG + '</span>', { w: 200, cls: 'tagilecoach-m1-avg' }) +
        L.I('cap', 256, 56, hd('稼働日数・最大 ' + DAYS), { w: 260, h: 262, cls: 'card amber tagilecoach-box' }) +
        PEOPLE.map(function (p, k) {
          return L.I('c' + k, 268, 100 + k * 34, '<span class="tagilecoach-m1-nm">' + p[0] + '</span><i class="tagilecoach-bar amber" style="width:' + p[1] * 17 + 'px">' + p[1] + '</i>', { w: 236, cls: 'tagilecoach-m1-crow' });
        }).join('') +
        L.I('ctot', 268, 280, AV + ' / ' + MAXD + ' 日 ＝ <b>' + PCT + '%</b>', { w: 236, cls: 'tagilecoach-tag amber' }) +
        L.I('sb', 520, 56, hd('バックログ → スプリント'), { w: 260, h: 262, cls: 'card green tagilecoach-box' }) +
        L.I('goal', 532, 92, 'ゴール：<b>会員が過去の注文を見られる</b>', { w: 236, cls: 'tagilecoach-tag purple' }) +
        ITEMS.map(function (it, k) { return itemRow(k); }).join('') +
        L.I('fc', 20, 330, '予測： ' + AVG + ' × ' + PCT + '% ≈ <b>' + FC + ' ポイント</b>', { w: 300, cls: 'tagilecoach-tag blue' }) +
        L.I('tot', 520, 330, '選択：<b>' + PICKED + ' / ' + FC + '</b> ポイント', { w: 260, cls: 'tagilecoach-tag green' }) +
        L.I('tot16', 520, 330, '選択：<b>' + FIRST3 + ' / ' + FC + '</b> ポイント', { w: 260, cls: 'tagilecoach-tag green' }) +
        L.I('tasks', 256, 56, hd('どのように・「注文履歴の一覧」') +
          li('API：会員の注文を一覧で返す') + li('画面：日付と合計の一覧') + li('実在の 3 アカウントでテスト') + li('各タスクは 1 日以内'),
          { w: 260, h: 262, cls: 'card green tagilecoach-box' }) +
        L.I('note', 330, 330, '約束ではなく<b>予測</b>', { w: 180, cls: 'tagilecoach-tag gray' }) +
        L.moral('まずゴール、次にデータ、最後にチームが持つ計画'),
      steps: [
        { line: N.at('t', 'why', 'what', 'how'), say: 'スプリントプランニングは 3 つの問いに答えます：このスプリントが<b>なぜ</b>大切か、<b>何を</b>完成できるか、<b>どのように</b>仕事を終わらせるか。', run: function (a) {
          L.show(a, 'why what how');
        }, wait: 3600 },
        { line: N.at('vel'), say: 'データから始めます。直近 3 スプリントで完成したのは 24、19、23 ポイント：<b>平均 22</b> です。', run: function (a) {
          L.show(a, 'why what how ' + VEL_K);
        }, wait: 3600 },
        { line: N.at('cap'), say: 'でも今回は普通ではありません：Chen は 3 日休み、Emi は半分の時間をサポート対応に使います。<b>50 日中 42 日</b>：84% です。', run: function (a) {
          L.show(a, 'why what how ' + VEL_K + ' ' + CAP_K);
        }, wait: 3800 },
        { line: N.at('fc1'), say: '簡単な予測：22 × 84% ≈ <b>18 ポイント</b>。会話のための目安であって、ノルマではありません。', run: function (a) {
          L.show(a, 'why what how ' + VEL_K + ' ' + CAP_K + ' fc');
        }, wait: 3600 },
        { line: N.at('why', 'sel1'), say: 'プロダクトオーナーが<b>スプリントゴール</b>を提案します：会員が過去の注文を見られること。上位 3 項目がそれに役立ちます：<b>16 ポイント</b>。', run: function (a) {
          items(a, ['in', 'in', 'in']);
          L.show(a, 'why what how ' + VEL_K + ' ' + CAP_K + ' fc sb goal tot16 ' + IK);
        }, wait: 4000 },
        { line: N.at('sel2'), say: '「クーポン財布」（5）を入れると 21 になり、ゴールにも役立たないので飛ばします。「レシートのフォント修正」（2）は収まります：<b>18 / 18</b>。', run: function (a) {
          items(a, ['in', 'in', 'in', 'out', 'in']);
          L.show(a, 'why what how ' + VEL_K + ' ' + CAP_K + ' fc sb goal tot ' + IK);
        }, wait: 4000 },
        { line: N.at('how', 'plan1'), say: '次に<b>開発者</b>が進め方を計画します：各項目を 1 日以内のタスクに分けます。誰かに仕事を割り振られることはありません。', run: function (a) {
          items(a, ['in', 'in', 'in', 'out', 'in']);
          L.show(a, 'why what how ' + VEL_K + ' tasks fc sb goal tot ' + IK);
        }, wait: 3800 },
        { line: N.at('plan2'), say: '結果は<b>予測</b>です。スプリントの途中で新しいことがわかれば、スコープはプロダクトオーナーと交渉し直します。スプリントゴールは変えません。', run: function (a) {
          items(a, ['in', 'in', 'in', 'out', 'in']);
          L.show(a, 'why what how ' + VEL_K + ' tasks fc note sb goal tot ' + IK);
        }, wait: 3800 },
        { line: N.at('take', 'take1'), say: 'スクラムマスターとして順番を守ります：<b>まずゴール</b>、次にデータ、最後に開発者が持つ計画。', run: function (a) {
          items(a, ['in', 'in', 'in', 'out', 'in']);
          L.show(a, 'why what how ' + VEL_K + ' ' + CAP_K + ' sb goal tot moral ' + IK);
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 5. A Daily Scrum that helps ======================= */
  (function () {
    var L = K.lesson('m2');
    var N = K.notes('daily-scrum', [
      ['t', '# デイリースクラム'],
      ['t1', '開発者のための、毎日 15 分'],
      ['t2', 'スプリントゴールへの進捗を検査し、計画を適応させる'],
      ['', ''],
      ['anti', '# アンチパターン：状況報告'],
      ['a1', '- 全員がスクラムマスターに報告する'],
      ['a2', '- ブロックされた項目に誰も気づかない'],
      ['', ''],
      ['walk', '# ボードを歩く'],
      ['w1', '- スプリントゴールから始める'],
      ['w2', '- 右から左へ：始める前に終わらせる'],
      ['w3', '- ブロック中の項目から：誰が助けられる？'],
      ['', ''],
      ['park', '# 短く保つ'],
      ['p1', '- 長い話はパーキングロットへ、終わった直後に'],
      ['p2', '- スクラムマスターは教えてから、一歩引く'],
      ['', ''],
      ['take', '# まとめ'],
      ['take1', '- スクラムマスターにではなく、仕事について話す']
    ]);
    var COLS = ['未着手', '作業中', 'レビュー', '完了'];
    /* cards: [title, column at the start, column at the end, tone] */
    var CARDS = [['クーポンのルール', 0, 0, 'amber'], ['注文 API', 1, 1, 'red'], ['履歴画面', 1, 1, 'amber'], ['レシートのフォント', 2, 3, 'amber'], ['詳細ページ', 2, 2, 'amber'], ['ログイン修正', 3, 3, 'amber']];
    /* minutes: status round vs walking the board, against the 15-minute timebox */
    var T_OLD = 27, T_NEW = 11, LIMIT = 15, MPX = 6;
    if (!(T_OLD > LIMIT && T_NEW < LIMIT) || CARDS.length !== 6) throw new Error('daily-scrum: data');
    var CX = 20, CW = 122, CG = 6;
    var slot = function (col, n) { return { x: CX + col * (CW + CG) + 8, y: 100 + n * 80 }; };
    var place = function (a, end) {
      var count = [0, 0, 0, 0];
      CARDS.forEach(function (c, k) {
        var col = end ? c[2] : c[1], p = slot(col, count[col]++);
        L.move(a, 'k' + k, p.x, p.y);
      });
    };
    var CK = 'col0 col1 col2 col3 k0 k1 k2 k3 k4 k5';
    var DEVS = 'd0 d1 d2';
    var devsAt = function (a, mode) {
      var P = mode === 'report' ? [[560, 210], [650, 236], [720, 186]] : mode === 'pair' ? [[556, 120], [618, 120], [700, 196]] : [[556, 120], [640, 120], [700, 196]];
      P.forEach(function (p, k) { L.move(a, 'd' + k, p[0], p[1]); });
    };
    S.push({
      level: 'mid', id: 'daily-scrum', title: '役に立つデイリースクラムをファシリテートする', pillar: 'ファシリテーション', file: 'daily-scrum.md',
      tag: '<b>スプリントゴール</b>への進捗を検査する 15 分：状況報告の順番回しではなく、ボードを歩きます。',
      code: N.code,
      html:
        LL.svg(L.W('r0', 'M 600 214 L 662 120', { marker: 'm-arrow' }) + L.W('r1', 'M 690 236 L 686 140', { marker: 'm-arrow' }) + L.W('r2', 'M 750 188 L 710 120', { marker: 'm-arrow' })) +
        L.I('goal', 20, 14, 'スプリントゴール：<b>会員が過去の注文を見られる</b>', { w: 506, cls: 'tagilecoach-tag purple' }) +
        COLS.map(function (c, k) { return L.I('col' + k, CX + k * (CW + CG), 60, '<span class="tagilecoach-rl">' + c + '</span>', { w: CW, h: 260, cls: 'tagilecoach-region gray' }); }).join('') +
        CARDS.map(function (c, k) { var p = slot(c[1], 0); return L.I('k' + k, p.x, p.y, c[0], { w: CW - 16, h: 50, cls: 'tagilecoach-note ' + c[3] }); }).join('') +
        L.I('blk', CX + CW + CG + 8, 142, '⛔ API キー待ち', { w: CW - 16, cls: 'tagilecoach-m2-blk' }) +
        L.I('timer', 556, 14, '<div class="tagilecoach-m2-tt"><i class="tagilecoach-m2-lim" style="left:' + LIMIT * MPX + 'px"></i>' +
          '<i class="tagilecoach-m2-fill red" style="width:' + T_OLD * MPX + 'px"></i></div><span>' + T_OLD + ' 分・上限 ' + LIMIT + '</span>', { w: 224, cls: 'tagilecoach-m2-timer' }) +
        L.I('timer2', 556, 14, '<div class="tagilecoach-m2-tt"><i class="tagilecoach-m2-lim" style="left:' + LIMIT * MPX + 'px"></i>' +
          '<i class="tagilecoach-m2-fill green" style="width:' + T_NEW * MPX + 'px"></i></div><span>' + T_NEW + ' 分・上限 ' + LIMIT + '</span>', { w: 224, cls: 'tagilecoach-m2-timer' }) +
        L.fig('sm', 640, 62, 'Kai', 'スクラムマスター', 'green') +
        L.fig('d0', 560, 210, 'Ren', '', 'blue') + L.fig('d1', 650, 236, 'Sae', '', 'blue') + L.fig('d2', 720, 186, 'Tomo', '', 'blue') +
        L.I('bub', 548, 330, '「昨日は API をやりました。今日も API を続けます」', { w: 236, cls: 'tagilecoach-bub gray' }) +
        L.I('swarm', 548, 216, 'Ren と Sae がブロック中の注文 API にペアで取り組む', { w: 140, cls: 'tagilecoach-tag red' }) +
        L.I('park', 548, 300, hd('パーキングロット・終了後') + li('クーポンのルール設計：Tomo、Ren'), { w: 236, cls: 'card amber tagilecoach-box' }) +
        L.I('step', 20, 330, 'Kai はスプリント 1 で進め方を教え、今はほとんど聞いているだけ。', { w: 506, cls: 'tagilecoach-tag green' }) +
        L.moral('スクラムマスターにではなく、仕事について話す'),
      steps: [
        { line: N.at('t', 't1', 't2'), say: '<b>デイリースクラム</b>は開発者のためのものです：スプリントゴールへの進捗を検査し、今日の計画を適応させる 15 分です。', run: function (a) {
          place(a, false); devsAt(a, 'board');
          L.show(a, 'goal ' + CK + ' ' + DEVS);
        }, wait: 3600 },
        { line: N.at('anti', 'a1'), say: 'よくある落とし穴：一人ずつ<b>スクラムマスター</b>に報告する。状況報告会になり、<b>27 分</b>もかかります。', run: function (a) {
          place(a, false); devsAt(a, 'report');
          L.show(a, CK + ' sm ' + DEVS + ' bub timer', 'r0 r1 r2');
        }, wait: 4000 },
        { line: N.at('a2'), say: 'さらに悪いことに、「注文 API」は 2 日間<b>ブロック</b>されていたのに誰も気づきませんでした。スプリントゴールにも誰も触れていません。', run: function (a) {
          place(a, false); devsAt(a, 'report');
          L.show(a, CK + ' sm ' + DEVS + ' bub timer blk', 'r0 r1 r2');
          L.flash(a, 'k1');
        }, wait: 3800 },
        { line: N.at('walk', 'w1'), say: '改善後：開発者はボードの前に立ち、<b>スプリントゴール</b>から始めます。スクラムマスターは聞き手ではありません。', run: function (a) {
          place(a, false); devsAt(a, 'board');
          L.show(a, 'goal ' + CK + ' ' + DEVS + ' blk');
        }, wait: 3600 },
        { line: N.at('w2'), say: 'ボードを<b>右から左へ</b>歩きます：もうすぐ終わるものは？「レシートのフォント」はレビュー 1 回で済むので、Tomo が先にレビューし、完了に移ります。', run: function (a) {
          place(a, true); devsAt(a, 'board');
          L.show(a, 'goal ' + CK + ' ' + DEVS + ' blk');
        }, wait: 4000 },
        { line: N.at('w3'), say: '次に<b>ブロック中</b>の項目：Ren と Sae は「クーポンのルール」を始める代わりに、今日はそれにペアで取り組みます。始めるより終わらせる。', run: function (a) {
          place(a, true); devsAt(a, 'pair');
          L.show(a, 'goal ' + CK + ' ' + DEVS + ' blk swarm');
        }, wait: 3800 },
        { line: N.at('p1'), say: '設計の議論が始まりました。<b>パーキングロット</b>に移し、必要な人だけがデイリースクラムの後に残ります。', run: function (a) {
          place(a, true); devsAt(a, 'pair');
          L.show(a, 'goal ' + CK + ' ' + DEVS + ' blk swarm park');
        }, wait: 3600 },
        { line: N.at('p2'), say: '<b>11 分</b>で終了。Kai は早い段階で進め方を教え、今はイベントが焦点を失ったときだけ入ります。', run: function (a) {
          place(a, true); devsAt(a, 'pair');
          L.show(a, 'goal ' + CK + ' ' + DEVS + ' blk swarm park timer2 step');
        }, wait: 3800 },
        { line: N.at('take', 'take1'), say: '最後に 1 つ問いかけます：<b>スプリントゴールに向けて、まだ順調か？</b>そうでなければ、今日何を変えるか？', run: function (a) {
          place(a, true); devsAt(a, 'pair');
          L.show(a, 'goal ' + CK + ' ' + DEVS + ' blk timer2 moral');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 6. A Retrospective that changes things ======================= */
  (function () {
    var L = K.lesson('m3');
    var N = K.notes('retrospective', [
      ['t', '# 5 つのフェーズで進めるレトロスペクティブ'],
      ['t0', '（エスター・ダービーとダイアナ・ラーセン『アジャイルレトロスペクティブズ』）'],
      ['ph1', '1. 場を設定する：目的、安心度チェック'],
      ['ph2', '2. データを集める：事実と気持ち'],
      ['ph3', '3. アイデアを出す：なぜ起きたのか？'],
      ['ph4', '4. 何をすべきか決める：アクションは 1〜2 個'],
      ['ph5', '5. 終わる：感謝し、レトロ自体を改善'],
      ['', ''],
      ['vote', '# 焦点を絞る'],
      ['v1', '- 付箋をグループにまとめ、ドット投票する'],
      ['v2', '- 変えられる原因にたどり着くまで「なぜ？」と問う'],
      ['', ''],
      ['act', '# 良いアクション'],
      ['a1', '- 小さく、担当者と確認日を決める'],
      ['a2', '- アクションは少なく、実行される数を多く'],
      ['', ''],
      ['take', '# まとめ'],
      ['take1', '- 1 つの完了した改善は、6 つの良いアイデアに勝る']
    ]);
    var PH = ['場を設定', 'データ収集', 'アイデア出し', '決める', '終わる'];
    var SAFE = [4, 3, 4, 2, 4];
    var SAFE_AVG = K.sum(SAFE) / SAFE.length;
    /* notes: [text, column (0 went well, 1 puzzles, 2 to change), cluster (0 reviews, 1 meetings, 2 other)] */
    var NOTES = [['デモがうまくいった', 0, 2], ['ペア作業が役立った', 0, 2], ['レビュー待ちが 2 日以上', 2, 0], ['会議が多すぎる', 2, 1], ['PR が大きすぎる', 1, 0], ['レビューできる人がいない', 2, 0], ['プランニングが長引いた', 1, 1]];
    var PEOPLE = 5, DOTS = 3;
    var VOTES = [7, 5, 3];
    var CL = ['遅いレビュー', '会議', 'その他'];
    var WHY = ['レビュー待ちが 2 日以上', '全員が自分のストーリーで手一杯', '終わる前に新しいストーリーを始める', '進行中の作業に上限がない'];
    var BEFORE = [18, 3], AFTER = [5, 4];
    var PB = Math.round(100 * BEFORE[1] / BEFORE[0]), PA = Math.round(100 * AFTER[1] / AFTER[0]);
    if (K.sum(VOTES) !== PEOPLE * DOTS || SAFE_AVG !== 3.4 || PB !== 17 || PA !== 80) throw new Error('retrospective: data');
    var COLX = [20, 192, 364], COLW = 164;
    var spot = function (col, n) { return { x: COLX[col] + 10, y: 98 + n * 46 }; };
    var cluster = function (c, n) { return { x: COLX[c] + 10, y: 98 + n * 46 }; };
    var place = function (a, clustered) {
      var cnt = [0, 0, 0];
      NOTES.forEach(function (nt, k) {
        var g = clustered ? nt[2] : nt[1], p = clustered ? cluster(g, cnt[g]++) : spot(g, cnt[g]++);
        L.move(a, 'n' + k, p.x, p.y);
      });
    };
    var NK = NOTES.map(function (n, k) { return 'n' + k; }).join(' ');
    var PK = PH.map(function (p, k) { return 'p' + k; }).join(' ');
    var phase = function (a, k) { L.mark(a, PK, k < 0 ? '' : 'p' + k, 'tagilecoach-on'); L.mark(a, PK, PH.map(function (p, j) { return j < k ? 'p' + j : ''; }).join(' '), 'tagilecoach-m3-past'); };
    var cols = function (a, clustered) {
      var names = clustered ? CL : ['よかったこと', '疑問', '変えたいこと'];
      names.forEach(function (n, k) { L.text(a, 'col' + k, '<span class="tagilecoach-rl">' + n + '</span>'); });
    };
    var CK = 'col0 col1 col2';
    S.push({
      level: 'mid', id: 'retrospective', title: '何かが変わるレトロスペクティブを進める', pillar: 'レトロスペクティブ', file: 'retrospective.md',
      tag: '5 つのフェーズ、1 つの焦点、担当者のいる 1 つのアクション：<b>レトロスペクティブ</b>の価値は、その後に何が変わるかで決まります。',
      code: N.code,
      html:
        PH.map(function (p, k) { return L.I('p' + k, 20 + k * 154, 12, (k + 1) + ' · ' + p, { w: 146, cls: 'tagilecoach-tag blue tagilecoach-m3-ph' }); }).join('') +
        [0, 1, 2].map(function (k) { return L.I('col' + k, COLX[k], 60, '', { w: COLW, h: 330, cls: 'tagilecoach-region gray' }); }).join('') +
        NOTES.map(function (nt, k) { var p = spot(nt[1], 0); return L.I('n' + k, p.x, p.y, nt[0], { w: COLW - 20, h: 40, cls: 'tagilecoach-note ' + (nt[1] === 0 ? 'green' : 'amber') }); }).join('') +
        VOTES.map(function (v, k) { return L.I('dot' + k, COLX[k] + 10, 344, '●'.repeat(v) + ' <b>' + v + '</b>', { w: COLW - 20, cls: 'tagilecoach-m3-dots' }); }).join('') +
        L.I('safe', 548, 60, hd('安心度チェック・匿名、1〜5') + '<div class="row">' + SAFE.map(function (s) { return '<span class="chip blue">' + s + '</span>'; }).join('') + '</div>' +
          li('平均 <b>' + SAFE_AVG + '</b>：率直に話せる程度には安心'), { w: 232, cls: 'card blue tagilecoach-box' }) +
        L.I('why', 548, 60, hd('「なぜ？」と問う') + WHY.map(function (w, k) { return li((k ? '↓ ' : '') + w, k === WHY.length - 1 ? 'tagilecoach-no' : ''); }).join(''), { w: 232, cls: 'card purple tagilecoach-box' }) +
        L.I('act', 548, 60, hd('アクション・スプリント 13') + li('進行中は最大 <b>3 ストーリー</b>。新しく始める前にレビュー') + li('担当：<b>Sae</b>') + li('確認：次回のレトロ'),
          { w: 232, cls: 'card green tagilecoach-box' }) +
        L.I('fb', 548, 226, hd('実行されたアクション') +
          '<div class="tagilecoach-m3-fr"><span>' + BEFORE[1] + ' / ' + BEFORE[0] + '</span><i class="tagilecoach-bar red" style="width:' + Math.round(PB * 1.2) + 'px"></i><b>' + PB + '%</b></div>' +
          '<div class="tagilecoach-m3-fr"><span>' + AFTER[1] + ' / ' + AFTER[0] + '</span><i class="tagilecoach-bar green" style="width:' + Math.round(PA * 1.2) + 'px"></i><b>' + PA + '%</b></div>' +
          '<div class="tagilecoach-cap">直近 3 回のレトロと、その次の 3 回</div>', { w: 232, cls: 'card gray tagilecoach-box' }) +
        L.I('close', 548, 226, hd('終わる') + li('感謝：Ren がサポート対応を引き受けてくれた') + li('このレトロを 1〜5 で評価'), { w: 232, cls: 'card blue tagilecoach-box' }) +
        L.moral('1 つの完了した改善は、6 つの良いアイデアに勝る'),
      steps: [
        { line: N.at('t', 't0'), say: '広く使われている構成には<b>5 つのフェーズ</b>があります。各フェーズが次の準備になるので、いきなり解決策に飛びつかずに済みます。', run: function (a) {
          phase(a, -1); place(a, false); cols(a, false);
          L.show(a, PK);
        }, wait: 3600 },
        { line: N.at('ph1'), say: '<b>場を設定する</b>：目的を伝え、匿名の安心度チェックをします。5 点中平均 3.4：慎重にですが、皆話してくれそうです。', run: function (a) {
          phase(a, 0); place(a, false); cols(a, false);
          L.show(a, PK + ' safe');
        }, wait: 3800 },
        { line: N.at('ph2'), say: '<b>データを集める</b>：まず各自が一人で付箋を書くので、静かな人の声も拾えます。', run: function (a) {
          phase(a, 1); place(a, false); cols(a, false);
          L.show(a, PK + ' safe ' + CK + ' ' + NK);
        }, wait: 3600 },
        { line: N.at('v1'), say: '似た付箋を<b>グループ</b>にまとめます。3 枚は実は 1 つの問題でした：コードレビューが遅いこと。', run: function (a) {
          phase(a, 1); place(a, true); cols(a, true);
          L.show(a, PK + ' ' + CK + ' ' + NK);
        }, wait: 3600 },
        { line: N.at('v1'), say: '5 人それぞれに <b>3 つのドット</b>。合計 15：遅いレビュー 7、会議 5、その他 3。焦点はチーム自身が選びます。', run: function (a) {
          phase(a, 1); place(a, true); cols(a, true);
          L.show(a, PK + ' ' + CK + ' ' + NK + ' dot0 dot1 dot2');
        }, wait: 3800 },
        { line: N.at('ph3', 'v2'), say: '<b>アイデアを出す</b>：チームが変えられる原因にたどり着くまで「なぜ？」と問います。今回は、進行中の作業に上限がないことでした。', run: function (a) {
          phase(a, 2); place(a, true); cols(a, true);
          L.show(a, PK + ' ' + CK + ' ' + NK + ' dot0 dot1 dot2 why');
        }, wait: 4000 },
        { line: N.at('ph4', 'a1'), say: '<b>何をすべきか決める</b>：<b>担当者</b>と確認日のある小さなアクションを 1 つ。次のスプリントバックログに入れます。', run: function (a) {
          phase(a, 3); place(a, true); cols(a, true);
          L.show(a, PK + ' ' + CK + ' ' + NK + ' dot0 dot1 dot2 act');
        }, wait: 3800 },
        { line: N.at('a2'), say: '証拠：3 回のレトロで 18 個のアクション、実行されたのは 3 個だけ（<b>17%</b>）。1 回に 1〜2 個にすると、5 個中 4 個を実行（<b>80%</b>）。', run: function (a) {
          phase(a, 3); place(a, true); cols(a, true);
          L.show(a, PK + ' ' + CK + ' ' + NK + ' dot0 dot1 dot2 act fb');
        }, wait: 4000 },
        { line: N.at('ph5', 'take', 'take1'), say: '<b>終わる</b>：感謝を伝え、レトロ自体をどう良くするか聞きます。そのうえで、アクションが本当に実行されるよう見届けます。', run: function (a) {
          phase(a, 4); place(a, true); cols(a, true);
          L.show(a, PK + ' ' + CK + ' ' + NK + ' act close moral');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sprint-planning': {
      facts: [
        ['3 つのトピック', 'スプリントはなぜ価値があるのか、何を完成できるか、どのように終わらせるか（スクラムガイド 2020）'],
        ['タイムボックス', '1 か月スプリントで最大 8 時間。短いスプリントでは通常もっと短い'],
        ['ベロシティ', 'スプリントごとの完成ポイント。チーム自身の計画の目安で、成績ではない'],
        ['スプリントゴール', 'スプリントの唯一の目的。具体的な作業についてチームに柔軟性を与える']
      ],
      pitfalls: ['予想外のことに備える余裕なしに、平均の 100% までスプリントを埋める。', '先に項目を選び、後からゴールをこじつける。', 'マネージャーやスクラムマスターが人にタスクを割り振る。'],
      uses: ['ゴールデンウィークや年末年始など、日本の休暇に合わせて調整する。', '今回チームが取り込む量が少ない理由をステークホルダーに説明する。'],
      interview: [{ q: 'チームの平均は 30 ポイントですが、2 人が不在です。どうしますか？', a: '稼働率で予測を調整し、それに合うスプリントゴールを選び、数字はノルマではなく目安として扱います。どれだけ取り込めるかは開発者が決めます。' }]
    },
    'daily-scrum': {
      facts: [
        ['タイムボックス', 'スプリントの毎営業日、同じ時間と場所で 15 分'],
        ['誰のため', '開発者。ほかの人も参加できるが、開発者の計画のためのイベント'],
        ['形式', 'スプリントゴールへの進捗を検査できればどんな形でもよい。3 つの質問は必須ではない'],
        ['パーキングロット', 'イベント直後に少人数で話すトピックのリスト']
      ],
      pitfalls: ['スクラムマスターやマネージャーへの状況報告。', '皆を待たせたまま、会議の中で問題を解決しようとする。', 'スプリントゴールに一度も触れない。'],
      uses: ['ブロックされた項目に早く気づき、皆で取り組む。', 'リモートチームが共有のデジタルボードを歩く。'],
      interview: [{ q: 'デイリースクラムがいつも 25 分を超えます。何を試しますか？', a: 'スプリントゴールを見える所に置いてボードを右から左へ歩き、詳しい話はパーキングロットへ移し、改善策はレトロでチーム自身に考えてもらいます。' }]
    },
    'retrospective': {
      facts: [
        ['5 つのフェーズ', '場を設定する、データを集める、アイデアを出す、何をすべきか決める、終わる（ダービーとラーセン、2006 年）'],
        ['タイムボックス', '1 か月スプリントで最大 3 時間（スクラムガイド 2020）'],
        ['ドット投票', '各自が数票を配って焦点を選ぶ方法'],
        ['安心度チェック', '発言することをどれだけ安心と感じるかを匿名で 1〜5 で表したもの']
      ],
      pitfalls: ['毎スプリント同じ不満が出て、アクションがない。', 'アクションが多すぎて、どれにも担当者がいない。', 'マネージャーが同席し、皆が発言を怖がる。'],
      uses: ['新鮮さを保つため、数スプリントごとに形式を変える。', '一番の改善を次のスプリントバックログに入れる。'],
      interview: [{ q: 'レトロスペクティブがうまくいったと、どうやってわかりますか？', a: '何かが変わることです。アクションが実行されたか、狙った問題が小さくなったかを追跡します。' }]
    }
  });
})();
