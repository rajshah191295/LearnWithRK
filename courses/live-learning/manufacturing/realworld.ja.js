/* Manufacturing track — Real world (level 'pro'): a client OEE / kaizen project on Line 3, working with
 * Japanese plants (monozukuri, genba, nemawashi, ringi), and an MES rollout with a go-live incident.
 * Stage 800 x 450; notes panel; steps find note lines by exact text (MFG.finder, core.js).
 * Every number on stage comes from the data at the top of each lesson, with a check that throws if it drifts.
 * Classes and ids start with mfg4- (realworld.css). Prices are example prices.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var MFG = window.MFG, tone = MFG.tone, moral = MFG.moral, num = MFG.num;
  var S = [];

  /* ======================= 1. Client Case: Raising OEE on Line 3 ======================= */
  var okL = [
    '# 顧客事例：ライン3のOEEを上げる',
    '顧客は来年 +15% を求める。ライン3は満杯',
    '選択肢：2台目のプレス、¥80M（価格は例）',
    '',
    '# 測る',
    '- 現状のOEE 71%（400 min のうち 115 を失う）',
    '- ロスのパレート：チョコ停 45、段取り替え 25',
    '- 故障 15、速度低下 15、不良 15',
    '',
    '# 現場へ行く',
    '- チョコ停 = 摩耗したガイドでのフィーダー詰まり',
    '- ガイドを直し、日常点検に加える：45 → 20 min',
    '',
    '# 改善',
    '- SMED：段取り替え 25 → 10 min',
    '- 変更ごとにPDCA：不良 30 → 14 個',
    '',
    '# 8週間後の結果',
    '- OEE 71.25% → 83.25%',
    '- 1直あたり良品 +96 個（+16.8%）：プレスは待てる',
    '',
    '# 定着させる',
    '- 標準作業、毎日のKPIボード、直ごとの階層別ミーティング'
  ];
  var okAt = MFG.finder(okL, 'mfg-oee-kaizen-case');
  var PLAN = 400, ICT = 0.5;
  /* minutes lost per shift: [minor stops, changeovers, breakdowns, slow cycles], defects in parts */
  var LOSS = { before: [45, 25, 15, 15], after: [20, 10, 15, 15] }, DEFECTS = { before: 30, after: 14 };
  var calc = function (k) {
    var l = LOSS[k], down = l[1] + l[2], run = PLAN - down, ideal = run - l[0] - l[3];
    var total = ideal / ICT, good = total - DEFECTS[k];
    return { down: down, run: run, ideal: ideal, total: total, good: good, A: run / PLAN, P: ideal / run, Q: good / total, OEE: good * ICT / PLAN };
  };
  var B = calc('before'), F = calc('after');
  var p1 = function (v) { return (Math.round(v * 1000) / 10) + '%'; }, p2 = function (v) { return (Math.round(v * 10000) / 100) + '%'; };
  var LOST = PLAN - B.good * ICT, GAIN = F.good - B.good, GAIN_PCT = Math.round(GAIN / B.good * 1000) / 10;
  if (B.total !== 600 || B.good !== 570 || p2(B.OEE) !== '71.25%' || LOST !== 115 || F.total !== 680 || F.good !== 666 ||
      p2(F.OEE) !== '83.25%' || p1(F.A) !== '93.8%' || p1(F.P) !== '90.7%' || p1(F.Q) !== '97.9%' || GAIN !== 96 || GAIN_PCT !== 16.8) {
    throw new Error('mfg-oee-kaizen-case: data drifted');
  }
  var LN = ['チョコ停', '段取り替え', '故障', '速度低下', '不良'];
  var lossOf = function (k) { return LOSS[k].concat([DEFECTS[k] * ICT]); };
  var setLoss = function (a, k) {
    lossOf(k).forEach(function (v, j) { a.css('mfg4-ok-b' + j + '-f', 'width', MFG.pct(v, 45)); a.text('mfg4-ok-b' + j + '-v', v + ' 分'); });
  };
  var RES = [['時間稼働率', p1(B.A), p1(F.A)], ['性能稼働率', p1(B.P), p1(F.P)], ['品質', p1(B.Q), p1(F.Q)],
    ['OEE', p2(B.OEE), p2(F.OEE)], ['良品 / 直', num(B.good), num(F.good)]];
  S.push({
    level: 'pro', id: 'mfg-oee-kaizen-case', title: '顧客事例：ライン3のOEEを上げる', pillar: '改善', file: 'oee-kaizen-case.md',
    tag: '機械を買う前に<b>隠れた能力</b>を探します。ロスを測り、現場へ行き、いちばん大きなロスを直します。',
    code: okL.join('\n'),
    html:
      I('mfg4-ok-brief', 20, 30, '<div class="hd">顧客の依頼・ライン3</div>' +
        '<div class="field"><i>来年の需要</i><b>+15%</b></div>' +
        '<div class="field"><i>案A：2台目のプレス</i><b>¥80M</b></div>' +
        '<div class="field hidden" id="mfg4-ok-base"><i>現状のOEE</i><b>' + p2(B.OEE) + '</b></div>',
        { w: 360, cls: 'card purple hidden' }) +
      I('mfg4-ok-par', 400, 30, '<div class="hd">1直のロス（分）</div>' +
        LN.map(function (n, j) { return MFG.bar('mfg4-ok-b' + j, n, j < 2 ? 'red' : 'amber', 110); }).join(''),
        { w: 380, cls: 'card gray hidden' }) +
      I('mfg4-ok-gen', 20, 186, '<div class="hd">現場・チョコ停</div>' +
        '<div class="field"><i>見たこと</i><b>フィーダー詰まり</b></div>' +
        '<div class="field hidden" id="mfg4-ok-g1"><i>なぜ？</i><b>ガイドの摩耗</b></div>' +
        '<div class="field hidden" id="mfg4-ok-g2"><i>なぜ摩耗？</i><b>どの点検にもない</b></div>' +
        '<div class="field hidden" id="mfg4-ok-g3"><i>対策</i><b>ガイド交換 + 日常点検</b></div>',
        { w: 360, cls: 'card amber hidden' }) +
      I('mfg4-ok-smed', 20, 186, '<div class="hd">SMED・段取り替え 25 → 10 min</div><div class="mfg-chips">' +
        '<span class="chip blue">運転中に次の金型を準備</span><span class="chip blue">クイッククランプ</span><span class="chip blue">金型台車</span></div>' +
        '<div class="mfg4-pdca hidden" id="mfg4-ok-pdca"><span class="blue" id="mfg4-ok-c0">P</span><span class="green" id="mfg4-ok-c1">D</span>' +
        '<span class="amber" id="mfg4-ok-c2">C</span><span class="purple" id="mfg4-ok-c3">A</span></div>',
        { w: 360, cls: 'card blue hidden' }) +
      I('mfg4-ok-res', 400, 186, '<div class="hd">8週間の前後比較</div><div class="mfg-tbl mfg4-res">' +
        '<div class="mfg-th"></div><div class="mfg-th">前</div><div class="mfg-th">後</div>' +
        RES.map(function (r, k) {
          return '<div class="mfg-rh">' + r[0] + '</div><div>' + r[1] + '</div><div id="mfg4-ok-r' + k + '" class="' + (k === 3 ? 'mfg-good' : '') + '">' + r[2] + '</div>';
        }).join('') + '</div>', { w: 380, cls: 'card green hidden' }) +
      I('mfg4-ok-sus', 20, 186, '<div class="hd">成果を定着させる</div><div class="mfg-chips"><span class="chip green">標準作業</span><span class="chip green">毎日のKPIボード</span>' +
        '<span class="chip green">直ごとの階層別ミーティング</span></div>', { w: 360, cls: 'card green hidden' }) +
      moral('mfg4-ok-moral', '測り、現場へ行き、最大のロスを直し、標準にする'),
    steps: [
      { line: okAt('# 顧客事例：ライン3のOEEを上げる', '顧客は来年 +15% を求める。ライン3は満杯', '選択肢：2台目のプレス、¥80M（価格は例）'),
        say: '顧客事例：ミナト精機の顧客は来年ブラケットを<b>15%増やして</b>ほしいと言い、ライン3は満杯です。工場長は「¥80M で2台目のプレスを買うべきか」と尋ねます。',
        run: function (a) { a.show('mfg4-ok-brief'); }, wait: 4000 },
      { line: okAt('# 測る', '- 現状のOEE 71%（400 min のうち 115 を失う）'),
        say: '小さなチーム（コンサルタント2名、ラインリーダー、技術者）がまず測ります。現状のOEEは<b>71.25%</b>：毎直400分のうち115分が失われています。',
        run: function (a) { a.show('mfg4-ok-base'); a.flash('mfg4-ok-base'); }, wait: 4000 },
      { line: okAt('- ロスのパレート：チョコ停 45、段取り替え 25', '- 故障 15、速度低下 15、不良 15'),
        say: '<b>ロスのパレート</b>：チョコ停 45 分、段取り替え 25、続いて故障、速度低下、不良が各 15。上から始めます。',
        run: function (a) { a.show('mfg4-ok-par'); setLoss(a, 'before'); }, wait: 4000 },
      { line: okAt('# 現場へ行く', '- チョコ停 = 摩耗したガイドでのフィーダー詰まり'),
        say: '<b>現場</b>へ行きます。2直を通して観察すると、チョコ停の正体が見えます：コイルの<b>フィーダーが数分ごとに詰まり</b>、オペレーターが手で直しています。',
        run: function (a) { a.show('mfg4-ok-gen'); }, wait: 4000 },
      { line: okAt('- ガイドを直し、日常点検に加える：45 → 20 min'),
        say: 'なぜ？ ガイドが摩耗していた。なぜ摩耗？ どの点検表にも入っていなかった。ガイドを直し、日常点検に加えると、チョコ停は45分から<b>20分</b>に減ります。',
        run: function (a) {
          a.show('mfg4-ok-g1'); a.later(400, function () { a.show('mfg4-ok-g2'); }); a.later(800, function () { a.show('mfg4-ok-g3'); });
          a.css('mfg4-ok-b0-f', 'width', MFG.pct(LOSS.after[0], 45)); a.set('mfg4-ok-b0-v', LOSS.after[0] + ' 分'); tone(a, 'mfg4-ok-b0-f', 'green');
        }, wait: 4400 },
      { line: okAt('# 改善', '- SMED：段取り替え 25 → 10 min'),
        say: '<b>SMED</b>で段取り替えを攻めます。プレスが動いている間に次の金型を準備し、クイッククランプと台車で交換します。25 → <b>10分</b>です。',
        run: function (a) {
          a.hide('mfg4-ok-gen'); a.show('mfg4-ok-smed');
          a.css('mfg4-ok-b1-f', 'width', MFG.pct(LOSS.after[1], 45)); a.set('mfg4-ok-b1-v', LOSS.after[1] + ' 分'); tone(a, 'mfg4-ok-b1-f', 'green');
        }, wait: 4200 },
      { line: okAt('- 変更ごとにPDCA：不良 30 → 14 個'),
        say: '変更はそれぞれ小さな<b>PDCA</b>のサイクルです。計画し、1直で試し、データを確かめ、標準にします。同じやり方で不良も30個から14個に減りました。',
        run: function (a) {
          a.show('mfg4-ok-pdca');
          [0, 1, 2, 3].forEach(function (k) { a.later(350 * k, function () { a.add('mfg4-ok-c' + k, 'mfg4-on'); }); });
          var d = DEFECTS.after * ICT;
          a.css('mfg4-ok-b4-f', 'width', MFG.pct(d, 45)); a.set('mfg4-ok-b4-v', d + ' 分'); tone(a, 'mfg4-ok-b4-f', 'green');
        }, wait: 4400 },
      { line: okAt('# 8週間後の結果', '- OEE 71.25% → 83.25%'),
        say: '8週間後、時間稼働率、性能稼働率、良品率がすべて上がりました。OEEは 71.25% から<b>83.25%</b>へ。1直の良品は570個ではなく666個です。',
        run: function (a) { a.show('mfg4-ok-res'); a.flash('mfg4-ok-r3'); }, wait: 4400 },
      { line: okAt('- 1直あたり良品 +96 個（+16.8%）：プレスは待てる', '# 定着させる', '- 標準作業、毎日のKPIボード、直ごとの階層別ミーティング'),
        say: '<b>+16.8%</b>は需要の +15% を満たすので、¥80M のプレスは待てます。成果を保つために、標準作業、毎日のKPIボード、各直の始めの短いミーティングを行います。',
        run: function (a) { a.hide('mfg4-ok-smed'); a.show('mfg4-ok-sus'); tone(a, 'mfg4-ok-brief', 'green'); }, wait: 4400 },
      { say: '測り、<b>現場</b>へ行き、最大のロスを直し、標準にしましょう。',
        run: function (a) { a.show('mfg4-ok-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 2. Japan: Monozukuri and the Genba ======================= */
  var mzL = [
    '# 日本：ものづくりと現場',
    '日本の工場で出会う仕事の進め方',
    '',
    '# 考え方',
    '- ものづくり：良いものを作る誇り',
    '- 三現主義：現場、現物、現実',
    '- 5S：整理、整頓、清掃、清潔、しつけ',
    '',
    '# コミュニケーションと意思決定',
    '- 報連相：報告、連絡、相談を早めに',
    '- 根回し：会議の前に一人ずつ合意しておく',
    '- 稟議：承認の印を階層の上へ集める',
    '',
    '# 産業の構造',
    '- 階層をなす長期的なサプライヤー関係（Tier 1、2、3）',
    '- 中小のサプライヤーが多い',
    '',
    '# 技能伝承',
    '- 高齢化：ベテランのノウハウを残す',
    '- 標準作業、動画、デジタル作業指示',
    '',
    '# 日本の工場と働くには',
    '- まず現場、いつもデータ、案は早めに'
  ];
  var mzAt = MFG.finder(mzL, 'mfg-monozukuri-japan');
  var TERMS = [
    ['ものづくり', 'ものづくりの技', 'purple'], ['現場', '現場：実際の場所', 'blue'], ['三現主義', '現場・現物・現実', 'blue'],
    ['5S', '整理・整頓・清掃・清潔・しつけ', 'green'], ['報連相', '報告・連絡・相談', 'amber'], ['根回し', '先に一人ずつ合意', 'amber'],
    ['稟議', '印による承認', 'red'], ['一次 · 二次 · 三次', '長期的なサプライヤー関係', 'purple'], ['技能伝承', '技能を受け継ぐ', 'green']
  ];
  var RINGI = ['起案者', '課長', '部長', '工場長'];
  if (TERMS.length !== 9 || RINGI.length !== 4) throw new Error('mfg-monozukuri-japan: data drifted');
  var tX = function (k) { return 20 + (k % 3) * 158; }, tY = function (k) { return 30 + Math.floor(k / 3) * 96; };
  var mzHtml = TERMS.map(function (t, k) {
    return I('mfg4-mz-t' + k, tX(k), tY(k), '<b>' + t[0] + '</b><small>' + t[1] + '</small>', { w: 148, h: 84, cls: 'card mfg4-term ' + t[2] + ' hidden' });
  }).join('') +
    RINGI.map(function (r, k) {
      return I('mfg4-mz-r' + k, 520, 40 + k * 44, r, { w: 200, cls: 'card gray mfg4-rg hidden' }) +
        I('mfg4-mz-s' + k, 736, 42 + k * 44, '印', { cls: 'mfg4-stamp hidden' });
    }).join('');
  var mzWires = svg([0, 1, 2].map(function (k) { return wire('mfg4-mz-w' + k, 'M620 ' + (74 + k * 44) + ' L620 ' + (82 + k * 44), {}); }).join(''));
  S.push({
    level: 'pro', id: 'mfg-monozukuri-japan', title: '日本：ものづくりと現場', pillar: '日本', file: 'monozukuri.md',
    tag: '日本の工場では、意思決定は<b>現場</b>から始まり、会議の前に<b>合意</b>がつくられます。',
    code: mzL.join('\n'),
    html:
      mzWires + mzHtml +
      I('mfg4-mz-tips', 510, 230, '<div class="hd">日本の工場と働くには</div><div class="mfg-chips">' +
        '<span class="chip blue">まず現場</span><span class="chip blue">データを持参</span><span class="chip blue">案は早めに共有</span>' +
        '<span class="chip blue">承認の道筋を尊重</span></div>', { w: 270, cls: 'card blue hidden' }) +
      moral('mfg4-mz-moral', '現場へ行き、早めに合意をつくり、ものづくりを尊重する'),
    steps: [
      { line: mzAt('# 日本：ものづくりと現場', '日本の工場で出会う仕事の進め方', '# 考え方', '- ものづくり：良いものを作る誇り'),
        say: '<b>ものづくり</b>は「ものを作ること」。技と品質への誇りを含むことばです。多くの日本の工場では、ただの仕事ではなく自分たちらしさの一部です。',
        run: function (a) { a.show('mfg4-mz-t0'); }, wait: 4000 },
      { line: mzAt('- 三現主義：現場、現物、現実'),
        say: '意思決定は<b>現場</b>、つまり実際の場所から始まります。<b>三現主義</b>：現場に行き、現物を見て、現実を確かめます。',
        run: function (a) { a.show('mfg4-mz-t1'); a.later(400, function () { a.show('mfg4-mz-t2'); }); }, wait: 4200 },
      { line: mzAt('- 5S：整理、整頓、清掃、清潔、しつけ'),
        say: '<b>5S</b>で現場をいつでも働ける状態に保ちます：整理、整頓、清掃、清潔、しつけ。',
        run: function (a) { a.show('mfg4-mz-t3'); }, wait: 3800 },
      { line: mzAt('# コミュニケーションと意思決定', '- 報連相：報告、連絡、相談を早めに'),
        say: '<b>報連相</b>：報告、連絡、相談。悪い知らせが早く上に届くので、上司が聞くときには問題はまだ小さいままです。',
        run: function (a) { a.show('mfg4-mz-t4'); }, wait: 4000 },
      { line: mzAt('- 根回し：会議の前に一人ずつ合意しておく'),
        say: '大きな変更には<b>根回し</b>が要ります。会議の前に関係者一人ひとりと話しておき、会議ではすでに合意したことを確認します。',
        run: function (a) { a.show('mfg4-mz-t5'); }, wait: 4000 },
      { line: mzAt('- 稟議：承認の印を階層の上へ集める'),
        say: '<b>稟議</b>は承認の印を階層の上へ集める提案書です。遅く感じますが、承認されれば全員が当事者になり、実行は速くなります。',
        run: function (a) {
          a.show('mfg4-mz-t6'); RINGI.forEach(function (r, k) { a.show('mfg4-mz-r' + k); });
          a.draw('mfg4-mz-w0 mfg4-mz-w1 mfg4-mz-w2');
          RINGI.forEach(function (r, k) { a.later(450 * k + 300, function () { a.show('mfg4-mz-s' + k); tone(a, 'mfg4-mz-r' + k, 'green'); }); });
        }, wait: 4600 },
      { line: mzAt('# 産業の構造', '- 階層をなす長期的なサプライヤー関係（Tier 1、2、3）', '- 中小のサプライヤーが多い'),
        say: 'サプライヤーとの関係は<b>長期的</b>で、階層になっていることが多いです。サプライヤーの多くは中小企業で、自動車メーカーは毎年のコストと品質の改善を期待します。',
        run: function (a) { a.show('mfg4-mz-t7'); }, wait: 4200 },
      { line: mzAt('# 技能伝承', '- 高齢化：ベテランのノウハウを残す', '- 標準作業、動画、デジタル作業指示'),
        say: '多くの工場が<b>高齢化</b>に直面しています。ベテランが退職する前に、そのノウハウを標準作業、動画、デジタル作業指示に残します。',
        run: function (a) { a.show('mfg4-mz-t8'); }, wait: 4000 },
      { line: mzAt('# 日本の工場と働くには', '- まず現場、いつもデータ、案は早めに'),
        say: 'コンサルタントや技術者として：まず現場を訪ね、データを持参し、案は早めに共有し、承認の道筋を尊重し、できれば日本語でわかりやすい資料を書きましょう。',
        run: function (a) { a.show('mfg4-mz-tips'); }, wait: 4400 },
      { say: '<b>現場</b>へ行き、早めに合意をつくり、ものづくりを尊重しましょう。',
        run: function (a) { a.show('mfg4-mz-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 3. Client Case: An MES Rollout ======================= */
  var mrL = [
    '# 顧客事例：MESの導入',
    'ミナト精機：紙の作業票 → MES',
    '',
    '# 導入前',
    '- 月 1,200 枚の紙、2日後にERPへ手入力',
    '',
    '# 決めたこと',
    '- 4ラインの一斉導入ではなく、まずライン3で試行',
    '- Fit to Standard：本当の違いだけをカスタマイズ',
    '- インターフェース：ERP、機械（エッジゲートウェイ）、ラベルプリンター',
    '',
    '# マスターデータ',
    '- 350 品目を確認、63 品目に誤り (18%)',
    '',
    '# 人',
    '- テストラインでの教育、日本語の作業指示',
    '- ラインリーダーを推進役に、顧客へ週次報告',
    '',
    '# 本番稼働の障害（2日目）',
    '- 07:10 ラベルのレイアウトを顧客のスキャナーが拒否',
    '- 07:25 紙の代替手順、07:55 修正：45 min の停止',
    '- 当日の報告：原因、対処、再発防止',
    '',
    '# 結果',
    '- データの遅れ 2日 → 5 min、トレース 4 h → 2 min'
  ];
  var mrAt = MFG.finder(mrL, 'mfg-mes-rollout-case');
  var ITEMS = 350, ERRS = 63, ERR_PCT = Math.round(ERRS / ITEMS * 100);
  var T_STOP = 7 * 60 + 10, T_FIX = 7 * 60 + 55, STOP = T_FIX - T_STOP;
  if (ERR_PCT !== 18 || STOP !== 45) throw new Error('mfg-mes-rollout-case: data drifted');
  var PH = ['評価', '設計', 'ライン3で試行', '本番稼働', 'ハイパーケア', '全ラインへ展開'];
  var phase = function (a, k) {
    PH.forEach(function (p, j) { a[j === k ? 'add' : 'rm']('mfg4-mr-p' + j, 'mfg4-now'); tone(a, 'mfg4-mr-p' + j, j < k ? 'green' : j === k ? 'blue' : 'gray'); });
  };
  var swap = function (a, show, hide) { a.hide(hide); a.show(show); };
  S.push({
    level: 'pro', id: 'mfg-mes-rollout-case', title: '顧客事例：MESの導入', pillar: 'デリバリー', file: 'mes-rollout.md',
    tag: '小さく試し、<b>マスターデータ</b>をきれいにし、<b>代替手順</b>を用意し、本番でつまずいたら速く報告します。',
    code: mrL.join('\n'),
    html:
      PH.map(function (p, k) { return I('mfg4-mr-p' + k, 20 + k * 128, 30, p, { w: 118, cls: 'card gray mfg4-ph hidden' }); }).join('') +
      I('mfg4-mr-kpi', 20, 100, '<div class="hd" id="mfg4-mr-kh">導入前</div>' +
        '<div class="field"><i>月の紙の枚数</i><b id="mfg4-mr-k0">1,200</b></div>' +
        '<div class="field"><i>データがERPに届くまで</i><b id="mfg4-mr-k1">2 日</b></div>' +
        '<div class="field"><i>1ロットの追跡</i><b id="mfg4-mr-k2">4 h</b></div>',
        { w: 370, cls: 'card red hidden' }) +
      I('mfg4-mr-scope', 410, 100, '<div class="hd">範囲</div>' +
        '<div class="field red"><i>一斉導入：4ライン同時</i><b>高リスク</b></div>' +
        '<div class="field green"><i>試行：まずライン3</i><b>採用 ✓</b></div>', { w: 370, cls: 'card gray hidden' }) +
      I('mfg4-mr-fit', 410, 100, '<div class="hd">Fit to Standard</div><div class="mfg-chips">' +
        '<span class="chip green">標準の画面と流れ</span><span class="chip amber">カスタマイズ：顧客ラベル</span>' +
        '<span class="chip red">紙の帳票をまねない</span></div>', { w: 370, cls: 'card gray hidden' }) +
      I('mfg4-mr-int', 410, 100, '<div class="hd">インターフェース</div><div class="mfg-chips">' +
        '<span class="chip purple">ERP：指図 ⇄ 実績</span><span class="chip blue">MES</span>' +
        '<span class="chip gray">エッジゲートウェイ ⇄ 機械</span><span class="chip amber">ラベルプリンター</span></div>', { w: 370, cls: 'card blue hidden' }) +
      I('mfg4-mr-md', 20, 252, '<div class="hd">マスターデータ・BOMと工程表</div>' +
        MFG.bar('mfg4-mr-e', '誤りあり', 'red', 100) +
        '<div class="mfg-cap">' + ERRS + ' / ' + ITEMS + ' 件を本番稼働前に修正</div>', { w: 370, cls: 'card gray hidden' }) +
      I('mfg4-mr-ppl', 20, 252, '<div class="hd">人</div><div class="mfg-chips">' +
        '<span class="chip green">テストラインで教育</span><span class="chip green">日本語の作業指示</span>' +
        '<span class="chip green">ラインリーダーが推進役</span><span class="chip purple">週次の報告</span></div>', { w: 370, cls: 'card green hidden' }) +
      I('mfg4-mr-inc', 410, 252, '<div class="hd">2日目の障害</div>' +
        '<div class="mfg4-clk red"><b>07:10</b><span>顧客のスキャナーがラベルを拒否、ライン停止</span></div>' +
        '<div class="mfg4-clk amber hidden" id="mfg4-mr-i1"><b>07:25</b><span>紙の代替手順</span></div>' +
        '<div class="mfg4-clk green hidden" id="mfg4-mr-i2"><b>07:55</b><span>テンプレート修正： ' + STOP + ' 分の停止</span></div>' +
        '<div class="mfg4-clk blue hidden" id="mfg4-mr-i3"><b>12:00</b><span>報告：原因、対処、再発防止</span></div>',
        { w: 370, cls: 'card red hidden' }) +
      moral('mfg4-mr-moral', '小さく試し、データを整え、代替手順を用意し、速く報告する'),
    steps: [
      { line: mrAt('# 顧客事例：MESの導入', 'ミナト精機：紙の作業票 → MES', '# 導入前', '- 月 1,200 枚の紙、2日後にERPへ手入力'),
        say: 'ミナト精機はライン3を<b>紙の作業票</b>で管理しています。月に約1,200枚、ERPへの入力は2日後。今日の本当の出来高は誰にもわかりません。',
        run: function (a) { PH.forEach(function (p, k) { a.show('mfg4-mr-p' + k); }); phase(a, 0); a.show('mfg4-mr-kpi'); }, wait: 4000 },
      { line: mrAt('# 決めたこと', '- 4ラインの一斉導入ではなく、まずライン3で試行'),
        say: '4ライン一斉か、ライン3での<b>試行</b>か。チームは試行を選びます。リスクが小さく、展開前に本当の教訓が得られるからです。',
        run: function (a) { phase(a, 1); a.show('mfg4-mr-scope'); }, wait: 4000 },
      { line: mrAt('- Fit to Standard：本当の違いだけをカスタマイズ'),
        say: 'ワークショップで<b>Fit to Standard</b>を進めます。MESは設計どおりに使い、自動車メーカーのラベル形式のような本当の違いだけをカスタマイズします。',
        run: function (a) { swap(a, 'mfg4-mr-fit', 'mfg4-mr-scope'); }, wait: 4000 },
      { line: mrAt('- インターフェース：ERP、機械（エッジゲートウェイ）、ラベルプリンター'),
        say: '<b>インターフェース</b>：製造指図はERPから来て実績は戻ります。機械のカウントはエッジゲートウェイ経由で届き、プリンターが顧客ラベルを印刷します。',
        run: function (a) { swap(a, 'mfg4-mr-int', 'mfg4-mr-fit'); }, wait: 4200 },
      { line: mrAt('# マスターデータ', '- 350 品目を確認、63 品目に誤り (18%)'),
        say: 'マスターデータ：BOMと工程表をもつ350品目。チェックで<b>63</b>品目に誤り（18%）が見つかりました：数量の誤り、作業の抜け。すべて本番前に直します。',
        run: function (a) { a.show('mfg4-mr-md'); a.css('mfg4-mr-e-f', 'width', ERR_PCT + '%'); a.text('mfg4-mr-e-v', ERR_PCT + '%'); }, wait: 4200 },
      { line: mrAt('# 人', '- テストラインでの教育、日本語の作業指示', '- ラインリーダーを推進役に、顧客へ週次報告'),
        say: 'オペレーターはテストラインで<b>日本語の作業指示</b>を使って学び、ラインリーダー2人が推進役になります。顧客には毎週報告します。',
        run: function (a) { phase(a, 2); swap(a, 'mfg4-mr-ppl', 'mfg4-mr-md'); }, wait: 4200 },
      { line: mrAt('# 本番稼働の障害（2日目）', '- 07:10 ラベルのレイアウトを顧客のスキャナーが拒否'),
        say: '本番稼働2日目の 07:10。自動車メーカーのスキャナーが新しいラベルのレイアウトを拒否し、ライン3が<b>止まり</b>ます。',
        run: function (a) { phase(a, 3); a.show('mfg4-mr-inc'); a.flash('mfg4-mr-inc'); }, wait: 3800 },
      { line: mrAt('- 07:25 紙の代替手順、07:55 修正：45 min の停止', '- 当日の報告：原因、対処、再発防止'),
        say: '07:25 にチームは計画していた<b>紙の代替手順</b>に切り替え、07:55 にテンプレートを修正しました。停止は45分。正午までに顧客へ短い報告を送ります。',
        run: function (a) {
          a.show('mfg4-mr-i1'); a.later(500, function () { a.show('mfg4-mr-i2'); }); a.later(1000, function () { a.show('mfg4-mr-i3'); tone(a, 'mfg4-mr-inc', 'green'); });
        }, wait: 4600 },
      { line: mrAt('# 結果', '- データの遅れ 2日 → 5 min、トレース 4 h → 2 min'),
        say: 'ハイパーケアの後：データは<b>5分</b>でERPに届き、1ロットを2分で追跡でき、紙の作業票はなくなりました。続いてライン1、2、4へ展開します。',
        run: function (a) {
          phase(a, 5); a.set('mfg4-mr-kh', '導入後'); a.set('mfg4-mr-k0', '0'); a.set('mfg4-mr-k1', '5 分'); a.set('mfg4-mr-k2', '2 分');
          tone(a, 'mfg4-mr-kpi', 'green');
        }, wait: 4400 },
      { say: '小さく試し、データを整え、<b>代替手順</b>を用意し、速く報告しましょう。',
        run: function (a) { a.show('mfg4-mr-moral'); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mfg-oee-kaizen-case': {
      facts: [
        ['隠れた能力', '停止、速度、品質のロスで失われていて、改善で取り戻せる能力'],
        ['改善イベント', '1つのエリアに絞った短い改善プロジェクト。数日から数週間が多い'],
        ['SMED', 'シングル段取り（Single-Minute Exchange of Die）：段取り作業を機械の停止時間の外に出す'],
        ['PDCA', '計画・実行・確認・処置：改善のループ'],
        ['階層別ミーティング', '問題を階層の上へ渡す短い毎日の会議：ライン → エリア → 工場']
      ],
      pitfalls: [
        '今の設備のロスを測る前に能力（新しい機械）を買う。',
        '現場ではなく会議室で、オペレーター抜きで改善する。',
        '変更後に標準がない：成果は数週間で元に戻る。'
      ],
      uses: [
        '設備投資の前に事業性を示す必要があるコンサルティングやITのプロジェクト。',
        '新しい顧客プログラムに向けた工場の準備。',
        'MESやIoTのプロジェクトで最初に集めるデータの選択。'
      ],
      interview: [
        { q: '顧客が ¥80M の新しいプレスを欲しがっています。どう始めますか？', a: '今のラインのOEEとロスのパレートを測ります。隠れた能力で需要を満たせるなら（今回は必要な +15% に対し +16.8%）、まず改善し、設備投資は見送ります。' },
        { q: '改善の成果をどう定着させますか？', a: '標準作業、目で見る管理（KPIボード）、短い毎日の会議、そして現場で標準を確認するリーダーです。' }
      ]
    },
    'mfg-monozukuri-japan': {
      facts: [
        ['ものづくり', '品質への誇りをもって、ものを作る技'],
        ['三現主義', '現場、現物、現実'],
        ['5S', '整理、整頓、清掃、清潔、しつけ'],
        ['報連相', '報告・連絡・相談'],
        ['根回し・稟議', '会議の前に合意をつくること・階層の上へ書面で承認を得ること'],
        ['現場巡回（ゲンバウォーク）', 'リーダーが職場を訪れ、見て、聞いて、学ぶ']
      ],
      pitfalls: [
        '根回しなしに、大きな会議で突然の提案をする。',
        '稟議の出だしの遅さを「関心がない」と判断する：承認とともに当事者意識が生まれる。',
        '現場を訪れず、スライドだけで変更を提案する。'
      ],
      uses: [
        '日本の製造業とのITやコンサルティングのプロジェクトを率いる。',
        '日本の工場に外国人技術者を迎え入れる。',
        'ベテランの技能を受け継ぐデジタル作業指示を設計する。'
      ],
      interview: [
        { q: '三現主義とは何ですか？ コンサルタントにとってなぜ大切なのですか？', a: '現場に行き、現物を見て、現実を確かめることです。現場での観察とデータに基づく提案は信頼されますが、スライドだけでは信頼されません。' },
        { q: '日本企業で、決定は遅く感じても実行は速いのはなぜですか？', a: '根回しと稟議で決定の前に合意をつくるので、承認されたときには全員がすでに支持しており、すぐに動けるからです。' }
      ]
    },
    'mfg-mes-rollout-case': {
      facts: [
        ['試行と一斉導入', '試行 = 低リスクで遅い、一斉導入 = 速いが高リスク'],
        ['Fit to Standard', 'できるだけ業務をパッケージに合わせ、本当の違いだけをカスタマイズする'],
        ['マスターデータ', '品目、BOM、工程表、作業区：誤りは誤った指図やラベルになる'],
        ['代替手順（フォールバック）', '新システムが止まっても生産を続けられる、試験済みの方法（例：紙）'],
        ['ハイパーケア', '本番稼働直後に手厚く支援する期間']
      ],
      pitfalls: [
        '紙の帳票をすべて画面に作り直す：古い業務が、遅くなっただけ。',
        'ラベルを社内で試験し、顧客のスキャナーでは試験しない。',
        '本番の問題を日本の顧客に隠す：問題そのものより速く信頼が落ちる。'
      ],
      uses: [
        '工場でのMES、ERP、WMSの導入。',
        '代替手順を含む切り替えと本番稼働の計画。',
        '日本の顧客向けの障害報告（原因、対処、再発防止）。'
      ],
      interview: [
        { q: '全面展開の前に試行ラインを選ぶのはなぜですか？', a: 'リスクを抑え、（ラベルの問題のような）本当の教訓が得られ、次のラインを助ける推進役が育つからです。' },
        { q: '顧客への良い障害報告には何を入れますか？', a: '何がいつ起きたか、影響（45分の停止）、原因、応急対処、再発防止を、当日中に送ります。' }
      ]
    }
  });
})();
