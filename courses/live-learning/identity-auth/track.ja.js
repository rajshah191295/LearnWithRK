/* Identity & Auth track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '基本の考え方',
      rows: [
        ['認証（authn）', 'あなたは誰？ クレデンシャルを既知の ID に変える'],
        ['認可（authz）', 'これをしてよい？ サーバーで、毎リクエスト、既定は拒否で確認する'],
        ['401 と 403', '401 = 認証されていない。403 = 認証済みだが許可されていない'],
        ['要素', '知っているもの、持っているもの、自分自身。MFA は異なる 2 種類を組み合わせる'],
        ['最小権限', '作業に必要な分だけを与え、作業が終わったら外す']
      ]
    },
    {
      h: 'パスワード、セッション、MFA',
      rows: [
        ['パスワードの保存', 'ソルト付きの遅い KDF: Argon2id、scrypt、bcrypt、PBKDF2。平文や速いハッシュは絶対に使わない'],
        ['セッション ID', 'ランダム（例: secrets で 32 バイト）、状態はサーバー側、ログイン時に新しい ID'],
        ['Cookie の属性', 'HttpOnly（JS から読めない）· Secure（HTTPS のみ）· SameSite=Lax/Strict（CSRF 対策）'],
        ['タイムアウト', 'アイドルタイムアウトと絶対的な上限。ログアウトでサーバーのセッションを削除'],
        ['TOTP', 'HMAC-SHA1(secret, time // 30) → 6 桁。前後 1 ステップを許し、再利用を防ぎ、回数を制限']
      ]
    },
    {
      h: 'トークン',
      rows: [
        ['JWT', 'base64url(header).base64url(payload).signature: 署名付きで、誰でも読める'],
        ['検証', 'alg を固定 · 署名 · exp · iss · aud を確認（ID トークンなら nonce も）'],
        ['HS256 と RS256/ES256', '共有の秘密 対 秘密鍵で署名 + 公開鍵（JWKS）で検証'],
        ['アクセストークン', '短命（数分）、API へ Authorization: Bearer で送る'],
        ['リフレッシュトークン', '長めの寿命、認可サーバーにだけ送る。使うたびにローテーションし、再利用ならファミリーを失効']
      ]
    },
    {
      h: 'OAuth 2.0 と OpenID Connect',
      rows: [
        ['コードフロー', '/authorize（scope、state）→ ログイン + 同意 → コード → バックチャネルで /token → トークン'],
        ['state', 'コールバックをこのブラウザーに結び付けるランダムな値。不一致なら中止（CSRF）'],
        ['PKCE', 'verifier（ランダム）→ challenge = BASE64URL(SHA-256(verifier))、方式 S256。すべてのクライアントで'],
        ['OIDC', 'scope openid → ログインについての ID トークン。アカウントのキー = iss + sub'],
        ['スコープ', 'アプリがユーザーの代わりにできることを制限。実効権限 = ユーザーの権限 ∩ アプリのスコープ']
      ]
    },
    {
      h: 'SSO とアクセス制御',
      rows: [
        ['IdP', 'ID プロバイダーは 1 つ。アプリはその署名付き SAML アサーションか OIDC の ID トークンを信頼する'],
        ['SAML 2.0 と OIDC', 'XML のアサーション（企業でよく使う）対 JSON/JWT（最近の Web とモバイル）'],
        ['SCIM 2.0', 'ユーザープロビジョニングの標準 API: 作成、更新、無効化（active=false）'],
        ['RBAC / ABAC', '大まかな権限はロールで、難しいケースは属性ルール（部署、所有者、金額、時刻）で'],
        ['パスキー', 'サイトごとの鍵ペア、毎回新しいチャレンジ、ブラウザーがオリジンを確認: フィッシングに強い']
      ]
    },
    {
      h: '実務の習慣',
      rows: [
        ['秘密を決してログに出さない', '共有ロガーで Authorization ヘッダーとトークンの形をした文字列をマスクする'],
        ['インシデント対応の順序', '範囲確認 → 寿命で封じ込め → 使用を確認 → 原因を修正 → コピーを削除 → 検知 → 振り返り'],
        ['Web の SPA', 'トークンを localStorage に置くより、HttpOnly Cookie を使う BFF を選ぶ'],
        ['ネイティブアプリ', 'システムブラウザ + コードフロー + PKCE。トークンは Keychain / Keystore へ'],
        ['日本', 'セキュリティチェックシートを想定する。個人データの漏えいでは APPI の義務を法務と確認する']
      ]
    }
  ],
  project: {
    title: 'ミニログインサーバーを作る',
    intro: '架空の PaperKite API 向けに、標準ライブラリだけで小さなログインサービスを作ります: 安全なパスワード保存、セッション、TOTP、リフレッシュのローテーション付きの署名済みアクセストークン、ロールの確認。このトラックのすべての考え方が、約 150 行で組み合わさる様子を確かめましょう。',
    steps: [
      '<b>ユーザー。</b> PBKDF2-SHA256（ランダムな 16 バイトのソルト、反復回数はレコードに保存）でユーザーを保存します。<code>register()</code> と <code>check_password()</code> を加えます。',
      '<b>TOTP。</b> ユーザーごとにランダムな秘密を与え、<code>totp(secret, now)</code> を実装してログイン時に必須にします。RFC 4226 の鍵で試します: カウンター 1 → 287082。',
      '<b>セッション。</b> ログインに成功したらランダムなセッション ID を作り、アイドルタイムアウト 30 分でサーバー側に保存し、<code>logout()</code> を実装します。',
      '<b>アクセストークン。</b> HS256 の JWT（iss、sub、aud、iat、exp = 15 分）を発行します。アルゴリズムを固定し、署名、exp、iss、aud を確認する <code>verify()</code> を書きます。',
      '<b>リフレッシュのローテーション。</b> アクセストークンごとにリフレッシュトークンを発行し、使うたびにローテーションし、使用済みのトークンが戻ってきたらファミリーごと失効させます。',
      '<b>認可。</b> ロール（viewer、clerk、manager）と属性ルールを 1 つ（自分で承認しない）加えます。1 つの <code>handle()</code> 関数から 401 / 403 / 200 を返します。',
      '<b>ログ。</b> トークンとパスワードをマスクするログ関数と、秘密がログに出たら失敗するテストを加えます。'
    ],
    starter: [
      '# PaperKite mini login server: standard library only.',
      '# People and data are fictional examples.',
      'import base64, hashlib, hmac, json, os, secrets, struct, time',
      '',
      'USERS = {}      # name -> {"pw": (iters, salt, hash), "totp": secret, "role": ...}',
      'SESSIONS = {}   # sid -> {"user": name, "seen": t}',
      'REFRESH = {}    # rt -> {"family": f, "used": bool}',
      'KEY = secrets.token_bytes(32)   # HS256 signing key (keep it secret)',
      '',
      'def register(name, password, role="viewer"):',
      '    ...   # step 1',
      '',
      'def totp(secret, now):',
      '    ...   # step 2',
      '',
      'def login(name, password, code, now):',
      '    ...   # steps 1-3: check password and TOTP, create a session',
      '',
      'def issue_tokens(name, now):',
      '    ...   # steps 4-5: JWT access token + refresh token',
      '',
      'def handle(token, action, resource, now):',
      '    ...   # step 6: 401 / 403 / 200',
      '',
      'if __name__ == "__main__":',
      '    register("aki", "sakura2026", role="manager")',
      '    print("ready")'
    ].join('\n'),
    done: [
      '同じパスワードの 2 人でも、保存されたハッシュは違う。',
      'RFC 4226 のテスト鍵でカウンター 1 が 287082 になる。',
      '30 分以上アイドルのセッションは拒否され、ログアウト後は古い ID が使えない。',
      'ペイロードを変えた JWT、過去の exp、違う aud の JWT は拒否される。',
      'ローテーション済みのリフレッシュトークンを再利用すると、ファミリー全体が失効する。',
      'viewer の書き込みは 403、未知のトークンは 401。',
      'ログ出力にパスワードもトークンも出ない。'
    ],
    stretch: [
      'ライブラリを使ってアクセストークンを RS256 か ES256 に切り替え、公開鍵を JWKS ドキュメントとして公開する。',
      'PKCE で守った /authorize と /token の組を加え、コマンドラインのクライアントがブラウザー経由でサインインできるようにする。',
      '回数制限を加える: コードを 5 回間違えたらアカウントを 5 分間ロックする。'
    ]
  }
};
