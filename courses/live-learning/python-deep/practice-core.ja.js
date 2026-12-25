/* Python Deep Dive track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'py-iter-protocol': {
    quiz: [
      { q: 'for ループは、ループする対象のオブジェクトにまず何を呼ぶ？', o: ['next()', 'len()', 'iter()', '__getitem__(0)'], a: 2,
        why: 'ループはまず iter() を呼んでイテレータを得て、そのイテレータに next() を何度も呼びます。' },
      { q: 'for ループは終わりに達したことをどう知る？', o: ['next() が StopIteration を発生させる', 'next() が None を返す', 'インデックスを len() と比べる', 'イテレータが False を返す'], a: 0,
        why: 'StopIteration が普通の終了の合図です。ループはそれを捕まえて静かに止まります。None は正当な要素です。' },
      { q: '<code>it = iter([3, 1, 4])</code> の後、<code>list(it)</code> を 2 回。2 回目の結果は？', o: ['[3, 1, 4]', '[]', '[4]', 'StopIteration が発生する'], a: 1,
        why: 'イテレータはデータを 1 回だけ歩きます。1 回目の list() で使い切ったので、2 回目は何も得られません。リスト自体をループすれば最初から始まります。' },
      { q: 'イテラブルであるだけでなく、イテレータでもあるのはどれ？', o: ['リスト', '文字列', 'range オブジェクト', '開いたファイルオブジェクト'], a: 3,
        why: 'ファイルオブジェクトは自分自身がイテレータです。読み取り位置を持つので、2 回目のループは 1 回目が止まったところから続きます。リスト、文字列、range は毎回新しいイテレータを渡します。' }
    ],
    tryit: {
      task: '<b>自分のイテラブルを作ろう。</b>for ループで使え、n, n−1, … 1 を生成するクラス <code>Countdown(n)</code> を書き、同じ Countdown オブジェクトを 2 回ループできることを示します。',
      hint: '__iter__ が毎回新しいイテレータを返すようにします。一番簡単なのは、__iter__ を yield を使うジェネレータメソッドとして書くことです。',
      solution: [
        'class Countdown:',
        '    def __init__(self, n: int):',
        '        self.n = n',
        '',
        '    def __iter__(self):',
        '        k = self.n',
        '        while k > 0:',
        '            yield k',
        '            k -= 1',
        '',
        'c = Countdown(3)',
        'print(list(c))  # [3, 2, 1]',
        'print(list(c))  # [3, 2, 1] again'
      ].join('\n'),
      lang: 'python'
    }
  },

  'py-generators': {
    quiz: [
      { q: '<code>yield</code> を含む関数を呼ぶと何が起きる？', o: ['最初の yield まで実行して止まる', '最後まで実行してリストを返す', 'ジェネレータオブジェクトを返し、まだコードは実行しない', 'StopIteration を発生させる'], a: 2,
        why: '本体は、next() やループで最初の値を求められたときに初めて実行を始めます。' },
      { q: 'レッスンでは first(2, errors(read_lines(...))) が 6 行のログから 2 件のエラーを表示しました。読まれた行はいくつ？', o: ['6', '4', '2', '3'], a: 1,
        why: '行は必要になったときだけ読まれます。2 つ目の ERROR は 4 行目で、その後 first() が return したので、5 行目と 6 行目は一度も読まれませんでした。' },
      { q: '値を遅延して作るのはどの行？', o: ['[x * 2 for x in data]', '{x * 2 for x in data}', 'list(map(double, data))', '(x * 2 for x in data)'], a: 3,
        why: '丸かっこはジェネレータ式を作ります。ほかはリストや set をすぐに丸ごと作ります。' },
      { q: 'ジェネレータよりリストのほうがよいのはどんなとき？', o: ['データを何度も使うときや len() が必要なとき', 'データがメモリに収まらないとき', '最初に一致したところでやめるかもしれないとき', '大きなログファイルを読むとき'], a: 0,
        why: 'ジェネレータは 1 回だけ動き、長さを持ちません。データを再利用、インデックス指定、数えたいときで、メモリに収まるならリストのほうが簡単です。' }
    ],
    tryit: {
      task: '<b>CSV をストリーミングしよう。</b><code>"2025-04-01,store-12,3400"</code> のような行から、3,000 円以上の売上だけを生成するジェネレータのパイプラインを書き、リストを作らずに最初の 3 件の合計を表示します。',
      hint: '1 つのジェネレータで各行を分割・変換し、ジェネレータ式で絞り込み、itertools.islice で最初の 3 件を取ります。sum() はジェネレータを直接消費できます。',
      solution: [
        'from itertools import islice',
        '',
        'LINES = ["2025-04-01,store-12,3400",',
        '         "2025-04-01,store-07,1200",',
        '         "2025-04-02,store-12,5100",',
        '         "2025-04-02,store-03,3000",',
        '         "2025-04-03,store-07,9900"]',
        '',
        'def parse(lines):',
        '    for line in lines:',
        '        day, store, yen = line.split(",")',
        '        yield day, store, int(yen)',
        '',
        'big = (r for r in parse(LINES) if r[2] >= 3000)',
        'print(sum(r[2] for r in islice(big, 3)))  # 11500'
      ].join('\n'),
      lang: 'python'
    }
  },

  'py-type-hints': {
    quiz: [
      { q: 'ヒント付きの関数に間違った型を渡すと、CPython はどうする？', o: ['呼び出し時に TypeError を発生させる', '特に何もしない：ある操作が失敗するまで動く', '値をヒントの型に変換する', 'ファイルのコンパイルを拒否する'], a: 1,
        why: 'ヒントは実行時に強制されません。mypy や pyright などの型チェッカーが実行前に間違いを見つけます。' },
      { q: '<code>dict[str, int]</code> に対する <code>table.get(sku)</code> の型は？', o: ['int', 'str', 'int | None', 'Any'], a: 2,
        why: 'dict.get はキーがないと None を返すので、チェッカーは int | None と型付けし、None の処理を求めます。' },
      { q: 'p が <code>int | None</code> のとき、チェッカーに <code>tax_included(p)</code> を受け入れさせるコードは？', o: ['if p is not None: tax_included(p)', 'tax_included(p or None)', 'p: int = p', 'tax_included(str(p))'], a: 0,
        why: 'is not None の確認で、if ブロックの中では p が int に絞り込まれます。' },
      { q: 'rate = 0.10 のとき、<code>tax_included(2400)</code> は何を返す？', o: ['2400', '2640.0', '2604', '2640'], a: 3,
        why: 'round(2400 × 1.10) = 2640。引数 1 つの round() は int を返すので int です。' }
    ],
    tryit: {
      task: '<b>ヒントを付けてバグを直そう。</b><code>def discount(price, coupon): return price - COUPONS.get(coupon)</code> は未知のクーポンでクラッシュします。型ヒントを付け、None の場合を明示し、未知のクーポンなら価格をそのまま返します。',
      hint: 'COUPONS は dict[str, int] なので、.get() は int | None を返します。None を確認します（または .get(coupon, 0) を使います）。',
      solution: [
        'COUPONS: dict[str, int] = {"SPRING": 500}',
        '',
        'def discount(price: int, coupon: str) -> int:',
        '    off = COUPONS.get(coupon)   # int | None',
        '    if off is None:',
        '        return price',
        '    return max(0, price - off)',
        '',
        'print(discount(3000, "SPRING"))  # 2500',
        'print(discount(3000, "NOPE"))    # 3000'
      ].join('\n'),
      lang: 'python'
    }
  }
});
