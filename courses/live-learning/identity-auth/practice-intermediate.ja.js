/* Identity & Auth track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'jwt-anatomy': {
    quiz: [
      { q: '署名付き JWT（HS256）のペイロードを読めるのは誰ですか？', o: ['鍵を持つサーバーだけ', 'ユーザーのブラウザだけ', 'トークンを持つ人なら誰でも。base64url でエンコードされているだけだから', '誰も読めない。暗号化されている'], a: 2,
        why: '署名付き JWT はエンコードされているだけで、暗号化されていません。署名が守るのは完全性で、秘密性ではないので、ペイロードに秘密を入れてはいけません。' },
      { q: 'ペイロードは iat = 1767225600、exp = 1767226500 です。トークンの寿命はどれくらいですか？', o: ['15 分', '90 秒', '1 時間', '9 時間'], a: 0,
        why: 'exp − iat = 900 秒 = 15 分。' },
      { q: '攻撃者が sub を u-1042 から admin に変え、古い署名を残しました。正しい検証処理はどうしますか？', o: ['署名があるので受け入れる', 'exp が未来なら受け入れる', 'ユーザーに確認を求める', '拒否する: 新しい header.payload の HMAC が一致しない'], a: 3,
        why: '署名はヘッダーとペイロードのバイトそのものを対象にします。少しでも変われば HMAC が変わり、比較は失敗します。' },
      { q: '検証処理のふるまいで<b>危険</b>なのはどれですか？', o: ['aud が別の API のトークンを拒否する', '「none」も含め、トークンのヘッダーが示すアルゴリズムを何でも使う', 'exp を小さな時計の猶予付きで確認する', '署名を一定時間で比較する'], a: 1,
        why: '検証処理は想定アルゴリズムを固定しなければなりません。トークンに選ばせると、「alg: none」や鍵の取り違え攻撃が可能になります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>verify()</code> を拡張し、<code>aud</code> が <code>orders-api</code> でない、または <code>iss</code> が <code>https://id.paperkite.example</code> でないトークンも拒否してください。<code>billing-api</code> 向けのトークンで試します。',
      hint: '署名と exp の確認のあと、claims["aud"] と claims["iss"] を想定値と比べ、不一致なら ValueError を出します。',
      solution: [
        'import base64, hashlib, hmac, json',
        '',
        'def b64url(b): return base64.urlsafe_b64encode(b).rstrip(b"=").decode()',
        'def enc(o): return b64url(json.dumps(o, separators=(",", ":")).encode())',
        'def mac(k, m): return b64url(hmac.new(k, m.encode(), hashlib.sha256).digest())',
        'KEY = b"demo-key-change-me"',
        '',
        'def make(claims):',
        '    h, b = enc({"alg": "HS256", "typ": "JWT"}), enc(claims)',
        '    return ".".join([h, b, mac(KEY, h + "." + b)])',
        '',
        'def verify(token, now):',
        '    h, b, s = token.split(".")',
        '    if not hmac.compare_digest(mac(KEY, h + "." + b), s):',
        '        raise ValueError("bad signature")',
        '    c = json.loads(base64.urlsafe_b64decode(b + "=="))',
        '    if now >= c["exp"]: raise ValueError("expired")',
        '    if c["iss"] != "https://id.paperkite.example": raise ValueError("issuer")',
        '    if c["aud"] != "orders-api": raise ValueError("audience")',
        '    return c',
        '',
        't = make({"iss": "https://id.paperkite.example", "sub": "u-1042",',
        '          "aud": "billing-api", "exp": 1767226500})',
        'try:',
        '    verify(t, 1767226000)',
        'except ValueError as e:',
        '    print("rejected:", e)     # rejected: audience'
      ].join('\n'),
      lang: 'python'
    }
  },

  'oauth-code-flow': {
    quiz: [
      { q: 'KakeiBook の例で、Aki は銀行のパスワードをどこに入力しますか？', o: ['KakeiBook アプリに', '銀行の認可サーバーで', 'KakeiBook へのメールに', 'どこにも。OAuth はパスワードを一切使わない'], a: 1,
        why: 'ユーザーは認可サーバーで認証します。クライアントアプリはパスワードを見ず、スコープ付きのトークンを受け取るだけです。' },
      { q: '<code>state</code> パラメーターは何のためですか？', o: ['アクセストークンを保存する', 'トークンの寿命を決める', 'スコープを列挙する', 'コールバックをこのブラウザが始めたリクエストに結び付け、CSRF を防ぐ'], a: 3,
        why: 'クライアントはランダムな state を作って覚え、コールバックで確認します。不一致なら、その応答は他の誰かが始めたものです。' },
      { q: 'リダイレクトがアクセストークンそのものではなくコードを運ぶのはなぜですか？', o: ['ブラウザ側の経路は漏れうる。コードは 1 回限りで、使うには非公開のやり取りが必要', 'コードのほうが短いから', 'トークンは URL に入れられないから', '通信が 1 回減るから'], a: 0,
        why: 'URL は履歴やログに残ります。短命のコードは、バックチャネルのトークンエンドポイントでのクライアントの証明なしでは役に立ちません。' },
      { q: 'アクセストークンはスコープ transactions:read で発行されました。KakeiBook が支払いを始めようとしています。API はどうすべきですか？', o: ['許可する。トークンは有効だから', 'ユーザーのパスワードを求める', '403（スコープ不足）で拒否する', '新しいトークンを自動で発行する'], a: 2,
        why: '有効なトークンは白紙の小切手ではありません。API は操作ごとにスコープを確認し、範囲外の操作は拒否します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>transactions:read</code> だけを求め、新しいランダムな <code>state</code> を付けた KakeiBook の認可 URL を作り、state が一致しなければ拒否するコールバックの確認を書いてください。',
      hint: 'クエリには urllib.parse.urlencode、state には secrets.token_urlsafe を使います。何よりも先に、返ってきた state を保存したものと比べます。',
      solution: [
        'from urllib.parse import urlencode, urlparse, parse_qs',
        'import secrets',
        '',
        'state = secrets.token_urlsafe(16)',
        'url = "https://id.hoshibank.example/authorize?" + urlencode({',
        '    "response_type": "code", "client_id": "kakeibook",',
        '    "redirect_uri": "https://kakeibook.example/callback",',
        '    "scope": "transactions:read", "state": state})',
        'print(parse_qs(urlparse(url).query)["scope"])   # [\'transactions:read\']',
        '',
        'def callback(code, returned_state):',
        '    if not secrets.compare_digest(returned_state, state):',
        '        return "refused: state mismatch"',
        '    return "exchange " + code + " at /token"',
        '',
        'print(callback("Sp1x", "forged"))   # refused: state mismatch',
        'print(callback("Sp1x", state))      # exchange Sp1x at /token'
      ].join('\n'),
      lang: 'python'
    }
  },

  'pkce': {
    quiz: [
      { q: 'モバイルアプリがクライアントシークレットに頼れないのはなぜですか？', o: ['シークレットが長すぎるから', 'スマホは HTTPS を使えないから', '標準がシークレットを禁じているから', 'アプリに同梱したものは取り出せるので、秘密にならないから'], a: 3,
        why: 'ユーザーの端末上のアプリはパブリッククライアントです。PKCE は固定の秘密の代わりに、ログインごとの秘密を与えます。' },
      { q: 'アプリは /authorize のリクエストで何を送りますか？', o: ['コード verifier', 'アクセストークン', 'コードチャレンジ: BASE64URL(SHA-256(verifier))', 'ユーザーのパスワード'], a: 2,
        why: '最初に出るのはハッシュだけです。verifier 自体は /token でサーバーに直接明かすだけです。' },
      { q: '盗んだ側は認可コードを横取りしましたが、verifier は持っていません。/token で何が起きますか？', o: ['盗んだ側にトークンが発行される', 'サーバーが拒否する: verifier がないか、ハッシュが保存したチャレンジと一致しない', 'ユーザーにもう一度承認を求める', 'コードが延長される'], a: 1,
        why: 'サーバーは提示された verifier をハッシュし、保存したチャレンジと比べます。verifier がなければ invalid_grant を返します。' },
      { q: '現在のガイダンス（RFC 9700）に合うのはどれですか？', o: ['すべてのクライアントで S256 の PKCE', 'モバイルアプリだけ PKCE', 'plain 方式の PKCE が最善', 'PKCE が HTTPS の代わりになる'], a: 0,
        why: 'すべての種類のクライアントで PKCE を使い、S256 を使います。S256 はトークンリクエストまで verifier を送りません。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> (verifier, challenge) の組を返す <code>new_pkce()</code> を書き、RFC 7636 の例の verifier で <code>E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM</code> になることを確認してください。',
      hint: 'challenge = base64url(sha256(verifier))、パディングなし。ハッシュ部分を独立した関数にすれば、固定の入力で試せます。',
      solution: [
        'import base64, hashlib, secrets',
        '',
        'def s256(v):',
        '    d = hashlib.sha256(v.encode()).digest()',
        '    return base64.urlsafe_b64encode(d).rstrip(b"=").decode()',
        '',
        'def new_pkce():',
        '    v = secrets.token_urlsafe(32)',
        '    return v, s256(v)',
        '',
        'v, c = new_pkce()',
        'print(len(v), s256(v) == c)          # 43 True',
        'print(s256("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"))',
        '# E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM'
      ].join('\n'),
      lang: 'python'
    }
  },

  'oidc-id-token': {
    quiz: [
      { q: 'スコープに <code>openid</code> を加えると何が変わりますか？', o: ['応答にログインについての ID トークンも入る', '何も変わらない', 'アクセストークンが暗号化される', 'ユーザーが同意を省略する'], a: 0,
        why: 'scope=openid で OpenID Connect のリクエストになり、トークン応答に署名付きの ID トークンが入ります。' },
      { q: 'ID トークンの aud は budget-app ですが、あなたのクライアント ID は kakeibook です。どうしますか？', o: ['署名が有効なら受け入れる', '拒否する: 別のアプリ向けに発行されたもの', 'メールが一致すれば受け入れる', '代わりにアクセストークンとして使う'], a: 1,
        why: 'aud には自分のクライアント ID が入っていなければなりません。別のアプリ向けのトークンで、誰もあなたのアプリにログインさせてはいけません。' },
      { q: 'ユーザーアカウントの長期的なキーとして正しい値はどれですか？', o: ['email', 'name', 'iss + sub', 'nonce'], a: 2,
        why: 'sub は発行者の中で安定して一意です。メールや名前は変わりえて、nonce はログインごとの値です。' },
      { q: '同じ ID トークンが後で別のセッションで now = 1767226600（exp 1767226500）に再利用されました。失敗する確認はどれですか？', o: ['署名だけ', 'iss と aud', 'なし', 'exp と nonce'], a: 3,
        why: 'exp を過ぎていて、nonce も別のログインのものです。署名、発行者、受信者はまだ正しいままです。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> ユーザーを保存するキーを返す <code>account_key(claims)</code> と、<code>aud</code> が <code>kakeibook</code> を含まないリストなら ID トークンを拒否する確認を書いてください。',
      hint: 'aud は文字列のこともリストのこともあります。まずリストにそろえます。アカウントのキーは iss と sub を組み合わせます。',
      solution: [
        'def aud_ok(claims, client_id="kakeibook"):',
        '    aud = claims["aud"]',
        '    return client_id in (aud if isinstance(aud, list) else [aud])',
        '',
        'def account_key(claims):',
        '    return claims["iss"] + "|" + claims["sub"]',
        '',
        'c = {"iss": "https://id.paperkite.example", "sub": "u-1042",',
        '     "aud": ["budget-app", "reports"]}',
        'print(aud_ok(c))           # False: refuse',
        'c["aud"] = ["kakeibook"]',
        'print(aud_ok(c), account_key(c))'
      ].join('\n'),
      lang: 'python'
    }
  }
});
