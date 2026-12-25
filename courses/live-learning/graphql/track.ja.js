/* GraphQL track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
(function () {
  var X = { code: {
    starter: [
      '// server.js · Bento Board API (fictional) · Node 18+',
      '// npm install graphql graphql-yoga dataloader',
      "import { createServer } from 'node:http';",
      "import { createSchema, createYoga } from 'graphql-yoga';",
      '',
      '// in-memory data: shops and bentos',
      'const shops = [',
      "  { id: 's1', name: 'Kame Deli', area: 'Shibuya' },",
      "  { id: 's2', name: 'Midori Box', area: 'Ueno' },",
      '];',
      'const bentos = [',
      "  { id: 'b1', shopId: 's1', name: 'Salmon bento', price: 780, stock: 12 },",
      "  { id: 'b2', shopId: 's1', name: 'Karaage bento', price: 690, stock: 0 },",
      "  { id: 'b3', shopId: 's2', name: 'Veggie bento', price: 720, stock: 5 },",
      '];',
      '',
      'const typeDefs = `',
      '  type Shop { id: ID!  name: String!  area: String! }',
      '  type Bento { id: ID!  name: String!  price: Int!  stock: Int!  shop: Shop! }',
      '  type Query { bentos: [Bento!]! }',
      '`;',
      '',
      'const resolvers = {',
      '  Query: { bentos: () => bentos },',
      '  Bento: { shop: (b) => shops.find((s) => s.id === b.shopId) },   // TODO: DataLoader',
      '};',
      '',
      'const yoga = createYoga({ schema: createSchema({ typeDefs, resolvers }) });',
      "createServer(yoga).listen(4000, () => console.log('http://localhost:4000/graphql'));"
    ].join('\n')
  } };

  window.LL_TRACK = {
    cheatsheet: [
      {
        h: 'スキーマ（SDL）',
        rows: [
          ['type Book { … }', 'オブジェクト型：名前付きのフィールドがあり、それぞれに型がある'],
          ['String! · [Book!]!', '!は決してnullにならないこと。リストと要素にそれぞれ!を付ける'],
          ['Int Float String Boolean ID', '組み込みスカラー。Intは32ビット、IDは文字列として送られる'],
          ['enum Genre { … }', '許される値の決まった集合'],
          ['input CreateOrderInput { … }', '書き込みの引数の型：スカラー、enum、他の入力型だけ'],
          ['type Query / type Mutation', 'ルート型：読み取りと書き込みの入口'],
          ['@deprecated(reason: "…")', 'フィールドやenumの値を廃止予定にする。動作は続く']
        ]
      },
      {
        h: 'クエリとオペレーション',
        rows: [
          ['{ books { title } }', '選択セット：応答は同じ形でdataの下に返る'],
          ['book(id: "b1")', 'フィールドの引数'],
          ['query P($id: ID!) · 変数', '別のJSONで送る型付きの入力。クエリ本文は一定に保つ'],
          ['a: book(id: "b1")', 'エイリアス：フィールドの結果に付ける新しいキー'],
          ['fragment Card on Book · ...Card', '再利用できる選択。UIコンポーネントが持つことが多い'],
          ['__typename', '値のオブジェクト型。キャッシュはidと組み合わせて使う'],
          ['mutation { … }', '書き込み。トップレベルのミューテーションフィールドは順番に実行される']
        ]
      },
      {
        h: 'サーバーと実行',
        rows: [
          ['(parent, args, context, info)', 'リゾルバーの4つの引数'],
          ['デフォルトリゾルバー', 'リゾルバーを書かないとparent[fieldName]を返す'],
          ['context', 'リクエストごとに1回作る：ユーザー、データソース、ローダー'],
          ['兄弟フィールド', '同時に解決されることがある。合計時間は最も遅い経路で決まる'],
          ['pathつきのerrors[]', '失敗はdataと並べて記録され、フィールドのnullが場所を示す'],
          ['nullの伝播', 'non-nullフィールドのnullは、最も近いnull可能な親へ移る'],
          ['ペイロードのuserErrors', '想定内のビジネス上の問題を、例外ではなく型付きのデータで返す']
        ]
      },
      {
        h: 'パフォーマンスとキャッシュ',
        rows: [
          ['N+1', '一覧に1クエリ + 項目ごとに1クエリ。ページサイズとともに増える'],
          ['DataLoader', '1ティック内のload(key)をまとめ、重複を除き、リクエスト単位でキャッシュする'],
          ['バッチ関数', 'キーと同じ順序・同じ長さで値を返す'],
          ['正規化キャッシュ', 'オブジェクトを__typename:idで1回だけ保存。全画面が同じコピーを読む'],
          ['cache-first · network-only', '揃っていればキャッシュを使う · 常にサーバーに聞く'],
          ['永続化クエリ', 'SHA-256ハッシュを送る。読み取りをGETで送り、エッジでキャッシュできる'],
          ['Cache-Control', '共有データにはpublic、個人データにはprivate, no-store']
        ]
      },
      {
        h: '安全性と運用',
        rows: [
          ['深さ制限', '深く入れ子になったクエリを検証の段階で拒否する'],
          ['コスト分析', 'クエリが返しうるオブジェクト数を見積もり、上限を超えたら拒否する'],
          ['first ≤ N', 'リストフィールドには必ずページサイズの上限を設ける'],
          ['コネクション', 'edges { cursor node } + pageInfo { endCursor hasNextPage }'],
          ['Trusted documents（信頼済みドキュメント）', '自社アプリ向けの、既知のクエリの許可リスト'],
          ['p95 per resolver', 'すべてのフィールドをトレースし、遅いものにアラートを出す'],
          ['追加 → 非推奨 → 測定 → 削除', '/v2なしでスキーマを変える方法']
        ]
      }
    ],
    project: {
      title: 'Bento Board：速くて安全な小さなGraphQL API',
      intro: '東京で働く人向けの弁当注文ボード（店舗は架空）の裏側のAPIを作ります。N+1問題があり制限もない、動くサーバーから始めて、ミューテーション、分かりやすいエラー、バッチ化、ページネーション、非推奨化までを仕上げます。',
      steps: [
        '<b>スターターを動かす。</b>3つのパッケージをインストールしてサーバーを起動し、/graphqlのブラウザのエクスプローラーで<code>{ bentos { name price shop { name } } }</code>をクエリします。',
        '<b>N+1を見えるようにする。</b><code>Bento.shop</code>の呼び出しをすべてログに出し、配列に弁当を20個追加して、1回のクエリでの呼び出し回数を数えます。',
        '<b>DataLoaderを追加する。</b>リクエストごとのcontextに店舗のローダーを作り、キーの順に店舗を返し、1回のクエリで店舗の検索が1回になったことを確認します。',
        '<b>ミューテーションを追加する。</b>在庫を減らし、弁当を返し、在庫が足りないときは<code>userErrors</code>も返す<code>orderBento(input: OrderBentoInput!): OrderBentoPayload!</code>を書きます。',
        '<b>ページネーションする。</b><code>bentos</code>を、edges・カーソル・pageInfoを返すコネクション<code>bentos(first: Int = 10, after: String)</code>に置き換え、50を超えるfirstは拒否します。',
        '<b>スキーマを進化させる。</b><code>priceInfo { amount taxIncluded }</code>（食品は8%）を追加し、<code>price</code>に理由つきで@deprecatedを付けます。',
        '<b>まとめる。</b>短いREADMEに、試したクエリ、DataLoader前後の呼び出し回数、本番前に足したいものを1つ書きます。'
      ],
      starter: X.code.starter,
      done: [
        '店舗名つきのbentosクエリ1回で、弁当の数に関係なく店舗の検索が1回になる。',
        '在庫より多く注文するとfield ["quantity"]つきのuserErrorsが返り、在庫は変わらない。',
        'Salmon bentoを2個注文すると在庫が12から10になり、同じ応答で確認できる。',
        'bentos(first: 51)は分かりやすいメッセージで拒否され、ページはendCursorをたどって重複なく続く。',
        'priceは動き続けるがエクスプローラーで非推奨と表示され、780円の弁当のpriceInfo.taxIncludedは842になる。'
      ],
      stretch: [
        '深さかコストの制限を追加し、深く入れ子になったクエリがリゾルバーの動く前に拒否されることを示す。',
        '永続化クエリを有効にし、ハッシュだけを付けたGETで読み取りを送る。',
        '正規化キャッシュを使うクライアントページを作り、orderBentoが再取得なしで2つの画面の在庫を更新することを示す。'
      ]
    }
  };
})();
