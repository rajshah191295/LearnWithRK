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
      h: 'ルーティングのファイル（app/）',
      rows: [
        ['page.tsx', 'フォルダを公開 URL にする'],
        ['layout.tsx', 'その下のページを包む。遷移してもマウントされたまま'],
        ['[slug] · [...slug]', '動的セグメント · キャッチオールセグメント（値は await params で）'],
        ['(group) · _private', 'URL を変えずにファイルを整理 · ルートにならない'],
        ['loading.tsx · error.tsx · not-found.tsx', 'Suspense のフォールバック · エラー境界（クライアント） · 404 の UI'],
        ['route.ts', 'HTTP エンドポイント：GET、POST、… を export'],
        ['&lt;Link href="/x"&gt;', '先読み付きのクライアント側遷移']
      ]
    },
    {
      h: 'サーバーとクライアント',
      rows: [
        ['Server Component', 'デフォルト：サーバーで動き、async にでき、コンポーネントの JS を送らない'],
        ["'use client'", 'ファイルの先頭に：そのファイルと import 先がブラウザでも動く'],
        ['クライアントへの props', 'プレーンなデータのみ：文字列、数値、配列、プレーンなオブジェクト'],
        ['NEXT_PUBLIC_*', 'ブラウザのコードから見える唯一の環境変数'],
        ["'use server'", 'Server Action の印：フォームから呼べるサーバー関数']
      ]
    },
    {
      h: 'データとキャッシュ',
      rows: [
        ['await Promise.all([...])', '独立したリクエストを同時に始める'],
        ['React の cache(fn)', '何個のコンポーネントが呼んでも、1 回のレンダリングで 1 回だけ'],
        ["fetch(url, { cache: 'force-cache' })", 'この fetch をキャッシュする（Next.js 15 以降はデフォルトではない）'],
        ['fetch(url, { next: { revalidate: 60 } })', 'キャッシュし、60 秒後にバックグラウンドで作り直す'],
        ['export const revalidate = 60', 'ルートセグメント全体に同じ設定'],
        ['revalidatePath(p) · revalidateTag(t)', '変更の直後にキャッシュを古いものとして扱う'],
        ['cookies() · headers()', 'async。読むとルートが動的になる']
      ]
    },
    {
      h: 'レンダリングの選択肢',
      rows: [
        ['静的', '全員に同じで、めったに変わらない：マーケティング、ドキュメント、ブログ'],
        ['N 秒ごとに再検証', '全員に同じで、ときどき変わる：商品、ランキング'],
        ['動的', 'リクエストごと・ユーザーごと：検索、アカウント、カート'],
        ['Suspense', '遅い部分をストリーミングし、残りを先に表示'],
        ['generateStaticParams', '動的セグメントの全値をビルド時に事前レンダリング']
      ]
    },
    {
      h: 'ビルドとデプロイ',
      rows: [
        ['next dev · next build · next start', '開発 · 本番ビルド · ビルド済みサーバーの起動'],
        ['○ · ● · ƒ', '静的 · generateStaticParams による静的 · 動的（サーバーが必要）'],
        ["output: 'export'", 'out/ に静的ファイル（Action、ISR、proxy、画像最適化なし）'],
        ["output: 'standalone'", 'Docker 用の最小 Node サーバー。public/ と .next/static をコピー'],
        ['basePath', 'URL の接頭辞。例：GitHub Pages のプロジェクトサイト'],
        ['proxy.ts', '一致したルートの前に動く（Next.js 16 より前は middleware.ts）']
      ]
    }
  ],
  project: {
    title: 'Kumo Books：バイリンガル対応の小さなショップ',
    intro: 'App Router で 3 ページの本のショップを作ります：一覧、詳細ページ、レビューフォーム。Server Component と Client Component、Server Action、キャッシュ、ストリーミングを使い、それぞれの選択をビルド出力で確認します。',
    steps: [
      '<b>アプリを作る。</b>TypeScript と App Router で create-next-app を実行し、スターターの lib/books.ts を追加します。',
      '<b>一覧ページ。</b>app/page.tsx の Server Component で getBooks() を await し、各タイトルを Link で /books/&lt;id&gt; につなぎます。',
      '<b>詳細ページ。</b>app/books/[id]/page.tsx を追加します。params を await して getBook を呼び、本がなければ notFound() を呼びます。',
      '<b>クライアントの島。</b>useState を使う「カートに追加」の Client Component を書き、在庫 0 のときは無効にします。ページ自体は Server Component のままにします。',
      '<b>Server Action。</b>レビューフォームを追加します。Action はサーバーで本文（1〜200 文字）を検証し、メモリに保存して、本のページに revalidatePath を呼びます。',
      '<b>キャッシュとストリーミング。</b>一覧を 300 秒ごとに再検証し、generateStaticParams で全書籍ページを作り、遅いレビューのコンポーネントをスケルトン付きの Suspense で囲みます。',
      '<b>ビルドを確認する。</b>next build を実行し、各ルートの横の ○、●、ƒ の意味を短い README で説明します。'
    ],
    starter: TNEXTJS_STARTER.code,
    lang: 'typescript',
    done: [
      '一覧と詳細ページが動き、/books/unknown で 404 ページが表示される。',
      '\'use client\' があるのはカートボタンのファイルだけ。',
      '空のレビューの送信は、HTML フォームだけでなく Server Action でも拒否される。',
      '送信後、サーバーを再起動しなくても新しいレビューが本のページに表示される。',
      'next build で書籍ページが ● と表示され、README ですべてのルートの印を説明している。'
    ],
    stretch: [
      'ja と en の辞書と税込価格（1,800 → 1,980円（税込））を持つ app/[lang] セグメントを追加する。',
      '架空の CMS が価格変更を公開したときに一覧を再検証する、署名付き Webhook のルートを追加する。',
      '読み取り専用の部分を、正しい basePath で GitHub Pages に静的エクスポートする。'
    ]
  }
};
