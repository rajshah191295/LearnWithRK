/* Next.js track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
var TNEXTJS_STARTER = { code: [
  '// Kumo Books mini shop (fictional) · Next.js App Router + TypeScript',
  '// npx create-next-app@latest kumo-shop --ts --app',
  '',
  '// lib/books.ts · fake data source (swap for a real API later)',
  'export type Book = { id: string; title: string; priceYen: number; stock: number };',
  '',
  'const BOOKS: Book[] = [',
  "  { id: 'b1', title: 'Learning to Route', priceYen: 1800, stock: 4 },",
  "  { id: 'b2', title: 'Server First', priceYen: 2400, stock: 0 },",
  "  { id: 'b3', title: 'Cache Me If You Can', priceYen: 1500, stock: 12 },",
  '];',
  '',
  'export async function getBooks(): Promise<Book[]> {',
  '  await new Promise((r) => setTimeout(r, 300));   // pretend network',
  '  return BOOKS;',
  '}',
  '',
  'export async function getBook(id: string): Promise<Book | undefined> {',
  '  return (await getBooks()).find((b) => b.id === id);',
  '}',
  '',
  '// TODO 1: app/page.tsx        → list books (Server Component)',
  '// TODO 2: app/books/[id]/page.tsx → one book, notFound() if missing',
  '// TODO 3: a Client Component "Add to cart" button',
  '// TODO 4: a Server Action that adds a review, then revalidatePath',
  '// TODO 5: revalidate the list every 300 s; stream slow reviews'
].join('\n') };

window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Routing files (app/)',
      rows: [
        ['page.tsx', 'Makes a folder a public URL'],
        ['layout.tsx', 'Wraps the pages below it; stays mounted on navigation'],
        ['[slug] · [...slug]', 'Dynamic segment · catch-all segment (value in await params)'],
        ['(group) · _private', 'Organise files without changing the URL · never routed'],
        ['loading.tsx · error.tsx · not-found.tsx', 'Suspense fallback · error boundary (client) · 404 UI'],
        ['route.ts', 'HTTP endpoint: export GET, POST, …'],
        ['&lt;Link href="/x"&gt;', 'Client navigation with prefetching']
      ]
    },
    {
      h: 'Server and client',
      rows: [
        ['Server Component', 'The default: runs on the server, can be async, sends no component JS'],
        ["'use client'", 'Top of a file: it and its imports run in the browser too'],
        ['Props to client', 'Plain data only: strings, numbers, arrays, plain objects'],
        ['NEXT_PUBLIC_*', 'The only environment variables visible in browser code'],
        ["'use server'", 'Marks Server Actions: server functions forms can call']
      ]
    },
    {
      h: 'Data and caching',
      rows: [
        ['await Promise.all([...])', 'Start independent requests together'],
        ['cache(fn) from react', 'One call per render, however many components ask'],
        ["fetch(url, { cache: 'force-cache' })", 'Cache this fetch (not the default since Next.js 15)'],
        ['fetch(url, { next: { revalidate: 60 } })', 'Cache, rebuild in the background after 60 s'],
        ['export const revalidate = 60', 'Same for a whole route segment'],
        ['revalidatePath(p) · revalidateTag(t)', 'Mark cached data stale right after a change'],
        ['cookies() · headers()', 'Async; reading them makes the route dynamic']
      ]
    },
    {
      h: 'Rendering choices',
      rows: [
        ['Static', 'Same for everyone, rarely changes: marketing, docs, blog'],
        ['Revalidate N s', 'Same for everyone, changes sometimes: products, rankings'],
        ['Dynamic', 'Per request or per user: search, account, cart'],
        ['Suspense', 'Stream slow parts; the rest shows first'],
        ['generateStaticParams', 'Prerender every value of a dynamic segment at build time']
      ]
    },
    {
      h: 'Build and deploy',
      rows: [
        ['next dev · next build · next start', 'Develop · production build · run the built server'],
        ['○ · ● · ƒ', 'Static · static via generateStaticParams · dynamic (needs a server)'],
        ["output: 'export'", 'Static files in out/ (no actions, ISR, proxy or image optimiser)'],
        ["output: 'standalone'", 'Minimal Node server for Docker; copy public/ and .next/static'],
        ['basePath', 'URL prefix, for example a GitHub Pages project site'],
        ['proxy.ts', 'Runs before matched routes (middleware.ts before Next.js 16)']
      ]
    }
  ],
  project: {
    title: 'Kumo Books: a small bilingual-ready shop',
    intro: 'Build a three-page book shop with the App Router: a list, a detail page and a review form. You will use Server and Client Components, a Server Action, caching and streaming, and check each choice in the build output.',
    steps: [
      '<b>Create the app.</b> Run create-next-app with TypeScript and the App Router, then add lib/books.ts from the starter.',
      '<b>List page.</b> In app/page.tsx, await getBooks() in a Server Component and link each title to /books/&lt;id&gt; with Link.',
      '<b>Detail page.</b> Add app/books/[id]/page.tsx. Await params, call getBook, and call notFound() when the book does not exist.',
      '<b>Client island.</b> Write an "Add to cart" Client Component with useState that is disabled when stock is 0. Keep the page itself a Server Component.',
      '<b>Server Action.</b> Add a review form whose action validates the text (1–200 characters) on the server, saves it in memory and calls revalidatePath for the book page.',
      '<b>Caching and streaming.</b> Revalidate the list every 300 s, generate all book pages with generateStaticParams, and wrap a slow reviews component in Suspense with a skeleton.',
      '<b>Check the build.</b> Run next build and explain the ○, ● and ƒ symbol next to each route in a short README.'
    ],
    starter: TNEXTJS_STARTER.code,
    lang: 'typescript',
    done: [
      'The list and detail pages work, and /books/unknown shows a 404 page.',
      'Only the cart button file has \'use client\'.',
      'Submitting an empty review is rejected by the Server Action, not only by the HTML form.',
      'A new review appears on the book page after submit without restarting the server.',
      'next build shows the book pages as ● and the README explains every route symbol.'
    ],
    stretch: [
      'Add an app/[lang] segment with Japanese and English dictionaries and tax-included prices (1,800 → 1,980円（税込）).',
      'Add a signed webhook route that revalidates the list when a fake CMS publishes a price change.',
      'Deploy the read-only part as a static export to GitHub Pages with the right basePath.'
    ]
  }
};
