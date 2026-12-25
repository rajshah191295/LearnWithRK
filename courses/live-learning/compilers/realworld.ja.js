/* Compilers & How Code Runs track: Real-world lessons (level 'pro').
 * One running client story: Hoshizora Mart, a fictional supermarket chain in Japan, gets a small discount-rule
 * language so merchandisers can change campaigns without a software release. All people, companies, prices and
 * timings are fictional examples; numbers on stage are computed below, and a check throws if they drift.
 * Every step calls draw(a, k), which paints the full picture of step k. Every class and id starts with tcompilers-
 * (shared CSS in core.css, extras in realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var flat = function (list) { return [].concat.apply([], list.map(function (x) { return [].concat(x); })); };
  var paint = function (a, all, on) {
    on = flat(on);
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var wires = function (a, all, on) {
    on = flat(on);
    all.forEach(function (id) { if (on.indexOf(id) >= 0) { a.rm(id, 'hidden'); a.add(id, 'drawn'); } else a.rm(id, 'drawn'); });
  };
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var yen = function (n) { return '¥' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

  var S = [];

  /* ======================= 10. A discount rule language ======================= */
  var RD_RULES = [{ tests: [['total', '>=', 5000], ['member']], pct: 10 }, { tests: [['items', '>=', 3]], pct: 5 }];
  var RD_CARTS = [['A', 6200, true, 2], ['B', 4800, true, 3], ['C', 9000, false, 1], ['D', 5500, true, 4]];
  var rdMatch = function (rule, cart) {
    var v = { total: cart[1], member: cart[2], items: cart[3] };
    return rule.tests.every(function (t) { return t.length === 1 ? !!v[t[0]] : v[t[0]] >= t[2]; });
  };
  var RD_OUT = RD_CARTS.map(function (c) {
    var pcts = RD_RULES.filter(function (r) { return rdMatch(r, c); }).map(function (r) { return r.pct; });
    var best = pcts.length ? Math.max.apply(null, pcts) : 0;
    return { n: pcts.length, pct: best, off: Math.floor(c[1] * best / 100) };
  });
  if (RD_OUT.map(function (o) { return o.off; }).join() !== '620,240,0,550' || RD_OUT[3].n !== 2) throw new Error('rule-dsl: data');
  var RD_TEXT = ['when total >= 5000 and member: discount 10%', 'when items >= 3: discount 5%'];
  var rdNodes = [['and', 'and', 250, 150, 'purple', 0], ['ge', '>=', 165, 220, 'purple', 0], ['mem', 'member', 335, 220, 'blue', 1],
    ['tot', 'total', 115, 290, 'blue', 1], ['num', '5000', 215, 290, 'green', 1]];
  var rdEdges = [['and', 'ge'], ['and', 'mem'], ['ge', 'tot'], ['ge', 'num']];
  var rdAt = {}; rdNodes.forEach(function (n) { rdAt[n[0]] = n; });
  var rdN = rdNodes.map(function (n) { return 'tcompilers-rd-x' + n[0]; });
  var rdE = rdEdges.map(function (e) { return 'tcompilers-rd-x' + e[0] + '-' + e[1]; });
  var rdCart = range(4).map(function (i) { return 'tcompilers-rd-c' + i; });
  var RD_ALL = flat(['tcompilers-rd-ed', 'tcompilers-rd-eval', 'tcompilers-rd-gr', rdN, 'tcompilers-rd-pct', 'tcompilers-rd-err', 'tcompilers-rd-ch', rdCart, 'tcompilers-rd-n', 'tcompilers-rd-moral']);
  var RD_ST = [
    { n: ['gray', '今は、キャンペーンを変えるたびに IT 部門へのチケットとリリースが必要です。バイヤーは、こうしたルールを自分たちで編集したいと考えています。'] },
    { ev: true, n: ['red', '<code>eval(rule_text)</code> は、フォームに打ち込まれた<b>どんな Python</b> でも実行します。ファイルを読んだりデータを消したりするコードもです。選択肢になりません。'] },
    { gr: true, n: ['blue', 'この言語が言えるのは文法が許すことだけです：3 つの項目、数との比較、<code>and</code>、そして割引。'] },
    { gr: true, tree: true, n: ['purple', 'ルール 1 は木に解析されます。2 つの条件の <code>and</code> に、割引が付いた形です。'] },
    { gr: true, err: true, n: ['red', '検査器は許された項目を知っているので、打ち間違いはセール中ではなく<b>ルールの保存時</b>に見つかります。'] },
    { tree: true, carts: 3, n: ['green', 'コンパイルされたルールはふつうの Python 関数です。カート A は 10%（' + yen(RD_OUT[0].off) + '）、カート B は 5%（' + yen(RD_OUT[1].off) + '）、カート C は割引なしです。'] },
    { tree: true, carts: 4, hotD: true, n: ['amber', 'カート D は<b>両方</b>のルールに一致します。言語には方針が必要で、クライアントは「割引の大きいほうが勝つ」を選びました：10%、 ' + yen(RD_OUT[3].off) + '.'] },
    { carts: 4, gr: true, n: ['blue', 'ルールを変えるたびに CI でこの<b>ゴールデンカート</b>を実行し、ルールセットはバージョン管理します。悪い変更は目に見え、簡単に戻せます。'] },
    { carts: 4, gr: true, moral: true, n: ['green', 'ループも関数呼び出しもありません。どのルールもすぐ終わり、書いた本人に説明できます。'] }
  ];
  var rdDraw = function (a, k) {
    var s = RD_ST[k], P = 'tcompilers-rd-';
    var on = [P + 'ed', P + 'n'];
    if (s.ev) on.push(P + 'eval');
    if (s.gr) on.push(P + 'gr');
    if (s.tree) on.push(rdN, P + 'pct');
    if (s.err) on.push(P + 'err');
    if (s.carts) on.push(P + 'ch', rdCart.slice(0, s.carts));
    if (s.moral) on.push(P + 'moral');
    paint(a, RD_ALL, on);
    wires(a, rdE, s.tree ? rdE : []);
    rdCart.forEach(function (id, i) { a.rm(id, 'tcompilers-on'); if (s.hotD && i === 3) a.add(id, 'tcompilers-on'); });
    tone(a, P + 'n', s.n[0]); a.text(P + 'nt', s.n[1]);
  };
  S.push({
    level: 'pro', id: 'rule-dsl', title: 'クライアント案件：割引ルール言語', pillar: 'クライアント案件', file: 'rules.py',
    tag: 'スーパーのチェーンが、スタッフに割引ルールを書かせたいと考えています。<code>eval</code> ではなく<b>小さな言語</b>を作ります。小さな文法、親切なエラーを出す検査器、関数にコンパイルされるルール、そしてゴールデンテストです。',
    code: [
      'import difflib, operator',
      '',
      'FIELDS = {"total", "items", "member"}   # the only names a rule may use',
      'OPS = {">=": operator.ge, "<": operator.lt, "==": operator.eq}',
      '',
      'def check_names(tree):',
      '    for field, *_ in tree["tests"]:',
      '        if field not in FIELDS:',
      '            near = difflib.get_close_matches(field, FIELDS, n=1)',
      '            raise RuleError(f"unknown field {field!r}", near)',
      '',
      'def compile_rule(tree):',
      '    tests = [(f, OPS[op] if op else None, v)',
      '             for f, op, v in tree["tests"]]',
      '    def matches(cart):',
      '        return all(cart[f] if op is None else op(cart[f], v)',
      '                   for f, op, v in tests)',
      '    return matches, tree["pct"]',
      '',
      'def best_discount(cart, rules):',
      '    pcts = [pct for matches, pct in rules if matches(cart)]',
      '    return cart["total"] * max(pcts, default=0) // 100',
      '',
      '# never: eval(rule_text) -- it runs any Python a user types'
    ].join('\n'),
    html: svg(rdEdges.map(function (e, i) {
      var f = rdAt[e[0]], t = rdAt[e[1]];
      return wire(rdE[i], 'M ' + f[2] + ' ' + (f[3] + 23) + ' L ' + t[2] + ' ' + (t[3] - 23), { cls: 'tcompilers-edge', marker: 'none' });
    }).join('')) +
      I('tcompilers-rd-ed', 20, 16, '<div class="hd">キャンペーンルール · Hoshizora Mart</div>' + RD_TEXT.map(function (t, i) { return '<div class="tcompilers-line"><i>' + (i + 1) + '</i>' + esc(t) + '</div>'; }).join(''), { w: 470, cls: 'tcompilers-box gray hidden' }) +
      I('tcompilers-rd-eval', 510, 16, '<div class="hd">近道：eval()</div>利用者が <code>__import__("os")…</code> と打てば、サーバーがそれを実行してしまいます。', { w: 270, cls: 'tcompilers-box red hidden' }) +
      I('tcompilers-rd-gr', 510, 16, '<div class="hd">文法のすべて</div><pre class="tcompilers-pre">rule  := "when" test ("and" test)*\n         ":" "discount" NUMBER "%"\ntest  := FIELD (OP NUMBER)?\nFIELD := total | items | member</pre>', { w: 270, cls: 'tcompilers-box blue hidden' }) +
      rdNodes.map(function (n, i) {
        var hw = n[5] ? 35 : 23;
        return I(rdN[i], n[2] - hw, n[3] - 23, n[1], { cls: 'tcompilers-node ' + (n[5] ? 'tcompilers-wide ' : '') + n[4] + ' hidden' });
      }).join('') +
      I('tcompilers-rd-pct', 290, 132, '→ discount 10%', { cls: 'tcompilers-val hidden' }) +
      I('tcompilers-rd-err', 20, 330, '<b>ルール 1：</b>未知の項目 <code>totl</code>。<code>total</code> のことですか？', { w: 470, cls: 'tcompilers-note red hidden' }) +
      I('tcompilers-rd-ch', 470, 150, '<span class="tcompilers-cap">ゴールデンカート：合計 · 会員？ · 点数</span>', { w: 310, cls: 'hidden' }) +
      RD_CARTS.map(function (c, i) {
        var o = RD_OUT[i];
        return I(rdCart[i], 470, 172 + i * 36, '<i>' + c[0] + '</i>' + yen(c[1]) + ' · ' + (c[2] ? 'はい' : 'いいえ') + ' · ' + c[3] + ' → <em>' + (o.pct ? o.pct + '% = ' + yen(o.off) : '0') + '</em>', { w: 310, h: 30, cls: 'tcompilers-ins ' + (o.pct ? 'green' : 'gray') + ' hidden' });
      }).join('') +
      I('tcompilers-rd-n', 20, 330, '<span id="tcompilers-rd-nt">–</span>', { w: 470, cls: 'tcompilers-note hidden', style: 'min-height:56px' }) +
      moral('tcompilers-rd-moral', '小さな言語は、許したことしか言えない'),
    steps: [
      { line: [2], say: 'スーパーのチェーン <b>Hoshizora Mart</b> は、ソフトウェアのリリースを待たずに、バイヤーがキャンペーンの割引を変えられるようにしたいと考えています。', run: function (a) { rdDraw(a, 0); }, wait: 3400 },
      { line: [23], say: 'つい選びたくなる近道は、ルールを Python で書いて <code>eval</code> することです。それでは、すべての利用者にサーバーで任意のコードを動かす手段を渡してしまいます。', run: function (a) { rdDraw(a, 1); }, wait: 3800 },
      { line: [2, 3], say: '代わりに<b>小さな言語</b>を設計します。文法はカード 1 枚に収まり、許していないことは何も表せません。', run: function (a) { rdDraw(a, 2); }, wait: 3600 },
      { line: [5, 6], say: 'フロントエンドはこれまでと同じで、字句解析、次に構文解析です。各ルールは木になり、ここでは 2 つの条件の <code>and</code> です。', run: function (a) { rdDraw(a, 3); }, wait: 3400 },
      { line: [5, 6, 7, 8, 9], say: '検査器は未知の名前を拒否し、<code>difflib</code> で最も近い正しい名前を提案します。スタッフはその場で直せます。', run: function (a) { rdDraw(a, 4); }, wait: 3600 },
      { line: [11, 12, 13, 14, 15, 16, 17, 19, 20, 21], say: '各木を一度だけ小さな関数にコンパイルし、カートを通します。レジの時点では構文解析は起きません。', run: function (a) { rdDraw(a, 5); }, wait: 3800 },
      { line: [19, 20, 21], say: '1 つのカートに 2 つのルールが一致することがあります。どちらが勝つかは<b>ビジネス上の決定</b>なので、文書化し、1 か所で一度だけコードにします。', run: function (a) { rdDraw(a, 6); }, wait: 3800 },
      { line: [19, 20, 21], say: 'ルールをコードと同じように扱います。通るべきテスト、バージョン、そして誰が何を変えたかの記録です。', run: function (a) { rdDraw(a, 7); }, wait: 3400 },
      { line: [2, 3, 23], say: 'プログラマーでない人が書く言語では、強力さより、小さく安全で説明できることが勝ります。', run: function (a) { rdDraw(a, 8); }, wait: 3000 }
    ]
  });

  /* ======================= 11. Japanese input in source text ======================= */
  var FW_SRC = 'total\u3000>\uFF1D \uFF15\uFF10\uFF10\uFF10';
  var FW_NORM = FW_SRC.normalize('NFKC');
  var fwWidth = function (ch) { var c = ch.codePointAt(0); return c === 0x3000 || (c >= 0xFF01 && c <= 0xFF60) ? 2 : 1; };
  var fwCol = function (i) { return FW_SRC.slice(0, i).split('').reduce(function (s, ch) { return s + fwWidth(ch); }, 0); };
  var FW_BAD = FW_SRC.split('').map(function (ch, i) { return fwWidth(ch) === 2 ? i : -1; }).filter(function (i) { return i >= 0; });
  var FW_KANA = '\uFF8E\uFF9F\uFF72\uFF9D\uFF84', FW_KANA_N = FW_KANA.normalize('NFKC');
  if (FW_SRC.length !== 13 || FW_NORM !== 'total >= 5000' || FW_BAD.join() !== '5,7,9,10,11,12' || fwCol(7) !== 8 ||
    FW_KANA_N !== 'ポイント' || FW_KANA.length !== 5 || FW_KANA_N.length !== 4 || '\u2460'.normalize('NFKC') !== '1' ||
    '\u3231'.normalize('NFKC') !== '(株)') throw new Error('fullwidth: data');
  var hex = function (ch) { return 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'); };
  var fwC = range(13).map(function (i) { return 'tcompilers-fw-c' + i; });
  var fwU = FW_BAD.map(function (i) { return 'tcompilers-fw-u' + i; });
  var FW_ALL = flat(['tcompilers-fw-hl', fwC, fwU, 'tcompilers-fw-err', 'tcompilers-fw-col', 'tcompilers-fw-nfkc', 'tcompilers-fw-pit', 'tcompilers-fw-map', 'tcompilers-fw-plan', 'tcompilers-fw-n', 'tcompilers-fw-moral']);
  var FW_ST = [
    { n: ['gray', '画面では問題なく見えます：<code>total &gt;= 5000</code>。ところが字句解析器は <b>bad char at col 5</b> と言い、バイヤーは困惑しています。'] },
    { u: true, n: ['amber', '6 文字が ASCII ではありません。全角の <b>５</b> は <b>U+FF15</b> で、<b>5</b>（U+0035）ではありません。字句解析器にとっては <b>5</b> と <b>S</b> くらい違う文字です。'] },
    { u: true, err: true, n: ['blue', '<b>案 A</b>：拒否は続けますが、何が起きたかと直し方を、スタッフにわかる言葉で伝えます。'] },
    { u: true, col: true, n: ['purple', '全角文字は、端末や等幅のエディタで<b>2 列</b>を使います。キャレットを置くには、文字数ではなく表示幅を数えます。'] },
    { norm: true, nfkc: true, n: ['green', '<b>案 B</b>：Unicode の <b>NFKC</b> 正規化は、全角の ASCII をふつうの ASCII に、U+3000 を空白に対応させます。これでルールは解析できます。'] },
    { norm: true, pit: true, n: ['red', 'NFKC はデータも書き換えます。半角カナ、丸数字、㈱ のような記号が変わるので、正規化するのは<b>コードだけ</b>にし、引用符の中のテキストには決してかけません。'] },
    { norm: true, map: true, n: ['purple', '正規化で長さが変わることがあります（㈱ → 3 文字）。新しい位置から元の位置への対応表を持ち、エラーが利用者の打った文字を指すようにします。'] },
    { norm: true, plan: true, n: ['blue', 'チームの決定：引用符の外のコードを正規化し、エディタにさりげないヒントを出し、IME で打ったルールをテストに加える。'] },
    { norm: true, plan: true, moral: true, n: ['green', '日本では、全角入力はふつうの入力です。初日から想定して設計しましょう。'] }
  ];
  var fwDraw = function (a, k) {
    var s = FW_ST[k], P = 'tcompilers-fw-';
    var on = [P + 'hl', fwC, P + 'n'];
    if (s.u) on.push(fwU);
    ['err', 'col', 'nfkc', 'pit', 'map', 'plan'].forEach(function (x) { if (s[x]) on.push(P + x); });
    if (s.moral) on.push(P + 'moral');
    paint(a, FW_ALL, on);
    var src = s.norm ? FW_NORM : FW_SRC;
    fwC.forEach(function (id, i) {
      a.text(id + 't', src[i] === ' ' ? '·' : src[i] === '\u3000' ? '□' : src[i]);
      tone(a, id, s.norm ? (FW_BAD.indexOf(i) >= 0 ? 'green' : null) : (s.u && FW_BAD.indexOf(i) >= 0 ? 'red' : null));
    });
    a.text(P + 'hl', s.norm ? 'NFKC 正規化の後' : 'バイヤーが打った内容（IME オン）');
    tone(a, P + 'n', s.n[0]); a.text(P + 'nt', s.n[1]);
  };
  S.push({
    level: 'pro', id: 'fullwidth-input', title: '日本語入力：全角文字', pillar: '日本市場', file: 'normalize.py',
    tag: '日本語 IME がオンのままだと、利用者は ASCII に見えて実は違う<b>全角</b>の数字、記号、空白を打ちます。字句解析器は、問題をはっきり説明するか、データには触れずにコードを安全に<b>正規化</b>しなければなりません。',
    code: [
      'import unicodedata',
      '',
      'def normalize_code(src):',
      '    out, in_str = [], False',
      '    for ch in src:',
      '        if ch == \'"\':',
      '            in_str = not in_str',
      '        out.append(ch if in_str else unicodedata.normalize("NFKC", ch))',
      '    return "".join(out)',
      '',
      'def width(ch):',
      '    return 2 if unicodedata.east_asian_width(ch) in "FW" else 1',
      '',
      'def caret(line, col):',
      '    pad = sum(width(c) for c in line[:col])',
      '    return line + "\\n" + " " * pad + "^"',
      '',
      'rule = "when total\\u3000>\\uff1d \\uff15\\uff10\\uff10\\uff10 and member: discount 10%"',
      'print(normalize_code(rule))',
      '# when total >= 5000 and member: discount 10%'
    ].join('\n'),
    html: svg() +
      I('tcompilers-fw-hl', 100, 18, '–', { cls: 'tcompilers-cap hidden' }) +
      fwC.map(function (id, i) {
        var ch = FW_SRC[i];
        return I(id, 100 + i * 46, 40, '<span id="' + id + 't">' + (ch === ' ' ? '·' : ch === '\u3000' ? '□' : ch) + '</span><small>' + i + '</small>', { cls: 'tcompilers-ch tcompilers-chw hidden' });
      }).join('') +
      FW_BAD.map(function (i) {
        return I('tcompilers-fw-u' + i, 100 + i * 46 - 6, 86, hex(FW_SRC[i]).replace('U+', 'U+<br>'), { w: 52, cls: 'tcompilers-cp hidden' });
      }).join('') +
      I('tcompilers-fw-err', 20, 134, '<div class="hd">利用者に見えるメッセージ</div>ルール 1、6 列目：<b>全角スペース</b>（U+3000）です。半角スペースを入力してください。５ のような全角数字も半角にする必要があります。', { w: 470, cls: 'tcompilers-box blue hidden' }) +
      I('tcompilers-fw-col', 510, 134, '<div class="hd">＝ はどこ？</div><div class="tcompilers-kv"><i>文字の位置</i><b>7</b></div><div class="tcompilers-kv"><i>表示上の列</i><b>' + fwCol(7) + '</b></div><small>t o t a l = 5, □ = 2, &gt; = 1</small>', { w: 270, cls: 'tcompilers-box purple hidden' }) +
      I('tcompilers-fw-nfkc', 20, 134, '<div class="hd">unicodedata.normalize("NFKC", …)</div><code>□</code> → 空白 · <code>＝</code> → <code>=</code> · <code>５０００</code> → <code>5000</code><br>結果：<code>' + FW_NORM + '</code>', { w: 470, cls: 'tcompilers-box green hidden' }) +
      I('tcompilers-fw-pit', 510, 134, '<div class="hd">NFKC はデータも変える</div><code>' + FW_KANA + '</code> → <code>' + FW_KANA_N + '</code><br><code>①</code> → <code>1</code> · <code>㈱</code> → <code>(株)</code>', { w: 270, cls: 'tcompilers-box red hidden' }) +
      I('tcompilers-fw-map', 510, 134, '<div class="hd">位置の対応表を持つ</div>新しい位置 → 元の位置。これで「6 列目」は、利用者が打った文字を指したままです。', { w: 270, cls: 'tcompilers-box purple hidden' }) +
      I('tcompilers-fw-plan', 510, 134, '<div class="hd">チームの決定</div>1. 引用符の外のコードに NFKC<br>2. エディタのヒント：「全角入力を修正しました」<br>3. IME で打ったルールをテストに', { w: 270, cls: 'tcompilers-box blue hidden' }) +
      I('tcompilers-fw-n', 20, 290, '<span id="tcompilers-fw-nt">–</span>', { w: 760, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-fw-moral', 'コードは正規化し、データは守り、利用者が打った文字を指す'),
    steps: [
      { line: [17], say: '大阪店のバイヤーが、日本語 IME をオンにしたままルールを打ちます。正しく見えますが、字句解析器が拒否します。', run: function (a) { fwDraw(a, 0); }, wait: 3600 },
      { line: [17], say: '<b>コードポイント</b>を見ましょう：全角スペース（U+3000）、全角の等号、全角数字です。見た目は同じでも、別の文字です。', run: function (a) { fwDraw(a, 1); }, wait: 3800 },
      { line: [13, 14, 15], say: '1 つ目の直し方は<b>より良いエラー</b>です。文字、その位置、直し方を平易な言葉で伝えます。', run: function (a) { fwDraw(a, 2); }, wait: 3400 },
      { line: [10, 11, 13, 14, 15], say: 'エラーの下のキャレットは<b>表示幅</b>を数えなければなりません。<code>east_asian_width</code> は、2 列を使う文字に F か W を返します。', run: function (a) { fwDraw(a, 3); }, wait: 3800 },
      { line: [2, 3, 4, 7, 8, 18, 19], say: 'もう 1 つの直し方は、字句解析の前に<b>正規化</b>することです。NFKC は、全角の ASCII のような互換文字をふつうの形に変えます。', run: function (a) { fwDraw(a, 4); }, wait: 3800 },
      { line: [5, 6, 7], say: 'ただし NFKC はコード専用ではありません。引用符の中の商品名にかければ、店のデータが変わります。だからループは引用符の中を飛ばします。', run: function (a) { fwDraw(a, 5); }, wait: 3800 },
      { line: [7, 8], say: '正規化で長さが変わっても、エラーは<b>元の</b>テキストを指さなければなりません。', run: function (a) { fwDraw(a, 6); }, wait: 3400 },
      { line: [2, 18], say: '最終的な設計は、人が実際に打つものを受け入れ、何が変わったかを伝え、テストで守られています。', run: function (a) { fwDraw(a, 7); }, wait: 3400 },
      { line: [0, 2, 10], say: '日本で使われるツールは、コンパイラからウェブのフォームまで、初日にこの問題に出会います。', run: function (a) { fwDraw(a, 8); }, wait: 3000 }
    ]
  });

  /* ======================= 12. Incident: rules got slow at peak ======================= */
  var PC_RULES = 40, PC_COMPILE = 0.25, PC_EVAL = 0.002, PC_RPS = 900, PC_CORES = 12;   /* ms per rule, ms per rule, requests/s */
  var PC_BEFORE = PC_RULES * (PC_COMPILE + PC_EVAL), PC_AFTER = PC_RULES * PC_EVAL;     /* ms per request */
  var PC_SHARE = PC_RULES * PC_COMPILE / PC_BEFORE;
  var PC_CB = PC_BEFORE * PC_RPS / 1000, PC_CA = PC_AFTER * PC_RPS / 1000;                /* busy cores */
  var r2 = function (x) { return Math.round(x * 100) / 100; };
  if (r2(PC_BEFORE) !== 10.08 || r2(PC_AFTER) !== 0.08 || (100 * PC_SHARE).toFixed(1) !== '99.2' || PC_CB.toFixed(1) !== '9.1' ||
    PC_CA.toFixed(3) !== '0.072') throw new Error('parse-cache: data');
  var PC_ALL = ['tcompilers-pc-al', 'tcompilers-pc-prof', 'tcompilers-pc-code', 'tcompilers-pc-math', 'tcompilers-pc-fix', 'tcompilers-pc-ver', 'tcompilers-pc-safe', 'tcompilers-pc-n', 'tcompilers-pc-moral'];
  var PC_ST = [
    { box: ['al'], n: ['red', '年末セール、20 時。レジが遅く、12 コアのサービスはほぼ満杯です。トラフィックは多いものの、負荷試験を超えてはいません。'] },
    { box: ['al', 'prof'], n: ['amber', 'プロファイラによると、各リクエストの <b>' + (100 * PC_SHARE).toFixed(1) + '%</b> がルールの字句解析、構文解析、検査、コンパイルです。評価はほとんどタダです。'] },
    { box: ['prof', 'code'], n: ['purple', '原因：ハンドラが<b>リクエストのたびに</b>ルールを組み立てています。テストのルール 5 個では問題ありませんでしたが、キャンペーンチームは今 40 個使っています。'] },
    { box: ['prof', 'math'], n: ['red', PC_RPS + ' リクエスト／秒 × ' + r2(PC_BEFORE) + ' ms = <b>' + PC_CB.toFixed(1) + ' コア</b>がふさがり、そのほとんどが同じコンパイルの繰り返しです。'] },
    { box: ['code', 'fix'], n: ['green', '修正：<b>ルールのバージョン</b>ごとに一度だけコンパイルし、結果を取っておきます。バージョンはルールのテキストのハッシュです。'] },
    { box: ['prof', 'math'], after: true, n: ['green', '修正後：1 リクエストあたり ' + r2(PC_AFTER) + ' ms、<b>' + PC_CA.toFixed(3) + ' コア</b>です。セールは続きます。'] },
    { box: ['fix', 'ver'], n: ['blue', '新しいルールを公開すると、<b>一度だけ</b>コンパイルして新しいリストに切り替えます。実行中のリクエストは古いリストのまま終わります。'] },
    { box: ['ver', 'safe'], n: ['amber', '新しいルールのコンパイルに失敗したら、古いバージョンが稼働し続け、作成者にエラーが届きます。ルールの数とサイズの上限で、コンパイルを安く保ちます。'] },
    { box: ['prof', 'safe'], after: true, moral: true, n: ['green', 'ポストモーテム：構文解析とコンパイルはビルド時の仕事です。リクエストのたびではなく、入力が変わったときに行います。'] }
  ];
  var pcDraw = function (a, k) {
    var s = PC_ST[k], P = 'tcompilers-pc-';
    paint(a, PC_ALL, [s.box.map(function (b) { return P + b; }), P + 'n', s.moral ? P + 'moral' : []]);
    var mx = PC_BEFORE;
    a.css(P + 'b0', 'width', (100 * (s.after ? 0 : PC_RULES * PC_COMPILE) / mx).toFixed(1) + '%');
    a.css(P + 'b1', 'width', Math.max(1, 100 * PC_RULES * PC_EVAL / mx).toFixed(1) + '%');
    a.text(P + 'v0', s.after ? '0 ms（キャッシュ）' : r2(PC_RULES * PC_COMPILE) + ' ms');
    a.text(P + 'mv', s.after ? PC_CA.toFixed(3) + ' / ' + PC_CORES + ' コア' : PC_CB.toFixed(1) + ' / ' + PC_CORES + ' コア');
    a.text(P + 'mr', s.after ? r2(PC_AFTER) + ' ms' : r2(PC_BEFORE) + ' ms');
    tone(a, P + 'math', s.after ? 'green' : 'red');
    tone(a, P + 'n', s.n[0]); a.text(P + 'nt', s.n[1]);
  };
  S.push({
    level: 'pro', id: 'parse-cache', title: '障害対応：ピーク時にルールが遅くなった', pillar: '障害対応', file: 'cache.py',
    tag: 'セール中にレジが遅くなります。プロファイルを見ると、サービスが<b>リクエストのたびに同じルールをコンパイルし直して</b>いました。修正は、バージョンごとに一度だけコンパイルし、安全に切り替え、新しい版が失敗したら古い版を残すことです。',
    code: [
      'import hashlib',
      '_cache = {}                     # rules hash -> compiled rules',
      '',
      'def compiled_rules(text):',
      '    key = hashlib.sha256(text.encode()).hexdigest()',
      '    if key not in _cache:',
      '        rules = [compile_rule(parse(line))',
      '                 for line in text.splitlines() if line.strip()]',
      '        _cache.clear()          # keep only the live version',
      '        _cache[key] = rules',
      '    return _cache[key]',
      '',
      '# BEFORE: every request re-built all 40 rules',
      '# def handle(cart):',
      '#     rules = [compile_rule(parse(l)) for l in load_rules()]',
      '',
      'def handle(cart):',
      '    rules = compiled_rules(current_rules_text())   # once per version',
      '    return best_discount(cart, rules)'
    ].join('\n'),
    html: svg() +
      I('tcompilers-pc-al', 20, 16, '<div class="hd">アラート · レジ</div>p95 レイテンシが通常よりはるかに高い<br>CPU：12 コア中 9 コアが稼働', { w: 300, cls: 'tcompilers-box red hidden' }) +
      I('tcompilers-pc-prof', 340, 16, '<div class="hd">1 リクエストのプロファイル（ルール 40 個）</div>' +
        '<div class="tcompilers-brow amber"><span class="tcompilers-bl">字句・構文解析、検査、コンパイル</span><span class="tcompilers-bar"><i id="tcompilers-pc-b0"></i></span><b id="tcompilers-pc-v0">–</b></div>' +
        '<div class="tcompilers-brow green"><span class="tcompilers-bl">評価</span><span class="tcompilers-bar"><i id="tcompilers-pc-b1"></i></span><b>' + r2(PC_RULES * PC_EVAL) + ' ms</b></div>', { w: 440, cls: 'tcompilers-box amber hidden' }) +
      I('tcompilers-pc-code', 20, 16, '<div class="hd">修正前のハンドラ</div><pre class="tcompilers-pre">def handle(cart):\n    rules = [compile_rule(parse(l))\n             for l in load_rules()]\n    return best_discount(cart, rules)</pre>', { w: 300, cls: 'tcompilers-box purple hidden' }) +
      I('tcompilers-pc-math', 20, 150, '<div class="hd">' + PC_RPS + ' リクエスト／秒のコスト</div><div class="tcompilers-kv"><i>1 リクエストあたり</i><b id="tcompilers-pc-mr">–</b></div><div class="tcompilers-kv"><i>CPU</i><b id="tcompilers-pc-mv">–</b></div>', { w: 300, cls: 'tcompilers-box red hidden' }) +
      I('tcompilers-pc-fix', 340, 150, '<div class="hd">修正</div>ルールのバージョン（テキストの sha256）ごとに一度だけコンパイルし、テキストが変わるまでコンパイル済みのリストを再利用します。', { w: 440, cls: 'tcompilers-box green hidden' }) +
      I('tcompilers-pc-ver', 20, 150, '<div class="hd">v42 → v43 の公開</div>v43 を一度だけコンパイル · 参照を 1 つ差し替え · 実行中のリクエストは v42 で終了', { w: 300, cls: 'tcompilers-box blue hidden' }) +
      I('tcompilers-pc-safe', 340, 150, '<div class="hd">安全柵</div>コンパイルエラー → v42 が稼働し続け、作成者に通知 · ルールは最大 200 個、各 500 文字まで', { w: 440, cls: 'tcompilers-box amber hidden' }) +
      I('tcompilers-pc-n', 20, 290, '<span id="tcompilers-pc-nt">–</span>', { w: 760, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-pc-moral', 'リクエストのたびではなく、入力が変わったときにコンパイルする'),
    steps: [
      { line: [16, 17], say: 'Hoshizora Mart の年末セール。当番のエンジニアは、レジのレイテンシが上がり、CPU がほぼ満杯なのに気づきます。', run: function (a) { pcDraw(a, 0); }, wait: 3400 },
      { line: [16, 17], say: '推測する前にプロファイルを取ります。リクエストのほぼすべてが、ルールの実行ではなく、ルールのテキストを関数に変えることに使われています。', run: function (a) { pcDraw(a, 1); }, wait: 3600 },
      { line: [12, 13, 14], say: 'ハンドラはカートごとに、フロントエンドとコンパイラを丸ごと呼んでいます。ルールが変わるのは 1 日に数回、リクエストは毎秒何百回も来ます。', run: function (a) { pcDraw(a, 2); }, wait: 3800 },
      { line: [12, 13, 14], say: '掛け算すると、サービスは約 ' + PC_CB.toFixed(1) + ' コアを、まったく同じ仕事のやり直しに使っています。', run: function (a) { pcDraw(a, 3); }, wait: 3400 },
      { line: [0, 1, 3, 4, 5, 6, 7, 8, 9, 10], say: 'コンパイル済みのルールを、テキストのハッシュをキーにしてキャッシュします。テキストが変わればキーも変わるので、古いルールが使われることはありません。', run: function (a) { pcDraw(a, 4); }, wait: 3800 },
      { line: [16, 17, 18], say: 'ホットフィックスとしてデプロイ：1 リクエストあたりのコンパイルのコストはゼロになり、CPU は通常に戻ります。', run: function (a) { pcDraw(a, 5); }, wait: 3400 },
      { line: [5, 6, 7, 8, 9], say: 'ルールの変更は、これで<b>公開</b>という手順になりました。一度だけコンパイルし、リストを一手で差し替えます。コンパイル済みのリストをその場で編集することはありません。', run: function (a) { pcDraw(a, 6); }, wait: 3800 },
      { line: [6, 7], say: 'コンパイルの手順そのものも守ります。壊れた、あるいは巨大なルールセットでレジを止めてはいけません。', run: function (a) { pcDraw(a, 7); }, wait: 3400 },
      { line: [3, 16, 17], say: '同じ教訓は、正規表現のキャッシュ、テンプレートエンジン、SQL のプリペアドステートメントにも現れます。', run: function (a) { pcDraw(a, 8); }, wait: 3000 }
    ]
  });

  /* ======================= 13. Error messages people can fix ======================= */
  var DG_SRC = ['when total >= 5000 and: discount 10%', 'when itms >= 3: discount 5%', 'when member discount 3%'];
  var DG_AT = [DG_SRC[0].indexOf(':'), DG_SRC[1].indexOf('itms'), DG_SRC[2].indexOf('discount')];
  var DG_MSG = [
    ['E102', '「and」の後に条件がありません（見つかったのは「:」）', 'member や items >= 2 のような条件を加えてください'],
    ['E201', '未知の項目「itms」', '「items」のことですか？'],
    ['E103', '「discount」の前に「:」が必要です', '最後の条件の後にコロンを置いてください']
  ];
  var DG_TICKETS = [46, 9];
  if (DG_AT.join() !== '22,5,12' || DG_TICKETS[0] <= DG_TICKETS[1]) throw new Error('diagnostics: data');
  var dgRow = range(3).map(function (i) { return 'tcompilers-dg-r' + i; });
  var dgD = range(3).map(function (i) { return 'tcompilers-dg-d' + i; });
  var DG_ALL = flat(['tcompilers-dg-tk', 'tcompilers-dg-an', 'tcompilers-dg-fl', dgRow, dgD, 'tcompilers-dg-ja', 'tcompilers-dg-res', 'tcompilers-dg-n', 'tcompilers-dg-moral']);
  var DG_ST = [
    { tk: true, d: 0, n: ['red', 'どんな問題にも同じメッセージで、場所もわかりません。チケット 1 件ごとに、開発者とバイヤーが 30 分ずつ使っています。'] },
    { an: true, d: 0, n: ['blue', '役に立つ診断メッセージは 4 つの問いに答えます：<b>どこで</b>、何を期待して何が<b>見つかったか</b>、<b>どう直すか</b>、そして検索できる安定した<b>コード</b>です。'] },
    { an: true, d: 1, hot: 0, n: ['red', '1 行目：<code>and</code> の後、構文解析器は条件を期待していましたが <code>:</code> を見つけました。メッセージはそれを行と列付きでそのまま伝えます。'] },
    { an: true, d: 1, hot: 1, rec: true, n: ['amber', '<b>エラー回復</b>：エラーを記録し、次のルールの境目（行末）まで飛ばして解析を続けます。1 回の実行で、多くのエラーがわかります。'] },
    { an: true, d: 2, hot: 1, n: ['purple', '2 行目は解析できますが、検査器が未知の項目を見つけ、最も近い正しい名前を提案します。'] },
    { an: true, d: 3, hot: 2, n: ['red', '3 行目：コロンがありません。構文解析器は何を期待していたかを知っているので、それを伝えられます。'] },
    { d: 3, all: true, n: ['green', '3 つの問題が<b>1 回</b>の実行でわかります。バイヤーは、保存のたびに 1 つずつではなく、すべてを一度に直せます。'] },
    { d: 1, ja: true, n: ['blue', 'スタッフは日本語で仕事をしています。メッセージはコードをキーにしたカタログにあり、E102 には英語と日本語のテキストがあって、コードはどちらでも同じです。'] },
    { d: 3, res: true, n: ['green', 'クライアントでの結果の例：ルールエラーのチケットは月 ' + DG_TICKETS[0] + ' 件から ' + DG_TICKETS[1] + ' 件になりました。'] },
    { d: 3, res: true, moral: true, n: ['green', 'エラーメッセージは製品の一部です。良いメッセージは、サポートのチケットをセルフサービスに変えます。'] }
  ];
  var dgDraw = function (a, k) {
    var s = DG_ST[k], P = 'tcompilers-dg-';
    var on = [P + 'fl', dgRow, dgD.slice(0, s.d), P + 'n'];
    if (s.tk) on.push(P + 'tk');
    if (s.an) on.push(P + 'an');
    if (s.ja) on.push(P + 'ja');
    if (s.res) on.push(P + 'res');
    if (s.moral) on.push(P + 'moral');
    paint(a, DG_ALL, on);
    dgRow.forEach(function (id, i) {
      a.rm(id, 'tcompilers-on'); if (s.hot === i) a.add(id, 'tcompilers-on');
      tone(a, id, s.d > i || s.all ? 'red' : 'gray');
    });
    tone(a, P + 'n', s.n[0]); a.text(P + 'nt', s.n[1]);
  };
  var dgLine = function (t, at, len) { return esc(t.slice(0, at)) + '<u>' + esc(t.slice(at, at + len)) + '</u>' + esc(t.slice(at + len)); };
  S.push({
    level: 'pro', id: 'diagnostics', title: '人が直せるエラーメッセージ', pillar: '使いやすさ', file: 'diagnose.py',
    tag: '利用者は言語をそのエラーで判断します。良い<b>診断メッセージ</b>は、場所、期待していたもの、直し方、安定したコードを示します。<b>エラー回復</b>ですべての問題を 1 回の実行で報告し、メッセージカタログで日本語と英語に対応します。',
    code: [
      'class Diagnostic:',
      '    def __init__(self, code, line, col, msg, hint=None):',
      '        self.code, self.line, self.col = code, line, col',
      '        self.msg, self.hint = msg, hint',
      '',
      '    def render(self, lines, lang="en"):',
      '        text = CATALOG[lang][self.code].format(**self.msg)',
      '        out = [f"rules.txt:{self.line}:{self.col + 1}: {self.code} {text}",',
      '               "  " + lines[self.line - 1],',
      '               "  " + " " * self.col + "^"]',
      '        if self.hint:',
      '            out.append("  hint: " + self.hint)',
      '        return "\\n".join(out)',
      '',
      'def check_all(src):',
      '    errors = []',
      '    for n, line in enumerate(src.splitlines(), 1):',
      '        try:',
      '            check_names(parse_rule(line, n))',
      '        except RuleError as e:      # recover: note it, go on',
      '            errors.append(e.diagnostic)',
      '    return errors'
    ].join('\n'),
    html: svg() +
      I('tcompilers-dg-tk', 20, 16, '<div class="hd">サポートチケット #318</div>「ツールは <b>Error: unexpected token</b> としか言いません。どのルールですか？」', { w: 400, cls: 'tcompilers-box red hidden' }) +
      I('tcompilers-dg-an', 440, 16, '<div class="hd">良い診断メッセージ</div>どこで · 何が · どう直す · コード', { w: 340, cls: 'tcompilers-box blue hidden' }) +
      I('tcompilers-dg-ja', 440, 16, '<div class="hd">同じコード、英語のテキスト</div><code>rules.txt:1:23 E102</code> expected a condition after "and"', { w: 340, cls: 'tcompilers-box blue hidden' }) +
      I('tcompilers-dg-res', 440, 16, '<div class="hd">ルールエラーのチケット（月あたり）</div><span class="tcompilers-big">' + DG_TICKETS[0] + ' → ' + DG_TICKETS[1] + '</span> <small>（例）</small>', { w: 340, cls: 'tcompilers-box green hidden' }) +
      I('tcompilers-dg-fl', 20, 100, 'rules.txt', { cls: 'tcompilers-cap hidden' }) +
      DG_SRC.map(function (t, i) {
        var len = [1, 4, 8][i];
        return I(dgRow[i], 20, 120 + i * 34, '<i>' + (i + 1) + '</i>' + dgLine(t, DG_AT[i], len), { w: 400, h: 28, cls: 'tcompilers-ins gray hidden' });
      }).join('') +
      DG_MSG.map(function (m, i) {
        return I(dgD[i], 440, 94 + i * 68, '<code>rules.txt:' + (i + 1) + ':' + (DG_AT[i] + 1) + ' ' + m[0] + '</code><br>' + m[1] + '<br><small>ヒント： ' + m[2] + '</small>', { w: 340, cls: 'tcompilers-box red tcompilers-diag hidden' });
      }).join('') +
      I('tcompilers-dg-n', 20, 300, '<span id="tcompilers-dg-nt">–</span>', { w: 400, cls: 'tcompilers-note hidden' }) +
      moral('tcompilers-dg-moral', 'どこで、何が、どう直すか、そしてすべてのエラーを 1 回で'),
    steps: [
      { line: [14], say: 'サポートのチケットが届き続けます：「Error: unexpected token」。どのルール？どの単語？見つけられないものは、バイヤーには直せません。', run: function (a) { dgDraw(a, 0); }, wait: 3600 },
      { line: [0, 1, 2, 3], say: 'まずメッセージを設計します。<code>Diagnostic</code> オブジェクトは、コード、行、列、メッセージ、そして任意のヒントを持ちます。', run: function (a) { dgDraw(a, 1); }, wait: 3600 },
      { line: [5, 6, 7, 8, 9], say: '1 行目には正確なメッセージが出ます。構文解析器が何を<b>期待</b>し、何を<b>見つけた</b>か、どこで、どう直すかです。', run: function (a) { dgDraw(a, 2); }, wait: 3600 },
      { line: [16, 17, 18, 19, 20], say: '検査器は止まらずにエラーを捕まえ、記録して、次のルールへ<b>進みます</b>。', run: function (a) { dgDraw(a, 3); }, wait: 3600 },
      { line: [10, 11], say: '2 行目は文法としては正しく、項目名に打ち間違いがあります。ヒントが利用者の代わりに考えてくれます。', run: function (a) { dgDraw(a, 4); }, wait: 3400 },
      { line: [7, 8, 9], say: '3 行目はコロンが抜けています。診断メッセージは、足りない部品とそれを置く場所を示します。', run: function (a) { dgDraw(a, 5); }, wait: 3400 },
      { line: [14, 15, 21], say: 'エラー 3 つ、保存は 1 回。回復のおかげで、いらいらする繰り返しが 1 回の修正で済みます。', run: function (a) { dgDraw(a, 6); }, wait: 3400 },
      { line: [5, 6], say: 'テキストは言語ごとの<b>カタログ</b>から来ます。コード（E102）は決して変わらないので、サポートも利用者も、どちらの言語でも検索できます。', run: function (a) { dgDraw(a, 7); }, wait: 3800 },
      { line: [7, 8, 9, 10, 11], say: 'わかりやすい診断メッセージは、クライアントにすぐ効果をもたらしました。チケットが減り、キャンペーンの変更が速くなりました。', run: function (a) { dgDraw(a, 8); }, wait: 3400 },
      { line: [0, 14], say: 'コンパイラは速さと同じくらい、エラーメッセージで評価されます。', run: function (a) { dgDraw(a, 9); }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rule-dsl': {
      facts: [['DSL', 'ドメイン固有言語：1 つの仕事のための小さな言語'], ['サンドボックス', '信頼できない入力を、許していないものに届かないように実行すること'],
        ['ゴールデンテスト', '正しい出力がわかっている固定の入力で、変更のたびに確認する'], ['競合の方針', '複数のルールが一致したとき、どの結果が勝つかの決まり']],
      pitfalls: ['「フィルタ」を付けたとしても、利用者のテキストに <code>eval</code> や <code>exec</code> を使う。安全にするのは非常に難しいです。',
        'DSL を本格的なプログラミング言語（ループ、関数）に育て、作者以外の誰もルールを読めなくなる。',
        '競合の方針を暗黙のままにし、結果がルールの保存順で決まってしまう。'],
      uses: ['価格や割引のルール、機能フラグ、アラートの条件、検索フィルタ、アクセスポリシー。', '業務アプリの、表計算のような数式フィールド。',
        'クラウドツールのポリシー言語も同じ型です。小さな文法、強い検査器、安全な評価。'],
      interview: [{ q: '利用者に Python でルールを書かせて eval すればよいのでは？', a: 'eval は任意のコードをサーバーの権限で実行します。小さな DSL なら許された操作しか表せず、使う前に検査でき、エラーをプログラマーでない人にも説明できます。' },
        { q: 'ルール言語はどうテストしますか？', a: '字句解析器、構文解析器、検査器の単体テストに加え、割引額がわかっているゴールデンカートをルールの変更ごとに実行し、「割引が合計を超えることはない」のような性質テストも行います。' }]
    },
    'fullwidth-input': {
      facts: [['全角形', '日本語 IME で入力される、幅の広い ASCII 文字（U+FF01〜U+FF5E）'], ['U+3000', '全角スペース（和字間隔）'],
        ['NFKC', '互換文字をふつうの形に対応させる Unicode の正規化'], ['East Asian Width（東アジアの文字幅）', 'Unicode の文字属性。F と W の文字は端末で 2 列を使う']],
      pitfalls: ['入力全体に NFKC をかけ、商品名や住所などのデータを黙って変えてしまう。',
        '文字数でキャレットを置き、日本語を含む行で違う場所を指してしまう。',
        '全角入力を、利用者が対処できない「invalid character」だけのメッセージで拒否する。'],
      uses: ['日本のフォーム：電話番号、郵便番号、金額は全角で入力されることがよくあります。', '検索：クエリとインデックスの両方を正規化すれば、５０００ で 5000 が見つかります。',
        'Python 自身も識別子を NFKC で正規化します（PEP 3131）。変数名の全角英字は、同じ名前を意味します。'],
      interview: [{ q: 'NFKC は「ＡＢＣ１２３」をどうしますか？', a: '全角の互換文字をふつうの ASCII に対応させ、「ABC123」にします。' },
        { q: 'プログラムのすべての文字列に NFKC をかけないのはなぜ？', a: '意味のあるデータが変わるからです。半角カナは全角カナに合成され、① は 1 に、㈱ は (株) になります。コードや、それが意図した動きである項目にだけかけましょう。' }]
    },
    'parse-cache': {
      facts: [['ホットパス', 'リクエストのたびに実行されるコード'], ['キャッシュキー', 'キャッシュした結果を識別するもの。ここではルールのテキストのハッシュ'],
        ['不変のスナップショット', 'その場で編集せず、丸ごと差し替えるコンパイル済みのルールのリスト'], ['プロファイリング', 'コードを変える前に、時間がどこに使われているかを測ること']],
      pitfalls: ['ルール数個でテストし、何百個も書くチームに出荷する。',
        '入力の一部を見落としたキー（たとえば内容ではなくファイル名）でキャッシュし、古いルールが動き続ける。',
        'リクエストが読んでいる最中に、稼働中のコンパイル済みリストをその場で編集する。'],
      uses: ['正規表現ライブラリはコンパイル済みのパターンをキャッシュします（Python の <code>re</code> は小さなキャッシュを持っています）。', 'テンプレートエンジンはテンプレートを一度だけコンパイルします。',
        'データベースはプリペアドステートメントの実行計画を再利用します。'],
      interview: [{ q: '負荷がかかるとサービスが遅くなる理由は、どう調べますか？', a: 'まず現実的な負荷でプロファイルを取り、時間がどこに使われているかを見つけ、いちばん大きいものを直します。ここでは、ホットパス上のルールのコンパイルが 99% でした。' },
        { q: 'リクエストの実行中に、コンパイル済みのキャッシュを安全に更新するには？', a: '新しいバージョンを完全に作ってから、参照を 1 つだけ差し替えます。読む側は古い版か新しい版のどちらかを見て、半分ずつ混ざることはなく、作成に失敗しても古い版が稼働し続けます。' }]
    },
    'diagnostics': {
      facts: [['診断メッセージ', '構造化されたエラーや警告：コード、場所、メッセージ、ヒント'], ['エラー回復', 'エラーの後も続けて、さらにエラーを見つけること'],
        ['パニックモード', '行末や ; のような安全な地点までトークンを飛ばして回復する方法'], ['メッセージカタログ', '言語ごとのテキストを、安定したコードで引けるようにしたもの']],
      pitfalls: ['連鎖するエラー：本物の間違いは 1 つなのに、構文解析器が偽物を 10 個報告する。はっきりした境目まで飛ばしてから続けましょう。',
        'エラーコードを翻訳したり、バージョン間で変えたりする。検索やサポートのスクリプトが壊れます。',
        '利用者ではなくコンパイラの作者向けに書かれたメッセージ（「unexpected TOKEN_COLON」）。'],
      uses: ['Rust、Elm、最近の Python などのコンパイラは、ヒントや提案に大きく力を入れています。', 'フォームの検証や設定ツールも、同じ「どこで・何が・どう直す」の型を使っています。',
        'エディタは Language Server Protocol を通じて、診断メッセージをリアルタイムに表示します。'],
      interview: [{ q: '良いコンパイラのエラーメッセージの条件は？', a: '正確な場所を示し、何を期待して何が見つかったかを言い、できれば直し方を提案し、利用者の言葉を使い、安定したコードを持つことです。' },
        { q: '構文解析器が 1 回の実行で複数のエラーを報告するには？', a: 'エラーを捕まえて診断メッセージを記録し、次の行やセミコロンのような同期点まで入力を飛ばし、そこから解析を続けます。' }]
    }
  });
})();
