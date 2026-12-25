/* HTML & CSS track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Numbers match the lessons (CLS 0.31 → 0.04, good ≤ 0.1; LCP 4.1 s → 2.3 s, good ≤ 2.5 s; hero 2.4 MB → 180 KB;
 * 37 tickets, 10:12 → 11:30 = 78 minutes; 320px broken, 390px fine). People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'landing-page-audit': {
    quiz: [
      { q: 'クライアントは読み込み中にページが「ずれる」と言います。CLS は 0.31。まず確認すべき原因は?', o: ['遅いサーバー', '場所が確保されていない画像や埋め込み', 'CSS ファイルが多すぎる', 'alt テキストがない'], a: 1,
        why: 'レイアウトのずれは、内容が現れてほかの内容を押すと起きます。width と height (または aspect-ratio) のない画像が典型的な原因です。' },
      { q: '修正後の CLS は 0.04。評価は?', o: ['良好: 0.1 以下', '要改善', '不良', 'CLS にしきい値はない'], a: 0,
        why: '0.1 以下が良好、0.25 超が不良です。0.31 は不良、0.04 は良好です。' },
      { q: 'ヒーロー画像の LCP を悪くする変更は?', o: ['srcset で小さな WebP を配信する', 'fetchpriority="high"', 'ヒーローに loading="lazy"', 'width と height を付ける'], a: 2,
        why: '遅延読み込みは、画像がビューポートの近くに来るまで読み込みを遅らせます。最初に見える主な画像なら、読み込み開始が遅れます。' },
      { q: '6つの問題はすべて修正済み。次のリリースで再発させないものは?', o: ['制作会社に気をつけるよう伝える', '来年もう一度監査する', 'もっと大きなサーバー', 'CI の自動チェック、画像の予算、リリース前のキーボードテスト'], a: 3,
        why: '変更のたびに動くガードが後戻りを早く見つけます。1回限りの監査では次のデプロイを守れません。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> Komorebi Bakery のヒーロー画像の HTML を書いてください。レイアウトをずらさず、早く読み込み、スマホには小さなファイルを配り (800px と 1600px の版があります)、役立つ alt テキストを持つこと。次に、CI に加えるチェックを2つ挙げてください。',
      hint: 'width と height、sizes 付きの srcset、fetchpriority、alt。CI はアクセシビリティと性能を考えましょう。',
      solution: '<img src="hero-800.webp"\n     srcset="hero-800.webp 800w, hero-1600.webp 1600w"\n     sizes="100vw" width="1600" height="900"\n     fetchpriority="high"\n     alt="Fresh morning bread on the shop counter">\n\n<!-- CI checks:\n  1. automated accessibility scan on every pull request\n  2. performance budget: hero image under 200 KB, CLS under 0.1 in a lab test -->',
      lang: 'javascript'
    }
  },
  'japanese-layout': {
    quiz: [
      { q: 'html 要素の lang="ja" は何を変える?', o: ['見た目は何も変わらない。検索エンジン専用', 'ページを翻訳する', '字形、改行の規則、読み上げの声', 'ページを縦書きにする'], a: 2,
        why: 'ブラウザーは言語を使って日本語の字形と改行方法を選び、スクリーンリーダーは日本語の声を選びます。' },
      { q: '日本語の段落が line-height 1.4 だと窮屈に見えます。日本語の本文によく使われる値は?', o: ['1.0', '約 1.7 から 2', '1.2', '3'], a: 1,
        why: '詰まった文字は行間を広げると読みやすくなります。多くの日本語サイトは約 1.7 から 2 を使います。' },
      { q: 'ょ のような小書きの仮名の前での改行を禁止するプロパティは?', o: ['line-break: strict', 'word-break: break-all', 'white-space: nowrap', 'hyphens: auto'], a: 0,
        why: 'line-break: strict は最も厳しい禁則の規則を適用し、小書きの仮名の前でも改行しません。' },
      { q: '英語のデザインからコピーした日本語の登録フォームに「Full name」欄が1つだけ。日本の利用者が普通期待するのは?', o: ['名だけ', 'ローマ字の名前だけ', '名前の代わりにメール', '姓が先、次に名、そして多くの場合フリガナ欄'], a: 3,
        why: '日本人の名前は姓が先で、読み方が複数ある漢字の名前にはフリガナ欄が役立ちます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> 商品ページを日本向けにローカライズします。本文と見出しの CSS、注文フォームの名前と郵便番号の欄の HTML を書いてください。',
      hint: 'lang、日本語フォントの指定、行間、line-break と auto-phrase。フォームには autocomplete のトークンと inputmode を。',
      solution: '<html lang="ja">\n\nbody { font-family: "Hiragino Sans", "Noto Sans JP", "Yu Gothic", Meiryo, sans-serif;\n       line-height: 1.8; line-break: strict; }\nh1, h2 { word-break: auto-phrase; }\n\n<label>姓 <input name="sei" autocomplete="family-name"></label>\n<label>名 <input name="mei" autocomplete="given-name"></label>\n<label>フリガナ <input name="kana"></label>\n<label>郵便番号 <input name="zip" autocomplete="postal-code" inputmode="numeric"></label>',
      lang: 'javascript'
    }
  },
  'layout-incident': {
    quiz: [
      { q: '長い商品コードが 320px の画面から支払いボタンを押し出したのはなぜ?', o: ['ボタンが position: absolute だった', 'スマホのブラウザーが古かった', 'フレックス項目は既定で min-width: auto で、改行できない内容より小さく縮まない', '文字が大きすぎた'], a: 2,
        why: 'フレックス項目は既定で少なくとも min-content の幅を保ちます。改行できない長い単語が1つあると、その幅が大きくなります。' },
      { q: '名前に min-width: 0 を付けたら、コードの文字がボタンに重なりました。直すのは?', o: ['コードに overflow-wrap: anywhere', 'ボタンに z-index', 'ボタンに flex-grow: 1', '行に display: block'], a: 0,
        why: '名前は縮めるようになりましたが、単語にはまだ改行できる場所が必要です。overflow-wrap: anywhere は単語の中での改行を許します。' },
      { q: 'ボタンのラベルが2行につぶれています。本来のサイズを保つ宣言は?', o: ['.buy { flex-grow: 0 }', '.buy { flex-shrink: 0 }', '.buy { min-width: 0 }', '.buy { overflow: hidden }'], a: 1,
        why: 'flex-shrink: 0 は項目が基準サイズより縮むのを止めます。flex-grow が決めるのは伸び方だけです。' },
      { q: '最初のチケットは 10:12、修正の公開は 11:30。最善の長期的な対策は?', o: ['その商品のコードだけ短くする', 'サポートから利用者にスマホを横にするよう伝える', '長い商品名を禁止する', '長い文字のテストデータと、小さな幅でのスクリーンショットテストを加える'], a: 3,
        why: '決済が78分壊れていたのは大きな損失です。最悪の実データを小さな幅で試すテストなら、次のケースをリリース前に見つけられます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> カートの行に商品名と価格が横に並びます。長い名前は1行で「…」で切り、価格は決して縮んだり折り返したりしないこと。<code>.row</code>、<code>.name</code>、<code>.price</code> の CSS を書いてください。',
      hint: '省略記号が効く前に、名前に min-width: 0 が必要です。価格は縮めてはいけません。',
      solution: '.row   { display: flex; align-items: center; gap: 8px; }\n.name  { min-width: 0; flex: 1;\n         overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }\n.price { flex-shrink: 0; }',
      lang: 'javascript'
    }
  }
});
