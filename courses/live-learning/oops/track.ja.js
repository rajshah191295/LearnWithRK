/* OOP track — cheat sheet + mini project (rendered by renderResource in player.js). Code is Java. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'クラスとオブジェクト',
      rows: [
        ['クラス', '設計図：フィールド（データ）+ メソッド（振る舞い）。<code>new</code> を呼ぶまで何も存在しない'],
        ['オブジェクト', 'クラスから作られた 1 つのインスタンス。フィールドを自分専用に持つ'],
        ['コンストラクタ', 'オブジェクトの生成時に 1 回実行される：<code>Student(String n, int a) { name = n; age = a; }</code>'],
        ['this', '現在のオブジェクト。<code>this.name = name</code> でフィールドと引数を区別する'],
        ['static', 'オブジェクトではなくクラスに属し、すべてのインスタンスで共有される'],
        ['オーバーロード', '同じメソッド名で引数リストが異なる。<b>コンパイラ</b>が引数の型から 1 つを選ぶ']
      ]
    },
    {
      h: '4 つの柱',
      rows: [
        ['カプセル化', '<code>private</code> フィールドと、すべての変更をチェックする public メソッド（<code>if (amt &gt; 0)</code>）'],
        ['抽象化', 'オブジェクトが<b>何を</b>するか（<code>makeCoffee()</code>）を見せ、<b>どう</b>するか（private な手順）を隠す'],
        ['継承', '<code>class Dog extends Animal</code>：Dog は Animal の<b>一種</b>で、そのフィールドとメソッドを受け継ぐ。スーパークラスは 1 つだけ'],
        ['ポリモーフィズム', '<code>Shape s = new Circle(); s.draw();</code> 実行時に<b>実際のオブジェクト</b>がメソッドを選ぶ（オーバーライド）'],
        ['インターフェース', 'メソッドの契約。無関係なクラスでも実装でき、1 つのクラスが複数を実装できる'],
        ['抽象クラス', '部分的に作られた親。フィールドやコードを持てるが、<code>new</code> では生成できない']
      ]
    },
    {
      h: '可視性',
      rows: [
        ['private', 'クラスの内部のみ'],
        ['（なし）', 'パッケージプライベート：同じパッケージ内のクラス'],
        ['protected', '同じパッケージ + サブクラス'],
        ['public', 'すべて：public メンバーはどれも守らなければならない約束'],
        ['final', 'フィールド：1 回だけ代入。メソッド：オーバーライド不可。クラス：継承不可']
      ]
    },
    {
      h: 'SOLID と安全な設計',
      rows: [
        ['S · 単一責任', 'クラスごとに変更理由は 1 つ。ゴッドクラスは仕事ごとに分割する'],
        ['O · 開放閉鎖', 'テスト済みのコードを編集せず、新しいクラスで振る舞いを追加する'],
        ['L · リスコフの置換', 'サブクラスは親が使えるあらゆる場所で動作しなければならない。親の約束を決して弱めない'],
        ['I · インターフェース分離', '偽のメソッドを強いる 1 つの大きなインターフェースより、小さなインターフェースを複数'],
        ['D · 依存性逆転', '上位のコードはインターフェースに依存し、詳細はコンストラクタから注入される'],
        ['コンポジション', '深い <b>is-a</b> の階層より <b>has-a</b>（差し替え可能な部品）を優先する']
      ]
    },
    {
      h: 'Java ツールキット',
      rows: [
        ['ジェネリクス', '<code>class Box&lt;T&gt;</code>：型はコンパイル時にチェックされ、実行時には Object に消去される'],
        ['イミュータブルなオブジェクト', '<code>final</code> クラス、<code>private final</code> フィールド、setter なし。「変更」は新しいオブジェクトを返す'],
        ['record', '<code>record Money(long cents) {}</code>：final フィールド、コンストラクタ、equals、hashCode、toString'],
        ['例外', '検査例外（catch か宣言が必須）と非検査例外（<code>RuntimeException</code>）。<code>finally</code> は必ず実行される'],
        ['try-with-resources', '<code>try (var in = open()) { … }</code> がリソースを自動で閉じる'],
        ['equals / hashCode', '両方を一緒にオーバーライドする。そうしないと HashMap や HashSet でオブジェクトが見つからなくなる']
      ]
    },
    {
      h: '職場で',
      rows: [
        ['安全にリファクタリング', 'まずテストで振る舞いを固定し、仕事を 1 つずつ抽出してテストを再実行する'],
        ['switch の置き換え', '多くのメソッドにコピーされた型に対する switch → 1 つのインターフェース、型ごとに 1 クラス、Map による登録'],
        ['お金', '<code>long</code> の整数セント（または <code>BigDecimal</code>）。<code>double</code> は使わない'],
        ['テストダブル', 'スタブ = 固定の答え、スパイ = 呼び出しを記録、フェイク = 小さな動く実装、モック = 呼び出しを期待'],
        ['テストしやすい設計', '時計、ゲートウェイ、リポジトリは注入する。業務ロジックの中で <code>new</code> しない'],
        ['ライブラリ API', '公開部分は小さく、インターフェースを返し、<code>final</code> クラス、静的ファクトリ。削除の前に非推奨にする'],
        ['セマンティックバージョニング', '破壊的変更 → MAJOR、新機能 → MINOR、修正 → PATCH']
      ]
    }
  ],
  project: {
    title: 'Java で小さな図書貸出システムを作る',
    intro: '小さな図書館向けのコンソールプログラムで、トラック全体の内容を実践しましょう：会員が本を借り、遅れて返し、延滞料を払います。カプセル化、インターフェース、ポリモーフィズム、コンポジション、イミュータブルな値、テストダブルを使います。スターターコードは標準の Java 17 だけでライブラリなしにコンパイルできます。<code>javac Main.java</code> でコンパイルし、<code>java Main</code> で実行します。',
    steps: [
      '<b>データをモデル化する。</b><code>Book</code> と <code>Member</code> を record にし、整数セントを <code>long</code> で持ち <code>plus()</code> を備えたイミュータブルな <code>Money</code> record を作ります。',
      '<b>貸出をカプセル化する。</b><code>Loan</code> クラスは本、会員、返却期限を <code>private</code> に保ちます。<code>daysLate(LocalDate today)</code> と <code>returnBook()</code> を公開し、2 回目の返却は <code>IllegalStateException</code> をスローして拒否します。',
      '<b>延滞料ルールをポリモーフィズムで。</b><code>Money fee(long daysLate)</code> を持つインターフェース <code>FeeRule</code> を書きます。<code>StandardFee</code>（1 日 50¢）と <code>StudentFee</code>（1 日 25¢、上限 $5）を実装します。',
      '<b>継承ではなくコンポジションで。</b><code>StudentMember extends Member</code> とする代わりに、<code>Member</code> に <code>FeeRule</code> を持たせます。',
      '<b>制御できないものは注入する。</b><code>Library</code> クラスはコンストラクタで <code>Clock</code> と <code>Gateway</code> を受け取ります。自分で <code>LocalDate.now()</code> を呼ぶことはありません。',
      '<b>公開部分を小さく保つ。</b>Library が提供するのは <code>lend()</code>、<code>giveBack()</code>、そして変更不可の <code>List</code> を返す <code>loansOf(member)</code> だけです。',
      '<b>テストダブルでテストする。</b>スタブの時計とスパイのゲートウェイを書きます。6 日延滞した本が、一般会員では 300¢、学生では 150¢ になること、そして早く返せば何も請求されないことを確認します。',
      '<b>実行する。</b><code>main</code> で 3 冊を貸し出し、スタブの時計を進めてから返却し、それぞれの延滞料を出力します。'
    ],
    starter: [
      'import java.time.LocalDate;',
      'import java.time.temporal.ChronoUnit;',
      'import java.util.*;',
      '',
      'record Money(long cents) {',
      '    Money plus(Money o) {',
      '        return new Money(cents + o.cents);',
      '    }',
      '}',
      'record Book(String title) { }',
      'interface FeeRule { Money fee(long days); }',
      'class StandardFee implements FeeRule {',
      '    public Money fee(long days) {',
      '        return new Money(days * 50);',
      '    }',
      '}',
      '// TODO: StudentFee（1 日 25¢、上限 500¢）',
      'record Member(String name, FeeRule rule) { }',
      'interface Clock { LocalDate today(); }',
      'interface Gateway { void charge(Money m); }',
      '',
      'class Loan {',
      '    private final Book book;',
      '    private final Member member;',
      '    private final LocalDate due;',
      '    private boolean returned;',
      '    Loan(Book b, Member m, LocalDate d) {',
      '        book = b; member = m; due = d;',
      '    }',
      '    long daysLate(LocalDate today) {',
      '        long d = ChronoUnit.DAYS.between(',
      '                due, today);',
      '        return Math.max(0, d);',
      '    }',
      '    // TODO: 2 回呼ばれたら',
      '    // 例外をスローする returnBook()',
      '}',
      '',
      'final class Library {',
      '    private final Clock clock;',
      '    private final Gateway pay;',
      '    private final List<Loan> loans =',
      '            new ArrayList<>();',
      '    Library(Clock c, Gateway g) {',
      '        clock = c; pay = g;',
      '    }',
      '    // TODO: lend(), giveBack(), loansOf()',
      '}',
      '',
      'public class Main {',
      '    public static void main(String[] a) {',
      '        Clock day = () ->',
      '                LocalDate.of(2026, 3, 10);',
      '        Gateway print = m -> System.out',
      '                .println("charge " + m);',
      '        var lib = new Library(day, print);',
      '        // TODO: 貸出、返却、延滞料の出力',
      '    }',
      '}'
    ].join('\n'),
    lang: 'java',
    stretch: [
      '<b>予約：</b>貸出中の本を会員が予約できるようにします。返却されたら、キューの先頭の人が借ります。キューはどのクラスが持つべきでしょうか？',
      '<b>例外：</b>貸出中の本を貸そうとしたときの検査例外 <code>BookUnavailableException</code> を作り、<code>main</code> でわかりやすいメッセージとともに処理します。',
      '<b>新しい延滞料ルール、編集ゼロ：</b>12 月は何も請求しない <code>HolidayFee</code> を追加します。クラスを追加しただけで、Library や Loan を編集していないことを確認しましょう。',
      '<b>バージョン管理：</b>Library が他のチームも使うライブラリだと考えます。<code>@Deprecated</code> を使って、利用者を壊さずに <code>giveBack()</code> を <code>returnBook()</code> に名前変更しましょう。'
    ]
  }
};
