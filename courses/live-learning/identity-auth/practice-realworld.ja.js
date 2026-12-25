/* Identity & Auth track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons.
 * People, companies and figures are fictional examples. Legal points are general education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'token-leak-incident': {
    quiz: [
      { q: '共有ログでトークンが見つかりました。最初の一手として最も良いのは？', o: ['全顧客の全トークンを一度に失効させる', 'すぐにログを削除する', '範囲を確かめる: どの秘密が、いくつ、どの期間、誰が読めたか', '顧客から苦情が来るまで待つ'], a: 2,
        why: '範囲の確認が以後のすべての手順を導き、不要な停止を避けます。先にログを消すと証拠も消えます。' },
      { q: '10:01 と 10:03 に記録されたアクセストークンの寿命は 15 分です。漏えいは 10:40 に発見されました。状態は？', o: ['すでに期限切れ（10:16 と 10:18）', '30 日間有効', '深夜 0 時まで有効', '失効させるまで有効'], a: 0,
        why: '10:01 + 15 = 10:16、10:03 + 15 = 10:18 で、どちらも 10:40 より前です。急ぐべきはリフレッシュトークンです。' },
      { q: 'どのサービスでも同じ漏えいを起こさなくする対策はどれですか？', o: ['エンジニアに気をつけるよう伝える', '1 週間ログを非公開にする', 'DB のパスワードをローテーションする', '共有ログライブラリでのマスキングフィルター'], a: 3,
        why: '共有のロガーを直せば、今回記録したサービスだけでなく、すべてのサービスで原因がなくなります。' },
      { q: '日本で、漏れたログに個人データが含まれていました。正しい姿勢は？', o: ['社内のことなので何もしない', 'PPC への APPI の報告義務を、公式の情報源を使って法務と確認する', 'すぐに詳細を公開する', 'ベンダーにだけ知らせる'], a: 1,
        why: '日本の個人情報保護法（APPI）では、場合によって個人情報保護委員会への報告や本人への通知が必要になります。法務と公式のガイダンスで確認しましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 漏れた秘密の種類と記録された時刻が与えられたとき、発見時刻 10:40 にまだ対応が必要なものを表示してください（アクセストークンの寿命は 15 分、リフレッシュトークンは 30 日）。',
      hint: '時刻を分に直します。logged_at + lifetime > found_at なら対応が必要です。',
      solution: [
        'LIFE = {"access": 15, "refresh": 30 * 24 * 60}   # minutes',
        'LEAKED = [("access", "10:01"), ("refresh", "10:02"),',
        '          ("access", "10:03"), ("refresh", "10:04")]',
        '',
        'def mins(t):',
        '    h, m = map(int, t.split(":"))',
        '    return h * 60 + m',
        '',
        'found = mins("10:40")',
        'for kind, at in LEAKED:',
        '    alive = mins(at) + LIFE[kind] > found',
        '    print(kind, at, "REVOKE" if alive else "expired")',
        '# access expired, refresh REVOKE, access expired, refresh REVOKE'
      ].join('\n'),
      lang: 'python'
    }
  },

  'enterprise-sso-rollout': {
    quiz: [
      { q: 'アカウントのキーにすべき IdP の属性はどれですか？', o: ['email', '安定した ID（sub または NameID）', 'display name', 'phone number'], a: 1,
        why: 'メールや名前は変わります。IdP の安定した ID はその人にとって決して変わらないので、改名してもアカウントが残ります。' },
      { q: 'SCIM はジャストインタイム（JIT）プロビジョニングに何を加えますか？', o: ['見栄えの良いログインページ', '速いパスワード', '何も変わらない', '初回ログイン時の作成だけでなく、自動の更新と退職者の無効化'], a: 3,
        why: 'JIT は初回ログイン時にユーザーを作りますが、削除はしません。SCIM は更新と無効化も行い、監査で求められます。' },
      { q: '展開は 40 → 560 → 1,800 人です。工場の波に入る社員の割合は？', o: ['75%', '25%', '50%', '90%'], a: 0,
        why: '1,800 ÷ 2,400 = 0.75。最大で最も複雑なグループを、パイロットと本社のあと最後に回します。' },
      { q: 'SSO の外に緊急用（ブレークグラス）の管理者アカウントを置くのはなぜですか？', o: ['毎日 MFA を省くため', 'ベンダーと共有するため', '顧客の IdP が止まったときに入れるようにするため', 'SCIM が必要とするから'], a: 2,
        why: 'IdP が止まると、誰も SSO でサインインできません。封印して監視する緊急用アカウントで、完全な締め出しを防ぎます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> IdP の安定した ID をキーにして、<b>作成</b>する人、<b>無効化</b>する人、変更なしの人を返す <code>sync(idp_users, app_users)</code> を書いてください。',
      hint: 'ID の集合演算を使います: IdP にあってアプリにない → 作成、アプリで有効だが IdP にない → 無効化。',
      solution: [
        'idp = {"s-0077": "Ito Mei", "s-0102": "Sato Ken", "s-0150": "Mori Yui"}',
        'app = {"s-0077": "Ito Mei", "s-0099": "Kato Ryo"}',
        '',
        'def sync(idp_users, app_users):',
        '    a, b = set(idp_users), set(app_users)',
        '    return {"create": sorted(a - b),',
        '            "deactivate": sorted(b - a),',
        '            "unchanged": sorted(a & b)}',
        '',
        'print(sync(idp, app))',
        '# create s-0102, s-0150 · deactivate s-0099 · unchanged s-0077'
      ].join('\n'),
      lang: 'python'
    }
  },

  'auth-design-review': {
    quiz: [
      { q: 'Web アプリでトークンに localStorage を使うのが危険なのはなぜですか？', o: ['遅いから', '毎分消去されるから', 'サーバーが読めないから', 'ページで動くスクリプトなら何でも読めるので、XSS バグ 1 つでトークンを盗まれる'], a: 3,
        why: '注入されたスクリプトや乗っ取られたスクリプトは、自分のコードと同じように localStorage にアクセスできます。' },
      { q: '重み 40/25/20/15（XSS、運用、工数、CSRF）で、点数は A 2.90、B 3.65、C 3.05 でした。勝つのは？', o: ['A', 'C', 'B', '引き分け'], a: 2,
        why: 'HttpOnly Cookie を使う BFF の B が、重み付きの点数 3.65 で最も高いです。' },
      { q: 'iOS と Android のアプリは、どうユーザーをサインインさせるべきですか？', o: ['埋め込み WebView 内のログインフォーム', 'システムブラウザで PKCE 付きの認可コードフロー、トークンは安全なストレージへ', 'パスワードをアプリに保存する', 'Web アプリの Cookie を使う'], a: 1,
        why: 'システムブラウザならクレデンシャルをアプリから遠ざけられ（RFC 8252）、PKCE がコードを守り、OS のキーチェーンやキーストアがトークンを守ります。' },
      { q: '工数を最も重くすると、A は 3.70、B は 3.45 でした。ここから何が分かりますか？', o: ['重みが結果を決めるので、点数を付ける前に記録しておく', '計算が間違っている', 'いつも A を選ぶ', '点数は関係ない'], a: 0,
        why: '意思決定マトリクスは重みの分しか正直になりません。先に重みを書き留めれば、チームがお気に入りに合わせて重みを調整するのを防げます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 5 つ目の基準 <code>mobile_fit</code>（重み 0.10、ops と effort から 0.05 ずつ移す）を加え、3 つの案に点数（A 2、B 4、C 3）を付けて新しい順位を表示してください。',
      hint: '重みの合計は 1.0 に保ちます。順位を付ける前に、新しい重みですべての案を計算し直します。',
      solution: [
        'W = {"xss": 0.40, "ops": 0.20, "effort": 0.15, "csrf": 0.15, "mobile_fit": 0.10}',
        'OPTIONS = {',
        '    "A localStorage": {"xss": 1, "ops": 3, "effort": 5, "csrf": 5, "mobile_fit": 2},',
        '    "B BFF + cookie": {"xss": 4, "ops": 4, "effort": 3, "csrf": 3, "mobile_fit": 4},',
        '    "C memory only":  {"xss": 3, "ops": 2, "effort": 3, "csrf": 5, "mobile_fit": 3},',
        '}',
        'assert round(sum(W.values()), 2) == 1.0',
        'score = lambda o: round(sum(W[c] * s for c, s in o.items()), 2)',
        'for name in sorted(OPTIONS, key=lambda n: -score(OPTIONS[n])):',
        '    print(name, score(OPTIONS[name]))',
        '# B 3.7 · C 3.1 · A 2.7'
      ].join('\n'),
      lang: 'python'
    }
  }
});
