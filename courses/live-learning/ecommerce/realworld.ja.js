/* E-commerce track: Real world lessons (level 'pro'): a client project that cuts returns and raises LTV,
 * selling in Japan through marketplaces and point programmes, and Japan's payment and delivery habits
 * (konbini payment, cash on delivery, deferred payment) with the checkout rules.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note line by a fixed key
 * (notes() rows are [key, text]), so the Japanese copy stays aligned.
 * Every step paints its full end state, so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Every class and id starts with ecm4- (CSS: realworld.css).
 * People, companies and figures are fictional examples; fees and rates are example values, not any real
 * marketplace's or provider's prices. Rules are described as of 2025: general education, not legal advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral ecm4-moral hidden' }); };
  var row = function (k, v) { return '<div class="ecm4-row"><i>' + k + '</i><b>' + v + '</b></div>'; };

  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (!arguments[k] || i < 0) throw new Error('ecommerce pro ' + name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. Client case: cutting returns, raising LTV ======================= */
  var CR = notes('ecom-case-returns', [
    ['h1', '# クライアント：Sorano Wear（ファッション、自社EC）'],
    ['b1', '月4,000件の注文 · AOV ¥9,000 · CAC ¥5,000'],
    ['b2', '返品率30%：「たくさん売れるのに、手元に残らない」'],
    ['', ''],
    ['h2', '# 診断'],
    ['d1', '返品理由：サイズ60% · 品質20% · 気が変わった15% · 破損5%'],
    ['d2', '返品を引いた1件あたり限界利益：¥3,015'],
    ['d3', 'LTV ¥12,060 → LTV : CAC = 2.4（3未満）'],
    ['', ''],
    ['h3', '# 選択肢と計画'],
    ['o1', '返品を有料に？ コンバージョンが下がる：不採用'],
    ['o2', 'サイズガイド、フィット診断、レビューの「小さめ」タグ：採用'],
    ['o3', '1〜2週 データ · 3〜6週 開発 · 7〜12週 A/Bテスト'],
    ['', ''],
    ['h4', '# 結果'],
    ['r1', '返品率 30% → 24%、コンバージョンは変わらず'],
    ['r2', '1件あたり限界利益 ¥3,402 · LTV ¥13,608 · 2.7'],
    ['r3', '月 +¥1,548,000 · 3.9か月で回収'],
    ['', ''],
    ['h5', '# まとめ'],
    ['t', '返品の原因を直し、数字で証明する']
  ]);
  var CR_ORD = 4000, CR_AOV = 9000, CR_CAC = 5000, CR_GM = 55, CR_RCOST = 1500, CR_OPY = 2, CR_YRS = 2, CR_PROJ = 6000000;
  var CR_RR0 = 30, CR_RR1 = 24;
  var CR_WHY = [['サイズ', 60, 'red'], ['品質', 20, 'amber'], ['気が変わった', 15, 'gray'], ['破損', 5, 'gray']];
  /* margin per order = AOV × kept share × gross margin − return share × cost of a return */
  var crMargin = function (rr) { return CR_AOV * (100 - rr) / 100 * CR_GM / 100 - rr / 100 * CR_RCOST; };
  var CR_M0 = crMargin(CR_RR0), CR_M1 = crMargin(CR_RR1);
  var CR_L0 = CR_M0 * CR_OPY * CR_YRS, CR_L1 = CR_M1 * CR_OPY * CR_YRS;
  var CR_Q0 = Math.round(10 * CR_L0 / CR_CAC) / 10, CR_Q1 = Math.round(10 * CR_L1 / CR_CAC) / 10;
  var CR_GAIN = Math.round((CR_M1 - CR_M0) * CR_ORD), CR_PAY = Math.round(10 * CR_PROJ / CR_GAIN) / 10;
  if (sum(CR_WHY.map(function (w) { return w[1]; })) !== 100 || Math.round(CR_M0) !== 3015 || Math.round(CR_M1) !== 3402 ||
      Math.round(CR_L0) !== 12060 || Math.round(CR_L1) !== 13608 || CR_Q0 !== 2.4 || CR_Q1 !== 2.7 || CR_GAIN !== 1548000 || CR_PAY !== 3.9) {
    throw new Error('ecom-case-returns: data drifted');
  }
  var CR_W = ids('ecm4-cr-w', 4), CR_O = ids('ecm4-cr-o', 3), CR_T = ids('ecm4-cr-t', 3);
  var CR_ALL = ['ecm4-cr-brief', 'ecm4-cr-why', 'ecm4-cr-before', 'ecm4-cr-after', 'ecm4-cr-ab', 'ecm4-cr-tl', 'ecm4-cr-pay', 'ecm4-cr-moral'].concat(CR_O);
  var CR_OPT = [['返品を有料にする', '返品は減るが注文も減る', 'red', '✗'], ['サイズガイド + フィット診断', '主な原因を直す', 'green', '✓'], ['広告費を削る', 'CACは下がるが成長が鈍る', 'gray', '後回し']];
  var CR_TL = [['データとサイズ表', 1, 2, 'blue'], ['フィット診断とタグの開発', 3, 6, 'purple'], ['A/B test', 7, 12, 'green']];
  var CR_WK = function (w) { return Math.round(110 + (w - 1) * 30); };

  S.push({
    level: 'pro', id: 'ecom-case-returns', title: 'クライアント事例：返品を減らしてLTVを上げる', pillar: 'クライアント事例', file: 'case-sorano-wear.md',
    tag: '売れた商品の70%しか手元に残らないファッションのクライアント。<b>返品理由</b>で診断し、対策を選び、テストし、<b>LTV : CAC</b>の改善を示します。',
    code: CR.code,
    html:
      I('ecm4-cr-brief', 20, 20, hd('Sorano Wear · 概要') + row('注文 / 月', num(CR_ORD)) + row('AOV', yen(CR_AOV)) + row('CAC', yen(CR_CAC)) + row('返品率', '<span class="ecm4-bad">' + CR_RR0 + '%</span>'),
        { w: 250, cls: 'card purple ecm4-card hidden' }) +
      I('ecm4-cr-why', 290, 20, hd('返品される理由') + CR_WHY.map(function (w, k) {
        return '<div class="ecm4-bar ' + w[2] + '"><span>' + w[0] + '</span><i style="width:' + Math.round(2.6 * w[1]) + 'px"></i><b>' + w[1] + '%</b></div>';
      }).join(''), { w: 490, cls: 'card gray ecm4-card hidden' }) +
      CR_OPT.map(function (o, k) {
        return I(CR_O[k], 290 + k * 166, 20, hd(o[0]) + '<div class="ecm4-sub">' + o[1] + '</div><div class="ecm4-verdict">' + o[3] + '</div>', { w: 158, h: 150, cls: 'card ' + o[2] + ' ecm4-card hidden' });
      }).join('') +
      I('ecm4-cr-tl', 290, 20, hd('計画 · 12週間') + CR_TL.map(function (t) {
        return '<div class="ecm4-tl"><span>' + t[0] + '</span><i class="' + t[3] + '" style="margin-left:' + (CR_WK(t[1]) - 110) + 'px;width:' + (CR_WK(t[2]) - CR_WK(t[1]) + 28) + 'px">' + t[1] + '–' + t[2] + '</i></div>';
      }).join(''), { w: 490, cls: 'card gray ecm4-card hidden' }) +
      I('ecm4-cr-ab', 290, 20, hd('A/Bテスト · 6週間') +
        '<div class="ecm4-ab"><div><small>A · 現状</small><b class="ecm4-bad">' + CR_RR0 + '%</b><small>返品 · CVR 2.1%</small></div>' +
        '<div><small>B · フィットツール</small><b class="ecm4-good">' + CR_RR1 + '%</b><small>返品 · CVR 2.1%</small></div></div>', { w: 490, cls: 'card green ecm4-card hidden' }) +
      I('ecm4-cr-before', 20, 206, hd('改善前 · 顧客あたり') + row('1件あたり限界利益', yen(CR_M0)) + row('LTV（年2回 × 2年）', yen(CR_L0)) + row('LTV : CAC', '<span class="ecm4-bad">' + CR_Q0 + '</span>'),
        { w: 370, cls: 'card red ecm4-card hidden' }) +
      I('ecm4-cr-after', 410, 206, hd('改善後 · 顧客あたり') + row('1件あたり限界利益', yen(CR_M1)) + row('LTV', yen(CR_L1)) + row('LTV : CAC', '<span class="ecm4-good">' + CR_Q1 + '</span>'),
        { w: 370, cls: 'card green ecm4-card hidden' }) +
      I('ecm4-cr-pay', 20, 348, '+<b>' + yen(CR_GAIN) + '</b> の利益増／月 · 投資 ' + yen(CR_PROJ) + ' · 回収 <b>' + CR_PAY + ' か月</b>', { w: 760, cls: 'ecm4-tag green hidden' }) +
      moral('ecm4-cr-moral', 398, '返品の原因を直し、数字で証明する'),
    steps: [
      { line: CR.at('h1', 'b1', 'b2'), say: 'クライアントの<b>Sorano Wear</b>は月に ' + num(CR_ORD) + ' 件の注文を売りますが、<b>' + CR_RR0 + '%</b> が返品されます。CEOの問い：「なぜこんなに売れているのに、手元に少ししか残らないのか？」', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief'); a.flash('ecm4-cr-brief');
      }, wait: 4000 },
      { line: CR.at('h2', 'd1'), say: 'まずはデータです。返品理由を見ると、<b>サイズ</b>が返品の ' + CR_WHY[0][1] + '% を占めています。これはショップが直せる問題です。', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief ecm4-cr-why');
      }, wait: 3800 },
      { line: CR.at('d2', 'd3'), say: '返品を引いた顧客あたりの数字：1件あたり限界利益 ' + yen(CR_M0) + '、LTV ' + yen(CR_L0) + '。CAC ' + yen(CR_CAC) + ' に対して、わずか <b>' + CR_Q0 + ' : 1</b>.', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief ecm4-cr-why ecm4-cr-before'); a.flash('ecm4-cr-before');
      }, wait: 4200 },
      { line: CR.at('h3', 'o1', 'o2'), say: '3つの選択肢です。<b>返品の有料化</b>は返品を減らしますが注文も減らします。<b>フィットツール</b>は主な原因を直します。広告の削減は後回しにできます。', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief ecm4-cr-before ' + CR_O.join(' ')); mark(a, CR_O, [CR_O[1]], 'ecm4-hot');
      }, wait: 4200 },
      { line: CR.at('o3'), say: '計画：2週間でデータとサイズ表、4週間でフィット診断とレビュータグを開発し、そのあと<b>6週間のA/Bテスト</b>を行います。', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief ecm4-cr-before ecm4-cr-tl'); mark(a, CR_O, [], 'ecm4-hot');
      }, wait: 3800 },
      { line: CR.at('h4', 'r1'), say: '結果：テストグループでは返品率が ' + CR_RR0 + '% から <b>' + CR_RR1 + '%</b> に下がり、コンバージョンは落ちませんでした。対策は効いています。', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief ecm4-cr-before ecm4-cr-ab'); a.flash('ecm4-cr-ab');
      }, wait: 3800 },
      { line: CR.at('r2'), say: '顧客あたりの現在の数字：1件あたり限界利益 ' + yen(CR_M1) + '、LTV ' + yen(CR_L1) + '、LTV : CAC は <b>' + CR_Q1 + '</b> に上がりました。改善しましたが、まだ3未満です。', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief ecm4-cr-before ecm4-cr-ab ecm4-cr-after'); a.flash('ecm4-cr-after');
      }, wait: 4000 },
      { line: CR.at('r3'), say: 'CFO向けには：月 <b>+' + yen(CR_GAIN) + '</b> の利益増なので、' + yen(CR_PROJ) + ' の投資は約 <b>' + CR_PAY + ' か月</b>で回収できます。次の打ち手はCACです。', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief ecm4-cr-before ecm4-cr-ab ecm4-cr-after ecm4-cr-pay'); a.flash('ecm4-cr-pay');
      }, wait: 4200 },
      { line: CR.at('h5', 't'), say: '<b>原因</b>から始め、最も良いトレードオフの対策を選び、テストし、お金で報告する。そうすればクライアントはフェーズ2にもイエスと言ってくれます。', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief ecm4-cr-before ecm4-cr-ab ecm4-cr-after ecm4-cr-pay ecm4-cr-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Japan: marketplaces and point economies ======================= */
  var JM = notes('ecom-japan-marketplaces', [
    ['h1', '# 日本でネット販売する'],
    ['c1', '自社EC：自分のショップ、自分の顧客データ'],
    ['c2', 'モール型：モールの中に自社の店舗 · 楽天市場、Yahoo!ショッピング'],
    ['c3', 'カタログ型：商品ページを共有 · Amazon.co.jp'],
    ['', ''],
    ['h2', '# ポイントはどこにでもある'],
    ['p1', '楽天ポイント · PayPayポイント · dポイント · Ponta · Vポイント'],
    ['p2', 'お客様はポイント還元後の価格で比べる'],
    ['p3', 'セール時の追加ポイントはふつうショップが負担'],
    ['', ''],
    ['h3', '# ¥5,000 の注文1件あたりの利益（料率は例）'],
    ['m1', '自社サイト ¥1,120 · モールA ¥1,300 · カタログB ¥1,400'],
    ['m2', '大型セールでポイント10倍：モールAは1件 ¥850、注文は4倍'],
    ['m3', '100 × ¥1,300 = ¥130,000 対 400 × ¥850 = ¥340,000'],
    ['', ''],
    ['h4', '# 戦略'],
    ['s1', '集客はモール、ファンづくりは自社サイト'],
    ['s2', 'すべてのチャネルの裏に1つのPIMと1つのOMS'],
    ['', ''],
    ['h5', '# まとめ'],
    ['t', '手数料とポイントを価格に織り込み、顧客との関係は手放さない']
  ]);
  /* channels: [name, model, lines, tone] */
  var JM_C = [
    ['自社サイト', '自社EC', ['顧客データは自社のもの', '集客は自分でする'], 'blue'],
    ['楽天市場', 'モール型', ['自社の店舗ページ', 'モール全体のセールとポイント'], 'red'],
    ['Yahoo!ショッピング', 'モール型', ['自社の店舗ページ', 'PayPayポイントと連動'], 'purple'],
    ['Amazon.co.jp', 'カタログ型', ['商品ごとに共有の1ページ', 'Amazonによる発送も選べる'], 'amber']
  ];
  var JM_PTS = ['Rakuten Points', 'PayPay points', 'd POINT', 'Ponta', 'V Point'];
  /* example unit economics for a ¥5,000 (before tax) item with ¥2,000 cost: [channel, [fee label, yen]...] */
  var JM_P = 5000, JM_COGS = 2000;
  var JM_E = [
    ['自社サイト', [['決済 3.6%', 180], ['配送', 800], ['広告', 900]], 'blue'],
    ['モールA', [['手数料 8%', 400], ['決済 3%', 150], ['ポイント 1%', 50], ['配送', 800], ['モール内広告', 300]], 'red'],
    ['カタログB', [['紹介料 10%', 500], ['フルフィルメント', 600], ['保管', 100], ['広告', 400]], 'amber'],
    ['モールA · セール ポイント10倍', [['手数料 8%', 400], ['決済 3%', 150], ['ポイント 10%', 500], ['配送', 800], ['モール内広告', 300]], 'red']
  ];
  var JM_M = JM_E.map(function (e) { return JM_P - JM_COGS - sum(e[1].map(function (f) { return f[1]; })); });
  var JM_N0 = 100, JM_N1 = 400, JM_T0 = JM_N0 * JM_M[1], JM_T1 = JM_N1 * JM_M[3];
  if (JM_M.join() !== '1120,1300,1400,850' || JM_T0 !== 130000 || JM_T1 !== 340000 || JM_PTS.length !== 5) throw new Error('ecom-japan-marketplaces: data drifted');
  var JM_CD = ids('ecm4-jm-c', 4), JM_PT = ids('ecm4-jm-p', 5), JM_EB = ids('ecm4-jm-e', 4);
  var JM_ALL = JM_CD.concat(JM_PT, JM_EB, ['ecm4-jm-pn', 'ecm4-jm-vol', 'ecm4-jm-data', 'ecm4-jm-strat', 'ecm4-jm-moral']);
  var JM_TOP = JM_CD.join(' ');

  S.push({
    level: 'pro', id: 'ecom-japan-marketplaces', title: '日本：モールとポイント経済', pillar: '日本市場', file: 'japan-marketplaces.md',
    tag: '自社サイト、<b>モール型</b>と<b>カタログ型</b>のマーケットプレイス、日本の買い物客が気にする<b>ポイント</b>、そしてチャネルごとの利益。',
    code: JM.code,
    html:
      JM_C.map(function (c, k) {
        return I(JM_CD[k], 20 + k * 192, 20, hd(c[0]) + '<div class="ecm4-model">' + c[1] + '</div>' + c[2].map(function (l) { return '<div class="ecm4-li">' + l + '</div>'; }).join(''),
          { w: 182, cls: 'card ' + c[3] + ' ecm4-card hidden' });
      }).join('') +
      I('ecm4-jm-pn', 20, 200, 'お客様が貯めて使うポイント：', { w: 760, cls: 'ecm4-cap hidden' }) +
      JM_PT.map(function (p, k) { return I(JM_PT[k], 20 + k * 152, 226, p, { w: 144, cls: 'ecm4-pt amber hidden' }); }).join('') +
      JM_E.map(function (e, k) {
        var w = Math.round(JM_M[k] / 1400 * 200);
        return I(JM_EB[k], 20, 200 + k * 38, '<span class="ecm4-en">' + e[0] + '</span><span class="ecm4-eb"><i style="width:' + w + 'px"></i></span><b>' + yen(JM_M[k]) + '</b><small>' +
          e[1].map(function (f) { return f[0]; }).join(' · ') + '</small>', { w: 760, cls: 'ecm4-econ ' + e[2] + ' hidden' });
      }).join('') +
      I('ecm4-jm-vol', 20, 354, '通常：' + JM_N0 + ' × ' + yen(JM_M[1]) + ' = <b>' + yen(JM_T0) + '</b> · セール：' + JM_N1 + ' × ' + yen(JM_M[3]) + ' = <b>' + yen(JM_T1) + '</b>', { w: 470, cls: 'ecm4-tag amber hidden' }) +
      I('ecm4-jm-data', 500, 354, 'モールの購入者：関係の大部分はプラットフォームのもの', { w: 280, cls: 'ecm4-tag red hidden' }) +
      I('ecm4-jm-strat', 20, 200, hd('Sorano Home のチャネル戦略') +
        '<div class="ecm4-li">モールは<b>集客</b>：新しいお客様、大型セールの日</div>' +
        '<div class="ecm4-li">自社サイトは<b>ファンづくり</b>：CRM、リピート注文、高いLTV</div>' +
        '<div class="ecm4-li">1つの<b>PIM</b>と1つの<b>OMS</b>が全チャネルに配信し、在庫とデータがそろう</div>', { w: 760, cls: 'card green ecm4-card hidden' }) +
      moral('ecm4-jm-moral', 398, '手数料とポイントを価格に織り込み、顧客との関係は手放さない'),
    steps: [
      { line: JM.at('h1', 'c1'), say: '日本のブランドの多くは複数の場所で売っています。<b>自社サイト</b>（自社EC）は自由に運営でき顧客データも持てますが、訪問者はすべて自分で集めなければなりません。', run: function (a) {
        paint(a, JM_ALL, JM_CD[0]); a.flash(JM_CD[0]);
      }, wait: 4000 },
      { line: JM.at('c2'), say: '楽天市場やYahoo!ショッピングのような<b>モール型</b>では、モールの中に自社の店舗ページを持ち、モール全体のセールやポイントに参加できます。', run: function (a) {
        paint(a, JM_ALL, JM_CD.slice(0, 3).join(' ')); a.flash(JM_CD[1] + ' ' + JM_CD[2]);
      }, wait: 4200 },
      { line: JM.at('c3'), say: 'Amazon.co.jp のような<b>カタログ型</b>では、出品者が商品ごとに1つのページを共有します。価格、在庫、配送スピードで誰に注文が入るかが決まります。', run: function (a) {
        paint(a, JM_ALL, JM_TOP); a.flash(JM_CD[3]);
      }, wait: 4200 },
      { line: JM.at('h2', 'p1', 'p2'), say: '日本の買い物客は大きなポイントプログラムで<b>ポイント</b>を貯め、<b>ポイント還元後</b>の価格で比べます。ポイントは値引きと同じ働きをします。', run: function (a) {
        paint(a, JM_ALL, JM_TOP + ' ecm4-jm-pn ' + JM_PT.join(' ')); a.flash(JM_PT.join(' '));
      }, wait: 4200 },
      { line: JM.at('h3', 'm1'), say: '利益の比較：' + yen(JM_P) + ' の注文1件あたりの利益（料率は<b>例</b>）：自社サイト ' + yen(JM_M[0]) + '（広告は自社負担）、モールA ' + yen(JM_M[1]) + '、カタログB ' + yen(JM_M[2]) + '。', run: function (a) {
        paint(a, JM_ALL, JM_TOP + ' ' + JM_EB.slice(0, 3).join(' '));
      }, wait: 4400 },
      { line: JM.at('p3', 'm2'), say: '<b>ポイント10倍</b>の大型セールでは、追加ポイントをふつうショップが負担します。モールAの利益は1件 ' + yen(JM_M[3]) + ' に下がります。', run: function (a) {
        paint(a, JM_ALL, JM_TOP + ' ' + JM_EB.join(' ')); a.flash(JM_EB[3]);
      }, wait: 4000 },
      { line: JM.at('m3'), say: 'それでもセールでは注文が<b>' + (JM_N1 / JM_N0) + '倍</b>になります：利益 ' + yen(JM_T1) + ' 対 ' + yen(JM_T0) + '。ポイント分を数量でまかなえるときだけセールに参加しましょう。', run: function (a) {
        paint(a, JM_ALL, JM_TOP + ' ' + JM_EB.join(' ') + ' ecm4-jm-vol'); a.flash('ecm4-jm-vol');
      }, wait: 4200 },
      { line: JM.at('h4', 's1', 's2'), say: 'モールの購入者はほとんどがプラットフォームの顧客のままです。モールは<b>集客</b>に、自社サイトは<b>ファンづくり</b>に使い、1つのPIMと1つのOMSで運営します。', run: function (a) {
        paint(a, JM_ALL, JM_TOP + ' ecm4-jm-strat ecm4-jm-data'); a.flash('ecm4-jm-strat');
      }, wait: 4400 },
      { line: JM.at('h5', 't'), say: '手数料とポイントをすべて利益計算に入れ、いちばん大切なお客様とは直接つながり続けましょう。', run: function (a) {
        paint(a, JM_ALL, JM_TOP + ' ecm4-jm-strat ecm4-jm-data ecm4-jm-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Japan: konbini, COD and checkout rules ======================= */
  var JP = notes('ecom-japan-payments', [
    ['h1', '# Sorano Home の日本のお客様の支払い方法（例）'],
    ['m1', 'カード 62% · QRコード決済 9% · コンビニ払い 10%'],
    ['m2', '後払い 7% · 代引き 6% · キャリア決済 6%'],
    ['m3', '理由：現金の習慣、カード不要、商品を見てから払いたい'],
    ['', ''],
    ['h2', '# コンビニ払い'],
    ['k1', '1. 注文 → 払込番号と支払期限'],
    ['k2', '2. コンビニで現金で支払う'],
    ['k3', '3. PSPがショップに通知 → 発送'],
    ['k4', '期限までに未払い → キャンセルし、在庫を戻す'],
    ['', ''],
    ['h3', '# 受け取ってから払う'],
    ['c1', '代引き：配達員が現金を受け取る（手数料あり）'],
    ['c2', '後払い：あとで払込票などで払う。リスクは事業者が負う'],
    ['', ''],
    ['h4', '# 配送とルール（2025年時点）'],
    ['d1', '時間帯指定 · 再配達 · 宅配ロッカー · 置き配'],
    ['d2', '2024年問題：ドライバーの残業上限 → 遅く、高い配送'],
    ['d3', '3-Dセキュア · 税込価格 · 特商法の表記 · 最終確認'],
    ['', ''],
    ['h5', '# まとめ'],
    ['t', 'お客様が実際に払い、受け取る方法を用意する']
  ]);
  /* payment mix (share of orders, %): [method, %, tone] */
  var JP_MIX = [['クレジットカード', 62, 'blue'], ['コンビニ払い', 10, 'amber'], ['QRコード決済', 9, 'purple'], ['後払い', 7, 'green'], ['代引き', 6, 'red'], ['キャリア決済', 6, 'gray']];
  var JP_KON = 100, JP_PAID = 88, JP_EXP = JP_KON - JP_PAID, JP_DAYS = 3;
  if (sum(JP_MIX.map(function (m) { return m[1]; })) !== 100 || JP_EXP !== 12) throw new Error('ecom-japan-payments: data drifted');
  var JP_MX = ids('ecm4-jp-m', 6), JP_K = ids('ecm4-jp-k', 4), JP_KW = ids('ecm4-jp-kw', 3), JP_CK = ids('ecm4-jp-ck', 4);
  var JP_ALL = JP_MX.concat(JP_K, JP_CK, ['ecm4-jp-why', 'ecm4-jp-exp', 'ecm4-jp-cod', 'ecm4-jp-def', 'ecm4-jp-dl', 'ecm4-jp-moral']);
  var JP_LEFT = JP_MX.join(' ');
  var JP_KS = [['注文完了', '払込番号 + ' + JP_DAYS + '日以内の支払期限'], ['コンビニで現金払い', 'レジで番号を見せる'], ['PSP：「入金済み」', 'ショップに通知が届く'], ['注文を発送', '在庫が倉庫から出る']];

  S.push({
    level: 'pro', id: 'ecom-japan-payments', title: '日本：コンビニ払い・代引き・チェックアウトのルール', pillar: '日本市場', file: 'japan-payments.md',
    tag: '日本のショップが<b>6つの支払い方法</b>を用意する理由、<b>コンビニ払い</b>の流れ、そして計画しておくべき配送とチェックアウトのルール。',
    code: JP.code,
    html:
      svg(JP_KS.slice(1).map(function (s, k) { return wire(JP_KW[k], 'M 590 ' + (82 + k * 70) + ' L 590 ' + (96 + k * 70), {}); }).join('')) +
      JP_MIX.map(function (m, k) {
        return I(JP_MX[k], 20, 24 + k * 44, '<span>' + m[0] + '</span><span class="ecm4-eb"><i style="width:' + Math.round(m[1] * 2.4) + 'px"></i></span><b>' + m[1] + '%</b>', { w: 370, cls: 'ecm4-mix ' + m[2] + ' hidden' });
      }).join('') +
      I('ecm4-jp-why', 20, 296, '現金の習慣 · カード不要 · 見てから払いたい', { w: 370, cls: 'ecm4-tag gray hidden' }) +
      JP_KS.map(function (s, k) {
        return I(JP_K[k], 410, 24 + k * 70, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 360, h: 56, cls: 'ecm4-flow ' + (k === 3 ? 'green' : 'amber') + ' hidden' });
      }).join('') +
      I('ecm4-jp-exp', 410, 306, JP_EXP + ' 件（コンビニ払い ' + JP_KON + ' 件中）が未払い → 自動キャンセル、在庫を戻す', { w: 360, cls: 'ecm4-tag red hidden' }) +
      I('ecm4-jp-cod', 410, 24, hd('代引き') + '<div class="ecm4-sub">配達員が玄関で現金を受け取ります。お客様は手数料を払い、受け取り拒否の荷物は戻ってきます。</div>', { w: 360, cls: 'card red ecm4-card hidden' }) +
      I('ecm4-jp-def', 410, 150, hd('後払い') + '<div class="ecm4-sub">お客様はあとで払込票やアプリで払います。後払い事業者がショップに支払い、手数料と引き換えに未払いのリスクを負います。</div>', { w: 360, cls: 'card green ecm4-card hidden' }) +
      I('ecm4-jp-dl', 410, 24, hd('日本の配送') + '<div class="ecm4-li">時間帯指定と、不在時の<b>再配達</b></div>' +
        '<div class="ecm4-li">宅配ロッカー、コンビニ受け取り、<b>置き配</b>で再配達を減らす</div>' +
        '<div class="ecm4-li"><b>2024年問題</b>：2024年4月からのトラックドライバーの残業上限で、配送は遅く、高くなる</div>', { w: 360, cls: 'card blue ecm4-card hidden' }) +
      ['カードはEMV 3-Dセキュア', '税込で価格表示（総額表示）', '特商法の表記ページ', 'わかりやすい最終確認画面'].map(function (c, k) {
        return I(JP_CK[k], 20 + (k % 2) * 190, 296 + Math.floor(k / 2) * 44, '✓ ' + c, { w: 180, cls: 'ecm4-ck green hidden' });
      }).join('') +
      moral('ecm4-jp-moral', 398, 'お客様が実際に払い、受け取る方法を用意する'),
    steps: [
      { line: JP.at('h1', 'm1', 'm2'), say: '日本のECショップの支払い方法の例です。カードが最多ですが、<b>3分の1以上</b>の注文はほかの方法を使っています。', run: function (a) {
        paint(a, JP_ALL, JP_LEFT); wires(a, JP_KW, '');
      }, wait: 4000 },
      { line: JP.at('m3'), say: 'なぜでしょう？ 現金の習慣、クレジットカードを持たない人、そして安心感です。<b>商品を見てから払いたい</b>人が多いのです。支払い方法が足りないと、その注文を失います。', run: function (a) {
        paint(a, JP_ALL, JP_LEFT + ' ecm4-jp-why'); wires(a, JP_KW, ''); a.flash('ecm4-jp-why');
      }, wait: 4000 },
      { line: JP.at('h2', 'k1'), say: '<b>コンビニ払い</b>：注文すると、お客様は<b>払込番号</b>と支払期限を受け取ります。ここでは期限は ' + JP_DAYS + ' 日です。', run: function (a) {
        paint(a, JP_ALL, JP_LEFT + ' ' + JP_K[0]); wires(a, JP_KW, ''); a.flash(JP_K[0]);
      }, wait: 3800 },
      { line: JP.at('k2', 'k3'), say: 'お客様は<b>コンビニで現金で</b>支払います。PSPがショップに入金を知らせ、そこで初めて発送します。', run: function (a) {
        paint(a, JP_ALL, JP_LEFT + ' ' + JP_K.join(' ')); wires(a, JP_KW, JP_KW.join(' '));
      }, wait: 4000 },
      { line: JP.at('k4'), say: '支払わない人もいます：' + JP_EXP + ' 件（コンビニ払い ' + JP_KON + ' 件中）です。未払いの注文は期限に<b>キャンセル</b>され、引き当てていた在庫は販売に戻ります。', run: function (a) {
        paint(a, JP_ALL, JP_LEFT + ' ' + JP_K.join(' ') + ' ecm4-jp-exp'); wires(a, JP_KW, JP_KW.join(' ')); a.flash('ecm4-jp-exp');
      }, wait: 4200 },
      { line: JP.at('h3', 'c1', 'c2'), say: '<b>代引き</b>と<b>後払い</b>なら、お客様は受け取ってから払えます。後払いでは、事業者が手数料と引き換えに未払いのリスクを負います。', run: function (a) {
        paint(a, JP_ALL, JP_LEFT + ' ecm4-jp-cod ecm4-jp-def'); wires(a, JP_KW, '');
      }, wait: 4200 },
      { line: JP.at('h4', 'd1', 'd2'), say: '配送：お客様は<b>時間帯</b>を選び、不在なら<b>再配達</b>が必要です。2024年のドライバー残業上限以降、配送は遅く高くなったので、宅配ロッカーや置き配が役立ちます。', run: function (a) {
        paint(a, JP_ALL, JP_LEFT + ' ecm4-jp-dl'); wires(a, JP_KW, ''); a.flash('ecm4-jp-dl');
      }, wait: 4400 },
      { line: JP.at('d3'), say: 'そして応用レベルで学んだチェックアウトのルール：カードの<b>3-Dセキュア</b>、<b>税込</b>価格、特商法の表記ページ、わかりやすい<b>最終確認</b>画面。', run: function (a) {
        paint(a, JP_ALL, JP_MX.join(' ') + ' ecm4-jp-dl ' + JP_CK.join(' ')); wires(a, JP_KW, ''); a.flash(JP_CK.join(' '));
      }, wait: 4200 },
      { line: JP.at('h5', 't'), say: '日本では、支払い方法と受け取り方法も商品の一部です。お客様が<b>実際に払い、受け取る方法</b>を用意しましょう。', run: function (a) {
        paint(a, JP_ALL, JP_MX.join(' ') + ' ecm4-jp-dl ' + JP_CK.join(' ') + ' ecm4-jp-moral'); wires(a, JP_KW, '');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ecom-case-returns': {
      facts: [
        ['返品理由コード', '返品依頼のときに選ぶ決まったリスト（サイズ、品質、破損、気が変わった…）'],
        ['返品を引いた1件あたり限界利益', 'AOV × 手元に残る割合 × 粗利率 − 返品の割合 × 返品1件のコスト'],
        ['LTV : CAC', '顧客が獲得コストの何倍を返してくれるか'],
        ['投資回収期間', '投資額 ÷ 月間の増益。ここでは ¥6,000,000 ÷ ¥1,548,000 ≈ 3.9か月'],
        ['ガードレール指標', 'テストで悪化してはいけない数字（ここではコンバージョン率）']
      ],
      pitfalls: [
        '返品理由を読む前に対策に飛びつく。',
        '売上まで減らしてしまう手数料や厳しいルールで返品を減らす。',
        'お金に換算せず「返品が減った」と報告する：クライアントが投資するのは利益で、パーセントではない。',
        '注文数が少なすぎるテストで、ただのばらつきを結果と見なす。'
      ],
      uses: [
        'ファッションや靴のクライアントでの最初の1か月の診断。',
        'サイズレコメンドやレビュータグのプロジェクトのビジネスケース。',
        'ステアリングコミッティへの報告：課題、選んだ対策、テスト結果、回収期間。'
      ],
      interview: [
        { q: 'クライアントの返品率が30%です。どこから始めますか？', a: '返品を理由、商品、顧客層で分け、直せる最大の原因（多くはサイズ）を見つけ、その価値を1件あたり限界利益とLTVで見積もり、コンバージョンをガードレールにして対策をテストします。' },
        { q: '返品率が下がっても、まだ十分でないことがあるのはなぜですか？', a: 'ここではLTV : CACは2.4から2.7に上がっただけです。3 : 1 を超えるには、CACを下げるかリピート注文を増やす必要があります。' }
      ]
    },
    'ecom-japan-marketplaces': {
      facts: [
        ['自社EC', '自社EC：ブランド自身のネットショップ。顧客データを自社で持てる'],
        ['モール型', 'モール型：各出品者がマーケットプレイスの中に自分の店舗ページを持つ（楽天市場、Yahoo!ショッピング）'],
        ['カタログ型', '出品者が1つの商品ページを共有し、どの出品者に注文が入るかはプラットフォームが決める（Amazon.co.jp）'],
        ['ポイント還元', 'ポイント還元：購入時に戻ってくるポイント。お客様は値引きとして受け止める'],
        ['ポイントプログラム', '楽天ポイント、PayPayポイント、dポイント、Ponta、Vポイント（Tポイントは2024年にVポイントに統合）'],
        ['セールイベント', '楽天スーパーSALEやAmazonプライムデーのようなモール全体のイベントで、注文が大きく跳ね上がる']
      ],
      pitfalls: [
        '手数料、決済、ポイント、送料、広告を入れずに、価格だけでチャネルを比べる。',
        '追加の数量でまかなえるかを確かめずに、すべてのポイントキャンペーンに参加する。',
        'チャネルごとに別々の商品データと在庫数を持たせる。',
        'モールだけに頼り、直接つながる顧客リストを作らない。'
      ],
      uses: [
        '日本に進出するブランドのチャネル計画。',
        'チャネル別・セール別の利益モデル。',
        'どの商品をどのモールで売るかを決める（売れ筋かロングテールか）。'
      ],
      interview: [
        { q: 'モール型とカタログ型のマーケットプレイスの違いは何ですか？', a: 'モールでは、各出品者がマーケットプレイスの中に自分の店舗ページとブランドを持ちます。カタログ型では、出品者が商品ごとに1つのページを共有し、価格、在庫、配送で注文を競います。' },
        { q: 'ショップはポイント10倍セールに参加すべきですか？', a: '追加の注文で、負担する追加ポイントをまかなえる場合だけです。通常の数量 × 通常の利益と、セールの数量 × セールの利益を比べ、在庫と配送の能力も考えます。' }
      ]
    },
    'ecom-japan-payments': {
      facts: [
        ['コンビニ払い', 'コンビニ払い：払込番号を使って、期限までにコンビニで現金で支払う'],
        ['代金引換 / 代引き', '代金引換：配送業者が代金を受け取る。お客様は手数料を払う'],
        ['後払い', '後払い：受け取ってから払う。事業者がショップに支払い、手数料と引き換えに与信リスクを負う'],
        ['再配達', '不在のあとにもう一度届けること。配送業者にとって大きなコストで、削減の対象'],
        ['置き配', '玄関先など、取り決めた場所に荷物を置くこと'],
        ['2024年問題', '2024年4月からのトラックドライバーの残業上限。配送能力が厳しくなった']
      ],
      pitfalls: [
        '入金通知の前にコンビニ払いの注文を発送する。',
        '未払いのコンビニ払い注文の在庫を、自動キャンセルなしで確保し続ける。',
        '受け取り拒否と手数料を計算に入れずに代引きを用意する。',
        '配送業者の能力が減っているのに、どこでも翌日配送を約束する。',
        '一般的な学習用の内容で、法的助言ではありません：ルールや事業者の条件は変わるので確認してください。'
      ],
      uses: [
        '日本での開始に向けて支払い方法とPSPを選ぶ。',
        '「コンビニ払い待ち」の注文ステータスを設計する。',
        '宅配ロッカー、コンビニ受け取り、置き配を加えて再配達を減らす。'
      ],
      interview: [
        { q: 'コンビニ払いで注文の流れはどう変わりますか？', a: '注文は在庫を引き当てたまま「入金待ち」のステータスで待ちます。PSPから入金通知が来たら出荷に進み、期限までに未払いの注文はキャンセルして在庫を戻します。' },
        { q: '日本のショップが後払いを用意するのはなぜですか？', a: 'カードを持たない人や、商品を見てから払いたい人がいるからです。後払い事業者がショップに支払い、未払いのリスクを負うので、ショップは手数料と引き換えにそうした注文を安全に受けられます。' }
      ]
    }
  });
})();
