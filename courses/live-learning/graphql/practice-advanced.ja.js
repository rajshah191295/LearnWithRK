/* GraphQL track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
(function () {
  var X = { code: {
    loader: [
      "import DataLoader from 'dataloader';",
      '',
      '// one loader per request',
      'const context = ({ req }) => ({',
      '  hotelLoader: new DataLoader(async (ids) => {',
      "    const rows = await db.query('SELECT * FROM hotels WHERE id = ANY($1)', [ids]);",
      '    const byId = new Map(rows.map((r) => [r.id, r]));',
      '    return ids.map((id) => byId.get(id) ?? null);   // key order, null if missing',
      '  }),',
      '});',
      '',
      'const resolvers = { Room: {',
      '  hotel: (room, _, { hotelLoader }) => hotelLoader.load(room.hotelId),',
      '} };',
      '// 30 rooms in 6 hotels: 1 + 30 = 31 queries before, 2 after'
    ].join('\n'),
    cache: [
      'const SET_FAVOURITE = gql`',
      '  mutation SetFavourite($id: ID!, $on: Boolean!) {',
      '    setFavourite(hotelId: $id, on: $on) {',
      '      id              # lets the cache find Hotel:<id>',
      '      isFavourite',
      '    }',
      '  }`;',
      '',
      "await client.mutate({ mutation: SET_FAVOURITE, variables: { id: 'h1', on: true } });",
      '// Hotel:h1.isFavourite is updated in the cache:',
      '// the list, the detail page and the header all re-render.',
      '',
      '// stock must be fresh: skip the cache',
      "client.query({ query: ROOMS_LEFT, fetchPolicy: 'network-only' });"
    ].join('\n'),
    persisted: [
      '// public, same for everyone: cache at the edge',
      '//   query TopHotels   → GET + hash, Cache-Control: public, max-age=300',
      '//   query HotelPage   → GET + hash, Cache-Control: public, max-age=60',
      '',
      '// personal: never on a shared cache',
      '//   query MyBookings  → Cache-Control: private, no-store',
      '',
      '// changes data: never GET, never cached',
      '//   mutation BookRoom → POST',
      '',
      '// first-party app only: trusted documents',
      '//   build step registers every query hash; unknown text is rejected'
    ].join('\n'),
    cost: [
      '// cost = objects the query can return (a list returns up to first items)',
      '// rooms(first: 30) { hotel { name } reviews(first: 10) { stars } }',
      '//   rooms 30 + hotels 30 + reviews 30 × 10 = 300  →  360 points',
      '',
      'const typeDefs = `',
      '  type Query { rooms(first: Int = 20, after: String): RoomConnection! }',
      '  type RoomConnection { edges: [RoomEdge!]!  pageInfo: PageInfo! }',
      '  type RoomEdge { cursor: String!  node: Room! }',
      '  type PageInfo { endCursor: String  hasNextPage: Boolean! }',
      '`;',
      '// limits: first ≤ 50, cost ≤ 1,000 per query, depth ≤ 5',
      '// next page: rooms(first: 30, after: pageInfo.endCursor)'
    ].join('\n')
  } };

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'n-plus-one': {
      quiz: [
        { q: 'バッチ化なしで、本10冊とそれぞれの著者を表示するページがあります。SQLクエリは何回実行されますか？',
          o: ['2', '10', '11', '20'], a: 2,
          why: '本に1回、本1冊ごとに著者で1回：1 + 10 = 11。これがN+1のパターンです。' },
        { q: '10冊の本の著者は4人だけです。DataLoaderを使うと、バッチ関数は何を受け取りますか？',
          o: ['4つの一意なIDを1回', '10個のIDを1回ずつ', '重複も含めた10個のIDを1つの配列で', '最初のIDだけ'], a: 0,
          why: 'DataLoaderは同じティックのload()呼び出しを集め、重複するキーを除き、一意なキーでバッチ関数を1回呼びます。' },
        { q: 'データベースは著者を3, 1, 4, 2の順で返しました。バッチ関数は何をすべきですか？',
          o: ['返ってきた順のまま返す', '名前順に並べる', '最初の1件だけ返す', '受け取ったキーの順に並べて返す'], a: 3,
          why: 'DataLoaderは結果を位置でキーに対応させます。順序を間違えると本に別の著者が付くので、行をIDで対応付けます。' },
        { q: 'ローダーを起動時に1回ではなく、リクエストごとのcontextの中で作るのはなぜですか？',
          o: ['起動時のコードではasync関数を使えないから', 'キャッシュは1つのリクエストの間だけ有効でなければならず、そうでないとユーザー間でデータが漏れうるから', '毎回作り直すほうが速いから', 'DataLoaderは1つのキーしか扱えないから'], a: 1,
          why: '共有のローダーはキャッシュした値をリクエストをまたいで持ち続けます：よくて古いデータ、悪ければ別のユーザーのデータです。' }
      ],
      tryit: {
        task: '<b>どう直しますか？</b> 客室一覧に30室が表示され、<code>Room.hotel</code>が1室ごとに<code>SELECT * FROM hotels WHERE id = $1</code>を実行しています。30室は6つのホテルに属します。DataLoaderで書き直し、前後でクエリが何回になるか答えてください。',
        hint: 'ローダーはcontextで作ります。バッチ関数はIDの配列を受け取り、同じ順序でホテルを返す必要があります。',
        solution: X.code.loader,
        lang: 'javascript'
      }
    },
    'normalized-cache': {
      quiz: [
        { q: '既定の正規化キャッシュは、idが"b1"の本にどんなキーを使いますか？',
          o: ['"b1"', '"Book:b1"', '"ROOT_QUERY.b1"', 'クエリ本文'], a: 1,
          why: 'オブジェクトは__typenameとidを組み合わせたキーで保存されるので、Book b1とAuthor b1がぶつかることはありません。' },
        { q: 'setPriceのあと、再取得なしで両方の画面が¥1,600を表示しました。なぜですか？',
          o: ['ペイロードに__typenameとidがあり、1つのBook:b1エントリが更新されたから', 'クライアントがサーバーをポーリングしたから', 'サーバーがソケットで変更をプッシュしたから', '両方の画面がクエリを再実行したから'], a: 0,
          why: '両方の画面は同じエントリを読んでいます。それを1回更新すれば、参照しているすべてのクエリが再描画されます。' },
        { q: 'ミューテーションのペイロードにidがありません。画面には何が表示されますか？',
          o: ['両方に¥1,600', '詳細ページだけ¥1,600', 'エラー', '古い¥1,800：どのオブジェクトが変わったかキャッシュには分からない'], a: 3,
          why: 'idがないと、キャッシュは結果をBook:b1に対応付けられず、キャッシュの価格は古いままです。' },
        { q: '新しい本が作成されました。一覧に自動で表示されないのはなぜですか？',
          o: ['新しいオブジェクトは決してキャッシュされないから', '一覧は1時間キャッシュされるから', '新しいオブジェクトがどの一覧に入るか、キャッシュには分からないから', 'ミューテーションはオブジェクトを返せないから'], a: 2,
          why: '正規化で既存のオブジェクトは更新できますが、一覧への追加は判断が必要です：cache.modifyを使うか、一覧を再取得します。' }
      ],
      tryit: {
        task: '<b>何を書きますか？</b> ホテルアプリでは、ハートボタンでホテルをお気に入りにします。一覧、詳細ページ、ヘッダーのカウンターがすべてそれを表示します。再取得なしで全画面が更新されるミューテーションを書き、どのクエリがキャッシュを使わないべきか答えてください。',
        hint: '変更したホテルをidと変わったフィールドつきで返します。今この瞬間に正しくなければならないデータには、別のフェッチポリシーが必要です。',
        solution: X.code.cache,
        lang: 'javascript'
      }
    },
    'persisted-queries': {
      quiz: [
        { q: 'CDNが通常のGraphQLの読み取りをキャッシュできないのはなぜですか？',
          o: ['1つのURLへのPOSTで送られるから', 'JSONはキャッシュできないから', 'GraphQLの応答は必ず個人向けだから', 'CDNはHTTPSに対応していないから'], a: 0,
          why: 'HTTPキャッシュはメソッドとURLをキーにし、既定ではPOSTをキャッシュしません。永続化クエリなら、読み取りを安定したURLのGETで送れます。' },
        { q: 'クライアントが、サーバーの知らないハッシュを送りました。次に何が起きますか？',
          o: ['サーバーがクエリを推測する', 'CDNがキャッシュから答える', 'リクエストはずっと失敗し続ける', 'サーバーがPersistedQueryNotFoundを返し、クライアントが全文をつけて再送する'], a: 3,
          why: '自動永続化クエリでは全文は1回だけ送られます。サーバーはハッシュ → 本文を保存し、以後のリクエストはハッシュだけで済みます。' },
        { q: '1分間に1,000リクエストが届き、サーバーに届いたのは1件です。ヒット率は？',
          o: ['90%', '99%', '99.9%', '100%'], a: 2,
          why: '1,000件中999件はCDNが答えました：999 / 1,000 = 99.9%。' },
        { q: '共有CDNに決して保存してはいけない応答はどれですか？',
          o: ['売れ筋', 'お客様のカート', '店舗の営業時間', '商品の価格一覧'], a: 1,
          why: 'カートは1人のものです。private, no-storeを付けないと、別のユーザーが受け取るおそれがあります。' }
      ],
      tryit: {
        task: '<b>どう決めますか？</b> ホテルアプリには4つのオペレーションがあります：TopHotels（全員共通）、HotelPage（全員共通）、MyBookings（個人用）、BookRoomミューテーション。それぞれGETかPOSTかと、Cache-Controlのポリシーを選んでください。自社モバイルアプリ向けの安全ルールも1つ加えましょう。',
        hint: '共有キャッシュに置いてよいのは、全員に同じ読み取りだけです。書き込みには決してGETを使いません。',
        solution: X.code.persisted,
        lang: 'javascript'
      }
    },
    'query-cost': {
      quiz: [
        { q: 'books(first: 50) → author → books(first: 50) → author → books(first: 50)と入れ子にします。最下層には本が何冊ありますか？',
          o: ['150', '2,500', '125,000', '130,100'], a: 2,
          why: '50 × 50 × 50 = 125,000。著者とすべての階層を数えたツリー全体では130,100オブジェクトです。' },
        { q: '深さ制限だけでは足りないのはなぜですか？',
          o: ['books(first: 5000)のような浅いクエリでも巨大になりうるから', '深さは実行前に測れないから', '深さ制限はすべてのクエリを遅くするから', 'クライアントが深さ制限を無効にできるから'], a: 0,
          why: 'books(first: 5000)は深さ2しかありません。幅の広いクエリには、コスト分析とページサイズの上限で対処します。' },
        { q: '1時間5,000ポイントの予算で、40ポイントのページを何ページ読めますか？',
          o: ['40', '100', '200', '125'], a: 3,
          why: '5,000 / 40 = 125。ポイント制のレート制限では、大きなクエリほど多く課金されます。' },
        { q: 'コネクションがオフセットではなくカーソルを使うのはなぜですか？',
          o: ['カーソルのほうが入力が短いから', 'カーソルは位置を示すので、新しい行が入っても項目が飛んだり重複したりしないから', 'GraphQLではオフセットが禁止されているから', 'カーソルを使うと各ページが小さくなるから'], a: 1,
          why: 'オフセットでは、挿入があるとそれ以降のページがすべてずれます。カーソルは「この項目の後」を示すので安定しています。' }
      ],
      tryit: {
        task: '<b>どう設定しますか？</b> ホテルAPIでは、クライアントが<code>rooms(first: 30) { hotel { name } reviews(first: 10) { stars } }</code>を送れます。返しうるオブジェクト数としてコストを見積もり、rooms用のコネクション型を定義し、ページサイズ・コスト・深さの上限を決めてください。',
        hint: '客室で30、1室に1つのホテルで30、1室に10件のレビューで30 × 10。そのうえでfirstと合計に上限を設けます。',
        solution: X.code.cost,
        lang: 'javascript'
      }
    }
  });
})();
