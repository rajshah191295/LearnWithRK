/* Web Performance track: "Check yourself" quizzes and "Try it" tasks for the Real world (pro) lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rum-pipeline': {
    quiz: [
      { q: 'ラボでは LCP 1.4 s ですが、モバイルのフィールドの p75 は 3.4 s です。最も可能性の高い理由は？',
        o: ['ラボのテストが壊れている', '実ユーザーのスマートフォンとネットワークがラボのマシンより遅い', 'フィールドデータはいつも間違っている', 'Android では LCP の測り方が違う'], a: 1,
        why: 'ラボは速い端末とネットワーク 1 つで動きます。フィールドデータは、実際の端末・ネットワーク・コンテンツの組み合わせをカバーします。' },
      { q: '指標を <code>navigator.sendBeacon</code> で送るのはなぜですか？',
        o: ['ほかのどのリクエストより速いから', 'データを暗号化するから', 'ページが閉じられている間もブラウザが送ってくれるから', 'CORS のルールを回避できるから'], a: 2,
        why: 'INP と CLS は、ユーザーが離れるときに確定することが多いです。ビーコンはページが隠れたり閉じられたりしても届きます。' },
      { q: 'モバイルの LCP 12 件を並べると、9 番目は 3.4 s です。それが p75 なのはなぜですか？',
        o: ['12 の 75% は 9 なので、9 番目の値が最近順位法の p75 だから', '中央値だから', '12 件すべての平均だから', '9 番目の値はいつでも p75 だから'], a: 0,
        why: '最近順位法: ceil(0.75 × 12) = 9。12 回中 9 回の訪問が 3.4 s 以下でした。' },
      { q: '今日修正をリリースしました。公開されている CrUX データにすべて反映されるのはいつですか？',
        o: ['すぐに', '1 時間後', '反映されない。CrUX はデスクトップだけだから', '28 日間のウィンドウなので、約 4 週間かけて少しずつ'], a: 3,
        why: 'CrUX は直近 28 日間をまとめています。自分の RUM なら翌日に修正を確認できます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> ビーコン <code>[{ name, value, device, page }]</code> があります。<code>key</code>（例: device や page）の値ごとに、1 つの指標の最近順位法の p75 を返す <code>p75By(beacons, metric, key)</code> を書いてください。',
      hint: '値を配列のオブジェクトにグループ分けし、各配列を並べ替えてインデックス <code>Math.ceil(0.75 * n) - 1</code> を取ります。',
      solution: [
        'function p75By(beacons, metric, key) {',
        '  const groups = {};',
        '  for (const b of beacons) {',
        '    if (b.name !== metric) continue;',
        '    (groups[b[key]] ||= []).push(b.value);',
        '  }',
        '  const out = {};',
        '  for (const [k, v] of Object.entries(groups)) {',
        '    v.sort((a, b) => a - b);',
        '    out[k] = v[Math.ceil(0.75 * v.length) - 1];',
        '  }',
        '  return out;',
        '}'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'perf-budget-ci': {
    quiz: [
      { q: 'スクリプトの予算は 204800 バイトです。何 KB ですか？',
        o: ['204.8 KB', '200 KB', '2048 KB', '20 KB'], a: 1,
        why: '204800 ÷ 1024 = 200 KB。' },
      { q: 'Lighthouse CI が各 URL を 3 回実行するのはなぜですか？',
        o: ['3 つのブラウザでテストするため', 'CDN を温めるため', 'ラボの結果は実行ごとに変わるので、中央値のほうが安定するため', 'Lighthouse は LCP の計算に 3 回の実行が必要だから'], a: 2,
        why: 'CPU の負荷、ネットワーク、タイミングのノイズで、結果は毎回少しずつ変わります。複数回の中央値で誤った失敗が減ります。' },
      { q: 'CI が INP ではなく TBT を確認するのはなぜですか？',
        o: ['スクリプトで行うページ読み込みには実際のユーザー操作がないので、そこでは INP を測れないから', 'INP は Core Web Vital ではないから', 'TBT と INP は同じ指標だから', 'INP はデスクトップでしか動かないから'], a: 0,
        why: 'TBT はラボで読み込み中のメインスレッドのブロックを測ります。INP は実ユーザーのデータで見ます。' },
      { q: 'PR #412 で日付ピッカー（94 KB）が 168 KB の初期バンドルに入りました。機能を消さずに直した方法は？',
        o: ['予算を 300 KB に上げる', 'この PR だけチェックを止める', 'HTML を圧縮する', '日付欄に初めてフォーカスが当たったときにピッカーを import する'], a: 3,
        why: 'ピッカーは遅延チャンクに移ったので、初期スクリプトは 168 KB に戻り、機能もそのまま動きます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>checkRun(results, budget)</code> を書いてください。<code>results</code> は <code>{ lcp, tbt, cls, scriptKb }</code> のような実行結果のリストです。実行間で各指標の中央値を取って <code>budget</code> と比べ、<code>"tbt 310 > 200"</code> のような失敗のリストを返します。',
      hint: 'まず小さな <code>median(list)</code> を書き、<code>budget</code> のキーでループします。',
      solution: [
        'const median = (l) => { const s = [...l].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };',
        'function checkRun(results, budget) {',
        '  const fails = [];',
        '  for (const [key, limit] of Object.entries(budget)) {',
        '    const m = median(results.map((r) => r[key]));',
        '    if (m > limit) fails.push(`${key} ${m} > ${limit}`);',
        '  }',
        '  return fails;',
        '}',
        'console.log(checkRun([{ tbt: 290 }, { tbt: 310 }, { tbt: 340 }], { tbt: 200 }));  // ["tbt 310 > 200"]'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'sale-day-incident': {
    quiz: [
      { q: 'ピーク時、毎秒 5000 件のリクエストが届き、ヒット率は 38% です。オリジンに届くのは何件ですか？',
        o: ['1900 req/s', '5000 req/s', '3100 req/s', '380 req/s'], a: 2,
        why: '62% がミスです: 5000 × 0.62 = 毎秒 3100 件がオリジンへ行きます。' },
      { q: 'キャンペーンメールでキャッシュが壊れたのはなぜですか？',
        o: ['リンクごとに一意の uid があり、キャッシュキーにクエリ文字列全体が含まれていたから', 'メールが大きすぎたから', '深夜 0 時に CDN が止められたから', 'HTML にコンテンツハッシュがあったから'], a: 0,
        why: 'クエリ文字列が違えばキャッシュキーも違うので、ほぼすべての訪問者がミスになりました。' },
      { q: '<code>stale-while-revalidate=300</code> は何を許可しますか？',
        o: ['300 日間のキャッシュ', '新しいコピーをバックグラウンドで取得する間、最大 300 s まで古いコピーを返すこと', '300 s の間リクエストをブロックすること', '失敗したリクエストを 300 回再試行すること'], a: 1,
        why: 'ユーザーは古いコピーで速い応答を受け取り、更新はバックグラウンドの 1 件のリクエストだけが行います。' },
      { q: 'セール前にこの問題を見つけられたはずのポストモーテムの対策はどれですか？',
        o: ['マーケティングチームを責める', 'CDN を外す', '大きなオリジンサーバーを買うだけ', 'パラメーターも含めた、実際のキャンペーン URL で負荷テストをする'], a: 3,
        why: 'きれいな URL 1 つでテストすると、毎回キャッシュにヒットします。実際のキャンペーンリンクならキャッシュキーの問題が見えます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> URL から <code>utm_*</code> パラメーターと <code>uid</code> を取り除き、残りのパラメーターを並べ替えて、同じページが 1 つのキーを共有するようにする <code>cacheKey(href)</code> を書いてください。',
      hint: '<code>new URL(href)</code> を使い、削除するキーを先に集めてから <code>url.searchParams</code> を並べ替えます。',
      solution: [
        'function cacheKey(href) {',
        '  const url = new URL(href);',
        "  const drop = [...url.searchParams.keys()].filter((k) => k.startsWith('utm_') || k === 'uid');",
        '  drop.forEach((k) => url.searchParams.delete(k));',
        '  url.searchParams.sort();',
        '  return url.pathname + url.search;',
        '}',
        "console.log(cacheKey('https://shop.example/sale?utm_campaign=hatsuuri&uid=8812&page=2'));  // /sale?page=2"
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
