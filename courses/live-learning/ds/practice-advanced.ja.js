/* Data Structures track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons
 * (heap, avl, trie). Keys are the existing lesson ids in advanced.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'heap': {
    quiz: [
      { q: '最小ヒープは配列に格納されます。インデックス <code>i</code> のノードの子はどこにありますか？', o: ['<code>i + 1</code> と <code>i + 2</code>', '<code>2i</code> と <code>2i + 1</code>', '<code>2i + 1</code> と <code>2i + 2</code>', '<code>(i - 1) / 2</code>'], a: 2,
        why: '根をインデックス 0 に置くと、<code>i</code> の子は <code>2i + 1</code> と <code>2i + 2</code>、親は <code>(i - 1) / 2</code> です。ポインタは不要です。' },
      { q: 'レッスンでは、ヒープ [3, 5, 8, 9, 6, 10, 12] に <code>insert(2)</code> を行います。シフトアップでは何回交換しますか？', o: ['1', '2', '3', '7'], a: 2,
        why: '新しい 2 は 9、5、3 の順に交換し、根に到達します：交換 3 回です。シフトアップの交換回数が木の高さを超えることはありません。' },
      { q: '<code>extractMin()</code> は最小値を取り出した後、何を根に移しますか？', o: ['根の小さいほうの子', '配列の最後の要素', '最大の要素', '何も移さない：根のスロットは空のまま'], a: 1,
        why: '最後の要素を移すことで、木は完全なまま（隙間なし）に保たれます。その後、シフトダウンで順序を直します。' },
      { q: 'シフトダウンの間、移動中の値が<b>小さいほう</b>の子と交換するのはなぜですか？', o: ['コードが短くなるから', '大きいほうの子と交換すると木が不均衡になるから', '小さいほうの子は常に左にあるから', '新しい親が両方の子以下になるようにするため'], a: 3,
        why: '大きいほうの子を持ち上げると、それが小さいほうの子の親になり、ヒープの規則が崩れます。小さいほうの子を持ち上げれば、親 ≤ 両方の子が保たれます。' }
    ],
    tryit: {
      task: '<code>a</code> の最初の <code>n</code> 個の値が有効な最小ヒープ（どの親もその子以下）になっているときに true を返す <code>boolean isMinHeap(int[] a, int n)</code> を書きましょう。',
      hint: '<code>i ≥ 1</code> の各インデックスには、親 <code>(i - 1) / 2</code> がちょうど 1 つあります。各値を親と 1 回ずつ比較します。',
      solution: [
        'boolean isMinHeap(int[] a, int n) {',
        '    for (int i = 1; i < n; i++)',
        '        if (a[(i - 1) / 2] > a[i]) return false;',
        '    return true;',
        '}',
        '// isMinHeap(new int[]{2, 3, 8, 5, 6, 10, 12, 9}, 8) -> true',
        '// isMinHeap(new int[]{3, 2, 8}, 3)                -> false'
      ].join('\n'),
      lang: 'java'
    }
  },

  'avl': {
    quiz: [
      { q: 'AVL 木のノードの平衡係数とは何で、どの値が許されますか？', o: ['h(左) − h(右)、−1 から 1 まで', '子の数、0 から 2 まで', 'h(左) + h(右)、最大 2', 'ノードの深さ、最大 log n'], a: 0,
        why: 'レッスンの <code>bf()</code> は <code>h(n.left) - h(n.right)</code> を返します。−1..1 の範囲外の値になると回転が行われます。' },
      { q: '10、20、30 の順に挿入します。AVL はどの修正を行いますか？', o: ['rotateRight(10)', 'rotateLeft(10)', 'rotateLeft(20) の後に rotateRight(10)', '修正なし：木は平衡している'], a: 1,
        why: 'ノード 10 の平衡係数が −2 になり、右-右と一直線に偏るので、1 回の左回転で 20 が根に持ち上がります。' },
      { q: 'ノード 30 の平衡係数が +2 で、その左の子 25 の平衡係数が −1 です（ジグザグ）。<code>rebalance()</code> は何をしますか？', o: ['rotateRight(30) だけ', 'rotateLeft(30) の後に rotateRight(25)', 'rotateLeft(25) の後に rotateRight(30)', '部分木を一から作り直す'], a: 2,
        why: 'L-R のケースでは、まず <code>rotateLeft(25)</code> でジグザグをまっすぐにし、続いて <code>rotateRight(30)</code> で 27 を持ち上げます。' },
      { q: 'どの回転の後でも変わらないものは何ですか？', o: ['キーの中間順（ソート済み）の並び', '木全体の根', 'すべてのノードの高さ', '葉の数'], a: 0,
        why: '回転は O(1) で少数のポインタをつなぎ替えるだけです。キーの左から右への順序は変わらないので、有効な BST のままです。' }
    ],
    tryit: {
      task: 'レッスンでは <code>rotateLeft</code> を示しました。その鏡像である <code>Node rotateRight(Node y)</code> を書き、高さを正しく保ちましょう。',
      hint: '<code>rotateLeft</code> の <code>left</code> と <code>right</code> をすべて入れ替えます。高さは下から順に更新します：下に移動したノードが先です。',
      solution: [
        'Node rotateRight(Node y) {',
        '    Node x = y.left;',
        '    y.left = x.right;    // x\'s right subtree moves under y',
        '    x.right = y;',
        '    update(y);           // y is now below x',
        '    update(x);',
        '    return x;            // new root of this subtree',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'trie': {
    quiz: [
      { q: 'トライ木での <code>find(prefix)</code> にかかる時間はどれくらいですか？', o: ['O(格納された単語の数)', '単語数に対して O(log n)', '常に O(1)', 'O(接頭辞の長さ)'], a: 3,
        why: '1 文字につき 1 つのリンクをたどります。格納された単語の数は関係ありません。' },
      { q: 'トライ木にはすでに “cat” があります。<code>insert("car")</code> で新しく作られるノードはいくつですか？', o: ['0', '1', '2', '3'], a: 1,
        why: '“car” は “cat” と c-a を共有するので、新しいのは r のノードだけです。' },
      { q: '<code>insert("card")</code> の後も、ノード r が <code>end</code> フラグを保持するのはなぜですか？', o: ['葉は常にフラグを持つから', 'フラグを外すのは削除だけで、“car” はまだ単語だから', 'フラグは最も長い単語を示すから', '保持しない：フラグは d に移る'], a: 1,
        why: '<code>end</code> は「ここで単語が終わる」という意味で、「ここが葉である」という意味ではありません。car と card の両方が格納されています。' },
      { q: 'レッスンのトライ木で <code>find("cow")</code> を行うとどうなりますか？', o: ['c のノードを返す', 'c で始まるすべての単語を返す', 'c には o へのリンクがないので、2 文字目で null を返す', 'すべての単語を走査する'], a: 2,
        why: 'ノード c には a へのリンクしかありません。探索は 2 文字目で早々に <code>null</code> を返して終わります。' }
    ],
    tryit: {
      task: 'ノード <code>n</code> 以下に格納されている単語の数を数える <code>int countWords(TrieNode n)</code> を書きましょう。すると <code>countWords(find("ca"))</code> でオートコンプリートの候補数がわかります。',
      hint: '再帰を使います：ノードは <code>end</code> が true なら 1 と数え、さらに <code>next</code> 内の null でないすべての子の数を足します。',
      solution: [
        'int countWords(TrieNode n) {',
        '    if (n == null) return 0;',
        '    int c = n.end ? 1 : 0;',
        '    for (TrieNode k : n.next)',
        '        c += countWords(k);',
        '    return c;',
        '}',
        '// cat、car、card、dog を挿入した後：',
        '// countWords(find("ca")) -> 3',
        '// countWords(root)       -> 4'
      ].join('\n'),
      lang: 'java'
    }
  }
});
