/* OOP track — "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'composition': {
    quiz: [
      {
        q: 'レッスンでは、アヒルは飛ぶ、泳ぐ、鳴くことができます。継承ツリーに <b>8 つのクラス</b>が必要になるのはなぜですか？',
        o: [
          'Java ではメソッドごとに 1 クラス必要だから',
          '各能力はオンかオフなので、3 つの能力で 2³ = 8 通りの組み合わせになり、それぞれにサブクラスが 1 つ必要だから',
          'インターフェースは常にクラス数を 2 倍にするから',
          'すべてのサブクラスには抽象的な親も必要だから'
        ],
        a: 1,
        why: 'is-a では、能力の組み合わせごとに独自のサブクラスになります：2 × 2 × 2 = 8。has-a なら、2 + 2 + 2 個の小さな部品ですべてをまかなえます。'
      },
      {
        q: '<code>swim()</code> が <code>FlySwimDuck</code> にコピー＆ペーストされたのはなぜですか？',
        o: [
          'Java のクラスはスーパークラスを 1 つしか継承できず、FlyingDuck と SwimmingDuck の両方からは継承できなかったから',
          'private メソッドは継承されないから',
          'swim() が final と宣言されていたから',
          'コンパイラがメソッドをすべてのサブクラスへ自動でコピーするから'
        ],
        a: 0,
        why: 'Java のクラスは単一継承です。FlySwimDuck は FlyingDuck を継承しているため、泳ぐコードは複製するしかありませんでした。'
      },
      {
        q: '<code>d.setFly(new NoFly())</code> は何を示していますか？',
        o: [
          '新しい Duck オブジェクトが作られる',
          'Duck クラスが新しいメソッド付きで再コンパイルされる',
          'NoFly が Duck のスーパークラスになる',
          '同じオブジェクトが、保持する部品を差し替えることで実行時に振る舞いを変える'
        ],
        a: 3,
        why: 'Duck は FlyBehavior フィールドを持っています。その部品を置き換えると d.fly() の動作が変わり、新しいクラスも新しいオブジェクトも不要です。'
      },
      {
        q: '<code>d.fly()</code> が実行されると、Duck は実際に何をしますか？',
        o: [
          '親の FlyingDuck から継承したコードを実行する',
          'まず instanceof で自分の型を調べる',
          '委譲する：保持している FlyBehavior 部品の fly() を呼ぶ',
          'fly() をオーバーライドするサブクラスがなければ例外をスローする'
        ],
        a: 2,
        why: 'コンポジションとは委譲のことです：void fly() { flyer.fly(); }。アヒルは差し込まれている部品に呼び出しを転送します。'
      }
    ],
    tryit: {
      task: 'コンポジションを使って、<code>Duck</code> に 3 つ目の能力「鳴く」を持たせましょう。<code>Loud</code> と <code>Mute</code> の 2 つの部品を持つ <code>QuackBehavior</code> インターフェースを書き、Duck にフィールドと <code>quack()</code> メソッドを追加して、Wings で飛び Mute なアヒルを作ります。',
      hint: 'FlyBehavior のパターンに従います：メソッドが 1 つのインターフェース、それを実装する小さなクラス、Duck の private フィールド、そして委譲するメソッドです。',
      solution: [
        'interface QuackBehavior { void quack(); }',
        'class Loud implements QuackBehavior {',
        '    public void quack() {',
        '        System.out.println("QUACK!");',
        '    }',
        '}',
        'class Mute implements QuackBehavior {',
        '    public void quack() { }',
        '}',
        'class Duck {',
        '    private FlyBehavior flyer;',
        '    private QuackBehavior quacker;',
        '    Duck(FlyBehavior f, QuackBehavior q) {',
        '        flyer = f; quacker = q;',
        '    }',
        '    void fly()   { flyer.fly(); }',
        '    void quack() { quacker.quack(); }',
        '}',
        'Duck d = new Duck(new Wings(), new Mute());',
        'd.quack();   // 何も出力されない'
      ].join('\n'),
      lang: 'java'
    }
  },
  'generics': {
    quiz: [
      {
        q: '<code>class Box&lt;T&gt;</code> の <code>T</code> とは何ですか？',
        o: [
          '存在しなければならない T という名前のクラス',
          '箱の中身を保持する変数',
          '型パラメータ：Box&lt;String&gt; のように、箱を使うときに埋められるプレースホルダー',
          '型チェックを無効にする Object の省略形'
        ],
        a: 2,
        why: 'T は「利用者が選ぶ何らかの型」を表します。Box&lt;String&gt; では、その箱について T が String に結び付きます。'
      },
      {
        q: '<code>b</code> が <code>Box&lt;String&gt;</code> のとき、<code>b.put(42)</code> はどうなりますか？',
        o: [
          '42 が格納され、後で ClassCastException で失敗する',
          '42 が自動で "42" に変換される',
          'オートボクシングにより動作する',
          'コンパイルできない：int は String と互換性がない'
        ],
        a: 3,
        why: 'ジェネリクスはチェックをコンパイル時に移します。javac が呼び出しを拒否するので、バグは実行時まで届きません。'
      },
      {
        q: '<code>String s = b.get();</code> にキャストが不要なのはなぜですか？',
        o: [
          'get() は T を返し、この箱では T が String なので、コンパイラが型を知っているから',
          'Java はすべての戻り値を自動でキャストするから',
          'String は final だから',
          'get() は Object を返し、Object は何でも保持できるから'
        ],
        a: 0,
        why: 'T が String に結び付いているので、get() は String を返すものとして型付けされます。ジェネリクス以前は、Object からキャストして祈るしかありませんでした。'
      },
      {
        q: 'Box&lt;String&gt; と Box&lt;Integer&gt; で <code>b.getClass() == c.getClass()</code> が <b>true</b> になるのはなぜですか？',
        o: [
          'どちらの箱も空だから',
          '型消去のため：実行時には Box クラスは 1 つしかなく、T は Object になる',
          'String と Integer が親クラスを共有しているから',
          '== は中身を比較するから'
        ],
        a: 1,
        why: 'Java は型引数をコンパイル時にチェックし、その後消去します。JVM はどの T に対しても 1 つの Box クラスを実行します。'
      }
    ],
    tryit: {
      task: '型が異なるかもしれない 2 つの値を保持し、getter <code>first()</code> と <code>second()</code> を持つジェネリッククラス <code>Pair&lt;A, B&gt;</code> を書きましょう。("Asha", 21) の <code>Pair&lt;String, Integer&gt;</code> を作り、キャストなしで両方の値を読み出します。',
      hint: 'クラスのヘッダーで 2 つの型パラメータを宣言します：<code>class Pair&lt;A, B&gt;</code>。フィールド、コンストラクタの引数、getter で A と B を使います。',
      solution: [
        'class Pair<A, B> {',
        '    private final A first;',
        '    private final B second;',
        '    Pair(A a, B b) {',
        '        first = a; second = b;',
        '    }',
        '    A first()  { return first; }',
        '    B second() { return second; }',
        '}',
        '',
        'Pair<String, Integer> p =',
        '        new Pair<>("Asha", 21);',
        'String name = p.first();   // キャスト不要',
        'int age = p.second();      // アンボクシング',
        '// p = new Pair<>(21, "Asha");',
        '// ✗ コンパイルエラー：型が違う'
      ].join('\n'),
      lang: 'java'
    }
  },
  'dependency-inversion': {
    quiz: [
      {
        q: 'Notifier の中の <code>private EmailSender email = new EmailSender();</code> の何が問題でしたか？',
        o: [
          'フィールドは new で作れない',
          'EmailSender が遅すぎる',
          'private フィールドなので、誰も alert() を呼べない',
          '上位の Notifier が 1 つの具象送信クラスに縛られる：SMS を追加するには編集が必要で、テストでフェイクに差し替えられない'
        ],
        a: 3,
        why: 'クラスの中で詳細を作るのは密結合です。Notifier は自分のコードを変えずには、変更もテストもできません。'
      },
      {
        q: '変更後、<code>Notifier</code> は何に依存していますか？',
        o: [
          'EmailSender と SmsSender の両方',
          'まったく増えない',
          'MessageSender インターフェースだけ',
          'main() メソッドだけ'
        ],
        a: 2,
        why: 'フィールドの型がインターフェースです。MessageSender を実装するクラスなら何でも差し込めます。'
      },
      {
        q: '具象の送信クラスは、どうやって Notifier に入りますか？',
        o: [
          'Notifier がグローバル変数から読む',
          'コンストラクタから渡される（コンストラクタインジェクション）',
          'Notifier が EmailSender を継承する',
          'インターフェースが自動で作る'
        ],
        a: 1,
        why: 'new Notifier(new SmsSender()) は詳細を外部から渡します。決めるのは呼び出し側で、Notifier はそれを使うだけです。'
      },
      {
        q: '依存関係はどういう意味で「逆転」しているのですか？',
        o: [
          '上位のコードが下位の送信クラスに依存するのではなく、下位の送信クラスが上位側の持つ抽象に依存する（実装する）ようになった',
          'クラスが逆の順番でコンパイルされる',
          'Notifier が alert() の前に send() を呼ぶようになった',
          'インターフェースが具象クラスを継承する'
        ],
        a: 0,
        why: '以前は、矢印が Notifier から EmailSender へ向いていました。今はどちらも MessageSender を向いているので、詳細が抽象に依存しています。'
      }
    ],
    tryit: {
      task: 'テスト用の <code>FakeSender</code> を追加しましょう。<code>MessageSender</code> を実装し、メッセージを送る代わりにすべてリストに保存します。そして <code>new Notifier(fake).alert("hi")</code> の後、リストにメッセージ "hi" がちょうど 1 つだけ残ることを示します。',
      hint: 'FakeSender は <code>List&lt;String&gt; sent</code> を持ち、<code>send()</code> でそこに追加します。Notifier 自体は一切変わりません。',
      solution: [
        'class FakeSender implements MessageSender {',
        '    final List<String> sent =',
        '            new ArrayList<>();',
        '    public void send(String m) {',
        '        sent.add(m);',
        '    }',
        '}',
        '',
        'FakeSender fake = new FakeSender();',
        'new Notifier(fake).alert("hi");',
        'System.out.println(fake.sent);',
        '// [hi]（メールは送信されていない）'
      ].join('\n'),
      lang: 'java'
    }
  }
});
