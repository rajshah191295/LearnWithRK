/* Data Engineering track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'de-sales-warehouse': {
    quiz: [
      { q: 'なぜ raw レイヤーを、重複も含めて届いたまま残すのですか？', o: ['クエリが速いから', 'コードを直し、実際に受け取ったものから後続のすべてのレイヤーを再構築できるようにするため', 'raw データは使われないから', 'ストレージを節約するため'], a: 1,
        why: 'raw は配信の記録です。クレンジングのバグは、ソースに再送を頼むのではなく、コードを変更して再構築することで直します。' },
      { q: 'ある売上の商品コードは P9 で、まだ <code>dim_product</code> にありません。マートはどうすべきですか？', o: ['P9 が登録されるまでその売上を捨てる', '不明メンバーのキー −1 で売上を残し、チケットを起票する', '新しい商品名をでっち上げる', 'パイプライン全体を停止する'], a: 1,
        why: 'お金は実際に動いているので、ファクトは残さなければなりません。不明キーなら合計が正しく保たれ、ディメンションの行が届いたら付け替えられます。' },
      { q: 'raw は 6 行ですが、注文 o2 が 2 回現れます。ステージングで注文 ID によって重複を除いた後、ファクトテーブルは何行になるべきですか？', o: ['6', '5', '4', '結合によって変わる'], a: 1,
        why: '注文 1 件につき 1 行なので、異なる注文 5 件です。ファクトの件数がステージングと異なれば、照合チェックで公開が止まります。' },
      { q: '行を黙って落とす結合を最もよく捕まえるチェックはどれですか？', o: ['ジョブがエラーなく完了した', 'マートの売上がステージングの売上と一致する', 'テーブルに主キーがある', 'ファイル名に今日の日付が入っている'], a: 1,
        why: '行が落ちてもエラーにはなりません。レイヤー間（および信頼できるソース）で合計を比較すれば、欠落が見えるようになります。' }
    ],
    tryit: {
      task: 'raw の行を <code>order</code> で重複除去し（最後の行を採用）、<code>amount</code> を int に変換し、不明なコードには −1 を使って商品キーを引き、ファクト行を返す <code>build(raw, product_key)</code> を書いてください。その後、ファクトの合計がステージングの合計と等しいことを assert し、不明な注文を表示します。下のデータでは、合計 4350、不明は <code>["o3"]</code> になります。',
      hint: '注文 ID をキーとする dict なら、自動で重複が除かれます。<code>product_key.get(code, -1)</code> で不明メンバーが得られます。',
      solution: [
        'RAW = [',
        '    ("o1", "03-01", "P1", "1200"),',
        '    ("o2", "03-01", "P2", "800"),',
        '    ("o2", "03-01", "P2", "800"),',
        '    ("o3", "03-02", "P9", "500"),',
        '    ("o4", "03-02", "P1", "1200"),',
        '    ("o5", "03-02", "P3", "650")]',
        'KEYS = {"P1": 1, "P2": 2, "P3": 3}',
        '',
        'def build(raw, product_key):',
        '    stg = {}',
        '    for o, d, p, amt in raw:',
        '        stg[o] = (d, p, int(amt))',
        '    fact = []',
        '    for o, (d, p, amt) in stg.items():',
        '        k = product_key.get(p, -1)',
        '        fact.append((o, d, k, amt))',
        '    total = sum(f[3] for f in fact)',
        '    assert len(fact) == len(stg)',
        '    assert total == sum(',
        '        s[2] for s in stg.values())',
        '    return fact, total',
        '',
        'fact, total = build(RAW, KEYS)',
        'unknown = [f[0] for f in fact',
        '           if f[2] == -1]',
        'print(total, unknown)  # 4350 [\'o3\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'de-backfill': {
    quiz: [
      { q: '5 月 3 日のデータが誤っています。5 月 3 日のパーティションに <code>INSERT</code> する通常の日次ジョブを再実行すると、どうなりますか？', o: ['5 月 3 日が修正される', '5 月 3 日に古い行と新しい行の両方が入り、二重計上になる', 'ジョブが失敗する', '新しい行だけが残る'], a: 1,
        why: '追記型のジョブは追加しかしません。バックフィルにはパーティションの上書き（1 つのトランザクションでの delete + insert、または別の場所に書いてから入れ替え）が必要です。' },
      { q: '再構築したパーティションを、入れ替える<b>前に</b>監査するのはなぜですか？', o: ['速いから', '利用者が誤ったパーティションを一瞬たりとも見ないようにするため', '監査は非公開のデータにしか使えないから', 'ストレージを節約するため'], a: 1,
        why: 'Write–audit–publish：チェックが失敗しても古いデータはそのまま残り、誤ったデータが見えることは一度もありません。' },
      { q: '日次ビルドの中のどの行が、バックフィルの結果を元の実行と異なる数値にしますか？', o: ['<code>rows = read_raw(day)</code>', '<code>rate = get_exchange_rate(today())</code>', '<code>return [fix(r) for r in rows]</code>', '<code>log("done", day)</code>'], a: 1,
        why: '「現在」を使うと、結果が実行したタイミングに依存します。<code>day</code> のレートを使えば、何か月後に再実行しても同じ答えになります。' },
      { q: '5 月 3〜5 日のバックフィルが、5 月 4 日の後にクラッシュしました。最も安全な次の手は何ですか？', o: ['先月の時点からテーブル全体を復元する', '5 月 4 日と 5 月 5 日（または 3 日分すべて）を再実行する：上書きはべき等だから', '5 月 5 日を手作業で編集する', '5 月 3 日と 4 日を削除する'], a: 1,
        why: '各日を丸ごと上書きするので、完了済みの日を再実行しても同じ結果になります。計画をもう一度実行するだけです。' }
    ],
    tryit: {
      task: 'ウェアハウスを <code>{day: [rows]}</code> としてシミュレーションしましょう。<code>append(wh, day, rows)</code>（誤った方法）と <code>overwrite(wh, day, rows)</code>（正しい方法）を書いてください。append を 2 回実行するとその日の売上が倍になり、overwrite を 2 回実行しても倍にならないことを示します。',
      hint: '<code>wh.setdefault(day, []).extend(rows)</code> は追記し、<code>wh[day] = list(rows)</code> はパーティション全体を置き換えます。',
      solution: [
        'def append(wh, day, rows):      # wrong',
        '    wh.setdefault(day, []).extend(rows)',
        '',
        'def overwrite(wh, day, rows):   # right',
        '    wh[day] = list(rows)   # whole day',
        '',
        'def revenue(wh, day):',
        '    return sum(wh.get(day, []))',
        '',
        'fixed = [3000, 3100]   # May 3, rebuilt',
        'a = {"05-03": [2440, 2440]}   # buggy',
        'b = {"05-03": [2440, 2440]}',
        'for _ in range(2):     # run it twice',
        '    append(a, "05-03", fixed)',
        '    overwrite(b, "05-03", fixed)',
        'print(revenue(a, "05-03"))  # 17080',
        'print(revenue(b, "05-03"))  # 6100'
      ].join('\n'),
      lang: 'python'
    }
  },
  'de-late-events': {
    quiz: [
      { q: 'スマートフォンが応答を受け取れなかったため、購入イベントをリトライしました。パイプラインはどうやってそのコピーを見分けるべきですか？', o: ['同じユーザーと同じ金額', '購入時にスマートフォンで生成された、同じイベント ID', '1 秒以内の到着', '見分けられない'], a: 1,
        why: 'リトライと、同じ商品の 2 回目の本当の購入とを区別できるのは、ソースで生成した一意の ID だけです。' },
      { q: 'シンクには 1 時間につき 1 行を保存します。insert ではなく <b>upsert</b> で書き込むのはなぜですか？', o: ['upsert のほうが速いから', '遅延イベントが、同じ時間に 2 行目を追加するのではなく、その時間の行を更新するから', 'ストリームでは insert が許可されていないから', '古い時間帯を削除するため'], a: 1,
        why: '時間をキーとする upsert なら、訂正は上書きになります。insert だと訂正のたびに行が増え、合計が二重計上になります。' },
      { q: '既読 ID を 24 時間保持し、1 日に約 40 バイトのイベントを 2,000,000 件受け取ります。重複除去の状態には、おおよそどれだけのメモリが必要ですか？', o: ['80 KB', '8 MB', '80 MB', '80 GB'], a: 2,
        why: '2,000,000 × 40 B = 80,000,000 B ≈ TTL 1 日あたり 80 MB。' },
      { q: 'ストリームですでに重複除去と訂正をしているのに、なぜ夜間のバッチ再構築を残すのですか？', o: ['ストリームは数値を足し算できないから', '1 日全体を一度に見て、TTL を超えた重複や遅延イベントも拾い、その日を確定させるから', 'バッチのほうが常に安いから', '経理はバッチのテーブルしか読まないから'], a: 1,
        why: 'ストリームは速いものの、状態と遅延のルールによる制約があります。バッチ処理は、最終的で完全な答えを出します。' }
    ],
    tryit: {
      task: '<code>(event_id, hour, amount)</code> のタプルを到着順に処理し、すでに見た ID をスキップし、upsert される <code>{hour: revenue}</code> シンクを保持する <code>run(events)</code> を書いてください。シンクと重複の件数を返します。レッスンのイベントでは <code>({10: 1050, 11: 600}, 2)</code> が返るはずです。',
      hint: '既読 ID には <code>set</code> を使います。受け付けたイベントはその時間に加算し、<code>sink[hour] = total</code> と書き込みます（upsert）。',
      solution: [
        'EVENTS = [("a1", 10, 300), ("a2", 10, 500),',
        '          ("a2", 10, 500), ("a3", 11, 200),',
        '          ("a4", 11, 400), ("a4", 11, 400),',
        '          ("a5", 10, 250)]   # a5 is late',
        '',
        'def run(events):',
        '    seen, totals, sink = set(), {}, {}',
        '    dups = 0',
        '    for eid, hour, amt in events:',
        '        if eid in seen:',
        '            dups += 1',
        '            continue',
        '        seen.add(eid)',
        '        t = totals.get(hour, 0) + amt',
        '        totals[hour] = t',
        '        sink[hour] = t        # upsert',
        '    return sink, dups',
        '',
        'print(run(EVENTS))',
        '# ({10: 1050, 11: 600}, 2)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
