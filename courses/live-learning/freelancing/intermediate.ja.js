/* Freelancing & Consulting track: Intermediate lessons (level 'mid'): the client pipeline, pricing models,
 * and a proposal that wins. Stage is 800 x 450 px; NOTES panel lines are found by key (notes().at).
 * Every number on stage comes from the fixed data at the top of each lesson, with checks that throw.
 * Every step paints its visible items; jumping replays the steps. Classes and ids start with fz2-
 * (CSS: intermediate.css; shared fz- pieces in core.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var F = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (rows, name) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var painter = function (ids) {
    var all = ids.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      a.hide(all.filter(function (x) { return on.indexOf(x) < 0; }));
      if (on.length) a.show(on);
    };
  };

  var S = [];

  /* ======================= 4. Finding Clients: The Pipeline ======================= */
  var cp = notes([
    ['h', '# クライアントを見つける：パイプライン'],
    ['h2', 'どのクライアントも 4 段階を通る：見込み、面談、提案、受注'],
    ['', ''],
    ['q', '# 1 四半期、4 つのチャネル（例）'],
    ['cold', '- 新規の営業連絡：40 → 4 → 2 → 0'],
    ['plat', '- プラットフォーム：20 → 5 → 3 → 1'],
    ['net', '- 人脈（元同僚）：8 → 4 → 2 → 1'],
    ['ref', '- 紹介：6 → 4 → 3 → 2'],
    ['', ''],
    ['tot', '# 合計'],
    ['tot1', '- 見込み 74 件からクライアント 4 社（5%）'],
    ['rate', '- 見込みあたりの受注率：紹介 33%、新規連絡 0%'],
    ['', ''],
    ['hrs', '# 受注 1 件あたりの営業時間'],
    ['hrs1', '- 紹介 2.5 時間 · 人脈 10 時間 · プラットフォーム 20 時間'],
    ['', ''],
    ['plan', '# 紹介の仕組みをつくる'],
    ['plan1', '- 満足したクライアント全員に 1 件の紹介をお願いする'],
    ['plan2', '- すべての見込みを 1 つのシンプルな一覧に'],
    ['plan3', '- 2 回フォローする。返事の多くは遅れて来る'],
    ['jp', '- 日本では紹介が多くの扉を開く']
  ], 'client-pipeline');
  var CP_ST = ['見込み', '面談', '提案', '受注'];
  var CP = [
    ['新規の営業連絡', [40, 4, 2, 0], 25, 'red'],
    ['プラットフォーム', [20, 5, 3, 1], 20, 'amber'],
    ['人脈', [8, 4, 2, 1], 10, 'blue'],
    ['紹介', [6, 4, 3, 2], 5, 'green']
  ];
  var CP_TOT = [0, 1, 2, 3].map(function (s) { return CP.reduce(function (t, c) { return t + c[1][s]; }, 0); });
  var CP_WIN = CP.map(function (c) { return Math.round(c[1][3] / c[1][0] * 100); });
  var CP_HPW = CP.map(function (c) { return c[1][3] ? c[2] / c[1][3] : null; });
  var CP_ALL = Math.round(CP_TOT[3] / CP_TOT[0] * 100);
  if (CP_TOT.join() !== '74,17,10,4' || CP_WIN.join() !== '0,5,13,33' || CP_ALL !== 5 || CP_HPW[3] !== 2.5 || CP_HPW[2] !== 10 || CP_HPW[1] !== 20 || CP_HPW[0] !== null) throw new Error('client-pipeline: data');
  var cpRow = function (c, r) {
    return '<div class="fz2-row hidden" id="fz2-cp-r' + r + '"><b>' + c[0] + '</b>' +
      c[1].map(function (v) {
        return '<div class="fz2-cell ' + c[3] + '"><i style="width:' + (v / 40 * 100).toFixed(1) + '%"></i><em>' + v + '</em></div>';
      }).join('') +
      '<div class="fz2-rate ' + c[3] + ' hidden" id="fz2-cp-p' + r + '">' + CP_WIN[r] + '%</div></div>';
  };
  var cpFun = CP_TOT.map(function (v, k) {
    var w = Math.round(30 + 70 * Math.sqrt(v / CP_TOT[0]));
    return '<div class="fz2-funr"><span class="fz2-funl">' + CP_ST[k] + '</span><div class="fz2-fun ' + ['gray', 'blue', 'purple', 'green'][k] + '" style="width:' + w + 'px">' + v + '</div></div>';
  }).join('');
  var CP_ROWS = 'fz2-cp-r0 fz2-cp-r1 fz2-cp-r2 fz2-cp-r3';
  var CP_RATES = 'fz2-cp-p0 fz2-cp-p1 fz2-cp-p2 fz2-cp-p3';
  var cpPaint = painter(CP_ROWS + ' ' + CP_RATES + ' fz2-cp-mx fz2-cp-ratehd fz2-cp-fun fz2-cp-hpw fz2-cp-plan fz2-cp-moral');
  S.push({
    level: 'mid', id: 'client-pipeline', title: 'クライアントを見つける：パイプライン', pillar: '営業', file: 'client-pipeline.md',
    tag: '見込み客を<b>4 つの段階</b>で追い、本当にクライアントを生むチャネルを見ます。',
    code: cp.code,
    html:
      I('fz2-cp-mx', 20, 30, '<div class="hd">今四半期のパイプライン</div><div class="fz2-mx">' +
        '<span>チャネル</span>' + CP_ST.map(function (s) { return '<span>' + s + '</span>'; }).join('') +
        '<span class="hidden" id="fz2-cp-ratehd">受注率</span>' +
        CP.map(cpRow).join('') + '</div>', { w: 520, cls: 'card gray hidden' }) +
      I('fz2-cp-fun', 560, 30, '<div class="hd">全体のファネル</div>' + cpFun +
        '<div class="fz-cap" style="text-align:center;margin-top:4px">' + F('見込みの {p}% がクライアントに', { p: CP_ALL }) + '</div>',
        { w: 220, cls: 'card purple hidden' }) +
      I('fz2-cp-hpw', 20, 252, '<div class="hd">新規 1 社あたりの営業時間</div>' +
        CP.map(function (c, r) {
          return '<div class="fz-line ' + c[3] + '"><span>' + c[0] + ' (' + c[2] + ' h)</span><b>' + (CP_HPW[r] === null ? '受注なし' : CP_HPW[r] + ' h') + '</b></div>';
        }).join(''), { w: 330, cls: 'card blue hidden' }) +
      I('fz2-cp-plan', 370, 252, '<div class="hd">次の四半期の計画</div>' +
        '<div class="fz-line green"><span>満足した顧客に紹介を頼む</span></div>' +
        '<div class="fz-line blue"><span>見込み一覧を毎週金曜に更新</span></div>' +
        '<div class="fz-line amber"><span>諦める前に 2 回フォロー</span></div>', { w: 410, cls: 'card green hidden' }) +
      moral('fz2-cp-moral', '温かい見込みが勝つ：紹介の仕組みをつくる'),
    steps: [
      { line: cp.at('h', 'h2'), say: 'どのクライアントも<b>4 つの段階</b>を通ります。見込み、最初の面談、提案、そして受注。そのすべての一覧がパイプラインです。', run: function (a) {
        cpPaint(a, 'fz2-cp-mx');
      }, wait: 3400 },
      { line: cp.at('q', 'cold'), say: F('<b>新規の営業連絡</b>：知らない相手に {a} 通、面談 {b} 件、提案 {c} 件で、今期のクライアントはゼロ。', { a: CP[0][1][0], b: CP[0][1][1], c: CP[0][1][2] }), run: function (a) {
        cpPaint(a, 'fz2-cp-mx fz2-cp-r0');
      }, wait: 3400 },
      { line: cp.at('plat'), say: F('<b>プラットフォーム</b>は見込みが多い（{a} 件）ものの、価格競争が激しく、クライアントは 1 社。', { a: CP[1][1][0] }), run: function (a) {
        cpPaint(a, 'fz2-cp-mx fz2-cp-r0 fz2-cp-r1');
      }, wait: 3400 },
      { line: cp.at('net'), say: '元同僚や元上司などの<b>人脈</b>は、見込みは少ないものの、半分が面談を希望します。', run: function (a) {
        cpPaint(a, 'fz2-cp-mx fz2-cp-r0 fz2-cp-r1 fz2-cp-r2');
      }, wait: 3400 },
      { line: cp.at('ref'), say: F('満足したクライアントからの<b>紹介</b>：見込みは {a} 件だけなのに、{b} 件がクライアントになりました。', { a: CP[3][1][0], b: CP[3][1][3] }), run: function (a) {
        cpPaint(a, 'fz2-cp-mx ' + CP_ROWS); a.flash('fz2-cp-r3');
      }, wait: 3400 },
      { line: cp.at('tot', 'tot1'), say: F('合計で<b>見込み {l} 件</b>からクライアント {w} 社：{p}%。パイプラインには、欲しいクライアント数よりずっと多くの見込みが必要です。', { l: CP_TOT[0], w: CP_TOT[3], p: CP_ALL }), run: function (a) {
        cpPaint(a, 'fz2-cp-mx fz2-cp-fun ' + CP_ROWS);
      }, wait: 3800 },
      { line: cp.at('rate'), say: F('チャネルごとの<b>受注率</b>は大きく違います。紹介は {r}%、新規連絡は {c}%。', { r: CP_WIN[3], c: CP_WIN[0] }), run: function (a) {
        cpPaint(a, 'fz2-cp-mx fz2-cp-fun fz2-cp-ratehd ' + CP_ROWS + ' ' + CP_RATES);
        a.flash('fz2-cp-p3');
      }, wait: 3600 },
      { line: cp.at('hrs', 'hrs1'), say: F('時間も数えましょう。紹介のクライアントは営業 <b>{r} 時間</b>、プラットフォームのクライアントは {p} 時間かかりました。', { r: CP_HPW[3], p: CP_HPW[1] }), run: function (a) {
        cpPaint(a, 'fz2-cp-mx fz2-cp-fun fz2-cp-ratehd fz2-cp-hpw ' + CP_ROWS + ' ' + CP_RATES);
      }, wait: 3800 },
      { line: cp.at('plan', 'plan1', 'plan2', 'plan3', 'jp'), say: 'だから効く所に投資します。<b>紹介をお願いし</b>、見込みを 1 つの一覧にまとめ、フォローします。日本では紹介に大きな重みがあります。', run: function (a) {
        cpPaint(a, 'fz2-cp-mx fz2-cp-fun fz2-cp-ratehd fz2-cp-hpw fz2-cp-plan ' + CP_ROWS + ' ' + CP_RATES);
      }, wait: 4000 },
      { say: '<b>温かい見込み</b>ほど受注しやすい：紹介の仕組みをつくりましょう。', run: function (a) {
        cpPaint(a, 'fz2-cp-mx fz2-cp-fun fz2-cp-ratehd fz2-cp-hpw fz2-cp-plan fz2-cp-moral ' + CP_ROWS + ' ' + CP_RATES);
      }, wait: 3200 }
    ]
  });

  /* ======================= 5. Hourly, Fixed or Value? ======================= */
  var pm = notes([
    ['h', '# 時間制、固定、価値ベース？'],
    ['h2', '1 つの案件を 3 通りで値付けする'],
    ['', ''],
    ['job', '# 案件（例）'],
    ['job1', '- Hoshino Logistics の売上ダッシュボード'],
    ['job2', '- 見積もり 60 時間、単価 ¥8,500/時'],
    ['', ''],
    ['hr', '# 時間制：60 時間 × ¥8,500 = ¥510,000'],
    ['hr1', '- 追加の時間はすべてクライアントが払う'],
    ['fx', '# 固定：（60 時間 + 25% の余裕）× ¥8,500 = ¥637,500'],
    ['fx1', '- 早く終われば差分は自分のもの'],
    ['vl', '# 価値：年間削減 ¥4.8M の 15% = ¥720,000'],
    ['vl1', '- 価格は時間ではなく成果に連動'],
    ['', ''],
    ['eff', '# 実質単価 = 価格 ÷ 実際の時間'],
    ['eff1', '- 60 時間なら：¥8,500 · ¥10,625 · ¥12,000'],
    ['eff2', '- 90 時間なら：¥8,500 · ¥7,083 · ¥8,000'],
    ['', ''],
    ['risk', '# 超過のリスクは誰が負う？'],
    ['risk1', '- 時間制：クライアント · 固定と価値：自分'],
    ['', ''],
    ['use', '# 使い分け'],
    ['use1', '- 時間制：範囲が不明確、継続的な支援'],
    ['use2', '- 固定：範囲と成果物が明確'],
    ['use3', '- 価値：測れて、自分が動かせる成果'],
    ['mix', '- 組み合わせ：有償の調査を時間制で、その後の構築を固定で']
  ], 'pricing-models');
  var PM_EST = 60, PM_RATE = 8500, PM_BUF = 0.25, PM_VALUE = 4800000, PM_VPCT = 0.15, PM_ACT = 90, PM_FLOOR = 8300;
  var PM_HOURLY = PM_EST * PM_RATE, PM_FIXED = PM_EST * (1 + PM_BUF) * PM_RATE, PM_VAL = PM_VALUE * PM_VPCT;
  var PM_HOURLY90 = PM_ACT * PM_RATE;
  var PM_E60 = [PM_RATE, PM_FIXED / PM_EST, PM_VAL / PM_EST];
  var PM_E90 = [PM_RATE, PM_FIXED / PM_ACT, PM_VAL / PM_ACT];
  if (PM_HOURLY !== 510000 || PM_FIXED !== 637500 || PM_VAL !== 720000 || PM_HOURLY90 !== 765000 ||
    PM_E60.map(Math.round).join() !== '8500,10625,12000' || PM_E90.map(Math.round).join() !== '8500,7083,8000') throw new Error('pricing-models: data');
  /* column chart: base y 384, 150 px for ¥13,000 */
  var PM_CH = 150, PM_MAX = 13000;
  var pmH = function (v) { return Math.round(v / PM_MAX * PM_CH); };
  var PM_NAMES = ['時間制', '固定', '価値'], PM_TONE = ['blue', 'purple', 'green'];
  var pmCols = PM_NAMES.map(function (n, k) {
    return '<div class="fz-colw ' + PM_TONE[k] + '" id="fz2-pm-c' + k + '" style="left:' + (50 + k * 120) + 'px;width:70px;height:' + PM_CH + 'px">' +
      '<i id="fz2-pm-i' + k + '"></i><span class="fz2-colv" id="fz2-pm-v' + k + '" style="bottom:4px"></span></div>';
  }).join('');
  var pmSet = function (a, eff) {
    eff.forEach(function (v, k) {
      a.css('fz2-pm-i' + k, '--h', pmH(v) + 'px');
      a.css('fz2-pm-v' + k, 'bottom', (pmH(v) + 6) + 'px');
      a.text('fz2-pm-v' + k, yen(v));
      tone(a, 'fz2-pm-c' + k, Math.round(v) < PM_FLOOR ? 'red' : PM_TONE[k]);
    });
  };
  var pmCard = function (k, x, title, lines, price, best) {
    return I('fz2-pm-m' + k, x, 30, '<div class="hd">' + title + '</div>' + lines + '<div class="fz2-price">' + price + '</div>' +
      '<div class="fz2-best hidden" id="fz2-pm-b' + k + '">' + best + '</div>', { w: 164, cls: 'card ' + PM_TONE[k] + ' hidden' });
  };
  var pmPaint = painter('fz2-pm-job fz2-pm-m0 fz2-pm-m1 fz2-pm-m2 fz2-pm-b0 fz2-pm-b1 fz2-pm-b2 fz2-pm-chart fz2-pm-risk fz2-pm-mix fz2-pm-moral');
  var PM_CARDS = 'fz2-pm-job fz2-pm-m0 fz2-pm-m1 fz2-pm-m2';
  var PM_BEST = 'fz2-pm-b0 fz2-pm-b1 fz2-pm-b2';
  S.push({
    level: 'mid', id: 'pricing-models', title: '時間制、固定、価値ベース？', pillar: '料金', file: 'pricing-models.md',
    tag: '同じ案件を<b>3 通り</b>で値付けし、長引いたときに誰がリスクを負うかを見ます。',
    code: pm.code,
    html:
      I('fz2-pm-job', 20, 30, '<div class="hd">案件</div><div class="fz-note"><b>売上ダッシュボード</b><br>Hoshino Logistics</div>' +
        '<div class="field"><i>見積もり</i><b>' + PM_EST + ' h</b></div><div class="field"><i>単価</i><b>' + yen(PM_RATE) + '</b></div>',
        { w: 220, cls: 'card gray hidden' }) +
      pmCard(0, 258, '時間制', '<div class="fz2-sub">' + PM_EST + ' h × ' + yen(PM_RATE) + '</div>', yen(PM_HOURLY), '向き：範囲が不明確') +
      pmCard(1, 432, '固定', '<div class="fz2-sub">' + (PM_EST * (1 + PM_BUF)) + ' h × ' + yen(PM_RATE) + '</div>', yen(PM_FIXED), '向き：範囲が明確') +
      pmCard(2, 606, '価値', '<div class="fz2-sub">15% × ' + yen(PM_VALUE) + '</div>', yen(PM_VAL), '向き：測れる成果') +
      I('fz2-pm-chart', 258, 196, '<div class="hd" id="fz2-pm-ct">時間あたりの実質単価</div>' +
        '<div style="position:relative;height:' + (PM_CH + 10) + 'px">' + pmCols +
        '<div class="fz-dash red" style="position:absolute;left:30px;right:6px;bottom:' + pmH(PM_FLOOR) + 'px"><span>' + F('最低 {f}', { f: yen(PM_FLOOR) }) + '</span></div>' +
        '<div class="fz-axis" style="position:absolute;left:30px;right:6px;bottom:0"></div></div>' +
        '<div style="position:relative;height:22px">' + PM_NAMES.map(function (n, k) {
          return '<span class="fz2-coll" style="left:' + (40 + k * 120) + 'px;width:90px">' + n + '</span>';
        }).join('') + '</div>', { w: 512, cls: 'card gray hidden' }) +
      I('fz2-pm-risk', 20, 196, '<div class="hd">超過のリスク</div>' +
        '<div class="fz-line blue"><span>時間制</span><b>顧客</b></div>' +
        '<div class="fz-line purple"><span>固定</span><b>自分</b></div>' +
        '<div class="fz-line green"><span>価値</span><b>自分</b></div>', { w: 220, cls: 'card amber hidden' }) +
      I('fz2-pm-mix', 20, 318, '<div class="hd">組み合わせる</div><div class="fz-cap">1. 調査：時間制<br>2. 構築：固定</div>', { w: 220, cls: 'card green hidden' }) +
      moral('fz2-pm-moral', '範囲を固められるときだけ、価格を固定する'),
    steps: [
      { line: pm.at('h', 'job', 'job1', 'job2'), say: F('Hoshino Logistics が売上ダッシュボードを求めています。見積もりは <b>{h} 時間</b>、単価は時間あたり {r} です。', { h: PM_EST, r: yen(PM_RATE) }), run: function (a) {
        pmPaint(a, 'fz2-pm-job');
      }, wait: 3400 },
      { line: pm.at('hr', 'hr1'), say: F('<b>時間制</b>：{h} 時間 × {r} = {p}。シンプルで公平で、作業が増えたらクライアントが追加の時間を払います。', { h: PM_EST, r: yen(PM_RATE), p: yen(PM_HOURLY) }), run: function (a) {
        pmPaint(a, 'fz2-pm-job fz2-pm-m0');
      }, wait: 3600 },
      { line: pm.at('fx', 'fx1'), say: F('<b>固定</b>：成果に対して 1 つの価格。想定外に備えて 25% の余裕を足すと {p}。早く終われば差分は自分のものです。', { p: yen(PM_FIXED) }), run: function (a) {
        pmPaint(a, 'fz2-pm-job fz2-pm-m0 fz2-pm-m1');
      }, wait: 3600 },
      { line: pm.at('vl', 'vl1'), say: F('<b>価値</b>：ダッシュボードでクライアントは年に約 {v} を削減します。1 年分の削減額の 15% で {p} です。', { v: yen(PM_VALUE), p: yen(PM_VAL) }), run: function (a) {
        pmPaint(a, PM_CARDS);
      }, wait: 3800 },
      { line: pm.at('eff', 'eff1'), say: F('本当の判定は<b>実質単価</b>：価格 ÷ 実際の時間です。{h} 時間で終われば、固定と価値が時間制を上回ります。', { h: PM_EST }), run: function (a) {
        pmPaint(a, PM_CARDS + ' fz2-pm-chart'); pmSet(a, PM_E60);
        a.text('fz2-pm-ct', F('{h} 時間での時間あたり実質単価', { h: PM_EST }));
      }, wait: 3800 },
      { line: pm.at('eff2'), say: F('でも実際は <b>{h} 時間</b>かかりました。時間制は {r} のままで、クライアントは {p} を払います。固定と価値は<b>最低単価を下回ります</b>。', { h: PM_ACT, r: yen(PM_RATE), p: yen(PM_HOURLY90) }), run: function (a) {
        pmPaint(a, PM_CARDS + ' fz2-pm-chart'); pmSet(a, PM_E90);
        a.text('fz2-pm-ct', F('{h} 時間での時間あたり実質単価', { h: PM_ACT }));
      }, wait: 4200 },
      { line: pm.at('risk', 'risk1'), say: 'つまり問題は<b>誰がリスクを負うか</b>です。時間制は超過をクライアントが負い、固定と価値は自分が負います。', run: function (a) {
        pmPaint(a, PM_CARDS + ' fz2-pm-chart fz2-pm-risk'); a.hide('fz2-pm-job');
      }, wait: 3800 },
      { line: pm.at('use', 'use1', 'use2', 'use3'), say: '範囲が不明確なら<b>時間制</b>、成果物が明確なら<b>固定</b>、成果が測れて自分が動かせるなら<b>価値</b>を使います。', run: function (a) {
        pmPaint(a, 'fz2-pm-m0 fz2-pm-m1 fz2-pm-m2 fz2-pm-chart fz2-pm-risk ' + PM_BEST);
      }, wait: 4000 },
      { line: pm.at('mix'), say: '多くの場合の最善は<b>組み合わせ</b>です。短い有償の調査を時間制で行い、範囲が明確になったら固定料金にします。', run: function (a) {
        pmPaint(a, 'fz2-pm-m0 fz2-pm-m1 fz2-pm-m2 fz2-pm-chart fz2-pm-risk fz2-pm-mix ' + PM_BEST);
      }, wait: 3600 },
      { say: '<b>範囲</b>を固められるときだけ、<b>価格</b>を固定しましょう。', run: function (a) {
        pmPaint(a, 'fz2-pm-m0 fz2-pm-m1 fz2-pm-m2 fz2-pm-chart fz2-pm-risk fz2-pm-mix fz2-pm-moral ' + PM_BEST);
      }, wait: 3200 }
    ]
  });

  /* ======================= 6. A Proposal That Wins ======================= */
  var wp = notes([
    ['h', '# 受注できる提案書'],
    ['h2', '自分のことではなく、クライアントのことを書く'],
    ['', ''],
    ['bad', '# 弱い提案書'],
    ['bad1', '- 自己紹介のページから始まる'],
    ['bad2', '- 価格は 1 つ、選択肢も次の行動もない'],
    ['', ''],
    ['good', '# 強い提案書'],
    ['s1', '- 1. 相手の課題を、相手の言葉で'],
    ['s2', '- 2. 成果と、その測り方'],
    ['s3', '- 3. 範囲：含むものと含まないもの'],
    ['s4', '- 4. 価格付きの 3 つの選択肢'],
    ['s5', '- 5. スケジュールとマイルストーン'],
    ['s6', '- 6. 次の行動と有効期限'],
    ['', ''],
    ['opt', '# 選択肢を 3 つにする理由'],
    ['opt1', '- 問いが「やるか、やらないか」から「どれにするか」に変わる'],
    ['opt2', '- 多くのクライアントは真ん中を選ぶ'],
    ['', ''],
    ['fu', '# フォロー'],
    ['fu1', '- 面談から 2 日以内に送る'],
    ['fu2', '- 5 日目と 9 日目に確認する']
  ], 'winning-proposal');
  var WP_TIERS = [
    ['ベーシック', 480000, ['ダッシュボード', '—', '—']],
    ['スタンダード', 720000, ['ダッシュボード', '毎日の自動更新', '研修 1 回']],
    ['プレミアム', 1080000, ['スタンダード＋', '3 か月のサポート', '月次レビュー']]
  ];
  var WP_PICK = 1;
  var WP_HOURS_BEFORE = 6, WP_HOURS_AFTER = 0.5, WP_WEEKS = 52;
  var WP_SAVED = (WP_HOURS_BEFORE - WP_HOURS_AFTER) * WP_WEEKS;
  var WP_FU = [['0 日目', '面談'], ['2 日目', '提案送付'], ['5 日目', '確認'], ['9 日目', '最後の連絡']];
  if (WP_SAVED !== 286 || WP_TIERS[WP_PICK][1] !== 720000 || WP_TIERS[2][1] !== WP_TIERS[0][1] * 2.25) throw new Error('winning-proposal: data');
  var WP_SEC = ['相手の課題', '成果＋測り方', '範囲：含む / 含まない', '3 つの選択肢', 'スケジュール', '次の行動＋有効期限'];
  var wpDoc = WP_SEC.map(function (s, k) {
    return '<div class="fz-line green hidden" id="fz2-wp-d' + k + '"><i>' + (k + 1) + '</i><span>' + s + '</span></div>';
  }).join('');
  var WP_DOC_IDS = WP_SEC.map(function (s, k) { return 'fz2-wp-d' + k; });
  var wpTier = function (t, k) {
    return I('fz2-wp-t' + k, 380 + k * 136, 30, '<div class="hd">' + t[0] + '</div><div class="fz2-price">' + yen(t[1]) + '</div><ul>' +
      t[2].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>', { w: 128, cls: 'card ' + (k === WP_PICK ? 'blue' : 'gray') + ' fz2-tier hidden' });
  };
  var wpPaint = painter('fz2-wp-bad fz2-wp-doc ' + WP_DOC_IDS.join(' ') + ' fz2-wp-q fz2-wp-o fz2-wp-s fz2-wp-t0 fz2-wp-t1 fz2-wp-t2 fz2-wp-pick fz2-wp-m fz2-wp-v fz2-wp-f fz2-wp-moral');
  var wpDocTo = function (n) { return 'fz2-wp-doc ' + WP_DOC_IDS.slice(0, n).join(' '); };
  var WP_TIER_IDS = 'fz2-wp-t0 fz2-wp-t1 fz2-wp-t2';
  S.push({
    level: 'mid', id: 'winning-proposal', title: '受注できる提案書', pillar: '営業', file: 'winning-proposal.md',
    tag: '強い提案書は<b>クライアントの課題</b>が中心で、明確な範囲、選択肢、次の行動があります。',
    code: wp.code,
    html:
      I('fz2-wp-bad', 20, 30, '<div class="hd">提案書 v1</div>' +
        '<div class="fz-line red"><span>自己紹介（まるまる 1 ページ）</span></div>' +
        '<div class="fz-line red"><span>私たちの進め方</span></div>' +
        '<div class="fz-line red"><span>価格：¥720,000</span></div>' +
        '<div class="fz-line red"><span>いつでもご連絡ください</span></div>' +
        '<div class="fz-cap" style="margin-top:8px">クライアント：「で、何がもらえるの？」</div>', { w: 330, cls: 'card red hidden' }) +
      I('fz2-wp-doc', 20, 30, '<div class="hd">提案書 v2 · Hoshino Logistics</div>' + wpDoc, { w: 330, cls: 'card green fz2-doc hidden' }) +
      I('fz2-wp-q', 380, 30, '<div class="hd">1 · 相手の言葉</div><div class="fz2-quote">' +
        F('「毎週の売上レポートに、Mika が毎週月曜 {h} 時間かけています」', { h: WP_HOURS_BEFORE }) + '</div>', { w: 400, cls: 'card blue hidden' }) +
      I('fz2-wp-o', 380, 150, '<div class="hd">2 · 成果</div>' +
        '<div class="field"><i>週あたりのレポート時間</i><b>' + WP_HOURS_BEFORE + ' h → ' + WP_HOURS_AFTER + ' h</b></div>' +
        '<div class="field"><i>年間で戻る時間</i><b>' + WP_SAVED + ' h</b></div>', { w: 400, cls: 'card green hidden' }) +
      I('fz2-wp-s', 380, 30, '<div class="hd">3 · 範囲</div><div class="fz2-two">' +
        '<div><b>含む</b><ul><li>売上ダッシュボード</li><li>毎日の自動更新</li><li>研修 1 回</li></ul></div>' +
        '<div><b>含まない</b><ul><li>モバイルアプリ</li><li>新しいデータ源</li><li>継続サポート</li></ul></div></div>', { w: 400, cls: 'card purple hidden' }) +
      WP_TIERS.map(wpTier).join('') +
      I('fz2-wp-pick', 502, 182, '多くの顧客はこれを選ぶ', { w: 156, cls: 'fz-tag blue hidden' }) +
      I('fz2-wp-m', 380, 270, '<div class="hd">5 · スケジュール</div><div class="fz2-ms">' +
        '<div class="blue"><b>2 週目</b>データ準備</div><div class="blue"><b>4 週目</b>デモ</div><div class="green"><b>6 週目</b>引き渡し</div></div>',
        { w: 400, cls: 'card gray hidden' }) +
      I('fz2-wp-v', 20, 300, '<span class="chip green">5 月 31 日まで有効</span> <span class="chip blue">返信で 6 月 2 日開始</span>', { w: 340, cls: 'hidden' }) +
      I('fz2-wp-f', 380, 270, '<div class="hd">フォロー計画</div><div class="fz2-ms">' +
        WP_FU.map(function (f, k) { return '<div class="' + (k === 1 ? 'green' : 'gray') + '"><b>' + f[0] + '</b>' + f[1] + '</div>'; }).join('') + '</div>',
        { w: 400, cls: 'card amber hidden' }) +
      moral('fz2-wp-moral', '相手の課題を中心に、「はい」と言いやすくする'),
    steps: [
      { line: wp.at('h', 'bad', 'bad1', 'bad2'), say: '弱い提案書は<b>自己紹介のページ</b>から始まり、価格は 1 つで次の行動もありません。クライアントは何が得られるのか、まだわかりません。', run: function (a) {
        wpPaint(a, 'fz2-wp-bad');
      }, wait: 3600 },
      { line: wp.at('good', 's1'), say: 'ヒアリングのメモから、<b>相手の課題を相手の言葉で</b>書くところからやり直します。', run: function (a) {
        wpPaint(a, wpDocTo(1) + ' fz2-wp-q');
      }, wait: 3400 },
      { line: wp.at('s2'), say: F('次に<b>成果</b>とその測り方：レポートは {a} 時間から {b} 時間になり、年に約 {s} 時間が戻ります。', { a: WP_HOURS_BEFORE, b: WP_HOURS_AFTER, s: WP_SAVED }), run: function (a) {
        wpPaint(a, wpDocTo(2) + ' fz2-wp-q fz2-wp-o');
      }, wait: 3800 },
      { line: wp.at('s3'), say: '<b>範囲</b>を書きます。含むものと、同じくらい大切な含まないもの。後の変更依頼が話しやすくなります。', run: function (a) {
        wpPaint(a, wpDocTo(3) + ' fz2-wp-s');
      }, wait: 3600 },
      { line: wp.at('s4', 'opt', 'opt1'), say: '<b>3 つの選択肢</b>を出します。問いが「やるか、やらないか」から「どれにするか」に変わります。', run: function (a) {
        wpPaint(a, wpDocTo(4) + ' ' + WP_TIER_IDS);
      }, wait: 3600 },
      { line: wp.at('opt2'), say: F('多くのクライアントは<b>真ん中</b>を選びます。Hoshino は {p} のスタンダードを選びました。最初に考えていた価格です。', { p: yen(WP_TIERS[WP_PICK][1]) }), run: function (a) {
        wpPaint(a, wpDocTo(4) + ' ' + WP_TIER_IDS + ' fz2-wp-pick'); a.add('fz2-wp-t1', 'glow');
      }, wait: 3800 },
      { line: wp.at('s5'), say: 'マイルストーン付きの<b>スケジュール</b>を加えます。各マイルストーンは進捗を見せる機会で、後で請求する区切りにもなります。', run: function (a) {
        wpPaint(a, wpDocTo(5) + ' ' + WP_TIER_IDS + ' fz2-wp-m'); a.rm('fz2-wp-t1', 'glow');
      }, wait: 3600 },
      { line: wp.at('s6'), say: '最後に<b>次の行動</b>と有効期限を書けば、決断に自然な期限ができます。', run: function (a) {
        wpPaint(a, wpDocTo(6) + ' ' + WP_TIER_IDS + ' fz2-wp-m fz2-wp-v'); a.rm('fz2-wp-t1', 'glow');
      }, wait: 3600 },
      { line: wp.at('fu', 'fu1', 'fu2'), say: '関心が高いうちに、面談から<b>2 日以内</b>に送り、5 日目と 9 日目に確認します。', run: function (a) {
        wpPaint(a, wpDocTo(6) + ' ' + WP_TIER_IDS + ' fz2-wp-f fz2-wp-v'); a.rm('fz2-wp-t1', 'glow');
      }, wait: 3600 },
      { say: '<b>相手の課題</b>を中心に、「はい」と言いやすくしましょう。', run: function (a) {
        wpPaint(a, wpDocTo(6) + ' ' + WP_TIER_IDS + ' fz2-wp-f fz2-wp-v fz2-wp-moral'); a.rm('fz2-wp-t1', 'glow');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'client-pipeline': {
      facts: [
        ['見込み客', 'サービスを必要としていそうで、ある程度関心を示した人'],
        ['受注率', '一定期間の受注数 ÷ 見込み数（または ÷ 提案数）'],
        ['温かい見込み', 'すでにあなたを知っている、信頼している見込み。多くは紹介経由'],
        ['パイプラインの見直し', '毎週、すべての見込みと次の行動を短く確認すること'],
        ['紹介 (shōkai)', '人からの紹介。日本では信頼できる人を通じて仕事を始めたい会社が多い']
      ],
      pitfalls: [
        '見込みの数だけを数え、チャネルごとにかかる営業時間を見ない。',
        '気まずいからと紹介を頼まない。満足したクライアントの多くは喜んで手伝ってくれます。',
        '見込みを頭の中だけで管理する。一覧がないとフォローを忘れます。'
      ],
      uses: [
        '次の四半期に営業時間をどこに使うかを決める。',
        '予測：見込みからの受注率が 5% なら、4 社には約 80 件の見込みが必要。'
      ],
      interview: [
        { q: '独立したばかりで、最初のクライアントをどう得ますか？', a: '温かいチャネルから始めます。元同僚や元上司に今の提供内容を伝え、紹介をお願いし、最近の実績を見せます。すべての見込みを記録してフォローし、プラットフォームや新規連絡は補助として加えます。' },
        { q: '受注率だけでなく、受注 1 件あたりの時間を見るのはなぜですか？', a: '受注はできても、無償の時間を大量に使うチャネルがあります。受注あたりの時間を見れば、営業時間の見返りが最も大きいチャネルがわかります。' }
      ]
    },
    'pricing-models': {
      facts: [
        ['時間制・日額', '時間に払う。超過のリスクはクライアントが負う'],
        ['固定料金', '決まった成果に 1 つの価格。リスクは自分が負い、差分も自分のもの'],
        ['価値ベース', 'クライアントの利益（削減、売上）に連動する価格。多くは初年度の一定割合'],
        ['実質単価', '価格 ÷ 実際に働いた時間。最低単価と比べる'],
        ['顧問契約（リテイナー）', '一定の対応時間やサービスに対する月額料金']
      ],
      pitfalls: [
        'あいまいな範囲での固定料金：わからないことがすべて無償の時間になります。',
        'クライアントが納得する数字のない価値ベース価格。価値は相手にとって信じられるものでなければなりません。',
        '固定案件で時間を記録せず、本当の実質単価がわからないまま。'
      ],
      uses: [
        '新しい案件の見積もり：範囲の明確さに合ったモデルを選ぶ。',
        '同じ種類の仕事を繰り返すうちに、時間制から固定や価値ベースへ移る。'
      ],
      interview: [
        { q: '固定料金を断るのはどんなときですか？', a: '範囲やクライアントからの情報が不明確なときです。まず短い有償の調査を時間制で提案し、書面の範囲に対して固定料金を見積もります。' }
      ]
    },
    'winning-proposal': {
      facts: [
        ['ヒアリング', '課題、目標、予算、意思決定の流れを理解するための最初の面談'],
        ['範囲外リスト', '含まないものの一覧。後で双方を守る'],
        ['松竹梅', '3 段階を用意し、クライアントが「やる・やらない」ではなく選択肢を選ぶ'],
        ['アンカリング', '最初に、または最も高く示された数字が、ほかの価格の感じ方を左右する'],
        ['有効期限', '何か月も後に同じ価格を使われるのを防ぎ、やわらかな期限をつくる']
      ],
      pitfalls: [
        '課題と意思決定者を理解する前に提案書を送る。',
        '何ページも後ろに価格を隠す。クライアントは最初に価格を探します。',
        'フォローしない。沈黙の多くは「忙しい」で、「いいえ」ではありません。'
      ],
      uses: [
        '新しい案件、または既存クライアントとの大きな追加。',
        '使い回せるテンプレート：毎回変えるのは課題、成果、選択肢だけ。'
      ],
      interview: [
        { q: '提案書の最初に何を書きますか？ なぜですか？', a: '相手の言葉で書いたクライアントの課題です。話を聞いたことが伝わり、その後の成果、範囲、選択肢がすべて、その課題への答えとして読めます。' }
      ]
    }
  });
})();
