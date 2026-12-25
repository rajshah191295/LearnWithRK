/* Java & Spring Boot track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (pool 10, 300 ms held → 33/s, 50 ms → 200/s; 6 pods × 50 > 200; 37 requests in flight, 20 s grace). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pool-incident': {
    quiz: [
      { q: '各チェックアウトは接続を 300 ms 握り、プールは 10 です。毎秒およそ何件のチェックアウトをさばけますか？', o: ['300', '10', '33', '3'], a: 2,
        why: '接続 10 本 ÷ 0.3 s ≈ 毎秒 33 件。セールでは 60 件来たので、残りは行列になってタイムアウトしました。' },
      { q: '6 つの Pod すべてでプールを 50 に増やせばよいのでは？ なぜだめですか？', o: ['6 × 50 = 300 接続で、DB の上限 200 を超える', 'HikariCP は 10 より上にできない', '大きなプールは常に遅い', '再起動が必要で、それは許されない'], a: 0,
        why: '全インスタンスの合計は DB が受け付ける数より少なくなければなりません。さもないと DB そのものが障害になります。' },
      { q: '接続を長く握っていた本当の原因は？', o: ['インデックスがない', 'Tomcat のスレッドが少なすぎる', 'JSON のシリアライザーが遅い', 'トランザクション内の 250 ms の外部決済呼び出し'], a: 3,
        why: '接続はトランザクション開始時に取られ、コミット時に返されます。だから決済 API を待つ間も使用中のままでした。' },
      { q: '決済呼び出しをトランザクションの外に出した後、冪等キーを加えるのはなぜですか？', o: ['呼び出しを速くするため', 'クラッシュやタイムアウトの後のリトライで、顧客に二重請求しないため', 'DB が要求するから', 'カード番号を暗号化するため'], a: 1,
        why: '全体を包むトランザクションがないので、リトライで請求が繰り返されることがあります。キーがあれば、決済事業者は繰り返しだと気づき、最初の結果を返せます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> Hoshizora Mart のポイントサービスも、行を保存する（20 ms）@Transactional メソッドの中で提携先 API（200 ms）を呼んでいます。プール 10 で修正前と修正後の処理能力を見積もり、API 呼び出しがどのトランザクションにも入らないようにメソッドを書き直してください。',
      hint: '処理能力 = プール ÷ 握っている秒数。修正前: 10 ÷ 0.22 s。修正後: 接続を握るのは 20 ms の保存だけです。',
      solution: '// before: 10 ÷ 0.220 s ≈ 45 calls/s     after: 10 ÷ 0.020 s = 500 calls/s\n@Service\nclass PointsGrant {\n  private final TransactionTemplate tx;\n  private final PartnerApi partner;\n  private final GrantRepository grants;\n  // constructor omitted\n\n  public Grant grant(long userId, int points) {\n    String ref = partner.register(userId, points, "grant-" + userId + "-" + points); // no connection held\n    return tx.execute(s -> grants.save(new Grant(userId, points, ref)));            // ~20 ms\n  }\n}',
      lang: 'java'
    }
  },
  'boot-upgrade': {
    quiz: [
      { q: 'Spring Boot 3 に必要な Java の最低バージョンは？', o: ['Java 8', 'Java 11', 'Java 21', 'Java 17'], a: 3,
        why: 'Boot 3 は Spring Framework 6 の上に作られていて、Java 17 以上が必要です。まだ Boot 2.7 のうちに JDK を先に上げます。' },
      { q: '3 に飛ぶ前に、最新の 2.7 に移るのはなぜですか？', o: ['Boot 3 で削除されたものの多くは 2.7 で非推奨になっているので、警告が直すべき箇所を教えてくれる', '2.7 はすでに jakarta.* を使っているから', 'Boot 3 はそれより前のバージョンからは起動を拒むから', 'ライセンスで求められているから'], a: 0,
        why: '2.7 で非推奨の警告を直すと、大きなジャンプが小さくテストできる変更の連続になります。' },
      { q: 'spring-boot-properties-migrator は何をしますか？', o: ['javax の import を jakarta に変換する', 'DB のスキーマを移行する', '名前の変わった設定キーを起動時に報告し、一時的に対応づける', 'JDK をアップグレードする'], a: 2,
        why: '古いプロパティ名を見つける助けになります。移行が終わったら外します。本番で長く使うものではありません。' },
      { q: 'クライアントは 3 月の年度末に決算をします。リリース計画にとってどういう意味がありますか？', o: ['全員が出社している 3 月にリリースする', 'その時期のリリースは避け、並行稼働とロールバックの計画をその前に立てる', 'IT には関係ない', '早く終わらせるためテストせずにリリースする'], a: 1,
        why: '業務の繁忙期はリスクを取るには最悪の時期です。よい計画はクライアントの暦を尊重し、ロールバックを準備しておきます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> クライアント向けに短い移行計画を書いてください。5 つの段階とその工数（人日: 3、2、4、3、3）、主な 2 つのリスク、各段階の後に行うチェックです。',
      hint: 'レッスンの段階の順番を使います。合計は 5 つの数の和です。チェックは各段階の後で同じです。',
      solution: '// Midori Life portal: Boot 2 → Boot 3 (15 person-days)\n// 1. JDK 8 → 17 on Boot 2.7 ................ 3 d\n// 2. latest 2.7, fix deprecations ........... 2 d\n// 3. javax → jakarta (OpenRewrite) .......... 4 d\n// 4. SecurityFilterChain rewrite ............ 3 d\n// 5. Boot 3.x + properties migrator ......... 3 d\n// Risks: 2 libraries without a Jakarta version (replace);\n//        changed defaults such as trailing-slash matching (add tests)\n// After every stage: full test suite + smoke test on staging\n// Release: not during fiscal year-end; 2-week parallel run; previous image for rollback',
      lang: 'java'
    }
  },
  'production-ready': {
    quiz: [
      { q: '新しい Pod がキャッシュを温めています。まだトラフィックを受けないよう、失敗させるべきプローブは？', o: ['Readiness', 'Liveness', '両方。Kubernetes に再起動させる', 'どちらでもない。Kubernetes は決まった時間待つ'], a: 0,
        why: 'トラフィックを制御するのは readiness です。liveness を失敗させると、温めているだけの健全な Pod を再起動してしまいます。' },
      { q: 'Pod が SIGTERM を受けたとき、server.shutdown=graceful は何をしますか？', o: ['JVM をすぐに強制終了する', 'アプリを再起動する', '新しいリクエストの受け付けを止め、処理中のものをタイムアウト内に終わらせる', 'リクエストを別の Pod に移す'], a: 2,
        why: 'レッスンでは、処理中の 37 件のリクエストが JVM の終了前に（最大 20 s で）終わるので、エラーを見る購入者はいません。' },
      { q: 'HTTP で health、info、prometheus だけを公開するのはなぜですか？', o: ['ほかは本番では動かないから', 'Kubernetes が求めるから', 'アプリの起動が速くなる', 'env や heapdump のようなエンドポイントは秘密情報を漏らしうるから'], a: 3,
        why: '公開は最小限にし、機密性のあるものは別の管理ポートや認証の後ろに置きます。' },
      { q: 'tickets.sold という名前のカウンターは、Prometheus ではどう表示されますか？', o: ['tickets.sold', 'tickets_sold_total', 'TICKETS_SOLD', 'ticketsSold'], a: 1,
        why: 'Micrometer は Prometheus 向けにドットをアンダースコアに変え、カウンターには _total の接尾辞を付けます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> Naniwa Tickets は、決済方法ごとの決済失敗数を業務メトリクスにしたいと考えています。また Kubernetes の猶予期間は、アプリの 20 s のグレースフルシャットダウンが収まる長さが必要です。カウンターのコードと猶予期間の設定を書いてください。',
      hint: 'MeterRegistry を注入し、決済方法はタグにします。Pod の terminationGracePeriodSeconds は 20 s より長くします。',
      solution: '@Service\nclass PaymentMetrics {\n  private final MeterRegistry registry;\n  PaymentMetrics(MeterRegistry registry) { this.registry = registry; }\n\n  void failed(String method) {   // e.g. "card", "konbini", "qr-code"\n    registry.counter("payments.failed", "method", method).increment();\n  }\n}\n// Prometheus: payments_failed_total{method="card"}\n// Kubernetes pod spec: terminationGracePeriodSeconds: 30   (> 20 s shutdown phase)',
      lang: 'java'
    }
  }
});
