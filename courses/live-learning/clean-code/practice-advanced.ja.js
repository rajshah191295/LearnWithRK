/* Clean Code & Refactoring track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lessons (Hoshi Bento is a fictional company). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'safe-refactoring': {
    quiz: [
      { q: '特性テストは何を表しますか？', o: ['仕様によればコードが何をするべきか', '実際に動かして記録した、コードが今していること', 'コードがどれだけ速く動くか', 'どの行がカバーされているか'], a: 1,
        why: '正しくても間違っていても現在の振る舞いを固定するので、リファクタリングで何も変わっていないことを証明できます。' },
      { q: 'レガシーコードは空の注文に ¥300 を請求します。リファクタリング中、アイコがするべきことは…', o: ['同じコミットでこっそり直す', 'delete that test case', '固定したうえで、別の質問として提起する', 'ignore empty orders'], a: 2,
        why: 'リファクタリングは振る舞いを保ちます。バグなら、直すのは振る舞いの変更であり、専用のコミットとテストで行います。' },
      { q: '大きなリファクタリングの一手でテストが赤になり、原因がすぐには分かりません。最善の手は？', o: ['最後の緑のコミットに戻し、より小さく進む', 'どれだけ時間がかかっても通るまでデバッグする', 'テストを新しい出力に合わせて更新する', 'ひとまずそのテストをスキップする'], a: 0,
        why: '小さく進めば失敗は安く済みます。戻すのは数分、大きな変更のデバッグは数時間かかることもあります。' },
      { q: '「二つの帽子」とはどういう意味ですか？', o: ['すべての変更を 2 人でレビューする', '速いものと遅いもの、2 つのテストスイート', '機能ごとに 2 つのブランチ', 'コミットはリファクタリングか振る舞いの変更のどちらかで、両方ではない'], a: 3,
        why: '混ぜると、振る舞いの変更が「リファクタリング」の中に隠れます。コミットを分ければ、それぞれを簡単に確かめられます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 誰かがリファクタリングする前に、<code>def price(q): return q * 680 if q &lt; 5 else q * 650</code> の特性テストを書いてください。1、4、5、10 箱について今日の答えを記録します。',
      hint: '一度実行し、出力をケースの表に書き、それぞれを assert します。境目の 5 も含めましょう。',
      solution: 'def price(q):\n    return q * 680 if q < 5 else q * 650\n\nCASES = [(1, 680), (4, 2720), (5, 3250), (10, 6500)]  # recorded from a real run\nfor quantity, expected in CASES:\n    assert price(quantity) == expected, quantity\nprint("pinned", len(CASES), "cases")',
      lang: 'python'
    }
  },
  'polymorphism': {
    quiz: [
      { q: 'リファクタリング前、Eco プランの追加にはいくつの関数を編集する必要がありましたか？', o: ['1 つ', '3 つ', '2 つ', 'ゼロ'], a: 1,
        why: '<code>fee_yen</code>、<code>eta_minutes</code>、<code>label_colour</code> のそれぞれに、プランの型による連鎖がありました。リファクタリング後は新しいクラス 1 つです。' },
      { q: '<code>eta_minutes</code> で Eco の分岐を書き忘れたとき、何が起きましたか？', o: ['Python が SyntaxError を出した', '0 を返した', '連鎖の最後まで抜けて None を返した', '標準プランとして扱った'], a: 2,
        why: '一致する return のない Python 関数は、黙って None を返します。アプリには「None 分で到着」と表示されました。' },
      { q: 'プランの違いは送料の値だけです。最も簡単なのは？', o: ['<code>FEE_YEN = {"standard": 300, ...}</code> のような dict', 'プランごとのクラス', '長い if/elif の連鎖', 'プランごとの別モジュール'], a: 0,
        why: 'データだけが違うなら、ルックアップテーブルで十分です。クラスが効くのは振る舞いが違うときです。' },
      { q: '条件分岐をポリモーフィズムに置き換える価値が最も高いのはいつですか？', o: ['あらゆる if 文', '変わることのない 2 つのケースしかないとき', '性能が最も重要なとき', '同じ型チェックが多くの場所で繰り返され、新しい型が次々に加わるとき'], a: 3,
        why: 'そうすれば各型が振る舞いをまとめて持ち、追加は一か所で済みます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> この連鎖を、決済方法ごとに <code>fee_yen(amount)</code> を持つクラスに置き換えてください。カードは 3%（切り捨て）、現金は 0、QR は一律 ¥50 です。<br><code>if m == "card": f = int(a * 0.03)<br>elif m == "cash": f = 0<br>elif m == "qr": f = 50</code>',
      hint: '同じメソッドを持つ小さなクラスを 3 つと、名前からインスタンスへの dict。',
      solution: 'class Card:\n    def fee_yen(self, amount):\n        return int(amount * 0.03)\n\nclass Cash:\n    def fee_yen(self, amount):\n        return 0\n\nclass QR:\n    def fee_yen(self, amount):\n        return 50\n\nMETHODS = {"card": Card(), "cash": Cash(), "qr": QR()}\nfor name, method in METHODS.items():\n    print(name, method.fee_yen(2180))  # card 65, cash 0, qr 50',
      lang: 'python'
    }
  },
  'io-logic': {
    quiz: [
      { q: '関数型のコアに置くべきものは？', o: ['orders.csv の読み込み', 'メールの送信', '<code>datetime.now()</code> の呼び出し', 'お客様ごとの注文の集計とポイントの計算'], a: 3,
        why: 'コアはプレーンなデータを受け取り、プレーンなデータを返します。ファイル、メール、時計はシェルに置きます。' },
      { q: '分割の後、テストはどう変わりましたか？', o: ['7.5 秒で 3 つのテストが、0.04 秒で 12 のテストになった', 'テストが不要になった', 'テストは遅くなったが正確になった', 'シェルだけがテストできるようになった'], a: 0,
        why: '純粋関数はプレーンな値でテストできるので、テストは速く、追加も簡単です。' },
      { q: '伊藤さんは今月 ¥2,180 使いました。¥100 につき 1 ポイントです。<code>statement_text</code> は何と表示しますか？', o: ['Ito: ¥2,180, 22 points', 'Ito: ¥2,180, 21 points', 'Ito: ¥2,180, 2 points', 'Ito: ¥218, 21 points'], a: 1,
        why: '2,180 // 100 = 21（整数の割り算は切り捨て）。' },
      { q: '<code>send_statements</code> はなぜ <code>read_file</code> と <code>send_mail</code> を引数で受け取るのですか？', o: ['Python がそれを要求するから', '速くするため', 'シェルでさえ、偽のファイルと偽のメーラーで動かせるようにするため', 'csv を使わないため'], a: 2,
        why: 'I/O を外から渡すのは依存性の注入です。本番では本物の関数を、テストではフェイクを渡します。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> これを純粋な関数と薄いシェルに分けてください：<br><code>def report():<br>&nbsp;&nbsp;rows = open("sales.txt").read().split()<br>&nbsp;&nbsp;print(sum(int(r) for r in rows))</code>',
      hint: 'コアは文字列のリストを受け取って数を返し、シェルはテキストを読んで出力します。読み込み関数を渡せば、文字列でテストできます。',
      solution: 'def total_sales(rows):\n    return sum(int(r) for r in rows)\n\ndef report(read_text, show=print):\n    show(total_sales(read_text().split()))\n\nassert total_sales(["980", "1200"]) == 2180\nreport(lambda: "980 1200 3260")  # 5440',
      lang: 'python'
    }
  },
  'di-seams': {
    quiz: [
      { q: '元の Checkout はなぜテストしにくかったのですか？', o: ['メソッドが多すぎた', '自分の中で時計と決済クライアントを作っていた', 'クラスを使っていた', 'docstring がなかった'], a: 1,
        why: '隠れた依存のせいで、テストが時刻と本物の決済サービスに左右されました。' },
      { q: '時計を 12:00 に固定し、¥2,180 の注文を処理すると、FakePay は何を記録しますか？', o: ['2180', '2080', '2280', '何も記録しない'], a: 2,
        why: '12:00 は 11:00〜14:00 の混雑時間内なので、混雑料金 ¥100 が加算されます：2,180 + 100 = 2,280。' },
      { q: 'シームとは何ですか？', o: ['その場所のコードを編集せずに振る舞いを変えられる場所', 'マージの衝突', 'レガシーコードの目印にするコメント', 'いつも通るテスト'], a: 0,
        why: 'Feathers の用語です。例えば、デフォルト付きの引数、オーバーライドできるメソッド、パッチできるモジュール関数などです。' },
      { q: '<code>nightly_report</code> にはどのシームを付けましたか？', o: ['新しいサブクラス', 'グローバルなフラグ', '書き直した銀行クライアント', 'デフォルト付きの引数：<code>send=send_to_bank</code>'], a: 3,
        why: '既存の呼び出し側はそのまま動き、テストは <code>sent.append</code> を渡して [[2180]] を確かめます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 通常の振る舞いを変えずに、これをテスト可能にしてください：<code>def greeting(): return "おはよう" if datetime.now().hour &lt; 11 else "こんにちは"</code>。09:00 と 13:00 でテストします。',
      hint: '<code>datetime.now</code> をデフォルトにした <code>clock</code> 引数を追加します。',
      solution: 'from datetime import datetime\n\ndef greeting(clock=datetime.now):\n    return "おはよう" if clock().hour < 11 else "こんにちは"\n\nassert greeting(lambda: datetime(2026, 12, 24, 9, 0)) == "おはよう"\nassert greeting(lambda: datetime(2026, 12, 24, 13, 0)) == "こんにちは"\nprint("ok")',
      lang: 'python'
    }
  }
});
