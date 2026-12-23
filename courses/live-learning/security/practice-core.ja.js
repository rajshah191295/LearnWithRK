/* Cybersecurity track — quiz + Try-it for the Foundations lessons (scenes.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {

  'encryption': {
    quiz: [
      { q: 'Alice が共通鍵 K をネットワーク経由でそのまま Bob に送れないのはなぜですか？', o: ['Eve が途中で K をコピーし、以後すべてのメッセージを読めるから', 'K が大きすぎて送れないから', 'AES 鍵は 1 つのメッセージにしか使えないから', 'Bob のコンピューターは鍵を保存できないから'], a: 0,
        why: 'K を持つ人は誰でも復号できます。これが、Eve が K をコピーする場面でアニメーションが示す鍵共有の問題です。' },
      { q: 'Alice は Bob の<b>公開</b>鍵で K をロックします。誰がそれを解錠できますか？', o: ['公開鍵を持っている人なら誰でも', 'Bob だけ（自分の秘密鍵で）', 'Eve（256 バイトをコピーして）', 'Alice と Bob（公開鍵で）'], a: 1,
        why: '公開鍵はロックするだけです。対になる秘密鍵は Bob の手元から出ないので、解錠できるのは Bob だけです。' },
      { q: '実際のシステムが、鍵の受け渡しだけに RSA を使い、データには AES を使うのはなぜですか？', o: ['RSA はテキストを暗号化できないから', 'AES のほうが公開鍵暗号だから', 'RSA は遅く、小さなデータしか暗号化できないから（RSA-2048 + OAEP で最大 190 バイト）', 'AES には鍵が要らないから'], a: 2,
        why: 'これが HTTPS を支える<b>ハイブリッド</b>方式です。小さな鍵 1 つには遅い公開鍵暗号を、それ以外のすべてには速い共通鍵暗号を使います。' },
      { q: 'ハイブリッドの手順で、Eve にはネットワーク上で何が見えますか？', o: ['平文の「meet at 9」', 'Bob の秘密鍵', '鍵 K', '読めないトークン <code>gAAAAA…</code> だけ'], a: 3,
        why: 'K は RSA 暗号化された状態でしか、メッセージは AES 暗号化された状態でしかネットワークを通りません。Eve に見えるのは暗号文だけです。' }
    ],
    tryit: {
      task: 'レッスンのハイブリッド方式を組み立てましょう。Fernet 鍵を作ってメッセージを暗号化し、その鍵を Bob の RSA 公開鍵（OAEP）でラップしてから、秘密鍵でアンラップして復号します。平文とラップした鍵のサイズを表示してください。',
      hint: '同じ OAEP パディングオブジェクトを使って、<code>priv.public_key().encrypt(k, oaep)</code> と <code>priv.decrypt(wrapped, oaep)</code> を呼び出します。',
      solution: [
        'from cryptography.fernet import Fernet',
        'from cryptography.hazmat.primitives \\',
        '    import hashes',
        'from cryptography.hazmat.primitives \\',
        '    .asymmetric import rsa, padding',
        '',
        'priv = rsa.generate_private_key(',
        '    public_exponent=65537, key_size=2048)',
        'oaep = padding.OAEP(',
        '    mgf=padding.MGF1(hashes.SHA256()),',
        '    algorithm=hashes.SHA256(), label=None)',
        '',
        '# Alice',
        'k = Fernet.generate_key()',
        'token = Fernet(k).encrypt(b"meet at 9")',
        'pub = priv.public_key()',
        'wrapped = pub.encrypt(k, oaep)',
        '# Bob',
        'k2 = priv.decrypt(wrapped, oaep)',
        'print(Fernet(k2).decrypt(token))',
        'print(len(wrapped))     # 256 bytes'
      ].join('\n'),
      lang: 'python'
    }
  },

  'password-hashing': {
    quiz: [
      { q: '1 文字だけ変えます（<code>hello</code> → <code>Hello</code>）。レッスンでは SHA-256 ダイジェストのどれだけが変わりますか？', o: ['16 進数 1 桁', '16 進数 64 桁中 61 桁', 'ちょうど半分', '何も変わっていない'], a: 1,
        why: '<b>アバランシェ効果</b>です。入力をわずかに変えるだけでダイジェストはまったく別物になるため、似たパスワードでも無関係なハッシュになります。' },
      { q: 'Alice と Bob はどちらも <code>password123</code> を使っており、ソルトなしの単純な SHA-256 で保存されています。盗んだ人は何に気づきますか？', o: ['何も気づかない（ハッシュはランダムに見える）', 'ハッシュが暗号化されている', '2 つのハッシュが同じで、事前計算したテーブルで両方を一度に解読できる', 'パスワードが平文で保存されている'], a: 2,
        why: '同じ入力からは必ず同じ高速なハッシュができるため、よく使われるパスワードのテーブルを 1 回引くだけで、それを選んだ全ユーザーが解読されます。' },
      { q: 'bcrypt のコスト 12 とは何を意味しますか？', o: ['ソルトが 12 文字である', 'ハッシュの長さが 12 バイトである', 'ハッシュが 12 回のログインで失効する', '2¹² = 4,096 ラウンドで、推測 1 回ごとに相応の時間がかかる'], a: 3,
        why: '意図的に遅いハッシュは、毎秒数十億回の推測を数千回にまで減らします。ハードウェアが速くなったらコストを上げましょう。' },
      { q: 'ソルトが専用の列に保存されていないのに、<code>checkpw</code> はどうやってログインを確認しますか？', o: ['保存されたハッシュ文字列からソルトを読み取り、入力をハッシュし直して比較する', '保存されたハッシュを復号する', 'ユーザーにソルトを尋ねる', '平文のパスワード同士を比較する'], a: 0,
        why: 'bcrypt の文字列には <code>$2b$12$</code> + 22 文字のソルト + ハッシュが入っています。ハッシュは復号できないので、入力をハッシュして比較します。' }
    ],
    tryit: {
      task: '標準ライブラリだけで、<code>hash_pw(pw)</code>（ランダムな 16 バイトのソルト + PBKDF2-SHA256）と <code>check_pw(pw, salt, digest)</code> を書きましょう。同じパスワードを 2 回保存すると異なるダイジェストになること、間違ったパスワードでは失敗することを示してください。',
      hint: '<code>hashlib.pbkdf2_hmac("sha256", pw.encode(), salt, rounds)</code> を使い、ソルトには <code>os.urandom(16)</code>、比較には <code>hmac.compare_digest</code> を使います。',
      solution: [
        'import hashlib, hmac, os',
        '',
        'ROUNDS = 200_000   # slow on purpose',
        '',
        'def hash_pw(pw, salt=None):',
        '    salt = salt or os.urandom(16)',
        '    d = hashlib.pbkdf2_hmac(',
        '        "sha256", pw.encode(), salt, ROUNDS)',
        '    return salt, d',
        '',
        'def check_pw(pw, salt, d):',
        '    _, d2 = hash_pw(pw, salt)',
        '    return hmac.compare_digest(d, d2)',
        '',
        's1, d1 = hash_pw("password123")',
        's2, d2 = hash_pw("password123")',
        'print(d1 == d2)                    # False',
        'print(check_pw("password123", s1, d1))',
        'print(check_pw("password124", s1, d1))'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tls-handshake': {
    quiz: [
      { q: 'すべてのメッセージを見ている Eve にも計算できない秘密を、ブラウザとサーバーはどうやって合意しますか？', o: ['サーバーが ServerHello の中で鍵を送る', 'ブラウザが証明書で鍵を暗号化する', 'ECDHE：各側が自分の秘密と相手の鍵共有を組み合わせる', '前回の訪問時の鍵を再利用する'], a: 2,
        why: 'ネットワークを通るのは鍵共有 A と B だけです。S を計算するには秘密 a か b が必要で、それぞれ自分の側から出ることはありません。' },
      { q: 'ブラウザは証明書チェーンをたどるとき、何を確認しますか？', o: ['有効期限だけ', 'サーバーの応答が速いこと', 'SNI 名が暗号化されていること', 'すでに信頼しているルート CA までの各署名と、名前と日付'], a: 3,
        why: 'example.com は中間 CA が署名し、中間 CA はブラウザのトラストストアにあるルート CA が署名しています。名前と有効期間も一致している必要があります。' },
      { q: '完全な TLS 1.3 ハンドシェイクでは、ブラウザがリクエストを送るまでに何往復が必要ですか？', o: ['1', '2', '3', '常に 0 回'], a: 0,
        why: 'ClientHello がすぐに鍵共有を運ぶので、1 往復の後、ブラウザは Finished と <code>GET /</code> を一緒に送ります。' },
      { q: 'HTTPS を使っていても、通信路上の Eve にまだ見えるものは何ですか？', o: ['POST 本文内のパスワード', 'IP アドレス、SNI 名、サイズとタイミング', 'ページの内容', 'セッション鍵'], a: 1,
        why: 'TLS は内容を隠しますが、メタデータは隠しません。だからレッスンは「まだ見えるもの：IP、SNI 名、サイズとタイミング」で終わります。' }
    ],
    tryit: {
      task: 'おもちゃの Diffie-Hellman の数で鍵交換の考え方をシミュレーションしましょう。各側が秘密を選び、<code>g^secret mod p</code> を送り、相手側の値から共有値を計算します。両側が同じ数になることを確認してください。',
      hint: 'Python の <code>pow(base, exp, mod)</code> でべき乗剰余を計算できます。クライアントは <code>pow(B, a, p)</code>、サーバーは <code>pow(A, b, p)</code> です。',
      solution: [
        'import secrets',
        '',
        '# toy numbers; real TLS 1.3 uses X25519',
        'p, g = 4294967291, 5   # 2**32 - 5, prime',
        'a = secrets.randbelow(p - 2) + 1  # client',
        'b = secrets.randbelow(p - 2) + 1  # server',
        '',
        'A = pow(g, a, p)   # in ClientHello',
        'B = pow(g, b, p)   # in ServerHello',
        '',
        's_client = pow(B, a, p)',
        's_server = pow(A, b, p)',
        'print(s_client == s_server)   # True',
        '# Eve knows p, g, A and B, but not a or b'
      ].join('\n'),
      lang: 'python'
    }
  },

  'authentication': {
    quiz: [
      { q: 'セッションクッキーに <code>HttpOnly</code> を付けるのはなぜですか？', o: ['HTTPS でのみ送信されるようにするため', '15 分後に期限切れになるようにするため', '他のサイトが読めるようにするため', 'JavaScript（注入されたスクリプトを含む）が読めないようにするため'], a: 3,
        why: '<code>Secure</code> は HTTPS のみ、<code>SameSite</code> はクロスサイトリクエストの制限を意味します。<code>HttpOnly</code> はクッキーを <code>document.cookie</code> から隠します。' },
      { q: '誰かが JWT の <code>"role": "user"</code> を <code>"admin"</code> に書き換えました。どうなりますか？', o: ['HMAC が署名と一致しなくなり、サーバーがトークンを拒否する', 'サーバーが管理者権限を与える', 'トークンが暗号化される', '何も起きない（サーバーはペイロードを無視する）'], a: 0,
        why: '署名はヘッダーとペイロードの両方を対象にしています。サーバーの秘密がなければ、変更したペイロードに合う署名は誰にも作れません。' },
      { q: 'Mallory は Alice のパスワードを知っていますが、Alice のスマートフォンは持っていません。ログインが失敗するのはなぜですか？', o: ['パスワードのハッシュが変わったから', '6 桁のコードは Alice のスマートフォンにある秘密と時刻から作られ、Mallory はそれを持っていないから', 'クッキーが HttpOnly だから', 'JWT の期限が切れたから'], a: 1,
        why: '多要素認証には、知っているもの<b>と</b>持っているものが必要です。パスワードの確認は通りますが、コードの確認で失敗し → 401 になります。' },
      { q: 'セッション ID と JWT の主な違いは何ですか？', o: ['JWT は暗号化されているが、セッション ID はされていない', 'セッション ID は HS256 で署名されている', 'セッション ID はサーバーに保存された状態を指し、JWT は署名付きのクレームを運ぶので照会が不要', '違いはない'], a: 2,
        why: 'セッションは簡単に無効化できます（行を削除するだけ）。JWT は照会なしでスケールしますが、<code>exp</code> まで有効なままです。JWT のペイロードはエンコードされているだけで、暗号化はされていません。' }
    ],
    tryit: {
      task: '標準ライブラリだけで、HS256 の JWT 用に <code>sign(claims)</code> と <code>verify(token)</code> を書きましょう。本物のトークンは検証に通り、ペイロードが <code>"role": "admin"</code> のトークンは通らないことを示してください。',
      hint: '各パートは <code>=</code> パディングなしの base64url にします。署名は <code>HMAC-SHA256(secret, header + "." + payload)</code> です。比較には <code>hmac.compare_digest</code> を使います。',
      solution: [
        'import base64, hashlib, hmac, json',
        '',
        'SECRET = b"example-secret"',
        '',
        'def b64(raw):',
        '    s = base64.urlsafe_b64encode(raw)',
        '    return s.rstrip(b"=").decode()',
        '',
        'def part(obj):',
        '    return b64(json.dumps(obj).encode())',
        '',
        'def mac(h, p):',
        '    m = f"{h}.{p}".encode()',
        '    return b64(hmac.new(SECRET, m,',
        '               hashlib.sha256).digest())',
        '',
        'def sign(claims):',
        '    h = part({"alg": "HS256", "typ": "JWT"})',
        '    p = part(claims)',
        '    return f"{h}.{p}.{mac(h, p)}"',
        '',
        'def verify(tok):',
        '    h, p, s = tok.split(".")',
        '    return hmac.compare_digest(mac(h, p), s)',
        '',
        't = sign({"sub": "alice", "role": "user"})',
        'h, p, s = t.split(".")',
        'evil = part({"sub": "alice",',
        '             "role": "admin"})',
        'print(verify(t))                  # True',
        'print(verify(f"{h}.{evil}.{s}"))  # False'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sql-injection': {
    quiz: [
      { q: '入力 <code>\' OR \'1\'=\'1</code> で alice としてログインできてしまうのはなぜですか？', o: ['引用符がパスワードの文字列を早く閉じ、<code>OR \'1\'=\'1\'</code> によってすべての行で WHERE が真になるから', 'データベースがパスワードを無視するから', 'それが alice の本当のパスワードだから', 'ORM がそれを管理者アクセスに変えるから'], a: 0,
        why: 'SQL の文字列に貼り込まれた入力は、クエリの構造を変えてしまいます。AND が先に結合され、<code>FALSE OR TRUE</code> はすべての行で真になります。' },
      { q: 'パラメータ化クエリは何を変えますか？', o: ['入力を暗号化する', 'SQL 文が先に確定し、値はデータとして別に渡される', '入力から引用符を削除する', 'クエリを 2 回実行する'], a: 1,
        why: 'データベースは入力が届く前に <code>name = ? AND password = ?</code> を解析するので、入力が SQL コードになることはありません。' },
      { q: 'プレースホルダーを使うと、パスワードは何と比較されますか？', o: ['何とも比較されない（確認が省略される）', '<code>1=1</code> の結果', '11 文字のテキスト <code>\' OR \'1\'=\'1</code> そのもので、一致する行は 0 件', 'テーブル内のすべての行'], a: 2,
        why: 'データとして扱われる入力はただのテキストです。そのテキストをパスワードにしているユーザーはいないので、ログインは失敗します。' },
      { q: 'アプリが読み取り専用のデータベースアカウント（<code>app_ro</code>）を使うのはなぜですか？', o: ['クエリが速くなるから', 'パラメータ化クエリの代わりになるから', 'テーブル名を隠せるから', 'バグがすり抜けても、そのアカウントではテーブルを UPDATE も DROP もできないから'], a: 3,
        why: '<b>最小権限</b>はミスによる被害を抑えます。これは 2 つ目の防御層であり、プレースホルダーの代わりではありません。' }
    ],
    tryit: {
      task: '2 人のユーザーがいるインメモリの SQLite データベースで、教科書どおりの入力を使ってログインクエリを 2 回実行しましょう。1 回は文字列連結で組み立て、もう 1 回は <code>?</code> プレースホルダーを使います。それぞれ何行返るかを表示してください。',
      hint: '<code>sqlite3.connect(":memory:")</code> を使い、値はタプルで渡します：<code>db.execute(q, (name, pw))</code>。',
      solution: [
        'import sqlite3',
        '',
        'db = sqlite3.connect(":memory:")',
        'db.execute("CREATE TABLE users"',
        '           "(name TEXT, password TEXT)")',
        'db.executemany(',
        '    "INSERT INTO users VALUES (?, ?)",',
        '    [("alice", "s3cret"), ("bob", "pw2")])',
        '',
        'name, pw = "alice", "\' OR \'1\'=\'1"',
        '',
        '# VULNERABLE: input pasted into the SQL',
        'bad = ("SELECT * FROM users WHERE name=\'"',
        '       + name + "\' AND password=\'"',
        '       + pw + "\'")',
        'print(len(db.execute(bad).fetchall()))  # 2',
        '',
        '# FIXED: placeholders',
        'good = ("SELECT * FROM users "',
        '        "WHERE name = ? AND password = ?")',
        'rows = db.execute(good, (name, pw))',
        'print(len(rows.fetchall()))             # 0'
      ].join('\n'),
      lang: 'python'
    }
  },

  'xss': {
    quiz: [
      { q: 'コメントが Bob のブラウザでコードとして実行されるのはなぜですか？', o: ['Bob がそれをクリックしたから', 'サーバーがテキストを生の HTML としてページに貼り込んだから', 'コメントが暗号化されていたから', 'CSP ヘッダーが許可したから'], a: 1,
        why: '<code>"&lt;p&gt;" + c.text + "&lt;/p&gt;"</code> はタグをマークアップとして送ります。ブラウザはそれをサイト自身のコードと区別できません。' },
      { q: '出力エンコーディングの後、Bob のブラウザには何が表示されますか？', o: ['アラートボックス', '空のコメント', '<code>&lt;script&gt;alert(1)&lt;/script&gt;</code> という文字がそのままテキストで', 'CSP のエラー'], a: 2,
        why: '<code>&lt;</code> は <code>&amp;lt;</code> になるので、ブラウザはタグを開始せず、小なり記号を表示します。' },
      { q: 'ヘッダー <code>script-src \'self\'</code> は何をしますか？', o: ['ページの出力をエンコードする', 'クッキーをスクリプトから隠す', 'サイト自身のファイルも含め、すべてのスクリプトをブロックする', 'インラインスクリプトをブラウザに拒否させ、サイト自身のスクリプトファイルは実行させる'], a: 3,
        why: 'CSP はセーフティネットです。注入されたタグがすり抜けても、ブラウザはそれを実行しません。' },
      { q: '出力がすでにエンコードされているのに、セッションクッキーに <code>HttpOnly</code> を付けるのはなぜですか？', o: ['万一スクリプトがすり抜けても、<code>document.cookie</code> でセッション ID を読めないようにするため', 'あらゆる種類の XSS をブロックするため', 'HTML をエスケープするため', 'クッキーを HTTPS でのみ送るため'], a: 0,
        why: '多層防御です。エンコーディングが本来の対策で、CSP と HttpOnly は見落としがあったときの被害を抑えます。' }
    ],
    tryit: {
      task: 'コメントを安全な HTML として返す <code>show(text)</code> と、サイト自身のスクリプトだけを許可する CSP を返す <code>headers()</code> 関数を書きましょう。教科書どおりのペイロードに本物の <code>&lt;script</code> タグがもう含まれていないことを確認してください。',
      hint: 'Python の標準ライブラリには <code>html.escape</code> があり、デフォルトで引用符もエスケープします。',
      solution: [
        'from html import escape',
        '',
        'def show(text):',
        '    return f"<p>{escape(text)}</p>"',
        '',
        'def headers():',
        '    return {"Content-Security-Policy":',
        '            "script-src \'self\'"}',
        '',
        'out = show("<script>alert(1)</script>")',
        'assert "<script" not in out',
        'print(out)  # <p>&lt;script&gt;alert(1)...',
        'print(show(\'Tom & "Jerry"\'))',
        '# <p>Tom &amp; &quot;Jerry&quot;</p>'
      ].join('\n'),
      lang: 'python'
    }
  }
});
