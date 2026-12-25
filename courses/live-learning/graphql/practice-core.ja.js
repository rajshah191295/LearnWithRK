/* GraphQL track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
(function () {
  var X = { code: {
    why: [
      'query StoreScreen {',
      '  store(id: "s3") {',
      '    name',
      '    openingHours',
      '    staff { name }',
      '    stock(productId: "p9") { quantity }',
      '  }',
      '}',
      '// one POST /graphql instead of 3 GET requests'
    ].join('\n'),
    schema: [
      'enum RoomType { SINGLE DOUBLE SUITE }',
      '',
      'type Hotel {',
      '  id: ID!',
      '  name: String!',
      '  rooms: [Room!]!      # always a list, no null rooms',
      '}',
      '',
      'type Room {',
      '  id: ID!',
      '  type: RoomType!',
      '  pricePerNight: Int!  # yen',
      '  hotel: Hotel!',
      '  note: String         # may be null',
      '}',
      '',
      'type Query {',
      '  hotel(id: ID!): Hotel   # null when not found',
      '}'
    ].join('\n'),
    queries: [
      'query HotelPair($a: ID!, $b: ID!) {',
      '  first: hotel(id: $a) { ...HotelCard }',
      '  second: hotel(id: $b) { ...HotelCard }',
      '}',
      '',
      'fragment HotelCard on Hotel {',
      '  __typename',
      '  id',
      '  name',
      '  rooms { type pricePerNight }',
      '}',
      '',
      '// variables: { "a": "h1", "b": "h2" }'
    ].join('\n')
  } };

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'why-graphql': {
      quiz: [
        { q: '注文画面が使うのは6フィールドなのに、3つのREST呼び出しは72フィールド・7.3 KBをダウンロードしました。この問題を何と呼びますか？',
          o: ['アンダーフェッチ', 'オーバーフェッチ', 'N+1クエリ', 'キャッシュミス'], a: 1,
          why: '使わないフィールドまで受け取るのが<b>オーバーフェッチ</b>です。アンダーフェッチはその裏返しで、1回の呼び出しで揃わず、追加の呼び出しが必要になることです。' },
        { q: 'RESTの版で、リクエストが2つの波に分かれたのはなぜですか？',
          o: ['HTTPでは同時に2リクエストしか送れないから', 'サーバーが遅かったから', '顧客と商品の呼び出しには、先に注文の応答が必要だったから', '携帯電話は並列リクエストを送れないから'], a: 2,
          why: '第2波は第1波のデータ（顧客ID）に依存していました。依存する呼び出しは前の応答が届くまで始められないので、波ごとに1往復が加わります。' },
        { q: 'GraphQLサーバーはクエリに対して何を返しますか？',
          o: ['クエリと同じ形のJSONを、dataキーの下に', 'クエリに含まれるすべての型のすべてのフィールド', '次に取得すべきURLの一覧', '関係するデータベーステーブルの行'], a: 0,
          why: '応答はクエリを映したものです：同じ入れ子で、求めたフィールドだけが<b>data</b>に包まれて返ります。' },
        { q: 'RESTからGraphQLに移るときの本当のコストはどれですか？',
          o: ['クライアントがJSONを使えなくなる', 'すべてのクライアントが最初にスキーマ全体をダウンロードしなければならない', 'クエリが引数を取れない', 'URLによるHTTPキャッシュがそのままでは効かなくなる'], a: 3,
          why: '読み取りは通常1つのエンドポイントへのPOSTで送られるので、URLをキーにするブラウザやCDNのキャッシュは既定では役に立ちません。答えの1つとして、後のレッスンで永続化クエリを扱います。' }
      ],
      tryit: {
        task: '<b>何を書きますか？</b> ショップアプリの店舗画面は、店名、営業時間、スタッフの名前、商品p9の在庫数を表示します。現在は<code>/stores/s3</code>、<code>/stores/s3/staff</code>、<code>/stock?store=s3&amp;product=p9</code>を呼んでいます。この画面用のGraphQLクエリを1つ書いてください。',
        hint: '<code>store(id: "s3")</code>のようなルートフィールドから始め、関連データをその中に入れ子にします。画面が表示するフィールドだけを求めましょう。',
        solution: X.code.why,
        lang: 'javascript'
      }
    },
    'schema-types': {
      quiz: [
        { q: '「リストは必ずあり、要素もnullにならない」を意味するリスト型はどれですか？',
          o: ['[String]', '[String!]', '[String]!', '[String!]!'], a: 3,
          why: '内側の!で要素がnon-nullに、外側の!でリスト自体がnon-nullになります。空のリストは許されます。' },
        { q: 'レッスンでは、book(id: ID!)は!なしのBookを返します。なぜですか？',
          o: ['見つからない本をnullとして返せるから', 'スキーマで本は任意項目だから', '引数とnon-nullの戻り値は組み合わせられないから', 'IDの値は常にnull可能だから'], a: 0,
          why: 'そのidの本がなければ、nullが正直な答えです。戻り値がnon-nullだと、「見つからない」がエラーになってしまいます。' },
        { q: 'Genre { COOKING TRAVEL HISTORY }のようなenumは何を保証しますか？',
          o: ['値が数値として保存される', 'それらの値だけが受け付けられ、返される', 'フィールドが決してnullにならない', '値がアルファベット順に並ぶ'], a: 1,
          why: 'enumはフィールドを決まった集合に限定します。null許容性は別の話で、genre: Genreは!がなければnullもありえます。' },
        { q: 'ID型の値はJSONでどう送られますか？',
          o: ['数値として', 'base64のオブジェクトとして', '文字列として', 'UUIDオブジェクトとして'], a: 2,
          why: 'IDは数字に見えても文字列としてシリアライズされます。クライアントはIDで計算をしてはいけません。' }
      ],
      tryit: {
        task: '<b>どう設計しますか？</b> ホテル予約API（架空の「Yado Plus」）には、名前と客室を持つホテルと、タイプ（シングル、ダブル、スイート）、1泊の料金（円）、所属ホテル、任意のメモを持つ客室が必要です。適切な<code>!</code>と、ホテルを1件取得するルートフィールドを付けて、スキーマをSDLで書いてください。',
        hint: '客室タイプにはenumを使います。客室のリストは通常<code>[Room!]!</code>です。本当に欠けうるフィールドはどれか考えましょう。',
        solution: X.code.schema,
        lang: 'javascript'
      }
    },
    'queries': {
      quiz: [
        { q: '本b1と本b2の価格を1つのクエリで取得したいとき、これを有効にするのは何ですか？',
          o: ['フラグメント', 'a:やb:のようなエイリアス', '変数', 'ディレクティブ'], a: 1,
          why: 'bookフィールドが2つあると"book"というキーがぶつかります。エイリアスなら応答の中で結果ごとに別のキーが付きます。' },
        { q: 'アプリが値をクエリ本文に書かず、変数で送るべきなのはなぜですか？',
          o: ['変数のほうがデータベースで速く動くから', 'クエリ本文が変わらず、値は型付きで構文を注入できないから', '文字列を入れられるのは変数だけだから', 'サーバーがキャッシュするのは変数だけだから'], a: 1,
          why: '本文が一定のクエリは検証・永続化・ログ記録を一度で済ませられ、型付きの変数は別のJSONで届きます。' },
        { q: 'クエリがスキーマにないisbn13を求めています。いつ失敗しますか？',
          o: ['検証の段階で、リゾルバーが動く前に', 'isbn13のリゾルバーが例外を投げたとき', 'データベースにその列がないときだけ', '失敗せず、フィールドがnullで返る'], a: 0,
          why: 'どのクエリもまずスキーマに対して検証されます。未知のフィールドはメッセージ、行、列つきで拒否されます。' },
        { q: 'レッスンの本に対して、__typenameは何を返しますか？',
          o: ['"Query"', '"b1"', '"Book"', '"Card"'], a: 2,
          why: '__typenameはその値のオブジェクト型の名前を返します。キャッシュはidと組み合わせてオブジェクトを識別します。' }
      ],
      tryit: {
        task: '<b>何を書きますか？</b> 比較ページでは、2つのホテルh1とh2を並べて、それぞれ型名、id、名前、全客室のタイプと1泊の料金を表示します。フィールドを繰り返さないよう、<b>変数</b>、<b>エイリアス</b>、<b>フラグメント</b>を使ったクエリを1つ書いてください。',
        hint: '<code>$a: ID!</code>と<code>$b: ID!</code>を宣言します。同じルートフィールドに2つのエイリアスを使い、両方にHotelのフラグメントを1つ展開します。',
        solution: X.code.queries,
        lang: 'javascript'
      }
    }
  });
})();
