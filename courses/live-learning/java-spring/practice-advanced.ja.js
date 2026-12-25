/* Java & Spring Boot track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (50 orders → 51 queries, 3 ms each = 153 ms; 200 threads ÷ 0.1 s = 2000; 10 ÷ 0.004 s = 2500). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n-plus-one': {
    quiz: [
      { q: 'あるページが注文 50 件を読み込み、それぞれの遅延ロードの顧客に触れます。クエリは何回走りますか？', o: ['50', '51', '2', '100'], a: 1,
        why: '注文に 1 回、さらに注文ごとに顧客を 1 回ずつ: 1 + 50 = 51。' },
      { q: '往復 1 回が約 3 ms なら、これらのクエリにどれくらいかかりますか？', o: ['153 ms', '50 ms', '3 ms', '1.5 s'], a: 0,
        why: '51 往復 × 3 ms = 153 ms。クエリ 1 つ 1 つはごく小さいのにです。' },
      { q: 'このレポートの N+1 問題を直すのはどの変更ですか？', o: ['customer.id にインデックスを追加する', '顧客の関連をどこでも EAGER にする', '接続プールを増やす', 'クエリに fetch join か @EntityGraph を使う'], a: 3,
        why: 'どちらも注文と顧客を 1 回のクエリで読み込みます。EAGER はエンティティを使うたびに顧客を読み込み、JPQL では追加の SELECT がまだ起こりえます。' },
      { q: 'N+1 問題が戻ってこないようにするには？', o: ['JPA を決して使わない', 'コードを目で確認するだけにする', '重要なエンドポイントの SQL 文の数をテストで検証する', 'DB をもっと速いサーバーで動かす'], a: 2,
        why: '文の数を数えるテスト（たとえば Hibernate の統計を使う）は、新しい遅延ループが紛れ込んだ瞬間に失敗します。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>「本日の注文」画面は、各注文を顧客名と本のタイトル（@OneToMany の lines コレクション）付きで表示し、1 + 2N 回のクエリが走ります。2 つのコレクションの直積を作らずに、1 日分をできるだけ少ないクエリで読み込んでください。',
      hint: 'fetch join するコレクションはクエリ 1 つにつき 1 つだけ。顧客は単一の関連なので、lines と同じクエリで結合できます。',
      solution: 'interface OrderRepository extends JpaRepository<BookOrder, Long> {\n  @Query("""\n      select distinct o from BookOrder o\n        join fetch o.customer\n        join fetch o.lines l\n        join fetch l.book\n      where o.day = :day""")\n  List<BookOrder> findDayWithDetails(@Param("day") LocalDate day);\n}\n// one query: customer and book are single-valued; lines is the only collection\n// (distinct removes duplicate parents in older Hibernate versions)',
      lang: 'java'
    }
  },
  'spring-security': {
    quiz: [
      { q: 'トークンなしで POST /api/orders が届きました。レスポンスは？', o: ['403 Forbidden', '200 OK', '401 Unauthorized', '404 Not Found'], a: 2,
        why: 'anyRequest().authenticated() が適用され、誰もログインしていないので認証がありません: 401。' },
      { q: 'スコープ "read" の有効なトークンで /api/admin/report を呼びます。どうなりますか？', o: ['403 Forbidden: ユーザーは分かっているが SCOPE_admin がない', '401 Unauthorized', 'トークンが有効なので 200 OK', 'スコープが不明なので 500'], a: 0,
        why: '認証は成功し、認可が失敗しました。それが 401 と 403 の違いです。' },
      { q: 'Spring の既定の JWT 変換では、クレーム "scope": "read" はどの権限になりますか？', o: ['ROLE_read', 'read', 'SCOPE_READ', 'SCOPE_read'], a: 3,
        why: '各スコープには SCOPE_ が付きます。だからルールは hasRole ではなく hasAuthority("SCOPE_admin") を使います。' },
      { q: 'authorizeHttpRequests で順番が大事なのはなぜですか？', o: ['後のルールが前のルールを上書きする', 'リクエストに最初に一致したルールが決める', 'ルールはアルファベット順に並べ替えられる', '順番は関係ない'], a: 1,
        why: 'ルールは上から順に調べられ、最初に一致したものが勝ちます。具体的なパスは anyRequest() より前に置きます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 新しいスタッフ用エリアのルールを追加します。<code>/api/staff/**</code> にはスコープ <b>staff</b>、<code>DELETE /api/books/**</code> には <b>admin</b> が必要です。ほかはそのままです。',
      hint: 'anyRequest() の上に requestMatchers の行を 2 つ足します。DELETE のルールには HttpMethod を指定する形が必要です。',
      solution: 'http.authorizeHttpRequests(auth -> auth\n    .requestMatchers(HttpMethod.GET, "/api/books/**").permitAll()\n    .requestMatchers(HttpMethod.DELETE, "/api/books/**").hasAuthority("SCOPE_admin")\n    .requestMatchers("/api/admin/**").hasAuthority("SCOPE_admin")\n    .requestMatchers("/api/staff/**").hasAuthority("SCOPE_staff")\n    .anyRequest().authenticated());',
      lang: 'java'
    }
  },
  'virtual-threads': {
    quiz: [
      { q: 'プラットフォームスレッド 200 本で 1 リクエスト 100 ms なら、スループットの上限は？', o: ['毎秒 200 リクエスト', '毎秒 20,000 リクエスト', '毎秒 2000 リクエスト', '毎秒 100 リクエスト'], a: 2,
        why: '上限 = スレッド数 ÷ 1 リクエストの秒数 = 200 ÷ 0.1 = 2000。' },
      { q: '仮想スレッドがネットワーク呼び出しでブロックすると、何が起きますか？', o: ['アンマウントされ、そのキャリアスレッドが別の仮想スレッドを動かす', '呼び出しが戻るまで OS スレッドを握り続ける', 'JVM が新しい OS スレッドを作る', '呼び出しが例外で失敗する'], a: 0,
        why: 'まさにそれが要点です。ブロッキングが安くなるので、シンプルなブロッキングコードのままでいられます。' },
      { q: '仮想スレッドを有効にした後も、各リクエストは DB 接続を 4 ms 使い、プールは 10 です。新しい上限は？', o: ['無制限', '毎秒 40 リクエスト', '毎秒 10,000 リクエスト', '毎秒 2500 リクエスト'], a: 3,
        why: '接続 10 本 ÷ 0.004 s = 2500。ボトルネックがスレッドからプールに移りました。' },
      { q: '仮想スレッドの効果がほとんどないのはどんな仕事ですか？', o: ['遅い提携先 API の呼び出し', '画像のリサイズのような CPU を多く使う仕事', 'データベースを待つこと', 'メッセージブローカーからの読み取り'], a: 1,
        why: '待たないスレッドには譲るものがありません。CPU 中心の仕事を縛るのはスレッドではなくコア数です。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 送料のエンドポイントは配送業者の API を 2 つ（それぞれ約 90 ms）呼び、安いほうの見積もりを返すようになりました。仮想スレッドを有効にした状態で 2 つの呼び出しを同時に走らせ、180 ms ではなく約 90 ms で返してください。',
      hint: 'タスクごとに仮想スレッドを起動する executor、投入する 2 つのタスク、両方の Future への get()。try-with-resources で executor を閉じます。',
      solution: '@GetMapping("/api/shipping/{zip}")\nQuote quote(@PathVariable String zip) throws Exception {\n  try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {\n    Future<Quote> a = exec.submit(() -> carrierA.fetch(zip));\n    Future<Quote> b = exec.submit(() -> carrierB.fetch(zip));\n    Quote qa = a.get(), qb = b.get();\n    return qa.yen() <= qb.yen() ? qa : qb;\n  }\n}\n// both calls wait at the same time: ~90 ms in total',
      lang: 'java'
    }
  }
});
