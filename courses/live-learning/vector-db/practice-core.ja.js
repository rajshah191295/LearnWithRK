/* Vector Databases track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers come from the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'embeddings-as-points': {
    quiz: [
      { q: '埋め込みモデルはテキストに対して何を返しますか？', o: ['含まれる単語のリスト', '固定長の数のリスト（ベクトル）', '1 つの類似度スコア', 'データベースの行 ID'], a: 1,
        why: 'モデルはテキストを固定長のベクトルに写します。意味が似ていれば近いベクトルになり、単語そのものは保存されません。' },
      { q: 'クエリ「支払ったお金を返してほしい」は [3, 8]、「注文を返金して」は [2, 8] にあります。L2 距離はいくつですか？', o: ['0', '1.41', '5.00', '1.00'], a: 3,
        why: '√((3 − 2)² + (8 − 8)²) = √1 = 1.00。2 つのテキストに共通のキーワードはありませんが、最も近い記事でした。' },
      { q: '共通の言葉がないのに、クエリが「お金を返してほしい」を見つけたのはなぜですか？', o: ['2 つのテキストの意味が似ているので、ベクトルが近くにある', 'エンジンが辞書で類義語を調べた', '2 つのテキストの長さが同じ', '2 つのテキストを同じお客さまが書いた'], a: 0,
        why: 'セマンティック検索は意味空間での位置を比べます。キーワード検索ならこの組を見逃しますが、ベクトル検索は見つけます。' },
      { q: 'チームが文書をモデル X で、クエリをモデル Y で埋め込みました（ベクトル長は同じ）。どうなりますか？', o: ['結果は以前と同じくらい良い', 'データベースが一方の空間をもう一方に変換する', 'ベクトルが別々の空間から来ているので、距離に意味がない', 'スコアが変わるだけで、順番は正しいまま'], a: 2,
        why: 'モデルごとに独自の空間があります。長さが同じでも各数の意味は同じではないので、クエリと文書は同じモデルを使う必要があります。' }
    ],
    tryit: {
      task: 'PaperKite が記事を 2 つ追加します：「track my parcel」（荷物を追跡）が <code>(7, 7)</code>、「change my email」（メール変更）が <code>(9, 4)</code>。レッスンの簡易ベクトルを使い、<code>(7, 9)</code> にあるクエリ「where is my package?」に<b>最も近い 2 件</b>の記事を表示してください。',
      hint: '8 件の記事をすべて dict に入れ、それぞれ <code>math.dist(q, v)</code> を計算し、距離で並べて最初の 2 件を取ります。',
      solution: [
        'import math',
        'VECS = {"refund my order": (2, 8),',
        '        "money back, please": (4, 9),',
        '        "return a broken item": (3, 6),',
        '        "reset my password": (8, 3),',
        '        "cannot log in": (9, 2),',
        '        "when will it ship?": (7, 8),',
        '        "track my parcel": (7, 7),',
        '        "change my email": (9, 4)}',
        'q = (7, 9)  # "where is my package?"',
        'near = sorted(VECS, key=lambda t: math.dist(q, VECS[t]))',
        'for t in near[:2]:',
        '    print(round(math.dist(q, VECS[t]), 2), t)',
        '# 1.0 when will it ship?',
        '# 2.0 track my parcel'
      ].join('\n'),
      lang: 'python'
    }
  },

  'distance-metrics': {
    quiz: [
      { q: 'q = (3, 4)、A = (6, 8) のとき、コサイン類似度はいくつですか？', o: ['0.50', '0.96', '1.00', '50'], a: 2,
        why: 'A は q とまったく同じ向き（2 × q）なので、角度は 0、コサインは 1.00 です。コサインに長さは関係ありません。' },
      { q: 'q = (3, 4) への<b>L2 距離</b>で勝つ文書はどれですか：A (6, 8)、B (4, 3)、C (1, 1)？', o: ['B、距離 1.41', 'A、距離 5.00', 'C、距離 3.61', '同点'], a: 0,
        why: 'L2 は先端どうしのまっすぐな距離です。A は q と同じ向きですが、先端が最も近いのは B（1.41）です。' },
      { q: 'すべてのベクトルを長さ 1 に正規化した後、コサインと内積はどうなりますか？', o: ['内積が 0 になる', 'コサインが L2 距離になる', '逆の順位になる', 'まったく同じ数値になる'], a: 3,
        why: 'cos = dot / (|a|·|b|) で、長さはどちらも 1 なので cos = dot。L2² = 2 − 2·cos なので、L2 も同じ順位になります。' },
      { q: '埋め込みモデルはコサイン類似度で学習されています。安全なインデックス設定はどれですか？', o: ['正規化していない生のベクトルで L2', '長いテキストを有利にするため、生のベクトルで内積', 'ベクトルを正規化し、内積（またはコサイン）を使う', 'どの指標でもよい。順位は変わらない'], a: 2,
        why: '正規化したベクトルでは内積がコサインに等しく、計算も最も安いです。生のベクトルでは、レッスンで 3 通りの順位が出ました。' }
    ],
    tryit: {
      task: '<code>"cos"</code>、<code>"dot"</code>、<code>"l2"</code> について、良い順に文書名を返す <code>rank(q, docs, metric)</code> を書いてください。レッスンの q = (3, 4) と A、B、C で確かめ、正規化後は 3 つとも一致することを示します。',
      hint: 'cos と dot は大きいほど良い（<code>reverse=True</code> でソート）、l2 は小さいほど良い。正規化は <code>v / |v|</code>。',
      solution: [
        'import math',
        'def score(m, a, b):',
        '    d = sum(x * y for x, y in zip(a, b))',
        '    if m == "dot": return d',
        '    if m == "cos": return d / (math.hypot(*a) * math.hypot(*b))',
        '    return -math.dist(a, b)  # l2: lower is better',
        'def rank(q, docs, m):',
        '    return sorted(docs, key=lambda n: -score(m, q, docs[n]))',
        'unit = lambda v: tuple(x / math.hypot(*v) for x in v)',
        'q = (3, 4)',
        'docs = {"A": (6, 8), "B": (4, 3), "C": (1, 1)}',
        'for m in ("cos", "dot", "l2"):',
        '    print(m, rank(q, docs, m),',
        '          rank(unit(q), {n: unit(v) for n, v in docs.items()}, m))',
        "# cos ['A','C','B'] ['A','C','B']  dot ['A','B','C'] ['A','C','B']",
        "# l2 ['B','C','A'] ['A','C','B']"
      ].join('\n'),
      lang: 'python'
    }
  },

  'brute-force-knn': {
    quiz: [
      { q: 'k = 3 のヒープに今あるスコアは 0.81、0.67、0.33 です。次のスコアは 0.90。どうなりますか？', o: ['0.90 が最弱の 0.33 と入れ替わる', 'ヒープが満杯なので 0.90 は捨てられる', '0.90 が 0.81 と入れ替わる', 'ヒープが 4 件に増える'], a: 0,
        why: 'ヒープは上位 k 件のうち最弱を一番上に置きます。それを上回る新しいスコアが入れ替わるので、ヒープは k 件のままです。' },
      { q: '総当たり kNN の recall はいくつですか？', o: ['約 90%', 'k による', 'すべてのベクトルを採点するので 100%', '指標による'], a: 2,
        why: '総当たりはすべてのベクトルを調べるので、本当の近傍を見逃すことはありません。だから近似インデックスを試す正解データになります。' },
      { q: '768 次元のベクトル 1,000,000 本に対して、総当たりの 1 クエリには何回の積和が必要ですか？', o: ['768,000', '1,000,768', '3,072,000,000', '768,000,000'], a: 3,
        why: 'N × d = 1,000,000 × 768 = 7 億 6,800 万回。（3,072,000,000 は float32 データのバイト数で、作業量ではありません。）' },
      { q: '商品ベクトルが 5,000 本、クエリは毎秒 2 件です。最初の設計として妥当なのは？', o: ['ANN インデックス付きのシャードクラスター', '総当たり（フラット）検索', 'メモリ節約のための直積量子化', '毎分作り直すグラフインデックス'], a: 1,
        why: 'クエリあたり 5,000 × d 回の積和はごくわずかです。完全一致検索は単純で recall も完璧です。ANN インデックスは測定で必要とわかってから足しましょう。' }
    ],
    tryit: {
      task: 'PaperKite には 1 クエリぶんのスコアが 12 個あります（レッスンと同じ）。<code>heapq.nlargest</code> で<b>上位 3 件</b>を返し、ヒープ版と一致するか確かめてください。最後に、<b>1,024</b> 次元のベクトル <b>2,000,000</b> 本を走査するときに読む float32 データが何 GB か表示します。',
      hint: '<code>heapq.nlargest(3, enumerate(SCORES), key=lambda p: p[1])</code>。バイト数 = N × d × 4。',
      solution: [
        'import heapq',
        'SCORES = [0.12, 0.81, 0.33, 0.67, 0.90, 0.05,',
        '          0.74, 0.41, 0.58, 0.88, 0.22, 0.63]',
        'top = heapq.nlargest(3, enumerate(SCORES),',
        '                     key=lambda p: p[1])',
        'print(top)  # [(4, 0.9), (9, 0.88), (1, 0.81)]',
        'print(2_000_000 * 1024 * 4 / 1e9, "GB")  # 8.192 GB'
      ].join('\n'),
      lang: 'python'
    }
  }
});
