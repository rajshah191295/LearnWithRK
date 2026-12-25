/* Next.js track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (shell 50 ms, product 150, recommendations 600, reviews 900; 24,000 s vs 2,304 s). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'nx-streaming': {
    quiz: [
      { q: 'Product data takes 150 ms, recommendations 600 ms and reviews 900 ms. Without streaming, when does the user see the first content?', o: ['50 ms', '150 ms', '600 ms', '900 ms'], a: 3,
        why: 'A blocking page waits for its slowest part, so nothing appears until 900 ms.' },
      { q: 'What does wrapping Reviews in &lt;Suspense fallback={...}&gt; change?', o: ['The rest of the page can be sent first; reviews stream in when ready', 'Reviews load faster', 'Reviews are cached', 'Reviews render in the browser instead of the server'], a: 0,
        why: 'Suspense marks a boundary. Next.js sends the fallback and the rest of the page, then streams the reviews HTML later in the same response.' },
      { q: 'What is loading.tsx?', o: ['A file that preloads images', 'A Client Component that shows a spinner on every click', 'An automatic Suspense boundary around the page of that route segment', 'A config file for streaming'], a: 2,
        why: 'Next.js wraps the segment\'s page in Suspense with loading.tsx as the fallback, so it shows at once while the page awaits data.' },
      { q: 'Why decide 404s before the streamed parts start?', o: ['Streaming is disabled for 404 pages', 'The status code is sent with the first chunk, so it is already 200', 'notFound() only works in Client Components', 'Search engines ignore streamed content'], a: 1,
        why: 'Once the response has started, its status cannot change. Do checks that change the status in the code that runs before streaming.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A dashboard page awaits <code>getSales()</code> (200 ms) and <code>getForecast()</code> (1,500 ms) at the top, so nothing shows for 1.5 s. Restructure it so the sales chart appears quickly and the forecast streams in with a skeleton.',
      hint: 'Move the slow await into its own async component and wrap it in Suspense.',
      solution: 'import { Suspense } from \'react\';\n\nasync function Forecast() {\n  const f = await getForecast();      // 1,500 ms, now off the critical path\n  return <ForecastChart data={f} />;\n}\n\nexport default async function Dashboard() {\n  const sales = await getSales();     // 200 ms\n  return (\n    <>\n      <SalesChart data={sales} />\n      <Suspense fallback={<ChartSkeleton />}>\n        <Forecast />\n      </Suspense>\n    </>\n  );\n}',
      lang: 'typescript'
    }
  },
  'nx-route-handlers': {
    quiz: [
      { q: 'Which file creates an endpoint for GET /api/stock?', o: ['app/api/stock/page.tsx', 'app/api/stock/route.ts exporting GET', 'pages/api/stock/layout.ts', 'proxy.ts exporting GET'], a: 1,
        why: 'A route.ts file exports functions named after HTTP methods. page.tsx would render a page instead.' },
      { q: 'What happens when the proxy returns NextResponse.redirect(new URL(\'/login\', request.url))?', o: ['The dashboard page renders with a warning', 'The request is blocked with 500', 'The browser gets a 307 redirect and the dashboard code never runs', 'The login page is rendered inside the dashboard'], a: 2,
        why: 'The proxy runs before the route. Returning a redirect ends the request there; 307 is the default status.' },
      { q: 'Why does the webhook route check a signature?', o: ['So only the real CMS can trigger revalidation', 'To compress the request', 'Because Route Handlers require it', 'To make the response faster'], a: 0,
        why: 'The URL is public. Without a signature (shared secret), anyone could call it and trigger work or changes.' },
      { q: 'Your own Server Component needs the stock number. What is the simplest correct approach?', o: ['fetch(\'/api/stock\') from the Server Component', 'Move the call to proxy.ts', 'Use a Client Component with useEffect', 'Call getStock() directly'], a: 3,
        why: 'Server Components already run on the server. Calling your own Route Handler adds an extra HTTP hop; route handlers are for other clients.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>app/api/points/route.ts</code> with a GET handler that reads <code>?member=</code> from the URL, answers 400 with a JSON error when it is missing, and otherwise returns <code>{ member, points }</code> using <code>getPoints(member)</code>.',
      hint: 'Use new URL(request.url).searchParams and Response.json with a status option.',
      solution: 'export async function GET(request: Request) {\n  const member = new URL(request.url).searchParams.get(\'member\');\n  if (!member) {\n    return Response.json({ error: \'member required\' }, { status: 400 });\n  }\n  const points = await getPoints(member);\n  return Response.json({ member, points });\n}',
      lang: 'typescript'
    }
  },
  'nx-rendering-choice': {
    quiz: [
      { q: 'Search results depend on ?q= in the URL. Which rendering fits?', o: ['Static', 'Revalidate 600 s', 'Static with generateStaticParams', 'Dynamic'], a: 3,
        why: 'Each query gives different HTML, and the page reads the request, so it renders per request.' },
      { q: 'What does generateStaticParams do on app/blog/[slug]/page.tsx?', o: ['Lists the slugs to build as static pages at build time', 'Validates the slug at run time', 'Makes the page dynamic', 'Creates a sitemap automatically'], a: 0,
        why: 'It returns the params for every post, so Next.js can prerender them all ahead of time.' },
      { q: 'A product page gets 300,000 views a day and takes 80 ms to render. How much render time per day if it is fully dynamic?', o: ['2,304 s', '24,000 s', '80,000 s', '3,750 s'], a: 1,
        why: '300,000 × 80 ms = 24,000,000 ms = 24,000 s.' },
      { q: 'With revalidate 600 s and 200 product pages, why is the render time at most 2,304 s a day?', o: ['Each page can be rebuilt at most 144 times a day: 200 × 144 × 80 ms', 'Because 600 s is 10 minutes', 'Because static pages take 0 ms', 'Because only 2,304 people visit'], a: 0,
        why: '86,400 s ÷ 600 s = 144 rebuilds per page at most; 200 × 144 = 28,800 rebuilds; × 80 ms = 2,304 s.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a typed function <code>choose(p)</code> that returns <code>\'static\'</code>, <code>\'dynamic\'</code> or <code>\'revalidate N\'</code>, and use it on three pages: an About page, a news list that may be 5 minutes old, and an order history page.',
      hint: 'Personal or request-based pages are dynamic first; then "never changes" is static; otherwise revalidate.',
      solution: 'type PageNeeds = { sameForEveryone: boolean; maxAgeSec: number | null; readsRequest: boolean };\n\nfunction choose(p: PageNeeds): string {\n  if (p.readsRequest || !p.sameForEveryone) return \'dynamic\';\n  if (p.maxAgeSec === null) return \'static\';\n  return `revalidate ${p.maxAgeSec}`;\n}\n\nconsole.log(choose({ sameForEveryone: true, maxAgeSec: null, readsRequest: false })); // static\nconsole.log(choose({ sameForEveryone: true, maxAgeSec: 300, readsRequest: false }));  // revalidate 300\nconsole.log(choose({ sameForEveryone: false, maxAgeSec: 0, readsRequest: true }));    // dynamic',
      lang: 'typescript'
    }
  }
});
