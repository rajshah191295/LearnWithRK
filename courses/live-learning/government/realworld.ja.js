/* Government & Public Services track: Real-world lessons (level 'pro'):
 * Japan's public IT market and sales calendar, a client case (a city moves to the standard system),
 * and an incident (a benefit payment goes wrong).
 * Uses the window.TGOV toolkit from core.js. Every step paints its full end state; all numbers come from
 * the fixed data below, with checks that throw if they drift. Facts about Japan are stated as of 2026.
 * People, places, companies and figures are fictional examples (Hoshizora City, Kawasemi Systems).
 * CSS: realworld.css (prefix tgov-). */
(function () {
  'use strict';
  var K = window.TGOV;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, hd = K.hd, li = K.li, node = K.node, tag = K.tag, cap = K.cap;
  var S = [];
  var MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

  /* ======================= 10. Japan's public IT market and its calendar ======================= */
  var N10 = K.notes('gov-japan-market', [
    ['h', '# 日本の公共 IT 市場'],
    ['', ''],
    ['h2', '# 買い手'],
    ['b1', '府省庁、デジタル庁が主導'],
    ['b2', '47 都道府県と 1,741 市区町村'],
    ['b3', '小さな町は共同で調達することが多い'],
    ['', ''],
    ['h3', '# 売り手'],
    ['s1', '大手システムインテグレーターとそのパートナー'],
    ['s2', '自治体業務向けのパッケージベンダー'],
    ['s3', 'クラウド事業者、SaaS、GovTech スタートアップ'],
    ['', ''],
    ['h4', '# カレンダー'],
    ['c1', '国：8 月末までに予算要求'],
    ['c2', '地方：秋に要求、議会は 2〜3 月に議決'],
    ['c3', '4 月から入札、3 月 31 日までに検収'],
    ['', ''],
    ['h5', '# 入札するには'],
    ['q1', '国の入札には統一資格が必要'],
    ['q2', '地方は独自の入札参加者名簿'],
    ['', ''],
    ['h6', '# 日本語の用語'],
    ['j1', '概算要求 · 国の予算要求'],
    ['j2', '全省庁統一資格 · 統一の入札参加資格'],
    ['j3', '入札公告 · 入札公告']
  ]);
  /* Kawasemi Systems (fictional) wants Hoshizora City's FY2027 project: milestones [label, year, month] */
  var MS10 = [['市との最初の面談', 2026, 6], ['市の予算要求', 2026, 10], ['議会の議決', 2027, 3], ['入札と契約', 2027, 5]];
  var mIdx = function (m) { return m[1] * 12 + m[2]; };
  var LEAD10 = mIdx(MS10[3]) - mIdx(MS10[0]);
  var MUN10 = 1741, PREF10 = 47;
  K.check(LEAD10 === 11 && MUN10 === 1718 + 23 && MONTHS.length === 12, 'gov-japan-market');
  var BUY10 = K.ids('tgov-p1-b', 3), SEL10 = K.ids('tgov-p1-s', 3);
  var NC10 = K.ids('tgov-p1-n', 12), LC10 = K.ids('tgov-p1-l', 12);
  var MN10 = K.ids('tgov-p1-m', 4), MW10 = K.ids('tgov-p1-mw', 3);
  var ALL10 = BUY10.concat(SEL10, NC10, LC10, MN10, ['tgov-p1-bc', 'tgov-p1-sc', 'tgov-p1-joint', 'tgov-p1-nc', 'tgov-p1-lc', 'tgov-p1-nt', 'tgov-p1-lt', 'tgov-p1-tt',
    'tgov-p1-lead', 'tgov-p1-side', 'tgov-p1-side2', 'tgov-p1-moral']);
  var st10 = K.stepper({ all: ALL10, wires: MW10, side: 'tgov-p1-side' });
  var map10 = BUY10.concat(SEL10, ['tgov-p1-bc', 'tgov-p1-sc']);
  var cal10 = NC10.concat(LC10, ['tgov-p1-nc', 'tgov-p1-lc']);
  /* months to highlight on each calendar row (indexes into MONTHS) */
  var calMark10 = function (a, nat, loc) {
    K.mark(a, NC10, nat.map(function (k) { return 'tgov-p1-n' + k; }), 'tgov-on');
    K.mark(a, LC10, loc.map(function (k) { return 'tgov-p1-l' + k; }), 'tgov-on');
  };
  S.push({
    level: 'pro', id: 'gov-japan-market', title: '日本の公共 IT 市場とそのカレンダー', pillar: '日本市場', file: 'japan-market.md',
    tag: '公的な買い手は<b>決まった年間のリズム</b>でお金を使います。来年度の事業を取るには、今年度の予算要求の前に話をしておくことです。',
    code: N10.code,
    html: svg(MW10.map(function (id, k) { return wire(id, 'M ' + (212 + k * 186) + ' 150 L ' + (226 + k * 186) + ' 150', {}); }).join('')) +
      cap('tgov-p1-bc', 40, 56, 340, '買い手') +
      cap('tgov-p1-sc', 420, 56, 340, '売り手') +
      [['国', '府省庁 · デジタル庁', 'purple'], ['都道府県', fm('{0} · 広域のシステム', PREF10), 'blue'], ['市区町村', fm('{0} · 住民サービス', K.num(MUN10)), 'green']]
        .map(function (b, k) { return node('tgov-p1-b' + k, 40, 80 + k * 84, 340, 70, '<b>' + b[0] + '</b><small>' + b[1] + '</small>', b[2]); }).join('') +
      [['システムインテグレーター', '大規模案件、多くのパートナー', 'amber'], ['パッケージベンダー', '標準の地方システム', 'blue'], ['クラウド、SaaS、GovTech', '新しく小さなプレーヤー', 'green']]
        .map(function (b, k) { return node('tgov-p1-s' + k, 420, 80 + k * 84, 340, 70, '<b>' + b[0] + '</b><small>' + b[1] + '</small>', b[2]); }).join('') +
      tag('tgov-p1-joint', 40, 340, 720, '小さな町は<b>共同</b>で調達することが多く、都道府県が支援することもある', 'green') +
      cap('tgov-p1-nc', 40, 64, 720, '国の予算（府省庁）') +
      MONTHS.map(function (m, k) { return I('tgov-p1-n' + k, 40 + k * 60, 88, m, { w: 56, h: 40, cls: 'tgov-cell gray hidden' }); }).join('') +
      tag('tgov-p1-nt', 40, 136, 720, '8 月：財務省へ要求 · 12 月：政府案 · 3 月まで：国会で議決', 'purple') +
      cap('tgov-p1-lc', 40, 186, 720, '地方の予算（星空市）') +
      MONTHS.map(function (m, k) { return I('tgov-p1-l' + k, 40 + k * 60, 210, m, { w: 56, h: 40, cls: 'tgov-cell gray hidden' }); }).join('') +
      tag('tgov-p1-lt', 40, 258, 720, '秋：各課が要求 · 2〜3 月：議会が議決', 'green') +
      tag('tgov-p1-tt', 40, 306, 720, '4 月から：入札公告 · 3 月 31 日まで：検収と支払い', 'amber') +
      MS10.map(function (m, k) {
        return node('tgov-p1-m' + k, 40 + k * 186, 110, 172, 80, '<b>' + MONTHS[(m[2] + 8) % 12] + ' ' + m[1] + '</b><small>' + m[0] + '</small>', ['blue', 'purple', 'amber', 'green'][k]);
      }).join('') +
      tag('tgov-p1-lead', 40, 220, 720, fm('最初の面談から契約まで：<b>{0} か月</b>', LEAD10), 'red') +
      I('tgov-p1-side', 40, 60, '', { w: 340, cls: 'card gray tgov-side hidden' }) +
      I('tgov-p1-side2', 420, 60, hd('地方の入札') + li('都道府県や市ごとに入札参加者名簿がある') + li('公告が出る前に登録する') + li('電子入札を使う団体が多い'), { w: 340, cls: 'card gray tgov-side hidden' }) +
      K.moral('tgov-p1-moral', 0, 400, 800, '今年度ではなく、来年度の予算に売り込む'),
    steps: [
      st10({ line: N10.at('h', 'h2', 'b1', 'b2'), say: fm('買い手は、共通ルールを定める<b>デジタル庁</b>を含む府省庁と、{0} の都道府県、{1} の市区町村です。', PREF10, K.num(MUN10)),
        on: BUY10.concat(['tgov-p1-bc']), run: function (a) { BUY10.forEach(function (id, k) { a.later(k * 250, function () { a.flash(id); }); }); } }),
      st10({ line: N10.at('b3'), say: '多くの町には IT 職員が数人しかいません。近隣と<b>共同</b>で調達することが多く、1 つの入札が大きくなり、1 社のベンダーの重みが増します。',
        on: BUY10.concat(['tgov-p1-bc', 'tgov-p1-joint']), run: function (a) { a.flash('tgov-p1-b2'); } }),
      st10({ line: N10.at('h3', 's1', 's2', 's3'), say: '売り手は、パートナーの連なりを持つ大手<b>システムインテグレーター</b>、地方システムのパッケージベンダー、そして新しいクラウド、SaaS、GovTech 企業です。',
        on: map10.concat(['tgov-p1-joint']), wait: 4200 }),
      st10({ line: N10.at('h4', 'c1'), say: '国のリズム：府省は 8 月末までに財務省へ<b>予算要求</b>を出し、12 月に内閣が政府案を決め、国会が議決します。',
        on: ['tgov-p1-nc', 'tgov-p1-nt'].concat(NC10), run: function (a) { calMark10(a, [4, 8, 11], []); }, wait: 4400 }),
      st10({ line: N10.at('c2'), say: '市も少し遅れて同じサイクルを回します。各課が<b>秋</b>に要求し、市長部局が査定し、議会が 2 月か 3 月に議決します。',
        on: cal10.concat(['tgov-p1-nt', 'tgov-p1-lt']), run: function (a) { calMark10(a, [4, 8, 11], [6, 7, 10, 11]); }, wait: 4200 }),
      st10({ line: N10.at('c3'), say: '4 月に年度が始まると<b>入札公告</b>が出ます。仕事は 3 月 31 日までに検収・支払いされなければならないので、ベンダーは忙しい冬に備えます。',
        on: cal10.concat(['tgov-p1-nt', 'tgov-p1-lt', 'tgov-p1-tt']), run: function (a) { calMark10(a, [0, 1, 2, 11], [0, 1, 2, 11]); } }),
      st10({ line: N10.at('c2', 'c3'), say: fm('カワセミシステムズは星空市の 2027 年度の事業を狙っています。予算要求の前、2026 年 6 月に市と話す必要があります。契約の<b>{0} か月</b>前です。', LEAD10),
        on: MN10.concat(['tgov-p1-lead']), w: MW10, run: function (a) { MN10.forEach(function (id, k) { a.later(k * 300, function () { a.flash(id); }); }); }, wait: 4600 }),
      st10({ line: N10.at('h5', 'q1', 'q2'), say: '入札するには登録が必要です。国の入札は企業規模で格付けされる<b>統一資格</b>を使い、地方は独自の名簿を持ちます。',
        on: ['tgov-p1-side2'], side: ['国の入札', '統一資格（全省庁統一資格）', '1 回の登録で全府省に有効', '企業規模で A〜D に格付け'], wait: 4400 }),
      st10({ line: N10.at('h6', 'j1', 'j2', 'j3'), say: '日本で行政に売り込むときの鉄則は<b>来年度の予算に売り込む</b>ことです。入札が公開される頃には、形はもう決まっています。',
        on: MN10.concat(['tgov-p1-lead', 'tgov-p1-moral']), w: MW10 })
    ]
  });

  /* ======================= 11. Case: a city moves to the standard system ======================= */
  var N11 = K.notes('gov-case-renewal', [
    ['h', '# 事例：市が標準システムに移行する'],
    ['brief', '星空市、住民 82,000 人、住民税システム'],
    ['', ''],
    ['h2', '# 1. フィット＆ギャップ'],
    ['fit', '140 件の独自カスタマイズを標準と比べる'],
    ['res', 'ほとんどは廃止：システムでなく業務を変える'],
    ['', ''],
    ['h3', '# 2. データ移行'],
    ['map', 'クレンジング、標準データへのマッピング、ロード'],
    ['reh', 'リハーサル 3 回、毎回エラーを数える'],
    ['', ''],
    ['h4', '# 3. 本番切替'],
    ['cut', '凍結、最終ロード、合計確認、稼働'],
    ['', ''],
    ['h5', '# 4. 稼働後'],
    ['run', 'ヘルプデスクの電話を見て上位の問題を直す'],
    ['', ''],
    ['h6', '# 教訓'],
    ['l1', 'ギャップを決めるのは業務責任者、ベンダーではない'],
    ['l2', 'リハーサルごとに合計を照合する'],
    ['', ''],
    ['h7', '# 日本語の用語'],
    ['j1', 'フィット＆ギャップ · フィット＆ギャップ'],
    ['j2', 'データ移行 · データ移行'],
    ['j3', '本番切替 · 本番切替']
  ]);
  /* Hoshizora City resident tax move (fictional). Customisations: [outcome, count, tone] */
  var CU11 = [['廃止：標準を使う', 98, 'green'], ['代わりに業務を変える', 30, 'blue'], ['別の追加機能として残す', 12, 'amber']];
  var CUT11 = K.sum(CU11.map(function (c) { return c[1]; }));
  var DROPP11 = Math.round(100 * CU11[0][1] / CUT11);
  var REC11 = 61500, RH11 = [1845, 369, 12];
  var RHP11 = RH11.map(function (e) { return Math.round(10000 * e / REC11) / 100; });
  var TAX11 = 4812350;                      /* total tax due, ¥ thousand: must match old and new */
  var CALL11 = [120, 70, 35, 20];           /* help-desk calls per day, weeks 1-4 */
  var CALLP11 = Math.round(100 * (CALL11[0] - CALL11[3]) / CALL11[0]);
  K.check(CUT11 === 140 && DROPP11 === 70 && RHP11.join() === '3,0.6,0.02' && CALLP11 === 83, 'gov-case-renewal');
  var CS11 = K.ids('tgov-p2-cs', 3), CL11 = K.ids('tgov-p2-cl', 3);
  var PN11 = K.ids('tgov-p2-pn', 4), PW11 = K.ids('tgov-p2-pw', 3);
  var RL11 = K.ids('tgov-p2-rl', 3), RB11 = K.ids('tgov-p2-rb', 3);
  var WK11 = K.ids('tgov-p2-wk', 4), WL11 = K.ids('tgov-p2-wl', 4);
  var CO11 = K.ids('tgov-p2-co', 4);
  var ALL11 = CS11.concat(CL11, PN11, RL11, RB11, WK11, WL11, CO11, ['tgov-p2-city', 'tgov-p2-old', 'tgov-p2-team', 'tgov-p2-due', 'tgov-p2-all', 'tgov-p2-cc',
    'tgov-p2-rc', 'tgov-p2-oldt', 'tgov-p2-newt', 'tgov-p2-eq', 'tgov-p2-wc', 'tgov-p2-side', 'tgov-p2-moral']);
  var st11 = K.stepper({ all: ALL11, wires: PW11.concat(['tgov-p2-w0', 'tgov-p2-w1']), side: 'tgov-p2-side' });
  var SGW11 = 720;
  var segX11 = function (k) { return 40 + Math.round(SGW11 * K.sum(CU11.slice(0, k).map(function (c) { return c[1]; })) / CUT11); };
  var segW11 = function (k) { return Math.round(SGW11 * CU11[k][1] / CUT11); };
  var RPX11 = 140, WPX11 = 4;
  var CUTS11 = [['金 17:00', '旧システム凍結'], ['土', '最終ロード'], ['日', '合計を確認'], ['月 08:30', '窓口を開く']];
  S.push({
    level: 'pro', id: 'gov-case-renewal', title: '事例：市が標準システムに移行する', pillar: '顧客プロジェクト', file: 'case-standard.md',
    tag: '実際の移行の大半は<b>判断とデータ</b>です。カスタマイズを廃止し、移行をリハーサルし、合計の一致を証明します。',
    code: N11.code,
    html: svg(PW11.map(function (id, k) { return wire(id, 'M ' + (204 + k * 186) + ' 130 L ' + (226 + k * 186) + ' 130', {}); }).join('') +
        wire('tgov-p2-w0', 'M 250 145 L 300 145', {}) + wire('tgov-p2-w1', 'M 500 145 L 550 145', {})) +
      node('tgov-p2-old', 40, 100, 210, 90, '<b>旧税務システム</b><small>12 年使用 · カスタマイズ 140 件</small>', 'gray') +
      node('tgov-p2-city', 300, 100, 200, 90, '<b>星空市</b><small>税務課</small>', 'green') +
      node('tgov-p2-team', 550, 100, 210, 90, '<b>カワセミシステムズ</b><small>移行パートナー</small>', 'blue') +
      tag('tgov-p2-due', 40, 230, 720, '目標：次の課税処理の前に、ガバメントクラウド上の標準システムへ', 'amber') +
      cap('tgov-p2-cc', 40, 64, 720, fm('独自カスタマイズ {0} 件を一つずつ', CUT11)) +
      I('tgov-p2-all', 40, 96, '<span>' + fm('確認するカスタマイズ {0} 件', CUT11) + '</span>', { w: SGW11, h: 56, cls: 'tgov-seg gray hidden' }) +
      CU11.map(function (c, k) {
        return I('tgov-p2-cs' + k, segX11(k), 96, '<span>' + c[1] + '</span>', { w: segW11(k), h: 56, cls: 'tgov-seg ' + c[2] + ' hidden' }) +
          tag('tgov-p2-cl' + k, 40, 176 + k * 44, 420, fm('{0}: <b>{1}</b>', c[0], c[1]), c[2]);
      }).join('') +
      [['旧データベース', '独自コード', 'gray'], ['クレンジング', '誤った住所を直す', 'amber'], ['マッピング', '標準データへ', 'blue'], ['標準システム', 'ガバメントクラウド', 'green']]
        .map(function (p, k) { return node('tgov-p2-pn' + k, 40 + k * 186, 90, 164, 80, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', p[2]); }).join('') +
      cap('tgov-p2-rc', 40, 196, 720, fm('ロードに失敗した件数（{0} 件中）', K.num(REC11))) +
      RH11.map(function (e, k) {
        return I('tgov-p2-rl' + k, 40, 226 + k * 46, fm('リハーサル {0}', k + 1), { w: 140, h: 36, cls: 'tgov-blab hidden' }) +
          I('tgov-p2-rb' + k, 190, 226 + k * 46, '<span>' + fm('{0} · {1}%', K.num(e), RHP11[k]) + '</span>', { w: Math.max(6, RHP11[k] * RPX11), h: 36, cls: 'tgov-bar ' + ['red', 'amber', 'green'][k] + ' hidden' });
      }).join('') +
      CUTS11.map(function (c, k) { return node('tgov-p2-co' + k, 40 + k * 186, 70, 164, 76, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', k === 3 ? 'green' : 'blue'); }).join('') +
      node('tgov-p2-oldt', 40, 190, 300, 100, '<b>旧システム</b><small>' + fm('{0} 件 · 税額 {1} 千円', K.num(REC11), K.num(TAX11)) + '</small>', 'gray') +
      node('tgov-p2-newt', 460, 190, 300, 100, '<b>新システム</b><small>' + fm('{0} 件 · 税額 {1} 千円', K.num(REC11), K.num(TAX11)) + '</small>', 'green') +
      tag('tgov-p2-eq', 350, 222, 100, '= 一致', 'green') +
      cap('tgov-p2-wc', 40, 64, 720, '稼働後のヘルプデスクの電話（1 日あたり）') +
      CALL11.map(function (c, k) {
        return I('tgov-p2-wl' + k, 40, 96 + k * 50, fm('{0} 週目', k + 1), { w: 100, h: 36, cls: 'tgov-blab hidden' }) +
          I('tgov-p2-wk' + k, 150, 96 + k * 50, '<span>' + c + '</span>', { w: c * WPX11, h: 36, cls: 'tgov-bar ' + (k === 0 ? 'red' : k === 3 ? 'green' : 'amber') + ' hidden' });
      }).join('') +
      I('tgov-p2-side', 420, 80, '', { w: 340, cls: 'card gray tgov-side hidden' }) +
      K.moral('tgov-p2-moral', 0, 400, 800, 'ギャップを決め、データをリハーサルし、合計を証明する'),
    steps: [
      st11({ line: N11.at('h', 'brief'), say: '星空市は住民税システムを、ガバメントクラウド上の<b>国の標準</b>に移さなければなりません。カワセミシステムズが移行パートナーです。',
        on: 'tgov-p2-old tgov-p2-city tgov-p2-team tgov-p2-due', w: 'tgov-p2-w0 tgov-p2-w1', wait: 4000 }),
      st11({ line: N11.at('h2', 'fit'), say: fm('最初のステップは<b>フィット＆ギャップ</b>です。12 年の間に、旧システムには {0} 件の独自カスタマイズがたまりました。一つずつ標準と比べます。', CUT11),
        on: 'tgov-p2-cc tgov-p2-all', run: function (a) { a.flash('tgov-p2-all'); } }),
      st11({ line: N11.at('res'), say: fm('<b>{0}%</b> はそのまま廃止です。30 件は業務を変え、標準の外に別の追加機能として残るのは {1} 件だけです。', DROPP11, CU11[2][1]),
        on: CS11.concat(CL11, ['tgov-p2-cc']), wait: 4400 }),
      st11({ line: N11.at('l1'), say: 'ギャップを決めるのは誰か？ベンダーではなく<b>税務課</b>です。ギャップは業務上の選択で、職員の働き方を変えるか、お金を払って違いを残すかです。',
        on: CS11.concat(['tgov-p2-cc']), side: ['ギャップの判断', '責任者：税務課長', 'ベンダーは選択肢を説明する', '判断ごとに理由を記録'], wait: 4200 }),
      st11({ line: N11.at('h3', 'map'), say: '2 つ目のステップは<b>データ</b>です。古い記録は独自コードや乱れた住所を使っています。クレンジングし、標準データにマッピングし、ロードします。',
        on: PN11, w: PW11, run: function (a) { a.send('tgov-p2-pn0', 'tgov-p2-pn3', '記録'); } }),
      st11({ line: N11.at('reh', 'l2'), say: fm('<b>リハーサル</b>を 3 回、毎回全件で行います。ロードの失敗は {0} 件から {1} 件、そしてわずか {2} 件に減り、本番の前に一件ずつ手で直します。', K.num(RH11[0]), RH11[1], RH11[2]),
        on: PN11.concat(RL11, RB11, ['tgov-p2-rc']), w: PW11, wait: 4600 }),
      st11({ line: N11.at('h4', 'cut'), say: '3 つ目のステップは週末の<b>本番切替</b>です。金曜に旧システムを凍結し、土曜にロード、日曜に確認、月曜に開庁します。',
        on: CO11, run: function (a) { CO11.forEach(function (id, k) { a.later(k * 300, function () { a.flash(id); }); }); } }),
      st11({ line: N11.at('cut', 'l2'), say: fm('稼働の前に証明します。<b>件数と税額の合計</b>が完全に一致すること、{0} 件と {1} 千円です。一致しなければ稼働しません。', K.num(REC11), K.num(TAX11)),
        on: CO11.concat(['tgov-p2-oldt', 'tgov-p2-newt', 'tgov-p2-eq']), run: function (a) { a.flash('tgov-p2-eq'); }, wait: 4400 }),
      st11({ line: N11.at('h5', 'run', 'h6', 'h7'), say: fm('4 つ目のステップは支援です。上位の問題を直すにつれ、ヘルプデスクの電話は 4 週間で 1 日 {0} 件から {1} 件に減ります（−{2}%）。決める、リハーサルする、証明する。', CALL11[0], CALL11[3], CALLP11),
        on: WK11.concat(WL11, ['tgov-p2-wc', 'tgov-p2-moral']), wait: 4400 })
    ]
  });

  /* ======================= 12. Incident: a benefit payment goes wrong ======================= */
  var N12 = K.notes('gov-incident-payment', [
    ['h', '# 事故：給付の支払いを誤る'],
    ['what', '一回限りの支援金、3,200 世帯'],
    ['', ''],
    ['h2', '# 検知と封じ込め'],
    ['det', '銀行ファイルの合計が計画と合わない'],
    ['stop', '次の実行を止め、証拠を残す'],
    ['', ''],
    ['h3', '# 規模を測る'],
    ['size', '一部の世帯に二重払い'],
    ['', ''],
    ['h4', '# 周知と是正'],
    ['tell', '市長に報告、お知らせ公表、各家庭に手紙'],
    ['back', '丁寧に返還をお願いし、相談窓口を開く'],
    ['', ''],
    ['h5', '# 根本原因と再発防止'],
    ['rc', 'ファイル形式の変更、端から端までの試験なし'],
    ['prev', 'コントロールトータル、ダブルチェック、ドライラン'],
    ['', ''],
    ['h6', '# 日本語の用語'],
    ['j1', '二重払い · 二重払い'],
    ['j2', '返還のお願い · 返還のお願い'],
    ['j3', '再発防止策 · 再発防止策']
  ]);
  /* Hoshizora City one-off support payment (fictional) */
  var HH12 = 3200, AMT12 = 30000, DUP12 = 41, BACK12 = 37;
  var PLAN12 = HH12 * AMT12, OVER12 = DUP12 * AMT12, FILE12 = PLAN12 + OVER12;
  var BACKP12 = Math.round(100 * BACK12 / DUP12);
  K.check(PLAN12 === 96000000 && OVER12 === 1230000 && FILE12 === 97230000 && BACKP12 === 90, 'gov-incident-payment');
  var yen = function (v) { return '¥' + K.num(v); };
  var PL12 = K.ids('tgov-p3-p', 4), PW12 = K.ids('tgov-p3-pw', 3);
  var TL12 = K.ids('tgov-p3-t', 4), WH12 = K.ids('tgov-p3-y', 4), YW12 = K.ids('tgov-p3-yw', 3);
  var ALL12 = PL12.concat(TL12, WH12, ['tgov-p3-plan', 'tgov-p3-file', 'tgov-p3-diff', 'tgov-p3-stop', 'tgov-p3-hh', 'tgov-p3-ok', 'tgov-p3-dup', 'tgov-p3-hc',
    'tgov-p3-bc', 'tgov-p3-bb', 'tgov-p3-ba', 'tgov-p3-side', 'tgov-p3-moral']);
  var base12 = K.stepper({ all: ALL12, wires: PW12.concat(YW12), side: 'tgov-p3-side' });
  /* every step resets the pipeline tones first, so a jump never keeps an old colour */
  var st12 = function (o) {
    var r = o.run;
    o.run = function (a) { K.tone(a, 'tgov-p3-p1', 'purple'); K.tone(a, 'tgov-p3-p2', 'amber'); if (r) r(a); };
    return base12(o);
  };
  var pipe12 = PL12.slice();
  var HHW12 = 720, OKW12 = Math.round(HHW12 * (HH12 - DUP12) / HH12);
  var DUPW12 = Math.max(60, HHW12 - OKW12);
  var BPX12 = 12;
  S.push({
    level: 'pro', id: 'gov-incident-payment', title: '事故：給付の支払いを誤る', pillar: '運用', file: 'payment-incident.md',
    tag: '公金の支払いを誤ったら、<b>止める、測る、伝える、直す</b>。そして同じ形では二度と起きないようにプロセスを変えます。',
    code: N12.code,
    html: svg(PW12.map(function (id, k) { return wire(id, 'M ' + (204 + k * 186) + ' 110 L ' + (226 + k * 186) + ' 110', {}); }).join('') +
        YW12.map(function (id, k) { return wire(id, 'M ' + (204 + k * 186) + ' 290 L ' + (226 + k * 186) + ' 290', {}); }).join('')) +
      [['給付システム', '世帯の一覧', 'blue'], ['支払いファイル', '支払い 1 件 = 1 行', 'purple'], ['銀行', '振込を実行', 'amber'], ['世帯', fm('{0} · 各 {1} 円', K.num(HH12), K.num(AMT12)), 'green']]
        .map(function (p, k) { return node('tgov-p3-p' + k, 40 + k * 186, 70, 164, 80, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', p[2]); }).join('') +
      node('tgov-p3-plan', 40, 180, 330, 80, '<b>計画の合計</b><small>' + fm('{0} × ¥{1} = {2}', K.num(HH12), K.num(AMT12), yen(PLAN12)) + '</small>', 'green') +
      node('tgov-p3-file', 430, 180, 330, 80, '<b>銀行ファイルの合計</b><small>' + yen(FILE12) + '</small>', 'red') +
      tag('tgov-p3-diff', 200, 280, 400, fm('差額：<b>+{0}</b>', yen(OVER12)), 'red') +
      tag('tgov-p3-stop', 40, 320, 720, '09:40 · 次の実行を<b>停止</b> · ファイルとログを証拠として保全', 'amber') +
      cap('tgov-p3-hc', 40, 180, 720, fm('{0} 世帯', K.num(HH12))) +
      I('tgov-p3-ok', 40, 206, '<span>' + fm('{0} 世帯は正しく支給', K.num(HH12 - DUP12)) + '</span>', { w: HHW12 - DUPW12, h: 50, cls: 'tgov-seg green hidden' }) +
      I('tgov-p3-dup', 40 + HHW12 - DUPW12, 206, '<span>' + DUP12 + '</span>', { w: DUPW12, h: 50, cls: 'tgov-seg red hidden' }) +
      tag('tgov-p3-hh', 40, 276, 720, fm('<b>{0} 世帯</b>に二重払い · 過払い {1} · 未払いなし', DUP12, yen(OVER12)), 'red') +
      I('tgov-p3-side', 40, 60, '', { w: 400, cls: 'card gray tgov-side hidden' }) +
      cap('tgov-p3-bc', 40, 230, 720, fm('4 週間後の返還：{1} 世帯中 {0} 世帯（{2}%）', BACK12, DUP12, BACKP12)) +
      I('tgov-p3-bb', 40, 260, '<span>' + DUP12 + '</span>', { w: DUP12 * BPX12, h: 36, cls: 'tgov-bar gray hidden' }) +
      I('tgov-p3-ba', 40, 306, '<span>' + BACK12 + '</span>', { w: BACK12 * BPX12, h: 36, cls: 'tgov-bar green hidden' }) +
      [['なぜ二重？', 'ファイルに同じ行が 2 つ'], ['なぜ？', '銀行が形式を変えた'], ['なぜ見逃した？', '試験は旧形式のまま'], ['なぜ止まらない？', '合計のチェックなし']]
        .map(function (w, k) { return node('tgov-p3-y' + k, 40 + k * 186, 250, 164, 80, '<b>' + w[0] + '</b><small>' + w[1] + '</small>', k === 3 ? 'red' : 'amber'); }).join('') +
      [['コントロールトータル', 'ファイル = 計画でなければ送らない'], ['ダブルチェック', '別の人が承認'], ['ドライラン', '銀行とテストファイル'], ['変更の通知', '銀行が先に IT へ連絡']]
        .map(function (t, k) { return node('tgov-p3-t' + k, 40 + k * 186, 250, 164, 80, '<b>' + t[0] + '</b><small>' + t[1] + '</small>', 'green'); }).join('') +
      K.moral('tgov-p3-moral', 0, 400, 800, 'お金が出る前に合計を確かめ、早く伝える'),
    steps: [
      st12({ line: N12.at('h', 'what'), say: fm('星空市は一回限りの支援金 {0} 円を <b>{1} 世帯</b>に支給します。給付システムがファイルを作り、銀行が振り込みます。', K.num(AMT12), K.num(HH12)),
        on: pipe12, w: PW12, run: function (a) { a.send('tgov-p3-p0', 'tgov-p3-p3', '¥'); } }),
      st12({ line: N12.at('h2', 'det'), say: fm('翌朝、銀行の報告は計画の {1} ではなく <b>{0}</b> でした。住民からも「2 回振り込まれた」と電話がありました。', yen(FILE12), yen(PLAN12)),
        on: pipe12.concat(['tgov-p3-plan', 'tgov-p3-file', 'tgov-p3-diff']), w: PW12, run: function (a) { a.flash('tgov-p3-diff'); }, wait: 4400 }),
      st12({ line: N12.at('stop'), say: 'まず<b>封じ込め</b>です。次の支払い処理を止め、ファイルとログに手を付けずに残します。直すのは何が起きたかがわかってからです。',
        on: pipe12.concat(['tgov-p3-plan', 'tgov-p3-file', 'tgov-p3-diff', 'tgov-p3-stop']), w: PW12.slice(0, 1), run: function (a) {
          K.tone(a, 'tgov-p3-p2', 'red'); a.flash('tgov-p3-stop');
        }, wait: 4200 }),
      st12({ line: N12.at('h3', 'size'), say: fm('次に<b>規模</b>を測ります。二重払いは {0} 世帯、過払いは合計 {1}。未払いの世帯はありません。これで市は何を伝えるべきかがわかります。', DUP12, yen(OVER12)),
        on: pipe12.concat(['tgov-p3-hc', 'tgov-p3-ok', 'tgov-p3-dup', 'tgov-p3-hh']), w: PW12, run: function (a) { K.tone(a, 'tgov-p3-p2', 'amber'); a.flash('tgov-p3-dup'); }, wait: 4200 }),
      st12({ line: N12.at('h4', 'tell'), say: '<b>早く、わかりやすく</b>伝えます。市長に報告し、当日にお知らせを公表し、対象の各家庭におわびの手紙を送ります。',
        side: ['即日', '市長と議会に報告', '市のサイトでお知らせ', '各家庭に手紙と電話', '後日、議会に報告'], wait: 4200 }),
      st12({ line: N12.at('back'), say: fm('返還は<b>丁寧に</b>お願いし、相談窓口と、すでに使った家庭への選択肢を用意します。4 週間後、{1} 世帯中 {0} 世帯が返還しました。', BACK12, DUP12),
        on: ['tgov-p3-bc', 'tgov-p3-bb', 'tgov-p3-ba'], side: ['是正', '振込または窓口での支払い', '必要なら分割払い', '担当者を一人に'], wait: 4400 }),
      st12({ line: N12.at('h5', 'rc'), say: 'プロセスに行き着くまで「なぜ」を繰り返し、<b>根本原因</b>を探します。銀行がファイル形式を変えたのに、試験は古い形式のままでした。',
        on: pipe12.concat(WH12), w: PW12.concat(YW12), run: function (a) { WH12.forEach(function (id, k) { a.later(k * 300, function () { a.flash(id); }); }); }, wait: 4400 }),
      st12({ line: N12.at('prev'), say: '再発防止はプロセスを変えることです。計画と一致しないファイルを止める<b>コントロールトータル</b>、2 人目の承認者、銀行とのドライランです。',
        on: pipe12.concat(TL12), w: PW12, run: function (a) { K.tone(a, 'tgov-p3-p1', 'green'); }, wait: 4400 }),
      st12({ line: N12.at('h6', 'j1', 'j2', 'j3'), say: '止める、測る、伝える、直す、防ぐ。ここで最も安い対策はコード 1 行でした。<b>お金が出る前に合計を確かめる</b>ことです。',
        on: pipe12.concat(TL12, ['tgov-p3-moral']), w: PW12, run: function (a) { K.tone(a, 'tgov-p3-p1', 'green'); } })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gov-japan-market': {
      facts: [
        ['概算要求', '府省が財務省に出す予算要求。毎年 8 月末が期限'],
        ['政府予算案', '内閣の予算案。通常 12 月下旬に決まり、国会で議決される'],
        ['全省庁統一資格', '全府省の入札に使える 1 回の登録。企業規模と実績で A〜D に格付け'],
        ['入札参加資格', '地方公共団体は独自の入札参加者名簿を持つ'],
        ['共同調達', '複数の市区町村が 1 つのシステムを共同で調達すること。都道府県が支援することも多い'],
        ['会計年度', '国も地方も 4 月 1 日から 3 月 31 日']
      ],
      pitfalls: [
        '1 月に「今年度」の仕事を提案する：予算は何か月も前に決まっている。',
        '入札公告が出るまで入札参加の登録をしない。',
        '合わせると市場の大きな部分を占める小さな町を無視する。'
      ],
      uses: [
        '各課の秋の予算要求の前に会う営業計画を立てる。',
        '4 月から入札公告を見て入札チームを計画する。',
        'パッケージベンダーと組み、多くの市区町村に届ける。'
      ],
      interview: [
        { q: '来年 4 月に始まる事業について、ベンダーはいつ市に接触すべきですか？', a: '春か初夏です。担当課が秋の予算要求に入れられ、議会が 2 月か 3 月に議決する前に間に合います。' },
        { q: '日本の公共 IT 市場の主な売り手は誰ですか？', a: 'パートナーの連なりを持つ大手システムインテグレーター、地方システムのパッケージベンダー、そして増えつつあるクラウド、SaaS、GovTech 企業です。' }
      ]
    },
    'gov-case-renewal': {
      facts: [
        ['フィット＆ギャップ', '現在の業務とカスタマイズを標準と比べ、廃止・変更・維持を決めること'],
        ['追加機能（オプション/別システム）', '標準システムの外に置き、標準のインターフェースでつなぐ機能'],
        ['移行リハーサル', '本番に近いデータで行う全件の試行ロード。エラーがほぼゼロになるまで繰り返す'],
        ['照合（リコンシリエーション）', '新旧システムの間で件数と合計が一致することを証明すること'],
        ['本番移行', '旧から新への計画的な切替。通常は凍結と Go/No-Go 判定を伴う'],
        ['ハイパーケア', '稼働後最初の数週間の手厚い支援']
      ],
      pitfalls: [
        'ベンダーにギャップを決めさせ、業務責任者が結果を受け入れない。',
        '全件ではなく少ないサンプルでリハーサルする。',
        '合計に基づく Go/No-Go のルールを書かずに稼働する。'
      ],
      uses: [
        '各課とフィット＆ギャップのワークショップを行う。',
        'リハーサルごとの失敗件数を KPI として追う。',
        '窓口の開庁時間に合わせて週末の本番切替を計画する。'
      ],
      interview: [
        { q: '税務システムの本番切替で、良い Go/No-Go 判定とはどんなものですか？', a: '新旧の件数と金額の合計が一致し、主要なテストケースが通り、業務責任者が承認することです。不一致があれば No-Go です。' },
        { q: 'なぜベンダーではなく業務側がギャップを決めるべきなのですか？', a: '各ギャップは職員の働き方や何にお金を払うかの選択だからです。責任者がその結果を引き受け、説明しなければなりません。' }
      ]
    },
    'gov-incident-payment': {
      facts: [
        ['コントロールトータル', 'ファイルを送る前に、金額と件数の合計を計画と照らし合わせること'],
        ['ダブルチェック（4 つの目）', '支払い処理を出す前に、2 人目が承認すること'],
        ['ドライラン', '変更の後、本物のお金を使わずに、実際の経路でテストファイルを流すこと'],
        ['封じ込め', '根本原因のために証拠を残しつつ、まず被害の拡大を止めること'],
        ['なぜなぜ分析', '原因が変えられるプロセスになるまで「なぜ」を繰り返すこと'],
        ['再発防止策', '再発を防ぐ対策。議会や住民に報告されることが多い']
      ],
      pitfalls: [
        '規模を測り記録する前に、こっそりデータを直す。',
        '足りなかった対策ではなく、一人を責める。',
        'すべての詳細がわかるまで住民への周知を待つ。'
      ],
      uses: [
        'すべての支払いファイルにコントロールトータルのチェックを加える。',
        'ファイル形式の変更をどう通知・試験するか、銀行と取り決める。',
        'わかりやすい言葉で住民へのお知らせと家庭への手紙を書く。'
      ],
      interview: [
        { q: '重複を含む支払いファイルが送られました。最初に何をしますか？', a: '以後の処理を止めて証拠を残し、影響の規模を測り、関係者に早く伝え、影響を受けた人への是正を行い、根本原因を直します。' },
        { q: 'この事故を見つけられた対策はどれですか？', a: 'ファイルの件数と金額を承認済みの計画と比べ、差があれば送信を止めるコントロールトータルです。' }
      ]
    }
  });
})();
