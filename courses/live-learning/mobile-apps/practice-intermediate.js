/* Mobile Apps track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (retry waits 1 s, 2 s, 4 s = 7 s over 4 tries). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'navigation': {
    quiz: [
      { q: 'The stack is [Home, Product 42]. The user presses the Android back button. What is the stack now?', o: ['[Home, Product 42, Home]', '[Product 42]', '[Home]', '[] and the app closes'], a: 2,
        why: 'Back pops the top screen, leaving Home. A new Home is not pushed, and the app only closes when the stack has one screen left.' },
      { q: 'After a successful login, why call router.replace(\'/\') instead of router.push(\'/\')?', o: ['So the login screen leaves the history and Back cannot return to it', 'replace is faster than push', 'push does not work with tabs', 'replace also clears the user\'s data'], a: 0,
        why: 'replace swaps the current screen. With push, the login form would stay underneath and Back would show it again.' },
      { q: 'With Expo Router, which file handles /product/42?', o: ['app/product.tsx', 'app/product/42.tsx', 'app/(tabs)/product.tsx', 'app/product/[id].tsx'], a: 3,
        why: 'Square brackets mark a dynamic segment. [id].tsx matches /product/42 and receives id = "42".' },
      { q: 'What type does id have in useLocalSearchParams for /product/42?', o: ['number', 'string', 'bigint', 'It depends on the device'], a: 1,
        why: 'URL params are always strings. Convert with Number(id) before maths or comparisons with numbers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add an order history: a list screen at <code>/orders</code> and a detail screen at <code>/orders/[orderId]</code>. Tapping a row opens the detail; the detail shows the order number as a number, and a "Done" button goes back.',
      hint: 'Two files under app/orders/. Use Link or router.push for the row, useLocalSearchParams and Number() in the detail, router.back() for Done.',
      solution: "// app/orders/index.tsx\nimport { Link } from 'expo-router';\nimport { Text, View } from 'react-native';\n\nexport default function Orders() {\n  return (\n    <View>\n      {[1041, 1042].map(id => (\n        <Link key={id} href={`/orders/${id}`}><Text>Order #{id}</Text></Link>\n      ))}\n    </View>\n  );\n}\n\n// app/orders/[orderId].tsx\nimport { router, useLocalSearchParams } from 'expo-router';\nimport { Button, Text } from 'react-native';\n\nexport default function OrderDetail() {\n  const { orderId } = useLocalSearchParams<{ orderId: string }>();\n  const n = Number(orderId);            // \"1042\" → 1042\n  return (\n    <>\n      <Text>Order #{n}</Text>\n      <Button title=\"Done\" onPress={() => router.back()} />\n    </>\n  );\n}",
      lang: 'typescript'
    }
  },
  'offline-data': {
    quiz: [
      { q: 'fetchWithRetry tries 4 times and waits 1000 × 2^i ms between tries. How long does it wait in total before it gives up?', o: ['4 s', '15 s', '7 s', '8 s'], a: 2,
        why: 'Three waits between four tries: 1 + 2 + 4 = 7 seconds. 15 s would be four waits (1 + 2 + 4 + 8).' },
      { q: 'The phone is offline and a saved copy of the list exists. What should the screen show?', o: ['The saved list, marked as a saved copy', 'An error screen with a retry button', 'A spinner until the network returns', 'An empty list'], a: 0,
        why: 'Show what you have. The error state is for when there is nothing to show at all.' },
      { q: 'Where should a login token be stored?', o: ['AsyncStorage', 'A global variable', 'In the URL of each request', 'Secure storage such as Keychain / Keystore (for example expo-secure-store)'], a: 3,
        why: 'AsyncStorage is plain, unencrypted storage. Secrets belong in the platform\'s secure store.' },
      { q: 'Why wait longer after each failure instead of retrying at once in a loop?', o: ['Phones cannot send two requests in a row', 'It gives a weak network and a busy server time to recover, and saves battery', 'The app store requires it', 'It makes the first request faster'], a: 1,
        why: 'Exponential backoff spreads retries out. Instant retry loops drain the battery and can overload a server that is already struggling.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>useProducts()</code>: a hook that returns one state of type <code>{kind:"loading"} | {kind:"ok", items, fromCache} | {kind:"error", message}</code>. It shows the saved copy first, then fetches fresh data and saves it.',
      hint: 'useEffect with an async function inside; AsyncStorage.getItem first, then fetch, then setItem. Only set the error state when nothing was cached.',
      solution: "import { useEffect, useState } from 'react';\nimport AsyncStorage from '@react-native-async-storage/async-storage';\n\ntype Item = { id: string; name: string; yen: number };\ntype State =\n  | { kind: 'loading' }\n  | { kind: 'ok'; items: Item[]; fromCache: boolean }\n  | { kind: 'error'; message: string };\n\nexport function useProducts(url: string) {\n  const [state, setState] = useState<State>({ kind: 'loading' });\n  useEffect(() => {\n    let alive = true;\n    (async () => {\n      const cached = await AsyncStorage.getItem('products');\n      if (cached && alive) setState({ kind: 'ok', items: JSON.parse(cached), fromCache: true });\n      try {\n        const res = await fetch(url);\n        if (!res.ok) throw new Error(String(res.status));\n        const items: Item[] = await res.json();\n        if (alive) setState({ kind: 'ok', items, fromCache: false });\n        await AsyncStorage.setItem('products', JSON.stringify(items));\n      } catch {\n        if (!cached && alive) setState({ kind: 'error', message: 'Offline. Pull to retry.' });\n      }\n    })();\n    return () => { alive = false; };\n  }, [url]);\n  return state;\n}",
      lang: 'typescript'
    }
  },
  'flutter-widgets': {
    quiz: [
      { q: 'In a StatefulWidget, where does the count value live so it survives rebuilds?', o: ['In the widget\'s constructor', 'In the State object', 'In a global variable', 'In build()'], a: 1,
        why: 'Widgets are rebuilt often and are immutable. The State object stays alive between builds and holds the data.' },
      { q: 'What does setState(() => count++) do?', o: ['Changes count and schedules build() to run again', 'Saves count to disk', 'Restarts the app', 'Changes count but never updates the screen'], a: 0,
        why: 'setState updates the state and marks the widget dirty, so Flutter calls build() again on the next frame.' },
      { q: 'Why mark const Text(\'PocketPantry\') as const?', o: ['It makes the text bold', 'It is required for all Text widgets', 'It stops the user editing it', 'The widget is created once, and Flutter can skip it during rebuilds'], a: 3,
        why: 'A const widget is a single compile-time instance. When Flutter sees the same instance it skips rebuilding that subtree.' },
      { q: 'You change a button label and save while the app runs with count = 1. After hot reload, what is count?', o: ['0, because the app restarted', 'It depends on the platform', '1, because hot reload keeps the state', 'null'], a: 2,
        why: 'Hot reload injects the new code and keeps State objects. Hot restart would reset count to 0.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a Flutter <code>QuantityPicker</code>: a minus button, the quantity, and a plus button in a Row. The quantity starts at 1 and never goes below 1 or above 9.',
      hint: 'A StatefulWidget with int qty = 1; each button calls setState. Disable a button with onPressed: null at the limit.',
      solution: "import 'package:flutter/material.dart';\n\nclass QuantityPicker extends StatefulWidget {\n  const QuantityPicker({super.key});\n  @override\n  State<QuantityPicker> createState() => _QuantityPickerState();\n}\n\nclass _QuantityPickerState extends State<QuantityPicker> {\n  int qty = 1;\n\n  @override\n  Widget build(BuildContext context) {\n    return Row(mainAxisSize: MainAxisSize.min, children: [\n      IconButton(\n        icon: const Icon(Icons.remove),\n        onPressed: qty > 1 ? () => setState(() => qty--) : null,\n      ),\n      Text('$qty'),\n      IconButton(\n        icon: const Icon(Icons.add),\n        onPressed: qty < 9 ? () => setState(() => qty++) : null,\n      ),\n    ]);\n  }\n}",
      lang: 'java'
    }
  }
});
