/* Next.js track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (content at 950 ms vs 380 ms; 145 KB vs 15 KB of component JS). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'nx-what': {
    quiz: [
      { q: 'レッスンでは、素の React アプリは 950 ms、Next.js 版は 380 ms で本が表示されました。ここで Next.js が速いのはなぜ？', o: ['JavaScript エンジンが速いから', 'サーバーが本をすでに含んだ HTML を送るから', 'JavaScript のダウンロードを完全に省くから', '本をブラウザにキャッシュするから'], a: 1,
        why: 'ページコンポーネントがサーバーで動き、そこでデータを取得して完成した HTML を送りました。JavaScript はその後ハイドレーションのために読み込まれます。' },
      { q: 'ハイドレーションとは？', o: ['送る前に HTML を圧縮すること', '数秒ごとにデータを更新すること', 'TypeScript を JavaScript に変換すること', 'サーバーが描画した HTML に、React がイベント処理を付けること'], a: 3,
        why: 'ハイドレーションでサーバー描画の HTML が操作可能になります。終わるまでは、JavaScript が必要なボタンは反応しません。' },
      { q: 'Next.js と React について正しいのは？', o: ['Next.js は React の上に作られたフレームワークで、書くのは今まで通り React コンポーネント', 'Next.js は React を独自のコンポーネントモデルで置き換える', 'React がフレームワークで、Next.js はその中のライブラリ', 'Next.js は静的サイトにしか使えない'], a: 0,
        why: 'React は UI ライブラリです。Next.js はその周りにルーティング、サーバーレンダリング、データ取得、バンドル、デプロイを加えます。' },
      { q: 'マーケティングチームは、検索エンジンが読めて、遅いスマホでもすぐ内容が出るページを求めています。クライアントだけの React アプリより Next.js を選ぶ主な理由は？', o: ['UI コンポーネントが多いから', 'ホスティングが不要だから', 'ページをサーバーやビルド時に HTML にできるから', 'JavaScript を使わないから'], a: 2,
        why: 'サーバーやビルド時のレンダリングで HTML に本物の内容が入り、最初の表示とクローラーの両方に効きます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b>クライアントだけのコンポーネントが <code>useEffect</code> と <code>useState</code> でニュースを読み込むため、最初の HTML が空です。<code>https://api.kumo.example/news</code> をサーバーで取得してタイトルを一覧表示する、Next.js の <b>async なページコンポーネント</b>に書き直してください。',
      hint: 'フックを外します。default export を async にし、fetch を await、res.json() のあと結果を map します。',
      solution: '// app/news/page.tsx\ntype News = { id: number; title: string };\n\nexport default async function NewsPage() {\n  const res = await fetch(\'https://api.kumo.example/news\');\n  const items: News[] = await res.json();\n  return (\n    <ul>\n      {items.map((n) => <li key={n.id}>{n.title}</li>)}\n    </ul>\n  );\n}',
      lang: 'typescript'
    }
  },
  'nx-routing': {
    quiz: [
      { q: 'URL /blog/hello-next に応答するファイルは？', o: ['app/blog/hello-next.tsx', 'app/blog/[slug]/page.tsx', 'pages/blog/[slug]/layout.tsx', 'app/blog/[slug]/route.tsx'], a: 1,
        why: 'App Router では、セグメントごとのフォルダと page.tsx でルートになります。[slug] が動的セグメントです。' },
      { q: 'app/(shop)/cart/page.tsx を追加しました。URL は？', o: ['/(shop)/cart', '/shop/cart', '/cart', 'アクセスできない'], a: 2,
        why: 'かっこ付きのフォルダはルートグループです。ファイルを整理し、専用レイアウトも持てますが、URL には含まれません。' },
      { q: 'ユーザーが Link で /blog から /blog/hello-next に移動したとき、app/blog/layout.tsx はどうなる？', o: ['マウントされたまま状態も保ち、変わるのはページの部分だけ', '破棄されて作り直される', 'ドキュメント全体が再読み込みされる', 'ルートレイアウトに置き換えられる'], a: 0,
        why: 'レイアウトはその下のページで共有されるので、クライアント側の遷移中も画面に残ります。' },
      { q: 'Next.js 15 以降、ページコンポーネントでスラッグを読むには？', o: ['props.slug', 'Server Component で useRouter().slug', 'window.location.pathname', 'const { slug } = await params'], a: 3,
        why: '最近のバージョンでは params は Promise なので await します。useRouter はクライアント用のフックで、サーバーには window がありません。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b>Kumo Books は <code>/books/&lt;isbn&gt;</code> に商品ページが必要で、どの本のページにも共通の「Books」サイドバーを付けたいと考えています。フォルダのパスと、「Book &lt;isbn&gt;」と表示するページコンポーネントを書いてください。',
      hint: 'セクション用のフォルダに専用レイアウトを置き、その中に動的フォルダを作ります。',
      solution: '// app/books/layout.tsx  → sidebar for /books/*\n// app/books/[isbn]/page.tsx\ntype Props = { params: Promise<{ isbn: string }> };\n\nexport default async function BookPage({ params }: Props) {\n  const { isbn } = await params;\n  return <h1>Book {isbn}</h1>;\n}',
      lang: 'typescript'
    }
  },
  'nx-server-client': {
    quiz: [
      { q: 'レッスンでは、Page に \'use client\' を付けるとブラウザの JS が 15 KB から 145 KB に増えました。なぜ？', o: ['Client Component は圧縮率が低いから', 'Page が import するものすべてがクライアントコードになり、70 KB の markdown ライブラリも含まれるから', 'Next.js がディレクティブごとに 130 KB のランタイムを足すから', 'Server Component は必ず複製されるから'], a: 1,
        why: "'use client' は境界の印です。そのファイルと import 先がすべてブラウザに送られます。境界は小さな末端に置きましょう。" },
      { q: 'Client Component でなければならないのは？', o: ['静的なリンクだけのフッター', 'データベースから読む商品説明', 'useState と onClick を使う「いいね」ボタン', 'fetch を await するページ'], a: 2,
        why: '状態とイベント処理はブラウザでしか動きません。ほかはサーバーで描画でき、JS を送りません。' },
      { q: 'Server Component から Client Component へ安全に渡せる props は？', o: ['{ id: 42, name: "Tea set" }', 'データベース接続', '独自クラスのインスタンス', 'サーバーで定義した普通の関数'], a: 0,
        why: 'props はネットワークを越えるので、シリアライズ可能（文字列、数値、配列、プレーンなオブジェクト）でなければなりません。Server Action は例外的に渡せる関数です。' },
      { q: 'クライアントのコードが読める環境変数は？', o: ['DB_PASSWORD', 'STRIPE_SECRET', 'API_TOKEN', 'NEXT_PUBLIC_SHOP_NAME'], a: 3,
        why: 'ブラウザ用バンドルに組み込まれるのは NEXT_PUBLIC_ で始まる変数だけです。ほかはサーバーに残ります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b>商品ページのファイルが、お気に入り（ハート）ボタンがあるという理由だけで <code>\'use client\'</code> で始まっています。分割してください。ページは商品を読む Server Component のままにし、ボタンは <code>productId</code> を受け取る専用の Client Component に移します。',
      hint: 'ファイルは 2 つ。ディレクティブはボタンのファイルの先頭だけに付け、ページは数値を props で渡します。',
      solution: '// app/product/[id]/fav-button.tsx\n\'use client\';\nimport { useState } from \'react\';\n\nexport default function FavButton({ productId }: { productId: number }) {\n  const [on, setOn] = useState(false);\n  return <button onClick={() => setOn(!on)}>{on ? \'♥\' : \'♡\'} {productId}</button>;\n}\n\n// app/product/[id]/page.tsx  (no directive: Server Component)\nimport FavButton from \'./fav-button\';\n\nexport default async function Page({ params }: { params: Promise<{ id: string }> }) {\n  const { id } = await params;\n  const p = await getProduct(id);\n  return (\n    <main>\n      <h1>{p.name}</h1>\n      <FavButton productId={p.id} />\n    </main>\n  );\n}',
      lang: 'typescript'
    }
  }
});
