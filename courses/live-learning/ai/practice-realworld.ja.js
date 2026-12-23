/* AI track — quiz + Try-it for the REAL-WORLD lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ai-churn-case': {
    quiz: [
      { q: 'オファーのコストは $10、捕捉した解約者 1 人の価値は $60 です。しきい値 0.3 では 9 人に連絡し、5 人の解約者を捕捉します。利益はいくらですか？', o: ['$300', '$210', '$90', '$250'], a: 1,
        why: '60 × 5 − 10 × 9 = 300 − 90 = $210.' },
      { q: '最適なしきい値の正解率が、0.5 のときより<b>低かった</b>のはなぜですか？', o: ['正解率の計算が間違っていた', 'しきい値が低いほど、常に正解率は高くなる', '正解率はすべての誤りを同じに数えるが、解約者の見逃しは無駄なオファーよりはるかに高くつく', 'モデルが 0.3 で再学習された'], a: 2,
        why: '正解率は誤検知と解約者の見逃しを同等に扱います。ビジネスではそうではないので、利益が最大になるしきい値は誤検知を多めに受け入れます。' },
      { q: 'しきい値を下げると、<b>再現率</b>はどうなりますか？', o: ['上がるか、変わらない', '必ず下がる', 'まったく変わらない', '適合率と等しくなる'], a: 0,
        why: 'しきい値を下げると連絡する人が増えるので、実際の解約者を捕捉できる数は同じか、増えるしかありません。' },
      { q: '選んだしきい値を信頼する前に、Lumora は何をすべきですか？', o: ['何もしない：数値は正確だから', '標準なので 0.5 を使う', 'オファーのコストを上げる', '新しいデータで確認する。できればオファーを送らない対照群を設けて'], a: 3,
        why: '12 人はとても小さなサンプルで、オファーは行動を変えます。ホールドアウトした月で確認し、対照群で実際の改善幅を測りましょう。' }
    ],
    tryit: {
      task: '<code>p</code> に含まれる異なるスコアをすべてしきい値として試し、最良の <code>(threshold, profit)</code> を返す <code>profit_curve(p, y, cost, gain)</code> を書いてください。利益は <code>gain × caught − cost × contacted</code> です。',
      hint: '<code>sorted(set(p), reverse=True)</code> でループします。しきい値ごとに、それ以上のスコアがいくつあり、そのうち <code>y == 1</code> がいくつあるかを数えます。',
      solution: [
        'def profit_curve(p, y, cost, gain):',
        '    best = None',
        '    for t in sorted(set(p), reverse=True):',
        '        call = [pi >= t for pi in p]',
        '        n = sum(call)',
        '        tp = sum(c and yi for c, yi in zip(call, y))',
        '        profit = gain * tp - cost * n',
        '        if best is None or profit > best[1]:',
        '            best = (t, profit)',
        '    return best',
        '',
        'p = [.92, .85, .78, .71, .64, .55, .48, .41, .33, .26, .18, .09]',
        'y = [1, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0]',
        'print(profit_curve(p, y, cost=10, gain=60))',
        '# (0.41, 220): レッスンの 4 つのしきい値より細かい'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ai-recommender': {
    quiz: [
      { q: 'アイテムベースのフィルタリングで、2 冊の本が「似ている」のはどんなときですか？', o: ['タイトルが似ているとき', '同じ顧客が両方を買う傾向があるとき', '価格が同じとき', '店内の同じ売り場にあるとき'], a: 1,
        why: '類似度は一緒に買われることから求めます：2 冊の本の購入者列どうしのコサインです。' },
      { q: 'Viz の購入者は 3 人、DL は 2 人で、2 人が両方を買いました。コサイン類似度はいくつですか？', o: ['2 / 5 = 0.40', '2 / 3 = 0.67', '2 / √6 ≈ 0.82', '1.00'], a: 2,
        why: '0/1 の列では、コサイン = 共通数 / √(数₁ × 数₂) = 2 / √(3 × 2) ≈ 0.82。' },
      { q: 'レコメンダーを「人気順」リストと比較するのはなぜですか？', o: ['モデルは単純なベースラインを上回るときだけ運用する価値があるから', '人気順リストは常に間違っているから', 'スコアを大きくするため', 'コサインの計算に必要だから'], a: 0,
        why: 'ベストセラーは安価で、しばしば強力です。ここではモデルのヒット率が 60% に対して 80% だったので、使う価値があります。' },
      { q: 'まだ何も買っていない新規顧客に対して、コードは何をしますか？', o: ['ゼロ除算でクラッシュする', '何も推薦しない', 'ランダムな本を見せる', '最も人気のある本に切り替える'], a: 3,
        why: '履歴が空だと類似度スコアはすべて 0 になる（コールドスタート）ので、<code>recommend()</code> は <code>popular()</code> を返します。' }
    ],
    tryit: {
      task: '<code>hit_rate(recs, test)</code> を書いてください。<code>recs</code> は各顧客を上位 k 件の提案リストに対応付け、<code>test</code> は各顧客を実際に次に買った本に対応付けます。次の本がリストに入っていた顧客の割合を返します。',
      hint: '<code>test</code> のすべての顧客について <code>test[c] in recs[c]</code> を数え、<code>len(test)</code> で割ります。',
      solution: [
        'def hit_rate(recs, test):',
        '    hits = sum(nxt in recs.get(c, []) for c, nxt in test.items())',
        '    return hits / len(test)',
        '',
        'recs = {"Gus": ["DL", "Stats"], "Hal": ["Viz", "DL"],',
        '        "Ivy": ["Cook", "Python"], "Jo": ["Viz", "Python"],',
        '        "Kim": ["Viz", "Stats"]}',
        'test = {"Gus": "DL", "Hal": "Viz", "Ivy": "Cook",',
        '        "Jo": "Viz", "Kim": "Cook"}',
        'print(hit_rate(recs, test))   # 0.8'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ai-leakage-debug': {
    quiz: [
      { q: '「督促電話」がリークする特徴量だったのはなぜですか？', o: ['欠損値が多すぎた', '融資がすでに焦げ付いた後にしか記録されない', '数値ではなかった', '異なる値の種類が少なすぎた'], a: 1,
        why: '申込の時点では、まだ電話は 1 件もかかっていません。この特徴量はひそかに答えを運んでいました。' },
      { q: 'ランダムなテスト分割で問題が見つから<b>なかった</b>のはなぜですか？', o: ['テストセットも、電話の記録がすでに埋まっている同じ過去データから取られていたから', 'テストセットが大きすぎたから', 'モデルが過学習していたから', '正解率ではリーケージを測れないから'], a: 0,
        why: '学習データにもテストデータにも結果の後の値が入っていたので、リークはどちらでも効いていました。実際の申込と同じ形のデータでしか見えません。' },
      { q: '次のうち、<b>これも</b>リーケージの一種なのはどれですか？', o: ['特徴量を減らすこと', 'より小さなモデルを学習させること', '分割の前に、データセット全体でスケーラーを当てはめること', '適合率と再現率を報告すること'], a: 2,
        why: 'テスト行の統計量が学習に流れ込みます。前処理は学習用の分割だけで当てはめましょう。' },
      { q: '修正後、モデルはテストで 83%、本番で 83% でした。これは何を示していますか？', o: ['モデルが過学習するようになった', 'オフラインのスコアが本番の正直な推定値になった', 'calls の特徴量を戻すべきだ', 'テストセットと本番のデータが同一だ'], a: 1,
        why: 'オフラインと本番のスコアが一致するのが望ましい状態です。低くても本当の数値なので、計画に使えます。' }
    ],
    tryit: {
      task: '<code>known_at_decision</code> に<b>含まれない</b>特徴量のうち、ルール <code>value &gt; 0</code> だけで <code>target</code> を 95% を超える正解率で予測するものを返す <code>leak_suspects(rows, target, known_at_decision)</code> を書いてください。',
      hint: 'ターゲット以外の各列について、<code>(row[f] &gt; 0) == row[target]</code> となる行の割合を計算します。',
      solution: [
        'def leak_suspects(rows, target, known_at_decision):',
        '    feats = [f for f in rows[0] if f != target]',
        '    out = []',
        '    for f in feats:',
        '        acc = sum((r[f] > 0) == r[target] for r in rows) / len(rows)',
        '        if acc > 0.95 and f not in known_at_decision:',
        '            out.append((f, acc))',
        '    return out',
        '',
        'rows = [dict(late=0, calls=0, default=0), dict(late=3, calls=2, default=1),',
        '        dict(late=2, calls=1, default=1), dict(late=1, calls=0, default=0),',
        '        dict(late=1, calls=3, default=1), dict(late=1, calls=0, default=0)]',
        'print(leak_suspects(rows, "default", {"late"}))   # [(\'calls\', 1.0)]'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ai-choose-model': {
    quiz: [
      { q: 'AUC が最も高かったのはどのモデルですか？', o: ['logreg', 'boosted', 'neural', 'どれも同じだった'], a: 2,
        why: 'ニューラルネットワークが 0.89 で、ブースティング木をわずか 0.01 上回りました。順位だけでは選択は決まりませんでした。' },
      { q: '価値を比べる前に、ニューラルネットワークが除外されたのはなぜですか？', o: ['AUC が低すぎた', '絶対条件を満たさなかった：p95 が 65 ms で、フラグの理由も示せない', '最も高価だった', '別のデータで学習されていた'], a: 1,
        why: 'ゲートが先です：絶対条件を破るモデルは、スコアに関係なく除外されます。' },
      { q: 'AUC が +0.01 上がるごとに月 $150 の価値があります。boosted は logreg より 0.07 高く、コストは月 $80 多くかかります。正味の価値はいくらですか？', o: ['$1,050', '$1,130', '$80', '$970'], a: 3,
        why: '7 × $150 = $1,050 の価値から、追加の運用コスト $80 を引いて、月 $970 です。' },
      { q: 'ブースティング木をリリースした後も、ロジスティック回帰を残しておくのはなぜですか？', o: ['フォールバック兼、比較用のベースラインとして', 'AUC が最も高いから', '両方を実行して平均をとるため', 'Python で必須だから'], a: 0,
        why: '単純なモデルなら障害やドリフトのときにすぐ切り替えられ、複雑なモデルがまだ価値を生んでいるかどうかもわかります。' }
    ],
    tryit: {
      task: '<code>choose(models, max_ms, value_per_point)</code> を書いてください。各モデルは <code>name, auc, ms, cost</code> を持つ dict です。<code>max_ms</code> より遅いモデルを除外し、最初のモデルに対する正味の価値 <code>(auc − base_auc) × 100 × value_per_point − (cost − base_cost)</code> が最も高いモデルの名前を返します。',
      hint: '<code>base = models[0]</code> とし、リスト内包表記で絞り込んでから <code>max(ok, key=...)</code> を使います。',
      solution: [
        'def choose(models, max_ms, value_per_point):',
        '    base = models[0]',
        '    def net(m):',
        '        gain = (m["auc"] - base["auc"]) * 100 * value_per_point',
        '        return round(gain - (m["cost"] - base["cost"]))',
        '    ok = [m for m in models if m["ms"] <= max_ms]',
        '    best = max(ok, key=net)',
        '    return best["name"], net(best)',
        '',
        'models = [dict(name="logreg", auc=0.81, ms=2, cost=40),',
        '          dict(name="boosted", auc=0.88, ms=9, cost=120),',
        '          dict(name="neural", auc=0.89, ms=65, cost=900)]',
        'print(choose(models, 50, 150))   # (\'boosted\', 970)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
