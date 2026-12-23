/* DevOps track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'do-incident-response': {
    quiz: [
      {
        q: '09:24 に、根本原因が誰にも分からないうちにチームは v2.7 にロールバックします。それが正しいのはなぜですか？',
        o: [
          'ロールバックは無料なので、アラートのたびに行うべきだから',
          'まずサービスを戻せば顧客への影響が止まり、原因はその後で探せるから',
          '根本原因は古いバージョンでしか見つけられないから',
          'リリースをロールバックするまでポストモーテムを始められないから'
        ],
        a: 1,
        why: '影響が続く 1 分ごとに checkout の失敗が増えます。ロールバックは約 4 分で効きましたが、デバッグには 1 時間かかったかもしれません。まず緩和し、それから落ち着いて調査します。'
      },
      {
        q: '<b>インシデントリード</b>（レッスンでは Mina）の主な役目は何ですか？',
        o: [
          'リードが最も上級のエンジニアなので、修正を打ち込む',
          'インシデントの最中にポストモーテムを書く',
          '調整する：役割を明確に保ち、ロールバックなどの対応を決め、タイムラインを記録する',
          '顧客からのメールに返信する'
        ],
        a: 2,
        why: 'リードは調整して判断します。Theo が実作業を行い、Ravi がコミュニケーションを担当するので、誰も 2 つの仕事を同時にしません。'
      },
      {
        q: 'アラートは 09:12 に発火し、09:16 に応答、09:28 に緩和、09:52 に解決しました。アラートから測った <b>MTTR</b> はどれですか？',
        o: ['4 分', '16 分', '36 分', '40 分'],
        a: 3,
        why: 'MTTR はアラートから解決までです：09:52 − 09:12 = 40 分。4 分は MTTA（応答まで）、16 分は緩和までの時間です。'
      },
      {
        q: '<b>ブレームレス</b>な文化に最も合うポストモーテムのアクションアイテムはどれですか？',
        o: [
          '今後は Theo がすべてのリリースを二重チェックする',
          'カナリアの段階を追加し、不良リリースが残りに届く前に 5% のトラフィックにしか届かないようにする',
          'v2.8 を書いた開発者がチームに謝罪する',
          '月曜日のリリースをやめる'
        ],
        a: 1,
        why: 'ブレームレスとは、ミスを通してしまったシステムを直すことです。カナリアなら誰が書いたかに関係なく次の不良リリースを捕まえます。1 人に「もっと気をつけて」と求めても何も直りません。'
      }
    ],
    tryit: {
      task: '<code>alert_minute(rates, threshold, for_minutes)</code> を書いてください：エラー率が <code>for_minutes</code> 分連続で <code>threshold</code> を<b>超えた</b>最初の分のインデックスを返し、なければ <code>None</code> を返します。次に、1 分あたり <code>rpm</code> 件のリクエストがあるとして、分 <code>start</code> から <code>end</code> の手前までの失敗リクエストを合計する <code>failed(rates, start, end, rpm)</code> を書きます。レッスンのデータでテストします：アラートは 12 分目に発火するはずです。',
      hint: '<code>for_minutes - 1</code> から分をループし、直近 <code>for_minutes</code> 個の値を <code>all(...)</code> で確認します。1 分あたりの失敗リクエストは <code>rate / 100 * rpm</code> です。',
      solution: [
        'def alert_minute(rates, threshold, for_minutes):',
        '    for m in range(for_minutes - 1, len(rates)):',
        '        window = rates[m - for_minutes + 1:m + 1]',
        '        if all(r > threshold for r in window):',
        '            return m',
        '    return None',
        '',
        'def failed(rates, start, end, rpm):',
        '    return round(sum(r / 100 * rpm for r in rates[start:end]))',
        '',
        'rates = [0.3] * 6 + [0.9, 1.9, 3.4, 4.8, 5.6, 6.1, 5.9, 6.3,',
        '                     6.0, 5.8, 6.2, 6.0, 6.1, 5.9, 6.0, 6.2,',
        '                     5.8, 6.0, 6.1, 4.0, 1.8, 0.7, 0.3]',
        'print(alert_minute(rates, 2.0, 5))   # 12  -> 09:12',
        'print(failed(rates, 5, 28, 300))     # 323 failed checkouts'
      ].join('\n'),
      lang: 'python'
    }
  },

  'do-faster-pipeline': {
    quiz: [
      {
        q: 'レッスンでは、何かを変える前にすべてのステップを<b>測定</b>します。なぜですか？',
        o: [
          '測定するだけでパイプラインが速くなるから',
          '時間の大半を占める少数のステップを見つけ、効果のあるところに労力を注ぐため',
          'CI ツールがそれを必須にしているから',
          'どのテストを削除するかを決めるため'
        ],
        a: 1,
        why: 'テスト（47%）とインストール（26%）で 34 分の 4 分の 3 を占めていました。lint を 2 倍速くしても、節約できるのは 2 分未満です。'
      },
      {
        q: 'npm キャッシュのキーはロックファイルのハッシュです。開発者が新しいパッケージを追加します。次の実行では何が起きますか？',
        o: [
          '古いキャッシュが使われ、新しいパッケージが欠ける',
          '誰かが手作業でキャッシュを消すまでパイプラインが失敗する',
          'キーが変わるのでキャッシュミスになる：一度だけ完全なインストールが走り、新しいキャッシュが保存される',
          'キャッシュはロックファイルを無視するので何も変わらない'
        ],
        a: 2,
        why: 'ロックファイルに基づくキーは、依存関係が変わったときにだけ変わります。その 1 回の実行は遅くなります（レッスンでは 21 分）が、以降の実行は新しいキャッシュにヒットします。'
      },
      {
        q: '変更後：lint は 5 分、各テストシャードは 6 分、build（7 分）は両方を <code>needs</code> に指定しています。経過時間はどれですか？',
        o: ['11 分', '13 分', '18 分', '36 分'],
        a: 1,
        why: 'lint とシャードは並列で動くので、遅いほうが効きます：max(5, 6) = 6。次に build が 7 分加わります：6 + 7 = 13 分。36 はランナー分数の合計です。'
      },
      {
        q: 'プッシュごとのランナー分数が 34 から 36 に<b>増えました</b>。なぜですか？',
        o: [
          'シャーディングで各テストが遅くなるから',
          'キャッシュのダウンロードに毎回余分な時間がかかるから',
          '6 つの並列ジョブがそれぞれ 2 分のセットアップ（チェックアウト + インストール）を負担するから',
          'build のステップが 2 回実行されるから'
        ],
        a: 2,
        why: '1 つのジョブならセットアップは 1 回、6 つのジョブなら 6 回です。1 日 80 ランナー分のコストがかかりますが、人の待ち時間を 14 時間減らせるので、それだけの価値があります。'
      }
    ],
    tryit: {
      task: '<code>wall_time(jobs)</code> を書いてください。<code>jobs</code> はジョブ名を <code>(minutes, [names it needs])</code>（分数と、必要とするジョブ名のリスト）に対応付けます。ジョブは必要なジョブがすべて終わると開始します。最後のジョブが終わる時刻（<b>クリティカルパス</b>）を返します。レッスンのジョブでテストします：lint 5、6 分のテストシャード 4 つ、それらすべてを必要とする build 7。答えは 13 になるはずです。',
      hint: 'ジョブの終了時刻は、自分の分数に、必要とするジョブの終了時刻の最大値（なければ 0）を足したものです。キャッシュ付きの小さな再帰関数でうまくいきます。',
      solution: [
        'from functools import lru_cache',
        '',
        'def wall_time(jobs):',
        '    @lru_cache(maxsize=None)',
        '    def finish(name):',
        '        minutes, needs = jobs[name]',
        '        return minutes + max((finish(n) for n in needs), default=0)',
        '    return max(finish(n) for n in jobs)',
        '',
        'shards = {f"test{k}": (6, ()) for k in range(1, 5)}',
        'jobs = {"lint": (5, ()), **shards,',
        '        "build": (7, ("lint",) + tuple(shards))}',
        'print(wall_time(jobs))                    # 13',
        'print(sum(m for m, _ in jobs.values()))   # 36 runner minutes'
      ].join('\n'),
      lang: 'python'
    }
  },

  'do-slo-error-budget': {
    quiz: [
      {
        q: 'SLO は 30 日間で 99.9% で、その期間に checkout は 12,000,000 件の有効なリクエストを受けます。エラーバジェットはどれだけですか？',
        o: ['1,200 件の失敗', '12,000 件の失敗', '120,000 件の失敗', '11,988,000 件の失敗'],
        a: 1,
        why: 'バジェットは (1 − 0.999) × 12,000,000 = 0.001 × 12,000,000 = 12,000 件の失敗リクエストです。'
      },
      {
        q: '直近 1 時間のエラー率は 1.44% で、<b>バーンレート</b>は 14.4 でした。これは何を意味しますか？',
        o: [
          'リクエストの 14.4% が失敗した',
          '30 日の終わりにちょうど使い切るペースの 14.4 倍の速さでバジェットを使っている',
          'この 1 時間に 14.4 件のインシデントが起きた',
          'SLO がすでに 14.4 回破られた'
        ],
        a: 1,
        why: 'バーンレート = エラー率 ÷ (1 − SLO) = 1.44% ÷ 0.1% = 14.4。このペースでは 1 時間で月間バジェットの 2% を使い、バジェット全体は 50 時間しかもちません。だから呼び出しが来ます。'
      },
      {
        q: 'checkout サービスに最適な <b>SLI</b> はどれですか？',
        o: [
          'checkout サーバーの平均 CPU 使用率',
          '週あたりのデプロイ回数',
          '成功した checkout リクエスト ÷ 有効な checkout リクエスト',
          '前回のインシデントからの経過時間'
        ],
        a: 2,
        why: 'SLI はユーザーが感じるものを測るべきです。顧客には CPU 使用率は見えません。見えるのは checkout がうまくいったかどうかです。'
      },
      {
        q: 'Day 20 でバジェットは 15% しか残っておらず、ポリシーでは 20% 未満でリスクのあるリリースを凍結します。毎回議論するより、このほうがうまくいくのはなぜですか？',
        o: [
          'バジェットが少なくなる<b>前に</b>プロダクトとエンジニアリングがルールに合意しているので、数字が決めてくれるから',
          '凍結すると来月の SLO を守りやすくなるから',
          'エンジニアは常に信頼性の作業を好むから',
          'SLA が凍結を求めているから'
        ],
        a: 0,
        why: 'ポリシーは事前に合意されていました。残りは 1,800 件の失敗で、平均的なインシデント（2,733 件）が 1 回起きれば SLO を破るので、チームはこの先の数日を機能の出荷ではなくフェイルオーバーの修正に使います。'
      }
    ],
    tryit: {
      task: '<code>budget_report(slo, valid, failures)</code> を書いてください。<code>failures</code> はこれまでの 1 日ごとの失敗リクエスト数のリストです。<code>allowed</code>、<code>spent</code>、<code>left</code>（0〜1 の割合）、<code>freeze</code>（残りが 20% 未満なら <code>True</code>）を持つ dict を返します。<code>burn_rate(error_rate, slo)</code> も書きます。レッスンの値でテストします：SLO 0.999、12,000,000 件のリクエスト、20 日間毎日 100 件の失敗に加え、6 日目、13 日目、18 日目に 2,850、3,900、1,450 件。',
      hint: 'allowed = (1 − slo) × valid。left = 1 − spent / allowed。burn_rate = error_rate / (1 − slo)。',
      solution: [
        'def budget_report(slo, valid, failures):',
        '    allowed = (1 - slo) * valid',
        '    spent = sum(failures)',
        '    left = 1 - spent / allowed',
        '    return {"allowed": round(allowed), "spent": spent,',
        '            "left": round(left, 3), "freeze": left < 0.20}',
        '',
        'def burn_rate(error_rate, slo):',
        '    return error_rate / (1 - slo)',
        '',
        'days = [100] * 20',
        'for day, n in [(6, 2850), (13, 3900), (18, 1450)]:',
        '    days[day - 1] += n',
        'print(budget_report(0.999, 12_000_000, days))',
        '# {\'allowed\': 12000, \'spent\': 10200, \'left\': 0.15, \'freeze\': True}',
        'print(round(burn_rate(0.0144, 0.999), 1))   # 14.4'
      ].join('\n'),
      lang: 'python'
    }
  },

  'do-k8s-migration': {
    quiz: [
      {
        q: 'Kumo Mart の計画で、<b>postgres</b> が VM に残るのはなぜですか？',
        o: [
          'データベースはコンテナではまったく動かないから',
          'ステートフルだから：データ、バックアップ、フェイルオーバーが難しい部分で、移すと得るものが少ないのにリスクが増える',
          'CPU の使用量が最も少ないので、移す価値がないから',
          'Kubernetes は 5 つより多くのサービスを許さないから'
        ],
        a: 1,
        why: 'ステートフルなシステムは移すリスクが最も高いものです。節約と速いデプロイはステートレスなサービスから得られるので、計画ではデータベースをそのままにします。'
      },
      {
        q: '<b>web</b> と <b>worker</b> が最初に移り、<b>payments</b> が最後なのはなぜですか？',
        o: [
          'アルファベット順にすると計画が単純になるから',
          '最も大きなサービスは常に最初に移すべきだから',
          'リスクの低いサービスから始め、重要な経路に触れる前にチームが安全なもので学べるようにするため',
          'payments が最も多くのノードを必要とするから'
        ],
        a: 2,
        why: '計画はリスクの順に並べています。web や worker でのミスは簡単に元に戻せます。payments を移す頃には、チームは移行とロールバックの手順を 4 回練習しています。'
      },
      {
        q: 'トラフィック 10% で、payments の Pod が <code>OOMKilled</code> で再起動します。最初の対応として最適なのはどれですか？',
        o: [
          'トラフィックを 0% に戻し（VM はまだ動いている）、測定したピークより上にメモリのリミットを上げる',
          'クラスターを削除してやり直す',
          '問題が早く表れるようトラフィックを 100% 移す',
          'すべての Pod のメモリリミットを外す'
        ],
        a: 0,
        why: '古い VM を動かしておけば、すぐに戻れます。Pod はピーク時に 310 Mi が必要でしたがリミットは 256 Mi だったので、実際のピーク使用量より上のリミット（512 Mi）にするのが修正です。'
      },
      {
        q: '移行には $9,000 分のエンジニアリング時間がかかり、月に $895 節約できます。元が取れるまでどれくらいかかりますか？',
        o: ['約 3 か月', '約 10 か月', '約 2 年', '元は取れない'],
        a: 1,
        why: '$9,000 ÷ 月 $895 ≈ 10.1 か月。チームが 1 年以内にまたプラットフォームを変えるつもりなら、VM に留まるのも妥当な選択です。'
      }
    ],
    tryit: {
      task: '<code>nodes_needed(cores, node_cores=4, fill=0.7, peak=1.3, min_nodes=3)</code> を書いてください：使用コア数にピークの余裕を掛け、ノードあたりの使えるコア数（<code>node_cores × fill</code>）で割り、切り上げ、<code>min_nodes</code> を下回らないようにします。次に <code>payback_months(before, after, cost)</code> を書きます。レッスンの値でテストします：使用 4.6 コア → 3 ノード、$1,680 → $785 で作業 $9,000 → 約 10 か月。',
      hint: '切り上げには <code>math.ceil</code>、最小値には <code>max()</code> を使います。回収期間 = コスト ÷ (before − after)。',
      solution: [
        'import math',
        '',
        'def nodes_needed(cores, node_cores=4, fill=0.7, peak=1.3, min_nodes=3):',
        '    usable = node_cores * fill',
        '    return max(min_nodes, math.ceil(cores * peak / usable))',
        '',
        'def payback_months(before, after, cost):',
        '    saving = before - after',
        '    return cost / saving if saving > 0 else float("inf")',
        '',
        'print(nodes_needed(4.6))                         # 3',
        'print(nodes_needed(12.0))                        # 6',
        'print(round(payback_months(1680, 785, 9000), 1)) # 10.1'
      ].join('\n'),
      lang: 'python'
    }
  }
});
