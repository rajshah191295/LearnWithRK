/* Mobile Apps track: Foundations lessons (level 'core') + the small stage kit (window.TMA) that every level uses.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`, found by their text with K.at().
 * Each lesson has one render function R(a, k) that paints the complete picture of step k (what is shown,
 * every text, every tone), so a jump or deep link lands on exactly the same picture as playback.
 * Main stack: React Native with Expo, in TypeScript (panel language 'typescript'). Flutter (Dart) lessons use
 * the 'java' highlighter, the closest one the player has.
 * Every class and id starts with tmobileapps- (CSS: core.css). People, companies and figures are fictional. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var K = window.TMA = {
    I: I, svg: svg, wire: wire, esc: esc, P: 'tmobileapps-',
    box: function (id, x, y, w, html, tone) { return I(id, x, y, html, { w: w, cls: 'card ' + (tone || 'gray') + ' hidden' }); },
    chip: function (id, x, y, html, tone) { return I(id, x, y, html, { cls: 'chip ' + (tone || 'gray') + ' hidden' }); },
    note: function (id, x, y, w, html, tone) { return I(id, x, y, html, { w: w, cls: 'tmobileapps-note ' + (tone || 'amber') + ' hidden' }); },
    label: function (id, x, y, html) { return I(id, x, y, html, { cls: 'label hidden' }); },
    moral: function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    phone: function (id, x, y, w, h) { return I(id, x, y, '<i class="tmobileapps-notch"></i>', { w: w, h: h, cls: 'tmobileapps-phone hidden' }); },
    blk: function (id, x, y, w, h, html, tone, extra) {
      return I(id, x, y, html, { w: w, h: h, cls: 'tmobileapps-blk ' + (tone || 'gray') + (extra ? ' ' + extra : '') + ' hidden' });
    },
    col: function (id, x, y, w, h, tone) { return I(id, x, y, '<i></i>', { w: w, h: h, cls: 'tmobileapps-col ' + (tone || 'blue') + ' hidden' }); },
    bar: function (id, x, y, w, tone) { return I(id, x, y, '<i></i>', { w: w, cls: 'tmobileapps-bar ' + (tone || 'blue') + ' hidden' }); },
    mono: function (s) { return '<div class="tmobileapps-mono">' + esc(s) + '</div>'; },
    field: function (id, l, r) { return '<div class="field"' + (id ? ' id="' + id + '"' : '') + '><i>' + l + '</i><b>' + r + '</b></div>'; },
    /* show/hide (boxes) or draw/undraw (svg wires) */
    on: function (a, ids, cond) {
      String(ids).split(' ').forEach(function (id) {
        if (!id) return;
        var e = a.el(id);
        if (e && e.tagName.toLowerCase() === 'path') { if (cond) a.add(id, 'drawn'); else a.rm(id, 'drawn'); }
        else if (cond) a.show(id); else a.hide(id);
      });
    },
    /* map: { 'a b c': [from, to] } (to optional) or { 'a': function (k) { return bool; } }; ids get the prefix pre */
    vis: function (a, k, pre, map) {
      Object.keys(map).forEach(function (key) {
        var v = map[key];
        var c = typeof v === 'function' ? v(k) : (k >= v[0] && (v.length < 2 || k <= v[1]));
        K.on(a, key.split(' ').map(function (s) { return pre + s; }).join(' '), c);
      });
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    cls: function (a, ids, c, cond) { if (cond) a.add(ids, c); else a.rm(ids, c); },
    wtone: function (a, ids, t) { a.rm(ids, 'tmobileapps-ok tmobileapps-bad tmobileapps-blue'); if (t) a.add(ids, t); },
    /* 0-indexed line numbers of the first line containing each piece of text */
    at: function (code) {
      var lines = code.split('\n');
      return [].slice.call(arguments, 1).map(function (t) {
        for (var i = 0; i < lines.length; i++) if (lines[i].indexOf(t) >= 0) return i;
        throw new Error('mobile-apps: line not found: ' + t);
      });
    },
    steps: function (R, rows) {
      return rows.map(function (r, k) {
        return { line: r[0], say: r[1], run: function (a) { R(a, k); if (r[3] && !a.instant) a.flash(r[3]); }, wait: r[2] || 3600 };
      });
    }
  };

  var S = [];

  /* ======================= 1. One codebase, two platforms ======================= */
  (function () {
    var p = K.P + 'c1-', n = function (s) { return s.split(' ').map(function (x) { return p + x; }).join(' '); };
    var code = [
      '// PocketPantry (fictional grocery app)',
      "import { Text, View, Platform } from 'react-native';",
      '',
      'export default function App() {',
      '  return (',
      '    <View style={{ padding: 24 }}>',
      '      <Text>Hello, {Platform.OS}!</Text>',
      '    </View>',
      '  );',
      '}',
      '',
      '// React Native: Hermes runs this JavaScript,',
      '// React builds a tree, and JSI asks the OS',
      '// for real native views:',
      '//   iOS     → UIView family',
      '//   Android → android.view.View family',
      '',
      '// Flutter does the same screen in Dart:',
      "//   Text('Hello') → compiled ahead of time,",
      '//   then the Flutter engine paints the pixels',
      '',
      '// Fully native: Swift (iOS) + Kotlin (Android)',
      '//   = two codebases for one product'
    ].join('\n');
    var L = function () { return K.at.apply(null, [code].concat([].slice.call(arguments))); };
    var V = {
      'pi pa li la': [0],
      'nat': [1],
      'ts': [2], 'js w0': [3], 'jsi nv w1 w2 w5 ti ta': [4],
      'dart aot w3': [5], 'eng w4 w6 fi fa': [6],
      'cmp': [7], 'moral': [8]
    };
    var R = function (a, k) {
      K.vis(a, k, p, V);
      K.cls(a, n('nat'), 'tmobileapps-hot', k === 1);
      K.cls(a, n('nv'), 'tmobileapps-hot', k === 4);
      K.cls(a, n('eng'), 'tmobileapps-hot', k === 6);
    };
    S.push({
      level: 'core', id: 'one-codebase', title: '1つのコードで2つのプラットフォーム', pillar: '基本', file: 'App.tsx',
      tag: 'クロスプラットフォームのフレームワークなら、<b>1つのコードベース</b>で iOS と Android に出せます。<b>React Native</b> は本物のネイティブビューを使い、<b>Flutter</b> は自分で描きます。',
      code: code,
      html: svg(wire(n('w0'), 'M 104 60 L 146 60') + wire(n('w1'), 'M 322 60 L 354 60') + wire(n('w2'), 'M 410 60 L 436 60') +
          wire(n('w3'), 'M 110 186 L 146 186') + wire(n('w4'), 'M 322 186 L 356 186') +
          wire(n('w5'), 'M 592 60 L 608 60') + wire(n('w6'), 'M 592 186 C 602 186 600 150 608 140')) +
        K.label(n('lrn'), 20, 14, '<b>React Native</b>').replace(' hidden', '') +
        K.chip(n('ts'), 20, 46, 'App.tsx', 'blue') +
        K.box(n('js'), 150, 26, 170, '<div class="hd">Hermes</div><div class="tmobileapps-sub">JS を実行し、React が UI ツリーを作る</div>', 'blue') +
        K.chip(n('jsi'), 358, 46, 'JSI', 'purple') +
        K.box(n('nv'), 440, 26, 150, '<div class="hd">ネイティブビュー</div><div class="tmobileapps-sub">UIView · Android View</div>', 'green') +
        K.label(n('lfl'), 20, 140, '<b>Flutter</b>').replace(' hidden', '') +
        K.chip(n('dart'), 20, 172, 'main.dart', 'purple') +
        K.box(n('aot'), 150, 152, 170, '<div class="hd">AOT コンパイル</div><div class="tmobileapps-sub">Dart がマシンコードになる</div>', 'purple') +
        K.box(n('eng'), 360, 152, 230, '<div class="hd">Flutter エンジン</div><div class="tmobileapps-sub">すべてのピクセルを自分で描く</div>', 'purple') +
        K.phone(n('pi'), 612, 14, 82, 156) + K.phone(n('pa'), 702, 14, 82, 156) +
        K.blk(n('ti'), 619, 38, 68, 44, 'Hello, ios!', 'green') +
        K.blk(n('ta'), 709, 38, 68, 44, 'Hello, android!', 'green') +
        K.blk(n('fi'), 619, 100, 68, 52, 'Flutter が描画', 'purple') +
        K.blk(n('fa'), 709, 100, 68, 52, 'Flutter が描画', 'purple') +
        K.chip(n('li'), 628, 178, 'iOS', 'gray') + K.chip(n('la'), 708, 178, 'Android', 'gray') +
        K.box(n('nat'), 20, 236, 360, '<div class="hd">完全ネイティブ</div><div class="tmobileapps-sub">iOS は Swift、Android は Kotlin。コードベースが2つ、チームも2つになりがちで、機能はすべて2回作ります。</div>', 'gray') +
        K.box(n('cmp'), 400, 226, 380,
          K.field('', 'React Native', 'real native widgets') + K.field('', 'Flutter', '両方で同じピクセル') +
          K.field('', '共通', '1つのコード、1つのチーム'), 'amber') +
        K.moral(n('moral'), '一度書いて、iOS と Android に出す'),
      steps: K.steps(R, [
        [L('// PocketPantry'), 'スマホは <b>iOS</b> か <b>Android</b> で動きます。PocketPantry のようなショップアプリは両方でうまく動く必要があります。'],
        [L('// Fully native', '//   = two'), '完全ネイティブのやり方: iOS は <b>Swift</b>、Android は <b>Kotlin</b>。コードベースが2つになり、機能はすべて2回作ります。', 3800, n('nat')],
        [L('export default', '<View', '<Text>'), '<b>React Native</b>: コンポーネントを TypeScript で一度書きます。これはあいさつを表示します。'],
        [L('// React Native: Hermes', '// React builds'), 'スマホの上では <b>Hermes</b> エンジンが JavaScript を実行し、React がビューのツリーを組み立てます。', 3600, n('js')],
        [L('// for real native', '//   iOS', '//   Android'), '<b>JSI</b> を通じて、React Native は<b>本物のネイティブビュー</b>を作ります。Platform.OS は一方のスマホでは "ios"、もう一方では "android" です。', 4000, n('nv')],
        [L('// Flutter does', "//   Text('Hello')"), '<b>Flutter</b> は Dart を使います。リリースビルドでは<b>事前に</b>マシンコードへコンパイルされます。'],
        [L('//   then the Flutter'), 'Flutter はプラットフォームのウィジェットを使いません。<b>エンジンがすべてのピクセルを描く</b>ので、両方のスマホで同じ見た目になります。', 4000, n('eng')],
        [L('Platform.OS'), 'トレードオフ: React Native は各プラットフォームでネイティブらしく感じられ、Flutter はまったく同じピクセルになります。どちらも<b>1つのコードベース</b>です。', 3800, n('cmp')],
        [L('export default'), 'チームで人を集められるツールを選びます。このトラックでは Expo を使った React Native を使い、違うところで Flutter を紹介します。', 3600]
      ])
    });
  })();

  /* ======================= 2. Components and Flexbox ======================= */
  (function () {
    var p = K.P + 'c2-', n = function (s) { return s.split(' ').map(function (x) { return p + x; }).join(' '); };
    var SCREEN = 640, HEADER = 56, BUTTON = 48, MARGIN = 16;
    var BODY = SCREEN - HEADER - BUTTON - 2 * MARGIN, BODY2 = 740 - HEADER - BUTTON - 2 * MARGIN;
    if (BODY !== 504 || BODY2 !== 604) throw new Error('mobile-apps components-layout: data drifted');
    var SC = 352 / SCREEN, TOP = 26, LEFT = 48, W = 184;           // 0.55 px per point on stage
    var hH = Math.round(HEADER * SC), bH = Math.round(BODY * SC), btnH = Math.round(BUTTON * SC), m = Math.round(MARGIN * SC);
    var code = [
      "import { View, Text, Pressable, StyleSheet } from 'react-native';",
      '',
      'export function ProductCard() {',
      '  return (',
      '    <View style={s.screen}>',
      '      <View style={s.header}><Text>PocketPantry</Text></View>',
      '      <View style={s.body}>',
      '        <Text style={s.title}>Rice 5 kg</Text>',
      '        <Text>¥2,480</Text>',
      '      </View>',
      '      <Pressable style={s.button} onPress={addToCart}>',
      '        <Text>Add to cart</Text>',
      '      </Pressable>',
      '    </View>',
      '  );',
      '}',
      '',
      'const s = StyleSheet.create({',
      '  screen: { flex: 1 },               // fill the screen',
      '  header: { height: 56 },',
      '  body:   { flex: 1, padding: 16 },  // takes the rest',
      '  button: { height: 48, margin: 16 },',
      '  title:  { fontSize: 20, fontWeight: "700" },',
      '  row:    { flexDirection: "row",',
      '            justifyContent: "space-between" },',
      '});',
      '// 640-point screen: body = 640 - 56 - 48 - 2*16 = 504'
    ].join('\n');
    var L = function () { return K.at.apply(null, [code].concat([].slice.call(arguments))); };
    var COLS = [[360, 236], [360, 282], [360, 328]], ROWS = [[360, 282], [430, 282], [500, 282]], SB = [[350, 282], [520, 282], [690, 282]];
    var CALC = ['', '', '', '', '本体: 640 − 56 − 80 = <b>504</b> ポイント', '', '', '', '背の高いスマホ: 740 − 56 − 80 = <b>604</b> ポイント', ''];
    var DIR = ['', '', '', '', '', 'flexDirection: "column"(既定)', 'flexDirection: "row"', 'justifyContent: "space-between"', 'justifyContent: "space-between"', ''];
    var R = function (a, k) {
      var ph = k <= 4 || k >= 8;
      K.vis(a, k, p, {
        'ph': function () { return ph; },
        'cmp': [0, 4],
        'scr': function (k) { return k >= 1 && ph; },
        'hd d1': function (k) { return k >= 2 && ph; },
        'btn d3': function (k) { return k >= 3 && ph; },
        'bd d2 t1 t2': function (k) { return k >= 4 && ph; },
        'calc': function (k) { return k === 4 || k === 8; },
        'reg x0 x1 x2 dir': [5, 7],
        'moral': [9]
      });
      a.text(n('calc'), CALC[k] || CALC[4]);
      a.text(n('d2'), k === 8 ? 'flex: 1 → 604' : 'flex: 1 → 504');
      a.text(n('dir'), DIR[k] || DIR[5]);
      var pos = k === 5 ? COLS : k === 6 ? ROWS : SB;
      for (var i = 0; i < 3; i++) a.move(n('x' + i), pos[i][0], pos[i][1]);
      K.cls(a, n('scr'), 'tmobileapps-hot', k === 1);
      K.cls(a, n('bd'), 'tmobileapps-hot', k === 4 || k === 8);
    };
    S.push({
      level: 'core', id: 'components-layout', title: 'コンポーネントと Flexbox', pillar: 'UI', file: 'ProductCard.tsx',
      tag: '画面は View、Text、Pressable などの<b>コンポーネント</b>で作り、<b>Flexbox</b> で並べます。固定の部分と、残りを埋める flex: 1 です。',
      code: code,
      html: K.phone(n('ph'), 40, 16, 200, 372) +
        K.blk(n('scr'), LEFT, TOP, W, 352, '', 'gray', 'tmobileapps-dash') +
        K.blk(n('hd'), LEFT, TOP, W, hH, 'PocketPantry', 'blue') +
        K.blk(n('bd'), LEFT, TOP + hH, W, bH, '', 'green', 'tmobileapps-dash') +
        K.label(n('t1'), LEFT + 10, TOP + hH + 12, '<b>お米 5kg</b>') +
        K.label(n('t2'), LEFT + 10, TOP + hH + 34, '¥2,480') +
        K.blk(n('btn'), LEFT + m, TOP + hH + bH + m, W - 2 * m, btnH, 'カートに入れる', 'amber') +
        K.chip(n('d1'), 250, TOP + 4, 'height: 56', 'blue') +
        K.chip(n('d2'), 250, TOP + hH + 120, 'flex: 1 → 504', 'green') +
        K.chip(n('d3'), 250, TOP + hH + bH + 4, '48 + 2 × 16', 'amber') +
        K.box(n('cmp'), 400, 16, 380, '<div class="hd">基本のコンポーネント</div>' +
          K.field('', 'View', '箱。div のようなもの') + K.field('', 'Text', 'すべての文字') +
          K.field('', 'Pressable', 'タップに反応') + K.field('', 'StyleSheet', 'ポイント単位のスタイル'), 'blue') +
        K.note(n('calc'), 400, 196, 380, '', 'green') +
        I(n('reg'), 330, 210, '', { w: 440, h: 170, cls: 'tmobileapps-strip hidden' }) +
        K.label(n('dir'), 344, 186, '') +
        K.blk(n('x0'), COLS[0][0], COLS[0][1], 60, 40, 'A', 'blue') +
        K.blk(n('x1'), COLS[1][0], COLS[1][1], 60, 40, 'B', 'purple') +
        K.blk(n('x2'), COLS[2][0], COLS[2][1], 60, 40, 'C', 'amber') +
        K.moral(n('moral'), '端は固定し、残りは flex: 1 に任せる'),
      steps: K.steps(R, [
        [L('import { View'), '画面上のものはすべて<b>コンポーネント</b>です。View は箱、Text はすべての文字、Pressable はタップに反応します。'],
        [L('<View style={s.screen}>', 'screen: { flex: 1 }'), '外側の View は <b>flex: 1</b> で、画面全体を埋めます。サイズはピクセルではなく<b>ポイント</b>です。', 3600, n('scr')],
        [L('<View style={s.header}>', 'header: { height: 56 }'), 'ヘッダーはどのスマホでも 56 ポイントの<b>固定の高さ</b>です。', 3200, n('hd')],
        [L('<Pressable', 'button: { height: 48'), 'ボタンは高さ 48 ポイントで、16 ポイントの余白があります。合計で <b>80 ポイント</b>必要です。', 3400, n('btn')],
        [L('<View style={s.body}>', 'body:   { flex: 1', '// 640-point'), '本体は <b>flex: 1</b> なので残りを使います: 640 − 56 − 80 = <b>504</b> ポイント。', 4000, n('calc')],
        [L('title:  {'), '子は <b>flexDirection</b> の向きに並びます。React Native の既定は Web と違って <b>"column"</b>(上から下)です。'],
        [L('row:    { flexDirection'), '<b>flexDirection: "row"</b> にすると、同じ子が左から右に並びます。', 3200],
        [L('justifyContent'), '<b>justifyContent</b> は主軸に沿って子を配置します。"space-between" は両端に寄せます。', 3400],
        [L('body:   { flex: 1'), '背の高いスマホ(740 ポイント)では伸びるのは flex の部分だけ。本体は <b>604</b> になり、ヘッダーとボタンはそのままです。', 4000, n('calc')],
        [L('const s = StyleSheet'), 'バーとボタンは固定サイズ、中身は flex。これでどの画面サイズにも合います。', 3400]
      ])
    });
  })();

  /* ======================= 3. State and long lists ======================= */
  (function () {
    var p = K.P + 'c3-', n = function (s) { return s.split(' ').map(function (x) { return p + x; }).join(' '); };
    var TOTAL = 1000, VISIBLE = 8, BUFFER = 8, RENDERED = VISIBLE + 2 * BUFFER;
    if (RENDERED !== 24) throw new Error('mobile-apps state-lists: data drifted');
    var yen = function (i) { return 100 + (i * 37) % 900; };
    var STRIP_H = 360, WIN_H = Math.max(12, Math.round(STRIP_H * RENDERED / TOTAL));
    var TOP2 = 401;                                     // first row on screen after the scroll
    var code = [
      "import { useState } from 'react';",
      "import { FlatList, Text, Pressable } from 'react-native';",
      '',
      'type Item = { id: string; name: string; yen: number };',
      '',
      'export function Shop({ items }: { items: Item[] }) {',
      '  const [count, setCount] = useState(0);',
      '  return (',
      '    <>',
      '      <Text>Cart: {count}</Text>',
      '      <FlatList',
      '        data={items}                  // 1,000 products',
      '        keyExtractor={(it) => it.id}  // stable key per row',
      '        renderItem={({ item }) => (',
      '          <Pressable onPress={() => setCount(c => c + 1)}>',
      '            <Text>{item.name} ¥{item.yen}</Text>',
      '          </Pressable>',
      '        )}',
      '      />',
      '    </>',
      '  );',
      '}',
      '',
      '// avoid for long lists: builds all 1,000 rows at once',
      '// <ScrollView>{items.map(it => <Row item={it} />)}</ScrollView>'
    ].join('\n');
    var L = function () { return K.at.apply(null, [code].concat([].slice.call(arguments))); };
    var rows = []; for (var i = 0; i < VISIBLE; i++) rows.push(i);
    var CNT = [0, 0, 1, 1, 1, 1, 1, 1, 4, 4];
    var CNOTE = ['', '', '', '', 'ScrollView + map: 最初に <b>1,000</b> 行を作る', 'FlatList: 画面の近くの約 <b>24</b> 行(例)',
      'スクロール後: 遠く上の行は捨て、新しい行を作る', 'スクロール後: 遠く上の行は捨て、新しい行を作る', '', ''];
    var V = { 'data ph cart': [0], 'st': [1], 'rr': [3, 3], 'strip slab': [4, 7], 'cnote': [4, 7], 'key': [7, 7], 'fast': [8, 8], 'moral': [9] };
    var R = function (a, k) {
      K.vis(a, k, p, V);
      a.text(n('cnt'), String(CNT[k]));
      a.text(n('cart'), 'カート: ' + CNT[k]);
      K.cls(a, n('cart'), 'tmobileapps-hot', k === 2 || k === 3 || k === 8);
      var first = k >= 6 ? TOP2 : 1;
      rows.forEach(function (r) {
        a.text(n('r' + r), '商品 ' + (first + r) + ' · ¥' + yen(first + r));
        K.on(a, n('r' + r), true);
      });
      K.cls(a, n('r1'), 'tmobileapps-hot', k === 2);
      a.text(n('cnote'), CNOTE[k] || CNOTE[5]);
      K.tone(a, n('cnote'), k === 4 ? 'red' : 'green');
      K.on(a, n('win'), k >= 5 && k <= 7);
      K.tone(a, n('slab'), k === 4 ? 'red' : 'gray');
      a.css(n('slab'), '--v', k === 4 ? '100%' : '0%');
      a.move(n('win'), 566, 20 + (k >= 6 ? Math.round(STRIP_H * (TOP2 - 1 - BUFFER) / TOTAL) : 0));
    };
    S.push({
      level: 'core', id: 'state-lists', title: '状態と長いリスト', pillar: 'UI', file: 'Shop.tsx',
      tag: '<b>状態</b>が変わると React は描画し直します。<b>FlatList</b> は画面の近くの行だけを作り、長いリストを速く保ちます。',
      code: code,
      html: K.chip(n('data'), 20, 20, 'items: 1,000 商品', 'blue') +
        K.box(n('st'), 20, 64, 200, '<div class="hd">state</div>' + K.field('', 'count', '<span id="' + n('cnt') + '">0</span>'), 'purple') +
        K.note(n('rr'), 20, 170, 220, 'setCount → React は <b>Shop()</b> をもう一度実行し、変わった Text だけを更新します。', 'purple') +
        K.note(n('fast'), 20, 170, 220, '<b>c =&gt; c + 1</b> ですばやく3回タップ: 毎回最新の値を使うので、1 は <b>4</b> になります。', 'purple') +
        K.phone(n('ph'), 258, 14, 196, 372) +
        K.blk(n('cart'), 268, 32, 176, 30, 'カート: 0', 'amber') +
        rows.map(function (r) { return K.blk(n('r' + r), 268, 72 + r * 38, 176, 32, '', 'gray', 'tmobileapps-left'); }).join('') +
        I(n('strip'), 560, 20, '', { w: 40, h: STRIP_H, cls: 'tmobileapps-strip hidden' }) +
        K.col(n('slab'), 566, 26, 28, STRIP_H - 12, 'red') +
        K.blk(n('win'), 566, 20, 28, WIN_H, '', 'green') +
        K.note(n('cnote'), 614, 20, 170, '', 'green') +
        K.note(n('key'), 614, 170, 170, '<b>keyExtractor</b>: 行ごとの安定した id で、リストが変わっても React が行を対応づけられます。', 'blue') +
        K.moral(n('moral'), '状態が画面を動かし、FlatList がリストを軽く保つ'),
      steps: K.steps(R, [
        [L('export function Shop', 'data={items}'), '画面は <b>1,000 商品</b>を props として受け取ります。props は親から来て、読み取り専用です。'],
        [L('const [count, setCount]'), '<b>useState(0)</b> はコンポーネントに自分の記憶を与えます。count は 0 から始まります。', 3200, n('st')],
        [L('<Pressable onPress', '<Text>Cart:'), 'タップで <b>setCount</b> が呼ばれます。count が 1 になり、ヘッダーに<b>カート: 1</b>と表示されます。', 3400, n('cart')],
        [L('export function Shop', '<Text>Cart:'), '状態が変わると React は<b>関数をもう一度実行</b>し、結果を比べ、変わったところだけを更新します。', 3800, n('rr')],
        [L('// avoid for long', '// <ScrollView>'), 'ScrollView と map では<b>1,000 行すべて</b>を一度に作ります。開くのが遅く、メモリも多く使います。', 3800, n('slab')],
        [L('<FlatList', 'renderItem'), '<b>FlatList</b> は画面の近くの行だけを作ります。ここでは 1,000 行ではなく約 <b>24</b> 行です。', 4000, n('win')],
        [L('renderItem'), '商品 401 までスクロール: 遠く上の行は捨てられ、新しい行がちょうど間に合うように作られます。', 3600, n('win')],
        [L('keyExtractor'), '各行に<b>安定したキー</b>(商品の id)を付けます。配列の index は、項目の追加や並べ替えで壊れます。', 3600, n('key')],
        [L('setCount(c => c + 1)'), '<b>関数の形</b> c =&gt; c + 1 を使います。すばやく3回タップしても必ず3増え、1 は <b>4</b> になります。', 3800, n('fast')],
        [L('const [count'), '状態は小さく、使う場所の近くに置き、長いリストは FlatList に任せます。', 3400]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'one-codebase': {
      facts: [['React Native', 'Meta のフレームワーク。React のコンポーネントを本物の iOS と Android のビューとして描く'],
        ['Flutter', 'Google のフレームワーク。Dart のコードを独自の描画エンジンで描く'],
        ['Hermes', 'React Native が既定で使う JavaScript エンジン。モバイルの起動向けに調整されている'],
        ['New Architecture(新アーキテクチャ)', 'JSI の上の Fabric(描画)と TurboModules。現在の React Native の既定'],
        ['Expo', 'React Native の上のツールとライブラリ: 開発用クライアント、クラウドビルド、アップデート']],
      pitfalls: ['ネイティブの作業がゼロだと思う。プッシュ、決済、一部の SDK にはネイティブの設定や config plugin が要る。',
        '採用できるチームや必要なライブラリではなく、ベンチマークのブログ記事で選ぶ。',
        'Web という選択肢を忘れる。社内ツールならレスポンシブな Web アプリで十分なこともある。'],
      uses: ['スタートアップが小さな1チームで iOS と Android を同時に出す。',
        '銀行がネイティブアプリを残しつつ、新しい画面を React Native で作る。'],
      interview: [{ q: 'React Native と Flutter は描画のしかたがどう違いますか?', a: 'React Native はコンポーネントをプラットフォーム自身のネイティブビューに対応させるので、部品の見た目も動きもネイティブです。Flutter はすべてを独自のエンジンで描くので、UI は両方のプラットフォームで同じですが、システムのウィジェットは使いません。' },
        { q: 'それでも完全ネイティブを選ぶのはどんなときですか?', a: 'アプリの中心がプラットフォームの深い機能(高度なカメラ、AR、ウィジェット、ウォッチアプリ)のとき、またはすでに強い iOS と Android の別々のチームがあるときです。' }]
    },
    'components-layout': {
      facts: [['flex: 1', '固定サイズの兄弟の後に残った空きを使う'],
        ['flexDirection', '主軸。React Native の既定は "column"'],
        ['justifyContent', '主軸に沿った配置'],
        ['alignItems', '主軸と交差する方向の揃え'],
        ['ポイント(dp)', '端末に依存しない単位。OS がピクセルに換算する']],
      pitfalls: ['View の中に文字を直接置く。React Native ではすべての文字を Text に入れる必要がある。',
        '画面の高さを決め打ちする。スマホは違うので、端を固定して真ん中は flex に決めさせる。',
        'セーフエリアを無視する。SafeAreaView や insets がないと、ノッチやホームインジケーターが中身を隠す。'],
      uses: ['固定のヘッダーとボタン、スクロールする本体を持つ商品ページ。',
        'justifyContent: "space-between" で並べた価格と在庫のバッジ。'],
      interview: [{ q: '2つの兄弟に flex: 1 を付けると、なぜ空きが半分ずつになるのですか?', a: 'flex の値は空きを比率で分けます。flex: 1 の兄弟2つなら半分ずつ、flex: 1 と flex: 2 なら3分の1と3分の2です。' }]
    },
    'state-lists': {
      facts: [['Props', '親からの入力。読み取り専用'],
        ['状態(State)', 'コンポーネントが持つデータ。設定すると再描画される'],
        ['FlatList', '仮想化されたリスト。表示領域の近くの行だけをマウントする'],
        ['keyExtractor', '行ごとに安定した一意のキーを返す'],
        ['関数による更新', 'setCount(c => c + 1) は最新の状態を使う']],
      pitfalls: ['項目の挿入、削除、並べ替えがあるのに、配列の index をキーにする。',
        'ScrollView の中で長い配列を map する。すべての行が最初に作られる。',
        'props を状態にコピーして、なぜ更新されないのか悩む。'],
      uses: ['何千行もある商品カタログ。', '新しいメッセージが下に届くチャット画面。'],
      interview: [{ q: '状態の setter を呼ぶと何が起きますか?', a: 'React が再描画を予約します。新しい値でコンポーネント関数がもう一度実行され、React は新しいツリーを古いツリーと比べ、変わったネイティブビューだけを更新します。' }]
    }
  });
})();
