/* Web Performance track: "Check yourself" quizzes and "Try it" tasks for the Foundations (core) lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'click-to-pixels': {
    quiz: [
      { q: 'レッスンでは <code>requestStart</code> が 182 ms、<code>responseStart</code> が 480 ms です。TTFB は？',
        o: ['298 ms', '480 ms', '620 ms', '182 ms'], a: 1,
        why: 'TTFB はナビゲーション開始（0）から <code>responseStart</code> までなので 480 ms です。298 ms はそのうちサーバー待ちの部分だけです。' },
      { q: 'ページのピクセルが 1 つでも表示される前に、終わっていなければならない段階はどれですか？',
        o: ['load イベントだけ', '画像のダウンロードだけ', 'DNS、接続、サーバー待ち、そして少なくとも HTML の先頭', '何もない。ブラウザはまずキャッシュのコピーを描画する'], a: 2,
        why: 'ブラウザは受け取っていないコンテンツを描画できません。ネットワークとサーバーの段階が先に来るので、それが最も早い描画の時点を決めます。' },
      { q: '<code>load</code> イベントが、ユーザーの体感の指標として不十分なのはなぜですか？',
        o: ['すべての画像を待つので、メインのコンテンツが見えてからずっと後に発生することがある', 'HTML が届く前に発生する', 'Chrome でしか動かない', 'サーバーの時間しか測らない'], a: 0,
        why: 'レッスンでは LCP が 1900 ms、load は 2400 ms でした。ユーザーは最後の画像が終わる時点ではなく、コンテンツが描画される時点で判断します。' },
      { q: 'ページが新しいサードパーティのオリジンからフォントを読み込みます。フォントのダウンロード前に、どんな追加コストがかかりますか？',
        o: ['何もない。フォントは必ずキャッシュされている', 'HTML ファイルが大きくなるだけ', 'HTML の 2 回目の TTFB', 'そのオリジン用の DNS 名前解決、TCP 接続、TLS ハンドシェイク'], a: 3,
        why: '新しいオリジンにはそれぞれ接続の準備が必要です。<code>preconnect</code> や自前のホスティングで、そのコストをなくしたり隠したりできます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> コンソールに貼り付けると、今のページの DNS、接続（TCP + TLS）、TTFB、HTML のダウンロード時間を整数の ms で表示するコードを書いてください。',
      hint: '<code>performance.getEntriesByType(\'navigation\')[0]</code> でナビゲーションのエントリーを取り、タイムスタンプの組を引き算します。',
      solution: [
        "const [n] = performance.getEntriesByType('navigation');",
        'const r = Math.round;',
        'console.table({',
        '  dns: r(n.domainLookupEnd - n.domainLookupStart),',
        '  connect: r(n.connectEnd - n.connectStart),',
        '  ttfb: r(n.responseStart),',
        '  download: r(n.responseEnd - n.responseStart),',
        '});'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'core-web-vitals': {
    quiz: [
      { q: 'Komorebi Travel の p75 は LCP 3.1 s、INP 160 ms、CLS 0.31 です。このページは Core Web Vitals に合格しますか？',
        o: ['はい、INP が良好だから', 'いいえ、LCP は改善が必要で CLS は不良だから', 'はい、3 つのうち 2 つで十分だから', 'いいえ、INP が遅すぎるという理由だけで'], a: 1,
        why: 'ページが合格するのは p75 で 3 つとも良好なときだけです。LCP（3.1 s）は 2.5 s と 4 s の間、CLS（0.31）は 0.25 を超えています。' },
      { q: '8 回の訪問の LCP は 1.3、1.7、2.0、2.4、2.8、3.1、3.6、5.2 s です。p75（最近順位法）は？',
        o: ['2.8 s', '2.6 s', '3.1 s', '3.6 s'], a: 2,
        why: '8 の 75% は 6 なので、並べた順で 6 番目の値を取ります: 3.1 s。8 回中 6 回がそれ以下です。' },
      { q: '2024 年 3 月に First Input Delay（FID）に代わって Core Web Vital になった指標は？',
        o: ['Interaction to Next Paint（INP）', 'Total Blocking Time（TBT）', 'Time to First Byte（TTFB）', 'First Contentful Paint（FCP）'], a: 0,
        why: 'INP は最初の操作の入力遅延だけでなく、訪問中の操作について次の描画までの遅延全体を見ます。' },
      { q: 'Core Web Vitals を平均ではなく 75 パーセンタイルで判定するのはなぜですか？',
        o: ['平均は計算が難しいから', 'p75 のほうが必ず低く、合格しやすいから', 'ブラウザは p75 しか報告しないから', '平均では遅い訪問の大きなグループが隠れることがある。p75 はほとんどのユーザーをカバーする'], a: 3,
        why: 'p75 は訪問の 4 回に 3 回がその体験かそれより良かったことを意味します。遅い端末を多く含みつつ、まれな極端な値には左右されません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> LCP（ms）、INP（ms）、CLS について <code>"good"</code>、<code>"needs-improvement"</code>、<code>"poor"</code> を返す <code>rate(metric, value)</code> と、3 つとも good のときだけ true になる <code>passes(p75)</code> を書いてください。',
      hint: '指標ごとの good と poor の境界を 1 つのオブジェクトにまとめます。「good」は 1 つ目の境界以下、「poor」は 2 つ目の境界より上です。',
      solution: [
        'const LIMITS = { LCP: [2500, 4000], INP: [200, 500], CLS: [0.1, 0.25] };',
        'function rate(m, v) {',
        '  const [good, poor] = LIMITS[m];',
        "  return v <= good ? 'good' : v <= poor ? 'needs-improvement' : 'poor';",
        '}',
        'function passes(p75) {',
        "  return ['LCP', 'INP', 'CLS'].every((m) => rate(m, p75[m]) === 'good');",
        '}',
        'console.log(passes({ LCP: 3100, INP: 160, CLS: 0.31 }));  // false'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'rendering-path': {
    quiz: [
      { q: '<code>&lt;head&gt;</code> 内のスタイルシートが最初の描画を遅らせるのはなぜですか？',
        o: ['CSS は画像の後にダウンロードされるから', 'ブラウザは CSSOM がないと描画しないので、CSS はレンダリングをブロックするから', 'CSS はスクリプトのように HTML パーサーを止めるから', 'スタイルシートは必ず最後に読み込まれるから'], a: 1,
        why: 'スタイルなしで描画すると、スタイルのない内容が表示されてからずれてしまいます。ブラウザは最初の描画の前に CSSOM を待ちます。' },
      { q: 'レッスンでは、ブロックする <code>analytics.js</code> のせいで DOM の準備完了が 280 ms から 500 ms になりました。<code>defer</code> で何が変わりますか？',
        o: ['スクリプトが実行されなくなる', 'スクリプトが HTML のパースより前に実行される', 'スクリプトは並行してダウンロードされ、パースの後に順番どおり実行される', 'スクリプトは届いたらすぐ、順不同で実行される'], a: 2,
        why: 'defer はパーサーを止めず、パース完了後に文書の順番どおりスクリプトを実行します。「届いたらすぐ、順不同」は async の説明です。' },
      { q: '正しい順番はどれですか？',
        o: ['DOM + CSSOM → レンダーツリー → レイアウト → ペイント → コンポジット', 'レイアウト → DOM → ペイント → CSSOM', 'ペイント → レイアウト → レンダーツリー', 'CSSOM → ペイント → DOM → レイアウト'], a: 0,
        why: 'ブラウザは DOM と CSSOM をレンダーツリーにまとめ、形を計算し（レイアウト）、ピクセルを塗り（ペイント）、レイヤーを合成します。' },
      { q: '2 つのスクリプトを順番に実行する必要があります: <code>lib.js</code>、次にそれを使う <code>app.js</code>。どちらもパースをブロックしてはいけません。何を使いますか？',
        o: ['両方に async', 'どちらにも属性なし', 'lib.js に async、app.js に defer', '両方に defer'], a: 3,
        why: 'defer は文書の順番を守ります。async のスクリプトは順不同で実行されるので、app.js が lib.js より先に動くかもしれません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> ページの head に <code>&lt;script src="/vendor.js"&gt;</code>、<code>&lt;script src="/app.js"&gt;</code>（vendor.js が必要）、<code>&lt;script src="/chat-widget.js"&gt;</code>（独立）があります。どれもパーサーをブロックせず、大事な順番が守られるように 3 つのタグを書き直してください。',
      hint: '互いに依存する 2 つには 1 つの属性を、独立したウィジェットには別の属性を使います。',
      solution: [
        '<script src="/vendor.js" defer></script>',
        '<script src="/app.js" defer></script>       <!-- runs after vendor.js -->',
        '<script src="/chat-widget.js" async></script> <!-- order does not matter -->'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
