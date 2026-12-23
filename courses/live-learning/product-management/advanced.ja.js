/* Product Management track — Advanced lessons (level 'adv'), builder B:
 * 1. product metrics (north star, input metrics, funnels, retention), 2. experiments for PMs
 * (hypothesis, primary metric, guardrails, decision table), 3. pricing & packaging.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights the note
 * line(s) it illustrates, looked up by text with `at(...)` (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or
 * fast-forward lands on the same picture as playback. Every number is computed from the fixed data
 * next to its lesson, with a check that throws if it drifts. Product (PlanPal), people and all figures
 * and prices are fictional. CSS: advanced.css (every class and id prefixed prm-b-). */
(function () {
  'use strict';
  var P = 'prm-b-';
  var TONES = 'gray blue green red amber purple';
  var pid = function (s) {
    return [].concat(s).join(' ').trim().split(/\s+/).filter(Boolean).map(function (k) { return P + k; }).join(' ');
  };
  var I = function (id, x, y, html, o) { return LL.item(P + id, x, y, html, o); };
  var txt = function (a, id, h) { a.text(pid(id), h); };
  var tone = function (a, id, t) { a.rm(pid(id), TONES); if (t) a.add(pid(id), t); };
  var cls = function (a, id, c, yes) { if (yes) a.add(pid(id), c); else a.rm(pid(id), c); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the keys in `on` among the toggleable keys `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(pid(off));
    if (on.trim()) a.show(pid(on));
  };
  /* a person: head, body, eyes, three mouths (ok / happy / sad) */
  var FIG = '<svg class="prm-b-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="prm-b-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="prm-b-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="prm-b-eye" cx="27" cy="18.5" r="1.8"/><circle class="prm-b-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="prm-b-mo prm-b-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="prm-b-mo prm-b-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="prm-b-mo prm-b-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, c) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'prm-b-fig ' + (c || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(pid(id), 'prm-b-hap prm-b-sad'); if (m) a.add(pid(id), 'prm-b-' + m); };
  var bub = function (id, x, y, w, tail, c) { return I(id, x, y, '', { w: w, cls: 'prm-b-bub prm-b-' + tail + ' ' + (c || 'gray') + ' hidden' }); };
  /* small sparkline svg from a list of values */
  var spark = function (vals, w, h) {
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), n = vals.length;
    var pts = vals.map(function (v, k) {
      return [Math.round(6 + k * (w - 12) / (n - 1)), Math.round(h - 6 - (v - lo) / (hi - lo || 1) * (h - 12))];
    });
    var last = pts[n - 1];
    return '<svg class="prm-b-spark" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' +
      '<polyline points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '"/>' +
      '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="4.5"/></svg>';
  };

  var S = [];

  /* ======================= 1. Product metrics ======================= */
  var pmCode = [
    '# ノーススターメトリック',
    'ユーザーが得る価値を表す数字を 1 つ',
    'PlanPal：毎週アクティブに計画を立てるチーム数',
    '- 数週間で動き、売上につながる',
    '',
    '# バニティ指標とアクショナブル指標',
    '✗ 累計登録数：増える一方',
    '✓ 率やアクティブな利用は下がりうる：だから役に立つ',
    '',
    '# インプット指標（チームが動かせるもの）',
    '- 新規チームのアクティベーション数（週あたり）',
    '- 招待率：チームメイトを招待する新規チームの割合（%）',
    '- 完了した計画数（アクティブチームあたり）',
    '',
    '# ファネル：漏れを見つける',
    'ステップ率 = このステップ ÷ 前のステップ',
    '- 各ステップをそれぞれのベンチマークと比べる',
    '- 影響を与えられる最大の漏れを直す',
    '',
    '# リテンション：曲線は平らになるか？',
    '- コホート = 同じ月に始めたチーム',
    '- 平らな尾 → 中核のチームが価値を得続けている',
    '- ゼロへ向かう曲線 → 穴の空いたバケツ',
    '',
    '# カウンターメトリックと組み合わせる',
    '- サポートチケット、配信停止、品質'
  ];
  var pmAt = finder('product-metrics', pmCode);
  /* five weeks of data (fictional) */
  var PM_SIGN = [40100, 41900, 43800, 46000, 48200];   /* total sign-ups, cumulative */
  var PM_WAT = [3310, 3290, 3250, 3200, 3120];         /* weekly active planning teams */
  var PM_WAT_CH = Math.round(1000 * (PM_WAT[4] - PM_WAT[3]) / PM_WAT[3]) / 10;
  var PM_SIGN_CH = Math.round(1000 * (PM_SIGN[4] - PM_SIGN[3]) / PM_SIGN[3]) / 10;
  if (PM_WAT_CH !== -2.5 || PM_SIGN_CH !== 4.8) throw new Error('product-metrics: kpi data');
  /* input metrics */
  var PM_IN = [['アクティベーションした新規チーム / 週', '410', 'blue'], ['チームメイトを招待した新規チーム', '38%', 'green'], ['アクティブチームあたりの完了した計画数', '4.2', 'amber']];
  /* funnel: [label, count, low end of benchmark step rate % (fictional)] */
  var PM_FUN = [['Web サイトを訪問', 10000, 0], ['登録', 2400, 20], ['最初の計画を作成', 1320, 50], ['チームメイトを招待', 528, 55], ['2 週目もアクティブ', 370, 65]];
  var PM_RATE = PM_FUN.map(function (f, k) { return k ? Math.round(100 * f[1] / PM_FUN[k - 1][1]) : 100; });
  var PM_LEAK = PM_RATE.map(function (r, k) { return k ? r - PM_FUN[k][2] : 99; });
  var PM_LEAK_K = PM_LEAK.indexOf(Math.min.apply(null, PM_LEAK));
  if (PM_RATE.join() !== '100,24,55,40,70' || PM_LEAK_K !== 3 || PM_LEAK.filter(function (d) { return d < 0; }).length !== 1) throw new Error('product-metrics: funnel data');
  /* retention: % of a cohort's teams still active, month 0..8 */
  var PM_RET = [
    { n: '3 月コホート · 旧オンボーディング', v: [100, 45, 28, 18, 12, 8, 5, 3, 2], c: 'red' },
    { n: '6 月コホート · 新オンボーディング', v: [100, 58, 44, 38, 35, 33, 32, 32, 31], c: 'green' }
  ];
  if (PM_RET[0].v[8] > 3 || Math.abs(PM_RET[1].v[8] - PM_RET[1].v[5]) > 2) throw new Error('product-metrics: retention data');
  var CH = { x0: 54, x1: 470, y0: 24, y1: 266 };
  var cx = function (k) { return Math.round(CH.x0 + k * (CH.x1 - CH.x0) / 8); };
  var cy = function (v) { return Math.round(CH.y1 - v / 100 * (CH.y1 - CH.y0)); };
  var retSvg = function () {
    var g = '';
    [0, 25, 50, 75, 100].forEach(function (v) {
      g += '<path class="prm-b-gr" d="M' + CH.x0 + ' ' + cy(v) + ' H' + CH.x1 + '"/><text x="' + (CH.x0 - 8) + '" y="' + (cy(v) + 4) + '" text-anchor="end">' + v + '%</text>';
    });
    range(9).forEach(function (k) { g += '<text x="' + cx(k) + '" y="' + (CH.y1 + 18) + '" text-anchor="middle">' + k + '</text>'; });
    g += '<text x="' + ((CH.x0 + CH.x1) / 2) + '" y="' + (CH.y1 + 36) + '" text-anchor="middle">チーム開始からの月数</text>';
    g += '<path class="prm-b-ax" d="M' + CH.x0 + ' ' + CH.y0 + ' V' + CH.y1 + ' H' + CH.x1 + '"/>';
    PM_RET.forEach(function (r, i) {
      g += '<path id="' + P + 'm1-cv' + i + '" class="prm-b-cv prm-b-sv-' + r.c + '" pathLength="1" d="M' +
        r.v.map(function (v, k) { return cx(k) + ' ' + cy(v); }).join(' L') + '"/>' +
        '<text id="' + P + 'm1-cl' + i + '" class="prm-b-fade prm-b-lb prm-b-sv-' + r.c + '" x="' + (cx(8) + 9) + '" y="' + (cy(r.v[8]) + 4) + '">' + r.v[8] + '%</text>';
    });
    return '<svg class="prm-b-chart" width="500" height="310" viewBox="0 0 500 310" aria-hidden="true">' + g + '</svg>';
  };
  var funHtml = function () {
    return '<div class="hd">登録ファネル · 過去 30 日 <span class="prm-b-fict">（架空）</span></div>' +
      '<div class="prm-b-hb prm-b-hd2"><span>ステップ</span><span></span><span>件数</span><span>通過率</span><span>ベンチマーク</span></div>' +
      PM_FUN.map(function (f, k) {
        return '<div id="' + P + 'm1-f' + k + '" class="prm-b-hb ' + (k === PM_LEAK_K ? 'red' : 'blue') + '"><span>' + f[0] + '</span>' +
          '<span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + (100 * f[1] / PM_FUN[0][1]) + '%"></span></span>' +
          '<span class="prm-b-v">' + fmt(f[1]) + '</span>' +
          '<span class="prm-b-pill ' + (k ? (PM_LEAK[k] < 0 ? 'red' : 'green') : 'gray') + '">' + (k ? PM_RATE[k] + '%' : '—') + '</span>' +
          '<span class="prm-b-bm">' + (k ? '≥ ' + f[2] + '%' : '') + '</span></div>';
      }).join('');
  };
  var PM_ALL = ['m1-hd', 'm1-va', 'm1-ac', 'm1-vt', 'm1-at', 'm1-ns', 'm1-crit', 'm1-fun', 'm1-leak', 'm1-ret', 'm1-rs', 'm1-cm', 'm1-sum', 'm1-moral']
    .concat(keys('m1-in', 3));
  var pmRet = function (a, n) {
    range(2).forEach(function (i) { cls(a, 'm1-cv' + i + ' m1-cl' + i, 'prm-b-on', i < n); });
  };
  var pmTree = function (a, on) { range(3).forEach(function (k) { if (on) a.draw(pid('m1-w' + k)); else a.rm(pid('m1-w' + k), 'drawn'); }); };
  S.push({
    level: 'adv', id: 'product-metrics', title: 'プロダクト指標（ノーススター、ファネル、リテンション）', pillar: '評価指標', file: 'metrics.md',
    tag: '<b>ノーススター</b>を 1 つ選び、それを動かすインプットを決め、ファネルの<b>漏れ</b>を見つけ、リテンションが<b>平らになる</b>かを確かめます。',
    code: pmCode.join('\n'),
    html: LL.svg(range(3).map(function (k) {
      return LL.wire(P + 'm1-w' + k, 'M 400 196 L ' + (140 + k * 260) + ' 252', {});
    }).join('')) +
      I('m1-hd', 40, 14, '', { w: 560, cls: 'prm-b-strip blue hidden' }) +
      I('m1-va', 60, 78, '<div class="prm-b-k">累計登録数</div><div class="prm-b-big">' + fmt(PM_SIGN[4]) + '</div>' +
        '<div class="prm-b-sub"><span class="prm-b-up">▲ ' + PM_SIGN_CH + '%</span> 今週（毎週増加）</div>' + spark(PM_SIGN, 296, 110), { w: 320, h: 230, cls: 'card gray prm-b-kpi hidden' }) +
      I('m1-ac', 420, 78, '<div class="prm-b-k">毎週アクティブに計画を立てるチーム数</div><div class="prm-b-big">' + fmt(PM_WAT[4]) + '</div>' +
        '<div class="prm-b-sub"><span class="prm-b-dn">▼ ' + Math.abs(PM_WAT_CH) + '%</span> 今週（4 週連続で減少）</div>' + spark(PM_WAT, 296, 110), { w: 320, h: 230, cls: 'card blue prm-b-kpi hidden' }) +
      I('m1-vt', 60, 324, '✗ バニティ：見栄えは良いが、何も決められない', { w: 320, cls: 'prm-b-tag red hidden' }) +
      I('m1-at', 420, 324, '✓ アクショナブル：下がりうるので警告になる', { w: 320, cls: 'prm-b-tag green hidden' }) +
      I('m1-ns', 220, 72, '<div class="prm-b-k">★ ノーススター</div><div class="prm-b-big">' + fmt(PM_WAT[4]) + '</div>' +
        '<div class="prm-b-sub">毎週アクティブに計画を立てるチーム数 · その週に計画を 3 回以上更新したチーム</div>', { w: 360, h: 124, cls: 'card blue prm-b-ns hidden' }) +
      I('m1-crit', 40, 232, '<span class="chip green">✓ ユーザーが得る価値を反映</span><span class="chip green">✓ 売上につながる</span>' +
        '<span class="chip green">✓ 数週間で動く</span><span class="chip green">✓ チームが影響を与えられる</span>', { w: 720, cls: 'prm-b-row hidden' }) +
      PM_IN.map(function (m, k) {
        return I('m1-in' + k, 30 + k * 260, 252, '<div class="prm-b-k">インプット指標 ' + (k + 1) + '</div><div class="prm-b-big">' + m[1] + '</div><div class="prm-b-sub">' + m[0] + '</div>',
          { w: 220, h: 112, cls: 'card ' + m[2] + ' prm-b-in hidden' });
      }).join('') +
      I('m1-fun', 30, 62, funHtml(), { w: 740, cls: 'card gray prm-b-fun hidden' }) +
      I('m1-leak', 70, 340, '漏れ：チームメイトを招待するのは 40%、ベンチマークは 55% 以上 → アイデア：最初の計画の中で招待する', { w: 660, cls: 'prm-b-tag red hidden' }) +
      I('m1-ret', 24, 62, retSvg(), { w: 500, h: 310, cls: 'hidden' }) +
      I('m1-rs', 548, 70, '', { w: 222, cls: 'card gray hidden' }) +
      I('m1-cm', 90, 70, '', { w: 620, cls: 'card amber hidden' }) +
      I('m1-sum', 40, 300, '<span class="chip blue">★ ノーススターは 1 つ</span><span class="chip green">チームが担うインプット 3 つ</span>' +
        '<span class="chip red">ファネル → 最大の漏れ</span><span class="chip purple">リテンションは平らになるか？</span><span class="chip amber">+ カウンターメトリック</span>', { w: 720, cls: 'prm-b-row hidden' }) +
      moral('m1-moral', 'ユーザーが得る価値を測り、それがどこで漏れているかを見つける'),
    steps: [
      { line: pmAt('# バニティ指標とアクショナブル指標', '✗ 累計登録数', '✓ 率'), say: 'PlanPal のダッシュボードでは、登録数がまた増えています。しかし<b>増える一方</b>の累計値は警告になりません。毎週アクティブなチーム数は減っています。', run: function (a) {
        txt(a, 'm1-hd', '<b>新しい</b>ことを教えてくれる数字はどれでしょうか？');
        paint(a, PM_ALL, 'm1-hd m1-va m1-ac m1-vt m1-at');
      }, wait: 3800 },
      { line: pmAt('# ノーススターメトリック', '数字を 1 つ', 'PlanPal：', '- 数週間で動き'), say: '<b>ノーススター</b>は、ユーザーが得る価値を表す 1 つの数字です。PlanPal の場合：毎週実際に一緒に計画を立てているチームの数です。', run: function (a) {
        txt(a, 'm1-hd', 'ノーススター = ユーザーが得る<b>価値</b>を数えたもの');
        pmTree(a, false);
        paint(a, PM_ALL, 'm1-hd m1-ns m1-crit');
      }, wait: 3800 },
      { line: pmAt('# インプット指標', '- 新規チーム', '- 招待率', '- 完了した計画数'), say: 'ノーススターを直接動かせる人はいません。1 つのチームが担当し、今四半期に変えられる<b>インプット指標</b>に分解します。', run: function (a) {
        txt(a, 'm1-hd', 'インプット指標：ノーススターの下にあるレバー');
        pmTree(a, true);
        paint(a, PM_ALL, 'm1-hd m1-ns m1-in0 m1-in1 m1-in2');
      }, wait: 3800 },
      { line: pmAt('# ファネル', 'ステップ率'), say: '新規チームを<b>ファネル</b>に沿って追います。ステップ率は、各ステップをその前のステップで割ったものです。', run: function (a) {
        pmTree(a, false);
        a.rm(pid(keys('m1-f', 5)), 'prm-b-leak');
        paint(a, PM_ALL, 'm1-fun');
      }, wait: 3800 },
      { line: pmAt('- 各ステップを', '- 影響を与えられる最大の漏れ'), say: 'Web サイトのステップが最も低く見えますが、そこでは 24% が普通です。ベンチマークと比べると、本当の漏れは<b>招待</b>のステップです。', run: function (a) {
        a.rm(pid(keys('m1-f', 5)), 'prm-b-leak'); a.add(pid('m1-f' + PM_LEAK_K), 'prm-b-leak');
        paint(a, PM_ALL, 'm1-fun m1-leak');
      }, wait: 4200 },
      { line: pmAt('# リテンション', '- コホート =', '- ゼロへ向かう曲線'), say: '次は<b>リテンション</b>です：3 月に始めたチームのうち、毎月何チームがアクティブなままでしょうか？この曲線はゼロに向かって下がっていきます。', run: function (a) {
        pmRet(a, 1);
        txt(a, 'm1-rs', '<div class="hd">コホートで見る</div><div class="prm-b-li red">3 月：<b>' + PM_RET[0].v[8] + '%</b>（8 か月後に残存）</div>' +
          '<div class="prm-b-li">穴の空いたバケツ：成長で永遠に補充し続けなければなりません。</div>');
        paint(a, PM_ALL, 'm1-ret m1-rs');
      }, wait: 3800 },
      { line: pmAt('- 平らな尾'), say: '新しいオンボーディングの後、6 月コホートは約 3 分の 1 で<b>平らに</b>なります。平らな尾は、中核のチームが価値を得続けていることを意味します。', run: function (a) {
        pmRet(a, 2);
        txt(a, 'm1-rs', '<div class="hd">コホートで見る</div><div class="prm-b-li red">3 月：<b>' + PM_RET[0].v[8] + '%</b>（8 か月後）</div>' +
          '<div class="prm-b-li green">6 月：<b>' + PM_RET[1].v[8] + '%</b>（5 か月目から横ばい）</div>' +
          '<div class="prm-b-li">全体を混ぜた平均ではなく、コホートを比べましょう。</div>');
        paint(a, PM_ALL, 'm1-ret m1-rs');
      }, wait: 4000 },
      { line: pmAt('# カウンターメトリック', '- サポートチケット'), say: 'どんな数字も間違った方向に押し上げられます。ノーススターを、その害を捉える<b>カウンターメトリック</b>と組み合わせましょう。', run: function (a) {
        txt(a, 'm1-cm', '<div class="hd">招待を押し上げる…そしてその代償を見る</div>' +
          '<div class="prm-b-li blue">★ 毎日のリマインダーメールで招待率が <b>38% → 47%</b></div>' +
          '<div class="prm-b-li prm-b-no">カウンター：メールの配信停止 <b>1.1% → 3.9%</b></div>' +
          '<div class="prm-b-li prm-b-warn">カウンター：100 チームあたりのサポートチケット <b>2.0 → 2.1</b></div>' +
          '<div class="prm-b-li">決定：計画内の招待は残し、毎日のメールはやめる。</div>' +
          '<div class="prm-b-fict" style="margin-top:6px">数値はすべて架空</div>');
        paint(a, PM_ALL, 'm1-cm');
      }, wait: 4200 },
      { line: pmAt('# ノーススターメトリック', '# カウンターメトリック'), say: 'ノーススターを 1 つ、チームが担えるインプット、漏れを見つけるファネル、効果が続くかを確かめるコホート、そして誠実さを保つカウンターメトリック。', run: function (a) {
        txt(a, 'm1-hd', '小さく誠実な<b>指標の体系</b>');
        pmTree(a, true);
        paint(a, PM_ALL, 'm1-hd m1-ns m1-sum m1-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Experiments for PMs ======================= */
  var exCode = [
    '# 意思決定から始める（テストからではなく）',
    '問い：オンボーディングのチェックリストをリリースするか？',
    '',
    '# 仮説を先に書く',
    'もし…すれば、…が上がる。なぜなら…',
    '',
    '# 主要指標は 1 つ、事前に決める',
    '- 7 日以内に最初の計画を作った新規チーム',
    '',
    '# ガードレール：悪化させてはならない',
    '- ページの読み込み時間 · サポートチケット',
    '',
    '# 開始前に実施計画を立てる',
    '- 価値のある最小の改善幅から規模を決める',
    '- 週単位で実施。途中で覗いて早期終了しない',
    '',
    '# 結果を読む',
    '- 「勝った」だけでなく、改善幅とその範囲',
    '- 次にすべてのガードレールを確認する',
    '',
    '# 事前に合意した表で決める',
    'リリース · 改善 · 中止',
    '',
    '# 落とし穴',
    '✗ セグメント漁り：勝ちが出るまで切り分ける',
    '✗ 新奇性効果：1 週目の改善はよく消える'
  ];
  var exAt = finder('experiments-pm', exCode);
  /* plan: base rate, smallest lift worth it, 95% confidence and 80% power (z values) */
  var EX_P = 0.33, EX_MDE = 0.03, EX_ZA = 1.96, EX_ZB = 0.84;
  var EX_N = Math.ceil(Math.pow(EX_ZA + EX_ZB, 2) * (EX_P * (1 - EX_P) + (EX_P + EX_MDE) * (1 - EX_P - EX_MDE)) / (EX_MDE * EX_MDE));
  if (EX_N < 3800 || EX_N > 4000) throw new Error('experiments-pm: sample size ' + EX_N);
  var EX_PER = 4000;   /* teams per group actually used (rounded up) */
  /* results (fictional) */
  var EX_C = 1320, EX_V = 1440;
  var ex_pc = EX_C / EX_PER, ex_pv = EX_V / EX_PER;
  var EX_LIFT = Math.round(1000 * (ex_pv - ex_pc)) / 10;
  var ex_se = Math.sqrt(ex_pc * (1 - ex_pc) / EX_PER + ex_pv * (1 - ex_pv) / EX_PER);
  var EX_LO = Math.round(1000 * (ex_pv - ex_pc - EX_ZA * ex_se)) / 10, EX_HI = Math.round(1000 * (ex_pv - ex_pc + EX_ZA * ex_se)) / 10;
  if (EX_LIFT !== 3 || EX_LO !== 0.9 || EX_HI !== 5.1) throw new Error('experiments-pm: result data');
  /* guardrails: [name, control, variant, unit, allowed worsening, kind 'abs' | 'rel'] */
  var EX_GR = [['ページの読み込み時間（p75）', 1.8, 2.6, ' s', 0.3, 'abs'], ['サポートチケット / 1,000 チーム', 12.0, 12.4, '', 0.10, 'rel']];
  var EX_GR_OK = EX_GR.map(function (g) { return g[5] === 'abs' ? g[2] - g[1] <= g[4] + 1e-9 : (g[2] - g[1]) / g[1] <= g[4] + 1e-9; });
  if (EX_GR_OK.join() !== 'false,true') throw new Error('experiments-pm: guardrail data');
  /* decision table row: 0 ship, 1 iterate, 2 stop */
  var EX_ROW = EX_LO > 0 ? (EX_GR_OK.every(Boolean) ? 0 : 1) : 2;
  if (EX_ROW !== 1) throw new Error('experiments-pm: decision');
  /* traps: 20 segments at a 5% false-positive rate */
  var EX_SEG = 20, EX_FP = Math.round(100 * (1 - Math.pow(0.95, EX_SEG)));
  if (EX_FP !== 64) throw new Error('experiments-pm: segments');
  var EX_NOV = [6.1, 2.4];   /* lift in week 1 and week 2 of a different, older test (pts) */

  var exBrief = function (n) {
    var rows = [
      ['主要指標', '7 日以内に最初の計画を作った新規チーム · 現在 ' + Math.round(EX_P * 100) + '%', 'blue'],
      ['ガードレール', 'ページの読み込み ≤ +0.3 秒 · サポートチケット ≤ +10%', 'amber'],
      ['価値の基準', '重視する最小の改善幅：+' + EX_MDE * 100 + ' ポイント', 'purple'],
      ['サンプル', '≈ ' + fmt(EX_N) + ' → ' + fmt(EX_PER) + ' チーム（各グループの新規）', 'purple'],
      ['ラン', '14 日 = 2 週間ちょうど、開始前に決定', 'purple']
    ];
    return '<div class="hd">実験概要 · オンボーディングのチェックリスト</div>' + rows.slice(0, n).map(function (r) {
      return '<div class="prm-b-li ' + r[2] + '"><b>' + r[0] + ':</b> ' + r[1] + '</div>';
    }).join('');
  };
  var dots = function (c) { return '<div class="prm-b-dots ' + c + '">' + range(30).map(function () { return '<i></i>'; }).join('') + '</div>'; };
  var lineSvg = function () {
    /* number line −2 … +7 points */
    var x = function (v) { return Math.round(30 + (v + 2) * 48); };
    var g = '<path class="prm-b-ax" d="M30 40 H462"/>';
    [-2, 0, 2, 4, 6].forEach(function (v) { g += '<path class="prm-b-ax" d="M' + x(v) + ' 35 V45"/><text x="' + x(v) + '" y="62" text-anchor="middle">' + (v > 0 ? '+' : '') + v + '</text>'; });
    g += '<path class="prm-b-gr" d="M' + x(0) + ' 8 V48" style="stroke-dasharray:4 3"/>';
    g += '<path class="prm-b-sv-green" d="M' + x(EX_LO) + ' 24 H' + x(EX_HI) + '" style="stroke-width:8;stroke-linecap:round;opacity:.55"/>';
    g += '<circle class="prm-b-sv-green" cx="' + x(EX_LIFT) + '" cy="24" r="7"/>';
    g += '<text class="prm-b-lb prm-b-sv-green" x="' + x(EX_LIFT) + '" y="12" text-anchor="middle">+' + EX_LIFT.toFixed(1) + ' pts (' + '+' + EX_LO + ' 〜 +' + EX_HI + ')</text>';
    return '<svg class="prm-b-chart" width="480" height="70" viewBox="0 0 480 70" aria-hidden="true">' + g + '</svg>';
  };
  var EX_ALL = ['m2-hd', 'm2-mina', 'm2-leo', 'm2-bm', 'm2-mock', 'm2-hyp', 'm2-bad', 'm2-brief', 'm2-split', 'm2-cal',
    'm2-res', 'm2-gr', 'm2-dec', 'm2-bd', 'm2-t1', 'm2-t2', 'm2-moral'];
  var exDec = function (hi) {
    var rows = [['主要指標で勝ち、ガードレールはすべて OK', 'リリース', 'green'], ['主要指標で勝ち、ガードレールが 1 つ違反', '改善：修正して再テスト', 'amber'], ['明確な勝ちなし', '中止し、学びを残す', 'gray']];
    return '<div class="hd">意思決定表 · テスト前に合意</div><table class="prm-b-tbl"><tr><th>もし…</th><th>ならば…</th></tr>' +
      rows.map(function (r, k) { return '<tr class="' + (k === hi ? 'prm-b-hi ' + r[2] : '') + '"><td>' + r[0] + '</td><td><b>' + r[1] + '</b></td></tr>'; }).join('') + '</table>';
  };
  S.push({
    level: 'adv', id: 'experiments-pm', title: 'PM のための実験', pillar: '実験', file: 'experiment-brief.md',
    tag: 'テストは<b>意思決定</b>のためにあります：仮説、主要指標 1 つ、ガードレール、固定した計画、そしてデータを見る<b>前</b>に書く意思決定表。',
    code: exCode.join('\n'),
    html: I('m2-hd', 40, 14, '', { w: 560, cls: 'prm-b-strip purple hidden' }) +
      fig('m2-mina', 70, 262, 'Mina', 'プロダクトマネージャー', 'blue') +
      fig('m2-leo', 210, 262, 'Leo', 'デザイナー', 'purple') +
      bub('m2-bm', 40, 150, 340, 'bl', 'blue') +
      I('m2-mock', 480, 70, '<div class="hd">PlanPal へようこそ 👋</div>' +
        '<div class="prm-b-li green">✓ ① 最初の計画を作る</div><div class="prm-b-li">② チームメイトを招待する</div><div class="prm-b-li">③ 週次レビューを設定する</div>' +
        '<div class="prm-b-sub" style="margin-top:10px">新機能：新規チーム向けの 3 ステップのチェックリスト</div>', { w: 270, h: 250, cls: 'prm-b-mock hidden' }) +
      I('m2-hyp', 40, 66, '<div class="hd">仮説</div>' +
        '<div class="prm-b-hr"><b>もし</b><span>新規チームに 3 ステップのチェックリストを見せれば、</span></div>' +
        '<div class="prm-b-hr"><b>ならば</b><span>7 日以内に最初の計画を作るチームが増える。</span></div>' +
        '<div class="prm-b-hr"><b>なぜなら</b><span>インタビューで、新規チームは最初に何をすればよいかわからないとわかったから。</span></div>', { w: 720, cls: 'card purple prm-b-hyp hidden' }) +
      I('m2-bad', 140, 270, '✗「試してみて、どうなるか見てみよう」は仮説ではない', { w: 520, cls: 'prm-b-tag red hidden' }) +
      I('m2-brief', 30, 62, '', { w: 460, cls: 'card gray hidden' }) +
      I('m2-split', 512, 62, '<div class="hd">ランダムに 50 / 50 で分割</div><div class="prm-b-k">A · 対照群</div>' + dots('gray') +
        '<div class="prm-b-k">B · チェックリスト</div>' + dots('blue'), { w: 258, cls: 'card gray hidden' }) +
      I('m2-cal', 512, 62, '<div class="hd">14 日間、その後に決める</div><div class="prm-b-cal">' + range(14).map(function (k) {
        return '<i class="' + (k === 3 ? 'prm-b-pk' : '') + '">' + (k + 1) + '</i>';
      }).join('') + '</div><div class="prm-b-li prm-b-no" style="margin-top:10px">✗ 4 日目「すごく良さそう！」→ 続ける</div>' +
        '<div class="prm-b-li">平日と週末では行動が違います：週単位で実施しましょう。</div>', { w: 258, cls: 'card gray hidden' }) +
      I('m2-res', 40, 54, '<div class="hd">主要指標 · 7 日以内に最初の計画</div>' +
        '<div class="prm-b-hb gray"><span>A · 対照群</span><span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + (ex_pc * 200) + '%"></span></span><span class="prm-b-v">' + (ex_pc * 100).toFixed(1) + '%</span></div>' +
        '<div class="prm-b-hb blue"><span>B · チェックリスト</span><span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + (ex_pv * 200) + '%"></span></span><span class="prm-b-v">' + (ex_pv * 100).toFixed(1) + '%</span></div>' +
        '<div style="display:flex;align-items:center;gap:14px;margin-top:6px"><span class="prm-b-sub" style="width:200px">改善幅とその 95% の範囲（ポイント）。範囲は 0 より上</span>' + lineSvg() + '</div>', { w: 720, cls: 'card blue hidden' }) +
      I('m2-gr', 40, 262, '<div class="hd">ガードレール</div><table class="prm-b-tbl"><tr><th>指標</th><th class="prm-b-n">A</th><th class="prm-b-n">B</th><th>上限</th><th></th></tr>' +
        EX_GR.map(function (g, k) {
          return '<tr class="' + (EX_GR_OK[k] ? '' : 'prm-b-bad') + '"><td>' + g[0] + '</td><td class="prm-b-n">' + g[1].toFixed(1) + g[3] + '</td><td class="prm-b-n">' + g[2].toFixed(1) + g[3] +
            '</td><td>' + (g[5] === 'abs' ? '≤ +' + g[4] + g[3] : '≤ +' + g[4] * 100 + '%') + '</td><td class="' + (EX_GR_OK[k] ? 'prm-b-ok">✓ OK' : 'prm-b-x">✗ 違反') + '</td></tr>';
        }).join('') + '</table>', { w: 720, cls: 'card amber hidden' }) +
      I('m2-dec', 30, 70, exDec(EX_ROW), { w: 480, cls: 'card gray hidden' }) +
      bub('m2-bd', 540, 150, 236, 'br', 'blue') +
      I('m2-t1', 40, 70, '<div class="hd">セグメント漁り</div><div class="prm-b-seg">' + range(EX_SEG).map(function (k) {
        return '<i class="' + (k === 13 ? 'prm-b-lucky' : '') + '"></i>';
      }).join('') + '</div><div class="prm-b-li">結果を ' + EX_SEG + ' 通りに切り分けると、少なくとも 1 つが偽の「勝ち」になる確率は約 <b>' + EX_FP + '%</b>.</div>' +
        '<div class="prm-b-li">重視するセグメントは 1〜2 個に絞り、テストの<b>前</b>に決めておきます。</div>', { w: 350, cls: 'card amber hidden' }) +
      I('m2-t2', 410, 70, '<div class="hd">新奇性は薄れる</div>' +
        '<div class="prm-b-hb amber"><span>1 週目の改善幅</span><span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + EX_NOV[0] * 14 + '%"></span></span><span class="prm-b-v">+' + EX_NOV[0] + ' pts</span></div>' +
        '<div class="prm-b-hb amber"><span>2 週目の改善幅</span><span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + EX_NOV[1] * 14 + '%"></span></span><span class="prm-b-v">+' + EX_NOV[1] + ' pts</span></div>' +
        '<div class="prm-b-li">新しいものは、新しいというだけでクリックされます。実施期間全体で判断しましょう。</div><div class="prm-b-fict">別のテスト · 架空</div>', { w: 350, cls: 'card amber hidden' }) +
      moral('m2-moral', '結果を見る前に、何があれば考えを変えるかを決めておく'),
    steps: [
      { line: exAt('# 意思決定から始める', '問い：'), say: 'Leo がオンボーディングのチェックリストを設計しました。Mina の本当の問いは<b>意思決定</b>です：PlanPal はこれをすべての新規チームにリリースすべきか？', run: function (a) {
        txt(a, 'm2-bm', 'これをすべての新規チームにリリースすべき？ <small>どんな結果なら考えを変える？</small>');
        mood(a, 'm2-mina m2-leo', 'hap');
        a.move(pid('m2-mina'), 70, 262);
        paint(a, EX_ALL, 'm2-mina m2-leo m2-bm m2-mock');
      }, wait: 3800 },
      { line: exAt('# 仮説を', 'もし'), say: 'まず<b>仮説</b>を書きます：何を変えるか、動くと期待する指標、そしてその理由。理想的にはディスカバリーの根拠に基づきます。', run: function (a) {
        paint(a, EX_ALL, 'm2-hyp m2-bad');
      }, wait: 4000 },
      { line: exAt('# 主要指標は 1 つ', '- 7 日以内に'), say: '開始前に<b>主要指標を 1 つ</b>選びます。チームはランダムに分けられるので、計画上の違いはチェックリストだけです。', run: function (a) {
        txt(a, 'm2-brief', exBrief(1));
        paint(a, EX_ALL, 'm2-brief m2-split');
      }, wait: 3800 },
      { line: exAt('# ガードレール', '- ページの読み込み'), say: '<b>ガードレール</b>とは、主要指標で勝っても悪化してはならない指標です：速度、サポートの負荷、配信停止など。', run: function (a) {
        txt(a, 'm2-brief', exBrief(2));
        paint(a, EX_ALL, 'm2-brief m2-split');
      }, wait: 3800 },
      { line: exAt('# 開始前に実施計画', '- 価値のある最小の改善幅', '- 週単位で'), say: '<b>リリースする価値のある最小の改善幅</b>（+3 ポイント）からテストの規模を決めます：1 グループ約 4,000 チーム、2 週間ちょうど。その後は途中で覗きません。', run: function (a) {
        txt(a, 'm2-brief', exBrief(5));
        paint(a, EX_ALL, 'm2-brief m2-cal');
      }, wait: 4400 },
      { line: exAt('# 結果を読む', '- 「勝った」だけでなく'), say: '結果：33.0% → 36.0%、<b>+3.0 ポイント</b>の改善です。95% の範囲は +0.9 〜 +5.1 で 0 より上にあるので、おそらく本物です。', run: function (a) {
        paint(a, EX_ALL, 'm2-res');
      }, wait: 4200 },
      { line: exAt('- 次にすべてのガードレールを確認する'), say: 'しかしガードレールが 1 つ破られました：チェックリストで最初の画面が <b>0.8 秒遅く</b>なり、上限の +0.3 秒を大きく超えています。チケットは問題ありません。', run: function (a) {
        paint(a, EX_ALL, 'm2-res m2-gr');
      }, wait: 4200 },
      { line: exAt('# 事前に合意した表で', 'リリース · 改善'), say: '表は事前に合意していたので、今さら誰も揉めません：ガードレール違反のある勝ちは<b>改善</b>を意味します。速度を直して再テストします。', run: function (a) {
        txt(a, 'm2-bd', 'ページの後にチェックリストを読み込み、速度について 1 週間の再テストを行う。 <small>「良い」の意味で議論にならない。</small>');
        mood(a, 'm2-mina', 'hap');
        paint(a, EX_ALL, 'm2-dec m2-mina m2-bd');
        a.move(pid('m2-mina'), 640, 262);
      }, wait: 4200 },
      { line: exAt('# 落とし穴', '✗ セグメント漁り', '✗ 新奇性'), say: '2 つの落とし穴：どこかのセグメントが「勝つ」まで結果を切り分けること（20 通りに切ると、偶然の勝ちが出る確率は約 64%）、そして薄れていく<b>新奇性</b>による改善です。', run: function (a) {
        a.move(pid('m2-mina'), 70, 262);
        paint(a, EX_ALL, 'm2-t1 m2-t2 m2-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Pricing & packaging ======================= */
  var prCode = [
    '# 価格は 3 つのアンカーの間にある',
    '提供コスト < 価格 < 顧客にとっての価値',
    '- 代替手段が「妥当な価格」の感覚を決める',
    '',
    '# 価値指標を選ぶ',
    '価値とともに増える単位に課金する',
    '- PlanPal：月あたりのアクティブメンバー数',
    '',
    '# パッケージング：Good · Better · Best',
    '- フリー：小さなチームで試す',
    '- チーム：中核のプロダクト',
    '- ビジネス：統制、管理機能、規模',
    '',
    '# フェンス：上位プランに移る理由',
    '- 上限と、あるセグメントだけが必要とする機能',
    '',
    '# 売上を計算する',
    'MRR = アカウント数 × メンバー数 × 価格',
    '- 損益分岐チャーン率（値上げ時）',
    '',
    '# 価格は慎重に変える',
    '- 新規顧客から先に。旧価格はしばらく据え置く',
    '- 早めに伝え、理由を説明する'
  ];
  var prAt = finder('pricing-packaging', prCode);
  /* anchors, $ per active member per month (fictional) */
  var PR_A = [['提供コスト', 1.5, 'gray'], ['代替手段', 6, 'amber'], ['顧客にとっての価値', 30, 'green']];
  var PR_ZONE = [6, 15];   /* a fair price zone: from the alternative to half the value */
  if (!(PR_A[0][1] < PR_ZONE[0] && PR_ZONE[1] <= PR_A[2][1] / 2)) throw new Error('pricing-packaging: anchors');
  /* value metric options: [name, grows with value, easy to predict, fair to small teams] */
  var PR_VM = [['企業ごとの定額', 0, 1, 0], ['シート単位（招待したユーザー全員）', 1, 1, 0], ['アクティブメンバー単位', 1, 1, 1], ['作成した計画ごと', 1, 0, 0]];
  var PR_VS = PR_VM.map(function (r) { return r[1] + r[2] + r[3]; });
  var PR_BEST = PR_VS.indexOf(Math.max.apply(null, PR_VS));
  if (PR_BEST !== 2 || PR_VS.filter(function (s) { return s === 3; }).length !== 1) throw new Error('pricing-packaging: value metric');
  /* tiers: [name, price, unit, features[], fence index list, persona, tone] */
  var PR_T = [
    ['フリー', 0, '最大 5 メンバー', ['最大 5 メンバー', '3 プロジェクト', '30 日分の履歴'], [0, 1], 'Kai · 4 人のデザインスタジオ', 'gray'],
    ['チーム', 8, 'アクティブメンバーあたり / 月', ['プロジェクト無制限', '全履歴', 'カレンダーとチャットの連携'], [], 'Noor · 25 人の代理店', 'blue'],
    ['ビジネス', 15, 'アクティブメンバーあたり / 月', ['チームプランの全機能', 'シングルサインオン、管理者ロール', '監査ログ、優先サポート'], [1, 2], 'Ines · 300 人規模の企業の業務担当', 'purple']
  ];
  /* customer mix: [tier index, paying accounts, avg active members] */
  var PR_MIX = [[1, 800, 5], [2, 60, 20]];
  var PR_MRR = PR_MIX.map(function (m) { return m[1] * m[2] * PR_T[m[0]][1]; });
  var PR_TOT = sum(PR_MRR), PR_ACC = sum(PR_MIX.map(function (m) { return m[1]; }));
  var PR_ARPA = Math.round(PR_TOT / PR_ACC);
  if (PR_MRR.join() !== '32000,18000' || PR_TOT !== 50000 || PR_ARPA !== 58) throw new Error('pricing-packaging: revenue');
  /* price rise on Team: $8 → $10 */
  var PR_NEW = 10, PR_LOSS = 0.10;
  var PR_ALL_STAY = PR_MIX[0][1] * PR_MIX[0][2] * PR_NEW;
  var PR_SOME_LEAVE = Math.round(PR_MIX[0][1] * (1 - PR_LOSS)) * PR_MIX[0][2] * PR_NEW;
  var PR_BE = Math.round(100 * (1 - PR_T[1][1] / PR_NEW));
  if (PR_ALL_STAY !== 40000 || PR_SOME_LEAVE !== 36000 || PR_BE !== 20) throw new Error('pricing-packaging: price rise');

  var lineHtml = function () {
    var x = function (v) { return Math.round(40 + v * 20); };   /* $0 … $32 → 40 … 680 */
    var g = '<rect class="prm-b-zone" x="' + x(PR_ZONE[0]) + '" y="40" width="' + (x(PR_ZONE[1]) - x(PR_ZONE[0])) + '" height="44" rx="6"/>';
    g += '<text class="prm-b-lb prm-b-sv-green" x="' + ((x(PR_ZONE[0]) + x(PR_ZONE[1])) / 2) + '" y="32" text-anchor="middle">適正価格帯 $' + PR_ZONE[0] + '–$' + PR_ZONE[1] + '</text>';
    g += '<path class="prm-b-ax" d="M40 62 H680"/>';
    [0, 5, 10, 15, 20, 25, 30].forEach(function (v) { g += '<path class="prm-b-ax" d="M' + x(v) + ' 57 V67"/><text x="' + x(v) + '" y="104" text-anchor="middle">$' + v + '</text>'; });
    PR_A.forEach(function (p, k) {
      g += '<circle class="prm-b-sv-' + p[2] + '" cx="' + x(p[1]) + '" cy="62" r="9"/>' +
        '<text class="prm-b-lb prm-b-sv-' + p[2] + '" x="' + x(p[1]) + '" y="' + (k === 1 ? 134 : 134) + '" text-anchor="middle">' + p[0] + '</text>' +
        '<text x="' + x(p[1]) + '" y="150" text-anchor="middle">$' + p[1] + '</text>';
    });
    return '<svg class="prm-b-chart" width="720" height="160" viewBox="0 0 720 160" aria-hidden="true">' + g + '</svg>';
  };
  var tierHtml = function (t, fences) {
    return '<div class="prm-b-k">' + t[0] + '</div><div class="prm-b-big">$' + t[1] + '</div><div class="prm-b-sub">' + t[2] + '</div>' +
      t[3].map(function (f, k) { return '<div class="prm-b-li' + (fences && t[4].indexOf(k) >= 0 ? ' prm-b-fence' : '') + '">' + f + '</div>'; }).join('');
  };
  var PR_ALL = ['m3-hd', 'm3-line', 'm3-ln', 'm3-vm', 'm3-rev', 'm3-arpa', 'm3-rise', 'm3-tl', 'm3-watch', 'm3-moral']
    .concat(keys('m3-t', 3), keys('m3-p', 3));
  var prTiers = function (a, fences) { PR_T.forEach(function (t, k) { txt(a, 'm3-t' + k, tierHtml(t, fences)); }); };
  S.push({
    level: 'adv', id: 'pricing-packaging', title: '価格設定とパッケージング', pillar: '価格設定', file: 'pricing.md',
    tag: '<b>コスト</b>と<b>価値</b>の間で価格を決め、価値指標に課金し、明確な<b>フェンス</b>のある Good–Better–Best でパッケージ化し、変更する前に計算します。',
    code: prCode.join('\n'),
    html: I('m3-hd', 40, 14, '', { w: 560, cls: 'prm-b-strip green hidden' }) +
      I('m3-line', 40, 92, lineHtml(), { w: 720, h: 160, cls: 'hidden' }) +
      I('m3-ln', 50, 282, '架空の数値 · アクティブメンバー 1 人あたり月額 $ · 価値 = 節約した時間 × 時間あたりのコスト', { w: 700, cls: 'prm-b-tag gray hidden' }) +
      I('m3-vm', 40, 66, '<div class="hd">価格はどの単位に連動させるべきか？</div><table class="prm-b-tbl"><tr><th>価値指標</th><th>価値とともに増える</th><th>予測しやすい</th><th>小さなチームに公平</th><th class="prm-b-n">スコア</th></tr>' +
        PR_VM.map(function (r, k) {
          var m = function (v) { return v ? '<span class="prm-b-ok">✓</span>' : '<span class="prm-b-x">✗</span>'; };
          return '<tr class="' + (k === PR_BEST ? 'prm-b-hi green' : '') + '"><td>' + r[0] + '</td><td>' + m(r[1]) + '</td><td>' + m(r[2]) + '</td><td>' + m(r[3]) + '</td><td class="prm-b-n">' + PR_VS[k] + ' / 3</td></tr>';
        }).join('') + '</table><div class="prm-b-sub" style="margin-top:8px">アクティブメンバー：成長して PlanPal をよく使うチームほど多く払い、使われていないシートには費用がかかりません。</div>', { w: 720, cls: 'card gray hidden' }) +
      PR_T.map(function (t, k) {
        return I('m3-t' + k, 40 + k * 250, 58, tierHtml(t, false), { w: 220, h: 200, cls: 'card ' + t[6] + ' prm-b-tier hidden' }) +
          I('m3-p' + k, 40 + k * 250, 272, t[5], { w: 220, cls: 'prm-b-tag ' + t[6] + ' hidden' });
      }).join('') +
      I('m3-rev', 40, 66, '<div class="hd">月間経常収益（MRR）</div><table class="prm-b-tbl"><tr><th>プラン</th><th class="prm-b-n">アカウント</th><th class="prm-b-n">メンバー</th><th class="prm-b-n">価格</th><th class="prm-b-n">MRR</th></tr>' +
        '<tr><td>フリー</td><td class="prm-b-n">3,000</td><td class="prm-b-n">≤ 5</td><td class="prm-b-n">$0</td><td class="prm-b-n">$0</td></tr>' +
        PR_MIX.map(function (m, k) {
          return '<tr><td>' + PR_T[m[0]][0] + '</td><td class="prm-b-n">' + fmt(m[1]) + '</td><td class="prm-b-n">' + m[2] + '</td><td class="prm-b-n">$' + PR_T[m[0]][1] + '</td><td class="prm-b-n">$' + fmt(PR_MRR[k]) + '</td></tr>';
        }).join('') + '<tr class="prm-b-tot"><td>合計</td><td class="prm-b-n">' + fmt(PR_ACC) + ' 件（有料）</td><td></td><td></td><td class="prm-b-n">$' + fmt(PR_TOT) + '</td></tr></table>', { w: 470, cls: 'card blue hidden' }) +
      I('m3-arpa', 534, 66, '<div class="prm-b-k">ARPA</div><div class="prm-b-big">$' + PR_ARPA + '</div><div class="prm-b-sub">有料アカウントあたりの平均売上 = $' + fmt(PR_TOT) + ' ÷ ' + PR_ACC + '</div>' +
        '<div class="prm-b-li" style="margin-top:8px">ビジネスは有料アカウントの ' + Math.round(100 * PR_MIX[1][1] / PR_ACC) + '% ですが、MRR の ' + Math.round(100 * PR_MRR[1] / PR_TOT) + '% を占めます。</div>', { w: 226, cls: 'card purple hidden' }) +
      I('m3-rise', 40, 66, '<div class="hd">チームプランを $' + PR_T[1][1] + ' から $' + PR_NEW + 'に値上げ？（800 アカウント × 5 メンバー）</div>' +
        [['現在 · $' + PR_T[1][1], PR_MRR[0], 'gray'], ['$' + PR_NEW + '、誰も離脱しない', PR_ALL_STAY, 'green'], ['$' + PR_NEW + '、10% が離脱', PR_SOME_LEAVE, 'blue']].map(function (r) {
          return '<div class="prm-b-hb ' + r[2] + '"><span>' + r[0] + '</span><span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + (r[1] / 420) + '%"></span></span><span class="prm-b-v">$' + fmt(r[1]) + '</span></div>';
        }).join('') +
        '<div class="prm-b-li amber" style="margin-top:10px"><b>損益分岐点：</b>売上が下がるのは、チームプランのアカウントのうち 1 − ' + PR_T[1][1] + '/' + PR_NEW + ' = <b>' + PR_BE + '%</b> を超えて離脱した場合だけです。</div>' +
        '<div class="prm-b-li">リスクは離脱だけではありません：新規登録の減少や、長年の顧客の怒りも考慮します。</div>', { w: 720, cls: 'card gray hidden' }) +
      I('m3-tl', 40, 70, '<div class="hd">新価格の展開</div><div class="prm-b-tl">' +
        '<div class="blue"><b>0 日目</b>新規顧客に新価格を表示</div>' +
        '<div class="purple"><b>0 日目</b>既存顧客にメール：何が、いつ、なぜ変わるか</div>' +
        '<div class="amber"><b>60 日目</b>既存顧客が移行、または 6 か月間は旧価格を維持</div>' +
        '<div class="green"><b>90 日目</b>レビュー：コンバージョン、ダウングレード、解約、受注率</div></div>', { w: 720, cls: 'card gray hidden' }) +
      I('m3-watch', 140, 262, 'おとり（デコイ）プランとアンカリングは行動トラックで扱います', { w: 520, cls: 'prm-b-tag gray hidden' }) +
      moral('m3-moral', '価格は価値に従う。各顧客が自分のプランを見つけられるようにパッケージ化する'),
    steps: [
      { line: prAt('# 価格は', '提供コスト', '- 代替手段'), say: '価格は 3 つのアンカーの間にあります：提供<b>コスト</b>（下限）、<b>代替手段</b>（妥当だと感じる水準）、顧客にとっての<b>価値</b>（上限）です。', run: function (a) {
        txt(a, 'm3-hd', '下限、妥当さ、上限');
        paint(a, PR_ALL, 'm3-hd m3-line m3-ln');
      }, wait: 4200 },
      { line: prAt('# 価値指標を選ぶ', '価値とともに増える単位', '- PlanPal：'), say: '次は<b>価値指標</b>です：価格が連動する単位のことです。価値とともに増え、予測しやすく、小さなチームにも公平であるべきです。', run: function (a) {
        paint(a, PR_ALL, 'm3-vm');
      }, wait: 4200 },
      { line: prAt('# パッケージ', '- フリー：', '- チーム：', '- ビジネス：'), say: '<b>パッケージング</b>は機能をプランにまとめることです。Good–Better–Best：試すためのフリー、中核のプロダクトのチーム、統制と規模のためのビジネス。', run: function (a) {
        prTiers(a, false);
        paint(a, PR_ALL, 'm3-t0 m3-t1 m3-t2');
      }, wait: 4000 },
      { line: prAt('# フェンス', '- 上限と'), say: '<b>フェンス</b>が上位プランへの移行を促します：フリーは 5 メンバーまで。ビジネスには、シングルサインオンや監査ログなど大企業だけが必要とするものを入れます。', run: function (a) {
        prTiers(a, true);
        paint(a, PR_ALL, 'm3-t0 m3-t1 m3-t2 m3-p0 m3-p1 m3-p2');
      }, wait: 4400 },
      { line: prAt('# 売上を計算する', 'MRR ='), say: '計算してみましょう：チームプラン 800 アカウントとビジネスプラン 60 アカウントで、月 <b>$50,000</b> です。ビジネスは数は少なくても売上は大きいのです。', run: function (a) {
        paint(a, PR_ALL, 'm3-rev m3-arpa');
      }, wait: 4200 },
      { line: prAt('- 損益分岐チャーン率'), say: 'チームプランを $10 に値上げしたら？10% が離脱しても、売上は $36,000 に増えます。売上が下がるのは <b>20%</b> を超えて離脱した場合だけです。これが損益分岐チャーン率です。', run: function (a) {
        paint(a, PR_ALL, 'm3-rise');
      }, wait: 4400 },
      { line: prAt('# 価格は慎重に変える', '- 新規顧客から先に', '- 早めに伝え'), say: '価格は慎重に変えましょう：新規顧客から先に、早めに誠実に告知し、既存顧客には猶予期間を設けることもよくあります。', run: function (a) {
        paint(a, PR_ALL, 'm3-tl m3-watch');
      }, wait: 4200 },
      { line: prAt('# 価値指標を選ぶ', '# パッケージ', '# フェンス'), say: '価格設定は、最後に数字を選ぶことではなくプロダクトの意思決定です。価値指標、プラン、フェンスが、誰が買い、どう成長するかを形づくります。', run: function (a) {
        txt(a, 'm3-hd', '価値指標 · プラン · フェンス · 計算');
        prTiers(a, true);
        paint(a, PR_ALL, 'm3-hd m3-t0 m3-t1 m3-t2 m3-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'product-metrics': {
      facts: [
        ['ノーススターメトリック', '顧客が得る価値を数え、売上の先行指標になりやすい 1 つの数字。チームはこれをいくつかのインプット指標と組み合わせる'],
        ['インプット指標', 'ノーススターの下にあるレバー（アクティベーション、利用の深さ、頻度）で、1 つのチームが四半期で動かせるもの'],
        ['活性化関数', '新規ユーザーが初めて本当の価値を得る瞬間（ここでは、チームメイトとの最初の計画）。早い段階で投資するのに最適な場所であることが多い'],
        ['コホート', '同じ期間に利用を始めたユーザー。コホートを比べて、プロダクトの変更でリテンションが改善したかを見る'],
        ['平らになる曲線', 'ゼロより上で横ばいになるリテンション曲線は、中核のグループが持続的な価値を得ているよくあるサイン']
      ],
      pitfalls: [
        '決して下がらない累計値（登録数、ダウンロード数）を祝うこと。',
        'チームの誰も影響を与えられないノーススターや、実質的に売上の言い換えでしかないものを選ぶこと。',
        '全ユーザーを混ぜて 1 つのリテンション平均にし、新しいコホートのほうが悪いことを隠してしまうこと。',
        'カウンターメトリックなしに 1 つの指標を押し上げること（招待を増やすためのスパム）。'
      ],
      uses: [
        '自社プロダクトの 1 ページの指標ツリー：ノーススター、3〜4 個のインプット、担当者、カウンターメトリック。',
        'ステップ率を自社の過去データやベンチマークと比べる月次のファネルレビュー。',
        '毎回の四半期レビューに入れるコホート表。最新のコホートを一番下に。'
      ],
      interview: [
        { q: 'チーム向けカレンダーアプリのノーススターをどう選びますか？', a: '数週間で動く、実際に届けた価値の数（例：共有イベントに参加したチームの週あたりの数）を選び、それが売上の先行指標になることを確かめ、インプットに分解し、カウンターメトリックと組み合わせます。' },
        { q: '登録数は 20% 増えたのに、売上は横ばいです。何を見ますか？', a: '登録後のファネル（アクティベーションとステップ率）、新規ユーザーのコホート別リテンション、そして誰が登録しているかの構成です。' }
      ]
    },
    'experiments-pm': {
      facts: [
        ['仮説', '「X を変えれば、指標 Y が上がる。なぜなら Z だから」。Z はディスカバリーの根拠から導く'],
        ['主要指標', 'テストの勝敗を決める唯一の指標。開始前に選ぶ'],
        ['ガードレール指標', '悪化してはならない指標（速度、エラー、サポートの負荷、配信停止、売上）'],
        ['最小検出効果（MDE）', 'リリースする価値のある最小の改善幅。サンプルサイズと実施期間を決める'],
        ['統計', '区間やサンプルサイズの計算方法はデータサイエンスの A/B テスト分析のレッスンで扱う。このレッスンは PM の視点']
      ],
      pitfalls: [
        '良さそうに見えた最初の日にテストを止めること（途中で覗くこと）。',
        'データを見た後で主要指標を変えること。',
        'どれかが「勝つ」まで多くのセグメントを探すこと。',
        '意味がないほど小さな変更をテストすること、またはシンプルな判断で済む場面でテストを行うこと。'
      ],
      uses: [
        'オンボーディング、料金ページのレイアウト、通知のタイミング、レコメンドの変更。',
        'すべての意思決定にテストが必要なわけではありません：トラフィックの少ないプロダクト、後戻りできない決定、明らかな修正は、定性的な根拠と段階的なロールアウトのほうがうまくいくことが多いです。'
      ],
      interview: [
        { q: 'テストは主要指標で勝ったものの、サポートチケットが 15% 増えました。どうしますか？', a: '事前に合意した意思決定表に従います：ガードレール違反は、そのままではリリースしないことを意味します。チケットが増えた理由を見つけて修正し、再テストするか慎重にロールアウトします。' },
        { q: 'ステークホルダーが、結果がとても良さそうなので 3 日目でテストを止めたいと言います。何と答えますか？', a: '初期の結果は大きく揺れます。テストは 2 週間ちょうどで設計しました。早く止めると偽の勝ちの確率が上がります。合意どおり 14 日目に決めましょう。' }
      ]
    },
    'pricing-packaging': {
      facts: [
        ['価値ベースの価格設定', '顧客が得る価値とその代替手段から価格を決める。コストは下限にすぎない'],
        ['価値指標', '課金する単位（シート、アクティブユーザー、利用量、プロジェクト）。顧客が得る価値が増えるほど増えるべき'],
        ['Good–Better–Best', '明確に異なるセグメントを狙った 3 つのプラン。真ん中がデフォルトの選択になることが多い'],
        ['フェンス', 'プランを分ける上限や機能。各セグメントが適切なプランを選べるようにする'],
        ['グランドファザリング（旧価格の据え置き）', '価格変更後も、既存顧客にしばらく旧価格を維持してもらうこと']
      ],
      pitfalls: [
        'コストにマージンを上乗せして価格を決め、取れるはずの価値を取り逃すこと。',
        'プランや機能が多すぎて、違いがわからないこと。',
        '望ましい行動を罰する価値指標（計画ごとの課金は計画を立てることを妨げる）。',
        '告知も説明もない、突然の値上げ。'
      ],
      uses: [
        'ローンチ前に支払意思額について顧客と話す（例：安すぎる、お買い得、高い、高すぎると感じる価格を聞く）。',
        '新価格はまず新規顧客でテストし、請求サイクル 1 回分を通してコンバージョン、ダウングレード、解約を見る。'
      ],
      interview: [
        { q: 'ビジネスプランに何を入れるかを、どう決めますか？', a: '大口顧客だけが必要とし、高く評価する機能（管理、セキュリティ、コンプライアンス、サポート）を見つけ、インタビューと利用データで確かめ、中核の価値は下位のプランに残します。' },
        { q: '価格を $8 から $10 に上げるときの損益分岐チャーン率は？', a: '1 − 8/10 = 20%：売上が下がるのは、影響を受ける顧客の 20% を超えて離脱した場合だけです。' }
      ]
    }
  });
})();
