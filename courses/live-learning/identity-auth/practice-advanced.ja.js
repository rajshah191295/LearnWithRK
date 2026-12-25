/* Identity & Auth track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'refresh-rotation': {
    quiz: [
      { q: 'アクセストークンを短く（例: 15 分）するのはなぜですか？', o: ['保存容量を節約するため', 'リフレッシュトークンが遅いから', 'API がローカルで確認するので、漏れたものを簡単に取り消せない。寿命が短ければ被害が限られる', 'ブラウザが 15 分後に削除するから'], a: 2,
        why: '自己完結型のアクセストークンは、すべての API がサーバーに問い合わせない限り exp まで有効です。短い寿命が露出の窓を限ります。' },
      { q: 'ローテーションでは、15 分の時点でアプリが RT1 を使ったあと RT1 はどうなりますか？', o: ['使い切りになり、アプリは RT2 を受け取る', '30 日間有効なまま', 'アクセストークンになる', 'API に送られる'], a: 0,
        why: 'リフレッシュのたびに新しいリフレッシュトークンが返り、古いものは引退します。リフレッシュトークンは 1 回しか使えません。' },
      { q: '使用済みの RT2 が 40 分の時点で再び提示されました。再利用の検知は何をしますか？', o: ['送ってきた人に新しいトークンを発行する', 'リクエストを無視する', 'RT2 を 1 日延長する', 'アプリの現在の RT3 も含め、ファミリー全体を失効させる'], a: 3,
        why: '2 回目の使用はコピーの存在を証明し、サーバーは盗んだ側とアプリを区別できないので、ファミリーを失効させます。' },
      { q: 'ファミリーを失効させたあと、盗んだ側がすでに得たアクセストークンは最長どれくらい使えますか？', o: ['30 日', 'exp まで: 最長 15 分', '0 秒', 'ユーザーがパスワードを変えるまで'], a: 1,
        why: 'リフレッシュトークンを失効しても、発行済みのアクセストークンは取り戻せません。その寿命（ここでは 15 分）が残りの窓です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> リフレッシュトークンのファミリー全体を失効させる <code>logout(rt)</code> を追加し、その後ファミリーの最新トークンでリフレッシュすると <code>"invalid"</code> が返ることを示してください。',
      hint: '同じファミリーのトークンをすべて失効済みにします。refresh では失効済みのトークンを未知のものと同じに扱います。',
      solution: [
        'import secrets',
        '',
        'TOKENS = {}',
        'def issue(fam):',
        '    rt = "rt-" + secrets.token_hex(4)',
        '    TOKENS[rt] = {"family": fam, "used": False, "revoked": False}',
        '    return rt',
        '',
        'def refresh(rt):',
        '    r = TOKENS.get(rt)',
        '    if r is None or r["revoked"]:',
        '        return "invalid"',
        '    if r["used"]:',
        '        logout(rt)',
        '        return "reuse detected"',
        '    r["used"] = True',
        '    return issue(r["family"])',
        '',
        'def logout(rt):',
        '    fam = TOKENS[rt]["family"]',
        '    for r in TOKENS.values():',
        '        if r["family"] == fam:',
        '            r["revoked"] = True',
        '',
        'rt1 = issue("F-77"); rt2 = refresh(rt1)',
        'logout(rt2)',
        'print(refresh(rt2))   # invalid'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sso-federation': {
    quiz: [
      { q: 'SSO では、Aki のパスワードと MFA を確認するのはどのシステムですか？', o: ['各アプリがそれぞれ', 'ID プロバイダー（IdP）だけ', 'ブラウザ', 'メールサーバー'], a: 1,
        why: 'アプリは IdP にリダイレクトし、その署名付きの応答を受け入れます。クレデンシャルを扱うのは IdP だけです。' },
      { q: 'Aki は Wiki を開き、次に経費ツールを開きます。2 回目の入力がないのはなぜですか？', o: ['アプリが DB を共有しているから', 'ブラウザがパスワードを覚えているから', '経費ツールがセキュリティを省いているから', 'IdP がすでに彼女のセッションを持っていて、すぐに応答するから'], a: 3,
        why: '経費ツールも IdP にリダイレクトしますが、IdP のセッションが有効なので、何も聞かずに署名付きの応答を返します。' },
      { q: 'IT が IdP で Aki を無効化しました。まだ注意が必要なのは何ですか？', o: ['期限まで残る既存のアプリセッション', '何もない。全アプリが即座にログアウトさせる', '彼女のメールアドレス', 'IdP の署名鍵'], a: 0,
        why: '無効化で止まるのは新しいログインです。独自の長いセッションを持つアプリは、バックチャネルログアウトや再確認に対応しない限り、期限まで動き続けます。' },
      { q: '正しい組み合わせはどれですか？', o: ['SAML 2.0 – JSON トークン、OIDC – XML アサーション', 'どちらもパスワードだけを使う', 'SAML 2.0 – XML アサーション、OIDC – JWT の ID トークン', 'OIDC には署名が不要'], a: 2,
        why: 'SAML は署名付きの XML アサーションをやり取りし、OpenID Connect は OAuth 2.0 の上で署名付きの JWT ID トークンを使います。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> IdP に <code>disable(user)</code> を追加し、アプリのセッションが 60 分より古ければ <code>open_app</code> が IdP を再確認するようにして、無効化したユーザーを 1 時間以内に締め出してください。',
      hint: '各アプリセッションの作成時刻を保存します。60 分より古ければ破棄して IdP を通り直します。IdP は無効化したユーザーを拒否します。',
      solution: [
        'IDP = {"laptop-1": "aki"}',
        'DISABLED = set()',
        'APP = {}     # (app, browser) -> (user, created_minute)',
        '',
        'def open_app(app, browser, now):',
        '    s = APP.get((app, browser))',
        '    if s and now - s[1] < 60:',
        '        return "ok " + s[0]',
        '    APP.pop((app, browser), None)',
        '    user = IDP.get(browser)',
        '    if user is None or user in DISABLED:',
        '        return "denied"',
        '    APP[(app, browser)] = (user, now)',
        '    return "ok " + user',
        '',
        'print(open_app("wiki", "laptop-1", 0))    # ok aki',
        'DISABLED.add("aki")',
        'print(open_app("wiki", "laptop-1", 30))   # ok aki (session still young)',
        'print(open_app("wiki", "laptop-1", 61))   # denied'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rbac-abac': {
    quiz: [
      { q: 'このレッスンで、ロールだけで見ると誰が請求書を承認できますか？', o: ['Ben だけ', '全員', '誰も', 'Chie と Dai、2 人のマネージャー'], a: 3,
        why: 'approve 権限を持つのはマネージャーのロールだけで、Chie と Dai は 2 人ともマネージャーです。' },
      { q: '請求書 INV-2207（営業部、作成者 Ben、¥320,000）。ABAC の 3 つのルールをすべて通るのは誰ですか？', o: ['Dai', 'Ben', 'Chie', 'Chie と Dai'], a: 2,
        why: 'Dai は人事部（ルール 1 で不合格）、Ben は担当者で作成者です。Chie は営業部のマネージャーで、作成しておらず、¥320,000 ≤ ¥500,000 です。' },
      { q: '金額が ¥620,000 に上がりました。システムはどうすべきですか？', o: ['それでも Chie に承認させる', 'ルール 3 を誰も通らないので、上位の承認者に回す', '自動で承認する', '請求書を削除する'], a: 1,
        why: '上限はルールで、提案ではありません。該当者がいなければ、ポリシーは許可ではなくエスカレーションすべきです。' },
      { q: 'Chie は <code>invoice:read</code> だけを許可されたアプリを使っています。アプリは彼女の代わりに承認できますか？', o: ['できない: 実際の権限は彼女の権限 ∩ アプリのスコープ', 'できる、彼女はマネージャーだから', 'できる、素早くクリックすれば', '週末だけできる'], a: 0,
        why: 'スコープは、クライアントがユーザーのためにできることを制限します。アプリの許可に承認は含まれないので、API は拒否します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 4 つ目のルールを追加してください: 承認は<b>営業日</b>（月〜金）だけ。曜日を <code>ctx</code> 辞書で渡し、土曜日に Chie が拒否されることを示します。',
      hint: '状況の属性（時刻、場所、端末）も同じポリシー関数に入れます。datetime.weekday() と同じく、月〜日を 0〜6 で表します。',
      solution: [
        'USERS = {"ben": ("clerk", "sales"), "chie": ("manager", "sales"), "dai": ("manager", "hr")}',
        'CAN = {"clerk": {"read", "create"}, "manager": {"read", "create", "approve"}}',
        '',
        'def may_approve(user, inv, ctx):',
        '    role, dept = USERS[user]',
        '    return ("approve" in CAN[role]',
        '            and dept == inv["dept"]',
        '            and user != inv["created_by"]',
        '            and inv["amount"] <= 500_000',
        '            and ctx["weekday"] < 5)          # Mon-Fri',
        '',
        'inv = {"dept": "sales", "created_by": "ben", "amount": 320_000}',
        'print(may_approve("chie", inv, {"weekday": 2}))  # True (Wednesday)',
        'print(may_approve("chie", inv, {"weekday": 5}))  # False (Saturday)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'passkeys': {
    quiz: [
      { q: 'Aki のパスキーのために、サーバーは何を保存しますか？', o: ['公開鍵とクレデンシャル ID', '彼女の指紋', '秘密鍵', '6 桁のコード'], a: 0,
        why: '保存するのは公開情報だけです。秘密鍵は端末に残り、生体情報も端末から出ません。' },
      { q: 'サーバーがログインのたびに新しいランダムなチャレンジを送るのはなぜですか？', o: ['ログインを遅くするため', '古い署名を二度と再利用できないようにするため', '新しい秘密鍵を選ぶため', 'ユーザーのメールを確認するため'], a: 1,
        why: '端末はこのログインのチャレンジに署名します。盗んだ署名は次のチャレンジでは役に立ちません。' },
      { q: 'Aki がそっくりサイトの paperkite-login.example を開きました。何が起きますか？', o: ['それでもパスキーが署名する', 'ページにパスキーを入力する', 'ブラウザが本当のオリジンを伝え、一致するパスキーがないので何も署名されない', 'サーバーが偽サイトを受け入れる'], a: 2,
        why: 'オリジンを渡すのはページではなくブラウザで、クレデンシャルは自分のサイトに結び付いています。これがパスキーをフィッシングに強くしています。' },
      { q: 'パスキーに移行したあと、いちばん弱い入口になりがちなのはどこですか？', o: ['署名アルゴリズム', 'チャレンジの長さ', 'HTTPS', 'アカウントの回復とリセット'], a: 3,
        why: '弱いメールや SMS のリセットでパスキーを迂回できるなら、攻撃者はそちらを使います。回復もログインと同じくらい強く守ります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> アカウント回復のポリシーをコードにしてください: <code>can_recover(user)</code> は、<b>2 つ目の登録済みパスキー</b>があるか、対面での本人確認に合格した場合だけ True を返し、SMS だけでは決して回復させません。',
      hint: '各ユーザーの登録済みパスキーと確認済みのチェックをリストで表します。なくしたもの以外のパスキーを数えます。',
      solution: [
        'USERS = {',
        '    "aki":  {"passkeys": ["phone", "laptop"], "checks": []},',
        '    "ben":  {"passkeys": ["phone"], "checks": ["sms"]},',
        '    "chie": {"passkeys": ["phone"], "checks": ["in-person-id"]},',
        '}',
        '',
        'def can_recover(user, lost="phone"):',
        '    u = USERS[user]',
        '    others = [p for p in u["passkeys"] if p != lost]',
        '    return bool(others) or "in-person-id" in u["checks"]',
        '',
        'for name in USERS:',
        '    print(name, can_recover(name))   # aki True, ben False, chie True'
      ].join('\n'),
      lang: 'python'
    }
  }
});
