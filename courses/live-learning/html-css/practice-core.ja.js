/* HTML & CSS track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (box 200 / 20 / 4 / 16 → 248 or 152; margins 24 + 16 → 24; specificity tuples).
 * Solutions are HTML/CSS; the highlighter has no HTML mode, so lang is 'javascript'. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'semantic-html': {
    quiz: [
      { q: 'ページの主な内容の領域を1つ包むのに使う要素は?', o: ['&lt;section&gt;', '&lt;div id="main"&gt;', '&lt;main&gt;', '&lt;article&gt;'], a: 2,
        why: '&lt;main&gt; は main ランドマークを作るので、スクリーンリーダーの利用者はそこへ直接ジャンプできます。id 付きの div は支援技術には何の意味もありません。' },
      { q: 'カードの見出しが h2 だと大きすぎます。正しい直し方は?', o: ['アウトラインに合う h2 のまま、CSS で小さくする', 'h5 のほうが小さいので h5 に変える', '見出しの代わりに太字の span を使う', '大きな文字の段落を使う'], a: 0,
        why: '見出しレベルはアウトラインを表すもので、大きさではありません。構造でレベルを選び、大きさは CSS で決めます。' },
      { q: '&lt;div onclick="add()"&gt; がボタンとして良くないのはなぜ?', o: ['JavaScript を実行できない', '描画が遅い', '検索エンジンに無視される', 'キーボードでフォーカスできず Enter でも押せず、ボタンの役割もない'], a: 3,
        why: 'ネイティブの &lt;button&gt; はフォーカスでき、Enter と Space で動き、ボタンとして読み上げられます。div で近づけるには tabindex、role、キー処理が必要です。' },
      { q: 'ページに nav が2つ (メインメニューとフッターのリンク)。スクリーンリーダーの利用者に一番役立つのは?', o: ['どちらか1つを削除する', 'それぞれに "Main" や "Footer" のような aria-label を付ける', '2つ目を div に変える', '両方に role="navigation" を付ける'], a: 1,
        why: 'どちらも navigation ランドマークです。別々のラベルがあればランドマーク一覧で区別できます。役割は &lt;nav&gt; にすでに含まれています。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> 同僚がブログのページを <code>&lt;div class="top"&gt;</code>、<code>&lt;div class="links"&gt;</code>、中に <code>&lt;div class="title"&gt;</code> を持つ <code>&lt;div class="post"&gt;</code>、<code>&lt;div class="bottom"&gt;</code> で書きました。セマンティックな要素と正しい見出しで骨組みを書き直してください。',
      hint: 'まずランドマークを考えます: banner、navigation、main、contentinfo。記事はそれだけで意味が通じます。',
      solution: '<header>\n  <a href="/">Sakura Notes</a>\n</header>\n<nav aria-label="Main">\n  <a href="/posts">Posts</a> <a href="/about">About</a>\n</nav>\n<main>\n  <article>\n    <h1>Hanami Season Tips</h1>\n    <p>…</p>\n  </article>\n</main>\n<footer>© 2026 Sakura Notes</footer>',
      lang: 'javascript'
    }
  },
  'box-model': {
    quiz: [
      { q: 'width: 200px、padding: 20px、border: 4px、box-sizing は既定。見える箱の幅は?', o: ['200px', '224px', '248px', '280px'], a: 2,
        why: 'content-box はパディングとボーダーを両側に足します: 200 + 2 × 20 + 2 × 4 = 248px。マージンは箱の外なので数えません。' },
      { q: '同じ箱で box-sizing: border-box。内容の領域の幅は?', o: ['152px', '160px', '176px', '200px'], a: 0,
        why: 'border-box では箱全体が 200px なので、内容は 200 − 40 − 8 = 152px です。' },
      { q: 'ブロック A は margin-bottom: 24px、その下のブロック B は margin-top: 16px。間隔は?', o: ['40px', '24px', '16px', '20px'], a: 1,
        why: '隣り合う上下マージンは大きいほうに相殺されて 24px。flex や grid のコンテナーの中では起きません。' },
      { q: '色の付いた背景の内側で、箱のボーダーと文字の間に余白がほしい。使うプロパティは?', o: ['margin', 'outline-offset', 'gap', 'padding'], a: 3,
        why: 'パディングはボーダーの内側にあり、背景色が付きます。マージンは外側、箱と箱の間です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> <code>width: 50%; padding: 16px; border: 2px solid</code> のカード2枚を横に並べたいのに、2枚目が次の行に落ちます。50% を変えずに直してください。',
      hint: 'content-box では 50% + パディング + ボーダーが半分を超えます。width の意味を変えましょう。',
      solution: '*, *::before, *::after {\n  box-sizing: border-box;\n}\n.card {\n  width: 50%;          /* now includes padding and border */\n  padding: 16px;\n  border: 2px solid #c9ced8;\n}',
      lang: 'javascript'
    }
  },
  'selectors-cascade': {
    quiz: [
      { q: '.card .btn の詳細度は?', o: ['(0,0,2)', '(1,0,0)', '(0,1,1)', '(0,2,0)'], a: 3,
        why: 'クラスセレクター2つ、id なし、型なしで (0,2,0)。' },
      { q: 'ルール: #buy { background: red } と .card .btn { background: green }。両方が一致します。色は?', o: ['赤: id はクラスがいくつあっても勝つ', '緑: セレクターの数が多い', '緑: 後に書かれている', 'ブラウザーが先に読んだほう'], a: 0,
        why: '詳細度は左の列から順に比べます。順番を見る前に (1,0,0) が (0,2,0) に勝ちます。' },
      { q: '詳細度がまったく同じルールが2つ。どちらが適用される?', o: ['最初のもの', 'スタイルシートで後にあるもの', 'どちらでもない: ブラウザーの既定が使われる', 'セレクターが短いほう'], a: 1,
        why: '詳細度の次は記述順です。後に現れた宣言が勝ちます。' },
      { q: ':where(.card) .btn の詳細度は?', o: ['(0,2,0)', '(0,0,0)', '(0,1,0)', '(1,1,0)'], a: 2,
        why: ':where() は常にゼロなので、数えるのは .btn だけで (0,1,0)。基本スタイルを上書きしやすく保てます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> テーマに <code>#sidebar .menu a { color: gray; }</code> があり、新しい <code>.link-active { color: teal; }</code> が効きません。!important も id も使わずに、アクティブなリンクをティールにしてください。',
      hint: '古いセレクターの詳細度を下げるか、古いルールを前のカスケードレイヤーに入れます。',
      solution: '/* option 1: lower the theme selector */\n:where(#sidebar) .menu a { color: gray; }   /* (0,1,1) */\n.menu a.link-active { color: teal; }        /* (0,2,1) wins */\n\n/* option 2: layers */\n@layer theme, components;\n@layer theme { #sidebar .menu a { color: gray; } }\n@layer components { .link-active { color: teal; } }',
      lang: 'javascript'
    }
  }
});
