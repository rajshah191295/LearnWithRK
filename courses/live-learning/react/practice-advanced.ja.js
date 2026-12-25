/* React track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'memo-profiler': {
    quiz: [
      { q: 'App は <code>query</code> という state を持ち、Header、SearchBox、ProductList を描画します。ユーザーが1文字入力しました。memo がない場合、描画されるのはどれ？',
        o: ['App だけ', 'App と SearchBox だけ', 'App と3つの子すべて', 'props が変わったコンポーネントだけ'], a: 2,
        why: 'state が変わると、そのコンポーネントと、既定ではその下の子すべてが描画されます。そのうえで React は出力が変わった所だけ DOM を更新します。' },
      { q: 'ProductList は <code>memo</code> で包まれていますが、App は <code>onSelect={id =&gt; track(id)}</code> を渡しています。ProductList がキー入力のたびに描画されるのはなぜ？',
        o: ['memo はクラスコンポーネントでしか動かないから', 'インラインのアロー関数は描画のたびに新しくなり、prop が前回と等しくないから', '開発時の memo は描画を一切スキップしないから', 'ProductList が自分の state を読んでいるから'], a: 1,
        why: 'memo は各 prop を Object.is で比べます。新しい関数や配列は、見た目が同じでもこの比較に失敗します。useCallback / useMemo は同じ参照を保ちます。' },
      { q: 'レッスンではコミットが 12.5 ms から 1.3 ms になりました。memo を足す<b>前</b>にすべきことは？',
        o: ['アプリのすべてのハンドラに useCallback を付ける', 'リストをクラスコンポーネントで書き直す', 'Strict Mode をオフにする', 'React DevTools Profiler で操作を記録し、遅いコンポーネントを見つける'], a: 3,
        why: 'ProductList が 12.5 ms のうち 11.2 ms を使っていました。測れば時間の使い道が分かります。安いコンポーネントをメモ化しても、手間と雑音が増えるだけです。' },
      { q: 'Header は props のない memo コンポーネントで、<code>ThemeContext</code> を読んでいます。テーマが変わると、どうなる？',
        o: ['Header は再レンダーされる。読んでいる context が変わるとコンポーネントは再レンダーされるから', '何も起きない。props が同じなら memo がすべての描画を止めるから', 'DOM だけが更新され、Header は実行されない', 'アプリ全体が再マウントされる'], a: 0,
        why: 'memo が比べるのは props だけです。context を読むとそのコンポーネントは購読者になるので、context の値が新しくなれば結局描画されます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>Dashboard</code> は、ヘッダーの時計が進むたびに遅い <code>Chart</code> を再レンダーします。Dashboard は <code>data={rows.filter(r =&gt; r.active)}</code> と <code>onPick={p =&gt; setPicked(p)}</code> を渡しています。時計による Chart の描画をスキップさせましょう。',
      hint: 'Chart を memo で包み、rows が変わらない間は両方の props が同じ参照を保つようにします。',
      solution: [
        'const Chart = memo(function Chart({ data, onPick }) { /* slow drawing */ });',
        '',
        'function Dashboard({ rows }) {',
        '  const [picked, setPicked] = useState(null);',
        '  const active = useMemo(() => rows.filter(r => r.active), [rows]);',
        '  const onPick = useCallback(p => setPicked(p), []);',
        '  return <Chart data={active} onPick={onPick} />;',
        '}',
        '// Better still: move the clock state into its own <Clock /> component,',
        '// so its ticks never render Dashboard at all.'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'reducers': {
    quiz: [
      { q: 'カートには sencha ×2（各 $12）があり、matcha はありません。10% クーポンを適用します。レッスンで表示される合計は？',
        o: ['$24.00', '$21.60', '$22.80', '$26.40'], a: 1,
        why: '小計 2 × $12 = $24.00、それに × 0.9 で $21.60。reducer が保存するのは <code>off: 10</code> だけで、合計は描画中に計算します。' },
      { q: 'バグになる reducer の行はどれ？',
        o: ['<code>return { ...state, off: action.pct };</code>', '<code>return { ...state, items: state.items.filter(i =&gt; i.id !== action.id) };</code>', '<code>state.items.push(item); return state;</code>', '<code>throw new Error(\'Unknown action\');</code>'], a: 2,
        why: 'push は古い配列を書き換え、同じ state オブジェクトを返すので、React が変化に気づかないことがあります。新しいオブジェクトと配列を返しましょう。' },
      { q: 'useReducer を使うコンポーネントで、<code>fetch()</code> の呼び出しはどこに置く？',
        o: ['イベントハンドラか effect に置き、結果を dispatch する', 'reducer の中、switch の前', 'useReducer に渡す初期 state の中', 'switch の default の中'], a: 0,
        why: 'reducer は純粋でなければなりません。同じ state と action なら同じ結果です。副作用はイベントハンドラか effect に置き、そこからデータ付きのアクションを dispatch します。' },
      { q: 'sencha を2回目に追加しました。reducer は何を返す？',
        o: ['qty を 2 に変えた、同じ state オブジェクト', 'qty 1 の sencha の行をもう1つ', '何も返さない。dispatch が state を直接更新する', '新しい sencha オブジェクト（qty 2）を持つ新しい state。matcha のオブジェクトは再利用'], a: 3,
        why: '<code>map</code> が新しい配列を作り、変わった品目だけが <code>{ ...i, qty: i.qty + 1 }</code> で新しいオブジェクトになります。変わらない品目は再利用されます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> To-Do リスト用の <code>todosReducer</code> を書きましょう。アクションは3つ：<code>added</code>（<code>id</code> と <code>text</code> 付き）、<code>toggled</code>（id で <code>done</code> を反転）、<code>deleted</code>（id で削除）。何も書き換えないこと。',
      hint: '追加はスプレッド、反転はコピーしたオブジェクトで map、削除は filter。未知の type では例外を投げます。',
      solution: [
        'function todosReducer(todos, action) {',
        '  switch (action.type) {',
        '    case \'added\':',
        '      return [...todos, { id: action.id, text: action.text, done: false }];',
        '    case \'toggled\':',
        '      return todos.map(t => t.id === action.id ? { ...t, done: !t.done } : t);',
        '    case \'deleted\':',
        '      return todos.filter(t => t.id !== action.id);',
        '    default:',
        '      throw new Error(\'Unknown action: \' + action.type);',
        '  }',
        '}',
        '',
        '// const [todos, dispatch] = useReducer(todosReducer, []);'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'routing': {
    quiz: [
      { q: 'アプリは Link で <b>/</b> から <b>/books</b>、さらに <b>/books/42</b> へ移動します。ページ全体の読み込みは合計何回？',
        o: ['3', '2', '1', '0'], a: 2,
        why: 'HTML 文書を読み込むのは最初の訪問だけです。Link は History API で URL を更新し、ルーターがその場で新しいルートを描画します。' },
      { q: 'ルートは <code>books/:id</code>、URL は <b>/books/42</b> です。<code>useParams()</code> が返すのは？',
        o: ['<code>{ id: 42 }</code>', '<code>{ id: "42" }</code>', '<code>"42"</code>', '<code>{ books: "42" }</code>'], a: 1,
        why: 'params はセグメント名をキーにしたオブジェクトで、値は常に文字列です。必要なら Number() で変換します。' },
      { q: 'Layout は <code>&lt;Nav /&gt;</code> と <code>&lt;Outlet /&gt;</code> を描画します。/books から /books/42 へ移動したとき、Layout はどうなる？',
        o: ['マウントされたままで、Outlet の中身だけが変わる', 'アンマウントされて再マウントされ、state を失う', 'ブラウザがサーバーから読み込み直す', 'BookPage に置き換えられる'], a: 0,
        why: 'どちらの URL も同じ親ルートに一致するので、React は Layout を残し、Outlet に描画される子だけを入れ替えます。' },
      { q: '/books/42 へのディープリンクはクリックで移動すると動きますが、ブラウザで再読み込みするとサーバーの 404 になります。直し方は？',
        o: ['Nav に Link を増やす', 'Link の代わりに <code>&lt;a href&gt;</code> を使う', 'そのルートを一覧の先頭に移す', 'アプリのルートには index.html を返すようサーバーを設定し、ルーターに処理させる'], a: 3,
        why: '再読み込みではブラウザがサーバーに /books/42 を要求します。SPA には index.html への書き換えが必要で、そのあとクライアントのルーターがパスを照合します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> アカウント画面を追加します。<b>/account</b> ではサイドバー付きの AccountLayout を表示し、<b>/account</b> 自体では Profile、<b>/account/orders/:orderId</b> では注文1件（Order）を表示します。ルートのオブジェクトと Order コンポーネントを書きましょう。',
      hint: 'account をルートルートの子にし、独自の element と children を持たせます。index ルートと動的セグメントを用意します。',
      solution: [
        '{ path: \'account\', element: <AccountLayout />, children: [',
        '  { index: true, element: <Profile /> },',
        '  { path: \'orders/:orderId\', element: <Order /> },',
        ']},',
        '',
        'function AccountLayout() {',
        '  return <div className="account"><Sidebar /><Outlet /></div>;',
        '}',
        '',
        'function Order() {',
        '  const { orderId } = useParams();',
        '  return <h2>Order {orderId}</h2>;',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'server-components': {
    quiz: [
      { q: 'レッスンのページは、すべて Client Component なら 88 KB の JavaScript を送ります。Server Components を使うとどれだけ？',
        o: ['88 KB', '76 KB', '48 KB', '12 KB'], a: 3,
        why: 'markdown ライブラリ（48 KB）、日付ライブラリ（22 KB）、ページのコード（6 KB）はサーバーに残ります。送られるのは gallery（9 KB）と AddToCart（3 KB）だけで、12 KB です。' },
      { q: 'Client Component でなければならないのはどれ？',
        o: ['データベースのクエリを await して表を描画するもの', 'useState でクリック数を数えるボタン', '大きなライブラリで日付を整形するもの', '秘密の API キーを読むページ'], a: 1,
        why: 'state とイベントハンドラにはブラウザの JavaScript が必要です。データの読み取り、秘密情報、重い整形はサーバーのほうが向いています。' },
      { q: 'Server Component が <code>&lt;AddToCart onAdd={() =&gt; save(id)} /&gt;</code> を描画し、AddToCart は Client Component です。どうなる？',
        o: ['失敗する。普通の関数は境界を越えてシリアライズできない', '動く。関数はテキストとして送られる', '動くが、開発時だけ', 'クリックのたびにサーバーで関数が実行される'], a: 0,
        why: 'Client Component へ渡す props はシリアライズ可能でなければなりません。データ（id、price）を渡すか、\'use server\' を付けた Server Function を使います。' },
      { q: '<code>\'use client\'</code> は普通どこに置く？',
        o: ['すべて動くように、ルートレイアウトの先頭', 'プロジェクトのすべてのファイル', '操作できる最小のコンポーネントの先頭。ツリーのできるだけ下', 'コンポーネントの JSX の中'], a: 2,
        why: 'このディレクティブは、そのファイルと import 先すべてをクライアントコードにします。下のほうに置けば、残りのツリーはサーバーに残り、バンドルも小さく保てます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> ブログ記事のページは、データベースから記事を取得し、いいね数を state で数える Like ボタンを表示します。Server Component のページと小さな Client Component に分け、シリアライズ可能な props だけを渡しましょう。',
      hint: 'ページは async でデータを await します。LikeButton のファイルは \'use client\' で始め、記事の id と最初のいいね数を受け取ります。',
      solution: [
        '// app/posts/[slug]/page.jsx (server)',
        'import LikeButton from \'./LikeButton\';',
        'export default async function PostPage({ params }) {',
        '  const { slug } = await params;',
        '  const post = await db.post.find(slug);',
        '  return (<article><h1>{post.title}</h1><p>{post.body}</p>',
        '    <LikeButton postId={post.id} start={post.likes} /></article>);',
        '}',
        '',
        '// app/posts/[slug]/LikeButton.jsx',
        '\'use client\';',
        'import { useState } from \'react\';',
        'export default function LikeButton({ postId, start }) {',
        '  const [likes, setLikes] = useState(start);',
        '  return <button onClick={() => setLikes(likes + 1)}>Like ({likes})</button>;',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
