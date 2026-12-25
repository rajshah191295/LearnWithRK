/* Mobile Apps track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (420 crashes in 20,000 sessions = 97.9%; rice 2,300 + 8% = 2,484). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'store-release': {
    quiz: [
      { q: '修正後、同じビルド番号で 2.4.0 をもう一度アップロードしました。どうなりますか?', o: ['ストアが古いバイナリを置き換える', 'アップロードが拒否される。ビルド番号は増やす必要がある', 'ユーザーは両方のバージョンを受け取る', '何も起きない。ビルド番号は任意'], a: 1,
        why: 'アップロードのたびに、より大きなビルド番号(iOS の buildNumber、Android の versionCode)が必要です。ユーザーに見えるバージョンは 2.4.0 のままでかまいません。' },
      { q: 'Apple の段階的リリースの段階は?', o: ['3日で 10%、50%、100%', '4週間で 25%、50%、75%、100%', '入力した任意の割合', '7日で 1%、2%、5%、10%、20%、50%、100%'], a: 3,
        why: 'Apple の段階的リリースは、一時停止もできる決まった7日間の段階です。割合を自分で選ぶのは Google Play の段階的公開のやり方です。' },
      { q: 'ストアの審査担当者にデモアカウントを渡すのはなぜですか?', o: ['ログインの先の機能を試せるように。渡さないと却下されることがある', '審査担当者がアプリをインストールするのに必要', 'ビルドが速くなる', '有料アプリでだけ必要'], a: 0,
        why: '審査担当者がログインを通れないと審査できず、よくある却下の理由になります。' },
      { q: '公開3日目: クラッシュフリーユーザーが 99.1% に下がりました。基準は 99.5% です。どうしますか?', o: ['続ける: 99.1% でも十分高い', 'データを増やすため 100% に飛ばす', '公開を一時停止または停止して調べる', 'ストアからアプリを削除する'], a: 2,
        why: '基準は、数字が下がったときに公開を止めるためにあります。まず止めて、それから原因を探します。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> 段階が <code>[5, 20, 50, 100]</code> の Play の段階的公開のために、TypeScript の関数 <code>nextStep(current, crashFree, gate)</code> を書きましょう。crashFree ≥ gate なら次の割合を、そうでなければ <code>"halt"</code> を返します。(20, 99.7, 99.5) と (50, 99.2, 99.5) で試します。',
      hint: '段階の配列で current の index を探し、次の要素を返します。',
      solution: "const STEPS = [5, 20, 50, 100];\n\nfunction nextStep(current: number, crashFree: number, gate = 99.5): number | 'halt' {\n  if (crashFree < gate) return 'halt';\n  const i = STEPS.indexOf(current);\n  return STEPS[Math.min(i + 1, STEPS.length - 1)];\n}\n\nconsole.log(nextStep(20, 99.7));   // 50\nconsole.log(nextStep(50, 99.2));   // \"halt\"",
      lang: 'typescript'
    }
  },
  'crash-incident': {
    quiz: [
      { q: '20,000 セッションで 420 回のクラッシュ。クラッシュフリーセッション率は?', o: ['99.58%', '95.8%', '97.9%', '98.4%'], a: 2,
        why: '1 − 420 ÷ 20,000 = 1 − 0.021 = 0.979 なので 97.9% です。' },
      { q: '段階的リリースの後、クラッシュフリーが急に下がりました。最初の行動は?', o: ['公開を停止する', 'ポストモーテムを書く', 'PriceTag コンポーネントをリファクタリングする', '全ユーザーにメールする'], a: 0,
        why: 'まず広がりを止め、それから診断します。ポストモーテムは修正の後です。' },
      { q: 'OTA(無線)アップデートで出せる修正はどれですか?', o: ['新しいネイティブのカメラライブラリを追加する', 'アプリのアイコンと権限を変える', 'React Native を新しいメジャーバージョンに上げる', 'price: null を扱う JavaScript の変更'], a: 3,
        why: 'OTA アップデートは、同じランタイムバージョンの JavaScript とアセットを置き換えます。ネイティブのコード、権限、アイコンには新しいストアビルドが必要です。' },
      { q: 'ポストモーテムを「ブレームレス」にするのは何ですか?', o: ['誰も書き残さない', '誰を罰するかではなく、システムとプロセスの何が失敗を許したかに注目する', 'マネージャーだけが参加する', 'バグを起こした人が書く'], a: 1,
        why: '責められないとき人は率直に話すので、本当の原因(テストの不足、確認されない API の変更)が直されます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> <code>PriceTag</code> を安全にしましょう。API の型は <code>price: { yen: number } | null</code> です。null なら「売り切れ」を表示し、円は Intl でフォーマットし、追加するテストケースの一覧(入力と期待する文字)を1つ書きます。',
      hint: '型に null を入れると、TypeScript が確認を強制します。Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" }) を使います。',
      solution: "type Price = { yen: number };\ntype Item = { id: string; name: string; price: Price | null };\n\nconst yen = new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' });\n\nexport function priceText(item: Item): string {\n  return item.price ? yen.format(item.price.yen) : 'Sold out';\n}\n\n// tests to add:\n// { price: { yen: 398 } }  → \"￥398\"\n// { price: { yen: 2484 } } → \"￥2,484\"\n// { price: null }          → \"Sold out\"",
      lang: 'typescript'
    }
  },
  'japan-market': {
    quiz: [
      { q: 'お米は税抜 ¥2,300 です。食品は軽減税率 8% です。アプリが表示すべき価格は?', o: ['¥2,300(税別)', '¥2,530', '¥2,484', '¥2,300.00'], a: 2,
        why: '2,300 × 1.08 = 2,484。日本では消費者向けの価格を税込で表示します。¥2,530 は標準税率 10% の場合です。' },
      { q: 'Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" }).format(2484) は何を出力しますか?', o: ['円記号と 2,484、小数点なし', '2484.00 JPY', '2.484 ¥', '¥2,484.00'], a: 0,
        why: '日常の価格で円には補助単位がないので、Intl は小数を出さず、カンマで区切ります。' },
      { q: '"Added " + qty + " items" のように文を組み立てて、部分ごとに翻訳しないのはなぜですか?', o: ['日本語には数字がない', 'スマホでは文字列の連結が遅い', '翻訳者が部分ごとに料金を取る', '語順が違うので部分が合わない。プレースホルダーつきの文全体を翻訳する'], a: 3,
        why: '日本語は語順が違います。言語ごとに1つのメッセージを用意し、数のところはプレースホルダーにします。' },
      { q: '役所のような書式で、和暦の年を求められました。2026 年は?', o: ['平成38年', '令和8年', '令和6年', '昭和101年'], a: 1,
        why: '令和は 2019 年(令和元年)に始まったので、2026 年は令和8年です。ja-JP-u-ca-japanese ロケールの Intl で計算できます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> 食品なら 8%、それ以外は 10% を加え、円未満を切り捨て、<code>"￥2,484（税込）"</code> のような日本語の文字列を返す <code>shownPrice(net, isFood)</code> を書きましょう。食品の 2,300 と食品以外の 1,000 で確かめます。(端数の扱いは事業者ごとに決めます。学習用です。公式の情報源を確認してください。)',
      hint: 'Math.floor(net * (1 + rate)) は浮動小数点でずれることがあります。先に整数のまま 100 + rate を掛けます。',
      solution: "const yen = new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' });\n\nfunction shownPrice(net: number, isFood: boolean): string {\n  const ratePct = isFood ? 8 : 10;\n  const gross = Math.floor(net * (100 + ratePct) / 100);   // whole numbers, no float drift\n  return `${yen.format(gross)}（税込）`;\n}\n\nconsole.log(shownPrice(2300, true));    // ￥2,484（税込）\nconsole.log(shownPrice(1000, false));   // ￥1,100（税込）",
      lang: 'typescript'
    }
  }
});
