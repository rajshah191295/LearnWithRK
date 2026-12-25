/* SaaS Business track — Foundations (level 'core'): how a SaaS company makes money, the MRR bridge and the
 * main pricing models. Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note
 * lines by a fixed KEY (not by text, so the Japanese copy stays aligned).
 * Every number on stage is computed from the fixed data at the top of each lesson, with a check that throws
 * if it drifts. Every step paints its full end state (paintAt(a, n)), so a deep link lands on the same picture.
 * People, companies and figures are fictional examples; prices are example prices.
 * Every class and id starts with tsaasbusine- (core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* f('Total: {v}', { v: 3 }) — one whole sentence per translatable string */
  var f = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (N) { return N.map(function (r) { return r[1]; }).join('\n'); };
  var finder = function (N, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < N.length; j++) if (N[j][0] === arguments[k]) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var cm = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yk = function (k) { return '¥' + cm(k) + 'k'; };                 /* ¥ thousands */
  var ym = function (k) { return '¥' + (k / 1000).toFixed(2) + 'M'; };  /* ¥ thousands -> ¥M */
  /* MAP: { idSuffix: firstStep | [firstStep, lastStep] }. WIRES: { idSuffix: firstStep } (drawn from then on). */
  var stager = function (pre, MAP, WIRES, extra) {
    return function (a, n) {
      var on = [], off = [];
      Object.keys(MAP).forEach(function (k) {
        var r = MAP[k], lo = typeof r === 'number' ? r : r[0], hi = typeof r === 'number' ? 99 : r[1];
        (n >= lo && n <= hi ? on : off).push(pre + k);
      });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
      Object.keys(WIRES || {}).forEach(function (k) {
        if (n >= WIRES[k]) a.add(pre + k, 'drawn'); else a.rm(pre + k, 'drawn');
      });
      if (extra) extra(a, n);
    };
  };
  var step = function (line, say, paint, n, fx, wait) {
    return { line: line, say: say, run: function (a) { paint(a, n); if (fx) fx(a); }, wait: wait || 3600 };
  };

  var S = [];

  /* ======================= 1. How a SaaS Company Makes Money ======================= */
  (function () {
    var P = 'tsaasbusine-c-sm-';
    var N = [
      ['t', '# SaaS企業の稼ぎ方'],
      ['t1', 'Software as a Service：顧客はソフトウェアを'],
      ['t2', '買う代わりに借りる'],
      ['', ''],
      ['l', '# ライセンス対サブスクリプション'],
      ['l1', '- ライセンス：最初に大きな料金、その後は保守料'],
      ['l2', '- サブスクリプション：毎月または毎年の料金'],
      ['l3', '- 3年目にはサブスクリプションの方が多く稼ぐ'],
      ['', ''],
      ['m', '# MRRとARR'],
      ['m1', '- MRR：月次経常収益、'],
      ['m2', '  有効なすべてのプランの合計'],
      ['m3', '- ARR = MRR × 12'],
      ['m4', '- 一回限りの初期費用はMRRではない'],
      ['', ''],
      ['v', '# バリューチェーン'],
      ['v1', '- 開発 → 運用 → 販売 → 導入'],
      ['v2', '  → サポート → 更新'],
      ['v3', '- コストが先に出て、売上が繰り返すのは'],
      ['v4', '  顧客が更新し続ける間だけ']
    ];
    var at = finder(N, 'subscription-model');
    /* one customer, three years, ¥ thousands */
    var LIC_FEE = 3000, MAINT = 600, SUB_M = 150, YEARS = 3;
    var LIC = [], SUB = [];
    for (var y = 1; y <= YEARS; y++) { LIC.push(LIC_FEE + MAINT * (y - 1)); SUB.push(SUB_M * 12 * y); }
    /* Tsubame Works plans: name, price per month (¥k), customers */
    var PLANS = [['Starter', 30, 40], ['Team', 80, 25], ['Business', 250, 8]];
    var MRR = PLANS.reduce(function (s, p) { return s + p[1] * p[2]; }, 0);
    var CUST = PLANS.reduce(function (s, p) { return s + p[2]; }, 0);
    var ARR = MRR * 12, SETUP = 500;
    var CHAIN = ['開発', '運用', '販売', '導入', 'サポート', '更新'];
    if (LIC.join() !== '3000,3600,4200' || SUB.join() !== '1800,3600,5400' || MRR !== 5200 || CUST !== 73 || ARR !== 62400) {
      throw new Error('subscription-model: data drifted');
    }
    var MAXV = 5400, BAR_H = 150;
    var bh = function (v) { return Math.round(v / MAXV * BAR_H) + 'px'; };
    var chart = '<div class="hd">' + '1社からの売上（累計）' + '</div>' +
      '<div class="tsaasbusine-legend"><span class="chip amber">' + 'ライセンス' + '</span> <span class="chip blue">' + 'サブスクリプション' + '</span></div>' +
      '<div class="tsaasbusine-chart" style="height:180px">' +
      [0, 1, 2].map(function (g) {
        var x = 22 + g * 110;
        return '<div id="' + P + 'g' + g + '">' +
          '<div class="tsaasbusine-bar amber" id="' + P + 'l' + g + '" style="left:' + x + 'px;bottom:24px;width:42px"><span>' + yk(LIC[g]) + '</span></div>' +
          '<div class="tsaasbusine-bar blue" id="' + P + 's' + g + '" style="left:' + (x + 50) + 'px;bottom:24px;width:42px"><span>' + yk(SUB[g]) + '</span></div>' +
          '<div class="tsaasbusine-xl" style="left:' + (x - 4) + 'px;width:100px">' + f('{n}年目', { n: g + 1 }) + '</div></div>';
      }).join('') + '</div>';
    var row = function (id, l, m, r, cls) {
      return '<div class="tsaasbusine-row ' + (cls || '') + '" id="' + id + '"><i>' + l + '</i><span>' + m + '</span><b>' + r + '</b></div>';
    };
    var paintAt = stager(P, {
      chart: 0, g0: 0, g1: 1, g2: 1,
      mrr: 2, r0: 2, r1: 2, r2: 2, tot: 3, arr: 4, fee: 5,
      k0: 6, k1: 6, k2: 6, k3: 6, k4: 6, k5: 6, loop: 7,
      moral: 8
    }, { w0: 6, w1: 6, w2: 6, w3: 6, w4: 6, wl: 7 }, function (a, n) {
      [0, 1, 2].forEach(function (g) {
        var on = g === 0 || n >= 1;
        a.css(P + 'l' + g, 'height', on ? bh(LIC[g]) : '0px');
        a.css(P + 's' + g, 'height', on ? bh(SUB[g]) : '0px');
      });
      [0, 1, 2, 3, 4, 5].forEach(function (k) {
        tone(a, P + 'k' + k, n >= 7 ? (k < 3 ? 'amber' : k === 5 ? 'green' : 'blue') : 'gray');
      });
    });
    S.push({
      level: 'core', id: 'subscription-model', title: 'SaaS企業の稼ぎ方', pillar: 'ビジネスモデル', file: 'subscription-model.md',
      tag: '<b>SaaS</b>企業はソフトウェアを月単位で貸すため、最も重要な数字は<b>経常収益</b>、つまりMRRとARRです。',
      code: notes(N),
      html:
        svg(
          [0, 1, 2, 3, 4].map(function (k) { var x = 134 + k * 130; return wire(P + 'w' + k, 'M' + x + ' 314 L' + (x + 12) + ' 314'); }).join('') +
          wire(P + 'wl', 'M725 338 C725 380 75 380 75 340')
        ) +
        I(P + 'chart', 20, 16, chart, { w: 360, h: 262, cls: 'card gray hidden' }) +
        I(P + 'mrr', 400, 16, '<div class="hd">' + 'Tsubame Works · 10月のMRR' + '</div>' +
          PLANS.map(function (p, k) { return row(P + 'r' + k, p[0], yk(p[1]) + ' × ' + p[2], yk(p[1] * p[2])); }).join('') +
          row(P + 'tot', 'MRR', f('{n}社', { n: CUST }), ym(MRR), 'tsaasbusine-tot') +
          row(P + 'arr', 'ARR', 'MRR × 12', ym(ARR), 'tsaasbusine-tot') +
          row(P + 'fee', '初期費用', '一回限り：MRRではない', yk(SETUP), 'tsaasbusine-strike'),
          { w: 380, cls: 'card blue hidden' }) +
        CHAIN.map(function (c, k) {
          return I(P + 'k' + k, 16 + k * 130, 292, c, { w: 118, cls: 'card gray tsaasbusine-step hidden' });
        }).join('') +
        I(P + 'loop', 250, 342, '最初の4段階のコストは更新で回収する', { w: 300, cls: 'tsaasbusine-note hidden' }) +
        moral(P + 'moral', '経常収益は顧客を維持することで毎月あらためて得られる'),
      steps: [
        step(at('l', 'l1', 'l2'), f('<b>ライセンス</b>は一度の大きな支払いで、1年目は{lic}。月{m}の<b>サブスクリプション</b>は1年目に{sub}をもたらします。', { lic: yk(LIC[0]), m: yk(SUB_M), sub: yk(SUB[0]) }), paintAt, 0),
        step(at('l3'), f('ライセンスには年{mt}の保守料が加わります。3年目までにサブスクリプションは{lic}に対して<b>{sub}</b>を稼ぎます。', { mt: yk(MAINT), sub: yk(SUB[2]), lic: yk(LIC[2]) }), paintAt, 1),
        step(at('m', 'm1', 'm2'), 'Tsubame Worksは3つのプランを販売しています。<b>MRR</b>は有効なすべてのプランの価格 × 顧客数を合計したものです。', paintAt, 2),
        step(at('m2'), f('{a} + {b} + {c} = {n}社から<b>{t}のMRR</b>。', { a: yk(PLANS[0][1] * PLANS[0][2]), b: yk(PLANS[1][1] * PLANS[1][2]), c: yk(PLANS[2][1] * PLANS[2][2]), t: ym(MRR), n: CUST }), paintAt, 3, function (a) { a.flash(P + 'tot'); }),
        step(at('m3'), f('<b>ARR</b>はMRR × 12 = {arr}。投資家は規模の違うSaaS企業を比べるのに使います。', { arr: ym(ARR) }), paintAt, 4, function (a) { a.flash(P + 'arr'); }),
        step(at('m4'), f('今月の{fee}の<b>初期費用</b>は本物の現金ですが、繰り返さないので<b>MRRではありません</b>。', { fee: yk(SETUP) }), paintAt, 5, function (a) { a.flash(P + 'fee'); }),
        step(at('v', 'v1', 'v2'), '<b>バリューチェーン</b>：製品を開発し、運用し、販売し、顧客を導入し、サポートし、<b>更新</b>を勝ち取ります。', paintAt, 6),
        step(at('v3', 'v4'), '開発、運用、販売には、顧客があまり支払わない<b>うちから</b>お金がかかります。それを回収するのは<b>更新</b>だけです。', paintAt, 7, function (a) { a.flash(P + 'k5'); }),
        step(at('t', 't1', 't2'), '経常収益は顧客を維持することで<b>毎月</b>あらためて得られます。', paintAt, 8)
      ]
    });
  })();

  /* ======================= 2. The MRR Bridge ======================= */
  (function () {
    var P = 'tsaasbusine-c-mb-';
    var N = [
      ['t', '# MRRブリッジ'],
      ['t1', '開始 + 新規 + 拡大'],
      ['t2', '  − 縮小 − 解約 = 終了'],
      ['', ''],
      ['g', '# 増加'],
      ['g1', '- 新規：新しい顧客の最初の支払い'],
      ['g2', '- 拡大：席の追加や上位プランへの変更'],
      ['', ''],
      ['l', '# 減少'],
      ['l1', '- 縮小：席の削減、下位プランへの変更'],
      ['l2', '- 解約：顧客が契約をやめる'],
      ['', ''],
      ['k', '# その月を読む'],
      ['k1', '- 純新規MRR = 終了 − 開始'],
      ['k2', '- グロスMRR解約率 ='],
      ['k3', '  （縮小 + 解約）÷ 開始'],
      ['k4', '- クイックレシオ = 増加 ÷ 減少']
    ];
    var at = finder(N, 'mrr-movements');
    var START = 5200, START_N = 73;
    /* movement: amount ¥k, sign, customers added/lost */
    var MOV = [[300, 1, 5], [260, 1, 0], [60, -1, 0], [110, -1, -2]];
    var LBL = ['新規', '拡大', '縮小', '解約'];
    var END = MOV.reduce(function (s, m) { return s + m[0] * m[1]; }, START);
    var END_N = MOV.reduce(function (s, m) { return s + m[2]; }, START_N);
    var NET = END - START, GAIN = MOV[0][0] + MOV[1][0], LOSS = MOV[2][0] + MOV[3][0];
    var GROWTH = (NET / START * 100).toFixed(1), GCH = (LOSS / START * 100).toFixed(1), QR = (GAIN / LOSS).toFixed(1);
    if (END !== 5590 || END_N !== 76 || NET !== 390 || GROWTH !== '7.5' || GCH !== '3.3' || QR !== '3.3') throw new Error('mrr-movements: data drifted');
    /* waterfall: axis from BASE to TOP over SPAN px */
    var BASE = 4800, TOP = 5800, SPAN = 220, B0 = 30;
    var px = function (v) { return (v - BASE) * SPAN / (TOP - BASE); };
    var COLS = [];   /* [lowValue, highValue, tone, label, valueText] */
    COLS.push([BASE, START, 'gray', '開始', yk(START)]);
    var run = START;
    MOV.forEach(function (m, k) {
      var nx = run + m[0] * m[1];
      COLS.push([Math.min(run, nx), Math.max(run, nx), m[1] > 0 ? 'green' : 'red', LBL[k], (m[1] > 0 ? '+' : '−') + yk(m[0])]);
      run = nx;
    });
    COLS.push([BASE, END, 'blue', '終了', yk(END)]);
    var chart = '<div class="hd">' + 'MRRブリッジ · 10月（¥k）' + '</div>' +
      '<div class="tsaasbusine-chart" style="height:272px">' +
      COLS.map(function (c, k) {
        var x = 16 + k * 78;
        return '<div class="tsaasbusine-bar ' + c[2] + '" id="' + P + 'b' + k + '" style="left:' + x + 'px;width:50px;bottom:' + (B0 + px(c[0])).toFixed(1) + 'px;height:' + (px(c[1]) - px(c[0])).toFixed(1) + 'px"><span>' + c[4] + '</span></div>' +
          '<div class="tsaasbusine-xl" id="' + P + 'x' + k + '" style="left:' + (x - 14) + 'px;width:78px">' + c[3] + '</div>';
      }).join('') + '</div>' +
      '<div class="tsaasbusine-sub">' + f('小さな変化が見えるよう、軸は{v}から始まります。', { v: ym(BASE) }) + '</div>';
    var rows = [['開始', yk(START)]].concat(MOV.map(function (m, k) { return [(m[1] > 0 ? '+ ' : '− ') + LBL[k], yk(m[0])]; })).concat([['= 終了', yk(END)]]);
    var bars = []; for (var b = 0; b < COLS.length; b++) bars.push(b);
    var MAP = { chart: 0, sum: 0, met: 6, m0: 6, m1: 7, m2: 7, moral: 8 };
    bars.forEach(function (k) { MAP['b' + k] = k; MAP['x' + k] = k; MAP['q' + k] = k; });
    var paintAt = stager(P, MAP);
    S.push({
      level: 'core', id: 'mrr-movements', title: 'MRRブリッジ：新規、拡大、縮小、解約', pillar: '指標', file: 'mrr-movements.md',
      tag: 'MRRは毎月4つの理由で動きます：<b>新規</b>、<b>拡大</b>、<b>縮小</b>、<b>解約</b>。ブリッジはそれぞれを示します。',
      code: notes(N),
      html:
        I(P + 'chart', 20, 16, chart, { w: 500, h: 350, cls: 'card gray hidden' }) +
        I(P + 'sum', 540, 16, '<div class="hd">' + 'ブリッジ' + '</div>' +
          rows.map(function (r, k) {
            return '<div class="tsaasbusine-row' + (k === 0 || k === 5 ? ' tsaasbusine-tot' : '') + '" id="' + P + 'q' + k + '"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>';
          }).join(''),
          { w: 240, cls: 'card blue hidden' }) +
        I(P + 'met', 540, 252, '<div class="hd">' + 'その月を読む' + '</div>' +
          '<div class="tsaasbusine-row" id="' + P + 'm0"><i>' + '純新規MRR' + '</i><b>' + f('{v} (+{g}%)', { v: yk(NET), g: GROWTH }) + '</b></div>' +
          '<div class="tsaasbusine-row" id="' + P + 'm1"><i>' + 'グロスMRR解約率' + '</i><b>' + GCH + '%</b></div>' +
          '<div class="tsaasbusine-row" id="' + P + 'm2"><i>' + 'クイックレシオ' + '</i><b>' + QR + '</b></div>',
          { w: 240, cls: 'card purple hidden' }) +
        moral(P + 'moral', '合計だけでなく4つの動きを報告する'),
      steps: [
        step(at('t', 't1'), f('10月1日、<b>{n}社</b>が月{v}を支払っています。これが<b>開始MRR</b>です。', { n: START_N, v: yk(START) }), paintAt, 0),
        step(at('g', 'g1'), f('<b>新規MRR</b>：新しい顧客{c}社が支払いを始め、+{v}。営業とマーケティングがもたらす分です。', { c: MOV[0][2], v: yk(MOV[0][0]) }), paintAt, 1),
        step(at('g2'), f('<b>拡大</b>：既存顧客が席を追加したり上位プランに移ったりして+{v}。見つけるコストはかかりません。', { v: yk(MOV[1][0]) }), paintAt, 2),
        step(at('l', 'l1'), f('<b>縮小</b>：一部の顧客が席を減らしたり下位プランに移ったりして−{v}。残りますが、支払いは減ります。', { v: yk(MOV[2][0]) }), paintAt, 3),
        step(at('l2'), f('<b>解約</b>：{c}社が解約し、−{v}。その売上は翌月から消えます。', { c: -MOV[3][2], v: yk(MOV[3][0]) }), paintAt, 4),
        step(at('t2'), f('月末：{n}社から<b>{v}</b>。ブリッジは必ず終了MRRに一致します。', { v: yk(END), n: END_N }), paintAt, 5, function (a) { a.flash(P + 'q5'); }),
        step(at('k', 'k1'), f('<b>純新規MRR</b> = {e} − {s} = {v}、1か月で<b>{g}%</b>の成長です。', { e: yk(END), s: yk(START), v: yk(NET), g: GROWTH }), paintAt, 6),
        step(at('k2', 'k3', 'k4'), f('<b>グロスMRR解約率</b> =（{c} + {h}）÷ {s} = {g}%。<b>クイックレシオ</b> = {gain} ÷ {loss} = {q}：増加は減少の3倍以上です。', { c: MOV[2][0], h: MOV[3][0], s: cm(START), g: GCH, gain: GAIN, loss: LOSS, q: QR }), paintAt, 7),
        step(at('t', 't1', 't2'), '合計だけでなく<b>4つの動き</b>を報告しましょう。それぞれ担当者も対策も違います。', paintAt, 8)
      ]
    });
  })();

  /* ======================= 3. Pricing Models ======================= */
  (function () {
    var P = 'tsaasbusine-c-pr-';
    var N = [
      ['t', '# 価格モデル'],
      ['t1', '顧客は何に対して支払うのか？'],
      ['', ''],
      ['s', '# ユーザー課金'],
      ['s1', '- 1ユーザーあたりの月額'],
      ['s2', '- シンプル。ただしログインが共有される'],
      ['', ''],
      ['u', '# 従量課金'],
      ['u1', '- 使った単位ごとの価格（ジョブ、API呼び出し）'],
      ['u2', '- 公平。ただし請求額が読みにくい'],
      ['', ''],
      ['r', '# 段階プランとハイブリッド'],
      ['r1', '- 段階プラン：松・竹・梅のパッケージ'],
      ['r2', '- ハイブリッド：基本料金 + 従量'],
      ['', ''],
      ['f', '# フリーミアム'],
      ['f1', '- 無料プランで始め、一部がアップグレード'],
      ['f2', '- 無料ユーザーにも提供コストがかかる'],
      ['', ''],
      ['x', '# バリューメトリックを選ぶ'],
      ['x1', '- 顧客が得る価値が増えると'],
      ['x2', '  伸びる単位']
    ];
    var at = finder(N, 'pricing-models');
    /* customers: name, users, jobs per month */
    var CUS = [['Kobo Paint', 5, 200], ['Minato Build', 30, 1500], ['Aoba Group', 120, 4000]];
    var SEAT = 3000, PER_JOB = 60, BASE = 20000, HY_JOB = 40;   /* yen */
    var TIERS = [['Starter', 30000, 10], ['Team', 80000, 40], ['Business', 250000, 150]];
    var tierOf = function (users) { for (var k = 0; k < TIERS.length; k++) if (users <= TIERS[k][2]) return TIERS[k]; return TIERS[TIERS.length - 1]; };
    var BILL = [
      CUS.map(function (c) { return c[1] * SEAT / 1000; }),
      CUS.map(function (c) { return c[2] * PER_JOB / 1000; }),
      CUS.map(function (c) { return tierOf(c[1])[1] / 1000; }),
      CUS.map(function (c) { return (BASE + c[2] * HY_JOB) / 1000; })
    ];
    var LOW = 3000, HIGH = 5000;   /* Aoba Group's jobs in a slow and a busy month */
    var FREE = 2000, CONV = 3, FREE_COST = 200, PAID_PRICE = 30;
    var PAID = FREE * CONV / 100, FREE_MRR = PAID * PAID_PRICE, FREE_SPEND = FREE * FREE_COST / 1000;
    if (BILL.map(function (r) { return r.join('/'); }).join(' ') !== '15/90/360 12/90/240 30/80/250 28/80/180' ||
        PAID !== 60 || FREE_MRR !== 1800 || FREE_SPEND !== 400 || LOW * PER_JOB / 1000 !== 180 || HIGH * PER_JOB / 1000 !== 300) {
      throw new Error('pricing-models: data drifted');
    }
    var MODELS = ['ユーザー課金', '従量', '段階プラン', 'ハイブリッド'];
    var MTONE = ['blue', 'green', 'purple', 'amber'];
    var grid = '<div class="tsaasbusine-grid"><div class="tsaasbusine-gh">' + '月額請求' + '</div>' +
      CUS.map(function (c, k) {
        return '<div class="tsaasbusine-gh" id="' + P + 'h' + k + '"><b>' + c[0] + '</b><span>' + f('{u}ユーザー · {j}ジョブ', { u: c[1], j: cm(c[2]) }) + '</span></div>';
      }).join('') +
      MODELS.map(function (m, r) {
        return '<div class="tsaasbusine-gm ' + MTONE[r] + '" id="' + P + 'm' + r + '">' + m + '</div>' +
          BILL[r].map(function (v, k) { return '<div class="tsaasbusine-gc ' + MTONE[r] + '" id="' + P + 'c' + r + k + '">' + yk(v) + '</div>'; }).join('');
      }).join('') + '</div>';
    var NOTE = [
      ['ユーザー課金', f('1ユーザーあたり月{p}。買いやすく、予測しやすい。', { p: '¥' + cm(SEAT) })],
      ['ユーザー課金：リスク', '顧客はログインを共有し、節約のため席数を抑えるので、実際の利用が見えなくなります。'],
      ['従量課金', f('予約ジョブ1件あたり¥{p}。小規模な顧客は少額で、請求額は価値に連動します。', { p: PER_JOB })],
      ['従量：リスク', f('Aobaは月に{lo}〜{hi}件のジョブを実行するため、請求額は{a}から{b}まで変動します。', { lo: cm(LOW), hi: cm(HIGH), a: yk(LOW * PER_JOB / 1000), b: yk(HIGH * PER_JOB / 1000) })],
      ['段階プラン', f('Starterは{s}人まで、Teamは{t}人まで、Businessは{b}人まで。BusinessにはSSOと監査ログが付きます。', { s: TIERS[0][2], t: TIERS[1][2], b: TIERS[2][2] })],
      ['ハイブリッド', f('基本料金{b} + 1ジョブ¥{j}：安定した土台がありつつ、利用に応じて伸びます。', { b: yk(BASE / 1000), j: HY_JOB })]
    ];
    var paintAt = stager(P, {
      tbl: 0, m0: 1, c00: 1, c01: 1, c02: 1, m1: 3, c10: 3, c11: 3, c12: 3, m2: 5, c20: 5, c21: 5, c22: 5, m3: 6, c30: 6, c31: 6, c32: 6,
      note: [1, 6], free: 7, val: 8, moral: 9
    }, null, function (a, n) {
      if (n >= 1 && n <= 6) {
        var t = NOTE[n - 1];
        a.text(P + 'nh', t[0]); a.text(P + 'nb', t[1]);
        tone(a, P + 'note', n === 2 || n === 4 ? 'red' : MTONE[[0, 0, 1, 1, 2, 3][n - 1]]);
      }
      var hl = n === 2 ? 0 : n === 4 ? 1 : -1;
      [0, 1, 2, 3].forEach(function (r) {
        if (r === hl) a.add(P + 'm' + r, 'tsaasbusine-hot'); else a.rm(P + 'm' + r, 'tsaasbusine-hot');
      });
    });
    S.push({
      level: 'core', id: 'pricing-models', title: '価格モデル：ユーザー課金、従量、段階プラン、フリーミアム', pillar: '価格設定', file: 'pricing-models.md',
      tag: '同じ製品でも<b>ユーザー課金</b>、<b>従量課金</b>、<b>段階プラン</b>、<b>フリーミアム</b>で売れます。それぞれ請求額もリスクも異なります。',
      code: notes(N),
      html:
        I(P + 'tbl', 20, 16, grid, { w: 520, cls: 'card gray hidden' }) +
        I(P + 'note', 560, 16, '<div class="hd" id="' + P + 'nh">' + 'ユーザー課金' + '</div><div class="tsaasbusine-txt" id="' + P + 'nb"></div>', { w: 220, cls: 'card blue hidden' }) +
        I(P + 'free', 20, 250, '<div class="hd">' + 'フリーミアムのファネル' + '</div>' +
          '<div class="tsaasbusine-funnel"><div class="tsaasbusine-fb gray" style="width:100%"><span>' + f('無料ワークスペース{n}件', { n: cm(FREE) }) + '</span></div>' +
          '<div class="tsaasbusine-fb green" style="width:34%"><span>' + f('{c}%がアップグレード = 有料{p}件', { c: CONV, p: PAID }) + '</span></div></div>' +
          '<div class="tsaasbusine-row"><i>' + '有料MRR' + '</i><b>' + yk(FREE_MRR) + '</b></div>' +
          '<div class="tsaasbusine-row"><i>' + f('無料ユーザーの提供コスト（1件¥{c}）', { c: FREE_COST }) + '</i><b>' + yk(FREE_SPEND) + '</b></div>',
          { w: 520, cls: 'card green hidden' }) +
        I(P + 'val', 560, 222, '<div class="hd">' + 'バリューメトリック' + '</div><div class="tsaasbusine-txt">' + '顧客が得る価値が増えると伸びる単位：ユーザー、ジョブ、請求書、GB。' + '</div>', { w: 220, cls: 'card purple hidden' }) +
        moral(P + 'moral', '顧客の価値とともに伸びる単位に課金する'),
      steps: [
        step(at('t', 't1'), '規模がまったく違う3社が同じ予約管理製品を使っています。<b>それぞれいくら払うべきでしょうか？</b>', paintAt, 0),
        step(at('s', 's1'), f('<b>ユーザー課金</b>：1ユーザー{p}。Koboは{a}、Aobaは{c}を支払います。チームが大きくなるほど請求額も増えます。', { p: '¥' + cm(SEAT), a: yk(BILL[0][0]), c: yk(BILL[0][2]) }), paintAt, 1),
        step(at('s2'), '落とし穴：顧客は節約のため<b>ログインを共有</b>し席数を抑えるので、価格が利用の拡大を妨げます。', paintAt, 2),
        step(at('u', 'u1'), f('<b>従量課金</b>：1ジョブ¥{p}。Koboはわずか{a}。請求額は各顧客が得る価値に連動します。', { p: PER_JOB, a: yk(BILL[1][0]) }), paintAt, 3),
        step(at('u2'), f('落とし穴：Aobaの請求額は繁忙月によって{a}から{b}まで変動します。財務チームにとって<b>予算が立てにくい</b>のです。', { a: yk(LOW * PER_JOB / 1000), b: yk(HIGH * PER_JOB / 1000) }), paintAt, 4),
        step(at('r', 'r1'), '<b>段階プラン</b>は上限と機能をパッケージにします：松・竹・梅。顧客は箱を選び、最上位にはエンタープライズ機能が付きます。', paintAt, 5),
        step(at('r2'), f('<b>ハイブリッド</b>：基本料金{b}に1ジョブ¥{j}を加算。安定した土台がありつつ利用に応じて伸び、AI機能でよく使われます。', { b: yk(BASE / 1000), j: HY_JOB }), paintAt, 6),
        step(at('f', 'f1', 'f2'), f('<b>フリーミアム</b>：無料ワークスペース{n}件、{c}%がアップグレードしてMRRは{m}。ただし無料ユーザーの提供に月{s}かかります。', { n: cm(FREE), c: CONV, m: yk(FREE_MRR), s: yk(FREE_SPEND) }), paintAt, 7),
        step(at('x', 'x1', 'x2'), '<b>バリューメトリック</b>を選びます：顧客が得る価値が増えると伸びる単位です。それに値段をつけます。', paintAt, 8),
        step(at('t1'), '<b>顧客の価値とともに伸びる</b>単位に課金しましょう。', paintAt, 9)
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'subscription-model': {
      facts: [
        ['SaaS', 'Software as a Service：ベンダーが運用し、インターネット経由で継続課金で使うソフトウェア'],
        ['MRR', '月次経常収益：有効なすべてのサブスクリプションを月額に換算した値'],
        ['ARR', '年間経常収益：MRR × 12、または継続契約の年間価値'],
        ['一回限りの売上', '初期設定、研修、コンサルティングの料金。売上ではあるがMRRには含めない'],
        ['年間契約', '年払いで、前払いが多い。MRRでは毎月12分の1として数える'],
        ['粗利率', '（売上 − 提供コスト）÷ 売上。SaaSは70〜80%以上を目指すことが多い']
      ],
      pitfalls: [
        '一回限りの初期費用や試験導入の支払いをMRRに数え、成長を実際より大きく見せる。',
        '年間契約の全額を、12分の1ではなく1か月のMRRに加える。',
        'まだ開始していない契約済みの案件を現在のMRRに数える。',
        'ホスティングとサポートの費用も顧客とともに増えることを忘れる。売上と同じくらい利益率が大切です。'
      ],
      uses: [
        'MRR、ARR、有料顧客数から始まる月次の取締役会報告。',
        'ライセンスからサブスクリプションに移るソフトウェア企業は、追いつくまで数年間売上が下がることを見込んで計画します。',
        '投資家は成長率と継続率で調整しつつ、SaaS企業をARRの倍数で評価します。'
      ],
      interview: [
        { q: '顧客が¥1.2Mの年間契約を結びました。MRRはいくら増えますか？', a: '¥1.2M ÷ 12 = ¥100kのMRR。年間の金額はARR、MRRは常に月額です。' },
        { q: 'ライセンスからSaaSに切り替える企業で、なぜ最初に売上が下がるのですか？', a: 'ライセンスは一度に大きな支払いをもたらしますが、サブスクリプションは同じ価値を数か月に分けます。顧客が十分長く支払って初めて売上が追いつきます。' }
      ]
    },
    'mrr-movements': {
      facts: [
        ['新規MRR', 'この期間に支払いを始めた顧客からのMRR'],
        ['拡大MRR', '既存顧客からの追加MRR：席の追加、アップグレード、オプション、利用量'],
        ['縮小MRR', '契約は続けるが支払いが減った顧客から失ったMRR'],
        ['解約MRR', '顧客の解約で失ったMRR'],
        ['再開', '解約した顧客が戻ってくること。独立した行で示すことが多い'],
        ['クイックレシオ', '（新規 + 拡大）÷（縮小 + 解約）。4を超えるととても健全といわれることが多い']
      ],
      pitfalls: [
        '終了MRRだけを見る：好調な新規販売が、増える解約を何か月も隠すことがあります。',
        'ロゴ解約（顧客数）と売上解約（MRR）を混同する。大口顧客1社で両者は大きく違ってきます。',
        'ダウングレードを解約＋新規として計上し、両方の数字を膨らませる。',
        '年の途中で定義を変え、今年と昨年を比較できなくする。'
      ],
      uses: [
        '財務とRevOpsは毎月、請求データからプラン別・セグメント別のブリッジを作ります。',
        '新規MRRは営業、拡大と解約はカスタマーサクセス、縮小はプロダクトが見ます。',
        '値上げの後に縮小が急増したら、顧客が席数を削っているサインです。'
      ],
      interview: [
        { q: '開始MRR ¥5,200k、新規¥300k、拡大¥260k、縮小¥60k、解約¥110k。終了MRRは？', a: '5,200 + 300 + 260 − 60 − 110 = ¥5,590k。純新規MRRは¥390kです。' },
        { q: 'なぜ拡大MRRはそれほど価値があるのですか？', a: 'すでに獲得した顧客から生まれるので獲得コストがほぼかからず、製品が顧客の社内で広がっていることを示すからです。' }
      ]
    },
    'pricing-models': {
      facts: [
        ['ユーザー課金', '指名ユーザーごとの価格。シンプルで、人数とともに増える'],
        ['従量課金', '消費した単位ごとの価格（API呼び出し、GB、ジョブ）。利用とともに増える'],
        ['段階プラン', '上限と機能を組み合わせたパッケージ。例：Starter、Team、Business'],
        ['ハイブリッド', '固定の基本料金に従量またはクレジットを加える'],
        ['フリーミアム', '上限付きの無料プラン。一部のユーザーのアップグレードを期待する'],
        ['バリューメトリック', '顧客が得る価値を反映する課金単位']
      ],
      pitfalls: [
        '顧客が予測も管理もできないバリューメトリックを選び、請求ショックと解約を招く。',
        '多くのライトユーザーが触れるべき製品にユーザー課金を使い、利用の広がりを妨げる。',
        '明確なアップグレードのきっかけがないフリーミアム：無料ユーザーは無料のままで、コストだけがかかります。',
        '段階やオプションが多すぎて、買い手がどのプランが合うのか分からない。'
      ],
      uses: [
        'コラボレーションツールはユーザー課金が多く、クラウドやAPIの製品は従量課金が多いです。',
        '多くの製品が、クレジット枠付きの月額というハイブリッドのAIオプションを追加しています。',
        'エンタープライズプランには、大企業が求めるSSOや監査ログなどのセキュリティ機能がまとめて入ります。'
      ],
      interview: [
        { q: 'ユーザー課金より従量課金を選ぶのはどんなときですか？', a: '価値が人数ではなく量に比例するとき（API呼び出しや処理ジョブなど）や、小さな顧客が安く始められるようにしたいときです。請求額が予測できるよう上限や予算を加えます。' },
        { q: 'フリーミアムがうまくいっているかをどう判断しますか？', a: '生み出す有料MRRを、無料ユーザーの提供コストや時間を通じた転換率と比べます。アップグレードが多く、無料ユーザーの提供が安ければうまくいっています。' }
      ]
    }
  });
})();
