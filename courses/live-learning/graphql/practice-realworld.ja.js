/* GraphQL track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
(function () {
  var X = { code: {
    bff: [
      '// Yado Plus booking app · GraphQL BFF plan (fictional)',
      '// today: hotel page calls 5 REST endpoints from the phone',
      '//   /hotels/:id  /rooms?hotel=  /reviews/summary  /photos  /nearby',
      '',
      'const typeDefs = `',
      '  type Query { hotelPage(id: ID!): HotelPage! }',
      '  type HotelPage {',
      '    hotel: Hotel!                # /hotels/:id',
      '    rooms(first: Int = 10): [Room!]!',
      '    rating: Float                # reviews service: nullable, 300 ms limit',
      '    photos(first: Int = 6): [Photo!]',
      '    nearby: [Place!]             # nullable: nice to have',
      '  }`;',
      '',
      '// 1. measure first: requests, KB and p75 on real phones',
      '// 2. BFF calls REST server-side; loaders + batch endpoints against N+1',
      '// 3. feature flag: Hotel page first, then Search, then Checkout',
      '// 4. keep REST until old app versions stop calling it',
      '// 5. success = fewer requests, smaller payload, lower p75, no new errors'
    ].join('\n'),
    evolve: [
      'type Booking {',
      '  id: ID!',
      '  guestName: String! @deprecated(reason: "Use guest { familyName givenName }")',
      '  guest: Guest!',
      '}',
      'type Guest {',
      '  familyName: String!',
      '  givenName: String!',
      '  familyNameKana: String     # for Japanese front desks',
      '}',
      '',
      '// plan',
      '// week 0   add guest, deprecate guestName, ship web + app 5.1',
      '// weekly   report guestName usage per client version',
      '// rule     remove when < 0.5% of requests for 30 days (agreed in writing)',
      '// CI       schema check blocks removal until the rule is met'
    ].join('\n'),
    incident: [
      '// Incident: search page p95 1,900 ms after 18:00 release (fictional)',
      '// trace: Query.search 60 ms, then 40 × Hotel.price spans ≈ 1,700 ms',
      '// load: 400 searches/s × 40 hotels = 16,000 price calls/s (capacity 3,000)',
      '',
      '// 1. mitigate now: roll back the release, or add a time limit and keep',
      '//    price nullable so results still show ("see price on hotel page")',
      '// 2. fix: batch endpoint + DataLoader → 1 price call per search (400/s)',
      'const priceLoader = () => new DataLoader(async (ids) => {',
      "  const prices = await http.post('/prices/batch', { ids });",
      '  return ids.map((id) => prices[id] ?? null);',
      '});',
      '// 3. report: timeline, impact, cause, fix, prevention (no blame)',
      '// 4. prevent: resolver p95 alert, load test with real queries, N+1 review'
    ].join('\n')
  } };

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'rest-to-graphql': {
      quiz: [
        { q: 'チームがサービスをGraphQLで書き直さず、BFFを選んだのはなぜですか？',
          o: ['GraphQLはRESTサービスを呼べないから', 'BFFなら低リスクで早く価値を出せ、サービスはそのままでよいから', '書き直したものは実行時に必ず遅いから', 'スマホはGraphQLと直接通信できないから'], a: 1,
          why: '前段の薄いGraphQL層なら、うまく動いているものをすべて再利用できます。全面的な書き直しは効果が出るのを遅らせ、リスクを積み上げます。' },
        { q: 'ホーム画面は210 KBから38 KBになりました。なぜ小さくなったのですか？',
          o: ['BFFが画像を圧縮するから', 'RESTの応答がキャッシュされたから', 'スマホが画面に表示するフィールドだけを受け取るようになったから', '表示する商品が減ったから'], a: 2,
          why: 'RESTの応答にはすべてのフィールドが入っていました。BFFはデータセンター内でそれを受け取りますが、スマホにはクエリが求めたものだけを送ります。' },
        { q: '切り替え後、N+1のリスクはどこへ移りますか？',
          o: ['項目ごとにRESTサービスを呼ぶかもしれないBFFへ', 'GraphQLで消える', 'スマホへ', 'CDNへ'], a: 0,
          why: '項目ごとにRESTエンドポイントを呼ぶリゾルバーは、サーバー上でN+1回のHTTP呼び出しを生みます。ローダーとバッチエンドポイントで直します。' },
        { q: 'ホーム画面用の古いRESTエンドポイントは、いつ停止できますか？',
          o: ['BFFが稼働した日', 'ルールとして1か月後', 'Webチームが同意したとき', '古いアプリのバージョンからのトラフィックがほぼゼロになったとき'], a: 3,
          why: 'インストール済みのアプリは、ユーザーが更新するまでRESTを呼び続けます。エンドポイントの廃止は日付ではなく、測ったトラフィックで決めます。' }
      ],
      tryit: {
        task: '<b>どう計画しますか？</b> ホテル予約アプリ（架空の「Yado Plus」）は、ホテルページを描くためにスマホから5つのRESTエンドポイントを呼んでおり、モバイルで遅いです。短い計画を書いてください：ページ用のBFFスキーマ、null可能にするフィールド、展開の進め方、成功の測り方。',
        hint: '何かを変える前に測ります。外部サービスのフィールドはタイムアウト付きでnull可能に。フラグを使って1画面ずつ展開します。',
        solution: X.code.bff,
        lang: 'javascript'
      }
    },
    'schema-evolution': {
      quiz: [
        { q: '煎茶の茶葉は税抜¥1,000で、食品の8%税率です。taxIncludedは何を返しますか？',
          o: ['¥1,080', '¥1,100', '¥1,008', '¥1,000'], a: 0,
          why: '1,000 × 108 / 100 = 1,080。標準税率10%の急須なら3,000 → 3,300です。' },
        { q: 'スキーマのテキストは変わらないのに破壊的な変更はどれですか？',
          o: ['priceInfoを追加する', '任意の引数を追加する', 'priceの意味を「税抜」から「税込」に変える', '新しい型を追加する'], a: 2,
          why: '名前も型も同じで意味だけが違う：既存のクライアントはすべて誤った価格を表示し、どのツールも警告できません。' },
        { q: '@deprecated(reason: "Use priceInfo")は何をしますか？',
          o: ['フィールドをすぐに削除する', 'すべてのクエリからフィールドを隠す', 'フィールドがnullを返すようにする', 'フィールドが廃止予定であると示し、ツールが利用者に警告する'], a: 3,
          why: '非推奨のフィールドは動き続けます。イントロスペクションが非推奨と報告するので、エディターやコード生成ツールが警告できます。' },
        { q: 'priceの利用は0.4%まで下がりました。なぜその時点で初めて削除したのですか？',
          o: ['0.4%が、合意したルール「30日間0.5%未満」を下回ったから', 'どのフィールドも3か月たてば削除してよいから', 'CIのチェックが無効にされたから', 'Webアプリが求めたから'], a: 0,
          why: 'チームはクライアントと測定可能なルールを合意していました。削除してよい時期を決めるのはカレンダーの日付ではなく、実際の利用状況です。' }
      ],
      tryit: {
        task: '<b>どうしますか？</b> ホテルAPIには<code>Booking.guestName: String!</code>がありますが、日本のフロントでは姓と名を別々に、ときにはカナの読みも必要です。/v2なしで変更を計画してください：新しい型、非推奨化、削除のルール。',
        hint: 'まず追加し、代わりを示す理由つきで非推奨にし、クライアントのバージョンごとに測り、削除のルールを合意します。',
        solution: X.code.evolve,
        lang: 'javascript'
      }
    },
    'latency-incident': {
      quiz: [
        { q: '商品ページが毎秒600回、それぞれ在庫を48回呼びます。在庫サービスには毎秒何回の呼び出しが届きますか？',
          o: ['648', '5,000', '28,800', '2,400'], a: 2,
          why: '600 × 48 = 毎秒28,800回。サービスの設計上の5,000回のほぼ6倍です。' },
        { q: '12:18に、チームはまず何をしましたか？',
          o: ['在庫サービスを書き直した', 'null可能なstockフィールドに300 msの時間制限を付けた', '障害報告書を書いた', '商品ページを停止した'], a: 1,
          why: 'まず影響を抑える：被害をすばやく限定します。stockはnull可能なので、根本原因を直す間もページは表示されます。' },
        { q: '在庫数は30秒キャッシュされます。売り越しはどう防ぎますか？',
          o: ['キャッシュを毎秒消す', 'お客様に再読み込みをお願いする', '1分に30個までしか売れないようにする', 'placeOrderミューテーションが販売前に在庫を再確認する'], a: 3,
          why: '表示にはキャッシュを使い、書き込みの経路では本当の値を確認します。' },
        { q: 'クライアント向けの障害報告書には何を書くべきですか？',
          o: ['経緯、影響、原因、対応、再発防止を、個人を責めずに', 'バグを作ったエンジニアの名前だけ', '対応内容だけ', 'サーバーログのすべて'], a: 0,
          why: 'クライアントは、再発防止策を含む明確で事実に基づいた説明を期待します。個人を責めると、仕組みの原因が見えなくなります。' }
      ],
      tryit: {
        task: '<b>どうしますか？</b> 18:00のリリース後、ホテル検索ページのp95が250 msから1,900 msに上がりました。トレースでは検索1回あたり40個のHotel.priceスパンがあり、毎秒400回の検索が、毎秒3,000回向けに作られた価格サービスに当たっています。影響の抑制、修正、再発防止策を書いてください。',
        hint: 'まず呼び出し回数を数えます。数分で影響を抑え（ロールバックか時間制限）、次にバッチ化し、最後にプロセスを変えます。',
        solution: X.code.incident,
        lang: 'javascript'
      }
    }
  });
})();
