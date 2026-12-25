/* Sales & Pre-sales for Engineers track: Intermediate lessons (level 'mid').
 * Story demos, proofs of concept, effort estimates and proposals.
 * Uses the shared helpers from core.js (window.SPX). Step `line` numbers are 0-indexed lines of `code`.
 * Every step repaints its full end state through draw(a, k). Every class and id starts with spx-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire, SP = window.SPX;
  var S = [];

  /* ======================= 5. A Demo That Tells a Story ======================= */
  var TOUR = 12, TOUR_MIN = 2.5;
  var STORY = [['伝える', 3, 'gray'], ['場面 1', 6, 'blue'], ['場面 2', 6, 'blue'], ['場面 3', 6, 'blue'], ['伝える + Q&A', 9, 'green']];
  var STORY_MIN = SP.sum(STORY.map(function (s) { return s[1]; }));
  if (TOUR * TOUR_MIN !== 30 || STORY_MIN !== 30) throw new Error('demo-story: data drifted');
  var tourRow = '<div class="spx-tl" id="spx-dm-tour">' + Array.apply(null, Array(TOUR)).map(function (x, i) {
    return '<i class="gray" style="width:' + (100 / TOUR) + '%">' + (i + 1) + '</i>';
  }).join('') + '</div>';
  var storyRow = '<div class="spx-tl" id="spx-dm-story">' + STORY.map(function (s, i) {
    return '<i class="' + s[2] + '" id="spx-dm-s' + i + '" style="width:' + (s[1] / STORY_MIN * 100) + '%">' + s[0] + '</i>';
  }).join('') + '</div>';
  S.push(SP.lesson({
    level: 'mid', id: 'demo-story', title: 'ストーリーで見せるデモ', pillar: 'デモ', file: 'demo-story.md',
    tag: 'すべてのボタンではなく、痛みを解く<b>2〜3 の場面</b>を見せます。伝える、見せる、伝える。',
    code: [
      '# ストーリーで見せるデモ',
      'すべてのボタンではなく、相手の一日が良くなる様子を見せる',
      '',
      '# 機能ツアー',
      '- 30 分で 12 の機能',
      '- 注意が落ち、ほとんど覚えていない',
      '',
      '# 伝える、見せる、伝える',
      '- 伝える：ヒアリングで聞いた痛み',
      '- 見せる：それを解く 2〜3 の場面',
      '- 伝える：それが相手にとっていくらになるか',
      '',
      '# 結果から始める',
      '- 完成した結果を最初に見せる',
      '- それからそこへの道のりを見せる',
      '',
      '# 主導権を保つ',
      '- 相手のデータと相手の言葉を使う',
      '- リハーサルし、予備の録画を用意する',
      '- 場面ごとに質問の時間を取る'
    ],
    html:
      I('spx-dm-tl', 30, 24, '<div class="hd">30 分のデモ</div>' + tourRow + storyRow, { w: 740, cls: 'card gray spx-c hidden' }) +
      I('spx-dm-pn', 30, 112, '<span class="chip red">痛み：2,400 件の手入力</span><span class="chip red">痛み：96 件の手直し</span><span class="chip red">痛み：月末の忙しさ</span>', { w: 740, cls: 'row spx-chips hidden' }) +
      I('spx-dm-ch', 30, 154, '<div class="hd">デモ中の注意</div>' +
        '<svg class="spx-chart" viewBox="0 0 450 150" aria-hidden="true"><path class="spx-axis" d="M 8 6 L 8 142 L 446 142"/>' +
        '<path id="spx-dm-p0" class="spx-line spx-red" pathLength="1" d="M 10 18 C 120 34, 200 112, 440 132"/>' +
        '<path id="spx-dm-p1" class="spx-line spx-green" pathLength="1" d="M 10 18 L 50 26 C 80 52, 100 12, 130 22 C 180 50, 200 14, 240 26 C 290 56, 310 18, 350 30 L 440 26"/></svg>' +
        '<div class="spx-lr"><span>開始</span><span>30 分</span></div>', { w: 470, cls: 'card gray spx-c hidden' }) +
      I('spx-dm-rc', 520, 154, '<div class="hd">買い手が覚えていること</div>' +
        '<div class="field" id="spx-dm-r0"><i>機能ツアー</i><b>12 中 2</b></div>' +
        '<div class="field" id="spx-dm-r1"><i>ストーリーのデモ</i><b>3 中 3</b></div>', { w: 250, cls: 'card purple spx-c hidden' }) +
      I('spx-dm-end', 520, 262, '<div class="hd">結果から見せる</div>2,400 件すべて本日計上 ✓', { w: 250, cls: 'card green spx-c hidden' }) +
      I('spx-dm-kc', 30, 352, '<span class="chip blue">相手のデータ</span><span class="chip blue">予備の録画</span><span class="chip blue">質問の間を取る</span>', { w: 740, cls: 'row spx-chips hidden' }) +
      SP.moral('spx-dm-moral', '相手にとって大事な場面を見せる'),
    steps: [
      { line: [0, 1], say: 'キトラ社のリエさんのチームが SE にくれた時間は<b>30 分</b>。デモにどう使うべきでしょう？' },
      { line: [3, 4], say: 'よくある失敗は<b>機能ツアー</b>です。12 の機能を、それぞれ 2 分半。' },
      { line: [5], say: '最初の数分を過ぎると注意は落ちます。この例では、買い手は翌日<b>12 中 2</b>の機能しか覚えていません。', wait: 3800 },
      { line: [7, 8], say: '代わりに<b>伝える、見せる、伝える</b>。まずヒアリングで聞いた痛みを伝え返します：3 分。' },
      { line: [9], say: '次に、リエさんが挙げた痛み（手入力、手直し、月末の忙しさ）を一つずつ解く場面を三つだけ<b>見せます</b>。', wait: 3800 },
      { line: [10], say: '最後にそれが<b>いくらになるか</b>を伝え、質問に 5 分残します。合計はやはり 30 分です。' },
      { line: [12, 13, 14], say: '<b>結果から始める</b>：すべての請求書が計上された完成形を最初に見せ、そこへの道のりを見せます。' },
      { line: [16, 17, 18, 19], say: '主導権を保つ：<b>相手のデータ</b>を使い、リハーサルし、予備の録画を用意し、場面ごとに間を取ります。', wait: 3800 },
      { line: [9], say: '場面ごとに注意が戻り、買い手は<b>三つすべて</b>を覚えています。どれも自分たちの話だったからです。' },
      { say: '相手にとって大事な<b>場面</b>を見せましょう。' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-dm-tl': [0], 'spx-dm-ch': [0], 'spx-dm-pn': [4], 'spx-dm-rc': [2], 'spx-dm-end': [6], 'spx-dm-kc': [7], 'spx-dm-moral': [9]
      }, k);
      if (k >= 1 && k < 3) a.rm('spx-dm-tour', 'spx-off'); else a.add('spx-dm-tour', 'spx-off');
      if (k >= 3) a.rm('spx-dm-story', 'spx-off'); else a.add('spx-dm-story', 'spx-off');
      var lit = [k >= 3, k >= 4, k >= 4, k >= 4, k >= 5];
      lit.forEach(function (on, i) { if (on) a.rm('spx-dm-s' + i, 'spx-dim'); else a.add('spx-dm-s' + i, 'spx-dim'); });
      if (k >= 2) a.add('spx-dm-p0', 'spx-drawn'); else a.rm('spx-dm-p0', 'spx-drawn');
      if (k >= 8) a.add('spx-dm-p1', 'spx-drawn'); else a.rm('spx-dm-p1', 'spx-drawn');
      if (k >= 3) a.add('spx-dm-p0', 'spx-faint'); else a.rm('spx-dm-p0', 'spx-faint');
      if (k >= 8) a.rm('spx-dm-r1', 'spx-dim'); else a.add('spx-dm-r1', 'spx-dim');
    }
  }));

  /* ======================= 6. Running a Proof of Concept ======================= */
  var DRIFT_W = 8, DRIFT_H = 15, DAYS = 10;
  var CRIT = [['項目を正しく読み取り', '目標 ≥ 95%', '97% ✓'], ['請求書 500 件を計上', '目標 < 60 分', '41 分 ✓'], ['相手の ERP テスト環境で動く', '目標：最後まで計上できる', '']];
  var ACC_T = 95, ACC_R = 97, MIN_T = 60, MIN_R = 41;
  if (DRIFT_W * DRIFT_H !== 120 || !(ACC_R >= ACC_T) || !(MIN_R < MIN_T)) throw new Error('poc: data drifted');
  S.push(SP.lesson({
    level: 'mid', id: 'poc', title: '概念実証（PoC）の進め方', pillar: '検証', file: 'poc.md',
    tag: 'PoC は、始める前に書面で合意した成功基準を持つ<b>小さく期限つきのテスト</b>です。',
    code: [
      '# 概念実証（PoC）',
      '一つの問いに答える、小さく期限つきのテスト',
      '',
      '# ルールがないと',
      '- 終わりの日も、明確な目標もない',
      '- PoC が無償のコンサルに流れていく',
      '',
      '# 始める前に合意する',
      '- 書面の、測れる成功基準',
      '- 期限：たとえば 2 週間',
      '- 誰が参加し、どのデータ、どの環境か',
      '- 合格したら何をするか',
      '',
      '# 測って報告する',
      '- 基準ごとにテストし、証拠を見せる',
      '- ギャップは計画と一緒に正直に報告する',
      '',
      '# 締めくくる',
      '- 合格 → 提案へ進む',
      '- 事前に合意しているので、判断は簡単'
    ],
    html:
      I('spx-pc-card', 30, 24, '<div class="hd">PoC · キトラ社の請求書読み取り</div>' +
        CRIT.map(function (c, i) {
          return '<div class="spx-cr" id="spx-pc-c' + i + '"><span>' + c[0] + '</span><em>' + c[1] + '</em><b id="spx-pc-r' + i + '"></b></div>';
        }).join(''), { w: 410, cls: 'card blue spx-c hidden' }) +
      I('spx-pc-dr', 460, 24, '<div class="hd">ルールがないと</div><div class="spx-bar spx-tall"><i class="red" id="spx-pc-df"></i></div>' +
        '<div class="spx-lr"><span>1 週目</span><span>8 週目 …</span></div><div class="spx-body">8 週 × 15 h = SE の時間 <b>120 h</b>、それでも結論なし</div>', { w: 310, cls: 'card red spx-c hidden' }) +
      I('spx-pc-tb', 30, 214, '<div class="hd">期限：10 営業日</div><div class="spx-days">' +
        Array.apply(null, Array(DAYS)).map(function (x, i) { return '<i id="spx-pc-d' + i + '">' + (i + 1) + '</i>'; }).join('') + '</div>', { w: 410, cls: 'card gray spx-c hidden' }) +
      I('spx-pc-who', 30, 300, '<span class="chip">リエさん + 担当 2 名</span><span class="chip">実際の請求書 300 件</span><span class="chip">ERP テスト環境</span>', { w: 410, cls: 'row spx-chips hidden' }) +
      I('spx-pc-gate', 460, 196, '<div class="hd">事前に合意</div>三つとも合格なら → 1 週間以内に提案', { w: 310, cls: 'card gray spx-c hidden' }) +
      I('spx-pc-fix', 460, 290, '<b>ギャップ：</b>ERP の項目対応が一つ不足。2 日で直して再テスト。', { w: 310, cls: 'spx-tip amber hidden' }) +
      I('spx-pc-go', 460, 344, '→ 提案へ', { w: 310, cls: 'spx-verdict green hidden' }) +
      SP.moral('spx-pc-moral', '始める前にゴールを合意する'),
    steps: [
      { line: [0, 1], say: 'キトラ社は、ツールが<b>自社の</b>請求書を読めるという証拠を求めています。概念実証はその一つの問いに答えます。' },
      { line: [3, 4, 5], say: 'ルールがないと PoC は流れます。終わりの日も目標もない。8 週 × 15 時間 = 無償の作業 <b>120 時間</b>、それでも結論は出ません。', wait: 4000 },
      { line: [7, 8], say: 'だからまず書面で合意します。<b>測れる</b>成功基準を三つ、それぞれ目標つきで。' },
      { line: [9], say: '<b>期限</b>：10 営業日。期限が来たら PoC は終わりです。' },
      { line: [10, 11], say: '誰が参加し、どのデータとシステムを使うか、そして<b>合格したら何をするか</b>：1 週間以内に提案です。', wait: 3800 },
      { line: [13, 14], say: '基準ごとに測って証拠を見せます。項目の<b>97%</b>を正しく読み取り（目標 95%）、500 件を 41 分で計上。', wait: 4000 },
      { line: [15], say: 'ERP のテストで<b>ギャップ</b>が見つかります。項目の対応が一つ不足。修正計画と一緒に正直に報告します。' },
      { line: [17, 18, 19], say: '10 日目に修正して再テスト。三つとも合格し、次の一歩を<b>事前に合意</b>していたので、そのまま提案へ進みます。', wait: 4000 },
      { say: '始める前に<b>ゴール</b>を合意しましょう。' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-pc-card': [0], 'spx-pc-dr': [1], 'spx-pc-tb': [3], 'spx-pc-who': [4], 'spx-pc-gate': [4], 'spx-pc-fix': [6], 'spx-pc-go': [7], 'spx-pc-moral': [8]
      }, k);
      a.css('spx-pc-df', 'width', k >= 1 ? '100%' : '0%');
      if (k >= 2) a.add('spx-pc-dr', 'spx-dim'); else a.rm('spx-pc-dr', 'spx-dim');
      [0, 1, 2].forEach(function (i) { if (k >= 2) a.rm('spx-pc-c' + i, 'spx-off'); else a.add('spx-pc-c' + i, 'spx-off'); });
      a.text('spx-pc-r0', k >= 5 ? CRIT[0][2] : '');
      a.text('spx-pc-r1', k >= 5 ? CRIT[1][2] : '');
      a.text('spx-pc-r2', k >= 7 ? '再テスト済み ✓' : k >= 6 ? 'ギャップ ⚠' : '');
      SP.tone(a, 'spx-pc-c0 spx-pc-c1', k >= 5 ? 'green' : null);
      SP.tone(a, 'spx-pc-c2', k >= 7 ? 'green' : k >= 6 ? 'amber' : null);
      var used = k >= 7 ? 10 : k >= 5 ? 8 : 0;
      for (var d = 0; d < DAYS; d++) { if (d < used) a.add('spx-pc-d' + d, 'spx-used'); else a.rm('spx-pc-d' + d, 'spx-used'); }
      SP.tone(a, 'spx-pc-gate', k >= 7 ? 'green' : 'gray');
      if (k >= 7) a.add('spx-pc-fix', 'spx-dim'); else a.rm('spx-pc-fix', 'spx-dim');
    }
  }));

  /* ======================= 7. Estimating Effort ======================= */
  var TASKS = [['アップロード画面', 3, 5, 7], ['項目の読み取り', 4, 6, 14], ['ERP 連携', 4, 7, 16], ['承認フロー', 2, 4, 6]];
  var PERT = TASKS.map(function (t) { return (t[1] + 4 * t[2] + t[3]) / 6; });
  var SUM_M = SP.sum(TASKS.map(function (t) { return t[2]; })), SUM_PERT = SP.sum(PERT);
  var EXTRA = [['テスト', 4], ['プロジェクト会議', 2]], EXTRA_D = SP.sum(EXTRA.map(function (e) { return e[1]; }));
  var BASE = SUM_PERT + EXTRA_D, CONT = BASE * 0.1, TOTAL = BASE + CONT;
  var LOW = SP.sum(TASKS.map(function (t) { return t[1]; })) + EXTRA_D, HIGH = SP.sum(TASKS.map(function (t) { return t[3]; })) + EXTRA_D;
  var DAY_RATE = 80000, PRICE = TOTAL * DAY_RATE;
  if (PERT.join() !== '5,7,8,4' || SUM_M !== 22 || SUM_PERT !== 24 || BASE !== 30 || CONT !== 3 || TOTAL !== 33 ||
      LOW !== 19 || HIGH !== 49 || PRICE !== 2640000) throw new Error('estimate: data drifted');
  var esRow = function (id, cells, cls) {
    return '<div class="spx-er ' + (cls || '') + '" id="' + id + '">' + cells.map(function (c, j) {
      return '<span class="spx-e' + j + '">' + c + '</span>';
    }).join('') + '</div>';
  };
  S.push(SP.lesson({
    level: 'mid', id: 'estimate', title: '工数の見積もり', pillar: '見積', file: 'estimate.md',
    tag: '作業を分解し、<b>三点見積</b>を使い、忘れがちな作業を足して、幅で示します。',
    code: [
      '# 工数の見積もり',
      '見積とは、前提つきの幅のこと',
      '',
      '# 分解する',
      '- 思い描ける大きさのタスクに分ける',
      '- 小さなタスクほど判断しやすい',
      '',
      '# 三点見積',
      '- O = 楽観値、M = 最頻値、P = 悲観値',
      '- PERT の期待値 = (O + 4M + P) ÷ 6',
      '',
      '# 忘れがちな作業を足す',
      '- テスト、レビュー、会議、デプロイ',
      '- 分かっているリスクへの予備（コンティンジェンシー）',
      '',
      '# 前提を書く',
      '- 「顧客は 2 週目までにテストデータを用意する」',
      '- 前提が外れれば、それぞれがリスクになる',
      '',
      '# 幅で示す',
      '- 下限と上限、そして何が幅を動かすか'
    ],
    html:
      I('spx-es-tab', 30, 20, '<div class="hd">見積 · 人日</div>' +
        esRow('spx-es-h', ['タスク', 'O', 'M', 'P', 'PERT'], 'spx-eh') +
        TASKS.map(function (t, i) { return esRow('spx-es-t' + i, [t[0], t[1], t[2], t[3], PERT[i]]); }).join('') +
        esRow('spx-es-sub', ['小計', '', SUM_M, '', SUM_PERT], 'spx-es') +
        EXTRA.map(function (e, i) { return esRow('spx-es-x' + i, [e[0], '', '', '', e[1]], 'spx-ex'); }).join('') +
        esRow('spx-es-ct', ['予備 10%', '', '', '', CONT], 'spx-ex') +
        esRow('spx-es-tot', ['合計', '', '', '', TOTAL], 'spx-es'), { w: 470, cls: 'card gray spx-c spx-es-tab hidden' }) +
      SP.av('spx-es-ae', 590, 24, 'AE', 'ケン', '営業担当', 'amber') +
      SP.bub('spx-es-bb', 530, 138, 240, 'amber', '「とりあえず数字を言ってくれない？ 1 か月くらい？」') +
      I('spx-es-fm', 520, 216, '<div class="hd">PERT、1 行の例</div>ERP：(4 + 4 × 7 + 16) ÷ 6 = <b>8</b>', { w: 250, cls: 'card blue spx-c hidden' }) +
      I('spx-es-as', 520, 20, '<div class="hd">前提</div><div class="spx-body">• キトラ社のテストデータは 2 週目まで<br>• ERP テスト環境は初日から使える<br>• 承認は 1 段階のみ</div>', { w: 250, cls: 'card amber spx-c hidden' }) +
      I('spx-es-rg', 30, 312, '<div class="spx-range"><i class="spx-rlo">19</i><div class="spx-bar"><i class="blue" style="left:0;width:100%"></i><em style="left:46.7%"></em></div><i class="spx-rhi">49</i></div>' +
        '<div class="spx-lr"><span>期待値 <b>33</b> 人日 · 最大の要因：ERP 連携</span><span>33 × ¥80,000 = <b>¥2,640,000</b></span></div>', { w: 740, cls: 'card green spx-c hidden' }) +
      SP.moral('spx-es-moral', '前提と一緒に、幅で示す'),
    steps: [
      { line: [0, 1], say: '営業のケンが聞きます。「<b>1 か月くらい？</b>」こうした当て推量は、口にした瞬間に約束になります。' },
      { line: [3, 4, 5], say: 'まず思い描けるタスクに<b>分解</b>します。アップロード画面、項目の読み取り、ERP 連携、承認。', wait: 3600 },
      { line: [7, 8], say: 'タスクごとに三つの数字を出します。<b>楽観値</b>、最頻値、悲観値。単位は人日です。' },
      { line: [9], say: '<b>PERT</b> は最頻値に 4 倍の重みをかけます。ERP = (4 + 28 + 16) ÷ 6 = 8 日。' },
      { line: [9], say: '最頻値の合計は 22 ですが、PERT では<b>24</b>。悲観側に長く伸びた分が引き上げます。' },
      { line: [11, 12], say: '忘れがちな作業を足します。<b>テスト</b>と会議。24 + 4 + 2 = 30 日。' },
      { line: [13], say: '分かっているリスクに<b>予備</b>を足します。30 の 10% = 3。期待値の合計は 33 人日です。' },
      { line: [15, 16, 17], say: '<b>前提</b>を書いておきます。テストデータが遅れれば、見積はもう成り立ちません。' },
      { line: [19, 20], say: '<b>幅</b>で示します。すべて順調なら 19、すべて裏目なら 49、期待値は 33。日額 ¥80,000 で ¥2,640,000。', wait: 4200 },
      { say: '前提と一緒に、<b>幅</b>で示しましょう。' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-es-tab': [1], 'spx-es-ae': [0, 7], 'spx-es-bb': [0, 3], 'spx-es-fm': [3, 7], 'spx-es-as': [7], 'spx-es-rg': [8], 'spx-es-moral': [9]
      }, k);
      var cols = ['spx-es-s1', 'spx-es-s2', 'spx-es-s3'];
      a.rm('spx-es-tab', cols.join(' '));
      if (k >= 2) a.add('spx-es-tab', 'spx-es-s1');
      if (k >= 3) a.add('spx-es-tab', 'spx-es-s2');
      ['spx-es-sub'].forEach(function (id) { if (k >= 4) a.rm(id, 'spx-off'); else a.add(id, 'spx-off'); });
      ['spx-es-x0', 'spx-es-x1'].forEach(function (id) { if (k >= 5) a.rm(id, 'spx-off'); else a.add(id, 'spx-off'); });
      ['spx-es-ct', 'spx-es-tot'].forEach(function (id) { if (k >= 6) a.rm(id, 'spx-off'); else a.add(id, 'spx-off'); });
      SP.tone(a, 'spx-es-t2', k === 3 || k >= 8 ? 'blue' : null);
    }
  }));

  /* ======================= 8. Writing a Proposal ======================= */
  var SECS = ['エグゼクティブサマリー', '課題の理解', '解決策', 'スコープと前提', '計画と体制', '価格と条件', '次のステップ'];
  var READS = { cfo: [0, 5], it: [2, 3], usr: [1, 4] };
  if (SECS.length !== 7 || PRICE !== 2640000) throw new Error('proposal: data drifted');
  S.push(SP.lesson({
    level: 'mid', id: 'proposal', title: '提案書の書き方', pillar: '提案', file: 'proposal.md',
    tag: '1 ページ目で売り、明確な<b>スコープ</b>で双方を守り、数字はすべて一致させます。',
    code: [
      '# 提案書の書き方',
      '読み手は多く、時間は少ない：1 ページ目を大切に',
      '',
      '# 構成',
      '- 1. エグゼクティブサマリー：課題、解決策、価値、価格',
      '- 2. 御社のニーズの理解',
      '- 3. 解決策と仕組み',
      '- 4. スコープ：対象、対象外、前提',
      '- 5. 計画、体制、マイルストーン',
      '- 6. 価格と条件',
      '- 7. 次のステップ',
      '',
      '# 誰が何を読む',
      '- 予算を持つ人：サマリーと価格',
      '- IT：解決策、セキュリティ、スコープ',
      '- ユーザー：課題の理解と計画',
      '',
      '# スコープは双方を守る',
      '- 「対象外」があとの驚きを防ぐ',
      '- 外れた前提は変更依頼になる',
      '',
      '# 送る前に',
      '- 相手の言葉を使い、すべての数字の一致を確認'
    ],
    html:
      I('spx-pp-doc', 30, 20, '<div class="hd">提案書 · キトラ物流</div>' +
        SECS.map(function (s, i) { return '<div class="spx-sec" id="spx-pp-s' + i + '"><b>' + (i + 1) + '</b>' + s + '</div>'; }).join(''), { w: 290, cls: 'card gray spx-c hidden' }) +
      SP.av('spx-pp-cfo', 650, 14, 'TO', '小野さん', 'CFO', 'amber') +
      SP.av('spx-pp-it', 650, 140, 'YE', '遠藤さん', 'IT 責任者', 'blue') +
      SP.av('spx-pp-usr', 650, 266, 'RT', 'リエ', '経理責任者', 'purple') +
      I('spx-pp-n0', 650, 112, '1 + 6 を読む', { w: 104, cls: 'spx-note amber hidden' }) +
      I('spx-pp-n1', 650, 238, '3 + 4 を読む', { w: 104, cls: 'spx-note blue hidden' }) +
      I('spx-pp-n2', 650, 364, '2 + 5 を読む', { w: 104, cls: 'spx-note purple hidden' }) +
      I('spx-pp-sc', 340, 20, '<div class="hd">スコープ</div><div class="spx-body"><b>対象：</b>アップロード、読み取り、ERP 連携、承認<br><b>対象外：</b>モバイルアプリ、過去データの移行</div>' +
        '<div class="spx-body spx-as" id="spx-pp-as"><b>前提：</b>テストデータは 2 週目まで → 遅れたら変更依頼</div>', { w: 290, cls: 'card blue spx-c hidden' }) +
      I('spx-pp-mm', 340, 214, '<div class="hd">数字の確認</div><div class="field" id="spx-pp-m0"><i>サマリー、1 ページ</i><b id="spx-pp-mv">¥2,460,000</b></div>' +
        '<div class="field"><i>価格、9 ページ</i><b>¥2,640,000</b></div>', { w: 290, cls: 'card red spx-c hidden' }) +
      SP.moral('spx-pp-moral', '一番忙しい読み手のために 1 ページ目を書く'),
    steps: [
      { line: [0, 1], say: 'PoC のあと、キトラ社が提案書を求めます。読むのは 3 人、そして誰も<b>時間</b>がありません。' },
      { line: [3, 4], say: '1 ページ目は<b>エグゼクティブサマリー</b>。課題、解決策、価値、価格を半ページで。' },
      { line: [5, 6, 7, 8, 9, 10], say: '残りは決まった順で：課題の理解、解決策、スコープ、計画、価格、そして<b>次のステップ</b>。', wait: 3800 },
      { line: [12, 13], say: 'CFO の小野さんが<b>予算</b>を持っています。読むのはサマリーと価格、たぶんそれだけです。' },
      { line: [14], say: '<b>IT</b>の遠藤さんは解決策とスコープを読みます。セキュリティ、システム、誰が保守するか。' },
      { line: [15], say: 'リエさんと<b>ユーザー</b>は、理解してもらえたかと計画を読みます。自分たちの仕事はいつ変わる？' },
      { line: [17, 18], say: 'スコープには何が<b>対象</b>で何が<b>対象外</b>かを書きます。「対象外」は双方にとって、あとの驚きを防ぎます。' },
      { line: [19], say: '<b>前提</b>はすべて書き出します。外れたら、それは争いではなく変更依頼になります。' },
      { line: [21, 22], say: '送る前にすべての数字を確認。1 ページは ¥2,460,000、9 ページは ¥2,640,000：<b>信頼</b>を失う誤記です。修正しました。', wait: 4200 },
      { say: '<b>一番忙しい読み手</b>のために 1 ページ目を書きましょう。' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-pp-doc': [0], 'spx-pp-cfo': [0], 'spx-pp-it': [0], 'spx-pp-usr': [0],
        'spx-pp-n0': [3], 'spx-pp-n1': [4], 'spx-pp-n2': [5], 'spx-pp-sc': [6], 'spx-pp-mm': [8], 'spx-pp-moral': [9]
      }, k);
      SECS.forEach(function (s, i) {
        var vis = k >= 2 || (k >= 1 && i === 0);
        if (vis) a.rm('spx-pp-s' + i, 'spx-off'); else a.add('spx-pp-s' + i, 'spx-off');
        SP.tone(a, 'spx-pp-s' + i, null);
      });
      var who = k === 3 ? ['cfo', 'amber'] : k === 4 ? ['it', 'blue'] : k === 5 ? ['usr', 'purple'] : null;
      a.rm('spx-pp-cfo spx-pp-it spx-pp-usr', 'glow');
      if (who) {
        READS[who[0]].forEach(function (i) { SP.tone(a, 'spx-pp-s' + i, who[1]); });
        a.add('spx-pp-' + who[0], 'glow');
      }
      if (k >= 7) a.rm('spx-pp-as', 'spx-off'); else a.add('spx-pp-as', 'spx-off');
      a.text('spx-pp-mv', '¥2,460,000'); SP.tone(a, 'spx-pp-mm', 'red');
      if (k >= 8) a.later(1600, function () { a.set('spx-pp-mv', '¥2,640,000'); SP.tone(a, 'spx-pp-mm', 'green'); });
    }
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'demo-story': {
      facts: [
        ['伝える・見せる・伝える', '何をなぜ見せるかを言い、見せ、それが相手にとって何を意味するかを言う'],
        ['ヒアリング起点のデモ', '製品メニューではなく、ヒアリングで見つけた痛みから組み立てたデモ'],
        ['「すごい」と思わせる場面', '価値が一目で分かる一画面。最初か最後に見せる'],
        ['予備の録画', '本番システムやネットワークが落ちたときに流す短い画面録画'],
        ['デモ環境', '本番と分けた、現実的なデータを持つ安定したリセット可能な環境']
      ],
      pitfalls: [
        '最初の 10 分をログイン、設定、メニュー操作に使う。',
        '「foo/bar」のようなテストデータを使う。顧客の言葉の現実的なデータなら、使う場面を想像しやすい。',
        '予算を持つ人を待たせたまま、深い技術質問に 15 分答える。'
      ],
      uses: [
        '初回の打ち合わせ：いくつかの質問のあと、結果から見せる短いデモ。',
        '技術の深掘り：IT とセキュリティ向けに、別の議題で別の会を開く。',
        '会議に出られなかった関係者に録画したデモを送る。'
      ],
      interview: [
        { q: '新しい顧客向けのデモはどう準備しますか？', a: 'ヒアリングで聞いた痛みを 2〜3 個選び、現実的なデータで短いストーリーにし、結果から始め、リハーサルし、予備の録画を用意します。' },
        { q: 'デモ中にシステムが落ちました。どうしますか？', a: '落ち着いて率直にそう言い、予備の録画かスクリーンショットに切り替え、あとで改めてライブで見せると申し出ます。その対応自体が、導入後の支え方を示します。' }
      ]
    },
    'poc': {
      facts: [
        ['概念実証（PoC）', '一つまたは少数の重要な技術的論点を証明する、短く限られたテスト'],
        ['パイロット', '実際のユーザーが実際の業務で試す、より広い試行。PoC の後か、その代わりに行うことが多い'],
        ['成功基準', 'PoC を始める前に書面で合意した、測れる目標'],
        ['期限（タイムボックス）', '決まった終了日。終わっていてもいなくても、その日で作業を終える'],
        ['有償 PoC', '顧客が費用を払う PoC。本気であることの表れでもある']
      ],
      pitfalls: [
        '書面の成功基準なしに始め、結果がいつまでも議論になる。',
        '毎週の新しい要望で、PoC が無償のプロジェクトに膨らむ。',
        '失敗したテストを隠す。顧客は、計画つきでギャップを報告するベンダーを信頼する。'
      ],
      uses: [
        '顧客自身のデータとシステムで、精度、速度、連携を証明する。',
        '合意の前に、顧客のエンジニアに実際に触ってもらう。',
        'チャンピオンが稟議に入れられる証拠を渡す。'
      ],
      interview: [
        { q: 'PoC を始める前に何を合意しますか？', a: '答える問い、測れる成功基準、期限、参加者、データと環境、そして合格したら次に何をするかです。' },
        { q: 'PoC の基準が一つ不合格でした。どうしますか？', a: '証拠と一緒に報告し、原因を突き止め、修正と再テストの日付を提案し、基準か計画を変えるべきか顧客と確認します。' }
      ]
    },
    'estimate': {
      facts: [
        ['人日', '一人が一日働く量。サービスの見積でよく使う単位'],
        ['三点見積', 'タスクごとの楽観値、最頻値、悲観値'],
        ['PERT', '期待値 = (O + 4M + P) ÷ 6。1950 年代のプロジェクト計画手法から'],
        ['予備（コンティンジェンシー）', '分かっているリスクに備えて取っておく追加の工数。隠れた利益ではない'],
        ['作業分解構成図（WBS）', '見積の元になる、成果物とタスクのツリー']
      ],
      pitfalls: [
        '作業を分解する前に、会議で一つの数字を言う。',
        'テスト、レビュー、会議、デプロイ、引き継ぎを忘れる。',
        'チームで一番できるエンジニアを前提に見積もり、実際は別の人が作業する。'
      ],
      uses: [
        '固定価格の見積も、準委任の予算も、見積から始まる。',
        '前提の一覧は、提案書と契約書に入る。',
        'プロジェクト後、実績と見積を比べて次に生かす。'
      ],
      interview: [
        { q: 'やったことのないプロジェクトはどう見積もりますか？', a: 'タスクに分解し、三点見積を使い、似た過去の仕事と比べ、テストと管理の工数を足し、分かっているリスクに予備を足し、前提を書き、幅で示します。' },
        { q: '営業に、受注のために見積を下げてと言われました。どうしますか？', a: '数字だけでなく、スコープを削るか前提を変えることを提案します。工数を決めている要因を見せ、判断がオープンに行われるようにします。' }
      ]
    },
    'proposal': {
      facts: [
        ['エグゼクティブサマリー', '半ページで：課題、解決策、価値、価格、次のステップ'],
        ['作業範囲記述書（SOW）', '作業、成果物、検収を定める契約文書'],
        ['対象外', '誤解を防ぐための、含まれないものの明確な一覧'],
        ['変更依頼', 'スコープを追加・変更するための正式な手続き。独自の見積と承認を伴う'],
        ['有効期限', '見積の価格と条件が有効な期間']
      ],
      pitfalls: [
        '顧客の課題に一言も触れないうちに、ベンダーの沿革が何ページも続く。',
        'サマリー、計画、価格表で数字が食い違う。',
        '過去の提案書をコピーし、別の顧客名を残したまま送る。'
      ],
      uses: [
        '顧客のチャンピオンがサマリーを意思決定者に転送する。',
        'スコープの章は、のちに作業範囲記述書（SOW）になる。',
        '前提の一覧は、デリバリー中の変更依頼を判断するのに使われる。'
      ],
      interview: [
        { q: 'エグゼクティブサマリーには何を書きますか？', a: '相手の言葉での顧客の課題、提案する解決策、数字つきの価値、価格、次のステップを、半ページほどで書きます。' },
        { q: 'なぜ対象外を書くのですか？', a: '人は空白を自分の期待で埋めるからです。対象外を書けば争いを防げ、のちの変更依頼も公平になります。' }
      ]
    }
  });
})();
