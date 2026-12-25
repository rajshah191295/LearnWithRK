/* Software Testing track: Foundations lessons (level 'core'): why test, Arrange-Act-Assert, unit tests and
 * assertions, naming tests.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one render(a, k) that paints the full end state of step k, so jumping lands on the same
 * picture as playback. Numbers on stage come from fixed data with a check that throws if it drifts.
 * Every class and id starts with tst- (shared CSS in core.css). People, companies and figures are fictional examples. */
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
  /* fill {0} {1} … so a whole sentence stays one string for translation */
  var F = function (s) {
    var args = arguments;
    return s.replace(/\{(\d)\}/g, function (m, i) { return args[+i + 1]; });
  };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return '¥' + comma(n); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'tst-note hidden' }); };
  var setNote = function (a, id, t, html) { tone(a, id, t); a.text(id + 't', html); };
  var st = function (render, k, line, say, wait) {
    return { line: line, say: say, run: function (a) { render(a, k); }, wait: wait || 3400 };
  };
  var badge = function (a, id, res) {
    a.text(id, res === null ? '–' : res ? 'PASSED' : 'FAILED');
    tone(a, id, res === null ? 'gray' : res ? 'green' : 'red');
  };

  var S = [];

  /* ======================= 1. Why we test ======================= */
  /* the shop rule: 10% off with SAKURA10, at most ¥1,000 off */
  var W_BUG = function (total) { return total - Math.max(Math.floor(total / 10), 1000); };
  var W_FIX = function (total) { return total - Math.min(Math.floor(total / 10), 1000); };
  var W_T = [[5000, true, 4500], [20000, true, 19000], [5000, false, 5000]];   /* total, uses code, expected */
  var W_RUN = function (fn) { return W_T.map(function (t) { return (t[1] ? fn(t[0]) : t[0]) === t[2]; }); };
  var W_RB = W_RUN(W_BUG), W_RF = W_RUN(W_FIX);
  var W_COST = [1, 5, 20, 100];                         /* illustrative relative cost to fix */
  var W_FAILS = W_RB.filter(function (r) { return !r; }).length;
  if (W_BUG(5000) !== 4000 || W_FIX(5000) !== 4500 || W_RB.join() !== 'false,false,true' || W_RF.join() !== 'true,true,true' ||
    W_FAILS !== 2 || W_COST[3] / W_COST[0] !== 100) throw new Error('why-test: data');

  var W_STAGES = [['手元の PC', '数秒後'], ['CI', '数分後'], ['ステージング', '数日後'], ['本番', '数週間後']];
  var wS = range(4).map(function (i) { return 'tst-c-w-s' + i; });
  var wW = range(3).map(function (i) { return 'tst-c-w-w' + i; });
  var W_ALL = wS.concat(wW, ['tst-c-w-fn', 'tst-c-w-tp', 'tst-c-w-n', 'tst-c-w-moral']);
  var W_NAMES = ['test_sakura10_takes_10_percent_off', 'test_discount_is_capped_at_1000', 'test_no_code_means_full_price'];

  var wRender = function (a, k) {
    var on = ['tst-c-w-fn', 'tst-c-w-n'];
    if (k >= 2) on = on.concat(wS, wW);
    if (k >= 4) on.push('tst-c-w-tp');
    if (k >= 8) on.push('tst-c-w-moral');
    vis(a, W_ALL, on);
    if (k >= 2) a.draw(wW);
    /* the function card */
    if (k === 0) {
      a.text('tst-c-w-fnt', F('ルール: <b>SAKURA10</b> で 10% 引き。<br>{0} + SAKURA10 → <b>{1}</b>', yen(5000), yen(4500)));
      tone(a, 'tst-c-w-fn', 'green');
    } else if (k <= 5) {
      a.text('tst-c-w-fnt', F('新ルール: 値引きは最大 {0}。1 か所の編集で、<code>min</code> のつもりが <code>max</code>。<br>{1} + SAKURA10 → <b>{2}</b>', yen(1000), yen(5000), yen(W_BUG(5000))));
      tone(a, 'tst-c-w-fn', k === 1 ? 'amber' : 'red');
    } else {
      a.text('tst-c-w-fnt', F('修正: <code>min(total // 10, 1000)</code>。<br>{0} + SAKURA10 → <b>{1}</b>', yen(5000), yen(W_FIX(5000))));
      tone(a, 'tst-c-w-fn', 'green');
    }
    /* the pipeline */
    wS.forEach(function (id, i) {
      a.css(id + 'b', 'width', k >= 3 ? (100 * W_COST[i] / W_COST[3]) + '%' : '0%');
      a.text(id + 'v', k >= 3 ? F('修正コスト ×{0}', W_COST[i]) : '');
      var t = 'gray', s = 'ここでは確認なし';
      if (k === 2 || k === 3) { if (i === 3) { t = 'red'; s = 'お客さまがバグを見つける'; } else s = 'バグが通過'; }
      if (k >= 5) { if (i === 0) { t = 'green'; s = 'ここでテストが捕まえる'; } else s = 'ここまで届かない'; }
      tone(a, id, t);
      a.text(id + 'x', s);
      if (k >= 5 && i > 0) a.add(id, 'dim'); else a.rm(id, 'dim');
    });
    if (k === 3) a.add('tst-c-w-s3', 'glow'); else a.rm('tst-c-w-s3', 'glow');
    if (k >= 5) a.add('tst-c-w-s0', 'glow'); else a.rm('tst-c-w-s0', 'glow');
    /* the tests */
    W_NAMES.forEach(function (n, i) {
      badge(a, 'tst-c-w-r' + i + 's', k === 4 ? null : k === 5 ? W_RB[i] : W_RF[i]);
      tone(a, 'tst-c-w-r' + i, k === 8 ? 'blue' : '');
    });
    var notes = [
      ['blue', F('Hanabi Retail のレジ: {0} に SAKURA10 を使うと <b>{1}</b> です。誰もが一度は手で確かめました。', yen(5000), yen(4500))],
      ['amber', F('マーケティングが上限を追加します。値引きは最大 {0}。開発者は <code>min</code> の代わりに <code>max</code> と打ちます。これで SAKURA10 の注文はすべて少なくとも {0} 引きになります。', yen(1000))],
      ['red', 'テストがなければ、何も変更を止めません。レビューでは問題なさそうに見え、CI も通り（実行するものがない）、リリースされます。'],
      ['red', F('バグは見つかるのが遅いほど高くつきます。ログ調査、ロールバック、返金、会議。ここでは本番は手元の PC の <b>×{0}</b> のコストです（説明用の数字）。', W_COST[3] / W_COST[0])],
      ['blue', 'では「正しい」とは何かを、3 つの小さなテストとして書き出します。どれも決まった入力で関数を呼び、答えを確かめます。'],
      ['green', F('手元の PC で <code>pytest</code> を実行: <b>{0} 件失敗</b>、1 件成功、1 秒もかかりません。バグは PC の外に出ません。', W_FAILS)],
      ['green', '<code>max</code> を <code>min</code> に直して再実行: <b>3 件成功</b>。これからはテストがこのルールをずっと守ります。'],
      ['green', '翌月、誰かがもっと多くのコードに対応するようルールを書き直します。3 つのテストがグリーンのままなら、以前の振る舞いは安全です。テストは変更のための<b>安全網</b>です。'],
      ['blue', 'テスト名を声に出して読んでみましょう。書き下ろしたルールそのものです。テストは<b>自分で自分を確かめるドキュメント</b>です。']
    ];
    setNote(a, 'tst-c-w-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'core', id: 'why-test', title: 'なぜテストするのか', pillar: '基本', file: 'test_checkout.py',
    tag: 'テストは、プログラムを確かめる小さなプログラムです。バグを書いた<b>数分後</b>、最も安く直せるうちに見つけ、怖がらずにコードを変えられるようにします。',
    code: [
      '# Hanabi Retail · checkout rule',
      '# 10% off with SAKURA10, max ¥1,000 off',
      'def final_price(total, code=None):',
      '    if code == "SAKURA10":',
      '        off = max(total // 10, 1000)',
      '        return total - off',
      '    return total',
      '',
      '# test_checkout.py',
      'def test_sakura10_takes_10_percent_off():',
      '    got = final_price(5000, "SAKURA10")',
      '    assert got == 4500',
      '',
      'def test_discount_is_capped_at_1000():',
      '    got = final_price(20000, "SAKURA10")',
      '    assert got == 19000',
      '',
      'def test_no_code_means_full_price():',
      '    assert final_price(5000) == 5000',
      '',
      '# $ pytest -q',
      '# FF.   2 failed, 1 passed',
      '# fix: max(...) -> min(...)',
      '# ...   3 passed'
    ].join('\n'),
    html: svg(wW.map(function (id, i) { return wire(id, 'M ' + (195 + i * 195) + ' 62 L ' + (213 + i * 195) + ' 62'); }).join('')) +
      wS.map(function (id, i) {
        return I(id, 20 + i * 195, 14, '<div class="hd">' + W_STAGES[i][0] + '</div><div class="tst-sm">' + W_STAGES[i][1] + '</div>' +
          '<div class="tst-sm" id="' + id + 'x"></div><span class="tst-bar"><i id="' + id + 'b"></i></span><b class="tst-m" id="' + id + 'v"></b>',
          { w: 172, cls: 'tst-box hidden' });
      }).join('') +
      I('tst-c-w-fn', 20, 168, '<div class="hd">final_price(total, code)</div><div id="tst-c-w-fnt"></div>', { w: 360, cls: 'tst-box hidden' }) +
      I('tst-c-w-tp', 400, 168, '<div class="hd">test_checkout.py</div>' + W_NAMES.map(function (n, i) {
        return '<div class="tst-row" id="tst-c-w-r' + i + '"><span>' + n + '</span><b class="tst-st" id="tst-c-w-r' + i + 's">–</b></div>';
      }).join(''), { w: 380, cls: 'tst-box hidden' }) +
      note('tst-c-w-n', 20, 312, 760) +
      moral('tst-c-w-moral', 'バグは早く見つけ、怖がらずにコードを変える'),
    steps: [
      st(wRender, 0, [2, 3, 5, 6], '小さなレジのルール: コード SAKURA10 で <b>10% 引き</b>。動いていて、誰かが一度手で確かめました。'),
      st(wRender, 1, [1, 4], '新ルールで値引きの上限を ¥1,000 にします。<b>min</b> の代わりに <b>max</b> という 1 語の間違いで、店は値引きしすぎます。'),
      st(wRender, 2, [4, 5], '<b>テストがない</b>と、バグはすべての段階を通ってお客さまに届きます。数週間後、売上の数字で誰かが気づきます。'),
      st(wRender, 3, [4], 'バグは見つかるのが<b>遅い</b>ほど、直すのが高くつきます。関わる人が増え、直すデータが増え、信頼も失います。'),
      st(wRender, 4, [8, 9, 10, 11, 13, 14, 15, 17, 18], '<b>テスト</b>は正しさを書き下ろします。決まった入力と、期待する答えです。'),
      st(wRender, 5, [20, 21], 'pytest が手元の PC でテストを実行します。<b>2 件が失敗</b>し、バグは打ち込んだ数秒後に捕まります。'),
      st(wRender, 6, [4, 22, 23], '直して再実行すると<b>すべてグリーン</b>。これからはテストがあらゆる将来の変更からこのルールを守ります。'),
      st(wRender, 7, [9, 13, 17], 'テストは<b>安全網</b>です。後でコードを書き直しても、グリーンのテストが振る舞いは変わっていないと教えてくれます。'),
      st(wRender, 8, [9, 13, 17], 'テスト名はルールそのもののように読めます。速いフィードバック、安全網、そして<b>生きたドキュメント</b>です。', 3800)
    ]
  });

  /* ======================= 2. Arrange, Act, Assert ======================= */
  var A_ITEMS = [['tea', 300, 2], ['mochi', 150, 1]];   /* name, price, qty */
  var A_TOTAL = A_ITEMS.reduce(function (s, it) { return s + it[1] * it[2]; }, 0);
  if (A_TOTAL !== 750) throw new Error('arrange-act-assert: data');
  var A_PH = [['Arrange 準備', 'Given', 'blue'], ['Act 実行', 'When', 'amber'], ['Assert 検証', 'Then', 'green']];
  var aP = range(3).map(function (i) { return 'tst-c-a-p' + i; });
  var aBody = range(3).map(function (i) { return 'tst-c-a-p' + i + 'c'; });
  var A_ALL = aP.concat(['tst-c-a-res', 'tst-c-a-mess', 'tst-c-a-split', 'tst-c-a-n', 'tst-c-a-moral']);
  var A_SPLIT = ['test_total_adds_line_prices', 'test_empty_cart_total_is_zero', 'test_remove_drops_the_line'];
  var A_MESS = ['A', 'Act 実行', 'Assert 検証', 'Act 実行', 'Assert 検証', 'Act 実行', 'Assert 検証'];

  var aRender = function (a, k) {
    var on = aP.concat(['tst-c-a-n']);
    if (k >= 3 && k <= 4) on.push('tst-c-a-res');
    if (k === 5) on.push('tst-c-a-mess');
    if (k >= 6) on.push('tst-c-a-split');
    if (k >= 8) on.push('tst-c-a-moral');
    vis(a, A_ALL, on);
    /* phase bodies: 0 empty, 1 arrange, 2 + act, 3+ all */
    var filled = k === 0 ? 0 : k === 1 ? 1 : k === 2 ? 2 : 3;
    aBody.forEach(function (id, i) { if (i < filled) a.show(id); else a.hide(id); });
    a.text('tst-c-a-p0g', k >= 4 ? 'Given' : '');
    a.text('tst-c-a-p1g', k >= 4 ? 'When' : '');
    a.text('tst-c-a-p2g', k >= 4 ? 'Then' : '');
    aP.forEach(function (id, i) {
      if (k === i + 1) a.add(id, 'glow'); else a.rm(id, 'glow');
      if (k === 5 || k === 7 && i !== 0) a.add(id, 'dim'); else a.rm(id, 'dim');
    });
    if (k === 7) a.add('tst-c-a-p0', 'glow');
    tone(a, 'tst-c-a-res', 'green');
    a.text('tst-c-a-rest', F('<b>{0} == {0}</b> · PASSED', A_TOTAL));
    var notes = [
      ['blue', 'わかりやすいテストはどれも、同じ 3 つの部分を同じ順番で持っています。間に空行やコメントを入れると、形が見やすくなります。'],
      ['blue', F('<b>Arrange（準備）</b>: テストに必要な状況を作ります。新しいカートに、{1} のお茶を {0} 個と {3} の餅を {2} 個。', A_ITEMS[0][2], yen(A_ITEMS[0][1]), A_ITEMS[1][2], yen(A_ITEMS[1][1]))],
      ['amber', '<b>Act（実行）</b>: テストしたい 1 つのことを行います。たいてい 1 行です。<code>cart.total()</code> を呼び、結果を受け取ります。'],
      ['green', F('<b>Assert（検証）</b>: 結果を期待値と比べます。{0} × {1} + {2} × {3} = <b>{4}</b> なので、テストは成功です。', A_ITEMS[0][2], A_ITEMS[0][1], A_ITEMS[1][2], A_ITEMS[1][1], A_TOTAL)],
      ['purple', '振る舞い駆動のチームは <b>Given</b>（2 行のあるカート）、<b>When</b>（合計を求める）、<b>Then</b>（750 になる）と言います。形は同じで、言葉が違うだけです。'],
      ['red', '実行と検証を何度も繰り返すテストは、一度に多くの振る舞いを確かめます。失敗したら、どれが壊れたのでしょう？ テスト全体を読む必要があります。'],
      ['green', '分けましょう。<b>1 テストに 1 つの振る舞い</b>、それぞれに Arrange・Act・Assert。これで失敗は名前で 1 つの振る舞いを指します。'],
      ['amber', '<b>Arrange</b> が長くなったら、ヘルパーや pytest のフィクスチャーに移します。<b>Act</b> は 1 行に保ちます。2 行必要なら、2 つのことをテストしているのかもしれません。'],
      ['blue', '状況を準備し、1 回実行し、結果を検証する。読む人はどのテストも数秒で理解できます。']
    ];
    setNote(a, 'tst-c-a-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'core', id: 'arrange-act-assert', title: 'Arrange・Act・Assert', pillar: 'テストの形', file: 'test_cart.py',
    tag: 'よいテストは同じ形をしています。入力を <b>Arrange（準備）</b>し、1 回 <b>Act（実行）</b>し、結果を <b>Assert（検証）</b>する。1 テスト 1 振る舞いなら、どの失敗も読みやすくなります。',
    code: [
      '# Sakura Café · cart',
      'class Cart:',
      '    def __init__(self):',
      '        self.lines = []',
      '    def add(self, name, price, qty=1):',
      '        line = (name, price, qty)',
      '        self.lines.append(line)',
      '    def total(self):',
      '        return sum(p * q for _, p, q',
      '                   in self.lines)',
      '',
      'def test_total_adds_line_prices():',
      '    # Arrange',
      '    cart = Cart()',
      '    cart.add("tea", price=300, qty=2)',
      '    cart.add("mochi", price=150, qty=1)',
      '    # Act',
      '    total = cart.total()',
      '    # Assert',
      '    assert total == 750',
      '',
      'def test_empty_cart_total_is_zero():',
      '    assert Cart().total() == 0'
    ].join('\n'),
    html:
      A_PH.map(function (p, i) {
        var body = i === 0 ? '<div class="tst-m">cart = Cart()</div><div class="tst-chips">' + A_ITEMS.map(function (it) {
          return '<span class="tst-chip blue">' + it[0] + ' ' + yen(it[1]) + ' × ' + it[2] + '</span>';
        }).join('') + '</div>' :
          i === 1 ? '<div class="tst-m">total = cart.total()</div><div class="tst-big">' + A_TOTAL + '</div>' :
            '<div class="tst-m">assert total == ' + A_TOTAL + '</div><div class="tst-big">✓</div>';
        return I('tst-c-a-p' + i, 20 + i * 260, 20, '<div class="tst-c-a-lbl">' + p[0] + ' <span id="tst-c-a-p' + i + 'g"></span></div>' +
          '<div id="tst-c-a-p' + i + 'c" class="hidden">' + body + '</div>', { w: 240, h: 140, cls: 'tst-box ' + p[2] + ' hidden' });
      }).join('') +
      I('tst-c-a-res', 560, 172, '<span id="tst-c-a-rest"></span>', { w: 220, cls: 'tst-note hidden' }) +
      I('tst-c-a-mess', 20, 186, '<div class="tst-sm">test_cart_everything()</div><div class="tst-chips">' + A_MESS.map(function (m, i) {
        return '<span class="tst-chip ' + (i === 0 ? 'blue' : i % 2 ? 'amber' : 'green') + '">' + m + '</span>';
      }).join('') + '</div>', { w: 520, cls: 'tst-box red hidden' }) +
      I('tst-c-a-split', 20, 176, A_SPLIT.map(function (n) {
        return '<div class="tst-row green"><span>' + n + '</span><span class="tst-chips" style="margin:0">' +
          '<span class="tst-chip blue">A</span><span class="tst-chip amber">A</span><span class="tst-chip green">A</span></span></div>';
      }).join(''), { w: 520, cls: 'tst-box hidden' }) +
      note('tst-c-a-n', 20, 312, 760) +
      moral('tst-c-a-moral', '状況を準備し、1 回実行し、結果を検証する'),
    steps: [
      st(aRender, 0, [11, 12, 16, 18], 'よいテストの多くは、決まった順番の <b>3 つの部分</b>を持ちます。Arrange、Act、Assert です。'),
      st(aRender, 1, [12, 13, 14, 15], '<b>Arrange</b> は状況を準備します。ここでは 2 行のある新しいカートです。'),
      st(aRender, 2, [16, 17], '<b>Act</b> はテスト対象の 1 つのことを 1 行で行います。カートに合計を尋ねます。'),
      st(aRender, 3, [18, 19], '<b>Assert</b> は結果を期待値と比べます。600 + 150 = <b>750</b> なので、テストは成功です。'),
      st(aRender, 4, [12, 16, 18], '同じ形は <b>Given, When, Then</b> とも呼ばれます。どちらかに決めて、チーム全体で使いましょう。'),
      st(aRender, 5, [11], '何度も実行と検証をするテストは一度に<b>多くの振る舞い</b>を確かめるので、失敗が読みにくくなります。'),
      st(aRender, 6, [11, 21, 22], '分けましょう。<b>1 テストに 1 つの振る舞い</b>。名前のはっきりした短いテストは、失敗しても直しやすいです。'),
      st(aRender, 7, [13, 14, 15], '長い Arrange は<b>ヘルパーやフィクスチャー</b>に移します。Act は 1 行のまま。'),
      st(aRender, 8, [11, 19], 'Arrange・Act・Assert は、誰でも<b>数秒</b>で追える形です。', 3800)
    ]
  });

  /* ======================= 3. Unit tests and assertions ======================= */
  var U_SPLIT = 1000 / 3;
  var U_TAX = function (p, r) { return Math.round(p * (1 + (r === undefined ? 0.10 : r))); };
  if (String(U_SPLIT) !== '333.3333333333333' || U_TAX(1000) !== 1100 || U_TAX(1000, 0.08) !== 1080 ||
    Math.abs(U_SPLIT - 333.33) > 0.01 === true) throw new Error('assertions: data');
  var U_PROPS = [['小さい', '1 つの関数やクラス'], ['速い', '1 件数ミリ秒'], ['独立', 'ネットワーク、データベース、ファイルなし'], ['決定的', '毎回同じ結果']];
  var U_FILES = [['test_tax.py', true], ['tax.py', false], ['test_split.py', true], ['conftest.py', false]];
  var uP = range(4).map(function (i) { return 'tst-c-u-p' + i; });
  var U_ALL = ['tst-c-u-unit', 'tst-c-u-files', 'tst-c-u-term', 'tst-c-u-n', 'tst-c-u-moral'].concat(uP);
  /* terminal lines per step */
  var U_TERM = {
    3: ['$ pytest test_tax.py -q', 'test_add_tax_10_percent <span class="tst-ok">PASSED</span>'],
    4: ['$ pytest test_tax.py -q', 'test_split_bill_three_ways <span class="tst-bad">FAILED</span>',
      '<span class="tst-bad">E   assert ' + String(U_SPLIT) + ' == 333.33</span>',
      '<span class="tst-dimt"># pytest は == の両辺を表示</span>'],
    5: ['$ pytest test_tax.py -q', 'test_split_bill_three_ways <span class="tst-ok">PASSED</span>',
      '<span class="tst-dimt"># == pytest.approx(333.33, abs=0.01)</span>'],
    6: ['$ pytest test_tax.py -q', 'test_split_by_zero_raises <span class="tst-ok">PASSED</span>',
      '<span class="tst-dimt"># 期待どおり ValueError が発生</span>'],
    7: ['$ pytest -q', '<span class="tst-ok">....</span>', '<span class="tst-ok">4 passed</span> in 0.03s'],
    8: ['$ pytest -q', '<span class="tst-ok">....</span>', '<span class="tst-ok">4 passed</span> in 0.03s']
  };

  var uRender = function (a, k) {
    var on = ['tst-c-u-unit', 'tst-c-u-n'];
    if (k >= 1) on = on.concat(uP);
    if (k === 2) on.push('tst-c-u-files');
    if (k >= 3) on.push('tst-c-u-term');
    if (k >= 8) on.push('tst-c-u-moral');
    vis(a, U_ALL, on);
    uP.forEach(function (id) { if (k === 1) a.add(id, 'glow'); else a.rm(id, 'glow'); });
    a.text('tst-c-u-unitv', k <= 2 ? F('add_tax({0}) → <b>{1}</b>', 1000, U_TAX(1000)) :
      k <= 5 ? F('split_bill({0}, 3) → <b>{1}</b>', 1000, String(U_SPLIT)) : k === 6 ? 'split_bill(1000, 0) → <b>ValueError</b>' : 'テスト 4 件 · 振る舞い 4 つ');
    tone(a, 'tst-c-u-unit', k === 4 ? 'red' : k >= 3 ? 'green' : 'blue');
    if (k >= 3) a.text('tst-c-u-termt', U_TERM[k].join('\n'));
    tone(a, 'tst-c-u-term', '');
    var notes = [
      ['blue', F('<b>単体テスト</b>は、小さなコードを単独で確かめます。ここでは日本の消費税 10% を足す <code>add_tax</code> です。{0} → {1}。', yen(1000), yen(U_TAX(1000)))],
      ['blue', 'よい単体テストは<b>小さく</b>、<b>速く</b>、<b>独立</b>していて（プロセスの外に出ない）、<b>決定的</b>です。数千件が数秒で走ります。'],
      ['purple', 'pytest は名前でテストを見つけます。<code>test_*.py</code>（または <code>*_test.py</code>）のファイルと、<code>test</code> で始まる関数です。それ以外のファイルは集められません。'],
      ['green', 'pytest のテストは、普通の <code>assert</code> を書いた普通の関数です。式が真なら、テストは成功です。'],
      ['red', F('浮動小数点数は正確ではありません。{0} は 333.33 ではありません。pytest は <code>assert</code> を書き換えるので、失敗には「False」だけでなく<b>両方の値</b>が表示されます。', String(U_SPLIT))],
      ['green', '浮動小数点数は、小さな誤差を許す <code>pytest.approx</code> で比べます。これでテストは本当の意図を表します。'],
      ['green', '悪い入力がはっきり失敗することを確かめるには <code>with pytest.raises(ValueError):</code> を使います。そのエラーが起きたときだけテストは成功します。'],
      ['green', 'ファイル全体が 100 分の数秒で走ります。速いテストは頻繁に実行されるので、バグは作られた数分後に見つかります。'],
      ['blue', '小さく、速く、独立し、明確なアサーションを持つテスト。すべてのテストスイートの土台です。']
    ];
    setNote(a, 'tst-c-u-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'core', id: 'assertions', title: '単体テストとアサーション', pillar: 'pytest', file: 'test_tax.py',
    tag: '<b>単体テスト</b>は、小さなコードを決まった入力で実行し、結果を<b>アサート</b>します。pytest はテストを見つけて実行し、どの値が違ったかを正確に示します。',
    code: [
      '# test_tax.py · run with: pytest -q',
      'import pytest',
      'from tax import add_tax, split_bill',
      '',
      'def test_add_tax_10_percent():',
      '    assert add_tax(1000) == 1100',
      '',
      'def test_add_tax_reduced_rate():',
      '    assert add_tax(1000, 0.08) == 1080',
      '',
      'def test_split_bill_three_ways():',
      '    assert split_bill(1000, 3) == 333.33',
      '',
      'def test_split_bill_three_ways():',
      '    got = split_bill(1000, 3)',
      '    ok = pytest.approx(333.33, abs=0.01)',
      '    assert got == ok',
      '',
      'def test_split_by_zero_raises():',
      '    with pytest.raises(ValueError):',
      '        split_bill(1000, 0)',
      '',
      '# $ pytest -q',
      '# ....   4 passed in 0.03s'
    ].join('\n'),
    html:
      I('tst-c-u-unit', 20, 20, '<div class="hd">テスト対象</div><div class="tst-m" id="tst-c-u-unitv"></div>', { w: 360, cls: 'tst-box hidden' }) +
      uP.map(function (id, i) {
        return I(id, 20 + (i % 2) * 185, 104 + Math.floor(i / 2) * 76, '<div class="hd">' + U_PROPS[i][0] + '</div><div class="tst-sm">' + U_PROPS[i][1] + '</div>',
          { w: 175, h: 66, cls: 'tst-box blue hidden' });
      }).join('') +
      I('tst-c-u-files', 400, 20, '<div class="hd">pytest が集めるもの…</div>' + U_FILES.map(function (f) {
        return '<div class="tst-row ' + (f[1] ? 'green' : 'gray') + '"><span>' + f[0] + '</span><b class="tst-st ' + (f[1] ? 'green' : 'gray') + '">' + (f[1] ? '収集' : '対象外') + '</b></div>';
      }).join(''), { w: 380, cls: 'tst-box hidden' }) +
      I('tst-c-u-term', 400, 20, '<span id="tst-c-u-termt"></span>', { w: 380, h: 130, cls: 'tst-term hidden' }) +
      note('tst-c-u-n', 400, 196, 380) +
      moral('tst-c-u-moral', '小さく、速く、独立し、明確なアサーションを持つテスト'),
    steps: [
      st(uRender, 0, [2, 4, 5], '<b>単体テスト</b>は、小さなコードを単独で、決まった入力とわかっている答えで確かめます。'),
      st(uRender, 1, [4, 5], 'よい単体テストは<b>小さく、速く、独立し、決定的</b>なので、数千件を数秒で実行できます。'),
      st(uRender, 2, [0, 4, 7], 'pytest は名前でテストを<b>集めます</b>。<code>test_*.py</code> のファイルと、<code>test</code> で始まる関数です。'),
      st(uRender, 3, [4, 5], 'pytest のテストは、普通の <b>assert</b> を書いた普通の関数です。真なら PASSED です。'),
      st(uRender, 4, [10, 11], '浮動小数点数を <b>==</b> で比べると失敗します。pytest のレポートは<b>両辺</b>を表示するので、原因がすぐわかります。'),
      st(uRender, 5, [13, 14, 15, 16], '浮動小数点数には <b>pytest.approx</b> を使います。小さな誤差の範囲で等しいかを見ます。'),
      st(uRender, 6, [18, 19, 20], 'エラーが正しい答えのこともあります。<b>pytest.raises</b> は、期待したエラーが起きたときだけ成功します。'),
      st(uRender, 7, [22, 23], '4 件のテストが <b>0.03 秒</b>。これだけ速いテストは保存のたびに実行されます。'),
      st(uRender, 8, [4, 5], '単体テストは、機械が代わりに確かめてくれる、コードについての<b>小さく正確な主張</b>です。', 3800)
    ]
  });

  /* ======================= 4. Naming tests well ======================= */
  var N_BAD = ['test_1', 'test_cart', 'test_it_works'];
  var N_GOOD = ['test_total_is_zero_for_empty_cart', 'test_total_applies_member_discount', 'test_add_rejects_negative_qty'];
  var N_CASES = [['one', 1, true], ['zero', 0, false], ['negative', -1, false]];   /* id, qty, accepted */
  var N_OKQ = function (q) { return q > 0; };
  if (N_BAD.length !== N_GOOD.length || N_CASES.some(function (c) { return N_OKQ(c[1]) !== c[2]; })) throw new Error('test-naming: data');
  var N_PARTS = [['対象', 'total'], ['条件', '空のカートでは'], ['期待結果', 'ゼロになる']];
  var N_ALL = ['tst-c-n-ci', 'tst-c-n-bad', 'tst-c-n-good', 'tst-c-n-parts', 'tst-c-n-par', 'tst-c-n-n', 'tst-c-n-moral'];

  var nRender = function (a, k) {
    var on = ['tst-c-n-ci', 'tst-c-n-n'];
    if (k >= 1 && k <= 3) on.push('tst-c-n-bad');
    if (k >= 2 && k <= 3) on.push('tst-c-n-parts');
    if (k >= 3 && k <= 5) on.push('tst-c-n-good');
    if (k >= 6) on.push('tst-c-n-par');
    if (k >= 8) on.push('tst-c-n-moral');
    vis(a, N_ALL, on);
    if (k === 3) { a.move('tst-c-n-bad', 20, 170); a.add('tst-c-n-bad', 'dim'); } else { a.move('tst-c-n-bad', 20, 170); a.rm('tst-c-n-bad', 'dim'); }
    var ci = k <= 2 ? ['red', 'FAILED test_cart.py::test_2', '夜間ビルドが失敗。何が壊れた？ ファイルを開かないと誰にもわかりません。'] :
      k <= 5 ? ['red', 'FAILED test_cart.py::test_total_applies_member_discount', '名前が語っています。合計への会員割引が壊れています。'] :
        k === 6 ? ['blue', 'pytest -v  ·  1 つのテストから 3 ケース', '各ケースはレポートで自分の id を持ちます。'] :
          ['red', 'FAILED test_cart.py::test_add_validates_qty[negative]', 'ケースそのものが名前に入っています。負の数量が受け付けられました。'];
    tone(a, 'tst-c-n-ci', ci[0]);
    a.text('tst-c-n-cih', ci[1]);
    a.text('tst-c-n-cit', ci[2]);
    N_GOOD.forEach(function (n, i) {
      var t = k === 4 && i === 1 ? 'red' : k === 5 ? 'blue' : 'green';
      tone(a, 'tst-c-n-g' + i, t);
    });
    N_CASES.forEach(function (c, i) {
      var bad = k >= 7 && i === 2;
      tone(a, 'tst-c-n-c' + i, bad ? 'red' : 'green');
      badge(a, 'tst-c-n-c' + i + 's', !bad);
    });
    var notes = [
      ['red', 'テスト名は、失敗したときに最初に読むものです。夜の CI レポートで読むことも多いです。この名前は何も教えてくれません。'],
      ['red', '<code>test_1</code>、<code>test_cart</code>、<code>test_it_works</code> のような名前は、どのコードが動くかを言うだけで、どんな<b>振る舞い</b>が期待されるかは言いません。'],
      ['purple', '便利なパターン: <b>何を</b>テストするか + <b>どんな条件で</b> + <b>どうなるべきか</b>。長い名前で構いません。手で打つことはないからです。'],
      ['green', '各名前が完全な文になるようにテストの名前を変えます。中身を読まなくても、何がカバーされているかが誰にでもわかります。'],
      ['red', '同じ夜の失敗が、今度はバグ報告のように読めます。<b>会員割引</b>が壊れています。ファイルを開く前から、どこを見ればよいかわかります。'],
      ['blue', '<code>pytest -v</code> を実行すると、名前の一覧がカートの仕様書のように読めます。抜けている振る舞いも目立ちます。'],
      ['blue', '1 つのテストで多くの入力: <code>@pytest.mark.parametrize</code>。各ケースに <b>id</b> をつけると、レポートでどのケースかがわかります。'],
      ['red', 'ケースが失敗すると、id がレポートに出ます: <code>[negative]</code>。修正はデバッガーではなく名前から始まります。'],
      ['blue', 'テストにはコードではなく<b>振る舞い</b>の名前をつけます。失敗レポートが読める文になります。']
    ];
    setNote(a, 'tst-c-n-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'core', id: 'test-naming', title: 'テストに上手に名前をつける', pillar: '読みやすさ', file: 'test_cart.py',
    tag: 'テスト名は<b>振る舞い</b>についての文です。何をテストし、どんな条件で、どうなるべきか。よい名前は失敗レポートをバグ報告に変えます。',
    code: [
      '# names that say nothing',
      'def test_1(): ...',
      'def test_cart(): ...',
      'def test_it_works(): ...',
      '',
      '# unit + condition + expected (bodies cut)',
      'def test_total_is_zero_for_empty_cart():',
      'def test_total_applies_member_discount():',
      'def test_add_rejects_negative_qty():',
      '',
      '@pytest.mark.parametrize(',
      '    "qty, ok",',
      '    [(1, True), (0, False), (-1, False)],',
      '    ids=["one", "zero", "negative"])',
      'def test_add_validates_qty(qty, ok):',
      '    assert Cart().can_add(qty) is ok',
      '',
      '# $ pytest -v',
      '# test_add_validates_qty[one] PASSED',
      '# test_add_validates_qty[negative] FAILED'
    ].join('\n'),
    html:
      I('tst-c-n-ci', 20, 16, '<div class="hd" id="tst-c-n-cih"></div><div id="tst-c-n-cit"></div>', { w: 760, cls: 'tst-box red hidden' }) +
      I('tst-c-n-bad', 20, 170, '<div class="hd">変更前</div>' + N_BAD.map(function (n) {
        return '<div class="tst-row gray"><span>' + n + '</span></div>';
      }).join(''), { w: 240, cls: 'tst-box gray hidden' }) +
      I('tst-c-n-parts', 280, 100, '<div class="tst-chips">' + N_PARTS.map(function (p, i) {
        return '<span class="tst-chip ' + ['blue', 'amber', 'green'][i] + '">' + p[0] + ': ' + p[1] + '</span>';
      }).join('') + '</div>', { w: 500, cls: 'hidden' }) +
      I('tst-c-n-good', 280, 170, '<div class="hd">変更後</div>' + N_GOOD.map(function (n, i) {
        return '<div class="tst-row green" id="tst-c-n-g' + i + '"><span>' + n + '</span></div>';
      }).join(''), { w: 500, cls: 'tst-box hidden' }) +
      I('tst-c-n-par', 20, 110, '<div class="hd">test_add_validates_qty</div>' + N_CASES.map(function (c, i) {
        return '<div class="tst-row" id="tst-c-n-c' + i + '"><span>[' + c[0] + ']  qty=' + c[1] + '</span><b class="tst-st" id="tst-c-n-c' + i + 's"></b></div>';
      }).join(''), { w: 360, cls: 'tst-box hidden' }) +
      note('tst-c-n-n', 20, 312, 760) +
      moral('tst-c-n-moral', 'テストに振る舞いの名前をつけ、失敗をバグ報告のように読めるようにする'),
    steps: [
      st(nRender, 0, [1], '夜間ビルドが <b>test_2</b> で失敗します。名前からは、何が壊れたのか手がかりがありません。'),
      st(nRender, 1, [0, 1, 2, 3], 'こうした名前は<b>振る舞い</b>ではなく<b>コード</b>を表しています。失敗したとき誰の役にも立ちません。'),
      st(nRender, 2, [5], 'シンプルなパターン: <b>対象 + 条件 + 期待結果</b>。'),
      st(nRender, 3, [6, 7, 8], '名前を変えると、各テストは完全な文になります。<b>コードを読まずに</b>何がカバーされているかわかります。'),
      st(nRender, 4, [7], '同じ失敗が、今度は<b>バグ報告</b>として読めます。会員割引が壊れています。'),
      st(nRender, 5, [17], '<b>pytest -v</b> の名前一覧は、仕様書のように読めます。'),
      st(nRender, 6, [10, 11, 12, 13, 14, 15], '<b>parametrize</b> は 1 つのテストを多くの入力で実行し、<b>ids</b> が各ケースに名前をつけます。'),
      st(nRender, 7, [18, 19], '失敗したケースには id <b>[negative]</b> が表示されるので、入力がすぐわかります。'),
      st(nRender, 8, [6, 7, 8], 'よい名前は書くのにコストがかからず、<b>失敗のたびに</b>時間を節約します。', 3800)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-test': {
      facts: [
        ['リグレッション（デグレード）', '以前は動いていた振る舞いのバグ。後の変更が原因のことが多いです。'],
        ['自動テスト', '決まった入力でコードを実行して結果を確かめるコード。人の手は入りません。'],
        ['フィードバックループ', '変更してから、それが間違いだと知るまでの時間。テストはそれを数週間から数秒に縮めます。'],
        ['安全網', 'リファクタリングを任せられるほど信頼できるスイート。グリーンなら以前の振る舞いは保たれています。'],
        ['遅いバグのコスト', '遅く見つかったバグを直すには、より多くの人、データの修復、失われた信頼が必要です。正確な比率はプロジェクトで違いますが、方向は同じです。']
      ],
      pitfalls: [
        '「一度手で確かめた」ことがコードを守ると考えること。手作業の確認は次の変更では繰り返されません。',
        'バグが本番に届いてから初めてテストを書き、同じ部分が壊れ続けること。',
        '決して失敗しないテスト（アサーションがない、コード自身のロジックのコピーでアサートする）は、誤った安心感を与えます。',
        '締め切りに追われてテストを飛ばすこと。その時間はリリース時に利子つきで返ってきます。'
      ],
      uses: [
        'プルリクエストのたびに CI でスイートを実行し、通るまで誰もマージできないようにする。',
        'リファクタリングの前に、まず以前の振る舞いを固定するテスト（特性テスト）を足し、それからコードを変える。',
        '新しいメンバーは、モジュールがどう振る舞うべきかをテストを読んで学ぶ。'
      ],
      interview: [
        { q: 'QA がリリースを確認するのに、なぜ自動テストを書くのですか？', a: 'テストはバグを作った数分後、変更がまだ新しく安く直せるうちに見つけます。変更のたびに実行され、疲れることがなく、開発者が安全にリファクタリングできます。QA は同じ確認を繰り返す代わりに、探索的なテストに時間を使えます。' },
        { q: '価値のあるテストとは？', a: '振る舞いが壊れたら失敗し、そうでなければ成功する。頻繁に実行できるほど速い。名前と失敗メッセージで何が悪いかがわかる。' }
      ]
    },
    'arrange-act-assert': {
      facts: [
        ['Arrange 準備', 'テストに必要な入力、オブジェクト、状態を作る。'],
        ['Act 実行', 'テスト対象の振る舞いを呼ぶ。理想は 1 行。'],
        ['Assert 検証', '結果を期待値と比べる。'],
        ['Given / When / Then', '同じ 3 つの部分を、振る舞い駆動開発（BDD）の言葉で表したもの。'],
        ['1 テスト 1 振る舞い', '1 つの結果を確かめるなら複数の assert は問題ありません。複数の実行はたいてい、複数のテストにすべきという意味です。']
      ],
      pitfalls: [
        '1 つのテストに実行と検証の組を何組も混ぜ、失敗したときにどの振る舞いが壊れたかわからなくなること。',
        'テストにロジック（ループや if）を入れること。分岐のあるテストは、誰も気づかない形で間違えることがあります。',
        'ヘルパーやフィクスチャーを使わず、巨大な Arrange をテスト間でコピーすること。',
        'テストが実行していないものまでアサートし、テストを壊れやすくすること。'
      ],
      uses: [
        'コードレビューのチェックリストでは、Arrange/Act/Assert の形が見えることがよく求められます。',
        'BDD ツール（pytest-bdd、behave）は、業務の人も読める Given/When/Then のシナリオを書きます。'
      ],
      interview: [
        { q: '1 つのテストに複数の assert を書くのは悪いことですか？', a: '1 つの振る舞いを確かめるなら問題ありません。たとえば、返ってきた 1 つのオブジェクトの複数の項目です。テストが何度も実行して複数の振る舞いを確かめるなら要注意です。1 つの失敗が残りを隠すからです。' },
        { q: 'Arrange が長くなったらどうしますか？', a: '準備を名前のよいヘルパー、ファクトリー、pytest のフィクスチャーに移し、テスト本体にはそのケースで大事なことだけが見えるようにします。' }
      ]
    },
    'assertions': {
      facts: [
        ['単体テスト', '小さなコードを単独でテストします。速く、決定的です。'],
        ['テストの収集', 'pytest は既定で test_*.py または *_test.py のファイルと、test で始まる関数（と Test で始まるクラス）を集めます。'],
        ['アサーションの書き換え', 'pytest は普通の assert 文を書き換え、失敗時に比べた値を表示します。'],
        ['pytest.approx', '浮動小数点数を相対または絶対の許容誤差で比べます。'],
        ['pytest.raises', '期待した例外が発生したときだけ成功するコンテキストマネージャー。match= でメッセージも確かめます。']
      ],
      pitfalls: [
        '浮動小数点数を == で比べ、でたらめに見える失敗が起きること。',
        'テストの中で try/except で例外を捕まえ、例外が起きなかったときに失敗させるのを忘れること。pytest.raises を使いましょう。',
        'ネットワーク、本物のデータベース、時計に触れる単体テスト。遅く不安定になります。',
        '実際の値を確かめず、「None ではない」ことだけをアサートすること。'
      ],
      uses: [
        '業務ルール（税、割引、入力チェック）は、多数の小さな単体テストでカバーされます。',
        '開発者はファイル監視ツールで、保存のたびに単体テストを実行します。'
      ],
      interview: [
        { q: 'pytest はなぜ assertEqual より普通の assert を好むのですか？', a: 'pytest はインポート時に assert 文を書き換えるので、失敗すると両辺の値が表示されます。assert メソッドの長い一覧なしで、読みやすいテストが書けます。' },
        { q: '浮動小数点数の結果はどうテストしますか？', a: '許容誤差を使います。たとえば pytest.approx(expected, abs=0.01) や math.isclose です。== は決して使いません。' }
      ]
    },
    'test-naming': {
      facts: [
        ['振る舞いの名前', '対象 + 条件 + 期待結果。例: test_total_is_zero_for_empty_cart。'],
        ['pytest -v', '詳細モードでは、すべてのテスト id と結果を表示します。'],
        ['ノード id', 'file.py::Class::test_name[case-id]。pytest が表示し、1 つのテストを再実行するときにも使えるアドレスです。'],
        ['parametrize ids', 'ids=[...] で各ケースに名前をつけ、どの入力が失敗したかをレポートに出します。'],
        ['テストクラス', 'class TestCartTotal: で関連するテストをまとめます。クラス名はレポートの一部になります。']
      ],
      pitfalls: [
        'CI レポートで何も語らない番号つきの名前（test_1、test_2）。',
        '実装を表す名前（test_calls_helper）。リファクタリングで古くなります。',
        '振る舞いを変えたのにテスト名を変えず、名前がうそをつくこと。',
        '長いオブジェクトから作られた parametrize の既定 id で、レポートが読めなくなること。'
      ],
      uses: [
        'チームは pytest -v の出力を、カバーしている振る舞いの読みやすい一覧としてプルリクエストに貼ります。',
        '失敗した 1 つのケースをノード id で再実行: pytest "test_cart.py::test_add_validates_qty[negative]"。'
      ],
      interview: [
        { q: 'よいテスト名とは？', a: '振る舞いを述べている名前です。何をテストし、どんな条件で、どうなるべきか。名前だけで何が壊れたかがわかるべきです。' },
        { q: 'パラメーター化したテストのレポートを読みやすく保つには？', a: 'ids= や pytest.param(..., id="negative") で各ケースに短い id をつけ、ノード id がケースを名指しするようにします。' }
      ]
    }
  });
})();
