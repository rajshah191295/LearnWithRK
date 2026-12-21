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
    id: 'singleton', title: 'Singleton', pillar: 'Creational', file: 'Config.java',
    tag: 'Exactly <b>one</b> instance of a class, shared by everyone who asks for it.',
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
      client(0, 'Client A') + client(1, 'Client B') + client(2, 'Client C') +
      I('cnt', 600, 166, 'objects in memory: <b id="n">1</b>', { cls: 'label hidden' }) +
      I('obj', 590, 196, '<div class="hd">Config @7F</div><div class="field"><span>theme</span><b>dark</b></div>', { w: 180, cls: 'card green hidden' }) +
      I('same', 618, 292, '✓ same object', { cls: 'badge green hidden' }) +
      I('rogue', 560, 66, 'new Config()', { cls: 'chip big red hidden' }) +
      I('deny', 548, 116, '✕ constructor is private', { cls: 'badge red hidden' }) +
      moral(396, 'Singleton: one instance, one global access point'),
    steps: [
      { line: [0, 1, 2], say: 'The class keeps one <code>static</code> slot for its only instance — and hides its constructor.', run: function (a) { a.show('cls c0 c1 c2'); }, wait: 2600 },
      { line: [10, 3], say: 'Client A calls <code>getInstance()</code>…', run: function (a) { a.send('c0', 'cls', 'getInstance()'); a.later(750, function () { a.flash('cls'); }); }, wait: 1600 },
      { line: [4, 5], say: 'The slot is <code>null</code>, so this <b>first</b> call creates the object.', run: function (a) {
        a.spawn('obj', 'cls'); a.set('inst', '@7F'); a.show('cnt');
      }, wait: 2200 },
      { line: 6, say: '…and returns a reference to it.', run: function (a) {
        a.draw('w0'); a.later(600, function () { a.set('r0', '@7F'); });
      }, wait: 1900 },
      { line: [11, 6], say: 'Client B asks too — the slot is full, so it gets the <b>same</b> object.', run: function (a) {
        a.send('c1', 'cls', 'getInstance()');
        a.later(750, function () { a.flash('inst'); a.draw('w1'); a.flash('obj'); });
        a.later(1350, function () { a.set('r1', '@7F'); });
      }, wait: 2500 },
      { line: [12, 6], say: 'Client C: same again. Every reference points at <b>one</b> object.', run: function (a) {
        a.send('c2', 'cls', 'getInstance()');
        a.later(750, function () { a.flash('inst'); a.draw('w2'); a.flash('obj'); });
        a.later(1350, function () { a.set('r2', '@7F'); a.show('same'); a.flash('n'); });
      }, wait: 2600 },
      { line: [13, 2], say: 'Calling <code>new Config()</code> from outside? <b>Refused</b> — the constructor is private.', run: function (a) {
        a.show('rogue'); a.send('rogue', 'cls', 'new', 'bad');
        a.later(750, function () { a.flash('cls', 'shake'); a.show('deny'); });
      }, wait: 2600 },
      { say: 'Everyone who asks gets the very same instance.', run: function (a) { a.hide('same'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 2. Factory ======================= */
  var product = function (id, name, tone, shape) {
    return I(id, 85, 196, '<svg viewBox="0 0 120 96" width="120" height="96" aria-hidden="true">' + shape + '</svg>' +
      '<div class="pn">' + name + '</div>', { w: 140, cls: 'card prod ' + tone + ' hidden' });
  };
  S.push({
    id: 'factory', title: 'Factory', pillar: 'Creational', file: 'ShapeFactory.java',
    tag: 'Ask for <b>what</b> you need; the factory decides <b>which class</b> to build.',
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
      I('ifc', 30, 26, '<div class="hd">«interface» Shape</div><div class="field"><span>draw()</span><i>all it knows</i></div>', { w: 250, cls: 'card blueprint purple hidden' }) +
      I('cli', 30, 125, '<div class="hd">Client</div><div class="field"><span>Shape s</span><b id="sv">null</b></div>', { w: 250, h: 250, cls: 'card gray hidden' }) +
      product('pc', 'Circle', 'red', '<circle id="pcs" class="shape red" cx="60" cy="48" r="38" pathLength="1"/>') +
      product('ps', 'Square', 'blue', '<rect id="pss" class="shape blue" x="22" y="10" width="76" height="76" rx="5" pathLength="1"/>') +
      I('fac', 325, 110, '<div class="hd">⚙ ShapeFactory</div><div class="sub">create(type)</div>' +
        '<div class="field" id="f0"><span>"circle"</span><i>→ new Circle()</i></div>' +
        '<div class="field" id="f1"><span>"square"</span><i>→ new Square()</i></div>' +
        '<div class="field" id="f2"><span>other</span><i>→ error</i></div>', { w: 250, cls: 'card amber hidden' }) +
      I('kl', 612, 62, 'hidden from the client', { cls: 'label hidden' }) +
      I('kc', 612, 90, '<div class="hd">class Circle</div><div class="sub">implements Shape</div>', { w: 160, cls: 'card blueprint red hidden' }) +
      I('ks', 612, 176, '<div class="hd">class Square</div><div class="sub">implements Shape</div>', { w: 160, cls: 'card blueprint blue hidden' }) +
      moral(396, 'Factory: clients ask for a product, never call <code>new</code> on it'),
    steps: [
      { line: [0, 1, 2], say: 'The client only knows the <b>Shape</b> interface — the concrete classes stay out of sight.', run: function (a) { a.show('ifc cli kl kc ks'); }, wait: 2600 },
      { line: [4, 5, 6], say: 'A <b>factory</b> is the one place that decides which class to build.', run: function (a) { a.show('fac'); }, wait: 2000 },
      { line: 15, say: 'The client asks: <code>create("circle")</code>.', run: function (a) {
        a.send('cli', 'fac', '"circle"'); a.later(750, function () { a.flash('fac'); });
      }, wait: 1700 },
      { line: 7, say: 'The factory matches the type and calls <code>new Circle()</code>.', run: function (a) {
        a.add('f0', 'match glow'); a.add('kc', 'glow'); a.send('kc', 'fac', 'new Circle()', 'ok');
      }, wait: 2100 },
      { line: 15, say: 'It hands the object back — typed as a plain <b>Shape</b>.', run: function (a) {
        a.rm('kc', 'glow'); a.spawn('pc', 'fac'); a.later(600, function () { a.set('sv', 'a Shape'); });
      }, wait: 2100 },
      { line: 16, say: '<code>s.draw()</code> works without the client ever naming <code>Circle</code>.', run: function (a) { a.draw('pcs'); }, wait: 2200 },
      { line: [17, 8], say: 'Ask for <code>"square"</code> — same call, a different product comes back.', run: function (a) {
        a.rm('f0', 'match glow'); a.hide('pc'); a.send('cli', 'fac', '"square"');
        a.later(750, function () { a.add('f1', 'match glow'); a.add('ks', 'glow'); });
        a.later(1200, function () { a.spawn('ps', 'fac'); a.flash('sv'); });
        a.later(1800, function () { a.rm('ks', 'glow'); a.draw('pss'); });
      }, wait: 3000 },
      { say: 'Creation logic lives in one place; client code stays the same.', run: function (a) { a.rm('f1', 'match glow'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 3. Observer ======================= */
  var obsv = [['ph', '📱 Phone'], ['tv', '📺 TV'], ['web', '💻 Web']];
  S.push({
    id: 'observer', title: 'Observer', pillar: 'Behavioral', file: 'Station.java',
    tag: 'Subscribers register once; every state change is <b>pushed</b> to all of them.',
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
      I('st', 40, 120, '<div class="hd">Station (subject)</div>' +
        '<div class="field"><span>temp</span><b id="temp">20°</b></div>' +
        '<div class="subs-l">subscribers</div><div class="row subs">' +
        obsv.map(function (o) { return '<span class="chip gray hidden" id="s-' + o[0] + '">' + o[1].split(' ')[0] + '</span>'; }).join('') +
        '</div>', { w: 240, cls: 'card blue hidden' }) +
      I('ntf', 92, 290, '📣 notify all', { cls: 'badge amber hidden' }) +
      obsv.map(function (o, k) {
        return I('o-' + o[0], 540, 50 + k * 115, '<div class="hd">' + o[1] + '</div><div class="field"><span>shows</span><b id="v-' + o[0] + '">–</b></div>', { w: 220, cls: 'card gray hidden' });
      }).join('') +
      moral(396, 'Observer: change once, every subscriber hears about it'),
    steps: [
      { line: [1, 2], say: 'The <b>subject</b> keeps a list of subscribers — empty for now.', run: function (a) { a.show('st'); }, wait: 2200 },
      { line: [14, 4], say: '📱 Phone <b>subscribes</b> — it is added to the list.', run: function (a) {
        a.show('o-ph'); a.send('o-ph', 'st', 'subscribe');
        a.later(750, function () { a.show('s-ph'); a.draw('w-ph'); });
      }, wait: 2000 },
      { line: [15, 4], say: 'TV and Web subscribe too.', run: function (a) {
        a.show('o-tv o-web'); a.send('o-tv', 'st', 'subscribe'); a.send('o-web', 'st', 'subscribe');
        a.later(750, function () { a.show('s-tv s-web'); a.draw('w-tv w-web'); });
      }, wait: 2100 },
      { line: [16, 9], say: 'The state changes: <code>setTemp(25)</code>.', run: function (a) { a.set('temp', '25°'); a.flash('st'); }, wait: 1700 },
      { line: [10, 11], say: 'The subject loops over its list and <b>notifies</b> every subscriber.', run: function (a) {
        a.show('ntf');
        obsv.forEach(function (o) { a.send('temp', 'o-' + o[0], '25°', 'ok'); });
        a.later(750, function () { a.set('v-ph v-tv v-web', '25°'); });
      }, wait: 2400 },
      { line: [17, 7], say: '📺 TV <b>unsubscribes</b> — it leaves the list.', run: function (a) {
        a.hide('ntf'); a.send('o-tv', 'st', 'unsubscribe', 'bad');
        a.later(750, function () { a.hide('s-tv'); a.rm('w-tv', 'drawn'); a.add('o-tv', 'dim'); });
        a.later(1300, function () { a.css('s-tv', 'display', 'none'); });
      }, wait: 2300 },
      { line: [18, 10, 11], say: 'The next change reaches <b>only</b> current subscribers — TV stays at 25°.', run: function (a) {
        a.set('temp', '30°'); a.show('ntf');
        a.later(300, function () { a.send('temp', 'o-ph', '30°', 'ok'); a.send('temp', 'o-web', '30°', 'ok'); });
        a.later(1050, function () { a.set('v-ph v-web', '30°'); });
      }, wait: 2700 },
      { say: 'The subject never needs to know who is listening — just who is on the list.', run: function (a) { a.hide('ntf'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 4. Strategy ======================= */
  var carts = [['car', '🚗', 'Car', 'red', 45], ['bike', '🚲', 'Bike', 'green', 152], ['walk', '🚶', 'Walk', 'amber', 259]];
  var SLOT = [152, 154];
  var routes = {
    car: 'M40 250 V150 H180 V50 H320',
    bike: 'M40 250 H130 V110 H260 V50 H320',
    walk: 'M40 250 C 120 232, 220 120, 320 50'
  };
  var results = { car: '🚗 12 min · main roads', bike: '🚲 21 min · bike lanes', walk: '🚶 35 min · through the park' };
  var mapSvg = '<svg viewBox="0 0 366 296" width="366" height="296" aria-hidden="true">' +
    ['M20 250 H346', 'M20 150 H346', 'M20 50 H346', 'M40 20 V276', 'M180 20 V276', 'M320 20 V276', 'M130 250 V110 H260 V50'].map(function (d) {
      return '<path class="street" d="' + d + '"/>';
    }).join('') +
    '<rect class="park" x="92" y="158" width="150" height="72" rx="14"/><text class="park-t" x="104" y="222">PARK</text>' +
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
    id: 'strategy', title: 'Strategy', pillar: 'Behavioral', file: 'Navigator.java',
    tag: 'Plug in a different <b>algorithm</b> at runtime — the code that uses it never changes.',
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
      I('nav', 30, 40, '<div class="hd">Navigator (context)</div>' +
        '<div class="field"><span>route(trip)</span><i>→ strategy.build()</i></div>', { w: 340, h: 200, cls: 'card blue hidden' }) +
      I('sock', 90, 145, 'empty strategy slot', { w: 220, h: 70, cls: 'socket hidden' }) +
      I('tray', 30, 268, '<span class="region-l">interchangeable strategies</span>', { w: 340, h: 110, cls: 'region hidden' }) +
      I('map', 410, 44, mapSvg, { w: 370, h: 300, cls: 'card map gray hidden' }) +
      I('res', 420, 352, '<span id="res-t"></span>', { cls: 'chip big hidden' }) +
      carts.map(function (c) {
        return I('k-' + c[0], c[4], 305, '<span class="ic">' + c[1] + '</span>' + c[2], { w: 96, h: 52, cls: 'card cart ' + c[3] + ' hidden' });
      }).join('') +
      moral(396, 'Strategy: swap the algorithm, keep the context unchanged'),
    steps: [
      { line: [4, 5], say: 'The <b>Navigator</b> has a slot for a route strategy — and doesn’t care which one.', run: function (a) {
        a.show('nav sock tray map k-car k-bike k-walk');
      }, wait: 2500 },
      { line: [13, 7], say: 'Plug in <b>Car</b>.', run: function (a) { plugIn(a, 0); }, wait: 1600 },
      { line: [14, 10], say: '<code>route()</code> simply delegates to the plugged-in strategy → main roads.', run: routeStep(0), wait: 2700 },
      { line: [15, 7], say: 'Swap in <b>Bike</b> at runtime — one call.', run: function (a) { a.hide('res'); plugIn(a, 1); }, wait: 1600 },
      { line: [16, 10], say: 'Same <code>route()</code> call, a different algorithm → bike lanes.', run: routeStep(1), wait: 2700 },
      { line: [17, 7], say: 'Swap in <b>Walk</b>.', run: function (a) { a.hide('res'); plugIn(a, 2); }, wait: 1600 },
      { line: [18, 10], say: '…a shortcut through the park. <code>Navigator</code> itself never changed.', run: routeStep(2), wait: 2900 },
      { line: [4, 5, 6, 7, 8, 9, 10, 11, 12], say: 'Each algorithm lives in its own class; the context just holds one.', run: function (a) { a.hide('res'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 5. Decorator ======================= */
  S.push({
    id: 'decorator', title: 'Decorator', pillar: 'Structural', file: 'Coffee.java',
    tag: 'Wrap an object in layers that add behaviour — each layer looks just like the original.',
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
      I('r2', 85, 70, '<span class="ring-l" id="r2l">Sugar <i>+0.20</i></span>', { w: 290, h: 290, cls: 'ring purple hidden' }) +
      I('r1', 130, 115, '<span class="ring-l" id="r1l">Milk <i>+0.50</i></span>', { w: 200, h: 200, cls: 'ring blue hidden' }) +
      I('r0', 175, 160, '<span class="ic">☕</span><span class="ring-l" id="r0l">Coffee</span>', { w: 110, h: 110, cls: 'ring core amber hidden' }) +
      I('v0', 200, 240, '2.00', { w: 60, cls: 'vtag amber hidden' }) +
      I('v1', 200, 282, '2.50', { w: 60, cls: 'vtag blue hidden' }) +
      I('v2', 200, 327, '2.70', { w: 60, cls: 'vtag purple hidden' }) +
      I('rcpt', 470, 80, '<div class="hd">receipt</div>' +
        '<div class="field hidden" id="l0"><span>SimpleCoffee</span><b>2.00</b></div>' +
        '<div class="field hidden" id="l1"><span>+ Milk</span><b>0.50</b></div>' +
        '<div class="field hidden" id="l2"><span>+ Sugar</span><b>0.20</b></div>' +
        '<div class="field tot hidden" id="l3"><span>cost()</span><b>2.70</b></div>', { w: 290, cls: 'card gray hidden' }) +
      I('lg', 470, 276, 'call travels <b>in</b> &rarr; price comes back <b>out</b>', { cls: 'label hidden' }) +
      moral(396, 'Decorator: add behaviour by wrapping, layer by layer'),
    steps: [
      { line: [0, 1, 2], say: 'A plain coffee: <code>cost()</code> returns 2.00.', run: function (a) { a.show('r0'); }, wait: 2000 },
      { line: [14, 4, 5, 6], say: 'Wrap it in <b>Milk</b> — still a <code>Coffee</code>, now with a layer around it.', run: function (a) { a.show('r1'); }, wait: 2300 },
      { line: 15, say: 'Wrap that in <b>Sugar</b>. Callers still just see a <code>Coffee</code>.', run: function (a) { a.show('r2'); }, wait: 2200 },
      { line: 16, say: '<code>c.cost()</code> is called on the <b>outermost</b> layer.', run: function (a) {
        a.show('caller lg'); a.send('caller', 'r2l', 'cost()');
      }, wait: 1600 },
      { line: [7, 8], say: 'Each layer first asks the one inside: <code>inner.cost()</code>…', run: function (a) {
        a.send('r2l', 'r1l', 'cost()'); a.later(800, function () { a.send('r1l', 'r0l', 'cost()'); });
      }, wait: 2000 },
      { line: 2, say: '…until the core answers: <b>2.00</b>.', run: function (a) { a.show('rcpt v0 l0'); a.flash('v0'); }, wait: 1700 },
      { line: 8, say: 'On the way out, Milk adds 0.50 → <b>2.50</b>.', run: function (a) {
        a.send('v0', 'v1', '2.00'); a.later(750, function () { a.show('v1 l1'); a.flash('v1'); });
      }, wait: 1900 },
      { line: [11, 16], say: 'Sugar adds 0.20 → <b>2.70</b> goes back to the caller.', run: function (a) {
        a.send('v1', 'v2', '2.50');
        a.later(750, function () { a.show('v2 l2'); a.flash('v2'); a.send('v2', 'caller', '2.70', 'ok'); });
        a.later(1500, function () { a.show('l3'); a.flash('l3', 'changed'); });
      }, wait: 2600 },
      { say: 'Stack any wrappers in any order — no subclass for every combination.', run: function (a) { a.hide('lg'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 6. Adapter ======================= */
  var USBC = '<svg width="30" height="18" viewBox="0 0 30 18" aria-hidden="true"><rect class="hd-shape" x="1.5" y="1.5" width="27" height="15" rx="7.5"/><rect class="hd-pin" x="8" y="7" width="14" height="4" rx="2"/></svg>';
  var MICRO = '<svg width="26" height="16" viewBox="0 0 26 16" aria-hidden="true"><path class="hd-shape" d="M1.5 1.5 H24.5 L20 14.5 H6 Z"/></svg>';
  S.push({
    id: 'adapter', title: 'Adapter', pillar: 'Structural', file: 'MicroAdapter.java',
    tag: 'Make two incompatible interfaces work together — <b>without changing either side</b>.',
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
      I('cli', 30, 140, '<div class="hd">Laptop (client)</div><div class="who">💻</div>' +
        '<div class="field"><span>speaks</span><b>UsbC</b></div>', { w: 190, cls: 'card blue hidden' }) +
      I('ph', 580, 140, '<div class="hd">OldPhone (legacy)</div><div class="who">📱</div>' +
        '<div class="field"><span>speaks</span><b>Micro</b></div><div class="batt"><i id="bfill"></i></div>', { w: 190, cls: 'card gray hidden' }) +
      I('ad', 320, 160, '<div class="hd">MicroAdapter</div><div class="ad-io"><span>UsbC in</span><span>Micro out</span></div>', { w: 160, h: 92, cls: 'card amber hidden' }) +
      I('portM', 565, 194, '<svg width="30" height="22" viewBox="0 0 30 22" aria-hidden="true"><path class="port-shape" d="M2 2 H28 L22 20 H8 Z"/></svg>', { cls: 'port gray hidden' }) +
      I('plugC', 218, 195, '<i class="cable"></i>' + USBC, { w: 62, h: 18, cls: 'plug blue hidden' }) +
      I('plugM', 478, 197, '<i class="cable"></i>' + MICRO, { w: 30, h: 16, cls: 'plug amber hidden' }) +
      I('lc', 226, 168, 'USB-C', { cls: 'label hidden' }) +
      I('lm', 504, 168, 'Micro-USB', { cls: 'label hidden' }) +
      I('nofit', 395, 140, '✕ doesn’t fit', { cls: 'badge red hidden' }) +
      I('tr', 292, 272, 'chargeUsbC() → chargeMicro()', { cls: 'badge amber hidden' }) +
      I('bolt', 636, 310, '⚡ charging', { cls: 'badge green hidden' }) +
      moral(396, 'Adapter: translate one interface into another'),
    steps: [
      { line: [0, 1, 2], say: 'The client only speaks <b>UsbC</b>: it wants to call <code>chargeUsbC()</code>.', run: function (a) { a.show('cli plugC lc'); }, wait: 2300 },
      { line: [3, 4], say: 'The legacy phone only speaks <b>Micro-USB</b> — and we can’t change its code.', run: function (a) { a.show('ph portM lm'); }, wait: 2300 },
      { line: [1, 4], say: 'Connect them directly? <b>Doesn’t fit</b> — different interfaces.', run: function (a) {
        a.css('plugC', 'width', '346px');
        a.later(700, function () { a.flash('plugC', 'shake'); a.show('nofit'); a.add('portM', 'red'); });
        a.later(1500, function () { a.css('plugC', 'width', '62px'); });
      }, wait: 2600 },
      { line: [6, 7, 8], say: 'An <b>adapter</b> steps in: it implements <code>UsbC</code> and wraps the old phone.', run: function (a) {
        a.hide('nofit'); a.rm('portM', 'red'); a.show('ad');
        a.later(600, function () { a.css('plugC', 'width', '114px'); a.show('plugM'); a.css('plugM', 'width', '98px'); });
      }, wait: 2400 },
      { line: [14, 15], say: 'The client calls <code>chargeUsbC()</code> — it has no idea an adapter is there.', run: function (a) {
        a.send('cli', 'ad', 'chargeUsbC()'); a.later(750, function () { a.flash('ad'); a.add('ad', 'glow'); });
      }, wait: 1900 },
      { line: [9, 10], say: 'The adapter <b>translates</b> the call into <code>chargeMicro()</code>.', run: function (a) {
        a.show('tr'); a.send('ad', 'ph', 'chargeMicro()', 'ok');
      }, wait: 1900 },
      { line: 4, say: 'The old phone charges — neither side was modified.', run: function (a) {
        a.rm('ad', 'glow'); a.add('bfill', 'full'); a.add('ph', 'green glow'); a.show('bolt');
      }, wait: 2400 },
      { say: 'Old code keeps working behind the interface the client expects.', run: function (a) { a.rm('ph', 'glow'); a.hide('tr bolt'); a.show('moral'); }, wait: 3400 }
    ]
  });

  window.PATTERN_SCENES = S;
})();
