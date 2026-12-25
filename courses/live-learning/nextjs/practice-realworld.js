/* Next.js track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (31 min, 279 orders, ¥279,000; ¥1,800 + 10% = 1,980円). Companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'nx-deploy': {
    quiz: [
      { q: 'next build shows only ○ and ● routes. Which hosting can serve the app?', o: ['Only a Node server', 'Only a managed platform', 'A static export on any file host, or any of the others', 'None until you add a database'], a: 2,
        why: '○ and ● routes are prerendered to files, so output: \'export\' works. A server would also work, but is not needed.' },
      { q: 'Which feature is NOT available with output: \'export\'?', o: ['Client Components', 'Server Actions', 'CSS modules', 'Link navigation'], a: 1,
        why: 'Server Actions need a server at request time. Client-side features keep working in a static export.' },
      { q: 'A site is published at https://kumo.github.io/kumo-site/. Which next.config option makes links and assets work?', o: ['basePath: \'/kumo-site\'', "output: 'standalone'", 'trailingSlash: false', 'images.remotePatterns'], a: 0,
        why: 'basePath adds the prefix to routes and assets when the app does not live at the domain root.' },
      { q: 'The booking app runs on three Node instances. Users sometimes see old pages after revalidation. What is the likely fix?', o: ['Switch to static export', 'Remove revalidate', 'Use only one CPU', 'Configure a shared cacheHandler so all instances use the same cache'], a: 3,
        why: 'By default each instance keeps its own cache, so a revalidation on one does not reach the others.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Travel wants its docs site (all pages static, served from <code>/docs-site</code> on GitHub Pages) and its booking app (Server Actions, login) deployed. Write both <code>next.config.ts</code> objects.',
      hint: 'One uses export with a basePath and unoptimised images; the other produces a standalone server.',
      solution: 'import type { NextConfig } from \'next\';\n\n// docs site → static files for GitHub Pages\nexport const docsConfig: NextConfig = {\n  output: \'export\',\n  basePath: \'/docs-site\',\n  images: { unoptimized: true },\n  trailingSlash: true,\n};\n\n// booking app → Node server in Docker\nexport const bookingConfig: NextConfig = {\n  output: \'standalone\',\n};',
      lang: 'typescript'
    }
  },
  'nx-stale-prices': {
    quiz: [
      { q: 'The sale page had revalidate = 3600 and was built at 09:40. Without any action, when is the first rebuild allowed?', o: ['10:00, when the sale starts', '10:40, and the first visitor then still gets the old copy', '09:41', 'Never, until the next deploy'], a: 1,
        why: 'The window is one hour from 09:40. After 10:40 the next request triggers a background rebuild while being served the stale page.' },
      { q: 'Wrong prices were shown for 31 minutes at 540 orders an hour, ¥1,000 too high per order. What is the refund total?', o: ['¥540,000', '¥31,000', '¥279,000', '¥360,000'], a: 2,
        why: '540 × 31 / 60 = 279 orders; 279 × ¥1,000 = ¥279,000.' },
      { q: 'What is the best permanent fix?', o: ['The CMS calls a signed webhook on publish that runs revalidatePath', 'Set revalidate = 1 on every page', 'Make the whole site dynamic', 'Ask editors to redeploy before each sale'], a: 0,
        why: 'Revalidating at the moment data changes is fast and cheap. A very short revalidate or full dynamic rendering costs a lot and still lags or overloads.' },
      { q: 'Which is a good postmortem action item?', o: ['Find out who set revalidate to 3600', 'Ban caching', 'Do nothing, it fixed itself', 'Add a check every 5 minutes that compares the page price with the API'], a: 3,
        why: 'Blameless postmortems fix the system: detection (a synthetic check), prevention (webhook) and response (a runbook).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>app/api/revalidate/route.ts</code>: a POST handler that compares the <code>x-revalidate-secret</code> header with <code>process.env.REVALIDATE_SECRET</code>, answers 401 when it does not match, and otherwise revalidates <code>/sale</code> and returns <code>{ revalidated: true }</code>.',
      hint: 'Read the header with request.headers.get. Never revalidate before the check.',
      solution: 'import { revalidatePath } from \'next/cache\';\n\nexport async function POST(request: Request) {\n  const secret = request.headers.get(\'x-revalidate-secret\');\n  if (!secret || secret !== process.env.REVALIDATE_SECRET) {\n    return new Response(\'unauthorized\', { status: 401 });\n  }\n  revalidatePath(\'/sale\');\n  return Response.json({ revalidated: true });\n}',
      lang: 'typescript'
    }
  },
  'nx-japan-site': {
    quiz: [
      { q: 'How does the site build both /ja and /en as static pages?', o: ['Two separate Next.js projects', 'generateStaticParams in app/[lang] returns ja and en', 'proxy.ts copies the pages', 'A [lang] Client Component'], a: 1,
        why: 'generateStaticParams lists the values of the dynamic segment, so both language trees are prerendered.' },
      { q: 'A product costs ¥1,800 before 10% consumption tax. How is it usually displayed to consumers in Japan?', o: ['1,800円 + tax', '¥1,800', '1,980円（税込）', '1,980.00円'], a: 2,
        why: '1,800 × 1.1 = 1,980. Consumer prices are generally shown tax-included in Japan; check the official source for details.' },
      { q: 'Why set html lang="ja" on the Japanese pages?', o: ['Screen readers, fonts and line breaking use it to treat the text as Japanese', 'Next.js refuses to build without it', 'It translates the page automatically', 'It makes the page load faster'], a: 0,
        why: 'The language tag tells browsers and assistive technology how to handle the text.' },
      { q: 'What does new Intl.DateTimeFormat(\'ja-JP\', { dateStyle: \'medium\' }).format(new Date(2026, 11, 25)) return?', o: ['12/25/2026', 'Dec 25, 2026', '25.12.2026', '2026/12/25'], a: 3,
        why: 'The Japanese locale uses year/month/day. Months in new Date() start at 0, so 11 means December.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a function <code>priceLabel(yen: number, lang: \'ja\' | \'en\')</code> that adds 10% tax, rounds to whole yen and returns <code>"1,980円（税込）"</code> for ja and <code>"¥1,980 (tax incl.)"</code> for en when called with 1800.',
      hint: 'Compute the tax-included amount once, format the number with Intl.NumberFormat, then choose the wording.',
      solution: 'const TAX = 0.1;\n\nfunction priceLabel(yen: number, lang: \'ja\' | \'en\'): string {\n  const total = Math.round(yen * (1 + TAX));\n  const n = new Intl.NumberFormat(\'ja-JP\').format(total);\n  return lang === \'ja\' ? `${n}円（税込）` : `¥${n} (tax incl.)`;\n}\n\nconsole.log(priceLabel(1800, \'ja\'));  // 1,980円（税込）\nconsole.log(priceLabel(1800, \'en\'));  // ¥1,980 (tax incl.)',
      lang: 'typescript'
    }
  }
});
