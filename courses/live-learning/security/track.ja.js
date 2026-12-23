/* Cybersecurity track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world. Defensive framing. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '暗号',
      rows: [
        ['共通鍵暗号', '1 つの共有鍵。高速。<b>AES-GCM</b> または ChaCha20-Poly1305（暗号化 + 完全性）を使う'],
        ['公開鍵暗号', '公開鍵で暗号化または検証し、秘密鍵で復号または署名する。RSA ≥ 2048 または楕円曲線'],
        ['ハイブリッド', '公開鍵暗号で新しい共通鍵を合意し、その鍵でデータを暗号化する（TLS はこの方式）'],
        ['ハッシュ', '一方向で固定長のフィンガープリント（SHA-256）。1 ビット変えると出力の約半分が変わる'],
        ['パスワードの保存', '一意の<b>ソルト</b> + 遅いハッシュ：Argon2id、bcrypt（コスト ≥ 10）または scrypt。単なる SHA-256 は使わない'],
        ['署名', 'メッセージをハッシュし、秘密鍵で署名する。誰でも公開鍵で検証できる'],
        ['証明書', '名前 + 公開鍵を CA が署名したもの。信頼はトラストストア内でリーフ → 中間 CA → ルートとたどる']
      ]
    },
    {
      h: 'ネットワークと ID',
      rows: [
        ['TLS 1.3', '1 往復：ECDHE 鍵交換（前方秘匿性）+ 証明書でサーバーを証明'],
        ['セッション Cookie', 'サーバー側に保存するランダムな ID。フラグは <code>HttpOnly</code>、<code>Secure</code>、<code>SameSite=Lax</code>'],
        ['JWT', '<code>header.payload.signature</code>。必ず署名を検証し、アルゴリズムを固定する。有効期間は短く'],
        ['TOTP（多要素認証）', '<code>HMAC(key, time ÷ 30)</code> を 6 桁に切り詰める。±1 ステップのずれを許容し、再利用されたコードを拒否し、推測回数を制限する'],
        ['OAuth 2.0', 'アプリはパスワードではなく、スコープ付きのアクセストークンを受け取る。Authorization Code + <b>PKCE</b> を使う'],
        ['OpenID Connect', '誰がログインしたかを示す ID トークンを追加する。署名、発行者、オーディエンス、有効期限を検証する'],
        ['ゼロトラスト', '信頼できるネットワークはない。リクエストごとに ID、多要素認証、デバイスの状態、最小権限を確認する']
      ]
    },
    {
      h: 'アプリケーションセキュリティ',
      rows: [
        ['SQL インジェクション', '入力を SQL に直接つなげない。<code>?</code> プレースホルダーを使えば、入力はデータのままになる'],
        ['XSS', '出力はその文脈に合わせてエンコードする（既定は HTML エスケープ）。Content-Security-Policy を追加する'],
        ['CSRF', 'Cookie はクロスサイトのリクエストにも付いていく。セッションごとの秘密トークンと SameSite Cookie を必須にする'],
        ['入力検証', 'サーバー側で許可リストと照合する：型、範囲、固定値、または厳密なパターン。早い段階で拒否する'],
        ['シークレット', '鍵は実行時に環境変数またはシークレットマネージャーから読み込む。コード、git、ログには決して置かない'],
        ['アクセス制御', '<b>このユーザー</b>が<b>このオブジェクト</b>を扱ってよいかを確認する。所有者をクエリに入れる（IDOR を防ぐ）'],
        ['多層防御', '独立した複数の層（WAF、多要素認証、認可、暗号化、ログ）で、1 つが破られても侵害にならないようにする']
      ]
    },
    {
      h: 'セキュアな設計とレビュー',
      rows: [
        ['脅威モデル', 'データの流れと信頼境界を描き、何がうまくいかない可能性があるか、それにどう対処するかを問う'],
        ['STRIDE', 'Spoofing（なりすまし）、Tampering（改ざん）、Repudiation（否認）、Information disclosure（情報漏えい）、Denial of service（サービス拒否）、Elevation of privilege（権限昇格）'],
        ['リスクスコア', '発生可能性 × 影響度（それぞれ 1〜5）。≥ 10 はリリース前に修正、のような基準を設ける'],
        ['レビューのチェックリスト', '誰が呼び出せるか？ 何を返すか？ 何を記録するか？ 入力とクエリは安全か？'],
        ['404 と 403', '「自分のものではない」には 404 を返し、どのオブジェクトが存在するか攻撃者にわからないようにする'],
        ['データは最小限に', '必要なフィールドだけを返し、記録する。列を指定し、クライアント向けに <code>SELECT *</code> は使わない']
      ]
    },
    {
      h: '運用',
      rows: [
        ['インシデント対応のフェーズ', '準備 → 検知と分析 → 封じ込め → 根絶 → 復旧 → 非難しないポストモーテム'],
        ['まず封じ込め', '詳しい調査の前に鍵を失効させるかホストを隔離する。ログは残す'],
        ['滞留時間', '最初の悪意ある行動 → 検知。最も縮めるべき数字'],
        ['漏えいした鍵', 'すぐに失効させ、ログで使用状況を確認し、git 履歴から削除し、シークレットスキャンを追加する'],
        ['CVSS', '一般的な欠陥の深刻度（0〜10）。それだけでは優先度にならない'],
        ['トリアージ', '到達可能か？ インターネットに公開されているか？ 実際に悪用されているか（KEV / EPSS）？ そのうえで期限を決める'],
        ['SLA の例', 'P1 2 日 · P2 14 日 · P3 30 日 · P4 90 日']
      ]
    }
  ],
  project: {
    title: '小さなメモサービスを堅牢にし、それを証明する',
    intro: 'Python の標準ライブラリだけで、個人用メモアプリの小さく安全なバックエンドを作ります。ユーザー、パスワード、セッション、メモを SQLite に保存します。そのうえで、このコースの各防御が機能することを証明するチェックを書きます。すべてローカルで動き、ネットワークは不要です。',
    steps: [
      '<b>パスワードを安全に保存する。</b><code>hashlib.scrypt</code> とユーザーごとのランダムな 16 バイトのソルトで <code>hash_pw()</code> を完成させ、<code>hmac.compare_digest</code> で比較します。',
      '<b>どこでもプレースホルダーを使う。</b>すべてのクエリで <code>?</code> を使います。ユーザー名 <code>x\' OR \'1\'=\'1</code> を登録し、それがただのテキストとして保存されることを示すテストを追加します。',
      '<b>セッション。</b>ログイン時に <code>secrets.token_urlsafe(32)</code> を作成し、有効期限 30 分で保存し、期限切れや不明な ID は拒否します。',
      '<b>アクセス制御。</b><code>get_note(session, note_id)</code> はクエリで所有者を絞り込み、他人のメモには <code>None</code>（404 として表示）を返さなければなりません。2 人のユーザーでテストします。',
      '<b>出力をエンコードする。</b><code>render(note)</code> はメモのテキストを HTML エスケープしなければなりません。<code>&lt;b&gt;</code> を含むメモでテストし、タグがテキストとして表示されることを確認します。',
      '<b>入力を検証する。</b>タイトルは 1〜80 文字の印字可能文字とし、それ以外はデータベースに届く前に拒否します。',
      '<b>ログインのレート制限。</b>1 人のユーザーで 15 分間に 5 回ログインに失敗したら、その時間枠が過ぎるまで以降の試行を拒否します。',
      '<b>監査ログ。</b>ログイン、失敗、メモへのアクセスごとに、時刻、ユーザー、メモ ID を 1 行書きます。パスワードやセッション ID が決して含まれないことを確認するテストを追加します。',
      '<b>脅威モデリングをする。</b>データの流れを描き、STRIDE の各文字につき 1 つずつ脅威を挙げて採点し、高いものそれぞれを、それをカバーするテストに結びつけます。'
    ],
    starter: [
      'import hashlib, hmac, html, secrets',
      'import sqlite3, time',
      '',
      'db = sqlite3.connect(":memory:")',
      'db.executescript("""',
      'CREATE TABLE users(name TEXT PRIMARY KEY,',
      '  salt BLOB, hash BLOB);',
      'CREATE TABLE sessions(sid TEXT PRIMARY KEY,',
      '  name TEXT, expires REAL);',
      'CREATE TABLE notes(id INTEGER PRIMARY KEY,',
      '  owner TEXT, title TEXT, body TEXT);',
      '""")',
      'AUDIT = []   # (time, event, user, detail)',
      '',
      'def hash_pw(pw, salt):',
      '    # TODO: hashlib.scrypt(pw.encode(),',
      '    #   salt=salt, n=2**14, r=8, p=1)',
      '    raise NotImplementedError',
      '',
      'def register(name, pw):',
      '    salt = secrets.token_bytes(16)',
      '    db.execute(',
      '        "INSERT INTO users VALUES (?,?,?)",',
      '        (name, salt, hash_pw(pw, salt)))',
      '',
      'def login(name, pw):',
      '    # TODO: check the hash with',
      '    # hmac.compare_digest, rate-limit,',
      '    # create a session, write AUDIT',
      '    return None',
      '',
      'def get_note(sid, note_id):',
      '    # TODO: look up the session, then',
      '    # WHERE id = ? AND owner = ?',
      '    return None',
      '',
      'def render(note):',
      '    # TODO: html.escape the title and body',
      '    return note',
      '',
      '# tests: each one proves a defence',
      'def test_other_user_gets_404():',
      '    register("alice", "correct horse")',
      '    register("bob", "battery staple")',
      '    # TODO: alice adds a note, bob asks',
      '    # for it, assert the result is None'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>CSRF：</b>状態を変更するすべての呼び出しにセッションごとのトークンを追加し、一致するトークンのないリクエストを拒否します。',
      '<b>多要素認証：</b><code>hmac</code> と <code>struct</code> で TOTP を追加し（RFC 6238）、30 秒 1 ステップ分の時計のずれを許容し、使用済みのコードを拒否します。',
      '<b>シークレット：</b>起動時にサーバーのペッパーを環境変数から読み込み、見つからなければはっきりとエラーで止めます。',
      '<b>インシデント訓練：</b>監査ログに偽の攻撃（1 つの送信元からの大量のログイン失敗、その後の成功）を書き込み、最初の不審なイベントと滞留時間を見つける関数を書きます。'
    ]
  }
};
