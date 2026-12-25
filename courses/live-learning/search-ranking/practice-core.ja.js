/* Search & Ranking track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js).
 * Numbers match the lessons. All products and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'inverted-index': {
    quiz: [
      { q: 'レッスンのインデックスでは、<b>running</b> のポスティングリストは [d1, d2, d4] です。文書頻度はいくつですか?', o: ['1', '2', '3', '4'], a: 2,
        why: '文書頻度はポスティングリストの長さです。running は 4 件中 3 件の商品名に出ます。' },
      { q: '文書が何百万件あっても、2 語の AND クエリが速いのはなぜですか?', o: ['エンジンがあらゆるクエリをキャッシュしている', '昇順の 2 つのポスティングリストをたどり、その語を含む文書だけに触れる', 'すべての文書を読むが、並列で読む', '最初の 1,000 件だけを検索する'], a: 1,
        why: '昇順のポスティングリストは 2 つのポインターで共通部分を取れます。作業量は触れるリストで決まり、コレクションの大きさでは決まりません。' },
      { q: 'd3 は「red rain jacket」です。フレーズクエリ「red jacket」が一致しないのはなぜですか?', o: ['d3 に jacket という語がない', 'フレーズクエリは位置を無視する', 'red は位置 0、jacket は位置 2 にあり、隣り合っていない', 'インデックスに red の項目がない'], a: 2,
        why: 'フレーズには、2 番目の語が 1 番目の語の位置 p + 1 にあることが必要です。間に rain があります。' },
      { q: 'OR クエリ <b>red shoes</b> は d1, d3, d4 を返します。転置インデックスだけでは分からないことは?', o: ['どの文書が red を含むか', 'どの文書が shoes を含むか', 'いくつの文書が一致したか', '3 件のどれを先に表示すべきか'], a: 3,
        why: '一致とランキングは別の段階です。一致したものを並べるには、TF-IDF や BM25 のようなスコア関数が必要です。' }
    ],
    tryit: {
      task: '次の商品名で小さな転置インデックスを作ってください: <code>"wool socks"</code>、<code>"wool hat"</code>、<code>"cotton socks"</code>、<code>"wool cotton scarf"</code>。すべての語のポスティングリストを表示し、次に <b>wool</b> と <b>socks</b> の AND を表示します。',
      hint: '各語を文書 ID のリストに対応させる dict を使います。AND では両方のリストにある ID を残します (ここでは集合の共通部分で十分です)。',
      solution: [
        'DOCS = {1: "wool socks", 2: "wool hat", 3: "cotton socks", 4: "wool cotton scarf"}',
        'index = {}',
        'for d, text in DOCS.items():',
        '    for term in text.split():',
        '        index.setdefault(term, []).append(d)',
        'for term, ids in sorted(index.items()):',
        '    print(term, ids)',
        '# cotton [3, 4]  hat [2]  scarf [4]  socks [1, 3]  wool [1, 2, 4]',
        'print(sorted(set(index["wool"]) & set(index["socks"])))   # [1]'
      ].join('\n'),
      lang: 'python'
    }
  },
  'tokenise-ja': {
    quiz: [
      { q: '買い物客が全角英字で <b>Ｒｕｎｎｉｎｇ</b> と入力します。「running」に一致させるのはどの処理ですか?', o: ['語幹処理', 'Unicode 正規化 (NFKC) の後に小文字化', 'ストップワードの除去', '文字バイグラム'], a: 1,
        why: 'NFKC が全角英字を通常の文字にそろえ、小文字化で Running と running が同じ語になります。' },
      { q: 'インデックス時は文書を語幹処理し、クエリはしないと何がまずいですか?', o: ['問題ない。語幹処理は文書にだけ関係する', '「running shoes」のようなクエリが、保存された語 run と shoe に一致しなくなる', 'インデックスが小さくなる', '日本語のクエリが速くなる'], a: 1,
        why: 'インデックスとクエリは同じアナライザーを通す必要があります。そうしないと語が決して一致しません。' },
      { q: '文字バイグラムでは、クエリ 京都 が 東京都の古着屋 に一致します。なぜですか?', o: ['バイグラム 京都 が 東京都 の中に現れる', 'アナライザーがテキストを翻訳した', '京都 がストップワードである', 'バイグラムはクエリを無視する'], a: 0,
        why: 'バイグラムは単語の境界をまたぎます。東京都 から 東京 と 京都 ができます。これが誤一致です。' },
      { q: '多くの日本語検索システムは、再現率と適合率のバランスを取るためにどんな構成を使いますか?', o: ['バイグラムのみ', '辞書ベースのアナライザーのみ', '単語のフィールドとバイグラムのフィールドの両方を使い、単語に高い重みを付ける', '解析を一切しない'], a: 2,
        why: '単語のフィールドは正確な一致を、バイグラムのフィールドは複合語の一部や未知語を拾います。重み付けで適合率を優先します。' }
    ],
    tryit: {
      task: 'NFKC を適用し、小文字にし、英字と数字以外で分割する <code>analyse(text)</code> を書いてください。<code>"ＴＲＡＩＬ Shoes!"</code> と <code>"trail shoes"</code> が同じトークンになることを確かめ、<code>"古着屋"</code> の文字バイグラムを表示しましょう。',
      hint: 'unicodedata.normalize("NFKC", s)、次に .lower()、次に re.findall(r"[a-z0-9]+", s)。バイグラム: s[i:i+2] for i in range(len(s) - 1)。',
      solution: [
        'import re, unicodedata',
        'def analyse(text):',
        '    text = unicodedata.normalize("NFKC", text).lower()',
        '    return re.findall(r"[a-z0-9]+", text)',
        'print(analyse("ＴＲＡＩＬ Shoes!"))   # [\'trail\', \'shoes\']',
        'print(analyse("trail shoes") == analyse("ＴＲＡＩＬ Shoes!"))   # True',
        's = "古着屋"',
        'print([s[i:i + 2] for i in range(len(s) - 1)])   # [\'古着\', \'着屋\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'tf-idf': {
    quiz: [
      { q: '商品名 5 件のうち <b>red</b> は 2 件に出ます。idf = ln(N / df) での idf は?', o: ['ln(2/5) ≈ −0.916', 'ln(5/2) ≈ 0.916', '5 ÷ 2 = 2.5', '2 ÷ 5 = 0.4'], a: 1,
        why: 'idf = ln(5 / 2) = ln 2.5 ≈ 0.916。珍しい語ほど大きな重みになります。' },
      { q: 'ある語がコレクションのすべての文書に出ます。その idf は?', o: ['0', '1', '定義されない', '非常に大きい'], a: 0,
        why: 'ln(N / N) = ln 1 = 0。すべての文書にある語は文書を区別できません。' },
      { q: 'クエリ red shoes で「shoes shoes shoes sale」が「red running shoes」に勝ったのはなぜですか?', o: ['最も新しい文書だから', '生の tf は際限なく増えるので、shoes 3 回が red 1 回 + shoes 1 回を上回る', '最も短い商品名だから', 'shoes の idf が最も高いから'], a: 1,
        why: '3 × 0.511 = 1.532 > 0.916 + 0.511 = 1.427。繰り返しで順位が買える: キーワードの詰め込みです。' },
      { q: 'BM25 が TF-IDF に加える 2 つの修正は?', o: ['同義語とスペル修正', '単語頻度の飽和と、文書の長さによる正規化', 'クリックデータと人気', '語幹処理とストップワード'], a: 1,
        why: 'k1 は繰り返しをだんだん小さく数え、b は文書が平均と比べてどれだけ長いかでスコアを調整します。' }
    ],
    tryit: {
      task: 'クエリ <b>wool socks</b> について、<code>"wool socks"</code>、<code>"wool hat"</code>、<code>"cotton socks"</code>、<code>"socks socks socks"</code> の TF-IDF スコアを計算してください。どの商品名が勝ち、それはなぜ問題ですか?',
      hint: 'df(wool) = 2、df(socks) = 3、N = 4。スコア = Σ tf × ln(N / df)。',
      solution: [
        'import math',
        'DOCS = ["wool socks", "wool hat", "cotton socks", "socks socks socks"]',
        'Q, N = ["wool", "socks"], 4',
        'df = {t: sum(t in d.split() for d in DOCS) for t in Q}',
        'idf = {t: math.log(N / df[t]) for t in Q}   # wool 0.693, socks 0.288',
        'for d in DOCS:',
        '    s = sum(d.split().count(t) * idf[t] for t in Q)',
        '    print(round(s, 3), d)',
        '# 0.981 wool socks   0.863 socks socks socks   0.693 wool hat   0.288 cotton socks',
        '# The stuffed title nearly beats the real match: raw tf has no ceiling.'
      ].join('\n'),
      lang: 'python'
    }
  },
  'bm25': {
    quiz: [
      { q: 'BM25 のパラメーター <b>k1</b> は何を調整しますか?', o: ['語の追加の繰り返しが、どれだけ早くスコアを加えなくなるか', '文書の長さがどれだけ効くか', '返す結果の件数', 'idf の平滑化'], a: 0,
        why: 'k1 は tf の飽和を決めます。k1 = 1.2 なら tf の部分は k1 + 1 = 2.2 を超えません。' },
      { q: 'b = 0 のとき、長さの正規化はどうなりますか?', o: ['最大の強さで効く', '無効になる: 長さはもうスコアを変えない', '長い文書のスコアが 0 になる', '短い文書のスコアが 0 になる'], a: 1,
        why: '長さの項は (1 − b + b · |D| / avgdl)。b = 0 なら、どの文書でも 1 になります。' },
      { q: 'レッスンでは d1 が 1.4516、d5 が 0.8039 でした。d5 が下がったのはなぜですか?', o: ['idf が負になった', '3 回の繰り返しでも tf の部分は 1.4915 だけで、しかもクエリの 1 語でしか得点しなかった', 'BM25 が shoes という語を無視する', 'd5 がインデックスから削除された'], a: 1,
        why: '飽和と長さが詰め込みの商品名を縮め、d1 は red と shoes の両方から得点します。' },
      { q: '同僚が「クエリ A は 14、クエリ B は 7 だったので、A の結果は 2 倍良い」と言います。何が間違っていますか?', o: ['何も。BM25 のスコアは絶対的である', 'BM25 のスコアは各クエリの語と idf に左右されるので、1 つのクエリ内の順位付けにしか使えない', '10 を超えるスコアは無効である', '代わりに idf を比べるべきである'], a: 1,
        why: 'BM25 にはクエリをまたぐ決まった尺度がありません。1 つのクエリの文書を並べるのに使い、品質の比較には評価に基づく指標を使いましょう。' }
    ],
    tryit: {
      task: 'レッスンの商品名 5 件について、k1 = 1.2、b = 0.75 の <code>bm25(doc)</code> を実装し、<b>red shoes</b> で d1 が 1.452 になることを確かめてください。次に b = 0 を試し、d5 が動くか見ましょう。',
      hint: 'idf = ln(1 + (N − n + 0.5) / (n + 0.5))。tf の部分 = tf · (k1 + 1) / (tf + k1 · (1 − b + b · len / avgdl))。avgdl は 3.2 です。',
      solution: [
        'import math',
        'DOCS = ["red running shoes", "blue running jacket", "red rain jacket",',
        '        "trail running shoes", "shoes shoes shoes sale"]',
        'toks = [d.split() for d in DOCS]',
        'N, avgdl, Q = len(toks), sum(map(len, toks)) / len(toks), ["red", "shoes"]',
        'def idf(t):',
        '    n = sum(t in d for d in toks)',
        '    return math.log(1 + (N - n + 0.5) / (n + 0.5))',
        'def bm25(d, k1=1.2, b=0.75):',
        '    t = toks[d]',
        '    return sum(idf(q) * t.count(q) * (k1 + 1) /',
        '               (t.count(q) + k1 * (1 - b + b * len(t) / avgdl)) for q in Q)',
        'print(round(bm25(0), 3))                      # 1.452',
        'print([round(bm25(d, b=0), 3) for d in range(N)])'
      ].join('\n'),
      lang: 'python'
    }
  }
});
