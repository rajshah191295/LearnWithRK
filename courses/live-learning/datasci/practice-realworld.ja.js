/* Data Science track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dsc-cohort-retention': {
    quiz: [
      { q: '継続率の三角表で、1 つの<b>行</b>は何を示しますか？', o: ['1 つの暦月のすべてのコホート', '1 つの登録コホートを月ごとに追ったもの', '1 つの年齢層のすべての顧客', 'アクティブな顧客の総数'], a: 1,
        why: '行は 1 つのコホートの経過です。列は同じ経過月数でのコホート比較、対角線は 1 つの暦月です。' },
      { q: '1 か月目の継続率は 1〜3 月が 61〜63%、4 月以降は 36〜38% です。4 月、古いコホートはいつもの率を保ちました。これは何を示していますか？', o: ['4 月のサイト全体の障害', 'ランダムなノイズ', '4 月からの登録者の変化（コホート効果）', 'ピボットテーブルのバグ'], a: 2,
        why: '全員に影響した出来事なら、4 月の対角線に沿って現れるはずです。ここでは新しい行だけが弱いので、獲得施策、つまり無料ボックスの特典を調べます。' },
      { q: '3 月は登録 400 件で、2 か月目の有料顧客は 200 人でした。4 月は登録 800 件（全員が $20 の無料ボックスを受け取った）で、2 か月目の有料顧客は 232 人でした。<b>増えた</b>有料顧客 1 人あたりのコストはいくらですか？', o: ['$20', '$40', '$69', '$500'], a: 3,
        why: '増えた有料顧客：232 − 200 = 32。コスト：800 × $20 = $16,000。$16,000 / 32 = $500。' },
      { q: 'ここで、増え続ける登録数の合計が誤解を招く成功指標なのはなぜですか？', o: ['登録数は常に二重に数えられるから', '大きな新規コホートが、各コホートに残る顧客が減っていることを隠すから', '登録数は月ごとにグループ化できないから', '継続率は古い顧客にしか関係ないから'], a: 1,
        why: '合計は、大きさも経過月数も異なるコホートを混ぜてしまいます。コホートの率なら同じ条件で比べられます。' }
    ],
    tryit: {
      task: 'dict <code>{cohort: [customers at M0, M1, ...]}</code> を受け取り、各値をそのコホートの M0 の人数で割って小数点以下 2 桁に丸めた、同じ形の dict を返す <code>retention(active)</code> を書いてください。そのあと 1 か月目の列を表示します。',
      hint: '<code>active.items()</code> をループします。各リストの最初の数値がコホートの人数です。',
      solution: [
        'def retention(active):',
        '    return {c: [round(n / a[0], 2) for n in a]',
        '            for c, a in active.items()}',
        '',
        'active = {"Jan": [400, 248, 204], "Feb": [500, 315, 260],',
        '          "Mar": [400, 244, 200], "Apr": [800, 304, 232],',
        '          "May": [700, 252]}',
        'ret = retention(active)',
        'print({c: r[1] for c, r in ret.items()})',
        '# {\'Jan\': 0.62, \'Feb\': 0.63, \'Mar\': 0.61, \'Apr\': 0.38, \'May\': 0.36}'
      ].join('\n'),
      lang: 'python'
    }
  },
  'dsc-kpi-dashboard': {
    quiz: [
      { q: 'コンバージョン率が 5.00% から 3.85% に下がりました。<b>最初に</b>確認すべきことは何ですか？', o: ['購入手続きが壊れていないか', '分子と分母を別々に（注文数とセッション数）', 'モデルを再学習すべきか', 'グラフの色'], a: 1,
        why: '注文数は実際には増えていました（250 → 308）。セッション数がそれ以上に速く増えた（5,000 → 8,000）ため、率が下がったのです。' },
      { q: 'すべてのチャネルのコンバージョン率が上がったのに、全体は下がりました。これを何と呼びますか？', o: ['構成比の変化によるシンプソンのパラドックス', '過学習', 'データリーク', '平均への回帰'], a: 0,
        why: 'コンバージョン率の低いソーシャルのトラフィックの割合が 20% から 50% になり、全体の率を引き下げました。' },
      { q: 'レッスンでは<b>レート効果</b>をどう計算しましたか？', o: ['新構成比 × 新しい率', '旧構成比 × (新しい率 − 古い率) をチャネルについて合計', '(新構成比 − 旧構成比) × 古い率', '注文数の合計 ÷ セッション数の合計'], a: 1,
        why: '「トラフィックが変わらなかったら？」に答えるものです。レート効果 + ミックス効果は、全体の変化とぴったり一致します。' },
      { q: '次の誤報を防ぐダッシュボードの変更はどれですか？', o: ['全体のコンバージョン率だけを、もっと大きく表示する', 'ダッシュボードからコンバージョン率を外す', 'チャネル別のコンバージョン率をトラフィック構成比の隣に、件数付きで表示する', '率を整数のパーセントに丸める'], a: 2,
        why: 'セグメント別の率と構成比があれば、動きがパフォーマンスによるものかトラフィックによるものかが一目でわかります。' }
    ],
    tryit: {
      task: '<code>decompose(w1, w2)</code> を書いてください。各週は dict <code>{channel: (sessions, orders)}</code> です。コンバージョン率の全体の変化、レート効果、ミックス効果を、すべてパーセントポイントで小数点以下 2 桁に丸めて返します。',
      hint: '両方の週について、各チャネルの率 <code>o / s</code> と構成比 <code>s / total sessions</code> を計算します。レート = Σ share1 × (rate2 − rate1)、ミックス = Σ (share2 − share1) × rate2。',
      solution: [
        'def decompose(w1, w2):',
        '    def stats(w):',
        '        tot = sum(s for s, o in w.values())',
        '        return {c: (s / tot, o / s) for c, (s, o) in w.items()}',
        '    a, b = stats(w1), stats(w2)',
        '    cr = lambda w: sum(o for s, o in w.values()) / sum(s for s, o in w.values())',
        '    rate = sum(a[c][0] * (b[c][1] - a[c][1]) for c in a)',
        '    mix = sum((b[c][0] - a[c][0]) * b[c][1] for c in a)',
        '    pp = lambda v: round(v * 100, 2)',
        '    return pp(cr(w2) - cr(w1)), pp(rate), pp(mix)',
        '',
        'w1 = {"search": (4000, 240), "social": (1000, 10)}',
        'w2 = {"search": (4000, 260), "social": (4000, 48)}',
        'print(decompose(w1, w2))   # (-1.15, 0.44, -1.59)'
      ].join('\n'),
      lang: 'python'
    }
  },
  'dsc-data-quality': {
    quiz: [
      { q: '何もリリースしていないのに、売上が一晩で 25% 跳ね上がりました。最初の仮定として最適なのはどれですか？', o: ['本物のビジネスの勝利なので発表する', 'データの問題かもしれないので、まず行数とキーを確認する', 'モデルの再学習が必要', '顧客がタイムゾーンを変えた'], a: 1,
        why: '突然の説明のつかない跳ね上がりは、たいていパイプラインの変更です。ビジネスを説明する前に、データが正しいことを証明しましょう。' },
      { q: '注文テーブルを住所テーブルと結合します。住所を 2 つ持つ顧客がいます。売上の合計はどうなりますか？', o: ['何も起きない。結合で合計は変わらない', '減る。行が取り除かれるから', '増える。それらの注文が住所の数だけコピーされるから', 'NaN になる'], a: 2,
        why: 'これが結合のファンアウトです。一致する住所ごとに行ができるので、注文金額が 2 回数えられます。' },
      { q: '<code>merge(..., validate="many_to_one")</code> は何をしますか？', o: ['重複行を黙って取り除く', '右側でキーが 2 回以上現れるとエラーを出す', '結果を並べ替える', '結合を速くする'], a: 1,
        why: '想定したカーディナリティを確認します。右側のテーブルに重複したキーがあれば、pandas は行を増やす代わりにエラーで止まります。' },
      { q: 'ダッシュボードが公開される<b>前に</b>このインシデントを止められたのは、どのチェックですか？', o: ['ダッシュボードが読み込まれることのチェック', '結合後の行数が注文の行数と等しく、order_id が一意であること', '列名のスペルチェック', '売上が数値であることのチェック'], a: 1,
        why: '注文 1,040 件に対して結合後 1,290 行、あるいは一意でない order_id があれば、はっきりと失敗していたはずです。' }
    ],
    tryit: {
      task: 'dict のリストに対する <code>check_join(left, right, key)</code> を書いてください。結合した行を返しますが、<code>right</code> でいずれかのキーが 2 回以上現れたら <code>ValueError</code> を出します（ファンアウトの危険）。',
      hint: '<code>collections.Counter</code> で <code>right</code> のキーを数え、キーから行への dict を作ります。',
      solution: [
        'from collections import Counter',
        '',
        'def check_join(left, right, key):',
        '    dup = [k for k, n in Counter(r[key] for r in right).items() if n > 1]',
        '    if dup:',
        '        raise ValueError(f"fan-out: {dup} appear more than once")',
        '    by_key = {r[key]: r for r in right}',
        '    return [{**l, **by_key.get(l[key], {})} for l in left]',
        '',
        'orders = [{"id": 1001, "customer": "c7", "amount": 40},',
        '          {"id": 1002, "customer": "c9", "amount": 55}]',
        'addr = [{"customer": "c7", "city": "Leeds"},',
        '        {"customer": "c9", "city": "York"},',
        '        {"customer": "c9", "city": "Hull"}]',
        'check_join(orders, addr, "customer")',
        '# ValueError: fan-out: [\'c9\'] appear more than once'
      ].join('\n'),
      lang: 'python'
    }
  },
  'dsc-presenting': {
    quiz: [
      { q: '意思決定用スライドの<b>見出し</b>はどうあるべきですか？', o: ['「Q2 コホート分析」のようなテーマ', '1 文での提言', '手法の名前', 'すべての指標のリスト'], a: 1,
        why: '結論から始めます。スライドの残りはその根拠です。' },
      { q: '聞き手の単位を使っているのはどれですか？', o: ['1 か月目の継続率が 25 ポイント低下', '2 群の比率の検定で p &lt; 0.05', '登録 +400 件だが有料顧客は +32 人のみ、1 人あたり $500', 'ピボットテーブルのセルは 21 個'], a: 2,
        why: 'リーダーは金額と顧客数で判断します。パーセントポイントや検定統計量は付録に置くものです。' },
      { q: 'スライドに「2 か月目の特典コホートは 1 つ。5 月の 1 か月目も一致」と書くのはなぜですか？', o: ['余白を埋めるため', 'アナリストの確信度と、主張を支えるものを示すため', '弱いデータを隠すため', 'グラフが間違っているため'], a: 1,
        why: '主張の裏にどれだけのデータがあるかを伝えると信頼が生まれ、何がまだ変わりうるかが聞き手に伝わります。' },
      { q: '継続率の三角表とクエリはどこに置きますか？', o: ['見出しに', 'どこにも置かず削除する', '付録に置き、尋ねる人に見せる', '依頼の中に'], a: 2,
        why: '詳細は作業の検証にはまだ重要ですが、1 つのメッセージと競合させるべきではありません。' }
    ],
    tryit: {
      task: 'レッスンのコホートの数値を使い、<code>headline</code>（増えた登録数、増えた有料顧客数、増えた有料顧客 1 人あたりのコスト）と <code>ask</code> を持つ dict を返す <code>summary(size, paid, promo, base, box_cost)</code> を書いてください。',
      hint: '増えた登録数 = size[promo] − size[base]、増えた有料顧客数 = paid[promo] − paid[base]、コスト = size[promo] × box_cost。',
      solution: [
        'def summary(size, paid, promo, base, box_cost):',
        '    extra_s = size[promo] - size[base]',
        '    extra_p = paid[promo] - paid[base]',
        '    per = size[promo] * box_cost / extra_p',
        '    return {',
        '        "headline": f"Stop the free box: +{extra_s} signups, "',
        '                    f"+{extra_p} payers, ${per:,.0f} each",',
        '        "ask": "End the promo; test a smaller offer",',
        '    }',
        '',
        'size = {"Mar": 400, "Apr": 800}',
        'paid = {"Mar": 200, "Apr": 232}   # 2 か月目の有料顧客',
        'print(summary(size, paid, "Apr", "Mar", 20)["headline"])',
        '# Stop the free box: +400 signups, +32 payers, $500 each'
      ].join('\n'),
      lang: 'python'
    }
  }
});
