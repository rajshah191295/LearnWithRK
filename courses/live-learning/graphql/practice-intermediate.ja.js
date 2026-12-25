/* GraphQL track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
(function () {
  var X = { code: {
    mutations: [
      'const typeDefs = `',
      '  input BookRoomInput { roomId: ID!  nights: Int!  guestName: String! }',
      '  type UserError { field: [String!]  message: String! }',
      '  type BookRoomPayload {',
      '    booking: Booking',
      '    room: Room',
      '    userErrors: [UserError!]!',
      '  }',
      '  type Mutation { bookRoom(input: BookRoomInput!): BookRoomPayload! }',
      '`;',
      '',
      'const resolvers = { Mutation: {',
      '  async bookRoom(_, { input }, { db }) {',
      '    const room = await db.rooms.get(input.roomId);',
      '    if (input.nights < 1 || input.nights > 14) {',
      "      return { booking: null, room, userErrors: [{ field: ['nights'], message: 'Book 1 to 14 nights' }] };",
      '    }',
      '    const booking = await db.bookings.create(input);',
      '    return { booking, room, userErrors: [] };',
      '  },',
      '} };'
    ].join('\n'),
    resolvers: [
      '// Hotel has a hotel row; reviews come from another service',
      'const resolvers = {',
      '  Query: {',
      '    hotel: (_, { id }, { db }) => db.hotels.get(id),',
      '  },',
      '  Hotel: {',
      '    // name: default resolver reads parent.name',
      '    rooms: (hotel, _, { db }) => db.rooms.byHotel(hotel.id),',
      '    rating: async (hotel, _, { reviewsApi }) => {',
      '      const r = await reviewsApi.summary(hotel.id);',
      '      return r.average;                // e.g. 4.6',
      '    },',
      '  },',
      '};',
      '// time ≈ hotel + max(rooms, rating)'
    ].join('\n'),
    errors: [
      'type Query { hotel(id: ID!): Hotel }        # nullable: not found = null',
      '',
      'type Hotel {',
      '  id: ID!                                    # from our database',
      '  name: String!                              # from our database',
      '  rooms: [Room!]!                            # from our database',
      '  weather: Weather                           # external API: may fail',
      '  rating: Float                              # reviews service: may fail',
      '}',
      '',
      '// client',
      'const { data, errors } = await res.json();',
      'if (errors) report(errors.map((e) => e.path.join(".")));',
      'render(data?.hotel);'
    ].join('\n')
  } };

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'mutations': {
      quiz: [
        { q: '在庫は5で、最初の注文が2個取ります。ペイロードのproduct { stock }は何を返しますか？',
          o: ['5', '2', '3', 'null'], a: 2,
          why: '5 − 2 = 3。ペイロードに変更された商品が含まれるので、アプリは2回目のリクエストなしに新しい在庫を受け取ります。' },
        { q: '残り3個のところに、2件目の注文が4個を求めます。「残り3個」はどこに入れるべきですか？',
          o: ['userErrorsに、field ["quantity"]を付けて', 'トップレベルのerrorsに', '本文なしのHTTP 409ステータスで', 'どこにも入れず、サーバーが3個だけ売る'], a: 0,
          why: '想定内のビジネスルールは、アプリが表示するためのデータです。トップレベルのerrorsは、クラッシュやタイムアウトのような想定外の失敗のためにあります。' },
        { q: '入力型が持てるのは何ですか？',
          o: ['Productのようなオブジェクト型を含む、あらゆる型', 'Stringのフィールドだけ', 'フィールド1つだけ', 'スカラー、enum、他の入力型'], a: 3,
          why: '入力型は引数のためのものなので、出力用のオブジェクト型は持てません。構造が必要なら入力型の中に入力型を入れます。' },
        { q: '1つのリクエストに2つのミューテーションフィールド、createOrderとapplyCouponがあります。どう実行されますか？',
          o: ['クエリのフィールドと同じく同時に', '書いた順に1つずつ', 'ランダムな順で', '最初の1つだけ実行される'], a: 1,
          why: '仕様ではトップレベルのミューテーションフィールドは直列に実行されるので、2つ目は1つ目の結果を見られます。クエリのフィールドにはそのような保証はありません。' }
      ],
      tryit: {
        task: '<b>何を書きますか？</b> ホテルAPIに<code>bookRoom</code>ミューテーションが必要です：客室ID、泊数、宿泊者名。予約は1〜14泊でなければならず、そのルールはアプリが表示できるデータとして返すべきです。スキーマの型とリゾルバーを書いてください。',
        hint: '入力型を1つ、予約・客室・<code>userErrors</code>を持つペイロード型を1つ。何かを作る前に、リゾルバーでルールを確認します。',
        solution: X.code.mutations,
        lang: 'javascript'
      }
    },
    'resolvers': {
      quiz: [
        { q: '本に30 ms、その後author（40 ms）とreviews（25 ms）が並列に動きます。クエリにかかる時間は？',
          o: ['95 ms', '70 ms', '55 ms', '40 ms'], a: 1,
          why: '兄弟は同時に動くので、最も遅いものが効きます：30 + max(40, 25) = 70 ms。合計の95 msではありません。' },
        { q: 'Book.titleにリゾルバーを書いていません。どうなりますか？',
          o: ['フィールドは常にnullを返す', '検証が失敗する', 'デフォルトリゾルバーがparent.titleを返す', 'サーバーがQuery.bookをもう一度呼ぶ'], a: 2,
          why: 'デフォルトリゾルバーは、親オブジェクトからフィールド名と同じプロパティを読みます。' },
        { q: 'Book.authorのリゾルバーが受け取る1番目の引数は何ですか？',
          o: ['上のフィールドが返した本のオブジェクト', 'クエリ本文全体', 'ログイン中のユーザー', 'クエリにある著者ID'], a: 0,
          why: 'parentは上のフィールドの結果、ここでは本です。その後にargs、context、infoが続きます。' },
        { q: 'ログイン中のユーザーやデータベースのハンドルはどこに置くべきですか？',
          o: ['サーバーのグローバル変数', 'info引数', 'すべてのクエリの引数', 'リクエストごとに1回作られるcontextオブジェクト'], a: 3,
          why: 'contextはリクエストごとに作られ、そのリゾルバーで共有されます。グローバル変数だとユーザー間で漏れます。' }
      ],
      tryit: {
        task: '<b>何を書きますか？</b> Hotel型には<code>name</code>（列）、<code>rooms</code>（ホテルIDによるデータベースクエリ）、<code>rating</code>（別のレビューサービスの平均）があります。できるところはデフォルトリゾルバーを使ってリゾルバーを書き、どのフィールドが並列に動くか答えてください。',
        hint: 'リゾルバーが必要なのは処理がいるフィールドだけです。各子リゾルバーはホテルを親として受け取ります。',
        solution: X.code.resolvers,
        lang: 'javascript'
      }
    },
    'errors-nulls': {
      quiz: [
        { q: 'reviewsは[Review!]（null可能）で、そのサービスがタイムアウトしました。クライアントは何を受け取りますか？',
          o: ['data: nullとエラー', 'reviews: null、他のフィールド、errorsの項目', 'HTTP 500でデータなし', '空のreviewsリストでエラーなし'], a: 1,
          why: 'null可能なフィールドは自分の失敗を吸収します：nullになり、エラーはpathつきで記録されます。名前と価格は届きます。' },
        { q: '今度はreviewsが[Review!]!で、productはnull可能です。レビューサービスが失敗しました。どうなりますか？',
          o: ['product becomes null', 'reviewsが空のリストになる', 'reviewsだけがnullになる', '成功するまでサーバーが再試行する'], a: 0,
          why: 'non-nullのフィールドにはnullを入れられないので、最も近いnull可能な親、productへ移ります。' },
        { q: 'エラーのpath ["product", "reviews"]は何を教えてくれますか？',
          o: ['失敗したURL', 'リゾルバーのファイル名', 'ルートから失敗したフィールドまでのキー', 'フィールドが解決された順番'], a: 2,
          why: 'pathは応答の中の正確な場所を指すので、クライアントはどの部分が欠けているか分かります。' },
        { q: 'サーバーはHTTP 200で応答しました。それでもクライアントが確認すべきものは？',
          o: ['何もない：200は成功を意味する', 'Content-Lengthヘッダー', 'dataに__typenameがあるかどうか', '本文のerrorsリスト'], a: 3,
          why: '多くのGraphQLサーバーは、一部のフィールドが失敗しても200を返します。部分的なデータには、読むべきerrorsリストが付いてきます。' }
      ],
      tryit: {
        task: '<b>どう設計しますか？</b> ホテルページは、自社データベースのid・名前・客室、外部APIの天気、レビューサービスの評価を表示します。外部システムが1つ失敗してもホテルが消えないようにnull許容性を付け、部分的なデータを扱うクライアントのコードを書いてください。',
        hint: '自社データベースのフィールドはnon-nullにできます。外部システムに依存するフィールドはnull可能にすべきです。dataとerrorsの両方を読みます。',
        solution: X.code.errors,
        lang: 'javascript'
      }
    }
  });
})();
