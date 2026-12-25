/* Growth & Product Analytics track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ga-cohort-table': {
    quiz: [
      { q: 'コホート表で 1 つの列を縦に読むと何がわかる？', o: ['1 つのコホートの推移', '同じ経過時点の違うコホート', '1 つの暦の週', 'ユーザーの総数'], a: 1,
        why: '列は経過時点（例：1 週目）を固定してコホートを比べます。新しいユーザーにとってプロダクトがよくなったかが見えます。' },
      { q: '1 週目の継続率は 160/400、225/500、216/450。加重平均は？', o: ['44.3%', '45.0%', '48.0%', '44.5%'], a: 3,
        why: '(160 + 225 + 216) ÷ (400 + 500 + 450) = 601 ÷ 1,350 = 44.5%。44.3% は 3 つの割合の単純平均です。' },
      { q: 'ある暦の週に、全ユーザーに障害が起きました。表のどこに現れる？', o: ['対角線に沿って', '1 つの行に', '0 週目だけに', 'どこにも現れない'], a: 0,
        why: 'その週、各コホートは違う経過時点にいるので、へこみは行と列をまたいで対角線上に並びます。' },
      { q: 'W4 は 0 週目の 100% だけです。何と結論すべき？', o: ['W4 の継続率は完璧', 'W4 が最高のコホート', 'W4 を判断するにはまだ早い', '表が壊れている'], a: 2,
        why: '0 週目は定義上 100% です。若いコホートが何かを語るには、もっと多くの週のデータが必要です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 3 つの月次コホート M1 [1000, 380, 300]、M2 [1200, 480]、M3 [900] からコホート表を作ってください。各行を割合で出力し、加重した 1 か月目の継続率も出します。',
      hint: '各セルをその行の最初の値で割ります。加重平均は、割る前に人数を合計します。',
      solution: 'COHORTS = {"M1": [1000, 380, 300], "M2": [1200, 480], "M3": [900]}\nfor name, row in COHORTS.items():\n    print(name, [f"{n / row[0]:.0%}" for n in row])\n# M1 100% 38% 30% | M2 100% 40% | M3 100%\nold = [r for r in COHORTS.values() if len(r) > 1]\nprint(f"{sum(r[1] for r in old) / sum(r[0] for r in old):.1%}")   # 39.1%',
      lang: 'python'
    }
  },
  'ga-funnel-sql': {
    quiz: [
      { q: '単純なクエリは 5 → 4 → 2、7 日間の順序ありファネルは 5 → 3 → 1。単純な方が高いのはなぜ？', o: ['ユーザーではなくイベントを数えるから', 'ステップの順番とタイミングを無視するから', '期間が長いから', '登録を二重に数えるから'], a: 1,
        why: '単純な版は、各イベントを一度でもした人を全員数えます。u5（12 日目の旅行）と u4（旅行前の招待）が数を水増しします。' },
      { q: 'u5 は 2 日目に登録し、12 日目に旅行を作成しました。登録から 7 日間の期間なら、この旅行は数える？', o: ['いいえ。期間は 9 日目の前に閉じている', 'はい。どの旅行も数える', 'はい。12 日目 < 14 だから', 'u5 が友だちも招待した場合だけ'], a: 0,
        why: '期間は [2 日目, 9 日目) です。12 日目は期間外なので、u5 はステップ 1 で止まります。' },
      { q: 'クエリがイベントに COUNT(*) ではなく COUNT(DISTINCT user_id) を使うのはなぜ？', o: ['速いから', 'COUNT(*) は正しい SQL ではないから', 'ファネルは人を数え、1 人がイベントを何度も送ることがあるから', 'DISTINCT が null を除くから'], a: 2,
        why: '旅行を 3 件作ったユーザーも、旅行ステップでは 1 回だけ数える必要があります。ファネルは人が前に進むことを表します。' },
      { q: '順序ありファネルで各 CTE（s、t、i）の役割は？', o: ['イベントを並べ替える', '重複だけを取り除く', 'インデックスを作る', 'それぞれが 1 つのステップで、前のステップを通ったユーザーだけを残す'], a: 3,
        why: 's は登録を見つけ、t は s と結合して期間内の旅行を残し、i は t と結合して旅行後の招待を残します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 登録日ごとに、登録したユーザー数と、そのうち登録から 3 日以内に旅行を作成した人数を数えるクエリを書いてください。テーブル：events(user_id, event, ts)。',
      hint: '最初の登録の CTE から始め、期間内の旅行を LEFT JOIN し、登録日で GROUP BY します。',
      solution: "WITH s AS (\n  SELECT user_id, MIN(ts) AS t1 FROM events\n  WHERE event = 'signed_up' GROUP BY user_id\n), t AS (\n  SELECT DISTINCT s.user_id FROM s\n  JOIN events e ON e.user_id = s.user_id\n  WHERE e.event = 'trip_created'\n    AND e.ts >= s.t1 AND e.ts < s.t1 + INTERVAL '3 days'\n)\nSELECT CAST(s.t1 AS DATE) AS signup_day,\n       COUNT(*) AS signed_up,\n       COUNT(t.user_id) AS trip_in_3_days\nFROM s LEFT JOIN t ON t.user_id = s.user_id\nGROUP BY CAST(s.t1 AS DATE)\nORDER BY signup_day;",
      lang: 'sql'
    }
  },
  'ga-activation': {
    quiz: [
      { q: 'しきい値「招待 1 件以上」には 40% のユーザーが届きます。その人たちとそれ以外の 4 週目継続率の比較は？', o: ['62% 対 24%', '50% 対 15%', '56% 対 15%', '66% 対 29%'], a: 2,
        why: '招待した 800 人中 449 人が残り（56%）、しなかった 1,200 人中 180 人が残ります（15%）。' },
      { q: 'その人たちは 66% 残るのに、「招待 3 件以上」を選ばないのはなぜ？', o: ['届くのが 7.5% だけで、差も小さいから', '66% は高すぎて現実的でないから', '早く起きすぎるから', '追跡しにくいから'], a: 0,
        why: 'よいアクティベーションのしきい値は、多くの人が届き、残る人をはっきり分ける必要があります。3 件以上はどちらも満たしません。' },
      { q: '友だちを招待したユーザーはよく残ります。正しい次の一歩は？', o: ['アプリを使う前に全員に招待を強制する', '新規ユーザーの半分に招待を促す実験を行う', '証明された因果として報告する', 'ほかの行動の追跡をやめる'], a: 1,
        why: '招待する人は、単にやる気が高いだけかもしれません。招待を促すことで継続がよくなるかは、ランダム化したテストでしかわかりません。' },
      { q: 'よいアクティベーション指標の性質で「ない」ものはどれ？', o: ['ユーザーの利用の早い段階で起きる', '残る人と離れる人を分ける', '多くのユーザーが届く', '届く人数に関係なく、継続率が最も高い行動である'], a: 3,
        why: '継続率の高さだけだと、もともと忠実なごく小さなグループを指すことがあります。届く人数とタイミングも、分ける力と同じくらい大切です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> メモアプリは新規ユーザーを 1 週目に作ったメモ数で分けます：0 件（3,000 人、残り 300）、1〜2 件（1,500、450）、3〜5 件（1,000、450）、6 件以上（500、300）。しきい値「1+」「3+」「6+」について、届いた割合、届いた人の継続率、届かない人の継続率を出力してください。',
      hint: 'グループを順に並べ、しきい値の位置で届いた人と届かない人のリストに分けます。',
      solution: 'B = [(3000, 300), (1500, 450), (1000, 450), (500, 300)]\ntotal = sum(n for n, _ in B)\nfor k, name in [(1, "1+"), (2, "3+"), (3, "6+")]:\n    hit, miss = B[k:], B[:k]\n    reach = sum(n for n, _ in hit) / total\n    rh = sum(r for _, r in hit) / sum(n for n, _ in hit)\n    rm = sum(r for _, r in miss) / sum(n for n, _ in miss)\n    print(name, f"{reach:.0%} {rh:.0%} {rm:.0%}")\n# 1+ 50% 40% 10% | 3+ 25% 50% 17% | 6+ 8% 60% 22%',
      lang: 'python'
    }
  },
  'ga-tracking-plan': {
    quiz: [
      { q: 'プランでは trip_created なのに、「TripCreated」という名前のイベントが届きました。パイプラインはどうすべき？', o: ['新しいイベントとして受け入れる', '黙ってずっと名前を変える', '却下して送ったチームに報告する', 'app_opened にまとめる'], a: 2,
        why: '受け入れると 1 つの行動が 2 つの名前に分かれます。却下して報告すれば、アプリが元から直ります。' },
      { q: 'モバイルの再送で、同じイベント ID e3 が 2 回届きました。どうなる？', o: ['2 つ目は重複として捨てられる', '両方とも数える', '両方とも却下される', 'イベントの名前が変わる'], a: 0,
        why: '一意なイベント ID で重複を除けば、再送で数が水増しされません。' },
      { q: 'あるイベントは 3 月 1 日 16:30 UTC に起きました。日本のチームにとっては何日？', o: ['2 月 28 日', '3 月 1 日', '3 月 3 日', '3 月 2 日'], a: 3,
        why: '日本標準時は UTC+9 で夏時間がないので、16:30 UTC は翌日 3 月 2 日の 01:30 です。' },
      { q: 'イベントに入れるべきでないプロパティはどれ？', o: ['trip_id', 'ユーザーのメールアドレス', 'app_version', 'city'], a: 1,
        why: '分析イベントに個人データは入れず、内部 ID を使います。日本では個人情報保護法（APPI）が個人情報を規律します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>signed_up</code> には {method}、<code>plan_upgraded</code> には {plan, price} が必要なプランの検証器を書いてください。4 つのイベント（正しいもの 1、不明な名前 1、price のないもの 1、ID 重複 1）を入れ、受理した ID と却下理由を出力します。',
      hint: 'まず重複、次に名前、最後に集合の差で欠けたプロパティを確認します。',
      solution: 'PLAN = {"signed_up": {"method"}, "plan_upgraded": {"plan", "price"}}\nIN = [("a1", "signed_up", {"method": "email"}),\n      ("a2", "SignUp", {"method": "line"}),\n      ("a3", "plan_upgraded", {"plan": "premium"}),\n      ("a1", "signed_up", {"method": "email"})]\nseen, ok, bad = set(), [], []\nfor eid, name, props in IN:\n    if eid in seen:\n        continue\n    seen.add(eid)\n    if name not in PLAN:\n        bad.append((eid, "unknown"))\n    elif PLAN[name] - props.keys():\n        bad.append((eid, "missing " + ", ".join(sorted(PLAN[name] - props.keys()))))\n    else:\n        ok.append(eid)\nprint(ok, bad)   # [\'a1\'] [(\'a2\', \'unknown\'), (\'a3\', \'missing price\')]',
      lang: 'python'
    }
  }
});
