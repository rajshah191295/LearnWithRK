/* OWASP Top 10 Hands-on track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies, packages and figures are fictional examples. Solutions are Python 3, standard library only. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'password-storage': {
    quiz: [
      { q: '漏れたテーブルで、2 人のユーザーの MD5 ハッシュが同じです。攻撃者には何が分かりますか？', o: ['何も分からない、ハッシュはランダムだから', '2 人のパスワードが同じ', '同じ日に登録した', 'ハッシュが壊れていて使えない'], a: 1,
        why: 'ソルトがなければ、同じパスワードは常に同じハッシュになります。1 つ解けば両方解け、よくあるパスワードは照合で見つかります。' },
      { q: 'ユーザーごとのソルトは何を防ぎますか？', o: ['事前計算したハッシュ表と、同じパスワードのユーザーの見分け', '遅いログインページ', '特定の 1 つのハッシュを素早く推測されること', 'フィッシング'], a: 0,
        why: 'ソルトはすべてのハッシュを一意にするので、事前計算した表は役に立ちません。1 つのハッシュへの推測を遅くはしません。それは低速アルゴリズムの役目です。' },
      { q: 'レッスンの例の速度では、10 億回の推測は高速ハッシュで 0.1 秒です。低速ハッシュ（1 秒に 10,000 回）では約…', o: ['1 秒', '10 分', '27.8 時間', '3 年'], a: 2,
        why: '1,000,000,000 ÷ 10,000 = 100,000 秒、100,000 ÷ 3,600 ≈ 27.8 時間。コスト設定を上げると、攻撃者の作業は何倍にも増えます。' },
      { q: '現在、パスワードの保存に最も良い選択はどれですか？', o: ['ソルトなしの SHA-256', '設定ファイルに鍵を置いた AES 暗号化', 'base64 エンコード', '定評あるライブラリの Argon2id（または scrypt、bcrypt、PBKDF2）'], a: 3,
        why: 'パスワードハッシュのアルゴリズムはソルト付きで、わざと遅く作られています。暗号化は鍵があれば誰でも元に戻せ、base64 はそもそも保護ではありません。' }
    ],
    tryit: {
      task: '<b>ハッシュと検証。</b>hashlib.scrypt（n=2**14, r=8, p=1）と os.urandom(16) のソルトを使い、(salt, hash) を返す make(pw) と verify(pw, stored) を書いてください。同じパスワードの 2 人が違うハッシュになることを示します。',
      hint: 'make() の中で新しいソルトを作ります。verify() では保存したソルトで計算し直し、hmac.compare_digest を使います。',
      solution: [
        'import hashlib, hmac, os',
        '',
        'def _h(pw, salt):',
        '    return hashlib.scrypt(pw.encode(), salt=salt, n=2**14, r=8, p=1)',
        '',
        'def make(pw):',
        '    salt = os.urandom(16)',
        '    return salt, _h(pw, salt)',
        '',
        'def verify(pw, stored):',
        '    salt, h = stored',
        '    return hmac.compare_digest(_h(pw, salt), h)',
        '',
        'mika, ren = make("sakura2024"), make("sakura2024")',
        'print(mika[1] != ren[1])               # True: different hashes',
        'print(verify("sakura2024", mika))      # True',
        'print(verify("sakura2025", mika))      # False'
      ].join('\n'),
      lang: 'python'
    }
  },
  'auth-failures': {
    quiz: [
      { q: '攻撃者が漏れたメールとパスワードの組 1,000 件を 1 回ずつ試します。5 回失敗のロックアウトが役に立たないのはなぜですか？', o: ['各アカウントが 1 回しか試されず、どれも 5 回の失敗に届かないから', 'ロックアウトはモバイルでしか効かないから', '攻撃者が HTTPS を使うから', '漏れたパスワードは必ず正しいから'], a: 0,
        why: 'クレデンシャルスタッフィングは試行を多くのアカウントに分散させます。レッスンでは 1,000 件中 7 件がログインし、ロックは 0 件でした。' },
      { q: '漏れた正しいパスワード 7 件が、7 件のアカウント乗っ取りになるのを止めるものは？', o: ['より長いセッションタイムアウト', '多要素認証', '新規ユーザーだけへの強いパスワードポリシー', 'ログインページを隠す'], a: 1,
        why: 'MFA は攻撃者が持っていないものを求めます。正しいパスワードだけではもう足りません。' },
      { q: 'ログインでは、どちらの場合も「ID またはパスワードが違います」と表示すべきなのはなぜですか？', o: ['短いから', 'HTTP で決められているから', '別々のメッセージだと、どのアカウントが存在するかが分かってしまう（ユーザー列挙）から', 'MFA が不要になるから'], a: 2,
        why: '「そのユーザーはいません」と「パスワードが違います」が違えば、攻撃者は狙うべき有効なアカウントの一覧を作れます。登録やリセットの画面も同じです。' },
      { q: 'ログイン成功後、セッション ID はどうすべきですか？', o: ['カートが消えないよう、そのまま使う', 'URL に入れる', '短くする', '新しいものを発行し、古いものを破棄する'], a: 3,
        why: '新しい ID は、攻撃者がログイン前に既知の ID を仕込んでログイン後に使うセッション固定を防ぎます。カートのデータは新しいセッションにコピーできます。' }
    ],
    tryit: {
      task: '<b>ロックの数を数えよう。</b>レッスンのルール（15 分間に 5 回失敗でロック）をシミュレーションします。攻撃 A は 1,000 個の別々のアカウントを 1 回ずつ、攻撃 B は 1 つのアカウントに 20 個のパスワードを試します。それぞれの攻撃で起きるロックの数を表示してください。',
      hint: 'ユーザーごとの失敗時刻を dict に記録し、時間枠内に 5 回あればロックします。正解とした試行以外はすべて失敗です。',
      solution: [
        'MAX_FAILS, WINDOW = 5, 15 * 60',
        'fails, locked = {}, set()',
        '',
        'def try_login(user, ok, now):',
        '    recent = [t for t in fails.get(user, []) if now - t < WINDOW]',
        '    if len(recent) >= MAX_FAILS:',
        '        locked.add(user); return "locked"',
        '    if ok: return "in"',
        '    fails[user] = recent + [now]; return "wrong"',
        '',
        'for i in range(1000):                 # attack A: stuffing',
        '    try_login(f"user{i}", ok=(i % 143 == 0 and i > 0), now=i)',
        'print("A locks:", len(locked))         # 0',
        'locked.clear()',
        'for i in range(20):                   # attack B: brute force',
        '    try_login("mika", ok=False, now=i)',
        'print("B locks:", len(locked))         # 1'
      ].join('\n'),
      lang: 'python'
    }
  },
  'misconfig': {
    quiz: [
      { q: '本番で DEBUG = True が危険なのはなぜですか？', o: ['サイトが遅くなるだけ', 'HTTPS が無効になる', 'エラーページにスタックトレース、パス、設定、ときには秘密情報が表示される', 'ログが止まる'], a: 2,
        why: 'デバッグページは開発者向けで、内部を明かします。攻撃者はそれを読むためにわざとエラーを起こします。' },
      { q: 'サイトに HTTPS だけを使うようブラウザに伝えるヘッダーはどれですか？', o: ['Strict-Transport-Security', 'X-Content-Type-Options', 'Cache-Control', 'Content-Type'], a: 0,
        why: 'HSTS は一定期間、ブラウザにそのサイトへの平文 HTTP を拒否させ、格下げ攻撃を防ぎます。' },
      { q: 'バックアップ用バケットが「ちょっとテストするため」に公開されました。長期的に最も良い対策は？', o: ['推測しにくい名前に変える', '古いバックアップを年に一度削除する', '開発者に注意するよう頼む', '非公開にし、CI でバケットの設定を自動で確認する'], a: 3,
        why: '推測しにくい名前も漏れます。設定は、コードで定義してデプロイごとに確認しない限り、ずれていきます。' },
      { q: 'レッスンの監査で、強化前に 6 項目中いくつが不合格でしたか？', o: ['6', '5', '3', '1'], a: 1,
        why: 'デバッグモード、初期パスワード、ディレクトリ一覧、公開バケット、ヘッダーの欠如が不合格でした。最初から正しかったのは HTTPS へのリダイレクトだけです。' }
    ],
    tryit: {
      task: '<b>監査を書こう。</b>レッスンのような CONFIG の dict に対し、デバッグモード、管理者の初期パスワード、公開バケット、Strict-Transport-Security ヘッダーの欠如を問題として一覧で返す audit(c) を書いてください。強化の前後で実行します。',
      hint: 'ルールごとに if を 1 つ書き、短いメッセージを追加します。強化した設定では空のリストが返るはずです。',
      solution: [
        'def audit(c):',
        '    issues = []',
        '    if c["DEBUG"]: issues.append("debug on")',
        '    if c["ADMIN_PASSWORD"] in {"admin", "password", ""}: issues.append("default password")',
        '    if c["BUCKET_ACL"] != "private": issues.append("public bucket")',
        '    if "Strict-Transport-Security" not in c["HEADERS"]: issues.append("no HSTS")',
        '    return issues',
        '',
        'before = {"DEBUG": True, "ADMIN_PASSWORD": "admin", "BUCKET_ACL": "public-read", "HEADERS": {}}',
        'after = {"DEBUG": False, "ADMIN_PASSWORD": "from-secret-store", "BUCKET_ACL": "private",',
        '         "HEADERS": {"Strict-Transport-Security": "max-age=31536000"}}',
        'print(audit(before))   # 4 issues',
        'print(audit(after))    # []'
      ].join('\n'),
      lang: 'python'
    }
  },
  'vulnerable-components': {
    quiz: [
      { q: '推移的依存とは何ですか？', o: ['手作業でインストールしたパッケージ', '保守されなくなったパッケージ', '依存先が取り込み、選ばずに出荷しているパッケージ', '開発時だけのツール'], a: 2,
        why: 'urlparse-lite は httpkit 経由で入ってきました。そのコードはアプリの中で動くので、その脆弱性はあなたのものです。' },
      { q: 'バージョンを文字列ではなく数値で比べるのはなぜですか？', o: ['文字列だと "9.10.0" が "9.9.0" より前に並び、間違った答えになるから', '文字列の比較は遅いから', 'バージョン番号は秘密だから', '勧告は数値しか使わないから'], a: 0,
        why: '文字列の比較は 1 文字ずつ行うので、10 が 9 より小さく見えます。ドットで分けて整数で比べます（またはバージョン用ライブラリを使います）。' },
      { q: 'ロックファイルは何を加えますか？', o: ['依存関係を暗号化する', '使っていないパッケージを削除する', 'すべてを自動で更新する', '正確なバージョン（多くはハッシュ付き）。テストしたビルドがそのままデプロイされる'], a: 3,
        why: '固定しないと、新しいビルドがスキャンやテストをしたものとは違うバージョンを取り込むことがあります。' },
      { q: 'レッスンで、更新前に勧告に該当したのは 6 つのコンポーネントのうちいくつですか？', o: ['0', '2', '4', '6'], a: 1,
        why: 'imgtool 9.4.1（9.5.0 で修正、critical）と urlparse-lite 0.9.1（1.0.0 で修正、high）。更新後は 0 件でした。' }
    ],
    tryit: {
      task: '<b>勧告と照合しよう。</b>インストール済みのバージョンが修正版より古いパッケージを返す vulnerable(installed, advisories) を書いてください。9.10.0 が 9.5.0 より新しいと判定されるテストも含めます。',
      hint: '"9.10.0" をタプル (9, 10, 0) に変えます。タプルは要素ごとに比較されます。',
      solution: [
        'def ver(v):',
        '    return tuple(int(x) for x in v.split("."))',
        '',
        'def vulnerable(installed, advisories):',
        '    return [(p, have, fixed) for p, fixed in advisories',
        '            if (have := installed.get(p)) and ver(have) < ver(fixed)]',
        '',
        'installed = {"imgtool": "9.10.0", "urlparse-lite": "0.9.1", "yamlish": "5.3.0"}',
        'advisories = [("imgtool", "9.5.0"), ("urlparse-lite", "1.0.0")]',
        'print(vulnerable(installed, advisories))',
        '# [(\'urlparse-lite\', \'0.9.1\', \'1.0.0\')]  9.10.0 is already fixed'
      ].join('\n'),
      lang: 'python'
    }
  }
});
