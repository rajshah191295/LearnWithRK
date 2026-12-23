/* OOP track — "Check yourself" quizzes and "Try it" tasks for the Real-world lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'op-refactor-god-class': {
    quiz: [
      {
        q: 'OrderService からメソッドを移す<b>前に</b>、チームは何をしましたか？',
        o: [
          '古いクラスを削除し、ゼロから書き直した',
          '今の振る舞いを固定するテストを書き、後のすべてのステップを確認できるようにした',
          'ファイルを同じ長さの 4 つのファイルに分割した',
          '1 か月間コミットを止めるよう全チームに頼んだ'
        ],
        a: 1,
        why: '特性テストが最初です。それがなければ、整理なのか振る舞いの変更なのか区別できません。'
      },
      {
        q: 'レッスンでは、どのメソッドを一緒にするかをどう決めましたか？',
        o: [
          'メソッド名のアルファベット順',
          'メソッドの長さ',
          'どのメソッドが public か',
          '担当する仕事（検証、価格計算、保存、通知）。これは変更を求める人とも一致する'
        ],
        a: 3,
        why: '各グループの変更理由は 1 つです。価格計算のメソッドは価格ルールが変わると一緒に変わるので、一緒に移します。'
      },
      {
        q: '先月の 10 件のコミットのうち 4 件は価格計算でした。分割後、価格の変更はいくつのクラスに触れますか？',
        o: [
          '1 つ：PriceCalculator',
          '2 つ：OrderService と PriceCalculator',
          '5 つのクラスすべて',
          '0：テストがカバーしているから'
        ],
        a: 0,
        why: '価格ルールはすべて PriceCalculator にあります。OrderService は price.total(o) を呼ぶだけなので変わりません。'
      },
      {
        q: '最後に残った OrderService の役割は何ですか？',
        o: [
          'バックアップとして税ルールをまだ持っている',
          'すべての注文をメモリに保存する',
          '調整役：place() が検証、計算、リポジトリ、通知を順に呼び出す',
          '何もしない：削除すべき'
        ],
        a: 2,
        why: '残ったクラスは薄い調整役です。4 つのヘルパーをコンストラクタで受け取り、業務ルールは持ちません。'
      }
    ],
    tryit: {
      task: 'このクラスは 2 つの仕事を混ぜています。メール送信の仕事を新しいクラス <code>WelcomeMailer</code> に抽出し、<code>UserService</code> がコンストラクタ引数を通じてそれを使うようにしましょう。<pre>class UserService {\n    void register(User u) {\n        db.insert(u);\n        String body = "Hi " + u.name();\n        smtp.send(u.email(), body);\n    }\n}</pre>',
      hint: 'メールの 2 行をメソッド <code>WelcomeMailer.send(User u)</code> に移します。UserService は <code>private final WelcomeMailer</code> フィールドを持ち、insert の後にそれを呼び出します。',
      solution: [
        'class WelcomeMailer {',
        '    private final Smtp smtp;',
        '    WelcomeMailer(Smtp s) { smtp = s; }',
        '    void send(User u) {',
        '        String body = "Hi " + u.name();',
        '        smtp.send(u.email(), body);',
        '    }',
        '}',
        'class UserService {',
        '    private final Db db;',
        '    private final WelcomeMailer mail;',
        '    UserService(Db d, WelcomeMailer m) {',
        '        db = d; mail = m;',
        '    }',
        '    void register(User u) {',
        '        db.insert(u);',
        '        mail.send(u);',
        '    }',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },
  'op-payment-module': {
    quiz: [
      {
        q: '古い設計で「後払い」を追加すると返金が壊れたのはなぜですか？',
        o: [
          'PayLater が誤った手数料を請求した',
          'インターフェースに返金メソッドがなかった',
          '型に対する同じ switch が 3 つのメソッドにあり、そのうち 1 つが更新されなかった',
          'Java は文字列で switch できない'
        ],
        a: 2,
        why: '多くの場所にコピーされた switch は、すべての場所で編集しなければなりません。1 つ見落とすのは簡単で、しかも実行時にしか発覚しません。'
      },
      {
        q: 'カード手数料 = セント × 290 / 10,000 + 30。$120.00（12,000 セント）の注文の手数料はいくらですか？',
        o: ['378 セント（$3.78）', '348 セント（$3.48）', '330 セント（$3.30）', '3,480 セント（$34.80）'],
        a: 0,
        why: '12,000 × 290 / 10,000 = 348 に固定の 30 を足して 378 セントです。'
      },
      {
        q: '手数料を <code>double</code> ではなく <code>long</code> のセント数で保存するのはなぜですか？',
        o: [
          'long は double よりメモリが少なくて済むから',
          'double は負の値になれないから',
          'インターフェースが整数しか許さないから',
          'double はほとんどの 10 進小数を正確に表せず、0.1 + 0.2 が 0.30000000000000004 になるから'
        ],
        a: 3,
        why: '2 進浮動小数点は 10 進の金額を丸めてしまいます。long の整数セント（または BigDecimal）なら正確なままです。'
      },
      {
        q: '新しい設計で、銀行振込のような 4 つ目の方式を追加するには何を変える必要がありますか？',
        o: [
          'Checkout.total() に新しい if 分岐が必要',
          'PaymentMethod を実装する新しいクラスを 1 つ書き、マップに登録する',
          '既存の決済クラスをすべて編集する必要がある',
          'PaymentMethod インターフェースに新しいメソッドが必要'
        ],
        a: 1,
        why: 'これが開放閉鎖の考え方です。システムは新しいクラスで拡張され、既存のコードは編集に対して閉じたままです。'
      }
    ],
    tryit: {
      task: '<code>BankPay</code> を追加しましょう：金額にかかわらず定額 100 セントの手数料です。登録して、<code>checkout.total("bank", 12000)</code> を計算します。',
      hint: 'インターフェースの 2 つのメソッドを実装します：<code>id()</code> は "bank" を、<code>fee()</code> は 100 を返します。その後 <code>byId.put("bank", new BankPay())</code> とします。',
      solution: [
        'class BankPay implements PaymentMethod {',
        '    public String id() { return "bank"; }',
        '    public long fee(long c) { return 100; }',
        '}',
        '',
        'Checkout checkout = new Checkout();',
        'for (PaymentMethod m : List.of(',
        '        new Card(), new Wallet(),',
        '        new BankPay()))',
        '    checkout.byId.put(m.id(), m);',
        'long t = checkout.total("bank", 12000);',
        '// t == 12100  ($121.00)'
      ].join('\n'),
      lang: 'java'
    }
  },
  'op-test-doubles': {
    quiz: [
      {
        q: 'LateFees がテストしやすいのはなぜですか？',
        o: [
          'メソッドを持たないから',
          'record であり、record は常に自動でテストされるから',
          'LocalDate.now() で日付を読むから',
          'Clock と Gateway を外部から受け取るため、テストが安全な代替品を渡せるから'
        ],
        a: 3,
        why: 'LateFees は自分で協調オブジェクトを作らないため、コンストラクタがシームとなり、テストはそこでテストダブルに差し替えられます。'
      },
      {
        q: '固定の時計は常に 3 月 10 日と答えます。これはどの種類のテストダブルですか？',
        o: ['モック', 'スタブ', 'スパイ', 'フェイクのデータベース'],
        a: 1,
        why: 'スタブは、テスト対象のコードが動くように決まった答えを返すだけです。何も記録や検証をしません。'
      },
      {
        q: '本の返却期限は 3 月 4 日で、今日は 3 月 10 日です。1 日 50¢ のとき、スパイには何が記録されますか？',
        o: ['[ ]（請求なし）', '[250]', '300 の請求が 1 回', '[6]'],
        a: 2,
        why: '6 日の延滞 × 50 = 300 セントが 1 回請求されるので、spy.calls は [300] です。'
      },
      {
        q: '返却期限が 3 月 12 日の本では、スパイのリストは空のままです。なぜですか？',
        o: [
          '延滞日数は −2 で、max(0, d) により延滞料が 0 になるため、charge() は呼ばれない',
          'スパイは少額を無視する',
          '時計のスタブが使われなかった',
          'テストが bill() を呼び忘れた'
        ],
        a: 0,
        why: '早く返すと日数は負になります。Math.max(0, d) がそれを 0 にし、if (fee > 0) のガードが請求をスキップします。'
      }
    ],
    tryit: {
      task: '12:00 より前は "Good morning"、以降は "Good afternoon" と言う <code>Greeter</code> のテストを書きましょう。Greeter が <code>Supplier&lt;LocalTime&gt;</code> を受け取るようにして、テストでは 09:30 を返すスタブを使えるようにします。',
      hint: '時刻の取得元をコンストラクタに渡します。テストでは、ラムダ <code>() -&gt; LocalTime.of(9, 30)</code> がスタブです。',
      solution: [
        'record Greeter(Supplier<LocalTime> now) {',
        '    String greet() {',
        '        return now.get().getHour() < 12',
        '                ? "Good morning"',
        '                : "Good afternoon";',
        '    }',
        '}',
        '',
        '@Test void morningGreeting() {',
        '    var g = new Greeter(',
        '            () -> LocalTime.of(9, 30));',
        '    assertEquals("Good morning",',
        '            g.greet());',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },
  'op-library-api': {
    quiz: [
      {
        q: '設計 A で、public な <code>cache</code> フィールドの型を変えると利用者が壊れるのはなぜですか？',
        o: [
          '37 件のアプリのどれもがそのフィールドを直接読み書きしている可能性があり、その型も約束の一部だから',
          'Java では HashMap が非推奨だから',
          'バージョン 1.0 以降はフィールドの型を変えられないから',
          'final クラスのフィールド変更はコンパイラが禁止しているから'
        ],
        a: 0,
        why: 'public なものはすべて API の一部です。外部のコードが依存している可能性があるため、変更するとそのコードが壊れます。'
      },
      {
        q: '設計 B が <code>ArrayList&lt;Rate&gt;</code> ではなく <code>List&lt;Rate&gt;</code> を返すのはなぜですか？',
        o: [
          'List は ArrayList より速いから',
          'ArrayList は public メソッドから返せないから',
          '呼び出し側はインターフェースだけに依存するので、ライブラリは呼び出し側を壊さずに別のリスト型へ切り替えられるから',
          'List は自動でソートされるから'
        ],
        a: 2,
        why: 'インターフェースを返せば具象クラスを隠したままにできます。そうすれば読み取り専用リストへの変更は破壊的変更になりません。'
      },
      {
        q: '設計 A のリリースは、予定した 5 つの変更のうち 4 つで利用者を壊します。セマンティックバージョニングでは、1.4.0 は何になりますか？',
        o: ['1.4.1', '2.0.0', '1.5.0', '1.4.0-beta'],
        a: 1,
        why: '破壊的変更には新しいメジャーバージョンが必要です：MAJOR.MINOR.PATCH → 2.0.0。'
      },
      {
        q: '設計 B は、誰も壊さずに <code>getRates()</code> を <code>rates()</code> へどう名前変更しますか？',
        o: [
          'メソッド名を変えて、利用者に更新を頼む',
          'getRates() を private にする',
          'getRates() をサブクラスへ移す',
          'rates() を追加し、getRates() は rates() を呼ぶ @Deprecated メソッドとして残して 2.0 で削除する'
        ],
        a: 3,
        why: '古いコードはコンパイルでき続け、新しい名前を案内する警告が出ます。古いメソッドを削除するのは次のメジャーバージョンです。'
      }
    ],
    tryit: {
      task: 'このクラスは内部を漏らしています。公開部分を小さくして設計し直しましょう：private フィールド、final クラス、静的ファクトリ、そして <code>List&lt;String&gt;</code> を返すメソッド。<pre>public class TagStore {\n    public ArrayList&lt;String&gt; tags =\n            new ArrayList&lt;&gt;();\n}</pre>',
      hint: 'フィールドを private にし、<code>add(String)</code> と <code>all()</code> を追加して、<code>List.copyOf(...)</code> で変更不可のコピーを返し、呼び出し側が内部を変えられないようにします。',
      solution: [
        'public final class TagStore {',
        '    private final List<String> tags =',
        '            new ArrayList<>();',
        '    private TagStore() { }',
        '    public static TagStore create() {',
        '        return new TagStore();',
        '    }',
        '    public void add(String tag) {',
        '        tags.add(tag);',
        '    }',
        '    public List<String> all() {',
        '        return List.copyOf(tags);',
        '    }',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  }
});
