/* Java & Spring Boot track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
var TJSB_STARTER = { code: [
  '// Tsubame Books inventory API (fictional) · start.spring.io:',
  '//   Java 21, Gradle, dependencies: Web, Data JPA, Validation, H2, Actuator',
  'package com.tsubame.inventory;',
  '',
  '@SpringBootApplication',
  'public class InventoryApplication {',
  '  public static void main(String[] args) {',
  '    SpringApplication.run(InventoryApplication.class, args);',
  '  }',
  '}',
  '',
  '@Entity',
  'class Book {',
  '  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)',
  '  Long id;',
  '  String title;',
  '  int priceYen;',
  '  int stock;',
  '  // TODO: constructors, getters',
  '}',
  '',
  'interface BookRepository extends JpaRepository<Book, Long> {',
  '  // TODO: in-stock books under a price, cheapest first',
  '}',
  '',
  'record NewBook(String title, int priceYen, int stock) {}   // TODO: constraints',
  'record BookView(long id, String title, int priceYen, int stock) {}',
  '',
  '@RestController',
  '@RequestMapping("/api/books")',
  'class BookController {',
  '  // TODO: GET /{id}, GET ?maxPrice=, POST (201 + Location), PATCH /{id}/stock',
  '}',
  '',
  '// TODO: BookService with @Transactional reserve(id, qty)',
  '// TODO: @RestControllerAdvice → Problem Details (400, 404, 409)'
].join('\n') };
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '主要なアノテーション',
      rows: [
        ['@SpringBootApplication', '設定 + 自動構成 + コンポーネントスキャンを main クラスに'],
        ['@Component · @Service · @Repository', 'コンポーネントスキャンでクラスを Bean として登録する'],
        ['@Configuration + @Bean', '自分で作るオブジェクトを登録する。例: 外部ライブラリーのクライアント'],
        ['コンストラクターインジェクション', 'コンストラクターは 1 つ、フィールドは final。@Autowired は不要'],
        ['@Primary · @Qualifier', '同じ型の複数の Bean から選ぶ'],
        ['@ConfigurationProperties', '設定のプレフィックスを型付きの record にバインドする']
      ]
    },
    {
      h: 'Web と REST',
      rows: [
        ['@RestController', '戻り値がレスポンスの本文になる（Jackson で JSON に）'],
        ['@GetMapping("/{id}")', 'GET + パスをメソッドに対応づける。Post、Put、Patch、Delete もある'],
        ['@PathVariable · @RequestParam', 'パスの区切り / クエリパラメーターを読む'],
        ['@RequestBody + @Valid', 'JSON の本文を読んで検証する（不正なら 400）'],
        ['ResponseEntity.created(uri)', 'Location ヘッダー付きの 201 Created'],
        ['@RestControllerAdvice + ProblemDetail', 'エラーレスポンスを 1 か所に（RFC 9457）']
      ]
    },
    {
      h: 'データとトランザクション',
      rows: [
        ['@Entity · @Id · @GeneratedValue', 'クラスをテーブルとその主キーに対応づける'],
        ['JpaRepository<T, ID>', '実装コードなしで CRUD、ページング、並べ替え'],
        ['findByXAndYLessThan(...)', 'メソッド名からの派生クエリ。起動時にチェックされる'],
        ['@Query("select b from Book b ...")', 'エンティティとフィールドに対して JPQL を書く'],
        ['join fetch · @EntityGraph', '関連を同じクエリで読み込む（N+1 を避ける）'],
        ['@Transactional', 'すべてか無か。非チェック例外でロールバック。プロキシ経由のときだけ']
      ]
    },
    {
      h: '設定',
      rows: [
        ['application.yml', 'jar に入った既定値'],
        ['application-{profile}.yml', '1 つの環境向けの上書き。例: prod'],
        ['--spring.profiles.active=prod', '起動時にプロファイルを有効にする'],
        ['SHOP_PAYMENT_RETRIES=3', 'shop.payment.retries に対応する環境変数（緩いバインディング）'],
        ['優先順位', 'コマンドライン > 環境変数 > プロファイルファイル > application.yml'],
        ['秘密情報', '環境変数かシークレットストアから。git には絶対に入れない']
      ]
    },
    {
      h: 'テスト',
      rows: [
        ['普通の JUnit テスト', 'new MyClass(fakes): Spring なし、ミリ秒'],
        ['@WebMvcTest(X.class) + MockMvc', 'Web スライス: コントローラー、アドバイス、JSON'],
        ['@MockitoBean', 'テストのコンテキスト内の Bean をモックに置き換える'],
        ['@DataJpaTest', 'テスト用 DB を使う JPA スライス'],
        ['@SpringBootTest(webEnvironment = RANDOM_PORT)', '本物のポートでアプリ全体。少数にとどめる'],
        ['Testcontainers', '本番と同じ DB エンジンでテストを実行する']
      ]
    },
    {
      h: '本番運用',
      rows: [
        ['management.endpoints.web.exposure.include', '必要なものだけを公開する。例: health,info,prometheus'],
        ['/actuator/health/liveness · /readiness', '再起動して / トラフィックを送って'],
        ['server.shutdown: graceful', 'SIGTERM で処理中のリクエストを終わらせる'],
        ['spring.threads.virtual.enabled: true', 'リクエスト処理に仮想スレッドを使う（Java 21 以上、Boot 3.2 以上）'],
        ['spring.datasource.hikari.maximum-pool-size', 'インスタンスごとの接続数（既定 10）。合計が DB に収まること'],
        ['処理能力の計算', '使用中の接続数 ≈ 毎秒リクエスト数 × 1 件が握る秒数']
      ]
    }
  ],
  project: {
    title: '小さな書店の在庫 API を作る',
    intro: '架空の書店 Tsubame Books の在庫サービスを作ります。バリデーション付きの REST API、データベース、在庫を引き当てるトランザクション、一貫したエラーレスポンス、テスト、ヘルスチェックです。インメモリの H2 データベースでノート PC 上で動くので、必要なのは JDK と Gradle だけです。',
    steps: [
      '<b>プロジェクトを生成する。</b> start.spring.io で Java 21、Gradle と、依存に Web、Data JPA、Validation、H2、Actuator を選びます。スターターをメインのパッケージに貼り付けます。',
      '<b>モデルとリポジトリ。</b> Book エンティティを完成させ、上限価格未満で在庫のある本を安い順に返す派生クエリを加えます。',
      '<b>エンドポイント。</b> GET /api/books/{id}、GET /api/books?maxPrice=2000、POST /api/books（201 + Location）、PATCH /api/books/{id}/stock。返すのは BookView の record で、エンティティは返しません。',
      '<b>バリデーション。</b> タイトルは空でない、価格は正、在庫は 0 以上。不正な本文にはフィールドエラー付きの 400 を返します。',
      '<b>在庫を引き当てる。</b> @Transactional で BookService.reserve(id, qty) を書きます。在庫が足りなければ OutOfStock を投げ、何も変えません。',
      '<b>エラー。</b> @RestControllerAdvice で BookNotFound を 404 に、OutOfStock を 409 に、どちらも Problem Details として対応づけます。',
      '<b>テスト。</b> reserve の単体テスト、400 と 404 のケースの @WebMvcTest、派生クエリの @DataJpaTest。',
      '<b>動かす。</b> data.sql で本を 3 冊用意し、アプリを起動し、curl でエンドポイントを試し、/actuator/health を開きます。'
    ],
    starter: TJSB_STARTER.code,
    lang: 'java',
    done: [
      'GET /api/books?maxPrice=2000 が、2000 円未満で在庫のある本だけを安い順に返す',
      'タイトルが空の POST が 400 を返し、タイトルのエラーを示す',
      '正しい本文の POST が 201 と、GET で使える Location ヘッダーを返す',
      '在庫より多く引き当てると 409 が返り、その後も在庫は変わらない',
      'GET /api/books/999 が Problem Details として 404 を返す',
      './gradlew test が通り、/actuator/health が UP を示す'
    ],
    stretch: [
      '書き込みのエンドポイントを OAuth2 リソースサーバーとして Spring Security で守り、GET は誰でも使えるようにする。',
      'H2 を Docker の PostgreSQL に替え、スキーマには Flyway を使い、リポジトリのテストを Testcontainers で実行する。',
      '本ごとの引き当て数のカウンターメトリクスを加え、仮想スレッドを有効にし、同時 200 ユーザーで GET の負荷テストをする。'
    ]
  }
};
