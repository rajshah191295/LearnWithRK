/* Graph ML & Knowledge Graphs track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. All data is fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'graph-queries': {
    quiz: [
      { q: 'Cypher で <code>(p:Person)-[:WORKS_ON]->(pr:Project)</code> は何を表していますか?', o: ['2列でのテーブル結合', 'パターン: Project ノードへ出ていく WORKS_ON 関係を持つ Person ノード', '無関係な2つのノード', '任意の2ノード間の無向エッジ'], a: 1,
        why: '丸かっこはノード（変数とラベル付き）、矢印の中の角かっこは関係の型、矢印は向きを表します。' },
      { q: 'エンジンが Aiko という名前のノードから始めるのはなぜですか?', o: ['ファイルの最初にあるから', '最も絞り込みが効き、インデックスですぐ見つかるから', 'パターンは必ず左から始めるから', 'Aiko のエッジが最も多いから'], a: 1,
        why: '良い実行計画はできるだけ少ないノードから始めて広げます。name のインデックスなら走査せずに起点を見つけられます。' },
      { q: '<code>WHERE p &lt;&gt; q</code> がないと、レッスンの最初のクエリはどんな行を余分に返しますか?', o: ['Dana, Beacon', 'Chen, Beacon', 'Aiko, Atlas', '余分な行はない'], a: 2,
        why: 'Aiko も Atlas で働いているので、Atlas から逆にたどると Aiko 本人に着きます。条件が彼女を除きます。' },
      { q: 'Dana は Python を知っています。最終結果に入らないのはなぜですか?', o: ['KNOWS の確認で除かれる', '名前がインデックスされていない', 'Cypher は最後のノードを飛ばす', 'Aiko と共通のプロジェクトで働いていないので、一度も到達されない'], a: 3,
        why: 'Dana は Beacon だけで働いています。パターンは Aiko のプロジェクトから始まるので、Dana は一度も訪れられません。' }
    ],
    tryit: {
      task: '<b>レビュー担当者を探す。</b>Orbit Labs は Ben のコードレビュー担当者を探しています。Ben と共通のプロジェクトにいて、Ben 本人ではなく、SQL を知っている人です。下の dict を使って手作業で照合（起点、展開、絞り込み）を書き、各担当者を共通のプロジェクトとともに出力してください。',
      hint: 'works_on["Ben"] から始めます。各プロジェクトについてほかのメンバーを探し、knows のリストに "SQL" を含む人を残します。',
      solution: [
        'works_on = {"Aiko": ["Atlas"], "Ben": ["Atlas", "Comet"],',
        '            "Chen": ["Atlas", "Beacon"], "Dana": ["Beacon", "Comet"]}',
        'knows = {"Aiko": ["Python"], "Ben": ["SQL"],',
        '         "Chen": ["Python", "SQL"], "Dana": ["SQL"]}',
        'for pr in works_on["Ben"]:',
        '    for p, projects in works_on.items():',
        '        if p != "Ben" and pr in projects and "SQL" in knows[p]:',
        '            print(p, pr)        # Chen Atlas, Dana Comet'
      ].join('\n'),
      lang: 'python'
    }
  },
  'shortest-paths': {
    quiz: [
      { q: '重みなしグラフで最少ホップの経路を見つけるアルゴリズムはどれですか?', o: ['深さ優先探索', '幅優先探索', 'PageRank', 'エッジの並べ替え'], a: 1,
        why: 'BFS は輪を広げるように探します。距離1のノードをすべて見てから距離2に進むので、最初に到達したときが最少ホップです。' },
      { q: 'レッスンで BFS は Depot → Kita → Higashi → Airport を見つけました。これが最速の経路でないのはなぜですか?', o: ['BFS が間違えた', 'BFS は分ではなくエッジを数える。4ホップの経路は9分ではなく8分', 'グラフが有向である', 'Airport に到達できない'], a: 1,
        why: '最少のエッジ数と最小の合計コストは別の目標です。重みがあるなら Dijkstra（などの方法）が必要です。' },
      { q: 'Dijkstra の途中、Minami を確定した後に Kita の暫定時間が4から3に下がります。この処理を何といいますか?', o: ['エッジの緩和', 'バックトラック', '枝刈り', '減衰'], a: 0,
        why: '緩和は、確定したノードを経由するとより安くなるかを確かめ、そうなら保存した値を下げます。' },
      { q: 'ある経路網には負のコスト（払い戻し）のエッジがあります。安全なアルゴリズムはどれですか?', o: ['Dijkstra', 'BFS', 'Bellman–Ford', 'どれでもよい'], a: 2,
        why: 'Dijkstra はノードを確定したら見直さないので、負のエッジを通る後からの安い経路を見逃すことがあります。Bellman–Ford は負の重みを扱え、負の閉路も検出します。' }
    ],
    tryit: {
      task: '<b>配送を計画する。</b>下の倉庫のグラフ（道路ごとの所要分）で「A」から Dijkstra を実行し、各ノードまでの分を出力してください。さらに各ノードの直前の地点を覚えて、「E」までの経路も返してください。',
      hint: 'dist と prev の dict を持ちます。エッジ u → v を緩和したら prev[v] = u にします。E から prev を逆にたどり、リストを反転します。',
      solution: [
        'import heapq',
        'G = {"A": {"B": 2, "C": 5}, "B": {"A": 2, "C": 1, "D": 4},',
        '     "C": {"A": 5, "B": 1, "E": 6}, "D": {"B": 4, "E": 1},',
        '     "E": {"C": 6, "D": 1}}',
        'dist, prev, pq = {"A": 0}, {}, [(0, "A")]',
        'while pq:',
        '    d, u = heapq.heappop(pq)',
        '    if d > dist[u]: continue',
        '    for v, w in G[u].items():',
        '        if d + w < dist.get(v, 1e9):',
        '            dist[v], prev[v] = d + w, u',
        '            heapq.heappush(pq, (d + w, v))',
        'print(dist)            # A 0, B 2, C 3, D 6, E 7',
        'path, n = [], "E"',
        'while n != "A": path.append(n); n = prev[n]',
        'print(["A"] + path[::-1])   # [\'A\', \'B\', \'D\', \'E\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'pagerank': {
    quiz: [
      { q: '減衰 d = 0.85、ページが5つのとき、各回のランダムジャンプで各ページはいくら受け取りますか?', o: ['0.85', '0.17', '0.03', '0.15'], a: 2,
        why: '(1 − d) ÷ N = 0.15 ÷ 5 = 0.03。残りの85%のスコアはリンクに沿って流れます。' },
      { q: 'Home は Docs と Blog にリンクしています。Home のスコアは0.20です。減衰の前に Docs が Home から受け取るのはいくらですか?', o: ['0.20', '0.10', '0.05', '0.40'], a: 1,
        why: 'ページは出ていくリンクにスコアを均等に分けます: 0.20 ÷ 2 = Docs と Blog にそれぞれ0.10。' },
      { q: 'API と Blog は入ってくるリンクがそれぞれ1本ですが、API の PageRank のほうがずっと高いです。なぜですか?', o: ['API のほうが出ていくリンクが多い', 'API へのリンクは、ほかにリンクしていない高スコアのページから来ている', 'Blog のほうが新しい', 'PageRank は入ってくるリンクを無視する'], a: 1,
        why: 'Docs は最上位のページで、その持ち分をすべて API に渡します。Blog へのリンクは、持ち分を2つに分ける Home から来ています。' },
      { q: 'サプライネットワークの、ほかではつながっていない2つの部分を結ぶ仕入先を見つけるのに最適な指標はどれですか?', o: ['入次数', 'PageRank', '媒介中心性', 'ノード数'], a: 2,
        why: '媒介中心性はノードがほかのノード間の最短経路上に現れる回数を数えるので、グループ間の橋はリンクが少なくても高スコアになります。' }
    ],
    tryit: {
      task: '<b>仕入先を順位付けする。</b>下のサプライグラフでは、エッジ u → v は「u が v から買う」を意味します。d = 0.85 で50回 PageRank を計算し、仕入先を重要な順に出力してください。スコアの合計が1になることも確認してください。',
      hint: '全ノードを 1/N から始めます。各回、全ノードに (1 − d)/N を与え、各エッジ u → v に沿って d × score(u)/出次数(u) を加えます。',
      solution: [
        'buys = {"Hanami": ["Uji", "Kita"], "Sakura": ["Kita"],',
        '        "Kita": ["Ore"], "Uji": ["Ore"], "Ore": ["Kita"]}',
        'N, d = len(buys), 0.85',
        'pr = {n: 1 / N for n in buys}',
        'for _ in range(50):',
        '    new = {n: (1 - d) / N for n in buys}',
        '    for u, outs in buys.items():',
        '        for v in outs:',
        '            new[v] += d * pr[u] / len(outs)',
        '    pr = new',
        'for n in sorted(pr, key=pr.get, reverse=True):',
        '    print(n, round(pr[n], 3))    # Kita and Ore lead',
        'assert abs(sum(pr.values()) - 1) < 1e-9'
      ].join('\n'),
      lang: 'python'
    }
  }
});
