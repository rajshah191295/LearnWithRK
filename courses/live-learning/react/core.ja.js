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
    a.text('treact-c-jx-tlt', o.tree === 2 ? '呼ばれたコンポーネント: <b>' + JX_CALLS + '</b> · 残る HTML タグ: main, h1, p …' : '自分のコンポーネント(大文字)と HTML タグ(小文字)');
    a.text('treact-c-jx-ch', o.kids || '–');
    a.text('treact-c-jx-root', o.frag ? '&lt;&gt; フラグメント' : 'h1');
    ['treact-c-jx-cn', 'treact-c-jx-ch', 'treact-c-jx-root'].forEach(function (id) { tone(a, id, id === o.hot ? 'amber' : ''); });
    tone(a, 'treact-c-jx-fn', o.fnTone || 'blue');
    note(a, on, 'treact-c-jx-n', o.note);
    if (o.moral) on.push('treact-c-jx-moral');
    wires(a, JX_KW, w);
    paint(a, JX_ALL, on);
  };

  S.push({
    level: 'core', id: 'components-jsx', title: 'コンポーネントと JSX', pillar: 'コンポーネント', file: 'App.jsx',
    tag: 'React の<b>コンポーネント</b>は <b>JSX</b> を返す JavaScript の関数です。JSX はただの要素オブジェクトになり、React はその要素の木を実際のページに変えます。',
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
      I('treact-c-jx-fn', 20, 16, '<div class="hd">Greeting()</div><div class="treact-c-sm">ふつうの JavaScript 関数</div>' +
        '<div class="field"><i>名前</i><b>大文字の G</b></div><div class="field"><i>戻り値</i><b>JSX</b></div>', { w: 240, cls: 'card blue hidden' }) +
      I('treact-c-jx-el', 292, 16, '<div class="hd">React 要素</div><div class="field"><i>type</i><b id="treact-c-jx-root">h1</b></div>' +
        '<div class="field"><i>className</i><b id="treact-c-jx-cn">"title"</b></div><div class="field"><i>children</i><b id="treact-c-jx-ch">–</b></div>',
        { w: 238, cls: 'card purple hidden' }) +
      I('treact-c-jx-scr', 562, 16, '<div class="hd">画面</div><div class="treact-c-h1">Hi, ' + JX_USER.first + '!</div>' +
        '<div class="treact-c-p">Cart: ' + JX_USER.cart + ' items</div>', { w: 218, cls: 'card green hidden' }) +
      I('treact-c-jx-tl', 20, 200, '<span id="treact-c-jx-tlt">–</span>', { w: 260, cls: 'treact-c-cap hidden' }) +
      I('treact-c-jx-app', 340, 204, 'App', { w: 120, h: 34, cls: 'treact-c-node gray hidden' }) +
      JX_KIDS.map(function (k, i) {
        return I('treact-c-jx-k' + i, 120 + i * 220, 266, k, { w: 120, h: 34, cls: 'treact-c-node gray hidden' });
      }).join('') +
      noteBox('treact-c-jx-n', 20, 322, 760) +
      moral('treact-c-jx-moral', 398, 'コンポーネントは関数: JSX を書き、要素ができ、DOM が画面に出る'),
    steps: [
      { line: [3, 4, 9, 10], say: '<b>コンポーネント</b>はただの JavaScript の関数です。名前は<b>大文字</b>で始まり、UI の説明を返します。', run: function (a) {
        jxDraw(a, { note: ['blue', 'クラスもテンプレートファイルも不要です。<code>function Greeting() { return … }</code> だけで立派なコンポーネントです。'] });
      }, wait: 3200 },
      { line: [6, 12, 13], say: 'その説明が <b>JSX</b> です。JavaScript の中に書く HTML 風のタグです。ビルド時に各タグは関数呼び出しに変わり、ただの <b>React 要素</b>オブジェクトを作ります。', run: function (a) {
        jxDraw(a, { el: true, kids: 'Hi, {user.first}!', hot: 'treact-c-jx-root',
          note: ['purple', '要素はただのデータです: <code>{ type: \'h1\', props: { … } }</code>。作ってもページには何も起きません。'] });
      }, wait: 3600 },
      { line: [1, 6, 7], say: '波かっこ <b>{ }</b> は JavaScript への窓です。式を入れると、その値が出てきます。<code>{user.first}</code> は <b>' + JX_USER.first + '</b> として画面に出ます。', run: function (a) {
        jxDraw(a, { el: true, kids: 'Hi, ' + JX_USER.first + '!', hot: 'treact-c-jx-ch',
          note: ['amber', '使えるのは式だけです。<code>{user.cart * 2}</code> や <code>{ok ? \'yes\' : \'no\'}</code> は動きますが、<code>if</code> 文は書けません。'] });
        a.flash('treact-c-jx-ch');
      }, wait: 3400 },
      { line: [6], say: '属性は camelCase の <b>JavaScript の名前</b>を使います。class ではなく <code>className</code>、ほかに <code>onClick</code>、<code>htmlFor</code> などです。', run: function (a) {
        jxDraw(a, { el: true, kids: 'Hi, ' + JX_USER.first + '!', hot: 'treact-c-jx-cn',
          note: ['blue', '<code>class</code> と <code>for</code> は JavaScript の予約語なので、JSX では <code>className</code> と <code>htmlFor</code> を使います。'] });
        a.flash('treact-c-jx-cn');
      }, wait: 3200 },
      { line: [5, 8], say: 'コンポーネントが返すルートは<b>1つ</b>です。空のタグ <code>&lt;&gt;…&lt;/&gt;</code> は<b>フラグメント</b>で、余分な div をページに足さずに h1 と p をまとめます。', run: function (a) {
        jxDraw(a, { el: true, frag: true, kids: 'h1 + p', hot: 'treact-c-jx-root',
          note: ['amber', 'タグを2つ並べると戻り値が2つになってしまいます。フラグメント(または本物の要素)で包みましょう。'] });
        a.flash('treact-c-jx-root');
      }, wait: 3400 },
      { line: [4, 5, 6, 7, 8, 9], say: 'React は要素を本物の <b>DOM</b> ノードに変え、ブラウザが描画します: <b>Hi, ' + JX_USER.first + '!</b> と <b>Cart: ' + JX_USER.cart + ' items</b>。', run: function (a) {
        jxDraw(a, { el: true, frag: true, kids: 'h1 + p', scr: true,
          note: ['green', 'あなたはページが<b>どう見えるべきか</b>を書くだけです。DOM を<b>どう変えるか</b>は React が考えます。'] });
        a.flash('treact-c-jx-scr');
      }, wait: 3200 },
      { line: [15, 16, 17, 18, 19, 20, 21, 22, 23], say: 'コンポーネントは<b>組み合わせ</b>られます。App は Header、Greeting、Footer をタグのように使います。大文字なら「自分のコンポーネント」、<code>main</code> のような小文字なら HTML タグです。', run: function (a) {
        jxDraw(a, { el: true, frag: true, kids: 'h1 + p', scr: true, tree: 1,
          note: ['blue', '<code>&lt;greeting /&gt;</code> と小文字で書くと、React は greeting という HTML タグを探し、意味のあるものは何も表示されません。'] });
      }, wait: 3600 },
      { line: [18, 19, 20], say: 'App を描画するため、React は App を呼び、返ってきたコンポーネントを HTML タグだけになるまで次々に呼びます。この木を作るのは <b>' + JX_CALLS + ' 回の関数呼び出し</b>です。', run: function (a) {
        jxDraw(a, { el: true, frag: true, kids: 'h1 + p', scr: true, tree: 2,
          note: ['green', '<code>Greeting()</code> を自分で呼ぶことはありません。<code>&lt;Greeting /&gt;</code> と書けば、いつ呼ぶかは React が決めます。'] });
        a.flash('treact-c-jx-k1');
      }, wait: 3600 },
      { line: [3, 15], say: '関数が JSX を返し、JSX が要素になり、React が要素の木をページに変えます。', run: function (a) {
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
    level: 'core', id: 'props', title: 'props を渡す', pillar: 'コンポーネント', file: 'Shop.jsx',
    tag: '<b>props</b> はコンポーネントの入力です。親は HTML の属性のように渡し、子は1つのオブジェクトとして受け取り、決して書き換えてはいけません。',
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
      I('treact-c-pr-shop', 270, 14, '<div class="hd center">Shop · 親</div><div class="treact-c-sm center">商品データを持っている</div>', { w: 260, cls: 'card purple hidden' }) +
      prCard(0) + prCard(1) + prCard(2) +
      I('treact-c-pr-bad', 20, 288, 'price = 0 ✗ props は変更しない', { w: 240, cls: 'treact-c-flag red hidden' }) +
      noteBox('treact-c-pr-n', 20, 322, 760) +
      moral('treact-c-pr-moral', 398, 'props は下へ流れる: 決めるのは親、子は読むだけ'),
    steps: [
      { line: [14, 15, 16, 17, 18, 19, 20, 21, 22], say: '<b>Shop</b> が親です。<code>ProductCard</code> を3回描画し、HTML の属性と同じ書き方で <b>props</b> を渡します。', run: function (a) {
        prDraw(a, { n: 0, note: ['purple', '文字列は引用符で囲みます: <code>name="Matcha Tea"</code>。それ以外の値は波かっこに入れます: <code>price={1200}</code>。'] });
      }, wait: 3200 },
      { line: [0, 17], say: 'React は属性を<b>1つのオブジェクト</b>にまとめて関数に渡します。引数の <code>{ name, price }</code> がそれを分解します。', run: function (a) {
        prDraw(a, { n: 1, note: ['blue', '分割代入を使わなければ <code>function ProductCard(props)</code> と書いて <code>props.name</code> を読みます。中身は同じです。'] });
        a.send('treact-c-pr-shop', 'treact-c-pr-c0', '{ name, price }');
      }, wait: 3400 },
      { line: [18, 19], say: '<b>同じコンポーネントでも、props が違えば出力も違います。</b>1つの ProductCard 関数で3つの商品すべてを描きます。', run: function (a) {
        prDraw(a, { n: 3, note: ['blue', 'これがコンポーネントを再利用できる理由です。ロジックは1か所にあり、データは外から入ってきます。'] });
      }, wait: 3000 },
      { line: [1, 5, 18], say: 'props にはどんな値でも渡せます。値のない <code>onSale</code> は <b>true</b> を意味するので、Yuzu Soda は ¥' + PR_P[1][1] + ' × ' + PR_OFF + ' = <b>¥' + PR_SHOWN[1] + '</b> と SALE バッジを表示します。', run: function (a) {
        prDraw(a, { n: 3, sale: true, note: ['amber', '文字列、数値、真偽値、配列、オブジェクト、関数、さらには JSX まで、すべて props にできます。'] });
        a.flash('treact-c-pr-c1v');
      }, wait: 3400 },
      { line: [0], say: 'ほかの2枚のカードは <code>onSale</code> を渡していません。<b>デフォルト値</b> <code>onSale = false</code> がその穴を埋めます。', run: function (a) {
        prDraw(a, { n: 3, sale: true, def: true, note: ['blue', 'デフォルト値が使われるのは props が <code>undefined</code>(渡されていない)のときだけです。<code>null</code> を渡しても使われません。'] });
      }, wait: 3200 },
      { line: [0, 1], say: 'props は<b>読み取り専用</b>です。子は決して代入してはいけません。価格を変えたいなら、<b>持ち主</b>がデータを変えて新しい props を渡します。', run: function (a) {
        prDraw(a, { n: 3, sale: true, def: true, bad: true, note: ['red', 'コンポーネントは props の<b>純粋</b>な関数であるべきです。同じ props なら同じ JSX。入力を書き換えるとバグが隠れます。'] });
      }, wait: 3600 },
      { line: [3, 6, 10, 11], say: 'コンポーネントのタグの<b>間</b>に書いたものは、特別な <code>children</code> props として届きます。<code>Card</code> はどんな中身にも枠を描けます。', run: function (a) {
        prDraw(a, { n: 3, sale: true, def: true, kids: true, note: ['purple', 'レイアウト、モーダル、カードは <code>children</code> を使うので、包む側は中身を知らなくて済みます。'] });
      }, wait: 3400 },
      { line: [17, 18, 19], say: 'データは<b>一方向、下へ</b>流れます。何かを上に返したいときは、親が<b>関数</b>を props として渡し、子がそれを呼びます。', run: function (a) {
        prDraw(a, { n: 3, sale: true, def: true, kids: true, flow: true, note: ['green', 'たとえば <code>onAdd={addToCart}</code> です。このパターンは<b>フォームと state のリフトアップ</b>で使います。'] });
      }, wait: 3400 },
      { line: [0, 14], say: 'props はコンポーネントの入力です。親が下へ渡し、子は読むだけで、書き換えません。', run: function (a) {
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
    level: 'core', id: 'state-events', title: 'useState による state とイベント', pillar: '状態', file: 'TeaCounter.jsx',
    tag: '<b>state</b> はコンポーネントの記憶です。イベントハンドラーが <b>setter</b> を呼ぶと React がもう一度描画し、各レンダーは固定された値を持つ<b>スナップショット</b>になります。',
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
      I('treact-c-st-btn', 20, 16, '<div class="hd">画面</div><span class="treact-c-btn" id="treact-c-st-bt">–</span>', { w: 240, cls: 'card blue hidden' }) +
      I('treact-c-st-mem', 280, 16, '<div class="hd">React が保持</div><div class="field"><i>cups</i><b id="treact-c-st-mv">–</b></div>' +
        '<div class="treact-c-sm">関数の外に保存される</div>', { w: 230, cls: 'card purple hidden' }) +
      I('treact-c-st-snap', 530, 16, '<div class="hd">renders</div>', { w: 250, h: 150, cls: 'card gray hidden' }) +
      ST_SN.map(function (id, k) { return I(id, 542, 52 + k * 36, '–', { w: 226, h: 28, cls: 'treact-c-row gray hidden' }); }).join('') +
      I('treact-c-st-bad', 20, 118, 'onClick={handleClick()} ✗ 描画中に実行される', { w: 490, cls: 'treact-c-flag red hidden' }) +
      ['click', 'handleClick()', 'setCups(' + ST_ONE + ')', 're-render'].map(function (t, k) {
        return I(ST_FL[k], 20 + k * 195, 182, t, { w: 175, cls: 'treact-c-step hidden' });
      }).join('') +
      I('treact-c-st-q', 20, 228, '<div class="treact-c-qh" id="treact-c-st-qh">–</div><div class="treact-c-qrow"><span id="treact-c-st-qi"></span>' +
        '<span class="treact-c-qr" id="treact-c-st-qr">–</span></div>', { w: 760, cls: 'treact-c-queue gray hidden' }) +
      noteBox('treact-c-st-n', 20, 322, 760) +
      moral('treact-c-st-moral', 398, 'state はレンダー間の記憶: セットすると React が新しいスナップショットを描く'),
    steps: [
      { line: [0, 1, 21], say: 'ふつうの変数は関数が実行されるたびにリセットされます。<code>useState(0)</code> はレンダーをまたいで値を<b>覚えておく</b>よう React に頼み、その値と setter を返します。', run: function (a) {
        stDraw(a, { cups: ST_START, snaps: [ST_START], note: ['purple', '<code>const [cups, setCups]</code> はペアを分解します。今の値と、それを変える関数です。'] });
      }, wait: 3400 },
      { line: [20, 3], say: '<code>onClick={handleClick}</code> は React に<b>関数そのもの</b>を渡します。React はユーザーがクリックしたときに後で呼びます。', run: function (a) {
        stDraw(a, { cups: ST_START, snaps: [ST_START], bad: true, note: ['red', 'かっこを付けた <code>handleClick()</code> はレンダーの<b>最中</b>に実行され、そこで state をセットします。React は「Too many re-renders」で止まります。'] });
      }, wait: 3400 },
      { line: [3, 4], say: 'ユーザーがクリックします。React が <code>handleClick</code> を呼び、それが <code>setCups(' + ST_START + ' + 1)</code> を呼びます。これは新しいレンダーを<b>依頼</b>するだけで、今の <code>cups</code> は変わりません。', run: function (a) {
        stDraw(a, { cups: ST_START, snaps: [ST_START], flow: 3, note: ['amber', '副作用を書く場所はイベントハンドラーです: クリック、入力、フォームの送信など。'] });
        a.send('treact-c-st-f2', 'treact-c-st-mem', String(ST_ONE));
      }, wait: 3400 },
      { line: [0, 1, 21], say: 'React が<b>もう一度描画</b>します。<code>TeaCounter</code> を2回目に呼ぶと、今度は <code>useState</code> が <b>' + ST_ONE + '</b> を返します。ボタンが更新されます。', run: function (a) {
        stDraw(a, { cups: ST_ONE, snaps: [ST_START, ST_ONE], flow: 4, note: ['green', '新しいデータを表示させる方法は state のセット<b>だけ</b>です。ふつうの変数を変えても、画面には何も起きません。'] });
        a.flash('treact-c-st-btn');
      }, wait: 3200 },
      { line: [4, 21], say: '各レンダーは<b>スナップショット</b>です。レンダー #2 の中では <code>cups</code> は定数 <b>' + ST_ONE + '</b> で、そのレンダーで作られたハンドラーもすべて ' + ST_ONE + ' を見ます。', run: function (a) {
        stDraw(a, { cups: ST_ONE, snaps: [ST_START, ST_ONE], note: ['blue', '写真のようなものです。写っている値は変わりません。次のレンダーが新しい値で新しい写真を撮ります。'] });
        a.flash('treact-c-st-s1');
      }, wait: 3400 },
      { line: [7, 8, 9, 10], say: 'では <code>handleTriple</code> はどうなるでしょう? 3つの呼び出しはすべて同じスナップショットを読み、「 ' + ST_ONE + ' + 1 にする」を3回くり返します。結果は <b>' + ST_NAIVE + '</b> で、期待した ' + (ST_ONE + 3) + ' にはなりません。', run: function (a) {
        stDraw(a, { cups: ST_ONE, snaps: [ST_START, ST_ONE], q: stNaiveQ, note: ['red', '初心者によくあるバグです。クリック数の集計、アイテムの追加、更新を「取りこぼす」タイマーなどで起きます。'] });
      }, wait: 3800 },
      { line: [13, 14, 15, 16], say: '代わりに<b>更新関数</b>を渡します。React はそれらをキューに入れ、それぞれを<b>最新</b>の値に対して実行します: ' + ST_ONE + ' → ' + (ST_ONE + 1) + ' → ' + (ST_ONE + 2) + ' → <b>' + ST_FIXED + '</b> になります。', run: function (a) {
        stDraw(a, { cups: ST_FIXED, snaps: [ST_START, ST_ONE, ST_FIXED], q: stFixedQ, note: ['green', '目安: 次の値が前の値に依存するときは <code>setX(prev =&gt; …)</code> を使います。'] });
        a.flash('treact-c-st-btn');
      }, wait: 3800 },
      { line: [14, 15, 16], say: 'React は1つのイベント内の更新を<b>バッチ処理</b>します。setter の呼び出しは3回でも、新しいレンダーは<b>1回</b>(#3)だけです。途中の ' + (ST_ONE + 1) + ' や ' + (ST_ONE + 2) + ' が画面に出ることはありません。', run: function (a) {
        stDraw(a, { cups: ST_FIXED, snaps: [ST_START, ST_ONE, ST_FIXED], q: stFixedQ, note: ['blue', 'バッチ処理は UI を速く、一貫した状態に保ちます。また、ページ上の各 TeaCounter はそれぞれ<b>自分専用</b>の cups state を持ちます。'] });
        a.flash('treact-c-st-s2');
      }, wait: 3400 },
      { line: [1, 4, 20], say: 'state はレンダー間の記憶です。イベントが setter を呼び、React が新しいスナップショットを描き、画面がそれに従います。', run: function (a) {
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
    level: 'core', id: 'lists-keys', title: 'key を付けたリストの描画', pillar: '描画', file: 'TaskList.jsx',
    tag: '<code>map()</code> はデータの配列を要素のリストに変えます。各要素に安定した <b>key</b> を付けると React はどれがどれかを見分けられ、state が正しい行に残ります。',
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
      I('treact-c-lk-dl', 20, 14, 'tasks(state)', { cls: 'label hidden' }) +
      LK_D.map(function (id, k) { return I(id, 20, 44 + k * 40, '–', { w: 210, h: 32, cls: 'treact-c-row gray hidden' }); }).join('') +
      I('treact-c-lk-al', 260, 14, '–', { cls: 'label hidden' }) +
      LK_A.map(function (id, k) { return lkRowHtml(id, 260, 44 + k * 40); }).join('') +
      I('treact-c-lk-bl', 540, 14, 'key = task.id', { cls: 'label hidden' }) +
      LK_B.map(function (id, k) { return lkRowHtml(id, 540, 44 + k * 40); }).join('') +
      I('treact-c-lk-warn', 260, 212, '⚠ Each child in a list should have a unique “key” prop.', { w: 520, cls: 'treact-c-flag amber hidden' }) +
      I('treact-c-lk-stat', 540, 212, '–', { w: 240, cls: 'treact-c-flag green hidden' }) +
      noteBox('treact-c-lk-n', 20, 262, 760) +
      moral('treact-c-lk-moral', 398, 'リストの各項目には、位置ではなくデータから取った安定した key を付ける'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'リストは<b>オブジェクトの配列</b>として state にあります。各タスクには、リストに何が起きても変わらない <code>id</code> があります。', run: function (a) {
        lkDraw(a, { note: ['purple', 'id はふつうデータベースから来ます。ブラウザで作るデータなら、項目を<b>作るとき</b>に <code>crypto.randomUUID()</code> を使えば大丈夫です。'] });
      }, wait: 3200 },
      { line: [12, 15], say: '<code>map()</code> は各タスクを <code>&lt;TaskRow&gt;</code> 要素に変えます。JSX は<b>要素の配列</b>をリストとして描画します。', run: function (a) {
        lkDraw(a, { a: lkPlain(''), aLabel: '描画されたリスト · key = ?', warn: true,
          note: ['amber', 'key がなくてもリストは描画されますが、React はコンソールで警告します。レンダー間で行を確実に対応づける手段がないからです。'] });
      }, wait: 3400 },
      { line: [12], say: '<b>key</b> は名札です。次のレンダーで React は新旧の行を、リスト内の位置ではなく <b>key で</b>対応づけます。ここではインデックスを使います。', run: function (a) {
        lkDraw(a, { a: lkPlain('i'), aLabel: 'key = index',
          note: ['blue', 'key が一致 → React はそのコンポーネントと state を再利用。新しい key → 新しいコンポーネント。消えた key → そのコンポーネントは削除。'] });
      }, wait: 3400 },
      { line: [17, 18, 21, 22], say: 'ユーザーが <b>' + LK_T[LK_TICK_I][1] + '</b> にチェックを入れます。このチェックは <b>TaskRow 内の state</b> で、持ち主はデータではなく key ' + LK_TICK_I + 'のコンポーネントです。', run: function (a) {
        lkDraw(a, { a: lkPlain('i', true), aLabel: 'key = index',
          note: ['blue', 'データの配列はチェックのことを知りません。<code>done</code> は行のコンポーネントの中にあります。'] });
        a.flash(LK_A[LK_TICK_I]);
      }, wait: 3200 },
      { line: [6, 7, 9], say: '今度は <b>' + LK_NEW[1] + '</b> を<b>先頭</b>に追加します。すべてのタスクが1つ下にずれるので、すべてのインデックスが変わります。', run: function (a) {
        lkDraw(a, { after: true, a: lkIdxAfter, aLabel: 'key = index',
          note: ['red', 'チェックは今 <b>' + LK_WRONG + '</b> に付いていて、 ' + LK_T[LK_TICK_I][1] + ' からは消えました。ユーザーはどちらの行にも触れていません。'] });
        a.flash(LK_A[LK_TICK_I]);
      }, wait: 3600 },
      { line: [12, 18], say: 'なぜでしょう? React は key 0、1、2 をもう一度見つけ、<b>その state を残しました</b>。新しいのは key 3 だけです。チェックは key ' + LK_TICK_I + 'に残りましたが、その key ' + LK_TICK_I + ' は今、別のタスクを表示しています。', run: function (a) {
        lkDraw(a, { after: true, a: lkIdxAfter, aLabel: 'key = index',
          note: ['red', '入力欄に打ったテキスト、開いたメニュー、アニメーションでも同じことが起きます。並べ替えや絞り込みでも起きます。'] });
      }, wait: 3800 },
      { line: [15], say: '<code>key={t.id}</code> なら、React は k1、k2、k3 をもう一度見つけて移動させます。作られるのは <b>k4</b> だけで、<b>' + LK_T[LK_TICK_I][1] + '</b> のチェックはそのまま残ります。', run: function (a) {
        lkDraw(a, { after: true, a: lkIdxAfter, aLabel: 'key = index', b: lkIdAfter, stat: LK_REUSED + ' 個を保持 · 1 個を作成',
          note: ['green', '安定した key は更新も安くします。React はテキストを書き換える代わりに、既存の DOM の行を移動させます。'] });
        a.flash(LK_B[0]);
      }, wait: 3600 },
      { line: [14, 15], say: 'ルール: key は<b>兄弟の中で一意</b>で、<b>安定</b>していること。<code>Math.random()</code> は使わないこと。毎回新しい key になると、すべての行とその state が捨てられます。', run: function (a) {
        lkDraw(a, { after: true, a: lkIdxAfter, aLabel: 'key = index', b: lkIdAfter, stat: LK_REUSED + ' 個を保持 · 1 個を作成',
          note: ['amber', 'インデックスで安全なのは、並べ替え・絞り込み・挿入がなく、行が state を持たないリストだけです。'] });
      }, wait: 3600 },
      { line: [15], say: '<code>map()</code> でリストを作り、データから取った安定した key で各行の state を正しい項目に結びつけます。', run: function (a) {
        lkDraw(a, { after: true, a: lkIdxAfter, aLabel: 'key = index', b: lkIdAfter, stat: LK_REUSED + ' 個を保持 · 1 個を作成', moral: true });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'components-jsx': {
      facts: [['コンポーネント', 'JSX を返す、名前が大文字で始まる関数(null を返してもよい)'],
        ['JSX', 'HTML 風の構文。ビルドツール(Babel、esbuild、SWC)が要素を作る呼び出しに変換する'],
        ['React 要素', '何を表示するかを表す、軽くてシンプルなオブジェクト: type、props、children'],
        ['フラグメント', '<code>&lt;&gt;…&lt;/&gt;</code> は DOM ノードを足さずに子をまとめる。key が必要なら <code>&lt;Fragment key=…&gt;</code>'],
        ['描画', 'UI がどうあるべきかを知るために、React があなたのコンポーネントを呼ぶこと']],
      pitfalls: ['コンポーネント名が小文字: <code>&lt;card /&gt;</code> は自分のコンポーネントではなく HTML タグとして扱われます。',
        'コンポーネントを別のコンポーネントの<b>中</b>で定義する: レンダーのたびに新しい型になり、毎回 state がリセットされます。',
        '波かっこに文を書く: <code>{if (x) …}</code> は動きません。三項演算子、<code>&amp;&amp;</code>、または return の前に用意した変数を使います。',
        'HTML の癖で <code>className</code> と <code>htmlFor</code> の代わりに <code>class=</code> と <code>for=</code> を書いてしまう。'],
      uses: ['デザインシステム: 何百もの画面で使われる Button や Card コンポーネント。',
        '大きなページを、読みやすく、テストしやすく、再利用しやすい小さな名前付きの部品に分ける。'],
      interview: [{ q: 'コンポーネントと要素の違いは何ですか?', a: 'コンポーネントは関数(レシピ)です。要素はそれが返すただのオブジェクト(UI の1部分の説明)です。React はコンポーネントを呼んで要素を得て、要素を DOM に変えます。' },
        { q: 'なぜコンポーネントはルートを1つだけ返さなければならないのですか?', a: '関数が返せる値は1つです。兄弟のタグが複数あると値も複数になるので、フラグメントや要素で包みます。それは子を持つ1つのオブジェクトです。' }]
    },
    'props': {
      facts: [['props', 'React がコンポーネントに渡す、入力をまとめた1つのオブジェクト'],
        ['分割代入', '<code>function Card({ title, price })</code> は引数リストで props オブジェクトを分解する'],
        ['デフォルト値', '<code>{ size = \'md\' }</code> は props が undefined のときに使われる'],
        ['children', '開きタグと閉じタグの間の中身。props として渡される'],
        ['スプレッド', '<code>&lt;Input {...rest} /&gt;</code> は残りの props をすべて転送する']],
      pitfalls: ['props を書き換える(<code>props.items.push(x)</code>): 親のデータが黙って変わり、React が再描画しないことがあります。',
        '<code>useState(props.value)</code> で props を state にコピーし、後から props が変わっても反映されないと悩む。',
        '使わない props を何層にもわたって長々と渡す(prop drilling)。Context のレッスンを参照。',
        '波かっこを忘れる: <code>price="1200"</code> は数値ではなく<b>文字列</b> "1200" を渡します。'],
      uses: ['色、サイズ、ラベルを props で受け取る再利用可能な UI キット。',
        '<code>onSelect</code> のようなコールバックを渡し、子がユーザーの操作を親に伝えられるようにする。'],
      interview: [{ q: '子コンポーネントは自分の props を変更できますか?', a: 'できません。props は親が持つ読み取り専用の入力です。値を変えるには、親が自分の state を更新し、新しい props で子を再描画します。多くの場合、子が呼ぶコールバックがきっかけです。' },
        { q: 'children props は何のためにありますか?', a: 'コンポーネントのタグの間に入れた JSX を保持します。だから Card、Modal、Layout のような包む側は、中身が何かを知らなくても描画できます。' }]
    },
    'state-events': {
      facts: [['useState', '<code>[value, setValue]</code> を返す。値は再描画をまたいで残る'],
        ['setter', '更新をキューに入れて新しいレンダーを依頼する。今の変数は変わらない'],
        ['スナップショット', '各レンダーは固定された props、state、ハンドラーを持つ'],
        ['更新関数', '<code>setX(prev =&gt; prev + 1)</code> はキューにある最新の値から計算する'],
        ['バッチ処理', '1つのイベント内の複数の更新が1回の再描画になる(React 18 以降は自動)']],
      pitfalls: ['JSX の中でハンドラーを呼ぶ: <code>onClick={save()}</code> はレンダーのたびに実行されます。',
        'state をセットした直後に読んで新しい値を期待する: まだ古いスナップショットのままです。',
        'state のオブジェクトや配列を書き換える(<code>user.name = x; setUser(user)</code>): 参照が同じなので React が更新を飛ばすことがあります。コピーを作りましょう。',
        '条件分岐やループの中でフックを呼ぶ: フックは毎回のレンダーで同じ順番に実行されなければなりません。'],
      uses: ['トグル、カウンター、メニューの開閉、選択中のタブ、フォームの入力。',
        'ユーザーが変えられて、画面に反映すべきあらゆる値。'],
      interview: [{ q: 'setCount(count + 1) を3回呼んでも1しか増えないのはなぜですか?', a: '3回の呼び出しはすべて、このレンダーのスナップショットにある同じ count の値を読むので、どれも同じ数をセットするよう頼みます。更新関数の形 setCount(c => c + 1) を使えば、最新の値に更新が連なります。' },
        { q: 'コンポーネントが再描画される原因は何ですか?', a: '自分の state の変化、親の再描画、読んでいる context の変化です。state を同じ値(Object.is で比較)にセットした場合、React は処理を省けます。' }]
    },
    'lists-keys': {
      facts: [['map()', 'データの配列を JSX 要素の配列に変える'],
        ['key', '兄弟の中で項目を識別する文字列または数値'],
        ['リコンシリエーション(差分検出)', 'React が新旧の要素の木を比べ、DOM の何を変えるかを決めること'],
        ['安定した id', 'データから取る(データベースの id、作成時に作った UUID)。位置や乱数からは取らない'],
        ['範囲', 'key はアプリ全体ではなく、兄弟の中で一意であればよい']],
      pitfalls: ['並べ替え、絞り込み、編集があるリストで配列のインデックスを key にする。',
        'レンダー中に <code>Math.random()</code> や <code>Date.now()</code> で key を作る: 毎回すべての行がマウントし直されます。',
        'key を間違った要素に付ける: <code>map</code> が返すいちばん外側の要素に付けます。',
        '子の中で <code>key</code> を props として読めると思う: React が保持し、子には渡しません。'],
      uses: ['フィード、テーブル、チャットのメッセージ、検索結果、ショッピングカート。',
        '意図的にコンポーネントをリセットする: <code>&lt;Profile key={userId} /&gt;</code> でユーザーごとに新しいコンポーネントと新しい state になります。'],
      interview: [{ q: '配列のインデックスが key に向かないのはなぜですか?', a: 'インデックスが表すのは項目ではなく位置です。項目の挿入、削除、並べ替えがあると、同じインデックスが別の項目を指すので、React はその行に間違った state と DOM を残します。' },
        { q: 'key でコンポーネントをリセットするには?', a: 'key が変わると、React はそれを別のコンポーネントとして扱います。古いものを state ごとアンマウントし、新しいものをマウントします。' }]
    }
  });
})();
