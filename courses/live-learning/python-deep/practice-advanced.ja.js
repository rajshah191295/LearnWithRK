/* Python Deep Dive track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'py-asyncio': {
    quiz: [
      { q: '3 つの呼び出しが純粋な待ちで 1.0 s、1.5 s、0.5 s かかります。3 つすべてを <code>asyncio.gather</code> するとどれくらい？', o: ['約 3.0 s', '約 1.0 s', '約 0.5 s', '約 1.5 s'], a: 3,
        why: '待ちが重なるので、合計はほぼ一番遅い呼び出しの 1.5 s です。1 件ずつ await すると 3.0 s かかります。' },
      { q: 'コルーチンが await せずに長い CPU ループを実行すると何が起きる？', o: ['イベントループが止まり、ほかのタスクは動かない', 'asyncio が別のコアに移す', 'ほかのタスクはそれでも並列に動く', 'Python が TimeoutError を発生させる'], a: 0,
        why: 'イベントループがタスクを切り替えられるのは await の位置だけです。CPU 処理はプロセスプール（run_in_executor）に回すべきです。' },
      { q: 'asyncio の効果が一番大きい処理はどれ？', o: ['10,000 枚の画像のリサイズ', 'それぞれネットワークを待つ 200 個の Web API の呼び出し', '機械学習モデルの学習', '素数の計算'], a: 1,
        why: 'asyncio は待ちを重ねます。画像のリサイズ、学習、素数は CPU バウンドで、プロセスやネイティブコードが必要です。' },
      { q: 'async 関数の中で <code>fetch("osaka", 1.0)</code> と書き、await を忘れました。どうなる？', o: ['バックグラウンドで実行される', '同期的に実行される', 'コルーチンオブジェクトが作られるだけで実行されない（Python が警告する）', 'SyntaxError が発生する'], a: 2,
        why: 'コルーチン関数を呼んでもコルーチンが作られるだけです。await（または create_task）がなければ実行されず、Python は "coroutine was never awaited" と警告します。' }
    ],
    tryit: {
      task: '<b>重なりを計測しよう。</b><code>asyncio.sleep</code> を使う <code>fetch(name, secs)</code> を書き、3 つの呼び出しを 1 件ずつ、次に <code>asyncio.gather</code> で実行し、両方の所要時間を表示します。',
      hint: 'それぞれの版を time.perf_counter() で挟み、各トップレベルのコルーチンは asyncio.run() で開始します。',
      solution: [
        'import asyncio, time',
        '',
        'JOBS = [("osaka", 1.0), ("kobe", 1.5), ("nara", 0.5)]',
        '',
        'async def fetch(name: str, secs: float) -> str:',
        '    await asyncio.sleep(secs)',
        '    return name',
        '',
        'async def one_by_one():',
        '    return [await fetch(n, s) for n, s in JOBS]',
        '',
        'async def together():',
        '    return await asyncio.gather(',
        '        *(fetch(n, s) for n, s in JOBS))',
        '',
        'for main in (one_by_one, together):',
        '    t0 = time.perf_counter()',
        '    asyncio.run(main())',
        '    print(main.__name__,',
        '          round(time.perf_counter() - t0, 1))',
        '# one_by_one 3.0, together 1.5'
      ].join('\n'),
      lang: 'python'
    }
  },

  'py-profiling': {
    quiz: [
      { q: 'レポートが遅いとき、最初の一歩は？', o: ['一番遅そうなループを書き直す', 'プロファイラで計測し、時間がどこで使われているか見つける', 'サーバーを増やす', 'もっと速い言語に乗り換える'], a: 1,
        why: 'ホットスポットについての直感はよく外れます。レッスンでチームは CSV の読み込みを疑いましたが、時間の 4% だけでした。' },
      { q: '重複のない 20,000 件の id で、増えていくリストに対する <code>x not in seen</code> はおよそ何回比較する？', o: ['20,000', '400,000', '199,990,000', '40,000,000,000'], a: 2,
        why: '新しい id はそれまでに保存したすべての id と比べられます：0 + 1 + … + 19,999 = n(n − 1)/2 = 199,990,000。' },
      { q: 'cProfile の出力で <b>cumtime</b> に含まれるのは？', o: ['その関数と、呼び出すすべての関数の時間', '関数自身の行の時間だけ', '呼び出し回数だけ', '入力待ちの時間'], a: 0,
        why: 'cumtime は累積：自分の時間と呼び出し先の時間です。tottime は関数自身の時間だけです。' },
      { q: '12.40 s の実行のうち、ある関数が 0.26 s かかります。それを 10× 速くすると節約は？', o: ['約 11 s', '約 1.2 s', '約 2.6 s', '約 0.23 s'], a: 3,
        why: '節約は 0.26 × 0.9 = 0.234 s、実行の 2% 未満です。全体を動かすのは大きな部分を速くしたときだけです。' }
    ],
    tryit: {
      task: '<b>高速化を証明しよう。</b>ランダムな 5,000 件の id で <code>dedupe_slow</code>（リスト）と <code>dedupe_fast</code>（set）を <code>timeit</code> で計測し、両方が同じリストを返すことを確かめます。',
      hint: 'timeit.timeit(lambda: f(ids), number=3) は 3 回分の秒数を返します。時間を比べる前に、出力を == で比べます。',
      solution: [
        'import random, timeit',
        '',
        'def dedupe_slow(ids):',
        '    seen, out = [], []',
        '    for x in ids:',
        '        if x not in seen:',
        '            seen.append(x)',
        '            out.append(x)',
        '    return out',
        '',
        'def dedupe_fast(ids):',
        '    return list(dict.fromkeys(ids))',
        '',
        'ids = [random.randrange(4000) for _ in range(5000)]',
        'assert dedupe_slow(ids) == dedupe_fast(ids)',
        'for f in (dedupe_slow, dedupe_fast):',
        '    t = timeit.timeit(lambda: f(ids), number=3)',
        '    print(f.__name__, round(t, 3), "s")'
      ].join('\n'),
      lang: 'python'
    }
  },

  'py-protocols-generics': {
    quiz: [
      { q: 'EmailNotifier は Notifier（Protocol）を継承していませんが、一致する send() を持っています。alert() に渡すと mypy は何と言う？', o: ['エラー：Notifier を継承する必要がある', 'エラーは実行時だけ', '警告：暗黙の Protocol', '何も言わない：構造的に適合している'], a: 3,
        why: 'Protocol は構造的型付けです。互換性のある型の正しいメソッドを持っていれば十分です。' },
      { q: '<code>def first[T](items: list[T]) -&gt; T</code> はチェッカーに何を伝える？', o: ['結果はリストの要素と同じ型になる', '結果は常に object になる', 'T は自分で定義したクラスでなければならない', 'リストは型を含んでいなければならない'], a: 0,
        why: 'T は型パラメータです。first([3, 1, 4]) は int、first(["a"]) は str です。' },
      { q: 'ヘルパーから <code>Any</code> を返すのが危険なのはなぜ？', o: ['実行時に遅くなる', '結果を使うすべての箇所でチェックが切れる', 'Any は非推奨である', '呼び出し側にキャストを強制する'], a: 1,
        why: 'Any は何とでも互換なので、後続の間違いが黙って通ります。TypeVar や正確な型ならチェックが働き続けます。' },
      { q: 'Protocol のほうが抽象基底クラスより向いているのはどんなとき？', o: ['基底クラスに共通のメソッドの実装を置きたいとき', '不完全なクラスをインスタンス化した時点でエラーが必要なとき', '既存のクラスやサードパーティのクラスを変更せずに適合させたいとき', '実行時にクラスを登録したいとき'], a: 2,
        why: 'Protocol は形で一致を判断するので、編集できないクラスでも適合します。ABC は共通コードと実行時の強制に向いています。' }
    ],
    tryit: {
      task: '<b>差し込み口を型付けしよう。</b><code>save(key: str, data: bytes) -&gt; None</code> を持つ <code>Storage</code> Protocol、継承せずにそれに適合する <code>MemoryStorage</code>、関数 <code>backup(s: Storage)</code> を定義し、小さなテストで使います。',
      hint: 'レッスンの Notifier のパターンをまねましょう。MemoryStorage の中の dict は、テスト用の完璧な偽物になります。',
      solution: [
        'from typing import Protocol',
        '',
        'class Storage(Protocol):',
        '    def save(self, key: str, data: bytes) -> None: ...',
        '',
        'class MemoryStorage:          # no base class',
        '    def __init__(self) -> None:',
        '        self.items: dict[str, bytes] = {}',
        '',
        '    def save(self, key: str, data: bytes) -> None:',
        '        self.items[key] = data',
        '',
        'def backup(s: Storage) -> None:',
        '    s.save("orders.csv", b"id,total\\nA-1001,4800")',
        '',
        'mem = MemoryStorage()',
        'backup(mem)',
        'assert "orders.csv" in mem.items'
      ].join('\n'),
      lang: 'python'
    }
  }
});
