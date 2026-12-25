/* Java & Spring Boot track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (books 1-4, max 2000 → books 1 and 4; wallets 5000 / 2000, transfer 3000; test suite 22.9 s). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'spring-data-jpa': {
    quiz: [
      { q: '4 冊のサンプルで、findByInStockTrueAndPriceYenLessThan(2000) が返す ID は？', o: ['1、3、4', '1 と 4', '3 と 4', '1、2、4'], a: 1,
        why: '本 3 は安いけれど在庫がなく、本 2 は 2400 円です。両方の条件を満たすのは 1（1800）と 4（1200）だけです。' },
      { q: 'プロパティ名を書き間違えました: findByPriseYen(int p)。いつ気づきますか？', o: ['ユーザーがエンドポイントを呼んだとき', '気づかない: 空のリストが返る', 'アプリの起動時、Spring Data がメソッド名を解析するとき', 'DB のログでだけ'], a: 2,
        why: '派生クエリはリポジトリが作られるときにエンティティと照合されるので、アプリは起動時にすぐ失敗します。' },
      { q: 'findByTitle が Book ではなく Optional<Book> を返すのはなぜですか？', o: ['「該当行なし」をはっきりさせ、呼び出し側に扱わせるため', 'Optional は普通のオブジェクトより速いから', 'JPA はエンティティを直接返せないから', 'すべてのリポジトリメソッドで必須だから'], a: 0,
        why: 'Optional は、何も一致しないときにどうするか（たとえば orElseThrow で 404）を呼び出し側に決めさせます。' },
      { q: 'JPQL の @Query ではどの名前を使いますか？', o: ['テーブル名と列名。例: books.price_yen', 'DB で呼ばれている名前なら何でも', 'JSON のフィールド名', 'エンティティ名とフィールド名。例: Book と b.priceYen'], a: 3,
        why: 'JPQL はオブジェクトモデルに対して働き、Hibernate が SQL に翻訳します。nativeQuery = true は DB 固有の SQL が本当に必要なときだけ使います。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> Tsubame Books の管理画面用にリポジトリのメソッドを追加します。(1) 在庫のある本をすべて安い順に、(2) タイトルにある語を（大文字小文字を区別せず）含む本を 1 ページ分。@Query は使えません。',
      hint: '派生クエリ名は OrderBy...Asc と ContainingIgnoreCase に対応し、どの検索メソッドも Pageable を受け取って Page<T> を返せます。',
      solution: 'interface BookRepository extends JpaRepository<Book, Long> {\n  List<Book> findByInStockTrueOrderByPriceYenAsc();\n\n  Page<Book> findByTitleContainingIgnoreCase(String word, Pageable page);\n}\n\n// usage\n// repo.findByTitleContainingIgnoreCase("japan", PageRequest.of(0, 20, Sort.by("title")));',
      lang: 'java'
    }
  },
  'validation-errors': {
    quiz: [
      { q: '本文はタイトル "" で priceYen -500 です。400 レスポンスに並ぶフィールドエラーはいくつ？', o: ['1。バリデーションは最初のエラーで止まる', '3。フィールドごとに 1 つ', '2。タイトルと priceYen に 1 つずつ', '0。メソッドは呼ばれないから'], a: 2,
        why: 'バリデーションはすべての制約を調べて違反をすべて集めます。isbn は正しいので、エラーは 2 つです。' },
      { q: 'record に @NotBlank を付けたのに、引数の @Valid を忘れました。どうなりますか？', o: ['制約は無視され、不正なデータがメソッドに届く', 'Spring はそれでも検証する', 'アプリの起動に失敗する', 'リクエストが 415 エラーになる'], a: 0,
        why: '制約は、何かが検証を起動したときだけチェックされます。リクエスト本文なら @Valid（または @Validated）です。' },
      { q: '本 99 が存在しないとき、GET /api/books/99 に合うステータスは？', o: ['400 Bad Request', '500 Internal Server Error', '204 No Content', '404 Not Found'], a: 3,
        why: 'リクエストの形は正しいけれど、リソースがありません。400 は不正な入力、500 はサーバーの障害です。' },
      { q: '@RestControllerAdvice クラスで何が得られますか？', o: ['より速い JSON のシリアライズ', 'すべてのコントローラーに効く例外ハンドラー', '失敗したリクエストの自動リトライ', 'レスポンス本文の検証'], a: 1,
        why: '例外とレスポンスの対応づけが 1 か所にまとまるので、すべてのエンドポイントが同じ Problem Details 形式でエラーに答えます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> Tsubame Books に数量付きの注文が来ます。bookId が必須で、quantity が 1〜10 の <code>NewOrder</code> record を書き、<code>OutOfStock</code> を、detail に本の ID を入れた <b>409 Conflict</b> に変えるハンドラーを加えてください。',
      hint: 'ID には @NotNull、数量には @Min と @Max。アドバイスでは HttpStatus.CONFLICT で ProblemDetail.forStatusAndDetail を使います。',
      solution: 'record NewOrder(@NotNull Long bookId, @Min(1) @Max(10) int quantity) {}\n\n@PostMapping("/api/orders")\nOrder place(@Valid @RequestBody NewOrder body) {\n  return orders.place(body);\n}\n\n@RestControllerAdvice\nclass ApiErrors {\n  @ExceptionHandler(OutOfStock.class)\n  ProblemDetail outOfStock(OutOfStock e) {\n    return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,\n        "Book " + e.bookId() + " is out of stock");\n  }\n}',
      lang: 'java'
    }
  },
  'transactions': {
    quiz: [
      { q: 'ウォレット 1 に 5000、ウォレット 2 に 2000 あります。3000 の移動が引き出しの後に実行時例外で失敗しました。その後の残高は？', o: ['2000 と 2000', '2000 と 5000', '5000 と 5000', '5000 と 2000'], a: 3,
        why: 'プロキシがトランザクション全体をロールバックするので、引き出しは取り消され、何も変わりません。' },
      { q: '@Transactional メソッドがチェック例外の IOException を投げました。既定では何が起きますか？', o: ['トランザクションはコミットされる', 'トランザクションはロールバックされる', 'Spring がメソッドをリトライする', 'アプリケーションが止まる'], a: 0,
        why: '既定でロールバックするのは非チェック例外（RuntimeException、Error）だけです。変えるには rollbackFor = IOException.class（または Exception.class）を加えます。' },
      { q: 'transferAll() は同じクラスの transfer() を呼びます。トランザクションがないのはなぜですか？', o: ['transferAll が public でないから', '呼び出しが Spring のプロキシを通らないから', 'トランザクションはコントローラーでしか動かないから', 'transfer に readOnly = true が必要だから'], a: 1,
        why: 'プロキシが包むのは Bean の外から来る呼び出しです。this.transfer() は本物のオブジェクトへの直接呼び出しなので、アドバイスは動きません。' },
      { q: '外部への HTTP 呼び出しをトランザクションの外に置くのはなぜですか？', o: ['Spring のサービスでは HTTP が禁止されているから', 'トランザクションは HTTP 呼び出しを失敗させるから', '待っている間、DB 接続が確保されたままになるから', 'ロールバックを書けなくなるから'], a: 2,
        why: 'トランザクションは終わるまでプールの接続を 1 本握ります。提携先 API を 250 ms 待つ間、その接続はほかの誰も使えません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>redeem(walletId, points, couponCode)</code> を書きます。ポイントを引き出し、クーポンを使用済みにする処理を、すべてか無かで行います。クーポンの読み込みはチェック例外の <code>CouponFileException</code> を投げることがあり、そのときもすべて取り消す必要があります。',
      hint: 'チェック例外に rollbackFor を指定した @Transactional メソッドを 1 つ書き、プロキシを通るよう別の Bean から呼びます。',
      solution: '@Service\nclass RedeemService {\n  private final WalletRepository wallets;\n  private final CouponRepository coupons;\n  // constructor omitted\n\n  @Transactional(rollbackFor = CouponFileException.class)\n  public void redeem(long walletId, int points, String code) throws CouponFileException {\n    Wallet w = wallets.findById(walletId).orElseThrow();\n    w.withdraw(points);\n    Coupon c = coupons.load(code);   // may throw CouponFileException\n    c.markUsed();\n  }   // commit, or roll back both changes\n}\n// call it from a controller or another service, never via this.redeem(...)',
      lang: 'java'
    }
  },
  'testing-spring': {
    quiz: [
      { q: '「サービスが BookNotFound を投げたら、コントローラーは 404 を返す」に合うテストは？', o: ['@DataJpaTest', 'サービスをモックにした @WebMvcTest', '本物の DB を使う @SpringBootTest', 'BookRepository の普通の単体テスト'], a: 1,
        why: 'これは Web 層の振る舞いです。マッピング、アドバイス、ステータス。サービスをモックにした Web スライスなら、まさにそれを素早く確かめられます。' },
      { q: 'レッスンのテストスイートで、合計時間がいちばん長い層は？', o: ['単体テスト 420 件', 'Web スライスのテスト 60 件', 'データスライスのテスト 35 件', 'アプリ全体のテスト 8 件'], a: 3,
        why: 'コンテキストの起動 9 s に 8 × 0.5 s を足して 13.0 s。合計 22.9 s の半分以上です。' },
      { q: '@MockitoBean は何をしますか？', o: ['テストのアプリケーションコンテキスト内の Bean を Mockito のモックに置き換える', 'どのコンテキストにも属さないモックを作る', 'テストを単体テストに変える', '組み込み DB を起動する'], a: 0,
        why: 'モックがコンテキスト内で Bean の代わりになるので、テスト対象のコントローラーは注入でそれを受け取ります。' },
      { q: 'モックの違うテストクラスがたくさんあると、スイートが遅くなるのはなぜですか？', o: ['Mockito はモックを作るのが遅いから', 'モックごとに DB 接続を開くから', '設定の違いごとに、キャッシュではなく新しいアプリケーションコンテキストが必要になるから', 'JUnit が 1 つずつ実行するから'], a: 2,
        why: 'Spring はコンテキストを設定ごとにキャッシュします。モックやプロパティの新しい組み合わせは、数秒かかる起動がもう 1 回増えることを意味します。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>POST /api/books</code> の Web スライステストを書きます。タイトルが空なら <b>400</b> になり、サービスは一度も呼ばれてはいけません。',
      hint: 'JSON の本文と contentType APPLICATION_JSON で MockMvc を使い、never() でモックを検証します。',
      solution: '@WebMvcTest(BookController.class)\nclass CreateBookTest {\n  @Autowired MockMvc mvc;\n  @MockitoBean BookService service;\n\n  @Test\n  void emptyTitleIs400() throws Exception {\n    mvc.perform(post("/api/books")\n            .contentType(MediaType.APPLICATION_JSON)\n            .content("{\\"title\\": \\"\\", \\"priceYen\\": 1200}"))\n       .andExpect(status().isBadRequest());\n    verify(service, never()).save(any());\n  }\n}',
      lang: 'java'
    }
  }
});
