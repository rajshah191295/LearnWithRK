/* Distributed Systems track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples; latencies are example values. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ds-outbox-saga': {
    quiz: [
      { q: '注文は保存されたのに、ブローカーへの発行が失敗しました。この問題は何と呼ばれますか？', o: ['競合状態', '二重書き込み問題', 'デッドロック', 'スプリットブレイン'], a: 1,
        why: '1 つのトランザクションなしの 2 つの別々の書き込み（データベースとブローカー）。一方が成功し、他方が失敗しえます。' },
      { q: 'アウトボックスパターンはそれをどう解決しますか？', o: ['先にイベントをブローカーに書く', 'リクエスト内で発行を無限に再試行する', '注文と同じデータベーストランザクションにイベントを保存し、後でリレーが発行する', '分散ロックを使う'], a: 2,
        why: '両方の行が一緒にコミットされるか、どちらもされないかです。その後リレーがイベントを少なくとも 1 回届けます。' },
      { q: 'サーガで、在庫を確保した後に決済が失敗しました。何が実行されますか？', o: ['何も。注文は保留のまま', '全サービスにまたがるデータベースのロールバック', 'それでも配送ステップ', '補償処理: 在庫を戻し、次に注文をキャンセルする'], a: 3,
        why: 'サーガは完了したステップを、補償アクションで逆順に取り消します。' },
      { q: 'アウトボックスのリレーが止まっていることを最もよく示す指標は？', o: ['最も古い未送信アウトボックス行の経過時間', '注文サービスの CPU', '1 日あたりの注文数', '注文テーブルのサイズ'], a: 0,
        why: 'イベントが流れなくなると、未送信の行が古くなっていきます。最も古いものが 60 秒などのしきい値を超えたら通知します。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 各ステップが <code>(name, do, undo)</code> である <code>run_saga(steps)</code> を書いてください。あるステップが失敗したら、完了したステップすべての undo を逆順に実行し、"CANCELLED" を返します。',
      hint: '完了した undo 関数のリストを持ち、失敗したら逆順にたどります。',
      solution: [
        'def run_saga(steps):',
        '    done = []',
        '    for name, do, undo in steps:',
        '        if not do():',
        '            print(name, "failed")',
        '            for u in reversed(done):',
        '                u()',
        '            return "CANCELLED"',
        '        done.append(undo)',
        '    return "CONFIRMED"',
        '',
        'steps = [("reserve", lambda: True, lambda: print("release stock")),',
        '         ("charge", lambda: False, lambda: print("refund")),',
        '         ("label", lambda: True, lambda: print("cancel label"))]',
        'print(run_saga(steps))   # charge failed, release stock, CANCELLED'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ds-retry-storm': {
    quiz: [
      { q: '基本の負荷は 1,000 req/s です。API は失敗をバックオフなしで 3 回再試行します。障害中の最悪の負荷は？', o: ['3,000 req/s', '4,000 req/s', '1,300 req/s', '16,000 req/s'], a: 1,
        why: '1 回の試行と 3 回の再試行で、リクエストごとに 4 回の呼び出し: 4 × 1,000 = 4,000 req/s。' },
      { q: 'アプリと API の両方が 3 回再試行します。最悪の倍率は？', o: ['×6', '×7', '×16', '×9'], a: 2,
        why: '層ごとに掛け算になります: (1 + 3) × (1 + 3) = 16。' },
      { q: 'データベースは回復したのに、サービスは落ちたままです。何が起きていますか？', o: ['メタステーブル障害: 再試行の負荷が過負荷を続けさせている', 'データベースがまだ遅い', '悪いデプロイ', 'DNS のキャッシュ'], a: 0,
        why: '元の原因はなくなったのに、再試行の追加負荷がリクエストを失敗させ続け、それがさらに再試行を生みます。' },
      { q: '1,000 req/s に 10% の再試行予算をかけると、再試行が生みうる最大の負荷は？', o: ['1,000 req/s', '1,300 req/s', '1,010 req/s', '1,100 req/s'], a: 3,
        why: '再試行が足せるのは最大 10% です: 1,000 × 1.1 = 1,100 req/s で、能力 1,500 を下回ります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 再試行予算を実装してください。通常のリクエストごとに 0.1 トークン（最大 10）が増え、再試行ごとに 1 トークンを使うトークンバケットです。100 件の失敗リクエストが続く障害中、許される再試行が約 10 回までになることを示します。',
      hint: '再試行の前に tokens >= 1 を確認します。最初の試行ごとに 0.1 を足し、最大値で止めます。',
      solution: [
        'tokens, MAX = 0.0, 10.0',
        'retries = 0',
        'for _ in range(100):           # 100 requests, all failing',
        '    tokens = min(MAX, tokens + 0.1)',
        '    if tokens >= 1:            # allowed to retry once',
        '        tokens -= 1',
        '        retries += 1',
        'print(retries)   # 9: about 10% extra load, not 300%'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ds-tokyo-osaka': {
    quiz: [
      { q: 'RPO は何を測りますか？', o: ['システムが止まっていてよい時間', '失ってよい直近のデータ量', '書き込みの遅延', 'レプリケーションのコスト'], a: 1,
        why: '目標復旧時点（Recovery Point Objective）: どの時点まで戻せるかです。RTO は復旧にかかる時間です。' },
      { q: 'ピークは毎秒 400 書き込みで、非同期レプリケーションは約 1 秒遅れます。東京が突然失われると、確定済みの書き込みをおよそ何件失いえますか？', o: ['40', '4', '400', '4,000'], a: 2,
        why: '毎秒 400 書き込み × 1 秒の遅れ ≈ 400 書き込み。' },
      { q: 'ローカルのコミットは 3 ms、東京–大阪の往復は 10 ms（例）です。同期レプリケーションのコミット時間は？', o: ['3 ms', '10 ms', '30 ms', '13 ms'], a: 3,
        why: '同期は大阪への往復 1 回を待ちます: 3 + 10 = 13 ms で、50 ms の予算内です。' },
      { q: '同期レプリケーション中に、大阪への回線が切れました。何が事前に決まっているべきですか？', o: ['ビジネス側と合意した代替ルール。たとえば 30 秒後に非同期へ切り替え、オンコールを呼ぶ', '何も。同期が自動で対処する', 'すぐに東京を停止する', '大阪のコピーを削除する'], a: 0,
        why: '同期の書き込みはレプリカなしでは完了しません。書き込みを止めるか、RPO > 0 を受け入れるかの選択はビジネス上の判断で、事前に行います。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 3 つのシステムについて "sync" か "async" を勧める関数を書いてください。RPO 目標が 0 で同期の遅延が予算内なら sync、それ以外は async。LOCAL = 3 ms、RTT = 10 ms とします。',
      hint: '同期の遅延は LOCAL + RTT です。RPO 目標と遅延の予算を比べます。',
      solution: [
        'LOCAL, RTT = 3, 10',
        'systems = {"points ledger": (0, 50),     # (RPO seconds, budget ms)',
        '           "catalogue": (300, 20),',
        '           "search index": (3600, 5)}',
        '',
        'def recommend(rpo_s, budget_ms):',
        '    if rpo_s == 0 and LOCAL + RTT <= budget_ms:',
        '        return "sync"',
        '    return "async"',
        '',
        'for name, (rpo, budget) in systems.items():',
        '    print(name, recommend(rpo, budget))',
        '# points ledger sync, catalogue async, search index async'
      ].join('\n'),
      lang: 'python'
    }
  }
});
