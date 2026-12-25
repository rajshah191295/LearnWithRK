/* Working in Japan as an Engineer track: Advanced lessons (level 'adv'):
 * changing jobs without visa trouble, comparing offers per hour and per risk, Japanese at work (emails and keigo).
 * Stage is 800 x 450 px; NOTES panel lines are found by key with `at`. Every step paints its full end state.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Visa and labour rules: general education as of 2026,
 * not legal advice; check the Immigration Services Agency and your city hall. CSS: core.css (wj-) + advanced.css (wj3-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="wj-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral wj-moral hidden' }); };
  /* notes rows are [key, text]; at('key', ...) returns their line indexes */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': missing note key ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add(k, c); else a.rm(k, c); }); };
  /* grow a bar segment to w px (from 0 during playback) */
  var grow = function (a, id, w) { a.css(id, 'width', '0px'); a.later(80, function () { a.css(id, 'width', w + 'px'); }); };

  var S = [];

  /* ======================= 7. Changing jobs without visa trouble ======================= */
  var jN = notes('wij-job-change', [
    ['h1', '# きちんと退職する'],
    ['r1', '- 法律: 期間の定めのない契約は申し入れから2週間で終了'],
    ['r2', '- 就業規則は1か月前が多い: できれば従う'],
    ['r3', '- 引き継ぎをし、残りの有給休暇を使う'],
    ['', ''],
    ['h2', '# 出入国在留管理庁'],
    ['i1', '- 14日以内に届出(契約終了・新しい契約)'],
    ['i2', '- 新しい仕事が在留資格に合っていること'],
    ['i3', '- 任意: 就労資格証明書'],
    ['', ''],
    ['h3', '# 転職の間'],
    ['g1', '- 市区町村役場で国民健康保険と国民年金に加入'],
    ['g2', '- 住民税: 自分で払う場合がある(普通徴収)'],
    ['g3', '- 3か月以上その活動をしないと在留資格に影響しうる'],
    ['', ''],
    ['h4', '# ポイント'],
    ['t1', '- 退職を申し出る前に手続きを計画する']
  ]);
  var J_LEGAL = 14, J_RULE = 30, J_LEAVE = 8, J_START = 41, J_REPORT = 14;
  var J_GAP = J_START - J_RULE - 1, J_END_BY = J_RULE + J_REPORT, J_NEW_BY = J_START + J_REPORT, J_AXIS = 60;
  if (J_GAP !== 10 || J_END_BY !== 44 || J_NEW_BY !== 55 || J_NEW_BY > J_AXIS || J_GAP >= 90) throw new Error('wij-job-change: data');
  var J_PX = 12, J_X0 = 40;
  var jx = function (d) { return J_X0 + d * J_PX; };
  var J_MARKS = [[0, '退職の申し出'], [J_LEGAL, '法律上の終了'], [J_RULE, '最終日'], [J_START, '新しい仕事'], [J_NEW_BY, '届出 2']];
  var J_COLS = [
    ['Hoshi Cloud(前職)', 'gray', ['0日目: 退職の申し出', f('法律上: {0}日目に終了可', J_LEGAL), f('就業規則: 1か月、最終日 {0}日目', J_RULE), f('引き継ぎ + 有給 {0}日', J_LEAVE), '健康保険証を返す']],
    ['市区町村役場', 'amber', ['国民健康保険 + 国民年金に加入', '住民税: 自分で納付']],
    ['入管', 'blue', [f('{0}日目まで: 契約終了の届出', J_END_BY), f('{0}日目まで: 新しい契約の届出', J_NEW_BY), '仕事が在留資格に合うこと']],
    ['Ame Data(転職先)', 'green', ['内定: データエンジニア ✓ 技人国に該当', f('{0}日目: 初出社', J_START), '任意: 就労資格証明書']]
  ];
  var J_CX = [20, 284, 456, 628], J_CW = [250, 160, 160, 152];
  var J_LINES = [];
  J_COLS.forEach(function (c, k) { c[2].forEach(function (t, j) { J_LINES.push('wj3-jl' + k + j); }); });
  var J_MK = ids('wj3-jm', J_MARKS.length);
  var J_ALL = J_LINES.concat(J_MK, ['wj3-jaxis', 'wj3-jgap', 'wj3-jtok', 'wj3-jc0', 'wj3-jc1', 'wj3-jc2', 'wj3-jc3', 'wj3-jrisk', 'wj3-jmoral']);
  var J_BASE = 'wj3-jaxis wj3-jtok wj3-jc0 wj3-jc1 wj3-jc2 wj3-jc3';
  var jLines = function (on) { return on.map(function (p) { return 'wj3-jl' + p; }).join(' '); };
  var jMarks = function (n) { return J_MK.slice(0, n).join(' '); };
  var jTok = function (a, d) { a.move('wj3-jtok', jx(d) - 45, 12); };
  S.push({
    level: 'adv', id: 'wij-job-change', title: '在留資格で困らない転職', pillar: 'キャリアの転機', file: 'job-change.md',
    tag: '転職では<b>4つの窓口</b>が関わります: 前の会社、市区町村役場、入管、新しい会社です。',
    code: jN.code,
    html:
      I('wj3-jaxis', J_X0, 62, '<div class="wj3-axis" style="width:' + (J_AXIS * J_PX) + 'px"></div>', { w: J_AXIS * J_PX, cls: 'hidden' }) +
      I('wj3-jgap', jx(J_RULE + 1), 56, '<span>' + f('{0}日間の空白', J_GAP) + '</span>', { w: J_GAP * J_PX, cls: 'wj3-gap hidden' }) +
      J_MARKS.map(function (m, k) {
        return I('wj3-jm' + k, jx(m[0]) - 30, 70, '<i></i><b>' + f('{0}日目', m[0]) + '</b><small>' + m[1] + '</small>', { w: 60, cls: 'wj3-mark hidden' });
      }).join('') +
      I('wj3-jtok', jx(0) - 45, 12, '👤 プリヤ', { w: 90, cls: 'wj-tok hidden' }) +
      J_COLS.map(function (c, k) {
        return I('wj3-jc' + k, J_CX[k], 128, hd(c[0]) + c[2].map(function (t, j) { return '<div class="wj-li" id="wj3-jl' + k + j + '">' + t + '</div>'; }).join(''),
          { w: J_CW[k], cls: 'card ' + c[1] + ' hidden' });
      }).join('') +
      I('wj3-jrisk', 20, 352, '空白が長いと危険: 在留資格の活動を3か月以上しないと、在留資格に影響することがあります', { w: 760, cls: 'wj-tag red hidden' }) +
      moral('wj3-jmoral', '退職を申し出る前に手続きを計画する'),
    steps: [
      { line: jN.at('h1', 'r1'), say: f('プリヤさんは Hoshi Cloud から Ame Data へ移ります。0日目に退職を申し出ます。法律上、期間の定めのない契約は申し入れから<b>{0}日</b>で終了できます。', J_LEGAL), run: function (a) {
        paint(a, J_ALL, J_BASE + ' ' + jMarks(2) + ' ' + jLines(['00', '01'])); jTok(a, 0);
      }, wait: 4000 },
      { line: jN.at('r2'), say: f('会社の就業規則は<b>1か月前</b>の申し出を求めています。円満に辞めるためにそれに従い、最終日は{0}日目です。', J_RULE), run: function (a) {
        paint(a, J_ALL, J_BASE + ' ' + jMarks(3) + ' ' + jLines(['00', '01', '02'])); jTok(a, J_RULE);
      }, wait: 3800 },
      { line: jN.at('r3'), say: f('書面で引き継ぎをし、残りの有給休暇<b>{0}日</b>を使い、健康保険証を返します。', J_LEAVE), run: function (a) {
        paint(a, J_ALL, J_BASE + ' ' + jMarks(3) + ' ' + jLines(['00', '01', '02', '03', '04'])); jTok(a, J_RULE);
      }, wait: 4000 },
      { line: jN.at('h2', 'i1'), say: f('入管への届出が必要です: 前の契約が終わってから<b>{0}日</b>以内、つまり{1}日目までです。オンラインでもできます。', J_REPORT, J_END_BY), run: function (a) {
        paint(a, J_ALL, J_BASE + ' ' + jMarks(3) + ' ' + jLines(['00', '01', '02', '03', '04', '20'])); jTok(a, J_RULE);
      }, wait: 4000 },
      { line: jN.at('i2', 'i3'), say: '大事な確認は署名の前です: 新しい仕事が<b>在留資格に合う</b>こと。データエンジニアは該当し、入管の証明書で確かめることもできます。', run: function (a) {
        paint(a, J_ALL, J_BASE + ' ' + jMarks(3) + ' ' + jLines(['00', '01', '02', '03', '04', '20', '22', '30', '32'])); jTok(a, J_RULE);
      }, wait: 4400 },
      { line: jN.at('h3', 'g1'), say: f('転職の間は会社の保険がありません。{0}日間の空白のために、役場で<b>国民健康保険</b>と国民年金に加入します。', J_GAP), run: function (a) {
        paint(a, J_ALL, J_BASE + ' wj3-jgap ' + jMarks(3) + ' ' + jLines(['00', '01', '02', '03', '04', '20', '22', '30', '32', '10'])); jTok(a, J_RULE + 3);
      }, wait: 4200 },
      { line: jN.at('g2'), say: '<b>住民税</b>は給与から引かれていました。新しい会社が引き継ぐまで、自分で払う納付書(普通徴収)が届くことがあります。', run: function (a) {
        paint(a, J_ALL, J_BASE + ' wj3-jgap ' + jMarks(3) + ' ' + jLines(['00', '01', '02', '03', '04', '20', '22', '30', '32', '10', '11'])); jTok(a, J_RULE + 6);
      }, wait: 4000 },
      { line: jN.at('g3'), say: f('{0}日目: Ame Data での初日です。新しい契約の届出は{1}日目までです。長い空白は危険なので短くしましょう。', J_START, J_NEW_BY), run: function (a) {
        paint(a, J_ALL, J_BASE + ' wj3-jgap wj3-jrisk ' + jMarks(5) + ' ' + J_LINES.join(' ')); jTok(a, J_START);
      }, wait: 4400 },
      { line: jN.at('h4', 't1'), say: '4つの窓口、14日の期限が2つ、在留資格の確認が1つ。退職<b>前</b>にリストを作り、各ルールを公式情報で確認しましょう。', run: function (a) {
        paint(a, J_ALL, J_BASE + ' wj3-jgap ' + jMarks(5) + ' ' + J_LINES.join(' ') + ' wj3-jmoral'); jTok(a, J_START);
      }, wait: 3800 }
    ]
  });

  /* ======================= 8. Comparing offers per hour and per risk ======================= */
  var qN = notes('wij-compare-offers', [
    ['h1', '# 2つの内定'],
    ['a1', '- A: 自社開発企業、年収 ¥7.2M'],
    ['b1', '- B: 外資系企業、年収 ¥8.4M'],
    ['', ''],
    ['h2', '# 比べられる形にする'],
    ['n1', '- 固定残業代: その数字に含まれている?'],
    ['n2', '- 賞与: 毎年支給か、業績連動か?'],
    ['n3', '- 株式(RSU)、退職金、手当'],
    ['', ''],
    ['h3', '# 時給で見る'],
    ['p1', '- 総支給 ÷ 実際に働く見込み時間'],
    ['p2', '- 1つの数字ではなく幅で見る'],
    ['', ''],
    ['h4', '# 丁寧に交渉する'],
    ['g1', '- 書面で: 金額と理由を1つずつ'],
    ['g2', '- 日本企業: 等級で交渉の余地が限られる'],
    ['', ''],
    ['h5', '# ポイント'],
    ['t1', '- 見出しではなく、時給とリスクで比べる']
  ]);
  var Q_HOURS = 1920;                                          /* scheduled hours a year: 160 a month */
  var QA = { month: 480000, bonusMonths: 3, otH: 10 };
  QA.hourly = QA.month / 160; QA.otRate = QA.hourly * 1.25;
  QA.head = QA.month * 12 + QA.month * QA.bonusMonths; QA.ot = QA.otRate * QA.otH * 12;
  QA.total = QA.head + QA.ot; QA.hours = Q_HOURS + QA.otH * 12; QA.per = QA.total / QA.hours;
  var QB = { head: 8400000, fixedH: 45, otH: 40, bonusPct: 10 };
  QB.bonus = QB.head * QB.bonusPct / 100; QB.hours = Q_HOURS + QB.otH * 12;
  QB.per = QB.head / QB.hours; QB.perMax = (QB.head + QB.bonus) / QB.hours;
  if (QA.head !== 7200000 || QA.ot !== 450000 || QA.total !== 7650000 || QA.hours !== 2040 || QA.per !== 3750 ||
    QB.hours !== 2400 || QB.per !== 3500 || QB.perMax !== 3850 || QB.otH > QB.fixedH) throw new Error('wij-compare-offers: data');
  var Q_PX = 340 / 9240000;                                    /* px per yen (largest bar: B with bonus) */
  var Q_HPX = 340 / 2400;                                      /* px per hour */
  var man = function (n) { return '¥' + (n / 1000000).toFixed(2) + 'M'; };
  var Q_ALL = ['wj3-qa', 'wj3-qb', 'wj3-qah', 'wj3-qbh', 'wj3-qap', 'wj3-qbp', 'wj3-qneg', 'wj3-qmoral'];
  var qCard = function (id, x, title, sub, toneName, segs) {
    return I(id, x, 16, hd(title) + '<div class="wj-cap">' + sub + '</div><div class="wj-stack">' +
      segs.map(function (s) { return '<i class="wj-seg ' + s[1] + (s[2] ? ' ' + s[2] : '') + '" id="' + s[0] + '"></i>'; }).join('') + '</div>' +
      '<div class="wj-cap" id="' + id + 't"></div><div class="row" id="' + id + 'c"></div>', { w: 370, cls: 'card ' + toneName + ' hidden' });
  };
  /* stage state: n = how far the comparison has gone (0 headline .. 3 extras) */
  var qBars = function (a, n) {
    a.css('wj3-qa0', 'width', (QA.month * 12 * Q_PX).toFixed(1) + 'px');
    a.css('wj3-qa1', 'width', (QA.month * QA.bonusMonths * Q_PX).toFixed(1) + 'px');
    a.css('wj3-qa2', 'width', (n >= 1 ? QA.ot * Q_PX : 0).toFixed(1) + 'px');
    a.css('wj3-qb0', 'width', (QB.head * Q_PX).toFixed(1) + 'px');
    a.css('wj3-qb1', 'width', (n >= 2 ? QB.bonus * Q_PX : 0).toFixed(1) + 'px');
    a.text('wj3-qat', n >= 1 ? f('{0} + 別途支給の残業代 {1} = <b>{2}</b>', man(QA.head), man(QA.ot), man(QA.total)) : f('表示の年収 <b>{0}</b>', man(QA.head)));
    a.text('wj3-qbt', n >= 2 ? f('{0}(固定残業 {1} 時間込み)、賞与 0〜{2}', man(QB.head), QB.fixedH, man(QB.bonus)) :
      n >= 1 ? f('{0} は月 {1} 時間の残業代をすでに含む', man(QB.head), QB.fixedH) : f('表示の年収 <b>{0}</b>', man(QB.head)));
    a.text('wj3-qac', n >= 3 ? '<span class="chip green">退職金制度</span><span class="chip gray">賞与は3年連続支給</span>' : '');
    a.text('wj3-qbc', n >= 3 ? '<span class="chip purple">RSU 株式</span><span class="chip gray">退職金なし</span>' : '');
  };
  var qHours = function (a, on) {
    a.css('wj3-qah0', 'width', (on ? QA.hours * Q_HPX : 0).toFixed(1) + 'px');
    a.css('wj3-qbh0', 'width', (on ? QB.hours * Q_HPX : 0).toFixed(1) + 'px');
  };
  S.push({
    level: 'adv', id: 'wij-compare-offers', title: '内定を時給とリスクで比べる', pillar: '交渉', file: 'offers.md',
    tag: '年収が大きい方が良い内定とは限りません。まず<b>残業・賞与・労働時間</b>をそろえます。',
    code: qN.code,
    html:
      qCard('wj3-qa', 20, '内定 A · Hikari Apps(自社開発)', f('月給 {0} · 賞与 {1} か月 · 残業代は別途', yen(QA.month), QA.bonusMonths), 'green',
        [['wj3-qa0', 'blue'], ['wj3-qa1', 'green'], ['wj3-qa2', 'amber']]) +
      qCard('wj3-qb', 410, '内定 B · Northwind KK(外資系)', f('年収 {0}(固定残業込み)· 賞与目標 {1}%', yen(QB.head), QB.bonusPct), 'purple',
        [['wj3-qb0', 'purple'], ['wj3-qb1', 'gray', 'wj3-dash']]) +
      I('wj3-qah', 20, 206, '<div class="wj-cap">' + f('年間時間: {0} + 月 {1} 時間の残業', Q_HOURS, QA.otH) + '</div><div class="wj-stack"><i class="wj-seg green" id="wj3-qah0"><span>' + f('{0} h', QA.hours) + '</span></i></div>', { w: 370, cls: 'hidden' }) +
      I('wj3-qbh', 410, 206, '<div class="wj-cap">' + f('年間時間: {0} + 月 {1} 時間の残業', Q_HOURS, QB.otH) + '</div><div class="wj-stack"><i class="wj-seg purple" id="wj3-qbh0"><span>' + f('{0} h', QB.hours) + '</span></i></div>', { w: 370, cls: 'hidden' }) +
      I('wj3-qap', 20, 290, '', { w: 370, cls: 'card green wj-big hidden' }) +
      I('wj3-qbp', 410, 290, '', { w: 370, cls: 'card purple wj-big hidden' }) +
      I('wj3-qneg', 20, 206, hd('丁寧な条件交渉(メール)') +
        li('「内定をありがとうございます。ぜひ入社したいと考えています。決済分野での6年の経験を踏まえ、基本給をご検討いただけますでしょうか。」') +
        li('金額1つ、理由1つ、書面で。給与が等級表で決まる会社では余地は小さめ'), { w: 760, cls: 'card blue hidden' }) +
      moral('wj3-qmoral', '見出しではなく、時給とリスクで比べる'),
    steps: [
      { line: qN.at('h1', 'a1', 'b1'), say: f('レナさんには内定が2つあります。数字では B が多く、<b>{0}</b> 対 {1} です。決める前に、同じ形にそろえます。', man(QB.head), man(QA.head)), run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb'); qBars(a, 0); qHours(a, false);
      }, wait: 4000 },
      { line: qN.at('h2', 'n1'), say: f('B の金額には月<b>{0}時間</b>の残業代がすでに含まれます。A は残業代が別途で、月約{1}時間なら年{2}が加わります。', QB.fixedH, QA.otH, man(QA.ot)), run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb'); qBars(a, 1); qHours(a, false);
      }, wait: 4400 },
      { line: qN.at('n2'), say: f('賞与は<b>リスク</b>が違います。A は毎年{0}か月分を支給してきました。B は業績連動で、ゼロから{1}までありえます。', QA.bonusMonths, man(QB.bonus)), run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb'); qBars(a, 2); qHours(a, false);
      }, wait: 4200 },
      { line: qN.at('n3'), say: '次は年収に出てこない部分: B の<b>株式</b>(RSU)、A の<b>退職金</b>制度。どう支払われるか確認しましょう。', run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb'); qBars(a, 3); qHours(a, false);
      }, wait: 4000 },
      { line: qN.at('h3', 'p1'), say: f('次は労働時間です。B のチームは月約{0}時間の残業が見込まれ、年<b>{1}時間</b>、A は{2}時間です。', QB.otH, QB.hours, QA.hours), run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb wj3-qah wj3-qbh'); qBars(a, 3); qHours(a, false);
        a.later(100, function () { qHours(a, true); });
      }, wait: 4200 },
      { line: qN.at('p1'), say: f('時給: A は {0} ÷ {1} = <b>{2}</b>。B は賞与なしで {3} ÷ {4} = <b>{5}</b>。「少ない」内定の方が時給は高いのです。', man(QA.total), QA.hours, yen(QA.per), man(QB.head), QB.hours, yen(QB.per)), run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb wj3-qah wj3-qbh wj3-qap wj3-qbp'); qBars(a, 3); qHours(a, true);
        a.text('wj3-qap', hd('A · 時給') + '<b class="wj-num">' + yen(QA.per) + '</b><small>残業代は時間ごとに支給</small>');
        a.text('wj3-qbp', hd('B · 時給') + '<b class="wj-num">' + yen(QB.per) + '</b><small>賞与なし</small>');
      }, wait: 4800 },
      { line: qN.at('p2'), say: f('賞与が満額なら B は時給<b>{0}</b>。つまり B は {1}〜{0} の幅、A はほぼ確実です。どちらのリスクが合うでしょうか。', yen(QB.perMax), yen(QB.per)), run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb wj3-qah wj3-qbh wj3-qap wj3-qbp'); qBars(a, 3); qHours(a, true);
        a.text('wj3-qap', hd('A · 時給') + '<b class="wj-num">' + yen(QA.per) + '</b><small>ほぼ確実</small>');
        a.text('wj3-qbp', hd('B · 時給') + '<b class="wj-num">' + f('{0}–{1}', yen(QB.per), yen(QB.perMax)) + '</b><small>賞与しだい</small>');
      }, wait: 4600 },
      { line: qN.at('h4', 'g1', 'g2'), say: 'A を選びつつ給与を上げたいなら、<b>書面で</b>伝えます: まずお礼、金額1つ、理由1つ。日本企業は等級表が多く、余地は小さめです。', run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb wj3-qneg'); qBars(a, 3);
      }, wait: 4400 },
      { line: qN.at('h5', 't1'), say: '表示の年収は比較の出発点で、終点ではありません。<b>時給</b>と<b>リスク</b>で比べましょう。', run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb wj3-qah wj3-qbh wj3-qap wj3-qbp wj3-qmoral'); qBars(a, 3); qHours(a, true);
        a.text('wj3-qap', hd('A · 時給') + '<b class="wj-num">' + yen(QA.per) + '</b><small>ほぼ確実</small>');
        a.text('wj3-qbp', hd('B · 時給') + '<b class="wj-num">' + f('{0}–{1}', yen(QB.per), yen(QB.perMax)) + '</b><small>賞与しだい</small>');
      }, wait: 3800 }
    ]
  });

  /* ======================= 9. Japanese at work: emails and keigo ======================= */
  var kN = notes('wij-business-japanese', [
    ['h1', '# 日本語はどれくらい必要?'],
    ['l1', '- 英語中心のチーム: 仕事では少し、生活ではもっと必要'],
    ['l2', '- 多くの日本企業: ビジネスレベル、JLPT N2 以上が多い'],
    ['l3', '- 顧客対応のある SIer: 敬語と読解力が必須'],
    ['', ''],
    ['h2', '# 仕事のメールをブロックごとに'],
    ['e1', '- 宛名: 名前に「さん」か「様」'],
    ['e2', '- 挨拶: 社内は「お疲れ様です」、社外は「お世話になっております」'],
    ['e3', '- 名乗り: 自分が誰かを書く'],
    ['e4', '- 本文: 要点が先、詳細は後'],
    ['e5', '- 結び: よろしくお願いいたします'],
    ['', ''],
    ['h3', '# 敬語をひとことで'],
    ['k1', '- 丁寧語 ていねい · 尊敬語 相手を高める · 謙譲語 自分を低める'],
    ['', ''],
    ['h4', '# ポイント'],
    ['t1', '- まずメールの型を覚える: それで多くをこなせる']
  ]);
  var K_LEVEL = [['英語中心のチーム', '生活の日本語が役立つ', 'green'], ['日本企業', 'ビジネスレベル、N2+ が多い', 'amber'], ['顧客対応の SIer', '敬語と読解力が必須', 'red']];
  /* [label, inside version, outside version] */
  var K_BLOCKS = [
    ['宛名 · 名前', '佐藤さん', '株式会社ツバメ<br>田中様'],
    ['挨拶 · あいさつ', 'お疲れ様です。', 'いつもお世話になっております。'],
    ['名乗り · 自分は誰か', '開発部のアルンです。', 'ホシクラウドのアルンです。'],
    ['本文 · 要点が先', 'ログイン機能のレビューをお願いできますか。金曜までだと助かります。', 'ログイン機能の仕様について、ご確認をお願いいたします。'],
    ['結び · 締め', 'よろしくお願いいたします。', '何卒よろしくお願いいたします。']
  ];
  var K_LADDER = [['尊敬語 · 相手を高める', 'おっしゃる', 'お客様が言う', 'purple'], ['丁寧語 · ていねい', '言います', '私・私たちが言う(中立)', 'blue'], ['謙譲語 · 自分を低める', '申す', '私が言う(へりくだって)', 'amber']];
  if (K_BLOCKS.length !== 5 || K_LADDER.length !== 3) throw new Error('wij-business-japanese: data');
  var K_B = ids('wj3-kb', 5), K_L = ids('wj3-kl', 3), K_V = ids('wj3-kv', 3), K_W = ids('wj3-kw', 3);
  var K_ALL = K_B.concat(K_L, K_V, ['wj3-kmail', 'wj3-kside', 'wj3-kbase', 'wj3-kmoral']);
  var kMail = function (a, n, outside) {
    K_B.forEach(function (id, k) {
      a.text(id, '<span class="wj3-klab">' + K_BLOCKS[k][0] + '</span><span class="wj3-kjp">' + K_BLOCKS[k][outside ? 2 : 1] + '</span>');
      if (k < n) a.show(id); else a.hide(id);
      a.rm(id, 'wj3-knew');
    });
  };
  var kSide = function (a, html) { a.text('wj3-kside', html); };
  S.push({
    level: 'adv', id: 'wij-business-japanese', title: '仕事の日本語: メールと敬語', pillar: '言語', file: 'japanese-at-work.md',
    tag: '日本の仕事のメールには決まった<b>型</b>があります。型と適切な敬語を覚えれば、たいていのメールは書けます。',
    code: kN.code,
    html:
      K_LEVEL.map(function (l, k) { return I('wj3-kv' + k, 20 + k * 260, 16, hd(l[0]) + li(l[1]), { w: 240, cls: 'card ' + l[2] + ' hidden' }); }).join('') +
      I('wj3-kmail', 20, 16, hd('✉ メール · チームリーダー宛て'), { w: 440, h: 370, cls: 'card gray hidden' }) +
      K_BLOCKS.map(function (b, k) { return I('wj3-kb' + k, 34, 46 + k * 70, '', { w: 412, cls: 'wj3-kblock hidden' }); }).join('') +
      I('wj3-kside', 480, 16, '', { w: 300, cls: 'card blue hidden' }) +
      svg(wire('wj3-kw0', 'M 330 160 L 256 84', {}) + wire('wj3-kw1', 'M 500 192 L 554 192', {}) + wire('wj3-kw2', 'M 330 224 L 256 290', {})) +
      I('wj3-kbase', 300, 160, '<b>言う</b><small>to say</small>', { w: 200, h: 64, cls: 'wj-node hidden' }) +
      K_LADDER.map(function (r, k) {
        return I('wj3-kl' + k, k === 1 ? 560 : 40, k === 0 ? 20 : k === 1 ? 160 : 290, hd(r[0]) + '<div class="wj3-kjp">' + r[1] + '</div><small class="wj3-kn">' + r[2] + '</small>', { w: 210, cls: 'card ' + r[3] + ' hidden' });
      }).join('') +
      moral('wj3-kmoral', 'まずメールの型を覚える: それで多くをこなせる'),
    steps: [
      { line: kN.at('h1', 'l1', 'l2', 'l3'), say: '必要な日本語は仕事によります。英語中心のチームなら仕事では少しで足ります。多くの日本企業は<b>ビジネスレベル</b>を求め、顧客対応の仕事には高い敬語力が必要です。', run: function (a) {
        paint(a, K_ALL, K_V.join(' ')); a.rm(K_W, 'drawn');
      }, wait: 4400 },
      { line: kN.at('h2', 'e1'), say: 'アルンさんがリーダーにメールを書きます。仕事のメールは同じ型です。まず<b>宛名</b>: 社内は「さん」、お客様には「様」。', run: function (a) {
        paint(a, K_ALL, 'wj3-kmail wj3-kside'); a.rm(K_W, 'drawn'); kMail(a, 1, false); a.flash('wj3-kb0');
        kSide(a, hd('1 · 宛名') + li('社内: <b>佐藤さん</b>') + li('社外: 会社名、次に<b>田中様</b>'));
      }, wait: 4000 },
      { line: kN.at('e2'), say: '次に<b>挨拶</b>。同僚には「お疲れ様です」、社外の人には「お世話になっております」。', run: function (a) {
        paint(a, K_ALL, 'wj3-kmail wj3-kside'); a.rm(K_W, 'drawn'); kMail(a, 2, false); a.flash('wj3-kb1');
        kSide(a, hd('2 · 挨拶') + li('決まり文句で、雑談ではない') + li('1行で、すぐ次へ'));
      }, wait: 3800 },
      { line: kN.at('e3'), say: '次に部署と名前で<b>名乗ります</b>: 開発部のアルンです。誰からのメールかすぐ分かります。', run: function (a) {
        paint(a, K_ALL, 'wj3-kmail wj3-kside'); a.rm(K_W, 'drawn'); kMail(a, 3, false); a.flash('wj3-kb2');
        kSide(a, hd('3 · 名乗り') + li('部署 + 名前(知り合いでも)') + li('社外: 会社名 + 名前'));
      }, wait: 3600 },
      { line: kN.at('e4'), say: '本文は<b>要点が先</b>: 何を、いつまでに頼むか。経緯や詳細は必要なら後に書きます。', run: function (a) {
        paint(a, K_ALL, 'wj3-kmail wj3-kside'); a.rm(K_W, 'drawn'); kMail(a, 4, false); a.flash('wj3-kb3');
        kSide(a, hd('4 · 本文') + li('依頼と期限を先に') + li('「〜できますか」のような柔らかい形で丁寧に'));
      }, wait: 3800 },
      { line: kN.at('e5'), say: '最後は<b>よろしくお願いいたします</b>。チャットも含め、ほぼすべての仕事のメッセージをこれで締めます。', run: function (a) {
        paint(a, K_ALL, 'wj3-kmail wj3-kside'); a.rm(K_W, 'drawn'); kMail(a, 5, false); a.flash('wj3-kb4');
        kSide(a, hd('5 · 結び') + li('安全で標準的な締め') + li('より丁寧に: 何卒よろしくお願いいたします'));
      }, wait: 3600 },
      { line: kN.at('e1', 'e2', 'e3'), say: 'お客様宛てでは同じ型がより丁寧になります: 会社名と「様」、「お世話になっております」、自社名、よりへりくだった依頼。', run: function (a) {
        paint(a, K_ALL, 'wj3-kmail wj3-kside'); a.rm(K_W, 'drawn'); kMail(a, 5, true); a.add(K_B.join(' '), 'wj3-knew');
        kSide(a, hd('社内 → 社外') + li('同じ5つのブロック') + li('それぞれをより丁寧な言葉に'));
      }, wait: 4400 },
      { line: kN.at('h3', 'k1'), say: '敬語は3種類。<b>尊敬語</b>は相手を高め(おっしゃる)、<b>謙譲語</b>は自分を低め(申す)、<b>丁寧語</b>は単に丁寧(言います)です。', run: function (a) {
        paint(a, K_ALL, 'wj3-kbase ' + K_L.join(' '));
        K_W.forEach(function (id, k) { a.rm(id, 'drawn'); a.later(300 + 400 * k, function () { a.draw(id); }); });
      }, wait: 4600 },
      { line: kN.at('h4', 't1'), say: '初日から完璧な敬語は要りません。5ブロックの型といくつかの決まり文句を覚えれば、日々のメッセージの大半をこなせます。', run: function (a) {
        paint(a, K_ALL, 'wj3-kbase wj3-kmoral ' + K_L.join(' ')); a.draw(K_W);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'wij-job-change': {
      facts: [
        ['2週間', '民法: 期間の定めのない雇用契約は、申し入れから2週間で終了'],
        ['所属機関の届出', '契約の終了・新しい契約の開始から14日以内に入管へ届出'],
        ['就労資格証明書', '就労資格証明書: 新しい仕事が在留資格に合うことを示す任意の証明'],
        ['国民健康保険', '市区町村が運営する国民健康保険。会社の保険に入っていない人向け'],
        ['普通徴収', '住民税を給与天引きでなく自分で納めること']
      ],
      pitfalls: [
        '仕事内容が在留資格に合わない職に署名する。',
        '入管への14日以内の届出2つを忘れる。',
        '健康保険と年金のない空白期間を作る。'
      ],
      uses: [
        '4つの窓口と期限を書いた1枚のチェックリスト。',
        '新しい会社の人事に仕事内容を書面で確認してもらう。'
      ],
      interview: [
        { q: '外国人エンジニアが日本で新しい仕事を受ける前に確認すべきことは?', a: '新しい仕事が在留資格に合うこと。そのうえで14日以内の入管への届出、空白期間の保険と年金、退職の申し出期間を計画します。' }
      ]
    },
    'wij-compare-offers': {
      facts: [
        ['時給', '見込みの総支給を、働く見込み時間で割ったもの'],
        ['固定残業代', '給与に含まれる固定の残業代。対象の時間を確認'],
        ['RSU', '譲渡制限付株式ユニット: 時間をかけて権利が確定する自社株'],
        ['退職金', '退職金。多くの日本企業にあり、多くの外資系にはない'],
        ['等級', '等級: 多くの日本企業は等級表で給与を決める']
      ],
      pitfalls: [
        '固定残業代を確かめずに表示の年収で比べる。',
        '目標賞与を保証されたものとして扱う。',
        '金額も理由も書面にせず電話で交渉する。'
      ],
      uses: [
        '小さな表: 基本給、残業、賞与の幅、時間、時給。',
        '短く丁寧な条件交渉のメール。'
      ],
      interview: [
        { q: '内定 B は年収が高いのに時給は低い。なぜ?', a: '金額に固定残業代が含まれ、チームの労働時間も長いので、給与がより多くの時間に分散されます。保証されない賞与は幅も広げます。' }
      ]
    },
    'wij-business-japanese': {
      facts: [
        ['お疲れ様です', '社内の同僚への標準的な挨拶'],
        ['お世話になっております', '社外のお客様や取引先への標準的な挨拶'],
        ['様', 'お客様や書面で使う丁寧な敬称'],
        ['尊敬語', '相手を高める尊敬の形'],
        ['謙譲語', '自分や自分側を低める謙譲の形']
      ],
      pitfalls: [
        '初めての取引先に「お疲れ様です」を使う。',
        '依頼を最後の段落に埋もれさせる。',
        'お客様の行為に謙譲語を使う。'
      ],
      uses: [
        '依頼・報告・お詫びのテンプレートを保存する。',
        '最初の社外メールを同僚に見てもらう。'
      ],
      interview: [
        { q: '面識のないお客様にはどう書く?', a: '会社名と「様」、「お世話になっております」、自社名と名前、要点と期限を先に、そして「よろしくお願いいたします」。' }
      ]
    }
  });
})();
