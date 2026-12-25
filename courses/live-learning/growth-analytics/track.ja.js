/* Growth & Product Analytics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples; prices are example prices. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'イベントとトラッキング',
      rows: [
        ['イベント', '1 つの行動：ユーザー ID、イベント名、タイムスタンプ、プロパティ'],
        ['命名', '過去形の object_action：trip_created、friend_invited'],
        ['プロパティ', 'イベントの文脈：city、plan、platform、app_version'],
        ['トラッキングプラン', '合意した名前、必須プロパティ、型、担当者'],
        ['イベント ID', 'イベントごとに一意。重複を捨てて再送を除く'],
        ['時刻', 'UTC で保存。日本（JST）は UTC+9 で夏時間なし'],
        ['個人データ', 'ID のみ。メールや電話番号は使わない。現地の法律に従う（日本では APPI）']
      ]
    },
    {
      h: 'ファネルとコンバージョン',
      rows: [
        ['ステップ転換率', 'あるステップの人数 ÷ 1 つ前のステップの人数'],
        ['全体の転換率', '最後のステップの人数 ÷ 最初のステップの人数'],
        ['離脱', '2 つのステップの間で失ったユーザー'],
        ['順序ありファネル', '同じユーザーについて、ステップは順番どおりに起きる必要がある'],
        ['コンバージョン期間', '最初のステップから許す時間（例：7 日）'],
        ['同じ相対改善', 'どのステップでも、最後に同じ相対変化を生む']
      ]
    },
    {
      h: '継続とアクティベーション',
      rows: [
        ['コホート', '開始時期（登録週や登録月）でまとめたユーザー'],
        ['N 日目継続率', 'N 日目にアクティブだったコホートの割合'],
        ['平らになる曲線', '長く残る中心ユーザー：プロダクトマーケットフィットのサイン'],
        ['コホート表', '行 = コホートの推移 · 列 = 同じ経過時点 · 対角線 = 同じ暦の週'],
        ['加重平均', 'アクティブ数の合計 ÷ コホート人数の合計'],
        ['アクティベーション', '残りそうなユーザーを示す早い行動。テストで確かめる']
      ]
    },
    {
      h: '舵取りの指標',
      rows: [
        ['ノーススター', 'ユーザーが得る価値を表す 1 つの数字（例：週あたりの共有旅行数）'],
        ['インプット指標', 'チームが動かせる要因：リーチ × 深さ × 率'],
        ['ガードレール', '悪化させてはいけない：オプトアウト、クラッシュ、苦情'],
        ['虚栄の指標', '良く見えるが何も導かない（累計ダウンロード数）'],
        ['バイラル係数 k', '1 人あたりの招待数 × 招待の転換率。k < 1 なら合計 = 種 ÷ (1 − k)'],
        ['ICE スコア', 'インパクト × 確信度 × 容易さ。アイデアを大まかに並べる方法']
      ]
    },
    {
      h: '実験とお金',
      rows: [
        ['p 値', '本当の差がないとき、これほどの差がどれくらいの頻度で出るか'],
        ['95% 区間', 'データと矛盾しない本当の効果の範囲'],
        ['サンプルサイズ', '開始前に決める。小さな改善ほど、はるかに多くの人数が必要'],
        ['のぞき見', '最初の調子のよい日で止めると偽の勝ちが増える'],
        ['SRM', 'グループの人数が計画どおりでない：結果を信じる前にバグを探す'],
        ['LTV', '月あたり利益 ÷ 月次解約率（単純な形。解約率一定を仮定）'],
        ['CAC と回収期間', '顧客 1 人の獲得費用 · 利益がそれを回収するまでの月数'],
        ['シンプソンのパラドックス', 'どのセグメントも下がるのに合計は上がる：構成を確認する']
      ]
    }
  ],
  project: {
    title: '生イベントから作る週次グロースレポート',
    intro: '架空のアプリの生イベントログを、グロースチームが毎週月曜に読むレポートに変えます。ファネル、コホートの継続率、アクティベーションの確認、そしてインプット付きのノーススターです。スターターは標準ライブラリで再現可能なイベントログを作るので、全員が同じ数字を得られます。',
    steps: [
      '<b>スターターを実行します。</b>4 週間で約 2,000 人のユーザーと、日数付きの signed_up、trip_created、friend_invited イベントを作ります。',
      '<b>ファネルを作ります。</b>ステップごとに異なるユーザーを、順番どおりかつ登録から 7 日以内で数えます。ステップ率、全体の率、失った人数を出力します。',
      '<b>コホート表を作ります。</b>登録週でユーザーをまとめ、その後の各週に trip_created があった割合を三角形の表で出力します。',
      '<b>アクティベーションの案を 1 つ確かめます。</b>最初の 7 日間に友だちを招待したユーザーとしなかったユーザーの 3 週目継続率を比べます。',
      '<b>ノーススターを計算します。</b>週あたりの共有旅行数 = アクティブプランナー × 1 人あたりの旅行数 × 共有率。直近 2 週について計算し、どのインプットが動いたかを書きます。',
      '<b>まとめを書きます。</b>わかりやすい言葉で 5 行：何が動いたか、なぜか、注意するガードレール 1 つ、次に行う実験 1 つ、その担当者。'
    ],
    starter: '# Weekly growth report · starter (standard library only)\nimport random\nfrom collections import defaultdict\n\nrandom.seed(7)                     # same data for everyone\nEVENTS = []                        # (user, event, day 0-27)\nfor u in range(2000):\n    start = random.randrange(28)\n    EVENTS.append((u, "signed_up", start))\n    if random.random() < 0.55:\n        t = start + random.randrange(10)\n        EVENTS.append((u, "trip_created", t))\n        if random.random() < 0.35:\n            EVENTS.append((u, "friend_invited", t + random.randrange(4)))\n        for later in range(t + 7, 28, 7):    # some come back weekly\n            if random.random() < 0.45:\n                EVENTS.append((u, "trip_created", later))\nEVENTS = [e for e in EVENTS if e[2] < 28]\n\nby_user = defaultdict(list)\nfor u, name, day in EVENTS:\n    by_user[u].append((day, name))\nprint(len(EVENTS), "events from", len(by_user), "users")\n\ndef funnel(window=7):\n    """TODO: ordered funnel signed_up -> trip_created -> friend_invited."""\n    pass\n\ndef cohort_table():\n    """TODO: rows = sign-up week, columns = weeks since sign-up."""\n    pass\n\nfunnel()\ncohort_table()',
    done: [
      'ファネルは減る一方の 3 つのステップ数を、ステップ率と全体の率とともに出力する。',
      'コホート表は三角形で、どのコホートも 0 週目が 100%。',
      'アクティベーションの確認は、2 つの継続率と各グループの人数を出力する。',
      'ノーススターが、両方の週で 3 つのインプットの積に等しい。',
      'まとめに、ガードレール 1 つと、担当者付きの次の実験 1 つが書かれている。'
    ],
    stretch: [
      '日数を JST の日付に変換し、月曜始まりの暦の週でまとめる。',
      'platform プロパティを加えてプラットフォーム別のファネルを出し、シンプソンのパラドックスを探す。',
      '招待プロンプトの A/B テストをシミュレーションし、p 値と 95% 区間を計算する。',
      '同じイベントを SQLite に読み込み、順序ありファネルを CTE を使った SQL で書き直す。'
    ]
  }
};
