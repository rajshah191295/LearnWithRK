/* Algorithms track — "Check yourself" quizzes and "Try it" tasks for the Real-world lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hash-dedupe': {
    quiz: [
      {
        q: 'レッスンでは、<code>dedupeSlow()</code> が 6 件のスキャン <code>[41, 17, 41, 88, 17, 63]</code> を処理します。<code>out.contains()</code> の比較は合計何回ですか？',
        o: ['6', '9', '15', '36'],
        a: 1,
        why: '各呼び出しは id を見つけるか末尾に達するまで <code>out</code> をたどります：0 + 1 + 1 + 2 + 2 + 3 = 9。'
      },
      {
        q: '夜間ジョブは 150 万件のスキャンで約 19 分、300 万件で約 75 分かかりました。ここから何が分かりますか？',
        o: [
          '12 月にデータベースが遅くなった',
          'n が 2 倍で時間がほぼ 4 倍になっており、O(n²) のアルゴリズムが疑われる',
          '時間が 2 倍より少し多く増えたので、ジョブは O(n log n) である',
          '何も分からない：実行時間はランダムだから'
        ],
        a: 1,
        why: 'O(n²) の処理では、入力が 2 倍なら時間は (2)² = 4 倍です。19 分 → 75 分はまさにそのパターンで、原因は入れ子になった <code>contains()</code> の走査です。'
      },
      {
        q: '<code>hash(id) = id % 8</code> では、41 も 17 もバケット 1 に入ります。ハッシュセットはどうしますか？',
        o: [
          '2 つのキーが衝突するので例外を投げる',
          '41 を 17 で上書きする',
          '両方をバケット 1 の短いチェーンに保持し、そのバケット内でだけ比較する',
          '17 をメモリ上の次の空き配列へ移し、バケットを忘れる'
        ],
        a: 2,
        why: '衝突はよくあることです。バケットはキーの小さなチェーンを持ち、検索はそのバケットへハッシュして中の少数のキーだけを比較します。'
      },
      {
        q: '重複除去をリストの走査から <code>HashSet</code> に切り替える主な代償は何ですか？',
        o: [
          '出力の順序がランダムになる',
          'セット用の追加メモリ — レッスンでは 300 万個の id で約 150 MB',
          '一部の重複が見つからなくなる',
          '小さな入力ではジョブが O(n²) になる'
        ],
        a: 1,
        why: 'セットは異なる id をすべて保存するので、時間は O(n²) から O(n) に下がりますが、メモリは O(n) 増えます。<code>out</code> はリストのままなので、順序は保たれます。'
      }
    ],
    tryit: {
      task: 'Parcelo は、<b>どの</b>荷物が 2 回以上スキャンされたかも知りたがっています。重複した id をそれぞれ 1 回ずつ、<b>2 回目</b>のスキャンが現れた順に返す <code>List&lt;Integer&gt; repeated(int[] scans)</code> を書いてください。<code>[41, 17, 41, 88, 17, 63, 41]</code> なら <code>[41, 17]</code> を返します。時間は O(n) にしましょう。',
      hint: 'セットを 2 つ使います：1 回以上出会った id 用の <code>seen</code> と、答えに追加済みの id 用の <code>reported</code> です。<code>seen.add(id)</code> は、id がすでにあったときに false を返します。',
      solution: [
        'List<Integer> repeated(int[] scans) {',
        '    Set<Integer> seen = new HashSet<>();',
        '    Set<Integer> reported = new HashSet<>();',
        '    List<Integer> out = new ArrayList<>();',
        '    for (int id : scans) {',
        '        if (!seen.add(id) && reported.add(id))',
        '            out.add(id);   // second scan, first report',
        '    }',
        '    return out;   // [41, 17]',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'top-k-heap': {
    quiz: [
      {
        q: 'レッスンで、再生数の<b>大きい</b>ほうから k 件を求めるのに<b>最小</b>ヒープを使うのはなぜですか？',
        o: [
          'Java には最大ヒープがないから',
          'ルートは現在のトップ k の中で最小なので、1 回の比較で新しい値が入るかどうかを判定できるから',
          '最小ヒープは値を届いた順にソートするから',
          '最小ヒープは最大ヒープよりメモリが少なくて済むから'
        ],
        a: 1,
        why: 'ルートはトップ k の中で最も弱いメンバーです。新しい値はそのルートに勝つときだけ入る資格があり、そのときはルートを取り出して新しい値を O(log k) で追加します。'
      },
      {
        q: 'k = 3 で 12、45、7、31、58 を処理した後、<code>heap.peek()</code> は何を返しますか？',
        o: ['7', '12', '31', '58'],
        a: 2,
        why: 'ヒープにはここまでのトップ 3（31、45、58）が入っていて、peek はその中の最小値 31 を返します。'
      },
      {
        q: 'ルートが 31 のときに再生数 22 が届きました。ヒープは何をしますか？',
        o: [
          '<code>peek()</code> と 1 回比較するだけで、ほかには何もしない',
          '22 を追加してから最小値を取り出す',
          '3 つの値をすべてソートし直す',
          '最大値の 58 を置き換える'
        ],
        a: 0,
        why: '22 は 31 より大きくないので、<code>else if</code> は false で、ヒープには手を付けません。長いストリームのほとんどの値は、このように安く却下されます。'
      },
      {
        q: '再生数 n = 50,000,000、k = 100 のとき、ヒープは全件ソートと比べておおよそどうですか？',
        o: [
          'どちらも約 12.8 億ステップ',
          'ヒープは最大でも約 3.3 億ステップでメモリ上は 100 件、ソートは約 12.8 億ステップで 5,000 万件',
          '各追加に O(log n) かかるので、ヒープのほうが遅い',
          'ソートはインプレースで動くので、メモリが少なくて済む'
        ],
        a: 1,
        why: 'n log₂ k ≈ 5,000 万 × 6.6 ≈ 3.3 億、対して n log₂ n ≈ 5,000 万 × 25.6 ≈ 12.8 億 — しかもヒープが保持するのは k 件だけです。'
      }
    ],
    tryit: {
      task: 'Tunebox は再生数が<b>最も少ない</b> 3 曲（隠れた名曲の提案用）を求めています。<code>topK</code> を、k 個の最小の再生数を<b>昇順</b>で返す <code>bottomK(int[] plays, int k)</code> に変えてください。<code>[12, 45, 7, 31, 58, 22, 40, 9]</code>、k = 3 なら <code>[7, 9, 12]</code> を返します。',
      hint: 'すべてを逆にします：サイズ k の<b>最大</b>ヒープ（<code>new PriorityQueue&lt;&gt;(Collections.reverseOrder())</code>）を保ちます。新しい値は <code>peek()</code> より<b>小さい</b>ときだけ入ります。',
      solution: [
        'List<Integer> bottomK(int[] plays, int k) {',
        '    var heap = new PriorityQueue<Integer>(',
        '        Collections.reverseOrder());   // max-heap',
        '    for (int p : plays) {',
        '        if (heap.size() < k) heap.add(p);',
        '        else if (p < heap.peek()) {',
        '            heap.poll();   // drop the largest',
        '            heap.add(p);',
        '        }',
        '    }',
        '    var out = new ArrayList<>(heap);',
        '    Collections.sort(out);   // [7, 9, 12]',
        '    return out;',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'lru-cache': {
    quiz: [
      {
        q: 'D が要求されたとき、キャッシュには A、C、B（新しい順）が入っています。追い出されるページはどれですか？',
        o: ['A（最初に読み込まれたページ）', 'C', 'B（最も長く使われていないページ）', 'キャッシュが満杯なので D はキャッシュされない'],
        a: 2,
        why: 'LRU は、最後に使われた時刻が最も古いページを追い出します。A は使われたばかり、C はその前なので、B が最も古い側にあります。'
      },
      {
        q: 'レッスンの <code>LinkedHashMap</code> で、<code>super(16, 0.75f, true)</code> は何を変えますか？',
        o: [
          'マップを 16 エントリに制限する',
          'エントリを挿入順ではなく最終アクセス順に並べるので、<code>get()</code> でページが最近使用になる',
          'マップをスレッドセーフにする',
          'キーをアルファベット順にソートする'
        ],
        a: 1,
        why: '3 番目の引数 <code>accessOrder = true</code> により、get や put のたびにエントリが最近側の端へ移動します。16 と 0.75 は初期容量と負荷係数にすぎません。'
      },
      {
        q: '容量 3 では、8 件のリクエストでヒットは 3 回でした。ヒット 1 回 2 ms、ミス 1 回 80 ms とすると、1 リクエストあたりの平均時間は？',
        o: ['41 ms', '50.75 ms', '80 ms', '30 ms'],
        a: 1,
        why: '(3 × 2 + 5 × 80) / 8 = (6 + 400) / 8 = 50.75 ms。容量 4 ならヒットは 4 回で、(8 + 320) / 8 = 41 ms です。'
      },
      {
        q: 'LRU キャッシュで <code>get</code> と <code>put</code> がどちらも O(1) なのはなぜですか？',
        o: [
          'キャッシュが小さいから',
          'ハッシュマップがエントリを見つけ、双方向連結リストが探索なしで移動や削除を行うから',
          'エントリがソート済み配列に保たれているから',
          'Java がすべての呼び出し結果をキャッシュするから'
        ],
        a: 1,
        why: 'ハッシュマップでリストのノードに直接アクセスできます。ノードを外して先頭につなぎ直す操作や末尾を削除する操作は、定数時間のポインタの付け替えです。'
      }
    ],
    tryit: {
      task: 'メモリを買う前に、リクエストログを再生しましょう。サイズ <code>cap</code> の LRU キャッシュをシミュレートし、ヒット数 / リクエスト数を返す <code>double hitRate(String[] log, int cap)</code> を書いてください。<code>{"A","B","A","C","A","D","B","A"}</code> なら、cap = 3 で 0.375、cap = 4 で 0.5 を返します。',
      hint: 'レッスンの <code>accessOrder = true</code> の <code>LinkedHashMap</code> サブクラスを再利用します。<code>containsKey</code> が true ならヒットです。どちらの場合も <code>get</code>（最近使用にするため）か <code>put</code> を呼び出します。',
      solution: [
        'double hitRate(String[] log, int cap) {',
        '    var cache = new LinkedHashMap<String, Boolean>(16, 0.75f, true) {',
        '        protected boolean removeEldestEntry(Map.Entry<String, Boolean> e) {',
        '            return size() > cap;',
        '        }',
        '    };',
        '    int hits = 0;',
        '    for (String id : log) {',
        '        if (cache.containsKey(id)) { hits++; cache.get(id); }',
        '        else cache.put(id, true);',
        '    }',
        '    return (double) hits / log.length;',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'trie-autocomplete': {
    quiz: [
      {
        q: 'car、card、care、cat、dog、dot の 6 つの名前は合計 20 文字です。トライ木のノードが 10 個で済むのはなぜですか？',
        o: [
          'トライ木は母音を落とすから',
          '先頭が同じ名前は、その部分のノードを共有するから（car、card、care、cat の c → a など）',
          '各ノードが単語全体を格納するから',
          '重複した名前が取り除かれるから'
        ],
        a: 1,
        why: 'ルートからの経路が接頭辞を表し、共通の接頭辞は 1 回だけ格納されます。新しいノードが必要なのは、名前が枝分かれする文字だけです。'
      },
      {
        q: '<code>suggest()</code> が接頭辞 “car” のノードに着くまでに、ノードの検索は何回ですか？',
        o: ['1', '3 — 接頭辞の 1 文字につき 1 回', '6 — 名前 1 つにつき 1 回', '14'],
        a: 1,
        why: 'ループは 1 文字につき <code>kids.get(ch)</code> を 1 回行います。コストは名前の数ではなく接頭辞の長さで決まります。'
      },
      {
        q: '“car” のノードには子（d と e）があるのに、“car” が候補として返されるのはなぜですか？',
        o: [
          '子を持つノードはすべて単語だから',
          '“car” を挿入したときに、そのノードに <code>word = true</code> の印が付くから',
          '最も短い名前だから',
          'collect() は常に接頭辞そのものを返すから'
        ],
        a: 1,
        why: '<code>insert()</code> は各名前の最後の文字で <code>n.word = true</code> を設定します。<code>collect()</code> は接頭辞ノード自身を含め、その下の印の付いたノードをすべて報告します。'
      },
      {
        q: 'ユーザーが “cx” と入力しました。何が起きますか？',
        o: [
          'トライ木が c で始まる名前をすべて走査する',
          'c ノードの <code>kids.get(\'x\')</code> が null を返すので、<code>suggest()</code> は 2 回の検索の後で空のリストを返す',
          'car、card、care、cat を候補表示する',
          'NullPointerException を投げる'
        ],
        a: 1,
        why: 'c ノードは存在しますが、x の子はありません。<code>if (n == null) return List.of();</code> の行がすぐに検索を止めます。'
      }
    ],
    tryit: {
      task: 'レッスンで省略されている <code>collect(Node n, String prefix, List&lt;String&gt; out)</code> を書いてください：<code>n</code> とその下にあるすべての名前をアルファベット順に追加します。さらに上限を設け、<code>out</code> が 5 件になったら止めて、1 文字の接頭辞でも速く保ちましょう。',
      hint: '深さ優先です：<code>n.word</code> なら <code>prefix</code> を追加します。次に子をキーのソート順に訪れ、<code>prefix + ch</code> を渡します。処理の前にサイズの上限を確認しましょう。',
      solution: [
        'static final int LIMIT = 5;',
        '',
        'void collect(Node n, String prefix, List<String> out) {',
        '    if (out.size() >= LIMIT) return;',
        '    if (n.word) out.add(prefix);',
        '    for (char ch : new TreeSet<>(n.kids.keySet())) {',
        '        collect(n.kids.get(ch), prefix + ch, out);',
        '        if (out.size() >= LIMIT) return;',
        '    }',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  }
});
