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
    var NOTE = ['', '', '', 'ルートのパラメーターは<b>文字列</b>で届きます。id は "42" です。計算の前に Number(id) を使います。',
      '<b>router.back()</b> は一番上の画面を pop します。Home はメモリに残っていたので、すぐに表示されます。',
      'タブごとに<b>自分のスタック</b>があります。タブを切り替えても、Home タブは離れたときのままです。',
      'ログイン → <b>router.replace(\'/\')</b>: Home がログイン画面と入れ替わるので、戻るでそこへは戻れません。',
      'Android の戻るボタンと iOS の端からのスワイプは<b>同じスタックを pop</b> します。追加のコードは不要です。',
      'QR コードやメールの<b>ディープリンク</b>から、商品画面を直接開きます。', ''];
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
      a.text(n('slb'), k === 5 ? '<b>Cart タブ</b>のスタック' : '<b>Home タブ</b>のスタック');
      K.on(a, n('old'), k === 6);
      K.on(a, n('gest'), k === 7);
    };
    S.push({
      level: 'mid', id: 'navigation', title: 'ナビゲーション: スタックとタブ', pillar: 'ナビゲーション', file: 'app/product/[id].tsx',
      tag: '画面は<b>スタック</b>に積まれます。進むときは push、戻るときは pop。<b>タブ</b>はそれぞれ自分のスタックを持ち、<b>ディープリンク</b>はどの画面でも開けます。',
      code: code,
      html: K.box(n('files'), 20, 16, 360, '<div class="hd">app/ フォルダー = ルート</div>' +
          K.field('', '(tabs)/index.tsx', '/') + K.field('', '(tabs)/cart.tsx', '/cart') +
          K.field('', 'product/[id].tsx', '/product/42') + K.field('', 'login.tsx', '/login'), 'blue') +
        K.phone(n('ph'), 400, 16, 180, 372) +
        K.blk(n('scr'), 410, 42, 160, 270, 'Home', 'blue') +
        K.blk(n('t0'), 410, 322, 78, 40, 'Home', 'blue') +
        K.blk(n('t1'), 492, 322, 78, 40, 'Cart', 'gray') +
        K.label(n('slb'), 600, 120, '<b>Home タブ</b>のスタック') +
        K.blk(n('s0'), 600, 300, 180, 48, '', 'gray') +
        K.blk(n('s1'), 600, 244, 180, 48, '', 'gray') +
        K.blk(n('s2'), 600, 188, 180, 48, '', 'gray') +
        K.blk(n('old'), 600, 254, 180, 30, 'ログイン(置き換え済み)', 'red', 'tmobileapps-dash') +
        K.chip(n('gest'), 600, 150, '← 戻るボタン / スワイプ', 'amber') +
        K.note(n('nt'), 20, 220, 360, '', 'amber') +
        K.chip(n('dl'), 20, 170, 'pocketpantry://product/42', 'purple') +
        K.moral(n('moral'), '進むときは push、戻るときは pop'),
      steps: K.steps(R, [
        [L('// Expo Router', '// app/(tabs)/index', '// app/(tabs)/cart', '// app/product/[id]', '// app/login'), '<b>Expo Router</b> では、app フォルダーのファイル1つが1画面で、そのパスが URL です。', 3800],
        [L('// app/(tabs)/index'), 'アプリは <b>Home タブ</b>で開きます。スタックには Home の1画面だけです。', 3200, n('s0')],
        [L('<Link href'), 'Link をタップすると Product 42 が Home の上に <b>push</b> されます。Home は下に残ります。', 3400, n('s1')],
        [L('const { id }', 'return <Text>Product'), '画面は useLocalSearchParams で URL から <b>id</b> を読みます。', 3800, n('nt')],
        [L('router.back()'), '戻るで一番上の画面が <b>pop</b> され、Home がスクロール位置もそのままで再び現れます。', 3400, n('s0')],
        [L('// app/(tabs)/cart'), '<b>Cart タブ</b>に切り替え: 自分のスタックを持ち、Home タブは履歴を保ちます。', 3600, n('t1')],
        [L("router.replace('/')"), 'ログイン後は push ではなく <b>replace</b> を使い、戻るでログインフォームに戻らないようにします。', 3800, n('old')],
        [L('// Android back button'), 'システムの戻るジェスチャーは両方のプラットフォームでスタックを pop するので、アプリがネイティブらしく感じられます。', 3400, n('gest')],
        [L('// deep link', '//   pocketpantry://'), 'pocketpantry://product/42 のような<b>ディープリンク</b>は、アプリの外から同じ画面を開きます。', 3800, n('dl')],
        [L('// Expo Router'), 'スタックで考えます。進むは push、戻るは pop、前の画面に戻ってはいけないときは replace。', 3400]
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
    var SCR = ['', '読み込み中…', 'お米 · 味噌 · 豆腐 · 海苔 · お茶', 'お米 · 味噌 · 豆腐 · 海苔 · お茶', 'お米 · 味噌 · 豆腐 · 海苔 · お茶',
      'お米 · 味噌 · 豆腐 · 海苔 · お茶', 'オフラインです。引っぱって再試行。', 'お米 · 味噌 · 豆腐 · 海苔 · お茶 · そば(新)', 'お米 · 味噌 · 豆腐 · 海苔 · お茶 · そば(新)', ''];
    var NET = [1, 1, 1, 0, 0, 0, 0, 1, 1, 1];
    var NOTE = ['', '初回起動: まだ何も保存されていないので、<b>loading</b> の状態が表示されます。', 'サーバーが <b>200 OK</b> を返します。リストが表示され、コピーが<b>スマホに保存</b>されます。',
      '翌朝、トンネルの中: 保存したコピーが<b>すぐに</b>、保存したコピーである印つきで表示されます。', 'リクエストが失敗します。<b>fetchWithRetry</b> は試行の間に 1 秒、2 秒、4 秒と待ちます。',
      '<b>7 秒</b>待って4回とも失敗しましたが、ユーザーには保存したリストが見えています。エラー画面は出ません。',
      '保存したコピーもネットワークもない新しいスマホ: 再試行の手段つきの <b>error</b> の状態です。',
      'オンラインに復帰: 引っぱって更新。新しいデータがコピーと入れ替わり、バッジが消えます。',
      'パターン: まず保存したデータを見せ、裏で更新する(<b>stale-while-revalidate</b>)。', ''];
    var R = function (a, k) {
      K.vis(a, k, p, { 'st0 st1 st2': [0, 8], 'ph scr net api w0': [1, 8], 'nt': [1, 8], 'db': [2, 8], 'moral': [9] });
      ['loading', 'ok', 'error'].forEach(function (s, i) {
        K.tone(a, n('st' + i), STATE[k] === s ? (s === 'error' ? 'red' : s === 'ok' ? 'green' : 'amber') : 'gray');
      });
      a.text(n('scr'), SCR[k] || SCR[2]);
      K.tone(a, n('scr'), k === 6 ? 'red' : k === 1 ? 'amber' : 'green');
      K.on(a, n('badge'), k >= 3 && k <= 5);
      a.text(n('net'), NET[k] ? 'オンライン' : 'オフライン');
      K.tone(a, n('net'), NET[k] ? 'green' : 'red');
      K.wtone(a, n('w0'), NET[k] ? 'tmobileapps-ok' : 'tmobileapps-bad');
      a.text(n('nt'), NOTE[k] || NOTE[1]);
      K.on(a, n('tl b0 b1 b2 l0 l1 l2'), k === 4 || k === 5);
      K.on(a, n('db'), k >= 2 && k !== 6);
      a.text(n('dbv'), k >= 7 ? '6 商品(最新)' : '5 商品');
      K.cls(a, n('db'), 'tmobileapps-hot', k === 2 || k === 3 || k === 7);
    };
    var bx = 450;
    S.push({
      level: 'mid', id: 'offline-data', title: 'データの取得とオフライン対応', pillar: 'データ', file: 'loadProducts.ts',
      tag: 'スマホは電波を失います。<b>loading、ok、error</b> の状態をモデル化し、端末に<b>保存したコピー</b>を持ち、<b>バックオフしながら再試行</b>します。',
      code: code,
      html: K.svg(K.wire(n('w0'), 'M 206 110 L 596 70', { marker: 'none' })) +
        K.phone(n('ph'), 20, 16, 180, 372) +
        K.blk(n('scr'), 30, 70, 160, 260, '', 'green') +
        K.chip(n('badge'), 44, 40, '保存したコピー', 'amber') +
        K.chip(n('st0'), 230, 16, 'loading', 'gray') + K.chip(n('st1'), 330, 16, 'ok', 'gray') + K.chip(n('st2'), 400, 16, 'error', 'gray') +
        K.chip(n('net'), 500, 16, 'オンライン', 'green') +
        K.box(n('api'), 600, 30, 180, '<div class="hd">API サーバー</div><div class="tmobileapps-sub">api.example.com</div>', 'blue') +
        K.box(n('db'), 230, 300, 200, '<div class="hd">AsyncStorage</div><div class="tmobileapps-sub" id="' + n('dbv') + '">5 商品</div>', 'purple') +
        K.label(n('tl'), bx, 270, '再試行の待ち時間') +
        K.bar(n('b0'), bx, 296, WAITS[0] * PX - 4, 'amber') + K.bar(n('b1'), bx + WAITS[0] * PX, 296, WAITS[1] * PX - 4, 'amber') +
        K.bar(n('b2'), bx + (WAITS[0] + WAITS[1]) * PX, 296, WAITS[2] * PX - 4, 'red') +
        K.label(n('l0'), bx, 318, '1 s') + K.label(n('l1'), bx + WAITS[0] * PX, 318, '2 s') + K.label(n('l2'), bx + (WAITS[0] + WAITS[1]) * PX, 318, '4 s') +
        K.note(n('nt'), 230, 140, 550, '', 'blue') +
        K.moral(n('moral'), '速い Wi-Fi だけでなく、電波のない状況に向けて設計する'),
      steps: K.steps(R, [
        [L('type State', "  | { kind: 'loading' }", "  | { kind: 'ok'", "  | { kind: 'error'"), 'データを読み込む画面は、いつも <b>3つの状態</b>のどれか: loading、ok、error。1つの型でモデル化します。', 3800],
        [L("const cached", "else setState({ kind: 'loading' })"), 'まだ何も保存されていないので、画面には<b>読み込み中…</b>と表示されます。', 3200, n('scr')],
        [L("const res = await fetchWithRetry", "setState({ kind: 'ok', items, fromCache: false })", "await AsyncStorage.setItem"), '取得が成功: リストが表示され、コピーがスマホの <b>AsyncStorage</b> に入ります。', 3800, n('db')],
        [L("if (cached) setState"), '次の起動、オフライン: <b>保存したコピー</b>がすぐに表示されます。ユーザーにはスピナーではなくリストが見えます。', 3600, n('badge')],
        [L('async function fetchWithRetry', 'await new Promise'), '失敗するたびに待ち時間が延びます: <b>1 秒、2 秒、4 秒</b>。これが指数バックオフで、弱いネットワークを叩き続けるのを防ぎます。', 4000, n('b2')],
        [L("throw new Error('network')", "if (!cached)"), '4回試したあとエラーを捕まえますが、保存したコピーがあるので画面は役に立つままです。', 3800],
        [L("setState({ kind: 'error'"), '<b>コピーもネットワークもない</b>ときだけ、わかりやすいメッセージと再試行つきで error の状態を表示します。', 3600, n('scr')],
        [L("setState({ kind: 'ok', items, fromCache: false })"), 'オンラインに戻って更新すると <b>6 商品</b>が届き、スマホのコピーも更新されます。', 3600, n('db')],
        [L("if (cached) setState", "const res = await fetchWithRetry"), 'あるものを見せてから更新します。TanStack Query のようなライブラリは、このパターンをまとめて提供します。', 3800],
        [L('type State'), 'データを読み込むどの画面にも、loading、ok、error の絵と、電波がないときの計画が必要です。', 3400]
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
    var NOTE = ['Flutter では<b>すべてがウィジェット</b>です。文字、ボタン、余白、レイアウトさえも。ウィジェットは入れ子になってツリーを作ります。',
      'StatefulWidget は固定の設定です。その <b>State</b> オブジェクトが生き続け、count を持ちます。',
      '<b>build()</b> はウィジェットのツリーを返します。Flutter がそれを画面のピクセルにします。',
      'Add をタップ: <b>setState</b> が count を 1 にし、このウィジェットを作り直しが必要だと印をつけます。',
      'build() がもう一度動き、<b>新しいウィジェットオブジェクト</b>を作ります。ウィジェットは小さく短命な記述なので、安く済みます。',
      '', '<b>const</b> の Text は毎回同じオブジェクトなので、Flutter は飛ばします。',
      '<b>ホットリロード</b>: ラベルを "Add to cart" に変えて保存します。画面は約1秒で更新され、count は 1 のままです。',
      'React Native も同じ考え方です。State ≈ useState、build() ≈ コンポーネント関数。', ''];
    var R = function (a, k) {
      K.vis(a, k, p, { 'nCB nCol nT nC nB nA e0 e1 e2 e3 e4': [0, 8], 'st': [1, 8], 'ph pT pC pB': [2, 8], 'nt': function (k) { return k <= 8 && k !== 5; },
        'tr0 tr1 tr2 tw0 tw1': [5, 5], 'moral': [9] });
      a.text(n('cnt'), String(CNT[k]));
      a.text(n('nT'), "Text('Cart: " + CNT[k] + "')");
      a.text(n('pT'), 'カート: ' + CNT[k]);
      var lab = k >= 7 ? 'カートに入れる' : 'Add';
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
      level: 'mid', id: 'flutter-widgets', title: 'Flutter: ウィジェットと setState', pillar: 'Flutter', file: 'cart_badge.dart', lang: 'java',
      tag: 'Flutter では UI は<b>ウィジェットのツリー</b>です。<b>setState</b> が作り直しを頼み、Flutter は変わった部分だけを更新します。',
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
        K.blk(n('pT'), 614, 48, 152, 40, 'カート: 0', 'gray') +
        K.blk(n('pC'), 614, 98, 152, 40, 'PocketPantry', 'gray') +
        K.blk(n('pB'), 624, 180, 132, 40, 'Add', 'purple') +
        K.note(n('nt'), 20, 290, 760, '', 'blue') +
        K.blk(n('tr0'), 20, 290, 230, 56, 'ウィジェットツリー<br>build のたびに新しく作る', 'amber') +
        K.blk(n('tr1'), 285, 290, 230, 56, 'エレメントツリー<br>保持し、型で対応づける', 'blue') +
        K.blk(n('tr2'), 550, 290, 230, 56, 'レンダーツリー<br>Cart の文字だけ再描画', 'green') +
        K.svg(K.wire(n('tw0'), 'M 252 318 L 282 318') + K.wire(n('tw1'), 'M 517 318 L 547 318')) +
        K.moral(n('moral'), '今の状態の UI を記述すれば、差分は Flutter が取る'),
      steps: K.steps(R, [
        [L("import 'package:flutter", 'return Column'), 'Flutter のアプリは <b>Dart</b> で書き、画面全体が<b>ウィジェット</b>のツリーです。', 3400],
        [L('class CartBadge extends StatefulWidget', 'class _CartBadgeState', '  int count = 0;'), 'CartBadge は <b>StatefulWidget</b> です。count は State オブジェクトにあり、作り直しを越えて残ります。', 3800, n('st')],
        [L('  Widget build(', '    return Column'), '<b>build()</b> は今の状態の UI を記述します: 文字、タイトル、ボタンを持つ Column です。', 3600],
        [L('onPressed: () => setState'), 'ボタンをタップすると <b>setState</b> が呼ばれ、count が 1 になり、CartBadge に作り直しの印がつきます。', 3600, n('nCB')],
        [L('  Widget build(', "Text('Cart: $count')"), 'Flutter が <b>build()</b> をもう一度呼びます。サブツリー全体の新しいウィジェットを作りますが、速い処理です。', 3800],
        [L("Text('Cart: $count')"), 'ウィジェットの裏で、Flutter は<b>エレメント</b>と<b>レンダーオブジェクト</b>を保持しています。比べて、カートの文字だけを再描画します。', 4000, n('tr2')],
        [L("const Text('PocketPantry')"), '<b>const</b> のウィジェットはコンパイル時に一度だけ作られます。Flutter は同じものだと判断して飛ばします。', 3600, n('nC')],
        [L("child: const Text('Add')"), 'ボタンのラベルを編集して保存: <b>ホットリロード</b>はコードを入れ替えますが State は残すので、count は 1 のままです。', 4000, n('pB')],
        [L('onPressed: () => setState'), 'React と同じモデルです。状態が変わり、UI 関数がもう一度動き、フレームワークが差分を反映します。', 3600],
        [L('  Widget build('), 'build() は速く副作用なしに保ち、変わらないウィジェットには const を付けます。', 3400]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'navigation': {
      facts: [['スタック', '画面を重ねたもの。push で追加、pop で削除'],
        ['タブ', '最上位のセクション。それぞれ自分のスタックを持つ'],
        ['Expo Router', 'React Navigation の上に作られた、React Native のファイルベースのルーティング'],
        ['replace', '今の画面を入れ替え、履歴に残さない'],
        ['ディープリンク', '画面を開く URL(独自スキーム、または https のユニバーサルリンク / App Link)']],
      pitfalls: ['ログイン画面を push して履歴に残し、戻るでユーザーが流れから外れる。',
        'ルートのパラメーターを数値として扱う。文字列で届く。',
        'id ではなくオブジェクト全体をパラメーターで渡す。画面は id で読み込むべき。'],
      uses: ['ショップ: Home と Cart のタブ、その上に push される商品の詳細。', 'ポスターの QR コードから、アプリ内のキャンペーンページを開く。'],
      interview: [{ q: 'ログイン成功後に replace を使うのはなぜですか?', a: 'ログイン画面を履歴から外すためです。push だと、戻るボタンやスワイプでもう不要なフォームに戻ってしまいます。' }]
    },
    'offline-data': {
      facts: [['AsyncStorage', '端末上の簡単なキーと値の保存。秘密情報には使わない'],
        ['指数バックオフ', '再試行の間に 1、2、4… 秒と待つ'],
        ['Stale-while-revalidate', 'キャッシュを見せ、裏で更新する'],
        ['判別可能なユニオン型', 'kind フィールドを持つ1つの状態型: loading | ok | error'],
        ['SecureStore / Keychain', 'トークンや秘密情報を置くべき場所']],
      pitfalls: ['オフィスの Wi-Fi だけで試す。機内モードや遅いネットワークのプロファイルも試す。',
        '保存したコピーがあるのにエラー画面を出す。',
        '永遠に再試行する、または冪等キーなしでは繰り返せない POST を再試行する。'],
      uses: ['地下やトンネルでも使える配達ドライバーのアプリ。', '昨日の記事ですぐに開くニュースアプリ。'],
      interview: [{ q: 'リスト画面をオフラインで使えるようにするには?', a: '最後に成功したレスポンスを端末に保存し、「保存したコピー」の印つきで先に表示し、再試行とバックオフで裏で更新し、何も保存がないときだけ error の状態を出します。' }]
    },
    'flutter-widgets': {
      facts: [['ウィジェット', 'UI の一部を表す不変の記述'],
        ['StatefulWidget + State', 'ウィジェットは設定、State は作り直しを越えてデータを持つ'],
        ['setState', '状態を更新し、build() をもう一度予約する'],
        ['const constructor', 'ウィジェットをコンパイル時に一度だけ作る。Flutter は飛ばせる'],
        ['ホットリロード', '変更したコードを動作中のアプリに注入し、状態を保つ']],
      pitfalls: ['build() の中で遅い処理(通信、解析)をする。',
        'ウィジェットがなくなった後に setState を呼ぶ(await の後は mounted を確認)。',
        'すべての状態を一番上に置き、タップのたびに画面全体を作り直す。'],
      uses: ['商品を追加すると更新されるカートのバッジ。', 'iOS と Android で同じ見た目が必要な、デザイン重視のアプリ。'],
      interview: [{ q: 'build() が毎回新しいウィジェットを作るのに、なぜ Flutter は速いのですか?', a: 'ウィジェットは安価で不変の記述だからです。Flutter はエレメントとレンダーのツリーを保持し、新しいウィジェットを型とキーで古いエレメントに対応づけ、変わったところだけをレイアウトし直して再描画します。' }]
    }
  });
})();
