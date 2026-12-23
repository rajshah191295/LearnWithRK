/* Design Patterns — "Check yourself" quizzes and "Try it" tasks for the Real-world lessons
 * (pt-plugin-system, pt-retry-circuit-breaker, pt-event-bus, pt-anti-patterns). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pt-plugin-system': {
    quiz: [
      {
        q: 'Finance チームが自分たちの jar で xlsx エクスポーターを追加します。<code>ReportService</code> は何行変わりますか？',
        o: ['<code>switch</code> に case が 1 つ増える', '0 行：レジストリが起動時にプラグインを拾う', 'レジストリにある既存の形式ごとに 1 行', 'jar のサイズによる'],
        a: 1,
        why: 'コアが知っているのは <code>Exporter</code> インターフェースとレジストリだけです。新しい形式は新しいクラスとして加わるので、コアの変更は 0 件で、リリースも不要です。'
      },
      {
        q: '2 つの jar がどちらもキー "csv" を登録します。レッスンのレジストリはどうしますか？',
        o: ['新しいほうを残す', '両方を残し、ランダムに 1 つ選ぶ', '2 つ目の名前を "csv2" に変える', '起動時に例外を投げ、ユーザーが見る前に衝突を見つける'],
        a: 3,
        why: '<code>putIfAbsent</code> が古いエクスポーターを返し、<code>add()</code> が例外を投げます。デプロイ時にすぐ失敗するほうが、顧客が知らないうちに間違ったファイルを受け取るよりずっとましです。'
      },
      {
        q: '<code>get("docx")</code> のエラーメッセージに利用可能なキーが並ぶのはなぜですか？',
        o: ['検索を速くするため', '<code>TreeMap</code> がそれを要求するため', '読み手が有効な選択肢を見て、呼び出しをすぐ直せるようにするため', '足りないプラグインを読み込むため'],
        a: 2,
        why: 'よいエラーは、何が間違っていて何が正しいかを伝えます。ここでは docx not in [csv, json, pdf, xlsx] です。'
      },
      {
        q: 'このプラグインシステムは、どの 2 つの考え方を組み合わせていますか？',
        o: ['Strategy（各エクスポーター）とレジストリ型の Factory', 'Singleton と Adapter', 'Observer と Decorator', 'Command と Proxy'],
        a: 0,
        why: '各エクスポーターは、1 つのインターフェースの背後にある差し替え可能なアルゴリズムです（Strategy）。キーからエクスポーターへのマップは、要求に応じて正しいものを返します。外から埋められる Factory のようなものです。'
      }
    ],
    tryit: {
      task: 'レジストリを堅牢にしましょう。<code>add()</code> は、null のキーや、英小文字と数字以外を含むキーを拒否します（<code>IllegalArgumentException</code> を投げる）。<code>get()</code> は大文字と小文字を区別しないようにし、<code>get("XLSX")</code> で "xlsx" が見つかるようにします。',
      hint: '<code>add()</code> では <code>k.matches("[a-z0-9]+")</code> を、<code>get()</code> では <code>key.toLowerCase(Locale.ROOT)</code> を使います。',
      solution: [
        'void add(Exporter e) {',
        '    String k = e.key();',
        '    if (k == null',
        '            || !k.matches("[a-z0-9]+"))',
        '        throw new IllegalArgumentException(',
        '            "bad key: " + k);',
        '    if (map.putIfAbsent(k, e) != null)',
        '        throw new IllegalStateException(',
        '            "duplicate " + k);',
        '}',
        '',
        'Exporter get(String key) {',
        '    String k = key.toLowerCase(Locale.ROOT);',
        '    var e = map.get(k);',
        '    if (e != null) return e;',
        '    throw new IllegalArgumentException(',
        '        key + " not in " + map.keySet());',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'pt-retry-circuit-breaker': {
    quiz: [
      {
        q: '各試行のタイムアウトは 1 s、試行は 3 回、試行間の待ちは 0.1 s と 0.2 s です。API が停止しているとき、ユーザーはどれだけ待ちますか？',
        o: ['3.3 s', '3.0 s', '1.3 s', '0.3 s'],
        a: 0,
        why: '1 s のタイムアウト 3 回に、0.1 s と 0.2 s のバックオフを足して、3 + 0.3 = 3.3 s です。'
      },
      {
        q: 'ブレーカーが OPEN で、クールダウンはまだ終わっていません。新しい呼び出しはどうなりますか？',
        o: ['3 回リトライされる', 'クールダウンが終わるまで待つ', 'API を呼ばずに、すぐフォールバックを返す', 'ブレーカーを HALF_OPEN に移す'],
        a: 2,
        why: 'それが OPEN の目的、つまりフェイルファストです。レッスンでは、r5 と r6 の待ち時間は 0 s で、不調な API への呼び出しも 0 回でした。'
      },
      {
        q: 'HALF_OPEN で、1 回だけのプローブ呼び出しが失敗しました。次に何が起きますか？',
        o: ['ブレーカーが閉じる', '失敗カウントがリセットされ、呼び出しが再び流れる', 'プローブが永遠にリトライされる', 'ブレーカーが再び開き、新しいクールダウンが始まる'],
        a: 3,
        why: 'プローブが失敗したということは、サービスはまだ壊れているので、ブレーカーは OPEN に戻ります。コードでは <code>state != State.CLOSED</code> がこのケースを捕まえます。'
      },
      {
        q: 'やみくもにリトライすると<b>安全ではない</b>呼び出しはどれですか？',
        o: ['送料を GET する', 'べき等キーなしで POST「このカードに請求」', '設定ファイルを読む', 'ヘルスチェックのエンドポイントを呼ぶ'],
        a: 1,
        why: '最初の請求は通ったのに応答が失われた場合、リトライすると顧客に二重請求します。べき等な呼び出しだけをリトライするか、べき等キーを送ります。'
      }
    ],
    tryit: {
      task: '<b>指数バックオフ</b>付きの <code>retry(op, tries, baseMs)</code> を書きましょう。試行の間に <code>baseMs</code>、次に 2 倍、次に 4 倍待ちます。最初に成功した結果を返します。すべての試行が失敗したら、最後の例外を投げ直します。最後の試行の後は sleep しません。',
      hint: '<code>baseMs &lt;&lt; i</code> で待ち時間が毎回 2 倍になります。最後の例外はループの外の変数に保持します。',
      solution: [
        'static <T> T retry(Supplier<T> op,',
        '        int tries, long baseMs) {',
        '    RuntimeException last = null;',
        '    for (int i = 0; i < tries; i++) {',
        '        try {',
        '            return op.get();',
        '        } catch (RuntimeException e) {',
        '            last = e;',
        '            if (i < tries - 1)',
        '                sleep(baseMs << i);',
        '        }',
        '    }',
        '    throw last;   // tries は 1 以上であること',
        '}',
        '',
        'static void sleep(long ms) {',
        '    try { Thread.sleep(ms); }',
        '    catch (InterruptedException e) {',
        '        Thread.currentThread().interrupt();',
        '    }',
        '}',
        '// retry(api::rates, 3, 100) の待ち時間は',
        '// 試行の間に 100 ms、次に 200 ms'
      ].join('\n'),
      lang: 'java'
    }
  },

  'pt-event-bus': {
    quiz: [
      {
        q: 'バスを導入した後、チェックアウトはいくつのものに依存していますか？',
        o: ['3', '4', '0', '1 つ：バス'],
        a: 3,
        why: 'チェックアウトは <code>OrderPlaced</code> を発行するだけです。email、stats、stock、points のことはもう知りません。'
      },
      {
        q: '火曜日の障害で、stock が実行されなくなったのはなぜですか？',
        o: ['stats が例外を投げ、try/catch がなかったので、stock の実行前に例外がループを抜けた', 'バスが stock の購読を失った', 'stock が email より遅かった', 'イベントレコードの形が変わった'],
        a: 0,
        why: 'ハンドラーは 1 つのループで順に実行されます。2 つ目のハンドラーで捕まえられなかった例外がループを終わらせるので、3 つ目は実行されません。40 件中 37 件の注文で在庫が確保されませんでした。'
      },
      {
        q: '修正後、ハンドラーが失敗したイベントはどうなりますか？',
        o: ['削除される', 'デッドレターリストに入り、後でリトライされる', 'すべてのハンドラーに再送される', 'チェックアウトが顧客にエラーを表示する'],
        a: 1,
        why: '各ハンドラーは専用の try/catch で隔離されています。失敗は記録され、ほかのハンドラーは実行され続け、stats が直ればイベントをリトライできます。'
      },
      {
        q: 'ハンドラーの所要時間は 120、15、40、25 ms で、バスは同期です。<code>publish()</code> にはどれだけかかりますか？',
        o: ['120 ms', '25 ms', '200 ms', '50 ms'],
        a: 2,
        why: '同期バスはチェックアウトのスレッドでハンドラーを順に実行します：120 + 15 + 40 + 25 = 200 ms。email をキューに移すと 80 ms に短縮されます。'
      }
    ],
    tryit: {
      task: 'デッドレターをリトライ可能にしましょう。各失敗を文字列ではなく <code>Failed(handler, event)</code> レコードとして保存し、<code>retryDead()</code> を追加します。失敗したペアをそれぞれ 1 回試し、まだ失敗するものだけを残して、残りの件数を返します。',
      hint: 'try/catch を小さな <code>deliver(h, e)</code> メソッドに移します。<code>retryDead()</code> では、リストをコピーしてからクリアし、コピーをそれぞれもう一度配信します。',
      solution: [
        'record Failed(Handler h, Object e) {}',
        'final List<Failed> dead = new ArrayList<>();',
        '',
        'void publish(Object e) {',
        '    for (Handler h : subs.getOrDefault(',
        '            e.getClass(), List.of()))',
        '        deliver(h, e);',
        '}',
        'private void deliver(Handler h, Object e) {',
        '    try { h.handle(e); }',
        '    catch (RuntimeException ex) {',
        '        dead.add(new Failed(h, e));',
        '    }',
        '}',
        'int retryDead() {',
        '    var todo = List.copyOf(dead);',
        '    dead.clear();',
        '    for (Failed f : todo)',
        '        deliver(f.h(), f.e());',
        '    return dead.size();   // まだ失敗しているもの',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'pt-anti-patterns': {
    quiz: [
      {
        q: '1 つのクラスしか作れないファクトリーは、何の例ですか？',
        o: ['開放/閉鎖原則', 'スレッドセーフな Singleton', '疑わしき一般化：まだ本当の選択肢がないのに手順だけが増えている', '依存性の注入'],
        a: 2,
        why: '読み手にとってホップが 1 つ増えるのに、今日は何の選択肢も提供しません。2 つ目か 3 つ目の製品が本当に現れたときにファクトリーを追加します。'
      },
      {
        q: 'testMember と testPrice が不安定だったのはなぜですか？',
        o: ['割引の計算が間違っていた', '可変の Singleton を共有していたので、結果が実行順に依存した', 'JUnit がテストごとに別スレッドで実行する', 'ファクトリーが毎回新しいオブジェクトを返した'],
        a: 1,
        why: 'testMember は <code>Settings.INSTANCE.rate</code> を 50 にして、元に戻しませんでした。testPrice は単独では通りましたが、2 番目に実行すると落ちました。'
      },
      {
        q: 'レッスンでは、Strategy の元が取れ始めるのはいつだと言っていますか？',
        o: ['3 つ目の異なる形のルールが現れたとき', '最初のルールを書いた時点ですぐ', 'ルールの割合が変わったとき', '決して取れない：常に switch を使う'],
        a: 0,
        why: '割合が違うだけなら、引数が新しいだけの同じ関数です。割合、3 冊買うと 2 冊分、まとめ買いの段階は 3 つの形であり、そこでようやくインターフェースが役に立ちます。'
      },
      {
        q: '不安定なテストを直したのはどの変更ですか？',
        o: ['テストをアルファベット順に実行する', '<code>Settings</code> を enum にする', '2 つ目の strategy クラスを追加する', '率を純粋関数の引数として渡す'],
        a: 3,
        why: '共有状態がなければ、各テストが自分の入力を持ち込むので、どの順でも通ります。順番を固定しても問題を隠すだけです。'
      }
    ],
    tryit: {
      task: '7 か月目になり、ルールの形が 3 つそろいました：割合引き、「3 冊買うと 2 冊分」、10 冊を超える注文は 5% 引き。<code>total(unit, qty)</code> を持つ <code>Rule</code> インターフェースと、3 つのルールをラムダで書きましょう。確認：1000 セントの本 4 冊は、10% 引きで 3600、3 冊買うと 2 冊分で 3000。まとめ買いルールで 12 冊なら 11400 です。',
      hint: 'メソッドが 1 つのインターフェースはラムダで書けます：<code>(u, q) -&gt; …</code>。3 冊買うと 2 冊分では、3 冊ごとに 1 冊が無料なので、<code>q - q / 3</code> 冊分を払います。',
      solution: [
        'interface Rule {',
        '    int total(int unit, int qty);',
        '}',
        'static Rule pct(int p) {',
        '    return (u, q) -> u * q * (100-p) / 100;',
        '}',
        'static final Rule BUY3PAY2 =',
        '    (u, q) -> u * (q - q / 3);',
        'static final Rule BULK = (u, q) ->',
        '    q > 10 ? u * q * 95 / 100 : u * q;',
        '',
        'pct(10).total(1000, 4);    // 3600',
        'BUY3PAY2.total(1000, 4);   // 3000',
        'BULK.total(1000, 12);      // 11400'
      ].join('\n'),
      lang: 'java'
    }
  }
});
