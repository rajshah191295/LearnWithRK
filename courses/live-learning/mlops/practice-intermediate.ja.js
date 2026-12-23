/* MLOps track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons in intermediate.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'data-versioning': {
    quiz: [
      {
        q: 'レッスンでは、なぜ各データファイルに<b>内容のハッシュ</b>で名前を付けるのですか？',
        o: [
          'ハッシュはファイルを圧縮して容量を減らすから',
          '同じバイトは常に同じ ID になり、変更があれば新しい ID になるので、バージョンを取り違えないから',
          'ハッシュはアクセス権のない人からデータを隠すから',
          'git はファイル名を保存できないから'
        ],
        a: 1,
        why: '内容のハッシュはバイト列を正確に特定します。ストアがすでに持っているファイルを省くこともできます。'
      },
      {
        q: 'git には何が入り、データストアには何が入りますか？',
        o: [
          '大きなファイルもポインタも git に入る',
          '大きなファイルは git に、ポインタはストアに入る',
          '小さなポインタファイル（パス + ハッシュ）は git に、大きなファイルはハッシュ名でストアに入る',
          'git には何も入らず、すべてストアに入る'
        ],
        a: 2,
        why: '<code>add()</code> はファイルを <code>STORE/&lt;hash&gt;</code> にアップロードし、git にコミットされる小さな <code>.ptr</code> ファイルを書きます。'
      },
      {
        q: '1 か月目は 3 ファイルで 55 MB を保存します。2 か月目は <code>train.csv</code> だけが変わります（現在 48 MB）。保存量は合計いくつですか？',
        o: ['118 MB', '48 MB', '110 MB', '103 MB'],
        a: 3,
        why: '変わっていない 2 ファイルは同じハッシュですでに存在するので、新しい 48 MB の blob だけが追加されます：55 + 48 = 103 MB。丸ごと 2 部コピーすると 118 MB になります。'
      },
      {
        q: 'モデル m1 を学習したデータを正確に再構築するにはどうしますか？',
        o: [
          'ワークスペースにある最新のファイルを使う',
          'm1 を再学習して精度を比べる',
          '学習させた人に聞く',
          'm1 に記録されたデータバージョンとポインタが一致するコミットをチェックアウトし、その blob をハッシュでダウンロードする'
        ],
        a: 3,
        why: 'm1 は <code>data_version</code> を記録しています。コミット c1 にはそのバージョンのポインタがあり、<code>checkout()</code> がそれらの指す blob をダウンロードします。'
      }
    ],
    tryit: {
      task: '<code>files</code> がファイル名からバイト列への対応である <code>snapshot(files)</code> を書きましょう。各ファイルを、6 文字の sha256 ハッシュをキーとする dict <code>store</code> に保存し（ハッシュがすでにあれば省く）、データセット ID を返します。ID は、ソートしたファイルハッシュを連結したものの 6 文字ハッシュです。ファイルを 1 つ変えると ID が変わり、ストアは blob 1 個分しか増えないことを示しましょう。',
      hint: '<code>hashlib.sha256(data).hexdigest()[:6]</code> で短いハッシュが得られます。<code>if h not in store</code> を使って、同じ内容を 2 回保存しないようにします。',
      solution: [
        'import hashlib',
        '',
        'store = {}',
        'h6 = lambda b: hashlib.sha256(b).hexdigest()[:6]',
        '',
        'def snapshot(files):',
        '    hashes = []',
        '    for name, data in files.items():',
        '        h = h6(data)',
        '        if h not in store:',
        '            store[h] = data',
        '        hashes.append(h)',
        '    return h6("".join(sorted(hashes)).encode())',
        '',
        'd1 = snapshot({"train.csv": b"1,0\\n2,1", "holdout.csv": b"3,0"})',
        'd2 = snapshot({"train.csv": b"1,0\\n2,1\\n4,1", "holdout.csv": b"3,0"})',
        'print(d1 != d2, len(store))   # True 3'
      ].join('\n'),
      lang: 'python'
    }
  },

  'model-registry': {
    quiz: [
      {
        q: '本番が <code>model_v3.pkl</code> のようなファイルを読み込まず、<code>load("churn@champion")</code> を呼ぶのはなぜですか？',
        o: [
          'エイリアスの方がファイルより速く読み込めるから',
          'サービスを変更・再デプロイせずに、エイリアスを別のバージョンへ動かせるから',
          'ファイルはレジストリに保存できないから',
          'エイリアスがモデルの精度を上げるから'
        ],
        a: 1,
        why: '昇格はレジストリ内でポインタを 1 回動かすだけです。サービスは「champion」を指定し続け、それが指すバージョンを受け取ります。'
      },
      {
        q: 'v2 の AUC は 0.82、champion の v1 は 0.84 です。レッスンでは <code>promote(v2)</code> は何をしますか？',
        o: [
          'v2 を削除する',
          'champion エイリアスを v2 に移し、v1 をアーカイブする',
          'エラーを出す。v2 は保存されたままだが、どのエイリアスも指さない',
          'v1 を v2 のファイルで上書きする'
        ],
        a: 2,
        why: '<code>if old and new["auc"] &lt;= old["auc"]: raise ValueError</code>。バージョンは削除も編集もされないので、v2 は参照用に残ります。'
      },
      {
        q: '<b>challenger</b> エイリアスは何に使いますか？',
        o: [
          '昇格に失敗したバージョンに印を付ける',
          '最も古いバージョンに名前を付ける',
          'ステージングを候補バージョンに向け、champion になる前にチェックできるようにする',
          '本番のトラフィックをすべて最新バージョンに送る'
        ],
        a: 2,
        why: 'ステージングが <code>churn@challenger</code>（v3）を読み込んでチェックを実行し、その後で初めて v3 が champion に昇格します。'
      },
      {
        q: 'v3 の予測がどこから来たかを説明できるのは、どの記録ですか？',
        o: [
          'エイリアスの表',
          'サービスのアクセスログ',
          'AUC スコアだけ',
          'バージョンのリネージ：学習の run、データハッシュ、コードのコミット'
        ],
        a: 3,
        why: '各バージョンは run ID とデータバージョン（とコードのコミット）を保存しているので、予測をモデルを作った入力まで正確にたどれます。'
      }
    ],
    tryit: {
      task: 'レッスンのレジストリに <code>rollback(name="champion")</code> を追加しましょう。直前の昇格の前に指していたバージョンへエイリアスを戻します。エイリアスごとに履歴リストを持たせます。v1（0.84）と v3（0.87）を登録して両方を昇格させ、その後ロールバックして <code>load()</code> が再び v1 を返すことを確認します。',
      hint: '<code>promote</code> では、エイリアスを動かす前に古いバージョンを <code>history[name]</code> に追加します。<code>rollback</code> は最後の要素を pop します。',
      solution: [
        'versions, alias, history = {}, {}, {}',
        '',
        'def register(run, auc):',
        '    v = len(versions) + 1',
        '    versions[v] = {"run": run, "auc": auc}',
        '    return v',
        '',
        'def promote(v, name="champion"):',
        '    cur = alias.get(name)',
        '    if cur and versions[v]["auc"] <= versions[cur]["auc"]:',
        '        raise ValueError("not better")',
        '    if cur:',
        '        history.setdefault(name, []).append(cur)',
        '    alias[name] = v',
        '',
        'def rollback(name="champion"):',
        '    alias[name] = history[name].pop()',
        '',
        'promote(register("r-41", 0.84))',
        'promote(register("r-57", 0.87))',
        'rollback()',
        'print(alias["champion"])   # 1'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ml-testing': {
    quiz: [
      {
        q: '<b>不変性</b>のテストは何を確認しますか？',
        o: [
          '影響すべきでない変更（顧客の名前など）で予測が変わらないこと',
          'バージョン間でモデルがまったく変わらないこと',
          '精度が 0.90 を上回り続けること',
          '学習データに null がないこと'
        ],
        a: 0,
        why: 'レッスンでは同じ顧客を「Aiko」と「Ben」としてスコアリングし、2 つのスコアが等しい（0.18 と 0.18）ことを assert します。'
      },
      {
        q: '方向性のテストでは、チケット 0 件で 0.18、5 件で 0.77 です。<code>hi == 0.77</code> ではなく <code>hi &gt; lo</code> を assert するのはなぜですか？',
        o: [
          '0.77 は有効な確率ではないから',
          'pytest は浮動小数点数を比較できないから',
          '本当の期待は向きであり、厳密な値だと再学習のたびに壊れるから',
          'テストは学習の前に実行されるから'
        ],
        a: 2,
        why: '振る舞いのテストは、良いモデルならどれでも成り立つはずの性質を確認します。厳密な出力はモデルを再学習するたびに変わります。'
      },
      {
        q: '2,000 行での全体精度は 0.916 ですが、新規顧客は 200 行で 0.71 です。どうなるべきですか？',
        o: [
          'リリースする：全体精度は合格している',
          'スライスのしきい値を 0.70 に下げる',
          'ホールドアウトセットから新規顧客を除く',
          'CI が変更をブロックする。新規顧客向けにモデルを改善し、テストを再実行する'
        ],
        a: 3,
        why: 'スライスのテストは不合格です（0.71 &lt; 0.80）。基準を下げたりスライスを隠したりすると、最も苦手なグループで失敗するモデルをリリースすることになります。'
      },
      {
        q: '<code>months</code> が 0 のときに <code>spend_per_month</code> がクラッシュするのを見つけるのはどのテストですか？',
        o: [
          '精度のテスト',
          '特徴量のコードの単体テスト',
          'スライスのテスト',
          '不変性のテスト'
        ],
        a: 1,
        why: '<code>test_safe_features</code> は 0 か月で関数を呼び、ゼロ除算をせずに妥当な値を返すことを確認します。'
      }
    ],
    tryit: {
      task: '<code>slice_report(rows, threshold=0.80)</code> を書きましょう。各行は <code>(segment, correct)</code> で、<code>correct</code> は True か False です。セグメントごとの精度と、しきい値を下回るセグメントのリストを返します。レッスンに合わせた行を作ります：new 142/200、mid 540/600、loyal 1150/1200。',
      hint: 'セグメントごとの件数と正解数を 2 つの dict で数え、割り算します。',
      solution: [
        'from collections import Counter',
        '',
        'def slice_report(rows, threshold=0.80):',
        '    total, ok = Counter(), Counter()',
        '    for seg, correct in rows:',
        '        total[seg] += 1',
        '        ok[seg] += correct',
        '    acc = {s: ok[s] / total[s] for s in total}',
        '    return acc, [s for s, a in acc.items() if a < threshold]',
        '',
        'def make(seg, good, n):',
        '    return [(seg, i < good) for i in range(n)]',
        '',
        'rows = make("new", 142, 200) + make("mid", 540, 600) + make("loyal", 1150, 1200)',
        'acc, failing = slice_report(rows)',
        'print(failing)   # [\'new\']  (0.71)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'batch-vs-online': {
    quiz: [
      {
        q: 'バッチジョブは 2,000,000 人の顧客を毎秒 5,000 行でスコアリングします。どれくらいかかりますか？',
        o: ['4,000 s', '40 s', '10,000 s', '400 s'],
        a: 3,
        why: '2,000,000 / 5,000 = 400 秒で、7 分弱です。'
      },
      {
        q: '10:00 に顧客がチケットを 3 件起票し、自動支払いをオフにします。バッチの経路がまだ 0.13 を返すのはなぜですか？',
        o: [
          'モデルがチケットを無視するから',
          '参照に失敗したから',
          'スコアテーブルは 02:00 に書かれ、次の夜間実行まで更新されないから',
          'バッチのスコアは常に切り捨てられるから'
        ],
        a: 2,
        why: 'バッチのテーブルは、ジョブ実行時点の事実しか知りません。このスコアは翌日の 02:00 まで、16 時間古いままです。'
      },
      {
        q: 'オンラインの経路がリクエストあたり遅い（25 ms 対 2 ms）のはなぜですか？',
        o: [
          'リクエストごとに最新の顧客行を読み、モデルを実行するから',
          '毎回 2,000,000 人全員をスコアリングするから',
          'オンライン API は常に 23 ms の固定遅延を加えるから',
          'オンラインのモデルの方が大きいから'
        ],
        a: 0,
        why: '最新の行の読み込みに 10 ms、モデルの処理に 15 ms かかります。バッチの経路は事前計算済みの数値を読むだけです。'
      },
      {
        q: '<b>ハイブリッド</b>方式は何をしますか？',
        o: [
          'バッチジョブを毎分実行する',
          '両方の経路を呼び、2 つのスコアを平均する',
          '新規顧客にはバッチ、既存顧客にはオンラインを使う',
          '変化の遅い特徴量を夜間に計算し、速く新しいシグナルをリクエスト時に加える'
        ],
        a: 3,
        why: '<code>get_hybrid</code> は <code>nightly_features[cid]</code> と <code>live_events(cid)</code> を合わせます。重い処理は事前に済ませつつ、スコアには今日のイベントも反映されます。'
      }
    ],
    tryit: {
      task: 'レッスンの <code>score(f)</code> を使って 3 人の顧客の夜間テーブルを作り、<code>C-1042</code> の 10:00 のイベント（tickets 3、autopay 0）をシミュレーションしましょう。バッチのスコアとオンラインのスコアを並べて表示します。',
      hint: 'バッチのテーブルは 1 回作るだけの dict です。オンラインのスコアは、更新された行で <code>score()</code> をもう一度呼びます。',
      solution: [
        'from math import exp',
        '',
        'def score(f):',
        '    z = (0.4 - 0.06 * f["tenure"] + 0.55 * f["tickets"]',
        '         - 1.2 * f["autopay"])',
        '    return round(1 / (1 + exp(-z)), 2)',
        '',
        'db = {',
        '    "C-1041": {"tenure": 10, "tickets": 0, "autopay": 1},',
        '    "C-1042": {"tenure": 18, "tickets": 0, "autopay": 1},',
        '    "C-1043": {"tenure": 4,  "tickets": 2, "autopay": 0},',
        '}',
        'table = {cid: score(f) for cid, f in db.items()}   # 02:00',
        '',
        'db["C-1042"].update(tickets=3, autopay=0)           # 10:00',
        'print(table["C-1042"], score(db["C-1042"]))        # 0.13 0.73'
      ].join('\n'),
      lang: 'python'
    }
  }
});
