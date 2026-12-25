/* Mobile Apps track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (16.7 ms at 60 Hz, 8.3 ms at 120 Hz; 4 of 12 frames dropped). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'permissions': {
    quiz: [
      { q: 'When is the best time to ask for location in a store finder?', o: ['On the first launch, before the home screen', 'When the user taps "Find a store"', 'During sign-up, together with all other permissions', 'Never: read the IP address instead'], a: 1,
        why: 'Asking in context, right when the value is clear, gets more yes answers and passes store review more easily.' },
      { q: 'On iOS, what happens if the app requests location without a purpose string in Info.plist?', o: ['The dialog shows a default text', 'Location is granted silently', 'The request is denied but the app keeps running normally', 'The app crashes'], a: 3,
        why: 'iOS requires the usage description key; requesting without it terminates the app. The Expo config plugin writes it for you.' },
      { q: 'perm.status is "denied" and perm.canAskAgain is false. What should the app do?', o: ['Explain and offer a button that opens Settings, plus a manual fallback', 'Call requestForegroundPermissionsAsync in a loop', 'Close the app', 'Ask for background location instead'], a: 0,
        why: 'The OS will not show the dialog again. Only the user can change it in Settings, and the app should still work without it.' },
      { q: 'The user allowed only approximate location. What is the right response for "nearest store"?', o: ['Show an error: precise location is required', 'Ask again until they allow precise', 'Use the approximate position; it is enough for this feature', 'Switch to background tracking'], a: 2,
        why: 'Ask for the least you need. A rough position still finds a nearby store.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>scanReceipt()</code> for a receipt scanner. It asks for the camera only when called, returns <code>"ok"</code> if granted, <code>"settings"</code> if it can no longer ask, and <code>"denied"</code> otherwise. Use <code>expo-camera</code>\'s <code>Camera.requestCameraPermissionsAsync()</code>.',
      hint: 'Same shape as findNearestStore: check status, then canAskAgain.',
      solution: "import { Camera } from 'expo-camera';\n\nexport async function scanReceipt(): Promise<'ok' | 'settings' | 'denied'> {\n  const perm = await Camera.requestCameraPermissionsAsync();\n  if (perm.status === 'granted') return 'ok';\n  if (!perm.canAskAgain) return 'settings';   // show \"Open Settings\"\n  return 'denied';                            // offer manual entry\n}\n\n// app.json\n// \"plugins\": [[\"expo-camera\", {\n//   \"cameraPermission\": \"PocketPantry uses the camera to scan receipts.\"\n// }]]",
      lang: 'typescript'
    }
  },
  'frame-budget': {
    quiz: [
      { q: 'How much time does one frame have on a 120 Hz screen?', o: ['16.7 ms', '8.3 ms', '12 ms', '33.3 ms'], a: 1,
        why: '1000 ms ÷ 120 ≈ 8.3 ms. 16.7 ms is the budget at 60 Hz; 33.3 ms at 30 Hz.' },
      { q: 'A list filters and sorts 5,000 items inside the component body. What is the simplest fix?', o: ['Wrap the work in useMemo with [items, query]', 'Move it into a setTimeout', 'Use ScrollView instead of FlatList', 'Add more state variables'], a: 0,
        why: 'useMemo keeps the result until its inputs change, so unrelated re-renders skip the heavy work.' },
      { q: 'Why can an animation stutter when the JS thread is busy, and what helps?', o: ['The GPU is too slow; lower the resolution', 'Animations always need 30 Hz; nothing helps', 'Images are too large; compress them', 'Its frames are computed in JS; run it on the UI thread with Reanimated'], a: 3,
        why: 'If each frame of the animation is computed on the JS thread, a long JS task blocks it. Reanimated worklets run on the UI thread.' },
      { q: 'Where should you measure performance?', o: ['In the iOS simulator in dev mode', 'Only with console.time in dev mode', 'In a release build on a real mid-range device', 'On the fastest phone in the office'], a: 2,
        why: 'Dev mode adds checks and is much slower; simulators and flagship phones hide problems that real users see.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A frame log from scrolling shows these times in ms: <code>[9, 18, 7, 22, 12, 15, 30, 8]</code>. Write a TypeScript function that returns how many frames miss the 60 Hz budget and the share as a percent.',
      hint: 'Budget = 1000 / 60. Count values greater than it.',
      solution: "function dropped(frames: number[], hz = 60) {\n  const budget = 1000 / hz;                  // 16.67 ms\n  const missed = frames.filter(ms => ms > budget).length;\n  return { missed, percent: Math.round(missed / frames.length * 100) };\n}\n\nconsole.log(dropped([9, 18, 7, 22, 12, 15, 30, 8]));\n// { missed: 3, percent: 38 }   (18, 22 and 30 ms)",
      lang: 'typescript'
    }
  },
  'push-notifications': {
    quiz: [
      { q: 'What does a push token identify?', o: ['The user\'s phone number', 'The user\'s account on your server', 'One install of your app on one device', 'The Apple or Google account'], a: 2,
        why: 'A token addresses one app install on one device. One user with two phones has two tokens.' },
      { q: 'Which service actually delivers a push to an Android phone?', o: ['Firebase Cloud Messaging (FCM)', 'APNs', 'Your own server, directly', 'The Play Store app'], a: 0,
        why: 'FCM delivers to Android devices and APNs to Apple devices. Your server, or Expo\'s push service, hands the message to them.' },
      { q: 'A push receipt returns DeviceNotRegistered. What should your server do?', o: ['Retry the same token every hour', 'Send an email instead, every time', 'Ask the user for permission again', 'Delete that token'], a: 3,
        why: 'The app was uninstalled or the token is no longer valid. Keep the token list clean.' },
      { q: 'Since which Android version must apps ask the user before showing notifications?', o: ['Android 8', 'Android 13', 'Android 10', 'Android never asks'], a: 1,
        why: 'Android 13 added the POST_NOTIFICATIONS runtime permission. iOS has always asked.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the server-side function <code>notifyShipped(tokens, orderId)</code> that sends one push per token through Expo\'s push API, with a deep link path to the order, and returns the tokens whose result says <code>DeviceNotRegistered</code> so they can be deleted.',
      hint: 'POST an array of messages in one request. The response has a data array in the same order as the messages; look at details.error.',
      solution: "async function notifyShipped(tokens: string[], orderId: number) {\n  const messages = tokens.map(to => ({\n    to,\n    title: 'Your order has shipped',\n    body: `Order #${orderId} arrives tomorrow.`,\n    data: { path: `/orders/${orderId}` },\n  }));\n  const res = await fetch('https://exp.host/--/api/v2/push/send', {\n    method: 'POST',\n    headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify(messages),\n  });\n  const { data } = await res.json();\n  return tokens.filter((_, i) => data[i]?.details?.error === 'DeviceNotRegistered');\n}",
      lang: 'typescript'
    }
  }
});
