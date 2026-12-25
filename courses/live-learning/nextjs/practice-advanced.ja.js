/* Next.js track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (shell 50 ms, product 150, recommendations 600, reviews 900; 24,000 s vs 2,304 s). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'nx-streaming': {
    quiz: [
      { q: '商品データに 150 ms、おすすめに 600 ms、レビューに 900 ms かかります。ストリーミングなしだと、最初の表示はいつ？', o: ['50 ms', '150 ms', '600 ms', '900 ms'], a: 3,
        why: 'ブロッキングのページはいちばん遅い部分を待つので、900 ms まで何も表示されません。' },
      { q: 'Reviews を &lt;Suspense fallback={...}&gt; で囲むと何が変わる？', o: ['ページの残りを先に送れて、レビューは準備でき次第ストリーミングされる', 'レビューの読み込みが速くなる', 'レビューがキャッシュされる', 'レビューがサーバーではなくブラウザで描画される'], a: 0,
        why: 'Suspense は境界の印です。Next.js はフォールバックとページの残りを送り、あとからレビューの HTML を同じレスポンスでストリーミングします。' },
      { q: 'loading.tsx とは？', o: ['画像を先読みするファイル', 'クリックのたびにスピナーを出す Client Component', 'そのルートセグメントのページを囲む自動の Suspense 境界', 'ストリーミングの設定ファイル'], a: 2,
        why: 'Next.js はセグメントのページを、loading.tsx をフォールバックにした Suspense で包みます。ページがデータを待つ間、すぐに表示されます。' },
      { q: '404 をストリーミング部分の前に決めるのはなぜ？', o: ['404 ページではストリーミングが無効になる', 'ステータスコードは最初のチャンクで送られるので、すでに 200 になっている', 'notFound() は Client Component でしか使えない', '検索エンジンはストリーミングされた内容を無視する'], a: 1,
        why: 'レスポンスが始まると、ステータスは変えられません。ステータスを変えるチェックは、ストリーミング前に動くコードで行います。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b>ダッシュボードページが先頭で <code>getSales()</code>（200 ms）と <code>getForecast()</code>（1,500 ms）を await しているため、1.5 秒間何も表示されません。売上グラフがすぐ表示され、予測はスケルトン付きでストリーミングされるように書き直してください。',
      hint: '遅い await を専用の async コンポーネントに移し、Suspense で囲みます。',
      solution: 'import { Suspense } from \'react\';\n\nasync function Forecast() {\n  const f = await getForecast();      // 1,500 ms, now off the critical path\n  return <ForecastChart data={f} />;\n}\n\nexport default async function Dashboard() {\n  const sales = await getSales();     // 200 ms\n  return (\n    <>\n      <SalesChart data={sales} />\n      <Suspense fallback={<ChartSkeleton />}>\n        <Forecast />\n      </Suspense>\n    </>\n  );\n}',
      lang: 'typescript'
    }
  },
  'nx-route-handlers': {
    quiz: [
      { q: 'GET /api/stock のエンドポイントを作るファイルは？', o: ['app/api/stock/page.tsx', 'GET を export する app/api/stock/route.ts', 'pages/api/stock/layout.ts', 'GET を export する proxy.ts'], a: 1,
        why: 'route.ts は HTTP メソッド名の関数を export します。page.tsx だとページを描画してしまいます。' },
      { q: 'proxy が NextResponse.redirect(new URL(\'/login\', request.url)) を返すとどうなる？', o: ['ダッシュボードが警告付きで表示される', 'リクエストが 500 で止まる', 'ブラウザは 307 リダイレクトを受け取り、ダッシュボードのコードは動かない', 'ダッシュボードの中にログインページが表示される'], a: 2,
        why: 'proxy はルートより前に動きます。リダイレクトを返すとそこでリクエストは終わります。デフォルトのステータスは 307 です。' },
      { q: 'Webhook のルートが署名を確認するのはなぜ？', o: ['本物の CMS だけが再検証を起こせるようにするため', 'リクエストを圧縮するため', 'Route Handler の必須要件だから', 'レスポンスを速くするため'], a: 0,
        why: 'URL は公開されています。署名（共有シークレット）がなければ、誰でも呼び出して処理や変更を起こせます。' },
      { q: '自分の Server Component で在庫数が必要です。いちばんシンプルで正しい方法は？', o: ['Server Component から fetch(\'/api/stock\')', '呼び出しを proxy.ts に移す', 'useEffect を使う Client Component にする', 'getStock() を直接呼ぶ'], a: 3,
        why: 'Server Component はすでにサーバーで動いています。自分の Route Handler を呼ぶと HTTP の往復が増えるだけです。Route Handler はほかのクライアント向けです。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b><code>app/api/points/route.ts</code> に GET ハンドラーを書いてください。URL から <code>?member=</code> を読み、なければ JSON のエラーで 400 を返し、あれば <code>getPoints(member)</code> を使って <code>{ member, points }</code> を返します。',
      hint: 'new URL(request.url).searchParams と、status オプション付きの Response.json を使います。',
      solution: 'export async function GET(request: Request) {\n  const member = new URL(request.url).searchParams.get(\'member\');\n  if (!member) {\n    return Response.json({ error: \'member required\' }, { status: 400 });\n  }\n  const points = await getPoints(member);\n  return Response.json({ member, points });\n}',
      lang: 'typescript'
    }
  },
  'nx-rendering-choice': {
    quiz: [
      { q: '検索結果は URL の ?q= で変わります。合うレンダリングは？', o: ['静的', '600 秒ごとに再検証', 'generateStaticParams 付きの静的', '動的'], a: 3,
        why: 'クエリごとに HTML が違い、ページがリクエストを読むので、リクエストごとに描画します。' },
      { q: 'app/blog/[slug]/page.tsx の generateStaticParams は何をする？', o: ['ビルド時に静的ページとして作るスラッグを列挙する', '実行時にスラッグを検証する', 'ページを動的にする', 'サイトマップを自動で作る'], a: 0,
        why: '全記事の params を返すので、Next.js はすべてを事前レンダリングできます。' },
      { q: '商品ページは 1 日 30 万ビューで、描画に 80 ms かかります。完全に動的だと 1 日のレンダリング時間は？', o: ['2,304 s', '24,000 s', '80,000 s', '3,750 s'], a: 1,
        why: '300,000 × 80 ms = 24,000,000 ms = 24,000 s.' },
      { q: '600 秒の再検証で商品ページが 200 あるとき、レンダリング時間が 1 日最大 2,304 秒になるのはなぜ？', o: ['各ページは 1 日最大 144 回作り直される：200 × 144 × 80 ms', '600 秒は 10 分だから', '静的ページは 0 ms だから', '訪問者が 2,304 人しかいないから'], a: 0,
        why: '86,400 秒 ÷ 600 秒 = 1 ページあたり最大 144 回。200 × 144 = 28,800 回。× 80 ms = 2,304 秒。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b><code>\'static\'</code>、<code>\'dynamic\'</code>、<code>\'revalidate N\'</code> のいずれかを返す型付きの関数 <code>choose(p)</code> を書き、About ページ、5 分古くてもよいニュース一覧、注文履歴ページの 3 つに使ってください。',
      hint: '個人用やリクエストに依存するページはまず動的。次に「変わらない」なら静的、それ以外は再検証。',
      solution: 'type PageNeeds = { sameForEveryone: boolean; maxAgeSec: number | null; readsRequest: boolean };\n\nfunction choose(p: PageNeeds): string {\n  if (p.readsRequest || !p.sameForEveryone) return \'dynamic\';\n  if (p.maxAgeSec === null) return \'static\';\n  return `revalidate ${p.maxAgeSec}`;\n}\n\nconsole.log(choose({ sameForEveryone: true, maxAgeSec: null, readsRequest: false })); // static\nconsole.log(choose({ sameForEveryone: true, maxAgeSec: 300, readsRequest: false }));  // revalidate 300\nconsole.log(choose({ sameForEveryone: false, maxAgeSec: 0, readsRequest: true }));    // dynamic',
      lang: 'typescript'
    }
  }
});
