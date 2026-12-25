/* Web Performance track: "Check yourself" quizzes and "Try it" tasks for the Intermediate (mid) lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lcp-breakdown': {
    quiz: [
      { q: 'LCP の内訳は TTFB 600、ロード遅延 1400、ロード時間 900、レンダー遅延 300 ms です。最初に取り組むべき部分は？',
        o: ['TTFB', 'ロード時間', 'ロード遅延', 'レンダー遅延'], a: 2,
        why: 'ロード遅延は 3200 ms のうち 1400 ms で、最大の部分です。ファイルの圧縮（ロード時間）より、リクエストを早く始めるほうが効果があります。' },
      { q: 'レッスンで、ロード遅延がこれほど大きくなった原因は何ですか？',
        o: ['ヒーロー画像に loading="lazy" があり、レイアウトの後でしかリクエストされなかった', 'サーバーが遅かった', '画像が大きすぎた', 'CSS ファイルがなかった'], a: 0,
        why: '遅延画像は、ビューポートに近いとレイアウトで分かるまで待ちます。LCP 画像は遅延させず、見つけやすくしておくべきです。' },
      { q: '3 つの対策の後、内訳は 600 + 100 + 450 + 150 ms です。新しい LCP と評価は？',
        o: ['1600 ms、良好', '1300 ms、改善が必要', '1450 ms、良好', '1300 ms、良好'], a: 3,
        why: '600 + 100 + 450 + 150 = 1300 ms で、良好の上限 2500 ms を下回ります。' },
      { q: 'ヒーロー画像が CSS の <code>background-image</code> で指定されていて、ブラウザが見つけるのが遅れます。それに直接効く対策は？',
        o: ['loading="lazy" を付ける', 'その画像に <code>&lt;link rel="preload" as="image"&gt;</code> を付けるか、HTML の <code>&lt;img&gt;</code> を使う', 'CSS ファイルを大きくする', '画像を別のドメインに移す'], a: 1,
        why: 'プリロードスキャナーが見るのは HTML の中のリソースだけです。preload のヒントや本物の img タグがあれば、リクエストを早く始められます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> LCP の内訳をオブジェクトで受け取り、最大の部分の名前と、それが LCP に占める割合（%）を返す <code>biggestPart(parts)</code> を書いてください。レッスンの「before」の数値で試しましょう。',
      hint: '値を合計して全体を出し、<code>Object.entries</code> で最大の値を持つエントリーを探します。',
      solution: [
        'function biggestPart(parts) {',
        '  const total = Object.values(parts).reduce((s, v) => s + v, 0);',
        '  const [name, ms] = Object.entries(parts).sort((a, b) => b[1] - a[1])[0];',
        '  return { name, share: Math.round((ms / total) * 100) };',
        '}',
        'console.log(biggestPart({ ttfb: 600, loadDelay: 1400, loadTime: 900, renderDelay: 300 }));',
        "// { name: 'loadDelay', share: 44 }"
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'http-caching': {
    quiz: [
      { q: '<code>Cache-Control: no-cache</code> はどういう意味ですか？',
        o: ['レスポンスを決して保存しない', '保存するが、使う前に毎回サーバーに確認する', '1 年間保存する', 'CDN だけが保存してよい'], a: 1,
        why: 'no-cache は保存を許しますが、再検証が必要です。「決して保存しない」は <code>no-store</code> です。' },
      { q: '<code>app.3f9a1c.js</code> に 1 年の max-age を付けても安全なのはなぜですか？',
        o: ['ブラウザは JavaScript の max-age を無視するから', 'どうせ CDN が 1 時間ごとに更新するから', '名前にコンテンツハッシュがあり、新しい版は新しい URL になるから', 'JavaScript ファイルは決して変わらないから'], a: 2,
        why: '内容が変わればハッシュも URL も変わります。古いコピーはキャッシュに残りますが、二度とリクエストされないだけです。' },
      { q: 'ブラウザが <code>If-None-Match: "v42"</code> を送り、ページは変わっていません。何が返りますか？',
        o: ['本文なしの 304 Not Modified', 'ページ全体付きの 200 OK', '404 Not Found', '500 Internal Server Error'], a: 0,
        why: 'ETag が一致すれば、キャッシュのコピーはまだ最新です。サーバーはヘッダーだけを送ります。' },
      { q: '100 件のリクエストのうち、エッジが 92 件に応答しました。オリジンに届いたのは何件ですか？',
        o: ['92', '0', '100', '8'], a: 3,
        why: 'ヒット率は 92% なので、100 − 92 = 8 件がミスになり、オリジンへ行きました。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> Node サーバー用に <code>cacheHeader(path)</code> を書いてください。<code>/assets/app.3f9a1c.js</code> のようなハッシュ付きファイルは 1 年の immutable キャッシュ、HTML ページは <code>no-cache</code>、<code>/account</code> のページは <code>no-store</code> にします。',
      hint: 'まず個人向けのパスを確認し、次に拡張子の前の 16 進数のハッシュを正規表現で調べます。',
      solution: [
        'function cacheHeader(path) {',
        "  if (path.startsWith('/account')) return 'no-store';",
        '  if (/\\.[0-9a-f]{6,}\\.(js|css|woff2|avif)$/.test(path)) {',
        "    return 'public, max-age=31536000, immutable';",
        '  }',
        "  return 'no-cache';",
        '}',
        "console.log(cacheHeader('/assets/app.3f9a1c.js'));  // public, max-age=31536000, immutable"
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'inp-long-tasks': {
    quiz: [
      { q: 'タスクが 0 から 280 ms まで実行中のとき、ユーザーが 100 ms にタップします。入力遅延は？',
        o: ['100 ms', '180 ms', '280 ms', '50 ms'], a: 1,
        why: 'タップは実行中のタスクが終わるまで待たなければなりません: 280 − 100 = 180 ms。' },
      { q: 'INP で操作の遅延を構成する 3 つの部分はどれですか？',
        o: ['DNS、TCP、TLS', 'TTFB、FCP、LCP', '入力遅延、処理時間、表示遅延', 'ダウンロード、パース、実行'], a: 2,
        why: 'INP は入力から次のフレームが描画されるまでを測ります。待ち時間、ハンドラーの実行、そしてスタイル・レイアウト・ペイントです。' },
      { q: 'クリックハンドラーの中の <code>await scheduler.yield()</code> は何をしますか？',
        o: ['ブラウザに描画と入力処理の機会を与え、その後タスクを続ける', 'ハンドラーの残りを取り消す', 'コードを Web Worker に移す', 'ちょうど 1 秒待つ'], a: 0,
        why: 'yield すると処理が分割されます。スピナーはすぐ描画され、残りは少し後に新しいタスクで続きます。' },
      { q: '120 ms 実行されるタスクがあります。TBT で「ブロック時間」として数えるのはどれだけですか？',
        o: ['120 ms', '50 ms', '0 ms', '70 ms'], a: 3,
        why: '数えるのは 50 ms を超えた部分だけです: 120 − 50 = 70 ms。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>processAll(items, work)</code> は 5,000 件のアイテムに <code>work(item)</code> を 1 つのロングタスクで実行します。<code>scheduler.yield()</code> があればそれを、なければ <code>setTimeout</code> の代替を使い、約 40 ms ごとにブラウザに yield するよう書き直してください。',
      hint: '<code>performance.now()</code> で締め切りを持ちます。それを過ぎたら yield を await し、新しい締め切りを設定します。',
      solution: [
        'const yieldNow = () => (globalThis.scheduler?.yield ? scheduler.yield()',
        '  : new Promise((r) => setTimeout(r, 0)));',
        'async function processAll(items, work) {',
        '  let deadline = performance.now() + 40;',
        '  for (const item of items) {',
        '    work(item);',
        '    if (performance.now() > deadline) {',
        '      await yieldNow();',
        '      deadline = performance.now() + 40;',
        '    }',
        '  }',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
