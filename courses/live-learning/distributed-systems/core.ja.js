/* Distributed Systems track: Foundations lessons (level 'core'): why distribute, retries and idempotency,
 * clocks and ordering.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with at()).
 * Every step calls D(a, k), which paints the full end state of step k, so jumping lands on the same picture
 * as playback. Every class and id starts with tdistribute- (shared CSS: core.css).
 * People, companies and figures are fictional examples. Numbers on stage come from the fixed data below;
 * a check throws if they drift. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tdistribute-';
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: P + 'note gray hidden' }); };
  var note = function (a, id, t, html) { a.show(id); tone(a, id, t); a.text(id + 't', html); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* paint: show exactly the listed ids out of `all` */
  var painter = function (all) {
    return function (a, shown) {
      var on = shown.filter(Boolean);
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
  };
  var finder = function (code) {
    return function () {
      var out = [];
      [].slice.call(arguments).forEach(function (t) {
        var i = code.findIndex(function (l) { return l.indexOf(t) >= 0; });
        if (i < 0) throw new Error('distributed-systems: no code line ' + t);
        out.push(i);
      });
      return out;
    };
  };
  var S = [];

  /* ======================= 1. Why distribute? ======================= */
  var W_TRAFFIC = 2000, W_CAP = 800, W_UP = 0.995;
  var W_N = Math.ceil(W_TRAFFIC / W_CAP);                 /* 3 */
  var W_EACH3 = W_TRAFFIC / 3, W_EACH2 = W_TRAFFIC / 2, W_EACH4 = W_TRAFFIC / 4;
  var W_BOTH = (1 - W_UP) * (1 - W_UP);
  if (W_N !== 3 || Math.round(W_EACH3) !== 667 || W_EACH2 !== 1000 || W_EACH4 !== 500 ||
    Math.round(100 * W_EACH3 / W_CAP) !== 83 || Math.round(100 * W_EACH4 / W_CAP) !== 63 ||
    Math.abs(W_BOTH - 0.000025) > 1e-12) throw new Error('ds-why: data');
  var wCode = [
    '# Kumo Tickets · why one server is not enough',
    'TRAFFIC = 2000          # requests per second at peak',
    'CAPACITY = 800          # one server, requests per second',
    'servers = -(-TRAFFIC // CAPACITY)    # ceil → 3',
    'spare = servers + 1                  # N+1 → 4',
    'print(TRAFFIC / (spare - 1))         # one down → 667',
    '',
    'UP = 0.995              # one copy is up 99.5% of the time',
    'both_down = (1 - UP) ** 2',
    'print(1 - both_down)    # 0.999975, if failures are independent',
    '',
    'def reserve(node, seat, timeout=0.5):',
    '    reply = node.send(("reserve", seat), timeout)',
    '    if reply is None:      # lost? slow? crashed?',
    '        return "unknown"   # we cannot tell which',
    '    return reply'
  ];
  var wAt = finder(wCode);
  var wSrv = range(4).map(function (i) { return P + 'w-s' + i; });
  var wWire = range(4).map(function (i) { return P + 'w-l' + i; });
  var wAll = [P + 'w-cl', P + 'w-n', P + 'w-av', P + 'w-req', P + 'w-rep', P + 'w-q0', P + 'w-q1', P + 'w-q2', P + 'w-moral'].concat(wSrv, wWire);
  var wPaint = painter(wAll);
  var wLoad = function (a, i, load, down) {
    var id = wSrv[i];
    if (down) {
      a.add(id, P + 'down'); tone(a, id, 'red');
      a.css(id + 'b', 'width', '0%');
      a.text(id + 'v', '停止');
      return;
    }
    a.rm(id, P + 'down');
    var p = load / W_CAP;
    tone(a, id, p > 1 ? 'red' : p > 0.9 ? 'amber' : 'green');
    a.css(id + 'b', 'width', Math.min(100, Math.round(100 * p)) + '%');
    a.text(id + 'v', comma(load) + ' req/s · ' + Math.round(100 * p) + '%');
  };
  var wD = function (a, k) {
    var shown = [P + 'w-cl'];
    var loads = [];
    if (k === 0) loads = [[W_TRAFFIC]];
    else if (k === 1) loads = [[W_EACH3], [W_EACH3], [W_EACH3]];
    else if (k === 2) loads = [[W_EACH2], [0, true], [W_EACH2]];
    else if (k === 3) loads = [[W_EACH3], [0, true], [W_EACH3], [W_EACH3]];
    else if (k === 4) loads = [[W_EACH4], [W_EACH4], [W_EACH4], [W_EACH4]];
    else loads = [[W_EACH4]];
    loads.forEach(function (l, i) { shown.push(wSrv[i], wWire[i]); wLoad(a, i, l[0], l[1]); });
    a.text(P + 'w-clv', comma(W_TRAFFIC) + ' req/s');
    if (k <= 3) shown.push(P + 'w-n');
    if (k === 0) note(a, P + 'w-n', 'red', '1 台のサーバーが処理できるのは約 <b>800 req/s</b>。ピークは 2,000 req/s で、能力の <b>250%</b> です。リクエストが滞留してタイムアウトします。');
    if (k === 1) note(a, P + 'w-n', 'green', 'ceil(2,000 ÷ 800) = <b>3 台</b>、1 台あたり約 667 req/s（83%）。これが<b>スケールアウト</b>です。大きなマシンではなく、マシンを増やします。');
    if (k === 2) note(a, P + 'w-n', 'red', 'server-2 がクラッシュしました。残りの 2 台は 1 台あたり <b>1,000 req/s</b>（125%）を受けて遅くなります。一部は動き、一部は動かない: <b>部分故障</b>です。');
    if (k === 3) note(a, P + 'w-n', 'green', '<b>予備</b>を 1 台（N+1）置くと、4 台は 63% で動きます。1 台が落ちても残り 3 台が 667 req/s（83%）を受け持ち、健全なままです。');
    if (k === 4) { shown.push(P + 'w-av'); }
    if (k >= 5) {
      shown.push(P + 'w-req');
      a.text(P + 'w-s0v', k === 5 ? '座席 14C を予約済み' : '座席 14C は予約済み？');
      tone(a, wSrv[0], 'blue');
    }
    if (k >= 6) shown.push(P + 'w-rep');
    if (k === 6) a.text(P + 'w-clv', '待機中… 500 ms');
    if (k >= 7) { shown.push(P + 'w-q0', P + 'w-q1', P + 'w-q2'); a.text(P + 'w-clv', 'タイムアウト: <b>不明</b>'); }
    if (k >= 8) shown.push(P + 'w-moral');
    wPaint(a, shown);
  };
  S.push({
    level: 'core', id: 'ds-why', title: 'なぜ分散するのか？', pillar: '基礎', file: 'why.py',
    tag: '複数のマシンで<b>スケール</b>と<b>稼働率</b>が得られます。その代償は<b>部分故障</b>と、どのメッセージも失ったり遅らせたりしうるネットワークです。',
    code: wCode.join('\n'),
    html: svg(wSrv.map(function (s, i) { return wire(wWire[i], 'M 172 190 L 296 ' + (52 + i * 84), { cls: 'drawn hidden' }); }).join('')) +
      I(P + 'w-cl', 20, 150, '<div class="hd">クライアント</div><div class="' + P + 'sub">コンサート販売のピーク</div><div class="' + P + 'val" id="' + P + 'w-clv">–</div>', { w: 152, cls: 'card blue ' + P + 'node hidden' }) +
      wSrv.map(function (id, i) {
        return I(id, 300, 18 + i * 84, '<div class="hd">server-' + (i + 1) + '</div><div class="' + P + 'bar"><i id="' + id + 'b"></i></div><div class="' + P + 'val" id="' + id + 'v">–</div>',
          { w: 220, h: 72, cls: 'card gray ' + P + 'node hidden' });
      }).join('') +
      noteBox(P + 'w-n', 550, 36, 226) +
      I(P + 'w-av', 550, 36, '<div class="hd">データのコピー 2 つ</div><div class="' + P + 'sub">1 つのコピーの稼働率</div><div class="' + P + 'val">99.5%</div>' +
        '<div class="' + P + 'sub">同時に両方停止</div><div class="' + P + 'val">0.5% × 0.5% = 0.0025%</div>' +
        '<div class="' + P + 'sub">少なくとも 1 つ稼働</div><div class="' + P + 'val">99.9975%</div>' +
        '<div class="' + P + 'sub">故障が独立している場合だけ: 別ラック・別電源・別ゾーン</div>', { w: 232, cls: 'card purple ' + P + 'node hidden' }) +
      I(P + 'w-req', 178, 118, '14C を予約 →', { cls: P + 'chip blue hidden' }) +
      I(P + 'w-rep', 178, 232, '← OK（消失）', { cls: P + 'chip red ' + P + 'lost hidden' }) +
      I(P + 'w-q0', 550, 40, 'リクエストが消えた？', { w: 232, cls: P + 'box amber hidden' }) +
      I(P + 'w-q1', 550, 90, 'サーバーが落ちた？', { w: 232, cls: P + 'box amber hidden' }) +
      I(P + 'w-q2', 550, 140, '返事が消えた？', { w: 232, cls: P + 'box amber hidden' }) +
      moral(P + 'w-moral', 'マシンを増やせばスケールと稼働率、代償は部分故障'),
    steps: [
      { line: wAt('TRAFFIC =', 'CAPACITY ='), say: 'Kumo Tickets は<b>1 台のサーバー</b>で動いています。コンサート販売のピークには毎秒 2,000 件のリクエストが来ますが、1 台で処理できるのは 800 件だけです。', run: function (a) { wD(a, 0); }, wait: 3400 },
      { line: wAt('servers ='), say: 'ロードバランサーの後ろで負荷を<b>3 台</b>に分散します。1 台あたり約 667 req/s、健全な 83% です。', run: function (a) { wD(a, 1); a.flash(wSrv.slice(0, 3)); }, wait: 3200 },
      { line: wAt('servers ='), say: 'マシンは故障します。server-2 が落ちると、その分が他に移って過負荷になります。これが<b>部分故障</b>です。一部は動き、一部は動きません。', run: function (a) { wD(a, 2); a.flash(wSrv[1], 'shake'); }, wait: 3600 },
      { line: wAt('spare =', 'print(TRAFFIC /'), say: 'それを前提に計画します。<b>N+1</b> で動かします。4 台で負荷を分ければ、1 台失っても十分な能力が残ります。', run: function (a) { wD(a, 3); }, wait: 3400 },
      { line: wAt('UP =', 'both_down', 'print(1 - both_down)'), say: 'データの<b>コピーを 2 つ</b>持つと稼働率は 99.5% から 99.9975% に上がります。ただしコピーが独立して故障する場合に限ります。', run: function (a) { wD(a, 4); a.flash(P + 'w-av'); }, wait: 3600 },
      { line: wAt('def reserve', 'reply = node.send'), say: '今度は各部分が<b>ネットワーク</b>越しに話します。クライアントが server-1 に座席 14C の予約を頼み、サーバーは予約します。', run: function (a) { wD(a, 5); a.send(P + 'w-cl', wSrv[0], '14C', ''); }, wait: 3200 },
      { line: wAt('reply = node.send'), say: '返事が戻る途中で<b>消えます</b>。クライアントに見えるのは沈黙だけで、タイムアウトの時計が進みます。', run: function (a) { wD(a, 6); a.flash(P + 'w-rep', 'shake'); }, wait: 3200 },
      { line: wAt('if reply is None', 'return "unknown"'), say: 'タイムアウト後、クライアントには<b>どれ</b>が起きたのか分かりません。座席は予約されたかもしれないし、されていないかもしれません。分散システムは必ずこの<b>不明</b>な結果を扱う必要があります。', run: function (a) { wD(a, 7); }, wait: 4000 },
      { line: wAt('return "unknown"'), say: 'これが取引です。スケールと稼働率を、部分故障と不明な結果で支払います。次のレッスンからは、それとうまく付き合う方法を見ていきます。', run: function (a) { wD(a, 8); }, wait: 3600 }
    ]
  });

  /* ======================= 2. Timeouts, retries and idempotency ======================= */
  var R_AMT = 3200, R_BASE = 100, R_CAP = 1000, R_TRIES = 5;
  var R_WAIT = range(R_TRIES).map(function (i) { return Math.min(R_BASE * Math.pow(2, i), R_CAP); });
  var R_SUM = R_WAIT.reduce(function (s, v) { return s + v; }, 0);
  if (R_WAIT.join() !== '100,200,400,800,1000' || R_SUM !== 2500 || 2 * R_AMT !== 6400) throw new Error('ds-retries: data');
  /* jitter picture: 6 clients, fixed "random" spreads in ms (inside 0..400) */
  var R_JIT = [40, 310, 150, 380, 95, 230];
  if (R_JIT.some(function (v) { return v < 0 || v > 400; })) throw new Error('ds-retries: jitter');
  var rCode = [
    '# PayLeaf · charge a card safely',
    'import random, time',
    '',
    'def charge(api, order_id, amount_yen):',
    '    key = f"charge-{order_id}"     # same key on every retry',
    '    delay = 0.1                     # 100 ms',
    '    for attempt in range(5):',
    '        try:',
    '            return api.post("/charges", amount=amount_yen,',
    '                            idempotency_key=key, timeout=2.0)',
    '        except TimeoutError:',
    '            time.sleep(random.uniform(0, delay))  # full jitter',
    '            delay = min(delay * 2, 1.0)           # cap at 1 s',
    '    raise RuntimeError("give up and alert a human")',
    '',
    'SEEN = {}                           # server side',
    'def handle(key, amount):',
    '    if key in SEEN:',
    '        return SEEN[key]            # replay the first answer',
    '    SEEN[key] = do_charge(amount)',
    '    return SEEN[key]'
  ];
  var rAt = finder(rCode);
  var rBars = range(R_TRIES).map(function (i) { return P + 'r-b' + i; });
  var rDots = range(12).map(function (i) { return P + 'r-d' + i; });
  var rAll = [P + 'r-w1', P + 'r-w2', P + 'r-shop', P + 'r-api', P + 'r-led', P + 'r-l1', P + 'r-l2', P + 'r-seen', P + 'r-req', P + 'r-rep', P + 'r-n',
    P + 'r-bh', P + 'r-tot', P + 'r-jh0', P + 'r-jh1', P + 'r-ok', P + 'r-no', P + 'r-moral'].concat(rBars, rDots);
  var rPaint = painter(rAll);
  var rD = function (a, k) {
    var shown = [];
    if (k <= 4) {
      shown.push(P + 'r-w1', P + 'r-w2', P + 'r-shop', P + 'r-api', P + 'r-led', P + 'r-l1', P + 'r-n');
      a.text(P + 'r-shopv', k === 0 ? 'POST 請求 ¥3,200' : k === 1 ? '2 秒後にタイムアウト' : k === 2 ? '再試行、キーなし' : '再試行、キー charge-A1001');
      tone(a, P + 'r-shop', k === 1 ? 'amber' : 'blue');
      shown.push(P + 'r-req');
      a.text(P + 'r-req', k >= 3 ? 'charge-A1001 →' : '¥3,200 →');
      if (k <= 1) shown.push(P + 'r-rep');
      var dup = k === 2;
      if (dup) shown.push(P + 'r-l2');
      a.text(P + 'r-ledt', '合計 ' + (dup ? '¥6,400' : '¥3,200'));
      tone(a, P + 'r-led', dup ? 'red' : 'green');
      if (k >= 3) shown.push(P + 'r-seen');
      a.text(P + 'r-seenv', k === 4 ? 'charge-A1001 → <b>既出</b>: ch_01 を再送' : 'charge-A1001 → ch_01');
      tone(a, P + 'r-seen', k === 4 ? 'green' : 'purple');
    }
    if (k === 0) note(a, P + 'r-n', 'blue', 'ショップが決済 API に注文 A1001 の請求を頼みます。API はカードに請求し、台帳に <b>ch_01</b> を書き込みます。');
    if (k === 1) note(a, P + 'r-n', 'amber', '返事が消えます。2 秒後ショップはタイムアウトになりますが、お金は<b>引き落とされています</b>。');
    if (k === 2) note(a, P + 'r-n', 'red', '単純な再試行は<b>新しい</b>リクエストです。顧客は 2 回支払います: ¥6,400。');
    if (k === 3) note(a, P + 'r-n', 'purple', '解決策は<b>冪等性キー</b>です。ショップは毎回同じキーを送り、サーバーはキーとその結果を覚えておきます。');
    if (k === 4) note(a, P + 'r-n', 'green', '再試行時、サーバーはキーを見つけて最初の答えを<b>そのまま返します</b>。請求は 1 回、¥3,200 で、ショップにも返事が届きます。');
    if (k === 5) {
      shown.push(P + 'r-bh', P + 'r-tot');
      shown = shown.concat(rBars);
      R_WAIT.forEach(function (w, i) { a.css(rBars[i] + 'c', 'height', Math.round(100 * w / R_CAP) + '%'); a.text(rBars[i] + 'v', comma(w) + ' ms'); });
    }
    if (k === 6) {
      shown.push(P + 'r-jh0', P + 'r-jh1');
      shown = shown.concat(rDots);
    }
    if (k === 7) shown.push(P + 'r-ok', P + 'r-no');
    if (k >= 8) shown.push(P + 'r-ok', P + 'r-no', P + 'r-moral');
    rPaint(a, shown);
  };
  S.push({
    level: 'core', id: 'ds-retries', title: 'タイムアウト、再試行、冪等性', pillar: '基礎', file: 'retry.py',
    tag: 'タイムアウトは「失敗した」という意味ではありません。<b>バックオフとジッター</b>で再試行し、<b>冪等性キー</b>で書き込みを繰り返しても安全にします。',
    code: rCode.join('\n'),
    html: svg(wire(P + 'r-w1', 'M 172 120 L 316 120', { cls: 'drawn hidden' }) + wire(P + 'r-w2', 'M 476 120 L 556 120', { cls: 'drawn hidden' })) +
      I(P + 'r-shop', 20, 70, '<div class="hd">ショップ</div><div class="' + P + 'sub">注文 A1001</div><div class="' + P + 'val" id="' + P + 'r-shopv">–</div>', { w: 152, cls: 'card blue ' + P + 'node hidden' }) +
      I(P + 'r-api', 320, 70, '<div class="hd">決済 API</div><div class="' + P + 'sub">カードに請求する</div>', { w: 156, h: 96, cls: 'card gray ' + P + 'node hidden' }) +
      I(P + 'r-led', 560, 36, '<div class="hd">台帳</div><div class="' + P + 'val" id="' + P + 'r-ledt">–</div>', { w: 214, h: 170, cls: 'card green ' + P + 'node hidden' }) +
      I(P + 'r-l1', 572, 100, 'ch_01 · A1001 · ¥3,200', { w: 196, cls: P + 'box green hidden' }) +
      I(P + 'r-l2', 572, 144, 'ch_02 · A1001 · ¥3,200', { w: 196, cls: P + 'box red hidden' }) +
      I(P + 'r-seen', 320, 196, '<div class="hd">SEEN キー</div><div class="' + P + 'val" id="' + P + 'r-seenv">–</div>', { w: 300, cls: 'card purple ' + P + 'node hidden' }) +
      I(P + 'r-req', 186, 80, '¥3,200 →', { cls: P + 'chip blue hidden' }) +
      I(P + 'r-rep', 186, 136, '← ch_01（消失）', { cls: P + 'chip red ' + P + 'lost hidden' }) +
      noteBox(P + 'r-n', 20, 290, 600) +
      I(P + 'r-bh', 40, 24, 'バックオフ: 再試行の前に待つ（100 ms × 2ⁿ、上限 1 秒）', { cls: 'label hidden' }) +
      rBars.map(function (id, i) {
        return I(id, 60 + i * 110, 60, '<div class="' + P + 'colwrap" style="position:relative;height:200px"><i class="' + P + 'col" id="' + id + 'c"></i></div>' +
          '<div class="' + P + 'axis">再試行 ' + (i + 1) + '</div><div class="' + P + 'axis" id="' + id + 'v">–</div>', { w: 70, cls: 'blue hidden' });
      }).join('') +
      I(P + 'r-tot', 600, 120, '<div class="hd">最悪の場合</div><div class="' + P + 'big">' + comma(R_SUM) + ' ms</div><div class="' + P + 'sub">5 回の再試行で待つ合計。その後あきらめて通知</div>', { w: 180, cls: 'card blue ' + P + 'node hidden' }) +
      I(P + 'r-jh0', 40, 40, '<b>ジッターなし:</b> 6 つのクライアントが同時に再試行し、スパイクになる', { cls: 'label hidden' }) +
      I(P + 'r-jh1', 40, 200, '<b>フルジッター:</b> 各自が 0–400 ms のランダムな時間だけ待つ', { cls: 'label hidden' }) +
      rDots.map(function (id, i) {
        var j = i % 6, spread = i >= 6;
        return I(id, spread ? 60 + R_JIT[j] * 1.6 : 380, spread ? 250 + (j % 2) * 34 : 74 + j * 22, String(j + 1), { cls: P + 'dot ' + (spread ? 'green' : 'red') + ' hidden' });
      }).join('') +
      I(P + 'r-ok', 40, 50, '<div class="hd">繰り返しても安全（冪等）</div><div class="' + P + 'sub">GET /orders/A1001</div><div class="' + P + 'sub">PUT 座席 14C = 予約済み</div><div class="' + P + 'sub">DELETE /cart/7</div><div class="' + P + 'sub">冪等性キー付きの POST</div>', { w: 330, cls: 'card green ' + P + 'node hidden' }) +
      I(P + 'r-no', 420, 50, '<div class="hd">そのままでは安全でない</div><div class="' + P + 'sub">POST /charges（毎回新しい請求）</div><div class="' + P + 'sub">points = points + 100</div><div class="' + P + 'sub">ウェルカムメールを送る</div><div class="' + P + 'sub">ログに行を追加する</div>', { w: 340, cls: 'card red ' + P + 'node hidden' }) +
      moral(P + 'r-moral', 'バックオフとジッターで再試行し、どの書き込みも繰り返して安全に'),
    steps: [
      { line: rAt('def charge', 'return api.post'), say: 'ショップが注文 A1001 に ¥3,200 を請求します。決済 API はお金を受け取り、<b>ch_01</b> として記録します。', run: function (a) { rD(a, 0); a.send(P + 'r-shop', P + 'r-api', '¥3,200', ''); }, wait: 3200 },
      { line: rAt('timeout=2.0', 'except TimeoutError'), say: '返事が消えます。2 秒後ショップには<b>タイムアウト</b>が見えますが、請求は実行済みです。タイムアウトは「分からない」であって、「失敗した」ではありません。', run: function (a) { rD(a, 1); }, wait: 3600 },
      { line: rAt('return api.post'), say: 'ショップが同じリクエストをただ送り直すと、API はまったく新しい請求だと見なします。顧客は<b>2 回</b>支払います。', run: function (a) { rD(a, 2); a.flash(P + 'r-l2', 'shake'); }, wait: 3400 },
      { line: rAt('key = f"charge-', 'idempotency_key=key'), say: '操作に、注文 ID から作った<b>冪等性キー</b>を付けます。再試行のたびに同じキーを送ります。', run: function (a) { rD(a, 3); }, wait: 3400 },
      { line: rAt('if key in SEEN', 'return SEEN[key]'), say: 'サーバーは見たキーの表を持っています。同じキーには<b>最初の答えをもう一度</b>返し、二重請求は起きません。', run: function (a) { rD(a, 4); a.flash(P + 'r-seen'); }, wait: 3600 },
      { line: rAt('delay = 0.1', 'delay = min('), say: 'すぐにぐるぐる再試行してはいけません。<b>指数バックオフ</b>は待ち時間を毎回 2 倍にし、上限で止めます: 100、200、400、800、1,000 ms。', run: function (a) { rD(a, 5); }, wait: 3600 },
      { line: rAt('random.uniform'), say: '何千ものクライアントが同じだけ待つと、一斉に再試行してサーバーに波のように押し寄せます。<b>ジッター</b>はランダムな待ち時間を選び、彼らを分散させます。', run: function (a) { rD(a, 6); }, wait: 3800 },
      { line: rAt('def handle'), say: '読み取りと、値を<b>設定する</b>書き込みは、もともと繰り返しても安全です。値を<b>足す</b>書き込みや作成する書き込みは、再試行の前にキーが必要です。', run: function (a) { rD(a, 7); }, wait: 3600 },
      { line: rAt('raise RuntimeError'), say: '再試行には上限も必要です。最後の試行の後はあきらめて誰かに通知します。バックオフ、ジッター、上限、冪等な書き込みはセットです。', run: function (a) { rD(a, 8); }, wait: 3600 }
    ]
  });

  /* ======================= 3. Clocks and ordering ======================= */
  var C_AOFF = 120, C_BOFF = -300;                       /* ms: A runs fast, B runs slow */
  var C_W1 = 0 + C_AOFF, C_W2 = 100 + C_BOFF;           /* stamps of write 1 (real 0 ms) and write 2 (real 100 ms) */
  if (C_W1 !== 120 || C_W2 !== -200 || !(C_W1 > C_W2)) throw new Error('ds-clocks: skew');
  /* Lamport run: [node, kind, partner event index] ; kinds: 'local', 'send', 'recv' */
  var C_EV = [['A', 'local'], ['A', 'send'], ['B', 'local'], ['B', 'recv', 1], ['B', 'send'], ['C', 'local'], ['C', 'recv', 4]];
  var C_T = (function () {
    var clk = { A: 0, B: 0, C: 0 }, out = [];
    C_EV.forEach(function (e) {
      if (e[1] === 'recv') clk[e[0]] = Math.max(clk[e[0]], out[e[2]]) + 1;
      else clk[e[0]] += 1;
      out.push(clk[e[0]]);
    });
    return out;
  })();
  if (C_T.join() !== '1,2,1,3,4,1,5') throw new Error('ds-clocks: lamport');
  var C_LANE = { A: 90, B: 190, C: 290 };
  var C_X = [150, 270, 150, 350, 450, 230, 560];         /* x of each event on its lane */
  var cCode = [
    '# Hoshi Notes · two servers, two clocks',
    'A_OFFSET = +0.120    # A runs 120 ms fast',
    'B_OFFSET = -0.300    # B runs 300 ms slow',
    'w1 = ("Aya",    0.000 + A_OFFSET)   # first, on A',
    'w2 = ("Aya K.", 0.100 + B_OFFSET)   # second, on B',
    'winner = max([w1, w2], key=lambda w: w[1])',
    'print(winner)   # ("Aya", 0.12): the newer write is lost',
    '',
    'class Lamport:',
    '    def __init__(self):',
    '        self.t = 0',
    '    def tick(self):          # local event or send',
    '        self.t += 1',
    '        return self.t',
    '    def recv(self, msg_t):   # on receive',
    '        self.t = max(self.t, msg_t) + 1',
    '        return self.t'
  ];
  var cAt = finder(cCode);
  var cEv = C_EV.map(function (e, i) { return P + 'c-e' + i; });
  var cAll = [P + 'c-ca', P + 'c-cb', P + 'c-w1', P + 'c-w2', P + 'c-lww', P + 'c-n', P + 'c-la', P + 'c-lb', P + 'c-lc', P + 'c-m1', P + 'c-m2',
    P + 'c-rules', P + 'c-moral'].concat(cEv);
  var cPaint = painter(cAll);
  var cD = function (a, k) {
    var shown = [];
    if (k <= 3) {
      shown.push(P + 'c-ca', P + 'c-cb', P + 'c-n');
      if (k >= 1) shown.push(P + 'c-w1');
      if (k >= 2) shown.push(P + 'c-w2');
      if (k >= 3) shown.push(P + 'c-lww');
      tone(a, P + 'c-w1', k >= 3 ? 'red' : 'blue');
      tone(a, P + 'c-w2', k >= 3 ? 'gray' : 'blue');
    }
    if (k === 0) note(a, P + 'c-n', 'blue', '同じ実時間に、2 つの時計は食い違っています。NTP は時計を<b>近づける</b>だけで完全には一致させず、補正で時計が逆戻りすることさえあります。');
    if (k === 1) note(a, P + 'c-n', 'blue', '書き込み 1 が先に A で起こります。A の進んだ時計は <b>10:00:00.120</b> と刻みます。');
    if (k === 2) note(a, P + 'c-n', 'blue', '書き込み 2 は 100 ms 後に B で起こります。B の遅れた時計は、より早い時刻 <b>09:59:59.800</b> を刻みます。');
    if (k === 3) note(a, P + 'c-n', 'red', '<b>最後の書き込みが勝つ</b>方式は最大の時刻を残します: "Aya"。新しい変更 "Aya K." は黙って失われます。');
    if (k >= 4) {
      shown.push(P + 'c-la', P + 'c-lb', P + 'c-lc', P + 'c-rules');
      var n = k === 4 ? 0 : k === 5 ? 2 : k === 6 ? 5 : 7;
      C_EV.forEach(function (e, i) {
        if (i < n) { shown.push(cEv[i]); a.text(cEv[i], String(C_T[i])); tone(a, cEv[i], e[1] === 'recv' ? 'green' : e[1] === 'send' ? 'blue' : 'gray'); }
      });
      if (n >= 4) shown.push(P + 'c-m1');
      if (n >= 7) shown.push(P + 'c-m2');
      if (k === 8) { tone(a, [cEv[0], cEv[2], cEv[5]], 'amber'); }
    }
    if (k >= 9) shown.push(P + 'c-moral');
    cPaint(a, shown);
  };
  var clockCard = function (id, x, name, time, sub) {
    return I(id, x, 30, '<div class="hd">サーバー ' + name + '</div><div class="' + P + 'big">' + time + '</div><div class="' + P + 'sub">' + sub + '</div>', { w: 240, cls: 'card gray ' + P + 'node hidden' });
  };
  S.push({
    level: 'core', id: 'ds-clocks', title: '時計と順序', pillar: '基礎', file: 'clocks.py',
    tag: 'マシンの時計は<b>ずれる</b>ので、タイムスタンプでサーバー間のイベントを安全に並べることはできません。<b>論理時計</b>は代わりに因果関係で並べます。',
    code: cCode.join('\n'),
    html: svg(wire(P + 'c-m1', 'M ' + (C_X[1] + 13) + ' ' + (C_LANE.A + 13) + ' L ' + (C_X[3] + 13) + ' ' + (C_LANE.B + 11), { cls: 'drawn ' + P + 'blue hidden' }) +
        wire(P + 'c-m2', 'M ' + (C_X[4] + 13) + ' ' + (C_LANE.B + 13) + ' L ' + (C_X[6] + 13) + ' ' + (C_LANE.C + 11), { cls: 'drawn ' + P + 'blue hidden' })) +
      clockCard(P + 'c-ca', 40, 'A', '10:00:00.120', '120 ms 進んでいる') +
      clockCard(P + 'c-cb', 400, 'B', '09:59:59.700', '300 ms 遅れている') +
      I(P + 'c-w1', 40, 150, '<div class="hd">書き込み 1 · A · 先</div><div class="' + P + 'val">name = "Aya"</div><div class="' + P + 'sub">時刻 10:00:00.120</div>', { w: 240, cls: 'card blue ' + P + 'node hidden' }) +
      I(P + 'c-w2', 400, 150, '<div class="hd">書き込み 2 · B · 100 ms 後</div><div class="' + P + 'val">name = "Aya K."</div><div class="' + P + 'sub">時刻 09:59:59.800</div>', { w: 260, cls: 'card blue ' + P + 'node hidden' }) +
      I(P + 'c-lww', 680, 150, '残った:<br>"Aya"', { w: 100, cls: P + 'box red hidden' }) +
      noteBox(P + 'c-n', 40, 270, 620) +
      ['A', 'B', 'C'].map(function (n) {
        return I(P + 'c-l' + n.toLowerCase(), 40, C_LANE[n] + 12, '<span class="' + P + 'lbl" style="position:absolute;left:0;top:-22px">サーバー ' + n + '</span>', { w: 560, h: 2, cls: P + 'lane hidden' });
      }).join('') +
      cEv.map(function (id, i) { return I(id, C_X[i], C_LANE[C_EV[i][0]], '–', { cls: P + 'dot gray hidden' }); }).join('') +
      I(P + 'c-rules', 616, 70, '<div class="hd">ランポートのルール</div><div class="' + P + 'sub">ローカルイベントか送信: <b>t + 1</b></div><div class="' + P + 'sub">メッセージは t を運ぶ</div><div class="' + P + 'sub">受信: <b>max(t, msg) + 1</b></div><div class="' + P + 'sub">灰 ローカル · 青 送信 · 緑 受信</div>', { w: 170, cls: 'card purple ' + P + 'node hidden' }) +
      moral(P + 'c-moral', 'イベントは壁時計ではなく因果（論理時計）で並べる'),
    steps: [
      { line: cAt('A_OFFSET', 'B_OFFSET'), say: '2 台のサーバーはそれぞれ自分の時計を持っています。同じ実時間に、A は 10:00:00.120、B は 09:59:59.700 を指しています。', run: function (a) { cD(a, 0); }, wait: 3600 },
      { line: cAt('w1 ='), say: 'ユーザーが名前を "Aya" に変えます。書き込みは<b>サーバー A</b> に届き、A は自分の時刻を刻みます。', run: function (a) { cD(a, 1); a.flash(P + 'c-w1'); }, wait: 3000 },
      { line: cAt('w2 ='), say: '100 ms 後、ユーザーはそれを "Aya K." に直し、この書き込みは<b>サーバー B</b> に届きます。B の遅れた時計は<b>より早い</b>時刻を付けます。', run: function (a) { cD(a, 2); a.flash(P + 'c-w2'); }, wait: 3600 },
      { line: cAt('winner =', 'print(winner)'), say: '<b>最後の書き込みが勝つ</b>方式でマージすると、時刻の大きい方、つまり古い書き込みが残ります。ユーザーの修正はエラーもなく消えます。', run: function (a) { cD(a, 3); a.flash(P + 'c-lww', 'shake'); }, wait: 3600 },
      { line: cAt('class Lamport', 'self.t = 0'), say: '<b>ランポート時計</b>は時刻を読む代わりにイベントを数えます。各サーバーは 0 から始まるカウンターを持ちます。', run: function (a) { cD(a, 4); }, wait: 3200 },
      { line: cAt('def tick', 'self.t += 1'), say: 'ローカルイベントや送信のたびに 1 足します。A は 1 を数え、次に <b>2</b> を付けたメッセージを送ります。B にも自分のローカルイベント 1 があります。', run: function (a) { cD(a, 5); }, wait: 3400 },
      { line: cAt('def recv', 'max(self.t, msg_t)'), say: '受信時、B はメッセージを追い越します: max(1, 2) + 1 = <b>3</b>。次に B は 4 で C に送り、C にはローカルイベント 1 があります。', run: function (a) { cD(a, 6); a.flash(cEv[3]); }, wait: 3800 },
      { line: cAt('max(self.t, msg_t)'), say: 'C がメッセージを受信: max(1, 4) + 1 = <b>5</b>。あるイベントが別のイベントの原因なら、その番号は必ず<b>小さく</b>なります。', run: function (a) { cD(a, 7); a.flash(cEv[6]); }, wait: 3600 },
      { line: cAt('return self.t'), say: '逆は成り立ちません。黄色の 3 つのイベントはどれも 1 ですが、互いに原因ではありません。これらは<b>並行</b>です。ベクトル時計ならそれを検出できます。', run: function (a) { cD(a, 8); }, wait: 3800 },
      { line: cAt('class Lamport'), say: '壁時計はログや人間のために使います。どの変更が先かを決めるには、因果関係を使います。', run: function (a) { cD(a, 9); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ds-why': {
      facts: [['スケールアウト', '大きなマシンにする代わりにマシンを増やす'], ['部分故障', '一部が故障し、他は動き続ける'],
        ['N+1', '負荷に必要な台数より 1 台多く動かし、1 台が落ちても大丈夫にする'], ['タイムアウト', '呼び出しを「不明」と見なすまで待つ時間']],
      pitfalls: ['全コピーが同じラック・電源・ゾーンを共有しているのに、故障が独立だと思い込むこと。', 'タイムアウトを失敗と見なし、操作が起きなかったかのように振る舞うこと。', 'ピークと 1 台の故障ではなく、平均負荷で台数を決めること。'],
      uses: ['トラフィックのピークを乗り切る必要がある EC サイトやチケットサイト。', '複数のデータセンターにコピーを持つデータベース。', 'ネットワーク越しに呼ぶすべてのサービス。タイムアウトと「不明」時の方針は常に必要です。'],
      interview: [{ q: '分散システムが 1 台の大きなサーバーより難しいのはなぜですか？', a: '部分ごとに独立して故障し、ネットワークはメッセージを失ったり遅らせたり順序を変えたりするので、呼び出し側は「不明」な結果を受け取りえます。全部か無かを前提にせず、部分故障を前提に設計する必要があります。' },
        { q: '2,000 req/s が必要で、1 台は 800 を処理します。何台動かしますか？', a: '負荷は 3 台で賄えますが、1 台が故障しても十分な能力が残るよう 4 台（N+1）で動かします。' }]
    },
    'ds-retries': {
      facts: [['冪等', '2 回行っても 1 回行ったのと同じ効果になること'], ['冪等性キー', 'サーバーが最初の結果を返し直せるよう、リクエストに付けて送る一意の ID'],
        ['指数バックオフ', '失敗するたびに待ち時間を 2 倍にし、上限で止める'], ['ジッター', '待ち時間のランダムな部分。クライアントが一斉に再試行しないようにする']],
      pitfalls: ['再試行のたびに新しい冪等性キーを作ってしまい、キーが役に立たなくなること。', '無限に、または待たずに再試行して、遅いサービスにさらに負荷をかけること。', 'クライアントが再試行しうる期間に比べて、既出キーを短期間しか保存しないこと。'],
      uses: ['決済 API は作成リクエストで冪等性キーを受け付けます。', 'メッセージのコンシューマーは処理済みのメッセージ ID を保存し、重複を飛ばします。', 'クラウドの SDK は、スロットリングされた呼び出しをデフォルトでバックオフとジッター付きで再試行します。'],
      interview: [{ q: '決済の呼び出しがタイムアウトしました。再試行しても安全ですか？', a: '呼び出しが冪等な場合だけです。同じ冪等性キーを送れば、サーバーは再請求せずに最初の結果を返せます。' },
        { q: 'バックオフにジッターを加えるのはなぜですか？', a: 'ジッターがないと、一緒に失敗した多くのクライアントが一緒に再試行し、負荷の波を作ります。ランダムな待ち時間が再試行を分散させます。' }]
    },
    'ds-clocks': {
      facts: [['クロックスキュー', '同じ瞬間における 2 台のマシンの時計の差'], ['NTP', 'Network Time Protocol: 時計を基準に近づけるが、完全には一致させない'],
        ['happened-before（先行関係）', 'a が b の原因になりえたなら a → b（同じプロセス内の順序、またはメッセージ）'], ['ランポート時計', 'カウンター: イベントごとに +1、受信時は max(ローカル, メッセージ) + 1'],
        ['ベクトル時計', 'ノードごとに 1 つのカウンター。「前」「後」「並行」を区別できる']],
      pitfalls: ['人が編集するデータに、壁時計の時刻による最後の書き込み勝ちを使い、更新を黙って失うこと。', '飛ぶことがある壁時計で経過時間を測ること。単調増加の時計を使います。', 'ランポートの番号を「a < b なら a が b の原因」と読むこと。番号が等しい・小さいイベントも並行でありえます。'],
      uses: ['サービスをまたぐログやトレースのイベントを並べる。', '複製されたストアで、競合する書き込みを見つけるためのバージョンベクトル。', '一部のデータベースは、時計の不確かさの上限やハイブリッド論理時計を使ってトランザクションを並べます。'],
      interview: [{ q: '書き込みをタイムスタンプで並べないのはなぜですか？', a: '別のマシンの時計はずれたり補正されたりするので、後の書き込みに早い時刻が付くことがあります。すると最後の書き込み勝ちは新しい値を捨ててしまいます。' },
        { q: 'ランポート時計は何を保証しますか？', a: 'a が b より先に起きたなら L(a) < L(b) です。2 つのイベントが並行かどうかは分かりません。それはベクトル時計が教えてくれます。' }]
    }
  });
})();
