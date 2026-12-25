/* Serverless on AWS track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'flash-sale-incident': {
    quiz: [
      { q: '10:01、Lambda のメトリクスは正常なのにチェックアウトが失敗しています。チームは何を見つけましたか？', o: ['アカウントの同時実行数の上限に達した', 'API Gateway が停止していた', 'DynamoDB が 1 つのホットなパーティションキーへの書き込みをスロットリングした', 'Lambda のコードに構文エラーがあった'], a: 2,
        why: '座席の確保がすべて EVENT#1001 を使っていました。1 つのパーティションが受けられるのは毎秒約 1,000 件の書き込みで、3,000 件が届きました。' },
      { q: '毎秒 3,000 件の書き込みを 10 個のシャードキーに分散します。各キーはおよそ何件の書き込みを受けますか？', o: ['300', '30', '1,000', '3,000'], a: 0,
        why: '3,000 ÷ 10 = キーあたり 300 件で、パーティションあたりの上限を十分に下回ります。' },
      { q: 'リトライが障害を悪化させたのはなぜですか？', o: ['DynamoDB ではリトライが許されていないから', '指数バックオフを使ったから', 'DLQ に送られたから', 'ジッターがなく、数千のクライアントが同じ瞬間にリトライしたから'], a: 3,
        why: 'ランダムなジッターがないと、リトライが揃って新たなトラフィックの波になります。ジッター付きのバックオフで分散させます。' },
      { q: 'ポストモーテムを「ブレームレス（非難しない）」にするものは何ですか？', o: ['誰も記録を残さない', 'システムとプロセスがなぜ障害を許したのかを問い、担当者付きのアクションを挙げる', 'マネージャーとだけ共有する', '最後にデプロイしたエンジニアの名前を挙げる'], a: 1,
        why: 'ブレームレスなレビューは原因と対策に集中するので、人々が問題を率直に報告でき、同じ障害が繰り返されません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>「フルジッター」付き指数バックオフ（0 から base × 2<sup>n</sup> の間でランダム、上限 10 秒）で 1〜5 回目のリトライ待ち時間を返す Python のヘルパーと、座席番号を 10 個のシャードキーのいずれかに対応させる関数を書いてください。',
      hint: 'random.uniform(0, min(cap, base * 2 ** n)) を使います。シャードには座席番号をシャード数で割った余りを使います。',
      solution: 'import random\n\ndef waits(base=0.2, cap=10.0, attempts=5):\n    return [random.uniform(0, min(cap, base * 2 ** n)) for n in range(attempts)]\n\ndef shard_key(event_id, seat_no, shards=10):\n    return f"EVENT#{event_id}#{seat_no % shards}"\n\nprint([round(w, 2) for w in waits()])\nprint(shard_key(1001, 4527))   # EVENT#1001#7',
      lang: 'python'
    }
  },
  'cost-review': {
    quiz: [
      { q: 'レッスンの例の価格で、平均 50 rps の Lambda + HTTP API の月額はいくらですか？', o: ['$14.86', '$148.61', '$300.00', '$371.52'], a: 3,
        why: '1 億 2,960 万リクエスト：リクエスト $25.92 + コンピュート $216.00 + API $129.60 = $371.52。' },
      { q: '$300 定額のコンテナ構成との損益分岐点はどこですか？', o: ['約 2 rps', '平均で約 40 rps', '約 400 rps', '存在しない。サーバーレスが常に安い'], a: 1,
        why: '1 rps は月に約 $7.43 なので、$300 ÷ $7.43 ≈ 40 rps。それを超えると、安定した負荷では常時稼働の容量が有利になります。' },
      { q: 'Lambda のコンピュート単価を約 20% 下げる、手軽な変更はどれですか？', o: ['アーキテクチャを arm64（Graviton）に切り替える', 'メモリを 10 GB に上げる', 'HTTP API の代わりに REST API を使う', 'プロビジョニングされた同時実行をオンにする'], a: 0,
        why: 'arm64 は GB 秒あたりの価格が低く、例では 50 rps で $371.52 ではなく $328.32 になります。' },
      { q: '50 rps でも推奨がサーバーレスのままだったのはなぜですか？', o: ['コンテナでは Python を動かせないから', 'AWS は小さなチームにコンテナを許可していないから', 'コンテナに必要な追加のエンジニア工数が、わずかな料金差より高くつくから', 'サーバーレスは常に速いから'], a: 2,
        why: '総コストには人も含まれます。パッチ適用やスケーリング作業に月数人日かかれば、約 $72 の差を上回ります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>あるクライアントの API は平日 09:00〜18:00 に平均 8 rps で、それ以外の時間はほぼゼロです（月 22 営業日）。レッスンの価格、0.5 GB、0.2 秒を使って月額のサーバーレスコストを計算し、$300 のコンテナ案と比べてください。',
      hint: 'リクエスト数 = 8 × 3,600 × 9 × 22。あとは同じ 3 つの料金要素を当てはめます。',
      solution: 'REQ, GBS, API = 0.20 / 1e6, 0.0000166667, 1.00 / 1e6\nn = 8 * 3600 * 9 * 22                      # 5,702,400 requests\ncost = n * REQ + 0.5 * 0.2 * n * GBS + n * API\nprint(n, round(cost, 2))                   # 5702400 16.35 -> far below $300',
      lang: 'python'
    }
  },
  'japan-project': {
    quiz: [
      { q: 'クライアントは会員データを日本国内に置くことと、災害対策を求めています。合う構成はどれですか？', o: ['東京がプライマリ、シンガポールにレプリカ', '東京（ap-northeast-1）がプライマリ、大阪（ap-northeast-3）にレプリカ', 'リージョンは 1 つだけ、毎日スクリーンショットを取る', '価格が安いので us-east-1 をプライマリにする'], a: 1,
        why: 'AWS には日本に 2 つのリージョンがあるので、データを国内に置いたまま 2 つ目の拠点を持てます。' },
      { q: '稟議（ringi）とは何ですか？', o: ['日本のデータ保護法', 'AWS のサポートプラン', '提案書を回覧して承認を得る、日本企業の社内承認プロセス', 'ポイントカードの一種'], a: 2,
        why: 'そのための時間と資料を計画しましょう。スコープ、コスト、リスク、スケジュールがあれば承認が進みやすくなります。' },
      { q: 'ポイントは毎月失効します。最も合うサーバーレスの部品はどれですか？', o: ['Step Functions のワークフローを開始する EventBridge のスケジュール', '1 か月スリープする Lambda 関数', 'EC2 インスタンス上の cron ジョブ', 'API Gateway のキャッシュ'], a: 0,
        why: 'スケジュールがフローを開始し、Step Functions がバッチのステップ、リトライ、履歴を扱います。' },
      { q: '日本の大企業向けの計画で、最も過小評価されがちな項目はどれですか？', o: ['Lambda のランタイム選び', 'DynamoDB テーブルの命名', '最初のハンドラーを書くこと', '承認とセキュリティレビューの期間、提出する証跡の準備'], a: 3,
        why: '詳細なセキュリティチェックリストと承認には実際に時間がかかります。レッスンの計画ではレビューと負荷試験に 2 週間を確保しています。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>Minato Mart の稟議書に添付するリスク一覧を書いてください。リスクを 5 つ、それぞれに発生可能性（low/medium/high）、影響、対策を付けます。表にできるよう、Python の dict のリストにしましょう。',
      hint: '日曜のピーク、東京リージョンの障害、個人データ、セキュリティレビューの日程、店舗スタッフへの定着について考えましょう。',
      solution: 'RISKS = [\n  {"risk": "Sunday flyer peak overloads writes", "lh": "medium", "impact": "high",\n   "mitigation": "load test at 2x, SQS buffer, alarms"},\n  {"risk": "Tokyo Region problem", "lh": "low", "impact": "high",\n   "mitigation": "global table in Osaka, tested failover runbook"},\n  {"risk": "Personal data handling questioned", "lh": "medium", "impact": "high",\n   "mitigation": "legal review against APPI guidance, data map, encryption"},\n  {"risk": "Security review takes longer", "lh": "high", "impact": "medium",\n   "mitigation": "start checklist in week 3, keep evidence as we build"},\n  {"risk": "Store staff unsure how to help members", "lh": "medium", "impact": "medium",\n   "mitigation": "pilot in 10 stores, short guide in Japanese"},\n]\nfor r in RISKS:\n    print(f"{r[\'risk\']:<42} {r[\'lh\']:<7} {r[\'impact\']:<7} {r[\'mitigation\']}")',
      lang: 'python'
    }
  }
});
