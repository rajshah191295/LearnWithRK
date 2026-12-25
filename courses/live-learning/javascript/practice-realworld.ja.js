/* JavaScript track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (keys every 120 ms, 300 ms debounce → request at 780 ms; 9 visits; ¥1,980 + 10% tax). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'search-race': {
    quiz: [
      { q: 'なぜ "kyoto" と入力したユーザーに "kyo" の結果が表示されたのですか?', o: ['サーバーが違う単語を検索した', '"kyo" のリクエストが一番遅く、そのレスポンスが最後に届いて新しい結果を上書きした', 'デバウンスが長すぎた', 'ブラウザが古いページをキャッシュした'], a: 1,
        why: 'レスポンスは順不同で届きます。最後に届いたものを描画すると、古い答えが勝ってしまいます。' },
      { q: 'キーが 0、120、240、360、480 ms に入力され、デバウンスは 300 ms です。リクエストはいつ送られますか?', o: ['0 ms', '300 ms', '480 ms', '780 ms'], a: 3,
        why: 'キーのたびにタイマーがリセットされます。最後のキーは 480 ms なので、タイマーは 300 ms 後の 780 ms に終わります。' },
      { q: 'デバウンスは入っています。それでも間違った結果が出るのはどんなとき?', o: ['"kyo" のあとで手を止めてから "kyoto" まで打ち、"kyo" のリクエストのほうが遅いとき', 'ユーザーがとても速く入力したとき', 'ユーザーが 1 文字だけ入力したとき', 'ユーザーが単語全体を貼り付けたとき'], a: 0,
        why: '手を止めると単語の途中でリクエストが送られます。それが遅いと、最後のリクエストより後に届くことがあります。中止するか、古いレスポンスを無視します。' },
      { q: 'キャンセルされた fetch は AbortError で reject されます。UI はそれをどう扱うべき?', o: ['エラーのトーストを出す', 'リクエストを再試行する', '無視する: 意図してキャンセルしたもの', 'ページを再読み込みする'], a: 2,
        why: 'ここでの AbortError は想定どおりです。catch して何もせず、エラーは本当の失敗のときだけ表示します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> 関数 <code>search(q)</code> を返す <code>makeSearch(render)</code> を書いてください。呼ぶたびに前のリクエストを中止し、AbortError は無視し、<code>render(data)</code> は最新のクエリでだけ呼びます。',
      hint: '現在の AbortController をクロージャに持ちます。新しいものを作る前に古いものを中止します。',
      solution: 'function makeSearch(render) {\n  let ctrl = null;\n  return async function search(q) {\n    ctrl?.abort();\n    ctrl = new AbortController();\n    try {\n      const url = "/api/places?q=" + encodeURIComponent(q);\n      const res = await fetch(url, { signal: ctrl.signal });\n      if (!res.ok) throw new Error("HTTP " + res.status);\n      render(await res.json());\n    } catch (err) {\n      if (err.name !== "AbortError") console.error(err);\n    }\n  };\n}',
      lang: 'javascript'
    }
  },
  'leak-incident': {
    quiz: [
      { q: '地図のページが 9 回開かれました。修正前、resize リスナーはいくつ動いたまま残っていましたか?', o: ['1', '0', '8', '9'], a: 3,
        why: 'マウントのたびに window にリスナーが 1 つ追加され、アンマウントで削除されませんでした: 9 回の訪問で 9 個のリスナーです。' },
      { q: 'なぜガベージコレクターは古い地図の要素を解放できないのですか?', o: ['まだ到達できるから: window → リスナー → クロージャ → el', 'ガベージコレクターは再読み込みのときしか動かないから', 'DOM ノードは決して解放されないから', 'setInterval がメモリをロックするから'], a: 0,
        why: 'メモリが解放されるのは、到達できるものが何も指さなくなったときだけです。window はタブが開いている限り生きているので、このつながりが el を生かし続けます。' },
      { q: 'リスナーを { signal: ctrl.signal } で追加したとき、ctrl.abort() は何をしますか?', o: ['保留中の fetch だけをキャンセルする', 'リスナーを削除する', 'すべての interval をクリアする', '要素を削除する'], a: 1,
        why: 'signal オプションはリスナーをコントローラーに結びつけ、中止するとリスナーが削除されます。interval には引き続き clearInterval が必要です。' },
      { q: 'ヒープスナップショットで、うっかり生かされている DOM をすばやく見つけるフィルターは?', o: ['"Window"', '"Array"', '"Detached"', '"Promise"'], a: 2,
        why: 'Detached なノードはページから外されたのに、まだ参照されています。保持パス(Retainers)を見れば、誰が持っているかが分かります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> このウィジェットはリークしています: <code>function mountClock(el) { document.addEventListener("visibilitychange", () => tick(el)); setInterval(() => tick(el), 1000); return () => el.remove(); }</code>。返すクリーンアップ関数が、追加したものをすべて取り除くように書き直してください。',
      hint: 'リスナーには AbortController を使い、interval の id を持っておきます。',
      solution: 'function mountClock(el) {\n  const ctrl = new AbortController();\n  document.addEventListener("visibilitychange", () => tick(el),\n    { signal: ctrl.signal });\n  const id = setInterval(() => tick(el), 1000);\n  return () => {\n    ctrl.abort();       // removes the listener\n    clearInterval(id);  // stops the timer\n    el.remove();\n  };\n}',
      lang: 'javascript'
    }
  },
  'japan-forms': {
    quiz: [
      { q: 'なぜ /^\\d{3}-\\d{4}$/ は "１２３－４５６７" を拒否するのですか?', o: ['パターンに u フラグが必要だから', '全角の数字と全角のダッシュは、0〜9 や - とは別の文字だから', '郵便番号には 〒 が必要だから', '文字列が長すぎるから'], a: 1,
        why: '\\d が一致するのは ASCII の 0〜9 だけです。先に NFKC で正規化すれば、同じパターンで通ります。' },
      { q: '"ｶﾀｶﾅ".normalize("NFKC") は何を返しますか?', o: ['"ｶﾀｶﾅ"', '"katakana"', '"かたかな"', '"カタカナ"'], a: 3,
        why: 'NFKC は半角カタカナを通常の(全角の)カタカナに、全角の ASCII を普通の ASCII にそろえます。' },
      { q: 'new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" }).format(1234567) は何になりますか?', o: ['"￥1,234,567"', '"¥1,234,567.00"', '"1234567円"', '"JPY 1.234.567"'], a: 0,
        why: '円には補助単位がないので、小数はありません。ja-JP ではカンマ区切りと全角の円記号を使います。' },
      { q: 'なぜ税を price * 1.1 ではなく Math.floor(price * 10 / 100) で計算するのですか?', o: ['速いから', 'Math.floor が法律で決められているから', '整数の計算なら浮動小数点の結果(100 * 1.1 は 110.00000000000001)を避けられ、丸め方も明示できるから', 'price * 1.1 は文字列になるから'], a: 2,
        why: '浮動小数点数はほとんどの小数を正確に表せません。円は整数で持ち、丸め方は意図して決めましょう(公式のルールを確認してください)。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> 日本のフォーム用に <code>cleanPhone(text)</code> を書いてください。全角の数字とダッシュ(たとえば "０９０－１２３４－５６７８")を受け付けて "090-1234-5678" を返し、それ以外は例外を投げます。',
      hint: 'まず normalize("NFKC") し、3-4-4 桁の簡単なパターンで確認します。',
      solution: 'function cleanPhone(text) {\n  const s = text.normalize("NFKC").trim();\n  if (!/^0\\d{2}-\\d{4}-\\d{4}$/.test(s)) {\n    throw new Error("Invalid phone number: " + text);\n  }\n  return s;\n}\n\nconsole.log(cleanPhone("０９０－１２３４－５６７８"));  // "090-1234-5678"',
      lang: 'javascript'
    }
  }
});
