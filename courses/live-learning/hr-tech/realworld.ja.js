/* Human Resources & HR Tech track: Real-world lessons (level 'pro'): a client project moving payroll to the cloud,
 * the Japanese HR calendar (the yearly rhythm every HR system must follow), and a payroll incident handled end to end.
 * Uses the THR helper kit from core.js. Notes are [key, text] pairs found by key.
 * Every step paints its full end state; every number comes from fixed data with checks that throw.
 * People, companies and figures are fictional examples (Hoshino Logistics, Kumo Foods). General education, not legal advice.
 * CSS: realworld.css (every class and id prefixed thrtech-). */
(function () {
  'use strict';
  var T = window.THR, I = T.I, svg = T.svg, wire = T.wire;
  var f = T.f, yen = T.yen, num = T.num, hd = T.hd, li = T.li, fld = T.fld, kv = T.kv, paint = T.paint, wires = T.wires, mark = T.mark;
  var S = [];

  /* ======================= 1. Client case: moving payroll to the cloud ======================= */
  var A_N = T.notes('payroll-migration', [
    ['h1', '# 顧客: ホシノ物流'],
    ['d1', '従業員1,200人、2008年からのサーバーで給与計算'],
    ['d2', '目標: ベンダーのサポート終了前にクラウド給与へ'],
    ['s0', ''],
    ['h2', '# カレンダーに合わせて計画'],
    ['p1', '- 本稼働は10月: 4月でも12月でもなく'],
    ['p2', '- 年初からの給与と税も移す'],
    ['s1', ''],
    ['h3', '# 並行稼働'],
    ['r1', '- 同じ入力を両方のシステムで、全給与明細を比較'],
    ['r2', '- 差異はすべて、直すか説明する'],
    ['s2', ''],
    ['h4', '# Go / No-Go'],
    ['g1', '- 説明のつかない差異0件'],
    ['g2', '- 振込ファイルと会計仕訳をテスト済み'],
    ['g3', '- 顧客の給与責任者が承認'],
    ['s3', ''],
    ['h5', '# まとめ'],
    ['t1', 'すべての差異が説明できるまで並行稼働']
  ]);
  var A_HC = 1200;
  var A_MON = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月'];
  /* phases: [name, first month, months, tone] */
  var A_PH = [['要件整理', 0, 2, 'gray'], ['構築・データ', 2, 4, 'blue'], ['並行稼働', 6, 3, 'amber'], ['本稼働', 9, 1, 'green']];
  /* parallel runs: [name, payslips that differ] */
  var A_RUN = [['1回目 · 7月', 46], ['2回目 · 8月', 11], ['3回目 · 9月', 0]];
  var A_C1 = [['端数処理のルール', 18], ['手当コードの漏れ', 15], ['保険等級の誤り', 9], ['通勤定期の期間', 4]];
  var A_C2 = [['月の途中の入社者', 7], ['遡及払い', 4]], A_EXPL = 2;
  var match = function (d) { return (A_HC - d) / A_HC; };
  T.check(T.sum(A_C1.map(function (c) { return c[1]; })) === A_RUN[0][1] && T.sum(A_C2.map(function (c) { return c[1]; })) === A_RUN[1][1] &&
    T.pct(match(A_RUN[0][1])) === '96.2%' && T.pct(match(A_RUN[1][1])) === '99.1%' && A_PH[3][1] === 9 &&
    A_PH.every(function (p, k) { return k === 0 || p[1] === A_PH[k - 1][1] + A_PH[k - 1][2]; }), 'payroll-migration');
  var A_X0 = 130, A_MW = 33, A_PY = function (k) { return 50 + 32 * k; }, A_DPX = 6;
  var A_M = T.ids('thrtech-mg-m', 10), A_PL = T.ids('thrtech-mg-pl', 4), A_PB = T.ids('thrtech-mg-pb', 4);
  var A_RL = T.ids('thrtech-mg-rl', 3), A_RB = T.ids('thrtech-mg-rb', 3);
  var A_ALL = A_M.concat(A_PL, A_PB, A_RL, A_RB, ['thrtech-mg-now', 'thrtech-mg-gate', 'thrtech-mg-side', 'thrtech-mg-moral']);
  /* o: { bars, now (month index or -1), runs (count), gate: tone|'' , side, moral } */
  var aShow = function (a, o) {
    A_PH.forEach(function (p, k) { a.css('thrtech-mg-pb' + k, 'width', (o.bars ? p[2] * A_MW - 2 : 0) + 'px'); });
    a.css('thrtech-mg-now', 'left', (A_X0 + A_MW * (o.now + 1) - 1) + 'px');
    A_RUN.forEach(function (r, k) {
      var on = k < (o.runs || 0);
      a.css('thrtech-mg-rb' + k, 'width', (on ? Math.max(r[1] * A_DPX, 96) : 0) + 'px');
      a.text('thrtech-mg-rb' + k, '<span>' + (on ? (r[1] ? f('差異{0}件', r[1]) : '0 ✓') : '') + '</span>');
      T.tone(a, 'thrtech-mg-rb' + k, r[1] ? (r[1] > 20 ? 'red' : 'amber') : 'green');
    });
    a.text('thrtech-mg-side', o.side);
    var on = A_M.concat(A_PL, ['thrtech-mg-side']);
    if (o.bars) on = on.concat(A_PB);
    if (o.now >= 0) on.push('thrtech-mg-now');
    if (o.runs) on = on.concat(A_RL.slice(0, o.runs), A_RB.slice(0, o.runs));
    if (o.gate) { on.push('thrtech-mg-gate'); T.tone(a, 'thrtech-mg-gate', o.gate); a.text('thrtech-mg-gate', o.gateText); }
    if (o.moral) on.push('thrtech-mg-moral');
    paint(a, A_ALL, on);
  };
  S.push({
    level: 'pro', id: 'payroll-migration', title: '顧客事例: 給与計算をクラウドへ移す', pillar: '顧客プロジェクト', file: 'migration.md',
    tag: '給与の移行は、最初の給料日という一日で評価されます。カレンダーに合わせて計画し、すべての差異が説明できるまで<b>両方のシステムを並行稼働</b>させます。',
    code: A_N.code,
    html: A_MON.map(function (m, k) { return I('thrtech-mg-m' + k, A_X0 + A_MW * k, 22, m, { w: A_MW, cls: 'thrtech-cap thrtech-mid hidden' }); }).join('') +
      A_PH.map(function (p, k) {
        return I('thrtech-mg-pl' + k, 10, A_PY(k), p[0], { w: 112, h: 26, cls: 'thrtech-blab hidden' }) +
          I('thrtech-mg-pb' + k, A_X0 + A_MW * p[1], A_PY(k), '', { w: 0, h: 26, cls: 'thrtech-bar ' + p[3] + ' hidden' });
      }).join('') +
      I('thrtech-mg-now', A_X0, 42, '', { w: 2, h: 136, cls: 'thrtech-line red hidden' }) +
      A_RUN.map(function (r, k) {
        return I('thrtech-mg-rl' + k, 10, 206 + 40 * k, r[0], { w: 112, h: 30, cls: 'thrtech-blab hidden' }) +
          I('thrtech-mg-rb' + k, A_X0, 206 + 40 * k, '', { w: 0, h: 30, cls: 'thrtech-bar red hidden' });
      }).join('') +
      I('thrtech-mg-gate', 14, 334, '', { w: 452, cls: 'thrtech-tag gray hidden' }) +
      T.side('thrtech-mg-side') +
      T.moral('thrtech-mg-moral', 'すべての差異が説明できるまで並行稼働'),
    steps: [
      { line: A_N.at('h1', 'd1', 'd2'), say: f('顧客のホシノ物流は、2008年に買った給与サーバーで<b>{0}</b>人に給与を払っています。ベンダーのサポートは来春で終わります。', num(A_HC)), run: function (a) {
        aShow(a, { now: -1, side: hd('顧客') + li(f('従業員{0}人、関東一円のトラックと倉庫。', num(A_HC))) +
          li('古いサーバーの給与計算と、その周りにたくさんのExcel。', 'thrtech-no') + li('目標: 期限どおりに、給料日の間違いなしでクラウド給与へ。') });
      }, wait: 3800 },
      { line: A_N.at('h2', 'p1'), say: '計画は<b>10月</b>の本稼働から逆算します。4月 (入社者と料率の変更) でも、12月 (年末調整) でもありません。', run: function (a) {
        aShow(a, { bars: 1, now: -1, side: hd('なぜ10月?') + li('4月: 何百人もの入社と新しい料率。忙しすぎる。', 'thrtech-no') +
          li('12月: 年末調整。リスクが高すぎる。', 'thrtech-no') + li('10月なら、その前に並行稼働を3回、12月の前に通常の月を2回確保できる。', 'thrtech-yes') });
      }, wait: 4200 },
      { line: A_N.at('p2'), say: 'データ移行: 従業員マスター、給与履歴、そして<b>年初から</b>の給与と税。12月の年末調整は1年全体が対象だからです。', run: function (a) {
        aShow(a, { bars: 1, now: 5, side: hd('移すもの') + kv([['従業員', num(A_HC)], ['給与項目', '給与、手当'], ['年初から', '1〜9月の給与と税']]) +
          li('年初からの数字がないと、12月の年末調整が全員分間違います。', 'thrtech-no') });
      }, wait: 4200 },
      { line: A_N.at('h3', 'r1'), say: f('7月: 1回目の<b>並行稼働</b>。両方のシステムに同じ入力を与え、全員の手取りを比べます。{0}枚が一致しません (一致率{1})。', A_RUN[0][1], T.pct(match(A_RUN[0][1]))), run: function (a) {
        aShow(a, { bars: 1, now: 6, runs: 1, side: hd('並行稼働 1回目') + kv([['給与明細', num(A_HC)], ['手取りが一致', num(A_HC - A_RUN[0][1])], ['不一致', String(A_RUN[0][1]), 1]]) +
          li('旧システムは引き続き給与を払い、新システムはその横で動きます。') });
      }, wait: 4200 },
      { line: A_N.at('r2'), say: '差異にはそれぞれ原因をつけます。ほとんどは<b>設定</b>の問題: 端数処理、手当コードの漏れ、保険等級の誤り。', run: function (a) {
        aShow(a, { bars: 1, now: 6, runs: 1, side: hd('原因 (1回目)') + kv(A_C1.map(function (c) { return [c[0], String(c[1])]; }).concat([['合計', String(A_RUN[0][1]), 1]])) +
          li('給与明細ではなくルールを直す: 1つのルール修正で多くの行が直ります。', 'thrtech-yes') });
      }, wait: 4200 },
      { line: A_N.at('r2'), say: f('8月: 残る差異は<b>{0}</b>件で、月の途中の入社者と遡及払いが原因です。それぞれ直すか再テストします。', A_RUN[1][1]), run: function (a) {
        aShow(a, { bars: 1, now: 7, runs: 2, side: hd('原因 (2回目)') + kv(A_C2.map(function (c) { return [c[0], String(c[1])]; }).concat([['合計', String(A_RUN[1][1]), 1]])) +
          li(f('一致率: {0}', T.pct(match(A_RUN[1][1])))) });
      }, wait: 4000 },
      { line: A_N.at('h4', 'g1', 'g2', 'g3'), say: f('9月: <b>説明のつかない</b>差異は0件。{0}件は残りますが、そこは旧システムの誤りで、顧客も同意しています。判定はGoです。', A_EXPL), run: function (a) {
        aShow(a, { bars: 1, now: 8, runs: 3, gate: 'green', gateText: '<b>GO</b> · 4つのチェックすべて合格',
          side: hd('Go / No-Go チェックリスト') + li('説明のつかない差異0件 ✓', 'thrtech-yes') + li('銀行が振込ファイルを受け付けた ✓', 'thrtech-yes') +
            li('会計仕訳が給与の合計と一致 ✓', 'thrtech-yes') + li('顧客の給与責任者が承認 ✓', 'thrtech-yes') });
      }, wait: 4400 },
      { line: A_N.at('g3'), say: '10月: 新しいシステムで本番の給与を払います。チームは<b>最初の給料日</b>を注意深く見守り、問い合わせ用に旧システムを参照専用で残します。', run: function (a) {
        aShow(a, { bars: 1, now: 9, runs: 3, gate: 'green', gateText: '<b>LIVE</b> · 10月25日に最初の給料日',
          side: hd('ハイパーケア') + li('最初の2回の給料日は従業員向けのヘルプライン。') + li('旧システムは履歴と問い合わせのため参照専用で保持。') +
            li('12月の年末調整が最後のテストです。', 'thrtech-yes') });
      }, wait: 4000 },
      { line: A_N.at('h5', 't1'), say: 'カレンダーに合わせて計画し、履歴を移し、すべての差異を直すか説明できるまで<b>並行稼働</b>します。', run: function (a) {
        aShow(a, { bars: 1, now: 9, runs: 3, gate: 'green', gateText: '<b>LIVE</b> · 10月25日に最初の給料日', moral: 1,
          side: hd('次の顧客への教訓') + li('Go/No-Goのチェックは初日に合意する。') + li('差異は合計だけでなく原因別に数える。') + li('本稼働に4月や12月は決して選ばない。') });
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The Japanese HR calendar ======================= */
  var B_N = T.notes('japan-hr-year', [
    ['h1', '# 日本の人事の1年'],
    ['d1', '会計年度も学校の年度も: 4月から3月'],
    ['s0', ''],
    ['h2', '# 月ごとに'],
    ['m1', '- 4月: 新卒が一斉に入社'],
    ['m2', '- 6月: 新しい住民税額、夏の賞与'],
    ['m3', '- 7月: 社会保険の算定基礎届、労働保険の年度更新'],
    ['m4', '- 9月: 新しい保険の等級を適用'],
    ['m5', '- 10月: 翌年4月入社の内定'],
    ['m6', '- 11〜12月: 年末調整、冬の賞与'],
    ['m7', '- 1月: 源泉徴収票、市区町村への給与支払報告書'],
    ['m8', '- 3月: 翌年卒業の学生向けの採用が始まる'],
    ['s1', ''],
    ['h3', '# 人事システムにとって'],
    ['x1', '- 繁忙期: 4月、6〜7月、11〜1月'],
    ['x2', '- 繁忙期に本稼働や大きな変更はしない'],
    ['s2', ''],
    ['h4', '# まとめ'],
    ['t1', '人事システムを変える前にカレンダーを知る']
  ]);
  /* months starting in April (fiscal year) */
  var B_MON = ['4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月', '1月', '2月', '3月'];
  /* events: [note key, months (index into B_MON), tone, centre title, centre line, side heading, side lines] */
  var B_EV = [
    ['m1', [0], 'green', '新卒の入社', '全員4月1日', '4月: 新しい年度の始まり',
      ['企業は新卒を一つのグループとして採用し、全員が<b>4月1日</b>に入社します。', '入社手続き、研修、多くの異動が一度に起きます。', '毎年の昇給もこの時期に発効することが多いです。']],
    ['m2', [2], 'amber', '住民税 · 賞与', '6月の給与から新しい額', '6月: 住民税と賞与',
      ['市区町村が従業員ごとの新しい<b>住民税</b>額を通知し、6月の給与から始まります。', '多くの会社が6月か7月に夏の賞与を払います。']],
    ['m3', [3], 'red', '算定基礎届', '7月10日まで', '7月: 2つの大きな届出',
      ['4〜6月の給与を届け出て、社会保険の<b>標準報酬月額</b>を決めます。', '労働保険の年度更新: 6月1日から7月10日まで。']],
    ['m4', [5], 'amber', '新しい保険の等級', '9月から', '9月: 新しい等級',
      ['7月の届出で決まった等級が9月から適用されます。', '多くの従業員は10月の給与で変化を目にします。']],
    ['m5', [6], 'green', '内定', '翌年4月入社へ10月1日', '10月: 翌年の内定',
      ['多くの会社が、翌年4月に入社する学生のために<b>10月1日</b>に内定式を開きます。']],
    ['m6', [7, 8], 'red', '年末調整', '12月の給与で精算', '11〜12月: 年末調整',
      ['従業員が保険料、扶養、住宅ローンの控除の書類を出します。', '給与計算で1年分の所得税を精算し、通常は12月の給与で行います。', '冬の賞与は12月に払われることが多いです。']],
    ['m7', [9], 'purple', '源泉徴収票 · 市区町村への報告', '1月31日まで', '1月: 報告書の発行',
      ['従業員はそれぞれ前年分の源泉徴収票を受け取ります。', '給与支払報告書は<b>1月31日</b>までに各市区町村へ送られ、次の6月からの住民税を決めます。']],
    ['m8', [11], 'green', '採用の開始', '3月1日 · 選考6月1日', '3月: 次の採用シーズン',
      ['政府が要請する日程では、学生向けの企業情報の公開は<b>3月1日</b>に始まります。', '選考は6月1日、内定は10月1日からです。']]
  ];
  var B_PEAK = [0, 2, 3, 7, 8, 9];
  T.check(B_MON.length === 12 && B_EV.length === 8 && B_EV[6][1][0] === 9 && B_PEAK.length === 6, 'japan-hr-year');
  var B_C = { x: 232, y: 206 }, B_RX = 180, B_RY = 150, B_NW = 66, B_NH = 34;
  var B_PT = B_MON.map(function (m, k) {
    var t = (-90 + 30 * k) * Math.PI / 180;
    return { x: Math.round(B_C.x + B_RX * Math.cos(t)), y: Math.round(B_C.y + B_RY * Math.sin(t)) };
  });
  var B_M = T.ids('thrtech-yr-m', 12);
  var B_ALL = B_M.concat(['thrtech-yr-c', 'thrtech-yr-side', 'thrtech-yr-moral']);
  /* upto: events 0..upto are coloured; cur: the event highlighted (or -1); peak: show the peak months */
  var bRing = function (a, upto, cur, peak) {
    var tones = {}, on = [];
    B_EV.forEach(function (e, k) { if (k <= upto) e[1].forEach(function (m) { tones[m] = e[2]; if (k === cur) on.push('thrtech-yr-m' + m); }); });
    if (peak) B_PEAK.forEach(function (m) { tones[m] = 'red'; on.push('thrtech-yr-m' + m); });
    B_M.forEach(function (id, m) { T.tone(a, id, tones[m] || 'gray'); });
    mark(a, B_M, on, 'thrtech-on');
    mark(a, B_M, B_M.filter(function (id, m) { return !tones[m]; }), 'thrtech-dim');
  };
  var bStep = function (k) {
    var e = B_EV[k];
    return { line: B_N.at(e[0]), say: '<b>' + e[5] + '</b>. ' + e[6][0], run: function (a) {
      bRing(a, k, k);
      a.text('thrtech-yr-c', '<b>' + e[3] + '</b><small>' + e[4] + '</small>');
      a.text('thrtech-yr-side', hd(e[5]) + e[6].map(function (t) { return li(t); }).join(''));
      paint(a, B_ALL, B_M.concat(['thrtech-yr-c', 'thrtech-yr-side']));
    }, wait: 4000 };
  };
  S.push({
    level: 'pro', id: 'japan-hr-year', title: '日本の人事カレンダー', pillar: '日本市場', file: 'hr-year.md',
    tag: '日本の人事は<b>4月の入社</b>から<b>年末調整</b>まで、決まった年間のリズムで動きます。人事システムもプロジェクトも、それに合わせなければなりません。',
    code: B_N.code,
    html: B_MON.map(function (m, k) { return I('thrtech-yr-m' + k, B_PT[k].x - B_NW / 2, B_PT[k].y - B_NH / 2, '<b>' + m + '</b>', { w: B_NW, h: B_NH, cls: 'thrtech-node gray hidden' }); }).join('') +
      I('thrtech-yr-c', B_C.x - 100, B_C.y - 46, '', { w: 200, cls: 'thrtech-emp thrtech-yrc hidden' }) +
      T.side('thrtech-yr-side') +
      T.moral('thrtech-yr-moral', '人事システムを変える前にカレンダーを知る'),
    steps: [
      { line: B_N.at('h1', 'd1'), say: '日本では会計年度も学校の年度も<b>4月</b>に始まります。人事の仕事も同じ年間ループに沿い、人事システムも同じです。', run: function (a) {
        bRing(a, -1, -1);
        a.text('thrtech-yr-c', '<b>人事の1年</b><small>4月 → 3月</small>');
        a.text('thrtech-yr-side', hd('決まったリズム') + li('法律で決まる日もあれば、長い慣習で決まる日もあります。') + li('給与・人事ソフトは、そのどれも全従業員について期限どおりに処理しなければなりません。'));
        paint(a, B_ALL, B_M.concat(['thrtech-yr-c', 'thrtech-yr-side']));
      }, wait: 3800 }
    ].concat(B_EV.map(function (e, k) { return bStep(k); })).concat([
      { line: B_N.at('h3', 'x1', 'x2', 'h4', 't1'), say: '赤い月は人事と給与チームの<b>繁忙期</b>です。本稼働や大きな変更は、その間の静かな月に計画します。', run: function (a) {
        bRing(a, B_EV.length - 1, -1, true);
        a.text('thrtech-yr-c', '<b>繁忙期</b><small>4月 · 6〜7月 · 11〜1月</small>');
        a.text('thrtech-yr-side', hd('人事システムのプロジェクトでは') + li('4月、6〜7月、11〜1月は本稼働しない。', 'thrtech-no') +
          li('年次のイベントは、来る前にテストする: 年末調整、算定基礎届。') + li('良い時期: 5月、8〜10月、2月。', 'thrtech-yes'));
        paint(a, B_ALL, B_M.concat(['thrtech-yr-c', 'thrtech-yr-side', 'thrtech-yr-moral']));
      }, wait: 4200 }
    ])
  });

  /* ======================= 3. Incident: overtime paid at the wrong rate ======================= */
  var C_N = T.notes('payroll-incident', [
    ['h1', '# インシデント: 残業代の不足'],
    ['d1', '7月3日、従業員の質問で発見'],
    ['s0', ''],
    ['h2', '# 1. 検知と封じ込め'],
    ['c1', '- 給与明細を1枚、手で再現する'],
    ['c2', '- 次の計算の前にルールを直し、ほかの変更は止める'],
    ['s1', ''],
    ['h3', '# 2. 影響の大きさを測る'],
    ['z1', '- 報告された1枚だけでなく、全給与明細を照会する'],
    ['z2', '- 不足額 = 60時間超の時間 × 時給 × 0.25'],
    ['s2', ''],
    ['h4', '# 3. 修正して伝える'],
    ['f1', '- 税と保険を再計算して全額を支払う'],
    ['f2', '- 一人ひとりに何が、いくら、いつかを伝える'],
    ['s3', ''],
    ['h5', '# 4. 再発防止'],
    ['p1', '- 61時間のテストケース、ルール変更はダブルチェック'],
    ['p2', '- 毎月のチェック: 60時間超なら1.5倍の行があるはず'],
    ['s4', ''],
    ['h6', '# まとめ'],
    ['t1', '検知、規模の把握、支払い、説明、再発防止']
  ]);
  var C_RATE = 2500, C_H = 86, C_PAID = C_H * C_RATE * 1.25, C_DUE = 60 * C_RATE * 1.25 + (C_H - 60) * C_RATE * 1.5, C_KEN = C_DUE - C_PAID;
  /* affected payslips: [month, payslips, hours over 60, average hourly rate] */
  var C_AF = [['4月', 9, 140, 2200], ['5月', 8, 168, 2100], ['6月', 6, 104, 2000]], C_PEOPLE = 14;
  var C_SH = C_AF.map(function (m) { return m[2] * m[3] * 0.25; });
  var C_SLIPS = T.sum(C_AF.map(function (m) { return m[1]; })), C_HRS = T.sum(C_AF.map(function (m) { return m[2]; })), C_TOT = T.sum(C_SH);
  T.check(C_PAID === 268750 && C_DUE === 285000 && C_KEN === 16250 && C_SLIPS === 23 && C_HRS === 412 &&
    C_SH.join() === '77000,88200,52000' && C_TOT === 217200 && C_PEOPLE <= C_SLIPS, 'payroll-incident');
  var C_PH = [['検知', 'blue'], ['封じ込め', 'amber'], ['規模', 'purple'], ['修正', 'green'], ['説明', 'blue'], ['防止', 'gray']];
  var C_P = T.ids('thrtech-in-p', 6), C_W = T.ids('thrtech-in-w', 5);
  var C_ALL = C_P.concat(['thrtech-in-slip', 'thrtech-in-imp', 'thrtech-in-tag', 'thrtech-in-side', 'thrtech-in-moral']);
  /* ph: phase index reached; o: { slip, imp, tag, tagTone, side, moral } */
  var cShow = function (a, ph, o) {
    mark(a, C_P, ph >= 0 ? ['thrtech-in-p' + ph] : [], 'thrtech-on');
    mark(a, C_P, C_P.filter(function (id, k) { return k > ph; }), 'thrtech-dim');
    if (o.slip) a.text('thrtech-in-slip', o.slip);
    if (o.imp) a.text('thrtech-in-imp', o.imp);
    if (o.tag) { a.text('thrtech-in-tag', o.tag); T.tone(a, 'thrtech-in-tag', o.tagTone || 'gray'); }
    a.text('thrtech-in-side', o.side);
    var on = C_P.concat('thrtech-in-side');
    if (o.slip) on.push('thrtech-in-slip');
    if (o.imp) on.push('thrtech-in-imp');
    if (o.tag) on.push('thrtech-in-tag');
    if (o.moral) on.push('thrtech-in-moral');
    paint(a, C_ALL, on); wires(a, C_W, C_W.slice(0, Math.max(ph, 0)));
  };
  var SLIP_BAD = hd('ケン · 4月の残業') + fld(f('{0}時間 × {1} × 1.25', C_H, yen(C_RATE)), yen(C_PAID), 'thrtech-bad');
  var SLIP_FULL = hd('ケン · 4月の残業') + fld('支払: 全時間 × 1.25', yen(C_PAID), 'thrtech-bad') +
    fld(f('本来: 60時間 × 1.25 + {0}時間 × 1.5', C_H - 60), yen(C_DUE), 'thrtech-good') + fld('不足', yen(C_KEN));
  var impHtml = function (money) {
    return hd('全給与明細 · 4〜6月') + kv(C_AF.map(function (m, k) {
      return [f('{0} · 明細{1}枚', m[0], m[1]), money ? yen(C_SH[k]) : f('60時間超 {0}時間', m[2])];
    }).concat([[f('明細{0}枚 · {1}人', C_SLIPS, C_PEOPLE), money ? yen(C_TOT) : f('{0}時間', C_HRS), 1]]));
  };
  S.push({
    level: 'pro', id: 'payroll-incident', title: 'インシデント: 誤った率で払われた残業代', pillar: 'インシデント', file: 'incident.md',
    tag: '一人の従業員の質問が給与ルールの誤りを明らかにします。<b>封じ込め、規模を測り、支払い、伝え</b>、そして二度と起きないようにします。',
    code: C_N.code,
    html: svg(C_W.map(function (w, k) { return wire(w, T.line(14 + 76 * k + 70, 47, 14 + 76 * (k + 1) - 2, 47), {}); }).join('')) +
      C_PH.map(function (p, k) { return I('thrtech-in-p' + k, 14 + 76 * k, 26, '<b>' + p[0] + '</b>', { w: 68, h: 42, cls: 'thrtech-node ' + p[1] + ' hidden' }); }).join('') +
      I('thrtech-in-slip', 14, 82, '', { w: 452, cls: 'card blue thrtech-card thrtech-slip hidden' }) +
      I('thrtech-in-imp', 14, 232, '', { w: 452, cls: 'card purple thrtech-card hidden' }) +
      I('thrtech-in-tag', 14, 364, '', { w: 452, cls: 'thrtech-tag gray hidden' }) +
      T.side('thrtech-in-side') +
      T.moral('thrtech-in-moral', '検知、規模の把握、支払い、説明、再発防止'),
    steps: [
      { line: C_N.at('h1', 'd1'), say: '7月3日、クモフーズのチームリーダーのケンが給与担当に尋ねます。「4月の残業代が少ない気がします。合っていますか?」 一つの質問から<b>インシデント</b>が始まります。', run: function (a) {
        cShow(a, 0, { slip: SLIP_BAD, side: hd('質問') + li(f('ケンは4月に<b>{0}時間</b>の残業をしました。', C_H)) +
          li('彼の店舗は3月に開店し、独自の就業ルールを持っています。') + li('給与担当は、給与の質問はすべて一人の問題ではないかもしれないと考えます。', 'thrtech-yes') });
      }, wait: 4000 },
      { line: C_N.at('h2', 'c1'), say: f('給与担当が明細を手で計算します。60時間を超えた分は1.5倍のはずが、{0}時間すべて1.25倍でした。ケンの不足額は<b>{1}</b>です。', C_H, yen(C_KEN)), run: function (a) {
        cShow(a, 0, { slip: SLIP_FULL, side: hd('再現') + li('新店舗の就業ルールに60時間のルールがありません。', 'thrtech-no') +
          li('3月に、そのルールが全企業に適用される前に作られた古いテンプレートからコピーされていました。') });
      }, wait: 4200 },
      { line: C_N.at('c2'), say: 'まず封じ込め: 7月の計算の前に<b>4月1日付で</b>ルールを直し、インシデントが閉じるまでほかのルール変更を止めます。', run: function (a) {
        cShow(a, 1, { slip: SLIP_FULL, tag: 'ルール修正済み · 4月1日適用 · ほかの変更は凍結', tagTone: 'amber',
          side: hd('封じ込め') + li('過去分を直す前に、新しく間違った明細を止める。') + li('適用開始日があれば、システムが4〜6月を再計算できる。') +
            li('今日中に人事部長と給与責任者に報告する。') });
      }, wait: 4000 },
      { line: C_N.at('h3', 'z1'), say: f('規模を測る: 4〜6月で60時間を超える給与明細を<b>すべて</b>照会。明細{0}枚、{1}人、60時間超は{2}時間。', C_SLIPS, C_PEOPLE, C_HRS), run: function (a) {
        cShow(a, 2, { slip: SLIP_FULL, imp: impHtml(false), tag: 'ルール修正済み · 4月1日適用 · ほかの変更は凍結', tagTone: 'amber',
          side: hd('影響の大きさを測る') + li('ケンだけではありません。そのテンプレートを使う全店舗でルールが抜けていました。') +
            li('一つの照会で、変更以降の全月、全従業員。', 'thrtech-yes') });
      }, wait: 4200 },
      { line: C_N.at('z2'), say: f('不足額 = 60時間超の時間 × 時給 × 0.25。合計<b>{0}</b>。少額ですが未払い賃金なので、全額を払わなければなりません。', yen(C_TOT)), run: function (a) {
        cShow(a, 2, { slip: SLIP_FULL, imp: impHtml(true), tag: f('不足額の合計: <b>{0}</b>', yen(C_TOT)), tagTone: 'red',
          side: hd('不足額') + li('一人ひとりの時給で計算しています。') + li('未払い賃金は、金額にかかわらず法律上の問題です。', 'thrtech-no') });
      }, wait: 4200 },
      { line: C_N.at('h4', 'f1'), say: '修正: 差額を7月の給与で、わかりやすい名前の別の行として払い、追加分の所得税と保険を<b>再計算</b>します。', run: function (a) {
        cShow(a, 3, { slip: SLIP_FULL, imp: impHtml(true), tag: f('7月の給与: 「残業代調整 4〜6月」 · {0}', yen(C_TOT)), tagTone: 'green',
          side: hd('支払う') + li('別の行にして、何のお金かわかるように。') + li('税と保険は遡及払いの給与ルールに従います。') +
            li('代わりに臨時の計算ですぐ払う会社もあります。') });
      }, wait: 4200 },
      { line: C_N.at('f2'), say: f('説明: {0}人それぞれに、何が起きたか、いくらか、いつ払うかを、おわびとともに短く伝えます。', C_PEOPLE), run: function (a) {
        cShow(a, 4, { slip: SLIP_FULL, imp: impHtml(true), tag: f('7月の給与: 「残業代調整 4〜6月」 · {0}', yen(C_TOT)), tagTone: 'green',
          side: hd('人に伝える') + li('一人ひとりに、本人の金額と支払日。') + li('質問に答えられるよう、先に店長へ説明。') +
            li('修正の記録は賃金の記録と一緒に保管。') });
      }, wait: 4000 },
      { line: C_N.at('h5', 'p1', 'p2'), say: '再発防止: <b>61時間</b>の残業のテストケース、すべてのルール変更を別の人が確認すること、そして60時間を超える全明細の毎月のチェックです。', run: function (a) {
        cShow(a, 5, { slip: SLIP_FULL, imp: impHtml(true), tag: '根本原因: 古いテンプレートからコピーしたルール', tagTone: 'gray',
          side: hd('防止') + li('回帰テスト: 61時間なら1時間分が1.5倍になること。', 'thrtech-yes') + li('就業ルールの変更はすべてダブルチェック。', 'thrtech-yes') +
            li('責めないレビュー: 人ではなく仕組みを直す。') });
      }, wait: 4200 },
      { line: C_N.at('h6', 't1'), say: '検知、規模の把握、支払い、説明、再発防止。給与チームが信頼されるのは、ミスがないことだけでなく、ミスを<b>どう扱うか</b>によってです。', run: function (a) {
        cShow(a, 5, { slip: SLIP_FULL, imp: impHtml(true), tag: '根本原因: 古いテンプレートからコピーしたルール', tagTone: 'gray', moral: 1,
          side: hd('インシデント報告') + li(f('影響: 明細{0}枚、{1}', C_SLIPS, yen(C_TOT)))  + li('原因: 一つのルールセットで60時間のルールが欠落') + li('修正: 7月の給与 · 防止: テスト + レビュー') });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'payroll-migration': {
      facts: [['並行稼働', '新旧の給与システムを同じ入力で動かし、全給与明細を比べること'],
        ['年初からの (YTD) 数字', '1月から本稼働の月までの給与と税。年末調整に必要'],
        ['Go / No-Go', '本稼働するかどうかを、合意したチェックで決める会議'],
        ['ハイパーケア', '本稼働後、最初の数週間の手厚いサポート']],
      pitfalls: ['最も忙しい給与の月である4月や12月に本稼働する。',
        '現在のマスターデータだけを移し、年初からの合計を忘れる。',
        '「小さな」差異を、一つひとつの原因なしに受け入れる。'],
      uses: ['給与や人事システムの入れ替えプロジェクト全般。',
        '人事システムの顧客向け提案で、テストと切り替えの計画を書く。'],
      interview: [{ q: '2回目の並行稼働でまだ差異が11件あり、本稼働は3週間後です。どうしますか?', a: '11件それぞれの原因を見つけます。ルールを直して再実行し、Go/No-Goのチェックを満たした場合だけ本稼働します: 説明のつかない差異0件、振込ファイルと仕訳のテスト、顧客の承認。満たせなければ、12月ではなく次の安全な月に本稼働を延ばします。' }]
    },
    'japan-hr-year': {
      facts: [['新卒一括採用', '新卒を一つのグループとして採用し、全員が4月1日に入社すること'],
        ['算定基礎届', '社会保険の標準報酬月額を決める、4〜6月の給与の7月の届出'],
        ['年末調整', '年末調整: 会社が従業員ごとの1年分の所得税を精算すること。通常は12月の給与で行う'],
        ['給与支払報告書', '1月31日までに市区町村へ送る給与の報告書。翌年度の住民税を決める']],
      pitfalls: ['人事システムの本稼働を4月や12月に計画する。',
        '住民税額が6月に変わることを忘れる。',
        '毎月の給与だけをテストし、年次のイベントをテストしない。'],
      uses: ['人事プロジェクトとリリース凍結期間の計画。',
        '日本の給与計算に年次の手続きが多い理由を海外本社に説明する。'],
      interview: [{ q: '日本で給与システムの本稼働に避ける月はどれで、なぜですか?', a: '4月 (新卒、異動、新しい料率)、6〜7月 (住民税の変更、賞与、算定基礎届)、11〜1月 (年末調整と1月の報告) です。5月や8〜10月のほうが安全です。' }]
    },
    'payroll-incident': {
      facts: [['封じ込め', '過去の被害を直す前に、新しい被害を止めること'],
        ['適用開始日', 'ルールが適用される最初の日。システムが過去の期間を再計算できる'],
        ['遡及払い', '過去の期間について後から払うお金。税と保険も計算したうえで払う'],
        ['責めないレビュー', '責める人を探すのではなく、仕組みの原因を探すレビュー']],
      pitfalls: ['質問した人の給与明細だけを直す。',
        '適用開始日なしでルールを直し、過去の月が間違ったままになる。',
        '何が起きたか伝えずに、黙って払い戻す。'],
      uses: ['給与インシデントの対応手順書。',
        '給与システムの回帰テスト一式。'],
      interview: [{ q: '従業員が「残業代が少ない気がする」と言います。何をするか順に説明してください。', a: '給与明細を手で再現します。システムが間違っていれば、次の計算の前に正しい適用開始日でルールを直し、影響しうる全明細を照会して不足額を測り、税と保険を再計算して払い、一人ひとりに伝え、再発しないようテストとレビューを加えます。' }]
    }
  });
})();
