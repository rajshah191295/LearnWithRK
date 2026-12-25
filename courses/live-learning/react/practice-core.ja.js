/* React track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'components-jsx': {
    quiz: [
      { q: '<code>Greeting</code> コンポーネントを <code>&lt;greeting /&gt;</code>(小文字)と書きました。どうなりますか?',
        o: ['それでも React はコンポーネントを見つける。名前は大文字と小文字を区別しない', 'React は greeting という HTML タグとして扱うので、自分のコンポーネントは使われない', '構文エラーでビルドが失敗する', 'React が2回描画する'], a: 1,
        why: 'JSX は最初の文字を見ます。小文字なら組み込みの HTML タグ、大文字ならスコープ内のコンポーネントです。だからコンポーネント名は大文字で始めます。' },
      { q: 'レッスンでは <code>user = { first: \'Aiko\', cart: 3 }</code> です。<code>&lt;p&gt;Cart: {user.cart} items&lt;/p&gt;</code> は何を表示しますか?',
        o: ['Cart: {user.cart} items', 'Cart: user.cart items', 'Cart: 3 items', '何も出ない。数値は描画できない'], a: 2,
        why: '波かっこは中の JavaScript の式を評価します。<code>user.cart</code> は 3 で、数値はテキストとして描画されます。' },
      { q: 'コンポーネントが <code>&lt;h1&gt;</code> と <code>&lt;p&gt;</code> を並べて返す必要があり、ページに余分な div は入れたくありません。何を使いますか?',
        o: ['フラグメント: <code>&lt;&gt;…&lt;/&gt;</code>', 'return 文を2つ書く', '文字列の中の配列', '両方を囲む <code>&lt;span&gt;</code>'], a: 0,
        why: 'フラグメントは子を1つの戻り値にまとめますが、DOM ノードは足しません。span だとノードが増えます(しかも h1 を囲むのは正しくありません)。' },
      { q: 'レッスンの App の木(App と Header、Greeting、Footer)を描画するため、React はコンポーネント関数を何回呼びますか?',
        o: ['1回、App だけ', '3回、子だけ', '0回、JSX は静的な HTML', '4回、App と3つのコンポーネントそれぞれ'], a: 3,
        why: 'React は App を呼び、その出力に3つのコンポーネント要素を見つけ、それぞれを呼びます: 1 + 3 = 4 回。main や h1 のような HTML タグは関数ではありません。' }
    ],
    tryit: {
      task: '<b>どうしますか?</b> 架空のユーザー <code>{ name: \'Kenji Mori\', city: \'Osaka\', posts: 12 }</code> 用の <code>ProfileCard</code> コンポーネントを作ってください。名前を見出しにし、都市と「12 posts」を、余分な包み div なしで表示します。そして <code>App</code> コンポーネントから描画します。',
      hint: 'ルートにはフラグメントを使い、3つの値は波かっこで書き、App の中では大文字の P で <code>&lt;ProfileCard /&gt;</code> と書きます。',
      solution: [
        "const person = { name: 'Kenji Mori', city: 'Osaka', posts: 12 };",
        '',
        'function ProfileCard() {',
        '  return (',
        '    <>',
        '      <h2 className="name">{person.name}</h2>',
        '      <p>{person.city}</p>',
        '      <p>{person.posts} posts</p>',
        '    </>',
        '  );',
        '}',
        '',
        'export default function App() {',
        '  return (',
        '    <main>',
        '      <ProfileCard />',
        '    </main>',
        '  );',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'props': {
    quiz: [
      { q: 'Yuzu Soda は 300 円で、<code>onSale</code> 付きで描画されます。レッスンのルール(20% 引き、四捨五入)では、カードはいくらを表示しますか?',
        o: ['¥300', '¥240', '¥60', '¥280'], a: 1,
        why: '値のない <code>onSale</code> は true なので、<code>Math.round(300 × 0.8)</code> = 240 です。' },
      { q: '<code>price="1200"</code> は <code>price={1200}</code> と比べて何を渡しますか?',
        o: ['どちらも同じ数値', '何も渡さない。props に引用符は使えない', '前者は数値、後者は文字列', '前者は文字列 "1200"、後者は数値 1200'], a: 3,
        why: '引用符は常に文字列を渡します。波かっこは JavaScript の値を渡します。ここでは数値なので、<code>price * 0.8</code> のような計算も期待どおりに動きます。' },
      { q: '<code>ProductCard</code> の中で、チームメイトが価格を隠すために <code>price = 0</code> と書きました。正しい直し方は?',
        o: ['親に決めさせる: 別の props(たとえば <code>hidePrice</code>)や別のデータを渡す', 'そのままでよい。props はローカル変数', '代わりに <code>props.price = 0</code> を使う', '<code>setProps({ price: 0 })</code> を呼ぶ'], a: 0,
        why: 'props は親が持つ読み取り専用の入力です。コンポーネントは props の純粋な関数であるべきで、変化は持ち主が新しい値を渡すことで起こします。' },
      { q: '<code>&lt;Card&gt;&lt;h3&gt;Tea&lt;/h3&gt;&lt;/Card&gt;</code> で、Card はどうやって h3 を受け取りますか?',
        o: ['ref を通して', 'context を通して', '<code>children</code> props を通して', '受け取れない。Card が自分で h3 を作る必要がある'], a: 2,
        why: '入れ子の JSX は特別な <code>children</code> props として渡されます。Card は中身を出したい場所に <code>{children}</code> を描画します。' }
    ],
    tryit: {
      task: '<b>どうしますか?</b> props に <code>label</code>(テキスト)、<code>tone</code>(デフォルト <code>\'gray\'</code>)、省略可能な <code>onRemove</code> 関数を持つ、再利用できる <code>Badge</code> コンポーネントを書いてください。<code>onRemove</code> があれば、それを呼ぶ小さな × ボタンを表示します。「React」「Hooks」(tone は blue)「JSX」(削除可能)の3つのバッジを描画します。',
      hint: 'デフォルト付きで分割代入します: <code>{ label, tone = \'gray\', onRemove }</code>。関数があるときだけボタンを出すには <code>{onRemove &amp;&amp; &lt;button …&gt;}</code> を使います。',
      solution: [
        "function Badge({ label, tone = 'gray', onRemove }) {",
        '  return (',
        '    <span className={`badge badge-${tone}`}>',
        '      {label}',
        '      {onRemove && (',
        '        <button aria-label={`Remove ${label}`} onClick={onRemove}>×</button>',
        '      )}',
        '    </span>',
        '  );',
        '}',
        '',
        'function Tags() {',
        '  return (',
        '    <div>',
        '      <Badge label="React" />',
        '      <Badge label="Hooks" tone="blue" />',
        "      <Badge label=\"JSX\" onRemove={() => console.log('removed')} />",
        '    </div>',
        '  );',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'state-events': {
    quiz: [
      { q: 'レッスンでは <code>cups</code> は 1 です。<code>handleTriple</code> は <code>setCups(cups + 1)</code> を3回呼びます。再描画後の <code>cups</code> はいくつですか?',
        o: ['4', '3', '2', '1'], a: 2,
        why: '3回とも同じスナップショットの値 1 を読み、「2 にする」と頼みます。最後のものが勝ち、2 になります。' },
      { q: 'では <code>setCups((c) =&gt; c + 1)</code> を3回、1 から始めたら?',
        o: ['4', '2', '3', 'エラーになる。更新関数はつなげられない'], a: 0,
        why: 'React は更新関数をキューに入れ、それぞれを最新の値に対して実行します: 1 → 2 → 3 → 4。' },
      { q: '<code>&lt;button onClick={handleClick()}&gt;</code> が問題を起こすのはなぜですか?',
        o: ['onClick={handleClick} と同じである', 'ボタンには onClick を付けられない', 'React がクリックごとに2回呼ぶ', 'レンダー中に handleClick を呼び、そこで state をセットするので何度も再描画が起きる'], a: 3,
        why: 'かっこを付けると、描画中に関数がすぐ呼ばれます。それが state をセットすると React がまた描画し、また呼び……「Too many re-renders」で止まります。関数そのものを渡しましょう。' },
      { q: 'ハンドラーの中で <code>setCups(5)</code> の直後に <code>console.log(cups)</code> を実行します。何が出力されますか?',
        o: ['5 ではなく、今のレンダーの値', '5', 'undefined', '5 で解決される Promise'], a: 0,
        why: 'setter は新しいレンダーを依頼するだけで、このレンダーのスナップショットにある定数 <code>cups</code> は変えません。5 が見えるのは次のレンダーです。' }
    ],
    tryit: {
      task: '<b>どうしますか?</b> 数値と3つのボタン「+1」「+5」(とても速く押しても必ずちょうど 5 増える)「Reset」を持つ <code>StepCounter</code> を作ってください。カウントがすでに 0 のときは「Reset」を無効にします。',
      hint: '<code>useState(0)</code> を1つ使います。「+5」は <code>setCount((c) =&gt; c + 5)</code> を1回呼ぶか、更新関数を5回呼びます。<code>count + 1</code> を5回は決して使いません。',
      solution: [
        'function StepCounter() {',
        '  const [count, setCount] = useState(0);',
        '  return (',
        '    <div>',
        '      <p>Steps: {count}</p>',
        '      <button onClick={() => setCount((c) => c + 1)}>+1</button>',
        '      <button onClick={() => setCount((c) => c + 5)}>+5</button>',
        '      <button onClick={() => setCount(0)} disabled={count === 0}>',
        '        Reset',
        '      </button>',
        '    </div>',
        '  );',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'lists-keys': {
    quiz: [
      { q: '<code>key={index}</code> で「Buy JR pass」(インデックス 1)にチェックを入れ、その後「Get yen」を先頭に追加します。チェックはどの行に表示されますか?',
        o: ['Buy JR pass。チェックはデータについていく', 'Book hotel。今インデックス 1 にあるから', 'Get yen。いちばん新しい行', 'どれでもない。React がすべての state を消す'], a: 1,
        why: 'チェックは key 1 のコンポーネントの state です。挿入後、key 1 は「Book hotel」を描画するので、チェックが間違ったタスクに付きます。' },
      { q: '<code>key={t.id}</code> で、k1、k2、k3 に k4 を追加すると、React は TaskRow コンポーネントをいくつ作りますか?',
        o: ['4。リスト全体を作り直す', '0。テキストを変えるだけ', '1。新しいのは k4 だけで、k1〜k3 は残して移動する', '3。古い行ごとに1つ'], a: 2,
        why: 'key k1、k2、k3 は前のレンダーと一致するので、それらのコンポーネントと state は残ります。作られるのは見知らぬ key k4 だけです。' },
      { q: 'API から読み込んだコメントのリストに最適な key はどれですか?',
        o: ['<code>Math.random()</code>', '配列のインデックス', 'コメントの本文', 'API から来たコメントの id'], a: 3,
        why: 'データベースの id は一意で、決して変わりません。乱数の key はレンダーごとに変わり、本文は重複や編集があり、インデックスは項目が動くと変わります。' },
      { q: '<code>tasks.map((t) =&gt; &lt;li&gt;&lt;TaskRow task={t} /&gt;&lt;/li&gt;)</code> では <code>key</code> をどこに付けますか?',
        o: ['<code>&lt;li&gt;</code>。map が返すいちばん外側の要素', '<code>&lt;TaskRow&gt;</code>。state を持っているから', '親の <code>&lt;ul&gt;</code>', '項目の中ならどこでもよい'], a: 0,
        why: 'React は <code>map</code> が返す兄弟同士を比べるので、key は map が返す要素、ここでは li に付けます。' }
    ],
    tryit: {
      task: '<b>どうしますか?</b> 架空のゲストのリスト <code>[{ id: \'g1\', name: \'Hana\' }, { id: \'g2\', name: \'Sota\' }]</code> を、メモ用のテキスト入力付きで描画してください。「Reverse order」ボタンを追加し、順番が変わっても入力したメモが正しいゲストに残るようにします。',
      hint: 'リストは state に置き、その<b>コピー</b>を逆順にし(<code>[...guests].reverse()</code>)、key には <code>guest.id</code> を使って、各 GuestRow が自分の入力 state を保つようにします。',
      solution: [
        'function GuestRow({ guest }) {',
        "  const [note, setNote] = useState('');",
        '  return (',
        '    <li>',
        '      {guest.name}',
        '      <input value={note} onChange={(e) => setNote(e.target.value)} />',
        '    </li>',
        '  );',
        '}',
        '',
        'function GuestList() {',
        '  const [guests, setGuests] = useState([',
        "    { id: 'g1', name: 'Hana' },",
        "    { id: 'g2', name: 'Sota' },",
        '  ]);',
        '  function flip() {',
        '    setGuests([...guests].reverse());',
        '  }',
        '  return (',
        '    <>',
        '      <button onClick={flip}>Reverse order</button>',
        '      <ul>',
        '        {guests.map((g) => <GuestRow key={g.id} guest={g} />)}',
        '      </ul>',
        '    </>',
        '  );',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
