/* Java & Spring Boot track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (book price 2400 + 10% tax = 2640; timeout 5s → 2s, retries 2 → 3). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'first-app': {
    quiz: [
      { q: '@SpringBootApplication はどの 3 つのアノテーションを組み合わせたものですか？', o: ['@Controller、@Service、@Repository', '@Configuration、@EnableAutoConfiguration、@ComponentScan', '@Bean、@Autowired、@Value', '@RestController、@RequestMapping、@ResponseBody'], a: 1,
        why: 'クラスを設定の元として印を付け、自動構成をオンにし、クラスのパッケージ（とその下）のコンポーネントをスキャンします。' },
      { q: 'spring-boot-starter-web を追加し、サーバーのコードは書いていません。アプリがポート 8080 で待ち受けるのはなぜですか？', o: ['Java はどのプログラムにもポート 8080 を開くから', 'どこかで server.port を設定したに違いないから', '自動構成がクラスパス上の組み込み Tomcat を見つけ、既定のポートで起動するから', 'JVM が別の Tomcat のインストールを起動するから'], a: 2,
        why: 'スターターが組み込み Tomcat を持ち込み、自動構成が Web サーバーの Bean を作って起動します。8080 は既定値で、server.port で変えられます。' },
      { q: 'BooksApplication は com.tsubame.books にあり、あるコントローラーは com.tsubame.admin にあります。どうなりますか？', o: ['動く: Spring はクラスパス全体をスキャンする', 'エラーで起動に失敗する', '@Autowired を付ければ動く', 'スキャンは com.tsubame.books とそのサブパッケージだけなので、コントローラーは見つからない'], a: 3,
        why: 'コンポーネントスキャンは main クラスのパッケージから始まります。main クラスを最上位のパッケージに置くか、コントローラーをそのサブパッケージに置きます。' },
      { q: '自分で ObjectMapper の Bean を定義しました。Jackson の自動構成はどうしますか？', o: ['引き下がってあなたの Bean を使う', 'あなたの Bean を既定のものに置き換える', '2 つあるので起動に失敗する', '2 つを 1 つにまとめる'], a: 0,
        why: 'ほとんどの自動構成は「その Bean がないこと」が条件です。自分の Bean が勝つので、Boot と戦わずにカスタマイズできます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> Tsubame Books のアプリに、東京の現在時刻をテキストで返すエンドポイント <code>GET /time</code> を追加します。例: <code>Tokyo time: 2026-12-25T10:15</code>。新しいコントローラークラスに書いてください。',
      hint: 'BooksApplication と同じパッケージ（またはその下）に @RestController のクラスを作り、ゾーン "Asia/Tokyo" の ZonedDateTime を使います。',
      solution: 'package com.tsubame.books;\n\nimport java.time.ZoneId;\nimport java.time.ZonedDateTime;\nimport java.time.temporal.ChronoUnit;\nimport org.springframework.web.bind.annotation.GetMapping;\nimport org.springframework.web.bind.annotation.RestController;\n\n@RestController\nclass TimeController {\n  @GetMapping("/time")\n  String time() {\n    var now = ZonedDateTime.now(ZoneId.of("Asia/Tokyo")).truncatedTo(ChronoUnit.MINUTES);\n    return "Tokyo time: " + now.toLocalDateTime();\n  }\n}\n// curl localhost:8080/time',
      lang: 'java'
    }
  },
  'beans-di': {
    quiz: [
      { q: 'OrderService には BookRepository と PriceCalculator を受け取るコンストラクターが 1 つあります。Spring に注入させるには何を加える必要がありますか？', o: ['各フィールドに @Autowired', '何も要らない: コンストラクターが 1 つなら自動的に注入に使われる', 'new OrderService() を呼ぶ @Bean メソッド', 'Bean を並べた XML ファイル'], a: 1,
        why: 'Spring 4.3 以降、コンストラクターがちょうど 1 つのクラスは、@Autowired なしでそれが注入に使われます。' },
      { q: 'リポジトリは本 7 に 2400 円を返します。withTax = yen * 110 / 100 のとき、total(7) は何を返しますか？', o: ['2400', '2664', '2640', '264'], a: 2,
        why: '2400 × 110 / 100 = 2640: 価格に 10% の消費税を足したものです。' },
      { q: 'CartController と CheckoutController の両方が OrderService を求めます。既定で OrderService のオブジェクトはいくつありますか？', o: ['コントローラーごとに 1 つ', 'HTTP リクエストごとに 1 つ', 'メソッドを呼ぶたびに新しく 1 つ', '共有の 1 つ: 既定のスコープはシングルトン'], a: 3,
        why: 'シングルトンが既定のスコープなので、どこにも同じインスタンスが注入されます。だから Bean はリクエストごとのデータをフィールドに持ってはいけません。' },
      { q: 'コンストラクターインジェクションがフィールドインジェクションより単体テストしやすいのはなぜですか？', o: ['Spring をまったく使わず、new でオブジェクトを作ってフェイクを渡せるから', 'コードが速く動くから', 'フィールドインジェクションでは Spring Boot が起動を拒むから', 'コンストラクターインジェクションには依存が要らないから'], a: 0,
        why: 'コンストラクターは普通の Java のコンストラクターです。テストは new OrderService(fakeRepo, new PriceCalculator()) を呼ぶだけで、コンテナは起動しません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> Tsubame Books は税抜き価格に 5% の会員割引を入れたいと考えています。<code>DiscountPolicy</code> の Bean を書いてコンストラクターインジェクションで OrderService に注入し、会員が本 7（2400 円）を買うと 2508 円になるようにしてください。',
      hint: '先に割引（2400 × 95 / 100 = 2280）、次に税（2280 × 110 / 100）。新しい依存は 3 つ目のコンストラクター引数として加えます。',
      solution: '@Component\nclass DiscountPolicy {\n  int apply(int yen, boolean member) {\n    return member ? yen * 95 / 100 : yen;\n  }\n}\n\n@Service\nclass OrderService {\n  private final BookRepository books;\n  private final PriceCalculator prices;\n  private final DiscountPolicy discounts;\n\n  OrderService(BookRepository books, PriceCalculator prices, DiscountPolicy discounts) {\n    this.books = books;\n    this.prices = prices;\n    this.discounts = discounts;\n  }\n\n  int total(long bookId, boolean member) {\n    int base = discounts.apply(books.priceOf(bookId), member);  // 2280\n    return prices.withTax(base);                                // 2508\n  }\n}',
      lang: 'java'
    }
  },
  'rest-controller': {
    quiz: [
      { q: 'GET /api/books/42 の 42 を読むのはどのアノテーションですか？', o: ['@RequestParam', '@RequestBody', '@PathVariable', '@RequestHeader'], a: 2,
        why: '@PathVariable はマッピングしたパスの {placeholder} をバインドします。@RequestParam は ?q=java のようなクエリ文字列を読みます。' },
      { q: '3 冊のサンプルで q=java を検索すると、どの ID が返りますか？', o: ['7 と 43', '42 だけ', '42 と 43', '3 冊すべて'], a: 0,
        why: '"java" を（大文字小文字を区別せずに）含むのは "Java Records Handbook"（7）と "Java on the Train"（43）だけです。' },
      { q: '本を作成した POST が成功したら、どのステータスを返すべきですか？', o: ['本文なしの 200 OK', '204 No Content', '302 Found', 'Location ヘッダー付きの 201 Created'], a: 3,
        why: '201 は新しいリソースができたことを示し、Location はクライアントにその URL（ここでは /api/books/44）を伝えます。' },
      { q: '返した Book の record を JSON に変えるのは誰ですか？', o: ['record 自身が toString() で', 'Jackson を使う HTTP メッセージコンバーター', 'DispatcherServlet がフィールドを 1 つずつ書く', 'Tomcat'], a: 1,
        why: 'Spring MVC は戻り値の型と Accept ヘッダーからメッセージコンバーターを選びます。JSON なら Jackson です。コントローラーのコードが JSON を扱うことはありません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> BookController に <code>DELETE /api/books/{id}</code> を追加します。本を削除したら <b>204 No Content</b>、ID が存在しなければ <b>404 Not Found</b> を返してください。<code>service.delete(id)</code> は true か false を返すものとします。',
      hint: '@DeleteMapping を使い、noContent() か notFound() で ResponseEntity<Void> を返します。',
      solution: '@DeleteMapping("/{id}")\nResponseEntity<Void> delete(@PathVariable long id) {\n  boolean deleted = service.delete(id);\n  return deleted\n      ? ResponseEntity.noContent().build()   // 204\n      : ResponseEntity.notFound().build();   // 404\n}',
      lang: 'java'
    }
  },
  'config-profiles': {
    quiz: [
      { q: 'application.yml はタイムアウト 5s、application-prod.yml は 2s で、prod プロファイルが有効です。使われるタイムアウトは？', o: ['5s。基本のファイルが先に読み込まれるから', '2s。プロファイルファイルが基本のファイルを上書きするから', '矛盾があるので起動に失敗する', '常に短いほうが選ばれる'], a: 1,
        why: 'プロファイル別のファイルは既定のファイルより優先順位が高いので、そのプロファイルが有効なら値が勝ちます。' },
      { q: '環境で SHOP_PAYMENT_RETRIES=3 が設定され、yml ファイルはリトライ 2 か未設定です。shop.payment.retries はいくつ？', o: ['2', 'null', '3', 'ファイルの順番による'], a: 2,
        why: '緩いバインディングで SHOP_PAYMENT_RETRIES は shop.payment.retries に対応し、環境変数は設定ファイルに勝ちます。' },
      { q: '本番 DB のパスワードはどこに置くべきですか？', o: ['環境変数かシークレットストアに置き、実行時にアプリへ渡す', 'git の application-prod.yml に書く', 'Java の定数にする', 'Base64 で暗号化して application.yml に書く'], a: 0,
        why: '秘密情報はリポジトリに入れません。Base64 は符号化であって暗号化ではありません。' },
      { q: '多数の @Value フィールドに比べた @ConfigurationProperties の主な利点は？', o: ['環境変数を読む唯一の方法である', 'アプリの起動が速くなる', 'application.yml が要らなくなる', '関連する設定が、型付きで検証済みの 1 つのオブジェクトにまとまる'], a: 3,
        why: 'Duration のような本物の型を持つ record が 1 つ手に入り、起動時に検証され、コードのあちこちで文字列キーを繰り返さずに済みます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> Tsubame Books にメール送信を加えます。<code>shop.mail.from</code>（アドレス）と <code>shop.mail.batch-size</code>（既定 50）の型付きプロパティ record を作り、dev プロファイルには専用の送信元アドレスを与え、record を <code>MailSender</code> の Bean に注入してください。',
      hint: 'ShopProperties の下の入れ子の record か、別の @ConfigurationProperties("shop.mail") の record。application-dev.yml には差分だけを書きます。',
      solution: '// application.yml\n// shop.mail.from: orders@tsubame.example\n// shop.mail.batch-size: 50\n// application-dev.yml\n// shop.mail.from: dev-orders@tsubame.example\n\n@ConfigurationProperties(prefix = "shop.mail")\nrecord MailProperties(String from, @DefaultValue("50") int batchSize) {}\n\n@Service\nclass MailSender {\n  private final MailProperties props;\n  MailSender(MailProperties props) { this.props = props; }\n\n  void sendAll(List<String> to) {\n    // send in groups of props.batchSize(), from props.from()\n  }\n}\n// @ConfigurationPropertiesScan on the main class registers the record',
      lang: 'java'
    }
  }
});
