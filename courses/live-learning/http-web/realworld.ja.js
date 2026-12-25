/* HTTP & Web Basics track: Real world lessons (level 'pro').
 * debugging with DevTools & curl · a CORS incident after a deploy · a CDN serving stale pages · a web performance budget.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with thw-p- (CSS: realworld.css).
 * Numbers on stage come from the fixed data at the top of each lesson; a check throws if they drift.
 * People, companies and figures are fictional examples; domains use the reserved .example name. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'thw-p-note gray hidden' }); };
  /* paint(a, list): show exactly the listed ids of this lesson, hide every other one */
  var painter = function (all) {
    return function (a, shown) {
      var on = [].concat(shown).join(' ').split(/\s+/).filter(Boolean);
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) { a.hide(off); a.rm(off, 'drawn'); }
      if (on.length) a.show(on);
    };
  };
  var S = [];

  /* ================= 1. Debugging with DevTools & curl ================= */
  /* waterfall: name, type, status, size KB, start ms, duration ms */
  var D_ROWS = [
    ['checkout', 'document', 200, 14, 0, 180],
    ['app.js', 'script', 200, 220, 190, 260],
    ['style.css', 'stylesheet', 200, 38, 190, 120],
    ['hero.webp', 'image', 200, 96, 320, 310],
    ['api/cart', 'fetch', 200, 3, 460, 140],
    ['api/shipping', 'fetch', 200, 2, 610, 2350]
  ];
  var D_SCALE = 3000, D_SLOW = 5;
  /* curl -w phases (ms): DNS, TCP connect, TLS, waiting for the server, download */
  var D_PH = [12, 26, 57, 2215, 40];
  var D_CUM = []; D_PH.reduce(function (s, v) { D_CUM.push(s + v); return s + v; }, 0);
  var D_CARRIER = 2180;
  var D_RUNS = [[200, 2.35], [200, 2.41], [504, 3.00], [200, 2.28], [504, 3.00]];
  var D_AFTER = 180;
  var D_DONE = Math.max.apply(null, D_ROWS.map(function (r) { return r[4] + r[5]; }));
  var D_OTHER = Math.max.apply(null, D_ROWS.filter(function (r, i) { return i !== D_SLOW; }).map(function (r) { return r[5]; }));
  if (D_CUM.join() !== '12,38,95,2310,2350' || D_CUM[4] !== D_ROWS[D_SLOW][5] || D_DONE !== 2960 || D_OTHER !== 310 ||
    D_CUM[2] !== 95 || D_PH[3] !== 2215 || D_CARRIER >= D_PH[3] ||
    D_RUNS.filter(function (r) { return r[0] === 504; }).length !== 2 || D_AFTER !== 180) throw new Error('debug-devtools-curl: data');

  var dRows = ids('thw-p-d-r', D_ROWS.length), dPh = ids('thw-p-d-p', D_PH.length), dRuns = ids('thw-p-d-u', D_RUNS.length);
  var D_ALL = ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n', 'thw-p-d-cp', 'thw-p-d-hd', 'thw-p-d-ul', 'thw-p-d-f0', 'thw-p-d-f1', 'thw-p-d-f2', 'thw-p-d-moral']
    .concat(dRows, dPh, dRuns);
  var dPaint = painter(D_ALL);
  var D_PHN = ['DNS', 'TCP', 'TLS', '待ち', 'ダウンロード'];
  var pc = function (v) { return (100 * v / D_SCALE).toFixed(2) + '%'; };
  var phc = function (v) { return (100 * v / D_CUM[4]).toFixed(2) + '%'; };
  var dNote = function (a, t, html) { tone(a, 'thw-p-d-n', t); a.text('thw-p-d-nt', html); };
  var dRowsTone = function (a, hot) {
    dRows.forEach(function (id, i) {
      tone(a, id, hot && i === D_SLOW ? 'red' : 'gray');
      if (hot && i !== D_SLOW) a.add(id, 'thw-p-dim'); else a.rm(id, 'thw-p-dim');
    });
  };
  var dPhase = function (a, hot, carrier) {
    D_PH.forEach(function (v, i) { tone(a, 'thw-p-d-p' + i, hot && i === 3 ? 'red' : i < 3 ? 'blue' : 'gray'); });
    if (carrier) a.show('thw-p-d-sub'); else a.hide('thw-p-d-sub');
  };

  S.push({
    level: 'pro', id: 'debug-devtools-curl', title: 'DevTools と curl でデバッグする', pillar: 'デバッグ', file: 'ticket-km1042.sh', lang: 'shell',
    tag: '<b>Network</b> パネルで遅いリクエストを見つけ、<b>curl</b> で再現し、時間をフェーズに分け、<b>ヘッダー</b>に遅い区間を教えてもらいます。',
    code: [
      '# KM-1042 "checkout slow, some errors"',
      '# DevTools > Network > reload > sort',
      '# slow row > Copy > Copy as cURL:',
      '$ U=https://tsubame.example/api/shipping',
      '$ curl "$U?cart=881" \\',
      '    -H \'accept: application/json\' \\',
      '    -H \'cookie: sid=REDACTED\'',
      '# headers only (a HEAD request):',
      '$ curl -sI https://tsubame.example/checkout',
      '< HTTP/2 200',
      '< content-type: text/html; charset=utf-8',
      '# where does the time go?',
      '$ curl -so /dev/null -w @t.txt "$U"',
      'dns 0.012  connect 0.038  tls 0.095',
      'ttfb 2.310  total 2.350',
      '# what did the server say?',
      '$ curl -sv "$U" 2>&1 | grep \'^<\'',
      '< HTTP/2 200',
      '< server-timing: carrier;dur=2180',
      '# repeat it: the "sometimes" part',
      '$ F=\'%{http_code} %{time_total}\\n\'',
      '$ for i in 1 2 3 4 5; do',
      '    curl -so /dev/null -w "$F" "$U"; done',
      '200 2.35  200 2.41  504 3.00',
      '200 2.28  504 3.00',
      '# after the fix (carrier rates cached):',
      'ttfb 0.140  total 0.180'
    ].join('\n'),
    html: svg() +
      I('thw-p-d-tk', 20, 8, '<b>KM-1042</b><span>「決済に時間がかかり、ときどきエラーになる」</span><i>Tsubame Shop · サポートから</i>',
        { w: 760, h: 36, cls: 'thw-p-tk amber hidden' }) +
      I('thw-p-d-wh', 20, 52, '<span class="thw-p-c" style="width:112px">名前</span><span class="thw-p-c" style="width:84px">種類</span>' +
        '<span class="thw-p-c" style="width:46px">状態</span><span class="thw-p-c r" style="width:54px">サイズ</span>' +
        '<span class="thw-p-c thw-p-fl">ウォーターフォール · 0–3 s</span><span class="thw-p-c r" style="width:70px">時間</span>',
        { w: 760, h: 22, cls: 'thw-p-row thw-p-head hidden' }) +
      D_ROWS.map(function (r, i) {
        return I('thw-p-d-r' + i, 20, 78 + i * 28, '<span class="thw-p-c m b" style="width:112px">' + r[0] + '</span>' +
          '<span class="thw-p-c m" style="width:84px">' + r[1] + '</span><span class="thw-p-c m" style="width:46px">' + r[2] + '</span>' +
          '<span class="thw-p-c m r" style="width:54px">' + r[3] + ' KB</span>' +
          '<span class="thw-p-trk thw-p-fl"><i style="left:' + pc(r[4]) + ';width:' + pc(r[5]) + '"></i></span>' +
          '<span class="thw-p-c m b r" style="width:70px">' + comma(r[5]) + ' ms</span>',
          { w: 760, h: 24, cls: 'thw-p-row gray hidden' });
      }).join('') +
      noteBox('thw-p-d-n', 20, 254, 360) +
      I('thw-p-d-cp', 400, 262, '<div class="thw-p-ct">Copy as cURL</div><div class="thw-p-ln">✓ メソッドと URL</div>' +
        '<div class="thw-p-ln">✓ ブラウザーが送ったすべてのヘッダー</div><div class="thw-p-ln thw-p-warn">⚠ セッション Cookie も含まれる</div>',
        { w: 380, cls: 'thw-p-box blue hidden' }) +
      I('thw-p-d-hd', 400, 262, '<div class="thw-p-ct">curl -I · HEAD リクエスト</div><div class="thw-p-ln">HTTP/2 <b>200</b></div>' +
        '<div class="thw-p-ln">content-type: text/html</div><div class="thw-p-ln">ボディなし：ステータスとヘッダーのみ</div>',
        { w: 380, cls: 'thw-p-box gray hidden' }) +
      D_PH.map(function (v, i) {
        var start = i ? D_CUM[i - 1] : 0;
        return I('thw-p-d-p' + i, 400, 258 + i * 28, '<span class="thw-p-c b" style="width:82px">' + D_PHN[i] + '</span>' +
          '<span class="thw-p-trk thw-p-fl"><i style="left:' + phc(start) + ';width:' + phc(v) + '"></i>' +
          (i === 3 ? '<em id="thw-p-d-sub" class="hidden" style="left:' + phc(start) + ';width:' + phc(D_CARRIER) + '"></em>' : '') + '</span>' +
          '<span class="thw-p-c m b r" style="width:76px">' + comma(v) + ' ms</span>',
          { w: 380, h: 24, cls: 'thw-p-row gray hidden' });
      }).join('') +
      D_RUNS.map(function (r, i) {
        return I('thw-p-d-u' + i, 400 + (i % 3) * 128, 262 + Math.floor(i / 3) * 62, '<b>' + r[0] + '</b><span>' + r[1].toFixed(2) + ' s</span>',
          { w: 120, h: 52, cls: 'thw-p-run ' + (r[0] === 200 ? 'green' : 'red') + ' hidden' });
      }).join('') +
      I('thw-p-d-ul', 656, 324, '<b>LB 上限</b><span>3.00 s</span>', { w: 120, h: 52, cls: 'thw-p-run amber hidden' }) +
      I('thw-p-d-f0', 400, 262, '<span class="thw-p-c b" style="width:70px">修正前</span><span class="thw-p-trk thw-p-fl"><i style="left:0;width:100%"></i></span>' +
        '<span class="thw-p-c m b r" style="width:80px">2,350 ms</span>', { w: 380, h: 28, cls: 'thw-p-row red hidden' }) +
      I('thw-p-d-f1', 400, 298, '<span class="thw-p-c b" style="width:70px">修正後</span><span class="thw-p-trk thw-p-fl"><i style="left:0;width:' +
        phc(D_AFTER) + '"></i></span><span class="thw-p-c m b r" style="width:80px">180 ms</span>', { w: 380, h: 28, cls: 'thw-p-row green hidden' }) +
      I('thw-p-d-f2', 400, 338, '50 回実行 · 504 は 0 回', { w: 380, cls: 'thw-p-ok hidden' }) +
      moral('thw-p-d-moral', 'curl で再現し、時間を分け、ヘッダーに遅い区間を教えてもらう'),
    steps: [
      { line: [0, 1], say: 'サポートからチケット <b>KM-1042</b> が届きます。決済が遅く、ときどき失敗するという内容です。DevTools を開いて <b>Network</b> を選び、再読み込みすると、すべてのリクエストが<b>ウォーターフォール</b>の行になります。', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh'].concat(dRows));
        dRowsTone(a, false);
      }, wait: 3600 },
      { line: [1], say: '時間で並べ替えます。1 行だけが目立ちます。<b>api/shipping</b> が 2,960 ms のページのうち 2,350 ms を占めています。ほかはどれも 310 ms 以下です。', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n'].concat(dRows));
        dRowsTone(a, true);
        dNote(a, 'red', '<b>容疑者：</b>api/shipping · 2,350 ms。ページは送料を表示する前にこれを待っています。');
      }, wait: 3400 },
      { line: [2, 3, 4, 5, 6], say: '<b>Copy as cURL</b> を使うと、その行が同じメソッド、URL、ヘッダー、Cookie を持つコマンドになります。これでブラウザーの外で繰り返し試せます。', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n', 'thw-p-d-cp'].concat(dRows));
        dRowsTone(a, true);
        dNote(a, 'amber', 'コピーしたコマンドには<b>有効なセッション Cookie</b> が含まれます。チケットやチャットに貼る前に削除しましょう。');
      }, wait: 3600 },
      { line: [7, 8, 9, 10], say: '<b>curl -I</b> は HEAD リクエストを送ります。返ってくるのはステータス行とヘッダーだけです。ステータス、種類、キャッシュを最初に手早く確認できます。', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n', 'thw-p-d-hd'].concat(dRows));
        dRowsTone(a, true);
        dNote(a, 'gray', 'ページ自体はすぐに <b>200</b> を返します。遅いのは配送 API だけなので、そのリクエストを追います。');
      }, wait: 3400 },
      { line: [11, 12, 13, 14], say: '<b>curl -w</b> は開始からの経過時間を表示します。名前解決が 12 ms、接続が 38 ms、TLS が 95 ms、最初のバイトが 2,310 ms で完了しています。', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n'].concat(dRows, dPh));
        dRowsTone(a, true);
        dPhase(a, false, false);
        dNote(a, 'blue', '各フェーズ = このタイマー − 1 つ前のタイマー。右のウォーターフォールはその差を描いています。');
      }, wait: 3800 },
      { line: [13, 14], say: 'DNS、TCP、TLS を合わせても <b>95 ms</b> だけです。その後、サーバーの最初のバイトを <b>2,215 ms 待って</b>います。ネットワークは問題なく、遅いのはサーバーです。', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n'].concat(dRows, dPh));
        dRowsTone(a, true);
        dPhase(a, true, false);
        dNote(a, 'red', '<b>待ち</b>（最初のバイトまでの時間）が全体の 94% です。ネットワークではなく、サーバーの中を調べます。');
      }, wait: 3800 },
      { line: [15, 16, 17, 18], say: '詳細モードではレスポンスヘッダーが見えます。<b>Server-Timing</b> ヘッダーが遅い部分を示しています。2,180 ms は配送業者の料金 API へのその場での呼び出しです。', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n'].concat(dRows, dPh));
        dRowsTone(a, true);
        dPhase(a, true, true);
        dNote(a, 'purple', '<b>server-timing: carrier;dur=2180</b>。待ちバーの紫の部分が配送業者の呼び出しです。すべての決済がこれを待っています。');
      }, wait: 3800 },
      { line: [19, 20, 21, 22, 23, 24], say: '5 回実行します。2 回はちょうど 3.00 s で <b>504</b> を返します。ロードバランサーが 3 s で待つのをやめるためです。1 つの根本原因で 2 つの症状が説明できます。', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n', 'thw-p-d-ul'].concat(dRows, dRuns));
        dRowsTone(a, true);
        dNote(a, 'red', '配送業者がいつもより遅いと、リクエストが <b>3 s</b> の上限を超え、ユーザーにはエラーが表示されます。「遅い」と「ときどき失敗する」は同じバグです。');
      }, wait: 3800 },
      { line: [25, 26], say: '修正：配送料金を 10 分間キャッシュし、呼び出しに 1 s のタイムアウトと定額料金へのフォールバックを設けます。同じ curl が <b>180 ms</b> になり、50 回実行しても 504 は出ません。', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n', 'thw-p-d-f0', 'thw-p-d-f1', 'thw-p-d-f2'].concat(dRows));
        dRowsTone(a, true);
        dNote(a, 'green', 'バグを見つけたときと<b>同じコマンド</b>で確認し、修正前と修正後の数値をチケットに貼りましょう。');
      }, wait: 3800 },
      { line: [0], say: '手順は、遅い行を見つけ、再現し、時間を分け、ヘッダーを読むことです。どんな Web のバグにも同じように使えます。', run: function (a) {
        dPaint(a, ['thw-p-d-tk', 'thw-p-d-wh', 'thw-p-d-n', 'thw-p-d-f0', 'thw-p-d-f1', 'thw-p-d-f2', 'thw-p-d-moral'].concat(dRows));
        dRowsTone(a, true);
        dNote(a, 'green', 'Network パネル → Copy as cURL → <b>-w</b> タイマー → <b>-v</b> ヘッダー → 修正 → 同じコマンドで再確認。');
      }, wait: 3600 }
    ]
  });

  /* ================= 2. Incident: the CORS error after a deploy ================= */
  /* timeline: minutes after 10:00 */
  var C_EV = [[0, '10:00', 'デプロイ'], [4, '10:04', 'アラート'], [12, '10:12', 'コンソール'], [40, '10:40', '暫定対応 ✗'], [65, '11:05', '修正 ✓'], [70, '11:10', '復旧']];
  var C_RATE = 6;                                /* bookings per minute on a normal morning */
  var C_DOWN = C_EV[4][0] - C_EV[0][0];          /* minutes with no bookings */
  var C_LOST = C_RATE * C_DOWN;
  if (C_DOWN !== 65 || C_LOST !== 390 || C_EV[5][0] !== 70) throw new Error('cors-incident: data');
  var cEv = ids('thw-p-c-e', C_EV.length), cH = ids('thw-p-c-h', 9);
  var C_ALL = ['thw-p-c-tl', 'thw-p-c-br', 'thw-p-c-sv', 'thw-p-c-w1', 'thw-p-c-w2', 'thw-p-c-m1', 'thw-p-c-m2', 'thw-p-c-bk', 'thw-p-c-con',
    'thw-p-c-hc', 'thw-p-c-n', 'thw-p-c-moral'].concat(cEv, cH);
  var cPaint = painter(C_ALL);
  var cTime = function (a, k) {
    cEv.forEach(function (id, i) { if (i <= k) a.show(id); else a.hide(id); if (i === k) a.add(id, 'thw-p-now'); else a.rm(id, 'thw-p-now'); });
  };
  var cNote = function (a, t, html) { tone(a, 'thw-p-c-n', t); a.text('thw-p-c-nt', html); };
  var cHead = function (a, t, title, on) {
    tone(a, 'thw-p-c-hc', t);
    a.text('thw-p-c-hct', title);
    cH.forEach(function (id, i) { if (on.indexOf(i) >= 0) a.show(id); else a.hide(id); });
  };
  var cMsg = function (a, m2, t2) { a.text('thw-p-c-m1', 'OPTIONS /bookings + origin'); a.text('thw-p-c-m2', m2); tone(a, 'thw-p-c-m2', t2); };
  var cBook = function (a, n, t) { a.text('thw-p-c-bkv', String(n)); tone(a, 'thw-p-c-bk', t); };
  var C_BASE = ['thw-p-c-tl', 'thw-p-c-br', 'thw-p-c-sv', 'thw-p-c-bk'];
  var C_PRE = ['thw-p-c-w1', 'thw-p-c-w2', 'thw-p-c-m1', 'thw-p-c-m2'];
  var C_HL = [
    'HTTP/2 <b>401</b> · 認証レイヤーから',
    'no access-control-allow-origin',
    'allow-origin: <b>*</b>',
    'allow-credentials: true',
    'HTTP/2 <b>204</b> · OPTIONS は認証を通さない',
    'allow-origin: https://app.hoshi.example',
    'allow-credentials: true',
    'allow-methods: GET, POST · allow-headers: content-type',
    'max-age: 600 · vary: Origin'
  ];

  S.push({
    level: 'pro', id: 'cors-incident', title: 'インシデント：デプロイ後の CORS エラー', pillar: 'インシデント', file: 'inc-0312-cors.sh', lang: 'shell',
    tag: '新しい API ホストのせいで、すべての予約が<b>クロスオリジン</b>リクエストになります。<b>プリフライト</b>が認証レイヤーに弾かれ、<b>ワイルドカード</b>の暫定対応は失敗し、正確な許可リストで解決します。',
    code: [
      '# 10:00 deploy: API gets its own host',
      '#   before: app.hoshi.example/api/...',
      '#   after:  api.hoshi.example/...',
      '# 10:12 console: "blocked by CORS policy:',
      '#   Response to preflight request doesn\'t',
      '#   pass access control check"',
      '# the preflight the browser sends first:',
      '> OPTIONS /bookings HTTP/2',
      '> origin: https://app.hoshi.example',
      '> access-control-request-method: POST',
      '> access-control-request-headers: content-type',
      '# replay: curl -si -X OPTIONS + same -H',
      '< HTTP/2 401',
      '# 10:40 hotfix attempt:',
      '< access-control-allow-origin: *',
      '< access-control-allow-credentials: true',
      '# 11:05 fix: OPTIONS skips auth',
      '< HTTP/2 204',
      '< access-control-allow-origin: https://app.hoshi.example',
      '< access-control-allow-credentials: true',
      '< access-control-allow-methods: GET, POST',
      '< access-control-allow-headers: content-type',
      '< access-control-max-age: 600',
      '< vary: Origin',
      '# the POST itself: 201 + the same allow-*'
    ].join('\n'),
    html: svg(
      wire('thw-p-c-w1', 'M 244 116 L 554 116', { cls: 'thw-p-wire' }) +
      wire('thw-p-c-w2', 'M 554 176 L 244 176', { cls: 'thw-p-wire' })) +
      I('thw-p-c-tl', 20, 8, C_EV.map(function (e, i) {
        return '<span id="thw-p-c-e' + i + '" class="thw-p-ev hidden"><b>' + e[1] + '</b><i>' + e[2] + '</i></span>';
      }).join(''), { w: 760, h: 40, cls: 'thw-p-tl hidden' }) +
      I('thw-p-c-br', 20, 60, '<div class="hd">ブラウザー</div><div class="thw-p-ln">app.hoshi.example</div>' +
        '<div class="thw-p-ln">fetch POST /bookings</div><div class="thw-p-ln">JSON + セッション Cookie</div>', { w: 220, h: 140, cls: 'card blue hidden' }) +
      I('thw-p-c-sv', 560, 60, '<div class="hd">API</div><div class="thw-p-ln">api.hoshi.example</div>' +
        '<div class="thw-p-ln">1. 認証（Cookie 必須）</div><div class="thw-p-ln">2. CORS · 3. アプリ</div>', { w: 220, h: 140, cls: 'card purple hidden' }) +
      I('thw-p-c-m1', 262, 84, 'OPTIONS /bookings + origin', { w: 276, cls: 'thw-p-msg blue hidden' }) +
      I('thw-p-c-m2', 262, 184, '401', { w: 276, cls: 'thw-p-msg red hidden' }) +
      I('thw-p-c-bk', 300, 132, '予約数 / 分 <b id="thw-p-c-bkv">6</b>', { w: 200, cls: 'thw-p-msg green hidden' }) +
      I('thw-p-c-con', 20, 210, '<b>✖</b> Access to fetch at \'https://api.hoshi.example/bookings\' from origin \'https://app.hoshi.example\' has been blocked by CORS policy: <span id="thw-p-c-cont">Response to preflight request doesn\'t pass access control check</span>',
        { w: 390, cls: 'thw-p-con hidden' }) +
      noteBox('thw-p-c-n', 20, 330, 390) +
      I('thw-p-c-hc', 430, 214, '<div class="thw-p-ct" id="thw-p-c-hct">preflight response</div>' + C_HL.map(function (h, i) {
        return '<div id="thw-p-c-h' + i + '" class="thw-p-ln hidden">' + h + '</div>';
      }).join(''), { w: 350, cls: 'thw-p-box gray hidden' }) +
      moral('thw-p-c-moral', 'プリフライトをテストし、オリジンは正確に許可し、ビジネス指標でアラートを出す'),
    steps: [
      { line: [0, 1, 2], say: '10:00、Hoshi Travel。デプロイで API が <b>app.hoshi.example/api</b> から専用ホスト <b>api.hoshi.example</b> に移ります。ホストが違えば<b>オリジン</b>も違うので、ブラウザーは CORS を適用するようになります。', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n'));
        cTime(a, 0);
        cBook(a, C_RATE, 'green');
        cNote(a, 'gray', 'デプロイ前はページと API が同じオリジンだったので、CORS は問題になりませんでした。');
      }, wait: 3800 },
      { line: [0], say: '10:04：予約数が毎分 6 件から <b>0</b> 件に落ちます。API のヘルスチェックは正常のままで、ページも表示されますが、「予約する」のクリックはすべて失敗します。', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n'));
        cTime(a, 1);
        cBook(a, 0, 'red');
        cNote(a, 'red', 'ヘルスチェックはブラウザーを使わずに API を直接呼び出します。CORS の失敗は見えません。');
      }, wait: 3600 },
      { line: [3, 4, 5], say: '10:12：エンジニアがブラウザーのコンソールを開き、本当のエラーを見つけます。<b>プリフライト</b>リクエストが失敗したので、ブラウザーは予約を送信していません。', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n', 'thw-p-c-con'));
        cTime(a, 2);
        cBook(a, 0, 'red');
        a.text('thw-p-c-cont', 'Response to preflight request doesn\'t pass access control check');
        cNote(a, 'amber', 'Network パネルでは OPTIONS の行が赤く表示され、POST の行は現れません。');
      }, wait: 3600 },
      { line: [6, 7, 8, 9, 10], say: 'なぜプリフライトが起きるのでしょうか。<b>Content-Type: application/json</b> のクロスオリジン POST は「シンプル」なリクエストではありません。ブラウザーはまず <b>OPTIONS</b> で、このオリジンがこのメソッドとヘッダーを送ってよいかを尋ねます。', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n', 'thw-p-c-con', 'thw-p-c-w1', 'thw-p-c-m1'));
        a.draw('thw-p-c-w1');
        a.text('thw-p-c-m1', 'OPTIONS /bookings + origin');
        cTime(a, 2);
        cBook(a, 0, 'red');
        a.text('thw-p-c-cont', 'Response to preflight request doesn\'t pass access control check');
        cNote(a, 'blue', '通常のフォーム送信は「シンプル」なのでプリフライトはありません。JSON ボディや独自ヘッダーがあるとプリフライトが発生します。');
      }, wait: 4000 },
      { line: [11, 12], say: 'curl でプリフライトを再現すると <b>401</b> です。ブラウザーはプリフライトに Cookie を付けないため、先に動く認証レイヤーが、CORS ヘッダーが付く前に拒否してしまいます。', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n', 'thw-p-c-con', 'thw-p-c-hc', C_PRE));
        a.draw('thw-p-c-w1 thw-p-c-w2');
        cTime(a, 2);
        cBook(a, 0, 'red');
        cMsg(a, '401 · allow-origin なし', 'red');
        cHead(a, 'red', 'プリフライトの応答', [0, 1]);
        a.text('thw-p-c-cont', 'Response to preflight request doesn\'t pass access control check');
        cNote(a, 'amber', '「curl や Postman では動く」はここでは何の証明にもなりません。CORS を強制するのは<b>ブラウザー</b>だけです。');
      }, wait: 4000 },
      { line: [13, 14, 15], say: '10:40、暫定対応：allow-origin を <b>*</b> にし、allow-credentials を true にしました。それでもブロックされます。Cookie を送るリクエストではワイルドカードは使えません。', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n', 'thw-p-c-con', 'thw-p-c-hc', C_PRE));
        a.draw('thw-p-c-w1 thw-p-c-w2');
        cTime(a, 3);
        cBook(a, 0, 'red');
        cMsg(a, 'allow-origin: * · 拒否', 'red');
        cHead(a, 'red', 'プリフライトの応答', [2, 3]);
        a.text('thw-p-c-cont', 'The value of the \'Access-Control-Allow-Origin\' header must not be the wildcard \'*\' when the request\'s credentials mode is \'include\'');
        cNote(a, 'red', '焦った修正は、バグを直さないままアクセスだけを広げがちです。今回はその両方でした。');
      }, wait: 4000 },
      { line: [16, 17, 18, 19, 20, 21, 22, 23], say: '11:05、本当の修正：OPTIONS は認証を通さずに <b>204</b> を返します。サーバーはオリジンが<b>許可リスト</b>にある場合だけそれを返し、Vary: Origin を付けて、キャッシュがオリジンごとに別の応答を持つようにします。', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n', 'thw-p-c-hc', C_PRE));
        a.draw('thw-p-c-w1 thw-p-c-w2');
        cTime(a, 4);
        cBook(a, 0, 'amber');
        cMsg(a, '204 · 許可', 'green');
        cHead(a, 'green', 'プリフライトの応答', [4, 5, 6, 7, 8]);
        cNote(a, 'green', 'max-age: 600 により、ブラウザーはこの応答を 10 分間再利用でき、呼び出しのたびにプリフライトをしなくて済みます。');
      }, wait: 4200 },
      { line: [24], say: 'これで本来の POST が Cookie 付きで送られ、<b>201</b> が返ります。そのレスポンスにも allow-origin と allow-credentials が必要です。11:10 には予約数が毎分 6 件に戻ります。', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n', 'thw-p-c-hc', C_PRE));
        a.draw('thw-p-c-w1 thw-p-c-w2');
        cTime(a, 5);
        cBook(a, C_RATE, 'green');
        cMsg(a, '201 Created + allow-origin', 'green');
        a.text('thw-p-c-m1', 'POST /bookings + Cookie');
        cHead(a, 'green', 'POST のレスポンス', [5, 6, 8]);
        cNote(a, 'green', 'プリフライトで許可するだけでは足りません。実際のレスポンスも改めてチェックされます。');
      }, wait: 4000 },
      { line: [0, 11], say: '影響：予約ゼロが 65 分間、通常のペースで約 <b>390</b> 件を失いました。ポストモーテムは非難なしで行い、ブラウザーでしか起きないバグにも反応するチェックを加えます。', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n', 'thw-p-c-hc'));
        cTime(a, 5);
        cBook(a, C_RATE, 'green');
        a.text('thw-p-c-m1', 'POST /bookings + Cookie');
        cHead(a, 'blue', 'ポストモーテムの対策', []);
        a.text('thw-p-c-hct', 'ポストモーテムの対策<div class="thw-p-ln">1. CI とスモークテストでプリフライトを curl で確認</div><div class="thw-p-ln">2. ステージングも同じホスト構成にする</div><div class="thw-p-ln">3. 毎分の予約数でアラート</div><div class="thw-p-ln">4. オリジン許可リストを設定で管理しレビュー</div>');
        cNote(a, 'blue', '毎分 6 件 × 65 分 = <b>390</b> 件の予約。ビジネス指標のアラートは、ヘルスチェックが見逃すものを捉えます。');
      }, wait: 4000 },
      { line: [9, 10, 18], say: 'CORS はブラウザーがユーザーを守る仕組みです。ページと API が別のオリジンにあるときは、必ずプリフライトを想定しましょう。', run: function (a) {
        cPaint(a, C_BASE.concat('thw-p-c-n', 'thw-p-c-hc', 'thw-p-c-moral'));
        cTime(a, 5);
        cBook(a, C_RATE, 'green');
        cHead(a, 'green', 'プリフライトの応答', [4, 5, 6, 7, 8]);
        cNote(a, 'green', '正確なオリジン、認証より先に OPTIONS、本来のレスポンスにも同じ allow-*。');
      }, wait: 3600 }
    ]
  });

  /* ================= 3. Incident: the CDN serving stale pages ================= */
  var S_MAXAGE = 86400;                   /* seconds: the HTML rule set by mistake */
  var S_AGE = 5400;                       /* Age header seen at 18:30 */
  var S_FIX = 30, S_CHECK = 90, S_PURGE = 130;   /* minutes after 17:00 */
  var S_RATE = 1.6;                       /* orders per minute on the sale page */
  var S_WRONG = Math.round(S_RATE * S_PURGE);
  var S_LEFT = S_MAXAGE - S_AGE;          /* freshness left for a browser that fetched at 18:30 */
  if (S_AGE !== S_CHECK * 60 || S_WRONG !== 208 || S_LEFT !== 81000 || (S_LEFT + S_AGE) / 3600 !== 24 ||
    S_PURGE - S_FIX !== 100) throw new Error('stale-cache-incident: data');
  var S_EV = [['17:00', 'セールページ公開（誤記）'], ['17:30', 'オリジン修正'], ['18:30', 'curl -I'], ['19:10', 'CDN パージ'], ['翌日 17:00', '最後のブラウザーコピー期限切れ']];
  var sEv = ids('thw-p-s-e', S_EV.length), sH = ids('thw-p-s-h', 10);
  var S_ALL = ['thw-p-s-tl', 'thw-p-s-o', 'thw-p-s-c', 'thw-p-s-b', 'thw-p-s-w1', 'thw-p-s-w2', 'thw-p-s-or', 'thw-p-s-hc', 'thw-p-s-n', 'thw-p-s-moral']
    .concat(sEv, sH);
  var sPaint = painter(S_ALL);
  var S_HL = [
    'cache-control: public, max-age=86400',
    'age: <b>5400</b>（90 分）',
    'x-cache: HIT',
    'cache-control: max-age=0, s-maxage=60',
    'etag: "b7c2" → ブラウザーは if-none-match で確認',
    'HTTP/2 <b>304</b> Not Modified · ボディなし',
    'GET /assets/app.3f9c2b.js',
    'cache-control: max-age=31536000, immutable',
    'キー = host + path + ?lang= + Vary',
    'ログイン後の HTML：private、共有しない'
  ];
  var sTime = function (a, k) {
    sEv.forEach(function (id, i) { if (i <= k) a.show(id); else a.hide(id); if (i === k) a.add(id, 'thw-p-now'); else a.rm(id, 'thw-p-now'); });
  };
  var sBox = function (a, o, c, b) {
    [['o', o], ['c', c], ['b', b]].forEach(function (p) {
      var ok = p[1] === 1980;
      a.text('thw-p-s-' + p[0] + 'v', '¥' + comma(p[1]));
      tone(a, 'thw-p-s-' + p[0], ok ? 'green' : 'red');
    });
  };
  var sHead = function (a, t, title, on) {
    tone(a, 'thw-p-s-hc', t);
    a.text('thw-p-s-hct', title);
    sH.forEach(function (id, i) { if (on.indexOf(i) >= 0) a.show(id); else a.hide(id); });
  };
  var sNote = function (a, t, html) { tone(a, 'thw-p-s-n', t); a.text('thw-p-s-nt', html); };
  var sOrders = function (a, n, t) { a.text('thw-p-s-orv', String(n)); tone(a, 'thw-p-s-or', t); };
  var S_BASE = ['thw-p-s-tl', 'thw-p-s-o', 'thw-p-s-c', 'thw-p-s-b', 'thw-p-s-w1', 'thw-p-s-w2', 'thw-p-s-or', 'thw-p-s-n'];
  var sBoxHtml = function (k, head, sub) {
    return '<div class="hd">' + head + '</div><div class="thw-p-price" id="thw-p-s-' + k + 'v">¥980</div><div class="thw-p-ln">' + sub + '</div>';
  };

  S.push({
    level: 'pro', id: 'stale-cache-incident', title: 'インシデント：CDN が古いページを配信し続ける', pillar: 'インシデント', file: 'inc-0419-stale.sh', lang: 'shell',
    tag: 'HTML に 1 日の <b>max-age</b> を付けたせいで、修正後も間違った価格が表示され続けます。<b>Age</b> を読み、エッジをパージし、ルールを分けます。HTML は短く再検証し、<b>フィンガープリント付き</b>アセットは 1 年キャッシュします。',
    code: [
      '# 17:00 sale page goes live (typo: ¥980)',
      '# 17:30 fixed at origin, users still',
      '#       see ¥980. Why?',
      '$ curl -sI https://midori.example/sale',
      '< HTTP/2 200',
      '< cache-control: public, max-age=86400',
      '< age: 5400',
      '< x-cache: HIT',
      '# bypass the CDN: ask the origin',
      '$ curl -s "$ORIGIN/sale" | grep price',
      '<p class="price">¥1,980</p>',
      '# 19:10 purge the edge (CDN API)',
      '$ curl -X POST "$CDN_API/purge" \\',
      '    -d \'{"paths": ["/sale"]}\'',
      '# new rule for HTML',
      '< cache-control: max-age=0, s-maxage=60',
      '< etag: "b7c2"',
      '# browser revalidates: cheap if unchanged',
      '> if-none-match: "b7c2"',
      '< HTTP/2 304',
      '# assets: new name per build, keep 1 year',
      '# GET /assets/app.3f9c2b.js',
      '< cache-control: max-age=31536000, immutable',
      '# cache key: host + path + query + Vary'
    ].join('\n'),
    html: svg(
      wire('thw-p-s-w1', 'M 252 124 L 282 124', { cls: 'thw-p-wire' }) +
      wire('thw-p-s-w2', 'M 518 124 L 548 124', { cls: 'thw-p-wire' })) +
      I('thw-p-s-tl', 20, 8, S_EV.map(function (e, i) {
        return '<span id="thw-p-s-e' + i + '" class="thw-p-ev hidden"><b>' + e[0] + '</b><i>' + e[1] + '</i></span>';
      }).join(''), { w: 760, h: 40, cls: 'thw-p-tl hidden' }) +
      I('thw-p-s-o', 20, 62, sBoxHtml('o', 'オリジン', 'Midori Books のサーバー'), { w: 230, h: 118, cls: 'card red hidden' }) +
      I('thw-p-s-c', 286, 62, sBoxHtml('c', 'CDN エッジ', '17:00 のコピー'), { w: 230, h: 118, cls: 'card red hidden' }) +
      I('thw-p-s-b', 552, 62, sBoxHtml('b', 'ブラウザー', 'エッジからのコピー'), { w: 228, h: 118, cls: 'card red hidden' }) +
      I('thw-p-s-or', 286, 188, '¥980 での注文：<b id="thw-p-s-orv">0</b>', { w: 230, cls: 'thw-p-msg red hidden' }) +
      I('thw-p-s-hc', 20, 226, '<div class="thw-p-ct" id="thw-p-s-hct">response headers</div>' + S_HL.map(function (h, i) {
        return '<div id="thw-p-s-h' + i + '" class="thw-p-ln hidden">' + h + '</div>';
      }).join(''), { w: 380, cls: 'thw-p-box gray hidden' }) +
      noteBox('thw-p-s-n', 420, 226, 360) +
      moral('thw-p-s-moral', 'HTML は短く再検証 · フィンガープリント付きアセットは長く · 公開時にパージ'),
    steps: [
      { line: [0], say: '17:00、Midori Books。年末セールのページが誤記のまま公開されます。¥1,980 のはずが <b>¥980</b> です。CDN エッジとブラウザーがコピーを保存します。', run: function (a) {
        sPaint(a, S_BASE);
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 0);
        sBox(a, 980, 980, 980);
        sOrders(a, 0, 'red');
        sNote(a, 'gray', 'それぞれの層が自分のコピーを持てます。オリジンサーバー、ユーザーに近い CDN エッジ、そしてブラウザーです。');
      }, wait: 3600 },
      { line: [1, 2], say: '17:30：<b>オリジン</b>で価格が修正されます。しかしお客様にはまだ ¥980 が表示され、間違った価格での注文が続きます。', run: function (a) {
        sPaint(a, S_BASE);
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 1);
        sBox(a, 1980, 980, 980);
        sOrders(a, Math.round(S_RATE * S_FIX), 'red');
        sNote(a, 'red', '古いページのコピーがほかの場所でまだ<b>新鮮</b>なら、元を直すだけでは足りません。');
      }, wait: 3600 },
      { line: [3, 4, 5, 6, 7], say: '18:30：curl -I で原因がわかります。<b>max-age=86400</b> によりどのキャッシュもページを 1 日保持でき、<b>Age: 5400</b> はこのコピーが 90 分前のものであること、x-cache: HIT はエッジが配信したことを示します。', run: function (a) {
        sPaint(a, S_BASE.concat('thw-p-s-hc'));
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 2);
        sBox(a, 1980, 980, 980);
        sOrders(a, Math.round(S_RATE * S_CHECK), 'red');
        sHead(a, 'red', 'レスポンスヘッダー · 18:30', [0, 1, 2]);
        sNote(a, 'red', '根本原因：先月の「高速化」チケットで、HTML を含む<b>すべての</b>レスポンスに 1 日のキャッシュが設定されました。');
      }, wait: 4000 },
      { line: [8, 9, 10], say: 'CDN を経由せずにオリジンへ直接聞くと、<b>¥1,980</b> と返ってきます。コードは正しく、問題はキャッシュされたコピーだけです。', run: function (a) {
        sPaint(a, S_BASE.concat('thw-p-s-hc'));
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 2);
        sBox(a, 1980, 980, 980);
        sOrders(a, Math.round(S_RATE * S_CHECK), 'red');
        sHead(a, 'red', 'レスポンスヘッダー · 18:30', [0, 1, 2]);
        a.flash('thw-p-s-o');
        sNote(a, 'amber', 'コードを変える前にオリジンとエッジを比べましょう。ここでは食い違っているので、キャッシュのバグです。');
      }, wait: 3600 },
      { line: [11, 12, 13], say: '19:10：CDN で /sale をパージします。エッジは ¥1,980 を取得し直します。ブラウザーは ¥980 のコピーを持ち続けます。パージはブラウザーには届きません。この時点で <b>208</b> 件が ¥980 で注文されていました。', run: function (a) {
        sPaint(a, S_BASE.concat('thw-p-s-hc'));
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 3);
        sBox(a, 1980, 1980, 980);
        sOrders(a, S_WRONG, 'amber');
        sHead(a, 'red', 'レスポンスヘッダー · 18:30', [0, 1, 2]);
        sNote(a, 'amber', '18:30 に取得したブラウザーは Age 5400 を受け取ったので、86,400 − 5,400 s = <b>22.5 h</b>、つまり明日の 17:00 までコピーを再利用できます。');
      }, wait: 4200 },
      { line: [4, 6], say: 'これが <b>Age</b> の意味です。ブラウザーは max-age から Age を引きます。ブラウザーのコピーはすべて、エッジがページを取得してから 24 時間後の<b>翌日 17:00</b> に期限切れになります。', run: function (a) {
        sPaint(a, S_BASE.concat('thw-p-s-hc'));
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 4);
        sBox(a, 1980, 1980, 980);
        sOrders(a, S_WRONG, 'amber');
        sHead(a, 'red', 'レスポンスヘッダー · 18:30', [0, 1, 2]);
        sNote(a, 'blue', 'サポートはお客様に再読み込みを案内します。通常の再読み込みでは再検証が行われます。Midori は 208 件の注文をその価格で受けることにしました。');
      }, wait: 3800 },
      { line: [14, 15, 16, 17, 18, 19], say: 'HTML の新しいルール：<b>max-age=0, s-maxage=60</b> と ETag。エッジは 60 s までページを保持でき、ブラウザーは毎回確認して、変更がなければ小さな <b>304</b> を受け取ります。', run: function (a) {
        sPaint(a, S_BASE.concat('thw-p-s-hc'));
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 4);
        sBox(a, 1980, 1980, 1980);
        sOrders(a, S_WRONG, 'gray');
        sHead(a, 'green', '新ルール · HTML', [3, 4, 5]);
        sNote(a, 'green', '修正後の最悪のケースでも、古い HTML は 24 h ではなく 60 s だけです。304 のおかげで再検証は軽く済みます。');
      }, wait: 4000 },
      { line: [20, 21, 22], say: 'アセットは長いキャッシュのままですが、安全に使います。ビルドごとにファイル名へ内容のハッシュを入れるので、新しいビルドは新しい URL になり、古いコピーが配信されることはありません。', run: function (a) {
        sPaint(a, S_BASE.concat('thw-p-s-hc'));
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 4);
        sBox(a, 1980, 1980, 1980);
        sOrders(a, S_WRONG, 'gray');
        sHead(a, 'green', '新ルール · JS、CSS、画像', [6, 7]);
        sNote(a, 'green', '<b>immutable</b> は、この URL を再検証しなくてよいとブラウザーに伝えます。使えるのはフィンガープリント付きのファイルだけです。');
      }, wait: 3800 },
      { line: [23], say: 'ついでに<b>キャッシュキー</b>も確認します。エッジが ?lang= を無視すると、日本語と英語の訪問者が 1 つのコピーを共有してしまいます。ログイン中のユーザー向けページは <b>private</b> にします。', run: function (a) {
        sPaint(a, S_BASE.concat('thw-p-s-hc'));
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 4);
        sBox(a, 1980, 1980, 1980);
        sOrders(a, S_WRONG, 'gray');
        sHead(a, 'amber', 'キャッシュキー', [8, 9]);
        sNote(a, 'amber', '間違ったキーは古いデータより危険です。あるユーザーのページが別のユーザーに配信されることがあります。');
      }, wait: 3800 },
      { line: [15, 22], say: 'ポストモーテムの対策：CMS がページの公開時にパージし、HTML が 120 s を超える Age で配信されたらアラートを出します。', run: function (a) {
        sPaint(a, S_BASE.concat('thw-p-s-hc', 'thw-p-s-moral'));
        a.draw('thw-p-s-w1 thw-p-s-w2');
        sTime(a, 4);
        sBox(a, 1980, 1980, 1980);
        sOrders(a, S_WRONG, 'gray');
        sHead(a, 'green', '新ルール', [3, 4, 7]);
        sNote(a, 'green', 'キャッシュのルールはリリースの一部です。コンテンツの種類ごとに、コードと同じようにレビューしましょう。');
      }, wait: 3600 }
    ]
  });

  /* ================= 4. A web performance budget ================= */
  /* name, budget, before, after (compressed KB transferred, mobile) */
  var B_RES = [['JavaScript', 300, 610, 280], ['画像', 500, 1240, 420], ['CSS', 60, 72, 55], ['フォント', 100, 180, 90]];
  var B_TOTAL = [1000, 0, 0], B_REQ = [60, 96, 52];
  B_RES.forEach(function (r) { B_TOTAL[1] += r[2]; B_TOTAL[2] += r[3]; });
  /* metric, good threshold, before, after, unit */
  var B_MET = [['LCP', 2.5, 4.1, 2.2, ' s'], ['INP', 200, 320, 160, ' ms'], ['CLS', 0.1, 0.18, 0.05, '']];
  var B_PR = 360;                            /* JS after a later pull request adds a chat widget */
  if (B_TOTAL[1] !== 2102 || B_TOTAL[2] !== 845 || B_TOTAL[2] > B_TOTAL[0] || B_REQ[2] > B_REQ[0] ||
    B_MET.some(function (m) { return !(m[2] > m[1] && m[3] <= m[1]); }) || !(B_PR > B_RES[0][1]) ||
    B_RES.some(function (r) { return !(r[2] > r[1] && r[3] <= r[1]); })) throw new Error('perf-budget: data');
  var B_ROWS = B_RES.map(function (r) { return [r[0], r[1], r[2], r[3], ' KB']; })
    .concat([['合計', B_TOTAL[0], B_TOTAL[1], B_TOTAL[2], ' KB'], ['リクエスト', B_REQ[0], B_REQ[1], B_REQ[2], '']]);
  var bRows = ids('thw-p-b-r', B_ROWS.length), bMet = ids('thw-p-b-m', B_MET.length);
  var B_ALL = ['thw-p-b-lb', 'thw-p-b-n', 'thw-p-b-moral'].concat(bRows, bMet);
  var bPaint = painter(B_ALL);
  var bNote = function (a, t, html) { tone(a, 'thw-p-b-n', t); a.text('thw-p-b-nt', html); };
  /* bars: the budget line sits at 40% of every track, so 2.5 x the budget fills it */
  var bPct = function (v, budget) { return Math.min(100, 40 * v / budget).toFixed(1) + '%'; };
  /* state: array of 'b' | 'a' | '' per row (before / after / empty) */
  var bBars = function (a, st) {
    B_ROWS.forEach(function (r, i) {
      var s = st[i], v = s === 'b' ? r[2] : s === 'a' ? r[3] : 0;
      a.css('thw-p-b-r' + i + 'f', 'width', s ? bPct(v, r[1]) : '0%');
      a.text('thw-p-b-r' + i + 'v', s ? comma(v) + ' / ' + comma(r[1]) : '– / ' + comma(r[1]));
      tone(a, 'thw-p-b-r' + i, !s ? 'gray' : v > r[1] ? 'red' : 'green');
    });
  };
  var bFmt = function (m, v) { return (m[0] === 'CLS' ? v.toFixed(2) : String(v)) + m[4]; };
  var bMets = function (a, s) {
    B_MET.forEach(function (m, i) {
      var v = s === 'b' ? m[2] : s === 'a' ? m[3] : null;
      a.text('thw-p-b-m' + i + 'v', v === null ? '–' : bFmt(m, v));
      tone(a, 'thw-p-b-m' + i, v === null ? 'gray' : v > m[1] ? 'red' : 'green');
    });
  };
  var B_ST = { none: ['', '', '', '', '', ''], before: ['b', 'b', 'b', 'b', 'b', 'b'],
    img: ['b', 'a', 'b', 'b', 'b', 'b'], js: ['a', 'a', 'b', 'b', 'b', 'b'], all: ['a', 'a', 'a', 'a', 'a', 'a'] };

  S.push({
    level: 'pro', id: 'perf-budget', title: 'Web パフォーマンス予算', pillar: 'パフォーマンス', file: 'budget-hanabi.sh', lang: 'shell',
    tag: '作る前に上限を決めます。種類ごとの<b>バイト数</b>、<b>リクエスト</b>数、<b>Core Web Vitals</b> です。測定し、最大の原因から直し、予算を破る変更は CI で止めます。',
    code: [
      '# Hanabi Gifts: 78% of visits on phones',
      '# budget (compressed KB, mobile)',
      '#   js 300  img 500  css 60  font 100',
      '#   total 1000  requests 60',
      '# Core Web Vitals, "good" at p75:',
      '#   LCP 2.5 s  INP 200 ms  CLS 0.1',
      '# bytes over the wire for one file:',
      '$ curl -so /dev/null --compressed \\',
      '    -w \'%{size_download}\\n\' "$U/app.js"',
      '# whole page: DevTools > Network,',
      '#   filter by type, read "transferred"',
      '# before: js 610 img 1240 css 72 font 180',
      '#   total 2102 KB, 96 requests',
      '#   LCP 4.1 s  INP 320 ms  CLS 0.18',
      '# fixes',
      '#   img: AVIF/WebP, srcset, loading=lazy',
      '#   js: drop unused libs, split checkout',
      '#   font: subset the Japanese web font',
      '#   LCP: preload hero, fetchpriority=high',
      '#   CLS: width and height on every <img>',
      '# CI: fail the build on a broken budget',
      '$ js=$(cat dist/*.js.gz | wc -c)',
      '$ js=$((js / 1024))',
      '$ [ "$js" -le 300 ] || {',
      '    echo "JS $js KB > 300"; exit 1; }',
      'JS 360 KB > 300    # chat widget PR'
    ].join('\n'),
    html:
      I('thw-p-b-lb', 20, 8, 'Hanabi Gifts · モバイル · <b>例の数値</b> · 線 = 予算', { cls: 'label hidden' }) +
      B_ROWS.map(function (r, i) {
        return I('thw-p-b-r' + i, 20, 36 + i * 44, '<span class="thw-p-c b" style="width:92px">' + r[0] + '</span>' +
          '<span class="thw-p-trk thw-p-fl thw-p-bud"><i id="thw-p-b-r' + i + 'f" style="left:0;width:0"></i><u></u></span>' +
          '<span class="thw-p-c m b r" id="thw-p-b-r' + i + 'v" style="width:120px">–</span>',
          { w: 470, h: 36, cls: 'thw-p-row gray hidden' });
      }).join('') +
      B_MET.map(function (m, i) {
        return I('thw-p-b-m' + i, 510, 36 + i * 88, '<div class="thw-p-mh"><b>' + m[0] + '</b><span id="thw-p-b-m' + i + 'v">–</span></div>' +
          '<div class="thw-p-ln">良好 ≤ ' + m[1] + m[4] + '</div>', { w: 270, h: 78, cls: 'thw-p-box gray hidden' });
      }).join('') +
      noteBox('thw-p-b-n', 20, 306, 760) +
      moral('thw-p-b-moral', '予算があれば「速くして」がビルドで確認できる数値になる'),
    steps: [
      { line: [0], say: '日本のギフトショップ Hanabi Gifts。訪問の <b>78%</b> がスマートフォンからで、混雑したモバイル回線も多く使われています。モバイルの購入は少なめで、ページも遅く感じられます。', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows));
        bBars(a, B_ST.none); bMets(a, '');
        bNote(a, 'gray', '「もっと速く」は誰にも確認できない目標です。チームはまず<b>数値</b>で合意します。');
      }, wait: 3600 },
      { line: [1, 2, 3], say: 'まず<b>重さ</b>の予算です。ファイルの種類ごとのキロバイト、合計、リクエスト数を決めます。各バーの線が上限です。', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows));
        bBars(a, B_ST.none); bMets(a, '');
        bNote(a, 'blue', 'スマートフォンが実際にダウンロードするのと同じく、<b>圧縮後</b>の転送バイト数で数えます。');
      }, wait: 3600 },
      { line: [4, 5], say: '次にユーザーが感じる時間、<b>Core Web Vitals</b> です。LCP は読み込み、INP はタップへの反応、CLS はレイアウトのずれを表します。「良好」かどうかは実際の訪問の 75 パーセンタイルで判断します。', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows, bMet));
        bBars(a, B_ST.none); bMets(a, '');
        bNote(a, 'blue', 'ラボのツールはすばやく再現性のある数値を出します。目標を満たすかを決めるのは、実機からのフィールドデータです。');
      }, wait: 4000 },
      { line: [6, 7, 8, 9, 10, 11, 12], say: '今のページを測ります。どの重さも予算オーバーです。96 リクエストで <b>2,102 KB</b>、上限 1,000 KB の 2 倍以上です。', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows, bMet));
        bBars(a, B_ST.before); bMets(a, '');
        bNote(a, 'red', '画像だけで <b>1,240 KB</b>。一番大きいバーなので、最初に見る場所です。');
      }, wait: 3800 },
      { line: [13], say: 'Vitals も赤です。<b>LCP 4.1 s</b>、INP 320 ms、CLS 0.18。大きなヒーロー画像の読み込みが遅く、重い JavaScript がタップを妨げ、バナーがページを押し下げています。', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows, bMet));
        bBars(a, B_ST.before); bMets(a, 'b');
        bNote(a, 'red', '重さと時間はつながっています。バイトが減れば、遅い回線では LCP もたいてい速くなります。');
      }, wait: 3800 },
      { line: [15], say: 'まず画像です。新しい形式を使い、<b>srcset</b> でスマートフォンにはスマートフォン向けサイズのファイルを渡し、画面外は遅延読み込みにします。1,240 KB が <b>420 KB</b> になります。', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows, bMet));
        bBars(a, B_ST.img); bMets(a, 'b');
        bNote(a, 'amber', 'ヒーロー写真は 390 px の画面に対して幅 2,400 px でした。一番大きな効果は、たいてい一番簡単な修正から得られます。');
      }, wait: 3800 },
      { line: [16, 17], say: 'JavaScript：使っていないカルーセルライブラリと古いタグ 2 つを外し、決済のコードは決済ページでだけ読み込みます。<b>610 → 280 KB</b>。日本語フォントをサブセット化して 90 KB に半減します。', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows, bMet));
        bBars(a, B_ST.all); bMets(a, 'b');
        bNote(a, 'amber', '日本語フォントをまるごと入れると数千文字分になります。サブセットではサイトで使う文字だけを残します。');
      }, wait: 4000 },
      { line: [18, 19], say: 'ヒーロー画像を fetchpriority=high でプリロードし、すべての画像に width と height を指定します。<b>LCP 2.2 s、INP 160 ms、CLS 0.05</b>：すべて「良好」の範囲です。', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows, bMet));
        bBars(a, B_ST.all); bMets(a, 'a');
        bNote(a, 'green', '合計 <b>845 KB</b>、52 リクエスト。予算内で、次の機能を入れる余裕もあります。');
      }, wait: 3800 },
      { line: [20, 21, 22, 23, 24, 25], say: '2 週間後、プルリクエストでチャットウィジェットが追加され、JavaScript が <b>360 KB</b> に増えます。CI のチェックがビルドを失敗させ、ユーザーに届く前に止めます。', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n'].concat(bRows, bMet));
        bBars(a, B_ST.all); bMets(a, 'a');
        a.css('thw-p-b-r0f', 'width', bPct(B_PR, B_RES[0][1]));
        a.text('thw-p-b-r0v', '360 / 300');
        tone(a, 'thw-p-b-r0', 'red');
        bNote(a, 'red', 'チームは選ばなければなりません。ウィジェットをタップ後に読み込むか、ほかを削るかです。予算がトレードオフを迫ります。');
      }, wait: 4000 },
      { line: [1, 4, 20], say: '予算はチームの合意です。種類ごとの上限、実ユーザーの Vitals、そして変更ごとの自動チェック。', run: function (a) {
        bPaint(a, ['thw-p-b-lb', 'thw-p-b-n', 'thw-p-b-moral'].concat(bRows, bMet));
        bBars(a, B_ST.all); bMets(a, 'a');
        bNote(a, 'green', '予算は四半期ごとに見直し、フィールドの Vitals はダッシュボードで追いましょう。');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'debug-devtools-curl': {
      facts: [
        ['Copy as cURL', 'DevTools は、どのリクエストも同じメソッド、URL、ヘッダー、Cookie を持つ curl コマンドに変換できる'],
        ['curl -I', 'HEAD リクエストを送り、ステータス行とヘッダーだけを表示する'],
        ['curl -w のタイマー', 'time_namelookup、time_connect、time_appconnect（TLS）、time_starttransfer（最初のバイト）、time_total。すべて開始からの時間'],
        ['TTFB', '最初のバイトまでの時間。接続後の待ちが長ければサーバーが原因'],
        ['Server-Timing', 'サーバーが自分の処理フェーズを報告するレスポンスヘッダー。例：db;dur=12'],
        ['504 Gateway Timeout', 'プロキシやロードバランサーが、背後のサーバーを待つのをやめた']
      ],
      pitfalls: [
        '有効な Cookie やトークンを含んだ curl コマンドを、チケットやチャットに貼ってしまう。',
        '時間を分ける前に「ネットワークのせい」にする。今回ネットワーク部分は 95 ms だけだった。',
        '1 回だけテストする。断続的なエラーは繰り返さないと見えない。',
        'キャッシュが温まった状態や速い社内ネットワークで測って、直ったことにする。'
      ],
      uses: [
        'あいまいなユーザー報告を、チーム全員が実行できる 1 つの再現コマンドにする。',
        'インシデントのチケットやプルリクエストに修正前後の数値を載せる。',
        'CI ジョブやサーバーから、ステータス、リダイレクト、キャッシュヘッダーをすばやく確認する。'
      ],
      interview: [
        { q: 'ページが遅いとき、ネットワークとサーバーのどちらが原因かをどう見分けますか？', a: '遅いリクエストを curl -w で再現して時間を分けます。DNS、接続、TLS はネットワーク、最初のバイトまでの待ちはサーバーです。そのうえで Server-Timing などのレスポンスヘッダーを読み、サーバーの中を見ます。' },
        { q: 'なぜ 1 つの根本原因で「遅い」と「ときどきエラー」の両方が起きるのですか？', a: '遅い依存先のせいでほとんどのリクエストが遅くなり、それが途中のどこかのタイムアウト（たとえばロードバランサーの 3 s）を超えると、プロキシが待つのをやめて 504 を返すからです。' }
      ]
    },
    'cors-incident': {
      facts: [
        ['オリジン', 'スキーム + ホスト + ポート。app.hoshi.example と api.hoshi.example は別のオリジン'],
        ['プリフライト', 'シンプルでないリクエスト（JSON ボディや独自ヘッダーなど）の前に、ブラウザーが送る OPTIONS リクエスト'],
        ['資格情報（credentials）', 'credentials: \'include\' で送る Cookie や HTTP 認証。プリフライトには付かない'],
        ['ワイルドカードのルール', 'credentials 付きでは、Access-Control-Allow-Origin は * ではなく正確なオリジンでなければならない'],
        ['Vary: Origin', '応答が Origin ヘッダーによって変わることをキャッシュに伝える'],
        ['Access-Control-Max-Age', 'ブラウザーがプリフライトの応答を再利用できる時間']
      ],
      pitfalls: [
        '認証を CORS より前に置き、OPTIONS が 401 になる。',
        '「curl では動く」と答える。CORS を強制するのはブラウザーだけ。',
        '許可リストなしで任意の Origin をそのまま返し、どのサイトでもユーザーの Cookie でデータを読めるようにしてしまう。',
        'プリフライトには CORS ヘッダーを付けたが、本来のレスポンスには付けていない。'
      ],
      uses: [
        'フロントエンドと API を別のホストや CDN に分ける。',
        'デプロイのたびに curl -X OPTIONS で本物のプリフライトを送るスモークテスト。',
        'ヘルスチェックに加えて、毎分の予約数などのビジネスアラートを追加するポストモーテム。'
      ],
      interview: [
        { q: 'CORS エラーがサーバーログにエラーとして出ないのはなぜですか？', a: 'サーバーは普通に応答するか、プリフライトに 401 を返すだけで、レスポンスをブロックすると決めるのはブラウザーだからです。CORS のメッセージはブラウザーのコンソールにしか出ないため、ヘルスチェックも curl も正常に見えます。' },
        { q: '資格情報付きのクロスオリジン呼び出しを安全に許可するには？', a: 'リクエストの Origin を許可リストと照合し、その正確なオリジンを Access-Control-Allow-Origin に返し、Access-Control-Allow-Credentials: true と Vary: Origin を付けます。OPTIONS には認証より先に応答し、本来のレスポンスにも同じヘッダーを付けます。' }
      ]
    },
    'stale-cache-incident': {
      facts: [
        ['max-age', 'ブラウザーでも共有キャッシュでも、レスポンスが新鮮でいられる秒数'],
        ['s-maxage', 'CDN などの共有キャッシュでは max-age より優先される'],
        ['Age', '共有キャッシュがレスポンスを取得してからの秒数。ブラウザーは max-age からこれを引く'],
        ['ETag / 304', 'バージョンを表すタグ。If-None-Match を受けたサーバーは、ボディなしの 304 Not Modified で答えられる'],
        ['immutable', 'この URL のレスポンスは変わらないので、ブラウザーは再検証しなくてよい'],
        ['パージ', 'CDN エッジからコピーを消す。ブラウザーのキャッシュには届かない']
      ],
      pitfalls: [
        'すべてに 1 つのキャッシュルールを使い、アセットと同じく HTML にも長い max-age を付ける。',
        'CDN をパージすればユーザーの画面も直ると思い込む。ブラウザーのコピーは期限切れまで残る。',
        '内容のハッシュがないファイル名（app.js）を長くキャッシュし、新旧のファイルが混ざる。',
        '言語、端末、ログイン状態を無視したキャッシュキーで、あるユーザーのページを別のユーザーに配信する。'
      ],
      uses: [
        'コンテンツの種類ごとのキャッシュ方針：HTML は短く再検証、フィンガープリント付きアセットは 1 年。',
        'コンテンツ公開時にパージする CMS やデプロイパイプラインのフック。',
        '主要ページの Age と x-cache ヘッダーの監視。'
      ],
      interview: [
        { q: 'オリジンでページを直したのに、ユーザーには古いページが見えています。何を確認しますか？', a: 'レスポンスヘッダー（Cache-Control、Age、CDN のヒットを示すヘッダー）です。オリジンとエッジを比べ、エッジをパージします。ブラウザーは max-age − Age が尽きるまで新鮮なコピーを使い続けることも忘れないようにします。' },
        { q: 'HTML と静的アセットのキャッシュをどう分けますか？', a: 'HTML：ブラウザーでの新鮮期間は短くするかなし（max-age=0）にして ETag を付け、CDN では短い s-maxage にします。アセット：ファイル名に内容のハッシュを入れ、max-age を 1 年にして immutable を付けます。新しいビルドは単に新しい URL を使います。' }
      ]
    },
    'perf-budget': {
      facts: [
        ['パフォーマンス予算', 'ページの重さ、リクエスト数、時間について合意した上限。ビルドで確認できる'],
        ['LCP', 'Largest Contentful Paint：主要なコンテンツが表示される時点。良好 ≤ 2.5 s'],
        ['INP', 'Interaction to Next Paint：タップやクリック後の遅れ。良好 ≤ 200 ms'],
        ['CLS', 'Cumulative Layout Shift：ページがどれだけずれるか。良好 ≤ 0.1'],
        ['p75', 'Core Web Vitals は実際のページ読み込みの 75 パーセンタイルで判断される'],
        ['ラボとフィールド', 'ラボ = 管理された環境でのテスト、フィールド = 実ユーザーの端末からのデータ']
      ],
      pitfalls: [
        'ユーザーの多くがスマートフォンなのに、速いノート PC と社内 Wi-Fi だけでテストする。',
        '転送された量ではなく、圧縮前のバイト数や HTML だけを数える。',
        '誰も守らせない予算。CI のチェックがなければ、少しずつまた膨らむ。',
        '1 枚の大きな画像がほかの全部より重いのに、小さなファイルから最適化する。'
      ],
      uses: [
        '作業範囲記述書（SOW）でクライアントとパフォーマンス目標に合意する。',
        'バンドルが上限を超えたらプルリクエストを失敗させる CI ステップ。',
        'ページの種類（トップ、商品、決済）ごとにフィールドの Vitals を四半期ごとに見直す。'
      ],
      interview: [
        { q: 'モバイルのショップのパフォーマンス予算には何を入れますか？', a: '種類ごと（JS、画像、CSS、フォント）と合計の圧縮後 KB、リクエスト数、そして p75 での Core Web Vitals の目標（LCP ≤ 2.5 s、INP ≤ 200 ms、CLS ≤ 0.1）です。加えて、誰が責任を持ち、CI でどう確認するかも決めます。' },
        { q: 'LCP に最も効く修正はたいてい何ですか？', a: '主要な画像やテキストを早く届けることです。適切なサイズで新しい形式の画像、ヒーロー画像のプリロードと fetchpriority=high、レンダリングを妨げるスクリプトやスタイルの削減、そして速いサーバー応答です。' }
      ]
    }
  });
})();
