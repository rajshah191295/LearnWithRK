/* Multimodal AI track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js, builder A). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'mm-what': {
    quiz: [
      { q: '<b>モダリティ</b>とは何ですか？', o: ['モデルのサイズ', 'テキスト、画像、音声などのデータの種類', '学習の手法', 'プロンプトのテンプレート'], a: 1,
        why: 'モダリティとはデータの種類です。マルチモーダルモデルは、そのうち複数を扱います。' },
      { q: 'なぜどのエンコーダーも<b>同じ幅</b>のベクトルを出力するのですか？', o: ['ディスク容量を節約するため', 'すべてのトークンを、1 つのモデルが読む 1 つの系列に並べるため', '画像が正方形だから', '効果のない慣習にすぎないから'], a: 1,
        why: 'テキスト、画像、音声のトークンは 1 つの系列につながれます。LLM は自分の幅のベクトルしか読めないため、プロジェクターがすべてをその幅に写します。' },
      { q: 'レッスンで、313 トークンの系列のうち最も大きかった部分はどれですか？', o: ['テキスト（7）', '写真（256）', 'ボイスメモ（50）', 'どれも同じだった'], a: 1,
        why: '224 px の写真 1 枚が 16 × 16 = 256 トークンになり、系列の 82% を占めました。' },
      { q: 'モデルが写真を読み、テキストで回答します。このモデルがマルチモーダルなのは…', o: ['its output only', 'its input only', 'both input and output', 'neither'], a: 1,
        why: '複数の種類の入力を受け取りますが、出力はテキストだけです。画像や音声も生成するモデルは、出力の面でもマルチモーダルです。' }
    ],
    tryit: {
      task: '<code>count(text, photos, sec)</code> を書きましょう。テキスト（1 単語 = 1 トークン）、写真サイズ（px）のリスト（14 px のパッチ）、音声の秒数（毎秒 12.5）からなるリクエストのトークン数を数えます。モダリティごとの割合を表示し、合計を返します。充電器のメッセージ、224 px の写真 <b>2 枚</b>、4 秒の音声でテストしてください。',
      hint: 'レッスンの 3 つの数え方をそのまま使います。カウントを dict に入れ、それをループして <code>100 * v / total</code> を表示します。',
      solution: [
        'def text_tokens(s):',
        '    return len(s.split())',
        'def image_tokens(px, patch=14):',
        '    return (px // patch) ** 2',
        'def audio_tokens(sec, per_sec=12.5):',
        '    return int(sec * per_sec)',
        'def count(text, photos, sec):',
        '    n = {"text": text_tokens(text),',
        '         "image": sum(image_tokens(p)',
        '                      for p in photos),',
        '         "audio": audio_tokens(sec)}',
        '    total = sum(n.values())',
        '    for k, v in n.items():',
        '        print(k, v, f"{100*v/total:.1f}%")',
        '    return total',
        'msg = "Is this charger safe? It gets hot."',
        'print(count(msg, [224, 224], 4.0))',
        '# text 7 1.2%',
        '# image 512 90.0%',
        '# audio 50 8.8%',
        '# 569'
      ].join('\n'),
      lang: 'python'
    }
  },

  'image-patches': {
    quiz: [
      { q: '336 × 336 のタイルを 14 px のパッチに切り分けます。パッチは何個ですか？', o: ['24', '144', '576', '1,008'], a: 2,
        why: '336 ÷ 14 = 1 辺あたり 24 なので、24 × 24 = 576 です。さらに 2 × 2 でプーリングすると 144 トークンになります。' },
      { q: '縮小したあと、モデルが合計を読めなかったのはなぜですか？', o: ['モデルに OCR がないから', '12 px の文字が約 4 px に縮み、小さすぎて読めないから', '画像のトークンが多すぎたから', 'サムネイルがなかったから'], a: 1,
        why: '1,008 px を 336 px に収めるとすべてが 1/3 に縮小されるので、12 px の文字は 4 px になります。' },
      { q: '1,008 × 672 の画像を、336 px のタイルとサムネイル 1 枚に分割します。タイルは何枚ですか？', o: ['3', '6', '7', '9'], a: 2,
        why: '3 列 × 2 行 = 6 タイル、さらにサムネイル 1 枚で 7 タイルです。したがって 7 × 144 = 1,008 トークンになります。' },
      { q: '質問は「この写真に犬はいる？」です。最も適切な設定はどれですか？', o: ['常にタイルを最大にする', '低詳細度：小さなタイル 1 枚で十分', '先に犬の部分を切り抜く', 'OCR で写真をテキストに変換する'], a: 1,
        why: '大きな物体を見つけるのに、高い解像度は不要です。高詳細度（多くのトークン）は、小さな文字や細かな部分のためにとっておきます。' }
    ],
    tryit: {
      task: '<code>tokens_for(w, h, detail)</code>（「low」= 1 タイル、「high」= タイル + サムネイル 1 枚）と、質問で文字や数字を読む必要があるときに「high」を返す <code>pick_detail(question)</code> を書きましょう。1,344 × 1,008 の写真と、質問「Is there a dog?」「Read the total」について、両方の結果を表示します。',
      hint: 'タイルあたりのトークン数 = (336 ÷ 14)² ÷ 4 = 144。「high」では、列数と行数に切り上げ除算を使います。質問については、read、total、text、number、price などの単語が含まれるかを調べます。',
      solution: [
        'TILE, PATCH, POOL = 336, 14, 2',
        'PER_TILE = (TILE // PATCH) ** 2 // POOL**2',
        'def tokens_for(w, h, detail):',
        '    if detail == "low":',
        '        return PER_TILE',
        '    cols = -(-w // TILE)',
        '    rows = -(-h // TILE)',
        '    return (cols * rows + 1) * PER_TILE',
        'NEEDS = {"read", "total", "text",',
        '         "number", "price"}',
        'def pick_detail(question):',
        '    words = set(question.lower().split())',
        '    if words & NEEDS:',
        '        return "high"',
        '    return "low"',
        'for q in ["Is there a dog?",',
        '          "Read the total"]:',
        '    d = pick_detail(q)',
        '    print(q, d, tokens_for(1344, 1008, d))',
        '# Is there a dog? low 144',
        '# Read the total high 1872'
      ].join('\n'),
      lang: 'python'
    }
  },

  'clip-alignment': {
    quiz: [
      { q: '<code>S = img @ txt.T</code>。各<b>行</b>の最大値から何がわかりますか？', o: ['各キャプションに最適な写真', '各写真に最適なキャプション', '類似度の平均', '学習時の損失'], a: 1,
        why: '行が写真、列がキャプションです。行の最大値はその写真に最適なキャプション、列の最大値はそのキャプションに最適な写真です。' },
      { q: '検索に最小スコアを加えるのはなぜですか？', o: ['検索を速くするため', '一致するものがなくても、最近傍探索は必ず何かを返すため', 'ベクトルを正規化するため', 'エンコーダーを学習させるため'], a: 1,
        why: '「ラーメン 1 杯」にも最も近い写真（0.06）がありました。しきい値があれば、それを正直な「該当なし」にできます。' },
      { q: '「ソファの上の赤い犬」は、赤いソファの上の犬の写真に対して 0.991 のスコアになりました。なぜですか？', o: ['写真のラベルが間違っているから', 'キャプションごとの 1 つのベクトルは、主にどの概念が登場するかを記録し、その配置は記録しないから', 'しきい値が低すぎるから', '短いテキストではコサイン類似度が壊れるから'], a: 1,
        why: '共有空間は概念の袋のように振る舞います。語順、数、否定では、ベクトルはほとんど動きません。' },
      { q: 'そのような細かな間違いを直すのはどれですか？', o: ['しきい値を大きくする', '写真とテキストを一緒に読むモデルで、候補リストをリランクする', 'キャプションを短くする', '色の単語を取り除く'], a: 1,
        why: '高速な共有空間検索で候補を見つけ、両方の入力を同時に見る低速なモデルで細部を確認します。' }
    ],
    tryit: {
      task: 'レッスンのベクトルを使い、しきい値を超えた写真の ID を返す <code>search(q, k, min_score)</code> を書きましょう。テキスト → 写真の <b>recall@1</b>（キャプション <i>i</i> は写真 <i>i</i> を見つけるべき）を計算し、ラーメンのクエリが空のリストを返すことを示します。',
      hint: '<code>m / np.linalg.norm(m, axis=1)[:, None]</code> で各行を正規化します。<code>search(txt[i], k=1) == [i]</code> ならヒットは正解です。',
      solution: [
        'import numpy as np',
        'def embed(rows):',
        '    m = np.array(rows, float)',
        '    n = np.linalg.norm(m, axis=1)',
        '    return m / n[:, None]',
        'img = embed([[.8, 0, .4, .45, 0, 0],',
        '             [0, .85, .1, .5, 0, 0],',
        '             [0, 0, .6, 0, .8, 0]])',
        'txt = embed([[.75, 0, .45, .5, 0, 0],',
        '             [0, .8, 0, .55, 0, 0],',
        '             [0, 0, .55, 0, .85, 0]])',
        'def search(q, k=2, min_score=0.5):',
        '    s = img @ q',
        '    best = s.argsort()[::-1][:k]',
        '    return [int(i) for i in best',
        '            if s[i] >= min_score]',
        'hits = [search(t, k=1) for t in txt]',
        'ok = [h == [i] for i, h in enumerate(hits)]',
        'print(hits, sum(ok) / len(ok))',
        '# [[0], [1], [2]] 1.0',
        'ramen = embed([[0, 0, .1, 0, 0, 1]])[0]',
        'print(search(ramen))   # [] = no match'
      ].join('\n'),
      lang: 'python'
    }
  }
});
