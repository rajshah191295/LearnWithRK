/* Cybersecurity track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons
 * (oauth-oidc, pki-signatures, zero-trust). Defensive framing only. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'oauth-oidc': {
    quiz: [
      {
        q: '認可サーバーへの最初のリダイレクトで、アプリは PKCE のために何を送りますか？',
        o: [
          'code_verifier そのもの',
          'code_challenge（verifier の SHA-256 ハッシュ）',
          'ユーザーのパスワード（サーバーが確認できるように）',
          '前回のログインで得たアクセストークン'
        ],
        a: 1,
        why: 'ブラウザのリダイレクトで送られるのはハッシュだけです。verifier はバックチャネルのトークンリクエストまでアプリの中にとどまります。'
      },
      {
        q: '攻撃者が認可コードを傍受しました。その攻撃者のトークンリクエストが <b>invalid_grant</b> で失敗するのはなぜですか？',
        o: [
          'コードがユーザーのパスワードで暗号化されているから',
          'コードは要求した IP アドレスからしか使えないから',
          'API が見たことのない Bearer トークンを拒否するから',
          'トークンエンドポイントは code_verifier も要求し、それはアプリから出ていないから'
        ],
        a: 3,
        why: 'サーバーは SHA-256(verifier) = challenge を確認します。verifier がなければ、盗んだコードをトークンに交換できません。'
      },
      {
        q: '<b>アクセストークン</b>と <b>ID トークン</b>の違いは何ですか？',
        o: [
          'アクセストークンはスコープ付きで API に送られ、ID トークンは誰がログインしたかをアプリに伝える',
          '同じトークンを 2 つの形式にしたもの',
          'ID トークンは API に送られ、アクセストークンはアプリだけが読む',
          'アクセストークンにはパスワードのハッシュが含まれる'
        ],
        a: 0,
        why: 'OAuth は API を呼び出すためのアクセストークン（orders:read など）を発行します。OpenID Connect はさらに ID トークンを加え、アプリはそれを検証してユーザーの身元を知ります。'
      },
      {
        q: 'リダイレクトに含めるランダムな <code>state</code> 値は、何から守りますか？',
        o: [
          'アプリが求めるスコープを列挙する',
          'アクセストークンの有効期間を設定する',
          '偽造されたコールバック：返ってきた state が自分の始めたログインと一致するかをアプリが確認する',
          '認可コードを暗号化する'
        ],
        a: 2,
        why: '/callback の state がアプリの保存した値と一致しなければ、その応答は自分のログインから来たものではないので拒否されます。'
      }
    ],
    tryit: {
      task: 'PKCE の 2 つの部分を書きましょう。<code>make_pkce()</code> はランダムな verifier とその S256 challenge（base64url、<code>=</code> パディングなし）を返します。<code>server_check(verifier, challenge)</code> は verifier のハッシュが challenge と一致するときだけ True を返します。間違った verifier では失敗することを示してください。',
      hint: '<code>secrets.token_urlsafe(32)</code>、<code>hashlib.sha256(...).digest()</code>、<code>base64.urlsafe_b64encode(...).rstrip(b"=")</code> を使います。比較には <code>hmac.compare_digest</code> を使います。',
      solution: [
        'import base64, hashlib, hmac, secrets',
        '',
        'def s256(verifier):',
        '    d = hashlib.sha256(',
        '        verifier.encode()).digest()',
        '    return base64.urlsafe_b64encode(',
        '        d).rstrip(b"=").decode()',
        '',
        'def make_pkce():',
        '    v = secrets.token_urlsafe(32)',
        '    return v, s256(v)',
        '',
        'def server_check(verifier, challenge):',
        '    return hmac.compare_digest(',
        '        s256(verifier), challenge)',
        '',
        'v, c = make_pkce()',
        'print(server_check(v, c))        # True',
        'print(server_check("guess", c))  # False'
      ].join('\n'),
      lang: 'python'
    }
  },

  'pki-signatures': {
    quiz: [
      {
        q: 'デジタル署名を作るのはどの鍵ですか？',
        o: [
          '署名者の公開鍵',
          '検証者の秘密鍵',
          '署名者の秘密鍵',
          'ルート CA の鍵（すべてのメッセージで）'
        ],
        a: 2,
        why: '秘密鍵で署名し、秘密鍵は署名者の手元から出ません。対になる公開鍵を持つ人なら誰でも検証できます。'
      },
      {
        q: '受け取ったメッセージが「Pay Bob $100」から「Pay Bob $900」に書き換えられました。検証するとどうなりますか？',
        o: [
          'ダイジェストがまったく別物になり、verify が InvalidSignature を送出する',
          '同じ鍵が使われたので、検証に通る',
          'ダイジェストの最後の 1 バイトだけが変わるので、検証に通る',
          '検証者が元のメッセージを取り戻せる'
        ],
        a: 0,
        why: 'どんな変更でも SHA-256 ダイジェストはまったく別物になり、署名は古いダイジェストに対して作られたものなので、検証は失敗します。'
      },
      {
        q: 'ある公開鍵が本当に www.example.com のものだと、ブラウザはどうやって知りますか？',
        o: [
          'サーバーに鍵の確認を求める',
          '鍵が DNS 名の一部になっている',
          'Web ページ上の署名が名前を証明する',
          '証明書が名前と鍵を結びつけ、トラストストアのルートまで続く CA チェーンで署名されている'
        ],
        a: 3,
        why: 'リーフ証明書は中間 CA が署名し、中間 CA は OS やブラウザがすでに信頼しているルートが署名しています。'
      },
      {
        q: 'チェーンの署名を確認する以外に、クライアントは何を確認しなければなりませんか？',
        o: [
          'サーバーの CPU とメモリ',
          '名前が一致し、日付が有効で、証明書が失効していないこと',
          'サーバーの秘密鍵',
          'ページが 1 MB 未満であること'
        ],
        a: 1,
        why: '正しく署名された証明書でも、別の名前のもの、期限切れのもの、失効したものは拒否しなければなりません。'
      }
    ],
    tryit: {
      task: 'ECDSA P-256 署名が有効なら True、無効なら False を返す（クラッシュしてはいけない）<code>is_authentic(pub, msg, sig)</code> を書きましょう。「Pay Bob $100」に署名し、本物のメッセージと書き換えたメッセージを確認してください。',
      hint: '<code>pub.verify(sig, msg, ec.ECDSA(hashes.SHA256()))</code> は、有効なら何も返さず、無効なら <code>InvalidSignature</code> を送出します。try / except で囲みましょう。',
      solution: [
        'from cryptography.exceptions import (',
        '    InvalidSignature)',
        'from cryptography.hazmat.primitives \\',
        '    import hashes',
        'from cryptography.hazmat.primitives \\',
        '    .asymmetric import ec',
        '',
        'ALG = ec.ECDSA(hashes.SHA256())',
        '',
        'def is_authentic(pub, msg, sig):',
        '    try:',
        '        pub.verify(sig, msg, ALG)',
        '        return True',
        '    except InvalidSignature:',
        '        return False',
        '',
        'priv = ec.generate_private_key(',
        '    ec.SECP256R1())',
        'sig = priv.sign(b"Pay Bob $100", ALG)',
        'pub = priv.public_key()',
        'print(is_authentic(pub,',
        '    b"Pay Bob $100", sig))  # True',
        'print(is_authentic(pub,',
        '    b"Pay Bob $900", sig))  # False'
      ].join('\n'),
      lang: 'python'
    }
  },

  'zero-trust': {
    quiz: [
      {
        q: '「城と堀」型のネットワークで、フィッシングされたノート PC 1 台から攻撃者がすべてのサーバーに到達できたのはなぜですか？',
        o: [
          'サーバーにパスワードがまったくなかったから',
          'ファイアウォールが切られていたから',
          '全員の多要素認証がオフだったから',
          '社内ネットワーク内のものはすべて信頼されていたので、ノート PC から横展開できたから'
        ],
        a: 3,
        why: '<code>old_check</code> は送信元 IP が CORP_NET 内かどうかしか見ません。攻撃者が一度内側に入れば、すべてのリクエストが信頼されて見えます。'
      },
      {
        q: 'Alice は有効なトークンと多要素認証を持っていますが、ノート PC がマルウェアに感染しています。Alice が人事データベースを要求しました。ポリシーはどうしますか？',
        o: [
          '許可する（本人確認は正しいため）',
          '拒否する（デバイスの確認に失敗し、そもそも人事はアクセス範囲外）',
          '5 分間だけ許可する',
          '社外にいる場合だけ拒否する'
        ],
        a: 1,
        why: 'ゼロトラストは、すべてのリクエストで本人確認、デバイスの健全性、最小権限を確認します。1 つの確認を通るだけでは不十分です。'
      },
      {
        q: '<code>authorize()</code> が永続的な許可ではなく <code>allow(ttl=300)</code> を返すのはなぜですか？',
        o: [
          'キャッシュを速くするため',
          'ログの行数を減らすため',
          'すぐに再確認されるので、盗まれたセッションや健全でなくなったデバイスがすぐ使えなくなるため',
          'トークンは 5 分より長く有効にできないため'
        ],
        a: 2,
        why: '判断の有効期間を短くすると、信頼を頻繁に得直すことになります。状況は変わるものであり、次の確認でその変化を捉えられます。'
      },
      {
        q: '<b>多層防御</b>とはどういう意味ですか？',
        o: [
          'それぞれ異なる攻撃を止める独立した層を重ね、1 つが破られても侵害にならないようにすること',
          '境界に非常に強力なファイアウォールを 1 つ置くこと',
          '同じデータを 2 回暗号化すること',
          'サーバーをネットワークの奥深くに置くこと'
        ],
        a: 0,
        why: 'WAF、多要素認証、認可、暗号化、ログ記録は、それぞれ他が見逃すものを捉えます。'
      }
    ],
    tryit: {
      task: '<code>authorize(req, rule)</code> を書きましょう。<code>req</code> には <code>groups</code>、<code>mfa</code>、<code>device</code> が、<code>rule</code> には <code>group</code>、<code>mfa</code>、<code>device</code> があります。多要素認証、デバイス、グループの順に確認し、<code>"allow"</code> か <code>"deny: reason"</code> を返してください。正しいリクエスト、不正なデバイスからのリクエスト、グループが違うリクエストをテストします。',
      hint: '各条件を順に確認し、1 つでも失敗したらすぐに deny を返します。allow を返すのは関数の最後だけです。',
      solution: [
        'RULE = {"group": "finance", "mfa": True,',
        '        "device": "compliant"}',
        '',
        'def authorize(req, rule):',
        '    if rule["mfa"] and not req["mfa"]:',
        '        return "deny: MFA required"',
        '    if req["device"] != rule["device"]:',
        '        return "deny: device unhealthy"',
        '    if rule["group"] not in req["groups"]:',
        '        return "deny: least privilege"',
        '    return "allow"',
        '',
        'ok = {"groups": ["finance"], "mfa": True,',
        '      "device": "compliant"}',
        'bad = dict(ok, device="malware")',
        'hr = dict(ok, groups=["sales"])',
        'for r in (ok, bad, hr):',
        '    print(authorize(r, RULE))',
        '# allow / deny: device unhealthy',
        '# / deny: least privilege'
      ].join('\n'),
      lang: 'python'
    }
  }
});
