/* Graph ML & Knowledge Graphs track: cheat sheet + mini project (rendered by renderResource in player.js).
 * All companies and figures are fictional examples for teaching. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'グラフの基本',
      rows: [
        ['ノード / エッジ', 'もの / 2つのものの関係。エッジは有向にも重み付きにもなる'],
        ['次数', 'ノードのエッジ数（有向なら入次数と出次数）。次数の合計 = 2 × エッジ数'],
        ['隣接リスト', 'ノードごとの隣接ノード。メモリはエッジ数に比例。疎グラフの標準'],
        ['隣接行列', 'n × n の格子。エッジの確認は速く、メモリは n²。無向なら対称'],
        ['密度', 'エッジ数 ÷ 可能なエッジ数。実際のグラフはふつう1%をはるかに下回る']
      ]
    },
    {
      h: 'ナレッジグラフ',
      rows: [
        ['トリプル', '(主語, 述語, 目的語): 1つの事実 = ラベル付きの有向エッジ1本'],
        ['識別子', '実在のもの1つに ID を1つ（RDF なら IRI）。多くのデータ源の事実がつながる'],
        ['オントロジー', 'クラス、サブクラスの階層、許される関係'],
        ['推論', 'ルールから新しい事実を導く（isA + subClassOf）。導いたことを印で示す'],
        ['RDF とプロパティグラフ', 'トリプル + SPARQL と、プロパティ付きのノード/エッジ + Cypher または GQL'],
        ['エンティティ解決', '正規化 → ブロック化 → ペアのスコア → 統合。来歴を残す']
      ]
    },
    {
      h: 'クエリとアルゴリズム',
      rows: [
        ['パターンクエリ', '<code>MATCH (a:Person)-[:WORKS_ON]->(p:Project)</code>: 起点、展開、絞り込み'],
        ['BFS', '最少ホップ。キューで輪ごとに。最初に到達したときに印を付ける'],
        ['Dijkstra', '負でない重みでの最も安い経路。最も近いノードを確定し、そのエッジを緩和する'],
        ['PageRank', 'スコアはリンクに沿って流れる。減衰 0.85。ジャンプの持ち分 = (1 − d) ÷ N'],
        ['媒介中心性', '多くの最短経路上にある橋'],
        ['連結成分', '互いに到達できるグループ。union-find で速く作れる']
      ]
    },
    {
      h: 'グラフ機械学習',
      rows: [
        ['ノード埋め込み', 'ノードごとのベクトル。DeepWalk/node2vec はランダムウォーク + スキップグラム'],
        ['コサイン類似度', '内積 ÷ 長さ。1に近いほど同じ向き'],
        ['メッセージパッシング', '隣接ノードの状態を集める → 集約（平均、和、アテンション） → 更新'],
        ['受容野', 'k 層で k ホップが見える。2〜3層が一般的。層を増やすと過平滑化'],
        ['トランスダクティブとインダクティブ', '学習時のノードだけがベクトルを持つ / 共有の重みが新しいノードにも使える'],
        ['リンク予測', 'ペアにスコアを付ける。ベースライン = 共通の隣接ノード。precision@k と recall@k で評価']
      ]
    },
    {
      h: '本番で',
      rows: [
        ['GraphRAG', 'エンティティを結び付け、範囲を限ったサブグラフをたどり、番号付きの事実を渡し、モデルに引用させる'],
        ['不正リング', '共有する端末と電話番号でアカウントをつなぐ。グループにスコア。弱いリンクは軽く'],
        ['公正な評価', '特徴量を作る前にテスト用エッジを隠す。時間による分割が望ましい'],
        ['バージョン管理された読み込み', '読み込みのたびに新しいバージョン。ロールバック = アプリが読むバージョンの切り替え'],
        ['統合ログ', 'すべての統合の来歴。誤った統合を分け直せる'],
        ['ガードレール', 'フィードのスキーマチェック、名前だけの統合の禁止、異常な統合数の警告']
      ]
    }
  ],
  project: {
    title: '小さな仕入先ナレッジグラフ',
    intro: '架空のショップ Hanami Foods のために、乱雑な仕入先レコードから小さなナレッジグラフを作り、影響の問いに答え、仕入先を順位付けし、欠けたリンクを提案します。すべて Python の標準ライブラリで動きます。',
    steps: [
      '<b>エンティティを解決する。</b><code>RAW</code> の仕入先名を正規化し（小文字にし、「co.」「ltd」と句読点を除く）、正規化した名前と郵便番号が同じレコードを統合します。エンティティ ID から元の行への dict を持ちます。',
      '<b>トリプルを読み込む。</b><code>FACTS</code> を解決済みのエンティティ ID を使うトリプルに変え、(ノード, 述語) をキーとする隣接リストを作ります。',
      '<b>複数ホップの問いに答える。</b>supplies → usedIn → orderedBy をたどって顧客を返す <code>affected(supplier)</code> を書き、証拠として使ったトリプルも一緒に返します。',
      '<b>仕入先を順位付けする。</b>全トリプルの有向グラフで PageRank（d = 0.85、50回）を実行し、上位3ノードを出力します。',
      '<b>リンクを提案する。</b>製品について、エッジを共有しないペアに共通の顧客数でスコアを付け、最も良いペアを「同じ顧客によく買われている」として出力します。',
      '<b>ガードレールを加える。</b>事実が未知のエンティティを参照したとき、または元レコードの半分以上が統合されるとき、分かりやすいメッセージで読み込みが止まるようにします。'
    ],
    starter: [
      'import re',
      'from collections import defaultdict',
      '',
      '# messy supplier records: (name, postcode)',
      'RAW = [("Uji Leaf Co.", "611-0000"), ("UJI LEAF LTD", "611-0000"),',
      '       ("Kita Paper", "060-0000"), ("Sora Steel", "530-0000"),',
      '       ("Uji Leaf", "600-0000")]',
      '',
      '# facts that use raw names; map them to entity ids first',
      'FACTS = [("Uji Leaf Co.", "supplies", "Matcha"), ("Kita Paper", "supplies", "Box"),',
      '         ("Matcha", "usedIn", "MatchaBar"), ("Box", "usedIn", "MatchaBar"),',
      '         ("Box", "usedIn", "YuzuGummy"), ("MatchaBar", "orderedBy", "Aozora Cafe"),',
      '         ("YuzuGummy", "orderedBy", "Aozora Cafe"), ("YuzuGummy", "orderedBy", "Minato Mart")]',
      '',
      'def norm(name):',
      '    name = re.sub(r"[^a-z ]", "", name.lower())',
      '    return " ".join(w for w in name.split() if w not in ("co", "ltd"))',
      '',
      'entities = {}            # (norm name, postcode) -> entity id',
      'sources = defaultdict(list)',
      'for i, (name, pc) in enumerate(RAW):',
      '    key = (norm(name), pc)',
      '    eid = entities.setdefault(key, f"S{len(entities) + 1}")',
      '    sources[eid].append(i)',
      'print(entities)          # Uji Leaf Co. and UJI LEAF LTD share one id',
      '',
      '# TODO: map FACTS to entity ids, build the graph, then affected(), pagerank(), links'
    ].join('\n'),
    done: [
      '郵便番号が同じ2件の Uji Leaf レコードは1つのエンティティ ID を共有し、3件目（別の郵便番号）は共有しない。',
      '<code>affected("S1")</code> が、使った3つの証拠トリプルとともに Aozora Cafe を返す。',
      'PageRank のスコアの合計が1（誤差1e-9以内）で、上位3つが出力される。',
      '未知の名前を含む事実を読み込むと、その事実を示すメッセージで止まる。',
      'リンクの提案に、顧客 Aozora Cafe を共有する MatchaBar–YuzuGummy が出る。'
    ],
    stretch: [
      'エッジにプロパティ（例えば製品あたりのグラム数）を持たせ、影響のたどりをそれで絞り込む。',
      '推論ルールを加える: Matcha からの usedIn の経路を持つ製品はすべて「抹茶入り」クラスのメンバーである。',
      'orderedBy のエッジを1本隠してリンクの提案を再実行し、それが上位2つに戻ってくるかを報告する。'
    ]
  }
};
