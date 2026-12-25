/* React track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'memo-profiler': {
    quiz: [
      { q: 'App holds <code>query</code> state and renders Header, SearchBox and ProductList. The user types one letter. Without memo, which components render?',
        o: ['Only App', 'App and SearchBox only', 'App and all three children', 'Only the components whose props changed'], a: 2,
        why: 'A state change renders the component and, by default, every child below it. React then updates the DOM only where the output changed.' },
      { q: 'ProductList is wrapped in <code>memo</code>, but App passes <code>onSelect={id =&gt; track(id)}</code>. Why does ProductList still render on every keystroke?',
        o: ['memo only works with class components', 'The inline arrow is a new function each render, so the prop is not equal to the last one', 'memo never skips renders in development', 'ProductList reads its own state'], a: 1,
        why: 'memo compares each prop with Object.is. A new function or array fails that check even if it looks the same. useCallback / useMemo keep the same reference.' },
      { q: 'In the lesson the commit went from 12.5 ms to 1.3 ms. What should come <b>before</b> adding memo?',
        o: ['Adding useCallback to every handler in the app', 'Rewriting the list as a class component', 'Turning off Strict Mode', 'Recording the interaction in the React DevTools Profiler to find the slow component'], a: 3,
        why: 'ProductList took 11.2 of 12.5 ms. Measuring shows where the time goes; memoising cheap components adds cost and noise for no gain.' },
      { q: 'Header is a memo component with no props, and it reads <code>ThemeContext</code>. The theme changes. What happens?',
        o: ['Header re-renders, because components re-render when a context they read changes', 'Nothing: memo blocks all renders when props are equal', 'Only the DOM updates, Header does not run', 'The whole app remounts'], a: 0,
        why: 'memo only compares props. Reading a context subscribes the component to it, so a new context value renders it anyway.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A <code>Dashboard</code> re-renders a slow <code>Chart</code> every time a clock in the header ticks. The Dashboard passes <code>data={rows.filter(r =&gt; r.active)}</code> and <code>onPick={p =&gt; setPicked(p)}</code>. Make Chart skip renders caused by the clock.',
      hint: 'Wrap Chart in memo, then make sure both props keep the same reference while rows do not change.',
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
      { q: 'The cart holds sencha ×2 ($12 each) and no matcha. A 10% coupon is applied. What total does the lesson show?',
        o: ['$24.00', '$21.60', '$22.80', '$26.40'], a: 1,
        why: 'Subtotal 2 × $12 = $24.00, then × 0.9 = $21.60. The reducer stores only <code>off: 10</code>; the total is derived during render.' },
      { q: 'Which reducer line is a bug?',
        o: ['<code>return { ...state, off: action.pct };</code>', '<code>return { ...state, items: state.items.filter(i =&gt; i.id !== action.id) };</code>', '<code>state.items.push(item); return state;</code>', '<code>throw new Error(\'Unknown action\');</code>'], a: 2,
        why: 'push mutates the old array and returns the same state object, so React may not see a change. Return a new object and array instead.' },
      { q: 'Where should a call to <code>fetch()</code> go in a component that uses useReducer?',
        o: ['In an event handler or effect, then dispatch the result', 'Inside the reducer, before the switch', 'In the start state passed to useReducer', 'In the default case of the switch'], a: 0,
        why: 'Reducers must be pure: same state and action, same result. Side effects go in event handlers or effects, which then dispatch an action with the data.' },
      { q: 'Sencha is added a second time. What does the reducer return?',
        o: ['The same state object with qty changed to 2', 'A second sencha line with qty 1', 'Nothing: dispatch updates the state itself', 'A new state with a new sencha object (qty 2), while the matcha object is reused'], a: 3,
        why: '<code>map</code> builds a new array; only the changed item gets a new object via <code>{ ...i, qty: i.qty + 1 }</code>. Unchanged items are reused.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a <code>todosReducer</code> for a to-do list with three actions: <code>added</code> (with <code>id</code> and <code>text</code>), <code>toggled</code> (flip <code>done</code> by id) and <code>deleted</code> (by id). Do not mutate anything.',
      hint: 'Spread to add, map with a copied object to toggle, filter to delete. Throw on an unknown type.',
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
      { q: 'The app moves from <b>/</b> to <b>/books</b> and then <b>/books/42</b> with Links. How many full page loads happen in total?',
        o: ['3', '2', '1', '0'], a: 2,
        why: 'Only the first visit loads the HTML document. Links update the URL with the History API and the router renders the new route in place.' },
      { q: 'The route is <code>books/:id</code> and the URL is <b>/books/42</b>. What does <code>useParams()</code> return?',
        o: ['<code>{ id: 42 }</code>', '<code>{ id: "42" }</code>', '<code>"42"</code>', '<code>{ books: "42" }</code>'], a: 1,
        why: 'Params are an object keyed by segment name, and the values are always strings. Convert with Number() if needed.' },
      { q: 'Layout renders <code>&lt;Nav /&gt;</code> and <code>&lt;Outlet /&gt;</code>. What happens to Layout when the user goes from /books to /books/42?',
        o: ['It stays mounted and only the Outlet content changes', 'It unmounts and mounts again, losing its state', 'The browser reloads it from the server', 'It is replaced by BookPage'], a: 0,
        why: 'Both URLs match the same parent route, so React keeps Layout and swaps only the child rendered in the Outlet.' },
      { q: 'A deep link to /books/42 works when clicking around, but a browser refresh shows a server 404. What is the fix?',
        o: ['Add more Links to the Nav', 'Use <code>&lt;a href&gt;</code> instead of Link', 'Move the route to the top of the list', 'Configure the server to return index.html for app routes so the router can handle them'], a: 3,
        why: 'On refresh the browser asks the server for /books/42. A single-page app needs a rewrite to index.html; then the client router matches the path.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add an account area: <b>/account</b> shows an AccountLayout with a sidebar, <b>/account</b> itself shows Profile, and <b>/account/orders/:orderId</b> shows one Order. Write the route objects and the Order component.',
      hint: 'Make account a child of the root route with its own element and children; give it an index route and a dynamic segment.',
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
      { q: 'In the lesson, the page would send 88 KB of JavaScript as all client components. How much does it send with server components?',
        o: ['88 KB', '76 KB', '48 KB', '12 KB'], a: 3,
        why: 'The markdown library (48 KB), date library (22 KB) and page code (6 KB) stay on the server. Only the gallery (9 KB) and AddToCart (3 KB) ship: 12 KB.' },
      { q: 'Which component must be a Client Component?',
        o: ['One that awaits a database query and renders a table', 'A button that counts clicks with useState', 'One that formats a date with a large library', 'A page that reads a secret API key'], a: 1,
        why: 'State and event handlers need JavaScript in the browser. Reading data, secrets and heavy formatting are better on the server.' },
      { q: 'A Server Component renders <code>&lt;AddToCart onAdd={() =&gt; save(id)} /&gt;</code>, and AddToCart is a client component. What happens?',
        o: ['It fails: an ordinary function is not serialisable across the boundary', 'It works: functions are sent as text', 'It works, but only in development', 'The function runs on the server on every click'], a: 0,
        why: 'Props going to a client component must be serialisable. Pass data (id, price), or use a Server Function marked \'use server\'.' },
      { q: 'Where should <code>\'use client\'</code> usually go?',
        o: ['At the top of the root layout, so everything works', 'In every file of the project', 'At the top of the smallest interactive components, as low in the tree as possible', 'Inside the JSX of the component'], a: 2,
        why: 'The directive makes that file and all its imports client code. Placing it low keeps the rest of the tree on the server and the bundle small.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A blog post page fetches the post from a database and shows a Like button that counts likes in state. Split it into a Server Component page and a small Client Component, passing only serialisable props.',
      hint: 'The page is async and awaits the data; the LikeButton file starts with \'use client\' and receives the post id and the start count.',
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
