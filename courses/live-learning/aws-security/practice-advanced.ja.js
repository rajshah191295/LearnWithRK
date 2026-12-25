/* Cloud Security on AWS track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'scp-guardrails': {
    quiz: [
      { q: '<b>dev</b> アカウントの管理者（AdministratorAccess）が us-east-1 でサーバーを起動します。レッスンの組織では何が起きますか？', o: ['許可される。AdministratorAccess はすべてを許可するから', '日本のリージョンだけを許可する Workloads の SCP に拒否される', 'Root の SCP に拒否される', '許可されるが、1 時間だけ'], a: 1,
        why: 'SCP はメンバーアカウントのすべてのプリンシパルに上限をかけます。管理者も例外ではありません。Workloads の SCP は東京と大阪以外のリージョンを拒否します。' },
      { q: '<b>sandbox-1</b> からの同じ呼び出しは成功します。なぜですか？', o: ['サンドボックスのアカウントはすべての SCP を無視するから', 'Root の SCP が us-east-1 を明示的に許可しているから', 'SCP は本番アカウントにだけ適用されるから', 'リージョンの SCP は Workloads に付いていて、sandbox-1 の経路上にないから'], a: 3,
        why: 'SCP が縛るのは、付けたノードの下にあるアカウントだけです。sandbox-1 は Workloads ではなく Sandbox の下にあります。' },
      { q: 'あるチームが s3:* を許可する SCP を自分の OU に付けましたが、ロールには IAM ポリシーがありません。S3 を使えますか？', o: ['使えない。SCP はアクセスを与えず、IAM の許可も必要だから', '使える。SCP が S3 へのアクセスを与えるから', '使えるが、読み取りだけ', '管理アカウントからだけ使える'], a: 0,
        why: 'SCP は上限を決めるだけです。実際の権限は、SCP と ID の IAM ポリシーの両方が許可するものです。' },
      { q: 'なぜ管理アカウントにワークロードを置かないのですか？', o: ['サービスクォータが低いから', '東京を使えないから', 'SCP が適用されないので、ガードレールで守れないから', '料金が高いから'], a: 2,
        why: '管理アカウントは SCP の制御の外にあります。請求と組織管理だけに使います。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>guardduty:DeleteDetector</code> をどこでも拒否するガードレールと、prod でだけ <code>s3:PutBucketPublicAccessBlock</code> を拒否する <b>Prod</b> のルールを加えてください。Prod は新しい OU の経路 Root → Workloads → Prod の下にあります。テストもしてください。',
      hint: '<code>SCP["Root"]</code> にチェックを加え、新しく <code>SCP["Prod"]</code> を作り、<code>PATH["prod"]</code> に "Prod" を足します。',
      solution: 'HOME = {"ap-northeast-1", "ap-northeast-3"}\nSCP = {\n    "Root": [lambda act, reg: act in ("cloudtrail:StopLogging",\n                                      "organizations:LeaveOrganization",\n                                      "guardduty:DeleteDetector")],\n    "Workloads": [lambda act, reg: reg not in HOME],\n    "Prod": [lambda act, reg: act == "s3:PutBucketPublicAccessBlock"],\n}\nPATH = {"prod": ["Root", "Workloads", "Prod"], "dev": ["Root", "Workloads"]}\n\ndef decide(account, action, region):\n    for node in PATH[account]:\n        if any(deny(action, region) for deny in SCP.get(node, [])):\n            return "DENY by SCP at " + node\n    return "ALLOW"\n\nprint(decide("dev", "guardduty:DeleteDetector", "ap-northeast-1"))       # Root\nprint(decide("prod", "s3:PutBucketPublicAccessBlock", "ap-northeast-1")) # Prod\nprint(decide("dev", "s3:PutBucketPublicAccessBlock", "ap-northeast-1"))  # ALLOW',
      lang: 'python'
    }
  },
  's3-perimeter': {
    quiz: [
      { q: '誰かが公開バケットポリシーを加えたとき、S3 のブロックパブリックアクセスは何をしますか？', o: ['ポリシーを削除して所有者にメールする', 'ポリシーより優先され、データは公開されないまま', '24 時間だけポリシーを許す', '何もしない。ACL にだけ効く'], a: 1,
        why: 'ブロックパブリックアクセスが有効なら、設定に応じて ACL やバケットポリシーの公開の許可はブロックまたは無視されます。' },
      { q: 'ほかの AWS Organizations の組織のプリンシパルを止める条件キーはどれですか？', o: ['aws:SourceVpce', 'aws:SecureTransport', 'aws:RequestedRegion', 'aws:PrincipalOrgID'], a: 3,
        why: 'aws:PrincipalOrgID は呼び出し元プリンシパルの組織です。自社の組織 ID でなければ拒否すると、外部のアカウントはすべて締め出されます。' },
      { q: 'レッスンのリクエスト E は、アプリの本物のキーをノート PC から使いました。どの関門が拒否しましたか？', o: ['VPC エンドポイントの条件（aws:SourceVpce）', 'ブロックパブリックアクセス', '組織の条件', 'TLS の条件'], a: 0,
        why: 'ID は自社のもので HTTPS も使っていましたが、自社の VPC エンドポイントを通っていないため、ネットワークの条件で拒否されました。' },
      { q: '例外なしに「aws:SourceVpce が一致しなければ拒否」を加える主なリスクは？', o: ['バケットが公開される', '暗号化が無効になる', '管理者がコンソールやほかのネットワークからバケットに入れなくなる', 'S3 の料金が 2 倍になる'], a: 2,
        why: 'コンソールやノート PC からのリクエストは VPC エンドポイントを通りません。緊急用の管理者に、狭く監査された例外を用意します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> レッスンの <code>bucket_gate()</code> に緊急用（break-glass）の例外を加えてください。ロール <code>role/break-glass</code> は VPC エンドポイントの確認を省きます（組織と TLS の確認は省きません）。ノート PC からテストします。',
      hint: 'エンドポイントの確認の直前でロール名を確かめ、ほかの確認はその前に残します。',
      solution: 'ORG, VPCE = "o-kite1234", "vpce-0a1b2c"\n\ndef bucket_gate(req):\n    if req.get("anonymous"):\n        return "DENY: Block Public Access"\n    if req.get("org") != ORG:\n        return "DENY: not our organization"\n    if not req.get("tls"):\n        return "DENY: not HTTPS"\n    if req.get("role") != "role/break-glass" and req.get("vpce") != VPCE:\n        return "DENY: not via our VPC endpoint"\n    return "ALLOW"\n\nprint(bucket_gate({"org": ORG, "tls": True, "role": "role/break-glass"}))  # ALLOW\nprint(bucket_gate({"org": ORG, "tls": True, "role": "role/report-app"}))   # DENY: endpoint',
      lang: 'python'
    }
  },
  'priv-esc': {
    quiz: [
      { q: 'dev-user が <code>*</code> に対する <code>iam:PassRole</code> と <code>ec2:RunInstances</code> を持っています。なぜ危険なのですか？', o: ['dev-user がすべての CloudTrail ログを読めるから', 'dev-user がアカウントを削除できるから', 'ルートユーザーにだけ関係するから', 'dev-user が強いロール付きのサーバーを起動し、そのロールの認証情報を使えるから'], a: 3,
        why: 'PassRole と計算資源を起動する手段がそろえば、渡せるどのロールとしてもコードを動かせます。PassRole は特定の、権限の小さいロール ARN に絞ります。' },
      { q: 'レッスンのグラフで、修正前に dev-user が届くノードはいくつですか？', o: ['2', '4', '6', '3'], a: 2,
        why: '幅優先探索で 6 つすべてに届きます。dev-user、ops-admin、ポリシー v2、backup-role、完全な管理者、全 S3 データです。' },
      { q: 'アクセス許可の境界は何をしますか？', o: ['ID が持てる最大の権限を決める', '管理者に追加の権限を与える', 'すべての API 呼び出しを記録する', 'サブネットへの通信を止める'], a: 0,
        why: '実際の権限は ID ポリシーと境界の重なりなので、広いポリシーでも境界は越えられません。' },
      { q: '境界を付けた後も、dev-user は全 S3 データに届きます。その経路を断つ修正は？', o: ['S3 のバージョニングを有効にする', 'lambda:UpdateFunctionCode を dev-* の関数だけに絞る', 'dev-user に MFA を付ける', 'バケットを大阪に移す'], a: 1,
        why: 'この経路はバックアップ関数のコードの変更を通ります。dev-user が更新できる関数を絞れば、その辺がなくなります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 新しい権限が見つかりました。dev-user は <code>ci-role</code> に <code>iam:AttachRolePolicy</code> でき、すでに <code>ci-role</code> を引き受けられます。辺を加え、レッスンの境界フィルターがあっても ADMIN に再び届くか確かめてください。',
      hint: '辺は 2 本: dev-user → ci-role（sts:AssumeRole）と ci-role → ADMIN（AdministratorAccess をアタッチ）。境界が取り除いたのは 2 つの権限だけです。',
      solution: 'from collections import deque\nEDGES = [\n    ("dev-user", "ops-admin", "iam:PassRole + ec2:RunInstances"),\n    ("dev-user", "policy-v2", "iam:CreatePolicyVersion"),\n    ("ops-admin", "ADMIN", "AdministratorAccess"),\n    ("policy-v2", "ADMIN", "set as default version"),\n    ("dev-user", "ci-role", "sts:AssumeRole"),\n    ("ci-role", "ADMIN", "iam:AttachRolePolicy on ci-role"),\n]\n\ndef reach(start, edges):\n    seen, todo = {start}, deque([start])\n    while todo:\n        n = todo.popleft()\n        for a, b, _ in edges:\n            if a == n and b not in seen:\n                seen.add(b)\n                todo.append(b)\n    return seen\n\nBOUNDARY = {"iam:PassRole + ec2:RunInstances", "iam:CreatePolicyVersion"}\nsafer = [e for e in EDGES if e[2] not in BOUNDARY]\nprint("ADMIN" in reach("dev-user", safer))  # True: a new path appeared\n# Fix: the boundary should deny iam:Attach*/Put* policy actions too.',
      lang: 'python'
    }
  }
});
