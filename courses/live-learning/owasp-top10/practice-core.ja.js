/* OWASP Top 10 Hands-on track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples. Solutions are Python 3, standard library only. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'top10-map': {
    quiz: [
      { q: 'OWASP Top 10 とは何ですか？', o: ['Web アプリが従うべき法律', 'Web アプリで最も重大なリスクカテゴリの、啓発のためのランキング', 'アプリが安全であることを証明する完全なチェックリスト', '最も多い CVE ID 10 件の一覧'], a: 1,
        why: 'データとコミュニティ調査から作られた啓発用の文書です。個々のバグではなくリスクのカテゴリを挙げたもので、完全な基準ではありません。より深くは ASVS を使います。' },
      { q: '/orders/1043 を /orders/1044 に変えると他の顧客の注文が見えます。どのカテゴリですか？', o: ['A03 インジェクション', 'A07 認証の失敗', 'A01 アクセス制御の不備', 'A05 セキュリティ設定のミス'], a: 2,
        why: 'ユーザーは正しくログインしています（認証は機能）が、アプリはその注文が本人のものか確認していません。権限の外で操作できるのはアクセス制御の不備です。' },
      { q: 'サーバーが、ユーザーの入力した URL を内部アドレスも含めて何でもダウンロードします。どのカテゴリですか？', o: ['A10 サーバーサイドリクエストフォージェリ', 'A08 完全性の失敗', 'A06 古いコンポーネント', 'A04 安全でない設計'], a: 0,
        why: '攻撃者が、あなたのサーバーに自分の代わりのリクエストを、しばしば内部ネットワークへ送らせます。これが 2021 年版の A10、SSRF です。' },
      { q: 'チームは Top 10 を実際にどう使うべきですか？', o: ['そこに載っている問題だけを直す', '次の版が出るまで始めない', 'コンプライアンスの書類のためだけに使う', 'レビュー、テスト、研修でまずどこを見るかの地図として使う'], a: 3,
        why: '最も多く被害の大きいカテゴリを指し示します。レビューや研修の焦点を絞るのに使い、必要に応じて自分たちのリスクやより深い基準を加えます。' }
    ],
    tryit: {
      task: '<b>機能の一覧を当てはめよう。</b>予約アプリに、パスワードリセットのメール、管理者が入力した URL からロゴを取得する PDF エクスポート、検索ボックスがあります。各機能を最も当てはまる Top 10（2021）のカテゴリに対応させる dict を書き、表示してください。',
      hint: '何が起こりうるかを考えます：弱いリセット用トークンは本人確認の問題、サーバーから URL を取得するのはあるカテゴリの典型、検索ボックスはクエリ言語に届きがちです。',
      solution: [
        'FEATURES = {',
        '    "password reset e-mail": "A07 Identification and Authentication Failures",',
        '    "PDF export fetches logo URL": "A10 Server-Side Request Forgery",',
        '    "search box": "A03 Injection",',
        '}',
        'for feature, cat in FEATURES.items():',
        '    print(f"{feature:30} -> {cat}")'
      ].join('\n'),
      lang: 'python'
    }
  },
  'sql-injection': {
    quiz: [
      { q: 'クエリは "... WHERE name = \'" + name + "\'" で組み立てられています。ユーザーが x\' OR \'1\'=\'1 と入力すると何が起きますか？', o: ['データベースが構文エラーとして拒否する', '条件がすべての行で真になり、全行が返る', 'x という名前の行だけが返る', '引用符が自動で取り除かれる'], a: 1,
        why: '入力の最初の引用符が文字列リテラルを閉じ、OR \'1\'=\'1\' は常に真になります。レッスンでは 3 行中 3 行が返りました。' },
      { q: 'プレースホルダー（?）が SQL インジェクションを防ぐのはなぜですか？', o: ['人よりも丁寧に引用符をエスケープするから', '値を暗号化するから', 'クエリが先に解析され、値は後でバインドされるので、値が SQL になることはないから', '値を英数字に制限するから'], a: 2,
        why: 'パラメーター化クエリでは、値が届く前に構造が決まっています。どんな文字を含んでいても、値は常にデータとして扱われます。' },
      { q: '並べ替えの列が URL から来ます（?sort=price）。安全な方法はどれですか？', o: ['既知の列名の許可リストに対応させる', '列名に ? プレースホルダーを使う', 'バックスラッシュでエスケープする', '二重引用符で囲む'], a: 0,
        why: 'プレースホルダーがバインドするのは値で、テーブル名や列名のような識別子ではありません。決まった一覧の名前だけを受け付け、それ以外は拒否します。' },
      { q: 'それでもインジェクションがすり抜けたとき、被害を抑える追加の対策はどれですか？', o: ['テーブル名を長くする', 'エラーメッセージを隠すだけ', 'データを JSON 列に保存する', 'アプリに必要な権限だけを持つデータベースユーザー'], a: 3,
        why: '最小権限なら、注入されたクエリでもテーブルを削除したり無関係なデータを読んだりできません。エラーを隠すのは少しは役立ちますが、攻撃者はブラインドでデータを抜き出せます。' }
    ],
    tryit: {
      task: '<b>検索を直そう。</b>find_bad(name) を sqlite3 のプレースホルダーを使った安全な関数に書き直し、x\' OR \'1\'=\'1 では 0 行、aiko では 1 行が返ることを示してください。',
      hint: 'SQL の文字列は ? で固定し、値はタプルで渡します：db.execute(sql, (name,))。',
      solution: [
        'import sqlite3',
        'db = sqlite3.connect(":memory:")',
        'db.execute("CREATE TABLE users (name TEXT, email TEXT)")',
        'db.executemany("INSERT INTO users VALUES (?, ?)", [',
        '    ("aiko", "aiko@example.test"), ("ben", "ben@example.test"), ("chen", "chen@example.test")])',
        '',
        'def find(name):',
        '    return db.execute("SELECT email FROM users WHERE name = ?", (name,)).fetchall()',
        '',
        'print(len(find("x\' OR \'1\'=\'1")))   # 0',
        'print(len(find("aiko")))             # 1'
      ].join('\n'),
      lang: 'python'
    }
  },
  'broken-access': {
    quiz: [
      { q: 'ミカはログイン中に、レンの請求書 /invoices/1044 を開きました。サーバーはそれを返します。何が足りませんでしたか？', o: ['認証', 'サーバー側での認可（所有者）の確認', 'HTTPS', 'CAPTCHA'], a: 1,
        why: 'ミカは自分が誰かを証明しました。サーバーは、彼女が請求書 1044 を見てよいかを確認しませんでした。これが IDOR：所有者の確認なしに ID でアクセスできることです。' },
      { q: 'チームは他のユーザーの請求書の「表示」リンクを隠しました。それで十分ですか？', o: ['はい、見えないものはクリックできない', 'はい、ページが HTTPS も使っていれば', 'モバイルアプリの場合だけ', 'いいえ：誰でもリクエストを直接送れるので、サーバーが確認しなければならない'], a: 3,
        why: '画面はセキュリティの境界ではありません。curl のようなツールはどんなリクエストでも送れます。すべてのリクエストをサーバーで確認しなければなりません。' },
      { q: '請求書の ID をランダムな UUID に変えました。どんな効果がありますか？', o: ['推測は難しくなるが、サーバーには引き続き所有者の確認が必要', 'IDOR は完全に直る', 'HTTPS が壊れる', 'ログインが不要になる'], a: 0,
        why: 'ランダムな ID は層を 1 つ加えますが、リンク、ログ、メールから漏れます。認可の確認の代わりには決してなりません。' },
      { q: 'アクセス制御の不備を最もよく見つけるテストはどれですか？', o: ['請求書ページの負荷テスト', '2 つのブラウザでページを確認する', 'ユーザー A でログインし、ユーザー B のレコードを要求して 403 を期待する', '古いライブラリのスキャン'], a: 2,
        why: 'アクセス制御のバグはロジックのバグで、スキャナーは見逃しがちです。ID を受け取るすべてのルートで 2 ユーザーのテストを行えば、直接見つけられます。' }
    ],
    tryit: {
      task: '<b>確認を加えよう。</b>INVOICES = {1043: ("mika", 12800), 1044: ("ren", 56000)} に対して、ユーザーが所有者でなければ PermissionError を送出する get_invoice(user, inv_id) を書いてください。mika は 1043 を取得でき、1044 は拒否されることを示します。',
      hint: 'まずレコードを読み込み、所有者とユーザーを比べ、既定は拒否にします。',
      solution: [
        'INVOICES = {1043: ("mika", 12800), 1044: ("ren", 56000)}',
        '',
        'def get_invoice(user, inv_id):',
        '    owner, amount = INVOICES[inv_id]',
        '    if owner != user:',
        '        raise PermissionError("403")',
        '    return owner, amount',
        '',
        'print(get_invoice("mika", 1043))   # (\'mika\', 12800)',
        'try:',
        '    get_invoice("mika", 1044)',
        'except PermissionError as e:',
        '    print("refused", e)            # refused 403'
      ].join('\n'),
      lang: 'python'
    }
  },
  'xss': {
    quiz: [
      { q: 'スクリプトタグを含むコメントが保存され、すべての訪問者に表示されます。これはどの種類の XSS ですか？', o: ['反射型 XSS', 'DOM ベースの XSS', 'SQL インジェクション', '格納型 XSS'], a: 3,
        why: 'ペイロードはサーバーに保存され、後からページを見た全員の環境で実行されます。反射型 XSS は 1 つのリクエストからすぐに返ってくるものです。' },
      { q: 'html.escape は &lt;script&gt; をどう変えますか？', o: ['&amp;lt;script&amp;gt; に変え、ブラウザは文字として表示する', 'タグを削除する', '暗号化する', 'ページの末尾に移動する'], a: 0,
        why: 'エスケープは特殊文字を文字参照に置き換えます。ブラウザはそれをマークアップとして扱わず、文字として表示します。' },
      { q: 'エスケープを入力時ではなく出力時に行うのはなぜですか？', o: ['入力時のエスケープは遅いから', 'データベースは < の文字を保存できないから', '正しいエスケープは、文字列を表示する場所（HTML、属性、JavaScript、URL）で決まるから', 'ブラウザはエスケープされた入力を無視するから'], a: 2,
        why: '1 つの値が複数の文脈に現れることがあり、文脈ごとにルールが違います。出力する場所でエスケープすれば、その場所に合ったルールを使えます。' },
      { q: 'セッション Cookie は HttpOnly です。XSS 攻撃にとって何が変わりますか？', o: ['XSS はもう起こらない', 'スクリプトは Cookie を読めないが、ページ内でユーザーとして操作はできる', 'Cookie が暗号化される', 'ページの読み込みが速くなる'], a: 1,
        why: 'HttpOnly は document.cookie から Cookie を守り、盗難を抑えます。注入されたスクリプトは動き続け、ユーザーとしてリクエストを送れるので、エスケープは引き続き必要です。' }
    ],
    tryit: {
      task: '<b>安全に表示しよう。</b>文字列を HTML 用にエスケープして "&lt;p&gt;…&lt;/p&gt;" を返す render_comment(text) を書いてください。&lt;img src=x onerror=alert(1)&gt; と Tom &amp; Jerry でテストします。',
      hint: 'html.escape は &amp;、&lt;、&gt;、引用符を扱います。囲むのはエスケープ後の文字列で、元の文字列ではありません。',
      solution: [
        'import html',
        '',
        'def render_comment(text):',
        '    return "<p>" + html.escape(text) + "</p>"',
        '',
        'print(render_comment("<img src=x onerror=alert(1)>"))',
        '# <p>&lt;img src=x onerror=alert(1)&gt;</p>',
        'print(render_comment("Tom & Jerry"))',
        '# <p>Tom &amp; Jerry</p>'
      ].join('\n'),
      lang: 'python'
    }
  }
});
