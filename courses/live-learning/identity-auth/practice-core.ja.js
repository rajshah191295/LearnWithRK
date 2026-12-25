/* Identity & Auth track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'authn-vs-authz': {
    quiz: [
      { q: 'どのユーザーにも一致しないトークンでリクエストが届きました。最も合うステータスは？', o: ['403 Forbidden', '404 Not Found', '401 Unauthorized', '200 OK と空のリスト'], a: 2,
        why: '401 はリクエストが認証されていない、つまりサーバーが呼び出し元を知らないことを意味します。403 は既知だが許可されていないユーザー向けです。' },
      { q: 'Ben は viewer としてログインし、DELETE /reports を試します。どうなるべきですか？', o: ['403: 認証済みだが、ルールが許可していない', '401 になり、再ログインする', 'ログインしているので削除が実行される', 'サーバーがエラーを隠して 200 を返す'], a: 0,
        why: 'ログインで分かるのは「誰か」だけです。DELETE のルールは admin だけなので、認可が 403 で失敗します。再ログインしても変わりません。' },
      { q: '権限の確認はどこで行うべきですか？', o: ['UI だけで、ボタンを隠して', 'ログイン時だけ', 'ユーザーのブラウザのストレージで', 'サーバー上で、毎回のリクエストごとに'], a: 3,
        why: '誰でも API を直接呼べるので、サーバーは各リクエストを確認しなければなりません。ボタンを隠すのは便利さのためだけです。' },
      { q: '14:00 に Aki のロールが admin から viewer に変わりました。セッションはまだ有効です。14:01 の DELETE はどうなりますか？', o: ['ログアウトするまで使える', '認可が現在のロールを読むなら 403', '401 で失敗する', '翌日まで使える'], a: 1,
        why: '認可は毎回のリクエストで現在のルールを読むべきです。身元は変わらない（401 ではない）が、権限はなくなった（403）のです。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>handle()</code> を拡張し、ユーザーが<b>自分のレポートだけは編集できる</b>ようにしてください: <code>PUT /reports/&lt;id&gt;</code> は admin か、そのレポートの所有者に許可します。401、403、200 のいずれかを返します。',
      hint: 'まず認証します（トークン → ユーザー）。次に PUT なら、ロールが admin <i>または</i>レポートの所有者がそのユーザーなら許可します。',
      solution: [
        'USERS = {"tok-aki": "aki", "tok-ben": "ben"}',
        'ROLES = {"aki": "admin", "ben": "viewer"}',
        'OWNER = {"r1": "ben", "r2": "aki"}',
        '',
        'def handle(token, method, report):',
        '    user = USERS.get(token)',
        '    if user is None:',
        '        return 401',
        '    if method == "PUT":',
        '        ok = ROLES[user] == "admin" or OWNER[report] == user',
        '        return 200 if ok else 403',
        '    return 200',
        '',
        'print(handle("tok-ben", "PUT", "r1"))  # 200 own report',
        'print(handle("tok-ben", "PUT", "r2"))  # 403',
        'print(handle("tok-xxx", "PUT", "r1"))  # 401'
      ].join('\n'),
      lang: 'python'
    }
  },

  'password-storage': {
    quiz: [
      { q: 'Aki と Chie はどちらも sakura2026 を使っています。ソルトなしの SHA-256 だと、漏れた表から何が分かりますか？', o: ['何も分からない。ハッシュは比べられない', 'ハッシュが同じなので、同じパスワードだと分かる', '最初の 1 文字だけ', 'ユーザー名だけ'], a: 1,
        why: '単純なハッシュは決定的なので、同じパスワードは同じハッシュになります。ユーザーごとのソルトでそれが変わります。' },
      { q: 'ソルトは何を防ぎますか？', o: ['遅いログイン', 'ユーザーがパスワードを忘れること', 'あらゆる推測攻撃', '事前計算した検索表と、同じパスワードの発見'], a: 3,
        why: 'ソルトでハッシュが一意になり、事前計算表は当たりません。推測 1 回を遅くするのはソルトではなく、遅い KDF です。' },
      { q: '例の攻撃環境は毎秒 10,000,000,000 回の高速ハッシュを試します。推測 1 回に PBKDF2 を 600,000 回反復すると、毎秒の推測はおよそ何回になりますか？', o: ['約 16,667', '約 600,000', '約 10,000,000,000', '約 6'], a: 0,
        why: '10,000,000,000 ÷ 600,000 ≈ 16,667。推測 1 回に 600,000 回分のハッシュ計算がかかります。' },
      { q: 'ハッシュの比較に <code>==</code> ではなく <code>hmac.compare_digest</code> を使うのはなぜですか？', o: ['入力が短いから', 'パスワードをもう一度ハッシュするから', '値の違う場所によって時間が変わらないから', 'パスワードを返すから'], a: 2,
        why: '普通の比較は最初に違うバイトで止まることがあり、その時間差から情報が漏れかねません。compare_digest は同じ時間で終わります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> ランダムな 16 バイトのソルトと PBKDF2-SHA256 で <code>store(pw)</code> と <code>check(pw, record)</code> を書き、後で上げられるよう反復回数を<b>レコードの中に</b>保存してください。',
      hint: '(iterations, salt, hash) のようなタプルを返します。check では反復回数を定数ではなくレコードから読みます。',
      solution: [
        'import hashlib, hmac, os',
        '',
        'def store(pw, iters=600_000):',
        '    salt = os.urandom(16)',
        '    h = hashlib.pbkdf2_hmac("sha256", pw.encode(), salt, iters)',
        '    return (iters, salt, h)',
        '',
        'def check(pw, record):',
        '    iters, salt, h = record',
        '    h2 = hashlib.pbkdf2_hmac("sha256", pw.encode(), salt, iters)',
        '    return hmac.compare_digest(h, h2)',
        '',
        'rec = store("sakura2026")',
        'print(check("sakura2026", rec), check("guess", rec))  # True False'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sessions-cookies': {
    quiz: [
      { q: 'セッション Cookie には普通何が入っていますか？', o: ['ユーザーのパスワード', '平文のユーザープロフィール全体', 'サーバーの秘密鍵', 'サーバー上のデータを指すランダムなセッション ID'], a: 3,
        why: 'Cookie が運ぶのは推測できない ID だけです。セッションのデータはサーバーが持ち、リクエストのたびに調べます。' },
      { q: 'ページの JavaScript から Cookie を読めなくするフラグはどれですか？', o: ['Secure', 'SameSite=Lax', 'HttpOnly', 'Path=/'], a: 2,
        why: 'HttpOnly は document.cookie から Cookie を隠すので、注入されたスクリプトは読んで送り出せません。Secure は HTTPS に限定し、SameSite はクロスサイトでの送信を制限します。' },
      { q: 'Aki の最終操作は 09:05 で、09:50 に戻りました。無操作の上限は 30 分です。どうなりますか？', o: ['セッションは続く', '無操作 45 分でセッションが切れているので、再ログインする', 'サーバーが 60 分に延長する', '403 になる'], a: 1,
        why: '09:50 − 09:05 = 45 分で、無操作の上限 30 分を超えています。ストアは ID を拒否し、リクエストは未認証になります。' },
      { q: 'ログアウトではサーバーで何をしなければなりませんか？', o: ['ID が使えなくなるよう、サーバー側のセッションを削除する', '何もしない。Cookie を消せば十分', 'ユーザーのパスワードを変える', 'タイムアウトを延ばす'], a: 0,
        why: 'ブラウザの Cookie を消すだけなら、ID のコピーはまだ使えます。サーバーのセッションを削除すれば、どのコピーも役に立ちません。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <b>セッションの再生成</b>を追加してください: 古いセッションを削除して<b>新しい</b> ID を返す <code>login(old_sid, user)</code> を書き、仕込まれた ID（セッション固定）が決してログイン済みのセッションにならないようにします。',
      hint: 'ストアから古い ID を取り除き、secrets.token_urlsafe で新しい ID を作って、そこにユーザーを保存します。',
      solution: [
        'import secrets',
        '',
        'SESSIONS = {}',
        '',
        'def login(old_sid, user):',
        '    SESSIONS.pop(old_sid, None)        # forget any planted id',
        '    sid = secrets.token_urlsafe(32)',
        '    SESSIONS[sid] = {"user": user}',
        '    return sid',
        '',
        'planted = "attacker-chosen-id"',
        'SESSIONS[planted] = {"user": None}',
        'new = login(planted, "aki")',
        'print(planted in SESSIONS, new != planted)   # False True'
      ].join('\n'),
      lang: 'python'
    }
  },

  'totp-mfa': {
    quiz: [
      { q: 't = 59 秒、ステップ 30 秒のとき、TOTP のカウンターはいくつですか？', o: ['1', '0', '2', '59'], a: 0,
        why: 'counter = floor(59 / 30) = 1。スマホもサーバーも時計から同じカウンターを計算します。' },
      { q: '<b>違う</b>種類の要素の組み合わせはどれですか？', o: ['パスワードと PIN', 'パスワードとスマホの認証アプリ', '指紋と顔認証', '2 つの違うパスワード'], a: 1,
        why: 'パスワードは知っているもの、スマホのアプリは持っているものです。他の組は同じ種類が 2 つです。' },
      { q: 'サーバーが TOTP の秘密をパスワードのようにハッシュ化できないのはなぜですか？', o: ['ハッシュ化が遅すぎるから', '秘密は公開されているから', 'HMAC(秘密, カウンター) を自分で計算するので、秘密そのものが必要だから', 'スマホがハッシュを保存するから'], a: 2,
        why: 'コードを確認するにはサーバーが計算し直すので、本物の秘密が要ります。保存時に暗号化し、読める人を限定します。' },
      { q: 'TOTP だけでは防げ<b>ない</b>ものはどれですか？', o: ['盗んだパスワードだけでのログイン', 'パスワードの推測', '1 週間後の再利用', '短い有効期間のうちにコードを中継するフィッシングサイト'], a: 3,
        why: '偽サイトは現在のコードを聞き出し、すぐに使えます。パスキーのようなオリジンに結び付く方式はそれに強いです。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 現在の 30 秒ステップ<b>と前後 1 ステップ</b>のコードを受け付け、すでに使ったコードは拒否する <code>verify(secret, code, now)</code> を書いてください。',
      hint: 'カウンター c − 1、c、c + 1 をループします。使用済みのカウンターの集合を持ち、すでにあるものは拒否します。',
      solution: [
        'import hmac, hashlib, struct',
        '',
        'def hotp(secret, counter):',
        '    mac = hmac.new(secret, struct.pack(">Q", counter), hashlib.sha1).digest()',
        '    off = mac[-1] & 0x0F',
        '    num = struct.unpack(">I", mac[off:off + 4])[0] & 0x7FFFFFFF',
        '    return str(num % 1_000_000).zfill(6)',
        '',
        'USED = set()',
        'def verify(secret, code, now):',
        '    c = int(now // 30)',
        '    for k in (c - 1, c, c + 1):',
        '        if k not in USED and hmac.compare_digest(hotp(secret, k), code):',
        '            USED.add(k)',
        '            return True',
        '    return False',
        '',
        'key = b"12345678901234567890"',
        'print(verify(key, "287082", 75))   # True  (step 2, code of step 1)',
        'print(verify(key, "287082", 75))   # False (already used)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
