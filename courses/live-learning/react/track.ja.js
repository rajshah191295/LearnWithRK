/* React track: cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'コンポーネント、JSX、props',
      rows: [
        ['<code>function Card() { return &lt;div /&gt;; }</code>', 'コンポーネント: JSX を返す、大文字で始まる関数'],
        ['<code>{expression}</code>', 'JSX の中に任意の JavaScript の式を埋め込む'],
        ['<code>&lt;&gt;…&lt;/&gt;</code>', 'フラグメント: 余分な DOM ノードなしでルートを1つにする'],
        ['<code>className</code>, <code>htmlFor</code>, <code>onClick</code>', 'JSX の属性名は camelCase の JavaScript の名前'],
        ['<code>function Card({ title, size = \'md\' })</code>', 'props は分割代入で読む。undefined のときはデフォルト値が使われる'],
        ['<code>children</code>', 'コンポーネントのタグの間に入れた JSX']
      ]
    },
    {
      h: 'state とイベント',
      rows: [
        ['<code>const [v, setV] = useState(init)</code>', '再描画をまたいで残る記憶'],
        ['<code>setV(next)</code>', '新しいレンダーを依頼する。今のスナップショットは古い値のまま'],
        ['<code>setV((prev) =&gt; prev + 1)</code>', '更新関数: 次の値が前の値に依存するときに使う'],
        ['<code>setItems([...items, x])</code>', 'state は書き換えない: 配列やオブジェクトはコピーする'],
        ['<code>onClick={handle}</code>', '関数を渡す。JSX の中で呼ばない'],
        ['<code>useReducer(reducer, init)</code>', '関連する更新が多いとき: 1つの純粋関数にアクションを dispatch する']
      ]
    },
    {
      h: 'リスト、フォーム、エフェクト',
      rows: [
        ['<code>items.map((x) =&gt; &lt;Row key={x.id} /&gt;)</code>', 'リストにはデータから取った安定した一意の key が必要'],
        ['<code>value={v} onChange={(e) =&gt; setV(e.target.value)}</code>', '制御された入力: state が唯一の信頼できる情報源'],
        ['<code>useEffect(() =&gt; { …; return cleanup; }, [deps])</code>', 'コミットの後に外の世界と同期する'],
        ['<code>[]</code> / <code>[a, b]</code> / 配列なし', '初回のレンダー後 / a か b が変わったとき / 毎回のレンダー後に実行'],
        ['<code>AbortController</code> または <code>ignore</code> フラグ', '古いリクエストが新しいデータを上書きするのを防ぐ']
      ]
    },
    {
      h: 'ロジックとデータの共有',
      rows: [
        ['state のリフトアップ', '共有する state を最も近い共通の親に移す。値は下へ、コールバックは上へ渡す'],
        ['<code>function useThing() { … }</code>', 'カスタムフック: state を持つロジックを再利用する。呼ぶたびに別々の state を持つ'],
        ['フックのルール', 'フックはコンポーネントかフックのトップレベルで呼ぶ。条件分岐やループの中では呼ばない'],
        ['<code>createContext</code> + <code>&lt;Ctx value={v}&gt;</code> + <code>useContext(Ctx)</code>', 'prop drilling なしで深い階層にデータを渡す'],
        ['サーバー state ライブラリ(例: TanStack Query)', 'API データのキャッシュ、再取得、読み込み状態']
      ]
    },
    {
      h: 'パフォーマンスとアーキテクチャ',
      rows: [
        ['まず計測する', 'React DevTools の Profiler: どのコミットがなぜ遅いかを測る'],
        ['<code>memo(Component)</code>', 'props が等しければ再描画を省く'],
        ['<code>useMemo</code> / <code>useCallback</code>', 'レンダー間で同じ値や関数を保つ'],
        ['Server Component', 'サーバーで描画し、コンポーネントの JavaScript を送らない。state やエフェクトは使えない'],
        ['<code>\'use client\'</code>', 'クライアントコンポーネント(state、イベント)が始まる境界を示す'],
        ['機能別フォルダー', 'コードを機能(カート、検索)ごとにまとめ、共有 UI は別に置く']
      ]
    },
    {
      h: '品質',
      rows: [
        ['<code>getByRole(\'button\', { name: /save/i })</code>', 'Testing Library: ユーザーと同じ見方で要素を探す'],
        ['<code>await user.click(…)</code> / <code>findBy…</code>', 'イベントを再現し、非同期の UI を待つ'],
        ['<code>&lt;div onClick&gt;</code> ではなく <code>&lt;button&gt;</code>', 'ネイティブ要素はキーボードとスクリーンリーダーに対応している'],
        ['<code>&lt;label htmlFor&gt;</code>, <code>aria-live</code>', 'すべての入力に名前を付け、状態の変化を読み上げさせる'],
        ['<code>eslint-plugin-react-hooks</code>', 'エフェクトの依存配列の漏れやフックの順番の誤りを見つける']
      ]
    }
  ],
  project: {
    title: 'Trip Planner: 小さな React アプリを最初から最後まで',
    intro: '架空の旅行スタートアップ「Tabi Notes」向けに旅行チェックリストを作ります。サンプルの旅程を読み込み、タスクの追加・チェック・絞り込みができ、テーマを context で共有し、アクセシブルなコンポーネントとテストも付けます。このトラックのすべての考え方を1つの小さなアプリで使います。',
    steps: [
      '<b>土台を作る。</b> Vite の React アプリを作り(<code>npm create vite@latest tabi-notes -- --template react</code>)、ページを <code>App</code>、<code>TaskForm</code>、<code>TaskList</code>、<code>TaskRow</code> に分けます。',
      '<b>state とリスト。</b> <code>tasks</code> は App の <code>useReducer</code> で持ちます(アクション: added、toggled、removed)。行は <code>key={task.id}</code> で描画します。',
      '<b>制御されたフォーム。</b> <code>TaskForm</code> にはラベル付きの入力があり、<code>onAdd</code> を呼ぶ前に「空でない、60 文字以内」を検証します。',
      '<b>データを読み込む。</b> エフェクトで <code>/trip.json</code> を取得し(<code>public/</code> に置きます)、読み込み中とエラーの状態を表示し、クリーンアップでリクエストを中断します。',
      '<b>カスタムフック。</b> 保存するフィルター(「all / open / done」)を <code>useLocalStorage(key, initial)</code> に移します。',
      '<b>context。</b> <code>createContext</code> でライト/ダークのテーマを提供し、すべての階層に props を通さずに <code>TaskRow</code> で読みます。',
      '<b>アクセシビリティ。</b> 本物のボタンとチェックボックスを使い、<code>aria-live="polite"</code> の領域で「Task added」を読み上げ、キーボードだけですべて操作できるか確認します。',
      '<b>テスト。</b> Vitest と Testing Library で、タスクの追加、チェック、空入力のエラーを、ロールとラベルで要素を探してテストします。'
    ],
    starter: [
      "import { useReducer } from 'react';",
      '',
      'const initial = [',
      "  { id: 't1', text: 'Book ryokan in Kyoto', done: false },",
      "  { id: 't2', text: 'Buy IC card', done: true },",
      '];',
      '',
      'function reducer(tasks, action) {',
      '  switch (action.type) {',
      "    case 'added':",
      '      return [...tasks, { id: crypto.randomUUID(), text: action.text, done: false }];',
      "    case 'toggled':",
      '      return tasks.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));',
      "    case 'removed':",
      '      return tasks.filter((t) => t.id !== action.id);',
      '    default:',
      "      throw new Error('Unknown action: ' + action.type);",
      '  }',
      '}',
      '',
      'export default function App() {',
      '  const [tasks, dispatch] = useReducer(reducer, initial);',
      '  return (',
      '    <main>',
      '      <h1>Tabi Notes</h1>',
      '      {/* TODO: TaskForm, filter buttons, TaskList */}',
      '      <p>{tasks.filter((t) => !t.done).length} open tasks</p>',
      '    </main>',
      '  );',
      '}'
    ].join('\n'),
    lang: 'javascript',
    done: [
      'タスクの追加、チェック、削除ができ、先頭に新しいタスクを足してもチェック済みのタスクはチェックされたまま',
      'フォームは空の入力にエラーを表示し、決して送信しない',
      '旅程の読み込み中とエラーの状態が見え、フィルターを素早く切り替えても古いデータが表示されない',
      'フィルターの選択がページを再読み込みしても残る',
      'すべての操作部品にキーボードで到達して使え、各入力にラベルがある',
      '<code>npm test</code> で3つ以上のテストが通り、要素の検索にはロールかラベルだけを使っている'
    ],
    stretch: [
      'タスク詳細ページ付きのルート(<code>/</code> と <code>/task/:id</code>)を追加する。',
      'React DevTools の Profiler でタスク 500 件の追加を計測し、いちばん遅いコミットを改善する。',
      '旅程の読み込みを Server Components のあるフレームワークに移し、フォームとリストだけをクライアントコンポーネントに残す。'
    ]
  }
};
