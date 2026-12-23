/* Data Structures track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons
 * in realworld.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dst-undo-redo': {
    quiz: [
      { q: '<code>undo()</code> は pop した編集をどうしますか？', o: ['完全に削除する', '元に戻して redo スタックに push する', 'もう一度適用する', 'undo スタックの底に移す'], a: 1,
        why: 'undo は編集を元に戻し、redo スタックに保持します。そのため <code>redo()</code> で再び適用できます。' },
      { q: '<code>perform()</code> が <code>redo.clear()</code> を呼ぶのはなぜですか？', o: ['メモリを節約したいだけだから', 'スタックは 1 種類の編集しか保持できないから', 'redo の編集は古いテキスト向けで、新しい編集の後では合わなくなるから', 'undo を O(1) にしたいから'], a: 2,
        why: '新しい編集は履歴の新しい分岐を始めます。古い redo の編集を新しいテキストに再適用すると壊れるおそれがあり、それが Inkpad のバグ #212 でした。' },
      { q: 'undo スタックには「“Hi” を入力」「“ there” を入力」「太字」が入っています（太字が一番上）。ユーザーが undo、undo、redo と押しました。いま redo スタックには何が入っていますか？', o: ['何もない', '「“ there” を入力」だけ', '「太字」、その上に「“ there” を入力」', '太字だけ'], a: 3,
        why: '2 回の undo で、「太字」、続いて “ there” が redo に入ります。redo で “ there” が undo に戻るので、残るのは「太字」だけです。' },
      { q: 'undo スタックは <code>push()</code> で使う <code>ArrayDeque</code> です。上限を超えたとき、<b>最も古い</b>編集を削除する呼び出しはどれですか？', o: ['<code>pop()</code>', '<code>removeFirst()</code>', '<code>removeLast()</code>', '<code>clear()</code>'], a: 2,
        why: '<code>push()</code> は先頭に追加するので、最新の編集が最初に、最も古い編集が最後にあります。<code>pop()</code> や <code>removeFirst()</code> では最新の編集を削除してしまいます。' }
    ],
    tryit: {
      task: '編集のたびに文字列を末尾に追加するプレーンテキスト用の小さな <code>History</code> を作りましょう：<code>type(s)</code>、<code>undo()</code>、<code>redo()</code>、<code>text()</code>。新しい <code>type</code> で redo を消去し、履歴の上限は 100 編集とします。',
      hint: 'テキストは <code>StringBuilder</code> に保持します。追加の undo は <code>setLength(length - s.length())</code> です。<code>ArrayDeque&lt;String&gt;</code> のスタックを 2 つ使います。',
      solution: [
        'import java.util.ArrayDeque;',
        'import java.util.Deque;',
        '',
        'class History {',
        '    static final int LIMIT = 100;',
        '    final StringBuilder doc = new StringBuilder();',
        '    final Deque<String> undo = new ArrayDeque<>();',
        '    final Deque<String> redo = new ArrayDeque<>();',
        '',
        '    void type(String s) {',
        '        doc.append(s);',
        '        undo.push(s);',
        '        redo.clear();',
        '        if (undo.size() > LIMIT) undo.removeLast();',
        '    }',
        '    void undo() {',
        '        if (undo.isEmpty()) return;',
        '        String s = undo.pop();',
        '        doc.setLength(doc.length() - s.length());',
        '        redo.push(s);',
        '    }',
        '    void redo() {',
        '        if (redo.isEmpty()) return;',
        '        String s = redo.pop();',
        '        doc.append(s);',
        '        undo.push(s);',
        '    }',
        '    String text() { return doc.toString(); }',
        '}',
        '// type("Hi"); type(" there"); undo(); text() -> "Hi"',
        '// redo(); text() -> "Hi there"'
      ].join('\n'),
      lang: 'java'
    }
  },

  'dst-booking-intervals': {
    quiz: [
      { q: '予約は半開区間 [start, end) です。10:00–11:00 と 11:00–12:00 を同じ部屋に両方予約できますか？', o: ['はい：1 つ目は 2 つ目が始まるちょうどそのときに終わる', 'いいえ：11:00 の 1 分を共有している', '同じ人が予約する場合だけ', '5 分の間隔があれば'], a: 0,
        why: '[start, end) では終了時刻の分は含まれないので、接しているだけの会議は重なりません。' },
      { q: '<code>booked.floorEntry(start)</code> は何を返しますか？', o: ['その日の最初の予約', '終了時刻が最も早い予約', 'キーが start 以下で最大のエントリ', 'キーが start 以上で最小のエントリ'], a: 2,
        why: 'floor は、それ以下で最も近いキーです。それ以上で最も近いキーは <code>ceilingEntry</code> です。' },
      { q: 'Maple には 13:00–14:00 と 15:00–16:30 の予約があります。14:30–15:30 のリクエストを却下するのはどのチェックですか？', o: ['floor のチェック：13:00–14:00 が食い込む', 'ceiling のチェック：15:00 は 15:30 より前に始まる', '両方のチェック', 'どちらでもない：予約される'], a: 1,
        why: '直前の予約は 14:30 より前の 14:00 に終わるので問題ありません。次の予約はリクエストの終了より前の 15:00 に始まります。' },
      { q: '新しい開始時刻の両隣だけを確認すれば十分なのはなぜですか？', o: ['TreeMap は 1 回の呼び出しで 2 回しか検索できないから', 'リクエストは常に 1 時間より短いから', 'ほとんどの部屋は予約が少ないから', '格納済みの予約はソートされていて重ならないので、それより離れたものはリクエストに届かないから'], a: 3,
        why: 'floor エントリより前のものはすべて、その開始より前に終わり、ceiling エントリより後のものはすべて、その後に始まります。新しい区間に触れ得るのは両隣だけです。' }
    ],
    tryit: {
      task: '<code>open</code> から <code>close</code> の間に <code>length</code> 分の会議が入る最も早い開始時刻（分）を返し、入らなければ <code>null</code> を返す <code>Integer firstFree(TreeMap&lt;Integer, Integer&gt; booked, int length, int open, int close)</code> を書きましょう。',
      hint: '予約を順にたどり、ここまでに埋まっている時間の終わり <code>t</code> を保ちます。<code>t</code> から次の開始までの空きが <code>length</code> 以上なら <code>t</code> を返します。',
      solution: [
        'Integer firstFree(TreeMap<Integer, Integer> booked,',
        '                  int length, int open, int close) {',
        '    int t = open;',
        '    for (var b : booked.entrySet()) {   // sorted by start',
        '        if (b.getKey() - t >= length) return t;',
        '        t = Math.max(t, b.getValue());',
        '    }',
        '    return close - t >= length ? t : null;',
        '}',
        '// Maple: 9:00-10:00, 10:30-12:00, 13:00-14:00, ...',
        '// firstFree(maple, 30, 540, 1080) -> 600 (10:00)',
        '// firstFree(maple, 60, 540, 1080) -> 720 (12:00)'
      ].join('\n'),
      lang: 'java'
    }
  },

  'dst-choosing': {
    quiz: [
      { q: '追跡 ID で荷物を約 1 ステップで見つけるデータ構造はどれですか？', o: ['ArrayList', 'ID をキーにした HashMap', '期限で並べた PriorityQueue', '期限で並べた TreeMap'], a: 1,
        why: 'HashMap はキーをハッシュしてバケットに直接たどり着きます。他は別の基準で並んでいるので、走査が必要です。' },
      { q: '<code>byDue.peek()</code> が 1 ステップだけで済むのはなぜですか？', o: ['ヒープは期限が最も早い荷物を根（インデックス 0）に保つから', 'キューが先頭から末尾までソートされているから', 'peek() が荷物を取り除くから', 'JVM が直前の答えをキャッシュしているから'], a: 0,
        why: 'ヒープが保証するのは、根が最小であることだけです。それを読むのは O(1)、取り除く（<code>poll</code>）のは O(log n) です。' },
      { q: '同じ荷物に対して 3 つのインデックスを持つ代償は何ですか？', o: ['読み取りが O(log n) になる', '荷物を 3 回コピーする必要がある', '追加・変更・削除のたびに 3 つすべてを更新する必要があり、各インデックスがメモリを使う', '代償はない'], a: 2,
        why: 'インデックスは同じオブジェクトへの参照を保持しますが、書き込みのたびに 1 + 17 + 17 = 35 ステップかかり、3 つすべての整合性を保つ必要があります。' },
      { q: 'あるログには毎秒 50,000 件の新しいイベントが届き、読み取りは夜に 1 回、先頭から末尾まで行われます。最も適しているのはどれですか？', o: ['ArrayList：O(1) の追加と夜間の 1 回の走査', 'HashMap + PriorityQueue + TreeMap', '時刻をキーにした TreeMap', 'PriorityQueue'], a: 0,
        why: 'このワークロードはほぼすべてが書き込みで、全件読み取りは 1 回だけです。インデックスを増やしても、書き込みが遅くなるだけで何の役にも立ちません。' }
    ],
    tryit: {
      task: '1 秒あたりの合計ステップ数が最も少ないデータ構造を返す <code>pick(names, cost, perSec)</code> を書きましょう。<code>cost[i][j]</code> はデータ構造 <code>j</code> での操作 <code>i</code> のステップ数、<code>perSec[i]</code> は操作 <code>i</code> の実行頻度です。',
      hint: '各データ構造（列）について、すべての操作の <code>perSec[i] * cost[i][j]</code> を合計し、最小のものを保ちます。合計は 20 億を超えるので <code>long</code> を使いましょう。',
      solution: [
        'static String pick(String[] names, long[][] cost, long[] perSec) {',
        '    int best = 0;',
        '    long bestTotal = Long.MAX_VALUE;',
        '    for (int j = 0; j < names.length; j++) {',
        '        long total = 0;',
        '        for (int i = 0; i < perSec.length; i++)',
        '            total += perSec[i] * cost[i][j];',
        '        if (total < bestTotal) { bestTotal = total; best = j; }',
        '    }',
        '    return names[best] + " " + bestTotal;',
        '}',
        '// 行：find、urgent、range、add · n = 100,000',
        '// names  = {"ArrayList", "HashMap", "PriorityQueue", "TreeMap"}',
        '// cost   = {{50000, 1, 50000, 50000}, {100000, 100000, 1, 17},',
        '//           {100000, 100000, 100000, 67}, {1, 1, 17, 17}}',
        '// perSec = {3000, 1500, 500, 100}',
        '// -> "TreeMap 150060700"'
      ].join('\n'),
      lang: 'java'
    }
  },

  'dst-memory-speed': {
    quiz: [
      { q: '圧縮参照を使う 64 ビット JVM で、<code>ArrayList&lt;Integer&gt;</code> の値 1 つはおよそ何バイトですか？', o: ['4 B', '8 B', '20 B', '40 B'], a: 2,
        why: '内部配列の 4 バイトの参照と、16 バイトの <code>Integer</code> ボックスです。40 B は LinkedList の数値です。' },
      { q: '同じ値を持つ <code>int[]</code> の走査が <code>LinkedList&lt;Integer&gt;</code> の走査より速いのはなぜですか？', o: ['int の比較は Integer の比較より安価だから', '値が隣り合って並んでいて、64 バイトのキャッシュライン 1 本で 16 個届くから', 'LinkedList は逆向きに走査するから', '配列は JVM が並列に走査するから'], a: 1,
        why: '連続したデータは CPU が読み込んだバイトをすべて使え、プリフェッチもしやすくなります。リストはヒープ上に散らばったノードとボックスへのポインタをたどります。' },
      { q: 'ソート済みの値 10,000,000 個に対する二分探索は、およそ何ステップかかりますか？', o: ['10', '24', '1,000', '5,000,000'], a: 1,
        why: '⌈log₂ 10,000,000⌉ = 24。1 ステップごとに範囲が半分になります。' },
      { q: 'Metrix が <code>seen(id)</code> に <code>HashSet&lt;Integer&gt;</code> を使わなかったのはなぜですか？', o: ['ハッシュ検索は二分探索より遅いから', 'HashSet は int 値をまったく格納できないから', '約 547 MB が必要で、128 MB のポッド上限を大きく超えるから', 'HashSet は重複を保持するから'], a: 2,
        why: 'ノードとボックスで値あたり約 48 B、さらにテーブル分がかかります。ソート済み配列なら、すでに使っている 40 MB のまま 24 ステップで検索できます。' }
    ],
    tryit: {
      task: '重複を取り除いてソートした ID を返す <code>int[] prepare(int[] raw)</code> と、二分探索を使う <code>boolean seen(int[] sorted, int id)</code> を書きましょう。',
      hint: 'ソートしてから 1 回たどり、最後に残した値と異なる値だけをコピーします。1,000 万個の ID なら、2 つのコピーを同時に持たないよう、<code>raw</code> を複製せずにその場でソートします。',
      solution: [
        'import java.util.Arrays;',
        '',
        'static int[] prepare(int[] raw) {',
        '    int[] a = raw.clone();       // or sort raw in place',
        '    Arrays.sort(a);',
        '    int k = 0;',
        '    for (int i = 0; i < a.length; i++)',
        '        if (k == 0 || a[i] != a[k - 1]) a[k++] = a[i];',
        '    return Arrays.copyOf(a, k);',
        '}',
        'static boolean seen(int[] sorted, int id) {',
        '    return Arrays.binarySearch(sorted, id) >= 0;',
        '}',
        '// prepare(new int[]{7, 3, 7, 1}) -> [1, 3, 7]',
        '// seen([1, 3, 7], 3) -> true; seen([1, 3, 7], 4) -> false'
      ].join('\n'),
      lang: 'java'
    }
  }
});
