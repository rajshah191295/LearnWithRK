/* Software Testing track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-test': {
    quiz: [
      { q: '新ルールでは値引きは最大 ¥1,000 のはずですが、コードは max(total // 10, 1000) です。¥5,000 の SAKURA10 の注文はいくらになりますか？', o: ['¥4,500', '¥4,000', '¥5,000', '¥4,900'], a: 1,
        why: 'max(500, 1000) は 1,000 なので ¥1,000 引かれ、注文は ¥4,000 になります。ルールには min が必要で、それなら ¥4,500 です。' },
      { q: '手元の PC でテストがバグを捕まえると、なぜ直すのが安いのですか？', o: ['PC のほうがコードを速く実行するから', '変更がまだ新しく、お客さまにもデータにも影響がなく、関わるのは 1 人だけだから', 'テストが自動でバグを直すから', '本番のバグは直せないから'], a: 1,
        why: '早い段階なら開発者は変更をまだ覚えていて、直すべきデータもありません。後になると、同じバグにログ調査、ロールバック、返金、会議が必要になります。' },
      { q: '同僚が「リリース前に手で確認したから、自動テストはいらない」と言います。弱点はどこですか？', o: ['手作業の確認は常に間違っている', '自動テストは大企業だけのもの', '手作業の確認は後の変更のたびには繰り返されないので、デグレードがすり抜ける', '何もない。手作業の確認で十分'], a: 2,
        why: '手作業の確認が守ったのは 1 つのバージョンだけです。次の変更（¥1,000 の上限など）は、誰かが繰り返さない限り確認されません。テストなら毎回、無料で繰り返します。' },
      { q: 'よい自動テストスイートの利点ではないものはどれですか？', o: ['間違いへの速いフィードバック', 'リファクタリングする自信', 'コードにバグがまったくないという証明', '期待される振る舞いのドキュメント'], a: 2,
        why: 'テストが示すのは、書いたケースが動くことです。誰も思いつかなかったケースにバグがないことは証明できません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>shipping_fee(total)</code> の pytest テストを 3 つ書きましょう。¥5,000 以上の注文は送料無料、それより小さい注文は ¥500 です。それから下のバージョンのバグを見つけます。',
      hint: '線の両側をテストします。すぐ下（¥4,999）、ちょうど（¥5,000）、十分上。バグの多くは境界値に隠れています。',
      solution: [
        'def shipping_fee(total):',
        '    return 0 if total > 5000 else 500  # bug',
        '',
        'def test_small_order_pays_500():',
        '    assert shipping_fee(4999) == 500',
        '',
        'def test_free_at_exactly_5000():',
        '    assert shipping_fee(5000) == 0  # fails',
        '',
        'def test_big_order_is_free():',
        '    assert shipping_fee(12000) == 0',
        '',
        '# fix: total >= 5000'
      ].join('\n'),
      lang: 'python'
    }
  },

  'arrange-act-assert': {
    quiz: [
      { q: 'カートのテストで、Act はどの行ですか？', o: ['cart = Cart()', 'cart.add("tea", price=300, qty=2)', 'total = cart.total()', 'assert total == 750'], a: 2,
        why: 'Act は、そのテストが対象とする振る舞いの 1 回の呼び出しです。合計を求めることです。カートを作って行を追加するのは Arrange です。' },
      { q: 'カートにお茶 ¥300 × 2 と餅 ¥150 × 1 があります。Assert で期待すべき値は？', o: ['450', '600', '750', '900'], a: 2,
        why: '300 × 2 + 150 × 1 = 750.' },
      { q: 'あるテストは商品を追加してアサートし、削除してアサートし、さらにクーポンを適用してアサートします。主な問題は何ですか？', o: ['短すぎる', '3 つの振る舞いを確かめているので、1 つの失敗でどれが壊れたかわからず、残りも止まる', 'assert を使っている', 'Arrange がない'], a: 1,
        why: '3 つのテストに分け、それぞれ 1 つの振る舞いにします。そうすれば失敗したテスト名で何が壊れたかが正確にわかり、残りの 2 つも実行されます。' },
      { q: 'Given / When / Then とは…', o: ['Arrange / Act / Assert とは別の種類のテスト', 'インストールが必要な pytest のプラグイン', '同じ 3 部構成の形を、振る舞い駆動の言葉で表したもの', 'UI テスト専用'], a: 2,
        why: 'Given = Arrange、When = Act、Then = Assert です。BDD ツールはこの言葉を使うので、業務の人もシナリオを読めます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> このテストは何もかも混ぜています。よい名前のついた、わかりやすい Arrange-Act-Assert のテスト 2 つに書き直しましょう。<br><code>def test_cart():<br>&nbsp;&nbsp;c = Cart(); c.add("tea", 300, 2); assert c.total() == 600<br>&nbsp;&nbsp;c.remove("tea"); assert c.total() == 0</code>',
      hint: '振る舞いは 2 つです。行を追加すると合計が変わること、行を削除すると合計から外れること。それぞれに専用の Arrange が必要です。',
      solution: [
        'def test_total_counts_quantity():',
        '    cart = Cart()',
        '    cart.add("tea", price=300, qty=2)',
        '',
        '    total = cart.total()',
        '',
        '    assert total == 600',
        '',
        'def test_remove_takes_line_out_of_total():',
        '    cart = Cart()',
        '    cart.add("tea", price=300, qty=2)',
        '',
        '    cart.remove("tea")',
        '',
        '    assert cart.total() == 0'
      ].join('\n'),
      lang: 'python'
    }
  },

  'assertions': {
    quiz: [
      { q: 'pytest が既定で集めるファイルはどれですか？', o: ['tax.py', 'test_tax.py', 'tests.txt', 'checks_tax.py'], a: 1,
        why: 'pytest は既定で test_*.py と *_test.py のファイルを集め、その中で名前が test で始まる関数を集めます。' },
      { q: 'split_bill(1000, 3) は 333.3333333333333 を返します。正しいアサーションはどれですか？', o: ['assert split_bill(1000, 3) == 333.33', 'assert split_bill(1000, 3) == pytest.approx(333.33, abs=0.01)', 'assert split_bill(1000, 3)', 'assert split_bill(1000, 3) is not None'], a: 1,
        why: '浮動小数点数には許容誤差が必要です。== は失敗し、最後の 2 つはほとんどどんな値でも成功するので、役に立つことを何もテストしていません。' },
      { q: 'split_bill(1000, 0) が ValueError を発生させることは、どうテストしますか？', o: ['with pytest.raises(ValueError): split_bill(1000, 0)', 'assert split_bill(1000, 0) == ValueError', 'try: split_bill(1000, 0) except ValueError: pass', 'assert not split_bill(1000, 0)'], a: 0,
        why: 'pytest.raises は ValueError が起きなければテストを失敗させます。素の try/except は、何も発生しなくても成功してしまいます。' },
      { q: '単体テストに含めるべきでないものはどれですか？', o: ['決まった入力値', '普通の assert', 'ネットワーク越しの本物の決済 API の呼び出し', 'テストデータを作る小さなヘルパー'], a: 2,
        why: '単体テストは独立しています。ネットワーク、本物のデータベース、本物のファイルは使いません。それらは結合テストに属するか、テストダブルで置き換えます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 円単位に丸める <code>add_tax(price, rate=0.10)</code> の pytest テストを書きましょう。¥1,000 を 10% で、¥1,000 を 8% で、そして負の価格で <code>ValueError</code> が発生することの確認です。',
      hint: '円の値（整数）には普通の assert を使い、エラーメッセージの確認には match= つきの pytest.raises を使います。',
      solution: [
        'import pytest',
        '',
        'def add_tax(price, rate=0.10):',
        '    if price < 0:',
        '        raise ValueError("price must be >= 0")',
        '    return round(price * (1 + rate))',
        '',
        'def test_standard_rate():',
        '    assert add_tax(1000) == 1100',
        '',
        'def test_reduced_rate():',
        '    assert add_tax(1000, 0.08) == 1080',
        '',
        'def test_negative_price_raises():',
        '    with pytest.raises(ValueError, match=">= 0"):',
        '        add_tax(-1)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'test-naming': {
    quiz: [
      { q: '「対象 + 条件 + 期待結果」に従っている名前はどれですか？', o: ['test_2', 'test_cart_total', 'test_total_is_zero_for_empty_cart', 'test_calls_sum_helper'], a: 2,
        why: '何をテストするか（合計）、条件（空のカート）、期待結果（ゼロ）を述べています。test_calls_sum_helper は実装の名前で、変わるかもしれません。' },
      { q: 'CI に FAILED test_cart.py::test_add_validates_qty[negative] と出ています。[negative] は何を表しますか？', o: ['テストがスキップされた', '失敗したパラメーター化ケースの id。ここでは qty = -1', 'テストのスコアがマイナス', 'pytest が構文エラーを見つけた'], a: 1,
        why: 'parametrize の ids は各ケースに名前をつけます。レポートが正確な入力を指すので、そのケースだけを再実行できます。' },
      { q: '長いテスト名が許されるのはなぜですか？', o: ['テストが速くなるから', '打つことはまれで、失敗のたびに読まれるから', 'pytest が 30 文字以上を要求するから', '実装の詳細を隠すから'], a: 1,
        why: 'テストを手で呼ぶ人はいません。読まれるのはレポートとレビューです。ここでは短さより明快さが勝ちます。' },
      { q: '会員割引のルールが 5% から 10% に変わり、test_member_discount_is_5_percent は 10% を期待するよう更新されました。ほかに変えるべきものは？', o: ['何もない', 'テスト名。うそをつかないように', 'ファイル名', 'ほかのすべてのテストの parametrize の ids'], a: 1,
        why: '本体と食い違う名前は、あいまいな名前よりも悪いものです。次に読む人を誤らせます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 失敗が自分で理由を語るようにテスト名を変え、ほぼ同じ 3 つのテストを、読みやすい ids つきの 1 つのパラメーター化テストにまとめましょう:<br><code>test_1</code>（空のカートの合計は 0）、<code>test_2</code> / <code>test_3</code> / <code>test_4</code>（qty 1 は受け付ける、qty 0 は拒否、qty -1 は拒否）。',
      hint: 'ids の一覧つきで @pytest.mark.parametrize を使います。1 つにまとめたテストには、数量の検証方法のような振る舞いの名前をつけます。',
      solution: [
        'import pytest',
        '',
        'def test_total_is_zero_for_empty_cart():',
        '    assert Cart().total() == 0',
        '',
        '@pytest.mark.parametrize(',
        '    "qty, ok",',
        '    [(1, True), (0, False), (-1, False)],',
        '    ids=["one", "zero", "negative"])',
        'def test_add_validates_qty(qty, ok):',
        '    assert Cart().can_add(qty) is ok'
      ].join('\n'),
      lang: 'python'
    }
  }
});
