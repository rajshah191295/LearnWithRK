/* OWASP Top 10 Hands-on track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies, hosts and figures are fictional examples. Solutions are Python 3, standard library only. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ssrf': {
    quiz: [
      { q: 'クラウドで http://169.254.169.254/ が SSRF の定番の標的なのはなぜですか？', o: ['クラウドのメタデータサービスで、一時的な認証情報を返すことがあるから', 'データベースの標準ポートだから', 'ロードバランサーのアドレスだから', '必ず管理画面が置かれているから'], a: 0,
        why: 'メタデータサービスはサーバーに設定とロールの認証情報を渡します。SSRF で攻撃者がそれを読み取り、クラウドアカウントを使えてしまいます。' },
      { q: '「URL から画像を取得」機能で最も強いチェックはどれですか？', o: ['「localhost」という語を含む URL を拒否する', '決まったホストへの https だけを許し、名前解決後に内部 IP を拒否する', '.png で終わる URL なら何でも許す', 'URL の長さを制限する'], a: 1,
        why: '拒否リストやファイル拡張子は簡単に回避されます。許可リストと DNS 解決後の IP チェックなら、想定外のものはすべて拒否されます。' },
      { q: 'URL はチェックを通りましたが、サーバーが 10.0.0.5 へのリダイレクトをたどりました。何が問題でしたか？', o: ['問題なし、リダイレクトは安全', '許可リストが短すぎた', '新しい宛先を確認せずにリダイレクトをたどった', 'HTTPS を使っていなかった'], a: 2,
        why: 'リダイレクトのたびに、新しいホストへの新しいリクエストになります。リダイレクトをオフにするか、毎回同じチェックを行います。' },
      { q: 'コードのチェックが失敗しても SSRF を抑えるネットワーク上の対策はどれですか？', o: ['より大きなサーバー', 'より長いセッションタイムアウト', 'ログを無効にする', '既知の宛先だけを許す外向き通信のファイアウォール'], a: 3,
        why: 'サーバーがパートナーホストにしか届かなければ、内部やメタデータのアドレスへの偽のリクエストはネットワーク層で失敗します。' }
    ],
    tryit: {
      task: '<b>URL を確認しよう。</b>ipaddress モジュールで is_internal(ip_text) を書き、169.254.169.254、127.0.0.1、10.0.0.5、93.184.216.34 に対して実行してください。取得処理が拒否すべきものを表示します。',
      hint: 'ipaddress.ip_address(text) には is_private、is_loopback、is_link_local があります。',
      solution: [
        'import ipaddress',
        '',
        'def is_internal(ip_text):',
        '    ip = ipaddress.ip_address(ip_text)',
        '    return ip.is_private or ip.is_loopback or ip.is_link_local',
        '',
        'for ip in ["169.254.169.254", "127.0.0.1", "10.0.0.5", "93.184.216.34"]:',
        '    print(ip, "refuse" if is_internal(ip) else "ok")',
        '# the first three: refuse; the last: ok'
      ].join('\n'),
      lang: 'python'
    }
  },
  'integrity-failures': {
    quiz: [
      { q: 'Cookie に "role": "member" を含む base64 エンコードの JSON が入っています。ユーザーが "admin" に変えるのを何が止めますか？', o: ['base64 エンコード', '何も止めない。サーバーが（例：HMAC で）署名し、タグを確認しない限り', 'HTTPS', 'Cookie を HttpOnly にする'], a: 1,
        why: 'エンコードは保護ではありません。誰でもデコードし、編集し、エンコードし直せます。変更を検出できるのは、サーバー側の秘密で作ったタグだけです。' },
      { q: 'ユーザーのデータに pickle.loads を使うのが危険なのはなぜですか？', o: ['遅いから', 'JSON を読めないから', 'データ型が失われるから', 'unpickle はデータが指定する関数を呼べるので、コードを実行できてしまうから'], a: 3,
        why: '細工した pickle は、読み込み中に Python に os.system などを呼ばせられます。JSON のようなデータ専用の形式を使い、内容を検証しましょう。' },
      { q: 'プラグイン更新の SHA-256 が公開値と一致しません。インストーラーはどうすべきですか？', o: ['インストールを拒否する', 'インストールして警告をログに残す', '続けるかどうかユーザーに尋ねる', '一致するまで再試行し、最後にダウンロードしたものを入れる'], a: 0,
        why: '不一致は、ファイルが配布元のリリースとは違うことを意味します。インストールすれば、すべてのサイトで攻撃者のコードが動くおそれがあります。' },
      { q: 'ビルドパイプライン自体を守る取り組みはどれですか？', o: ['どの開発者でもレビューなしで CI ファイルを編集できるようにする', 'ツールを curl | sh でダウンロードする', 'レビュー済みのマージ、クリーンなビルド環境、署名付き成果物', 'デプロイ用パスワードを 1 つ、チーム間で共有する'], a: 2,
        why: '1 つの変更がすべてのリリースに届くので、攻撃者はパイプラインを狙います。レビュー、隔離、署名が、その連鎖の信頼を保ちます。' }
    ],
    tryit: {
      task: '<b>Cookie に署名しよう。</b>レッスンと同じく hmac と SHA-256 で sign(data) と load(body, sig) を書いてください。書き換えた本文では ValueError になり、元の本文は読み込めることを示します。',
      hint: 'json.dumps(..., sort_keys=True) でシリアライズし、hmac.new(KEY, body, hashlib.sha256).hexdigest() を計算し、hmac.compare_digest で比べます。',
      solution: [
        'import hmac, hashlib, json',
        'KEY = b"from-the-secret-store"',
        '',
        'def sign(data):',
        '    body = json.dumps(data, sort_keys=True).encode()',
        '    return body, hmac.new(KEY, body, hashlib.sha256).hexdigest()',
        '',
        'def load(body, sig):',
        '    good = hmac.new(KEY, body, hashlib.sha256).hexdigest()',
        '    if not hmac.compare_digest(good, sig):',
        '        raise ValueError("tampered")',
        '    return json.loads(body)',
        '',
        'body, sig = sign({"user": "mika", "role": "member"})',
        'print(load(body, sig))',
        'try:',
        '    load(body.replace(b"member", b"admin"), sig)',
        'except ValueError as e:',
        '    print(e)   # tampered'
      ].join('\n'),
      lang: 'python'
    }
  },
  'logging-monitoring': {
    quiz: [
      { q: 'ログの 1 行に決して入れてはいけないものはどれですか？', o: ['ユーザー ID', 'クライアントの IP アドレス', 'イベントの種類', 'ユーザーが入力したパスワード'], a: 3,
        why: 'ログは多くの人が読み、長く保管されます。パスワード、セッショントークン、カード番号は入れてはいけません。' },
      { q: 'レッスンのデータで、しきい値を 5 分あたり 40 とすると、アラートが出る時間帯はいくつですか？', o: ['4', '1', '6', '12'], a: 0,
        why: ':30、:35、:40、:45 の時間帯のログイン失敗は 48、130、142、96 件で、すべて 40 以上、合計 416 件でした。' },
      { q: '夜は誰も開かないダッシュボードにアラートが表示されています。何が足りませんか？', o: ['もっと良いグラフ', '手順書付きで当番の担当者に届けること', 'もっと高いしきい値', 'ログの項目を増やすこと'], a: 1,
        why: 'モニタリングは人が動いて初めて機能します。アラートには担当者、その人に届く手段、最初の手順を書いた手順書が必要です。' },
      { q: 'ログを集中管理された追記のみの保管場所に置くのはなぜですか？', o: ['ローカルディスクより安いから', '顧客がログを読めるようにするため', '1 台のサーバーに侵入した者が証拠を消せないようにするため', 'アラートが不要になるから'], a: 2,
        why: '攻撃者は痕跡を消そうとします。サーバーの外に送られ、編集から守られたログが、調査のための証拠を残します。' }
    ],
    tryit: {
      task: '<b>攻撃を見つけよう。</b>レッスンの FAILS_PER_5MIN の一覧としきい値 40 から、各アラート時間帯の時刻（00:30 の形式）と、その時間帯のログイン失敗の合計を表示してください。',
      hint: '時間帯 i は 5 × i 分に始まります。enumerate と :02d 付きの f 文字列を使います。',
      solution: [
        'FAILS_PER_5MIN = [4, 6, 5, 3, 7, 5, 48, 130, 142, 96, 8, 5]',
        'THRESHOLD = 40',
        'hits = [(i, n) for i, n in enumerate(FAILS_PER_5MIN) if n >= THRESHOLD]',
        'for i, n in hits:',
        '    print(f"00:{5 * i:02d}  {n} failed logins")',
        'print("total", sum(n for _, n in hits))   # 416'
      ].join('\n'),
      lang: 'python'
    }
  },
  'insecure-design': {
    quiz: [
      { q: 'T-100 × 1（¥3,000）と T-200 × −3（1 枚 ¥1,500）のカートは、安全でないチェックアウトでいくらになりますか？', o: ['¥7,500', '¥3,000', '¥0', '−¥1,500'], a: 3,
        why: '3,000 × 1 + 1,500 × (−3) = −1,500。数量は正でなければならないというルールがなかったので、店が支払う側になってしまいます。' },
      { q: 'マイナス数量の欠陥が、コーディングのバグではなく安全でない設計と呼ばれるのはなぜですか？', o: ['「数量は 1〜10」というルールが定義されておらず、どのコードも強制していなかったから', 'データベースの中にあるから', 'モバイルのユーザーだけに影響するから', 'スキャナーが見つけたから'], a: 0,
        why: 'コードは設計どおりに動きました。欠けていたビジネスルールこそが欠陥で、設計を変えることで直します。' },
      { q: '2 つのリクエストが、1 回限りのクーポンを同時に使おうとします。何で直しますか？', o: ['より遅いサーバー', '「未使用？」を 2 回確認する', '1 つのアトミックな更新（UPDATE … WHERE used = 0）を行い、1 行が変わったときだけ割引を適用する', 'クーポン欄を隠す'], a: 2,
        why: '確認と更新が別々だと、その隙間を並行リクエストがすり抜けます。アトミックな更新なら、ちょうど 1 つのリクエストだけが成功します。' },
      { q: '脅威モデルとは、一言でいうと何ですか？', o: ['既知の攻撃者の一覧', '設計中に、何が起こりうるか、どれほど悪いか、どう対処するかを問うこと', 'ペネトレーションテストの報告書', 'ネットワークだけの図'], a: 1,
        why: '脅威モデリングはコードより前に行います。その成果（悪用ケースなど）がルールとテストになります。' }
    ],
    tryit: {
      task: '<b>ルールを強制しよう。</b>PRICES = {"T-100": 3000, "T-200": 1500} で checkout(cart) を書き、1〜10 以外の数量を拒否し、合計が 0 未満にならないようにしてください。攻撃のカートは拒否され、通常のカートは通ることを示します。',
      hint: 'まず検証し、それから合計します。価格はリクエストからではなく、必ず自分の表から取ります。',
      solution: [
        'PRICES = {"T-100": 3000, "T-200": 1500}',
        '',
        'def checkout(cart):',
        '    if any(sku not in PRICES or not 1 <= qty <= 10 for sku, qty in cart):',
        '        raise ValueError("bad cart")',
        '    return max(sum(PRICES[sku] * qty for sku, qty in cart), 0)',
        '',
        'print(checkout([("T-100", 1), ("T-200", 2)]))   # 6000',
        'try:',
        '    checkout([("T-100", 1), ("T-200", -3)])',
        'except ValueError as e:',
        '    print(e)                                    # bad cart'
      ].join('\n'),
      lang: 'python'
    }
  }
});
