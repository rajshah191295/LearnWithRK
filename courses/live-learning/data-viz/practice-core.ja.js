/* Data Visualization track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons in core.js. All companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'chart-from-question': {
    quiz: [
      { q: 'マネージャーの質問：「渋谷の1日あたり杯数は週ごとに伸びている？」 最も適したグラフは？', o: ['円グラフ', 'x軸に週を取った折れ線グラフ', 'ヒストグラム', '散布図'], a: 1,
        why: '推移の問いです：1つのものが時間とともに変化します。時間は左から右へ、線が週を順に結びます。' },
      { q: 'お客様100人が注文を待った時間を示したいです。ばらつきが分かるグラフは？', o: ['待ち時間のヒストグラム', '到着順に待ち時間を並べた折れ線グラフ', '待ち時間の円グラフ', '平均を示す1本の棒'], a: 0,
        why: '分布の問いにはヒストグラム（または箱ひげ図やドットストリップ）が必要です。多くの値がどこにあり、裾がどれだけ長いかが分かります。' },
      { q: 'ABC順に並べた5つの店舗を線で結ぶと、なぜ誤解を招くのですか？', o: ['線は400を超える数を示せないから', '店舗は必ず円グラフにすべきだから', '店舗間の傾きが推移を示唆するが、店舗には順序がないから', '線には少なくとも12点が必要だから'], a: 2,
        why: '線は「1つのものが順に変化する」ことを表します。別々のカテゴリーには順序がないので、その間の傾きに意味はありません。棒を使います。' },
      { q: '読み手は5店舗の正確な1日あたり杯数を計画に書き写す必要があります。何を渡しますか？', o: ['散布図', '3Dの棒グラフ', 'ドーナツグラフ', '小さな表'], a: 3,
        why: '正確な値を引く作業で、見るべきパターンがないなら、小さな表がどんなグラフにも勝ります。' }
    ],
    tryit: {
      task: '次の問いの種類に対してグラフの種類を返す <code>pick_chart(question)</code> を書いてください：<b>compare</b>、<b>trend</b>、<b>distribution</b>、<b>relationship</b>、<b>part_to_whole</b>、それ以外は <code>"table"</code>。3つの問いで試します。',
      hint: '問いの種類からグラフ名への辞書と、フォールバックには <code>dict.get(key, "table")</code>。',
      solution: [
        'CHART = {"compare": "bar (sorted)", "trend": "line",',
        '         "distribution": "histogram", "relationship": "scatter",',
        '         "part_to_whole": "100% stacked bar"}',
        'def pick_chart(question_type):',
        '    return CHART.get(question_type, "table")',
        'print(pick_chart("trend"))          # line',
        'print(pick_chart("relationship"))   # scatter',
        'print(pick_chart("exact lookup"))   # table'
      ].join('\n'),
      lang: 'python'
    }
  },

  'position-beats-angle': {
    quiz: [
      { q: '人が最も正確に判断できる視覚チャネルはどれですか？', o: ['円の面積', '色の濃淡', '共通の目盛り上の位置', '扇形の角度'], a: 2,
        why: 'Cleveland & McGillの実験では、共通の目盛りに沿った位置が最も正確に読み取られ、角度、面積、濃淡はそれより劣りました。' },
      { q: 'バブルチャートで面積 ∝ 値とします。唐揚げは23、そばは17です。唐揚げの半径はどれだけ大きいですか？', o: ['約16%', '約35%', 'ちょうど6単位', '約83%'], a: 0,
        why: '半径 ∝ √値：√23 ÷ √17 ≈ 1.16。値は35%大きいのに半径は16%だけなので、読み手は差を小さく見積もります。' },
      { q: '円グラフを使ってよいのはどんなときですか？', o: ['決してない', '差のはっきりした2〜3個の部分で、「全体の一部」がメッセージのとき', 'カテゴリーが6つより多いときはいつでも', '値を正確に順位付けする必要があるとき'], a: 1,
        why: '70/30の分割なら円グラフで十分読めます。似た扇形が多いと読めません。角度は正確に判断されにくいからです。' },
      { q: '5つの製品の棒グラフで順位を読みやすくするのに、最も効果的な1つの変更は？', o: ['3Dの奥行きを加える', '棒ごとに違う色を使う', 'ラベルを回転させる', '棒を値の順に並べ替える'], a: 3,
        why: '並べ替えた棒なら順位付けが一目で済みます。順番が上から下へ読めます。' }
    ],
    tryit: {
      task: '弁当の売上構成 <code>{"Karaage": 23, "Salmon": 21, "Curry": 20, "Tofu": 19, "Soba": 17}</code> から、各扇形の角度（値 × 3.6）を表示し、次に1ポイントにつき <code>#</code> を1つ使った<b>並べ替えたテキストの棒グラフ</b>を表示して、2つの表し方を比べてください。',
      hint: '<code>sorted(share.items(), key=lambda kv: -kv[1])</code> で並べ替え、<code>name.ljust(8) + "#" * value</code> を表示します。',
      solution: [
        'share = {"Karaage": 23, "Salmon": 21, "Curry": 20, "Tofu": 19, "Soba": 17}',
        'for k, v in share.items():',
        '    print(k, round(v * 3.6, 1), "degrees")',
        'for k, v in sorted(share.items(), key=lambda kv: -kv[1]):',
        '    print(k.ljust(8), "#" * v, v)',
        '# the bars make 23 vs 21 visible; 82.8 vs 75.6 degrees is hard to see'
      ].join('\n'),
      lang: 'python'
    }
  },

  'honest-axes': {
    quiz: [
      { q: '棒グラフの軸が100から始まっています。大阪は102、名古屋は108です。名古屋の棒は大阪の何倍の高さですか？', o: ['1.06倍', '2倍', '4倍', '8倍'], a: 2,
        why: '100より上の部分だけが描かれます：2対8単位なので、5.9%の差なのに名古屋の棒は4倍の高さに見えます。' },
      { q: '嘘の係数とは何ですか？', o: ['図で示した効果 ÷ データの効果', '間違ったラベルの数', '軸のうち切り取られた割合', '平均と中央値の差'], a: 0,
        why: 'タフトの嘘の係数は、絵の中の効果の大きさとデータの中の大きさを比べます。1に近ければ正直です。' },
      { q: 'ラベルがあれば、拡大したy軸（ゼロから始まらない）を使ってよいのはどのグラフですか？', o: ['棒グラフ', '積み上げ面グラフ', '折れ線グラフ', '100%積み上げ棒'], a: 2,
        why: '折れ線グラフでは長さではなく位置が値を表すので、ラベル付きの拡大軸で問題ありません。棒や面は値を長さや面積で表します。' },
      { q: '2軸グラフの最も安全な代わりは何ですか？', o: ['3Dグラフ', '2つのそろえたパネル、または両方の系列を100に指数化', '系列ごとの円グラフ', '軸ラベルを消す'], a: 1,
        why: '2つのy軸では、作り手が線の交わる場所を選べます。別々のパネルや共通の指数なら、その自由がなくなります。' }
    ],
    tryit: {
      task: '<code>axis_min</code> から始まる軸に描いた2つの棒の値について <code>lie_factor(a, b, axis_min)</code> を書いてください。大阪102と名古屋108で、軸の最小値100と0の場合を試します。',
      hint: '示された効果 = (b − min) ÷ (a − min) − 1。実際の効果 = b ÷ a − 1。嘘の係数 = 示された効果 ÷ 実際の効果。',
      solution: [
        'def lie_factor(a, b, axis_min):',
        '    shown = (b - axis_min) / (a - axis_min) - 1',
        '    real = b / a - 1',
        '    return shown / real',
        'print(round(lie_factor(102, 108, 100), 1))  # 51.0',
        'print(round(lie_factor(102, 108, 0), 1))    # 1.0: honest'
      ].join('\n'),
      lang: 'python'
    }
  }
});
