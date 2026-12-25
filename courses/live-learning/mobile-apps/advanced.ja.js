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
    var SCR = ['', '', '近くの店舗を表示するため、PocketPantry は位置情報を求めます。', '', '最寄り: 12号店 · 0.8 km', '代わりに郵便番号を入力', 'このアプリの位置情報はオフです。', '最寄り: 12号店 · 約1 km', '最寄り: 12号店 · 0.8 km', ''];
    var NOTE = ['カメラ、位置情報、写真、連絡先、通知は<b>保護</b>されています。決めるのはアプリではなくユーザーです。',
      'まず理由を<b>宣言</b>します。iOS では Info.plist に目的の文言がないまま求めると、アプリがクラッシュします。',
      '<b>文脈の中で</b>求めます。ユーザーが「店舗を探す」をタップしたとき、アプリ内の短い一文で理由を説明します。',
      '次に<b>システムのダイアログ</b>が出ます。表示できるのは OS だけで、文言は目的の文字列から取られます。',
      '<b>許可</b>: Balanced の精度で位置を1回読み、最寄りの店舗を表示します。',
      '<b>拒否</b>: アプリはそのまま使えます。行き止まりにせず、郵便番号の入力欄を出します。',
      '2回拒否、または「今後表示しない」: もう一度求めても何も出ません。<b>設定を開く</b>ボタンを用意します。',
      'ユーザーは<b>おおよその</b>位置だけを共有することもできます。「最寄りの店舗」ならそれで十分なので、うまく扱います。',
      '求めるのは<b>最小限</b>に: バックグラウンドではなくフォアグラウンド、追跡ではなく1回の読み取り。ストアの審査でも確認されます。', ''];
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
      level: 'adv', id: 'permissions', title: 'デバイス API と権限', pillar: 'デバイス', file: 'findStore.ts',
      tag: '位置情報、カメラ、写真は<b>権限</b>の向こうにあります。理由を宣言し、<b>文脈の中で</b>求め、答えが「いいえ」でもアプリを役立つままにします。',
      code: code,
      html: K.svg(K.wire(n('w0'), 'M 700 82 L 700 128') + K.wire(n('w1'), 'M 660 82 C 640 150 640 200 660 226') + K.wire(n('w2'), 'M 700 268 L 700 308')) +
        ['カメラ', '位置情報', '写真', '通知', '連絡先'].map(function (t, i) { return K.chip(n('c' + i), 20 + (i % 3) * 120, 20 + Math.floor(i / 3) * 40, t, 'purple'); }).join('') +
        K.box(n('cfg'), 20, 20, 360, '<div class="hd">app.json → ネイティブのファイル</div><div class="tmobileapps-sub">「PocketPantry は近くの店舗を表示するために位置情報を使います。」</div>' +
          K.field('', 'iOS', 'Info.plist') + K.field('', 'Android', 'Manifest'), 'blue') +
        K.phone(n('ph'), 410, 16, 180, 372) +
        K.blk(n('scr'), 420, 60, 160, 150, '', 'blue') +
        K.blk(n('dlg'), 420, 100, 160, 210, '<div><b>PocketPantry に位置情報の使用を許可しますか?</b><br><br>1度だけ許可<br>アプリの使用中は許可<br>許可しない</div>', 'gray') +
        K.blk(n('btn'), 430, 230, 140, 40, '設定を開く', 'amber') +
        K.blk(n('su'), 620, 40, 160, 40, 'まだ求めていない', 'gray') +
        K.blk(n('sg'), 620, 130, 160, 40, '許可', 'green') +
        K.blk(n('sd'), 620, 228, 160, 40, '拒否', 'red') +
        K.blk(n('sb'), 620, 310, 160, 40, '拒否、再要求不可', 'red') +
        K.note(n('nt'), 20, 200, 370, '', 'amber') +
        K.moral(n('moral'), '遅く求め、少なく求め、なくても動かす'),
      steps: K.steps(R, [
        [L("import * as Location"), 'スマホは大切なデータやセンサーを守っています。どのアプリも最初は<b>まだ求めていない</b>状態です。', 3600],
        [L('// app.json', '//   "locationWhenInUsePermission"', '//     "PocketPantry uses', '// iOS', '// Android'), '権限と、わかりやすい<b>目的の文字列</b>を宣言します。Expo の config plugin が Info.plist と Android のマニフェストに書き込みます。', 4000, n('cfg')],
        [L('// called when the user taps'), '起動時には求めません。ユーザーが<b>店舗を探す</b>をタップしたときに、理由を一文添えて求めます。', 3600, n('scr')],
        [L('const perm = await Location.requestForegroundPermissionsAsync()'), 'requestForegroundPermissionsAsync は<b>システムのダイアログ</b>を表示します。コードは答えを待ちます。', 3600, n('dlg')],
        [L('const pos = await', 'accuracy: Location.Accuracy.Balanced'), '許可: <b>位置を1回</b>取得し、0.8 km 先の最寄り店舗を表示します。', 3400, n('sg')],
        [L("return { kind: 'manual'"), '拒否: <b>郵便番号の入力欄</b>に切り替えます。「いいえ」でアプリが壊れてはいけません。', 3400, n('sd')],
        [L('if (!perm.canAskAgain)', 'export const openSettings'), 'canAskAgain が false なら、ダイアログはもう出ません。説明して<b>設定を開く</b>を用意します。', 3800, n('btn')],
        [L('accuracy: Location.Accuracy.Balanced'), 'ユーザーは<b>おおよその</b>位置だけを許可するかもしれません。それでも約1 km 先の最寄り店舗は見つかります。', 3600],
        [L('// called when the user taps', 'requestForegroundPermissionsAsync'), '求めるのは<b>フォアグラウンド</b>だけ。バックグラウンドの位置情報には強い理由が必要で、審査も厳しくなります。', 3600],
        [L('export async function findNearestStore'), '理由がわかり、「いいえ」が尊重されるとき、ユーザーはより多く許可してくれます。', 3400]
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
    var NOTE = ['', '', '遅いリストのスクロール: 12フレーム中<b>4</b>フレームが予算を超えます。ユーザーにはカクつきが見えます。',
      '描画のたびに<b>5,000件</b>を絞り込んで並べ替えています。カートの数が変わっただけでもです。',
      '<b>useMemo</b> は items か query が変わるまで前回の結果を保ちます。これで全フレームが収まります。',
      '<b>memo(Row)</b>: props が変わっていない行は描画し直されません。',
      '', '<b>リリースビルド</b>で、中くらいの性能のスマホで測ります。開発モードはチェックが加わり、ずっと遅くなります。',
      '同じ画面、同じスマホで、落ちたフレームは<b>4</b>から<b>0</b>になりました。', ''];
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
      a.text(n('outv'), String(k >= 4 ? D_FAST : D_SLOW) + ' / 12');
      K.tone(a, n('out'), k >= 4 ? 'green' : 'red');
      a.text(n('nt'), NOTE[k] || NOTE[2]);
      K.on(a, n('b0'), k <= 1);
      a.text(n('b0'), k === 1 ? '1フレームの予算: <b>' + B120 + ' ms</b>(120 Hz)' : '1フレームの予算: <b>' + B60 + ' ms</b>(60 Hz)');
    };
    S.push({
      level: 'adv', id: 'frame-budget', title: 'パフォーマンス: フレームの予算', pillar: 'パフォーマンス', file: 'ProductList.tsx',
      tag: 'なめらかとは、<b>16.7 ms</b> ごとに新しいフレームが出ること(60 Hz)。重い処理を描画から外し、<b>メモ化</b>し、アニメーションは <b>UI スレッド</b>で動かします。',
      code: code,
      html: I(n('axis'), X0, BASE, '', { w: 500, h: 2, cls: 'tmobileapps-rule hidden', style: 'border-top-style:solid;--c:var(--line-strong);' }) +
        SLOW.map(function (v, i) { return K.col(n('f' + i), X0 + i * STEP, BASE - H, 30, H, 'green'); }).join('') +
        I(n('rule'), X0, yOf(B60), '<span>60 Hz: 16.7 ms</span>', { w: 500, cls: 'tmobileapps-rule hidden' }) +
        K.note(n('b0'), 580, 30, 200, '', 'blue') +
        K.box(n('out'), 580, 30, 200, '<div class="hd">落ちたフレーム</div><div class="tmobileapps-sub" id="' + n('outv') + '">4 / 12</div>', 'red') +
        K.note(n('nt'), 580, 130, 200, '', 'amber') +
        K.label(n('jsl'), 40, 70, '<b>JS スレッド</b>: React とあなたのロジック') +
        K.bar(n('js'), 40, 100, 720, 'red') +
        K.blk(n('jsb'), 200, 124, 300, 40, '40 ms 使用中: 大きなリスト更新', 'red') +
        K.label(n('uil'), 40, 210, '<b>UI スレッド</b>: Reanimated の worklet') +
        K.bar(n('ui'), 40, 240, 720, 'green') +
        K.moral(n('moral'), '毎フレームを予算に収める。最適化の前に測る'),
      steps: K.steps(R, [
        [L('// 60 Hz'), '60 Hz の画面は <b>16.7 ms</b> ごとに新しいフレームを表示します。間に合わないとフレームが落ち、スクロールがカクつきます。', 3800, n('b0')],
        [L('// 120 Hz'), '新しいスマホの多くは <b>120 Hz</b> で動きます。予算は半分の 8.3 ms です。', 3400, n('rule')],
        [L('function List', 'return <FlatList data={shown}'), '棒はスクロール中の1フレーム分の処理です。<b>赤</b>い棒は予算を超えています。', 3800, n('out')],
        [L('// slow: filters', 'const shown = items.filter', '.sort((a, b)'), '原因: 5,000件の絞り込みと並べ替えが<b>描画のたびに</b>実行されています。', 3600],
        [L('const shown = useMemo', '[items, query]'), '[items, query] を指定して <b>useMemo</b> で包みます。処理はそれらが変わったときだけ動きます。', 3800, n('out')],
        [L('const Row = memo', 'return <Text>{item.name}'), '<b>memo</b> を使うと、item が変わっていない行は描画を省けます。', 3400],
        [L('// animations on the UI thread', 'const offset', 'useAnimatedStyle'), 'JS スレッドで動かすアニメーションは、JS が忙しいと止まります。<b>Reanimated</b> は UI スレッドで動かすので、なめらかなままです。', 4200, n('jsb')],
        [L('// measure in a release build'), 'まず測ります。シミュレーターではなく、<b>リリースビルド</b>と実際の中くらいのスマホでプロファイラーを使います。', 3600],
        [L('const shown = useMemo'), '結果: フレーム落ちはゼロ。推測ではなく、測った原因を直します。', 3400, n('out')],
        [L('// 60 Hz'), 'まずフレームの予算、次にメモ化、そしてアニメーションを JS スレッドの外へ。', 3400]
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
    var NOTE = ['登場するのは4者: <b>スマホ</b>、<b>あなたのサーバー</b>、<b>プッシュサービス</b>、そして Apple の <b>APNs</b> か Google の <b>FCM</b>。',
      'iOS は必ず許可を求めます。Android も <b>Android 13</b> から求めます。注文した直後など、価値が伝わる瞬間のあとで求めます。',
      'スマホは<b>プッシュトークン</b>(この端末のこのアプリの宛先)を受け取り、あなたのサーバーに送ります。',
      '注文 #1042 が発送されました。サーバーは電話番号ではなく<b>トークン</b>宛てにメッセージを送ります。',
      'プッシュサービスが転送します。iPhone には <b>APNs</b>、Android には <b>FCM</b>。',
      'アプリが閉じていても、OS が<b>ロック画面</b>に表示します。',
      'タップでアプリが開き、リスナーが <b>data.path</b> を読んで注文画面を push します。',
      'アプリが削除されるとトークンは古くなります。<b>レシート</b>が DeviceNotRegistered を返したら、そのトークンを削除します。',
      'どのプッシュも<b>役に立ち、タイミングがよい</b>ものに。多すぎると、ユーザーは通知をずっとオフにします。', ''];
    var R = function (a, k) {
      K.vis(a, k, p, { 'ph srv exp apns fcm': [0, 8], 'nt': [0, 8], 'dlg': [1, 1], 'tok': [2, 2], 'row': [2, 8], 'msg': [3, 3],
        'w0': [3, 4], 'w1 w2': [4, 4], 'w3': [4, 5], 'lock': [5, 5], 'ord': [6, 6], 'moral': [9] });
      a.text(n('nt'), NOTE[k] || NOTE[0]);
      K.cls(a, n('rowf'), 'tmobileapps-hotf', k === 7);
      a.text(n('rowv'), k === 7 ? 'DeviceNotRegistered → 削除済み' : 'ExponentPushToken[…]');
      K.cls(a, n('srv'), 'tmobileapps-hot', k === 3 || k === 7);
      K.cls(a, n('exp'), 'tmobileapps-hot', k === 4);
    };
    S.push({
      level: 'adv', id: 'push-notifications', title: 'プッシュ通知', pillar: 'エンゲージメント', file: 'push.ts',
      tag: 'プッシュは<b>サーバー → プッシュサービス → APNs か FCM → スマホ</b>と進み、<b>デバイストークン</b>で宛先が決まります。適切な瞬間に求め、トークンをきれいに保ちます。',
      code: code,
      html: K.svg(K.wire(n('w0'), 'M 588 330 L 532 330') + K.wire(n('w1'), 'M 400 300 L 400 96') + K.wire(n('w2'), 'M 470 300 L 560 96') +
          K.wire(n('w3'), 'M 328 66 L 176 120')) +
        K.phone(n('ph'), 20, 40, 156, 330) +
        K.blk(n('dlg'), 30, 120, 136, 120, '"PocketPantry" は通知を送信します。よろしいですか?', 'gray') +
        K.blk(n('lock'), 28, 110, 140, 90, '<div><b>ご注文の商品を発送しました</b><br>注文 #1042 は明日届きます。</div>', 'blue') +
        K.blk(n('ord'), 28, 80, 140, 200, '注文 #1042<br>発送済み · 明日到着', 'green') +
        K.chip(n('tok'), 30, 380, 'トークン → POST /devices', 'purple') +
        K.box(n('apns'), 330, 30, 150, '<div class="hd">APNs</div><div class="tmobileapps-sub">Apple</div>', 'gray') +
        K.box(n('fcm'), 500, 30, 150, '<div class="hd">FCM</div><div class="tmobileapps-sub">Google</div>', 'gray') +
        K.box(n('exp'), 330, 300, 200, '<div class="hd">Expo のプッシュサービス</div><div class="tmobileapps-sub">exp.host</div>', 'purple') +
        K.box(n('srv'), 590, 280, 190, '<div class="hd">あなたのサーバー</div>' +
          '<div class="field" id="' + n('rowf') + '"><b id="' + n('rowv') + '">ExponentPushToken[…]</b></div>', 'blue') +
        K.blk(n('row'), 590, 240, 190, 30, 'devices テーブル', 'blue', 'tmobileapps-dash') +
        K.blk(n('msg'), 560, 384, 220, 30, '注文 #1042 を発送', 'amber') +
        K.note(n('nt'), 200, 130, 580, '', 'blue') +
        K.moral(n('moral'), '正しいメッセージを、正しい人に、正しい瞬間に'),
      steps: K.steps(R, [
        [L("import * as Notifications"), 'プッシュ通知はロック画面に届くまでに、いくつものシステムを通ります。', 3600],
        [L('const { status } = await Notifications.requestPermissionsAsync()', "if (status !== 'granted')"), 'まずユーザーが<b>通知を許可</b>する必要があります。それがなければ、この先は何も動きません。', 3800, n('dlg')],
        [L('const token = (await', "await api.post('/devices'"), 'アプリは<b>プッシュトークン</b>を受け取り、ユーザーとひも付けてサーバーに送ります。', 3800, n('tok')],
        [L("await fetch('https://exp.host", '    to: token,', "    title: 'Your order"), '注文が発送されました。サーバーはタイトル、本文、データを<b>トークン宛て</b>に送ります。', 3600, n('srv')],
        [L("// 2. on your server", '//    which forwards'), 'Expo のサービスが <b>APNs</b> か <b>FCM</b> に渡します。スマホを起こせるのは Apple と Google だけです。', 3800, n('exp')],
        [L("    title: 'Your order", "    body: 'Order"), 'アプリが<b>動いていなくても</b>、OS が通知を表示します。', 3400, n('lock')],
        [L('Notifications.addNotificationResponseReceivedListener', 'router.push'), 'タップするとホーム画面ではなく <b>/orders/1042</b> でアプリが開きます。', 3600, n('ord')],
        [L('// 4. receipts'), 'プッシュの<b>レシート</b>を確認します。DeviceNotRegistered はアプリが消えたという意味なので、トークンを削除します。', 3800, n('srv')],
        [L("    data: { path"), 'プッシュは少なく、良いものを。注文の更新は送る、毎日の「お久しぶりです」は送らない。', 3400],
        [L("// 1. on the phone"), '適切な瞬間の許可、きれいなトークンの一覧、役に立つディープリンク。', 3400]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'permissions': {
      facts: [['目的の文字列', 'OS がダイアログに表示する文言。iOS では必須'],
        ['実行時の権限', 'Android は危険な権限を使うときに求める(Android 6 以降)'],
        ['canAskAgain', 'OS がもうダイアログを出さないときは false'],
        ['おおよその位置', 'ユーザーは正確な位置の代わりに大まかな位置を共有できる'],
        ['Config plugin', 'ビルド時にネイティブのプロジェクトファイルを書き換える Expo のコード']],
      pitfalls: ['ユーザーがアプリを知る前、最初の起動ですべての権限を求める。',
        '「位置情報が必要です」のようなあいまいな目的の文字列。審査でもユーザーにも拒否される。',
        '許可=正確だと思い込む。おおよその位置も扱う。'],
      uses: ['位置を1回だけ読む店舗検索。', '「スキャン」をタップしたときだけカメラを求めるレシート読み取り。'],
      interview: [{ q: '権限を恒久的に拒否したユーザーにはどう対応しますか?', a: 'canAskAgain が false であることを検出し、機能に何が必要かを説明し、アプリのシステム設定を開くボタンを用意します。さらに手入力などの代わりの道を残して、アプリが使えるようにします。' }]
    },
    'frame-budget': {
      facts: [['フレームの予算', '1000 ms / リフレッシュレート: 60 Hz で 16.7 ms、120 Hz で 8.3 ms'],
        ['JS スレッド', 'React Native で React とあなたのロジックを動かす'],
        ['UI スレッド', 'ネイティブのビューを描く。ここでのアニメーションはなめらか'],
        ['useMemo / memo', '計算した値をキャッシュする / コンポーネントの再描画を省く'],
        ['リリースビルド', '最適化されたビルド。公平に測れる唯一の場所']],
      pitfalls: ['すべてが遅く誤解を招く開発モードで最適化する。',
        '測らずに何でも memo で包む。memo にもコストがある。',
        'props として新しいオブジェクトやインライン関数を作り、memo を無効にする。'],
      uses: ['古い Android スマホでカクつく商品フィード。', '止まってはいけないスワイプで削除のアニメーション。'],
      interview: [{ q: 'スクロール中にリストがカクつきます。どう調べますか?', a: 'リリースビルドと中くらいの端末で再現し、プロファイラーで遅い描画を見つけます。次に重い処理を描画から外し(useMemo、サーバーで事前計算)、行をメモ化し、安定したキーを付け、画像のサイズが適切か確認します。' }]
    },
    'push-notifications': {
      facts: [['APNs', 'Apple Push Notification service。iPhone に届ける'],
        ['FCM', 'Firebase Cloud Messaging。Android スマホに届ける'],
        ['プッシュトークン', '1つの端末にインストールされた1つのアプリの宛先'],
        ['プッシュのレシート', '送信後に読む、プッシュサービスからの配信結果'],
        ['POST_NOTIFICATIONS', 'Android 13 以降の通知の実行時権限']],
      pitfalls: ['まだ何の価値も見せていない最初の画面で通知の許可を求める。',
        '無効なトークンを削除せず、送信のたびに呼び出しが無駄になり指標もゆがむ。',
        'ロック画面に表示される通知の本文に個人情報を入れる。'],
      uses: ['ショッピングアプリの注文と配送の更新。', 'ロック画面に健康の詳細を出さずに、翌日の予約を患者に知らせるクリニック。'],
      interview: [{ q: 'なぜプッシュはサーバーから直接ではなく APNs や FCM を通るのですか?', a: 'OS はバッテリーを節約するため、Apple や Google のサービスへの効率的な接続を1本だけ保っています。端末を起こせるのはそれらのサービスだけです。あなたのサーバー(または Expo のようなサービス)は、デバイストークンを使ってそれらと通信します。' }]
    }
  });
})();
