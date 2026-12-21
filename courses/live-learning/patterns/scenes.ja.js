/* Design Patterns track — every pattern is a looping, code-synced live animation.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  var S = [];

  /* ======================= 1. Singleton ======================= */
  var client = function (k, name) {
    return I('c' + k, 30, 110 + k * 95, '<div class="hd">' + name + '</div>' +
      '<div class="field"><span>ref</span><b id="r' + k + '">?</b></div>', { w: 170, cls: 'card gray hidden' });
  };
  S.push({
    id: 'singleton', title: 'Singleton', pillar: '生成', file: 'Config.java',
    tag: 'クラスのインスタンスは<b>ちょうど 1 つ</b>で、要求するすべての人に共有されます。',
    code: [
      'class Config {',
      '    private static Config instance;',
      '    private Config() { }',
      '    public static Config getInstance() {',
      '        if (instance == null)',
      '            instance = new Config();',
      '        return instance;',
      '    }',
      '}',
      '',
      'Config a = Config.getInstance();',
      'Config b = Config.getInstance();',
      'Config c = Config.getInstance();',
      'new Config();   // ✗ compile error'
    ].join('\n'),
    html: svg(
      wire('w0', 'M 202 150 C 400 150, 420 224, 586 224') +
      wire('w1', 'M 202 245 C 400 245, 420 236, 586 236') +
      wire('w2', 'M 202 340 C 400 340, 420 248, 586 248')) +
      I('cls', 240, 30, '<div class="hd">class Config</div>' +
        '<div class="field"><span>static instance</span><b id="inst">null</b></div>' +
        '<div class="field"><span>Config()</span><i>private</i></div>', { w: 260, cls: 'card blueprint purple hidden' }) +
      client(0, 'クライアント A') + client(1, 'クライアント B') + client(2, 'クライアント C') +
      I('cnt', 600, 166, 'メモリ上のオブジェクト：<b id="n">1</b>', { cls: 'label hidden' }) +
      I('obj', 590, 196, '<div class="hd">Config @7F</div><div class="field"><span>theme</span><b>dark</b></div>', { w: 180, cls: 'card green hidden' }) +
      I('same', 618, 292, '✓ 同じオブジェクト', { cls: 'badge green hidden' }) +
      I('rogue', 560, 66, 'new Config()', { cls: 'chip big red hidden' }) +
      I('deny', 548, 116, '✕ コンストラクタは private', { cls: 'badge red hidden' }) +
      moral(396, 'Singleton：インスタンスは 1 つ、グローバルなアクセスポイントも 1 つ'),
    steps: [
      { line: [0, 1, 2], say: 'クラスは唯一のインスタンスのための <code>static</code> スロットを 1 つ持ち、コンストラクタを隠します。', run: function (a) { a.show('cls c0 c1 c2'); }, wait: 2600 },
      { line: [10, 3], say: 'クライアント A が <code>getInstance()</code> を呼びます…', run: function (a) { a.send('c0', 'cls', 'getInstance()'); a.later(750, function () { a.flash('cls'); }); }, wait: 1600 },
      { line: [4, 5], say: 'スロットは <code>null</code> なので、この<b>最初の</b>呼び出しでオブジェクトが生成されます。', run: function (a) {
        a.spawn('obj', 'cls'); a.set('inst', '@7F'); a.show('cnt');
      }, wait: 2200 },
      { line: 6, say: '…そしてその参照を返します。', run: function (a) {
        a.draw('w0'); a.later(600, function () { a.set('r0', '@7F'); });
      }, wait: 1900 },
      { line: [11, 6], say: 'クライアント B も要求します。スロットは埋まっているので、<b>同じ</b>オブジェクトを受け取ります。', run: function (a) {
        a.send('c1', 'cls', 'getInstance()');
        a.later(750, function () { a.flash('inst'); a.draw('w1'); a.flash('obj'); });
        a.later(1350, function () { a.set('r1', '@7F'); });
      }, wait: 2500 },
      { line: [12, 6], say: 'クライアント C も同じです。すべての参照が<b>1 つの</b>オブジェクトを指しています。', run: function (a) {
        a.send('c2', 'cls', 'getInstance()');
        a.later(750, function () { a.flash('inst'); a.draw('w2'); a.flash('obj'); });
        a.later(1350, function () { a.set('r2', '@7F'); a.show('same'); a.flash('n'); });
      }, wait: 2600 },
      { line: [13, 2], say: '外部から <code>new Config()</code> を呼ぶと？ コンストラクタが private なので<b>拒否</b>されます。', run: function (a) {
        a.show('rogue'); a.send('rogue', 'cls', 'new', 'bad');
        a.later(750, function () { a.flash('cls', 'shake'); a.show('deny'); });
      }, wait: 2600 },
      { say: '要求した全員が、まったく同じインスタンスを受け取ります。', run: function (a) { a.hide('same'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 2. Factory ======================= */
  var product = function (id, name, tone, shape) {
    return I(id, 85, 196, '<svg viewBox="0 0 120 96" width="120" height="96" aria-hidden="true">' + shape + '</svg>' +
      '<div class="pn">' + name + '</div>', { w: 140, cls: 'card prod ' + tone + ' hidden' });
  };
  S.push({
    id: 'factory', title: 'Factory', pillar: '生成', file: 'ShapeFactory.java',
    tag: '必要な<b>もの</b>を要求すれば、<b>どのクラス</b>を生成するかはファクトリが決めます。',
    code: [
      'interface Shape { void draw(); }',
      'class Circle implements Shape { ... }',
      'class Square implements Shape { ... }',
      '',
      'class ShapeFactory {',
      '    static Shape create(String type) {',
      '        return switch (type) {',
      '            case "circle" -> new Circle();',
      '            case "square" -> new Square();',
      '            default -> throw new',
      '            IllegalArgumentException();',
      '        };',
      '    }',
      '}',
      '',
      'Shape s = ShapeFactory.create("circle");',
      's.draw();',
      's = ShapeFactory.create("square");'
    ].join('\n'),
    html: svg() +
      I('ifc', 30, 26, '<div class="hd">«interface» Shape</div><div class="field"><span>draw()</span><i>知っているのはこれだけ</i></div>', { w: 250, cls: 'card blueprint purple hidden' }) +
      I('cli', 30, 125, '<div class="hd">Client</div><div class="field"><span>Shape s</span><b id="sv">null</b></div>', { w: 250, h: 250, cls: 'card gray hidden' }) +
      product('pc', 'Circle', 'red', '<circle id="pcs" class="shape red" cx="60" cy="48" r="38" pathLength="1"/>') +
      product('ps', 'Square', 'blue', '<rect id="pss" class="shape blue" x="22" y="10" width="76" height="76" rx="5" pathLength="1"/>') +
      I('fac', 325, 110, '<div class="hd">⚙ ShapeFactory</div><div class="sub">create(type)</div>' +
        '<div class="field" id="f0"><span>"circle"</span><i>→ new Circle()</i></div>' +
        '<div class="field" id="f1"><span>"square"</span><i>→ new Square()</i></div>' +
        '<div class="field" id="f2"><span>その他</span><i>→ エラー</i></div>', { w: 250, cls: 'card amber hidden' }) +
      I('kl', 612, 62, 'クライアントからは見えない', { cls: 'label hidden' }) +
      I('kc', 612, 90, '<div class="hd">class Circle</div><div class="sub">implements Shape</div>', { w: 160, cls: 'card blueprint red hidden' }) +
      I('ks', 612, 176, '<div class="hd">class Square</div><div class="sub">implements Shape</div>', { w: 160, cls: 'card blueprint blue hidden' }) +
      moral(396, 'Factory：クライアントは製品を要求するだけで、自分で <code>new</code> を呼ばない'),
    steps: [
      { line: [0, 1, 2], say: 'クライアントが知っているのは <b>Shape</b> インターフェースだけです。具象クラスは見えないままです。', run: function (a) { a.show('ifc cli kl kc ks'); }, wait: 2600 },
      { line: [4, 5, 6], say: '<b>ファクトリ</b>は、どのクラスを生成するかを決める唯一の場所です。', run: function (a) { a.show('fac'); }, wait: 2000 },
      { line: 15, say: 'クライアントが要求します：<code>create("circle")</code>。', run: function (a) {
        a.send('cli', 'fac', '"circle"'); a.later(750, function () { a.flash('fac'); });
      }, wait: 1700 },
      { line: 7, say: 'ファクトリは型を照合し、<code>new Circle()</code> を呼びます。', run: function (a) {
        a.add('f0', 'match glow'); a.add('kc', 'glow'); a.send('kc', 'fac', 'new Circle()', 'ok');
      }, wait: 2100 },
      { line: 15, say: 'オブジェクトを返します。型は単なる <b>Shape</b> です。', run: function (a) {
        a.rm('kc', 'glow'); a.spawn('pc', 'fac'); a.later(600, function () { a.set('sv', 'Shape 型'); });
      }, wait: 2100 },
      { line: 16, say: 'クライアントが一度も <code>Circle</code> と書かなくても、<code>s.draw()</code> が動作します。', run: function (a) { a.draw('pcs'); }, wait: 2200 },
      { line: [17, 8], say: '<code>"square"</code> を要求すると、同じ呼び出しで別の製品が返ってきます。', run: function (a) {
        a.rm('f0', 'match glow'); a.hide('pc'); a.send('cli', 'fac', '"square"');
        a.later(750, function () { a.add('f1', 'match glow'); a.add('ks', 'glow'); });
        a.later(1200, function () { a.spawn('ps', 'fac'); a.flash('sv'); });
        a.later(1800, function () { a.rm('ks', 'glow'); a.draw('pss'); });
      }, wait: 3000 },
      { say: '生成ロジックは 1 か所にまとまり、クライアントのコードは変わりません。', run: function (a) { a.rm('f1', 'match glow'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 3. Observer ======================= */
  var obsv = [['ph', '📱 スマホ'], ['tv', '📺 テレビ'], ['web', '💻 Web']];
  S.push({
    id: 'observer', title: 'Observer', pillar: '振る舞い', file: 'Station.java',
    tag: '購読者は一度登録するだけで、状態が変わるたびに全員へ<b>プッシュ</b>されます。',
    code: [
      'interface Observer { void update(int t); }',
      'class Station {',
      '    List<Observer> subs = new ArrayList<>();',
      '    void subscribe(Observer o) {',
      '        subs.add(o);',
      '    }',
      '    void unsubscribe(Observer o) {',
      '        subs.remove(o);',
      '    }',
      '    void setTemp(int t) {',
      '        for (Observer o : subs)',
      '            o.update(t);  // notify',
      '    }',
      '}',
      'st.subscribe(phone);',
      'st.subscribe(tv); st.subscribe(web);',
      'st.setTemp(25);',
      'st.unsubscribe(tv);',
      'st.setTemp(30);'
    ].join('\n'),
    html: svg(
      wire('w-ph', 'M 282 182 C 410 182, 410 90, 536 90') +
      wire('w-tv', 'M 282 192 C 410 192, 410 205, 536 205') +
      wire('w-web', 'M 282 202 C 410 202, 410 320, 536 320')) +
      I('st', 40, 120, '<div class="hd">Station（サブジェクト）</div>' +
        '<div class="field"><span>temp</span><b id="temp">20°</b></div>' +
        '<div class="subs-l">subscribers</div><div class="row subs">' +
        obsv.map(function (o) { return '<span class="chip gray hidden" id="s-' + o[0] + '">' + o[1].split(' ')[0] + '</span>'; }).join('') +
        '</div>', { w: 240, cls: 'card blue hidden' }) +
      I('ntf', 92, 290, '📣 全員に通知', { cls: 'badge amber hidden' }) +
      obsv.map(function (o, k) {
        return I('o-' + o[0], 540, 50 + k * 115, '<div class="hd">' + o[1] + '</div><div class="field"><span>表示</span><b id="v-' + o[0] + '">–</b></div>', { w: 220, cls: 'card gray hidden' });
      }).join('') +
      moral(396, 'Observer：一度の変更が、すべての購読者に伝わる'),
    steps: [
      { line: [1, 2], say: '<b>サブジェクト</b>は購読者のリストを持っています。今は空です。', run: function (a) { a.show('st'); }, wait: 2200 },
      { line: [14, 4], say: '📱 スマホが<b>購読</b>し、リストに追加されます。', run: function (a) {
        a.show('o-ph'); a.send('o-ph', 'st', 'subscribe');
        a.later(750, function () { a.show('s-ph'); a.draw('w-ph'); });
      }, wait: 2000 },
      { line: [15, 4], say: 'テレビと Web も購読します。', run: function (a) {
        a.show('o-tv o-web'); a.send('o-tv', 'st', 'subscribe'); a.send('o-web', 'st', 'subscribe');
        a.later(750, function () { a.show('s-tv s-web'); a.draw('w-tv w-web'); });
      }, wait: 2100 },
      { line: [16, 9], say: '状態が変わります：<code>setTemp(25)</code>。', run: function (a) { a.set('temp', '25°'); a.flash('st'); }, wait: 1700 },
      { line: [10, 11], say: 'サブジェクトはリストを順に回り、すべての購読者に<b>通知</b>します。', run: function (a) {
        a.show('ntf');
        obsv.forEach(function (o) { a.send('temp', 'o-' + o[0], '25°', 'ok'); });
        a.later(750, function () { a.set('v-ph v-tv v-web', '25°'); });
      }, wait: 2400 },
      { line: [17, 7], say: '📺 テレビが<b>購読を解除</b>し、リストから外れます。', run: function (a) {
        a.hide('ntf'); a.send('o-tv', 'st', 'unsubscribe', 'bad');
        a.later(750, function () { a.hide('s-tv'); a.rm('w-tv', 'drawn'); a.add('o-tv', 'dim'); });
        a.later(1300, function () { a.css('s-tv', 'display', 'none'); });
      }, wait: 2300 },
      { line: [18, 10, 11], say: '次の変更は現在の購読者<b>だけ</b>に届きます。テレビは 25° のままです。', run: function (a) {
        a.set('temp', '30°'); a.show('ntf');
        a.later(300, function () { a.send('temp', 'o-ph', '30°', 'ok'); a.send('temp', 'o-web', '30°', 'ok'); });
        a.later(1050, function () { a.set('v-ph v-web', '30°'); });
      }, wait: 2700 },
      { say: 'サブジェクトは誰が聞いているかを知る必要はありません。リストに誰がいるかだけです。', run: function (a) { a.hide('ntf'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 4. Strategy ======================= */
  var carts = [['car', '🚗', '車', 'red', 45], ['bike', '🚲', '自転車', 'green', 152], ['walk', '🚶', '徒歩', 'amber', 259]];
  var SLOT = [152, 154];
  var routes = {
    car: 'M40 250 V150 H180 V50 H320',
    bike: 'M40 250 H130 V110 H260 V50 H320',
    walk: 'M40 250 C 120 232, 220 120, 320 50'
  };
  var results = { car: '🚗 12 分 · 幹線道路', bike: '🚲 21 分 · 自転車レーン', walk: '🚶 35 分 · 公園を通り抜ける' };
  var mapSvg = '<svg viewBox="0 0 366 296" width="366" height="296" aria-hidden="true">' +
    ['M20 250 H346', 'M20 150 H346', 'M20 50 H346', 'M40 20 V276', 'M180 20 V276', 'M320 20 V276', 'M130 250 V110 H260 V50'].map(function (d) {
      return '<path class="street" d="' + d + '"/>';
    }).join('') +
    '<rect class="park" x="92" y="158" width="150" height="72" rx="14"/><text class="park-t" x="104" y="222">公園</text>' +
    carts.map(function (c) { return '<path id="rt-' + c[0] + '" class="route ' + c[3] + '" d="' + routes[c[0]] + '" pathLength="1"/>'; }).join('') +
    '<circle class="pin" cx="40" cy="250" r="8"/><text class="pin-t" x="54" y="272">home</text>' +
    '<circle class="pin" cx="320" cy="50" r="8"/><text class="pin-t" x="268" y="32">office</text></svg>';
  var plugIn = function (a, k) {
    carts.forEach(function (c, j) {
      if (j === k) { a.move('k-' + c[0], SLOT[0], SLOT[1]); a.add('k-' + c[0], 'glow'); }
      else { a.move('k-' + c[0], c[4], 305); a.rm('k-' + c[0], 'glow'); }
    });
    a.text('sock', '');
  };
  var routeStep = function (k) {
    var c = carts[k];
    return function (a) {
      carts.forEach(function (o, j) { if (j !== k) a.add('rt-' + o[0], 'old'); });
      a.send('sock', [600, 200], 'build()');
      a.later(700, function () { a.draw('rt-' + c[0]); });
      a.later(1500, function () { a.set('res-t', results[c[0]]); a.show('res'); });
    };
  };
  S.push({
    id: 'strategy', title: '戦略', pillar: '振る舞い', file: 'Navigator.java',
    tag: '実行時に別の<b>アルゴリズム</b>を差し込みます。それを使うコードは一切変わりません。',
    code: [
      'interface Strategy { Route build(Trip t); }',
      'class Car  implements Strategy { ... }',
      'class Bike implements Strategy { ... }',
      'class Walk implements Strategy { ... }',
      'class Navigator {',
      '    private Strategy strategy;',
      '    void setStrategy(Strategy s) {',
      '        strategy = s;',
      '    }',
      '    Route route(Trip t) {',
      '        return strategy.build(t);',
      '    }',
      '}',
      'nav.setStrategy(new Car());',
      'nav.route(trip);',
      'nav.setStrategy(new Bike());',
      'nav.route(trip);',
      'nav.setStrategy(new Walk());',
      'nav.route(trip);'
    ].join('\n'),
    html: svg() +
      I('nav', 30, 40, '<div class="hd">Navigator（コンテキスト）</div>' +
        '<div class="field"><span>route(trip)</span><i>→ strategy.build()</i></div>', { w: 340, h: 200, cls: 'card blue hidden' }) +
      I('sock', 90, 145, 'empty strategy slot', { w: 220, h: 70, cls: 'socket hidden' }) +
      I('tray', 30, 268, '<span class="region-l">interchangeable strategies</span>', { w: 340, h: 110, cls: 'region hidden' }) +
      I('map', 410, 44, mapSvg, { w: 370, h: 300, cls: 'card map gray hidden' }) +
      I('res', 420, 352, '<span id="res-t"></span>', { cls: 'chip big hidden' }) +
      carts.map(function (c) {
        return I('k-' + c[0], c[4], 305, '<span class="ic">' + c[1] + '</span>' + c[2], { w: 96, h: 52, cls: 'card cart ' + c[3] + ' hidden' });
      }).join('') +
      moral(396, 'Strategy：アルゴリズムを差し替え、コンテキストは変えない'),
    steps: [
      { line: [4, 5], say: '<b>Navigator</b> にはルート戦略用のスロットがあり、どれが入るかは気にしません。', run: function (a) {
        a.show('nav sock tray map k-car k-bike k-walk');
      }, wait: 2500 },
      { line: [13, 7], say: '<b>車</b>を差し込みます。', run: function (a) { plugIn(a, 0); }, wait: 1600 },
      { line: [14, 10], say: '<code>route()</code> は差し込まれた戦略に委譲するだけです → 幹線道路。', run: routeStep(0), wait: 2700 },
      { line: [15, 7], say: '実行時に<b>自転車</b>へ差し替えます。呼び出し 1 回です。', run: function (a) { a.hide('res'); plugIn(a, 1); }, wait: 1600 },
      { line: [16, 10], say: '同じ <code>route()</code> の呼び出しで、別のアルゴリズム → 自転車レーン。', run: routeStep(1), wait: 2700 },
      { line: [17, 7], say: '<b>徒歩</b>に差し替えます。', run: function (a) { a.hide('res'); plugIn(a, 2); }, wait: 1600 },
      { line: [18, 10], say: '…公園を通る近道です。<code>Navigator</code> 自体は一度も変わっていません。', run: routeStep(2), wait: 2900 },
      { line: [4, 5, 6, 7, 8, 9, 10, 11, 12], say: '各アルゴリズムはそれぞれのクラスにあり、コンテキストはそのうち 1 つを保持するだけです。', run: function (a) { a.hide('res'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 5. Decorator ======================= */
  S.push({
    id: 'decorator', title: 'Decorator', pillar: '構造', file: 'Coffee.java',
    tag: '振る舞いを追加する層でオブジェクトを包みます。どの層も元のオブジェクトと同じに見えます。',
    code: [
      'interface Coffee { double cost(); }',
      'class SimpleCoffee implements Coffee {',
      '    public double cost() { return 2.00; }',
      '}',
      'class Milk implements Coffee {',
      '    private final Coffee inner;',
      '    Milk(Coffee c) { inner = c; }',
      '    public double cost() {',
      '        return inner.cost() + 0.50;',
      '    }',
      '}',
      '// Sugar: same shape, adds 0.20',
      '',
      'Coffee c = new SimpleCoffee();',
      'c = new Milk(c);',
      'c = new Sugar(c);',
      'c.cost();   // 2.70'
    ].join('\n'),
    html: svg() +
      I('caller', 20, 24, 'c.cost()', { cls: 'chip big purple hidden' }) +
      I('r2', 85, 70, '<span class="ring-l" id="r2l">砂糖 <i>+0.20</i></span>', { w: 290, h: 290, cls: 'ring purple hidden' }) +
      I('r1', 130, 115, '<span class="ring-l" id="r1l">ミルク <i>+0.50</i></span>', { w: 200, h: 200, cls: 'ring blue hidden' }) +
      I('r0', 175, 160, '<span class="ic">☕</span><span class="ring-l" id="r0l">コーヒー</span>', { w: 110, h: 110, cls: 'ring core amber hidden' }) +
      I('v0', 200, 240, '2.00', { w: 60, cls: 'vtag amber hidden' }) +
      I('v1', 200, 282, '2.50', { w: 60, cls: 'vtag blue hidden' }) +
      I('v2', 200, 327, '2.70', { w: 60, cls: 'vtag purple hidden' }) +
      I('rcpt', 470, 80, '<div class="hd">receipt</div>' +
        '<div class="field hidden" id="l0"><span>SimpleCoffee</span><b>2.00</b></div>' +
        '<div class="field hidden" id="l1"><span>+ ミルク</span><b>0.50</b></div>' +
        '<div class="field hidden" id="l2"><span>+ 砂糖</span><b>0.20</b></div>' +
        '<div class="field tot hidden" id="l3"><span>cost()</span><b>2.70</b></div>', { w: 290, cls: 'card gray hidden' }) +
      I('lg', 470, 276, '呼び出しは<b>内側へ</b>進み &rarr; 価格は<b>外側へ</b>戻る', { cls: 'label hidden' }) +
      moral(396, 'Decorator：包むことで、層ごとに振る舞いを追加する'),
    steps: [
      { line: [0, 1, 2], say: 'プレーンなコーヒー：<code>cost()</code> は 2.00 を返します。', run: function (a) { a.show('r0'); }, wait: 2000 },
      { line: [14, 4, 5, 6], say: '<b>ミルク</b>で包みます。まだ <code>Coffee</code> ですが、周りに層が 1 つ付きました。', run: function (a) { a.show('r1'); }, wait: 2300 },
      { line: 15, say: 'それを<b>砂糖</b>で包みます。呼び出し側からは相変わらず <code>Coffee</code> にしか見えません。', run: function (a) { a.show('r2'); }, wait: 2200 },
      { line: 16, say: '<code>c.cost()</code> は<b>一番外側</b>の層に対して呼ばれます。', run: function (a) {
        a.show('caller lg'); a.send('caller', 'r2l', 'cost()');
      }, wait: 1600 },
      { line: [7, 8], say: '各層はまず内側の層に尋ねます：<code>inner.cost()</code>…', run: function (a) {
        a.send('r2l', 'r1l', 'cost()'); a.later(800, function () { a.send('r1l', 'r0l', 'cost()'); });
      }, wait: 2000 },
      { line: 2, say: '…中心が答えるまで：<b>2.00</b>。', run: function (a) { a.show('rcpt v0 l0'); a.flash('v0'); }, wait: 1700 },
      { line: 8, say: '戻る途中で、ミルクが 0.50 を加えます → <b>2.50</b>。', run: function (a) {
        a.send('v0', 'v1', '2.00'); a.later(750, function () { a.show('v1 l1'); a.flash('v1'); });
      }, wait: 1900 },
      { line: [11, 16], say: '砂糖が 0.20 を加え → <b>2.70</b> が呼び出し側に返ります。', run: function (a) {
        a.send('v1', 'v2', '2.50');
        a.later(750, function () { a.show('v2 l2'); a.flash('v2'); a.send('v2', 'caller', '2.70', 'ok'); });
        a.later(1500, function () { a.show('l3'); a.flash('l3', 'changed'); });
      }, wait: 2600 },
      { say: 'どんなラッパーでも任意の順序で重ねられます。組み合わせごとのサブクラスは不要です。', run: function (a) { a.hide('lg'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 6. Adapter ======================= */
  var USBC = '<svg width="30" height="18" viewBox="0 0 30 18" aria-hidden="true"><rect class="hd-shape" x="1.5" y="1.5" width="27" height="15" rx="7.5"/><rect class="hd-pin" x="8" y="7" width="14" height="4" rx="2"/></svg>';
  var MICRO = '<svg width="26" height="16" viewBox="0 0 26 16" aria-hidden="true"><path class="hd-shape" d="M1.5 1.5 H24.5 L20 14.5 H6 Z"/></svg>';
  S.push({
    id: 'adapter', title: 'Adapter', pillar: '構造', file: 'MicroAdapter.java',
    tag: '互換性のない 2 つのインターフェースを連携させます。<b>どちらの側も変更せずに</b>。',
    code: [
      'interface UsbC {   // client expects',
      '    void chargeUsbC();',
      '}',
      'class OldPhone {   // legacy, can\'t edit',
      '    void chargeMicro() { ... }',
      '}',
      'class MicroAdapter implements UsbC {',
      '    private final OldPhone phone;',
      '    MicroAdapter(OldPhone p) { phone = p; }',
      '    public void chargeUsbC() {',
      '        phone.chargeMicro();   // translate',
      '    }',
      '}',
      '',
      'UsbC port = new MicroAdapter(oldPhone);',
      'port.chargeUsbC();'
    ].join('\n'),
    html: svg() +
      I('cli', 30, 140, '<div class="hd">Laptop（クライアント）</div><div class="who">💻</div>' +
        '<div class="field"><span>対応</span><b>UsbC</b></div>', { w: 190, cls: 'card blue hidden' }) +
      I('ph', 580, 140, '<div class="hd">OldPhone（レガシー）</div><div class="who">📱</div>' +
        '<div class="field"><span>対応</span><b>Micro</b></div><div class="batt"><i id="bfill"></i></div>', { w: 190, cls: 'card gray hidden' }) +
      I('ad', 320, 160, '<div class="hd">MicroAdapter</div><div class="ad-io"><span>UsbC 入力</span><span>Micro 出力</span></div>', { w: 160, h: 92, cls: 'card amber hidden' }) +
      I('portM', 565, 194, '<svg width="30" height="22" viewBox="0 0 30 22" aria-hidden="true"><path class="port-shape" d="M2 2 H28 L22 20 H8 Z"/></svg>', { cls: 'port gray hidden' }) +
      I('plugC', 218, 195, '<i class="cable"></i>' + USBC, { w: 62, h: 18, cls: 'plug blue hidden' }) +
      I('plugM', 478, 197, '<i class="cable"></i>' + MICRO, { w: 30, h: 16, cls: 'plug amber hidden' }) +
      I('lc', 226, 168, 'USB-C', { cls: 'label hidden' }) +
      I('lm', 504, 168, 'Micro-USB', { cls: 'label hidden' }) +
      I('nofit', 395, 140, '✕ 合わない', { cls: 'badge red hidden' }) +
      I('tr', 292, 272, 'chargeUsbC() → chargeMicro()', { cls: 'badge amber hidden' }) +
      I('bolt', 636, 310, '⚡ 充電中', { cls: 'badge green hidden' }) +
      moral(396, 'Adapter：あるインターフェースを別のインターフェースに変換する'),
    steps: [
      { line: [0, 1, 2], say: 'クライアントは <b>UsbC</b> にしか対応していません。<code>chargeUsbC()</code> を呼びたいのです。', run: function (a) { a.show('cli plugC lc'); }, wait: 2300 },
      { line: [3, 4], say: 'レガシーのスマホは <b>Micro-USB</b> にしか対応しておらず、そのコードは変更できません。', run: function (a) { a.show('ph portM lm'); }, wait: 2300 },
      { line: [1, 4], say: '直接つなぐと？ インターフェースが違うので<b>合いません</b>。', run: function (a) {
        a.css('plugC', 'width', '346px');
        a.later(700, function () { a.flash('plugC', 'shake'); a.show('nofit'); a.add('portM', 'red'); });
        a.later(1500, function () { a.css('plugC', 'width', '62px'); });
      }, wait: 2600 },
      { line: [6, 7, 8], say: '<b>アダプター</b>の出番です。<code>UsbC</code> を実装し、古いスマホを包みます。', run: function (a) {
        a.hide('nofit'); a.rm('portM', 'red'); a.show('ad');
        a.later(600, function () { a.css('plugC', 'width', '114px'); a.show('plugM'); a.css('plugM', 'width', '98px'); });
      }, wait: 2400 },
      { line: [14, 15], say: 'クライアントは <code>chargeUsbC()</code> を呼びます。アダプターがあることはまったく知りません。', run: function (a) {
        a.send('cli', 'ad', 'chargeUsbC()'); a.later(750, function () { a.flash('ad'); a.add('ad', 'glow'); });
      }, wait: 1900 },
      { line: [9, 10], say: 'アダプターが呼び出しを <code>chargeMicro()</code> に<b>変換</b>します。', run: function (a) {
        a.show('tr'); a.send('ad', 'ph', 'chargeMicro()', 'ok');
      }, wait: 1900 },
      { line: 4, say: '古いスマホが充電されます。どちらの側も変更されていません。', run: function (a) {
        a.rm('ad', 'glow'); a.add('bfill', 'full'); a.add('ph', 'green glow'); a.show('bolt');
      }, wait: 2400 },
      { say: '古いコードは、クライアントが期待するインターフェースの背後で動き続けます。', run: function (a) { a.rm('ph', 'glow'); a.hide('tr bolt'); a.show('moral'); }, wait: 3400 }
    ]
  });

  window.PATTERN_SCENES = S;
})();
