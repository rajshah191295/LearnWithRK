/* API Design track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons (realworld.js).
 * Sakura Mart, Hikari Books and all names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'client-team-spec': {
    quiz: [
      { q: 'クライアント向けの仕様書を OpenAPI ファイルから生成するのはなぜですか？', o: ['クライアントは YAML を読めないから', 'レビュー済みの文書と実際の契約が食い違わないようにするため', 'Excel ファイルの方が小さいから', '日本の法律で義務付けられているから'], a: 1,
        why: 'ソースは一つ、出力は複数。手作業で編集したコピーは古くなります。（これは一般的な慣行であり、法的なルールではありません。）' },
      { q: '質疑応答表は何に使いますか？', o: ['番号付きの質問、担当者、期限、回答を追跡するため', 'サーバー費用を一覧にするため', 'テスト結果を記録するため', 'リリースノートを書くため'], a: 0,
        why: 'Q&A ログにより、すべての決定を追跡できます。これはレビューと検収で重要です。' },
      { q: '日本時間の瞬間を曖昧さなく表す値はどれですか？', o: ['2026-04-01 09:00', '04/01 9am', '2026-04-01T09:00:00+09:00', '4月1日の朝'], a: 2,
        why: 'オフセット付きの ISO 8601 なら瞬間が確定します。単なる日付はカレンダー上の日を表すもので、瞬間ではありません。' },
      { q: 'v1.0 の承認後、クライアントが新しい任意フィールドを求めてきました。正しい進め方はどれですか？', o: ['承認済みの文書を黙って編集する', 'すべての変更を断る', 'すぐに v2.0 を始める', '変更として記録し、追加的に加え、改訂履歴の行を付けて v1.1 を発行する'], a: 3,
        why: '追加的な変更なら互換性が保たれます。改訂履歴は、承認済みのベースラインから何が変わったかを示します。' }
    ],
    tryit: {
      task: '日本のクライアント向けに API プロジェクトを始めます。<code>openapi.yaml</code> の冒頭に置く規約ブロックと、最初の改訂履歴および Q&amp;A の項目を書いてください。',
      hint: '命名、エラー、日時と日付、ページネーション、認証を扱い、そのうえでドラフトの改訂行と、担当者付きの実際の未解決質問を 2 つ書きます。',
      solution: [
        '# conventions (to agree in the first review)',
        '#  fields  camelCase · ids are strings',
        '#  errors  RFC 9457 application/problem+json',
        '#  times   ISO 8601 with offset (+09:00)',
        '#  dates   YYYY-MM-DD for business days',
        '#  paging  cursor, limit default 20, max 100',
        '#  auth    bearer token, scopes per resource',
        '# 改訂履歴',
        '#  0.1  2026-04-01  first draft  (vendor)',
        '# 質疑応答表',
        '#  Q1  Must points update in real time?   owner: client  due 04-05',
        '#  Q2  Which timezone do reports use?     owner: client  due 04-05'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'breaking-change-incident': {
    quiz: [
      { q: '障害中にサーバーのダッシュボードが緑のままだったのはなぜですか？', o: ['監視がオフになっていたから', 'API は正しい 200 レスポンスを返しており、失敗は古いアプリバージョンの中で起きていたから', 'ロールバックで隠れたから', 'クラッシュは常に 5xx として報告されるから'], a: 1,
        why: '破壊的変更はサーバー側では成功していることが多いです。アプリバージョン別のクライアント側エラーを見て初めてわかります。' },
      { q: 'アクティブユーザー 120,000 人のうち 38% が旧バージョンです。影響を受けたのは何人ですか？', o: ['38,000', '74,400', '120,000', '45,600'], a: 3,
        why: '120,000 × 0.38 = 45,600.' },
      { q: 'フィールド名を安全に変更する方法はどれですか？', o: ['拡張（両方を送る）し、クライアントを移行させ、その後縮小（古い方を削除）する', '静かな夜に名前を変更する', '名前を変更し、同じ日に全アプリへ強制アップデートさせる', '何も変更しない'], a: 0,
        why: '拡張–移行–縮小なら、どの段階でもすべてのクライアントが動き続けます。' },
      { q: '人を責めるのではなく、仕組みを直すフォローアップはどれですか？', o: ['エンジニアへの警告', 'シニアだけがデプロイできるというルール', 'CI での OpenAPI 差分チェックとコンシューマーのコントラクトテスト', '年間のリリース回数を減らす'], a: 2,
        why: '自動チェックなら、誰が書いても次の名前変更を検出できます。ブレームレスなポストモーテムはプロセスに焦点を当てます。' }
    ],
    tryit: {
      task: 'この障害の短いポストモーテム要約を書いてください：影響、タイムライン（5 行）、根本原因、担当者付きの 3 つのアクション。',
      hint: 'レッスンの数字を使ってください。根本原因は人ではなく、チェックの欠如です。',
      solution: [
        '# Postmortem: order history crash (API 2.8)',
        '# impact: ~45,600 users (38% on app <= 5.1), 52 min',
        '# 10:00 API 2.8 deployed (total -> totalAmount)',
        '# 10:05 crash rate on order screen jumps to ~38%',
        '# 10:40 support tickets spike; deploy suspected',
        '# 10:52 rollback to 2.7',
        '# 11:10 crash rate normal',
        '# root cause: no breaking-change check; no tests',
        '#   from the app versions\' point of view',
        '# actions:',
        '#  1 OpenAPI diff fails CI on breaking  (backend lead)',
        '#  2 consumer contract tests per app    (mobile lead)',
        '#  3 crash alerts split by app version  (SRE)'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'api-review-checklist': {
    quiz: [
      { q: 'POST /getCustomerPoints はデータを読み取ります。どのチェック項目で不合格になりますか？', o: ['ドキュメントだけ', '命名（パスに動詞）とメソッド（安全な読み取りに POST）', 'レート制限だけ', 'なし'], a: 1,
        why: 'GET /customers/{customerId}/points とすべきです。名詞のパスと、安全でキャッシュ可能なメソッドです。' },
      { q: '有効なトークンさえあれば、id を変えるだけで任意の顧客のポイントを読めてしまいます。これは何と呼ばれますか？', o: ['レート制限', 'オーバーフェッチ', 'オブジェクトレベル認可の不備（BOLA）', 'キャッシュポイズニング'], a: 2,
        why: '認証だけでは不十分です。リクエストごとに、その特定のオブジェクトへのアクセス権を確認する必要があります。' },
      { q: 'リンターで自動チェックできる項目はどれですか？', o: ['リソースがクライアントの本当のニーズに合っているか', 'ビジネスの優先順位', '契約交渉', '命名スタイル、使われているステータスコード、エラースキーマと例の有無'], a: 3,
        why: '機械的なチェックを自動化すれば、人のレビューは意味に集中できます。' },
      { q: 'API をレビューするのに最もコストが低いタイミングはいつですか？', o: ['コードを書く前、仕様の段階', '最初のクライアントリリースの後', '負荷テスト中', '最初の障害の後'], a: 0,
        why: 'YAML ファイルの変更は数分で済みますが、リリース済みの契約の変更には移行が必要です。' }
    ],
    tryit: {
      task: 'この提案を 9 項目のチェックリストでレビューし、修正版を書いてください：<code>GET /deleteCoupon?code=SPRING26</code> が <code>200 {"ok": false, "msg": "not found"}</code> を返します。',
      hint: '削除にはどのメソッドを使うべきですか？ コードはどこに置くべきですか？ 「見つからない」はどう表すべきですか？',
      solution: [
        '# fails: naming, method (GET must be safe), status & errors',
        'DELETE /coupons/SPRING26',
        '-> 204 No Content',
        '-> 404 Not Found',
        '   Content-Type: application/problem+json',
        '   { "type": "https://fern.example/probs/no-coupon",',
        '     "title": "Coupon not found", "status": 404 }',
        'security: [ { bearer: [coupons:write] } ]',
        '# idempotent: a second DELETE returns 404, state unchanged'
      ].join('\n'),
      lang: 'yaml'
    }
  }
});
