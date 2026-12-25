/* Mobile Apps track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (retry waits 1 s, 2 s, 4 s = 7 s over 4 tries). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'navigation': {
    quiz: [
      { q: 'スタックは [Home, Product 42] です。ユーザーが Android の戻るボタンを押しました。スタックはどうなりますか?', o: ['[Home, Product 42, Home]', '[Product 42]', '[Home]', '[] になりアプリが閉じる'], a: 2,
        why: '戻るは一番上の画面を pop し、Home が残ります。新しい Home は push されず、アプリが閉じるのはスタックに1画面しか残っていないときだけです。' },
      { q: 'ログイン成功後、router.push(\'/\') ではなく router.replace(\'/\') を呼ぶのはなぜですか?', o: ['ログイン画面が履歴から外れ、戻るでそこへ戻れないようにするため', 'replace は push より速い', 'push はタブでは動かない', 'replace はユーザーのデータも消す'], a: 0,
        why: 'replace は今の画面を入れ替えます。push だとログインフォームが下に残り、戻るでまた表示されます。' },
      { q: 'Expo Router で /product/42 を扱うファイルは?', o: ['app/product.tsx', 'app/product/42.tsx', 'app/(tabs)/product.tsx', 'app/product/[id].tsx'], a: 3,
        why: '角かっこは動的なセグメントを表します。[id].tsx は /product/42 に一致し、id = "42" を受け取ります。' },
      { q: '/product/42 の useLocalSearchParams で、id の型は?', o: ['number', 'string', 'bigint', '端末によって違う'], a: 1,
        why: 'URL のパラメーターは常に文字列です。計算や数値との比較の前に Number(id) で変換します。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> 注文履歴を追加しましょう。<code>/orders</code> に一覧画面、<code>/orders/[orderId]</code> に詳細画面を作ります。行をタップすると詳細が開き、詳細は注文番号を数値として表示し、「完了」ボタンで戻ります。',
      hint: 'app/orders/ の下に2つのファイル。行には Link か router.push、詳細では useLocalSearchParams と Number()、完了には router.back() を使います。',
      solution: "// app/orders/index.tsx\nimport { Link } from 'expo-router';\nimport { Text, View } from 'react-native';\n\nexport default function Orders() {\n  return (\n    <View>\n      {[1041, 1042].map(id => (\n        <Link key={id} href={`/orders/${id}`}><Text>Order #{id}</Text></Link>\n      ))}\n    </View>\n  );\n}\n\n// app/orders/[orderId].tsx\nimport { router, useLocalSearchParams } from 'expo-router';\nimport { Button, Text } from 'react-native';\n\nexport default function OrderDetail() {\n  const { orderId } = useLocalSearchParams<{ orderId: string }>();\n  const n = Number(orderId);            // \"1042\" → 1042\n  return (\n    <>\n      <Text>Order #{n}</Text>\n      <Button title=\"Done\" onPress={() => router.back()} />\n    </>\n  );\n}",
      lang: 'typescript'
    }
  },
  'offline-data': {
    quiz: [
      { q: 'fetchWithRetry は4回試し、試行の間に 1000 × 2^i ms 待ちます。あきらめるまでに合計で何秒待ちますか?', o: ['4 s', '15 s', '7 s', '8 s'], a: 2,
        why: '4回の試行の間に待ちは3回: 1 + 2 + 4 = 7 秒。15 秒は待ちが4回(1 + 2 + 4 + 8)の場合です。' },
      { q: 'スマホがオフラインで、リストの保存したコピーがあります。画面は何を表示すべきですか?', o: ['保存したリストを、保存したコピーの印つきで', '再試行ボタンつきのエラー画面', 'ネットワークが戻るまでスピナー', '空のリスト'], a: 0,
        why: 'あるものを見せます。error の状態は、見せるものがまったくないときのためのものです。' },
      { q: 'ログインのトークンはどこに保存すべきですか?', o: ['AsyncStorage', 'グローバル変数', '各リクエストの URL の中', 'Keychain / Keystore のような安全な保存領域(例: expo-secure-store)'], a: 3,
        why: 'AsyncStorage は暗号化されていない普通の保存領域です。秘密情報はプラットフォームの安全な保存領域に置きます。' },
      { q: '失敗のたびにすぐループで再試行せず、待ち時間を延ばすのはなぜですか?', o: ['スマホはリクエストを続けて2回送れない', '弱いネットワークや忙しいサーバーに回復の時間を与え、バッテリーも節約できる', 'アプリストアが求めている', '最初のリクエストが速くなる'], a: 1,
        why: '指数バックオフは再試行を分散させます。すぐに再試行するループはバッテリーを減らし、すでに苦しいサーバーをさらに過負荷にします。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> <code>useProducts()</code> を書きましょう。<code>{kind:"loading"} | {kind:"ok", items, fromCache} | {kind:"error", message}</code> 型の状態を1つ返すフックです。まず保存したコピーを見せ、それから新しいデータを取得して保存します。',
      hint: '中に async 関数を持つ useEffect。まず AsyncStorage.getItem、次に fetch、そして setItem。何もキャッシュがないときだけ error の状態にします。',
      solution: "import { useEffect, useState } from 'react';\nimport AsyncStorage from '@react-native-async-storage/async-storage';\n\ntype Item = { id: string; name: string; yen: number };\ntype State =\n  | { kind: 'loading' }\n  | { kind: 'ok'; items: Item[]; fromCache: boolean }\n  | { kind: 'error'; message: string };\n\nexport function useProducts(url: string) {\n  const [state, setState] = useState<State>({ kind: 'loading' });\n  useEffect(() => {\n    let alive = true;\n    (async () => {\n      const cached = await AsyncStorage.getItem('products');\n      if (cached && alive) setState({ kind: 'ok', items: JSON.parse(cached), fromCache: true });\n      try {\n        const res = await fetch(url);\n        if (!res.ok) throw new Error(String(res.status));\n        const items: Item[] = await res.json();\n        if (alive) setState({ kind: 'ok', items, fromCache: false });\n        await AsyncStorage.setItem('products', JSON.stringify(items));\n      } catch {\n        if (!cached && alive) setState({ kind: 'error', message: 'Offline. Pull to retry.' });\n      }\n    })();\n    return () => { alive = false; };\n  }, [url]);\n  return state;\n}",
      lang: 'typescript'
    }
  },
  'flutter-widgets': {
    quiz: [
      { q: 'StatefulWidget で、作り直しを越えて残るよう count の値を置く場所は?', o: ['ウィジェットのコンストラクター', 'State オブジェクト', 'グローバル変数', 'build() の中'], a: 1,
        why: 'ウィジェットは頻繁に作り直され、不変です。State オブジェクトは build の間も生き続け、データを持ちます。' },
      { q: 'setState(() => count++) は何をしますか?', o: ['count を変え、build() がもう一度動くよう予約する', 'count をディスクに保存する', 'アプリを再起動する', 'count を変えるが、画面は更新しない'], a: 0,
        why: 'setState は状態を更新してウィジェットに作り直しの印をつけるので、Flutter は次のフレームで build() をもう一度呼びます。' },
      { q: 'const Text(\'PocketPantry\') に const を付けるのはなぜですか?', o: ['文字が太字になる', 'すべての Text ウィジェットに必須', 'ユーザーが編集できなくなる', 'ウィジェットが一度だけ作られ、Flutter は作り直しのときに飛ばせる'], a: 3,
        why: 'const のウィジェットはコンパイル時の1つのインスタンスです。同じインスタンスだとわかると、Flutter はそのサブツリーの作り直しを飛ばします。' },
      { q: 'count = 1 で動いているアプリで、ボタンのラベルを変えて保存しました。ホットリロード後の count は?', o: ['0。アプリが再起動したから', 'プラットフォームによる', '1。ホットリロードは状態を保つから', 'null'], a: 2,
        why: 'ホットリロードは新しいコードを注入し、State オブジェクトを保ちます。ホットリスタートなら count は 0 に戻ります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> Flutter の <code>QuantityPicker</code> を書きましょう。Row の中にマイナスボタン、数量、プラスボタン。数量は 1 から始まり、1 未満にも 9 より上にもなりません。',
      hint: 'int qty = 1 を持つ StatefulWidget。各ボタンは setState を呼びます。上限・下限ではボタンを onPressed: null で無効にします。',
      solution: "import 'package:flutter/material.dart';\n\nclass QuantityPicker extends StatefulWidget {\n  const QuantityPicker({super.key});\n  @override\n  State<QuantityPicker> createState() => _QuantityPickerState();\n}\n\nclass _QuantityPickerState extends State<QuantityPicker> {\n  int qty = 1;\n\n  @override\n  Widget build(BuildContext context) {\n    return Row(mainAxisSize: MainAxisSize.min, children: [\n      IconButton(\n        icon: const Icon(Icons.remove),\n        onPressed: qty > 1 ? () => setState(() => qty--) : null,\n      ),\n      Text('$qty'),\n      IconButton(\n        icon: const Icon(Icons.add),\n        onPressed: qty < 9 ? () => setState(() => qty++) : null,\n      ),\n    ]);\n  }\n}",
      lang: 'java'
    }
  }
});
