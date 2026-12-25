/* React track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'components-jsx': {
    quiz: [
      { q: 'You write <code>&lt;greeting /&gt;</code> (lowercase) for your <code>Greeting</code> component. What happens?',
        o: ['React finds the component anyway, names are case-insensitive', 'React treats it as an HTML tag called greeting, so your component is not used', 'The build fails with a syntax error', 'React renders it twice'], a: 1,
        why: 'JSX uses the first letter: lowercase means a built-in HTML tag, a capital means a component in scope. That is why component names start with a capital.' },
      { q: 'In the lesson, <code>user = { first: \'Aiko\', cart: 3 }</code>. What does <code>&lt;p&gt;Cart: {user.cart} items&lt;/p&gt;</code> show?',
        o: ['Cart: {user.cart} items', 'Cart: user.cart items', 'Cart: 3 items', 'Nothing, numbers cannot be rendered'], a: 2,
        why: 'Braces evaluate the JavaScript expression inside. <code>user.cart</code> is 3, and numbers render as text.' },
      { q: 'Your component must return an <code>&lt;h1&gt;</code> and a <code>&lt;p&gt;</code> side by side, without an extra div in the page. What do you use?',
        o: ['A Fragment: <code>&lt;&gt;…&lt;/&gt;</code>', 'Two return statements', 'An array in a string', 'A <code>&lt;span&gt;</code> around both'], a: 0,
        why: 'A Fragment groups children into one return value but adds no DOM node. A span would add a node (and is not valid around an h1).' },
      { q: 'How many times does React call your component functions to render the App tree in the lesson (App with Header, Greeting and Footer)?',
        o: ['1, only App', '3, only the children', '0, JSX is static HTML', '4, App and each of its three components'], a: 3,
        why: 'React calls App, sees three component elements in its output, and calls each of them: 1 + 3 = 4 calls. HTML tags like main and h1 are not functions.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Build a <code>ProfileCard</code> component for a fictional user <code>{ name: \'Kenji Mori\', city: \'Osaka\', posts: 12 }</code>. Show the name as a heading, the city, and “12 posts”, without an extra wrapper div. Then render it from an <code>App</code> component.',
      hint: 'Use a Fragment as the root, braces for the three values, and write <code>&lt;ProfileCard /&gt;</code> with a capital P inside App.',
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
      { q: 'Yuzu Soda costs 300 yen and is rendered with <code>onSale</code>. With the lesson’s rule (20% off, rounded), what price does the card show?',
        o: ['¥300', '¥240', '¥60', '¥280'], a: 1,
        why: '<code>onSale</code> with no value means true, so <code>Math.round(300 × 0.8)</code> = 240.' },
      { q: 'What does <code>price="1200"</code> pass, compared with <code>price={1200}</code>?',
        o: ['The same number in both cases', 'Nothing, quotes are not allowed for props', 'A number in the first case, a string in the second', 'The string "1200" in the first case, the number 1200 in the second'], a: 3,
        why: 'Quotes always pass a string. Braces pass the JavaScript value: here a number, so maths like <code>price * 0.8</code> behaves as expected.' },
      { q: 'Inside <code>ProductCard</code>, a teammate writes <code>price = 0</code> to hide prices. What is the right fix?',
        o: ['Let the parent decide: it passes a different prop (for example <code>hidePrice</code>) or different data', 'Keep it, props are local variables', 'Use <code>props.price = 0</code> instead', 'Call <code>setProps({ price: 0 })</code>'], a: 0,
        why: 'Props are read-only inputs owned by the parent. A component should be a pure function of its props; changes come from the owner passing new values.' },
      { q: 'In <code>&lt;Card&gt;&lt;h3&gt;Tea&lt;/h3&gt;&lt;/Card&gt;</code>, how does Card get the h3?',
        o: ['Through a ref', 'Through context', 'Through the <code>children</code> prop', 'It cannot; Card must create the h3 itself'], a: 2,
        why: 'Nested JSX is passed as the special <code>children</code> prop. Card renders <code>{children}</code> wherever it wants the content.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a reusable <code>Badge</code> component with props <code>label</code> (text), <code>tone</code> (default <code>\'gray\'</code>) and an optional <code>onRemove</code> function. When <code>onRemove</code> is given, show a small × button that calls it. Render three badges for “React”, “Hooks” (tone blue) and “JSX” (removable).',
      hint: 'Destructure with a default: <code>{ label, tone = \'gray\', onRemove }</code>. Use <code>{onRemove &amp;&amp; &lt;button …&gt;}</code> to show the button only when the function exists.',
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
      { q: 'In the lesson <code>cups</code> is 1. <code>handleTriple</code> calls <code>setCups(cups + 1)</code> three times. What is <code>cups</code> after the re-render?',
        o: ['4', '3', '2', '1'], a: 2,
        why: 'All three calls read the same snapshot value 1 and ask to “set to 2”. The last one wins: 2.' },
      { q: 'And with <code>setCups((c) =&gt; c + 1)</code> three times, starting from 1?',
        o: ['4', '2', '3', 'It throws, updaters cannot be chained'], a: 0,
        why: 'React queues the updater functions and runs each on the latest value: 1 → 2 → 3 → 4.' },
      { q: 'Why does <code>&lt;button onClick={handleClick()}&gt;</code> cause trouble?',
        o: ['It is the same as onClick={handleClick}', 'Buttons cannot have onClick', 'React calls it twice per click', 'It calls handleClick during render, and setting state there re-renders again and again'], a: 3,
        why: 'Parentheses call the function immediately while rendering. If it sets state, React renders again, calls it again, and stops with “Too many re-renders”. Pass the function itself.' },
      { q: 'Right after <code>setCups(5)</code> in a handler, you <code>console.log(cups)</code>. What is printed?',
        o: ['The value from the current render, not 5', '5', 'undefined', 'A Promise that resolves to 5'], a: 0,
        why: 'The setter asks for a new render; it does not change the constant <code>cups</code> in this render’s snapshot. The next render will see 5.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Build a <code>StepCounter</code> with a number and three buttons: “+1”, “+5” (must add exactly 5, even if clicked very fast) and “Reset”. Disable “Reset” when the count is already 0.',
      hint: 'Use one <code>useState(0)</code>. For “+5”, either one call <code>setCount((c) =&gt; c + 5)</code> or five updater calls; never <code>count + 1</code> five times.',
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
      { q: 'With <code>key={index}</code>, “Buy JR pass” (index 1) is ticked, then “Get yen” is added at the top. Which row shows the tick?',
        o: ['Buy JR pass, ticks follow the data', 'Book hotel, because it is now at index 1', 'Get yen, the newest row', 'None, React clears all state'], a: 1,
        why: 'The tick is state of the component with key 1. After the insert, key 1 renders “Book hotel”, so the tick appears on the wrong task.' },
      { q: 'With <code>key={t.id}</code>, how many TaskRow components does React create when k4 is added to k1, k2, k3?',
        o: ['4, the whole list is rebuilt', '0, it only changes text', '1, only k4 is new; k1–k3 are kept and moved', '3, one per old row'], a: 2,
        why: 'Keys k1, k2, k3 match the previous render, so those components and their state are kept. Only the unknown key k4 is created.' },
      { q: 'Which key is the best choice for a list of comments loaded from an API?',
        o: ['<code>Math.random()</code>', 'The array index', 'The comment text', 'The comment’s id from the API'], a: 3,
        why: 'A database id is unique and never changes. Random keys change every render; text can repeat or be edited; the index changes when items move.' },
      { q: 'Where does the <code>key</code> go in <code>tasks.map((t) =&gt; &lt;li&gt;&lt;TaskRow task={t} /&gt;&lt;/li&gt;)</code>?',
        o: ['On the <code>&lt;li&gt;</code>, the outermost element returned by map', 'On <code>&lt;TaskRow&gt;</code>, because it holds state', 'On the parent <code>&lt;ul&gt;</code>', 'Anywhere inside the item'], a: 0,
        why: 'React compares the siblings that <code>map</code> returns, so the key belongs on the element map returns: here the li.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Render a list of fictional guests <code>[{ id: \'g1\', name: \'Hana\' }, { id: \'g2\', name: \'Sota\' }]</code>, each with its own text input for a note. Add a “Reverse order” button. Make sure a typed note stays with the right guest after the order changes.',
      hint: 'Keep the list in state, reverse a <b>copy</b> (<code>[...guests].reverse()</code>), and use <code>guest.id</code> as the key so each GuestRow keeps its own input state.',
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
