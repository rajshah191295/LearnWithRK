/* OWASP Top 10 Hands-on track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '2021 年版リストを 1 行ずつ',
      rows: [
        ['A01 アクセス制御の不備', 'ユーザーが権限外のデータや操作に届く。サーバーで所有者を確認し、既定は拒否'],
        ['A02 暗号化の失敗', 'データの保護が弱い・ない。HTTPS、ソルト付き低速パスワードハッシュ、鍵はコードの外'],
        ['A03 インジェクション', '入力が命令（SQL、シェル、HTML）を変える。プレースホルダー、出力時のエスケープ、許可リスト'],
        ['A04 安全でない設計', 'ルールの欠落。脅威モデル、悪用ケース、サーバー側の上限'],
        ['A05 セキュリティ設定のミス', 'デバッグ有効、初期パスワード、公開ストレージ。強化した設定をコードで管理し CI で確認'],
        ['A06 脆弱で古いコンポーネント', 'ライブラリの既知の穴。SBOM、スキャン、ロックファイル、定期的な更新'],
        ['A07 識別と認証の失敗', '弱いログインとセッション。MFA、レート制限、漏えいパスワードの確認、新しいセッション ID'],
        ['A08 ソフトウェアとデータの完全性の失敗', '検証されていないデータやコード。署名、HMAC、ユーザーのデータに pickle を使わない'],
        ['A09 セキュリティログとモニタリングの失敗', '攻撃に気づかない。セキュリティイベントを記録し、アラートを出し、人に届ける'],
        ['A10 サーバーサイドリクエストフォージェリ', 'サーバーが攻撃者の URL を取得する。ホストを許可リストで絞り、内部 IP を拒否し、外向き通信を制限']
      ]
    },
    {
      h: 'Python での安全なパターン',
      rows: [
        ['SQL', 'db.execute("... WHERE name = ?", (name,))'],
        ['HTML の出力', 'html.escape(text)、または自動エスケープ付きのテンプレートエンジン'],
        ['Shell', 'subprocess.run(["convert", path, out])。ユーザー入力で shell=True は使わない'],
        ['Passwords', 'hashlib.scrypt(pw, salt=os.urandom(16), n=2**14, r=8, p=1)、または Argon2id のライブラリ'],
        ['秘密の比較', 'hmac.compare_digest(a, b)'],
        ['データへの署名', 'hmac.new(KEY, body, hashlib.sha256).hexdigest()'],
        ['ランダムなトークン', 'secrets.token_urlsafe(32)。random.random() は使わない'],
        ['内部 IP の確認', 'ipaddress.ip_address(ip).is_private / is_loopback / is_link_local']
      ]
    },
    {
      h: 'セキュリティヘッダーと Cookie',
      rows: [
        ['Strict-Transport-Security', 'max-age=31536000; includeSubDomains：HTTPS のみ'],
        ['Content-Security-Policy', 'script-src \'self\'; frame-ancestors \'none\'：スクリプトとフレーム埋め込みを制限'],
        ['X-Content-Type-Options', 'nosniff：コンテンツタイプを推測させない'],
        ['Set-Cookie のフラグ', 'Secure; HttpOnly; SameSite=Lax (or Strict)'],
        ['エラーページ', 'ユーザーには汎用のメッセージ、詳細は社内のログだけに']
      ]
    },
    {
      h: 'どんな機能にも使えるレビューの質問',
      rows: [
        ['誰がこれをしてよい？', 'すべてのルートで、所有者やロールをサーバーで確認しているか？'],
        ['入力はどこへ行く？', 'SQL、HTML、シェル、URL の取得、ファイルパス？ それぞれ安全な API を使う'],
        ['悪用されたら？', '負の数、繰り返し、並行リクエスト、手順の飛ばし'],
        ['何を記録する？', '誰が、何を、いつ、どこからのセキュリティイベント。秘密情報は記録しない'],
        ['何に依存している？', '新しいライブラリを SBOM とスキャンに入れ、バージョンを固定']
      ]
    },
    {
      h: '実務のプロセス',
      rows: [
        ['Triage', '深刻度（影響 × 可能性、尺度として CVSS）、次に文脈。リリースを止める項目を合意'],
        ['Fix', '1 件だけでなくパターンを直す。再発しないよう SAST のルールを追加'],
        ['再診断', '承認の前に診断者が修正を確認'],
        ['Incident', '宣言、封じ込め、ログ保全、証拠で範囲確定、修正、通知、ブレームレスなレビュー'],
        ['Japan', '攻撃による漏えい：個人情報保護委員会に報告し本人に通知（公式ガイダンスを確認）'],
        ['Pipeline', 'シークレットスキャン、SAST、依存関係スキャン、DAST。ブロックは critical と high だけ']
      ]
    }
  ],
  project: {
    title: '小さなショップを壊して直す',
    intro: '素の Python（sqlite3、Web フレームワークなし）で書かれた、わざと安全でないミニショップを使います。レッスンと同じように攻撃し、穴を 1 つずつ直して、テストで修正を証明します。最後に、診断者が書くような短い指摘の報告書をまとめます。',
    steps: [
      '<b>スターターを実行する。</b>4 つの関数と末尾のテストを読みます。「attack」の行は、今攻撃者に何ができるかを示しています。',
      '<b>インジェクション（A03）。</b>search() にプレースホルダーを使わせます。攻撃の検索は 0 行を返し、通常の検索は引き続き動くこと。',
      '<b>アクセス制御（A01）。</b>get_order(user, order_id) が他人の注文を拒否する（PermissionError を送出する）ようにします。',
      '<b>パスワード（A02）。</b>register() と login() の MD5 ハッシュを、ソルト付きの scrypt ハッシュと hmac.compare_digest に置き換えます。',
      '<b>設計（A04）。</b>checkout() で 1〜10 以外の数量を拒否し、合計が 0 未満にならないようにします。',
      '<b>ログ（A09）。</b>ログイン失敗をすべて、時刻、ユーザー、結果を含む JSON 1 行で記録し、パスワードは決して記録しません。1 人のユーザーで 5 回失敗したらアラートを表示します。',
      '<b>報告。</b>短い表を書きます：指摘、OWASP のカテゴリ、深刻度、修正、それを証明するテスト。'
    ],
    starter: [
      'import sqlite3, hashlib, json, time',
      '# Tiny Shop · deliberately unsafe · people and data are fictional',
      'db = sqlite3.connect(":memory:")',
      'db.executescript("""',
      'CREATE TABLE users (name TEXT PRIMARY KEY, pw TEXT);',
      'CREATE TABLE products (sku TEXT, title TEXT, price INT);',
      'CREATE TABLE orders (id INT, owner TEXT, total INT);',
      'INSERT INTO products VALUES (\'T-100\', \'Concert ticket\', 3000), (\'T-200\', \'Parking pass\', 1500);',
      'INSERT INTO orders VALUES (1043, \'mika\', 3000), (1044, \'ren\', 4500);',
      '""")',
      'PRICES = {"T-100": 3000, "T-200": 1500}',
      '',
      'def register(name, pw):',
      '    db.execute("INSERT INTO users VALUES (?, ?)", (name, hashlib.md5(pw.encode()).hexdigest()))',
      '',
      'def login(name, pw):',
      '    row = db.execute("SELECT pw FROM users WHERE name = ?", (name,)).fetchone()',
      '    return bool(row) and row[0] == hashlib.md5(pw.encode()).hexdigest()',
      '',
      'def search(term):',
      '    return db.execute("SELECT title FROM products WHERE title LIKE \'%" + term + "%\'").fetchall()',
      '',
      'def get_order(user, order_id):',
      '    return db.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone()',
      '',
      'def checkout(cart):',
      '    return sum(PRICES[sku] * qty for sku, qty in cart)',
      '',
      'register("mika", "sakura2024")',
      'print(login("mika", "sakura2024"))                       # True',
      'print(search("ticket"))                                  # 1 product',
      'print(search("x\' UNION SELECT name || pw FROM users --"))  # attack: leaks users',
      'print(get_order("mika", 1044))                           # attack: Ren\'s order',
      'print(checkout([("T-100", 1), ("T-200", -3)]))           # attack: -1500'
    ].join('\n'),
    done: [
      'search() への UNION 攻撃がユーザーのデータを返さず、search("ticket") は引き続き 1 件の商品を見つける',
      'get_order("mika", 1044) は PermissionError を送出し、get_order("mika", 1043) は動く',
      'users テーブルにはソルトと低速ハッシュが入り、同じパスワードの 2 人でも値が違う',
      'checkout() は −3 を拒否し、T-100 × 1 + T-200 × 2 で 6000 を返す',
      'ログイン失敗はパスワードなしの JSON で記録され、5 回目の失敗でアラートが表示される',
      '指摘の表に、カテゴリ、深刻度、修正、テスト付きで 5 件の指摘がある'
    ],
    stretch: [
      'アトミックな UPDATE … WHERE used = 0 で 1 回限りのクーポンを加え、2 回使っても割引が 1 回だけであることを示す。',
      'fetch_logo(url) 機能を加え、許可リストと ipaddress のチェックで SSRF から守る。',
      'セッション Cookie に HMAC で署名し、ロールの書き換えが検出されることを示す。'
    ]
  }
};
