/* Financial Investing Basics track: Real-world lessons (level 'pro'):
 * planning with the new NISA, the order of money decisions, spotting red flags in sales pitches.
 * Stage is 800 x 450 px; notes panel lines are found by fixed keys. Every step paints its full end state.
 * Every class and id starts with ivb- (CSS: core.css shared pieces).
 * People, companies, funds and figures are fictional examples. Rules as of 2026. General education, not financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var T = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return '¥' + fmt(n); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* a lesson's stage: every item is toggled by paint(); every wire is drawn or undrawn by paint() */
  var stage = function (pre) {
    var keys = [], wk = [];
    var st = {
      id: function (k) { return k.split(' ').map(function (x) { return pre + x; }).join(' '); },
      I: function (k, x, y, html, o) {
        o = o || {}; keys.push(k);
        return I(pre + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      W: function (k, d, cls, marker) { wk.push(k); return wire(pre + k, d, { cls: 'ivb-w ' + (cls || ''), marker: marker || 'none' }); },
      moral: function (text) { return st.I('moral', 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral ivb-moral' }); },
      paint: function (a, shown, drawn) {
        var on = shown ? shown.split(' ') : [];
        var off = keys.filter(function (k) { return on.indexOf(k) < 0; });
        if (off.length) a.hide(st.id(off.join(' ')));
        if (on.length) a.show(st.id(shown));
        var dw = drawn ? drawn.split(' ') : [];
        wk.forEach(function (k) { if (dw.indexOf(k) >= 0) a.add(pre + k, 'drawn'); else a.rm(pre + k, 'drawn'); });
      },
      tone: function (a, k, t) { a.rm(st.id(k), TONES); if (t) a.add(st.id(k), t); },
      text: function (a, k, html) { a.text(pre + k, html); },
      h: function (a, k, h, h2) { a.css(pre + k, '--h', Math.round(h) + 'px'); a.css(pre + k, '--h2', Math.round(h2 || 0) + 'px'); },
      w: function (a, k, w) { a.css(pre + k, '--w', Math.round(w) + 'px'); }
    };
    return st;
  };
  /* a vertical bar item: fill (+ optional second fill on top), value above, label below */
  var bar = function (st, k, x, y, w, h, tone, label) {
    return st.I(k, x, y, '<i class="ivb-f"></i><i class="ivb-f2"></i><b class="ivb-bv"></b><span class="ivb-bl">' + label + '</span>', { w: w, h: h, cls: 'ivb-bar ' + tone });
  };
  var hbar = function (st, k, x, y, w, h, tone) {
    return st.I(k, x, y, '<i class="ivb-hf"></i><b class="ivb-hv"></b>', { w: w, h: h, cls: 'ivb-hbar ' + tone });
  };
  var inner = function (a, id, sel, html) { var e = a.el(id); if (e) e.querySelector(sel).innerHTML = html; };
  var setBar = function (a, st, k, val, h, h2) { st.h(a, k, h, h2); inner(a, st.id(k), '.ivb-bv', val); };
  var setH = function (a, st, k, val, w) { st.w(a, k, w); inner(a, st.id(k), '.ivb-hv', val); };
  var near = function (x, y, tol) { return Math.abs(x - y) <= (tol || 0.5); };
  var path = function (pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' '); };

  var S = [];

  /* ======================= 10. Planning with the New NISA ======================= */
  (function () {
    var st = stage('ivb-p1-');
    var TSU = 1200000, GRO = 2400000, YEAR = TSU + GRO, LIFE = 18000000, GMAX = 12000000;
    var AOI_M = 50000, AOI_Y = AOI_M * 12, AOI_N = LIFE / AOI_Y, HIRO_N = LIFE / YEAR, CELL = AOI_Y, NCELL = LIFE / CELL;
    var SOLD_COST = 600000, SOLD_VAL = 1000000;
    if (YEAR !== 3600000 || AOI_Y !== 600000 || AOI_N !== 30 || HIRO_N !== 5 || NCELL !== 30 || GMAX / LIFE * 3 !== 2) throw new Error('nisa-plan: data drifted');
    var N = notes('nisa-plan', [
      ['t', '# 新しい NISA で計画する'],
      ['t1', '2026年時点のルール。行動する前に金融庁の NISA ページを確認'],
      ['', ''],
      ['q', '# 年間の2つの枠'],
      ['q1', '- つみたて投資枠：年 ¥1.2M（選ばれた長期向けファンド）'],
      ['q2', '- 成長投資枠：年 ¥2.4M（株式やファンド、一部除外あり）'],
      ['q3', '- 合計で年 ¥3.6M まで'],
      ['', ''],
      ['l', '# 生涯の上限'],
      ['l1', '- ¥18M、買った金額で数える。うち成長投資枠は ¥12M まで'],
      ['l2', '- 非課税期間は無期限。18歳以上の日本の居住者'],
      ['', ''],
      ['p', '# 2つの計画（架空）'],
      ['p1', '- アオイ、26歳：毎月 ¥50,000 → 年 ¥600,000 → 30年で満杯'],
      ['p2', '- ヒロ、45歳：年 ¥3.6M → 5年、最短'],
      ['', ''],
      ['s', '# 売却'],
      ['s1', '- ¥600,000 で買い、¥1,000,000 で売る'],
      ['s2', '- ¥600,000 分の生涯枠が翌年に戻る'],
      ['', ''],
      ['c', '# 実務的な確認'],
      ['c1', '- NISA 口座は一度に1つ。金融機関は年単位で変更可'],
      ['c2', '- まず緊急資金、次に低コストで幅広いファンドを自動で'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 大きな非課税の箱：長期のお金で着実に満たす']
    ]);
    /* 30 cells of ¥600,000 = ¥18M lifetime box: 10 columns x 3 rows */
    var CX = 40, CY = 210, CW = 38, CH = 38, CG = 4;
    var cx = function (i) { return CX + (i % 10) * (CW + CG); }, cy = function (i) { return CY + Math.floor(i / 10) * (CH + CG); };
    var C = []; for (var i = 0; i < NCELL; i++) C.push('c' + i);
    var html = st.I('qh', 40, 30, '<div class="ivb-cap">毎年</div>', { w: 420 }) +
      st.I('qt', 40, 62, '<b>' + T('つみたて投資枠 {v}', { v: '¥1.2M' }) + '</b><small>選ばれた長期向けファンド</small>', { w: 140, h: 64, cls: 'ivb-tile green' }) +
      st.I('qg', 184, 62, '<b>' + T('成長投資枠 {v}', { v: '¥2.4M' }) + '</b><small>株式やファンド</small>', { w: 276, h: 64, cls: 'ivb-tile blue' }) +
      st.I('qs', 40, 134, '<span class="ivb-tag amber">' + T('合計で年 <b>{v}</b> まで', { v: '¥3.6M' }) + '</span>', { w: 420, cls: 'ivb-tagbox' }) +
      st.I('lh', 40, 180, '<div class="ivb-cap">' + T('生涯の箱：買った金額で {v}（1マス ¥600,000）', { v: '¥18M' }) + '</div>', { w: 420 }) +
      C.map(function (k, i) { return st.I(k, cx(i), cy(i), '', { w: CW, h: CH, cls: 'ivb-tile gray' }); }).join('') +
      st.I('gmax', CX, CY + 3 * (CH + CG) + 2, '<span class="ivb-lbl">' + T('成長投資枠が使えるのは箱のうち最大 {v}', { v: '¥12M' }) + '</span>', { w: 420 }) +
      st.I('card', 490, 40, '', { w: 290, cls: 'card gray ivb-card' }) +
      st.moral('大きな非課税の箱を、長期のお金で着実に満たしましょう');
    var fill = function (a, n, mode) {
      /* mode 'aoi': one cell a year; 'hiro': six cells a year (shows year numbers) */
      C.forEach(function (k, i) {
        var on = i < n, yr = mode === 'hiro' ? Math.floor(i / 6) + 1 : i + 1;
        st.tone(a, k, on ? (mode === 'hiro' ? 'blue' : 'green') : 'gray');
        st.text(a, k, on ? String(yr) : '');
      });
    };
    var BOX = 'lh gmax ' + C.join(' ');
    var Q = 'qh qt qg qs';
    S.push({
      level: 'pro', id: 'nisa-plan', title: '新しい NISA で計画する', pillar: 'NISA', file: 'nisa-plan.md',
      tag: '日本の NISA では、年間と生涯の上限の範囲内で利益が<b>非課税</b>で増えます。2026年時点、教育目的で助言ではありません。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't1', 'q', 'q1'), say: '2024年から、NISA には年間の枠が2つあります。<b>つみたて投資枠</b>では、金融庁の基準を満たす長期向けファンドに年 ¥1.2M まで投資できます。', run: function (a) {
          fill(a, 0); st.text(a, 'card', '<div class="hd">つみたて投資枠</div><div class="ivb-li">対象は認められたリストのファンドだけ：長期・分散・低コスト。</div><div class="ivb-li">毎月の定期的な積立向け。</div>');
          st.paint(a, 'qh qt card');
        }, wait: 4000 },
        { line: N.at('q2', 'q3'), say: '<b>成長投資枠</b>では、上場株式や多くのファンドに年 ¥2.4M まで投資できます（リスクの高い一部の種類は対象外）。合わせて<b>年 ¥3.6M</b>までです。', run: function (a) {
          fill(a, 0); st.text(a, 'card', '<div class="hd">成長投資枠</div><div class="ivb-li">株式、ETF、多くのファンド。リスクの高い一部の商品は対象外。</div><div class="ivb-li">同じ年に両方の枠を使える。</div>');
          st.paint(a, Q + ' card');
        }, wait: 4200 },
        { line: N.at('l', 'l1', 'l2'), say: '生涯では、買った金額で <b>¥18M</b> まで入れられ、そのうち成長投資枠は ¥12M まで使えます。利益は<b>無期限</b>で非課税です。', run: function (a) {
          fill(a, 0); st.text(a, 'card', '<div class="hd">生涯の上限</div><div class="ivb-ln"><span>合計（買った金額）</span><b>¥18,000,000</b></div><div class="ivb-ln"><span>うち成長投資枠</span><b>≤ ¥12,000,000</b></div><div class="ivb-li">18歳以上の日本の居住者が対象。</div>');
          st.paint(a, Q + ' card ' + BOX);
        }, wait: 4400 },
        { line: N.at('p', 'p1'), say: '新卒のアオイ（26歳）は、幅広いインデックスファンドに<b>毎月 ¥50,000</b>を投資します。年 ¥600,000、1年に1マス。箱が満杯になるのは<b>30年後</b>です。', run: function (a) {
          fill(a, NCELL, 'aoi'); st.tone(a, 'card', 'green');
          st.text(a, 'card', '<div class="hd">アオイの計画</div><div class="ivb-ln"><span>毎月</span><b>' + yen(AOI_M) + '</b></div><div class="ivb-ln"><span>毎年</span><b>' + yen(AOI_Y) + '</b></div><div class="ivb-ln ivb-on"><span>¥18M を満たす年数</span><b>' + AOI_N + '</b></div><div class="ivb-li">すべてつみたて投資枠の中で。</div>');
          st.paint(a, 'card ' + BOX);
        }, wait: 4400 },
        { line: N.at('p2'), say: 'ヒロ（45歳）は移したい貯金があり、両方の枠をいっぱいに使います。<b>年 ¥3.6M</b>、一度に6マス。箱は<b>5年</b>で満杯になり、これがルール上の最短です。', run: function (a) {
          fill(a, NCELL, 'hiro'); st.tone(a, 'card', 'blue');
          st.text(a, 'card', '<div class="hd">ヒロの計画</div><div class="ivb-ln"><span>毎年</span><b>' + yen(YEAR) + '</b></div><div class="ivb-ln ivb-on"><span>¥18M を満たす年数</span><b>' + HIRO_N + '</b></div><div class="ivb-li">ペースを決めるのは生涯ではなく年間の上限。</div>');
          st.paint(a, 'card ' + BOX);
        }, wait: 4400 },
        { line: N.at('l1'), say: '箱が数えるのは<b>払った金額</b>で、今の価値ではありません。アオイが払い込んだ ¥18M はずっと大きく増えるかもしれず、増えた分は枠を使いません。', run: function (a) {
          fill(a, NCELL, 'aoi'); st.tone(a, 'card', 'green');
          st.text(a, 'card', '<div class="hd">買った金額で数える</div><div class="ivb-li">払い込んだ ¥18M は数十年後にずっと大きな価値になるかもしれない。増えた分も非課税。</div><div class="ivb-li">上限に時価は関係ない。</div>');
          st.paint(a, 'card ' + BOX);
        }, wait: 4200 },
        { line: N.at('s', 's1', 's2'), say: 'アオイが <b>¥600,000</b> で買った分（今は ¥1,000,000）を売ると、¥600,000 分の生涯枠が<b>翌年</b>に戻ります。ただし年間の上限の範囲内です。', run: function (a) {
          fill(a, NCELL - 1, 'aoi'); st.tone(a, 'card', 'amber');
          st.text(a, 'card', '<div class="hd">売ると枠が空く</div><div class="ivb-ln"><span>売却時の価値</span><b>' + yen(SOLD_VAL) + '</b></div><div class="ivb-ln ivb-on"><span>翌年戻る枠（買った金額）</span><b>' + yen(SOLD_COST) + '</b></div><div class="ivb-li">¥400,000 の利益は非課税でした。</div>');
          st.paint(a, 'card ' + BOX); a.flash(st.id('c29'));
        }, wait: 4400 },
        { line: N.at('c', 'c1', 'c2'), say: '実務のポイント：<b>NISA 口座は一度に1つ</b>で、金融機関は年単位で変えられます。まず緊急資金を作り、低コストで幅広いファンドを<b>自動化</b>しましょう。', run: function (a) {
          fill(a, 3, 'aoi'); st.tone(a, 'card', 'gray');
          st.text(a, 'card', '<div class="hd">アオイの最初の月のチェックリスト</div><div class="ivb-li">緊急用の現金はある？</div><div class="ivb-li">つみたて投資枠で低コスト・幅広いファンドを1本。</div><div class="ivb-li">給料日に自動購入。</div><div class="ivb-li">ルールは金融庁の NISA サイトで確認済み。</div>');
          st.paint(a, Q + ' card ' + BOX);
        }, wait: 4400 },
        { line: N.at('k', 'k1'), say: 'NISA は大きな<b>非課税の箱</b>です。近く使わないお金で着実に満たし、変わることもある公式のルールを確認しましょう。', run: function (a) {
          fill(a, NCELL, 'aoi'); st.tone(a, 'card', 'green');
          st.text(a, 'card', '<div class="hd">アオイの計画</div><div class="ivb-ln"><span>毎月</span><b>' + yen(AOI_M) + '</b></div><div class="ivb-ln"><span>毎年</span><b>' + yen(AOI_Y) + '</b></div><div class="ivb-ln ivb-on"><span>¥18M を満たす年数</span><b>' + AOI_N + '</b></div><div class="ivb-li">すべてつみたて投資枠の中で。</div>');
          st.paint(a, Q + ' card moral ' + BOX);
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 11. The Order of Money Decisions ======================= */
  (function () {
    var st = stage('ivb-p2-');
    var PAY = 300000, COST = 220000, SUR = PAY - COST;
    var DEBT = 400000, APR = 15, DEBT_M = DEBT / SUR, INT_Y = DEBT * APR / 100;
    var EF_MONTHS = 6, EF_T = COST * EF_MONTHS, EF_HAVE = 500000, EF_NEED = EF_T - EF_HAVE, EF_PM = 50000, EF_M = Math.ceil(EF_NEED / EF_PM);
    var P2_NISA = SUR - EF_PM, P3 = [['NISA', 50000, 'green'], ['iDeCo', 20000, 'purple'], ['目標資金', 10000, 'amber']];
    var P3SUM = P3.reduce(function (s, p) { return s + p[1]; }, 0), IDECO_SAVE = P3[1][1] * 12 * 0.2;
    if (SUR !== 80000 || DEBT_M !== 5 || INT_Y !== 60000 || EF_T !== 1320000 || EF_NEED !== 820000 || EF_M !== 17 || P2_NISA !== 30000 || P3SUM !== SUR || IDECO_SAVE !== 48000)
      throw new Error('money-order: data drifted');
    var N = notes('money-order', [
      ['t', '# お金の判断の順番'],
      ['t1', 'ケンタ（架空）、32歳、大阪の会社員'],
      ['t2', '- 手取り ¥300,000、生活費 ¥220,000 → 毎月 ¥80,000'],
      ['', ''],
      ['d', '# 1. まず高金利の借金'],
      ['d1', '- 金利15%のカードに ¥400,000：利息は年約 ¥60,000'],
      ['d2', '- ¥80,000 全部 → 借金：5か月で完済'],
      ['', ''],
      ['e', '# 2. 緊急資金'],
      ['e1', '- 目標：生活費6か月分 = ¥1,320,000（手元 ¥500,000）'],
      ['e2', '- 毎月 ¥50,000 → 17か月。その間 ¥30,000 は NISA へ'],
      ['', ''],
      ['i', '# 3. 長期投資'],
      ['i1', '- NISA ¥50,000 · iDeCo ¥20,000 · 目標資金 ¥10,000'],
      ['i2', '- 柔軟さで NISA が先。iDeCo は60歳まで使わないお金だけ'],
      ['', ''],
      ['g', '# 近い目標'],
      ['g1', '- 5年ほど以内に必要：株式ではなく預金'],
      ['', ''],
      ['w', '# 職場では'],
      ['w1', '- 企業型 DC：お金がどこにあるか確認'],
      ['w2', '- 初期設定は元本確保型の商品であることが多い'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 順番は商品選びと同じくらい大切']
    ]);
    /* buckets: [key, label, tone] */
    var B = [['bd', 'カードの借金', 'red'], ['be', '緊急資金', 'blue'], ['bn', 'NISA', 'green'], ['bi', 'iDeCo', 'purple'], ['bg', '目標資金', 'amber']];
    var BX0 = 60, BXS = 84, BY = 200, BH = 140;
    var html = st.I('src', 60, 30, '', { w: 400, cls: 'card gray ivb-card ivb-c' }) +
      B.map(function (b, i) { return bar(st, b[0], BX0 + i * BXS, BY, 60, BH, b[2], b[1]); }).join('') +
      st.I('ph', 60, 118, '', { w: 400, cls: 'ivb-k1-year' }) +
      st.I('card', 490, 40, '', { w: 290, cls: 'card gray ivb-card' }) +
      st.moral('順番は商品選びと同じくらい大切です');
    var PH = ['フェーズ1', 'フェーズ2', 'フェーズ3'];
    var phase = function (a, k) { st.text(a, 'ph', PH.map(function (l, i) { return '<span' + (i === k ? ' class="on"' : '') + '>' + l + '</span>'; }).join('')); };
    var src = function (a, html) { st.text(a, 'src', html); };
    var SRC = '<div class="ivb-big green">' + T('毎月 {v}', { v: yen(SUR) }) + '<small>' + T('手取り {p} − 生活費 {c}', { p: yen(PAY), c: yen(COST) }) + '</small></div>';
    /* bucket fill levels 0..1 and labels */
    var lv = function (a, vals, labels) {
      B.forEach(function (b, i) { setBar(a, st, b[0], labels[i] || '', BH * vals[i]); });
    };
    var BK = B.map(function (b) { return b[0]; }).join(' ');
    var ALL = 'src ph card ' + BK;
    S.push({
      level: 'pro', id: 'money-order', title: 'お金の判断の順番', pillar: '計画', file: 'money-order.md',
      tag: 'ファンドを選ぶ前に、<b>1円ずつをまずどこへ回すか</b>を決めましょう。高い借金、現金のクッション、そして長期投資の順です。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't1', 't2'), say: 'ケンタの手取りは ¥300,000、生活費は ¥220,000 で、<b>毎月 ¥80,000</b> が残ります。同僚は「とにかく NISA を買えば」と言いますが、まずは順番を決めましょう。', run: function (a) {
          src(a, SRC); phase(a, -1); lv(a, [0.4, 0.2, 0, 0, 0], ['¥400k', '¥500k', '', '', '']);
          st.text(a, 'card', '<div class="hd">今のケンタ</div><div class="ivb-ln ivb-bad"><span>金利15%のカードの借金</span><b>' + yen(DEBT) + '</b></div><div class="ivb-ln"><span>貯金</span><b>' + yen(EF_HAVE) + '</b></div><div class="ivb-ln"><span>投資</span><b>¥0</b></div>');
          st.paint(a, ALL);
        }, wait: 4200 },
        { line: N.at('d', 'd1', 'd2'), say: '<b>フェーズ1：</b>金利15%のカードの借金は、年約 ¥60,000 の負担です。返済は<b>確実な15%</b>で、これを安定して上回る投資はありません。¥80,000 を全部回し、5か月で完済します。', run: function (a) {
          src(a, SRC); phase(a, 0); lv(a, [0, 0.2, 0, 0, 0], ['¥0 ✓', '¥500k', '', '', '']);
          st.text(a, 'card', '<div class="hd">フェーズ1 · 1〜5か月目</div><div class="ivb-ln"><span>毎月の返済額</span><b>' + yen(SUR) + '</b></div><div class="ivb-ln ivb-good"><span>完済まで</span><b>' + T('{n}か月', { n: DEBT_M }) + '</b></div><div class="ivb-li">' + T('節約できる利息：年約 {v}。', { v: yen(INT_Y) }) + '</div>');
          st.paint(a, ALL); a.send(st.id('src'), st.id('bd'), '¥80,000');
        }, wait: 4600 },
        { line: N.at('e', 'e1'), say: '次は現金の<b>緊急資金</b>。生活費6か月分の ¥1,320,000 がよくある目安です（3か月分とする人も）。ケンタの手元は ¥500,000 なので、あと ¥820,000 必要です。', run: function (a) {
          src(a, SRC); phase(a, 1); lv(a, [0, 0.38, 0, 0, 0], ['¥0 ✓', '¥500k', '', '', '']);
          st.text(a, 'card', '<div class="hd">緊急資金</div><div class="ivb-ln"><span>6 × ' + yen(COST) + '</span><b>' + yen(EF_T) + '</b></div><div class="ivb-ln"><span>手元</span><b>' + yen(EF_HAVE) + '</b></div><div class="ivb-ln ivb-on"><span>あと必要</span><b>' + yen(EF_NEED) + '</b></div><div class="ivb-li">失業しても、投資を売らずに乗り切れる。</div>');
          st.paint(a, ALL);
        }, wait: 4400 },
        { line: N.at('e2'), say: '<b>フェーズ2：</b>毎月 ¥50,000 をクッションへ。<b>17か月</b>でたまります。その間 ¥30,000 で NISA のつみたてを始め、習慣を早くつくります。', run: function (a) {
          src(a, SRC); phase(a, 1); lv(a, [0, 1, 0.3, 0, 0], ['¥0 ✓', '¥1.32M ✓', '月¥30k', '', '']);
          st.text(a, 'card', '<div class="hd">フェーズ2 · 17か月</div><div class="ivb-ln"><span>緊急資金</span><b>' + yen(EF_PM) + '</b></div><div class="ivb-ln"><span>NISA</span><b>' + yen(P2_NISA) + '</b></div>');
          st.paint(a, ALL); a.send(st.id('src'), st.id('be'), '¥50,000'); a.later(300, function () { a.send(st.id('src'), st.id('bn'), '¥30,000'); });
        }, wait: 4600 },
        { line: N.at('i', 'i1'), say: '<b>フェーズ3：</b>クッションが満杯になりました。ここからは NISA に ¥50,000、iDeCo に ¥20,000、旅行などの近い目標に ¥10,000 です。', run: function (a) {
          src(a, SRC); phase(a, 2); lv(a, [0, 1, 0.5, 0.2, 0.1], ['¥0 ✓', '¥1.32M ✓', '月¥50k', '月¥20k', '月¥10k']);
          st.text(a, 'card', '<div class="hd">フェーズ3 · 23か月目から</div>' + P3.map(function (p) { return '<div class="ivb-ln"><span>' + p[0] + '</span><b>' + yen(p[1]) + '</b></div>'; }).join(''));
          st.paint(a, ALL); a.send(st.id('src'), st.id('bn'), '¥50,000');
        }, wait: 4400 },
        { line: N.at('i2'), say: 'なぜケンタは iDeCo より NISA が先なのでしょう？ NISA のお金は<b>いつでも</b>引き出せます。iDeCo は税金を減らしてくれますが（例の税率で年約 ¥48,000）、<b>60歳までロック</b>されます。', run: function (a) {
          src(a, SRC); phase(a, 2); lv(a, [0, 1, 0.5, 0.2, 0.1], ['¥0 ✓', '¥1.32M ✓', '月¥50k', '月¥20k', '月¥10k']);
          st.text(a, 'card', '<div class="hd">NISA か iDeCo か</div><div class="ivb-li"><b>NISA：</b>運用益は非課税、いつでも引き出せる。</div><div class="ivb-li"><b>iDeCo：</b>今すぐ所得控除、ただし60歳までロック。上限は職業で変わる。</div><div class="ivb-li">両方使う人も多い。iDeCo は確実に使わないお金だけ。</div>');
          st.paint(a, ALL);
        }, wait: 4400 },
        { line: N.at('g', 'g1'), say: '<b>5年</b>ほど以内の目標（結婚式、部屋の頭金）のお金は預金に置きます。期日直前の相場の下落で、計画が台無しになりかねません。', run: function (a) {
          src(a, SRC); phase(a, 2); lv(a, [0, 1, 0.5, 0.2, 0.1], ['¥0 ✓', '¥1.32M ✓', '月¥50k', '月¥20k', '月¥10k']);
          st.text(a, 'card', '<div class="hd">お金を時期に合わせる</div><div class="ivb-ln"><span>5年ほど以内</span><b>預金</b></div><div class="ivb-ln"><span>10年以上</span><b>投資</b></div>');
          st.paint(a, ALL); a.flash(st.id('bg'));
        }, wait: 4000 },
        { line: N.at('w', 'w1', 'w2'), say: 'ケンタの会社には <b>DC（確定拠出年金）</b>があります。一度も見ない人が多く、初期設定は元本確保型の商品であることが多いです。あと28年あるので、彼は配分を見直します。', run: function (a) {
          src(a, SRC); phase(a, 2); lv(a, [0, 1, 0.5, 0.2, 0.1], ['¥0 ✓', '¥1.32M ✓', '月¥50k', '月¥20k', '月¥10k']);
          st.text(a, 'card', '<div class="hd">企業型DC</div><div class="ivb-li">ログインして、掛金で何を買っているか確認。</div><div class="ivb-li">元本確保型の預金は安心に見えるが、数十年でインフレをほとんど上回らないかもしれない。</div><div class="ivb-li">制度のガイドを読むか人事に聞く。これは助言ではない。</div>');
          st.paint(a, ALL);
        }, wait: 4600 },
        { line: N.at('k', 'k1'), say: '高い借金、次にクッション、そして長期投資。近い目標のお金は安全に。<b>順番</b>は商品選びと同じくらい大切です。上限は公式情報で確認しましょう。', run: function (a) {
          src(a, SRC); phase(a, 2); lv(a, [0, 1, 0.5, 0.2, 0.1], ['¥0 ✓', '¥1.32M ✓', '月¥50k', '月¥20k', '月¥10k']);
          st.text(a, 'card', '<div class="hd">フェーズ3 · 23か月目から</div>' + P3.map(function (p) { return '<div class="ivb-ln"><span>' + p[0] + '</span><b>' + yen(p[1]) + '</b></div>'; }).join(''));
          st.paint(a, ALL + ' moral');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 12. Spotting Red Flags in Sales Pitches ======================= */
  (function () {
    var st = stage('ivb-p3-');
    var MON = 3, YR = (Math.pow(1 + MON / 100, 12) - 1) * 100;
    var NAV0 = 10000, EARN = 400, PAYM = 100, YRS = 5, PAYY = PAYM * 12;
    var NAV5 = NAV0 + (EARN - PAYY) * YRS, DIST = PAYY * YRS, OWN = DIST - EARN * YRS;
    var AMT = 3000000, LOAD = 3.3, FEE = 1.98, IDX = 0.1;
    var LOADY = AMT * LOAD / 100, FEEY = AMT * FEE / 100, IDXY = AMT * IDX / 100;
    var FLAGS = [['高いリターンの保証', 'red'], ['圧力：「今日だけ」', 'red'], ['金融庁の登録がない', 'red'],
      ['費用が円で示されない', 'amber'], ['どう稼ぐのか説明できない', 'amber'], ['個人の口座への振込', 'red']];
    var HIT_A = [1, 1, 1, 1, 1, 1], HIT_B = [0, 1, 0, 1, 1, 0];
    var SUMA = HIT_A.reduce(function (s, v) { return s + v; }, 0), SUMB = HIT_B.reduce(function (s, v) { return s + v; }, 0);
    if (YR.toFixed(1) !== '42.6' || NAV5 !== 6000 || DIST !== 6000 || OWN !== 4000 || Math.round(LOADY) !== 99000 || Math.round(FEEY) !== 59400 || Math.round(IDXY) !== 3000 ||
      SUMA !== 6 || SUMB !== 3 || FLAGS.length !== 6) throw new Error('red-flags: data drifted');
    var N = notes('red-flags', [
      ['t', '# 勧誘の危険信号を見抜く'],
      ['t1', 'ユイ（架空、27歳）に1週間で2つの勧誘'],
      ['', ''],
      ['a', '# 勧誘A：SNS のメッセージ'],
      ['a1', '- 「毎月3%保証、自動売買、残り3枠」'],
      ['a2', '- 毎月3% = 年42.6%を保証？ そんな市場は実在しない'],
      ['a3', '- 金融庁の登録を確認。個人口座への振込 = 中止'],
      ['', ''],
      ['b', '# 勧誘B：支店での毎月分配型ファンド'],
      ['b1', '- ¥3,000,000 に販売手数料3.3% + 年1.98%'],
      ['b2', '- 初日に ¥99,000、毎年約 ¥59,400（インデックスファンドなら ¥3,000）'],
      ['b3', '- 1口 ¥10,000 あたり毎月 ¥100 分配、でも稼ぎは年 ¥400'],
      ['b4', '- 5年後：分配 ¥6,000、うち ¥4,000 は自分のお金'],
      ['', ''],
      ['f', '# 6つの危険信号'],
      ['f1', '- 保証 · 圧力 · 未登録'],
      ['f2', '- 隠れた費用 · 稼ぎ方が不明 · 個人口座'],
      ['', ''],
      ['d', '# どうするか'],
      ['d1', '- 1日待つ。費用をすべて円で聞く。登録を確認'],
      ['d2', '- 不安なら消費者ホットライン188へ'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 説明できないものは買わない']
    ]);
    var X0 = 470, XS = 56, YT = 120, YB = 330, VMAX = 12000;
    var px = function (y) { return X0 + y * XS; }, py = function (v) { return YB - v / VMAX * (YB - YT); };
    var navPts = [], totPts = [];
    for (var y = 0; y <= YRS; y++) { navPts.push([px(y), py(NAV0 + (EARN - PAYY) * y)]); totPts.push([px(y), py(NAV0 + EARN * y)]); }
    var html = svg(
      st.W('ax', 'M' + X0 + ' ' + YB + ' L' + px(YRS) + ' ' + YB + ' M' + X0 + ' ' + YB + ' L' + X0 + ' ' + (YT - 10), 'ivb-ax') +
      st.W('nav', path(navPts), 'red ivb-fat') +
      st.W('tot', path(totPts), 'green dashed')) +
      st.I('msg', 40, 40, '<div class="hd">💬 新着メッセージ</div>' +
        '<div class="ivb-note">「ユイさん、こんにちは！ 私たちの AI 自動売買は<b>毎月3%保証</b>。今週は<b>残り3枠</b>だけです。始めるにはコーチの口座に ¥500,000 を振り込んでください！」</div>', { w: 380, cls: 'card purple ivb-card' }) +
      st.I('ya', 40, 200, '', { w: 380, cls: 'card red ivb-card' }) +
      st.I('fund', 40, 40, '<div class="hd">銀行の支店での勧誘B（架空）</div>' +
        '<div class="ivb-ln"><span>投資額</span><b>' + yen(AMT) + '</b></div>' +
        '<div class="ivb-ln ivb-bad"><span>販売手数料 3.3%</span><b>' + yen(LOADY) + '</b></div>' +
        '<div class="ivb-ln ivb-bad"><span>毎年の費用 1.98%</span><b>' + yen(FEEY) + '</b></div>' +
        '<div class="ivb-ln ivb-good"><span>インデックスファンド 0.1%（年）</span><b>' + yen(IDXY) + '</b></div>', { w: 380, cls: 'card amber ivb-card' }) +
      st.I('ch', X0 - 10, 40, '<div class="ivb-cap">¥10,000 で買った1口<small>わかりやすくするため費用は除外</small></div>', { w: 320 }) +
      st.I('lnav', px(YRS) - 120, py(NAV5) + 8, '<span class="ivb-tag red">' + T('基準価額 {v}', { v: yen(NAV5) }) + '</span>', { w: 150, cls: 'ivb-tagbox' }) +
      st.I('ltot', px(YRS) - 160, py(NAV0 + EARN * YRS) - 34, '<span class="ivb-tag green">' + T('価格 + 分配金 {v}', { v: yen(NAV0 + EARN * YRS) }) + '</span>', { w: 190, cls: 'ivb-tagbox' }) +
      st.I('dist', 40, 220, '', { w: 380, cls: 'card red ivb-card' }) +
      FLAGS.map(function (f, i) {
        return st.I('f' + i, 40 + (i % 2) * 200, 60 + Math.floor(i / 2) * 64, '<b>' + f[0] + '</b>', { w: 190, h: 54, cls: 'ivb-tile gray' });
      }).join('') +
      st.I('fh', 40, 24, '<div class="ivb-cap">6つの危険信号</div>', { w: 390 }) +
      st.I('score', 40, 262, '', { w: 390, cls: 'ivb-tagbox' }) +
      st.I('todo', 470, 60, '<div class="hd">ユイの行動</div>' +
        '<div class="ivb-li"><b>1日待つ。</b>本物のチャンスは一晩寝ても消えない。</div>' +
        '<div class="ivb-li"><b>すべての費用を円で</b>、書面で聞く。</div>' +
        '<div class="ivb-li"><b>金融庁の登録業者一覧</b>で確認する。</div>' +
        '<div class="ivb-li"><b>不安、またはもう払ってしまった？</b> 消費者ホットラインは <b>188</b>。</div>', { w: 310, cls: 'card green ivb-card' }) +
      st.moral('どう稼ぐのか説明できないなら、買わないこと');
    var F = FLAGS.map(function (f, i) { return 'f' + i; }).join(' ');
    var flags = function (a, hits) {
      FLAGS.forEach(function (f, i) { st.tone(a, 'f' + i, hits && hits[i] ? f[1] : 'gray'); });
    };
    S.push({
      level: 'pro', id: 'red-flags', title: '勧誘の危険信号を見抜く', pillar: '身を守る', file: 'red-flags.md',
      tag: '詐欺と高コスト商品には共通の警告サインがあります。<b>信じる前に確認</b>することを学びましょう。教育目的で、助言ではありません。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't1', 'a', 'a1'), say: 'ユイに親しげなメッセージが届きます。AI 自動売買で<b>毎月3%保証</b>、残り3枠、コーチの口座に振り込んで、と。', run: function (a) {
          flags(a, null); st.paint(a, 'msg');
        }, wait: 3800 },
        { line: N.at('a2'), say: '毎月3%は複利で<b>年42.6%</b>、しかも「保証」。実際の市場は上下します。正直な人が、リスクなしの高いリターンを約束することはできません。', run: function (a) {
          st.text(a, 'ya', '<div class="hd">計算してみる</div><div class="ivb-ln ivb-bad"><span>毎月3%を12か月</span><b>+' + YR.toFixed(1) + '%（年）</b></div><div class="ivb-li">「保証」と「高いリターン」の組み合わせは、最も大きな警報。</div>');
          st.paint(a, 'msg ya');
        }, wait: 4000 },
        { line: N.at('a3'), say: '日本では、投資を販売する会社は<b>金融庁への登録</b>が必要で、その一覧が公表されています。<b>個人の口座</b>への振込は、すぐにやめる理由になります。', run: function (a) {
          st.text(a, 'ya', '<div class="hd">確認して、やめる</div><div class="ivb-li">金融庁の登録業者一覧で会社名を検索。</div><div class="ivb-li">個人名義の銀行口座への振込：<b>中止</b>。</div><div class="ivb-li">圧力（「残り3枠」）は、確認させないためにある。</div>');
          st.paint(a, 'msg ya');
        }, wait: 4200 },
        { line: N.at('b', 'b1', 'b2'), say: '勧誘Bは合法ですが高コストです。<b>販売手数料3.3%</b>、毎年1.98%のファンドで、¥3,000,000 なら初日に ¥99,000、毎年約 ¥59,400 かかります。', run: function (a) {
          st.paint(a, 'fund');
        }, wait: 4200 },
        { line: N.at('b3'), say: '1口あたり毎月 ¥100 の分配があり、収入のように感じます。でもファンドの稼ぎは1口あたり年約 ¥400 なのに、<b>¥1,200</b> を払い出しています。', run: function (a) {
          st.text(a, 'dist', '<div class="hd">¥10,000 の1口あたり、毎年</div><div class="ivb-ln ivb-good"><span>稼ぎ</span><b>' + yen(EARN) + '</b></div><div class="ivb-ln ivb-bad"><span>分配（¥100 × 12）</span><b>' + yen(PAYY) + '</b></div><div class="ivb-li">差は<b>自分のお金</b>から出ていて、基準価額が下がる。</div>');
          st.paint(a, 'fund dist ch', 'ax nav');
        }, wait: 4200 },
        { line: N.at('b4'), say: '5年後：分配は ¥6,000、でも<b>そのうち ¥4,000 は彼女自身のお金</b>の払い戻しでした（元本払戻金）。基準価額は ¥6,000 に下がっています。', run: function (a) {
          st.text(a, 'dist', '<div class="hd">5年後</div><div class="ivb-ln"><span>分配金の合計</span><b>' + yen(DIST) + '</b></div><div class="ivb-ln ivb-bad"><span>うち自分のお金</span><b>' + yen(OWN) + '</b></div><div class="ivb-ln"><span>現在の基準価額</span><b>' + yen(NAV5) + '</b></div><div class="ivb-li">分配金は利益ではない。ファンドの本当のリターンを確認しよう。</div>');
          st.paint(a, 'fund dist ch lnav ltot', 'ax nav tot');
        }, wait: 4600 },
        { line: N.at('f', 'f1', 'f2'), say: 'よくある6つの危険信号です。勧誘Aは<b>6つすべて</b>に当てはまります。勧誘Bは合法ですが、売り込みの圧力、円で示されない費用、説明できない商品の3つが当てはまります。', run: function (a) {
          flags(a, HIT_A);
          st.text(a, 'score', '<span class="ivb-tag red">' + T('勧誘A：6つ中 <b>{a}</b> · 勧誘B：6つ中 <b>{b}</b>', { a: SUMA, b: SUMB }) + '</span>');
          st.paint(a, 'fh score ' + F);
          a.later(1600, function () { flags(a, HIT_B); });
        }, wait: 4600 },
        { line: N.at('d', 'd1', 'd2'), say: 'ユイの習慣：<b>1日待つ</b>、すべての費用を円で聞く、金融庁の登録を確認する。不安なとき、またはもうお金を払ってしまったときは、消費者ホットライン <b>188</b> に電話します。', run: function (a) {
          flags(a, HIT_B);
          st.text(a, 'score', '<span class="ivb-tag red">' + T('勧誘A：6つ中 <b>{a}</b> · 勧誘B：6つ中 <b>{b}</b>', { a: SUMA, b: SUMB }) + '</span>');
          st.paint(a, 'fh score todo ' + F);
        }, wait: 4400 },
        { line: N.at('k', 'k1'), say: 'いちばん簡単なテスト：商品がどう稼ぎ、いくらかかるのかを<b>説明できない</b>なら、買わないことです。', run: function (a) {
          flags(a, HIT_A);
          st.text(a, 'score', '<span class="ivb-tag red">' + T('勧誘A：6つ中 <b>{a}</b> · 勧誘B：6つ中 <b>{b}</b>', { a: SUMA, b: SUMB }) + '</span>');
          st.paint(a, 'fh score todo moral ' + F);
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nisa-plan': {
      facts: [['つみたて投資枠', '年 ¥1.2M。金融庁の長期向け基準を満たすファンドだけ（2026年時点）'],
        ['成長投資枠', '年 ¥2.4M。株式と多くのファンド、一部除外あり'],
        ['生涯投資枠', '買った金額で ¥18M、うち成長投資枠は ¥12M まで'],
        ['枠の再利用', '売ると、買った金額の分だけ翌年から枠が空く']],
      pitfalls: ['近く使うお金を NISA に入れ、悪いタイミングで売る。',
        '「非課税」だからと、高コストやリスクの高すぎる商品で成長投資枠を埋める。',
        'NISA の損失は課税される利益と相殺できないことを忘れる。'],
      uses: ['新社会人が、働き始めて最初の数か月で毎月のつみたてを設定する。',
        '預金を持つ人が、年間の上限の範囲でどのくらいの速さで移すかを計画する。'],
      interview: [{ q: 'NISA の生涯上限が買った金額で数えられることは、なぜ重要なのですか？', a: '値上がり分が枠を使わないからです。払い込めるのは最大 ¥18M ですが、価値はそれを超えて増えても非課税のままです。売って空くのは買った金額の分だけで、翌年からです。' }]
    },
    'money-order': {
      facts: [['緊急資金', '失業や想定外の出費に備える現金。多くは生活費の3〜6か月分'],
        ['リボ払い', 'カードの返済を分けて払う方式で、金利が高い。15%前後が多い'],
        ['企業型DC', '会社の確定拠出年金。運用商品は自分で選ぶ'],
        ['元本確保型の商品', '円では減らない預金や保険の商品。ただしほとんど増えない']],
      pitfalls: ['高金利のカードの借金を抱えたまま投資する。',
        '「もっと増えるから」と緊急資金を株式に入れる。',
        '入社後、会社の DC の配分を一度も確認しない。'],
      uses: ['初めてのボーナスのあと、1枚のお金の計画を作る。',
        'カードの残高の返済が NISA より先である理由を、後輩に説明する。'],
      interview: [{ q: 'なぜ投資の前に金利15%のカードの残高を返すのですか？', a: '返済すれば、利息の節約という形で確実に15%のリターンが得られます。ふつうの投資でそれを安定して稼げるものはなく、相場が下がっても借金の返済は続きます。' }]
    },
    'red-flags': {
      facts: [['金融庁の登録業者一覧', '金融庁は、投資の販売を許可された会社を公表している'],
        ['元本払戻金 / 特別分配金', '利益ではなく、自分のお金の払い戻しにあたる分配金'],
        ['毎月分配型ファンド', '毎月分配するファンド。分配が稼ぎを上回ることがある'],
        ['188', '日本の消費者ホットライン。地域の消費生活センターにつながる']],
      pitfalls: ['友人やインフルエンサーからの話だからと信じる。',
        '費用を引いたトータルリターンではなく、分配金の大きさでファンドを判断する。',
        '怪しいサービスからの引き出しを「解除」するために、さらにお金を送る。'],
      uses: ['親戚がセミナーですすめられた商品を一緒に確認する。',
        '決める前に、10年間の費用の合計を円で販売員に聞く。'],
      interview: [{ q: 'あるファンドが年10%の分配をしています。リターンは10%ですか？', a: 'そうとは限りません。ファンドの稼ぎが分配より少なければ、分配の一部は自分のお金の払い戻しで、基準価額が下がります。費用を引いたトータルリターン、つまり価格の変化と分配金の合計を見ましょう。' }]
    }
  });
})();
