/* SaaS Business track — Intermediate (level 'mid'): revenue retention, unit economics, growth motions and
 * customer success, billing systems and revenue recognition (with the sample architecture diagram).
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note lines by a fixed KEY.
 * Every number on stage is computed from the fixed data at the top of each lesson, with a check that throws
 * if it drifts. Every step paints its full end state (paintAt(a, n)), so a deep link lands on the same picture.
 * People, companies and figures are fictional examples; prices are example prices.
 * Every class and id starts with tsaasbusine- (shared styles in core.css, own styles in intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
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
  var yk = function (k) { return '¥' + cm(k) + 'k'; };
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
        var r = WIRES[k], lo = typeof r === 'number' ? r : r[0], hi = typeof r === 'number' ? 99 : r[1];
        if (n >= lo && n <= hi) a.add(pre + k, 'drawn'); else a.rm(pre + k, 'drawn');
      });
      if (extra) extra(a, n);
    };
  };
  var step = function (line, say, paint, n, fx, wait) {
    return { line: line, say: say, run: function (a) { paint(a, n); if (fx) fx(a); }, wait: wait || 3600 };
  };
  var bar = function (id, cls, x, w, lo, hi, scale, label, base) {
    return '<div class="tsaasbusine-bar ' + cls + '" id="' + id + '" style="left:' + x + 'px;width:' + w + 'px;bottom:' + ((base || 0) + lo * scale).toFixed(1) +
      'px;height:' + ((hi - lo) * scale).toFixed(1) + 'px">' + (label ? '<span>' + label + '</span>' : '') + '</div>';
  };

  var S = [];

  /* ======================= 4. Gross vs Net Revenue Retention ======================= */
  (function () {
    var P = 'tsaasbusine-m-rr-';
    var N = [
      ['t', '# グロスとネットの売上継続率'],
      ['t1', '1年前に支払っていた顧客を取り出す。'],
      ['t2', 'そのMRRはどれだけ残っているか？'],
      ['', ''],
      ['c', '# コホート'],
      ['c1', '- 開始時点で有効だった顧客だけ'],
      ['c2', '- 新規顧客は含めない'],
      ['', ''],
      ['g', '# GRR：減少のみ'],
      ['g1', '- （開始 − 縮小 − 解約）÷ 開始'],
      ['g2', '- 100%を超えることはない'],
      ['', ''],
      ['n', '# NRR：減少と拡大'],
      ['n1', '- （開始 + 拡大 − 縮小'],
      ['n2', '  − 解約）÷ 開始'],
      ['n3', '- 100%超：新規販売なしでも伸びる'],
      ['', ''],
      ['s', '# セグメントに分ける'],
      ['s1', '- 全体の数字は問題を隠す'],
      ['s2', '- GRRとNRRを一緒に報告する']
    ];
    var at = finder(N, 'revenue-retention');
    /* cohort of 1 Jan 2026, ¥k: segment, start MRR, expansion, contraction, churn over 12 months */
    var SEG = [['SMB', 1600, 80, 60, 260], ['大企業', 2400, 640, 100, 100]];
    var sum = function (i) { return SEG.reduce(function (s, r) { return s + r[i]; }, 0); };
    var START = sum(1), EXP = sum(2), CON = sum(3), CHURN = sum(4), NEWC = 1900;
    var grr = function (s, c, h) { return Math.round((s - c - h) / s * 100); };
    var nrr = function (s, e, c, h) { return Math.round((s + e - c - h) / s * 100); };
    var KEPT = START - CON - CHURN, NET = KEPT + EXP;
    var GRR = grr(START, CON, CHURN), NRR = nrr(START, EXP, CON, CHURN);
    var SG = SEG.map(function (r) { return [grr(r[1], r[3], r[4]), nrr(r[1], r[2], r[3], r[4])]; });
    if (START !== 4000 || EXP !== 720 || CON !== 160 || CHURN !== 360 || KEPT !== 3480 || NET !== 4200 || GRR !== 87 || NRR !== 105 ||
        SG.join(' ') !== '80,85 92,118') throw new Error('revenue-retention: data drifted');
    var SC = 190 / 4200, B0 = 26;
    var chart = '<div class="hd">' + '2026年1月1日のコホート · MRR（¥k）' + '</div><div class="tsaasbusine-chart" style="height:250px">' +
      bar(P + 'b0', 'gray', 22, 70, 0, START, SC, yk(START), B0) +
      bar(P + 'b1', 'amber', 122, 70, 0, KEPT, SC, yk(KEPT), B0) +
      bar(P + 'b1x', 'red tsaasbusine-lost', 122, 70, KEPT, START, SC, '−' + yk(CON + CHURN), B0) +
      bar(P + 'b2', 'amber', 222, 70, 0, KEPT, SC, '', B0) +
      bar(P + 'b2x', 'green', 222, 70, KEPT, NET, SC, yk(NET), B0) +
      bar(P + 'b3', 'gray tsaasbusine-ghost', 322, 70, 0, NEWC, SC, '+' + yk(NEWC), B0) +
      '<div class="tsaasbusine-xl" id="' + P + 'x0" style="left:2px;width:110px">' + '開始' + '</div>' +
      '<div class="tsaasbusine-xl" id="' + P + 'x1" style="left:102px;width:110px">' + '減少の後' + '</div>' +
      '<div class="tsaasbusine-xl" id="' + P + 'x2" style="left:202px;width:110px">' + '拡大を加える' + '</div>' +
      '<div class="tsaasbusine-xl" id="' + P + 'x3" style="left:302px;width:110px">' + '新規顧客' + '</div>' +
      '<div class="tsaasbusine-out" id="' + P + 'out" style="left:316px;bottom:' + (B0 + NEWC * SC + 22).toFixed(0) + 'px">' + '含めない' + '</div>' +
      '</div>';
    var paintAt = stager(P, {
      chart: 0, b0: 0, x0: 0, b3: 1, x3: 1, out: 1, b1: 2, b1x: 2, x1: 2, b2: 3, b2x: 3, x2: 3,
      kpi: 2, kg: 2, kn: 3, grow: [4, 4],
      seg: 5, s0: 5, s1: 6, s2: 7, act: 8, moral: 9
    }, null, function (a, n) {
      if (n >= 7) a.add(P + 's2', 'tsaasbusine-tot'); else a.rm(P + 's2', 'tsaasbusine-tot');
    });
    var segRow = function (id, name, s, g, r, t) {
      return '<div class="tsaasbusine-sr ' + (t || '') + '" id="' + id + '"><i>' + name + '</i><span>' + yk(s) + '</span><b>' + g + '%</b><b>' + r + '%</b></div>';
    };
    S.push({
      level: 'mid', id: 'revenue-retention', title: 'グロスとネットの売上継続率', pillar: '継続率', file: 'revenue-retention.md',
      tag: '<b>GRR</b>は売上をどれだけ維持できたか、<b>NRR</b>は拡大も加えた値です。2つ合わせて、顧客が残り、伸びているかが分かります。',
      code: notes(N),
      html:
        I(P + 'chart', 20, 16, chart, { w: 440, h: 300, cls: 'card gray hidden' }) +
        I(P + 'kpi', 480, 16, '<div class="tsaasbusine-kp" id="' + P + 'kg"><i>GRR</i><b class="tsaasbusine-big">' + GRR + '%</b><span>' + '減少のみ' + '</span></div>' +
          '<div class="tsaasbusine-kp" id="' + P + 'kn"><i>NRR</i><b class="tsaasbusine-big">' + NRR + '%</b><span>' + '拡大を含む' + '</span></div>',
          { w: 300, cls: 'card purple tsaasbusine-kps hidden' }) +
        I(P + 'grow', 480, 140, f('新規販売がゼロでも、このコホートは年{g}%成長します。', { g: NRR - 100 }), { w: 300, cls: 'card green tsaasbusine-txt hidden' }) +
        I(P + 'seg', 480, 140, '<div class="tsaasbusine-sr tsaasbusine-srh"><i>' + 'セグメント' + '</i><span>' + '開始' + '</span><b>GRR</b><b>NRR</b></div>' +
          SEG.map(function (r, k) { return segRow(P + 's' + k, r[0], r[1], SG[k][0], SG[k][1]); }).join('') +
          segRow(P + 's2', '合計', START, GRR, NRR),
          { w: 300, cls: 'card blue hidden' }) +
        I(P + 'act', 20, 330, '<b>SMB</b>： ' + 'オンボーディングを直して解約を減らす' + ' · <b>エンタープライズ</b>： ' + '拡大と更新を守る', { w: 760, cls: 'card amber tsaasbusine-txt hidden' }) +
        moral(P + 'moral', 'GRRとNRRをセグメント別に一緒に報告する'),
      steps: [
        step(at('c', 'c1'), f('<b>2026年1月1日</b>に支払っていた全顧客をコホートとします。合計で月{v}を支払っていました。', { v: yk(START) }), paintAt, 0),
        step(at('c2'), f('年内に獲得した顧客は{v}をもたらしますが、<b>含めません</b>。継続率は開始時のコホートだけを見ます。', { v: yk(NEWC) }), paintAt, 1),
        step(at('g', 'g1', 'g2'), f('12か月後、解約（{h}）と縮小（{c}）で{k}が残ります。<b>GRR</b> = {k} ÷ {s} = <b>{g}%</b>。', { h: yk(CHURN), c: yk(CON), k: cm(KEPT), s: cm(START), g: GRR }), paintAt, 2),
        step(at('n', 'n1', 'n2'), f('同じ顧客からの拡大{e}を加えると{v}。<b>NRR</b> = {n} ÷ {s} = <b>{r}%</b>。', { e: yk(EXP), v: yk(NET), n: cm(NET), s: cm(START), r: NRR }), paintAt, 3),
        step(at('n3'), f('NRRが100%を超えると、顧客基盤が<b>ひとりでに伸びます</b>。販売を止めても年+{g}%です。', { g: NRR - 100 }), paintAt, 4),
        step(at('s', 's1'), f('コホートを分けます。<b>SMB</b>：GRR {g}%、NRR {r}%。小さな顧客は解約し、拡大ではそれを補えません。', { g: SG[0][0], r: SG[0][1] }), paintAt, 5),
        step(at('s1'), f('<b>エンタープライズ</b>：GRR {g}%、NRR {r}%。大口顧客はめったに離れず、席を追加し続けます。', { g: SG[1][0], r: SG[1][1] }), paintAt, 6),
        step(at('s2'), f('全体の{r}%は、2つのまったく違う事業を隠しています。だから<b>両方の数字をセグメント別に</b>報告します。', { r: NRR }), paintAt, 7, function (a) { a.flash(P + 's2'); }),
        step(at('s2'), 'セグメントごとに対策は別です：SMBの解約には<b>オンボーディング</b>、エンタープライズには<b>アカウントの拡大</b>。', paintAt, 8),
        step(at('t', 't1', 't2'), '<b>GRRとNRRを一緒に</b>、セグメント別に報告しましょう。', paintAt, 9)
      ]
    });
  })();

  /* ======================= 5. CAC, Payback and LTV:CAC ======================= */
  (function () {
    var P = 'tsaasbusine-m-ue-';
    var N = [
      ['t', '# ユニットエコノミクス'],
      ['t1', '新規顧客1社は、獲得コストに'],
      ['t2', '見合う価値があるか？'],
      ['', ''],
      ['c', '# CAC'],
      ['c1', '- 営業 + マーケティング費用 ÷ 新規顧客数'],
      ['', ''],
      ['p', '# CAC回収期間'],
      ['p1', '- 月あたり粗利 ='],
      ['p2', '  MRR × 粗利率'],
      ['p3', '- 回収期間 = CAC ÷ 月あたり粗利'],
      ['', ''],
      ['l', '# LTV'],
      ['l1', '- 平均継続期間 = 1 ÷ 月次解約率'],
      ['l2', '- LTV = 月あたり粗利 × 継続期間'],
      ['', ''],
      ['r', '# LTV:CAC'],
      ['r1', '- LTV ÷ CAC。3以上がよくある目標'],
      ['r2', '- 解約はLTVを大きく動かすが、回収期間'],
      ['r3', '  には表れない']
    ];
    var at = finder(N, 'unit-economics');
    var SPEND = 18000, NEWC = 40, ARPA = 60, GM = 75, CHURN = 2, CHURN2 = 4;   /* ¥k, %, %/month */
    var CAC = SPEND / NEWC, GP = ARPA * GM / 100, PAYBACK = CAC / GP;
    var LIFE = 100 / CHURN, LTV = GP * LIFE, RATIO = (LTV / CAC).toFixed(1);
    var LIFE2 = 100 / CHURN2, LTV2 = GP * LIFE2, RATIO2 = (LTV2 / CAC).toFixed(1);
    if (CAC !== 450 || GP !== 45 || PAYBACK !== 10 || LIFE !== 50 || LTV !== 2250 || RATIO !== '5.0' || LIFE2 !== 25 || LTV2 !== 1125 || RATIO2 !== '2.5') {
      throw new Error('unit-economics: data drifted');
    }
    var MONTHS = 12, SC = 200 / LTV, B0 = 24;
    var dots = ''; for (var d = 0; d < NEWC; d++) dots += '<i></i>';
    var cells = ''; for (var m = 0; m < MONTHS; m++) cells += '<div class="tsaasbusine-cell" id="' + P + 'm' + m + '"><span>' + (m + 1) + '</span></div>';
    var paintAt = stager(P, {
      spend: 0, dots: 1, cac: 1, cust: 2, pay: 3, pmark: 3, ltv: 4, life: 4, lb0: 5, lb1: 5, lx0: 5, lx1: 5, ratio: 6, lb2: 7, lx2: 7, ratio2: 7, moral: 8
    }, null, function (a, n) {
      for (var k = 0; k < MONTHS; k++) {
        var paid = GP * (k + 1) <= CAC;
        if (n >= 3 && paid) a.add(P + 'm' + k, 'tsaasbusine-fill'); else a.rm(P + 'm' + k, 'tsaasbusine-fill');
      }
      a.text(P + 'life', n >= 7 ? f('解約率 月{c}% → 継続{l}か月', { c: CHURN2, l: LIFE2 }) : f('解約率 月{c}% → 継続{l}か月', { c: CHURN, l: LIFE }));
      tone(a, P + 'life', n >= 7 ? 'red' : 'gray');
    });
    S.push({
      level: 'mid', id: 'unit-economics', title: 'CAC、回収期間、LTV:CAC', pillar: 'ユニットエコノミクス', file: 'unit-economics.md',
      tag: '<b>CAC回収期間</b>は新規顧客が獲得コストをどれだけ早く回収するか、<b>LTV:CAC</b>はその顧客に獲得する価値があったかを示します。',
      code: notes(N),
      html:
        I(P + 'spend', 20, 16, '<div class="hd">' + '営業・マーケティング · Q3' + '</div><b class="tsaasbusine-big">' + yk(SPEND) + '</b>' +
          '<div class="tsaasbusine-dots" id="' + P + 'dots">' + dots + '</div>' +
          '<div class="tsaasbusine-row tsaasbusine-tot" id="' + P + 'cac"><i>CAC</i><b>' + yk(CAC) + '</b></div>', { w: 230, cls: 'card amber hidden' }) +
        I(P + 'cust', 270, 16, '<div class="hd">' + '新規顧客1社' + '</div>' +
          '<div class="tsaasbusine-row"><i>MRR</i><b>' + yk(ARPA) + '</b></div>' +
          '<div class="tsaasbusine-row"><i>' + '粗利率' + '</i><b>' + GM + '%</b></div>' +
          '<div class="tsaasbusine-row tsaasbusine-tot"><i>' + '月あたり粗利' + '</i><b>' + yk(GP) + '</b></div>', { w: 250, cls: 'card blue hidden' }) +
        I(P + 'pay', 20, 236, '<div class="hd">' + 'CAC回収期間：CACを回収するまでの月数' + '</div><div class="tsaasbusine-cells">' + cells + '</div>' +
          '<div class="tsaasbusine-sub" id="' + P + 'pmark">' + f('{m}か月目：{g} × {m} = {c}を回収', { m: PAYBACK, g: yk(GP), c: yk(CAC) }) + '</div>', { w: 500, cls: 'card green hidden' }) +
        I(P + 'ltv', 540, 16, '<div class="hd">' + 'LTV対CAC' + '</div>' +
          '<div class="tsaasbusine-chip-l gray" id="' + P + 'life"></div>' +
          '<div class="tsaasbusine-chart" style="height:236px">' +
          bar(P + 'lb0', 'amber', 14, 56, 0, CAC, SC, yk(CAC), B0) +
          bar(P + 'lb1', 'green', 86, 56, 0, LTV, SC, yk(LTV), B0) +
          bar(P + 'lb2', 'red', 158, 56, 0, LTV2, SC, yk(LTV2), B0) +
          '<div class="tsaasbusine-xl" id="' + P + 'lx0" style="left:4px;width:76px">CAC</div>' +
          '<div class="tsaasbusine-xl" id="' + P + 'lx1" style="left:76px;width:76px">LTV</div>' +
          '<div class="tsaasbusine-xl" id="' + P + 'lx2" style="left:148px;width:76px">' + f('LTV（{c}%）', { c: CHURN2 }) + '</div></div>' +
          '<div class="tsaasbusine-row tsaasbusine-tot" id="' + P + 'ratio"><i>LTV:CAC</i><b>' + RATIO + '</b></div>' +
          '<div class="tsaasbusine-row tsaasbusine-tot red" id="' + P + 'ratio2"><i>' + f('解約率{c}%のLTV:CAC', { c: CHURN2 }) + '</i><b>' + RATIO2 + '</b></div>',
          { w: 240, cls: 'card purple hidden' }) +
        moral(P + 'moral', '回収期間はスピード、LTV:CACは成長に価値があるか'),
      steps: [
        step(at('t', 't1', 't2'), f('Q3、Tsubame Worksは営業とマーケティングに<b>{s}</b>を使います：広告、イベント、営業チームの給与。', { s: yk(SPEND) }), paintAt, 0),
        step(at('c', 'c1'), f('<b>新規顧客{n}社</b>を獲得します。CAC = {s} ÷ {n} = 1社あたり<b>{c}</b>。', { n: NEWC, s: cm(SPEND), c: yk(CAC) }), paintAt, 1),
        step(at('p', 'p1', 'p2'), f('各社はMRR {a}、粗利率{g}%なので、毎月<b>{p}の粗利</b>を生みます。', { a: yk(ARPA), g: GM, p: yk(GP) }), paintAt, 2),
        step(at('p3'), f('<b>CAC回収期間</b> = {c} ÷ {p} = <b>{m}か月</b>。多くのSMB向けSaaSは12か月以内を目指します。', { c: cm(CAC), p: GP, m: PAYBACK }), paintAt, 3),
        step(at('l', 'l1'), f('月次の売上解約率が{c}%なら、平均的な顧客の継続期間は1 ÷ 0.0{c} = <b>{l}か月</b>です。', { c: CHURN, l: LIFE }), paintAt, 4),
        step(at('l2'), f('<b>LTV</b> = {p} × {l} = 顧客の生涯で<b>{v}</b>の粗利。', { p: yk(GP), l: LIFE, v: yk(LTV) }), paintAt, 5),
        step(at('r', 'r1'), f('<b>LTV:CAC</b> = {v} ÷ {c} = <b>{r}</b>。よくある目標の3を上回り、CAC 1円が5円になって返ってきます。', { v: cm(LTV), c: cm(CAC), r: RATIO }), paintAt, 6),
        step(at('r2', 'r3'), f('解約率が{c}%に倍増すると、LTVは{v}に半減し、比率は<b>{r}</b>に下がります。回収期間は{m}か月のままです。', { c: CHURN2, v: yk(LTV2), r: RATIO2, m: PAYBACK }), paintAt, 7, function (a) { a.flash(P + 'ratio2'); }),
        step(at('t1', 't2'), '回収期間は<b>スピード</b>、LTV:CACは成長に<b>価値があるか</b>を示します。', paintAt, 8)
      ]
    });
  })();

  /* ======================= 6. Product-Led vs Sales-Led Growth ======================= */
  (function () {
    var P = 'tsaasbusine-m-gm-';
    var N = [
      ['t', '# 成長モーション'],
      ['t1', '新規顧客がどう見つけ、試し、買うか'],
      ['', ''],
      ['p', '# プロダクト主導（PLG）'],
      ['p1', '- 登録、試用、カード払い：営業の電話なし'],
      ['p2', '- 小さな取引が多数。アクティベーションが鍵'],
      ['', ''],
      ['s', '# セールス主導（SLG）'],
      ['s1', '- リード、デモ、提案、契約'],
      ['s2', '- 大きな取引が少数。サイクルが長い'],
      ['', ''],
      ['h', '# ハイブリッド'],
      ['h1', '- プロダクト・クオリファイド・リード（PQL）：'],
      ['h2', '  活発な無料ワークスペースを営業へ'],
      ['', ''],
      ['c', '# カスタマーサクセス'],
      ['c1', '- 導入 → 定着 → ヘルスチェック'],
      ['c2', '  → 更新と拡大'],
      ['c3', '- 価値実現までの時間とNRRを担う']
    ];
    var at = finder(N, 'growth-motions');
    var PLG = [['登録', 4000], ['アクティベート', 1200], ['有料化', 120]], ARPA_P = 15, CYC_P = 14;
    var SLG = [['リード', 300], ['デモ', 60], ['受注', 12]], ARPA_S = 400, CYC_S = 120;
    var PQL = 40, PQL_WON = 10, TTV = 7;
    var MRR_P = PLG[2][1] * ARPA_P, MRR_S = SLG[2][1] * ARPA_S;
    var pct = function (F, k) { return Math.round(F[k][1] / F[k - 1][1] * 100); };
    if (MRR_P !== 1800 || MRR_S !== 4800 || pct(PLG, 1) !== 30 || pct(PLG, 2) !== 10 || pct(SLG, 1) !== 20 || pct(SLG, 2) !== 20 || PQL_WON * 100 / PQL !== 25) {
      throw new Error('growth-motions: data drifted');
    }
    var funnel = function (F, pre, tn) {
      return F.map(function (r, k) {
        var w = Math.max(4, Math.round(Math.sqrt(r[1] / F[0][1]) * 100));
        return '<div class="tsaasbusine-hr" id="' + pre + k + '"><i>' + r[0] + '</i><div class="tsaasbusine-ht"><b class="' + tn + '" style="width:' + w + '%"></b></div><span>' + cm(r[1]) +
          (k ? ' <em>' + pct(F, k) + '%</em>' : '') + '</span></div>';
      }).join('');
    };
    var CS = ['導入', '定着', 'ヘルスチェック', '更新と拡大'];
    var paintAt = stager(P, {
      plg: 0, slg: 0, pf0: 1, pf1: 1, pf2: 1, pr: 2, sf0: 3, sf1: 3, sf2: 3, sr: 4, pql: 5,
      cs: 6, c0: 6, c1: 6, c2: 6, c3: 6, ttv: 7, fit: 8, moral: 9
    }, { wq: 5, wc0: 6, wc1: 6, wc2: 6, wc3: 6 });
    S.push({
      level: 'mid', id: 'growth-motions', title: 'プロダクト主導とセールス主導の成長', pillar: '市場開拓', file: 'growth-motions.md',
      tag: '<b>プロダクト主導</b>の成長ではユーザーが自分で試して買い、<b>セールス主導</b>の成長では人が商談を進めます。<b>カスタマーサクセス</b>は両方の顧客を維持します。',
      code: notes(N),
      html:
        svg(
          wire(P + 'wq', 'M392 120 L412 120') +
          wire(P + 'wc0', 'M206 318 L238 318') + wire(P + 'wc1', 'M398 318 L430 318') + wire(P + 'wc2', 'M590 318 L622 318') +
          wire(P + 'wc3', 'M700 344 C700 376 120 376 120 344')
        ) +
        I(P + 'plg', 20, 16, '<div class="hd">' + 'プロダクト主導 · 月あたり' + '</div>' + funnel(PLG, P + 'pf', 'green') +
          '<div class="tsaasbusine-row tsaasbusine-tot" id="' + P + 'pr"><i>' + f('{n} × {a}', { n: PLG[2][1], a: yk(ARPA_P) }) + '</i><span>' + f('{d}日のサイクル', { d: CYC_P }) + '</span><b>' + yk(MRR_P) + '</b></div>',
          { w: 370, cls: 'card green hidden' }) +
        I(P + 'slg', 410, 16, '<div class="hd">' + 'セールス主導 · 月あたり' + '</div>' + funnel(SLG, P + 'sf', 'blue') +
          '<div class="tsaasbusine-row tsaasbusine-tot" id="' + P + 'sr"><i>' + f('{n} × {a}', { n: SLG[2][1], a: yk(ARPA_S) }) + '</i><span>' + f('{d}日のサイクル', { d: CYC_S }) + '</span><b>' + yk(MRR_S) + '</b></div>',
          { w: 370, cls: 'card blue hidden' }) +
        I(P + 'pql', 250, 186, f('PQL {q}件：アクティブユーザー20人以上の無料ワークスペース → 営業 → {w}件受注', { q: PQL, w: PQL_WON }), { w: 300, cls: 'card purple tsaasbusine-txt tsaasbusine-c hidden' }) +
        I(P + 'cs', 20, 260, '<div class="hd">' + 'カスタマーサクセス：販売の後' + '</div>', { w: 760, h: 120, cls: 'card amber hidden' }) +
        CS.map(function (c, k) { return I(P + 'c' + k, 46 + k * 192, 296, c, { w: 160, cls: 'card gray tsaasbusine-step hidden' }); }).join('') +
        I(P + 'ttv', 520, 262, f('目標：{d}日以内に最初のジョブを予約', { d: TTV }), { w: 250, cls: 'tsaasbusine-note hidden' }) +
        I(P + 'fit', 250, 186, '低価格・シンプル → PLG。大型・決裁者多数 → SLG。多くは併用。', { w: 300, cls: 'card gray tsaasbusine-txt tsaasbusine-c hidden' }) +
        moral(P + 'moral', '取引規模にモーションを合わせ、獲得した顧客をすべて維持する'),
      steps: [
        step(at('t', 't1'), '顧客を獲得する2つの方法：<b>プロダクト主導</b>（ユーザーが自分で試して買う）と<b>セールス主導</b>（営業チームが各商談を進める）。', paintAt, 0),
        step(at('p', 'p1'), f('プロダクト主導：登録{a}件、{b}%が最初の成果に到達（<b>アクティベート</b>）し、そのうち{c}%が支払います。', { a: cm(PLG[0][1]), b: pct(PLG, 1), c: pct(PLG, 2) }), paintAt, 1),
        step(at('p2'), f('{n}社 × {a} = {d}日のサイクルで新規MRR <b>{m}</b>。営業コストはほとんどかかりません。', { n: PLG[2][1], a: yk(ARPA_P), m: yk(MRR_P), d: CYC_P }), paintAt, 2),
        step(at('s', 's1'), f('セールス主導：リード{a}件、デモ{b}件、受注{c}件。人が見極め、デモし、提案し、交渉します。', { a: SLG[0][1], b: SLG[1][1], c: SLG[2][1] }), paintAt, 3),
        step(at('s2'), f('{n}件 × {a} = 新規MRR <b>{m}</b>。ただし各案件に約{d}日とセキュリティ審査がかかります。', { n: SLG[2][1], a: yk(ARPA_S), m: yk(MRR_S), d: CYC_S }), paintAt, 4),
        step(at('h', 'h1', 'h2'), f('<b>ハイブリッド</b>：アクティブユーザー20人以上の無料ワークスペース{q}件を<b>PQL</b>として抽出。営業が連絡し、{w}件を受注します。', { q: PQL, w: PQL_WON }), paintAt, 5),
        step(at('c', 'c1', 'c2'), '販売の後、<b>カスタマーサクセス</b>がループを回します：導入、定着の推進、ヘルスチェック、そして更新と拡大。', paintAt, 6),
        step(at('c3'), f('CSは<b>価値実現までの時間</b>（ここでは{d}日以内の最初のジョブ）と、NRRを形づくる更新を担います。', { d: TTV }), paintAt, 7),
        step(at('p2', 's2'), '低価格でシンプルな製品には<b>PLG</b>が合い、意思決定者が多い大型案件には<b>SLG</b>が必要です。多くの企業は両方を組み合わせます。', paintAt, 8),
        step(at('t1'), '取引規模にモーションを合わせ、獲得した<b>顧客をすべて維持</b>しましょう。', paintAt, 9)
      ]
    });
  })();

  /* ======================= 7. Billing Systems and Revenue Recognition ======================= */
  (function () {
    var P = 'tsaasbusine-m-br-';
    var N = [
      ['t', '# 請求と収益認識'],
      ['', ''],
      ['a', '# 請求の仕組み'],
      ['a1', '- CRM：商談、見積、契約'],
      ['a2', '- 利用量計測：使った単位を数える'],
      ['a3', '- 請求：プラン、請求書、日割り'],
      ['a4', '- 決済：カード、銀行振込、督促'],
      ['a5', '- 会計（ERP）：元帳、前受収益'],
      ['a6', '- データ基盤 / BI：MRRブリッジ、コホート'],
      ['', ''],
      ['r', '# 収益認識'],
      ['r1', '- 現金は前払いで入ることがある'],
      ['r2', '- 売上はサービスの提供に応じて計上する'],
      ['r3', '- まだ提供していない分 = 前受収益'],
      ['', ''],
      ['b', '# 3つの異なる数字'],
      ['b1', '- ブッキング：契約した金額'],
      ['b2', '- ビリング：請求した金額'],
      ['b3', '- 売上：これまでに稼いだ金額'],
      ['', ''],
      ['s', '# 会計基準'],
      ['s1', '- IFRS第15号、米国ASC 606、日本の収益'],
      ['s2', '  認識に関する会計基準（2021年から）']
    ];
    var at = finder(N, 'billing-revrec');
    var DEAL = 1200, MONTHS = 12, DONE = 3;   /* ¥k, months in contract, months delivered by end of June */
    var PER = DEAL / MONTHS, REC = PER * DONE, DEF = DEAL - REC;
    var MON = ['4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月', '1月', '2月', '3月'];
    if (PER !== 100 || REC !== 300 || DEF !== 900 || MON.length !== MONTHS) throw new Error('billing-revrec: data drifted');
    var box = function (k, x, y, w, h, sub, tn) {
      return I(P + k, x, y, '<div class="hd">' + h + '</div><div class="tsaasbusine-sub">' + sub + '</div>', { w: w, cls: 'card ' + tn + ' hidden' });
    };
    var cols = MON.map(function (m, k) {
      return '<div class="tsaasbusine-mc" id="' + P + 'm' + k + '"><b></b><span>' + m + '</span></div>';
    }).join('');
    var paintAt = stager(P, {
      crm: [0, 2], bill: [0, 2], prod: [1, 2], meter: [1, 2], pay: [2, 2], erp: [2, 2], bi: [2, 2],
      deal: 3, mon: 4, sums: 5, bbr: 6, std: 7, moral: 8
    }, { w0: [0, 2], w1: [1, 2], w2: [1, 2], w3: [2, 2], w4: [2, 2], w5: [2, 2] }, function (a, n) {
      for (var k = 0; k < MONTHS; k++) {
        if (n >= 5 && k < DONE) a.add(P + 'm' + k, 'tsaasbusine-fill'); else a.rm(P + 'm' + k, 'tsaasbusine-fill');
      }
    });
    S.push({
      level: 'mid', id: 'billing-revrec', title: '請求システムと収益認識', pillar: 'システム', file: 'billing-revrec.md',
      tag: '商談は<b>CRM</b>から<b>請求</b>を通り<b>会計</b>へ流れます。現金は前払いで入っても、<b>売上</b>は月ごとに計上します。',
      code: notes(N),
      html:
        svg(
          wire(P + 'w0', 'M220 82 L298 98') + wire(P + 'w1', 'M220 262 L298 262') + wire(P + 'w2', 'M400 236 L400 150') +
          wire(P + 'w3', 'M502 92 L578 62') + wire(P + 'w4', 'M502 112 L578 162') + wire(P + 'w5', 'M502 130 L578 262')
        ) +
        box('crm', 30, 40, 190, 'CRM', '商談、見積、契約', 'blue') +
        box('prod', 30, 222, 190, '製品', '利用イベント：ジョブ、席', 'gray') +
        box('meter', 300, 236, 200, '利用量計測', '顧客別に単位数を数える', 'purple') +
        box('bill', 300, 60, 200, 'サブスクリプション請求', 'プラン、価格、請求書、更新', 'amber') +
        box('pay', 580, 22, 196, '決済', 'カード、銀行振込、督促', 'green') +
        box('erp', 580, 130, 196, '会計 / ERP', '元帳、前受収益', 'green') +
        box('bi', 580, 238, 196, 'データ基盤とBI', 'MRRブリッジ、コホート', 'green') +
        I(P + 'deal', 20, 16, '<div class="hd">' + '年間プラン · Kita Logistics' + '</div>' +
          '<div class="tsaasbusine-row"><i>' + '契約' + '</i><b>' + '2026年4月〜2027年3月' + '</b></div>' +
          '<div class="tsaasbusine-row"><i>' + '4月1日に請求・入金' + '</i><b>' + yk(DEAL) + '</b></div>' +
          '<div class="tsaasbusine-row"><i>' + '月あたりの計上額' + '</i><b>' + yk(PER) + '</b></div>', { w: 260, cls: 'card amber hidden' }) +
        I(P + 'mon', 300, 16, '<div class="hd">' + '月別の売上（¥k）' + '</div><div class="tsaasbusine-mcs">' + cols + '</div>' +
          '<div class="tsaasbusine-sub">' + '緑 = 計上済み · 枠のみ = まだ前受' + '</div>', { w: 480, cls: 'card gray hidden' }) +
        I(P + 'sums', 300, 196, '<div class="tsaasbusine-row tsaasbusine-tot green"><i>' + '6月30日までの計上額' + '</i><b>' + yk(REC) + '</b></div>' +
          '<div class="tsaasbusine-row tsaasbusine-tot amber"><i>' + '前受収益（負債）' + '</i><b>' + yk(DEF) + '</b></div>', { w: 480, cls: 'tsaasbusine-plain hidden' }) +
        I(P + 'bbr', 20, 290, '<div class="tsaasbusine-trio">' +
          '<div><i>' + 'ブッキング' + '</i><b>' + yk(DEAL) + '</b><span>' + '契約額' + '</span></div>' +
          '<div><i>' + 'ビリング' + '</i><b>' + yk(DEAL) + '</b><span>' + '請求額' + '</span></div>' +
          '<div><i>' + '売上（Q1）' + '</i><b>' + yk(REC) + '</b><span>' + '4〜6月に計上' + '</span></div>' +
          '<div><i>MRR</i><b>' + yk(PER) + '</b><span>' + '管理用の指標' + '</span></div></div>', { w: 760, cls: 'card blue hidden' }) +
        I(P + 'std', 20, 180, '<div class="hd">' + 'ルール' + '</div><div class="tsaasbusine-txt">' + '約束したサービスを提供するにつれて売上を計上する（IFRS第15号、ASC 606、日本の基準）。' + '</div>', { w: 260, cls: 'card purple hidden' }) +
        moral(P + 'moral', '現金、ブッキング、売上は別の数字：決して混ぜない'),
      steps: [
        step(at('a', 'a1', 'a3'), '<b>CRM</b>で商談が成立します。プラン、価格、日付が<b>サブスクリプション請求</b>システムに流れます。', paintAt, 0),
        step(at('a2'), '従量課金では、製品が<b>利用量計測</b>にイベントを送り、請求書ごとに顧客別の単位数を数えます。', paintAt, 1),
        step(at('a4', 'a5', 'a6'), '請求システムは<b>決済</b>で回収し、<b>会計</b>に仕訳を送り、MRRブリッジのために<b>BI</b>へデータを渡します。', paintAt, 2),
        step(at('r', 'r1'), f('Kita Logisticsが年間プランを契約：4月1日に<b>{v}</b>を請求し、入金されます。', { v: yk(DEAL) }), paintAt, 3),
        step(at('r2', 'r3'), f('現金はすぐ入りましたが、サービスは{m}か月続きます。提供が済むまで、そのお金は<b>前受収益</b>です。', { m: MONTHS }), paintAt, 4),
        step(at('r2'), f('毎月{p}が<b>売上</b>になります。6月30日時点：{r}を計上、{d}はまだ前受です。', { p: yk(PER), r: yk(REC), d: yk(DEF) }), paintAt, 5),
        step(at('b', 'b1', 'b2', 'b3'), f('1つの商談から3つの数字：<b>ブッキング</b>{v}、<b>ビリング</b>{v}、これまでの<b>売上</b>{r}。MRRは{p}です。', { v: yk(DEAL), r: yk(REC), p: yk(PER) }), paintAt, 6),
        step(at('s', 's1', 's2'), '会計のルール：売上は<b>サービスの提供に応じて</b>計上します。IFRS第15号、ASC 606、日本の基準はこの点で一致しています。', paintAt, 7),
        step(at('b'), '現金、ブッキング、売上は<b>別の数字</b>です。決して混ぜないこと。', paintAt, 8)
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'revenue-retention': {
      facts: [
        ['コホート', 'ある開始日に有効だった顧客を、時間を追って見たもの'],
        ['GRR', '売上総継続率：（開始 − 縮小 − 解約）÷ 開始。最大100%'],
        ['NRR / NDR', '売上純継続率：GRRに拡大を加えたもの。100%を超えることがある'],
        ['ロゴ継続率', 'まだ有効な顧客（売上ではなく）の割合'],
        ['目安', '中堅・大企業向けではGRR 90%前後以上が強いとされることが多い。NRRが100%を超えると顧客基盤がひとりでに伸びる'],
        ['直近12か月', 'よく使う期間：現在のコホートを12か月前と比べる']
      ],
      pitfalls: [
        '終了MRRに新規顧客を含め、継続率を実際よりはるかに良く見せる。',
        'NRRだけを報告する：少数の顧客の大きな拡大が、他での大量解約を隠すことがあります。',
        '自社のSMB向けNRRを、エンタープライズ企業のベンチマークと比べる。',
        '1か月で測って12倍し、ノイズを拡大する。'
      ],
      uses: [
        '取締役会資料では毎四半期、セグメント別のGRRとNRRを示します。',
        '投資家はNRRで、成長のどれだけが顧客基盤から「無料で」来るかを判断します。',
        'カスタマーサクセスチームはGRR（維持）と拡大（成長）に別々の目標を置きます。'
      ],
      interview: [
        { q: '開始¥4,000k、拡大¥720k、縮小¥160k、解約¥360k。GRRとNRRは？', a: 'GRR =（4,000 − 160 − 360）÷ 4,000 = 87%。NRR =（4,000 + 720 − 160 − 360）÷ 4,000 = 105%。' },
        { q: 'なぜNRRは100%を超えられて、GRRは超えられないのですか？', a: 'GRRは減少だけを数えるので、最大でもすべてを維持した100%です。NRRは同じ顧客からの拡大も加えるので、減少を上回ることがあります。' }
      ]
    },
    'unit-economics': {
      facts: [
        ['CAC', '顧客獲得コスト：期間中の営業・マーケティング費用 ÷ 新規顧客数'],
        ['全体CACと有料CAC', '全体CACはすべての新規顧客で割り、有料CACは有料チャネルからの顧客だけで割る'],
        ['CAC回収期間', 'CAC ÷（顧客あたり新規MRR × 粗利率）、月数で表す'],
        ['LTV', '顧客生涯価値：月あたり粗利 ÷ 月次解約率（簡易式）'],
        ['LTV:CAC', 'LTV ÷ CAC。3以上がよくある目標'],
        ['マジックナンバー', '四半期の純新規ARR ÷ 前四半期の営業・マーケティング費用。もう一つの効率の見方']
      ],
      pitfalls: [
        '回収期間とLTVに粗利ではなく売上を使い、両方を過大に見せる。',
        '営業の給与をCACから外し、広告費だけを数える。',
        'わずか数か月で測った解約率に基づくLTVを信じる。',
        'エンタープライズとSMBの顧客を1つのCACにまとめ、赤字のチャネルを隠す。'
      ],
      uses: [
        '財務はチャネルの回収期間から、追加でいくら投資するかを決めます。',
        '投資家はデューデリジェンスでセグメント別のCAC回収期間を求めます。',
        'チームはプラン別のLTV:CACを比べ、来年どのセグメントを狙うかを決めます。'
      ],
      interview: [
        { q: '費用¥18,000k、新規顧客40社、各MRR ¥60k、粗利率75%。CAC回収期間は？', a: 'CAC = ¥450k、月あたり粗利 = 60 × 0.75 = ¥45k、回収期間 = 450 ÷ 45 = 10か月。' },
        { q: 'なぜ簡易なLTVの式は危ういのですか？', a: '解約率が一定と仮定し、拡大や割引を無視しているからです。解約率が少し変わるだけでLTVは大きく動くので、コホートのデータを使い、回収期間も確認します。' }
      ]
    },
    'growth-motions': {
      facts: [
        ['PLG', 'プロダクト主導の成長：ユーザーが登録し、価値を得て、営業の助けをほぼ借りずに支払う'],
        ['SLG', 'セールス主導の成長：営業担当がヒアリング、デモ、提案、契約を進める'],
        ['アクティベーション', '新しいユーザーが最初の本当の成果に到達する瞬間（「アハ」体験）'],
        ['PQL', 'プロダクト・クオリファイド・リード：利用状況が購入意欲を示す無料・試用アカウント'],
        ['カスタマーサクセス（CS）', '販売後の定着、ヘルス、更新、拡大を推進するチーム'],
        ['価値実現までの時間', '登録または契約から最初の本当の成果までの時間']
      ],
      pitfalls: [
        '安い製品に営業チームを付ける：1件あたりのコストが利益を食いつぶします。',
        'セキュリティ審査や契約が必要なエンタープライズの買い手に、セルフサービスを期待する。',
        'アクティベーションではなく登録数を測り、マーケティングが質の低い流入を買ってしまう。',
        'カスタマーサクセスを、計画的な定着の仕事ではなく受け身のサポートとして扱う。'
      ],
      uses: [
        'コラボレーションツールや開発者向けツールは、PLGで始めて大口顧客向けに営業を加えることが多いです。',
        '大企業向けのバーティカルSaaSは、通常セールス主導で試験導入から始めます。',
        'CSチームは主要顧客とオンボーディング計画、ヘルススコア、定例のビジネスレビューを行います。'
      ],
      interview: [
        { q: 'PQLとは何で、なぜ役立つのですか？', a: 'プロダクト・クオリファイド・リードは、アクティブユーザーが多いなど利用状況が意欲を示すアカウントです。営業は製品がすでに価値を示している所にだけ時間を使えます。' },
        { q: 'カスタマーサクセスはサポートとどう違いますか？', a: 'サポートは顧客に頼まれたときに問題を直します。カスタマーサクセスは先回りして動きます：オンボーディング、定着目標、ヘルスチェック、更新の計画。' }
      ]
    },
    'billing-revrec': {
      facts: [
        ['サブスクリプション請求', 'プラン、価格、サブスクリプションを持ち、請求書を作るシステム'],
        ['日割り計算', '期間の途中でアップグレードやダウングレードしたとき、期間の一部だけ請求すること'],
        ['督促（ダニング）', '失敗した支払いを再試行し、停止の前に顧客に通知すること'],
        ['前受収益', 'まだ提供していないサービスに対して請求・受領したお金。負債'],
        ['ブッキング / ビリング / 売上', '契約した金額 / 請求した金額 / 稼いだ金額'],
        ['5ステップモデル', '契約、履行義務、価格、配分、提供時に認識（IFRS第15号 / ASC 606）']
      ],
      pitfalls: [
        '受け取った現金を、入金した月の売上として報告する。',
        '価格を2か所（CRMと請求）で持ち、ずれていく。',
        '利用イベントが失われたり二重に数えられたりして、請求書が間違い、信頼が下がる。',
        '請求を自社開発し、税、日割り、クレジット、返金の手間を甘く見る。'
      ],
      uses: [
        '財務は請求システムの前受収益スケジュールで月次決算を締めます。',
        'RevOpsはCRMの商談金額ではなく、請求データからMRRブリッジを作ります。',
        '監査人は、年間の前払いがサービス期間にわたって計上されているかを確認します。'
      ],
      interview: [
        { q: '¥1,200kの年間プランが4月1日に支払われました。6月30日までの計上額は？', a: '月¥100k × 3か月 = ¥300kの売上。¥900kは前受収益のまま残ります。' },
        { q: 'なぜブッキング、ビリング、売上は違うのですか？', a: 'ブッキングは契約、ビリングは送った請求書、売上は提供したサービスを数えます。特に年間や複数年の契約では、それぞれのタイミングが違います。' }
      ]
    }
  });
})();
