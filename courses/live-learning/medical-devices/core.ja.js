/* Medical Devices track — Foundations lessons (level 'core'): how device companies make money, device classes by risk,
 * the lifecycle and key terms. Notes panel; each step highlights note lines found by their text (throws if missing).
 * Every step paints its full end state (lesson() shows exactly the listed items and draws exactly the listed wires).
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not regulatory or legal advice.
 * CSS: core.css (every class and id prefixed tmedicaldev-c-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tmedicaldev-c-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Beds {0} of {1}', 276, 300): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + P + 'li">' + h + '</div>'; };
  var tone = function (a, k, t) { a.rm($(k), TONES); if (t) a.add($(k), t); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('medical-devices ' + name + ': note line not found: ' + arguments[k]);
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
  var side = function () { return I($('side'), 470, 40, '', { w: 310, cls: 'card gray ' + P + 'side hidden' }); };
  var moral = function (text) { return I($('moral'), 20, 396, '<span>' + text + '</span>', { w: 760, cls: 'moral ' + P + 'moral hidden' }); };
  var node = function (k, x, y, w, h, b, s, t, st) {
    return I($(k), x, y, '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: P + 'node ' + (t || 'gray') + ' hidden', style: st });
  };
  var tag = function (k, x, y, w, html, t) { return I($(k), x, y, html, { w: w, cls: P + 'tag ' + (t || 'gray') + ' hidden' }); };
  var cap = function (k, x, y, w, html) { return I($(k), x, y, html, { w: w, cls: P + 'cap hidden' }); };
  var chip = function (k, x, y, w, h, html, t) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'pchip ' + (t || 'gray') + ' hidden' }); };
  var cell = function (k, x, y, w, h, html, t) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'cell ' + (t || 'gray') + ' hidden' }); };
  var hl = function (k, x, y, w, h, html) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'hl hidden' }); };
  var blab = function (k, x, y, w, h, html) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'blab hidden' }); };
  var bar = function (k, x, y, w, h, html, t) { return I($(k), x, y, '<span>' + html + '</span>', { w: w, h: h, cls: P + 'bar ' + (t || 'gray') + ' hidden' }); };
  var card = function (k, x, y, w, html, t) { return I($(k), x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'card hidden' }); };
  /* lesson(all, W, at, reset) returns a step maker:
     st([note lines], say, side html, [shown keys], [drawn wires], extra(a), wait).
     Every step resets the lesson, shows exactly `shown` (+ the side card) and draws exactly `drawn`. */
  var lesson = function (all, W, at, reset) {
    return function (lines, say, sideHtml, on, ws, fx, wait) {
      return { line: at.apply(null, lines), say: say, run: function (a) {
        if (reset) reset(a);
        if (sideHtml) a.text($('side'), sideHtml);
        paint(a, all, sideHtml ? on.concat(['side']) : on);
        wires(a, W, ws || []);
        if (fx) fx(a);
      }, wait: wait || 3800 };
    };
  };

  var S = [];
  /* ======================= 1. How device companies make money ======================= */
  var moCode = [
    '# 医療機器とは何か',
    '医療目的で使う器具、機械、インプラント、ソフトウェア',
    '薬のようにではなく、主に物理的な作用で働く',
    '',
    '# 誰が買い、誰が使い、誰が払うか',
    '- 病院が買う · 臨床医が使う · 患者が恩恵を受ける',
    '- 保険者または公的制度が医療費を払う',
    '',
    '# Kumo Medical（架空）の1年',
    '- 4事業で売上高1,000億円',
    '- 最大の事業は消耗品',
    '- 全体の粗利率は55.4%',
    '',
    '# 本体と替え刃',
    '- ポンプは一度売り、専用セットは毎日売る',
    '- 6年分のセット = ポンプ価格の7.3倍',
    '',
    '# バリューチェーン',
    '研究開発 → 薬事 → 製造 → 流通 → 使用 → サービス',
    '- 薬事の承認等が販売への関門',
    '- 市場のデータは次の設計に戻る',
    '',
    '# まとめ',
    '機器は使われている間ずっと稼ぐ'
  ];
  var moAt = finder('md-money', moCode);
  /* Kumo Medical, one year: [line, revenue ¥ billion, gross margin %, tone] */
  var MO_REV = [['装置', 36, 40, 'blue'], ['消耗品', 42, 65, 'green'], ['サービス', 14, 55, 'purple'], ['ソフトウェア', 8, 75, 'amber']];
  var MO_RT = sum(MO_REV.map(function (r) { return r[1]; }));
  var MO_GP10 = sum(MO_REV.map(function (r) { return r[1] * r[2]; })) / 10;   /* gross profit in ¥0.1 billion */
  var MO_GP = (MO_GP10 / 10).toFixed(1), MO_GPCT = (100 * MO_GP10 / 10 / MO_RT).toFixed(1);
  var MO_PUMP = 300000, MO_SETS_DAY = 2, MO_SET = 500, MO_YEARS = 6;
  var MO_SETS_YEAR = MO_SETS_DAY * 365 * MO_SET, MO_SETS_ALL = MO_SETS_YEAR * MO_YEARS, MO_RATIO = (MO_SETS_ALL / MO_PUMP).toFixed(1);
  if (MO_RT !== 100 || MO_GP10 !== 554 || MO_GP !== '55.4' || MO_GPCT !== '55.4' || MO_SETS_YEAR !== 365000 ||
    MO_SETS_ALL !== 2190000 || MO_RATIO !== '7.3') throw new Error('md-money: data');
  var MO_DEV = [['鋼製メス', 'gray'], ['体温計', 'green'], ['輸液ポンプ', 'blue'], ['MRI 装置', 'purple'], ['ペースメーカ', 'red'], ['診断用ソフトウェア', 'amber']];
  var MO_CHAIN = [['R&D', 'ニーズ、設計、試作、試験', 'blue'], ['薬事', 'エビデンス、申請、承認等', 'red'],
    ['製造', 'サプライヤー、工場、品質検査', 'purple'], ['流通', '代理店、物流、病院との契約', 'gray'],
    ['使用', '臨床医が患者に使う', 'green'], ['サービス', '修理、アップデート、苦情', 'amber']];
  var MO_PX = 6, MO_SEGW = 67;
  var MO_ALL = ['cap0', 'mk', 'hs', 'cl', 'pt', 'py', 'rh', 'rt', 'gt', 'bh', 'pu', 'st', 'pb', 'pbl', 'scap', 'rbt', 'side', 'moral']
    .concat(keys('d', 6), keys('rl', 4), keys('r', 4), keys('g', 4), keys('ys', MO_YEARS), keys('v', 6));
  var MO_W = ['w0', 'w1', 'w2', 'w3', 'fb'].concat(keys('vw', 5));
  var MO_ACT = ['mk', 'hs', 'cl', 'pt', 'py'];
  var MO_BARS = ['rh', 'rt'].concat(keys('rl', 4), keys('r', 4));
  var MO_PUMPV = ['bh', 'pu', 'st', 'pb', 'pbl', 'scap', 'rbt'].concat(keys('ys', MO_YEARS));
  var MO_V = keys('v', 6);
  var mo = lesson(MO_ALL, MO_W, moAt, function (a) { mark(a, MO_V, [], 'on'); });
  S.push({
    level: 'core', id: 'md-money', title: '医療機器メーカーの稼ぎ方', pillar: 'ビジネス', file: 'money.md',
    tag: '機器は一度売られますが、<b>消耗品、サービス、ソフトウェア</b>で何年も稼ぎます。',
    code: moCode.join('\n'),
    html: svg(wire($('w0'), 'M 190 90 L 258 90', {}) + wire($('w1'), 'M 345 120 L 345 178', {}) + wire($('w2'), 'M 345 240 L 345 298', {}) +
        wire($('w3'), 'M 190 302 L 262 122', {}) + wire($('fb'), 'M 420 322 C 458 322 458 62 420 62', { cls: 'dashed' }) +
        range(5).map(function (k) { return wire($('vw' + k), 'M 230 ' + (82 + k * 52) + ' L 230 ' + (92 + k * 52), {}); }).join('')) +
      cap('cap0', 20, 34, 430, '一つの言葉に、非常に幅広い製品') +
      MO_DEV.map(function (d, k) { return chip('d' + k, 20 + (k % 3) * 144, 80 + Math.floor(k / 3) * 80, 134, 60, d[0], d[1]); }).join('') +
      node('mk', 20, 60, 170, 60, 'Kumo Medical', '機器を作る', 'blue') +
      node('hs', 260, 60, 170, 60, '病院', '購入する', 'purple') +
      node('cl', 260, 180, 170, 60, '臨床医', '使う', 'green') +
      node('pt', 260, 300, 170, 60, '患者', '恩恵を受ける', 'amber') +
      node('py', 20, 300, 170, 60, '保険者', '医療費を払う', 'gray') +
      cap('rh', 20, 40, 430, 'Kumo Medical · 事業別売上高（十億円）') +
      MO_REV.map(function (r, k) {
        return blab('rl' + k, 20, 90 + k * 56, 110, 36, r[0]) + bar('r' + k, 140, 90 + k * 56, Math.max(48, r[1] * MO_PX), 36, r[1], r[3]) +
          tag('g' + k, 398, 96 + k * 56, 62, f('{0}%', r[2]), r[3]);
      }).join('') +
      tag('rt', 20, 322, 430, f('1年間の売上高 {0}0億円', MO_RT), 'blue') +
      tag('gt', 20, 322, 430, f('粗利益 {0}十億円 = 売上の{1}%', MO_GP, MO_GPCT), 'green') +
      cap('bh', 20, 34, 430, 'あおぞら病院（架空）のポンプ1台') +
      node('pu', 20, 66, 190, 64, '輸液ポンプ', f('{0} · 一度だけ購入', yen(MO_PUMP)), 'blue') +
      node('st', 240, 66, 210, 64, '輸液セット', f('1日 {0} 本 × {1}', MO_SETS_DAY, yen(MO_SET)), 'green') +
      I($('pb'), 20, 160, '', { w: Math.round(MO_PUMP / MO_SETS_ALL * MO_SEGW * MO_YEARS), h: 30, cls: P + 'bar blue hidden' }) +
      cap('pbl', 90, 166, 360, f('ポンプ：{0}', yen(MO_PUMP))) +
      range(MO_YEARS).map(function (k) { return bar('ys' + k, 20 + k * MO_SEGW, 214, MO_SEGW - 3, 34, f('Y{0}', k + 1), 'green'); }).join('') +
      cap('scap', 20, 258, 430, f('{0}年分のセット：{1}（年 {2}）', MO_YEARS, yen(MO_SETS_ALL), yen(MO_SETS_YEAR))) +
      tag('rbt', 20, 322, 430, f('セットの売上はポンプ価格の {0} 倍', MO_RATIO), 'green') +
      MO_CHAIN.map(function (c, k) { return node('v' + k, 40, 40 + k * 52, 380, 42, (k + 1) + ' · ' + c[0], c[1], c[2]); }).join('') +
      side() + moral('機器は売れた日だけでなく、使われている間ずっと稼ぐ'),
    steps: [
      mo(['# 医療機器とは何か', '医療目的で使う器具、機械、インプラント、ソフトウェア', '薬のようにではなく、主に物理的な作用で働く'],
        '<b>医療機器</b>とは、メスから MRI 装置、さらにはソフトウェアまで、患者の診断・治療・モニタリングに使うものです。',
        hd('機器である条件') + li('<b>医療目的</b>：診断、予防、モニタリング、治療。') +
          li('主に<b>物理的な作用</b>で働く（薬は体内での化学作用で働く）。') + li('ソフトウェア単体でも機器になりえます。'),
        ['cap0'].concat(keys('d', 6)), [], null, 3800),
      mo(['# 誰が買い、誰が使い、誰が払うか', '- 病院が買う · 臨床医が使う · 患者が恩恵を受ける', '- 保険者または公的制度が医療費を払う'],
        '購入者、使用者、患者は<b>別々の人</b>で、さらに4人目が医療費を払います。',
        hd('満足させるべき4者') + li('<b>病院</b>：価格、サービス、院内システムとの相性。') + li('<b>臨床医</b>：使いやすく安全。') +
          li('<b>患者</b>：よりよい結果、少ない痛み。') + li('<b>支払者</b>：その医療は保険で償還されるか？'),
        MO_ACT, ['w0', 'w1', 'w2', 'w3'], function (a) { a.send($('mk'), $('hs'), '機器'); }, 4000),
      mo(['# Kumo Medical（架空）の1年', '- 4事業で売上高1,000億円', '- 最大の事業は消耗品'],
        f('Kumo Medical の年間売上は4事業で {0}0億円。最も大きいのは<b>消耗品</b>で {1}0億円です。', MO_RT, MO_REV[1][1]),
        hd('4つの売上') + li('<b>装置</b>：ポンプ、モニタ、スキャナ。一度に大きく売れる。') +
          li('<b>消耗品</b>：使い捨てのセット、カテーテル、センサー。') + li('<b>サービス</b>：保守契約。') + li('<b>ソフトウェア</b>：ライセンスとサブスクリプション。'),
        MO_BARS, [], function (a) { a.flash($('r1')); }, 4000),
      mo(['- 全体の粗利率は55.4%'],
        f('粗利率は事業で違います。装置は {0}%、ソフトウェアは {1}%。全体の粗利率は <b>{2}%</b> です。', MO_REV[0][2], MO_REV[3][2], MO_GPCT),
        hd('粗利率') + li('売上から製造原価を引いた額の、売上に対する割合。') +
          li('装置は入札で値下げ圧力を受けます。') + li('繰り返し売れるもの（セット、サービス、ソフト）は<b>粗利率が高い</b>。'),
        ['rh', 'gt'].concat(keys('rl', 4), keys('r', 4), keys('g', 4)), [], function (a) { a.flash($('gt')); }, 4000),
      mo(['# 本体と替え刃', '- ポンプは一度売り、専用セットは毎日売る'],
        f('病院はポンプを {0} で一度だけ買い、<b>専用セットを1日 {1} 本</b>、1本 {2} で使います。', yen(MO_PUMP), MO_SETS_DAY, yen(MO_SET)),
        hd('本体と替え刃') + li('装置が「本体」、使い捨てのセットが「替え刃」です。') +
          li('多くのポンプはメーカー純正のセットしか使えないため、設置されたポンプが売上を生み続けます。'),
        ['bh', 'pu', 'st', 'pb', 'pbl'], [], function (a) { a.send($('st'), $('pu'), 'セット'); }, 3800),
      mo(['- 6年分のセット = ポンプ価格の7.3倍'],
        f('{0}年でセットの売上は <b>{1}</b>。ポンプ価格の {2} 倍です。', MO_YEARS, yen(MO_SETS_ALL), MO_RATIO),
        hd('設置台数（インストールベース）') + li('使われている機器の台数が<b>インストールベース</b>です。') +
          li('何年にもわたり消耗品、サービス、アップグレードの売上を生みます。') + li('だからメーカーは入札を一つずつ必死に取りにいきます。'),
        MO_PUMPV, [], function (a) { a.flash($('rbt')); }, 4000),
      mo(['# バリューチェーン', '研究開発 → 薬事 → 製造 → 流通 → 使用 → サービス'],
        'バリューチェーンは<b>研究開発からサービスまで</b>。各段階でコスト、エビデンス、記録が積み上がります。',
        hd('バリューチェーン') + li('どの段階でも、規制当局が求めうる<b>記録</b>が生まれます。') +
          li('多くの国では代理店経由で流通し、代理店が使用者の教育や支援も担います。'),
        MO_V, keys('vw', 5), null, 3800),
      mo(['- 薬事の承認等が販売への関門'],
        '<b>薬事の承認等</b>の前には何も売れません。リスクが高いほど、エビデンス、時間、費用がかかります。',
        hd('関門') + li('低リスクの機器なら届出だけで済むこともあります。') + li('高リスクのインプラントには、何年もの臨床エビデンスが必要なことがあります。') +
          li('だからリスククラスが事業計画を左右します。'),
        MO_V, keys('vw', 5), function (a) { mark(a, MO_V, ['v1'], 'on'); }, 3800),
      mo(['- 市場のデータは次の設計に戻る', '# まとめ', '機器は使われている間ずっと稼ぐ'],
        '苦情とサービスのデータは<b>研究開発に戻り</b>、次のバージョンはより安全で売れるものになります。',
        hd('一直線ではなく、ループ') + li('サービス訪問や苦情は早期の警告です。') + li('規制当局は、市場の機器を見守ることをメーカーに求めています。') +
          li('よい市場データは、よいビジネスデータでもあります。'),
        MO_V.concat(['moral']), keys('vw', 5).concat(['fb']), function (a) { mark(a, MO_V, ['v0', 'v5'], 'on'); }, 4200)
    ]
  });

  /* ======================= 2. Device classes by risk ======================= */
  var clCode = [
    '# どこでも同じ原則',
    '故障したときのリスクが高いほど、管理は厳しくなる',
    '',
    '# リスクを高めるもの',
    '- 侵襲性：皮膚の上、体内、心臓の中',
    '- 使用期間：数分、数日、永久',
    '- 能動性：エネルギーを与える、生命を維持する',
    '- 故障したら何が起きるか',
    '',
    '# 日本の4つのクラス（例）',
    '- クラス I：鋼製手術器具、X線フィルム',
    '- クラス II：MRI 装置、電子血圧計',
    '- クラス III：人工呼吸器、ダイアライザ',
    '- クラス IV：ペースメーカ、人工心臓弁',
    '',
    '# 他の市場',
    '- 米国：クラス I、II、III · EU：クラス I、IIa、IIb、III',
    '- 名前は似ていても、ルールは違う',
    '',
    '# クラスが道筋を決める',
    '- 低：自己宣言または届出',
    '- 中：第三者が確認',
    '- 高：臨床エビデンスを含む全面審査',
    '',
    '# Kumo Medical の製品構成（架空）',
    '- 40製品：クラス別に 14 · 18 · 6 · 2',
    '',
    '# まとめ',
    '必要な証拠と審査の量はクラスで決まる'
  ];
  var clAt = finder('md-classes', clCode);
  var CL_R = ['I', 'II', 'III', 'IV'], CL_T = ['green', 'blue', 'amber', 'red'];
  var CL_JP = ['一般医療機器', '管理医療機器', '高度管理医療機器', '高度管理医療機器'];
  var CL_DEV = [['鋼製器具', 'X線フィルム'], ['MRI 装置', '血圧計'], ['人工呼吸器', 'ダイアライザ'], ['ペースメーカ', '心臓弁']];
  /* risk factors: [label, low, middle, high] */
  var CL_F = [['侵襲性', '皮膚の上', '体内', '心臓の中'], ['使用期間', '数分', '数日', '永久'],
    ['能動的？', '受動的', 'エネルギーを与える', '生命を維持'], ['故障すると', '軽微', 'けが', '死亡']];
  var CL_FT = ['green', 'amber', 'red'];
  /* other markets: [label, classes] */
  var CL_MK = [['日本', ['I', 'II', 'III', 'IV']], ['米国', ['I', 'II', 'III']], ['EU', ['I', 'IIa', 'IIb', 'III']]];
  var CL_RT = ['自己宣言または届出', '第三者が確認', '全面審査＋臨床データ'];
  var CL_N = [14, 18, 6, 2], CL_TOT = sum(CL_N);
  var CL_PCT = CL_N.map(function (n) { return Math.round(100 * n / CL_TOT); });
  if (CL_TOT !== 40 || CL_PCT.join(',') !== '35,45,15,5') throw new Error('md-classes: data');
  var CL_BX = function (k) { return 20 + k * 108; };
  var CL_FC = []; CL_F.forEach(function (r, i) { range(3).forEach(function (c) { CL_FC.push('fc' + i + c); }); });
  var CL_MC = []; CL_MK.forEach(function (m, i) { m[1].forEach(function (c, j) { CL_MC.push('mc' + i + j); }); });
  var CL_ALL = ['axl', 'axr', 'side', 'moral'].concat(keys('b', 4), keys('d', 8), keys('fl', 4), CL_FC, keys('ml', 3), CL_MC, keys('ro', 3), keys('pc', 4));
  var CL_W = ['ax'];
  var CL_AXIS = ['axl', 'axr'];
  var clBins = function (n) { var on = []; range(n).forEach(function (k) { on.push('b' + k, 'd' + (2 * k), 'd' + (2 * k + 1)); }); return CL_AXIS.concat(on); };
  var cl = lesson(CL_ALL, CL_W, clAt, function (a) { mark(a, keys('b', 4), [], 'on'); });
  S.push({
    level: 'core', id: 'md-classes', title: 'リスクによる機器のクラス分類', pillar: '規制', file: 'classes.md',
    tag: 'どの市場も機器を<b>リスクでクラス分け</b>し、そのクラスで市場への道のりの険しさが決まります。',
    code: clCode.join('\n'),
    html: svg(wire($('ax'), 'M 24 52 L 446 52', {})) +
      I($('axl'), 20, 26, '低リスク', { w: 150, cls: P + 'axis hidden' }) + I($('axr'), 296, 26, '高リスク', { w: 150, cls: P + 'axis hidden', style: 'text-align:right' }) +
      range(4).map(function (k) {
        return I($('b' + k), CL_BX(k), 66, '<b>' + f('クラス {0}', CL_R[k]) + '</b><small>' + CL_JP[k] + '</small>',
          { w: 100, h: 236, cls: P + 'node ' + CL_T[k] + ' hidden', style: 'justify-content:flex-start;padding-top:10px' }) +
          chip('d' + (2 * k), CL_BX(k) + 6, 150, 88, 60, CL_DEV[k][0], CL_T[k]) + chip('d' + (2 * k + 1), CL_BX(k) + 6, 224, 88, 60, CL_DEV[k][1], CL_T[k]);
      }).join('') +
      CL_F.map(function (r, i) {
        return blab('fl' + i, 20, 80 + i * 60, 120, 46, r[0]) +
          range(3).map(function (c) { return cell('fc' + i + c, 150 + c * 100, 80 + i * 60, 94, 46, r[c + 1], CL_FT[c]); }).join('');
      }).join('') +
      CL_MK.map(function (m, i) {
        var n = m[1].length, w = Math.floor(340 / n);
        return blab('ml' + i, 20, 90 + i * 80, 70, 52, m[0]) +
          m[1].map(function (c, j) { return cell('mc' + i + j, 100 + j * w, 90 + i * 80, w - 6, 52, f('クラス {0}', c), CL_T[Math.round(j * 3 / (n - 1))]); }).join('');
      }).join('') +
      CL_RT.map(function (r, k) { return tag('ro' + k, 20 + k * 144, 314, 136, r, CL_FT[k]); }).join('') +
      range(4).map(function (k) { return tag('pc' + k, CL_BX(k), 314, 100, f('{0} · {1}%', CL_N[k], CL_PCT[k]), CL_T[k]); }).join('') +
      side() + moral('必要な証拠と審査の量はクラスで決まる'),
    steps: [
      cl(['# どこでも同じ原則', '故障したときのリスクが高いほど、管理は厳しくなる'],
        '規制当局はどこでも同じ考え方です。<b>故障したときの害が大きい機器ほど</b>、販売の前後で管理を厳しくします。',
        hd('リスクに基づく管理') + li('絆創膏と心臓弁が同じルールで済むはずはありません。') +
          li('そこで各市場は機器を<b>クラス</b>に分けます。') + li('クラスが高い = エビデンス、審査、確認が増える。'),
        CL_AXIS, ['ax'], null, 3800),
      cl(['# リスクを高めるもの', '- 侵襲性：皮膚の上、体内、心臓の中', '- 使用期間：数分、数日、永久', '- 能動性：エネルギーを与える、生命を維持する', '- 故障したら何が起きるか'],
        '4つの問いで機器のクラスが上がります：<b>侵襲性、使用期間、能動性、故障したときの深刻さ</b>。',
        hd('クラス分類ルール') + li('各市場はこれらの問いを正式なルールにしています。') +
          li('分類されるのは、メーカーが表明する<b>使用目的</b>です。') + li('これは学習用の図で、法令上のルールではありません。'),
        CL_AXIS.concat(keys('fl', 4), CL_FC), ['ax'], null, 4200),
      cl(['# 日本の4つのクラス（例）', '- クラス I：鋼製手術器具、X線フィルム'],
        '日本は4クラスです。<b>クラス I</b>（一般医療機器）は、故障してもほとんど人に害を与えない機器です。',
        hd('クラス I · 一般') + li('鋼製手術器具、X線フィルム。') + li('体へのリスクはごく低い。'),
        clBins(1), ['ax'], function (a) { mark(a, keys('b', 4), ['b0'], 'on'); }, 3600),
      cl(['- クラス II：MRI 装置、電子血圧計'],
        '<b>クラス II</b>（管理医療機器）：不具合で患者に害が及ぶおそれはあるが、リスクは比較的低い。例：MRI 装置、血圧計。',
        hd('クラス II · 管理') + li('診断機器の多くはここに入ります。') + li('誤った測定値は医師を誤らせますが、直接命を奪うことはまれです。'),
        clBins(2), ['ax'], function (a) { mark(a, keys('b', 4), ['b1'], 'on'); }, 3600),
      cl(['- クラス III：人工呼吸器、ダイアライザ'],
        '<b>クラス III</b>（高度管理医療機器）：不具合で患者に重大な害が及ぶおそれ。例：人工呼吸器、ダイアライザ。',
        hd('クラス III · 高度管理') + li('生命機能を支える、または体内で治療する機器。') + li('故障は重傷につながりえます。'),
        clBins(3), ['ax'], function (a) { mark(a, keys('b', 4), ['b2'], 'on'); }, 3600),
      cl(['- クラス IV：ペースメーカ、人工心臓弁'],
        '<b>クラス IV</b>：ペースメーカや心臓弁のような、生命を維持するインプラント。故障は<b>命にかかわります</b>。',
        hd('クラス IV · 最高リスク') + li('日本の法律ではこれも「高度管理」です。') + li('最も多くのエビデンスが必要で、通常は臨床データも含みます。'),
        clBins(4), ['ax'], function (a) { mark(a, keys('b', 4), ['b3'], 'on'); }, 3800),
      cl(['# 他の市場', '- 米国：クラス I、II、III · EU：クラス I、IIa、IIb、III', '- 名前は似ていても、ルールは違う'],
        '米国は3クラス、EU は4クラス（I、IIa、IIb、III）。<b>同じ機器でも市場によって別のクラスになる</b>ことがあります。',
        hd('一対一ではない') + li('市場ごとに独自のルールと一覧があります。') +
          li('必ず市場ごとに、その市場のルールで分類します。') + li('グローバル製品には、国ごとに1行の分類表が必要です。'),
        CL_AXIS.concat(keys('ml', 3), CL_MC), ['ax'], null, 4200),
      cl(['# クラスが道筋を決める', '- 低：自己宣言または届出', '- 中：第三者が確認', '- 高：臨床エビデンスを含む全面審査'],
        'クラスが<b>市場への道筋</b>を決めます。簡単な届出から、臨床エビデンスを含む全面審査まで。',
        hd('道筋の目安') + li('<b>低</b>：メーカーがルールへの適合を宣言する。') + li('<b>中</b>：第三者機関が確認する。') +
          li('<b>高</b>：規制当局がすべてを審査する。') + li('具体的な道筋は市場で違います（日本はこのトラックの後半で）。'),
        clBins(4).concat(keys('ro', 3)), ['ax'], null, 4200),
      cl(['# Kumo Medical の製品構成（架空）', '- 40製品：クラス別に 14 · 18 · 6 · 2', '# まとめ', '必要な証拠と審査の量はクラスで決まる'],
        f('Kumo Medical は {0} 製品を販売し、{1}% がクラス I か II。数少ない高クラス製品が<b>薬事業務の大半</b>を占めます。', CL_TOT, CL_PCT[0] + CL_PCT[1]),
        hd('仕事でなぜ重要か') + li('クラスが予算、スケジュール、チームの規模を左右します。') + li('使用目的を変えるとクラスが変わることがあります。') +
          li('まずクラスを正しく。それですべてが決まります。'),
        clBins(4).concat(keys('pc', 4), ['moral']), ['ax'], null, 4200)
    ]
  });

  /* ======================= 3. From idea to market ======================= */
  var lcCode = [
    '# 使用目的から始める',
    '何のために、誰に、どんな環境で使うか',
    '- 「歩数を数える」→ 医療機器ではない',
    '- 「不整脈を検出する」→ 医療機器',
    '',
    '# クラス II 機器の道のり（架空の計画）',
    '- 構想：3か月',
    '- 設計・開発：12か月',
    '- 検証とバリデーション：6か月',
    '- 申請と審査：9か月',
    '- 発売と生産立ち上げ：3か月',
    '- 構想から初出荷まで33か月',
    '',
    '# 発売後',
    '- 市販後調査は最後の1台が使われなくなるまで続く',
    '',
    '# 誰が何をするか',
    '- 研究開発が設計 · 品質保証が品質システムを維持',
    '- 薬事が当局と対話 · 臨床が試験を行う',
    '- 製造が作る · サービスが現場を支える',
    '',
    '# 重要な用語',
    '- 法的製造業者 / 製造販売業者',
    '- IFU：取扱説明書 · UDI：機器固有識別子',
    '',
    '# まとめ',
    'その後のすべては使用目的で決まる'
  ];
  var lcAt = finder('md-lifecycle', lcCode);
  /* phases: [name, months, tone] */
  var LC_PH = [['構想', 3, 'gray'], ['設計・開発', 12, 'blue'], ['検証とバリデーション', 6, 'purple'],
    ['申請と審査', 9, 'red'], ['発売と立ち上げ', 3, 'green']];
  var LC_TOT = sum(LC_PH.map(function (p) { return p[1]; }));
  var LC_START = []; (function () { var t = 0; LC_PH.forEach(function (p) { LC_START.push(t); t += p[1]; }); })();
  /* GS1 GTIN-14 check digit for the fictional label */
  var LC_GT13 = '0491234567890';
  var LC_CHK = (10 - LC_GT13.split('').reverse().reduce(function (s, d, i) { return s + (+d) * (i % 2 === 0 ? 3 : 1); }, 0) % 10) % 10;
  var LC_GTIN = LC_GT13 + LC_CHK;
  if (LC_TOT !== 33 || LC_START.join(',') !== '0,3,15,21,30' || LC_GTIN !== '04912345678904') throw new Error('md-lifecycle: data');
  var LC_PX = 260 / LC_TOT;
  var LC_ROLES = [['R&D', '設計と試験', 'blue'], ['品質保証（QA）', '品質システムを運用', 'purple'], ['薬事（RA）', '申請を計画・提出', 'red'],
    ['臨床', '試験とエビデンスを計画', 'green'], ['製造', '作って検査', 'gray'], ['サービス', '据付、修理、声を聞く', 'amber']];
  var LC_ALL = ['ia', 'ib', 'ta', 'tb', 'ic', 'gh', 'tot', 'pm', 'rtag', 'lb', 'di', 'pi', 'side', 'moral']
    .concat(keys('pl', 5), keys('p', 5), keys('ro', 6));
  var LC_W = ['pw'];
  var LC_IU = ['ia', 'ib', 'ta', 'tb', 'ic'];
  var lcRows = function (n) { return ['gh'].concat(keys('pl', n), keys('p', n)); };
  var lc = lesson(LC_ALL, LC_W, lcAt, null);
  S.push({
    level: 'core', id: 'md-lifecycle', title: '構想から市場へ：ライフサイクルと重要用語', pillar: 'ライフサイクル', file: 'lifecycle.md',
    tag: '機器は<b>使用目的</b>から始まり、何年もかけて市場に出て、最後の1台が使われなくなるまで見守られます。',
    code: lcCode.join('\n'),
    html: svg(wire($('pw'), 'M 450 300 C 466 240 466 130 446 116', { cls: 'dashed' })) +
      node('ia', 20, 60, 200, 96, '歩数計アプリ', '使用目的：フィットネス', 'gray') +
      node('ib', 240, 60, 210, 96, '心拍リズムアプリ', '使用目的：不整脈の検出', 'red') +
      tag('ta', 20, 172, 200, '医療機器ではない', 'gray') + tag('tb', 240, 172, 210, '医療機器', 'red') +
      cap('ic', 20, 230, 430, '同じスマホ、同じセンサー。変わったのは表明だけ') +
      cap('gh', 20, 36, 430, 'クラス II 機器、構想から初出荷まで（架空の計画）') +
      LC_PH.map(function (p, k) {
        return blab('pl' + k, 20, 72 + k * 46, 150, 36, p[0]) +
          bar('p' + k, 180 + Math.round(LC_START[k] * LC_PX), 72 + k * 46, Math.max(26, Math.round(p[1] * LC_PX)), 36, p[1], p[2]);
      }).join('') +
      tag('tot', 20, 314, 430, f('構想から初出荷まで{0}か月', LC_TOT), 'blue') +
      tag('pm', 180, 306, 266, '発売後：一生を通じた調査', 'amber') +
      LC_ROLES.map(function (r, k) { return node('ro' + k, 20 + (k % 3) * 146, 60 + Math.floor(k / 3) * 100, 136, 84, r[0], r[1], r[2]); }).join('') +
      tag('rtag', 20, 270, 430, '全員が一つの品質システムの中で働く', 'purple') +
      card('lb', 20, 50, 430, hd('Kumo IP-3 輸液ポンプ') +
        '<div class="field"><i>製造販売業者</i><b>Kumo Medical K.K.</b></div>' +
        '<div class="field"><i>UDI</i><b>' + f('(01){0}(21)SN10293', LC_GTIN) + '</b></div>' +
        '<div class="field"><i>使用前に</i><b>取扱説明書を読む</b></div>', 'blue') +
      tag('di', 20, 230, 210, '(01) DI：どのモデルか', 'blue') + tag('pi', 240, 230, 210, '(21) PI：どの個体か', 'green') +
      side() + moral('その後のすべては使用目的で決まる'),
    steps: [
      lc(['# 使用目的から始める', '何のために、誰に、どんな環境で使うか', '- 「歩数を数える」→ 医療機器ではない', '- 「不整脈を検出する」→ 医療機器'],
        'すべては<b>使用目的</b>から始まります。歩数を数えるスマホアプリは医療機器ではありませんが、心拍リズムの異常を検出するアプリは医療機器です。',
        hd('使用目的') + li('製品が何のためのもので、どの患者に、誰が、どこで使うか。') +
          li('表示や販促資料に書かれます。<b>何を表明するか</b>が規制の対象です。'),
        LC_IU, [], null, 4200),
      lc(['# クラス II 機器の道のり（架空の計画）', '- 構想：3か月', '- 設計・開発：12か月'],
        '架空のクラス II 機器：構想に<b>3か月</b>、その後<b>12か月</b>の設計・開発。',
        hd('構想と設計') + li('構想：ユーザーニーズ、市場、おおよそのリスクとクラス。') +
          li('設計：要求事項、試作、ソフトウェア、リスク分析。すべて<b>設計管理</b>のもとで。'),
        lcRows(2), [], null, 3800),
      lc(['- 検証とバリデーション：6か月'],
        '<b>検証</b>は設計が仕様を満たすかを試験し、<b>バリデーション</b>はユーザーのニーズを満たすことを示します。ここで6か月。',
        hd('検証とバリデーション') + li('<b>検証</b>：正しく作ったか？（ベンチ試験、ソフトウェア試験）') +
          li('<b>バリデーション</b>：正しいものを作ったか？（ユーザビリティ、臨床評価）'),
        lcRows(3), [], null, 3800),
      lc(['- 申請と審査：9か月'],
        'エビデンスを規制当局や第三者機関に提出します。この計画では<b>審査に9か月</b>かかり、質問のやり取りが続きます。',
        hd('申請') + li('技術文書：設計、リスク、試験、表示、品質システム。') +
          li('審査員は質問します。回答が遅いと期間が延びます。'),
        lcRows(4), [], null, 3800),
      lc(['- 発売と生産立ち上げ：3か月', '- 構想から初出荷まで33か月'],
        f('発売準備を経て、初出荷は構想から<b>{0}か月</b>後。ほぼ3年です。', LC_TOT),
        hd('目安であり、固定ではない') + li('低リスクの機器はもっと早く、インプラントはずっと長くかかることがあります。') +
          li('薬事の期間はクリティカルパスになりやすいので、薬事は最初から参加します。'),
        lcRows(5).concat(['tot']), [], function (a) { a.flash($('tot')); }, 3800),
      lc(['# 発売後', '- 市販後調査は最後の1台が使われなくなるまで続く'],
        '発売で終わりではありません。メーカーは機器が使われる限り<b>市場で見守る</b>必要があります。',
        hd('市販後') + li('苦情、サービス報告、傾向、市場での対応。') + li('市場のデータは設計変更に戻ります。') +
          li('記録は最後の販売から何年も保管します。'),
        lcRows(5).concat(['pm']), ['pw'], null, 3800),
      lc(['# 誰が何をするか', '- 研究開発が設計 · 品質保証が品質システムを維持', '- 薬事が当局と対話 · 臨床が試験を行う', '- 製造が作る · サービスが現場を支える'],
        '6つのチームが機器の一生を担い、全員が<b>一つの品質システム</b>の中で働きます。',
        hd('出会う役割') + li('小さな会社では <b>QA/RA</b> が一つの部門であることが多い。') +
          li('この業界の IT プロジェクトは6チームすべてに関わるので、彼らの言葉を覚えましょう。'),
        keys('ro', 6).concat(['rtag']), [], null, 4000),
      lc(['# 重要な用語', '- 法的製造業者 / 製造販売業者', '- IFU：取扱説明書 · UDI：機器固有識別子'],
        'ラベルには<b>法的製造業者</b>と <b>UDI</b> が載ります。UDI はモデルと個体（シリアルまたはロット）を表すコードです。',
        hd('重要な用語') + li('<b>法的製造業者</b>：委託先が作っていても、機器に責任を持つ会社。') +
          li('日本では<b>製造販売業者</b>がその役割を担います。') +
          li('<b>UDI</b> = 機器識別子（DI）＋ 製造識別子（PI）。'),
        ['lb', 'di', 'pi'], [], null, 4200),
      lc(['# まとめ', 'その後のすべては使用目的で決まる'],
        '使用目的がクラスを決め、クラスが道筋を決め、道筋が<b>期間、費用、エビデンス</b>を決めます。',
        hd('覚えておくこと') + li('まず使用目的を書き、一貫させます。') + li('それを超える販促の表現は、承認等を受けていない新しい用途になります。'),
        LC_IU.concat(['moral']), [], null, 4000)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'md-money': {
      facts: [['設置台数（インストールベース）', '顧客で使われている機器。消耗品、サービス、アップグレードの売上を生む'],
        ['本体と替え刃', '装置はほどほどの利益で売り、必要な使い捨て品で稼ぐこと'],
        ['入札', '病院が価格、サービス、機能を比べる正式な入札'],
        ['保守契約', '数年にわたる有償の保守と修理'],
        ['保険償還', 'その機器を使う医療に保険がいくら払うか、払うかどうか']],
      pitfalls: ['装置の売上だけで事業を判断し、消耗品とサービスを見落とす。',
        '購入者（購買部門）、使用者（臨床医）、支払者の求めるものが違うことを忘れる。',
        '薬事業務を、計画を左右する関門ではなく最後の書類仕事として扱う。'],
      uses: ['サブスクリプションを売るネットワーク接続機器のビジネスケースを作る。',
        '病院ごとのインストールベース、契約、消耗品の使用量を管理する CRM を設計する。'],
      interview: [{ q: '多くの機器メーカーが販売台数よりインストールベースを重視するのはなぜですか？', a: '設置された機器は、専用の消耗品、保守契約、ソフトウェアを通じて売上を生み続け、その粗利率は装置本体より高いことが多いからです。設置を勝ち取れば、何年もの繰り返し売上を勝ち取れます。' },
        { q: '病院が輸液ポンプを買うとき、関係者は誰ですか？', a: '購買部門（価格と契約）、医師と看護師（使いやすさと安全性）、臨床工学（保守と連携）、IT（ネットワークとセキュリティ）、そして間接的に医療費を償還する支払者です。' }]
    },
    'md-classes': {
      facts: [['クラス分類', '市場のルールと使用目的に基づいて機器をリスククラスに分けること'],
        ['日本', 'クラス I 一般医療機器 · II 管理医療機器 · III と IV 高度管理医療機器'],
        ['米国', 'クラス I、II、III。クラス II の多くは 510(k)、クラス III は通常 PMA が必要'],
        ['欧州連合（EU）', '医療機器規則（MDR）の分類ルールによるクラス I、IIa、IIb、III'],
        ['ノーティファイドボディ', 'EU で最も低いクラスより上の機器を評価するために指定された機関']],
      pitfalls: ['どの市場でも同じクラスだと思い込む。必ず市場ごとに分類する。',
        'ハードウェアだけを分類し、ソフトウェア機能や付属品を忘れる。',
        '後から販促の表現を広げ、機器がより高いクラスに移る。'],
      uses: ['グローバル発売を計画する：対象市場ごとに分類を1行。', '初期のビジネスケースで予算とスケジュールを見積もる。'],
      interview: [{ q: '機器のクラスは何で決まりますか？', a: '使用目的と市場の分類ルールです。侵襲性、体との接触期間、能動的かどうか、故障したときの深刻さで決まります。' },
        { q: 'ある市場ではクラス II の機器が、別の市場で違うクラスになるのはなぜですか？', a: '市場ごとに独自のルールと一覧があるため、同じ使用目的でも別のクラスになることがあります。市場ごとにその市場のルールで分類します。' }]
    },
    'md-lifecycle': {
      facts: [['使用目的', '何のために、誰に、誰が、どこで使うか。クラスとエビデンスを左右する'],
        ['検証 / バリデーション', '正しく作った（仕様を満たす）/ 正しいものを作った（ユーザーのニーズを満たす）'],
        ['技術文書', '審査に提出するエビデンス一式：設計、リスク、試験、表示'],
        ['UDI', '機器固有識別子：機器識別子（モデル）＋製造識別子（ロット、シリアル、有効期限）'],
        ['製造販売業者', '日本で、市場にある機器に責任を持つ許可を受けた会社']],
      pitfalls: ['使用目的が合意・文書化される前に設計を始める。',
        '申請のときになって初めて薬事を呼ぶ。',
        '承認等を受けた使用目的を超える販促コピー。'],
      uses: ['現実的な薬事期間を入れて製品ロードマップを作る。', 'ERP と包装システムに表示と UDI のデータを設定する。'],
      interview: [{ q: '検証とバリデーションの違いは何ですか？', a: '検証は、設計アウトプットが設計インプットを満たすかを確認します（正しく作った）。バリデーションは、完成した機器が実際または模擬の条件でユーザーのニーズと使用目的を満たすことを示します（正しいものを作った）。' },
        { q: 'UDI には何が含まれますか？', a: 'モデルとバージョンを表す機器識別子と、ロット、シリアル番号、有効期限などの製造識別子です。人が読める形と機械で読める形で表示します。' }]
    }
  });
})();
