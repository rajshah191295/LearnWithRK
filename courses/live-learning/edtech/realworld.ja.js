/* Education & EdTech track: Real-world lessons (level 'pro').
 * The Japan education market and its yearly rhythm, a client case (a city-wide learning platform rollout),
 * and an incident (a mock exam where 4,800 students log in at once).
 * Same conventions as core.js: notes lines found by key, every step paints its full end state, numbers from
 * fixed data with checks that throw, sentences with numbers built with f('text {0}', value).
 * People, companies, cities and figures are fictional examples. Japan facts are structural, as of 2026.
 * CSS: realworld.css (ids tedtech-p*); shared kit classes come from core.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="tedtech-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral tedtech-moral hidden' }); };
  var kpi = function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); };
  var jp = function (j, r, e) { return '<span class="tedtech-jp">' + j + '</span> <span class="tedtech-ro">' + r + '</span>' + (e ? ' <span class="tedtech-en">· ' + e + '</span>' : ''); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('edtech ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. The Japan education market ======================= */
  var jm = notes('japan-edtech-market', [
    ['h1', '# 日本の教育市場:1年の流れ'],
    ['y1', '学年:4月〜3月、3学期'],
    ['y2', '公的な会計年度:同じく4月〜3月'],
    ['b1', ''],
    ['h2', '# 教育委員会に売る'],
    ['p1', '夏〜秋:予算要求'],
    ['p2', '冬:議会が承認、入札開始'],
    ['p3', '春休み:4月の前に設定'],
    ['b2', ''],
    ['h3', '# 構造的な事実'],
    ['g1', 'GIGAスクール:1人1台の端末'],
    ['g2', '2020〜21年の端末が今、更新されている'],
    ['g3', '英語のデジタル教科書、小5〜中学校、2024年から'],
    ['g4', '塾と受験対策:保護者が払う。子どもは毎年減少'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['t1', '4月の開始の1年前から販売を計画する']
  ]);
  var JM_M = ['4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月', '1月', '2月', '3月'];
  /* bands: [id suffix, label, from month index, to month index (inclusive), row, tone] */
  var JM_B = [
    ['t1', '1学期', 0, 3, 0, 'blue'], ['t2', '2学期', 5, 8, 0, 'blue'], ['t3', '3学期', 9, 11, 0, 'blue'],
    ['hol', '夏休み', 4, 4, 0, 'gray'],
    ['req', '予算要求', 3, 7, 1, 'amber'], ['dec', '予算の議決', 10, 11, 1, 'amber'],
    ['ten', '入札、契約', 10, 11, 2, 'purple'], ['set', '設定', 11, 11, 3, 'green'],
    ['exm', '入試', 9, 10, 3, 'red']
  ];
  var JM_X = function (m) { return 110 + m * 40; }, JM_Y = function (r) { return 70 + r * 46; };
  if (JM_M.length !== 12 || JM_X(12) !== 590) throw new Error('japan-edtech-market: data');
  var JM_BID = {}; JM_B.forEach(function (b) { JM_BID[b[0]] = 'tedtech-p1-b' + b[0]; });
  var JM_MID = ids('tedtech-p1-m', 12), JM_RL = ids('tedtech-p1-r', 4);
  var JM_RT = ['学年', '市の予算', '調達', '主な日程'];
  /* fictional city for the cycle */
  var JM_C = { schools: 30, students: 12000, life: 5, bought: 2020 };
  var JM_NEXT = JM_C.bought + JM_C.life;
  if (JM_NEXT !== 2025) throw new Error('japan-edtech-market: city');
  var JM_ALL = JM_MID.concat(JM_RL, JM_B.map(function (b) { return JM_BID[b[0]]; }), ['tedtech-p1-now', 'tedtech-p1-side', 'tedtech-p1-moral']);
  var JM_AX = JM_MID.join(' ') + ' ' + JM_RL.join(' ');
  var jmB = function (keys) { return keys.split(' ').map(function (k) { return JM_BID[k]; }).join(' '); };
  var jmSide = function (a, html) { a.text('tedtech-p1-side', html); };
  var jmHot = function (a, keys) { mark(a, JM_B.map(function (b) { return JM_BID[b[0]]; }), keys ? keys.split(' ').map(function (k) { return JM_BID[k]; }) : [], 'tedtech-on'); };
  var JM_ALLB = 't1 t2 t3 hol req dec ten set exm';
  S.push({
    level: 'pro', id: 'japan-edtech-market', title: '日本の教育市場', pillar: '日本市場', file: 'japan-market.md',
    tag: '日本の学校は<b>4月から3月</b>の年度で動き、公的な予算も同じです。学校に売るには1年先を計画する必要があります。',
    code: jm.code,
    html:
      JM_M.map(function (m, k) { return I(JM_MID[k], JM_X(k), 36, m, { w: 40, cls: 'tedtech-hdr tedtech-c hidden' }); }).join('') +
      JM_RT.map(function (t, r) { return I(JM_RL[r], 10, JM_Y(r) + 4, t, { w: 94, h: 32, cls: 'tedtech-blab hidden' }); }).join('') +
      JM_B.map(function (b) {
        return I(JM_BID[b[0]], JM_X(b[2]) + 1, JM_Y(b[4]), b[1], { w: (b[3] - b[2] + 1) * 40 - 2, h: 38, cls: 'tedtech-cell tedtech-p1-band ' + b[5] + ' hidden' });
      }).join('') +
      I('tedtech-p1-now', 110, 260, '', { w: 480, cls: 'tedtech-tag gray hidden' }) +
      I('tedtech-p1-side', 604, 30, '', { w: 186, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-p1-moral', 0, 404, 800, '4月の開始の1年前から販売を計画する'),
    steps: [
      { line: jm.at('h1', 'y1'), say: '日本の学年は<b>4月</b>に始まり<b>3月</b>に終わります。3学期制で、長い夏休みがあります。', run: function (a) {
        jmHot(a, 't1 t2 t3');
        jmSide(a, hd('学年') + li(jp('学期', 'gakki', 'term')) + li('3月に卒業式、4月に入学式。'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB('t1 t2 t3 hol') + ' tedtech-p1-side');
      }, wait: 3800 },
      { line: jm.at('y2'), say: '公的な<b>会計年度</b>も4月から3月です。翌年4月のお金は何か月も前に要求しなければなりません。', run: function (a) {
        jmHot(a, '');
        jmSide(a, hd('会計年度') + li(jp('年度', 'nendo', 'fiscal year')) + li('使い残したお金は通常繰り越せないので、購入は3月近くに集中します。'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB('t1 t2 t3 hol') + ' tedtech-p1-side');
      }, wait: 3800 },
      { line: jm.at('h2', 'p1'), say: '<b>夏から秋</b>に教育委員会は予算要求を書きます。それまでにベンダーが知られ、価格が出ていなければなりません。', run: function (a) {
        jmHot(a, 'req');
        jmSide(a, hd('予算要求') + li('夏の前にデモ、パイロット、見積もり。') + li('要求に見積もりがない:翌年のお金はない。', 'tedtech-bad'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB('t1 t2 t3 hol req') + ' tedtech-p1-side');
      }, wait: 4000 },
      { line: jm.at('p2'), say: '<b>冬</b>には市議会が予算を承認し、教育委員会が<b>入札</b>などの調達手続きを行います。', run: function (a) {
        jmHot(a, 'dec ten');
        jmSide(a, hd('調達') + li(jp('入札', 'nyuusatsu', 'tender')) + li('仕様書には必要な標準、セキュリティのルール、サポートがよく並びます。'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB('t1 t2 t3 hol req dec ten') + ' tedtech-p1-side');
      }, wait: 4000 },
      { line: jm.at('p3'), say: '設定は短い<b>春休み</b>に行います。アカウント、名簿、研修を、4月の最初の授業の前にすべて。', run: function (a) {
        jmHot(a, 'set exm');
        jmSide(a, hd('春休み') + li('アカウント、端末、教員研修に数週間。') + li('1月と2月の入試の時期には変更を避けます。'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB(JM_ALLB) + ' tedtech-p1-side');
      }, wait: 4000 },
      { line: jm.at('h3', 'g1'), say: '<b>GIGAスクール</b>構想で、公立の小学校と中学校は全生徒に1人1台の端末を配りました。主に2020年と2021年です。', run: function (a) {
        jmHot(a, '');
        a.text('tedtech-p1-now', f('例の市:{0}校、生徒用端末{1}台を{2}年に購入', JM_C.schools, num(JM_C.students), JM_C.bought));
        jmSide(a, hd('GIGAスクール') + li('1人1台の端末と学校のネットワーク。') + li('2019年から計画され、2020年の休校で前倒しに。') + li('LMSや学習アプリを毎日の学校生活の一部にした。'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB(JM_ALLB) + ' tedtech-p1-now tedtech-p1-side');
      }, wait: 4400 },
      { line: jm.at('g2'), say: f('端末は約<b>{0}年</b>もつので、最初の波は2020年代半ばから更新されています。更新はソフトウェアの新しい入札ももたらします。', JM_C.life), run: function (a) {
        jmHot(a, 'ten');
        a.text('tedtech-p1-now', f('{0}年に購入 + 約{1}年 = 約{2}年から更新', JM_C.bought, JM_C.life, JM_NEXT));
        jmSide(a, hd('更新サイクル') + li('プラットフォームを乗り換える、あるいは顧客を失う時期。') + li('教育委員会は総費用を比べます:端末、ライセンス、サポート、研修。'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB(JM_ALLB) + ' tedtech-p1-now tedtech-p1-side');
      }, wait: 4400 },
      { line: jm.at('g3', 'g4'), say: 'デジタル教科書は広がっています:<b>英語</b>のデジタル教科書は2024年から小5〜中学校に届きました。学校の外では、子どもが毎年減る市場で、家庭が<b>塾</b>にお金を払います。', run: function (a) {
        jmHot(a, 'exm');
        a.text('tedtech-p1-now', '塾の需要は入試の前にピーク');
        jmSide(a, hd('他の市場') + li(jp('デジタル教科書', 'dejitaru kyoukasho', 'digital textbook'))  + li(jp('学習塾', 'gakushuu juku', 'cram school')) + li('子どもが減る:塾も大学も1人の生徒をより激しく取り合う。'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB(JM_ALLB) + ' tedtech-p1-now tedtech-p1-side');
      }, wait: 4600 },
      { line: jm.at('h4', 't1'), say: '4月から逆算します:春にパイロット、夏までに見積もり、冬に入札、春休みに設定。1つ逃すと1年待ちです。', run: function (a) {
        jmHot(a, 'req ten set');
        a.text('tedtech-p1-now', 'パイロット → 見積もり → 予算 → 入札 → 設定 → 4月');
        jmSide(a, hd('販売計画') + li('春:数校でパイロット。') + li('夏:予算要求に見積もり。') + li('冬:入札。') + li('3月:設定。'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB(JM_ALLB) + ' tedtech-p1-now tedtech-p1-side tedtech-p1-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Client case: city-wide platform rollout ======================= */
  var rc = notes('platform-rollout-case', [
    ['h1', '# 事例:川波市での学習プラットフォームの展開'],
    ['c1', '24校、生徒約9,600人'],
    ['b1', ''],
    ['h2', '# 波で計画する'],
    ['w1', 'パイロット:3校、次に9校、次に12校'],
    ['w2', 'ゲート:次の波の前に問題を直す'],
    ['b2', ''],
    ['h3', '# パイロットで起きた問題'],
    ['i1', '名簿連携:生徒IDが一致しない'],
    ['i2', '40クラスが9:00にログインするとWi-Fiが遅くなる'],
    ['i3', '教員の活用がわずか40%'],
    ['b3', ''],
    ['h4', '# 対策'],
    ['f1', '生徒IDを1つに、毎晩連携、エラー報告'],
    ['f2', 'ネットワーク増強とログインの分散'],
    ['f3', '各校にチャンピオン教員'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '小さく試し、直し、広げる']
  ]);
  var RC_W = [['パイロット', 3, '4〜6月'], ['第2波', 9, '9〜10月'], ['第3波', 12, '1〜2月']];
  var RC_STU = 400, RC_SCH = sum(RC_W.map(function (w) { return w[1]; })), RC_TOT = RC_SCH * RC_STU;
  /* teacher adoption % per wave, after the wave's training */
  var RC_AD = [40, 68, 74], RC_TGT = 60;
  /* roster errors per 1,000 students: pilot before fix, after fix */
  var RC_ERR = [38, 2];
  if (RC_SCH !== 24 || RC_TOT !== 9600 || RC_AD.length !== RC_W.length || RC_AD[0] >= RC_TGT || RC_AD[1] < RC_TGT) throw new Error('platform-rollout-case: data');
  var RC_X = function (k) { return 20 + k * 170; };
  var RC_WI = ids('tedtech-p2-w', 3), RC_A = ids('tedtech-p2-a', 3), RC_AL = ids('tedtech-p2-al', 3), RC_G = ids('tedtech-p2-g', 2);
  var RC_IS = ids('tedtech-p2-i', 3);
  var RC_ISS = [['名簿IDの不一致', 'red'], ['9:00にWi-Fiが遅い', 'red'], ['教員の活用40%', 'red']];
  var RC_FIX = ['IDを1つに、毎晩連携', '増強、ログインを分散', 'チャンピオン教員'];
  var RC_ALL = RC_WI.concat(RC_A, RC_AL, RC_G, RC_IS, ['tedtech-p2-tl', 'tedtech-p2-ax', 'tedtech-p2-side', 'tedtech-p2-moral']);
  var RC_BH = 110, RC_BASE = 310;
  var rcWaves = function (n) { return RC_WI.slice(0, n).concat(RC_G.slice(0, Math.max(0, n - 1))).join(' '); };
  var rcBars = function (n) { var on = ['tedtech-p2-tl', 'tedtech-p2-ax']; for (var k = 0; k < n; k++) on.push(RC_A[k], RC_AL[k]); return on.join(' '); };
  /* issues: state per issue: '' hidden, 'bad', 'fixed' */
  var rcIssues = function (a, st) {
    var on = [];
    RC_ISS.forEach(function (r, k) {
      if (!st[k]) return;
      on.push(RC_IS[k]);
      a.text(RC_IS[k], st[k] === 'fixed' ? '✓ ' + RC_FIX[k] : r[0]);
      tone(a, RC_IS[k], st[k] === 'fixed' ? 'green' : 'red');
    });
    return on.join(' ');
  };
  var rcSide = function (a, html) { a.text('tedtech-p2-side', html); };
  S.push({
    level: 'pro', id: 'platform-rollout-case', title: '事例:市全体でのプラットフォーム展開', pillar: '顧客プロジェクト', file: 'rollout-case.md',
    tag: '教育委員会が学習プラットフォームを<b>24校</b>に展開します。小さなパイロットが、まだ直すのが安いうちに問題を見つけます。',
    code: rc.code,
    html: svg(RC_G.map(function (id, k) { var x = RC_X(k) + 150; return wire(id, 'M ' + x + ' 64 L ' + (x + 18) + ' 64', {}); }).join('')) +
      RC_W.map(function (w, k) {
        return I(RC_WI[k], RC_X(k), 30, '<b>' + w[0] + '</b><small>' + f('{0}校 · {1}', w[1], w[2]) + '</small>', { w: 150, h: 66, cls: 'tedtech-box ' + (k ? 'purple' : 'amber') + ' hidden' });
      }).join('') +
      RC_ISS.map(function (r, k) { return I(RC_IS[k], 20, 112 + k * 40, r[0], { w: 210, h: 32, cls: 'tedtech-cell red hidden' }); }).join('') +
      I('tedtech-p2-tl', 250, 112, f('波ごとの教員の活用(目標{0}%)', RC_TGT), { w: 270, cls: 'tedtech-cap hidden' }) +
      I('tedtech-p2-ax', 250, RC_BASE + 2, '', { w: 270, h: 3, cls: 'tedtech-axis hidden' }) +
      RC_AD.map(function (v, k) {
        var h = Math.round(RC_BH * v / 100 * 1.6), x = 270 + k * 84;
        return I(RC_A[k], x, RC_BASE - h, '<span>' + v + '%</span>', { w: 60, h: h, cls: 'tedtech-bar tedtech-vbar ' + (v >= RC_TGT ? 'green' : 'red') + ' hidden' }) +
          I(RC_AL[k], x - 10, RC_BASE + 10, RC_W[k][0], { w: 80, cls: 'tedtech-cap tedtech-c hidden' });
      }).join('') +
      I('tedtech-p2-side', 536, 30, '', { w: 244, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-p2-moral', 0, 404, 800, '小さく試し、壊れた所を直し、広げる'),
    steps: [
      { line: rc.at('h1', 'c1'), say: f('川波市(架空)は<b>{0}校</b>、生徒約{1}人のために学習プラットフォームを購入しました。あなたはベンダー側で展開を率います。', RC_SCH, num(RC_TOT)), run: function (a) {
        rcSide(a, hd('依頼内容') + li('練習ツール付きのLMS、SSO、市のSISからの名簿連携。') + li('1年度のうちに全校で稼働。') + li('成功:教員が毎週使う。翌年に更新。'));
        paint(a, RC_ALL, 'tedtech-p2-side');
      }, wait: 3800 },
      { line: rc.at('h2', 'w1'), say: f('<b>波</b>で展開します:{0}校でパイロット、次に{1}校、次に{2}校。各波は学期の途中ではなく、学校の休みの後に始めます。', RC_W[0][1], RC_W[1][1], RC_W[2][1]), run: function (a) {
        rcSide(a, hd('なぜ波なのか') + li('問題が当たるのは24校ではなく3校。') + li('各波は前の波から学ぶ。') + li('サポート担当が1日に押し寄せる問い合わせで溢れない。'));
        paint(a, RC_ALL, rcWaves(3) + ' tedtech-p2-side');
      }, wait: 4000 },
      { line: rc.at('w2'), say: '波と波の間には<b>ゲート</b>があります。名簿エラーがほぼゼロ、活用が目標以上など、合意したチェックを通ったときだけ次の波が始まります。', run: function (a) {
        rcSide(a, hd('ゲートの基準') + li(f('名簿エラーが生徒1,000人あたり{0}件未満。', 5)) + li(f('教員の活用が{0}%以上。', RC_TGT)) + li('優先度の高い未解決の問題がない。'));
        paint(a, RC_ALL, rcWaves(3) + ' tedtech-p2-side');
        a.flash(RC_G.join(' '));
      }, wait: 4000 },
      { line: rc.at('h3', 'i1'), say: f('パイロット1週目:生徒<b>1,000人あたり{0}件の名簿エラー</b>。SISとプラットフォームで生徒IDの形式が違っていました。', RC_ERR[0]), run: function (a) {
        rcSide(a, hd('名簿の問題') + li('生徒がクラスから消え、クラス変更後に重複する。', 'tedtech-bad') + li('教員が名簿を手で直し、信頼を失った。'));
        paint(a, RC_ALL, rcWaves(1) + ' ' + rcIssues(a, ['bad']) + ' tedtech-p2-side');
      }, wait: 4000 },
      { line: rc.at('i2'), say: '40クラスが一斉にログインした<b>9:00</b>、学校のWi-Fiがほとんど動かなくなり、授業が10分失われました。', run: function (a) {
        rcSide(a, hd('ネットワークの問題') + li('多くの端末が同じ分にサインインし、動画を読み込む。', 'tedtech-bad') + li('教員にはプラットフォームの不具合に見えるが、原因は学校のネットワーク。'));
        paint(a, RC_ALL, rcWaves(1) + ' ' + rcIssues(a, ['bad', 'bad']) + ' tedtech-p2-side');
      }, wait: 4000 },
      { line: rc.at('i3'), say: f('パイロットの学期が終わって、毎週使った教員はわずか<b>{0}%</b>で、目標の{1}%を下回りました。ゲートは閉じたままです。', RC_AD[0], RC_TGT), run: function (a) {
        rcSide(a, hd('活用の問題') + li('4月前に2時間の研修を1回、その後は何もなし。') + li('教員は自分の授業にどう組み込むか分からなかった。', 'tedtech-bad'));
        paint(a, RC_ALL, rcWaves(1) + ' ' + rcIssues(a, ['bad', 'bad', 'bad']) + ' ' + rcBars(1) + ' tedtech-p2-side');
      }, wait: 4000 },
      { line: rc.at('h4', 'f1', 'f2'), say: f('対策:毎晩の連携とエラー報告付きで生徒IDを1つに(エラーは<b>1,000人あたり{0}件</b>に減少)、さらにネットワーク増強とログインの分散。', RC_ERR[1]), run: function (a) {
        rcSide(a, hd('技術的な対策') + li('市のSISのIDだけを使う。連携は不一致を拒否して報告する。', 'tedtech-ok') + li('クラスは5分かけてログイン。動画は校内にキャッシュ。', 'tedtech-ok'));
        paint(a, RC_ALL, rcWaves(1) + ' ' + rcIssues(a, ['fixed', 'fixed', 'bad']) + ' ' + rcBars(1) + ' tedtech-p2-side');
      }, wait: 4400 },
      { line: rc.at('f3'), say: f('各校の<b>チャンピオン教員</b>が、既製の授業案を使って毎週短い会を開きました。第2波は<b>{0}%</b>、第3波は<b>{1}%</b>に届きました。', RC_AD[1], RC_AD[2]), run: function (a) {
        rcSide(a, hd('人の対策') + li('チャンピオン:各校1人の教員に、同僚を手伝う時間を与える。', 'tedtech-ok') + li('学習指導要領に対応した授業テンプレート。') + li('学校ごとの活用を毎月報告。'));
        paint(a, RC_ALL, rcWaves(3) + ' ' + rcIssues(a, ['fixed', 'fixed', 'fixed']) + ' ' + rcBars(3) + ' tedtech-p2-side');
      }, wait: 4400 },
      { line: rc.at('h5', 't1'), say: 'パイロットで1学期を使いましたが、1年を救いました。展開の問題の多くは機能ではなく<b>データ、ネットワーク、人</b>です。', run: function (a) {
        rcSide(a, hd('学んだこと') + li('まず生徒IDを合意する。') + li('クラウドだけでなく、学校のネットワークも負荷テストする。') + li('ライセンスだけでなく、教員の時間にも予算を。'));
        paint(a, RC_ALL, rcWaves(3) + ' ' + rcIssues(a, ['fixed', 'fixed', 'fixed']) + ' ' + rcBars(3) + ' tedtech-p2-side tedtech-p2-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Incident: mock exam login spike ======================= */
  var ex = notes('mock-exam-incident', [
    ['h1', '# インシデント:10:00に4,800人が模試を開始'],
    ['b1', ''],
    ['h2', '# 何が起きたか'],
    ['a1', '全員が2分以内にログイン'],
    ['a2', '需要は1分あたり2,400件、処理能力は1,500件'],
    ['a3', '待ち行列が伸び、タイマーが始まる人と始まらない人'],
    ['b2', ''],
    ['h3', '# 対応'],
    ['r1', '時計を止め、全会場に1つのメッセージ'],
    ['r2', '影響を受けた全生徒に延長時間'],
    ['b3', ''],
    ['h4', '# 予防'],
    ['p1', '開始をずらす:3グループ、10分間隔'],
    ['p2', '開始前に増強し、2×で負荷テスト'],
    ['p3', 'タイマーはログインでなく最初の問題で開始'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '試験は予定されたピーク:備える']
  ]);
  var EX = { students: 4800, window: 2, cap: 1500, groups: 3 };
  var EX_DEM = EX.students / EX.window, EX_OVER = EX_DEM - EX.cap, EX_G = EX.students / EX.groups, EX_GDEM = EX_G / EX.window;
  var EX_WAIT = Math.round(EX.students / EX.cap * 10) / 10;
  if (EX_DEM !== 2400 || EX_OVER !== 900 || EX_G !== 1600 || EX_GDEM !== 800 || EX_WAIT !== 3.2 || EX_GDEM > EX.cap) throw new Error('mock-exam-incident: data');
  var EX_SC = 120 / 2400, EX_BASE = 250;
  var EX_ALL = ['tedtech-p3-cap', 'tedtech-p3-capl', 'tedtech-p3-dem', 'tedtech-p3-deml', 'tedtech-p3-ovr', 'tedtech-p3-g0', 'tedtech-p3-g1', 'tedtech-p3-g2', 'tedtech-p3-gl',
    'tedtech-p3-ax', 'tedtech-p3-q', 'tedtech-p3-k0', 'tedtech-p3-k1', 'tedtech-p3-k2', 'tedtech-p3-side', 'tedtech-p3-moral'];
  var EX_AX = 'tedtech-p3-ax tedtech-p3-cap tedtech-p3-capl';
  var EX_KP = 'tedtech-p3-k0 tedtech-p3-k1 tedtech-p3-k2';
  var exSide = function (a, html) { a.text('tedtech-p3-side', html); };
  var exK = function (a, mode) {
    a.text('tedtech-p3-k0', kpi('生徒', num(EX.students), f('{0}分で', EX.window)));
    a.text('tedtech-p3-k1', mode === 'fix' ? kpi('1分あたりのログイン', num(EX_GDEM), f('{0}人のグループあたり', num(EX_G))) : kpi('1分あたりのログイン', num(EX_DEM), f('処理能力 {0}', num(EX.cap))));
    a.text('tedtech-p3-k2', mode === 'fix' ? kpi('余裕', num(EX.cap - EX_GDEM), '1分あたりの余裕ログイン数') : kpi('能力超過', num(EX_OVER), '1分あたりのログイン数'));
    tone(a, 'tedtech-p3-k1 tedtech-p3-k2', mode === 'fix' ? 'green' : 'red');
  };
  var ex3 = function (k) { return 230 + k * 92; };
  S.push({
    level: 'pro', id: 'mock-exam-incident', title: 'インシデント:模試のログイン集中', pillar: '運用', file: 'exam-incident.md',
    tag: '塾チェーンが<b>生徒4,800人</b>のオンライン模試を同じ開始時刻で行います。ログインの集中は予測できたので、障害は防げました。',
    code: ex.code,
    html:
      I('tedtech-p3-ax', 20, EX_BASE, '', { w: 500, h: 3, cls: 'tedtech-axis hidden' }) +
      I('tedtech-p3-dem', 40, EX_BASE - Math.round(EX_DEM * EX_SC), '<span>' + num(EX_DEM) + '</span>', { w: 120, h: Math.round(EX_DEM * EX_SC), cls: 'tedtech-bar tedtech-vbar red hidden' }) +
      I('tedtech-p3-deml', 30, EX_BASE + 8, '全員10:00', { w: 140, cls: 'tedtech-cap tedtech-c hidden' }) +
      I('tedtech-p3-ovr', 40, EX_BASE - Math.round(EX_DEM * EX_SC) - 30, f('{0}超過', num(EX_OVER)), { w: 120, cls: 'tedtech-tag red hidden' }) +
      [0, 1, 2].map(function (k) {
        var h = Math.round(EX_GDEM * EX_SC);
        return I('tedtech-p3-g' + k, ex3(k), EX_BASE - h, '<span>' + num(EX_GDEM) + '</span>', { w: 80, h: h, cls: 'tedtech-bar tedtech-vbar green hidden' });
      }).join('') +
      I('tedtech-p3-gl', 220, EX_BASE + 8, '分散:10:00 · 10:10 · 10:20', { w: 280, cls: 'tedtech-cap tedtech-c hidden' }) +
      I('tedtech-p3-cap', 20, EX_BASE - Math.round(EX.cap * EX_SC), '', { w: 500, h: 2, cls: 'tedtech-p3-line hidden' }) +
      I('tedtech-p3-capl', 300, EX_BASE - Math.round(EX.cap * EX_SC) - 22, f('処理能力 1分あたり{0}', num(EX.cap)), { w: 220, cls: 'tedtech-cap hidden' }) +
      I('tedtech-p3-q', 20, 40, f('待ち行列:最後の生徒は約{0}分待つ', EX_WAIT), { w: 500, cls: 'tedtech-alert hidden' }) +
      I('tedtech-p3-k0', 20, 296, '', { w: 160, cls: 'tedtech-kpi gray hidden' }) +
      I('tedtech-p3-k1', 190, 296, '', { w: 160, cls: 'tedtech-kpi red hidden' }) +
      I('tedtech-p3-k2', 360, 296, '', { w: 160, cls: 'tedtech-kpi red hidden' }) +
      I('tedtech-p3-side', 536, 30, '', { w: 244, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-p3-moral', 0, 404, 800, '試験は予定されたピーク:処理能力と時間配分を計画する'),
    steps: [
      { line: ex.at('h1'), say: f('みどり塾(架空)は秋の模試をオンラインで行います。{1}会場の<b>生徒{0}人</b>が10:00ちょうどに始めます。', num(EX.students), 60), run: function (a) {
        exK(a, 'bad');
        exSide(a, hd('状況') + li('入試前の重要な模擬試験。') + li('保護者と生徒は結果をよく見る。') + li('全会場が同時に始まる。'));
        paint(a, EX_ALL, 'tedtech-p3-k0 tedtech-p3-side');
      }, wait: 3800 },
      { line: ex.at('h2', 'a1'), say: f('ほぼ全員が<b>{0}分</b>以内にログインします:{1} ÷ {0} = <b>1分あたり{2}件</b>。', EX.window, num(EX.students), num(EX_DEM)), run: function (a) {
        exK(a, 'bad');
        exSide(a, hd('需要') + li('普段の日はログインが何時間にも分散する。') + li('試験の日は数分に詰まる。'));
        paint(a, EX_ALL, 'tedtech-p3-ax tedtech-p3-dem tedtech-p3-deml tedtech-p3-k0 tedtech-p3-k1 tedtech-p3-side');
      }, wait: 4000 },
      { line: ex.at('a2'), say: f('ログインサービスの処理能力は<b>1分あたり{0}件</b>です。需要は能力を{1}件上回ります。', num(EX.cap), num(EX_OVER)), run: function (a) {
        exK(a, 'bad');
        exSide(a, hd('処理能力') + li('平日の通常のピークに合わせた規模。') + li('誰も試験開始の負荷テストをしていなかった。', 'tedtech-bad'));
        paint(a, EX_ALL, EX_AX + ' tedtech-p3-dem tedtech-p3-deml tedtech-p3-ovr ' + EX_KP + ' tedtech-p3-side');
      }, wait: 4000 },
      { line: ex.at('a3'), say: f('リクエストが待ち行列に並びます。1分あたり{0}件では最後の生徒は約<b>{1}分</b>待ちます。さらに、試験のタイマーがログイン時に始まったため、時間を失った生徒がいました。', num(EX.cap), EX_WAIT), run: function (a) {
        exK(a, 'bad');
        exSide(a, hd('影響') + li('遅れて始める生徒、タイムアウトして再試行し負荷を増やす生徒。', 'tedtech-bad') + li('生徒ごとにタイマーが違う:もう公平な試験ではない。', 'tedtech-bad'));
        paint(a, EX_ALL, EX_AX + ' tedtech-p3-dem tedtech-p3-deml tedtech-p3-ovr tedtech-p3-q ' + EX_KP + ' tedtech-p3-side');
      }, wait: 4400 },
      { line: ex.at('h3', 'r1'), say: 'インシデントリーダーは全員の<b>試験の時計を止め</b>、全会場に明確なメッセージを1つ送ります:お待ちください、再読み込みしないでください。', run: function (a) {
        exK(a, 'bad');
        exSide(a, hd('最初の数分') + li('インシデントリーダーは1人、会場への連絡経路も1つ。') + li('再試行を止める:「お待ちください。再読み込みしないでください。」') + li('速さより公平さを守る。'));
        paint(a, EX_ALL, EX_AX + ' tedtech-p3-dem tedtech-p3-deml tedtech-p3-ovr tedtech-p3-q ' + EX_KP + ' tedtech-p3-side');
      }, wait: 4000 },
      { line: ex.at('r2'), say: '影響を受けた全生徒に<b>延長時間</b>を与え、教員が条件を分かるよう結果に印を付けます。保護者には当日中に正直なお知らせを送ります。', run: function (a) {
        exK(a, 'bad');
        exSide(a, hd('復旧') + li('各生徒の実際の開始時刻に基づく延長時間。') + li('家庭へのお知らせ:何が起き、何をし、何を変えるか。') + li('1週間以内に責めない振り返り(ポストモーテム)。'));
        paint(a, EX_ALL, EX_AX + ' tedtech-p3-dem tedtech-p3-deml tedtech-p3-ovr ' + EX_KP + ' tedtech-p3-side');
      }, wait: 4000 },
      { line: ex.at('h4', 'p1'), say: f('予防1:開始を{1}人ずつ{0}グループに<b>ずらし</b>、10分間隔にします。各グループに必要なのは1分あたり{2}件で、処理能力を十分下回ります。', EX.groups, num(EX_G), num(EX_GDEM)), run: function (a) {
        exK(a, 'fix');
        exSide(a, hd('開始をずらす') + li('同じ試験を、会場ごとに3つの開始時刻で。') + li('内容を秘密に保つ必要があれば、問題の順番や版を変える。'));
        paint(a, EX_ALL, EX_AX + ' tedtech-p3-g0 tedtech-p3-g1 tedtech-p3-g2 tedtech-p3-gl ' + EX_KP + ' tedtech-p3-side');
      }, wait: 4400 },
      { line: ex.at('p2', 'p3'), say: '予防2:開始前に<b>増強</b>し、想定ピークの2倍で負荷テストします。予防3:タイマーはログイン時ではなく<b>最初の問題</b>で始めます。', run: function (a) {
        exK(a, 'fix');
        exSide(a, hd('処理能力と公平さ') + li('試験の日程を運用チームと共有。') + li('1週間前にピークの2×で負荷テスト。', 'tedtech-ok') + li('生徒ごとのタイマー、最初の問題から。', 'tedtech-ok'));
        paint(a, EX_ALL, EX_AX + ' tedtech-p3-g0 tedtech-p3-g1 tedtech-p3-g2 tedtech-p3-gl ' + EX_KP + ' tedtech-p3-side');
      }, wait: 4400 },
      { line: ex.at('h5', 't1'), say: '教育ではピークは<b>カレンダー</b>に載っています:試験開始、学期の始まり、通知表の週。店がセールに備えるように備えましょう。', run: function (a) {
        exK(a, 'fix');
        exSide(a, hd('分かっているピーク') + li('試験と小テストの開始時刻。') + li('4月の最初の登校日。') + li('学期末の成績の締め切り。'));
        paint(a, EX_ALL, EX_AX + ' tedtech-p3-g0 tedtech-p3-g1 tedtech-p3-g2 tedtech-p3-gl ' + EX_KP + ' tedtech-p3-side tedtech-p3-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-edtech-market': {
      facts: [['年度 nendo', '4月から3月までの会計年度。学校と公的な予算で使う'], ['教育委員会 kyouiku iinkai', '教育委員会:公立学校のシステムを購入する'],
        ['GIGAスクール構想', '公立の小学校と中学校で生徒1人1台の端末を配る国の施策。主に2020〜21年に配備'],
        ['入札 nyuusatsu', '入札:正式でルールに基づく購入手続き']],
      pitfalls: ['冬に営業を始め、予算要求に間に合わない。', '入試の時期や4月の最初の週に大きな変更を計画する。', '総費用を無視する:教育委員会にとって研修とサポートはライセンス価格と同じくらい重要です。'],
      uses: ['公立学校向けの年間の販売・導入カレンダーを作る。', '学校の休みに合わせて製品のリリースを計画する。'],
      interview: [{ q: '4月の開始に向けて、EdTechベンダーはいつ教育委員会と話し始めるべきですか?', a: '約1年前です:春にパイロットかデモ、夏か秋に予算要求に見積もりを入れ、冬に調達、春休みに設定です。' }]
    },
    'platform-rollout-case': {
      facts: [['波による展開', '拠点のグループごとに稼働させ、次の前にそれぞれから学ぶこと'], ['ゲート', '次の波を始める前に通らなければならない合意済みの基準'],
        ['チャンピオン', '同僚がツールを使いこなせるよう手伝う時間を与えられた現場の利用者'], ['名簿エラー率', '生徒1,000人あたりの誤った、または欠けたクラス記録']],
      pitfalls: ['4月の最初の日に全校で一斉に稼働させる。', '研修が1回だけで、その後のフォローがない。', '学校のネットワークやSISのデータの問題をプラットフォームのせいにする。'],
      uses: ['市、大学、塾チェーンの展開を計画する。', '実施/中止の基準付きのパイロット報告を書く。'],
      interview: [{ q: 'パイロット後の教員の活用は目標60%に対して40%です。どうしますか?', a: 'ゲートは閉じたままにし、理由(研修、時間、授業との合い方、技術的な手間)を調べ、たとえばチャンピオン教員や既製の授業案で直し、次の波を開く前に学校ごとの活用を測ります。' }]
    },
    'mock-exam-incident': {
      facts: [['処理能力', 'サービスが遅くならずに一定時間で処理できる最大のリクエスト数'], ['分散開始', '需要が処理能力を下回るよう開始時刻を分散すること'],
        ['負荷テスト', '本番の前に想定ピークの通信量を、多くは2×以上で再現すること'], ['責めない振り返り', '原因を人ではなく、仕組みとプロセスに見つける振り返り']],
      pitfalls: ['通常の日に合わせた規模にし、カレンダー上のピークを無視する。', '試験のタイマーをログイン時に始め、待ち行列が試験時間を奪う。', 'クライアントに激しく再試行させ、障害中の負荷を増やす。'],
      uses: ['オンライン試験、小テスト、入学手続きの日の運用。', 'インシデントリーダーとメッセージのひな形を含む試験当日の手順書を書く。'],
      interview: [{ q: '4,800人が2分以内にログインし、サービスの処理能力は1分あたり1,500件です。何を変えますか?', a: '需要は1分あたり2,400件で、能力を900上回ります。開始をずらし(1,600人ずつ3グループなら各1分あたり800件)、開始前に増強し、ピークの2倍で負荷テストし、各生徒のタイマーを最初の問題で始めて、待ち行列が試験時間を奪わないようにします。' }]
    }
  });
})();
