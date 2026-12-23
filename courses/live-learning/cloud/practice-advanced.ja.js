/* Cloud Computing track — "Check yourself" quizzes and "Try it" tasks for the Advanced lessons
 * (cdn, iam-least-privilege, disaster-recovery). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cdn': {
    quiz: [
      {
        q: '東京のユーザーが <code>app.js</code> を要求します。東京のエッジにはまだコピーがありません。どうなりますか？',
        o: [
          '誰かがエッジにファイルをアップロードするまで、リクエストは失敗する',
          'ユーザーは直接オリジンへ送られ、エッジは空のまま',
          'エッジがオリジンからファイルを取得し、TTL の間コピーを保持して返す',
          'エッジがロンドンのエッジにコピーを求める'
        ],
        a: 2,
        why: 'これがキャッシュの<b>ミス</b>です：オリジンへの遅い往復が 1 回発生します（レッスンでは約 190 ms）。その後、エッジは <code>max-age=3600</code> の間コピーを保持するので、次の東京からのリクエストは高速なヒットになります。'
      },
      {
        q: '東京にはすでにキャッシュされたコピーがあります。ロンドンのユーザーが同じファイルを要求します。ロンドンのエッジはどうしますか？',
        o: [
          'すべてのエッジが 1 つのキャッシュを共有しているので、東京のコピーを返す',
          '一度ミスしてオリジンからファイルを取得する：エッジごとに独自のキャッシュがある',
          'ファイルが別の場所にキャッシュされているので、リクエストを拒否する',
          '東京の TTL が切れるまで待つ'
        ],
        a: 1,
        why: '各エッジロケーションは独自のコピーを持ちます。ロンドンとサンパウロはそれぞれ一度ミスし、その後は自分のユーザーにローカルで配信します。'
      },
      {
        q: '<code>app.js</code> の v2 をオリジンにデプロイしましたが、ユーザーにはまだ v1 が届きます。なぜですか？',
        o: [
          'オリジンが新しいファイルを保存しなかった',
          'ブラウザーは JavaScript を二度ダウンロードしない',
          'CDN は 1 日に 1 回しか更新されない',
          '各エッジは TTL が切れるかパスが無効化されるまで、キャッシュした v1 を返し続ける'
        ],
        a: 3,
        why: 'キャッシュされたコピーは <code>max-age</code> の間有効です。今すぐ v2 を配るには<b>無効化</b>でパスをパージするか、より良い方法として新しいファイル名を使います。'
      },
      {
        q: '<code>app.3f9a1c.js</code> のようにファイルに名前を付けて 1 年間キャッシュし、<code>index.html</code> には <code>no-cache</code> を使うのはなぜですか？',
        o: [
          'ビルドのたびに新しいファイル名になるので古いコピーをパージする必要がなく、index.html は毎回確認されて新しい名前を指すから',
          '長い名前のほうが圧縮しやすいから',
          'ハッシュがあるとコードを読まれないから',
          'CDN はハッシュのないファイルをキャッシュしないから'
        ],
        a: 0,
        why: 'コンテンツハッシュはファイルが変わるたびに変わります。ユーザーは常に最新の <code>index.html</code> から新しい名前を受け取り、古いファイルはずっとキャッシュに残っていても害はありません。'
      }
    ],
    tryit: {
      task: '<code>cache_stats(requests, ttl)</code> を書きましょう。<code>requests</code> は 1 つのファイルに対する <code>(t, edge)</code> ペア（秒単位の時刻、エッジ名）のリストです。各エッジは独自のキャッシュを持ちます：そのエッジが <code>ttl</code> 秒未満前にファイルを取得していればリクエストは<b>ヒット</b>、そうでなければ<b>ミス</b>で、エッジはもう一度取得します。<code>(hits, misses)</code> を返します。',
      hint: 'dict <code>fetched_at[edge]</code> を持ちます。各リクエストで <code>edge in fetched_at and t - fetched_at[edge] &lt; ttl</code> を確認し、ミスのときは <code>t</code> を保存します。',
      solution: [
        'def cache_stats(requests, ttl):',
        '    fetched_at = {}',
        '    hits = misses = 0',
        '    for t, edge in sorted(requests):',
        '        if edge in fetched_at and t - fetched_at[edge] < ttl:',
        '            hits += 1',
        '        else:',
        '            misses += 1',
        '            fetched_at[edge] = t',
        '    return hits, misses',
        '',
        'reqs = [(0, "tokyo"), (42, "tokyo"), (60, "london"),',
        '        (90, "tokyo"), (3700, "tokyo")]',
        'print(cache_stats(reqs, 3600))  # (2, 3)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'iam-least-privilege': {
    quiz: [
      {
        q: 'リクエストはどの順番でポリシーと照合されますか？',
        o: [
          'まず Allow。どの Allow にも一致しない場合だけ Deny が効く',
          'まず明示的な Deny、次にいずれかの Allow、それ以外は暗黙的な拒否',
          'ファイルの最後に書かれたステートメントが優先される',
          '効果に関係なく、最も具体的なリソースパスが優先される'
        ],
        a: 1,
        why: '一致する明示的な Deny が 1 つでもあれば、そこで判定は終わります。なければ、一致する Allow が許可します。何も一致しなければ、デフォルトは拒否です。'
      },
      {
        q: 'ポリシーは <code>reports/*</code> に対する <code>s3:GetObject</code> を許可し、<code>reports/hr/*</code> に対しては拒否しています。<code>reports/hr/pay.csv</code> の読み取りはどうなりますか？',
        o: [
          'Allow のステートメントが先にあるので許可される',
          'どちらのステートメントも GetObject についてなので許可される',
          '明示的な Deny は常に Allow に勝つので拒否される',
          '誰がバケットを作ったかによる'
        ],
        a: 2,
        why: 'このファイルは両方のステートメントに一致します。明示的な Deny はどの Allow にも勝つので、HR フォルダーは閉じたままです。'
      },
      {
        q: '同じ ID が <code>reports/q3.csv</code> に対して <code>s3:DeleteObject</code> を試みます。DeleteObject に触れているステートメントはありません。結果は？',
        o: [
          '拒否：何も許可していないので、暗黙的な拒否が適用される',
          '許可：何も拒否していないから',
          '許可：その ID はすでにファイルを読めるから',
          'エラー：ポリシーが不完全だから'
        ],
        a: 0,
        why: 'すべては拒否から始まります。必要なアクションだけを正確に追加するので、最小権限が成り立ちます。'
      },
      {
        q: 'VM がアクセスキーを保存する代わりに<b>ロールを引き受ける</b>べきなのはなぜですか？',
        o: [
          'ロールのほうが評価が速いから',
          'アクセスキーではストレージバケットを読めないから',
          'ロールを使うと VM に自動的に管理者権限が与えられるから',
          'ロールは自動的にローテーションされる一時的な認証情報を渡すので、漏れる長期シークレットが存在しないから'
        ],
        a: 3,
        why: '長期間有効なキーは、コードやログに漏れた後でも、誰かが無効にするまで使えます。ロールの認証情報は数時間以内に期限が切れ、コードに保存されることもありません。'
      }
    ],
    tryit: {
      task: '<code>evaluate(statements, action, resource)</code> を書きましょう。各ステートメントは <code>effect</code>（<code>"Allow"</code> または <code>"Deny"</code>）、<code>action</code>、<code>resource</code> を持つ dict で、<code>*</code> はワイルドカードです。レッスンと同じ順番で評価し、<code>"DENY (explicit)"</code>、<code>"ALLOW"</code>、<code>"DENY (implicit)"</code> のいずれかを返します。',
      hint: 'ワイルドカードには <code>fnmatch.fnmatch(value, pattern)</code> を使います。まずすべての Deny ステートメントを確認し、その後で Allow ステートメントを確認します。',
      solution: [
        'from fnmatch import fnmatch',
        '',
        'def matches(st, action, resource):',
        '    return fnmatch(action, st["action"]) and fnmatch(resource, st["resource"])',
        '',
        'def evaluate(statements, action, resource):',
        '    if any(s["effect"] == "Deny" and matches(s, action, resource) for s in statements):',
        '        return "DENY (explicit)"',
        '    if any(s["effect"] == "Allow" and matches(s, action, resource) for s in statements):',
        '        return "ALLOW"',
        '    return "DENY (implicit)"',
        '',
        'POLICY = [',
        '    {"effect": "Allow", "action": "storage:GetObject", "resource": "reports/*"},',
        '    {"effect": "Deny", "action": "storage:GetObject", "resource": "reports/hr/*"},',
        ']',
        'print(evaluate(POLICY, "storage:GetObject", "reports/q3.csv"))      # ALLOW',
        'print(evaluate(POLICY, "storage:DeleteObject", "reports/q3.csv"))   # DENY (implicit)',
        'print(evaluate(POLICY, "storage:GetObject", "reports/hr/pay.csv"))  # DENY (explicit)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'disaster-recovery': {
    quiz: [
      {
        q: 'バックアップは 10:00 と 12:00 に実行されます。13:30 にリージョン障害が起き、バックアップから復元します。どれだけのデータが失われますか？',
        o: ['なし', '30 分', '1.5 時間：12:00 のバックアップ以降のすべての書き込み', '3.5 時間'],
        a: 2,
        why: 'データ損失（RPO）は、最後の正常なコピーからの時間です：12:00 → 13:30 = 1.5 時間。'
      },
      {
        q: '障害は 13:30 に始まり、アプリは 15:30 にユーザーへの提供を再開します。これは何を測っていますか？',
        o: [
          'RTO、つまり停止時間：2 時間',
          'RPO、つまりデータ損失：2 時間',
          'レプリケーション遅延',
          'DNS TTL'
        ],
        a: 0,
        why: 'RTO は、障害からユーザーへの提供が再開するまでの停止時間です。'
      },
      {
        q: 'DR リージョンに、システム全体の<b>小規模だが稼働中の</b>コピーを置く戦略はどれですか？',
        o: ['バックアップと復元', 'パイロットライト', 'ウォームスタンバイ', 'アクティブ/アクティブ'],
        a: 2,
        why: 'パイロットライトはデータだけをコピーし、サーバーは停止しておきます。ウォームスタンバイは縮小したコピーを動かしておき、フェイルオーバー時にスケールアップします。アクティブ/アクティブは両方のリージョンから実際のトラフィックを処理します。'
      },
      {
        q: 'ウォームスタンバイ構成では、データベースは west リージョンへ<b>非同期で</b>複製されます。フェイルオーバー後の RPO はどれですか？',
        o: [
          'ゼロ：非同期レプリケーションは書き込みを決して失わない',
          'レプリケーション遅延程度：直近の数秒分の書き込み',
          '60 秒の DNS TTL',
          '前回の夜間バックアップからの時間'
        ],
        a: 1,
        why: '非同期レプリケーションは数秒遅れで動きます。east が障害になった時点でレプリカに届いていなかった書き込みは失われるので、RPO ≈ 遅延です。'
      }
    ],
    tryit: {
      task: '典型的な RPO と RTO がどちらも目標（分単位）を満たす中で、<b>最も安い</b> DR 戦略を返す <code>pick_strategy(rpo_min, rto_min)</code> を書きましょう。安い順に並んだ次の表を使います：バックアップと復元（RPO 240、RTO 480）、パイロットライト（10、60）、ウォームスタンバイ（1、10）、アクティブ/アクティブ（0、0）。',
      hint: '表をコスト順にループし、<code>rpo &lt;= rpo_min and rto &lt;= rto_min</code> を満たす最初の行を返します。',
      solution: [
        'STRATEGIES = [  # name, typical RPO min, typical RTO min (cheapest first)',
        '    ("backup & restore", 240, 480),',
        '    ("pilot light", 10, 60),',
        '    ("warm standby", 1, 10),',
        '    ("active-active", 0, 0),',
        ']',
        '',
        'def pick_strategy(rpo_min, rto_min):',
        '    for name, rpo, rto in STRATEGIES:',
        '        if rpo <= rpo_min and rto <= rto_min:',
        '            return name',
        '    return None',
        '',
        'print(pick_strategy(24 * 60, 24 * 60))  # backup & restore',
        'print(pick_strategy(15, 60))            # pilot light',
        'print(pick_strategy(5, 15))             # warm standby',
        'print(pick_strategy(0, 0))              # active-active'
      ].join('\n'),
      lang: 'python'
    }
  }
});
