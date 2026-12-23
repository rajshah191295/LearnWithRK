/* Algorithms track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (scenes.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'linear-search': {
    quiz: [
      { q: 'レッスンでは、<code>{7, 3, 9, 4, 8, 2}</code> から <b>4</b> を見つけるのに何回の比較が必要でしたか？', o: ['1', '6', '3', '4'], a: 3,
        why: '7、3、9、そして 4 と比べて — 4 回の比較で — インデックス 3 を返しました。' },
      { q: '目的の値が配列に<b>ない</b>とき、<code>linearSearch</code> は何を返しますか？', o: ['-1', '0', '最後のインデックス', '例外が投げられる'], a: 0,
        why: '一致が見つからないままループが終わるので、メソッドは <code>return -1;</code> に到達します — 実在のインデックスにはなり得ない値です。' },
      { q: '最悪の場合、n 個の要素に対して線形探索は何回比較しますか？', o: ['log n', 'n', 'n / 2', '1'], a: 1,
        why: '目的の値が最後にあるか存在しない場合、すべての要素を 1 回ずつ確認します：n 回の比較、O(n) です。' },
      { q: '線形探索について正しいのはどれですか？', o: ['配列がソートされている必要がある', '数値の配列でしか動かない', 'ソートされていないデータでも動く', '常に二分探索より速い'], a: 2,
        why: '順序について何も仮定しない — それが強みです。二分探索は速いですが、ソート済みのデータが必要です。' }
    ],
    tryit: {
      task: '<b>最後に</b>一致した位置のインデックス、なければ -1 を返す <code>int lastIndexOf(int[] arr, int t)</code> を書いてください。<code>{4, 1, 4, 2}</code> と t = 4 でテストしましょう（期待値：2）。',
      hint: 'ループを <code>arr.length - 1</code> から 0 まで逆向きに回し、最初に出会った一致を返します。',
      solution: [
        'int lastIndexOf(int[] arr, int t) {',
        '    for (int i = arr.length - 1; i >= 0; i--) {',
        '        if (arr[i] == t) return i;',
        '    }',
        '    return -1;',
        '}',
        '',
        'lastIndexOf(new int[] {4, 1, 4, 2}, 4);   // 2'
      ].join('\n'),
      lang: 'java'
    }
  },

  'binary-search': {
    quiz: [
      { q: '二分探索を使う前に、何が成り立っている必要がありますか？', o: ['配列に重複がない', '配列がソートされている', '配列の長さが 2 のべき乗である', '目的の値が配列にある'], a: 1,
        why: '半分を捨てられるのは、中央より左がすべて小さく、右がすべて大きいときだけです。' },
      { q: 'レッスンの配列には 9 個の要素（インデックス 0–8）があります。最初に確認される値はどれですか？', o: ['2', '72', '16', '23'], a: 2,
        why: 'mid = (0 + 8) / 2 = 4 で、<code>a[4]</code> は 16 です。' },
      { q: '<code>a[mid] &lt; t</code> のとき、コードは何をしますか？', o: ['<code>hi = mid - 1</code>', '<code>return mid</code>', '<code>lo = 0</code>', '<code>lo = mid + 1</code>'], a: 3,
        why: '目的の値は中央より大きいので、右側にしかあり得ません。mid を含む左半分は捨てられます。' },
      { q: '要素が 1,000,000 個のソート済み配列で、二分探索に必要な比較はおよそ何回ですか？', o: ['約 20 回', '約 1,000 回', '約 500,000 回', '約 100 回'], a: 0,
        why: '比較のたびに範囲が半分になります：2²⁰ ≈ 1,000,000 なので約 20 回です。これが O(log n) です。' }
    ],
    tryit: {
      task: '値が <b>t 以上</b>となる最初のインデックス（なければ <code>a.length</code>）を返す <code>int lowerBound(int[] a, int t)</code> を書いてください。t を挿入すべき位置です。レッスンの配列と t = 20 でテストしましょう（期待値：5）。',
      hint: '半開区間 <code>lo = 0, hi = a.length</code> を使います。<code>a[mid] &lt; t</code> なら <code>lo = mid + 1</code>、そうでなければ <code>hi = mid</code> にします。<code>lo == hi</code> になったら止めます。',
      solution: [
        'int lowerBound(int[] a, int t) {',
        '    int lo = 0, hi = a.length;',
        '    while (lo < hi) {',
        '        int mid = (lo + hi) / 2;',
        '        if (a[mid] < t) lo = mid + 1;',
        '        else hi = mid;',
        '    }',
        '    return lo;',
        '}',
        '',
        'int[] a = {2, 5, 8, 12, 16, 23, 38, 56, 72};',
        'lowerBound(a, 20);   // 5 (23 is the first value >= 20)'
      ].join('\n'),
      lang: 'java'
    }
  },

  'bubble-sort': {
    quiz: [
      { q: 'バブルソートの<b>最初の</b>パスの後に保証されることは？', o: ['配列がソートされている', '最大値が末尾にある', '最小値が先頭にある', 'まだ何も保証されない'], a: 1,
        why: '最大値はすべての比較に勝つので、右端まで運ばれます — レッスンでは 5 が末尾まで浮かび上がりました。' },
      { q: '内側のループが <code>j &lt; n - 1</code> ではなく <code>j &lt; n - 1 - i</code> まで回るのはなぜですか？', o: ['配列の範囲外を読まないため', '最初の i 個をスキップするため', 'タイプミスで、どちらも同じ', '最後の i 個はすでに最終位置にあるため'], a: 3,
        why: '各パスで末尾の値が 1 つずつ確定するので、後のパスはより早く止められます。' },
      { q: 'バブルソートの最悪の場合の時間計算量は？', o: ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'], a: 0,
        why: '最大 n 回のパスがあり、各パスで最大 n 回比較します。' },
      { q: '入力がすでにソート済みのとき、バブルソートを O(n) で終えるには？', o: ['右から左へソートする', '内部で二分探索を使う', 'パス全体で交換が 1 回もなければ止める', '2 つ離れた要素同士を比較する'], a: 2,
        why: 'あるパスで交換がなければ、隣り合うペアはすべて正しい順序なので、配列はソート済みです。ソート済みの入力では 1 パスでそうなります。' }
    ],
    tryit: {
      task: 'レッスンの <code>bubbleSort</code> に<b>早期終了</b>を追加してください：交換のないパスがあれば止めます。パスの回数を返します。<code>{1, 2, 3, 4, 5}</code>（期待値：1）と <code>{5, 2, 4, 1, 3}</code> でテストしましょう。',
      hint: '各パスの最初に <code>boolean swapped = false</code> とし、交換したら <code>true</code> にします。内側のループの後で <code>if (!swapped) break;</code> とします。',
      solution: [
        'int bubbleSort(int[] a) {',
        '    int n = a.length, passes = 0;',
        '    for (int i = 0; i < n - 1; i++) {',
        '        boolean swapped = false;',
        '        passes++;',
        '        for (int j = 0; j < n - 1 - i; j++) {',
        '            if (a[j] > a[j + 1]) {',
        '                int tmp = a[j]; a[j] = a[j + 1]; a[j + 1] = tmp;',
        '                swapped = true;',
        '            }',
        '        }',
        '        if (!swapped) break;     // already sorted',
        '    }',
        '    return passes;',
        '}',
        '// {1, 2, 3, 4, 5} -> 1 パス    {5, 2, 4, 1, 3} -> 4 パス'
      ].join('\n'),
      lang: 'java'
    }
  },

  'merge-sort': {
    quiz: [
      { q: '<code>mergeSort</code> の基本ケースは何ですか？', o: ['配列がすでにソートされている', 'mid == 0', '2 つの半分が等しい', '<code>lo &gt;= hi</code>：要素が 1 個か 0 個で、すでにソート済み'], a: 3,
        why: '要素が 1 つだけの範囲は順序が乱れようがないので、再帰はそこで止まります。' },
      { q: 'レッスンでは、8 個の要素に何段階の分割が必要ですか？', o: ['3', '8', '4', '2'], a: 0,
        why: '8 → 4 → 2 → 1：半分にするのは 3 回で、これは log₂ 8 です。' },
      { q: '2 つのソート済みリストをマージするとき、次に結果へ入るのはどの要素ですか？', o: ['常に左のリストの次の要素', '2 つの先頭要素のうち小さいほう', '2 つの先頭要素のうち大きいほう', 'ランダムな先頭要素'], a: 1,
        why: 'どちらのリストもソート済みなので、残りの最小の要素は 2 つの先頭のどちらかにあります。' },
      { q: 'マージソートの時間計算量と追加の空間は？', o: ['時間 O(n²)、空間 O(1)', '時間 O(n log n)、空間 O(1)', '時間 O(n log n)、追加の空間 O(n)', '時間 O(n)、空間 O(n)'], a: 2,
        why: 'log n 段の各段で O(n) のマージ処理があります。標準的なマージには n 個の要素の一時配列が必要です。' }
    ],
    tryit: {
      task: '2 つの<b>ソート済み</b>配列を 1 つのソート済み配列にマージする <code>int[] merge(int[] x, int[] y)</code> を書いてください。<code>{3, 27, 38, 43}</code> と <code>{9, 10, 15, 82}</code> でテストしましょう。',
      hint: '各配列へのインデックスを 1 つずつ持ちます。小さいほうの先頭要素をコピーし、そのインデックスを進めます。片方の配列が尽きたら、もう片方の残りをコピーします。',
      solution: [
        'int[] merge(int[] x, int[] y) {',
        '    int[] out = new int[x.length + y.length];',
        '    int i = 0, j = 0, k = 0;',
        '    while (i < x.length && j < y.length)',
        '        out[k++] = (x[i] <= y[j]) ? x[i++] : y[j++];',
        '    while (i < x.length) out[k++] = x[i++];',
        '    while (j < y.length) out[k++] = y[j++];',
        '    return out;',
        '}',
        '// {3, 9, 10, 15, 27, 38, 43, 82}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'recursion': {
    quiz: [
      { q: '<code>factorial</code> が自分自身を永遠に呼び出し続けないのは、何のおかげですか？', o: ['基本ケース <code>if (n == 1) return 1;</code>', 'コールスタックのサイズ', '掛け算', '<code>int</code> 型'], a: 0,
        why: '呼び出しのたびに n が小さくなり、n が 1 に達すると、メソッドは自分を再び呼ばずに戻ります。' },
      { q: '<code>factorial(4)</code> で、スタック上に同時に積まれる <code>factorial</code> のフレームは最大いくつですか？', o: ['1', '2', '4', '24'], a: 2,
        why: '基本ケースに達した時点で、factorial(4)、(3)、(2)、(1) がすべて同時に待っています。' },
      { q: '<code>factorial(2)</code> は <code>factorial(3)</code> にどんな値を返しますか？', o: ['1', '2', '6', '3'], a: 1,
        why: 'factorial(2) は 2 × factorial(1) = 2 × 1 = 2 を計算し、ポップして 2 を返します。' },
      { q: 'Java で基本ケースを取り除くと、何が起きますか？', o: ['0 を返す', '1 を返す', '静かに永遠にループする', 'スタックがいっぱいになり、<code>StackOverflowError</code> が投げられる'], a: 3,
        why: '呼び出しのたびにフレームが追加されます。基本ケースがないとフレームが決してポップされず、コールスタックの領域が尽きます。' }
    ],
    tryit: {
      task: 'b の e 乗を計算する再帰の <code>long power(long b, int e)</code> を書いてください。まず O(e) で作ります。次に <code>b^e = (b^(e/2))²</code> を使って O(log e) にします。<code>power(2, 10)</code> = 1024 でテストしましょう。',
      hint: '基本ケース：<code>e == 0</code> なら 1 を返します。高速版では <code>half = power(b, e / 2)</code> を 1 回だけ計算し、<code>half * half</code> を返します。e が奇数ならさらに b を掛けます。',
      solution: [
        'long power(long b, int e) {          // O(e)',
        '    if (e == 0) return 1;             // base case',
        '    return b * power(b, e - 1);',
        '}',
        '',
        'long fastPower(long b, int e) {      // O(log e)',
        '    if (e == 0) return 1;',
        '    long half = fastPower(b, e / 2);',
        '    return (e % 2 == 0) ? half * half : half * half * b;',
        '}',
        '// power(2, 10) == fastPower(2, 10) == 1024'
      ].join('\n'),
      lang: 'java'
    }
  },

  'bfs': {
    quiz: [
      { q: 'BFS がノードをレベルごとに訪問できるのは、どのデータ構造のおかげですか？', o: ['スタック', 'ソート済み配列', 'キュー', 'ハッシュマップ'], a: 2,
        why: 'キューは先入れ先出しです：早く見つかった（始点に近い）ノードが、後で見つかったノードより先に訪問されます。' },
      { q: 'レッスンでは、ノードをどの順序で訪問しましたか？', o: ['A B C D E F', 'A B D E C F', 'A C F E B D', 'A B E D C F'], a: 0,
        why: 'レベル 0：A。レベル 1：B、C。レベル 2：D、E、F — キューに入った順です。' },
      { q: 'C を訪問したとき、E がキューに 2 回目に追加されなかったのはなぜですか？', o: ['E には隣接ノードがないから', 'E はすでに <code>seen</code> 集合に入っていたから', 'C は E の後に訪問されるから', 'キューがいっぱいだったから'], a: 1,
        why: '<code>seen.add(nb)</code> はすでにあるノードに対して false を返すので、E は再びキューに入りません。' },
      { q: '<b>重みなし</b>グラフで BFS が見つけるものは？', o: ['最長経路', 'トポロジカル順序', '重みを考慮した最安の経路', '始点からの最短経路（辺の数が最少）'], a: 3,
        why: 'ノードは距離の順に到達されるので、あるノードに最初に到達した経路が最短経路です。重みがある場合はダイクストラ法が必要です。' }
    ],
    tryit: {
      task: '<code>bfs</code> を、各ノードが始点から何辺離れているかを返す <code>Map&lt;Node, Integer&gt; distances(Node start)</code> に変えてください。レッスンのグラフでは、A は 0、B と C は 1、D、E、F は 2 になるはずです。',
      hint: '<code>seen</code> 集合の代わりにマップを使います：距離を持つノードが訪問済みです。隣接ノードの距離は、現在のノードの距離 + 1 です。',
      solution: [
        'Map<Node, Integer> distances(Node start) {',
        '    Map<Node, Integer> dist = new HashMap<>();',
        '    Queue<Node> q = new LinkedList<>();',
        '    dist.put(start, 0); q.add(start);',
        '    while (!q.isEmpty()) {',
        '        Node n = q.poll();',
        '        for (Node nb : n.neighbors) {',
        '            if (!dist.containsKey(nb)) {',
        '                dist.put(nb, dist.get(n) + 1);',
        '                q.add(nb);',
        '            }',
        '        }',
        '    }',
        '    return dist;',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  }
});
