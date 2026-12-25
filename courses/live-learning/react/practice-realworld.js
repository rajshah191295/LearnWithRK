/* React track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Numbers match realworld.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'stale-closure': {
    quiz: [
      { q: 'In the lesson, the interval runs <code>setCount(count + 1)</code> with deps <code>[]</code>. What does the counter show after 5 seconds?',
        o: ['5', '1', '0', 'It keeps growing, but twice as fast'], a: 1,
        why: 'The callback closes over <code>count</code> from the first render, which is 0. Every tick sets 0 + 1 = 1, so the screen stays at 1.' },
      { q: 'Which fix keeps the interval created only once and still counts correctly?',
        o: ['Add <code>count</code> to the dependency list', 'Move <code>useState</code> outside the component', 'Use <code>setCount(c =&gt; c + 1)</code>', 'Use <code>setTimeout</code> instead of <code>setInterval</code>'], a: 2,
        why: 'The functional updater receives the latest state, so the callback no longer reads <code>count</code>. Adding <code>count</code> to the deps also works, but it tears down and recreates the interval on every tick.' },
      { q: 'Why does <code>useEffect(..., [filters])</code> run after every render when <code>filters = { region, days: 7 }</code> is made in the component body?',
        o: ['React compares dependencies with <code>Object.is</code>, and a new object is never equal to the old one', 'Effects with objects in the deps always run twice', 'Because <code>region</code> is a prop', 'Because <code>days</code> is a number'], a: 0,
        why: 'Each render creates a new object with the same values. <code>Object.is(old, new)</code> is false, so React thinks the dependency changed.' },
      { q: 'One round trip takes 200 ms and 6 tabs are open. How many requests a minute does the loop send?',
        o: ['300', '1,200', '12', '1,800'], a: 3,
        why: '60,000 ms ÷ 200 ms = 300 requests a minute per tab, × 6 tabs = 1,800, which is 150 times the normal 12.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A search box component runs <code>useEffect(() =&gt; { search(options).then(setResults); }, [options])</code>, where <code>options = { query, limit: 20 }</code> is built in the component body. The network tab shows endless requests. Rewrite the effect so it runs only when <code>query</code> changes and ignores responses that arrive after a newer search.',
      hint: 'Depend on the primitive <code>query</code>, build the options object inside the effect, and use a local <code>ignore</code> flag that the cleanup sets to true.',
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
      { q: 'Why is <code>&lt;div onClick={reserve}&gt;Reserve&lt;/div&gt;</code> a critical finding?',
        o: ['It renders more slowly than a button', 'It cannot be reached with Tab, ignores Enter and Space, and has no button role', 'React does not allow onClick on a div', 'It breaks server rendering'], a: 1,
        why: 'Mouse users can click it, but keyboard and screen reader users cannot use it. A native <code>&lt;button&gt;</code> gives focus, key handling and the role for free.' },
      { q: 'What is the minimum contrast ratio for normal body text at level AA?',
        o: ['3:1', '7:1', '4.5:1', '2:1'], a: 2,
        why: 'AA needs 4.5:1 for normal text (3:1 for large text). 7:1 is the stricter AAA level. The help text at 3.1:1 failed; the new colour gives 7.2:1.' },
      { q: 'What should happen to focus when the booking dialog closes?',
        o: ['It should return to the button that opened the dialog', 'It should move to the top of the page', 'It should stay on the closed dialog', 'It does not matter for keyboard users'], a: 0,
        why: 'Returning focus keeps the user’s place. The native <code>&lt;dialog&gt;</code> opened with <code>showModal()</code> does this in current browsers; custom modals must do it themselves.' },
      { q: 'How should the message “Booked: 2 Dec, 14:00” be announced without moving focus?',
        o: ['Show it in an <code>alert()</code> box', 'Give it <code>tabIndex={0}</code>', 'Make the text larger and bold', 'Put it in an element with <code>role="status"</code> that is already on the page'], a: 3,
        why: '<code>role="status"</code> is a polite live region: screen readers read changes after the current speech. It should exist before the message changes, or it may not be read.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A shop’s newsletter form has <code>&lt;input placeholder="Email" /&gt;</code> and a <code>&lt;span onClick={subscribe}&gt;Join&lt;/span&gt;</code>. After joining, the text “Thanks!” appears with no announcement. Rewrite the JSX so it is accessible.',
      hint: 'Three fixes: a real label linked by <code>htmlFor</code>/<code>id</code>, a real button, and a live region that is always rendered.',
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
      { q: 'Which query should you try first to find the Add latte button?',
        o: ['<code>getByTestId(\'add-btn\')</code>', '<code>container.querySelector(\'.btn\')</code>', '<code>getByRole(\'button\', { name: /add latte/i })</code>', '<code>getByText(\'¥480\')</code>'], a: 2,
        why: 'Role queries match how users and assistive technology see the page. Test ids and CSS selectors are a last resort because they test markup, not behaviour.' },
      { q: 'The cart badge updates after a network response. Which query waits for it?',
        o: ['<code>findByText</code>', '<code>getByText</code>', '<code>queryByText</code>', '<code>screen.debug()</code>'], a: 0,
        why: '<code>findBy</code> returns a promise and retries until the element appears (1 second by default). <code>getBy</code> fails at once; <code>queryBy</code> returns null.' },
      { q: 'The team switched from useState to useReducer and the app still worked. How many of the user-level tests broke?',
        o: ['14', '60', '208', '0'], a: 3,
        why: 'Tests that act like a user do not care how state is stored, so 0 broke. The 14 that read internal state broke, though nothing was wrong.' },
      { q: 'What is the main reason to mock the API with MSW rather than mocking <code>fetch</code> inside the component?',
        o: ['MSW makes the tests run in a real browser', 'The component runs its real request code, and the same handlers can be reused in development', 'MSW removes the need for <code>await</code>', 'Mocking fetch is not allowed in Vitest'], a: 1,
        why: 'MSW intercepts at the network layer, so the component, its data hooks and its HTTP client all run unchanged. Switching from fetch to another client does not break the tests.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A <code>&lt;Login /&gt;</code> form has inputs labelled “Email” and “Password” and a “Sign in” button. On success the API returns <code>{ name: \'Aiko\' }</code> and the page shows “Welcome, Aiko”. Write the test with Testing Library, userEvent and an MSW handler for <code>POST /api/login</code>.',
      hint: 'Find the inputs with <code>getByLabelText</code>, type with <code>user.type</code>, click the button by role, and wait with <code>findByText</code>.',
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
      { q: 'In the lesson, a shipment filter change touched how many folders with type folders, and with feature folders?',
        o: ['1 and 5', '5 and 1', '120 and 20', '5 and 5'], a: 1,
        why: 'By type, the change spread over components, hooks, services, utils and pages (5). By feature, it stayed in features/shipments (1).' },
      { q: 'Where should the list filters (status, date range, page) of the shipments table usually live?',
        o: ['In a global store', 'In a context provider at the root', 'In the URL search params', 'In localStorage'], a: 2,
        why: 'URL state survives reloads, can be shared as a link and works with the back button. Global stores and context are for state many components need that is not part of the address.' },
      { q: 'What belongs in <code>shared/ui</code>?',
        o: ['Plain building blocks such as Button, Table and Dialog, with no fetching or business rules', 'The shipments API hooks', 'Everything used by more than one file', 'Page components and routes'], a: 0,
        why: 'Shared UI must work for every feature, so it stays free of business logic. Feature code lives in its feature folder until a second feature truly needs it.' },
      { q: 'What does the import rule “other features only via index.js” protect?',
        o: ['Bundle size only', 'The order in which files load', 'Type checking speed', 'Each feature’s internals, so its squad can change them without breaking others'], a: 3,
        why: 'index.js is the feature’s public API. Everything else is private, so the owning squad can rename and refactor freely. A lint rule enforces it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An <code>InvoiceList</code> component in <code>features/invoices</code> calls <code>fetch(\'/api/invoices?status=\' + status)</code> in a <code>useEffect</code>, keeps the result in <code>useState</code>, and imports <code>formatYen</code> from <code>features/shipments/utils/money.js</code>. Restructure it: a data hook, URL state for <code>status</code>, and a clean import.',
      hint: 'Write <code>useInvoices(status)</code> with <code>useQuery</code> in <code>features/invoices/api.js</code>, read <code>status</code> from the search params, and move <code>formatYen</code> to <code>shared/lib</code>.',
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
