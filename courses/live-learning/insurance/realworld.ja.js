/* Insurance track: Real-world lessons (level 'pro'): a client project modernising motor claims, an incident
 * (a typhoon claims surge), and the Japan life insurance market and its sales channels.
 * Stage is 800 x 450 px; NOTES panel, lines found by text. Every step paints its full end state.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * Every class and id starts with isr4- (CSS: realworld.css).
 * People, companies and figures are fictional examples; Japan facts are stated in outline as of 2026.
 * General education, not legal or financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* f('text {0} and {1}', x, y): one translatable string with numbers filled in */
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="isr4-li">' + h + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral isr4-moral hidden' }); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('insurance pro ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 1. Client project: modernising motor claims ======================= */
  var cmCode = [
    '# 依頼内容',
    'Kaede General：自動車保険の支払が遅く、費用が高く、苦情が多い',
    '',
    '# 現状（As-Is）',
    '電話受付 → 紙の書類 → 損害調査の訪問 → 見積 → 承認 → 支払',
    '自動で処理される請求は少なく、大半は人を待つ',
    '',
    '# あるべき姿（To-Be）',
    '写真付きのアプリ受付 → 写真査定 → 振り分け → 小口の請求を自動承認',
    '損害調査担当は、けが、争い、大口損害に集中する',
    '',
    '# ビジネスケース',
    '自動処理が増えるほど 1 件あたりの処理費用が下がる',
    '処理日数も一緒に下がる',
    '',
    '# ロードマップ',
    'フェーズ 1 デジタル受付 · フェーズ 2 振り分けパイロット · フェーズ 3 拡大と自動支払',
    '',
    '# リスク',
    '漏れと詐欺、損害調査担当の役割の変化、レガシーとの連携、合意形成',
    '',
    '# まとめ',
    '現状を測り、段階的に変え、漏れを防ぐ'
  ];
  var cmAt = finder('claims-modernisation', cmCode);
  var CM = { claims: 120000, stp0: 8, stp1: 35, costStp: 4000, costMan: 19000, dayStp: 1, dayMan: 21, invest: 900000000 };
  var cmCost = function (s) { return Math.round((s * CM.costStp + (100 - s) * CM.costMan) / 100); };
  var cmDays = function (s) { return Math.round((s * CM.dayStp + (100 - s) * CM.dayMan) / 10) / 10; };
  var CM_C0 = cmCost(CM.stp0), CM_C1 = cmCost(CM.stp1), CM_SAVE = (CM_C0 - CM_C1) * CM.claims;
  var CM_D0 = cmDays(CM.stp0), CM_D1 = cmDays(CM.stp1);
  var CM_PAY = Math.round(12 * CM.invest / CM_SAVE);
  if (CM_C0 !== 17800 || CM_C1 !== 13750 || CM_SAVE !== 486000000 || CM_D0 !== 19.4 || CM_D1 !== 14 || CM_PAY !== 22) throw new Error('claims-modernisation: data');
  var CM_AS = [['電話受付', 'コールセンター'], ['紙の書類', '郵送'], ['損害調査の訪問', '日程を予約'], ['見積もる', '修理工場'], ['承認', 'ハンコ 2 つ'], ['支払', 'バッチ']];
  var CM_TO = [['アプリ受付', '写真'], ['写真査定', 'モデル + 確認'], ['振り分け', 'ルール + スコア'], ['自動承認', '小口で明確'], ['支払', '即日']];
  var CM_AN = ids('isr4-a-s', 6), CM_TN = ids('isr4-a-t', 5);
  var CM_BAD = ['isr4-a-s1', 'isr4-a-s2', 'isr4-a-s4'];
  var CM_KB = ['isr4-a-k0', 'isr4-a-k1', 'isr4-a-kh0', 'isr4-a-kl0', 'isr4-a-kl1'];
  var CM_PH = ids('isr4-a-ph', 3);
  var CM_ALL = CM_AN.concat(CM_TN, CM_KB, CM_PH, ['isr4-a-card', 'isr4-a-ax', 'isr4-a-side', 'isr4-a-moral']);
  var cmBars = function (a, kind) {
    var v0 = kind === 'cost' ? CM_C0 : CM_D0, v1 = kind === 'cost' ? CM_C1 : CM_D1, mx = kind === 'cost' ? 20000 : 22;
    a.text('isr4-a-kh0', kind === 'cost' ? '1 件あたりの処理費用' : '平均処理日数（日）');
    a.text('isr4-a-kl0', f('現在 · STP {0}%', CM.stp0)); a.text('isr4-a-kl1', f('目標 · STP {0}%', CM.stp1));
    a.text('isr4-a-k0', '<span class="isr4-bl">' + (kind === 'cost' ? yen(v0) : v0) + '</span>');
    a.text('isr4-a-k1', '<span class="isr4-bl">' + (kind === 'cost' ? yen(v1) : v1) + '</span>');
    a.css('isr4-a-k0', 'width', Math.round(330 * v0 / mx) + 'px'); a.css('isr4-a-k1', 'width', Math.round(330 * v1 / mx) + 'px');
    return 'isr4-a-k0 isr4-a-k1 isr4-a-kh0 isr4-a-kl0 isr4-a-kl1';
  };
  S.push({
    level: 'pro', id: 'claims-modernisation', title: '顧客プロジェクト：自動車保険の保険金支払の近代化', pillar: '顧客事例', file: 'claims-project.md',
    tag: 'コンサルティング事例：<b>現状</b>を測り、<b>あるべき姿</b>を設計し、<b>ビジネスケース</b>を示し、段階的に変えます。',
    code: cmCode.join('\n'),
    html:
      CM_AS.map(function (s, k) { return I('isr4-a-s' + k, 20 + k * 85, 24, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 78, h: 64, cls: 'isr4-node gray hidden' }); }).join('') +
      CM_TO.map(function (s, k) { return I('isr4-a-t' + k, 20 + k * 102, 24, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 94, h: 64, cls: 'isr4-node green hidden' }); }).join('') +
      I('isr4-a-card', 20, 106, '', { w: 505, cls: 'card blue hidden' }) +
      I('isr4-a-kh0', 20, 250, '', { w: 505, cls: 'isr4-cap hidden' }) +
      I('isr4-a-kl0', 20, 284, '', { w: 145, cls: 'isr4-bl isr4-r hidden' }) +
      I('isr4-a-kl1', 20, 334, '', { w: 145, cls: 'isr4-bl isr4-r hidden' }) +
      I('isr4-a-k0', 175, 276, '', { w: 100, h: 32, cls: 'isr4-bar red hidden', style: 'padding:6px 8px' }) +
      I('isr4-a-k1', 175, 326, '', { w: 100, h: 32, cls: 'isr4-bar green hidden', style: 'padding:6px 8px' }) +
      I('isr4-a-ax', 260, 250, '0 → 18 か月', { w: 265, cls: 'isr4-cap hidden' }) +
      [['フェーズ 1 · デジタル受付', 0, 6, 'blue'], ['フェーズ 2 · 振り分けと写真', 6, 12, 'amber'], ['フェーズ 3 · 拡大 + 自動支払', 12, 18, 'green']].map(function (p, k) {
        return I('isr4-a-ph' + k, 20, 278 + k * 40, '<span class="isr4-bl isr4-phl">' + p[0] + '</span><span class="isr4-bar ' + p[3] + ' isr4-phb" style="left:' + (240 + p[1] * 15) + 'px;width:' + ((p[2] - p[1]) * 15) + 'px">' + p[1] + '–' + p[2] + '</span>', { w: 505, h: 32, cls: 'hidden' });
      }).join('') +
      I('isr4-a-side', 540, 20, '', { w: 240, cls: 'card gray isr4-side hidden' }) +
      moral('isr4-a-moral', 0, 400, 800, '現状、あるべき姿、ビジネスケース、段階的な変革'),
    steps: [
      { line: cmAt('# 依頼内容', 'Kaede General：自動車保険の支払が遅く、費用が高く、苦情が多い'), say: f('Kaede General があなたのチームに依頼します。年 <b>{0}</b> 件の自動車保険の請求処理が遅く費用もかかり、苦情が増えています。', num(CM.claims)), run: function (a) {
        a.text('isr4-a-card', hd('依頼内容') + li('CEO：「単純な請求は数週間ではなく数日で支払い、処理費用を下げたい」') + li('範囲：日本の自動車保険の車両損害の請求。人身の請求は当面手作業のまま。') + li('チーム：プロジェクトマネージャー、保険金の専門家、データアナリスト、アーキテクト。'));
        side(a, 'isr4-a-side', 'まず質問から', ['「遅い」とは数字でいうと？', '時間はどこで使われている？', '変えるには誰の合意が必要？']);
        paint(a, CM_ALL, 'isr4-a-card isr4-a-side'); a.move('isr4-a-card', 20, 20);
      }, wait: 4200 },
      { line: cmAt('# 現状（As-Is）', '電話受付 → 紙の書類 → 損害調査の訪問 → 見積 → 承認 → 支払', '自動で処理される請求は少なく、大半は人を待つ'), say: '<b>現状</b>の流れを描きます：電話、紙の書類、訪問、見積、2 つの承認、バッチ支払。待ち時間の大半は 3 つのステップが原因です。', run: function (a) {
        a.text('isr4-a-card', hd('問題点（赤）') + li('<b>紙の書類</b>：顧客に郵送して返送され、不備も多い。') + li('<b>損害調査の訪問</b>：へこんだバンパーでも空き日を待つ。') + li('<b>承認</b>：金額に関係なく、すべての支払にハンコ 2 つ。'));
        side(a, 'isr4-a-side', 'どう調べたか', ['1 週間、担当者に同行した。', '保険金システムから 12 か月分のタイムスタンプを抽出した。', '苦情を 200 件読んだ。']);
        paint(a, CM_ALL, CM_AN.join(' ') + ' isr4-a-card isr4-a-side'); a.move('isr4-a-card', 20, 106);
        CM_AN.forEach(function (id) { tone(a, id, CM_BAD.indexOf(id) >= 0 ? 'red' : 'gray'); });
      }, wait: 4600 },
      { line: cmAt('自動で処理される請求は少なく、大半は人を待つ'), say: f('現状の数字：自動で処理される請求は <b>{0}%</b> だけで、平均的な請求の処理費用は <b>{1}</b>、日数は <b>{2} 日</b>です。', CM.stp0, yen(CM_C0), CM_D0), run: function (a) {
        a.text('isr4-a-card', hd('現状の KPI') + '<div class="field"><i>' + 'ストレート・スルー（STP）の割合' + '</i><b>' + CM.stp0 + '%</b></div>' +
          '<div class="field"><i>' + f('費用：STP {0}、手作業 {1}', yen(CM.costStp), yen(CM.costMan)) + '</i><b>' + yen(CM_C0) + '</b></div>' +
          '<div class="field"><i>' + f('日数：STP {0}、手作業 {1}', CM.dayStp, CM.dayMan) + '</i><b>' + CM_D0 + '</b></div>');
        side(a, 'isr4-a-side', 'まず現状', ['現状の数字がなければ、成功を誰も証明できません。', '今のうちに財務部門・保険金部門と定義を合意します。']);
        paint(a, CM_ALL, CM_AN.join(' ') + ' isr4-a-card isr4-a-side'); a.move('isr4-a-card', 20, 106);
        CM_AN.forEach(function (id) { tone(a, id, CM_BAD.indexOf(id) >= 0 ? 'red' : 'gray'); });
      }, wait: 4600 },
      { line: cmAt('# あるべき姿（To-Be）', '写真付きのアプリ受付 → 写真査定 → 振り分け → 小口の請求を自動承認', '損害調査担当は、けが、争い、大口損害に集中する'), say: '<b>あるべき姿</b>の流れ：写真付きのアプリ受付、写真査定、振り分け、小口で明確な請求の自動承認、即日支払。難しい案件は損害調査担当が扱います。', run: function (a) {
        a.text('isr4-a-card', hd('設計の原則') + li('正しいデータを受付で 1 回だけ集める。') + li('小口で明確な請求はルールが判断し、残りは人が確認する。') + li('承認は金額で上限を決め、すべてにハンコ 2 つではなくする。'));
        side(a, 'isr4-a-side', '技術だけではない', ['新しい承認ルールには取締役会の決定が必要です。', '提携修理工場に写真査定を受け入れてもらう必要があります。']);
        paint(a, CM_ALL, CM_TN.join(' ') + ' isr4-a-card isr4-a-side'); a.move('isr4-a-card', 20, 106);
      }, wait: 4600 },
      { line: cmAt('# ビジネスケース', '自動処理が増えるほど 1 件あたりの処理費用が下がる'), say: f('STP が {0}% から {1}% に上がれば、1 件あたりの費用は {2} から <b>{3}</b> に下がります：<b>年 ¥{4}m</b> ほど。¥{5}m のプロジェクトは約 {6} か月で回収できます。', CM.stp0, CM.stp1, yen(CM_C0), yen(CM_C1), CM_SAVE / 1e6, CM.invest / 1e6, CM_PAY), run: function (a) {
        a.text('isr4-a-card', hd('ビジネスケース') + '<div class="field"><i>' + f('節約：({0} − {1}) × {2} 件', yen(CM_C0), yen(CM_C1), num(CM.claims)) + '</i><b>' + yen(CM_SAVE) + '</b></div>' +
          '<div class="field"><i>' + f('{0} の回収期間', yen(CM.invest)) + '</i><b>' + f('{0} か月', CM_PAY) + '</b></div>');
        side(a, 'isr4-a-side', '誠実に', ['前提と、控えめなケース（STP 25%）も示す。', '自動化による漏れはコスト：含めること。', '数字はすべて例示です。']);
        paint(a, CM_ALL, CM_TN.join(' ') + ' isr4-a-card isr4-a-side ' + cmBars(a, 'cost')); a.move('isr4-a-card', 20, 106);
      }, wait: 5000 },
      { line: cmAt('処理日数も一緒に下がる'), say: f('平均処理日数は {0} 日から <b>{1} 日</b>に下がり、顧客の不満が最も多い単純な請求は 1 日になります。', CM_D0, CM_D1), run: function (a) {
        a.text('isr4-a-card', hd('顧客への効果') + li('平均だけでなく経路ごとに報告する。') + li('ファストトラックと手作業の請求で、苦情と満足度を分けて追う。'));
        side(a, 'isr4-a-side', '運営委員会向けの KPI', ['STP の割合、処理日数、1 件あたりの費用。', '漏れ（抜き取り監査）、苦情、再開率。']);
        paint(a, CM_ALL, CM_TN.join(' ') + ' isr4-a-card isr4-a-side ' + cmBars(a, 'days')); a.move('isr4-a-card', 20, 106);
      }, wait: 4600 },
      { line: cmAt('# ロードマップ', 'フェーズ 1 デジタル受付 · フェーズ 2 振り分けパイロット · フェーズ 3 拡大と自動支払'), say: '18 か月かけて段階的に変えます：まず<b>デジタル受付</b>、次に 1 地域で<b>振り分けと写真査定のパイロット</b>、そして<b>拡大と自動支払</b>です。', run: function (a) {
        a.text('isr4-a-card', hd('なぜ段階的に') + li('フェーズ 1 で早い成果と、フェーズ 2 のためのよいデータが得られます。') + li('パイロットで拡大前に STP 率と漏れを確かめます。') + li('各フェーズに KPI 付きの実施判断ゲートがあります。'));
        side(a, 'isr4-a-side', 'ロードマップ', ['古い保険金システムとは API で連携し、このプロジェクトでは置き換えない。', '仕事が変わる前に損害調査担当を研修する。']);
        paint(a, CM_ALL, CM_PH.join(' ') + ' isr4-a-ax isr4-a-card isr4-a-side'); a.move('isr4-a-card', 20, 20);
      }, wait: 4600 },
      { line: cmAt('# リスク', '漏れと詐欺、損害調査担当の役割の変化、レガシーとの連携、合意形成'), say: '主なリスク：自動承認による<b>漏れと詐欺</b>、<b>損害調査担当</b>の役割の変化、<b>レガシー</b>システムとの連携、部門をまたいだ<b>合意形成</b>です。', run: function (a) {
        a.text('isr4-a-card', hd('リスクと対応') + li('<b>漏れ</b>：金額上限、不正スコア、STP 請求の無作為監査。') + li('<b>人</b>：損害調査担当は複雑な請求と品質確認に移り、職を失うわけではない。') + li('<b>合意形成</b>：日本の組織では、正式な承認（稟議）の前に各部門と早めに話す（根回し）。'));
        side(a, 'isr4-a-side', '日本で働く', ['詳細な要件定義書が求められます。', 'システムはベンダー（SIer）が作ることが多いので、責任分担を明確に合意します。']);
        paint(a, CM_ALL, CM_PH.join(' ') + ' isr4-a-ax isr4-a-card isr4-a-side'); a.move('isr4-a-card', 20, 20);
      }, wait: 4800 },
      { line: cmAt('# まとめ', '現状を測り、段階的に変え、漏れを防ぐ'), say: '現状を<b>測り</b>、あるべき姿を<b>設計し</b>、<b>ビジネスケース</b>を示し、漏れの統制をしながら<b>段階的に</b>変えます。', run: function (a) {
        a.text('isr4-a-card', hd('顧客への成果物') + li('時間と問題点を入れた現状マップ。') + li('承認ルールを含むあるべき姿の設計。') + li(f('ビジネスケース：年 {0}、回収 {1} か月。', yen(CM_SAVE), CM_PAY)) + li('ゲート、リスク、責任者を入れた 18 か月のロードマップ。'));
        side(a, 'isr4-a-side', 'ポイント', ['まず数字、次に設計。', '単純なものは自動化し、難しいものは人に任せる。', 'ゲートと監査で誠実さを保つ。']);
        paint(a, CM_ALL, CM_TN.join(' ') + ' isr4-a-card isr4-a-side isr4-a-moral'); a.move('isr4-a-card', 20, 106);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Incident: a typhoon claims surge ======================= */
  var tyCode = [
    '# 上陸前',
    'Cat モデルが損害を推定し、要員、提携先、再保険会社に警戒を呼びかける',
    '',
    '# 急増',
    '1 週間で数千件の物件の請求',
    '通常の処理能力では追いつかず、未処理が増える',
    '',
    '# 対応',
    '応援要員と外部の損害調査会社',
    '振り分け：小さな損害は写真で支払い、大きな損害は現地調査',
    'わかりやすい連絡。支援が必要な顧客を優先',
    '',
    '# お金',
    '事象の備金：早く見積もり、頻繁に更新する',
    '再保険会社からの異常災害超過損害額の回収',
    '',
    '# 日本の補償',
    '火災保険は風災と雹災を補償。水災は契約による',
    '地震の損害には地震保険が必要',
    '',
    '# まとめ',
    '事前に備え、最中に振り分け、事後に備金と回収'
  ];
  var tyAt = finder('typhoon-cat-event', tyCode);
  var TY_D = [300, 2400, 3800, 3100, 2200, 1500, 900];
  var TY_N = 600, TY_S = 2000;
  var TY_TOT = sum(TY_D);
  var tyBacklog = function (cap) { var c = 0; return TY_D.map(function (v, i) { c += v; return c - Math.min(c, cap(i)); }); };
  var TY_BN = tyBacklog(function (i) { return TY_N * (i + 1); }), TY_BS = tyBacklog(function (i) { return TY_N + TY_S * i; });
  var TY_RES = [['1 日目 · モデル', 35], ['7 日目 · 請求到着', 40], ['30 日目 · 査定済み', 42]];
  var TY_RE = { ret: 10, lim: 30 };
  var TY_G = TY_RES[2][1], TY_REC = Math.min(Math.max(TY_G - TY_RE.ret, 0), TY_RE.lim), TY_NET = TY_G - TY_REC;
  if (TY_TOT !== 14200 || TY_BN[6] !== 10000 || TY_BS[6] !== 1600 || TY_REC !== 30 || TY_NET !== 12) throw new Error('typhoon-cat-event: data');
  var TY_DB = ids('isr4-b-d', 7), TY_DL = ids('isr4-b-dl', 7);
  var TY_NB = ids('isr4-b-n', 7), TY_SB = ids('isr4-b-s', 7);
  var TY_RB = ids('isr4-b-r', 3), TY_RL = ids('isr4-b-rl', 3);
  var TY_X = 70, TY_DX = 62, TY_BOT = 380;
  var TY_ALL = TY_DB.concat(TY_DL, TY_NB, TY_SB, TY_RB, TY_RL, ['isr4-b-ch', 'isr4-b-ax', 'isr4-b-lg', 'isr4-b-k0', 'isr4-b-k1', 'isr4-b-k2', 'isr4-b-kl', 'isr4-b-card', 'isr4-b-side', 'isr4-b-moral']);
  var TY_DAYS = TY_DB.concat(TY_DL, ['isr4-b-ch', 'isr4-b-ax']).join(' ');
  var TY_BACK = TY_NB.concat(TY_SB, ['isr4-b-ch', 'isr4-b-ax', 'isr4-b-lg']).join(' ');
  var TY_KPX = 14;
  S.push({
    level: 'pro', id: 'typhoon-cat-event', title: 'インシデント：台風による請求の急増', pillar: 'インシデント', file: 'typhoon.md',
    tag: '台風で 1 週間、通常の <b>20 倍</b>のペースで請求が届きます：応援体制、振り分け、備金、再保険。',
    code: tyCode.join('\n'),
    html:
      I('isr4-b-card', 20, 20, '', { w: 505, cls: 'card amber hidden' }) +
      I('isr4-b-ch', 300, 214, '', { w: 225, cls: 'isr4-cap hidden' }) +
      TY_D.map(function (v, k) {
        var h = Math.round(v * 0.04);
        return I('isr4-b-d' + k, TY_X + k * TY_DX, TY_BOT - h, '', { w: 40, h: h, cls: 'isr4-bar amber hidden' }) +
          I('isr4-b-dl' + k, TY_X + k * TY_DX - 12, TY_BOT - h - 18, num(v), { w: 64, cls: 'isr4-bl isr4-c hidden' });
      }).join('') +
      TY_BN.map(function (v, k) {
        return I('isr4-b-n' + k, TY_X + k * TY_DX, TY_BOT - Math.max(2, Math.round(v * 0.015)), '', { w: 22, h: Math.max(2, Math.round(v * 0.015)), cls: 'isr4-bar red hidden' }) +
          I('isr4-b-s' + k, TY_X + k * TY_DX + 24, TY_BOT - Math.max(2, Math.round(TY_BS[k] * 0.015)), '', { w: 22, h: Math.max(2, Math.round(TY_BS[k] * 0.015)), cls: 'isr4-bar green hidden' });
      }).join('') +
      I('isr4-b-ax', TY_X - 10, TY_BOT + 4, '<span>' + '1 日目' + '</span><span>' + '7 日目' + '</span>', { w: 6 * TY_DX + 60, cls: 'isr4-ax hidden', style: 'display:flex;justify-content:space-between' }) +
      I('isr4-b-lg', 60, 214, '<span class="chip red">' + f('通常のチーム：残り {0}', num(TY_BN[6])) + '</span><br><span class="chip green" style="margin-top:4px">' + f('応援あり：残り {0}', num(TY_BS[6])) + '</span>', { w: 225, cls: 'hidden' }) +
      TY_RES.map(function (r, k) {
        return I('isr4-b-rl' + k, 20, 262 + k * 40, r[0], { w: 140, cls: 'isr4-bl isr4-r hidden' }) +
          I('isr4-b-r' + k, 170, 256 + k * 40, '<span class="isr4-bl">' + r[1] + '</span>', { w: r[1] * 8, h: 28, cls: 'isr4-bar purple hidden', style: 'padding:5px 8px' });
      }).join('') +
      I('isr4-b-k0', 40, 280, '<span class="isr4-bl">' + TY_RE.ret + '</span>', { w: TY_RE.ret * TY_KPX, h: 40, cls: 'isr4-bar blue hidden', style: 'padding:10px 6px' }) +
      I('isr4-b-k1', 40 + TY_RE.ret * TY_KPX, 280, '<span class="isr4-bl">' + TY_REC + '</span>', { w: TY_REC * TY_KPX, h: 40, cls: 'isr4-bar purple hidden', style: 'padding:10px 6px' }) +
      I('isr4-b-k2', 40 + (TY_RE.ret + TY_REC) * TY_KPX, 280, '<span class="isr4-bl">' + (TY_G - TY_RE.ret - TY_REC) + '</span>', { w: Math.max(30, (TY_G - TY_RE.ret - TY_REC) * TY_KPX), h: 40, cls: 'isr4-bar blue hidden', style: 'padding:10px 6px' }) +
      I('isr4-b-kl', 20, 334, f('グロス {0} · 回収 {1} · ネット {2}（¥ 十億）', TY_G, TY_REC, TY_NET), { w: 505, cls: 'isr4-tag purple hidden' }) +
      I('isr4-b-side', 540, 20, '', { w: 240, cls: 'card gray isr4-side hidden' }) +
      moral('isr4-b-moral', 0, 400, 800, '事前に備え、最中に振り分け、事後に備金と回収'),
    steps: [
      { line: tyAt('# 上陸前', 'Cat モデルが損害を推定し、要員、提携先、再保険会社に警戒を呼びかける'), say: '上陸の 3 日前、Kaede の <b>Cat モデル</b>は ¥30–50 billion の損害を推定します。インシデントチームが準備を始めます。', run: function (a) {
        a.text('isr4-b-card', hd('T − 3 日') + li('外部の損害調査会社とコールセンター要員を手配。') + li('修理・屋根の提携先に連絡。') + li('再保険会社に事象が迫っていることを伝える。') + li('Web、アプリ、SMS のメッセージを準備。'));
        side(a, 'isr4-b-side', 'インシデントの役割', ['インシデント責任者、保険金、顧客サービス、IT、財務・再保険、広報。', '毎日 1 回の朝会と 1 つのダッシュボード。']);
        paint(a, TY_ALL, 'isr4-b-card isr4-b-side');
      }, wait: 4400 },
      { line: tyAt('# 急増', '1 週間で数千件の物件の請求'), say: f('台風が上陸。7 日間で <b>{0}</b> 件の物件の請求が届き、3 日目に {1} 件でピークになります。通常は 1 日 {2} 件です。', num(TY_TOT), num(TY_D[2]), TY_N), run: function (a) {
        a.text('isr4-b-card', hd('急増') + li('屋根瓦、窓、塀、1 階の浸水、車の損害。') + li('電話はつながらず、最初の報告の大半はアプリから。'));
        a.text('isr4-b-ch', '1 日あたりの新規請求');
        side(a, 'isr4-b-side', 'ピークの負荷', ['3 日目だけで通常の 6 倍。', 'システムも拡張が必要：受付、電話、支払。']);
        paint(a, TY_ALL, TY_DAYS + ' isr4-b-card isr4-b-side');
      }, wait: 4400 },
      { line: tyAt('通常の処理能力では追いつかず、未処理が増える'), say: f('通常のチーム（1 日 {0} 件）では、7 日目に<b>未処理</b>が {1} 件に達します。応援要員（2 日目から 1 日 {2} 件）がいれば {3} 件です。', TY_N, num(TY_BN[6]), num(TY_S), num(TY_BS[6])), run: function (a) {
        a.text('isr4-b-card', hd('処理能力の計画') + li('他地域・他種目から研修済みの要員を借りる。') + li('現地調査に外部の損害調査会社。') + li('この事象に限り、監査付きで書類と承認上限を簡素化。'));
        a.text('isr4-b-ch', '1 日ごとの待ち件数（未処理）');
        side(a, 'isr4-b-side', '未処理', ['未処理 = 受け付けた請求 − 処理した請求。', '未処理の 1 日 1 日が、壊れた屋根のまま待つ家族です。']);
        paint(a, TY_ALL, TY_BACK + ' isr4-b-card isr4-b-side');
      }, wait: 4800 },
      { line: tyAt('# 対応', '応援要員と外部の損害調査会社', '振り分け：小さな損害は写真で支払い、大きな損害は現地調査'), say: '<b>振り分け</b>：小さな損害（例：¥300,000 未満）は写真で数日以内に支払い、大きな損害は現地調査、被害の大きい地域ではドローンや航空写真も使います。', run: function (a) {
        a.text('isr4-b-card', hd('この事象の振り分けルール') + li('<b>写真での請求</b>：小さく明確な損害。早く支払い、後で一部を監査。') + li('<b>現地調査</b>：構造的な損害、高額、争いのあるもの。') + li('<b>優先</b>：住めなくなった住宅。'));
        side(a, 'isr4-b-side', '速さと漏れ', ['迅速支払の上限を上げると顧客は助かりますが、漏れも増えます。', '上限は意図して決め、記録し、後で見直します。']);
        paint(a, TY_ALL, TY_BACK + ' isr4-b-card isr4-b-side');
      }, wait: 4800 },
      { line: tyAt('わかりやすい連絡。支援が必要な顧客を優先'), say: '顧客に<b>今すべきこと</b>（写真、領収書の保管、応急修理）と、<b>いつ</b>連絡があるかを伝えます。高齢者や支援が必要な顧客には先に電話します。', run: function (a) {
        a.text('isr4-b-card', hd('顧客への連絡') + li('わかりやすい 1 ページ：請求の方法、補償内容、保管するもの。') + li('承認を待たずに応急修理（屋根のブルーシート）を認める。') + li('台風の後に訪問してくる悪質な修理業者に注意を呼びかける。'));
        side(a, 'isr4-b-side', '信頼はここで得られる', ['災害時の請求対応は何年も記憶に残ります。', '代理店とコールセンターは同じ説明を使います。']);
        paint(a, TY_ALL, 'isr4-b-card isr4-b-side');
      }, wait: 4600 },
      { line: tyAt('# お金', '事象の備金：早く見積もり、頻繁に更新する'), say: f('財務部門は早い段階で<b>事象の備金</b>を設定します：1 日目はモデルから {0}bn、7 日目は {1}bn、査定が進んだ 30 日目には {2}bn（¥ 十億）。', TY_RES[0][1], TY_RES[1][1], TY_RES[2][1]), run: function (a) {
        a.text('isr4-b-card', hd('事象の備金') + li('初期の備金の大半は IBNR：まだ報告されていない請求です。') + li('少なくとも毎週更新し、変更のたびに経営陣に説明します。'));
        side(a, 'isr4-b-side', 'なぜ早く', ['業績、ソルベンシー、再保険の回収がすべてこれに左右されます。', '遅すぎる正確な数字より、今日の慎重な見積もり。']);
        paint(a, TY_ALL, TY_RB.concat(TY_RL).join(' ') + ' isr4-b-card isr4-b-side');
      }, wait: 4600 },
      { line: tyAt('再保険会社からの異常災害超過損害額の回収'), say: f('<b>異常災害超過損害額再保険</b>（{0} xs {1}）で ¥{3}bn のうち ¥{2}bn を回収し、Kaede のネット損害は <b>¥{4}bn</b> です。', TY_RE.lim, TY_RE.ret, TY_REC, TY_G, TY_NET), run: function (a) {
        a.text('isr4-b-card', hd('再保険会社からの回収') + li('特約の定めどおり、再保険会社に早めに通知する。') + li('特約の時間条項に基づき、損害が<b>1 つの事象</b>に属することを示す。') + li('資金を守るため、保険金の支払に合わせて回収する。'));
        side(a, 'isr4-b-side', 'グロスではなくネット', ['取締役会が気にするのはネット損害とソルベンシー比率です。', '来年は Cat カバーが高くなります。']);
        paint(a, TY_ALL, 'isr4-b-k0 isr4-b-k1 isr4-b-k2 isr4-b-kl isr4-b-card isr4-b-side');
      }, wait: 4600 },
      { line: tyAt('# 日本の補償', '火災保険は風災と雹災を補償。水災は契約による', '地震の損害には地震保険が必要'), say: '日本の住宅の<b>火災保険</b>はふつう風災と雹災を補償しますが、<b>水災</b>は契約によります。地震の損害には別の<b>地震保険</b>が必要です。', run: function (a) {
        a.text('isr4-b-card', hd('日本の住宅の補償') + li('<b>火災保険</b>：火災、風災、雹災、雪災。水災は選んだ場合のみ。') + li('<b>地震保険</b>：火災保険に付けるもので、地震、津波、噴火による損害を、火災保険の補償の一定割合まで補償します。') + li('政府が支える仕組みで再保険されています。'));
        side(a, 'isr4-b-side', '事前に説明する', ['災害の後に補償されないと知って、顧客は動揺します。', '販売時と更新時のわかりやすい説明で防げます。']);
        paint(a, TY_ALL, 'isr4-b-card isr4-b-side');
      }, wait: 5000 },
      { line: tyAt('# まとめ', '事前に備え、最中に振り分け、事後に備金と回収'), say: '上陸前に<b>備え</b>、急増の最中に<b>振り分け</b>、事後に<b>備金を積んで回収</b>し、レビューして計画を更新します。', run: function (a) {
        a.text('isr4-b-card', hd('事後レビュー') + li(f('請求 {0} 件、応援ありで 7 日目の未処理 {1} 件。', num(TY_TOT), num(TY_BS[6]))) + li(f('グロス ¥{0}bn、再保険後のネット ¥{1}bn。', TY_G, TY_NET)) + li('教訓：迅速支払の上限、提携先の能力、アプリの負荷、メッセージのわかりやすさ。'));
        side(a, 'isr4-b-side', 'ポイント', ['応援体制は即興ではなく計画するもの。', '深刻度と支援の必要性で振り分ける。', '早く備金を積み、再保険会社から回収する。']);
        paint(a, TY_ALL, 'isr4-b-card isr4-b-side isr4-b-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Japan: life insurance channels ======================= */
  var jlCode = [
    '# 日本の生命保険（2026 年時点）',
    '大きく成熟した市場。高齢化し、人口が減っている',
    '大手生命保険会社の多くは相互会社',
    '',
    '# 販売チャネル',
    '営業職員：家庭や職場を訪問する、1 社に所属する営業担当者',
    '代理店と来店型ショップ：複数の保険会社を比較する',
    '銀行窓販：2007 年に保険販売が全面解禁',
    'ダイレクトとオンライン',
    '',
    '# 販売のルール（2016 年の法改正）',
    '顧客の意向を把握する（意向把握）',
    '判断に必要な情報を提供する（情報提供）',
    '',
    '# チャネル別の継続率',
    '25 か月目継続率と失われた契約を比べる',
    '',
    '# 商品の変化',
    '大きな死亡保障から、医療、介護、貯蓄へ',
    '',
    '# まとめ',
    'チャネルを知り、行為規制を守り、継続率を見る'
  ];
  var jlAt = finder('japan-life-channels', jlCode);
  /* Hoshi Mutual Life: new policies a year by channel, 25th-month persistency % */
  var JL_NEW = 100000;
  var JL = [['営業職員', 45, 85, 'blue'], ['代理店・ショップ', 25, 88, 'amber'], ['銀行', 20, 92, 'green'], ['ダイレクト・オンライン', 10, 80, 'purple']];
  var JL_N = JL.map(function (c) { return JL_NEW * c[1] / 100; });
  var JL_LOST = JL.map(function (c, k) { return Math.round(JL_N[k] * (100 - c[2]) / 100); });
  var JL_LT = sum(JL_LOST), JL_ALLP = Math.round(1000 * (JL_NEW - JL_LT) / JL_NEW) / 10;
  if (sum(JL.map(function (c) { return c[1]; })) !== 100 || JL_LOST.join() !== '6750,3000,1600,2000' || JL_LT !== 13350 || JL_ALLP !== 86.7) throw new Error('japan-life-channels: data');
  var JL_CN = ids('isr4-c-c', 4);
  var JL_PB = ids('isr4-c-pb', 4), JL_PL = ids('isr4-c-pl', 4), JL_PV = ids('isr4-c-pv', 4);
  var JL_ALL = JL_CN.concat(JL_PB, JL_PL, JL_PV, ['isr4-c-ph', 'isr4-c-card', 'isr4-c-side', 'isr4-c-moral']);
  var JL_PX = 3.2;
  var jlCh = function (a, on) { mark(a, JL_CN, on.map(function (k) { return 'isr4-c-c' + k; }), 'isr4-on'); mark(a, JL_CN, on.length ? JL_CN.filter(function (id, k) { return on.indexOf(k) < 0; }) : [], 'isr4-off'); };
  S.push({
    level: 'pro', id: 'japan-life-channels', title: '日本：生命保険の販売チャネル', pillar: '日本市場', file: 'japan-life.md',
    tag: '日本の生命保険会社は<b>営業職員、代理店、銀行、オンライン</b>で販売します。行為規制と<b>継続率</b>はチャネルごとに異なります。',
    code: jlCode.join('\n'),
    html:
      JL.map(function (c, k) {
        return I('isr4-c-c' + k, 20 + k * 127, 24, '<b>' + c[0] + '</b><small>' + f('新契約の {0}%', c[1]) + '</small>', { w: 118, h: 64, cls: 'isr4-node ' + c[3] + ' hidden' });
      }).join('') +
      I('isr4-c-card', 20, 106, '', { w: 505, cls: 'card blue hidden' }) +
      I('isr4-c-ph', 20, 226, f('Hoshi Mutual · 25 か月目継続率 · 年 {0} 件の新契約', num(JL_NEW)), { w: 505, cls: 'isr4-cap hidden' }) +
      JL.map(function (c, k) {
        var y = 262 + k * 34;
        return I('isr4-c-pl' + k, 20, y + 4, c[0], { w: 120, cls: 'isr4-bl isr4-r hidden' }) +
          I('isr4-c-pb' + k, 150, y, '<span class="isr4-bl">' + c[2] + '%</span>', { w: Math.round(c[2] * JL_PX), h: 26, cls: 'isr4-bar ' + c[3] + ' hidden', style: 'padding:4px 8px' }) +
          I('isr4-c-pv' + k, 160 + Math.round(c[2] * JL_PX), y + 4, f('−{0}', num(JL_LOST[k])), { w: 80, cls: 'isr4-bl hidden' });
      }).join('') +
      I('isr4-c-side', 540, 20, '', { w: 240, cls: 'card gray isr4-side hidden' }) +
      moral('isr4-c-moral', 0, 400, 800, 'チャネルを知り、ルールを守り、継続率を見る'),
    steps: [
      { line: jlAt('# 日本の生命保険（2026 年時点）', '大きく成熟した市場。高齢化し、人口が減っている', '大手生命保険会社の多くは相互会社'), say: '日本は世界有数の生命保険市場です。<b>成熟</b>しており、人口は<b>高齢化し減少</b>していて、大手の多くは<b>相互会社</b>です。', run: function (a) {
        a.text('isr4-c-card', hd('市場の背景') + li('ほとんどの世帯がすでに何らかの生命保険に入っています：成長は新しい買い手ではなく、新しいニーズから生まれます。') + li('<b>相互会社</b>：株主ではなく契約者が所有します。ほかは株式会社で、かんぽ生命（Japan Post Insurance）も大きな存在です。') + li('長い超低金利の後、日本銀行は 2024 年にマイナス金利を解除しました：貯蓄性商品の見え方が再び変わっています。'));
        side(a, 'isr4-c-side', 'この講座の例', ['<b>Hoshi Mutual Life</b>：架空の中規模の相互会社。', '数字はすべて例示です。']);
        paint(a, JL_ALL, 'isr4-c-card isr4-c-side'); jlCh(a, []); a.move('isr4-c-card', 20, 106);
      }, wait: 4800 },
      { line: jlAt('# 販売チャネル'), say: 'Hoshi は 4 つのチャネルで販売します：<b>営業職員</b> 45%、<b>代理店・ショップ</b> 25%、<b>銀行</b> 20%、<b>ダイレクト・オンライン</b> 10%。', run: function (a) {
        a.text('isr4-c-card', hd('4 つのチャネル') + li('チャネルごとに顧客、商品、費用、ルールが違います。') + li('構成は保険会社によって大きく違い、銀行だけ、オンラインだけで販売する会社もあります。'));
        side(a, 'isr4-c-side', 'チャネル戦略', ['各チャネルはどんな顧客に届く？', 'そこで契約を売る費用はいくらで、どれくらい続く？']);
        paint(a, JL_ALL, JL_CN.join(' ') + ' isr4-c-card isr4-c-side'); jlCh(a, []); a.move('isr4-c-card', 20, 106);
      }, wait: 4400 },
      { line: jlAt('営業職員：家庭や職場を訪問する、1 社に所属する営業担当者'), say: '<b>営業職員</b>は 1 社に所属し、家庭や職場を訪問します。長い関係を築けますが、費用が高く、離職も多いです。', run: function (a) {
        a.text('isr4-c-card', hd('営業職員チャネル') + li('日本の大手生命保険会社の伝統的な強み。') + li('アフターサービスに強い：見直し、住所変更、請求の手助け。') + li('毎年多くの新人を採用・育成するのは費用がかかります。'));
        side(a, 'isr4-c-side', '注意点', ['販売のプレッシャーが不適切な契約につながることがあります。', '今では保険会社は販売量だけでなく質も監視します。']);
        paint(a, JL_ALL, JL_CN.join(' ') + ' isr4-c-card isr4-c-side'); jlCh(a, [0]); a.move('isr4-c-card', 20, 106);
      }, wait: 4600 },
      { line: jlAt('代理店と来店型ショップ：複数の保険会社を比較する'), say: 'ショッピング街の<b>来店型ショップ</b>を含む<b>代理店</b>は、顧客のために複数の保険会社の商品を比較します。', run: function (a) {
        a.text('isr4-c-card', hd('代理店とショップ') + li('顧客は複数の保険会社を並べて見られることを好みます。') + li('代理店は保険会社から手数料を受け取るので、なぜその商品を勧めるのかを説明する必要があります。') + li('保険会社は代理店の関心を競います：商品、システム、サポート。'));
        side(a, 'isr4-c-side', '乗合代理店', ['大型代理店には独自のコンプライアンス義務があります。', '多くの保険会社のシステムとのデータ連携は、よくある IT ニーズです。']);
        paint(a, JL_ALL, JL_CN.join(' ') + ' isr4-c-card isr4-c-side'); jlCh(a, [1]); a.move('isr4-c-card', 20, 106);
      }, wait: 4600 },
      { line: jlAt('銀行窓販：2007 年に保険販売が全面解禁', 'ダイレクトとオンライン'), say: '<b>銀行</b>は 2007 年からすべての種類の保険を販売でき、貯蓄性の商品を多く売ります。<b>ダイレクト・オンライン</b>の保険会社は単純な商品を低コストで販売します。', run: function (a) {
        a.text('isr4-c-card', hd('銀行とダイレクト') + li('<b>銀行窓販</b>：外貨建てを含む年金などの貯蓄性商品を銀行の窓口で販売。') + li('銀行の融資関係を背景にした圧力はルールで制限されています。') + li('<b>ダイレクト / オンライン</b>：単純な定期保険や医療保険、低価格、セルフサービス。'));
        side(a, 'isr4-c-side', '異なるリスク', ['銀行の商品：市場リスクと為替リスクをわかりやすく説明する必要があります。', 'オンライン：入りやすく、やめやすい。']);
        paint(a, JL_ALL, JL_CN.join(' ') + ' isr4-c-card isr4-c-side'); jlCh(a, [2, 3]); a.move('isr4-c-card', 20, 106);
      }, wait: 4800 },
      { line: jlAt('# 販売のルール（2016 年の法改正）', '顧客の意向を把握する（意向把握）', '判断に必要な情報を提供する（情報提供）'), say: '<b>2016</b> 年の保険業法改正以降、販売者は顧客の<b>意向</b>を把握し（意向把握）、判断に必要な<b>情報</b>を提供する（情報提供）必要があります。', run: function (a) {
        a.text('isr4-c-card', hd('実務での行為規制') + li('顧客の希望を記録し、契約前に提案がそれに合っているか確認する。') + li('補償<b>されない</b>ことを含め、重要な点を説明する。') + li('比較販売の代理店は、何をどう選んで勧めたかを説明する。'));
        side(a, 'isr4-c-side', 'IT とデータのチームへ', ['販売アプリで意向の記録を取る必要があります。', '監査ではこの記録を抜き取ります。', '一般的な教育であり、法的助言ではありません。']);
        paint(a, JL_ALL, JL_CN.join(' ') + ' isr4-c-card isr4-c-side'); jlCh(a, []); a.move('isr4-c-card', 20, 106);
      }, wait: 4800 },
      { line: jlAt('# チャネル別の継続率', '25 か月目継続率と失われた契約を比べる'), say: f('チャネル別の 25 か月目継続率は 80%（オンライン）から 92%（銀行）まで。全体は {0}%：2 年で <b>{1}</b> 件が失われ、その半分は営業職員チャネルです。', JL_ALLP, num(JL_LT)), run: function (a) {
        a.text('isr4-c-card', hd('数字が語ること') + li(f('営業職員：最大のチャネルなので {0} 件を失う。', num(JL_LOST[0]))) + li('オンライン：継続率が最も低い。入りやすく、やめやすい。') + li('次の一歩：商品別・募集人別に分け、失効が始まる場所を探す。'));
        side(a, 'isr4-c-side', '施策のアイデア', ['3 か月後に新規顧客に電話する。', '契約が続いた場合にだけ手数料の一部を払う。', '早期失効が異常に多い募集人を見つける。']);
        paint(a, JL_ALL, JL_PB.concat(JL_PL, JL_PV).join(' ') + ' isr4-c-ph isr4-c-card isr4-c-side'); jlCh(a, []); a.move('isr4-c-card', 20, 20);
      }, wait: 5000 },
      { line: jlAt('# 商品の変化', '大きな死亡保障から、医療、介護、貯蓄へ'), say: 'ニーズは変わっています：若い家族向けの大きな<b>死亡保障</b>から、<b>医療</b>、<b>介護</b>、<b>老後のための貯蓄</b>へ。', run: function (a) {
        a.text('isr4-c-card', hd('変化の理由') + li('若い家族は減り、長生きする高齢者が増えています。') + li('医療やがんの保障（第三分野）が主力の 1 つになりました。') + li('介護と老後の収入は年々重要になっています。'));
        side(a, 'isr4-c-side', 'プロジェクトでは', ['新商品には新しい引受ルールとシステム変更が必要です。', '高齢の顧客には、よりわかりやすい説明や家族の同席が必要なことがあります。']);
        paint(a, JL_ALL, JL_CN.join(' ') + ' isr4-c-card isr4-c-side'); jlCh(a, []); a.move('isr4-c-card', 20, 106);
      }, wait: 4600 },
      { line: jlAt('# まとめ', 'チャネルを知り、行為規制を守り、継続率を見る'), say: '各<b>チャネル</b>を知り、<b>行為規制</b>を守り、<b>継続率</b>を見ましょう。顧客が必要なものを得られたかがわかります。', run: function (a) {
        a.text('isr4-c-card', hd('Hoshi Mutual の計画') + li('営業職員に量だけでなく質の KPI。') + li('すべての販売アプリに意向の記録。') + li(f('早期のフォロー電話で全体の継続率を {0}% から引き上げる。', JL_ALLP)));
        side(a, 'isr4-c-side', 'ポイント', ['営業職員、代理店・ショップ、銀行、オンライン。', '2016 年：意向把握と情報提供の義務。', 'チャネル、商品、募集人ごとの継続率。']);
        paint(a, JL_ALL, JL_CN.join(' ') + ' isr4-c-card isr4-c-side isr4-c-moral'); jlCh(a, []); a.move('isr4-c-card', 20, 106);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'claims-modernisation': {
      facts: [
        ['As-Is / To-Be', '現在のプロセスと、設計した将来のプロセス'],
        ['STP', 'ストレート・スルー処理：人の手を介さずに判断・支払される請求'],
        ['漏れ（リーケージ）', '払うべきでなかったお金。自動化が緩すぎると増える'],
        ['回収期間', '投資額 ÷ 年間の節約額'],
        ['根回し nemawashi', '決定の前に各関係者と非公式に早めに相談すること'],
        ['稟議 ringi', '回覧して承認を得る正式な書面の決裁']
      ],
      pitfalls: [
        '現状を測る前に技術から始める。',
        '漏れ、研修、新システムの運用のコストを入れずに節約額を数える。',
        'パイロットやゲートなしで一斉導入を発表する。'
      ],
      uses: [
        'コンサルティング会社や SIer は、日本の損害保険会社向けにまさにこうした保険金業務の変革を手がけています。',
        '同じ構成（現状、あるべき姿、ケース、ロードマップ、リスク）は引受や契約管理のプロジェクトにも使えます。'
      ],
      interview: [
        { q: 'STP が 8% から 35% に上がります。STP は ¥4,000、手作業は ¥19,000。新しい平均費用は？', a: '0.35 × ¥4,000 + 0.65 × ¥19,000 = ¥13,750。¥17,800 から下がります。' },
        { q: '払うべきでない請求を自動化が支払わないようにするには？', a: '金額上限、回付付きの不正スコア、漏れを測るための STP 請求の無作為監査、拡大前のゲート。' }
      ]
    },
    'typhoon-cat-event': {
      facts: [
        ['Cat モデル', '自然災害による損害を推定するモデル'],
        ['応援体制', '巨大災害に備えて準備した追加の要員と提携先'],
        ['事象の備金', '1 つの事象の推定総費用。まだ報告されていない請求を含む'],
        ['時間条項', 'どの損害を 1 つの事象として数えるかを定める特約の文言'],
        ['火災保険', '火災保険：日本では風災、雹災、雪災も補償。水災は任意'],
        ['地震保険', '地震保険：火災保険に付ける保険で、政府の再保険が支える']
      ],
      pitfalls: [
        '紙の上だけの計画：毎年台風シーズン前に訓練する。',
        '判断を記録せず、抜き取り監査もせずに迅速支払の上限を上げる。',
        '備金が遅い：回収、業績、ソルベンシーの報告すべてに悪影響。'
      ],
      uses: [
        '日本の損害保険会社は毎年夏から秋の台風シーズンに備えます。',
        '衛星、ドローン、写真の分析で、広域災害後の査定が速くなります。'
      ],
      interview: [
        { q: 'グロス損害 ¥42bn、Cat カバー 30 xs 10：ネット損害は？', a: '回収 = min(42 − 10, 30) = 30、ネット = ¥12bn。' },
        { q: '通常の保険金チームで急増に対応できないのはなぜ？', a: '請求が通常の処理能力の何倍ものペースで届くので、応援要員と振り分けがなければ未処理が毎日増えます。' }
      ]
    },
    'japan-life-channels': {
      facts: [
        ['営業職員 eigyō shokuin', '生命保険会社に所属する営業担当者'],
        ['来店型ショップ', '複数の保険会社を比較する来店型の保険ショップ'],
        ['銀行窓販 ginkō madohan', '銀行の窓口で販売する保険。2007 年に全面解禁'],
        ['相互会社 sōgo gaisha', '契約者が所有する相互会社'],
        ['意向把握', '顧客の意向を把握・確認する義務（2016 年の法改正）'],
        ['継続率', '13 か月、25 か月…後にまだ有効な契約の割合']
      ],
      pitfalls: [
        '販売量だけでチャネルを評価する：早期の失効で利益が消えることがあります。',
        '銀行の顧客を預金者のように扱う：市場リスクと為替リスクを説明する必要があります。',
        '市場シェアや規則を記憶だけで述べる：最新の統計や当局の文書を確認しましょう（2026 年時点）。'
      ],
      uses: [
        '日本の生命保険会社は、意向と適合性を記録する営業職員向けのタブレットやアプリを作っています。',
        '分析チームはチャネル、商品、募集人ごとに失効リスクをモデル化します。'
      ],
      interview: [
        { q: '営業職員が 45,000 件を販売し、25 か月目継続率は 85%。失われる契約は？', a: '45,000 × 15% = 6,750 件。' },
        { q: '2016 年に日本の保険販売で何が変わった？', a: '販売者は顧客の意向を把握・確認し、判断に必要な情報を提供する必要があります。比較販売の代理店は推奨の方法を説明します。' }
      ]
    }
  });
})();
