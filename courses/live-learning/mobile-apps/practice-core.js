/* Mobile Apps track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (640-point screen: 56 header, 48 + 2 × 16 button → 504 body; 1,000 products). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'one-codebase': {
    quiz: [
      { q: 'How does React Native show a button on an iPhone?', o: ['It draws the button pixels with its own engine', 'It creates a real native iOS view for it', 'It shows a web page inside a WebView', 'It compiles the TypeScript to Swift'], a: 1,
        why: 'React Native maps components to real platform views through its native layer. Drawing its own pixels is what Flutter does; a WebView is what hybrid web apps do.' },
      { q: 'Which statement about Flutter is true?', o: ['It uses the system widgets of each platform', 'It is written in Kotlin', 'Its engine paints the UI itself, so it looks the same on both platforms', 'It can only build Android apps'], a: 2,
        why: 'Flutter renders every pixel with its own engine from Dart code, so the UI is identical on iOS and Android.' },
      { q: 'What is the main business reason teams choose a cross-platform framework?', o: ['One codebase and one team can ship to iOS and Android', 'Apps always run faster than native ones', 'App stores review them faster', 'No native setup is ever needed'], a: 0,
        why: 'Sharing one codebase cuts cost and keeps features in step. Performance is usually good enough, not always better, and some native setup remains.' },
      { q: 'In the lesson, what does Platform.OS return on an Android phone?', o: ['"Android"', '"linux"', '"native"', '"android"'], a: 3,
        why: 'Platform.OS is a lowercase string: "ios" or "android". You use it for the small differences between platforms.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> PocketPantry wants the greeting to say "Swipe from the edge to go back" on iOS and "Use the back button" on Android. Write a small component that picks the text with <code>Platform.OS</code>.',
      hint: 'Compare Platform.OS with "ios". Platform.select also works.',
      solution: "import { Platform, Text } from 'react-native';\n\nexport function BackHint() {\n  const hint = Platform.OS === 'ios'\n    ? 'Swipe from the edge to go back'\n    : 'Use the back button';\n  return <Text>{hint}</Text>;\n}\n\n// same with Platform.select:\n// Platform.select({ ios: 'Swipe…', android: 'Use the back button' })",
      lang: 'typescript'
    }
  },
  'components-layout': {
    quiz: [
      { q: 'A 640-point screen has a 56-point header, and a 48-point button with a 16-point margin on all sides. The body has flex: 1. How tall is the body?', o: ['536', '504', '568', '520'], a: 1,
        why: 'The button needs 48 + 16 + 16 = 80 points. 640 − 56 − 80 = 504. 536 forgets the margins.' },
      { q: 'What is the default flexDirection in React Native?', o: ['"row"', '"row-reverse"', '"column"', 'There is no default'], a: 2,
        why: 'React Native defaults to "column", so children stack top to bottom. On the web, CSS flexbox defaults to "row".' },
      { q: 'You write <View>Hello</View> with no Text. What happens?', o: ['React Native reports an error: text must be inside a Text component', 'Hello shows in the default font', 'Hello shows only on Android', 'The View grows to fit the text'], a: 0,
        why: 'In React Native every string must be inside a Text. A View cannot hold raw text.' },
      { q: 'Two siblings have flex: 1 and flex: 3, with 400 points of free space. How tall is the second one?', o: ['100', '200', '400', '300'], a: 3,
        why: 'The free space is shared in proportion: 1 + 3 = 4 parts, so the second gets 3 / 4 × 400 = 300.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Build a price row for a product card: the name on the left, the price on the right, on one line, with 12 points of padding. Then say how tall a flex: 1 body would be on a 700-point screen with the same 56-point header and 80 points for the button.',
      hint: 'flexDirection: "row" with justifyContent: "space-between". For the height, subtract the fixed parts.',
      solution: "import { View, Text, StyleSheet } from 'react-native';\n\nexport function PriceRow() {\n  return (\n    <View style={s.row}>\n      <Text>Miso 750 g</Text>\n      <Text>¥398</Text>\n    </View>\n  );\n}\n\nconst s = StyleSheet.create({\n  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 12 },\n});\n\n// body on a 700-point screen: 700 - 56 - 80 = 564 points",
      lang: 'typescript'
    }
  },
  'state-lists': {
    quiz: [
      { q: 'What happens right after you call setCount(1)?', o: ['Only the variable changes; the screen updates on the next tap', 'React re-renders the component and updates what changed', 'The whole app restarts', 'The props of the parent change'], a: 1,
        why: 'Setting state schedules a re-render. React runs the function again, compares, and updates only the changed native views.' },
      { q: 'Why is FlatList better than ScrollView + map for 1,000 products?', o: ['It sorts the items for you', 'It loads data from the server', 'It only mounts the rows near the screen', 'It caches images automatically'], a: 2,
        why: 'FlatList virtualizes: rows far from the viewport are not mounted. ScrollView + map creates all 1,000 rows at once.' },
      { q: 'Which key is best for rows of products that can be sorted and filtered?', o: ['The product id', 'The array index', 'Math.random()', 'The product name with the price'], a: 0,
        why: 'A stable, unique id lets React match each row across changes. The index changes when the order changes; random keys force every row to remount.' },
      { q: 'count is 1. A user taps three times very quickly, and each tap runs setCount(c => c + 1). What is count afterwards?', o: ['2', '1', '3', '4'], a: 3,
        why: 'The function form always receives the latest value, so three updates add three: 1 → 4. setCount(count + 1) could read a stale count.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a <code>Favourites</code> screen: a FlatList of products, each row with a heart button. Tapping a heart adds or removes that product id from a favourites set held in state, and a header shows how many favourites there are.',
      hint: 'Keep a Set<string> (or string[]) in useState. Use the function form to toggle, and keyExtractor for the id.',
      solution: "import { useState } from 'react';\nimport { FlatList, Pressable, Text } from 'react-native';\n\ntype Item = { id: string; name: string };\n\nexport function Favourites({ items }: { items: Item[] }) {\n  const [favs, setFavs] = useState<Set<string>>(new Set());\n  const toggle = (id: string) =>\n    setFavs(prev => {\n      const next = new Set(prev);\n      next.has(id) ? next.delete(id) : next.add(id);\n      return next;                 // a new Set, so React sees the change\n    });\n  return (\n    <FlatList\n      data={items}\n      keyExtractor={it => it.id}\n      extraData={favs}\n      ListHeaderComponent={<Text>Favourites: {favs.size}</Text>}\n      renderItem={({ item }) => (\n        <Pressable onPress={() => toggle(item.id)}>\n          <Text>{favs.has(item.id) ? '♥' : '♡'} {item.name}</Text>\n        </Pressable>\n      )}\n    />\n  );\n}",
      lang: 'typescript'
    }
  }
});
