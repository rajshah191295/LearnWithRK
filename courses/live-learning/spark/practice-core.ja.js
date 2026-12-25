/* Spark & Big Data track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-distribute': {
    quiz: [
      { q: 'Kumo Retail には 2,000 GB のログがあります。1 台のマシンは毎秒 0.5 GB 読めます。読むだけでどれくらいかかりますか?', o: ['400 s', '1,000 s', '4,000 s', '40,000 s'], a: 2,
        why: '2,000 ÷ 0.5 = 4,000 s、約 67 分です。10 台で分担すれば 400 s に下がります。' },
      { q: 'デフォルトの分割サイズ約 128 MB では、2,000 GB はいくつのパーティションになりますか?', o: ['16,000', '2,000', '128', '160,000'], a: 0,
        why: '2,000 GB × 1,024 MB/GB ÷ 128 MB = 16,000 パーティション。1 つのタスクが 1 つのパーティションを処理します。' },
      { q: '10 台のうち 1 台が途中で落ちました。Spark はどうしますか?', o: ['ジョブ全体を最初からやり直す', 'そのマシンが持っていたパーティションだけを、ほかのマシンで再実行する', '失われたデータを飛ばし、小さい合計を報告する', 'マシンが戻るのを待つ'], a: 1,
        why: 'Spark は各パーティションの作り方(リネージ)を知っているので、失われたパーティションだけを別の場所で再計算します。' },
      { q: 'データは 5 GB です。たいていの場合、最善の選択はどれですか?', o: ['念のため 50 台の Spark クラスター', 'パーティションを増やした Spark', 'まず 5 つのファイルに分ける', 'pandas、Polars、DuckDB のような 1 台用のツール'], a: 3,
        why: '5 GB は 1 台のメモリに収まります。クラスターは起動、スケジューリング、ネットワークのコストを加え、小さなデータではそれを取り戻せません。' }
    ],
    tryit: {
      task: '<b>規模を見積もる。</b> テーブルは 600 GB、各マシンは 0.4 GB/s で読みます。128 MB のパーティション数、1 台での読み込み時間、<b>5 分未満</b> で読むのに必要なマシン数を表示しましょう。',
      hint: 'パーティション数 = GB × 1,024 ÷ 128。n 台での時間 = GB ÷ (速度 × n)。時間が 300 s 未満になるまで n = 1, 2, 3… と試します。',
      solution: [
        'GB, SPEED, PART_MB = 600, 0.4, 128',
        'print(GB * 1024 // PART_MB)      # 4800 partitions',
        'print(GB / SPEED)                # 1500.0 s on one machine',
        'n = 1',
        'while GB / (SPEED * n) >= 300:',
        '    n += 1',
        'print(n, GB / (SPEED * n))       # 6 machines, 250.0 s'
      ].join('\n'),
      lang: 'python'
    }
  },

  'driver-executors': {
    quiz: [
      { q: 'クラスターには 4 コアのエグゼキューターが 4 つあります。同時に動かせるタスクはいくつですか?', o: ['4', '8', '16', '48'], a: 2,
        why: '各コアは同時に 1 タスクを実行します: 4 エグゼキューター × 4 コア = 16 タスクスロット。' },
      { q: 'ステージは 48 パーティション、16 スロットで、各タスクは約 20 s です。ステージはどれくらいかかりますか?', o: ['20 s', '60 s', '48 s', '960 s'], a: 1,
        why: '48 ÷ 16 = 3 波で、各波は約 20 s: 約 60 s。' },
      { q: '同じ 16 スロットで 50 パーティションだとどうなりますか?', o: ['ステージは約 80 s: 第 4 波でたった 2 タスクが動く', 'タスクが多いので速くなる', 'Spark が実行を拒否する', '変わらない: 60 s のまま'], a: 0,
        why: '50 ÷ 16 は切り上げで 4 波。最後の波では 2 コアが働き 14 コアが遊ぶので、ステージは約 80 s かかります。' },
      { q: '500 GB の DataFrame で、ドライバーをいちばん落としやすい呼び出しはどれですか?', o: ['df.write.parquet(path)', 'df.count()', 'df.collect()', 'df.filter(...)'], a: 2,
        why: '<code>collect()</code> は全行を 1 台のマシンであるドライバーに戻します。<code>count()</code> は数を 1 つ返すだけで、<code>write</code> はエグゼキューター上で完結します。' }
    ],
    tryit: {
      task: '<b>波を数える。</b> ステージの所要時間を返す関数 <code>stage_seconds(parts, executors, cores, task_s)</code> を書き、4 エグゼキューター × 4 コア、20 s のタスクで、48、50、64 パーティションの場合を表示しましょう。',
      hint: 'スロット = エグゼキューター数 × コア数。波の数 = パーティション数 ÷ スロット、<b>切り上げ</b>(<code>math.ceil</code> を使う)。時間 = 波の数 × task_s。',
      solution: [
        'import math',
        '',
        'def stage_seconds(parts, executors, cores, task_s):',
        '    slots = executors * cores',
        '    return math.ceil(parts / slots) * task_s',
        '',
        'for p in (48, 50, 64):',
        '    print(p, stage_seconds(p, 4, 4, 20))',
        '# 48 60 · 50 80 · 64 80'
      ].join('\n'),
      lang: 'python'
    }
  },

  'lazy-eval': {
    quiz: [
      { q: 'Spark が実際にファイルを読むのはどの行ですか?', o: ['orders.filter(orders.status == "paid")', 'paid.select("store", "amount")', 'small.groupBy("store").sum("amount")', 'by_store.count()'], a: 3,
        why: 'filter、select、groupBy は変換で、計画を伸ばすだけです。<code>count()</code> はアクションなので、ジョブを始めます。' },
      { q: 'キャッシュせずに、同じ DataFrame で count() と show() を呼びます。各ジョブは 40 s です。合計はどれくらいですか?', o: ['40 s', '80 s', '42 s', '0 s'], a: 1,
        why: 'Spark はデフォルトで結果を残さないので、アクションのたびに計画全体が再実行されます: 40 s + 40 s。' },
      { q: 'df.cache() を呼んでも何も起きないように見えます。なぜですか?', o: ['cache() が黙って失敗した', 'データが大きすぎた', 'cache() は遅延: 次のアクションがデータを計算して保存する', 'cache() は SQL テーブルでしか使えない'], a: 2,
        why: '変換と同じく、<code>cache()</code> は DataFrame に印を付けるだけです。次のアクションがキャッシュを埋め、その後のアクションがそれを読みます。' },
      { q: '遅延評価でクエリが速くなるのはなぜですか?', o: ['Spark が先に計画全体を見るので、読む列を減らし、フィルターを読み込みに押し込める', '各行を別々のマシンで実行する', 'シャッフルを省略する', '常に結果をキャッシュする'], a: 0,
        why: '計画全体が手元にあれば、オプティマイザーは何かを実行する前に列を絞り(レッスンでは 20 列中 3 列)、フィルターを押し下げ、ステップをまとめられます。' }
    ],
    tryit: {
      task: '<b>遅延を真似る。</b> 普通の Python で小さな <code>Plan</code> クラスを書きましょう: <code>filter()</code> と <code>map()</code> はステップを記録して新しい Plan を返すだけ、<code>collect()</code> がそれらを実行して実行回数を数えます。<code>collect()</code> を 2 回呼ぶとステップが 2 回動くことを示します。',
      hint: 'ステップのリスト(種類と関数のタプル)を持ちます。ステップを加えるメソッドは <code>Plan(self.data, self.steps + [step])</code> を返します。データをループするのは <code>collect()</code> だけです。',
      solution: [
        'class Plan:',
        '    runs = 0',
        '    def __init__(self, data, steps=()):',
        '        self.data, self.steps = data, list(steps)',
        '    def filter(self, f):',
        '        return Plan(self.data, self.steps + [("f", f)])',
        '    def map(self, f):',
        '        return Plan(self.data, self.steps + [("m", f)])',
        '    def collect(self):',
        '        Plan.runs += 1',
        '        out = self.data',
        '        for kind, f in self.steps:',
        '            out = [x for x in out if f(x)] if kind == "f" else [f(x) for x in out]',
        '        return out',
        '',
        'p = Plan(range(10)).filter(lambda x: x % 2).map(lambda x: x * 10)',
        'print(Plan.runs)                    # 0: nothing ran yet',
        'print(p.collect(), p.collect()[:1])',
        'print(Plan.runs)                    # 2: every action re-runs'
      ].join('\n'),
      lang: 'python'
    }
  }
});
