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
    a.text('treact-a-mp-prh', after ? 'Profiler · memo 後' : 'Profiler · memo 前');
    v.forEach(function (ms, i) {
      a.css('treact-a-mp-pr' + i + 'b', 'width', (100 * ms / max).toFixed(1) + '%');
      a.text('treact-a-mp-pr' + i + 'v', ms ? ms.toFixed(1) + ' ms' : '描画なし');
    });
    a.text('treact-a-mp-prt', (after ? MP_TA : MP_TB).toFixed(1) + ' ms');
    tone(a, 'treact-a-mp-prt', after ? 'green' : 'red');
  };
  var mpProps = function (a, ok) {
    a.text('treact-a-mp-pi', ok ? '✓ 同じ配列' : '✗ 新しい配列');
    a.text('treact-a-mp-po', ok ? '✓ 同じ関数' : '✗ 新しい関数');
    tone(a, 'treact-a-mp-pi treact-a-mp-po', ok ? 'green' : 'red');
    a.text('treact-a-mp-pres', ok ? 'props がすべて同じ → <b>描画をスキップ</b>' : 'prop が変わった → <b>再描画</b>');
    tone(a, 'treact-a-mp-props', ok ? 'green' : 'red');
  };

  S.push({
    level: 'adv', id: 'memo-profiler', title: '再レンダー・memo・Profiler', pillar: 'パフォーマンス', file: 'App.jsx', lang: 'javascript',
    tag: 'state が変わると、そのコンポーネントと<b>子コンポーネントすべて</b>が再レンダーされます。<b>Profiler</b> で測り、<b>memo</b> と安定した props で遅い部分をスキップします。',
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
      I('treact-a-mp-lab', 16, 196, 'query = <b id="treact-a-mp-q">""</b> · ×N = 描画回数', { cls: 'label hidden' }) +
      I('treact-a-mp-prof', 426, 20, '<div class="hd" id="treact-a-mp-prh">Profiler</div>' +
        MP_N.map(function (n, i) {
          return '<div class="treact-a-brow"><b class="treact-a-bn">' + n + '</b><span class="treact-a-bar"><i id="treact-a-mp-pr' + i + 'b"></i></span>' +
            '<b class="treact-a-bv" id="treact-a-mp-pr' + i + 'v">–</b></div>';
        }).join('') +
        '<div class="field"><i>コミット時間</i><b class="treact-a-tag" id="treact-a-mp-prt">–</b></div>',
        { w: 354, cls: 'card purple hidden' }) +
      I('treact-a-mp-props', 426, 20, '<div class="hd">memo: 新旧の props を比較</div>' +
        '<div class="field"><i>items</i><b id="treact-a-mp-pi" class="treact-a-tag">–</b></div>' +
        '<div class="field"><i>onSelect</i><b id="treact-a-mp-po" class="treact-a-tag">–</b></div>' +
        '<p class="treact-a-small" id="treact-a-mp-pres">–</p>', { w: 354, cls: 'card red hidden' }) +
      noteBox('treact-a-mp-n', 16, 300, 764) +
      moral('treact-a-mp-moral', 'まず測る。props を安定させれば、memo が遅い部分をスキップできる'),
    steps: [
      { line: [7, 8, 13, 14, 15, 16, 17, 18, 19], say: '<b>App</b> は <b>query</b> という state を持ち、3つの子を描画します。最初の描画では、すべてのコンポーネントが1回ずつ実行されます。', run: function (a) {
        mpPaint(a, MP_BASE); mpState(a, 0);
        note(a, 'treact-a-mp-n', 'blue', '<b>レンダー</b>とは、React がコンポーネント関数を呼んで JSX を受け取ることです。バッジは各コンポーネントが実行された回数です。');
        a.show('treact-a-mp-n');
      }, wait: 3200 },
      { line: [8, 16], say: 'ユーザーが「a」と入力します。<b>setQuery</b> で App が再レンダーされ、既定では props が変わったかどうかに関係なく、その下の<b>子すべて</b>も再レンダーされます。', run: function (a) {
        mpPaint(a, MP_BASE + ' treact-a-mp-n'); mpState(a, 1);
        note(a, 'treact-a-mp-n', 'amber', 'コンポーネントが描画される理由は3つ：<b>自分の state</b> が変わった、<b>親</b>が描画された、読んでいる <b>context</b> が変わった。');
      }, wait: 3400 },
      { line: [15], say: 'Header には何も新しいものが渡っていないのに、再び実行されました。普通はそれで問題ありません。描画は安く、React は<b>出力が変わった</b>所だけ DOM を触ります。', run: function (a) {
        mpPaint(a, MP_BASE + ' treact-a-mp-n'); mpState(a, 2);
        note(a, 'treact-a-mp-n', 'blue', 'レンダー ≠ DOM 更新。React は新旧の JSX を比べ、違う所だけを変えます。ほとんどの再レンダーは 1 ms を大きく下回ります。');
      }, wait: 3400 },
      { line: [2, 3, 4], say: 'だから推測せず、<b>React DevTools Profiler</b> でキー入力を1回記録します。ProductList が <b>' + MP_BEFORE[3] + ' ms</b> を使っています（コミット全体は ' + MP_TB + ' ms）。', run: function (a) {
        mpPaint(a, MP_BASE + ' treact-a-mp-n treact-a-mp-prof'); mpState(a, 3); mpProf(a, false);
        note(a, 'treact-a-mp-n', 'red', '1つのコンポーネントがコミットの ' + Math.round(100 * MP_BEFORE[3] / MP_TB) + '% を占めます。最適化する価値があるのはここだけです。');
      }, wait: 3600 },
      { line: [2, 9, 11], say: 'ProductList を <b>memo</b> で包みます。すべての prop が<b>同じ</b>（Object.is で比較）なら React は描画をスキップします。それでも「b」と打つと描画されます。なぜでしょう？', run: function (a) {
        mpPaint(a, MP_BASE + ' treact-a-mp-n treact-a-mp-props'); mpState(a, 4); mpProps(a, false);
        note(a, 'treact-a-mp-n', 'red', 'App が描画されるたびに<b>新しい配列</b>と<b>新しい関数</b>が作られます。見た目は同じでも <b>[] !== []</b> なので、memo は props が変わったと判断します。');
      }, wait: 3800 },
      { line: [10, 12], say: '<b>useMemo</b> は並べ替えた同じ配列を、<b>useCallback</b> は同じ関数を、描画をまたいで保ちます。これで memo が ProductList を<b>スキップ</b>できます。', run: function (a) {
        mpPaint(a, MP_BASE + ' treact-a-mp-n treact-a-mp-props'); mpState(a, 5); mpProps(a, true);
        note(a, 'treact-a-mp-n', 'green', '「c」と入力：App、Header、SearchBox は描画され、ProductList は ×' + MP_CNT[5][3] + 'のままです。依存配列 <b>[]</b> は「作り直さない」という意味です。');
      }, wait: 3600 },
      { line: [2, 10, 12], say: 'もう一度記録すると、コミットは <b>' + MP_TB + ' ms</b> から <b>' + MP_TA + ' ms</b> に下がり、約 <b>' + MP_CUT + '% 減</b>です。推測ではなく、測った結果です。', run: function (a) {
        mpPaint(a, MP_BASE + ' treact-a-mp-n treact-a-mp-prof'); mpState(a, 6); mpProf(a, true);
        note(a, 'treact-a-mp-n', 'green', 'コミット ' + MP_TB + ' ms → ' + MP_TA + ' ms。Profiler はこのコミットで ProductList を「描画されなかった」と表示します。');
      }, wait: 3600 },
      { line: [15], say: '3つ目のきっかけは context です。テーマが変わると、ThemeContext を読む <b>Header</b> は、memo コンポーネントであっても再レンダーされます。', run: function (a) {
        mpPaint(a, MP_BASE + ' treact-a-mp-n treact-a-mp-ctx treact-a-mp-wc'); mpState(a, 7);
        a.draw('treact-a-mp-wc');
        note(a, 'treact-a-mp-n', 'purple', 'memo が比べるのは <b>props</b> だけです。context を読むコンポーネントは、その値が変わるたびに描画されます。大きな context は分けて、購読する部分を減らしましょう。');
      }, wait: 3800 },
      { line: [0], say: '<b>React Compiler</b> を使えば、このメモ化をビルド時に自動で入れてくれます。いずれにしても、<b>まず計測</b>し、遅い部分を直し、もう一度計測します。', run: function (a) {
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
    level: 'adv', id: 'reducers', title: '複雑な state には useReducer', pillar: '状態', file: 'Cart.jsx', lang: 'javascript',
    tag: 'コンポーネントは「何が起きたか」を表す<b>アクションを dispatch</b> し、1つの純粋な <b>reducer</b> が (state, action) から<b>次の state</b> を作ります。',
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
      I('treact-a-rd-red', 284, 104, '<div class="hd center">cartReducer</div><div class="treact-a-small center">(state, action) → 次の state</div>',
        { w: 210, h: 82, cls: 'card purple hidden' }) +
      I('treact-a-rd-st', 526, 20, '<div class="hd">state</div><div class="treact-a-slots"></div>' +
        '<div class="field"><i>クーポン</i><b id="treact-a-rd-off">0%</b></div>' +
        '<div class="field"><i>合計</i><b class="treact-a-tag green" id="treact-a-rd-tot">$0.00</b></div>', { w: 258, h: 186, cls: 'card green hidden' }) +
      RD_ITEMS.map(function (n, i) {
        return I('treact-a-rd-s' + i, 538, 52 + i * 34, '<b class="treact-a-bn">' + n + '</b><span id="treact-a-rd-s' + i + 'q">×1</span><b id="treact-a-rd-s' + i + 'v">$0.00</b>',
          { w: 234, h: 28, cls: 'treact-a-item hidden' });
      }).join('') +
      I('treact-a-rd-prev', 526, 214, '<div class="hd">前の state（変更なし）</div><div class="treact-a-small">sencha ×1 · matcha ×1 · ' + usd(rdTotal(RD_ST[2])) + '</div>',
        { w: 258, cls: 'card gray hidden' }) +
      noteBox('treact-a-rd-n', 16, 300, 768) +
      moral('treact-a-rd-moral', 'イベントは「何が起きたか」を伝え、1つの純粋な reducer が次の state を決める'),
    steps: [
      { line: [18, 19], say: '<b>useReducer</b> は reducer と初期 state を受け取り、現在の <b>state</b> と <b>dispatch</b> 関数を返します。', run: function (a) {
        rdState(a, 0);
        note(a, 'treact-a-rd-n', 'blue', '初期 state：<b>{ items: [], off: 0 }</b>。カートを変えるルールはすべて、コンポーネントの外の1つの関数にまとまっています。');
      }, wait: 3200 },
      { line: [22, 23], say: 'クリックすると <b>action</b> を渡して <b>dispatch</b> が呼ばれます。action は「何が起きたか」を表すただのオブジェクトで、state の変え方は書きません。', run: function (a) {
        rdState(a, 0, 'treact-a-rd-l0'); tone(a, 'treact-a-rd-l0', 'amber'); a.add('treact-a-rd-l0', 'glow');
        if (!a.instant) a.send('treact-a-rd-l0', 'treact-a-rd-red', 'added');
        note(a, 'treact-a-rd-n', 'amber', '<b>{ type: \'added\', id: \'sencha\', price: 12 }</b>：過去形で書いたイベントです。コンポーネント自身は state に触れません。');
      }, wait: 3400 },
      { line: [0, 1, 2, 3, 4, 5, 6, 7], say: 'React が <b>cartReducer(state, action)</b> を呼びます。sencha はまだカートにないので、sencha ×1 の新しい state を返します：<b>' + usd(rdTotal(RD_ST[1])) + '</b>。', run: function (a) {
        rdState(a, 1);
        note(a, 'treact-a-rd-n', 'green', 'reducer は次の state を<b>返す</b>だけです。React がそれを保存し、新しい値で Cart を再描画します。');
      }, wait: 3400 },
      { line: [6, 7], say: '$18 の matcha を追加：スプレッド <b>[...state.items, …]</b> で新しい品目を末尾に足します。合計 ' + usd(rdTotal(RD_ST[2])) + '。', run: function (a) {
        rdState(a, 2);
        note(a, 'treact-a-rd-n', 'green', '同じアクションの種類で、別の品目です。カートへの変更はすべてこの1つの関数を通るので、読みやすく、テストもしやすくなります。');
      }, wait: 3200 },
      { line: [3, 4, 5], say: 'もう一度 sencha：見つかったので、<b>map</b> が <b>qty + 1</b> のコピーを作ります。sencha ×2、合計 <b>' + usd(rdTotal(RD_ST[3])) + '</b>。', run: function (a) {
        rdState(a, 3);
        note(a, 'treact-a-rd-n', 'green', '<b>{ ...i, qty: i.qty + 1 }</b> は変わった品目だけ新しいオブジェクトにします。変わらない品目（matcha）はそのまま再利用されます。');
      }, wait: 3400 },
      { line: [5, 7], say: '古い state は<b>決して変更しません</b>。React は新しいオブジェクト（prev !== next）を見て再描画します。push で書き換えると参照が同じままになります。', run: function (a) {
        rdState(a, 3, 'treact-a-rd-prev');
        note(a, 'treact-a-rd-n', 'red', '<b>state.items.push(…)</b> や <b>item.qty++</b> は書かないこと。オブジェクトが同じままなので React が更新を飛ばすことがあり、古いスナップショットも黙って変わってしまいます。');
      }, wait: 3800 },
      { line: [9, 10], say: 'matcha を削除：<b>filter</b> がそれを除いた新しい配列を返します。合計 <b>' + usd(rdTotal(RD_ST[4])) + '</b>。', run: function (a) {
        rdState(a, 4);
        note(a, 'treact-a-rd-n', 'green', 'どの case も古い state から新しい state を作って返します。変えるなら <b>map</b>、消すなら <b>filter</b>、足すならスプレッドです。');
      }, wait: 3200 },
      { line: [11, 12, 20, 21], say: '10% クーポンは <b>off</b> を設定するだけです。合計は描画中に計算します： ' + usd(rdTotal(RD_ST[4])) + ' × 0.9 = <b>' + usd(rdTotal(RD_ST[5])) + '</b>。', run: function (a) {
        rdState(a, 5);
        note(a, 'treact-a-rd-n', 'blue', '<b>派生値</b>（小計・合計）は state に入れません。毎回の描画で state から計算すれば、ずれることがありません。');
      }, wait: 3600 },
      { line: [13, 14], say: 'reducer は<b>純粋</b>でなければなりません。同じ state と action なら同じ結果。中で fetch、ランダムな id、タイマーは使いません。', run: function (a) {
        rdState(a, 5);
        note(a, 'treact-a-rd-n', 'purple', '未知のアクションは<b>例外を投げる</b>ので、打ち間違いがすぐ分かります。開発時（Strict Mode）の React は、不純なコードを見つけるため reducer を2回呼ぶことがあります。');
      }, wait: 3600 },
      { line: [0, 19], say: '5つのアクション、1つの関数、何が起きたかがはっきり残ります。', run: function (a) {
        rdState(a, 5, 'treact-a-rd-moral'); a.hide('treact-a-rd-n');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Client-side routing ======================= */
  var RT_R = [['/ (index)', '&lt;Home /&gt;'], ['books', '&lt;BookList /&gt;'], ['books/:id', '&lt;BookPage /&gt;'], ['*', '&lt;NotFound /&gt;']];
  /* per step: path, matched route, page name, docs loaded, data requests */
  var RT = [['/', 0, 'Home', 1, 0], ['/', 0, 'Home', 1, 0], ['/books', 1, 'BookList', 1, 0], ['/books', 1, 'BookList', 1, 0],
    ['/books/42', 2, 'BookPage', 1, 0], ['/books/42', 2, 'BookPage', 1, 1], ['/books', 1, 'BookList', 1, 1], ['/boks', 3, 'NotFound', 1, 1], ['/boks', 3, 'NotFound', 1, 1]];
  var RT_SUB = ['/ のインデックスルート', '/ のインデックスルート', 'path: books', 'path: books', 'params = { id: "42" }', 'Book 42 · /api/books/42 のデータ',
    'path: books', 'path: * が残りをすべて受ける', 'path: * が残りをすべて受ける'];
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
    level: 'adv', id: 'routing', title: 'クライアントサイドルーティング', pillar: 'ナビゲーション', file: 'router.jsx', lang: 'javascript',
    tag: 'ルーターは <b>URL</b> をコンポーネントのツリーに対応づけます。Link は<b>ページを再読み込みせずに</b> URL を変え、ネストしたルートは <b>&lt;Outlet /&gt;</b> の中に描画されます。',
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
      I('treact-a-rt-rl', 16, 62, 'ルート · <b>&lt;Layout /&gt;</b> の子', { cls: 'label hidden' }) +
      RT_R.map(function (r, k) {
        return I('treact-a-rt-r' + k, 16, 86 + k * 40, '<b class="treact-a-rp">' + r[0] + '</b><span class="treact-a-re">' + r[1] + '</span>',
          { w: 318, h: 34, cls: 'treact-a-item gray hidden' });
      }).join('') +
      I('treact-a-rt-cnt', 16, 252, 'ページ読み込み <b id="treact-a-rt-doc">1</b> · データ要求 <b id="treact-a-rt-req">0</b>', { cls: 'label hidden' }) +
      I('treact-a-rt-lay', 356, 62, '<span class="region-l">&lt;Layout /&gt;</span>', { w: 428, h: 222, cls: 'region blue hidden' }) +
      I('treact-a-rt-nav', 372, 94, '&lt;Nav /&gt; · <u>Books</u>', { cls: 'chip blue hidden' }) +
      I('treact-a-rt-mnt', 604, 94, 'マウントは1回', { w: 164, cls: 'chip gray hidden' }) +
      I('treact-a-rt-out', 372, 140, '<div class="hd">&lt;Outlet /&gt; の中身</div><div class="treact-a-page" id="treact-a-rt-page">Home</div>' +
        '<div class="treact-a-small" id="treact-a-rt-sub">–</div>', { w: 396, h: 128, cls: 'card green hidden' }) +
      noteBox('treact-a-rt-n', 16, 300, 768) +
      moral('treact-a-rt-moral', 'URL は state。ルーターがそれをコンポーネントのツリーに変える'),
    steps: [
      { line: [2, 3, 4], say: 'ブラウザが <b>/</b> を開きます。ルーターはルート一覧をたどり、「/」は <b>Layout</b> に一致し、その <b>index</b> の子（Home）がページを埋めます。', run: function (a) {
        rtState(a, 0);
        note(a, 'treact-a-rt-n', 'blue', 'ルート一覧はただのデータです。各ルートは <b>path</b> と <b>element</b> の組で、子は親の path の下にネストします。');
      }, wait: 3400 },
      { line: [11, 12], say: 'Layout は全ページ共通の部分（Nav）と <b>&lt;Outlet /&gt;</b> を描画します。Outlet は一致した子ルートが表示される枠です。', run: function (a) {
        rtState(a, 1); a.add('treact-a-rt-lay', 'glow');
        note(a, 'treact-a-rt-n', 'blue', 'ネストしたルート = ネストしたレイアウト。ショップなら、専用サイドバーの Layout と別の Outlet を持つアカウント画面を足せます。');
      }, wait: 3400 },
      { line: [15, 16], say: '<b>Books</b> をクリック。<b>Link</b> は通常のページ読み込みを止め、History API で URL を更新し、<b>BookList</b> を描画します。ページ読み込みは 1 のままです。', run: function (a) {
        rtState(a, 2);
        if (!a.instant) a.send('treact-a-rt-nav', 'treact-a-rt-url', '/books');
        note(a, 'treact-a-rt-n', 'green', '新しい HTML 文書も、白い画面のちらつきもありません。普通の <b>&lt;a href&gt;</b> だとアプリ全体を読み込み直し、state が消えます。');
      }, wait: 3600 },
      { line: [3, 5, 12], say: '変わったのは <b>Outlet</b> の中身だけです。Layout と Nav は<b>マウントされたまま</b>なので、その state（開いたメニュー、検索欄）は画面遷移後も残ります。', run: function (a) {
        rtState(a, 3); a.add('treact-a-rt-mnt', 'glow');
        note(a, 'treact-a-rt-n', 'green', 'React は新旧のツリーを比べます。Layout は同じで子だけが違うので、一致する部分は残し、ページだけを入れ替えます。');
      }, wait: 3400 },
      { line: [6], say: '本を開く：<b>/books/42</b> は <b>books/:id</b> に一致します。<b>:id</b> は動的なセグメントなので、ルーターは <b>params = { id: "42" }</b> を取り出します。', run: function (a) {
        rtState(a, 4);
        note(a, 'treact-a-rt-n', 'purple', '1つのルートで全部の本を扱えます。params は常に<b>文字列</b>です。数値が必要なら「42」を自分で変換します。');
      }, wait: 3400 },
      { line: [19, 20, 21, 22], say: '<b>useParams()</b> が id を読み、ページは本 42 の<b>データだけ</b>（JSON）を取得します。ページ全体ではありません。', run: function (a) {
        rtState(a, 5);
        note(a, 'treact-a-rt-n', 'green', 'ルーターは描画の前にルートのデータを読み込むこともできます（<b>loader</b>）。こうすると、半分空の画面が出ません。');
      }, wait: 3400 },
      { line: [2, 5], say: 'ブラウザの<b>戻る</b>ボタンを押します。ルーターは履歴の変化を受け取り、もう一度 <b>/books</b> に一致させて BookList を描画します。ページ読み込みは 1 回のままです。', run: function (a) {
        rtState(a, 6);
        note(a, 'treact-a-rt-n', 'blue', 'URL が state を持つので、戻る・進む・ブックマーク・共有リンクがすべて動きます。絞り込みやタブも URL に入れましょう。');
      }, wait: 3400 },
      { line: [7], say: '<b>/boks</b> のような打ち間違いはどのルートにも一致しないので、キャッチオールの <b>*</b> ルートが同じ Layout の中に <b>NotFound</b> を描画します。', run: function (a) {
        rtState(a, 7);
        note(a, 'treact-a-rt-n', 'red', 'キャッチオールは必ず用意します。また /books/42 のようなディープリンクにはサーバーも <b>index.html</b> を返す必要があります。そうしないと再読み込みで 404 になります。');
      }, wait: 3400 },
      { line: [25], say: 'URL を照合し、ネストしたツリーを描画し、Link で URL を変える。再読み込みはしない。', run: function (a) {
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
    level: 'adv', id: 'server-components', title: 'Server Components と Client Components', pillar: 'アーキテクチャ', file: 'page.jsx', lang: 'javascript',
    tag: '<b>Server Components</b> はサーバーだけで動き、<b>JavaScript を送りません</b>。<b>\'use client\'</b> は、ブラウザで動く必要がある操作可能な部分に印を付けます。',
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
      I('treact-a-sc-srv', 16, 12, '<span class="region-l">サーバー</span>', { w: 364, h: 242, cls: 'region hidden' }) +
      I('treact-a-sc-cli', 420, 12, '<span class="region-l">ブラウザ</span>', { w: 364, h: 242, cls: 'region hidden' }) +
      I('treact-a-sc-db', 36, 40, 'db · products', { cls: 'chip gray hidden' }) +
      I('treact-a-sc-page', 36, 100, '<div class="hd">ProductPage</div><div class="treact-a-small">async · データベースを await</div>', { w: 210, cls: 'card blue hidden' }) +
      I('treact-a-sc-md', 36, 188, '<div class="hd">Markdown</div><div class="treact-a-small">テキストを HTML に変換</div>', { w: 210, cls: 'card blue hidden' }) +
      I('treact-a-sc-lib', 258, 200, 'lib ' + SC_P[0][1] + ' KB', { w: 108, cls: 'chip amber hidden' }) +
      I('treact-a-sc-html', 436, 34, '<div class="hd">HTML + RSC payload</div><div class="treact-a-small">完成した出力。コンポーネントのコードは含まない</div>', { w: 332, cls: 'card green hidden' }) +
      I('treact-a-sc-add', 436, 98, '<div class="hd">AddToCart · \'use client\'</div><div class="treact-a-small">送るコード： ' + SC_P[4][1] + ' KB · ハイドレーション</div>', { w: 332, cls: 'card purple hidden' }) +
      I('treact-a-sc-props', 436, 166, '<div class="treact-a-prow green"><b>id: "p-7"</b><i>✓ 文字列</i></div><div class="treact-a-prow green"><b>price: 24</b><i>✓ 数値</i></div>' +
        '<div class="treact-a-prow red"><b>onAdd: () =&gt; …</b><i>✗ 関数</i></div>', { w: 332, cls: 'treact-a-props hidden' }) +
      I('treact-a-sc-b0', 16, 262, '<b class="treact-a-bn">すべてクライアント</b><span class="treact-a-bar"><i id="treact-a-sc-b0b"></i></span><b class="treact-a-bv">' + SC_ALL + ' KB</b>',
        { w: 768, h: 28, cls: 'treact-a-brow red hidden' }) +
      I('treact-a-sc-b1', 16, 294, '<b class="treact-a-bn">サーバー + クライアント</b><span class="treact-a-bar"><i id="treact-a-sc-b1b"></i></span><b class="treact-a-bv">' + SC_CLI + ' KB</b>',
        { w: 768, h: 28, cls: 'treact-a-brow green hidden' }) +
      noteBox('treact-a-sc-n', 16, 330, 768) +
      moral('treact-a-sc-moral', 'データと重いコードはサーバーに。操作する末端だけを Client Component に'),
    steps: [
      { line: [0, 5, 6, 7], say: 'Next.js の App Router では、コンポーネントは既定で <b>Server Components</b> です。ProductPage は <b>async</b> で、データベースを直接読みます。', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-n'); scGlow(a, 'treact-a-sc-page'); scBars(a, false); a.draw('treact-a-sc-w0');
        note(a, 'treact-a-sc-n', 'blue', 'API エンドポイントへの fetch も、読み込み中のスピナーも不要です。クエリはサーバーで動き、DB のパスワードのような秘密はブラウザに届きません。');
      }, wait: 3600 },
      { line: [2, 11], say: '<b>Markdown</b> もサーバーで描画されます。その ' + SC_P[0][1] + ' KB のライブラリ（例のサイズ）はサーバーで動き、ブラウザには<b>送られません</b>。', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-md treact-a-sc-lib treact-a-sc-w1 treact-a-sc-n'); scGlow(a, 'treact-a-sc-md'); scBars(a, false); a.draw('treact-a-sc-w0 treact-a-sc-w1');
        note(a, 'treact-a-sc-n', 'blue', 'Server Component はクライアントのバンドルを <b>0</b> KB しか増やしません。届くのは結果だけです。');
      }, wait: 3400 },
      { line: [8, 9, 10, 11, 12, 13, 14], say: 'サーバーは<b>結果</b>を送ります。最初の表示用の HTML と、ツリーを表す <b>RSC payload</b> です。コンポーネントのコードは付きません。', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-md treact-a-sc-lib treact-a-sc-w1 treact-a-sc-cli treact-a-sc-html treact-a-sc-w2 treact-a-sc-n'); scGlow(a, 'treact-a-sc-html'); scBars(a, false);
        a.draw('treact-a-sc-w0 treact-a-sc-w1 treact-a-sc-w2');
        note(a, 'treact-a-sc-n', 'green', 'payload はシリアライズされた出力です。要素・テキスト・props に、Client Component の場所を示す目印が入っています。');
      }, wait: 3600 },
      { line: [3, 12, 17, 18], say: 'ファイル先頭の <b>\'use client\'</b> は境界を示します。AddToCart とそれが import するものすべてが、ブラウザに送られる JavaScript になります。', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-md treact-a-sc-lib treact-a-sc-w1 treact-a-sc-cli treact-a-sc-html treact-a-sc-w2 treact-a-sc-add treact-a-sc-n'); scGlow(a, 'treact-a-sc-add'); scBars(a, false);
        a.draw('treact-a-sc-w0 treact-a-sc-w1 treact-a-sc-w2');
        note(a, 'treact-a-sc-n', 'purple', 'このディレクティブはコンポーネント1つではなく、クライアントコードへの<b>入口</b>を示します。ツリーのできるだけ下に置きましょう。');
      }, wait: 3600 },
      { line: [12, 21], say: '境界を越える props は<b>シリアライズ可能</b>でなければなりません。文字列・数値・普通のオブジェクトや配列は通りますが、普通の<b>関数</b>は通りません。', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-md treact-a-sc-lib treact-a-sc-w1 treact-a-sc-cli treact-a-sc-html treact-a-sc-w2 treact-a-sc-add treact-a-sc-props treact-a-sc-n'); scGlow(a, 'treact-a-sc-add'); scBars(a, false);
        a.draw('treact-a-sc-w0 treact-a-sc-w1 treact-a-sc-w2');
        note(a, 'treact-a-sc-n', 'red', 'サーバーとブラウザは別のマシンなので、クロージャは運べません。例外は \'use server\' を付けた <b>Server Function</b> です。');
      }, wait: 3800 },
      { line: [22, 23], say: 'クライアントが必要なのは？ <b>state</b>、<b>effect</b>、onClick のような<b>イベントハンドラ</b>、localStorage などのブラウザ API です。AddToCart はそのうち2つを使います。', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-md treact-a-sc-lib treact-a-sc-w1 treact-a-sc-cli treact-a-sc-html treact-a-sc-w2 treact-a-sc-add treact-a-sc-n'); scGlow(a, 'treact-a-sc-add'); scBars(a, false);
        a.draw('treact-a-sc-w0 treact-a-sc-w1 treact-a-sc-w2');
        note(a, 'treact-a-sc-n', 'purple', 'useState、useEffect、onClick、window → クライアント。データの読み取り、秘密情報、操作のない重い整形 → サーバー。');
      }, wait: 3600 },
      { line: [21, 22, 23], say: 'Client Component も、まずサーバーで HTML に描画されます。ブラウザでは React がそれを<b>ハイドレーション</b>し、その HTML に onClick と state を結び付けます。', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-md treact-a-sc-lib treact-a-sc-w1 treact-a-sc-cli treact-a-sc-html treact-a-sc-w2 treact-a-sc-add treact-a-sc-n'); scGlow(a, 'treact-a-sc-html'); scBars(a, false);
        a.draw('treact-a-sc-w0 treact-a-sc-w1 treact-a-sc-w2');
        note(a, 'treact-a-sc-n', 'blue', '「Client」は「ブラウザだけ」ではなく「ブラウザでも動く」という意味です。Client Component も、<b>children</b> として渡された Server Component を表示できます。');
      }, wait: 3600 },
      { line: [0, 18], say: 'このページが送る量を比べます。すべて Client Component なら <b>' + SC_ALL + ' KB</b> の JavaScript、Server Components を使えば <b>' + SC_CLI + ' KB</b>（gallery + AddToCart）です。', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-md treact-a-sc-lib treact-a-sc-w1 treact-a-sc-cli treact-a-sc-html treact-a-sc-w2 treact-a-sc-add treact-a-sc-b0 treact-a-sc-b1 treact-a-sc-n'); scGlow(a, ''); scBars(a, true);
        a.draw('treact-a-sc-w0 treact-a-sc-w1 treact-a-sc-w2');
        note(a, 'treact-a-sc-n', 'green', Math.round(100 * (1 - SC_CLI / SC_ALL)) + '% 少ない JavaScript で、ダウンロード・解析・実行が済みます（例のサイズ）。効果が最も大きいのは遅いスマートフォンです。');
      }, wait: 3800 },
      { line: [0, 18], say: '基本はサーバー。クリックや入力をする所だけクライアント。', run: function (a) {
        scPaint(a, SC_SRV + ' treact-a-sc-md treact-a-sc-lib treact-a-sc-w1 treact-a-sc-cli treact-a-sc-html treact-a-sc-w2 treact-a-sc-add treact-a-sc-b0 treact-a-sc-b1 treact-a-sc-moral'); scGlow(a, ''); scBars(a, true);
        a.draw('treact-a-sc-w0 treact-a-sc-w1 treact-a-sc-w2');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'memo-profiler': {
      facts: [['レンダー', 'React がコンポーネント関数を呼んで新しい JSX を得ること。DOM は出力が違う所だけ変わる'],
        ['memo(Component)', 'すべての prop が前回と等しい（Object.is）とき描画をスキップする'],
        ['useMemo / useCallback', '依存値が変わるまで、描画をまたいで同じ値／関数を保つ'],
        ['Profiler', '各コミットと、各コンポーネントにかかった時間を記録する React DevTools のタブ'],
        ['React Compiler', 'メモ化を自動で加えるビルド時のツール']],
      pitfalls: ['測らずに何でも memo で包むこと。比較の手間が増え、コードも読みにくくなる。',
        'memo コンポーネントに新しいオブジェクト・配列・インライン関数を渡し、比較が毎回失敗すること。',
        'useMemo や useCallback の依存配列に値が抜けていて、古い値が残ること。',
        '開発ビルドだけで計測すること。本番より遅いので、大きな改善は本番用の計測で確かめる。'],
      uses: ['キー入力のたびに再レンダーされる長いリスト、グラフ、エディタ。',
        'コードを変える前に、Profiler の「なぜ描画されたか」設定で遅い画面を診断する。'],
      interview: [{ q: 'memo コンポーネントがそれでも再レンダーされるのはなぜ？', a: 'たいていは、prop が描画のたびに新しいオブジェクトや関数になっているか、読んでいる context が変わったか、自分の state が変わったためです。memo が比べるのは props だけです。' },
        { q: 'useMemo を使わないのはどんなとき？', a: '安い計算や、memo コンポーネントに渡さない値の場合です。まず測ること。メモ化のコストが節約分を上回ることもあります。' }]
    },
    'reducers': {
      facts: [['アクション', '何が起きたかを表すただのオブジェクト。例：{ type: \'added\', id }'],
        ['reducer', '純粋関数 (state, action) → 次の state'],
        ['dispatch', 'アクションを送る。React が reducer を実行し、結果で再描画する'],
        ['イミュータブルな更新', '古いものを変えず、スプレッド・map・filter で新しいオブジェクトや配列を作る']],
      pitfalls: ['reducer の中で state を書き換え（push、++）、React に同じオブジェクトが渡ること。',
        'reducer の中の fetch や Date.now() などの副作用。イベントハンドラか effect に置く。',
        '派生値（合計）を state に保存して、ずれが生じること。'],
      uses: ['多くのイベントが同じ state を変えるカート、複数ステップのフォーム、エディタ。',
        'useReducer を context と組み合わせ、機能全体で state と dispatch を共有する。',
        '描画せずに reducer を直接呼んで、業務ルールを単体テストする。'],
      interview: [{ q: 'useState ではなく useReducer を選ぶのはいつ？', a: '次の state が前の state にいろいろな形で依存するとき、多くのイベントが同じ state を更新するとき、更新ルールをテストしやすい1つの関数にまとめたいときです。' }]
    },
    'routing': {
      facts: [['ルート', 'パスのパターンと、描画する要素の組'],
        ['ネストしたルート', '親の <Outlet /> の中に描画される子ルート'],
        ['動的セグメント', 'パス中の :id。useParams() で読む'],
        ['Link', 'ページを再読み込みせず、History API で URL を変える'],
        ['キャッチオール', 'ほかのすべてに一致する * のパス。404 ページに使う']],
      pitfalls: ['アプリ内リンクに <a href> を使い、アプリ全体を再読み込みしてしまうこと。',
        'params が文字列であることを忘れること。',
        'index.html への書き換え設定なしで SPA を公開し、ディープリンクの再読み込みで 404 になること。',
        '絞り込みやタブの状態をメモリだけに持ち、再読み込みで消え、共有もできないこと。'],
      uses: ['SPA として作る複数ページのダッシュボード、ショップ、管理ツール。',
        'ページが変わってもマウントされたままの共通レイアウト（サイドバー、ヘッダー）。'],
      interview: [{ q: 'クライアントサイドの画面遷移はどうやって再読み込みを避けている？', a: 'Link のハンドラがブラウザ既定の遷移を取り消し、History API で新しい URL を積み、ルーターが一致するルートを描画します。戻る／進むでは popstate が発生し、これもルーターが処理します。' }]
    },
    'server-components': {
      facts: [['Server Component', 'サーバー（またはビルド時）だけで動く。async にでき、データを直接読める。JS は送らない'],
        ['\'use client\'', 'ファイルをクライアントコードへの入口として示す。そのファイルと import 先がブラウザに送られる'],
        ['RSC payload', 'ブラウザに送られる、描画済みツリーのシリアライズされた記述'],
        ['ハイドレーション', 'サーバーで描画された HTML に、React が state とイベントハンドラを結び付けること'],
        ['Server Function', '\'use server\' を付けた async 関数。クライアントから呼べる']],
      pitfalls: ['ページの先頭に \'use client\' を置き、ツリー全体をクライアントコードにしてしまうこと。',
        '関数やクラスのインスタンスなど、シリアライズできない値を Server から Client Component へ渡すこと。',
        'サーバー専用のコード（データベース、秘密情報）を Client Component に import すること。',
        'Server Component で useState や onClick を使うこと。これらはクライアントが必要。'],
      uses: ['中身はほぼコンテンツで、操作部分が少しだけある商品・ブログ・ドキュメントのページ。',
        '別の API を書かずに、API キーやデータベースアクセスをサーバーに置いておく。'],
      interview: [{ q: 'SSR と Server Components の違いは？', a: 'SSR はサーバーでコンポーネントを HTML にしますが、コードはブラウザにも送られてハイドレーションされます。Server Components はコードを送らず、出力だけが届き、ハイドレーションもされません。' }]
    }
  });
})();
