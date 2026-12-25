/* Clean Code & Refactoring track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lessons (Hoshi Bento is a fictional company). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'naming': {
    quiz: [
      { q: '円で注文の合計を返す関数として、<code>calc(d, f)</code> の置き換えに最も良い名前は？', o: ['<code>calculate(d, f)</code>', '<code>order_total_yen(lines, is_delivery)</code>', '<code>do_order(data, flag)</code>', '<code>ot(l, b)</code>'], a: 1,
        why: '結果とその単位を名前にしており、2 つの引数も中身を語っています。<code>calculate</code> や <code>do_order</code> は、何か仕事をすると繰り返しているだけです。' },
      { q: '注文が配達かどうかを表す真偽値には、どう名前を付けるべきですか？', o: ['<code>delivery</code>', '<code>delivery_flag</code>', '<code>not_pickup</code>', '<code>is_delivery</code>'], a: 3,
        why: 'はい/いいえの質問は <code>if is_delivery:</code> の中で自然に読めます。<code>delivery</code> はオブジェクトかもしれず、<code>not_pickup</code> のような否定形は条件を読みにくくします。' },
      { q: 'ある変数は 2 行のループの中だけで使われます。名前の長さはどうするべきですか？', o: ['<code>i</code> のように短くてよい', '少なくとも 3 語', '<code>int_counter</code> のように型を含める必要がある', 'モジュール名と同じ'], a: 0,
        why: '名前の長さはスコープに合わせます。小さなスコープはひと目で読め、ファイルをまたぐ名前はすべてを語る必要があります。' },
      { q: 'チームのコードには <code>fetch_order</code>、<code>get_customer</code>、<code>retrieve_menu</code> があり、どれも同じ種類の検索をしています。何が問題ですか？', o: ['短すぎる', '一つの概念に三つの言葉があると、読み手は振る舞いが違うと思ってしまう', '関数名を動詞で始めてはいけない', '問題ない：多様さは読み手の助けになる'], a: 1,
        why: '一つの概念に一つの言葉を選んで使い続けます。違う言葉は違う振る舞い（ネットワーク呼び出し、キャッシュなど）を連想させ、読み手を誤解させます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>def p(a, b): return a * (1 - b / 100)</code> のすべての名前を変えてください。<code>a</code> は円の価格、<code>b</code> はパーセントの割引です。振る舞いは保ちます。',
      hint: '結果に名前を付け、名前に単位を入れ、一つの例で出力が変わらないことを確かめます。',
      solution: 'def discounted_price_yen(price_yen, discount_percent):\n    return price_yen * (1 - discount_percent / 100)\n\nprint(discounted_price_yen(2180, 10))  # 1962.0',
      lang: 'python'
    }
  },
  'small-functions': {
    quiz: [
      { q: '分割前、<code>process_order</code> はいくつの仕事をしていましたか？', o: ['1 つ', '2 つ', '4 つ', '14 個'], a: 2,
        why: '入力のチェック、合計、レシートの整形、保存の 4 つです。「そして」テストでは「そして」が 3 つ出てきました。' },
      { q: '「そして」テストとは何ですか？', o: ['関数の説明に「そして」が必要なら、おそらく複数の仕事をしている', 'すべての <code>and</code> 演算子に括弧があるかを調べるテスト', '関数は引数を 2 つ持たなければならないというルール', '2 つの関数を一緒に動かすユニットテスト'], a: 0,
        why: '関数を一文で説明すると余分な仕事が見えてきます。「そして」はたいてい別の責任の印です。' },
      { q: '分割後、上位の <code>process_order</code> は何のように読めますか？', o: ['ファイルの全行を回るループ', 'コメントの一覧', '設定ファイル', '目次：名前の付いた 4 つのステップ'], a: 3,
        why: '<code>check_order</code>、<code>order_total_yen</code>、<code>format_receipt</code>、<code>save_receipt</code> を、一つの詳しさのレベルで上から順に呼びます。' },
      { q: 'コードを<b>悪く</b>する分け方はどれですか？', o: ['<code>format_receipt</code> を抽出する', '適当な行番号で <code>part1()</code>、<code>part2()</code>、<code>part3()</code> に分ける', 'ファイル書き込みを <code>save_receipt</code> に移す', '<code>process_order</code> を入口として残す'], a: 1,
        why: '小さな関数が役立つのは、それぞれに本当の仕事と意味のある名前があるときだけです。適当な分割は、読み手を無駄にあちこち飛ばせます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> この関数は数量の検証と価格の計算を一度に行っています。名前の良い 2 つの関数と、短い上位の関数に分けてください。<br><code>def buy(q, p):<br>&nbsp;&nbsp;if q &lt;= 0 or q &gt; 20: raise ValueError("bad qty")<br>&nbsp;&nbsp;return q * p</code>',
      hint: '一つはチェック、一つは計算。上位の関数がそれらを順に呼びます。',
      solution: 'MAX_BOXES = 20\n\ndef check_quantity(quantity):\n    if quantity <= 0 or quantity > MAX_BOXES:\n        raise ValueError("bad quantity")\n\ndef line_total_yen(quantity, unit_price_yen):\n    return quantity * unit_price_yen\n\ndef buy(quantity, unit_price_yen):\n    check_quantity(quantity)\n    return line_total_yen(quantity, unit_price_yen)\n\nprint(buy(2, 680))  # 1360',
      lang: 'python'
    }
  },
  'comments': {
    quiz: [
      { q: 'コードは 10:30 なのに、コメントには締め切りが 10:00 と書かれていました。これはどんなコメントですか？', o: ['「なぜ」のコメント', 'docstring', '古くなった（期限切れの）コメント', 'TODO'], a: 2,
        why: '2025 年にコードは変更・テストされましたが、コメントはされませんでした。コメントは実行されないので、ずれていき、うそをつくことがあります。' },
      { q: '存在する価値のあるコメントはどれですか？', o: ['<code>i += 1</code> の上の <code># add 1 to i</code>', '締め切り定数の上の <code># the kitchen starts the lunch run at 10:45</code>', '<code>def chk()</code> の上の <code># check time</code>', 'コメントアウトしたコードの上の <code># old version, do not delete</code>'], a: 1,
        why: '締め切りが 10:30 である<b>理由</b>を説明しており、それはコードには言えません。他はコードの繰り返し、悪い名前の言い訳、バージョン管理がすでに保存している不要コードです。' },
      { q: 'コードが何をするかを説明するコメントを書く<b>前に</b>、何を試すべきですか？', o: ['より良い名前、名前付き定数、小さな関数', 'もっと長いコメント', 'コメントを行末に移す', 'コードを消す'], a: 0,
        why: 'コードで言えれば、その説明はずれません。コメントはコードでは表せないことのためにあります。' },
      { q: 'TODO コメントを役立つものにするのは何ですか？', o: ['大文字', 'ファイルの先頭にあること', '感嘆符', '<code>TODO(Mira, 2027-01)</code> のような担当者と日付'], a: 3,
        why: '担当者や日付のない TODO はいつまでも残りがちです。あれば責任者がはっきりし、古い TODO も見つけやすくなります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> コード自体を変えて、2 つのコメントを不要にしてください：<br><code># 65 is the senior age<br>def f(y):  # y = birth year<br>&nbsp;&nbsp;return 2026 - y &gt;= 65</code>',
      hint: '名前付き定数、分かりやすい関数名、引数名。そして現在の年は引数で渡します。',
      solution: 'SENIOR_AGE = 65\n\ndef is_senior(birth_year, current_year):\n    return current_year - birth_year >= SENIOR_AGE\n\nprint(is_senior(1958, 2026))  # True',
      lang: 'python'
    }
  },
  'magic-numbers': {
    quiz: [
      { q: '注文 A の小計は ¥2,180 です。税 8%（切り捨て）と、¥3,000 未満の送料 ¥300 を加えると合計はいくらですか？', o: ['¥2,480', '¥2,354', '¥2,654', '¥2,655'], a: 2,
        why: '税は int(2,180 × 0.08) = 174。2,180 + 174 + 300 = ¥2,654 です。' },
      { q: '<code>3000</code> を検索すると 4 か所見つかりました。なぜ危険なのですか？', o: ['そのうち 1 つは送料無料のルールではなく、ミリ秒単位のタイムアウトだった', '検索が遅い', 'Python は 3000 を保存できない', 'ちょうど 2 か所であるべきだった'], a: 0,
        why: '裸の数字は意味を隠します。4 つすべて変えればタイムアウトが壊れ、1 つ見落とせば価格が食い違います。名前付き定数ならどちらも防げます。' },
      { q: '300 円の送料に最も良い名前はどれですか？', o: ['<code>THREE_HUNDRED</code>', '<code>FEE</code>', '<code>fee300</code>', '<code>DELIVERY_FEE_YEN</code>'], a: 3,
        why: '意味と単位を名前にしています。<code>THREE_HUNDRED</code> は値に名前を付けているので、送料が変われば役に立ちません。' },
      { q: 'なぜ Black や Ruff のようなフォーマッタにコードを整形させるのですか？', o: ['コードが速く動くようになる', 'レビューで空白やスタイルの議論ではなく、ロジックに集中できる', 'テストが不要になる', 'PEP 8 が手作業の整形を禁止している'], a: 1,
        why: '自動整形はどこでも一つのスタイルと小さな差分を保つので、レイアウトではなく振る舞いを議論できます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> マジックナンバーを（単位付きの）名前付き定数に置き換え、結果は同じに保ってください：<code>def late_fee(m): return 0 if m &lt;= 15 else 200</code>（遅れた分数、円の料金）。',
      hint: '定数は 2 つ：分単位の猶予時間と、円単位の料金。',
      solution: 'GRACE_PERIOD_MIN = 15\nLATE_FEE_YEN = 200\n\ndef late_fee_yen(minutes_late):\n    if minutes_late <= GRACE_PERIOD_MIN:\n        return 0\n    return LATE_FEE_YEN\n\nprint(late_fee_yen(10), late_fee_yen(20))  # 0 200',
      lang: 'python'
    }
  }
});
