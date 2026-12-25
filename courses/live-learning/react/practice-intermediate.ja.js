/* React track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'use-effect': {
    quiz: [
      { q: 'レッスンでは、ユーザーがユーザー 7 を頼み、100 ms 後にユーザー 8 を頼みます。#7 は 900 ms、#8 は 300 ms かかります。クリーンアップがないと、最後に画面には何が表示されますか?',
        o: ['Ren Ito(ユーザー 8)。最後に頼んだから', 'Mika Sato(ユーザー 7)。その応答が最後、900 ms に届いたから', '読み込み中…。2 つのリクエストが打ち消し合うから', 'エラー。React は同時に 2 つのリクエストを受け付けないから'], a: 1,
        why: '#8 は 400 ms、#7 は 900 ms に戻ります。<code>ignore</code> フラグも中断もなければ、遅れて届いた #7 が最後に <code>setUser</code> を呼んで勝ちます。これが競合状態です。' },
      { q: '<code>useEffect</code> の中のコードはいつ実行されますか?',
        o: ['React がコンポーネント関数を呼んでいる最中', 'データを準備するため、DOM が更新される前', 'React がレンダーを画面にコミットした後', 'アプリの起動時に 1 回だけ'], a: 2,
        why: 'レンダーは純粋でなければなりません。エフェクトはコミットの後に動くので、リクエスト中もユーザーには「読み込み中…」が見えています。' },
      { q: 'エフェクトの依存配列は <code>[userId]</code> です。<code>setUser</code> で同じ userId のまま再レンダーされました。エフェクトはどうなりますか?',
        o: ['再実行され、同じユーザーを取得する', 'クリーンアップだけが動き、エフェクトは動かない', 'エフェクトの中で state が変わったので React がエラーを投げる', '依存値が変わっていないので、スキップされる'], a: 3,
        why: 'React は各依存値を前回のレンダーと比べます。<code>[7]</code> → <code>[7]</code> で変化がないので、クリーンアップもエフェクトも動きません。' },
      { q: 'ユーザー 9 ではサーバーが 500 を返します。なぜコードは <code>res.ok</code> を確認するのですか?',
        o: ['<code>fetch</code> が reject するのはネットワークエラーのときだけなので、確認しないと 500 が成功扱いになるから', '<code>res.json()</code> は 500 の本文を読めないから', 'React がエラーバウンダリを表示するのに必要だから', 'リクエストが速くなるから'], a: 0,
        why: '404 や 500 でも、<code>fetch</code> の Promise は resolve します。<code>!res.ok</code> のときに throw すると <code>catch</code> に進み、エラーが保存されます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> <code>query</code> が変わるたびに <code>/api/search?q=…</code> を取得し、読み込み中 / 結果 / エラーを表示する <code>SearchResults({ query })</code> コンポーネントを書いてください。<code>AbortController</code> を使い、遅い古い検索が新しい検索を上書きしないようにします。',
      hint: 'エフェクトの中でコントローラーを作り、fetch に <code>{ signal: controller.signal }</code> を渡し、クリーンアップで <code>controller.abort()</code> を呼び、catch では <code>AbortError</code> を無視します。',
      solution: [
        'function SearchResults({ query }) {',
        '  const [items, setItems] = useState(null);',
        '  const [error, setError] = useState(null);',
        '  useEffect(() => {',
        '    const controller = new AbortController();',
        '    setItems(null);',
        '    setError(null);',
        '    fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal })',
        '      .then((res) => {',
        '        if (!res.ok) throw new Error(res.status);',
        '        return res.json();',
        '      })',
        '      .then(setItems)',
        '      .catch((err) => {',
        "        if (err.name !== 'AbortError') setError(err);",
        '      });',
        '    return () => controller.abort();',
        '  }, [query]);',
        '  if (error) return <p role="alert">Search failed</p>;',
        '  if (!items) return <p>Loading...</p>;',
        '  return <ul>{items.map((it) => <li key={it.id}>{it.title}</li>)}</ul>;',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'forms-lifting': {
    quiz: [
      { q: 'レッスンでは席数が 3、料金が 1,800 円です。合計の 5,400 円はどこに置くべきですか?',
        o: ['Summary の専用の <code>useState</code> に置き、エフェクトで更新する', 'どこにも置かない: レンダー中に <code>seats * price</code> を計算する', 'グローバル変数に置く', 'フォームに置き、送信時に上へ渡す'], a: 1,
        why: '既存の state や props から計算できるものは導出値です。別に保存すると、ずれうる 2 つ目の真実ができてしまいます。' },
      { q: 'GuestForm と Summary の両方が <code>seats</code> を必要とします。state はどこに置きますか?',
        o: ['GuestForm に置き、Summary は ref で読む', '両方に置き、エフェクトで同じ値に保つ', '最も近い共通の親、BookingPage に置く', 'ブラウザの localStorage に置く'], a: 2,
        why: 'state は最も近い共通の親へリフトアップします。親は値を両方に渡し、値を変える子にはセッター(またはコールバック)を渡します。' },
      { q: '<code>&lt;input value={seats} onChange={...} /&gt;</code> が<b>制御された</b>入力欄になるのはなぜですか?',
        o: ['値が常に React の state から来て、変更は onChange を通るから', '<code>name</code> 属性があるから', '<code>&lt;form&gt;</code> の中にあるから', '<code>defaultValue</code> を使っているから'], a: 0,
        why: '値の持ち主は React です。onChange が state を更新しなければ、画面上の入力欄は変わりません。<code>defaultValue</code> は非制御版です。' },
      { q: '送信ハンドラーはなぜ <code>e.preventDefault()</code> を呼ぶのですか?',
        o: ['イベントが親コンポーネントに届かないようにするため', '入力値を検証するため', 'フォームを空にするため', 'ブラウザ既定の送信とページ全体の再読み込みを止めるため'], a: 3,
        why: 'ネイティブのフォーム送信はページを移動させます。<code>preventDefault()</code> でアプリを動かしたまま、自分のコードでデータを送ります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> <code>TemperaturePage</code> には摂氏と華氏の入力欄が並んでいます。どちらに入力しても、もう一方が更新されなければなりません。state のリフトアップで書いてください。',
      hint: '親には値を 1 つだけ(たとえば摂氏)持たせ、華氏はレンダー中に導出し、各入力欄にはセッターを呼ぶ前に摂氏へ変換し直すコールバックを渡します。',
      solution: [
        'function TemperaturePage() {',
        '  const [celsius, setCelsius] = useState(20);',
        '  const fahrenheit = celsius * 9 / 5 + 32;',
        '  return (',
        '    <>',
        '      <TempInput label="C" value={celsius}',
        '        onChange={(v) => setCelsius(v)} />',
        '      <TempInput label="F" value={fahrenheit}',
        '        onChange={(v) => setCelsius((v - 32) * 5 / 9)} />',
        '    </>',
        '  );',
        '}',
        '',
        'function TempInput({ label, value, onChange }) {',
        '  return (',
        '    <label>',
        '      {label}',
        '      <input type="number" value={value}',
        '        onChange={(e) => onChange(Number(e.target.value))} />',
        '    </label>',
        '  );',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'custom-hooks': {
    quiz: [
      { q: 'ThemeToggle と FontPicker はどちらも <code>useLocalStorage</code> を呼びます。テーマが light に変わりました。FontPicker のサイズ 18 はどうなりますか?',
        o: ['16 に戻る', '18 のまま: 呼び出しごとに専用の state があるから', '同じく "light" になる', 'ストレージを読み直し、変わることがある'], a: 1,
        why: 'カスタムフックが共有するのはロジックで、state ではありません。呼び出しごとに、呼んだコンポーネントの中に専用の <code>useState</code> スロットができます。' },
      { q: '<code>useLocalStorage</code> はなぜ <code>useState(() =&gt; ...)</code> に関数を渡すのですか?',
        o: ['state に関数を入れられるようにするため', 'localStorage が非同期だから', 'ストレージを読むのを最初のレンダーだけにし、毎回読まないようにするため', 'フックにはアロー関数が必須だから'], a: 2,
        why: 'これが遅延初期化です。普通に <code>useState(read())</code> と書くと、レンダーのたびに <code>read()</code> が呼ばれ、結果は捨てられます。' },
      { q: 'フックのルールに違反するのはどれですか?',
        o: ['<code>if (open)</code> の中で <code>useLocalStorage</code> を呼ぶ', '1 つのコンポーネントで 2 つのカスタムフックを呼ぶ', 'カスタムフックの中で <code>useState</code> を呼ぶ', 'カスタムフックから配列を返す'], a: 0,
        why: 'React は呼び出し順でフックと state を対応させます。条件があると、レンダーごとに順番が変わりえます。' },
      { q: 'カスタムフックの名前はなぜ <code>use</code> で始めるべきなのですか?',
        o: ['そうしないと React が実行しないから', 'フックが速くなるから', '関数がコンポーネントになるから', 'フックを呼んでいることが読む人とリンターに伝わり、ルールをチェックできるから'], a: 3,
        why: 'この接頭辞は <b>eslint-plugin-react-hooks</b> が頼りにする慣習です。React 自体は実行時に関数名を見ません。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> いくつかのコンポーネントが、ブラウザがオンラインかどうかを知る必要があります。<code>true</code> か <code>false</code> を返し、<code>online</code> / <code>offline</code> イベントで更新される <code>useOnlineStatus()</code> フックを書いてください。',
      hint: '<code>useState(navigator.onLine)</code> から始めます。依存配列が空のエフェクトで 2 つのリスナーを追加し、クリーンアップで外します。',
      solution: [
        'function useOnlineStatus() {',
        '  const [online, setOnline] = useState(() => navigator.onLine);',
        '  useEffect(() => {',
        '    const on = () => setOnline(true);',
        '    const off = () => setOnline(false);',
        "    window.addEventListener('online', on);",
        "    window.addEventListener('offline', off);",
        '    return () => {',
        "      window.removeEventListener('online', on);",
        "      window.removeEventListener('offline', off);",
        '    };',
        '  }, []);',
        '  return online;',
        '}',
        '',
        'function SaveButton() {',
        '  const online = useOnlineStatus();',
        '  return <button disabled={!online}>{online ? "Save" : "Offline"}</button>;',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'context': {
    quiz: [
      { q: 'レッスンでは Layout が <code>memo</code> で包まれ、テーマが dark に変わります。いくつのコンポーネントが再レンダーされますか?',
        o: ['5: ツリーのすべてのコンポーネント', '1: App だけ', '3: App、Avatar、SaveButton', '2: Avatar と SaveButton だけ'], a: 2,
        why: 'App は自分の state が変わったので再レンダーされます。Layout(memo、props は同じ)と Sidebar はスキップされます。Avatar と SaveButton は context を読んでいるので、React はそれでも再レンダーします。' },
      { q: 'Tooltip がどの <code>ThemeContext</code> provider の外でもレンダーされています。そこで <code>useContext(ThemeContext)</code> は何を返しますか?',
        o: ['<code>createContext</code> に渡した既定値', '常に <code>undefined</code>', 'アプリ内のどこかにある最も近い provider の値', 'エラーを投げる'], a: 0,
        why: '上に provider がなければ、コンポーネントは既定値を受け取ります。そのため既定値を <code>null</code> にし、カスタムフックで分かりやすいエラーを投げるチームもあります。' },
      { q: '<code>value={{ theme, setTheme }}</code> はなぜパフォーマンスを落とすことがあるのですか?',
        o: ['オブジェクトは context で渡せないから', 'setTheme がレンダーのたびに作り直されるから', 'context は文字列しか受け付けないから', 'レンダーのたびに新しいオブジェクトになり、App がレンダーするたびに利用側がすべて再レンダーされるから'], a: 3,
        why: 'React は値を <code>Object.is</code> で比べます。新しいオブジェクトは前回のものと決して等しくなりません。<code>useMemo</code> を使えば <code>theme</code> が変わるまで同じものが保たれます。' },
      { q: 'ある値を、1 階層下の子 1 つだけが必要としています。いちばん簡単な選択は?',
        o: ['新しい context', '普通の props', 'グローバルストア', 'localStorage'], a: 1,
        why: 'Context は、深さの違う多くのコンポーネントが必要とする値のためのものです。1 階層なら props のほうが分かりやすく、追いやすくなります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> 英語と日本語のサイト向けに <code>LanguageContext</code> を作ってください。App には言語とその変更方法を持つ provider を置き、provider の外で使うと分かりやすいエラーを投げる <code>useLanguage()</code> フックも用意します。',
      hint: '<code>createContext(null)</code> を使います。provider では <code>{ lang, setLang }</code> を <code>useMemo</code> でメモ化します。フックでは context を読み、<code>null</code> なら throw します。',
      solution: [
        'const LanguageContext = createContext(null);',
        '',
        'function LanguageProvider({ children }) {',
        "  const [lang, setLang] = useState('en');",
        '  const value = useMemo(() => ({ lang, setLang }), [lang]);',
        '  return <LanguageContext value={value}>{children}</LanguageContext>;',
        '}',
        '',
        'function useLanguage() {',
        '  const ctx = useContext(LanguageContext);',
        "  if (ctx === null) throw new Error('useLanguage needs a LanguageProvider');",
        '  return ctx;',
        '}',
        '',
        'function LangSwitch() {',
        '  const { lang, setLang } = useLanguage();',
        "  const next = lang === 'en' ? 'ja' : 'en';",
        '  return <button onClick={() => setLang(next)}>{next}</button>;',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
