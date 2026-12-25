/* Building with AI APIs track — Advanced lessons (level 'adv'): retries & rate limits, prompt caching,
 * batching offline work, cost / latency / model choice.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * `client` in the code is a generic, provider-neutral stand-in, not a real SDK.
 * All prices, limits and discounts are fictional EXAMPLE terms; real providers differ.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Every class and id starts with taiapis-a- (CSS: advanced.css).
 * People, companies and figures are fictional examples (PaperKite is a made-up Tokyo SaaS). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var usd = function (v, d) {
    var p = Math.abs(v).toFixed(d || 0).split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (v < 0 ? '−' : '') + '$' + p.join('.');
  };
  var cents = function (v) { return Math.round(v * 100) / 100; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'taiapis-a-note gray hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  /* paint(a, list): show exactly the listed ids of this lesson, hide the rest */
  var painter = function (all) {
    return function (a, shown) {
      var on = [].concat(shown || []).join(' ').split(/\s+/).filter(Boolean);
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
  };

  var S = [];

  /* ======================= 1. Retries and rate limits ======================= */
  /* attempt: [start second, HTTP status, wait after it (s), why]; jitter is fixed here so the picture is stable */
  var RL_ATT = [[0, 429, 2.0], [2.0, 503, 2.3], [4.3, 503, 4.7], [9.0, 200, 0]];
  var RL_RA = 2.0;                       /* retry-after header on the 429 */
  var RL_JIT = [0, 0.3, 0.7];            /* random() drawn on attempts 1..3 (attempt 1 used retry-after) */
  var RL_RPM = 50, RL_TPM = 40000, RL_PER = 2000, RL_Q = 30;
  var RL_NOW = Math.min(RL_RPM, Math.floor(RL_TPM / RL_PER)), RL_LATER = RL_Q - RL_NOW;
  (function () {
    var ok = RL_ATT[0][2] === RL_RA;
    for (var n = 2; n <= 3; n++) ok = ok && Math.abs(RL_ATT[n - 1][2] - (Math.pow(2, n - 1) + RL_JIT[n - 1])) < 1e-9;
    for (var k = 1; k < RL_ATT.length; k++) ok = ok && Math.abs(RL_ATT[k][0] - (RL_ATT[k - 1][0] + RL_ATT[k - 1][2])) < 1e-9;
    if (!ok || RL_ATT[3][0] !== 9.0 || RL_NOW !== 20 || RL_LATER !== 10) throw new Error('retries-limits: data drifted');
  })();
  var RL_X0 = 60, RL_PX = 70;                        /* timeline: x = 60 + seconds × 70 */
  var rlX = function (t) { return Math.round(RL_X0 + t * RL_PX); };
  var RL_TN = { 429: 'amber', 503: 'red', 200: 'green' };
  var rlMk = ids('taiapis-a-rl-m', 4), rlW = ids('taiapis-a-rl-w', 3), rlWl = ids('taiapis-a-rl-wl', 3), rlR = ids('taiapis-a-rl-r', 4);
  var RL_WHY = ['<b>2.0 s</b><br>retry-after', '<b>2.3 s</b><br>2 + 0.3 ジッター', '<b>4.7 s</b><br>4 + 0.7 ジッター'];
  var RL_RULE = [
    ['400 · 401 · 404', '不正なリクエスト：直す。再試行しない', 'red'],
    ['429', '多すぎ：retry-after まで待つ', 'amber'],
    ['500 · 502 · 503', 'サーバー混雑：2ⁿ⁻¹ 秒 + ジッターで待つ', 'amber'],
    ['200', '完了：回答を返す', 'green']
  ];
  var RL_ALL = ['taiapis-a-rl-cl', 'taiapis-a-rl-api', 'taiapis-a-rl-lab', 'taiapis-a-rl-tot', 'taiapis-a-rl-lim', 'taiapis-a-rl-n', 'taiapis-a-rl-moral']
    .concat(rlMk, rlW, rlWl, rlR);
  var rlPaint = painter(RL_ALL);
  /* timeline with `m` markers and `w` wait bars; `extra` = more ids to show */
  var rlState = function (a, m, w, extra, apiTxt) {
    var on = ['taiapis-a-rl-cl', 'taiapis-a-rl-api', 'taiapis-a-rl-lab'].concat(rlMk.slice(0, m), rlW.slice(0, w), rlWl.slice(0, w));
    if (m === 4) on.push('taiapis-a-rl-tot');
    rlPaint(a, on.concat(extra || []));
    a.draw('taiapis-a-rl-wire taiapis-a-rl-axis');
    rlW.forEach(function (id, k) { a.css(id, 'width', (k < w ? Math.round(RL_ATT[k][2] * RL_PX) : 0) + 'px'); });
    a.text('taiapis-a-rl-apis', apiTxt);
    a.rm(rlR, 'glow dim');
  };
  var rlHi = function (a, k) { rlR.forEach(function (id, i) { a.add(id, i === k ? 'glow' : 'dim'); }); };
  var rlLimits = function (a, queue) {
    a.css('taiapis-a-rl-b0', 'width', Math.round(100 * RL_NOW / RL_RPM) + '%');
    a.css('taiapis-a-rl-b1', 'width', Math.round(100 * RL_NOW * RL_PER / RL_TPM) + '%');
    range(RL_Q).forEach(function (k) { tone(a, 'taiapis-a-rl-q' + k, queue ? (k < RL_NOW ? 'green' : 'amber') : 'gray'); });
  };

  S.push({
    level: 'adv', id: 'retries-limits', title: 'リトライとレート制限', pillar: '信頼性', file: 'retry.py',
    tag: 'まずステータスコードを読みます。<b>4xx は直す</b>、<b>429 は待つ</b>、<b>5xx はジッター付きで間隔を空ける</b>。そして 1 分あたりのリクエスト数・トークン数の上限を下回るペースで送ります。',
    code: [
      '# client: a generic stand-in, not a real SDK',
      'import random, time',
      'RETRY = {429, 500, 502, 503}       # other 4xx: fix the request',
      'def call(req, max_tries=5):',
      '    for n in range(1, max_tries + 1):',
      '        resp = client.chat(**req)   # resp.status = HTTP code',
      '        if resp.status == 200:',
      '            return resp',
      '        if resp.status not in RETRY:',
      '            raise ValueError(resp.status)',
      '        if "retry-after" in resp.headers:',
      '            wait = float(resp.headers["retry-after"])',
      '        else:',
      '            wait = 2 ** (n - 1) + random.random()',
      '        time.sleep(min(wait, 30))',
      '    raise TimeoutError("gave up after retries")',
      '',
      'RPM, TPM = 50, 40_000                # example limits',
      'per_req = 2_000                      # tokens per request',
      'per_min = min(RPM, TPM // per_req)   # 20',
      'queue = [f"q{i}" for i in range(30)]',
      'now, later = queue[:per_min], queue[per_min:]',
      'print(len(now), len(later))         # 20 10'
    ].join('\n'),
    html: svg(wire('taiapis-a-rl-wire', 'M 196 46 L 580 46', { cls: 'dashed', marker: 'none' }) +
        wire('taiapis-a-rl-axis', 'M 40 160 L 770 160', { cls: 'taiapis-a-axis' })) +
      I('taiapis-a-rl-cl', 20, 16, '<div class="hd">PaperKite アプリ</div><span class="taiapis-a-mono">call(req)</span>', { w: 176, cls: 'card blue hidden' }) +
      I('taiapis-a-rl-api', 580, 16, '<div class="hd">モデル API</div><span class="taiapis-a-mono" id="taiapis-a-rl-apis">–</span>', { w: 200, cls: 'card purple hidden' }) +
      I('taiapis-a-rl-lab', 20, 86, '試行の時間経過 · 秒', { cls: 'label hidden' }) +
      RL_ATT.map(function (t, k) {
        return I('taiapis-a-rl-m' + k, rlX(t[0]) - 38, 112, '#' + (k + 1) + ' · <b>' + t[1] + '</b>', { w: 76, cls: 'taiapis-a-mk ' + RL_TN[t[1]] + ' hidden' });
      }).join('') +
      RL_ATT.slice(0, 3).map(function (t, k) {
        return I('taiapis-a-rl-w' + k, rlX(t[0]), 155, '', { h: 10, cls: 'taiapis-a-wait ' + (k ? 'amber' : 'blue') + ' hidden', style: 'width:0' }) +
          I('taiapis-a-rl-wl' + k, rlX(t[0]), 172, RL_WHY[k], { w: Math.round(t[2] * RL_PX), cls: 'taiapis-a-wl hidden' });
      }).join('') +
      I('taiapis-a-rl-tot', rlX(9) - 65, 172, '<b>9.0 s</b><br>4 回試行、回答 1 件', { w: 130, cls: 'taiapis-a-wl taiapis-a-ok hidden' }) +
      RL_RULE.map(function (r, k) {
        return I('taiapis-a-rl-r' + k, 20, 222 + k * 30, '<b class="taiapis-a-code">' + r[0] + '</b><span>' + r[1] + '</span>', { w: 372, h: 26, cls: 'taiapis-a-rule ' + r[2] + ' hidden' });
      }).join('') +
      I('taiapis-a-rl-lim', 408, 216, '<div class="hd">レート制限 · 例</div>' +
        '<div class="taiapis-a-lim"><i>リクエスト / 分</i><span class="taiapis-a-track"><i id="taiapis-a-rl-b0"></i></span><b>' + RL_NOW + ' / ' + RL_RPM + '</b></div>' +
        '<div class="taiapis-a-lim"><i>トークン / 分</i><span class="taiapis-a-track"><i id="taiapis-a-rl-b1"></i></span><b>' + comma(RL_NOW * RL_PER) + ' / ' + comma(RL_TPM) + '</b></div>' +
        '<div class="taiapis-a-dots">' + range(RL_Q).map(function (k) { return '<i id="taiapis-a-rl-q' + k + '" class="gray"></i>'; }).join('') + '</div>',
        { w: 372, cls: 'card gray hidden' }) +
      noteBox('taiapis-a-rl-n', 20, 346, 760) +
      moral('taiapis-a-rl-moral', '分類し、retry-after に従い、ジッター付きで待ち、上限の下で送る'),
    steps: [
      { line: [3, 4, 5], say: 'PaperKite のアシスタントがモデル API を呼ぶと、<b>429 Too Many Requests</b> が返ってきました。大規模な運用では失敗は日常です。大事なのは、そのあとコードが何をするかです。', run: function (a) {
        rlState(a, 1, 0, [], '429 Too Many Requests');
        a.send('taiapis-a-rl-cl', 'taiapis-a-rl-api', 'chat()');
        a.later(800, function () { a.send('taiapis-a-rl-api', 'taiapis-a-rl-cl', '429', 'bad'); });
      }, wait: 3400 },
      { line: [2, 6, 7, 8, 9], say: 'まず<b>ステータスコードを読みます</b>。400 はリクエスト自体が間違っているので、再試行しても同じエラーを繰り返すだけです。再試行する価値があるのは 429 と 5xx だけです。', run: function (a) {
        rlState(a, 1, 0, rlR, '429 Too Many Requests');
        note(a, 'taiapis-a-rl-n', 'red', '<b>400</b>（壊れた JSON、トークン超過、存在しないモデル名）を再試行すると、クォータを消費したうえで結局失敗します。ログに残してリクエストを直しましょう。');
        a.show('taiapis-a-rl-n');
      }, wait: 3600 },
      { line: [10, 11, 14], say: '429 には <b>retry-after</b> ヘッダーが付くことがよくあります。サーバーがいつ戻ってくればよいかを教えてくれます。ここでは 2 秒なので、ちょうど 2 秒待ちます。', run: function (a) {
        rlState(a, 1, 1, rlR.concat('taiapis-a-rl-n'), '429 · retry-after: 2');
        rlHi(a, 1);
        note(a, 'taiapis-a-rl-n', 'amber', 'サーバーは自分の負荷を知っています。自前の計算式より先に<b>retry-after に従いましょう</b>。');
      }, wait: 3400 },
      { line: [4, 5, 12, 13], say: '2 回目は <b>503</b> で、ヘッダーはありません。指数的に待ち時間を延ばします：2<sup>1</sup> = 2 秒に、ランダムな<b>ジッター</b> 0.3 秒を加えます。', run: function (a) {
        rlState(a, 2, 2, rlR.concat('taiapis-a-rl-n'), '503 Service Unavailable');
        rlHi(a, 2);
        note(a, 'taiapis-a-rl-n', 'amber', '待ち時間 = 2<sup>n−1</sup> + random()：2 回目は <b>2 + 0.3 = 2.3 s</b> 待ちます。');
        a.send('taiapis-a-rl-cl', 'taiapis-a-rl-api', '試行 2');
      }, wait: 3400 },
      { line: [12, 13, 14], say: '3 回目も 503 なので、待ち時間は倍になります：2<sup>2</sup> = 4 秒に、ジッター 0.7 秒。待つたびにサーバーが回復する余裕が増えます。', run: function (a) {
        rlState(a, 3, 3, rlR.concat('taiapis-a-rl-n'), '503 Service Unavailable');
        rlHi(a, 2);
        note(a, 'taiapis-a-rl-n', 'amber', '3 回目は <b>4 + 0.7 = 4.7 s</b> 待ちます。1 回の待ち時間（ここでは 30 秒）と試行回数（ここでは 5 回）には上限を設けます。');
        a.send('taiapis-a-rl-cl', 'taiapis-a-rl-api', '試行 3');
      }, wait: 3400 },
      { line: [6, 7, 15], say: '4 回目は <b>9.0 s</b> の時点で成功します。もし 5 回すべて失敗していたら、無限ループせずに分かりやすいエラーで諦めます。', run: function (a) {
        rlState(a, 4, 3, rlR.concat('taiapis-a-rl-n'), '200 OK');
        rlHi(a, 3);
        note(a, 'taiapis-a-rl-n', 'green', '0 s → 2.0 → 4.3 → <b>9.0 s</b>：4 回の試行で回答 1 件。ユーザーにはエラーではなく「処理中」の表示を見せます。');
        a.send('taiapis-a-rl-api', 'taiapis-a-rl-cl', '200', 'ok');
      }, wait: 3400 },
      { line: [13], say: 'なぜ<b>ジッター</b>が要るのでしょう？ 1,000 個のクライアントが同時に失敗し、全員がちょうど 2 秒待つと、全員が同時にまたサーバーを叩きます。ランダムさがそれを分散させます。', run: function (a) {
        rlState(a, 4, 3, rlR.concat('taiapis-a-rl-n'), '200 OK');
        note(a, 'taiapis-a-rl-n', 'blue', 'ジッターなし → 2、4、8 秒ごとに<b>サンダリングハード</b>（一斉殺到）。ジッターがあれば再試行がばらけて届き、ほとんどが成功します。');
      }, wait: 3600 },
      { line: [17, 18, 19], say: 'そもそも 429 を出さないようにしましょう。上限は 1 分あたりの<b>リクエスト数</b>と<b>トークン数</b>で数えられます。1 件 2,000 トークンなら、40,000 トークンで送れるのは 50 件ではなく 20 件だけです。', run: function (a) {
        rlState(a, 4, 3, ['taiapis-a-rl-lim', 'taiapis-a-rl-n'], '200 OK');
        a.hide(rlR);
        rlLimits(a, false);
        note(a, 'taiapis-a-rl-n', 'amber', '<b>厳しいほう</b>の上限が効きます：min(50, 40,000 ÷ 2,000) = <b>1 分あたり 20 リクエスト</b>。ここでの制約はリクエスト数ではなくトークン数です。');
      }, wait: 3800 },
      { line: [20, 21, 22], say: 'そこで<b>クライアント側のリミッター</b>が 20 件を今送り、10 件を次の 1 分に回します。各ジョブに固定の ID を付ければ、再試行しても顧客に返信が 2 通届くことはありません。', run: function (a) {
        rlState(a, 4, 3, ['taiapis-a-rl-lim', 'taiapis-a-rl-n'], '200 OK');
        a.hide(rlR);
        rlLimits(a, true);
        note(a, 'taiapis-a-rl-n', 'green', '待ち 30 件 → <b>今 20 件</b>、<b>次の 1 分に 10 件</b>、429 はゼロ。副作用は<b>冪等</b>にします：同じジョブ ID が 2 回来ても返信は 1 通です。');
      }, wait: 3800 },
      { line: [2, 13, 19], say: '分類し、指示どおりに待ち、ジッター付きで間隔を空け、試行回数に上限を設け、上限の下で送りましょう。', run: function (a) {
        rlState(a, 4, 3, ['taiapis-a-rl-lim', 'taiapis-a-rl-moral'], '200 OK');
        a.hide(rlR);
        rlLimits(a, true);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Prompt caching ======================= */
  /* prefix parts and the variable question, in tokens */
  var PC_SEG = [['システム', 1200, 96], ['ツール', 800, 80], ['FAQ', 6000, 180]];
  var PC_Q = 200, PC_OUT = 300, PC_IN = 3.00, PC_OUTP = 15.00, PC_WR = 1.25, PC_RD = 0.10, PC_N = 10000, PC_WRITES = 288, PC_TTL = 5;
  var PC_PREFIX = PC_SEG.reduce(function (s, x) { return s + x[1]; }, 0);
  var PC_PLAIN = ((PC_PREFIX + PC_Q) * PC_IN + PC_OUT * PC_OUTP) / 1e6;
  var PC_HIT = (PC_PREFIX * PC_IN * PC_RD + PC_Q * PC_IN + PC_OUT * PC_OUTP) / 1e6;
  var PC_WRITE = (PC_PREFIX * PC_IN * PC_WR + PC_Q * PC_IN + PC_OUT * PC_OUTP) / 1e6;
  var PC_DAY0 = cents(PC_N * PC_PLAIN), PC_DAY1 = cents((PC_N - PC_WRITES) * PC_HIT + PC_WRITES * PC_WRITE);
  /* stacked parts of one request: [label, $, tone] */
  var PC_BARS = [
    [['入力', (PC_PREFIX + PC_Q) * PC_IN / 1e6, 'amber'], ['出力', PC_OUT * PC_OUTP / 1e6, 'purple']],
    [['キャッシュ', PC_PREFIX * PC_IN * PC_RD / 1e6, 'green'], ['新規', PC_Q * PC_IN / 1e6, 'blue'], ['出力', PC_OUT * PC_OUTP / 1e6, 'purple']]
  ];
  if (PC_PREFIX !== 8000 || PC_PLAIN.toFixed(4) !== '0.0291' || PC_HIT.toFixed(4) !== '0.0075' || PC_WRITE.toFixed(4) !== '0.0351' ||
    PC_DAY0 !== 291 || PC_DAY1 !== 82.95 || Math.round(100 * (1 - PC_DAY1 / PC_DAY0)) !== 71 || (24 * 60) / PC_TTL !== PC_WRITES) throw new Error('prompt-caching: data drifted');
  var PC_ROWS = [['Q1', 36], ['Q2', 80], ['Q3', 124]];
  var pcSegs = function (r) { return ids('taiapis-a-pc-' + r + 's', 4); };
  var pcRow = function (r, y, lead, q) {
    return I('taiapis-a-pc-' + r, 20, y, '<span class="taiapis-a-rl">' + lead + '</span>' +
      PC_SEG.map(function (s, k) {
        return '<span class="taiapis-a-seg gray" id="taiapis-a-pc-' + r + 's' + k + '" style="width:' + s[2] + 'px"><b>' + s[0] + '</b> ' + comma(s[1]) + '</span>';
      }).join('') +
      '<span class="taiapis-a-seg blue" id="taiapis-a-pc-' + r + 's3" style="width:84px"><b>' + q + '</b> ' + PC_Q + '</span>' +
      '<b class="taiapis-a-tag gray" id="taiapis-a-pc-' + r + 't"></b>', { w: 576, h: 36, cls: 'taiapis-a-reqrow hidden' });
  };
  var PC_ALL = ['taiapis-a-pc-r0', 'taiapis-a-pc-r1', 'taiapis-a-pc-r2', 'taiapis-a-pc-bad', 'taiapis-a-pc-lab', 'taiapis-a-pc-cache',
    'taiapis-a-pc-c0', 'taiapis-a-pc-c1', 'taiapis-a-pc-day', 'taiapis-a-pc-n', 'taiapis-a-pc-moral'];
  var pcPaint = painter(PC_ALL);
  /* row r: prefix tone + tag text (t = 'write' | 'hit' | 'miss' | '') */
  var pcMark = function (a, r, t) {
    var tn = { write: 'amber', hit: 'green', miss: 'red' }[t] || 'gray';
    tone(a, pcSegs(r).slice(0, 3), tn);
    tone(a, 'taiapis-a-pc-' + r + 't', tn);
    a.text('taiapis-a-pc-' + r + 't', t === 'write' ? 'write' : t === 'hit' ? 'hit' : t === 'miss' ? 'miss' : '');
  };
  var pcBars = function (a) {
    PC_BARS.forEach(function (row, r) {
      row.forEach(function (p, k) { a.css('taiapis-a-pc-c' + r + 'p' + k, 'width', (100 * p[1] / PC_PLAIN).toFixed(2) + '%'); });
    });
  };
  var pcState = function (a, rows, extra, cacheTxt) {
    pcPaint(a, ['taiapis-a-pc-lab'].concat(rows.map(function (r) { return 'taiapis-a-pc-' + r; }), extra || []));
    a.text('taiapis-a-pc-cs', cacheTxt || '空');
    ['r0', 'r1', 'r2', 'bad'].forEach(function (r) { pcMark(a, r, ''); });
  };

  S.push({
    level: 'adv', id: 'prompt-caching', title: 'プロンプトキャッシュ', pillar: 'コスト', file: 'cache.py',
    tag: '<b>変わらないプレフィックス</b>を先に、変わる部分を最後に置きます。繰り返されるプレフィックスはキャッシュから読まれ、入力料金のごく一部で済みます。',
    code: [
      '# client: a generic stand-in, not a real SDK',
      'SYSTEM = open("support_rules.md").read()  # 1,200 tokens',
      'TOOLS = load_tools()                       #   800 tokens',
      'FAQ = open("faq_ja_en.md").read()          # 6,000 tokens',
      'def ask(question):                         #   200 tokens',
      '    return client.chat(',
      '        model="medium",',
      '        system=[SYSTEM, FAQ],     # stable prefix first',
      '        tools=TOOLS,',
      '        messages=[{"role": "user", "content": question}],',
      '        cache_prefix=True)        # example flag',
      '# ✗ breaks the cache: changes on every call',
      '# system = f"Now: {datetime.now()}\\n" + SYSTEM',
      '',
      'P_IN, P_OUT = 3.00, 15.00       # $ per 1M tokens (example)',
      'WRITE, READ = 1.25, 0.10        # × input price (example)',
      'PREFIX, FRESH, OUT = 8_000, 200, 300',
      'plain = ((PREFIX + FRESH) * P_IN + OUT * P_OUT) / 1e6',
      'hit = (PREFIX * P_IN * READ + FRESH * P_IN + OUT * P_OUT) / 1e6',
      'write = (PREFIX * P_IN * WRITE + FRESH * P_IN + OUT * P_OUT) / 1e6',
      'N, WRITES = 10_000, 288         # a day; 1 write per 5 min',
      'print(round(N * plain, 2))                          # 291.0',
      'print(round((N - WRITES) * hit + WRITES * write, 2))  # 82.95'
    ].join('\n'),
    html:
      I('taiapis-a-pc-lab', 20, 10, '5 分以内のサポート質問 3 件 · トークン数', { cls: 'label hidden' }) +
      PC_ROWS.map(function (r, k) { return pcRow('r' + k, r[1], r[0], r[0]); }).join('') +
      I('taiapis-a-pc-bad', 20, 168, '<span class="taiapis-a-rl">✗</span><span class="taiapis-a-seg red" style="width:72px"><b>現在</b> 09:01</span>' +
        PC_SEG.map(function (s, k) {
          return '<span class="taiapis-a-seg gray" id="taiapis-a-pc-bads' + k + '" style="width:' + (k === 2 ? 108 : s[2]) + 'px"><b>' + s[0] + '</b> ' + comma(s[1]) + '</span>';
        }).join('') +
        '<span class="taiapis-a-seg blue" id="taiapis-a-pc-bads3" style="width:84px"><b>Q4</b> ' + PC_Q + '</span>' +
        '<b class="taiapis-a-tag gray" id="taiapis-a-pc-badt"></b>', { w: 576, h: 36, cls: 'taiapis-a-reqrow hidden' }) +
      I('taiapis-a-pc-cache', 612, 36, '<div class="hd">キャッシュ</div>' +
        '<div class="field"><i>先頭部分</i><b>' + comma(PC_PREFIX) + '</b></div>' +
        '<div class="field"><i>TTL</i><b>' + PC_TTL + ' min</b></div>' +
        '<div class="field"><i>状態</i><b id="taiapis-a-pc-cs">空</b></div>', { w: 168, cls: 'card green hidden' }) +
      PC_BARS.map(function (row, r) {
        return I('taiapis-a-pc-c' + r, 20, 216 + r * 36, '<i class="taiapis-a-bl">' + (r ? 'キャッシュヒット' : 'キャッシュなし') + '</i><span class="taiapis-a-stack">' +
          row.map(function (p, k) { return '<i id="taiapis-a-pc-c' + r + 'p' + k + '" class="' + p[2] + '"></i>'; }).join('') +
          '</span><b class="taiapis-a-bv">' + usd(r ? PC_HIT : PC_PLAIN, 4) + '</b>', { w: 760, h: 30, cls: 'taiapis-a-barrow hidden' });
      }).join('') +
      I('taiapis-a-pc-day', 20, 290, '<span class="taiapis-a-kv"><i>1 日あたり · ' + comma(PC_N) + ' リクエスト</i></span>' +
        '<span class="taiapis-a-kv"><i>キャッシュなし</i><b>' + usd(PC_DAY0, 2) + '</b></span>' +
        '<span class="taiapis-a-kv"><i>キャッシュあり</i><b class="taiapis-a-hl">' + usd(PC_DAY1, 2) + '</b></span>', { w: 760, h: 32, cls: 'taiapis-a-sum green hidden' }) +
      noteBox('taiapis-a-pc-n', 20, 330, 760) +
      moral('taiapis-a-pc-moral', '変わらない部分を先に、変わる部分を最後に。キャッシュが効くのは繰り返しで、変化ではない'),
    steps: [
      { line: [1, 2, 3, 4], say: 'どのサポートリクエストも同じ <b>8,000 トークンのプレフィックス</b>（ルール、ツール定義、FAQ）を送り、変わるのは <b>200 トークンの質問</b>だけです。', run: function (a) {
        pcState(a, ['r0'], ['taiapis-a-pc-n']);
        note(a, 'taiapis-a-pc-n', 'gray', 'どのリクエストも入力の 97.6% は同じテキストです。キャッシュがなければ、毎回それに満額を払います。');
      }, wait: 3400 },
      { line: [5, 6, 7, 8, 9, 10], say: 'キャッシュを有効にすると、最初の呼び出しがプレフィックスをキャッシュに<b>書き込みます</b>。この例の条件では、書き込みは入力料金の 1.25 倍で、少し割高です。', run: function (a) {
        pcState(a, ['r0'], ['taiapis-a-pc-cache', 'taiapis-a-pc-n'], '保存済み');
        pcMark(a, 'r0', 'write');
        a.send('taiapis-a-pc-r0s2', 'taiapis-a-pc-cache', 'write');
        note(a, 'taiapis-a-pc-n', 'amber', '<b>例の条件</b>：書き込みは入力料金の 1.25 倍、読み出しは 0.10 倍、保持は 5 分。プロバイダーによって違うので、自社の条件を確認しましょう。');
      }, wait: 3400 },
      { line: [7, 9], say: '2 つ目の質問は 1 分後に届きます。プレフィックスは<b>まったく同じ</b>なのでキャッシュから読まれ、新しい入力は質問の部分だけです。', run: function (a) {
        pcState(a, ['r0', 'r1'], ['taiapis-a-pc-cache', 'taiapis-a-pc-n'], '保存済み');
        pcMark(a, 'r0', 'write'); pcMark(a, 'r1', 'hit');
        a.send('taiapis-a-pc-cache', 'taiapis-a-pc-r1s2', 'hit', 'ok');
        note(a, 'taiapis-a-pc-n', 'green', 'キャッシュ<b>ヒット</b>：8,000 トークンは入力料金の 0.10 倍、200 トークンは満額で課金されます。');
      }, wait: 3200 },
      { line: [7, 9], say: '3 つ目の別の質問もヒットします。<b>TTL</b> 内のヒットごとにエントリーは延命され、5 分間呼び出しがなければ期限切れになり、次の呼び出しで再び書き込みます。', run: function (a) {
        pcState(a, ['r0', 'r1', 'r2'], ['taiapis-a-pc-cache', 'taiapis-a-pc-n'], '保存済み');
        pcMark(a, 'r0', 'write'); pcMark(a, 'r1', 'hit'); pcMark(a, 'r2', 'hit');
        a.send('taiapis-a-pc-cache', 'taiapis-a-pc-r2s2', 'hit', 'ok');
        note(a, 'taiapis-a-pc-n', 'green', 'トラフィックが多いとキャッシュは温かいままです。安定したトラフィックなら<b>5 分に 1 回程度の書き込み</b>で、残りはすべてヒットです。');
      }, wait: 3400 },
      { line: [11, 12], say: 'ここで誰かがシステムプロンプトの先頭に<b>現在時刻</b>を入れたとします。先頭のトークンが毎回変わるので、その後ろは何も一致しなくなります。', run: function (a) {
        pcState(a, ['r0', 'r1', 'r2', 'bad'], ['taiapis-a-pc-cache', 'taiapis-a-pc-n'], '保存済み');
        pcMark(a, 'r0', 'write'); pcMark(a, 'r1', 'hit'); pcMark(a, 'r2', 'hit');
        tone(a, ids('taiapis-a-pc-bads', 3), 'red'); tone(a, 'taiapis-a-pc-badt', 'red'); a.text('taiapis-a-pc-badt', 'miss');
        note(a, 'taiapis-a-pc-n', 'red', 'キャッシュは<b>先頭のトークン</b>から順に一致を調べます。先頭で 1 トークン変われば、8,000 トークンすべてが<b>ミス</b>です。日付・名前・質問は最後に置きましょう。');
      }, wait: 3800 },
      { line: [14, 15, 16, 17, 18], say: '1 リクエストあたり：キャッシュなしで <b>$0.0291</b>、ヒット時は <b>$0.0075</b>。出力の部分は変わらず、安くなるのは繰り返される入力だけです。', run: function (a) {
        pcState(a, ['r0', 'r1', 'r2'], ['taiapis-a-pc-cache', 'taiapis-a-pc-c0', 'taiapis-a-pc-c1', 'taiapis-a-pc-n'], '保存済み');
        pcMark(a, 'r0', 'write'); pcMark(a, 'r1', 'hit'); pcMark(a, 'r2', 'hit');
        a.later(250, function () { pcBars(a); });
        note(a, 'taiapis-a-pc-n', 'blue', 'ヒット：100 万トークンあたりで 8,000 × $3 × 0.10 + 200 × $3 + 300 × $15 = <b>$0.0075</b>。$0.0291 の約 4 分の 1 です。');
      }, wait: 3600 },
      { line: [19, 20, 21, 22], say: '1 日 10,000 リクエスト、キャッシュ書き込み 288 回で、請求額は <b>$291.00</b> から <b>$82.95</b> へ、約 71% 下がります。', run: function (a) {
        pcState(a, ['r0', 'r1', 'r2'], ['taiapis-a-pc-cache', 'taiapis-a-pc-c0', 'taiapis-a-pc-c1', 'taiapis-a-pc-day', 'taiapis-a-pc-n'], '保存済み');
        pcMark(a, 'r0', 'write'); pcMark(a, 'r1', 'hit'); pcMark(a, 'r2', 'hit');
        pcBars(a);
        note(a, 'taiapis-a-pc-n', 'green', 'ヒット 9,712 回 × $0.0075 + 書き込み 288 回 × $0.0351 = 1 日 <b>$82.95</b>。キャッシュはレイテンシも下げます：キャッシュ済みのトークンは再処理されません。');
      }, wait: 3800 },
      { line: [7, 10], say: '各レスポンスの usage にある<b>キャッシュ済みトークン数</b>を見ましょう。急にゼロになったら、誰かがプレフィックスを変えた合図です。', run: function (a) {
        pcState(a, ['r0', 'r1', 'r2'], ['taiapis-a-pc-cache', 'taiapis-a-pc-c0', 'taiapis-a-pc-c1', 'taiapis-a-pc-day', 'taiapis-a-pc-n'], '保存済み');
        pcMark(a, 'r0', 'write'); pcMark(a, 'r1', 'hit'); pcMark(a, 'r2', 'hit');
        pcBars(a);
        note(a, 'taiapis-a-pc-n', 'amber', 'コストだけでなく<b>キャッシュヒット率</b>にもアラートを設定します。ごく短いプロンプトは最小キャッシュ長に届かず、キャッシュされないことがあります。');
      }, wait: 3600 },
      { line: [7, 12], say: 'キャッシュを前提にプロンプトを設計します：変わらない部分を決まった順で先に、変わる部分を最後に。', run: function (a) {
        pcState(a, ['r0', 'r1', 'r2'], ['taiapis-a-pc-cache', 'taiapis-a-pc-c0', 'taiapis-a-pc-c1', 'taiapis-a-pc-day', 'taiapis-a-pc-moral'], '保存済み');
        pcMark(a, 'r0', 'write'); pcMark(a, 'r1', 'hit'); pcMark(a, 'r2', 'hit');
        pcBars(a);
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Batching offline work ======================= */
  var BJ_T = [['t-101', '返金の依頼', 'billing'], ['t-102', 'ログインできない', 'account'], ['t-103', '請求書の再発行', 'billing'],
    ['t-104', 'プラン変更', 'sales'], ['t-105', 'アプリが落ちる', 'bug']];
  var BJ_ORDER = [2, 0, 4, 1, 3];          /* results come back in a different order */
  var BJ_FAIL = 2;                         /* t-105 (index 4) is shown as errored: place in BJ_ORDER */
  var BJ_N = 20000, BJ_OK = 19940, BJ_ERR = 45, BJ_EXP = 15, BJ_IN = 600, BJ_OUTT = 50, BJ_DISC = 0.5, BJ_DAYS = 30;
  var BJ_PER = (BJ_IN * 3.00 + BJ_OUTT * 15.00) / 1e6;
  var BJ_RT = cents(BJ_N * BJ_PER), BJ_B = cents(BJ_RT * BJ_DISC);
  if (BJ_OK + BJ_ERR + BJ_EXP !== BJ_N || BJ_PER.toFixed(5) !== '0.00255' || BJ_RT !== 51 || BJ_B !== 25.5 ||
    BJ_RT * BJ_DAYS !== 1530 || BJ_B * BJ_DAYS !== 765 || BJ_ORDER[BJ_FAIL] !== 4) throw new Error('batch-jobs: data drifted');
  var bjT = ids('taiapis-a-bj-t', 5), bjL = ids('taiapis-a-bj-l', 5);
  var BJ_ALL = ['taiapis-a-bj-lab', 'taiapis-a-bj-file', 'taiapis-a-bj-api', 'taiapis-a-bj-c0', 'taiapis-a-bj-c1', 'taiapis-a-bj-n', 'taiapis-a-bj-moral'].concat(bjT, bjL);
  var bjPaint = painter(BJ_ALL);
  /* mode: 'req' = request lines, 'res' = result lines; tagged: show categories on tickets; fail: show t-105 as failed */
  var bjState = function (a, extra, mode, st, tagged, fail) {
    bjPaint(a, ['taiapis-a-bj-lab'].concat(bjT, extra || [], mode ? bjL : []));
    a.text('taiapis-a-bj-fh', mode === 'res' ? 'results.jsonl' : 'batch.jsonl');
    bjL.forEach(function (id, k) {
      if (mode === 'res') {
        var t = BJ_T[BJ_ORDER[k]], bad = fail && k === BJ_FAIL;
        a.text(id, '{"custom_id": "' + t[0] + '", ' + (bad ? '"error": "server"}' : '"text": "' + t[2] + '"}'));
        tone(a, id, bad ? 'red' : 'green');
      } else {
        a.text(id, '{"custom_id": "' + BJ_T[k][0] + '", "body": {…}}');
        tone(a, id, 'gray');
      }
    });
    BJ_T.forEach(function (t, k) {
      var bad = fail && k === BJ_ORDER[BJ_FAIL];
      a.text('taiapis-a-bj-t' + k + 'c', tagged ? (bad ? '再送' : t[2]) : '');
      tone(a, 'taiapis-a-bj-t' + k, tagged ? (bad ? 'red' : 'green') : 'gray');
    });
    a.text('taiapis-a-bj-st', st || '–');
    a.text('taiapis-a-bj-ok', fail ? comma(BJ_OK) : '–');
    a.text('taiapis-a-bj-er', fail ? String(BJ_ERR) : '–');
    a.text('taiapis-a-bj-ex', fail ? String(BJ_EXP) : '–');
    a.draw('taiapis-a-bj-w0 taiapis-a-bj-w1');
  };
  var bjBars = function (a) {
    a.css('taiapis-a-bj-c0b', 'width', '100%');
    a.css('taiapis-a-bj-c1b', 'width', Math.round(100 * BJ_B / BJ_RT) + '%');
  };

  S.push({
    level: 'adv', id: 'batch-jobs', title: 'オフライン処理のバッチ化', pillar: 'コスト', file: 'batch.py',
    tag: '誰も待っていない処理は<b>バッチ API</b> に回せます。リクエストを 1 ファイルにまとめ、数時間以内に結果、しかも例として低価格。結果は <b>custom_id</b> で突き合わせ、失敗分は再投入します。',
    code: [
      '# client: a generic stand-in, not a real SDK',
      'import json',
      'tickets = load_tickets(day="2026-12-23")   # 20,000',
      'with open("batch.jsonl", "w") as f:',
      '    for t in tickets:',
      '        f.write(json.dumps({',
      '            "custom_id": t.id,             # e.g. "t-101"',
      '            "body": {"model": "medium", "max_tokens": 50,',
      '                     "messages": [{"role": "user",',
      '                                   "content": TAG_PROMPT + t.text}]}}) + "\\n")',
      'job = client.batches.create(file="batch.jsonl")',
      '# later: poll job.status until it is "ended"',
      'tags, retry = {}, []',
      'for line in client.batches.results(job.id):',
      '    r = json.loads(line)',
      '    if "text" in r:',
      '        tags[r["custom_id"]] = r["text"]',
      '    else:',
      '        retry.append(r["custom_id"])     # errored / expired',
      'print(len(tags), len(retry))            # 19940 60',
      '',
      'PER_REQ = (600 * 3.00 + 50 * 15.00) / 1e6   # $0.00255 (example)',
      'print(20_000 * PER_REQ)                     # 51.0 real-time',
      'print(20_000 * PER_REQ * 0.5)               # 25.5 batch (example)'
    ].join('\n'),
    html: svg(wire('taiapis-a-bj-w0', 'M 220 140 L 238 140', { cls: 'dashed' }) + wire('taiapis-a-bj-w1', 'M 552 100 L 590 100', { cls: 'dashed' })) +
      I('taiapis-a-bj-lab', 20, 12, '昨日のチケット · タグ付け対象 20,000 件', { cls: 'label hidden' }) +
      BJ_T.map(function (t, k) {
        return I('taiapis-a-bj-t' + k, 14, 40 + k * 40, '<b class="taiapis-a-code">' + t[0] + '</b><span>' + t[1] + '</span><em id="taiapis-a-bj-t' + k + 'c"></em>',
          { w: 206, h: 32, cls: 'taiapis-a-tk gray hidden' });
      }).join('') +
      I('taiapis-a-bj-file', 238, 36, '<div class="hd" id="taiapis-a-bj-fh">batch.jsonl</div>', { w: 314, h: 206, cls: 'card blue hidden' }) +
      bjL.map(function (id, k) { return I(id, 250, 70 + k * 34, '–', { w: 290, h: 28, cls: 'taiapis-a-line gray hidden' }); }).join('') +
      I('taiapis-a-bj-api', 590, 36, '<div class="hd">バッチ API</div>' +
        '<div class="field"><i>状態</i><b id="taiapis-a-bj-st">–</b></div>' +
        '<div class="field"><i>リクエスト数</i><b>' + comma(BJ_N) + '</b></div>' +
        '<div class="field"><i>成功</i><b id="taiapis-a-bj-ok">–</b></div>' +
        '<div class="field"><i>エラー</i><b id="taiapis-a-bj-er">–</b></div>' +
        '<div class="field"><i>期限切れ</i><b id="taiapis-a-bj-ex">–</b></div>', { w: 190, cls: 'card purple hidden' }) +
      [[BJ_RT, 'リアルタイム', 'amber'], [BJ_B, 'バッチ', 'green']].map(function (r, k) {
        return I('taiapis-a-bj-c' + k, 20, 258 + k * 36, '<i class="taiapis-a-bl">' + r[1] + '</i><span class="taiapis-a-stack"><i id="taiapis-a-bj-c' + k + 'b" class="' + r[2] + '"></i></span>' +
          '<b class="taiapis-a-bv">' + usd(r[0], 2) + ' / 夜</b><b class="taiapis-a-bv">' + usd(r[0] * BJ_DAYS) + ' / 月</b>', { w: 760, h: 30, cls: 'taiapis-a-barrow hidden' });
      }).join('') +
      noteBox('taiapis-a-bj-n', 20, 334, 760) +
      moral('taiapis-a-bj-moral', '誰も待っていないならバッチへ。ID で突き合わせ、残りを再試行する'),
    steps: [
      { line: [2], say: 'PaperKite は毎晩、昨日の <b>20,000 件のサポートチケット</b>にダッシュボード用のトピックタグを付けます。この回答を待っている顧客はいません。', run: function (a) {
        bjState(a, ['taiapis-a-bj-n']);
        note(a, 'taiapis-a-bj-n', 'gray', 'リアルタイム呼び出しだと、1 分あたりの上限の中で 20,000 件を送ることになり、ライブチャットと同じクォータを奪い合います。');
      }, wait: 3400 },
      { line: [3, 4, 5, 6, 7, 8, 9], say: '各リクエストを <b>JSONL</b> ファイルの 1 行として書き、自分で決めた <b>custom_id</b> を付けます。ここではチケット ID です。', run: function (a) {
        bjState(a, ['taiapis-a-bj-file', 'taiapis-a-bj-n'], 'req');
        bjT.forEach(function (id, k) { a.later(k * 160, function () { a.send(id, 'taiapis-a-bj-l' + k, BJ_T[k][0]); }); });
        note(a, 'taiapis-a-bj-n', 'blue', '各行は完結したリクエストです：モデル、プロンプト、max_tokens。custom_id は、あとで回答を見つけるための手がかりです。');
      }, wait: 3400 },
      { line: [10, 11], say: 'ファイルを 1 つの<b>バッチジョブ</b>としてアップロードします。プロバイダーは空き容量があるときに処理し、この例の条件では<b>24 時間以内</b>に結果が届きます。', run: function (a) {
        bjState(a, ['taiapis-a-bj-file', 'taiapis-a-bj-api', 'taiapis-a-bj-n'], 'req', 'in_progress');
        a.send('taiapis-a-bj-file', 'taiapis-a-bj-api', 'batch.jsonl');
        note(a, 'taiapis-a-bj-n', 'amber', 'コードは 20,000 件の呼び出しを待ちません。ときどきジョブの状態を確認するか、終わったときのコールバックを受け取ります。');
      }, wait: 3400 },
      { line: [21, 22, 23], say: '見返りは価格です。リアルタイムでは 1 件 $0.00255。例として<b>バッチ割引 50%</b> なら、一晩 $51.00 ではなく <b>$25.50</b> で済みます。', run: function (a) {
        bjState(a, ['taiapis-a-bj-file', 'taiapis-a-bj-api', 'taiapis-a-bj-c0', 'taiapis-a-bj-c1', 'taiapis-a-bj-n'], 'req', 'in_progress');
        a.later(250, function () { bjBars(a); });
        note(a, 'taiapis-a-bj-n', 'green', '100 万トークンあたりで入力 600 × $3 + 出力 50 × $15 = 1 件 $0.00255。30 晩で <b>$1,530 → $765</b>。');
      }, wait: 3600 },
      { line: [13, 14], say: 'ジョブが終わったら<b>結果ファイル</b>をダウンロードします。順番を見てください：送った順では<b>ありません</b>。', run: function (a) {
        bjState(a, ['taiapis-a-bj-file', 'taiapis-a-bj-api', 'taiapis-a-bj-c0', 'taiapis-a-bj-c1', 'taiapis-a-bj-n'], 'res', 'ended');
        bjBars(a);
        a.send('taiapis-a-bj-api', 'taiapis-a-bj-file', '結果');
        note(a, 'taiapis-a-bj-n', 'amber', '送信は t-101 … t-105、受信は t-103、t-101、t-105、t-102、t-104。バッチでは位置に意味はありません。');
      }, wait: 3400 },
      { line: [15, 16], say: 'だから、すべての結果は行番号ではなく <b>custom_id</b> で突き合わせます。各チケットに正しいタグが付きます。', run: function (a) {
        bjState(a, ['taiapis-a-bj-file', 'taiapis-a-bj-api', 'taiapis-a-bj-c0', 'taiapis-a-bj-c1', 'taiapis-a-bj-n'], 'res', 'ended', true);
        bjBars(a);
        BJ_ORDER.forEach(function (t, k) { a.later(k * 140, function () { a.send('taiapis-a-bj-l' + k, 'taiapis-a-bj-t' + t, BJ_T[t][0], 'ok'); }); });
        note(a, 'taiapis-a-bj-n', 'green', '位置で突き合わせると、返金のチケットに「アプリが落ちる」のタグが付いてしまいます。<b>custom_id</b> なら結合が安全です。');
      }, wait: 3400 },
      { line: [17, 18, 19], say: 'バッチは<b>一部だけ失敗</b>することがあります：成功 19,940、エラー 45、期限切れ 15。その 60 件の ID を集めて、次のバッチで送ります。', run: function (a) {
        bjState(a, ['taiapis-a-bj-file', 'taiapis-a-bj-api', 'taiapis-a-bj-c0', 'taiapis-a-bj-c1', 'taiapis-a-bj-n'], 'res', 'ended', true, true);
        bjBars(a);
        a.flash('taiapis-a-bj-t4', 'shake');
        note(a, 'taiapis-a-bj-n', 'red', '「ジョブが終わった」を「全リクエストが成功した」と見なしてはいけません。結果を数え、足りない <b>60</b> 件を再投入します。');
      }, wait: 3600 },
      { line: [10, 11], say: '人が待っている処理にバッチは向きません。ライブチャット、オートコンプリート、エージェントは<b>リアルタイム</b>のまま。夜間のタグ付け、評価、バックフィルはバッチへ。', run: function (a) {
        bjState(a, ['taiapis-a-bj-file', 'taiapis-a-bj-api', 'taiapis-a-bj-c0', 'taiapis-a-bj-c1', 'taiapis-a-bj-n'], 'res', 'ended', true, true);
        bjBars(a);
        note(a, 'taiapis-a-bj-n', 'blue', '問いはひとつ：<b>回答は明朝届けば十分か？</b> はい → バッチ。秒単位が大事 → リアルタイム。バッチには別枠のクォータがあることも多いです。');
      }, wait: 3800 },
      { line: [6, 18, 23], say: '待てる処理はバッチに。custom_id で結合し、失敗分を再投入しましょう。', run: function (a) {
        bjState(a, ['taiapis-a-bj-file', 'taiapis-a-bj-api', 'taiapis-a-bj-c0', 'taiapis-a-bj-c1', 'taiapis-a-bj-moral'], 'res', 'ended', true, true);
        bjBars(a);
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Cost, latency and model choice ======================= */
  /* name, $ in / 1M, $ out / 1M, time to first token (s), output tokens / s, eval pass rate (example) */
  var MC_M = [['small', 0.25, 1.25, 0.3, 200, 0.78], ['medium', 3.00, 15.00, 0.6, 100, 0.93], ['large', 15.00, 75.00, 1.2, 50, 0.95]];
  var MC_IN = 2500, MC_OUT = 400, MC_VOL = 300000, MC_BAR = 0.90, MC_EASY = 0.70, MC_PASS_E = 0.95, MC_PASS_H = 0.90;
  var MC_COST = MC_M.map(function (m) { return (MC_IN * m[1] + MC_OUT * m[2]) / 1e6; });
  var MC_MON = MC_COST.map(function (c) { return cents(c * MC_VOL); });
  var MC_LAT = MC_M.map(function (m) { return Math.round((m[3] + MC_OUT / m[4]) * 10) / 10; });
  var MC_PICK = range(3).filter(function (k) { return MC_M[k][5] >= MC_BAR; }).sort(function (i, j) { return MC_COST[i] - MC_COST[j]; })[0];
  var MC_MIX = MC_EASY * MC_COST[0] + (1 - MC_EASY) * MC_COST[1];
  var MC_MIXMON = cents(MC_MIX * MC_VOL);
  var MC_MIXLAT = Math.round((MC_EASY * MC_LAT[0] + (1 - MC_EASY) * MC_LAT[1]) * 100) / 100;
  var MC_MIXPASS = Math.round(1000 * (MC_EASY * MC_PASS_E + (1 - MC_EASY) * MC_PASS_H)) / 10;
  if (MC_COST.map(function (c) { return c.toFixed(6); }).join() !== '0.001125,0.013500,0.067500' || MC_MON.join() !== '337.5,4050,20250' ||
    MC_LAT.join() !== '2.3,4.6,9.2' || MC_PICK !== 1 || MC_MIXMON !== 1451.25 || MC_MIXLAT !== 2.99 || MC_MIXPASS !== 93.5 ||
    Math.round(100 * (1 - MC_MIXMON / MC_MON[1])) !== 64) throw new Error('model-choice: data drifted');
  var MC_W = [78, 84, 96, 76, 86];
  var mcCell = function (k, html, id, cls) {
    return '<span class="taiapis-a-c' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + MC_W[k] + 'px">' + html + '</span>';
  };
  var mcR = ids('taiapis-a-mc-r', 3);
  var MC_ALL = ['taiapis-a-mc-hd', 'taiapis-a-mc-mix', 'taiapis-a-mc-f', 'taiapis-a-mc-req', 'taiapis-a-mc-rt', 'taiapis-a-mc-s', 'taiapis-a-mc-m',
    'taiapis-a-mc-n', 'taiapis-a-mc-moral'].concat(mcR);
  var mcPaint = painter(MC_ALL);
  /* fill table columns up to `col` (1 cost, 2 month, 3 latency, 4 eval); `judge` tones rows by the eval bar */
  var mcState = function (a, col, extra, judge, pick) {
    mcPaint(a, ['taiapis-a-mc-hd', 'taiapis-a-mc-f'].concat(mcR, extra || []));
    MC_M.forEach(function (m, k) {
      var p = 'taiapis-a-mc-r' + k;
      a.text(p + 'c', col >= 1 ? usd(MC_COST[k], MC_COST[k] < 0.01 ? 6 : 4) : '–');
      a.text(p + 'm', col >= 2 ? usd(MC_MON[k], MC_MON[k] < 1000 ? 2 : 0) : '–');
      a.text(p + 'l', col >= 3 ? MC_LAT[k].toFixed(1) + ' s' : '–');
      a.text(p + 'e', col >= 4 ? Math.round(100 * m[5]) + '% ' + (m[5] >= MC_BAR ? '✓' : '✗') : '–');
      tone(a, p, judge ? (m[5] < MC_BAR ? 'red' : pick && k === MC_PICK ? 'green' : 'gray') : 'gray');
      a.rm(p, 'glow dim');
      if (pick) a.add(p, k === MC_PICK ? 'glow' : 'dim');
    });
    a.text('taiapis-a-mc-ft', col >= 3 ? 'レイテンシ ≈ TTFT + 400 ÷ 毎秒トークン数' : 'コスト = (2,500 × 入力単価 + 400 × 出力単価) ÷ 1M');
  };

  S.push({
    level: 'adv', id: 'model-choice', title: 'コスト、レイテンシ、モデル選び', pillar: 'トレードオフ', file: 'choose.py',
    tag: 'トークン数から 1 リクエストの価格を出し、最初のトークンまでの時間と速度からレイテンシを見積もり、<b>評価に合格する最小のモデル</b>を選びます。簡単なケースはさらに安いモデルへ回します。',
    code: [
      '# example prices per 1M tokens and example speeds',
      'MODELS = {  # in $, out $, TTFT s, tok/s, eval pass',
      '    "small":  (0.25,  1.25, 0.3, 200, 0.78),',
      '    "medium": (3.00, 15.00, 0.6, 100, 0.93),',
      '    "large":  (15.0, 75.00, 1.2,  50, 0.95)}',
      'IN_TOK, OUT_TOK, PER_MONTH = 2_500, 400, 300_000',
      'def cost(m):',
      '    p_in, p_out = MODELS[m][:2]',
      '    return (IN_TOK * p_in + OUT_TOK * p_out) / 1e6',
      'def latency(m):',
      '    ttft, tps = MODELS[m][2:4]',
      '    return ttft + OUT_TOK / tps',
      'for m in MODELS:',
      '    print(m, cost(m), cost(m) * PER_MONTH, latency(m))',
      'ok = [m for m in MODELS if MODELS[m][4] >= 0.90]',
      'pick = min(ok, key=cost)                 # "medium"',
      'def route(ticket):                       # cheap check first',
      '    return "small" if ticket.easy else "medium"',
      'EASY = 0.70                              # share of easy tickets',
      'mix = EASY * cost("small") + (1 - EASY) * cost("medium")',
      'print(round(mix * PER_MONTH, 2))         # 1451.25'
    ].join('\n'),
    html: svg(wire('taiapis-a-mc-w0', 'M 676 150 L 626 196') + wire('taiapis-a-mc-w1', 'M 696 150 L 740 196') + wire('taiapis-a-mc-w2', 'M 686 68 L 686 94')) +
      I('taiapis-a-mc-hd', 20, 24, mcCell(0, 'モデル') + mcCell(1, '$ / リクエスト', '', 'r') + mcCell(2, '$ / 月', '', 'r') + mcCell(3, 'レイテンシ', '', 'r') + mcCell(4, '評価合格', '', 'r'),
        { w: 540, h: 24, cls: 'taiapis-a-row taiapis-a-head hidden' }) +
      MC_M.map(function (m, k) {
        var p = 'taiapis-a-mc-r' + k;
        return I(p, 20, 52 + k * 42, mcCell(0, '<b class="taiapis-a-code">' + m[0] + '</b>') + mcCell(1, '–', p + 'c', 'r m') + mcCell(2, '–', p + 'm', 'r m') +
          mcCell(3, '–', p + 'l', 'r m') + mcCell(4, '–', p + 'e', 'r m'), { w: 540, h: 36, cls: 'taiapis-a-row gray hidden' });
      }).join('') +
      I('taiapis-a-mc-mix', 20, 182, mcCell(0, '<b class="taiapis-a-code">ルーター</b>') + mcCell(1, usd(MC_MIX, 7), '', 'r m') + mcCell(2, usd(MC_MIXMON, 2), '', 'r m') +
        mcCell(3, MC_MIXLAT.toFixed(2) + ' s', '', 'r m') + mcCell(4, MC_MIXPASS.toFixed(1) + '% ✓', '', 'r m'), { w: 540, h: 36, cls: 'taiapis-a-row green glow hidden' }) +
      I('taiapis-a-mc-f', 20, 236, '<span id="taiapis-a-mc-ft">–</span>', { w: 540, h: 30, cls: 'taiapis-a-formula hidden' }) +
      I('taiapis-a-mc-req', 626, 30, 'チケット', { w: 120, cls: 'chip blue hidden', style: 'justify-content:center' }) +
      I('taiapis-a-mc-rt', 606, 96, '<div class="hd center">ルーター</div><div class="taiapis-a-small">簡単？ 難しい？</div>', { w: 160, cls: 'card purple hidden' }) +
      I('taiapis-a-mc-s', 576, 198, '<div class="hd center">small</div><div class="taiapis-a-small">簡単 · 70%</div>', { w: 100, cls: 'card green hidden' }) +
      I('taiapis-a-mc-m', 692, 198, '<div class="hd center">medium</div><div class="taiapis-a-small">難しい · 30%</div>', { w: 100, cls: 'card blue hidden' }) +
      noteBox('taiapis-a-mc-n', 20, 290, 760) +
      moral('taiapis-a-mc-moral', '計算し、品質の基準を決め、それを満たす一番安いモデルを買う'),
    steps: [
      { line: [1, 2, 3, 4, 5], say: 'PaperKite のサポート回答は平均で<b>入力 2,500</b>・<b>出力 400</b> トークン、<b>月 300,000 リクエスト</b>です。候補は例の 3 モデルです。', run: function (a) {
        mcState(a, 0, ['taiapis-a-mc-n']);
        note(a, 'taiapis-a-mc-n', 'gray', '100 万トークンあたりの例の価格：small $0.25 / $1.25 · medium $3 / $15 · large $15 / $75（入力 / 出力）。');
      }, wait: 3600 },
      { line: [6, 7, 8], say: '1 リクエストのコスト = 入力トークン × 入力単価 + 出力トークン × 出力単価。出力トークンは入力より<b>数倍高い</b>のが普通です。', run: function (a) {
        mcState(a, 1, ['taiapis-a-mc-n']);
        note(a, 'taiapis-a-mc-n', 'blue', 'medium：(2,500 × $3 + 400 × $15) ÷ 1,000,000 = (7,500 + 6,000) ÷ 1,000,000 = 1 リクエスト <b>$0.0135</b>。');
      }, wait: 3600 },
      { line: [12, 13], say: '量を掛けます。1 件あたりは小さな数字でも、同じトラフィックで月 <b>$337.50</b> から <b>$20,250</b> まで開きます。', run: function (a) {
        mcState(a, 2, ['taiapis-a-mc-n']);
        note(a, 'taiapis-a-mc-n', 'amber', 'ここでは large は small の <b>60 倍</b>のコストです。この計算は最初の請求書が来てからではなく、リリース前に必ずやりましょう。');
      }, wait: 3600 },
      { line: [9, 10, 11], say: 'レイテンシ ≈ <b>最初のトークンまでの時間</b> + 出力トークン ÷ 速度。回答が長いほど、遅いモデルはずっと遅く感じます。', run: function (a) {
        mcState(a, 3, ['taiapis-a-mc-n']);
        note(a, 'taiapis-a-mc-n', 'blue', 'large：1.2 s + 400 ÷ 50 = <b>9.2 s</b>。ストリーミングで一部は隠せますが、ユーザーは結局回答全体を待ちます。');
      }, wait: 3600 },
      { line: [1, 14], say: '次は品質です。各モデルで同じ<b>評価セット</b>を走らせます。基準は正答率 90%。small は 78% しか合格しません。', run: function (a) {
        mcState(a, 4, ['taiapis-a-mc-n'], true);
        note(a, 'taiapis-a-mc-n', 'red', '回答が間違っていれば、価格も速度も意味がありません。実際のチケットから作った評価セットが、使ってよいモデルを決めます。');
      }, wait: 3600 },
      { line: [14, 15], say: '<b>合格する中で一番安いモデル</b>を選びます：medium。large は 2 ポイント高いだけで、価格は 5 倍、待ち時間は 2 倍です。', run: function (a) {
        mcState(a, 4, ['taiapis-a-mc-n'], true, true);
        note(a, 'taiapis-a-mc-n', 'green', 'medium：93% · 月 $4,050 · 4.6 s。価格・モデル・プロンプトが変わったら評価をやり直します。');
      }, wait: 3600 },
      { line: [16, 17], say: 'さらに良い方法：チケットの多くは簡単です。安い判定で、簡単なものは small へ、難しいものは medium へ<b>ルーティング</b>します。', run: function (a) {
        mcState(a, 4, ['taiapis-a-mc-req', 'taiapis-a-mc-rt', 'taiapis-a-mc-s', 'taiapis-a-mc-m', 'taiapis-a-mc-n'], true, true);
        a.draw('taiapis-a-mc-w0 taiapis-a-mc-w1 taiapis-a-mc-w2');
        a.send('taiapis-a-mc-req', 'taiapis-a-mc-rt', 'チケット');
        a.later(700, function () { a.send('taiapis-a-mc-rt', 'taiapis-a-mc-s', '簡単', 'ok'); });
        a.later(1300, function () { a.send('taiapis-a-mc-rt', 'taiapis-a-mc-m', '難しい'); });
        note(a, 'taiapis-a-mc-n', 'purple', '評価セットでは、small は簡単なチケットの <b>95%</b>、medium は難しいチケットの <b>90%</b> に合格します。');
      }, wait: 3800 },
      { line: [18, 19, 20], say: 'ルーティングした組み合わせは月 <b>$1,451.25</b>。medium だけより 64% 安く、平均でより速く、基準も満たします。', run: function (a) {
        mcState(a, 4, ['taiapis-a-mc-req', 'taiapis-a-mc-rt', 'taiapis-a-mc-s', 'taiapis-a-mc-m', 'taiapis-a-mc-mix', 'taiapis-a-mc-n'], true, false);
        a.draw('taiapis-a-mc-w0 taiapis-a-mc-w1 taiapis-a-mc-w2');
        note(a, 'taiapis-a-mc-n', 'green', '0.70 × $0.001125 + 0.30 × $0.0135 = 1 リクエスト $0.0048375 · 平均 2.99 s · 合格率 93.5%。ルーター自身の誤りも評価で見張りましょう。');
      }, wait: 3800 },
      { line: [8, 11, 15, 19], say: 'コストとレイテンシを計算し、評価で基準を決め、難しさでルーティングしましょう。', run: function (a) {
        mcState(a, 4, ['taiapis-a-mc-req', 'taiapis-a-mc-rt', 'taiapis-a-mc-s', 'taiapis-a-mc-m', 'taiapis-a-mc-mix', 'taiapis-a-mc-moral'], true, false);
        a.draw('taiapis-a-mc-w0 taiapis-a-mc-w1 taiapis-a-mc-w2');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'retries-limits': {
      facts: [
        ['429', 'リクエストが多すぎる：レート制限に達した状態。retry-after ヘッダーが付くことが多い'],
        ['5xx', 'サーバー側の問題（500、502、503）。たいてい一時的なので、間隔を空けて再試行する'],
        ['その他の 4xx', 'リクエストが間違っている（壊れた JSON、未知のモデル、長すぎる）。再試行では直らない'],
        ['指数バックオフ', '試行の間に 1、2、4、8 … 秒と待ち、1 回の待ち時間と試行回数に上限を設ける'],
        ['ジッター', 'ランダムな追加の待ち時間。多くのクライアントが同じ瞬間に再試行しないようにする'],
        ['RPM / TPM', '1 分あたりのリクエスト数とトークン数。厳しいほうが実際のスループットを決める']
      ],
      pitfalls: [
        '400 も含めてすべてのエラーを再試行し、1 つのバグが失敗呼び出しの洪水になってクォータを食いつぶす。',
        'ジッターなしのバックオフ：全クライアントが足並みをそろえて再試行し、サービスを再び倒してしまう。',
        'すでにメール送信やデータベース書き込みを済ませたエージェントのステップを丸ごと再試行し、処理が 2 回起きる。',
        '1 分あたりのリクエスト数だけを数え、長いプロンプトでは先にトークン数の上限に達することを忘れる。'
      ],
      uses: [
        'すべてのモデル呼び出しを包む共通ラッパー：分類、バックオフ、期限、ログ記録。',
        '大量ジョブの前にトークン数を考慮したリミッター付きのキューを置き、ライブチャットの枠を奪わないようにする。',
        'モデルごとの 429・5xx 率のダッシュボード。上限の引き上げを依頼するか負荷を分散するかの判断に使う。'
      ],
      interview: [
        { q: 'AI API を呼ぶとき、どのエラーをどう再試行しますか？', a: '429 と 5xx を再試行します。retry-after があればそれに従い、なければジッター付きの指数バックオフに、1 回の待ち時間の上限、最大試行回数、全体の期限を設けます。その他の 4xx は再試行せず、ログに残してリクエストを直します。' },
        { q: '上限が 1 分あたり 50 リクエスト・40,000 トークンで、1 リクエストが約 2,000 トークンです。実際のスループットは？', a: '1 分あたり 20 リクエストです：40,000 ÷ 2,000 = 20 のほうが 50 より厳しいからです。キューをそのペースにするか、プロンプトを短くします。' }
      ]
    },
    'prompt-caching': {
      facts: [
        ['プレフィックス', '毎回同じプロンプトの先頭部分：システムプロンプト、ツール定義、長い文書'],
        ['キャッシュ書き込み', '最初の呼び出しがプレフィックスを保存する。多くのプロバイダーの条件では、通常の入力より少し高い'],
        ['キャッシュ読み出し', '同じプレフィックスの後続呼び出しは、そのトークンに入力料金のごく一部だけを払う'],
        ['TTL', '使われないエントリーが残る時間（この例では数分）。ヒットのたびに延長されるのが一般的'],
        ['ヒット率', 'キャッシュ済み入力トークン ÷ 全入力トークン。各レスポンスの usage から読む']
      ],
      pitfalls: [
        'タイムスタンプ、ユーザー名、リクエスト ID をプロンプトの先頭に置き、毎回ミスにしてしまう。',
        '呼び出しごとにツールや文書の順番を入れ替える。バイト列が同じ順で完全に一致する必要がある。',
        'トラフィックが少ないのに節約を期待する。呼び出しの間隔が TTL より長ければ、毎回書き込みの割増を払う。',
        'あるプロバイダーのキャッシュ規則（最小長、TTL、価格）が別のプロバイダーにも当てはまると思い込む。'
      ],
      uses: [
        '質問のたびに同じ長い FAQ やポリシーを送るサポートボット。',
        'ループの各ターンで大きなツール一覧とシステムプロンプトを送り直すエージェント。',
        '1 つの長い文書（契約書、マニュアル）について質問が続くチャット。'
      ],
      interview: [
        { q: 'プロンプトキャッシュを最大限に活かすには、プロンプトをどう構成しますか？', a: '変わらないものはすべて決まった順で先に（システムプロンプト、ツール定義、参考文書）、変わるもの（日付、ユーザーデータ、質問）は最後に置きます。そのうえで usage のキャッシュ済みトークン数を見て、ヒットを確認します。' },
        { q: 'キャッシュヒット率が一晩で 95% から 0% に落ちました。まず何を確認しますか？', a: 'プロンプト先頭の最近の変更です：先頭に入った新しい動的な値、ツール一覧の並べ替え、テンプレートの編集など。連続する 2 つのリクエストの先頭トークンを比較します。' }
      ]
    },
    'batch-jobs': {
      facts: [
        ['バッチ API', '多数のリクエストを 1 つのジョブとして送る。結果は数秒ではなく、あとで返ってくる'],
        ['JSONL', '1 行に 1 つの JSON オブジェクト。バッチの入出力ファイルでよく使われる形式'],
        ['custom_id', '各リクエストに付ける自分の ID。各結果を元データに突き合わせるのに使う'],
        ['割引', 'プロバイダーが空き容量で処理するため、バッチは安いことが多い（この例では 50%）'],
        ['部分的な失敗', '終わったジョブにも、再投入が必要なエラーや期限切れのリクエストが含まれうる']
      ],
      pitfalls: [
        '結果と入力を行番号で結合する。バッチの結果は任意の順で返りうる。',
        '「ジョブ終了」を成功と見なし、エラーや期限切れのリクエストを黙って落とす。',
        'ユーザーが待つ処理にバッチを使い、なぜ回答に何時間もかかるのかと首をかしげる。',
        '冪等な ID なしで巨大なジョブを 1 つ作り、再投入で下流に重複行ができる。'
      ],
      uses: [
        'チケット、レビュー、文書の夜間の分類やタグ付け。',
        '新しいモデルやプロンプトに対して、数千件の評価セットを走らせる。',
        'バックフィル：機能リリース前に、過去データを一度に要約・翻訳する。'
      ],
      interview: [
        { q: 'リアルタイム呼び出しではなくバッチ API を選ぶのはどんなときですか？', a: '誰も回答を待っておらず、数時間後に届けばよいときです：夜間のタグ付け、評価、バックフィルなど。価格が下がり、リアルタイムのクォータをユーザーのために空けておけます。対話的なものはリアルタイムのままです。' },
        { q: 'バッチのパイプラインを信頼できるものにするには？', a: 'すべてのリクエストに安定した custom_id を付け、その ID で結果を突き合わせ、成功・エラー・期限切れを数え、足りない ID を次のバッチで再投入し、再実行しても重複しないよう結果を冪等に書き込みます。' }
      ]
    },
    'model-choice': {
      facts: [
        ['1 リクエストのコスト', '入力トークン × 入力単価 + 出力トークン × 出力単価（価格は 100 万トークンあたり）'],
        ['TTFT', '最初のトークンまでの時間：回答のストリーミングが始まるまでの時間'],
        ['スループット', 'ストリーミング中の毎秒出力トークン数。遅いモデルの長い回答は遅く感じる'],
        ['評価セット', '期待する回答付きの実例を固定したセット。どのモデルも同じ方法で採点する'],
        ['ルーティング', '各リクエストを、その種類をうまく扱える一番安いモデルへ送る']
      ],
      pitfalls: [
        '「念のため」最大のモデルを選び、わずかな品質向上に何倍もの料金を払う。',
        '実際のトラフィックから作った評価セットではなく、手で選んだ数個のプロンプトでモデルを比べる。',
        '入力の数倍の料金がかかることが多い出力トークンを忘れる。',
        'ルーター自身の誤振り分けを測らずに導入する。small に送られた難しいケースは静かに失敗する。'
      ],
      uses: [
        'リリース前に、候補モデルごとの 1 リクエストあたり・月あたりのコストを示す価格表。',
        '段階的ルーティング：FAQ と分類には小さなモデル、複雑なケースには大きなモデル。',
        'プロバイダーが新しいモデルを出したり価格を変えたりするたびに、評価をやり直す。'
      ],
      interview: [
        { q: '新機能のモデルはどう選びますか？', a: '1 リクエストのトークン数と量を見積もり、候補ごとに月額コストとレイテンシを計算し、実例から作った評価セットで品質の基準を決め、合格する中で一番安いモデルを選びます。そのうえで、簡単なケースをさらに安いモデルへ回すことを検討します。' },
        { q: '入力 2,500・出力 400 トークンのリクエストを、100 万トークンあたり $3 / $15 のモデルで送ります。コストは？', a: '2,500 × 3 + 400 × 15 = 13,500 を 100 万で割って $0.0135。月 300,000 リクエストなら $4,050 です。' }
      ]
    }
  });
})();
