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
      level: 'core', id: 'one-codebase', title: 'One Codebase, Two Platforms', pillar: 'Basics', file: 'App.tsx',
      tag: 'Cross-platform frameworks let <b>one codebase</b> ship to iOS and Android. <b>React Native</b> uses real native views; <b>Flutter</b> paints its own.',
      code: code,
      html: svg(wire(n('w0'), 'M 104 60 L 146 60') + wire(n('w1'), 'M 322 60 L 354 60') + wire(n('w2'), 'M 410 60 L 436 60') +
          wire(n('w3'), 'M 110 186 L 146 186') + wire(n('w4'), 'M 322 186 L 356 186') +
          wire(n('w5'), 'M 592 60 L 608 60') + wire(n('w6'), 'M 592 186 C 602 186 600 150 608 140')) +
        K.label(n('lrn'), 20, 14, '<b>React Native</b>').replace(' hidden', '') +
        K.chip(n('ts'), 20, 46, 'App.tsx', 'blue') +
        K.box(n('js'), 150, 26, 170, '<div class="hd">Hermes</div><div class="tmobileapps-sub">runs your JS; React builds the UI tree</div>', 'blue') +
        K.chip(n('jsi'), 358, 46, 'JSI', 'purple') +
        K.box(n('nv'), 440, 26, 150, '<div class="hd">Native views</div><div class="tmobileapps-sub">UIView · Android View</div>', 'green') +
        K.label(n('lfl'), 20, 140, '<b>Flutter</b>').replace(' hidden', '') +
        K.chip(n('dart'), 20, 172, 'main.dart', 'purple') +
        K.box(n('aot'), 150, 152, 170, '<div class="hd">AOT compile</div><div class="tmobileapps-sub">Dart becomes machine code</div>', 'purple') +
        K.box(n('eng'), 360, 152, 230, '<div class="hd">Flutter engine</div><div class="tmobileapps-sub">paints every pixel itself</div>', 'purple') +
        K.phone(n('pi'), 612, 14, 82, 156) + K.phone(n('pa'), 702, 14, 82, 156) +
        K.blk(n('ti'), 619, 38, 68, 44, 'Hello, ios!', 'green') +
        K.blk(n('ta'), 709, 38, 68, 44, 'Hello, android!', 'green') +
        K.blk(n('fi'), 619, 100, 68, 52, 'painted by Flutter', 'purple') +
        K.blk(n('fa'), 709, 100, 68, 52, 'painted by Flutter', 'purple') +
        K.chip(n('li'), 628, 178, 'iOS', 'gray') + K.chip(n('la'), 708, 178, 'Android', 'gray') +
        K.box(n('nat'), 20, 236, 360, '<div class="hd">Fully native</div><div class="tmobileapps-sub">Swift for iOS + Kotlin for Android: two codebases, often two teams, every feature built twice.</div>', 'gray') +
        K.box(n('cmp'), 400, 226, 380,
          K.field('', 'React Native', 'real native widgets') + K.field('', 'Flutter', 'same pixels on both') +
          K.field('', 'Both', 'one codebase, one team'), 'amber') +
        K.moral(n('moral'), 'Write once, ship to iOS and Android'),
      steps: K.steps(R, [
        [L('// PocketPantry'), 'Phones run <b>iOS</b> or <b>Android</b>. A shop app like PocketPantry has to work well on both.'],
        [L('// Fully native', '//   = two'), 'The fully native way: <b>Swift</b> for iOS and <b>Kotlin</b> for Android. Two codebases, and every feature is built twice.', 3800, n('nat')],
        [L('export default', '<View', '<Text>'), '<b>React Native</b>: you write components in TypeScript once. This one shows a greeting.'],
        [L('// React Native: Hermes', '// React builds'), 'On the phone, the <b>Hermes</b> engine runs your JavaScript, and React works out the tree of views.', 3600, n('js')],
        [L('// for real native', '//   iOS', '//   Android'), 'Through <b>JSI</b>, React Native creates <b>real native views</b>. Platform.OS is "ios" on one phone and "android" on the other.', 4000, n('nv')],
        [L('// Flutter does', "//   Text('Hello')"), '<b>Flutter</b> uses Dart. For release builds it is compiled <b>ahead of time</b> into machine code.'],
        [L('//   then the Flutter'), 'Flutter does not use the platform widgets: its <b>engine paints every pixel</b>, so the app looks the same on both phones.', 4000, n('eng')],
        [L('Platform.OS'), 'The trade-off: React Native feels native on each platform; Flutter gives identical pixels. Both give <b>one codebase</b>.', 3800, n('cmp')],
        [L('export default'), 'Pick the tool your team can staff. This track uses React Native with Expo, and shows Flutter where it differs.', 3600]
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
    var CALC = ['', '', '', '', 'Body: 640 − 56 − 80 = <b>504</b> points', '', '', '', 'Taller phone: 740 − 56 − 80 = <b>604</b> points', ''];
    var DIR = ['', '', '', '', '', 'flexDirection: "column" (the default)', 'flexDirection: "row"', 'justifyContent: "space-between"', 'justifyContent: "space-between"', ''];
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
      level: 'core', id: 'components-layout', title: 'Components and Flexbox', pillar: 'UI', file: 'ProductCard.tsx',
      tag: 'Screens are built from <b>components</b> like View, Text and Pressable, and laid out with <b>Flexbox</b>: fixed parts plus flex: 1 for the rest.',
      code: code,
      html: K.phone(n('ph'), 40, 16, 200, 372) +
        K.blk(n('scr'), LEFT, TOP, W, 352, '', 'gray', 'tmobileapps-dash') +
        K.blk(n('hd'), LEFT, TOP, W, hH, 'PocketPantry', 'blue') +
        K.blk(n('bd'), LEFT, TOP + hH, W, bH, '', 'green', 'tmobileapps-dash') +
        K.label(n('t1'), LEFT + 10, TOP + hH + 12, '<b>Rice 5 kg</b>') +
        K.label(n('t2'), LEFT + 10, TOP + hH + 34, '¥2,480') +
        K.blk(n('btn'), LEFT + m, TOP + hH + bH + m, W - 2 * m, btnH, 'Add to cart', 'amber') +
        K.chip(n('d1'), 250, TOP + 4, 'height: 56', 'blue') +
        K.chip(n('d2'), 250, TOP + hH + 120, 'flex: 1 → 504', 'green') +
        K.chip(n('d3'), 250, TOP + hH + bH + 4, '48 + 2 × 16', 'amber') +
        K.box(n('cmp'), 400, 16, 380, '<div class="hd">Core components</div>' +
          K.field('', 'View', 'a box, like a div') + K.field('', 'Text', 'every piece of text') +
          K.field('', 'Pressable', 'reacts to taps') + K.field('', 'StyleSheet', 'styles in points'), 'blue') +
        K.note(n('calc'), 400, 196, 380, '', 'green') +
        I(n('reg'), 330, 210, '', { w: 440, h: 170, cls: 'tmobileapps-strip hidden' }) +
        K.label(n('dir'), 344, 186, '') +
        K.blk(n('x0'), COLS[0][0], COLS[0][1], 60, 40, 'A', 'blue') +
        K.blk(n('x1'), COLS[1][0], COLS[1][1], 60, 40, 'B', 'purple') +
        K.blk(n('x2'), COLS[2][0], COLS[2][1], 60, 40, 'C', 'amber') +
        K.moral(n('moral'), 'Fix the edges, let flex: 1 take the rest'),
      steps: K.steps(R, [
        [L('import { View'), 'Everything on screen is a <b>component</b>. View is a box, Text holds all text, Pressable reacts to taps.'],
        [L('<View style={s.screen}>', 'screen: { flex: 1 }'), 'The outer View has <b>flex: 1</b>: it fills the whole screen. Sizes are in <b>points</b>, not pixels.', 3600, n('scr')],
        [L('<View style={s.header}>', 'header: { height: 56 }'), 'The header has a <b>fixed height</b> of 56 points, whatever the phone.', 3200, n('hd')],
        [L('<Pressable', 'button: { height: 48'), 'The button is 48 points tall with a 16-point margin: it needs <b>80 points</b> in total.', 3400, n('btn')],
        [L('<View style={s.body}>', 'body:   { flex: 1', '// 640-point'), 'The body has <b>flex: 1</b>, so it takes what is left: 640 − 56 − 80 = <b>504</b> points.', 4000, n('calc')],
        [L('title:  {'), 'Children stack in <b>flexDirection</b>. In React Native the default is <b>"column"</b> (top to bottom), unlike the web.'],
        [L('row:    { flexDirection'), 'Set <b>flexDirection: "row"</b> and the same children line up left to right.', 3200],
        [L('justifyContent'), '<b>justifyContent</b> spreads children along the main axis: "space-between" pushes them to the edges.', 3400],
        [L('body:   { flex: 1'), 'On a taller phone (740 points) only the flexible part grows: the body becomes <b>604</b>, header and button stay.', 4000, n('calc')],
        [L('const s = StyleSheet'), 'Fixed sizes for bars and buttons, flex for content: the layout fits every screen size.', 3400]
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
    var CNOTE = ['', '', '', '', 'ScrollView + map: <b>1,000</b> rows built at start', 'FlatList: about <b>24</b> rows near the screen (example)',
      'Scrolled: rows far above are dropped, new ones built', 'Scrolled: rows far above are dropped, new ones built', '', ''];
    var V = { 'data ph cart': [0], 'st': [1], 'rr': [3, 3], 'strip slab': [4, 7], 'cnote': [4, 7], 'key': [7, 7], 'fast': [8, 8], 'moral': [9] };
    var R = function (a, k) {
      K.vis(a, k, p, V);
      a.text(n('cnt'), String(CNT[k]));
      a.text(n('cart'), 'Cart: ' + CNT[k]);
      K.cls(a, n('cart'), 'tmobileapps-hot', k === 2 || k === 3 || k === 8);
      var first = k >= 6 ? TOP2 : 1;
      rows.forEach(function (r) {
        a.text(n('r' + r), 'Product ' + (first + r) + ' · ¥' + yen(first + r));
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
      level: 'core', id: 'state-lists', title: 'State and Long Lists', pillar: 'UI', file: 'Shop.tsx',
      tag: '<b>State</b> changes make React render again. <b>FlatList</b> keeps long lists fast by building only the rows near the screen.',
      code: code,
      html: K.chip(n('data'), 20, 20, 'items: 1,000 products', 'blue') +
        K.box(n('st'), 20, 64, 200, '<div class="hd">state</div>' + K.field('', 'count', '<span id="' + n('cnt') + '">0</span>'), 'purple') +
        K.note(n('rr'), 20, 170, 220, 'setCount → React runs <b>Shop()</b> again and updates only the Text that changed.', 'purple') +
        K.note(n('fast'), 20, 170, 220, 'Three quick taps with <b>c =&gt; c + 1</b>: each update uses the latest value, so 1 becomes <b>4</b>.', 'purple') +
        K.phone(n('ph'), 258, 14, 196, 372) +
        K.blk(n('cart'), 268, 32, 176, 30, 'Cart: 0', 'amber') +
        rows.map(function (r) { return K.blk(n('r' + r), 268, 72 + r * 38, 176, 32, '', 'gray', 'tmobileapps-left'); }).join('') +
        I(n('strip'), 560, 20, '', { w: 40, h: STRIP_H, cls: 'tmobileapps-strip hidden' }) +
        K.col(n('slab'), 566, 26, 28, STRIP_H - 12, 'red') +
        K.blk(n('win'), 566, 20, 28, WIN_H, '', 'green') +
        K.note(n('cnote'), 614, 20, 170, '', 'green') +
        K.note(n('key'), 614, 170, 170, '<b>keyExtractor</b>: a stable id per row lets React match rows when the list changes.', 'blue') +
        K.moral(n('moral'), 'State drives the screen; FlatList keeps lists light'),
      steps: K.steps(R, [
        [L('export function Shop', 'data={items}'), 'The screen gets <b>1,000 products</b> as a prop. Props come from the parent and are read-only.'],
        [L('const [count, setCount]'), '<b>useState(0)</b> gives the component its own memory: count starts at 0.', 3200, n('st')],
        [L('<Pressable onPress', '<Text>Cart:'), 'A tap calls <b>setCount</b>. The count becomes 1 and the header shows <b>Cart: 1</b>.', 3400, n('cart')],
        [L('export function Shop', '<Text>Cart:'), 'Changing state makes React <b>run the function again</b>, compare the result and update only what changed.', 3800, n('rr')],
        [L('// avoid for long', '// <ScrollView>'), 'A ScrollView with map builds <b>all 1,000 rows</b> at once: slow to open and heavy on memory.', 3800, n('slab')],
        [L('<FlatList', 'renderItem'), '<b>FlatList</b> builds only the rows near the screen. Here that is about <b>24</b> rows instead of 1,000.', 4000, n('win')],
        [L('renderItem'), 'Scroll down to product 401: rows far above are dropped and new ones are built just in time.', 3600, n('win')],
        [L('keyExtractor'), 'Give each row a <b>stable key</b> (the product id). The array index breaks when items are added or sorted.', 3600, n('key')],
        [L('setCount(c => c + 1)'), 'Use the <b>function form</b>, c =&gt; c + 1. Three quick taps then always add three: 1 becomes <b>4</b>.', 3800, n('fast')],
        [L('const [count'), 'Keep state small and close to where it is used, and give long lists to FlatList.', 3400]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'one-codebase': {
      facts: [['React Native', 'A framework by Meta: React components rendered as real iOS and Android views'],
        ['Flutter', 'A framework by Google: Dart code, drawn by its own rendering engine'],
        ['Hermes', 'The JavaScript engine React Native uses by default, tuned for mobile start-up'],
        ['New Architecture', 'Fabric (rendering) and TurboModules over JSI; the default in current React Native'],
        ['Expo', 'Tools and libraries on top of React Native: dev client, cloud builds, updates']],
      pitfalls: ['Expecting zero native work: push, payments and some SDKs still need native setup or config plugins.',
        'Choosing by benchmark blog posts instead of the team you can hire and the libraries you need.',
        'Forgetting the web option: some internal tools are fine as a responsive web app.'],
      uses: ['A start-up ships iOS and Android at the same time with one small team.',
        'A bank keeps its native app but builds new screens in React Native.'],
      interview: [{ q: 'React Native or Flutter: how do they differ in rendering?', a: 'React Native maps components to the platform\'s own native views, so controls look and behave natively. Flutter draws everything with its own engine, so the UI is identical on both platforms but does not use system widgets.' },
        { q: 'When would you still go fully native?', a: 'When the app is mostly deep platform work (advanced camera, AR, widgets, watch apps), or when the team already has strong separate iOS and Android teams.' }]
    },
    'components-layout': {
      facts: [['flex: 1', 'Take the free space left after fixed-size siblings'],
        ['flexDirection', 'Main axis; React Native default is "column"'],
        ['justifyContent', 'Spacing along the main axis'],
        ['alignItems', 'Alignment across the main axis'],
        ['Points (dp)', 'Device-independent units; the OS scales them to pixels']],
      pitfalls: ['Putting raw text directly inside a View: in React Native all text must be inside a Text.',
        'Hard-coding a screen height: phones differ, so fix the edges and let flex size the middle.',
        'Ignoring safe areas: the notch and home indicator cover content without SafeAreaView or insets.'],
      uses: ['A product page with a fixed header and button and a scrolling body.',
        'A row of price and stock badges with justifyContent: "space-between".'],
      interview: [{ q: 'Why does flex: 1 on two siblings split the space in half?', a: 'flex values share the free space in proportion. Two siblings with flex: 1 each get half; flex: 1 and flex: 2 split it one third to two thirds.' }]
    },
    'state-lists': {
      facts: [['Props', 'Inputs from the parent; read-only'],
        ['State', 'Data a component owns; setting it re-renders'],
        ['FlatList', 'A virtualized list: only rows near the viewport are mounted'],
        ['keyExtractor', 'Returns a stable unique key per row'],
        ['Functional update', 'setCount(c => c + 1) uses the latest state']],
      pitfalls: ['Using the array index as the key when items can be inserted, removed or sorted.',
        'Mapping a long array inside a ScrollView: every row is created up front.',
        'Copying props into state and then wondering why it does not update.'],
      uses: ['A product catalogue with thousands of rows.', 'A chat screen where new messages arrive at the bottom.'],
      interview: [{ q: 'What happens when you call a state setter?', a: 'React schedules a re-render: the component function runs again with the new value, React compares the new tree with the old one and updates only the native views that changed.' }]
    }
  });
})();
