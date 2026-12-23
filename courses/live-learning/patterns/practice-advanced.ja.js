/* Design Patterns — "Check yourself" quizzes and "Try it" tasks for the Advanced lessons
 * (command, dependency-injection, proxy). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  command: {
    quiz: [
      {
        q: 'レッスンでは、"Hi" を追加、" all" を追加、元に戻す、やり直す、元に戻す、最後に "!" を追加、の順に実行します。最終的にドキュメントの内容はどうなりますか？',
        o: ['"Hi!"', '"Hi all!"', '"Hi all"', '"!"'],
        a: 0,
        why: '最後の「元に戻す」で " all" が削除され、Redo スタックで待機します。続いて新しい "!" コマンドが実行され、Redo スタックをクリアするので、" all" は完全に失われます。'
      },
      {
        q: '<code>run()</code> が <code>redo.clear()</code> を呼ぶのはなぜですか？',
        o: ['コマンドのたびにメモリを解放するため', 'Redo スタックが空でないと <code>execute()</code> が失敗するため', '新しい操作で履歴の新しい分岐が始まり、古いやり直しの手順が合わなくなるため', '次の「元に戻す」を速くするため'],
        a: 2,
        why: 'やり直しは、現在の地点より後に行った操作を再実行します。何か新しい操作をすると、その古い「未来」の操作は、もう存在しない履歴に属することになります。'
      },
      {
        q: 'インボーカー（<code>Editor</code>）は、コマンドについて何を知っている必要がありますか？',
        o: ['どのレシーバーをどう変更するか', '<code>execute()</code> と <code>undo()</code> を持っていることだけ', '追加するテキストの正確な内容', '何も知らなくてよい（コマンドを呼ばないから）'],
        a: 1,
        why: 'インボーカーが依存するのは <code>Command</code> インターフェースだけです。レシーバーとデータは、コマンドオブジェクト自身が覚えています。'
      },
      {
        q: '次に元に戻すコマンドを決めるために、エディターはどのデータ構造を使いますか？',
        o: ['キュー：先入れ先出し', 'テキストをキーにしたマップ', 'ソート済みの木', 'スタック：後入れ先出し'],
        a: 3,
        why: '最も新しいコマンドが最初に元に戻されます。コードは <code>push()</code> と <code>pop()</code> で <code>Deque</code> を使っており、これはスタックです。'
      }
    ],
    tryit: {
      task: 'コマンドのリストを保持する <code>Macro</code> コマンドを書いてください。<code>execute()</code> はそれらを順番に実行し、<code>undo()</code> は<b>逆</b>順に元に戻します。これで、エディターで 1 回元に戻すとグループ全体が取り消されるはずです。',
      hint: 'コンストラクタでリストをコピーします。undo では <code>steps.size() - 1</code> から 0 まで逆にループします。',
      solution: [
        'class Macro implements Command {',
        '    private final List<Command> steps;',
        '    Macro(List<Command> steps) {',
        '        this.steps = List.copyOf(steps);',
        '    }',
        '    public void execute() {',
        '        for (Command c : steps) c.execute();',
        '    }',
        '    public void undo() {',
        '        for (int i = steps.size() - 1;',
        '                i >= 0; i--)',
        '            steps.get(i).undo();',
        '    }',
        '}',
        '',
        'ed.run(new Macro(List.of(',
        '    new Append(doc, "Hi"),',
        '    new Append(doc, " all"))));',
        'ed.undo();   // removes both: doc is ""'
      ].join('\n'),
      lang: 'java'
    }
  },

  'dependency-injection': {
    quiz: [
      {
        q: '「変更前」の <code>OrderService</code> は、なぜ本物のメールを送らずに単体テストできなかったのですか？',
        o: ['<code>Mailer</code> がインターフェースだったから', 'コンストラクタが private だったから', '<code>place()</code> が static だったから', '自分で <code>new</code> を使って <code>SmtpMailer</code> を作っていたので、テストで差し替えられなかったから'],
        a: 3,
        why: '依存オブジェクトがクラスの内部で作られていました。テストにはそれをフェイクに差し替える手段がないので、どのテストも本物の SMTP サーバーと通信してしまいます。'
      },
      {
        q: '本物のオブジェクトは、どこで作られ、つなぎ合わされますか？',
        o: ['<code>OrderService</code> の内部', 'コンポジションルート（<code>main()</code> や DI コンテナなど）', '<code>Mailer</code> インターフェースの中', '単体テストの中だけ'],
        a: 1,
        why: '具象クラスを知っているのは、コンポジションルートという 1 か所だけです。それ以外の場所はインターフェースを要求するだけです。'
      },
      {
        q: '変更後、<code>OrderService</code> が依存しているのは何ですか？',
        o: ['<code>Mailer</code> インターフェースだけ', '<code>SmtpMailer</code>', '<code>FakeMailer</code>', 'SMTP サーバーのアドレス'],
        a: 0,
        why: 'フィールドとコンストラクタはインターフェース型を使います。SMTP とフェイクのどちらのメーラーを受け取るかは、外側で決まります。'
      },
      {
        q: 'テストの <code>assert fake.sent == 1</code> は何を証明しますか？',
        o: ['SMTP サーバーが動いていること', 'メール本文のつづりが正しいこと', '<code>place()</code> がネットワークなしで、メーラーにちょうど 1 回送信を依頼したこと', 'コンストラクタが実行されたこと'],
        a: 2,
        why: 'フェイクは呼び出しを記録するだけです。テストは <code>OrderService</code> の振る舞いを、高速かつオフラインで確認します。'
      }
    ],
    tryit: {
      task: '<code>Greeter.greet()</code> は、12:00 より前なら "Good morning"、それ以降なら "Good afternoon" を返します。<code>LocalTime.now()</code> を直接呼んでいるので、テスト結果が時刻に左右されます。時計をコンストラクタから <code>Supplier&lt;LocalTime&gt;</code> として注入し、固定した時刻で両方の返り値をテストしてください。',
      hint: '本番では <code>LocalTime::now</code> を渡します。テストでは <code>() -&gt; LocalTime.of(9, 0)</code> のようなラムダを渡します。',
      solution: [
        'class Greeter {',
        '    private final Supplier<LocalTime> now;',
        '    Greeter(Supplier<LocalTime> now) {',
        '        this.now = now;',
        '    }',
        '    String greet() {',
        '        return now.get().getHour() < 12',
        '            ? "Good morning"',
        '            : "Good afternoon";',
        '    }',
        '}',
        '',
        '// 本番',
        'var g = new Greeter(LocalTime::now);',
        '// テスト：時刻を固定、待ち時間なし',
        'var am = new Greeter(',
        '    () -> LocalTime.of(9, 0));',
        'assert am.greet().equals("Good morning");',
        'var pm = new Greeter(',
        '    () -> LocalTime.of(15, 0));',
        'assert pm.greet()',
        '    .equals("Good afternoon");'
      ].join('\n'),
      lang: 'java'
    }
  },

  proxy: {
    quiz: [
      {
        q: 'alice の<b>最初の</b> <code>load()</code> では何が起こりますか？',
        o: ['プロキシがキャッシュ済みのピクセルを返す', 'プロキシが <code>SecurityException</code> をスローする', 'アクセスをチェックしてから <code>HdImage</code> を遅延生成し、ピクセルをキャッシュする', '何も新しく起こらない（<code>HdImage</code> はコンストラクタで作成済み）'],
        a: 2,
        why: '本物のオブジェクトは、初めて必要になったときにだけ作られます（遅延生成）。その後プロキシがピクセルを保持するので、次の呼び出しは高速です。'
      },
      {
        q: 'guest の呼び出しが <code>HdImage</code> に届かないのはなぜですか？',
        o: ['アクセスチェックが先に実行され、例外をスローするから', 'キャッシュが空だから', '<code>HdImage</code> クラスが private だから', 'guest が別のインターフェースを保持しているから'],
        a: 0,
        why: 'プロキシは何よりも先に <code>canView()</code> をチェックします。そのため、アクセス権のないユーザーに対しては、高コストなオブジェクトに一切触れません。'
      },
      {
        q: 'プロキシを使っても、クライアントのコードが変わらないのはなぜですか？',
        o: ['プロキシが <code>HdImage</code> を継承しているから', 'プロキシが画像ファイルをコピーするから', 'クライアントがリフレクションを使うから', 'プロキシが同じ <code>Image</code> インターフェースを実装しているから'],
        a: 3,
        why: 'クライアントが保持しているのは <code>Image</code> です。そのインターフェースを持つクラスなら何でも当てはまるので、プロキシが本物のオブジェクトの代わりになれます。'
      },
      {
        q: '次のうち、プロキシの通常の役割<b>ではない</b>ものはどれですか？',
        o: ['重いオブジェクトを必要になったときだけ作る', 'クライアントのためにインターフェースへ新しいメソッドを追加する', '結果をキャッシュする', 'アクセスをチェックする'],
        a: 1,
        why: 'プロキシはインターフェースをまったく同じに保ち、本物のオブジェクトへのアクセスを制御します。インターフェースを変えるのは Adapter の役割です。'
      }
    ],
    tryit: {
      task: '<code>interface Rates { double rate(String to); }</code> に対するキャッシュプロキシ <code>CachedRates</code> を書いてください。ある通貨の最初の呼び出しは本物のサービスに問い合わせ、同じ通貨の以降の呼び出しはマップから返します。本物の呼び出し回数を数えて確認してください。',
      hint: '<code>Map.computeIfAbsent(key, real::rate)</code> は、キーがないときだけ本物のサービスを呼びます。',
      solution: [
        'interface Rates { double rate(String to); }',
        '',
        'class CachedRates implements Rates {',
        '    private final Rates real;',
        '    final Map<String, Double> cache =',
        '        new HashMap<>();',
        '    CachedRates(Rates real) {',
        '        this.real = real;',
        '    }',
        '    public double rate(String to) {',
        '        return cache.computeIfAbsent(to,',
        '            real::rate);',
        '    }',
        '}',
        '',
        'int[] calls = {0};',
        'Rates slow = to -> {',
        '    calls[0]++; return 1.1; };',
        'Rates r = new CachedRates(slow);',
        'r.rate("EUR"); r.rate("EUR"); r.rate("JPY");',
        'System.out.println(calls[0]);   // 2'
      ].join('\n'),
      lang: 'java'
    }
  }
});
