/* Graph ML & Knowledge Graphs track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. All data is fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'graph-basics': {
    quiz: [
      { q: '無向グラフにエッジが7本あります。全ノードの次数の合計はいくつですか?', o: ['7', '14', '49', 'ノードの数による'], a: 1,
        why: 'どのエッジにも端が2つあり、それぞれの次数を1増やすので、次数の合計は常に 2 × エッジ数 = 14 です。' },
      { q: 'あるソーシャルアプリには200万人のユーザーがいて、それぞれ約150のつながりがあります。最も合う格納方法はどれですか?', o: ['2,000,000 × 2,000,000 の密な行列', 'ありうるユーザーのペアごとに表の1行', '隣接リストまたは疎行列', '全員の名前をつないだ1つの文字列'], a: 2,
        why: '行列は 4 × 10¹² マスになり、ほぼすべてが0です。リストは実際のエッジだけ、ユーザーあたり約150件を保存します。' },
      { q: '無向グラフの隣接行列について正しいのはどれですか?', o: ['対称である: マス (u, v) はマス (v, u) と等しい', '各行の合計が1になる', '対角成分は常に1', '行が列より多い'], a: 0,
        why: '無向エッジは両方向なので、u 行・v 列にも v 行・u 列にも書かれます。' },
      { q: '「Ben は Aiko に報告する」。このエッジはどう保存すべきですか?', o: ['一緒に働いているので無向で', 'Ben から Aiko への有向で', 'エッジのない2つの別々のノードとして', 'Ben のノードの重みとして'], a: 1,
        why: '報告の線には向きがあります。無向で保存すると誰が誰に報告するかが失われます。有向なら入次数が直属の部下の数になります。' }
    ],
    tryit: {
      task: '<b>データの読み込みを確認する。</b>夜間ジョブが Kumo Logistics のチームのつながりをペアとして読み込みます。隣接リストを作り、各人の次数を出力し、次数の合計が 2 × エッジ数と等しいことを確認してください。そのうえで次数が最大の人を見つけてください。',
      hint: 'リストの dict を使います。各ペア (u, v) について、u のリストに v を、v のリストに u を追加します。キー関数付きの max() で最上位のノードが見つかります。',
      solution: [
        'edges = [("Aiko", "Ben"), ("Aiko", "Chen"), ("Ben", "Chen"),',
        '         ("Chen", "Dana"), ("Dana", "Emi"), ("Chen", "Emi")]',
        'adj = {}',
        'for u, v in edges:',
        '    adj.setdefault(u, []).append(v)',
        '    adj.setdefault(v, []).append(u)',
        'degree = {p: len(n) for p, n in adj.items()}',
        'print(degree)',
        'assert sum(degree.values()) == 2 * len(edges)   # 12',
        'top = max(degree, key=degree.get)',
        'print(top, degree[top])                          # Chen 4'
      ].join('\n'),
      lang: 'python'
    }
  },
  'kg-triples': {
    quiz: [
      { q: 'トリプル (Matcha, suppliedBy, UjiLeafCo) で「suppliedBy」は何ですか?', o: ['主語', '目的語', '述語: エッジのラベル', 'A class'], a: 2,
        why: 'トリプルは主語 – 述語 – 目的語です。述語は関係の名前で、有向エッジのラベルになります。' },
      { q: '2つのトリプルで「Matcha」に同じ識別子を使うことはなぜ重要ですか?', o: ['ディスク容量を節約するだけ', '両方の事実が1つのノードで出会うので、経路がそこを通れる', 'グラフが無向になる', 'Matcha がクラスになる'], a: 1,
        why: '共通の識別子こそが事実をつなぎます。表記が2通りあると、つながらない2つのノードになり、複数ホップの問いは失敗します。' },
      { q: 'グラフに (MatchaBar isA Snack) と (Snack subClassOf Product) があります。何が推論できますか?', o: ['MatchaBar isA Product', 'Product isA MatchaBar', 'Snack isA MatchaBar', 'データが増えなければ何も推論できない'], a: 0,
        why: 'サブクラスのメンバーは親クラスのメンバーです。推論したトリプルは、記述されたものではなく導かれたものとして印を付けます。' },
      { q: '「contains」の関係に原料ごとのグラム数を保存する必要があります。最も直接的に表せるモデルはどれですか?', o: ['ただの文字列のリスト', 'エッジにプロパティを持つプロパティグラフ', '0と1の隣接行列', 'ノード名の CSV'], a: 1,
        why: 'プロパティグラフではエッジにキーと値のデータを持てます。RDF では同じ詳細に追加のトリプルや文単位のパターンが必要です。' }
    ],
    tryit: {
      task: '<b>アレルギーの問いに答える。</b>下のトリプルを使い、contains → hasAllergen をたどって、<code>allergen</code> が「soy」の原料を含む商品をすべて出力してください。そのうえで、Snack クラスの商品が Product としても表示される推論ルールを追加してください。',
      hint: '主語と述語に対するすべての目的語を返す <code>objects(s, p)</code> を書きます。contains のトリプルを回し、原料の hasAllergen の目的語を確認します。',
      solution: [
        'T = [("MisoChips", "contains", "Miso"), ("Miso", "hasAllergen", "soy"),',
        '     ("MatchaBar", "contains", "Matcha"), ("YuzuGummy", "contains", "SoyLecithin"),',
        '     ("SoyLecithin", "hasAllergen", "soy"), ("MisoChips", "isA", "Snack"),',
        '     ("Snack", "subClassOf", "Product")]',
        'def objects(s, p):',
        '    return [o for s2, p2, o in T if s2 == s and p2 == p]',
        'soy = {s for s, p, o in T if p == "contains" and "soy" in objects(o, "hasAllergen")}',
        'print(sorted(soy))          # [\'MisoChips\', \'YuzuGummy\']',
        'for s, p, o in list(T):',
        '    if p == "isA":',
        '        for parent in objects(o, "subClassOf"):',
        '            T.append((s, "isA", parent))',
        'print(objects("MisoChips", "isA"))   # [\'Snack\', \'Product\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'entity-resolution': {
    quiz: [
      { q: '比較の前にレコードを正規化するのはなぜですか?', o: ['ファイルを小さくするため', '違う書き方の同じ値（大文字小文字、順序、ハイフン）を等しいと比較できるようにするため', '重複を自動で削除するため', 'グラフは小文字のテキストを必要とするから'], a: 1,
        why: '「Tanaka, Sora」と「Sora Tanaka」、「06-0000-1111」と「0600001111」は、形が違うだけの同じ値です。先に正規化すれば単純な比較で済みます。' },
      { q: 'レコードが10,000件あります。全ペアの比較には約何ペア必要ですか?', o: ['10,000', '約5,000万', 'ちょうど1億', '約100万'], a: 1,
        why: 'n(n−1)/2 = 10,000 × 9,999 / 2 ≈ 5,000万。ブロッキングでキーを共有するペアに減らします。' },
      { q: '2件のレコードはどちらも「Sora Tanaka」ですが、市区も電話番号も違います。レッスンのスコア（電話 +0.6、同じ名前 +0.4、0.8で統合）ではどうなりますか?', o: ['スコア1.0で統合される', 'スコア0.8で統合される', 'スコア0.4で別々のまま', 'スコアを付けられない'], a: 2,
        why: '一致するのは名前だけなのでスコアは0.4で、しきい値0.8を下回ります。よくある名前だけでは弱い証拠です。' },
      { q: '統合したエンティティから元レコードへのリンクを残すのはなぜですか?', o: ['誤った統合を分け直し、すべての事実を出どころまでたどれるように', 'グラフは統合したデータを保存できないから', 'クエリを速くするため', 'バックアップのためだけに必要'], a: 0,
        why: '来歴があれば値の出どころを監査でき、全データを読み込み直さずに誤った統合を取り消せます。' }
    ],
    tryit: {
      task: '<b>重複した仕入先を見つける。</b>仕入先の名前を正規化し（小文字にし、「co.」「ltd」と句読点を除く）、郵便番号でブロック化し、ブロック内で正規化した名前が一致するペアを出力してください。',
      hint: '郵便番号からレコード番号への dict を作ります。各ブロック内で、すべてのペア i &lt; j を正規化した名前で比べます。',
      solution: [
        'import re',
        'recs = [("Uji Leaf Co.", "611-0000"), ("UJI LEAF LTD", "611-0000"),',
        '        ("Kita Paper", "060-0000"), ("Uji Leaf", "600-0000")]',
        'def norm(n):',
        '    n = re.sub(r"[^a-z ]", "", n.lower())',
        '    return " ".join(w for w in n.split() if w not in ("co", "ltd"))',
        'blocks = {}',
        'for i, (_, pc) in enumerate(recs):',
        '    blocks.setdefault(pc, []).append(i)',
        'for b in blocks.values():',
        '    for x in range(len(b)):',
        '        for y in range(x + 1, len(b)):',
        '            i, j = b[x], b[y]',
        '            if norm(recs[i][0]) == norm(recs[j][0]):',
        '                print(i, j)      # 0 1 (record 3 is in another block)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
