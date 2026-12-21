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
    id: 'command', title: 'Command with Undo', pillar: 'Behavioral', file: 'Editor.java',
    tag: 'Turn each request into an <b>object</b> — then you can stack it, undo it and redo it.',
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
      I('inv', 30, 46, '<div class="hd">Editor (invoker)</div><div class="row xp-btns">' +
        '<span class="chip blue" id="b-run">run</span><span class="chip purple" id="b-undo">↶ undo</span>' +
        '<span class="chip green" id="b-redo">↷ redo</span></div>', { w: 230, cls: 'card blue hidden' }) +
      I('doc', 300, 46, '<div class="hd">Doc (receiver)</div><div class="xp-doc">"<span id="dtext"></span>"<i class="xp-caret"></i></div>',
        { w: 380, cls: 'card green hidden' }) +
      I('ust', 300, 150, '<span class="region-l">undo stack</span>', { w: 200, h: 225, cls: 'region hidden' }) +
      I('rst', 530, 150, '<span class="region-l">redo stack</span>', { w: 200, h: 225, cls: 'region hidden' }) +
      I('clr', 572, 330, 'redo.clear()', { cls: 'badge red hidden' }) +
      cmd('cm0', '"Hi"') + cmd('cm1', '" all"') + cmd('cm2', '"!"') +
      moral(396, 'Command: requests become objects you can stack, undo and redo'),
    steps: [
      { line: [0, 1, 2, 3], say: 'A <b>command</b> is an object with two methods: <code>execute()</code> and <code>undo()</code>.', run: function (a) {
        a.show('inv doc ust rst');
      }, wait: 2400 },
      { line: [31, 7, 8], say: 'Clicking creates a command object that remembers its receiver and its text.', run: function (a) {
        press(a, 'b-run'); a.spawn('cm0', 'b-run');
      }, wait: 1900 },
      { line: [18, 19, 10], say: 'The invoker calls <code>execute()</code>, then pushes the command on the undo stack.', run: function (a) {
        a.send('cm0', 'doc', 'execute()');
        a.later(750, function () { a.set('dtext', 'Hi'); a.move('cm0', UX, SLOT[0]); });
      }, wait: 2300 },
      { line: [32, 19], say: 'A second command runs and stacks on top.', run: function (a) {
        a.spawn('cm1', 'b-run'); a.later(700, function () { a.send('cm1', 'doc', 'execute()'); });
        a.later(1450, function () { a.set('dtext', 'Hi all'); a.move('cm1', UX, SLOT[1]); });
      }, wait: 2800 },
      { line: [33, 23, 24, 11], say: '<b>Undo</b> pops the top command, calls its <code>undo()</code> and moves it to the redo stack.', run: function (a) {
        press(a, 'b-undo'); a.send('cm1', 'doc', 'undo()', 'bad');
        a.later(750, function () { a.set('dtext', 'Hi'); a.move('cm1', RX, SLOT[0]); });
      }, wait: 2500 },
      { line: [34, 27, 28], say: '<b>Redo</b> pops it back, calls <code>execute()</code> again and returns it to the undo stack.', run: function (a) {
        press(a, 'b-redo'); a.send('cm1', 'doc', 'execute()', 'ok');
        a.later(750, function () { a.set('dtext', 'Hi all'); a.move('cm1', UX, SLOT[1]); });
      }, wait: 2500 },
      { line: [35, 23, 24], say: 'Undo once more — <code>" all"</code> is removed and waits on the redo stack.', run: function (a) {
        press(a, 'b-undo'); a.send('cm1', 'doc', 'undo()', 'bad');
        a.later(750, function () { a.set('dtext', 'Hi'); a.move('cm1', RX, SLOT[0]); });
      }, wait: 2300 },
      { line: [36, 19, 20], say: 'A <b>new</b> command clears the redo stack: that branch of history is gone.', run: function (a) {
        press(a, 'b-run'); a.spawn('cm2', 'b-run');
        a.later(700, function () { a.send('cm2', 'doc', 'execute()'); });
        a.later(1450, function () { a.set('dtext', 'Hi!'); a.move('cm2', UX, SLOT[1]); a.hide('cm1'); a.show('clr'); });
      }, wait: 3000 },
      { say: 'The invoker never knows what a command does — it just runs, stacks and reverses them.', run: function (a) {
        press(a, null); a.hide('clr'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A2. Dependency Injection ======================= */
  var DSLOT = [320, 204];
  S.push({
    id: 'dependency-injection', title: 'Dependency Injection', pillar: 'Creational', file: 'OrderService.java',
    tag: 'A class <b>receives</b> its dependencies instead of building them — so they can be swapped.',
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
      I('root', 30, 46, '<div class="hd">main() · composition root</div>' +
        '<div class="field"><span>new SmtpMailer()</span></div><div class="field"><span>new OrderService(m)</span></div>',
        { w: 240, cls: 'card blue hidden' }) +
      I('troot', 30, 236, '<div class="hd">OrderServiceTest</div>' +
        '<div class="field"><span>new FakeMailer()</span></div><div class="field"><span>new OrderService(fake)</span></div>',
        { w: 240, cls: 'card green hidden' }) +
      I('svc', 290, 100, '<div class="hd">OrderService</div><div class="field"><span>mailer</span><b id="mv">SmtpMailer</b></div>',
        { w: 250, h: 190, cls: 'card purple hidden' }) +
      I('slot', 305, 196, 'needs a <b>Mailer</b>', { w: 220, h: 74, cls: 'xp-slot hidden' }) +
      I('weld', 315, 200, '<div class="hd">new SmtpMailer(…)</div><div class="xp-ops">🔒 hard-coded inside</div>',
        { w: 200, h: 64, cls: 'card red xp-weld hidden' }) +
      I('dsm', 580, 60, '<div class="hd">SmtpMailer</div><div class="xp-ops">implements Mailer</div>',
        { w: 190, h: 56, cls: 'card blue xp-dep hidden' }) +
      I('dfk', 580, 250, '<div class="hd">FakeMailer</div><div class="xp-ops">sent = <b id="fs">0</b></div>',
        { w: 190, h: 56, cls: 'card green xp-dep hidden' }) +
      I('mail', 592, 150, '📧 real SMTP server', { cls: 'chip blue hidden' }) +
      I('hard', 290, 320, '✕ can’t swap it — every test sends real email', { cls: 'badge red hidden' }) +
      I('pass', 290, 320, '✓ assert fake.sent == 1 — no network', { cls: 'badge green hidden' }) +
      moral(396, 'Dependency Injection: ask for what you need, let the root wire it'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Before: <code>OrderService</code> builds its own <code>SmtpMailer</code> with <code>new</code>.', run: function (a) {
        a.show('svc weld');
      }, wait: 2400 },
      { line: 3, say: 'The dependency is welded in — a test can’t replace it, so it would send real email.', run: function (a) {
        a.flash('weld', 'shake'); a.show('hard');
      }, wait: 2500 },
      { line: [6, 7, 9, 10, 11], say: 'After: the class just <b>asks</b> for a <code>Mailer</code> in its constructor.', run: function (a) {
        a.hide('weld hard'); a.show('slot'); a.set('mv', '?');
      }, wait: 2400 },
      { line: [17, 18], say: 'The <b>composition root</b> (or a DI container) creates the real dependency…', run: function (a) {
        a.show('root'); a.spawn('dsm', 'root');
      }, wait: 2000 },
      { line: [19, 10, 11], say: '…and <b>injects</b> it through the constructor.', run: function (a) {
        a.move('dsm', DSLOT[0], DSLOT[1]); a.add('dsm', 'glow');
        a.later(700, function () { a.rm('dsm', 'glow'); a.set('mv', 'SmtpMailer'); });
      }, wait: 2200 },
      { line: [20, 13, 14], say: '<code>place()</code> calls <code>mailer.send()</code> — it only knows the interface.', run: function (a) {
        a.show('mail'); a.send('dsm', 'mail', 'send()');
        a.later(750, function () { a.flash('mail'); });
      }, wait: 2200 },
      { line: [21, 22, 23], say: 'In a test, inject a <b>fake</b> instead — <code>OrderService</code> doesn’t change at all.', run: function (a) {
        a.add('root mail', 'dim'); a.show('troot');
        a.move('dsm', 580, 60); a.add('dsm', 'dim'); a.show('dfk');
        a.later(650, function () { a.move('dfk', DSLOT[0], DSLOT[1]); a.set('mv', 'FakeMailer'); });
      }, wait: 2600 },
      { line: [24, 25, 14], say: 'The fake just records the call: fast, offline and easy to assert.', run: function (a) {
        a.send('troot', 'svc', 'place()');
        a.later(750, function () { a.set('fs', '1'); a.show('pass'); });
      }, wait: 2600 },
      { say: 'Dependencies flow in from outside; the class depends only on an interface.', run: function (a) {
        a.hide('pass'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A3. Proxy ======================= */
  S.push({
    id: 'proxy', title: 'Proxy', pillar: 'Structural', file: 'ImageProxy.java',
    tag: 'A stand-in with the <b>same interface</b> that controls access to the real object.',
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
      I('alice', 30, 86, '<div class="hd">👩 alice</div><div class="field"><span>holds</span><b>Image</b></div>',
        { w: 180, cls: 'card blue hidden' }) +
      I('guest', 30, 250, '<div class="hd">🕵 guest</div><div class="field"><span>holds</span><b>Image</b></div>',
        { w: 180, cls: 'card gray hidden' }) +
      I('px', 270, 86, '<div class="hd">ImageProxy</div>' +
        '<div class="field"><span>access</span><b id="pa">–</b></div>' +
        '<div class="field"><span>real</span><b id="pr">null</b></div>' +
        '<div class="field"><span>cache</span><b id="pc">empty</b></div>', { w: 250, cls: 'card amber hidden' }) +
      I('ghost', 580, 86, 'HdImage<br>not created yet', { w: 190, h: 124, cls: 'region xp-ghost hidden' }) +
      I('real', 580, 86, '<div class="hd">HdImage</div><div class="xp-pic">🖼️ <span>map.png · 40 MB</span></div>' +
        '<div class="xp-bar"><i id="bar"></i></div>', { w: 190, cls: 'card green hidden' }) +
      I('tslow', 580, 244, '⏱ 1st load: slow disk read', { cls: 'badge amber hidden' }) +
      I('tfast', 580, 286, '⚡ 2nd load: cache hit', { cls: 'badge green hidden' }) +
      I('deny', 270, 334, '✕ SecurityException — never reaches HdImage', { cls: 'badge red hidden' }) +
      moral(396, 'Proxy: same interface, extra control — lazy, cached, guarded'),
    steps: [
      { line: [0, 5, 21], say: 'The client holds an <code>Image</code> — really a lightweight <b>proxy</b> with the same interface.', run: function (a) {
        a.show('ifc alice px');
      }, wait: 2500 },
      { line: [7, 8], say: 'The heavy real object doesn’t exist yet: <code>real</code> and <code>cache</code> are empty.', run: function (a) {
        a.show('ghost');
      }, wait: 2100 },
      { line: [22, 10, 11, 12], say: 'alice calls <code>load()</code>: the proxy checks access first — allowed.', run: function (a) {
        a.send('alice', 'px', 'load()');
        a.later(750, function () { a.set('pa', '✓ alice'); a.add('px', 'glow'); });
      }, wait: 2200 },
      { line: [14, 15, 16], say: 'No cache and no real object, so it creates <code>HdImage</code> <b>lazily</b> — the slow part.', run: function (a) {
        a.rm('px', 'glow'); a.hide('ghost'); a.spawn('real', 'px'); a.set('pr', '@HdImage');
        a.later(500, function () { a.add('bar', 'full'); a.show('tslow'); });
      }, wait: 2700 },
      { line: [17, 18, 3], say: 'It delegates to the real <code>load()</code>, caches the pixels and returns them.', run: function (a) {
        a.send('real', 'px', 'pixels');
        a.later(750, function () { a.set('pc', 'pixels ✓'); a.send('px', 'alice', 'pixels', 'ok'); });
      }, wait: 2400 },
      { line: [23, 14], say: 'Second call: served straight from the <b>cache</b> — the real object isn’t touched.', run: function (a) {
        a.add('real', 'dim'); a.send('alice', 'px', 'load()');
        a.later(750, function () { a.flash('pc', 'changed'); a.send('px', 'alice', 'pixels', 'ok'); a.show('tfast'); });
      }, wait: 2500 },
      { line: [24, 11, 12, 13], say: 'A guest calls <code>load()</code>: the access check fails before anything else runs.', run: function (a) {
        a.show('guest'); a.send('guest', 'px', 'load()', 'bad');
        a.later(750, function () { a.set('pa', '✕ guest'); a.flash('px', 'shake'); a.show('deny'); });
      }, wait: 2700 },
      { say: 'Clients can’t tell a proxy from the real thing — but it decides when and whether to call it.', run: function (a) {
        a.hide('deny'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.LL_ADVANCED = S;
})();
