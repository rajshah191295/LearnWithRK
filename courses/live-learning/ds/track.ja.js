/* Data Structures track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '線形データ構造',
      rows: [
        ['配列', '連続した同じサイズのスロット：インデックス参照 <b>O(1)</b>。途中への挿入 / 削除は O(n)（シフト）'],
        ['ArrayList', '伸長可能な配列：末尾追加は償却 O(1)。満杯になると約 1.5 倍に拡張'],
        ['スタック（LIFO）', '先頭で <code>push</code> / <code>pop</code> / <code>peek</code>、O(1)。<code>ArrayDeque</code> を使う'],
        ['キュー（FIFO）', '末尾に <code>offer</code>、先頭から <code>poll</code>、O(1)。<code>ArrayDeque</code> を使う'],
        ['連結リスト', '<code>next</code> でつながったノード：i 番目への到達は O(n)。保持しているノードの後ろへの挿入は O(1)'],
        ['スキップリスト', '急行レーン付きのソート済み連結リスト：探索 / 挿入は期待値 O(log n)']
      ]
    },
    {
      h: '木',
      rows: [
        ['BST', '左 &lt; ノード &lt; 右。探索 / 挿入は O(h)：平衡なら O(log n)、退化すると O(n)'],
        ['中間順走査', 'BST のキーをソート順に訪問'],
        ['二分ヒープ', '配列で表した完全二分木。i の子は <code>2i+1</code>、<code>2i+2</code>。peek O(1)、add / poll O(log n)'],
        ['AVL 木', '平衡係数 h(左) − h(右) は −1〜1。挿入ごとに単回転か二重回転を 1 回'],
        ['トライ木', '1 文字につき 1 ノード。挿入 / 検索は O(単語の長さ)。共通の接頭辞は 1 回だけ格納']
      ]
    },
    {
      h: 'ハッシュと集合',
      rows: [
        ['ハッシュマップ', '<code>hash(key) % buckets</code> → バケット。get / put ≈ O(1)。順序なし'],
        ['衝突', '複数のキーが 1 つのバケットに入る。Java はチェーンでつなぐ（長いチェーンは木に変換）'],
        ['負荷率', 'Java は 0.75 まで埋まると、バケット配列を 2 倍にしてリサイズ'],
        ['ブルームフィルタ', 'ビット配列 + k 個のハッシュ：「絶対にない」か「あるかもしれない」。偽陽性 1% なら 1 項目あたり約 10 ビット'],
        ['Union-Find', '<code>find</code> で根を見つけ、<code>union</code> で 2 つの根をつなぐ。経路圧縮 + サイズによる併合で ≈ O(1)']
      ]
    },
    {
      h: 'グラフ',
      rows: [
        ['隣接行列', 'V × V セル。辺の確認 O(1)。メモリ O(V²)：密なグラフ向き'],
        ['隣接リスト', '頂点ごとに隣接リストを 1 つ。メモリ O(V + E)：疎なグラフ向き'],
        ['無向辺', '両方向に格納'],
        ['重み付きの辺', '重みをセル、または (頂点, 重み) のペアに格納']
      ]
    },
    {
      h: '実践',
      rows: [
        ['Undo / redo', '2 つのスタック。undo で編集を redo へ移す。新しい編集で redo を消去。<code>removeLast()</code> で上限を設ける'],
        ['区間', '<code>TreeMap&lt;start, end&gt;</code>。<code>floorEntry</code> と <code>ceilingEntry</code> だけを確認：O(log n)'],
        ['半開区間', '[start, end)：接しているだけの会議は重ならない'],
        ['複数のインデックス', '1 つのオブジェクトに複数のデータ構造（ID 別、優先度別、時刻別）：読み取りは速く、書き込みは遅く'],
        ['値あたりのバイト数', '<code>int</code> 4 B · <code>Integer</code> ボックス ≈ 16 B · <code>ArrayList&lt;Integer&gt;</code> ≈ 20 B · <code>LinkedList&lt;Integer&gt;</code> ≈ 40 B'],
        ['ソート済み配列', '追加のメモリなしで ⌈log₂ n⌉ ステップの二分探索：1,000 万件なら 24 ステップ']
      ]
    },
    {
      h: 'どの Java クラスを使うか',
      rows: [
        ['位置によるインデックス参照', '<code>ArrayList</code>、数値が多いなら <code>int[]</code>'],
        ['LIFO / FIFO', '<code>ArrayDeque</code>（<code>Stack</code> や <code>LinkedList</code> ではなく）'],
        ['キーによる検索', '<code>HashMap</code> / <code>HashSet</code>'],
        ['ソート済みのキー、範囲、floor / ceiling', '<code>TreeMap</code> / <code>TreeSet</code>'],
        ['常に最小を取り出す', '<code>PriorityQueue</code>'],
        ['選び方', '操作を列挙し、それぞれの頻度を数え、コストを合計し、メモリを確認する']
      ]
    }
  ],
  project: {
    title: 'インメモリのタスクトラッカーを作る',
    intro: 'このトラック全体の内容を、1 つの小さな Java プログラムで実践します。トラッカーはタスクを格納し、4 つの問いに高速に答えます：ID でタスクを探す、最も急ぎのタスクを表示する、日付範囲内に期限があるタスクを一覧にする、直前の変更を元に戻す。それぞれの問いには、それが速いデータ構造を使います。スターターコードは Java 標準ライブラリだけでコンパイルできます。',
    steps: [
      '<b>モデル。</b> <code>Task</code> は <code>id</code>、<code>title</code>、<code>priority</code>（1 = 最高）、<code>due</code> 日（<code>int</code>、たとえば 20260115）を持ちます。',
      '<b>ID で検索。</b> <code>HashMap&lt;Integer, Task&gt; byId</code> を保持します。<code>find(id)</code> は 1 回の検索で済むようにします。',
      '<b>最も急ぎのタスク。</b> 優先度、次に期限日の順で並べた <code>PriorityQueue&lt;Task&gt;</code> を保持します。<code>next()</code> は <code>peek()</code> を使います。',
      '<b>範囲内の期限。</b> 期限日からタスクへの <code>TreeMap&lt;Integer, List&lt;Task&gt;&gt;</code> を保持します。<code>dueBetween(from, to)</code> は <code>subMap</code> を使います。',
      '<b>追加と削除。</b> <code>add(task)</code> と <code>remove(id)</code> は 3 つのデータ構造すべてを更新する必要があります。空になったリストは TreeMap から削除します。',
      '<b>Undo。</b> 各変更を、自分自身を元に戻す方法を知っているオブジェクトとして <code>ArrayDeque</code> に push します。<code>undo()</code> は pop して元に戻します。<code>removeLast()</code> で履歴の上限を 50 にします。',
      '<b>テスト。</b> タスクを 10 件追加し、1 件削除して undo し、各ステップの後で <code>find</code>、<code>next</code>、<code>dueBetween</code> の結果がすべて一致することを確認します。',
      '<b>測定。</b> ランダムなタスクを 1,000,000 件追加し、各クエリを 10,000 回呼んで時間を測ります。次に TreeMap を全タスクの走査に置き換え、範囲クエリの時間を比較します。'
    ],
    starter: [
      'import java.util.*;',
      '',
      'record Task(int id, String title, int priority, int due) {}',
      '',
      'class Tracker {',
      '    final Map<Integer, Task> byId = new HashMap<>();',
      '    final PriorityQueue<Task> urgent = new PriorityQueue<>(',
      '        Comparator.comparingInt(Task::priority)',
      '                  .thenComparingInt(Task::due));',
      '    final TreeMap<Integer, List<Task>> byDue = new TreeMap<>();',
      '    final Deque<Runnable> undo = new ArrayDeque<>();',
      '',
      '    void add(Task t) {',
      '        byId.put(t.id(), t);',
      '        urgent.add(t);',
      '        byDue.computeIfAbsent(t.due(), d -> new ArrayList<>()).add(t);',
      '        undo.push(() -> removeQuietly(t.id()));',
      '        // TODO: undo 履歴の上限を 50 にする',
      '    }',
      '    void remove(int id) {',
      '        // TODO: 3 つすべてから削除し、追加し直す undo を push する',
      '    }',
      '    void removeQuietly(int id) {',
      '        // TODO: undo を記録せずに 3 つすべてから削除する',
      '    }',
      '    Task find(int id) { return byId.get(id); }',
      '    Task next() { return urgent.peek(); }',
      '    List<Task> dueBetween(int from, int to) {',
      '        List<Task> out = new ArrayList<>();',
      '        byDue.subMap(from, true, to, true).values().forEach(out::addAll);',
      '        return out;',
      '    }',
      '    void undo() {',
      '        if (!undo.isEmpty()) undo.pop().run();',
      '    }',
      '',
      '    public static void main(String[] args) {',
      '        Tracker tr = new Tracker();',
      '        tr.add(new Task(1, "Write spec", 2, 20260110));',
      '        tr.add(new Task(2, "Fix login bug", 1, 20260112));',
      '        tr.add(new Task(3, "Plan demo", 3, 20260120));',
      '        System.out.println(tr.next().title());      // Fix login bug',
      '        System.out.println(tr.dueBetween(20260101, 20260115).size()); // 2',
      '    }',
      '}'
    ].join('\n'),
    lang: 'java',
    stretch: [
      '<b>優先度の変更。</b> <code>reprioritise(id, p)</code> を追加します。record は不変なので、古いタスクを削除して新しいタスクを追加します。ヒープの順序が正しく保たれることを確認しましょう。',
      '<b>Redo。</b> 2 つ目のスタックを追加して <code>redo()</code> が動くようにし、undo/redo のレッスンと同じく、新しい変更のたびにそれを消去します。',
      '<b>競合。</b> タスクに開始時刻と終了時刻を持たせ、同じ人の別のタスクと重なるタスクの追加を、<code>floorEntry</code> と <code>ceilingEntry</code> を使って拒否します。',
      '<b>メモリ。</b> 3 つのインデックスについてタスクあたりのバイト数を見積もり、1,000,000 件のタスクでヒープダンプを取って測定します。'
    ]
  }
};
