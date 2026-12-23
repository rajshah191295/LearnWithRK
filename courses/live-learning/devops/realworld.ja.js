/* DevOps track — real-world lessons (level 'pro'). Each one follows the fictional shop Kumo Mart:
 * an incident from page to postmortem, speeding up a slow pipeline, SLOs with an error budget,
 * and a VM-to-Kubernetes migration plan with its numbers.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data next to each lesson, with a check that throws
 * if it drifts, and every step sets its end state directly (a.later runs immediately while
 * fast-forwarding, always called in time order), so a deep link lands on the same picture as playback.
 * Every element id and class is prefixed ddo-p-; CSS lives in realworld.css. */
(function () {
  'use strict';
  var I = LL.item;
  var P = 'ddo-p-';
  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* 'a b c' -> 'ddo-p-a ddo-p-b ddo-p-c' */
  var q = function (s) { return String(s).trim().split(/\s+/).map(function (k) { return P + k; }).join(' '); };
  var keys = function (pre, n, from) { return range(n).map(function (k) { return pre + (k + (from || 0)); }).join(' '); };
  var It = function (k, x, y, html, o) { return I(P + k, x, y, html, o); };
  var hid = function (k) { return ' id="' + P + k + '"'; };
  var moral = function (k, y, text) { return It(k, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var kv = function (k, label, val, cls) {
    return '<div class="ddo-p-kv ' + (cls || '') + '"' + hid(k) + '><i>' + label + '</i><b' + hid(k + '-v') + '>' + val + '</b></div>';
  };
  var money = function (v) { return '$' + Math.round(v).toLocaleString('en-US'); };
  var num = function (v) { return Math.round(v).toLocaleString('en-US'); };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };
  /* the player API, but every id is written without the prefix */
  var B = function (a) {
    return {
      show: function (s) { a.show(q(s)); },
      hide: function (s) { a.hide(q(s)); },
      add: function (s, c) { a.add(q(s), c); },
      rm: function (s, c) { a.rm(q(s), c); },
      set: function (s, h) { a.set(q(s), h); },
      text: function (s, h) { a.text(q(s), h); },
      css: function (s, p, v) { a.css(q(s), p, v); },
      draw: function (s) { a.draw(q(s)); },
      on: function (s) { a.rm(q(s), 'ddo-p-off'); },
      flash: function (s, c) { a.flash(q(s), c); },
      send: function (f, t, l, c) { a.send(P + f, P + t, l, c); },
      later: function (ms, fn) { a.later(ms, fn); },
      tone: function (s, t) { a.rm(q(s), TONES); if (t) a.add(q(s), t); }
    };
  };
  /* svg pieces (inside a card's own <svg>) */
  var path = function (k, d, cls) { return '<path' + hid(k) + ' class="' + cls + '" d="' + d + '" pathLength="1"/>'; };
  var txt = function (k, x, y, s, cls, anchor) {
    return '<text' + (k ? hid(k) : '') + ' class="ddo-p-t ' + (cls || '') + '" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>';
  };

  var S = [];

  /* ======================= R1. Incident response ======================= */
  /* checkout 5xx error rate (%), one value per minute from 09:00 to 09:40 */
  var IR_RATE = [0.3, 0.3, 0.3, 0.3, 0.3, 0.3,
    0.9, 1.9, 3.4, 4.8, 5.6, 6.1, 5.9, 6.3, 6.0, 5.8, 6.2, 6.0, 6.1, 5.9, 6.0, 6.2, 5.8, 6.0, 6.1,
    4.0, 1.8, 0.7, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3];
  var IR_RPM = 300, IR_THR = 2, IR_FOR = 5, IR_OK = 0.5;          /* checkout requests per minute; alert rule */
  var IR_DEPLOY = 5, IR_ACK = 16, IR_UNDO = 24, IR_RESOLVE = 52;  /* minutes after 09:00 */
  var IR_ALERT = (function () {
    for (var m = IR_FOR - 1; m < IR_RATE.length; m++) {
      if (range(IR_FOR).every(function (j) { return IR_RATE[m - j] > IR_THR; })) return m;
    }
    return -1;
  })();
  var IR_MIT = (function () { for (var m = IR_UNDO + 1; m < IR_RATE.length; m++) if (IR_RATE[m] <= IR_OK) return m; return -1; })();
  var IR_FAILED = Math.round(range(IR_MIT - IR_DEPLOY).reduce(function (s, j) { return s + IR_RATE[IR_DEPLOY + j] * IR_RPM / 100; }, 0));
  var IR_MTTA = IR_ACK - IR_ALERT, IR_TTM = IR_MIT - IR_ALERT, IR_MTTR = IR_RESOLVE - IR_ALERT;
  var IR_LEAD = IR_ALERT - IR_DEPLOY, IR_WATCH = IR_RESOLVE - IR_MIT;
  if (IR_RATE.length !== 41 || IR_ALERT !== 12 || IR_MIT !== 28 || IR_MTTA !== 4 || IR_TTM !== 16 || IR_MTTR !== 40 ||
      IR_LEAD !== 7 || IR_WATCH !== 24 || IR_FAILED !== 323) throw new Error('do-incident-response: data');
  var clock = function (m) { return '09:' + pad2(m); };
  var igx = function (m) { return 40 + m * 10; };
  var igy = function (r) { return 156 - r * 20; };
  var iseg = function (m0, m1) {
    return range(m1 - m0 + 1).map(function (j) { return (j ? 'L ' : 'M ') + igx(m0 + j) + ' ' + igy(IR_RATE[m0 + j]).toFixed(1); }).join(' ');
  };
  var imark = function (k, m, label, cls) {
    return path(k, 'M ' + igx(m) + ' 18 L ' + igx(m) + ' 156', 'ddo-p-mk ddo-p-off ' + cls) +
      txt(k + 't', igx(m), 12, label, 'ddo-p-off ' + cls);
  };
  var IR_TL = [
    [IR_DEPLOY, 'デプロイ v2.8', 'gray'],
    [IR_ALERT, 'アラート発火、呼び出し送信', 'red'],
    [IR_ACK, '応答済み、SEV2 を起票', 'amber'],
    [IR_UNDO, 'v2.7 へロールバック', 'blue'],
    [IR_MIT, 'エラー正常化：緩和済み', 'green'],
    [IR_RESOLVE, 'インシデント解決', 'green']
  ];
  var IR_CODE = [
    '#!/bin/sh',
    '# runbook: checkout 5xx alert (INC-311)',
    '# alert: 5xx_rate > 2% for 5m -> page',
    '',
    '# 1) acknowledge, open the incident',
    'incident ack INC-311',
    'incident open --sev 2 --title "checkout 5xx"',
    '# 2) roles: one leads, one fixes, one talks',
    'incident role ic=Mina ops=Theo comms=Ravi',
    'incident status "investigating"',
    '',
    '# 3) what changed? recent deploys first',
    'kubectl rollout history deploy/checkout',
    '',
    '# 4) mitigate first: roll back, debug later',
    'kubectl rollout undo deploy/checkout',
    'kubectl rollout status deploy/checkout',
    '',
    '# 5) verify with the signal that paged you',
    'curl -s metrics.internal/checkout/5xx_rate',
    'incident status "Mitigated, monitoring"',
    '',
    '# 6) resolve, then a blameless postmortem',
    'incident resolve INC-311',
    'incident postmortem INC-311 --due 5d'
  ];
  var irTerm = function (b, l0, l1, l2, t2) {
    b.text('ir-t0', l0); b.text('ir-t1', l1); b.text('ir-t2', l2);
    b.tone('ir-t2', t2 || null);
  };

  S.push({
    level: 'pro', id: 'do-incident-response', title: 'インシデント対応', pillar: '運用', file: 'runbook-checkout.sh', lang: 'shell',
    tag: '本番環境が壊れたら：<b>応答</b>し、各自に 1 つの<b>役割</b>を割り当て、デバッグの前に<b>緩和</b>し、<b>ブレームレスなポストモーテム</b>で学びます。',
    code: IR_CODE.join('\n'),
    html:
      It('ir-ch', 20, 36, '<div class="hd">Kumo Mart · checkout の 5xx エラー率</div>' +
        '<svg class="ddo-p-svg" width="446" height="180" viewBox="0 0 446 180" aria-hidden="true">' +
          path('ir-ax', 'M 40 18 L 40 156 L 444 156', 'ddo-p-axis') +
          path('ir-th', 'M 40 ' + igy(IR_THR) + ' L 444 ' + igy(IR_THR), 'ddo-p-thr') +
          txt('', 32, igy(0) + 4, '0%', '', 'end') + txt('', 32, igy(IR_THR) + 4, IR_THR + '%', 'ddo-p-red', 'end') +
          txt('', 32, igy(4) + 4, '4%', '', 'end') + txt('', 32, igy(6) + 4, '6%', '', 'end') +
          [0, 10, 20, 30, 40].map(function (m) { return txt('', igx(m) + (m === 40 ? 4 : 0), 174, clock(m), '', m === 40 ? 'end' : 'middle'); }).join('') +
          imark('ir-m0', IR_DEPLOY, 'デプロイ v2.8', 'ddo-p-gray') +
          imark('ir-m1', IR_ALERT, 'アラート', 'ddo-p-red') +
          imark('ir-m2', IR_UNDO, 'ロールバック', 'ddo-p-blue') +
          path('ir-l0', iseg(0, IR_DEPLOY), 'wire ddo-p-line blue') +
          path('ir-l1', iseg(IR_DEPLOY, IR_ALERT), 'wire ddo-p-line red') +
          path('ir-l2', iseg(IR_ALERT, IR_UNDO), 'wire ddo-p-line red') +
          path('ir-l3', iseg(IR_UNDO, 40), 'wire ddo-p-line green') +
        '</svg>', { w: 470, cls: 'card blue' }) +
      It('ir-tl', 510, 36, '<div class="hd">タイムライン · INC-311</div>' +
        IR_TL.map(function (r, k) {
          return '<div class="ddo-p-tr hidden ' + r[2] + '"' + hid('ir-r' + k) + '><b>' + clock(r[0]) + '</b><span>' + r[1] + '</span></div>';
        }).join('') +
        kv('ir-imp', '失敗したチェックアウト', num(IR_FAILED), 'red hidden'), { w: 270, cls: 'card gray' }) +
      It('ir-ro', 20, 272, '<div class="hd">役割</div>' +
        kv('ir-o0', 'インシデントリーダー', 'Mina', 'purple') + kv('ir-o1', 'ops（修正担当）', 'Theo', 'blue') + kv('ir-o2', '連絡担当', 'Ravi', 'amber'),
        { w: 220, cls: 'card purple hidden' }) +
      It('ir-tm', 254, 272, '<div class="hd">オンコールのシェル</div>' +
        '<div class="ddo-p-tl"' + hid('ir-t0') + '></div><div class="ddo-p-tl"' + hid('ir-t1') + '></div><div class="ddo-p-tl"' + hid('ir-t2') + '></div>',
        { w: 300, h: 107, cls: 'ddo-p-term hidden' }) +
      It('ir-mx', 568, 272, '<div class="hd">対応時間</div>' +
        kv('ir-x0', 'MTTA（応答まで）', '–') + kv('ir-x1', '緩和まで', '–') + kv('ir-x2', 'MTTR（解決まで）', '–'),
        { w: 212, cls: 'card amber hidden' }) +
      It('ir-pm', 20, 272, '<div class="hd">ポストモーテム · ブレームレス · アクション</div>' +
        '<div class="ddo-p-act"><b>1</b><span>すべてのリリースをまず 5% のトラフィックでカナリア</span><i>Theo</i></div>' +
        '<div class="ddo-p-act"><b>2</b><span>決済クライアントのタイムアウトの CI テスト</span><i>Mina</i></div>' +
        '<div class="ddo-p-act"><b>3</b><span>エラーが 5% を超えたら 2 分後に呼び出す</span><i>Ravi</i></div>',
        { w: 534, h: 107, cls: 'card green hidden' }) +
      moral('ir-moral', 398, 'まず出血を止め、それから非難せずに学ぶ'),
    steps: [
      { line: [1], say: 'Kumo Mart、09:00。checkout はリクエストの 0.3% で失敗しています。これが通常のレベルです。09:05 にリリース <b>v2.8</b> が出ます。', run: function (a) {
        var b = B(a);
        b.draw('ir-l0'); b.on('ir-m0 ir-m0t');
        b.show('ir-r0');
      }, wait: 2800 },
      { line: [2], say: 'エラーが約 6% まで上がります。「5 分間 2% 超」のルールが <b>' + clock(IR_ALERT) + '</b> に発火し、オンコールのエンジニアを呼び出します。', run: function (a) {
        var b = B(a);
        b.draw('ir-l1'); b.on('ir-m1 ir-m1t');
        b.later(500, function () { b.show('ir-r1'); b.flash('ir-r1', 'shake'); });
      }, wait: 3000 },
      { line: [4, 5, 6], say: 'Theo が ' + clock(IR_ACK) + ' に応答し（<b>MTTA ' + IR_MTTA + ' 分</b>）、<b>SEV2</b> のインシデントを起票します：一部の顧客で checkout が壊れています。', run: function (a) {
        var b = B(a);
        b.show('ir-tm ir-mx ir-r2');
        irTerm(b, '$ incident open --sev 2', 'INC-311 · SEV2 · チャンネル開設', 'Theo が応答 · ' + clock(IR_ACK), 'amber');
        b.set('ir-x0-v', IR_MTTA + ' 分');
      }, wait: 3000 },
      { line: [7, 8, 9], say: '1 人に 1 つの役割：<b>Mina</b> がリードして判断し、<b>Theo</b> が修正に取り組み、<b>Ravi</b> がステータスページとサポートに最新情報を伝えます。', run: function (a) {
        var b = B(a);
        b.show('ir-ro');
        irTerm(b, '$ incident role ic=Mina ...', 'lead Mina · ops Theo · comms Ravi', 'ステータスページ：調査中', 'amber');
      }, wait: 3000 },
      { line: [11, 12], say: '最初の問い：<b>何が変わったか？</b>ロールアウト履歴によると、v2.8 のデプロイは ' + clock(IR_DEPLOY) + ', ' + IR_LEAD + ' 分前でした（アラートの時点から見て）。', run: function (a) {
        var b = B(a);
        irTerm(b, '$ kubectl rollout history', 'v2.7  昨日 16:40', 'v2.8  09:05  新しい決済クライアント', 'red');
        b.tone('ir-r0', 'red'); b.add('ir-r0', 'glow');
      }, wait: 3000 },
      { line: [14, 15, 16], say: 'まず緩和し、デバッグは後で。 ' + clock(IR_UNDO) + ' に Mina が v2.7 への<b>ロールバック</b>を指示します。根本原因を待つ人はいません。', run: function (a) {
        var b = B(a);
        b.rm('ir-r0', 'glow');
        b.draw('ir-l2'); b.on('ir-m2 ir-m2t'); b.show('ir-r3');
        irTerm(b, '$ kubectl rollout undo', 'deploy/checkout rolled back', 'v2.7: 6 of 6 pods ready', 'blue');
      }, wait: 3000 },
      { line: [18, 19, 20], say: 'アラートを出したのと同じシグナルを確認します： ' + clock(IR_MIT) + ' までにエラーは 0.3% に戻ります。アラートから <b>' + IR_TTM + ' 分</b>で緩和。失敗した checkout は ' + IR_FAILED + ' 件でした。', run: function (a) {
        var b = B(a);
        b.rm('ir-r0', 'glow');
        b.draw('ir-l3');
        irTerm(b, '$ curl -s .../5xx_rate', '0.3%  （アラートは 2%）', 'ステータスページ：緩和済み', 'green');
        b.later(700, function () { b.show('ir-r4 ir-imp'); b.set('ir-x1-v', IR_TTM + ' 分'); });
      }, wait: 3200 },
      { line: [22, 23], say: 'さらに ' + IR_WATCH + ' 分間様子を見てから、 ' + clock(IR_RESOLVE) + 'に解決します：<b>MTTR ' + IR_MTTR + ' 分</b>（アラートから解決まで）。', run: function (a) {
        var b = B(a);
        b.show('ir-r5 ir-imp'); b.set('ir-x1-v', IR_TTM + ' 分');
        irTerm(b, '$ incident resolve INC-311', 'resolved at ' + clock(IR_RESOLVE), 'ステータスページ：解決済み', 'green');
        b.set('ir-x2-v', IR_MTTR + ' 分');
      }, wait: 3000 },
      { line: [24], say: '5 日以内に<b>ブレームレスなポストモーテム</b>を行います。問うのは「誰が」ではなく「何が」失敗したかです。v2.8 では決済のタイムアウトが短すぎ、顧客より先にそれを捕まえる仕組みがありませんでした。', run: function (a) {
        var b = B(a);
        b.hide('ir-ro ir-tm');
        b.show('ir-pm');
      }, wait: 3400 },
      { say: '必要になる前にランブックを練習しておきましょう。最初の 15 分で、顧客が困る時間の長さが決まります。', run: function (a) {
        B(a).show('ir-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= R2. A faster pipeline ======================= */
  /* minutes per step of the old single job */
  var FP_OLD = [['checkout', 1], ['install', 9], ['lint', 3], ['test', 16], ['build', 5]];
  var FP_TOTAL = FP_OLD.reduce(function (s, x) { return s + x[1]; }, 0);
  var FP_CACHED = 1, FP_SETUP = FP_OLD[0][1] + FP_CACHED;          /* checkout + install from cache */
  var FP_MISS = FP_OLD[0][1] + FP_OLD[1][1];                       /* checkout + full install */
  var FP_SHARDS = 4, FP_PUSHES = 40;
  var fpLint = FP_OLD[2][1], fpTest = FP_OLD[3][1], fpBuild = FP_OLD[4][1];
  var FP_SERIAL_CACHED = FP_TOTAL - FP_OLD[1][1] + FP_CACHED;      /* 26 */
  var fpWall = function (setup, shards) { return Math.max(setup + fpLint, setup + fpTest / shards) + FP_SETUP + fpBuild; };
  var FP_SPLIT = fpWall(FP_SETUP, 1);                              /* 25 */
  var FP_WALL = fpWall(FP_SETUP, FP_SHARDS);                       /* 13 */
  var FP_MISS_WALL = fpWall(FP_MISS, FP_SHARDS);                   /* 21 */
  var FP_RUNNER = (FP_SETUP + fpLint) + FP_SHARDS * (FP_SETUP + fpTest / FP_SHARDS) + (FP_SETUP + fpBuild);
  var FP_SAVED = (FP_TOTAL - FP_WALL) * FP_PUSHES, FP_EXTRA = (FP_RUNNER - FP_TOTAL) * FP_PUSHES;
  var fpPct = function (k) { return Math.round(FP_OLD[k][1] / FP_TOTAL * 100); };
  if (FP_TOTAL !== 34 || FP_SERIAL_CACHED !== 26 || FP_SPLIT !== 25 || FP_WALL !== 13 || FP_MISS_WALL !== 21 ||
      FP_RUNNER !== 36 || FP_SAVED !== 840 || FP_EXTRA !== 80 || fpPct(3) !== 47 || fpPct(1) !== 26) throw new Error('do-faster-pipeline: data');
  var FX0 = 150, FSC = 18;
  var fx = function (m) { return FX0 + m * FSC; };
  var FP_RY = [148, 176, 204, 232, 260, 288];                      /* lint, shard 1-4, build */
  var fseg = function (k, x, y, w, name, mins, t, cls) {
    return It(k, x, y, '<b>' + name + '</b><i' + hid(k + '-v') + '>' + mins + '</i>', { w: w, h: 24, cls: 'ddo-p-seg ' + t + ' ' + (w < 50 ? 'ddo-p-nb ' : '') + (cls || '') });
  };
  /* segments too narrow for their name show only the minutes */
  var fnb = function (b, k, m) { if (m * FSC < 50) b.add(k, 'ddo-p-nb'); else b.rm(k, 'ddo-p-nb'); };
  var FP_CODE = [
    'on: [push]          # was one 34-min job',
    'jobs:',
    '  lint:                    # 2 + 3 min',
    '    runs-on: ubuntu-latest',
    '    steps:',
    '      - uses: actions/checkout@v4',
    '      - uses: actions/cache@v4',
    '        with:  # new key when deps change',
    '          path: ~/.npm',
    "          key: ${{ hashFiles('*-lock.json') }}",
    '      - run: npm ci --prefer-offline',
    '      - run: npm run lint',
    '  test:                    # 2 + 16/4 min',
    '    runs-on: ubuntu-latest',
    '    strategy:',
    '      matrix: { shard: [1, 2, 3, 4] }',
    '    steps:  # same 3 setup steps, then',
    '      - run: npm test -- --shard=$SHARD/4',
    '        env: { SHARD: ${{ matrix.shard }} }',
    '  build:                   # 2 + 5 min',
    '    needs: [lint, test]',
    '    runs-on: ubuntu-latest',
    '    steps:  # same 3 setup steps, then',
    '      - run: npm run build'
  ];
  /* lay out the old single job, with `inst` minutes for install */
  var fpOld = function (b, inst) {
    var x = 0;
    FP_OLD.forEach(function (s, k) {
      var m = k === 1 ? inst : s[1];
      b.css('fp-b' + k, 'left', fx(x) + 'px'); b.css('fp-b' + k, 'width', (m * FSC - 2) + 'px');
      b.text('fp-b' + k + '-v', String(m)); fnb(b, 'fp-b' + k, m);
      x += m;
    });
  };
  /* lay out the new jobs: setup minutes for lint/test, number of shards shown */
  var fpNew = function (b, setup, shards) {
    var rows = [[setup, fpLint]].concat(range(4).map(function () { return [setup, fpTest / shards]; }));
    rows.forEach(function (r, k) {
      b.css('fp-r' + k + 's', 'width', (r[0] * FSC - 2) + 'px'); b.text('fp-r' + k + 's-v', String(r[0])); fnb(b, 'fp-r' + k + 's', r[0]);
      b.css('fp-r' + k + 'w', 'left', fx(r[0]) + 'px'); b.css('fp-r' + k + 'w', 'width', (r[1] * FSC - 2) + 'px'); b.text('fp-r' + k + 'w-v', String(r[1])); fnb(b, 'fp-r' + k + 'w', r[1]);
    });
    var start = Math.max(setup + fpLint, setup + fpTest / shards);
    b.css('fp-r5s', 'left', fx(start) + 'px'); b.css('fp-r5w', 'left', fx(start + FP_SETUP) + 'px');
    b.css('fp-wall', 'left', (fx(start + FP_SETUP + fpBuild) - 1) + 'px');
    b.text('fp-wall-v', String(start + FP_SETUP + fpBuild));
    b.tone('fp-r0s fp-r1s fp-r2s fp-r3s fp-r4s', setup > FP_SETUP ? 'amber' : 'gray');
  };
  var fpStat = function (b, k, v) { b.set('fp-s' + k + '-v', v); };

  S.push({
    level: 'pro', id: 'do-faster-pipeline', title: '遅いパイプラインの高速化', pillar: '配信', file: '.github/workflows/ci.yml', lang: 'yaml',
    tag: '時間がどこにかかっているかを測り、変わらないものは<b>キャッシュ</b>し、独立した作業は<b>並列</b>で実行し、<b>クリティカルパス</b>を短くします。',
    code: FP_CODE.join('\n'),
    html:
      It('fp-bl', 20, 62, '<b>以前</b><small>1 ジョブ</small>', { w: 120, h: 30, cls: 'ddo-p-rl' }) +
      FP_OLD.map(function (s, k) {
        var x = FP_OLD.slice(0, k).reduce(function (t, y) { return t + y[1]; }, 0);
        return fseg('fp-b' + k, fx(x), 64, s[1] * FSC - 2, s[0], s[1], k === 3 ? 'purple' : k === 1 ? 'amber' : 'blue');
      }).join('') +
      It('fp-p3', fx(FP_OLD[0][1] + FP_OLD[1][1] + FP_OLD[2][1]), 38, fpPct(3) + '% の時間', { w: fpTest * FSC - 2, cls: 'ddo-p-badge purple hidden' }) +
      It('fp-p1', fx(FP_OLD[0][1]), 38, fpPct(1) + '%', { w: FP_OLD[1][1] * FSC - 2, cls: 'ddo-p-badge amber hidden' }) +
      [0, 10, 20, 30].map(function (m) { return It('fp-ta' + m, fx(m) - 20, 96, String(m), { w: 40, cls: 'ddo-p-tick' }); }).join('') +
      It('fp-tu', fx(34) - 30, 96, '分', { w: 60, cls: 'ddo-p-tick' }) +
      It('fp-ah', 20, 124, '変更後 · ジョブを並列実行 · グレー = セットアップ', { w: 360, cls: 'ddo-p-cap hidden' }) +
      ['lint', 'test 1/4', 'test 2/4', 'test 3/4', 'test 4/4', 'build'].map(function (n, k) {
        return It('fp-rl' + k, 20, FP_RY[k], n, { w: 120, h: 24, cls: 'ddo-p-rl ddo-p-one hidden' }) +
          fseg('fp-r' + k + 's', fx(0), FP_RY[k], FP_SETUP * FSC - 2, 'セットアップ', FP_SETUP, 'gray', 'hidden') +
          fseg('fp-r' + k + 'w', fx(FP_SETUP), FP_RY[k], (k === 0 ? fpLint : k === 5 ? fpBuild : fpTest) * FSC - 2,
            k === 0 ? 'lint' : k === 5 ? 'build' : 'test', k === 0 ? fpLint : k === 5 ? fpBuild : fpTest, k === 0 ? 'blue' : k === 5 ? 'blue' : 'purple', 'hidden');
      }).join('') +
      It('fp-wall', fx(FP_SPLIT) - 1, 140, '<span><b' + hid('fp-wall-v') + '>' + FP_SPLIT + '</b> 分</span>', { w: 2, h: 176, cls: 'ddo-p-wall hidden' }) +
      It('fp-st', 20, 330, '<div class="ddo-p-cells">' +
        '<div><i>変更前</i><b' + hid('fp-s0-v') + '>' + FP_TOTAL + ' 分</b></div>' +
        '<div><i>現在（プッシュごと）</i><b' + hid('fp-s1-v') + '>' + FP_TOTAL + ' 分</b></div>' +
        '<div><i>プッシュごとのランナー分数</i><b' + hid('fp-s2-v') + '>' + FP_TOTAL + '</b></div>' +
        '<div><i>1 日あたり · ' + FP_PUSHES + ' 回のプッシュ</i><b' + hid('fp-s3-v') + '>–</b></div></div>', { w: 760, cls: 'card gray' }) +
      moral('fp-moral', 398, 'まず測定し、次に最長のパスを短くする'),
    steps: [
      { line: [0], say: 'Kumo Mart のパイプラインは、5 つのステップが一列に並んだ 1 つのジョブで、1 回のプッシュに <b>' + FP_TOTAL + ' 分</b>かかります。開発者は待ち時間を避けようと、変更をまとめてプッシュし始めます。', run: function (a) {
        var b = B(a);
        b.add(keys('fp-b', 5), 'ddo-p-in');
      }, wait: 2800 },
      { line: [0], say: '何かを変える前に測定します：テストが時間の <b>' + fpPct(3) + '%</b>、パッケージのインストールが <b>' + fpPct(1) + '%</b> を占めます。まずこの 2 つを直します。', run: function (a) {
        var b = B(a);
        b.show('fp-p3 fp-p1'); b.add('fp-b1 fp-b3', 'glow');
      }, wait: 3000 },
      { line: [6, 7, 8, 9, 10], say: 'npm フォルダーを、ロックファイルのハッシュをキーにして<b>キャッシュ</b>します。キャッシュがヒットすると、インストールは ' + FP_OLD[1][1] + ' 分 → ' + FP_CACHED + ': ' + FP_SERIAL_CACHED + ' 分（プッシュ 1 回あたりの合計）になります。', run: function (a) {
        var b = B(a);
        b.hide('fp-p3 fp-p1'); b.rm('fp-b1 fp-b3', 'glow');
        fpOld(b, FP_CACHED);
        fpStat(b, 1, FP_SERIAL_CACHED + ' 分');
      }, wait: 3000 },
      { line: [2, 12, 19, 20], say: 'lint はテストを必要としないので、並行して動く<b>ジョブ</b>に作業を分けます。各ジョブはそれぞれ ' + FP_SETUP + ' 分のセットアップを負担します。経過時間： ' + FP_SPLIT + ' 分。', run: function (a) {
        var b = B(a);
        b.add(keys('fp-b', 5), 'dim');
        b.show('fp-ah fp-rl0 fp-rl1 fp-rl5 fp-r0s fp-r0w fp-r1s fp-r1w fp-r5s fp-r5w fp-wall');
        fpNew(b, FP_SETUP, 1);
        fpStat(b, 1, FP_SPLIT + ' 分');
      }, wait: 3200 },
      { line: [14, 15, 17, 18], say: 'テストは最長のジョブなので、<b>シャード</b>に分けてランナー ' + FP_SHARDS + ' 台で実行します： ' + fpTest + ' / ' + FP_SHARDS + ' = ' + (fpTest / FP_SHARDS) + ' 分ずつ。経過時間：<b>' + FP_WALL + ' 分</b>。', run: function (a) {
        var b = B(a);
        b.show('fp-rl2 fp-rl3 fp-rl4 fp-r2s fp-r2w fp-r3s fp-r3w fp-r4s fp-r4w');
        fpNew(b, FP_SETUP, FP_SHARDS);
        fpStat(b, 1, FP_WALL + ' 分');
      }, wait: 3200 },
      { line: [19, 20], say: 'build は両方のジョブを <code>needs</code> に指定するので、<b>クリティカルパス</b>は遅いほうのジョブ + build です：max(' + (FP_SETUP + fpLint) + ', ' + (FP_SETUP + fpTest / FP_SHARDS) + ') + ' + (FP_SETUP + fpBuild) + ' = ' + FP_WALL + ' 分。', run: function (a) {
        var b = B(a);
        b.add('fp-r1s fp-r1w fp-r5s fp-r5w', 'glow');
      }, wait: 3000 },
      { line: [12, 15], say: 'トレードオフ：6 つのジョブがそれぞれセットアップを負担するので、プッシュ 1 回あたりのランナー分数は ' + FP_TOTAL + ' → <b>' + FP_RUNNER + '</b> に増えます。人にとっては速くなり、計算資源は少し増えます。', run: function (a) {
        var b = B(a);
        b.rm('fp-r1s fp-r1w fp-r5s fp-r5w', 'glow');
        b.add('fp-r0s fp-r1s fp-r2s fp-r3s fp-r4s fp-r5s', 'glow');
        fpStat(b, 2, FP_RUNNER + ' (+' + (FP_RUNNER - FP_TOTAL) + ')');
      }, wait: 3000 },
      { line: [0], say: '数字で判断します：1 日 ' + FP_PUSHES + ' 回のプッシュで <b>' + FP_SAVED + ' 分（' + (FP_SAVED / 60) + ' 時間）</b>の待ち時間が減り、その代わりランナーが ' + FP_EXTRA + ' 分増えます。迷わず採用です。', run: function (a) {
        var b = B(a);
        b.rm('fp-r0s fp-r1s fp-r2s fp-r3s fp-r4s fp-r5s', 'glow');
        fpStat(b, 3, FP_SAVED / 60 + ' 時間節約');
        b.tone('fp-st', 'green');
      }, wait: 3200 },
      { line: [9], say: 'ロックファイルが変わるとキーも変わります：<b>キャッシュミス</b>です。セットアップが 1 回だけ ' + FP_MISS + ' 分かかるので、そのプッシュは ' + FP_MISS_WALL + ' 分です。それでも変更前より速いです。変更前： ' + FP_TOTAL + '.', run: function (a) {
        var b = B(a);
        fpNew(b, FP_MISS, FP_SHARDS);
        fpStat(b, 1, FP_MISS_WALL + ' 分（ミス）');
      }, wait: 3200 },
      { say: '速いパイプラインは変更を小さく保ちます。数か月ごとに測定しましょう。パイプラインは 1 ステップずつ遅くなっていきます。', run: function (a) {
        var b = B(a);
        fpNew(b, FP_SETUP, FP_SHARDS);
        fpStat(b, 1, FP_WALL + ' 分');
        b.show('fp-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= R3. SLOs and error budgets ======================= */
  var SLO = 0.999, SLO_DAYS = 30, SLO_VALID = 12000000, SLO_BASE = 100, SLO_TODAY = 20, SLO_FREEZE = 0.20;
  var SLO_INC = [{ k: 'INC-311', d: 6, n: 2850 }, { k: 'INC-318', d: 13, n: 3900 }, { k: 'INC-322', d: 18, n: 1450 }];
  var WINDOW_H = SLO_DAYS * 24;
  var SLO_ALLOWED = Math.round((1 - SLO) * SLO_VALID);
  var SLO_OUTAGE = (1 - SLO) * WINDOW_H * 60;                      /* minutes of total outage */
  var sloUsed = function (d) {
    return SLO_BASE * d + SLO_INC.filter(function (x) { return x.d <= d; }).reduce(function (s, x) { return s + x.n; }, 0);
  };
  var sloLeft = function (d) { return 1 - sloUsed(d) / SLO_ALLOWED; };
  var burn = function (err) { return err / (1 - SLO); };
  var usedBy = function (rate, hours) { return rate * hours / WINDOW_H; };
  var SLO_RULES = [['1h', 14.4, 1, '呼び出し'], ['6h', 6, 6, '呼び出し'], ['3d', 1, 72, 'チケット']];
  var SLO_NOW = 0.0144, SLO_NOW_BURN = burn(SLO_NOW), SLO_EMPTY_H = WINDOW_H / SLO_NOW_BURN;
  var SLO_REST = SLO_ALLOWED - sloUsed(SLO_TODAY), SLO_REST_BASE = SLO_BASE * (SLO_DAYS - SLO_TODAY);
  var SLO_AVG_INC = Math.round(SLO_INC.reduce(function (s, x) { return s + x.n; }, 0) / SLO_INC.length);
  var pc = function (v) { return Math.round(v * 100) + '%'; };
  if (SLO_ALLOWED !== 12000 || Math.round(SLO_OUTAGE) !== 43 || sloUsed(SLO_TODAY) !== 10200 || pc(sloLeft(SLO_TODAY)) !== '15%' ||
      !near(SLO_NOW_BURN, 14.4) || Math.round(SLO_EMPTY_H) !== 50 || SLO_REST !== 1800 || SLO_REST_BASE !== 1000 || SLO_AVG_INC !== 2733 ||
      pc(usedBy(14.4, 1)) !== '2%' || pc(usedBy(6, 6)) !== '5%' || pc(usedBy(1, 72)) !== '10%' ||
      !(sloLeft(SLO_TODAY) < SLO_FREEZE) || !(SLO_REST_BASE < SLO_REST) || !(SLO_REST_BASE + SLO_AVG_INC > SLO_REST)) throw new Error('do-slo-error-budget: data');
  var sgx = function (d) { return 44 + d * 13.5; };
  var sgy = function (p) { return 166 - p * 150; };
  var sseg = function (d0, d1) {
    return range(d1 - d0 + 1).map(function (j) { return (j ? 'L ' : 'M ') + sgx(d0 + j) + ' ' + sgy(sloLeft(d0 + j)).toFixed(1); }).join(' ');
  };
  var SLO_CODE = [
    'SLO = 0.999          # checkout, 30 days',
    'WINDOW_H = 30 * 24   # 720 hours',
    '',
    'def sli(good, valid):',
    '    return good / valid       # good share',
    '',
    'def budget(valid):',
    '    return (1 - SLO) * valid  # may fail',
    '',
    'def burn_rate(err):',
    '    return err / (1 - SLO)    # 1 = on pace',
    '',
    'ALERTS = [  # window, burn, action',
    '    ("1h", 14.4, "page"),    # 2% of budget',
    '    ("6h", 6.0, "page"),     # 5% of budget',
    '    ("3d", 1.0, "ticket"),   # 10% of budget',
    ']',
    '',
    'allowed = budget(12_000_000)  # 12,000',
    'spent = 100*20 + sum(INCIDENTS)  # day 20',
    'left = 1 - spent / allowed    # 0.15',
    'if left < 0.20:',
    '    freeze_risky_releases()  # agreed rule'
  ];

  S.push({
    level: 'pro', id: 'do-slo-error-budget', title: 'SLO とエラーバジェット', pillar: '信頼性', file: 'slo.py', lang: 'python',
    tag: '<b>SLO</b> は「どれだけ信頼できれば十分か」を定めます。100% との差は変更に使える<b>エラーバジェット</b>で、それを使い切ったときのルールも決めておきます。',
    code: SLO_CODE.join('\n'),
    html:
      It('slo-c', 20, 36, '<div class="hd">SLO · checkout</div>' +
        kv('slo-k0', 'SLI', '成功 ÷ 有効なリクエスト') + kv('slo-k1', '目標', '99.9% · ' + SLO_DAYS + ' 日') +
        kv('slo-k2', '有効リクエスト', num(SLO_VALID), 'hidden') + kv('slo-k3', 'エラーバジェット', num(SLO_ALLOWED) + ' 件の失敗', 'amber hidden') +
        kv('slo-k4', '完全停止に換算', '≈ ' + Math.round(SLO_OUTAGE) + ' 分', 'hidden'), { w: 262, cls: 'card blue' }) +
      It('slo-g', 300, 36, '<div class="hd">残りのエラーバジェット · 30 日間のウィンドウ</div>' +
        '<svg class="ddo-p-svg" width="456" height="186" viewBox="0 0 456 186" aria-hidden="true">' +
          path('slo-ax', 'M 44 12 L 44 166 L 452 166', 'ddo-p-axis') +
          path('slo-fz', 'M 44 ' + sgy(SLO_FREEZE) + ' L 452 ' + sgy(SLO_FREEZE), 'ddo-p-thr ddo-p-off') +
          txt('slo-fzt', 50, sgy(SLO_FREEZE) - 6, '20% 未満で凍結', 'ddo-p-red ddo-p-off', 'start') +
          txt('', 36, sgy(1) + 4, '100%', '', 'end') + txt('', 36, sgy(0.5) + 4, '50%', '', 'end') + txt('', 36, sgy(0) + 4, '0%', '', 'end') +
          [0, 10, 20, 30].map(function (d) { return txt('', sgx(d), 182, 'day ' + d); }).join('') +
          path('slo-l0', sseg(0, 5), 'wire ddo-p-line blue') +
          path('slo-l1', sseg(5, 12), 'wire ddo-p-line blue') +
          path('slo-l2', sseg(12, 17), 'wire ddo-p-line amber') +
          path('slo-l3', sseg(17, SLO_TODAY), 'wire ddo-p-line red') +
          SLO_INC.map(function (x, k) {
            return '<g' + hid('slo-i' + k) + ' class="ddo-p-off">' +
              '<circle class="ddo-p-inc" cx="' + sgx(x.d) + '" cy="' + sgy(sloLeft(x.d)).toFixed(1) + '" r="9"/>' +
              txt('', sgx(x.d), (sgy(sloLeft(x.d)) + 4).toFixed(1), String(k + 1), 'ddo-p-incn') +
              '<circle class="ddo-p-inc" cx="340" cy="' + (26 + k * 20) + '" r="8"/>' +
              txt('', 340, 30 + k * 20, String(k + 1), 'ddo-p-incn') +
              txt('', 354, 30 + k * 20, 'day ' + x.d + ' · −' + pc(x.n / SLO_ALLOWED), 'ddo-p-red', 'start') + '</g>';
          }).join('') +
          '<circle' + hid('slo-now') + ' class="ddo-p-dot ddo-p-off" cx="' + sgx(SLO_TODAY) + '" cy="' + sgy(sloLeft(SLO_TODAY)).toFixed(1) + '" r="5"/>' +
        '</svg>', { w: 480, cls: 'card purple hidden' }) +
      It('slo-b', 20, 216, '<div class="hd">バーンレートアラート</div>' +
        SLO_RULES.map(function (r, k) {
          return '<div class="ddo-p-rule"' + hid('slo-r' + k) + '><i>' + r[0] + '</i><b>' + r[1] + '×</b><span>' + pc(usedBy(r[1], r[2])) + ' のバジェット消費</span><em>' + r[3] + '</em></div>';
        }).join('') +
        kv('slo-nw', '現在 · 直近 1 時間', '1.44% → ' + SLO_NOW_BURN.toFixed(1) + '×', 'red hidden'), { w: 262, cls: 'card amber hidden' }) +
      It('slo-p', 300, 284, '<div class="ddo-p-two"><div>' +
        kv('slo-p0', '消費 · Day ' + SLO_TODAY, num(sloUsed(SLO_TODAY)) + ' · ' + pc(1 - sloLeft(SLO_TODAY))) +
        kv('slo-p1', 'left', num(SLO_REST) + ' · ' + pc(sloLeft(SLO_TODAY)), 'red') +
        kv('slo-p2', 'next ' + (SLO_DAYS - SLO_TODAY) + ' 日間 · インシデントなし', '−' + num(SLO_REST_BASE), 'hidden') +
        '</div><div class="ddo-p-verdict red"' + hid('slo-vd') + '><b>リリース凍結</b><span>信頼性の作業のみ</span></div></div>',
        { w: 480, cls: 'card red hidden' }) +
      moral('slo-moral', 398, '先にバジェットに合意し、あとは数字に決めさせる'),
    steps: [
      { line: [0, 3, 4], say: 'Kumo Mart は checkout の <b>SLI</b> を 1 つ選びます：有効なリクエストのうち成功した割合です。<b>SLO</b> では、30 日間でその 99.9% が成功しなければなりません。', run: function (a) {
        B(a).add('slo-k0 slo-k1', 'glow');
      }, wait: 3000 },
      { line: [6, 7, 18], say: '100% との差が<b>エラーバジェット</b>です： ' + num(SLO_VALID) + ' リクエストの 0.1% = <b>' + num(SLO_ALLOWED) + '</b> 件の失敗、完全停止に換算して約 ' + Math.round(SLO_OUTAGE) + ' 分です。', run: function (a) {
        var b = B(a);
        b.rm('slo-k0 slo-k1', 'glow');
        b.show('slo-k2 slo-k3 slo-k4'); b.add('slo-k3', 'glow');
      }, wait: 3000 },
      { line: [19], say: 'Day 1〜5 は平穏です：1 日あたり約 ' + SLO_BASE + ' 件の失敗。バジェットはゆっくり減り、残りは ' + pc(sloLeft(5)) + ' です。', run: function (a) {
        var b = B(a);
        b.rm('slo-k3', 'glow');
        b.show('slo-g'); b.draw('slo-l0');
      }, wait: 2800 },
      { line: [19], say: 'Day ' + SLO_INC[0].d + '：不良リリースで ' + num(SLO_INC[0].n) + ' 件の checkout が失敗します。ひと朝で月間バジェットの <b>' + pc(SLO_INC[0].n / SLO_ALLOWED) + '</b> を使います。', run: function (a) {
        var b = B(a);
        b.draw('slo-l1'); b.on('slo-i0');
      }, wait: 3000 },
      { line: [19], say: 'Day ' + SLO_INC[1].d + '：データベースのフェイルオーバーでさらに ' + num(SLO_INC[1].n) + ' 件。線は一定のペースを大きく下回りました。', run: function (a) {
        var b = B(a);
        b.draw('slo-l2'); b.on('slo-i1');
      }, wait: 3000 },
      { line: [19, 20], say: 'Day ' + SLO_INC[2].d + '：証明書の期限切れで ' + num(SLO_INC[2].n) + ' 件の失敗。Day ' + SLO_TODAY + ', <b>' + pc(1 - sloLeft(SLO_TODAY)) + '</b> のバジェットを使い切りました。', run: function (a) {
        var b = B(a);
        b.draw('slo-l3'); b.on('slo-i2 slo-now slo-fz slo-fzt');
      }, wait: 3000 },
      { line: [9, 10, 12, 13, 14, 15], say: '<b>バーンレート</b> = エラー率 ÷ 0.1%。直近 1 時間のエラーは 1.44% なので、バーンレートは ' + SLO_NOW_BURN.toFixed(1) + '×。このペースではバジェット全体が ' + Math.round(SLO_EMPTY_H) + ' 時間しかもちません。だから呼び出しが来ます。', run: function (a) {
        var b = B(a);
        b.show('slo-b');
        b.later(600, function () { b.show('slo-nw'); b.tone('slo-r0', 'red'); b.add('slo-r0', 'glow'); });
      }, wait: 3400 },
      { line: [20, 21, 22], say: '<b>' + pc(sloLeft(SLO_TODAY)) + '</b> しか残っておらず、20% のラインを下回っています。数か月前にプロダクトと合意したポリシーはこう定めています：<b>リスクのあるリリースを凍結する</b>。', run: function (a) {
        var b = B(a);
        b.rm('slo-r0', 'glow');
        b.show('slo-p'); b.flash('slo-vd', 'shake');
      }, wait: 3200 },
      { line: [21, 22], say: '数字を確認します：残りの失敗許容数は ' + num(SLO_REST) + ' 件。平穏な 10 日間で ' + num(SLO_REST_BASE) + '件を使いますが、平均的なインシデントが 1 回（' + num(SLO_AVG_INC) + '）起きれば SLO を破ります。そこでチームはまずフェイルオーバーを直します。', run: function (a) {
        var b = B(a);
        b.show('slo-p2');
      }, wait: 3400 },
      { say: 'バジェットが残っていれば速く出荷する。使い切ったらペースを落として直す。感情で議論しない。', run: function (a) {
        B(a).show('slo-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= R4. Migrating to Kubernetes ======================= */
  /* name, VMs, CPU cores used (average), stateful, risk (1 low .. 3 high) */
  var KM = [['web', 3, 0.9, false, 1], ['api', 3, 1.4, false, 2], ['search', 2, 1.1, false, 2],
    ['worker', 2, 0.8, false, 1], ['payments', 1, 0.4, false, 3], ['postgres', 1, 1.6, true, 3]];
  var KM_VM = 140, KM_NODE = 190, KM_CP = 75, KM_VM_CORES = 2, KM_NODE_CORES = 4, KM_FILL = 0.7, KM_PEAK = 1.3, KM_MIG = 9000;
  var KM_MOVE = KM.map(function (s, k) { return k; }).filter(function (k) { return !KM[k][3]; })
    .sort(function (x, y) { return KM[x][4] - KM[y][4] || x - y; });
  var KM_KEEP = KM.map(function (s, k) { return k; }).filter(function (k) { return KM[k][3]; });
  var KM_VMS = KM.reduce(function (s, x) { return s + x[1]; }, 0);
  var KM_USED = KM.reduce(function (s, x) { return s + x[2]; }, 0);
  var KM_UTIL = KM_USED / (KM_VMS * KM_VM_CORES);
  var KM_CORES = KM_MOVE.reduce(function (s, k) { return s + KM[k][2]; }, 0) * KM_PEAK;
  var KM_NODES = Math.max(3, Math.ceil(KM_CORES / (KM_NODE_CORES * KM_FILL)));
  var KM_BEFORE = KM_VMS * KM_VM;
  var KM_AFTER = KM_NODES * KM_NODE + KM_CP + KM_KEEP.reduce(function (s, k) { return s + KM[k][1]; }, 0) * KM_VM;
  var KM_SAVE = KM_BEFORE - KM_AFTER, KM_PAYBACK = KM_MIG / KM_SAVE;
  var KM_MEM = { peak: 310, limit: 256, fixed: 512 };
  if (KM_MOVE.join() !== '0,3,1,2,4' || KM_KEEP.join() !== '5' || KM_VMS !== 12 || Math.round(KM_UTIL * 100) !== 26 ||
      Math.abs(KM_CORES - 5.98) > 1e-9 || KM_NODES !== 3 || KM_BEFORE !== 1680 || KM_AFTER !== 785 || KM_SAVE !== 895 ||
      Math.round(KM_PAYBACK) !== 10 || !(KM_MEM.peak > KM_MEM.limit && KM_MEM.peak < KM_MEM.fixed)) throw new Error('do-k8s-migration: data');
  var KM_SLOT = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1]];          /* by move order: [node, slot] */
  var kmRy = function (k) { return 62 + k * 30; };
  var knx = function (n) { return 424 + n * 119; };
  var KM_CODE = [
    'import math',
    'SERVICES = [  # name VMs cores stateful risk',
    '    ("web",      3, 0.9, False, 1),',
    '    ("api",      3, 1.4, False, 2),',
    '    ("search",   2, 1.1, False, 2),',
    '    ("worker",   2, 0.8, False, 1),',
    '    ("payments", 1, 0.4, False, 3),',
    '    ("postgres", 1, 1.6, True,  3)]',
    'VM, NODE, CONTROL = 140, 190, 75  # $/month',
    'NODE_CORES, FILL, PEAK = 4, 0.7, 1.3',
    'move = [s for s in SERVICES if not s[3]]',
    'move.sort(key=lambda s: s[4])  # low risk',
    'keep = [s for s in SERVICES if s[3]]',
    'cores = sum(s[2] for s in move) * PEAK',
    'nodes = max(3, math.ceil(',
    '    cores / (NODE_CORES * FILL)))',
    'before = sum(s[1] for s in SERVICES) * VM',
    'after = (nodes * NODE + CONTROL',
    '         + sum(s[1] for s in keep) * VM)',
    'payback = 9000 / (before - after)  # months',
    'for svc in move:           # one at a time',
    '    for pct in (10, 50, 100):  # % on k8s',
    '        shift(svc, pct)',
    '        if errors(svc) > 0.01:  # roll back',
    '            shift(svc, 0); break'
  ];
  var kmShift = function (b, k, pct, t) {
    b.text('km-shn', KM[k][0]);
    b.css('km-bar-k', 'width', pct + '%');
    b.text('km-pct-v', String(pct));
    b.tone('km-sh', t);
  };
  /* service k now runs on Kubernetes: chip on its node, VMs off */
  var kmMoved = function (b, k, t) {
    var o = KM_MOVE.indexOf(k);
    b.show('km-pd' + o); b.tone('km-pd' + o, t || 'blue');
    b.add(keys('km-v' + k + '-', KM[k][1]), 'ddo-p-gone');
    b.set('km-o' + k, '✓ 移行済み'); b.tone('km-o' + k, 'green');
  };

  S.push({
    level: 'pro', id: 'do-k8s-migration', title: 'Kubernetes への移行計画', pillar: 'プラットフォーム', file: 'plan.py', lang: 'python',
    tag: '移行は数字を伴う計画です：何を移し何を残すか、どの<b>順序</b>で進めるか、<b>クラスター</b>の規模、いつ<b>元が取れる</b>か。',
    code: KM_CODE.join('\n'),
    html:
      It('km-vz', 20, 36, '<span class="region-l">現在 · 仮想マシン</span>', { w: 372, h: 236, cls: 'region' }) +
      KM.map(function (s, k) {
        return It('km-n' + k, 32, kmRy(k), s[0], { w: 78, h: 24, cls: 'ddo-p-svc' }) +
          range(s[1]).map(function (v) { return It('km-v' + k + '-' + v, 112 + v * 34, kmRy(k), '', { w: 28, h: 24, cls: 'ddo-p-vm ' + (s[3] ? 'amber' : 'blue') }); }).join('') +
          It('km-c' + k, 218, kmRy(k), s[2] + ' コア', { w: 74, h: 24, cls: 'ddo-p-cpu' }) +
          It('km-o' + k, 298, kmRy(k), '–', { w: 84, h: 24, cls: 'ddo-p-ord gray hidden' });
      }).join('') +
      It('km-ut', 32, 246, 'CPU 使用量： ' + KM_USED.toFixed(1) + ' / ' + (KM_VMS * KM_VM_CORES) + ' コア（' + Math.round(KM_UTIL * 100) + '%)', { w: 348, cls: 'ddo-p-note' }) +
      It('km-cz', 408, 36, '<span class="region-l">Kubernetes · ' + KM_NODES + ' ノード</span>', { w: 372, h: 236, cls: 'region hidden' }) +
      range(KM_NODES).map(function (n) {
        return It('km-nd' + n, knx(n), 62, '<div class="hd">node-' + (n + 1) + '</div><small>' + KM_NODE_CORES + ' コア</small>', { w: 108, h: 128, cls: 'card gray ddo-p-node hidden' });
      }).join('') +
      KM_MOVE.map(function (k, o) {
        return It('km-pd' + o, knx(KM_SLOT[o][0]) + 8, 112 + KM_SLOT[o][1] * 34, KM[k][0], { w: 92, h: 26, cls: 'ddo-p-pod blue hidden' });
      }).join('') +
      It('km-eq', 420, 200, '<div>need ' + KM_CORES.toFixed(2) + ' コア（ピーク ×' + KM_PEAK + ')</div><div>' + (KM_NODE_CORES * KM_FILL).toFixed(1) + ' per node at ' + Math.round(KM_FILL * 100) + '% → <b>' +
        KM_NODES + ' ノード</b>（ゾーンごとに 1 つ）</div>', { w: 350, cls: 'ddo-p-note ddo-p-eq hidden' }) +
      It('km-cost', 20, 286, kv('km-k0', '現在 · ' + KM_VMS + ' 台の VM', money(KM_BEFORE) + ' / 月') +
        kv('km-k1', '移行後 · k8s + VM 1 台', '–') + kv('km-k2', '回収期間', '–'),
        { w: 300, cls: 'card gray' }) +
      It('km-sh', 336, 286, '<div class="hd">トラフィック移行 · <span' + hid('km-shn') + '>–</span></div>' +
        '<div class="ddo-p-split"><i' + hid('km-bar-k') + '></i></div>' +
        '<div class="ddo-p-legend"><span>VMs</span><b><span' + hid('km-pct-v') + '>0</span>% が Kubernetes</b></div>' +
        kv('km-hs', '状態', '–'), { w: 444, cls: 'card blue hidden' }) +
      moral('km-moral', 398, '簡単でリスクの低い部分から移し、常に戻る道を残す'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6, 7], say: 'Kumo Mart は 6 つのサービスを <b>' + KM_VMS + ' 台の VM</b> で運用し、月に ' + money(KM_BEFORE) + ' かかっていますが、CPU は ' + Math.round(KM_UTIL * 100) + '% しか使っていません。デプロイにはスクリプトで 40 分かかります。', run: function (a) {
        B(a).add('km-ut', 'glow');
      }, wait: 3000 },
      { line: [10, 12], say: 'すべてを移すべきではありません。<b>postgres</b> はデータ、バックアップ、フェイルオーバーを自分の VM で保ちます。ステートレスな 5 つのサービスは移せます。', run: function (a) {
        var b = B(a);
        b.rm('km-ut', 'glow');
        b.show(keys('km-o', 6));
        KM.forEach(function (s, k) { b.text('km-o' + k, s[3] ? '残留' : '移行'); b.tone('km-o' + k, s[3] ? 'amber' : 'blue'); });
      }, wait: 3000 },
      { line: [10, 11], say: 'リスクの低い順に並べます： ' + KM_MOVE.map(function (k) { return KM[k][0]; }).join(', ') + '。<b>payments</b> は最後、チームが慣れてからです。', run: function (a) {
        var b = B(a);
        KM_MOVE.forEach(function (k, o) { b.text('km-o' + k, '#' + (o + 1) + ' 移行'); });
      }, wait: 3000 },
      { line: [9, 13, 14, 15], say: 'クラスターのサイズを決めます：ピークの余裕を含めて ' + KM_CORES.toFixed(2) + ' コア。ノードあたり 4 コアの 70% で計算すると ' + (KM_CORES / (KM_NODE_CORES * KM_FILL)).toFixed(2) + ' ノードなので <b>' + KM_NODES + '</b> ノード、ゾーンごとに 1 つです。', run: function (a) {
        var b = B(a);
        b.show('km-cz ' + keys('km-nd', KM_NODES) + ' km-eq');
      }, wait: 3200 },
      { line: [20, 21, 22], say: '<b>' + KM[KM_MOVE[0]][0] + '</b> が最初に移ります。トラフィックを 10% → 50% → 100% と移す間は両方で動きます。エラーは正常なままなので、その VM を停止します。', run: function (a) {
        var b = B(a), k = KM_MOVE[0];
        b.show('km-sh');
        kmShift(b, k, 10, 'blue'); b.set('km-hs-v', 'エラー 0.2% ✓');
        b.later(700, function () { kmShift(b, k, 50, 'blue'); });
        b.later(1400, function () { kmShift(b, k, 100, 'green'); kmMoved(b, k); });
      }, wait: 3200 },
      { line: [20, 21, 22], say: '同じ手順を ' + KM_MOVE.slice(1, 4).map(function (k) { return KM[k][0]; }).join(', ') + 'にも行います。どれも小さく、どれも 1 分で元に戻せます。', run: function (a) {
        var b = B(a);
        KM_MOVE.slice(1, 4).forEach(function (k, j) {
          b.later(j * 600, function () { kmShift(b, k, 100, 'green'); kmMoved(b, k); });
        });
      }, wait: 3200 },
      { line: [23, 24], say: '<b>payments</b> を 10% にすると、Pod が何度も再起動します。<code>OOMKilled</code>：ピーク時に ' + KM_MEM.peak + ' Mi 必要なのに、上限は ' + KM_MEM.limit + ' Mi です。0% に戻します。VM はまだ動いています。', run: function (a) {
        var b = B(a), k = KM_MOVE[4], o = 4;
        kmShift(b, k, 10, 'red'); b.set('km-hs-v', 'OOMKilled · ' + KM_MEM.peak + ' Mi > ' + KM_MEM.limit + ' Mi');
        b.show('km-pd' + o); b.tone('km-pd' + o, 'red'); b.flash('km-pd' + o, 'shake');
        b.later(1000, function () { kmShift(b, k, 0, 'red'); b.hide('km-pd' + o); });
      }, wait: 3400 },
      { line: [20, 21, 22], say: '修正：メモリの上限を ' + KM_MEM.fixed + ' Mi に上げて再挑戦します。今回は 10% → 50% → 100% でも正常です。', run: function (a) {
        var b = B(a), k = KM_MOVE[4];
        kmShift(b, k, 10, 'blue'); b.set('km-hs-v', 'limit ' + KM_MEM.fixed + ' Mi ✓');
        b.later(700, function () { kmShift(b, k, 50, 'blue'); });
        b.later(1400, function () { kmShift(b, k, 100, 'green'); kmMoved(b, k); });
      }, wait: 3200 },
      { line: [16, 17, 18, 19], say: '移行後： ' + KM_NODES + ' ノード × ' + money(KM_NODE) + ' + ' + money(KM_CP) + ' コントロールプレーン + postgres ' + money(KM_VM) + ' = <b>' + money(KM_AFTER) + '</b>。月に ' + money(KM_SAVE) + ' の節約になるので、 ' + money(KM_MIG) + ' の作業（エンジニア 6 人週）は約 <b>' + Math.round(KM_PAYBACK) + ' か月</b>で回収できます。', run: function (a) {
        var b = B(a);
        b.set('km-k1-v', money(KM_AFTER) + ' / 月'); b.set('km-k2-v', '≈ ' + Math.round(KM_PAYBACK) + ' か月');
        b.tone('km-cost', 'green'); b.tone('km-k1 km-k2', 'green');
      }, wait: 3600 },
      { say: '理由はお金だけではありません。デプロイは数分で終わるようになりました。ただし、計画で元が取れないなら、VM に留まるのも立派な答えです。', run: function (a) {
        B(a).show('km-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'do-incident-response': {
      facts: [
        ['MTTA', '平均応答時間：アラートから人が担当するまで'],
        ['MTTR', '平均解決（復旧）時間。アラートから、できれば影響が始まった時点から測る'],
        ['重大度', 'バグの難しさではなく顧客への影響で決める：SEV1 = 多くのユーザーで中核機能が停止'],
        ['インシデントリード', '調整して判断する役。普通は自分で修正を<b>打ち込まない</b>'],
        ['ブレームレス', 'ポストモーテムでは、ミスをしたのが誰かではなく、どのシステムやプロセスがミスを通してしまったかを問う']
      ],
      pitfalls: [
        '顧客にまだエラーが出ているのに根本原因を探すこと。まずロールバックするか機能をオフにする。',
        'リード不在のまま全員が同じチャンネルでデバッグし、2 人が同時に本番環境を変更すること。',
        '状況の更新がないこと。サポートと顧客は推測するしかなく、オンコールは絶えず邪魔される。',
        '担当者や期限のないポストモーテムのアクションアイテム。同じインシデントがまた起きる。'
      ],
      uses: [
        'アラートごとに書かれたランブックを備えたオンコールのローテーション。',
        'インシデントごとに開くチャットチャンネルとタイムライン、そして公開ステータスページ。',
        '最初の緩和策としてのロールバック、フィーチャーフラグのキルスイッチ、トラフィックの移行。'
      ],
      interview: [
        { q: '根本原因を見つける前に緩和するのはなぜですか？', a: '影響が続く 1 分ごとに、顧客とお金が失われます。ロールバックやキルスイッチなら普通は数分でサービスが戻り、根本原因はその後、ログやトレースが残っている状態で落ち着いて探せます。' },
        { q: 'ポストモーテムをブレームレスにするものは何で、なぜそれが重要なのですか？', a: '誰かを原因として名指しせずに、何が起きたか、どんな条件がそれを許したかを記述することです。そうすれば人は正直に早く報告するので、チームはミスを隠す代わりに本当の欠落（足りないテスト、アラート、カナリア）を見つけられます。' }
      ]
    },
    'do-faster-pipeline': {
      facts: [
        ['クリティカルパス', '依存し合うジョブの最も長いつながり。これが実際の経過時間を決める'],
        ['依存関係のキャッシュ', 'ダウンロード済みのパッケージを再利用する。依存関係が変わると更新されるよう、ロックファイルのハッシュをキーにする'],
        ['テストのシャーディング', '1 つのテストスイートを N 台のランナーに分割する。各ランナーはテストの約 1/N を実行する'],
        ['経過時間とランナー分数', '並列ジョブは待ち時間を減らすが、各ジョブがセットアップを負担するので計算量は増えることがある'],
        ['早く失敗させる（fail fast）', '速いチェック（lint、型チェック）を先に実行し、ほとんどの失敗が 1〜2 分で分かるようにする']
      ],
      pitfalls: [
        'クリティカルパス上にないステップを最適化すること。合計は変わらない。',
        '変わらないキャッシュキー。ビルドが古い依存関係を使ってしまう。',
        'テストを時間ではなくファイル数で分けたため、長さが大きく異なるシャード。',
        '不安定なテスト（flaky test）：ランナーが増えると偶然の失敗の機会も増える。直すか隔離する。'
      ],
      uses: [
        '実行間でパッケージフォルダーと Docker レイヤーをキャッシュする。',
        'テストのシャーディングや複数バージョンの同時テストのための matrix ジョブ。',
        '大きなモノレポで、変更の影響を受けるテストだけを実行する。'
      ],
      interview: [
        { q: 'パイプラインに 40 分かかります。どこから始めますか？', a: 'まず各ステップを測定します。次にクリティカルパス上の大きな項目を削ります：依存関係のインストールをキャッシュし、独立したジョブを並列で実行し、最も長いテストスイートをシャードに分け、速いチェックを前に移して失敗が早く分かるようにします。' },
        { q: 'パイプラインを速くすると、コストが上がることはありますか？', a: 'はい。並列ジョブはそれぞれチェックアウトとセットアップを負担するので、経過時間が減る一方で、ランナー分数の合計は増えることがあります。開発者の待ち時間のほうがランナーの時間よりはるかに高くつくので、普通はそれだけの価値があります。' }
      ]
    },
    'do-slo-error-budget': {
      facts: [
        ['SLI', '良いイベントの割合を測ったもの。例：成功したリクエスト ÷ 有効なリクエスト'],
        ['SLO', 'ある期間における SLI の目標。例：30 日間で 99.9%'],
        ['エラーバジェット', '期間内のイベントの 1 − SLO。「使ってよい」失敗の数'],
        ['バーンレート', 'エラー率 ÷ (1 − SLO)。1× なら期間の終わりにちょうどバジェットを使い切る'],
        ['マルチウィンドウのアラート', '速い消費（1 時間で 14.4×）は呼び出し、遅い消費（3 日間で 1×）はチケット']
      ],
      pitfalls: [
        '目標を 100% にすること。どんな変更も安全ではなくなり、チームは出荷をやめてしまう。',
        'ユーザーが感じるもの（成功、レイテンシ）ではなく、サーバーの CPU を測ること。',
        'バジェットの消費ではなくエラーのスパイクごとにアラートを出し、オンコールがノイズに溺れること。',
        '事前に誰も合意していないバジェットポリシー。初めて効いてきたときに無視される。'
      ],
      uses: [
        'いつリリースのペースを落として信頼性の作業に投資するかを決める。',
        'エンジニアリングとプロダクトで共有する SLO ダッシュボード。',
        '2 つのウィンドウでのバーンレートに基づくアラートルール。'
      ],
      interview: [
        { q: 'SLO と SLA の違いは何ですか？', a: 'SLO はチームが目指す社内の目標です。SLA は顧客との契約で、守れなければペナルティがあります。普通は SLO のほうが厳しく、SLA が危うくなる前にチームが対応できるようにします。' },
        { q: '固定のエラー率ではなくバーンレートでアラートを出すのはなぜですか？', a: 'バーンレートはアラートをバジェットに結びつけます。短く鋭いスパイクも、長く緩やかな漏れも、SLO を脅かすときだけ呼び出します。ノイズを減らしつつ、ゆっくり進む問題も捕まえられます。' }
      ]
    },
    'do-k8s-migration': {
      facts: [
        ['ステートレスから先に', 'ディスクにデータを持たないサービスは、移すのが最も簡単で安全'],
        ['ビンパッキング', '多くの小さなワークロードが、より少数の大きなノードを共有し、使用率が上がる'],
        ['リクエストとリミット', 'requests はスケジューリングのために CPU とメモリを予約する。メモリのリミットを超えると Pod は OOMKilled になる'],
        ['トラフィックの移行', '新旧を並べて動かし、トラフィックを少しずつ移す'],
        ['投資回収期間', '一度きりの移行コスト ÷ 月々の節約額 = 元が取れるまでの月数']
      ],
      pitfalls: [
        '「最も重要な」サービスだからと、データベースを最初に移すこと。',
        '実際のピーク使用量を測らずに、VM のサイズを Pod のリミットにそのまま写すこと。',
        '古い VM に戻る手段のない一斉切り替え（ビッグバン）。',
        '人のコストを忘れること：誰かがクラスターを運用し、アップグレードしなければならない。'
      ],
      uses: [
        '1 度に 1 サービスずつ進めるストラングラー型の移行。',
        '段階的にトラフィックを移すための重み付き DNS やロードバランサーのルール。',
        'アプリはコンテナに移し、状態はマネージドデータベースに置いておく。'
      ],
      interview: [
        { q: 'どの順番でサービスを Kubernetes に移行しますか？', a: 'ステートレスでリスクが低く、テストが充実したサービスから始め、チームが安全なもので学べるようにします。payments のような重要な経路は後にし、ステートフルなシステムは最後か、移さないこともあります。マネージドデータベースのほうが適していることがよくあります。' },
        { q: 'Pod が OOMKilled で再起動を繰り返します。これは何を意味し、どうしますか？', a: 'コンテナがリミットより多くのメモリを使ったので、カーネルが強制終了しました。必要ならトラフィックを戻し、実際のピークメモリを測り、それより上にリミット（とリクエスト）を設定し、リークがないか確認します。' }
      ]
    }
  });
})();
