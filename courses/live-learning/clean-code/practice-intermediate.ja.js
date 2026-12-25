/* Clean Code & Refactoring track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons (Hoshi Bento is a fictional company). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'code-smells': {
    quiz: [
      { q: 'コードの臭いとは何ですか？', o: ['プログラムを落とすバグ', '構文エラー', '設計が変更を難しくしているかもしれないという表面上のサイン', 'コメントのないコード'], a: 2,
        why: '臭いはヒントであって、バグではありません。コードは完璧に動くかもしれませんが、臭いは次の変更が痛みそうな場所を指します。' },
      { q: '送料ルールの写しの 1 つが ¥3,500 に更新され、2 つは更新されませんでした。¥3,200 の注文には何が表示されましたか？', o: ['請求書では ¥300、ラベルでは ¥0', 'どこでも ¥0', 'どこでも ¥300', 'エラー'], a: 0,
        why: '更新した写し（3,500）は ¥3,200 に ¥300 を請求し、古い写し（3,000）は ¥0 を請求します。これが重複したコードの代償です。' },
      { q: 'チームの上限が引数 4 つのとき、長い引数リストを持つ関数はどれですか？', o: ['<code>build_invoice</code> だけ', '<code>send_reminder</code> と <code>loyalty_points</code>', '5 つすべて', '<code>print_label</code>（7）と <code>refund_order</code>（5）'], a: 3,
        why: 'データから数えると、7 と 5 が 4 を超えています。<code>build_invoice</code> は行数が長いのであって、引数ではありません。' },
      { q: '<code>loyalty_points(customer)</code> は <code>customer.joined</code>、<code>customer.orders</code>、<code>customer.tier</code> しか読みません。これはどの臭いですか？', o: ['長い関数', '機能の横恋慕', '重複したコード', 'マジックナンバー'], a: 1,
        why: '自分より別のオブジェクトのデータを多く使う関数は、そのオブジェクト（ここでは Customer）に住みたがっています。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>FUNCS = {"a": (64, 3), "b": (18, 2), "c": (22, 7)}</code>（行数、引数）と、上限 30 行・引数 4 つが与えられたとき、臭う関数名を理由とともに出力してください。',
      hint: 'dict をループし、各数字を上限と比べ、理由を集めます。',
      solution: 'FUNCS = {"a": (64, 3), "b": (18, 2), "c": (22, 7)}\nMAX_LINES, MAX_PARAMS = 30, 4\n\nfor name, (lines, params) in FUNCS.items():\n    reasons = []\n    if lines > MAX_LINES:\n        reasons.append("long function")\n    if params > MAX_PARAMS:\n        reasons.append("long parameter list")\n    if reasons:\n        print(name, reasons)\n# a [\'long function\']\n# c [\'long parameter list\']',
      lang: 'python'
    }
  },
  'extract': {
    quiz: [
      { q: '変数の抽出は何をしますか？', o: ['ブロックを新しい関数に移す', '<code>is_loyal_gold</code> のように、複雑な式に名前を付ける', '使われていない変数を消す', '変数を定数に変える'], a: 1,
        why: '部分式に名前を付けると、パズルが文章になります：<code>if is_loyal_gold and subtotal &gt;= 2000:</code>。' },
      { q: 'ミラの注文：¥2,180、4 年来のゴールド会員で 10% 割引、¥3,000 未満なら送料 ¥300。<code>invoice_total</code> は何を返しますか？', o: ['¥2,480', '¥1,962', '¥2,180', '¥2,262'], a: 3,
        why: '2,180 − 218 = 1,962 で 3,000 未満なので、+ ¥300 = ¥2,262。リファクタリングで結果は変わっていません。' },
      { q: '関数の抽出の 5 手のうち、最後の手は何ですか？', o: ['テストを実行する', 'コメントを書く', 'ファイル名を変える', 'main にマージする'], a: 0,
        why: 'ブロックを呼び出しに置き換えたら、テストを実行して振る舞いが変わっていないことを確かめ、次の小さな一歩に進みます。' },
      { q: '似て見える 2 つのブロックを一つの関数にまとめる<b>べきでない</b>のはいつですか？', o: ['写しがちょうど 3 つあるとき', '同じファイルにあるとき', '別の理由で変わる、別々のルールを表しているとき', '関数が短くなりそうなとき'], a: 2,
        why: 'まとめると両者が結び付き、一方のルールの変更が黙ってもう一方を変えてしまいます。問題なのは知識の重複で、同じに見える文字列ではありません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 次のコードから変数と関数を抽出してください：<code>def ship(o): return 0 if o["sub"] &gt;= 3000 or o["member"] and o["sub"] &gt;= 2000 else 300</code>。',
      hint: '会員ルールを変数として名前を付け、送料の判断を <code>delivery_fee_yen(subtotal, is_member)</code> に移します。',
      solution: 'def delivery_fee_yen(subtotal, is_member):\n    qualifies_for_free = subtotal >= 3000 or (is_member and subtotal >= 2000)\n    return 0 if qualifies_for_free else 300\n\ndef ship(order):\n    return delivery_fee_yen(order["sub"], order["member"])\n\nprint(ship({"sub": 2180, "member": True}), ship({"sub": 2180, "member": False}))  # 0 300',
      lang: 'python'
    }
  },
  'params-envy': {
    quiz: [
      { q: '<code>print_label</code> の呼び出しで番地と市区町村が入れ替わっていたのに、なぜ気づかれなかったのですか？', o: ['Python は数値の引数の順番しか確かめない', 'どちらも文字列なので、順番の違う位置引数でもそのまま動く', 'ラベルプリンターが直した', 'テストは入れ替わった引数を必ず見つける'], a: 1,
        why: '似た型の位置引数が 7 つあると、入れ替えは簡単に起きます。名前付きの項目を持つ引数オブジェクトなら起きにくくなります。' },
      { q: '「オブジェクトをまるごと渡す」とはどういう意味ですか？', o: ['オブジェクトを決して削除しない', '使う前にオブジェクトをコピーする', '注文から取り出した複数の値ではなく、注文そのものを渡す', 'すべての項目を非公開にする'], a: 2,
        why: '名前、住所、電話、箱数はすべて注文から来ていたので、<code>print_label(order)</code> のほうが短く、項目が増えても壊れません。' },
      { q: '<code>print_label(order, True)</code> のような呼び出しは何を示していますか？', o: ['真偽値のフラグ引数：関数が二つのことをしている', 'デフォルト値の良い使い方', '機能の横恋慕', 'マジックナンバー'], a: 0,
        why: '読み手には True の意味が分かりません。<code>print_label</code> と <code>print_express_label</code> の 2 つの関数ならそれが伝わります。' },
      { q: '注文の小計と特急フラグしか読まない <code>delivery_fee_yen</code> は、どこに置くべきですか？', o: ['labels.py', 'utils モジュール', 'テストファイル', 'Order クラス（メソッドの移動）'], a: 3,
        why: '振る舞いは、使うデータの隣に置きます。そうすれば送料ルール（特急 ¥500、標準 ¥300、¥3,000 から無料）は一つのクラスの中で変わります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>def book(name, date, time, people, phone, note)</code> を引数オブジェクトに置き換え、伊藤さん、2026-12-24、12:00、3 名で呼び出してください。',
      hint: 'それらの項目を持つ <code>@dataclass</code>。関数は引数を一つだけ取ります。',
      solution: 'from dataclasses import dataclass\n\n@dataclass\nclass Booking:\n    name: str\n    date: str\n    time: str\n    people: int\n    phone: str = ""\n    note: str = ""\n\ndef book(booking):\n    return f"{booking.name} · {booking.date} {booking.time} · {booking.people} people"\n\nprint(book(Booking("Ito", "2026-12-24", "12:00", 3)))',
      lang: 'python'
    }
  },
  'guard-clauses': {
    quiz: [
      { q: 'ガード節の前後で、ネストの深さはどうなりましたか？', o: ['4 段から 1 段', '2 段から 1 段', '14 段から 10 段', '1 段から 4 段'], a: 0,
        why: '4 段ネストした if が、1 段の平らな 4 つのガードになりました。（14 → 10 は行数です。）' },
      { q: 'ガード節は何をしますか？', o: ['関数を try/except で包む', '例外的なケースを早めに処理し、すぐに return または raise する', 'すべての呼び出しをログに残す', '実行時に型を確かめる'], a: 1,
        why: '悪いケースを一つ処理して抜けるので、関数の残りは通常の流れだけを扱えます。' },
      { q: '休業中の店に空の注文が来ました。リファクタリング後の <code>check()</code> はどのメッセージを返しますか？', o: ['"empty order"', '"ok"', '両方のメッセージ', '"shop closed"'], a: 3,
        why: '店のチェックが先です。ガードの順番は振る舞いなので、リファクタリングでも保つ必要があります。' },
      { q: '早期リターンより普通の if/else のほうが良いのはいつですか？', o: ['決してない', '関数が 10 行を超えるとき', '店頭受取と配達のように、両方の分岐が通常の業務の流れであるとき', '真偽値があるときはいつでも'], a: 2,
        why: 'ガード節は「普通でないケースなので抜ける」という合図です。同じくらい通常の 2 つの流れは、if/else のほうが正直に読めます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 同じ結果を保ったまま、ガード節で平らにしてください：<br><code>def can_refund(o):<br>&nbsp;&nbsp;if o["paid"]:<br>&nbsp;&nbsp;&nbsp;&nbsp;if o["days"] &lt;= 7:<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;return "ok"<br>&nbsp;&nbsp;&nbsp;&nbsp;return "too late"<br>&nbsp;&nbsp;return "not paid"</code>',
      hint: '各条件を反転して早めに戻り、チェックの順番は保ちます。',
      solution: 'REFUND_DAYS = 7\n\ndef can_refund(order):\n    if not order["paid"]:\n        return "not paid"\n    if order["days"] > REFUND_DAYS:\n        return "too late"\n    return "ok"\n\nprint(can_refund({"paid": False, "days": 1}), can_refund({"paid": True, "days": 9}), can_refund({"paid": True, "days": 3}))',
      lang: 'python'
    }
  }
});
