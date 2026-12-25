/* Personal Finance Basics track: Real world lessons (level 'pro'): a first payslip in Tokyo, a bonus decision, going freelance.
 * Stage is 800 x 450 px. Notes panel; steps name their note lines by key (make() throws if one is missing).
 * Every step paints its full end state (make() + paint(a, k)), so a deep link matches playback.
 * Every class and id starts with pfb- (shared kit CSS in core.css, level visuals in realworld.css).
 * Japan rules described as of 2026: education only, check the official source (NTA, city office, pension service).
 * People, companies and figures are fictional examples. General education, not financial advice. */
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

  /* ======================= 10. Case: A First Salary ======================= */
  var FS = { gross: 250000, health: 12000, pension: 23000, emp: 1500, itax: 5500, rtax2: 10000, plan: [118000, 50000, 30000], ef: 20000, nisa: 10000 };
  var fsDed1 = FS.health + FS.pension + FS.emp + FS.itax, fsTake1 = FS.gross - fsDed1, fsTake2 = fsTake1 - FS.rtax2;
  check(fsDed1 === 42000 && fsTake1 === 208000 && fsTake2 === 198000 && sum(FS.plan) === fsTake2 && FS.ef + FS.nisa === FS.plan[2], 'pf-first-salary');
  var slipRow = function (id, label, val, cls) { return '<div class="pfb-slip-r ' + (cls || '') + '" id="' + id + '"><span>' + label + '</span><b id="' + id + '-v">' + val + '</b></div>'; };
  S.push(make({
    level: 'pro', id: 'pf-first-salary', title: 'ケース: 東京での初任給', pillar: '給与明細',
    tag: 'ハルトは初めての<b>給与明細</b>を読み、2年目に手取りが減る理由を知り、それでも崩れない計画を立てます。',
    notes: [
      ['h1', '# ケース: ハルト、新卒、東京'],
      ['gross', '- 額面 月¥250,000(数字は例)'],
      ['', ''],
      ['h2', '# 給与明細を読む'],
      ['si', '- 社会保険料: 健康保険、年金、雇用保険'],
      ['tax', '- 所得税: 毎月源泉徴収される'],
      ['res0', '- 住民税: 1年目はふつう¥0'],
      ['take', '- 1年目の手取り: ¥208,000'],
      ['nen', '- 12月: 年末調整で所得税を精算'],
      ['', ''],
      ['h3', '# 2年目の手取り減'],
      ['res', '- 2年目の6月から住民税が始まる'],
      ['take2', '- 2年目の手取り: ¥198,000'],
      ['', ''],
      ['h4', '# それでも崩れない計画'],
      ['plan', '- 初日から¥198,000で予算を組む'],
      ['auto', '- 給料日の振替: 生活防衛資金、次にNISA'],
      ['src', '- 料率は勤め先や市区町村で違う: 自分の明細を読む']
    ],
    html:
      I('pfb-fs-slip', 30, 44, '<div class="hd" id="pfb-fs-hd"></div>' +
        slipRow('pfb-fs-g', '額面', yen(FS.gross), 'pfb-slip-g') +
        slipRow('pfb-fs-h', '健康保険', yen(-FS.health)) + slipRow('pfb-fs-p', '厚生年金', yen(-FS.pension)) + slipRow('pfb-fs-e', '雇用保険', yen(-FS.emp)) +
        slipRow('pfb-fs-i', '所得税', yen(-FS.itax)) + slipRow('pfb-fs-r', '住民税', '') +
        slipRow('pfb-fs-t', '手取り', '', 'pfb-slip-t'), { w: 330, cls: 'card gray pfb-card pfb-slip hidden' }) +
      I('pfb-fs-who', 390, 44, '<div class="hd">ハルト · 22歳 · 初めての仕事</div>4月に東京のソフトウェア会社に入社。契約: <b>' + yen(FS.gross) + '</b> / 月。', { w: 390, cls: 'card blue pfb-card hidden' }) +
      I('pfb-fs-si', 390, 44, '<div class="hd">社会保険料</div>健康保険、厚生年金、雇用保険。勤め先も自分の負担分を別に払っています。', { w: 390, cls: 'card blue pfb-card hidden' }) +
      I('pfb-fs-tx', 390, 44, '<div class="hd">税金</div>所得税は毎月源泉徴収されます。住民税は<b>前年の</b>所得がもとなので、学生で所得が少なかった今は¥0です。', { w: 390, cls: 'card amber pfb-card hidden' }) +
      I('pfb-fs-ye', 390, 44, '<div class="hd">年末調整</div>12月に勤め先がその年の所得税を計算し直します。少し戻ってくることが多く、少し追加で引かれることもあります。', { w: 390, cls: 'card purple pfb-card hidden' }) +
      I('pfb-fs-y2', 390, 44, '<div class="hd">2年目の6月</div>1年目の所得に対する住民税が始まります: <b>' + yen(-FS.rtax2) + '</b> / 月。同じ仕事でも手取りは減ります。', { w: 390, cls: 'card red pfb-card hidden' }) +
      I('pfb-fs-plan', 390, 44, '<div class="hd">予算の基準:' + yen(fsTake2) + '</div>' +
        '<div class="pfb-split"><div class="blue" style="width:59.6%">必要費<small>' + yen(FS.plan[0]) + '</small></div><div class="amber" style="width:25.3%">ゆとり費<small>' + yen(FS.plan[1]) + '</small></div>' +
        '<div class="green" style="width:15.1%">貯蓄<small>' + yen(FS.plan[2]) + '</small></div></div>', { w: 390, cls: 'card green pfb-card hidden' }) +
      I('pfb-fs-auto', 390, 186, '<div class="hd">給料日に自動で</div><div class="pfb-step green"><i>1</i>生活防衛資金' + yen(FS.ef) + '(3か月分まで)</div>' +
        '<div class="pfb-step green"><i>2</i>NISAつみたて' + yen(FS.nisa) + '</div>', { w: 390, cls: 'card green pfb-card hidden' }) +
      I('pfb-fs-drop', 390, 186, '<span class="pfb-tag red">' + yen(fsTake1) + ' → ' + yen(fsTake2) + '</span>', { cls: 'hidden' }) +
      moral('pfb-fs-moral', '初日から2年目の手取りで計画する'),
    show: { 'pfb-fs-slip': 0, 'pfb-fs-who': [0, 1], 'pfb-fs-h': 1, 'pfb-fs-p': 1, 'pfb-fs-e': 1, 'pfb-fs-si': [1, 2], 'pfb-fs-i': 2, 'pfb-fs-r': 2, 'pfb-fs-tx': [2, 4],
      'pfb-fs-t': 3, 'pfb-fs-ye': [4, 5], 'pfb-fs-y2': [5, 6], 'pfb-fs-drop': [5, 6], 'pfb-fs-plan': 6, 'pfb-fs-auto': 7, 'pfb-fs-moral': 8 },
    paint: function (a, k) {
      var y2 = k >= 5;
      a.text('pfb-fs-hd', y2 ? '給与明細 · 2年目、6月から' : '給与明細 · 1年目');
      a.text('pfb-fs-r-v', y2 ? yen(-FS.rtax2) : '¥0');
      a.text('pfb-fs-t-v', y2 ? yen(fsTake2) : yen(fsTake1));
      a.rm('pfb-fs-r pfb-fs-t', 'pfb-on');
      if (k === 5) a.add('pfb-fs-r pfb-fs-t', 'pfb-on');
      if (k === 3) a.add('pfb-fs-t', 'pfb-on');
    },
    steps: [
      [['h1', 'gross'], 'ハルトは東京で初めての仕事を始めます。契約上の月給は<b>¥250,000</b>です。(数字はすべて例です。)', 3600],
      [['h2', 'si'], 'まず<b>社会保険料</b>が引かれます。健康保険、厚生年金、雇用保険で合計¥36,500です。', 3800],
      [['tax', 'res0'], '<b>所得税</b>は毎月源泉徴収されます。<b>住民税</b>は前年の所得がもとなので、1年目はふつう¥0です。', 4200],
      [['take'], '1年目の<b>手取り</b>は¥208,000。この金額で生活全体を組み立てたくなります。', 3600],
      [['nen'], '12月の<b>年末調整</b>で、その年の所得税が精算されます。給与だけのシンプルな人は確定申告が不要です。', 3800],
      [['h3', 'res', 'take2'], '<b>2年目の6月</b>から、1年目の所得に対する住民税が月¥10,000始まります。手取りは¥198,000に減ります。', 4200],
      [['h4', 'plan'], 'そこで初日から<b>¥198,000</b>で予算を組みます: 必要費¥118,000、ゆとり費¥50,000、貯蓄¥30,000。', 3800],
      [['auto', 'src'], '給料日に<b>自動振替</b>: 3か月分に届くまで生活防衛資金に¥20,000、NISAに¥10,000。', 4000],
      [[], '初日から<b>2年目の手取り</b>で計画しましょう。', 3200]
    ]
  }));

  /* ======================= 11. Case: A Bonus Decision ======================= */
  var BO = { bonus: 480000, debt: 150000, apr: 15, fund: 200000, target: 450000, nisa: 50000, trip: 120000, tripSave: 15000 };
  var boEF = BO.target - BO.fund, boFun = BO.bonus - BO.debt - boEF - BO.nisa, boInt = BO.debt * BO.apr / 100, boMonths = BO.trip / BO.tripSave;
  var BO_B = [['カードの借金 15%', BO.debt, 'red'], ['生活防衛資金', boEF, 'green'], ['NISA', BO.nisa, 'blue'], ['気兼ねない楽しみ', boFun, 'amber']];
  var boLeft = [BO.bonus, BO.bonus - BO.debt, BO.bonus - BO.debt - boEF, BO.bonus - BO.debt - boEF - BO.nisa, 0];
  check(boEF === 250000 && boFun === 30000 && boInt === 22500 && boMonths === 8 && boLeft[3] === boFun && sum(BO_B.map(function (b) { return b[1]; })) === BO.bonus, 'pf-bonus');
  S.push(make({
    level: 'pro', id: 'pf-bonus', title: 'ケース: ボーナスの使い道', pillar: '優先順位',
    tag: 'ミカのボーナスは¥480,000。<b>優先順位のはしご</b>ですべてのお金に役割を与えます: 借金、安全、成長、そして楽しみ。',
    notes: [
      ['h1', '# ケース: ミカの冬のボーナス'],
      ['sit', '- 手取り¥480,000、カードの借金¥150,000(15%)'],
      ['sit2', '- 生活防衛資金は目標¥450,000のうち¥200,000'],
      ['', ''],
      ['h2', '# 優先順位のはしご'],
      ['l1', '- 1. 高金利の借金: 確実な15%の「リターン」'],
      ['l2', '- 2. 生活防衛資金を目標まで'],
      ['l3', '- 3. 長期の投資: NISA'],
      ['l4', '- 4. 少しの気兼ねない楽しみ'],
      ['', ''],
      ['h3', '# 旅行'],
      ['trip', '- 代わりに月¥15,000を8か月貯める'],
      ['', ''],
      ['h4', '# 日本の注意点'],
      ['jp', '- ボーナスはよくあるが、保証はない'],
      ['fix', '- ローンや固定費をボーナス頼みにしない']
    ],
    html:
      I('pfb-bo-pile', 280, 40, '<div class="pfb-pile"><small>まだ割り当てていないボーナス</small><b id="pfb-bo-left"></b></div>', { w: 240, cls: 'hidden' }) +
      BO_B.map(function (b, i) {
        return I('pfb-bo-b' + i, 30 + i * 190, 140, '<div class="hd">' + (i + 1) + '. ' + b[0] + '</div><div class="pfb-jar"><i id="pfb-bo-f' + i + '"></i></div><div class="pfb-big" id="pfb-bo-v' + i + '"></div>',
          { w: 170, cls: 'card ' + b[2] + ' pfb-card pfb-bucket hidden' });
      }).join('') +
      I('pfb-bo-sit', 30, 300, '<div class="pfb-chips"><span class="chip red">カードの借金' + yen(BO.debt) + ' (15%)</span><span class="chip amber">防衛資金' + yen(BO.fund) + ' / ' + yen(BO.target) + '</span>' +
        '<span class="chip blue">旅行に行きたい' + yen(BO.trip) + '</span></div>', { w: 740, cls: 'hidden' }) +
      I('pfb-bo-int', 30, 300, '<span class="pfb-tag red">避けられる利息 ≈ 年' + yen(boInt) + ' (確実)</span>', { cls: 'hidden' }) +
      I('pfb-bo-trip', 30, 300, '<div class="pfb-chips"><span class="chip blue">旅行:' + yen(BO.tripSave) + ' × 8か月 =' + yen(BO.trip) + '</span><span class="chip gray">カードではなく貯金で予約</span></div>', { w: 740, cls: 'hidden' }) +
      I('pfb-bo-jp', 30, 300, '<div class="pfb-chips"><span class="chip purple">夏と冬が多い</span><span class="chip red">保証はない</span><span class="chip gray pfb-x">ボーナス払い併用のローン</span></div>', { w: 740, cls: 'hidden' }) +
      moral('pfb-bo-moral', '借金、次に安全、次に成長、そして楽しみ'),
    show: { 'pfb-bo-pile': 0, 'pfb-bo-sit': [0, 2], 'pfb-bo-b0': 1, 'pfb-bo-b1': 1, 'pfb-bo-b2': 1, 'pfb-bo-b3': 1, 'pfb-bo-int': [2, 3], 'pfb-bo-trip': [6, 7], 'pfb-bo-jp': 7, 'pfb-bo-moral': 8 },
    paint: function (a, k) {
      var done = Math.max(0, Math.min(4, k - 1));
      a.text('pfb-bo-left', yen(boLeft[done]));
      BO_B.forEach(function (b, i) {
        var on = i < done;
        a.css('pfb-bo-f' + i, 'height', on ? '100%' : '0%');
        a.text('pfb-bo-v' + i, on ? yen(b[1]) : '—');
        a.rm('pfb-bo-b' + i, 'pfb-on');
      });
      if (k >= 2 && k <= 5) { a.add('pfb-bo-b' + (k - 2), 'pfb-on'); if (!a.instant) a.send('pfb-bo-pile', 'pfb-bo-b' + (k - 2), yen(BO_B[k - 2][1])); }
    },
    steps: [
      [['h1', 'sit', 'sit2'], 'ミカの冬のボーナスは手取り<b>¥480,000</b>。カードの借金があり、生活防衛資金は半分、旅行にも行きたいと思っています。', 4000],
      [['h2', 'l1', 'l2', 'l3', 'l4'], '1つずつ決めるのではなく、<b>優先順位のはしご</b>を使います: 借金、安全、成長、楽しみ。', 3800],
      [['l1'], 'まず15%の<b>¥150,000のカードの借金</b>。完済すれば年約¥22,500の利息を避けられます。確実なリターンです。', 4000],
      [['l2'], '次に¥250,000で<b>生活防衛資金</b>を目標の¥450,000にします。', 3600],
      [['l3'], 'それから¥50,000を長期のために<b>NISA</b>へ。', 3200],
      [['l4'], '最後の¥30,000は<b>気兼ねない楽しみ</b>に。楽しみのない計画は長続きしません。', 3400],
      [['h3', 'trip'], '旅行は少し待ちます: <b>月¥15,000を8か月</b>貯めれば、新しいカードの借金なしで¥120,000を現金で払えます。', 3800],
      [['h4', 'jp', 'fix'], '日本の注意点: ボーナスはよくありますが<b>保証はありません</b>。ローンの返済や固定費をボーナス頼みにしないこと。', 4000],
      [[], '借金、次に<b>安全</b>、次に成長、そして楽しみ。', 3200]
    ]
  }));

  /* ======================= 12. Case: Going Freelance ======================= */
  var FR = { income: [500000, 200000, 650000, 0, 450000, 600000], pot: 25, pay: 280000, start: 600000, max: 650000 };
  var frPot = FR.income.map(function (m) { return m * FR.pot / 100; });
  var frBuf = [], bal = FR.start;
  FR.income.forEach(function (m, i) { bal += m - frPot[i] - FR.pay; frBuf.push(bal); });
  var frTotal = sum(FR.income), frPotT = sum(frPot);
  check(frTotal === 2400000 && frPotT === 600000 && frBuf.join() === '695000,565000,772500,492500,550000,720000' && Math.min.apply(null, frBuf) > 0 &&
    frBuf[5] - FR.start === frTotal - frPotT - FR.pay * 6, 'pf-freelance');
  var FB = 290, FS2 = 200 / FR.max, FX = 40, FW = 50, FG = 14;
  var frCol = function (i) {
    var m = FR.income[i], h = Math.round(m * FS2), hp = Math.round(frPot[i] * FS2);
    return I('pfb-fr-c' + i, FX + i * (FW + FG), 0,
      (m ? '<div class="pfb-bar green" style="top:' + (FB - h) + 'px;height:' + h + 'px"></div>' +
        '<div class="pfb-bar amber pfb-potb" id="pfb-fr-p' + i + '" style="top:' + (FB - h) + 'px;height:' + hp + 'px"></div>' : '<div class="pfb-zero">¥0</div>') +
      '<div class="pfb-lab" style="top:' + (FB + 6) + 'px">' + (i + 1) + '<small>' + (m / 1000) + 'k</small></div>', { w: FW, h: FB, cls: 'pfb-col hidden' });
  };
  S.push(make({
    level: 'pro', id: 'pf-freelance', title: 'ケース: フリーランスになる', pillar: 'フリーランス',
    tag: 'ユキの収入は月ごとに大きく変わるようになりました。<b>税金用の口座</b>、<b>自分への定額の給料</b>、大きなバッファーで、混乱を計画に変えます。',
    notes: [
      ['h1', '# ケース: ユキが会社を辞める'],
      ['chg', '- 国民健康保険と国民年金を自分で払う'],
      ['nowh', '- 勤め先の源泉徴収も年末調整もない'],
      ['', ''],
      ['h2', '# 3つのルール'],
      ['irr', '- 収入は不規則: ¥0の月もある'],
      ['pot', '- 1. 入金ごとに25%を税金用口座へ(例)'],
      ['pay', '- 2. 自分に毎月決まった¥280,000を払う'],
      ['buf', '- 3. バッファー口座が増減を吸収する'],
      ['', ''],
      ['h3', '# 年に1回'],
      ['ret', '- 確定申告、ふつうは2月中旬〜3月中旬'],
      ['blue', '- 帳簿と領収書を残す。青色申告について聞く'],
      ['src', '- 自分のケースは税務署や税理士に確認']
    ],
    html:
      I('pfb-fr-axis', FX - 8, FB + 1, '', { w: 6 * (FW + FG) + 2, cls: 'pfb-axis hidden' }) +
      [0, 1, 2, 3, 4, 5].map(frCol).join('') +
      I('pfb-fr-payl', FX - 8, FB - Math.round(FR.pay * FS2), '<span>給料' + yen(FR.pay) + '</span>', { w: 6 * (FW + FG) + 2, cls: 'pfb-hline pfb-hl-out red hidden' }) +
      I('pfb-fr-buf', 30, 358, '<div class="pfb-bufrow">' + frBuf.map(function (b, i) { return '<i id="pfb-fr-b' + i + '">' + yen(b) + '</i>'; }).join('') + '</div>', { w: 420, cls: 'hidden' }) +
      I('pfb-fr-who', 460, 44, '<div class="hd">ユキ · 34歳 · デザイナー</div>会社を辞めてフリーランスに。これからは<b>国民健康保険</b>と<b>国民年金</b>を自分で払い、税金を源泉徴収してくれる人もいません。', { w: 320, cls: 'card blue pfb-card hidden' }) +
      I('pfb-fr-rules', 460, 44, '<div class="hd">ユキの3つのルール</div><div class="pfb-step amber" id="pfb-fr-r0"><i>1</i>入金の25% → 税金用口座</div>' +
        '<div class="pfb-step red" id="pfb-fr-r1"><i>2</i>自分への定額の給料' + yen(FR.pay) + '</div><div class="pfb-step green" id="pfb-fr-r2"><i>3</i>バッファーが増減を吸収</div>', { w: 320, cls: 'card gray pfb-card hidden' }) +
      I('pfb-fr-tot', 460, 232, '<div class="hd">6か月後</div>' + field('稼いだ額', yen(frTotal)) + field('税金用口座', yen(frPotT)) + field('バッファー', yen(frBuf[5])), { w: 320, cls: 'card green pfb-card hidden' }) +
      I('pfb-fr-ret', 460, 232, '<div class="hd">年に1回</div>確定申告は、ふつう2月中旬から3月中旬。帳簿と領収書を残し、<b>青色申告</b>の控除について聞いてみましょう。', { w: 320, cls: 'card purple pfb-card hidden' }) +
      I('pfb-fr-bl', 30, 336, '<span class="pfb-sm">月末のバッファー · 開始時' + yen(FR.start) + '</span>', { w: 420, cls: 'hidden' }) +
      moral('pfb-fr-moral', '不規則な収入をならす: 税金用口座、定額の給料、大きなバッファー'),
    show: { 'pfb-fr-who': [0, 2], 'pfb-fr-axis': 1, 'pfb-fr-c0': 1, 'pfb-fr-c1': 1, 'pfb-fr-c2': 1, 'pfb-fr-c3': 1, 'pfb-fr-c4': 1, 'pfb-fr-c5': 1, 'pfb-fr-rules': 2,
      'pfb-fr-payl': 3, 'pfb-fr-buf': [4, 8], 'pfb-fr-bl': [4, 8], 'pfb-fr-tot': [6, 7], 'pfb-fr-ret': 7, 'pfb-fr-moral': 8 },
    paint: function (a, k) {
      for (var i = 0; i < 6; i++) {
        if (FR.income[i]) { if (k >= 2) a.show('pfb-fr-p' + i); else a.hide('pfb-fr-p' + i); }
        var shown = k >= 5 || (k === 4 && i < 3);
        if (shown) a.show('pfb-fr-b' + i); else a.hide('pfb-fr-b' + i);
        a.rm('pfb-fr-b' + i, 'pfb-low');
      }
      if (k === 5) a.add('pfb-fr-b3', 'pfb-low');
      a.rm('pfb-fr-r0 pfb-fr-r1 pfb-fr-r2', 'pfb-dim');
      if (k === 2) a.add('pfb-fr-r1 pfb-fr-r2', 'pfb-dim');
      if (k === 3) a.add('pfb-fr-r2', 'pfb-dim');
    },
    steps: [
      [['h1', 'chg', 'nowh'], 'デザイナーのユキが<b>フリーランス</b>になります。健康保険と年金は自分で払い、税金を源泉徴収してくれる人もいません。', 4000],
      [['h2', 'irr'], '収入は<b>大きく変わります</b>: 6か月で¥2.4M、平均は月¥400,000ですが、¥0の月もあります。', 3800],
      [['pot'], 'ルール1: <b>入金ごとに25%</b>をすぐ税金用口座へ(例の割合です。自分のケースに合わせましょう)。', 4000],
      [['pay'], 'ルール2: 入金に関係なく、自分に毎月<b>決まった¥280,000</b>を払います。', 3600],
      [['buf'], 'ルール3: <b>バッファー</b>(最初は¥600,000)が、いい月は残りを受け取り、少ない月は給料を払います。', 4000],
      [['buf'], '4か月目は<b>¥0</b>。バッファーは¥492,500に減りますが、家賃はいつもどおり払えます。', 3800],
      [['buf'], '6か月後: 税金用口座に<b>¥600,000</b>があり、バッファーは¥720,000に増えています。', 3800],
      [['h3', 'ret', 'blue', 'src'], '年に1回、<b>確定申告</b>をします。ふつうは2月中旬から3月中旬です。きちんとした帳簿があれば簡単です。', 4200],
      [[], '不規則な収入をならす: <b>税金用口座</b>、定額の給料、大きなバッファー。', 3400]
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pf-first-salary': {
      facts: [
        ['給与明細', '給与明細: 額面、各控除、手取りが書かれている'],
        ['社会保険料', '健康保険・厚生年金・雇用保険。勤め先も一部を負担する'],
        ['源泉徴収', '給与の支払いごとに差し引かれる所得税'],
        ['住民税', '住民税: 前年の所得がもとで、6月から給与から引かれる'],
        ['年末調整', '年末調整: 12月に勤め先がその年の所得税を精算する'],
        ['2年目の手取り減', '1年目の所得に対する住民税が始まり、2年目に手取りが減る']
      ],
      pitfalls: [
        '1年目の手取りで家賃やサブスクを決め、2年目の6月に苦しくなる。',
        '給与明細を読まず、誤りや変更に気づかない。',
        '生活防衛資金がないうちに最初のボーナスを使う。',
        'すでにある保障を確かめずに、入社1週目に高い保険に入る。'
      ],
      uses: [
        '毎月の給与明細を契約内容と前月と比べる。',
        '部屋を選ぶ前に家賃の上限を決める。',
        '最初の給料から自動の貯蓄を始める。'
      ],
      interview: [
        { q: '働き始めて1年目の住民税がふつう¥0なのはなぜ?', a: '前年の所得がもとだからです。所得の少ない学生はほとんどかからないので、2年目の6月から始まります。' },
        { q: '年末調整では何をする?', a: '12月に勤め先が、最終的な給与と申告された控除でその年の所得税を計算し直し、差額を精算します。' },
        { q: '最初から2年目の手取りで予算を組むのはなぜ?', a: '6月の手取り減で計画が崩れないようにするためです。1年目の差額はそのまま貯蓄に回ります。' }
      ]
    },
    'pf-bonus': {
      facts: [
        ['ボーナス(賞与)', '臨時の給与。日本ではよく年2回。額は会社の業績しだいで、保証はない'],
        ['優先順位のはしご', '余ったお金を使う順番: 高金利の借金、生活防衛資金、投資、楽しみ'],
        ['確実なリターン', '15%の借金を返すと、リスクなしで年15%の節約になる'],
        ['目的別積立', '旅行など、予定している出費のために毎月決まった額を貯めること'],
        ['ライフスタイル・クリープ', '昇給やボーナスのたびに支出が増え、貯蓄が増えないこと']
      ],
      pitfalls: [
        '使い道を決める前に、受け取った日にボーナスを使う。',
        '高金利のカードの借金を抱えたまま投資する。',
        'ボーナス月の返済が大きいローンを組み、その後ボーナスが減る。',
        '楽しみの余地を残さず、計画全体をやめてしまう。'
      ],
      uses: [
        'ボーナス・税金の還付・贈り物の使い道を決める。',
        '自分の優先順位のはしごを一度書いておき、次からの判断を速くする。',
        '大きな買い物をカードではなく目的別積立で計画する。'
      ],
      interview: [
        { q: '投資の前にカードを返すのはなぜ?', a: '借金で節約できる15%は確実ですが、投資のリターンは不確実で、たいていそれより低いからです。' },
        { q: 'そもそも楽しみの枠を入れるのはなぜ?', a: '厳しすぎる計画はやめられがちです。小さな計画的なごほうびが、ほかの部分を続けさせてくれます。' },
        { q: '固定費をボーナスに頼らないのはなぜ?', a: 'ボーナスは業績しだいで減ることがありますが、固定費やローンの返済は待ってくれないからです。' }
      ]
    },
    'pf-freelance': {
      facts: [
        ['国民健康保険', '国民健康保険: 市区町村が運営。保険料は所得と市区町村で決まる'],
        ['国民年金', '国民年金: 自営業者などが払う毎月定額の保険料'],
        ['確定申告', '確定申告: 年1回、ふつう2月中旬〜3月中旬に前年分を申告する'],
        ['青色申告', '青色申告: きちんとした帳簿と承認があれば、特別控除などの特典がある'],
        ['税金用口座', '入金ごとに決まった割合を取り分け、税金と保険の請求に備える別の口座'],
        ['自分への給料', '収入をならすため、事業用の口座から自分に毎月払う決まった額']
      ],
      pitfalls: [
        '大きな月を普通の月のように使い、税金の請求が来たときにお金がない。',
        '保険料と年金の保険料が別々に請求されることを忘れる。',
        '事業と個人のお金を1つの口座に混ぜ、確定申告が大変になる。',
        '会社員のときと同じ3か月分の生活防衛資金のまま。不規則な収入にはもっと必要。'
      ],
      uses: [
        '収入用・税金用・自分の給料用の3つの口座をつくる。',
        '1年目の後、税理士と相談して税金用口座の割合を決める。',
        '閑散期・休暇・病気の日をバッファーの計画に入れる。'
      ],
      interview: [
        { q: 'フリーランスが自分に決まった給料を払うのはなぜ?', a: '不規則な収入を安定した個人の家計に変えるためです。増減はバッファーが吸収します。' },
        { q: '税金用の口座を持つのはなぜ?', a: '税金や保険の請求は収入の何か月も後に来ます。すぐ取り分けておけば、大きな月のお金を二重に使うことを防げます。' },
        { q: '会社を辞めると社会保険はどう変わる?', a: '国民健康保険と国民年金に切り替わり、保険料を全額自分で払います。勤め先の負担はありません。' }
      ]
    }
  });
})();
