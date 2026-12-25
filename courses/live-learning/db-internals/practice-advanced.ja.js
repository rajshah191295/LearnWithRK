/* Database Internals track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lost-update': {
    quiz: [
      { q: '在庫は 5。2 つのトランザクションがどちらも 5 を読み、どちらも 4 を書きました。これは何ですか？', o: ['ダーティリード', 'デッドロック', '更新の消失（ロストアップデート）', 'ファントムリード'], a: 2,
        why: '販売は 2 件あったのに、2 つ目の書き込みが 1 つ目を上書きしました。正しい値は 3 でした。' },
      { q: '追加のロックのコードなしで、この更新の消失を防ぐ文はどれですか？', o: ['UPDATE stock SET qty = qty - 1 WHERE item = \'A\' AND qty > 0', 'SELECT qty FROM stock', 'UPDATE stock SET qty = 4', 'SET TRANSACTION READ ONLY'], a: 0,
        why: 'データベースが行ロックの下で現在の値から新しい値を計算するので、2 つ目の更新は 4 を見て 3 を書く。' },
      { q: 'アイコとベンはそれぞれ「当番は 2 人」と確認し、それぞれ自分を外しました。どちらもスナップショット分離でコミットしました。これを何と呼びますか？', o: ['更新の消失（ロストアップデート）', 'ライトスキュー', 'ダーティライト', 'レプリケーション遅延'], a: 1,
        why: '2 人は別々の行を更新したので行の競合は見えなかったが、合わさるとルールを破った。' },
      { q: 'PostgreSQL の SERIALIZABLE で、一方が SQLSTATE 40001 を受け取りました。アプリはどうすべきですか？', o: ['致命的エラーを表示してあきらめる', 'READ UNCOMMITTED に切り替える', 'データベースを再起動する', 'トランザクションを最初からやり直す'], a: 3,
        why: 'SERIALIZABLE ではシリアライズ失敗は想定内。やり直すとトランザクションは新しい状態を見て、正しい判断をする。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 座席予約が <code>SELECT booked FROM seats WHERE id = 12</code> を読み、false なら true にします。ときどき 2 人のユーザーが同じ席を取ってしまいます。1 つの文で、1 人だけが勝てるように書き直しましょう。',
      hint: '条件を UPDATE の一部にし、何行変わったかを確かめましょう。',
      solution: [
        'UPDATE seats',
        'SET booked = TRUE, booked_by = :user_id',
        'WHERE id = 12 AND booked = FALSE;',
        '-- 1 row updated: this user got the seat',
        '-- 0 rows updated: someone else was faster'
      ].join('\n'),
      lang: 'sql'
    }
  },
  'deadlocks': {
    quiz: [
      { q: 'T1 は行 A を持ち行 B を待っています。T2 は行 B を持ち行 A を待っています。PostgreSQL では次に何が起きますか？', o: ['両方が永遠に待つ', '両方がコミットされる', 'デッドロック検出がどちらかを中止する', '行がマージされる'], a: 2,
        why: 'deadlock_timeout の後、検出器が待ちグラフの中に循環を見つけ、犠牲者をロールバックする。' },
      { q: '逆方向の振替どうしのデッドロックを防ぐ変更はどれですか？', o: ['両方の行を同じ順番でロックする（例: 口座 ID 順）', 'バッファプールを大きくする', 'レプリカを増やす', '先行書き込みログを切る'], a: 0,
        why: '全員が A を B より先にロックすれば、A を待ちながら B を持つ人はいないので、循環はできない。' },
      { q: '同じ行に同時に付与できるロックモードの組み合わせはどれですか？', o: ['排他 + 排他', '共有 + 排他', '排他 + 共有', '共有 + 共有'], a: 3,
        why: '共有ロック同士は両立します。排他ロックは他のどのロックとも衝突します。' },
      { q: 'アプリケーションが SQLSTATE 40P01 を受け取りました。正しい対応はどれですか？', o: ['昨夜のバックアップから復元する', 'トランザクションを再試行し、ロック順序を見直せるようにログに残す', '無視する。変更は保存されている', 'テーブルのインデックスを削除する'], a: 1,
        why: '犠牲になったトランザクションはロールバックされたので、何も保存されていません。再試行すればたいてい成功します。デッドロックが多いならロック順序のバグを疑いましょう。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> 両方の口座の行を <code>SELECT … FOR UPDATE</code> で決まった順にロックしてから変更する Python のヘルパー <code>transfer(conn, src, dst, amount)</code> を書いてください。DB-API 形式の接続を使います。',
      hint: '2 つの id を並べ替え、その順にロックしてから、2 つの UPDATE を実行してコミットします。',
      solution: [
        'def transfer(conn, src, dst, amount):',
        '    first, second = sorted([src, dst])',
        '    with conn:                        # commit or roll back',
        '        cur = conn.cursor()',
        '        for acc in (first, second):   # same order for everyone',
        '            cur.execute("SELECT balance FROM accounts"',
        '                        " WHERE id = %s FOR UPDATE", (acc,))',
        '        cur.execute("UPDATE accounts SET balance = balance - %s"',
        '                    " WHERE id = %s", (amount, src))',
        '        cur.execute("UPDATE accounts SET balance = balance + %s"',
        '                    " WHERE id = %s", (amount, dst))'
      ].join('\n'),
      lang: 'python'
    }
  },
  'lsm-tree': {
    quiz: [
      { q: 'LSM ツリーで、新しい書き込みが最初に入る場所はどこですか？', o: ['いちばん古い SSTable に直接', 'ログとメモリ上の memtable', 'ディスク上の B-tree のページ', 'ブルームフィルターだけ'], a: 1,
        why: 'memtable は書き込みをソート順に集めます。memtable がフラッシュされるまでは、ログがそれを守ります。' },
      { q: 'SSTable 2（新しい方）に k3 = e、SSTable 1（古い方）に k3 = a があります。GET k3 は何を返しますか？', o: ['a', '両方の値', 'e', 'エラー'], a: 2,
        why: '読み取りは新しいものから古いものへ順に探し、最初に見つかった時点で止まります。' },
      { q: 'あるファイルのブルームフィルターが、キー k5 について「ない」と答えました。これはどういう意味ですか？', o: ['k5 はそのファイルに絶対にない', 'k5 はそのファイルにあるかもしれない', 'k5 was deleted', 'ファイルが壊れている'], a: 0,
        why: 'ブルームフィルターは誤って「あるかも」と答えることはあっても、誤って「ない」と答えることはありません。だからそのファイルは安全に飛ばせます。' },
      { q: 'コンパクションは何をしますか？', o: ['RAM 上の memtable を圧縮する', '先行書き込みログを削除する', 'ブルームフィルターを並べ替える', 'SSTable をマージし、最新の値を残して、上書きされたキーとトゥームストーンを捨てる'], a: 3,
        why: 'コンパクションでファイル数を少なく保つと読み取りが速いままになります。代わりにデータを書き直すコスト（書き込み増幅）がかかります。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> レッスンのコードの各 SSTable に小さなブルームフィルターを付けてください。<code>h(key) % 16</code> の値の集合で、<code>h</code> は文字コードを足し合わせます。<code>get</code> では、キーのビットが立っていないファイルを飛ばします。<code>get("k5")</code> で何個のファイルが飛ばされるか数えてください。',
      hint: '各 SSTable を (bits, data) の組で持ちます。ビットがなければ「絶対にここにはない」という意味です。',
      solution: [
        'def h(k):',
        '    return sum(map(ord, k)) % 16      # tiny, stable hash',
        'def make_sst(items):',
        '    data = dict(sorted(items))',
        '    bits = {h(k) for k in data}',
        '    return bits, data',
        'ssts = [make_sst([("k1", None), ("k3", "e"), ("k4", "g"), ("k9", "f")]),',
        '        make_sst([("k1", "b"), ("k3", "a"), ("k5", "d"), ("k7", "c")])]',
        'def get(k):',
        '    skipped = 0',
        '    for bits, data in ssts:           # newest first',
        '        if h(k) not in bits:',
        '            skipped += 1; continue    # definitely not here',
        '        if k in data:',
        '            return data[k], skipped',
        '    return None, skipped',
        'print(get("k5"))   # (\'d\', 1): the newer file was skipped'
      ].join('\n'),
      lang: 'python'
    }
  },
  'replication': {
    quiz: [
      { q: '同期レプリカは何を保証しますか？', o: ['読み取りが常に速くなる', '確定したコミットはすでにレプリカにあるので、そこへフェイルオーバーしても何も失わない', 'レプリカも書き込みを受け付けられる', 'レプリカがない場合よりコミットが速い'], a: 1,
        why: 'コミットはレプリカの確認を待つので、コミットのたびにネットワークの往復 1 回分のコストがかかります。' },
      { q: 'プライマリは LSN 1000、非同期レプリカは 960 です。プライマリが停止し、そのレプリカを昇格させなければなりません。何が失われますか？', o: ['何も失われない', 'LSN 1000 以降のすべて', 'まだ受け取っていなかった 40 件のレコード', 'データベース全体'], a: 2,
        why: '非同期のフェイルオーバーでは、レプリカがまだ再生していなかった分、つまり遅延分が失われます。' },
      { q: 'ユーザーがプロフィールを保存したのに、次のページに古いデータが表示されます。そのページは遅れているレプリカから読んでいます。良い対策はどれですか？', o: ['書き込み直後のしばらくは、そのユーザーのデータをプライマリから読む', 'レプリケーションを止める', 'レプリカのディスクを増やす', 'SERIALIZABLE を使う'], a: 0,
        why: 'これは「自分の書き込みを読む（read-your-writes）」問題です。最近書いたユーザーはプライマリに回すか、レプリカがその LSN に追いつくまで待ちます。' },
      { q: 'フェイルオーバー後、古いプライマリをフェンシングしなければならないのはなぜですか？', o: ['電気を節約するため', '速くするため', '唯一のバックアップを持っているから', '2 台のサーバーが同時に書き込みを受け付けること（スプリットブレイン）を防ぐため'], a: 3,
        why: 'プライマリが 2 台あると食い違う履歴ができ、それをマージするのは非常に困難です。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> レプリカが LSN <code>{"r1": 1000, "r2": 960, "r3": 995}</code> を報告し、停止したプライマリは 1000 でした。フェイルオーバー先を選び、それぞれを選んだ場合に何件失うかを報告するコードを書いてください。',
      hint: '損失 = プライマリの LSN − レプリカの LSN。損失が最小のものを選びます。',
      solution: [
        'primary = 1000',
        'lsn = {"r1": 1000, "r2": 960, "r3": 995}',
        'loss = {r: primary - l for r, l in lsn.items()}',
        'best = min(loss, key=loss.get)',
        'print(loss)          # {\'r1\': 0, \'r2\': 40, \'r3\': 5}',
        'print("promote", best)   # promote r1'
      ].join('\n'),
      lang: 'python'
    }
  }
});
