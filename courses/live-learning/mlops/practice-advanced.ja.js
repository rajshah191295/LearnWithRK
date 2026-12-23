/* MLOps track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'feature-store': {
    quiz: [
      { q: 'ユーザー 42 の <code>txn_7d</code> は、1 日目に 3、5 日目に 5、9 日目に 8 でした。ラベルは <b>6 日目</b>に観測されました。学習用の行に入るのはどの値ですか？', o: ['3', '5', '8', '平均の 5.3'], a: 1,
        why: 'ポイントインタイム結合は、ラベルの時刻以前で最新の値を取ります：5 日目なので 5 です。9 日目の 8 は 6 日目にはまだ存在しなかったので、使うと未来の情報が漏れます。' },
      { q: 'レッスンで <code>materialize_incremental()</code> は何をしますか？', o: ['オフラインストアでモデルを学習する', '古い特徴量の履歴を削除する', 'FeatureView を登録する', '高速に参照できるよう、最新の特徴量の値をオンラインストアにコピーする'], a: 3,
        why: 'マテリアライズは、最新の値（ユーザー 42 なら 9 日目）を、サービングが読む低レイテンシのキーバリューストアへ移します。' },
      { q: 'ユーザー 42 のリアルタイムの予測リクエストにミリ秒で答えるのは、どのストアですか？', o: ['全履歴を保持するオフラインストア', '生のイベントファイル', 'キーごとに最新の値を保持するオンラインストア', 'モデルレジストリ'], a: 2,
        why: 'オフラインストアは学習用（履歴、ポイントインタイム結合）です。オンラインストアはサービング用に、エンティティごとに最新の行を 1 つ保持します。' },
      { q: '学習用とサービング用に別々に書くのではなく、FeatureView で特徴量を<b>一度だけ</b>定義するのはなぜですか？', o: ['両方の経路が同じ方法で特徴量を計算するので、学習とサービングのずれを防げるから', 'モデルが小さくなる', 'タイムスタンプが不要になるから', '学習が GPU で動くようになるから'], a: 0,
        why: '同じ特徴量を 2 回手書きすると、だんだん食い違っていきます。1 つの定義から両方のストアに供給すれば、学習とサービングの一貫性が保たれます。' }
    ],
    tryit: {
      task: '<code>as_of(history, label_day, ttl=7)</code> を書きましょう。<code>history</code> は日付順に並んだ <code>(day, value)</code> のリストです。<code>day ≤ label_day</code> を満たす最新の値を返します。該当がないか、<code>ttl</code> 日より古い場合は <code>None</code> を返します。',
      hint: '履歴をループし、日付がラベルの日より後でない最後の行を残します。そのうえで <code>label_day - day &lt;= ttl</code> を確認します。',
      solution: [
        'def as_of(history, label_day, ttl=7):',
        '    best = None',
        '    for day, value in history:',
        '        if day <= label_day:',
        '            best = (day, value)',
        '    if best is None or label_day - best[0] > ttl:',
        '        return None',
        '    return best[1]',
        '',
        'h = [(1, 3), (5, 5), (9, 8)]   # user 42, txn_7d',
        'print(as_of(h, 6))    # 5   (day 9 would leak)',
        'print(as_of(h, 14))   # 8   (day 9 is 5 days old)',
        'print(as_of(h, 20))   # None (11 days > ttl 7)'
      ].join('\n'),
      lang: 'python'
    }
  },
  'distributed-training': {
    quiz: [
      { q: '4 つの GPU が、ステップごとにそれぞれ 64 サンプルのシャードを受け取ります。グローバルバッチサイズはいくつですか？', o: ['64', '128', '256', '512'], a: 2,
        why: 'オプティマイザのステップあたり 4 × 64 = 256 サンプルなので、学習率とスケジュールはバッチ 256 に合わせて設定します。' },
      { q: '各 GPU の勾配は 0.8、0.4、0.6、0.2、w = 1.00、学習率は 0.1 です。<code>opt.step()</code> の後の w はいくつですか？', o: ['0.92', '0.95', '0.98', 'GPU ごとに異なる w になる'], a: 1,
        why: 'all-reduce が勾配を平均します：(0.8 + 0.4 + 0.6 + 0.2) / 4 = 0.5。すると、どの GPU でも w = 1.00 − 0.1 × 0.5 = 0.95 になります。' },
      { q: 'どの GPU もステップの終わりに<b>同じ</b>重みになっていなければならないのはなぜですか？', o: ['コピー同士が同期したまま、バッチ全体で学習した 1 つのモデルとして振る舞うため', 'メモリを節約するため', 'NCCL が同じ数値を要求するから', 'データ並列では関係ない'], a: 0,
        why: 'データ並列は、各プロセスが同一のモデルを持っている場合にだけ機能します。共有された平均勾配によって、各ステップの後もモデルは同一に保たれます。' },
      { q: 'モデルを 4 つの GPU にパイプラインとして分割し、バッチを 4 つのマイクロバッチに分けます。順伝播には何タイムスロットかかりますか？', o: ['4', '7', '8', '16'], a: 1,
        why: 'マイクロバッチ数 + ステージ数 − 1 = 4 + 4 − 1 = 7 スロットです。最初と最後の空きスロットが、パイプラインの「バブル」です。' }
    ],
    tryit: {
      task: 'データ並列の 1 ステップをシミュレーションする <code>ddp_step(w, grads, lr)</code> を書きましょう。GPU ごとの勾配を平均し（all-reduce）、SGD を適用して、すべての GPU の新しい重みを返します。<code>pipeline_slots(micro, stages)</code> も書きます。',
      hint: '平均は <code>sum(grads) / len(grads)</code> です。どの GPU も同じ新しい重みになるので、その値を繰り返したリストを返します。',
      solution: [
        'def ddp_step(w, grads, lr):',
        '    g = sum(grads) / len(grads)      # all-reduce',
        '    new_w = w - lr * g',
        '    return [round(new_w, 4)] * len(grads)',
        '',
        'def pipeline_slots(micro, stages):',
        '    return micro + stages - 1',
        '',
        'print(ddp_step(1.0, [0.8, 0.4, 0.6, 0.2], 0.1))',
        '# [0.95, 0.95, 0.95, 0.95]',
        'print(pipeline_slots(4, 4))   # 7',
        'print(pipeline_slots(16, 4))  # 19: more micro-batches,',
        '                              # smaller share of bubble'
      ].join('\n'),
      lang: 'python'
    }
  },
  'model-optimization': {
    quiz: [
      { q: '重みの範囲は −1.0 から 1.55 で、INT8 の [−128, 127] に対応付けます。scale はいくつですか？', o: ['0.001', '0.1', '0.01', '2.55'], a: 2,
        why: 'scale = (1.55 − (−1.0)) / 255 = 2.55 / 255 = 0.01。INT8 の 1 刻みが、元の範囲での 0.01 に相当します。' },
      { q: 'scale が 0.01、zero_point が −28 のとき、重み 0.734 の q はいくつですか？', o: ['73', '45', '101', '−28'], a: 1,
        why: 'q = round(0.734 / 0.01) + (−28) = 73 − 28 = 45。逆量子化すると (45 + 28) × 0.01 = 0.73 になります。' },
      { q: '蒸留で、教師の softmax を T = 1 ではなく <b>T = 4</b> で使うのはなぜですか？', o: ['学習が速くなるから', '正解ラベルが不要になるから', '教師が小さくなるから', '確率がなだらかになり、生徒はどの不正解クラスが近いか（dog は 4.7% ではなく 28.7%）も学べるから'], a: 3,
        why: 'T = 1 では、教師は「cat、95%」以外ほとんど何も伝えません。温度を上げると他のクラスがどれだけ似ているかが見え、生徒にとって追加の手がかりになります。' },
      { q: '非構造化枝刈りで重みの 50% をゼロにしても、モデルが<b>速くならない</b>ことがあるのはなぜですか？', o: ['ゼロが散らばっていて層の形は変わらないので、密なカーネルは相変わらずすべての掛け算を行うから', '枝刈りは常にモデルを遅くするから', '重みがまだ FP32 だから', '生徒モデルが使われなかったから'], a: 0,
        why: '実際に速くするには、スパースなカーネルか、チャネルやヘッドを丸ごと取り除いてより小さな密な層を残す構造化枝刈りが必要です。' }
    ],
    tryit: {
      task: 'アフィン INT8 量子化のための <code>params(lo, hi)</code>、<code>quantize(w, scale, zp)</code>、<code>dequantize(q, scale, zp)</code> を書きましょう。範囲 [−1.0, 1.55] でレッスンの重み <code>[0.734, -0.412, 1.208, -0.950]</code> に適用し、どの誤差も scale / 2 以下であることを確認します。',
      hint: '<code>scale = (hi - lo) / 255</code>, <code>zp = -128 - round(lo / scale)</code>, <code>q = clamp(round(w / scale) + zp, -128, 127)</code>.',
      solution: [
        'def params(lo, hi):',
        '    scale = (hi - lo) / 255',
        '    return scale, -128 - round(lo / scale)',
        '',
        'def quantize(w, scale, zp):',
        '    return max(-128, min(127, round(w / scale) + zp))',
        '',
        'def dequantize(q, scale, zp):',
        '    return (q - zp) * scale',
        '',
        'scale, zp = params(-1.0, 1.55)       # 0.01, -28',
        'for w in [0.734, -0.412, 1.208, -0.950]:',
        '    q = quantize(w, scale, zp)',
        '    x = dequantize(q, scale, zp)',
        '    assert abs(w - x) <= scale / 2 + 1e-9',
        '    print(w, q, round(x, 2))',
        '# 0.734 45 0.73 | -0.412 -69 -0.41',
        '# 1.208 93 1.21 | -0.95 -123 -0.95'
      ].join('\n'),
      lang: 'python'
    }
  }
});
