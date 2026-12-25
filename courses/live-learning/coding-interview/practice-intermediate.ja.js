/* Coding Interview Patterns track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ci-bfs-grid': {
    quiz: [
      { q: 'どの一手もコストが同じグリッドで、なぜ BFS は最少手数を見つけられるのですか？', o: ['常にまずゴールの方向へ進むから', '距離の順にマスを広げるので、ゴールに最初に到達したときが最短だから', '可能な経路をすべて試して最良のものを残すから', '経路を正しい順番で探索する再帰を使うから'], a: 1,
        why: 'キューは距離 d のマスをすべて、距離 d + 1 のどのマスより先に出します。だからゴールが出てきたとき、それより短いルートはありえません。' },
      { q: 'BFS のキューにはどの Python の構造を使うべきですか？', o: ['pop(0) を使うリスト', 'set', 'popleft() を使う collections.deque', 'キーでソートした dict'], a: 2,
        why: 'list.pop(0) は残りの要素をすべてずらすので 1 回 O(n)。deque.popleft() は O(1) です。set にはそもそも順番がありません。' },
      { q: 'マスを訪問済みにするのはいつですか？', o: ['キューに入れたとき', 'キューから取り出したとき', 'ゴールのときだけ', '探索がすべて終わった後'], a: 0,
        why: '入れるときに印を付ければ、同じマスが別々の隣から何度もキューに入るのを防げます。取り出すときに印を付けても答えは正しいですが、仕事量がずっと増えることがあります。' },
      { q: '一手のコストが異なるようになりました（階段は 3、平らな床は 1）。何を使うべきですか？', o: ['BFS をそのまま', '訪問済み集合付きの DFS', '2 ポインタ', '優先度付きキュー（ヒープ）を使うダイクストラ法'], a: 3,
        why: 'BFS が数えるのは辺の数で、コストではありません。非負のコストが異なるなら、ダイクストラ法がヒープを使って、常に既知の最も安いノードを次に広げます。' }
    ],
    tryit: {
      task: '<b>やってみよう。</b>架空の路線図で、つながっている駅は次のとおりです：Aoba–Hikari、Aoba–Midori、Hikari–Sakura、Hikari–Umi、Midori–Sora、Sakura–Yama、Umi–Yama、Sora–Yama、Yama–Kawa。<code>fewest_hops(graph, start, goal)</code> を書きましょう。Aoba から Kawa までの答えは 4 です。',
      hint: 'グリッドと同じ BFS です：隣は 4 方向ではなく隣接リストの dict から来ます。距離は訪問済み集合も兼ねる dict に保存します。',
      solution: [
        'from collections import deque',
        'LINES = {"Aoba": ["Hikari", "Midori"], "Hikari": ["Aoba", "Sakura", "Umi"],',
        '         "Midori": ["Aoba", "Sora"], "Sakura": ["Hikari", "Yama"],',
        '         "Umi": ["Hikari", "Yama"], "Sora": ["Midori", "Yama"],',
        '         "Yama": ["Sakura", "Umi", "Sora", "Kawa"], "Kawa": ["Yama"]}',
        '',
        'def fewest_hops(graph, start, goal):',
        '    dist = {start: 0}',
        '    q = deque([start])',
        '    while q:',
        '        node = q.popleft()',
        '        if node == goal:',
        '            return dist[node]',
        '        for nxt in graph[node]:',
        '            if nxt not in dist:',
        '                dist[nxt] = dist[node] + 1',
        '                q.append(nxt)',
        '    return -1',
        '',
        'print(fewest_hops(LINES, "Aoba", "Kawa"))   # 4'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ci-dfs-islands': {
    quiz: [
      { q: '島を数える走査で、カウンターを増やすのは正確にはいつですか？', o: ['陸のマスごと', '走査がまだ訪れていない陸のマスに出会ったとき', 'スタックからマスを取り出すたび', '走査が陸の隣の水に出会ったとき'], a: 1,
        why: '走査が出会う未訪問の陸のマスは、それぞれ新しい島の始まりです。そのあと島全体を塗りつぶすので、他のマスでカウントが増えることはありません。' },
      { q: 'スタック（末尾から取り出す）をキュー（先頭から取り出す）に置き換えると、探索は……', o: ['二分探索', '動的計画法', '無限ループになる', '幅優先探索になり、島の数は同じ'], a: 3,
        why: '訪問の順番は深さ優先から幅優先に変わりますが、どの島も完全に塗りつぶされるので、数は同じです。' },
      { q: '全部が陸の 1,000 × 1,000 の地図で、再帰版 DFS が失敗しうるのはなぜですか？', o: ['Python の既定の再帰上限（約 1,000 回の呼び出し）を超えるから', '再帰では斜めのマスを訪れられないから', 'グリッドでは再帰が O(n²) になるから', 'Python の辞書は 100 万個のキーを持てないから'], a: 0,
        why: '1 つの巨大な島では、1,000 よりはるかに深い呼び出しの連鎖が必要になりえます。明示的なスタックなら、コールスタックを使わずに同じ処理ができます。' },
      { q: 'R × C のグリッドで島を数える時間計算量は？', o: ['O(R + C)', 'O((R × C)²)', 'O(R × C)', 'O(R × C × log(R × C))'], a: 2,
        why: '各マスは 1 回走査され、最大 1 回塗りつぶされ、そのたびに 4 つの隣を調べます：マスの数に対して線形です。' }
    ],
    tryit: {
      task: '<b>やってみよう。</b>架空の会社がマシン間のネットワーク接続を一覧にしています：web1–db1、web2–db1、cache1–web2、batch1–queue1、mail1–mail2。マシンは 9 台です（backup1 には接続がありません）。つながったグループを数える <code>count_groups(nodes, links)</code> を書きましょう。答えは 4 です。',
      hint: '各接続の両方向を入れた隣接リストの dict を作ります。次にノードを順に回し、未訪問のノードごとに新しいグループを始めて、スタックで塗りつぶします。',
      solution: [
        'LINKS = [("web1", "db1"), ("web2", "db1"), ("cache1", "web2"),',
        '         ("batch1", "queue1"), ("mail1", "mail2")]',
        'NODES = ["web1", "web2", "db1", "cache1", "batch1", "queue1",',
        '         "mail1", "mail2", "backup1"]',
        '',
        'def count_groups(nodes, links):',
        '    graph = {n: [] for n in nodes}',
        '    for a, b in links:',
        '        graph[a].append(b)',
        '        graph[b].append(a)',
        '    seen, groups = set(), 0',
        '    for n in nodes:',
        '        if n in seen:',
        '            continue',
        '        groups += 1',
        '        stack = [n]',
        '        seen.add(n)',
        '        while stack:',
        '            for nxt in graph[stack.pop()]:',
        '                if nxt not in seen:',
        '                    seen.add(nxt)',
        '                    stack.append(nxt)',
        '    return groups',
        '',
        'print(count_groups(NODES, LINKS))   # 4'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ci-heap-topk': {
    quiz: [
      { q: '上位 3 件の点数を最小ヒープで保っています。ヒープには 42、63、88 があり、25 が届きました。どうなりますか？', o: ['25 が 88 と置き換わる', '25 が入り、ヒープが 4 件に増える', '根の 42 を超えないので 25 は無視される', '25 が根の 42 と置き換わる'], a: 2,
        why: '根（42）は現在の上位 3 件で最も弱い値です。それより小さいものは決して上位 3 件に入れないので、1 回の比較で却下されます。' },
      { q: 'Python の heapq は、既定で何を提供しますか？', o: ['最大ヒープ', '常にソートされたままのリスト', '平衡二分探索木', '普通のリストに格納された最小ヒープ'], a: 3,
        why: 'heapq は普通のリストの上で動き、最小の要素を添字 0 に保ちます。最大ヒープにするには符号を反転した値を入れます。' },
      { q: 'サイズ k のヒープで、ストリームの n 件から上位 k 件を保つ時間コストは？', o: ['O(n log k)', 'O(k log n)', 'O(n²)', '常に O(n log n)'], a: 0,
        why: 'n 件それぞれにかかるのは、サイズ k のヒープへの操作が最大 1 回、つまり O(log k) です。' },
      { q: '巨大なストリームから配達時間の小さい順に 5 件が欲しいとき、どのヒープを保ちますか？', o: ['全件の最小ヒープ', 'サイズ 5 の最大ヒープ（例：heapq に符号を反転した値を入れる）', 'サイズ 5 の最小ヒープ', 'ヒープなし：最後にストリームをソートする'], a: 1,
        why: '上位 k 件（大きい順）の鏡写しです：サイズ 5 の最大ヒープの根は、これまでの小さい 5 件のうち最大の値で、新しい要素がそれを下回る必要があるラインです。' }
    ],
    tryit: {
      task: '<b>やってみよう。</b>拠点 (0, 0) の周りにある配達先 (x, y)：A (3, 4)、B (1, 1)、C (−2, 2)、D (5, 0)、E (0, −6)、F (−1, −1)。サイズ k のヒープを使い、最も近い <b>k = 3</b> か所の名前を返す <code>closest(stops, k)</code> を書きましょう。答え：B、C、F。',
      hint: '距離の 2 乗（x² + y²）で比べます：比べるだけなら平方根は不要です。(−距離, 名前) を入れて、サイズ k の最大ヒープを保ちます。',
      solution: [
        'import heapq',
        'STOPS = {"A": (3, 4), "B": (1, 1), "C": (-2, 2),',
        '         "D": (5, 0), "E": (0, -6), "F": (-1, -1)}',
        '',
        'def closest(stops, k):',
        '    heap = []                       # max-heap via negative distance',
        '    for name, (x, y) in stops.items():',
        '        d = x * x + y * y',
        '        if len(heap) < k:',
        '            heapq.heappush(heap, (-d, name))',
        '        elif d < -heap[0][0]:',
        '            heapq.heapreplace(heap, (-d, name))',
        '    return sorted(name for _, name in heap)',
        '',
        'print(closest(STOPS, 3))   # [\'B\', \'C\', \'F\']'
      ].join('\n'),
      lang: 'python'
    }
  }
});
