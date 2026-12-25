/* JavaScript track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (user 300 ms, orders 500 ms, news 200 ms; retry waits 500 then 1000 ms). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'event-loop': {
    quiz: [
      { q: 'log("A"); setTimeout(() => log("B"), 0); Promise.resolve().then(() => log("C")); log("D"); 何が表示されますか?', o: ['A B C D', 'A D C B', 'A D B C', 'A C D B'], a: 1,
        why: 'まず同期コード(A、D)、次にすべてのマイクロタスク(C)、そしてタスクを 1 つ(B)です。' },
      { q: 'マイクロタスクキューに入るコールバックはどれ?', o: ['setTimeout のコールバック', 'クリックのハンドラー', 'Promise の .then のコールバック', 'setInterval のコールバック'], a: 2,
        why: 'Promise のコールバックと queueMicrotask はマイクロタスクです。タイマーとユーザーのイベントはタスクです。' },
      { q: 'メインスレッドでループが 300 ms 動いています。その間のクリックはどうなりますか?', o: ['並行してすぐに処理される', '失われる', 'ループを中止させる', 'スタックが空になるまでタスクキューで待つ'], a: 3,
        why: 'スレッドは 1 本、スタックは 1 つ。長いタスクが終わるまで、クリックのイベントは待ち、ページは再描画できません。' },
      { q: '重い計算の間もページの応答性を保つ良い方法は?', o: ['処理を Web Worker に移すか、小さく分割する', 'Promise で包む', 'async 関数を使う', 'setTimeout(fn, 0) で一度だけ呼ぶ'], a: 0,
        why: 'Promise や async は処理をスレッドの外に出しません。Worker は別のスレッドで動き、分割すれば処理の合間にループが動けます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> 出力を予想し、1 行ずつ 1 文で説明してください: <code>console.log(1); setTimeout(() => console.log(2)); queueMicrotask(() => console.log(3)); Promise.resolve().then(() => console.log(4)); console.log(5);</code>',
      hint: '各行を「すぐ実行」「マイクロタスク」「タスク」に分けます。マイクロタスクはキューに入った順に実行されます。',
      solution: '// Output: 1 5 3 4 2\n// 1 and 5: synchronous, they run immediately.\n// 3 then 4: microtasks, run in queue order once the stack is empty.\n// 2: a task (timer), runs after all microtasks.\nconsole.log(1);\nsetTimeout(() => console.log(2));\nqueueMicrotask(() => console.log(3));\nPromise.resolve().then(() => console.log(4));\nconsole.log(5);',
      lang: 'javascript'
    }
  },
  'async-await': {
    quiz: [
      { q: '独立した 3 つの呼び出しが 300、500、200 ms かかります。await を 3 つ続けるとどれだけかかりますか?', o: ['500 ms', '1000 ms', '300 ms', '200 ms'], a: 1,
        why: '各 await は次の呼び出しが始まる前に待ちます: 300 + 500 + 200 = 1000 ms。' },
      { q: 'では、同じ 3 つの呼び出しに await Promise.all([...]) を使うと?', o: ['500 ms', '1000 ms', '333 ms', '0 ms'], a: 0,
        why: '3 つが同時に始まり、Promise.all は一番遅いもの(500 ms)が終わったときに完了します。' },
      { q: '200 ms の呼び出しが reject されます。Promise.all はどうなりますか?', o: ['500 ms 待ってから 2 つの値を返す', '失敗した呼び出しには undefined を返す', '失敗した呼び出しを再試行する', '約 200 ms でそのエラーとともに reject される'], a: 3,
        why: 'Promise.all はどれか 1 つが reject されるとすぐに reject されます。すべての結果がほしいなら allSettled を使います。' },
      { q: 'const u = getUser(); console.log(u.name); が undefined と表示します。なぜ?', o: ['getUser が遅すぎる', 'name がプライベートだから', 'await がないので、u は Promise だから', 'console.log が非同期だから'], a: 2,
        why: 'await がないと、手元にあるのは Promise です。Promise オブジェクトには name プロパティがないので undefined になります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> getUser、getOrders、getNews を同時に開始する <code>loadDashboard()</code> を書いてください。ニュースが失敗しても、ユーザーと注文は <code>news: null</code> 付きで返します。ユーザーか注文が失敗したら例外を投げます。',
      hint: 'Promise.allSettled はそれぞれの状態を返します。ユーザーと注文を確認し、reject されたニュースは null にします。',
      solution: 'async function loadDashboard() {\n  const [u, o, n] = await Promise.allSettled([\n    getUser(), getOrders(), getNews()\n  ]);\n  if (u.status === "rejected") throw u.reason;\n  if (o.status === "rejected") throw o.reason;\n  return {\n    user: u.value,\n    orders: o.value,\n    news: n.status === "fulfilled" ? n.value : null\n  };\n}',
      lang: 'javascript'
    }
  },
  'fetch-errors': {
    quiz: [
      { q: 'サーバーが 404 Not Found を返しました。await fetch(url) はどうなりますか?', o: ['TypeError で reject される', 'HttpError で reject される', 'res.ok が false の Response で resolve される', 'null を返す'], a: 2,
        why: 'どんな HTTP レスポンスも fetch としては成功です。res.ok(200〜299)を確認し、自分で例外を投げます。' },
      { q: 'fetch が reject されるのはいつ?', o: ['応答がまったくないとき: オフライン、DNS の失敗、CORS によるブロック、または中止', 'ステータスが 400 以上のときは毎回', 'ステータス 500 のときだけ', 'JSON が不正なとき'], a: 0,
        why: 'reject とは、リクエストが使える応答を得られなかったということです。不正な JSON はその後、res.json() で失敗します。' },
      { q: '5 秒で待つのをやめるには?', o: ['fetch(url, { timeout: 5000 })', 'setTimeout(() => fetch(url), 5000)', '決して確定しない Promise と Promise.race を使う', 'fetch(url, { signal: AbortSignal.timeout(5000) })'], a: 3,
        why: 'fetch に timeout オプションはありません。AbortSignal.timeout はリクエストを中止し、Promise は TimeoutError で reject されます。' },
      { q: 'レッスンの withRetry で、再試行されずにすぐ投げられるエラーはどれ?', o: ['503 のレスポンス', '404 のレスポンス', 'タイムアウト', 'ネットワークの TypeError'], a: 1,
        why: '404 では e.status < 500 の条件が true になるので、例外を投げます。404 は再試行しても変わりませんが、5xx やタイムアウトは変わるかもしれません。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> <code>getJSON(url, ms)</code> を書いてください。<code>ms</code> でタイムアウトし、2xx 以外のレスポンスでは <code>status</code> プロパティ付きの Error を投げ、それ以外は解析した JSON を返します。',
      hint: 'fetch に signal: AbortSignal.timeout(ms) を渡し、res.ok を確認し、エラーに res.status を付けます。',
      solution: 'async function getJSON(url, ms = 5000) {\n  const res = await fetch(url, { signal: AbortSignal.timeout(ms) });\n  if (!res.ok) {\n    const err = new Error(`HTTP ${res.status} for ${url}`);\n    err.status = res.status;\n    throw err;\n  }\n  return res.json();\n}\n\ntry {\n  const rooms = await getJSON("/api/rooms", 3000);\n  console.log(rooms.length);\n} catch (err) {\n  if (err.name === "TimeoutError") console.log("Too slow, try again");\n  else console.log(err.status ?? "network", err.message);\n}',
      lang: 'javascript'
    }
  }
});
