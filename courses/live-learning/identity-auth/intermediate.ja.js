/* Identity & Auth track: Intermediate (level 'mid'): JWT anatomy, OAuth 2.0 code flow, PKCE, OpenID Connect.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses the IDAU kit from core.js: one draw(a, k) per lesson paints the full end state of step k.
 * Token strings were computed with the Python shown on the code panel; checks throw if they drift.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.IDAU, kv = K.kv, chk = K.chk, comma = K.comma;
  var S = [];

  /* ======================= 5. Inside a JWT ======================= */
  (function () {
    var L = new K.L('idau-jw-');
    var HEAD = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9';
    var BODY = 'eyJpc3MiOiJodHRwczovL2lkLnBhcGVya2l0ZS5leGFtcGxlIiwic3ViIjoidS0xMDQyIiwiYXVkIjoib3JkZXJzLWFwaSIsImlhdCI6MTc2NzIyNTYwMCwiZXhwIjoxNzY3MjI2NTAwfQ';
    var TBODY = 'eyJpc3MiOiJodHRwczovL2lkLnBhcGVya2l0ZS5leGFtcGxlIiwic3ViIjoiYWRtaW4iLCJhdWQiOiJvcmRlcnMtYXBpIiwiaWF0IjoxNzY3MjI1NjAwLCJleHAiOjE3NjcyMjY1MDB9';
    var SIG = 'kHfAIsaIoODj4brrz2NojFhg1UrjpHERIs14UlAPwJQ', TSIG = 'dtmXEhm71adGyx0eB5zWN2w9LA7DXqKRA743kOe5gLs';
    var IAT = 1767225600, EXP = 1767226500, NOW_LATE = 1767226500;
    var dec = function (s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(atob(s)); };
    var C = dec(BODY), H = dec(HEAD), T = dec(TBODY);
    chk(H.alg === 'HS256' && C.sub === 'u-1042' && C.iat === IAT && C.exp === EXP && EXP - IAT === 900 &&
      T.sub === 'admin' && T.exp === EXP && SIG.length === 43 && TSIG !== SIG && NOW_LATE >= EXP, 'jwt');
    var short = function (s) { return s.substr(0, 8) + '…' + s.substr(-4); };

    var draw = function (a, k) {
      var on = ['tok'];
      if (k >= 1) on.push('hdr');
      if (k >= 2) on.push('pay');
      if (k >= 3) on.push('tm');
      if (k >= 5) on.push('sig');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      L.text(a, 'bd', k === 6 ? TBODY : BODY);
      L.text(a, 'sub', k === 6 ? 'admin' : 'u-1042');
      L.tone(a, 'sub', k === 6 ? 'red' : '');
      L.tone(a, 'ex', k === 7 ? 'red' : k === 3 ? 'amber' : '');
      L.tone(a, 'ia', k === 3 ? 'amber' : '');
      L.text(a, 'tmt', k === 7 ? '現在 ' + NOW_LATE + ' ≥ exp<br><span class="idau-no">期限切れ</span>' :
        'exp − iat = ' + (EXP - IAT) + ' 秒<br>= ' + (EXP - IAT) / 60 + ' 分');
      L.text(a, 'calc', k === 6 ? '再計算: ' + short(TSIG) : '計算値: ' + short(SIG));
      L.text(a, 'ss', k === 6 ? '<span class="idau-no">✗ 不一致: 拒否</span>' : k === 7 ? '<span class="idau-ok">✓ 署名</span>' :
        k >= 8 ? '<span class="idau-ok">✓ alg · sig · exp · iss · aud</span>' : '<span class="idau-ok">✓ 一致</span>');
      L.tone(a, 'sig', k === 6 ? 'red' : 'blue');
      L.tone(a, 'tok', k === 6 ? 'red' : '');
      var notes = [
        ['gray', '3 つの部分と 2 つのドット。ヘッダーとペイロードは JSON、署名は生のバイト列。3 つとも base64url です。'],
        ['red', 'ヘッダー: <b>alg HS256</b>、typ JWT。それでも、受け付けるアルゴリズムはサーバーが自分で決めます。'],
        ['purple', '登録済みクレームは短い名前です: <b>iss</b> 発行者、<b>sub</b> 主体、<b>aud</b> 受信者、<b>iat</b> 発行時刻、<b>exp</b> 有効期限。'],
        ['amber', 'iat ' + IAT + ' は 2026-01-01 00:00 UTC です。15 分後の ' + EXP + 'でトークンは期限切れになります。'],
        ['red', '真ん中の部分を base64 デコーダーに貼り付ければクレームが見えます。<b>署名されていても秘密ではありません。</b>'],
        ['blue', 'サーバーは「header.payload」の HMAC を計算し直し、3 つ目の部分と比べます。'],
        ['red', '攻撃者は古い署名を残しましたが、ペイロードのバイトが変わったので、計算し直した HMAC と合いません。'],
        ['red', '署名は正しくても、時刻がだめです: ' + NOW_LATE + ' の時点でトークンは期限切れなので、API は 401 を返します。'],
        ['green', 'チェックリスト: 想定した <b>alg</b> だけを受け付け、署名、<b>exp</b>、<b>iss</b>、<b>aud</b> を検証します。']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    S.push({
      level: 'mid', id: 'jwt-anatomy', title: 'JWT の中身', pillar: 'トークン', file: 'jwt.py',
      tag: 'JWT は <b>header.payload.signature</b> です。誰でも読めますが、署名できるのは鍵を持つ人だけ。署名<b>と</b>クレームの両方を検証します。',
      code: [
        'import base64, hashlib, hmac, json',
        '',
        'def b64url(b):',
        '    s = base64.urlsafe_b64encode(b)',
        '    return s.rstrip(b"=").decode()',
        '',
        'def enc(obj):',
        '    j = json.dumps(obj, separators=(",", ":"))',
        '    return b64url(j.encode())',
        '',
        'def mac(key, msg):',
        '    d = hmac.new(key, msg.encode(), hashlib.sha256)',
        '    return b64url(d.digest())',
        '',
        'KEY = b"demo-key-change-me"  # demo only',
        'head = enc({"alg": "HS256", "typ": "JWT"})',
        'body = enc({"iss": "https://id.paperkite.example",',
        '            "sub": "u-1042", "aud": "orders-api",',
        '            "iat": 1767225600, "exp": 1767226500})',
        'sig = mac(KEY, head + "." + body)',
        'token = ".".join([head, body, sig])',
        '',
        'def verify(token, now):',
        '    h, b, s = token.split(".")',
        '    good = mac(KEY, h + "." + b)',
        '    if not hmac.compare_digest(good, s):',
        '        raise ValueError("bad signature")',
        '    raw = base64.urlsafe_b64decode(b + "==")',
        '    claims = json.loads(raw)',
        '    if now >= claims["exp"]:',
        '        raise ValueError("expired")',
        '    return claims'
      ].join('\n'),
      html:
        L.I('tok', 20, 10, '<span class="idau-s1">' + HEAD + '</span>.<span class="idau-s2" id="idau-jw-bd">' + BODY + '</span>.<span class="idau-s3">' + SIG + '</span>',
          { w: 760, h: 80, cls: 'idau-tok' }) +
        L.card('hdr', 20, 104, 220, 104, '<span class="idau-s1">ヘッダー</span>', kv('alg', 'HS256') + kv('typ', 'JWT'), 'red') +
        L.card('pay', 256, 104, 300, 196, '<span class="idau-s2">ペイロード（クレーム）</span>',
          kv('iss', 'id.paperkite.example') + kv('sub', L.span('sub', 'u-1042', 'idau-st')) + kv('aud', 'orders-api') +
          kv('iat', L.span('ia', String(IAT), 'idau-st')) + kv('exp', L.span('ex', String(EXP), 'idau-st')), 'purple') +
        L.I('tm', 20, 220, '<div class="idau-b">' + L.span('tmt', '') + '</div>', { w: 220, h: 80, cls: 'card amber' }) +
        L.card('sig', 572, 104, 208, 196, '<span class="idau-s3">署名</span>',
          'HMAC-SHA256(鍵,<br>header + “.” + payload)<div class="idau-tok" style="margin-top:8px">' + L.span('calc', '') + '</div>' +
          '<div style="margin-top:8px">' + L.span('ss', '') + '</div>', 'blue') +
        L.noteBox('n', 20, 314, 760, 64) +
        L.moral('m', 'JWT は署名付きでも秘密ではない: 信頼する前にすべてのクレームを検証する'),
      steps: L.steps(draw, [
        [[19, 20], '<b>JSON Web Token</b>（JWT）は、3 つの base64url の部分をドットでつないだものです: <b>ヘッダー</b>、<b>ペイロード</b>、<b>署名</b>。'],
        [[15], 'ヘッダーは署名の方法を示します。<b>HS256</b> は SHA-256 と共有の秘密鍵を使う HMAC です。'],
        [[16, 17, 18], 'ペイロードには<b>クレーム</b>が入ります: 誰が発行したか、誰についてか、誰宛てか、いつ発行していつ期限切れか。'],
        [[18], '時刻は 1970 年からの秒数（UTC）です。exp − iat = <b>900 秒</b>なので、このトークンの寿命は 15 分です。'],
        [[2, 3, 4, 6, 7, 8], 'base64url は<b>エンコード</b>で、暗号化ではありません。トークンを持つ人は誰でもペイロードを読めるので、秘密は入れません。'],
        [[10, 11, 12, 19], '署名は「header.payload」に対するサーバーの鍵での HMAC です。鍵がなければ、誰も有効な署名を作れません。'],
        [[23, 24, 25, 26], '攻撃者がペイロードを sub = admin に書き換えます。バイトが変わったので HMAC が合わず、<b>拒否</b>されます。'],
        [[27, 28, 29, 30], '署名が有効なだけでは足りません。now = 1767226500 でトークンは exp に達したので、<b>期限切れ</b>です。'],
        [[22], '安全な検証処理は<b>想定するアルゴリズム</b>を自分で固定し、署名、exp、iss、aud を確認します。ヘッダーをうのみにしません。'],
        [[31], '読むならデコード、信頼するなら検証。']
      ])
    });
  })();

  /* ======================= 6. OAuth 2.0 authorization code flow ======================= */
  (function () {
    var L = new K.L('idau-oa-');
    var X = [100, 300, 500, 700];                          /* lifeline x: user, app, auth server, API */
    /* from, to, label (to === from: an action at that actor) */
    var MSG = [
      [0, 1, '銀行を連携'],
      [1, 0, '302 → /authorize'],
      [0, 2, 'GET /authorize · scope · state'],
      [2, 2, 'ログイン + 同意'],
      [2, 0, '302 → /callback?code=Sp1x'],
      [0, 1, 'code + state'],
      [1, 2, 'POST /token · code + secret'],
      [2, 1, 'access_token at-7Qx'],
      [1, 3, 'GET /transactions · Bearer'],
      [3, 1, '取引明細（読み取りのみ）']
    ];
    var SHOWN = [0, 3, 4, 6, 6, 8, 8, 10, 10, 10];          /* messages visible at each step */
    var TTL = 900;
    chk(MSG.length === 10 && SHOWN.length === 10 && TTL / 60 === 15, 'oauth-code-flow');
    var Y = function (i) { return 106 + i * 27; };

    var draw = function (a, k) {
      var on = ['u', 'c', 'as', 'rs', 'l0', 'l1', 'l2', 'l3'];
      for (var i = 0; i < SHOWN[k]; i++) { on.push('t' + i); if (MSG[i][0] !== MSG[i][1]) on.push('w' + i); }
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      L.tone(a, 'c', k === 4 ? 'green' : 'blue');
      L.tone(a, 't5', k === 4 ? 'green' : '');
      L.tone(a, 't6 t7', k === 5 ? 'amber' : '');
      L.tone(a, 't4', k === 8 ? 'amber' : '');
      var notes = [
        ['gray', '登場するのは 4 者: <b>ユーザー</b>、<b>クライアント</b>アプリ、<b>認可サーバー</b>、<b>リソースサーバー</b>（API）です。'],
        ['blue', 'state はランダムな値で、KakeiBook が覚えておきます。応答をこのブラウザのセッションに結び付けます。'],
        ['amber', 'パスワードを入力するのは銀行でだけ。同意画面にはスコープが出ます: 取引明細の読み取りのみ。'],
        ['purple', 'コードはブラウザを通って届きます（<b>フロントチャネル</b>）。短命で、1 回しか使えません。'],
        ['green', 'state が一致 → 続行。一致しなければ、その応答はここで始めたものではないので中止します。'],
        ['amber', 'バックチャネル: サーバー同士が直接 HTTPS で通信します。クライアントシークレットはブラウザに触れません。'],
        ['blue', 'トークン応答: access_token at-7Qx · token_type Bearer · expires_in ' + TTL + ' · scope transactions:read.'],
        ['green', 'API は呼び出しのたびにトークンを確認し、スコープが許す分だけ返します。書き込みは 403 になります。'],
        ['amber', 'URL は履歴、ログ、Referer ヘッダーに残ります。コードだけでは、非公開のやり取りなしでは役に立ちません。']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    var actors = [['u', 'ユーザー', 'Aki + ブラウザ', 'gray'], ['c', 'クライアント', 'KakeiBook app', 'blue'], ['as', '認可サーバー', 'Hoshi Bank ID', 'purple'], ['rs', 'API', 'Hoshi Bank API', 'green']];
    var html = LL.svg(MSG.map(function (m, i) {
      if (m[0] === m[1]) return '';
      var y = Y(i) + 8, x1 = X[m[0]], x2 = X[m[1]], d = x2 > x1 ? 1 : -1;
      return L.W('w' + i, 'M ' + (x1 + 4 * d) + ' ' + y + ' L ' + (x2 - 6 * d) + ' ' + y, {});
    }).join('')) +
      actors.map(function (r, i) { return L.I(r[0], X[i] - 88, 10, '<div class="hd">' + r[1] + '</div><div class="idau-b">' + r[2] + '</div>', { w: 176, h: 64, cls: 'card ' + r[3] }); }).join('') +
      X.map(function (x, i) { return L.I('l' + i, x - 1, 76, '', { w: 2, h: 296, cls: 'idau-life' }); }).join('') +
      MSG.map(function (m, i) {
        if (m[0] === m[1]) return L.I('t' + i, X[m[0]] - 70, Y(i) - 2, m[2], { w: 140, cls: 'idau-chip amber', style: 'text-align:center' });
        var x1 = Math.min(X[m[0]], X[m[1]]), w = Math.abs(X[m[1]] - X[m[0]]);
        return L.I('t' + i, x1, Y(i) - 8, m[2], { w: w, cls: 'idau-msg' });
      }).join('') +
      L.noteBox('n', 20, 382, 760, 60) +
      L.moral('m', 'OAuth なら、アプリはパスワードではなくスコープ付きのトークンであなたの代わりに動ける', 392);

    S.push({
      level: 'mid', id: 'oauth-code-flow', title: 'OAuth 2.0: 認可コードフロー', pillar: 'OAuth', file: 'oauth_flow.py',
      tag: 'OAuth 2.0 では、アプリは限定された短命のトークンで<b>あなたの代わりに</b> API を呼べます。パスワードを見ることはありません。',
      code: [
        'from urllib.parse import urlencode',
        'import secrets',
        '',
        'AUTH = "https://id.hoshibank.example"',
        'CLIENT_ID, SECRET = "kakeibook", "kept-on-server"',
        'REDIRECT = "https://kakeibook.example/callback"',
        '',
        'def post(url, form):     # stand-in for HTTPS POST',
        '    return {"access_token": "at-7Qx",',
        '            "token_type": "Bearer", "expires_in": 900}',
        '',
        '# 1. send the user to the bank\'s auth server',
        'state = secrets.token_urlsafe(16)',
        'url = AUTH + "/authorize?" + urlencode({',
        '    "response_type": "code", "client_id": CLIENT_ID,',
        '    "redirect_uri": REDIRECT,',
        '    "scope": "transactions:read", "state": state})',
        '',
        '# 2. user logs in AT THE BANK and approves',
        '# 3. bank redirects: /callback?code=Sp1x&state=...',
        'def callback(code, returned_state):',
        '    if returned_state != state:   # forged reply',
        '        raise ValueError("state mismatch")',
        '    # 4. back channel: swap the code for tokens',
        '    tokens = post(AUTH + "/token", {',
        '        "grant_type": "authorization_code",',
        '        "code": code, "redirect_uri": REDIRECT,',
        '        "client_id": CLIENT_ID, "client_secret": SECRET})',
        '    return tokens["access_token"]',
        '',
        '# 5. GET /transactions  Authorization: Bearer at-7Qx',
        'print(callback("Sp1x", state))   # at-7Qx'
      ].join('\n'),
      html: html,
      steps: L.steps(draw, [
        [[3, 4, 5], '家計簿アプリの KakeiBook が Aki の銀行の取引明細を読みたいとします。銀行のパスワードを渡すのは最悪です。<b>OAuth 2.0</b> は代わりに限定的な鍵を渡します。'],
        [[11, 12, 13, 14, 15, 16], 'KakeiBook はブラウザを銀行の<b>認可サーバー</b>へ送ります。欲しいもの（スコープ）とランダムな <b>state</b> 値を付けて。'],
        [[18], 'Aki はアプリではなく<b>銀行で</b>ログインし、同意画面を見ます:「KakeiBook が取引明細の読み取りを求めています」。'],
        [[19], '銀行は登録済みのリダイレクト URI へ、短命で 1 回限りの<b>認可コード</b>を付けて戻します。'],
        [[20, 21, 22], 'KakeiBook はまず <b>state</b> が送ったものと一致するか確認します。不一致は偽の応答（CSRF 攻撃）なので中止します。'],
        [[23, 24, 25, 26, 27], '次は<b>バックチャネル</b>です。アプリのサーバーが HTTPS で直接コードをトークンに交換し、クライアントシークレットで自分を証明します。'],
        [[7, 8, 9, 28], '受け取るのは<b>アクセストークン</b>です。短命（ここでは 900 秒）で、承認されたスコープに限られます。'],
        [[30, 31], 'API 呼び出しのたびに、トークンを <b>Authorization: Bearer</b> で送ります。API はそれを確認し、スコープが許す分だけ返します。'],
        [[19], 'なぜ手順が 1 つ多いのか？ ブラウザ側の経路は多くの場所から見えます。コードは 2 回目の非公開のやり取りなしでは役に立ちません。'],
        [[0], 'リダイレクト、同意、コード、バックチャネルでの交換、スコープ付きトークン。']
      ])
    });
  })();

  /* ======================= 7. PKCE ======================= */
  (function () {
    var L = new K.L('idau-pk-');
    /* RFC 7636 appendix B example: verifier -> S256 challenge */
    var V = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk', C = 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM';
    chk(V.length === 43 && C.length === 43, 'pkce');
    var short = function (s) { return s.substr(0, 8) + '…' + s.substr(-2); };

    var draw = function (a, k) {
      var on = ['ph', 'app', 'as'];
      if (k >= 1) on.push('ev', 'code');
      if (k >= 2) on.push('v');
      if (k >= 3) on.push('c');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      L.text(a, 'ak', k >= 2 ? '🔒 verifier はメモリに保持' : '秘密は持てない');
      L.text(a, 'sc', k >= 4 ? '保存したチャレンジ: ' + short(C) : '保存したチャレンジ: —');
      L.text(a, 'res', k === 5 || k >= 7 ? '<span class="idau-ok">✓ SHA-256(verifier) = チャレンジ → トークン発行</span>' :
        k === 6 ? '<span class="idau-no">✗ verifier なし → invalid_grant</span>' : '');
      L.text(a, 'cd', k >= 4 ? 'code=Sp1x ↔ challenge' : 'code=Sp1x');
      L.tone(a, 'app', k === 5 ? 'green' : 'blue');
      L.tone(a, 'ev', k === 6 || k >= 7 ? 'red' : k === 1 ? 'red' : 'gray');
      L.tone(a, 'as', k === 5 ? 'green' : k === 6 ? 'red' : 'purple');
      L.cls(a, 'v c', 'glow', k === 7);
      if (k === 1) L.send(a, 'as', 'ev', 'code', 'bad');
      if (k === 3) L.send(a, 'app', 'as', 'チャレンジ', '');
      if (k === 5) L.send(a, 'app', 'as', 'code + verifier', 'ok');
      if (k === 6) L.send(a, 'ev', 'as', 'コードのみ', 'bad');
      var notes = [
        ['gray', 'パブリッククライアントは中身を取り出せます。アプリに同梱した秘密は秘密ではありません。'],
        ['red', 'スマホによっては、2 つのアプリが同じリダイレクト先を登録できます。間違ったほうがコードを受け取るかもしれません。'],
        ['blue', 'verifier は 43〜128 文字のランダムな文字列で、ログインごとに新しく作り、/token まではアプリから出ません。'],
        ['blue', 'challenge = BASE64URL(SHA-256(verifier))。/authorize のリクエストで code_challenge_method=S256 と一緒に送ります。'],
        ['purple', 'サーバーはチャレンジをコードと一緒に保存します。コードを使う人は、verifier を知っていると証明しなければなりません。'],
        ['green', 'verifier のハッシュ = 保存したチャレンジ。ログインを始めたアプリだけが知り得ます。'],
        ['red', '盗んだ側はコードを持っていても verifier がないので、サーバーは <b>invalid_grant</b> で拒否します。'],
        ['green', 'verifier ' + short(V) + ' → チャレンジ ' + short(C) + ' （RFC 7636 の例の値）。'],
        ['amber', 'パブリックでもコンフィデンシャルでも、すべてのクライアントで <b>S256</b> の PKCE を使います。「plain」方式はリクエストが漏れると何も守れません。']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    S.push({
      level: 'mid', id: 'pkce', title: 'PKCE: コードをアプリに結び付ける', pillar: 'OAuth', file: 'pkce.py',
      tag: 'モバイルやブラウザのアプリはクライアントシークレットを持てません。<b>PKCE</b> はログインごとに 1 回限りの秘密を作るので、盗まれたコードは役に立ちません。',
      code: [
        'import base64, hashlib, secrets',
        '',
        'def s256(text):',
        '    d = hashlib.sha256(text.encode()).digest()',
        '    return base64.urlsafe_b64encode(d) \\',
        '        .rstrip(b"=").decode()',
        '',
        '# app: a fresh secret for THIS login only',
        'verifier = secrets.token_urlsafe(32)  # 43 chars',
        'challenge = s256(verifier)',
        '# /authorize?...&code_challenge=<challenge>',
        '#            &code_challenge_method=S256',
        '',
        '# server, at /token',
        'def redeem(code_verifier, stored_challenge):',
        '    return s256(code_verifier) == stored_challenge',
        '',
        'v = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"',
        'c = s256(v)       # RFC 7636 example',
        'print(c)  # E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
        'print(redeem(v, c))        # True: the real app',
        'print(redeem("guess", c))  # False: code thief'
      ].join('\n'),
      html:
        L.I('ph', 20, 10, '<div class="hd">Aki のスマホ</div>', { w: 250, h: 296, cls: 'card gray' }) +
        L.I('app', 34, 46, '<div class="hd">KakeiBook アプリ</div><div class="idau-b">パブリッククライアント<br>' + L.span('ak', '') + '</div>', { w: 222, h: 110, cls: 'card blue' }) +
        L.I('ev', 34, 176, '<div class="hd">偽のそっくりアプリ</div><div class="idau-b">同じリダイレクト先を登録済み</div>', { w: 222, h: 110, cls: 'card gray' }) +
        L.I('v', 290, 30, '<div class="idau-lbl">code_verifier</div><div class="idau-tok" style="margin-top:4px">' + V + '</div>', { w: 220, h: 86, cls: '' }) +
        L.I('c', 290, 130, '<div class="idau-lbl">code_challenge = S256</div><div class="idau-tok" style="margin-top:4px">' + C + '</div>', { w: 220, h: 86, cls: '' }) +
        L.I('code', 290, 240, L.span('cd', ''), { w: 220, cls: 'idau-chip amber', style: 'text-align:center' }) +
        L.I('as', 530, 10, '<div class="hd">認可サーバー</div><div class="idau-b">' + L.span('sc', '') + '<div style="margin-top:12px">' + L.span('res', '') + '</div></div>', { w: 250, h: 296, cls: 'card purple' }) +
        L.noteBox('n', 20, 318, 760, 64) +
        L.moral('m', 'PKCE: ログインを始めたアプリだけが最後まで進める'),
      steps: L.steps(draw, [
        [[0], 'モバイルアプリやシングルページアプリは<b>パブリッククライアント</b>です。端末に配ったものは取り出せるので、クライアントシークレットを持てません。'],
        [[0], '秘密がなければ、盗まれた認可コードだけで十分です。同じスマホの悪意あるアプリがリダイレクトを受け取り、コードを使えてしまいます。'],
        [[7, 8], '<b>PKCE</b>（Proof Key for Code Exchange）がこれを解決します。ログインのたびに、アプリはランダムな<b>コード verifier</b>を作って保持します。'],
        [[2, 3, 4, 5, 9, 10, 11], '送るのは<b>コードチャレンジ</b>だけ。verifier の SHA-256 ハッシュです。ハッシュから verifier には戻せません。'],
        [[10, 11], '認可サーバーは、発行するコードと一緒にチャレンジを覚えておきます。'],
        [[13, 14, 15, 20], '/token では、本物のアプリがコード<b>と verifier</b> を送ります。サーバーがハッシュすると同じチャレンジになり、トークンを発行します。'],
        [[21], '盗んだ側はコードを持っていても verifier がないので、ハッシュが合いません: <b>トークンなし</b>。'],
        [[17, 18, 19], 'PKCE 標準（RFC 7636）の例の verifier なら、チャレンジは正確に <b>E9Melhoa…-cM</b> です。コードを実行して確かめましょう。'],
        [[11], '現在のベストプラクティス（RFC 9700）では、サーバーアプリも含め<b>すべての</b>クライアントで PKCE を使い、常に <b>S256</b> 方式を使います。'],
        [[14, 15], 'ログインごとの秘密を、最初はハッシュで送り、最後にだけ明かす。']
      ])
    });
  })();

  /* ======================= 8. OpenID Connect ======================= */
  (function () {
    var L = new K.L('idau-oi-');
    var ISS = 'https://id.paperkite.example', AUD = 'kakeibook';
    var TOKEN = { iss: ISS, sub: 'u-1042', aud: AUD, exp: 1767226500, iat: 1767226200, nonce: 'n-8Hq2', email: 'aki@example.com' };
    var check = function (c, nonce, now) {
      var p = [];
      if (c.iss !== ISS) p.push('iss');
      if (c.aud !== AUD) p.push('aud');
      if (now >= c.exp) p.push('exp');
      if (c.nonce !== nonce) p.push('nonce');
      return p;
    };
    var GOOD = check(TOKEN, 'n-8Hq2', 1767226300), BAD = check(TOKEN, 'n-OTHER', 1767226600);
    chk(GOOD.length === 0 && BAD.join() === 'exp,nonce' && TOKEN.exp - TOKEN.iat === 300, 'oidc');
    var ROWS = ['sig', 'iss', 'aud', 'exp', 'nonce'];
    var LBL = ['署名（JWKS の鍵）', 'iss = 想定した発行者', 'aud = 自分のクライアント ID', 'exp が未来', 'nonce = 送ったもの'];

    var draw = function (a, k) {
      var on = ['rq'];
      if (k >= 1) on.push('it', 'at');
      if (k >= 2) on.push('cl');
      if (k >= 3) on.push('ck');
      if (k === 7) on.push('use');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      var upto = k >= 5 ? 5 : k === 4 ? 3 : k === 3 ? 1 : 0;
      ROWS.forEach(function (r, i) {
        var bad = k === 6 && BAD.indexOf(r) >= 0;
        L.text(a, 'k' + i, i < upto ? (bad ? '<span class="idau-no">✗</span>' : '<span class="idau-ok">✓</span>') : '·');
      });
      L.text(a, 'now', k === 6 ? '現在 1767226600' : k >= 5 ? '現在 1767226300' : '現在 —');
      L.text(a, 'res', k === 6 ? '<span class="idau-no">問題 2 つ: 期限切れ、nonce</span>' : k >= 5 ? '<span class="idau-ok">OK: ユーザー u-1042</span>' : '');
      L.tone(a, 'ck', k === 6 ? 'red' : k >= 5 ? 'green' : 'gray');
      L.tone(a, 'sb', k === 8 ? 'amber' : '');
      var notes = [
        ['gray', 'OAuth は KakeiBook に API の鍵を渡しますが、その鍵は承認した人について信頼できることを何も語りません。'],
        ['purple', 'scope=openid で OAuth のリクエストが OpenID Connect のリクエストになります。トークン応答に id_token が加わります。'],
        ['purple', 'ID トークンは<b>ログインの出来事</b>についての JWT です: 誰が、どの発行者で、どのアプリ向けに、いつ、そして nonce。'],
        ['blue', '公開鍵は発行者の JWKS URL にあり、ディスカバリー文書（/.well-known/openid-configuration）に載っています。'],
        ['blue', '別のアプリ向けに作られたトークンは aud が違います。受け入れると、そのアプリがここでユーザーとしてログインできてしまいます。'],
        ['green', '5 つの確認がすべて通ったので、KakeiBook は Aki を <b>u-1042</b> としてサインインさせます。'],
        ['red', '後で別のセッションから再利用された: 期限切れで、nonce も別のログインのものです。'],
        ['blue', 'ID トークン → アプリが誰がログインしたか知るため。アクセストークン → API 用。取り違えないこと。'],
        ['amber', 'ユーザーは <b>iss + sub</b> で保存します。メールアドレスは変わることがあり、システムによっては後で別の人に割り当てられます。']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    S.push({
      level: 'mid', id: 'oidc-id-token', title: 'OpenID Connect と ID トークン', pillar: 'OIDC', file: 'oidc.py',
      tag: 'OAuth 2.0 はアクセスを許可し、<b>OpenID Connect</b> はログインを加えます。<b>ID トークン</b>は、クレームを確認したうえで、誰がサインインしたかをアプリに伝えます。',
      code: [
        'EXPECTED = {"iss": "https://id.paperkite.example",',
        '            "aud": "kakeibook"}',
        '',
        'def check_id_token(claims, nonce_sent, now):',
        '    # signature already checked with the JWKS key',
        '    problems = []',
        '    if claims["iss"] != EXPECTED["iss"]:',
        '        problems.append("wrong issuer")',
        '    if claims["aud"] != EXPECTED["aud"]:',
        '        problems.append("not for this app")',
        '    if now >= claims["exp"]:',
        '        problems.append("expired")',
        '    if claims.get("nonce") != nonce_sent:',
        '        problems.append("replayed or injected")',
        '    return problems or ["ok: user " + claims["sub"]]',
        '',
        'tok = {"iss": "https://id.paperkite.example",',
        '       "sub": "u-1042", "aud": "kakeibook",',
        '       "exp": 1767226500, "iat": 1767226200,',
        '       "nonce": "n-8Hq2", "email": "aki@example.com"}',
        'print(check_id_token(tok, "n-8Hq2", 1767226300))',
        'print(check_id_token(tok, "n-OTHER", 1767226600))'
      ].join('\n'),
      html:
        L.I('rq', 20, 10, '<span>/authorize?scope=</span><b>openid profile email</b>', { w: 250, h: 40, cls: 'idau-row idau-blk gray' }) +
        L.I('it', 20, 62, '<div class="hd">id_token</div><div class="idau-b"><b>アプリ</b>向けの JWT: 誰がログインしたか</div>', { w: 250, h: 82, cls: 'card purple' }) +
        L.I('at', 20, 154, '<div class="hd">access_token</div><div class="idau-b"><b>API</b> 向け: アプリにできること</div>', { w: 250, h: 82, cls: 'card blue' }) +
        L.card('cl', 286, 10, 250, 240, 'ID トークンのクレーム',
          kv('iss', 'id.paperkite.example') + kv('sub', L.span('sb', 'u-1042', 'idau-st')) + kv('aud', AUD) + kv('exp', String(TOKEN.exp)) +
          kv('iat', String(TOKEN.iat)) + kv('nonce', 'n-8Hq2') + kv('email', TOKEN.email), 'purple') +
        L.I('ck', 552, 10, '<div class="hd">アプリの確認</div><div class="idau-b">' +
          ROWS.map(function (r, i) { return kv(LBL[i], L.span('k' + i, '·')); }).join('') +
          '<div style="margin-top:6px">' + L.span('now', '') + '<br>' + L.span('res', '') + '</div></div>', { w: 228, h: 240, cls: 'card gray' }) +
        L.I('use', 20, 260, '<span>id_token → <b>KakeiBook</b>（サインイン）</span><span>access_token → <b>API</b>（Bearer）</span>', { w: 760, h: 40, cls: 'idau-row blue' }) +
        L.noteBox('n', 20, 310, 760, 64) +
        L.moral('m', 'OIDC = OAuth 2.0 + 誰がログインしたかを示す検証済みの ID トークン'),
      steps: L.steps(draw, [
        [[0, 1], 'OAuth 2.0 が答えるのは「このアプリは API を呼んでよいか？」です。<b>ユーザーが誰か</b>はアプリに伝えません。OpenID Connect（OIDC）がその層を加えます。'],
        [[16], 'スコープに <b>openid</b> を求めると、トークン応答にもう 1 つのトークンが入ります。ログインについての署名付き JWT、<b>ID トークン</b>です。'],
        [[16, 17, 18, 19], 'そのクレームは<b>認証の出来事</b>を表します: 誰か（sub）、誰が発行したか（iss）、どのアプリ向けか（aud）、いつか、そして nonce。'],
        [[4], 'アプリは JWKS URL で公開されている発行者の<b>公開鍵</b>で署名を検証します。'],
        [[6, 7, 8, 9], '次に <b>iss</b> が想定した発行者か、<b>aud</b> が自分のクライアント ID かを確認します。別のアプリ向けのトークンは拒否します。'],
        [[10, 11, 12, 13, 14, 20], '<b>exp</b> と、<b>nonce</b> がログイン時に送ったランダム値と一致するかを確認します。すべて通れば Aki はサインインです。'],
        [[21], '同じトークンを後で再利用すると 2 つの点で失敗します: <b>期限切れ</b>で、nonce もこのログインと合いません。'],
        [[14], '役割をはっきりさせます: <b>ID トークン</b>は誰がログインしたかをアプリに伝え、<b>アクセストークン</b>は API を呼ぶためのものです。'],
        [[17], 'ユーザーは、その人にとって決して変わらない <b>iss + sub</b> で識別します。メールアドレスをキーにしません。'],
        [[3], 'ID トークンを完全に検証してから、sub を信頼する。']
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jwt-anatomy': {
      facts: [['JWT (RFC 7519)', 'コンパクトなクレーム形式: base64url(header).base64url(payload).base64url(signature)'],
        ['JWS / JWE', 'JWS = 署名付き（読める）、JWE = 暗号化。よく見る「JWT」の多くは JWS'],
        ['HS256 vs RS256 / ES256', 'HS = 1 つの共有秘密で署名も検証もする。RS/ES = 秘密鍵で署名し、公開鍵で検証する'],
        ['kid', 'どの鍵で署名したかを示すヘッダー項目。鍵のローテーション中でも、検証側が鍵セットから選べる'],
        ['時計のずれ', 'exp や nbf の確認では、小さな猶予（多くは 1 分未満）を認める']],
      pitfalls: ['alg「none」を受け付けたり、アルゴリズムをトークンに選ばせたりする。検証側で想定アルゴリズムを固定する。',
        '誰でもデコードできるペイロードに、個人情報や秘密を入れる。',
        '失効できない長寿命のセッションとして JWT を使う。',
        'aud の確認を省き、ある API 向けのトークンが別の API でも通る。'],
      uses: ['発行者に問い合わせずに API がローカルで検証するアクセストークン。',
        'OpenID Connect の ID トークン、署名付き Webhook、サービス間の呼び出し。'],
      interview: [{ q: 'JWT は暗号化されていますか？', a: 'たいていは違います。署名付き JWT（JWS）は base64url でエンコードされているだけなので、誰でも読めます。署名が証明するのは、誰が作ったかと、変更されていないことです。' },
        { q: '多くのサービスで RS256/ES256 が好まれるのはなぜですか？', a: '秘密鍵を持つのは発行者だけで、各サービスは公開鍵で検証します。だから API が 1 つ乗っ取られても、トークンを作れません。' }]
    },
    'oauth-code-flow': {
      facts: [['役割', 'リソースオーナー（ユーザー）、クライアント（アプリ）、認可サーバー、リソースサーバー（API）'],
        ['スコープ', 'クライアントが求めるもの（例: transactions:read）。ユーザーは承認も拒否もできる'],
        ['認可コード', 'ブラウザのリダイレクトで届く、短命で 1 回限りの値'],
        ['バックチャネル', '/token へのサーバー間の直接通信。秘密やトークンを URL に載せない'],
        ['インプリシットフロー', 'URL でトークンを返していた古いフロー。現在のガイダンスでは使わない']],
      pitfalls: ['OAuth 2.0 だけでログインとみなす: アクセストークンはユーザーが誰かの証明ではない（OpenID Connect を使う）。',
        '緩いリダイレクト URI の照合（ワイルドカード、前方一致）で、攻撃者がコードを受け取れてしまう。',
        'state がない、または確認しないことで、ログイン CSRF の入口を開く。',
        '「念のため」に広いスコープを求める。ユーザーにも審査担当にも気づかれる。'],
      uses: ['銀行の API を通じて銀行データを読む家計簿アプリ。',
        'コードリポジトリを操作する CI サービス、予定を読むカレンダーアプリ。'],
      interview: [{ q: 'コードフローはなぜトークンを直接ではなくコードを返すのですか？', a: 'ブラウザ側の経路はさらされています（履歴、ログ、Referer）。コードは短命で 1 回限り、使うにはクライアントの証明（シークレットか PKCE の verifier）が必要なので、漏れても被害ははるかに小さいです。' },
        { q: 'state パラメーターは何を防ぎますか？', a: 'コールバックに対するクロスサイトリクエストフォージェリです。クライアントは、このブラウザ用に保存したランダム値と一致する応答だけを受け付けます。' }]
    },
    'pkce': {
      facts: [['PKCE (RFC 7636)', 'Proof Key for Code Exchange: code_verifier, code_challenge, code_challenge_method'],
        ['verifier', 'エントロピーの高い乱数源からの 43〜128 文字。認可リクエストごとに新しく作る'],
        ['S256', 'challenge = BASE64URL(SHA-256(verifier))。使うべき方式'],
        ['RFC 9700', 'OAuth 2.0 セキュリティのベストカレントプラクティス（2025 年）: PKCE を使い、インプリシットフローをやめる'],
        ['invalid_grant', 'verifier が一致しないとき、トークンエンドポイントが返すエラー']],
      pitfalls: ['1 つの verifier を多くのログインで使い回す。',
        'verifier そのものをチャレンジとして送る「plain」方式を使う。',
        'PKCE がサーバーアプリのクライアント認証の代わりになると考える。実際は補うもの。'],
      uses: ['システムブラウザを通じた、あらゆるモバイルアプリのサインイン。',
        'ログインのためにブラウザを開くシングルページアプリやコマンドラインツール。'],
      interview: [{ q: 'PKCE はどんな攻撃を防ぎますか？', a: '認可コードの横取りです。コードを盗んでも、正規のアプリから出ない verifier がなければ使えません。' },
        { q: 'サーバー側の Web アプリも PKCE を使うべきですか？', a: 'はい。現在のベストプラクティスはすべてのクライアントに PKCE を勧めています。コードインジェクション攻撃も防げます。' }]
    },
    'oidc-id-token': {
      facts: [['OpenID Connect', 'OAuth 2.0 の上の ID レイヤー: scope openid、ID トークン、UserInfo エンドポイントを加える'],
        ['ID トークン', 'iss、sub、aud、exp、iat、よく nonce、auth_time、amr を含む署名付き JWT'],
        ['ディスカバリー', '/.well-known/openid-configuration がエンドポイントと JWKS URL を示す'],
        ['nonce', 'クライアントが出すランダム値で、ID トークンに返される。再利用や差し込みを防ぐ'],
        ['sub', '発行者の範囲で安定したユーザー ID。アカウントのキーには iss と組み合わせる']],
      pitfalls: ['ID トークンをアクセストークンとして API に送る。',
        'メールを検証しない発行者のメールでアカウントを照合する。',
        '1 つの発行者が多くのアプリを扱うのに aud を確認しない。'],
      uses: ['一般向けサイトの「… でサインイン」ボタン。',
        '最近の Web やモバイルアプリ向けの社内シングルサインオン。'],
      interview: [{ q: 'OAuth 2.0 と OpenID Connect の違いは何ですか？', a: 'OAuth 2.0 は API への委任されたアクセス（アクセストークン）の仕組みです。OIDC はその上でユーザーを認証し、ID トークンと標準クレームを加えます。' },
        { q: 'クライアントは ID トークンのどのクレームを検証すべきですか？', a: '署名（発行者の鍵と想定アルゴリズムで）、iss、aud、exp、送った場合は nonce。ポリシーによっては iat と auth_time も確認します。' }]
    }
  });
})();
