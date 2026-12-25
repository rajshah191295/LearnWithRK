/* Cloud Security on AWS track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sg-nacl': {
    quiz: [
      { q: 'データベースのセキュリティグループは <code>sg-app</code> からの 5432 を許可しています。ロードバランサーがポート 5432 を試すとどうなりますか？', o: ['つながる。どちらも同じ VPC にあるから', 'つながる。セキュリティグループはステートフルだから', '破棄される。ロードバランサーは sg-app に属さないから', 'NAT ゲートウェイ経由でだけつながる'], a: 2,
        why: '同じ VPC にいることは何も許可しません。ルールが許可する送信元は sg-app だけなので、それ以外は破棄されます。' },
      { q: 'なぜセキュリティグループには応答用の送信ルールが要らないのですか？', o: ['ステートフルで、接続を追跡して応答を許可するから', 'VPC では送信の通信は決してフィルターされないから', 'NACL が代わりに応答を処理するから', '応答はいつも開いているポート 443 を使うから'], a: 0,
        why: 'ステートフルなフィルターは接続を覚えているので、戻りの通信は自動で許可されます。' },
      { q: 'NACL が受信 5432 を許可していますが、送信ルールは既定のものだけです。クエリは届きました。ポート 49152 への応答はどうなりますか？', o: ['通る。NACL はステートフルだから', '通る。セキュリティグループがすでに許可したから', 'ルーターがポート 5432 で送り返す', '* ルールで破棄される'], a: 3,
        why: 'NACL はステートレスです。エフェメラルポートを含む送信ルールがなければ、既定の * ルールが応答を拒否します。' },
      { q: 'インシデント中に、悪意ある IP 範囲をサブネットから締め出す必要があります。合う道具は？', o: ['セキュリティグループの Deny ルール', '番号の小さいネットワーク ACL の拒否ルール', 'VPC 全体からインターネットゲートウェイを外す', 'ec2:* を拒否する IAM ポリシー'], a: 1,
        why: 'セキュリティグループは拒否できません。許可より小さい番号の NACL 拒否ルールなら、サブネット全体でその範囲を止められます（ロードバランサーなら AWS WAF も選択肢です）。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> アプリとデータベースの間に新しいキャッシュ層（Redis、ポート 6379）が入ります。レッスンの <code>SG</code> に <code>sg-cache</code> を加えてアプリ層だけが届くようにし、app → cache、ALB → cache、internet → cache の 3 つの流れをテストしてください。',
      hint: 'ルールは 1 つ: (6379, "sg-app")。<code>sg_allows()</code> はそのまま使います。',
      solution: 'SG = {\n    "sg-alb": [(443, "0.0.0.0/0")],\n    "sg-app": [(8080, "sg-alb")],\n    "sg-cache": [(6379, "sg-app")],\n    "sg-db": [(5432, "sg-app")],\n}\n\ndef sg_allows(target, port, source):\n    return any(p == port and s in (source, "0.0.0.0/0") for p, s in SG[target])\n\nprint(sg_allows("sg-cache", 6379, "sg-app"))    # True\nprint(sg_allows("sg-cache", 6379, "sg-alb"))    # False\nprint(sg_allows("sg-cache", 6379, "internet"))  # False',
      lang: 'python'
    }
  },
  'kms-envelope': {
    quiz: [
      { q: 'なぜアプリは 10 GB のレポートを KMS Encrypt に直接送らないのですか？', o: ['KMS Encrypt が受け付けるのは最大 4 KB のデータだから', 'KMS は S3 のデータしか暗号化しないから', 'KMS Encrypt はルートユーザー専用だから', 'KMS がレポートの写しを保存してしまうから'], a: 0,
        why: 'KMS による直接の暗号化は 4 KB までです。エンベロープ暗号化はデータキーで手元でデータを暗号化し、その小さなキーだけを KMS に送ります。' },
      { q: 'ファイルを暗号化した後、アプリは暗号文の隣に何を保存しますか？', o: ['平文のデータキー', 'KMS キーの鍵素材', '暗号化済みのデータキー', '何も保存しない。KMS がデータキーを持っている'], a: 2,
        why: '暗号化済みのデータキーはデータと一緒に移動します。それを復号できるのは、キーポリシーを確認した後の KMS だけです。' },
      { q: 'インターンのロールは S3 オブジェクトを読めますが、そのキーへの kms:Decrypt は許可されていません。レポートを読めますか？', o: ['読める。S3 は読める人には自動で復号するから', '読めるが、コンソールだけ', 'バケットにバージョニングがあれば読める', '読めない。kms:Decrypt がなければデータキーは鍵がかかったまま'], a: 3,
        why: 'カスタマーマネージドキーでは、データを読むのに S3 のアクセスとキーを使う権限の両方が必要です。この 2 つ目の関門が大きな利点です。' },
      { q: 'カスタマーマネージドの KMS キーについて、CloudTrail は何を教えてくれますか？', o: ['Decrypt の呼び出しなど、キーを使うたびの記録（呼び出し元と時刻付き）', '監査用の平文データの写し', '使われていないキーの自動削除', 'より速い暗号化'], a: 0,
        why: 'KMS の呼び出しは API 呼び出しなので、CloudTrail が誰がいつどのキーを使ったかを記録します。データへのアクセスが見えるようになります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> セキュリティチームは、レポートを復号できる <b>緊急用（break-glass）</b> ロールを求めており、復号の試みはすべて記録したいと考えています。トイモデルの <code>kms_decrypt()</code> に、<code>(caller, "OK")</code> か <code>(caller, "AccessDenied")</code> を記録する <code>AUDIT</code> リストを加えてください。',
      hint: 'raise や return の前にリストへ追加します。新しいロールを <code>ALLOWED</code> に加えます。',
      solution: 'import secrets\n\ndef xor(data, key):\n    return bytes(b ^ key[i % len(key)] for i, b in enumerate(data))\n\nKMS_KEY = secrets.token_bytes(32)\nALLOWED = {"role/report-app", "role/break-glass"}\nAUDIT = []\n\ndef kms_decrypt(blob, caller):\n    if caller not in ALLOWED:\n        AUDIT.append((caller, "AccessDenied"))\n        raise PermissionError("AccessDenied")\n    AUDIT.append((caller, "OK"))\n    return xor(blob, KMS_KEY)\n\nedk = xor(b"data-key-123", KMS_KEY)\nkms_decrypt(edk, "role/break-glass")\ntry:\n    kms_decrypt(edk, "role/intern")\nexcept PermissionError:\n    pass\nprint(AUDIT)  # [(\'role/break-glass\', \'OK\'), (\'role/intern\', \'AccessDenied\')]',
      lang: 'python'
    }
  },
  'cloudtrail-detect': {
    quiz: [
      { q: '夜中でもすぐに誰かを呼び出すべき CloudTrail イベントはどれですか？', o: ['オフィスの IP からの alice の ConsoleLogin', '組織の証跡への StopLogging', '東京での deploy-role の RunInstances', '監視用ロールの DescribeInstances'], a: 1,
        why: '証跡を止めるのは、侵入者が身を隠す典型的な方法です。通常の業務では決して起きません。' },
      { q: 'レッスンのログで、198.51.100.7 からのコンソールログイン失敗は何回ですか？', o: ['1', '2', '3', '4'], a: 2,
        why: '3〜5 行目が、同じ IP から 2 分以内の 3 回の ConsoleLogin 失敗で、3 回以上のルールに当てはまります。' },
      { q: '機密バケットへの S3 GetObject の呼び出しが CloudTrail にありません。最もありそうな理由は？', o: ['証跡で S3 のデータイベントが有効になっていない', 'CloudTrail は S3 を決して記録しない', 'GetObject は us-east-1 でしか記録されない', 'バケットが KMS で暗号化されている'], a: 0,
        why: 'オブジェクト単位の呼び出しはデータイベントです。既定では記録されず、証跡ごとに有効にします。機密バケットだけに絞ることも多いです。' },
      { q: '組織の証跡はログをどこに届けるべきですか？', o: ['各ワークロードアカウントのバケット。チームが自分の分を読めるように', '管理アカウントの既定のバケット。監査人向けに公開読み取りにする', 'EC2 インスタンスのローカルディスク', '削除を防いだ、別のログアーカイブ用アカウント'], a: 3,
        why: '監視対象のアカウントから離し、削除を防いだ（バケットポリシー、オブジェクトロック）ログは、ワークロードのアカウントが侵害されても残ります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> レッスンの検知に 5 つ目のルールを加えてください。<b>0.0.0.0/0 にポートを開けるセキュリティグループの変更</b> を挙げます。イベントには 6 つ目の項目 <code>cidr</code> が加わりました。一致したものの時刻と実行者を表示します。',
      hint: '<code>eventName == "AuthorizeSecurityGroupIngress"</code> かつ <code>cidr == "0.0.0.0/0"</code> に一致させます。',
      solution: 'EVENTS = [  # time, who, eventName, region, error, cidr\n    ("09:30", "alice", "AuthorizeSecurityGroupIngress", "ap-northeast-1", None, "10.0.0.0/16"),\n    ("09:44", "ci-role", "AuthorizeSecurityGroupIngress", "sa-east-1", None, "0.0.0.0/0"),\n    ("09:50", "bob", "RunInstances", "ap-northeast-1", None, None),\n]\n\nopen_world = [(e[0], e[1]) for e in EVENTS\n              if e[2] == "AuthorizeSecurityGroupIngress" and e[5] == "0.0.0.0/0"]\nprint(open_world)  # [(\'09:44\', \'ci-role\')]',
      lang: 'python'
    }
  }
});
