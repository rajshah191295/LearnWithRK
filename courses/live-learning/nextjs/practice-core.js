/* Next.js track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (content at 950 ms vs 380 ms; 145 KB vs 15 KB of component JS). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'nx-what': {
    quiz: [
      { q: 'In the lesson, a plain React app shows the books at 950 ms and the Next.js version at 380 ms. Why is Next.js faster here?', o: ['It uses a faster JavaScript engine', 'The server sends HTML that already contains the books', 'It skips downloading JavaScript completely', 'It caches the books in the browser'], a: 1,
        why: 'The page component ran on the server, fetched the data there and sent finished HTML. The JavaScript still loads afterwards to hydrate the page.' },
      { q: 'What is hydration?', o: ['Compressing HTML before sending it', 'Refreshing data every few seconds', 'Converting TypeScript to JavaScript', 'React attaching event handlers to HTML the server already rendered'], a: 3,
        why: 'Hydration makes server-rendered HTML interactive. Until it finishes, buttons that need JavaScript do not respond.' },
      { q: 'Which statement about Next.js and React is correct?', o: ['Next.js is a framework built on React; you still write React components', 'Next.js replaces React with its own component model', 'React is a framework and Next.js is a library inside it', 'Next.js only works for static websites'], a: 0,
        why: 'React is the UI library. Next.js adds routing, server rendering, data fetching, bundling and deployment around it.' },
      { q: 'A marketing team wants pages that search engines can read and that show content fast on slow phones. What is the main reason to pick Next.js over a client-only React app?', o: ['It has more UI components', 'It needs no hosting', 'Pages can be rendered to HTML on the server or at build time', 'It does not use JavaScript'], a: 2,
        why: 'Server or build-time rendering puts real content in the HTML, which helps both first paint and crawlers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client-only component loads news with <code>useEffect</code> and <code>useState</code>, so the first HTML is empty. Rewrite it as a Next.js <b>async page component</b> that fetches <code>https://api.kumo.example/news</code> on the server and lists the titles.',
      hint: 'Remove the hooks. Make the default export async, await fetch, then res.json(), and map over the result.',
      solution: '// app/news/page.tsx\ntype News = { id: number; title: string };\n\nexport default async function NewsPage() {\n  const res = await fetch(\'https://api.kumo.example/news\');\n  const items: News[] = await res.json();\n  return (\n    <ul>\n      {items.map((n) => <li key={n.id}>{n.title}</li>)}\n    </ul>\n  );\n}',
      lang: 'typescript'
    }
  },
  'nx-routing': {
    quiz: [
      { q: 'Which file answers the URL /blog/hello-next?', o: ['app/blog/hello-next.tsx', 'app/blog/[slug]/page.tsx', 'pages/blog/[slug]/layout.tsx', 'app/blog/[slug]/route.tsx'], a: 1,
        why: 'In the App Router a folder per segment plus page.tsx makes a route; [slug] is the dynamic segment.' },
      { q: 'You add app/(shop)/cart/page.tsx. What is the URL?', o: ['/(shop)/cart', '/shop/cart', '/cart', 'It is not reachable'], a: 2,
        why: 'A folder in brackets is a route group. It organises files and can have its own layout, but it is left out of the URL.' },
      { q: 'What happens to app/blog/layout.tsx when the user moves from /blog to /blog/hello-next with Link?', o: ['It stays mounted and keeps its state; only the page part changes', 'It is destroyed and rebuilt', 'The whole document reloads', 'It is replaced by the root layout'], a: 0,
        why: 'Layouts are shared between the pages below them, so they stay on screen during client navigation.' },
      { q: 'In Next.js 15 and later, how do you read the slug in a page component?', o: ['props.slug', 'useRouter().slug in a Server Component', 'window.location.pathname', 'const { slug } = await params'], a: 3,
        why: 'params is a Promise in recent versions, so you await it. useRouter is a client hook and window does not exist on the server.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Books needs product pages at <code>/books/&lt;isbn&gt;</code> with a shared "Books" sidebar on every book page. Write the folder paths and the page component that shows "Book &lt;isbn&gt;".',
      hint: 'One folder for the section with its own layout, and a dynamic folder inside it.',
      solution: '// app/books/layout.tsx  → sidebar for /books/*\n// app/books/[isbn]/page.tsx\ntype Props = { params: Promise<{ isbn: string }> };\n\nexport default async function BookPage({ params }: Props) {\n  const { isbn } = await params;\n  return <h1>Book {isbn}</h1>;\n}',
      lang: 'typescript'
    }
  },
  'nx-server-client': {
    quiz: [
      { q: 'In the lesson, putting \'use client\' on the Page made the browser JS jump from 15 KB to 145 KB. Why?', o: ['Client Components are compressed less', 'Everything the Page imports becomes client code, including the 70 KB markdown library', 'Next.js adds 130 KB of runtime per directive', 'Server Components are always duplicated'], a: 1,
        why: "'use client' marks a boundary: the file and all its imports go to the browser. Keep the boundary at small leaves." },
      { q: 'Which component must be a Client Component?', o: ['A footer with static links', 'A product description read from the database', 'A like button that uses useState and onClick', 'A page that awaits fetch'], a: 2,
        why: 'State and event handlers only work in the browser. The others can render on the server and send no JS.' },
      { q: 'Which prop can a Server Component safely pass to a Client Component?', o: ['{ id: 42, name: "Tea set" }', 'A database connection', 'An instance of a custom class', 'An ordinary function defined on the server'], a: 0,
        why: 'Props cross the network, so they must be serialisable: strings, numbers, arrays and plain objects. Server Actions are the special case of functions you can pass.' },
      { q: 'Which environment variable can client code read?', o: ['DB_PASSWORD', 'STRIPE_SECRET', 'API_TOKEN', 'NEXT_PUBLIC_SHOP_NAME'], a: 3,
        why: 'Only variables prefixed NEXT_PUBLIC_ are built into browser bundles. Everything else stays on the server.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A product page file starts with <code>\'use client\'</code> only because it has a favourite (heart) button. Split it: keep the page a Server Component that reads the product, and move the button into its own Client Component that takes <code>productId</code>.',
      hint: 'Two files. The directive goes only at the top of the button file; the page passes a number as a prop.',
      solution: '// app/product/[id]/fav-button.tsx\n\'use client\';\nimport { useState } from \'react\';\n\nexport default function FavButton({ productId }: { productId: number }) {\n  const [on, setOn] = useState(false);\n  return <button onClick={() => setOn(!on)}>{on ? \'♥\' : \'♡\'} {productId}</button>;\n}\n\n// app/product/[id]/page.tsx  (no directive: Server Component)\nimport FavButton from \'./fav-button\';\n\nexport default async function Page({ params }: { params: Promise<{ id: string }> }) {\n  const { id } = await params;\n  const p = await getProduct(id);\n  return (\n    <main>\n      <h1>{p.name}</h1>\n      <FavButton productId={p.id} />\n    </main>\n  );\n}',
      lang: 'typescript'
    }
  }
});
