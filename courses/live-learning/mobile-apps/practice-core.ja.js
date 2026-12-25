/* Mobile Apps track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (640-point screen: 56 header, 48 + 2 × 16 button → 504 body; 1,000 products). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'one-codebase': {
    quiz: [
      { q: 'React Native は iPhone でボタンをどう表示しますか?', o: ['独自のエンジンでボタンのピクセルを描く', '本物のネイティブの iOS ビューを作る', 'WebView の中に Web ページを表示する', 'TypeScript を Swift にコンパイルする'], a: 1,
        why: 'React Native はネイティブ層を通じて、コンポーネントを本物のプラットフォームのビューに対応させます。自分でピクセルを描くのは Flutter、WebView はハイブリッドの Web アプリのやり方です。' },
      { q: 'Flutter について正しいのはどれですか?', o: ['各プラットフォームのシステムのウィジェットを使う', 'Kotlin で書く', 'エンジンが UI を自分で描くので、両方のプラットフォームで同じ見た目になる', 'Android アプリしか作れない'], a: 2,
        why: 'Flutter は Dart のコードから独自のエンジンですべてのピクセルを描くので、UI は iOS と Android で同じです。' },
      { q: 'チームがクロスプラットフォームのフレームワークを選ぶ、ビジネス上の主な理由は?', o: ['1つのコードベースと1つのチームで iOS と Android に出せる', 'アプリが常にネイティブより速く動く', 'ストアの審査が早くなる', 'ネイティブの設定がまったく要らない'], a: 0,
        why: '1つのコードベースを共有するとコストが下がり、機能も揃います。性能はたいてい十分ですが常に上ではなく、ネイティブの設定も一部残ります。' },
      { q: 'レッスンで、Android スマホの Platform.OS は何を返しますか?', o: ['"Android"', '"linux"', '"native"', '"android"'], a: 3,
        why: 'Platform.OS は小文字の文字列で、"ios" か "android" です。プラットフォーム間の小さな違いに使います。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> PocketPantry は、iOS では「端からスワイプして戻る」、Android では「戻るボタンを使う」と表示したいと考えています。<code>Platform.OS</code> で文字を選ぶ小さなコンポーネントを書きましょう。',
      hint: 'Platform.OS を "ios" と比べます。Platform.select も使えます。',
      solution: "import { Platform, Text } from 'react-native';\n\nexport function BackHint() {\n  const hint = Platform.OS === 'ios'\n    ? 'Swipe from the edge to go back'\n    : 'Use the back button';\n  return <Text>{hint}</Text>;\n}\n\n// same with Platform.select:\n// Platform.select({ ios: 'Swipe…', android: 'Use the back button' })",
      lang: 'typescript'
    }
  },
  'components-layout': {
    quiz: [
      { q: '640 ポイントの画面に、56 ポイントのヘッダーと、四方に 16 ポイントの余白がある 48 ポイントのボタンがあります。本体は flex: 1 です。本体の高さは?', o: ['536', '504', '568', '520'], a: 1,
        why: 'ボタンには 48 + 16 + 16 = 80 ポイント必要です。640 − 56 − 80 = 504。536 は余白を忘れています。' },
      { q: 'React Native の flexDirection の既定は?', o: ['"row"', '"row-reverse"', '"column"', '既定はない'], a: 2,
        why: 'React Native の既定は "column" なので、子は上から下に積まれます。Web の CSS flexbox の既定は "row" です。' },
      { q: 'Text なしで <View>Hello</View> と書きました。どうなりますか?', o: ['React Native がエラーを出す: 文字は Text コンポーネントの中に必要', 'Hello が既定のフォントで表示される', 'Hello は Android でだけ表示される', 'View が文字に合わせて大きくなる'], a: 0,
        why: 'React Native ではすべての文字列を Text に入れる必要があります。View は文字を直接持てません。' },
      { q: '2つの兄弟が flex: 1 と flex: 3 で、空きは 400 ポイントです。2つ目の高さは?', o: ['100', '200', '400', '300'], a: 3,
        why: '空きは比率で分けられます。1 + 3 = 4 つ分なので、2つ目は 3 / 4 × 400 = 300 です。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> 商品カードの価格の行を作りましょう。名前は左、価格は右、1行で、余白は 12 ポイントです。それから、同じ 56 ポイントのヘッダーとボタン用の 80 ポイントがある 700 ポイントの画面で、flex: 1 の本体の高さを答えます。',
      hint: 'flexDirection: "row" と justifyContent: "space-between"。高さは固定の部分を引きます。',
      solution: "import { View, Text, StyleSheet } from 'react-native';\n\nexport function PriceRow() {\n  return (\n    <View style={s.row}>\n      <Text>Miso 750 g</Text>\n      <Text>¥398</Text>\n    </View>\n  );\n}\n\nconst s = StyleSheet.create({\n  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 12 },\n});\n\n// body on a 700-point screen: 700 - 56 - 80 = 564 points",
      lang: 'typescript'
    }
  },
  'state-lists': {
    quiz: [
      { q: 'setCount(1) を呼んだ直後に何が起きますか?', o: ['変数が変わるだけで、画面は次のタップで更新される', 'React がコンポーネントを再描画し、変わったところを更新する', 'アプリ全体が再起動する', '親の props が変わる'], a: 1,
        why: '状態を設定すると再描画が予約されます。React は関数をもう一度実行して比べ、変わったネイティブビューだけを更新します。' },
      { q: '1,000 商品で FlatList が ScrollView + map より良いのはなぜですか?', o: ['項目を並べ替えてくれる', 'サーバーからデータを読み込む', '画面の近くの行だけをマウントする', '画像を自動でキャッシュする'], a: 2,
        why: 'FlatList は仮想化します。表示領域から遠い行はマウントされません。ScrollView + map は 1,000 行すべてを一度に作ります。' },
      { q: '並べ替えや絞り込みがある商品の行に一番よいキーは?', o: ['商品の id', '配列の index', 'Math.random()', '商品名と価格'], a: 0,
        why: '安定した一意の id なら、変化があっても React は各行を対応づけられます。index は順番が変わると変わり、ランダムなキーはすべての行を作り直させます。' },
      { q: 'count は 1 です。ユーザーがとてもすばやく3回タップし、毎回 setCount(c => c + 1) が動きます。その後の count は?', o: ['2', '1', '3', '4'], a: 3,
        why: '関数の形は常に最新の値を受け取るので、3回の更新で3増えます: 1 → 4。setCount(count + 1) だと古い count を読むことがあります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> <code>Favourites</code> 画面を書きましょう。商品の FlatList で、各行にハートのボタンがあります。ハートをタップすると、状態に持つお気に入りの集合にその商品の id を追加または削除し、ヘッダーにお気に入りの数を表示します。',
      hint: 'useState に Set<string>(または string[])を持ちます。切り替えには関数の形を、id には keyExtractor を使います。',
      solution: "import { useState } from 'react';\nimport { FlatList, Pressable, Text } from 'react-native';\n\ntype Item = { id: string; name: string };\n\nexport function Favourites({ items }: { items: Item[] }) {\n  const [favs, setFavs] = useState<Set<string>>(new Set());\n  const toggle = (id: string) =>\n    setFavs(prev => {\n      const next = new Set(prev);\n      next.has(id) ? next.delete(id) : next.add(id);\n      return next;                 // a new Set, so React sees the change\n    });\n  return (\n    <FlatList\n      data={items}\n      keyExtractor={it => it.id}\n      extraData={favs}\n      ListHeaderComponent={<Text>Favourites: {favs.size}</Text>}\n      renderItem={({ item }) => (\n        <Pressable onPress={() => toggle(item.id)}>\n          <Text>{favs.has(item.id) ? '♥' : '♡'} {item.name}</Text>\n        </Pressable>\n      )}\n    />\n  );\n}",
      lang: 'typescript'
    }
  }
});
