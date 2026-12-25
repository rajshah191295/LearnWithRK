/* HTML & CSS track: cheat sheet + mini project (rendered by renderResource in player.js).
 * The starter is HTML/CSS; the highlighter has no HTML mode, so lang is 'javascript'.
 * People, companies and figures are fictional examples. */
var HCX_STARTER = { code: [
  '<!doctype html>',
  '<!-- Komorebi Bakery (fictional) · one-page site · fix and finish this -->',
  '<html>                                   <!-- TODO: language -->',
  '<head>',
  '  <meta charset="utf-8">',
  '  <!-- TODO: viewport tag -->',
  '  <title>Komorebi Bakery</title>',
  '  <style>',
  '    .top { background: #c8792a; color: white; }',
  '    .menu-item { width: 33%; padding: 16px; border: 2px solid #ddd; float: left; }',
  '    .hint { color: #aaaaaa; }',
  '    *:focus { outline: none; }',
  '  </style>',
  '</head>',
  '<body>',
  '  <div class="top"><div class="logo">Komorebi Bakery</div></div>',
  '  <div class="menu">',
  '    <div class="menu-item"><img src="anpan.jpg"><div class="t">Sakura Anpan</div>¥280</div>',
  '    <div class="menu-item"><img src="melon.jpg"><div class="t">Melon Pan</div>¥240</div>',
  '    <div class="menu-item"><img src="curry.jpg"><div class="t">Curry Bread</div>¥320</div>',
  '  </div>',
  '  <input placeholder="Email"> <div class="btn" onclick="join()">Join</div>',
  '  <p class="hint">One email a month.</p>',
  '</body>',
  '</html>'
].join('\n') };
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'セマンティック HTML',
      rows: [
        ['&lt;header&gt; · &lt;nav&gt; · &lt;main&gt; · &lt;aside&gt; · &lt;footer&gt;', 'スクリーンリーダーがジャンプできるページのランドマーク'],
        ['&lt;article&gt; · &lt;section&gt;', '自己完結した内容 · 見出しを持つテーマのまとまり'],
        ['h1 → h2 → h3', 'アウトラインは1つ、レベルを飛ばさない。大きさは CSS で'],
        ['&lt;button&gt; vs &lt;a href&gt;', 'ボタンは操作をし、リンクはどこかへ移動する'],
        ['&lt;label for="id"&gt;', '入力欄に名前を付け、ラベルをクリックできるようにする'],
        ['alt="…" · alt=""', '情報を伝える画像は説明し、飾りは空にする']
      ]
    },
    {
      h: 'ボックスモデルとカスケード',
      rows: [
        ['content-box (既定)', 'width = 内容だけ。パディングとボーダーは足される'],
        ['box-sizing: border-box', 'width がパディングとボーダーを含む'],
        ['マージンの相殺', 'ブロックの上下マージンは大きいほうに統合される'],
        ['詳細度 (a,b,c)', 'id、クラス/属性/疑似クラス、型'],
        ['カスケードの順', 'オリジンと !important → インライン → @layer → 詳細度 → 記述順'],
        [':where() · :is()', '詳細度ゼロ · 最も強い引数の詳細度']
      ]
    },
    {
      h: 'フレックスボックス',
      rows: [
        ['display: flex', '子が横一列に。主軸は flex-direction に従う'],
        ['justify-content', '主軸に沿って: flex-start、center、space-between'],
        ['align-items', '主軸を横切って: stretch (既定)、center、flex-start'],
        ['flex: 1 1 100px', '伸び、縮み、基準サイズ。余った空間は grow の値で分ける'],
        ['flex-wrap: wrap', '収まらない項目は次の行へ'],
        ['min-width: 0', 'フレックス項目が内容 (長い単語) より縮めるようにする']
      ]
    },
    {
      h: 'グリッド',
      rows: [
        ['grid-template-columns: 1fr 2fr', 'fr = 間隔を引いた残りの空間の取り分'],
        ['repeat(4, 1fr)', '等しい4列'],
        ['grid-column: 1 / 3', '線1から線3まで (2列にまたがる)'],
        ['grid-template-areas', '名前付きの文字列でレイアウトを描き、項目は grid-area を使う'],
        ['repeat(auto-fit, minmax(200px, 1fr))', 'メディアクエリなしで、収まるだけ列を作る'],
        ['gap', 'トラックの間の余白 (フレックスボックスでも使える)']
      ]
    },
    {
      h: 'レスポンシブとアクセシビリティ',
      rows: [
        ['&lt;meta name="viewport" …&gt;', 'width=device-width, initial-scale=1'],
        ['@media (min-width: 768px)', 'モバイルファースト: 広い画面向けにレイアウトを足す'],
        ['rem · vw · clamp()', 'ルート基準のサイズ · ビューポート幅の 1% · 上下限付きで流動的'],
        ['img { max-width: 100%; height: auto }', '画像は決してはみ出さない。width/height 属性でずれを防ぐ'],
        ['コントラスト (WCAG AA)', '通常の文字 4.5:1、大きな文字 3:1'],
        [':focus-visible', 'フォーカスリングをデザインする。代わりなしに消さない']
      ]
    },
    {
      h: '配置とトークン',
      rows: [
        ['relative', '見た目だけずらす。absolute の子の基準'],
        ['absolute', '最も近い位置指定された祖先を基準に配置'],
        ['fixed · sticky', 'ビューポートに固定 · しきい値までスクロールすると貼り付く'],
        ['スタッキングコンテキスト', 'z-index only competes inside its context'],
        ['--brand: #0f8b8d; var(--brand, #333)', 'カスタムプロパティとフォールバック。継承される'],
        ['prefers-color-scheme: dark', 'ダークモード用に色のトークンを差し替える']
      ]
    }
  ],
  project: {
    title: 'パン屋のランディングページを作り直す',
    intro: 'Komorebi Bakery (架空) には div と float で作った1ページのサイトがあります。セマンティック HTML と現代の CSS で作り直し、スマホで動き、基本的なアクセシビリティチェックに通り、リブランドしやすくしましょう。',
    steps: [
      '<b>基本を整える。</b> lang="ja" か "en"、viewport タグ、全要素への box-sizing: border-box を加えます。',
      '<b>セマンティック HTML を使う。</b> div を header、nav、main、メニュー用の section、footer に置き換えます。h1 は1つ、セクションには h2 を。',
      '<b>メニューをグリッドで並べる。</b> float の代わりに repeat(auto-fit, minmax(200px, 1fr)) を使い、各画像に width、height、alt テキストを付けます。',
      '<b>ヘッダーをフレックスボックスで作る。</b> 左にロゴ、右にリンク、縦方向に中央、マージンの代わりに gap。',
      '<b>フォームを直す。</b> ラベル、type="email"、本物のボタン、aria-describedby で結びつけたエラーメッセージを加えます。',
      '<b>トークンを加える。</b> 色と余白をカスタムプロパティに移し、prefers-color-scheme でダークテーマを加え、コントラストが 4.5:1 以上か確認します。',
      '<b>テストする。</b> 320px、768px、1280px の幅を確認し、キーボードだけで操作し、200% に拡大します。'
    ],
    starter: HCX_STARTER.code,
    lang: 'javascript',
    done: [
      'ページが header、nav、main、footer を使い、h1 は1つで見出しレベルを飛ばしていない',
      '320px で横スクロールがなく、メニューが1列で表示される',
      'すべての画像に width、height、適切な alt テキストがある',
      'メール欄にラベルがあり、Join は Tab で届くボタンである',
      '文字のコントラストが 4.5:1 以上で、フォーカスリングが見える',
      '--brand を1か所変えるとページ全体の色が変わる'
    ],
    stretch: [
      'スクロール中も見える sticky のヘッダーを加える。',
      '日本語フォント、line-height 1.8、縦書きの見出しを使った日本語版のメニューを加える。',
      '自動のアクセシビリティチェックとラボの性能テストを実行し、見つかった問題を直す。'
    ]
  }
};
