/* Algorithms track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'big-o': {
    quiz: [
      { q: 'レッスンの <code>logN(64)</code> は何ステップを数えますか？', o: ['6', '32', '64', '8'], a: 0,
        why: '1 になるまで半分にします：64 → 32 → 16 → 8 → 4 → 2 → 1。半分にするのは 6 回で、これは log₂ 64 です。' },
      { q: 'O(n²) の方法が 10,000 個の要素に 1 秒かかります。20,000 個ではおよそ何秒ですか？', o: ['2 秒', '1 秒ちょっと', '4 秒', '8 秒'], a: 2,
        why: 'n を 2 倍にすると n² は 2² = 4 倍になります。レッスンで 64 ステップが 256 になったのと同じです。' },
      { q: '<code>5n² + 100n + 7</code> を Big-O でどう書きますか？', o: ['O(5n²)', 'O(n² + n)', 'O(100n)', 'O(n²)'], a: 3,
        why: '定数係数 5 と、増え方が遅い項 100n と 7 を捨てます。n が大きいと、作業のほとんどすべてが n² の項です。' },
      { q: 'n 個の要素を回すループが、毎回 n 個の要素を持つ <code>ArrayList</code> に対して <code>list.contains(x)</code> を呼び出します。全体の計算量は？', o: ['O(n)', 'O(n²)', 'O(n log n)', 'O(1)'], a: 1,
        why: '<code>ArrayList.contains</code> は線形探索で O(n) です。それを n 回行うと掛け算になり O(n²) です。<code>HashSet</code> なら各検索は平均 O(1) になります。' }
    ],
    tryit: {
      task: '<code>for (i = 0; i &lt; n; i++) for (j = 0; j &lt; i; j++)</code> のステップ数を数える <code>long triangle(int n)</code> を書いてください。n = 8、16、64 で出力します。内側のループは毎回短くなりますが、それでも O(n²) でしょうか？',
      hint: '内側のループでカウンタに 1 を足します。各結果を n² / 2 と比べましょう。',
      solution: [
        'long triangle(int n) {',
        '    long c = 0;',
        '    for (int i = 0; i < n; i++)',
        '        for (int j = 0; j < i; j++) c++;',
        '    return c;                 // n(n-1)/2',
        '}',
        '',
        'for (int n : new int[] {8, 16, 64})',
        '    System.out.println(n + ": " + triangle(n));',
        '// 8: 28   16: 120   64: 2016',
        '// 約 n² / 2。半分は定数倍なので、やはり O(n²)'
      ].join('\n'),
      lang: 'java'
    }
  },

  'dfs-topo-sort': {
    quiz: [
      { q: 'レッスンの <code>dfs</code> では、ノードはいつ <code>order</code> に追加されますか？', o: ['訪問済みにした直後', '隣接ノードをすべて探索した後', '隣接ノードを探索する前', '入ってくる矢印がないときだけ'], a: 1,
        why: '<code>order.add(n)</code> は隣接ノードのループの後にあるので、ノードはそこから到達できるものがすべて完了したときにだけ「完了」します。' },
      { q: 'レッスンで<b>最初に</b>完了したノードはどれですか？', o: ['A', 'F', 'D', 'E'], a: 2,
        why: 'DFS は A → B → D と進みました。D には出ていく矢印がないので、B や A より先に最初に完了しました。' },
      { q: '最後に完了順を<b>逆順</b>にするのはなぜですか？', o: ['ノードをアルファベット順に並べるため', '外側のループがノードを逆向きに訪問するため', 'コールスタックを元に戻すため', 'ノードはその後に来るべきものがすべて終わってから完了するので、逆にするとそれらより前に来るため'], a: 3,
        why: 'u → v なら、v は u より先に完了します。逆順にすると u が v より前に来て、まさに矢印が求める順序になります。' },
      { q: 'DFS 中に、まだ<b>コールスタック上</b>にあるノードへの矢印をたどりました。これは何を意味しますか？', o: ['グラフに閉路があり、トポロジカル順序は存在しない', 'そのノードをもう一度訪問すべきである', 'グラフが非連結である', '最短経路を見つけた'], a: 0,
        why: 'スタック上のノードは現在のノードの祖先です。そこへ戻る矢印はループを閉じ、ループ内のタスクはすべてが互いに「先」になることはできません。' }
    ],
    tryit: {
      task: 'レッスンのコードに<b>閉路検出</b>を追加してください。ノードごとに 3 つの状態を使います：0 = 未訪問、1 = スタック上、2 = 完了。状態 1 のノードへの矢印があれば例外を投げます。A → B、B → C、C → A のグラフでテストしましょう。',
      hint: '<code>dfs</code> に入ったときに状態を 1 に、<code>order.add(n)</code> の直前に 2 にします。再帰する前に隣接ノードの状態を確認しましょう。',
      solution: [
        'Map<Character, Integer> state = new HashMap<>();',
        'List<Character> order = new ArrayList<>();',
        '',
        'void dfs(char n) {',
        '    state.put(n, 1);                          // on the stack',
        '    for (char nb : graph.get(n)) {',
        '        int s = state.getOrDefault(nb, 0);',
        '        if (s == 1) throw new IllegalStateException("cycle at " + nb);',
        '        if (s == 0) dfs(nb);',
        '    }',
        '    state.put(n, 2);                          // finished',
        '    order.add(n);',
        '}',
        '// A -> B -> C -> A: dfs(A) は A、B、C に入り、状態 1 の A に出会う -> 閉路'
      ].join('\n'),
      lang: 'java'
    }
  },

  'two-pointers-window': {
    quiz: [
      { q: 'レッスンでウィンドウを縮めるのに、<code>if</code> ではなく <code>while (sum &gt; budget)</code> を使うのはなぜですか？', o: ['Java では <code>while</code> のほうが <code>if</code> より速いから', '1 ステップでは足りないことがあるから — a[7] では左ポインタを 2 回動かす必要があった', '右ポインタも動かすため', '予算が変わるから'], a: 1,
        why: '5 を加えると合計は 13 になりました。1 つ取り除いても 9 で、まだ 8 を超えるため、2 回目の除外が必要でした。' },
      { q: '<code>a = {2, 2, 2, 2}</code>、予算 5 のとき、<code>longestWithin</code> は何を返しますか？', o: ['1', '4', '3', '2'], a: 3,
        why: '2 個の合計は 4 で収まります。3 個の合計は 6 で収まりません。したがって最長の区間は 2 です。' },
      { q: '配列に<b>負の</b>数が含まれ得ると、この方法が破綻するのはなぜですか？', o: ['Java は負の数を足せないから', '配列を先にソートする必要があるから', '要素を取り除くと合計が増えることがあり、縮めても必ずしも役に立たないから', 'ウィンドウが決して大きくならないから'], a: 2,
        why: 'この方法は「ウィンドウが大きいほど合計は小さくならない」ことを前提にしています。負の数があるとそれが成り立たず、ポインタが最良のウィンドウを見逃すことがあります。' },
      { q: 'n 個の要素に対して、この方法のポインタの移動は最大何回ですか？', o: ['約 2n', '約 n²', '約 n log n', 'ちょうど n'], a: 0,
        why: 'right は n 回動き、left は後戻りしないので合計でも最大 n 回しか動きません。レッスンでは 8 + 5 = 13 回でした。' }
    ],
    tryit: {
      task: '固定サイズのスライディングウィンドウを使い、<b>隣り合う k 個</b>の要素の合計の最大値を求める <code>int maxSumOfK(int[] a, int k)</code> を書いてください。<code>{3, 1, 2, 4, 1, 1, 2, 5}</code>、k = 3 でテストしましょう。',
      hint: '最初の k 個を合計します。その後は次の要素ごとに、それを足し、ウィンドウから出ていく要素を引きます：<code>sum += a[i] - a[i - k]</code>。',
      solution: [
        'int maxSumOfK(int[] a, int k) {',
        '    int sum = 0;',
        '    for (int i = 0; i < k; i++) sum += a[i];',
        '    int best = sum;',
        '    for (int i = k; i < a.length; i++) {',
        '        sum += a[i] - a[i - k];      // slide by one',
        '        best = Math.max(best, sum);',
        '    }',
        '    return best;',
        '}',
        '// ウィンドウの合計: 6, 7, 7, 6, 4, 8  -> 8 (1 + 2 + 5)'
      ].join('\n'),
      lang: 'java'
    }
  },

  'greedy': {
    quiz: [
      { q: '会議室の貪欲法を正しくするソート順はどれですか？', o: ['開始が早い順', '会議が短い順', '終了が早い順', '開始が遅い順'], a: 2,
        why: '早く終わるほど、残りの会議に多くの時間を残せます。レッスンでは、開始が早い順だと 3 件ではなく 2 件しか予約できないことを示しました。' },
      { q: 'A (1–4) を予約した後、B (3–5) がスキップされたのはなぜですか？', o: ['B は 3 に始まり、会議室が空く 4 より前だから', 'B は A より長いから', 'B は D より後に終わるから', 'B はまだソートされていなかったから'], a: 0,
        why: '判定は <code>mt[0] &gt;= freeAt</code> です。3 は 4 より小さいので、B は A と重なってしまいます。' },
      { q: '硬貨 {4, 3, 1} で金額 6 を払うとき、「大きい硬貨から」では何枚使いますか？', o: ['2', '4', '1', '3'], a: 3,
        why: '4 を取り、次に 1 と 1：3 枚です。最適な答えは 3 + 3 のわずか 2 枚で、ここでは貪欲法は最適ではありません。' },
      { q: '新しい貪欲なルールを考えました。それを信頼する最善の方法は？', o: ['大きな入力で 1 回実行する', '証明（例えば交換論法）し、小さな入力で総当たりと比べて検証する', '速いことを確認する', '入力をソートしていることを確認する'], a: 1,
        why: '貪欲なルールは正しく見えても間違っていることがよくあります。証明に加え、多数の小さなケースで総当たりと比べれば、誤ったルールを見つけられます。' }
    ],
    tryit: {
      task: '貪欲法と最適な両替を比較しましょう。動的計画法で <code>minCoins(coins, amt)</code> を書き、1 から 20 までの金額のうち <code>greedyCoins</code>（レッスンのもの）のほうが多くの硬貨を使う金額をすべて出力してください。硬貨は {4, 3, 1} を使います。',
      hint: '<code>best[0] = 0</code>。各金額 v について、v 以下の硬貨 c すべてで <code>best[v] = min(best[v - c] + 1)</code> を求めます。',
      solution: [
        'int minCoins(int[] coins, int amt) {',
        '    int[] best = new int[amt + 1];',
        '    for (int v = 1; v <= amt; v++) {',
        '        best[v] = Integer.MAX_VALUE;',
        '        for (int c : coins)',
        '            if (c <= v) best[v] = Math.min(best[v], best[v - c] + 1);',
        '    }',
        '    return best[amt];',
        '}',
        '',
        'int[] coins = {4, 3, 1};',
        'for (int v = 1; v <= 20; v++)',
        '    if (greedyCoins(coins, v) > minCoins(coins, v))',
        '        System.out.println(v);     // 6, 10, 14, 18'
      ].join('\n'),
      lang: 'java'
    }
  }
});
