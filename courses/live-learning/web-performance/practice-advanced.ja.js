/* Web Performance track: "Check yourself" quizzes and "Try it" tasks for the Advanced (adv) lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cls-shifts': {
    quiz: [
      { q: 'あるシフトの影響の割合は 0.7、距離の割合は 0.2 です。レイアウトシフトのスコアは？',
        o: ['0.9', '0.5', '0.14', '0.35'], a: 2,
        why: 'スコアは影響 × 距離です: 0.7 × 0.2 = 0.14。' },
      { q: '0.14（1.2 s）と 0.05（2.0 s）のシフトが 1 つのウィンドウ、0.03（4.6 s）が別のウィンドウです。CLS は？',
        o: ['0.19', '0.22', '0.14', '0.03'], a: 0,
        why: 'CLS はすべてのシフトの合計ではなく、最大のセッションウィンドウです: 0.14 + 0.05 = 0.19 が 0.03 より大きいです。' },
      { q: '4.6 s のシフトが新しいセッションウィンドウを始めたのはなぜですか？',
        o: ['ウィンドウは必ず 4 s で終わるから', '前のシフトから 1 s 以上空いたから', 'フォントが原因だったから', '0.05 より小さかったから'], a: 1,
        why: 'ウィンドウは 1 s を超える間隔が空くか、5 s に達すると終わります。4.6 − 2.0 = 2.6 s です。' },
      { q: 'ユーザーがボタンをタップした直後に、メニューが開いてコンテンツを押し下げます。CLS に数えますか？',
        o: ['はい、すべてのシフトを数える', 'モバイルのときだけ', '0.1 より大きいときだけ', 'いいえ、ユーザー入力から 500 ms 以内のシフトは除外される'], a: 3,
        why: 'そのシフトには <code>hadRecentInput</code> が付きます。ユーザーは変化を予想していました。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>[{ t, value }]</code>（時間は ms）を受け取り、セッションウィンドウで CLS を返す <code>cls(shifts)</code> を書いてください。1000 ms を超える間隔の後、またはウィンドウが 5000 ms を超えるときに新しいウィンドウを始めます。レッスンの 3 つのシフトで試しましょう。',
      hint: 'ウィンドウの開始時刻、最後のシフトの時刻、合計の途中経過を記録し、見た中で最大の合計を残します。',
      solution: [
        'function cls(shifts) {',
        '  let sum = 0, worst = 0, first = -Infinity, last = -Infinity;',
        '  for (const s of shifts) {',
        '    if (s.t - last > 1000 || s.t - first > 5000) { sum = 0; first = s.t; }',
        '    sum += s.value; last = s.t;',
        '    worst = Math.max(worst, sum);',
        '  }',
        '  return Math.round(worst * 100) / 100;',
        '}',
        'console.log(cls([{ t: 1200, value: 0.14 }, { t: 2000, value: 0.05 }, { t: 4600, value: 0.03 }]));  // 0.19'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'js-budget': {
    quiz: [
      { q: 'バンドルは 440 KB、予算は 200 KB です。レッスンの中で、コードを移すのではなく完全に削除した変更はどれですか？',
        o: ['管理画面を import() に移す', 'date-lib を Intl.DateTimeFormat に置き換える', 'グラフを見えたときに読み込む', '遅延チャンクをプリフェッチする'], a: 1,
        why: 'Intl はブラウザに組み込まれているので、70 KB のライブラリは消えます。管理画面とグラフは遅延チャンクとして残っています。' },
      { q: 'JavaScript がダウンロードサイズ以上にコストがかかるのはなぜですか？',
        o: ['圧縮されることがないから', '2 回ダウンロードしなければならないから', 'メインスレッドでパース・コンパイル・実行しなければならないから', 'ブラウザは 1 分しかキャッシュしないから'], a: 2,
        why: 'JavaScript の実行中はメインスレッドがふさがり、描画と入力が遅れます。遅いスマートフォンではこのコストが大きく増えます。' },
      { q: '動的な <code>import(\'./admin.js\')</code> は何をしますか？',
        o: ['その行が実行されたときだけ、admin.js を別のチャンクとして読み込む', 'admin.js をメインのバンドルにインライン化する', 'admin.js から未使用のコードを削除する', 'admin.js を Web Worker で実行する'], a: 0,
        why: 'バンドラーは動的 import を必要時に読み込む別チャンクに変え、初期バンドルを小さくします。' },
      { q: '機能を遅延チャンクに移す主な欠点は何ですか？',
        o: ['ページが必ず大きくなる', 'ツリーシェイキングが効かなくなる', 'そのチャンクのキャッシュが無効になる', 'その機能を最初に使うときにダウンロードを待つ'], a: 3,
        why: 'コストは使う瞬間に移ります。アイドル時やホバー時にプリフェッチすれば、ほとんど隠せます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>checkBudget(modules, budgetKb)</code> を書いてください。各モジュールは <code>{ name, kb, lazy }</code> です。初期サイズ（遅延でないモジュールだけ）、予算内かどうか、次に見るべき最大の初期モジュールを返します。',
      hint: '遅延モジュールを除き、残りを合計して、サイズ順に並べます。',
      solution: [
        'function checkBudget(modules, budgetKb) {',
        '  const initial = modules.filter((m) => !m.lazy);',
        '  const kb = initial.reduce((s, m) => s + m.kb, 0);',
        '  const biggest = [...initial].sort((a, b) => b.kb - a.kb)[0]?.name;',
        '  return { kb, ok: kb <= budgetKb, biggest };',
        '}',
        'console.log(checkBudget([',
        "  { name: 'framework', kb: 45 }, { name: 'app core', kb: 60 },",
        "  { name: 'chart-lib', kb: 140, lazy: true }, { name: 'polyfills', kb: 5 },",
        '], 200));  // { kb: 110, ok: true, biggest: "app core" }'
      ].join('\n'),
      lang: 'javascript'
    }
  },

  'images-fonts': {
    quiz: [
      { q: 'デバイスピクセル比 2 のスマートフォンで、画像が幅 400 CSS px で表示されます。srcset には 480w、800w、1200w、1600w があります。ブラウザに必要なファイルは？',
        o: ['480w', '1200w', '1600w', '800w'], a: 3,
        why: '400 × 2 = 800 デバイスピクセルなので、くっきり見える最小のファイルは 800w です。' },
      { q: '<code>loading="lazy"</code> を付けてはいけない画像はどれですか？',
        o: ['LCP 要素になりそうなヒーロー画像', 'ページのずっと下の商品写真', 'フッターの画像', '閉じたタブパネル内のサムネイル'], a: 0,
        why: '遅延読み込みはリクエストをレイアウトまで遅らせます。LCP 画像ではロード遅延が増えます。' },
      { q: '@font-face の <code>unicode-range</code> は何をしますか？',
        o: ['フォントを WOFF2 に変換する', 'フォントを HTML より先に読み込む', 'ページがその範囲の文字を使うときだけファイルがダウンロードされる', 'フォントをラテン文字だけに制限する'], a: 2,
        why: '大きな日本語フォントは多数の断片に分けられ、各ページは必要な断片だけをダウンロードします。' },
      { q: '画像に <code>width</code> と <code>height</code> の属性を付けるのはなぜですか？',
        o: ['ファイルが小さくなるから', '画像が届く前にブラウザが正しい場所を確保でき、何もずれないから', 'AVIF に必要だから', '遅延読み込みが有効になるから'], a: 1,
        why: '縦横比が最初から分かれば、画像が届いてもレイアウトは変わらず、CLS を守れます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>widths</code> の中で <code>cssWidth × dpr</code> 以上の最小の幅を返し、十分な大きさがなければ最大の幅を返す <code>pickWidth(cssWidth, dpr, widths)</code> を書いてください。400 px で DPR 2 と 3 を試しましょう。',
      hint: '幅を並べ替えてから <code>find</code> を使い、見つからなければ最後の要素を返します。',
      solution: [
        'function pickWidth(cssWidth, dpr, widths) {',
        '  const need = cssWidth * dpr;',
        '  const sorted = [...widths].sort((a, b) => a - b);',
        '  return sorted.find((w) => w >= need) ?? sorted[sorted.length - 1];',
        '}',
        'console.log(pickWidth(400, 2, [480, 800, 1200, 1600]));  // 800',
        'console.log(pickWidth(400, 3, [480, 800, 1200, 1600]));  // 1200'
      ].join('\n'),
      lang: 'javascript'
    }
  }
});
