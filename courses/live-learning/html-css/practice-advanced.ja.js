/* HTML & CSS track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lessons (#999 on white 2.85:1, #595959 7.00:1, AA 4.5:1; z-index 9999 inside a z-index 1 parent;
 * --space 8px → 12px, calc × 2 → 16px → 24px). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  accessibility: {
    quiz: [
      { q: '白地にグレー #999999 の文字のコントラストは 2.85:1。通常の本文として WCAG AA を満たす?', o: ['はい、2:1 を超えれば合格', 'はい、良い画面なら読めるので', 'いいえ、AA は通常の文字に 4.5:1 以上を求める', 'いいえ、AA は 7:1 以上を求める'], a: 2,
        why: 'AA は通常の文字に 4.5:1、大きな文字に 3:1 を求めます。7:1 はより厳しい AAA レベルです。' },
      { q: 'アドレスが無効なとき、メール欄は赤い枠を出すだけです。何が足りない?', o: ['入力欄と結びついた文字のメッセージ (例えば aria-describedby で)', 'もっと太い赤枠', 'アニメーション', 'プレースホルダー'], a: 0,
        why: '色だけでは見えない人に伝わらず、スクリーンリーダーも何も言いません。エラーを言葉で書き、入力欄に結びつけましょう。' },
      { q: 'セクションの間に飾りの区切り画像があります。alt はどうする?', o: ['alt="divider"', 'alt 属性をまったく付けない', 'alt="image"', 'alt="" (空)'], a: 3,
        why: '空の alt は支援技術に画像を読み飛ばすよう伝えます。alt がないと、スクリーンリーダーがファイル名を読むことがあります。' },
      { q: 'デザイナーが、青いフォーカスリングは見栄えが悪いので消してほしいと言います。最善の対応は?', o: ['outline: none で消す', ':focus-visible でデザインに合わせて作り直し、見えるままにする', 'リンクにだけ残す', 'ホバー時だけフォーカスを表示する'], a: 1,
        why: 'キーボード利用者はフォーカスの位置が見える必要があります。:focus-visible はキーボード操作時にリングを出し、ブランドに合わせたデザインもできます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> この検索フォームを直してください: <code>&lt;input placeholder="Search"&gt;&lt;div class="go" onclick="search()"&gt;🔍&lt;/div&gt;</code>。スクリーンリーダー用の名前を持ち、キーボードで動き、フォーカスが見える必要があります。',
      hint: 'ラベル (視覚的に隠してもよい)、アクセシブルな名前を持つ本物のボタン、:focus-visible のスタイル。',
      solution: '<form role="search" action="/search">\n  <label for="q" class="visually-hidden">Search the menu</label>\n  <input id="q" name="q" type="search">\n  <button type="submit" aria-label="Search">🔍</button>\n</form>\n\n:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }\n.visually-hidden { position: absolute; width: 1px; height: 1px;\n  overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
      lang: 'javascript'
    }
  },
  'positioning-stacking': {
    quiz: [
      { q: 'position: absolute; top: 0; right: 0 のバッジが、カードではなくページ全体の右上に出ます。なぜ?', o: ['バッジに z-index が必要', 'カードが位置指定されていないので、バッジはさらに上の祖先を基準にする', 'absolute は常にページを基準にする', 'カードが display: flex だから'], a: 1,
        why: 'absolute の箱は、最も近い位置指定された祖先を基準に置かれます。カードに position: relative を付けましょう。' },
      { q: 'position: relative; top: 10px; left: 20px。要素が使っていた場所はどうなる?', o: ['確保されたまま。描画だけが動く', '詰められ、兄弟が入り込む', '10px と 20px 大きくなる', 'absolute のようにフローから外れる'], a: 0,
        why: 'relative は描画される箱をずらすだけです。隣の要素からは元の場所にあるように見えます。' },
      { q: 'position: relative; z-index: 1 の親の中に z-index: 9999 の子。親の兄弟は z-index: 2。上に来るのは?', o: ['子。9999 が一番大きいから', '混ざり合う', 'HTML で先に来るほう', '兄弟。子は親のスタッキングコンテキストに閉じ込められているから'], a: 3,
        why: '親はレベル1のスタッキングコンテキストを作ります。9999 を含めてその中のすべては親と一緒に、レベル2の下に描かれます。' },
      { q: '貼り付くはずのセクション見出しが貼り付きません。よくある原因は?', o: ['top の値がある', 'フレックスコンテナーの中にある', '祖先に overflow: hidden があるか、top の値がない', 'fixed ではなく position: sticky を使っている'], a: 2,
        why: 'sticky には top: 0 のようなしきい値が必要で、最も近いスクロールする祖先の中で貼り付きます。親の overflow: hidden でよく壊れます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> 右上の角から 8px の位置に「SALE」バッジを固定した商品カードと、スクロール中も見えるページヘッダーを作ってください。カードは文章が長くなっても崩れないこと。',
      hint: 'バッジはカードを基準にし、ヘッダーは sticky か fixed に。カード自体を absolute にしないこと。',
      solution: '.card  { position: relative; padding: 16px; }\n.badge { position: absolute; top: 8px; right: 8px; }\n\nheader { position: sticky; top: 0; z-index: 10;\n         background: #ffffff; }',
      lang: 'javascript'
    }
  },
  'custom-properties': {
    quiz: [
      { q: ':root { --brand: teal } と .promo { --brand: orange }。.promo の中のボタンが var(--brand) を使います。色は?', o: ['ティール: :root が常に勝つ', 'オレンジ: 最も近い祖先の値が継承される', 'どちらでもない: 変数は継承されない', '青: ブラウザーの既定'], a: 1,
        why: 'カスタムプロパティは color と同じように継承されます。--brand を設定している最も近い祖先は .promo なので、ボタンはオレンジです。' },
      { q: '--accent がどこにも設定されていないとき、color: var(--accent, #555555) は何になる?', o: ['黒', 'transparent', '親の文字色', '#555555'], a: 3,
        why: 'カンマの後の値がフォールバックで、プロパティが未設定のときに使われます。' },
      { q: '--space は 12px。padding: calc(var(--space) * 2) は?', o: ['24px', '16px', '14px', '122px'], a: 0,
        why: 'calc は解決された値を掛けます: 12px × 2 = 24px。--space を使うすべてのルールが一緒に変わります。' },
      { q: 'メインボタンの色のトークン名として良いのは?', o: ['--blue-500', '--brand', '--color1', '--button-1f6feb'], a: 1,
        why: 'トークンは役割で名付けます。ブランドがティールに変わっても --brand は正しいままですが、--blue-500 は嘘になります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> 背景に <code>#ffffff</code>、文字に <code>#1d2433</code> を12か所で使っている小さなサイトにダークモードを加えます。システム設定に従い、<code>data-theme="light"</code> 属性で上書きできるようにしてください。',
      hint: 'まず2つの色をトークンに移します。後はテーマごとにトークンだけを変えます。',
      solution: ':root { --bg: #ffffff; --text: #1d2433; }\n@media (prefers-color-scheme: dark) {\n  :root { --bg: #10141c; --text: #e6e9ef; }\n}\n:root[data-theme="light"] { --bg: #ffffff; --text: #1d2433; }\n\nbody { background: var(--bg); color: var(--text); }',
      lang: 'javascript'
    }
  }
});
