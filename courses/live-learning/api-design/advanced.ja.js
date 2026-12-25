/* API Design track: Advanced lessons (level 'adv'): versioning & deprecation, idempotency keys, rate limits,
 * webhooks, REST vs GraphQL vs gRPC. Built with the TAPI builder from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`. Ids and classes start with tapidesign-.
 * All companies, people and figures are fictional examples. */
(function () {
  'use strict';
  var T = window.TAPI;
  var S = [];
  var merge = function () { var o = {}; [].slice.call(arguments).forEach(function (x) { Object.assign(o, x); }); return o; };
  var each = function (list, v) { var o = {}; list.forEach(function (k) { o[k] = v; }); return o; };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* ======================= 1. Versioning & deprecation ======================= */
  (function () {
    var B = T.lesson('tapidesign-vd-');
    /* change, kind: s = safe (additive), b = breaking, m = depends on the contract */
    var CH = [['+ 任意フィールド giftMessage', 's'], ['+ 新エンドポイント /returns', 's'], ['+ 任意のクエリパラメータ', 's'],
      ['total → totalAmount に改名', 'b'], ['phone を必須に変更', 'b'], ['id: number → string', 'b'], ['+ status 値 "on_hold"', 'm']];
    var MONTHS = ['3月', '4月', '5月', '6月', '7月'], V1 = [100, 62, 30, 9, 2];
    var DEP = 1772323200;                  /* 2026-03-01T00:00:00Z */
    var safe = CH.filter(function (c) { return c[1] === 's'; }).length, brk = CH.filter(function (c) { return c[1] === 'b'; }).length;
    if (safe !== 3 || brk !== 3 || V1.some(function (v, i) { return i && v >= V1[i - 1]; }) ||
      new Date(DEP * 1000).toISOString() !== '2026-03-01T00:00:00.000Z' || new Date(Date.UTC(2026, 5, 30)).getUTCDay() !== 2) throw new Error('versioning-deprecation: data');
    var rows = CH.map(function (c, k) {
      return B.it('c' + k, 20, 30 + k * 36, '<span class="tapidesign-vd-n">' + c[0] + '</span>' + B.sp('k' + k, '', 'tapidesign-vd-k'), { w: 300, h: 30, cls: 'tapidesign-row', tone: 'gray' });
    }).join('');
    var idx = function (kind) { var r = []; CH.forEach(function (c, k) { if (c[1] === kind) r.push(k); }); return r; };
    var mark = function (kinds) {
      var t = {}, x = {};
      CH.forEach(function (c, k) {
        var on = kinds.indexOf(c[1]) >= 0;
        t['c' + k] = on ? { s: 'green', b: 'red', m: 'amber' }[c[1]] : 'gray';
        x['k' + k] = on ? { s: '安全', b: '破壊的', m: '場合による' }[c[1]] : '';
      });
      return { tone: t, text: x };
    };
    var bars = MONTHS.map(function (m, i) {
      return '<div class="tapidesign-vd-b"><span>' + m + '</span><div class="tapidesign-bar amber"><i id="@u' + i + '"></i></div><b>' + B.sp('v' + i, '–') + '</b></div>';
    }).join('');
    var usage = function (n) {
      var c = {}, t = {};
      V1.forEach(function (v, i) { c['u' + i] = { width: i < n ? v + '%' : '0%' }; t['v' + i] = i < n ? v + '%' : '–'; });
      return { css: c, text: t };
    };
    var m1 = mark(['s']), m2 = mark(['s', 'b']), m3 = mark(['s', 'b', 'm']);
    var u3 = usage(3), u5 = usage(5);

    S.push(B.scene({
      level: 'adv', id: 'versioning-deprecation', title: 'バージョニングと非推奨', pillar: '進化', file: 'versions.http', lang: 'yaml',
      tag: '<b>追加的</b>な変更はそのままリリースできます。<b>破壊的</b>変更には、新しいバージョン、公開されたスケジュール、<code>Deprecation</code> と <code>Sunset</code> ヘッダー、そして利用データが必要です。',
      code: [
        '# additive = safe in v1',
        '#  + optional response field',
        '#  + new endpoint, optional param',
        '# breaking = needs v2',
        '#  - rename total -> totalAmount',
        '#  - new required input',
        '#  - change a type (number->string)',
        '',
        'GET /v2/orders/42      # URL version',
        '',
        '# v1 responses while clients move:',
        'Deprecation: @1772323200',
        'Sunset: Tue, 30 Jun 2026 23:59:59 GMT',
        'Link: <https://fern.example/v2>;',
        '      rel="deprecation"',
        '',
        '# after the sunset date:',
        'GET /v1/orders/42  -> 410 Gone'
      ],
      html: rows +
        B.it('ver', 340, 30, B.sp('vt', '–'), { w: 440, cls: 'tapidesign-msg', tone: 'blue' }) +
        B.it('use', 340, 150, '<div class="hd">まだ v1 を使う呼び出しの割合</div>' + bars, { w: 440, cls: 'card', tone: 'amber' }) +
        B.it('note', 20, 296, B.sp('nt', '–'), { w: 300, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, '追加は自由に · 破壊はまれに、バージョン・期日・データとともに'),
      steps: [
        { line: [0, 3], say: 'Fern Market のバックログには7つの API 変更があります。それぞれについて問うべきは、<b>既存の</b>クライアントが壊れるかどうかです。',
          only: 'c0 c1 c2 c3 c4 c5 c6', tone: mark([]).tone, text: mark([]).text },
        { line: [0, 1, 2], say: '追加は<b>安全</b>です。新しい任意フィールド、新しいエンドポイント、新しい任意パラメータなど。古いクライアントは単に無視します。',
          show: 'note', tone: merge(m1.tone, { note: 'green' }), text: merge(m1.text, { nt: 'これはクライアントが<b>寛容な読み手 (tolerant reader)</b> である場合にのみ成り立ちます。未知のフィールドは無視し、それで失敗しないことです。' }) },
        { line: [3, 4, 5, 6], say: '名前の変更、削除、<b>必須</b>入力の追加、型の変更は、いずれも動いているクライアントを<b>壊します</b>。これらには新しいバージョンが必要です。',
          tone: merge(m2.tone, { note: 'red' }), text: merge(m2.text, { nt: '目安: 変更していない古いクライアントがレスポンスで<b>失敗したり誤読したり</b>する可能性があれば、それは破壊的変更です。' }) },
        { line: [0], say: '新しい enum 値はグレーゾーンです。ドキュメントでクライアントに<b>未知の値を想定する</b>よう伝えている場合にのみ安全です。そうでなければ、厳密な switch 文がクラッシュします。',
          tone: merge(m3.tone, { note: 'amber' }), text: merge(m3.text, { nt: '初日から契約に書いておきましょう:「<b>status</b> には新しい値が追加されることがあります」。' }), flash: 'c6' },
        { line: [8], say: '破壊的変更は <b>v2</b> としてリリースします。URL にバージョンを入れる方式が最も分かりやすく、ヘッダーや日付ベースのバージョンを使う API もあります。',
          show: 'ver', tone: merge(m3.tone, { note: 'blue' }), text: merge(m3.text, {
            vt: 'GET /v2/orders/42                  URL\nAccept: application/vnd.fern.v2+json  media type\nFern-Version: 2026-03-01           dated header',
            nt: 'API 全体で1つの方式を選び、クライアントが移行する間は v1 を<b>動かし続けます</b>。' }) },
        { line: [10, 11, 12, 13, 14], say: 'すべての v1 レスポンスに <b>Deprecation</b> (RFC 9745) と <b>Sunset</b> (RFC 8594) ヘッダー、そして移行ガイドへのリンクを付けます。',
          tone: merge(m3.tone, { note: 'purple' }), text: merge(m3.text, {
            vt: 'HTTP/1.1 200 OK\nDeprecation: @1772323200\nSunset: Tue, 30 Jun 2026 23:59:59 GMT\nLink: &lt;https://fern.example/v2&gt;; rel="deprecation"',
            nt: '<b>Deprecation</b> = いつから非推奨か、<b>Sunset</b> = いつ動かなくなる可能性があるか。ツールや SDK が開発者に警告できます。' }), flash: 'ver' },
        { line: [11, 12], say: '次に<b>計測</b>します。クライアントのアップグレードに伴い、v1 への呼び出しは月ごとに減っていきます: ' + V1.slice(0, 3).join('% → ') + '%.',
          show: 'use', tone: merge(m3.tone, { note: 'amber' }), css: u3.css, text: merge(m3.text, u3.text, { nt: 'v1 の呼び出しを <b>API キーごと</b>に数えれば、まだ後押しが必要なクライアントを正確に把握できます。' }) },
        { line: [16, 17], say: '6月には残りわずか ' + V1[4] + '% です。名前を挙げて連絡できる数社のパートナーだけです。サンセット日を過ぎると、v1 は <b>410 Gone</b> を返します。',
          tone: merge(m3.tone, { note: 'red' }), css: u5.css, text: merge(m3.text, u5.text, { nt: '抜き打ちの削除はありません。期日は<b>4か月間</b>すべてのレスポンスに載っており、最後に残ったクライアントには直接メールを送りました。' }) },
        { line: [0, 3, 12], say: '追加によって進化させましょう。破壊が避けられないときはバージョンを分け、プロトコル上で告知し、データで未使用と確認できたものだけを削除します。',
          show: 'moral', hide: 'note', wait: 3600 }
      ]
    }));
  })();

  /* ======================= 2. Idempotency keys ======================= */
  (function () {
    var B = T.lesson('tapidesign-ik-');
    var AMT = 4800, OTHER = 5000, TTL_H = 24;
    var yen = function (n) { return '¥' + comma(n); };
    if (2 * AMT !== 9600 || OTHER === AMT) throw new Error('idempotency-keys: data');
    var KEY = '8e0f6c1a-…-4b2d';

    S.push(B.scene({
      level: 'adv', id: 'idempotency-keys', title: '冪等キー', pillar: '信頼性', file: 'payments.http', lang: 'yaml',
      tag: 'クライアントが選ぶ <b>Idempotency-Key</b> により、サーバーは POST のリトライを見分け、二重に請求する代わりに最初の応答を再送できます。',
      code: [
        'POST /payments',
        'Idempotency-Key: 8e0f6c1a-...-4b2d',
        '{ "orderId": "ord_42",',
        '  "amount": 4800, "currency": "JPY" }',
        '',
        '# server, per key:',
        '# 1 unseen -> charge, then save',
        '#   key -> (hash(body), 201 + body)',
        '# 2 seen, same body -> replay',
        '#   the saved 201; no new charge',
        '# 3 seen, other body -> 422',
        '# 4 first call still running -> 409',
        '# keys expire, e.g. after 24 h'
      ],
      html: B.it('cl', 20, 30, '<b>Fern app</b><small>決済画面</small>', { w: 130, cls: 'card tapidesign-actor', tone: 'blue' }) +
        B.it('sv', 330, 30, '<b>決済 API</b><small>Fern Market</small>', { w: 150, cls: 'card tapidesign-actor', tone: 'purple' }) +
        B.it('ks', 610, 30, '<div class="hd">キーストア</div>' + B.sp('kst', '空'), { w: 170, cls: 'card tapidesign-ik-ks', tone: 'gray' }) +
        B.it('psp', 610, 160, '<div class="hd">Kumo Pay</div><div class="field"><i>請求額</i><b>' + B.sp('chg', '¥0') + '</b></div>', { w: 170, cls: 'card', tone: 'gray' }) +
        B.it('x', 170, 38, '✕ タイムアウト', { cls: 'badge red' }) +
        B.it('rq', 20, 120, B.sp('rqt', '–'), { w: 320, cls: 'tapidesign-msg', tone: 'blue' }) +
        B.it('note', 20, 270, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, '支払い試行ごとに1つのキー: リトライは再送になる'),
      steps: [
        { line: [0, 2, 3], say: 'Aoi が <b>支払う ' + yen(AMT) + '</b> をタップします。アプリは <code>POST /payments</code> を送信します。POST は冪等ではないため、リトライは危険です。',
          only: 'cl sv psp rq', text: { rqt: 'POST /payments\n{ "orderId": "ord_42", "amount": 4800 }', chg: '¥0' }, tone: { psp: 'gray' } },
        { line: [0], say: 'サーバーはカードに請求しますが、レスポンスはトンネル内で失われます。アプリには<b>タイムアウト</b>しか見えません。',
          show: 'x note', text: { chg: yen(AMT), nt: '支払いは行われたのでしょうか? アプリには、<b>リクエスト</b>が失われたのか<b>レスポンス</b>が失われたのか区別できません。' }, tone: { psp: 'green', note: 'amber' },
          send: [['cl', 'sv', 'POST'], ['sv', 'psp', '課金', 'ok', 700]], late: 1300, flash: 'chg' },
        { line: [0], say: 'キーがないと、リトライはまったく新しい支払いに見えます。Aoi は<b>二重</b>に請求されます: ' + yen(2 * AMT) + '.',
          hide: 'x', text: { chg: yen(2 * AMT), nt: 'これが典型的な二重請求です。サポートが手作業で返金し、顧客の信頼は失われます。' }, tone: { psp: 'red glow', note: 'red' },
          send: [['cl', 'sv', 'POST'], ['sv', 'psp', '課金', 'bad', 700]], late: 1300, flash: 'chg' },
        { line: [1], say: '巻き戻します。今回は、アプリが支払い試行ごとに一度だけランダムな <b>Idempotency-Key</b> を作り、毎回の送信に付けます。',
          show: 'ks', text: { chg: '¥0', kst: '空', rqt: 'POST /payments\nIdempotency-Key: ' + KEY + '\n{ "orderId": "ord_42", "amount": 4800 }', nt: 'キーは<b>クライアント</b>側で作る UUID で、カートと一緒に保存され、<b>この</b>支払いのリトライにだけ再利用されます。' },
          tone: { psp: 'gray', note: 'blue', rq: 'blue' }, flash: 'rq' },
        { line: [5, 6, 7], say: 'サーバーはこのキーを初めて見ます。一度だけ請求し、キーを本文のハッシュと送信したレスポンスとともに<b>保存</b>します。',
          text: { chg: yen(AMT), kst: KEY + '\n→ 201 · hash a91c', nt: '保存と請求は1つの作業単位にする (または請求中はキーを<b>ロック</b>する) 必要があります。そうしないと、並行した2回の試行が両方とも請求してしまいます。' },
          tone: { psp: 'green', ks: 'purple', note: 'purple' }, send: [['cl', 'sv', 'POST + キー'], ['sv', 'psp', '課金', 'ok', 700], ['sv', 'ks', '保存', '', 1000]], late: 1400 },
        { line: [8, 9], say: '応答が再び失われ、アプリは<b>同じキー</b>でリトライします。サーバーはキーを見つけ、保存済みの 201 を再送します。請求額は変わらず ' + yen(AMT) + '.',
          show: 'x', text: { chg: yen(AMT), kst: KEY + '\n→ 201 · hash a91c', nt: '2回目の応答は1回目と<b>同一</b>なので、アプリは自信を持って「支払い済み」と表示できます。' },
          tone: { psp: 'green', ks: 'purple glow', note: 'green' }, send: [['cl', 'sv', 'リトライ + キー'], ['sv', 'ks', '照会', '', 700], ['sv', 'cl', '201 (保存済み)', 'ok', 1300]] },
        { line: [10], say: 'バグのあるクライアントが同じキーを ' + yen(OTHER) + ' の支払いに再利用します。本文のハッシュが一致しないため、サーバーは推測せず <b>422</b> で拒否します。',
          hide: 'x', text: { rqt: 'POST /payments\nIdempotency-Key: ' + KEY + '\n{ "orderId": "ord_42", "amount": 5000 }', nt: '同じキー + 異なる本文 = クライアントのバグです。はっきり失敗させましょう。最初の呼び出しが<b>まだ実行中</b>なら 409 を返し、クライアントに待ってもらいます。' },
          tone: { rq: 'red', ks: 'purple', note: 'red' }, send: [['cl', 'sv', 'POST + キー'], ['sv', 'cl', '422', 'bad', 800]] },
        { line: [11, 12], say: 'キーは永遠には残しません。あらゆるリトライ期間をカバーできる長さ、例えば <b>' + TTL_H + ' 時間</b>保持し、その後失効させます。',
          text: { rqt: 'POST /payments\nIdempotency-Key: ' + KEY + '\n{ "orderId": "ord_42", "amount": 4800 }', nt: '<b>Idempotency-Key</b> ヘッダーは IETF のドラフトで、大手の決済 API はすでに同じ考え方を使っています。有効期限とエラーコードをドキュメントに記載しましょう。' },
          tone: { rq: 'blue', ks: 'gray', note: 'gray' } },
        { line: [1, 8], say: 'お金や副作用を生むすべてのエンドポイントはキーを受け付けるべきです。そうすればリトライは無害な再送になります。',
          show: 'moral', hide: 'note', wait: 3600 }
      ]
    }));
  })();

  /* ======================= 3. Rate limits ======================= */
  (function () {
    var B = T.lesson('tapidesign-rl-');
    var CAP = 10, REFILL = 2, BURST = 12;
    /* the same token bucket as the code panel */
    var bucket = { tokens: CAP, at: 0 };
    var allow = function (now) {
      bucket.tokens = Math.min(CAP, bucket.tokens + (now - bucket.at) * REFILL);
      bucket.at = now;
      if (bucket.tokens < 1) return { ok: false, retryAfter: Math.ceil((1 - bucket.tokens) / REFILL) };
      bucket.tokens -= 1;
      return { ok: true };
    };
    var burst = []; for (var k = 0; k < BURST; k++) burst.push(allow(0));
    var after = [allow(1), allow(1)];
    var okN = burst.filter(function (r) { return r.ok; }).length;
    var RETRY = burst[BURST - 1].retryAfter;
    var BACKOFF = [1, 2, 4, 8];
    if (okN !== 10 || RETRY !== 1 || !after[0].ok || !after[1].ok || BACKOFF[3] !== 8) throw new Error('rate-limits: data');
    var dots = function (n) { return '<b>' + new Array(n + 1).join('●') + '</b>' + new Array(CAP - n + 1).join('○'); };
    var chips = []; for (var c = 0; c < BURST; c++) chips.push(B.it('r' + c, 20 + c * 63, 196, '#' + (c + 1), { w: 56, cls: 'tapidesign-ep tapidesign-rl-c', tone: 'gray' }));
    var rid = function (a, b) { var r = []; for (var i = a; i < b; i++) r.push('r' + i); return r; };
    var tones = function (n, rest) { var o = {}; for (var i = 0; i < BURST; i++) o['r' + i] = i < n ? (burst[i].ok ? 'green' : 'red') : 'gray'; return Object.assign(o, rest || {}); };

    S.push(B.scene({
      level: 'adv', id: 'rate-limits', title: 'レート制限', pillar: '信頼性', file: 'bucket.js', lang: 'javascript',
      tag: 'クライアントごとの<b>トークンバケット</b>は短いバーストを許しつつ、平均レートに上限を設けます。上限を超えたら <b>429</b> と <code>Retry-After</code> を返し、クライアントは間隔を空けます。',
      code: [
        'const CAP = 10, REFILL = 2; // per s',
        'const buckets = new Map();  // by key',
        '',
        'function allow(key, now) {',
        '  const b = buckets.get(key) ??',
        '    { tokens: CAP, at: now };',
        '  const add = (now - b.at) * REFILL;',
        '  b.tokens = Math.min(CAP,',
        '                      b.tokens + add);',
        '  b.at = now;',
        '  buckets.set(key, b);',
        '  if (b.tokens < 1) return { ok: false,',
        '    retryAfter: Math.ceil(',
        '      (1 - b.tokens) / REFILL) };',
        '  b.tokens -= 1;',
        '  return { ok: true };',
        '}',
        '// 429 + Retry-After when !ok'
      ],
      html: B.it('cl', 20, 30, '<b>クライアント</b><small>API キー A</small>', { w: 130, cls: 'card tapidesign-actor', tone: 'blue' }) +
        B.it('bk', 290, 22, '<div class="hd">トークンバケット · キー A</div><div class="tapidesign-rl-dots">' + B.sp('dt', dots(CAP)) + '</div>' +
          '<div class="field"><i>トークン</i><b>' + B.sp('tk', '' + CAP) + ' / ' + CAP + '</b></div><div class="field"><i>補充</i><b>+' + REFILL + ' / s</b></div>', { w: 220, cls: 'card', tone: 'purple' }) +
        B.it('hd', 526, 22, B.sp('hdt', '–'), { w: 254, cls: 'tapidesign-msg', tone: 'gray' }) +
        chips.join('') +
        B.it('note', 20, 250, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'バーストは許容、平均には上限、リトライの時期はクライアントに伝える'),
      steps: [
        { line: [0, 1], say: '1社のパートナーの暴走ループが、全員にとって API を遅くすることがあります。そこで <b>API キー</b>ごとに個別の枠を割り当てます。',
          only: 'cl bk note', text: { dt: dots(CAP), tk: '' + CAP, nt: '制限はサービスを守り、<b>公平</b>に保ちます。1つのクライアントが他のすべてのクライアントの容量を使い切ってはいけません。' }, tone: { note: 'gray' } },
        { line: [3, 4, 5, 6, 7, 8, 9], say: '<b>トークンバケット</b>には最大 ' + CAP + ' 個のトークンが入り、毎秒 ' + REFILL + ' 個ずつ補充されます。リクエストごとに1個消費します。',
          tone: { note: 'purple' }, text: { nt: '容量は短い<b>バースト</b>を許し、補充レートが長期的な平均を決めます。ここでは毎秒 ' + REFILL + ' リクエストです。' } },
        { line: [14, 15], say: 'クライアントが ' + BURST + ' 件のリクエストを一斉に送ります。最初の <b>' + okN + '</b> 件はそれぞれトークンを1個使って通過します。これでバケツは空です。',
          show: rid(0, BURST).join(' '), tone: tones(okN, { note: 'green' }), text: { dt: dots(0), tk: '0', nt: '容量までのバーストは許可されます。これにより、並行呼び出しの多い通常のページ読み込みも速いままです。' },
          send: [['cl', 'bk', '×' + okN]] },
        { line: [11, 12, 13, 17], say: 'リクエスト 11 と 12 にはトークンがありません。<b>429 Too Many Requests</b> が返ります: <code>Retry-After: ' + RETRY + '</code>.',
          show: 'hd', tone: tones(BURST, { note: 'red', hd: 'red' }), text: { dt: dots(0), tk: '0', hdt: 'HTTP/1.1 429 Too Many Requests\nRetry-After: ' + RETRY + '\nContent-Type:\n  application/problem+json', nt: '毎秒 ' + REFILL + ' トークンなので次の1個は 0.5 秒後に現れ、切り上げて <b>' + RETRY + ' 秒</b>です。本文は通常の problem オブジェクトです。' },
          flash: 'r10 r11' },
        { line: [6, 7, 8], say: '1秒後には ' + REFILL + ' 個のトークンが戻ります。今後毎秒 ' + REFILL + ' 件で送るクライアントは<b>一切</b>制限されません。',
          tone: tones(BURST, { r10: 'green', r11: 'green', note: 'green', hd: 'green' }), text: { dt: dots(0), tk: '0', hdt: 'HTTP/1.1 200 OK\nX-RateLimit-Limit: 10\nX-RateLimit-Remaining: 0', nt: '1 秒後にリトライすると、両方とも通過して新しい 2 個のトークンを使います。長期的には、クライアントはちょうど<b>補充レート</b>分を得られます。' },
          send: [['cl', 'bk', '#11 #12', 'ok']] },
        { line: [17], say: '良い API は毎回のレスポンスで枠がどれだけ<b>残っているか</b>を伝えるので、行儀の良いクライアントは 429 を受ける前に速度を落とせます。',
          tone: { note: 'blue', hd: 'blue' }, text: { nt: '多くの API は <b>X-RateLimit-*</b> ヘッダーを送ります。標準の <b>RateLimit</b> ヘッダーフィールドは IETF のドラフトです。何を送るかをドキュメントに記載しましょう。' } },
        { line: [1], say: '枠は通常キーごと・プランごとに設定します。例えば無料プランは毎分 60 リクエスト、有料プランは 600 です。',
          text: { hdt: 'プラン     上限\nfree     60 / 分\npro      600 / 分\npartner  契約による', nt: 'IP だけでなく <b>API キー</b>やユーザー単位で制限しましょう。多くのオフィスや携帯電話は1つの IP アドレスを共有しています。' }, tone: { hd: 'purple', note: 'purple' } },
        { line: [17], say: 'クライアント側では、429 や 503 は<b>待て</b>という意味です。Retry-After に従い、なければ ' + BACKOFF.join(', ') + ' 秒と待ち時間を延ばし、ランダムな<b>ジッター</b>を加えます。',
          text: { hdt: 'リトライ 1: 1 秒待機 + ジッター\nリトライ 2: 2 秒待機 + ジッター\nリトライ 3: 4 秒待機 + ジッター\nリトライ 4: 8 秒待機、その後あきらめる', nt: 'ジッターでリトライを分散させれば、何千ものクライアントが<b>同じ秒</b>に一斉に戻ってくることはありません。' }, tone: { hd: 'amber', note: 'amber' } },
        { line: [0], say: '制限は契約の一部です。公開し、伝え、クライアントが上手に待てるようにしましょう。',
          show: 'moral', hide: 'note', wait: 3600 }
      ]
    }));
  })();

  /* ======================= 4. Webhooks ======================= */
  (function () {
    var B = T.lesson('tapidesign-wh-');
    var POLL_S = 10, DAY = 86400, POLLS = DAY / POLL_S, EVENTS = 40;
    var RETRY = ['1分', '5分', '30分', '2 h', '6 h'];
    var TOL = 300;
    if (POLLS !== 8640 || Math.round(100 * EVENTS / POLLS) !== 0 || RETRY.length !== 5 || TOL / 60 !== 5) throw new Error('webhooks: data');
    var ch = RETRY.map(function (r, k) { return B.it('t' + k, 210 + k * 80, 214, r, { w: 72, cls: 'tapidesign-ep tapidesign-wh-t', tone: 'amber' }); }).join('');
    var tids = RETRY.map(function (r, k) { return 't' + k; }).join(' ');

    S.push(B.scene({
      level: 'adv', id: 'webhooks', title: 'Webhook', pillar: 'イベント', file: 'receiver.js', lang: 'javascript',
      tag: 'クライアントがポーリングする代わりに、API がイベントをその URL へ<b>プッシュ</b>します。すべての配信に署名し、バックオフ付きでリトライし、重複を想定しましょう。',
      code: [
        '// receiver: POST /hooks/fern',
        'const sig = parse(req.header(',
        '  "Fern-Signature"));  // t=..,v1=..',
        'const mac = hmacSha256(SECRET,',
        '  sig.t + "." + req.rawBody);',
        'if (!safeEqual(mac, sig.v1))',
        '  return res.status(401).end();',
        'if (nowSec() - sig.t > 300) // 5 min',
        '  return res.status(401).end();',
        'const evt = JSON.parse(req.rawBody);',
        'if (await seen.has(evt.id))',
        '  return res.status(200).end();',
        'await queue.push(evt); // work later',
        'await seen.add(evt.id);',
        'res.status(202).end(); // answer fast',
        '',
        '// sender: retry any non-2xx',
        '// 1m, 5m, 30m, 2h, 6h, then stop'
      ],
      html: B.it('pv', 20, 30, '<b>Fern Market</b><small>イベント送信側</small>', { w: 150, cls: 'card tapidesign-actor', tone: 'purple' }) +
        B.it('rv', 630, 30, '<b>Hoshi Logistics</b><small>/hooks/fern</small>', { w: 150, cls: 'card tapidesign-actor', tone: 'blue' }) +
        B.it('ev', 200, 22, B.sp('evt', '–'), { w: 400, cls: 'tapidesign-msg', tone: 'gray' }) +
        B.it('q', 630, 120, '<div class="hd">キュー → ワーカー</div>' + B.sp('qt', '–'), { w: 150, cls: 'card tapidesign-wh-q', tone: 'green' }) +
        ch +
        B.it('note', 20, 270, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, '署名・リトライ・重複排除: 信頼できる Webhook'),
      steps: [
        { line: [0], say: 'Hoshi Logistics は、支払い済みになった注文を発送する必要があります。ポーリング間隔は ' + POLL_S + ' 秒だと、1日 <b>' + comma(POLLS) + '</b> 回の呼び出しになりますが、実際のイベントは約 ' + EVENTS + ' 件です。',
          only: 'pv rv note', text: { nt: 'ほぼすべてのポーリングが「新着なし」を返し、しかも知らせは最大 <b>' + POLL_S + ' 秒</b>遅れて届きます。' }, tone: { note: 'amber' },
          send: [['rv', 'pv', '新着は?'], ['pv', 'rv', 'なし', 'bad', 800]] },
        { line: [9], say: '<b>Webhook</b> なら、Hoshi は URL を一度登録するだけです。注文が支払われると、Fern Market がそこへ小さなイベントを POST します。',
          show: 'ev', text: { evt: 'POST /hooks/fern\n{ "id": "evt_901",\n  "type": "order.paid",\n  "created": "2026-03-04T09:15:02Z",\n  "data": { "orderId": "ord_42" } }', nt: '実際のイベント1件につき1回の呼び出しです。イベントには固有の <b>id</b> と、受信側が振り分けに使える <b>type</b> があります。' },
          tone: { ev: 'purple', note: 'purple' }, send: [['pv', 'rv', 'order.paid', 'ok']] },
        { line: [1, 2, 3, 4, 5, 6], say: 'その URL には誰でも POST できるため、各配信には<b>署名</b>を付けます。共有シークレットを使った、タイムスタンプと生の本文の HMAC-SHA256 です。',
          text: { evt: 'Fern-Signature: t=1772615702,\n  v1=5d41…c3e9   (HMAC-SHA256)\n\nmac = HMAC(secret, t + "." + body)\nsame as v1?  → genuine', nt: '受信側は<b>生の</b>バイト列で MAC を再計算し、定数時間で比較します。MAC が違えば → 401。' },
          tone: { ev: 'blue', note: 'blue' } },
        { line: [7, 8], say: 'タイムスタンプは署名に含まれるため、受信側は<b>古い</b>配信も拒否できます。攻撃者が先週のイベントを再送することはできません。',
          text: { nt: '署名から <b>' + (TOL / 60) + ' 分</b>以上経ったものは拒否します。シークレットは、新旧両方を受け付ける期間を設けてローテーションします。' }, tone: { note: 'blue' } },
        { line: [12, 13, 14], say: '受信側はすぐに <b>202</b> を返し、処理をキューに入れます。遅いハンドラーはタイムアウトを招き、タイムアウトはリトライを招きます。',
          show: 'q', text: { qt: 'evt_901 をキューへ', nt: '数秒以内に応答し、実際の処理 (配送業者の手配、ラベル印刷) はレスポンスの<b>後</b>に行います。' }, tone: { note: 'green' },
          send: [['rv', 'q', 'evt_901', 'ok']] },
        { line: [16, 17], say: 'Hoshi がデプロイ中でしばらく停止し、配信に 503 が返ります。Fern Market は間隔を広げながら<b>リトライ</b>し、最後には停止してアラートを出します。',
          show: tids, text: { nt: '2xx 以外やタイムアウトのときはバックオフ付きでリトライします。最後の試行の後はエンドポイントを障害中とし、顧客がログから<b>再配信</b>できるようにします。' }, tone: { note: 'amber' },
          send: [['pv', 'rv', 'リトライ', 'bad']] },
        { line: [10, 11], say: 'リトライがあるので配信は<b>少なくとも1回 (at-least-once)</b> です。Hoshi が処理を済ませても応答が失われれば、evt_901 が再び届きます。イベント id で重複排除しましょう。',
          text: { qt: 'evt_901 処理済み → スキップ', nt: '処理済みのイベント id を保存します。2回目の evt_901 にはすぐ <b>200</b> を返し、二重発送はしません。' }, tone: { note: 'red', q: 'amber' },
          send: [['pv', 'rv', 'evt_901 再送', 'bad']] },
        { line: [9], say: 'イベントは<b>順不同</b>で届くこともあります。order.paid より先に order.shipped が来るなどです。タイムスタンプを使うか、API から現在の状態を取得しましょう。',
          text: { evt: 'evt_905  order.shipped   09:20:11\nevt_901  order.paid      09:15:02  (late)\n\n→ GET /orders/ord_42  (truth: "shipped")', nt: 'id と type だけを運ぶ「薄い」イベントなら、受信側は最新のデータを読みにいくことになり、ペイロードに機密情報を載せずに済みます。' },
          tone: { ev: 'amber', q: 'green', note: 'purple' } },
        { line: [0, 14], say: 'Webhook は自分が公開する API として扱いましょう。署名し、リトライし、ドキュメント化し、2回受け取っても安全にします。',
          show: 'moral', hide: 'note ' + tids, wait: 3600 }
      ]
    }));
  })();

  /* ======================= 5. REST vs GraphQL vs gRPC ======================= */
  (function () {
    var B = T.lesson('tapidesign-rg-');
    var RTT = 150;                                   /* ms, mobile round trip */
    var REST = [['GET /orders/42', 4.1], ['GET /customers/9', 1.2], ['GET /products?ids=p1,p2', 2.6]];
    var REST_KB = REST.reduce(function (s, r) { return s + r[1]; }, 0), GQL_KB = 0.6;
    var REST_MS = 2 * RTT, GQL_MS = RTT;           /* order first, then customer + products in parallel */
    if (REST_KB.toFixed(1) !== '7.9' || REST_MS !== 300 || GQL_MS !== 150) throw new Error('rest-graphql-grpc: data');
    var CARD = [['rest', 'REST', 'blue', 20], ['gql', 'GraphQL', 'purple', 280], ['grpc', 'gRPC', 'green', 540]];
    var cards = CARD.map(function (c) {
      return B.it(c[0], c[3], 214, '<div class="hd">' + c[1] + '</div>' + B.sp(c[0] + 't', '–'), { w: 240, cls: 'card tapidesign-rg-card', tone: c[2] });
    }).join('');
    var calls = REST.map(function (r, k) { return B.it('e' + k, 200, 30 + k * 42, r[0] + '<small>' + r[1] + ' KB</small>', { w: 260, cls: 'tapidesign-ep', tone: 'blue' }); }).join('');

    S.push(B.scene({
      level: 'adv', id: 'rest-graphql-grpc', title: 'REST vs GraphQL vs gRPC', pillar: 'トレードオフ', file: 'styles.txt', lang: 'yaml',
      tag: '3つの API スタイルにはそれぞれ得意分野があります。<b>REST</b> は公開されたキャッシュ可能なリソースに、<b>GraphQL</b> は多様な形のデータが必要な画面に、<b>gRPC</b> は高速な内部呼び出しに向いています。',
      code: [
        '# REST: several calls, fixed shapes',
        'GET /orders/42',
        'GET /customers/9',
        'GET /products?ids=p1,p2',
        '',
        '# GraphQL: one call, client picks',
        'query {',
        '  order(id: "42") {',
        '    status',
        '    customer { name }',
        '    items { product { name } }',
        '  }',
        '}',
        '',
        '# gRPC: typed contract (.proto)',
        'service Stock {',
        '  rpc Reserve(ReserveReq)',
        '    returns (ReserveReply);',
        '  rpc Watch(Sku)',
        '    returns (stream Level);',
        '}'
      ],
      html: B.it('app', 20, 30, '<b>注文画面</b><small>ステータス · 顧客 · 商品</small>', { w: 150, cls: 'card tapidesign-actor', tone: 'gray' }) +
        calls +
        B.it('gq', 200, 30, B.sp('gqt', '–'), { w: 300, cls: 'tapidesign-msg', tone: 'purple' }) +
        B.it('m', 530, 30, '<div class="hd">この画面</div><div class="field"><i>往復</i><b>' + B.sp('mrt', '–') + '</b></div>' +
          '<div class="field"><i>待ち時間</i><b>' + B.sp('mms', '–') + '</b></div><div class="field"><i>データ量</i><b>' + B.sp('mkb', '–') + '</b></div>', { w: 250, cls: 'card', tone: 'gray' }) +
        cards +
        B.moral('moral', 392, '流行ではなく、利用者ごとにスタイルを選ぶ'),
      steps: [
        { line: [0], say: 'モバイルの注文画面に必要なのは3つです。注文の<b>ステータス</b>、<b>顧客</b>の名前、そして<b>商品</b>名です。',
          only: 'app', tone: {} },
        { line: [1], say: 'REST では、アプリはまず注文を取得します。必要なのは1つなのに <b>25 個のフィールド</b>すべてを受け取り、さらに次に調べるべき id も受け取ります。',
          show: 'e0 m', text: { mrt: '1', mms: RTT + ' ms', mkb: REST[0][1] + ' KB' }, tone: { m: 'blue' }, send: [['app', 'e0', 'GET']] },
        { line: [2, 3], say: '続いて顧客と商品のためにさらに2回呼び出します。合計 <b>' + REST.length + ' リクエスト</b>、' + RTT + ' ms の待ちが2回、' + REST_KB.toFixed(1) + ' KB で、その大半は使われません。',
          show: 'e1 e2', text: { mrt: '2往復 · ' + REST.length + ' 回', mms: REST_MS + ' ms', mkb: REST_KB.toFixed(1) + ' KB' }, send: [['app', 'e1', 'GET'], ['app', 'e2', 'GET', '', 150]] },
        { line: [0, 1], say: 'それでも REST には強みがあります。シンプルな URL、<b>HTTP キャッシュ</b>と CDN、どんなツールでも理解できるステータスコード。公開 API やパートナー向け API に最適です。',
          show: 'rest', text: { restt: '+ キャッシュ、CDN、シンプルなツール\n+ URL 単位で保護しやすい\n− 形が固定: 取りすぎ・取り足りない' } },
        { line: [5, 6, 7, 8, 9, 10, 11, 12], say: '<b>GraphQL</b> では、アプリは必要なフィールドを正確に指定した1つのクエリを送ります。1往復で ' + GQL_KB + ' KB です。',
          hide: 'e0 e1 e2', show: 'gq', text: { gqt: 'POST /graphql\nquery {\n  order(id: "42") {\n    status\n    customer { name }\n    items { product { name } } } }', mrt: '1', mms: GQL_MS + ' ms', mkb: GQL_KB + ' KB' },
          tone: { m: 'purple' }, send: [['app', 'gq', 'query', 'ok']] },
        { line: [9, 10], say: 'コストはサーバー側に移ります。素朴なリゾルバーは <b>N+1</b> 回のデータベース呼び出しを行い、単一の POST URL では HTTP キャッシュが効かず、大きなクエリには<b>コスト制限</b>が必要です。',
          show: 'gql', text: { gqlt: '+ クライアントがフィールドを選択、1回の呼び出し\n+ 型付きの単一スキーマ\n− N+1、キャッシュ、クエリコスト\n− エラーが 200 の中に入りがち' } },
        { line: [14, 15, 16, 17, 18, 19, 20], say: 'API の裏側では、注文サービスが在庫サービスを毎秒数千回呼び出します。<b>gRPC</b>: HTTP/2 上のバイナリ protobuf で、スタブは自動生成されます。',
          show: 'grpc', text: { grpct: '+ 高速なバイナリ、型付きの .proto\n+ 双方向ストリーミング\n− ブラウザには gRPC-Web が必要\n− 読みにくく curl しにくい' }, tone: { m: 'gray' } },
        { line: [18, 19], say: '多くの企業はこれらを<b>組み合わせて</b>います。パートナーには REST、自社アプリには GraphQL (または BFF)、内部サービス間には gRPC です。',
          tone: { rest: 'blue glow', gql: 'purple glow', grpc: 'green glow' } },
        { line: [0, 5, 14], say: 'どれかが「最良」というわけではありません。誰が、どれくらいの頻度で、どこから呼び出し、何をキャッシュする必要があるのかを問いましょう。',
          show: 'moral', tone: { rest: 'blue', gql: 'purple', grpc: 'green' }, wait: 3600 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'versioning-deprecation': {
      facts: [
        ['追加的変更', '新しい任意フィールド、エンドポイント、パラメータ。クライアントが未知のフィールドを無視するなら安全'],
        ['破壊的変更', '名前の変更や削除、新しい必須入力、型や意味の変更、より厳しいバリデーション'],
        ['バージョンの指定方式', 'URL (<code>/v2</code>)、メディアタイプ (<code>Accept</code>)、または日付付きバージョンヘッダー'],
        ['Deprecation ヘッダー', 'RFC 9745: リソースがいつから非推奨かを <code>@</code> + Unix 秒で示す'],
        ['Sunset ヘッダー', 'RFC 8594: リソースが応答しなくなる可能性のある HTTP 日付']
      ],
      pitfalls: [
        '「そのフィールドは誰も使っていない」と考えてマイナーリリースで名前を変える (必ず誰かが使っています)。',
        '小さな変更のたびに v2 を作り、5つのバージョンを同時に保守する羽目になる。',
        'クライアント開発者が読まないブログ記事だけでサンセットを告知する。',
        '誰がまだ呼び出しているかを計測せずに v1 を削除する。'
      ],
      uses: [
        '未知のクライアントが多く、移行期間が長い公開 API。',
        '古いバージョンが何か月もインストールされたままになるため、サーバーが互換性を保つ必要があるモバイルアプリ。',
        '破壊的変更の前の最低告知期間を定めたパートナー契約。'
      ],
      interview: [
        { q: 'レスポンスにフィールドを追加するのは破壊的変更ですか?', a: '契約で「クライアントは未知のフィールドを無視すること」と定めていれば、通常は違います。ただし閉じたスキーマで検証する厳格なクライアントは壊れる可能性があるので、tolerant reader のルールをドキュメントに明記しましょう。' },
        { q: 'API の v1 をどのように廃止しますか?', a: 'v2 を並行してリリースし、v1 のレスポンスに Deprecation と Sunset ヘッダー、移行ガイドへのリンクを追加し、期日を告知し、クライアントごとに v1 の呼び出しを追跡し、残っている利用者に連絡してから、初めて 410 Gone を返します。' }
      ]
    },
    'idempotency-keys': {
      facts: [
        ['Idempotency-Key', 'クライアントが冪等でないリクエストに付けて送る一意の値 (多くは UUID)'],
        ['保存された結果', 'サーバーはキー → リクエストのフィンガープリント + レスポンスを保存し、リトライ時に再送する'],
        ['不一致', '同じキーで本文が異なるのはクライアントのバグ: 拒否する (IETF ドラフトでは 422)'],
        ['処理中', '最初の呼び出しの実行中に来たリトライには、2回目の実行ではなく 409 Conflict を返す'],
        ['有効期限', 'キーはドキュメントに記載した期間 (例: 24 時間) 保持され、その後削除される']
      ],
      pitfalls: [
        'リトライのたびに新しいキーを生成する: これでは何もリトライとして認識されない。',
        'ロックなしで副作用の後にだけキーを保存し、並行した2つのリトライが両方とも請求してしまう。',
        'リクエスト本文だけをキーにする: 本当に同一内容の2つの購入がまとめられてしまう。',
        'クライアントやアカウント単位ではなく、グローバルにキーを保存する。'
      ],
      uses: [
        '支払い、返金、送金。',
        '不安定なネットワーク上のモバイルアプリからの注文作成。',
        '重複すると顧客を困らせるメッセージ送信 (メール、SMS)。'
      ],
      interview: [
        { q: 'クライアントに「POST は絶対にリトライしないで」と伝えるだけではなぜダメなのですか?', a: 'ネットワークはサーバーが処理を終えた後に失敗することがあり、クライアントにはそれが分からないからです。リトライしなければユーザーは結果が分からないままです。冪等キーがあればリトライは安全で、結果も確実になります。' },
        { q: 'キーはどこで生成し、それはなぜですか?', a: 'クライアント側で、論理的な操作ごとに一度 (例えば決済の試行ごと) 生成し、操作と一緒に保存します。そうすればアプリの再起動後も含め、すべてのリトライが同じキーを送れます。' }
      ]
    },
    'rate-limits': {
      facts: [
        ['トークンバケット', '容量がバーストを許し、補充レートが長期的な平均を決める'],
        ['429', 'Too Many Requests。<code>Retry-After</code> (秒数または HTTP 日付) を付ける'],
        ['レート制限ヘッダー', '一般的には <code>X-RateLimit-*</code>。標準の <code>RateLimit</code> フィールドは IETF ドラフト'],
        ['適用範囲', 'API キー、ユーザー、テナントごと、場合によってはエンドポイントごと。IP だけの制限は共有ネットワークに不利'],
        ['ジッター付きバックオフ', '指数的な待ち時間にランダム性を加え、リトライが一斉に届かないようにする']
      ],
      pitfalls: [
        '全クライアント共通の1つの制限: 1つの騒がしいクライアントが全員をブロックする。',
        '「リクエスト過多」に 500 や 503 を返し、クライアントが過負荷と乱用を区別できない。',
        '429 の後、ループで即座にリトライするクライアント。',
        'ドキュメント化されておらず、パートナーが本番環境で初めて気づく制限。'
      ],
      uses: [
        '無料プランと有料プランのある公開 API。',
        '高コストなエンドポイント (検索、レポート) をより厳しい制限で保護する。',
        '制限がパスワード推測も遅らせるログインエンドポイント。'
      ],
      interview: [
        { q: 'トークンバケットと固定ウィンドウの違いは何ですか?', a: '固定ウィンドウは時計の1分ごとにリクエストを数えるため、ウィンドウの境目の前後で上限の2倍を送れてしまいます。トークンバケットは連続的に補充されるため、制御されたバーストと滑らかな平均を実現できます。' },
        { q: 'クライアントは 429 にどう対応すべきですか?', a: '送信を止め、Retry-After があればその分待ち、なければジッター付きで指数的にバックオフし、リトライ回数に上限を設けます。理想的には残り枠のヘッダーを読み、上限に達する前に速度を落とします。' }
      ]
    },
    'webhooks': {
      facts: [
        ['Webhook', 'イベント発生時に、提供側が利用側の登録した URL へ送る HTTP POST'],
        ['署名', '共有シークレットを使い、タイムスタンプ + 生の本文に対して計算した HMAC (多くは SHA-256) をヘッダーに入れる'],
        ['リプレイ許容期間', '署名されたタイムスタンプが古すぎる配信 (例: 5 分超) を拒否する'],
        ['少なくとも1回 (at-least-once)', 'リトライによりイベントが2回届くことがある: イベント id で重複排除する'],
        ['順序', '保証されない: タイムスタンプを使うか、API から現在の状態を取得する']
      ],
      pitfalls: [
        '生のバイト列ではなく、再シリアライズした JSON で署名を検証する (決して一致しない)。',
        '応答前に時間のかかる処理を行い、タイムアウトと重複配信を招く。',
        '定数時間比較ではなく、通常の文字列比較で署名を比較する (タイミング情報が漏れる)。',
        '自分が管理していない URL へ送るイベントに個人データを入れる。'
      ],
      uses: [
        '決済代行会社がショップに支払い成功を通知する。',
        'Git ホスティングが CI に push イベントを送る。',
        '物流パートナーが注文ステータスを更新する。'
      ],
      interview: [
        { q: 'Webhook の受信側をどうやって冪等にしますか?', a: '処理済みのイベント id を (一意制約付きで) 記録し、既に処理したイベントは 2xx を返してスキップします。可能な限り、ハンドラーの副作用を繰り返しても安全なものにします。' },
        { q: '署名対象にタイムスタンプを含めるのはなぜですか?', a: '受信側が古いメッセージを拒否できるようにするためです。これがないと、正当な配信を1つ盗聴した攻撃者がそれを永遠に再送できてしまいます。' }
      ]
    },
    'rest-graphql-grpc': {
      facts: [
        ['REST', 'HTTP 上のリソース。強力なキャッシュ、シンプルなツール。公開 API やパートナー向け API に最適'],
        ['GraphQL', '単一のエンドポイントとスキーマ。クライアントがフィールドを選択。バッチ処理、深さ制限、コスト制限が必要'],
        ['gRPC', 'HTTP/2 上の Protobuf 契約。高速、型付き、ストリーミング。主にサービス間通信'],
        ['N+1 問題', '一覧に1回のクエリ、続いて項目ごとに1回ずつ。バッチ処理 (DataLoader 方式) で解決'],
        ['BFF', 'Backend-for-frontend: 1つのアプリ向けに形を合わせた小さな API。GraphQL の代替']
      ],
      pitfalls: [
        'シンプルな公開 CRUD API に GraphQL を選び、意味もなく HTTP キャッシュを失う。',
        'gRPC-Web やゲートウェイなしで gRPC をブラウザに直接公開する。',
        'GraphQL クライアントに無制限のネストしたクエリを実行させる。',
        '依存し合う多数の往復が必要な「おしゃべりな」REST のモバイル画面を作る。'
      ],
      uses: [
        'パートナー連携と Webhook には REST。',
        '画面が多く、データ要件が頻繁に変わるプロダクトチームには GraphQL。',
        '内部マイクロサービスとストリーミング (価格、在庫数、テレメトリ) には gRPC。'
      ],
      interview: [
        { q: 'GraphQL を使わないのはどんなときですか?', a: 'シンプルでキャッシュ可能な公開リソースやファイルのダウンロード、またはクエリコスト制限、バッチ処理、フィールドごとの監視に投資できない場合です。そうした場面では REST の方がシンプルです。' },
        { q: 'マイクロサービス間で gRPC が好まれるのはなぜですか?', a: 'コンパクトなバイナリメッセージ、HTTP/2 の多重化、.proto 契約から生成される型付きクライアント、デッドライン、ストリーミングがあるからです。呼び出し側は人間やブラウザではないので、読みやすさはあまり重要ではありません。' }
      ]
    }
  });
})();
