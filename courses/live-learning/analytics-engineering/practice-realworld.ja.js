/* Analytics Engineering track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'fanout-incident': {
    quiz: [
      { q: '経理から、売上が一晩で 60% 増えたと報告がありました。最初の一歩は?',
        o: ['先週の変更をすべてロールバックする', 'モデルをソースと比べて、数字が本物か確かめる', 'ダッシュボードを削除する', '自然に直るか1日待つ'], a: 1,
        why: 'まずトリアージ: ソースは注文 4 件で ¥15,000 だったので、データは正しく、モデルがまちがっていました。' },
      { q: 'プロモコードとの結合で、なぜ売上が膨らんだのですか?',
        o: ['プロモコードが価格を下げるから', '結合でまちがった通貨を使ったから', '1つの注文に複数のコードがありえるので、注文の行がコードごとに繰り返されたから', 'LEFT JOIN は常に行を2倍にするから'], a: 2,
        why: '1対多の結合は「1」の側を繰り返します。すると SUM(net_jpy) が O1 と O4 を2回数え、¥15,000 ではなく ¥24,000 になります。' },
      { q: 'fct_orders を注文1つにつき1行に保つ修正はどれですか?',
        o: ['先にプロモコードを注文ごとに集計し、それから結合する', '最終結果に SELECT DISTINCT を使う', '売上を 1.6 で割る', 'order_id 列を削除する'], a: 0,
        why: '結合する前に、多の側を注文の粒度にまとめます。DISTINCT は問題を隠し、行の中身が違うと壊れることがあります。' },
      { q: 'マージ前に PR #212 を失敗させられたのはどのガードですか?',
        o: ['promo_code の not_null テスト', 'より速いウェアハウス', 'ダッシュボードの色のアラート', 'CI で動く fct_orders.order_id の unique テスト'], a: 3,
        why: '注文 4 件に対して 6 行あったので、order_id はもう一意ではありませんでした。プルリクエストでそのテストを動かしていれば、マージを止められました。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> <code>fct_orders.net_jpy</code> の合計が <code>stg_orders.net_jpy</code> の合計と違うときに行を返す(失敗する)突き合わせチェックを書いてください。',
      hint: '両方の合計をサブクエリで計算し、等しくないときだけ選択します。0行ならテストは合格です。',
      solution: [
        '-- tests/assert_fct_orders_matches_staging.sql',
        'SELECT f.total AS fct_total, s.total AS stg_total',
        'FROM (SELECT SUM(net_jpy) AS total FROM {{ ref(\'fct_orders\') }}) f',
        'CROSS JOIN (SELECT SUM(net_jpy) AS total FROM {{ ref(\'stg_orders\') }}) s',
        'WHERE f.total <> s.total;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'warehouse-cost': {
    quiz: [
      { q: 'ウェアハウスの請求額を減らすよう頼まれたら、最初に何をしますか?',
        o: ['すべてのモデルをインクリメンタルにする', '全員を小さいウェアハウスに切り替える', 'クエリ履歴から、モデル別・チーム別のコストを測る', '古いテーブルを削除する'], a: 2,
        why: 'まず測ります。レッスンでは、1つのモデルが ¥800,000 の請求の半分以上を占めていました。' },
      { q: 'fct_events はなぜそれほど高かったのですか?',
        o: ['毎時、2年分のイベントを一から作り直していた', '列が多すぎた', 'ビューを使っていた', '経理がクエリしていた'], a: 0,
        why: '全履歴のフル再構築が1日 24 回。ルックバックつきのインクリメンタルで ¥420,000 から ¥80,000 に下がりました。' },
      { q: 'イベント日でパーティション分割すると、なぜダッシュボードのコストが下がるのですか?',
        o: ['ダッシュボードの画像を圧縮するから', 'すべてのクエリを永遠にキャッシュするから', '古いパーティションを削除するから', '直近7日分のクエリが、ほかのパーティションを飛ばすから'], a: 3,
        why: 'パーティションプルーニングとは、フィルターが一致しうるパーティションだけをエンジンが読むことです。' },
      { q: 'fct_revenue はなぜ毎日のフル再構築のままにしたのですか?',
        o: ['最も高いモデルだったから', '小さく、月末に経理が完全に正しい値を必要とするから', 'インクリメンタルモデルは金額を扱えないから', 'CFO が名指しで頼んだから'], a: 1,
        why: 'コストは複数の目標の1つにすぎません。まちがった数字の代償が計算コストより大きいところでは、正しさが優先です。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> ビュー <code>warehouse_query_history(query_tag, started_at, cost_jpy)</code> が全クエリを記録しています。2026年11月に最も高かったクエリタグ上位5つと、合計に占める割合を求める SQL を書いてください。',
      hint: 'タグでグループ化してコストを合計し、割合には全行に対するウィンドウ SUM を使います。コスト順に並べ、5件に絞ります。',
      solution: [
        'SELECT query_tag,',
        '       SUM(cost_jpy) AS cost_jpy,',
        '       ROUND(100.0 * SUM(cost_jpy) / SUM(SUM(cost_jpy)) OVER (), 1) AS share_pct',
        'FROM warehouse_query_history',
        "WHERE started_at >= TIMESTAMP '2026-11-01'",
        "  AND started_at <  TIMESTAMP '2026-12-01'",
        'GROUP BY query_tag',
        'ORDER BY cost_jpy DESC',
        'LIMIT 5;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'japan-client': {
    quiz: [
      { q: '注文 A は 2026-03-31 16:30 UTC に入りました。日本での日付は?',
        o: ['2026-03-31', '2026-03-30', '2026-04-01', '2026-04-02'], a: 2,
        why: 'JST は UTC+9: 16:30 + 9時間 = 翌日の 01:30、4月1日です。' },
      { q: '4月〜3月で、開始年の名前をつける年度の場合、2027年2月15日はどの年度ですか?',
        o: ['2026', '2027', '2025', '2028'], a: 0,
        why: '1月〜3月は、前年の4月に始まった年度に属します: 2026年4月〜2027年3月が 2026年度です。' },
      { q: '急須が税込 ¥5,500 で売られています。税抜価格はいくらですか?',
        o: ['¥5,093', '¥4,950', '¥5,060', '¥5,000'], a: 3,
        why: '茶器は標準税率 10%: 5,500 ÷ 1.10 = 5,000。茶葉なら軽減税率 8% を使います。' },
      { q: 'jst_date と fiscal_year はどこで計算すべきですか?',
        o: ['各ダッシュボードで', '一度だけ、すべてのモデルが結合する共通の dim_date で', 'ソースのアプリの DB で', '経理チームがスプレッドシートで'], a: 1,
        why: '共通のディメンションがあれば、すべてのモデルがカレンダーについて一致し、各クエリでルールを繰り返さずに済みます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> <code>dim_date</code> の行の SQL を書いてください: 列 <code>d</code>(JST の日付)から、<code>fiscal_year</code>(4月始まり、開始年の名前)と <code>fiscal_quarter</code>(Q1 = 4月〜6月)を加えます。',
      hint: '4月が1月目になるよう月をずらします: ((month + 8) % 12) + 1。四半期は (ずらした月 − 1) / 3 + 1 です。',
      solution: [
        'SELECT d AS jst_date,',
        '       CASE WHEN EXTRACT(MONTH FROM d) >= 4',
        '            THEN EXTRACT(YEAR FROM d)',
        '            ELSE EXTRACT(YEAR FROM d) - 1 END AS fiscal_year,',
        "       'Q' || CAST(FLOOR(((CAST(EXTRACT(MONTH FROM d) AS INT) + 8) % 12) / 3) + 1 AS INT) AS fiscal_quarter",
        'FROM calendar_days;',
        '-- 4月: (4 + 8) % 12 = 0 -> Q1;  1月: (1 + 8) % 12 = 9 -> Q4'
      ].join('\n'),
      lang: 'sql'
    }
  }
});
