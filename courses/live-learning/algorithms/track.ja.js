/* Algorithms track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '探索',
      rows: [
        ['線形探索', '要素を 1 つずつ確認：<b>O(n)</b>。ソートされていないデータや連結リストでも動作'],
        ['二分探索', 'ソート済みデータ専用：毎ステップ範囲を半分に、<b>O(log n)</b> — 100 万件で約 20 回の比較'],
        ['安全な中央値の計算', '<code>lo + (hi - lo) / 2</code> で <code>int</code> のオーバーフローを防ぐ'],
        ['ハッシュ検索', '<code>HashSet</code> / <code>HashMap</code>：平均 <b>O(1)</b>。正しい <code>equals()</code> + <code>hashCode()</code> が必要'],
        ['トライ木', '格納された単語数に関係なく、<b>O(接頭辞の長さ)</b> で接頭辞を検索']
      ]
    },
    {
      h: 'ソート',
      rows: [
        ['バブルソート', '順序が逆の隣同士を交換。<b>O(n²)</b>。教材かごく小さな入力専用'],
        ['マージソート', '分割し、半分ずつソートしてマージ：常に <b>O(n log n)</b>、追加メモリ O(n)、安定'],
        ['クイックソート', 'ピボットを基準に分割：平均 <b>O(n log n)</b>、最悪 <b>O(n²)</b>。インプレース'],
        ['ピボットの選び方', 'ランダムまたは 3 点の中央値のピボットで、ソート済み入力での最悪ケースを避ける'],
        ['Java では', '<code>Arrays.sort(int[])</code> = デュアルピボット・クイックソート。オブジェクトは安定なマージソート（TimSort）']
      ]
    },
    {
      h: 'Big-O とテクニック',
      rows: [
        ['Big-O', 'n の増加に対するステップ数を数え、最も速く増える項を残して定数を捨てる'],
        ['増え方の順序', 'O(1) &lt; O(log n) &lt; O(n) &lt; O(n log n) &lt; O(n²) &lt; O(2ⁿ)'],
        ['倍化テスト', 'n を 2 倍に：時間が同じ → O(1)、+1 ステップ → O(log n)、2 倍 → O(n)、4 倍 → O(n²)'],
        ['再帰', '基本ケース + より小さな呼び出し。n 段の入れ子の呼び出しは O(n) のスタックを使う'],
        ['2 ポインタ / ウィンドウ', 'どちらのポインタも前にしか進まないので、走査は <b>O(n)</b>'],
        ['貪欲法', '今最も良く見える選択をする。貪欲な選択が安全だと証明できるときだけ正しい'],
        ['動的計画法', '重複する部分問題：メモ化（トップダウン）するか、表を埋める（ボトムアップ）']
      ]
    },
    {
      h: 'グラフ',
      rows: [
        ['BFS', 'キューでレベルごとに。重みなしグラフでは辺の数で最短経路。<b>O(V + E)</b>'],
        ['DFS', 'スタックか再帰で、まず深く。<b>O(V + E)</b>'],
        ['トポロジカルソート', 'DFS の完了順の逆（または Kahn の入次数キュー）。閉路のないグラフ専用'],
        ['Dijkstra', '最小ヒープで、次に最も近いノードを確定。<b>O((V + E) log V)</b>。重み ≥ 0'],
        ['古いエントリ', '取り出したエントリの距離が既知の最良値より大きければスキップ'],
        ['負の重み', 'ダイクストラ法の代わりにベルマン-フォード法を使う']
      ]
    },
    {
      h: '実践でのデータ構造',
      rows: [
        ['重複除去', '<code>seen.add(id)</code> は重複で false を返す：時間 <b>O(n)</b>、メモリ O(n)'],
        ['Top-k', 'サイズ k の最小ヒープ。値が <code>peek()</code> に勝ったらルートを置き換える：<b>O(n log k)</b>'],
        ['LRU キャッシュ', 'ハッシュマップ + 連結リスト：get/put は <b>O(1)</b>。<code>LinkedHashMap(cap, .75f, true)</code>'],
        ['平均レイテンシ', 'ヒット率 × ヒット時間 + ミス率 × ミス時間'],
        ['オートコンプリート', 'トライ木で接頭辞までたどり、その下の単語を集める。結果数は制限する']
      ]
    },
    {
      h: '実践での選び方',
      rows: [
        ['「もう見たか？」', 'ハッシュセット。ループ内の <code>list.contains()</code> は避ける'],
        ['「多数の中の上位 k 件」', 'サイズ k のヒープ。全件ソートは不要'],
        ['「接頭辞で探す」', 'トライ木、またはソート済みリスト + 最初の一致を探す二分探索'],
        ['「最短ルート」', '辺のコストがすべて同じなら BFS、異なるならダイクストラ法'],
        ['「同じ部分問題がまた出る」', 'メモ化または表埋め（DP）'],
        ['まず測る', '最適化の前に n と 2n で時間を測る。n が小さければ凝ったコードはまず不要']
      ]
    }
  ],
  project: {
    title: '小さな商品検索エンジンを作る',
    intro: 'コース全体の内容を 1 つの小さなプログラムに活かします：架空のショップ向けのコマンドライン商品検索です。カタログを読み込み、重複を取り除き、接頭辞検索に答え、売れ筋を見つけ、よく使われるクエリをキャッシュし、自分自身の速度を測ります。スターターコードは Java 標準ライブラリだけを使い、<code>java Search.java</code> で 1 ファイルとして実行できます。',
    steps: [
      '<b>カタログを生成する。</b> id、名前、販売数を持つ n 個の商品を作ります。毎回同じデータになるよう <code>Random</code> のシードを固定し、id の約 5% をわざと重複させます。',
      '<b>重複を除去する。</b> <code>HashSet</code> で重複した id を取り除き、最初のものを残します。削除した件数を出力します。',
      '<b>ソートと二分探索。</b> 商品を名前でソートし、接頭辞以上となる最初の名前を見つける lower-bound の二分探索を書きます。名前がその接頭辞で始まる間、前へ読み進めます。',
      '<b>トライ木。</b> すべての名前をトライ木に挿入し、<code>suggest(prefix, 5)</code> を書きます。二分探索版と同じ名前が返ることを確認します。',
      '<b>売れ筋トップ k。</b> サイズ k の最小ヒープで、最も売れている 10 商品を一覧にします。全件ソートの結果と照合します。',
      '<b>LRU キャッシュ。</b> <code>suggest()</code> を 100 クエリの LRU キャッシュで包みます。一部の接頭辞に人気が偏った 10,000 件のクエリを再生し、ヒット率を出力します。',
      '<b>測定する。</b> n = 50,000 と n = 100,000 で各部分の時間を測ります。Big-O のレッスンの倍化テストで、O(n)、O(n log n)、O(n²) を見分けましょう。',
      '<b>わざと壊す。</b> <code>HashSet</code> による重複除去を <code>list.contains()</code> に置き換え、倍化テストで 4 倍の増加が現れるのを確かめます。'
    ],
    starter: [
      'import java.util.*;',
      '',
      'public class Search {',
      '    record Product(int id, String name, int sales) {}',
      '',
      '    static List<Product> catalog(int n, long seed) {',
      '        Random r = new Random(seed);',
      '        String[] parts = {"cable", "card", "case", "cat", "lamp", "mug", "pen", "dock"};',
      '        List<Product> out = new ArrayList<>();',
      '        for (int i = 0; i < n; i++) {',
      '            int id = r.nextInt(100) < 5 && i > 0 ? r.nextInt(i) : i;   // ~5% repeats',
      '            String name = parts[r.nextInt(parts.length)] + "-" + id;',
      '            out.add(new Product(id, name, r.nextInt(10_000)));',
      '        }',
      '        return out;',
      '    }',
      '',
      '    static List<Product> dedupe(List<Product> all) {',
      '        // TODO: id ごとに最初の商品を残す（HashSet を使う）',
      '        return all;',
      '    }',
      '',
      '    static List<Product> topK(List<Product> all, int k) {',
      '        // TODO: 販売数で並べたサイズ k の最小ヒープ',
      '        return List.of();',
      '    }',
      '',
      '    // TODO: class Trie { insert(String), suggest(String prefix, int limit) }',
      '    // TODO: class Lru<K, V> extends LinkedHashMap<K, V> { ... }',
      '',
      '    public static void main(String[] args) {',
      '        for (int n : new int[]{50_000, 100_000}) {',
      '            List<Product> raw = catalog(n, 42);',
      '            long t0 = System.nanoTime();',
      '            List<Product> items = dedupe(raw);',
      '            long ms = (System.nanoTime() - t0) / 1_000_000;',
      '            System.out.println("n=" + n + " unique=" + items.size() + " dedupe " + ms + " ms");',
      '            System.out.println("top 3: " + topK(items, 3));',
      '        }',
      '    }',
      '}'
    ].join('\n'),
    lang: 'java',
    stretch: [
      '<b>順位付け：</b> 各トライ木ノードに売れ筋上位 5 件の名前を保存し、部分木をたどらずにキー入力ごとに順位付きの候補を返します。',
      '<b>あいまい検索：</b> 編集距離の DP 表を使ってタイプミス 1 文字以内の名前も候補にし、通常の接頭辞検索とコストを比べます。',
      '<b>配送ルート：</b> 倉庫の小さな地図を追加し、ダイクストラ法で注文ごとに配送時間が最短の倉庫を選びます。',
      '<b>ストリーミングのトップ k：</b> 販売イベントをファイルから 1 件ずつ読み込み、すべてのイベントを保存せずに上位 10 件を最新に保ちます。'
    ]
  }
};
