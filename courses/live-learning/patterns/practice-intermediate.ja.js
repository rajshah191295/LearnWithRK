/* Design Patterns — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  builder: {
    quiz: [
      {
        q: 'レッスンの Builder のメソッドは、なぜどれも <code>return this;</code> で終わるのですか？',
        o: ['Builder を不変にするため', '呼び出しのたびに新しい Builder を作るため', '完成した Pizza を早めに返すため', '呼び出しを連鎖できるようにするため：<code>.size("L").cheese()</code>'],
        a: 3,
        why: '同じ Builder を返すので、次の呼び出しをそのまま続けられます。Pizza が現れるのは <code>build()</code> を実行したときだけです。'
      },
      {
        q: '任意パーツが 2 つの場合、Builder がないとレッスンでは 4 つのコンストラクタが必要でした。任意パーツが 5 つならいくつ必要ですか？',
        o: ['32', '5', '10', '25'],
        a: 0,
        why: '任意パーツはそれぞれ「ある」か「ない」かなので、組み合わせは 2<sup>5</sup> = 32 通りです。Builder はそれらすべてを名前付きの呼び出しで置き換えます。'
      },
      {
        q: '必須の <code>size</code> が指定されたかどうかを、レッスンではどこでチェックしていますか？',
        o: ['<code>size()</code> メソッドの中', '<code>Pizza</code> のフィールド宣言', '1 回だけ、<code>build()</code> の中', 'どこでもない（Java がチェックする）'],
        a: 2,
        why: 'メソッドを呼んでいる間は、埋めかけの Builder で問題ありません。<code>build()</code> が唯一の関門なので、作りかけの Pizza は決して存在しません。'
      },
      {
        q: '<code>build()</code> の後、同じ Builder で <code>builder.top("ham")</code> を呼びます。すでに作った Pizza はどうなりますか？',
        o: ['リストを共有しているので、ham も載る', '何も起きない（コンストラクタが <code>List.copyOf</code> でリストをコピーした）', '例外が投げられる', '自動的に作り直される'],
        a: 1,
        why: '<code>List.copyOf</code> は変更不可のコピーを作り、フィールドは <code>final</code> なので、後から Builder を変更しても Pizza には届きません。'
      }
    ],
    tryit: {
      task: '<code>Email</code> の Builder を書いてください。必須の <code>to</code> アドレス、任意の <code>subject</code>（デフォルトは <code>"(no subject)"</code>）、任意個の <code>cc</code> アドレスを持ちます。<code>to</code> がない場合や <code>@</code> を含まない場合、<code>build()</code> は例外を投げなければなりません。',
      hint: 'Pizza と同じ形にします。Builder を受け取る private コンストラクタ、<code>final</code> フィールド、cc リストには <code>List.copyOf</code>、<code>return this</code> する setter、そしてすべてのチェックは <code>build()</code> の中です。',
      solution: [
        'class Email {',
        '    final String to, subject;',
        '    final List<String> cc;',
        '    private Email(Builder b) {',
        '        to = b.to; subject = b.subject;',
        '        cc = List.copyOf(b.cc);',
        '    }',
        '    static class Builder {',
        '        String to;',
        '        String subject = "(no subject)";',
        '        List<String> cc = new ArrayList<>();',
        '        Builder to(String a)',
        '            { to = a; return this; }',
        '        Builder subject(String s)',
        '            { subject = s; return this; }',
        '        Builder cc(String a)',
        '            { cc.add(a); return this; }',
        '        Email build() {',
        '            boolean ok = to != null',
        '                && to.contains("@");',
        '            if (!ok) throw new',
        '              IllegalStateException("to");',
        '            return new Email(this);',
        '        }',
        '    }',
        '}',
        '',
        'Email e = new Email.Builder()',
        '    .to("mina@example.com")',
        '    .cc("leo@example.com").build();'
      ].join('\n'),
      lang: 'java'
    }
  },

  'template-method': {
    quiz: [
      {
        q: '<code>export()</code> はなぜ <code>final</code> と宣言されているのですか？',
        o: ['どのサブクラスもステップの順序を変えたり飛ばしたりできないようにするため', '実行を速くするため', 'サブクラスにオーバーライドを強制するため', '抽象クラスではそれが必須だから'],
        a: 0,
        why: 'テンプレートメソッドがアルゴリズムを持ちます。final にすることで、サブクラスはステップを埋めることしかできず、並べ替えはできません。'
      },
      {
        q: 'レッスンの 3 行に対して、<code>new Table().export(rows)</code> は何行出力しますか？',
        o: ['3', '4', '5', '6'],
        a: 2,
        why: 'ヘッダー 1 行、行ごとに 1 行（3 行）、そして Table はフッターのフックをオーバーライドして「3 rows」を出力します：1 + 3 + 1 = 5。'
      },
      {
        q: '<code>footer(int n)</code> が抽象ステップではなく<b>フック</b>なのはなぜですか？',
        o: ['ヘッダーより前に呼ばれるから', '<code>static</code> だから', 'すべてのサブクラスがオーバーライドしなければならないから', 'デフォルトの本体（空）があり、オーバーライドが任意だから'],
        a: 3,
        why: '<code>Csv</code> はそれを無視して何も追加で出力せず、<code>Table</code> はオーバーライドします。<code>header()</code> のような抽象ステップにはデフォルトがなく、必ず実装しなければなりません。'
      },
      {
        q: 'レッスンで <code>Csv.line(r)</code> を呼び出すのは誰ですか？',
        o: ['クライアント（行ごとに 1 回）', '基底クラスの <code>export()</code> のループ', '<code>Row</code> レコード', '<code>print()</code> ヘルパー'],
        a: 1,
        why: 'これが「ハリウッドの原則」です。基底クラスが適切なタイミングでサブクラスのステップを呼び出します。クライアントは <code>export()</code> を呼ぶだけです。'
      }
    ],
    tryit: {
      task: '3 つ目の Exporter として <code>Json</code> を追加してください。ヘッダーとして <code>[</code> を、各行を <code>{"item":"apple","qty":12},</code> として、フッターとして <code>]</code> を出力します。<code>Exporter</code> は変更しないでください。',
      hint: '2 つの抽象ステップと <code>footer</code> フックをオーバーライドします。フッターの中では基底クラスの <code>print(...)</code> を使います。',
      solution: [
        'class Json extends Exporter {',
        '    String header() { return "["; }',
        '    String line(Row r) {',
        '        return "{\\"item\\":\\"" + r.item()',
        '            + "\\",\\"qty\\":" + r.qty()',
        '            + "},";',
        '    }',
        '    void footer(int n) { print("]"); }',
        '}',
        '',
        'new Json().export(rows);',
        '// [',
        '// {"item":"apple","qty":12},',
        '// ...',
        '// ]'
      ].join('\n'),
      lang: 'java'
    }
  },

  state: {
    quiz: [
      {
        q: 'レッスンで <code>doc.publish()</code> は実際に何をしますか？',
        o: ['<code>if (s instanceof Draft)</code> を確認して動作する', 'status という文字列フィールドを変更する', '現在の状態オブジェクトに尋ね、返された状態を保存する', '常にドキュメントを Live に移す'],
        a: 2,
        why: '<code>s = s.publish();</code> は現在の状態に委譲します。次に何が来るかは状態が決め、Doc はそれがどの状態かを確認しません。'
      },
      {
        q: 'レッスンでは publish、reject、publish、publish、publish を実行します。このうち状態を変えた呼び出しはいくつですか？',
        o: ['5', '4', '3', '2'],
        a: 1,
        why: 'Draft→Review、Review→Draft、Draft→Review、Review→Live の 4 回が変化です。最後の publish は Live のときに起こり、<code>this</code> を返すので無視されます。'
      },
      {
        q: '<code>Live</code> にメソッド本体がまったく必要ないのはなぜですか？',
        o: ['Live は抽象クラスだから', 'Java は空のクラスを飛ばすから', 'Doc は Live を呼ばないから', 'すべてのアクションについて、基底の <code>State</code> から <code>return this</code> を継承するから'],
        a: 3,
        why: '基底クラスが「ここにとどまる」というデフォルトの答えを返します。状態は別の状態へ移るアクションだけをオーバーライドし、Live はどこにも移りません。'
      },
      {
        q: 'Live から <code>archive()</code> で移れる <code>Archived</code> 状態を追加します。最もすっきりした変更はどれですか？',
        o: ['<code>Archived</code> クラスと、<code>State</code> に <code>archive()</code> のデフォルトを追加し、<code>Live</code> でオーバーライドする', 'Doc のすべてのメソッドに Archived 用の <code>if</code> を追加する', '<code>Doc</code> を <code>Live</code> のサブクラスにする', '状態の横に boolean の <code>archived</code> を保存する'],
        a: 0,
        why: '新しい振る舞いは、新しい状態メソッドかオーバーライドした状態メソッドに入ります。Doc には他と同じく、委譲するだけの 1 行の <code>archive()</code> が加わるだけです。'
      }
    ],
    tryit: {
      task: '不正なアクションを見えるようにしましょう。基底の <code>State</code> を変更し、許可されていないアクションは <code>this</code> を返す代わりに、<code>"Live: cannot publish"</code> のようなメッセージ付きの <code>IllegalStateException</code> を投げるようにします。Draft では引き続き <code>publish()</code> を、Review では両方のアクションを許可します。',
      hint: '例外を投げる処理は基底クラスのデフォルトに置きます。メッセージ用の状態名は <code>getClass().getSimpleName()</code> で取得します。',
      solution: [
        'abstract class State {',
        '    State publish() { throw no("publish"); }',
        '    State reject()  { throw no("reject"); }',
        '    IllegalStateException no(String a) {',
        '        return new IllegalStateException(',
        '            getClass().getSimpleName()',
        '            + ": cannot " + a);',
        '    }',
        '}',
        'class Draft extends State {',
        '    State publish() { return new Review(); }',
        '}',
        'class Review extends State {',
        '    State publish() { return new Live(); }',
        '    State reject()  { return new Draft(); }',
        '}',
        'class Live extends State { }',
        '',
        '// これで new Live().publish() は',
        '// メッセージ "Live: cannot publish" の',
        '// IllegalStateException を投げる'
      ].join('\n'),
      lang: 'java'
    }
  },

  iterator: {
    quiz: [
      {
        q: 'レッスンの 3 曲の場合、1 回のループ全体で <code>hasNext()</code> は何回呼ばれますか？',
        o: ['3', '4', '6', '2'],
        a: 1,
        why: '3 曲それぞれの前に 1 回ずつ true を返し、さらにもう 1 回 false を返してループが終わります：3 + 1 = 4。'
      },
      {
        q: '最後の曲が返された直後のカーソル <code>i</code> の値はいくつですか？',
        o: ['0', '2', '−1', '3'],
        a: 3,
        why: '<code>songs[i++]</code> は位置 2 の要素を返してから <code>i</code> を 3（末尾の 1 つ先）に進めます。だから <code>hasNext()</code> が false になります。'
      },
      {
        q: '<code>iterator()</code> を呼ぶたびに<b>新しい</b>オブジェクトが返されるのはなぜですか？',
        o: ['ループごとに専用のカーソルを持ち、2 つのループが互いに干渉しないようにするため', '安全のために配列をコピーするため', 'Java がオブジェクトの再利用を禁止しているため', '先に曲をソートするため'],
        a: 0,
        why: '位置はプレイリストではなくイテレーターにあります。同じプレイリストに対する 2 つの入れ子ループは、それぞれ専用の <code>i</code> が必要です。'
      },
      {
        q: 'プレイリストが配列から連結リストに切り替わります。クライアントの <code>for (String s : p)</code> ループで何を変える必要がありますか？',
        o: ['代わりにインデックスを使う', '<code>getNode()</code> を呼ぶ', '何もない（<code>iterator()</code> が正しく動くイテレーターを返す限り）', '<code>NoSuchElementException</code> をキャッチする'],
        a: 2,
        why: 'クライアントに見えるのは <code>Iterable</code> と <code>Iterator</code> だけです。格納方法は隠れているので、変わるのはプレイリスト自身のイテレーターのコードだけです。'
      }
    ],
    tryit: {
      task: '<code>Iterable&lt;Integer&gt;</code> を実装する <code>Countdown</code> クラスを書き、<code>for (int n : new Countdown(3))</code> が 3、2、1 と出力するようにしてください。リストや配列は保持せず、開始の数だけを保存します。',
      hint: '自分のフィールド <code>cur = start</code> を持つ匿名の <code>Iterator&lt;Integer&gt;</code> を返します。<code>hasNext()</code> は <code>cur &gt; 0</code>、<code>next()</code> は <code>cur--</code> を返し、残りがなければ例外を投げます。',
      solution: [
        'class Countdown',
        '        implements Iterable<Integer> {',
        '    private final int start;',
        '    Countdown(int s) { start = s; }',
        '    public Iterator<Integer> iterator() {',
        '        return new Iterator<>() {',
        '            int cur = start;',
        '            public boolean hasNext()',
        '                { return cur > 0; }',
        '            public Integer next() {',
        '                if (!hasNext()) throw new',
        '                  NoSuchElementException();',
        '                return cur--;',
        '            }',
        '        };',
        '    }',
        '}',
        '',
        'for (int n : new Countdown(3))',
        '    System.out.println(n);   // 3 2 1'
      ].join('\n'),
      lang: 'java'
    }
  }
});
