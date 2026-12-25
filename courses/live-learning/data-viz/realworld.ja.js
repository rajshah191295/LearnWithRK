/* Data Visualization track: Real-world lessons (level 'pro'): a one-screen leadership dashboard, a post-mortem
 * of a chart that misled a decision, and report charts in code for a Japanese client.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (a draw(a, state) helper sets every item), so jumping lands on the
 * same picture as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with tdataviz- (CSS: realworld.css; shared chart pieces in core.css).
 * Uses window.TDV, the chart helpers defined in core.js.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, T = window.TDV;
  var S = [];

  /* ======================= 1. A one-screen dashboard for leaders ======================= */
  (function () {
    var P = 'tdataviz-r1-';
    var WEEK = [462, 466, 471, 459, 463, 461, 458, 458];          /* sales, ¥ million per week */
    var TGT = 475;                                                 /* weekly target */
    var MONTH = T.sum(WEEK.slice(4)), MTGT = 4 * TGT;
    var REG = ['九州', '関西', '関東', '中部', '東北'];
    var OUT = [4.6, 2.5, 2.0, 2.0, 1.5], STORES = [8, 10, 12, 6, 4]; /* stock-out %, stores per region */
    var CHAIN = OUT.reduce(function (t, v, i) { return t + v * STORES[i]; }, 0) / T.sum(STORES);
    T.must(MONTH === 1840 && MTGT === 1900 && (100 * (MONTH / MTGT - 1)).toFixed(1) === '-3.2' && T.sum(STORES) === 40 &&
      CHAIN.toFixed(1) === '2.6' && (100 * (2310 / 2269 - 1)).toFixed(1) === '1.8', 'exec-dashboard');

    var spark = function (vals, lo, hi, tone) {
      var f = T.lin(lo, hi, 24, 2);
      return T.svg(150, 26, T.path('', T.pts(vals.map(function (v, k) { return [4 + k * (142 / (vals.length - 1)), f(v)]; })), 'tdataviz-ln tdataviz-thin ' + tone));
    };
    var KPI = [
      ['売上（月間）', '18.4<small>億円</small>', '▼ 目標比 −3.2%', spark(WEEK, 455, 475, 'tdataviz-ok')],
      ['粗利率', '27.4<small>%</small>', '▲ 前月比 +0.3 pt', spark([26.9, 27.0, 27.2, 27.1, 27.3, 27.2, 27.4, 27.4], 26.8, 27.5, 'tdataviz-ok')],
      ['平均客単価', '¥2,310', '▲ 前月比 +1.8%', spark([2240, 2255, 2262, 2269, 2280, 2291, 2302, 2310], 2230, 2320, 'tdataviz-ok')],
      ['欠品率', '2.6<small>%</small>', '▲ 前月比 +0.9 pt', spark([1.6, 1.7, 1.7, 1.8, 2.0, 2.2, 2.4, 2.6], 1.5, 2.7, 'tdataviz-ok')]
    ];
    var kid = KPI.map(function (k, i) { return P + 'k' + i; });
    var GOOD = ['red', 'green', 'green', 'red'];
    var regSvg = T.txt('', 0, 14, '地域別の欠品率（%）· 全社 2.6%', 'tdataviz-tl') +
      REG.map(function (r, i) {
        var y = 28 + i * 30;
        return T.txt('', 74, y + 15, r, 'tdataviz-tl', 'end') +
          T.rect(P + 'rb' + i, 82, y, OUT[i] * 50, 22, 'tdataviz-bar tdataviz-gx ' + (i ? 'tdataviz-mute' : 'tdataviz-ver'), 3) +
          T.txt('', 88 + OUT[i] * 50, y + 15, OUT[i].toFixed(1), 'tdataviz-tv');
      }).join('') + T.ln('', 82 + CHAIN * 50, 24, 82 + CHAIN * 50, 172, 'tdataviz-dash');
    var tx = function (k) { return 50 + k * 44; }, ty = T.lin(450, 480, 156, 30);
    var trendSvg = T.txt('', 0, 14, '週間売上と目標（百万円）', 'tdataviz-tl') +
      [450, 460, 470, 480].map(function (v) { return T.ln('', 40, ty(v), 370, ty(v), 'tdataviz-gr') + T.txt('', 34, ty(v) + 4, String(v), 'tdataviz-tx', 'end'); }).join('') +
      T.ln('', 40, ty(TGT), 370, ty(TGT), 'tdataviz-dash tdataviz-red') + T.txt('', 370, ty(TGT) - 6, '目標 475', 'tdataviz-tc tdataviz-red', 'end') +
      T.path('', T.pts(WEEK.map(function (v, k) { return [tx(k), ty(v)]; })), 'tdataviz-ln tdataviz-draw tdataviz-ok') +
      WEEK.map(function (v, k) { return T.txt('', tx(k), 172, 'W' + (k + 1), 'tdataviz-tx', 'middle'); }).join('');
    var MESS = ['メーター：売上', 'メーター：粗利', 'メーター：来店者', '3D円グラフ：カテゴリー', '地図：40店舗', '表：40 × 12',
      '時間帯別の来店者', '天気', 'ドーナツ：決済方法', '積み上げ面：18本', 'SNSでの言及', 'スタッフの勤務時間'];
    var mess = '<div class="tdataviz-mess">' + MESS.map(function (m, i) { return '<div class="tdataviz-mt t' + (i % 4) + '">' + m + '</div>'; }).join('') + '</div>';

    var ALL = [P + 'mess', P + 'qs', P + 'reg', P + 'trend', P + 'b1', P + 'b2', P + 'b3', P + 'n', P + 'moral'].concat(kid);
    var paint = T.paint(ALL);
    var draw = function (a, o) {
      var on = [];
      if (o.mess) on.push(P + 'mess');
      if (o.qs) on.push(P + 'qs');
      if (o.kpi) on = on.concat(kid);
      if (o.reg) on.push(P + 'reg');
      if (o.trend) on.push(P + 'trend');
      if (o.badges) on.push(P + 'b1', P + 'b2', P + 'b3');
      if (o.note) on.push(P + 'n');
      if (o.moral) on.push(P + 'moral');
      paint(a, on.join(' '));
      kid.forEach(function (id, i) { T.tone(a, id, o.tone ? GOOD[i] : 'gray'); });
      if (o.note) T.say(a, P + 'n', o.note[0], o.note[1]);
    };

    S.push({
      level: 'pro', id: 'exec-dashboard', title: '経営層向けの1画面ダッシュボード', pillar: 'ダッシュボード', file: 'dashboard.py',
      tag: '経営層向けダッシュボードは1画面で<b>3つの問い</b>に答えます：目標どおりか、問題はどこか、何が変わっているか。それ以外は外します。',
      code: [
        '# Hikari Mart · weekly leadership dashboard (40 stores)',
        'QUESTIONS = ["Are we on target?", "Where is the problem?", "What is changing?"]',
        'week_sales = [462, 466, 471, 459, 463, 461, 458, 458]   # ¥ million',
        'month, target = sum(week_sales[-4:]), 4 * 475          # 1840 vs 1900',
        'def delta(now, ref, points=False):',
        '    return f"{now - ref:+.1f} pt" if points else f"{now / ref - 1:+.1%}"',
        'print(delta(month, target), delta(27.4, 27.1, True))   # -3.2% +0.3 pt',
        'print(delta(2310, 2269), delta(2.6, 1.7, True))        # +1.8% +0.9 pt',
        'BAD = "#D55E00"   # one colour, only for "off target", always with ▲▼',
        'stockout = {"Kyushu": 4.6, "Kansai": 2.5, "Kanto": 2.0, "Chubu": 2.0, "Tohoku": 1.5}',
        'stores   = {"Kyushu": 8, "Kansai": 10, "Kanto": 12, "Chubu": 6, "Tohoku": 4}',
        'chain = sum(stockout[r] * stores[r] for r in stores) / 40   # 2.6',
        'ax.axhline(475, ls="--", color=BAD)   # target line on the trend',
        '# layout: KPIs top-left, "where" below, "trend" beside it'
      ].join('\n'),
      html:
        I(P + 'mess', 16, 16, mess, { w: 768, cls: 'hidden' }) +
        I(P + 'qs', 200, 90, '<div class="hd">経営層が毎週決めることは？</div><ol><li>目標どおりか？</li><li>問題はどこか？</li><li>何が変わっているか？</li></ol>',
          { w: 400, cls: 'card blue tdataviz-list hidden' }) +
        KPI.map(function (k, i) {
          return I(kid[i], 16 + i * 194, 16, '<div class="k">' + k[0] + '</div><div class="v">' + k[1] + '</div><div class="d">' + k[2] + '</div>' + k[3],
            { w: 182, cls: 'tdataviz-kpi hidden' });
        }).join('') +
        I(P + 'reg', 16, 140, T.svg(372, 190, regSvg), { w: 372, h: 190, cls: 'tdataviz-panel tdataviz-r-pad hidden' }) +
        I(P + 'trend', 404, 140, T.svg(380, 190, trendSvg), { w: 380, h: 190, cls: 'tdataviz-panel tdataviz-r-pad hidden' }) +
        I(P + 'b1', 6, 6, '1', { cls: 'tdataviz-badge hidden' }) +
        I(P + 'b2', 6, 130, '2', { cls: 'tdataviz-badge hidden' }) +
        I(P + 'b3', 394, 130, '3', { cls: 'tdataviz-badge hidden' }) +
        T.note(P + 'n', 16, 344, 768) +
        T.moral(P + 'moral', 398, '3つの問い、1画面、赤の意味は1つ'),
      steps: [
        { line: [0], say: 'ひかりマートの以前の週次ダッシュボード：<b>12枚のタイル</b>、メーター3つと3D円グラフ。COOは「毎週月曜に見ても、何をすべきか分からない」と言います。', run: function (a) {
          draw(a, { mess: true });
        }, wait: 4000 },
        { line: [1], say: 'データではなく<b>意思決定</b>から始めます。経営チームへのインタビューで、3つの問いに絞り込みました。', run: function (a) {
          draw(a, { qs: true });
        }, wait: 3400 },
        { line: [2, 3, 4, 5, 6, 7], say: '問い1、<b>目標どおりか？</b> KPIタイルを4枚。それぞれ数字、比較（目標比か前月比）、小さな推移の線を示します。', run: function (a) {
          draw(a, { kpi: true });
        }, wait: 3800 },
        { line: [8], say: '色の<b>意味は1つ</b>：赤は目標未達、緑は順調。▲▼の矢印も同じ情報を運び、色覚に多様性のある読み手や白黒印刷にも伝わります。', run: function (a) {
          draw(a, { kpi: true, tone: true, note: ['amber', '欠品率は▲上がっていて、これは悪いことなので、矢印は上向きでもタイルは赤です。色は良し悪しを、矢印は方向を示します。'] });
        }, wait: 4200 },
        { line: [9, 10, 11], say: '問い2、<b>問題はどこか？</b> 地域別の欠品率を並べ替え、全社平均を破線で示します。九州（4.6%）が目立ちます。', run: function (a) {
          draw(a, { kpi: true, tone: true, reg: true });
        }, wait: 3800 },
        { line: [12], say: '問い3、<b>何が変わっているか？</b> 週間売上を目標の線と比べます。毎週475を下回っていて、差は広がっています。', run: function (a) {
          draw(a, { kpi: true, tone: true, reg: true, trend: true });
        }, wait: 3800 },
        { line: [13], say: 'レイアウトは<b>読む順番</b>に沿います：左上に主要な数字、次に内訳、そして推移。最も重要なものを、目が最初に向かう場所に置きます。', run: function (a) {
          draw(a, { kpi: true, tone: true, reg: true, trend: true, badges: true });
        }, wait: 3800 },
        { line: [1], say: '<b>5秒テスト</b>をします：画面を短く見せて「何に注意が必要？」と尋ねます。答えられなければ、デザインはまだ完成していません。', run: function (a) {
          draw(a, { kpi: true, tone: true, reg: true, trend: true, note: ['green', 'テストでは、店長3人全員が5秒以内に「欠品、主に九州」と答えました。以前のダッシュボードでは3人とも違う答えでした。'] });
        }, wait: 4200 },
        { line: [1, 13], say: 'よいダッシュボードはグラフの集まりではなく答えの集まりです。3つの問い、1画面、赤の意味は1つ。', run: function (a) {
          draw(a, { kpi: true, tone: true, reg: true, trend: true, moral: true });
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Post-mortem: a chart that misled ======================= */
  (function () {
    var P = 'tdataviz-r2-';
    var WK = [800, 950, 1100, 1250, 1300, 1280, 1200, 1100, 1000, 900, 820, 760];   /* new signups per week */
    var CUM = WK.reduce(function (acc, v) { acc.push((acc.length ? acc[acc.length - 1] : 0) + v); return acc; }, []);
    var WOW = WK.map(function (v, k) { return k ? 100 * (v / WK[k - 1] - 1) : 0; });
    var PEAK = WK.indexOf(Math.max.apply(null, WK));
    var DROP = 100 * (WK[11] / WK[PEAK] - 1);
    T.must(CUM[11] === 12460 && PEAK === 4 && DROP.toFixed(1) === '-41.5' && WOW.slice(5).every(function (v) { return v < 0; }) &&
      WOW[1].toFixed(1) === '18.8', 'chart-postmortem');

    var x = function (k) { return 60 + k * 36; };
    var yc = T.lin(0, 14000, 280, 50), yw = T.lin(0, 1400, 280, 50), yz = 170;
    var weeks = WK.map(function (v, k) { return T.txt('', x(k), 298, 'W' + (k + 1), 'tdataviz-tx', 'middle'); }).join('');
    var cum = T.path('', T.pts(CUM.map(function (v, k) { return [x(k), yc(v)]; })), 'tdataviz-ln tdataviz-draw tdataviz-teal') +
      T.path('', T.pts(CUM.map(function (v, k) { return [x(k), yc(v)]; }).concat([[x(11), 280], [x(0), 280]])) + ' Z', 'tdataviz-r-area') +
      T.txt('', x(11), yc(CUM[11]) - 10, '12,460', 'tdataviz-tc tdataviz-teal', 'end') + weeks;
    var wk = [0, 500, 1000].map(function (v) { return T.ln('', 50, yw(v), 470, yw(v), 'tdataviz-gr') + T.txt('', 44, yw(v) + 4, T.comma(v), 'tdataviz-tx', 'end'); }).join('') +
      WK.map(function (v, k) {
        return T.rect('', x(k) - 13, yw(v).toFixed(1), 26, (280 - yw(v)).toFixed(1), 'tdataviz-bar tdataviz-gy ' + (k > PEAK ? 'tdataviz-ver' : 'tdataviz-ok'), 2);
      }).join('') + weeks;
    var wow = T.ln('', 50, yz, 470, yz, 'tdataviz-ax') + T.txt('', 44, yz + 4, '0%', 'tdataviz-tx', 'end') +
      T.txt('', 44, yz - 76, '+20%', 'tdataviz-tx', 'end') + T.txt('', 44, yz + 44, '−10%', 'tdataviz-tx', 'end') +
      WOW.map(function (v, k) {
        if (!k) return '';
        var h = Math.abs(v) * 4;
        return T.rect('', x(k) - 12, (v >= 0 ? yz - h : yz).toFixed(1), 24, h.toFixed(1), 'tdataviz-bar ' + (v >= 0 ? 'tdataviz-ok' : 'tdataviz-ver'), 2) +
          T.txt('', x(k), v >= 0 ? yz - h - 5 : yz + h + 13, (v > 0 ? '+' : '−') + Math.abs(v).toFixed(0), 'tdataviz-tx', 'middle');
      }).join('') + weeks;
    var fixed = [0, 500, 1000].map(function (v) { return T.ln('', 50, yw(v), 470, yw(v), 'tdataviz-gr') + T.txt('', 44, yw(v) + 4, T.comma(v), 'tdataviz-tx', 'end'); }).join('') +
      T.path('', T.pts(WK.map(function (v, k) { return [x(k), yw(v)]; })), 'tdataviz-ln tdataviz-draw tdataviz-ver') +
      T.dot('', x(PEAK), yw(WK[PEAK]), 5, 'tdataviz-dot tdataviz-ver') + T.dot('', x(11), yw(WK[11]), 5, 'tdataviz-dot tdataviz-ver') +
      T.txt('', x(PEAK), yw(WK[PEAK]) - 12, 'W5のピーク：1,300', 'tdataviz-ts', 'middle') +
      T.txt('', x(11), yw(WK[11]) - 12, '760', 'tdataviz-tc tdataviz-ver', 'middle') +
      T.txt('', 470, 312, '出典：登録イベントのテーブル · W12までのデータ', 'tdataviz-tx', 'end') + weeks;

    var G = ['cum', 'wk', 'wow', 'fixed'].map(function (k) { return P + k; });
    var TITLE = {
      cum: '登録数の合計は伸び続けている！', wk: '週ごとの新規登録数', wow: '前週比（%）',
      fixed: '週間登録数は5週目のピークから42%減'
    };
    var CARDS = [P + 'what', P + 'cause', P + 'check'];
    var ALL = G.concat(CARDS, [P + 'n', P + 'moral']);
    var paint = T.paint(ALL);
    var draw = function (a, g, card, note, moral) {
      paint(a, P + g + (card ? ' ' + P + card : '') + (note ? ' ' + P + 'n' : '') + (moral ? ' ' + P + 'moral' : ''));
      a.text(P + 'title', TITLE[g]);
      T.tone(a, P + 'title', g === 'cum' ? 'tdataviz-teal' : g === 'fixed' ? 'tdataviz-ver' : '');
      if (note) T.say(a, P + 'n', note[0], note[1]);
    };
    var list = function (id, head, items, tone) {
      return I(P + id, 532, 16, '<div class="hd">' + head + '</div><ol>' + items.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>',
        { w: 252, cls: 'card ' + tone + ' tdataviz-list hidden' });
    };

    S.push({
      level: 'pro', id: 'chart-postmortem', title: 'ポストモーテム：誤解を招いたグラフ', pillar: '誠実さ', file: 'postmortem.py',
      tag: 'スライドの累計が下落傾向を隠し、採用の決定につながりました。グラフを作り直し、<b>プロセス</b>の穴を見つけ、レビューの手順を加えます。',
      code: [
        '# Tsubame Apps · post-mortem of the Q3 growth slide',
        'weekly = [800, 950, 1100, 1250, 1300, 1280,',
        '          1200, 1100, 1000, 900, 820, 760]   # new signups',
        'import itertools',
        'cumulative = list(itertools.accumulate(weekly))  # what the slide showed',
        'print(cumulative[-1])                            # 12460: always rising',
        'peak = max(range(12), key=lambda k: weekly[k])   # week index 4 = W5',
        'wow = [weekly[k] / weekly[k - 1] - 1 for k in range(1, 12)]',
        'print([f"{v:+.0%}" for v in wow][4:])            # all negative from W6',
        'drop = weekly[-1] / weekly[peak] - 1             # -0.415',
        'title = f"Weekly signups down {-drop:.0%} from the week-5 peak"',
        'CHECKLIST = ["question -> chart", "rate or running total?",',
        '             "window and baseline", "units, source, data date",',
        '             "second reviewer for decision slides"]'
      ].join('\n'),
      html:
        I(P + 'chart', 16, 16, T.svg(500, 316, T.txt(P + 'title', 0, 16, '登録数の合計は伸び続けている！', 'tdataviz-tc') +
          T.g(G[0], 'hidden', cum) + T.g(G[1], 'hidden', wk) + T.g(G[2], 'hidden', wow) + T.g(G[3], 'hidden', fixed)), { w: 500, h: 316 }) +
        I(P + 'what', 532, 16, '<div class="hd">何が起きたか</div><div class="field"><i>スライド</i><b>Q3の成長レビュー</b></div>' +
          '<div class="field"><i>決定</i><b>成長チームに+4人採用</b></div><div class="field"><i>発覚</i><b>6週間後</b></div>' +
          '<div class="tdataviz-sml3">誰も嘘はついていません。スライドの数字はすべて正しかったのです。</div>', { w: 252, cls: 'card red hidden' }) +
        list('cause', '根本原因', ['累計が間違った問いに答えた', 'データが示さない成長をタイトルが主張した',
          '単位、出典、データ日付がなかった', '意思決定の会議前にレビューがなかった'], 'amber') +
        list('check', 'グラフのレビュー・チェックリスト', ['どの問い？ どのグラフ？', '率か、累計か？', '期間と基準は公平か？',
          '単位、出典、データ日付', '意思決定スライドは2人目が確認'], 'green') +
        T.note(P + 'n', 16, 344, 768) +
        T.moral(P + 'moral', 398, 'グラフは決定の後ではなく前にレビューする'),
      steps: [
        { line: [0, 4, 5], say: 'Q3レビューのスライド：登録数の合計が12,460まで伸びています。会議室は成長が力強いと合意し、成長チームに<b>4人の追加採用</b>を承認しました。', run: function (a) {
          draw(a, 'cum', 'what');
        }, wait: 4000 },
        { line: [1, 2], say: '6週間後、アナリストが同じデータから<b>週ごとの新規登録数</b>としてグラフを作り直します。5週目がピークで、その後はずっと減っています。', run: function (a) {
          draw(a, 'wk', 'what');
        }, wait: 4000 },
        { line: [4, 5], say: 'スライドが隠した理由：<b>累計</b>は決して下がりません。減速は傾きがわずかに平らになるだけで、会議中に誰もそれを読みません。', run: function (a) {
          draw(a, 'cum', 'what', ['amber', '累計は「年間目標までどこまで来たか？」に向いています。「伸びているか？」には、週ごとの数かその変化を描きます。']);
        }, wait: 4200 },
        { line: [6, 7, 8], say: '<b>前週比</b>にすると明白です：5週目まではプラス、それ以降は毎週マイナスです。', run: function (a) {
          draw(a, 'wow', 'what');
        }, wait: 3600 },
        { line: [0], say: '<b>ブレームレス</b>なポストモーテムでは、誰を責めるかではなく、プロセスがなぜこれを通したのかを問います。根本原因が4つ出てきました。', run: function (a) {
          draw(a, 'wow', 'cause');
        }, wait: 3800 },
        { line: [9, 10], say: '修正したグラフ：週ごとの数、タイトルに<b>発見</b>、ピークに印、隅に出典とデータ日付。', run: function (a) {
          draw(a, 'fixed', 'cause');
        }, wait: 3800 },
        { line: [11, 12, 13], say: '長続きする対策は短い<b>レビュー・チェックリスト</b>で、意思決定の会議に出すすべてのグラフに必須とします。', run: function (a) {
          draw(a, 'fixed', 'check');
        }, wait: 3600 },
        { line: [11, 12, 13], say: '結果：採用は保留になり、成長チームは登録数が減った理由を調べ、チェックリストはスライドのテンプレートの一部になりました。', run: function (a) {
          draw(a, 'fixed', 'check', ['green', '元のスライドの数字はすべて正しかったのです。誤解を招いたのはグラフの種類とタイトルなので、レビューではまずそこを確認します。']);
        }, wait: 4000 },
        { line: [10, 11], say: '正しい数字でも誤解は生まれます。問いに合ったグラフを選び、決定の後ではなく前にレビューしましょう。', run: function (a) {
          draw(a, 'fixed', 'check', null, true);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Report charts in code for a Japanese client ======================= */
  (function () {
    var P = 'tdataviz-r3-';
    var SALES = { 1: 132, 2: 129, 3: 160, 4: 118, 5: 122, 6: 125, 7: 130, 8: 128, 9: 135, 10: 140, 11: 138, 12: 150 };  /* ¥ million */
    var FY = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
    var CAL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    var YEN = FY.map(function (m) { return SALES[m] * 1e6; });
    var oku = function (v) { return (v / 1e8).toFixed(2); };
    T.must(T.sum(FY.map(function (m) { return SALES[m]; })) === 1607 && oku(YEN[0]) === '1.18' && oku(YEN[11]) === '1.60' &&
      FY.reduce(function (b, m) { return SALES[m] > SALES[b] ? m : b; }, 4) === 3, 'report-charts-japan');

    var x = function (slot) { return 64 + slot * 34; }, y = function (mil) { return 260 - mil * 1.25; };
    var bars = CAL.map(function (m) {
      return '<g id="' + P + 'm' + m + '" style="transform:translate(' + x(m - 1) + 'px,0px)">' +
        T.rect(P + 'b' + m, -12, y(SALES[m]).toFixed(1), 24, (260 - y(SALES[m])).toFixed(1), 'tdataviz-bar tdataviz-gy tdataviz-ok', 1) +
        T.txt(P + 'l' + m, 0, 278, m + '月', 'tdataviz-tx', 'middle') + '</g>';
    }).join('');
    var TICKS = [0, 50, 100, 150];
    var axis = TICKS.map(function (v, k) { return T.ln('', 44, y(v), 470, y(v), 'tdataviz-gr') + T.txt(P + 'y' + k, 40, y(v) + 4, '', 'tdataviz-tx', 'end'); }).join('');
    var svg = T.rect(P + 'frame', 44, 40, 426, 220, 'tdataviz-frame') + axis + bars +
      T.txt(P + 'title', 44, 22, '', 'tdataviz-tt') +
      T.g(P + 'warn', 'hidden', T.txt('', 470, 22, 'グリフがない → □', 'tdataviz-bad', 'end'));

    var CARDS = ['brief', 'out', 'alt'].map(function (k) { return P + k; });
    var ALL = CARDS.concat([P + 'warn', P + 'n', P + 'moral']);
    var paint = T.paint(ALL);
    /* o: { card, tofu, fy, oku, style, note, moral } */
    var draw = function (a, o) {
      paint(a, P + o.card + (o.tofu ? ' ' + P + 'warn' : '') + (o.note ? ' ' + P + 'n' : '') + (o.moral ? ' ' + P + 'moral' : ''));
      a.text(P + 'title', o.tofu ? '□□□□□（2025□□）' : '月別売上高（2025年度）');
      CAL.forEach(function (m) {
        a.css(P + 'm' + m, 'transform', 'translate(' + x(o.fy ? FY.indexOf(m) : m - 1) + 'px,0px)');
        a.text(P + 'l' + m, o.tofu ? m + '□' : m + '月');
        T.tone(a, P + 'b' + m, o.style ? (m === 3 ? 'tdataviz-ok' : 'tdataviz-mute') : 'tdataviz-ok');
      });
      TICKS.forEach(function (v, k) { a.text(P + 'y' + k, o.oku ? (v / 100).toFixed(1) + '億' : String(v * 1e6)); });
      if (o.style) a.hide(P + 'frame'); else a.show(P + 'frame');
      if (o.note) T.say(a, P + 'n', o.note[0], o.note[1]);
    };

    S.push({
      level: 'pro', id: 'report-charts-japan', title: '日本の顧客向けレポートのグラフをコードで作る', pillar: '本番運用', file: 'report.py',
      tag: 'コードで作る毎月の顧客向けグラフ：<b>日本語フォント</b>、4月〜3月の会計年度、億円単位、1つのハウススタイル、代替テキストを、1つのコマンドで作り直します。',
      code: [
        '# Minato Foods · monthly sales, FY2025 (Apr 2025 – Mar 2026)',
        'import matplotlib.pyplot as plt',
        'from matplotlib.ticker import FuncFormatter',
        'sales = load_monthly_sales()      # {1: 132, ..., 12: 150} ¥ million',
        'plt.rcParams["font.family"] = "Noto Sans JP"  # must be installed',
        'FY = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3]   # April to March',
        'yen = [sales[m] * 1_000_000 for m in FY]',
        'oku = FuncFormatter(lambda v, _: f"{v / 1e8:.1f}億")  # 1億 = 100,000,000',
        'def apply_style(ax):                 # one house style for every chart',
        '    ax.spines[["top", "right"]].set_visible(False)',
        'colors = ["#BBBBBB"] * 11 + ["#0072B2"]   # latest month in the accent',
        'ax.bar([f"{m}月" for m in FY], yen, color=colors)',
        'ax.yaxis.set_major_formatter(oku); apply_style(ax)',
        'fig.savefig("minato_sales_2026-03.png", dpi=200)',
        'fig.savefig("minato_sales_2026-03.svg")',
        'alt = f"売上は4月の{yen[0]/1e8:.2f}億円から3月の{yen[-1]/1e8:.2f}億円に増加"'
      ].join('\n'),
      html:
        I(P + 'chart', 16, 16, T.svg(480, 300, svg), { w: 480, h: 300 }) +
        I(P + 'brief', 524, 16, '<div class="hd">顧客の要件</div><div class="field"><i>顧客</i><b>みなとフーズ</b></div>' +
          '<div class="field"><i>グラフ</i><b>月別売上</b></div><div class="field"><i>ラベル</i><b>日本語</b></div>' +
          '<div class="field"><i>年度</i><b>4月〜3月</b></div><div class="field"><i>単位</i><b>億円</b></div>', { w: 260, cls: 'card blue hidden' }) +
        I(P + 'out', 524, 16, '<div class="hd">毎月、1つのコマンド</div><div class="tdataviz-r-file">minato_sales_2026-03.png</div>' +
          '<div class="tdataviz-r-file">minato_sales_2026-03.svg</div><div class="tdataviz-sml3">同じスクリプト、同じスタイル。来月はデータだけが変わります。</div>',
          { w: 260, cls: 'card green hidden' }) +
        I(P + 'alt', 524, 16, '<div class="hd">代替テキスト</div><div class="tdataviz-r-alt">売上は4月の1.18億円から3月の1.60億円に増加</div>' +
          '<div class="tdataviz-sml3">データから書くので常に正確です。スクリーンリーダーが読み上げます。</div>', { w: 260, cls: 'card purple hidden' }) +
        T.note(P + 'n', 16, 336, 768) +
        T.moral(P + 'moral', 398, 'コードで一度直せば、毎月正しく出てくる'),
      steps: [
        { line: [0, 3], say: 'みなとフーズは取締役会資料用に月別売上のグラフを求めています：<b>日本語のラベル</b>、自社の会計年度、金額は億円で。', run: function (a) {
          draw(a, { card: 'brief', tofu: false });
        }, wait: 3600 },
        { line: [1, 3], say: '最初の出力：タイトルと月が<b>空の四角</b>になります。matplotlibの既定のフォント（DejaVu Sans）には日本語の文字がありません。', run: function (a) {
          draw(a, { card: 'brief', tofu: true, note: ['red', 'matplotlibはグリフがないという警告を出しますが、PNGはそのまま保存されます。送る前に必ず出力を目で確認しましょう。'] });
        }, wait: 4000 },
        { line: [4], say: '修正：<b>Noto Sans JP</b>のような日本語のグリフを持つフォントを設定し、レポートを実行するすべてのマシンにインストールされていることを確かめます。', run: function (a) {
          draw(a, { card: 'brief' });
        }, wait: 3600 },
        { line: [5, 6], say: '月が1月〜12月の順ですが、みなとフーズを含む多くの日本企業は<b>4月〜3月</b>の会計年度を使います。棒を並べ替えます。', run: function (a) {
          draw(a, { card: 'brief', fy: true });
        }, wait: 3800 },
        { line: [7], say: '軸に150000000のような生の円が表示されています。フォーマッターで<b>億</b>（1億 = 1億円）に変えます。取締役会が毎日読む単位です。', run: function (a) {
          draw(a, { card: 'brief', fy: true, oku: true });
        }, wait: 3800 },
        { line: [8, 9, 10, 11, 12], say: 'すべてのグラフに1つの<b>ハウススタイル</b>関数：枠なし、グレーの棒、最新月（3月、1.60億）にアクセント。', run: function (a) {
          draw(a, { card: 'brief', fy: true, oku: true, style: true });
        }, wait: 3600 },
        { line: [13, 14], say: '文書用に200 dpiの<b>PNG</b>、スライド用に<b>SVG</b>を、ファイル名に月を入れて書き出します。1つのコマンドで資料一式ができます。', run: function (a) {
          draw(a, { card: 'out', fy: true, oku: true, style: true });
        }, wait: 3600 },
        { line: [15], say: '同じデータから顧客の言語で<b>代替テキスト</b>を作り、スクリーンリーダーやテキストだけのメールでもグラフが伝わるようにします。', run: function (a) {
          draw(a, { card: 'alt', fy: true, oku: true, style: true });
        }, wait: 3800 },
        { line: [4, 5, 7, 8], say: '修正はすべて誰かの記憶ではなくスクリプトの中にあります。来月のグラフも数分で正しく出てきます。', run: function (a) {
          draw(a, { card: 'out', fy: true, oku: true, style: true, moral: true });
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'exec-dashboard': {
      facts: [
        ['KPIタイル', '1つの数字 + 比較（目標、前期）+ 小さな推移。それ以外は何もなし'],
        ['スパークライン', '軸のない小さな折れ線で、方向が一目で分かる'],
        ['読む順番', '最も重要な内容を左上に、詳細はその下と右に'],
        ['色の意味', '赤は「目標未達」だけに使い、どのページでも同じ使い方にし、必ず2つ目の手がかりを添える'],
        ['5秒テスト', '画面を短く見せて何に注意が必要か尋ね、答えが意図と一致するか確かめる']
      ],
      pitfalls: [
        'メーターやダイヤル：1つの数字を文脈なしに示すのに大きな場所を使う。',
        '誰かがこれまでに頼んだすべてのグラフを1ページに。',
        '比較のない数字：「¥1,840M」は目標や前期がなければ何の意味もない。',
        '赤を「悪い」とブランドカラーの両方に使う。'
      ],
      uses: [
        '毎回の業務会議の冒頭で開く、週次の経営ページ。',
        '自店舗だけを全社と比べて示す店長用ダッシュボード。',
        '12タブのレポートを、詳細へのリンク付きの1ページに置き換える。'
      ],
      interview: [
        { q: '経営層向けダッシュボードに何を載せるか、どう決めますか？', a: 'どんな意思決定を支えるかを聞いて少数の問いにし、その問いに答える数字とグラフだけを、それぞれ比較付きで残します。' },
        { q: 'タイルにすでに色があるのに、なぜ矢印を加えるのですか？', a: '色は良し悪しを、矢印は方向を示し、矢印は色覚に多様性のある読み手や白黒印刷でも機能するからです。' }
      ]
    },
    'chart-postmortem': {
      facts: [
        ['累積グラフ', '累計。上がる一方なので、減速を隠す'],
        ['前期比', '前の期間からの変化。転換点がはっきり分かる'],
        ['ブレームレスなポストモーテム', '責める人ではなく、プロセスの原因を探すレビュー'],
        ['データ日付', 'データがいつまでのものか。古いデータは誤った判断のよくある原因'],
        ['レビュー・チェックリスト', 'グラフを意思決定の会議に出す前に、2人目が確認する短いリスト']
      ],
      pitfalls: [
        'グラフが裏付けない結論を述べるタイトル。',
        '問いが「まだ伸びているか？」なのに、成長を累計で示す。',
        '単位、出典、データ日付がなく、後から確かめられないグラフ。',
        '誤解を招くグラフを、テンプレートやレビューの手順を直さずに1人の失敗として扱う。'
      ],
      uses: [
        '資金や採用の決定が1枚のスライドにかかる四半期の業績レビュー。',
        '出典とデータ日付の欄があるスライドのテンプレート。',
        'コードレビューのように、意思決定用のグラフを分析チーム内で相互レビューする。'
      ],
      interview: [
        { q: '累積グラフが正しい選択になるのはどんなときですか？', a: '問いが合計への進み具合のとき、たとえば年間目標に対する年初来の売上です。成長や推移の問いには、期間ごとの値を示します。' },
        { q: 'グラフが誤った判断につながりました。どうしますか？', a: '正しく作り直し、ブレームレスなレビューでプロセスの穴を見つけ、レビューのチェックリストやテンプレートの変更のような長続きする対策を加えます。' }
      ]
    },
    'report-charts-japan': {
      facts: [
        ['グリフの欠落', 'フォントに日本語の文字がないと、文字が四角で表示される（よく「豆腐」と呼ばれる）'],
        ['日本語フォント', '<code>rcParams["font.family"]</code> に、日本語のグリフを持つインストール済みのフォント（例：Noto Sans JP）を設定する'],
        ['会計年度', '多くの日本企業は4月〜3月。顧客の報告に合わせて月を並べる'],
        ['万 / 億', '1万 = 10,000、1億 = 100,000,000。日本のレポートでは金額を万円や億円で示すことが多い'],
        ['代替テキスト', 'グラフが何を示すかの1文の説明。スクリーンリーダーやテキストだけの場面のため']
      ],
      pitfalls: [
        '見ないでグラフを送る：グリフ欠落の警告はログの中で見落としやすい。',
        '自分のノートPCにはあるが、毎月のジョブを動かすサーバーにはないフォント。',
        '共通のフォーマッター1つではなく、グラフごとに手で億に換算する。',
        '4月〜3月で報告する顧客に、暦年の月の順で出す。'
      ],
      uses: [
        'スケジュールされたスクリプトで作る毎月の取締役会資料。',
        '同じスクリプトで英語と日本語のラベルを出す2か国語のレポート。',
        'すべてのアナリストのグラフを同じ見た目にする共通のスタイルモジュール。'
      ],
      interview: [
        { q: 'グラフの日本語ラベルが四角で表示されます。なぜで、どう直しますか？', a: 'フォントに日本語のグリフがないからです。日本語フォントをインストールしてmatplotlibのrcParamsに設定し、ジョブを動かすマシンで出力を確認します。' },
        { q: 'レポートのグラフを手作業ではなくコードで作るのはなぜですか？', a: '同じスタイルとチェックのまま期間ごとに1手順で作り直せるので、修正は一度で済み、間違いを繰り返さないからです。' }
      ]
    }
  });
})();
