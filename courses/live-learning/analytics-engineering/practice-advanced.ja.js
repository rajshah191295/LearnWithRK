/* Analytics Engineering track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'incremental': {
    quiz: [
      { q: 'fct_events には 1,200,000 行の日が 730 日分あります。フル再構築では何行をスキャンしますか?',
        o: ['1,200,000', '4,800,000', '876,000,000', '8,760,000'], a: 2,
        why: '730 × 1,200,000 = 876,000,000 行。1日分を足すだけでも、毎回です。' },
      { q: '<code>is_incremental()</code> は最初の実行で何を返しますか?',
        o: ['テーブルがまだないので false', '常に true', 'エラー', '新しい行の数'], a: 0,
        why: '既存のテーブルがないのでフィルターは飛ばされ、全履歴が作られます。2回目以降は true を返し、新しい行だけを読みます。' },
      { q: 'イベント e-7781 は 12/22 に起き、12/24 に届きました。単純な <code>&gt; MAX(event_at)</code> のフィルターはなぜ見逃したのですか?',
        o: ['そのイベントに event_id がなかった', 'その event_at が、読み込み済みの最新行より古かった', '遅延イベントはウェアハウスが削除する', 'モデルがフルリフレッシュモードで動いた'], a: 1,
        why: 'MAX(event_at) はすでに 12/24 で、12/22 はそれより大きくありません。ルックバック期間が直近の日を読み直して拾います。' },
      { q: '3日間のルックバックを使うとき、なぜ <code>unique_key=\'event_id\'</code> を加えるのですか?',
        o: ['モデルを並列で動かすため', 'テーブルを並べ替えるため', 'テーブルを圧縮するため', '読み直した行が重複して挿入されず、マージされるように'], a: 3,
        why: 'ルックバックはテーブルにすでにある行を読み直します。一意キーがあれば、二重に追加されずその場で更新されます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> <code>stg_page_views</code> には <code>view_id</code>、<code>user_id</code>、<code>viewed_at</code> があります。モバイルの閲覧は最大2日遅れて届くことがあります。正しさを保つインクリメンタルモデル <code>fct_page_views</code> を書いてください。',
      hint: 'materialized を incremental にし、unique_key を設定します。is_incremental() のブロックで、遅れより少し長いルックバックを viewed_at から引いて絞り込みます。',
      solution: [
        "{{ config(materialized='incremental', unique_key='view_id') }}",
        'SELECT view_id, user_id, viewed_at',
        "FROM {{ ref('stg_page_views') }}",
        '{% if is_incremental() %}',
        'WHERE viewed_at > (',
        "  SELECT MAX(viewed_at) - INTERVAL '3 days'",
        '  FROM {{ this }})',
        '{% endif %}'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'scd-snapshots': {
    quiz: [
      { q: 'SCD タイプ1とタイプ2の違いは何ですか?',
        o: ['タイプ1はファクト用、タイプ2はディメンション用', 'タイプ1は履歴を残し、タイプ2は残さない', 'タイプ1は古い値を上書きし、タイプ2は変更ごとに有効期間つきの新しい行を追加する', '実際には違いはない'], a: 2,
        why: 'タイプ2は古い行を閉じ(valid_to)、新しい行を挿入するので、過去のどのバージョンとも結合できます。' },
      { q: 'レッスンで、8月の注文(¥3,000)は時点結合でどう計上されますか?',
        o: ['Free プラン', 'Premium プラン', '除外される', '両方のプランに分割'], a: 0,
        why: '2026-08-15 に有効だったバージョンは Free でした(2026-04-10 から 2026-10-01 まで有効)。' },
      { q: 'スナップショットの行で <code>dbt_valid_to IS NULL</code> は何を意味しますか?',
        o: ['行が壊れている', 'ソースで行が削除された', '一度もチェックされていない', '現在のバージョンである'], a: 3,
        why: '開いているバージョンにはまだ終了日がありません。結合の OR … IS NULL の条件で、現在の注文がそれに一致します。' },
      { q: 'ある顧客が同じ日の 10:00 にプランを変え、15:00 に元に戻しました。夜間のスナップショットは何を記録しますか?',
        o: ['両方の変更を正確な時刻つきで', '変更なし。各実行時点の状態しか見ないから', '10:00 の変更だけ', 'エラー'], a: 1,
        why: 'スナップショットは各実行時点の状態を比べます。実行の間に変更されて元に戻った内容は見えません。重要なら変更ログや CDC を使いましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> テーブル <code>products_snapshot</code>(product_id、price_jpy、dbt_valid_from、dbt_valid_to)が価格の履歴を記録しています。<code>fct_order_lines</code> の各注文明細を、<b>注文した時点で</b>適用されていた価格とともに返すクエリを書いてください。',
      hint: 'product_id と時点で結合します: ordered_at が valid_from と valid_to の間にあること。開いている行(valid_to が NULL)も含めます。',
      solution: [
        'SELECT f.order_id, f.line_no, s.price_jpy',
        'FROM fct_order_lines f',
        'JOIN products_snapshot s',
        '  ON f.product_id = s.product_id',
        ' AND f.ordered_at >= s.dbt_valid_from',
        ' AND (f.ordered_at < s.dbt_valid_to',
        '      OR s.dbt_valid_to IS NULL);'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'semantic-metrics': {
    quiz: [
      { q: '月 1,000 セッション / 30 注文、火 200 / 20、水 800 / 24。3日間の本当のコンバージョン率はいくつですか?',
        o: ['5.3%', '3.0%', '10.0%', '3.7%'], a: 3,
        why: '総注文数 ÷ 総セッション数 = 74 ÷ 2,000 = 3.7%。日次率を平均すると 5.3% になり、静かな火曜日を重く見すぎます。' },
      { q: '日次率の平均はなぜ誤解を招くのですか?',
        o: ['トラフィックに関係なく、どの日も同じ重みになる', 'SQL では率を平均できない', '週末を無視する', '丸めるのが早すぎる'], a: 0,
        why: '200 セッションの日が 1,000 セッションの日と同じだけ数えられます。率はすべてのセッションを同じ重みで扱う必要があります。' },
      { q: 'セマンティックレイヤーは、週の粒度で比率指標をどう計算しますか?',
        o: ['保存された日次の比率を平均する', '最新の日の比率を選ぶ', '週の分子と分母をそれぞれ合計してから割る', '各ツールに計算させる'], a: 2,
        why: '比率は部品のまま保存され最後に割られるので、どの粒度でも答えが正しくなります。' },
      { q: 'ツールがセマンティックレイヤーに <code>conversion_rate</code> を名前で問い合わせる主な利点は何ですか?',
        o: ['ダッシュボードの画像が速く読み込まれる', 'どのツールも同じ答えを得て、変更は一か所で済む', 'ウェアハウスが不要になる', '指標が暗号化される'], a: 1,
        why: '定義は1つ。オーナーがいてレビューされ、BI、スプレッドシート、ノートブック、AI アシスタントで同じように使われます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> テーブル <code>fct_daily_traffic(day, channel, sessions, orders)</code> があります。2026年12月のチャネル別の正しいコンバージョン率を求める SQL を書いてください。',
      hint: '保存された率を平均してはいけません。チャネルごとに注文数とセッション数を合計してから割り、ゼロ除算を防ぎましょう。',
      solution: [
        'SELECT channel,',
        '       SUM(orders) * 1.0 / NULLIF(SUM(sessions), 0) AS conversion_rate',
        'FROM fct_daily_traffic',
        "WHERE day >= DATE '2026-12-01' AND day < DATE '2027-01-01'",
        'GROUP BY channel;'
      ].join('\n'),
      lang: 'sql'
    }
  }
});
