/* Mobile Apps track: Advanced lessons (level 'adv'). Uses the stage kit window.TMA from core.js.
 * Each lesson has one render function R(a, k) that paints the full picture of step k.
 * Every class and id starts with tmobileapps- (shared CSS: core.css). People, companies and figures are fictional. */
(function () {
  'use strict';
  var K = window.TMA, I = K.I;
  var S = [];

  /* ======================= 7. Device APIs and permissions ======================= */
  (function () {
    var p = K.P + 'a1-', n = function (s) { return s.split(' ').map(function (x) { return p + x; }).join(' '); };
    var code = [
      "import * as Location from 'expo-location';",
      "import { Linking } from 'react-native';",
      '',
      '// called when the user taps "Find a store", not at app start',
      'export async function findNearestStore() {',
      '  const perm = await Location.requestForegroundPermissionsAsync();',
      "  if (perm.status !== 'granted') {",
      "    if (!perm.canAskAgain) return { kind: 'settings' as const }; // show \"Open Settings\"",
      "    return { kind: 'manual' as const };                         // type a postcode instead",
      '  }',
      '  const pos = await Location.getCurrentPositionAsync({',
      '    accuracy: Location.Accuracy.Balanced,   // about 100 m is enough',
      '  });',
      "  return { kind: 'gps' as const, lat: pos.coords.latitude, lon: pos.coords.longitude };",
      '}',
      '',
      'export const openSettings = () => Linking.openSettings();',
      '',
      '// app.json: the config plugin writes the purpose text into the native files',
      '// "plugins": [["expo-location", {',
      '//   "locationWhenInUsePermission":',
      '//     "PocketPantry uses your location to show nearby stores."',
      '// }]]',
      '// iOS     → Info.plist NSLocationWhenInUseUsageDescription',
      '// Android → ACCESS_COARSE_LOCATION / ACCESS_FINE_LOCATION'
    ].join('\n');
    var L = function () { return K.at.apply(null, [code].concat([].slice.call(arguments))); };
    var STATE = ['und', 'und', 'und', 'und', 'gr', 'de', 'bl', 'gr', 'gr', ''];
    var SCR = ['', '', 'To show stores near you, PocketPantry asks for your location.', '', 'Nearest: Store #12 · 0.8 km', 'Enter a postcode instead', 'Location is off for this app.', 'Nearest: Store #12 · about 1 km', 'Nearest: Store #12 · 0.8 km', ''];
    var NOTE = ['Cameras, location, photos, contacts and notifications are <b>protected</b>. The user decides, not the app.',
      'First, <b>declare</b> why. On iOS, asking without a purpose string in Info.plist crashes the app.',
      'Ask <b>in context</b>: when the user taps "Find a store", a short in-app line explains why.',
      'Then the <b>system dialog</b> appears. Only the OS can show it, and its wording comes from your purpose string.',
      '<b>Granted</b>: read one position with Balanced accuracy and show the nearest store.',
      '<b>Denied</b>: the app still works. Offer a postcode field instead of a dead end.',
      'Denied twice or "Don\'t ask again": requesting again shows nothing. Offer a button that <b>opens Settings</b>.',
      'Users can share only an <b>approximate</b> location. For "nearest store" that is enough, so handle it gracefully.',
      'Ask for the <b>least</b>: foreground, not background; one reading, not tracking. Store reviewers check this.', ''];
    var R = function (a, k) {
      K.vis(a, k, p, { 'c0 c1 c2 c3 c4': [0, 0], 'cfg': [1, 1], 'ph': [2, 9], 'scr': function (k) { return k >= 2 && k <= 8 && k !== 3; },
        'dlg': [3, 3], 'btn': [6, 6], 'su sg sd sb w0 w1 w2': [0, 8], 'nt': [0, 8], 'moral': [9] });
      a.text(n('scr'), SCR[k] || SCR[2]);
      K.tone(a, n('scr'), k === 4 || k >= 7 ? 'green' : k === 5 || k === 6 ? 'red' : 'blue');
      a.text(n('nt'), NOTE[k] || NOTE[0]);
      var map = { und: 'su', gr: 'sg', de: 'sd', bl: 'sb' };
      ['su', 'sg', 'sd', 'sb'].forEach(function (s) { K.cls(a, n(s), 'tmobileapps-hot', map[STATE[k]] === s); });
      K.wtone(a, n('w0'), k === 4 || k >= 7 ? 'tmobileapps-ok' : '');
      K.wtone(a, n('w1'), k === 5 ? 'tmobileapps-bad' : '');
      K.wtone(a, n('w2'), k === 6 ? 'tmobileapps-bad' : '');
    };
    S.push({
      level: 'adv', id: 'permissions', title: 'Device APIs and Permissions', pillar: 'Device', file: 'findStore.ts',
      tag: 'Location, camera and photos sit behind <b>permissions</b>. Declare why, ask <b>in context</b>, and keep the app useful when the answer is no.',
      code: code,
      html: K.svg(K.wire(n('w0'), 'M 700 82 L 700 128') + K.wire(n('w1'), 'M 660 82 C 640 150 640 200 660 226') + K.wire(n('w2'), 'M 700 268 L 700 308')) +
        ['Camera', 'Location', 'Photos', 'Notifications', 'Contacts'].map(function (t, i) { return K.chip(n('c' + i), 20 + (i % 3) * 120, 20 + Math.floor(i / 3) * 40, t, 'purple'); }).join('') +
        K.box(n('cfg'), 20, 20, 360, '<div class="hd">app.json → native files</div><div class="tmobileapps-sub">"PocketPantry uses your location to show nearby stores."</div>' +
          K.field('', 'iOS', 'Info.plist') + K.field('', 'Android', 'Manifest'), 'blue') +
        K.phone(n('ph'), 410, 16, 180, 372) +
        K.blk(n('scr'), 420, 60, 160, 150, '', 'blue') +
        K.blk(n('dlg'), 420, 100, 160, 210, '<div><b>Allow PocketPantry to use your location?</b><br><br>Allow Once<br>Allow While Using App<br>Don\'t Allow</div>', 'gray') +
        K.blk(n('btn'), 430, 230, 140, 40, 'Open Settings', 'amber') +
        K.blk(n('su'), 620, 40, 160, 40, 'not asked yet', 'gray') +
        K.blk(n('sg'), 620, 130, 160, 40, 'granted', 'green') +
        K.blk(n('sd'), 620, 228, 160, 40, 'denied', 'red') +
        K.blk(n('sb'), 620, 310, 160, 40, 'denied, can\'t ask again', 'red') +
        K.note(n('nt'), 20, 200, 370, '', 'amber') +
        K.moral(n('moral'), 'Ask late, ask for little, work without it'),
      steps: K.steps(R, [
        [L("import * as Location"), 'Phones protect sensitive data and sensors. Every app starts in the <b>not asked yet</b> state.', 3600],
        [L('// app.json', '//   "locationWhenInUsePermission"', '//     "PocketPantry uses', '// iOS', '// Android'), 'Declare the permission and a clear <b>purpose string</b>. The Expo config plugin writes it into Info.plist and the Android manifest.', 4000, n('cfg')],
        [L('// called when the user taps'), 'Do not ask at launch. Ask when the user taps <b>Find a store</b>, with one line that explains why.', 3600, n('scr')],
        [L('const perm = await Location.requestForegroundPermissionsAsync()'), 'requestForegroundPermissionsAsync shows the <b>system dialog</b>. Your code waits for the answer.', 3600, n('dlg')],
        [L('const pos = await', 'accuracy: Location.Accuracy.Balanced'), 'Granted: get <b>one position</b> and show the nearest store, 0.8 km away.', 3400, n('sg')],
        [L("return { kind: 'manual'"), 'Denied: fall back to a <b>postcode field</b>. A "no" must never break the app.', 3400, n('sd')],
        [L('if (!perm.canAskAgain)', 'export const openSettings'), 'When canAskAgain is false, the dialog will not show again. Explain, and offer <b>Open Settings</b>.', 3800, n('btn')],
        [L('accuracy: Location.Accuracy.Balanced'), 'The user may allow only <b>approximate</b> location. The nearest store is still found, roughly 1 km away.', 3600],
        [L('// called when the user taps', 'requestForegroundPermissionsAsync'), 'Request <b>foreground</b> access only. Background location needs a strong reason and gets extra review.', 3600],
        [L('export async function findNearestStore'), 'Users grant more when they understand why and when the app respects a no.', 3400]
      ])
    });
  })();

  /* ======================= 8. Performance: the frame budget ======================= */
  (function () {
    var p = K.P + 'a2-', n = function (s) { return s.split(' ').map(function (x) { return p + x; }).join(' '); };
    var B60 = Math.round(10000 / 60) / 10, B120 = Math.round(10000 / 120) / 10;
    var SLOW = [9, 12, 31, 10, 28, 11, 34, 9, 12, 29, 10, 11], FAST = [7, 8, 9, 7, 10, 8, 9, 7, 8, 9, 8, 7];
    var over = function (arr, b) { return arr.filter(function (x) { return x > b; }).length; };
    var D_SLOW = over(SLOW, B60), D_FAST = over(FAST, B60);
    if (B60 !== 16.7 || B120 !== 8.3 || D_SLOW !== 4 || D_FAST !== 0) throw new Error('mobile-apps performance: data drifted');
    var MAX = 35, H = 210, BASE = 330, X0 = 40, STEP = 42;
    var yOf = function (ms) { return Math.round(BASE - ms / MAX * H); };
    var code = [
      '// 60 Hz screen: one frame every 1000 / 60 ≈ 16.7 ms',
      '// 120 Hz screen: one frame every 1000 / 120 ≈ 8.3 ms',
      '',
      '// slow: filters and sorts 5,000 items on every render',
      'function List({ items, query }: Props) {',
      '  const shown = items.filter(i => i.name.includes(query))',
      '                     .sort((a, b) => a.yen - b.yen);',
      '  return <FlatList data={shown} renderItem={renderRow} />;',
      '}',
      '',
      '// better: recompute only when the inputs change',
      'function ListFast({ items, query }: Props) {',
      '  const shown = useMemo(',
      '    () => items.filter(i => i.name.includes(query))',
      '               .sort((a, b) => a.yen - b.yen),',
      '    [items, query]);',
      '  return <FlatList data={shown} renderItem={renderRow} />;',
      '}',
      'const Row = memo(function Row({ item }: { item: Item }) {',
      '  return <Text>{item.name}</Text>;          // skipped if item is the same',
      '});',
      '',
      '// animations on the UI thread (react-native-reanimated)',
      'const offset = useSharedValue(0);',
      'const style = useAnimatedStyle(() => ({',
      '  transform: [{ translateX: offset.value }],',
      '}));',
      '',
      '// measure in a release build: dev mode is much slower'
    ].join('\n');
    var L = function () { return K.at.apply(null, [code].concat([].slice.call(arguments))); };
    var NOTE = ['', '', 'Scrolling the slow list: <b>4 of 12</b> frames miss the budget. The user sees jank.',
      'Each render filters and sorts <b>5,000 items</b>, even when only the cart count changed.',
      '<b>useMemo</b> keeps the last result until items or query change. Every frame now fits.',
      '<b>memo(Row)</b>: a row whose props did not change is not rendered again.',
      '', 'Measure in a <b>release build</b> on a mid-range phone. Dev mode adds checks and is much slower.',
      'Same screen, same phone: dropped frames went from <b>4</b> to <b>0</b>.', ''];
    var R = function (a, k) {
      var chart = k <= 5 || k === 8;
      var data = k >= 4 ? FAST : SLOW;
      K.vis(a, k, p, { 'rule': function () { return chart; }, 'axis': function () { return chart; }, 'out': function (k) { return k >= 2 && chart; },
        'nt': function (k) { return k >= 2 && k <= 8 && k !== 6; }, 'js ui jsl uil jsb': [6, 6], 'moral': [9] });
      for (var i = 0; i < 12; i++) {
        K.on(a, n('f' + i), k >= 2 && chart);
        a.css(n('f' + i), '--v', Math.round(data[i] / MAX * 100) + '%');
        K.tone(a, n('f' + i), data[i] > B60 ? 'red' : 'green');
      }
      var b = k === 1 ? B120 : B60;
      a.move(n('rule'), X0, yOf(b));
      a.text(n('rule'), '<span>' + (k === 1 ? '120 Hz: ' + B120 : '60 Hz: ' + B60) + ' ms</span>');
      a.text(n('outv'), String(k >= 4 ? D_FAST : D_SLOW) + ' of 12');
      K.tone(a, n('out'), k >= 4 ? 'green' : 'red');
      a.text(n('nt'), NOTE[k] || NOTE[2]);
      K.on(a, n('b0'), k <= 1);
      a.text(n('b0'), k === 1 ? 'Budget per frame: <b>' + B120 + ' ms</b> at 120 Hz' : 'Budget per frame: <b>' + B60 + ' ms</b> at 60 Hz');
    };
    S.push({
      level: 'adv', id: 'frame-budget', title: 'Performance: The Frame Budget', pillar: 'Performance', file: 'ProductList.tsx',
      tag: 'Smooth means a new frame every <b>16.7 ms</b> (60 Hz). Keep heavy work out of render, <b>memoize</b>, and run animations on the <b>UI thread</b>.',
      code: code,
      html: I(n('axis'), X0, BASE, '', { w: 500, h: 2, cls: 'tmobileapps-rule hidden', style: 'border-top-style:solid;--c:var(--line-strong);' }) +
        SLOW.map(function (v, i) { return K.col(n('f' + i), X0 + i * STEP, BASE - H, 30, H, 'green'); }).join('') +
        I(n('rule'), X0, yOf(B60), '<span>60 Hz: 16.7 ms</span>', { w: 500, cls: 'tmobileapps-rule hidden' }) +
        K.note(n('b0'), 580, 30, 200, '', 'blue') +
        K.box(n('out'), 580, 30, 200, '<div class="hd">Dropped frames</div><div class="tmobileapps-sub" id="' + n('outv') + '">4 of 12</div>', 'red') +
        K.note(n('nt'), 580, 130, 200, '', 'amber') +
        K.label(n('jsl'), 40, 70, '<b>JS thread</b>: React, your logic') +
        K.bar(n('js'), 40, 100, 720, 'red') +
        K.blk(n('jsb'), 200, 124, 300, 40, 'busy 40 ms: a big list update', 'red') +
        K.label(n('uil'), 40, 210, '<b>UI thread</b>: Reanimated worklet') +
        K.bar(n('ui'), 40, 240, 720, 'green') +
        K.moral(n('moral'), 'Fit every frame in the budget; measure before you optimise'),
      steps: K.steps(R, [
        [L('// 60 Hz'), 'A 60 Hz screen shows a new frame every <b>16.7 ms</b>. Miss it and the frame is dropped: the scroll stutters.', 3800, n('b0')],
        [L('// 120 Hz'), 'Many newer phones run at <b>120 Hz</b>: the budget halves to 8.3 ms.', 3400, n('rule')],
        [L('function List', 'return <FlatList data={shown}'), 'Each bar is one frame of work while scrolling. <b>Red</b> bars miss the budget.', 3800, n('out')],
        [L('// slow: filters', 'const shown = items.filter', '.sort((a, b)'), 'The cause: filter and sort over 5,000 items run on <b>every render</b>.', 3600],
        [L('const shown = useMemo', '[items, query]'), 'Wrap it in <b>useMemo</b> with [items, query]. The work runs only when those change.', 3800, n('out')],
        [L('const Row = memo', 'return <Text>{item.name}'), '<b>memo</b> lets a row skip rendering when its item did not change.', 3400],
        [L('// animations on the UI thread', 'const offset', 'useAnimatedStyle'), 'An animation driven from the JS thread freezes when JS is busy. <b>Reanimated</b> runs it on the UI thread, so it stays smooth.', 4200, n('jsb')],
        [L('// measure in a release build'), 'Measure first: use the profiler on a <b>release build</b> and a real mid-range phone, not the simulator.', 3600],
        [L('const shown = useMemo'), 'Result: no dropped frames. Fix the measured cause, not a guess.', 3400, n('out')],
        [L('// 60 Hz'), 'Frame budget first, then memoize, then move animations off the JS thread.', 3400]
      ])
    });
  })();

  /* ======================= 9. Push notifications ======================= */
  (function () {
    var p = K.P + 'a3-', n = function (s) { return s.split(' ').map(function (x) { return p + x; }).join(' '); };
    var code = [
      "import * as Notifications from 'expo-notifications';",
      '',
      "// 1. on the phone: ask, then get this device's push token",
      'export async function registerForPush(userId: string) {',
      '  const { status } = await Notifications.requestPermissionsAsync();',
      "  if (status !== 'granted') return null;",
      '  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;',
      "  await api.post('/devices', { token, userId });   // your server stores it",
      '  return token;',
      '}',
      '',
      "// 2. on your server: send through Expo's push service,",
      '//    which forwards to APNs (Apple) or FCM (Google)',
      "await fetch('https://exp.host/--/api/v2/push/send', {",
      "  method: 'POST',",
      "  headers: { 'Content-Type': 'application/json' },",
      '  body: JSON.stringify({',
      '    to: token,',
      "    title: 'Your order has shipped',",
      "    body: 'Order #1042 arrives tomorrow.',",
      "    data: { path: '/orders/1042' },",
      '  }),',
      '});',
      '',
      '// 3. tapped: open the right screen',
      'Notifications.addNotificationResponseReceivedListener(r => {',
      '  router.push(r.notification.request.content.data.path);',
      '});',
      '',
      '// 4. receipts: "DeviceNotRegistered" → delete that token'
    ].join('\n');
    var L = function () { return K.at.apply(null, [code].concat([].slice.call(arguments))); };
    var NOTE = ['Four parties: the <b>phone</b>, <b>your server</b>, a <b>push service</b>, and Apple\'s <b>APNs</b> or Google\'s <b>FCM</b>.',
      'iOS always asks for permission; Android asks too from <b>Android 13</b>. Ask after a moment that shows the value, such as placing an order.',
      'The phone gets a <b>push token</b>, an address for this app on this device, and sends it to your server.',
      'Order #1042 ships. Your server sends a message to the <b>token</b>, not to a phone number.',
      'The push service forwards it: <b>APNs</b> for iPhones, <b>FCM</b> for Android phones.',
      'The OS shows it on the <b>lock screen</b>, even when the app is closed.',
      'The tap opens the app; the listener reads <b>data.path</b> and pushes the order screen.',
      'Tokens go stale when the app is deleted. <b>Receipts</b> report DeviceNotRegistered: delete that token.',
      'Every push should be <b>useful and timely</b>. Too many, and users turn them off for good.', ''];
    var R = function (a, k) {
      K.vis(a, k, p, { 'ph srv exp apns fcm': [0, 8], 'nt': [0, 8], 'dlg': [1, 1], 'tok': [2, 2], 'row': [2, 8], 'msg': [3, 3],
        'w0': [3, 4], 'w1 w2': [4, 4], 'w3': [4, 5], 'lock': [5, 5], 'ord': [6, 6], 'moral': [9] });
      a.text(n('nt'), NOTE[k] || NOTE[0]);
      K.cls(a, n('rowf'), 'tmobileapps-hotf', k === 7);
      a.text(n('rowv'), k === 7 ? 'DeviceNotRegistered → deleted' : 'ExponentPushToken[…]');
      K.cls(a, n('srv'), 'tmobileapps-hot', k === 3 || k === 7);
      K.cls(a, n('exp'), 'tmobileapps-hot', k === 4);
    };
    S.push({
      level: 'adv', id: 'push-notifications', title: 'Push Notifications', pillar: 'Engagement', file: 'push.ts',
      tag: 'A push travels <b>server → push service → APNs or FCM → phone</b>, addressed by a <b>device token</b>. Ask at the right moment and keep tokens clean.',
      code: code,
      html: K.svg(K.wire(n('w0'), 'M 588 330 L 532 330') + K.wire(n('w1'), 'M 400 300 L 400 96') + K.wire(n('w2'), 'M 470 300 L 560 96') +
          K.wire(n('w3'), 'M 328 66 L 176 120')) +
        K.phone(n('ph'), 20, 40, 156, 330) +
        K.blk(n('dlg'), 30, 120, 136, 120, '"PocketPantry" would like to send you notifications', 'gray') +
        K.blk(n('lock'), 28, 110, 140, 90, '<div><b>Your order has shipped</b><br>Order #1042 arrives tomorrow.</div>', 'blue') +
        K.blk(n('ord'), 28, 80, 140, 200, 'Order #1042<br>Shipped · arrives tomorrow', 'green') +
        K.chip(n('tok'), 30, 380, 'token → POST /devices', 'purple') +
        K.box(n('apns'), 330, 30, 150, '<div class="hd">APNs</div><div class="tmobileapps-sub">Apple</div>', 'gray') +
        K.box(n('fcm'), 500, 30, 150, '<div class="hd">FCM</div><div class="tmobileapps-sub">Google</div>', 'gray') +
        K.box(n('exp'), 330, 300, 200, '<div class="hd">Expo push service</div><div class="tmobileapps-sub">exp.host</div>', 'purple') +
        K.box(n('srv'), 590, 280, 190, '<div class="hd">Your server</div>' +
          '<div class="field" id="' + n('rowf') + '"><b id="' + n('rowv') + '">ExponentPushToken[…]</b></div>', 'blue') +
        K.blk(n('row'), 590, 240, 190, 30, 'devices table', 'blue', 'tmobileapps-dash') +
        K.blk(n('msg'), 560, 384, 220, 30, 'Order #1042 shipped', 'amber') +
        K.note(n('nt'), 200, 130, 580, '', 'blue') +
        K.moral(n('moral'), 'Right message, right person, right moment'),
      steps: K.steps(R, [
        [L("import * as Notifications"), 'A push notification passes through several systems before it reaches the lock screen.', 3600],
        [L('const { status } = await Notifications.requestPermissionsAsync()', "if (status !== 'granted')"), 'First the user must <b>allow notifications</b>. Without that, nothing below works.', 3800, n('dlg')],
        [L('const token = (await', "await api.post('/devices'"), 'The app gets a <b>push token</b> and posts it to your server, linked to the user.', 3800, n('tok')],
        [L("await fetch('https://exp.host", '    to: token,', "    title: 'Your order"), 'An order ships. The server sends title, body and data <b>to the token</b>.', 3600, n('srv')],
        [L("// 2. on your server", '//    which forwards'), 'Expo\'s service hands it to <b>APNs</b> or <b>FCM</b>. Only Apple and Google can wake a phone.', 3800, n('exp')],
        [L("    title: 'Your order", "    body: 'Order"), 'The OS shows the notification, even if the app is <b>not running</b>.', 3400, n('lock')],
        [L('Notifications.addNotificationResponseReceivedListener', 'router.push'), 'A tap opens the app at <b>/orders/1042</b>, not just the home screen.', 3600, n('ord')],
        [L('// 4. receipts'), 'Check push <b>receipts</b>. DeviceNotRegistered means the app is gone: delete the token.', 3800, n('srv')],
        [L("    data: { path"), 'Send fewer, better pushes: order updates yes, a daily "we miss you" no.', 3400],
        [L("// 1. on the phone"), 'Permission at the right moment, a clean token list, and a useful deep link.', 3400]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'permissions': {
      facts: [['Purpose string', 'The text the OS shows in the dialog; required on iOS'],
        ['Runtime permission', 'Android asks at use time for dangerous permissions (since Android 6)'],
        ['canAskAgain', 'false when the OS will no longer show the dialog'],
        ['Approximate location', 'Users can share a rough location instead of a precise one'],
        ['Config plugin', 'Expo code that edits native project files at build time']],
      pitfalls: ['Asking for every permission at first launch, before the user knows the app.',
        'A vague purpose string like "Needs location": reviewers and users reject it.',
        'Assuming granted means precise: handle approximate location too.'],
      uses: ['A store finder using one location reading.', 'A receipt scanner asking for the camera only when Scan is tapped.'],
      interview: [{ q: 'How do you handle a user who denied a permission permanently?', a: 'Detect canAskAgain false, explain what the feature needs, offer a button that opens the app\'s system settings, and keep a fallback path (for example manual entry) so the app still works.' }]
    },
    'frame-budget': {
      facts: [['Frame budget', '1000 ms / refresh rate: 16.7 ms at 60 Hz, 8.3 ms at 120 Hz'],
        ['JS thread', 'Runs React and your logic in React Native'],
        ['UI thread', 'Draws native views; animations here stay smooth'],
        ['useMemo / memo', 'Cache a computed value / skip re-rendering a component'],
        ['Release build', 'Optimised build; the only fair place to measure']],
      pitfalls: ['Optimising in dev mode, where everything is slower and misleading.',
        'Wrapping everything in memo without measuring; it has its own cost.',
        'Creating new objects or inline functions as props, which defeats memo.'],
      uses: ['A product feed that stutters on older Android phones.', 'A swipe-to-delete animation that must not freeze.'],
      interview: [{ q: 'A list stutters while scrolling. How do you investigate?', a: 'Reproduce on a release build and a mid-range device, profile to find slow renders, then move heavy work out of render (useMemo, precompute on the server), memoize rows, give stable keys, and check images are sized correctly.' }]
    },
    'push-notifications': {
      facts: [['APNs', 'Apple Push Notification service; delivers to iPhones'],
        ['FCM', 'Firebase Cloud Messaging; delivers to Android phones'],
        ['Push token', 'An address for one app install on one device'],
        ['Push receipt', 'Delivery result from the push service, read after sending'],
        ['POST_NOTIFICATIONS', 'The Android 13+ runtime permission for notifications']],
      pitfalls: ['Asking for notification permission on the first screen, before any value is shown.',
        'Never deleting dead tokens, so every send wastes calls and skews metrics.',
        'Putting personal data in the notification text, which shows on a locked screen.'],
      uses: ['Order and delivery updates in a shopping app.', 'A clinic reminding a patient of tomorrow\'s appointment, without health details on the lock screen.'],
      interview: [{ q: 'Why does a push go through APNs or FCM instead of straight from your server?', a: 'The OS keeps one efficient connection to Apple\'s or Google\'s service to save battery; only those services can wake the device. Your server, or a service like Expo\'s, talks to them using the device token.' }]
    }
  });
})();
