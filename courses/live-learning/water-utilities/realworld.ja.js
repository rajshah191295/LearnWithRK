/* Water & Utilities track: Real-world lessons (level 'pro'):
 * a client project cutting non-revenue water, the Japan water market (shrinking demand, mergers, PPP),
 * and an incident: a trunk main burst at dawn.
 * Stage is 800 x 450 px; NOTES panel, step `line` numbers are 0-indexed note lines.
 * Every step paints its full end state; every number comes from the fixed data below, with checks that throw.
 * People, companies and figures are fictional examples; Japan facts are structural, as of 2026.
 * Every class and id starts with twaterutili- (CSS: realworld.css, shared kit in core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'twaterutili-';
  var TONES = 'gray blue green red amber purple';
  var lst = function (s) { return Array.isArray(s) ? s : String(s).split(/\s+/).filter(Boolean); };
  var mk = function (p) { return function (keys) { return lst(keys).map(function (k) { return p + k; }); }; };
  var paint = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var tf = function (tpl) { var args = arguments; return tpl.replace(/\{(\d)\}/g, function (m, n) { return args[+n + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var box = function (id, x, y, w, html, t, more, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + (t || 'gray') + ' ' + P + 'box hidden' + (more ? ' ' + more : '') }); };
  var chip = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: P + 'chip ' + (t || 'gray') + ' hidden' }); };
  var moral = function (id, text) { return I(id, 40, 398, '<span>' + text + '</span>', { w: 720, cls: 'moral hidden' }); };
  var field = function (label, val, vid) { return '<div class="field"><i>' + label + '</i>' + tf('<b id="{0}">', vid || '') + val + '</b></div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var S = [];

  /* ======================= 1. Case: cutting non-revenue water ======================= */
  (function () {
    var p = P + 'r1-', ids = mk(p);
    /* m³ per day: before and after the 3-year programme */
    var B = { billed: 46800, unbilled: 600, app: 2400, real: 10200 };
    B.input = B.billed + B.unbilled + B.app + B.real;
    B.nrw = B.input - B.billed;
    /* real-loss levers: [label, m³/day saved, tone] */
    var LEV = [['水圧管理', 1500, 'blue'], ['計画的な漏水調査', 1800, 'green'], ['より速く確かな修理', 600, 'amber'], ['管の更新', 300, 'purple']];
    var REALCUT = LEV.reduce(function (s, l) { return s + l[1]; }, 0), APPCUT = 1000;
    var A = { unbilled: B.unbilled, app: B.app - APPCUT, real: B.real - REALCUT, billed: B.billed + APPCUT };
    A.input = A.billed + A.unbilled + A.app + A.real;
    A.nrw = A.input - A.billed;
    var pc = function (o) { return Math.round(1000 * o.nrw / o.input) / 10; };
    var COSTP = 40, PRICE = 171, CAPEX = 300;           /* ¥/m³ production cost, ¥/m³ average tariff, ¥M programme cost */
    var VR = REALCUT * COSTP * 365 / 1e6, VA = APPCUT * PRICE * 365 / 1e6;
    var VT = Math.round(VR + VA), PAY = Math.round(10 * CAPEX / (VR + VA)) / 10;
    var PILOT = [900, 450];
    if (B.input !== 60000 || B.nrw !== 13200 || pc(B) !== 22 || REALCUT !== 4200 || A.real !== 6000 || A.app !== 1400 ||
      A.input !== 55800 || A.nrw !== 8000 || pc(A) !== 14.3 || Math.round(VR) !== 61 || Math.round(VA) !== 62 || VT !== 124 || PAY !== 2.4)
      throw new Error('nrw-programme: data');

    var PH = [['フェーズ 1：現状把握', '1〜3 か月目'], ['フェーズ 2：試行', '4〜9 か月目'], ['フェーズ 3：全面展開', '10〜36 か月目']];
    var PHI = ids('p0 p1 p2');
    var html = box(p + 'client', 20, 14, 262, hd('桜川市水道局') + '<small>人口 180,000 · 無収水率 ' + pc(B) + '%。目標：3 年で 15% 未満。</small>', 'blue');
    PH.forEach(function (ph, k) { html += chip(PHI[k], 300 + 162 * k, 14, 154, '<b>' + ph[0] + '</b><br>' + ph[1], 'gray'); });
    var ROWS = [['配水量', 'input'], ['有収', 'billed'], ['無収の許可使用量', 'unbilled'], ['見かけの損失', 'app'], ['物理的損失', 'real'], ['無収水量', 'nrw']];
    html += box(p + 'bal', 20, 124, 340, hd('水収支（m³/日）') + tf('<table class="{0}r1-tbl"><tr><th></th><th>前</th><th>後</th></tr>', P) +
      ROWS.map(function (r) {
        return tf('<tr class="{0}"><td>{1}</td><td>{2}</td><td id="{3}">–</td></tr>', r[1] === 'nrw' ? P + 'r1-nrw' : '', r[0], fmt(B[r[1]]), p + 'a-' + r[1]);
      }).join('') + tf('<tr class="{0}r1-nrw"><td>無収水率</td><td>{1}%</td><td id="{2}">–</td></tr>', P, pc(B), p + 'a-pc') + '</table>', 'gray');
    html += chip(p + 'pilot', 380, 74, 400, tf('試行ブロック：漏水 {0} → {1} m³/日（−50%）', PILOT[0], PILOT[1]), 'green');
    var LR = ids('l0 l1 l2 l3');
    html += box(p + 'lev', 380, 112, 400, hd('物理的損失：4 つの手段（削減 m³/日）') + LEV.map(function (l, k) {
      return tf('<div id="{0}" class="{1}r1-r {2}"><b>{3}</b>', LR[k], P, l[2], l[0]) +
        tf('<span class="{0}hbar"><i style="--v:{1}"></i></span><em>{2}</em></div>', P, Math.round(100 * l[1] / 1800), fmt(l[1]));
    }).join('') + tf('<small>見かけの損失：メーター交換と請求データの整備で −{0}</small>', fmt(APPCUT)), 'gray');
    html += box(p + 'val', 380, 112, 400, hd('年間の効果') + field('物理的損失の削減', tf('¥{0}M', Math.round(VR))) +
      field('見かけの損失の請求化', tf('¥{0}M', Math.round(VA))) + field('費用 ¥' + CAPEX + 'M · 回収期間', PAY + ' 年'), 'green');
    html += box(p + 'les', 380, 262, 400, hd('プロジェクトの教訓') +
      ['進み具合を決めるのはソフトではなく夜間の作業班', 'ブロック境界を閉じる前に GIS のバルブ情報を直す', '水圧を下げる前に住民に知らせる'].map(function (t) {
        return tf('<div class="amber {0}row"><i class="{0}sw"></i><b>{1}</b></div>', P, t);
      }).join(''), 'amber');
    html += moral(p + 'moral', 'まず水収支、次に試行、効果のあるものを広げる。');
    var ALL = ids('client bal pilot lev val les moral').concat(PHI);

    var st = function (a, on, o) {
      o = o || {};
      paint(a, ALL, ids(on));
      ROWS.forEach(function (r) { a.text(p + 'a-' + r[1], o.after ? fmt(A[r[1]]) : '–'); });
      a.text(p + 'a-pc', o.after ? pc(A) + '%' : '–');
      PHI.forEach(function (id, k) { tone(a, id, o.ph === k ? 'blue' : o.ph > k ? 'green' : 'gray'); });
      mark(a, LR, o.lev ? LR : [], P + 'on');
    };

    S.push({
      level: 'pro', id: 'nrw-programme', title: '事例：無収水を減らす', pillar: 'クライアント案件', file: 'nrw-case.md',
      tag: '3 年のプロジェクトで市の無収水率を <b>22% から 14.3%</b> に下げます。水収支を測り、試行で方法を確かめ、効果のある手段を広げます。',
      code: [
        '# クライアント：桜川市水道局（架空）',
        '人口 180,000 · 配水量 60,000 m³/日 · 無収水率 22%',
        '依頼：3 年以内に無収水率 15% 未満',
        '',
        '# フェーズ 1（1〜3 か月目）：現状把握',
        '有収 46,800 · 無収 600',
        '見かけ 2,400 · 物理的 10,200 → NRW 13,200',
        '',
        '# フェーズ 2（4〜9 か月目）：3 ブロックで試行',
        '漏水 900 → 450 m³/日：この方法はここで効く',
        '',
        '# 物理的損失：4 つの手段（削減 m³/日）',
        '水圧管理 1,500 · 計画的な漏水調査 1,800',
        'より速く確かな修理 600 · 管の更新 300',
        '見かけの損失：メーター交換、請求データ整備 → −1,000',
        '',
        '# フェーズ 3（10〜36 か月目）：全ブロックへ展開',
        '',
        '# 3 年後の結果',
        '物理的 10,200 → 6,000 · 見かけ 2,400 → 1,400',
        '配水量 55,800 · NRW 8,000 = 14.3%',
        '',
        '# 年間の効果',
        '物理的：4,200 × ¥40 × 365 ≈ ¥61M',
        '見かけ：1,000 × ¥171 × 365 ≈ ¥62M · 費用 ¥300M → 回収 2.4 年',
        '',
        '# 教訓',
        '進み具合を決めるのはソフトではなく夜間の作業班',
        'ブロック境界を閉じる前に GIS のバルブ情報を直す',
        '',
        '# まとめ',
        'まず水収支、次に試行、効果のあるものを広げる'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'あなたのコンサルチームは架空の <b>桜川市水道局</b> に雇われました。人口 180,000、無収水率 22%、目標は <b>3 年で 15% 未満</b> です。',
          run: function (a) { st(a, 'client p0 p1 p2', { ph: -1 }); a.flash(p + 'client'); }, wait: 4200 },
        { line: [4, 5, 6], say: '<b>フェーズ 1</b> では、メーター、請求、夜間流量から水収支をつくります。最大の塊は 1 日 10,200 m³ の物理的損失です。',
          run: function (a) { st(a, 'client p0 p1 p2 bal', { ph: 0 }); a.flash(p + 'bal'); }, wait: 4200 },
        { line: [8, 9], say: '<b>フェーズ 2</b> では 3 つの配水ブロックで方法を試します。漏水は 1 日 900 から 450 m³ に半減し、市は拡大に合意します。',
          run: function (a) { st(a, 'client p0 p1 p2 bal pilot', { ph: 1 }); a.flash(p + 'pilot'); }, wait: 4200 },
        { line: [11, 12, 13], say: '物理的損失は <b>4 つの手段</b> で減らします。夜間の減圧、隠れた漏水を探す作業班、修理の迅速化、最も悪い管の更新です。',
          run: function (a) { st(a, 'client p0 p1 p2 bal pilot lev', { ph: 1, lev: 1 }); a.flash(LR); }, wait: 4400 },
        { line: [14], say: '見かけの損失も減ります。少なく計る古いメーターを交換し、<b>請求データを整備</b> して、1 日 1,000 m³ が請求されるようになります。',
          run: function (a) { st(a, 'client p0 p1 p2 bal pilot lev', { ph: 1, lev: 1 }); a.flash(p + 'lev', P + 'hl'); }, wait: 4000 },
        { line: [16], say: '<b>フェーズ 3</b> では、続く 27 か月で全ブロックに展開し、水道局と毎週 KPI を確認します。',
          run: function (a) { st(a, 'client p0 p1 p2 bal lev', { ph: 2, lev: 1 }); a.flash(PHI[2]); }, wait: 3800 },
        { line: [18, 19, 20], say: '3 年後：物理的損失 6,000、見かけ 1,400。漏れが減ったので配水量は 55,800 に下がり、無収水率は <b>14.3%</b>。目標達成です。',
          run: function (a) { st(a, 'client p0 p1 p2 bal lev', { ph: 3, lev: 1, after: 1 }); a.flash(ids('a-nrw a-pc')); }, wait: 4400 },
        { line: [22, 23, 24], say: '効果：生産費の節約が年約 ¥61M、新たに請求できた水が約 ¥62M。¥300M の取り組みは <b>2.4 年</b> で回収できます。',
          run: function (a) { st(a, 'client p0 p1 p2 bal val', { ph: 3, after: 1 }); a.flash(p + 'val'); }, wait: 4400 },
        { line: [26, 27, 28], say: '教訓：進み具合を決めるのは夜間の作業班、GIS のバルブ情報の誤りで 2 つのブロック境界が崩れた、水圧の変更は先に住民に知らせる。',
          run: function (a) { st(a, 'client p0 p1 p2 bal val les', { ph: 3, after: 1 }); a.flash(p + 'les'); }, wait: 4400 },
        { line: [30, 31], say: 'この流れは多くの水道案件に当てはまります。水収支を測り、小さく確かめ、効果のあるものだけを広げます。',
          run: function (a) { st(a, 'client p0 p1 p2 bal val les moral', { ph: 3, after: 1 }); }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. The Japan water market ======================= */
  (function () {
    var p = P + 'r2-', ids = mk(p);
    /* fictional prefecture: billed volume index (2000 = 100); years after 2025 are a forecast */
    var DEM = [[2000, 100], [2010, 94], [2020, 87], [2030, 80], [2040, 72], [2050, 64]];
    /* five towns: [name, billed volume M m³ a year, cost ¥ per m³, tone] */
    var TOWNS = [['Asahi', 14, 190], ['Kitano', 4.5, 260], ['Mizuho', 2.8, 300], ['Hikari', 1.6, 340], ['Yamabe', 1.1, 380]];
    var VOL = Math.round(10 * TOWNS.reduce(function (s, t) { return s + t[1]; }, 0)) / 10;
    var COST = Math.round(TOWNS.reduce(function (s, t) { return s + t[1] * t[2]; }, 0));
    var SAVE = 450;
    var AVG = Math.round(COST / VOL), AVG2 = Math.round((COST - SAVE) / VOL), CUT = Math.round(100 * SAVE / COST);
    if (VOL !== 24 || COST !== 5632 || AVG !== 235 || AVG2 !== 216 || CUT !== 8 || DEM[5][1] !== 64) throw new Error('japan-water-market: data');

    var html = box(p + 'who', 20, 14, 360, hd('日本の水道は誰が運営しているか') + '<small>主に市町村が、独自の会計を持つ公営企業として運営。小規模なものも多い。費用は料金でまかなう。</small>', 'blue', '', 84);
    var PR = [['pr0', '利用者の減少：収入が毎年減る', 'red'], ['pr1', '成長期の管が更新時期を迎える', 'amber'], ['pr2', '技術者の減少、退職間近の人も多い', 'purple']];
    var PRI = PR.map(function (r) { return p + r[0]; });
    PR.forEach(function (r, k) { html += chip(PRI[k], 20, 108 + 28 * k, 360, r[1], r[2]); });
    /* demand chart */
    var CX0 = 440, CXW = 64, CY0 = 166, CK = 1.9;
    var cx = function (k) { return CX0 + CXW * k; }, cy = function (v) { return Math.round(CY0 - (v - 50) * CK); };
    var past = DEM.slice(0, 3).map(function (d, k) { return cx(k) + ',' + cy(d[1]); }).join(' ');
    var fut = DEM.slice(2).map(function (d, k) { return cx(k + 2) + ',' + cy(d[1]); }).join(' ');
    html += box(p + 'dem', 400, 14, 380, hd('有収水量、架空の県（2000 年 = 100）'), 'gray', '', 172);
    html += svg(tf('<g id="{0}" class="{1}sp">', p + 'chart', P) +
      tf('<path class="{0}axis" d="M {1} 60 L {1} {2} L {3} {2}"/>', P, CX0 - 16, CY0, cx(5) + 14) +
      tf('<polyline class="{0}curve" points="{1}"/>', P, past) +
      tf('<polyline class="{0}curve {0}r2-fc" points="{1}"/>', P, fut) +
      DEM.map(function (d, k) {
        return tf('<text class="{0}svt" x="{1}" y="{2}" text-anchor="middle">{3}</text>', P, cx(k), CY0 + 14, d[0]) +
          tf('<text class="{0}svt {0}r2-v" x="{1}" y="{2}" text-anchor="middle">{3}</text>', P, cx(k), cy(d[1]) - 7, d[1]);
      }).join('') + '</g>');
    /* five towns */
    var TB = TOWNS.map(function (t, k) { return p + 'b' + k; });
    var BMAX = 400;
    html += box(p + 'towns', 20, 200, 440, hd('5 つの町：給水原価'), 'gray', '', 186);
    TOWNS.forEach(function (t, k) {
      html += I(TB[k], 44 + 84 * k, 236, tf('<i style="--v:{0}"></i><em>¥{1}</em><span>{2}<br>{3}M m³</span>', Math.round(100 * t[2] / BMAX), t[2], t[0], t[1]),
        { w: 64, h: 130, cls: P + 'r2-bar ' + (k ? 'amber' : 'blue') + ' hidden' });
    });
    var ly = function (v) { return 236 + 100 - Math.round(84 * v / BMAX); };
    html += I(p + 'avg', 36, ly(AVG), '', { w: 416, cls: P + 'r2-line hidden' });
    html += chip(p + 'merge', 210, 205, 240, tf('統合：1 m³ ¥{0} → ¥{1}（−{2}%）', AVG, AVG2, CUT), 'green');
    var LAD = [['個別委託', '検針、コールセンター'], ['包括委託', '企業が浄水場を数年間運転'], ['DBO', '施設の設計・建設・運営'], ['コンセッション', '企業が事業を運営し、市が所有権を持つ']];
    var LI = ids('k0 k1 k2 k3');
    html += box(p + 'ppp', 480, 200, 300, hd('官民連携の選択肢：民間の役割が大きい ↓') + LAD.map(function (l, k) {
      return tf('<div id="{0}" class="{1}r2-k"><b>{2}</b><span>{3}</span></div>', LI[k], P, l[0], l[1]);
    }).join(''), 'purple', '', 186);
    html += box(p + 'it', 400, 14, 380, hd('IT とコンサルの出番') +
      ['施設台帳と GIS の整備', '統合した町で 1 つのクラウド料金システム', 'スマートメーターの試行とデータ基盤', '更新計画と料金の見直し'].map(function (t) {
        return tf('<div class="green {0}row"><i class="{0}sw"></i><b>{1}</b></div>', P, t);
      }).join(''), 'green', '', 172);
    html += moral(p + 'moral', '需要の縮小が町を統合と連携へ向かわせる。うまくいくかは良いデータしだい。');
    var ALL = ids('who dem towns avg merge ppp it moral').concat(PRI, TB);

    var st = function (a, on, o) {
      o = o || {};
      paint(a, ALL, ids(on).concat(o.pr ? PRI : [], o.bars ? TB : []));
      mark(a, [p + 'chart'], o.chart ? [p + 'chart'] : [], P + 'on');
      mark(a, LI, o.lad === undefined ? [] : LI.slice(0, o.lad + 1), P + 'on');
      mark(a, [LI[3]], o.conc ? [LI[3]] : [], P + 'hl');
      a.move(p + 'avg', 36, ly(o.merged ? AVG2 : AVG));
    };

    S.push({
      level: 'pro', id: 'japan-water-market', title: '日本の水道市場：縮む町と古い管', pillar: '日本市場', file: 'japan-water.md',
      tag: '日本の水道は主に <b>市町村</b> が運営しています。需要の減少、管の老朽化、技術者の減少が、<b>統合</b> や民間企業との連携を後押ししています。',
      code: [
        '# 日本の水道は誰が運営しているか',
        '主に市町村の公営企業、小規模なものも多い',
        '費用は料金でまかなうのが原則',
        '',
        '# 3 つの圧力',
        '利用者の減少 → 収入減（架空の県：2050 年に 100 → 64）',
        '成長期の管が更新時期を迎える',
        '技術者の減少、退職間近の人も多い',
        '',
        '# 広域化：5 つの町',
        '給水原価：¥190 · ¥260 · ¥300 · ¥340 · ¥380',
        '浄水場の共有と制御センターの一本化で年 ¥450M 節約',
        '平均原価 1 m³ ¥235 → ¥216（−8%）',
        '',
        '# 官民連携の選択肢',
        '個別委託 → 包括委託 → DBO → コンセッション',
        '宮城県：2022 年から一体型のコンセッション',
        '',
        '# IT とコンサルの出番',
        '施設台帳、共有の料金システム、スマートメーター、更新計画',
        '',
        '# まとめ',
        '需要の縮小が町を統合と連携へ向かわせる'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: '日本では水道は主に <b>市町村</b> が、独自の会計を持つ公営企業として運営しています。小規模なものが多く、費用は料金でまかなう必要があります。',
          run: function (a) { st(a, 'who'); a.flash(p + 'who'); }, wait: 4000 },
        { line: [4, 5], say: '人口が減るので有収水量も減ります。この架空の県では 2000 年の 100 から、2050 年には <b>64</b> になる見込みです。管はそのまま残ります。',
          run: function (a) { st(a, 'who dem', { chart: 1, pr: 0 }); }, wait: 4200 },
        { line: [5, 6, 7], say: '3 つの圧力が同時に来ます。<b>収入の減少</b>、成長期の管の更新時期、そしてそれを守る <b>技術者の減少</b> です。',
          run: function (a) { st(a, 'who dem', { chart: 1, pr: 1 }); a.flash(PRI); }, wait: 4200 },
        { line: [9, 10], say: 'となり合う 5 つの町。大きな町の給水原価は 1 m³ ¥190、最も小さな町は ¥380。小さな町は同じような固定費を、ずっと少ない利用者で負担しています。',
          run: function (a) { st(a, 'who dem towns', { chart: 1, pr: 1, bars: 1 }); a.flash(TB.slice(3)); }, wait: 4400 },
        { line: [11, 12], say: '<b>広域化</b>：浄水場を共有し、小さな 2 か所を閉じ、制御センターを 1 つにします。年 ¥450M の節約で平均は ¥235 から <b>1 m³ ¥216</b> に下がります。',
          run: function (a) { st(a, 'who dem towns avg merge', { chart: 1, pr: 1, bars: 1, merged: 1 }); a.flash(p + 'merge'); }, wait: 4400 },
        { line: [14, 15], say: '市は企業の力も借りられます。検針などの <b>個別委託</b> から、<b>包括委託</b>、設計・建設・運営の一括契約（DBO）まであります。',
          run: function (a) { st(a, 'who dem towns avg merge ppp', { chart: 1, pr: 1, bars: 1, merged: 1, lad: 2 }); a.flash(LI.slice(0, 3)); }, wait: 4200 },
        { line: [15, 16], say: 'いちばん踏み込んだ形が <b>コンセッション</b> です。市が所有権を持ったまま、企業が長期間事業を運営します。宮城県は 2022 年に始めました。',
          run: function (a) { st(a, 'who dem towns avg merge ppp', { chart: 1, pr: 1, bars: 1, merged: 1, lad: 3, conc: 1 }); a.flash(LI[3]); }, wait: 4200 },
        { line: [18, 19], say: 'IT やコンサルの仕事はデータにあります。<b>施設台帳</b>、統合した町の 1 つの料金システム、スマートメーターの試行、更新計画です。',
          run: function (a) { st(a, 'who towns avg merge ppp it', { pr: 1, bars: 1, merged: 1, lad: 3 }); a.flash(p + 'it'); }, wait: 4200 },
        { line: [21, 22], say: '日本の水道事業者に会ったら 3 つ聞きましょう。需要はどれだけ速く減っているか、管はどれだけ古いか、10 年後は誰が運営するのか。',
          run: function (a) { st(a, 'who towns avg merge ppp it moral', { pr: 1, bars: 1, merged: 1, lad: 3 }); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 3. Incident: a trunk main burst at dawn ======================= */
  (function () {
    var p = P + 'r3-', ids = mk(p);
    var PRESS = [0.45, 0.18], FLOW = [900, 2100];       /* MPa at the zone; m³/h out of the reservoir */
    var NORTH = 3800, EAST = 5200, DRY1 = NORTH + EAST, DRY2 = NORTH;
    var MIN_TO_ISOLATE = 45;                            /* 05:42 → 06:27 */
    var LOST = (FLOW[1] - FLOW[0]) * MIN_TO_ISOLATE / 60;
    var CL = 0.4, CLMIN = 0.1;
    if (DRY1 !== 9000 || DRY2 !== 3800 || LOST !== 900 || CL < CLMIN) throw new Error('burst-incident: data');

    /* timeline: [time, text] */
    var TL = [
      ['05:42', tf('SCADA 警報：水圧 {0} → {1} MPa', PRESS[0], PRESS[1])],
      ['05:50', 'コールセンターへの電話が急増'],
      ['06:05', '作業班が 600 mm 管の破裂を発見'],
      ['06:27', tf('V1 と V2 を閉止：{0} 戸が断水', fmt(DRY1))],
      ['06:50', tf('V3 を開放：East に再給水、{0} 戸はまだ断水', fmt(DRY2))],
      ['07:30', '給水車を 3 か所に、ウェブと LINE でお知らせ'],
      ['11:40', '破損区間を交換'],
      ['12:40', tf('洗管完了、塩素 {0} mg/L、濁りなし', CL)],
      ['13:30', '全戸復旧、振り返り開始']
    ];
    var TR = TL.map(function (t, k) { return p + 't' + k; });
    /* map geometry */
    var MY = 52, V1X = 178, BX = 258, V2X = 338, END = 474, SY = 214, V3X = 420;
    var W = ids('m0 m1 m2 nf ef s0 v3l');
    var html = svg(
      wire(W[0], tf('M 132 {0} L {1} {0}', MY, V1X - 12), { cls: P + 'wb ' + P + 'thick' }) +
      wire(W[1], tf('M {0} {1} L {2} {1}', V1X + 12, MY, V2X - 12), { cls: P + 'wb ' + P + 'thick' }) +
      wire(W[2], tf('M {0} {1} L {2} {1}', V2X + 12, MY, END), { cls: P + 'wb ' + P + 'thick' }) +
      wire(W[3], tf('M {0} {1} L {0} 100', BX + 22, MY + 2), { cls: P + 'wb' }) +
      wire(W[4], tf('M {0} {1} L {0} 100', END - 10, MY + 2), { cls: P + 'wb' }) +
      wire(W[5], tf('M 24 {0} L {1} {0}', SY, END), { cls: P + 'wg ' + P + 'thick' }) +
      wire(W[6], tf('M {0} {1} L {0} 158', V3X, SY - 2), { cls: P + 'wg' }));
    html += box(p + 'res', 20, 30, 110, hd('丘の配水池'), 'blue', P + 'node', 44);
    html += I(p + 'v1', V1X - 14, MY - 11, 'V1', { w: 28, cls: P + 'r3-v hidden' });
    html += I(p + 'v2', V2X - 14, MY - 11, 'V2', { w: 28, cls: P + 'r3-v hidden' });
    html += I(p + 'v3', V3X - 14, 172, 'V3', { w: 28, cls: P + 'r3-v hidden' });
    html += I(p + 'burst', BX - 8, MY - 8, '', { cls: P + 'r3-burst hidden' });
    html += I(p + 'bl', BX - 60, MY - 34, '破裂 · 600 mm', { w: 120, cls: P + 'lbl hidden', style: 'text-align:center;color:var(--red)' });
    html += box(p + 'north', 196, 100, 128, hd('North') + '<small>' + fmt(NORTH) + ' 戸 · 病院</small>', 'blue', P + 'node');
    html += box(p + 'east', 350, 100, 128, hd('East') + '<small>' + fmt(EAST) + ' 戸</small>', 'blue', P + 'node');
    html += I(p + 'sl', 24, SY + 6, '南の幹線（別の配水池から）', { cls: P + 'lbl hidden' });
    html += box(p + 'scada', 20, 92, 160, hd('SCADA') + field('水圧', '–', p + 'pv') + field('流出量', '–', p + 'fv'), 'gray');
    html += box(p + 'stat', 20, 252, 460, hd('状況') + tf('<div class="{0}grid2">', P) + field('断水戸数', '0', p + 'dry') + field('遮断までの損失', '–', p + 'lost') + '</div>' +
      '<small id="' + p + 'note"></small>', 'gray');
    html += chip(p + 'rev', 20, 350, 460, '振り返り：この管を更新リストの最上位に · 毎年バルブを操作点検 · GIS を修正', 'purple');
    html += box(p + 'tl', 500, 14, 280, hd('経過') + TL.map(function (t, k) {
      return tf('<div id="{0}" class="{1}r3-t"><b>{2}</b><span>{3}</span></div>', TR[k], P, t[0], t[1]);
    }).join(''), 'gray', '', 372);
    html += moral(p + 'moral', 'すばやく遮断し、断水を縮め、安全を確かめてから復旧する。');
    var MAP = ids('res v1 v2 v3 north east sl');
    var ALL = MAP.concat(ids('burst bl scada stat rev tl moral'));

    /* state per step: n = timeline rows shown */
    var st = function (a, n, o) {
      o = o || {};
      paint(a, ALL, MAP.concat(ids('scada stat tl'), o.burst ? ids('burst bl') : [], o.rev ? [p + 'rev'] : [], o.moral ? [p + 'moral'] : []));
      wires(a, W, W);
      mark(a, TR, TR.slice(0, n), P + 'on');
      mark(a, TR, n ? [TR[n - 1]] : [], P + 'r3-now');
      var alarm = n >= 1 && !o.ok;
      a.text(p + 'pv', alarm && n < 4 ? PRESS[1] + ' MPa' : PRESS[0] + ' MPa');
      a.text(p + 'fv', fmt(alarm && n < 4 ? FLOW[1] : FLOW[0]) + ' m³/h');
      tone(a, p + 'scada', alarm && n < 4 ? 'red' : 'gray');
      var closed = n >= 4 && !o.ok;
      mark(a, ids('v1 v2'), closed ? ids('v1 v2') : [], P + 'r3-shut');
      mark(a, [p + 'v3'], n >= 5 ? [p + 'v3'] : [], P + 'r3-open');
      mark(a, [W[1], W[3]], closed ? [W[1], W[3]] : [], P + 'dry');
      mark(a, [W[2], W[4]], closed && n < 5 ? [W[2], W[4]] : [], P + 'dry');
      tone(a, p + 'north', closed ? 'red' : n >= 9 ? 'green' : 'blue');
      tone(a, p + 'east', closed && n < 5 ? 'red' : n >= 5 ? 'green' : 'blue');
      a.text(p + 'dry', fmt(!closed ? 0 : n < 5 ? DRY1 : DRY2));
      a.text(p + 'lost', n >= 4 ? fmt(LOST) + ' m³' : '–');
      a.text(p + 'note', o.note || '');
      tone(a, p + 'stat', closed ? 'red' : n >= 9 ? 'green' : 'gray');
    };

    S.push({
      level: 'pro', id: 'burst-incident', title: '事故対応：夜明けの基幹管路破裂', pillar: '運用', file: 'burst-incident.md',
      tag: '朝のピーク前に 600 mm の管が破裂します。仕事は、<b>すばやく遮断</b> し、できるだけ多くの家に給水を続け、水が安全になってから復旧することです。',
      code: [
        '# 05:42 警報',
        'SCADA：区域の水圧 0.45 → 0.18 MPa',
        '配水池の流出量 900 → 2,100 m³/h',
        '',
        '# 05:50〜06:05 確認と特定',
        '電話が急増、作業班が 600 mm 管の破裂を発見（鋳鉄管、1971 年）',
        '',
        '# 06:27 遮断',
        'V1 と V2 を閉止：North 3,800 + East 5,200 = 9,000 戸が断水',
        '遮断までの損失：1,200 m³/h × 45 分 = 900 m³',
        '',
        '# 06:50 断水を縮める',
        'V3 を開放：南の幹線から East へ給水 → 断水は 3,800 戸',
        '',
        '# 07:30 人を守る',
        'まず病院（給水車 + 病院の貯水）',
        '給水車を 3 か所に、ウェブと LINE でお知らせ',
        '',
        '# 11:40〜13:30 修理と復旧',
        '区間を交換し、洗管し、塩素（0.4 mg/L）と濁度を検査',
        '新たな破裂を防ぐためバルブはゆっくり開ける',
        '',
        '# 振り返り',
        'この管を更新リストの最上位に、毎年バルブを操作点検、GIS を修正',
        '',
        '# まとめ',
        'すばやく遮断し、断水を縮め、安全を確かめてから復旧する'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: '<b>05:42</b>、SCADA が警報を出します。区域の水圧が 0.45 から 0.18 MPa に下がり、配水池の流出量が 2,100 m³/h に跳ね上がりました。水がどこかへ流れ出ています。',
          run: function (a) { st(a, 1, { note: '配水池と区域の間で大きな漏れが起きている。' }); a.flash(p + 'scada'); }, wait: 4400 },
        { line: [4, 5], say: 'コールセンターへの電話が急増します。「水が出ない」「道路に水があふれている」。<b>06:05</b> までに作業班が、1971 年に布設された 600 mm 鋳鉄管の破裂を見つけます。',
          run: function (a) { st(a, 3, { burst: 1, note: 'V1 と V2 の間、幹線道路の下で破裂。' }); a.flash(p + 'burst'); }, wait: 4400 },
        { line: [7, 8], say: '作業班が両側の <b>V1 と V2</b> を閉めます。浸水は止まりますが、North と East の <b>9,000 戸</b> が断水します。',
          run: function (a) { st(a, 4, { burst: 1, note: 'V2 は固く、閉めるのに 20 分かかった。' }); a.flash(ids('v1 v2')); }, wait: 4200 },
        { line: [9], say: '遮断までに失われた水は、余分な 1,200 m³/h が 45 分で約 <b>900 m³</b>。バルブを見つけて閉める 1 分 1 分が大事です。',
          run: function (a) { st(a, 4, { burst: 1, note: 'バルブの記録と開閉器は、事故の最中ではなく事前に準備しておく。' }); a.flash(p + 'lost'); }, wait: 4000 },
        { line: [11, 12], say: '運転員が南の幹線との連絡バルブ <b>V3</b> を開け、East に別の配水池から給水します。断水が続くのは North の <b>3,800 戸</b> だけです。',
          run: function (a) { st(a, 5, { burst: 1, note: '南の幹線が 2 区域に給水しているので、East の水圧を注意して見る。' }); a.flash(p + 'v3'); }, wait: 4200 },
        { line: [14, 15, 16], say: '次は人です。<b>病院</b> には自前の貯水に加えて給水車を、3 か所に給水車を出し、ウェブと LINE でお知らせします。',
          run: function (a) { st(a, 6, { burst: 1, note: '病院は給水車で給水、給水所 3 か所を開設。' }); a.flash(TR[5]); }, wait: 4200 },
        { line: [18, 19], say: '作業班は破損区間を切り取り、<b>11:40</b> までに新しい管を入れます。続いて洗管と検査。塩素 0.4 mg/L、濁りなし。',
          run: function (a) { st(a, 8, { burst: 1, note: '検査に合格するまで、どの家にも水は送らない。' }); a.flash(TR[7]); }, wait: 4400 },
        { line: [19, 20], say: 'バルブは <b>ゆっくり</b> 開けます。急な圧力変動で別の古い管が破裂しうるからです。13:30 には全戸が復旧します。',
          run: function (a) { st(a, 9, { ok: 1, note: 'North の給水が復旧、給水車は撤収。' }); a.flash(p + 'north'); }, wait: 4000 },
        { line: [22, 23], say: '<b>振り返り</b> で、この管を更新リストの最上位にし、毎年のバルブ操作点検を始め（V2 は固かった）、GIS の記録を直します。',
          run: function (a) { st(a, 9, { ok: 1, rev: 1, note: '1 週間以内に、責任追及をしない振り返り。' }); a.flash(p + 'rev'); }, wait: 4200 },
        { line: [25, 26], say: 'どの破裂も順番は同じです。すばやく遮断し、断水を縮め、人を守り、水の安全を確かめてから復旧します。',
          run: function (a) { st(a, 9, { ok: 1, rev: 1, moral: 1, note: '1 週間以内に、責任追及をしない振り返り。' }); }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nrw-programme': {
      facts: [
        ['水圧管理', '減圧弁で、特に夜の水圧を下げること。水圧が低いほど漏水も破裂も減る。'],
        ['計画的な漏水調査', '夜間流量と音聴機器を手がかりに、地表に出ない漏水を作業班が探す。'],
        ['修理時間', '見つかった漏水が止まるまでの時間。修理が速いほど物理的損失が直接減る。'],
        ['試行', '本格的に投資する前に、方法と数字を確かめる小さな試み（いくつかの配水ブロック）。'],
        ['回収期間', '取り組みの費用 ÷ 年間の効果。ここでは ¥300M ÷ 約 ¥124M ≈ 2.4 年。']
      ],
      pitfalls: [
        '水収支で損失の場所が分かる前に、センサーやソフトを買うこと。',
        '節約した水をすべて料金で評価すること。水不足でない限り、減らした漏水の価値は生産費。',
        '誤ったバルブ記録のままブロック境界を閉じること。断水が起きたり、区域が閉じなかったりする。'
      ],
      uses: [
        'コンサルや技術会社は国内外の事業者に無収水対策を提供し、報酬の一部を成果で受け取ることも多い。',
        '開発銀行が無収水対策に融資するのは、節約した水が新しい水源より安いから。'
      ],
      interview: [
        { q: 'クライアントがまず AI の漏水検知システムを入れたいと言います。どう答えますか？', a: 'まず水収支と配水ブロックの試行から。物理的損失と見かけの損失のどちらが大きいかが分かり、どのツールでも効果を示す基準になる。' },
        { q: '取り組みのあと配水量が下がったのはなぜですか？', a: '漏れる水が減り、同じ需要をまかなうのに浄水場が管網へ送る量が少なくて済んだから。' }
      ]
    },
    'japan-water-market': {
      facts: [
        ['広域化・広域連携', '給水原価を下げるため、町どうしが施設、職員、システム、または事業全体を共有すること。'],
        ['包括委託', '民間企業が 1 つの契約で数年間、施設や業務を運営する。'],
        ['DBO', '設計・建設・運営を 1 つの契約で行う方式。施設を建ててそのまま運営する。'],
        ['コンセッション', '企業が長期間事業を運営する権利を持ち、公的な所有者が資産を持ち続ける。'],
        ['みやぎ型管理運営方式', '上水道、工業用水、下水道をまとめたコンセッション。2022 年に開始。']
      ],
      pitfalls: [
        '民営化で管が売られると思い込むこと。日本のコンセッションでは市が所有権を持ち続ける。',
        '統合した初日から同じ料金になると思うこと。料金はふつう時間をかけてそろえる。',
        '統合には料金、GIS、SCADA のシステムとデータの統合も必要だと忘れること。'
      ],
      uses: [
        '県が市町村と広域化の計画をつくり、コンサルが節約効果を試算する。',
        'IT ベンダーが共同利用の料金・資産システムを提供し、小さな事業者がそれぞれ持たずに済むようにする。'
      ],
      interview: [
        { q: '日本の小さな町の給水原価が高いのはなぜですか？', a: '浄水場、管、職員という同じような固定費を、ずっと少ない利用者で負担し、1 人あたりの管路も長いことが多いから。' },
        { q: '業務委託とコンセッションの違いは何ですか？', a: '委託は料金を払って業務や運転を任せること。コンセッションは、市が資産を持ったまま、企業に長期間事業全体を運営し料金を収受する権利を与えること。' }
      ]
    },
    'burst-incident': {
      facts: [
        ['遮断', '破裂の周りのバルブを閉めて流れを止めること。管の破損で最初にやる仕事。'],
        ['逆送（バックフィード）', '連絡バルブを通じて別の幹線や配水池から区域に給水し、断水を縮めること。'],
        ['バルブの操作点検', '必要なときに動くよう、計画的にバルブを開け閉めすること。'],
        ['水撃（ウォーターハンマー）', 'バルブを速く開け閉めすると生じる圧力波。弱い管を破裂させることがある。'],
        ['復旧前の確認', '給水を戻す前の洗管と、残留塩素・濁度の検査。']
      ],
      pitfalls: [
        '早く復旧しようとバルブを速く開け、2 度目の破裂を起こすこと。',
        '事故の最中に、GIS のバルブ記録が間違っていると分かること。',
        '給水所を計画するときに、病院や透析患者など重要な需要者を忘れること。'
      ],
      uses: [
        '事業者は破裂対応の手順書をつくり、運転、コールセンター、広報の職員と訓練する。',
        '事故のデータは破損予測モデルと更新リストに生かす。'
      ],
      interview: [
        { q: '午前 6 時に基幹管路が破裂。最初の 3 つの行動は？', a: 'SCADA と電話から場所を確かめ、近くのバルブで遮断し、逆送できる経路を探して断水を縮め、重要な需要者を守る。' },
        { q: '修理後すぐに給水を戻さないのはなぜですか？', a: '管が土や地下水にさらされたので、まず洗管し、塩素と濁りを検査する必要がある。そのうえで水撃を避けるためバルブをゆっくり開ける。' }
      ]
    }
  });
})();
