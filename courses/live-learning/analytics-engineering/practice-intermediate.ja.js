/* Analytics Engineering track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'layers-dag': {
    quiz: [
      { q: 'ステージングモデルに入れるべきものはどれですか?',
        o: ['複数のソースをまたぐ結合', '1つのソーステーブルの列の名前変更と型変換', '取締役会向けの最終 KPI', 'ダッシュボードのフィルター'], a: 1,
        why: 'ステージングは、1つのソーステーブルの薄くきれいなコピーです: 良い名前、正しい型、軽いクリーニング。結合やビジネスルールはその後です。' },
      { q: '<code>analytics.stg_orders</code> ではなく <code>{{ ref(\'stg_orders\') }}</code> と書くのはなぜですか?',
        o: ['ウェアハウスで速く動くから', 'ほかのユーザーからテーブルを隠すから', 'SELECT が動くために必要だから', 'ツールが依存関係を知り、コードを開発用や本番用のスキーマに向けられるから'], a: 3,
        why: 'ref() はグラフ(作る順番、リネージ、影響範囲)を作り、環境ごとに正しいスキーマに解決されます。' },
      { q: 'レッスンのグラフで、stg_orders の下流にあるモデルはいくつですか?',
        o: ['2', '1', '4', '6'], a: 0,
        why: 'stg_orders は int_orders_paid に、それが fct_orders につながります。dim_customers とほかのステージングモデルは依存していません。' },
      { q: 'ダッシュボードが通常読むのはどの層ですか?',
        o: ['生のソース', 'ステージング', 'マート', '中間'], a: 2,
        why: 'マートには、ビジネス向けのファクトとディメンションがあります。それより前の層は部品であって、製品ではありません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> 新しいソーステーブル <code>crm.customers</code> には <code>cust_no</code>(テキスト)、<code>pref</code>、<code>created</code>(テキスト、ISO 形式の日付)の列があります。わかりやすい名前と適切な型を持つステージングモデル <code>stg_customers</code> を書いてください。',
      hint: 'ソースは1つ、結合なし。生テーブルには source() を使い、すべての列の名前を変え、テキストの列を CAST します。',
      solution: [
        '-- models/staging/stg_customers.sql',
        'SELECT CAST(cust_no AS INT)  AS customer_id,',
        '       pref                  AS prefecture,',
        '       CAST(created AS DATE) AS signed_up_on',
        "FROM {{ source('crm', 'customers') }}"
      ].join('\n'),
      lang: 'sql'
    }
  },

  'star-schema': {
    quiz: [
      { q: 'レッスンの <code>fct_order_lines</code> の粒度は何ですか?',
        o: ['顧客1人につき1行', '1日につき1行', '商品1つにつき1行', '注文明細1つにつき1行'], a: 3,
        why: '各行は1つの注文の1明細です。注文 101 には明細が2つあるので、2行あります。' },
      { q: 'ファクト(メジャー)はどの列ですか?',
        o: ['net_jpy', 'product_key', 'category', 'line_no'], a: 0,
        why: 'ファクトは足し合わせる数字です。product_key はディメンションへのキー、category は説明、line_no は行を識別します。' },
      { q: '注文レベルの送料 ¥500 が、6つの明細すべてにコピーされました。SUM の結果と、正しい値は?',
        o: ['¥2,000、正しくは ¥3,000', '¥3,000、正しくは ¥2,000', '¥500、正しくは ¥2,000', '¥3,000、正しくも ¥3,000'], a: 1,
        why: '6 明細 × ¥500 = ¥3,000。でも送料を払った注文は 4 件だけ: 4 × ¥500 = ¥2,000。注文レベルのファクトは注文の粒度に置きます。' },
      { q: '商品名とカテゴリを、ファクトの全行ではなく dim_product に置くのはなぜですか?',
        o: ['ファクトはテキストを持てないから', '結合できなくなるから', '説明が一度だけ保存され、変わっても一貫性が保たれるから', 'ディメンションのほうが挿入が速いから'], a: 2,
        why: 'ディメンションはイベントを一度だけ説明します。カテゴリ名を変えるときも、ファクトの何百万行ではなく1行を変えるだけです。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> <code>fct_order_lines</code> と <code>dim_date(date_key, month)</code> を使い、月別・カテゴリ別の純売上を求めるクエリを書いてください。',
      hint: 'ファクトを両方のディメンションとキーで結合し、2つの説明的な列で GROUP BY します。',
      solution: [
        'SELECT d.month, p.category, SUM(f.net_jpy) AS net_jpy',
        'FROM fct_order_lines f',
        'JOIN dim_date    d ON d.date_key = f.date_key',
        'JOIN dim_product p ON p.product_key = f.product_key',
        'GROUP BY d.month, p.category',
        'ORDER BY d.month, p.category;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'data-tests': {
    quiz: [
      { q: '注文 205 が2回読み込まれたのを捕まえるのはどのテストですか?',
        o: ['not_null', 'accepted_values', 'unique', 'relationships'], a: 2,
        why: 'unique は、列に同じ値が2回以上出てくると失敗します。' },
      { q: '顧客 <code>c99</code> が stg_customers にありません。それを捕まえるのはどのテストですか?',
        o: ['relationships', 'unique', 'not_null', 'accepted_values'], a: 0,
        why: 'relationships は、外部キーのように、すべての値が親テーブルに存在するかを確認します。' },
      { q: 'データテストは合格・不合格をどう決めますか?',
        o: ['テーブルを昨日のコピーと比べる', 'ルールを破る行を探すクエリを実行し、0行なら合格', 'テーブルのオーナーにメールで尋ねる', '列の型だけを確認する'], a: 1,
        why: '各テストは、失敗した行を返す SELECT にコンパイルされます。0行なら合格、1行でもあれば severity に応じて失敗か警告です。' },
      { q: 'severity が <code>error</code> のテストがビルドで失敗しました。下流の fct_orders はどうなりますか?',
        o: ['不正な行を含んだまま作られる', '削除される', '2回作られる', 'スキップされ、ダッシュボードには最後の正しいデータが残る'], a: 3,
        why: '上流のテストが error で失敗すると下流のモデルはスキップされ、ダッシュボードが守られます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> モデル <code>fct_payments</code> には <code>payment_id</code>、<code>order_id</code>、<code>method</code>(card、konbini、bank のいずれか)があります。YAML のテストを書いてください: payment_id は一意で空でないキー、order_id は fct_orders に存在すること、method は3つの値のいずれかで、違う場合は警告だけにします。',
      hint: '4つの組み込みテストを使います。severity: warn は accepted_values テストの config の下に置きます。',
      solution: [
        'models:',
        '  - name: fct_payments',
        '    columns:',
        '      - name: payment_id',
        '        data_tests: [unique, not_null]',
        '      - name: order_id',
        '        data_tests:',
        '          - relationships:',
        "              to: ref('fct_orders')",
        '              field: order_id',
        '      - name: method',
        '        data_tests:',
        '          - accepted_values:',
        "              values: ['card', 'konbini', 'bank']",
        '              config:',
        '                severity: warn'
      ].join('\n'),
      lang: 'yaml'
    }
  }
});
