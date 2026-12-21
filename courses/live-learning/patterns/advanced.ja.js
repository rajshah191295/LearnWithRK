/* Design Patterns track — advanced lessons (appended after the core scenes by the engine).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  var S = [];

  /* ======================= A1. Command with Undo ======================= */
  var UX = 315, RX = 545, SLOT = [309, 249, 189];
  var cmd = function (id, label) {
    return I(id, 50, 196, '<div class="hd">Append(' + label + ')</div><div class="xp-ops">execute · undo</div>',
      { w: 170, h: 54, cls: 'card amber xp-cmd hidden' });
  };
  var press = function (a, id) {
    a.rm('b-run b-undo b-redo', 'glow');
    if (id) { a.add(id, 'glow'); a.flash(id); }
  };
  S.push({
    id: 'command', title: 'Undo 付きの Command', pillar: '振る舞い', file: 'Editor.java',
    tag: '各リクエストを<b>オブジェクト</b>にします。そうすれば積み重ねたり、元に戻したり、やり直したりできます。',
    code: [
      'interface Command {',
      '    void execute();',
      '    void undo();',
      '}',
      'class Append implements Command {',
      '    private final Doc doc;',
      '    private final String txt;',
      '    Append(Doc d, String t) {',
      '        doc = d; txt = t;',
      '    }',
      '    public void execute() { doc.add(txt); }',
      '    public void undo() { doc.remove(txt); }',
      '}',
      'class Editor {   // invoker',
      '    Deque<Command> undo =',
      '        new ArrayDeque<>();',
      '    Deque<Command> redo =',
      '        new ArrayDeque<>();',
      '    void run(Command c) {',
      '        c.execute(); undo.push(c);',
      '        redo.clear();',
      '    }',
      '    void undo() {',
      '        Command c = undo.pop();',
      '        c.undo(); redo.push(c);',
      '    }',
      '    void redo() {',
      '        Command c = redo.pop();',
      '        c.execute(); undo.push(c);',
      '    }',
      '}',
      'ed.run(new Append(doc, "Hi"));',
      'ed.run(new Append(doc, " all"));',
      'ed.undo();',
      'ed.redo();',
      'ed.undo();',
      'ed.run(new Append(doc, "!"));'
    ].join('\n'),
    html: svg() +
      I('inv', 30, 46, '<div class="hd">Editor（インボーカー）</div><div class="row xp-btns">' +
        '<span class="chip blue" id="b-run">実行</span><span class="chip purple" id="b-undo">↶ 元に戻す</span>' +
        '<span class="chip green" id="b-redo">↷ やり直す</span></div>', { w: 230, cls: 'card blue hidden' }) +
      I('doc', 300, 46, '<div class="hd">Doc（レシーバー）</div><div class="xp-doc">"<span id="dtext"></span>"<i class="xp-caret"></i></div>',
        { w: 380, cls: 'card green hidden' }) +
      I('ust', 300, 150, '<span class="region-l">undo stack</span>', { w: 200, h: 225, cls: 'region hidden' }) +
      I('rst', 530, 150, '<span class="region-l">redo stack</span>', { w: 200, h: 225, cls: 'region hidden' }) +
      I('clr', 572, 330, 'redo.clear()', { cls: 'badge red hidden' }) +
      cmd('cm0', '"Hi"') + cmd('cm1', '" all"') + cmd('cm2', '"!"') +
      moral(396, 'Command：リクエストをオブジェクトにして、積み重ね・元に戻す・やり直すを可能にする'),
    steps: [
      { line: [0, 1, 2, 3], say: '<b>コマンド</b>は、<code>execute()</code> と <code>undo()</code> の 2 つのメソッドを持つオブジェクトです。', run: function (a) {
        a.show('inv doc ust rst');
      }, wait: 2400 },
      { line: [31, 7, 8], say: 'クリックすると、レシーバーとテキストを記憶したコマンドオブジェクトが作られます。', run: function (a) {
        press(a, 'b-run'); a.spawn('cm0', 'b-run');
      }, wait: 1900 },
      { line: [18, 19, 10], say: 'インボーカーが <code>execute()</code> を呼び、そのコマンドを Undo スタックに積みます。', run: function (a) {
        a.send('cm0', 'doc', 'execute()');
        a.later(750, function () { a.set('dtext', 'Hi'); a.move('cm0', UX, SLOT[0]); });
      }, wait: 2300 },
      { line: [32, 19], say: '2 つ目のコマンドが実行され、上に積まれます。', run: function (a) {
        a.spawn('cm1', 'b-run'); a.later(700, function () { a.send('cm1', 'doc', 'execute()'); });
        a.later(1450, function () { a.set('dtext', 'Hi all'); a.move('cm1', UX, SLOT[1]); });
      }, wait: 2800 },
      { line: [33, 23, 24, 11], say: '<b>Undo</b> は一番上のコマンドを取り出し、その <code>undo()</code> を呼んで Redo スタックに移します。', run: function (a) {
        press(a, 'b-undo'); a.send('cm1', 'doc', 'undo()', 'bad');
        a.later(750, function () { a.set('dtext', 'Hi'); a.move('cm1', RX, SLOT[0]); });
      }, wait: 2500 },
      { line: [34, 27, 28], say: '<b>Redo</b> はそれを取り出して再び <code>execute()</code> を呼び、Undo スタックに戻します。', run: function (a) {
        press(a, 'b-redo'); a.send('cm1', 'doc', 'execute()', 'ok');
        a.later(750, function () { a.set('dtext', 'Hi all'); a.move('cm1', UX, SLOT[1]); });
      }, wait: 2500 },
      { line: [35, 23, 24], say: 'もう一度 Undo すると、<code>" all"</code> が削除され、Redo スタックで待機します。', run: function (a) {
        press(a, 'b-undo'); a.send('cm1', 'doc', 'undo()', 'bad');
        a.later(750, function () { a.set('dtext', 'Hi'); a.move('cm1', RX, SLOT[0]); });
      }, wait: 2300 },
      { line: [36, 19, 20], say: '<b>新しい</b>コマンドは Redo スタックをクリアします。その履歴の分岐は失われます。', run: function (a) {
        press(a, 'b-run'); a.spawn('cm2', 'b-run');
        a.later(700, function () { a.send('cm2', 'doc', 'execute()'); });
        a.later(1450, function () { a.set('dtext', 'Hi!'); a.move('cm2', UX, SLOT[1]); a.hide('cm1'); a.show('clr'); });
      }, wait: 3000 },
      { say: 'インボーカーはコマンドが何をするかを知りません。ただ実行し、積み重ね、元に戻すだけです。', run: function (a) {
        press(a, null); a.hide('clr'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A2. Dependency Injection ======================= */
  var DSLOT = [320, 204];
  S.push({
    id: 'dependency-injection', title: '依存性の注入', pillar: '生成', file: 'OrderService.java',
    tag: 'クラスは依存オブジェクトを自分で作らずに<b>受け取ります</b>。だから差し替えられます。',
    code: [
      '// ✗ before: builds its own dependency',
      'class OrderService {',
      '    private final Mailer mailer =',
      '        new SmtpMailer("smtp.acme.io");',
      '}',
      '',
      '// ✓ after: dependency is injected',
      'interface Mailer { void send(String to); }',
      'class OrderService {',
      '    private final Mailer mailer;',
      '    OrderService(Mailer mailer) {',
      '        this.mailer = mailer;',
      '    }',
      '    void place(Order o) {',
      '        mailer.send(o.email());',
      '    }',
      '}',
      '// composition root (main or container)',
      'Mailer m = new SmtpMailer("smtp.acme.io");',
      'var svc = new OrderService(m);',
      'svc.place(order);',
      '// in a unit test: inject a fake',
      'var fake = new FakeMailer();',
      'var test = new OrderService(fake);',
      'test.place(order);',
      'assert fake.sent == 1;'
    ].join('\n'),
    html: svg() +
      I('root', 30, 46, '<div class="hd">main() · コンポジションルート</div>' +
        '<div class="field"><span>new SmtpMailer()</span></div><div class="field"><span>new OrderService(m)</span></div>',
        { w: 240, cls: 'card blue hidden' }) +
      I('troot', 30, 236, '<div class="hd">OrderServiceTest</div>' +
        '<div class="field"><span>new FakeMailer()</span></div><div class="field"><span>new OrderService(fake)</span></div>',
        { w: 240, cls: 'card green hidden' }) +
      I('svc', 290, 100, '<div class="hd">OrderService</div><div class="field"><span>mailer</span><b id="mv">SmtpMailer</b></div>',
        { w: 250, h: 190, cls: 'card purple hidden' }) +
      I('slot', 305, 196, '<b>Mailer</b> が必要', { w: 220, h: 74, cls: 'xp-slot hidden' }) +
      I('weld', 315, 200, '<div class="hd">new SmtpMailer(…)</div><div class="xp-ops">🔒 内部にハードコード</div>',
        { w: 200, h: 64, cls: 'card red xp-weld hidden' }) +
      I('dsm', 580, 60, '<div class="hd">SmtpMailer</div><div class="xp-ops">implements Mailer</div>',
        { w: 190, h: 56, cls: 'card blue xp-dep hidden' }) +
      I('dfk', 580, 250, '<div class="hd">FakeMailer</div><div class="xp-ops">sent = <b id="fs">0</b></div>',
        { w: 190, h: 56, cls: 'card green xp-dep hidden' }) +
      I('mail', 592, 150, '📧 本物の SMTP サーバー', { cls: 'chip blue hidden' }) +
      I('hard', 290, 320, '✕ 差し替えられない：どのテストも本物のメールを送信', { cls: 'badge red hidden' }) +
      I('pass', 290, 320, '✓ assert fake.sent == 1：ネットワーク不要', { cls: 'badge green hidden' }) +
      moral(396, '依存性の注入：必要なものを要求し、配線はルートに任せる'),
    steps: [
      { line: [0, 1, 2, 3], say: '変更前：<code>OrderService</code> が <code>new</code> で自分の <code>SmtpMailer</code> を作っています。', run: function (a) {
        a.show('svc weld');
      }, wait: 2400 },
      { line: 3, say: '依存が溶接されているため、テストで置き換えられず、本物のメールが送信されてしまいます。', run: function (a) {
        a.flash('weld', 'shake'); a.show('hard');
      }, wait: 2500 },
      { line: [6, 7, 9, 10, 11], say: '変更後：クラスはコンストラクタで <code>Mailer</code> を<b>要求する</b>だけです。', run: function (a) {
        a.hide('weld hard'); a.show('slot'); a.set('mv', '?');
      }, wait: 2400 },
      { line: [17, 18], say: '<b>コンポジションルート</b>（または DI コンテナ）が本物の依存オブジェクトを作り…', run: function (a) {
        a.show('root'); a.spawn('dsm', 'root');
      }, wait: 2000 },
      { line: [19, 10, 11], say: '…コンストラクタを通じて<b>注入</b>します。', run: function (a) {
        a.move('dsm', DSLOT[0], DSLOT[1]); a.add('dsm', 'glow');
        a.later(700, function () { a.rm('dsm', 'glow'); a.set('mv', 'SmtpMailer'); });
      }, wait: 2200 },
      { line: [20, 13, 14], say: '<code>place()</code> は <code>mailer.send()</code> を呼びます。知っているのはインターフェースだけです。', run: function (a) {
        a.show('mail'); a.send('dsm', 'mail', 'send()');
        a.later(750, function () { a.flash('mail'); });
      }, wait: 2200 },
      { line: [21, 22, 23], say: 'テストでは代わりに<b>フェイク</b>を注入します。<code>OrderService</code> は一切変わりません。', run: function (a) {
        a.add('root mail', 'dim'); a.show('troot');
        a.move('dsm', 580, 60); a.add('dsm', 'dim'); a.show('dfk');
        a.later(650, function () { a.move('dfk', DSLOT[0], DSLOT[1]); a.set('mv', 'FakeMailer'); });
      }, wait: 2600 },
      { line: [24, 25, 14], say: 'フェイクは呼び出しを記録するだけです。高速で、オフラインで動き、アサートも簡単です。', run: function (a) {
        a.send('troot', 'svc', 'place()');
        a.later(750, function () { a.set('fs', '1'); a.show('pass'); });
      }, wait: 2600 },
      { say: '依存は外部から流れ込み、クラスはインターフェースだけに依存します。', run: function (a) {
        a.hide('pass'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A3. Proxy ======================= */
  S.push({
    id: 'proxy', title: 'Proxy', pillar: '構造', file: 'ImageProxy.java',
    tag: '<b>同じインターフェース</b>を持ち、本物のオブジェクトへのアクセスを制御する代理。',
    code: [
      'interface Image { Pixels load(); }',
      'class HdImage implements Image {',
      '    HdImage(String f) { /* slow I/O */ }',
      '    public Pixels load() { ... }',
      '}',
      'class ImageProxy implements Image {',
      '    private final String file;',
      '    private HdImage real;    // not yet',
      '    private Pixels cache;',
      '    ImageProxy(String f) { file = f; }',
      '    public Pixels load() {',
      '        User u = Session.currentUser();',
      '        if (!u.canView(file))',
      '            throw new SecurityException();',
      '        if (cache != null) return cache;',
      '        if (real == null)    // lazy',
      '            real = new HdImage(file);',
      '        cache = real.load();',
      '        return cache;',
      '    }',
      '}',
      'Image img = new ImageProxy("map.png");',
      'img.load();   // alice: create, slow',
      'img.load();   // alice: from cache',
      'img.load();   // guest: ✗ denied'
    ].join('\n'),
    html: svg() +
      I('ifc', 280, 30, '«interface» Image · load()', { cls: 'chip purple xp-ifc hidden' }) +
      I('alice', 30, 86, '<div class="hd">👩 alice</div><div class="field"><span>保持</span><b>Image</b></div>',
        { w: 180, cls: 'card blue hidden' }) +
      I('guest', 30, 250, '<div class="hd">🕵 guest</div><div class="field"><span>保持</span><b>Image</b></div>',
        { w: 180, cls: 'card gray hidden' }) +
      I('px', 270, 86, '<div class="hd">ImageProxy</div>' +
        '<div class="field"><span>アクセス</span><b id="pa">–</b></div>' +
        '<div class="field"><span>real</span><b id="pr">null</b></div>' +
        '<div class="field"><span>cache</span><b id="pc">empty</b></div>', { w: 250, cls: 'card amber hidden' }) +
      I('ghost', 580, 86, 'HdImage<br>まだ生成されていない', { w: 190, h: 124, cls: 'region xp-ghost hidden' }) +
      I('real', 580, 86, '<div class="hd">HdImage</div><div class="xp-pic">🖼️ <span>map.png · 40 MB</span></div>' +
        '<div class="xp-bar"><i id="bar"></i></div>', { w: 190, cls: 'card green hidden' }) +
      I('tslow', 580, 244, '⏱ 1 回目の読み込み：遅いディスク読み取り', { cls: 'badge amber hidden' }) +
      I('tfast', 580, 286, '⚡ 2 回目の読み込み：キャッシュヒット', { cls: 'badge green hidden' }) +
      I('deny', 270, 334, '✕ SecurityException：HdImage には到達しない', { cls: 'badge red hidden' }) +
      moral(396, 'Proxy：同じインターフェースに制御を追加。遅延・キャッシュ・ガード'),
    steps: [
      { line: [0, 5, 21], say: 'クライアントは <code>Image</code> を保持していますが、実体は同じインターフェースを持つ軽量な<b>プロキシ</b>です。', run: function (a) {
        a.show('ifc alice px');
      }, wait: 2500 },
      { line: [7, 8], say: '重い本物のオブジェクトはまだ存在しません。<code>real</code> と <code>cache</code> は空です。', run: function (a) {
        a.show('ghost');
      }, wait: 2100 },
      { line: [22, 10, 11, 12], say: 'alice が <code>load()</code> を呼びます。プロキシはまずアクセス権をチェックし、許可します。', run: function (a) {
        a.send('alice', 'px', 'load()');
        a.later(750, function () { a.set('pa', '✓ alice'); a.add('px', 'glow'); });
      }, wait: 2200 },
      { line: [14, 15, 16], say: 'キャッシュも本物のオブジェクトもないので、<code>HdImage</code> を<b>遅延</b>生成します。ここが遅い部分です。', run: function (a) {
        a.rm('px', 'glow'); a.hide('ghost'); a.spawn('real', 'px'); a.set('pr', '@HdImage');
        a.later(500, function () { a.add('bar', 'full'); a.show('tslow'); });
      }, wait: 2700 },
      { line: [17, 18, 3], say: '本物の <code>load()</code> に委譲し、ピクセルをキャッシュして返します。', run: function (a) {
        a.send('real', 'px', 'pixels');
        a.later(750, function () { a.set('pc', 'ピクセル ✓'); a.send('px', 'alice', 'pixels', 'ok'); });
      }, wait: 2400 },
      { line: [23, 14], say: '2 回目の呼び出し：<b>キャッシュ</b>から直接返され、本物のオブジェクトには触れません。', run: function (a) {
        a.add('real', 'dim'); a.send('alice', 'px', 'load()');
        a.later(750, function () { a.flash('pc', 'changed'); a.send('px', 'alice', 'pixels', 'ok'); a.show('tfast'); });
      }, wait: 2500 },
      { line: [24, 11, 12, 13], say: 'guest が <code>load()</code> を呼びます。他の処理が動く前に、アクセスチェックで失敗します。', run: function (a) {
        a.show('guest'); a.send('guest', 'px', 'load()', 'bad');
        a.later(750, function () { a.set('pa', '✕ guest'); a.flash('px', 'shake'); a.show('deny'); });
      }, wait: 2700 },
      { say: 'クライアントにはプロキシと本物の区別がつきません。しかしプロキシは、いつ本物を呼ぶか、呼ぶかどうかを決めます。', run: function (a) {
        a.hide('deny'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.LL_ADVANCED = S;
})();
