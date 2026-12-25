/* React track: cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Components, JSX & props',
      rows: [
        ['<code>function Card() { return &lt;div /&gt;; }</code>', 'A component: a capitalised function that returns JSX'],
        ['<code>{expression}</code>', 'Embed any JavaScript expression in JSX'],
        ['<code>&lt;&gt;…&lt;/&gt;</code>', 'Fragment: one root without an extra DOM node'],
        ['<code>className</code>, <code>htmlFor</code>, <code>onClick</code>', 'JSX attribute names are camelCase JavaScript names'],
        ['<code>function Card({ title, size = \'md\' })</code>', 'Read props by destructuring; defaults apply when undefined'],
        ['<code>children</code>', 'The JSX nested between a component’s tags']
      ]
    },
    {
      h: 'State & events',
      rows: [
        ['<code>const [v, setV] = useState(init)</code>', 'Memory that survives re-renders'],
        ['<code>setV(next)</code>', 'Asks for a new render; the current snapshot keeps the old value'],
        ['<code>setV((prev) =&gt; prev + 1)</code>', 'Updater: use when the next value depends on the previous one'],
        ['<code>setItems([...items, x])</code>', 'Never mutate state: copy arrays and objects'],
        ['<code>onClick={handle}</code>', 'Pass the function; do not call it in JSX'],
        ['<code>useReducer(reducer, init)</code>', 'Many related updates: dispatch actions to one pure function']
      ]
    },
    {
      h: 'Lists, forms & effects',
      rows: [
        ['<code>items.map((x) =&gt; &lt;Row key={x.id} /&gt;)</code>', 'Lists need stable, unique keys from the data'],
        ['<code>value={v} onChange={(e) =&gt; setV(e.target.value)}</code>', 'Controlled input: state is the single source of truth'],
        ['<code>useEffect(() =&gt; { …; return cleanup; }, [deps])</code>', 'Sync with the outside world after the commit'],
        ['<code>[]</code> / <code>[a, b]</code> / no array', 'Run after the first render / when a or b change / after every render'],
        ['<code>AbortController</code> or an <code>ignore</code> flag', 'Stop an outdated request from overwriting newer data']
      ]
    },
    {
      h: 'Sharing logic & data',
      rows: [
        ['Lift state up', 'Move shared state to the closest common parent; pass values down and callbacks up'],
        ['<code>function useThing() { … }</code>', 'Custom hook: reuse stateful logic; each call has its own state'],
        ['Rules of hooks', 'Call hooks at the top level of components or hooks, never in conditions or loops'],
        ['<code>createContext</code> + <code>&lt;Ctx value={v}&gt;</code> + <code>useContext(Ctx)</code>', 'Pass data deep without prop drilling'],
        ['Server state library (e.g. TanStack Query)', 'Caching, refetching and loading states for API data']
      ]
    },
    {
      h: 'Performance & architecture',
      rows: [
        ['Profile first', 'React DevTools Profiler: measure which commits are slow and why'],
        ['<code>memo(Component)</code>', 'Skip re-rendering when props are equal'],
        ['<code>useMemo</code> / <code>useCallback</code>', 'Keep the same value or function between renders'],
        ['Server Component', 'Renders on the server, ships no component JavaScript; no state or effects'],
        ['<code>\'use client\'</code>', 'Marks the boundary where client components (state, events) begin'],
        ['Feature folders', 'Group code by feature (cart, search), with shared UI kept separate']
      ]
    },
    {
      h: 'Quality',
      rows: [
        ['<code>getByRole(\'button\', { name: /save/i })</code>', 'Testing Library: query like a user would'],
        ['<code>await user.click(…)</code> / <code>findBy…</code>', 'Simulate events; wait for async UI'],
        ['<code>&lt;button&gt;</code> not <code>&lt;div onClick&gt;</code>', 'Native elements give keyboard and screen-reader support'],
        ['<code>&lt;label htmlFor&gt;</code>, <code>aria-live</code>', 'Name every input; announce status changes'],
        ['<code>eslint-plugin-react-hooks</code>', 'Catches missing effect dependencies and hook-order mistakes']
      ]
    }
  ],
  project: {
    title: 'Trip Planner: a small React app end to end',
    intro: 'Build a trip checklist for a fictional travel startup, “Tabi Notes”. It loads a sample trip, lets users add, tick and filter tasks, shares the theme through context, and ships with a few accessible components and tests: every idea of the track in one small app.',
    steps: [
      '<b>Scaffold.</b> Create a Vite React app (<code>npm create vite@latest tabi-notes -- --template react</code>) and split the page into <code>App</code>, <code>TaskForm</code>, <code>TaskList</code> and <code>TaskRow</code>.',
      '<b>State and lists.</b> Keep <code>tasks</code> in App with <code>useReducer</code> (actions: added, toggled, removed). Render rows with <code>key={task.id}</code>.',
      '<b>Controlled form.</b> <code>TaskForm</code> has a labelled input and validates “not empty, at most 60 characters” before calling <code>onAdd</code>.',
      '<b>Load data.</b> In an effect, fetch <code>/trip.json</code> (put it in <code>public/</code>), show loading and error states, and abort the request in the cleanup.',
      '<b>Custom hook.</b> Move the saved filter (“all / open / done”) into <code>useLocalStorage(key, initial)</code>.',
      '<b>Context.</b> Provide a light/dark theme with <code>createContext</code>; read it in <code>TaskRow</code> without passing props through every level.',
      '<b>Accessibility.</b> Use real buttons and checkboxes, announce “Task added” in an <code>aria-live="polite"</code> region, and check that everything works with the keyboard only.',
      '<b>Tests.</b> With Vitest and Testing Library, test adding a task, ticking it, and the empty-input error, querying by role and label.'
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
      'Adding, ticking and removing tasks works, and a ticked task stays ticked when a new task is added at the top',
      'The form shows an error for empty input and never submits it',
      'The trip loads with visible loading and error states, and fast filter changes never show stale data',
      'The filter choice survives a page reload',
      'Every control can be reached and used with the keyboard, and each input has a label',
      'At least three tests pass with <code>npm test</code>, using role or label queries only'
    ],
    stretch: [
      'Add routes (<code>/</code> and <code>/task/:id</code>) with a task detail page.',
      'Profile adding 500 tasks with the React DevTools Profiler, then improve the slowest commit.',
      'Port the trip loading to a framework with Server Components and keep only the form and list as client components.'
    ]
  }
};
