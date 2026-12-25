/* Personal Finance Basics track: Foundations lessons (level 'core'): cash flow, budgeting, emergency fund.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step names its note lines by key, and make()
 * throws if a key is missing, so notes and steps cannot drift apart (keys survive translation).
 * Every step paints its full end state: make() shows exactly the items whose step range covers the step,
 * and paint(a, k) sets every value for step k, so a deep link lands on the same picture as playback.
 * Every class and id starts with pfb- (CSS: core.css holds the shared kit).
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

  /* ======================= 1. Income, Spending and Cash Flow ======================= */
  var CF = { gross: 350000, si: 52000, itax: 8000, rtax: 15000, fixed: [85000, 8000, 6000, 4000], vari: [50000, 12000, 35000, 25000] };
  var cfDed = CF.si + CF.itax + CF.rtax, cfTake = CF.gross - cfDed, cfFix = sum(CF.fixed), cfVar = sum(CF.vari);
  var cfLeft = cfTake - cfFix - cfVar, cfRate = Math.round(cfLeft / cfTake * 100);
  check(cfDed === 75000 && cfTake === 275000 && cfFix === 103000 && cfVar === 122000 && cfLeft === 50000 && cfRate === 18, 'pf-cash-flow');
  var CF_BASE = 336, CF_SC = 226 / CF.gross;
  var col = function (id, k, top, bottom, t, neg, label, sub) {
    var y = Math.round(CF_BASE - top * CF_SC), h = Math.round((top - bottom) * CF_SC);
    return I(id, 30 + k * 126, 0,
      '<div class="pfb-bar ' + t + (neg ? ' pfb-neg' : '') + (h < 30 ? ' pfb-low' : '') + '" style="top:' + y + 'px;height:' + h + 'px">' + yen(neg ? bottom - top : top - bottom) + '</div>' +
      '<div class="pfb-lab" style="top:' + (CF_BASE + 8) + 'px">' + label + '<small>' + sub + '</small></div>',
      { w: 104, h: CF_BASE, cls: 'pfb-col hidden' });
  };
  S.push(make({
    level: 'core', id: 'pf-cash-flow', title: '収入・支出・キャッシュフロー', pillar: 'キャッシュフロー',
    tag: '1か月のお金の流れを追います: <b>手取り</b>が入り、固定費と変動費が出て、<b>余剰</b>が残ります。',
    notes: [
      ['h1', '# キャッシュフロー'],
      ['def', '毎月の入るお金 − 出るお金'],
      ['', ''],
      ['h2', '# 額面と手取り'],
      ['gross', '- 額面: 契約書に書かれた給与'],
      ['ded', '- 控除: 社会保険料と税金'],
      ['take', '- 手取り: 銀行口座に入る金額'],
      ['', ''],
      ['h3', '# お金の行き先'],
      ['fix', '- 固定費: 家賃、スマホ、保険'],
      ['var', '- 変動費: 食費、交通費、娯楽'],
      ['', ''],
      ['h4', '# 残るお金'],
      ['left', '- 手取り − 固定費 − 変動費 = 余剰'],
      ['rate', '- 貯蓄率 = 余剰 ÷ 手取り'],
      ['neg', '- マイナスの月は借金か貯金でまかなう'],
      ['', ''],
      ['h5', '# 最初の習慣'],
      ['track', '- 計画の前に、実際の1か月を記録する']
    ],
    html:
      I('pfb-cf-axis', 20, CF_BASE, '', { w: 760, cls: 'pfb-axis' }) +
      col('pfb-cf-c0', 0, CF.gross, 0, 'blue', false, '額面', '契約書') +
      col('pfb-cf-c1', 1, CF.gross, cfTake, 'red', true, '控除', '保険・税') +
      col('pfb-cf-c2', 2, cfTake, 0, 'green', false, '手取り', '口座へ') +
      col('pfb-cf-c3', 3, cfTake, cfTake - cfFix, 'amber', true, '固定費', '毎月ほぼ同じ') +
      col('pfb-cf-c4', 4, cfTake - cfFix, cfLeft, 'amber', true, '変動費', '選択しだい') +
      col('pfb-cf-c5', 5, cfLeft, 0, 'purple', false, '余剰', '残るお金') +
      I('pfb-cf-who', 400, 40, '<div class="hd">アオイ · 26歳 · 会社員</div>契約上の月給は <b>' + yen(CF.gross) + '</b>。実際に使えるのはいくら?', { w: 360, cls: 'card blue pfb-card hidden' }) +
      I('pfb-cf-ded', 400, 40, '<div class="hd">今月の控除</div>' +
        field('社会保険料', yen(CF.si)) + field('所得税', yen(CF.itax)) + field('住民税', yen(CF.rtax)), { w: 360, cls: 'card red pfb-card hidden' }) +
      I('pfb-cf-fix', 400, 40, '<div class="hd">固定費</div><div class="pfb-grid">' +
        field('家賃', yen(CF.fixed[0])) + field('スマホ・ネット', yen(CF.fixed[1])) + field('保険', yen(CF.fixed[2])) + field('サブスク', yen(CF.fixed[3])) + '</div>', { w: 390, cls: 'card amber pfb-card hidden' }) +
      I('pfb-cf-var', 400, 40, '<div class="hd">変動費</div><div class="pfb-grid">' +
        field('食費', yen(CF.vari[0])) + field('交通費', yen(CF.vari[1])) + field('外出・娯楽', yen(CF.vari[2])) + field('その他', yen(CF.vari[3])) + '</div>', { w: 390, cls: 'card amber pfb-card hidden' }) +
      I('pfb-cf-eq', 400, 40, '<div class="hd">余剰</div><div class="pfb-eq">' + yen(cfTake) + ' − ' + yen(cfFix) + ' − ' + yen(cfVar) + '<br>= <b>' + yen(cfLeft) + '</b></div>', { w: 390, cls: 'card purple pfb-card hidden' }) +
      I('pfb-cf-rate', 400, 40, '<div class="hd">貯蓄率</div><div class="pfb-big">' + cfRate + '%</div><div class="pfb-sm">' + yen(cfLeft) + ' ÷ ' + yen(cfTake) + '</div>', { w: 390, cls: 'card purple pfb-card hidden' }) +
      I('pfb-cf-warn', 400, 40, '<div class="hd">支出が収入を超えたら</div>差額は消えません。<b>カードの借金</b>か<b>減っていく貯金</b>になります。', { w: 390, cls: 'card red pfb-card hidden' }) +
      moral('pfb-cf-moral', '手取りで計画し、余剰を見守る'),
    show: { 'pfb-cf-c0': 0, 'pfb-cf-who': [0, 1], 'pfb-cf-c1': 1, 'pfb-cf-ded': [1, 3], 'pfb-cf-c2': 2, 'pfb-cf-c3': 3, 'pfb-cf-fix': [3, 4],
      'pfb-cf-c4': 4, 'pfb-cf-var': [4, 5], 'pfb-cf-c5': 5, 'pfb-cf-eq': [5, 6], 'pfb-cf-rate': [6, 7], 'pfb-cf-warn': [7, 99], 'pfb-cf-moral': 8 },
    paint: function (a, k) { if (k === 2) a.flash('pfb-cf-c2'); if (k === 5) a.flash('pfb-cf-c5'); },
    steps: [
      [['h1', 'def', 'gross'], '<b>キャッシュフロー</b>は入るお金 − 出るお金です。アオイの契約上の月給は¥350,000。これが<b>額面</b>です。', 3600],
      [['h2', 'ded'], 'お金が届く前に<b>控除</b>が引かれます。社会保険料と税金で、この例では¥75,000です。', 3800],
      [['take'], '<b>手取り</b>は¥275,000です。額面ではなく、この金額で計画します。', 3600],
      [['h3', 'fix'], '<b>固定費</b>は毎月ほとんど変わりません。家賃、スマホ、保険で合計¥103,000です。', 3600],
      [['var'], '<b>変動費</b>は選択しだいで動きます。食費、交通費、外出で、今月は¥122,000です。', 3600],
      [['h4', 'left'], '残ったお金が<b>余剰</b>です: 275,000 − 103,000 − 122,000 = ¥50,000。', 3800],
      [['rate'], '<b>貯蓄率</b>は50,000 ÷ 275,000で約18%。前に進んでいるかを示す1つの数字です。', 3800],
      [['neg'], '余剰が<b>マイナス</b>の月はタダではありません。借金か貯金で払うことになります。', 3600],
      [['h5', 'track'], 'まず実際の1か月を<b>記録</b>しましょう。手取りで計画し、余剰を見守ります。', 3600]
    ]
  }));

  /* ======================= 2. Building a Budget ======================= */
  var BU = { take: 275000, split: [50, 30, 20], actual: [150000, 75000, 50000], phoneCut: 7000, max: 170000 };
  var buTarget = BU.split.map(function (p) { return BU.take * p / 100; });
  var buNeeds2 = BU.actual[0] - BU.phoneCut, buSave2 = BU.take - buNeeds2 - BU.actual[1], buSpend = BU.take - buSave2;
  check(sum(BU.split) === 100 && sum(BU.actual) === BU.take && buTarget[0] === 137500 && buTarget[1] === 82500 && buTarget[2] === 55000 &&
    buNeeds2 === 143000 && buSave2 === 57000 && buSave2 >= buTarget[2] && buSpend === 218000, 'pf-budget');
  var bpc = function (v) { return (v / BU.max * 100).toFixed(1) + '%'; };
  S.push(make({
    level: 'core', id: 'pf-budget', title: '予算の立て方', pillar: '予算',
    tag: '手取りを<b>必要費・ゆとり費・貯蓄</b>に分け、実際の支出と比べ、貯蓄を先に取ります。',
    notes: [
      ['h1', '# 予算'],
      ['def', 'すべてのお金に役割を与える計画'],
      ['', ''],
      ['h2', '# 50/30/20を出発点に'],
      ['needs', '- 50% 必要費: 家賃、食費、光熱費、交通費'],
      ['wants', '- 30% ゆとり費: 外食、趣味、旅行'],
      ['save', '- 20% 貯蓄と借金の返済'],
      ['', ''],
      ['h3', '# 実際の支出と比べる'],
      ['over', '- 予算を超えている項目を見つける'],
      ['fix', '- 大きな項目から直す: 家賃、スマホ、保険'],
      ['', ''],
      ['h4', '# 先取り貯蓄'],
      ['auto', '- 給料日に自動で貯蓄へ移す'],
      ['rest', '- 残りを使う。残ったら貯める、ではない'],
      ['', ''],
      ['h5', '# 調整する'],
      ['adj', '- 家賃が高い? 比率を変えても貯蓄の行は残す']
    ],
    html:
      I('pfb-bu-whole', 40, 40, '<div class="pfb-split"><div class="gray" style="width:100%">手取り<small>' + yen(BU.take) + ' / 月</small></div></div>', { w: 720, cls: 'hidden' }) +
      I('pfb-bu-split', 40, 40, '<div class="pfb-split">' +
        '<div class="blue" id="pfb-bu-s0" style="width:' + BU.split[0] + '%">必要費' + BU.split[0] + '%<small>' + yen(buTarget[0]) + '</small></div>' +
        '<div class="amber" id="pfb-bu-s1" style="width:' + BU.split[1] + '%">ゆとり費' + BU.split[1] + '%<small>' + yen(buTarget[1]) + '</small></div>' +
        '<div class="green" id="pfb-bu-s2" style="width:' + BU.split[2] + '%">貯蓄' + BU.split[2] + '%<small>' + yen(buTarget[2]) + '</small></div></div>', { w: 720, cls: 'hidden' }) +
      I('pfb-bu-cmp', 40, 126, '<div class="hd">アオイの実際の1か月と計画  ▏= 計画</div>' +
        row('pfb-bu-r0', '必要費', 'blue') + row('pfb-bu-r1', 'ゆとり費', 'amber') + row('pfb-bu-r2', '貯蓄', 'green'), { w: 450, cls: 'card gray pfb-card hidden' }) +
      I('pfb-bu-fix', 520, 126, '<div class="hd">大きな見直しを1つ</div>安いスマホのプランに変更:<div class="pfb-big green">' + yen(-BU.phoneCut) + '</div><div class="pfb-sm">毎月、ずっと、日々の我慢なし</div>', { w: 240, cls: 'card green pfb-card hidden' }) +
      I('pfb-bu-pay', 40, 296, '<span class="pfb-tag blue">給料日' + yen(BU.take) + '</span>', { cls: 'hidden' }) +
      I('pfb-bu-auto', 250, 296, '<span class="pfb-tag green">1. 貯蓄' + yen(buSave2) + ' (自動)</span>', { cls: 'hidden' }) +
      I('pfb-bu-left', 250, 340, '<span class="pfb-tag amber">2. 残りを使う' + yen(buSpend) + '</span>', { cls: 'hidden' }) +
      I('pfb-bu-adj', 520, 280, '<div class="hd">出発点として</div>大都市では家賃で必要費が50%を超えることも。比率は変えても、貯蓄の行は残しましょう。', { w: 240, cls: 'card purple pfb-card hidden' }) +
      moral('pfb-bu-moral', 'すべてのお金に役割を、貯蓄は先取りで'),
    show: { 'pfb-bu-whole': [0, 1], 'pfb-bu-split': 1, 'pfb-bu-cmp': 2, 'pfb-bu-fix': [5, 7], 'pfb-bu-pay': 6, 'pfb-bu-auto': 6, 'pfb-bu-left': 6, 'pfb-bu-adj': 7, 'pfb-bu-moral': 8 },
    paint: function (a, k) {
      var vals = [k >= 5 ? buNeeds2 : BU.actual[0], BU.actual[1], k >= 5 ? buSave2 : BU.actual[2]];
      var tones = [vals[0] > buTarget[0] ? 'red' : 'blue', 'green', vals[2] >= buTarget[2] ? 'green' : 'amber'];
      [0, 1, 2].forEach(function (i) {
        var id = 'pfb-bu-r' + i, on = k >= 2 + i;
        a.css(id, 'width', on ? bpc(vals[i]) : '0%');
        a.rm(id, TONES); a.add(id, tones[i]);
        a.css(id + '-m', 'left', bpc(buTarget[i]));
        if (on) a.show(id + '-m'); else a.hide(id + '-m');
        a.text(id + '-v', on ? yen(vals[i]) : '');
      });
      a.rm('pfb-bu-s0 pfb-bu-s1 pfb-bu-s2', 'pfb-on');
      if (k >= 2 && k <= 4) a.add('pfb-bu-s' + (k - 2), 'pfb-on');
    },
    steps: [
      [['h1', 'def'], '<b>予算</b>はすべてのお金に役割を与える計画です。アオイは手取り¥275,000から始めます。', 3400],
      [['h2', 'needs', 'wants', 'save'], 'よくある出発点は<b>50/30/20</b>: 半分を必要費、30%をゆとり費、20%を貯蓄に。', 3800],
      [['h3', 'needs', 'over'], '実際の<b>必要費</b>は¥150,000で、計画の¥137,500を超えています。重いのは家賃です。', 3800],
      [['wants'], '<b>ゆとり費</b>は¥75,000で、計画の¥82,500より少し下。問題ありません。', 3400],
      [['save'], 'その結果<b>貯蓄</b>は¥50,000で、目標の¥55,000に届きません。原因は必要費です。', 3600],
      [['fix'], 'まず<b>大きな項目</b>を1つ直します。安いスマホのプランで毎月¥7,000の節約。必要費は¥143,000に下がり、貯蓄は¥57,000に増えます。', 4200],
      [['h4', 'auto', 'rest'], '<b>先取り貯蓄</b>: 給料日に¥57,000が自動で貯蓄に移り、残りの¥218,000を使います。', 4000],
      [['h5', 'adj'], '比率は<b>出発点</b>で、決まりではありません。家賃が高いなら比率を変えても、貯蓄の行は残しましょう。', 3600],
      [[], 'すべてのお金に役割を与え、<b>貯蓄は先取り</b>で。', 3200]
    ]
  }));

  /* ======================= 3. The Emergency Fund ======================= */
  var EF = { essentials: 150000, months: [3, 6], save: 50000, repair: 80000, max: 1000000, tankH: 280 };
  var efLow = EF.essentials * EF.months[0], efHigh = EF.essentials * EF.months[1];
  var efReach = efLow / EF.save, efAfter = efLow - EF.repair, efRefill = efAfter + 2 * EF.save;
  check(efLow === 450000 && efHigh === 900000 && efReach === 9 && efAfter === 370000 && efRefill === 470000, 'pf-emergency-fund');
  var efPx = function (v) { return Math.round(v / EF.max * EF.tankH) + 'px'; };
  var efLine = function (id, v, label, t) { return '<div class="pfb-line ' + t + '" id="' + id + '" style="bottom:' + efPx(v) + '"><span>' + label + '</span></div>'; };
  var EF_STATE = [ /* balance, caption under the tank, months of transfers so far, per step */
    [0, '0か月目', 0], [0, '0か月目', 0], [0, '0か月目', 0], [efLow, '9か月目', 9], [efAfter, '9か月目: 修理代を支払い', 9],
    [efRefill, '11か月目', 11], [efRefill, '11か月目', 11], [efRefill, '11か月目', 11], [efRefill, '11か月目', 11]
  ];
  EF_STATE.forEach(function (st) { check(st[0] === (st[2] * EF.save - (st[0] < st[2] * EF.save ? EF.repair : 0)), 'pf-emergency-fund state'); });
  S.push(make({
    level: 'core', id: 'pf-emergency-fund', title: '生活防衛資金', pillar: '安全網',
    tag: '<b>必要な生活費の3〜6か月分</b>の現金があれば、悪い月も借金ではなく、ただの出費で済みます。',
    notes: [
      ['h1', '# 生活防衛資金'],
      ['def', '本当の緊急時だけに使う現金'],
      ['ess', '- 収入ではなく、必要な生活費を基準にする'],
      ['', ''],
      ['h2', '# どれくらい?'],
      ['size', '- まずは生活費の3か月分'],
      ['six', '- 収入が不安定なら6か月分以上'],
      ['', ''],
      ['h3', '# 何のためのお金か'],
      ['for', '- 失業、病気、急な修理'],
      ['notfor', '- セール、旅行、予定できる出費には使わない'],
      ['', ''],
      ['h4', '# 貯めて、使ったら戻す'],
      ['build', '- 満額まで毎月自動で積み立てる'],
      ['refill', '- 使ったら、ほかの目標より先に戻す'],
      ['', ''],
      ['h5', '# 置き場所'],
      ['where', '- 別の普通預金口座、すぐ引き出せる'],
      ['safe', '- 株には入れない: 悪い日にこそ必要なお金']
    ],
    html:
      I('pfb-ef-tank', 90, 50, '<div class="pfb-tank-fill" id="pfb-ef-fill"></div>' +
        efLine('pfb-ef-l3', efLow, '3か月' + yen(efLow), 'amber') + efLine('pfb-ef-l6', efHigh, '6か月' + yen(efHigh), 'green'),
        { w: 150, h: EF.tankH, cls: 'pfb-tank hidden' }) +
      I('pfb-ef-val', 60, 338, '<span id="pfb-ef-v"></span><small id="pfb-ef-m"></small>', { w: 210, cls: 'pfb-tank-v hidden' }) +
      I('pfb-ef-ess', 440, 44, '<div class="hd">1か月の必要な生活費</div>' +
        '<div class="pfb-grid">' + field('家賃', yen(85000)) + field('食費', yen(40000)) + field('光熱費', yen(12000)) + field('交通費', yen(13000)) + '</div>' +
        '<div class="pfb-eq" style="margin-top:6px">合計 <b>' + yen(EF.essentials) + '</b></div>', { w: 340, cls: 'card blue pfb-card hidden' }) +
      I('pfb-ef-for', 440, 44, '<div class="hd">本当の緊急事態</div><div class="pfb-chips"><span class="chip red">失業</span><span class="chip red">病気</span><span class="chip red">急な修理</span></div>' +
        '<div class="pfb-chips" style="margin-top:8px"><span class="chip gray pfb-x">セール</span><span class="chip gray pfb-x">旅行</span><span class="chip gray pfb-x">自動車税</span></div>', { w: 340, cls: 'card red pfb-card hidden' }) +
      I('pfb-ef-dep', 440, 44, '<div class="hd">自動積立</div><div class="pfb-big green">+' + yen(EF.save) + '</div><div class="pfb-sm">給料日ごと:' + yen(efLow) + ' ÷ ' + yen(EF.save) + ' = 9か月</div>', { w: 340, cls: 'card green pfb-card hidden' }) +
      I('pfb-ef-shock', 440, 44, '<div class="hd">ノートPCが故障</div><div class="pfb-big red">' + yen(-EF.repair) + '</div><div class="pfb-sm">防衛資金から支払い: カードの借金も利息もなし</div>', { w: 340, cls: 'card red pfb-card hidden' }) +
      I('pfb-ef-ref', 440, 44, '<div class="hd">まず戻す</div>あと2回の積立で <b>' + yen(efRefill) + '</b> に戻り、3か月ラインを超えます。', { w: 340, cls: 'card green pfb-card hidden' }) +
      I('pfb-ef-more', 440, 44, '<div class="hd">6か月分を目指すなら</div><div class="pfb-chips"><span class="chip amber">フリーランス収入</span><span class="chip amber">稼ぎ手1人、子あり</span><span class="chip amber">不安定な仕事</span></div>', { w: 340, cls: 'card amber pfb-card hidden' }) +
      I('pfb-ef-where', 440, 44, '<div class="hd">置き場所</div>' + field('別の口座', '✓') + field('今日引き出せる', '✓') + field('価値が下がりうる', '✗'), { w: 340, cls: 'card purple pfb-card hidden' }) +
      I('pfb-ef-strip', 330, 236, '<div class="hd">毎月の積立 · 赤 = 取り崩し</div><div class="pfb-months">' +
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (m) { return '<i id="pfb-ef-m' + m + '">' + m + '</i>'; }).join('') + '</div>', { w: 450, cls: 'card gray pfb-card hidden' }) +
      moral('pfb-ef-moral', 'まず現金: 備えがあれば悪い月が借金にならない'),
    show: { 'pfb-ef-tank': 0, 'pfb-ef-val': 0, 'pfb-ef-ess': [0, 1], 'pfb-ef-for': [2, 3], 'pfb-ef-dep': [3, 4], 'pfb-ef-shock': [4, 5],
      'pfb-ef-ref': [5, 6], 'pfb-ef-more': [6, 7], 'pfb-ef-where': [7, 99], 'pfb-ef-moral': 8, 'pfb-ef-l3': 1, 'pfb-ef-l6': 1, 'pfb-ef-strip': 3 },
    paint: function (a, k) {
      var st = EF_STATE[k];
      a.css('pfb-ef-fill', 'height', efPx(st[0]));
      a.text('pfb-ef-v', yen(st[0])); a.text('pfb-ef-m', st[1]);
      for (var m = 1; m <= 12; m++) {
        a.rm('pfb-ef-m' + m, 'pfb-in pfb-out');
        if (m <= st[2]) a.add('pfb-ef-m' + m, 'pfb-in');
      }
      if (k >= 4) a.add('pfb-ef-m9', 'pfb-out');
      a.rm('pfb-ef-l6', 'pfb-on'); if (k === 6) a.flash('pfb-ef-l6');
      if (k === 4) a.flash('pfb-ef-v');
    },
    steps: [
      [['h1', 'def', 'ess'], '<b>生活防衛資金</b>は本当の緊急時のための現金です。金額は<b>必要な生活費</b>から決めます。アオイの場合は月¥150,000です。', 3800],
      [['h2', 'size', 'six'], '最初の目標は生活費の<b>3か月分</b>(¥450,000)。6か月分(¥900,000)ならさらに安心です。', 3800],
      [['h3', 'for', 'notfor'], '使うのは<b>失業・病気・急な修理</b>のとき。セールや旅行、予定できる出費には使いません。', 3600],
      [['h4', 'build'], '給料日ごとに¥50,000を<b>自動</b>で積み立てると、9か月で3か月分に届きます。', 3800],
      [['for'], '9か月目、ノートPCが故障。¥80,000をカードではなく<b>防衛資金から</b>払います。残高は¥370,000に減ります。', 4000],
      [['refill'], '<b>まず戻す</b>: あと2回の積立で¥470,000に戻してから、ほかの目標を再開します。', 3600],
      [['six'], '収入が不安定なら<b>6か月分以上</b>を目指します。フリーランスや、子どもがいて稼ぎ手が1人の家庭などです。', 3600],
      [['h5', 'where', 'safe'], '今日使える<b>別の普通預金口座</b>に置きます。悪い日に値下がりしているかもしれない株には入れません。', 3800],
      [[], 'まず現金: <b>備え</b>があれば悪い月が借金になりません。', 3200]
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pf-cash-flow': {
      facts: [
        ['額面', '何も引かれる前の給与。求人や内定通知に書かれる金額'],
        ['手取り', '社会保険料と税金を引いた後に口座に入る金額(手取り)'],
        ['固定費', '毎月ほぼ同じ費用: 家賃、スマホ、保険、サブスク'],
        ['変動費', '選択しだいで動く費用: 食費、交通費、外出'],
        ['余剰', '手取りからすべての支出を引いた額。マイナスなら収入以上に使ったということ'],
        ['貯蓄率', '余剰 ÷ 手取り。毎月見るシンプルな進み具合の数字']
      ],
      pitfalls: [
        '手取りではなく契約書の額面で計画する。',
        '年に1回の出費(保険の更新、贈り物、旅行)を忘れ、普通の月を「例外」と呼ぶ。',
        'カードの支出だけ記録し、現金・振込・アプリ決済を見落とす。',
        '2〜3か月の普通の月ではなく、たまたまの1か月で判断する。'
      ],
      uses: [
        '内定や引っ越しで本当に暮らしが良くなるかを確かめる。',
        '何かを削る前にお金の行き先を知る: まずデータ、それから判断。',
        '同じシンプルな数字でパートナーとお金の話をする。'
      ],
      interview: [
        { q: '額面ではなく手取りで計画するのはなぜ?', a: '社会保険料と税金の控除は手元に届かないからです。使ったり貯めたりできるのは手取りだけです。' },
        { q: '貯蓄率18%とはどういう意味?', a: 'すべての支出の後に手取りの18%が残るということ。ここでは¥275,000のうち¥50,000です。' },
        { q: 'マイナスの月、お金はどこから来る?', a: '借金(カードやローン)か貯金からです。どちらでも、その差は後で払うことになります。' }
      ]
    },
    'pf-budget': {
      facts: [
        ['予算', '月が始まる前に、手取りをどう使うかを決めた計画'],
        ['50/30/20', 'シンプルな出発点の比率: 必要費50%、ゆとり費30%、貯蓄と返済20%'],
        ['必要費', '生活と仕事に欠かせない費用: 住居、食費、光熱費、交通費'],
        ['ゆとり費', '自分で選ぶ費用: 外食、趣味、旅行、買い替え'],
        ['先取り貯蓄', '給料日に貯蓄を移し、残りを使う(先取り貯蓄)'],
        ['目的別積立', '旅行や更新料など、予定している出費のために毎月少しずつ取り分けるお金']
      ],
      pitfalls: [
        '大きな項目(家賃、スマホのプラン、保険)はそのままで、毎日の小さな楽しみを削る。',
        '「残った分」を貯める: たいてい何も残らない。',
        '厳しすぎる予算にして、2週目で崩れる。',
        '50/30/20を調整できる出発点ではなく、決まりとして扱う。'
      ],
      uses: [
        '給料日に貯蓄口座への自動振替を設定する。',
        '賃貸契約の前に、払える家賃を決める。',
        'サブスクや料金プランを年に1回見直す。'
      ],
      interview: [
        { q: '小さな項目より大きな項目を先に直すのはなぜ?', a: '家賃・スマホのプラン・保険を1つ変えるだけで、毎日の努力なしに毎月お金が浮きます。小さな節約はそこまで積み上がりません。' },
        { q: '「先取り貯蓄」は実際にはどうする?', a: '給料日に貯蓄へ自動で振り替え、残ったら貯めるのではなく、残りを使います。' },
        { q: '家賃が高くて必要費が60%。予算は失敗?', a: 'いいえ。たとえば60/20/20に比率を変え、時間をかけて一番大きな必要費を下げる方法を探します。' }
      ]
    },
    'pf-emergency-fund': {
      facts: [
        ['生活防衛資金', '失業・病気・急な修理など、本当の緊急時だけに使う現金'],
        ['必要な生活費', '悪い月でも毎月払わなければならない費用。目標額の基準'],
        ['3〜6か月分', 'よくある目標の幅。収入が不規則なときや1人で家族を支えるときは多めに'],
        ['流動性', '価値を失わずにどれだけ早くお金を使えるか。生活防衛資金には高い流動性が必要'],
        ['戻すルール', '使ったら、ほかの目標を再開する前に積み直す']
      ],
      pitfalls: [
        '必要なときにちょうど値下がりしているかもしれない株や投資信託に入れておく。',
        '日々の生活費と混ぜて、少しずつなくなる。',
        '車検や年会費など、予定できる出費に使う。',
        '備えのないまま投資し、緊急時に損をして売るか借金をする。'
      ],
      uses: [
        '急な修理代や医療費をカードの借金なしで払う。',
        '転職の間や、給付金が届くまでの期間をまかなう。',
        '悪い職場を辞めたり、悪い話を断ったりする自由をくれる。'
      ],
      interview: [
        { q: '収入ではなく必要な生活費を基準にするのはなぜ?', a: '緊急時にはゆとり費を削るので、まかなうべきは必要な生活費です。そのほうが目標にも早く届きます。' },
        { q: '増やすために投資しておかないのはなぜ?', a: '悪い日に満額で使えることが役目だからです。市場は失業が増えるのと同じ時期に下がることがよくあります。' },
        { q: '6か月分以上を目指すべき人は?', a: 'フリーランス、収入が不規則な人、扶養家族がいる1人の稼ぎ手、不安定な仕事の人です。' }
      ]
    }
  });
})();
