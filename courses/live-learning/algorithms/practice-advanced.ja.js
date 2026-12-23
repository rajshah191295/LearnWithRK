/* Algorithms track — "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'quick-sort': {
    quiz: [
      {
        q: 'レッスンの Lomuto の <code>partition()</code> では、どの要素がピボットになりますか？',
        o: ['最初の要素 a[lo]', '中央の要素', '最後の要素 a[hi]', '範囲内の最小の要素'],
        a: 2,
        why: '<code>int pivot = a[hi]</code>：Lomuto は範囲の最後の要素を使います。<code>[7, 2, 9, 4, 1, 5]</code> なら 5 です。'
      },
      {
        q: '<code>[7, 2, 9, 4, 1, 5]</code> の最初の分割の後、ピボットの 5 はどのインデックスに来ますか？',
        o: ['0', '3', '5', '2'],
        a: 1,
        why: '5 より小さい要素は 3 つ（2、4、1）なので、それらがインデックス 0–2 を埋め、最後の交換で 5 はインデックス 3 に置かれます — ソート済み配列での位置です。'
      },
      {
        q: '分割の間、インデックス <code>i</code> は何を表していますか？',
        o: [
          '現在比較中の要素',
          'ピボットより小さい次の要素が入る場所。i より左はすべてピボットより小さい',
          'これまでに見た最大の要素の位置',
          '配列の末尾'
        ],
        a: 1,
        why: '<code>a[j] &lt; pivot</code> のとき、それを a[i] と交換して i を右へ進めます。つまり [lo, i) が「小さい」領域で、最後にピボットが a[i] に交換されます。'
      },
      {
        q: 'このクイックソートが O(n²) に劣化するのはどんなときですか？',
        o: [
          '配列の長さが偶数のとき',
          '入力がすでにソート済みで、常に最後の要素がピボットになり、毎回の分割が n − 1 / 0 になるとき',
          '配列に負の数が含まれるとき',
          '劣化しない — クイックソートは常に O(n log n)'
        ],
        a: 1,
        why: 'ソート済みの入力では毎回最後の要素が最大になるので、片側は空で、もう片側は 1 つしか減りません：O(n) の処理が n 段続きます。'
      }
    ],
    tryit: {
      task: 'レッスンのクイックソートをソート済み入力から守りましょう。<code>partition(a, lo, hi)</code> を呼ぶ前に、lo から hi の間で<b>ランダムな</b>インデックスを選び、その要素を a[hi] と交換します。残りのコードはそのままにします。',
      hint: 'インデックスには <code>ThreadLocalRandom.current().nextInt(lo, hi + 1)</code> を使い（上限は含まれません）、続けて既存の <code>swap(a, r, hi)</code> を呼びます。',
      solution: [
        'void quickSort(int[] a, int lo, int hi) {',
        '    if (lo >= hi) return;',
        '    int r = ThreadLocalRandom.current().nextInt(lo, hi + 1);',
        '    swap(a, r, hi);              // random pivot to the end',
        '    int p = partition(a, lo, hi);',
        '    quickSort(a, lo, p - 1);',
        '    quickSort(a, p + 1, hi);',
        '}',
        '// どんな入力でも、ソート済みでも、期待値は O(n log n)'
      ].join('\n'),
      lang: 'java'
    }
  },

  'dijkstra': {
    quiz: [
      {
        q: 'A（距離 0）が確定し、その辺が緩和された（B = 4、C = 2）後、次に取り出されるノードは？',
        o: ['B（最初に追加されたから）', 'C（距離が最小だから）', 'D', 'F'],
        a: 1,
        why: '優先度付きキューは常に暫定距離が最小のものを返します。C:2 が B:4 より先に出てきます。'
      },
      {
        q: 'キューのエントリ <b>B:4</b> が取り出されたときにスキップされるのはなぜですか？',
        o: [
          'B に隣接ノードがないから',
          '古いエントリだから：B にはすでにより短い距離 3 があるので、<code>top[1] &gt; dist[u]</code> となりループは次へ進む',
          '重み 4 の辺は無視されるから',
          'キューが重複を自動的に取り除くから'
        ],
        a: 1,
        why: 'Java の <code>PriorityQueue</code> はキーを下げられないので、コードは新しいエントリ（B:3）を追加し、古いエントリが出てきたときにスキップします。'
      },
      {
        q: 'レッスンのグラフで、A から E への最短経路の長さは？',
        o: ['A → C → E = 13', 'A → B → D → E = 12', 'A → C → B → D → E = 11', 'A → C → D → E = 13'],
        a: 2,
        why: '2 (A–C) + 1 (C–B) + 5 (B–D) + 3 (D–E) = 11。C–E の直通の辺はそれだけで 11 かかるので、負けます。'
      },
      {
        q: 'ダイクストラ法で辺の重みが 0 以上でなければならないのはなぜですか？',
        o: [
          '優先度付きキューは負の数を保持できないから',
          '確定したノードの距離は最終値として扱われるが、後で見つかる負の辺がそれを短くしてしまう可能性があるから',
          '負の重みがあるとグラフが非連結になるから',
          'その必要はない — 負の重みでも同じように動く'
        ],
        a: 1,
        why: '未確定で最も近いノードが確定だという証明は、経路が長くなるほど短くはならないことに依存しています。辺が負になり得るときは、ベルマン-フォード法を使いましょう。'
      }
    ],
    tryit: {
      task: 'レッスンの <code>dijkstra()</code> は距離しか返しません。経路そのものを出力できるように <code>prev[]</code> 配列を追加し、<code>List&lt;Integer&gt; path(int[] prev, int target)</code> を書いてください。レッスンのグラフでは、E への経路は A → C → B → D → E になるはずです。',
      hint: '<code>dist[e.to]</code> を改善するのと同じ行で <code>prev[e.to] = u</code> を設定します。復元するには、目的地から −1 まで prev をたどり、リストを逆順にします。',
      solution: [
        '// dijkstra() の中: int[] prev = new int[g.length]; Arrays.fill(prev, -1);',
        '//   if (nd < dist[e.to]) { dist[e.to] = nd; prev[e.to] = u; pq.add(...); }',
        '',
        'List<Integer> path(int[] prev, int target) {',
        '    List<Integer> p = new ArrayList<>();',
        '    for (int v = target; v != -1; v = prev[v]) p.add(v);',
        '    Collections.reverse(p);',
        '    return p;   // e.g. [A, C, B, D, E]',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'dynamic-programming': {
    quiz: [
      {
        q: '単純な再帰の <code>fib(5)</code> は、最初の呼び出しを含めて何回呼び出されますか？',
        o: ['5', '9', '15', '32'],
        a: 2,
        why: '呼び出しの木には 15 個のノードがあります：fib(5) が 1 回、fib(4) が 1 回、fib(3) が 2 回、fib(2) が 3 回、fib(1) が 5 回、fib(0) が 3 回です。'
      },
      {
        q: '<code>fibMemo()</code> で、f(3) が 2 回目に求められたとき何が起きますか？',
        o: [
          'f(2) と f(1) からもう一度計算される',
          '<code>memo[3]</code> がすでに設定されているのですぐに返り、その部分木全体がスキップされる',
          'memo がリセットされるので 0 を返す',
          'StackOverflowError を投げる'
        ],
        a: 1,
        why: '<code>if (memo[n] != 0) return memo[n];</code> の行が、繰り返し現れる部分問題に O(1) で答えます。これが指数時間の処理を O(n) に変えます。'
      },
      {
        q: '<code>fibTab(n)</code> の時間と空間のコストは？また、空間はどう改善できますか？',
        o: [
          '時間 O(2ⁿ)。改善の余地はない',
          '時間 O(n)、空間 O(n)。直近の 2 つの値だけを保てば空間 O(1)',
          'すでに時間 O(n log n)、空間 O(1)',
          'ループの中にループがあるので時間 O(n²)'
        ],
        a: 1,
        why: '1 つのループで n 個のセルを埋めます。各セルが読むのは dp[i − 1] と dp[i − 2] だけなので、変数 2 つで十分です。'
      },
      {
        q: '問題が動的計画法に向いていることを示す 2 つの性質の組み合わせは？',
        o: [
          'ソート済みの入力と小さな n',
          '重複する部分問題と最適部分構造（最良の答えが、より小さな問題の最良の答えから組み立てられる）',
          '整数の入力だけで再帰がない',
          '常に安全な貪欲選択'
        ],
        a: 1,
        why: '重複があればキャッシュが報われ、最適部分構造があればキャッシュした部分解を組み合わせられます。貪欲な選択が常に安全なら、DP はまったく不要かもしれません。'
      }
    ],
    tryit: {
      task: '硬貨は <code>{1, 4, 5}</code> です。貪欲なレジ係は 8 を 5 + 1 + 1 + 1（4 枚）で払いますが、4 + 4 なら 2 枚で済みます。<b>ボトムアップの DP</b> で <code>int minCoins(int[] coins, int amount)</code> を書いてください：<code>dp[x]</code> = x を作る最少の硬貨の枚数です。作れない金額なら −1 を返します。',
      hint: '<code>dp[0] = 0</code>、残りは大きな値で埋めます。1 から amount までの各 x について、x 以下のすべての硬貨 c を試します：<code>dp[x] = min(dp[x], dp[x − c] + 1)</code>。',
      solution: [
        'int minCoins(int[] coins, int amount) {',
        '    int INF = Integer.MAX_VALUE / 2;',
        '    int[] dp = new int[amount + 1];',
        '    Arrays.fill(dp, INF);',
        '    dp[0] = 0;',
        '    for (int x = 1; x <= amount; x++)',
        '        for (int c : coins)',
        '            if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1);',
        '    return dp[amount] >= INF ? -1 : dp[amount];',
        '}',
        '// minCoins(new int[]{1, 4, 5}, 8) == 2'
      ].join('\n'),
      lang: 'java'
    }
  }
});
