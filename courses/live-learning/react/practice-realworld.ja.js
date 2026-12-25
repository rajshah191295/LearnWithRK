/* React track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Numbers match realworld.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'stale-closure': {
    quiz: [
      { q: 'レッスンでは、依存配列 <code>[]</code> のインターバルが <code>setCount(count + 1)</code> を実行します。5 秒後のカウンターの表示は？',
        o: ['5', '1', '0', '増え続けるが、速さが 2 倍'], a: 1,
        why: 'コールバックは最初のレンダーの <code>count</code>（0）を閉じ込めています。毎回 0 + 1 = 1 をセットするので、表示は 1 のままです。' },
      { q: 'インターバルを 1 回だけ作ったまま、正しく数えられる修正はどれですか？',
        o: ['依存配列に <code>count</code> を追加する', '<code>useState</code> をコンポーネントの外に出す', '<code>setCount(c =&gt; c + 1)</code> を使う', '<code>setInterval</code> の代わりに <code>setTimeout</code> を使う'], a: 2,
        why: '関数型の更新は最新の状態を受け取るので、コールバックは <code>count</code> を読みません。依存配列に <code>count</code> を加えても動きますが、毎回インターバルを壊して作り直すことになります。' },
      { q: 'コンポーネント本体で <code>filters = { region, days: 7 }</code> を作ると、<code>useEffect(..., [filters])</code> が毎回のレンダー後に動くのはなぜですか？',
        o: ['React は依存値を <code>Object.is</code> で比べ、新しいオブジェクトは古いものと決して等しくならないから', '依存配列にオブジェクトがあるエフェクトは必ず 2 回動くから', '<code>region</code> が props だから', '<code>days</code> が数値だから'], a: 0,
        why: 'レンダーごとに同じ値の新しいオブジェクトが作られます。<code>Object.is(old, new)</code> は false なので、React は依存値が変わったと判断します。' },
      { q: '1 往復に 200 ms かかり、タブが 6 つ開いています。ループは 1 分に何回リクエストを送りますか？',
        o: ['300', '1,200', '12', '1,800'], a: 3,
        why: '60,000 ms ÷ 200 ms = タブ 1 つで 1 分に 300 リクエスト、× 6 タブ = 1,800。通常の 12 の 150 倍です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 検索ボックスのコンポーネントが <code>useEffect(() =&gt; { search(options).then(setResults); }, [options])</code> を実行し、<code>options = { query, limit: 20 }</code> はコンポーネント本体で作られています。ネットワークタブにはリクエストが延々と並びます。<code>query</code> が変わったときだけ動き、新しい検索の後に届いたレスポンスは無視するよう、エフェクトを書き直してください。',
      hint: 'プリミティブの <code>query</code> に依存させ、options オブジェクトはエフェクト内で作り、クリーンアップで true にするローカルの <code>ignore</code> フラグを使います。',
      solution: [
        'useEffect(() => {',
        '  let ignore = false;',
        '  search({ query, limit: 20 }).then((data) => {',
        '    if (!ignore) setResults(data);',
        '  });',
        '  return () => { ignore = true; };',
        '}, [query]);'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'a11y': {
    quiz: [
      { q: '<code>&lt;div onClick={reserve}&gt;Reserve&lt;/div&gt;</code> が重大な指摘になるのはなぜですか？',
        o: ['button よりレンダーが遅いから', 'Tab で移動できず、Enter と Space が効かず、ボタンのロールもないから', 'React では div に onClick を付けられないから', 'サーバーレンダリングを壊すから'], a: 1,
        why: 'マウスなら押せますが、キーボードやスクリーンリーダーの利用者は使えません。ネイティブの <code>&lt;button&gt;</code> ならフォーカス・キー操作・ロールが最初から付きます。' },
      { q: 'レベル AA で、通常の本文テキストに必要な最低コントラスト比は？',
        o: ['3:1', '7:1', '4.5:1', '2:1'], a: 2,
        why: 'AA では通常のテキストに 4.5:1（大きなテキストは 3:1）が必要です。7:1 はより厳しい AAA の基準です。補足テキストは 3.1:1 で不合格、新しい色では 7.2:1 です。' },
      { q: '予約ダイアログを閉じたとき、フォーカスはどうなるべきですか？',
        o: ['ダイアログを開いたボタンに戻る', 'ページの先頭に移る', '閉じたダイアログに残る', 'キーボード利用者には関係ない'], a: 0,
        why: 'フォーカスを戻せば利用者は位置を見失いません。<code>showModal()</code> で開いたネイティブの <code>&lt;dialog&gt;</code> は現在のブラウザでこれを行います。自作のモーダルは自分で行う必要があります。' },
      { q: 'フォーカスを動かさずに「予約完了：12月2日 14:00」を読み上げるには？',
        o: ['<code>alert()</code> で表示する', '<code>tabIndex={0}</code> を付ける', '文字を大きく太字にする', 'ページに最初からある <code>role="status"</code> の要素に入れる'], a: 3,
        why: '<code>role="status"</code> は控えめなライブリージョンで、スクリーンリーダーは今の読み上げの後に変化を読みます。メッセージが変わる前から存在していないと、読まれないことがあります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> あるショップのメルマガ登録フォームには <code>&lt;input placeholder="Email" /&gt;</code> と <code>&lt;span onClick={subscribe}&gt;Join&lt;/span&gt;</code> があります。登録後「Thanks!」と表示されますが、読み上げられません。アクセシブルになるよう JSX を書き直してください。',
      hint: '修正は 3 つ：<code>htmlFor</code>/<code>id</code> で結んだ本物のラベル、本物のボタン、常に描画されるライブリージョンです。',
      solution: [
        'function Newsletter({ email, setEmail, subscribe, message }) {',
        '  return (',
        '    <form onSubmit={(e) => { e.preventDefault(); subscribe(); }}>',
        '      <label htmlFor="nl-email">Email</label>',
        '      <input id="nl-email" type="email" value={email}',
        '        onChange={(e) => setEmail(e.target.value)} />',
        '      <button type="submit">Join</button>',
        '      <p role="status">{message}</p>',
        '    </form>',
        '  );',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'testing': {
    quiz: [
      { q: 'Add latte ボタンを探すとき、最初に試すべきクエリは？',
        o: ['<code>getByTestId(\'add-btn\')</code>', '<code>container.querySelector(\'.btn\')</code>', '<code>getByRole(\'button\', { name: /add latte/i })</code>', '<code>getByText(\'¥480\')</code>'], a: 2,
        why: 'ロールのクエリは、利用者や支援技術がページを見る方法と一致します。テスト ID や CSS セレクターは振る舞いではなくマークアップを試すので、最後の手段です。' },
      { q: 'カートのバッジはネットワークの応答後に更新されます。それを待つクエリは？',
        o: ['<code>findByText</code>', '<code>getByText</code>', '<code>queryByText</code>', '<code>screen.debug()</code>'], a: 0,
        why: '<code>findBy</code> は Promise を返し、要素が現れるまで再試行します（既定は 1 秒）。<code>getBy</code> はすぐ失敗し、<code>queryBy</code> は null を返します。' },
      { q: 'チームが useState から useReducer に切り替え、アプリは正常に動きました。利用者視点のテストは何件壊れましたか？',
        o: ['14', '60', '208', '0'], a: 3,
        why: '利用者のように操作するテストは状態の持ち方を気にしないので、0 件です。内部状態を読む 14 件は、何も問題がないのに壊れました。' },
      { q: 'コンポーネント内の <code>fetch</code> をモックせず、MSW で API をモックする主な理由は？',
        o: ['MSW を使うとテストが本物のブラウザで動くから', 'コンポーネントが本物のリクエスト処理を実行し、同じハンドラーを開発でも再利用できるから', 'MSW を使えば <code>await</code> が不要になるから', 'Vitest では fetch のモックが禁止されているから'], a: 1,
        why: 'MSW はネットワーク層で横取りするので、コンポーネントもデータ用フックも HTTP クライアントも変更なしで動きます。fetch を別のクライアントに替えてもテストは壊れません。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>&lt;Login /&gt;</code> フォームには「Email」「Password」というラベルの入力欄と「Sign in」ボタンがあります。成功すると API は <code>{ name: \'Aiko\' }</code> を返し、ページに「Welcome, Aiko」と表示されます。Testing Library、userEvent、<code>POST /api/login</code> 用の MSW ハンドラーを使ってテストを書いてください。',
      hint: '<code>getByLabelText</code> で入力欄を探し、<code>user.type</code> で入力し、ロールでボタンを押し、<code>findByText</code> で待ちます。',
      solution: [
        'test(\'signs the user in\', async () => {',
        '  server.use(http.post(\'/api/login\', () =>',
        '    HttpResponse.json({ name: \'Aiko\' })));',
        '  const user = userEvent.setup();',
        '  render(<Login />);',
        '  await user.type(screen.getByLabelText(/email/i), \'aiko@example.com\');',
        '  await user.type(screen.getByLabelText(/password/i), \'secret-pass\');',
        '  await user.click(screen.getByRole(\'button\', { name: /sign in/i }));',
        '  expect(await screen.findByText(/welcome, aiko/i)).toBeInTheDocument();',
        '});'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'app-structure': {
    quiz: [
      { q: 'レッスンで、配送の絞り込みの変更は、種類別と機能別でそれぞれいくつのフォルダーに及びましたか？',
        o: ['1 と 5', '5 と 1', '120 と 20', '5 と 5'], a: 1,
        why: '種類別では components、hooks、services、utils、pages の 5 つに広がりました。機能別では features/shipments の 1 つで済みました。' },
      { q: '配送一覧の絞り込み（状態、期間、ページ）は、ふつうどこに置くべきですか？',
        o: ['グローバルストア', 'ルートの context プロバイダー', 'URL の検索パラメーター', 'localStorage'], a: 2,
        why: 'URL の状態は再読み込みでも残り、リンクで共有でき、戻るボタンも効きます。グローバルストアや context は、多くのコンポーネントが必要とし、アドレスに含めない状態のためのものです。' },
      { q: '<code>shared/ui</code> に置くべきものは？',
        o: ['データ取得や業務ルールを含まない Button、Table、Dialog などのシンプルな部品', '配送 API のフック', '2 つ以上のファイルで使うものすべて', 'ページコンポーネントとルート'], a: 0,
        why: '共有 UI はどの機能でも使えなければならないので、業務ロジックを含めません。機能のコードは、2 つ目の機能が本当に必要とするまで、その機能フォルダーに置きます。' },
      { q: '「ほかの機能は index.js 経由でのみ import」というルールは何を守りますか？',
        o: ['バンドルサイズだけ', 'ファイルの読み込み順', '型チェックの速さ', '各機能の内部。担当チームがほかを壊さずに変更できるように'], a: 3,
        why: 'index.js はその機能の公開 API です。それ以外は非公開なので、担当チームは自由に名前を変えたりリファクタしたりできます。lint ルールでこれを強制します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>features/invoices</code> の <code>InvoiceList</code> コンポーネントは、<code>useEffect</code> の中で <code>fetch(\'/api/invoices?status=\' + status)</code> を呼び、結果を <code>useState</code> に入れ、<code>formatYen</code> を <code>features/shipments/utils/money.js</code> から import しています。データ用フック、<code>status</code> の URL 状態、きれいな import に作り直してください。',
      hint: '<code>features/invoices/api.js</code> に <code>useQuery</code> を使った <code>useInvoices(status)</code> を書き、<code>status</code> は検索パラメーターから読み、<code>formatYen</code> は <code>shared/lib</code> に移します。',
      solution: [
        '// features/invoices/api.js',
        'export function useInvoices(status) {',
        '  return useQuery({',
        '    queryKey: [\'invoices\', status],',
        '    queryFn: () => http.get(\'/invoices\', { params: { status } }),',
        '  });',
        '}',
        '',
        '// features/invoices/components/InvoiceList.jsx',
        'import { useSearchParams } from \'react-router\';',
        'import { formatYen } from \'@/shared/lib/money\';',
        'import { useInvoices } from \'../api\';',
        '',
        'export function InvoiceList() {',
        '  const [params] = useSearchParams();',
        '  const status = params.get(\'status\') ?? \'open\';',
        '  const { data = [], isPending } = useInvoices(status);',
        '  if (isPending) return <p>Loading</p>;',
        '  return <ul>{data.map((i) => <li key={i.id}>{formatYen(i.total)}</li>)}</ul>;',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
