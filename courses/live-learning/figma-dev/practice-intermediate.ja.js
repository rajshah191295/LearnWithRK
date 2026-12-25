/* Figma for Developers track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons (intermediate.js). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'fd-auto-layout': {
    quiz: [
      { q: 'オートレイアウトのフレームの間隔が 8 です。一番すっきりした CSS は？',
        o: ['すべての子に margin-right: 8px', 'flex コンテナに gap: 8px', 'すべての子に padding: 8px', 'letter-spacing: 8px'], a: 1,
        why: 'gap は要素の間にだけスペースを入れます。Figma の間隔とまったく同じです。子のマージンだと、最後の要素の後ろにもスペースが付きます。' },
      { q: '幅 24、64、28 の要素、左右のパディング 16、間隔 8。hug するフレームの幅は？',
        o: ['148', '156', '180', '164'], a: 3,
        why: '16 + 24 + 64 + 28 + 8 + 8 + 16 = 164。要素3つに間隔は2つ、パディングは両側。' },
      { q: '間隔モードが<b>自動</b>です。合う CSS は？',
        o: ['justify-content: space-between', 'align-items: stretch', 'flex-wrap: wrap', 'gap: auto'], a: 0,
        why: '自動の間隔は、要素を端まで押し広げて、間を均等にします。つまり space-between です。' },
      { q: 'デザイナーがツールバーを横から縦に変えました。CSS で何が変わりますか？',
        o: ['flex の代わりに display: block', 'すべての子に width: 100%', 'flex-direction: column', '間隔をマージンにしなければならない'], a: 2,
        why: '同じ間隔とパディングのまま Flexbox です。変わるのは方向だけで、row から column になります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 「Chip row」フレーム: 横方向のオートレイアウト、間隔 6、パディング 4 · 8、配置は中央、間隔モードは詰める、幅は hug。中身はアイコン（幅 16）、ラベル（幅 48）、閉じるボタン（幅 16）。CSS とフレームの幅を書いてください。',
      hint: 'パネルの設定を1つずつ Flexbox の1行に対応させます。幅は、両側のパディング、要素、2つの間隔を足します。',
      solution: '.chip-row {\n  display: flex;\n  flex-direction: row;\n  gap: 6px;\n  padding: 4px 8px;\n  align-items: center;\n  width: fit-content;   /* hug */\n}\n\n幅 = 8 + 16 + 48 + 16 + 6 + 6 + 8 = 108 px。',
      lang: 'notes'
    }
  },
  'fd-resizing': {
    quiz: [
      { q: '子が<b>コンテナに合わせて拡大</b>（fill）になっています。一番合う CSS は？',
        o: ['width: 100%', 'flex: 1; min-width: 0', 'width: auto', 'position: absolute'], a: 1,
        why: 'fill は、他の子のあとの空きスペースを分け合います。つまり flex: 1。width: 100% だと他の子を押し出してしまいます。' },
      { q: 'フレーム 360、左右のパディング 8、アイコン 24、ボタン 72、間隔 8 が2つ。fill の入力欄の幅は？',
        o: ['232', '256', '264', '288'], a: 0,
        why: '360 − (16 + 24 + 72 + 16) = 360 − 128 = 232.' },
      { q: 'フレームが 520 に広がり、入力欄の最大幅は 320 です。余ったスペースはどうなりますか？',
        o: ['代わりにボタンが大きくなる', '代わりにアイコンが大きくなる', '72 px が末尾に空いたまま残る', '入力欄が最大幅を無視する'], a: 2,
        why: 'fill なら 392 になりますが、上限は 320。他の2つの子は固定か hug なので、72 px が余ります。' },
      { q: 'なぜ fill の子に <b>min-width: 0</b> を付けるのですか？',
        o: ['小さい画面で隠すため', '固定にするため', '間隔をなくすため', '長いテキストが行を広げずに縮めるようにするため'], a: 3,
        why: 'flex アイテムの初期値は min-width: auto なので、中身より小さくなりません。min-width: 0 ならテキストを省略表示できます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 表のヘッダー行（フレーム 600、左右のパディング 12、間隔 16）: チェックボックス（固定 20）、名前の列（fill）、ステータスのピル（hug、今は 80）、メニューアイコン（固定 24）。子ごとの CSS と、600 と 900 での名前の幅を書いてください。',
      hint: 'fill の子以外をすべて足し、フレームの幅から引きます。',
      solution: '.row { display: flex; gap: 16px; padding: 0 12px; }\n.check { width: 20px; flex: none; }\n.name { flex: 1; min-width: 0; }\n.status { /* hug: 自然な幅 */ }\n.menu { width: 24px; flex: none; }\n\nその他 = 24 + 20 + 80 + 24 + 3 × 16 = 196。\n名前の幅: 600 では 404、900 では 704。',
      lang: 'notes'
    }
  },
  'fd-components': {
    quiz: [
      { q: 'デザイナーが<b>メインコンポーネント</b>を編集します。テキストをオーバーライドしたインスタンスはどうなりますか？',
        o: ['更新され、テキストは失われる', '更新され、テキストは残る', '更新されない', '新しいバリアントになる'], a: 1,
        why: 'インスタンスはメインの変更を受け取り、ラベルのようなオーバーライドは残ります。' },
      { q: 'ボタンのセットが Type（2）× Size（2）× State（3）。バリアントはいくつ？',
        o: ['7', '6', '12', '4'], a: 2,
        why: '選択肢はかけ算です: 2 × 2 × 3 = 12。だから状態はコードに任せることが多いのです。' },
      { q: '<b>children</b> や <b>label</b> の prop に一番よく対応する Figma のプロパティは？',
        o: ['テキストプロパティ', 'ブール値プロパティ', 'インスタンスの入れ替え', 'バリアントプロパティ'], a: 0,
        why: 'テキストプロパティは編集できるラベルの文字列です。ブール値はレイヤーの表示・非表示、インスタンスの入れ替えは入れ子のコンポーネントを選びます。' },
      { q: '画面上の「ボタン」の1つが<b>デタッチ</b>されたインスタンスです。あなたにとってどういう意味？',
        o: ['一番新しいバージョンである', '二重にリンクされている', '見落としていたバリアントである',
          'もうメインに従わないので、見た目が古いかもしれない'], a: 3,
        why: 'デタッチするとただのフレームになります。特別扱いで作る前に、デザイナーに確認しましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 「Alert」コンポーネントセットには Type: info | success | error、ブール値 "Show close"、テキスト "Message"、インスタンスの入れ替え "Icon" があります。コードのコンポーネントの props（名前と許される値）を書き、Figma のバリアントから外せそうなものを答えてください。',
      hint: 'Figma のプロパティは、それぞれ同じ名前の prop になります。コードが自分で決められることを考えましょう。',
      solution: 'type Props = {\n  type: "info" | "success" | "error";  // バリアント\n  showClose?: boolean;                    // ブール値プロパティ\n  message: string;                        // テキストプロパティ\n  icon?: IconName;                        // インスタンスの入れ替え\n};\n\nアイコンはコードで type から決められるので、デザイナーが手で入れ替える必要はないかもしれません。',
      lang: 'notes'
    }
  }
});
