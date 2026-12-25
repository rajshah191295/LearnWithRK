/* Pharmaceuticals track — Intermediate lessons (level 'mid'): core processes, IT systems, data and KPIs.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or a jump
 * lands on the same picture as playback. All numbers on stage come from the fixed data below, with checks
 * that throw if they drift. People, companies and figures are fictional examples. General education, not
 * legal or medical advice. CSS: intermediate.css (every class and id prefixed tpharma-m-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpharma-m-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + P + 'li">' + h + '</div>'; };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('pharma ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide($$(off));
    if (on.length) a.show($$(on));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), P + c); else a.rm($(k), P + c); }); };
  var side = function (k, y) { return I($(k), 470, y || 40, '', { w: 310, cls: 'card gray ' + P + 'side hidden' }); };
  var card = function (k, x, y, w, html, t) { return I($(k), x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'card hidden' }); };
  var moral = function (k, text) { return I($(k), 20, 396, '<span>' + text + '</span>', { w: 760, cls: 'moral ' + P + 'moral hidden' }); };
  var node = function (k, x, y, w, h, b, s, t) { return I($(k), x, y, '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: P + 'node ' + (t || 'gray') + ' hidden' }); };
  var chip = function (k, x, y, w, h, t, c) { return I($(k), x, y, t, { w: w, h: h, cls: P + 'chip ' + (c || 'gray') + ' hidden' }); };
  var cap = function (k, x, y, w, t) { return I($(k), x, y, t, { w: w, cls: P + 'cap hidden' }); };
  var tag = function (k, x, y, w, t, c) { return I($(k), x, y, t, { w: w, cls: P + 'tag ' + (c || 'gray') + ' hidden' }); };
  var bar = function (k, x, y, w, h, t, c, out) { return I($(k), x, y, '<span>' + t + '</span>', { w: w, h: h, cls: P + 'bar ' + (c || 'gray') + (out ? ' ' + P + 'out' : '') + ' hidden' }); };
  var vbar = function (k, x, base, w, h, t, c) { return I($(k), x, base - h, '<span>' + t + '</span>', { w: w, h: h, style: 'align-items:flex-start;justify-content:center;padding-top:4px', cls: P + 'bar ' + (c || 'gray') + ' hidden' }); };
  var blab = function (k, x, y, w, h, t) { return I($(k), x, y, t, { w: w, h: h, cls: P + 'blab hidden' }); };
  var seg = function (k, x, y, w, h, s, b, c) { return I($(k), x, y, '<span>' + s + '</span>' + (b ? '<b>' + b + '</b>' : ''), { w: w, h: h, cls: P + 'seg ' + (c || 'gray') + ' hidden' }); };
  var row = function (k, x, y, w, i, t, c) { return I($(k), x, y, '<i>' + i + '</i><span>' + t + '</span>', { w: w, cls: P + 'row ' + (c || 'gray') + ' hidden' }); };
  var big = function (k, x, y, w, t, s, c) { return I($(k), x, y, t + (s ? '<small>' + s + '</small>' : ''), { w: w, cls: P + 'big ' + (c || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Running a clinical trial ======================= */
  var toCode = [
    '# 治験の運営',
    '依頼者が計画し、CRO と病院の施設が実施する',
    '',
    '# 立ち上げ',
    '- 治験実施計画書、そして施設ごとの倫理審査と契約',
    '- 施設の稼働：患者のスクリーニングを始められる',
    '',
    '# 登録',
    '- スクリーニングで各患者を基準に照らして確認する',
    '- スクリーニング脱落：患者が基準に合わない',
    '- 計画に対する登録数が、見るべき KPI',
    '',
    '# データ',
    '- 施設が EDC にデータを入力し、クエリで誤りを直す',
    '- モニターが原資料とデータを照合する',
    '- データベース固定：解析のためにデータを凍結',
    '',
    '# まとめ',
    '登録の遅れは、治験の遅延の最も多い原因'
  ];
  var toAt = finder('ph-trial-ops', toCode);
  /* HP-205 Phase III (fictional): 2,400 patients, 100 sites, 12 months of planned enrolment */
  var TO_PLAN_N = 2400, TO_SITES = 100, TO_MONTHS = 12;
  var TO_RATE = TO_PLAN_N / TO_MONTHS / TO_SITES;                 /* patients per site per month */
  var TO_ACT = [10, 30, 55, 75, 90, 100];                          /* sites active at the end of months 1..6 */
  var TO_SCR = 2250, TO_ENR = 1800, TO_FAIL = TO_SCR - TO_ENR, TO_SFR = Math.round(100 * TO_FAIL / TO_SCR);
  var TO_PLAN = [600, 1200, 1800, 2400], TO_REAL = [240, 720, 1200, 1800];   /* cumulative at months 3, 6, 9, 12 */
  var TO_PCT = Math.round(100 * TO_REAL[3] / TO_PLAN[3]);
  var TO_NOW = (TO_REAL[3] - TO_REAL[2]) / 3, TO_LEFT = TO_PLAN_N - TO_REAL[3], TO_MORE = TO_LEFT / TO_NOW;
  var TO_PAGES = 48000, TO_Q = 2400, TO_QR = 100 * TO_Q / TO_PAGES;
  var TO_LOCK = [['最終データ入力', 2, 'blue'], ['クエリ解決', 4, 'amber'], ['コーディングとレビュー', 2, 'purple']];
  var TO_LOCKW = sum(TO_LOCK.map(function (s) { return s[1]; }));
  if (TO_RATE !== 2 || TO_REAL[3] !== TO_ENR || TO_SFR !== 20 || TO_PCT !== 75 || TO_NOW !== 200 || TO_MORE !== 3 ||
    TO_QR !== 5 || TO_LOCKW !== 8 || TO_ACT[2] !== 55) throw new Error('ph-trial-ops: data');
  var TO_GX = function (k) { return 30 + k * 84; };
  var TO_H = function (v) { return Math.round(v * 0.1); };
  var TO_LX = []; TO_LOCK.reduce(function (x, s) { TO_LX.push(x); return x + s[1] * 50; }, 20);
  var TO_ALL = ['sp', 'cro', 'site', 'pt', 'irb', 'ach', 'sch', 'leg0', 'leg1', 'fc', 'fcl', 'edc', 'dm', 'mon', 'qr',
    'lh', 'lp', 'lk', 'side', 'moral'].concat(keys('st', 4), keys('a', 6), keys('al', 6), keys('sl', 3), keys('sb', 3), keys('p', 4),
    keys('r', 4), keys('ml', 4), keys('ls', 3), keys('k', 5));
  var TO_W = ['w0', 'w1', 'w2', 'w3'];
  var TO_WHO = ['sp', 'cro', 'site', 'pt', 'irb'];
  var TO_ENRL = ['leg0', 'leg1'].concat(keys('p', 4), keys('r', 4), keys('ml', 4));
  S.push({
    level: 'mid', id: 'ph-trial-ops', title: '治験の運営：施設、データ、KPI', pillar: '臨床開発の運営', file: 'trial-ops.md',
    tag: '治験は<b>100 の病院</b>にまたがるプロジェクトです。登録の速さときれいなデータが、終わる時期を決めます。',
    code: toCode.join('\n'),
    html: svg(wire($('w0'), 'M 150 81 L 165 81', {}) + wire($('w1'), 'M 295 81 L 310 81', {}) + wire($('w2'), 'M 375 112 L 375 170', {}) +
      wire($('w3'), 'M 295 201 L 310 201', {})) +
      node('sp', 20, 50, 130, 62, '治験依頼者', 'ホシ製薬', 'purple') +
      node('cro', 165, 50, 130, 62, 'CRO', '依頼者に代わって実施', 'blue') +
      node('site', 310, 50, 130, 62, '100 施設', '病院、医師', 'green') +
      node('pt', 310, 170, 130, 62, '患者', f('計画 {0} 人', num(TO_PLAN_N)), 'green') +
      node('irb', 165, 170, 130, 62, '倫理審査', '患者を守る', 'amber') +
      ['治験実施計画書', '倫理審査', '契約', '施設稼働'].map(function (t, k) {
        return chip('st' + k, 20 + k * 108, 270, 100, 44, t, k === 3 ? 'green' : 'gray');
      }).join('') +
      cap('ach', 20, 40, 430, f('各月末に稼働している施設（{0} 施設中）', TO_SITES)) +
      TO_ACT.map(function (v, k) {
        return vbar('a' + k, 40 + k * 66, 320, 46, Math.round(v * 2), v, k === 2 ? 'amber' : 'green') +
          cap('al' + k, 30 + k * 66, 328, 66, f('{0} か月目', k + 1));
      }).join('') +
      cap('sch', 20, 40, 430, 'スクリーニングの最初の 12 か月（HP-205、架空）') +
      [['スクリーニング', TO_SCR, 'blue'], ['脱落', TO_FAIL, 'red'], ['登録', TO_ENR, 'green']].map(function (r, k) {
        return blab('sl' + k, 20, 80 + k * 56, 120, 42, r[0]) + bar('sb' + k, 150, 80 + k * 56, Math.round(r[1] / 8), 42, num(r[1]), r[2]);
      }).join('') +
      tag('leg0', 20, 40, 180, '計画（累計）', 'purple') + tag('leg1', 210, 40, 130, '実績', 'blue') +
      TO_PLAN.map(function (v, k) {
        return vbar('p' + k, TO_GX(k), 340, 36, TO_H(v), num(v), 'purple') + vbar('r' + k, TO_GX(k) + 38, 340, 36, TO_H(TO_REAL[k]), num(TO_REAL[k]), 'blue') +
          cap('ml' + k, TO_GX(k), 346, 80, f('{0} か月目', 3 * (k + 1)));
      }).join('') +
      vbar('fc', TO_GX(4) + 18, 340, 40, TO_H(TO_PLAN_N), num(TO_PLAN_N), 'amber') +
      cap('fcl', TO_GX(4), 346, 80, f('{0} か月目', TO_MONTHS + TO_MORE)) +
      node('edc', 20, 80, 130, 62, '施設スタッフ', '来院データを入力', 'green') +
      node('dm', 165, 80, 130, 62, 'EDC', '入力ごとにチェック', 'blue') +
      node('mon', 310, 80, 130, 62, 'データマネージャー', 'クエリを発行', 'purple') +
      tag('qr', 20, 200, 420, f('{1} ページで {0} 件のクエリ = 100 ページあたり {2} 件', num(TO_Q), num(TO_PAGES), TO_QR), 'amber') +
      cap('lh', 20, 60, 430, '最終被験者の最終来院（LPLV）→ データベース固定') +
      TO_LOCK.map(function (s, k) { return seg('ls' + k, TO_LX[k], 110, s[1] * 50, 60, s[0], f('{0} 週', s[1]), s[2]); }).join('') +
      tag('lp', 20, 190, 130, 'LPLV · 0 週目', 'gray') + tag('lk', 290, 190, 150, f('固定 · {0} 週目', TO_LOCKW), 'green') +
      [['計画に対する登録', f('12 か月目に {0}%', TO_PCT), 'red'], ['3 か月目までの稼働施設', f('{1} 中 {0}', TO_ACT[2], TO_SITES), 'amber'],
        ['スクリーニング脱落率', f('{0}%', TO_SFR), 'gray'], ['100 ページあたりのクエリ', String(TO_QR), 'gray'], ['LPLV から固定まで', f('{0} 週', TO_LOCKW), 'green']].map(function (r, k) {
        return row('k' + k, 20, 40 + k * 64, 420, String(k + 1), '<b>' + r[0] + '</b>: ' + r[1], r[2]);
      }).join('') +
      side('side') +
      moral('moral', '登録の遅れは、治験の遅延の最も多い原因'),
    steps: [
      { line: toAt('# 治験の運営', '依頼者が計画し、CRO と病院の施設が実施する'), say: '<b>治験依頼者</b>（製薬会社）が治験に責任を持ちます。多くは <b>CRO</b> が運営し、各病院の<b>施設</b>の医師が患者を治療します。', run: function (a) {
        a.text($('side'), hd('誰が何をするか') + li('<b>依頼者</b>：治験を計画し、費用を払い、責任を持つ。') +
          li('<b>CRO</b>：開発業務受託機関。業務の一部を請け負う。') + li('<b>施設</b>：治験責任医師のいる病院やクリニック。'));
        paint(a, TO_ALL, TO_WHO.concat(['side'])); wires(a, TO_W, ['w0', 'w1', 'w2', 'w3']);
        a.send($('sp'), $('cro'), '計画書');
      }, wait: 3800 },
      { line: toAt('# 立ち上げ', '- 治験実施計画書、そして施設ごとの倫理審査と契約', '- 施設の稼働：患者のスクリーニングを始められる'), say: '患者が参加する前に、各施設で<b>倫理審査の承認</b>と<b>契約</b>が必要です。それがそろって初めて施設が<b>稼働</b>します。', run: function (a) {
        a.text($('side'), hd('立ち上げ') + li('<b>治験実施計画書</b>：誰に、どの用量で、どの検査を、いつ行うかの計画。') +
          li('<b>倫理審査</b>（治験審査委員会、IRB）：治験が安全で公正かを確認する。') + li('契約と予算がいちばん遅れやすい部分です。'));
        paint(a, TO_ALL, TO_WHO.concat(keys('st', 4), ['side'])); wires(a, TO_W, ['w0', 'w1', 'w2', 'w3']);
        a.flash($('st3'));
      }, wait: 3800 },
      { line: toAt('- 施設の稼働：患者のスクリーニングを始められる'), say: f('施設はゆっくりと稼働します。3 か月目の終わりでも稼働は <b>{1} 中 {0}</b> 施設だけなので、登録は計画より遅く始まります。', TO_ACT[2], TO_SITES), run: function (a) {
        a.text($('side'), hd('立ち上げが遅れる理由') + li('病院ごとに契約と審査の手順が違う。') +
          li('スタッフ、治験薬、トレーニングの準備が必要。') + li(f('計画では、稼働後 1 施設あたり月 {0} 人を見込んでいました。', TO_RATE)));
        paint(a, TO_ALL, ['ach', 'side'].concat(keys('a', 6), keys('al', 6))); wires(a, TO_W, []);
        a.flash($('a2'));
      }, wait: 3800 },
      { line: toAt('# 登録', '- スクリーニングで各患者を基準に照らして確認する', '- スクリーニング脱落：患者が基準に合わない'), say: f('12 か月で施設は {0} 人をスクリーニングします。<b>{1}</b> 人が基準に合わず、スクリーニング脱落率は <b>{2}%</b> です。', num(TO_SCR), num(TO_FAIL), TO_SFR), run: function (a) {
        a.text($('side'), hd('スクリーニング') + li('<b>選択基準</b>：参加できる人（年齢、診断、検査値）。') +
          li('<b>除外基準</b>：参加できない人（他の病気、他の薬）。') + li('厳しい基準は患者を守るが、登録を遅らせる。'));
        paint(a, TO_ALL, ['sch', 'side'].concat(keys('sl', 3), keys('sb', 3))); wires(a, TO_W, []);
        a.flash($('sb1'));
      }, wait: 4000 },
      { line: toAt('- 計画に対する登録数が、見るべき KPI'), say: f('計画では 12 か月目までに {0} 人でした。登録できたのは <b>{1}</b> 人だけで、<b>計画の {2}%</b> です。差は稼働施設が少なかった最初の数か月に生まれました。', num(TO_PLAN[3]), num(TO_REAL[3]), TO_PCT), run: function (a) {
        a.text($('side'), hd('登録曲線') + li('計画：初日から一直線。') +
          li('実際：最初は遅く、全施設が稼働すると速くなる。') + li('施設別・国別に毎週追うと、問題に早く気づける。'));
        paint(a, TO_ALL, TO_ENRL.concat(['side'])); wires(a, TO_W, []);
        a.flash($('r3'));
      }, wait: 4200 },
      { line: toAt('- 計画に対する登録数が、見るべき KPI'), say: f('現在の登録は<b>月 {0} 人</b>。残り {1} 人にあと {2} か月かかるので、登録終了は {4} か月目ではなく <b>{3}</b> か月目です。', TO_NOW, TO_LEFT, TO_MORE, TO_MONTHS + TO_MORE, TO_MONTHS), run: function (a) {
        a.text($('side'), hd('巻き返す方法') + li('登録の速い国で施設を追加する。') +
          li('施設の患者探しを支援する：紹介ネットワーク、患者レジストリ。') + li('安全上の理由なく多くの人を除外している基準を見直す。'));
        paint(a, TO_ALL, TO_ENRL.concat(['fc', 'fcl', 'side'])); wires(a, TO_W, []);
        a.flash($('fc'));
      }, wait: 4200 },
      { line: toAt('# データ', '- 施設が EDC にデータを入力し、クエリで誤りを直す', '- モニターが原資料とデータを照合する'), say: f('施設は来院データを <b>EDC</b> に入力します。値がおかしいと、自動チェックやデータマネージャーが<b>クエリ</b>を出します：ここでは 100 ページあたり {0} 件。', TO_QR), run: function (a) {
        a.text($('side'), hd('EDC とクエリ') + li('<b>EDC</b>：電子データ収集。治験のデータベース。') +
          li('<b>クエリ</b>：施設への質問。「この体重は正しいですか？」') + li('<b>モニター</b>（CRA）が入力値と病院の記録を照合する。'));
        paint(a, TO_ALL, ['edc', 'dm', 'mon', 'qr', 'side']); wires(a, TO_W, []);
        a.send($('edc'), $('dm'), 'データ');
        a.later(700, function () { a.send($('mon'), $('edc'), 'クエリ'); });
      }, wait: 4200 },
      { line: toAt('- データベース固定：解析のためにデータを凍結'), say: f('<b>最終被験者の最終来院</b>の後、チームは最後のデータを入力し、クエリを解決し、用語をコード化します。ここでは<b>データベース固定</b>はその {0} 週後です。', TO_LOCKW), run: function (a) {
        a.text($('side'), hd('データベース固定') + li('もう変更はできない：統計担当者が盲検を解いて解析できる。') +
          li('そして<b>主要結果（トップライン）</b>：治験は目標を達成したか？') + li('ここで 1 週短縮すれば、申請も 1 週早まる。'));
        paint(a, TO_ALL, ['lh', 'lp', 'lk', 'side'].concat(keys('ls', 3))); wires(a, TO_W, []);
        a.flash($('ls1'));
      }, wait: 4200 },
      { line: toAt('# まとめ', '登録の遅れは、治験の遅延の最も多い原因'), say: 'この 5 つの数字で簡単な<b>治験ダッシュボード</b>になります。遅れた治験は発売全体を遅らせるので、計画に対する登録が最優先です。', run: function (a) {
        a.text($('side'), hd('ダッシュボードの読み方') + li('<b>赤</b>：すぐ動く（施設追加、基準の修正）。') +
          li('<b>黄</b>：週ごとに注視する。') + li('同じ KPI を国別・施設別にも追う。'));
        paint(a, TO_ALL, keys('k', 5).concat(['side', 'moral'])); wires(a, TO_W, []);
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. GMP manufacturing and supply ======================= */
  var mfCode = [
    '# 分子から包装まで',
    '有効成分 → 錠剤 → 包装 → 出荷判定 → 患者',
    '',
    '# すべてのバッチを記録する',
    '- 製造記録に各工程、原材料、チェックを残す',
    '- QC がラボでサンプルを試験する',
    '- QA がすべてをレビューし、バッチを出荷判定する',
    '',
    '# 問題が起きたとき',
    '- 逸脱：工程が手順どおりに行われなかった',
    '- 根本原因を見つけ、CAPA を行う',
    '',
    '# 流通',
    '- 卸が病院と薬局に届ける',
    '- バイオ医薬品は 2〜8 °C のコールドチェーンで運ぶ',
    '',
    '# KPI',
    '- 直行率：逸脱のないバッチ',
    '- 出荷判定リードタイム：製造終了から出荷判定まで',
    '- OTIF：期日どおり・全量で届いた注文',
    '',
    '# まとめ',
    '品質は最後に試験で作るのではなく、工程の中で作り込む'
  ];
  var mfAt = finder('ph-gmp-supply', mfCode);
  /* Hoshi Pharma Kofu plant, one year (fictional) */
  var MF_ST = [['有効成分', 'purple'], ['錠剤', 'blue'], ['包装', 'blue'], ['QC 試験', 'amber'], ['QA 出荷判定', 'green'], ['卸', 'gray']];
  var MF_QC = ['含量', '溶出', '不純物', '微生物'];
  var MF_B = 200, MF_DEV = [['重大', 1, 'red'], ['中程度', 5, 'amber'], ['軽微', 18, 'gray']];
  var MF_ND = sum(MF_DEV.map(function (d) { return d[1]; })), MF_RFT = Math.round(100 * (MF_B - MF_ND) / MF_B);
  var MF_LT = [['QC 試験', 10, 'amber'], ['QA レビュー', 4, 'green']], MF_LTT = sum(MF_LT.map(function (s) { return s[1]; })), MF_LTG = 10;
  var MF_ORD = 5000, MF_OK = 4700, MF_OTIF = Math.round(100 * MF_OK / MF_ORD);
  if (MF_ND !== 24 || MF_RFT !== 88 || MF_LTT !== 14 || MF_OTIF !== 94 || MF_ST.length !== 6) throw new Error('ph-gmp-supply: data');
  var MF_PX = 400 / MF_B;
  var MF_ALL = ['dot', 'br', 'qa', 'dv', 'rc', 'cp', 'rfh', 'rf0', 'rf1', 'rft', 'lth', 'ltg', 'ltt', 'wh', 'hp', 'ph', 'cold', 'otif', 'side', 'moral']
    .concat(keys('c', 6), keys('q', 4), keys('d', 3), keys('lt', 2));
  var MF_W = ['w0', 'w1', 'w2', 'w3'];
  var mfFlow = function (a, k) {
    mark(a, keys('c', 6), k < 0 ? [] : ['c' + k], 'on');
    a.move($('dot'), 20 + (k < 0 ? 0 : k) * 72 + 26, 92);
  };
  S.push({
    level: 'mid', id: 'ph-gmp-supply', title: 'GMP 製造：バッチから薬局まで', pillar: '製造', file: 'gmp-supply.md',
    tag: 'すべてのバッチは、患者に届く前に品質部門が<b>記録し、試験し、出荷判定</b>します。',
    code: mfCode.join('\n'),
    html: svg(wire($('w0'), 'M 150 250 L 200 250', {}) + wire($('w1'), 'M 290 250 L 330 200', {}) + wire($('w2'), 'M 150 250 L 330 200', {}) +
      wire($('w3'), 'M 150 250 L 330 300', {})) +
      MF_ST.map(function (s, k) { return chip('c' + k, 20 + k * 72, 30, 68, 50, s[0], s[1]); }).join('') +
      I($('dot'), 46, 92, '', { w: 20, h: 20, cls: P + 'dot purple hidden' }) +
      card('br', 20, 130, 420, hd('製造記録 · バッチ K-0417（架空）') +
        li('原材料：使ったすべての原料のロット番号。') + li('工程：秤量、混合、打錠。誰が、いつ、どの機械で。') +
        li('工程内管理：錠剤の重さと硬さ。'), 'blue') +
      MF_QC.map(function (t, k) { return chip('q' + k, 20 + k * 106, 140, 100, 50, t + ' ✓', 'amber'); }).join('') +
      card('qa', 20, 210, 420, hd('QA 出荷判定') + li('製造記録、QC 結果、逸脱の有無をレビューします。') +
        li('日本：製造所が出荷判定を行い、その後、製造販売業者が市場への出荷を判定します（GQP）。'), 'green') +
      node('dv', 20, 220, 130, 60, '逸脱', '工程の不備', 'red') +
      node('rc', 200, 220, 90, 60, '根本原因', 'なぜ？', 'amber') +
      node('cp', 330, 170, 110, 60, 'CAPA', '是正と予防', 'green') +
      cap('rfh', 20, 140, 420, f('今年 {0} バッチ', MF_B)) +
      seg('rf0', 20, 170, (MF_B - MF_ND) * MF_PX, 50, '逸脱なし', num(MF_B - MF_ND), 'green') +
      seg('rf1', 20 + (MF_B - MF_ND) * MF_PX, 170, MF_ND * MF_PX, 50, '', num(MF_ND), 'red') +
      MF_DEV.map(function (d, k) { return tag('d' + k, 20 + k * 142, 240, 136, f('{0}: {1}', d[0], d[1]), d[2]); }).join('') +
      tag('rft', 20, 300, 420, f('直行率 = {0} ÷ {1} = {2}%', MF_B - MF_ND, MF_B, MF_RFT), 'green') +
      cap('lth', 20, 140, 420, '製造終了から出荷判定までの日数') +
      MF_LT.map(function (s, k) { return seg('lt' + k, 20 + (k ? MF_LT[0][1] * 28 : 0), 170, s[1] * 28, 50, s[0], f('{0} 日', s[1]), s[2]); }).join('') +
      tag('ltt', 20, 240, 200, f('合計 {0} 日', MF_LTT), 'amber') + tag('ltg', 240, 240, 200, f('目標 {0} 日', MF_LTG), 'green') +
      node('wh', 20, 220, 130, 60, '卸', '保管、配送', 'gray') +
      node('hp', 330, 170, 110, 60, '病院', '', 'blue') +
      node('ph', 330, 270, 110, 60, '薬局', '', 'blue') +
      tag('cold', 160, 340, 280, 'バイオ医薬品：ずっと 2〜8 °C', 'blue') +
      tag('otif', 20, 140, 420, f('OTIF = {0} ÷ {1} 件 = {2}%', num(MF_OK), num(MF_ORD), MF_OTIF), 'green') +
      side('side') +
      moral('moral', '品質は最後に試験で作るのではなく、工程の中で作り込む'),
    steps: [
      { line: mfAt('# 分子から包装まで', '有効成分 → 錠剤 → 包装 → 出荷判定 → 患者'), say: '薬は段階を踏んで作られます：<b>有効成分</b>、錠剤、包装。品質部門が<b>出荷判定</b>するまで、何も出て行きません。', run: function (a) {
        a.text($('side'), hd('2 種類の工場') + li('<b>原薬工場</b>：有効成分（原薬）を、多くは化学合成で作る。') +
          li('<b>製剤工場</b>：他の成分と混ぜて、錠剤、バイアル、注射剤にする。') + li('すべて <b>GMP</b>（Good Manufacturing Practice）のもとで行います。'));
        paint(a, MF_ALL, keys('c', 6).concat(['dot', 'side'])); wires(a, MF_W, []);
        mfFlow(a, 0); a.later(400, function () { mfFlow(a, 2); });
      }, wait: 3800 },
      { line: mfAt('# すべてのバッチを記録する', '- 製造記録に各工程、原材料、チェックを残す'), say: '各バッチには<b>製造記録</b>があります：すべての原材料、工程、人、機械、チェック。包装 1 つからでも、どう作られたかをたどれます。', run: function (a) {
        a.text($('side'), hd('なぜそこまで記録する？') + li('後で問題が起きたとき、記録で<b>どのバッチ</b>が影響を受けたかわかる。') +
          li('紙の記録の工場もあれば、MES の<b>電子製造記録</b>を使う工場もある。') + li('MES：製造実行システム。'));
        paint(a, MF_ALL, keys('c', 6).concat(['dot', 'br', 'side'])); wires(a, MF_W, []);
        mfFlow(a, 2);
      }, wait: 3800 },
      { line: mfAt('- QC がラボでサンプルを試験する', '- QA がすべてをレビューし、バッチを出荷判定する'), say: '<b>QC</b> は規格に照らしてサンプルを試験します。次に <b>QA</b> が全体をレビューし、出荷か不合格かを判定します。', run: function (a) {
        a.text($('side'), hd('QC と QA') + li('<b>QC</b>（品質管理）：ラボ試験。結果は LIMS に保管。') +
          li('<b>QA</b>（品質保証）：仕組みと記録を確認し、出荷判定に署名する。') + li('EU ではバッチを出荷判定する人を Qualified Person と呼びます。'));
        paint(a, MF_ALL, keys('c', 6).concat(keys('q', 4), ['dot', 'qa', 'side'])); wires(a, MF_W, []);
        mfFlow(a, 4);
      }, wait: 4200 },
      { line: mfAt('# 問題が起きたとき', '- 逸脱：工程が手順どおりに行われなかった', '- 根本原因を見つけ、CAPA を行う'), say: '工程が手順どおりに行われないと、スタッフは<b>逸脱</b>を記録します。QA が<b>根本原因</b>を見つけ、<b>CAPA</b> で直して再発を防ぎます。', run: function (a) {
        a.text($('side'), hd('CAPA') + li('<b>是正措置</b>：この問題を直す。') +
          li('<b>予防措置</b>：再発を防ぐ。') + li('例：ミキサーの運転が 5 分短かった。原因：わかりにくい画面。CAPA：新しい画面と教育。'));
        paint(a, MF_ALL, keys('c', 6).concat(['dv', 'rc', 'cp', 'side'])); wires(a, MF_W, ['w0', 'w1']);
        mark(a, keys('c', 6), [], 'on');
        a.flash($('dv'));
      }, wait: 4200 },
      { line: mfAt('# KPI', '- 直行率：逸脱のないバッチ'), say: f('今年、工場は {0} バッチを製造し、{1} バッチで逸脱がありました。<b>直行率</b>は <b>{2}%</b>。重大な逸脱 1 件が最も注目されます。', MF_B, MF_ND, MF_RFT), run: function (a) {
        a.text($('side'), hd('逸脱の分類') + li('<b>重大</b>：患者に害を与えうる。') + li('<b>中程度</b>：品質に影響しうる。') +
          li('<b>軽微</b>：品質に影響はないが、記録し傾向を見る。'));
        paint(a, MF_ALL, keys('c', 6).concat(['rfh', 'rf0', 'rf1', 'rft', 'side'], keys('d', 3))); wires(a, MF_W, []);
        a.flash($('rf1'));
      }, wait: 4200 },
      { line: mfAt('- 出荷判定リードタイム：製造終了から出荷判定まで'), say: f('完成したバッチは試験とレビューで <b>{0} 日</b>待ちます。目標は {1} 日です。出荷待ちの在庫は、まだ売れないお金です。', MF_LTT, MF_LTG), run: function (a) {
        a.text($('side'), hd('短縮する方法') + li('ラボの能力を、製造の後ではなく製造と一緒に計画する。') +
          li('<b>例外レビュー</b>：電子記録が確認の必要な点だけを示す。') + li('逸脱が減ればレビューも速くなる。'));
        paint(a, MF_ALL, keys('c', 6).concat(['lth', 'ltt', 'ltg', 'side'], keys('lt', 2))); wires(a, MF_W, []);
        a.flash($('ltt'));
      }, wait: 4200 },
      { line: mfAt('# 流通', '- 卸が病院と薬局に届ける', '- バイオ医薬品は 2〜8 °C のコールドチェーンで運ぶ'), say: '出荷された製品は<b>卸</b>へ行き、病院や薬局に届けられます。バイオ医薬品は 2〜8 °C の<b>コールドチェーン</b>が必要で、毎回の輸送に温度ロガーを入れます。', run: function (a) {
        a.text($('side'), hd('GDP') + li('<b>GDP</b>（Good Distribution Practice）：医薬品の保管と輸送のルール。') +
          li('すべての段階で、温度、セキュリティ、トレーサビリティ。') + li('シリアル番号は偽造品の発見と回収を速める。'));
        paint(a, MF_ALL, keys('c', 6).concat(['wh', 'hp', 'ph', 'cold', 'dot', 'side'])); wires(a, MF_W, ['w2', 'w3']);
        mfFlow(a, 5);
        a.send($('wh'), $('hp'), '製品');
      }, wait: 4200 },
      { line: mfAt('- OTIF：期日どおり・全量で届いた注文'), say: f('<b>OTIF</b> は期日どおり<b>かつ</b>全量で届いた注文を数えます：{1} 件中 {0} 件、<b>{2}%</b>。届かない注文は、薬のない患者を意味することがあります。', num(MF_OK), num(MF_ORD), MF_OTIF), run: function (a) {
        a.text($('side'), hd('供給の KPI') + li('<b>OTIF</b>：期日どおり・全量を 1 つの数字で。') +
          li('<b>欠品</b>：注文できない製品。') + li('<b>在庫日数</b>：今の在庫が何日もつか。'));
        paint(a, MF_ALL, keys('c', 6).concat(['otif', 'wh', 'hp', 'ph', 'side'])); wires(a, MF_W, ['w2', 'w3']);
        mfFlow(a, 5);
      }, wait: 4000 },
      { line: mfAt('# まとめ', '品質は最後に試験で作るのではなく、工程の中で作り込む'), say: '少数のサンプルを試験しても、すべての錠剤が良品とは証明できません。品質は<b>管理された工程</b>、訓練された人、記録から生まれ、QA が確認します。', run: function (a) {
        a.text($('side'), hd('工場のスコアカード') + li(f('直行率：<b>{0}%</b>', MF_RFT)) +
          li(f('出荷判定リードタイム：<b>{0} 日</b>（目標 {1}）', MF_LTT, MF_LTG)) + li(f('OTIF：<b>{0}%</b>', MF_OTIF)));
        paint(a, MF_ALL, keys('c', 6).concat(['br', 'side', 'moral'])); wires(a, MF_W, []);
        mfFlow(a, -1);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Systems map and data flow ======================= */
  var syCode = [
    '# 1 つの薬に多くのシステム',
    'バリューチェーンの各段階にそれぞれのシステムがある',
    '',
    '# R&D',
    '- ELN：電子実験ノート',
    '- LIMS：ラボのサンプルと結果',
    '',
    '# 臨床',
    '- CTMS が治験を管理し、EDC が患者データを集める',
    '- IRT が患者を無作為化し、治験薬を送る',
    '',
    '# 薬事',
    '- RIM が申請と承認を管理する',
    '',
    '# 製造と供給',
    '- MES がバッチを実行し、ERP が原材料と注文を計画する',
    '',
    '# 安全性と営業',
    '- 安全性データベースが有害事象の症例を保存する',
    '- CRM が MR を支える',
    '',
    '# データ基盤',
    '- データレイクが全体をつなぎ、製品のマスターデータを持つ',
    '',
    '# GxP システムはバリデーションが必要',
    '- バリデーションの労力は、患者とデータへのリスクに応じて決める',
    '',
    '# まとめ',
    '1 つの製品コードが、ラボから患者まですべてのシステムをつなぐ'
  ];
  var syAt = finder('ph-systems', syCode);
  /* lanes: [label, [[key, name, sub, gxp]]] */
  var SY_LN = [
    ['研究開発', [['eln', 'ELN', '実験ノート', 0], ['lims', 'LIMS', 'サンプル', 1]]],
    ['臨床', [['ctms', 'CTMS', '治験計画', 1], ['edc', 'EDC', '患者データ', 1], ['irt', 'IRT', '無作為化', 1]]],
    ['薬事', [['rim', 'RIM', '申請', 1]]],
    ['製造・供給', [['mes', 'MES', 'バッチ', 1], ['erp', 'ERP', '注文', 1]]],
    ['安全性 · 営業', [['safe', '安全性 DB', '症例', 1], ['crm', 'CRM', 'MR', 0]]]
  ];
  var SY_SYS = []; SY_LN.forEach(function (l, r) { l[1].forEach(function (s, c) { SY_SYS.push({ k: s[0], n: s[1], s: s[2], g: s[3], r: r, c: c }); }); });
  var SY_N = SY_SYS.length, SY_G = SY_SYS.filter(function (s) { return s.g; }).map(function (s) { return s.k; });
  if (SY_N !== 10 || SY_G.length !== 8 || SY_LN.length !== 5) throw new Error('ph-systems: data');
  var SY_KEYS = SY_SYS.map(function (s) { return s.k; });
  var syLane = function (r) { return SY_SYS.filter(function (s) { return s.r <= r; }).map(function (s) { return s.k; }).concat(keys('ln', r + 1)); };
  var SY_ALL = ['dl', 'pc', 'side', 'moral'].concat(SY_KEYS, keys('ln', 5));
  var SY_ON = function (a, r) { mark(a, SY_KEYS, SY_SYS.filter(function (s) { return s.r === r; }).map(function (s) { return s.k; }), 'on'); };
  S.push({
    level: 'mid', id: 'ph-systems', title: '製薬のシステムマップとデータの流れ', pillar: 'IT システム', file: 'systems.md',
    tag: 'アーキテクチャの例：<b>段階ごとに 1 つのシステム</b>があり、製品と患者のデータでつながり、その多くが GxP の対象です。',
    code: syCode.join('\n'),
    html: SY_LN.map(function (l, r) { return I($('ln' + r), 20, 40 + r * 60, l[0], { w: 88, h: 48, cls: P + 'lane hidden' }); }).join('') +
      SY_SYS.map(function (s) { return node(s.k, 112 + s.c * 110, 40 + s.r * 60, 104, 48, s.n, s.s, ['purple', 'blue', 'amber', 'gray', 'green'][s.r]); }).join('') +
      node('dl', 20, 340, 420, 44, 'データ基盤', 'データレイク · 製品マスター · レポート', 'purple') +
      tag('pc', 112, 8, 328, '製品コード HP-205 がすべてをつなぐ', 'purple') +
      side('side') +
      moral('moral', '1 つの製品コードが、ラボから患者まですべてのシステムをつなぐ'),
    steps: [
      { line: syAt('# 1 つの薬に多くのシステム', 'バリューチェーンの各段階にそれぞれのシステムがある'), say: f('製薬会社は<b>段階ごとにシステム</b>を動かしています。このマップは 5 つのレーンに代表的な {0} 個と、その下のデータ基盤を示します。', SY_N), run: function (a) {
        a.text($('side'), hd('マップの読み方') + li('各行がバリューチェーンの 1 段階。') +
          li('箱はシステム。多くはソフトウェアとして購入し、クラウドのことも多い。') + li('下のデータ基盤がそれらをつなぐ。'));
        paint(a, SY_ALL, SY_KEYS.concat(keys('ln', 5), ['dl', 'side'])); mark(a, SY_KEYS, [], 'on'); mark(a, SY_KEYS, [], 'gxp');
      }, wait: 3800 },
      { line: syAt('# R&D', '- ELN：電子実験ノート', '- LIMS：ラボのサンプルと結果'), say: '<b>研究開発</b>では、科学者が実験を <b>ELN</b> に記録します。<b>LIMS</b> は研究と工場のラボでサンプルと試験結果を管理します。', run: function (a) {
        a.text($('side'), hd('研究開発のデータ') + li('<b>ELN</b>：実験、方法、結果。誰が何を発明したかの証拠。') +
          li('<b>LIMS</b>：ラボ情報管理システム。') + li('分子のデータは特許と申請資料につながる。'));
        paint(a, SY_ALL, syLane(0).concat(['side'])); SY_ON(a, 0); mark(a, SY_KEYS, [], 'gxp');
      }, wait: 3800 },
      { line: syAt('# 臨床', '- CTMS が治験を管理し、EDC が患者データを集める', '- IRT が患者を無作為化し、治験薬を送る'), say: '<b>臨床</b>のシステムが治験を動かします。<b>CTMS</b> は施設と来院を管理し、<b>EDC</b> は患者データを持ち、<b>IRT</b> は各患者に治療を割り付けます。', run: function (a) {
        a.text($('side'), hd('臨床のデータ') + li('<b>CTMS</b>：治験管理システム。') +
          li('<b>IRT</b>：インタラクティブ応答技術。無作為化し、治験薬キットを施設に送る。') + li('患者データはプライバシー保護のため<b>コード化</b>（氏名なし）される。'));
        paint(a, SY_ALL, syLane(1).concat(['side'])); SY_ON(a, 1); mark(a, SY_KEYS, [], 'gxp');
        a.send($('irt'), $('edc'), 'キット番号');
      }, wait: 4000 },
      { line: syAt('# 薬事', '- RIM が申請と承認を管理する'), say: '<b>RIM</b> は各国のすべての申請、承認、添付文書を管理します。申請資料は電子 CTD 形式（eCTD）で作成します。', run: function (a) {
        a.text($('side'), hd('薬事のデータ') + li('<b>RIM</b>：薬事情報管理。') +
          li('どの製品が、どこで、何に、どの添付文書で承認されているか。') + li('工場はその国で承認されたものしか出荷できない。'));
        paint(a, SY_ALL, syLane(2).concat(['side'])); SY_ON(a, 2); mark(a, SY_KEYS, [], 'gxp');
      }, wait: 3800 },
      { line: syAt('# 製造と供給', '- MES がバッチを実行し、ERP が原材料と注文を計画する'), say: '<b>MES</b> は作業者を各バッチの工程に沿って案内します。<b>ERP</b> は原材料、在庫、注文、お金を計画します。', run: function (a) {
        a.text($('side'), hd('工場のデータ') + li('<b>MES</b>：電子製造記録と機械データ。') +
          li('<b>ERP</b>：購買、在庫、財務。バッチの状態（出荷待ち / 出荷可）。') + li('LIMS の結果が出荷判定につながる。'));
        paint(a, SY_ALL, syLane(3).concat(['side'])); SY_ON(a, 3); mark(a, SY_KEYS, [], 'gxp');
        a.send($('mes'), $('erp'), 'バッチ完了');
      }, wait: 3800 },
      { line: syAt('# 安全性と営業', '- 安全性データベースが有害事象の症例を保存する', '- CRM が MR を支える'), say: '<b>安全性データベース</b>は報告されたすべての副作用を保存します。<b>CRM</b> は MR の訪問を計画し、MR は安全性情報も伝えます。', run: function (a) {
        a.text($('side'), hd('安全性と営業のデータ') + li('安全性の症例は治験、医師、患者、論文から届く。') +
          li('副作用を聞いた MR は、すぐに伝えなければならない。') + li('そのため CRM と安全性データベースはつながっている。'));
        paint(a, SY_ALL, syLane(4).concat(['side'])); SY_ON(a, 4); mark(a, SY_KEYS, [], 'gxp');
        a.send($('crm'), $('safe'), '報告');
      }, wait: 4000 },
      { line: syAt('# データ基盤', '- データレイクが全体をつなぎ、製品のマスターデータを持つ'), say: '<b>データ基盤</b>はレポートと分析のためにデータのコピーを集めます。<b>製品マスター</b>により、どのシステムでも同じ製品を指すようになります。', run: function (a) {
        a.text($('side'), hd('マスターデータ') + li('どこでも 1 つの製品コード、施設コード、国コード。') +
          li('それがないと、売上、供給、安全性をつなげない。') + li('基盤からのレポートにもアクセス管理が必要。'));
        paint(a, SY_ALL, syLane(4).concat(['dl', 'pc', 'side'])); mark(a, SY_KEYS, [], 'on'); mark(a, SY_KEYS, [], 'gxp');
        a.send($('edc'), $('dl'), 'データ');
        a.later(500, function () { a.send($('erp'), $('dl'), 'データ'); });
      }, wait: 4000 },
      { line: syAt('# GxP システムはバリデーションが必要', '- バリデーションの労力は、患者とデータへのリスクに応じて決める'), say: f('ここでは <b>{1} 中 {0}</b> のシステムが GxP（破線）です：患者の安全、製品の品質、治験データに影響します。意図した用途に合わせて<b>バリデーション</b>が必要です。', SY_G.length, SY_N), run: function (a) {
        a.text($('side'), hd('コンピュータ化システムバリデーション') + li('システムが期待どおりに動くことを示し、その状態を保つ。') +
          li('リスクが高いところは多く、低いところは少なく試験する。') + li('すべての変更は変更管理を通す。'));
        paint(a, SY_ALL, syLane(4).concat(['dl', 'pc', 'side'])); mark(a, SY_KEYS, [], 'on'); mark(a, SY_KEYS, SY_G, 'gxp');
      }, wait: 4200 },
      { line: syAt('# まとめ', '1 つの製品コードが、ラボから患者まですべてのシステムをつなぐ'), say: 'このマップを覚えれば、どの製薬 IT プロジェクトも位置づけられます：どのレーンか、どのデータか、<b>GxP</b> のルールが適用されるか。', run: function (a) {
        a.text($('side'), hd('よくあるプロジェクト') + li('EDC や安全性データベースをクラウドへ移す。') +
          li('需要計画のために売上と供給のデータをつなぐ。') + li('紙の製造記録を MES に置き換える。'));
        paint(a, SY_ALL, syLane(4).concat(['dl', 'pc', 'side', 'moral'])); mark(a, SY_KEYS, [], 'on'); mark(a, SY_KEYS, SY_G, 'gxp');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ph-trial-ops': {
      facts: [['治験依頼者', '治験に責任を持つ会社（治験依頼者）'], ['CRO', '開発業務受託機関。治験業務を請け負う'],
        ['施設 / 治験責任医師', '病院と、そこで治験に責任を持つ医師'], ['スクリーニング脱落', 'スクリーニングを受けたが基準に合わない患者'],
        ['EDC', '電子データ収集：治験のデータベース'], ['データベース固定', 'それ以降、治験データを変更できなくなる時点']],
      pitfalls: ['登録を初日からの一直線で計画する：施設はゆっくり稼働する。', '合計だけを見る：1 か国や少数の施設が差の大半を生むことが多い。',
        'クエリを最後までためる：データベース固定が遅れる。'],
      uses: ['スタディマネージャー向けの週次の治験ダッシュボード。', '過去の登録実績で国と施設を選ぶ。'],
      interview: [{ q: '第 III 相試験の登録が計画の 75% です。どうしますか？', a: '差がどこにあるか（国、施設、脱落理由ごと）を突き止め、速い地域で施設を追加し、施設の患者探しを支援し、安全上の理由なく多くの人を除外している基準を見直します。そして終了日を予測し直します。' },
        { q: 'データベース固定とは何で、なぜ重要ですか？', a: '解析できるように治験データを凍結することです。最終被験者の最終来院から固定までの期間は、申請までのクリティカルパス上にあります。' }]
    },
    'ph-gmp-supply': {
      facts: [['GMP', 'Good Manufacturing Practice：医薬品製造のルール'], ['製造記録', '1 つのバッチがどう作られたかの完全な記録'],
        ['QC / QA', 'ラボ試験 / 品質システム全体と出荷判定'], ['逸脱', '承認された手順からの逸脱'],
        ['CAPA', '是正措置・予防措置'], ['OTIF', 'On time in full：約束どおりに届いた注文の割合']],
      pitfalls: ['逸脱の症状だけを直し、再発させる。', '軽微として傾向分析なしに閉じた逸脱があるのに「直行」と数える。',
        'コールドチェーンは卸ではなく薬局の冷蔵庫で終わることを忘れる。'],
      uses: ['例外レビュー付きの電子製造記録。', '直行率、リードタイム、OTIF の工場ダッシュボード。'],
      interview: [{ q: 'QC と QA の違いは何ですか？', a: 'QC はラボで規格に照らしてサンプルを試験します。QA は品質システムの責任者で、記録、逸脱、結果をレビューし、バッチを出荷するか判定します。' },
        { q: '最終製品をもっと試験すればよいのでは？', a: '試験で確認できるのはサンプルだけです。すべての製品が良品だという確信は、バリデーションされ管理された工程と完全な記録から生まれるので、品質は作り込む必要があります。' }]
    },
    'ph-systems': {
      facts: [['ELN / LIMS', '実験ノート / ラボのサンプルと結果のシステム'], ['CTMS / EDC / IRT', '治験管理 / 患者データ / 無作為化と治験薬供給'],
        ['RIM', '薬事情報管理'], ['MES / ERP', 'バッチ実行 / 計画、在庫、財務'],
        ['安全性データベース', 'ファーマコビジランスのために有害事象の症例を保存する'], ['CSV', 'コンピュータ化システムバリデーション：GxP システムが使用に適することを示す']],
      pitfalls: ['クラウドの GxP システムはベンダーだけでバリデーション済みとみなす：責任は利用企業に残る。', '製品マスターを決める前にレポートを作る。',
        '変更管理なしにバリデーション済みのシステムを変更する。'],
      uses: ['新しい IT プロジェクトをバリューチェーン上に位置づける。', 'どのシステムにバリデーションと監査証跡が必要か計画する。'],
      interview: [{ q: '製薬会社で通常 GxP になるのはどのシステムですか？', a: '患者の安全、製品の品質、治験データに影響するものです：LIMS、EDC、IRT、CTMS、MES、ERP の品質部分、RIM、安全性データベース。純粋な営業用 CRM は通常対象外ですが、安全性報告の連携部分は対象です。' },
        { q: '製薬でマスターデータが重要なのはなぜですか？', a: '製品、施設、国がどのシステムでも同じ意味でなければ、バッチをたどり、売上と供給をつなぎ、製品ごとの安全性症例を数えることができないからです。' }]
    }
  });
})();
