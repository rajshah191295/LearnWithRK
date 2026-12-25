/* Supply Chain Management track: Intermediate (mid) lessons: forecasting and accuracy, reorder point and safety
 * stock, monthly S&OP, and the systems map (ERP, APS, WMS, TMS, MES) as a sample architecture.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Shared look comes from core.css (scmc-);
 * ids and level styles start with scmi- (intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="scmc-li' + (c ? ' scmc-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var seq = function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r.join(' '); };
  var notes = function (name, rows) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': no note line ' + arguments[k]);
          out.push(hit);
        }
        return out;
      }
    };
  };
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'scmi-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      bar: function (k, x, bottom, w, h, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, 0, o.html || '', { w: w, h: h, style: 'top:auto;bottom:' + (450 - bottom) + 'px;' + (o.style || ''), cls: 'scmc-bar ' + (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 404, '<span>' + text + '</span>', { w: 800, cls: 'moral scmc-moral hidden' }); },
      paint: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        var off = all.filter(function (x) { return !keep[x]; }), sh = all.filter(function (x) { return keep[x]; });
        if (off.length) a.hide(off);
        if (sh.length) a.show(sh);
      },
      wires: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        wl.forEach(function (x) { if (keep[x]) a.draw(x); else a.rm(x, 'drawn'); });
      },
      tone: function (a, k, t) { a.rm(id(k), TONES); if (t) a.add(id(k), t); },
      mark: function (a, keys, on, c) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        ids(keys).forEach(function (x) { if (keep[x]) a.add(x, c); else a.rm(x, c); });
      },
      h: function (a, k, px) { a.css(id(k), 'height', px + 'px'); }
    };
  };
  var S = [];

  /* ======================= 1. Demand forecasting and accuracy ======================= */
  var N1 = notes('scm-forecast', [
    ['h', '# フライパン1品目、6か月の予測'],
    ['hist', '実績：900、1,000、1,100、800、1,200、1,000（合計6,000）'],
    ['fc', '統計予測：合計5,700'],
    ['b1', ''],
    ['h2', '# どれだけ当たったか'],
    ['err', '毎月の誤差 = 実績 − 予測'],
    ['wmape', 'WMAPE = Σ|A − F| ÷ ΣA = 600 ÷ 6,000 = 10%（精度90%）'],
    ['bias', 'バイアス = (ΣF − ΣA) ÷ ΣA = −5%：いつも低すぎる'],
    ['b2', ''],
    ['h3', '# より良い予測'],
    ['meth', '手法：移動平均、指数平滑、要因を使うML'],
    ['lvl', '判断する粒度で予測する：足し合わせると誤差は縮む'],
    ['fva', '予測付加価値（FVA）：各ステップは単純予測に勝っているか'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['end', '誤差とバイアスを追い、悪化させるステップはやめる']
  ]);
  var F_MON = ['4月', '5月', '6月', '7月', '8月', '9月'];
  var F_A = [900, 1000, 1100, 800, 1200, 1000], F_F = [950, 950, 1000, 900, 950, 950];
  var F_E = F_A.map(function (v, k) { return v - F_F[k]; });
  var F_SA = sum(F_A), F_SF = sum(F_F), F_SE = sum(F_E.map(Math.abs));
  var F_WM = Math.round(100 * F_SE / F_SA), F_BIAS = Math.round(100 * (F_SF - F_SA) / F_SA);
  /* error by planning level (Kumo, last 12 months) and the FVA ladder */
  var F_LVL = [['SKU × 店舗 × 日', 48], ['SKU × DC × 週', 22], ['SKU × 月', 12], ['品目群 × 月', 6]];
  var F_FVA = [['単純予測（前月と同じ）', 14], ['統計モデル', 10], ['営業の修正後', 12]];
  if (F_SA !== 6000 || F_SF !== 5700 || F_SE !== 600 || F_WM !== 10 || F_BIAS !== -5 ||
    F_FVA[0][1] - F_FVA[1][1] !== 4 || F_FVA[1][1] - F_FVA[2][1] !== -2) throw new Error('scm-forecast: data drifted');
  var kf = kit('f');
  var F_X0 = 46, F_GW = 68, F_BW = 26, F_BOT = 320, F_SC = 0.19;
  var fH = function (v) { return Math.round(v * F_SC); };
  var sg = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + num(Math.abs(v)); };
  var F_CH = 'cap base lgA ' + seq('a', 6) + ' ' + seq('m', 6);
  var F_ALL = F_CH + ' lgF ' + seq('f', 6);
  var F_ERR = F_ALL + ' ' + seq('e', 6);
  var fRows = F_MON.map(function (m, k) {
    return '<tr><td>' + m + '</td><td class="scmc-n">' + num(F_A[k]) + '</td><td class="scmc-n">' + num(F_F[k]) + '</td><td class="scmc-n">' + num(Math.abs(F_E[k])) + '</td></tr>';
  }).join('');
  S.push({
    level: 'mid', id: 'scm-forecast', title: '需要予測と予測精度', pillar: '計画', file: 'forecast.md',
    tag: '予測は必ず外れます。優れた計画担当者は<b>どれだけ外れたか</b>（誤差）と<b>どちらに外れたか</b>（バイアス）を測り、プロセスを直します。',
    code: N1.code,
    html:
      kf.box('cap', F_X0, 14, 'フライパン 26 cm · 月あたりの個数', { w: 400, cls: 'scmc-cap' }) +
      kf.box('base', F_X0 - 6, F_BOT, '', { w: 6 * F_GW + 4, h: 2, cls: 'scmc-tl' }) +
      F_A.map(function (v, k) { return kf.bar('a' + k, F_X0 + k * F_GW + 4, F_BOT, F_BW, fH(v), { cls: 'blue' }); }).join('') +
      F_F.map(function (v, k) { return kf.bar('f' + k, F_X0 + k * F_GW + 4 + F_BW + 3, F_BOT, F_BW, fH(v), { cls: 'amber scmi-fc' }); }).join('') +
      F_MON.map(function (m, k) { return kf.box('m' + k, F_X0 + k * F_GW, F_BOT + 6, m, { w: 60, cls: 'scmc-ax scmc-c' }); }).join('') +
      F_E.map(function (v, k) { return kf.box('e' + k, F_X0 + k * F_GW + 2, F_BOT + 26, sg(v), { w: 56, cls: 'scmc-tag ' + (v < 0 ? 'amber' : v > 0 ? 'blue' : 'gray') }); }).join('') +
      kf.box('lgA', F_X0, 40, '<span class="scmi-sw blue"></span>実績', { w: 160, cls: 'scmc-ax' }) +
      kf.box('lgF', F_X0 + 170, 40, '<span class="scmi-sw amber scmi-fc"></span>予測', { w: 160, cls: 'scmc-ax' }) +
      kf.box('tbl', 480, 14, hd('実績（A）、予測（F）、誤差') + '<table class="scmc-tbl"><tr><th>月</th><th class="scmc-n">A</th><th class="scmc-n">F</th><th class="scmc-n">|A − F|</th></tr>' + fRows +
        '<tr class="scmc-ok"><td>合計</td><td class="scmc-n">' + num(F_SA) + '</td><td class="scmc-n">' + num(F_SF) + '</td><td class="scmc-n">' + num(F_SE) + '</td></tr></table>', { w: 300, cls: 'card blue scmc-card' }) +
      kf.box('acc', 480, 262, hd('誤差（WMAPE）') + '<div class="scmc-formula">Σ|A − F| ÷ ΣA = ' + num(F_SE) + ' ÷ ' + num(F_SA) + ' = <b>' + F_WM + '%</b></div>' + li('予測精度 = 100% − ' + F_WM + '% = <b>' + (100 - F_WM) + '%</b>'), { w: 300, cls: 'card green scmc-card' }) +
      kf.box('bias', 480, 262, hd('バイアス：どちら向き？') + '<div class="scmc-formula">(ΣF − ΣA) ÷ ΣA = (' + num(F_SF) + ' − ' + num(F_SA) + ') ÷ ' + num(F_SA) + ' = <b>' + F_BIAS + '%</b></div>' + li('6か月中4か月で低すぎ：棚が空になる', 'bad'), { w: 300, cls: 'card red scmc-card' }) +
      kf.box('meth', 480, 14, hd('予測手法') + li('<b>移動平均</b>：直近数か月の平均') + li('<b>指数平滑</b>：最近の月ほど重く。トレンドや季節性も加えられる') +
        li('<b>機械学習</b>：価格、販促、天気、祝日などの要因を加える') + li('<b>判断</b>：営業やマーケティングが既知のイベントを加える'), { w: 300, cls: 'card purple scmc-card' }) +
      kf.box('lvl', 480, 14, hd('粒度別の誤差（Kumo、直近12か月）') + F_LVL.map(function (r) {
        return '<div class="scmi-hrow"><span>' + r[0] + '</span><i class="scmc-hbar amber" style="width:' + (r[1] * 2.4) + 'px"><span>' + r[1] + '%</span></i></div>';
      }).join('') + li('足し合わせると上下が打ち消し合う。在庫は買う・運ぶ粒度で計画する。'), { w: 300, cls: 'card amber scmc-card' }) +
      kf.box('fva', 480, 14, hd('予測付加価値（FVA）') + F_FVA.map(function (r, k) { return fld(r[0], 'WMAPE ' + r[1] + '%'); }).join('') +
        li('モデル対単純予測：<b>' + (F_FVA[0][1] - F_FVA[1][1]) + ' ポイント改善</b>', 'ok') + li('修正対モデル：<b>' + (F_FVA[2][1] - F_FVA[1][1]) + ' ポイント悪化</b>', 'bad'), { w: 300, cls: 'card blue scmc-card' }) +
      kf.moral('誤差とバイアスを測り、価値を生むステップだけ残す'),
    steps: [
      { line: N1.at('h', 'hist'), say: 'Kumoは26 cmのフライパンを売っています。6か月で消費者は<b>6,000</b>個買いましたが、同じ数の月は一度もありません。', run: function (a) {
        kf.paint(a, F_CH);
      }, wait: 3400 },
      { line: N1.at('fc'), say: '計画システムは毎月の<b>統計予測</b>を作りました。合計は5,700です。', run: function (a) {
        kf.paint(a, F_ALL);
      }, wait: 3400 },
      { line: N1.at('h2', 'err'), say: '<b>誤差</b>は実績から予測を引いたものです。高すぎた月もありますが、多くは低すぎました。', run: function (a) {
        kf.paint(a, F_ERR + ' tbl');
      }, wait: 3800 },
      { line: N1.at('wmape'), say: '符号を外して誤差を足し、売上で割ります。<b>WMAPE 10%</b>、つまり予測精度は90%です。', run: function (a) {
        kf.paint(a, F_ERR + ' tbl acc'); a.flash(kf.id('acc'));
      }, wait: 4000 },
      { line: N1.at('bias'), say: '誤差は向きを隠します。<b>バイアス</b>は符号を残します。−5%は予測がいつも低いことを示し、何度も欠品します。', run: function (a) {
        kf.paint(a, F_ERR + ' tbl bias'); a.flash(kf.id('bias'));
      }, wait: 4200 },
      { line: N1.at('h3', 'meth'), say: '手法は単純な平均から、価格や販促などの要因を使う<b>機械学習</b>まであります。安定した品目では単純な方が勝つことも多いです。', run: function (a) {
        kf.paint(a, F_ERR + ' meth');
      }, wait: 4000 },
      { line: N1.at('lvl'), say: '店舗・日ごとの予測は月ごとよりずっとばらつきます。<b>判断する粒度</b>で予測しましょう。買う、作る、運ぶ単位です。', run: function (a) {
        kf.paint(a, F_ERR + ' lvl');
      }, wait: 4200 },
      { line: N1.at('fva'), say: '<b>予測付加価値</b>は各ステップを単純予測と比べます。ここではモデルは役立ちますが、営業の修正は予測を<b>悪化</b>させています。', run: function (a) {
        kf.paint(a, F_ERR + ' fva'); a.flash(kf.id('fva'));
      }, wait: 4200 },
      { line: N1.at('h4', 'end'), say: '<b>誤差とバイアス</b>を毎月、品目群ごとに追い、数字を良くしないステップはやめましょう。', run: function (a) {
        kf.paint(a, F_ERR + ' fva moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Reorder point and safety stock ======================= */
  var N2 = notes('scm-inventory', [
    ['h', '# Kumo DCのフライパン1品目'],
    ['data', '需要 1日40個（σ 12）、サプライヤーのリードタイム9日、原価¥4,000'],
    ['b1', ''],
    ['h2', '# いくつ発注するか'],
    ['eoq', 'EOQ = √(2 × D × S ÷ H) = √(2 × 14,600 × 8,000 ÷ 800) ≈ 540'],
    ['saw', '在庫は1日40個ずつ減り、入荷で跳ね上がる'],
    ['b2', ''],
    ['h3', '# いつ発注するか'],
    ['rop', '発注点 = d × L + SS = 40 × 9 + 59 = 419'],
    ['ss', '安全在庫 = z × σ × √L = 1.65 × 12 × 3 ≈ 59（サイクルサービス率95%）'],
    ['spike', '忙しいサイクル（1日44個）はバッファを使う：在庫は5まで下がるが0未満にならない'],
    ['b3', ''],
    ['h4', '# サービスには在庫が要る'],
    ['svc', '90% → 46 · 95% → 59 · 99% → 84 · 99.9% → 111'],
    ['end', 'ばらつきかリードタイムを減らせば安全在庫は少なくて済む']
  ]);
  var V_D = 40, V_SIG = 12, V_L = 9, V_COST = 4000, V_S = 8000, V_HP = 20, V_Z = 1.65, V_DAYS = 30;
  var V_YR = V_D * 365, V_H = V_COST * V_HP / 100;
  var V_Q = Math.round(Math.sqrt(2 * V_YR * V_S / V_H));
  var V_SS = Math.round(V_Z * V_SIG * Math.sqrt(V_L)), V_DL = V_D * V_L, V_ROP = V_DL + V_SS;
  var V_TOP = V_Q + V_SS, V_CYC = V_Q / V_D, V_ORD = (V_TOP - V_ROP) / V_D;
  var V_SPK = 44, V_LOW = V_TOP - V_SPK * V_CYC;
  var V_SVC = [['90%', 1.28], ['95%', 1.65], ['99%', 2.33], ['99.9%', 3.09]].map(function (r) { return [r[0], r[1], Math.round(r[1] * V_SIG * Math.sqrt(V_L))]; });
  if (V_YR !== 14600 || V_H !== 800 || V_Q !== 540 || V_SS !== 59 || V_ROP !== 419 || V_TOP !== 599 || V_CYC !== 13.5 || V_ORD !== 4.5 ||
    V_LOW !== 5 || V_SVC.map(function (r) { return r[2]; }).join() !== '46,59,84,111') throw new Error('scm-inventory: data drifted');
  var kv = kit('v');
  var vX = function (d) { return Math.round(44 + d * 430 / V_DAYS); };
  var vY = function (u) { return Math.round(330 - u * 0.4); };
  var vP = function (pts) { return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + vX(p[0]) + ' ' + vY(p[1]); }).join(' '); };
  var V_C1 = vP([[0, V_TOP], [V_CYC, V_SS]]);
  var V_SAW = vP([[0, V_TOP], [V_CYC, V_SS], [V_CYC, V_TOP], [2 * V_CYC, V_SS], [2 * V_CYC, V_TOP], [V_DAYS, V_TOP - V_D * (V_DAYS - 2 * V_CYC)]]);
  var V_SPKP = vP([[V_CYC, V_TOP], [2 * V_CYC, V_LOW]]);
  var V_CH = 'axis cap d0 d1';
  var V_ROPL = 'rop ssb', V_LT = 'ord arr lt';
  S.push({
    level: 'mid', id: 'scm-inventory', title: '発注点と安全在庫', pillar: '在庫', file: 'inventory.md',
    tag: '<b>いくつ</b>（EOQ）と<b>いつ</b>（発注点）発注するか。安全在庫は需要が平均を上回る日をカバーします。',
    code: N2.code,
    html:
      kv.box('axis', vX(0), vY(650), '', { w: vX(V_DAYS) - vX(0), h: vY(0) - vY(650), cls: 'scmc-axis' }) +
      kv.box('cap', vX(0), 22, 'DCの在庫数、0 → 30日目', { w: 420, cls: 'scmc-cap' }) +
      kv.box('d0', vX(0) - 20, vY(0) + 6, '0日目', { w: 60, cls: 'scmc-ax' }) +
      kv.box('d1', vX(V_DAYS) - 50, vY(0) + 6, '30日目', { w: 60, cls: 'scmc-ax scmc-r' }) +
      kv.box('ssb', vX(0), vY(V_SS), '<span>安全在庫 ' + V_SS + '</span>', { w: vX(V_DAYS) - vX(0), h: vY(0) - vY(V_SS), cls: 'scmc-band amber' }) +
      kv.box('rop', vX(0), vY(V_ROP), '<span>発注点 ' + V_ROP + '</span>', { w: vX(V_DAYS) - vX(0), h: 2, cls: 'scmc-hline blue' }) +
      svg(kv.wire('c1', V_C1, { marker: 'none', cls: 'scmc-wb scmc-thick' }) + kv.wire('saw', V_SAW, { marker: 'none', cls: 'scmc-wb scmc-thick' }) +
        kv.wire('spk', V_SPKP, { marker: 'none', cls: 'scmc-wr scmc-thick scmi-dash' })) +
      kv.box('ord', vX(V_ORD) - 30, vY(V_ROP) - 46, '発注 ' + V_Q, { w: 92, cls: 'scmc-tag blue' }) +
      kv.box('arr', vX(V_CYC) + 6, vY(V_TOP) - 30, '+' + V_Q + ' 入荷', { w: 120, cls: 'scmc-tag green' }) +
      kv.box('lt', vX(V_ORD), vY(0) + 26, '<span>リードタイム ' + V_L + '日</span>', { w: vX(V_CYC) - vX(V_ORD), h: 24, cls: 'scmc-span amber' }) +
      kv.box('low', 150, 44, '忙しいサイクル：1日44個 → 最低 ' + V_LOW, { w: 300, cls: 'scmc-tag red' }) +
      kv.box('sku', 510, 14, hd('フライパン 26 cm · Kumo DC') + fld('平均需要', V_D + ' ／日') + fld('日々のばらつき（σ）', V_SIG + ' ／日') +
        fld('サプライヤーのリードタイム', V_L + '日') + fld('単価', '¥' + num(V_COST)), { w: 270, cls: 'card blue scmc-card' }) +
      kv.box('eoq', 510, 200, hd('いくつ：EOQ') + '<div class="scmc-formula">√(2 × D × S ÷ H) ≈ <b>' + V_Q + '</b></div>' + fld('D：年間需要', num(V_YR)) +
        fld('S：1回の発注コスト', '¥' + num(V_S)) + fld('H：1個を1年持つコスト', '¥' + num(V_H) + ' (' + V_HP + '%)'), { w: 270, cls: 'card purple scmc-card' }) +
      kv.box('ropc', 510, 14, hd('いつ：発注点') + '<div class="scmc-formula">d × L + SS = ' + V_D + ' × ' + V_L + ' + ' + V_SS + ' = <b>' + V_ROP + '</b></div>' +
        li('待つ間の需要：<b>' + V_DL + '</b>') + li('入荷は平均して在庫が<b>' + V_SS + '</b>になった時'), { w: 270, cls: 'card blue scmc-card' }) +
      kv.box('ssc', 510, 200, hd('安全在庫') + '<div class="scmc-formula">z × σ × √L = ' + V_Z + ' × ' + V_SIG + ' × ' + Math.sqrt(V_L) + ' ≈ <b>' + V_SS + '</b></div>' +
        li('z = ' + V_Z + ' で、1サイクルで欠品しない確率が<b>95%</b>'), { w: 270, cls: 'card amber scmc-card' }) +
      kv.box('svc', 510, 14, hd('サービスを上げると在庫はずっと増える') + '<table class="scmc-tbl"><tr><th>サイクルサービス率</th><th class="scmc-n">z</th><th class="scmc-n">安全在庫</th></tr>' +
        V_SVC.map(function (r) { return '<tr' + (r[0] === '95%' ? ' class="scmc-ok"' : '') + '><td>' + r[0] + '</td><td class="scmc-n">' + r[1] + '</td><td class="scmc-n">' + r[2] + '</td></tr>'; }).join('') +
        '</table>' + li('99%から99.9%にすると<b>' + (V_SVC[3][2] - V_SVC[2][2]) + '</b>個増えて0.9ポイント'), { w: 270, cls: 'card green scmc-card' }) +
      kv.box('lvr', 510, 236, hd('バッファを減らすには') + li('リードタイムを半分の2.25日に：√Lが半分、安全在庫も半分') + li('σを減らす：より良い予測、より安定した注文'), { w: 270, cls: 'card purple scmc-card' }) +
      kv.moral('安全在庫はばらつきの代償：サービスではなくばらつきを減らす'),
    steps: [
      { line: N2.at('h', 'data'), say: 'Kumo DCは<b>1日約40個</b>売りますが、25個の日も55個の日もあります。サプライヤーの納品には<b>9日</b>かかります。', run: function (a) {
        kv.paint(a, V_CH + ' sku'); kv.wires(a, '');
      }, wait: 3600 },
      { line: N2.at('h2', 'eoq'), say: 'まず<b>いくつ</b>発注するか。経済的発注量は発注コストと保有コストを釣り合わせます。約<b>540</b>個です。', run: function (a) {
        kv.paint(a, V_CH + ' sku eoq'); kv.wires(a, '');
      }, wait: 4000 },
      { line: N2.at('saw'), say: '在庫は599から始まり、<b>1日40個</b>ずつ減ります。何も届かなければ2週間で棚は空です。', run: function (a) {
        kv.paint(a, V_CH + ' sku eoq'); kv.wires(a, 'c1');
      }, wait: 3600 },
      { line: N2.at('h3', 'rop'), say: 'そこで在庫が<b>発注点</b>に達したら発注します。9日の待ちをカバーする360個に、バッファ59を足して<b>419</b>です。', run: function (a) {
        kv.paint(a, V_CH + ' ' + V_ROPL + ' ord ropc'); kv.wires(a, 'c1');
      }, wait: 4200 },
      { line: N2.at('rop'), say: '9日後、在庫がバッファに達した所でちょうど入荷します。これが繰り返され、おなじみの<b>のこぎり型</b>になります。', run: function (a) {
        kv.paint(a, V_CH + ' ' + V_ROPL + ' ' + V_LT + ' ropc'); kv.wires(a, 'saw');
      }, wait: 4000 },
      { line: N2.at('ss'), say: 'バッファが<b>安全在庫</b>です：z × σ × √リードタイム。z = 1.65なら<b>95%</b>のサイクルで欠品しないと見込めます。', run: function (a) {
        kv.paint(a, V_CH + ' ' + V_ROPL + ' ' + V_LT + ' ropc ssc'); kv.wires(a, 'saw'); a.flash(kv.id('ssb'));
      }, wait: 4200 },
      { line: N2.at('spike'), say: '忙しいサイクルでは消費者が<b>1日44個</b>買います。在庫は5まで下がりますが、ゼロにはなりません。バッファが役目を果たしました。', run: function (a) {
        kv.paint(a, V_CH + ' ' + V_ROPL + ' low ssc'); kv.wires(a, 'saw spk');
      }, wait: 4000 },
      { line: N2.at('h4', 'svc'), say: 'サービスを上げるほど在庫はずっと増えます。99%から<b>99.9%</b>にすると、1ポイント未満のために27個増えます。', run: function (a) {
        kv.paint(a, V_CH + ' ' + V_ROPL + ' svc lvr'); kv.wires(a, 'saw');
      }, wait: 4200 },
      { line: N2.at('end'), say: '本当のてこは<b>ばらつき</b>と<b>リードタイム</b>です。これを縮めれば、同じサービスでもバッファは小さくて済みます。', run: function (a) {
        kv.paint(a, V_CH + ' ' + V_ROPL + ' svc lvr moral'); kv.wires(a, 'saw');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. S&OP: one plan each month ======================= */
  var N3 = notes('scm-sop', [
    ['h', '# S&OP：販売・事業計画'],
    ['what', '毎月1回のサイクルで、販売、供給、財務が1つの計画に合意'],
    ['b1', ''],
    ['s1', '1. データ：前月を締め、予測を更新'],
    ['s2', '2. 需要レビュー：10,000 · 11,000 · 12,600個'],
    ['s3', '3. 供給レビュー：生産能力 月10,400 → 2,400不足'],
    ['s4', '4. プレS&OP：費用付きの選択肢'],
    ['s5', '5. 経営S&OP：決めて責任を持つ'],
    ['b2', ''],
    ['h2', '# 決定'],
    ['dec', '先行生産400 · 残業1,600 · 販促を移動（800）'],
    ['one', '供給計画 = 充足する需要 = 32,800：全員がこれに従う'],
    ['b3', ''],
    ['h3', '# 測る'],
    ['kpi', '予測精度、計画遵守率、OTIF、在庫日数']
  ]);
  var O_DEM = [10000, 11000, 12600], O_CAP = 10400;
  var O_GAP = O_DEM.map(function (d) { return O_CAP - d; });
  var O_PRE = 400, O_OT = [0, 600, 1000], O_MOVE = 800;
  var O_SUP = O_OT.map(function (v) { return O_CAP + v; });
  var O_SERVED = [O_DEM[0], O_DEM[1], O_DEM[2] - O_MOVE];
  var O_OTP = 1500, O_HOLDU = 150, O_MARGIN = 2400;
  var O_COST = sum(O_OT) * O_OTP + O_PRE * O_HOLDU, O_LOST = -sum(O_GAP) * O_MARGIN;
  if (O_GAP.join() !== '400,-600,-2200' || sum(O_GAP) !== -2400 || sum(O_OT) !== 1600 || O_PRE !== O_GAP[0] || O_PRE + sum(O_OT) + O_MOVE !== -(O_GAP[1] + O_GAP[2]) ||
    sum(O_SUP) !== 32800 || sum(O_SERVED) !== 32800 || O_SUP[2] + O_PRE !== O_SERVED[2] || O_SUP[0] - O_PRE !== O_SERVED[0] ||
    O_COST !== 2460000 || O_LOST !== 5760000) throw new Error('scm-sop: data drifted');
  var ko = kit('o');
  var O_STEP = [['データ', '月を締め、予測を更新'], ['需要レビュー', '営業とマーケティングが需要に合意'], ['供給レビュー', '生産部門が能力を確認'],
    ['プレS&OP', '計画担当者が選択肢を作る'], ['経営S&OP', '経営層が決める']];
  var O_MON = ['1か月目', '2か月目', '3か月目'];
  var O_BOT = 250, O_SC = 0.0135, O_GX = [300, 384, 468];
  var oH = function (v) { return Math.round(v * O_SC); };
  var kyen = function (v) { return '¥' + num(v / 1000) + 'k'; };
  var O_CH = 'base cap capl capt ' + seq('m', 3);
  S.push({
    level: 'mid', id: 'scm-sop', title: 'S&OP：毎月1つの計画', pillar: '計画', file: 'sop.md',
    tag: '販売・事業計画（S&OP）は、<b>ばらばらの計画</b>を毎月1つの合意した数字にまとめ、トレードオフは経営層が決めます。',
    code: N3.code,
    html:
      O_STEP.map(function (s, k) {
        return ko.box('s' + k, 16, 16 + k * 70, '<b>' + (k + 1) + ' · ' + s[0] + '</b><small>' + s[1] + '</small>', { w: 196, h: 58, cls: 'scmc-node blue scmi-step' });
      }).join('') +
      ko.box('cap', 226, 16, '月あたりの個数 · 次の四半期', { w: 320, cls: 'scmc-cap' }) +
      ko.box('base', 226, O_BOT, '', { w: 330, h: 2, cls: 'scmc-tl' }) +
      ko.box('capl', 226, O_BOT - oH(O_CAP), '', { w: 330, h: 2, cls: 'scmc-hline red' }) +
      ko.box('capt', 222, O_BOT - oH(O_CAP) + 8, '生産能力<br>' + num(O_CAP), { w: 76, cls: 'scmc-ax scmi-red' }) +
      O_DEM.map(function (v, k) {
        return ko.bar('d' + k, O_GX[k], O_BOT, 38, oH(v), { cls: 'blue' }) +
          ko.box('dv' + k, O_GX[k] - 12, O_BOT - oH(v) - 18, num(v), { w: 62, cls: 'scmc-val' }) +
          ko.bar('p' + k, O_GX[k] + 42, O_BOT, 38, oH(O_SUP[k]), { cls: 'green' }) +
          ko.box('pv' + k, O_GX[k] + 30, O_BOT - oH(O_SUP[k]) - 18, num(O_SUP[k]), { w: 62, cls: 'scmc-val' }) +
          ko.box('m' + k, O_GX[k] - 10, O_BOT + 6, O_MON[k], { w: 100, cls: 'scmc-ax scmc-c' });
      }).join('') +
      ko.box('lg', 226, 40, '<span class="scmi-sw blue"></span>需要 <span class="scmi-sw green"></span>供給計画', { w: 300, cls: 'scmc-ax' }) +
      ko.box('gap', 590, 16, hd('生産能力とのギャップ') + O_GAP.map(function (g, k) { return fld(O_MON[k], (g > 0 ? '+' : '−') + num(Math.abs(g))); }).join('') +
        li('四半期：<b>' + num(-sum(O_GAP)) + ' 不足</b>', 'bad'), { w: 190, cls: 'card red scmc-card' }) +
      ko.box('opt', 226, 286, hd('検討する選択肢（プレS&OP）') + '<div class="scmi-cols">' +
        li('<b>先行生産</b> ' + O_PRE + ' 個を1か月目に · ' + kyen(O_PRE * O_HOLDU) + ' の保管費') + li('<b>残業</b> 月1,000個まで · ¥' + num(O_OTP) + ' ／個') +
        li('<b>販促を移動</b> 4か月目へ · 営業の合意が必要') + li('<b>何もしない</b>：失う販売 ' + num(-sum(O_GAP)) + ' 個 · ' + kyen(O_LOST) + ' の粗利') + '</div>', { w: 554, cls: 'card amber scmc-card' }) +
      ko.box('dec', 226, 286, hd('決定（経営S&OP）') + '<div class="scmi-cols">' +
        li('先行生産 <b>' + O_PRE + '</b> 個を1か月目に', 'ok') + li('残業 <b>' + num(O_OT[1]) + '</b> + <b>' + num(O_OT[2]) + '</b>', 'ok') +
        li('販促 <b>' + O_MOVE + '</b> 個を4か月目へ移動', 'ok') + li('費用 <b>' + kyen(O_COST) + '</b>（逸失 ' + kyen(O_LOST) + ' の代わり）', 'ok') + '</div>', { w: 554, cls: 'card green scmc-card' }) +
      ko.box('one', 590, 16, hd('1つの数字') + fld('供給計画', num(sum(O_SUP))) + fld('充足する需要', num(sum(O_SERVED))) +
        li('工場、購買、営業が全員従う数字：<b>' + num(sum(O_SUP)) + '</b>'), { w: 190, cls: 'card blue scmc-card' }) +
      ko.box('kpi', 226, 286, hd('S&OPスコアカード') + '<div class="scmi-cols">' + li('予測精度とバイアス') + li('計画遵守率：計画通り作れたか') +
        li('顧客へのOTIF') + li('在庫日数と現金') + '</div>', { w: 554, cls: 'card purple scmc-card' }) +
      ko.moral('会議では反対してよい。その後は全員が1つの計画に従う'),
    steps: [
      { line: N3.at('h', 'what'), say: '営業は在庫を、工場は安定した負荷を、財務は寝ている現金の削減を望みます。<b>S&OP</b>は毎月5つのステップで1つの計画に合意します。', run: function (a) {
        ko.paint(a, seq('s', 5)); ko.mark(a, seq('s', 5), '', 'scmc-on');
      }, wait: 3800 },
      { line: N3.at('s1'), say: '<b>ステップ1、データ</b>：前月の実績を締め、統計予測を更新します。', run: function (a) {
        ko.paint(a, seq('s', 5) + ' ' + O_CH); ko.mark(a, seq('s', 5), 's0', 'scmc-on');
      }, wait: 3400 },
      { line: N3.at('s2'), say: '<b>需要レビュー</b>：営業とマーケティングが販促と新規顧客を加えます。3か月目の需要は<b>12,600</b>まで増えます。', run: function (a) {
        ko.paint(a, seq('s', 5) + ' ' + O_CH + ' d0 d1 d2 dv0 dv1 dv2'); ko.mark(a, seq('s', 5), 's1', 'scmc-on');
      }, wait: 3800 },
      { line: N3.at('s3'), say: '<b>供給レビュー</b>：ラインは月10,400個を作れます。四半期で<b>2,400個不足</b>します。', run: function (a) {
        ko.paint(a, seq('s', 5) + ' ' + O_CH + ' d0 d1 d2 dv0 dv1 dv2 gap'); ko.mark(a, seq('s', 5), 's2', 'scmc-on'); a.flash(ko.id('capl'));
      }, wait: 4000 },
      { line: N3.at('s4'), say: '<b>プレS&OP</b>：計画担当者は決めません。経営層が決められるよう<b>費用付きの選択肢</b>を準備します。', run: function (a) {
        ko.paint(a, seq('s', 5) + ' ' + O_CH + ' d0 d1 d2 dv0 dv1 dv2 gap opt'); ko.mark(a, seq('s', 5), 's3', 'scmc-on');
      }, wait: 4000 },
      { line: N3.at('s5', 'h2', 'dec'), say: '<b>経営S&OP</b>：先行生産、残業、販促1件の移動を決めます。費用は<b>¥2,460k</b>で、¥5,760kの粗利を失うより安く済みます。', run: function (a) {
        ko.paint(a, seq('s', 5) + ' ' + O_CH + ' lg d0 d1 d2 dv0 dv1 dv2 p0 p1 p2 pv0 pv1 pv2 gap dec'); ko.mark(a, seq('s', 5), 's4', 'scmc-on');
      }, wait: 4400 },
      { line: N3.at('one'), say: 'これで<b>1つの数字</b>ができました。32,800個です。工場、購買、営業が全員これに従います。', run: function (a) {
        ko.paint(a, seq('s', 5) + ' ' + O_CH + ' lg d0 d1 d2 dv0 dv1 dv2 p0 p1 p2 pv0 pv1 pv2 one dec'); ko.mark(a, seq('s', 5), 's4', 'scmc-on'); a.flash(ko.id('one'));
      }, wait: 3800 },
      { line: N3.at('h3', 'kpi'), say: '毎月プロセスを採点します。予測精度、<b>計画遵守率</b>、OTIF、在庫日数。', run: function (a) {
        ko.paint(a, seq('s', 5) + ' ' + O_CH + ' lg d0 d1 d2 dv0 dv1 dv2 p0 p1 p2 pv0 pv1 pv2 one kpi'); ko.mark(a, seq('s', 5), '', 'scmc-on');
      }, wait: 3800 },
      { line: N3.at('one'), say: '会議は報告を読む場ではなく<b>トレードオフ</b>を決める場です。そこで議論し、その後は一緒に約束を守ります。', run: function (a) {
        ko.paint(a, seq('s', 5) + ' ' + O_CH + ' lg d0 d1 d2 dv0 dv1 dv2 p0 p1 p2 pv0 pv1 pv2 one kpi moral'); ko.mark(a, seq('s', 5), 's4', 'scmc-on');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. The systems map (sample architecture) ======================= */
  var N4 = notes('scm-systems', [
    ['h', '# サプライチェーンのシステム地図'],
    ['layers', '計画（APS）· 記録（ERP）· 実行（MES、WMS、TMS）· 取引先'],
    ['erp', 'ERP：注文、在庫、お金、マスタデータの基幹システム'],
    ['b1', ''],
    ['h2', '# 1件の注文を追う'],
    ['order', '小売がEDIで240個を注文。ERPが引当可能数を確認'],
    ['wms', 'WMSがDCで24個入り10箱をピッキング'],
    ['tms', 'TMSがトラックを手配。ASNで小売に何が届くかを知らせる'],
    ['b2', ''],
    ['h3', '# 注文の裏側'],
    ['aps', 'APSが予測と計画を行い、計画オーダーをERPに返す'],
    ['mes', 'MESが工場を動かす。発注書はEDIでサプライヤーへ'],
    ['ct', 'データ基盤とコントロールタワー：イベントを集め、KPIを出す'],
    ['b3', ''],
    ['h4', '# マスタデータ'],
    ['md', '箱の入数が1つ違うだけで、ピッキング、トラック、請求が崩れる']
  ]);
  var Y_ORD = 240, Y_CTN = 24, Y_ONH = 1000, Y_ALLOC = 700, Y_BAD = 20;
  var Y_ATP = Y_ONH - Y_ALLOC, Y_CARTONS = Y_ORD / Y_CTN, Y_BADC = Y_ORD / Y_BAD;
  if (Y_ATP !== 300 || Y_CARTONS !== 10 || Y_BADC !== 12 || Y_ATP < Y_ORD) throw new Error('scm-systems: data drifted');
  var ky = kit('y');
  var Y_N = [
    ['ret', 16, 120, 130, '🛒', '小売', '注文を送る'],
    ['sup', 16, 300, 130, '🏭', 'サプライヤー', '発注書を受ける'],
    ['aps', 200, 20, 220, '📈', 'APS · 計画', '予測、S&OP、MRP'],
    ['ct', 560, 20, 220, '📊', 'データ基盤', 'コントロールタワー、KPI'],
    ['erp', 300, 140, 200, '🗄️', 'ERP', '注文、在庫、お金'],
    ['mes', 180, 300, 150, '⚙️', 'MES · 工場', '製造オーダー'],
    ['wms', 380, 300, 150, '📦', 'WMS · DC', 'ピッキング、梱包、出荷'],
    ['tms', 580, 300, 150, '🚚', 'TMS · トラック', 'ルート、運送会社']
  ];
  var Y_KEYS = Y_N.map(function (n) { return n[0]; }).join(' ');
  S.push({
    level: 'mid', id: 'scm-systems', title: 'システム地図：ERP、APS、WMS、TMS', pillar: 'システム', file: 'systems.md',
    tag: '参考アーキテクチャ：<b>ERP</b>が記録し、<b>APS</b>が計画し、<b>MES、WMS、TMS</b>が現場の作業を動かします。',
    code: N4.code,
    html: svg(
      ky.wire('w0', 'M 148 152 L 296 172', { cls: 'scmc-wb' }) +
      ky.wire('w1', 'M 440 224 L 455 296', { cls: 'scmc-wb' }) +
      ky.wire('w2', 'M 532 332 L 576 332', { cls: 'scmc-wb' }) +
      ky.wire('w4', 'M 320 86 L 360 136', { cls: 'scmc-wp' }) +
      ky.wire('w5', 'M 340 224 L 270 296', { cls: 'scmc-wp' }) +
      ky.wire('w6', 'M 296 206 L 148 318', { cls: 'scmc-wa' }) +
      ky.wire('w7', 'M 502 160 C 560 130 610 110 640 88', { cls: 'scmc-wg scmi-dash' })) +
      Y_N.map(function (n) {
        return ky.box(n[0], n[1], n[2], '<span class="scmc-ico">' + n[4] + '</span><b>' + n[5] + '</b><small>' + n[6] + '</small>', { w: n[3], h: n[0] === 'erp' ? 80 : 64, cls: 'scmc-node blue' });
      }).join('') +
      ky.box('det', 540, 186, '', { w: 240, cls: 'card blue scmc-card scmi-det' }) +
      ky.moral('記録は1つのシステムに、マスタデータは正しく、受け渡しは明確に'),
    steps: [
      { line: N4.at('h', 'layers'), say: '典型的な地図：上に<b>計画</b>、中央に<b>ERP</b>、下に<b>実行</b>システム、左に取引先。', run: function (a) {
        ky.paint(a, Y_KEYS + ' det'); ky.wires(a, ''); ky.mark(a, Y_KEYS, '', 'scmc-on');
        a.text(ky.id('det'), hd('3つの層') + li('<b>計画</b>：APS') + li('<b>記録</b>：ERP') + li('<b>実行</b>：MES、WMS、TMS'));
      }, wait: 3800 },
      { line: N4.at('erp'), say: '<b>ERP</b>（統合基幹業務システム）は記録の中心です。注文、在庫、請求、そして全員が共有する<b>マスタデータ</b>。', run: function (a) {
        ky.paint(a, Y_KEYS + ' det'); ky.wires(a, ''); ky.mark(a, Y_KEYS, 'erp', 'scmc-on');
        a.text(ky.id('det'), hd('品目マスタ（ERP）') + li('フライパン 26 cm') + li('1箱 <b>' + Y_CTN + '</b>') + li('サプライヤーのリードタイム <b>9日</b>'));
      }, wait: 3800 },
      { line: N4.at('h2', 'order'), say: '小売がEDIで<b>240個</b>を注文します。ERPは<b>引当可能数</b>を確認します。手持ち1,000、引当済み700、空き300です。', run: function (a) {
        ky.paint(a, Y_KEYS + ' det'); ky.wires(a, 'w0'); ky.mark(a, Y_KEYS, 'ret erp', 'scmc-on');
        a.text(ky.id('det'), hd('引当可能数（ATP）') + fld('手持ち', num(Y_ONH)) + fld('引当済み', '− ' + num(Y_ALLOC)) + fld('空き', num(Y_ATP) + ' ≥ ' + Y_ORD + ' ✓'));
        a.send(ky.id('ret'), ky.id('erp'), '発注 ' + Y_ORD);
      }, wait: 4200 },
      { line: N4.at('wms'), say: 'ERPは注文を<b>WMS</b>（倉庫管理システム）に渡し、WMSは<b>24個入り10箱</b>をピッキングします。', run: function (a) {
        ky.paint(a, Y_KEYS + ' det'); ky.wires(a, 'w0 w1'); ky.mark(a, Y_KEYS, 'erp wms', 'scmc-on');
        a.text(ky.id('det'), hd('DCのWMS') + li(Y_ORD + ' ÷ ' + Y_CTN + ' = <b>' + Y_CARTONS + ' 箱</b>') + li('ウェーブ単位でピッキング、梱包、積み込み'));
      }, wait: 3800 },
      { line: N4.at('tms'), say: '<b>TMS</b>（輸配送管理システム）がトラックを手配します。<b>ASN</b>（事前出荷通知）で小売に何が届くかを知らせます。', run: function (a) {
        ky.paint(a, Y_KEYS + ' det'); ky.wires(a, 'w0 w1 w2'); ky.mark(a, Y_KEYS, 'wms tms', 'scmc-on');
        a.text(ky.id('det'), hd('TMS') + li('運送会社、ルート、バース時間') + li('トラック到着前にEDIでASN'));
        a.send(ky.id('tms'), ky.id('ret'), 'ASN');
      }, wait: 4000 },
      { line: N4.at('h3', 'aps'), say: '裏側では<b>APS</b>（先進的計画システム）が販売履歴を読み、予測と計画を行い、計画オーダーを返します。', run: function (a) {
        ky.paint(a, Y_KEYS + ' det'); ky.wires(a, 'w0 w1 w2 w4'); ky.mark(a, Y_KEYS, 'aps erp', 'scmc-on');
        a.text(ky.id('det'), hd('APS') + li('予測とS&OP') + li('MRP：何を、いつ作り、買うか'));
      }, wait: 4000 },
      { line: N4.at('mes'), say: '製造オーダーは工場の<b>MES</b>（製造実行システム）へ、発注書はEDIでサプライヤーへ送られます。', run: function (a) {
        ky.paint(a, Y_KEYS + ' det'); ky.wires(a, 'w0 w1 w2 w4 w5 w6'); ky.mark(a, Y_KEYS, 'erp mes sup', 'scmc-on');
        a.text(ky.id('det'), hd('作ると買う') + li('MESが生産量と不良を報告') + li('サプライヤーが発注を確認し出荷'));
        a.send(ky.id('erp'), ky.id('sup'), '発注書');
      }, wait: 4000 },
      { line: N4.at('ct'), say: '全てのシステムが<b>データ基盤</b>にイベントを送ります。コントロールタワーがそれをKPIと警告に変えます。', run: function (a) {
        ky.paint(a, Y_KEYS + ' det'); ky.wires(a, 'w0 w1 w2 w4 w5 w6 w7'); ky.mark(a, Y_KEYS, 'ct', 'scmc-on');
        a.text(ky.id('det'), hd('コントロールタワー') + fld('OTIF', '96%') + fld('在庫日数', '91') + fld('予測精度', '90%'));
      }, wait: 4000 },
      { line: N4.at('h4', 'md'), say: '箱の入数が間違っていると（24ではなく20）、WMSは<b>12箱</b>をピッキングし、トラックの手配も請求も狂います。<b>マスタデータ</b>が全体をつなぎ止めています。', run: function (a) {
        ky.paint(a, Y_KEYS + ' det moral'); ky.wires(a, 'w0 w1 w2 w4 w5 w6 w7'); ky.mark(a, Y_KEYS, 'erp wms tms', 'scmc-on');
        a.text(ky.id('det'), hd('誤ったマスタデータ') + li('1箱 <b>' + Y_BAD + '</b>（ERP上）', 'bad') + li(Y_ORD + ' ÷ ' + Y_BAD + ' = <b>' + Y_BADC + ' 箱</b>をピッキング', 'bad'));
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'scm-forecast': {
      facts: [
        ['WMAPE', '加重平均絶対誤差率：Σ|実績 − 予測| ÷ Σ実績。大きな品目ほど重く数える。'],
        ['バイアス', 'Σ(予測 − 実績) ÷ Σ実績。プラスなら予測が高すぎ、マイナスなら低すぎ。'],
        ['単純予測', '「前月と同じ」など手間のかからない予測。どの手法も超えるべき基準。'],
        ['FVA', '予測付加価値：各ステップ（モデル、修正）が、前のステップと比べて誤差をどう変えたか。'],
        ['デマンドセンシング', '日々の注文やPOSなど、ごく最近の信号による短期予測の更新。']
      ],
      pitfalls: [
        '精度を全社1つの数字だけで報告する：悪い品目が良い品目の陰に隠れる。',
        'バイアスを無視する：誤差が小さくても毎月低いことがある。',
        '修正が役立つかを測らずに、会議のたびに予測を修正させる。'
      ],
      uses: [
        '品目群・計画担当者ごとの月次予測精度レポート。',
        'どの品目に統計モデルを使い、どれに単純なルールを使うかを決める。',
        'FVAで、どの修正が価値を生むかを営業に示す。'
      ],
      interview: [
        { q: '予測誤差とバイアスの違いは何ですか？', a: '誤差は向きを無視して予測がどれだけ外れたかを測ります。バイアスは符号を残し、予測が一貫して高すぎるか低すぎるかを示します。打ち消し合わないので、バイアスの方が害が大きいことが多いです。' },
        { q: 'なぜ集計した粒度で予測するのですか？', a: '品目、店舗、日を足し合わせると偶然の上下が打ち消し合うので、集計した予測の方が正確です。在庫は実際に買う、作る、運ぶ粒度で計画します。' }
      ]
    },
    'scm-inventory': {
      facts: [
        ['発注点（ROP）', '発注のきっかけになる在庫水準：リードタイム中の需要 + 安全在庫。'],
        ['安全在庫', '平均を上回る需要や供給の遅れに備える余分な在庫。単純な式の1つは z × σ × √L。'],
        ['EOQ', '経済的発注量 √(2DS/H)：発注コストと保有コストを釣り合わせる発注量。'],
        ['サイクルサービス率', '1回の補充サイクル中に欠品しない確率。'],
        ['充足率（フィルレート）', '需要のうち在庫からすぐ応えられた割合。通常はサイクルサービス率より高い。']
      ],
      pitfalls: [
        'ばらつきに関係なく、全品目の安全在庫を一律「2週間」にする。',
        '平均リードタイムだけを使い、サプライヤーが時々遅れることを無視する。',
        '金額や重要度で分けず、全品目に99.9%のサービスを求める。'
      ],
      uses: [
        '何千ものSKUの発注点をERPやWMSに設定する。',
        'サービス水準の目標に実際どれだけ在庫が要るかを経営に示す。',
        'サプライヤーにリードタイム短縮を求める根拠を作る。'
      ],
      interview: [
        { q: '発注点はどう計算しますか？', a: '1日の平均需要 × リードタイム + 安全在庫です。1日40個、9日、安全在庫59なら、発注点は419です。' },
        { q: '高いサービス水準で安全在庫が急に増えるのはなぜですか？', a: '100%に近づくほどz値は加速して増えます。よりまれな急増に備えるにはますます多くの個数が要るので、最後の数ポイントのサービスが一番高くつきます。' }
      ]
    },
    'scm-sop': {
      facts: [
        ['S&OP', '販売・事業計画：販売、供給、財務の間で1つの計画に合意する月次のプロセス。'],
        ['IBP', '統合事業計画：S&OPを財務計画全体と戦略まで広げたもの。'],
        ['制約なしの需要', '供給に限りがなければ顧客が買うであろう量。'],
        ['計画遵守率', '生産や供給が合意した計画にどれだけ従ったか。'],
        ['PSI (生販在)', '生産・販売・在庫：同じ月次の調整を指して日本でよく使われる名前。']
      ],
      pitfalls: [
        '経営会議を意思決定の場ではなく報告の読み上げにしてしまう。',
        '全ての対立を経営層に上げる：大半はプレS&OPで解決すべき。',
        '会議の後も、営業や財務が別の「本当の」計画を持ち続ける。'
      ],
      uses: [
        '季節のピークへの対応を合意する：先行生産、残業、販促の移動。',
        '数量計画を毎月の財務見通しにつなげる。',
        '不足時に限られた供給をどこへ回すかを決める。'
      ],
      interview: [
        { q: 'S&OPサイクルのステップは何ですか？', a: 'データ収集、需要レビュー、供給レビュー、プレS&OP（調整と選択肢づくり）、そして経営層が決める経営S&OP会議です。' },
        { q: 'S&OPが失敗する原因は何ですか？', a: '経営層が出席しない、または決めないこと、会議後に1つの合意した数字がないこと、予測精度と計画遵守率を測らないことです。' }
      ]
    },
    'scm-systems': {
      facts: [
        ['ERP', '統合基幹業務システム：注文、在庫、購買、財務、マスタデータを1つの記録システムで扱う。'],
        ['APS', '先進的計画システム：予測、供給計画、スケジューリング、MRP。'],
        ['WMS / TMS / MES', '倉庫、輸配送、製造の実行システム：現場の作業を動かす。'],
        ['EDI', '電子データ交換：注文、ASN、請求書を構造化データとして企業間で送る。'],
        ['ATP', '引当可能数：他の注文にまだ引き当てていない在庫と計画中の供給。']
      ],
      pitfalls: [
        '2つのシステムがどちらも在庫の記録を持つ：数字がずれ、誰もどちらも信じなくなる。',
        'マスタデータをIT任せにする：リードタイム、入数、単位には業務側の責任者が要る。',
        'イベントデータが信頼できる前にコントロールタワーのダッシュボードを作る。'
      ],
      uses: [
        'サプライチェーンのプロジェクト開始時に現行のシステム地図を描く。',
        '注文のイベントをシステムをまたいで追い、遅れが本当にどこで起きるかを見つける。',
        'ERP刷新で、どのシステムがどのデータを持つかを計画する。'
      ],
      interview: [
        { q: 'ERPとAPSの違いは何ですか？', a: 'ERPは取引を記録します。注文、在庫、請求、マスタデータです。APSはそのデータで予測し計画を最適化し、計画オーダーをERPに返します。' },
        { q: 'なぜマスタデータがそれほど重要なのですか？', a: '全てのシステムがそれを読むからです。入数やリードタイムが1つ違うだけで、ピッキング、輸送、計画、請求に一度に広がります。' }
      ]
    }
  });
})();
