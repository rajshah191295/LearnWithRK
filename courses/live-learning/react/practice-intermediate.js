/* React track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'use-effect': {
    quiz: [
      { q: 'In the lesson the user asks for user 7, then user 8 after 100 ms. #7 takes 900 ms, #8 takes 300 ms. Without a cleanup, what does the screen show at the end?',
        o: ['Ren Ito (user 8), because it was asked for last', 'Mika Sato (user 7), because its answer arrived last, at 900 ms', 'Loading…, because the two requests cancel each other', 'An error, because React refuses two requests at once'], a: 1,
        why: '#8 is back at 400 ms, #7 at 900 ms. Without an <code>ignore</code> flag or abort, the late #7 answer calls <code>setUser</code> last and wins: a race condition.' },
      { q: 'When does the code inside <code>useEffect</code> run?',
        o: ['While React calls the component function', 'Before the DOM is updated, to prepare the data', 'After React has committed the render to the screen', 'Only once, when the app starts'], a: 2,
        why: 'Rendering must stay pure. Effects run after the commit, so the user already sees “Loading…” while the request is on its way.' },
      { q: 'The effect has the dependency array <code>[userId]</code>. A <code>setUser</code> call re-renders the component with the same userId. What happens to the effect?',
        o: ['It runs again and fetches the same user', 'Its cleanup runs, but not the effect', 'React throws because state changed inside an effect', 'It is skipped, because no dependency changed'], a: 3,
        why: 'React compares each dependency with the previous render. <code>[7]</code> → <code>[7]</code>: nothing changed, so neither the cleanup nor the effect runs.' },
      { q: 'User 9 makes the server answer 500. Why does the code check <code>res.ok</code>?',
        o: ['<code>fetch</code> only rejects on network errors, so a 500 would otherwise be treated as success', 'Because <code>res.json()</code> cannot read a 500 body', 'React needs it to show the error boundary', 'It makes the request faster'], a: 0,
        why: 'A 404 or 500 is still a resolved promise for <code>fetch</code>. Throwing when <code>!res.ok</code> sends it to <code>catch</code>, which stores the error.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a <code>SearchResults({ query })</code> component that fetches <code>/api/search?q=…</code> whenever <code>query</code> changes, shows Loading / results / an error, and uses an <code>AbortController</code> so a slow, older search cannot overwrite a newer one.',
      hint: 'Create the controller inside the effect, pass <code>{ signal: controller.signal }</code> to fetch, call <code>controller.abort()</code> in the cleanup, and ignore the <code>AbortError</code> in catch.',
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
      { q: 'In the lesson the seats are 3 and the price is 1,800 yen. Where should the total of 5,400 yen live?',
        o: ['In its own <code>useState</code> in Summary, updated by an effect', 'Nowhere: calculate <code>seats * price</code> during render', 'In a global variable', 'In the form, passed up on submit'], a: 1,
        why: 'Anything you can calculate from existing state or props is derived. Storing it separately creates a second truth that can drift.' },
      { q: 'GuestForm and Summary both need <code>seats</code>. Where does the state go?',
        o: ['In GuestForm, and Summary reads it with a ref', 'In both, kept equal with effects', 'In their closest common parent, BookingPage', 'In the browser’s localStorage'], a: 2,
        why: 'Lift state to the closest common parent. It passes the value down to both and passes a setter (or callback) down to the child that changes it.' },
      { q: 'What makes <code>&lt;input value={seats} onChange={...} /&gt;</code> a <b>controlled</b> input?',
        o: ['Its value always comes from React state, and changes go through onChange', 'It has a <code>name</code> attribute', 'It is inside a <code>&lt;form&gt;</code>', 'It uses <code>defaultValue</code>'], a: 0,
        why: 'React owns the value. If onChange did not update state, the input would not change on screen. <code>defaultValue</code> is the uncontrolled version.' },
      { q: 'Why does the submit handler call <code>e.preventDefault()</code>?',
        o: ['To stop the event reaching the parent component', 'To validate the inputs', 'To clear the form', 'To stop the browser’s default full page submit and reload'], a: 3,
        why: 'A native form submit navigates the page. <code>preventDefault()</code> keeps the app running so your own code sends the data.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A <code>TemperaturePage</code> shows a Celsius input and a Fahrenheit input side by side. Typing in either one must update the other. Write it with lifted state.',
      hint: 'Keep one value in the parent (for example Celsius), derive Fahrenheit during render, and give each input a callback that converts back to Celsius before calling the setter.',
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
      { q: 'ThemeToggle and FontPicker both call <code>useLocalStorage</code>. The theme changes to light. What happens to FontPicker’s size of 18?',
        o: ['It resets to 16', 'It stays 18: each call has its own state', 'It becomes "light" too', 'It re-reads storage and may change'], a: 1,
        why: 'A custom hook shares logic, not state. Every call gets its own <code>useState</code> slot inside the calling component.' },
      { q: 'Why does <code>useLocalStorage</code> pass a function to <code>useState(() =&gt; ...)</code>?',
        o: ['So the state can hold a function', 'Because localStorage is asynchronous', 'So storage is read only on the first render, not on every render', 'Hooks require an arrow function'], a: 2,
        why: 'This is lazy initial state. A plain <code>useState(read())</code> would call <code>read()</code> on every render and throw the result away.' },
      { q: 'Which of these breaks the rules of hooks?',
        o: ['Calling <code>useLocalStorage</code> inside <code>if (open)</code>', 'Calling two custom hooks in one component', 'Calling <code>useState</code> inside a custom hook', 'Returning an array from a custom hook'], a: 0,
        why: 'React matches hooks to their state by call order. A condition can change the order between renders.' },
      { q: 'Why should a custom hook’s name start with <code>use</code>?',
        o: ['React will not run it otherwise', 'It makes the hook faster', 'It turns the function into a component', 'It tells readers and the linter that it calls hooks, so the rules can be checked'], a: 3,
        why: 'The prefix is a convention that <b>eslint-plugin-react-hooks</b> relies on. React itself does not look at function names at runtime.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Several components need to know if the browser is online. Write a <code>useOnlineStatus()</code> hook that returns <code>true</code> or <code>false</code> and updates when the <code>online</code> / <code>offline</code> events fire.',
      hint: 'Start with <code>useState(navigator.onLine)</code>. Add the two listeners in an effect with an empty dependency array, and remove them in the cleanup.',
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
      { q: 'In the lesson, Layout is wrapped in <code>memo</code> and the theme changes to dark. How many components re-render?',
        o: ['5: every component in the tree', '1: only App', '3: App, Avatar and SaveButton', '2: only Avatar and SaveButton'], a: 2,
        why: 'App re-renders because its state changed. Layout (memo, same props) and Sidebar are skipped. Avatar and SaveButton read the context, so React re-renders them anyway.' },
      { q: 'A Tooltip is rendered outside every <code>ThemeContext</code> provider. What does <code>useContext(ThemeContext)</code> return there?',
        o: ['The default value passed to <code>createContext</code>', '<code>undefined</code>, always', 'The value of the nearest provider anywhere in the app', 'It throws an error'], a: 0,
        why: 'Without a provider above it, a component gets the default. That is why some teams use <code>null</code> as the default and throw a clear error in a custom hook.' },
      { q: 'Why can <code>value={{ theme, setTheme }}</code> hurt performance?',
        o: ['Objects cannot be passed through context', 'setTheme is recreated on every render', 'Context only accepts strings', 'It is a new object on every render, so all consumers re-render every time App renders'], a: 3,
        why: 'React compares the value with <code>Object.is</code>. A fresh object is never equal to the last one. <code>useMemo</code> keeps it the same until <code>theme</code> changes.' },
      { q: 'A value is needed by one child, one level down. What is the simplest choice?',
        o: ['A new context', 'A plain prop', 'A global store', 'localStorage'], a: 1,
        why: 'Context is for values many components at different depths need. For one level, a prop is clearer and easier to follow.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Build a <code>LanguageContext</code> for a site in English and Japanese: a provider in App that holds the language and a way to change it, and a <code>useLanguage()</code> hook that throws a clear error when used outside the provider.',
      hint: 'Use <code>createContext(null)</code>. In the provider, memoise <code>{ lang, setLang }</code> with <code>useMemo</code>. In the hook, read the context and throw if it is <code>null</code>.',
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
