/* Renewable Energy track: Real world (level 'pro'). Client cases in the Japan market: a solar park that
 * earns less (weather vs plant), a new FIP project deciding on a battery, and a corporate PPA for a factory.
 * Japan facts are stated at the level of structure, as of 2026 (general education, not legal or financial
 * advice). Same conventions as core.js: notes looked up by key, lesson() paints the full end state of every
 * step, numbers come from fixed data with a drift check. Every class and id starts with rnw- (CSS: realworld.css).
 * People, companies, prices and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var JA = !!(window.RK && RK.lang === 'ja');
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (m) { return JA ? (m >= 100 ? +(m / 100).toFixed(2) + '億円' : fmt(Math.round(m * 100)) + '万円') : '¥' + fmt(m) + 'M'; };
  var kwh = function (p) { return JA ? p + '円/kWh' : '¥' + p + '/kWh'; };
  var fill = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        return [].slice.call(arguments).map(function (k) {
          var j = keys.indexOf(k);
          if (j < 0) throw new Error(name + ': no note line ' + k);
          return j;
        });
      }
    };
  };
  var lesson = function (o) {
    var V = o.vis || {}, ids = Object.keys(V), W = o.wires || {};
    o.steps = o.steps.map(function (s, k) {
      return {
        line: s.line, say: s.say, wait: s.wait || 3600,
        run: function (a) {
          var on = [], off = [];
          ids.forEach(function (id) {
            var r = V[id], f = r.length ? r[0] : r, t = r.length > 1 ? r[1] : 99;
            (k >= f && k <= t ? on : off).push(id);
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          Object.keys(W).forEach(function (id) { if (k >= W[id]) a.add(id, 'drawn'); else a.rm(id, 'drawn'); });
          if (s.run) s.run(a, k);
        }
      };
    });
    delete o.vis; delete o.wires;
    return o;
  };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + t + ' hidden' }); };
  var box = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: (cls || '') + ' hidden' }); };
  var field = function (id, label, val) { return '<div class="field rnw-fd hidden" id="' + id + '"><i>' + label + '</i><b id="' + id + 'v">' + val + '</b></div>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  var cell = function (t) { return '<span>' + t + '</span>'; };
  var trow = function (id, cells, cls) { return '<div class="rnw-tab6 ' + (cls || '') + (id ? ' hidden" id="' + id : '') + '">' + cells.map(cell).join('') + '</div>'; };

  /* ======================= 12. Case: the solar park that earns less ======================= */
  var N12 = notes('rnw-case-pr', [
    ['h', '# ケース：太陽光発電所の収入はなぜ減ったのか？'],
    ['cl', '顧客：Aozora Energy、50 MWpの太陽光発電所、FIT'],
    ['', ''],
    ['hq', '# 問い'],
    ['q', '- 収入が9.2%減少：天候か、設備か？'],
    ['data', '- 依頼するデータ：日射量、メーターデータ、アラーム、O&Mログ'],
    ['', ''],
    ['hb', '# 発電量ブリッジ'],
    ['wx', '- 天候：昨年のPRで日射が減った分'],
    ['pl', '- 設備：PRが82%から76%に低下'],
    ['', ''],
    ['hc', '# 原因と対策'],
    ['cs', '- 汚れ 2.5・パワコン停止 2.0・ストリング故障 1.5（PRポイント）'],
    ['val', '- 各ポイントをMWhと円で評価'],
    ['roi', '- 投じた1円あたりの回収額で対策を順位付け'],
    ['', ''],
    ['hp', '# 計画'],
    ['plan', '- 90日：洗浄、ストリング修理、パワコン予備品'],
    ['kpi', '- 天候補正PRを毎月追跡'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 天候と設備を分け、1円あたり最も多くのMWhを取り戻す対策から']
  ]);
  var M12 = {
    mwp: 50, price: 32, irr1: 1400, irr2: 1372, pr1: 0.82, pr2: 0.76,
    causes: [{ n: '汚れ', pts: 2.5, fix: 12 }, { n: 'パワコン停止', pts: 2.0, fix: 20 }, { n: 'ストリング故障', pts: 1.5, fix: 8 }]
  };
  var M12_E1 = Math.round(M12.irr1 * M12.mwp * M12.pr1), M12_E2 = Math.round(M12.irr2 * M12.mwp * M12.pr2);
  var M12_D = M12_E2 - M12_E1, M12_DP = r1(M12_D / M12_E1 * 100);
  var M12_WX = Math.round((M12.irr2 - M12.irr1) * M12.mwp * M12.pr1), M12_PL = Math.round(M12.irr2 * M12.mwp * (M12.pr2 - M12.pr1));
  var M12_IRRP = r1((M12.irr2 / M12.irr1 - 1) * 100);
  M12.causes.forEach(function (c) { c.mwh = Math.round(M12.irr2 * M12.mwp * c.pts / 100); c.yen = r1(c.mwh * M12.price / 1000); c.ret = r1(c.yen / c.fix); });
  var M12_TOT = r1(M12.causes.reduce(function (s, c) { return s + c.yen; }, 0));
  var M12_PTS = r1(M12.causes.reduce(function (s, c) { return s + c.pts; }, 0));
  if (M12_E1 !== 57400 || M12_E2 !== 52136 || M12_D !== -5264 || M12_DP !== -9.2 || M12_WX !== -1148 || M12_PL !== -4116 || M12_WX + M12_PL !== M12_D ||
      M12_PTS !== 6 || r1((M12.pr1 - M12.pr2) * 100) !== M12_PTS || M12.causes[0].yen !== 54.9 || M12.causes[1].yen !== 43.9 || M12.causes[2].yen !== 32.9 ||
      M12_TOT !== 131.7 || M12.causes[0].ret !== 4.6 || M12.causes[1].ret !== 2.2 || M12.causes[2].ret !== 4.1) throw new Error('rnw-case-pr: data drifted');
  var C12 = { x0: 20, dx: 116, bw: 74, top: 10, base: 150, lo: 50000, k: 140 / 8000 };   /* bridge axis from 50,000 MWh */
  var y12 = function (v) { return C12.base - (v - C12.lo) * C12.k; };
  var br = function (id, i, from, to, cls, label, val) {
    var x = C12.x0 + i * C12.dx, yA = y12(Math.max(from, to)), h = Math.abs(to - from) * C12.k;
    return '<g id="' + id + '" class="hidden"><rect class="rnw-bar ' + cls + '" x="' + x + '" y="' + yA + '" width="' + C12.bw + '" height="' + h + '"/>' +
      '<text class="rnw-tick" x="' + (x + 37) + '" y="' + (yA - 5) + '" text-anchor="middle">' + val + '</text>' +
      '<text class="rnw-lbl" x="' + (x + 37) + '" y="' + (C12.base + 16) + '" text-anchor="middle">' + label + '</text></g>';
  };
  var hiRet = function (a, on) { a.rm('rnw-p1-r0 rnw-p1-r2', 'rnw-best'); if (on) a.add('rnw-p1-r0 rnw-p1-r2', 'rnw-best'); };
  S.push(lesson({
    level: 'pro', id: 'rnw-case-pr', title: 'ケース：太陽光発電所の収入はなぜ減ったのか？', pillar: '顧客ケース', file: 'case-solar-park.md',
    tag: '顧客の収入が9%減少しました。<b>天候</b>と<b>設備</b>を切り分け、各原因を円で評価し、対策に順位を付けます。',
    code: N12.code,
    html:
      card('rnw-p1-brief', 10, 10, 250, 'gray', '<div class="hd">Aozora Energy</div><div class="rnw-sm">50 MWp 太陽光発電所・FIT ' + kwh(M12.price) + '</div>' +
        field('rnw-p1-f0', '収益', M12_DP + '%') +
        '<div class="rnw-li hidden" id="rnw-p1-ask">データ：日射量、メーター、アラーム、O&amp;Mログ</div>') +
      card('rnw-p1-bridge', 276, 10, 514, 'amber', '<div class="hd">発電量ブリッジ、MWh（軸は50,000から）</div>' +
        '<svg class="rnw-svg" width="490" height="170" viewBox="0 0 490 170" aria-hidden="true"><line class="rnw-axis" x1="8" y1="' + C12.base + '" x2="480" y2="' + C12.base + '"/>' +
        br('rnw-p1-b0', 0, C12.lo, M12_E1, 'rnw-wfb', '昨年', fmt(M12_E1)) +
        br('rnw-p1-b1', 1, M12_E1, M12_E1 + M12_WX, 'rnw-wxb', '天候', '−' + fmt(-M12_WX)) +
        br('rnw-p1-b2', 2, M12_E1 + M12_WX, M12_E2, 'rnw-neg', '設備', '−' + fmt(-M12_PL)) +
        br('rnw-p1-b3', 3, C12.lo, M12_E2, 'rnw-pos', '今年', fmt(M12_E2)) + '</svg>') +
      card('rnw-p1-tab', 10, 222, 530, 'red', '<div class="hd">原因と対策</div>' +
        trow('', ['原因', 'PR点', 'MWh/年', '損失/年', '対策費', '効果'], 'rnw-th') +
        M12.causes.map(function (c, i) { return trow('rnw-p1-r' + i, [c.n, c.pts.toFixed(1), fmt(c.mwh), yen(c.yen), '<i class="rnw-c6">' + yen(c.fix) + '</i>', '<i class="rnw-c6">' + c.ret + '×</i>']); }).join('')) +
      card('rnw-p1-plan', 556, 222, 234, 'green', '<div class="hd">90日計画</div>' +
        '<div class="rnw-row"><b>1</b><span>モジュール洗浄（1〜4週）</span></div>' +
        '<div class="rnw-row"><b>2</b><span>ストリング調査＋修理（3〜8）</span></div>' +
        '<div class="rnw-row"><b>3</b><span>パワコン予備品＋SLA短縮（4〜12）</span></div>' +
        '<div class="rnw-row"><b>✓</b><span>天候補正PRを毎月報告</span></div>') +
      moral('rnw-p1-moral', '天候と設備を分け、1円あたり最も多くのMWhを取り戻す対策から'),
    vis: {
      'rnw-p1-brief': 0, 'rnw-p1-f0': 0, 'rnw-p1-ask': 1, 'rnw-p1-bridge': 2, 'rnw-p1-b0': 2, 'rnw-p1-b3': 2, 'rnw-p1-b1': 3, 'rnw-p1-b2': 4,
      'rnw-p1-tab': 5, 'rnw-p1-r0': 5, 'rnw-p1-r1': 5, 'rnw-p1-r2': 5, 'rnw-p1-plan': 8, 'rnw-p1-moral': 9
    },
    steps: [
      { line: N12.at('h', 'cl', 'hq', 'q'), say: fill('顧客の<b>Aozora Energy</b>は、FITで売電する50 MWpの太陽光発電所を所有しています。今年は収入が<b>{d}%</b>減少し、取締役会はその理由を知りたがっています。', { d: Math.abs(M12_DP) }), run: function (a) { hiRet(a, false); a.rm('rnw-p1-tab', 'rnw-showc'); } },
      { line: N12.at('data'), say: 'まずデータを依頼します：月別日射量、メーター値、SCADAアラーム、O&amp;Mログ。収入だけから始めてはいけません。', run: function (a) { hiRet(a, false); a.rm('rnw-p1-tab', 'rnw-showc'); } },
      { line: N12.at('hb'), say: fill('発電量は{a}から{b} MWhに減少しました。重要な問いは、<b>天候</b>か<b>設備</b>か、です。', { a: fmt(M12_E1), b: fmt(M12_E2) }), run: function (a) { hiRet(a, false); a.rm('rnw-p1-tab', 'rnw-showc'); } },
      { line: N12.at('wx'), say: fill('日射量は{p}%少なくなりました。昨年のPRで計算すると、説明できるのは<b>{w} MWh</b>だけです。', { p: Math.abs(M12_IRRP), w: fmt(-M12_WX) }), run: function (a) { hiRet(a, false); a.rm('rnw-p1-tab', 'rnw-showc'); } },
      { line: N12.at('pl'), say: fill('残りの<b>{p} MWh</b>は設備の問題です。PRが{a}%から{b}%に低下しました。', { p: fmt(-M12_PL), a: Math.round(M12.pr1 * 100), b: Math.round(M12.pr2 * 100) }), run: function (a) { hiRet(a, false); a.rm('rnw-p1-tab', 'rnw-showc'); } },
      { line: N12.at('hc', 'cs'), say: 'アラームログと現地調査で6 PRポイントを分解します：<b>汚れ</b>2.5、パワコン停止2.0、ストリング故障1.5。', run: function (a) { hiRet(a, false); a.rm('rnw-p1-tab', 'rnw-showc'); } },
      { line: N12.at('val'), say: fill('{p}では、各ポイントが実際のお金になります。合計で年<b>{t}</b>です。', { p: kwh(M12.price), t: yen(M12_TOT) }), run: function (a) { hiRet(a, false); a.rm('rnw-p1-tab', 'rnw-showc'); } },
      { line: N12.at('roi'), say: fill('各対策を1年で取り戻す額と比べます：洗浄は費用の<b>{a}倍</b>、ストリング修理は{c}倍、パワコン対策は{b}倍を回収します。', { a: M12.causes[0].ret, b: M12.causes[1].ret, c: M12.causes[2].ret }), run: function (a) { hiRet(a, true); a.add('rnw-p1-tab', 'rnw-showc'); }, wait: 4200 },
      { line: N12.at('hp', 'plan', 'kpi'), say: 'この順で<b>90日計画</b>を提案し、取締役会が回復を確認できるよう天候補正PRを毎月報告します。', run: function (a) { hiRet(a, true); a.add('rnw-p1-tab', 'rnw-showc'); } },
      { line: N12.at('hk', 'k'), say: 'まず<b>天候</b>と<b>設備</b>を分け、次に1円あたり最も多くのMWhを取り戻す対策から行います。', run: function (a) { hiRet(a, true); a.add('rnw-p1-tab', 'rnw-showc'); } }
    ]
  }));

  /* ======================= 13. Case: a new FIP project and a battery ======================= */
  var N13 = notes('rnw-case-fip', [
    ['h', '# ケース：FIP制度下の新規太陽光プロジェクト'],
    ['cl', '顧客：Minato Renewables、30 MW太陽光、九州'],
    ['', ''],
    ['hj', '# 日本の状況（2026年時点）'],
    ['fit', '- FITは2012年から、FIPは2022年4月から'],
    ['big', '- 大規模な新規案件はFIPへ誘導'],
    ['kyu', '- 九州：太陽光が多く、出力制御も最多'],
    ['', ''],
    ['hr', '# ベースケース'],
    ['rev', '- 販売MWh ×（獲得価格＋プレミアム）'],
    ['risk', '- リスク：出力制御、インバランス、昼の低価格'],
    ['', ''],
    ['hb', '# 蓄電池オプション（10 MW / 40 MWh）'],
    ['stack', '- シフト、出力制御回避、調整力、容量'],
    ['pay', '- 投資回収 = 設備投資 ÷ 年間収入'],
    ['sens', '- 感度分析：調整力収入が半減したら？'],
    ['simp', '（簡略化：プレミアムはkWhあたり固定の例示値）'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- FIP制度では、タイミングと柔軟性も事業性の一部']
  ]);
  var M13 = { mw: 30, cf: 0.15, curt: 2400, cap: 8, prem: 3, imb: 10, capex: 2200, life: 15,
    stack: [['シフト', 36.5], ['制御回避', 25.3], ['需給調整', 120], ['容量', 60]] };
  var M13_E = Math.round(M13.mw * 8760 * M13.cf), M13_SOLD = M13_E - M13.curt;
  var M13_REV = Math.round(M13_SOLD * (M13.cap + M13.prem) / 1000);
  /* the stack items come from: shifting 6,000 MWh noon (¥8) → 5,280 MWh evening (¥16); saving 1,800 curtailed MWh → 1,584 MWh at ¥16 */
  var M13_SHIFT = r1((6000 * 0.88 * 16 - 6000 * 8) / 1000), M13_SAVE = r1(1800 * 0.88 * 16 / 1000);
  var M13_TOT = r1(M13.stack.reduce(function (s, x) { return s + x[1]; }, 0));
  var M13_PAY = r1(M13.capex / M13_TOT), M13_PAY2 = r1(M13.capex / (M13_TOT - M13.stack[2][1] / 2));
  if (M13_E !== 39420 || M13_SOLD !== 37020 || M13_REV !== 407 || M13_SHIFT !== M13.stack[0][1] || M13_SAVE !== M13.stack[1][1] ||
      M13_TOT !== 241.8 || M13_PAY !== 9.1 || M13_PAY2 !== 12.1 || !(M13_PAY < M13.life && M13_PAY2 < M13.life)) throw new Error('rnw-case-fip: data drifted');
  var C13 = { x0: 20, dx: 86, bw: 56, base: 132, k: 0.8 };
  var bars13 = M13.stack.map(function (x, i) {
    var cx = C13.x0 + i * C13.dx, h = x[1] * C13.k;
    return '<g id="rnw-p2-s' + i + '" class="hidden"><rect class="rnw-bar ' + (i < 2 ? 'rnw-mkt' : 'rnw-prem') + '" x="' + cx + '" y="' + (C13.base - h) + '" width="' + C13.bw + '" height="' + h + '"/>' +
      '<text class="rnw-tick" x="' + (cx + 28) + '" y="' + (C13.base - h - 5) + '" text-anchor="middle">' + yen(x[1]) + '</text>' +
      '<text class="rnw-lbl" x="' + (cx + 28) + '" y="' + (C13.base + 15) + '" text-anchor="middle">' + x[0] + '</text></g>';
  }).join('');
  var sens = function (a, on) { a.rm('rnw-p2-s2', 'rnw-half'); a.rm('rnw-p2-pay', 'rnw-warnc'); if (on) { a.add('rnw-p2-s2', 'rnw-half'); a.add('rnw-p2-pay', 'rnw-warnc'); } };
  S.push(lesson({
    level: 'pro', id: 'rnw-case-fip', title: 'ケース：FIP制度下の新規太陽光プロジェクト', pillar: '日本市場', file: 'case-fip-battery.md',
    tag: '九州の30 MWプロジェクトは<b>FIP</b>で売電します。ベースケースを作り、<b>蓄電池</b>が採算に合うか検証します。',
    code: N13.code,
    html:
      card('rnw-p2-brief', 10, 10, 280, 'gray', '<div class="hd">Minato Renewables</div>' +
        field('rnw-p2-f0', '案件', M13.mw + ' MW 太陽光・九州') + field('rnw-p2-f1', '制度', 'FIP') +
        '<div class="rnw-li hidden" id="rnw-p2-jp">FIT 2012 → FIP 2022・九州は出力制御が最多</div>') +
      card('rnw-p2-base', 306, 10, 484, 'blue', '<div class="hd">ベースケース（年間）</div>' +
        field('rnw-p2-b0', '発電量（CF 15%）', fmt(M13_E) + ' MWh') +
        field('rnw-p2-b1', '販売量 × 価格（プレミアム込）', fmt(M13_SOLD) + ' MWh × ' + kwh(M13.cap + M13.prem)) +
        field('rnw-p2-b2', '収益', yen(M13_REV))) +
      box('rnw-p2-risk', 306, 154, 484, '<span class="chip red">curtailment ' + fmt(M13.curt) + ' MWh</span> <span class="chip amber">インバランス ≈ ' + yen(M13.imb) + '</span> <span class="chip gray">昼間の安値</span>', 'rnw-chips') +
      card('rnw-p2-stack', 10, 196, 400, 'green', '<div class="hd">蓄電池の収入の積み上げ（年間）</div>' +
        '<svg class="rnw-svg" width="376" height="152" viewBox="0 0 376 152" aria-hidden="true"><line class="rnw-axis" x1="8" y1="' + C13.base + '" x2="370" y2="' + C13.base + '"/>' + bars13 + '</svg>') +
      card('rnw-p2-pay', 426, 196, 364, 'purple', '<div class="hd">蓄電池 10 MW / 40 MWh</div>' +
        field('rnw-p2-p0', '設備投資', yen(M13.capex)) + field('rnw-p2-p1', '年間収入', yen(M13_TOT)) +
        field('rnw-p2-p2', '投資回収', M13_PAY + ' years') + field('rnw-p2-p3', '調整力収入が半減', M13_PAY2 + ' years')) +
      moral('rnw-p2-moral', 'FIP制度では、タイミングと柔軟性も事業性の一部'),
    vis: {
      'rnw-p2-brief': 0, 'rnw-p2-f0': 0, 'rnw-p2-f1': 0, 'rnw-p2-jp': 1, 'rnw-p2-base': 2, 'rnw-p2-b0': 2, 'rnw-p2-b1': 3, 'rnw-p2-b2': 3,
      'rnw-p2-risk': 4, 'rnw-p2-pay': 5, 'rnw-p2-p0': 5, 'rnw-p2-stack': 6, 'rnw-p2-s0': 6, 'rnw-p2-s1': 6, 'rnw-p2-s2': 6, 'rnw-p2-s3': 6,
      'rnw-p2-p1': 6, 'rnw-p2-p2': 7, 'rnw-p2-p3': 8, 'rnw-p2-moral': 9
    },
    steps: [
      { line: N13.at('h', 'cl'), say: '顧客の<b>Minato Renewables</b>は九州で30 MWの太陽光発電所を開発中です。大規模な新規案件のため、<b>FIP</b>で売電します。', run: function (a) { sens(a, false); } },
      { line: N13.at('hj', 'fit', 'big', 'kyu'), say: '背景：日本は2012年にFITを始め、再エネを市場に統合するため2022年にFIPを加えました。九州は太陽光が多く、出力制御も最多です。', run: function (a) { sens(a, false); }, wait: 4200 },
      { line: N13.at('hr'), say: fill('設備利用率15%で、30 MWは出力制御前に年約<b>{e} MWh</b>を発電します。', { e: fmt(M13_E) }), run: function (a) { sens(a, false); } },
      { line: N13.at('rev', 'simp'), say: fill('出力制御後、{s} MWhを昼の獲得価格{c}＋プレミアム{p}で販売し、年約<b>{r}</b>になります。', { s: fmt(M13_SOLD), c: kwh(M13.cap), p: kwh(M13.prem), r: yen(M13_REV) }), run: function (a) { sens(a, false); }, wait: 4200 },
      { line: N13.at('risk'), say: fill('リスクは3つ：<b>出力制御</b>（{c} MWhの損失）、<b>インバランス</b>費用（約{i}）、そして皆の太陽光で押し下げられる昼の価格です。', { c: fmt(M13.curt), i: yen(M13.imb) }), run: function (a) { sens(a, false); } },
      { line: N13.at('hb'), say: fill('オプション：{c}で<b>10 MW / 40 MWhの蓄電池</b>を追加。投資を回収できるでしょうか？', { c: yen(M13.capex) }), run: function (a) { sens(a, false); } },
      { line: N13.at('stack'), say: fill('収入の積み上げ：夕方への電力シフト、出力制御の回避、調整力、容量収入。合計で年<b>{t}</b>です。', { t: yen(M13_TOT) }), run: function (a) { sens(a, false); }, wait: 4200 },
      { line: N13.at('pay'), say: fill('投資回収 ≈ {c} ÷ {t} = <b>{y}年</b>で、蓄電池の寿命約{l}年（例）の範囲内です。', { c: yen(M13.capex), t: yen(M13_TOT), y: M13_PAY, l: M13.life }), run: function (a) { sens(a, false); } },
      { line: N13.at('sens'), say: fill('ただし収入の4分の3は調整力と容量収入で、市場ルールに左右されます。調整力収入が半減すると、投資回収は<b>{y}年</b>に延びます。', { y: M13_PAY2 }), run: function (a) { sens(a, true); }, wait: 4400 },
      { line: N13.at('hk', 'k'), say: 'FIP制度では<b>タイミングと柔軟性</b>も事業性の一部です。主要な収入源を確定的な契約で裏付けられる場合に限り、蓄電池を推奨します。', run: function (a) { sens(a, true); }, wait: 4200 }
    ]
  }));

  /* ======================= 14. Case: a corporate PPA ======================= */
  var N14 = notes('rnw-case-ppa', [
    ['h', '# ケース：工場のコーポレートPPA'],
    ['cl', '顧客：Kaede Precision（部品メーカー）'],
    ['', ''],
    ['hg', '# 目標'],
    ['goal', '- 2030年までに再エネ電力50%'],
    ['', ''],
    ['ho', '# 選択肢'],
    ['on', '- オンサイトの屋根置き太陽光：小規模'],
    ['off', '- オフサイトPPA：新設の太陽光発電所、20年'],
    ['', ''],
    ['hs', '# 契約形態'],
    ['phys', '- フィジカル：小売電気事業者が電力を供給'],
    ['virt', '- バーチャル：価格差の精算＋証書'],
    ['', ''],
    ['hm', '# お金'],
    ['fix', '- PPA価格は固定、系統価格は変動'],
    ['hedge', '- ヘッジであり、節約の保証ではない'],
    ['risk', '- リスク：昼に偏る出力、開発事業者の信用力、20年の契約期間'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- PPAで得るのは確実性と再エネ電力であり、安い電力の約束ではない']
  ]);
  var M14 = { load: 60000, onMw: 2, onCf: 0.125, ppaMw: 20, ppaCf: 0.16, ppa: 14, grid: 18, hi: 22, lo: 12, goal: 50 };
  var M14_ON = Math.round(M14.onMw * 8760 * M14.onCf), M14_PPA = Math.round(M14.ppaMw * 8760 * M14.ppaCf);
  var M14_TOT = M14_ON + M14_PPA, M14_ONP = r1(M14_ON / M14.load * 100), M14_TP = r1(M14_TOT / M14.load * 100), M14_PP = r1(M14_PPA / M14.load * 100);
  var sav = function (g) { return Math.round((g - M14.ppa) * M14_PPA / 1000); };
  var M14_NOW = sav(M14.grid), M14_HI = sav(M14.hi), M14_LO = sav(M14.lo);
  if (M14_ON !== 2190 || M14_PPA !== 28032 || M14_TOT !== 30222 || M14_ONP !== 3.7 || M14_TP !== 50.4 || !(M14_TP >= M14.goal) ||
      M14_NOW !== 112 || M14_HI !== 224 || M14_LO !== -56) throw new Error('rnw-case-ppa: data drifted');
  var W14 = 740;
  var C14 = { x0: 20, dx: 110, bw: 70, base: 128, k: 5 };
  var y14 = function (v) { return C14.base - v * C14.k; };
  var scen = [[M14.lo, M14_LO], [M14.grid, M14_NOW], [M14.hi, M14_HI]];
  var bars14 = scen.map(function (s, i) {
    var x = C14.x0 + i * C14.dx;
    return '<g id="rnw-p3-g' + i + '" class="hidden"><rect class="rnw-bar ' + (s[1] < 0 ? 'rnw-neg' : 'rnw-pos') + '" x="' + x + '" y="' + y14(s[0]) + '" width="' + C14.bw + '" height="' + s[0] * C14.k + '"/>' +
      '<text class="rnw-lbl" x="' + (x + 35) + '" y="' + (y14(s[0]) - 6) + '" text-anchor="middle">' + (s[1] < 0 ? '−' : '+') + yen(Math.abs(s[1])) + '</text>' +
      '<text class="rnw-tick" x="' + (x + 35) + '" y="' + (C14.base + 15) + '" text-anchor="middle">' + kwh(s[0]) + '</text></g>';
  }).join('');
  S.push(lesson({
    level: 'pro', id: 'rnw-case-ppa', title: 'ケース：工場のコーポレートPPA', pillar: '日本市場', file: 'case-corporate-ppa.md',
    tag: '工場が<b>再エネ電力50%</b>を目指します。屋根置き太陽光では足りないため、20年のオフサイトPPAを結びます。',
    code: N14.code,
    html:
      card('rnw-p3-load', 10, 10, 780, 'gray', '<div class="hd">Kaede Precision · ' + fmt(M14.load) + ' MWh/年</div>' +
        '<div class="rnw-load"><i class="rnw-seg rnw-seg-on" id="rnw-p3-on" style="width:' + M14_ONP + '%"></i><i class="rnw-seg rnw-seg-ppa" id="rnw-p3-ppa" style="left:' + M14_ONP + '%;width:' + M14_PP + '%"></i>' +
        '<em class="rnw-goal hidden" id="rnw-p3-goal" style="left:' + M14.goal + '%"></em></div>' +
        '<div class="rnw-loadl"><span id="rnw-p3-lon" class="hidden">rooftop ' + fmt(M14_ON) + ' MWh (' + M14_ONP + '%)</span>' +
        '<span id="rnw-p3-lppa" class="hidden">オフサイトPPA ' + fmt(M14_PPA) + ' MWh</span><span id="rnw-p3-ltot" class="hidden"><b>' + M14_TP + '%</b> ≥ 目標 ' + M14.goal + '%</span></div>') +
      card('rnw-p3-phys', 10, 134, 380, 'blue', '<div class="hd">フィジカルPPA</div><div class="rnw-flow"><span>発電所</span>›<span>系統</span>›<span>小売</span>›<span>工場</span></div>' +
        '<div class="rnw-sm">電力＋環境価値を供給</div>') +
      card('rnw-p3-virt', 10, 244, 380, 'purple', '<div class="hd">バーチャルPPA</div><div class="rnw-flow"><span>発電所は市場で販売</span>⇄<span>価格差を精算</span></div>' +
        '<div class="rnw-sm">証書は工場へ</div>') +
      card('rnw-p3-money', 406, 134, 384, 'green', '<div class="hd">系統価格 vs PPA ' + kwh(M14.ppa) + '：年間の結果</div>' +
        '<svg class="rnw-svg" width="360" height="146" viewBox="0 0 360 146" aria-hidden="true"><line class="rnw-axis" x1="8" y1="' + C14.base + '" x2="354" y2="' + C14.base + '"/>' +
        '<line class="rnw-mark" x1="8" y1="' + y14(M14.ppa) + '" x2="354" y2="' + y14(M14.ppa) + '"/>' + bars14 + '</svg>') +
      box('rnw-p3-risk', 406, 340, 384, '<span class="chip amber">昼に偏る出力</span> <span class="chip red">開発者の信用力</span> <span class="chip gray">20年契約</span>', 'rnw-chips') +
      moral('rnw-p3-moral', 'PPAで得るのは確実性と再エネ電力であり、安い電力の約束ではない'),
    vis: {
      'rnw-p3-load': 0, 'rnw-p3-goal': 0, 'rnw-p3-on': 1, 'rnw-p3-lon': 1, 'rnw-p3-ppa': 2, 'rnw-p3-lppa': 2, 'rnw-p3-ltot': 3,
      'rnw-p3-phys': 4, 'rnw-p3-virt': 5, 'rnw-p3-money': 6, 'rnw-p3-g1': 6, 'rnw-p3-g0': 7, 'rnw-p3-g2': 7, 'rnw-p3-risk': 8, 'rnw-p3-moral': 9
    },
    steps: [
      { line: N14.at('h', 'cl', 'hg', 'goal'), say: fill('顧客の<b>Kaede Precision</b>は年{l} MWhの電力を使います。大口顧客がサプライヤーに排出削減を求めているため、<b>2030年までに再エネ電力50%</b>を目標にしています。', { l: fmt(M14.load) }), wait: 4200 },
      { line: N14.at('ho', 'on'), say: fill('まずはオンサイトから：2 MWの屋根置き設備は約{o} MWhを発電しますが、負荷の<b>{p}%</b>にすぎません。屋根が小さすぎます。', { o: fmt(M14_ON), p: M14_ONP }) },
      { line: N14.at('off'), say: fill('そこで<b>オフサイトPPA</b>を加えます：別の場所に20 MWの太陽光発電所を新設し、20年契約で約{p} MWhを発電します。', { p: fmt(M14_PPA) }) },
      { line: N14.at('goal'), say: fill('合計：{t} MWh = <b>{p}%</b>。目標を達成し、新設の発電所はこの契約がなければ存在しなかった設備を追加します。', { t: fmt(M14_TOT), p: M14_TP }) },
      { line: N14.at('hs', 'phys'), say: '<b>フィジカルPPA</b>：電力は系統を通り、<b>小売電気事業者</b>が環境価値とともに工場へ供給します。' },
      { line: N14.at('virt'), say: '<b>バーチャルPPA</b>：発電所は市場で売電し、双方が<b>価格差</b>を精算し、非化石証書は工場に渡ります。', wait: 4000 },
      { line: N14.at('hm', 'fix'), say: fill('PPAは20年間{p}で固定されます。工場は現在系統から約{g}で買っているので、今は年<b>{s}</b>の節約になります。', { p: kwh(M14.ppa), g: kwh(M14.grid), s: yen(M14_NOW) }) },
      { line: N14.at('hedge'), say: fill('系統価格が{h}に上がれば節約は{sh}に増えます。{l}に下がれば、PPAの方が{sl}高くなります。これは<b>ヘッジ</b>であり、節約の保証ではありません。', { h: kwh(M14.hi), sh: yen(M14_HI), l: kwh(M14.lo), sl: yen(-M14_LO) }), wait: 4400 },
      { line: N14.at('risk'), say: 'その他のリスク：24時間稼働の工場に対する太陽光の昼に偏る<b>出力形状</b>、開発事業者の財務力、そして多くの事業計画より長い20年の契約期間です。', wait: 4200 },
      { line: N14.at('hk', 'k'), say: 'PPAで得るのは<b>確実性と再エネ電力</b>であり、安い電力の約束ではありません。' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rnw-case-pr': {
      facts: [
        ['発電量ブリッジ', '昨年のMWhから今年のMWhへのウォーターフォール。原因ごとに1本の棒'],
        ['天候要因', '日射量の変化 × 設備容量 × 昨年のPR'],
        ['設備要因', '今年の日射量 × 設備容量 × PRの変化'],
        ['IVカーブ測定', 'ストリングの電流と電圧を測定し、不良モジュールや接続不良を見つける'],
        ['SLA', 'サービスレベル合意：例えば、O&M会社がパワコンを何時間以内に修理すべきか']
      ],
      pitfalls: [
        '天候の影響を除く前にO&M会社のせいにする。',
        '効果で順位付けせずに、すべての対策を一度に提案する。',
        '洗浄は繰り返し必要な年間コストであることを忘れる。'
      ],
      uses: [
        '所有者や金融機関向けの年次パフォーマンスレビュー。',
        '稼働中の発電所を買う前の技術デューデリジェンス。',
        'PRや稼働率の目標を含むO&M契約の再交渉。'
      ],
      interview: [
        { q: '発電量が前年比9%減少しました。どこから始めますか？', a: '日射量とメーターデータを入手し、変化を天候要因と設備（PR）要因に分け、設備要因についてはアラームとO&Mログを掘り下げます。' },
        { q: '3つの対策案をどう順位付けしますか？', a: '投じた1円あたりの回収額で、次にスピードとリスクで順位付けします。費用が毎年発生するのか一度きりなのかも確認します。' }
      ]
    },
    'rnw-case-fip': {
      facts: [
        ['獲得価格', '発電所が実際に得る市場価格の平均。発電する時間帯で加重したもの'],
        ['カニバリゼーション', '太陽光が多いと昼の価格が下がり、太陽光の獲得価格が下がる'],
        ['需給調整市場', '送配電事業者が系統を安定させるため、素早い上げ・下げの調整力を調達する市場'],
        ['容量収入', '系統が必要なときに供給できる状態でいることへの対価。販売電力量とは別'],
        ['感度分析', '入力を1つずつ変え、どの前提が最も重要かを見る']
      ],
      pitfalls: [
        '太陽光の低い獲得価格ではなく市場平均価格を使う。',
        '現在の調整力・容量価格が15年間変わらないとみなす。',
        '蓄電池の増設や交換の費用を入れ忘れる。'
      ],
      uses: [
        '新規の太陽光・蓄電池案件の投資委員会資料。',
        'FIP制度下でのアグリゲーターと契約形態の選定。',
        '市場売電収入に対する銀行のデューデリジェンス。'
      ],
      interview: [
        { q: '太陽光の獲得価格が通常、市場平均価格より低いのはなぜですか？', a: '太陽光は他のすべての太陽光と同じ、価格が最も低い時間帯に発電するからです。系統上の太陽光が多いほど、差は大きくなります。' },
        { q: '蓄電池の事業性が主に調整力収入に依存しています。何を推奨しますか？', a: '感度分析を行い、その収入の一部を契約（例えばアグリゲーター契約）で確保し、下振れケースでも投資回収が蓄電池の寿命内に収まる場合にのみ進めます。' }
      ]
    },
    'rnw-case-ppa': {
      facts: [
        ['オフサイトPPA', '発電所は別の場所にあり、電力またはその価値が系統を通じて買い手に届く'],
        ['オンサイトPPA', '開発事業者が買い手の敷地に太陽光を設置し、その電力を買い手に販売する'],
        ['追加性', '契約によって新たな再エネ設備が建設されること'],
        ['ヘッジ', '価格上昇から守る一方、価格下落の恩恵は手放す固定価格'],
        ['RE100', '再エネ電力100%を約束する企業の国際イニシアチブ']
      ],
      pitfalls: [
        'PPAを節約が保証されたものとして売り込む。',
        '太陽光の出力と24時間負荷の時間ごとのずれを無視する。',
        '開発事業者の信用力を確認せずに20年契約を結ぶ。'
      ],
      uses: [
        'サプライチェーンの脱炭素要請に応える製造業。',
        '再エネ電力を大規模に調達するデータセンターやオフィス。',
        '長期の買い手を確保して新設発電所の資金を調達する開発事業者。'
      ],
      interview: [
        { q: '複数のエリアに工場を持つ会社には、フィジカルPPAとバーチャルPPAのどちらがよいですか？', a: 'バーチャルPPAは金銭精算と証書の移転で済むため多くのエリアの拠点をカバーできますが、フィジカルPPAは各拠点に電力を届ける小売電気事業者が必要です。' },
        { q: 'CFOの質問：このPPAでコストは下がるのか？', a: '現在の系統価格なら、今は下がります。20年間では市場価格次第です。PPAはコストを固定するヘッジです。確実な利点は価格の安定と再エネ比率です。' }
      ]
    }
  });
})();
