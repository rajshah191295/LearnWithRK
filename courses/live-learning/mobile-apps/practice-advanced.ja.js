/* Mobile Apps track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (16.7 ms at 60 Hz, 8.3 ms at 120 Hz; 4 of 12 frames dropped). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'permissions': {
    quiz: [
      { q: '店舗検索で位置情報を求めるのに一番よいタイミングは?', o: ['最初の起動時、ホーム画面の前', 'ユーザーが「店舗を探す」をタップしたとき', '会員登録の途中、ほかの権限とまとめて', '求めない: 代わりに IP アドレスを読む'], a: 1,
        why: '価値がわかるその瞬間に文脈の中で求めると、許可が増え、ストアの審査も通りやすくなります。' },
      { q: 'iOS で Info.plist に目的の文字列がないまま位置情報を求めると、どうなりますか?', o: ['ダイアログに既定の文言が出る', '位置情報が黙って許可される', '要求は拒否されるが、アプリは普通に動き続ける', 'アプリがクラッシュする'], a: 3,
        why: 'iOS は使用目的のキーを必須にしています。ないまま求めるとアプリは終了します。Expo の config plugin が書き込んでくれます。' },
      { q: 'perm.status が "denied" で perm.canAskAgain が false です。アプリはどうすべきですか?', o: ['説明して設定を開くボタンを出し、手入力の代わりの道も用意する', 'requestForegroundPermissionsAsync をループで呼ぶ', 'アプリを閉じる', '代わりにバックグラウンドの位置情報を求める'], a: 0,
        why: 'OS はもうダイアログを出しません。変更できるのは設定でのユーザーだけで、アプリはそれなしでも動くべきです。' },
      { q: 'ユーザーはおおよその位置だけを許可しました。「最寄りの店舗」での正しい対応は?', o: ['エラーを出す: 正確な位置が必要', '正確な位置を許可するまで何度も求める', 'おおよその位置を使う。この機能には十分', 'バックグラウンドの追跡に切り替える'], a: 2,
        why: '必要な最小限だけを求めます。大まかな位置でも近くの店舗は見つかります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> レシート読み取りの <code>scanReceipt()</code> を書きましょう。呼ばれたときだけカメラを求め、許可なら <code>"ok"</code>、もう求められないなら <code>"settings"</code>、それ以外は <code>"denied"</code> を返します。<code>expo-camera</code> の <code>Camera.requestCameraPermissionsAsync()</code> を使います。',
      hint: 'findNearestStore と同じ形です。status を確認し、次に canAskAgain。',
      solution: "import { Camera } from 'expo-camera';\n\nexport async function scanReceipt(): Promise<'ok' | 'settings' | 'denied'> {\n  const perm = await Camera.requestCameraPermissionsAsync();\n  if (perm.status === 'granted') return 'ok';\n  if (!perm.canAskAgain) return 'settings';   // show \"Open Settings\"\n  return 'denied';                            // offer manual entry\n}\n\n// app.json\n// \"plugins\": [[\"expo-camera\", {\n//   \"cameraPermission\": \"PocketPantry uses the camera to scan receipts.\"\n// }]]",
      lang: 'typescript'
    }
  },
  'frame-budget': {
    quiz: [
      { q: '120 Hz の画面で1フレームに使える時間は?', o: ['16.7 ms', '8.3 ms', '12 ms', '33.3 ms'], a: 1,
        why: '1000 ms ÷ 120 ≈ 8.3 ms。16.7 ms は 60 Hz、33.3 ms は 30 Hz の予算です。' },
      { q: 'リストがコンポーネント本体の中で 5,000 件を絞り込んで並べ替えています。一番簡単な直し方は?', o: ['[items, query] を指定して useMemo で包む', 'setTimeout の中に移す', 'FlatList の代わりに ScrollView を使う', '状態の変数を増やす'], a: 0,
        why: 'useMemo は入力が変わるまで結果を保つので、関係のない再描画では重い処理が省かれます。' },
      { q: 'JS スレッドが忙しいとアニメーションがカクつくのはなぜで、何が効きますか?', o: ['GPU が遅すぎる。解像度を下げる', 'アニメーションは常に 30 Hz が必要。打つ手はない', '画像が大きすぎる。圧縮する', 'フレームを JS で計算している。Reanimated で UI スレッドで動かす'], a: 3,
        why: 'アニメーションの各フレームを JS スレッドで計算していると、長い JS の処理がそれを止めます。Reanimated の worklet は UI スレッドで動きます。' },
      { q: 'パフォーマンスはどこで測るべきですか?', o: ['開発モードの iOS シミュレーター', '開発モードで console.time だけ', '実際の中くらいの端末で、リリースビルド', 'オフィスで一番速いスマホ'], a: 2,
        why: '開発モードはチェックが加わりずっと遅く、シミュレーターやハイエンド機は実際のユーザーが見る問題を隠します。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> スクロールのフレームログに ms 単位でこの時間が出ています: <code>[9, 18, 7, 22, 12, 15, 30, 8]</code>。60 Hz の予算を超えたフレーム数と、その割合(%)を返す TypeScript の関数を書きましょう。',
      hint: '予算 = 1000 / 60。それより大きい値を数えます。',
      solution: "function dropped(frames: number[], hz = 60) {\n  const budget = 1000 / hz;                  // 16.67 ms\n  const missed = frames.filter(ms => ms > budget).length;\n  return { missed, percent: Math.round(missed / frames.length * 100) };\n}\n\nconsole.log(dropped([9, 18, 7, 22, 12, 15, 30, 8]));\n// { missed: 3, percent: 38 }   (18, 22 and 30 ms)",
      lang: 'typescript'
    }
  },
  'push-notifications': {
    quiz: [
      { q: 'プッシュトークンは何を識別しますか?', o: ['ユーザーの電話番号', 'あなたのサーバー上のユーザーのアカウント', '1つの端末にインストールされたあなたのアプリ1つ', 'Apple や Google のアカウント'], a: 2,
        why: 'トークンは1つの端末の1つのインストールを指します。スマホを2台持つユーザーにはトークンが2つあります。' },
      { q: 'Android スマホにプッシュを実際に届けるサービスは?', o: ['Firebase Cloud Messaging (FCM)', 'APNs', '自分のサーバーが直接', 'Play ストアのアプリ'], a: 0,
        why: 'FCM は Android 端末に、APNs は Apple の端末に届けます。あなたのサーバー、または Expo のプッシュサービスがそれらにメッセージを渡します。' },
      { q: 'プッシュのレシートが DeviceNotRegistered を返しました。サーバーはどうすべきですか?', o: ['同じトークンに1時間ごとに再試行する', '毎回、代わりにメールを送る', 'ユーザーにもう一度許可を求める', 'そのトークンを削除する'], a: 3,
        why: 'アプリがアンインストールされたか、トークンがもう有効ではありません。トークンの一覧をきれいに保ちます。' },
      { q: 'Android では、どのバージョンから通知を出す前にユーザーに許可を求める必要がありますか?', o: ['Android 8', 'Android 13', 'Android 10', 'Android は求めない'], a: 1,
        why: 'Android 13 で実行時権限 POST_NOTIFICATIONS が加わりました。iOS は昔から求めています。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか?</b> サーバー側の関数 <code>notifyShipped(tokens, orderId)</code> を書きましょう。Expo のプッシュ API でトークンごとに1件、注文へのディープリンクのパスつきで送り、結果が <code>DeviceNotRegistered</code> のトークンを返して削除できるようにします。',
      hint: '1回のリクエストでメッセージの配列を POST します。レスポンスにはメッセージと同じ順の data 配列があります。details.error を見ます。',
      solution: "async function notifyShipped(tokens: string[], orderId: number) {\n  const messages = tokens.map(to => ({\n    to,\n    title: 'Your order has shipped',\n    body: `Order #${orderId} arrives tomorrow.`,\n    data: { path: `/orders/${orderId}` },\n  }));\n  const res = await fetch('https://exp.host/--/api/v2/push/send', {\n    method: 'POST',\n    headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify(messages),\n  });\n  const { data } = await res.json();\n  return tokens.filter((_, i) => data[i]?.details?.error === 'DeviceNotRegistered');\n}",
      lang: 'typescript'
    }
  }
});
