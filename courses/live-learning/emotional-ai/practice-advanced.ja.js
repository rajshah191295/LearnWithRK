/* Emotional AI track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'mood-tracking': {
    quiz: [
      { q: '落ち着いたチャットの中で 1 つのメッセージだけが −0.6 になり、その後のメッセージはまたポジティブです。気分トラッカーはどうすべきですか？',
        o: ['すぐにアラートを出す：ユーザーは動揺している', '平滑化したトレンドに吸収させ、持続的な変化を待つ', 'そのメッセージを履歴から削除する', 'トレンドを −0.6 にリセットする'], a: 1,
        why: '単発のスパイクは、打ち間違い、冗談、皮肉であることがよくあります。平滑化によって単発ではアラートが出ず、低いトレンド値が続いたときにだけ出ます。' },
      { q: '<code>s = 0.4·x + 0.6·s_prev</code> で、前回のトレンドが 0.62、新しいスコアが −0.60 のとき、新しいトレンドはいくつですか？',
        o: ['−0.60', '0.01', '0.13', '0.62'], a: 2,
        why: '0.4 × (−0.60) + 0.6 × 0.62 = −0.24 + 0.372 = 0.132 ≈ 0.13.' },
      { q: 'α を 0.4 から 0.8 に上げるとどうなりますか？',
        o: ['トレンドは新しいスコアに速く反応するが、ノイズが増える', 'トレンドがより滑らかで遅くなる', '何も変わらない：α は最初のメッセージにしか影響しない', 'トレンドがゼロを下回らなくなる'], a: 0,
        why: 'α は最新スコアの重みです。α が大きいほど各メッセージに忠実に追従するため、スパイクがより表に出ます。' },
      { q: 'アラートが出ました。レッスンの考え方に最も合う対応はどれですか？',
        o: ['「当システムは、あなたがうつ状態であると検出しました。」', '担当者を守るためにチャットを終了する', 'アカウントに「怒っている顧客」というラベルを保存する', '遅れをお詫びし、担当者におつなぎすることを申し出る'], a: 3,
        why: 'スコアが反映しているのは言葉であり、診断ではありません。役に立ちリスクの低い対応とは、本人にラベルを貼らずに状況に対処することです。' }
    ],
    tryit: {
      task: '<code>ema(xs, alpha)</code> と、トレンドが <code>run</code> 件連続で <code>low</code> を下回った位置のインデックス（なければ <code>None</code>）を返す <code>first_alert(trend, low, run)</code> を書きましょう。レッスンのスコアで α = 0.4、low = −0.1、run = 3 のとき、<code>10</code> を返すはずです。次に run = 2 や α = 0.8 を試し、答えがどう変わるかを見てみましょう。',
      hint: 'EMA は最初のスコアから始めます。<code>first_alert</code> では <code>streak</code> カウンターを持ち、値が <code>low</code> を下回れば 1 を足し、そうでなければ 0 に戻して、<code>run</code> に等しくなった時点でインデックスを返します。',
      solution: [
        'def ema(xs, alpha=0.4):',
        '    s = [xs[0]]',
        '    for x in xs[1:]:',
        '        s.append(alpha * x + (1 - alpha) * s[-1])',
        '    return s',
        '',
        'def first_alert(trend, low=-0.1, run=3):',
        '    streak = 0',
        '    for i, v in enumerate(trend):',
        '        streak = streak + 1 if v < low else 0',
        '        if streak == run:',
        '            return i',
        '    return None',
        '',
        'scores = [0.6, 0.5, 0.7, -0.6, 0.6, 0.5,',
        '          0.1, -0.2, -0.4, -0.5, -0.4, -0.5]',
        'print(first_alert(ema(scores)))               # 10',
        'print(first_alert(ema(scores), run=2))        # 9',
        'print(first_alert(ema(scores, alpha=0.8)))    # 9 (reacts faster)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'emotion-bias': {
    quiz: [
      { q: 'あるモデルの全体精度は 80.5% ですが、グループ A では 86%、グループ C では 62% です。全体の数値がグループ A の値にこれほど近いのはなぜですか？',
        o: ['グループ C の結果が間違っていた', 'グループ A がテストセットの大半を占めるため、平均を支配している', '平均は設計上、小さなグループを無視する', '精度はグループ間で比較できない'], a: 1,
        why: '全体精度は加重平均です。テスト用の顔 600 件のうち 400 件がグループ A なので、全体の数値はほぼグループ A を測っています。' },
      { q: '「表示規則（display rules）」とは何ですか？',
        o: ['人がいつ、どの程度強く感情を表に出すかについての社会的な規範', '画面にモデルの出力をどう表示するかのルール', 'データセットで顔を見せることに関する法的な制限', 'モデルがラベルを選ぶのに使うしきい値'], a: 0,
        why: '表示規則は文化や場面によって異なるため、同じ感情でも見え方が違い、同じ表情でも意味が違うことがあります。' },
      { q: '学習データはグループ間でバランスが取れていますが、ラベルはすべて 1 つの文化圏のアノテーターが付けたものです。それでも起こりやすいことは何ですか？',
        o: ['バイアスは残らない', 'モデルが回答を拒否する', 'ラベルバイアス：モデルが 1 つの文化の解釈を真実として学習する', '精度の差が逆転する'], a: 2,
        why: 'バランス調整で直せるのは各グループの事例数であり、各事例の「正解」を誰が決めたかではありません。' },
      { q: '緩和策を講じても、あるグループで大きな差が残っています。責任ある選択はどれですか？',
        o: ['デプロイして後で直す', '全体精度だけを報告する', 'そのグループをテストセットから除く', 'その用途ではデプロイしない、または範囲を絞って人間が判断に関与する形にする'], a: 3,
        why: '一部の人に対して大幅に精度が低いモデルに、その人たちに関する判断をさせるべきではありません。範囲を変えるか、リリースしないことです。' }
    ],
    tryit: {
      task: '<code>{group: (correct, total)}</code> を受け取り、グループ別の精度、全体精度、最大の差、そしてモデルがゲートを通過するかどうかを返す <code>report(results, max_gap)</code> を書きましょう。レッスンの数値（A 344/400、B 108/150、C 31/50）と <code>max_gap = 0.05</code> でテストします。',
      hint: '全体精度は「正解の合計 ÷ 事例の合計」であり、グループ別精度の平均ではありません。差は <code>max(acc) − min(acc)</code> です。',
      solution: [
        'def report(results, max_gap=0.05):',
        '    acc = {g: c / n for g, (c, n) in results.items()}',
        '    correct = sum(c for c, n in results.values())',
        '    total = sum(n for c, n in results.values())',
        '    gap = max(acc.values()) - min(acc.values())',
        '    return {"per_group": acc, "overall": correct / total,',
        '            "gap": round(gap, 3), "ok": gap <= max_gap}',
        '',
        'r = report({"A": (344, 400), "B": (108, 150), "C": (31, 50)})',
        'print(r["overall"])   # 0.805',
        'print(r["gap"])       # 0.24',
        'print(r["ok"])        # False -> do not deploy'
      ].join('\n'),
      lang: 'python'
    }
  },

  'measuring-emotion-models': {
    quiz: [
      { q: '2 人のアノテーターがクリップの 70% で一致し、偶然の一致率は 36% です。Cohen のカッパ係数はいくつですか？',
        o: ['0.34', '0.53', '0.70', '1.06'], a: 1,
        why: 'κ = (0.70 − 0.36) / (1 − 0.36) = 0.34 / 0.64 ≈ 0.53.' },
      { q: 'カッパ係数が一致率よりも有益なのはなぜですか？',
        o: ['偶然に期待される一致を差し引くから', '常に値が高いから', 'ラベルがなくても使えるから', '2 人とも「neutral」としたクリップだけを数えるから'], a: 0,
        why: '2 人の評価者がほとんどの場合に同じ 1 つのラベルを使うなら、偶然でもよく一致します。カッパ係数はその偶然の水準を差し引きます。' },
      { q: '3 人のアノテーターがあるクリップに neutral、neutral、happy とラベルを付けました。そのソフトラベルはどれですか？',
        o: ['neutral', 'happy 0.5, neutral 0.5', 'neutral 0.67, happy 0.33', 'unknown'], a: 2,
        why: 'ソフトラベルは、1 つの「正しい」答えを押しつけるのではなく、各クラスの得票の割合を保持します。' },
      { q: '人間同士の一致はクリップの 70% です。あるモデルが、1 人のアノテーターのラベルに対して 97% の精度を報告しています。最も可能性が高いのはどれですか？',
        o: ['モデルは人間よりも感情を理解している', 'カッパ係数の計算が間違っていた', 'クリップが長すぎた', 'そのアノテーターの癖を学習したか、テストデータが簡単すぎるかリークしている'], a: 3,
        why: '人間同士の一致率が実質的な上限です。それを大きく上回る場合は、たいてい作られた表情の簡単なデータ、リークのある分割、または 1 人のラベル付けの癖を真似ていることを意味します。' }
    ],
    tryit: {
      task: '2 つのラベルのリストに対する <code>kappa(a, b)</code> と、各予測に「それを選んだ評価者の割合」を与える <code>soft_score(model, raters)</code> を書きましょう。レッスンのデータでは、<code>kappa(r1, r2)</code> は約 <code>0.53</code>、モデルのソフトスコアは <code>0.73</code> になるはずです。',
      hint: '偶然の一致率は、各ラベルについて「a がそれを使った割合 × b がそれを使った割合」を合計したものです。ソフトスコアでは、<code>Counter</code> でクリップごとの票を数え、評価者の人数で割ります。',
      solution: [
        'from collections import Counter',
        '',
        'def kappa(a, b):',
        '    n = len(a)',
        '    po = sum(x == y for x, y in zip(a, b)) / n',
        '    ca, cb = Counter(a), Counter(b)',
        '    pe = sum(ca[k] * cb[k] for k in ca) / n**2',
        '    return (po - pe) / (1 - pe)',
        '',
        'def soft_score(model, raters):',
        '    total = 0',
        '    for i, m in enumerate(model):',
        '        votes = Counter(r[i] for r in raters)',
        '        total += votes[m] / len(raters)',
        '    return total / len(model)',
        '',
        'r1, r2, r3 = list("HHNANHANHN"), list("HNNAHHANNN"), list("HNNAHHANHA")',
        'print(round(kappa(r1, r2), 2))                              # 0.53',
        'print(round(soft_score(list("HNNAHHNNHA"), [r1, r2, r3]), 2))  # 0.73'
      ].join('\n'),
      lang: 'python'
    }
  }
});
