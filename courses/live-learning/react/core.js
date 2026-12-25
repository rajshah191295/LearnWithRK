/* React track: Foundations lessons (level 'core'): components & JSX, props, state & events with useState,
 * rendering lists with keys.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (each lesson has a draw() that sets every item from one state
 * object), so jumping lands on the same picture as playback. Every class and id starts with treact-c-
 * (CSS: core.css). All people, shops and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'treact-c-note gray hidden' }); };
  var paint = function (a, all, on) {
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var wires = function (a, all, on) {
    all.forEach(function (id) { if (on.indexOf(id) < 0) a.rm(id, 'drawn'); else a.add(id, 'drawn'); });
  };
  var fld = function (label, id) { return '<div class="field"><i>' + label + '</i><b id="' + id + '">–</b></div>'; };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var note = function (a, on, id, n) {
    if (!n) return;
    on.push(id); tone(a, id, n[0]); a.text(id + 't', n[1]);
  };
  var S = [];

  /* ======================= 1. Components & JSX ======================= */
  var JX_USER = { first: 'Aiko', cart: 3 };
  var JX_KIDS = ['Header', 'Greeting', 'Footer'];
  var JX_CALLS = 1 + JX_KIDS.length;
  if (JX_CALLS !== 4 || JX_USER.cart !== 3 || JX_KIDS[1] !== 'Greeting') throw new Error('components-jsx: data');
  var JX_KW = ['treact-c-jx-w0', 'treact-c-jx-w1', 'treact-c-jx-t0', 'treact-c-jx-t1', 'treact-c-jx-t2'];
  var JX_NODES = ['treact-c-jx-app', 'treact-c-jx-k0', 'treact-c-jx-k1', 'treact-c-jx-k2'];
  var JX_ALL = ['treact-c-jx-fn', 'treact-c-jx-el', 'treact-c-jx-scr', 'treact-c-jx-tl', 'treact-c-jx-n', 'treact-c-jx-moral'].concat(JX_NODES);
  /* o: el (bool), kids ('' | 'Hi, {user.first}!' | 'Hi, Aiko!'), scr, tree (0 none, 1 shown, 2 called), hot (field id), note, moral */
  var jxDraw = function (a, o) {
    var on = ['treact-c-jx-fn'], w = [];
    if (o.el) { on.push('treact-c-jx-el'); w.push('treact-c-jx-w0'); }
    if (o.scr) { on.push('treact-c-jx-scr'); w.push('treact-c-jx-w1'); }
    if (o.tree) { on = on.concat(JX_NODES, ['treact-c-jx-tl']); w.push('treact-c-jx-t0', 'treact-c-jx-t1', 'treact-c-jx-t2'); }
    tone(a, JX_NODES, o.tree === 2 ? 'green' : 'gray');
    tone(a, 'treact-c-jx-k1', o.tree === 2 ? 'green' : 'blue');
    a.text('treact-c-jx-tlt', o.tree === 2 ? 'components called: <b>' + JX_CALLS + '</b> · HTML tags left: main, h1, p …' : 'your components (Capital) and HTML tags (lowercase)');
    a.text('treact-c-jx-ch', o.kids || '–');
    a.text('treact-c-jx-root', o.frag ? '&lt;&gt; Fragment' : 'h1');
    ['treact-c-jx-cn', 'treact-c-jx-ch', 'treact-c-jx-root'].forEach(function (id) { tone(a, id, id === o.hot ? 'amber' : ''); });
    tone(a, 'treact-c-jx-fn', o.fnTone || 'blue');
    note(a, on, 'treact-c-jx-n', o.note);
    if (o.moral) on.push('treact-c-jx-moral');
    wires(a, JX_KW, w);
    paint(a, JX_ALL, on);
  };

  S.push({
    level: 'core', id: 'components-jsx', title: 'Components & JSX', pillar: 'Components', file: 'App.jsx',
    tag: 'A React <b>component</b> is a JavaScript function that returns <b>JSX</b>. JSX becomes plain element objects, and React turns the tree of elements into the real page.',
    code: [
      '// App.jsx: a component is a function that returns JSX',
      "const user = { first: 'Aiko', cart: 3 };",
      '',
      'function Greeting() {',
      '  return (',
      '    <>',
      '      <h1 className="title">Hi, {user.first}!</h1>',
      '      <p>Cart: {user.cart} items</p>',
      '    </>',
      '  );',
      '}',
      '',
      '// the build step turns each tag into a call, roughly:',
      "// jsx('h1', { className: 'title', children: [...] })",
      '',
      'function App() {',
      '  return (',
      '    <main>',
      '      <Header />',
      '      <Greeting />',
      '      <Footer />',
      '    </main>',
      '  );',
      '}'
    ].join('\n'),
    html: svg(
      wire('treact-c-jx-w0', 'M 262 78 L 290 78') +
      wire('treact-c-jx-w1', 'M 532 78 L 560 78') +
      wire('treact-c-jx-t0', 'M 400 238 L 180 266', { marker: 'none' }) +
      wire('treact-c-jx-t1', 'M 400 238 L 400 266', { marker: 'none' }) +
      wire('treact-c-jx-t2', 'M 400 238 L 620 266', { marker: 'none' })) +
      I('treact-c-jx-fn', 20, 16, '<div class="hd">Greeting()</div><div class="treact-c-sm">a plain JavaScript function</div>' +
        '<div class="field"><i>name</i><b>Capital G</b></div><div class="field"><i>returns</i><b>JSX</b></div>', { w: 240, cls: 'card blue hidden' }) +
      I('treact-c-jx-el', 292, 16, '<div class="hd">React element</div><div class="field"><i>type</i><b id="treact-c-jx-root">h1</b></div>' +
        '<div class="field"><i>className</i><b id="treact-c-jx-cn">"title"</b></div><div class="field"><i>children</i><b id="treact-c-jx-ch">–</b></div>',
        { w: 238, cls: 'card purple hidden' }) +
      I('treact-c-jx-scr', 562, 16, '<div class="hd">screen</div><div class="treact-c-h1">Hi, ' + JX_USER.first + '!</div>' +
        '<div class="treact-c-p">Cart: ' + JX_USER.cart + ' items</div>', { w: 218, cls: 'card green hidden' }) +
      I('treact-c-jx-tl', 20, 200, '<span id="treact-c-jx-tlt">–</span>', { w: 260, cls: 'treact-c-cap hidden' }) +
      I('treact-c-jx-app', 340, 204, 'App', { w: 120, h: 34, cls: 'treact-c-node gray hidden' }) +
      JX_KIDS.map(function (k, i) {
        return I('treact-c-jx-k' + i, 120 + i * 220, 266, k, { w: 120, h: 34, cls: 'treact-c-node gray hidden' });
      }).join('') +
      noteBox('treact-c-jx-n', 20, 322, 760) +
      moral('treact-c-jx-moral', 398, 'A component is a function: JSX in, elements out, DOM on screen'),
    steps: [
      { line: [3, 4, 9, 10], say: 'A <b>component</b> is just a JavaScript function. Its name starts with a <b>capital letter</b>, and it returns a description of the UI.', run: function (a) {
        jxDraw(a, { note: ['blue', 'No class, no template file: <code>function Greeting() { return … }</code> is a complete component.'] });
      }, wait: 3200 },
      { line: [6, 12, 13], say: 'That description is <b>JSX</b>: HTML-like tags inside JavaScript. The build step turns every tag into a function call that creates a plain <b>React element</b> object.', run: function (a) {
        jxDraw(a, { el: true, kids: 'Hi, {user.first}!', hot: 'treact-c-jx-root',
          note: ['purple', 'An element is just data: <code>{ type: \'h1\', props: { … } }</code>. Creating one does not touch the page.'] });
      }, wait: 3600 },
      { line: [1, 6, 7], say: 'Curly braces <b>{ }</b> open a window to JavaScript: any expression goes in, and its value comes out. <code>{user.first}</code> becomes <b>' + JX_USER.first + '</b> on the page.', run: function (a) {
        jxDraw(a, { el: true, kids: 'Hi, ' + JX_USER.first + '!', hot: 'treact-c-jx-ch',
          note: ['amber', 'Expressions only: <code>{user.cart * 2}</code> or <code>{ok ? \'yes\' : \'no\'}</code> work; an <code>if</code> statement does not.'] });
        a.flash('treact-c-jx-ch');
      }, wait: 3400 },
      { line: [6], say: 'Attributes use <b>JavaScript names</b> in camelCase: <code>className</code> instead of class, <code>onClick</code>, <code>htmlFor</code>.', run: function (a) {
        jxDraw(a, { el: true, kids: 'Hi, ' + JX_USER.first + '!', hot: 'treact-c-jx-cn',
          note: ['blue', '<code>class</code> and <code>for</code> are reserved words in JavaScript, so JSX uses <code>className</code> and <code>htmlFor</code>.'] });
        a.flash('treact-c-jx-cn');
      }, wait: 3200 },
      { line: [5, 8], say: 'A component returns <b>one</b> root. The empty tag <code>&lt;&gt;…&lt;/&gt;</code> is a <b>Fragment</b>: it groups the h1 and the p without adding an extra div to the page.', run: function (a) {
        jxDraw(a, { el: true, frag: true, kids: 'h1 + p', hot: 'treact-c-jx-root',
          note: ['amber', 'Two tags side by side would be two return values. Wrap them in a Fragment (or a real element).'] });
        a.flash('treact-c-jx-root');
      }, wait: 3400 },
      { line: [4, 5, 6, 7, 8, 9], say: 'React turns the elements into real <b>DOM</b> nodes, and the browser paints them: <b>Hi, ' + JX_USER.first + '!</b> and <b>Cart: ' + JX_USER.cart + ' items</b>.', run: function (a) {
        jxDraw(a, { el: true, frag: true, kids: 'h1 + p', scr: true,
          note: ['green', 'You describe <b>what</b> the page should look like. React works out <b>how</b> to change the DOM.'] });
        a.flash('treact-c-jx-scr');
      }, wait: 3200 },
      { line: [15, 16, 17, 18, 19, 20, 21, 22, 23], say: 'Components <b>compose</b>. App uses Header, Greeting and Footer like tags. A capital letter means “my component”; lowercase like <code>main</code> means an HTML tag.', run: function (a) {
        jxDraw(a, { el: true, frag: true, kids: 'h1 + p', scr: true, tree: 1,
          note: ['blue', 'Write <code>&lt;greeting /&gt;</code> in lowercase and React looks for an HTML tag called greeting: nothing useful appears.'] });
      }, wait: 3600 },
      { line: [18, 19, 20], say: 'To render App, React calls App, then calls every component it returned, until only HTML tags are left: <b>' + JX_CALLS + ' function calls</b> build this tree.', run: function (a) {
        jxDraw(a, { el: true, frag: true, kids: 'h1 + p', scr: true, tree: 2,
          note: ['green', 'You never call <code>Greeting()</code> yourself. You write <code>&lt;Greeting /&gt;</code> and React decides when to call it.'] });
        a.flash('treact-c-jx-k1');
      }, wait: 3600 },
      { line: [3, 15], say: 'Functions return JSX, JSX becomes elements, and React turns the element tree into the page.', run: function (a) {
        jxDraw(a, { el: true, frag: true, kids: 'h1 + p', scr: true, tree: 2, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Props ======================= */
  /* name, price (yen), onSale */
  var PR_P = [['Matcha Tea', 1200, false], ['Yuzu Soda', 300, true], ['Rice Crackers', 450, false]];
  var PR_OFF = 0.8;
  var PR_SHOWN = PR_P.map(function (p) { return p[2] ? Math.round(p[1] * PR_OFF) : p[1]; });
  if (PR_SHOWN.join() !== '1200,240,450' || PR_P.filter(function (p) { return p[2]; }).length !== 1) throw new Error('props: data');
  var PR_C = ['treact-c-pr-c0', 'treact-c-pr-c1', 'treact-c-pr-c2'];
  var PR_W = ['treact-c-pr-w0', 'treact-c-pr-w1', 'treact-c-pr-w2'];
  var PR_ALL = ['treact-c-pr-shop', 'treact-c-pr-bad', 'treact-c-pr-n', 'treact-c-pr-moral'].concat(PR_C);
  /* o: n (cards filled 0..3), sale (bool, shows badge/price), def (bool), bad, kids (bool), flow (bool), note, moral */
  var prDraw = function (a, o) {
    var on = ['treact-c-pr-shop'];
    PR_P.forEach(function (p, i) {
      var id = PR_C[i];
      on.push(id);
      var f = i < o.n;
      a.text(id + 'n', f ? "'" + p[0] + "'" : '–');
      a.text(id + 'p', f ? String(p[1]) : '–');
      a.text(id + 's', !f ? '–' : p[2] ? 'true' : (o.def ? 'false <small>default</small>' : 'undefined'));
      a.text(id + 'v', !f ? '…' : '¥' + comma(o.sale ? PR_SHOWN[i] : p[1]) + (o.sale && p[2] ? ' <span class="treact-c-sale">SALE</span>' : ''));
      tone(a, id, !f ? 'gray' : (o.bad && i === 0) ? 'red' : (o.sale && p[2]) ? 'amber' : 'blue');
      if (o.kids) a.add(id, 'treact-c-wrap'); else a.rm(id, 'treact-c-wrap');
    });
    if (o.bad) on.push('treact-c-pr-bad');
    note(a, on, 'treact-c-pr-n', o.note);
    if (o.moral) on.push('treact-c-pr-moral');
    wires(a, PR_W, PR_W.slice(0, o.n));
    PR_W.forEach(function (id) { if (o.flow) a.add(id, 'treact-c-down'); else a.rm(id, 'treact-c-down'); });
    paint(a, PR_ALL, on);
  };
  var prCard = function (i) {
    var id = PR_C[i];
    return I(id, 20 + i * 260, 112, '<div class="hd">ProductCard</div>' + fld('name', id + 'n') + fld('price', id + 'p') + fld('onSale', id + 's') +
      '<div class="treact-c-out" id="' + id + 'v">…</div>', { w: 240, cls: 'card gray hidden' });
  };

  S.push({
    level: 'core', id: 'props', title: 'Passing Props', pillar: 'Components', file: 'Shop.jsx',
    tag: '<b>Props</b> are the inputs of a component. A parent passes them like HTML attributes, the child reads them from one object, and it must never change them.',
    code: [
      'function ProductCard({ name, price, onSale = false }) {',
      '  const shown = onSale ? Math.round(price * 0.8) : price;',
      '  return (',
      '    <Card>',
      '      <h3>{name}</h3>',
      '      <p>¥{shown} {onSale && <b>SALE</b>}</p>',
      '    </Card>',
      '  );',
      '}',
      '',
      'function Card({ children }) {',
      '  return <div className="card">{children}</div>;',
      '}',
      '',
      'function Shop() {',
      '  return (',
      '    <section>',
      '      <ProductCard name="Matcha Tea" price={1200} />',
      '      <ProductCard name="Yuzu Soda" price={300} onSale />',
      '      <ProductCard name="Rice Crackers" price={450} />',
      '    </section>',
      '  );',
      '}'
    ].join('\n'),
    html: svg(PR_W.map(function (id, i) { return wire(id, 'M 400 66 L ' + (140 + i * 260) + ' 108'); }).join('')) +
      I('treact-c-pr-shop', 270, 14, '<div class="hd center">Shop · parent</div><div class="treact-c-sm center">owns the product data</div>', { w: 260, cls: 'card purple hidden' }) +
      prCard(0) + prCard(1) + prCard(2) +
      I('treact-c-pr-bad', 20, 288, 'price = 0 ✗ never change a prop', { w: 240, cls: 'treact-c-flag red hidden' }) +
      noteBox('treact-c-pr-n', 20, 322, 760) +
      moral('treact-c-pr-moral', 398, 'Props flow down: the parent decides, the child only reads'),
    steps: [
      { line: [14, 15, 16, 17, 18, 19, 20, 21, 22], say: '<b>Shop</b> is the parent. It renders <code>ProductCard</code> three times and passes <b>props</b> the way HTML passes attributes.', run: function (a) {
        prDraw(a, { n: 0, note: ['purple', 'Strings go in quotes: <code>name="Matcha Tea"</code>. Any other value goes in braces: <code>price={1200}</code>.'] });
      }, wait: 3200 },
      { line: [0, 17], say: 'React collects the attributes into <b>one object</b> and passes it to the function. <code>{ name, price }</code> in the parameter list unpacks it.', run: function (a) {
        prDraw(a, { n: 1, note: ['blue', 'Without destructuring you would write <code>function ProductCard(props)</code> and read <code>props.name</code>. Same thing.'] });
        a.send('treact-c-pr-shop', 'treact-c-pr-c0', '{ name, price }');
      }, wait: 3400 },
      { line: [18, 19], say: '<b>Same component, different props, different output.</b> One ProductCard function now draws all three products.', run: function (a) {
        prDraw(a, { n: 3, note: ['blue', 'This is why components are reusable: the logic lives in one place, the data comes in from outside.'] });
      }, wait: 3000 },
      { line: [1, 5, 18], say: 'Props can be any value. <code>onSale</code> with no value means <b>true</b>, so Yuzu Soda shows ¥' + PR_P[1][1] + ' × ' + PR_OFF + ' = <b>¥' + PR_SHOWN[1] + '</b> and a SALE badge.', run: function (a) {
        prDraw(a, { n: 3, sale: true, note: ['amber', 'Strings, numbers, booleans, arrays, objects, functions, even JSX: all of them can be props.'] });
        a.flash('treact-c-pr-c1v');
      }, wait: 3400 },
      { line: [0], say: 'The other two cards did not pass <code>onSale</code>. The <b>default value</b> <code>onSale = false</code> fills the gap.', run: function (a) {
        prDraw(a, { n: 3, sale: true, def: true, note: ['blue', 'A default applies only when the prop is <code>undefined</code> (missing). Passing <code>null</code> does not trigger it.'] });
      }, wait: 3200 },
      { line: [0, 1], say: 'Props are <b>read-only</b>. A child must never assign to them. If the price must change, the <b>owner</b> changes its data and passes a new prop.', run: function (a) {
        prDraw(a, { n: 3, sale: true, def: true, bad: true, note: ['red', 'A component must be a <b>pure</b> function of its props: same props in, same JSX out. Changing an input hides bugs.'] });
      }, wait: 3600 },
      { line: [3, 6, 10, 11], say: 'Whatever you put <b>between</b> a component’s tags arrives as the special <code>children</code> prop. <code>Card</code> draws a frame around any content.', run: function (a) {
        prDraw(a, { n: 3, sale: true, def: true, kids: true, note: ['purple', 'Layouts, modals and cards use <code>children</code>, so the wrapper does not need to know what it wraps.'] });
      }, wait: 3400 },
      { line: [17, 18, 19], say: 'Data flows <b>one way: down</b>. To send something back up, the parent passes a <b>function</b> as a prop, and the child calls it.', run: function (a) {
        prDraw(a, { n: 3, sale: true, def: true, kids: true, flow: true, note: ['green', 'For example <code>onAdd={addToCart}</code>. You will use this pattern in <b>Forms &amp; Lifting State Up</b>.'] });
      }, wait: 3400 },
      { line: [0, 14], say: 'Props are the inputs of a component: passed down by the parent, read by the child, never changed by it.', run: function (a) {
        prDraw(a, { n: 3, sale: true, def: true, kids: true, flow: true, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. State & events ======================= */
  var ST_START = 0;
  /* queue of updates: number = replace with, 'fn' = c => c + 1 */
  var stRun = function (base, q) { return q.reduce(function (c, u) { return u === 'fn' ? c + 1 : u; }, base); };
  var ST_ONE = stRun(ST_START, [ST_START + 1]);
  var ST_NAIVE = stRun(ST_ONE, [ST_ONE + 1, ST_ONE + 1, ST_ONE + 1]);
  var ST_FIXED = stRun(ST_ONE, ['fn', 'fn', 'fn']);
  if (ST_ONE !== 1 || ST_NAIVE !== 2 || ST_FIXED !== 4) throw new Error('state-events: data');
  var ST_FL = ['treact-c-st-f0', 'treact-c-st-f1', 'treact-c-st-f2', 'treact-c-st-f3'];
  var ST_SN = ['treact-c-st-s0', 'treact-c-st-s1', 'treact-c-st-s2'];
  var ST_ALL = ['treact-c-st-btn', 'treact-c-st-mem', 'treact-c-st-snap', 'treact-c-st-bad', 'treact-c-st-q', 'treact-c-st-n', 'treact-c-st-moral']
    .concat(ST_FL, ST_SN);
  /* o: cups, snaps (array of values), flow (0..4 chips), bad, q ([items], result, tone), note, moral */
  var stDraw = function (a, o) {
    var on = ['treact-c-st-btn', 'treact-c-st-mem', 'treact-c-st-snap'];
    a.text('treact-c-st-bt', 'Cups today: ' + o.cups);
    a.text('treact-c-st-mv', String(o.cups));
    ST_SN.forEach(function (id, k) {
      if (k < o.snaps.length) {
        on.push(id);
        a.text(id, 'render #' + (k + 1) + ' · cups = <b>' + o.snaps[k] + '</b>');
        tone(a, id, k === o.snaps.length - 1 ? 'green' : 'gray');
      }
    });
    ST_FL.forEach(function (id, k) { if (k < (o.flow || 0)) on.push(id); });
    if (o.bad) on.push('treact-c-st-bad');
    if (o.q) {
      on.push('treact-c-st-q');
      a.text('treact-c-st-qh', o.q[3]);
      a.text('treact-c-st-qi', o.q[0].map(function (u) { return '<span class="treact-c-qi">' + u + '</span>'; }).join(''));
      a.text('treact-c-st-qr', '= <b>' + o.q[1] + '</b>');
      tone(a, 'treact-c-st-q', o.q[2]);
    }
    note(a, on, 'treact-c-st-n', o.note);
    if (o.moral) on.push('treact-c-st-moral');
    paint(a, ST_ALL, on);
  };
  var stNaiveQ = [[ST_ONE + ' + 1 → ' + (ST_ONE + 1), ST_ONE + ' + 1 → ' + (ST_ONE + 1), ST_ONE + ' + 1 → ' + (ST_ONE + 1)], ST_NAIVE, 'red', 'setCups(cups + 1) × 3, cups = ' + ST_ONE];
  var stFixedQ = [[ST_ONE + ' → ' + (ST_ONE + 1), (ST_ONE + 1) + ' → ' + (ST_ONE + 2), (ST_ONE + 2) + ' → ' + (ST_ONE + 3)], ST_FIXED, 'green', 'setCups(c => c + 1) × 3'];

  S.push({
    level: 'core', id: 'state-events', title: 'State & Events with useState', pillar: 'State', file: 'TeaCounter.jsx',
    tag: '<b>State</b> is a component’s memory. An event handler calls the <b>setter</b>, React renders again, and each render is a <b>snapshot</b> with its own fixed values.',
    code: [
      'function TeaCounter() {',
      '  const [cups, setCups] = useState(0);',
      '',
      '  function handleClick() {',
      '    setCups(cups + 1);',
      '  }',
      '',
      '  function handleTriple() {',
      '    setCups(cups + 1); // cups is 1 in this render',
      '    setCups(cups + 1); // still 1',
      '    setCups(cups + 1); // still 1, so the result is 2',
      '  }',
      '',
      '  function handleTripleFixed() {',
      '    setCups((c) => c + 1); // 1 → 2',
      '    setCups((c) => c + 1); // 2 → 3',
      '    setCups((c) => c + 1); // 3 → 4',
      '  }',
      '',
      '  return (',
      '    <button onClick={handleClick}>',
      '      Cups today: {cups}',
      '    </button>',
      '  );',
      '}'
    ].join('\n'),
    html:
      I('treact-c-st-btn', 20, 16, '<div class="hd">screen</div><span class="treact-c-btn" id="treact-c-st-bt">–</span>', { w: 240, cls: 'card blue hidden' }) +
      I('treact-c-st-mem', 280, 16, '<div class="hd">React keeps</div><div class="field"><i>cups</i><b id="treact-c-st-mv">–</b></div>' +
        '<div class="treact-c-sm">stored outside the function</div>', { w: 230, cls: 'card purple hidden' }) +
      I('treact-c-st-snap', 530, 16, '<div class="hd">renders</div>', { w: 250, h: 150, cls: 'card gray hidden' }) +
      ST_SN.map(function (id, k) { return I(id, 542, 52 + k * 36, '–', { w: 226, h: 28, cls: 'treact-c-row gray hidden' }); }).join('') +
      I('treact-c-st-bad', 20, 118, 'onClick={handleClick()} ✗ runs while rendering', { w: 490, cls: 'treact-c-flag red hidden' }) +
      ['click', 'handleClick()', 'setCups(' + ST_ONE + ')', 're-render'].map(function (t, k) {
        return I(ST_FL[k], 20 + k * 195, 182, t, { w: 175, cls: 'treact-c-step hidden' });
      }).join('') +
      I('treact-c-st-q', 20, 228, '<div class="treact-c-qh" id="treact-c-st-qh">–</div><div class="treact-c-qrow"><span id="treact-c-st-qi"></span>' +
        '<span class="treact-c-qr" id="treact-c-st-qr">–</span></div>', { w: 760, cls: 'treact-c-queue gray hidden' }) +
      noteBox('treact-c-st-n', 20, 322, 760) +
      moral('treact-c-st-moral', 398, 'State is memory between renders: set it, and React renders a new snapshot'),
    steps: [
      { line: [0, 1, 21], say: 'A normal variable is reset every time the function runs. <code>useState(0)</code> asks React to <b>remember</b> a value between renders, and returns it with a setter.', run: function (a) {
        stDraw(a, { cups: ST_START, snaps: [ST_START], note: ['purple', '<code>const [cups, setCups]</code> unpacks a pair: the current value and the function that changes it.'] });
      }, wait: 3400 },
      { line: [20, 3], say: '<code>onClick={handleClick}</code> hands React the <b>function</b>. React calls it later, when the user clicks.', run: function (a) {
        stDraw(a, { cups: ST_START, snaps: [ST_START], bad: true, note: ['red', 'With parentheses, <code>handleClick()</code> runs <b>during</b> render and sets state there: React stops with “Too many re-renders”.'] });
      }, wait: 3400 },
      { line: [3, 4], say: 'The user clicks. React calls <code>handleClick</code>, which calls <code>setCups(' + ST_START + ' + 1)</code>. This <b>asks</b> for a new render; it does not change <code>cups</code> right now.', run: function (a) {
        stDraw(a, { cups: ST_START, snaps: [ST_START], flow: 3, note: ['amber', 'Event handlers are where side effects belong: clicks, typing, submitting a form.'] });
        a.send('treact-c-st-f2', 'treact-c-st-mem', String(ST_ONE));
      }, wait: 3400 },
      { line: [0, 1, 21], say: 'React <b>renders again</b>: it calls <code>TeaCounter</code> a second time, and now <code>useState</code> returns <b>' + ST_ONE + '</b>. The button updates.', run: function (a) {
        stDraw(a, { cups: ST_ONE, snaps: [ST_START, ST_ONE], flow: 4, note: ['green', 'Setting state is the <b>only</b> way to make a component show new data. Changing a normal variable does nothing visible.'] });
        a.flash('treact-c-st-btn');
      }, wait: 3200 },
      { line: [4, 21], say: 'Each render is a <b>snapshot</b>. Inside render #2, <code>cups</code> is a constant <b>' + ST_ONE + '</b>, and every handler made in that render sees ' + ST_ONE + ' as well.', run: function (a) {
        stDraw(a, { cups: ST_ONE, snaps: [ST_START, ST_ONE], note: ['blue', 'Like a photo: the values in it never change. The next render takes a new photo with new values.'] });
        a.flash('treact-c-st-s1');
      }, wait: 3400 },
      { line: [7, 8, 9, 10], say: 'So what does <code>handleTriple</code> do? All three calls read the same snapshot: “set to ' + ST_ONE + ' + 1” three times. The result is <b>' + ST_NAIVE + '</b>, not the ' + (ST_ONE + 3) + ' you might expect.', run: function (a) {
        stDraw(a, { cups: ST_ONE, snaps: [ST_START, ST_ONE], q: stNaiveQ, note: ['red', 'A classic beginner bug: counting clicks, adding items, or a timer that seems to “lose” updates.'] });
      }, wait: 3800 },
      { line: [13, 14, 15, 16], say: 'Pass an <b>updater function</b> instead. React queues them and runs each one on the <b>latest</b> value: ' + ST_ONE + ' → ' + (ST_ONE + 1) + ' → ' + (ST_ONE + 2) + ' → <b>' + ST_FIXED + '</b>.', run: function (a) {
        stDraw(a, { cups: ST_FIXED, snaps: [ST_START, ST_ONE, ST_FIXED], q: stFixedQ, note: ['green', 'Rule of thumb: when the next value depends on the previous one, use <code>setX(prev =&gt; …)</code>.'] });
        a.flash('treact-c-st-btn');
      }, wait: 3800 },
      { line: [14, 15, 16], say: 'React <b>batches</b> the updates of one event: three setter calls, but only <b>one</b> new render (#3). The values ' + (ST_ONE + 1) + ' and ' + (ST_ONE + 2) + ' never reach the screen.', run: function (a) {
        stDraw(a, { cups: ST_FIXED, snaps: [ST_START, ST_ONE, ST_FIXED], q: stFixedQ, note: ['blue', 'Batching keeps the UI fast and consistent. Each TeaCounter on the page also has its <b>own</b>, private cups state.'] });
        a.flash('treact-c-st-s2');
      }, wait: 3400 },
      { line: [1, 4, 20], say: 'State is memory between renders. An event calls the setter, React renders a new snapshot, and the screen follows.', run: function (a) {
        stDraw(a, { cups: ST_FIXED, snaps: [ST_START, ST_ONE, ST_FIXED], flow: 4, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Lists & keys ======================= */
  var LK_T = [['k1', 'Book hotel'], ['k2', 'Buy JR pass'], ['k3', 'Pack charger']];
  var LK_NEW = ['k4', 'Get yen'];
  var LK_AFTER = [LK_NEW].concat(LK_T);
  var LK_TICK = 'k2';
  var LK_TICK_I = LK_T.map(function (t) { return t[0]; }).indexOf(LK_TICK);          /* index before insert */
  var LK_WRONG = LK_AFTER[LK_TICK_I][1];                                              /* text now at that index */
  var LK_REUSED = LK_AFTER.filter(function (t) { return LK_T.some(function (o) { return o[0] === t[0]; }); }).length;
  if (LK_TICK_I !== 1 || LK_WRONG !== 'Book hotel' || LK_REUSED !== 3 || LK_AFTER.length !== 4) throw new Error('lists-keys: data');
  var LK_D = ['treact-c-lk-d0', 'treact-c-lk-d1', 'treact-c-lk-d2', 'treact-c-lk-d3'];
  var LK_A = ['treact-c-lk-a0', 'treact-c-lk-a1', 'treact-c-lk-a2', 'treact-c-lk-a3'];
  var LK_B = ['treact-c-lk-b0', 'treact-c-lk-b1', 'treact-c-lk-b2', 'treact-c-lk-b3'];
  var LK_ALL = ['treact-c-lk-dl', 'treact-c-lk-al', 'treact-c-lk-bl', 'treact-c-lk-warn', 'treact-c-lk-stat', 'treact-c-lk-n', 'treact-c-lk-moral']
    .concat(LK_D, LK_A, LK_B);
  /* row: [key text, ticked, task text, tone] */
  var lkRow = function (a, id, r) {
    a.text(id + 'k', r[0]);
    if (r[1]) a.add(id + 'c', 'on'); else a.rm(id + 'c', 'on');
    a.text(id + 'x', r[2]);
    tone(a, id, r[3] || 'gray');
  };
  /* o: after (bool), a: rows | null, aLabel, b: rows | null, warn, stat, note, moral */
  var lkDraw = function (a, o) {
    var on = ['treact-c-lk-dl'];
    var data = o.after ? LK_AFTER : LK_T;
    data.forEach(function (t, k) {
      on.push(LK_D[k]);
      a.text(LK_D[k], '<b>' + t[0] + '</b> · ' + t[1]);
      tone(a, LK_D[k], o.after && k === 0 ? 'green' : 'gray');
    });
    if (o.a) { on.push('treact-c-lk-al'); a.text('treact-c-lk-al', o.aLabel); o.a.forEach(function (r, k) { on.push(LK_A[k]); lkRow(a, LK_A[k], r); }); }
    if (o.b) { on.push('treact-c-lk-bl'); o.b.forEach(function (r, k) { on.push(LK_B[k]); lkRow(a, LK_B[k], r); }); }
    if (o.warn) on.push('treact-c-lk-warn');
    if (o.stat) { on.push('treact-c-lk-stat'); a.text('treact-c-lk-stat', o.stat); }
    note(a, on, 'treact-c-lk-n', o.note);
    if (o.moral) on.push('treact-c-lk-moral');
    paint(a, LK_ALL, on);
  };
  var lkRowHtml = function (id, x, y) {
    return I(id, x, y, '<b class="treact-c-key" id="' + id + 'k">–</b><span class="treact-c-cb" id="' + id + 'c"></span>' +
      '<span class="treact-c-tx" id="' + id + 'x">–</span>', { w: 240, h: 32, cls: 'treact-c-lrow gray hidden' });
  };
  /* rows before the insert */
  var lkPlain = function (keys, tick) {
    return LK_T.map(function (t, k) { return [keys ? (keys === 'i' ? String(k) : t[0]) : '?', !!tick && t[0] === LK_TICK, t[1]]; });
  };
  var lkIdxAfter = LK_AFTER.map(function (t, k) { return [String(k), k === LK_TICK_I, t[1], k === LK_TICK_I ? 'red' : k === LK_AFTER.length - 1 ? 'green' : (t[0] === LK_TICK ? 'amber' : 'gray')]; });
  var lkIdAfter = LK_AFTER.map(function (t, k) { return [t[0], t[0] === LK_TICK, t[1], k === 0 ? 'green' : (t[0] === LK_TICK ? 'blue' : 'gray')]; });

  S.push({
    level: 'core', id: 'lists-keys', title: 'Rendering Lists with Keys', pillar: 'Rendering', file: 'TaskList.jsx',
    tag: '<code>map()</code> turns an array of data into a list of elements. A stable <b>key</b> on each one tells React which item is which, so state stays with the right row.',
    code: [
      'const [tasks, setTasks] = useState([',
      "  { id: 'k1', text: 'Book hotel' },",
      "  { id: 'k2', text: 'Buy JR pass' },",
      "  { id: 'k3', text: 'Pack charger' },",
      ']);',
      '',
      'function addFirst(task) {',
      '  setTasks([task, ...tasks]); // new array, new item on top',
      '}',
      "addFirst({ id: 'k4', text: 'Get yen' });",
      '',
      '// ✗ index as key: breaks when items move',
      'tasks.map((t, i) => <TaskRow key={i} task={t} />);',
      '',
      '// ✓ a stable id from the data',
      'tasks.map((t) => <TaskRow key={t.id} task={t} />);',
      '',
      'function TaskRow({ task }) {',
      '  const [done, setDone] = useState(false);',
      '  return (',
      '    <li>',
      '      <input type="checkbox" checked={done}',
      '        onChange={(e) => setDone(e.target.checked)} />',
      '      {task.text}',
      '    </li>',
      '  );',
      '}'
    ].join('\n'),
    html:
      I('treact-c-lk-dl', 20, 14, 'tasks (state)', { cls: 'label hidden' }) +
      LK_D.map(function (id, k) { return I(id, 20, 44 + k * 40, '–', { w: 210, h: 32, cls: 'treact-c-row gray hidden' }); }).join('') +
      I('treact-c-lk-al', 260, 14, '–', { cls: 'label hidden' }) +
      LK_A.map(function (id, k) { return lkRowHtml(id, 260, 44 + k * 40); }).join('') +
      I('treact-c-lk-bl', 540, 14, 'key = task.id', { cls: 'label hidden' }) +
      LK_B.map(function (id, k) { return lkRowHtml(id, 540, 44 + k * 40); }).join('') +
      I('treact-c-lk-warn', 260, 212, '⚠ Each child in a list should have a unique “key” prop.', { w: 520, cls: 'treact-c-flag amber hidden' }) +
      I('treact-c-lk-stat', 540, 212, '–', { w: 240, cls: 'treact-c-flag green hidden' }) +
      noteBox('treact-c-lk-n', 20, 262, 760) +
      moral('treact-c-lk-moral', 398, 'Give every list item a stable key from your data, never its position'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'The list lives in state as an <b>array of objects</b>. Each task has an <code>id</code> that never changes, whatever happens to the list.', run: function (a) {
        lkDraw(a, { note: ['purple', 'Ids usually come from the database. For data made in the browser, <code>crypto.randomUUID()</code> when the item is <b>created</b> works.'] });
      }, wait: 3200 },
      { line: [12, 15], say: '<code>map()</code> turns each task into a <code>&lt;TaskRow&gt;</code> element. JSX renders an <b>array of elements</b> as a list.', run: function (a) {
        lkDraw(a, { a: lkPlain(''), aLabel: 'rendered list · key = ?', warn: true,
          note: ['amber', 'Without a key the list still renders, but React warns in the console: it has no reliable way to match rows between renders.'] });
      }, wait: 3400 },
      { line: [12], say: 'A <b>key</b> is a name tag. On the next render React matches old and new rows <b>by key</b>, not by their place in the list. Here we use the index.', run: function (a) {
        lkDraw(a, { a: lkPlain('i'), aLabel: 'key = index',
          note: ['blue', 'Matched key → React reuses that component and its state. New key → a new component. Missing key → that component is removed.'] });
      }, wait: 3400 },
      { line: [17, 18, 21, 22], say: 'The user ticks <b>' + LK_T[LK_TICK_I][1] + '</b>. That tick is <b>state inside TaskRow</b>: it belongs to the component with key ' + LK_TICK_I + ', not to the data.', run: function (a) {
        lkDraw(a, { a: lkPlain('i', true), aLabel: 'key = index',
          note: ['blue', 'The data array knows nothing about the tick: <code>done</code> lives in the row component.'] });
        a.flash(LK_A[LK_TICK_I]);
      }, wait: 3200 },
      { line: [6, 7, 9], say: 'Now <b>' + LK_NEW[1] + '</b> is added at the <b>top</b>. Every task moves down one place, so every index changes.', run: function (a) {
        lkDraw(a, { after: true, a: lkIdxAfter, aLabel: 'key = index',
          note: ['red', 'The tick is now on <b>' + LK_WRONG + '</b>, and ' + LK_T[LK_TICK_I][1] + ' lost it. The user never touched either row.'] });
        a.flash(LK_A[LK_TICK_I]);
      }, wait: 3600 },
      { line: [12, 18], say: 'Why? React saw keys 0, 1 and 2 again and <b>kept their state</b>; only key 3 was new. The tick stayed with key ' + LK_TICK_I + ', but key ' + LK_TICK_I + ' now shows a different task.', run: function (a) {
        lkDraw(a, { after: true, a: lkIdxAfter, aLabel: 'key = index',
          note: ['red', 'The same happens with typed text in inputs, open menus or animations. Sorting and filtering cause it too.'] });
      }, wait: 3800 },
      { line: [15], say: 'With <code>key={t.id}</code>, React sees k1, k2, k3 again and moves them. Only <b>k4</b> is created, and <b>' + LK_T[LK_TICK_I][1] + '</b> keeps its tick.', run: function (a) {
        lkDraw(a, { after: true, a: lkIdxAfter, aLabel: 'key = index', b: lkIdAfter, stat: LK_REUSED + ' kept · 1 created',
          note: ['green', 'Stable keys also make updates cheaper: React moves existing DOM rows instead of rewriting their text.'] });
        a.flash(LK_B[0]);
      }, wait: 3600 },
      { line: [14, 15], say: 'Rules: a key must be <b>unique among its siblings</b> and <b>stable</b>. Never use <code>Math.random()</code>: a new key on every render throws away every row and its state.', run: function (a) {
        lkDraw(a, { after: true, a: lkIdxAfter, aLabel: 'key = index', b: lkIdAfter, stat: LK_REUSED + ' kept · 1 created',
          note: ['amber', 'The index is safe only for a list that never reorders, filters or inserts, and whose rows hold no state.'] });
      }, wait: 3600 },
      { line: [15], say: '<code>map()</code> makes the list; a stable key from your data keeps each row’s state with the right item.', run: function (a) {
        lkDraw(a, { after: true, a: lkIdxAfter, aLabel: 'key = index', b: lkIdAfter, stat: LK_REUSED + ' kept · 1 created', moral: true });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'components-jsx': {
      facts: [['Component', 'A function with a capitalised name that returns JSX (or null)'],
        ['JSX', 'HTML-like syntax that a build tool (Babel, esbuild, SWC) compiles to element-creating calls'],
        ['React element', 'A plain, cheap object describing what to show: type, props, children'],
        ['Fragment', '<code>&lt;&gt;…&lt;/&gt;</code> groups children without adding a DOM node; <code>&lt;Fragment key=…&gt;</code> when it needs a key'],
        ['Rendering', 'React calling your components to find out what the UI should be']],
      pitfalls: ['Lowercase component names: <code>&lt;card /&gt;</code> is treated as an HTML tag, not your component.',
        'Defining a component <b>inside</b> another component: it is a new type on every render, so its state resets each time.',
        'Putting statements in braces: <code>{if (x) …}</code> fails; use a ternary, <code>&amp;&amp;</code> or a variable prepared above the return.',
        'Writing <code>class=</code> and <code>for=</code> out of HTML habit instead of <code>className</code> and <code>htmlFor</code>.'],
      uses: ['Design systems: a Button or Card component used in hundreds of screens.',
        'Splitting a big page into small, named pieces that are easy to read, test and reuse.'],
      interview: [{ q: 'What is the difference between a component and an element?', a: 'A component is a function (the recipe). An element is the plain object it returns (the description of one piece of UI). React calls components to get elements, then turns elements into DOM.' },
        { q: 'Why must a component return a single root?', a: 'A function returns one value. Several sibling tags would be several values, so they are wrapped in a Fragment or an element, which is one object with children.' }]
    },
    'props': {
      facts: [['Props', 'The single object of inputs React passes to a component'],
        ['Destructuring', '<code>function Card({ title, price })</code> unpacks the props object in the parameter list'],
        ['Default value', '<code>{ size = \'md\' }</code> applies when the prop is undefined'],
        ['children', 'The content between opening and closing tags, passed as a prop'],
        ['Spread', '<code>&lt;Input {...rest} /&gt;</code> forwards every remaining prop']],
      pitfalls: ['Mutating a prop (<code>props.items.push(x)</code>): the parent’s data changes silently and React may not re-render.',
        'Copying a prop into state with <code>useState(props.value)</code>, then wondering why later changes to the prop are ignored.',
        'Passing a long chain of props through many layers that do not use them (prop drilling); see the Context lesson.',
        'Forgetting braces: <code>price="1200"</code> passes the <b>string</b> "1200", not the number.'],
      uses: ['Reusable UI kits where colour, size and label come in as props.',
        'Passing callbacks such as <code>onSelect</code> so a child can report user actions to its parent.'],
      interview: [{ q: 'Can a child component change its props?', a: 'No. Props are read-only inputs owned by the parent. To change a value, the parent updates its own state and re-renders the child with new props, often in response to a callback the child calls.' },
        { q: 'What is the children prop for?', a: 'It holds whatever JSX is nested between a component’s tags, so wrappers like Card, Modal or Layout can render any content without knowing what it is.' }]
    },
    'state-events': {
      facts: [['useState', 'Returns <code>[value, setValue]</code>; the value survives re-renders'],
        ['Setter', 'Queues an update and asks React for a new render; the current variable does not change'],
        ['Snapshot', 'Every render has its own fixed props, state and handlers'],
        ['Updater function', '<code>setX(prev =&gt; prev + 1)</code> computes from the latest queued value'],
        ['Batching', 'Several updates in one event lead to one re-render (automatic in React 18 and later)']],
      pitfalls: ['Calling the handler in JSX: <code>onClick={save()}</code> runs it on every render.',
        'Reading state right after setting it and expecting the new value: it is still the old snapshot.',
        'Mutating objects or arrays in state (<code>user.name = x; setUser(user)</code>): same reference, so React may skip the update. Make a copy.',
        'Calling hooks inside conditions or loops: hooks must run in the same order on every render.'],
      uses: ['Toggles, counters, open/closed menus, selected tabs, form inputs.',
        'Any value the user can change that the screen must reflect.'],
      interview: [{ q: 'Why does calling setCount(count + 1) three times only add one?', a: 'All three calls read the same snapshot value of count from this render, so each one asks to set the same number. Using the updater form setCount(c => c + 1) chains the updates on the latest value.' },
        { q: 'What causes a component to re-render?', a: 'A change to its own state, a re-render of its parent, or a change in a context it reads. Setting state to the same value (by Object.is) lets React skip the work.' }]
    },
    'lists-keys': {
      facts: [['map()', 'Turns an array of data into an array of JSX elements'],
        ['key', 'A string or number that identifies an item among its siblings'],
        ['Reconciliation', 'React compares the old and new element trees to decide what to change in the DOM'],
        ['Stable id', 'Comes from the data (database id, UUID made at creation), never from position or randomness'],
        ['Scope', 'Keys only need to be unique among siblings, not across the whole app']],
      pitfalls: ['Using the array index as key for lists that are sorted, filtered or edited.',
        'Generating keys with <code>Math.random()</code> or <code>Date.now()</code> during render: every row remounts each time.',
        'Putting the key on the wrong element: it belongs on the outermost element returned by <code>map</code>.',
        'Expecting <code>key</code> to be readable as a prop inside the child: React keeps it and does not pass it on.'],
      uses: ['Feeds, tables, chat messages, search results, shopping carts.',
        'Resetting a component on purpose: <code>&lt;Profile key={userId} /&gt;</code> gives each user a fresh component and fresh state.'],
      interview: [{ q: 'Why are array indexes bad keys?', a: 'An index describes a position, not an item. When items are inserted, removed or reordered, the same index points to a different item, so React keeps the wrong state and DOM for that row.' },
        { q: 'How can a key reset a component?', a: 'If the key changes, React treats it as a different component: it unmounts the old one with its state and mounts a fresh one.' }]
    }
  });
})();
