/* Computer Vision track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'transfer-learning': {
    quiz: [
      { q: 'ラベル付きのリンゴ写真が 300 枚しかありません。最初に事前学習済みのバックボーンを凍結するのはなぜですか？',
        o: ['凍結した層は写真を小さくするから', '1,100 万個の重みすべてを 300 枚で学習すると過学習し、事前学習済みの特徴はすでに役立つから', 'PyTorch は一度に 1 層しか学習できないから', '凍結するとモデルが 1000 クラスを予測するから'], a: 1,
        why: '数百枚の写真では、数百万個の重みを決めきれません。凍結したバックボーンはどんな写真も良い特徴に変換できるので、学習が必要なのは小さな新しいヘッドだけです。' },
      { q: '新しいヘッド <code>nn.Linear(512, 3)</code> には重みがいくつありますか？',
        o: ['1,536', '513,000', '1,539', '515'], a: 2,
        why: '重み 512 × 3 個とバイアス 3 個で 1,539 個です。元の 512 → 1000 のヘッドは 513,000 個でした。' },
      { q: '段階 2 では、<code>layer4</code> の学習率を 1e-4、ヘッドを 1e-3 にしています。なぜですか？',
        o: ['事前学習済みのブロックを少しずつ変え、学んだ内容を忘れないようにするため', '学習率が小さいほど常に正解率が高くなるため', 'layer4 はヘッドより重みが少ないため', '学習を 10 倍速く終わらせるため'], a: 0,
        why: '大きな更新は役立つ事前学習済みの特徴を上書きしてしまいます（破滅的忘却）。新しいヘッドはランダムな値から始まるので、大きなステップが必要です。' },
      { q: 'エッジやテクスチャのように、ほぼどんなタスクにも合う最も<b>汎用的な</b>特徴を持つのはどのブロックですか？',
        o: ['最後の fc 層', 'layer4', 'すべてのブロックが同じくらい汎用的', 'conv1 や layer1 のような前半のブロック'], a: 3,
        why: '特徴は深くなるほどタスク固有になります：前半はエッジやテクスチャ、後半は部位や物体です。だから最初に凍結解除するのは最後のブロックです。' }
    ],
    tryit: {
      task: '学習する重みの数を数える <code>trainable(net)</code> を書きましょう。<code>resnet18(weights=None)</code>（ダウンロードなし）を作り、凍結し、ヘッドを 3 クラス用に付け替え、<code>layer4</code> を凍結解除します。各段階の後に数を表示し、レッスンの 11,689,512 → 1,539 → 8,395,267 と比べます。',
      hint: '<code>net.parameters()</code> について <code>p.numel()</code> を合計し、<code>p.requires_grad</code> のものだけを残します。新しい <code>nn.Linear</code> はデフォルトで学習可能です。',
      solution: [
        'import torch.nn as nn',
        'from torchvision import models',
        '',
        'def trainable(net):',
        '    return sum(p.numel() for p in net.parameters()',
        '               if p.requires_grad)',
        '',
        'net = models.resnet18(weights=None)',
        'print(trainable(net))       # 11689512',
        'for p in net.parameters():',
        '    p.requires_grad = False',
        'net.fc = nn.Linear(512, 3)',
        'print(trainable(net))       # 1539',
        'for p in net.layer4.parameters():',
        '    p.requires_grad = True',
        'print(trainable(net))       # 8395267'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cv-metrics': {
    quiz: [
      { q: '検出器がボックスを 10 個描きます。7 個が真陽性で、画像には実際の物体が 12 個あります。適合率と再現率はいくつですか？',
        o: ['適合率 0.58、再現率 0.70', '適合率 0.70、再現率 0.58', '適合率 0.70、再現率 0.70', '適合率 0.30、再現率 0.42'], a: 1,
        why: '適合率 = TP ÷ 描いたボックス数 = 7 ÷ 10 = 0.70。再現率 = TP ÷ 実際の物体数 = 7 ÷ 12 ≈ 0.58。' },
      { q: '2 つ目のボックスが、すでに対応付けられた人と IoU 0.65 で重なっています。どう数えますか？',
        o: ['偽陽性として。実際の物体はそれぞれ 1 回しか対応付けられないため', '2 つ目の真陽性として', '無視される', '偽陰性として'], a: 0,
        why: '対応付けは 1 対 1 です。重複は偽陽性になるので、NMS がスコアに影響します。' },
      { q: 'スコアしきい値を 0.65 から 0.3 に下げます。通常は何が起こりますか？',
        o: ['適合率と再現率がどちらも下がる', 'AP が変わらないので、何も起こらない', '再現率が上がり、適合率はたいてい下がる', '適合率が上がり、再現率が下がる'], a: 2,
        why: '残るボックスが増えるので、見つかる実際の物体が増えます（再現率が上がる）。しかし追加のボックスには誤りも多くなります（適合率が下がる）。' },
      { q: '同じモデルでも、COCO mAP（IoU 0.50〜0.95）が mAP@0.5 より低くなることが多いのはなぜですか？',
        o: ['COCO は画像が少ないため', 'COCO は最良のクラスだけを数えるため', 'COCO は小さな物体を無視するため', '厳しい IoU しきい値では、大まかな位置のボックスが正解に数えられなくなるため'], a: 3,
        why: 'COCO は IoU しきい値 0.50〜0.95 で AP を平均するので、ボックスを正確な位置に置く必要もあります。mAP@0.5 は大まかな重なりしか求めません。' }
    ],
    tryit: {
      task: 'レッスンで対応付けたボックスはスコア順に <code>[1, 1, 0, 1, 0, 1]</code>（1 = TP）で、人は 4 人です。各ボックスの後の適合率と再現率を求め、全点補間で AP を計算しましょう。<b>0.854</b> になるはずです。',
      hint: 'TP と FP の累計には <code>np.cumsum</code> を使います。AP では、逆順の配列に <code>np.maximum.accumulate</code> を使って適合率を右から単調非増加にし、適合率 × 再現率の各増分を合計します。',
      solution: [
        'import numpy as np',
        '',
        'tp = np.array([1, 1, 0, 1, 0, 1], dtype=bool)',
        'ctp, cfp = np.cumsum(tp), np.cumsum(~tp)',
        'precision = ctp / (ctp + cfp)',
        'recall = ctp / 4',
        'print(precision.round(2))  # [1. 1. 0.67 0.75 0.6 0.67]',
        'print(recall)              # [0.25 0.5 0.5 0.75 0.75 1.]',
        '',
        'p = np.maximum.accumulate(precision[::-1])[::-1]',
        'r = np.concatenate([[0], recall])',
        'ap = np.sum((r[1:] - r[:-1]) * p)',
        'print(round(ap, 3))        # 0.854'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ocr': {
    quiz: [
      { q: '大津の方法はしきい値をどう選びますか？',
        o: ['常に 128 を使う', '暗いグループと明るいグループを最もよく分ける値を選ぶ（グループ間分散が最大）', '最も明るい行の平均を使う', 'ニューラルネットワークに尋ねる'], a: 1,
        why: '大津の方法はすべてのしきい値を試し、ピクセル値の 2 つのグループが最もはっきり分かれるものを残します。' },
      { q: '二値化した後、行のある列のインク数が 0 でした。これは何を意味しますか？',
        o: ['その列は文字と文字のすき間', 'しきい値が間違っているから', 'その列は文字 O の一部', '画像が上下逆さま'], a: 0,
        why: '0 でない列の連続が文字で、その間の 0 の列が行を切り分けられる場所です。' },
      { q: '貪欲な CTC デコードは <code>--HH-EE-LL-LLOO-</code> を何に変換しますか？',
        o: ['HELO', 'HHEELLLLOO', 'HEL', 'HELLO'], a: 3,
        why: '繰り返しを統合：- H - E - L - L O -。ブランクを削除：HELLO。2 つの L の連続の間にあるブランクにより、L が 2 つ残ります。' },
      { q: '列の投影で行を文字に切り分ける方法が失敗するのはどんなときですか？',
        o: ['文字が黒で印刷されているとき', '画像が縦より横に長いとき', '手書きや字間の狭いフォントのように、文字が接しているとき', '文字がちょうど 4 つのとき'], a: 2,
        why: '接した文字の間には 0 の列ができません。CTC を使う系列モデルは行全体を読むので、切り分けの手順が不要です。' }
    ],
    tryit: {
      task: 'レッスンの <code>ctc_greedy(seq)</code> と <code>find_runs(cols)</code> を書きましょう。<code>"-BB-OO-O-KK-"</code> が BOOK に、<code>"--HH-EE-LL-LLOO-"</code> が HELLO になり、列のカウント <code>[0, 7, 3, 0, 0, 4, 4, 0]</code> から連続区間 <code>[(1, 3), (5, 7)]</code> が得られることを確認します。',
      hint: 'CTC では、直前の記号と異なり、かつブランクでない記号だけを残します。連続区間では、0 でない区間の開始位置を覚えておき、次の 0 で閉じます（最後の区間が閉じるよう、末尾に 0 を追加します）。',
      solution: [
        "def ctc_greedy(seq, blank='-'):",
        '    out, prev = [], None',
        '    for s in seq:',
        '        if s != prev and s != blank:',
        '            out.append(s)',
        '        prev = s',
        "    return ''.join(out)",
        '',
        'def find_runs(cols):',
        '    runs, start = [], None',
        '    for i, v in enumerate(list(cols) + [0]):',
        '        if v and start is None:',
        '            start = i',
        '        elif not v and start is not None:',
        '            runs.append((start, i))',
        '            start = None',
        '    return runs',
        '',
        "print(ctc_greedy('-BB-OO-O-KK-'))       # BOOK",
        "print(ctc_greedy('--HH-EE-LL-LLOO-'))   # HELLO",
        'print(find_runs([0, 7, 3, 0, 0, 4, 4, 0]))  # [(1, 3), (5, 7)]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'image-preprocessing': {
    quiz: [
      { q: '1920 × 1080 のフレームを 640 × 640 にレターボックスします。スケール s はいくつですか？',
        o: ['0.333', '0.593', '0.5', '3.0'], a: 0,
        why: 's = min(640/1920, 640/1080) = min(0.333, 0.593) = 0.333。フレームは 640 × 360 になり、上下に 140 行ずつパディングが入ります。' },
      { q: '赤の値 255 を 255 で割り、平均 0.485、標準偏差 0.229 で正規化します。結果はいくつですか？',
        o: ['1.00', '0.52', '2.25', '4.37'], a: 2,
        why: '(1.0 − 0.485) ÷ 0.229 ≈ 2.25。正規化後の値は、もう 0〜1 の範囲には収まりません。' },
      { q: 'モデルが 640 × 640 の座標でボックスを返します。元の写真に戻すにはどうしますか？',
        o: ['s を掛けてから、パディングを足す', 'パディングを引いてから、s で割る', '255 で割る', '何もしない：座標は同じ'], a: 1,
        why: '<code>map_box</code> の逆変換です：x = (x′ − left) ÷ s、y = (y′ − top) ÷ s。' },
      { q: 'レッスンで <code>x.transpose(2, 0, 1)[None]</code> を呼ぶのはなぜですか？',
        o: ['画像を上下反転するため', 'BGR を RGB に変換するため', '配列を小さくするため', 'PyTorch の層は、チャネルが先頭でバッチ軸付きの (N, C, H, W) を想定するため'], a: 3,
        why: 'NumPy や OpenCV は H, W, C で保持します。PyTorch の畳み込みは N, C, H, W を想定するので、軸を並べ替えてバッチ軸を追加します。' }
    ],
    tryit: {
      task: 'スケールと (left, top) のパディングを返す <code>letterbox_params(w, h, size)</code> を書き、さらに <code>map_box</code> とその逆変換 <code>unmap_box</code> を書きましょう。1280 × 720 のフレーム上の車のボックス (400, 200, 800, 520) が (200, 240, 400, 400) に写り、また元に戻ることを確認します。',
      hint: 's = min(size / w, size / h)。パディングは各軸で余った分の半分です。変換を元に戻すには、先にパディングを引いてから s で割ります。',
      solution: [
        'def letterbox_params(w, h, size=640):',
        '    s = min(size / w, size / h)',
        '    nw, nh = round(w * s), round(h * s)',
        '    return s, ((size - nw) // 2, (size - nh) // 2)',
        '',
        'def map_box(b, s, pad):',
        '    l, t = pad',
        '    return [b[0]*s + l, b[1]*s + t, b[2]*s + l, b[3]*s + t]',
        '',
        'def unmap_box(b, s, pad):',
        '    l, t = pad',
        '    return [(b[0] - l) / s, (b[1] - t) / s,',
        '            (b[2] - l) / s, (b[3] - t) / s]',
        '',
        's, pad = letterbox_params(1280, 720)',
        'print(s, pad)                # 0.5 (0, 140)',
        'm = map_box([400, 200, 800, 520], s, pad)',
        'print(m)                     # [200.0, 240.0, 400.0, 400.0]',
        'print(unmap_box(m, s, pad))  # [400.0, 200.0, 800.0, 520.0]'
      ].join('\n'),
      lang: 'python'
    }
  }
});
