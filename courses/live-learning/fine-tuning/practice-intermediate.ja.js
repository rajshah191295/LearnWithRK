/* Fine-Tuning track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lora': {
    quiz: [
      { q: 'd = 4096、ランク r = 8 のとき、LoRA アダプターの行列ペア（A + B）1 組にはいくつの数値がありますか？', o: ['8', '4,096', '65,536', '16,777,216'], a: 2,
        why: 'A は 8 × 4096、B は 4096 × 8 です：32,768 + 32,768 = 65,536。元の行列全体なら 4096 × 4096 ≈ 1,680 万になります。' },
      { q: 'LoRA で 1 台の GPU が多くの顧客に対応できるのはなぜですか？', o: ['アダプターがベースを小さくするから', '全顧客が凍結した 1 つのベースを共有し、各顧客は小さなアダプターファイルを足すだけだから', 'LoRA には GPU が不要だから', '顧客ごとに専用の GPU があるから'], a: 1,
        why: '14 GB のベースは一度だけ読み込まれます。顧客を切り替えるには、モデル全体ではなく 8.4 MB のアダプターを替えるだけです。' },
      { q: 'アダプターを統合する（W′ = W + B·A）と何が得られますか？', o: ['小さなファイル', 'リクエストごとのアダプター処理なしで同じ出力が得られるが、モデルは 1 つに固定される', '精度の向上', '1 つのモデルで複数の顧客に対応できる'], a: 1,
        why: 'デモでは統合した W′ が [1, 3, 0] を出し、shopco のアダプター経路と同じでした。ただし、このコピーは shopco 専用になります。' },
      { q: 'LoRA の学習中、ベースの重み W はどう変わりますか？', o: ['すべて変わる', 'q と v の行列だけ', '何も変わらない。W は凍結されている', '最後の層だけ'], a: 2,
        why: '学習するのは A と B だけです。だからベースを共有でき、学習に必要なメモリも大幅に少なくて済みます。' }
    ],
    tryit: {
      task: '<code>adapter_size(d, r, layers, targets)</code> を書き、ランク 4、8、16、64 について、アダプターを 2 つの行列（q、v）に付ける場合と 4 つ（q、k、v、o）に付ける場合の表を表示してください。パラメータ数、7B ベースに占める割合、ファイルサイズ（MB、1 つ 2 バイト）を示します。',
      hint: '対象の行列 1 つにつき <code>2 * d * r</code> 個の数値が加わります。これに <code>layers * targets</code> を掛けます。',
      solution: [
        'def adapter_size(d, r, layers, targets):',
        '    # 行列ごとに A (r x d) + B (d x r)',
        '    return layers * targets * 2 * d * r',
        '',
        'BASE = 7_000_000_000',
        'for targets in (2, 4):     # qv or qkvo',
        '    for r in (4, 8, 16, 64):',
        '        n = adapter_size(4096, r, 32,',
        '                         targets)',
        '        mb = n * 2 / 1e6       # fp16',
        '        print(targets, r, f"{n:,}",',
        '              f"{n / BASE:.2%}",',
        '              round(mb, 1))',
        '# 2 8 4,194,304 0.06% 8.4',
        '# 4 64 67,108,864 0.96% 134.2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'forgetting': {
    quiz: [
      { q: '学習損失は下がり続けていますが、エポック 3 以降は検証損失が上がっています。何が起きていますか？', o: ['未学習', '過学習。モデルが学習例を暗記している', '学習率が低すぎる', 'データがきれいすぎる'], a: 1,
        why: '検証損失と学習損失のギャップが広がるのは、過学習の典型的な兆候です。' },
      { q: '破滅的忘却とは何ですか？', o: ['学習用ファイルをなくすこと', 'ファインチューニングしたモデルが、以前持っていた汎用スキルで劣化すること', 'チェックポイントの保存を忘れること', '検証損失が上がること'], a: 1,
        why: 'レッスンでは、タスクの性能が上がる一方で、汎用評価は 80% から 57% に下がりました。' },
      { q: 'share 0.2 のとき、<code>mix()</code> は 800 件のタスク例に汎用の例を何件加えますか？', o: ['160', '200', '800', '1,000'], a: 1,
        why: '800 × 0.2 / 0.8 = 200。汎用データは 1,000 件のうち 200 件、つまり 20% です。' },
      { q: '忘却を減らす方法ではないものはどれですか？', o: ['汎用データを混ぜる', 'エポック数を減らす', '学習率を大幅に上げる', 'LoRA を使う'], a: 2,
        why: '学習率を上げると重みが大きく変わるため、たいてい忘却は悪化します。' }
    ],
    tryit: {
      task: '許容される低下の範囲内で最も良い学習済みエポック（エポック ≥ 1）について <code>(epoch, val loss, general drop)</code> を返し、合格するエポックがなければ <code>None</code> を返す <code>pick(val, gen, max_drop)</code> を書いてください。通常の曲線で <code>max_drop</code> = 1、5、12 を試します。',
      hint: '<code>gen[0] - gen[e] &lt;= max_drop</code> と <code>e &gt; 0</code> でエポックを絞り込み、<code>min(..., key=lambda e: val[e])</code> を取ります。',
      solution: [
        'val = [2.12, 1.30, .92, .88, .97, 1.10]',
        'gen = [80, 78, 74, 69, 63, 57]',
        '',
        'def pick(val, gen, max_drop):',
        '    ok = [e for e in range(1, len(val))',
        '          if gen[0] - gen[e] <= max_drop]',
        '    if not ok:',
        '        return None',
        '    e = min(ok, key=lambda e: val[e])',
        '    return e, val[e], gen[0] - gen[e]',
        '',
        'for d in (1, 5, 12):',
        '    print(d, pick(val, gen, d))',
        '# 1 None',
        '# 5 (1, 1.3, 2)',
        '# 12 (3, 0.88, 11)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ft-hyperparams': {
    quiz: [
      { q: '例が 2,400 件、バッチサイズ 16、3 エポックです。更新ステップは何回ですか？', o: ['150', '450', '2,400', '7,200'], a: 1,
        why: '2400 ÷ 16 = 1 エポックあたり 150 ステップ、× 3 エポック = 450 ステップです。' },
      { q: 'ウォームアップは何をしますか？', o: ['GPU を温める', '最初のステップの間に学習率を 0 から上げていく', '最初のエポックを飛ばす', 'バッチサイズを 2 倍にする'], a: 1,
        why: '勾配がまだノイズを含んでいる間は、最初のステップを小さくして事前学習済みの重みを守ります。' },
      { q: 'lr 1.05 では、おもちゃの損失が 9 → 41.35 になりました。どうすべきですか？', o: ['もっと長く学習する', '学習率を上げる', '学習率を下げる', 'エポック数を増やす'], a: 2,
        why: '各ステップが最小値を行き過ぎています。損失の上昇や NaN は、ステップが大きすぎることを意味します。' },
      { q: 'バッチサイズを 16 から 64 に上げます。3 エポックで何ステップになりますか？', o: ['37', '111', '450', '1,800'], a: 1,
        why: '2400 // 64 = 1 エポックあたり 37 ステップ、× 3 = 111 ステップです。' }
    ],
    tryit: {
      task: 'バッチサイズ 8、16、32、64 について <code>(total steps, warmup steps)</code> を返す <code>schedule(batch)</code> を書いてください。次に <code>lr_cos()</code> を書きます。ウォームアップは同じで、減衰を線形ではなく<b>コサイン</b>にします。バッチサイズ 16 で、ステップ 0、45、247、450 の学習率を表示してください。',
      hint: 'コサイン減衰：<code>t = (step - warmup) / (total - warmup)</code> として <code>peak * 0.5 * (1 + cos(pi * t))</code>。',
      solution: [
        'import math',
        'N, epochs = 2400, 3',
        '',
        'def schedule(batch, warm=0.1):',
        '    total = N // batch * epochs',
        '    return total, int(warm * total)',
        '',
        'def lr_cos(step, total, warmup, peak=2e-4):',
        '    if step < warmup:',
        '        return peak * step / warmup',
        '    t = (step - warmup) / (total - warmup)',
        '    c = 0.5 * (1 + math.cos(math.pi * t))',
        '    return peak * c',
        '',
        'for b in (8, 16, 32, 64):',
        '    print(b, schedule(b))  # 16: (450, 45)',
        'total, warmup = schedule(16)',
        'for s in (0, 45, 247, 450):',
        '    lr = lr_cos(s, total, warmup)',
        '    print(s, f"{lr:.2e}")  # 247: 1.00e-04'
      ].join('\n'),
      lang: 'python'
    }
  }
});
