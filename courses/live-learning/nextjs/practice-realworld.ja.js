/* Next.js track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (31 min, 279 orders, ¥279,000; ¥1,800 + 10% = 1,980円). Companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'nx-deploy': {
    quiz: [
      { q: 'next build に ○ と ● のルートしかありません。どのホスティングで配信できる？', o: ['Node サーバーのみ', 'マネージドプラットフォームのみ', '任意のファイルホストでの静的エクスポート、またはほかのどれでも', 'データベースを追加するまでどれも無理'], a: 2,
        why: '○ と ● のルートはファイルとして事前レンダリングされるので、output: \'export\' が使えます。サーバーでも動きますが、必要ありません。' },
      { q: 'output: \'export\' で使えない機能は？', o: ['Client Components', 'Server Actions', 'CSS モジュール', 'Link による遷移'], a: 1,
        why: 'Server Action はリクエスト時にサーバーが必要です。クライアント側の機能は静的エクスポートでも動きます。' },
      { q: 'サイトを https://kumo.github.io/kumo-site/ で公開します。リンクやアセットを正しく動かす next.config のオプションは？', o: ['basePath: \'/kumo-site\'', "output: 'standalone'", 'trailingSlash: false', 'images.remotePatterns'], a: 0,
        why: 'アプリがドメインのルートにないとき、basePath がルートとアセットに接頭辞を付けます。' },
      { q: '予約アプリは 3 つの Node インスタンスで動いています。再検証後、ユーザーに古いページが見えることがあります。考えられる対策は？', o: ['静的エクスポートに切り替える', 'revalidate を削除する', 'CPU を 1 つだけ使う', '共有の cacheHandler を設定し、全インスタンスで同じキャッシュを使う'], a: 3,
        why: 'デフォルトでは各インスタンスが自分のキャッシュを持つので、1 つで再検証してもほかには届きません。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b>Kumo Travel は、ドキュメントサイト（全ページ静的、GitHub Pages の <code>/docs-site</code> で配信）と予約アプリ（Server Action、ログインあり）をデプロイしたいと考えています。2 つの <code>next.config.ts</code> のオブジェクトを書いてください。',
      hint: '一方は basePath と最適化なしの画像を付けた export、もう一方は standalone のサーバーを作ります。',
      solution: 'import type { NextConfig } from \'next\';\n\n// docs site → static files for GitHub Pages\nexport const docsConfig: NextConfig = {\n  output: \'export\',\n  basePath: \'/docs-site\',\n  images: { unoptimized: true },\n  trailingSlash: true,\n};\n\n// booking app → Node server in Docker\nexport const bookingConfig: NextConfig = {\n  output: \'standalone\',\n};',
      lang: 'typescript'
    }
  },
  'nx-stale-prices': {
    quiz: [
      { q: 'セールページは revalidate = 3600 で、09:40 にビルドされました。何もしなければ、最初の作り直しが許されるのはいつ？', o: ['10:00、セール開始時', '10:40。しかもその直後の最初の訪問者はまだ古いコピーを受け取る', '09:41', '次のデプロイまでずっと無理'], a: 1,
        why: '期間は 09:40 から 1 時間です。10:40 以降の次のリクエストは古いページを受け取りつつ、バックグラウンドの作り直しを起こします。' },
      { q: '1 時間 540 件の注文ペースで 31 分間、1 件あたり ¥1,000 高い価格が表示されました。返金の合計は？', o: ['¥540,000', '¥31,000', '¥279,000', '¥360,000'], a: 2,
        why: '540 × 31 / 60 = 279 件、279 × ¥1,000 = ¥279,000。' },
      { q: 'いちばん良い恒久対策は？', o: ['CMS が公開時に署名付き Webhook を呼び、revalidatePath を実行する', '全ページを revalidate = 1 にする', 'サイト全体を動的にする', 'セールの前に毎回編集者に再デプロイを頼む'], a: 0,
        why: 'データが変わる瞬間に再検証するのが速くて安上がりです。極端に短い revalidate や全面的な動的レンダリングはコストが高く、それでも遅れたり負荷が高くなったりします。' },
      { q: 'ポストモーテムのアクションとして良いものは？', o: ['revalidate を 3600 にした人を突き止める', 'キャッシュを禁止する', '何もしない。自然に直ったから', 'ページの価格と API の価格を 5 分ごとに比べるチェックを追加する'], a: 3,
        why: '非難しないポストモーテムはシステムを直します：検知（合成監視）、予防（Webhook）、対応（Runbook）。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b><code>app/api/revalidate/route.ts</code> を書いてください。POST ハンドラーで <code>x-revalidate-secret</code> ヘッダーを <code>process.env.REVALIDATE_SECRET</code> と比べ、一致しなければ 401 を返し、一致すれば <code>/sale</code> を再検証して <code>{ revalidated: true }</code> を返します。',
      hint: 'ヘッダーは request.headers.get で読みます。チェックの前に再検証しないこと。',
      solution: 'import { revalidatePath } from \'next/cache\';\n\nexport async function POST(request: Request) {\n  const secret = request.headers.get(\'x-revalidate-secret\');\n  if (!secret || secret !== process.env.REVALIDATE_SECRET) {\n    return new Response(\'unauthorized\', { status: 401 });\n  }\n  revalidatePath(\'/sale\');\n  return Response.json({ revalidated: true });\n}',
      lang: 'typescript'
    }
  },
  'nx-japan-site': {
    quiz: [
      { q: '/ja と /en の両方を静的ページとしてビルドする方法は？', o: ['2 つの別々の Next.js プロジェクト', 'app/[lang] の generateStaticParams が ja と en を返す', 'proxy.ts がページをコピーする', '[lang] の Client Component'], a: 1,
        why: 'generateStaticParams が動的セグメントの値を列挙するので、両方の言語のツリーが事前レンダリングされます。' },
      { q: '税抜 ¥1,800 の商品（消費税 10%）。日本では消費者向けに通常どう表示する？', o: ['1,800円＋税', '¥1,800', '1,980円（税込）', '1,980.00円'], a: 2,
        why: '1,800 × 1.1 = 1,980。日本では消費者向けの価格は一般に税込で表示します。詳細は公式の情報源で確認してください。' },
      { q: '日本語のページに html lang="ja" を付けるのはなぜ？', o: ['スクリーンリーダー、フォント、改行がそれを使って文章を日本語として扱うから', '付けないと Next.js がビルドを拒否するから', 'ページを自動で翻訳するから', 'ページの読み込みが速くなるから'], a: 0,
        why: '言語タグは、ブラウザや支援技術に文章の扱い方を伝えます。' },
      { q: 'new Intl.DateTimeFormat(\'ja-JP\', { dateStyle: \'medium\' }).format(new Date(2026, 11, 25)) は何を返す？', o: ['12/25/2026', 'Dec 25, 2026', '25.12.2026', '2026/12/25'], a: 3,
        why: '日本のロケールは年/月/日の順です。new Date() の月は 0 から始まるので、11 は 12 月です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b>10% の税を足して円未満を四捨五入し、1800 で呼ぶと ja では <code>"1,980円（税込）"</code>、en では <code>"¥1,980 (tax incl.)"</code> を返す関数 <code>priceLabel(yen: number, lang: \'ja\' | \'en\')</code> を書いてください。',
      hint: '税込金額を一度だけ計算し、Intl.NumberFormat で数値を整え、それから文言を選びます。',
      solution: 'const TAX = 0.1;\n\nfunction priceLabel(yen: number, lang: \'ja\' | \'en\'): string {\n  const total = Math.round(yen * (1 + TAX));\n  const n = new Intl.NumberFormat(\'ja-JP\').format(total);\n  return lang === \'ja\' ? `${n}円（税込）` : `¥${n} (tax incl.)`;\n}\n\nconsole.log(priceLabel(1800, \'ja\'));  // 1,980円（税込）\nconsole.log(priceLabel(1800, \'en\'));  // ¥1,980 (tax incl.)',
      lang: 'typescript'
    }
  }
});
