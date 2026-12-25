/* Agriculture & AgriTech track: Foundations lessons (level 'core'): how a farm makes money, how seasons and
 * weather shape cash and risk, and how food moves from the farm to the shelf.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies, prices and figures are fictional examples. CSS: core.css (every class and id starts with agr-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + Math.round(Math.abs(n)).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="agr-li' + (c ? ' agr-' + c : '') + '">' + h + '</div>'; };
  var fld = function (l, v, c) { return '<div class="field' + (c ? ' ' + c : '') + '"><i>' + l + '</i><b>' + v + '</b></div>'; };
  /* notes panel: rows are [key, text]; at('key', ...) -> 0-indexed line numbers, found by fixed key (survives translation) */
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
  /* one lesson's stage kit: every id is agr-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'agr-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral agr-moral hidden' }); },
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
      }
    };
  };
  var S = [];

  /* ======================= 1. How a farm makes money ======================= */
  var N1 = notes('ag-farm-pnl', [
    ['h', '# 売上：農場が売るもの'],
    ['rev', '売上 = 収量 × 面積 × 価格'],
    ['unit', '日本では農地を 10a 単位で数える（1,000 m²、ほぼ 1 反）'],
    ['b1', ''],
    ['h2', '# 費用：農場が使うもの'],
    ['var', '変動費：種、肥料、農薬、燃料'],
    ['fix', '固定費：機械、地代、雇用労働、その他'],
    ['b2', ''],
    ['h3', '# 利益とリスク'],
    ['prof', '利益 = 売上 − 費用。家族の収入でもある'],
    ['yield', '不作の年は収量が減るが、費用はもう使っている'],
    ['lev', 'だから利益は売上よりずっと大きく揺れる']
  ]);
  /* Midori Farm (fictional): 10 ha of rice = 100 units of 10a. Example farm-gate price. */
  var P_YIELD = 540, P_AREA = 100, P_PRICE = 250, P_BAD = 0.15;
  var P_COST = [['種・苗', 900000, 0], ['肥料', 1300000, 0], ['農薬', 900000, 0], ['燃料・電力', 600000, 0],
    ['機械', 3200000, 1], ['地代', 1000000, 1], ['雇用労働', 1500000, 1], ['その他', 1100000, 1]];
  var P_REV = P_YIELD * P_AREA * P_PRICE;
  var P_VC = sum(P_COST.filter(function (r) { return !r[2]; }).map(function (r) { return r[1]; }));
  var P_FC = sum(P_COST.filter(function (r) { return r[2]; }).map(function (r) { return r[1]; }));
  var P_CT = P_VC + P_FC, P_PROF = P_REV - P_CT, P_PCT = (100 * P_PROF / P_REV).toFixed(1);
  var P_Y2 = Math.round(P_YIELD * (1 - P_BAD)), P_REV2 = P_Y2 * P_AREA * P_PRICE, P_PROF2 = P_REV2 - P_CT;
  var P_DROP = (100 * (P_PROF - P_PROF2) / P_PROF).toFixed(1);
  var P_HIT = [3, 7, 12, 18, 24, 31, 38, 45, 47, 56, 63, 69, 74, 82, 91];
  if (P_REV !== 13500000 || P_VC !== 3700000 || P_FC !== 6800000 || P_PROF !== 3000000 || P_PCT !== '22.2' || P_Y2 !== 459 ||
    P_REV2 !== 11475000 || P_PROF2 !== 975000 || P_DROP !== '67.5' || P_HIT.length !== Math.round(P_AREA * P_BAD)) throw new Error('ag-farm-pnl: data drifted');
  var P_PX = 1 / 60000, P_BASE = 350;
  var kp = kit('pnl');
  var pGrid = function (bad) {
    var h = '';
    for (var k = 0; k < P_AREA; k++) h += '<span class="agr-pc' + (bad && P_HIT.indexOf(k) >= 0 ? ' agr-hit' : '') + (k === 0 && !bad ? ' agr-one' : '') + '"></span>';
    return h;
  };
  var pForm = function (y) {
    return hd('1シーズンの売上') + fld('収量', y + ' kg / 10a') + fld('面積', '× ' + P_AREA + ' (10a)') + fld('価格', '× ' + yen(P_PRICE) + ' / kg') +
      fld('<b>売上</b>', yen(y * P_AREA * P_PRICE), 'agr-tot');
  };
  var pCost = function (showFixed) {
    return hd('1シーズンの費用') + P_COST.filter(function (r) { return showFixed || !r[2]; }).map(function (r) {
      return fld(r[0] + ' <small>' + (r[2] ? '固定' : '変動') + '</small>', yen(r[1]));
    }).join('') + fld('<b>費用合計</b>', yen(showFixed ? P_CT : P_VC), 'agr-tot');
  };
  var pLev = hd('平年と不作の年') +
    fld('収量（kg / 10a）', P_YIELD + ' → ' + P_Y2 + ' (−15%)') +
    fld('売上', yen(P_REV) + ' → ' + yen(P_REV2)) +
    fld('費用', yen(P_CT) + ' → ' + yen(P_CT)) +
    fld('<b>利益</b>', yen(P_PROF) + ' → ' + yen(P_PROF2), 'agr-tot') +
    li('売上は <b>15%</b> 減、でも利益は <b>' + P_DROP + '%</b>.', 'bad');
  var pBar = function (a, rev) {
    var h = Math.round(rev * P_PX);
    a.css(kp.id('rev'), 'height', h + 'px'); a.move(kp.id('rev'), 530, P_BASE - h);
    a.text(kp.id('rev'), '売上<br>' + yen(rev));
  };
  var P_VH = Math.round(P_VC * P_PX), P_FH = Math.round(P_FC * P_PX), P_RH = Math.round(P_REV * P_PX);
  S.push({
    level: 'core', id: 'ag-farm-pnl', title: '農場はどうやって稼ぐか', pillar: 'ビジネス', file: 'farm-pnl.md',
    tag: '農場の売上は<b>収量 × 面積 × 価格</b>。費用の多くは固定なので、天候と市場が利益を決めます。',
    code: N1.code,
    html:
      kp.box('farm', 20, 28, 'Midori Farm · 稲 10 ha', { w: 230, cls: 'agr-cap' }) +
      kp.box('field', 20, 54, pGrid(false), { w: 224, h: 224, cls: 'agr-field' }) +
      kp.box('one', 20, 290, '1マス = 10a = 1,000 m²', { w: 224, cls: 'agr-tag green' }) +
      kp.box('form', 262, 54, pForm(P_YIELD), { w: 250, cls: 'card green agr-card' }) +
      kp.box('cost', 20, 40, pCost(true), { w: 470, cls: 'card red agr-card' }) +
      kp.box('lev', 20, 54, pLev, { w: 470, cls: 'card amber agr-card' }) +
      kp.box('rev', 530, P_BASE - P_RH, '売上<br>' + yen(P_REV), { w: 110, h: P_RH, cls: 'agr-bar green' }) +
      kp.box('cv', 665, P_BASE - P_VH, P_VH >= 26 ? '変動' : '', { w: 110, h: P_VH, cls: 'agr-bar amber' }) +
      kp.box('cf', 665, P_BASE - P_VH - P_FH, '固定', { w: 110, h: P_FH, cls: 'agr-bar red' }) +
      kp.box('rl', 530, P_BASE + 6, '売上', { w: 110, cls: 'agr-cap agr-c' }) +
      kp.box('cl', 665, P_BASE + 6, '費用', { w: 110, cls: 'agr-cap agr-c' }) +
      kp.box('gap', 520, 28, '利益 <b>' + yen(P_PROF) + '</b> (' + P_PCT + '%)', { w: 270, cls: 'agr-tag green' }) +
      kp.box('gap2', 520, 28, '不作の年：利益 <b>' + yen(P_PROF2) + '</b>', { w: 270, cls: 'agr-tag red' }) +
      kp.box('fam', 520, 66, li('費用に家族の給料はありません。利益<b>そのもの</b>が家族の収入です。'), { w: 270, cls: 'agr-card' }) +
      kp.moral('費用は先に出ていく。天候と価格が利益を決める'),
    steps: [
      { line: N1.at('h', 'rev'), say: '<b>Midori Farm</b>（架空）は 10 ha で稲を作っています。売上は単純に<b>収量 × 面積 × 価格</b>です。', run: function (a) {
        kp.paint(a, 'farm field'); a.text(kp.id('field'), pGrid(false)); pBar(a, P_REV);
      }, wait: 3400 },
      { line: N1.at('unit'), say: '日本の農場は 1,000 m² の <b>10a</b> 単位で土地を数えます。10 ha はその <b>100</b> 個分です。', run: function (a) {
        kp.paint(a, 'farm field one'); a.text(kp.id('field'), pGrid(false)); a.flash(kp.id('one')); pBar(a, P_REV);
      }, wait: 3400 },
      { line: N1.at('rev'), say: '10a あたり 540 kg × 100 × 例の価格 1 kg ¥250 で、<b>' + yen(P_REV) + '</b>（1シーズン）。', run: function (a) {
        kp.paint(a, 'farm field one form rev rl'); a.text(kp.id('field'), pGrid(false)); a.text(kp.id('form'), pForm(P_YIELD)); pBar(a, P_REV);
      }, wait: 3800 },
      { line: N1.at('h2', 'var'), say: '<b>変動費</b>は作付面積に比例して増えます：種、肥料、農薬、燃料。', run: function (a) {
        kp.paint(a, 'cost rev rl cv cl'); a.text(kp.id('cost'), pCost(false)); pBar(a, P_REV);
      }, wait: 3600 },
      { line: N1.at('fix'), say: '<b>固定費</b>は収穫に関係なくかかります：機械、地代、雇用。合計：<b>' + yen(P_CT) + '</b>.', run: function (a) {
        kp.paint(a, 'cost rev rl cv cf cl'); a.text(kp.id('cost'), pCost(true)); pBar(a, P_REV);
      }, wait: 3800 },
      { line: N1.at('h3', 'prof'), say: '売上から費用を引くと <b>' + yen(P_PROF) + '</b>。家族経営では、これが<b>家族の収入</b>でもあります。', run: function (a) {
        kp.paint(a, 'cost rev rl cv cf cl gap fam'); a.text(kp.id('cost'), pCost(true)); pBar(a, P_REV);
      }, wait: 3800 },
      { line: N1.at('yield'), say: '冷たく雨の多い夏で、収量は 15% 減って <b>' + P_Y2 + ' kg</b> に。種・燃料・機械のお金は<b>もう使っています</b>。', run: function (a) {
        kp.paint(a, 'farm field form rev rl cv cf cl gap2'); a.text(kp.id('field'), pGrid(true)); a.text(kp.id('form'), pForm(P_Y2)); pBar(a, P_REV2);
      }, wait: 4000 },
      { line: N1.at('lev'), say: '売上は 15% 減、でも利益は <b>' + P_DROP + '%</b> 減。固定費のせいで利益は<b>大きく揺れます</b>。', run: function (a) {
        kp.paint(a, 'lev rev rl cv cf cl gap2'); pBar(a, P_REV2);
      }, wait: 4000 },
      { line: N1.at('h3', 'lev'), say: 'これが農業経営の核心です：<b>費用が先</b>、残りは天候と市場が決めます。', run: function (a) {
        kp.paint(a, 'lev rev rl cv cf cl gap2 moral'); pBar(a, P_REV2);
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Seasons, cash and weather risk ======================= */
  var N2 = notes('ag-seasons-risk', [
    ['h', '# 収穫は年に一度'],
    ['cal', '稲：4月に育苗、5月に田植え、9〜10月に収穫'],
    ['out', '春から夏はずっと出費'],
    ['low', '最も低い点 = 農場に必要な運転資金'],
    ['in', '収穫物が売れてから入金'],
    ['b1', ''],
    ['h2', '# 生育段階ごとの天候リスク'],
    ['cold', '- 出穂期の冷夏：不稔（空の籾）、収量低下'],
    ['heat', '- 登熟期の高温：白未熟粒、等級低下'],
    ['typh', '- 収穫前の台風：倒伏、収穫の遅れ'],
    ['b2', ''],
    ['h3', '# 対策'],
    ['ins', '- 保険：農業共済と収入保険'],
    ['mix', '- リスク分散：早生と晩生、ほかの作物'],
    ['cash', '- 資金計画：収穫前の借入や前払い']
  ]);
  /* Midori Farm's season in ¥ thousand: cash out per month, cash in per month (sales) */
  var C_MON = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  var C_OUT = [300, 300, 900, 1500, 1600, 900, 800, 700, 1600, 900, 500, 500];
  var C_IN = [0, 0, 0, 0, 0, 0, 0, 0, 2700, 8100, 0, 2700];
  var C_CUM = [], c_run = 0;
  C_OUT.forEach(function (o, k) { c_run += C_IN[k] - o; C_CUM.push(c_run); });
  var C_MIN = Math.min.apply(null, C_CUM), C_MINM = C_CUM.indexOf(C_MIN);
  if (sum(C_OUT) !== 10500 || sum(C_IN) !== 13500 || C_MIN !== -7000 || C_MINM !== 7 || C_CUM[11] !== 3000 || C_CUM[9] !== 1300) throw new Error('ag-seasons-risk: data drifted');
  var C_X0 = 76, C_DX = 58, C_ZERO = 250, C_PX = 1 / 60;
  var C_STAGE = [[0, 3, '計画・準備', 'gray'], [3, 2, '育苗・田植え', 'green'], [5, 2, '生育', 'green'], [7, 1, '出穂', 'amber'], [8, 2, '収穫・乾燥', 'amber'], [10, 2, '販売・休み', 'blue']];
  var kc = kit('ssn');
  var cBars = '', C_BAR = [];
  C_CUM.forEach(function (v, k) {
    var h = Math.max(2, Math.round(Math.abs(v) * C_PX)), y = v < 0 ? C_ZERO : C_ZERO - h;
    C_BAR.push('b' + k);
    cBars += kc.box('b' + k, C_X0 + k * C_DX + 6, y, '', { w: C_DX - 12, h: h, cls: 'agr-bar ' + (v < 0 ? 'agr-neg' : 'green') });
  });
  var C_SPRING = C_BAR.slice(0, 8).join(' '), C_ALLB = C_BAR.join(' ');
  var cAxis = C_MON.map(function (m, k) { return '<span class="agr-mo" style="left:' + (k * C_DX) + 'px">' + m + '</span>'; }).join('');
  var cBand = C_STAGE.map(function (s, k) { return kc.box('s' + k, C_X0 + s[0] * C_DX + 2, 40, s[2], { w: s[1] * C_DX - 4, h: 34, cls: 'agr-band ' + s[3] }); }).join('');
  var C_BANDS = C_STAGE.map(function (s, k) { return 's' + k; }).join(' ');
  var cx = function (m) { return C_X0 + m * C_DX; };
  var C_BASE = 'axis zero ' + C_BANDS;
  S.push({
    level: 'core', id: 'ag-seasons-risk', title: '季節・資金・天候リスク', pillar: 'リスク', file: 'seasons.md',
    tag: '稲作農家は春から夏まで出費が続き、入金は秋。だから<b>運転資金</b>と<b>天候リスク</b>への備えが必要です。',
    code: N2.code,
    html:
      cBand + kc.box('axis', C_X0, 80, cAxis, { w: 12 * C_DX, h: 18, cls: 'agr-axis' }) +
      kc.box('zero', C_X0 - 56, C_ZERO - 1, '<span class="agr-ax">¥0</span>', { w: 12 * C_DX + 56, cls: 'agr-zl' }) +
      cBars +
      kc.box('low', cx(C_MINM) - 150, 372, '最も低い点 <b>' + yen(C_MIN * 1000) + '</b>（8月）', { w: 300, cls: 'agr-tag red' }) +
      kc.box('end', cx(11) - 190, 160, '年末 <b>+' + yen(C_CUM[11] * 1000) + '</b>', { w: 240, cls: 'agr-tag green' }) +
      kc.box('lbl', C_X0 - 60, 108, '1月からの資金残高（累計）', { w: 360, cls: 'agr-cap' }) +
      kc.box('cold', cx(5) - 40, 104, '❄️ 出穂期の冷夏 → <b>不稔</b>', { w: 210, cls: 'agr-tag blue' }) +
      kc.box('heat', cx(5) - 40, 150, '🌡️ 登熟期の高温 → <b>等級低下</b>', { w: 210, cls: 'agr-tag red' }) +
      kc.box('typh', cx(8) + 4, 104, '🌀 台風 → <b>倒伏</b>、収穫の遅れ', { w: 220, cls: 'agr-tag purple' }) +
      kc.box('ins', 20, 200, hd('🛡️ 保険') + li('<b>農業共済</b>は、冷害・台風・洪水などの災害による損失を補償します。') +
        li('2019年からの<b>収入保険</b>は、収量でも価格でも、売上の減少を補償します。'), { w: 370, cls: 'card blue agr-card' }) +
      kc.box('mix', 410, 200, hd('🔀 分散と計画') + li('<b>早生と晩生</b>を作る：一度の嵐が全ての田を同じ段階で襲うことはありません。') +
        li('収穫前の資金不足には<b>前払い</b>や短期借入を取り決めます。'), { w: 370, cls: 'card green agr-card' }) +
      kc.moral('植える前に、資金の谷と天候リスクを計画する'),
    steps: [
      { line: N2.at('h', 'cal'), say: '稲の<b>収穫は年に一度</b>。作業は暦どおり：計画し、春に植え、秋に収穫します。', run: function (a) {
        kc.paint(a, 'axis ' + C_BANDS); a.flash(kc.id('s4'));
      }, wait: 3600 },
      { line: N2.at('out'), say: '1月から8月まで、Midori Farm は<b>出費</b>ばかり：種、肥料、燃料、賃金。残高は月ごとに沈みます。', run: function (a) {
        kc.paint(a, C_BASE + ' lbl ' + C_SPRING);
      }, wait: 3800 },
      { line: N2.at('low'), say: '最も低い点は <b>' + yen(-C_MIN * 1000) + '</b>（8月）。これが、何かを売る前に農場が用意すべき<b>運転資金</b>です。', run: function (a) {
        kc.paint(a, C_BASE + ' lbl low ' + C_SPRING); a.flash(kc.id('b7'));
      }, wait: 4000 },
      { line: N2.at('in'), say: '売上は9月から12月に入ります。年末には <b>' + yen(C_CUM[11] * 1000) + '</b> のプラス：前のレッスンと同じ利益です。', run: function (a) {
        kc.paint(a, C_BASE + ' lbl low end ' + C_ALLB);
      }, wait: 3800 },
      { line: N2.at('h2', 'cold'), say: '天候リスクは<b>生育段階</b>で変わります。出穂期の冷夏は籾を空にし、収量が落ちます。', run: function (a) {
        kc.paint(a, C_BASE + ' cold ' + C_ALLB); a.flash(kc.id('s3'));
      }, wait: 3800 },
      { line: N2.at('heat'), say: '登熟中の高温は<b>白未熟粒</b>を生みます。収量は保てても、<b>等級と価格</b>が下がります。', run: function (a) {
        kc.paint(a, C_BASE + ' cold heat ' + C_ALLB);
      }, wait: 3800 },
      { line: N2.at('typh'), say: '収穫前の台風は稲を<b>倒伏</b>させます。収穫は遅れ、品質も落ちます。', run: function (a) {
        kc.paint(a, C_BASE + ' cold heat typh ' + C_ALLB); a.flash(kc.id('s4'));
      }, wait: 3800 },
      { line: N2.at('h3', 'ins'), say: '日本には<b>農業共済</b>があり、2019年からは価格の下落も補償する<b>収入保険</b>もあります。', run: function (a) {
        kc.paint(a, C_BASE + ' cold heat typh ins');
      }, wait: 4000 },
      { line: N2.at('mix', 'cash'), say: '農家は複数の品種や作物でリスクを<b>分散</b>し、前払いや借入で<b>資金の谷を計画</b>します。', run: function (a) {
        kc.paint(a, C_BASE + ' cold heat typh ins mix moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. From farm to shelf ======================= */
  var N3 = notes('ag-food-chain', [
    ['h', '# 生鮮食品の流れ'],
    ['nodes', '農場 → 農協 → 卸売市場 → 小売 → 消費者'],
    ['coop', '- 農協：集め、選別し、詰めて、まとめて出荷'],
    ['mkt', '- 卸売市場：毎日、せりや相対取引で価格が決まる'],
    ['proc', '- 加工業者：契約で買い、作物を製品にする'],
    ['ret', '- 小売：店頭価格を決め、売れ残りのリスクを負う'],
    ['b1', ''],
    ['h2', '# 消費者の1円はどこへ行くか'],
    ['split', 'トマト 1パック ¥400：農家の取り分は約3分の1'],
    ['why', '各段階はサービスの対価：選別、低温輸送、品揃え'],
    ['b2', ''],
    ['h3', '# より多くの価値を得る'],
    ['direct', '直売所：取り分は多いが、手間とリスクも増える'],
    ['six', '「6次産業化」：生産 + 加工 + 販売']
  ]);
  /* one ¥400 pack of tomatoes: [label, yen, tone] (fictional split) */
  var F_SPLIT = [['農家', 150, 'green'], ['農協', 40, 'blue'], ['輸送', 40, 'gray'], ['市場', 30, 'purple'], ['小売', 140, 'amber']];
  var F_TOT = sum(F_SPLIT.map(function (r) { return r[1]; }));
  var F_DIR = 300, F_FEE = 0.15, F_STALL = Math.round(F_DIR * F_FEE), F_FARM2 = F_DIR - F_STALL;
  var F_SHARE = Math.round(100 * F_SPLIT[0][1] / F_TOT);
  if (F_TOT !== 400 || F_STALL !== 45 || F_FARM2 !== 255 || F_SHARE !== 38) throw new Error('ag-food-chain: data drifted');
  var F_PX = 1.8, F_X0 = 40;
  var kf = kit('chn');
  var F_NODE = [['🌾', '農場', 'Midori Farm', 'green'], ['🏢', '農協', '集荷・選別', 'blue'], ['⚖️', '卸売市場', 'せり', 'purple'], ['🏪', '小売', 'スーパー', 'amber'], ['🧺', '消費者', '家庭', 'gray']];
  var F_NX = [20, 176, 332, 488, 644], F_NY = 40, F_NW = 136, F_NH = 78;
  var fNodes = F_NODE.map(function (n, k) {
    return kf.box('n' + k, F_NX[k], F_NY, '<span class="agr-ico">' + n[0] + '</span><b>' + n[1] + '</b><small>' + n[2] + '</small>', { w: F_NW, h: F_NH, cls: 'agr-node ' + n[3] });
  }).join('');
  var fWires = svg(
    [0, 1, 2, 3].map(function (k) { return kf.wire('w' + k, 'M ' + (F_NX[k] + F_NW) + ' 79 L ' + (F_NX[k + 1] - 4) + ' 79', {}); }).join('') +
    kf.wire('wp', 'M 244 118 C 244 160 300 175 328 175', {}) + kf.wire('wq', 'M 468 175 C 520 175 556 160 556 122', {}));
  var fSeg = function (pre, y, rows) {
    var x = F_X0, out = '';
    rows.forEach(function (r, k) {
      var w = Math.round(r[1] * F_PX);
      out += kf.box(pre + k, x, y, r[0] + '<br>' + yen(r[1]), { w: w - 2, h: 44, cls: 'agr-bar ' + r[2] });
      x += w;
    });
    return out;
  };
  var F_SEGS = F_SPLIT.map(function (r, k) { return 'p' + k; }).join(' ');
  var fInfo = function (t, body) { return hd(t) + body; };
  var F_INFO = [
    fInfo('🏢 農協', li('多くの小さな農家から作物を集め、大きさと品質で<b>選別</b>し、詰めて<b>まとめて</b>出荷します。') + li('量がまとまることで、小さな農家も<b>交渉力</b>を持てます。')),
    fInfo('⚖️ 卸売市場', li('卸売業者が仲卸や大口の買い手に、<b>せりや相対取引</b>で売ります。') + li('価格は需要と供給で<b>毎日</b>動きます。')),
    fInfo('🏭 加工業者', li('<b>契約</b>で買います：植える前に量と価格を決めます。') + li('トマトをジュースやソースにします。農家の価格リスクは小さくなります。')),
    fInfo('🏪 小売', li('<b>店頭価格</b>を決め、品揃えを選びます。') + li('期限内に<b>売れない</b>食品のリスクを負います。'))
  ];
  S.push({
    level: 'core', id: 'ag-food-chain', title: '農場から店頭へ：誰がいくら稼ぐか', pillar: 'バリューチェーン', file: 'food-chain.md',
    tag: '食品は<b>農協・市場・加工業者・小売</b>を通ります。それぞれがサービスの対価を得るので、農家の手元に残るのは店頭価格の一部です。',
    code: N3.code,
    html: fWires + fNodes +
      kf.box('proc', 332, 146, '<span class="agr-ico">🏭</span><b>加工業者</b><small>ジュース、ソース</small>', { w: F_NW, h: 62, cls: 'agr-node red' }) +
      kf.box('info', 500, 146, F_INFO[0], { w: 280, cls: 'card agr-card' }) +
      kf.box('crate', 70, 128, '🍅 コンテナ', { w: 80, cls: 'agr-tag green' }) +
      kf.box('ttl', F_X0, 222, '店頭のトマト 1パック：<b>' + yen(F_TOT) + '</b>', { w: 720, cls: 'agr-cap' }) +
      fSeg('p', 246, F_SPLIT) +
      kf.box('share', F_X0, 296, '農家の取り分：約 <b>' + F_SHARE + '%</b>', { w: 260, cls: 'agr-tag green' }) +
      kf.box('svc', 310, 296, '対価の中身：<b>選別 · 低温輸送 · 価格形成 · 売り場</b>', { w: 450, cls: 'agr-tag' }) +
      kf.box('dttl', F_X0, 296, '直売所：農家が決める価格 <b>' + yen(F_DIR) + '</b>、直売所の手数料 15%', { w: 720, cls: 'agr-cap' }) +
      fSeg('d', 320, [['農家', F_FARM2, 'green'], ['直売所', F_STALL, 'gray']]) +
      kf.box('dnote', 590, 314, li('1パックあたりは多いが、<b>手間と売れ残りリスク</b>も増える。'), { w: 190, cls: 'agr-card' }) +
      kf.moral('どの段階もサービスの対価。チェーンを進めば、より多くが残る'),
    steps: [
      { line: N3.at('h', 'nodes'), say: '生鮮食品はふつう<b>農場 → 農協 → 卸売市場 → 小売 → 消費者</b>と流れます。', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4'); kf.wires(a, 'w0 w1 w2 w3'); kf.mark(a, 'n0 n1 n2 n3 n4', '', 'agr-on');
      }, wait: 3600 },
      { line: N3.at('coop'), say: '<b>農協</b>は多くの小さな農家から集め、選別して詰め、まとめて出荷します。日本では地元の <b>JA</b> が多くを担います。', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4 info crate'); kf.wires(a, 'w0 w1 w2 w3'); kf.mark(a, 'n0 n1 n2 n3 n4', 'n1', 'agr-on');
        a.text(kf.id('info'), F_INFO[0]); kf.tone(a, 'info', 'blue'); a.send(kf.id('n0'), kf.id('n1'), '🍅');
      }, wait: 4000 },
      { line: N3.at('mkt'), say: '<b>卸売市場</b>では毎日価格が決まります。トマトがだぶつけば、全員の価格が下がります。', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4 info'); kf.wires(a, 'w0 w1 w2 w3'); kf.mark(a, 'n0 n1 n2 n3 n4', 'n2', 'agr-on');
        a.text(kf.id('info'), F_INFO[1]); kf.tone(a, 'info', 'purple'); a.send(kf.id('n1'), kf.id('n2'), '¥ / kg');
      }, wait: 4000 },
      { line: N3.at('proc'), say: '市場を通らない作物もあります：<b>加工業者</b>が、植える前に決めた価格で契約して買います。', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4 proc info'); kf.wires(a, 'w0 w1 w2 w3 wp wq'); kf.mark(a, 'n0 n1 n2 n3 n4', '', 'agr-on');
        a.text(kf.id('info'), F_INFO[2]); kf.tone(a, 'info', 'red'); a.send(kf.id('n1'), kf.id('proc'), '契約');
      }, wait: 4000 },
      { line: N3.at('ret'), say: '<b>小売</b>は店頭価格を決め、傷む前に売れない食品のリスクを負います。', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4 proc info'); kf.wires(a, 'w0 w1 w2 w3 wp wq'); kf.mark(a, 'n0 n1 n2 n3 n4', 'n3', 'agr-on');
        a.text(kf.id('info'), F_INFO[3]); kf.tone(a, 'info', 'amber');
      }, wait: 3800 },
      { line: N3.at('h2', 'split'), say: '<b>¥400</b> のパック一つを逆にたどります。農家が受け取るのは約 <b>¥150</b>、店頭価格のおよそ ' + F_SHARE + '% です。', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4 ttl share ' + F_SEGS); kf.wires(a, 'w0 w1 w2 w3'); kf.mark(a, 'n0 n1 n2 n3 n4', 'n0', 'agr-on'); a.flash(kf.id('p0'));
      }, wait: 4000 },
      { line: N3.at('why'), say: '残りは「消えた」わけではありません。<b>選別・低温輸送・価格形成・売り場</b>の対価です。', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4 ttl svc ' + F_SEGS); kf.wires(a, 'w0 w1 w2 w3'); kf.mark(a, 'n0 n1 n2 n3 n4', 'n1 n2 n3', 'agr-on');
      }, wait: 3800 },
      { line: N3.at('h3', 'direct'), say: '<b>直売所</b>では、¥300 のパックのうち農家に <b>' + yen(F_FARM2) + '</b> が残ります。ただし袋詰め・配達・売れ残りリスクは自分持ちです。', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4 ttl dttl dnote d0 d1 ' + F_SEGS); kf.wires(a, 'w0 w1 w2 w3'); kf.mark(a, 'n0 n1 n2 n3 n4', 'n0 n4', 'agr-on');
      }, wait: 4200 },
      { line: N3.at('six'), say: '日本では生産 + 加工 + 販売を<b>「6次産業化」</b>（1 × 2 × 3）と呼びます。農家がチェーンを進み、より多くの価値を残します。', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4 ttl dttl dnote d0 d1 moral ' + F_SEGS); kf.wires(a, 'w0 w1 w2 w3'); kf.mark(a, 'n0 n1 n2 n3 n4', 'n0', 'agr-on');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ag-farm-pnl': {
      facts: [
        ['収量', '土地あたりの収穫量。例：10a（1,000 m²）あたりの kg、ha あたりのトン'],
        ['農家の手取り価格（庭先価格）', '輸送・包装・小売のマージンを引く前に、農家が受け取る価格'],
        ['変動費', '作付面積に比例して増える：種、肥料、農薬、燃料'],
        ['固定費', '収穫に関係なくかかる：機械、建物、地代、常勤スタッフ'],
        ['家族労働', '家族経営では普通は費用に入らない。だから「利益」が家族の収入でもある']
      ],
      pitfalls: [
        '売上だけで農場を比べること。売上が同じでも利益は大きく違うことがあります。',
        '機械の減価償却を忘れること。コンバインは何年も使えますが、その費用は毎シーズンに入ります。',
        '良い年の収量と価格で計画すること。費用が同じで不作なら、利益の大半が消えます。'
      ],
      uses: [
        '農地を借り増すか迷う農家：増える売上で、増える変動費と地代をまかなえるか？',
        '銀行や農協が、収量・価格・費用構造から農業融資を判断する。',
        'AgriTech スタートアップが、収量をどれだけ上げるか・どの費用を削るかでサービスの価格を決める。'
      ],
      interview: [
        { q: '収量が 15% 落ちると、なぜ利益は 15% よりずっと大きく減るのですか？', a: '収量が落ちたとき、費用の多くは固定かすでに使った後なので、売上の減少分がそのまま利益から消えます。費用が売上の約 78% なら、売上 15% 減で利益の約3分の2がなくなります。' },
        { q: '売上が 10% 増えたのに利益が減りました。なぜでしょう？', a: '費用がもっと増えたからです。例えば肥料や燃料の値上がり、高い地代での借り増し、新しい機械の減価償却。売上だけでなく、kg あたりの費用を見ます。' }
      ]
    },
    'ag-seasons-risk': {
      facts: [
        ['運転資金', '売上が入る前に費用を払うための資金。年一作の作物では、年間で最も低い点'],
        ['出穂', '稲の穂が出る時期。この時期の低温は不稔を起こす'],
        ['登熟', '出穂後の数週間、籾にでんぷんがたまる時期。高温で白未熟粒が増え、等級が下がる'],
        ['農業共済', '自然災害による作物の損失を補償する日本の公的制度'],
        ['収入保険', '2019年からの日本の制度。収量でも価格でも、農場の売上の減少を補償する']
      ],
      pitfalls: [
        '年間の利益だけを見て、資金の谷を忘れること。利益の出る農場でも8月に資金が尽きることがあります。',
        '天候を一つのリスクとして扱うこと。同じ雨や暑さでも、生育段階によって被害が違います。',
        '全ての田に同じ品種を植え、一度の嵐が農場全体を最も弱い段階で襲うこと。'
      ],
      uses: [
        '農協や銀行は、農場の月別資金曲線から季節融資の額を決めます。',
        '農家は早生と晩生を組み合わせ、収穫作業と天候リスクを分散します。',
        '保険会社や AgriTech 企業は、生育段階ごとの気象データで保険料を決め、警報を送ります。'
      ],
      interview: [
        { q: '農場に必要な運転資金はどう見積もりますか？', a: '月ごとの出金と入金を並べ、月ごとに累計し、最も低い残高を探します。その谷に安全分を足した額が、収穫前に必要な資金です。' },
        { q: '収量が平年並みでも、猛暑で稲作農家の収入が減るのはなぜですか？', a: '登熟期の高温で白未熟粒が増えます。等級が下がって安く売れるので、量ではなく価格と等級で売上が減ります。' }
      ]
    },
    'ag-food-chain': {
      facts: [
        ['農業協同組合', '組合員が所有する組織。農産物を集め、選別して売り、資材を供給する。日本では JA'],
        ['共同出荷', '多くの農家が選別した農産物を一つの名前で、買い手が求める量で出荷すること'],
        ['卸売市場', '卸売業者が農産物を仲卸や大口の買い手に、せりや相対取引で売る公的な市場'],
        ['契約栽培', '植える前に、加工業者や小売と量と価格を決めること'],
        ['6次産業化', '農業（1次）に加工（2次）と販売・観光（3次）を加えること：1 × 2 × 3 = 6']
      ],
      pitfalls: [
        '農場の外のマージンをすべて「無駄」と呼ぶこと。選別、コールドチェーン、小売には実際にお金がかかります。',
        '直売がいつも得だと思うこと。1パックの取り分は増えても、手間と売れ残りも増えます。',
        '市場の価格変動を無視すること。契約は安定価格の代わりに、値上がりの利益を手放します。'
      ],
      uses: [
        '農協が、卸売市場とスーパーチェーンとの契約のどちらにするか選ぶ。',
        '小売が、供給と鮮度を確保するため固定価格の産地直送ラインを作る。',
        '農場と飲食店をつなぎ、注文ごとに手数料を取る AgriTech マーケットプレイス。'
      ],
      interview: [
        { q: '小さな農家が、スーパーに直接ではなく農協を通して売るのはなぜですか？', a: 'スーパーは選別された農産物を毎日安定した量で求めます。農協は多くの小さな農家をまとめ、同じ基準で選別・包装し、一つとして交渉します。一軒の小さな農家にはできません。' },
        { q: '卸売市場で売るのと契約で売るのとでは、何がトレードオフですか？', a: '市場ではその日の価格：品不足なら高く、だぶつけば安い。契約は量と価格を前もって決めるので、リスクは小さいが値上がりの利益はありません。' }
      ]
    }
  });
})();
