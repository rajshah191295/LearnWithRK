/* Design Patterns — "Go deeper" notes for every lesson (core + advanced). */
window.LL_DEEPER = {
  singleton: {
    facts: [
      ['カテゴリ', '生成（GoF）'],
      ['意図', 'クラスのインスタンスがちょうど 1 つであることを保証し、そこへのグローバルなアクセスポイントを提供します。'],
      ['登場人物', 'Singleton クラス：private コンストラクタ、static インスタンス、static アクセサー。'],
      ['スレッドセーフな形', '<code>enum</code> シングルトン、ホルダークラスイディオム、または <code>volatile</code> フィールドを使ったダブルチェックロッキング。'],
      ['関連', 'Factory、Facade、Abstract Factory でよく使われます。DI コンテナは代わりに「シングルトンスコープ」を提供します。']
    ],
    pitfalls: [
      'ここで示した遅延型の <code>if (instance == null)</code> チェックは<b>スレッドセーフではありません</b>。2 つのスレッドが両方ともインスタンスを作る可能性があります。',
      '形を変えたグローバルな可変状態です。隠れた依存によって、コードのテストや理解が難しくなります。',
      'リフレクション、シリアライズ、複数のクラスローダーによって一意性が崩れることがあります（<code>enum</code> シングルトンは最初の 2 つに耐性があります）。',
      '使いすぎ：「今は 1 つで十分」が「絶対に 1 つしかあってはならない」を意味することはまれです。'
    ],
    uses: [
      '<code>java.lang.Runtime.getRuntime()</code>。',
      '<code>java.awt.Desktop.getDesktop()</code>：アプリケーションコンテキストごとに 1 インスタンス。',
      'Spring の Bean はデフォルトでシングルトンスコープです。コンテナごとに 1 つで、手作りではなくコンテナが管理します。',
      'ロガー、設定、コネクションプールのレジストリ。'
    ],
    interview: [
      { q: 'Java で Singleton をスレッドセーフにするにはどうしますか？', a: '最も簡単なのは定数が 1 つの <code>enum</code> か、ホルダーイディオム（static フィールドを最初のアクセス時に初期化する static ネストクラス。JVM が安全なクラス初期化を保証します）です。ダブルチェックロッキングも使えますが、<code>volatile</code> フィールドが必要です。' },
      { q: 'Singleton がしばしばアンチパターンと呼ばれるのはなぜですか？', a: 'グローバルな状態を持ち込み、呼び出し側を具象クラスに固く結び付けるため、テストで差し替えられません。共有インスタンスを 1 つだけ使う依存性の注入なら、結合なしで「インスタンスは 1 つ」という利点が得られます。' },
      { q: 'シリアライズはどのように Singleton を壊しますか？', a: 'デシリアライズすると新しいオブジェクトが作られます。既存のインスタンスを返す <code>readResolve()</code> を実装するか、JVM が名前でシリアライズする <code>enum</code> を使います。' }
    ]
  },

  factory: {
    facts: [
      ['カテゴリ', '生成'],
      ['意図', 'オブジェクトの生成を一か所に集め、クライアントが具象クラスではなく型やパラメータで製品を要求できるようにします。'],
      ['登場人物', '製品インターフェース、具象製品、ファクトリ（作成者）。'],
      ['バリエーション', '<b>シンプル / static ファクトリ</b>（図の例）、<b>Factory Method</b>（サブクラスが決定）、<b>Abstract Factory</b>（関連する製品のファミリー）。'],
      ['関連', 'Abstract Factory、Builder、Prototype、Template Method（Factory Method はその特殊な形）。']
    ],
    pitfalls: [
      '大きな <code>switch</code> は新しい型のたびに修正が必要で、開放閉鎖の原則に違反します。レジストリのマップや Factory Method を検討しましょう。',
      '文字列のキー（<code>"circle"</code>）は実行時に失敗します。<code>enum</code> や <code>Class</code> トークンを使いましょう。',
      '実装が 1 つしかないクラスにファクトリを追加するのは、不要な間接参照です。'
    ],
    uses: [
      '<code>List.of(…)</code>、<code>Optional.of(…)</code>、<code>Integer.valueOf(…)</code>：static ファクトリメソッド（最後のものは小さな値をキャッシュもします）。',
      '<code>Calendar.getInstance()</code> と <code>NumberFormat.getInstance()</code> はロケールに応じたサブクラスを選びます。',
      '<code>DocumentBuilderFactory.newInstance()</code>（JAXP）は XML パーサーの実装を選びます。',
      'Spring の <code>BeanFactory</code> / <code>FactoryBean</code>。'
    ],
    interview: [
      { q: 'Simple Factory、Factory Method、Abstract Factory の違いは何ですか？', a: 'シンプルファクトリは、条件分岐で生成するロジックを持つ 1 つのメソッドです。Factory Method はオーバーライド可能なメソッドを通じて生成をサブクラスに任せます。Abstract Factory は 1 つのインターフェースを通じて、関連する製品のファミリー全体を生成します。' },
      { q: 'コンストラクタより static ファクトリメソッドが好まれるのはなぜですか？', a: '分かりやすい名前を付けられ、キャッシュしたインスタンスや任意のサブタイプを返せ、具象クラスを隠せるからです（Effective Java 項目 1）。' }
    ]
  },

  observer: {
    facts: [
      ['カテゴリ', '振る舞い'],
      ['意図', '1 対多の依存関係を定義し、サブジェクトが変化したときに登録済みのすべてのオブザーバーに通知します。'],
      ['登場人物', 'サブジェクト（リストを保持し、通知する）、Observer インターフェース、具象オブザーバー。'],
      ['プッシュ型とプル型', 'プッシュ型は <code>update()</code> で新しいデータを送ります（図の例）。プル型は合図だけを送り、オブザーバーがサブジェクトに問い合わせます。'],
      ['関連', 'Publish/Subscribe（ブローカーを追加）、Mediator、リアクティブストリーム。']
    ],
    pitfalls: [
      '<b>リスナーの解除忘れ</b>によるメモリリーク：購読解除を忘れると、オブザーバーがずっと到達可能なままになります。',
      '反復中にリストを変更すると <code>ConcurrentModificationException</code> が発生します。コピーするか <code>CopyOnWriteArrayList</code> を使いましょう。',
      '通知の順序は規定されておらず、同期呼び出しの場合、遅いオブザーバーや例外を投げるオブザーバーが他をブロックします。',
      '連鎖的な更新（他のサブジェクトを変更するオブザーバー）は、デバッグしにくいループを引き起こすことがあります。'
    ],
    uses: [
      'Swing/AWT のイベントリスナー（<code>addActionListener</code>）、JavaBeans の <code>PropertyChangeListener</code>。',
      '<code>java.util.concurrent.Flow</code>（リアクティブストリーム）、RxJava、Project Reactor。',
      'Spring の <code>ApplicationEvent</code> / <code>@EventListener</code>。',
      'Android の <code>LiveData</code> などのフレームワークにおける UI データバインディング。'
    ],
    interview: [
      { q: 'Observer と Publish/Subscribe はどう違いますか？', a: 'Observer ではサブジェクトが自分のオブザーバーを知っていて、直接呼び出します。Pub/Sub では間にブローカーやイベントバスが入るため、パブリッシャーとサブスクライバーは互いを知らず、配信は非同期であることが多いです。' },
      { q: '<code>java.util.Observable</code> が非推奨になったのはなぜですか？', a: 'インターフェースではなくクラスであり（継承を強制する）、通知順序やスレッドの扱いが規定されておらず、状態モデルも限定的だったためです。Java 9 で非推奨となり、<code>PropertyChangeListener</code> や <code>Flow</code> が推奨されています。' }
    ]
  },

  strategy: {
    facts: [
      ['カテゴリ', '振る舞い'],
      ['意図', '交換可能なアルゴリズムのファミリーを 1 つのインターフェースの背後に定義し、実行時に 1 つを選びます。'],
      ['登場人物', 'Strategy インターフェース、具象ストラテジー、ストラテジーを 1 つ保持して処理を委譲する Context。'],
      ['モダンな Java では', 'メソッドが 1 つのストラテジーは関数型インターフェースです。ラムダやメソッド参照をストラテジーにできます。'],
      ['関連', 'State（構造は同じだが状態が自ら切り替わる）、Template Method（コンポジションではなく継承）、Bridge。']
    ],
    pitfalls: [
      'クライアントはストラテジーを選ぶために、その存在を知っている必要があります。選択ロジックがあちこちに漏れがちなので、ファクトリやマップが役立ちます。',
      '決して変わらないアルゴリズムのために完全なクラス階層を作ると、不要な間接参照が増えます。',
      '必要な入力が大きく異なるストラテジーがあると、共有インターフェースが肥大化します。'
    ],
    uses: [
      '<code>Collections.sort</code> / <code>List.sort</code> に渡す <code>Comparator</code>。',
      '<code>ThreadPoolExecutor</code> の <code>RejectedExecutionHandler</code>（abort、caller-runs、discard…）。',
      'Spring Security の <code>PasswordEncoder</code> の実装。',
      '設定によって選ばれる決済、圧縮、ルーティングの方式。'
    ],
    interview: [
      { q: 'Strategy と State は同じ図なのに、何が違うのですか？', a: 'Strategy ではクライアントがアルゴリズムを選び、各ストラテジーは互いに独立しています。State では、コンテキストの状況が変わるにつれて、状態オブジェクト自身が他の状態への遷移を引き起こします。' },
      { q: 'ラムダは Strategy パターンをどう変えますか？', a: 'メソッドが 1 つのストラテジーなら、アルゴリズムごとに名前付きクラスを作る必要はもうありません：<code>list.sort((a, b) -> a.age() - b.age())</code> はストラテジーをインラインで渡します。パターン自体は残り、形式的な手間だけがなくなります。' }
    ]
  },

  decorator: {
    facts: [
      ['カテゴリ', '構造'],
      ['意図', '同じインターフェースを持つオブジェクトで包むことで、オブジェクトに動的に責務を追加します。'],
      ['登場人物', 'Component インターフェース、具象コンポーネント、コンポーネントを保持して委譲するデコレーター。'],
      ['重要な特性', 'ラッパーは実行時に任意の順序で組み合わせられ、組み合わせごとにサブクラスを作る必要がありません。'],
      ['関連', 'Proxy（形は同じだが、振る舞いを追加する代わりにアクセスを制御）、Adapter（インターフェースを変える）、Composite、Chain of Responsibility。']
    ],
    pitfalls: [
      'オブジェクトの同一性が崩れます。デコレートされたオブジェクトは元のオブジェクトと <code>==</code> にならず、<code>equals</code> も意外な結果になることがあります。',
      '順序が重要（例：圧縮してから暗号化 ≠ 暗号化してから圧縮）で、間違えやすいです。',
      '小さなラッパーが深く重なるとデバッグが難しく、インターフェースのすべてのメソッドを転送する必要があります。',
      'ラップされた後は、具象クラスへのキャストが失敗します。'
    ],
    uses: [
      '<code>java.io</code>：<code>new BufferedReader(new InputStreamReader(in))</code>、<code>BufferedInputStream</code>、<code>GZIPInputStream</code>。',
      '<code>Collections.unmodifiableList</code> / <code>synchronizedList</code> ラッパー。',
      'Servlet の <code>HttpServletRequestWrapper</code>。',
      'Spring の <code>TransactionAwareDataSourceProxy</code> と、キャッシュ / ログ出力のラッパー。'
    ],
    interview: [
      { q: 'Decorator と継承の違いは？', a: '継承はコンパイル時に振る舞いを固定し、組み合わせごとにサブクラスが必要です。デコレーターは実行時に振る舞いを組み合わせるため、N 個の機能に必要なのは 2<sup>N</sup> 個のサブクラスではなく N 個のラッパーです。' },
      { q: 'Decorator と Proxy の違いは？', a: 'どちらも同じインターフェースの背後でオブジェクトをラップします。デコレーターは振る舞いを追加し、通常はクライアントが重ねて使います。プロキシはアクセスを制御し（遅延生成、セキュリティ、リモート呼び出し）、通常クライアントはその存在を知りません。' }
    ]
  },

  adapter: {
    facts: [
      ['カテゴリ', '構造'],
      ['意図', '既存クラスのインターフェースを、クライアントが期待するインターフェースに変換します。'],
      ['登場人物', 'Target（期待されるインターフェース）、Adaptee（既存クラス）、Adapter、Client。'],
      ['形式', '<b>オブジェクトアダプター</b>は Adaptee をラップします（図の例、推奨）。<b>クラスアダプター</b>は Adaptee を継承します。'],
      ['関連', 'Facade（サブシステム全体を簡素化）、Decorator（同じインターフェース）、Bridge（最初から設計に組み込む）。']
    ],
    pitfalls: [
      '意味がきれいに対応しないことがあります。シグネチャが一致していても、単位、エラー処理、スレッドの扱いが異なる場合があります。',
      'ビジネスロジックが膨らんだアダプターは、隠れた第 2 の実装になってしまいます。',
      'あらゆるものをあちこちで適合させると、本当の解決策が共通インターフェースであることが見えなくなります。'
    ],
    uses: [
      '<code>Arrays.asList(array)</code>：配列を <code>List</code> として見せます。',
      '<code>InputStreamReader</code> はバイトストリームを文字の <code>Reader</code> に適合させます。',
      'Spring MVC の <code>HandlerAdapter</code> により、1 つのディスパッチャーが多くの種類のハンドラーを呼び出せます。',
      'サードパーティ SDK を独自のインターフェースの背後に包む（腐敗防止層）。'
    ],
    interview: [
      { q: 'オブジェクトアダプターとクラスアダプターの違いは？', a: 'オブジェクトアダプターは Adaptee への参照を保持して委譲するため、そのどのサブクラスとも動作します。クラスアダプターは Adaptee を継承します。Java の単一継承の制約を受け、1 つのクラスに密結合します。' },
      { q: 'Adapter と Facade の違いは？', a: 'アダプターは、既存のインターフェースをクライアントがすでに期待している別のインターフェースに合わせます。ファサードは、サブシステム全体の上に新しい、よりシンプルなインターフェースを定義します。' }
    ]
  },

  command: {
    facts: [
      ['カテゴリ', '振る舞い'],
      ['意図', 'リクエストをオブジェクトとしてカプセル化し、キューに入れる、記録する、元に戻す、やり直すことを可能にします。'],
      ['登場人物', 'Command インターフェース、具象コマンド、Receiver（実際の処理を行う）、Invoker（コマンドを実行して保存する）、Client。'],
      ['Undo のモデル', '2 つのスタック：execute は Undo に積んで Redo をクリアし、undo はコマンドを Redo に移し、redo はそれを戻します。'],
      ['関連', 'Memento（Undo のために状態を保存）、Composite（マクロコマンド）、Chain of Responsibility、Strategy。']
    ],
    pitfalls: [
      '新しいコマンドの後に <b>Redo スタックのクリア</b>を忘れると、Redo が誤った状態に対して再実行されます。',
      'Undo は execute が行ったことを正確に元に戻す必要があります。必要な状態（例：古い値）は execute の時点で記録しておきましょう。',
      '履歴に上限がないとメモリが増え続けます。スタックのサイズを制限するか、小さなコマンドをまとめましょう。',
      '重いレシーバーや大きなデータを保持するコマンドは、履歴が残る間それらを生かし続けます。'
    ],
    uses: [
      'エディタの Undo/Redo：Swing の <code>javax.swing.undo.UndoManager</code> と <code>UndoableEdit</code>。',
      '<code>ExecutorService</code> に投入する <code>Runnable</code> / <code>Callable</code>：キューに入ったオブジェクトとしてのリクエスト。',
      'メニュー、ボタン、ショートカットで共有される Swing の <code>Action</code> オブジェクト。',
      '再実行可能なジョブキューや、トランザクションログ / イベントソーシングのログ。'
    ],
    interview: [
      { q: 'Command を使って Undo/Redo をどう実装しますか？', a: '各コマンドに <code>execute()</code> と <code>undo()</code> を持たせます。インボーカーは実行したコマンドを Undo スタックに積みます。Undo では 1 つ取り出して <code>undo()</code> を呼び、Redo スタックに積みます。新しいコマンドが来たら Redo スタックをクリアします。' },
      { q: 'Command と Strategy の違いは？', a: 'ストラテジーは同じタスクを行う別の<em>方法</em>で、コンテキストが選びます。コマンドはレシーバーと引数をまとめた<em>リクエスト</em>全体で、後で実行したり、キューに入れたり、元に戻したりします。' },
      { q: 'Command と Memento を組み合わせるのはどんなときですか？', a: '操作を論理的に元に戻すのが難しい場合（例：画像フィルター）です。コマンドは実行前にレシーバーの状態のメメントを保存し、Undo でそれを復元します。' }
    ]
  },

  'dependency-injection': {
    facts: [
      ['カテゴリ', '生成 / アーキテクチャ上の手法（GoF パターンではない）'],
      ['意図', 'オブジェクトは協調するオブジェクトを自分で生成したり探したりせず、外部から受け取ります。'],
      ['登場人物', 'クライアントクラス、サービスインターフェース、実装、インジェクター（コンポジションルートまたはコンテナ）。'],
      ['形式', '<b>コンストラクタ</b>インジェクション（推奨：必須かつイミュータブル）、setter インジェクション、フィールドインジェクション。'],
      ['関連', '依存性逆転の原則、制御の反転、Factory、Service Locator（プル型の代替手段）。']
    ],
    pitfalls: [
      'フィールドインジェクション（private フィールドに <code>@Autowired</code>）は依存を隠し、素の Java でのテストや <code>final</code> フィールドを妨げます。',
      '引数の多いコンストラクタは、別の注入方式が必要なのではなく、クラスの責務が多すぎるというサインです。',
      'クラスの中でコンテナを Service Locator として使う（<code>context.getBean(…)</code>）と、隠れた結合が戻ってきます。',
      '循環依存：コンストラクタインジェクションはそれを早期に明らかにします。これは利点です。'
    ],
    uses: [
      'Spring（<code>@Component</code>、コンストラクタインジェクション）、Jakarta CDI（<code>@Inject</code>）、Google Guice、Dagger。',
      'モックやフェイク（Mockito）をコンストラクタに直接渡す単体テスト。',
      'Micronaut と Quarkus はビルド時に依存グラフを解決します。',
      '素朴な「手作り DI」：<code>main()</code> の中でオブジェクトを手作業で配線します。'
    ],
    interview: [
      { q: 'なぜ通常はコンストラクタインジェクションが好まれるのですか？', a: '依存が明示的かつ必須になり、フィールドを <code>final</code> にでき、オブジェクトが中途半端な状態にならず、テストではコンテナなしで <code>new</code> を使って生成できるからです。' },
      { q: 'コンポジションルートとは何ですか？', a: 'エントリーポイントの近くにある唯一の場所で、オブジェクトグラフを組み立て、本物の実装を選びます。それ以外の場所は、必要なものを宣言するだけです。' },
      { q: 'DI と Service Locator の違いは？', a: 'DI では依存が外から押し込まれ、コンストラクタで見えます。Service Locator ではクラスがレジストリから依存を取り出すため、依存が隠れ、クラスがロケーターに結合します。' }
    ]
  },

  proxy: {
    facts: [
      ['カテゴリ', '構造'],
      ['意図', '同じインターフェースを持つ代理を用意し、別のオブジェクトへのアクセスを制御します。'],
      ['登場人物', 'Subject インターフェース、RealSubject、Proxy（本物の Subject を保持または生成して委譲する）。'],
      ['種類', '<b>仮想</b>（遅延生成）、<b>保護</b>（アクセスチェック）、<b>キャッシュ</b>、<b>リモート</b>（別プロセスのオブジェクトの代理）、スマート参照。'],
      ['関連', 'Decorator（振る舞いを追加）、Adapter（インターフェースを変える）、Facade。']
    ],
    pitfalls: [
      '図の遅延初期化はスレッドセーフではありません。2 つのスレッドが本物のオブジェクトを生成する可能性があります。同期するか、ホルダーを使いましょう。',
      'キャッシュは元データが変わったら無効化する必要があり、サイズにも上限を設けるべきです。',
      '順序が重要です。キャッシュしたデータを返す<b>前に</b>アクセスをチェックしないと、キャッシュがセキュリティを素通りさせます。',
      'Spring の自己呼び出し：同じ Bean の内部から <code>@Transactional</code> メソッドを呼ぶとプロキシを通らないため、アドバイスが実行されません。'
    ],
    uses: [
      '<code>java.lang.reflect.Proxy</code> の動的プロキシ：多くのフレームワークの基盤です。',
      '<code>@Transactional</code>、<code>@Cacheable</code>、<code>@PreAuthorize</code> のための Spring AOP プロキシ。',
      'エンティティやコレクションのための Hibernate の遅延読み込みプロキシ。',
      'Java RMI のスタブ：別の JVM にあるオブジェクトのリモートプロキシ。'
    ],
    interview: [
      { q: 'Proxy と Decorator の違いは？', a: '構造は同じです。プロキシは本物のオブジェクトへのアクセスを管理し（遅延読み込み、セキュリティ、リモート呼び出し、キャッシュ）、通常はそのライフサイクルも制御します。デコレーターは振る舞いを追加し、クライアントが重ねて使います。' },
      { q: 'Spring はどのようにプロキシを作りますか？', a: 'Bean がインターフェースを実装していれば JDK の動的プロキシ、そうでなければ CGLIB のサブクラスプロキシを使います（Spring Boot のデフォルトは CGLIB）。プロキシは本物の Bean の呼び出しの前後でアドバイス（例：トランザクション）を実行します。' },
      { q: '仮想プロキシとは何ですか？', a: '高コストなオブジェクトの生成を、最初に必要になるまで遅らせるプロキシです。たとえば、<code>load()</code> が初めて呼ばれたときにだけディスクから読み込まれる画像です。' }
    ]
  }
};
