/* Cloud Cost & FinOps — practice for the real-world lessons (builder B). All figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'fo-cut-30': {
    quiz: [
      { q: '開発/テスト用のマシンは 720 時間稼働して月 $6,000 かかります。平日のスケジュールで 264 時間にします。節約額はいくらですか？', o: ['$2,200', '$3,800', '$4,500', '$6,000'], a: 1,
        why: '6,000 × (1 − 264/720) = 6,000 × 0.633 ≈ $3,800.' },
      { q: 'これらのレバーは通常どの順序で実施すべきですか？', o: ['コミット → ライトサイジング → 無駄の停止', 'ライトサイジング → コミット → 無駄の停止', '無駄の停止 → ライトサイジング → コミット', 'どの順序でも結果は同じ'], a: 2,
        why: 'コミットメントは使用量に合わせて決めます。まず無駄を取り除いてサイズを見直し、その後で小さくなった安定した基盤にコミットします。' },
      { q: 'ライトサイジング後、本番のコンピューティングは $20,000 から $15,000 に下がりました。その 80% に 30% 割引でコミットします。節約額はいくらですか？', o: ['$3,600', '$4,800', '$4,500', '$6,000'], a: 0,
        why: '15,000 × 0.8 × 0.30 = $3,600。古い $20,000 を使うと $4,800 と主張することになり、存在しない節約になります。' },
      { q: 'レバーの個別の見積もりの合計が、通常は高すぎるのはなぜですか？', o: ['クラウドは変更後に料金を上げるから', '同じコストに触れるレバーは重なり合い、それぞれが前のレバーの残りに効くから', '見積もりが税金を無視しているから', '高すぎることはない。常にぴったり足し算になる'], a: 1,
        why: '節約は残った請求額に対して積み重なります。レッスンでは個別の見積もりで $16,490 を約束しましたが、積み重ねた計画での節約は $15,290 でした。' }
    ],
    tryit: {
      task: '<code>stack(bill, levers)</code> を書いてください。各レバーは現在の請求額（dict）を受け取り、新しい請求額を返す関数です。レバーを順番に適用し、節約の合計を返します。レバーは 3 つ作ります：開発/テストのスケジュール運用（720 時間中 264 時間）、本番のライトサイジング（−25%）、本番の 80% に 30% 割引でコミット。ライトサイジングの前にコミットすると結果が変わることを示してください。',
      hint: '請求額は <code>{"prod": 20000, "dev": 6000}</code> のような dict で持ちます。レバーは <code>dict(b, prod=b["prod"] * 0.75)</code> を返します。コミットメントのレバーは prod を <code>prod * 0.8 * 0.3</code> だけ下げるので、その時点の prod を参照する必要があります。',
      solution: [
        'def stack(bill, levers):',
        '    b = dict(bill)',
        '    for lever in levers:',
        '        b = lever(b)',
        '    before = sum(bill.values())',
        '    return before - sum(b.values())',
        '',
        'def sched(b):',
        '    return dict(b, dev=b["dev"] * 264 / 720)',
        '',
        'def resize(b):',
        '    return dict(b, prod=b["prod"] * 0.75)',
        '',
        'def commit(b):',
        '    cut = b["prod"] * 0.8 * 0.30',
        '    return dict(b, prod=b["prod"] - cut)',
        '',
        'bill = {"prod": 20_000, "dev": 6_000}',
        'print(stack(bill, [sched, resize, commit]))',
        '# 12400.0  (3800 + 5000 + 3600)',
        '# 単純な合計: 3800 + 5000 + 4800 = 13600'
      ].join('\n'),
      lang: 'python'
    }
  },

  'fo-showback': {
    quiz: [
      { q: '共有クラスターのコストは $10,000 です。各チームは 400、250、300、50 CPU 時間を使いました。最初のチームの負担はいくらですか？', o: ['$2,500', '$4,000', '$400', '$3,000'], a: 1,
        why: '400 / 1,000 CPU 時間 = $10,000 の 40% = $4,000。' },
      { q: 'ショーバックとチャージバックの主な違いは何ですか？', o: ['ショーバックは税金を含む', 'チャージバックは共有コストだけが対象', 'ショーバックは各チームにコストを見せ、チャージバックはそのコストを予算に計上する', '同じものである'], a: 2,
        why: 'ショーバックは情報提供だけで、チャージバックはお金を動かします。データが信頼されるまではショーバックから始めます。' },
      { q: 'data チームのコストが 25% 増え、処理したデータも 25% 増えました。これは何を示していますか？', o: ['健全な成長：単位コストは横ばい', '無駄：コストが上がった', 'タグ付けの誤り', '予算が高すぎた'], a: 0,
        why: 'TB あたりのコストは $50 のままでした。同じ単位コストで仕事が増えたのは成長です。予算は需要に合わせるべきです。' },
      { q: '同じトラフィックなのに、search のコストが 1k クエリあたり $3.00 から $3.50 になりました。レポートはどうすべきですか？', o: ['何もしない（たった 50 セント）', 'search チームの予算をすぐに削る', '次の四半期まで伏せておく', '要因と質問を添えて search チームに知らせる'], a: 3,
        why: '需要が横ばいで単位コストが上がっているのは非効率の兆候です。データを添えて持ち主に送り、説明か修正をしてもらいます。' }
    ],
    tryit: {
      task: 'チームごとに、合計コスト（直接 + CPU 時間による共有コストの負担分）と単位コスト（合計 ÷ 需要）を返す <code>report(direct, cpu_h, shared, demand)</code> を書いてください。レッスンの 5 月のデータを使い、search のコストが 1k クエリあたり <code>3.5</code> になることを確認してください。',
      hint: '負担分 = <code>shared * cpu_h[t] / sum(cpu_h.values())</code>。チーム名をキーにした dict を使います。',
      solution: [
        'def report(direct, cpu_h, shared, demand):',
        '    total_h = sum(cpu_h.values())',
        '    out = {}',
        '    for t in direct:',
        '        cost = direct[t]',
        '        cost += shared * cpu_h[t] / total_h',
        '        out[t] = (cost, cost / demand[t])',
        '    return out',
        '',
        'direct = {"shop": 14_000, "search": 8_000,',
        '          "data": 9_500, "mobile": 3_500}',
        'cpu_h = {"shop": 400, "search": 250,',
        '         "data": 300, "mobile": 50}',
        'demand = {"shop": 100_000, "search": 3_000,',
        '          "data": 250, "mobile": 50}',
        'r = report(direct, cpu_h, 10_000, demand)',
        'print(r["search"])     # (10500.0, 3.5)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'fo-practice': {
    quiz: [
      { q: 'FinOps Foundation のフレームワークにおける FinOps のライフサイクルの 3 つのフェーズは何ですか？', o: ['Plan、Build、Run', 'Inform、Optimize、Operate', 'Tag、Cut、Report', 'Crawl、Walk、Run'], a: 1,
        why: 'Inform（可視化と配分）、Optimize（料金と使用量）、Operate（目標と習慣）。crawl / walk / run は成熟度を表すもので、フェーズではありません。' },
      { q: '持ち主のいる支出は 78% だけで、walk の目標は 80% です。この KPI のレベルはどれですか？', o: ['Crawl', '徒歩', 'ラン', '採点できない'], a: 0,
        why: 'walk の目標に届かないので、まだ crawl です。' },
      { q: '値が<b>低い</b>ほど良い KPI はどれですか？', o: ['持ち主のいる支出', 'コミットメントのカバレッジ', '予測誤差', '2 日以内に修正された異常'], a: 2,
        why: '予測と実績の差は小さいほど良い指標です。アイドルな支出も、低いほど良い KPI の 1 つです。' },
      { q: 'Inform が最も弱いフェーズです。最初の 90 日は何に重点を置くべきですか？', o: ['3 年のコミットメントの購入', 'タグ付け、持ち主、ショーバック', 'すべてのデータベースの置き換え', 'コスト削減だけを担う大きな中央チームの採用'], a: 1,
        why: '可視化が先です：見えない支出や持ち主のいない支出は、誰も最適化できません。' }
    ],
    tryit: {
      task: '<code>name: (phase, value, walk, run, higher_is_better)</code> の dict を、KPI ごとの crawl/walk/run のラベルとフェーズごとの平均レベルに変換する <code>score(kpis)</code> を書いてください。次に自分のチームの KPI を加え、最も弱いフェーズを見つけてください。',
      hint: 'KPI が目標を満たすのは <code>v &gt;= goal</code>（高いほど良い）または <code>v &lt;= goal</code>（低いほど良い）のときです。先に <code>run</code>、次に <code>walk</code> を確認します。',
      solution: [
        'NAMES = ["crawl", "walk", "run"]',
        '',
        'def meets(v, goal, up):',
        '    return v >= goal if up else v <= goal',
        '',
        'def score(kpis):',
        '    labels, phase = {}, {}',
        '    for k, t in kpis.items():',
        '        ph, v, w, r, up = t',
        '        lv = 2 if meets(v, r, up) else (',
        '            1 if meets(v, w, up) else 0)',
        '        labels[k] = NAMES[lv]',
        '        phase.setdefault(ph, []).append(lv)',
        '    avg = {p: sum(l) / len(l)',
        '           for p, l in phase.items()}',
        '    return labels, avg',
        '',
        'kpis = {',
        '  "allocated": ("Inform", .78, .80, .95, 1),',
        '  "waste": ("Optimize", .09, .10, .05, 0),',
        '}',
        'labels, avg = score(kpis)',
        'print(labels)  # allocated crawl, waste walk',
        'print(min(avg, key=avg.get))   # Inform'
      ].join('\n'),
      lang: 'python'
    }
  }
});
