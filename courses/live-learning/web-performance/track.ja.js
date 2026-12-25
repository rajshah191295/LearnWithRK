/* Web Performance track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world.
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Core Web Vitals（実際の訪問の p75）',
      rows: [
        ['LCP', 'Largest Contentful Paint: メインのコンテンツの表示。良好 ≤ 2.5 s、不良 > 4 s'],
        ['INP', 'Interaction to Next Paint: タップ・クリック・キーへの反応。良好 ≤ 200 ms、不良 > 500 ms（2024 年 3 月に FID と交代）'],
        ['CLS', 'Cumulative Layout Shift: 予想外の動き。最悪のセッションウィンドウ。良好 ≤ 0.1、不良 > 0.25'],
        ['p75', '訪問を並べ、75% がそれ以下になる値を取る。モバイルとデスクトップは別々に判定'],
        ['合格', 'p75 で 3 つとも良好なときだけページは合格']
      ]
    },
    {
      h: '読み込み',
      rows: [
        ['TTFB', 'ナビゲーション開始から HTML の最初のバイトまで: DNS、接続、サーバー処理'],
        ['FCP', 'First Contentful Paint: 最初の文字や画像が画面に出る時点'],
        ['LCP の内訳', 'TTFB + ロード遅延 + ロード時間 + レンダー遅延。最大の部分から直す'],
        ['fetchpriority="high"', 'LCP 画像を早めに取得する。<code>loading="lazy"</code> は決して付けない'],
        ['preconnect / preload', '<code>preconnect</code> は接続を早めに開く。<code>preload</code> はブラウザが見つけるのが遅いファイルを取得する']
      ]
    },
    {
      h: 'レンダリングとメインスレッド',
      rows: [
        ['クリティカルパス', 'HTML → DOM、CSS → CSSOM → レンダーツリー → レイアウト → ペイント → コンポジット'],
        ['defer / async', '<code>defer</code>: 並行ダウンロード、パース後に順番どおり実行。<code>async</code>: 届いたら順不同で実行'],
        ['ロングタスク', '50 ms を超えるメインスレッドのタスク。実行中は入力が待たされる'],
        ['INP の内訳', '入力遅延 + 処理時間 + 表示遅延'],
        ['yield', '<code>await scheduler.yield()</code>（Chromium）または <code>setTimeout</code> の代替: まず描画し、後で終える']
      ]
    },
    {
      h: 'キャッシュと配信',
      rows: [
        ['ハッシュ付きファイル', '<code>Cache-Control: public, max-age=31536000, immutable</code>。新しいビルドは新しい URL になる'],
        ['HTML', '<code>no-cache</code> + <code>ETag</code>: 保存するが再検証する。変わっていなければ <code>304 Not Modified</code>'],
        ['no-store', '決して保存しない: 個人的なレスポンス用'],
        ['CDN', 'ユーザーの近くのエッジサーバー。ヒット率と、キャッシュキーに入るものを見張る'],
        ['stale-while-revalidate', '1 件のリクエストがバックグラウンドで更新する間、古いコピーを返す']
      ]
    },
    {
      h: 'バイト数: JavaScript、画像、フォント',
      rows: [
        ['JS のコスト', 'ダウンロードに加えて、メインスレッドでのパース・コンパイル・実行'],
        ['コード分割', '<code>import()</code> で、あまり使わないコードやファーストビューより下のコードを必要時に読み込む'],
        ['画像', '<code>srcset</code> + <code>sizes</code> で正しい幅、AVIF か WebP、<code>width</code>/<code>height</code> で場所を確保'],
        ['遅延読み込み', '<code>loading="lazy"</code> は最初の画面より下の画像だけに'],
        ['Web フォント', '大きな日本語フォントは <code>unicode-range</code> で分割、<code>font-display: swap</code>、代替フォントのメトリクスを合わせる']
      ]
    },
    {
      h: '計測',
      rows: [
        ['ラボとフィールド', 'ラボ（Lighthouse）は原因を見つけ、再現できる。フィールド（RUM、CrUX）はユーザーの体感を示す'],
        ['web-vitals', '<code>onLCP</code>、<code>onINP</code>、<code>onCLS</code> + <code>navigator.sendBeacon</code> で実際の訪問から集める'],
        ['CrUX', 'Chrome の公開フィールドデータ。28 日間のローリングウィンドウ'],
        ['TBT', 'Total Blocking Time: INP の代わりのラボ指標。読み込み中のロングタスクのうち 50 ms を超えた時間'],
        ['予算', 'PR ごとに確認する合意済みの上限。例: Lighthouse CI のアサーション']
      ]
    }
  ],
  project: {
    title: '小さなリアルユーザーモニタリングのキットを作る',
    intro: '自分のページ 1 つに小さな RUM の仕組みを作ります。実際の訪問から Core Web Vitals を集めて保存し、デバイスとページごとに p75 と合否を報告します。スターターは素の JavaScript で、サーバー部分はパッケージなしで Node 18 以降で動きます。',
    steps: [
      '<b>ページを選ぶ。</b> 自分のページ（またはそのローカルコピー）を使います。Lighthouse を 1 回実行し、LCP・TBT・CLS をラボの基準値として書き留めます。',
      '<b>集める。</b> スターターの <code>rum.js</code> をページに追加します。<code>PerformanceObserver</code> で LCP、レイアウトシフト、操作を監視し、ページが隠れたときにビーコンを 1 つ送ります。',
      '<b>保存する。</b> スターターのサーバーを動かします。各ビーコンを JSON 1 行として <code>beacons.jsonl</code> に追記します。',
      '<b>訪問を作る。</b> スマートフォンとノート PC でページを開き、DevTools のネットワーク制限あり・なしの両方で試します。ビーコンは 20 件以上を目指します。',
      '<b>報告する。</b> ファイルを読み、デバイス別・ページ別に LCP・INP・CLS の最近順位法の p75 を、良好・改善が必要・不良の評価付きで表示する <code>report.js</code> を書きます。',
      '<b>原因を見つける。</b> 最も悪い指標について、DevTools のパフォーマンスパネルで LCP の内訳、ロングタスク、レイアウトシフトの範囲を見ます。原因を 1 文で書き留めます。',
      '<b>直して比べる。</b> トラックの対策を 1 つ適用します（fetchpriority、defer、width/height、yield、キャッシュ）。新しい訪問を集め、前後の p75 を比べます。'
    ],
    starter: [
      '// rum.js · add to the page with <script src="/rum.js" defer></script>',
      'const data = { page: location.pathname, device: innerWidth <= 600 ? "mobile" : "desktop" };',
      'new PerformanceObserver((l) => { data.lcp = l.getEntries().at(-1).startTime; })',
      '  .observe({ type: "largest-contentful-paint", buffered: true });',
      'let win = 0, first = 0, last = 0; data.cls = 0;',
      'new PerformanceObserver((l) => {',
      '  for (const s of l.getEntries()) {',
      '    if (s.hadRecentInput) continue;',
      '    if (s.startTime - last > 1000 || s.startTime - first > 5000) { win = 0; first = s.startTime; }',
      '    win += s.value; last = s.startTime; data.cls = Math.max(data.cls, win);',
      '  }',
      '}).observe({ type: "layout-shift", buffered: true });',
      '// rough INP: the slowest interaction seen (the web-vitals library is more exact)',
      'data.inp = 0;',
      'new PerformanceObserver((l) => {',
      '  for (const e of l.getEntries()) if (e.interactionId) data.inp = Math.max(data.inp, e.duration);',
      '}).observe({ type: "event", durationThreshold: 16, buffered: true });',
      'addEventListener("visibilitychange", () => {',
      '  if (document.visibilityState === "hidden") navigator.sendBeacon("/rum", JSON.stringify(data));',
      '}, { once: true });',
      '',
      '// server.js · node server.js, then open http://localhost:8080/',
      '// const http = require("http"), fs = require("fs");',
      '// http.createServer((req, res) => {',
      '//   if (req.method === "POST" && req.url === "/rum") {',
      '//     let body = ""; req.on("data", (c) => (body += c));',
      '//     req.on("end", () => { fs.appendFileSync("beacons.jsonl", body + "\\n"); res.end(); });',
      '//   } else { /* serve your page and rum.js here */ res.end(); }',
      '// }).listen(8080);'
    ].join('\n'),
    done: [
      '2 種類のデバイスからのビーコンが 20 件以上 beacons.jsonl に保存されている',
      'report.js がデバイス別・ページ別に p75 の LCP・INP・CLS を評価付きで表示する',
      '最も悪い指標の原因が、当て推量ではなく DevTools のトレースに基づいて書かれている',
      '対策を 1 つ適用し、前後の p75 を比べている',
      'ラボの基準値とフィールドの数値を並べて書き、違う理由を 1 文で説明している'
    ],
    stretch: [
      '簡易的なオブザーバーを web-vitals ライブラリとそのアトリビューション版に置き換え、LCP 要素と最も遅い操作の対象を保存する。',
      'LCP・TBT・CLS・スクリプトサイズの予算を持つ Lighthouse CI の設定を追加し、コミットごとに実行する。',
      'beacons.jsonl から p75 の日ごとの推移グラフを描き、修正した日に印を付ける。'
    ]
  }
};
