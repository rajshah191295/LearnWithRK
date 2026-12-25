/* Mobile Apps track: Intermediate lessons (level 'mid'). Uses the stage kit window.TMA from core.js.
 * Each lesson has one render function R(a, k) that paints the full picture of step k.
 * Every class and id starts with tmobileapps- (shared CSS: core.css). People, companies and figures are fictional. */
(function () {
  'use strict';
  var K = window.TMA, I = K.I;
  var S = [];

  /* ======================= 4. Navigation: stacks and tabs ======================= */
  (function () {
    var p = K.P + 'm1-', n = function (s) { return s.split(' ').map(function (x) { return p + x; }).join(' '); };
    var code = [
      '// Expo Router: every file in app/ is a screen',
      '// app/(tabs)/index.tsx   → /            Home tab',
      '// app/(tabs)/cart.tsx    → /cart        Cart tab',
      '// app/product/[id].tsx   → /product/42  detail',
      '// app/login.tsx          → /login',
      "import { Link, router, useLocalSearchParams } from 'expo-router';",
      '',
      '// Home: a link pushes the detail screen',
      '<Link href="/product/42">Rice 5 kg</Link>',
      '',
      '// app/product/[id].tsx',
      'export default function Product() {',
      '  const { id } = useLocalSearchParams<{ id: string }>();',
      '  return <Text>Product {id}</Text>;   // id is the string "42"',
      '}',
      '',
      'router.back();            // pop: back to Home',
      "router.replace('/');      // after login: swap, no way back",
      '',
      '// Android back button and iOS swipe also pop',
      '// deep link (QR code, email, push):',
      '//   pocketpantry://product/42 → the same screen'
    ].join('\n');
    var L = function () { return K.at.apply(null, [code].concat([].slice.call(arguments))); };
    var STACK = [[], ['Home'], ['Home', 'Product 42'], ['Home', 'Product 42'], ['Home'], ['Cart'], ['Home'], ['Home', 'Product 42'], ['Product 42'], ['Home']];
    var SCR = ['', 'Home', 'Product 42', 'Product 42', 'Home', 'Cart', 'Home', 'Product 42', 'Product 42', 'Home'];
    var NOTE = ['', '', '', 'Route params arrive as <b>strings</b>: id is "42". Use Number(id) before you do maths with it.',
      '<b>router.back()</b> pops the top screen. Home was kept in memory, so it shows instantly.',
      'Each tab has <b>its own stack</b>. Switching tabs keeps the Home tab exactly where you left it.',
      'Log in → <b>router.replace(\'/\')</b>: Home takes the place of the login screen, so Back cannot return to it.',
      'The Android back button and the iOS edge swipe <b>pop the same stack</b>. No extra code needed.',
      'A <b>deep link</b> from a QR code or email opens the product screen directly.', ''];
    var R = function (a, k) {
      K.vis(a, k, p, { 'files': [0], 'ph scr t0 t1 slb': [1], 'nt': [3, 8], 'dl': [8, 8], 'moral': [9] });
      var st = STACK[k];
      for (var i = 0; i < 3; i++) {
        K.on(a, n('s' + i), i < st.length);
        a.text(n('s' + i), st[i] || '');
        K.tone(a, n('s' + i), i === st.length - 1 ? 'blue' : 'gray');
      }
      a.text(n('scr'), SCR[k] || '');
      K.tone(a, n('scr'), SCR[k] === 'Product 42' ? 'purple' : SCR[k] === 'Cart' ? 'amber' : 'blue');
      K.tone(a, n('t0'), k === 5 ? 'gray' : 'blue');
      K.tone(a, n('t1'), k === 5 ? 'amber' : 'gray');
      a.text(n('nt'), NOTE[k] || NOTE[3]);
      a.text(n('slb'), k === 5 ? '<b>Cart tab</b> stack' : '<b>Home tab</b> stack');
      K.on(a, n('old'), k === 6);
      K.on(a, n('gest'), k === 7);
    };
    S.push({
      level: 'mid', id: 'navigation', title: 'Navigation: Stacks and Tabs', pillar: 'Navigation', file: 'app/product/[id].tsx',
      tag: 'Screens live on a <b>stack</b>: push to go deeper, pop to go back. <b>Tabs</b> each keep their own stack, and <b>deep links</b> open any screen.',
      code: code,
      html: K.box(n('files'), 20, 16, 360, '<div class="hd">app/ folder = routes</div>' +
          K.field('', '(tabs)/index.tsx', '/') + K.field('', '(tabs)/cart.tsx', '/cart') +
          K.field('', 'product/[id].tsx', '/product/42') + K.field('', 'login.tsx', '/login'), 'blue') +
        K.phone(n('ph'), 400, 16, 180, 372) +
        K.blk(n('scr'), 410, 42, 160, 270, 'Home', 'blue') +
        K.blk(n('t0'), 410, 322, 78, 40, 'Home', 'blue') +
        K.blk(n('t1'), 492, 322, 78, 40, 'Cart', 'gray') +
        K.label(n('slb'), 600, 120, '<b>Home tab</b> stack') +
        K.blk(n('s0'), 600, 300, 180, 48, '', 'gray') +
        K.blk(n('s1'), 600, 244, 180, 48, '', 'gray') +
        K.blk(n('s2'), 600, 188, 180, 48, '', 'gray') +
        K.blk(n('old'), 600, 254, 180, 30, 'Log in (replaced)', 'red', 'tmobileapps-dash') +
        K.chip(n('gest'), 600, 150, '← back button / swipe', 'amber') +
        K.note(n('nt'), 20, 220, 360, '', 'amber') +
        K.chip(n('dl'), 20, 170, 'pocketpantry://product/42', 'purple') +
        K.moral(n('moral'), 'Push to go deeper, pop to go back'),
      steps: K.steps(R, [
        [L('// Expo Router', '// app/(tabs)/index', '// app/(tabs)/cart', '// app/product/[id]', '// app/login'), 'With <b>Expo Router</b>, every file in the app folder is a screen, and its path is the URL.', 3800],
        [L('// app/(tabs)/index'), 'The app opens on the <b>Home tab</b>. Its stack holds one screen: Home.', 3200, n('s0')],
        [L('<Link href'), 'Tapping the Link <b>pushes</b> Product 42 on top of Home. Home stays underneath.', 3400, n('s1')],
        [L('const { id }', 'return <Text>Product'), 'The screen reads <b>id</b> from the URL with useLocalSearchParams.', 3800, n('nt')],
        [L('router.back()'), 'Back <b>pops</b> the top screen and Home appears again, still scrolled where it was.', 3400, n('s0')],
        [L('// app/(tabs)/cart'), 'Switch to the <b>Cart tab</b>: it has its own stack, and the Home tab keeps its history.', 3600, n('t1')],
        [L("router.replace('/')"), 'After login, <b>replace</b> instead of push, so Back never returns to the login form.', 3800, n('old')],
        [L('// Android back button'), 'System back gestures pop the stack on both platforms, so the app feels native.', 3400, n('gest')],
        [L('// deep link', '//   pocketpantry://'), 'A <b>deep link</b> like pocketpantry://product/42 opens the same screen from outside the app.', 3800, n('dl')],
        [L('// Expo Router'), 'Think in stacks: push forward, pop back, replace when the past screen must not return.', 3400]
      ])
    });
  })();

  /* ======================= 5. Fetching data and going offline ======================= */
  (function () {
    var p = K.P + 'm2-', n = function (s) { return s.split(' ').map(function (x) { return p + x; }).join(' '); };
    var TRIES = 4, WAITS = []; for (var t = 0; t < TRIES - 1; t++) WAITS.push(Math.pow(2, t));
    var TOTAL = WAITS.reduce(function (s, x) { return s + x; }, 0);
    if (WAITS.join() !== '1,2,4' || TOTAL !== 7) throw new Error('mobile-apps offline: data drifted');
    var PX = 50;                                                   // 50 px per second on the timeline
    var code = [
      "import AsyncStorage from '@react-native-async-storage/async-storage';",
      '',
      'type State =',
      "  | { kind: 'loading' }",
      "  | { kind: 'ok'; items: Item[]; fromCache: boolean }",
      "  | { kind: 'error'; message: string };",
      '',
      'async function load(setState: (s: State) => void) {',
      "  const cached = await AsyncStorage.getItem('products');",
      "  if (cached) setState({ kind: 'ok', items: JSON.parse(cached), fromCache: true });",
      "  else setState({ kind: 'loading' });",
      '  try {',
      "    const res = await fetchWithRetry('https://api.example.com/products');",
      '    const items: Item[] = await res.json();',
      "    setState({ kind: 'ok', items, fromCache: false });",
      "    await AsyncStorage.setItem('products', JSON.stringify(items));",
      '  } catch {',
      "    if (!cached) setState({ kind: 'error', message: 'Offline. Pull to retry.' });",
      '  }',
      '}',
      '',
      'async function fetchWithRetry(url: string, tries = 4) {',
      '  for (let i = 0; i < tries; i++) {',
      '    try {',
      '      const res = await fetch(url);',
      '      if (res.ok) return res;',
      '    } catch {}                       // no network: try again',
      '    if (i < tries - 1)',
      '      await new Promise(r => setTimeout(r, 1000 * 2 ** i)); // 1s, 2s, 4s',
      '  }',
      "  throw new Error('network');",
      '}'
    ].join('\n');
    var L = function () { return K.at.apply(null, [code].concat([].slice.call(arguments))); };
    var STATE = ['', 'loading', 'ok', 'ok', 'ok', 'ok', 'error', 'ok', 'ok', ''];
    var SCR = ['', 'Loading…', 'Rice · Miso · Tofu · Nori · Tea', 'Rice · Miso · Tofu · Nori · Tea', 'Rice · Miso · Tofu · Nori · Tea',
      'Rice · Miso · Tofu · Nori · Tea', 'Offline. Pull to retry.', 'Rice · Miso · Tofu · Nori · Tea · Soba (new)', 'Rice · Miso · Tofu · Nori · Tea · Soba (new)', ''];
    var NET = [1, 1, 1, 0, 0, 0, 0, 1, 1, 1];
    var NOTE = ['', 'First launch: nothing saved yet, so the <b>loading</b> state shows.', 'The server answers <b>200 OK</b>. The list shows and a copy is <b>saved on the phone</b>.',
      'Next morning, in a tunnel: the saved copy shows <b>at once</b>, marked as a saved copy.', 'The request fails. <b>fetchWithRetry</b> waits 1 s, 2 s, then 4 s between tries.',
      'All 4 tries failed after <b>7 s</b> of waiting, but the user still sees the saved list: no error screen.',
      'A new phone with no saved copy and no network: the <b>error</b> state, with a way to retry.',
      'Back online: pull to refresh. Fresh data replaces the copy and the badge disappears.',
      'Pattern: show saved data first, then refresh in the background (<b>stale-while-revalidate</b>).', ''];
    var R = function (a, k) {
      K.vis(a, k, p, { 'st0 st1 st2': [0, 8], 'ph scr net api w0': [1, 8], 'nt': [1, 8], 'db': [2, 8], 'moral': [9] });
      ['loading', 'ok', 'error'].forEach(function (s, i) {
        K.tone(a, n('st' + i), STATE[k] === s ? (s === 'error' ? 'red' : s === 'ok' ? 'green' : 'amber') : 'gray');
      });
      a.text(n('scr'), SCR[k] || SCR[2]);
      K.tone(a, n('scr'), k === 6 ? 'red' : k === 1 ? 'amber' : 'green');
      K.on(a, n('badge'), k >= 3 && k <= 5);
      a.text(n('net'), NET[k] ? 'Online' : 'Offline');
      K.tone(a, n('net'), NET[k] ? 'green' : 'red');
      K.wtone(a, n('w0'), NET[k] ? 'tmobileapps-ok' : 'tmobileapps-bad');
      a.text(n('nt'), NOTE[k] || NOTE[1]);
      K.on(a, n('tl b0 b1 b2 l0 l1 l2'), k === 4 || k === 5);
      K.on(a, n('db'), k >= 2 && k !== 6);
      a.text(n('dbv'), k >= 7 ? '6 products (fresh)' : '5 products');
      K.cls(a, n('db'), 'tmobileapps-hot', k === 2 || k === 3 || k === 7);
    };
    var bx = 450;
    S.push({
      level: 'mid', id: 'offline-data', title: 'Fetching Data and Going Offline', pillar: 'Data', file: 'loadProducts.ts',
      tag: 'Phones lose signal. Model <b>loading, ok and error</b> states, keep a <b>saved copy</b> on the device, and <b>retry with backoff</b>.',
      code: code,
      html: K.svg(K.wire(n('w0'), 'M 206 110 L 596 70', { marker: 'none' })) +
        K.phone(n('ph'), 20, 16, 180, 372) +
        K.blk(n('scr'), 30, 70, 160, 260, '', 'green') +
        K.chip(n('badge'), 44, 40, 'Saved copy', 'amber') +
        K.chip(n('st0'), 230, 16, 'loading', 'gray') + K.chip(n('st1'), 330, 16, 'ok', 'gray') + K.chip(n('st2'), 400, 16, 'error', 'gray') +
        K.chip(n('net'), 500, 16, 'Online', 'green') +
        K.box(n('api'), 600, 30, 180, '<div class="hd">API server</div><div class="tmobileapps-sub">api.example.com</div>', 'blue') +
        K.box(n('db'), 230, 300, 200, '<div class="hd">AsyncStorage</div><div class="tmobileapps-sub" id="' + n('dbv') + '">5 products</div>', 'purple') +
        K.label(n('tl'), bx, 270, 'retry waits') +
        K.bar(n('b0'), bx, 296, WAITS[0] * PX - 4, 'amber') + K.bar(n('b1'), bx + WAITS[0] * PX, 296, WAITS[1] * PX - 4, 'amber') +
        K.bar(n('b2'), bx + (WAITS[0] + WAITS[1]) * PX, 296, WAITS[2] * PX - 4, 'red') +
        K.label(n('l0'), bx, 318, '1 s') + K.label(n('l1'), bx + WAITS[0] * PX, 318, '2 s') + K.label(n('l2'), bx + (WAITS[0] + WAITS[1]) * PX, 318, '4 s') +
        K.note(n('nt'), 230, 140, 550, '', 'blue') +
        K.moral(n('moral'), 'Design for no signal, not just for fast Wi-Fi'),
      steps: K.steps(R, [
        [L('type State', "  | { kind: 'loading' }", "  | { kind: 'ok'", "  | { kind: 'error'"), 'A screen that loads data is always in one of <b>three states</b>: loading, ok or error. Model them as one type.', 3800],
        [L("const cached", "else setState({ kind: 'loading' })"), 'Nothing is saved yet, so the screen shows <b>Loading…</b>.', 3200, n('scr')],
        [L("const res = await fetchWithRetry", "setState({ kind: 'ok', items, fromCache: false })", "await AsyncStorage.setItem"), 'The fetch succeeds: the list appears, and a copy goes into <b>AsyncStorage</b> on the phone.', 3800, n('db')],
        [L("if (cached) setState"), 'Next launch, offline: the <b>saved copy</b> shows instantly. Users see their list, not a spinner.', 3600, n('badge')],
        [L('async function fetchWithRetry', 'await new Promise'), 'Each failed try waits longer: <b>1 s, 2 s, 4 s</b>. This is exponential backoff; it stops a weak network being hammered.', 4000, n('b2')],
        [L("throw new Error('network')", "if (!cached)"), 'After 4 tries the error is caught, but there is a saved copy, so the screen stays useful.', 3800],
        [L("setState({ kind: 'error'"), 'Only with <b>no copy and no network</b> does the error state show, with a clear message and a retry.', 3600, n('scr')],
        [L("setState({ kind: 'ok', items, fromCache: false })"), 'Back online, a refresh brings <b>6 products</b>; the copy on the phone is updated too.', 3600, n('db')],
        [L("if (cached) setState", "const res = await fetchWithRetry"), 'Show what you have, then refresh. Libraries such as TanStack Query package this pattern for you.', 3800],
        [L('type State'), 'Every screen that loads data needs a loading, an ok and an error picture, and a plan for no signal.', 3400]
      ])
    });
  })();

  /* ======================= 6. Flutter: widgets and setState ======================= */
  (function () {
    var p = K.P + 'm3-', n = function (s) { return s.split(' ').map(function (x) { return p + x; }).join(' '); };
    var code = [
      "import 'package:flutter/material.dart';",
      '',
      'class CartBadge extends StatefulWidget {',
      '  const CartBadge({super.key});',
      '  @override',
      '  State<CartBadge> createState() => _CartBadgeState();',
      '}',
      '',
      'class _CartBadgeState extends State<CartBadge> {',
      '  int count = 0;',
      '',
      '  @override',
      '  Widget build(BuildContext context) {',
      '    return Column(children: [',
      "      Text('Cart: $count'),",
      "      const Text('PocketPantry'),     // const: reused, never rebuilt",
      '      ElevatedButton(',
      '        onPressed: () => setState(() => count++),',
      "        child: const Text('Add'),",
      '      ),',
      '    ]);',
      '  }',
      '}'
    ].join('\n');
    var L = function () { return K.at.apply(null, [code].concat([].slice.call(arguments))); };
    var CNT = [0, 0, 0, 1, 1, 1, 1, 1, 1, 1];
    var NOTE = ['In Flutter <b>everything is a widget</b>: text, buttons, padding, even the layout. Widgets nest into a tree.',
      'A StatefulWidget is fixed configuration. Its <b>State</b> object lives on and holds count.',
      '<b>build()</b> returns the widget tree. Flutter turns it into pixels on the screen.',
      'Tap Add: <b>setState</b> changes count to 1 and marks this widget as needing a rebuild.',
      'build() runs again and creates <b>new widget objects</b>. That is cheap: widgets are small, short-lived descriptions.',
      '', 'The <b>const</b> Text is the same object every time, so Flutter skips it.',
      '<b>Hot reload</b>: change the label to "Add to cart" and save. The screen updates in about a second and count stays 1.',
      'React Native has the same idea: State ≈ useState, build() ≈ the component function.', ''];
    var R = function (a, k) {
      K.vis(a, k, p, { 'nCB nCol nT nC nB nA e0 e1 e2 e3 e4': [0, 8], 'st': [1, 8], 'ph pT pC pB': [2, 8], 'nt': function (k) { return k <= 8 && k !== 5; },
        'tr0 tr1 tr2 tw0 tw1': [5, 5], 'moral': [9] });
      a.text(n('cnt'), String(CNT[k]));
      a.text(n('nT'), "Text('Cart: " + CNT[k] + "')");
      a.text(n('pT'), 'Cart: ' + CNT[k]);
      var lab = k >= 7 ? 'Add to cart' : 'Add';
      a.text(n('nA'), "Text('" + lab + "')");
      a.text(n('pB'), lab);
      a.text(n('nt'), NOTE[k] || NOTE[0]);
      K.tone(a, n('nCB'), k === 3 ? 'amber' : 'blue');
      K.tone(a, n('nCol nB'), k === 4 ? 'amber' : 'blue');
      K.tone(a, n('nA'), k === 4 || k === 7 ? 'amber' : 'blue');
      K.tone(a, n('nT'), k === 4 ? 'amber' : k === 5 ? 'green' : 'blue');
      K.tone(a, n('nC'), k === 6 ? 'gray' : k === 4 ? 'gray' : 'blue');
      K.cls(a, n('nC'), 'tmobileapps-hot', k === 6);
      K.cls(a, n('pT'), 'tmobileapps-hot', k === 3 || k === 5);
      K.cls(a, n('pB'), 'tmobileapps-hot', k === 7);
      K.cls(a, n('st'), 'tmobileapps-hot', k === 3);
    };
    S.push({
      level: 'mid', id: 'flutter-widgets', title: 'Flutter: Widgets and setState', pillar: 'Flutter', file: 'cart_badge.dart', lang: 'java',
      tag: 'In Flutter the UI is a <b>tree of widgets</b>. <b>setState</b> asks for a rebuild, and Flutter updates only the parts that changed.',
      code: code,
      html: K.svg(K.wire(n('e0'), 'M 290 66 L 290 86') + K.wire(n('e1'), 'M 270 126 L 110 158') + K.wire(n('e2'), 'M 290 126 L 290 158') +
          K.wire(n('e3'), 'M 310 126 L 470 158') + K.wire(n('e4'), 'M 470 198 L 470 222')) +
        K.box(n('st'), 20, 16, 160, '<div class="hd">State</div>' + K.field('', 'count', '<span id="' + n('cnt') + '">0</span>'), 'purple') +
        K.blk(n('nCB'), 200, 26, 180, 40, 'CartBadge', 'blue') +
        K.blk(n('nCol'), 200, 86, 180, 40, 'Column', 'blue') +
        K.blk(n('nT'), 20, 160, 180, 38, '', 'blue') +
        K.blk(n('nC'), 206, 160, 168, 38, "const Text('PocketPantry')", 'blue') +
        K.blk(n('nB'), 380, 160, 180, 38, 'ElevatedButton', 'blue') +
        K.blk(n('nA'), 380, 224, 180, 38, '', 'blue') +
        K.phone(n('ph'), 600, 16, 180, 250) +
        K.blk(n('pT'), 614, 48, 152, 40, 'Cart: 0', 'gray') +
        K.blk(n('pC'), 614, 98, 152, 40, 'PocketPantry', 'gray') +
        K.blk(n('pB'), 624, 180, 132, 40, 'Add', 'purple') +
        K.note(n('nt'), 20, 290, 760, '', 'blue') +
        K.blk(n('tr0'), 20, 290, 230, 56, 'Widget tree<br>new on every build', 'amber') +
        K.blk(n('tr1'), 285, 290, 230, 56, 'Element tree<br>kept, matched by type', 'blue') +
        K.blk(n('tr2'), 550, 290, 230, 56, 'Render tree<br>only Cart text repaints', 'green') +
        K.svg(K.wire(n('tw0'), 'M 252 318 L 282 318') + K.wire(n('tw1'), 'M 517 318 L 547 318')) +
        K.moral(n('moral'), 'Describe the UI for the current state; Flutter does the diff'),
      steps: K.steps(R, [
        [L("import 'package:flutter", 'return Column'), 'Flutter apps are written in <b>Dart</b>, and the whole screen is a tree of <b>widgets</b>.', 3400],
        [L('class CartBadge extends StatefulWidget', 'class _CartBadgeState', '  int count = 0;'), 'CartBadge is a <b>StatefulWidget</b>. The count lives in its State object, which survives rebuilds.', 3800, n('st')],
        [L('  Widget build(', '    return Column'), '<b>build()</b> describes the UI for the current state: a Column with a text, a title and a button.', 3600],
        [L('onPressed: () => setState'), 'Tapping the button calls <b>setState</b>: count becomes 1 and CartBadge is marked dirty.', 3600, n('nCB')],
        [L('  Widget build(', "Text('Cart: $count')"), 'Flutter calls <b>build()</b> again. It makes new widget objects for the whole subtree, which is fast.', 3800],
        [L("Text('Cart: $count')"), 'Behind the widgets, Flutter keeps <b>elements</b> and <b>render objects</b>. It compares, and repaints only the cart text.', 4000, n('tr2')],
        [L("const Text('PocketPantry')"), 'A <b>const</b> widget is created once at compile time. Flutter sees it is identical and skips it.', 3600, n('nC')],
        [L("child: const Text('Add')"), 'Edit the button label and save: <b>hot reload</b> swaps the code but keeps the State, so count is still 1.', 4000, n('pB')],
        [L('onPressed: () => setState'), 'Same model as React: state changes, the UI function runs again, the framework applies the difference.', 3600],
        [L('  Widget build('), 'Keep build() fast and side-effect free, and mark unchanging widgets const.', 3400]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'navigation': {
      facts: [['Stack', 'Screens on top of each other; push adds, pop removes'],
        ['Tabs', 'Top-level sections, each with its own stack'],
        ['Expo Router', 'File-based routing for React Native, built on React Navigation'],
        ['replace', 'Swap the current screen so it is not in the history'],
        ['Deep link', 'A URL (custom scheme or https universal / app link) that opens a screen']],
      pitfalls: ['Pushing the login screen and leaving it in history, so Back logs the user out of the flow.',
        'Treating route params as numbers: they arrive as strings.',
        'Passing whole objects through params instead of an id; the screen should load by id.'],
      uses: ['A shop: Home and Cart tabs, product details pushed on top.', 'A QR code on a poster that opens a campaign page in the app.'],
      interview: [{ q: 'Why use replace after a successful login?', a: 'So the login screen leaves the history. With push, the back button or swipe would return the user to a form they no longer need.' }]
    },
    'offline-data': {
      facts: [['AsyncStorage', 'Simple key-value storage on the device; not for secrets'],
        ['Exponential backoff', 'Wait 1, 2, 4… seconds between retries'],
        ['Stale-while-revalidate', 'Show cached data, refresh in the background'],
        ['Discriminated union', 'One state type with a kind field: loading | ok | error'],
        ['SecureStore / Keychain', 'Where tokens and secrets belong instead']],
      pitfalls: ['Only testing on office Wi-Fi: try airplane mode and slow network profiles.',
        'Showing an error screen when a saved copy exists.',
        'Retrying forever, or retrying a POST that is not safe to repeat without an idempotency key.'],
      uses: ['A delivery driver app that works in basements and tunnels.', 'A news app that opens instantly with yesterday\'s articles.'],
      interview: [{ q: 'How would you make a list screen usable offline?', a: 'Persist the last good response on the device, render it first with a "saved copy" hint, refresh in the background with retry and backoff, and show the error state only when there is nothing saved.' }]
    },
    'flutter-widgets': {
      facts: [['Widget', 'An immutable description of part of the UI'],
        ['StatefulWidget + State', 'The widget is configuration; State holds data across rebuilds'],
        ['setState', 'Updates state and schedules build() again'],
        ['const constructor', 'Builds the widget once at compile time; Flutter can skip it'],
        ['Hot reload', 'Injects changed code into the running app and keeps state']],
      pitfalls: ['Doing slow work (network, parsing) inside build().',
        'Calling setState after the widget is gone (check mounted after an await).',
        'Putting all state at the top so every tap rebuilds the whole screen.'],
      uses: ['A cart badge that updates when items are added.', 'Design-heavy apps that need the same look on iOS and Android.'],
      interview: [{ q: 'If build() creates new widgets every time, why is Flutter fast?', a: 'Widgets are cheap, immutable descriptions. Flutter keeps the element and render trees, matches new widgets to old elements by type and key, and only re-lays out and repaints what changed.' }]
    }
  });
})();
