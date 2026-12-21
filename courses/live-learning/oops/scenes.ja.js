/* OOP track — every concept is a looping, code-synced live animation.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  var car = function (id) {
    return '<svg id="' + id + '" class="car" viewBox="0 0 96 48" width="96" height="48" aria-hidden="true">' +
      '<path d="M10 32 L15 20 Q17 16 23 16 L57 16 Q63 16 67 21 L73 28 L86 30 Q90 31 90 35 L90 39 L6 39 L6 35 Q6 32 10 32Z" fill="currentColor"/>' +
      '<rect x="25" y="20" width="15" height="9" rx="2" class="car-win"/><rect x="44" y="20" width="16" height="9" rx="2" class="car-win"/>' +
      '<circle cx="25" cy="39" r="7" class="car-tyre"/><circle cx="71" cy="39" r="7" class="car-tyre"/>' +
      '<circle cx="25" cy="39" r="2.6" class="car-hub"/><circle cx="71" cy="39" r="2.6" class="car-hub"/></svg>';
  };

  var S = [];

  /* ======================= 1. Class & Object ======================= */
  var objCard = function (v, p) {
    return '<div class="hd">' + v + ' : Car</div><div class="car-lane">' + car(p + '-car') + '</div>' +
      '<div class="field"><span>color</span><b id="' + p + '-color">null</b></div>' +
      '<div class="field"><span>speed</span><b id="' + p + '-speed">0</b></div>';
  };
  S.push({
    id: 'class-object', title: 'クラスとオブジェクト', pillar: '基礎', file: 'Car.java',
    tag: '<b>クラス</b>は設計図です。<b>オブジェクト</b>はそこから作られる実体です。',
    code: [
      'class Car {',
      '    String color;',
      '    int speed;',
      '    void drive() { speed += 10; }',
      '}',
      '',
      'Car a = new Car();',
      'a.color = "Red";',
      'Car b = new Car();',
      'b.color = "Blue";',
      'a.drive();'
    ].join('\n'),
    html: svg() +
      I('bp-l', 40, 80, '設計図 &middot; <b>クラス</b>', { cls: 'label hidden' }) +
      I('bp', 40, 110, '<div class="hd">class Car</div>' +
        '<div class="field"><span>color</span><i>String</i></div>' +
        '<div class="field"><span>speed</span><i>int</i></div>' +
        '<div class="row"><span class="chip blue">drive()</span></div>', { w: 220, cls: 'card blueprint blue hidden' }) +
      I('oa-l', 330, 80, 'オブジェクト <b>a</b>', { cls: 'label hidden' }) +
      I('oa', 330, 110, objCard('a', 'oa'), { w: 200, cls: 'card hidden' }) +
      I('ob-l', 565, 80, 'object <b>b</b>', { cls: 'label hidden' }) +
      I('ob', 565, 110, objCard('b', 'ob'), { w: 200, cls: 'card hidden' }) +
      I('caller', 365, 395, 'main()', { cls: 'chip' }) +
      moral(318, '1 つのクラス &rarr; 多数のオブジェクト。それぞれが独自の状態を持つ'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: '<b>クラス</b>は設計図です。データ（フィールド）と振る舞い（メソッド）を記述しますが、まだ何も存在していません。', run: function (a) { a.show('bp bp-l'); }, wait: 2800 },
      { line: 6, say: '<code>new Car()</code> で設計図から本物の<b>オブジェクト</b>を作ります。', run: function (a) { a.spawn('oa', 'bp'); a.show('oa-l'); a.flash('caller'); }, wait: 2000 },
      { line: 7, say: 'オブジェクトは<b>自分自身の</b>値を保持します。', run: function (a) { a.set('oa-color', '"Red"'); a.add('oa', 'red'); a.css('oa-car', 'color', 'var(--red)'); } },
      { line: 8, say: '同じ設計図から → 2 つ目の、完全に<b>独立した</b>オブジェクトができます。', run: function (a) { a.spawn('ob', 'bp'); a.show('ob-l'); }, wait: 2000 },
      { line: 9, say: '…こちらも独自の値を持ちます。', run: function (a) { a.set('ob-color', '"Blue"'); a.add('ob', 'blue'); a.css('ob-car', 'color', 'var(--blue)'); } },
      { line: 10, say: '<code>a.drive()</code> が変更するのは <b>a</b> だけです。オブジェクト <b>b</b> はそのままです。', run: function (a) {
        a.send('caller', 'oa', 'drive()');
        a.later(750, function () { a.css('oa-car', 'transform', 'translateX(64px)'); a.set('oa-speed', '10'); a.flash('ob-speed'); });
      }, wait: 2700 },
      { say: '<b>1 つのクラス、多数のオブジェクト</b>。各オブジェクトは自分の状態を保持します。', run: function (a) { a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 2. Constructor ======================= */
  S.push({
    id: 'constructor', title: 'コンストラクタ', pillar: '基礎', file: 'Student.java',
    tag: 'オブジェクトが生成された瞬間に自動的に実行される特別なコード。',
    code: [
      'class Student {',
      '    String name;',
      '    int age;',
      '    Student(String n, int a) {   // constructor',
      '        name = n;',
      '        age = a;',
      '    }',
      '}',
      'Student s = new Student("Asha", 21);'
    ].join('\n'),
    html: svg(wire('w1', 'M 202 268 C 320 268, 330 236, 436 236')) +
      I('stack', 20, 110, '<span class="region-l">スタック · 変数</span>', { w: 220, h: 285, cls: 'region' }) +
      I('heap', 260, 110, '<span class="region-l">ヒープ · オブジェクト</span>', { w: 520, h: 285, cls: 'region' }) +
      I('call', 262, 30, 'new Student(<b id="arg1">"Asha"</b>, <b id="arg2">21</b>)', { cls: 'chip big purple hidden' }) +
      I('sv', 45, 228, '<div class="hd">Student s</div><div class="field"><span>ref</span><b>@1A4</b></div>', { w: 157, cls: 'card blue hidden' }) +
      I('obj', 440, 180, '<div class="hd">Student @1A4</div>' +
        '<div class="field"><span>name</span><b id="f-name">null</b></div>' +
        '<div class="field"><span>age</span><b id="f-age">0</b></div>', { w: 240, cls: 'card green hidden' }) +
      I('ctor', 470, 140, '⚙ コンストラクタ実行中', { cls: 'badge amber hidden' }) +
      moral(404, 'コンストラクタ = オブジェクトの誕生時に実行される初期設定のコード'),
    steps: [
      { line: 8, say: 'オブジェクトの生成：<code>new Student("Asha", 21)</code>', run: function (a) { a.show('call'); a.flash('call'); }, wait: 1700 },
      { line: 8, say: '① <code>new</code> が<b>ヒープ</b>上にメモリを確保します。フィールドはデフォルト値から始まります。', run: function (a) { a.spawn('obj', 'call'); }, wait: 2300 },
      { line: 3, say: '② <b>コンストラクタ</b>が自動的に実行され…', run: function (a) { a.show('ctor'); a.add('obj', 'glow'); } },
      { line: 4, say: '…引数をフィールドにコピーします：<code>name = "Asha"</code>', run: function (a) {
        a.send('arg1', 'f-name', '"Asha"', 'ok'); a.later(750, function () { a.set('f-name', '"Asha"'); });
      }, wait: 1900 },
      { line: 5, say: '<code>age = 21</code>', run: function (a) {
        a.send('arg2', 'f-age', '21', 'ok'); a.later(750, function () { a.set('f-age', '21'); });
      }, wait: 1900 },
      { line: 8, say: '③ 変数 <code>s</code> は、新しいオブジェクトを指す<b>参照</b>を保持します。', run: function (a) {
        a.hide('ctor'); a.rm('obj', 'glow'); a.show('sv'); a.draw('w1');
      }, wait: 2500 },
      { say: 'すべてのオブジェクトは、有効ですぐに使える状態で生まれます。', run: function (a) { a.show('moral'); }, wait: 3300 }
    ]
  });

  /* ======================= 3. Encapsulation ======================= */
  S.push({
    id: 'encapsulation', title: 'カプセル化', pillar: '柱 1', file: 'BankAccount.java',
    tag: 'データは <b>private</b> にし、外部からは安全なメソッドを通じてのみ触れられるようにします。',
    code: [
      'class BankAccount {',
      '    private double balance = 100;',
      '',
      '    public void deposit(double amt) {',
      '        if (amt > 0) balance += amt;',
      '    }',
      '    public double getBalance() {',
      '        return balance;',
      '    }',
      '}',
      '',
      'acc.balance = -500;  // ✗ compile error',
      'acc.deposit(50);     // ✓ allowed',
      'acc.getBalance();    // 150'
    ].join('\n'),
    html: svg() +
      I('out', 20, 180, '<div class="hd">外部のコード</div><div class="who">🧑‍💻</div>', { w: 140, cls: 'card gray' }) +
      I('cap', 300, 50, '<div class="hd center">class BankAccount</div>', { w: 470, h: 340, cls: 'card capsule blue hidden' }) +
      I('core', 455, 160, '<div class="hd">🔒 private</div><div class="field"><span>balance</span><b id="bal">100</b></div>', { w: 190, cls: 'card amber hidden' }) +
      I('p-dep', 240, 125, 'public deposit()', { cls: 'chip big green hidden' }) +
      I('p-get', 240, 290, 'public getBalance()', { cls: 'chip big green hidden' }) +
      I('deny', 316, 207, '✕ ブロック', { cls: 'badge red hidden' }) +
      I('check', 480, 116, '✓ 50 &gt; 0：有効', { cls: 'badge green hidden' }) +
      moral(402, 'カプセル化：データを隠し、安全なメソッドを公開する'),
    steps: [
      { line: [0, 1], say: 'データ（<code>balance</code>）は <b>private</b> で、クラスの中に封じ込められています。', run: function (a) { a.show('cap core'); }, wait: 2400 },
      { line: [3, 6], say: '外部に公開されるのは <b>public メソッド</b>だけです。', run: function (a) { a.show('p-dep p-get'); }, wait: 2000 },
      { line: 11, say: '外部のコードがデータを<b>直接</b>変更しようとすると…', run: function (a) { a.send('out', [292, 222], '-500', 'bad'); }, wait: 950 },
      { line: 11, say: '…<b>ブロック</b>されます。private フィールドには外部から触れられません。', run: function (a) { a.flash('cap', 'shake'); a.show('deny'); }, wait: 2300 },
      { line: 12, say: '代わりに、<code>deposit()</code> を通じてオブジェクトに依頼します…', run: function (a) {
        a.hide('deny'); a.send('out', 'p-dep', '50', 'ok'); a.later(750, function () { a.flash('p-dep'); });
      }, wait: 1700 },
      { line: 4, say: '…このメソッドは、データに触れる前にリクエストを<b>検証</b>します。', run: function (a) {
        a.send('p-dep', 'core', '50', 'ok'); a.later(750, function () { a.show('check'); a.set('bal', '150'); });
      }, wait: 2500 },
      { line: [13, 7], say: '読み取りも、管理された窓口を通じて行います。', run: function (a) {
        a.hide('check'); a.send('core', 'p-get', '150'); a.later(800, function () { a.send('p-get', 'out', '150'); });
      }, wait: 2500 },
      { say: 'データとそれを守るメソッドが、1 つのカプセルの中に一緒に存在します。', run: function (a) { a.show('moral'); }, wait: 3300 }
    ]
  });

  /* ======================= 4. Abstraction ======================= */
  var station = function (icon, name, desc, anim) {
    return '<span class="ic ' + anim + '">' + icon + '</span><span><code>' + name + '</code><small>' + desc + '</small></span>';
  };
  S.push({
    id: 'abstraction', title: '抽象化', pillar: '柱 2', file: 'CoffeeMachine.java',
    tag: '何かが<b>何を</b>するかを見せ、<b>どのように</b>するかは隠します。',
    code: [
      'class CoffeeMachine {',
      '    public void makeCoffee() {',
      '        boilWater();',
      '        grindBeans();',
      '        brew();',
      '    }',
      '    private void boilWater()  { /* heater */ }',
      '    private void grindBeans() { /* motor  */ }',
      '    private void brew()       { /* pump   */ }',
      '}',
      '',
      'machine.makeCoffee();  // that is all you see'
    ].join('\n'),
    html: svg() +
      I('user', 20, 175, '<div class="hd">あなた</div><div class="who">🙋</div>', { w: 130, cls: 'card gray' }) +
      I('mach', 190, 36, '<div class="hd">class CoffeeMachine</div>', { w: 590, h: 340, cls: 'card gray hidden' }) +
      I('front', 222, 152, 'what you see', { cls: 'label hidden' }) +
      I('btn', 215, 185, 'makeCoffee()', { cls: 'btnround hidden' }) +
      I('st1', 430, 84, station('💧', 'boilWater()', 'ヒーター · センサー', 'bob'), { w: 320, h: 70, cls: 'card station gray hidden' }) +
      I('st2', 430, 166, station('⚙️', 'grindBeans()', 'モーター · 刃', 'spin'), { w: 320, h: 70, cls: 'card station gray hidden' }) +
      I('st3', 430, 248, station('☕', 'brew()', 'ポンプ · 圧力 · タイマー', 'bob'), { w: 320, h: 70, cls: 'card station gray hidden' }) +
      I('curtain', 420, 74, '<span class="ct">🔒 隠された実装</span><span class="xr">X 線ビュー</span>', { w: 340, h: 254, cls: 'curtain hidden' }) +
      I('cup', 600, 326, '☕', { cls: 'cup hidden' }) +
      moral(394, '抽象化：複雑な内部の上にシンプルなインターフェースを置く'),
    steps: [
      { line: [0, 1], say: '外から見ると、コーヒーマシンは<b>ボタン 1 つ</b>だけです。', run: function (a) { a.show('mach front btn st1 st2 st3 curtain'); }, wait: 2400 },
      { line: 11, say: 'シンプルなメソッドを 1 つ呼ぶだけです：<code>makeCoffee()</code>', run: function (a) {
        a.send('user', 'btn', 'press'); a.later(750, function () { a.flash('btn'); a.add('btn', 'on'); });
      }, wait: 1800 },
      { line: [2, 6], say: '幕の裏で本当の作業が始まります。<b>お湯を沸かし</b>…', run: function (a) { a.add('curtain', 'xray'); a.add('st1', 'active'); } },
      { line: [3, 7], say: '…<b>豆を挽き</b>…', run: function (a) { a.rm('st1', 'active'); a.add('st1', 'done'); a.add('st2', 'active'); } },
      { line: [4, 8], say: '…<b>抽出します</b>。あなたはこれらを一切見ることも管理することもありません。', run: function (a) { a.rm('st2', 'active'); a.add('st2', 'done'); a.add('st3', 'active'); } },
      { line: 11, say: 'あなたは結果を受け取るだけです。', run: function (a) {
        a.rm('st3', 'active'); a.add('st3', 'done'); a.rm('curtain', 'xray'); a.rm('btn', 'on'); a.show('cup');
        a.later(500, function () { a.move('cup', 62, 292); });
      }, wait: 2500 },
      { say: '<b>何を</b>するかを見せ、<b>どのように</b>するかは隠します。', run: function (a) { a.show('moral'); }, wait: 3300 }
    ]
  });

  /* ======================= 5. Inheritance ======================= */
  var kidChips = function (p, own) {
    return '<span class="chip inh hidden" id="' + p + '-eat">eat()</span>' +
      '<span class="chip inh hidden" id="' + p + '-sleep">sleep()</span>' +
      '<span class="chip green hidden" id="' + p + '-own">' + own + '</span>';
  };
  S.push({
    id: 'inheritance', title: '継承', pillar: '柱 3', file: 'Animals.java',
    tag: '子クラスは親が持つものをすべて受け継ぎ、そこに独自のものを追加します。',
    code: [
      'class Animal {',
      '    void eat()   { ... }',
      '    void sleep() { ... }',
      '}',
      'class Dog extends Animal {',
      '    void bark()  { ... }',
      '}',
      'class Cat extends Animal {',
      '    void meow()  { ... }',
      '}',
      '',
      'Dog d = new Dog();',
      'd.eat();    // inherited from Animal',
      'd.bark();   // Dog\'s own method'
    ].join('\n'),
    html: svg(
      wire('w-dog', 'M 215 238 C 215 175, 370 180, 370 116', { marker: 'm-tri' }) +
      wire('w-cat', 'M 585 238 C 585 175, 430 180, 430 116', { marker: 'm-tri' })) +
      I('an', 290, 30, '<div class="hd">class Animal</div><div class="row"><span class="chip blue" id="an-eat">eat()</span><span class="chip blue" id="an-sleep">sleep()</span></div>', { w: 220, cls: 'card blue hidden' }) +
      I('l-dog', 236, 166, 'extends', { cls: 'label hidden' }) +
      I('l-cat', 508, 166, 'extends', { cls: 'label hidden' }) +
      I('dog', 80, 240, '<div class="hd">class Dog</div><div class="row">' + kidChips('d', 'bark()') + '</div>', { w: 270, cls: 'card hidden' }) +
      I('cat', 450, 240, '<div class="hd">class Cat</div><div class="row">' + kidChips('c', 'meow()') + '</div>', { w: 270, cls: 'card hidden' }) +
      I('legend', 590, 40, '<span class="chip inh">inherited</span> <span class="chip green">own</span>', { cls: 'hidden' }) +
      moral(372, '継承：親で一度書けば、すべての子で再利用できる'),
    steps: [
      { line: [0, 1, 2, 3], say: '<b>親クラス</b>が、すべての動物に共通するものを定義します。', run: function (a) { a.show('an'); }, wait: 2200 },
      { line: 4, say: '<code>Dog extends Animal</code>：Dog は Animal の<b>一種</b>です。', run: function (a) { a.show('dog l-dog'); a.draw('w-dog'); }, wait: 2000 },
      { line: 4, say: 'Dog は <code>eat()</code> と <code>sleep()</code> を自動的に<b>継承</b>します。コピー＆ペーストは不要です。', run: function (a) {
        a.send('an-eat', 'd-eat', 'eat()'); a.send('an-sleep', 'd-sleep', 'sleep()');
        a.later(750, function () { a.show('d-eat d-sleep legend'); });
      }, wait: 2500 },
      { line: 5, say: '…そして独自の振る舞いを追加します。', run: function (a) { a.show('d-own'); a.flash('d-own'); }, wait: 1800 },
      { line: [7, 8], say: '<code>Cat</code> も同じ親を再利用し、<code>meow()</code> を追加します。', run: function (a) {
        a.show('cat l-cat'); a.draw('w-cat');
        a.send('an-eat', 'c-eat', 'eat()'); a.send('an-sleep', 'c-sleep', 'sleep()');
        a.later(750, function () { a.show('c-eat c-sleep c-own'); });
      }, wait: 2600 },
      { line: [12, 1], say: '<code>d.eat()</code> は動作します。Dog はこれを書いていませんが、コードは <b>Animal</b> にあります。', run: function (a) {
        a.send([215, 440], 'd-eat', 'd.eat()');
        a.later(750, function () { a.flash('d-eat'); a.add('d-eat an-eat', 'glow'); });
      }, wait: 2700 },
      { line: [13, 5], say: '<code>d.bark()</code> は Dog 自身のメソッドを実行します。', run: function (a) {
        a.rm('d-eat an-eat', 'glow'); a.send([215, 440], 'd-own', 'd.bark()');
        a.later(750, function () { a.flash('d-own'); a.add('d-own', 'glow'); });
      }, wait: 2300 },
      { say: '既存のものは再利用し、新しいものは拡張します。', run: function (a) { a.rm('d-own', 'glow'); a.show('moral'); }, wait: 3300 }
    ]
  });

  /* ======================= 6. Polymorphism (overriding) ======================= */
  var shapeNames = ['Circle', 'Square', 'Triangle'], shapeTones = ['red', 'blue', 'green'];
  S.push({
    id: 'polymorphism', title: 'ポリモーフィズム', pillar: '柱 4', file: 'Shapes.java',
    tag: '1 つの呼び出しで多くの形。実行時に何が起こるかは<b>実際のオブジェクト</b>が決めます。',
    code: [
      'class Shape { void draw() { } }',
      '',
      'class Circle extends Shape {',
      '    void draw() { /* draw a circle */ }',
      '}',
      'class Square extends Shape {',
      '    void draw() { /* draw a square */ }',
      '}',
      'class Triangle extends Shape {',
      '    void draw() { /* draw a triangle */ }',
      '}',
      '',
      'Shape[] list = { new Circle(),',
      '    new Square(), new Triangle() };',
      'for (Shape s : list)',
      '    s.draw();   // same call!'
    ].join('\n'),
    html: svg() +
      I('arr', 40, 28, '<b>Shape[]</b> リスト', { cls: 'label hidden' }) +
      [0, 1, 2].map(function (k) {
        return I('r' + k, 40, 58 + k * 96, '<div class="hd">Shape s' + k + '</div><div class="real hidden" id="r' + k + '-a">実体は <b>' + shapeNames[k] + '</b></div>', { w: 220, cls: 'card gray hidden' });
      }).join('') +
      I('canvas', 320, 40, '<span class="region-l">screen</span><svg viewBox="0 0 450 300" width="450" height="300" aria-hidden="true">' +
        '<circle id="sh0" class="shape red" cx="85" cy="160" r="55" pathLength="1"/>' +
        '<rect id="sh1" class="shape blue" x="170" y="105" width="110" height="110" rx="6" pathLength="1"/>' +
        '<polygon id="sh2" class="shape green" points="375,100 435,215 315,215" pathLength="1"/></svg>', { w: 454, h: 304, cls: 'card canvas hidden' }) +
      I('caller', 40, 362, '各 s について &rarr; <b>s.draw()</b>', { cls: 'chip big purple hidden' }) +
      moral(394, 'ポリモーフィズム：同じメッセージで異なる振る舞い'),
    steps: [
      { line: [12, 13], say: '3 つの変数は、すべて<b>同じ型</b> <code>Shape</code> で宣言されています。', run: function (a) { a.show('arr r0 r1 r2'); }, wait: 2300 },
      { line: [14, 15], say: 'ループして、それぞれに<b>まったく同じ呼び出し</b>を行います。', run: function (a) { a.show('canvas caller'); }, wait: 1900 }
    ].concat([0, 1, 2].map(function (k) {
      return {
        line: [15, [3, 6, 9][k]],
        say: 'このオブジェクトの実体は <b>' + shapeNames[k] + '</b> → <code>' + shapeNames[k] + '.draw()</code> が実行されます。',
        run: function (a) {
          a.rm('r0 r1 r2', 'glow');
          a.send('caller', 'r' + k, 's.draw()');
          a.later(750, function () { a.show('r' + k + '-a'); a.add('r' + k, shapeTones[k] + ' glow'); });
          a.later(1100, function () { a.draw('sh' + k); });
        },
        wait: 2700
      };
    })).concat([
      { say: '呼び出し側はどの図形かを気にしません。各オブジェクトが自分の描き方を知っています。', run: function (a) { a.rm('r0 r1 r2', 'glow'); a.hide('caller'); a.show('moral'); }, wait: 3500 }
    ])
  });

  /* ======================= 7. Method Overloading ======================= */
  var sigs = ['add(int, int)', 'add(double, double)', 'add(int, int, int)'];
  var calls = [
    { t: 'add(2, 3)', why: 'two <b>int</b>s', r: '= 5' },
    { t: 'add(2.5, 1.5)', why: 'two <b>double</b>s', r: '= 4.0' },
    { t: 'add(1, 2, 3)', why: '<b>three</b> ints', r: '= 6' }
  ];
  S.push({
    id: 'overloading', title: 'メソッドのオーバーロード', pillar: '柱 4 · コンパイル時', file: 'Calc.java',
    tag: '同じメソッド名で、引数リストが異なります。コンパイラが正しいものを選びます。',
    code: [
      'class Calc {',
      '    int    add(int a, int b)        { ... }',
      '    double add(double a, double b)  { ... }',
      '    int    add(int a, int b, int c) { ... }',
      '}',
      '',
      'calc.add(2, 3);        // → 5',
      'calc.add(2.5, 1.5);    // → 4.0',
      'calc.add(1, 2, 3);     // → 6'
    ].join('\n'),
    html: svg() +
      I('calc', 380, 30, '<div class="hd">class Calc</div>', { w: 400, h: 330, cls: 'card blue hidden' }) +
      sigs.map(function (s, k) {
        return I('m' + k, 400, 80 + k * 92, '<code>' + s + '</code><span class="res hidden" id="res' + k + '">' + calls[k].r + '</span>', { w: 360, cls: 'card slot gray hidden' });
      }).join('') +
      I('disp', 198, 193, '🔍 型を照合', { cls: 'chip amber hidden' }) +
      I('call', 20, 190, '<span id="call-t">add()</span>', { cls: 'chip big purple hidden' }) +
      moral(392, 'オーバーロード：同じ名前で異なる引数'),
    steps: [
      { line: [1, 2, 3], say: '3 つのメソッドが<b>同じ名前</b> <code>add</code> を共有していますが、引数が異なります。', run: function (a) { a.show('calc m0 m1 m2'); }, wait: 2500 }
    ].concat([].concat.apply([], calls.map(function (c, k) {
      return [
        { line: 6 + k, say: '<code>calc.' + c.t + '</code> を呼び出します。どの <code>add</code> が実行されるでしょうか？', run: function (a) {
          a.rm('m0 m1 m2', 'dim match glow'); a.text('call-t', c.t); a.show('call disp'); a.flash('call');
          a.send('call', 'disp', c.t);
        }, wait: 1700 },
        { line: [6 + k, 1 + k], say: 'コンパイラが見る引数は ' + c.why + ' → 選ばれるのは <code>' + sigs[k] + '</code>.', run: function (a) {
          a.add([0, 1, 2].filter(function (j) { return j !== k; }).map(function (j) { return 'm' + j; }).join(' '), 'dim');
          a.add('m' + k, 'match glow');
          a.send('disp', 'm' + k, c.t, 'ok');
          a.later(750, function () { a.show('res' + k); a.flash('res' + k); });
        }, wait: 2400 }
      ];
    }))).concat([
      { say: '引数の個数と型によって、<b>コンパイル時</b>に決まります。', run: function (a) { a.rm('m0 m1 m2', 'dim match glow'); a.hide('call disp'); a.show('moral'); }, wait: 3400 }
    ])
  });

  /* ======================= 8. Interface ======================= */
  S.push({
    id: 'interface', title: 'インターフェース', pillar: '契約', file: 'Flyable.java',
    tag: '振る舞いの契約。無関係なクラス同士でも契約を結べば、同じ方法で使えます。',
    code: [
      'interface Flyable {',
      '    void fly();',
      '}',
      'class Bird implements Flyable {',
      '    public void fly() { /* flap wings */ }',
      '}',
      'class Plane implements Flyable {',
      '    public void fly() { /* engines */ }',
      '}',
      '',
      'Flyable f = new Bird();   f.fly();',
      'f = new Plane();          f.fly();'
    ].join('\n'),
    html: svg(
      wire('w-b', 'M 100 218 C 100 170, 150 165, 150 116', { marker: 'm-tri', cls: 'dashed' }) +
      wire('w-p', 'M 280 218 C 280 170, 230 165, 230 116', { marker: 'm-tri', cls: 'dashed' })) +
      I('ifc', 70, 30, '<div class="hd">«interface» Flyable</div><div class="field"><span>void fly();</span><i>必須</i></div>', { w: 240, cls: 'card blueprint purple hidden' }) +
      I('l-impl', 152, 160, 'implements', { cls: 'label hidden' }) +
      I('bird', 20, 220, '<div class="hd">class Bird</div><div class="who">🐦</div><span class="chip green hidden" id="b-ok">✓ fly()</span>', { w: 160, cls: 'card gray hidden' }) +
      I('plane', 200, 220, '<div class="hd">class Plane</div><div class="who">✈️</div><span class="chip green hidden" id="p-ok">✓ fly()</span>', { w: 160, cls: 'card gray hidden' }) +
      I('sky', 400, 30, '<span class="region-l">f.fly()</span><span class="cloud c1">☁</span><span class="cloud c2">☁</span><span class="cloud c3">☁</span>', { w: 380, h: 340, cls: 'card sky hidden' }) +
      I('fb', 420, 100, '<span class="bob"><span class="flip">🐦</span></span>', { cls: 'flyer slow hidden' }) +
      I('fp', 420, 240, '<span class="bob"><span class="tilt">✈️</span></span>', { cls: 'flyer slow hidden' }) +
      I('fvar', 20, 378, 'Flyable f &rarr; <b id="fv-t">?</b>', { cls: 'chip big purple hidden' }) +
      moral(394, 'インターフェース：振る舞いの約束。どんなクラスでも守れる'),
    steps: [
      { line: [0, 1, 2], say: '<b>インターフェース</b>は契約です：<i>「私に署名する者は <code>fly()</code> を提供しなければならない」</i>。', run: function (a) { a.show('ifc'); }, wait: 2600 },
      { line: [3, 4], say: '<code>Bird</code> は契約に署名し、独自の <code>fly()</code> を書きます。', run: function (a) {
        a.show('bird l-impl'); a.draw('w-b'); a.later(600, function () { a.show('b-ok'); a.flash('b-ok'); });
      }, wait: 2300 },
      { line: [6, 7], say: 'まったく無関係なクラスである <code>Plane</code> も、同じ契約に署名します。', run: function (a) {
        a.show('plane'); a.draw('w-p'); a.later(600, function () { a.show('p-ok'); a.flash('p-ok'); });
      }, wait: 2300 },
      { line: 10, say: '<code>Flyable</code> しか知らないコードでも、<b>Bird</b> を飛ばせます…', run: function (a) {
        a.show('sky fvar'); a.set('fv-t', 'Bird'); a.add('bird', 'green glow'); a.show('fb'); a.add('fb', 'flying');
        a.later(300, function () { a.move('fb', 690, 70); });
      }, wait: 2700 },
      { line: 11, say: '…<b>Plane</b> も飛ばせます。同じ呼び出しで、変更は不要です。', run: function (a) {
        a.rm('bird', 'glow'); a.set('fv-t', 'Plane'); a.add('plane', 'green glow'); a.show('fp'); a.add('fp', 'flying');
        a.later(300, function () { a.move('fp', 680, 220); });
      }, wait: 2700 },
      { say: '異なるクラス、同じ能力、1 つの使い方。', run: function (a) { a.rm('plane', 'glow'); a.hide('fvar'); a.show('moral'); }, wait: 3400 }
    ]
  });

  window.OOPS_SCENES = S;
})();
