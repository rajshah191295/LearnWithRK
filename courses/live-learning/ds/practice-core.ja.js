/* Data Structures track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'array': {
    quiz: [
      { q: '<code>int</code> 配列がアドレス 1000 から始まり、int 1 つが 4 バイトを使います。<code>arr[3]</code> はどこにありますか？',
        o: ['1003', '1012', '1016', '1004'], a: 1,
        why: 'アドレス = 先頭 + インデックス × サイズ = 1000 + 3 × 4 = 1012。この直接計算こそが、インデックスによるアクセスが O(1) である理由です。' },
      { q: 'レッスンで、[7, 3, 9, 4, 6] のインデックス 2 に 5 を挿入するには何回のシフトが必要でしたか？',
        o: ['1', '2', '3', '5'], a: 2,
        why: 'インデックス 4、3、2 の要素（6、4、9）が、末尾から順にそれぞれ 1 つ右へ移動します：シフト 3 回です。' },
      { q: 'シフトのループが<b>末尾</b>（<code>i = size</code>）から挿入位置に向かって逆順に進むのはなぜですか？',
        o: ['CPU キャッシュにとって速いから', '左から右へ進むと、値をコピーする前に上書きしてしまうから', 'Java ではループを逆順に数える必要があるから', 'size 変数を正しく保つため'], a: 1,
        why: '右端から <code>arr[i] = arr[i - 1]</code> をコピーすれば、どの値も失われません。左から進むと、arr[3] を移動する前に arr[2] で上書きしてしまいます。' },
      { q: '配列で O(1) の操作はどれですか？',
        o: ['インデックス 0 への挿入', '<code>arr[i]</code> の読み取り', '途中からの削除', 'ソートされていない配列での値の検索'], a: 1,
        why: 'インデックスによる読み取りは、アドレス計算 1 回だけです。先頭や途中への挿入・削除では最大 n 個の要素をシフトし、ソートされていない配列の検索ではすべての要素を調べます。' }
    ],
    tryit: {
      task: '<code>idx</code> の要素を、後ろの要素を左へシフトして削除し、新しいサイズを返す <code>int remove(int[] arr, int size, int idx)</code> を書きましょう。[7, 3, 5, 9, 4, 6]（サイズ 6）に対して <code>remove(arr, 6, 2)</code> を呼ぶと、7 3 9 4 6 が残り、5 を返すはずです。',
      hint: '挿入のループを逆にしたものです。左から右へ進み、<code>idx</code> から <code>size - 2</code> まで <code>arr[i] = arr[i + 1]</code> をコピーします。',
      solution: [
        'int remove(int[] arr, int size, int idx) {',
        '    for (int i = idx; i < size - 1; i++)',
        '        arr[i] = arr[i + 1];          // shift left',
        '    return size - 1;                  // O(n) shifts',
        '}',
        '',
        'int[] arr = {7, 3, 5, 9, 4, 6, 0};',
        'int size = remove(arr, 6, 2);',
        '// arr[0..size) = 7 3 9 4 6, size = 5'
      ].join('\n'),
      lang: 'java'
    }
  },

  'stack': {
    quiz: [
      { q: '<code>push("A")</code>、<code>push("B")</code>、<code>push("C")</code> の後、<code>pop()</code> は何を返しますか？',
        o: ['A', 'B', 'C', 'null'], a: 2,
        why: 'スタックは LIFO です：最後に push した要素（C）が最初に出ます。' },
      { q: '<code>peek()</code> と <code>pop()</code> の違いは何ですか？',
        o: ['peek() は一番下の要素を取り除く', 'peek() は先頭の要素を読むだけで残し、pop() は読んで取り除く', '同じものである', 'pop() は peek() の後でしか動かない'], a: 1,
        why: 'レッスンでは、peek() は C を返し、C はスタックに残りました。続く pop() は C を返して取り除きました。' },
      { q: 'スタックを使うのが自然なタスクはどれですか？',
        o: ['到着順に客の対応をする', 'テキストエディタの元に戻す（undo）', '印刷ジョブを順番に送る', 'ラウンドロビンのスケジューリング'], a: 1,
        why: 'undo は最も新しい操作から順に取り消します。これはまさに LIFO です。他のタスクは先着順なので、キューです。' },
      { q: 'レッスンで、古い <code>Stack</code> クラスではなく <code>ArrayDeque</code> を使うのはなぜですか？',
        o: ['ArrayDeque はソートされているから', 'ArrayDeque は現代の Java で推奨される高速なスタックで、Stack は古い同期化クラスだから', 'Stack は String を保持できないから', 'ArrayDeque は null 値を許すから'], a: 1,
        why: '<code>java.util.Stack</code> は Vector を継承しており、呼び出しのたびにロックします。Java のドキュメントは、スタックには <code>Deque</code>（たとえば ArrayDeque）を推奨しています。' }
    ],
    tryit: {
      task: '<code>s</code> 内の括弧 ( ) [ ] { } が正しく対応しているかを調べる <code>boolean balanced(String s)</code> を書きましょう。<code>"{[()]}"</code> → true、<code>"([)]"</code> → false、<code>"(("</code> → false です。',
      hint: '開き括弧はすべて push します。閉じ括弧では、スタックが空でなく、<code>pop()</code> が対応する開き括弧を返す必要があります。最後にスタックが空になっていなければなりません。',
      solution: [
        'boolean balanced(String s) {',
        '    Deque<Character> st = new ArrayDeque<>();',
        '    for (char c : s.toCharArray()) {',
        '        if ("([{".indexOf(c) >= 0) st.push(c);',
        '        else if (")]}".indexOf(c) >= 0) {',
        '            if (st.isEmpty()) return false;',
        '            char open = st.pop();',
        '            if ("([{".indexOf(open) != ")]}".indexOf(c)) return false;',
        '        }',
        '    }',
        '    return st.isEmpty();',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'queue': {
    quiz: [
      { q: '<code>offer("A")</code>、<code>offer("B")</code>、<code>offer("C")</code> の後、<code>poll()</code> は何を返しますか？',
        o: ['A', 'B', 'C', 'null'], a: 0,
        why: 'キューは FIFO です：A が最初に来たので、A が最初に出ます。' },
      { q: 'レッスンでは、A が出た後に D が offer されます。D はどこに入りますか？',
        o: ['空きがあるので先頭へ', '末尾、C の後ろへ', 'A がいた元のスロットへ', 'B と C の間へ'], a: 1,
        why: '新しい要素は常に末尾に並びます。B、C、D の順序が保たれるので、次の poll() は B を返します。' },
      { q: '失敗したときに例外を投げる代わりに特別な値を返す <code>Queue</code> のメソッドの組はどれですか？',
        o: ['add() と remove()', 'offer() と poll()', 'push() と pop()', 'put() と get()'], a: 1,
        why: '<code>offer</code> は容量制限付きのキューが満杯なら false を返し、<code>poll</code> はキューが空なら null を返します。<code>add</code> と <code>remove</code> は代わりに例外を投げます。' },
      { q: 'キューを使うのが自然なタスクはどれですか？',
        o: ['括弧の対応を調べる', '単語を逆順にする', '幅優先探索で、見つけた順にノードを訪問する', 'undo の履歴'], a: 2,
        why: 'BFS はノードを発見した順に処理する必要があり、これは FIFO です。他の 3 つは LIFO、つまりスタックが必要です。' }
    ],
    tryit: {
      task: 'プリンタのキューをシミュレートしましょう。ジョブ "a.pdf"、"b.pdf"、"c.pdf" が届き、プリンタが 1 件印刷し、次に "d.pdf" が届き、その後キューが空になるまで印刷します。印刷するたびにジョブを出力します。期待される順序：a.pdf、b.pdf、c.pdf、d.pdf。',
      hint: '<code>Queue&lt;String&gt; q = new ArrayDeque&lt;&gt;()</code> を使います。<code>q.poll()</code> で出力し、最後は <code>while (!q.isEmpty())</code> でループします。',
      solution: [
        'Queue<String> q = new ArrayDeque<>();',
        'q.offer("a.pdf"); q.offer("b.pdf"); q.offer("c.pdf");',
        'System.out.println(q.poll());      // a.pdf',
        'q.offer("d.pdf");',
        'while (!q.isEmpty())',
        '    System.out.println(q.poll());  // b.pdf, c.pdf, d.pdf'
      ].join('\n'),
      lang: 'java'
    }
  },

  'linked-list': {
    quiz: [
      { q: '連結リストの 3 番目の要素を読むのが O(1) ではなく O(n) なのはなぜですか？',
        o: ['ノードがソートされているから', 'ノードはメモリ上のどこにでもあり得るので、head から next ポインタをたどる必要があるから', 'Java が先にすべての値を確認するから', 'リストはサイズを末尾に格納しているから'], a: 1,
        why: '配列のようなアドレス計算式がありません。ノードにたどり着く唯一の方法は、チェーンを 1 ホップずつたどることです。' },
      { q: 'ノード p の後ろにノード n を挿入するとき、正しいポインタ変更の順序はどれですか？',
        o: ['p.next = n; の後に n.next = p.next;', 'n.next = p.next; の後に p.next = n;', 'n.next = p; の後に p.next = n;', 'どちらの順序でもよい'], a: 1,
        why: 'まず新しいノードの next を設定します。先に p.next を変えると、リストの残り（レッスンではノード 5）へのリンクが失われます。' },
      { q: 'レッスンで、8 の後ろに 7 を挿入したとき、既存の要素のうちいくつがメモリ上で移動しましたか？',
        o: ['0', '1', '2', 'すべて'], a: 0,
        why: '変わるのはポインタ 2 つだけです。ノードは 1 つも移動しません。これが配列への挿入に対する大きな利点です。' },
      { q: 'リスト 3 → 8 → 5 に対して、ループ <code>while (cur != null) cur = cur.next;</code> は何をしますか？',
        o: ['5 で止まる', 'すべてのノードを訪問し、cur == null で終わる', '無限ループになる', '1 つおきにノードを飛ばす'], a: 1,
        why: '各ステップで次のノードへ移動します。5 の後は <code>cur.next</code> が null なので、cur が null になってループが終わります。' }
    ],
    tryit: {
      task: 'レッスンの <code>Node</code> クラスを使って、リストをその場で反転し、新しい head を返す <code>Node reverse(Node head)</code> を書きましょう。3 → 8 → 7 → 5 は 5 → 7 → 8 → 3 になるはずです。',
      hint: '3 つのポインタを使います：<code>prev</code>（null から開始）、<code>cur</code>（head から開始）、<code>next</code>。各ステップで cur.next を保存し、cur.next を prev に向け、prev と cur を 1 つ進めます。',
      solution: [
        'Node reverse(Node head) {',
        '    Node prev = null, cur = head;',
        '    while (cur != null) {',
        '        Node next = cur.next;   // save the rest',
        '        cur.next = prev;        // turn the arrow round',
        '        prev = cur;',
        '        cur = next;',
        '    }',
        '    return prev;                // the old tail',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'bst': {
    quiz: [
      { q: '50、30、70、20、40、60 の順に挿入します。40 はどこに入りますか？',
        o: ['50 の左の子', '30 の右の子', '70 の左の子', '20 の右の子'], a: 1,
        why: '40 &lt; 50 なので左の 30 へ、40 &gt; 30 なので右へ進みます。30 の右の子は空なので、40 はそこに入ります。' },
      { q: 'レッスンの木で、<code>has(40)</code> には何回の比較が必要でしたか？',
        o: ['1', '2', '3', '6'], a: 2,
        why: '40 と 50（左へ）、40 と 30（右へ）、40 と 40（発見）：比較 3 回です。ノード 70、20、60 は一度も訪問されません。' },
      { q: '空の BST に 10、20、30、40、50 の順で挿入するとどうなりますか？',
        o: ['完全に平衡した木', '右に一直線に伸びる長い鎖になり、探索が O(n) になる', 'キーはランダムでなければならないのでエラー', '根が自動的に 30 に変わる'], a: 1,
        why: '各キーはそれまでのどのキーよりも大きいので、常に右へ進みます。普通の BST は再平衡しません。AVL 木や赤黒木がこれを解決します。' },
      { q: 'BST のキーをソート順で返す走査はどれですか？',
        o: ['前順（ノード、左、右）', 'レベル順', '中間順（左、ノード、右）', '後順（左、右、ノード）'], a: 2,
        why: '左の部分木はすべて小さく、右はすべて大きいので、左 → ノード → 右の順で訪問すると、キーを小さい順にたどれます。' }
    ],
    tryit: {
      task: 'レッスンの <code>Node</code>（<code>val</code>、<code>left</code>、<code>right</code> を持つ）を使って、最小のキーを返す <code>int min(Node r)</code> と、レベル数（空の木 = 0）を返す <code>int height(Node r)</code> を書きましょう。レッスンの木では min = 20、height = 3 です。',
      hint: '最小のキーは最も左のノードです：<code>left == null</code> になるまで左へ進み続けます。高さは 1 + 2 つの部分木の高さの大きいほうです。',
      solution: [
        'int min(Node r) {',
        '    while (r.left != null) r = r.left;',
        '    return r.val;                       // 20',
        '}',
        'int height(Node r) {',
        '    if (r == null) return 0;',
        '    return 1 + Math.max(height(r.left), height(r.right));   // 3',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'hash-map': {
    quiz: [
      { q: 'レッスンでは、<code>"cat".hashCode()</code> は 98262 で、バケットは 8 個です。"cat" はどのバケットに入りますか？',
        o: ['2', '6', '8', '98'], a: 1,
        why: '98262 % 8 = 6（98262 = 8 × 12282 + 6）。マップはバケット 6 に直接ジャンプします。' },
      { q: '"dog" と "owl" はどちらもバケット 4 に入ります。マップはどうしますか？',
        o: ['dog を owl で上書きする', '例外を投げる', '両方をバケット 4 の小さなチェーンに保持する', 'owl をバケット 5 に移す'], a: 2,
        why: 'これが衝突です。Java の HashMap は両方のエントリをそのバケットに保持します（連結リスト、またはチェーンが長くなれば小さな木）。' },
      { q: '<code>get("owl")</code> は、バケット 4 の中から正しいエントリをどのように見つけますか？',
        o: ['バケットの最初のエントリを返す', '一致するまで、チェーンに沿って equals() でキーを比較する', '値を比較する', 'マップ全体を再ハッシュする'], a: 1,
        why: 'ハッシュが選ぶのはバケットだけです。その中でマップはキーを比較し（dog ✗、owl ✓）、9 を返します。' },
      { q: 'HashMap の検索が常に O(1) ではなく「平均 O(1)」なのはなぜですか？',
        o: ['hashCode() が遅いから', '1 つのバケットにキーが多いと、チェーンをたどる距離が長くなるから', 'マップがソートされているから', 'Java がすべてのバケットを確認するから'], a: 1,
        why: '良いハッシュとリサイズがあれば、チェーンはとても短く保たれます。多くのキーが衝突すると、1 つのチェーンをたどる距離が伸びます。' }
    ],
    tryit: {
      task: '各単語の出現回数を数える <code>Map&lt;String, Integer&gt; countWords(String[] words)</code> を書きましょう。{"cat", "dog", "cat", "owl", "cat"} に対しては cat=3、dog=1、owl=1 になるはずです。',
      hint: '各単語について <code>getOrDefault(w, 0)</code> で現在の回数を読み、回数 + 1 を put し直します。または <code>merge(w, 1, Integer::sum)</code> を使います。',
      solution: [
        'Map<String, Integer> countWords(String[] words) {',
        '    Map<String, Integer> m = new HashMap<>();',
        '    for (String w : words)',
        '        m.put(w, m.getOrDefault(w, 0) + 1);   // O(1) each',
        '    return m;',
        '}',
        '',
        'countWords(new String[] {"cat", "dog", "cat", "owl", "cat"});',
        '// {cat=3, dog=1, owl=1}'
      ].join('\n'),
      lang: 'java'
    }
  }
});
