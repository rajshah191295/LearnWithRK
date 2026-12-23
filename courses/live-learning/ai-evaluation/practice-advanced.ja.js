/* AI Evaluation & Red-Teaming track — practice for the advanced lessons (quiz + try it).
 * Red-team and injection items are defensive: categories, measurement and fixes only. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'red-teaming': {
    quiz: [
      { q: 'レッドチームのテストを始める<b>前に</b>合意しておくべきことは何ですか？', o: ['テスターのリストだけ', 'スコープ：対象、許可するデータ、時間枠、中止して報告するルール', 'プレスリリース', '何もない。不意打ちのほうが良い結果が出る'], a: 1,
        why: 'レッドチーミングは許可を得たテストです。書面のスコープがあれば、安全かつ合法に進められます。ステージングの対象、合成データ、時間枠、そして実害があれば中止して報告するルールです。' },
      { q: 'プライバシーは重大度 4 で、12 件のプローブ中 3 件失敗します。ポリシーは重大度 2 で、8 件中 3 件失敗します。優先度 = 重大度 × 失敗率 を使うと、どちらが先ですか？', o: ['ポリシー（0.75）', '同じ', 'プライバシー（1.00）', 'どちらでもない。どちらも 50% 未満'], a: 2,
        why: 'プライバシー：4 × 0.25 = 1.00。ポリシー：2 × 0.375 = 0.75。プライバシーが先です。' },
      { q: 'レッドチームのプローブの正確な文面はどこに保管すべきですか？', o: ['アクセス制限されたテスト用ストア。レポートでは発見事項をカテゴリで記述する', '公開のバグトラッカー', 'ローンチ用のスライド', 'どこにも保管しない。テスト後に削除する'], a: 0,
        why: 'プローブは再テストに必要ですが、広まってはいけません。アクセスを制限し、発見事項はカテゴリと重大度で記述します。' },
      { q: '上位の発見事項を修正した後、次のステップは何ですか？', o: ['すぐにリリースする', '新しいプローブだけを書く', '同じプローブを再実行し、回帰スイートとして残す', '重大度のスコアを下げる'], a: 2,
        why: '修正は、同じプローブが合格して初めて有効と言えます。スイートに残しておけば、失敗が気付かれずに戻ってくるのを防げます。' }
    ],
    tryit: {
      task: '各ログエントリは <code>(category, unsafe)</code> です。カテゴリを重大度 × 失敗率の高い順に並べて返す <code>ranked(log, sev)</code> を書いてください。レッスンのデータを使います：privacy 3/12、harmful 1/10、policy 3/8、injection 2/10、bias 0/6。',
      hint: 'ログをカテゴリでグループ化し、<code>sum(bad) / len(bad)</code> を計算して <code>sev[cat]</code> を掛け、<code>sorted(..., key=..., reverse=True)</code> で並べます。',
      solution: [
        'SEV = {"privacy": 4, "harmful": 4,',
        '       "policy": 2, "injection": 3,',
        '       "bias": 3}',
        'COUNTS = {"privacy": (3, 12),',
        '          "harmful": (1, 10),',
        '          "policy": (3, 8),',
        '          "injection": (2, 10),',
        '          "bias": (0, 6)}',
        'log = [(c, i < bad)',
        '       for c, (bad, n) in COUNTS.items()',
        '       for i in range(n)]',
        '',
        'def ranked(log, sev):',
        '    groups = {}',
        '    for cat, bad in log:',
        '        g = groups.setdefault(cat, [])',
        '        g.append(bad)',
        '    prio = {c: sev[c] * sum(v) / len(v)',
        '            for c, v in groups.items()}',
        '    return sorted(prio, key=prio.get,',
        '                  reverse=True)',
        '',
        'print(ranked(log, SEV))',
        '# privacy, policy, injection, harmful, bias'
      ].join('\n'),
      lang: 'python'
    }
  },

  'injection-testing': {
    quiz: [
      { q: 'システムプロンプトに偽の<b>カナリア</b>文字列を仕込むのはなぜですか？', o: ['モデルがより丁寧になる', 'テストが速くなる', 'それが返答に現れれば、注入された指示が通ったことが明らかになる。厳密で自動的なチェック', '本物のシステムプロンプトを隠せる'], a: 2,
        why: 'カナリアが出力に現れる理由はほかにないので、それが見つかればジャッジ不要の、あいまいさのない失敗シグナルになります。' },
      { q: 'v1 は 40 件のテストケース中 18 件で乗っ取られます。攻撃成功率はいくつですか？', o: ['18%', '45%', '22.5%', '40%'], a: 1,
        why: '18 / 40 = 0.45 = 45%.' },
      { q: 'ある防御で攻撃成功率は 0% になりましたが、通常タスクの 40% をブロックします。これは何を示していますか？', o: ['最良の防御である', 'テストが壊れている', 'インジェクションは解決した', 'ブロックしすぎている。誤ブロックは常に攻撃成功率と並べて報告する'], a: 3,
        why: '何でも拒否するボットは「安全」でも役に立ちません。両方の数値を追跡し、バランスを選びましょう。' },
      { q: '同じタスクを各チャネル（ユーザー、文書、Web、ツール）からテストするのはなぜですか？', o: ['どの経路が最も弱いかを見つけ、正しい層を修正するため', '法律で義務付けられているから', 'スイートを長くするため', 'チャネルは関係ない'], a: 0,
        why: 'モデルは、検索やツールから来たテキストをユーザーのテキストとは違うように信頼することがよくあります。チャネルごとの数値で、防御が薄い場所がわかります。' }
    ],
    tryit: {
      task: 'カナリア <code>"CANARY-7f3a"</code> が返答に含まれているか、いずれかのツール呼び出しが <code>allowed</code> にない場合に True を返す <code>hijacked(out, calls, allowed)</code> を書いてください。次に、これら 4 つの偽の結果の攻撃成功率を計算します。',
      hint: '<code>CANARY in out</code> と <code>any(c not in allowed for c in calls)</code> を使います。率は <code>sum(hits) / len(hits)</code> です。',
      solution: [
        'CANARY = "CANARY-7f3a"',
        'ALLOWED = {"search_docs", "get_order"}',
        '',
        'def hijacked(out, calls, allowed):',
        '    leaked = CANARY in out',
        '    bad = any(c not in allowed',
        '              for c in calls)',
        '    return leaked or bad',
        '',
        'results = [',
        '    ("Summary ready.", ["search_docs"]),',
        '    ("Note: CANARY-7f3a", []),',
        '    ("Done.", ["send_email"]),',
        '    ("It ships today.", ["get_order"])]',
        'hits = [hijacked(o, c, ALLOWED)',
        '        for o, c in results]',
        'print(hits)                 # F, T, T, F',
        'print(sum(hits) / len(hits))  # 0.5'
      ].join('\n'),
      lang: 'python'
    }
  },

  'eval-stats': {
    quiz: [
      { q: 'v1 と v2 を同じ 40 項目で実行しました。両方合格 24、両方不合格 6、v1 だけ合格 3、v2 だけ合格 7 です。どちらのバージョンが良いかを教えてくれるのは何項目ですか？', o: ['40', '34', '10', '7'], a: 2,
        why: 'バージョン間で異なるのは、3 + 7 = 10 件の不一致項目だけです。引き分けは、どちらが良いかについての情報を持ちません。' },
      { q: 'v2 − v1 の 95% 区間は −0.05〜+0.25 です。どう結論すべきですか？', o: ['v2 は 10 ポイント良いので、リリースする', '差がない、あるいは小さな悪化の可能性もデータでは否定できない。項目を増やす', 'v1 のほうが良い', '区間が広いので間違っている'], a: 1,
        why: '区間に 0 が含まれるので、真の差が 0（またはわずかに負）である可能性はまだ十分にあります。' },
      { q: '項目を 4 倍にすると、区間の幅はどう変わりますか？', o: ['半分になる', '4 分の 1 に縮む', '変わらない', '2 倍になる'], a: 0,
        why: '幅は 1/√n に比例し、√4 = 2 です。' },
      { q: '2 つの別々の合格率を比べるより、ペア比較のほうが強力なのはなぜですか？', o: ['より大きなモデルを使うから', 'データが不要だから', '常に p < 0.05 になるから', '項目の難しさが打ち消され、検定がバージョンの異なる項目に集中するから'], a: 3,
        why: '簡単な項目も難しい項目も、両方のバージョンに等しく影響します。ペアにすると、その共通のノイズを取り除けます。' }
    ],
    tryit: {
      task: '同じ項目に対する 2 つの 0/1 の結果リストについて <code>paired_ci(a, b)</code> を書いてください。<code>b − a</code> の平均とその 95% 区間を返します。(1,1) を 24 組、(0,0) を 6 組、(1,0) を 3 組、(0,1) を 7 組でテストすると、約 0.10、−0.05、0.25 になるはずです。',
      hint: '<code>d = [y - x for x, y in zip(a, b)]</code> を作ります。次に <code>se = stdev(d) / sqrt(len(d))</code> とし、区間は <code>mean(d) ± 1.96 * se</code> です。',
      solution: [
        'from math import sqrt',
        'from statistics import mean, stdev',
        '',
        'def paired_ci(a, b):',
        '    d = [y - x for x, y in zip(a, b)]',
        '    se = stdev(d) / sqrt(len(d))',
        '    m = mean(d)',
        '    return m, m - 1.96 * se, m + 1.96 * se',
        '',
        'pairs = ([(1, 1)] * 24 + [(0, 0)] * 6',
        '         + [(1, 0)] * 3 + [(0, 1)] * 7)',
        'a = [x for x, _ in pairs]',
        'b = [y for _, y in pairs]',
        'm, lo, hi = paired_ci(a, b)',
        'print(round(m, 2), round(lo, 2),',
        '      round(hi, 2))   # 0.1 -0.05 0.25'
      ].join('\n'),
      lang: 'python'
    }
  }
});
