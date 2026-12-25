/* Software Testing track: Advanced lessons (level 'adv'): property-based tests, contract tests, end-to-end
 * tests and flakiness, TDD with mutation testing.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one render(a, k) that paints the full end state of step k. Numbers come from fixed data
 * with a check that throws if it drifts. Every class and id starts with tst-a- (CSS: advanced.css + core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var vis = function (a, all, on) {
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var F = function (s) {
    var args = arguments;
    return s.replace(/\{(\d)\}/g, function (m, i) { return args[+i + 1]; });
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'tst-note hidden' }); };
  var setNote = function (a, id, t, html) { tone(a, id, t); a.text(id + 't', html); };
  var st = function (render, k, line, say, wait) {
    return { line: line, say: say, run: function (a) { render(a, k); }, wait: wait || 3400 };
  };
  var badge = function (a, id, res, yes, no) {
    a.text(id, res === null ? '–' : res ? (yes || 'PASSED') : (no || 'FAILED'));
    tone(a, id, res === null ? 'gray' : res ? 'green' : 'red');
  };
  var drawOnly = function (a, all, on) {
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.rm(off, 'drawn');
    if (on.length) a.draw(on);
  };
  var pct1 = function (v) { return (100 * v).toFixed(1) + '%'; };

  var S = [];

  /* ======================= 1. Property-based tests ======================= */
  var isDigit = function (c) { return c >= '0' && c <= '9'; };
  var pbC = function (s) {
    var out = '', i = 0;
    while (i < s.length) { var j = i; while (j < s.length && s[j] === s[i]) j++; out += (j - i) + s[i]; i = j; }
    return out;
  };
  var pbD = function (t) {
    var out = '', i = 0;
    while (i < t.length) {
      var j = i; while (j < t.length && isDigit(t[j])) j++;
      if (j >= t.length) break;
      var n = parseInt(t.slice(i, j), 10); for (var r = 0; r < n; r++) out += t[j];
      i = j + 1;
    }
    return out;
  };
  /* fixed codec: count, ':' then exactly one char */
  var pbCF = function (s) {
    var out = '', i = 0;
    while (i < s.length) { var j = i; while (j < s.length && s[j] === s[i]) j++; out += (j - i) + ':' + s[i]; i = j; }
    return out;
  };
  var pbDF = function (t) {
    var out = '', i = 0;
    while (i < t.length) { var j = t.indexOf(':', i); var n = parseInt(t.slice(i, j), 10); for (var r = 0; r < n; r++) out += t[j + 1]; i = j + 2; }
    return out;
  };
  var pbOK = function (s) { return pbD(pbC(s)) === s; };
  var pbShrink = function (s) {
    var chain = [s], go = true;
    while (go) {
      go = false;
      for (var i = 0; i < s.length; i++) {
        var c = s.slice(0, i) + s.slice(i + 1);
        if (!pbOK(c)) { s = c; chain.push(c); go = true; break; }
      }
    }
    return chain;
  };
  var PB_EX = ['aaab', 'hello', ''];
  var PB_GEN = ['', 'zz', 'qqqk', 'hello', 'x', 'ab12c'];
  var PB_CHAIN = pbShrink('ab12c');
  var PB_MIN = PB_CHAIN[PB_CHAIN.length - 1];
  if (!PB_EX.every(pbOK) || PB_GEN.map(pbOK).join() !== 'true,true,true,true,true,false' || PB_CHAIN.join('|') !== 'ab12c|b12c|12c|2c|2' ||
    pbC('2') !== '12' || pbD('12') !== '' || pbC('aaab') !== '3a1b' ||
    !PB_GEN.concat(['2', ':', '1:1', '99a']).every(function (s) { return pbDF(pbCF(s)) === s; })) throw new Error('property-based: data');
  var pbR = range(6).map(function (i) { return 'tst-a-p-r' + i; });
  var PB_ALL = ['tst-a-p-gen', 'tst-a-p-prop', 'tst-a-p-shr', 'tst-a-p-kinds', 'tst-a-p-n', 'tst-a-p-moral'];
  var PB_KINDS = [['往復', 'decode(encode(x)) == x'], ['不変条件', 'sorted(xs) は順序どおりで、要素も同じ'], ['冪等', 'norm(norm(x)) == norm(x)'], ['オラクル', 'fast(x) == slow_but_simple(x)']];
  var q = function (s) { return '"' + s + '"'; };

  var pbRender = function (a, k) {
    var on = ['tst-a-p-gen', 'tst-a-p-n'];
    if (k >= 1) on.push('tst-a-p-prop');
    if (k >= 4 && k <= 6) on.push('tst-a-p-shr');
    if (k >= 7) on.push('tst-a-p-kinds');
    if (k >= 8) on.push('tst-a-p-moral');
    vis(a, PB_ALL, on);
    var ex = k <= 1;
    a.text('tst-a-p-genh', ex ? '手で選んだ例' : k >= 6 ? '生成された入力 · 修正後のコーデック' : '生成した入力');
    pbR.forEach(function (id, i) {
      var list = ex ? PB_EX : PB_GEN;
      var n = ex ? 3 : k === 2 ? 5 : 6;
      if (i >= n) { a.hide(id); return; }
      a.show(id);
      var s = list[i];
      a.text(id + 'i', 's = ' + q(s));
      var ok = k >= 6 ? pbDF(pbCF(s)) === s : pbOK(s);
      a.text(id + 'o', k >= 6 ? q(pbCF(s)) : q(pbC(s)));
      badge(a, id + 's', ok);
      tone(a, id, ok ? '' : 'red');
    });
    if (k === 1) a.add('tst-a-p-gen', 'dim'); else a.rm('tst-a-p-gen', 'dim');
    tone(a, 'tst-a-p-prop', k >= 3 && k <= 5 ? 'red' : k >= 6 ? 'green' : 'blue');
    a.text('tst-a-p-props', k >= 6 ? '生成した 100 例 · すべて成功' : k >= 3 ? '反例あり' : '生成した多数の文字列で確認');
    a.text('tst-a-p-shrt', k === 4 ? PB_CHAIN.map(q).join(' → ') :
      F('compress({0}) = {1} · decompress({1}) = {2}<br>数字が回数の一部として読まれてしまいます。', q(PB_MIN), q(pbC(PB_MIN)), q(pbD(pbC(PB_MIN)))));
    if (k === 6) a.text('tst-a-p-shrt', F('修正: 回数、<b>:</b>、1 文字の順に書きます。compress({0}) = {1}', q(PB_MIN), q(pbCF(PB_MIN))));
    tone(a, 'tst-a-p-shr', k === 6 ? 'green' : k === 5 ? 'red' : 'amber');
    var notes = [
      ['blue', 'Sakura Systems はランレングス圧縮のコーデックを書きました。<code>"aaab"</code> は <code>"3a1b"</code> になります。手で選んだ 3 つの例は成功します。でも、試したのは思いついた入力だけです。'],
      ['blue', '<b>性質（プロパティ）</b>とは、<b>すべての</b>入力で成り立つべきルールです。圧縮した文字列を展開すると、元の文字列に戻ります。'],
      ['blue', 'Hypothesis は <code>@given(st.text())</code> のために入力を<b>生成</b>します。空文字列、繰り返し、変わった文字など。最初の 5 つは成功します。'],
      ['red', F('ところが {0} で破れます。出力が入力と一致しません。誰も手で書かなかった入力が見つけた、本物の失敗です。', q('ab12c'))],
      ['amber', '次に Hypothesis は入力を<b>縮小（シュリンク）</b>します。テストが失敗し続ける限り入力を小さくしていき、これ以上小さな失敗入力が見つからなくなるまで続けます。'],
      ['red', F('最小のケースはたった {0} です。これでバグは明らかです。<b>テキスト中の数字</b>が回数の一部として読まれています。', q(PB_MIN))],
      ['green', '区切り文字で形式を直します。性質は生成した 100 例（Hypothesis の既定値）すべてで成功し、失敗した入力は保存されて次回の実行で再生されます。'],
      ['purple', 'よい性質にはいくつかの型があります。<b>往復（ラウンドトリップ）</b>、<b>不変条件</b>、<b>冪等性</b>、そして単純な<b>オラクル</b>との比較です。大事なケースは例のテストとしても残しましょう。'],
      ['blue', '常に成り立つことを書き、反例探しはツールに任せ、縮小されたケースを読みましょう。']
    ];
    setNote(a, 'tst-a-p-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'adv', id: 'property-based', title: 'プロパティベーステスト', pillar: '生成した入力', file: 'test_codec.py',
    tag: '例を選ぶ代わりに、すべての入力で成り立つ<b>性質</b>を書きます。Hypothesis のようなツールが数百の入力を生成し、失敗があれば最小のケースまで<b>縮小</b>します。',
    code: [
      '# Sakura Systems · run-length codec',
      'from hypothesis import given',
      'from hypothesis import strategies as st',
      '',
      'def compress(s):  # "aaab" -> "3a1b"',
      '    out, i = [], 0',
      '    while i < len(s):',
      '        j = i',
      '        while j < len(s) and s[j]==s[i]:',
      '            j += 1',
      '        out.append(f"{j - i}{s[i]}")',
      '        i = j',
      '    return "".join(out)',
      '# decompress: read digits, then one char',
      'def rt(s): return decompress(compress(s))',
      '',
      'def test_examples():',
      '    for s in ["aaab", "hello", ""]:',
      '        assert rt(s) == s',
      '',
      '@given(st.text())',
      'def test_round_trip(s):',
      '    assert rt(s) == s',
      '',
      '# Falsifying example:',
      '#   test_round_trip(s="2")',
      '# compress("2") == "12" -> decodes to ""'
    ].join('\n'),
    html:
      I('tst-a-p-gen', 20, 20, '<div class="hd" id="tst-a-p-genh"></div>' + pbR.map(function (id) {
        return '<div class="tst-row" id="' + id + '"><span id="' + id + 'i"></span><span class="tst-sm" id="' + id + 'o"></span><b class="tst-st" id="' + id + 's"></b></div>';
      }).join(''), { w: 380, cls: 'tst-box hidden' }) +
      I('tst-a-p-prop', 420, 20, '<div class="hd">性質</div><div class="tst-m">すべての文字列 s で:<br>rt(s) == s</div><div class="tst-sm" id="tst-a-p-props"></div>', { w: 360, cls: 'tst-box blue hidden' }) +
      I('tst-a-p-shr', 420, 140, '<div class="hd">縮小（シュリンク）</div><div class="tst-m" id="tst-a-p-shrt"></div>', { w: 360, cls: 'tst-box amber hidden' }) +
      I('tst-a-p-kinds', 420, 140, PB_KINDS.map(function (p) {
        return '<div class="tst-row purple"><b>' + p[0] + '</b><span class="tst-m">' + p[1] + '</span></div>';
      }).join(''), { w: 360, cls: 'hidden' }) +
      note('tst-a-p-n', 20, 314, 760) +
      moral('tst-a-p-moral', '常に成り立つことを書き、反例はツールに探させる'),
    steps: [
      st(pbRender, 0, [16, 17, 18], '例のテストが確かめるのは<b>思いついた</b>入力だけです。3 つの例は成功します。'),
      st(pbRender, 1, [20, 21, 22], '<b>性質</b>はすべての入力で成り立つ必要があります。圧縮して展開すれば、元に戻ります。'),
      st(pbRender, 2, [20], 'Hypothesis は性質のために、変わったものも含めて多くの入力を<b>生成</b>します。'),
      st(pbRender, 3, [21, 22], '生成された入力の 1 つが性質を<b>破ります</b>。手書きの例では見つからなかったバグです。'),
      st(pbRender, 4, [24, 25], 'ツールは失敗した入力を一歩ずつ<b>縮小</b>し、まだ失敗する最小の入力にします。'),
      st(pbRender, 5, [4, 10, 13, 26], '最小のケース <b>"2"</b> がバグを説明します。テキスト中の数字が回数と混ざっています。'),
      st(pbRender, 6, [10], '形式を直すと、性質は<b>生成したすべての例</b>で成功します。'),
      st(pbRender, 7, [21, 22], '典型的な性質: <b>往復、不変条件、冪等、オラクル</b>。'),
      st(pbRender, 8, [20, 21, 22], '性質は例ではなく<b>ルール</b>をテストし、縮小されたケースがバグを教えてくれます。', 3800)
    ]
  });

  /* ======================= 2. Contract tests ======================= */
  var CT_EXP = [['id', '7'], ['total', '3200'], ['status', '"paid"']];
  var CT_V1 = ['id', 'total', 'status', 'created'];
  var CT_V2 = ['id', 'amount_jpy', 'status', 'created'];
  var CT_V3 = ['id', 'total', 'amount_jpy', 'status', 'created'];
  var ctMiss = function (resp) { return CT_EXP.filter(function (f) { return resp.indexOf(f[0]) < 0; }).map(function (f) { return f[0]; }); };
  if (ctMiss(CT_V1).length !== 0 || ctMiss(CT_V2).join() !== 'total' || ctMiss(CT_V3).length !== 0) throw new Error('contract-tests: data');
  var ctW = ['tst-a-c-w0', 'tst-a-c-w1', 'tst-a-c-w2'];
  var ctF = range(3).map(function (i) { return 'tst-a-c-f' + i; });
  var CT_ALL = ['tst-a-c-cons', 'tst-a-c-prov', 'tst-a-c-pact', 'tst-a-c-brk', 'tst-a-c-env', 'tst-a-c-n', 'tst-a-c-moral'];

  var ctRender = function (a, k) {
    var on = ['tst-a-c-cons', 'tst-a-c-prov', 'tst-a-c-n'];
    if (k === 1) on.push('tst-a-c-env');
    if (k >= 2) on.push('tst-a-c-pact');
    if (k >= 3) on.push('tst-a-c-brk');
    if (k >= 8) on.push('tst-a-c-moral');
    vis(a, CT_ALL, on);
    drawOnly(a, ctW, k >= 4 ? ctW : k === 3 ? ctW.slice(0, 2) : k === 2 ? ctW.slice(0, 1) : []);
    var resp = k <= 4 ? CT_V1 : k <= 6 ? CT_V2 : CT_V3;
    var miss = ctMiss(resp);
    a.text('tst-a-c-conss', k <= 1 ? 'GET /orders/7 → order.total を表示' : '期待内容から作ったモックに対してテストを実行');
    tone(a, 'tst-a-c-cons', 'blue');
    a.text('tst-a-c-provs', F('返す項目: {0}', resp.join(', ')));
    a.text('tst-a-c-provv', k < 4 ? '' : k === 5 ? '自分たちの単体テスト: 成功 ✓' : miss.length ? F('pact の検証: 失敗 · {0} がない', miss.join(', ')) : F('pact の検証: {0}/{0} 項目 ✓', CT_EXP.length));
    tone(a, 'tst-a-c-prov', k < 4 ? 'gray' : k === 5 ? 'amber' : miss.length ? 'red' : 'green');
    ctF.forEach(function (id, i) { tone(a, id, k === 6 && miss.indexOf(CT_EXP[i][0]) >= 0 ? 'red' : 'green'); });
    a.text('tst-a-c-brks', k < 4 ? 'pact を保存、バージョンをタグ付け' : k === 5 ? '検証待ち' : miss.length ? 'can-i-deploy: <b>不可</b> ✗' : 'can-i-deploy: <b>可</b> ✓');
    tone(a, 'tst-a-c-brk', k === 6 ? 'red' : k >= 4 && k !== 5 ? 'green' : 'purple');
    var notes = [
      ['blue', '2 つのチーム、2 つのサービス。Hanabi のモバイルアプリ（<b>コンシューマー</b>）は Orders API（<b>プロバイダー</b>）を呼び出し、<code>order.total</code> を表示します。'],
      ['red', 'よくある安全確認は、全サービスをそろえた共有ステージング環境です。遅く、他人の変更でよく壊れ、問題が見つかるのも遅くなります。'],
      ['green', '<b>コンシューマー駆動契約</b>テストでは、アプリのチームが必要なものを書き出します。このリクエストと、id・total・status を含むレスポンスです。テストはそこから作ったモックに対して実行され、<b>pact</b> ファイルを記録します。'],
      ['purple', 'pact は Pact Broker のような共有の場所に公開され、アプリのバージョンでタグ付けされます。'],
      ['green', 'プロバイダーの CI は pact のすべてのリクエストを本物の Orders API に<b>再生</b>し、レスポンスを確認します。3 項目中 3 項目がそろっています。'],
      ['amber', 'プロバイダーのチームが <code>total</code> を <code>amount_jpy</code> に名前変更します。自分たちの単体テストは更新され、成功します。アプリが <code>total</code> を必要としていることは、彼らのリポジトリの中の誰も知りません。'],
      ['red', 'pact の検証が失敗します。<code>total</code> がありません。<code>can-i-deploy</code> は不可と答えるので、互換性を壊す変更はユーザーに届く<b>前に</b>止まります。'],
      ['green', '安全な進め方は「拡張してから縮小（expand and contract）」です。<code>total</code> と <code>amount_jpy</code> の両方を送り、アプリを移行させ、どの pact も必要としなくなってから <code>total</code> を消します。'],
      ['blue', '契約はサービス間の<b>約束</b>を、各チーム自身のパイプラインで素早く確認します。主要な流れのための E2E テストは少しだけ残しましょう。']
    ];
    setNote(a, 'tst-a-c-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'adv', id: 'contract-tests', title: 'サービス間の契約テスト', pillar: 'サービス', file: 'test_orders_pact.py',
    tag: '<b>契約テスト</b>は、コンシューマーがプロバイダーに求めるものを記録します。プロバイダーは自分の CI でそれを検証するので、互換性を壊す API の変更は共有のテスト環境なしで<b>デプロイ前に</b>見つかります。',
    code: [
      '# consumer side · pact-python style',
      'pact = Consumer("hanabi-app")',
      '    .has_pact_with(Provider("orders-api"))',
      '',
      'def test_get_order():',
      '    (pact.given("order 7 exists")',
      '      .upon_receiving("a request for 7")',
      '      .with_request("GET", "/orders/7")',
      '      .will_respond_with(200, body={',
      '          "id": 7, "total": 3200,',
      '          "status": "paid"}))',
      '    with pact:',
      '        c = OrdersClient(pact.uri)',
      '        order = c.get(7)',
      '    assert order.total == 3200',
      '',
      '# -> pact file published to the broker',
      '# provider CI: replay every pact',
      '#   against the real orders-api',
      '# release gate: can-i-deploy'
    ].join('\n'),
    html: svg(wire('tst-a-c-w0', 'M 250 80 L 288 80') + wire('tst-a-c-w1', 'M 400 164 L 400 204') + wire('tst-a-c-w2', 'M 512 240 C 560 240, 640 220, 660 172')) +
      I('tst-a-c-cons', 20, 30, '<div class="hd">コンシューマー · hanabi-app</div><div class="tst-sm" id="tst-a-c-conss"></div>', { w: 230, cls: 'tst-box blue hidden' }) +
      I('tst-a-c-prov', 550, 30, '<div class="hd">プロバイダー · orders-api</div><div class="tst-sm" id="tst-a-c-provs"></div><div class="tst-m" id="tst-a-c-provv"></div>', { w: 230, cls: 'tst-box hidden' }) +
      I('tst-a-c-pact', 290, 20, '<div class="hd">pact · GET /orders/7</div>' + CT_EXP.map(function (f, i) {
        return '<div class="tst-row" id="' + ctF[i] + '"><span>' + f[0] + '</span><span>' + f[1] + '</span></div>';
      }).join(''), { w: 220, cls: 'tst-box green hidden' }) +
      I('tst-a-c-brk', 290, 206, '<div class="hd">Pact Broker</div><div class="tst-sm" id="tst-a-c-brks"></div>', { w: 220, cls: 'tst-box purple hidden' }) +
      I('tst-a-c-env', 20, 180, '<div class="hd">共有ステージング</div><div class="tst-sm">9 サービス · 1 つ壊れると全員が止まる · フィードバックはマージ後</div>', { w: 230, cls: 'tst-box red hidden' }) +
      note('tst-a-c-n', 20, 312, 760) +
      moral('tst-a-c-moral', '互換性を壊す API 変更は、プロバイダー自身のパイプラインで止める'),
    steps: [
      st(ctRender, 0, [1, 2], 'アプリ（<b>コンシューマー</b>）は、別のチームが作る Orders API（<b>プロバイダー</b>）に依存しています。'),
      st(ctRender, 1, [0], '共有の<b>ステージング</b>環境でまとめてテストしますが、遅くて壊れやすいです。'),
      st(ctRender, 2, [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], 'コンシューマーは<b>期待</b>を書きます。テストはモックに対して実行され、pact を記録します。'),
      st(ctRender, 3, [16], 'pact は両チームが使えるブローカーに<b>公開</b>されます。'),
      st(ctRender, 4, [17, 18], 'プロバイダーの CI が本物の API に対して pact を<b>検証</b>します。すべての項目がそろっています。'),
      st(ctRender, 5, [9], 'プロバイダーが項目の<b>名前を変えます</b>。自分たちのテストはまだ成功します。'),
      st(ctRender, 6, [17, 18, 19], '検証が失敗し、<b>can-i-deploy</b> がリリースを止めます。ユーザーは不具合を目にしません。'),
      st(ctRender, 7, [9], '<b>拡張してから縮小</b>: 新しい項目を足し、古い項目はどのコンシューマーも使わなくなるまで残します。'),
      st(ctRender, 8, [4, 17], '契約テストは、各サービスの<b>約束</b>を自分のパイプラインで確かめられるようにします。', 3800)
    ]
  });

  /* ======================= 3. End-to-end tests and flakiness ======================= */
  var EE_PARTS = ['ブラウザー', 'web', 'API', 'データベース', '決済サンドボックス'];
  var EE_HIST = [1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1];
  var EE_N = 8, EE_P = 0.02, EE_RUNS = 30;                    /* flaky tests, chance each fails, CI runs per day */
  var EE_RED = 1 - Math.pow(1 - EE_P, EE_N);
  var EE_RETRY = 1 - Math.pow(1 - EE_P * EE_P, EE_N);
  var EE_READY = 2.3, EE_SLEEP = 2.0, EE_MAX = 4;             /* seconds: page ready, fixed sleep, axis */
  if (pct1(EE_RED) !== '14.9%' || pct1(EE_RETRY) !== '0.3%' || (EE_RED * EE_RUNS).toFixed(1) !== '4.5' ||
    EE_HIST.filter(function (h) { return !h; }).length !== 2 || !(EE_SLEEP < EE_READY)) throw new Error('e2e-flakiness: data');
  var EE_CAUSES = ['固定の sleep', '共有データ', 'テストの順番', 'ネットワーク', '時計', 'アニメーション'];
  var eeP = range(5).map(function (i) { return 'tst-a-e-p' + i; });
  var eeW = range(4).map(function (i) { return 'tst-a-e-w' + i; });
  var eeC = EE_CAUSES.map(function (c, i) { return 'tst-a-e-c' + i; });
  var EE_ALL = eeP.concat(['tst-a-e-hist', 'tst-a-e-cause', 'tst-a-e-tl', 'tst-a-e-math', 'tst-a-e-n', 'tst-a-e-moral']);

  var eeRender = function (a, k) {
    var on = eeP.concat(['tst-a-e-n']);
    if (k >= 2) on.push('tst-a-e-hist');
    if (k >= 3) on.push('tst-a-e-cause');
    if (k === 4) on.push('tst-a-e-tl');
    if (k >= 5) on.push('tst-a-e-math');
    if (k >= 8) on.push('tst-a-e-moral');
    vis(a, EE_ALL, on);
    a.draw(eeW);
    eeP.forEach(function (id, i) { tone(a, id, k === 0 ? 'blue' : k === 1 ? 'amber' : 'gray'); });
    a.text('tst-a-e-p0s', k === 1 ? F('1 テスト {0} 秒', 9) : 'Playwright');
    EE_HIST.forEach(function (h, i) { tone(a, 'tst-a-e-h' + i, h ? 'green' : 'red'); });
    eeC.forEach(function (id, i) { tone(a, id, k === 4 && i === 0 ? 'red' : k === 8 && i === 1 ? 'green' : 'amber'); });
    a.css('tst-a-e-tl0b', 'width', (100 * EE_SLEEP / EE_MAX) + '%');
    a.css('tst-a-e-tl1b', 'width', (100 * EE_READY / EE_MAX) + '%');
    var m = k === 5 ? ['red', F('不安定なテスト {0} 件 × 各 {1}% → 実行の <b>{2}</b> がレッド · 1 日 {4} 回実行で誤報 {3} 回', EE_N, 100 * EE_P, pct1(EE_RED), (EE_RED * EE_RUNS).toFixed(1), EE_RUNS), EE_RED] :
      k === 6 ? ['amber', F('1 回リトライ → レッドは実行の <b>{0}</b> · ただし 50 回に 1 回の本物のバグも隠れる', pct1(EE_RETRY)), EE_RETRY] :
        ['green', '隔離: 別ジョブでブロックしない · 担当者と期限 · 不安定率を記録', EE_RETRY];
    tone(a, 'tst-a-e-math', m[0]);
    a.text('tst-a-e-matht', m[1]);
    a.css('tst-a-e-mathb', 'width', (100 * m[2]) + '%');
    var notes = [
      ['blue', '<b>E2E（エンドツーエンド）</b>テストは、ユーザーのように本物のシステムを操作します。店を開き、お茶を追加し、支払う。すべての部分が一緒に動くことを確かめます。'],
      ['amber', 'それが強みであり、コストでもあります。5 つのシステム、本物のブラウザー、そしてネットワーク。1 テスト約 9 秒で、うまくいかない原因もたくさんあります。'],
      ['red', '同じコードで成功したり失敗したりするテストを、<b>不安定（フレーキー）</b>なテストと呼びます。ここではコードを変えていないのに 12 回中 2 回がレッドです。'],
      ['amber', 'よくある原因: 固定時間の sleep、共有のテストデータ、順番に依存するテスト、外部サービス、時計とタイムゾーン、アニメーション。'],
      ['red', F('固定の <code>sleep({0})</code> は当て推量です。遅い実行ではページの準備が {1} 秒にできるので、クリックが早すぎます。<b>条件を待つ</b>（Playwright の <code>expect(...).to_be_visible()</code>）なら {1} 秒で成功します。', EE_SLEEP, EE_READY)],
      ['red', F('小さな不安定率も積み重なります。P(レッド) = 1 − (1 − {0})<sup>{1}</sup> = <b>{2}</b>。人はレッドのビルドを無視するようになり、やがて本物の失敗も無視します。', EE_P, EE_N, pct1(EE_RED))],
      ['amber', '自動<b>リトライ</b>でビルドはまたグリーンになりますが、競合状態のような本物の断続的なバグも隠します。一時しのぎとして使い、リトライはすべて報告しましょう。'],
      ['green', '不安定なテストは<b>隔離</b>します。ブロックするスイートから外し、担当者と期限を決め、不安定率をダッシュボードで追います。'],
      ['blue', 'E2E テストは主要な流れだけに絞ります。テストごとに専用のデータを使い、時計を制御し、時間ではなく条件を待ちましょう。']
    ];
    setNote(a, 'tst-a-e-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'adv', id: 'e2e-flakiness', title: 'E2E テストと不安定さ', pillar: '信頼性', file: 'test_e2e_buy.py',
    tag: '<b>E2E</b> テストはユーザーのようにシステム全体を確かめますが、遅く、<b>不安定</b>になりがちです。条件を待ち、データを分け、黙ってリトライせずに不安定なテストを隔離しましょう。',
    code: [
      '# e2e · Playwright for Python',
      'from playwright.sync_api import (',
      '    Page, expect)',
      '',
      'def test_buy_tea(page: Page):',
      '    page.goto(SHOP_URL)',
      '    page.get_by_role("button",',
      '        name="Add tea").click()',
      '    page.get_by_role("link",',
      '        name="Cart").click()',
      '    # time.sleep(2)   <- flaky',
      '    total = page.get_by_text("¥600")',
      '    expect(total).to_be_visible()',
      '    page.get_by_role("button",',
      '        name="Pay").click()',
      '    done = page.get_by_text("Thank you")',
      '    expect(done).to_be_visible()',
      '',
      '# 8 flaky tests at 2% each:',
      '# 1 - 0.98**8        = 0.149',
      '# retry once:',
      '# 1 - (1 - 0.02**2)**8 = 0.003'
    ].join('\n'),
    html: svg(eeW.map(function (id, i) { return wire(id, 'M ' + (158 + i * 156) + ' 50 L ' + (174 + i * 156) + ' 50'); }).join('')) +
      EE_PARTS.map(function (p, i) {
        return I(eeP[i], 20 + i * 156, 22, '<div class="hd">' + p + '</div><div class="tst-sm" id="' + eeP[i] + 's"></div>', { w: 138, h: 62, cls: 'tst-box hidden' });
      }).join('') +
      I('tst-a-e-hist', 20, 104, '<div class="hd">test_buy_tea · 直近 12 回</div><div class="tst-a-hist">' + EE_HIST.map(function (h, i) {
        return '<i id="tst-a-e-h' + i + '">' + (h ? '✓' : '✗') + '</i>';
      }).join('') + '</div><div class="tst-sm">毎回同じコミット</div>', { w: 350, cls: 'tst-box hidden' }) +
      I('tst-a-e-cause', 390, 104, '<div class="hd">よくある原因</div><div class="tst-chips">' + EE_CAUSES.map(function (c, i) {
        return '<span class="tst-chip" id="' + eeC[i] + '">' + c + '</span>';
      }).join('') + '</div>', { w: 390, cls: 'tst-box hidden' }) +
      I('tst-a-e-tl', 20, 200, '<div class="tst-m">sleep(2) してからクリック · 準備完了は 2.3 秒 → <b>FAILED</b></div><div class="tst-a-tl red"><i id="tst-a-e-tl0b" style="left:0"></i><b style="left:57.5%"></b></div>' +
        '<div class="tst-m" style="margin-top:6px">表示されるまで待つ（最大 5 秒）→ 2.3 秒で <b>PASSED</b></div><div class="tst-a-tl green"><i id="tst-a-e-tl1b" style="left:0"></i><b style="left:57.5%"></b></div>', { w: 760, cls: 'tst-box hidden' }) +
      I('tst-a-e-math', 20, 200, '<div class="tst-m" id="tst-a-e-matht"></div><span class="tst-bar"><i id="tst-a-e-mathb"></i></span>', { w: 760, cls: 'tst-box hidden' }) +
      note('tst-a-e-n', 20, 316, 760) +
      moral('tst-a-e-moral', 'E2E は少なく、条件を待ち、不安定さには担当者をつけて直す'),
    steps: [
      st(eeRender, 0, [4, 5, 6, 7, 8, 9], '<b>E2E</b> テストは、ユーザーと同じようにシステム全体を操作します。'),
      st(eeRender, 1, [4], '関わる部品が多いので<b>遅く</b>なります。1 テスト約 9 秒です。'),
      st(eeRender, 2, [4], '<b>不安定な</b>テストは、同じコードで成功したり失敗したりします。スイートへの信頼が下がり始めます。'),
      st(eeRender, 3, [10], '不安定さには<b>よくある原因</b>があります。タイミング、共有データ、順番、ネットワーク、時計です。'),
      st(eeRender, 4, [10, 11, 12], '決まった時間だけ <b>sleep</b> してはいけません。ページが必要な状態になるまで待ちます。'),
      st(eeRender, 5, [18, 19], 'それぞれ 2% の確率で不安定な 8 つのテストで、スイートは実行の <b>14.9%</b> でレッドになります。'),
      st(eeRender, 6, [20, 21], '<b>リトライ</b>は雑音を隠しますが、本物の断続的なバグも隠します。一時しのぎにだけ使いましょう。'),
      st(eeRender, 7, [4], '不安定なテストは担当者と期限をつけて<b>隔離</b>し、不安定率を測ります。'),
      st(eeRender, 8, [4, 12, 16], 'E2E は少なく、専用データ、制御した時間、そして<b>条件待ち</b>で。', 3800)
    ]
  });

  /* ======================= 4. TDD and mutation testing ======================= */
  var TM_PRICE = function (age) { return age < 12 ? 500 : age >= 65 ? 800 : 1200; };
  var TM_T = [['test_child_pays_500', [[6, 500]]], ['test_adult_pays_1200', [[30, 1200]]], ['test_senior_pays_800', [[70, 800]]],
    ['test_boundaries', [[11, 500], [12, 1200], [64, 1200], [65, 800]]]];
  var TM_M = [
    ['age < 12 → age <= 12', function (g) { return g <= 12 ? 500 : g >= 65 ? 800 : 1200; }],
    ['return 500 → return 501', function (g) { return g < 12 ? 501 : g >= 65 ? 800 : 1200; }],
    ['age >= 65 → age > 65', function (g) { return g < 12 ? 500 : g > 65 ? 800 : 1200; }],
    ['return 1200 → return 0', function (g) { return g < 12 ? 500 : g >= 65 ? 800 : 0; }],
    ['age < 12 → age > 12', function (g) { return g > 12 ? 500 : g >= 65 ? 800 : 1200; }]
  ];
  var tmKilled = function (nt) {
    var cases = []; TM_T.slice(0, nt).forEach(function (t) { cases = cases.concat(t[1]); });
    return TM_M.map(function (m) { return cases.some(function (c) { return m[1](c[0]) !== c[1]; }); });
  };
  var TM_K3 = tmKilled(3), TM_K4 = tmKilled(4);
  var cnt = function (arr) { return arr.filter(Boolean).length; };
  if (!TM_T.every(function (t) { return t[1].every(function (c) { return TM_PRICE(c[0]) === c[1]; }); }) ||
    TM_K3.join() !== 'false,true,false,true,true' || cnt(TM_K3) !== 3 || cnt(TM_K4) !== 5) throw new Error('tdd-mutation: data');
  var TM_NODES = [['レッド', '失敗するテストを書く', 'red', 40, 24], ['グリーン', '通る最も単純なコード', 'green', 220, 24], ['リファクタリング', '整理する、グリーンのまま', 'blue', 130, 168]];
  var tmN = range(3).map(function (i) { return 'tst-a-t-n' + i; });
  var tmW = range(3).map(function (i) { return 'tst-a-t-w' + i; });
  var tmT = range(4).map(function (i) { return 'tst-a-t-t' + i; });
  var tmM = range(5).map(function (i) { return 'tst-a-t-m' + i; });
  var TM_ALL = tmN.concat(['tst-a-t-tests', 'tst-a-t-mut', 'tst-a-t-n', 'tst-a-t-moral']);

  var tmRender = function (a, k) {
    var on = ['tst-a-t-tests', 'tst-a-t-n'];
    if (k <= 4) on = on.concat(tmN);
    if (k >= 5) on.push('tst-a-t-mut');
    if (k >= 8) on.push('tst-a-t-moral');
    vis(a, TM_ALL, on);
    drawOnly(a, tmW, k <= 4 ? tmW : []);
    var hot = { 1: 0, 2: 1, 3: 1, 4: 2 };
    tmN.forEach(function (id, i) { if (hot[k] === i) a.add(id, 'glow'); else a.rm(id, 'glow'); });
    if (k <= 4) a.move('tst-a-t-tests', 400, 20); else a.move('tst-a-t-tests', 20, 20);
    var nt = k === 0 ? 0 : k <= 2 ? 1 : k === 3 ? 2 : k <= 6 ? 3 : 4;
    tmT.forEach(function (id, i) {
      if (i < nt) a.show(id); else a.hide(id);
      badge(a, id + 's', !(k === 1 && i === 0));
    });
    a.text('tst-a-t-testsh', k === 1 ? 'NameError: ticket_price is not defined' : k <= 4 ? 'コードより先に書いたテスト' : '行カバレッジ 100%');
    var killed = k >= 7 ? TM_K4 : TM_K3;
    tmM.forEach(function (id, i) { badge(a, id + 's', k === 5 ? null : killed[i], 'killed', 'survived'); });
    a.text('tst-a-t-score', k === 5 ? '' : F('ミューテーションスコア <b>{0}/{1}</b> = {2}%', cnt(killed), TM_M.length, Math.round(100 * cnt(killed) / TM_M.length)));
    tone(a, 'tst-a-t-mut', k === 6 ? 'red' : k >= 7 ? 'green' : 'purple');
    var notes = [
      ['blue', '<b>テスト駆動開発</b>（TDD）は短いループです。失敗するテストを書き、最も単純なコードで通し、整理する。小さな振る舞いを 1 つずつ繰り返します。'],
      ['red', 'Kumo Cinema にはチケット料金が必要です。まず <code>test_child_pays_500</code> を書いて実行します。関数がまだないので<b>失敗</b>します。レッドを見ることで、そのテストが失敗できると証明されます。'],
      ['green', '通る<b>最も単純な</b>コードを書きます。<code>return 500</code>。ばかげて見えますが、次のテストが本当のルールを強制します。'],
      ['green', 'またレッド: <code>test_adult_pays_1200</code> が失敗します。<code>if age &lt; 12</code> を足すと、両方のテストがグリーンになります。'],
      ['blue', 'グリーンのままリファクタリング: 料金を定数として名前をつけます。シニアのルールも同じループで加わります。テスト 3 件、行カバレッジ 100%。'],
      ['purple', 'そのテストはどれくらいよいでしょう？ <b>ミューテーションテスト</b>（例: mutmut）は、コードに<b>ミュータント</b>と呼ばれる小さな変更を加え、それぞれに対してテストを実行します。'],
      ['red', F('テストが失敗すると、ミュータントを<b>倒した（killed）</b>ことになります。ここでは {1} 個中 {0} 個を倒しました。生き残った {2} 個はコードを変えているのに、カバレッジ 100% でもすべてのテストが成功します。', cnt(TM_K3), TM_M.length, TM_M.length - cnt(TM_K3))],
      ['green', '生き残りが穴を指します。12 歳と 65 歳を誰もテストしていません。<b>12</b> と <b>65</b> の境界チェックを足すと、すべてのミュータントを倒せます。'],
      ['amber', 'ミューテーションテストはミュータントごとにスイートを実行するので遅いです。変更したファイルだけ、または夜間に実行し、生き残りは追いかけるスコアではなくヒントとして読みましょう。']
    ];
    setNote(a, 'tst-a-t-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'adv', id: 'tdd-mutation', title: 'TDD とミューテーションテスト', pillar: 'テストの質', file: 'test_tickets.py',
    tag: '<b>TDD</b> はテストを先に書いて失敗を見るので、どのテストも確実に効くとわかります。<b>ミューテーションテスト</b>は小さなバグを仕込み、テストがそれを捕まえるかを確かめます。',
    code: [
      '# Kumo Cinema · ticket prices',
      'CHILD, ADULT, SENIOR = 500, 1200, 800',
      '',
      'def ticket_price(age):',
      '    if age < 12:',
      '        return CHILD',
      '    if age >= 65:',
      '        return SENIOR',
      '    return ADULT',
      '',
      '# written first, one at a time (TDD)',
      'def test_child_pays_500():',
      '    assert ticket_price(6) == 500',
      'def test_adult_pays_1200():',
      '    assert ticket_price(30) == 1200',
      'def test_senior_pays_800():',
      '    assert ticket_price(70) == 800',
      '',
      '# mutation run: 3 killed, 2 survived',
      '#   survived: age <= 12, age > 65',
      'def test_boundaries():',
      '    assert ticket_price(11) == 500',
      '    assert ticket_price(12) == 1200',
      '    assert ticket_price(64) == 1200',
      '    assert ticket_price(65) == 800',
      '# mutation run: 5 killed, 0 survived'
    ].join('\n'),
    html: svg(wire('tst-a-t-w0', 'M 142 74 L 218 74') + wire('tst-a-t-w1', 'M 280 126 C 280 170, 260 200, 234 214') +
      wire('tst-a-t-w2', 'M 128 214 C 100 200, 90 170, 90 126')) +
      TM_NODES.map(function (n, i) {
        return I(tmN[i], n[3], n[4], '<div><div>' + n[0] + '</div><div class="tst-sm">' + n[1] + '</div></div>', { w: 104, h: 104, cls: 'tst-a-node ' + n[2] + ' hidden' });
      }).join('') +
      I('tst-a-t-tests', 400, 20, '<div class="hd" id="tst-a-t-testsh"></div>' + TM_T.map(function (t, i) {
        return '<div class="tst-row item hidden" style="position:static" id="' + tmT[i] + '"><span>' + t[0] + '</span><b class="tst-st" id="' + tmT[i] + 's"></b></div>';
      }).join(''), { w: 360, cls: 'tst-box hidden' }) +
      I('tst-a-t-mut', 400, 20, '<div class="hd">ミュータント</div>' + TM_M.map(function (m, i) {
        return '<div class="tst-row" id="' + tmM[i] + '"><span>' + m[0] + '</span><b class="tst-st" id="' + tmM[i] + 's"></b></div>';
      }).join('') + '<div class="tst-m" id="tst-a-t-score" style="margin-top:6px"></div>', { w: 380, cls: 'tst-box purple hidden' }) +
      note('tst-a-t-n', 20, 300, 760) +
      moral('tst-a-t-moral', '失敗するのを一度も見ていないテストは、何もテストしていないかもしれない'),
    steps: [
      st(tmRender, 0, [10], '<b>TDD</b> は短いループです。レッド、グリーン、リファクタリング。'),
      st(tmRender, 1, [11, 12], '<b>レッド</b>: 先にテストを書き、失敗するのを見ます。これでテストが問題を捕まえられるとわかります。'),
      st(tmRender, 2, [4, 5], '<b>グリーン</b>: 通る最も単純なコード。後のテストが設計をさらに進めます。'),
      st(tmRender, 3, [4, 5, 8, 13, 14], '次の失敗するテストが本当のルールを強制します。<b>両方のテストが成功</b>します。'),
      st(tmRender, 4, [1, 6, 7, 15, 16], 'グリーンのまま<b>リファクタリング</b>。シニア料金も同じループで加わります。'),
      st(tmRender, 5, [18], '<b>ミューテーションテスト</b>は小さなバグ（ミュータント）を仕込み、それぞれに対してテストを実行します。'),
      st(tmRender, 6, [18, 19], 'カバレッジ 100% なのに 2 つのミュータントが<b>生き残ります</b>。テストが年齢の境界を見逃しています。'),
      st(tmRender, 7, [20, 21, 22, 23, 24, 25], '境界のテストがすべてのミュータントを<b>倒します</b>。これでスイートは本当にルールを守ります。'),
      st(tmRender, 8, [10, 25], 'TDD は各テストが失敗できることを、ミューテーションテストはスイートが<b>バグを捕まえる</b>ことを証明します。', 3800)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'property-based': {
      facts: [
        ['性質（プロパティ）', '選んだ例だけでなく、すべての有効な入力で成り立つべきルール。'],
        ['Hypothesis', 'Python の代表的なライブラリ。@given と st.text()、st.integers()、st.lists() などの戦略を使います。'],
        ['縮小（シュリンク）', '失敗のあと、ツールはまだ失敗するより小さな入力を探し、それを報告します。'],
        ['max_examples', 'Hypothesis が 1 テストで試す入力の数。既定は 100 で、@settings で設定します。'],
        ['例のデータベース', 'Hypothesis は失敗した入力を（.hypothesis/ に）保存し、次回の実行で最初に再生します。'],
        ['@example', '特定の入力を固定し、生成された入力と一緒に必ずテストします。']
      ],
      pitfalls: [
        'テスト対象のコードを性質の中で再実装してしまい、両方が同じバグを持つこと。',
        '狭すぎる戦略（ASCII 文字だけなど）で、面白い入力を見逃すこと。',
        'assume() で生成データを強く絞り込み、ほとんどの例が捨てられること。',
        '例のテストを完全にやめること。重要な業務ケースは例として見える形で残すべきです。'
      ],
      uses: [
        'シリアライザーとパーサー: decode(encode(x)) == x。',
        '最適化した関数を、遅いが明らかに正しい版（オラクル）と比べる。',
        'Hypothesis のルールベースのステートマシンで、API やデータ構造を状態つきでテストする。'
      ],
      interview: [
        { q: '関数の性質はどうやって見つけますか？', a: '往復（エンコード／デコード）、不変条件（出力が整列している、長さが同じ、合計が一致する）、冪等性（2 回適用しても 1 回と同じ）、オラクル（単純な参照版）を探します。「決してクラッシュしない」だけでも役に立つ出発点です。' },
        { q: '縮小はなぜ重要ですか？', a: 'ランダムな失敗入力は長く、雑音だらけのことがあります。縮小すると最小のケースになり、たいてい原因が一目でわかります。' }
      ]
    },
    'contract-tests': {
      facts: [
        ['コンシューマー', 'API を呼び出し、そのレスポンスに依存するサービスやアプリ。'],
        ['プロバイダー', 'API を提供するサービス。'],
        ['コンシューマー駆動契約', 'コンシューマーが、送るリクエストと頼りにしているレスポンスの部分を示すもの。'],
        ['Pact', '広く使われているオープンソースの契約テストツール。pact を共有・検証する Pact Broker があります。'],
        ['can-i-deploy', 'あるバージョンが、ある環境にデプロイ済みのものと互換かを確かめる Pact Broker のチェック。'],
        ['拡張／縮小（expand / contract）', '新しい形を追加し、コンシューマーを移行させ、それから古い形を消す。']
      ],
      pitfalls: [
        'プロバイダーの業務ルールを契約に入れること。契約が確かめるのはやり取りの形と意味です。',
        'レスポンスを細かく決めすぎる（どこも値を固定する）ため、無害な変更で pact が壊れること。型にはマッチャーを使います。',
        'pact を公開しているのに、CI でプロバイダー検証を一度も実行しないこと。',
        'OpenAPI スキーマだけでコンシューマーとの互換性が証明されると思い込むこと。'
      ],
      uses: [
        '1 日に何度も、それぞれ独立してデプロイするマイクロサービスのチーム。',
        '新しい API を出したあとも古いアプリのバージョンが長く使われるモバイルアプリ。'
      ],
      interview: [
        { q: '契約テストは E2E テストとどう違いますか？', a: 'それぞれの側を単独でテストします。コンシューマーはモックに対して、プロバイダーは記録されたリクエストの再生で。共有環境は不要で、フィードバックは各チームのパイプラインで得られ、失敗は壊れたやり取りを名指しします。' },
        { q: '公開 API の項目名を安全に変えるには？', a: '拡張してから縮小します。古い項目の横に新しい項目を足し、コンシューマーを移行させ、古い項目を必要とする契約がないことを確かめてから消します。' }
      ]
    },
    'e2e-flakiness': {
      facts: [
        ['E2E テスト', 'デプロイ済みのシステムを、ユーザーのように UI や API から操作するテスト。'],
        ['不安定なテスト（フレーキーテスト）', '同じコードで成功したり失敗したりするテスト。'],
        ['自動待機', 'Playwright は要素が操作可能になるまで待ち、expect() のアサーションはタイムアウトまで再試行します。'],
        ['隔離（クアランティン）', '不安定とわかっているテストを、担当者と期限をつけて、ブロックしないジョブに移すこと。'],
        ['不安定さの計算', 'P(n 個のテストのうち少なくとも 1 つが失敗) = 1 − (1 − p)^n。']
      ],
      pitfalls: [
        '同期に time.sleep() を使うこと。遅い実行では短すぎ、速い実行では時間の無駄です。',
        '1 つのユーザーアカウントや 1 つの注文をテストで共有し、並列実行で衝突すること。',
        '一律の自動リトライで、本物の競合状態をグリーンのビルドに変えてしまうこと。',
        'すべての境界ケースを、単体テストではなく E2E で再テストすること。'
      ],
      uses: [
        'ステージングと本番へのデプロイごとに走らせる小さなスモークスイート（ログイン、購入、支払い）。',
        '直近の実行の失敗率でテストを並べる、不安定さのダッシュボード。'
      ],
      interview: [
        { q: '不安定なテストにはどう対処しますか？', a: '再現させ（何度も、順番を変えて実行）、原因（タイミング、データ、順番、環境）を見つけ、根本原因を直します。それまでは担当者と期限をつけて隔離し、黙ってリトライを足すだけで済ませることは決してしません。' },
        { q: '小さな不安定率がなぜ問題なのですか？', a: '積み重なるからです。不安定なテストが n 個あると、スイートは 1 − (1 − p)^n の割合で失敗します。誤ったレッドが続くと、人は本物の失敗も無視するようになります。' }
      ]
    },
    'tdd-mutation': {
      facts: [
        ['レッド、グリーン、リファクタリング', 'TDD のループ: 失敗するテスト、通る最も単純なコード、テストがグリーンのままの整理。'],
        ['ミュータント', '< を <= に変える、定数を変えるなど、小さな変更を 1 つ加えたコードのコピー。'],
        ['倒した／生き残った', '少なくとも 1 つのテストが失敗すればミュータントは倒され、すべて成功すれば生き残ります。'],
        ['ミューテーションスコア', '倒したミュータント ÷ すべてのミュータント（等価ミュータントを除く）。'],
        ['等価ミュータント', '振る舞いを変えない変更。どのテストでも倒せません。'],
        ['Python のツール', 'mutmut と cosmic-ray は、Python コードのミュータントを作って実行します。']
      ],
      pitfalls: [
        'コードを先に、テストを後で書き、テストが失敗するのを一度も見ないこと。',
        'リファクタリングを飛ばし、TDD のコードが場当たりの修正として積み上がること。',
        'コミットのたびにコード全体でミューテーションテストを実行すること。遅すぎます。',
        '倒せない等価ミュータントも含めて、ミューテーションスコア 100% を追いかけること。'
      ],
      uses: [
        '業務ルールとバグ修正の TDD: まずバグを再現するテストを書き、それから直す。',
        '中核モジュールで夜間にミューテーションを実行し、弱いアサーションや抜けている境界テストを見つける。'
      ],
      interview: [
        { q: '新しいテストが先に失敗するのを、なぜ見るのですか？', a: '一度も失敗したことのないテストは、何もテストしていないかもしれません。アサーションの誤りやタイプミスで、常に成功してしまうことがあります。正しい理由で失敗するのを見れば、振る舞いとつながっていると証明できます。' },
        { q: 'コードのカバレッジは 100% です。なぜミューテーションテストを実行するのですか？', a: 'カバレッジはコードが実行されたことを示し、ミューテーションテストはコードが間違っているときにテストが気づくことを示します。生き残ったミュータントは、弱いアサーションや抜けている境界ケースを指します。' }
      ]
    }
  });
})();
