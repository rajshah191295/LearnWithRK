/* React track: Advanced lessons (level 'adv'): re-renders & memo, useReducer, client-side routing,
 * Server vs Client Components.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items and every value is set),
 * so jumping lands on the same picture as playback. Every class and id starts with treact-a- (advanced.css).
 * All apps, people, sizes and timings are fictional examples; a check throws if the data drifts. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'treact-a-note amber hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var painter = function (all) {
    return function (a, shown) {
      var on = shown.split(' ').filter(Boolean);
      var off = all.split(' ').filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
  };
  var usd = function (v) { return '$' + v.toFixed(2); };
  var S = [];

  /* ======================= 1. Re-renders, memo and the Profiler ======================= */
  var MP_N = ['App', 'Header', 'SearchBox', 'ProductList'];
  var MP_X = [144, 12, 144, 276], MP_Y = [20, 130, 130, 130];
  var MP_Q = ['', 'a', 'a', 'a', 'ab', 'abc', 'abc', 'abc', 'abc'];
  var MP_CNT = [[1, 1, 1, 1], [2, 2, 2, 2], [2, 2, 2, 2], [2, 2, 2, 2], [3, 3, 3, 3], [4, 4, 4, 3], [4, 4, 4, 3], [4, 5, 4, 3], [4, 5, 4, 3]];
  var MP_HOT = [[0, 1, 2, 3], [0, 1, 2, 3], [1], [3], [0, 1, 2, 3], [0, 1, 2], [0, 1, 2], [1], []];
  var MP_BEFORE = [0.4, 0.3, 0.6, 11.2];   /* ms in one commit, before memo (example timings) */
  var MP_AFTER = [0.4, 0.3, 0.6, 0];       /* after memo + useMemo + useCallback: ProductList skipped */
  var sum = function (l) { return Math.round(l.reduce(function (s, v) { return s + v; }, 0) * 10) / 10; };
  var MP_TB = sum(MP_BEFORE), MP_TA = sum(MP_AFTER);
  var MP_CUT = Math.round(100 * (MP_TB - MP_TA) / MP_TB);
  if (MP_TB !== 12.5 || MP_TA !== 1.3 || MP_CUT !== 90 || MP_CNT.length !== MP_Q.length ||
    MP_CNT[5][3] !== MP_CNT[4][3] || MP_CNT[7][1] !== MP_CNT[6][1] + 1) throw new Error('memo-profiler: data');
  var mpNodes = range(4).map(function (k) { return 'treact-a-mp-n' + k; });
  var MP_ALL = mpNodes.join(' ') + ' treact-a-mp-w0 treact-a-mp-w1 treact-a-mp-w2 treact-a-mp-wc treact-a-mp-ctx treact-a-mp-lab ' +
    'treact-a-mp-prof treact-a-mp-props treact-a-mp-n treact-a-mp-moral';
  var mpPaint = painter(MP_ALL);
  var MP_BASE = mpNodes.join(' ') + ' treact-a-mp-w0 treact-a-mp-w1 treact-a-mp-w2 treact-a-mp-lab';
  var mpState = function (a, k) {
    MP_N.forEach(function (n, i) {
      var id = 'treact-a-mp-n' + i, hot = MP_HOT[k].indexOf(i) >= 0;
      a.text(id + 'c', '×' + MP_CNT[k][i]);
      a.rm(id, 'glow dim');
      tone(a, id, hot ? 'amber' : 'gray');
      if (hot) a.add(id, 'glow');
      if (k >= 5 && i === 3) a.add(id, 'dim');
    });
    a.text('treact-a-mp-q', '"' + MP_Q[k] + '"');
    a.draw('treact-a-mp-w0 treact-a-mp-w1 treact-a-mp-w2');
  };
  var mpProf = function (a, after) {
    var v = after ? MP_AFTER : MP_BEFORE, max = MP_BEFORE[3];
    a.text('treact-a-mp-prh', after ? 'Profiler · after memo' : 'Profiler · before memo');
    v.forEach(function (ms, i) {
      a.css('treact-a-mp-pr' + i + 'b', 'width', (100 * ms / max).toFixed(1) + '%');
      a.text('treact-a-mp-pr' + i + 'v', ms ? ms.toFixed(1) + ' ms' : 'not rendered');
    });
    a.text('treact-a-mp-prt', (after ? MP_TA : MP_TB).toFixed(1) + ' ms');
    tone(a, 'treact-a-mp-prt', after ? 'green' : 'red');
  };
  var mpProps = function (a, ok) {
    a.text('treact-a-mp-pi', ok ? '✓ same array' : '✗ new array');
    a.text('treact-a-mp-po', ok ? '✓ same function' : '✗ new function');
    tone(a, 'treact-a-mp-pi treact-a-mp-po', ok ? 'green' : 'red');
    a.text('treact-a-mp-pres', ok ? 'all props equal → <b>skip render</b>' : 'a prop changed → <b>render again</b>');
    tone(a, 'treact-a-mp-props', ok ? 'green' : 'red');
  };

  S.push({
    level: 'adv', id: 'memo-profiler', title: 'Re-renders, Memo & the Profiler', pillar: 'Performance', file: 'App.jsx', lang: 'javascript',
    tag: 'A state change re-renders a component and <b>all its children</b>. Measure with the <b>Profiler</b>, then skip the slow part with <b>memo</b> and stable props.',
    code: [
      'import { memo, useMemo, useCallback, useState } from \'react\';',
      '',
      'const ProductList = memo(function ProductList({ items, onSelect }) {',
      '  // 300 rows: the slow part of this screen',
      '  return items.map(p => <Row key={p.id} p={p} onSelect={onSelect} />);',
      '});',
      '',
      'export default function App() {',
      '  const [query, setQuery] = useState(\'\');',
      '  // without useMemo: a new array on every render',
      '  const sorted = useMemo(() => sortByPrice(PRODUCTS), []);',
      '  // without useCallback: a new function on every render',
      '  const onSelect = useCallback(id => track(\'pick\', id), []);',
      '  return (',
      '    <>',
      '      <Header />  {/* reads ThemeContext */}',
      '      <SearchBox value={query} onChange={setQuery} />',
      '      <ProductList items={sorted} onSelect={onSelect} />',
      '    </>',
      '  );',
      '}'
    ].join('\n'),
    html: svg(
      wire('treact-a-mp-w0', 'M 186 66 L 74 130', { marker: 'none' }) +
      wire('treact-a-mp-w1', 'M 206 66 L 206 130', { marker: 'none' }) +
      wire('treact-a-mp-w2', 'M 226 66 L 338 130', { marker: 'none' }) +
      wire('treact-a-mp-wc', 'M 40 58 L 40 130', { cls: 'dashed' })) +
      MP_N.map(function (n, i) {
        return I('treact-a-mp-n' + i, MP_X[i], MP_Y[i], '<b class="treact-a-nm">' + n + '</b><i class="treact-a-rc" id="treact-a-mp-n' + i + 'c">×1</i>',
          { w: 124, h: 46, cls: 'treact-a-node gray hidden' });
      }).join('') +
      I('treact-a-mp-ctx', 6, 22, 'ThemeContext', { w: 120, cls: 'chip purple hidden' }) +
      I('treact-a-mp-lab', 16, 196, 'query = <b id="treact-a-mp-q">""</b> · ×N = times rendered', { cls: 'label hidden' }) +
      I('treact-a-mp-prof', 426, 20, '<div class="hd" id="treact-a-mp-prh">Profiler</div>' +
        MP_N.map(function (n, i) {
          return '<div class="treact-a-brow"><b class="treact-a-bn">' + n + '</b><span class="treact-a-bar"><i id="treact-a-mp-pr' + i + 'b"></i></span>' +
            '<b class="treact-a-bv" id="treact-a-mp-pr' + i + 'v">–</b></div>';
        }).join('') +
        '<div class="field"><i>commit time</i><b class="treact-a-tag" id="treact-a-mp-prt">–</b></div>',
        { w: 354, cls: 'card purple hidden' }) +
      I('treact-a-mp-props', 426, 20, '<div class="hd">memo: compare old and new props</div>' +
        '<div class="field"><i>items</i><b id="treact-a-mp-pi" class="treact-a-tag">–</b></div>' +
        '<div class="field"><i>onSelect</i><b id="treact-a-mp-po" class="treact-a-tag">–</b></div>' +
        '<p class="treact-a-small" id="treact-a-mp-pres">–</p>', { w: 354, cls: 'card red hidden' }) +
      noteBox('treact-a-mp-n', 16, 300, 764) +
      moral('treact-a-mp-moral', 'Measure first, then keep props stable so memo can skip the slow part'),
    steps: [
      { line: [7, 8, 13, 14, 15, 16, 17, 18, 19], say: '<b>App</b> owns the <b>query</b> state and renders three children. On the first render, every component runs once.', run: function (a) {
        mpPaint(a, MP_BASE); mpState(a, 0);
        note(a, 'treact-a-mp-n', 'blue', 'A <b>render</b> means React calls your component function to get its JSX. The badge counts how often each one ran.');
        a.show('treact-a-mp-n');
      }, wait: 3200 },
      { line: [8, 16], say: 'The user types “a”. <b>setQuery</b> re-renders App, and by default React re-renders <b>every child</b> below it too, changed props or not.', run: function (a) {
        mpPaint(a, MP_BASE + ' treact-a-mp-n'); mpState(a, 1);
        note(a, 'treact-a-mp-n', 'amber', 'Three reasons a component renders: its <b>own state</b> changed, its <b>parent</b> rendered, or a <b>context</b> it reads changed.');
      }, wait: 3400 },
      { line: [15], say: 'Header got nothing new, yet it ran again. That is usually fine: a render is cheap, and React only touches the DOM where the <b>output changed</b>.', run: function (a) {
        mpPaint(a, MP_BASE + ' treact-a-mp-n'); mpState(a, 2);
        note(a, 'treact-a-mp-n', 'blue', 'Render ≠ DOM update. React compares the new JSX with the old one and changes only what is different. Most re-renders cost well under 1 ms.');
      }, wait: 3400 },
      { line: [2, 3, 4], say: 'So do not guess: record a keystroke in the <b>React DevTools Profiler</b>. ProductList takes <b>' + MP_BEFORE[3] + ' ms</b> of a ' + MP_TB + ' ms commit.', run: function (a) {
        mpPaint(a, MP_BASE + ' treact-a-mp-n treact-a-mp-prof'); mpState(a, 3); mpProf(a, false);
        note(a, 'treact-a-mp-n', 'red', 'One component is ' + Math.round(100 * MP_BEFORE[3] / MP_TB) + '% of the commit. That is the only place worth optimising.');
      }, wait: 3600 },
      { line: [2, 9, 11], say: 'Wrap ProductList in <b>memo</b>: React skips it when every prop is <b>the same</b> (compared with Object.is). Yet typing “b” still renders it. Why?', run: function (a) {
        mpPaint(a, MP_BASE + ' treact-a-mp-n treact-a-mp-props'); mpState(a, 4); mpProps(a, false);
        note(a, 'treact-a-mp-n', 'red', 'Each render of App creates a <b>new array</b> and a <b>new function</b>. They look equal, but <b>[] !== []</b>, so memo sees changed props.');
      }, wait: 3800 },
      { line: [10, 12], say: '<b>useMemo</b> keeps the same sorted array and <b>useCallback</b> keeps the same function between renders. Now memo can <b>skip</b> ProductList.', run: function (a) {
        mpPaint(a, MP_BASE + ' treact-a-mp-n treact-a-mp-props'); mpState(a, 5); mpProps(a, true);
        note(a, 'treact-a-mp-n', 'green', 'Typing “c”: App, Header and SearchBox render; ProductList stays at ×' + MP_CNT[5][3] + '. The dependency list <b>[]</b> says: never recreate.');
      }, wait: 3600 },
      { line: [2, 10, 12], say: 'Record again: the commit drops from <b>' + MP_TB + ' ms</b> to <b>' + MP_TA + ' ms</b>, about <b>' + MP_CUT + '% less</b>. Measured, not guessed.', run: function (a) {
        mpPaint(a, MP_BASE + ' treact-a-mp-n treact-a-mp-prof'); mpState(a, 6); mpProf(a, true);
        note(a, 'treact-a-mp-n', 'green', 'Commit ' + MP_TB + ' ms → ' + MP_TA + ' ms. The Profiler marks ProductList as “did not render” in this commit.');
      }, wait: 3600 },
      { line: [15], say: 'Context is the third trigger: when the theme changes, <b>Header</b> re-renders because it reads ThemeContext, even inside a memo component.', run: function (a) {
        mpPaint(a, MP_BASE + ' treact-a-mp-n treact-a-mp-ctx treact-a-mp-wc'); mpState(a, 7);
        a.draw('treact-a-mp-wc');
        note(a, 'treact-a-mp-n', 'purple', 'memo only compares <b>props</b>. A component that reads a context renders whenever that context value changes. Split big contexts so fewer parts listen.');
      }, wait: 3800 },
      { line: [0], say: 'The <b>React Compiler</b> can add this memoisation for you at build time. Either way: <b>profile first</b>, fix the slow part, profile again.', run: function (a) {
        mpPaint(a, MP_BASE + ' treact-a-mp-moral'); mpState(a, 8);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. useReducer ======================= */
  var RD_ACT = [['added', 'sencha', 12], ['added', 'matcha', 18], ['added', 'sencha', 12], ['removed', 'matcha'], ['coupon', 10]];
  var RD_LOG = ['added · sencha · $12', 'added · matcha · $18', 'added · sencha · $12', 'removed · matcha', 'coupon · 10%'];
  var RD_ITEMS = ['sencha', 'matcha'];
  var rdReduce = function (state, act) {
    if (act[0] === 'added') {
      var found = state.items.filter(function (i) { return i.id === act[1]; })[0];
      var items = found ? state.items.map(function (i) { return i.id === act[1] ? { id: i.id, price: i.price, qty: i.qty + 1 } : i; })
        : state.items.concat([{ id: act[1], price: act[2], qty: 1 }]);
      return { items: items, off: state.off };
    }
    if (act[0] === 'removed') return { items: state.items.filter(function (i) { return i.id !== act[1]; }), off: state.off };
    if (act[0] === 'coupon') return { items: state.items, off: act[1] };
    throw new Error('Unknown action: ' + act[0]);
  };
  var RD_ST = [{ items: [], off: 0 }];
  RD_ACT.forEach(function (act, k) { RD_ST.push(rdReduce(RD_ST[k], act)); });
  var rdTotal = function (st) { return st.items.reduce(function (s, i) { return s + i.price * i.qty; }, 0) * (1 - st.off / 100); };
  if (RD_ST.map(function (s) { return rdTotal(s).toFixed(2); }).join() !== '0.00,12.00,30.00,42.00,24.00,21.60' ||
    RD_ST[2] === RD_ST[3] || RD_ST[2].items[1] !== RD_ST[3].items[1] || RD_ST[2].items[0].qty !== 1) throw new Error('reducers: data');
  var rdLog = range(RD_ACT.length).map(function (k) { return 'treact-a-rd-l' + k; });
  var RD_ALL = 'treact-a-rd-log treact-a-rd-red treact-a-rd-st treact-a-rd-prev treact-a-rd-w0 treact-a-rd-w1 treact-a-rd-n treact-a-rd-moral ' +
    rdLog.join(' ') + ' treact-a-rd-s0 treact-a-rd-s1';
  var rdPaint = painter(RD_ALL);
  var RD_BASE = 'treact-a-rd-log treact-a-rd-red treact-a-rd-st treact-a-rd-w0 treact-a-rd-w1 treact-a-rd-n';
  /* k = number of actions applied so far */
  var rdState = function (a, k, extra) {
    var st = RD_ST[k], shown = RD_BASE + (extra ? ' ' + extra : '');
    rdLog.forEach(function (id, i) {
      if (i < k) shown += ' ' + id;
      a.rm(id, 'glow'); tone(a, id, i === k - 1 ? 'amber' : 'gray');
      if (i === k - 1) a.add(id, 'glow');
    });
    RD_ITEMS.forEach(function (name, i) {
      var it = st.items.filter(function (x) { return x.id === name; })[0];
      if (it) {
        shown += ' treact-a-rd-s' + i;
        a.text('treact-a-rd-s' + i + 'q', '×' + it.qty);
        a.text('treact-a-rd-s' + i + 'v', usd(it.price * it.qty));
      }
    });
    rdPaint(a, shown);
    a.text('treact-a-rd-off', st.off + '%');
    a.text('treact-a-rd-tot', usd(rdTotal(st)));
    a.draw('treact-a-rd-w0 treact-a-rd-w1');
  };

  S.push({
    level: 'adv', id: 'reducers', title: 'useReducer for Complex State', pillar: 'State', file: 'Cart.jsx', lang: 'javascript',
    tag: 'Components <b>dispatch actions</b> that say what happened; one pure <b>reducer</b> turns (state, action) into the <b>next state</b>.',
    code: [
      'function cartReducer(state, action) {',
      '  switch (action.type) {',
      '    case \'added\': {',
      '      const found = state.items.find(i => i.id === action.id);',
      '      const items = found',
      '        ? state.items.map(i => i.id === action.id ? { ...i, qty: i.qty + 1 } : i)',
      '        : [...state.items, { id: action.id, price: action.price, qty: 1 }];',
      '      return { ...state, items };',
      '    }',
      '    case \'removed\':',
      '      return { ...state, items: state.items.filter(i => i.id !== action.id) };',
      '    case \'coupon\':',
      '      return { ...state, off: action.pct };',
      '    default:',
      '      throw new Error(\'Unknown action: \' + action.type);',
      '  }',
      '}',
      '',
      'function Cart() {',
      '  const [cart, dispatch] = useReducer(cartReducer, { items: [], off: 0 });',
      '  const sub = cart.items.reduce((s, i) => s + i.price * i.qty, 0);',
      '  const total = sub * (1 - cart.off / 100);',
      '  const add = () => dispatch({ type: \'added\', id: \'sencha\', price: 12 });',
      '  return <button onClick={add}>Add sencha · {total.toFixed(2)}</button>;',
      '}'
    ].join('\n'),
    html: svg(
      wire('treact-a-rd-w0', 'M 252 145 L 282 145') +
      wire('treact-a-rd-w1', 'M 494 145 L 524 145')) +
      I('treact-a-rd-log', 16, 20, '<div class="hd">dispatch(action)</div><div class="treact-a-slots"></div>', { w: 236, h: 250, cls: 'card blue hidden' }) +
      RD_LOG.map(function (t, k) {
        return I('treact-a-rd-l' + k, 28, 58 + k * 40, t, { w: 212, h: 32, cls: 'treact-a-act gray hidden' });
      }).join('') +
      I('treact-a-rd-red', 284, 104, '<div class="hd center">cartReducer</div><div class="treact-a-small center">(state, action) → next state</div>',
        { w: 210, h: 82, cls: 'card purple hidden' }) +
      I('treact-a-rd-st', 526, 20, '<div class="hd">state</div><div class="treact-a-slots"></div>' +
        '<div class="field"><i>coupon</i><b id="treact-a-rd-off">0%</b></div>' +
        '<div class="field"><i>total</i><b class="treact-a-tag green" id="treact-a-rd-tot">$0.00</b></div>', { w: 258, h: 186, cls: 'card green hidden' }) +
      RD_ITEMS.map(function (n, i) {
        return I('treact-a-rd-s' + i, 538, 52 + i * 34, '<b class="treact-a-bn">' + n + '</b><span id="treact-a-rd-s' + i + 'q">×1</span><b id="treact-a-rd-s' + i + 'v">$0.00</b>',
          { w: 234, h: 28, cls: 'treact-a-item hidden' });
      }).join('') +
      I('treact-a-rd-prev', 526, 214, '<div class="hd">previous state (untouched)</div><div class="treact-a-small">sencha ×1 · matcha ×1 · ' + usd(rdTotal(RD_ST[2])) + '</div>',
        { w: 258, cls: 'card gray hidden' }) +
      noteBox('treact-a-rd-n', 16, 300, 768) +
      moral('treact-a-rd-moral', 'Events say what happened; one pure reducer decides the next state'),
    steps: [
      { line: [18, 19], say: '<b>useReducer</b> takes a reducer and a start state, and returns the current <b>state</b> plus a <b>dispatch</b> function.', run: function (a) {
        rdState(a, 0);
        note(a, 'treact-a-rd-n', 'blue', 'Start state: <b>{ items: [], off: 0 }</b>. All the rules for changing the cart live in one function, outside the component.');
      }, wait: 3200 },
      { line: [22, 23], say: 'A click calls <b>dispatch</b> with an <b>action</b>: a plain object that says what happened, not how to change the state.', run: function (a) {
        rdState(a, 0, 'treact-a-rd-l0'); tone(a, 'treact-a-rd-l0', 'amber'); a.add('treact-a-rd-l0', 'glow');
        if (!a.instant) a.send('treact-a-rd-l0', 'treact-a-rd-red', 'added');
        note(a, 'treact-a-rd-n', 'amber', '<b>{ type: \'added\', id: \'sencha\', price: 12 }</b>: an event in the past tense. The component does not touch the state itself.');
      }, wait: 3400 },
      { line: [0, 1, 2, 3, 4, 5, 6, 7], say: 'React calls <b>cartReducer(state, action)</b>. Sencha is not in the cart yet, so it returns a new state with sencha ×1: <b>' + usd(rdTotal(RD_ST[1])) + '</b>.', run: function (a) {
        rdState(a, 1);
        note(a, 'treact-a-rd-n', 'green', 'The reducer <b>returns</b> the next state. React stores it and renders Cart again with the new value.');
      }, wait: 3400 },
      { line: [6, 7], say: 'Add matcha at $18: a new item is appended with the spread <b>[...state.items, …]</b>. Total ' + usd(rdTotal(RD_ST[2])) + '.', run: function (a) {
        rdState(a, 2);
        note(a, 'treact-a-rd-n', 'green', 'Same action type, a different item. Every change to the cart goes through this one function, so it is easy to read and to test.');
      }, wait: 3200 },
      { line: [3, 4, 5], say: 'Sencha again: it is found, so <b>map</b> builds a copy with <b>qty + 1</b>. Sencha ×2, total <b>' + usd(rdTotal(RD_ST[3])) + '</b>.', run: function (a) {
        rdState(a, 3);
        note(a, 'treact-a-rd-n', 'green', '<b>{ ...i, qty: i.qty + 1 }</b> creates a new object for the changed item. Unchanged items (matcha) are reused as they are.');
      }, wait: 3400 },
      { line: [5, 7], say: 'The old state is <b>never changed</b>. React sees a new object (prev !== next) and re-renders; mutating with push would keep the same reference.', run: function (a) {
        rdState(a, 3, 'treact-a-rd-prev');
        note(a, 'treact-a-rd-n', 'red', 'Do not write <b>state.items.push(…)</b> or <b>item.qty++</b>. The object stays the same, React may skip the update, and old snapshots silently change.');
      }, wait: 3800 },
      { line: [9, 10], say: 'Remove matcha: <b>filter</b> returns a new array without it. Total <b>' + usd(rdTotal(RD_ST[4])) + '</b>.', run: function (a) {
        rdState(a, 4);
        note(a, 'treact-a-rd-n', 'green', 'Each case returns a new state built from the old one: <b>map</b> to change, <b>filter</b> to remove, spread to add.');
      }, wait: 3200 },
      { line: [11, 12, 20, 21], say: 'A 10% coupon only sets <b>off</b>. The total is derived during render: ' + usd(rdTotal(RD_ST[4])) + ' × 0.9 = <b>' + usd(rdTotal(RD_ST[5])) + '</b>.', run: function (a) {
        rdState(a, 5);
        note(a, 'treact-a-rd-n', 'blue', 'Keep <b>derived values</b> (subtotal, total) out of the state. Compute them from the state each render, so they can never go out of sync.');
      }, wait: 3600 },
      { line: [13, 14], say: 'A reducer must be <b>pure</b>: same state and action, same result. No fetching, no random ids, no timers inside it.', run: function (a) {
        rdState(a, 5);
        note(a, 'treact-a-rd-n', 'purple', 'An unknown action <b>throws</b>, so typos fail loudly. React may call a reducer twice in development (Strict Mode) to catch impure code.');
      }, wait: 3600 },
      { line: [0, 19], say: 'Five actions, one function, a clear history of what happened.', run: function (a) {
        rdState(a, 5, 'treact-a-rd-moral'); a.hide('treact-a-rd-n');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Client-side routing ======================= */
  var RT_R = [['/ (index)', '&lt;Home /&gt;'], ['books', '&lt;BookList /&gt;'], ['books/:id', '&lt;BookPage /&gt;'], ['*', '&lt;NotFound /&gt;']];
  /* per step: path, matched route, page name, docs loaded, data requests */
  var RT = [['/', 0, 'Home', 1, 0], ['/', 0, 'Home', 1, 0], ['/books', 1, 'BookList', 1, 0], ['/books', 1, 'BookList', 1, 0],
    ['/books/42', 2, 'BookPage', 1, 0], ['/books/42', 2, 'BookPage', 1, 1], ['/books', 1, 'BookList', 1, 1], ['/boks', 3, 'NotFound', 1, 1], ['/boks', 3, 'NotFound', 1, 1]];
  var RT_SUB = ['index route of /', 'index route of /', 'path: books', 'path: books', 'params = { id: "42" }', 'Book 42 · data from /api/books/42',
    'path: books', 'path: * catches the rest', 'path: * catches the rest'];
  if (RT.some(function (r) { return r[3] !== 1; }) || RT[5][4] !== 1 || RT[4][0].split('/')[2] !== '42' || RT_SUB.length !== RT.length) throw new Error('routing: data');
  var rtRows = range(RT_R.length).map(function (k) { return 'treact-a-rt-r' + k; });
  var RT_ALL = 'treact-a-rt-url treact-a-rt-rl treact-a-rt-lay treact-a-rt-nav treact-a-rt-mnt treact-a-rt-out treact-a-rt-cnt treact-a-rt-n treact-a-rt-moral ' + rtRows.join(' ');
  var rtPaint = painter(RT_ALL);
  var rtState = function (a, k, extra) {
    var r = RT[k];
    rtPaint(a, 'treact-a-rt-url treact-a-rt-rl treact-a-rt-lay treact-a-rt-nav treact-a-rt-mnt treact-a-rt-out treact-a-rt-cnt treact-a-rt-n ' + rtRows.join(' ') + (extra ? ' ' + extra : ''));
    a.text('treact-a-rt-path', r[0]);
    rtRows.forEach(function (id, i) { a.rm(id, 'glow'); tone(a, id, i === r[1] ? 'green' : 'gray'); if (i === r[1]) a.add(id, 'glow'); });
    a.text('treact-a-rt-page', r[2]);
    a.text('treact-a-rt-sub', RT_SUB[k]);
    tone(a, 'treact-a-rt-out', r[1] === 3 ? 'red' : 'green');
    a.text('treact-a-rt-doc', String(r[3]));
    a.text('treact-a-rt-req', String(r[4]));
    a.rm('treact-a-rt-lay treact-a-rt-mnt', 'glow');
  };

  S.push({
    level: 'adv', id: 'routing', title: 'Client-Side Routing', pillar: 'Navigation', file: 'router.jsx', lang: 'javascript',
    tag: 'A router maps the <b>URL</b> to a tree of components. Links change the URL <b>without a page reload</b>, and nested routes render inside an <b>&lt;Outlet /&gt;</b>.',
    code: [
      'import { createBrowserRouter, Outlet, Link, useParams } from \'react-router\';',
      '',
      'const router = createBrowserRouter([',
      '  { path: \'/\', element: <Layout />, children: [',
      '    { index: true, element: <Home /> },',
      '    { path: \'books\', element: <BookList /> },',
      '    { path: \'books/:id\', element: <BookPage /> },',
      '    { path: \'*\', element: <NotFound /> },',
      '  ]},',
      ']);',
      '',
      'function Layout() {',
      '  return <><Nav /><main><Outlet /></main></>;',
      '}',
      '',
      'function Nav() {',
      '  return <Link to="/books">Books</Link>;',
      '}',
      '',
      'function BookPage() {',
      '  const { id } = useParams();     // "42"',
      '  const book = useBook(id);       // fetches JSON only',
      '  return <h1>{book.title}</h1>;',
      '}',
      '',
      '// root.render(<RouterProvider router={router} />);'
    ].join('\n'),
    html:
      I('treact-a-rt-url', 16, 12, '<span class="treact-a-btns">◀ ▶ ⟳</span><span class="treact-a-addr">https://hondana.example<b id="treact-a-rt-path">/</b></span>',
        { w: 768, h: 36, cls: 'treact-a-url hidden' }) +
      I('treact-a-rt-rl', 16, 62, 'routes · children of <b>&lt;Layout /&gt;</b>', { cls: 'label hidden' }) +
      RT_R.map(function (r, k) {
        return I('treact-a-rt-r' + k, 16, 86 + k * 40, '<b class="treact-a-rp">' + r[0] + '</b><span class="treact-a-re">' + r[1] + '</span>',
          { w: 318, h: 34, cls: 'treact-a-item gray hidden' });
      }).join('') +
      I('treact-a-rt-cnt', 16, 252, 'page loads <b id="treact-a-rt-doc">1</b> · data requests <b id="treact-a-rt-req">0</b>', { cls: 'label hidden' }) +
      I('treact-a-rt-lay', 356, 62, '<span class="region-l">&lt;Layout /&gt;</span>', { w: 428, h: 222, cls: 'region blue hidden' }) +
      I('treact-a-rt-nav', 372, 94, '&lt;Nav /&gt; · <u>Books</u>', { cls: 'chip blue hidden' }) +
      I('treact-a-rt-mnt', 604, 94, 'mounted once', { w: 164, cls: 'chip gray hidden' }) +
      I('treact-a-rt-out', 372, 140, '<div class="hd">&lt;Outlet /&gt; renders</div><div class="treact-a-page" id="treact-a-rt-page">Home</div>' +
        '<div class="treact-a-small" id="treact-a-rt-sub">–</div>', { w: 396, h: 128, cls: 'card green hidden' }) +
      noteBox('treact-a-rt-n', 16, 300, 768) +
      moral('treact-a-rt-moral', 'The URL is state: the router turns it into a component tree'),
    steps: [
      { line: [2, 3, 4], say: 'The browser opens <b>/</b>. The router walks its route list: “/” matches <b>Layout</b>, and its <b>index</b> child (Home) fills the page.', run: function (a) {
        rtState(a, 0);
        note(a, 'treact-a-rt-n', 'blue', 'The route list is plain data: each route pairs a <b>path</b> with an <b>element</b>. Children are nested under their parent’s path.');
      }, wait: 3400 },
      { line: [11, 12], say: 'Layout renders the parts every page shares (the Nav) and an <b>&lt;Outlet /&gt;</b>: the slot where the matched child route appears.', run: function (a) {
        rtState(a, 1); a.add('treact-a-rt-lay', 'glow');
        note(a, 'treact-a-rt-n', 'blue', 'Nested routes = nested layouts. A shop could add an account section with its own sidebar Layout and another Outlet.');
      }, wait: 3400 },
      { line: [15, 16], say: 'Click <b>Books</b>. A <b>Link</b> stops the normal page load, updates the URL with the History API and renders <b>BookList</b>. Page loads stay at 1.', run: function (a) {
        rtState(a, 2);
        if (!a.instant) a.send('treact-a-rt-nav', 'treact-a-rt-url', '/books');
        note(a, 'treact-a-rt-n', 'green', 'No new HTML document, no white flash. A plain <b>&lt;a href&gt;</b> would reload the whole app and lose its state.');
      }, wait: 3600 },
      { line: [3, 5, 12], say: 'Only the <b>Outlet</b> content changed. Layout and Nav stayed <b>mounted</b>, so their state (an open menu, a search box) survives navigation.', run: function (a) {
        rtState(a, 3); a.add('treact-a-rt-mnt', 'glow');
        note(a, 'treact-a-rt-n', 'green', 'React compares the old and new trees: same Layout, different child. It keeps what matches and swaps only the page.');
      }, wait: 3400 },
      { line: [6], say: 'Open a book: <b>/books/42</b> matches <b>books/:id</b>. The <b>:id</b> segment is dynamic, so the router captures <b>params = { id: "42" }</b>.', run: function (a) {
        rtState(a, 4);
        note(a, 'treact-a-rt-n', 'purple', 'One route serves every book. Params are always <b>strings</b>: convert “42” to a number yourself if you need one.');
      }, wait: 3400 },
      { line: [19, 20, 21, 22], say: '<b>useParams()</b> reads the id, and the page fetches <b>only the data</b> for book 42 (JSON), not a whole new page.', run: function (a) {
        rtState(a, 5);
        note(a, 'treact-a-rt-n', 'green', 'Routers can also load data for a route before it renders (a <b>loader</b>), so the page never shows a half-empty state.');
      }, wait: 3400 },
      { line: [2, 5], say: 'Press the browser <b>Back</b> button. The router hears the history change, matches <b>/books</b> again and renders BookList. Still one page load.', run: function (a) {
        rtState(a, 6);
        note(a, 'treact-a-rt-n', 'blue', 'Because the URL holds the state, Back, Forward, bookmarks and shared links all work. Put filters and tabs in the URL too.');
      }, wait: 3400 },
      { line: [7], say: 'A typo like <b>/boks</b> matches no route, so the catch-all <b>*</b> route renders <b>NotFound</b> inside the same Layout.', run: function (a) {
        rtState(a, 7);
        note(a, 'treact-a-rt-n', 'red', 'Always add a catch-all. Note that the server must also send <b>index.html</b> for deep links like /books/42, or a refresh returns a 404.');
      }, wait: 3400 },
      { line: [25], say: 'Match the URL, render the nested tree, change the URL with Links, never reload.', run: function (a) {
        rtState(a, 8, 'treact-a-rt-moral'); a.hide('treact-a-rt-n');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Server vs Client Components ======================= */
  /* example sizes in KB (gzipped) of the JavaScript this page would send; 's' = can stay on the server */
  var SC_P = [['markdown lib', 48, 's'], ['date lib', 22, 's'], ['page code', 6, 's'], ['gallery', 9, 'c'], ['AddToCart', 3, 'c']];
  var SC_ALL = SC_P.reduce(function (s, p) { return s + p[1]; }, 0);
  var SC_CLI = SC_P.reduce(function (s, p) { return s + (p[2] === 'c' ? p[1] : 0); }, 0);
  if (SC_ALL !== 88 || SC_CLI !== 12 || Math.round(100 * (1 - SC_CLI / SC_ALL)) !== 86) throw new Error('server-components: data');
  var SC_IDS = 'treact-a-sc-srv treact-a-sc-cli treact-a-sc-db treact-a-sc-page treact-a-sc-md treact-a-sc-lib treact-a-sc-html treact-a-sc-add ' +
    'treact-a-sc-props treact-a-sc-w0 treact-a-sc-w1 treact-a-sc-w2 treact-a-sc-b0 treact-a-sc-b1 treact-a-sc-n treact-a-sc-moral';
  var scPaint = painter(SC_IDS);
  var SC_SRV = 'treact-a-sc-srv treact-a-sc-db treact-a-sc-page treact-a-sc-w0';
  var scGlow = function (a, id) { a.rm('treact-a-sc-page treact-a-sc-md treact-a-sc-html treact-a-sc-add', 'glow'); if (id) a.add(id, 'glow'); };
  var scBars = function (a, on) {
    a.css('treact-a-sc-b0b', 'width', on ? '100%' : '0%');
    a.css('treact-a-sc-b1b', 'width', on ? (100 * SC_CLI / SC_ALL).toFixed(1) + '%' : '0%');
  };

  S.push({
    level: 'adv', id: 'server-components', title: 'Server vs Client Components', pillar: 'Architecture', file: 'page.jsx', lang: 'javascript',
    tag: '<b>Server Components</b> run only on the server and send <b>no JavaScript</b>; <b>\'use client\'</b> marks the interactive parts that must run in the browser.',
    code: [
      '// app/product/[id]/page.jsx: a Server Component (the default)',
      'import { db } from \'@/lib/db\';',
      'import Markdown from \'@/components/Markdown\';',
      'import AddToCart from \'./AddToCart\';',
      '',
      'export default async function ProductPage({ params }) {',
      '  const { id } = await params;',
      '  const p = await db.product.find(id);  // server only: no API route',
      '  return (',
      '    <article>',
      '      <h1>{p.name}</h1>',
      '      <Markdown source={p.body} />       {/* its library stays on the server */}',
      '      <AddToCart id={p.id} price={p.price} />',
      '    </article>',
      '  );',
      '}',
      '',
      '// app/product/[id]/AddToCart.jsx',
      '\'use client\';',
      'import { useState } from \'react\';',
      '',
      'export default function AddToCart({ id, price }) {',
      '  const [n, setN] = useState(0);',
      '  return <button onClick={() => setN(n + 1)}>Add ({n})</button>;',
      '}'
    ].join('\n'),
    html: svg(
      wire('treact-a-sc-w0', 'M 96 76 L 96 98') +
      wire('treact-a-sc-w1', 'M 130 176 L 130 186') +
      wire('treact-a-sc-w2', 'M 246 120 C 330 120, 340 62, 430 62')) +
      I('treact-a-sc-srv', 16, 12, '<span class="region-l">server</span>', { w: 364, h: 242, cls: 'region hidden' }) +
      I('treact-a-sc-cli', 420, 12, '<span class="region-l">browser</span>', { w: 364, h: 242, cls: 'region hidden' }) +
      I('treact-a-sc-db', 36, 40, 'db · products', { cls: 'chip gray hidden' }) +
      I('treact-a-sc-page', 36, 100, '<div class="hd">ProductPage</div><div class="treact-a-small">async · awaits the database</div>', { w: 210, cls: 'card blue hidden' }) +
      I('treact-a-sc-md', 36, 188, '<div class="hd">Markdown</div><div class="treact-a-small">turns text into HTML</div>', { w: 210, cls: 'card blue hidden' }) +
      I('treact-a-sc-lib', 258, 200, 'lib ' + SC_P[0][1] + ' KB', { w: 108, cls: 'chip amber hidden' }) +
      I('treact-a-sc-html', 436, 34, '<div class="hd">HTML + RSC payload</div><div class="treact-a-small">finished output, no component code</div>', { w: 332, cls: 'card green hidden' }) +
      I('treact-a-sc-add', 436, 98, '<div class="hd">AddToCart · \'use client\'</div><div class="treact-a-small">code sent: ' + SC_P[4][1] + ' KB · hydrated</div>', { w: 332, cls: 'card purple hidden' }) +
      I('treact-a-sc-props', 436, 166, '<div class="treact-a-prow green"><b>id: "p-7"</b><i>✓ string</i></div><div class="treact-a-prow green"><b>price: 24</b><i>✓ number</i></div>' +
        '<div class="treact-a-prow red"><b>onAdd: () =&gt; …</b><i>✗ function</i></div>', { w: 332, cls: 'treact-a-props hidden' }) +
      I('treact-a-sc-b0', 16, 262, '<b class="treact-a-bn">all client</b><span class="treact-a-bar"><i id="treact-a-sc-b0b"></i></span><b class="treact-a-bv">' + SC_ALL + ' KB</b>',
        { w: 768, h: 28, cls: 'treact-a-brow red hidden' }) +
      I('treact-a-sc-b1', 16, 294, '<b class="treact-a-bn">server + client</b><span class="treact-a-bar"><i id="treact-a-sc-b1b"></i></span><b class="treact-a-bv">' + SC_CLI + ' KB</b>',
        { w: 768, h: 28, cls: 'treact-a-brow green hidden' }) +
      noteBox('treact-a-sc-n', 16, 330, 768) +
      moral('treact-a-sc-moral', 'Keep data and heavy code on the server; make only the interactive leaves client components'),
    steps: [
      { line: [0, 5, 6, 7], say: 'In the Next.js App Router, components are <b>Server Components</b> by default. ProductPage is <b>async</b> and reads the database directly.', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-n'); scGlow(a, 'treact-a-sc-page'); scBars(a, false); a.draw('treact-a-sc-w0');
        note(a, 'treact-a-sc-n', 'blue', 'No fetch to an API endpoint and no loading spinner: the query runs on the server, and secrets like the DB password never reach the browser.');
      }, wait: 3600 },
      { line: [2, 11], say: '<b>Markdown</b> also renders on the server. Its ' + SC_P[0][1] + ' KB library (example size) runs there and is <b>never sent</b> to the browser.', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-md treact-a-sc-lib treact-a-sc-w1 treact-a-sc-n'); scGlow(a, 'treact-a-sc-md'); scBars(a, false); a.draw('treact-a-sc-w0 treact-a-sc-w1');
        note(a, 'treact-a-sc-n', 'blue', 'A Server Component adds <b>zero</b> KB to the client bundle. Only its result travels.');
      }, wait: 3400 },
      { line: [8, 9, 10, 11, 12, 13, 14], say: 'The server sends the <b>result</b>: HTML for the first paint plus an <b>RSC payload</b> that describes the tree. No component code goes with it.', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-md treact-a-sc-lib treact-a-sc-w1 treact-a-sc-cli treact-a-sc-html treact-a-sc-w2 treact-a-sc-n'); scGlow(a, 'treact-a-sc-html'); scBars(a, false);
        a.draw('treact-a-sc-w0 treact-a-sc-w1 treact-a-sc-w2');
        note(a, 'treact-a-sc-n', 'green', 'The payload is serialised output: elements, text and props, with placeholders for client components.');
      }, wait: 3600 },
      { line: [3, 12, 17, 18], say: '<b>\'use client\'</b> at the top of a file marks a boundary: AddToCart and everything it imports become JavaScript that ships to the browser.', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-md treact-a-sc-lib treact-a-sc-w1 treact-a-sc-cli treact-a-sc-html treact-a-sc-w2 treact-a-sc-add treact-a-sc-n'); scGlow(a, 'treact-a-sc-add'); scBars(a, false);
        a.draw('treact-a-sc-w0 treact-a-sc-w1 treact-a-sc-w2');
        note(a, 'treact-a-sc-n', 'purple', 'The directive marks an <b>entry point</b> into client code, not one component. Put it as low in the tree as you can.');
      }, wait: 3600 },
      { line: [12, 21], say: 'Props that cross the boundary must be <b>serialisable</b>: strings, numbers, plain objects and arrays pass; an ordinary <b>function</b> cannot.', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-md treact-a-sc-lib treact-a-sc-w1 treact-a-sc-cli treact-a-sc-html treact-a-sc-w2 treact-a-sc-add treact-a-sc-props treact-a-sc-n'); scGlow(a, 'treact-a-sc-add'); scBars(a, false);
        a.draw('treact-a-sc-w0 treact-a-sc-w1 treact-a-sc-w2');
        note(a, 'treact-a-sc-n', 'red', 'The server and the browser are different machines, so a closure cannot travel. The exception is a <b>Server Function</b> marked \'use server\'.');
      }, wait: 3800 },
      { line: [22, 23], say: 'What needs the client? <b>State</b>, <b>effects</b>, <b>event handlers</b> like onClick, and browser APIs such as localStorage. AddToCart uses two of them.', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-md treact-a-sc-lib treact-a-sc-w1 treact-a-sc-cli treact-a-sc-html treact-a-sc-w2 treact-a-sc-add treact-a-sc-n'); scGlow(a, 'treact-a-sc-add'); scBars(a, false);
        a.draw('treact-a-sc-w0 treact-a-sc-w1 treact-a-sc-w2');
        note(a, 'treact-a-sc-n', 'purple', 'useState, useEffect, onClick, window → client. Reading data, secrets, heavy formatting with no interaction → server.');
      }, wait: 3600 },
      { line: [21, 22, 23], say: 'Client components still render to HTML on the server first. In the browser, React <b>hydrates</b> them: it attaches onClick and state to that HTML.', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-md treact-a-sc-lib treact-a-sc-w1 treact-a-sc-cli treact-a-sc-html treact-a-sc-w2 treact-a-sc-add treact-a-sc-n'); scGlow(a, 'treact-a-sc-html'); scBars(a, false);
        a.draw('treact-a-sc-w0 treact-a-sc-w1 treact-a-sc-w2');
        note(a, 'treact-a-sc-n', 'blue', '“Client” means “also runs in the browser”, not “browser only”. A client component can still show server components passed to it as <b>children</b>.');
      }, wait: 3600 },
      { line: [0, 18], say: 'Compare what this page sends: as all client components, <b>' + SC_ALL + ' KB</b> of JavaScript; with server components, <b>' + SC_CLI + ' KB</b> (gallery + AddToCart).', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-md treact-a-sc-lib treact-a-sc-w1 treact-a-sc-cli treact-a-sc-html treact-a-sc-w2 treact-a-sc-add treact-a-sc-b0 treact-a-sc-b1 treact-a-sc-n'); scGlow(a, ''); scBars(a, true);
        a.draw('treact-a-sc-w0 treact-a-sc-w1 treact-a-sc-w2');
        note(a, 'treact-a-sc-n', 'green', Math.round(100 * (1 - SC_CLI / SC_ALL)) + '% less JavaScript to download, parse and run (example sizes). The biggest wins come on slow phones.');
      }, wait: 3800 },
      { line: [0, 18], say: 'Server by default, client where people click and type.', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-md treact-a-sc-lib treact-a-sc-w1 treact-a-sc-cli treact-a-sc-html treact-a-sc-w2 treact-a-sc-add treact-a-sc-b0 treact-a-sc-b1 treact-a-sc-moral'); scGlow(a, ''); scBars(a, true);
        a.draw('treact-a-sc-w0 treact-a-sc-w1 treact-a-sc-w2');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'memo-profiler': {
      facts: [['Render', 'React calls the component function to get new JSX; the DOM changes only where the output differs'],
        ['memo(Component)', 'Skips a render when every prop is equal to the last one (Object.is)'],
        ['useMemo / useCallback', 'Keep the same value / function between renders until a dependency changes'],
        ['Profiler', 'React DevTools tab that records each commit and how long each component took'],
        ['React Compiler', 'Build-time tool that adds memoisation automatically']],
      pitfalls: ['Wrapping everything in memo without measuring: it adds comparisons and makes the code harder to read.',
        'Passing a new object, array or inline function to a memo component, so the comparison always fails.',
        'Missing values in the dependency list of useMemo or useCallback, which leaves a stale value in place.',
        'Profiling a development build only: it is slower than production. Confirm big wins in a production profile.'],
      uses: ['Long lists, charts and editors that re-render on every keystroke.',
        'Diagnosing a slow screen with the Profiler “why did this render?” setting before changing any code.'],
      interview: [{ q: 'Why does a memo component still re-render?', a: 'Usually because a prop is a new object or function each render, or because it reads a context that changed, or its own state changed. memo compares props only.' },
        { q: 'When would you not use useMemo?', a: 'For cheap calculations and values not passed to memo components. Measure first; the cost of memoising can exceed the saving.' }]
    },
    'reducers': {
      facts: [['Action', 'A plain object describing what happened, e.g. { type: \'added\', id }'],
        ['Reducer', 'A pure function (state, action) → next state'],
        ['dispatch', 'Sends an action; React runs the reducer and re-renders with the result'],
        ['Immutable update', 'Build new objects and arrays with spread, map and filter instead of changing the old ones']],
      pitfalls: ['Mutating state inside the reducer (push, ++), so React sees the same object.',
        'Side effects in the reducer such as fetch or Date.now(); put them in event handlers or effects.',
        'Storing derived values (totals) in state where they can drift out of sync.'],
      uses: ['Carts, multi-step forms and editors where many events change the same state.',
        'Pairing useReducer with context to share state and dispatch across a feature.',
        'Unit-testing business rules by calling the reducer directly with no rendering.'],
      interview: [{ q: 'When do you choose useReducer over useState?', a: 'When the next state depends on the previous one in several ways, when many events update the same state, or when you want the update rules in one testable function.' }]
    },
    'routing': {
      facts: [['Route', 'A path pattern paired with the element to render'],
        ['Nested route', 'A child route that renders inside its parent’s <Outlet />'],
        ['Dynamic segment', ':id in a path; read it with useParams()'],
        ['Link', 'Changes the URL through the History API without a page reload'],
        ['Catch-all', 'A * path that matches anything else, used for 404 pages']],
      pitfalls: ['Using <a href> for in-app links, which reloads the whole app.',
        'Forgetting that params are strings.',
        'Hosting a single-page app without a rewrite to index.html, so deep links return 404 on refresh.',
        'Keeping filter or tab state only in memory, so it is lost on refresh and cannot be shared.'],
      uses: ['Multi-page dashboards, shops and admin tools built as single-page apps.',
        'Shared layouts (sidebar, header) that stay mounted while pages change.'],
      interview: [{ q: 'How does client-side navigation avoid a reload?', a: 'The Link handler cancels the browser’s default navigation, pushes the new URL with the History API, and the router renders the matching routes. Back/Forward fire popstate, which the router also handles.' }]
    },
    'server-components': {
      facts: [['Server Component', 'Runs only on the server (or at build time); can be async and read data directly; sends no JS'],
        ['\'use client\'', 'Marks a file as an entry point into client code; it and its imports ship to the browser'],
        ['RSC payload', 'Serialised description of the rendered tree sent to the browser'],
        ['Hydration', 'React attaching state and event handlers to server-rendered HTML'],
        ['Server Function', 'An async function marked \'use server\' that the client can call']],
      pitfalls: ['Putting \'use client\' at the top of the page, which turns the whole tree into client code.',
        'Passing functions, class instances or other non-serialisable values from server to client components.',
        'Importing server-only code (database, secrets) into a client component.',
        'Using useState or onClick in a Server Component: they need the client.'],
      uses: ['Product, blog and docs pages that are mostly content with a few interactive parts.',
        'Keeping API keys and database access on the server without writing a separate API.'],
      interview: [{ q: 'What is the difference between SSR and Server Components?', a: 'SSR renders components to HTML on the server, but their code still ships and hydrates. Server Components never ship their code: only their output does, and they never hydrate.' }]
    }
  });
})();
