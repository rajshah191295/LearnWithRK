/* Personal Finance Basics track: Intermediate lessons (level 'mid'): compounding, debt, insurance.
 * Stage is 800 x 450 px. Notes panel; steps name their note lines by key (make() throws if one is missing).
 * Every step paints its full end state (make() + paint(a, k)), so a deep link matches playback.
 * Every class and id starts with pfb- (shared kit CSS in core.css, level visuals in intermediate.css).
 * People, companies and figures are fictional examples. Rates are example rates, not forecasts.
 * General education, not financial advice; for insurance rules check the official source. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + Math.abs(Math.round(n)).toLocaleString('en-US'); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var check = function (ok, id) { if (!ok) throw new Error(id + ': data drifted'); };
  var moral = function (id, html) { return I(id, 0, 398, '<span>' + html + '</span>', { w: 800, cls: 'moral hidden' }); };
  var row = function (id, label, t) {
    return '<div class="pfb-row"><span>' + label + '</span><div class="pfb-track"><i class="pfb-fill ' + t + '" id="' + id + '"></i>' +
      '<em class="pfb-mark hidden" id="' + id + '-m"></em></div><b id="' + id + '-v"></b></div>';
  };
  var field = function (label, val, id) { return '<div class="field"><i>' + label + '</i><b' + (id ? ' id="' + id + '"' : '') + '>' + val + '</b></div>'; };
  /* L: { level, id, title, pillar, tag, notes: [[key, line]], html, show: { itemId: fromStep | [from, to) }, paint(a, k), steps: [[keys, say, wait]] } */
  var make = function (L) {
    var keys = L.notes.map(function (n) { return n[0]; });
    var at = function (ks) {
      return ks.map(function (k) { var i = keys.indexOf(k); if (i < 0) throw new Error(L.id + ': no note ' + k); return i; });
    };
    var items = Object.keys(L.show);
    return {
      level: L.level, id: L.id, title: L.title, pillar: L.pillar, file: L.id + '.md', tag: L.tag,
      code: L.notes.map(function (n) { return n[1]; }).join('\n'),
      html: L.html,
      steps: L.steps.map(function (st, k) {
        var step = { say: st[1], wait: st[2] || 3600, run: function (a) {
          var on = [], off = [];
          items.forEach(function (id) {
            var r = [].concat(L.show[id]);
            (k >= r[0] && (r.length < 2 || k < r[1]) ? on : off).push(id);
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          if (L.paint) L.paint(a, k);
        } };
        if (st[0] && st[0].length) step.line = at(st[0]);
        return step;
      })
    };
  };
  var S = [];

  /* ======================= 4. Interest and Compounding ======================= */
  var CI = { monthly: 30000, years: 20, rates: [0, 0.03, 0.05], lump: 1000000, lateYears: 10, maxV: 13000000 };
  var fv = function (P, annual, n) { var r = annual / 12; return r ? P * (Math.pow(1 + r, n) - 1) / r : P * n; };
  var ciEnd = CI.rates.map(function (r) { return Math.round(fv(CI.monthly, r, CI.years * 12)); });
  var ciGrowth = ciEnd[2] - ciEnd[0], ciLate = Math.round(fv(CI.monthly, CI.rates[2], CI.lateYears * 12));
  var ciY1 = CI.lump * CI.rates[2], ciY2 = (CI.lump + ciY1) * CI.rates[2], ci72 = 72 / (CI.rates[2] * 100);
  check(ciEnd[0] === 7200000 && ciEnd[1] === 9849060 && ciEnd[2] === 12331010 && ciGrowth === 5131010 && ciLate === 4658468 &&
    ciY1 === 50000 && ciY2 === 52500 && ci72 === 14.4, 'pf-compound');
  var CX0 = 50, CX1 = 450, CY0 = 270, CY1 = 20;
  var cx = function (yr) { return CX0 + (CX1 - CX0) * yr / CI.years; };
  var cy = function (v) { return CY0 - (CY0 - CY1) * v / CI.maxV; };
  var ciPath = function (r, years, offset) {
    var d = '';
    for (var y = 0; y <= years; y++) d += (y ? ' L' : 'M') + cx(y + offset).toFixed(1) + ' ' + cy(fv(CI.monthly, r, y * 12)).toFixed(1);
    return d;
  };
  var ciSvg = '<svg viewBox="0 0 470 300" width="470" height="300" aria-hidden="true">' +
    [0, 5000000, 10000000].map(function (v) { return '<line class="pfb-gridl" x1="' + CX0 + '" x2="' + CX1 + '" y1="' + cy(v) + '" y2="' + cy(v) + '"/><text class="pfb-axt" x="' + (CX0 - 6) + '" y="' + (cy(v) + 4) + '" text-anchor="end">¥' + (v / 1000000) + 'M</text>'; }).join('') +
    [0, 5, 10, 15, 20].map(function (y) { return '<text class="pfb-axt" x="' + cx(y) + '" y="' + (CY0 + 18) + '" text-anchor="middle">' + y + '</text>'; }).join('') +
    '<path id="pfb-ci-p0" class="pfb-path gray" pathLength="1" d="' + ciPath(0, 20, 0) + '"/>' +
    '<path id="pfb-ci-p1" class="pfb-path blue" pathLength="1" d="' + ciPath(CI.rates[1], 20, 0) + '"/>' +
    '<path id="pfb-ci-p2" class="pfb-path green" pathLength="1" d="' + ciPath(CI.rates[2], 20, 0) + '"/>' +
    '<path id="pfb-ci-p3" class="pfb-path amber pfb-dash" pathLength="1" d="' + ciPath(CI.rates[2], CI.lateYears, CI.lateYears) + '"/>' +
    '<line id="pfb-ci-gap" class="pfb-gapl" x1="' + (cx(20) + 8) + '" x2="' + (cx(20) + 8) + '" y1="' + cy(ciEnd[2]) + '" y2="' + cy(ciEnd[0]) + '"/>' +
    '</svg>';
  S.push(make({
    level: 'mid', id: 'pf-compound', title: '利息と複利', pillar: '増やす',
    tag: '利息が利息を生む: 1回ごとの金額より<b>時間</b>が大事な理由。',
    notes: [
      ['h1', '# 複利'],
      ['def', '利息が元本に加わり、その利息にも利息がつく'],
      ['simple', '- 単利: 元本だけに利息がつく'],
      ['comp', '- 複利: 元本 + これまでの利息に利息がつく'],
      ['', ''],
      ['h2', '# 毎月の計画'],
      ['plan', '- 月¥30,000を20年間'],
      ['r0', '- 0%: 払った分が戻るだけ'],
      ['r3', '- 年3%: 約3分の1増える'],
      ['r5', '- 年5%: 増えた分が大きな割合に'],
      ['', ''],
      ['h3', '# 時間がてこになる'],
      ['late', '- 10年遅く始めると: 最後の額はずっと少ない'],
      ['', ''],
      ['h4', '# 72の法則'],
      ['r72', '- 72 ÷ 年利 ≈ 2倍になる年数'],
      ['', ''],
      ['h5', '# 注意点'],
      ['risk', '- 投資のリターンは保証されない'],
      ['infl', '- 何も生まないお金はインフレで目減りする']
    ],
    html:
      I('pfb-ci-chart', 16, 40, ciSvg + '<span class="pfb-axn">年</span>', { w: 470, h: 300, cls: 'hidden' }) +
      I('pfb-ci-ex', 510, 44, '<div class="hd">¥1,000,000を年5%で</div>' +
        '<div class="field" id="pfb-ci-y1"><i>1年目</i><b>+' + yen(ciY1) + '</b></div>' +
        '<div class="field" id="pfb-ci-y2"><i>2年目</i><b>+' + yen(ciY2) + '</b></div>' +
        '<div class="pfb-sm" id="pfb-ci-y3">2年目は1年目の' + yen(ciY1) + ' にも利息がつきます。</div>', { w: 270, cls: 'card green pfb-card hidden' }) +
      I('pfb-ci-res', 510, 44, '<div class="hd">20年後</div>' +
        '<div class="field" id="pfb-ci-f0"><i>払い込み(0%)</i><b>' + yen(ciEnd[0]) + '</b></div>' +
        '<div class="field" id="pfb-ci-f1"><i>3%のとき</i><b>' + yen(ciEnd[1]) + '</b></div>' +
        '<div class="field" id="pfb-ci-f2"><i>5%のとき</i><b>' + yen(ciEnd[2]) + '</b></div>' +
        '<div class="field" id="pfb-ci-f3"><i>5%で増えた分</i><b>' + yen(ciGrowth) + '</b></div>', { w: 270, cls: 'card blue pfb-card hidden' }) +
      I('pfb-ci-late', 510, 236, '<div class="hd">10年遅く始めると</div><div class="pfb-big amber">' + yen(ciLate) + '</div><div class="pfb-sm">同じ月¥30,000・5%、10年だけ</div>', { w: 270, cls: 'card amber pfb-card hidden' }) +
      I('pfb-ci-72', 510, 236, '<div class="hd">72の法則</div><div class="pfb-eq">72 ÷ 5 = <b>' + ci72 + '</b> 年</div><div class="pfb-sm">年5%でお金が2倍になるおよその期間</div>', { w: 270, cls: 'card purple pfb-card hidden' }) +
      I('pfb-ci-risk', 510, 236, '<div class="hd">現実には</div>リターンは上下し、<b>保証されません</b>。何も生まない現金は<b>インフレ</b>で価値が下がります。', { w: 270, cls: 'card red pfb-card hidden' }) +
      I('pfb-ci-leg', 70, 352, '<div class="pfb-chips"><span class="chip gray">0%</span><span class="chip blue">3%</span><span class="chip green">5%</span><span class="chip amber">5%、10年遅く開始</span></div>', { w: 420, cls: 'hidden' }) +
      moral('pfb-ci-moral', '早く始める: 重い仕事は時間がしてくれる'),
    show: { 'pfb-ci-ex': [0, 2], 'pfb-ci-y2': 1, 'pfb-ci-y3': 1, 'pfb-ci-chart': 2, 'pfb-ci-res': 2, 'pfb-ci-leg': [2, 8], 'pfb-ci-f1': 3, 'pfb-ci-f2': 4, 'pfb-ci-f3': 5, 'pfb-ci-gap': 5,
      'pfb-ci-late': [6, 7], 'pfb-ci-72': [7, 8], 'pfb-ci-risk': 8, 'pfb-ci-moral': 8 },
    paint: function (a, k) {
      ['pfb-ci-p0', 'pfb-ci-p1', 'pfb-ci-p2', 'pfb-ci-p3'].forEach(function (id, i) {
        var on = i === 3 ? k === 6 : k >= 2 + i;
        if (on) a.add(id, 'pfb-drawn'); else a.rm(id, 'pfb-drawn');
      });
      a.rm('pfb-ci-f3', 'pfb-on'); if (k === 5) a.add('pfb-ci-f3', 'pfb-on');
    },
    steps: [
      [['h1', 'def'], '<b>複利</b>: 利息がお金に加わり、その利息にも利息がつきます。¥1,000,000を年5%なら1年目は¥50,000です。', 4000],
      [['simple', 'comp'], '2年目は¥50,000ではなく<b>¥52,500</b>。増えた¥2,500は前年の利息についた利息です。', 3800],
      [['h2', 'plan', 'r0'], '次に計画: <b>月¥30,000を20年間</b>。0%なら払い込んだ¥7,200,000がそのまま残るだけです。', 3800],
      [['r3'], '<b>年3%</b>で毎月複利なら、同じ積立が約¥9,849,060に増えます。', 3600],
      [['r5'], '<b>年5%</b>なら約¥12,331,010。後半の年ほどカーブが上に曲がります。', 3600],
      [['r5'], 'そのうち<b>¥5,131,010が増えた分</b>で、自分では払っていないお金です。大部分は最後の10年に増えます。', 3800],
      [['h3', 'late'], '同じ¥30,000・5%で<b>10年遅く</b>始めると、最後は¥4,658,468にしかなりません。', 3800],
      [['h4', 'r72'], '簡単な確認に<b>72の法則</b>: 72 ÷ 5 = 14.4なので、年5%のお金は約14年で2倍になります。', 3800],
      [['h5', 'risk', 'infl'], 'リターンは<b>保証されず</b>下がることもあり、何も生まない現金はインフレに負けます。早く始めましょう。重い仕事は時間がしてくれます。', 4200]
    ]
  }));

  /* ======================= 5. Debt and the Revolving Trap ======================= */
  var DB = { bal: 300000, apr: 0.15, pays: [10000, 30000], maxM: 40, maxI: 80000 };
  var payoff = function (B, apr, pay) {
    var m = 0, interest = 0;
    while (B > 0 && m < 600) { var i = Math.round(B * apr / 12); interest += i; B += i; B -= Math.min(pay, B); m++; }
    return [m, interest];
  };
  var dbA = payoff(DB.bal, DB.apr, DB.pays[0]), dbB = payoff(DB.bal, DB.apr, DB.pays[1]);
  var dbI1 = DB.bal * DB.apr / 12, dbP1 = DB.pays[0] - dbI1, dbSaved = dbA[1] - dbB[1];
  check(dbA[0] === 38 && dbA[1] === 78356 && dbB[0] === 11 && dbB[1] === 22510 && dbI1 === 3750 && dbP1 === 6250 && dbSaved === 55846, 'pf-debt');
  var DEBTS = [['クレジットカード', 300000, 15], ['店舗ローン', 80000, 9], ['自動車ローン', 900000, 2.5]];
  var dbList = function (id, order) {
    return order.map(function (j, n) { return '<div class="pfb-step" id="' + id + n + '"><i>' + (n + 1) + '</i>' + DEBTS[j][0] + ' · ' + yen(DEBTS[j][1]) + ' · ' + DEBTS[j][2] + '%</div>'; }).join('');
  };
  var dpc = function (v, max) { return (v / max * 100).toFixed(1) + '%'; };
  S.push(make({
    level: 'mid', id: 'pf-debt', title: '借金とリボ払いのわな', pillar: '借金',
    tag: '<b>年15%のカード残高</b>に少額の定額返済だと、なぜ高くつくのか。どの借金から返すべきか。',
    notes: [
      ['h1', '# 借金'],
      ['def', '利息をつけて返す、借りたお金'],
      ['apr', '- 年15%は毎月残高の1.25%'],
      ['', ''],
      ['h2', '# リボ払いのわな'],
      ['rev', '- リボ払い: 毎月少額の定額返済'],
      ['slow', '- 少額の返済は大部分が利息に消える'],
      ['', ''],
      ['h3', '# 多く返せば、払う総額は減る'],
      ['more', '- 返済額を増やすと早く終わり、利息も減る'],
      ['', ''],
      ['h4', '# 借金が複数なら?'],
      ['aval', '- アバランチ: 金利の高い順。総額が一番少ない'],
      ['snow', '- スノーボール: 残高の少ない順。早く達成感'],
      ['', ''],
      ['h5', '# よい借金、悪い借金'],
      ['good', '- 低金利で価値が残る: 無理のない住宅ローン'],
      ['bad', '- 使ってなくなる物に高金利: カードの残高'],
      ['stop', '- 返済中は新しい借金をしない']
    ],
    html:
      I('pfb-db-card', 30, 44, '<div class="pfb-cc"><span>リボ払い</span><b>' + yen(DB.bal) + '</b><small>年15% · 月1.25%</small></div>', { w: 290, cls: 'hidden' }) +
      I('pfb-db-m1', 30, 210, '<div class="hd">月¥10,000で返す1か月目</div>' +
        '<div class="field"><i>利息 1.25%</i><b>' + yen(dbI1) + '</b></div>' +
        '<div class="field"><i>残高が減る分</i><b>' + yen(dbP1) + '</b></div>', { w: 290, cls: 'card red pfb-card hidden' }) +
      I('pfb-db-ord', 30, 210, '<div class="hd" id="pfb-db-oh"></div><div id="pfb-db-oa">' + dbList('pfb-db-a', [0, 1, 2]) + '</div><div id="pfb-db-ob">' + dbList('pfb-db-b', [1, 0, 2]) + '</div>',
        { w: 290, cls: 'card purple pfb-card hidden' }) +
      I('pfb-db-cmp', 350, 44, '<div class="hd">' + yen(DB.bal) + '(年15%)を返済</div>' +
        '<div class="pfb-sm">完済までの月数</div>' + row('pfb-db-ma', '月¥10,000', 'red') + row('pfb-db-mb', '月¥30,000', 'green') +
        '<div class="pfb-sm" style="margin-top:10px">利息の合計</div>' + row('pfb-db-ia', '月¥10,000', 'red') + row('pfb-db-ib', '月¥30,000', 'green'),
        { w: 420, cls: 'card gray pfb-card hidden' }) +
      I('pfb-db-save', 350, 262, '<span class="pfb-tag green">月¥30,000なら利息が' + yen(dbSaved) + ' 減る</span>', { cls: 'hidden' }) +
      I('pfb-db-gb', 350, 262, '<div class="pfb-chips"><span class="chip green">低金利の住宅ローン</span><span class="chip green">低金利の奨学金</span>' +
        '<span class="chip red">カード残高 15%</span><span class="chip red">キャッシング</span></div>', { w: 420, cls: 'hidden' }) +
      I('pfb-db-stop', 350, 320, '<span class="pfb-tag red">残高が¥0になるまでカードは引き出しへ</span>', { cls: 'hidden' }) +
      moral('pfb-db-moral', '高金利の借金から返し、新たに増やさない'),
    show: { 'pfb-db-card': 0, 'pfb-db-m1': [1, 5], 'pfb-db-cmp': 2, 'pfb-db-save': [4, 6], 'pfb-db-ord': 5, 'pfb-db-gb': 6, 'pfb-db-stop': 7, 'pfb-db-moral': 8 },
    paint: function (a, k) {
      var M = [['pfb-db-ma', dbA[0], DB.maxM, 'か月', 2], ['pfb-db-mb', dbB[0], DB.maxM, 'か月', 3], ['pfb-db-ia', dbA[1], DB.maxI, '', 2], ['pfb-db-ib', dbB[1], DB.maxI, '', 3]];
      M.forEach(function (m) {
        var on = k >= m[4];
        a.css(m[0], 'width', on ? dpc(m[1], m[2]) : '0%');
        a.text(m[0] + '-v', on ? (m[3] ? m[1] + m[3] : yen(m[1])) : '');
      });
      var snow = k >= 5 && k % 2 === 0 && k < 7;
      a.text('pfb-db-oh', snow ? 'スノーボール: 残高の少ない順' : 'アバランチ: 金利の高い順');
      if (snow) { a.hide('pfb-db-oa'); a.show('pfb-db-ob'); } else { a.show('pfb-db-oa'); a.hide('pfb-db-ob'); }
    },
    steps: [
      [['h1', 'def', 'apr'], 'レンには年15%で<b>¥300,000</b>のカード残高があります。毎月、残高の1.25%の利息がかかります。', 3600],
      [['h2', 'rev', 'slow'], '毎月¥10,000の定額返済。1か月目は<b>¥3,750</b>が利息なので、残高が減るのは¥6,250だけです。', 4000],
      [['slow'], '月¥10,000だと完済まで<b>38か月</b>、利息は¥78,356。これがリボ払いのわなです。', 3800],
      [['h3', 'more'], '<b>月¥30,000</b>なら11か月で完済し、利息は¥22,510です。', 3600],
      [['more'], '多く返すと<b>¥55,846</b>の節約。増やした分はすべて残高に直接効きます。', 3400],
      [['h4', 'aval'], '借金が複数なら? <b>アバランチ</b>は金利の一番高い15%のカードから返します。総額が一番少なくなります。', 3800],
      [['snow'], '<b>スノーボール</b>は残高の一番少ないものから返し、早く達成感を得ます。総額は増えますが、続けやすい人もいます。', 3800],
      [['h5', 'good', 'bad', 'stop'], '価値が残る低金利の借金と、使ってなくなる物への高金利の借金は別物です。そして返済中は<b>新しい借金をしない</b>こと。', 4000],
      [[], '<b>高金利の借金</b>から返し、新たに増やさない。', 3200]
    ]
  }));

  /* ======================= 6. Insurance: Cover the Big Risks ======================= */
  var IN_Q = { insure: [36, 40], avoid: [248, 40], cash: [36, 200], budget: [248, 200] }; /* quadrant chip homes inside the grid */
  var IN_RISK = [ /* [label, quadrant, step it lands, slot in quadrant] */
    ['風邪で病院へ', 'budget', 1, 0], ['スマホの画面割れ', 'cash', 2, 0], ['自転車で人にけがをさせる', 'insure', 3, 0],
    ['稼ぎ手の死亡、子どもあり', 'insure', 4, 1], ['借金してギャンブル', 'avoid', 5, 0]
  ];
  var IN_BILL = { total: 1000000, copay: 30 };
  var inPay = IN_BILL.total * IN_BILL.copay / 100;
  check(inPay === 300000 && IN_RISK.length === 5, 'pf-insurance');
  var GX = 30, GY = 44;
  S.push(make({
    level: 'mid', id: 'pf-insurance', title: '保険: 大きなリスクに備える', pillar: '保障',
    tag: 'リスクを<b>起こりやすさ</b>と<b>損害の大きさ</b>で分けます。人生が壊れるものに保険を、小さなものは現金で。',
    notes: [
      ['h1', '# 保険'],
      ['def', '小さく確実な費用で、まれで巨大な損失を避ける'],
      ['', ''],
      ['h2', '# リスクを分類する'],
      ['budget', '- よくあって安い: 予算に入れる'],
      ['cash', '- まれで安い: 貯金で払う'],
      ['insure', '- まれでとても高い: 保険をかける'],
      ['avoid', '- よくあって高い: 避けるか減らす'],
      ['', ''],
      ['h3', '# 日本の注意点: 医療'],
      ['pub', '- 公的医療保険: 多くの大人は30%負担'],
      ['cap', '- 高額療養費制度が1か月の負担に上限'],
      ['', ''],
      ['h4', '# 加入する前に'],
      ['have', '- すでにある保障を書き出す: 公的、勤め先'],
      ['gap', '- 足りない部分だけに加入する'],
      ['src', '- 制度は変わる: 公式情報で確認']
    ],
    html:
      I('pfb-in-grid', GX, GY, '<div class="pfb-quad red" id="pfb-in-qi"><b>保険をかける</b></div><div class="pfb-quad amber" id="pfb-in-qa"><b>避ける・減らす</b></div>' +
        '<div class="pfb-quad gray" id="pfb-in-qc"><b>貯金で払う</b></div><div class="pfb-quad blue" id="pfb-in-qb"><b>予算に入れる</b></div>' +
        '<span class="pfb-ax pfb-ax-x">起こりやすさ →</span><span class="pfb-ax pfb-ax-y">損害の大きさ →</span>', { w: 444, h: 340, cls: 'pfb-quads hidden' }) +
      IN_RISK.map(function (r, i) { return I('pfb-in-r' + i, GX + IN_Q[r[1]][0], GY + IN_Q[r[1]][1] + r[3] * 44, r[0], { w: 180, cls: 'pfb-risk hidden' }); }).join('') +
      I('pfb-in-why', 500, 44, '<div class="hd" id="pfb-in-wh"></div><div id="pfb-in-wt"></div>', { w: 280, cls: 'card gray pfb-card hidden' }) +
      I('pfb-in-jp', 490, 44, '<div class="hd">医療費' + yen(IN_BILL.total) + '</div>' +
        row('pfb-in-b0', '総額', 'gray') + row('pfb-in-b1', '30%負担', 'amber') + row('pfb-in-b2', '月の上限', 'green') +
        '<div class="pfb-sm">上限は所得で決まり、超えた分は払い戻されます。公式情報で確認を。</div>', { w: 290, cls: 'card blue pfb-card pfb-narrow hidden' }) +
      I('pfb-in-have', 500, 44, '<div class="hd">もう保障はある?</div><div class="pfb-chips"><span class="chip blue">公的医療保険</span><span class="chip blue">勤め先の保障</span><span class="chip green">生活防衛資金</span></div>' +
        '<div class="pfb-sm" style="margin-top:8px">個人賠償や定期保険など、まだ足りないものだけを加えます。</div>', { w: 280, cls: 'card green pfb-card hidden' }) +
      moral('pfb-in-moral', '人生が壊れるものに保険を、小さなリスクは現金で'),
    show: { 'pfb-in-grid': 0, 'pfb-in-r0': 1, 'pfb-in-r1': 2, 'pfb-in-r2': 3, 'pfb-in-r3': 4, 'pfb-in-r4': 5, 'pfb-in-why': [0, 6], 'pfb-in-jp': [6, 7], 'pfb-in-have': 7, 'pfb-in-moral': 8 },
    paint: function (a, k) {
      var W = [
        ['保険のしくみ', '小さく<b>確実な</b>保険料を払い、まれで<b>巨大な</b>損失を自分で負わないようにします。'],
        ['よくあって安い', '毎年払うものです。<b>予算</b>に入れましょう。公的保険がすでに大部分を払っています。'],
        ['まれで安い', '困るけれど払える額です。<b>生活防衛資金</b>でまかなえます。小さな保険はたいてい払う額の方が多くなります。'],
        ['まれでとても高い', '他人への損害賠償は巨額になりえます。<b>個人賠償責任保険</b>は安いことが多いです。'],
        ['まれでとても高い', '収入を失った家族には、まとまったお金が必要です。子どもが頼っている年数には<b>定期保険</b>が合います。'],
        ['よくあって高い', 'これを解決する保険はありません。<b>避ける</b>か小さくしましょう。']
      ];
      var w = W[Math.min(k, 5)];
      a.text('pfb-in-wh', w[0]); a.text('pfb-in-wt', w[1]);
      var tones = ['gray', 'blue', 'gray', 'red', 'red', 'amber'];
      a.rm('pfb-in-why', TONES); a.add('pfb-in-why', tones[Math.min(k, 5)]);
      var Q = ['', 'pfb-in-qb', 'pfb-in-qc', 'pfb-in-qi', 'pfb-in-qi', 'pfb-in-qa'];
      a.rm('pfb-in-qi pfb-in-qa pfb-in-qc pfb-in-qb', 'pfb-on');
      if (k >= 1 && k <= 5) a.add(Q[k], 'pfb-on');
      var B = [[IN_BILL.total, yen(IN_BILL.total)], [inPay, yen(inPay)], [inPay * 0.3, '所得による']];
      B.forEach(function (b, i) { a.css('pfb-in-b' + i, 'width', k >= 6 ? (b[0] / IN_BILL.total * 100) + '%' : '0%'); a.text('pfb-in-b' + i + '-v', k >= 6 ? b[1] : ''); });
    },
    steps: [
      [['h1', 'def'], '<b>保険</b>は取引です。今の小さく確実な費用で、まれで巨大な損失に人生を壊されないようにします。リスクを2つの軸で分けましょう。', 4000],
      [['h2', 'budget'], '風邪で病院に行くのは<b>よくあって安い</b>こと。予算に入れ、追加の保険は不要です。', 3600],
      [['cash'], 'スマホの画面割れは<b>まれで安い</b>こと。貯金で払います。小さな保険は払う額の方が多くなりがちです。', 3800],
      [['insure'], '自転車で人にけがをさせて賠償する: <b>まれでとても高い</b>。個人賠償の保険は安く、入る価値があります。', 3800],
      [['insure'], '子どもが小さいうちに家族の稼ぎ手が亡くなる: これも<b>まれでとても高い</b>。その期間には定期保険が合います。', 3800],
      [['avoid'], '借金してのギャンブルは<b>よくあって高い</b>害です。保険では解決できないので、避けましょう。', 3600],
      [['h3', 'pub', 'cap'], '日本の注意点: ¥1,000,000の医療費でも、多くの大人の負担は<b>30%</b>(¥300,000)で、さらに<b>高額療養費制度</b>が所得に応じて1か月の負担に上限を設けます。', 4600],
      [['h4', 'have', 'gap', 'src'], '加入する前に、<b>すでにある保障</b>を書き出します。公的保障、勤め先の保障、貯金。足りない部分だけに加入します。', 4000],
      [[], '<b>人生が壊れる</b>ものに保険を、小さなリスクは現金で。', 3200]
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pf-compound': {
      facts: [
        ['複利', '元本に加わった利息が、次の期間から利息を生む'],
        ['単利', '最初の元本だけにつく利息'],
        ['将来価値', '一連の積立が、ある利率と期間でいくらになるか'],
        ['72の法則', '72 ÷ 年利(%)≈ 2倍になる年数。正確ではない、頭の中での簡単な確認'],
        ['実質リターン', 'インフレを引いた後のリターン。お金で実際に買えるもの'],
        ['月複利', '毎月利息が加わる: 毎月 年利 ÷ 12']
      ],
      pitfalls: [
        '例の利率を約束と思う: 投資のリターンは上下する。',
        '「もっといい時期」を待って、複利の年数を失う。',
        '手数料と税金を忘れる。これらも複利で不利に働く。',
        '今の現金と20年後のお金を比べるとき、インフレを無視する。'
      ],
      uses: [
        '毎月の積立が老後までにいくらになりうるか見積もる。',
        '高金利の借金がなぜ速く増えるかを知る: 複利は逆向きにも働く。',
        '「少なくても今始める」と「多くても後で始める」を比べる。'
      ],
      interview: [
        { q: '5%の線が上に曲がるのはなぜ?', a: '毎年の利息が残高に加わり、後の年ほど大きな元本に利息がつくからです。増えた分がさらに増えます。' },
        { q: '年6%のお金が2倍になるのは何年後?', a: '72の法則で約12年です(72 ÷ 6)。' },
        { q: '初心者が自分で決められる2つのことは?', a: 'いつ始めるかと、毎月いくら入れるかです。リターンそのものは決められません。' }
      ]
    },
    'pf-debt': {
      facts: [
        ['年利(APR)', 'ローンやカード残高にかかる年間の金利'],
        ['リボ払い', 'カード残高を毎月定額で返す方法(リボ払い)。残高が何年も残ることがある'],
        ['元本', '借りた金額。利息は含まない'],
        ['アバランチ方式', 'すべての借金の最低額を払い、余分なお金はすべて金利の一番高いものへ'],
        ['スノーボール方式', 'すべての借金の最低額を払い、余分なお金はすべて残高の一番少ないものへ'],
        ['キャッシング', 'カードで現金を借りること。たいてい初日から高金利']
      ],
      pitfalls: [
        '月々の返済額だけを見て、月数や利息の合計を見ない。',
        'カードを完済した後、また新しい買い物に使う。',
        '15%のカード残高があるのに、0%で貯金している。',
        '返済額は低いが期間が長く総額の高い新しいローンに借り換える。'
      ],
      uses: [
        '毎月いくら多く返すかを決め、月数と利息への効果を見る。',
        '複数の借金をアバランチかスノーボールで順番づける。',
        'リボ払いの明細で、返済のうちどれだけが利息かを確かめる。'
      ],
      interview: [
        { q: '15%のカードを返すことが15%のリターンと同じなのはなぜ?', a: '返した1円ごとに、年15%の利息がかからなくなります。投資のリターンと違い、この節約は確実です。' },
        { q: 'スノーボール方式の方がよいのはどんなとき?', a: 'やる気が問題のときです。計算上はアバランチの方が安くても、早い達成感で続けられる人がいます。' },
        { q: 'リボ払いが危ないのはなぜ?', a: '定額の返済は少なく感じますが、その大部分が利息のことがあり、残高はゆっくりしか減らず、新しい買い物で増えていきます。' }
      ]
    },
    'pf-insurance': {
      facts: [
        ['保険料', '保険のために毎月または毎年払うお金'],
        ['リスクマトリクス', '起こりやすさと損害の大きさでリスクを分け、予算・貯金・保険・回避を決める'],
        ['定期保険', '決まった期間内に被保険者が亡くなるとまとまったお金が出る。貯蓄部分はない'],
        ['個人賠償責任保険', '自転車事故の後など、他人に払う賠償金を支払う'],
        ['自己負担', '医療費のうち自分で払う分。日本では多くの現役世代は30%'],
        ['高額療養費制度', '高額療養費制度: 所得に応じて1か月の医療費の負担に上限を設ける。最新の上限は公式情報で確認']
      ],
      pitfalls: [
        '安いリスクに小さな保険をたくさんかけ、賠償のような大きなリスクは無保険のまま。',
        '公的保障や勤め先の保障を忘れ、同じリスクに二重に払う。',
        '費用を比べずに、保険と貯蓄を1つの商品にまとめる。',
        '結婚・出産・住宅購入など、生活が変わっても保障を見直さない。'
      ],
      uses: [
        '年に1回と大きな出来事の後に保険を見直す。',
        'スマホや家電の延長保証に価値があるか判断する。',
        '子どもが収入に頼る期間の生命保険を選ぶ。'
      ],
      interview: [
        { q: 'スマホの画面割れに保険をかけないのはなぜ?', a: '貯金で払える額だからです。長い目で見ると、小さな保険はたいてい払う額の方が多くなります。' },
        { q: '保険をかける価値があるのはどんなリスク?', a: '他人への高額な賠償や家族の収入の喪失など、自分では到底払えない額になる、まれな出来事です。' },
        { q: '日本でまず公的保険を確かめるのはなぜ?', a: '公的医療保険と月の上限で医療費の大部分がすでにカバーされるので、民間の追加保障は少しでよいか不要かもしれません。' }
      ]
    }
  });
})();
