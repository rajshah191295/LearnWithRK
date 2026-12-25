/* HTML & CSS track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons (flex: 600px, basis 100, gap 20, grow 1/2/1 → 165/230/165; grid 1fr 2fr 1fr → 140/280/140,
 * repeat(4, 1fr) → 135; auto-fit minmax(130px) → 4 at 600px, 2 at 300px; clamp → 24 / 31.36 / 40px). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  flexbox: {
    quiz: [
      { q: '行方向のフレックスコンテナーで、項目を行に沿って (左から右へ) 動かすプロパティは?', o: ['align-items', 'justify-content', 'align-content', 'flex-direction'], a: 1,
        why: 'justify-content は主軸、つまり行に沿って働きます。align-items はそれを横切って働きます。' },
      { q: 'コンテナー 600px、gap 20px、基準 100px で flex-grow 1、2、1 の項目3つ。真ん中の幅は?', o: ['200px', '165px', '260px', '230px'], a: 3,
        why: '余り = 600 − 300 − 40 = 260。伸びの取り分は 1 + 2 + 1 = 4 なので、真ん中は 2/4 × 260 = 130。100 + 130 = 230px。' },
      { q: 'flex-direction: column に切り替えました。項目を横方向の中央にそろえるプロパティは?', o: ['align-items: center', 'justify-content: center', 'text-align: center', 'vertical-align: middle'], a: 0,
        why: 'column では主軸が下向きなので、交差軸は横方向です。align-items は交差軸に働きます。' },
      { q: 'flex: 0 0 220px のカード5枚、gap 20px、flex-wrap: wrap、コンテナー 600px。1行目に何枚?', o: ['3', '1', '2', '5'], a: 2,
        why: '2枚で 220 + 20 + 220 = 460px。3枚目には 700px が必要で 600 を超えるので、折り返します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> サイトのヘッダーを作ります。左にロゴ、右にリンク3つ、すべて縦方向に中央、リンクの間は 16px。フレックスコンテナー1つで、リンクにマージンを使わないこと。',
      hint: '子は2つ: ロゴと nav。justify-content で両端に離せます。nav もフレックスの行にできます。',
      solution: '<header class="bar">\n  <a class="logo" href="/">Komorebi</a>\n  <nav class="links"><a href="/menu">Menu</a><a href="/shops">Shops</a><a href="/jobs">Jobs</a></nav>\n</header>\n\n.bar   { display: flex; justify-content: space-between; align-items: center; }\n.links { display: flex; gap: 16px; }',
      lang: 'javascript'
    }
  },
  'css-grid': {
    quiz: [
      { q: 'grid-template-columns: 1fr 2fr 1fr; gap: 20px; コンテナー 600px。列の幅は?', o: ['150, 300, 150', '140, 280, 140', '200, 200, 200', '133, 267, 133'], a: 1,
        why: 'まず間隔を引きます: 600 − 40 = 560。140px の取り分4つで、140、280、140。' },
      { q: '項目に grid-column: 1 / 3。何列にまたがる?', o: ['3', '1', '2', '間隔によって変わる'], a: 2,
        why: '数字は列ではなくグリッド線です。線1から線3は、列1と列2をカバーします。' },
      { q: 'repeat(auto-fit, minmax(130px, 1fr))、gap 20px、コンテナー 300px。列はいくつ?', o: ['2', '1', '3', '4'], a: 0,
        why: '各列には最低 130px と間隔 20px が必要です: (300 + 20) ÷ 150 = 2.1 なので、140px の列が2つ。' },
      { q: 'スマホで grid-template-areas を使い、サイドバーを main の下に並べ替えました。何を確認すべき?', o: ['CSS ファイルが小さくなったか', 'HTML のソース順が、キーボードやスクリーンリーダーの利用者にとって今も自然か', '各エリアに z-index があるか', 'グリッドが fr ではなく px を使っているか'], a: 1,
        why: '見た目の順はソース順と違ってもかまいませんが、キーボードのフォーカスとスクリーンリーダーは HTML に従います。ソース順を論理的に保ちましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> 上に全幅のヘッダー、中央に 240px のサイドバーとメイン、下に全幅のフッターがあるページを組みます。600px 未満の画面では、ヘッダー、メイン、サイドバー、フッターの順に縦に積みます。',
      hint: 'grid-template-areas で4つのエリアに名前を付け、メディアクエリで描き直します。',
      solution: '.page {\n  display: grid; gap: 16px;\n  grid-template-columns: 240px 1fr;\n  grid-template-areas: "head head" "side main" "foot foot";\n}\nheader { grid-area: head; } aside { grid-area: side; }\nmain { grid-area: main; } footer { grid-area: foot; }\n@media (max-width: 599px) {\n  .page { grid-template-columns: 1fr;\n          grid-template-areas: "head" "main" "side" "foot"; }\n}',
      lang: 'javascript'
    }
  },
  'responsive-layout': {
    quiz: [
      { q: 'デスクトップのページを縮めたように、スマホでページが小さく見えます。最も可能性が高い原因は?', o: ['360px のメディアクエリ', 'box-sizing: border-box', 'width=device-width の viewport メタタグ', '画像の max-width'], a: 2,
        why: 'viewport タグがないと、モバイルブラウザーはページを約 980px 幅で組み立てて縮小します。' },
      { q: 'モバイルファースト: 基本の CSS は1列。768px 以上で2列を足すクエリは?', o: ['@media (max-width: 768px)', '@media (min-width: 768px)', '@media (width: 768px)', '@media screen and (orientation: landscape)'], a: 1,
        why: 'min-width はその幅以上で適用され、小さな画面の土台に足していきます。max-width はその逆です。' },
      { q: 'ルートの文字サイズは利用者設定の 20px。1.125rem は?', o: ['18px', '20px', '22.5px', '24px'], a: 2,
        why: 'rem はルートに従います: 1.125 × 20 = 22.5px。だから rem は大きな文字が必要な利用者を尊重できます。' },
      { q: 'ルート 16px で h1 { font-size: clamp(1.5rem, 1rem + 2vw, 2.5rem) }。1280px の画面での大きさは?', o: ['41.6px', '40px', '31.36px', '24px'], a: 1,
        why: '1rem + 2vw = 16 + 25.6 = 41.6px で最大の 2.5rem (40px) を超えるので、clamp は 40px にします。' }
    ],
    tryit: {
      task: '<b>あなたならどうする?</b> 商品ギャラリーをスマホで1列、640px から2列、1100px から4列にします。画像は決してはみ出さず、読み込み中にページをずらさないこと。画像1枚の HTML と CSS を書いてください。',
      hint: 'min-width のクエリでモバイルファースト。画像には max-width と本来の width、height 属性を。',
      solution: '<img src="bread-600.webp" width="600" height="400" alt="Melon pan on a tray">\n\n.gallery { display: grid; gap: 1rem; }\n@media (min-width: 640px)  { .gallery { grid-template-columns: repeat(2, 1fr); } }\n@media (min-width: 1100px) { .gallery { grid-template-columns: repeat(4, 1fr); } }\nimg { max-width: 100%; height: auto; }',
      lang: 'javascript'
    }
  }
});
