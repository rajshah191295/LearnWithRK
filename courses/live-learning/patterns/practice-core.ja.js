/* Design Patterns — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  singleton: {
    quiz: [
      {
        q: 'レッスンでは Client A、B、C がそれぞれ <code>Config.getInstance()</code> を呼びます。その後、<code>Config</code> オブジェクトはいくつ存在しますか？',
        o: ['3 つ（クライアントごとに 1 つ）', '1 つ', '誰かが <code>new Config()</code> を呼ぶまで 0', '2 つ（最初の呼び出しで予備も作られる）'],
        a: 1,
        why: 'static のスロットが空なのは最初の呼び出しのときだけなので、そのときにオブジェクトが作られます。以降の呼び出しはすべて同じ参照を返すため、3 つのクライアントはどれも 1 つのオブジェクトを指します。'
      },
      {
        q: 'クラスの外で <code>new Config()</code> を書くと、なぜコンパイルエラーになるのですか？',
        o: ['<code>Config</code> がインターフェースだから', 'クラスに <code>final</code> が付いているから', 'static フィールドが <code>private</code> だから', 'コンストラクタが <code>private</code> だから'],
        a: 3,
        why: 'private コンストラクタはクラスの内側からしか呼べません。そのため、オブジェクトを得る方法は <code>getInstance()</code> だけです。'
      },
      {
        q: '遅延初期化の <code>if (instance == null) instance = new Config();</code> というチェックには、どんな危険がありますか？',
        o: ['2 つのスレッドが同時にチェックを通過し、オブジェクトが 2 つ作られる', '常に新しいオブジェクトが作られる', 'オブジェクトを返せなくなる', 'コンストラクタが public になる'],
        a: 0,
        why: '同期しないと、2 つのスレッドがどちらも <code>null</code> を見る可能性があります。より安全な形は、<code>enum</code> シングルトン、ホルダーイディオム、または <code>volatile</code> を使ったダブルチェックロッキングです。'
      },
      {
        q: '多くのチームが、手書きの Singleton より依存性の注入を好むのはなぜですか？',
        o: ['Singleton はメモリを多く使うから', 'DI を使うとオブジェクトの読み込みが速くなるから', 'Singleton は呼び出し側が自分で取りに行くグローバル状態なので、テストで差し替えにくいから', 'Singleton はメソッドを持てないから'],
        a: 2,
        why: '<code>getInstance()</code> を呼ぶ呼び出し側は、具象クラスに縛られます。DI でもコンテナがインスタンスを 1 つだけ作りますが、コードはそれを受け取るだけなので、テストではフェイクを渡せます。'
      }
    ],
    tryit: {
      task: '<code>Config</code> を、定数 <code>INSTANCE</code> を 1 つだけ持つ <code>enum</code> を使ったスレッドセーフなシングルトンに書き直してください。値が <code>"dark"</code> の <code>theme</code> フィールドと、ゲッター <code>theme()</code> を持たせます。そのうえで、2 回取得すると同じオブジェクトが返ることを示してください。',
      hint: 'enum の定数は、JVM によってちょうど 1 回だけ、多数のスレッドがあっても安全に作られます。フィールドとメソッドは、enum の本体で定数とセミコロンの後に書きます。',
      solution: [
        'enum Config {',
        '    INSTANCE;',
        '    private final String theme = "dark";',
        '    String theme() { return theme; }',
        '}',
        '',
        'Config a = Config.INSTANCE;',
        'Config b = Config.INSTANCE;',
        'System.out.println(a == b);   // true',
        'System.out.println(a.theme()); // dark'
      ].join('\n'),
      lang: 'java'
    }
  },

  factory: {
    quiz: [
      {
        q: 'レッスンで、クライアントの変数 <code>s</code> の型は何ですか？',
        o: ['<code>Circle</code>', '<code>ShapeFactory</code>', '<code>Shape</code>', '<code>Object</code>'],
        a: 2,
        why: 'クライアントが知っているのは <code>Shape</code> インターフェースだけです。ファクトリーは <code>Circle</code> か <code>Square</code> を返しますが、型はただの <code>Shape</code> です。'
      },
      {
        q: 'レッスンのコードで、<code>ShapeFactory.create("triangle")</code> は何をしますか？',
        o: ['<code>IllegalArgumentException</code> をスローする', '<code>null</code> を返す', '<code>Circle</code> を返す', '新しい <code>Triangle</code> クラスを作る'],
        a: 0,
        why: 'switch の <code>default</code> 分岐が例外をスローします。そのため、未知の型は間違った値を返さず、はっきりと失敗します。'
      },
      {
        q: '<code>Hexagon</code> クラスを追加します。どのコードを変更する必要がありますか？',
        o: ['図形を描くすべてのクライアント', '<code>Shape</code> インターフェース', 'まったく増えない', 'ファクトリーだけ（case を 1 つ追加）'],
        a: 3,
        why: '生成ロジックは 1 か所にまとまっています。クライアントは引き続き <code>create(type)</code> を呼んで <code>Shape</code> を使うので、新しいクラスを知るのはファクトリーだけです。'
      },
      {
        q: 'レッスンで示したファクトリーの主な利点は何ですか？',
        o: ['オブジェクトのメモリサイズが小さくなる', 'クライアントが <code>new Circle()</code> を書かないので、具象クラスに依存しない', 'オブジェクトが 1 つだけであることを保証する', '実行時に図形のクラスを変えられる'],
        a: 1,
        why: 'ファクトリーは具象クラスをインターフェースの背後に隠します。オブジェクトをちょうど 1 つにするのは Singleton の役割で、Factory の役割ではありません。'
      }
    ],
    tryit: {
      task: 'ファクトリーに <code>Triangle</code> を追加してください。さらに、<code>create</code> が型名を大文字・小文字を問わず（<code>"Circle"</code>、<code>"SQUARE"</code>）受け付け、未知の型には引き続き例外をスローするように変更してください。',
      hint: '<code>class Triangle implements Shape</code> を書き、<code>case</code> を 1 つ追加し、<code>type.toLowerCase()</code> で switch します。',
      solution: [
        'class Triangle implements Shape {',
        '    public void draw() {',
        '        System.out.println("triangle");',
        '    }',
        '}',
        '',
        '// ShapeFactory クラスの中:',
        'static Shape create(String type) {',
        '    return switch (type.toLowerCase()) {',
        '        case "circle" -> new Circle();',
        '        case "square" -> new Square();',
        '        case "triangle" -> new Triangle();',
        '        default -> throw new',
        '            IllegalArgumentException(type);',
        '    };',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  observer: {
    quiz: [
      {
        q: 'サブジェクト（<code>Station</code>）は、オブザーバーについて何を保持していますか？',
        o: ['各オブザーバーのクラス名', '各オブザーバーの画面のコピー', '何も保持しない（オブザーバーがポーリングする）', '<code>Observer</code> を実装したオブジェクトのリスト'],
        a: 3,
        why: '<code>subs</code> は <code>List&lt;Observer&gt;</code> です。Station が知っているのは、各要素に <code>update(int)</code> メソッドがあることだけです。'
      },
      {
        q: '<code>st.unsubscribe(tv)</code> と <code>st.setTemp(30)</code> の後、テレビには何が表示されますか？',
        o: ['30°', '25°（最後の値）', '20°（初期値）', 'エラーになる'],
        a: 1,
        why: 'テレビは 2 回目の変更の前にリストから外れたので、<code>setTemp(30)</code> がその <code>update()</code> を呼ぶことはありません。25° のまま表示し続けます。'
      },
      {
        q: '新しい値を実際にすべての購読者へ送り届けるのはどの行ですか？',
        o: ['<code>subs.add(o);</code>', '<code>st.subscribe(phone);</code>', 'ループ内の <code>o.update(t);</code>', '<code>List&lt;Observer&gt; subs = new ArrayList&lt;&gt;();</code>'],
        a: 2,
        why: '<code>setTemp</code> はリストをループし、各オブザーバーの <code>update(t)</code> を呼びます。この呼び出しが通知です。'
      },
      {
        q: '長時間動くアプリで Observer によくあるバグは…',
        o: ['購読解除しないオブザーバーをサブジェクトが保持し続けること（メモリリーク）', 'オブザーバーが少なすぎること', 'サブジェクトが各オブザーバーのクラスを知っていること', 'オブザーバーが <code>setTemp</code> を呼ぶのが遅すぎること'],
        a: 0,
        why: 'サブジェクトのリストは強参照を保持します。閉じたのに購読解除していない画面はメモリに残り、更新を受け取り続けます。'
      }
    ],
    tryit: {
      task: '何も変わらないときは処理を省くように Station を変更してください。<code>setTemp</code> は、新しい温度が現在の温度と異なる場合だけ通知します。さらに、<code>"temp is 25"</code> と出力する <code>Logger</code> オブザーバーを追加してください。',
      hint: '<code>temp</code> フィールドを持たせます。<code>t == temp</code> のときは早めに return し、そうでなければ値を保存してループします。<code>Observer</code> のメソッドは 1 つなので、ラムダでも書けます。',
      solution: [
        'class Station {',
        '    List<Observer> subs = new ArrayList<>();',
        '    private int temp = 20;',
        '    void subscribe(Observer o) {',
        '        subs.add(o);',
        '    }',
        '    void setTemp(int t) {',
        '        if (t == temp) return;  // no change',
        '        temp = t;',
        '        for (Observer o : subs) o.update(t);',
        '    }',
        '}',
        '',
        'Station st = new Station();',
        'st.subscribe(t ->',
        '    System.out.println("temp is " + t));',
        'st.setTemp(25);   // prints temp is 25',
        'st.setTemp(25);   // prints nothing'
      ].join('\n'),
      lang: 'java'
    }
  },

  strategy: {
    quiz: [
      {
        q: 'レッスンで、<code>Navigator.route(trip)</code> は何をしますか？',
        o: ['差し込まれている戦略に処理を委譲する：<code>strategy.build(t)</code>', '<code>if</code> 文で戦略の種類を調べる', '常に車のルートを使う', '3 つのルートをすべて作り、最短のものを選ぶ'],
        a: 0,
        why: 'コンテキストは <code>Strategy</code> を 1 つ保持し、その <code>build</code> を呼びます。それがどのクラスかを尋ねることはありません。'
      },
      {
        q: '実行時に車から自転車へ切り替えるために、コードが呼ぶのは…',
        o: ['<code>new Navigator(new Bike())</code>（古いものは捨てる）', '<code>Navigator</code> の新しいサブクラス', '<code>nav.setStrategy(new Bike())</code>', '<code>nav.route(bike)</code>'],
        a: 2,
        why: 'setter を 1 回呼ぶだけでアルゴリズムが入れ替わります。同じ <code>Navigator</code> オブジェクトが、新しい戦略でそのまま動き続けます。'
      },
      {
        q: '<code>Scooter</code> のルートを追加します。<code>Navigator</code> では何が変わりますか？',
        o: ['switch に <code>case</code> が 1 つ増える', 'フィールドが 1 つ増える', '<code>route</code> のオーバーロードが 1 つ増える', '何も変わらない（新しい <code>Strategy</code> クラスを書くだけ）'],
        a: 3,
        why: '各アルゴリズムはインターフェースの背後にある専用のクラスにあります。そのため、コンテキストは変更に対して閉じ、新しい戦略の追加に対して開いています。'
      },
      {
        q: 'モードごとに <code>Navigator</code> のサブクラスを作るのと比べて、Strategy は何が違いますか？',
        o: ['違いはない', 'Strategy はコンポジションを使うので、同じオブジェクトの振る舞いを実行時に変えられる', 'サブクラス化のほうが実行時に速く切り替えられる', 'Strategy には Singleton が必要になる'],
        a: 1,
        why: 'サブクラスでは、オブジェクトを作った時点で振る舞いが固定されます。戦略オブジェクトを保持する（コンポジション）と、いつでも差し替えられます。'
      }
    ],
    tryit: {
      task: '<code>Scooter</code> 戦略を追加してください。また、デフォルトとして <code>Walk</code> を持たせ、誰かが戦略を設定する前でも <code>Navigator</code> を安全に使えるようにします。そのうえで、デフォルトの場合とスクーターの場合でルートを作ってください。',
      hint: 'フィールドを初期化します：<code>private Strategy strategy = new Walk();</code>。<code>Scooter</code> は <code>build(Trip t)</code> を実装するだけで十分です。',
      solution: [
        'class Scooter implements Strategy {',
        '    public Route build(Trip t) {',
        '        return Route.via("bike lanes", t);',
        '    }',
        '}',
        '',
        'class Navigator {',
        '    private Strategy strategy = new Walk();',
        '    void setStrategy(Strategy s) {',
        '        strategy = s;',
        '    }',
        '    Route route(Trip t) {',
        '        return strategy.build(t);',
        '    }',
        '}',
        '',
        'nav.route(trip);              // walk',
        'nav.setStrategy(new Scooter());',
        'nav.route(trip);              // scooter'
      ].join('\n'),
      lang: 'java'
    }
  },

  decorator: {
    quiz: [
      {
        q: 'レッスンで、<code>Sugar(Milk(SimpleCoffee))</code> に対して <code>c.cost()</code> は何を返しますか？',
        o: ['2.00', '2.70', '2.50', '2.20'],
        a: 1,
        why: '中心が 2.00 を返し、戻る途中で Milk が 0.50 を足し（2.50）、Sugar が 0.20 を足して 2.70 になります。'
      },
      {
        q: '<code>Coffee</code> が期待される場所ならどこでも <code>Milk</code> を渡せるのはなぜですか？',
        o: ['Milk が同じ <code>Coffee</code> インターフェースを実装しているから', 'Milk が <code>SimpleCoffee</code> を継承しているから', 'Java が自動的に変換するから', 'Milk が Singleton だから'],
        a: 0,
        why: '各デコレーターは、包む対象と同じインターフェースを実装します。そのため、呼び出し側は包まれたコーヒーと素のコーヒーを区別できません。'
      },
      {
        q: '<code>cost()</code> の実行時、呼び出しはどの順番で伝わりますか？',
        o: ['まず中心、それから外側へ（内側への呼び出しはない）', '一番外側の層だけが動く', 'すべての層が同時に動く', '一番外側の層から中心へと内向きに進み、価格が外へ戻ってくる'],
        a: 3,
        why: '各層はまず <code>inner.cost()</code> を呼びます。中心が答えると、戻る途中で各層が自分の価格を足します。'
      },
      {
        q: 'サブクラスと比べて、Decorator はどんな問題を解決しますか？',
        o: ['オブジェクトを不変にする', 'インターフェースを不要にする', '組み合わせごとのサブクラス（MilkSugarCoffee、MilkMilkCoffee…）を作らずに済む', 'メソッド呼び出しを速くする'],
        a: 2,
        why: '層は実行時に任意の順番・任意の数で重ねられます。サブクラスでは、トッピングの組み合わせごとにクラスが必要になります。'
      }
    ],
    tryit: {
      task: '0.75 を足す <code>Syrup</code> デコレーターを書いてください。そのうえで、ミルクとシロップ <b>2 つ</b>を入れたコーヒーを作り、価格を出力します（4.00 になるはずです）。',
      hint: '<code>Milk</code> の形をまねます。<code>final Coffee inner</code> フィールド、それを受け取るコンストラクタ、<code>inner.cost() + 0.75</code> を返す <code>cost()</code> を用意し、2 回包みます。',
      solution: [
        'class Syrup implements Coffee {',
        '    private final Coffee inner;',
        '    Syrup(Coffee c) { inner = c; }',
        '    public double cost() {',
        '        return inner.cost() + 0.75;',
        '    }',
        '}',
        '',
        'Coffee c = new SimpleCoffee();  // 2.00',
        'c = new Milk(c);                // 2.50',
        'c = new Syrup(c);               // 3.25',
        'c = new Syrup(c);               // 4.00',
        'System.out.printf("%.2f%n", c.cost());'
      ].join('\n'),
      lang: 'java'
    }
  },

  adapter: {
    quiz: [
      {
        q: '<code>MicroAdapter</code> が実装しているインターフェースはどれですか？',
        o: ['<code>OldPhone</code>', '<code>UsbC</code> と <code>OldPhone</code> の両方', '<code>UsbC</code>（クライアントが期待するもの）', 'なし（ただのクラス）'],
        a: 2,
        why: 'アダプターはクライアントからは <code>UsbC</code> に見え、内部に <code>OldPhone</code> を保持しています。'
      },
      {
        q: 'アダプター内の <code>chargeUsbC()</code> は実際に何をしますか？',
        o: ['ノート PC を充電する', 'プラグが合わないので例外をスローする', '<code>OldPhone</code> クラスを書き換える', '<code>phone.chargeMicro()</code> を呼ぶ'],
        a: 3,
        why: '呼び出しを変換します。クライアントのメソッド名で入ってきて、レガシーのメソッドとして出ていきます。'
      },
      {
        q: 'ノート PC で古いスマホを充電できるようにするために、変更されたのはどのコードですか？',
        o: ['クライアントも <code>OldPhone</code> も変更せず、新しいアダプタークラスを追加しただけ', '<code>UsbC</code> インターフェース', '<code>OldPhone</code> クラス', 'クライアント'],
        a: 0,
        why: 'それが Adapter の要点です。両側はそのままで、小さなクラスが間に入ります。'
      },
      {
        q: 'Adapter と Decorator はどちらもオブジェクトを包みます。違いは何ですか？',
        o: ['Adapter は機能を追加し、Decorator はインターフェースを変える', 'Adapter はオブジェクトが提供するインターフェースを変え、Decorator は同じインターフェースのまま振る舞いを追加する', '違いはない', 'Decorator は 1 回しか包めない'],
        a: 1,
        why: 'アダプターはオブジェクトを別のインターフェースに合わせます。デコレーターはインターフェースを保ったまま、呼び出しの前後に処理を追加します。'
      }
    ],
    tryit: {
      task: 'レガシーの <code>OldThermometer</code> には <code>double readFahrenheit()</code> がありますが、アプリが期待しているのは <code>interface Celsius { double read(); }</code> です。古い温度計を変更せずにアプリで使えるように、<code>ThermoAdapter</code> を書いてください。',
      hint: '<code>Celsius</code> を実装し、古いオブジェクトを <code>final</code> フィールドに保持して、<code>read()</code> の中で変換します：<code>(f - 32) * 5 / 9</code>。',
      solution: [
        'interface Celsius { double read(); }',
        '',
        'class ThermoAdapter implements Celsius {',
        '    private final OldThermometer old;',
        '    ThermoAdapter(OldThermometer t) {',
        '        old = t;',
        '    }',
        '    public double read() {',
        '        double f = old.readFahrenheit();',
        '        return (f - 32) * 5 / 9;',
        '    }',
        '}',
        '',
        'Celsius c = new ThermoAdapter(oldThermo);',
        '// oldThermo の値は 77 F',
        'System.out.println(c.read());  // 25.0'
      ].join('\n'),
      lang: 'java'
    }
  }
});
