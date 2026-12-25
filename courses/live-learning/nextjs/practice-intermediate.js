/* Next.js track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (120 / 300 / 180 ms; revalidate 60 s with requests at 10, 45, 70, 75, 130 s). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'nx-data-fetching': {
    quiz: [
      { q: 'getUser takes 120 ms, getOrders 300 ms and getPoints 180 ms. How long does the page wait if you await them one after another?', o: ['300 ms', '420 ms', '600 ms', '180 ms'], a: 2,
        why: 'Sequential awaits add up: 120 + 300 + 180 = 600 ms. That staircase is a waterfall.' },
      { q: 'The same three independent calls inside Promise.all take about…', o: ['300 ms, the slowest call', '600 ms, the sum', '200 ms, the average', '120 ms, the fastest call'], a: 0,
        why: 'All three start at once, so the page waits only for the slowest one.' },
      { q: 'Orders need the user id, but points do not. What is the best order?', o: ['Await user, then points, then orders', 'Start points first, await user, then orders, then await points', 'Put all three in Promise.all', 'Fetch them in a Client Component instead'], a: 1,
        why: 'Starting points early lets it run while user and orders run in sequence: max(120 + 300, 180) = 420 ms. Promise.all is impossible because orders need the user result.' },
      { q: 'The layout and the page both call getUser(), which is wrapped in React cache(). How many requests happen in one render?', o: ['Two', 'One per component that uses the user', 'None, it is read from the browser', 'One'], a: 3,
        why: 'cache() memoizes the function for the current server render, so the second call reuses the first result.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A shop page awaits <code>getProduct(id)</code> (150 ms), then <code>getStock(id)</code> (200 ms), then <code>getReviews(id)</code> (400 ms). All three only need <code>id</code>. Rewrite it so the page waits as little as possible, and write the new waiting time in a comment.',
      hint: 'None of the calls depends on another, so they can all start together.',
      solution: 'export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {\n  const { id } = await params;\n  const [product, stock, reviews] = await Promise.all([\n    getProduct(id),   // 150 ms\n    getStock(id),     // 200 ms\n    getReviews(id),   // 400 ms\n  ]);\n  // before: 150 + 200 + 400 = 750 ms, now: max = 400 ms\n  return <Product product={product} stock={stock} reviews={reviews} />;\n}',
      lang: 'typescript'
    }
  },
  'nx-caching': {
    quiz: [
      { q: 'A page reads cookies() to find the cart. How is it rendered?', o: ['Statically at build time', 'Dynamically, on every request', 'Once a day', 'Only in the browser'], a: 1,
        why: 'Reading cookies, headers or search params depends on the request, so Next.js renders the route per request.' },
      { q: 'With revalidate = 60, the page was built at t=0 and the price changed at t=30. What does a visitor at t=45 see?', o: ['The new price, because the data changed', 'An error page', 'A loading skeleton', 'The old price, because the cached page is still inside its 60 s window'], a: 3,
        why: 'Time-based revalidation does not watch the data. Until the window passes, the cached page is served.' },
      { q: 'At t=70 a visitor arrives, more than 60 s after the build. What happens?', o: ['They get the old page at once, and a rebuild starts in the background', 'They wait while the page rebuilds', 'They get an empty page', 'The page becomes dynamic forever'], a: 0,
        why: 'This is stale-while-revalidate: no visitor waits for the rebuild. The next visitor (t=75) sees the new version.' },
      { q: 'Since Next.js 15, what does a plain fetch(url) in a Server Component do by default?', o: ['Caches the result forever', 'Caches for 60 s', 'Does not cache the result unless you opt in with cache or next.revalidate', 'Fails at build time'], a: 2,
        why: 'Next.js 15 changed the default to no caching. Opt in with cache: \'force-cache\' or next: { revalidate: N }.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A Kumo Books "Top 10" page calls <code>https://api.kumo.example/top10</code>. The ranking may be up to 10 minutes old, but when an editor saves a new ranking it must show at once. Write the fetch and the line the save action should call.',
      hint: 'Time-based revalidation for the normal case, plus on-demand revalidation in the save code.',
      solution: '// app/top10/page.tsx\nexport default async function Top10() {\n  const res = await fetch(\'https://api.kumo.example/top10\', {\n    next: { revalidate: 600 },   // at most 10 minutes old\n  });\n  const books: { id: number; title: string }[] = await res.json();\n  return <ol>{books.map((b) => <li key={b.id}>{b.title}</li>)}</ol>;\n}\n\n// in the editor\'s save action\nimport { revalidatePath } from \'next/cache\';\nrevalidatePath(\'/top10\');',
      lang: 'typescript'
    }
  },
  'nx-server-actions': {
    quiz: [
      { q: "What does 'use server' at the top of actions.ts do?", o: ['Makes the page render dynamically', 'Marks the exported functions as Server Actions that always run on the server', 'Hides the file from the router', 'Turns the file into a Route Handler'], a: 1,
        why: 'Server Actions are async functions that run on the server and can be called from forms or Client Components.' },
      { q: 'The input has maxLength={80}. Why does the action still check the title length?', o: ['The HTML check only runs in the browser and can be skipped by sending a request directly', 'TypeScript requires it', 'maxLength does not work in Next.js', 'To make the form faster'], a: 0,
        why: 'Anything in the browser can be bypassed. The action is reachable as a POST endpoint, so it must validate itself.' },
      { q: 'After db.task.create, why call revalidatePath(\'/tasks\')?', o: ['To log the change', 'To redirect the user', 'To delete the old task', 'So the cached tasks page is rendered again with the new task'], a: 3,
        why: 'Without it, a cached version of the page may keep showing the old list.' },
      { q: 'Which hook shows "Saving…" on the submit button while the form is being sent?', o: ['useEffect', 'useFormStatus in a Client Component inside the form', 'useState in the Server Component', 'useRouter'], a: 1,
        why: 'useFormStatus gives pending for the surrounding form. It must be used in a Client Component rendered inside that form.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a Server Action <code>renameList(formData)</code> that renames a shopping list. It must reject users who are not signed in, ignore names that are empty or longer than 40 characters, update the database and refresh <code>/lists</code>.',
      hint: 'Follow the lesson: session check, then validation, then the write, then revalidatePath.',
      solution: '\'use server\';\nimport { revalidatePath } from \'next/cache\';\n\nexport async function renameList(formData: FormData) {\n  const session = await getSession();\n  if (!session) throw new Error(\'Not signed in\');\n\n  const id = Number(formData.get(\'id\'));\n  const name = String(formData.get(\'name\') ?? \'\').trim();\n  if (!Number.isInteger(id) || name.length < 1 || name.length > 40) return;\n\n  await db.list.update({\n    where: { id, ownerId: session.userId },   // only your own lists\n    data: { name },\n  });\n  revalidatePath(\'/lists\');\n}',
      lang: 'typescript'
    }
  }
});
