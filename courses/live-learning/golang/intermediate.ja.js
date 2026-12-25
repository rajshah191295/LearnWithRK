/* Go track: Intermediate lessons (level 'mid'): structs and methods, interfaces, errors, generics.
 * Uses the stage kit window.GOL from core.js. Each lesson's R(a, k) paints the full picture of step k.
 * Every class and id starts with tgolang- (CSS: intermediate.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.GOL, I = K.I, svg = K.svg, wire = K.wire, esc = K.esc;
  var S = [];

  /* ======================= 4. Structs and methods ======================= */
  var D4 = { START: 5000, PAY: 1200, BIG: 9000 };
  var D4_AFTER = D4.START - D4.PAY;
  if (D4_AFTER !== 3800 || D4_AFTER >= D4.BIG) throw new Error('go-structs-methods: data drifted');
  var C4 = { code: {
    type: 'type Wallet struct', f: [['Owner', 'string'], ['Balance', 'int']],
    ken: 'ken', owner: '"Ken"',
    m: [['CanPay(yen) bool', 'value'], ['Pay(yen) error', 'pointer']],
    copyHd: 'w (a copy inside badPay)', payHd: '(w *Wallet) Pay', ptr: '→ &ken',
    err: 'ken.Pay(9000) → ErrLowBalance'
  } };
  var R4 = function (a, k) {
    K.on(a, 'tgolang-c4-ty', true);
    K.cls(a, 'tgolang-c4-tf0 tgolang-c4-tf1', 'tgolang-hot', k === 6);
    K.on(a, 'tgolang-c4-ken', k >= 1);
    a.text('tgolang-c4-kbv', String(k >= 4 ? D4_AFTER : D4.START));
    K.tone(a, 'tgolang-c4-ken', k >= 4 ? 'blue' : 'green');
    K.on(a, 'tgolang-c4-ms', k >= 2);
    K.cls(a, 'tgolang-c4-m0', 'tgolang-hot', k === 2 || k === 7);
    K.cls(a, 'tgolang-c4-m1', 'tgolang-hot', k === 4 || k === 5 || k === 7);
    K.on(a, 'tgolang-c4-cp tgolang-c4-wc', k === 3);
    K.on(a, 'tgolang-c4-pay tgolang-c4-wp', k === 4 || k === 5);
    K.on(a, 'tgolang-c4-err', k === 5);
    K.on(a, 'tgolang-c4-exp', k === 6);
    K.on(a, 'tgolang-c4-rule', k === 7);
    K.on(a, 'tgolang-c4-moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'go-structs-methods', title: '構造体とメソッド', pillar: '型', file: 'wallet.go',
    tag: '<b>構造体</b>はフィールドをまとめ、<b>メソッド</b>はレシーバー付きの関数です。<b>ポインターレシーバー</b>は元の値を変え、値レシーバーはコピーを受け取ります。',
    code: [
      '// wallet.go · Kumo Pay (fictional)',
      'type Wallet struct {',
      '    Owner   string',
      '    Balance int // yen',
      '}',
      '',
      'func (w Wallet) CanPay(yen int) bool {',
      '    return w.Balance >= yen',
      '}',
      '',
      'func (w *Wallet) Pay(yen int) error {',
      '    if !w.CanPay(yen) {',
      '        return ErrLowBalance',
      '    }',
      '    w.Balance -= yen',
      '    return nil',
      '}',
      '',
      '// takes a copy: the caller sees nothing',
      'func badPay(w Wallet, yen int) {',
      '    w.Balance -= yen',
      '}',
      '',
      'ken := Wallet{Owner: "Ken",',
      '    Balance: 5000}',
      'badPay(ken, 1200)    // ken: 5000',
      'ken.Pay(1200)        // ken: 3800',
      'err := ken.Pay(9000) // ErrLowBalance'
    ].join('\n'),
    html: svg(wire('tgolang-c4-wc', 'M 390 132 L 390 166', { cls: 'dashed' }) +
        wire('tgolang-c4-wp', 'M 530 210 C 500 210, 500 90, 492 80', { cls: 'tgolang-blue' })) +
      K.box('tgolang-c4-ty', 20, 16, 230, '<div class="tgolang-hd">' + esc(C4.code.type) + '</div>' +
        C4.code.f.map(function (r, i) { return K.field('tgolang-c4-tf' + i, r[0], r[1]); }).join(''), 'purple') +
      K.box('tgolang-c4-ken', 290, 16, 200, '<div class="tgolang-hd">' + C4.code.ken + '</div>' +
        K.field('tgolang-c4-ko', 'Owner', esc(C4.code.owner)) + K.field('tgolang-c4-kb', 'Balance', ''), 'green') +
      K.box('tgolang-c4-ms', 530, 16, 250, '<div class="tgolang-hd">Wallet のメソッド</div>' +
        C4.code.m.map(function (r, i) { return K.field('tgolang-c4-m' + i, esc(r[0]), r[1]); }).join(''), 'blue') +
      K.box('tgolang-c4-cp', 290, 170, 200, '<div class="tgolang-hd">' + esc(C4.code.copyHd) + '</div>' +
        K.field('tgolang-c4-co', 'Owner', esc(C4.code.owner)) + K.field('tgolang-c4-cb', 'Balance', String(D4_AFTER)), 'amber') +
      K.box('tgolang-c4-pay', 530, 170, 250, '<div class="tgolang-hd">' + esc(C4.code.payHd) + '</div>' +
        K.field('tgolang-c4-pw', 'w', esc(C4.code.ptr)) + '<div class="tgolang-sub">元の値そのものに作用する</div>', 'blue') +
      K.chip('tgolang-c4-err', 530, 290, esc(C4.code.err), 'red') +
      K.note('tgolang-c4-exp', 20, 170, 240, '先頭が大文字の名前は<b>エクスポート</b>されます: Owner、Balance、Pay。badPay は自分のパッケージ内でしか見えません。', 'purple') +
      K.note('tgolang-c4-rule', 20, 300, 470, '実際のコードでは混ぜないこと。1 つのメソッドでポインターレシーバーが必要なら、その型の全メソッドをポインターレシーバーにします。', 'amber') +
      K.moral('tgolang-c4-moral', '値レシーバーはコピーを読み、ポインターレシーバーは元を変える'),
    steps: K.steps(R4, [
      [[1, 2, 3, 4], '<b>構造体</b>は名前付きフィールドを 1 つの型にまとめます。Go にクラスはなく、構造体とメソッドがその役目を果たします。', 3400],
      [[23, 24], '<b>構造体リテラル</b>で値を作ります。フィールド名を書くと読みやすく、後でフィールドが増えても安全です。', 3600, 'tgolang-c4-ken'],
      [[6, 7, 8], '<b>メソッド</b>は名前の前に<b>レシーバー</b>を持つ関数です。CanPay は読むだけなので、値レシーバーで十分です。', 3800, 'tgolang-c4-ms'],
      [[18, 19, 20, 21, 25], 'Go は引数を<b>値渡し</b>します。badPay は自分のコピーを 3800 にしますが、ken は <b>5000</b> のままです。', 4000, 'tgolang-c4-cp'],
      [[10, 14, 26], '<b>ポインターレシーバー</b> (*Wallet) は元の値に作用します。ken.Pay(1200) で ken は <b>3800</b> になります。&amp;ken は Go が取ってくれます。', 4200, 'tgolang-c4-kbv'],
      [[11, 12, 27], 'Pay はまず確認します。3800 は 9000 より少ないので <b>ErrLowBalance</b> を返し、残高は変わりません。', 3800, 'tgolang-c4-err'],
      [[2, 3, 10], '先頭が大文字だと名前が<b>エクスポート</b>されます (Owner、Pay)。badPay のような小文字の名前はパッケージ内に留まります。', 3800, 'tgolang-c4-exp'],
      [[6, 10], 'この例は違いを見せるためにレシーバーを混ぜています。実際のコードでは型ごとに 1 種類、たいていポインターにそろえます。', 3800, 'tgolang-c4-rule'],
      [[10], '値レシーバーはコピーを読み、<b>ポインターレシーバー</b>は元を変えます。', 3200]
    ])
  });

  /* ======================= 5. Interfaces ======================= */
  var C5 = { code: {
    iface: 'Send(to, msg string) error',
    impl: [['Email', 'From: "desk@hoshi.example"'], ['SMS', 'Sender: "HOSHI"'], ['*fake', 'sent: []string']],
    remind: 'Remind(n Notifier, to)',
    ival: [['Email', '{desk@hoshi.example}'], ['SMS', '{HOSHI}']],
    check: 'var _ Notifier = (*fake)(nil)  ✓ build',
    small: ['io.Reader     Read(p []byte) (int, error)', 'io.Writer     Write(p []byte) (int, error)', 'fmt.Stringer  String() string', 'error         Error() string']
  } };
  var R5 = function (a, k) {
    K.on(a, 'tgolang-c5-if', true);
    K.on(a, 'tgolang-c5-i0 tgolang-c5-w0', k >= 1);
    K.on(a, 'tgolang-c5-i1 tgolang-c5-w1', k >= 2);
    K.on(a, 'tgolang-c5-i2 tgolang-c5-w2', k >= 6);
    K.on(a, 'tgolang-c5-rm tgolang-c5-wr', k >= 3);
    K.on(a, 'tgolang-c5-iv', k === 4 || k === 5);
    var v = C5.code.ival[k >= 5 ? 1 : 0];
    a.text('tgolang-c5-iv0v', esc(v[0]));
    a.text('tgolang-c5-iv1v', esc(v[1]));
    K.cls(a, 'tgolang-c5-i0', 'glow', k === 4);
    K.cls(a, 'tgolang-c5-i1', 'glow', k === 5);
    K.cls(a, 'tgolang-c5-i2', 'glow', k === 6);
    K.on(a, 'tgolang-c5-ck', k === 7);
    K.on(a, 'tgolang-c5-sm', k === 8);
    K.on(a, 'tgolang-c5-moral', k >= 9);
    if (k === 4) a.send('tgolang-c5-rm', 'tgolang-c5-i0', 'Send');
    if (k === 5) a.send('tgolang-c5-rm', 'tgolang-c5-i1', 'Send');
  };
  S.push({
    level: 'mid', id: 'go-interfaces', title: 'インターフェース', pillar: 'インターフェース', file: 'notify.go',
    tag: '<b>インターフェース</b>はメソッドの一覧です。それを持つ型はどれも自動的に<b>満たす</b>ので、コードは具体的な型ではなく振る舞いに依存できます。',
    code: [
      '// notify.go · Hoshi Clinic (fictional)',
      'type Notifier interface {',
      '    Send(to, msg string) error',
      '}',
      '',
      'type Email struct{ From string }',
      'func (Email) Send(to, msg string) error {',
      '    return smtpSend(to, msg)',
      '}',
      'type SMS struct{ Sender string }',
      'func (SMS) Send(to, msg string) error {',
      '    return gatewaySend(to, msg)',
      '}',
      '',
      'func Remind(n Notifier, to string) error {',
      '    return n.Send(to, "Visit at 10:00")',
      '}',
      '',
      'Remind(Email{From: "desk@hoshi.example"},',
      '    "mika@example.com")',
      'Remind(SMS{Sender: "HOSHI"},',
      '    "090-0000-0000")',
      '',
      '// in tests: a fake that records calls',
      'type fake struct{ sent []string }',
      'func (f *fake) Send(to, _ string) error {',
      '    f.sent = append(f.sent, to)',
      '    return nil',
      '}',
      'var _ Notifier = (*fake)(nil) // check'
    ].join('\n'),
    html: svg(wire('tgolang-c5-w0', 'M 556 50 L 504 50', { cls: 'tgolang-ok' }) +
        wire('tgolang-c5-w1', 'M 556 150 C 530 150, 524 86, 500 74', { cls: 'tgolang-ok' }) +
        wire('tgolang-c5-w2', 'M 556 252 C 516 252, 504 100, 470 86', { cls: 'tgolang-ok' }) +
        wire('tgolang-c5-wr', 'M 244 176 C 280 176, 300 120, 330 90', { cls: 'tgolang-blue' })) +
      K.box('tgolang-c5-if', 300, 16, 210, '<div class="tgolang-hd">Notifier インターフェース</div>' + K.code(C5.code.iface), 'purple') +
      C5.code.impl.map(function (r, i) {
        return K.box('tgolang-c5-i' + i, 560, 16 + i * 102, 220, '<div class="tgolang-hd">' + esc(r[0]) + '</div>' + K.code(r[1], '', true) +
          '<div class="tgolang-sub">Send(to, msg) あり ✓</div>', 'green');
      }).join('') +
      K.box('tgolang-c5-rm', 20, 140, 224, '<div class="tgolang-hd">' + esc(C5.code.remind) + '</div><div class="tgolang-sub">知っているのはインターフェースだけ。Email も SMS も知らない</div>', 'blue') +
      K.box('tgolang-c5-iv', 20, 262, 260, '<div class="tgolang-hd">インターフェース値 n</div>' +
        K.field('tgolang-c5-iv0', '型', '') + K.field('tgolang-c5-iv1', '値', ''), 'amber') +
      K.chip('tgolang-c5-ck', 290, 300, esc(C5.code.check), 'green') +
      K.box('tgolang-c5-sm', 20, 232, 520, '<div class="tgolang-hd">標準ライブラリの小さなインターフェース</div>' +
        C5.code.small.map(function (s) { return K.code(s); }).join(''), 'purple') +
      K.moral('tgolang-c5-moral', '小さなインターフェースに依存する。メソッドを持つ型ならどれでも合う'),
    steps: K.steps(R5, [
      [[1, 2, 3], '<b>インターフェース</b>はメソッドの一覧です。Notifier が求めるのは 1 つ: Send(to, msg) error。', 3400],
      [[5, 6, 7, 8], 'Email はまさにそのシグネチャの Send を持つので、Notifier を<b>満たします</b>。「implements」キーワードはありません。', 3800, 'tgolang-c5-i0'],
      [[9, 10, 11, 12], 'SMS も満たします。どちらの型も Notifier に触れていません。一致はコンパイラーが<b>暗黙に</b>確認します。', 3600, 'tgolang-c5-i1'],
      [[14, 15, 16], 'Remind は<b>どんな Notifier でも</b>受け取ります。具体的な型ではなく振る舞いに依存しています。', 3400, 'tgolang-c5-rm'],
      [[18, 19], 'インターフェース値は 2 つを持ちます: <b>具体的な型</b>と<b>値</b>。ここでは Email なので、呼び出しは Email.Send を実行します。', 4000, 'tgolang-c5-iv'],
      [[20, 21], '同じ関数で値だけ違います。今度の型は <b>SMS</b> で、リマインダーはショートメッセージで届きます。', 3600, 'tgolang-c5-iv0v'],
      [[23, 24, 25, 26, 27, 28], 'テストでは、送信せずに呼び出しを記録する<b>フェイク</b>を渡します。モックライブラリは要りません。', 3600, 'tgolang-c5-i2'],
      [[29], 'この行は実行時のコストがゼロで、*fake が Notifier を満たさなくなったら<b>ビルド</b>が失敗します。', 3600, 'tgolang-c5-ck'],
      [[1, 2], '標準ライブラリは<b>小さなインターフェース</b>でできています: io.Reader、io.Writer、fmt.Stringer、error。どれもメソッド 1 つです。', 3800, 'tgolang-c5-sm'],
      [[14], '<b>小さなインターフェース</b>に依存すれば、正しいメソッドを持つ型はどれでも合います。', 3200]
    ])
  });

  /* ======================= 6. Errors as values ======================= */
  var D6 = { STOCK: 3, QTY: 5, ORDER: 42 };
  if (!(D6.STOCK < D6.QTY)) throw new Error('go-errors: data drifted');
  var C6 = { code: {
    sent: 'ErrOutOfStock', sentV: 'errors.New("out of stock")',
    frames: ['main()', 'PlaceOrder(42, "matcha", 5)', 'reserve("matcha", 5)'],
    stock: 'stock["matcha"]', qty: 'qty',
    pre3: 'order 42: ', pre2: 'reserve matcha: ', base: 'out of stock',
    out: 'order 42: reserve matcha: out of stock',
    is: 'errors.Is(err, ErrOutOfStock) → true', http: '409 Conflict · "Sold out"',
    check: 'if err != nil { … }'
  } };
  var FY6 = [16, 108, 200];
  var R6 = function (a, k) {
    K.on(a, 'tgolang-c6-se', true);
    K.on(a, 'tgolang-c6-f0', true);
    K.on(a, 'tgolang-c6-f1 tgolang-c6-f2', k >= 1);
    K.cls(a, 'tgolang-c6-sk', 'tgolang-badf', k >= 1);
    K.cls(a, 'tgolang-c6-f2', 'tgolang-hotframe', k === 1 || k === 2);
    K.cls(a, 'tgolang-c6-f1', 'tgolang-hotframe', k === 3);
    K.cls(a, 'tgolang-c6-f0', 'tgolang-hotframe', k >= 4 && k <= 7);
    K.on(a, 'tgolang-c6-ec', k >= 2 && k <= 4);
    a.move('tgolang-c6-ec', 236, (k <= 2 ? FY6[2] : k === 3 ? FY6[1] : FY6[0]) + 40);
    K.on(a, 'tgolang-c6-chk', k === 3);
    K.on(a, 'tgolang-c6-ch', k >= 2);
    K.cls(a, 'tgolang-c6-L3', 'tgolang-off', k < 4);
    K.cls(a, 'tgolang-c6-L1', 'tgolang-hit', k === 6 || k === 7);
    K.on(a, 'tgolang-c6-term', k >= 5);
    K.tset(a, 'tgolang-c6-term', '$ go run .\n' + C6.code.out);
    K.on(a, 'tgolang-c6-is', k === 6 || k === 7);
    K.on(a, 'tgolang-c6-http', k === 7);
    K.on(a, 'tgolang-c6-pn', k === 8);
    K.on(a, 'tgolang-c6-moral', k >= 9);
  };
  S.push({
    level: 'mid', id: 'go-errors', title: '値としてのエラー', pillar: 'エラー', file: 'order.go',
    tag: 'Go では失敗は error 型の普通の<b>戻り値</b>です。確認し、文脈を付けて<b>ラップ</b>し、<b>errors.Is</b> で判定します。',
    code: [
      '// order.go · Mochi Mart (fictional)',
      'var ErrOutOfStock =',
      '    errors.New("out of stock")',
      '',
      'func reserve(item string, qty int) error {',
      '    if stock[item] < qty {',
      '        return fmt.Errorf("reserve %s: %w",',
      '            item, ErrOutOfStock)',
      '    }',
      '    stock[item] -= qty',
      '    return nil',
      '}',
      '',
      'func PlaceOrder(id int, item string,',
      '    qty int) error {',
      '    err := reserve(item, qty)',
      '    if err != nil {',
      '        return fmt.Errorf("order %d: %w",',
      '            id, err)',
      '    }',
      '    return nil',
      '}',
      '',
      'err := PlaceOrder(42, "matcha", 5)',
      'fmt.Println(err)',
      '// order 42: reserve matcha: out of stock',
      'if errors.Is(err, ErrOutOfStock) {',
      '    // "sold out" page, HTTP 409',
      '}',
      '// panic only for bugs, never for',
      '// expected failures like this one'
    ].join('\n'),
    html: C6.code.frames.map(function (f, i) {
        return K.box('tgolang-c6-f' + i, 20, FY6[i], 290, '<div class="tgolang-frame">' + esc(f) + '</div>' +
          (i === 2 ? K.field('tgolang-c6-sk', esc(C6.code.stock) + ' &lt; ' + C6.code.qty, D6.STOCK + ' &lt; ' + D6.QTY) : '<div class="tgolang-sub">' + (i === 0 ? '呼び出し元: ユーザーに見せる内容を決める' : '注文番号を付け加える') + '</div>'), 'blue');
      }).join('') +
      K.chip('tgolang-c6-ec', 236, FY6[2] + 40, 'err', 'red') +
      K.chip('tgolang-c6-chk', 120, FY6[1] + 62, esc(C6.code.check), 'amber') +
      K.box('tgolang-c6-se', 340, 16, 300, '<div class="tgolang-hd">' + C6.code.sent + '</div>' + K.code(C6.code.sentV), 'red') +
      I('tgolang-c6-ch', 340, 118, '<div class="tgolang-hd" style="--c: var(--muted)">ラップされたエラー値</div>' +
        '<div class="tgolang-layer" id="tgolang-c6-L3"><span class="tgolang-pre">' + esc(C6.code.pre3) + '</span>' +
        '<div class="tgolang-layer" id="tgolang-c6-L2"><span class="tgolang-pre">' + esc(C6.code.pre2) + '</span>' +
        '<div class="tgolang-layer" id="tgolang-c6-L1">' + esc(C6.code.base) + '</div></div></div>', { w: 440, cls: 'hidden' }) +
      K.term('tgolang-c6-term', 340, 262, 440) +
      K.chip('tgolang-c6-is', 340, 330, esc(C6.code.is), 'green') +
      K.chip('tgolang-c6-http', 340, 290, esc(C6.code.http), 'amber') +
      K.note('tgolang-c6-pn', 20, 300, 300, '<b>panic</b> はプログラムを止めます。起きてはならないバグのために取っておき、品切れには使いません。', 'red') +
      K.moral('tgolang-c6-moral', 'エラーはすべて確認し、文脈を付けてラップし、errors.Is で判定する'),
    steps: K.steps(R6, [
      [[1, 2], 'Go の <b>error</b> は普通の値です。ErrOutOfStock のようなパッケージレベルの<b>センチネル</b>が、既知の失敗 1 つに名前を付けます。', 3600],
      [[4, 5], 'main が PlaceOrder を呼び、PlaceOrder が reserve を呼びます。抹茶の在庫は 3 つで、注文は 5 つです。', 3600, 'tgolang-c6-sk'],
      [[6, 7], 'reserve は例外を投げずにエラーを<b>返します</b>。<b>%w</b> 付きの fmt.Errorf がセンチネルをラップし、商品名を加えます。', 4000, 'tgolang-c6-ch'],
      [[15, 16], '呼び出し元は呼び出しの直後に <b>if err != nil</b> を確認します。エラーは渡したときだけ上へ伝わります。', 3800, 'tgolang-c6-chk'],
      [[17, 18], 'PlaceOrder は注文番号を付けてさらにラップします。層ごとに<b>文脈</b>が加わり、最後のメッセージで全体が分かります。', 4000, 'tgolang-c6-L3'],
      [[23, 24, 25], '表示すると、チェーンはパスのように読めます: <b>order 42: reserve matcha: out of stock</b>。', 3600, 'tgolang-c6-term'],
      [[26], '<b>errors.Is</b> は ErrOutOfStock が見つかるまで 1 層ずつほどきます。エラーの文字列を == で比べてはいけません。', 3800, 'tgolang-c6-L1'],
      [[27], 'これで呼び出し元は適切な応答を選べます。たとえば「品切れ」ページと HTTP <b>409</b> です。', 3400, 'tgolang-c6-http'],
      [[29, 30], '<b>panic</b> はバグ (不変条件の破れ) のためのもので、品切れのような想定内の失敗には使いません。', 3600, 'tgolang-c6-pn'],
      [[16], 'エラーはすべて確認し、文脈を付けて<b>ラップ</b>し、<b>errors.Is</b> で判定します。', 3200]
    ])
  });

  /* ======================= 7. Generics ======================= */
  var D7 = { IN: [100, 250] };
  var D7_OUT = D7.IN.map(function (p) { return p + '円'; });
  var D7_CALLS = [[3, 7], [2.5, 1.5], ['kiwi', 'apple']].map(function (p) { return p[0] > p[1] ? p[0] : p[1]; });
  if (D7_CALLS.join() !== '7,2.5,kiwi' || D7_OUT.join() !== '100円,250円') throw new Error('go-generics: data drifted');
  var C7 = { code: {
    dup: ['func MaxInt(a, b int) int', 'func MaxF64(a, b float64) float64', 'func MaxStr(a, b string) string'],
    gen: 'func Max[T cmp.Ordered](a, b T) T',
    allow: ['int  int8 … int64  uint …', 'float32  float64', 'string'],
    calls: [['Max(3, 7) → 7', 'T = int'], ['Max(2.5, 1.5) → 2.5', 'T = float64'], ['Max("kiwi", "apple") → "kiwi"', 'T = string'], ['Max([]int{1}, nil)', '✗ compile error']],
    map: 'Map[T, U any](xs []T, f func(T) U) []U', f: 'func(p int) string'
  } };
  var R7 = function (a, k) {
    K.on(a, 'tgolang-c7-d0 tgolang-c7-d1 tgolang-c7-d2', true);
    K.cls(a, 'tgolang-c7-d0 tgolang-c7-d1 tgolang-c7-d2', 'tgolang-dimmed', k >= 1);
    K.on(a, 'tgolang-c7-gen', k >= 1);
    K.on(a, 'tgolang-c7-gate', k >= 2);
    for (var i = 0; i < 4; i++) K.on(a, 'tgolang-c7-c' + i, k >= 3 + i);
    K.on(a, 'tgolang-c7-map', k >= 7);
    K.on(a, 'tgolang-c7-in0 tgolang-c7-in1 tgolang-c7-fx tgolang-c7-o0 tgolang-c7-o1 tgolang-c7-wa tgolang-c7-wb', k >= 8);
    K.on(a, 'tgolang-c7-moral', k >= 9);
  };
  S.push({
    level: 'mid', id: 'go-generics', title: 'ジェネリクス', pillar: 'ジェネリクス', file: 'generic.go',
    tag: '<b>型パラメーター</b>で 1 つの関数を多くの型に使えます。どの型を許すかは<b>制約</b>が決めます。すべてコンパイル時に検査されます。',
    code: [
      '// generic.go · type parameters',
      'func MaxInt(a, b int) int { … }',
      'func MaxF64(a, b float64) float64 { … }',
      'func MaxStr(a, b string) string { … }',
      '',
      'func Max[T cmp.Ordered](a, b T) T {',
      '    if a > b {',
      '        return a',
      '    }',
      '    return b',
      '}',
      '',
      'Max(3, 7)            // 7: T is int',
      'Max(2.5, 1.5)        // 2.5: float64',
      'Max("kiwi", "apple") // "kiwi"',
      '// Max([]int{1}, nil) ✗ []int does',
      '// not satisfy cmp.Ordered',
      '',
      'func Map[T, U any](xs []T,',
      '    f func(T) U) []U {',
      '    out := make([]U, 0, len(xs))',
      '    for _, x := range xs {',
      '        out = append(out, f(x))',
      '    }',
      '    return out',
      '}',
      'labels := Map([]int{100, 250},',
      '    func(p int) string {',
      '        return fmt.Sprint(p, "円")',
      '    }) // ["100円" "250円"]'
    ].join('\n'),
    html: svg(wire('tgolang-c7-wa', 'M 160 345 L 196 345') + wire('tgolang-c7-wb', 'M 376 345 L 410 345')) +
      C7.code.dup.map(function (s, i) { return K.box('tgolang-c7-d' + i, 20, 16 + i * 52, 340, K.code(s), 'gray'); }).join('') +
      K.box('tgolang-c7-gen', 20, 176, 340, '<div class="tgolang-hd">ジェネリック関数 1 つ</div>' + K.code(C7.code.gen), 'blue') +
      K.box('tgolang-c7-gate', 400, 16, 380, '<div class="tgolang-hd">cmp.Ordered が許す型</div>' +
        C7.code.allow.map(function (s) { return '<span class="tgolang-type">' + esc(s) + '</span> '; }).join('') +
        '<div class="tgolang-sub">&lt; と &gt; が使える型</div>', 'purple') +
      C7.code.calls.map(function (c, i) {
        return K.chip('tgolang-c7-c' + i, 400, 122 + i * 40, esc(c[0]) + ' <span class="tgolang-type">' + esc(c[1]) + '</span>', i === 3 ? 'red' : 'green');
      }).join('') +
      K.box('tgolang-c7-map', 20, 250, 340, K.code(C7.code.map) + '<div class="tgolang-sub"><b>any</b> = 型の制限なし</div>', 'blue') +
      D7.IN.map(function (v, i) { return K.chip('tgolang-c7-in' + i, 20 + i * 70, 330, String(v), 'gray'); }).join('') +
      K.chip('tgolang-c7-fx', 200, 330, esc(C7.code.f), 'amber') +
      D7_OUT.map(function (v, i) { return K.chip('tgolang-c7-o' + i, 414 + i * 100, 330, '"' + v + '"', 'green'); }).join('') +
      K.moral('tgolang-c7-moral', 'アルゴリズムは 1 回だけ書き、型検査はそのまま'),
    steps: K.steps(R7, [
      [[1, 2, 3], 'ジェネリクスがないと、型ごとに同じ関数をコピーします: MaxInt、MaxF64、MaxStr。同じ処理が 3 回です。', 3600],
      [[5, 6, 7, 8, 9, 10], '<b>型パラメーター</b> [T …] で 1 つの関数を多くの型に使えます。ジェネリクスは <b>Go 1.18</b> で入りました。', 3600, 'tgolang-c7-gen'],
      [[5], '<b>制約</b> cmp.Ordered は T になれる型を決めます: 整数、浮動小数点数、文字列、つまり &lt; と &gt; が使える型です。', 4000, 'tgolang-c7-gate'],
      [[12], 'Max(3, 7): コンパイラーは引数から T = int と<b>推論</b>し、<b>7</b> を返します。', 3200, 'tgolang-c7-c0'],
      [[13], 'Max(2.5, 1.5): 今度は T = float64 で、結果は <b>2.5</b>。本体は 1 つで、使うたびに型検査されます。', 3400, 'tgolang-c7-c1'],
      [[14], '文字列はバイトごとに比べるので、"kiwi" は "apple" より後になり、結果は <b>"kiwi"</b> です。', 3400, 'tgolang-c7-c2'],
      [[15, 16], 'スライスには &lt; 演算子がないので制約を満たしません。実行時のクラッシュではなく<b>コンパイルエラー</b>です。', 3800, 'tgolang-c7-c3'],
      [[18, 19, 20, 21, 22, 23, 24, 25], 'Map は型パラメーターを 2 つ持ちます: 入力の T と出力の U。<b>any</b> はまったく制限なしという意味です。', 3600, 'tgolang-c7-map'],
      [[26, 27, 28, 29], 'Map は渡した関数で []int{100, 250} を []string{"100円", "250円"} に変えます。', 3600],
      [[5], '多くの型で<b>アルゴリズム</b>が同じならジェネリクス、型が<b>振る舞い</b>を共有するならインターフェース。Go 1.21 では組み込みの min と max も追加されました。', 4200]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'go-structs-methods': {
      facts: [['構造体リテラル', 'Wallet{Owner: "Ken", Balance: 5000}'], ['値レシーバー', 'func (w Wallet) M(): コピーに作用する'],
        ['ポインターレシーバー', 'func (w *Wallet) M(): 元の値を変えられる'], ['エクスポート', '先頭が大文字。他のパッケージから見える'],
        ['埋め込み', '名前のないフィールドで、内側の型のメソッドが昇格する']],
      pitfalls: ['大きな構造体を値渡しすると呼び出しのたびにコピーされます。大きいときや変更が必要なときはポインターを使います。',
        'sync.Mutex を含む構造体は、最初に使った後でコピーしてはいけません。ポインターレシーバーを使います。',
        'Wallet{"Ken", 5000} のようなキーなしリテラルは、誰かがフィールドを足すと壊れます。フィールド名を書きます。'],
      uses: ['ルールを 1 か所にまとめるメソッドを持つドメイン型 (Order、Customer、Invoice)。',
        'JSON や環境変数から埋める設定構造体。ゼロ値がそのまま妥当な既定値になる。'],
      interview: [{ q: 'ポインターレシーバーを選ぶのはいつ?', a: 'メソッドがレシーバーを変える必要があるとき、構造体が大きいとき、コピーしてはいけないもの (ミューテックスなど) を含むときです。一貫性のため、型ごとにレシーバーの種類は 1 つにします。' },
        { q: 'Go に継承はある?', a: 'ありません。Go は合成を使います。フィールドやメソッドを再利用するには構造体を別の構造体に埋め込み、多態性にはインターフェースを使います。' }]
    },
    'go-interfaces': {
      facts: [['暗黙の充足', 'メソッドを持つだけでインターフェースを満たす。キーワードは不要'],
        ['インターフェース値', '(具体的な型, 値) の組。両方 nil のときだけ nil'],
        ['any', 'interface{} の別名。どんな値でもよい'], ['型スイッチ', 'switch v := x.(type) { case Email: … }'],
        ['メソッドセット', '*T のメソッドは T のメソッドセットに入らない: &v や (*T)(nil) を使う']],
      pitfalls: ['nil の *MyErr を error として返すと、nil でないインターフェースになります (型あり、値は nil)。代わりにリテラルの nil を返します。',
        '唯一の実装の隣に大きなインターフェースを定義すること。小さなインターフェースを使う側 (利用者側) で定義します。',
        'any の使いすぎ: コンパイル時の検査を失い、あちこちで型アサーションが必要になります。'],
      uses: ['io.Reader と io.Writer のおかげで、同じコードがファイルからもネットワークソケットからもテスト用バッファからも読めます。',
        '単体テストで、本物の決済やメールのクライアントをフェイクに差し替える。'],
      interview: [{ q: '「インターフェースを受け取り、構造体を返す」とはどういう意味?', a: '関数は必要最小限のインターフェースを受け取るので、呼び出し側は合うものを何でも渡せます。一方で具体的な型を返すので、呼び出し側はアサーションなしにすべてのメソッドとフィールドを使えます。' },
        { q: 'error インターフェースに入れた nil ポインターが err != nil の判定で引っかかるのはなぜ?', a: 'インターフェースは型 (ポインター型) と nil の値を持っています。インターフェースが nil になるのは両方が nil のときだけなので、err != nil は true です。' }]
    },
    'go-errors': {
      facts: [['error', '組み込みインターフェース: Error() string'], ['fmt.Errorf の %w', 'errors.Is / errors.As が見つけられるようにエラーをラップする'],
        ['errors.Is(err, target)', 'target がチェーンのどこかにあるか?'], ['errors.As(err, &t)', 'チェーンから指定した型のエラーを探す'],
        ['errors.Join', '複数のエラーを 1 つにまとめる (Go 1.20 以降)']],
      pitfalls: ['_ でエラーを無視すると本当の失敗が隠れます。少なくともログに出します。',
        'err.Error() の文字列比較は、誰かがメッセージを言い換えた途端に壊れます。errors.Is か errors.As を使います。',
        '%w ではなく %v でラップすると、文字列は残りますが errors.Is が使えなくなります。',
        '同じエラーを各層でログに出しつつ返すと、ログが重複します。処理は最上位で 1 回だけにします。'],
      uses: ['ドメインのエラー (見つからない、競合、不正な入力) を 1 か所で HTTP ステータスコードに対応付ける。',
        'errors.Is や errors.As で一時的な失敗だけを見分けて再試行する。'],
      interview: [{ q: 'Go が例外を投げずにエラーを返すのはなぜ?', a: 'エラーは値なので、起こり得る失敗が関数のシグネチャに表れ、その場で処理されます。制御の流れは明示的なままで、panic は本当のバグのために残されています。' },
        { q: 'errors.Is と errors.As の違いは?', a: 'errors.Is は特定のエラー値 (センチネルなど) がチェーンにあるかを調べます。errors.As は指定した型のエラーを探してその値を渡してくれるので、フィールドを読めます。' }]
    },
    'go-generics': {
      facts: [['型パラメーター', 'func F[T C](x T): T は呼び出しごとに決まる'], ['制約', 'T を制限するインターフェース (例: cmp.Ordered)'],
        ['any / comparable', '制限なし / == が使える型 (マップのキー)'], ['~int', '基底型が int である任意の型'],
        ['slices と maps パッケージ', '標準ライブラリのジェネリックな補助関数 (Go 1.21 以降)']],
      pitfalls: ['何でもジェネリックにすること。今使う型が 1 つだけなら普通の関数を書きます。',
        'メソッドは独自の型パラメーターを持てません。持てるのは関数と型だけです。',
        '浮動小数点数は順序付きですが、NaN は何と比べても false なので、NaN を含む Max は意外な結果になり得ます。'],
      uses: ['再利用できるコレクションの補助関数: filter、map、group by、集合型。',
        'interface{} や型アサーションなしの、型付きキャッシュや結果型。'],
      interview: [{ q: 'インターフェースではなくジェネリクスを選ぶのはいつ?', a: '同じアルゴリズムを多くの型で動かし、具体的な型をそのまま返したいとき (Max や型付き集合など) です。型がメソッドで振る舞いを共有するならインターフェースが向いています。' },
        { q: 'comparable 制約は何を許す?', a: '== と != が使える型、つまりマップのキーに必要なものです。スライス、マップ、関数は comparable ではありません。' }]
    }
  });
})();
