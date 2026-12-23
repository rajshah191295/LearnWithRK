/* OOP track — "Check yourself" quizzes and "Try it" tasks for the Foundations (core) lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'class-object': {
    quiz: [
      { q: 'レッスンで、<code>new Car()</code> は何をしますか？',
        o: ['クラス Car を新しいファイルにコピーする',
          'Car の設計図から、自分専用の color と speed を持つ新しいオブジェクトを作る',
          '既存のすべての Car オブジェクトをデフォルト値に戻す',
          'クラス名を変数名に変更する'],
        a: 1, why: '<code>new</code> はクラスからオブジェクト（インスタンス）を作ります。各オブジェクトはインスタンスフィールドを自分専用に持ちます。' },
      { q: 'オブジェクト <code>a</code> と <code>b</code> はどちらも speed 0 から始まります。<code>a.drive()</code> の後、<code>b.speed</code> はいくつですか？',
        o: ['10：どちらも同じクラスから作られたから', '20', 'b.color によって変わる', '0：b は別のオブジェクトだから'],
        a: 3, why: '<code>drive()</code> が変更するのは、呼び出されたオブジェクトだけです。オブジェクト b は自分の状態を保つので、speed は 0 のままです。' },
      { q: '<code>class Car { String color; int speed; ... }</code> は、それだけで何を作りますか？',
        o: ['まだ車はない：すべての Car が持つフィールドとメソッドを記述するだけ',
          'Car という名前の Car オブジェクトが 1 つ',
          'フィールドごとに 1 つ、計 2 つの Car オブジェクト',
          'すべての変数が共有する、color が null で speed が 0 の Car オブジェクト'],
        a: 0, why: 'クラスは設計図です。オブジェクトが現れるのは、プログラムが <code>new</code> を呼んだときだけです。' },
      { q: 'レッスンのコード（<code>a = new Car()</code>、<code>b = new Car()</code>）の実行後、Car オブジェクトはいくつ存在しますか？',
        o: ['1 つ', 'なし', '2 つ', '3 つ：クラスも 1 つと数える'],
        a: 2, why: '<code>new Car()</code> 1 回につきオブジェクトが 1 つ作られるので、独立したオブジェクトが 2 つあります。' }
    ],
    tryit: {
      task: '<code>int count</code> フィールドと、1 を足すメソッド <code>inc()</code> を持つクラス <code>Counter</code> を書きましょう。カウンターを 2 つ作り、1 つ目で <code>inc()</code> を 2 回、2 つ目で 1 回呼んでから、両方の count を出力します。<code>2</code> と <code>1</code> が表示されるはずです。',
      hint: '<code>new Counter()</code> はそれぞれ別のオブジェクトなので、各オブジェクトが 0 から始まる自分の <code>count</code> を持ちます。',
      solution: [
        'class Counter {',
        '    int count;',
        '    void inc() { count += 1; }',
        '}',
        '',
        'Counter x = new Counter();',
        'Counter y = new Counter();',
        'x.inc();',
        'x.inc();',
        'y.inc();',
        'System.out.println(x.count);  // 2',
        'System.out.println(y.count);  // 1'
      ].join('\n'),
      lang: 'java'
    }
  },

  'constructor': {
    quiz: [
      { q: '<code>Student</code> のコンストラクタはいつ実行されますか？',
        o: ['プログラムの開始時に、クラス全体で 1 回',
          '<code>s.Student()</code> のように名前で呼んだときだけ',
          '<code>new Student(...)</code> がオブジェクトを作るたびに自動で',
          'オブジェクトが削除されるとき'],
        a: 2, why: 'コンストラクタは、<code>new</code> がメモリを確保した直後に、オブジェクトごとに 1 回実行されます。' },
      { q: 'レッスンで、コンストラクタ本体が実行される<b>前</b>、<code>age</code> はどんな値を持っていますか？',
        o: ['0：int フィールドのデフォルト値', '21', 'null', '値がないので、読むとエラーになる'],
        a: 0, why: 'フィールドはデフォルト値（0、false、null）から始まります。その後コンストラクタ本体が値を置き換えます。ここでは 21 です。' },
      { q: '<code>Student s = new Student("Asha", 21)</code> の後、変数 <code>s</code> には何が格納されていますか？',
        o: ['name と age のコピー', 'コンストラクタそのもの', 'クラス Student', 'ヒープ上の新しいオブジェクトを指す参照'],
        a: 3, why: 'クラス型の変数は参照を保持します。オブジェクト自体はヒープ上にあります。' },
      { q: '<code>Student</code> の正しいコンストラクタはどれですか？',
        o: ['<code>void Student(String n, int a) { ... }</code>',
          '<code>Student(String n, int a) { ... }</code>',
          '<code>static Student(String n, int a) { ... }</code>',
          '<code>int Student(String n, int a) { ... }</code>'],
        a: 1, why: 'コンストラクタはクラス名を持ち、戻り値の型が<b>ありません</b>。<code>void</code> を付けると普通のメソッドになります。' }
    ],
    tryit: {
      task: '<code>Student</code> に 2 つのコンストラクタを持たせましょう。<code>Student(String n, int a)</code> は年齢が負のとき <code>IllegalArgumentException</code> をスローします。<code>Student(String n)</code> はデフォルト年齢 18 で 1 つ目を再利用します。<code>new Student("Ken")</code> を作り、年齢を出力します。',
      hint: '<code>Student(String n)</code> の最初の文で <code>this(n, 18);</code> として、もう一方のコンストラクタを呼び出します。',
      solution: [
        'class Student {',
        '    String name;',
        '    int age;',
        '',
        '    Student(String n, int a) {',
        '        if (a < 0)',
        '            throw new IllegalArgumentException(',
        '                "age must be 0 or more");',
        '        name = n;',
        '        age = a;',
        '    }',
        '',
        '    Student(String n) {',
        '        this(n, 18);   // メインのコンストラクタを再利用',
        '    }',
        '}',
        '',
        'Student k = new Student("Ken");',
        'System.out.println(k.age);   // 18'
      ].join('\n'),
      lang: 'java'
    }
  },

  'encapsulation': {
    quiz: [
      { q: '<code>acc.balance = -500;</code> が失敗するのはなぜですか？',
        o: ['<code>balance</code> は private なので、クラスの外のコードは触れられない：コンパイルエラー',
          'double では負の数が許されない',
          '動作するが、警告が出る',
          'フィールドはコンストラクタの中でしか変更できない'],
        a: 0, why: '<code>private</code> により、フィールドは <code>BankAccount</code> の中でしか見えません。コンパイラがアクセスを拒否します。' },
      { q: 'レッスンの <code>deposit()</code> で、<code>acc.deposit(-20)</code> を呼ぶとどうなりますか？',
        o: ['残高が 20 減る',
          '例外でプログラムがクラッシュする',
          '何も起きない：<code>if (amt &gt; 0)</code> のチェックで拒否され、残高は変わらない',
          '残高が −20 になる'],
        a: 2, why: 'public メソッドがデータを守ります。正の金額だけが通ります。' },
      { q: '残高は 100 から始まります。<code>acc.deposit(50)</code> の後、<code>acc.getBalance()</code> は何を返しますか？',
        o: ['100', '150', '50', '−500'],
        a: 1, why: '50 &gt; 0 はチェックを通るので、残高は 100 + 50 = 150 になります。' },
      { q: 'カプセル化の主な利点は何ですか？',
        o: ['プログラムが速く動く',
          'getter が一切不要になる',
          'すべてのフィールドが読み取り専用になる',
          'クラスが自分のルールを 1 か所で強制するので、データが不正な状態にならない'],
        a: 3, why: 'すべての変更はクラスが管理するメソッドを通るため、そのルール（「負の入金は不可」など）が常に適用されます。' }
    ],
    tryit: {
      task: '<code>BankAccount</code> に <code>boolean withdraw(double amt)</code> を追加しましょう。<code>0 &lt; amt &lt;= balance</code> のときだけ成功し、成功したかどうかを返します。100 から始めて、<code>withdraw(30)</code>、次に <code>withdraw(500)</code> を試し、最後に残高を出力します。',
      hint: '先にルールをチェックし、早めに <code>return false</code> します。<code>balance</code> を変更するのはルールを満たしたときだけです。',
      solution: [
        'class BankAccount {',
        '    private double balance = 100;',
        '',
        '    public boolean withdraw(double amt) {',
        '        if (amt <= 0 || amt > balance)',
        '            return false;',
        '        balance -= amt;',
        '        return true;',
        '    }',
        '    public double getBalance() { return balance; }',
        '}',
        '',
        'BankAccount acc = new BankAccount();',
        'System.out.println(acc.withdraw(30));   // true',
        'System.out.println(acc.withdraw(500));  // false',
        'System.out.println(acc.getBalance());   // 70.0'
      ].join('\n'),
      lang: 'java'
    }
  },

  'abstraction': {
    quiz: [
      { q: '<code>CoffeeMachine</code> の外のコードがコーヒーを得るために知る必要があるのは何ですか？',
        o: ['boilWater、grindBeans、brew の順番',
          'ヒーターとポンプの仕組み',
          'private メソッドの名前',
          '<code>makeCoffee()</code> があることだけ'],
        a: 3, why: '抽象化は、1 つのシンプルなメソッドでマシンが<b>何を</b>するかを見せ、<b>どう</b>するかを隠します。' },
      { q: '<code>boilWater()</code>、<code>grindBeans()</code>、<code>brew()</code> が private なのはなぜですか？',
        o: ['private メソッドのほうが速く動くから',
          '呼び出し側が内部の手順に依存できなくなり、クラスがそれを自由に変えられるから',
          'Java ではヘルパーメソッドを private にする必要があるから',
          'オブジェクトの生成前に呼び出せるようにするため'],
        a: 1, why: '手順を隠すことで呼び出し側はシンプルなままになり、クラスは誰も壊さずに内部を変更できます。' },
      { q: 'マシンに新しいヒーターが付き、<code>boilWater()</code> が書き直されました。どの呼び出し側のコードを変える必要がありますか？',
        o: ['なし：呼び出し側は <code>makeCoffee()</code> しか使わない',
          '<code>makeCoffee()</code> を呼ぶすべての行',
          '朝に実行されるコードだけ',
          '同じパッケージ内のすべてのクラス'],
        a: 0, why: 'public メソッドは変わらないので、その裏側の変更は呼び出し側に届きません。' },
      { q: '抽象化とカプセル化はどう違いますか？',
        o: ['同じものの 2 つの呼び名',
          '抽象化はインターフェースだけ、カプセル化はクラスだけのもの',
          '抽象化は複雑さをシンプルなインターフェースの裏に隠し、カプセル化はデータを管理されたアクセスの裏で守る',
          'カプセル化はメソッドを隠し、抽象化はフィールドを隠す'],
        a: 2, why: '両者は協力します。抽象化はシンプルな「何を」に関わり、カプセル化は状態を守ることに関わります。' }
    ],
    tryit: {
      task: 'public メソッド <code>start()</code> を 1 つだけ持つクラス <code>Car</code> を書きましょう。start() は 3 つの private な手順 <code>checkFuel()</code>、<code>ignite()</code>、<code>warmUp()</code> を呼び、それぞれが 1 行出力します。外部からは <code>start()</code> だけを呼びます。',
      hint: '3 つの手順を <code>private void</code> メソッドにし、<code>start()</code> の中で順番に呼び出します。',
      solution: [
        'class Car {',
        '    public void start() {',
        '        checkFuel();',
        '        ignite();',
        '        warmUp();',
        '    }',
        '    private void checkFuel() { System.out.println("fuel ok"); }',
        '    private void ignite()    { System.out.println("engine on"); }',
        '    private void warmUp()    { System.out.println("ready"); }',
        '}',
        '',
        'new Car().start();',
        '// new Car().ignite();  // コンパイルエラー：private'
      ].join('\n'),
      lang: 'java'
    }
  },

  'inheritance': {
    quiz: [
      { q: '<code>d.eat()</code> のコードはどこにありますか？',
        o: ['Dog の中：コンパイラがコピーする',
          'Animal の中：Dog はそれを継承する',
          'main() の中',
          'Cat の中'],
        a: 1, why: 'Dog は <code>eat()</code> を書いていません。呼び出しは親クラス Animal のメソッドを見つけます。' },
      { q: '<code>Cat</code> オブジェクトは <code>bark()</code> を呼べますか？',
        o: ['はい、子クラスはすべて互いのメソッドを共有する',
          'はい、ただし Dog が作られた後だけ',
          'Cat が Dog より後に宣言されている場合だけ',
          'いいえ：<code>bark()</code> は Dog だけのもの'],
        a: 3, why: '子クラスが継承するのは親からであり、兄弟からではありません。' },
      { q: '<code>class Dog extends Animal</code> はどんな関係を表しますか？',
        o: ['Dog が内部に Animal を持っている', 'Dog と Animal は無関係', 'Dog は Animal の<b>一種である</b>', 'Animal は Dog の一種である'],
        a: 2, why: '<code>extends</code> は is-a 関係を表します。Animal が期待される場所ならどこでも Dog を使えます。' },
      { q: 'Java のクラスが直接 <code>extend</code> できるクラスはいくつですか？',
        o: ['1 つ', '2 つ', 'いくつでも', '0：継承できるのはインターフェースだけ'],
        a: 0, why: 'Java のクラスは単一継承です。複数の能力を組み合わせるには、インターフェース（またはコンポジション）を使います。' }
    ],
    tryit: {
      task: '独自の <code>fly()</code> メソッドを持つ <code>class Bird extends Animal</code> を追加しましょう。Bird を作り、<code>eat()</code>（継承）と <code>fly()</code>（独自）の両方を呼びます。次に Bird で <code>sleep()</code> をオーバーライドし、「sleeps on a branch」と出力させます。',
      hint: 'オーバーライドするには、Bird に同じシグネチャのメソッドを書きます。<code>@Override</code> を付けると、本当にオーバーライドしているかをコンパイラが確認します。',
      solution: [
        'class Animal {',
        '    void eat()   { System.out.println("eats"); }',
        '    void sleep() { System.out.println("sleeps"); }',
        '}',
        'class Bird extends Animal {',
        '    void fly() { System.out.println("flies"); }',
        '    @Override',
        '    void sleep() { System.out.println("sleeps on a branch"); }',
        '}',
        '',
        'Bird b = new Bird();',
        'b.eat();    // eats（継承）',
        'b.fly();    // flies（独自）',
        'b.sleep();  // sleeps on a branch（オーバーライド）'
      ].join('\n'),
      lang: 'java'
    }
  },

  'polymorphism': {
    quiz: [
      { q: '配列は <code>Shape[]</code> と宣言されています。2 番目の要素ではどの <code>draw()</code> が実行されますか？',
        o: ['<code>Shape.draw()</code>：変数の型が Shape だから',
          'どれも実行されない：コンパイルエラー',
          '<code>Square.draw()</code>：オブジェクトの実体が Square だから',
          '3 つの draw メソッドすべてが順番に'],
        a: 2, why: 'オーバーライドでは、Java は変数の型ではなく、実際のオブジェクトのメソッドを選びます。' },
      { q: 'どの <code>draw()</code> を実行するかは、いつ決まりますか？',
        o: ['実行時に、オブジェクトの実際のクラスから', 'コンパイル時に、変数の型から', 'クラスを書いたとき', '配列を作ったとき'],
        a: 0, why: 'これが動的ディスパッチです。JVM は呼び出しの瞬間にオブジェクトを見ます。' },
      { q: '独自の <code>draw()</code> を持つ <code>class Hexagon extends Shape</code> を追加します。ループの何を変える必要がありますか？',
        o: ['<code>if (s instanceof Hexagon)</code> の分岐を追加する',
          '何も変えない：<code>s.draw()</code> は新しい図形でもそのまま動く',
          '配列の型を <code>Hexagon[]</code> に変える',
          'draw() を drawHexagon() に名前変更する'],
        a: 1, why: '呼び出し側は Shape だけに依存しています。新しいサブクラスは呼び出し側を変えずに差し込めます。' },
      { q: 'サブクラスのメソッドが親のメソッドを<b>オーバーライド</b>するには何が必要ですか？',
        o: ['異なる名前', '異なる数の引数', '<code>static</code> キーワード', '親のメソッドと同じ名前と引数リスト'],
        a: 3, why: '同じシグネチャなら、そのサブクラスでは親のバージョンが置き換わります。引数リストが違えば、オーバーロードになります。' }
    ],
    tryit: {
      task: '<code>Shape</code> にメソッド <code>double area()</code> を持たせましょう。それをオーバーライドする <code>Circle(double r)</code> と <code>Sq(double side)</code> を書きます。半径 1 の円と一辺 2 の正方形を <code>Shape[]</code> に入れ、1 つのループで面積を合計します。',
      hint: '<code>Shape</code> を抽象クラス（またはインターフェース）にして、すべてのサブクラスが <code>area()</code> を必ず提供するようにします。ループは <code>s.area()</code> を呼ぶだけです。',
      solution: [
        'abstract class Shape { abstract double area(); }',
        '',
        'class Circle extends Shape {',
        '    double r;',
        '    Circle(double r) { this.r = r; }',
        '    double area() { return Math.PI * r * r; }',
        '}',
        'class Sq extends Shape {',
        '    double side;',
        '    Sq(double side) { this.side = side; }',
        '    double area() { return side * side; }',
        '}',
        '',
        'Shape[] list = { new Circle(1), new Sq(2) };',
        'double total = 0;',
        'for (Shape s : list) total += s.area();',
        'System.out.println(total);   // 7.14159...'
      ].join('\n'),
      lang: 'java'
    }
  },

  'overloading': {
    quiz: [
      { q: '<code>calc.add(2, 3)</code> はどのメソッドを呼びますか？',
        o: ['<code>add(int, int)</code>', '<code>add(double, double)</code>', 'c = 0 として <code>add(int, int, int)</code>', 'あいまいなのでコンパイルできない'],
        a: 0, why: '2 つの int 引数は <code>add(int, int)</code> と完全に一致するので、それが選ばれます。' },
      { q: 'オーバーロードはいつ選ばれますか？',
        o: ['実行時に、オブジェクトの型から',
          '最初に呼ばれたときにランダムで',
          'ファイル内でのメソッドの並び順で',
          'コンパイル時に、引数の数と型から'],
        a: 3, why: 'オーバーロードはコンパイラが解決します。オーバーライド（ポリモーフィズム）は実行時に解決されます。' },
      { q: '同じクラスに共存<b>できない</b>メソッドの組はどれですか？',
        o: ['<code>int add(int a, int b)</code> と <code>int add(int a, int b, int c)</code>',
          '<code>int add(int a, int b)</code> と <code>double add(double a, double b)</code>',
          '<code>int add(int a, int b)</code> と <code>double add(int a, int b)</code>',
          '<code>void log(String s)</code> と <code>void log(int n)</code>'],
        a: 2, why: '戻り値の型はシグネチャに含まれません。戻り値の型だけが違う 2 つのメソッドは衝突します。' },
      { q: 'レッスンで、<code>calc.add(1, 2, 3)</code> は何を返しますか？',
        o: ['3', '6', '6.0', 'コンパイルエラー'],
        a: 1, why: '3 つの int 引数は <code>add(int, int, int)</code> を選び、int の 6 を返します。' }
    ],
    tryit: {
      task: '<code>describe</code> のオーバーロードを 3 つ書きましょう：<code>describe(int n)</code> は「number n」、<code>describe(String s)</code> は「text s」、<code>describe(int w, int h)</code> は「size w x h」と出力します。それぞれを呼び出します。',
      hint: '同じ名前で引数リストが異なります。コンパイラは渡した引数からバージョンを選びます。',
      solution: [
        'class Printer {',
        '    void describe(int n)    { System.out.println("number " + n); }',
        '    void describe(String s) { System.out.println("text " + s); }',
        '    void describe(int w, int h) {',
        '        System.out.println("size " + w + " x " + h);',
        '    }',
        '}',
        '',
        'Printer p = new Printer();',
        'p.describe(7);        // number 7',
        'p.describe("hi");     // text hi',
        'p.describe(3, 4);     // size 3 x 4'
      ].join('\n'),
      lang: 'java'
    }
  },

  'interface': {
    quiz: [
      { q: '<code>implements Flyable</code> としてコンパイルするには、<code>Bird</code> は何をする必要がありますか？',
        o: ['Flyable というクラスを継承する', 'fly というフィールドを持つ', '<code>super.fly()</code> を呼ぶ', 'public な <code>void fly()</code> メソッドを提供する'],
        a: 3, why: 'インターフェースは契約です。それを実装するクラスは、宣言されたすべての抽象メソッドを提供しなければなりません。' },
      { q: 'レッスンで、<code>Bird</code> と <code>Plane</code> が共有しているものは何ですか？',
        o: ['共通の親クラス', '同じフィールド', '同じインターフェース：どちらも Flyable として使える', '同じ fly() のコード'],
        a: 2, why: '両者はコードの異なる無関係なクラスですが、どちらも Flyable の契約を守っています。' },
      { q: '<code>Flyable f = new Flyable();</code> はコンパイルできますか？',
        o: ['いいえ：インターフェースからオブジェクトは作れない', 'はい、空の飛ぶものが作られる', 'はい、ただし fly() は何もしない', 'Bird クラスの中でだけ'],
        a: 0, why: 'インターフェースにはコンストラクタがありません。作るのは、それを実装するクラスのオブジェクトです。' },
      { q: '1 つの Java クラスが実装できるインターフェースはいくつですか？',
        o: ['1 つだけ', '必要なだけいくつでも', '最大 2 つ', 'すでにクラスを継承していれば 0'],
        a: 1, why: 'クラスが継承できるクラスは最大 1 つですが、インターフェースは複数実装できます。例：<code>class Duck implements Flyable, Swimmable</code>。' }
    ],
    tryit: {
      task: '<code>void swim()</code> を持つインターフェース <code>Swimmable</code> を追加しましょう。<code>class Duck implements Flyable, Swimmable</code> を書きます。次に <code>static void launch(Flyable f)</code> を書き、Duck と Plane を渡します。',
      hint: 'Duck は Flyable を実装しているので、Flyable が期待される場所ならどこにでも渡せます。',
      solution: [
        'interface Flyable   { void fly(); }',
        'interface Swimmable { void swim(); }',
        '',
        'class Duck implements Flyable, Swimmable {',
        '    public void fly()  { System.out.println("duck flies"); }',
        '    public void swim() { System.out.println("duck swims"); }',
        '}',
        'class Plane implements Flyable {',
        '    public void fly()  { System.out.println("plane flies"); }',
        '}',
        '',
        'static void launch(Flyable f) { f.fly(); }',
        '',
        'launch(new Duck());   // duck flies',
        'launch(new Plane());  // plane flies'
      ].join('\n'),
      lang: 'java'
    }
  }
});
