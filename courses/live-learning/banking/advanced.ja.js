/* Banking track: Advanced lessons (level 'adv').
 * Regulation, risk, digital and AI: credit risk and expected loss (with capital), KYC / AML, and digital banking
 * with AI use cases and model risk.
 * Same conventions as core.js: notes lines found by key, every step paints its full end state, numbers from
 * fixed data with checks that throw, sentences with numbers built with f('text {0}', value).
 * Laws and rules are described in structure only, as of 2026. People, companies and figures are fictional examples.
 * General education, not legal or financial advice.
 * CSS: kit classes bnk- in core.css; this level's ids and classes bnv- in advanced.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="bnk-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral bnk-moral hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="bnk-jp">' + j + '</span> <span class="bnk-ro">' + r + '</span>' + (e ? ' <span class="bnk-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('banking ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };


  var S = [];

  /* ======================= 1. Credit risk and expected loss ======================= */
  /* Kaede Bank loan book: [segment, EAD ¥ bn, PD (bp), LGD (%), illustrative risk weight (%), tone] */
  var EL_SEG = [['住宅ローン', 300, 50, 20, 35, 'blue'], ['中小企業向け融資', 200, 300, 45, 75, 'amber'], ['大企業', 120, 100, 40, 100, 'purple'],
    ['個人ローン', 30, 500, 70, 100, 'red']];
  var elOf = function (r, k) { return r[1] * r[2] * k * r[3] / 1000; };        /* expected loss in ¥ million; k = PD multiplier */
  var EL_EAD = sum(EL_SEG.map(function (r) { return r[1]; }));
  var EL_V = EL_SEG.map(function (r) { return elOf(r, 1); }), EL_S = EL_SEG.map(function (r) { return elOf(r, 2); });
  var EL_TOT = sum(EL_V), EL_STR = sum(EL_S), EL_PROV = 4600, EL_GAP = EL_STR - EL_PROV, EL_PPP = 6500;
  var EL_EAT = Math.round(100 * EL_GAP / EL_PPP);
  var EL_SME_B = Math.round(100 * EL_SEG[1][1] / EL_EAD), EL_SME_L = Math.round(100 * EL_V[1] / EL_TOT);
  /* one loan */
  var EL_1 = [12000000, 300, 45], EL_1V = EL_1[0] * EL_1[1] / 10000 * EL_1[2] / 100;
  /* capital: RWA from the loans (illustrative weights) plus other assets */
  var EL_RWL = sum(EL_SEG.map(function (r) { return r[1] * r[4] / 100; })), EL_RWO = 95, EL_RWA = EL_RWL + EL_RWO, EL_CAP = 52.5;
  var EL_CR = (100 * EL_CAP / EL_RWA).toFixed(1);
  if (EL_EAD !== 650 || EL_V.join() !== '300,2700,480,1050' || EL_TOT !== 4530 || EL_STR !== 9060 || EL_GAP !== 4460 || EL_EAT !== 69 ||
    EL_SME_B !== 31 || EL_SME_L !== 60 || EL_1V !== 162000 || EL_RWL !== 405 || EL_RWA !== 500 || EL_CR !== '10.5') throw new Error('credit-risk-expected-loss: data');
  var el = notes('credit-risk-expected-loss', [
    ['h1', '# 予想損失(EL)'],
    ['f', 'EL = PD × LGD × EAD'],
    ['pd', 'PD:1年以内のデフォルト確率'],
    ['lgd', 'LGD:デフォルト時の損失率(担保回収後)'],
    ['ead', 'EAD:デフォルト時の債権額'],
    ['one', f('中小企業向け融資1件:¥{0} × 3% × 45% = ¥{1}', num(EL_1[0]), num(EL_1V))],
    ['b1', ''],
    ['h2', '# かえで銀行の貸出金(EL、¥百万)'],
    ['tot', f('EL合計 {0} · 引当金残高 {1}', num(EL_TOT), num(EL_PROV))],
    ['conc', f('中小企業:貸出金の{0}%、ELの{1}%', EL_SME_B, EL_SME_L)],
    ['b2', ''],
    ['h3', '# ストレステスト:PDが2倍'],
    ['str', f('EL {0} · 不足額 {1} · 引当前利益の{2}%', num(EL_STR), num(EL_GAP), EL_EAT)],
    ['b3', ''],
    ['h4', '# 非予想損失 → 自己資本'],
    ['cap', f('自己資本 {0} ÷ リスク・アセット {1} = {2}%', EL_CAP, EL_RWA, EL_CR)],
    ['min', 'バーゼルIII最低基準:総自己資本8%、CET1 4.5%、加えてバッファー'],
    ['b4', ''],
    ['jp', '# 信用リスク · 貸倒引当金 · 債務者区分']
  ]);
  var EL_L = ids('bnv-el-l', 4), EL_B = ids('bnv-el-b', 4), EL_F = ids('bnv-el-f', 3);
  var EL_ALL = EL_L.concat(EL_B, EL_F, ['bnv-el-fx', 'bnv-el-one', 'bnv-el-cap', 'bnv-el-tot', 'bnv-el-prov', 'bnv-el-rw', 'bnv-el-side', 'bnv-el-moral']);
  var EL_PX = 0.08;
  var EL_BOOK = EL_L.concat(EL_B).join(' ') + ' bnv-el-cap';
  var elBars = function (a, k, hl) {
    EL_SEG.forEach(function (r, i) {
      var v = elOf(r, k);
      a.text('bnv-el-l' + i, f('{0} · EAD {1} · PD {2}%', r[0], r[1], (r[2] * k / 100).toFixed(1)));
      a.css('bnv-el-b' + i, 'width', Math.max(40, Math.round(v * EL_PX)) + 'px');
      a.text('bnv-el-b' + i, '<span>' + num(v) + '</span>');
    });
    mark(a, EL_B, hl, 'bnv-hl');
    a.text('bnv-el-tot', f('予想損失合計:<b>{0}</b>', num(k === 1 ? EL_TOT : EL_STR)));
    tone(a, 'bnv-el-tot', k === 1 ? 'blue' : 'red');
  };
  S.push({
    level: 'adv', id: 'credit-risk-expected-loss', title: '信用リスクと予想損失', pillar: 'リスク', file: 'credit-risk.md',
    tag: '貸出は返済への賭けです。<b>予想損失</b> = PD × LGD × EAD は金利に織り込み、引当金で備えます。<b>非予想</b>の部分には自己資本が必要です。',
    code: el.code,
    html: I('bnv-el-fx', 20, 30, '<b>EL = PD × LGD × EAD</b>', { w: 460, cls: 'bnk-tag purple bnv-big hidden' }) +
      [['PD', 'デフォルトするか?', '確率 · %'], ['LGD', 'いくら失うか?', '担保回収後 · %'], ['EAD', 'いくら貸しているか?', '残高 · ¥']].map(function (r, k) {
        return I('bnv-el-f' + k, 20 + k * 158, 92, '<b>' + r[0] + '</b><small>' + r[1] + '</small><small>' + r[2] + '</small>', { w: 146, h: 92, cls: 'bnk-box ' + ['blue', 'amber', 'green'][k] + ' hidden' });
      }).join('') +
      I('bnv-el-one', 20, 206, '', { w: 460, cls: 'card gray hidden' }) +
      I('bnv-el-cap', 20, 30, 'セグメント別予想損失(¥百万/年)', { w: 460, cls: 'bnk-cap hidden' }) +
      EL_SEG.map(function (r, k) {
        return I('bnv-el-l' + k, 20, 58 + k * 62, '', { w: 460, cls: 'bnk-cap bnv-segl hidden' }) +
          I('bnv-el-b' + k, 20, 78 + k * 62, '', { w: 40, h: 30, cls: 'bnk-bar ' + r[5] + ' hidden' });
      }).join('') +
      I('bnv-el-tot', 20, 312, '', { w: 300, cls: 'bnk-tag hidden' }) +
      I('bnv-el-prov', 20, 352, '', { w: 460, cls: 'bnk-tag hidden' }) +
      I('bnv-el-rw', 20, 30, '', { w: 460, cls: 'card purple hidden' }) +
      I('bnv-el-side', 506, 30, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnv-el-moral', 0, 404, 800, '予想される損失は価格と引当金で、予想外の損失は自己資本で備える'),
    steps: [
      { line: el.at('h1', 'f', 'pd', 'lgd', 'ead'), say: '<b>信用リスク</b>とは、借り手が返済しない可能性です。<b>PD</b>、<b>LGD</b>、<b>EAD</b>の3つの数値で測ります。', run: function (a) {
        a.text('bnv-el-side', hd('3つの要因') + li('<b>PD</b>は格付やスコアカードから求めます。') + li('<b>LGD</b>は担保と保証によって決まります。') +
          li('<b>EAD</b>は残高に、今後引き出される可能性のある未使用の融資枠を加えたものです。'));
        paint(a, EL_ALL, 'bnv-el-fx ' + EL_F.join(' ') + ' bnv-el-side');
      }, wait: 4000 },
      { line: el.at('one'), say: f('¥{0}の中小企業向け融資1件:PD 3%、LGD 45%。予想損失は年<b>¥{1}</b>です。', num(EL_1[0]), num(EL_1V)), run: function (a) {
        a.text('bnv-el-one', hd('融資1件') + li(f('¥{0} × 3% × 45% = <b>¥{1}</b>', num(EL_1[0]), num(EL_1V))) +
          li('これは平均的に見込む損失で、この1件に起こることではありません。実際には返済されるか、デフォルトするかのどちらかです。'));
        a.text('bnv-el-side', hd('プライシング') + li(f('ELを率で表すと:{0} ÷ {1} = 年1.35%。', num(EL_1V), num(EL_1[0]))) +
          li('貸出金利は、調達コスト、経費、予想損失、資本へのリターンをすべて賄う必要があります。'));
        paint(a, EL_ALL, 'bnv-el-fx ' + EL_F.join(' ') + ' bnv-el-one bnv-el-side');
      }, wait: 4200 },
      { line: el.at('h2'), say: '貸出全体では、セグメントごとにPDとLGDが異なります。住宅ローンは大きいものの安全で、個人ローンは小さいもののリスクが高いです。', run: function (a) {
        elBars(a, 1, []);
        a.text('bnv-el-side', hd('セグメント別') + li('住宅ローン:PDが低く、住宅が担保となるためLGDも低くなります。') + li('個人ローン:無担保のためLGDが高くなります。'));
        paint(a, EL_ALL, EL_BOOK + ' bnv-el-side');
      }, wait: 4000 },
      { line: el.at('tot'), say: f('予想損失の合計は<b>{0}</b>(¥百万)です。かえで銀行の引当金は{1}あるため、予想損失はカバーされています。', num(EL_TOT), num(EL_PROV)), run: function (a) {
        elBars(a, 1, []);
        a.text('bnv-el-prov', f('引当金 {0} ≥ EL {1} ✓', num(EL_PROV), num(EL_TOT)));
        tone(a, 'bnv-el-prov', 'green');
        a.text('bnv-el-side', hd('引当金') + li('<b>引当金</b>は、銀行が見込む損失に備えて利益から積み立てる資金です。') +
          li('新たに積む引当金は、利益の流れの中で<b>与信関係費用</b>になります。'));
        paint(a, EL_ALL, EL_BOOK + ' bnv-el-tot bnv-el-prov bnv-el-side');
      }, wait: 4000 },
      { line: el.at('conc'), say: f('<b>集中リスク</b>:中小企業向け融資は貸出全体の{0}%ですが、予想損失の{1}%を占めます。', EL_SME_B, EL_SME_L), run: function (a) {
        elBars(a, 1, ['bnv-el-b1']);
        a.text('bnv-el-prov', f('引当金 {0} ≥ EL {1} ✓', num(EL_PROV), num(EL_TOT)));
        tone(a, 'bnv-el-prov', 'green');
        a.text('bnv-el-side', hd('集中リスク') + li('地方銀行の貸出先は、主に少数の業種の地元企業です。') +
          li('地域の景気悪化1つで多くの借り手が同時に影響を受けるため、業種別・借り手別の上限が重要です。'));
        paint(a, EL_ALL, EL_BOOK + ' bnv-el-tot bnv-el-prov bnv-el-side');
      }, wait: 4000 },
      { line: el.at('h3', 'str'), say: f('<b>ストレステスト</b>:景気後退でPDがすべて2倍になると、予想損失は<b>{0}</b>に跳ね上がります。', num(EL_STR)), run: function (a) {
        elBars(a, 2, []);
        a.text('bnv-el-prov', f('引当金 {0} · 不足額 {1}', num(EL_PROV), num(EL_GAP)));
        tone(a, 'bnv-el-prov', 'red');
        a.text('bnv-el-side', hd('ストレステスト') + li('規制当局も銀行自身も「景気が悪化したら?」と問います。') +
          li('シナリオではPD、LGD、担保価値を同時に動かします。'));
        paint(a, EL_ALL, EL_BOOK + ' bnv-el-tot bnv-el-prov bnv-el-side');
      }, wait: 4000 },
      { line: el.at('str'), say: f('追加の引当金{0}は、その年の引当前利益{2}の<b>{1}%</b>を食いつぶします。', num(EL_GAP), EL_EAT, num(EL_PPP)), run: function (a) {
        elBars(a, 2, []);
        a.text('bnv-el-prov', f('不足額 {0} = 引当前利益 {2} の{1}%', num(EL_GAP), EL_EAT, num(EL_PPP)));
        tone(a, 'bnv-el-prov', 'red');
        a.text('bnv-el-side', hd('景気サイクルを通じて') + li('好況期に利益と自己資本を蓄え、不況期にそれを使います。') +
          li('利益を超える損失は、最初のレッスンで学んだクッションである自己資本を減らします。'));
        paint(a, EL_ALL, EL_BOOK + ' bnv-el-tot bnv-el-prov bnv-el-side');
        a.flash('bnv-el-prov');
      }, wait: 4200 },
      { line: el.at('h4', 'cap', 'min'), say: f('予想を<b>超える</b>損失は自己資本でカバーします。自己資本 ÷ リスク・アセット = <b>{0}%</b>。', EL_CR), run: function (a) {
        a.text('bnv-el-rw', hd('リスク・アセット(ウェイトは例示)') + '<div class="bnk-tbl"><table><tr><th>' + 'セグメント' + '</th><th class="n">' + 'EAD' +
          '</th><th class="n">' + 'ウェイト' + '</th><th class="n">' + 'RWA' + '</th></tr>' +
          EL_SEG.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="n">' + r[1] + '</td><td class="n">' + r[4] + '%</td><td class="n">' + (r[1] * r[4] / 100) + '</td></tr>'; }).join('') +
          '<tr><td>' + '有価証券ほか' + '</td><td></td><td></td><td class="n">' + EL_RWO + '</td></tr>' +
          '<tr class="bnk-hl"><td>' + 'RWA合計' + '</td><td></td><td></td><td class="n">' + EL_RWA + '</td></tr></table></div>' +
          li(f('自己資本 {0} ÷ RWA {1} = <b>{2}%</b>', EL_CAP, EL_RWA, EL_CR)));
        a.text('bnv-el-side', hd('バーゼルIIIの要点') + li('リスクの高い資産ほどウェイトが高く、より多くの自己資本が必要です。') +
          li('国際統一基準行:総自己資本8%、CET1 4.5%、加えてバッファー。') +
          li('日本の国内基準行は、最低4%の別の国内基準比率を使います。'));
        paint(a, EL_ALL, 'bnv-el-rw bnv-el-side');
      }, wait: 4600 },
      { line: el.at('jp'), say: '日本語では、credit riskは<b>信用リスク</b>、loan-loss allowanceは<b>貸倒引当金</b>といい、銀行はすべての借り手を<b>債務者区分</b>に分類します。', run: function (a) {
        elBars(a, 1, []);
        a.text('bnv-el-prov', f('引当金 {0} ≥ EL {1} ✓', num(EL_PROV), num(EL_TOT)));
        tone(a, 'bnv-el-prov', 'green');
        a.text('bnv-el-side', hd('日本語では') + li(jp('信用リスク', 'shinyou risuku', 'credit risk')) + li(jp('貸倒引当金', 'kashidaore hikiatekin', 'loan-loss allowance')) +
          li(jp('債務者区分', 'saimusha kubun', 'borrower grade')) + li('正常先 · 要注意先 · 破綻懸念先 · 実質破綻先 · 破綻先'));
        paint(a, EL_ALL, EL_BOOK + ' bnv-el-tot bnv-el-prov bnv-el-side bnv-el-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. KYC and anti-money laundering ======================= */
  /* one month of monitoring at Kaede Bank */
  var AM_F = [['取引', 2000000, 'gray'], ['ルールによるアラート', 4000, 'amber'], ['審査後にエスカレーション', 120, 'red'], ['届出件数(STR)', 30, 'purple']];
  var AM_FP = Math.round(100 * (AM_F[1][1] - AM_F[2][1]) / AM_F[1][1]);
  var AM_MIN = 20, AM_HRS = Math.round(AM_F[1][1] * AM_MIN / 60);
  /* model triage: reviewing the top share of alerts by risk score finds this many of the 30 STR cases */
  var AM_TOP = 40, AM_TOPN = AM_F[1][1] * AM_TOP / 100, AM_HIT = 27, AM_REC = Math.round(100 * AM_HIT / AM_F[3][1]);
  if (AM_FP !== 97 || AM_HRS !== 1333 || AM_TOPN !== 1600 || AM_REC !== 90) throw new Error('kyc-aml: data');
  var am = notes('kyc-aml', [
    ['h1', '# 本人確認(KYC)'],
    ['k1', '本人確認:書類またはeKYC'],
    ['k2', '法人の実質的支配者を特定'],
    ['k3', '取引目的を記録'],
    ['k4', 'リスク評価:低 · 中 · 高'],
    ['k5', '制裁・PEPリストと照合'],
    ['b1', ''],
    ['h2', '# 取引モニタリング'],
    ['r1', 'ルール:分割取引、短期の入出金、高リスク国'],
    ['fun', f('取引{0}件 → アラート{1}件 → エスカレーション{2}件 → 届出{3}件', num(AM_F[0][1]), num(AM_F[1][1]), AM_F[2][1], AM_F[3][1])],
    ['fp', f('アラートの{0}%は誤検知 · 分析担当者約{1}時間', AM_FP, num(AM_HRS))],
    ['b2', ''],
    ['h3', '# 機械学習によるトリアージ'],
    ['ml', f('スコア上位{0}%のアラートに実際の事案の{1}%', AM_TOP, AM_REC)],
    ['hum', '判断するのは人。モデルは順番を決めるだけ'],
    ['b3', ''],
    ['h4', '# 日本'],
    ['law', '犯罪収益移転防止法:本人確認と疑わしい取引の届出'],
    ['fatf', 'FATF審査と金融庁ガイドラインがリスクベース・アプローチを促進']
  ]);
  var AM_K = [['本人確認', '本人確認書類 · eKYC', 'blue'], ['実質的支配者', '実質的支配者', 'blue'], ['取引目的', 'なぜこの口座が必要?', 'blue'], ['リスク評価', '低 · 中 · 高', 'amber'],
    ['スクリーニング', '制裁 · PEP', 'red']];
  var AM_KB = ids('bnv-am-k', 5), AM_KW = ids('bnv-am-kw', 4), AM_FB = ids('bnv-am-f', 4), AM_RU = ids('bnv-am-r', 3);
  var AM_ALL = AM_KB.concat(AM_FB, AM_RU, ['bnv-am-cust', 'bnv-am-rate', 'bnv-am-fp', 'bnv-am-ml', 'bnv-am-side', 'bnv-am-moral']);
  var AM_FW = [460, 390, 320, 250];
  var amKyc = function (a, on) { mark(a, AM_KB, on.map(function (k) { return 'bnv-am-k' + k; }), 'bnk-on'); };
  S.push({
    level: 'adv', id: 'kyc-aml', title: '本人確認(KYC)とマネー・ローンダリング対策', pillar: '規制', file: 'kyc-aml.md',
    tag: '銀行は<b>顧客を知り</b>、マネー・ローンダリングがないか<b>取引を監視</b>し、疑わしいものを届け出なければなりません。',
    code: am.code,
    html: svg(range(4).map(function (k) { var x = 20 + k * 94 + 86; return wire('bnv-am-kw' + k, 'M ' + x + ' 76 L ' + (x + 8) + ' 76', {}); }).join('')) +
      AM_K.map(function (r, k) { return I('bnv-am-k' + k, 20 + k * 94, 40, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 86, h: 72, cls: 'bnk-box ' + r[2] + ' hidden' }); }).join('') +
      I('bnv-am-cust', 20, 130, '', { w: 460, cls: 'card gray hidden' }) +
      I('bnv-am-rate', 20, 300, '', { w: 460, cls: 'bnk-tag hidden' }) +
      [['分割取引', '本人確認の基準額をわずかに下回る現金入金が多数'], ['短期の入出金', '資金が入って数日以内に出ていく'], ['高リスク国', '指定された国・地域との送金']].map(function (r, k) {
        return I('bnv-am-r' + k, 20 + k * 158, 40, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 146, h: 92, cls: 'bnk-box amber hidden' });
      }).join('') +
      AM_F.map(function (r, k) {
        return I('bnv-am-f' + k, 20 + (460 - AM_FW[k]) / 2, 150 + k * 46, '<span>' + r[0] + ' · ' + num(r[1]) + '</span>', { w: AM_FW[k], h: 38, cls: 'bnk-bar bnv-fun ' + r[2] + ' hidden' });
      }).join('') +
      I('bnv-am-fp', 20, 340, '', { w: 460, cls: 'bnk-tag red hidden' }) +
      I('bnv-am-ml', 20, 40, '', { w: 460, cls: 'card purple hidden' }) +
      I('bnv-am-side', 506, 30, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnv-am-moral', 0, 404, 800, '顧客を知り、資金の流れを監視し、おかしなものは届け出る'),
    steps: [
      { line: am.at('h1', 'k1'), say: '口座開設は<b>KYC</b>から始まります。顧客が本人であることを確認します。', run: function (a) {
        amKyc(a, [0]);
        a.text('bnv-am-cust', hd('新規顧客:小島トレーディング(架空)') + li('小さな輸入会社が、オンラインで法人口座を開設します。') +
          li('役員の本人確認はeKYCで、会社の登記も確認済み。'));
        a.text('bnv-am-side', hd('本人確認') + li('個人の場合:写真付き身分証。アプリで確認することが多い(eKYC)。') + li('法人の場合:登記、役員、代表者。'));
        paint(a, AM_ALL, AM_KB.join(' ') + ' bnv-am-cust bnv-am-side');
        wires(a, AM_KW, AM_KW.join(' '));
      }, wait: 3800 },
      { line: am.at('k2', 'k3'), say: '法人では<b>実質的支配者</b>、つまり会社を実際に所有・支配する個人を特定します。そのうえで口座が必要な理由を記録します。', run: function (a) {
        amKyc(a, [1, 2]);
        a.text('bnv-am-cust', hd('小島トレーディング') + li('所有:役員1人が100%保有 → 実質的支配者を特定。') + li('目的:海外仕入先への支払い、店舗からの売上の受け取り。'));
        a.text('bnv-am-side', hd('なぜ重要か') + li('犯罪者は会社を何層も重ねて身を隠します。') + li('申告された目的が、後で「通常」の取引を判断する基準になります。'));
        paint(a, AM_ALL, AM_KB.join(' ') + ' bnv-am-cust bnv-am-side');
        wires(a, AM_KW, AM_KW.join(' '));
      }, wait: 4000 },
      { line: am.at('k4', 'k5'), say: '<b>リスク</b>を評価し、名前を制裁リストやPEPリストと<b>照合</b>します。リスクが高いほど確認が増え、監視も厳しくなります。', run: function (a) {
        amKyc(a, [3, 4]);
        a.text('bnv-am-cust', hd('リスク要因') + li('業種:貿易 · 国際送金 → 高め') + li('仕入先の国:中 · チャネル:オンラインのみ → 高め'));
        a.text('bnv-am-rate', 'リスク評価:中〜高 · 厳格な顧客管理(EDD)');
        tone(a, 'bnv-am-rate', 'amber');
        a.text('bnv-am-side', hd('スクリーニング') + li('<b>制裁対象</b>:銀行が取引してはならない個人や企業。') +
          li('<b>PEPs</b>:特に注意が必要な重要な公的地位にある者。') + li('名前の一致はあいまいなため、ほとんどのヒットは分析担当者が解除します。'));
        paint(a, AM_ALL, AM_KB.join(' ') + ' bnv-am-cust bnv-am-rate bnv-am-side');
        wires(a, AM_KW, AM_KW.join(' '));
      }, wait: 4200 },
      { line: am.at('h2', 'r1'), say: '口座開設後は、<b>取引モニタリング</b>のルールがすべての支払いをスキャンし、マネロンに関連するパターンを探します。', run: function (a) {
        a.text('bnv-am-side', hd('代表的なルール') + li('閾値とパターン。顧客のリスク評価に応じて調整します。') + li('日本では多額の現金取引に本人確認が必要なため、取引の分割は危険信号です。'));
        paint(a, AM_ALL, AM_RU.join(' ') + ' bnv-am-side');
        wires(a, AM_KW, '');
      }, wait: 3800 },
      { line: am.at('fun'), say: f('1か月で<b>{0}</b>件の取引から{1}件のアラートが出ます。分析担当者が{2}件をエスカレーションし、銀行は<b>{3}</b>件の疑わしい取引の届出を行います。', num(AM_F[0][1]), num(AM_F[1][1]), AM_F[2][1], AM_F[3][1]), run: function (a) {
        a.text('bnv-am-side', hd('アラートの絞り込み') + li('棒の長さは実際の比率ではありません。各段階は前の段階よりはるかに小さくなります。') +
          li('<b>STR</b>は当局に提出され、顧客に知らせてはいけません(内報の禁止)。'));
        paint(a, AM_ALL, AM_RU.join(' ') + ' ' + AM_FB.join(' ') + ' bnv-am-side');
        wires(a, AM_KW, '');
      }, wait: 4200 },
      { line: am.at('fp'), say: f('アラートの<b>{0}%</b>は誤検知です。1件{1}分とすると、確認に月約<b>{2}</b>時間の分析工数がかかります。', AM_FP, AM_MIN, num(AM_HRS)), run: function (a) {
        a.text('bnv-am-fp', f('誤検知 {0}% · アラート{1}件 × {2}分 ≈ {3}時間', AM_FP, num(AM_F[1][1]), AM_MIN, num(AM_HRS)));
        a.text('bnv-am-side', hd('コストの問題') + li('緩いルールは多くを捕捉しますが、分析担当者がノイズに埋もれます。') + li('厳しいルールは実際の事案を見逃します。規制当局は文書化されたリスクベースのバランスを求めます。'));
        paint(a, AM_ALL, AM_RU.join(' ') + ' ' + AM_FB.join(' ') + ' bnv-am-fp bnv-am-side');
        wires(a, AM_KW, '');
        a.flash('bnv-am-fp');
      }, wait: 4200 },
      { line: am.at('h3', 'ml', 'hum'), say: f('<b>機械学習</b>モデルが各アラートをスコアリングします。上位{0}%({1}件)に、実際の事案{3}件のうち<b>{2}件</b>が含まれます。', AM_TOP, num(AM_TOPN), AM_HIT, AM_F[3][1]), run: function (a) {
        a.text('bnv-am-ml', hd('モデルによるアラートのトリアージ') +
          '<div class="bnv-split"><div class="bnv-hi" style="width:' + AM_TOP + '%">' + f('上位{0}% · アラート{1}件 · 実際の事案{2}件', AM_TOP, num(AM_TOPN), AM_HIT) + '</div>' +
          '<div class="bnv-lo">' + f('残り · アラート{0}件 · 実際の事案{1}件', num(AM_F[1][1] - AM_TOPN), AM_F[3][1] - AM_HIT) + '</div></div>' +
          li('分析担当者は高スコアから先に、より速く確認します。低スコアも簡易な確認を行い、省略はしません。') +
          li('各スコアには理由が付くため、分析担当者も監査人も根拠を確認できます。'));
        a.text('bnv-am-side', hd('人が関与する仕組み') + li('モデルは作業の順番を決め、届出の判断はすべて人が行います。') +
          li('モデルは検証され、ドリフトを監視し、規制当局に説明されます。'));
        paint(a, AM_ALL, 'bnv-am-ml bnv-am-side');
        wires(a, AM_KW, '');
      }, wait: 4600 },
      { line: am.at('h4', 'law', 'fatf'), say: '日本では<b>犯罪収益移転防止法</b>が本人確認と届出の義務を定め、FATF審査と金融庁のガイドラインがリスクベース・アプローチを促しています。', run: function (a) {
        amKyc(a, []);
        a.text('bnv-am-cust', hd('日本の制度') + li('同法は口座開設時や特定取引時の本人確認、記録の保存、疑わしい取引の届出を求めています。') +
          li('2021年のFATF対日審査と金融庁のAML/CFTガイドラインを受け、銀行は顧客情報とリスク評価を更新しました。'));
        a.text('bnv-am-side', hd('日本語では') + li(jp('本人確認', 'honnin kakunin', 'identity verification')) + li(jp('実質的支配者', 'jisshitsuteki shihaisha', '実質的支配者')) +
          li(jp('疑わしい取引の届出', 'utagawashii torihiki no todokede', 'STR')));
        paint(a, AM_ALL, AM_KB.join(' ') + ' bnv-am-cust bnv-am-side');
        wires(a, AM_KW, AM_KW.join(' '));
      }, wait: 4600 },
      { line: am.at('h1', 'h2', 'h3'), say: '開始時のKYC、毎日のモニタリング、おかしなときの届出、そしてリスクの高い事案に人を向けるAI。', run: function (a) {
        amKyc(a, []);
        a.text('bnv-am-fp', f('誤検知 {0}% · アラート{1}件 × {2}分 ≈ {3}時間', AM_FP, num(AM_F[1][1]), AM_MIN, num(AM_HRS)));
        a.text('bnv-am-side', hd('覚えておこう') + li('AMLは任意ではなく法的義務です。不備があれば罰金や業務改善命令が科されます。') + li('口座開設時の顧客データが良ければ、その後のすべてのステップがうまく機能します。'));
        paint(a, AM_ALL, AM_RU.join(' ') + ' ' + AM_FB.join(' ') + ' bnv-am-side bnv-am-moral');
        wires(a, AM_KW, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Digital banking and AI use cases ======================= */
  /* one day of online transfers at Kaede Bank and a fraud model at two thresholds: [threshold, flagged, fraud caught] */
  var AI_N = 100000, AI_FR = 50;
  var AI_TH = [['0.9', 150, 30], ['0.7', 600, 45]];
  var aiPrec = function (t) { return (100 * t[2] / t[1]).toFixed(1); }, aiRec = function (t) { return Math.round(100 * t[2] / AI_FR); };
  var aiFalse = function (t) { return t[1] - t[2]; };
  if (aiPrec(AI_TH[0]) !== '20.0' || aiRec(AI_TH[0]) !== 60 || aiPrec(AI_TH[1]) !== '7.5' || aiRec(AI_TH[1]) !== 90 || aiFalse(AI_TH[0]) !== 120 || aiFalse(AI_TH[1]) !== 555) throw new Error('digital-and-ai: data');
  var ai = notes('digital-and-ai', [
    ['h1', '# オープンバンキング'],
    ['api', 'フィンテックアプリ → 銀行API(顧客の同意あり)'],
    ['jp1', '日本2017年:電子決済等代行業者の登録制'],
    ['b1', ''],
    ['h2', '# 銀行のAI活用事例'],
    ['uc', '不正検知 · 与信スコアリング · AMLトリアージ · 書類 · アシスタント'],
    ['b2', ''],
    ['h3', '# 不正検知モデル:閾値を選ぶ'],
    ['day', f('1日{0}件の振込のうち不正は{1}件', num(AI_N), AI_FR)],
    ['t1', f('スコア ≥ {0}:{1}件を検知、{2}件を捕捉 · 不正の{3}%', AI_TH[0][0], AI_TH[0][1], AI_TH[0][2], aiRec(AI_TH[0]))],
    ['t2', f('スコア ≥ {0}:{1}件を検知、{2}件を捕捉 · 不正の{3}%', AI_TH[1][0], AI_TH[1][1], AI_TH[1][2], aiRec(AI_TH[1]))],
    ['b3', ''],
    ['h4', '# 生成AI'],
    ['gen', '行員向けアシスタント:マニュアルから出典付きで回答'],
    ['b4', ''],
    ['h5', '# モデル・リスク管理'],
    ['mr', '説明 · バイアス検証 · ドリフト監視 · 人による承認'],
    ['b5', ''],
    ['jp', '# 不正検知 · 生成AI · 説明可能性']
  ]);
  var AI_UC = [['不正検知', '全支払をスコア化', 'red'], ['与信スコアリング', '中小企業の審査を迅速化', 'blue'], ['AMLトリアージ', 'アラートを順位づけ', 'amber'],
    ['文書AI', '申込書や身分証を読み取る', 'purple'], ['行員向けアシスタント', 'マニュアル検索', 'green'], ['顧客向けチャット', '簡単な質問に回答', 'green']];
  var AI_U = ids('bnv-ai-u', 6), AI_T = ids('bnv-ai-t', 2);
  var AI_P = ['bnv-ai-tx', 'bnv-ai-mdl', 'bnv-ai-ok', 'bnv-ai-chk', 'bnv-ai-blk'];
  var AI_PW = ['bnv-ai-w0', 'bnv-ai-w1', 'bnv-ai-w2', 'bnv-ai-w3'];
  var AI_OW = ['bnv-ai-w4', 'bnv-ai-w5'];
  var AI_ALL = AI_U.concat(AI_T, AI_P, ['bnv-ai-fin', 'bnv-ai-gw', 'bnv-ai-core', 'bnv-ai-con', 'bnv-ai-gen', 'bnv-ai-side', 'bnv-ai-moral']);
  var aiTile = function (t, k, hl) {
    return hd(f('閾値 {0}', t[0])) + li(f('検知 {0} · 捕捉した不正 {1}/{2}', t[1], t[2], AI_FR)) +
      li(f('捕捉率(再現率)<b>{0}%</b> · 検知のうち不正(適合率)<b>{1}%</b>', aiRec(t), aiPrec(t))) +
      li(f('止められた正当な顧客:<b>{0}</b>', aiFalse(t)), hl ? 'bnk-bad' : '');
  };
  S.push({
    level: 'adv', id: 'digital-and-ai', title: 'デジタルバンキングとAI活用事例', pillar: 'デジタル&AI', file: 'digital-ai.md',
    tag: '銀行はパートナーに<b>API</b>を公開し、不正・与信・AMLに<b>AI</b>を活用します。その際は厳格な<b>モデル・リスク</b>管理を行います。',
    code: ai.code,
    html: svg(wire('bnv-ai-w4', 'M 150 100 L 176 100', {}) + wire('bnv-ai-w5', 'M 306 100 L 332 100', {}) +
      wire('bnv-ai-w0', 'M 120 96 L 146 96', {}) + wire('bnv-ai-w1', 'M 286 80 L 330 58', {}) + wire('bnv-ai-w2', 'M 286 96 L 330 96', {}) +
      wire('bnv-ai-w3', 'M 286 112 L 330 136', {})) +
      I('bnv-ai-fin', 20, 70, '<b>フィンテックアプリ</b><small>家計簿サービス</small>', { w: 130, h: 60, cls: 'bnk-box purple hidden' }) +
      I('bnv-ai-gw', 178, 70, '<b>銀行API</b><small>ゲートウェイ · OAuth</small>', { w: 126, h: 60, cls: 'bnk-box blue hidden' }) +
      I('bnv-ai-core', 334, 70, '<b>勘定系システム</b><small>残高 · 明細</small>', { w: 146, h: 60, cls: 'bnk-box green hidden' }) +
      I('bnv-ai-con', 20, 160, '', { w: 460, cls: 'card gray hidden' }) +
      AI_UC.map(function (r, k) {
        return I('bnv-ai-u' + k, 20 + (k % 3) * 158, 40 + Math.floor(k / 3) * 104, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 146, h: 92, cls: 'bnk-box ' + r[2] + ' hidden' });
      }).join('') +
      I('bnv-ai-tx', 20, 66, '<b>振込</b><small>¥480,000 · 新規の振込先</small>', { w: 100, h: 60, cls: 'bnk-box gray hidden' }) +
      I('bnv-ai-mdl', 148, 66, '<b>不正検知モデル</b><small>スコア 0–1</small>', { w: 136, h: 60, cls: 'bnk-box purple hidden' }) +
      I('bnv-ai-ok', 332, 30, '<b>許可</b>', { w: 148, h: 40, cls: 'bnk-box green hidden' }) +
      I('bnv-ai-chk', 332, 76, '<b>顧客に確認</b>', { w: 148, h: 40, cls: 'bnk-box amber hidden' }) +
      I('bnv-ai-blk', 332, 122, '<b>保留</b>', { w: 148, h: 40, cls: 'bnk-box red hidden' }) +
      AI_TH.map(function (t, k) { return I('bnv-ai-t' + k, 20 + k * 236, 190, '', { w: 224, cls: 'card ' + (k ? 'amber' : 'blue') + ' hidden' }); }).join('') +
      I('bnv-ai-gen', 20, 40, '', { w: 460, cls: 'card green hidden' }) +
      I('bnv-ai-side', 506, 30, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnv-ai-moral', 0, 404, 800, 'AIは人の判断を助ける所に使い、すべてのモデルを統制する'),
    steps: [
      { line: ai.at('h1', 'api'), say: '<b>オープンバンキング</b>では、顧客はパスワードを共有せずに、フィンテックアプリが銀行のAPI経由で残高を読み取ることを許可します。', run: function (a) {
        a.text('bnv-ai-con', hd('同意') + li('顧客は銀行のサイトでログインし、アプリが見られる範囲と期間を承認します。') +
          li('アプリが受け取るのは<b>トークン</b>で、顧客のパスワードではありません。顧客はいつでも取り消せます。'));
        a.text('bnv-ai-side', hd('オープンAPI') + li('銀行は残高、取引明細、決済のAPIを公開します。') + li('パートナーはその上に家計簿、会計、決済などのサービスを構築します。'));
        paint(a, AI_ALL, 'bnv-ai-fin bnv-ai-gw bnv-ai-core bnv-ai-con bnv-ai-side');
        wires(a, AI_PW.concat(AI_OW), AI_OW.join(' '));
        a.send('bnv-ai-fin', 'bnv-ai-gw', 'トークン');
        a.later(700, function () { a.send('bnv-ai-core', 'bnv-ai-fin', '残高'); });
      }, wait: 4200 },
      { line: ai.at('jp1'), say: '日本では<b>2017年の銀行法改正</b>でこうした事業者の登録制度ができ、銀行にAPI公開を促しました。', run: function (a) {
        a.text('bnv-ai-con', hd('日本') + li('事業者は電子決済等代行業者として登録します。') +
          li('銀行と登録事業者は、セキュリティと損失の責任分担を定めた契約を結びます。'));
        a.text('bnv-ai-side', hd('なぜ重要だったか') + li('以前は多くのアプリが顧客のパスワードでログインしていました(「スクレイピング」)。') + li('同意に基づくAPIのほうが安全で、管理もしやすくなります。'));
        paint(a, AI_ALL, 'bnv-ai-fin bnv-ai-gw bnv-ai-core bnv-ai-con bnv-ai-side');
        wires(a, AI_PW.concat(AI_OW), AI_OW.join(' '));
      }, wait: 4200 },
      { line: ai.at('h2', 'uc'), say: '銀行内部では、<b>AI</b>がすでに不正検知、与信判断、AMLアラート、書類の読み取り、質問への回答に役立っています。', run: function (a) {
        a.text('bnv-ai-side', hd('AIが向いている所') + li('判断の数が多く、データが豊富で、学習できる明確な結果があること。') +
          li('顧客向けの用途は最も厳しく管理されます。行内アシスタントが最初の一歩になることが多いです。'));
        paint(a, AI_ALL, AI_U.join(' ') + ' bnv-ai-side');
        wires(a, AI_PW.concat(AI_OW), '');
      }, wait: 4000 },
      { line: ai.at('h3', 'day'), say: f('<b>不正検知</b>:モデルがすべての振込をミリ秒単位でスコアリングします。1日{0}件の振込のうち、約{1}件が不正です。', num(AI_N), AI_FR), run: function (a) {
        a.text('bnv-ai-side', hd('リアルタイムのスコアリング') + li('特徴量:金額、新規の振込先、端末、場所、時刻、顧客の普段のパターン。') +
          li('スコアで判断:許可、顧客に確認、または保留。'));
        paint(a, AI_ALL, AI_P.join(' ') + ' bnv-ai-side');
        wires(a, AI_PW.concat(AI_OW), AI_PW.join(' '));
        a.send('bnv-ai-tx', 'bnv-ai-mdl', '0.82');
        a.later(700, function () { a.send('bnv-ai-mdl', 'bnv-ai-chk', '確認'); });
      }, wait: 4200 },
      { line: ai.at('t1'), say: f('厳しい閾値<b>{0}</b>では、{1}件の振込を検知し、不正{3}件のうち<b>{2}</b>件を捕捉します。誤検知は少ないものの、捕捉率は{4}%です。', AI_TH[0][0], AI_TH[0][1], AI_TH[0][2], AI_FR, aiRec(AI_TH[0])), run: function (a) {
        a.text('bnv-ai-t0', aiTile(AI_TH[0], 0, false));
        a.text('bnv-ai-side', hd('適合率と再現率') + li('<b>再現率</b>:全不正のうち捕捉できた割合。') + li('<b>適合率</b>:検知のうち実際に不正だった割合。'));
        paint(a, AI_ALL, AI_P.join(' ') + ' bnv-ai-t0 bnv-ai-side');
        wires(a, AI_PW.concat(AI_OW), AI_PW.join(' '));
      }, wait: 4400 },
      { line: ai.at('t2'), say: f('閾値を<b>{0}</b>に下げると不正の{1}%を捕捉できますが、正当な顧客<b>{2}</b>人が止められます。閾値は経営判断です。', AI_TH[1][0], aiRec(AI_TH[1]), aiFalse(AI_TH[1])), run: function (a) {
        a.text('bnv-ai-t0', aiTile(AI_TH[0], 0, false));
        a.text('bnv-ai-t1', aiTile(AI_TH[1], 1, true));
        a.text('bnv-ai-side', hd('トレードオフ') + li('不正の見逃しはお金と信頼を失い、誤検知は顧客を困らせ、コールセンターを混雑させます。') +
          li('多くの銀行は、ブロックせずに顧客に確認を求める中間帯を設けています。'));
        paint(a, AI_ALL, AI_P.join(' ') + ' bnv-ai-t0 bnv-ai-t1 bnv-ai-side');
        wires(a, AI_PW.concat(AI_OW), AI_PW.join(' '));
      }, wait: 4600 },
      { line: ai.at('h4', 'gen'), say: '<b>生成AI</b>はまず行内から始めることが多く、商品マニュアルや規程をもとに行員の質問に出典付きで答えるアシスタントがその例です。', run: function (a) {
        a.text('bnv-ai-gen', hd('行員向けアシスタント(行内)') + li('質問:「個人事業主が口座を開設するには、どんな書類が必要ですか?」') +
          li('回答は銀行のマニュアルから作成され、各出典ページへのリンクが付きます。') +
          li('ガードレール:顧客データは外部に送らない、回答は出典と照合、フィードバックボタン。'));
        a.text('bnv-ai-side', hd('なぜ行内から始めるか') + li('顧客に届く前に、行員が誤った回答に気づけます。') + li('支店やコールセンターの時間を節約できます。'));
        paint(a, AI_ALL, 'bnv-ai-gen bnv-ai-side');
        wires(a, AI_PW.concat(AI_OW), '');
      }, wait: 4400 },
      { line: ai.at('h5', 'mr'), say: '<b>モデル・リスク管理</b>:すべてのモデルを文書化・検証・説明し、バイアスを検証して監視し、人が承認します。', run: function (a) {
        a.text('bnv-ai-gen', hd('モデル・リスクのチェックリスト') + li('<b>説明</b>:融資を断る場合、顧客が理解できる理由が必要です。') +
          li('<b>公平性</b>:顧客グループ間で結果を検証します。') + li('<b>ドリフト</b>:不正のパターンは変わるため、監視して再学習します。') +
          li('<b>プライバシー</b>:日本の個人情報保護法(APPI)と銀行のデータ規程に従います。'));
        a.text('bnv-ai-side', hd('3線モデル') + li('業務部門がモデルを所有し、リスク管理部門が検証し、内部監査がプロセスを確認します。'));
        paint(a, AI_ALL, 'bnv-ai-gen bnv-ai-side');
        wires(a, AI_PW.concat(AI_OW), '');
      }, wait: 4600 },
      { line: ai.at('jp'), say: '日本語では、fraud detectionは<b>不正検知</b>、generative AIは<b>生成AI</b>、explainabilityは<b>説明可能性</b>です。', run: function (a) {
        a.text('bnv-ai-side', hd('日本語では') + li(jp('不正検知', 'fusei kenchi', 'fraud detection')) + li(jp('生成AI', 'seisei AI', '生成AI')) +
          li(jp('説明可能性', 'setsumei kanousei', 'explainability')));
        paint(a, AI_ALL, AI_U.join(' ') + ' bnv-ai-side bnv-ai-moral');
        wires(a, AI_PW.concat(AI_OW), '');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'credit-risk-expected-loss': {
      facts: [
        ['予想損失(EL)', 'PD × LGD × EAD:平均的に見込む損失。金利と引当金でカバー'],
        ['非予想損失', '不況期に平均を超える損失。自己資本でカバー'],
        ['リスク・アセット(RWA)', '資産にリスク・ウェイトを掛けたもの。自己資本比率はRWAに対して測る'],
        ['バーゼルIIIの最低基準', '国際統一基準行:CET1 4.5%、Tier 1 6%、総自己資本8%、加えて2.5%の資本保全バッファー'],
        ['日本', '海外拠点のない銀行は最低4%の国内基準を使い、引当のために借り手を債務者区分に分類します']
      ],
      pitfalls: [
        'ELを1件の融資の予測とみなすこと。ELは多数の融資の平均です。',
        '集中を無視すること。件数で分散して見える貸出も、地元の1業種に依存していることがあります。',
        'PDだけでストレステストを行うこと。通常は担保価値とLGDも同時に悪化します。'
      ],
      uses: [
        '信用リスク部門はPD・LGD・EADのモデルを推計し、毎年検証します。',
        'プライシングツールは、各貸出金利に予想損失と資本コストを上乗せします。',
        'ストレステストの結果は資本計画と取締役会のリスクアペタイトに反映されます。'
      ],
      interview: [
        { q: '予想損失と非予想損失の違いは何ですか?', a: '予想損失は平均的な損失(PD × LGD × EAD)で、貸出金利に織り込み、引当金を積みます。非予想損失は不況期に平均を上回るぶれで、自己資本で吸収する必要があります。' },
        { q: '住宅ローンが無担保の個人ローンより少ない自己資本で済むのはなぜですか?', a: 'PDが低く、住宅を担保とするためLGDも低いので、リスク・ウェイトが低く、貸出1円あたりの必要自己資本が少なくなります。' }
      ]
    },
    'kyc-aml': {
      facts: [
        ['KYC / CDD', '本人確認 / 顧客管理:本人、実質的支配者、取引目的、リスク評価'],
        ['EDD', '高リスク顧客への厳格な顧客管理:追加書類、資金源の確認、上級管理者の承認'],
        ['取引モニタリング', '通常と異なる取引を検知し、人の審査に回すルールとモデル'],
        ['STR', '当局への疑わしい取引の届出。顧客に知らせてはならない'],
        ['日本', '犯罪収益移転防止法が本人確認と届出の義務を定め、金融庁が銀行のAML/CFTを監督する']
      ],
      pitfalls: [
        'KYCを一度行ったきりで更新しないこと。顧客情報は最新に保つ必要があり、高リスクほど頻繁に更新します。',
        '実際の事案を引き続き捕捉できるか検証せずに、アラート件数を減らすためだけにルールを調整すること。',
        '人の審査や監査証跡なしに、モデルにアラートを自動クローズさせること。'
      ],
      uses: [
        '口座開設アプリは、eKYC、制裁スクリーニング、リスク評価を数分で行います。',
        '銀行内の金融情報部門がアラートを調査し、疑わしい取引を届け出ます。',
        'モデルによるトリアージでアラートを順位付けし、分析担当者が最もリスクの高いものから確認します。'
      ],
      interview: [
        { q: 'AMLシステムで誤検知が多いのはなぜですか?', a: 'ルールは実際の事案を見逃さないよう設定され、通常の行動も多様なため、多くのアラートは正当な取引と判明します。コストは分析担当者の時間であり、だからこそ銀行はルールを調整し、モデルによるトリアージを加えます。' },
        { q: '実質的支配者とは何で、なぜ特定するのですか?', a: '最終的に会社を所有または支配する自然人です。犯罪者は会社を何層も重ねて身を隠すため、銀行は法人顧客の背後にいる実際の人物を知る必要があります。' }
      ]
    },
    'digital-and-ai': {
      facts: [
        ['オープンバンキングAPI', '顧客の同意のもと、認可されたパートナーがデータにアクセスしたり決済を開始したりできる銀行のインターフェース'],
        ['電子決済等代行業者', '2017年の銀行法改正で創設された、日本の登録制の電子決済等代行業者'],
        ['適合率 / 再現率', '検知のうち実際の事案の割合 / 実際の事案のうち検知された割合'],
        ['モデル・リスク', 'モデルの誤り、誤用、データとの不適合から生じる損失のリスク'],
        ['APPI', '顧客データの利用を規律する日本の個人情報保護法']
      ],
      pitfalls: [
        '不正検知モデルを正解率で評価すること。100,000件中不正が50件なら、何も検知しないモデルでも99.95%「正確」です。',
        '行内で人のチェックを伴う実績を積む前に、生成AIを顧客向けに出すこと。',
        'バイアスを含む過去の判断で与信モデルを学習させ、その出力を客観的と呼ぶこと。'
      ],
      uses: [
        '振込、カード、ログインのリアルタイム不正スコアリング。',
        '文書AIが口座開設や融資の申込書を読み取り、手入力を削減。',
        '支店やコールセンターの行員向けに、銀行のマニュアルに基づく行内アシスタント。'
      ],
      interview: [
        { q: '不正検知モデルの閾値はどう決めますか?', a: '不正の見逃しのコストと誤検知のコスト(顧客の負担、コールセンターの負荷)を比較して決めます。顧客に確認を求める中間帯を設けることも多く、適合率と再現率を定期的に見直します。' },
        { q: '与信スコアリングモデルにはどんな統制をかけますか?', a: '文書化と独立した検証、各判断の説明可能な理由、グループ間の公平性テスト、ドリフト監視、人による上書きと承認、そしてデータ保護規則の遵守です。' }
      ]
    }
  });
})();
