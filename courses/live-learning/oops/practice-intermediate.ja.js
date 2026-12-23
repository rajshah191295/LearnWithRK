/* OOP track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'solid-principles': {
    quiz: [
      { q: '最初の <code>Invoice</code> クラスには変更理由がいくつありましたか？',
        o: ['1 つ：クラスが 1 つだから', '3 つ：税ルール、ページレイアウト、データベース', '2 つ：データとメソッド', '0 個：コンパイルが通る限り'],
        a: 1, why: 'それぞれの仕事（計算、レイアウト、保存）は別の人々が担当し、異なる理由で変更されます。' },
      { q: 'クーポンを追加するために、どの既存コードを編集する必要がありましたか？',
        o: ['<code>pay()</code>：クーポン用の <code>if</code> を追加するため',
          '<code>Discount</code> インターフェース',
          'なし：クーポンは <code>pay()</code> に渡す新しい Discount オブジェクト',
          '会員割引'],
        a: 2, why: 'これが開放閉鎖の原則です。新しい振る舞いは、既存のインターフェースに差し込む新しいコードとしてやって来ます。' },
      { q: '<code>pay(300, List.of(member, coupon))</code> は何を返しますか？',
        o: ['270', '280', '300', '250'],
        a: 3, why: '会員割引が 300 の 10% = 30、クーポンが 20 を引くので、300 − 50 = 250 です。' },
      { q: 'クラスが修正に対して閉じて<b>いない</b>ことを最もよく示すコードの臭いはどれですか？',
        o: ['新しいケースのたびに伸びる、型コードに対する長い <code>switch</code>',
          'コンストラクタを持つクラス',
          'double を返すメソッド',
          'メソッドが 1 つのインターフェース'],
        a: 0, why: '新しいケースのたびに、同じテスト済みメソッドの編集が必要になります。ポリモーフィズム（ケースごとに 1 クラス）で switch をなくせます。' }
    ],
    tryit: {
      task: '<code>pay()</code> に触れずに 3 つ目のルールを追加しましょう：<code>bulk</code> は合計が 200 を超えると 5% 引きます。次に <code>pay(300, List.of(member, coupon, bulk))</code> を出力します。<code>235.0</code> になるはずです。',
      hint: '<code>Discount</code> は関数型インターフェースなので、ラムダが使えます：<code>t -&gt; t &gt; 200 ? t * 0.05 : 0</code>。',
      solution: [
        'import java.util.List;',
        '',
        'interface Discount { double off(double t); }',
        '',
        'static double pay(double t, List<Discount> ds) {',
        '    double off = 0;',
        '    for (Discount d : ds) off += d.off(t);',
        '    return t - off;',
        '}',
        '',
        'Discount member = t -> t * 0.10;',
        'Discount coupon = t -> 20;',
        'Discount bulk   = t -> t > 200 ? t * 0.05 : 0;',
        '',
        'System.out.println(pay(300, List.of(member, coupon, bulk)));',
        '// 300 - 30 - 20 - 15 = 235.0'
      ].join('\n'),
      lang: 'java'
    }
  },

  'exceptions': {
    quiz: [
      { q: '<code>pay(120)</code> が例外をスローしたとき、<code>balance -= amt</code> はどうなりますか？',
        o: ['実行されないので、残高は 70 のまま',
          '先に実行され、その後に例外がスローされる',
          'catch ブロックの中で実行される',
          '残高が −50 になる'],
        a: 0, why: '<code>throw</code> はすぐにメソッドを抜けます。そのメソッド内で後に続く行は実行されません。' },
      { q: '<code>checkout()</code> に <code>throws NoFunds</code> が必要なのはなぜですか？',
        o: ['メソッドを速くするため',
          '他のメソッドを呼ぶメソッドはすべて宣言が必要だから',
          '例外を checkout() の中で catch するため',
          'NoFunds は検査例外で、checkout() が catch しないので宣言が必要だから'],
        a: 3, why: '検査例外では、catch するか <code>throws</code> で宣言するかをコンパイラが強制します。' },
      { q: '<code>checkout(120)</code> の中の <code>print("paid " + amt)</code> は実行されますか？',
        o: ['はい、「paid 120」と出力される', 'いいえ、例外が checkout() を通り抜けるのでスキップされる', 'はい、ただし catch ブロックの後で', 'finally が空の場合のみ'],
        a: 1, why: '例外は止まらずに checkout() を通って上っていくため、checkout() の残りはスキップされます。' },
      { q: '<code>finally</code> ブロックはいつ実行されますか？',
        o: ['例外がスローされたときだけ',
          '例外がスローされなかったときだけ',
          'どちらの場合も、try（と catch が実行されればその後）に',
          'catch ブロックが return した場合だけ'],
        a: 2, why: 'だからこそ、後片付け（ファイル、接続、レシートを閉じる）は finally か try-with-resources に置きます。' }
    ],
    tryit: {
      task: '数値を返し、<code>Integer.parseInt</code> が <code>NumberFormatException</code> をスローしたときは <code>-1</code> を返す <code>int safeParse(String s)</code> を書きましょう。それを使って <code>{"3", "x", "5"}</code> の有効な値を合計し、不正な値を数えます。合計 8、エラー 1 件になるはずです。',
      hint: '<code>try</code> で囲むのは <code>parseInt</code> の呼び出しだけにし、<code>Exception</code> ではなく具体的な例外型を catch します。',
      solution: [
        'static int safeParse(String s) {',
        '    try {',
        '        return Integer.parseInt(s);',
        '    } catch (NumberFormatException e) {',
        '        return -1;',
        '    }',
        '}',
        '',
        'String[] input = { "3", "x", "5" };',
        'int sum = 0, errors = 0;',
        'for (String s : input) {',
        '    int n = safeParse(s);',
        '    if (n < 0) errors++;',
        '    else sum += n;',
        '}',
        'System.out.println(sum + " " + errors);  // 8 1'
      ].join('\n'),
      lang: 'java'
    }
  },

  'immutability': {
    quiz: [
      { q: '<code>Price q = p; q.cents = 0;</code> の後、<code>p.cents</code> はいくつですか？',
        o: ['500：p と q は別のオブジェクトだから',
          'コンパイルできない',
          '0：p と q は同じオブジェクトを指しているから',
          'null'],
        a: 2, why: '<code>q = p</code> がコピーするのはオブジェクトではなく参照です。q 経由で変更すると、p から見える値も変わります。' },
      { q: '<code>Money b = a.plus(250)</code> の後、<code>a.cents()</code> はいくつですか？',
        o: ['750', '500', '250', '0'],
        a: 1, why: '<code>plus()</code> は新しい Money を返します。元のオブジェクトは変わりません。' },
      { q: 'イミュータブルなクラスに含めるべき<b>ではない</b>ものはどれですか？',
        o: ['public な <code>setCents(int c)</code> メソッド', '<code>final</code> クラスの宣言', '<code>private final</code> フィールド', '新しいオブジェクトを返すメソッド'],
        a: 0, why: 'setter は生成後にオブジェクトを変更します。これこそイミュータビリティが禁じることです。' },
      { q: '<code>tags = List.copyOf(input)</code> の後に <code>input.add("vip")</code> を実行します。<code>tags</code> の要素数はいくつですか？',
        o: ['3', '1', '0：コピーがクリアされる', '2'],
        a: 3, why: '<code>List.copyOf</code> は別の変更不可コピーを作るため、後から input を変更しても影響しません。' }
    ],
    tryit: {
      task: '<code>x</code> と <code>y</code> を持つイミュータブルな <code>Point</code> と、新しい Point を返すメソッド <code>withX(int nx)</code> を書きましょう。<code>p = new Point(1, 2)</code> を作り、次に <code>q = p.withX(5)</code> として、両方を出力します。<code>p</code> は (1, 2) のままでなければなりません。',
      hint: '最も短いのは <code>record</code> です。フィールドは final で、setter もありません。record の本体に <code>withX</code> を追加します。',
      solution: [
        'record Point(int x, int y) {',
        '    Point withX(int nx) {',
        '        return new Point(nx, y);',
        '    }',
        '}',
        '',
        'Point p = new Point(1, 2);',
        'Point q = p.withX(5);',
        'System.out.println(p);  // Point[x=1, y=2]',
        'System.out.println(q);  // Point[x=5, y=2]'
      ].join('\n'),
      lang: 'java'
    }
  },

  'liskov-substitution': {
    quiz: [
      { q: '<code>resize(new Square())</code> の最終的な面積はいくつですか？',
        o: ['20', '25', '9', '16'],
        a: 3, why: '<code>setWidth(5)</code> で両辺が 5 になり、次に <code>setHeight(4)</code> で両辺が 4 になります：4 × 4 = 16。' },
      { q: '<code>Square</code> は <code>Rect</code> のどの約束を破りますか？',
        o: ['幅を設定しても高さは変わらない',
          'area() は int を返す',
          'Rect はフィールドを 2 つ持つ',
          'Rect は new で生成できる'],
        a: 0, why: '<code>resize()</code> は辺が独立していることに頼っていました。Square は黙ってもう一方の辺まで変えてしまいます。' },
      { q: 'レッスンで最もすっきりした修正はどれですか？',
        o: ['resize() の中に <code>if (r instanceof Square)</code> を追加する',
          'Square の setter が例外をスローするようにする',
          '<code>area()</code> だけを約束し、破れる setter がない <code>Shape</code> インターフェースを共有する',
          'assert を削除する'],
        a: 2, why: '誤った is-a 関係をやめます。どちらの型も小さな契約を完全に守るので、どちらも Shape として使えます。' },
      { q: 'LSP に最も違反しやすいサブクラスの変更はどれですか？',
        o: ['新しい public メソッドを追加する',
          'メソッドをオーバーライドして <code>UnsupportedOperationException</code> をスローする',
          'private なヘルパーメソッドを追加する',
          '<code>toString()</code> をオーバーライドする'],
        a: 1, why: '呼び出し側は親のメソッドが動作すると信頼していました。それを拒むサブタイプは代わりに使えません。' }
    ],
    tryit: {
      task: '幅 5、高さ 4 を設定し、面積が 20 かどうかを返す <code>static boolean keepsPromise(Rect r)</code> を書きましょう。レッスンの <code>Rect</code> と <code>Square</code> で呼び出します。次に両方を <code>Shape</code> を実装する record に書き直し、<code>Rect(5, 4)</code> と <code>Square(4)</code> の面積を合計します（36）。',
      hint: '1 回目の呼び出しは true、2 回目は false を返します。修正版では、<code>List&lt;Shape&gt;</code> をループして <code>area()</code> を呼ぶだけです。',
      solution: [
        'static boolean keepsPromise(Rect r) {',
        '    r.setWidth(5);',
        '    r.setHeight(4);',
        '    return r.area() == 20;',
        '}',
        'keepsPromise(new Rect());    // true',
        'keepsPromise(new Square());  // false: area 16',
        '',
        '// 修正版',
        'interface Shape { int area(); }',
        'record RectShape(int w, int h) implements Shape {',
        '    public int area() { return w * h; }',
        '}',
        'record SquareShape(int s) implements Shape {',
        '    public int area() { return s * s; }',
        '}',
        '',
        'int total = 0;',
        'for (Shape s : List.of(new RectShape(5, 4), new SquareShape(4)))',
        '    total += s.area();',
        'System.out.println(total);   // 36'
      ].join('\n'),
      lang: 'java'
    }
  }
});
