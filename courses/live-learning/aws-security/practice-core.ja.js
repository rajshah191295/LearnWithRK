/* Cloud Security on AWS track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'shared-resp': {
    quiz: [
      { q: 'チームが EC2 でアプリを動かしています。ゲスト OS にパッチを当てるのは誰ですか？', o: ['AWS。ハードウェアを所有しているから', '自分たちのチーム', '誰でもない。EC2 は自分でパッチを当てる', 'チケットを出したときの AWS サポート'], a: 1,
        why: 'EC2 では仮想マシンを借りるので、OS とその上に入れたものすべてのパッチは、自社データセンターのサーバーと同じくあなたの担当です。' },
      { q: 'Lambda や S3 も含めて、どのサービスでも顧客の担当のまま残るレイヤーは？', o: ['ハイパーバイザーの更新', 'データセンターの物理的なセキュリティ', 'ゲスト OS のパッチ', 'データと、誰がアクセスできるか'], a: 3,
        why: 'データとアクセスの設定（IAM、バケットポリシー、暗号化の選択）が AWS に移ることはありません。マネージドサービスが引き受けるのは下のレイヤーだけです。' },
      { q: 'レッスンでは、RDS の 7 レイヤーのうちいくつがあなたの担当ですか（共有は半分と数える）？', o: ['3.5', '5', '7', '2'], a: 0,
        why: 'データ、IAM、DB の設定はあなた（3）、エンジンの更新は共有（0.5）、OS から下は AWS。7 のうち 3.5 です。' },
      { q: '顧客データの入ったバケットが公開されていました。責任共有モデルでは、誰の設定の失敗ですか？', o: ['AWS。S3 はマネージドサービスだから', '誰でもない。S3 は既定で非公開なので起こりえない', '顧客。バケットへのアクセスは顧客が設定するから', 'インターネットプロバイダー'], a: 2,
        why: 'アクセスの設定はクラウドの中のセキュリティ、つまり顧客の側です。S3 は非公開で始まりますが、ポリシーやブロックパブリックアクセスの解除で顧客が開けてしまうことはあります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> PaperKite が夜間のレポート処理を EC2 から Lambda に移します。レッスンの <code>OWNER</code> の考え方で <code>"Lambda-in-VPC"</code> の項目を加え、チームがまだ担当するレイヤーを名前のリストで表示してください。',
      hint: '<code>zip(LAYERS, OWNER[service])</code> でループし、文字が <code>"Y"</code> か <code>"S"</code> の名前を残します。',
      solution: 'LAYERS = ["Customer data", "IAM users, roles, policies",\n          "Your code or DB setup", "Guest OS patching",\n          "Runtime / engine updates", "Hosts and hypervisor",\n          "Data centres and hardware"]\nOWNER = {"Lambda-in-VPC": "YYYASAA"}\n\ndef mine(service):\n    return [name for name, who in zip(LAYERS, OWNER[service]) if who in "YS"]\n\nprint(mine("Lambda-in-VPC"))\n# [\'Customer data\', \'IAM users, roles, policies\',\n#  \'Your code or DB setup\', \'Runtime / engine updates\']',
      lang: 'python'
    }
  },
  'iam-eval': {
    quiz: [
      { q: 'ポリシーが 1 つも付いていないロールが s3:GetObject を呼びます。どうなりますか？', o: ['許可される。S3 の読み取りは既定で公開だから', '暗黙的な拒否で拒否される', '明示的な拒否で拒否される', '1 回だけ許可され、その後拒否される'], a: 1,
        why: '一致する Allow がなければ、既定の答えは拒否です。この既定を暗黙的な拒否と呼びます。' },
      { q: 'あるポリシーはバケットに s3:* を許可し、別のポリシーは * に s3:DeleteObject を拒否します。ロールはそのバケットのオブジェクトを削除できますか？', o: ['できる。Allow の方がバケットに特化しているから', 'できる。Allow のポリシーを後から付けたなら', 'MFA があるときだけ', 'できない。明示的な Deny は必ず勝つ'], a: 3,
        why: '明示的な Deny は、範囲やアタッチの順番に関係なく、すべての Allow に勝ちます。' },
      { q: 'Deny ステートメントをポリシーの一覧の先頭に移します。何が変わりますか？', o: ['何も変わらない。IAM は一致するステートメントをまず全部集める', '今度は Deny が勝つ。前は Allow が勝っていた', '今度は Allow が勝つ。最後に評価されるから', 'ポリシーが無効になる'], a: 0,
        why: 'IAM はステートメントを順番に評価しません。一致をすべて集め、明示的な拒否、許可、既定の拒否の順に当てはめます。' },
      { q: 'Mika が <code>kite-payroll/jan.csv</code> を読めるようにする変更はどれですか？', o: ['s3:DeleteObject への Deny を外す', 'arn:aws:s3:::kite-payroll/* に対する s3:GetObject の Allow を加える', '既存のレポート用ステートメントに s3:* を加える', 'どうにもできない。給与は常に拒否される'], a: 1,
        why: 'この読み取りは暗黙的な拒否で、何も一致していませんでした。そのアクションとリソースへの Allow が隙間を埋めます。Deny は関係していません。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> レッスンの <code>decide()</code> を拡張し、<b>どの</b> ステートメントが一致したかも返すようにしてください。そのうえで、Mika は <code>kite-reports/q4.csv</code> に <code>s3:PutObject</code> できるか確かめます。',
      hint: '<code>hits</code> には効果だけでなくタプル全体を残し、判断と一緒に返します。',
      solution: 'from fnmatch import fnmatchcase\nPOLICIES = [\n    ("Allow", "s3:GetObject", "arn:aws:s3:::kite-reports/*"),\n    ("Allow", "s3:*", "arn:aws:s3:::kite-reports/*"),\n    ("Deny", "s3:DeleteObject", "*"),\n]\n\ndef decide(action, resource):\n    hits = [p for p in POLICIES\n            if fnmatchcase(action, p[1]) and fnmatchcase(resource, p[2])]\n    effects = [p[0] for p in hits]\n    if "Deny" in effects:\n        return "DENY (explicit)", hits\n    if "Allow" in effects:\n        return "ALLOW", hits\n    return "DENY (implicit)", hits\n\nprint(decide("s3:PutObject", "arn:aws:s3:::kite-reports/q4.csv"))\n# (\'ALLOW\', [(\'Allow\', \'s3:*\', \'arn:aws:s3:::kite-reports/*\')])',
      lang: 'python'
    }
  },
  'temp-creds': {
    quiz: [
      { q: 'アクセスキー ID が <code>ASIA</code> で始まっています。何が分かりますか？', o: ['IAM ユーザーの長期キーである', 'ルートユーザーのものである', 'STS が発行した一時的な認証情報である', 'アジアのリージョンでしか使えない'], a: 2,
        why: 'STS の一時的な認証情報は ASIA という接頭辞を使います。IAM ユーザーやルートの長期キーは AKIA です。' },
      { q: 'レッスンでは、長期キーが 30 日目に漏れ、75 日目に見つかりました。露出は何時間ですか？', o: ['45', '75', '720', '1,080'], a: 3,
        why: '(75 − 30) 日 × 24 時間 = 攻撃者が使えた可能性のある時間は 1,080 時間です。' },
      { q: 'EC2 上のアプリに S3 へのアクセスを与える最善の方法は？', o: ['ロール付きのインスタンスプロファイルをアタッチする', 'IAM ユーザーのアクセスキーを環境変数に入れる', 'ルートユーザーのキーを、権限を絞った設定ファイルに置く', 'バケットを公開し、名前を推測しにくくする'], a: 0,
        why: 'インスタンスプロファイルはインスタンスにロールを与えます。SDK がメタデータサービスから一時的な認証情報を得て、自動で更新します。' },
      { q: '社員は日々どうやって AWS アカウントに入るべきですか？', o: ['チームごとの共有 IAM ユーザー', 'MFA と短いセッションの IAM Identity Center 経由', '強いパスワードで守ったルートユーザー', '毎年ローテーションする個人のアクセスキー'], a: 1,
        why: 'Identity Center は各人に自分の ID、MFA、アカウントごとの一時的な認証情報を与え、長期キーは不要です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> PaperKite の CI パイプラインは、<b>400 日</b> 前に作ったアクセスキーをまだ使っています。作成日のリストから <b>90 日</b> より古いキーを挙げる小さなチェックを書き、最も古いキーが何時間使える状態だったかを表示してください。',
      hint: '各キーで経過日数 = 今日 − 作成日 を計算し、経過日数 &gt; 90 のものを残し、最大の経過日数に 24 を掛けます。',
      solution: 'TODAY = 400\nKEYS = {"ci-deployer": 0, "report-bot": 350, "backup-job": 280}  # creation day\n\nages = {name: TODAY - day for name, day in KEYS.items()}\nold = sorted(name for name, age in ages.items() if age > 90)\nprint(old)                         # [\'backup-job\', \'ci-deployer\']\nprint(max(ages.values()) * 24)     # 9600 hours\n# Fix: replace the CI key with a role assumed through OIDC.',
      lang: 'python'
    }
  }
});
