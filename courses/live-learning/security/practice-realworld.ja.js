/* Cybersecurity track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons
 * (incident response, threat modelling, secure code review, vulnerability triage). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sc-breach-case': {
    quiz: [
      {
        q: '<b>滞留時間</b>とは何ですか？',
        o: [
          '最初の悪意ある行動から、それが検知されるまでの時間',
          'バグの修正にかかる時間',
          'API キーが有効だった期間',
          'アラートから鍵が失効されるまでの時間'
        ],
        a: 0,
        why: 'レッスンでは、最初の不明な呼び出しが 02:55、アラートが 09:40 で、滞留時間は 6 時間 45 分でした。アラートから失効までの時間（25 分）は封じ込めまでの時間です。'
      },
      {
        q: '漏えいした鍵が今まさに使われていることをアラートが示しています。対応者が最初にすべきことは何ですか？',
        o: [
          '記憶が新しいうちにポストモーテムを書く',
          '検索を速くするために古いログを削除する',
          '鍵を失効またはローテーションして被害を封じ込め、調査を続ける',
          'もっと知るために 1 週間攻撃者を観察する'
        ],
        a: 2,
        why: '封じ込めが最優先です。鍵が使える 1 分ごとに、さらにデータが流出しかねません。ログは影響範囲を証明するので、残しておく必要があります。'
      },
      {
        q: '不明な IP は 2,000 行、3,000 行、3,500 行を読み取り、その後 401 が返りました。信頼済みのレポートサーバーは 120 行を読み取りました。漏えいした行は何行ですか？',
        o: ['8,620', '8,500', '3,500', '120'],
        a: 1,
        why: '数えるのは不明な IP からの呼び出しだけです。2,000 + 3,000 + 3,500 = 8,500。信頼済みのレポートは通常のトラフィックで、401 の呼び出しは何も読み取っていません。'
      },
      {
        q: 'このインシデントを最も早い段階で止められたポストモーテムのアクションはどれですか？',
        o: [
          'スタッフのパスワードを長くする',
          'より速い失効のランブック',
          'より大きなデータベースサーバー',
          '鍵を含むプッシュをブロックするシークレットスキャン'
        ],
        a: 3,
        why: '連鎖は 02:10 に鍵がプッシュされたときに始まりました。そのプッシュをブロックすれば、悪用も検知も封じ込めも必要なくなります。'
      }
    ],
    tryit: {
      task: '<code>scope(log, trusted)</code> を書きましょう。各イベントは <code>t</code>（午前 0 時からの分数）、<code>kind</code>、<code>ip</code>、<code>rows</code> を持つ dict です。信頼されていない IP から API 呼び出しが最初に来た時刻、<code>"alert"</code> イベントまでの滞留時間、それらの呼び出しが読み取った行数の合計を返します。',
      hint: '<code>e["kind"] == "api" and e["ip"] not in trusted</code> で絞り込みます。最初の時刻には <code>min()</code>、行数には <code>sum()</code> を使います。アラートは <code>next()</code> で見つけます。',
      solution: [
        'def scope(log, trusted):',
        '    bad = [e for e in log',
        '           if e["kind"] == "api"',
        '           and e["ip"] not in trusted]',
        '    first = min(e["t"] for e in bad)',
        '    alert = next(e["t"] for e in log',
        '                 if e["kind"] == "alert")',
        '    rows = sum(e["rows"] for e in bad)',
        '    return first, alert - first, rows',
        '',
        'def ev(t, kind, ip="", rows=0):',
        '    return {"t": t, "kind": kind,',
        '            "ip": ip, "rows": rows}',
        '',
        'X = "203.0.113.50"',
        'LOG = [ev(90, "api", "10.0.4.7", 120),',
        '       ev(175, "api", X, 2000),',
        '       ev(260, "api", X, 3000),',
        '       ev(425, "api", X, 3500),',
        '       ev(580, "alert")]',
        'print(scope(LOG, {"10.0.4.7"}))',
        '# (175, 405, 8500)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sc-threat-modeling': {
    quiz: [
      {
        q: 'STRIDE の <b>I</b> は何を表しますか？',
        o: ['インジェクション', 'Information disclosure（情報漏えい）', 'Integrity（完全性）', 'アイデンティティ'],
        a: 1,
        why: 'Spoofing（なりすまし）、Tampering（改ざん）、Repudiation（否認）、Information disclosure（情報漏えい）、Denial of service（サービス拒否）、Elevation of privilege（権限昇格）です。'
      },
      {
        q: 'リセットページに「そのメールアドレスを使うアカウントはありません」と表示されます。これはどの脅威で、対策は何ですか？',
        o: [
          '情報漏えい：どのメールにも同じ応答を返す',
          'なりすまし：リセットページに多要素認証を追加する',
          'サービス拒否：ページにレート制限をかける',
          '改ざん：すべてのリセットメールに署名する'
        ],
        a: 0,
        why: 'この応答は、どのメールアドレスにアカウントがあるかを部外者に教えてしまいます。どのアドレスにも同じメッセージを返せば、その手がかりはなくなります。'
      },
      {
        q: 'ある脅威の発生可能性が 4、影響度が 3 です。「スコア ≥ 10 は高」というルールでは、スコアと区分はどうなりますか？',
        o: ['7、中', '12、中', '7、低', '12、高'],
        a: 3,
        why: 'リスクは発生可能性 × 影響度です。4 × 3 = 12 は 10 以上なので、レッスンのメール大量送信と同じく、リリース前に修正が必要です。'
      },
      {
        q: '高リスクの作業に 7 日必要ですが、スプリントは 5 日しかありません。妥当な判断はどれですか？',
        o: [
          'とにかくリリースし、誰にも伝えずに後で直す',
          '作業が収まるまでスコアを下げる',
          'リリースを延期するか範囲を絞り、その判断を担当者とともに記録する',
          '表から脅威を削除する'
        ],
        a: 2,
        why: '数字によってトレードオフが見えるようになります。日付や範囲を変えるのは本物の選択ですが、スコアを書き換えてもリスクを隠すだけです。'
      }
    ],
    tryit: {
      task: '<code>plan(threats, high, days)</code> を書きましょう。各脅威は <code>(letter, name, likelihood, impact, cost_days)</code> です。修正必須（スコア ≥ <code>high</code>）の名前をスコアの高い順に、その合計コスト、そして <code>days</code> に収まるかどうかを返します。',
      hint: '<code>t[2] * t[3]</code> で採点します。<code>key=</code> と <code>reverse=True</code> で並べ替え、絞り込んでから、コストを <code>sum()</code> します。',
      solution: [
        'def plan(threats, high, days):',
        '    score = lambda t: t[2] * t[3]',
        '    ranked = sorted(threats, key=score,',
        '                    reverse=True)',
        '    must = [t for t in ranked',
        '            if score(t) >= high]',
        '    cost = sum(t[4] for t in must)',
        '    names = [t[1] for t in must]',
        '    return names, cost, cost <= days',
        '',
        'T = [("S", "token guessed", 3, 5, 1),',
        '     ("T", "link host forged", 2, 4, 1),',
        '     ("R", "no reset audit", 3, 2, 1),',
        '     ("I", "account enum", 5, 2, 1),',
        '     ("D", "email flood", 4, 3, 3),',
        '     ("E", "token reuse", 1, 5, 2)]',
        'print(plan(T, 10, 5))',
        '# ([\'token guessed\', \'email flood\',',
        '#   \'account enum\'], 5, True)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sc-secure-review': {
    quiz: [
      {
        q: 'PR #212 の<b>アクセス制御</b>の指摘を修正する変更はどれですか？',
        o: [
          '<code>@login_required</code> をもう 1 つ追加する',
          'プレースホルダーから文字列フォーマットに切り替える',
          'クエリを所有者で絞り込む：<code>WHERE id = ? AND owner_id = ?</code>',
          '404 の代わりに 500 を返す'
        ],
        a: 2,
        why: 'ログインしていることと、許可されていることは同じではありません。所有者をクエリに入れれば、他のユーザーの id では単に何も見つかりません。'
      },
      {
        q: 'Authorization ヘッダーをログに記録することが<b>高</b>と評価されるのはなぜですか？',
        o: [
          'ログファイルが大きくなりすぎる',
          'すべてのリクエストが遅くなる',
          'JSON レスポンスが壊れる',
          '有効な認証情報を含むので、ログを読める人なら誰でも再利用できる'
        ],
        a: 3,
        why: 'ログは多くのツールにコピーされ、多くの人に読まれます。ID とイベントを記録し、トークン、パスワード、鍵は決して記録しないでください。'
      },
      {
        q: 'Bob が Alice の請求書を求めたとき、修正後のエンドポイントが 403 ではなく <b>404</b> を返すのはなぜですか？',
        o: [
          '404 なら請求書が存在することを明かさない',
          '404 のほうが速く送れる',
          'ステータス 403 は HTTP でもう使えない',
          'ブラウザが 403 レスポンスを永久にキャッシュする'
        ],
        a: 0,
        why: '403 だと、Bob は請求書 1043 が実在すると知ってしまいます。「存在しない」と「あなたのものではない」に同じ 404 を返せば、Bob には手がかりが何もありません。'
      },
      {
        q: '<code>SELECT *</code> と <code>jsonify(inv.__dict__)</code> の組み合わせの何が問題ですか？',
        o: [
          'SQL インジェクションを許してしまう',
          '内部用を含むすべての列を返し、新しい列も自動的に漏れる',
          'クエリが少し遅くなるだけ',
          'ページネーションが壊れる'
        ],
        a: 1,
        why: 'クライアントに必要な列を指定しましょう。そうすれば、後で機密性の高い列を追加しても、黙って露出することはありません。'
      }
    ],
    tryit: {
      task: 'メモリ上の <code>sqlite3</code> を使い、請求書が <code>user_id</code> のものであるときだけ <code>(id, total)</code> を返し、それ以外は <code>None</code> を返す <code>get_invoice(db, user_id, inv_id)</code> を書きましょう。Alice は請求書 1043 を取得でき、Bob は None になることを示します。',
      hint: '両方の id をプレースホルダーでクエリに入れます：<code>WHERE id = ? AND owner_id = ?</code>。その後 <code>fetchone()</code> します。',
      solution: [
        'import sqlite3',
        'db = sqlite3.connect(":memory:")',
        'db.execute("CREATE TABLE invoices"',
        '  "(id, owner_id, total, notes)")',
        'db.execute("INSERT INTO invoices VALUES"',
        '  "(1043, \'alice\', 59.0, \'internal\')")',
        '',
        'def get_invoice(db, user_id, inv_id):',
        '    return db.execute(',
        '        "SELECT id, total FROM invoices"',
        '        " WHERE id = ? AND owner_id = ?",',
        '        (inv_id, user_id)).fetchone()',
        '',
        'print(get_invoice(db, "alice", 1043))',
        '# (1043, 59.0)',
        'print(get_invoice(db, "bob", 1043))',
        '# None  -> the handler sends 404'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sc-vuln-triage': {
    quiz: [
      {
        q: '<b>CVSS</b> の基本スコアは何を表しますか？',
        o: [
          '自分のシステムが今週攻撃される確率',
          '影響を受ける自社ユーザーの数',
          '修正にかかる時間数',
          '状況を考慮しない、一般的な欠陥の深刻度'
        ],
        a: 3,
        why: 'CVSS は欠陥そのものを評価します。自分の環境で到達可能か、公開されているか、すでに悪用されているかは、あなたが加える追加の情報です。'
      },
      {
        q: 'yamlish は CVSS 5.3 で、到達可能、インターネットに公開されており、悪用が知られています。レッスンのルールでは、優先度はどれですか？',
        o: ['P4', 'P3', 'P1', 'P2'],
        a: 2,
        why: 'スコアの確認より先にルール 2 が適用されます。悪用あり + 公開なので P1 で、2 日以内に修正します。'
      },
      {
        q: 'loglet のスコアは 9.1 ですが、自分たちのコードは脆弱な関数を一度も呼ばないので P4 です。正しいフォローアップはどれですか？',
        o: [
          '永久に無視する。問題になることはありえない',
          '通常のサイクルでアップグレードする。新しいコードがその関数を呼び始めるかもしれないから',
          'そのパッケージのスキャナーを止める',
          '9.1 は高いので、とにかく P1 として扱う'
        ],
        a: 1,
        why: '今到達不能であることは、待つ理由であって忘れる理由ではありません。コードは変わるので、期限を残してアップグレードしましょう。'
      },
      {
        q: 'SLA が 2 日の P1 の検出が、月曜の朝にトリアージされました。期限はいつですか？',
        o: ['水曜日', '火曜日', '翌週の月曜日', '30 日後'],
        a: 0,
        why: '月曜日 + 2 日 = 水曜日です。30 日は P3 の期限です。'
      }
    ],
    tryit: {
      task: 'レッスンの 4 つのルールで <code>priority(f)</code> を書き、検出のリストを <code>(priority, -cvss)</code> で並べ替えて、パッケージ名を順に出力しましょう。',
      hint: 'レッスンと同じ順にルールを確認します。到達不能、次に悪用ありかつ公開、次に CVSS ≥ 7 かつ公開、それ以外は P3 です。文字列 "P1"〜"P4" は文字列のまま正しく並びます。',
      solution: [
        'def priority(f):',
        '    if not f["reach"]:',
        '        return "P4"',
        '    if f["kev"] and f["exp"]:',
        '        return "P1"',
        '    if f["cvss"] >= 7 and f["exp"]:',
        '        return "P2"',
        '    return "P3"',
        '',
        'def F(pkg, cvss, kev, exp, reach):',
        '    return dict(pkg=pkg, cvss=cvss,',
        '        kev=kev, exp=exp, reach=reach)',
        '',
        'scan = [F("xmlparse", 9.8, 0, 0, 1),',
        '        F("loglet", 9.1, 1, 1, 0),',
        '        F("imgresize", 8.1, 1, 1, 1),',
        '        F("authkit", 7.5, 0, 1, 1),',
        '        F("pdfkit-lite", 6.1, 0, 1, 1),',
        '        F("yamlish", 5.3, 1, 1, 1)]',
        'queue = sorted(scan, key=lambda f:',
        '    (priority(f), -f["cvss"]))',
        'print([f["pkg"] for f in queue])',
        '# imgresize, yamlish, authkit,',
        '# xmlparse, pdfkit-lite, loglet'
      ].join('\n'),
      lang: 'python'
    }
  }
});
