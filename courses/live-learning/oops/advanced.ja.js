/* OOP track — advanced lessons (appended after the core scenes under "Advanced").
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  var S = [];

  /* ======================= A1. Composition over Inheritance ======================= */
  var TREE = 'c-duck c-fly c-swim c-fs c-x1 c-e1 c-e2 c-e3 c-e4 c-boom';
  S.push({
    id: 'composition', title: '継承よりコンポジション', pillar: '設計原則', file: 'Duck.java',
    tag: '深いクラス階層（<b>is-a</b>）ではなく、交換可能な部品（<b>has-a</b>）からオブジェクトを組み立てます。',
    code: [
      '// ✗ is-a: a subclass per combination',
      'class Duck { }',
      'class FlyingDuck extends Duck { }',
      'class SwimmingDuck extends Duck { }',
      'class FlySwimDuck extends FlyingDuck {',
      '    void swim() { /* copy-pasted */ }',
      '}',
      '',
      '// ✓ has-a: build from swappable parts',
      'interface FlyBehavior  { void fly(); }',
      'interface SwimBehavior { void swim(); }',
      'class Duck {',
      '    private FlyBehavior flyer;',
      '    private SwimBehavior swimmer;',
      '    Duck(FlyBehavior f, SwimBehavior s) {',
      '        flyer = f; swimmer = s;',
      '    }',
      '    void setFly(FlyBehavior f) {',
      '        flyer = f;',
      '    }',
      '    void fly() { flyer.fly(); }',
      '}',
      'Duck d = new Duck(new Wings(),',
      '                  new Paddle());',
      'd.fly();               // Wings: flap!',
      'd.setFly(new NoFly()); // swap at runtime',
      'd.fly();               // NoFly: nothing'
    ].join('\n'),
    html: svg(
      wire('cw1', 'M 190 140 C 190 110, 400 112, 400 80', { marker: 'm-tri' }) +
      wire('cw2', 'M 610 140 C 610 110, 400 112, 400 80', { marker: 'm-tri' }) +
      wire('cw3', 'M 190 250 L 190 190', { marker: 'm-tri' }) +
      wire('cw4', 'M 290 272 C 470 272, 610 250, 610 192', { marker: 'm-tri', cls: 'dashed xo-wire-bad' })) +
      /* --- before: inheritance tree --- */
      I('c-duck', 320, 32, '<div class="hd center">class Duck</div>', { w: 160, cls: 'card blue hidden' }) +
      I('c-fly', 90, 140, '<div class="hd center">FlyingDuck</div>', { w: 200, cls: 'card blue hidden' }) +
      I('c-swim', 510, 140, '<div class="hd center">SwimmingDuck</div>', { w: 200, cls: 'card blue hidden' }) +
      I('c-fs', 90, 250, '<div class="hd center">FlySwimDuck</div><div class="row xo-center"><span class="chip red">swim() をコピー＆ペースト</span></div>', { w: 200, cls: 'card amber hidden' }) +
      I('c-x1', 302, 150, '✗ スーパークラスは 1 つだけ', { cls: 'badge red hidden' }) +
      I('c-e1', 330, 300, 'QuackingDuck', { cls: 'chip red xo-boom hidden' }) +
      I('c-e2', 490, 300, 'FlyQuackDuck', { cls: 'chip red xo-boom hidden' }) +
      I('c-e3', 330, 340, 'SwimQuackDuck', { cls: 'chip red xo-boom hidden' }) +
      I('c-e4', 490, 340, 'FlySwimQuackDuck', { cls: 'chip red xo-boom hidden' }) +
      I('c-boom', 90, 360, '3 つの能力 → 2³ = 8 クラス', { cls: 'badge red hidden' }) +
      /* --- after: composition --- */
      I('d-card', 40, 110, '<div class="hd">Duck d</div>' +
        '<div class="field"><span>flyer</span><b id="d-fly" class="xo-slot">empty</b></div>' +
        '<div class="field"><span>swimmer</span><b id="d-swim" class="xo-slot">empty</b></div>' +
        '<div class="row"><span class="chip">fly()</span><span class="chip">setFly()</span></div>', { w: 290, cls: 'card gray hidden' }) +
      I('d-hasa', 40, 82, 'Duck は FlyBehavior を<b>持つ</b> + SwimBehavior を<b>持つ</b>', { cls: 'label hidden' }) +
      I('p-fl', 430, 76, '«interface» <b>FlyBehavior</b>', { cls: 'label hidden' }) +
      I('p-wings', 430, 104, 'Wings', { cls: 'chip big green hidden' }) +
      I('p-nofly', 560, 104, 'NoFly', { cls: 'chip big gray hidden' }) +
      I('p-sl', 430, 186, '«interface» <b>SwimBehavior</b>', { cls: 'label hidden' }) +
      I('p-paddle', 430, 214, 'Paddle', { cls: 'chip big blue hidden' }) +
      I('p-nos', 560, 214, 'NoSwim', { cls: 'chip big gray hidden' }) +
      I('d-main', 40, 310, 'main()', { cls: 'chip big purple hidden' }) +
      I('d-res', 430, 306, '<span id="d-res-t">Wings.fly() → flap!</span>', { cls: 'badge green hidden' }) +
      moral(395, 'is-a より has-a を優先：交換可能な部品から振る舞いを組み立てる'),
    steps: [
      { line: [1, 2, 3], say: '継承では、各能力を<b>サブクラス</b>として表現します。FlyingDuck は Duck の<i>一種</i>です。', run: function (a) {
        a.show('c-duck c-fly c-swim'); a.draw('cw1 cw2');
      }, wait: 2400 },
      { line: [4, 5], say: '飛ぶ<b>うえに</b>泳ぐ？ Java ではスーパークラスは 1 つだけなので、<code>swim()</code> をコピー＆ペーストすることになります。', run: function (a) {
        a.show('c-fs c-x1'); a.draw('cw3 cw4'); a.flash('c-x1');
      }, wait: 2800 },
      { line: 0, say: '3 つ目の能力（鳴く）を追加すると、階層が爆発します：2³ = 8 クラス。', run: function (a) {
        a.show('c-e1 c-e2 c-e3 c-e4 c-boom'); a.add('c-duck c-fly c-swim', 'red'); a.flash('c-duck c-fly c-swim c-fs', 'shake');
      }, wait: 2800 },
      { line: [9, 10], say: '代わりに、各能力を交換可能な部品を持つ小さな<b>インターフェース</b>にします。', run: function (a) {
        a.hide(TREE); a.rm('cw1 cw2 cw3 cw4', 'drawn');
        a.show('p-fl p-wings p-nofly p-sl p-paddle p-nos');
      }, wait: 2400 },
      { line: [11, 12, 13], say: 'これで Duck は FlyBehavior を<b>持ち</b>、SwimBehavior を<b>持つ</b>ようになります。', run: function (a) {
        a.show('d-card d-hasa');
      }, wait: 2300 },
      { line: [22, 23, 14, 15], say: 'オブジェクトを組み立てます。スロットに <code>Wings</code> と <code>Paddle</code> を差し込みます。', run: function (a) {
        a.send('p-wings', 'd-fly', 'Wings', 'ok'); a.send('p-paddle', 'd-swim', 'Paddle', 'ok');
        a.later(750, function () {
          a.set('d-fly', 'Wings'); a.set('d-swim', 'Paddle'); a.rm('d-fly d-swim', 'xo-slot');
          a.add('d-card', 'green'); a.add('p-wings p-paddle', 'glow');
        });
      }, wait: 2600 },
      { line: [24, 20], say: '<code>d.fly()</code> は、差し込まれている部品に処理を<b>委譲</b>します。', run: function (a) {
        a.show('d-main'); a.send('d-main', 'd-card', 'd.fly()');
        a.later(750, function () { a.send('d-fly', 'p-wings', 'fly()'); });
        a.later(1500, function () { a.flash('p-wings'); a.show('d-res'); a.flash('d-res'); });
      }, wait: 2900 },
      { line: [25, 26, 17, 18], say: '<code>setFly()</code> は<b>実行時</b>に部品を差し替えます。同じオブジェクトのまま、新しいクラスなしで振る舞いが変わります。', run: function (a) {
        a.rm('p-wings', 'glow'); a.send('p-nofly', 'd-fly', 'NoFly');
        a.later(750, function () {
          a.set('d-fly', 'NoFly'); a.add('p-nofly', 'glow');
          a.rm('d-res', 'green'); a.add('d-res', 'gray'); a.set('d-res-t', 'NoFly.fly() → その場にとどまる');
        });
      }, wait: 3000 },
      { say: '小さな部品は自由に組み合わせられます。2 + 2 個の部品で 4 種類のアヒルすべてを作れ、新しいサブクラスは 0 個です。', run: function (a) {
        a.hide('d-main'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A2. Generics ======================= */
  S.push({
    id: 'generics', title: 'ジェネリクス', pillar: '型安全性', file: 'Box.java',
    tag: '<b>型パラメータ</b>を使ってクラスを一度だけ書けば、すべての使用箇所をコンパイラがチェックします。',
    code: [
      'class Box<T> {',
      '    private T item;',
      '    void put(T x) { item = x; }',
      '    T get() { return item; }',
      '}',
      '',
      'Box<String> b = new Box<>();',
      'b.put("hi");         // ✓ T is String',
      'b.put(42);           // ✗ compile error',
      'String s = b.get();  // no cast needed',
      '',
      'Box<Integer> c = new Box<>();',
      'c.put(42);           // ✓ autoboxed',
      '',
      '// runtime: type erasure, T → Object',
      'boolean same = b.getClass() == c.getClass();',
      '// same == true: only one Box class'
    ].join('\n'),
    html: svg() +
      I('g-bp', 30, 60, '<div class="hd">class Box&lt;<span class="xo-t">T</span>&gt;</div>' +
        '<div class="field"><span>item</span><i>T</i></div>' +
        '<div class="row"><span class="chip blue">put(T)</span><span class="chip blue">T get()</span></div>', { w: 210, cls: 'card blueprint blue hidden' }) +
      I('g-gate', 285, 40, '<div class="hd center">javac</div><div class="xo-gate-l">type<br>check</div>', { w: 100, h: 300, cls: 'card amber xo-gate hidden' }) +
      I('g-main', 40, 300, 'main()', { cls: 'chip big purple hidden' }) +
      I('g-ob', 430, 50, '<div class="hd">Box<span class="xo-targ" id="g-ob-ta">&lt;String&gt;</span> b</div>' +
        '<div class="field"><span>item : <i id="g-ob-ty">String</i></span><b id="g-ob-v">null</b></div>', { w: 240, cls: 'card green hidden' }) +
      I('g-s', 430, 150, 'String s = <b id="g-s-v">?</b>', { cls: 'chip big hidden' }) +
      I('g-oc', 430, 210, '<div class="hd">Box<span class="xo-targ" id="g-oc-ta">&lt;Integer&gt;</span> c</div>' +
        '<div class="field"><span>item : <i id="g-oc-ty">Integer</i></span><b id="g-oc-v">null</b></div>', { w: 240, cls: 'card blue hidden' }) +
      I('g-ok', 400, 10, '✓ String は T に適合', { cls: 'badge green hidden' }) +
      I('g-no', 200, 352, '✗ 互換性のない型：int → String', { cls: 'badge red hidden' }) +
      I('g-er', 430, 306, 'b.getClass() == c.getClass() → <b>true</b>', { cls: 'chip amber hidden' }) +
      moral(395, 'ジェネリクス：コンパイル時は型安全、実行時は 1 つのクラス'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: '<code>Box&lt;T&gt;</code> は<b>型パラメータ</b> T を宣言します。利用する側が埋めるプレースホルダーです。', run: function (a) {
        a.show('g-bp');
      }, wait: 2500 },
      { line: 6, say: '<code>Box&lt;String&gt;</code> は、この Box について T = String に束縛します。', run: function (a) {
        a.show('g-gate g-main'); a.spawn('g-ob', 'g-bp');
      }, wait: 2300 },
      { line: 7, say: '<code>put("hi")</code>：コンパイラが引数をチェックし、String は適合します。', run: function (a) {
        a.send('g-main', 'g-gate', '"hi"', 'ok');
        a.later(750, function () { a.show('g-ok'); a.send('g-gate', 'g-ob-v', '"hi"', 'ok'); });
        a.later(1500, function () { a.set('g-ob-v', '"hi"'); });
      }, wait: 2600 },
      { line: 8, say: '<code>put(42)</code> は<b>コンパイル時</b>に拒否されます。このバグが実行時まで届くことはありません。', run: function (a) {
        a.hide('g-ok'); a.send('g-main', 'g-gate', '42', 'bad');
        a.later(750, function () { a.rm('g-gate', 'amber'); a.add('g-gate', 'red'); a.flash('g-gate', 'shake'); a.show('g-no'); });
      }, wait: 2800 },
      { line: 9, say: '<code>get()</code> は最初から String を返します。キャストも ClassCastException もありません。', run: function (a) {
        a.hide('g-no'); a.rm('g-gate', 'red'); a.add('g-gate', 'amber'); a.show('g-s');
        a.send('g-ob-v', 'g-s', '"hi"', 'ok');
        a.later(750, function () { a.set('g-s-v', '"hi"'); });
      }, wait: 2400 },
      { line: [11, 12], say: '同じクラスで別の型：<code>Box&lt;Integer&gt;</code> なら 42 を問題なく受け取ります（オートボクシング）。', run: function (a) {
        a.spawn('g-oc', 'g-bp');
        a.later(600, function () { a.send('g-main', 'g-oc-v', '42', 'ok'); });
        a.later(1350, function () { a.set('g-oc-v', '42'); });
      }, wait: 2700 },
      { line: [14, 15, 16], say: '実行時には型引数は<b>消去</b>されます。どちらも単なる <code>Box</code> で、T は Object です。', run: function (a) {
        a.add('g-ob-ta g-oc-ta', 'xo-erased'); a.set('g-ob-ty', 'オブジェクト'); a.set('g-oc-ty', 'オブジェクト');
        a.add('g-gate', 'dim'); a.show('g-er');
      }, wait: 3200 },
      { say: 'チェックはコンパイラで一度だけ行われ、JVM は 1 つの <code>Box</code> クラスを実行します。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A3. SOLID: Dependency Inversion ======================= */
  S.push({
    id: 'dependency-inversion', title: 'SOLID：依存性逆転の原則', pillar: 'SOLID · D', file: 'Notifier.java',
    tag: '上位のコードは、具体的な詳細ではなく<b>抽象</b>に依存すべきです。',
    code: [
      '// ✗ before: high-level knows the detail',
      'class Notifier {',
      '    private EmailSender email =',
      '        new EmailSender();',
      '    void alert(String m) { email.send(m); }',
      '}',
      '',
      '// ✓ after: both depend on an abstraction',
      'interface MessageSender {',
      '    void send(String m);',
      '}',
      'class EmailSender implements MessageSender {',
      '    public void send(String m) { ... }',
      '}',
      'class SmsSender implements MessageSender {',
      '    public void send(String m) { ... }',
      '}',
      'class Notifier {',
      '    private final MessageSender sender;',
      '    Notifier(MessageSender s) {',
      '        sender = s;',
      '    }',
      '    void alert(String m) { sender.send(m); }',
      '}',
      'new Notifier(new EmailSender()).alert("hi");',
      'new Notifier(new SmsSender()).alert("hi");'
    ].join('\n'),
    html: svg(
      wire('dw0', 'M 380 108 C 380 190, 250 190, 250 268', { cls: 'xo-wire-bad xo-thick' }) +
      wire('dw1', 'M 400 108 L 400 148') +
      wire('dw2', 'M 250 268 C 250 245, 360 250, 360 228', { marker: 'm-tri', cls: 'dashed' }) +
      wire('dw3', 'M 550 268 C 550 245, 440 250, 440 228', { marker: 'm-tri', cls: 'dashed' })) +
      I('dn', 275, 30, '<div class="hd">class Notifier</div>' +
        '<div class="field" id="dn-f"><span>email</span><b>new EmailSender()</b></div>', { w: 250, cls: 'card blue hidden' }) +
      I('dn-l', 540, 40, 'high-level policy', { cls: 'label hidden' }) +
      I('di', 290, 150, '<div class="hd">«interface»</div>' +
        '<div class="field"><span>MessageSender</span><i>send()</i></div>', { w: 220, cls: 'card blueprint purple hidden' }) +
      I('de', 150, 270, '<div class="hd">EmailSender</div>' +
        '<div class="field"><span>send()</span><i>SMTP</i></div>' +
        '<div class="row hidden" id="de-ok"><span class="chip green">✓ email "hi"</span></div>', { w: 200, cls: 'card gray hidden' }) +
      I('ds', 450, 270, '<div class="hd">SmsSender</div>' +
        '<div class="field"><span>send()</span><i>SMS</i></div>' +
        '<div class="row hidden" id="ds-ok"><span class="chip green">✓ SMS "hi"</span></div>', { w: 200, cls: 'card gray hidden' }) +
      I('dl-low', 665, 296, 'low-level<br>details', { cls: 'label hidden' }) +
      I('dx', 540, 80, '✗ SMS 対応には Notifier の修正が必要', { cls: 'badge red hidden' }) +
      I('dx2', 540, 116, '✗ フェイクでテストできない', { cls: 'badge red hidden' }) +
      I('dok', 540, 98, '✓ Notifier は一切変更なし', { cls: 'badge green hidden' }) +
      moral(395, '具象ではなく抽象に依存する：どんな実装でも差し込める'),
    steps: [
      { line: [1, 2, 3, 4], say: '上位の <code>Notifier</code> が具象の <code>EmailSender</code> を自分で生成しています：<b>密結合</b>です。', run: function (a) {
        a.show('dn dn-l de'); a.draw('dw0');
      }, wait: 2700 },
      { line: [2, 3], say: 'SMS が必要になったら？ Notifier を<b>修正</b>しなければならず、テストでフェイクに差し替えることもできません。', run: function (a) {
        a.show('ds dx dx2'); a.add('ds', 'dim'); a.flash('dn', 'shake'); a.add('dn', 'red');
      }, wait: 2900 },
      { line: [8, 9, 10], say: '<b>抽象</b>を導入します：<code>MessageSender</code> インターフェースです。', run: function (a) {
        a.hide('dx dx2'); a.rm('ds', 'dim'); a.rm('dn', 'red'); a.rm('dw0', 'drawn');
        a.show('di');
      }, wait: 2300 },
      { line: [17, 18], say: 'これで Notifier はインターフェース<b>だけ</b>に依存します。', run: function (a) {
        a.text('dn-f', '<span>sender</span><b>MessageSender</b>'); a.flash('dn-f', 'changed'); a.draw('dw1');
      }, wait: 2300 },
      { line: [11, 14], say: '下位の送信クラスがそれを実装します。依存の矢印は<b>上向き</b>になり、逆転しました。', run: function (a) {
        a.draw('dw2 dw3'); a.show('dl-low'); a.add('de ds', 'green');
      }, wait: 2600 },
      { line: [24, 19, 20, 22], say: 'コンストラクタ経由で <code>EmailSender</code> を注入します。<code>alert()</code> は <code>send()</code> を呼ぶだけです。', run: function (a) {
        a.send('de', 'dn-f', 'EmailSender', 'ok');
        a.later(750, function () { a.text('dn-f', '<span>sender</span><b>→ EmailSender</b>'); a.flash('dn-f', 'changed'); a.send('dn', 'di', 'alert("hi")'); });
        a.later(1500, function () { a.send('di', 'de', 'send("hi")'); });
        a.later(2250, function () { a.show('de-ok'); a.add('de', 'glow'); });
      }, wait: 3300 },
      { line: [25, 22], say: '<code>SmsSender</code> に差し替えます。振る舞いは新しくなり、Notifier のコードは変更されません。', run: function (a) {
        a.hide('de-ok'); a.rm('de', 'glow');
        a.send('ds', 'dn-f', 'SmsSender', 'ok');
        a.later(750, function () { a.text('dn-f', '<span>sender</span><b>→ SmsSender</b>'); a.flash('dn-f', 'changed'); a.send('dn', 'di', 'alert("hi")'); });
        a.later(1500, function () { a.send('di', 'ds', 'send("hi")'); });
        a.later(2250, function () { a.show('ds-ok dok'); a.add('ds', 'glow'); });
      }, wait: 3300 },
      { say: '両側が抽象に依存しているので、詳細は自由に変更できます。', run: function (a) {
        a.rm('ds', 'glow'); a.hide('ds-ok'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.LL_ADVANCED = S;
})();
