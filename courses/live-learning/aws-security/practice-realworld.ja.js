/* Cloud Security on AWS track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples; prices are example prices. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'key-leak-incident': {
    quiz: [
      { q: '漏れたキーが使われていると GuardDuty が通知しました。最初にすることは？', o: ['キーが消えるように IAM ユーザーを削除する', 'チームのチャンネルに投稿して朝まで待つ', 'キーを無効化して ID をブロックし、証拠として残す', '社内のすべてのパスワードを変更する'], a: 2,
        why: 'まず封じ込めます。無効化すれば利用はすぐ止まり、調査のためにキー ID とユーザーは残ります。' },
      { q: 'レッスンでは、漏えいから通知までどれだけかかりましたか？', o: ['6 分', '14 分', '25 分', '39 分'], a: 1,
        why: 'キーは T+0 に漏れ、T+14 に GuardDuty がオンコールを呼び出しました。検知までの時間は 14 分です。' },
      { q: '漏れたキーは無効化しました。なぜインシデントは終わっていないのですか？', o: ['攻撃者が、自分のアクセスキーを持つ backup-admin を作ったから', '無効化したキーは 24 時間後に有効に戻るから', 'インシデントの後は CloudTrail が記録を止めるから', 'GuardDuty を一度オフにしてからオンにする必要があるから'], a: 0,
        why: '攻撃者は居座るための仕掛けを作ります。キー ID で CloudTrail を検索し、作られたユーザー、キー、ロールをすべて削除します。' },
      { q: '20 台のインスタンスが、1 時間あたり $2.40 の例示価格で 30 分動きました。マイニングの費用は？', o: ['$48', '$2.40', '$1,152', '$24'], a: 3,
        why: '20 × $2.40 × 0.5 時間 = $24。同じサーバーが 45 日動けば $51,840 です。速さが大事です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> CloudTrail イベントのリストから、指定したアクセスキー ID がしたことをすべて返す関数と、元に戻すべき <b>居座り</b> のアクション（CreateUser、CreateAccessKey、CreateRole、AttachUserPolicy）の 2 つ目のリストを書いてください。',
      hint: 'まずキー ID の項目で絞り込み、次に居座り用アクションの集合に入るイベント名を残します。',
      solution: 'EVENTS = [  # time, accessKeyId, eventName, target\n    ("T+6", "AKIAEXAMPLE7Q", "GetCallerIdentity", None),\n    ("T+9", "AKIAEXAMPLE7Q", "RunInstances", "20 x large"),\n    ("T+11", "AKIAEXAMPLE7Q", "CreateUser", "backup-admin"),\n    ("T+11", "AKIAEXAMPLE7Q", "CreateAccessKey", "backup-admin"),\n    ("T+12", "AKIAOTHERKEY01", "ListBuckets", None),\n]\nPERSIST = {"CreateUser", "CreateAccessKey", "CreateRole", "AttachUserPolicy"}\n\ndef trace(key_id):\n    did = [e for e in EVENTS if e[1] == key_id]\n    undo = [(e[2], e[3]) for e in did if e[2] in PERSIST]\n    return did, undo\n\ndid, undo = trace("AKIAEXAMPLE7Q")\nprint(len(did))  # 4\nprint(undo)      # [(\'CreateUser\', \'backup-admin\'), (\'CreateAccessKey\', \'backup-admin\')]',
      lang: 'python'
    }
  },
  'jp-compliance': {
    quiz: [
      { q: '日本の銀行がコンピューターシステムのセキュリティ指針として広く使っているのはどれですか？', o: ['ISMAP', 'FISC の安全対策基準', 'PCI DSS', 'AWS Well-Architected フレームワーク'], a: 1,
        why: 'FISC（公益財団法人 金融情報システムセンター）は、日本の金融機関で広く使われるセキュリティの基準を公表しています。ISMAP は政府のクラウド調達のための制度です。' },
      { q: '銀行はデータを日本国内に置くことを求めています。レッスンのどのコントロールが満たしますか？', o: ['KMS のカスタマーマネージドキー', 'Amazon Inspector', '東京と大阪のリージョンだけを許可する SCP', 'AWS Artifact のレポート'], a: 2,
        why: 'リージョン拒否の SCP は、東京と大阪以外でリソースが作られるのを止めます。レプリケーションなどリージョンをまたぐ機能は別途確認が必要です。' },
      { q: '8 件中、完了 5、対応中 2（半分と数える）、未対応 1 なら、カバー率は？', o: ['75%', '62.5%', '87.5%', '50%'], a: 0,
        why: '(5 × 1 + 2 × 0.5 + 1 × 0) ÷ 8 = 6 ÷ 8 = 75%.' },
      { q: '顧客が、AWS の物理面とインフラのコントロールの証拠を求めています。どこで入手しますか？', o: ['自社の CloudTrail ログから', 'GuardDuty のレポートから', 'AWS のウェブサイトを見て自分で書く', 'AWS Artifact（AWS の監査レポート）から'], a: 3,
        why: 'AWS Artifact は SOC や ISO などの AWS 自身の監査レポートを提供します。カバーするのは AWS 側で、自社のコントロールの証拠は引き続き自分で用意します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 銀行が 2 つの要件を加えました。<b>全職員の MFA</b>（完了）と <b>年 1 回のペネトレーションテスト</b>（未対応）です。レッスンのリストに加えてカバー率を計算し直し、未完了の項目を未対応から順に表示してください。',
      hint: 'タプルを 2 つ追加し、<code>SCORE</code> はそのまま、未完了の項目をスコア順（0 が 0.5 より先）に並べます。',
      solution: 'REQS = [\n    ("Bank", "Data stays in Japan", "SCP: Tokyo + Osaka only", "done"),\n    ("FISC", "Encrypt stored data", "KMS customer managed keys", "done"),\n    ("FISC", "Tamper-proof logs", "Org trail + Object Lock", "done"),\n    ("FISC", "Privileged access", "Identity Center + MFA", "done"),\n    ("FISC", "Disaster backup site", "Backups copied to Osaka", "in progress"),\n    ("APPI", "Leak reporting ready", "Runbook with PPC report", "in progress"),\n    ("Bank", "Patch and scan", "Inspector + patch baseline", "gap"),\n    ("FISC", "Provider evidence", "AWS Artifact reports", "done"),\n    ("Bank", "MFA for all staff", "Identity Center MFA policy", "done"),\n    ("Bank", "Yearly penetration test", "External test vendor", "gap"),\n]\nSCORE = {"done": 1.0, "in progress": 0.5, "gap": 0.0}\ncoverage = sum(SCORE[r[3]] for r in REQS) / len(REQS)\nprint(f"{coverage:.0%}")  # 70%\nopen_items = sorted((r for r in REQS if r[3] != "done"), key=lambda r: SCORE[r[3]])\nfor r in open_items:\n    print(r[3], "-", r[1])',
      lang: 'python'
    }
  },
  'findings-triage': {
    quiz: [
      { q: 'なぜレッスンでは重大度に露出を掛けるのですか？', o: ['Security Hub がそれを求めるから', '届く問題は、攻撃者が届かない同じ問題より緊急だから', 'スコアをすべて偶数にするため', '露出した検出結果の方が直すのが安いから'], a: 1,
        why: '重大度は一般的なものです。露出がそれをあなたの環境でのリスクに変えます。インターネットに面した問題から攻撃されます。' },
      { q: 'HIGH = 7 のとき、インターネットに露出した HIGH の検出結果のスコアは？', o: ['7', '9', '18', '14'], a: 3,
        why: '7 × 2 = 14。踏み台サーバーの開いた SSH ポート（F3）と同じです。' },
      { q: '7 日の予算で、なぜ F4（3 日）は飛ばされ、F8（1 日）は直されたのですか？', o: ['F5 の後で 6 日を使っていた。F4 だと 9 日になるが、F8 は最後の 1 日に収まる', 'F8 の方が F4 よりスコアが高いから', 'F4 は本当のリスクではないから', '顧客が F4 を飛ばすよう頼んだから'], a: 0,
        why: '上から貪欲に埋めていきます。F4 は残り 1 日に収まらないので、収まる次の検出結果 F8 を取りました。' },
      { q: '直さなかった F4 と F6 はどうすべきですか？', o: ['スコアがよく見えるよう Security Hub で抑制する', '削除する。どうせまた見つかる', '担当者、期日、理由を付けてリスク登録簿に記録する', '次の監査まで何もしない'], a: 2,
        why: '先送りしたリスクは意思決定です。書き残し、担当者と期日を決め、顧客と合意します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 次のスプリントは <b>5 日</b> あります。先送りした F4 と F6 に新しい検出結果 <code>F9</code>（CRITICAL、露出あり、2 日）を加え、同じトリアージを実行してください。どれが直り、残りのリスクのどれだけが減りますか？',
      hint: '<code>score()</code> と貪欲なループをそのまま使います。合計は 3 つのスコアの和です。',
      solution: 'FINDINGS = [("F4", "HIGH", False, 3), ("F6", "MEDIUM", False, 3), ("F9", "CRITICAL", True, 2)]\nWEIGHT = {"CRITICAL": 9, "HIGH": 7, "MEDIUM": 4, "LOW": 1}\n\ndef score(f):\n    return WEIGHT[f[1]] * (2 if f[2] else 1)\n\nranked = sorted(FINDINGS, key=lambda f: (-score(f), f[3]))\nBUDGET, used, fixed = 5, 0, []\nfor f in ranked:\n    if used + f[3] <= BUDGET:\n        used += f[3]\n        fixed.append(f[0])\ntotal = sum(score(f) for f in FINDINGS)               # 18 + 7 + 4 = 29\ngot = sum(score(f) for f in FINDINGS if f[0] in fixed)  # 18 + 7 = 25\nprint(fixed, used, round(100 * got / total))          # [\'F9\', \'F4\'] 5 86',
      lang: 'python'
    }
  }
});
