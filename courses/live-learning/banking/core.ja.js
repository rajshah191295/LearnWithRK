/* Banking track: Foundations lessons (level 'core').
 * How a bank makes money: the balance sheet, net interest margin, fees and the profit chain, accounts and ledgers.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate.
 * People, companies and figures are fictional examples. General education, not financial advice.
 * CSS: core.css (shared kit classes bnk-, this level's ids and classes bnc-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="bnk-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral bnk-moral hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="bnk-jp">' + j + '</span> <span class="bnk-ro">' + r + '</span>' + (e ? ' <span class="bnk-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('banking ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. A bank's balance sheet ======================= */
  var bs = notes('bank-balance-sheet', [
    ['h1', '# 銀行の貸借対照表'],
    ['as', '資産:銀行が保有するもの、または受け取る権利があるもの'],
    ['li', '負債:銀行が他者に負っているもの'],
    ['eq', '純資産:株主自身のお金、クッション'],
    ['rule', '資産 = 負債 + 純資産'],
    ['b1', ''],
    ['h2', '# かえで銀行(架空)· ¥十億'],
    ['fund', '調達:預金 800 · 借入 120 · 純資産 80'],
    ['uses', '運用:貸出金 650 · 有価証券 250 · 現金 100'],
    ['b2', ''],
    ['h3', '# 最初に見る2つの比率'],
    ['er', '自己資本比率 = 純資産 ÷ 資産 = 8%'],
    ['ldr', '預貸率 = 貸出金 ÷ 預金 = 81%'],
    ['b3', ''],
    ['h4', '# なぜ重要か'],
    ['w1', 'あなたの預金は銀行の負債'],
    ['w2', '短期の預金で長期の貸出を賄う'],
    ['w3', '純資産が薄い:損失がすぐ響く']
  ]);
  /* [label, ¥ bn, tone, Japanese, reading] */
  var BS_A = [['現金・預け金', 100, 'gray', '現金・預け金', 'genkin · azukekin'], ['有価証券', 250, 'purple', '有価証券', 'yuuka shouken'],
    ['貸出金', 650, 'blue', '貸出金', 'kashidashikin']];
  var BS_L = [['預金', 800, 'green', '預金', 'yokin'], ['その他の借入', 120, 'amber', '借用金など', 'shakuyoukin'],
    ['純資産', 80, 'red', '純資産', 'junshisan']];
  var BS_TA = sum(BS_A.map(function (r) { return r[1]; })), BS_TL = sum(BS_L.map(function (r) { return r[1]; }));
  var BS_ER = Math.round(100 * BS_L[2][1] / BS_TA);
  var BS_LDR = Math.round(100 * BS_A[2][1] / BS_L[0][1]);
  var BS_LEV = BS_TA / BS_L[2][1];
  var BS_LP = Math.round(100 * BS_L[2][1] / BS_A[2][1]);
  if (BS_TA !== 1000 || BS_TL !== BS_TA || BS_ER !== 8 || BS_LDR !== 81 || BS_LEV !== 12.5 || BS_LP !== 12) throw new Error('bank-balance-sheet: data');
  /* geometry: two stacked columns, 0.3 px per ¥ bn */
  var BS_PX = 0.3, BS_Y0 = 96, BS_XA = 40, BS_XL = 270, BS_W = 210;
  var bsStack = function (rows, x, p) {
    var y = BS_Y0;
    return rows.map(function (r, k) {
      var h = Math.round(r[1] * BS_PX), html = I(p + k, x, y, '<span>' + r[0] + '</span><b>' + r[1] + '</b>', { w: BS_W, h: h, cls: 'bnk-blk ' + r[2] + ' hidden' });
      y += h;
      return html;
    }).join('');
  };
  var BS_AB = ids('bnc-bs-ab', 3), BS_LB = ids('bnc-bs-lb', 3);
  var BS_ALL = BS_AB.concat(BS_LB, ['bnc-bs-ha', 'bnc-bs-hl', 'bnc-bs-sv', 'bnc-bs-bw', 'bnc-bs-side', 'bnc-bs-tot', 'bnc-bs-loss',
    'bnc-bs-mat', 'bnc-bs-moral']);
  var BS_COLS = 'bnc-bs-ha bnc-bs-hl bnc-bs-side';
  var bsSide = function (a, html) { a.text('bnc-bs-side', html); };
  var bsJp = function (a, on) {
    BS_A.forEach(function (r, k) { a.text('bnc-bs-ab' + k, '<span>' + (on ? r[3] : r[0]) + '</span><b>' + r[1] + '</b>'); });
    BS_L.forEach(function (r, k) { a.text('bnc-bs-lb' + k, '<span>' + (on ? r[3] : r[0]) + '</span><b>' + r[1] + '</b>'); });
  };
  S.push({
    level: 'core', id: 'bank-balance-sheet', title: '銀行の貸借対照表', pillar: 'ビジネス', file: 'balance-sheet.md',
    tag: '預金は銀行が<b>負っている</b>もの、貸出金は銀行が<b>保有している</b>ものです。純資産はその間の薄いクッションです。',
    code: bs.code,
    html:
      I('bnc-bs-ha', BS_XA, 58, '資産 · 保有するもの', { w: BS_W, cls: 'bnk-cap bnk-c hidden' }) +
      I('bnc-bs-hl', BS_XL, 58, '負債 + 純資産', { w: BS_W, cls: 'bnk-cap bnk-c hidden' }) +
      bsStack(BS_A, BS_XA, 'bnc-bs-ab') + bsStack(BS_L, BS_XL, 'bnc-bs-lb') +
      I('bnc-bs-sv', BS_XL, 12, '預金者がお金を預ける', { w: BS_W, cls: 'bnk-tag green hidden' }) +
      I('bnc-bs-bw', BS_XA, 12, '借り手が借りる', { w: BS_W, cls: 'bnk-tag blue hidden' }) +
      I('bnc-bs-tot', BS_XA, 408, f('資産 {0} = 負債 {1} + 純資産 {2}', BS_TA, BS_L[0][1] + BS_L[1][1], BS_L[2][1]), { w: 440, cls: 'bnk-tag purple hidden' }) +
      I('bnc-bs-loss', BS_XA, 330, f('貸出金で{0}({1}%)の損失が出ると、純資産がすべて消える', BS_L[2][1], BS_LP), { w: BS_W, h: 66, cls: 'bnk-alert hidden' }) +
      I('bnc-bs-mat', BS_XA, 408, '預金は明日にも流出 · 貸出は何年も続く', { w: 440, cls: 'bnk-tag amber hidden' }) +
      I('bnc-bs-side', 506, 40, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnc-bs-moral', 0, 400, 800, '銀行は預金者から短期で借り、借り手に長期で貸す'),
    steps: [
      { line: bs.at('h1', 'rule'), say: 'どの銀行も1枚の<b>貸借対照表</b>として読めます。左側は保有するもの、右側は負っているものと自己の資本です。', run: function (a) {
        bsJp(a, false);
        bsSide(a, hd('かえで銀行') + li('架空の<b>地方銀行</b>です。金額はすべて¥十億単位です。') +
          li('両側は常に等しくなります:<b>資産 = 負債 + 純資産</b>。'));
        paint(a, BS_ALL, BS_COLS);
      }, wait: 3600 },
      { line: bs.at('li', 'fund', 'w1'), say: f('預金者は{0}の<b>預金</b>を預けます。銀行にとってこれは<b>負債</b>、つまり求められたら返すべきお金です。', BS_L[0][1]), run: function (a) {
        bsJp(a, false);
        bsSide(a, hd('預金 · 負債') + li('口座残高は<b>あなたの資産</b>であり、あなたに対する<b>銀行の債務</b>です。') +
          li('ほとんどの預金はいつでも引き出せます。'));
        paint(a, BS_ALL, BS_COLS + ' bnc-bs-lb0 bnc-bs-sv');
        a.flash('bnc-bs-lb0');
      }, wait: 3800 },
      { line: bs.at('eq', 'fund'), say: f('さらに他の銀行や市場から{0}を借り、株主が{1}の<b>純資産</b>を出しています。', BS_L[1][1], BS_L[2][1]), run: function (a) {
        bsJp(a, false);
        bsSide(a, hd('その他の調達') + li('<b>借入</b>:他の銀行、債券投資家、中央銀行から。') +
          li('<b>純資産</b>:株主の出資金と、長年積み上げた内部留保。'));
        paint(a, BS_ALL, BS_COLS + ' bnc-bs-lb0 bnc-bs-lb1 bnc-bs-lb2');
        a.flash('bnc-bs-lb1 bnc-bs-lb2');
      }, wait: 3800 },
      { line: bs.at('as', 'uses'), say: f('お金のほとんどは<b>貸出金</b>({0})として住宅購入者や企業に出ていきます。貸出金は銀行の主要な<b>資産</b>です。', BS_A[2][1]), run: function (a) {
        bsJp(a, false);
        bsSide(a, hd('貸出金 · 資産') + li('貸出金は借り手が<b>銀行に負っている</b>お金なので、資産側に計上されます。') +
          li('貸出金は最も高い利息を生み、最も大きなリスクを伴います。'));
        paint(a, BS_ALL, BS_COLS + ' bnc-bs-lb0 bnc-bs-lb1 bnc-bs-lb2 bnc-bs-ab2 bnc-bs-bw');
        a.flash('bnc-bs-ab2');
      }, wait: 3800 },
      { line: bs.at('uses'), say: f('残りは<b>有価証券</b>({0}、主に債券)と<b>現金</b>({1})として持ち、預金の払い戻しに備えます。', BS_A[1][1], BS_A[0][1]), run: function (a) {
        bsJp(a, false);
        bsSide(a, hd('流動性バッファー') + li('<b>有価証券</b>:すぐに売却できる国債や社債。') +
          li('<b>現金・預け金</b>:ATMの紙幣と、中央銀行にある銀行の口座。'));
        paint(a, BS_ALL, BS_COLS + ' ' + BS_AB.concat(BS_LB).join(' '));
        a.flash('bnc-bs-ab0 bnc-bs-ab1');
      }, wait: 3800 },
      { line: bs.at('rule'), say: f('両側の合計はともに<b>{0}</b>です。偶然ではなく、調達した1円1円がどこかで使われているからです。', BS_TA), run: function (a) {
        bsJp(a, false);
        bsSide(a, hd('常にバランスする') + li('右側から入ったお金は、左側のどこかにあります。') +
          li('銀行の規模は通常、<b>総資産</b>で表されます。'));
        paint(a, BS_ALL, BS_COLS + ' ' + BS_AB.concat(BS_LB).join(' ') + ' bnc-bs-tot');
      }, wait: 3600 },
      { line: bs.at('h3', 'er', 'w3'), say: f('純資産は資産の<b>{0}%</b>しかなく、銀行のレバレッジは約{1}倍です。貸出金で{2}の損失が出れば、株主の持ち分は消えます。', BS_ER, BS_LEV, BS_L[2][1]), run: function (a) {
        bsJp(a, false);
        bsSide(a, hd(f('自己資本比率 {0}%', BS_ER)) + li(f('{0} ÷ {1} = {2}%', BS_L[2][1], BS_TA, BS_ER)) +
          li('純資産が薄いのは銀行では普通です。だからこそ規制当局は<b>最低自己資本</b>のルールを定めています。'));
        paint(a, BS_ALL, BS_COLS + ' ' + BS_AB.concat(BS_LB).join(' ') + ' bnc-bs-loss');
        a.flash('bnc-bs-lb2');
      }, wait: 4000 },
      { line: bs.at('ldr', 'w2'), say: f('貸出金は預金の<b>{0}%</b>です。預金は明日にも流出しうる一方、貸出は何年も続きます。これが<b>満期変換</b>です。', BS_LDR), run: function (a) {
        bsJp(a, false);
        bsSide(a, hd(f('預貸率 {0}%', BS_LDR)) + li(f('{0} ÷ {1} = {2}%', BS_A[2][1], BS_L[0][1], BS_LDR)) +
          li('短期の預金を長期の貸出に変えることは経済に役立ちますが、急な引き出しの殺到(<b>取り付け騒ぎ</b>)が危険です。'));
        paint(a, BS_ALL, BS_COLS + ' ' + BS_AB.concat(BS_LB).join(' ') + ' bnc-bs-mat');
      }, wait: 4000 },
      { line: bs.at('h2', 'fund', 'uses'), say: '日本の銀行の決算資料では、同じ項目が次の名前で出てきます。', run: function (a) {
        bsJp(a, true);
        bsSide(a, hd('日本語では') + li(jp('預金', 'yokin', 'deposits')) + li(jp('貸出金', 'kashidashikin', 'loans')) +
          li(jp('有価証券', 'yuuka shouken', 'securities')) + li(jp('純資産', 'junshisan', '純資産')));
        paint(a, BS_ALL, BS_COLS + ' ' + BS_AB.concat(BS_LB).join(' ') + ' bnc-bs-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Net interest income and NIM ======================= */
  /* [label, balance ¥ bn, rate before (bp), rate after a rise (bp), tone]; interest in tenths of ¥ bn = balance × bp ÷ 1000 */
  var NI_A = [['貸出金', 650, 200, 220, 'blue'], ['有価証券', 250, 80, 80, 'purple'], ['現金', 100, 10, 30, 'gray']];
  var NI_L = [['預金', 800, 20, 25, 'green'], ['借入', 120, 50, 75, 'amber']];
  var niInt = function (r, ph) { var v = r[1] * r[2 + ph]; if (v % 1000) throw new Error('net-interest-margin: not whole tenths'); return v / 1000; };
  var niTot = function (rows, ph) { return sum(rows.map(function (r) { return niInt(r, ph); })); };
  var t1 = function (v) { return (v / 10).toFixed(1); };
  var pct = function (bp) { return (bp / 100).toFixed(2); };
  var NI_EARN = [niTot(NI_A, 0), niTot(NI_A, 1)], NI_PAID = [niTot(NI_L, 0), niTot(NI_L, 1)];
  var NI_NII = [NI_EARN[0] - NI_PAID[0], NI_EARN[1] - NI_PAID[1]];
  var NI_BASE = sum(NI_A.map(function (r) { return r[1]; }));
  var nimOf = function (ph) { return (NI_NII[ph] / NI_BASE * 10).toFixed(2); };   /* tenths ÷ base × 100 ÷ 10 */
  if (NI_EARN[0] !== 151 || NI_PAID[0] !== 22 || NI_NII[0] !== 129 || NI_BASE !== 1000 || nimOf(0) !== '1.29' ||
    NI_EARN[1] !== 166 || NI_PAID[1] !== 29 || NI_NII[1] !== 137 || nimOf(1) !== '1.37') throw new Error('net-interest-margin: data');
  var ni = notes('net-interest-margin', [
    ['h1', '# 資金利益(NII)'],
    ['earn', '貸出金・債券・現金から得る利息'],
    ['pay', 'から、預金・借入に支払う利息を差し引く'],
    ['b1', ''],
    ['h2', '# かえで銀行 · ¥十億/年'],
    ['ie', f('受取:貸出金 {0} + 有価証券 {1} + 現金 {2} = {3}', t1(niInt(NI_A[0], 0)), t1(niInt(NI_A[1], 0)), t1(niInt(NI_A[2], 0)), t1(NI_EARN[0]))],
    ['ix', f('支払:預金 {0} + 借入 {1} = {2}', t1(niInt(NI_L[0], 0)), t1(niInt(NI_L[1], 0)), t1(NI_PAID[0]))],
    ['nii', f('資金利益 = {0} − {1} = {2}', t1(NI_EARN[0]), t1(NI_PAID[0]), t1(NI_NII[0]))],
    ['b2', ''],
    ['h3', '# 利鞘(NIM)'],
    ['nim', 'NIM = 資金利益 ÷ 利付資産'],
    ['nimv', f('{0} ÷ {1} = {2}%', t1(NI_NII[0]), num(NI_BASE), nimOf(0))],
    ['b3', ''],
    ['h4', '# 政策金利が0.25pt上がると'],
    ['r1', '貸出金利はすぐ改定、預金金利はゆっくり追随'],
    ['r2', f('資金利益 {0} · NIM {1}%(この例)', t1(NI_NII[1]), nimOf(1))],
    ['b4', ''],
    ['jp', '# 資金利益 shikin rieki · 純金利収入']
  ]);
  var NI_X = 170, NI_PX = 2;
  var NI_AR = ids('bnc-ni-ar', 3), NI_AL = ids('bnc-ni-al', 3), NI_LR = ids('bnc-ni-lr', 2), NI_LL = ids('bnc-ni-ll', 2);
  var NI_TOP = 'bnc-ni-sv bnc-ni-bk bnc-ni-bw';
  var NI_W = ['bnc-ni-w0', 'bnc-ni-w1'];
  var NI_ALL = NI_AR.concat(NI_AL, NI_LR, NI_LL, ['bnc-ni-sv', 'bnc-ni-bk', 'bnc-ni-bw', 'bnc-ni-ce', 'bnc-ni-cp', 'bnc-ni-nii', 'bnc-ni-k0',
    'bnc-ni-k1', 'bnc-ni-side', 'bnc-ni-moral']);
  /* set every bar and caption for phase ph (0 = today, 1 = after the rise) */
  var niPaint = function (a, ph) {
    NI_A.forEach(function (r, k) {
      a.text('bnc-ni-al' + k, f('{0} {1} × {2}%', r[0], r[1], pct(r[2 + ph])));
      a.css('bnc-ni-ar' + k, 'width', Math.max(36, niInt(r, ph) * NI_PX) + 'px');
      a.text('bnc-ni-ar' + k, '<span>' + t1(niInt(r, ph)) + '</span>');
    });
    NI_L.forEach(function (r, k) {
      a.text('bnc-ni-ll' + k, f('{0} {1} × {2}%', r[0], r[1], pct(r[2 + ph])));
      a.css('bnc-ni-lr' + k, 'width', Math.max(36, niInt(r, ph) * NI_PX) + 'px');
      a.text('bnc-ni-lr' + k, '<span>' + t1(niInt(r, ph)) + '</span>');
    });
    a.text('bnc-ni-ce', f('受取利息 · 合計 {0}', t1(NI_EARN[ph])));
    a.text('bnc-ni-cp', f('支払利息 · 合計 {0}', t1(NI_PAID[ph])));
    a.text('bnc-ni-nii', f('資金利益 = {0} − {1} = <b>{2}</b>', t1(NI_EARN[ph]), t1(NI_PAID[ph]), t1(NI_NII[ph])));
    a.text('bnc-ni-bw', '<b>借り手</b><small>' + f('{0}%を支払う', pct(NI_A[0][2 + ph])) + '</small>');
    a.text('bnc-ni-sv', '<b>預金者</b><small>' + f('{0}%を受け取る', pct(NI_L[0][2 + ph])) + '</small>');
  };
  var NI_EARNROWS = NI_AR.concat(NI_AL).join(' ') + ' bnc-ni-ce';
  var NI_PAIDROWS = NI_LR.concat(NI_LL).join(' ') + ' bnc-ni-cp';
  S.push({
    level: 'core', id: 'net-interest-margin', title: '資金利益と利鞘(NIM)', pillar: 'ビジネス', file: 'nim.md',
    tag: '銀行は預金に支払う利息より多くを貸出で稼ぎます。その差である<b>資金利益</b>が収益の大半です。',
    code: ni.code,
    html: svg(wire('bnc-ni-w0', 'M 152 38 L 178 38', {}) + wire('bnc-ni-w1', 'M 312 38 L 338 38', {})) +
      I('bnc-ni-sv', 20, 12, '', { w: 130, h: 54, cls: 'bnk-box green hidden' }) +
      I('bnc-ni-bk', 180, 12, '<b>かえで銀行</b><small>利鞘を得る</small>', { w: 130, h: 54, cls: 'bnk-box purple hidden' }) +
      I('bnc-ni-bw', 340, 12, '', { w: 130, h: 54, cls: 'bnk-box blue hidden' }) +
      I('bnc-ni-ce', 20, 80, '', { w: 460, cls: 'bnk-cap hidden' }) +
      NI_A.map(function (r, k) {
        return I('bnc-ni-al' + k, 0, 104 + k * 30, '', { w: 162, h: 26, cls: 'bnk-blab hidden' }) +
          I('bnc-ni-ar' + k, NI_X, 104 + k * 30, '', { w: 20, h: 26, cls: 'bnk-bar ' + r[4] + ' hidden' });
      }).join('') +
      I('bnc-ni-cp', 20, 198, '', { w: 460, cls: 'bnk-cap hidden' }) +
      NI_L.map(function (r, k) {
        return I('bnc-ni-ll' + k, 0, 222 + k * 30, '', { w: 162, h: 26, cls: 'bnk-blab hidden' }) +
          I('bnc-ni-lr' + k, NI_X, 222 + k * 30, '', { w: 20, h: 26, cls: 'bnk-bar ' + r[4] + ' hidden' });
      }).join('') +
      I('bnc-ni-nii', 20, 290, '', { w: 460, cls: 'bnk-tag purple hidden' }) +
      I('bnc-ni-k0', 20, 330, '<small>現在のNIM</small><b>' + nimOf(0) + '%</b>', { w: 200, cls: 'bnk-kpi purple hidden' }) +
      I('bnc-ni-k1', 240, 330, '<small>利上げ後のNIM</small><b>' + nimOf(1) + '%</b>', { w: 200, cls: 'bnk-kpi green hidden' }) +
      I('bnc-ni-side', 506, 40, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnc-ni-moral', 0, 404, 800, '銀行は利鞘で生きる:資産で稼ぎ、調達に支払う'),
    steps: [
      { line: ni.at('h1', 'earn', 'pay'), say: f('預金者は預金で<b>{0}%</b>を受け取り、借り手は貸出に<b>{1}%</b>を支払います。銀行はその差、<b>利鞘</b>を得ます。', pct(NI_L[0][2]), pct(NI_A[0][2])), run: function (a) {
        niPaint(a, 0);
        a.text('bnc-ni-side', hd('利鞘') + li('銀行は預金者から低い金利で借り、借り手に高い金利で貸します。') +
          li('貸借対照表のすべての1円に利息がつくため、小さな金利差でも積み重なります。'));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side');
        wires(a, NI_W, NI_W.join(' '));
        a.send('bnc-ni-sv', 'bnc-ni-bk', '¥');
        a.later(600, function () { a.send('bnc-ni-bk', 'bnc-ni-bw', '¥'); });
      }, wait: 3800 },
      { line: ni.at('earn', 'ie'), say: f('最大の稼ぎ手は貸出金です:{0} × {1}% = 年<b>{2}</b>(¥十億)。', NI_A[0][1], pct(NI_A[0][2]), t1(niInt(NI_A[0], 0))), run: function (a) {
        niPaint(a, 0);
        a.text('bnc-ni-side', hd('受取利息') + li('資産ごとに金利が異なり、残高 × 金利 = 利息です。') +
          li('貸出金は最もリスクが高いため、最も多く稼ぎます。'));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side bnc-ni-ce bnc-ni-al0 bnc-ni-ar0');
        wires(a, NI_W, NI_W.join(' '));
        a.flash('bnc-ni-ar0');
      }, wait: 3600 },
      { line: ni.at('ie'), say: f('債券や現金の稼ぎははるかに少なくなります。受取利息の合計:<b>{0}</b>。', t1(NI_EARN[0])), run: function (a) {
        niPaint(a, 0);
        a.text('bnc-ni-side', hd('低利回り資産') + li('<b>有価証券</b>:安全な国債の利回りは低めです。') +
          li('<b>現金</b>と中央銀行の口座はほぼ利息がつきませんが、銀行の流動性を保ちます。'));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side ' + NI_EARNROWS);
        wires(a, NI_W, NI_W.join(' '));
      }, wait: 3600 },
      { line: ni.at('pay', 'ix'), say: f('反対側では、預金と借入に合計<b>{0}</b>の利息を支払います。', t1(NI_PAID[0])), run: function (a) {
        niPaint(a, 0);
        a.text('bnc-ni-side', hd('支払利息') + li('普通預金の金利はごくわずかで、定期預金は少し高めです。') +
          li('市場からの借入は通常預金より高くつくため、大きな預金基盤は安い調達源です。'));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side ' + NI_EARNROWS + ' ' + NI_PAIDROWS);
        wires(a, NI_W, NI_W.join(' '));
        a.flash('bnc-ni-lr0 bnc-ni-lr1');
      }, wait: 3600 },
      { line: ni.at('nii'), say: f('受取から支払を引いたものが<b>資金利益</b>です:{0} − {1} = <b>{2}</b>。', t1(NI_EARN[0]), t1(NI_PAID[0]), t1(NI_NII[0])), run: function (a) {
        niPaint(a, 0);
        a.text('bnc-ni-side', hd('資金利益') + li('伝統的な銀行では、資金利益が収益の半分を大きく超えることも多いです。') +
          li('人件費・システム・店舗の費用をまかない、貸倒れ損失も吸収します。'));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side ' + NI_EARNROWS + ' ' + NI_PAIDROWS + ' bnc-ni-nii');
        wires(a, NI_W, NI_W.join(' '));
      }, wait: 3600 },
      { line: ni.at('h3', 'nim', 'nimv'), say: f('規模の違う銀行を比べるには、運用資産で割ります：<b>NIM</b> = {0} ÷ {1} = <b>{2}%</b>。', t1(NI_NII[0]), num(NI_BASE), nimOf(0)), run: function (a) {
        niPaint(a, 0);
        a.text('bnc-ni-side', hd('利ざや（NIM）') + li('NIMはバランスシート全体での利ざやです。') +
          li('目安：1%程度なら薄く、3%以上なら厚い利ざやです。日本の銀行は長年、薄い利ざやが続いてきました。'));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side ' + NI_EARNROWS + ' ' + NI_PAIDROWS + ' bnc-ni-nii bnc-ni-k0');
        wires(a, NI_W, NI_W.join(' '));
        a.flash('bnc-ni-k0');
      }, wait: 3800 },
      { line: ni.at('h4', 'r1'), say: f('政策金利が0.25ポイント上がりました。変動金利の貸出は<b>{0}%</b>に改定されますが、銀行は預金金利を<b>{1}%</b>までしか上げません。', pct(NI_A[0][3]), pct(NI_L[0][3])), run: function (a) {
        niPaint(a, 1);
        a.text('bnc-ni-side', hd('金利改定') + li('多くの貸出は基準金利に連動し、すぐに動きます。') +
          li('銀行は金利上昇の一部しか預金者に還元しません。還元する割合を<b>預金ベータ</b>と呼びます。') +
          li('固定金利の債券は、満期まで元の金利のままです。'));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side ' + NI_EARNROWS + ' ' + NI_PAIDROWS + ' bnc-ni-nii bnc-ni-k0');
        wires(a, NI_W, NI_W.join(' '));
        a.flash('bnc-ni-ar0 bnc-ni-lr0');
      }, wait: 4000 },
      { line: ni.at('r2'), say: f('受取利息は{0}、支払利息は{1}に増え、NIIは<b>{2}</b>、NIMは<b>{3}%</b>になります。金利上昇は、まずは銀行に有利に働くのが普通です。', t1(NI_EARN[1]), t1(NI_PAID[1]), t1(NI_NII[1]), nimOf(1)), run: function (a) {
        niPaint(a, 1);
        a.text('bnc-ni-side', hd('良いことばかりではない') + li('預金者は金利を比べて資金を移すことがあるため、預金金利はやがて追いつきます。') +
          li('低金利時に買った債券は、金利が上がると時価が下がります。') +
          li('返済額が増えて苦しくなる借り手も出てきます。'));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side ' + NI_EARNROWS + ' ' + NI_PAIDROWS + ' bnc-ni-nii bnc-ni-k0 bnc-ni-k1');
        wires(a, NI_W, NI_W.join(' '));
        a.flash('bnc-ni-k1');
      }, wait: 4200 },
      { line: ni.at('jp'), say: '日本の銀行の決算では、純金利収入を<b>資金利益</b>（shikin rieki）、貸出と預金の金利差を<b>預貸金利鞘</b>（yokashi rizaya）と呼びます。', run: function (a) {
        niPaint(a, 0);
        a.text('bnc-ni-side', hd('日本語では') + li(jp('資金利益', 'shikin rieki', 'net interest income')) +
          li(jp('預貸金利鞘', 'yokashi rizaya', 'loan-deposit spread')) + li(jp('利回り', 'rimawari', 'yield')));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side ' + NI_EARNROWS + ' ' + NI_PAIDROWS + ' bnc-ni-nii bnc-ni-moral');
        wires(a, NI_W, NI_W.join(' '));
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Fees and the profit chain ======================= */
  /* fee income in tenths of ¥ bn */
  var FP_FEE = [['口座・振込', 12, 'gray'], ['カード', 9, 'blue'], ['外国為替', 6, 'purple'], ['資産運用・保険販売', 14, 'green'],
    ['融資手数料', 5, 'amber']];
  var FP_NII = 129, FP_FEES = sum(FP_FEE.map(function (r) { return r[1]; }));
  var FP_REV = FP_NII + FP_FEES, FP_EXP = 110, FP_PPP = FP_REV - FP_EXP, FP_CC = 15, FP_PT = FP_PPP - FP_CC;
  var FP_CIR = Math.round(100 * FP_EXP / FP_REV);
  /* waterfall columns: [label, value, from, to, tone] (tenths) */
  var FP_COL = [['NII', FP_NII, 0, FP_NII, 'blue'], ['手数料', FP_FEES, FP_NII, FP_REV, 'green'], ['業務粗利益', FP_REV, 0, FP_REV, 'purple'],
    ['経費', FP_EXP, FP_PPP, FP_REV, 'amber'], ['与信関係費用', FP_CC, FP_PT, FP_PPP, 'red'], ['税引前利益', FP_PT, 0, FP_PT, 'green']];
  if (FP_FEES !== 46 || FP_REV !== 175 || FP_PPP !== 65 || FP_PT !== 50 || FP_CIR !== 63 || FP_NII !== NI_NII[0]) throw new Error('fees-and-profit: data');
  var fp = notes('fees-and-profit', [
    ['h1', '# 銀行のバリューチェーン'],
    ['vc', '預金を集める → 貸す・運用する → 決済を担う → リスクを管理する'],
    ['b1', ''],
    ['h2', '# 手数料収入（非金利収入）'],
    ['fee', f('かえで銀行：年間{0}（10億円）', t1(FP_FEES))],
    ['fees', '口座、カード、外為、資産運用・保険販売、融資手数料'],
    ['b2', ''],
    ['h3', '# 収益から利益へ'],
    ['rev', f('業務粗利益 = NII {0} + 手数料 {1} = {2}', t1(FP_NII), t1(FP_FEES), t1(FP_REV))],
    ['exp', f('− 経費 {0}（人件費・システム・店舗）', t1(FP_EXP))],
    ['ppp', f('= 与信費用控除前利益 {0}', t1(FP_PPP))],
    ['cc', f('− 与信関係費用 {0}（予想される貸倒損失）', t1(FP_CC))],
    ['pt', f('= 税引前利益 {0}', t1(FP_PT))],
    ['b3', ''],
    ['h4', '# OHR（経費率）'],
    ['cir', f('経費 ÷ 業務粗利益 = {0} ÷ {1} = {2}%', t1(FP_EXP), t1(FP_REV), FP_CIR)],
    ['b4', ''],
    ['jp', '# 役務取引等利益 · 経費 · 与信関係費用 · OHR']
  ]);
  var FP_VC = [['預金を集める', '個人・企業', 'green'], ['貸す・運用する', '貸出・債券', 'blue'], ['決済を担う', '振込・カード', 'purple'],
    ['リスク管理', '信用・流動性', 'amber']];
  var FP_BASE = 330, FP_SC = 1.2, FP_CX = 24, FP_CD = 78, FP_CW = 60;
  var FP_V = ids('bnc-fp-v', 4), FP_VW = ids('bnc-fp-vw', 3), FP_FL = ids('bnc-fp-fl', 5), FP_FB = ids('bnc-fp-fb', 5),
    FP_C = ids('bnc-fp-c', 6), FP_CL = ids('bnc-fp-cl', 6);
  var FP_ALL = FP_V.concat(FP_FL, FP_FB, FP_C, FP_CL, ['bnc-fp-fh', 'bnc-fp-axis', 'bnc-fp-side', 'bnc-fp-cir', 'bnc-fp-moral']);
  var FP_FEESET = FP_FL.concat(FP_FB).join(' ') + ' bnc-fp-fh';
  var fpCols = function (n) { return FP_C.slice(0, n).concat(FP_CL.slice(0, n)).join(' ') + ' bnc-fp-axis'; };
  S.push({
    level: 'core', id: 'fees-and-profit', title: '手数料と利益の流れ', pillar: 'ビジネス', file: 'profit.md',
    tag: '利息に<b>手数料</b>を加えたものが収益です。そこから経費と<b>貸倒損失</b>を差し引いた残りが利益です。',
    code: fp.code,
    html: svg(range(3).map(function (k) { var x = 20 + k * 118 + 106; return wire('bnc-fp-vw' + k, 'M ' + x + ' 140 L ' + (x + 10) + ' 140', {}); }).join('')) +
      FP_VC.map(function (r, k) {
        return I('bnc-fp-v' + k, 20 + k * 118, 96, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 106, h: 88, cls: 'bnk-box ' + r[2] + ' hidden' });
      }).join('') +
      I('bnc-fp-fh', 20, 60, f('源泉別の手数料収入 · 合計{0}（10億円）', t1(FP_FEES)), { w: 460, cls: 'bnk-cap hidden' }) +
      FP_FEE.map(function (r, k) {
        return I('bnc-fp-fl' + k, 0, 92 + k * 40, r[0], { w: 190, h: 30, cls: 'bnk-blab hidden' }) +
          I('bnc-fp-fb' + k, 200, 92 + k * 40, '<span>' + t1(r[1]) + '</span>', { w: r[1] * 16, h: 30, cls: 'bnk-bar ' + r[2] + ' hidden' });
      }).join('') +
      I('bnc-fp-axis', 14, FP_BASE, '', { w: 470, h: 2, cls: 'bnc-axis hidden' }) +
      FP_COL.map(function (c, k) {
        var x = FP_CX + k * FP_CD, top = FP_BASE - Math.round(c[3] * FP_SC), h = Math.round((c[3] - c[2]) * FP_SC);
        return I('bnc-fp-c' + k, x, top, '<span>' + t1(c[1]) + '</span>', { w: FP_CW, h: h, cls: 'bnk-bar bnc-col ' + c[4] + ' hidden' }) +
          I('bnc-fp-cl' + k, x - 8, FP_BASE + 6, c[0], { w: FP_CW + 16, cls: 'bnk-cap bnk-c bnc-coll hidden' });
      }).join('') +
      I('bnc-fp-side', 506, 40, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      I('bnc-fp-cir', 506, 300, '<small>OHR（経費率）</small><b>' + FP_CIR + '%</b><i>' + f('{0} ÷ {1}', t1(FP_EXP), t1(FP_REV)) + '</i>', { w: 274, cls: 'bnk-kpi amber hidden' }) +
      moral('bnc-fp-moral', 0, 404, 800, '利益 = 利息 + 手数料 − 経費 − 貸倒損失'),
    steps: [
      { line: fp.at('h1', 'vc'), say: '銀行の<b>バリューチェーン</b>：預金を集め、それを貸し出し・運用し、顧客のお金を動かし、その過程のリスクを管理します。', run: function (a) {
        a.text('bnc-fp-side', hd('バリューチェーン') + li('どの段階も収益を生みます。貸出からは<b>利息</b>、サービスからは<b>手数料</b>です。') +
          li('どの段階にもコストがかかります。人、店舗、IT、そして損失です。'));
        paint(a, FP_ALL, FP_V.join(' ') + ' bnc-fp-side');
        wires(a, FP_VW, FP_VW.join(' '));
        mark(a, FP_V, [], 'bnk-on');
      }, wait: 3800 },
      { line: fp.at('h2', 'fee', 'fees'), say: f('サービスは<b>手数料</b>を生みます。かえで銀行では年間{0}です。投資信託と保険の販売が最大の収益源です。', t1(FP_FEES)), run: function (a) {
        a.text('bnc-fp-side', hd('手数料収入') + li('手数料は金利に左右されないため、収益を安定させます。') +
          li('日本の銀行は、ゼロ金利に近い時代に手数料ビジネスを強力に推し進めました。'));
        paint(a, FP_ALL, FP_FEESET + ' bnc-fp-side');
        wires(a, FP_VW, '');
        a.flash('bnc-fp-fb3');
      }, wait: 3800 },
      { line: fp.at('h3', 'rev'), say: f('利益の流れを組み立てましょう。まずは資金利益：<b>{0}</b>から。', t1(FP_NII)), run: function (a) {
        a.text('bnc-fp-side', hd('ステップ1 · NII') + li('前回のレッスンより：受取利息から支払利息を引いたものです。'));
        paint(a, FP_ALL, fpCols(1) + ' bnc-fp-side');
        wires(a, FP_VW, '');
      }, wait: 3200 },
      { line: fp.at('rev'), say: f('手数料を上乗せします：{0} + {1} = 業務粗利益<b>{2}</b>。', t1(FP_NII), t1(FP_FEES), t1(FP_REV)), run: function (a) {
        a.text('bnc-fp-side', hd('ステップ2 · 業務粗利益') + li(f('ここでは手数料が業務粗利益の{0}%です。', Math.round(100 * FP_FEES / FP_REV))) +
          li('アナリストは手数料比率が健全な銀行を好みます。金利への依存度が下がるからです。'));
        paint(a, FP_ALL, fpCols(3) + ' bnc-fp-side');
        wires(a, FP_VW, '');
        a.flash('bnc-fp-c2');
      }, wait: 3600 },
      { line: fp.at('exp', 'ppp'), say: f('運営経費<b>{0}</b>（人件費、ITシステム、店舗）を差し引きます。貸倒損失前で{1}が残ります。', t1(FP_EXP), t1(FP_PPP)), run: function (a) {
        a.text('bnc-fp-side', hd('ステップ3 · 経費') + li('最大のコストは通常人件費で、次にITと物件費です。') +
          li('勘定系システムとその保守は、大きく削りにくいITコストです。'));
        paint(a, FP_ALL, fpCols(4) + ' bnc-fp-side');
        wires(a, FP_VW, '');
        a.flash('bnc-fp-c3');
      }, wait: 3800 },
      { line: fp.at('cc'), say: f('次に<b>与信関係費用</b>{0}：返済されない貸出に備えて積み立てるお金です。', t1(FP_CC)), run: function (a) {
        a.text('bnc-fp-side', hd('ステップ4 · 与信関係費用') + li('予想損失への引当金に、償却した貸出を加えたものです。') +
          li('好況期には小さく、不況期には大きくなります。この項目が景気循環を通じて銀行の利益を左右します。'));
        paint(a, FP_ALL, fpCols(5) + ' bnc-fp-side');
        wires(a, FP_VW, '');
        a.flash('bnc-fp-c4');
      }, wait: 3800 },
      { line: fp.at('pt'), say: f('残りが<b>税引前利益：{0}</b>です。業務粗利益{1}のうち、最終利益に届くのは3分の1未満です。', t1(FP_PT), t1(FP_REV)), run: function (a) {
        a.text('bnc-fp-side', hd('ステップ5 · 利益') + li(f('{0} − {1} − {2} = {3}', t1(FP_REV), t1(FP_EXP), t1(FP_CC), t1(FP_PT))) +
          li('銀行に留保された利益は、レッスン1で学んだクッションである自己資本に加わります。'));
        paint(a, FP_ALL, fpCols(6) + ' bnc-fp-side');
        wires(a, FP_VW, '');
        a.flash('bnc-fp-c5');
      }, wait: 3800 },
      { line: fp.at('h4', 'cir'), say: f('<b>OHR（経費率）</b>は効率性を示します：{0} ÷ {1} = <b>{2}%</b>。低いほど良好です。', t1(FP_EXP), t1(FP_REV), FP_CIR), run: function (a) {
        a.text('bnc-fp-side', hd('効率性') + li(f('収益100円のうち{0}円が銀行の運営に使われます。', FP_CIR)) +
          li('目安：50%未満なら筋肉質です。日本の地方銀行の多くは60%を大きく上回っています。'));
        paint(a, FP_ALL, fpCols(6) + ' bnc-fp-side bnc-fp-cir');
        wires(a, FP_VW, '');
        a.flash('bnc-fp-cir');
      }, wait: 4000 },
      { line: fp.at('jp'), say: '日本の決算では、手数料は<b>役務取引等利益</b>、経費は<b>経費</b>、与信費用は<b>与信関係費用</b>と呼ばれ、経費率はよく<b>OHR</b>と呼ばれます。', run: function (a) {
        a.text('bnc-fp-side', hd('日本語では') + li(jp('役務取引等利益', 'ekimu torihikitou rieki', 'net fees')) + li(jp('経費', 'keihi', 'expenses')) +
          li(jp('与信関係費用', 'yoshin kankei hiyou', 'credit costs')) + li('<b>OHR</b> · オーバーヘッドレシオ = 経費率'));
        paint(a, FP_ALL, fpCols(6) + ' bnc-fp-side bnc-fp-moral');
        wires(a, FP_VW, '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 4. Accounts, ledgers and double entry ======================= */
  /* customer accounts (¥): [name, balance today] */
  var AL_ACC = [['青木ゆい', 120000], ['森健', 45000], ['田中フーズ株式会社', 830000]];
  var AL_CASH = 200000, AL_T1 = 30000, AL_T2 = 50000, AL_RATE = 0.002, AL_BRK = 10000;
  var AL_B0 = AL_ACC.map(function (r) { return r[1]; });
  var AL_B1 = [AL_ACC[0][1] - AL_T1, AL_ACC[1][1] + AL_T1, AL_ACC[2][1]];
  var AL_B2 = [AL_B1[0], AL_B1[1], AL_B1[2] + AL_T2];
  var AL_S0 = sum(AL_ACC.map(function (r) { return r[1]; })), AL_S1 = sum(AL_B1), AL_S2 = sum(AL_B2);
  var AL_ACCR = (AL_S2 * AL_RATE / 365).toFixed(2);
  if (AL_S0 !== 995000 || AL_S1 !== AL_S0 || AL_S2 !== 1045000 || AL_ACCR !== '5.73') throw new Error('accounts-and-ledgers: data');
  var al = notes('accounts-and-ledgers', [
    ['h1', '# 口座と元帳'],
    ['acct', '顧客の口座 = 補助元帳の1行'],
    ['gl', '総勘定元帳（GL）：種類ごとに統制勘定1つ'],
    ['ctl', '補助元帳の合計 = GL統制勘定の残高'],
    ['b1', ''],
    ['h2', '# 複式簿記'],
    ['dc', 'すべての記帳：借方 = 貸方'],
    ['liab', '預金は負債：貸方で増え、借方で減る'],
    ['t1', f('振込：借方 青木 {0} / 貸方 森 {0}', num(AL_T1))],
    ['t2', f('現金入金：借方 現金 {0} / 貸方 田中 {0}', num(AL_T2))],
    ['b2', ''],
    ['h3', '# 毎日の処理'],
    ['acc', '利息の経過計上：残高 × 金利 ÷ 365'],
    ['eod', '日末：補助元帳とGLが一致すること'],
    ['brk', '差異はブレーク：締め前に調査'],
    ['b3', ''],
    ['jp', '# 勘定系 · 元帳 · 仕訳 · 残高']
  ]);
  /* sub-ledger table; hl = index of highlighted rows */
  var alSub = function (bal, hl) {
    return hd('補助元帳 · 顧客預金') + '<div class="bnk-tbl"><table><tr><th>' + '口座' + '</th><th class="n">' + '残高（円）' + '</th></tr>' +
      AL_ACC.map(function (r, k) {
        return '<tr' + (hl.indexOf(k) >= 0 ? ' class="bnk-hl"' : '') + '><td>' + r[0] + '</td><td class="n">' + num(bal[k]) + '</td></tr>';
      }).join('') + '<tr><td><b>' + '合計' + '</b></td><td class="n"><b>' + num(sum(bal)) + '</b></td></tr></table></div>';
  };
  var alGl = function (dep, cash, hl) {
    return hd('総勘定元帳') + '<div class="bnk-tbl"><table><tr><th>' + '統制勘定' + '</th><th class="n">' + '残高（円）' + '</th></tr>' +
      '<tr' + (hl === 0 ? ' class="bnk-hl"' : '') + '><td>' + '預金（負債）' + '</td><td class="n">' + num(dep) + '</td></tr>' +
      '<tr' + (hl === 1 ? ' class="bnk-hl"' : '') + '><td>' + '現金（資産）' + '</td><td class="n">' + num(cash) + '</td></tr></table></div>';
  };
  var alJr = function (title, rows) {
    return hd(title) + '<div class="bnk-tbl"><table><tr><th>' + '借方（Dr）' + '</th><th>' + '貸方（Cr）' + '</th><th class="n">' + '金額（円）' + '</th></tr>' +
      rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td class="n">' + r[2] + '</td></tr>'; }).join('') + '</table></div>';
  };
  var AL_ALL = ['bnc-al-sl', 'bnc-al-gl', 'bnc-al-jr', 'bnc-al-nt', 'bnc-al-ok', 'bnc-al-brk', 'bnc-al-moral'];
  var AL_WS = ['bnc-al-w0'];
  S.push({
    level: 'core', id: 'accounts-and-ledgers', title: '口座・元帳と複式簿記', pillar: 'オペレーション', file: 'ledgers.md',
    tag: '銀行が動かす1円1円は<b>借方と貸方</b>の2回記帳され、明細の合計は常に<b>総勘定元帳</b>と一致しなければなりません。',
    code: al.code,
    html: svg(wire('bnc-al-w0', 'M 170 196 L 170 226', {})) +
      I('bnc-al-sl', 20, 28, '', { w: 300, cls: 'card blue hidden' }) +
      I('bnc-al-gl', 20, 232, '', { w: 300, cls: 'card purple hidden' }) +
      I('bnc-al-jr', 344, 28, '', { w: 436, cls: 'card amber hidden' }) +
      I('bnc-al-nt', 344, 190, '', { w: 436, cls: 'card gray bnk-side hidden' }) +
      I('bnc-al-ok', 20, 374, '', { w: 300, cls: 'bnk-tag green hidden' }) +
      I('bnc-al-brk', 20, 370, '', { w: 300, h: 44, cls: 'bnk-alert hidden' }) +
      moral('bnc-al-moral', 0, 406, 800, '記帳には常に2つの側面があり、明細は常にGLと一致する'),
    steps: [
      { line: al.at('h1', 'acct'), say: '顧客の口座はそれぞれ<b>補助元帳</b>の1行です。誰が何を持っているかの詳細な一覧です。', run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B0, []));
        a.text('bnc-al-nt', hd('補助元帳') + li('勘定系システムは口座ごとに1行を持ちます：口座番号、名義人、商品、残高、金利。') +
          li('大手銀行ではこの行が数千万件にもなります。'));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-nt');
        wires(a, AL_WS, '');
      }, wait: 3600 },
      { line: al.at('gl', 'ctl'), say: f('<b>総勘定元帳</b>は種類ごとに統制勘定を1つ持ちます。そこでの顧客預金は補助元帳の合計と一致しなければなりません：<b>¥{0}</b>。', num(AL_S0)), run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B0, []));
        a.text('bnc-al-gl', alGl(AL_S0, AL_CASH, 0));
        a.text('bnc-al-nt', hd('総勘定元帳（GL）') + li('会計処理や貸借対照表は、GLをもとに作られます。') +
          li('GLには顧客は載らず、勘定科目ごとの合計だけが載ります。'));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-gl bnc-al-nt');
        wires(a, AL_WS, 'bnc-al-w0');
      }, wait: 3800 },
      { line: al.at('h2', 'liab', 't1'), say: f('青木さんが森さんに¥{0}を支払います。銀行は青木さんの預金を<b>借方</b>に記帳し（銀行の債務が減る）、森さんの預金を<b>貸方</b>に記帳します（債務が増える）。', num(AL_T1)), run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B1, [0, 1]));
        a.text('bnc-al-gl', alGl(AL_S1, AL_CASH, -1));
        a.text('bnc-al-jr', alJr('仕訳1 · 振込', [['預金 · 青木', '預金 · 森', num(AL_T1)]]));
        a.text('bnc-al-nt', hd('負債側') + li('銀行にとって預金は<b>負債</b>です。貸方で増え、借方で減ります。') +
          li('どちらも預金なので、GLの合計は変わりません。'));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-gl bnc-al-jr bnc-al-nt');
        wires(a, AL_WS, 'bnc-al-w0');
        a.send('bnc-al-jr', 'bnc-al-sl', f('¥{0}', num(AL_T1)));
      }, wait: 4200 },
      { line: al.at('t2'), say: f('田中フーズが現金¥{0}を入金します。<b>現金</b>を借方に（資産が増える）、田中フーズの<b>預金</b>を貸方に記帳します（負債が増える）。', num(AL_T2)), run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B2, [2]));
        a.text('bnc-al-gl', alGl(AL_S2, AL_CASH + AL_T2, 1));
        a.text('bnc-al-jr', alJr('仕訳2 · 現金入金', [['現金', '預金 · 田中', num(AL_T2)]]));
        a.text('bnc-al-nt', hd('両側が増える') + li(f('現金 {0} → {1}', num(AL_CASH), num(AL_CASH + AL_T2))) +
          li(f('預金 {0} → {1}', num(AL_S1), num(AL_S2))));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-gl bnc-al-jr bnc-al-nt');
        wires(a, AL_WS, 'bnc-al-w0');
        a.send('bnc-al-jr', 'bnc-al-gl', f('¥{0}', num(AL_T2)));
      }, wait: 4200 },
      { line: al.at('dc'), say: 'どの仕訳でも<b>借方と貸方は等しく</b>なります。このルールひとつで、帳簿が合っていることを証明できます。', run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B2, []));
        a.text('bnc-al-gl', alGl(AL_S2, AL_CASH + AL_T2, -1));
        a.text('bnc-al-jr', alJr('本日の仕訳帳', [['預金 · 青木', '預金 · 森', num(AL_T1)], ['現金', '預金 · 田中', num(AL_T2)]]));
        a.text('bnc-al-nt', hd('借方 = 貸方') + li(f('借方：{0} + {1} = {2}', num(AL_T1), num(AL_T2), num(AL_T1 + AL_T2))) +
          li(f('貸方：{0} + {1} = {2}', num(AL_T1), num(AL_T2), num(AL_T1 + AL_T2))) +
          li('貸借が一致しない記帳は、システムが受け付けません。'));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-gl bnc-al-jr bnc-al-nt');
        wires(a, AL_WS, 'bnc-al-w0');
      }, wait: 3800 },
      { line: al.at('h3', 'acc'), say: f('毎晩、システムは利息を<b>経過計上</b>します：¥{0} × 0.2% ÷ 365 ≈ <b>¥{1}</b>がその日の預金者への支払利息です。', num(AL_S2), AL_ACCR), run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B2, []));
        a.text('bnc-al-gl', alGl(AL_S2, AL_CASH + AL_T2, -1));
        a.text('bnc-al-jr', alJr('夜間の経過計上', [['支払利息', '未払利息', AL_ACCR]]));
        a.text('bnc-al-nt', hd('経過計上') + li('利息は日々発生しますが、顧客に支払うのは決められた日だけです。') +
          li('毎日計上することで、どの日でも損益が正しく保たれます。'));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-gl bnc-al-jr bnc-al-nt');
        wires(a, AL_WS, 'bnc-al-w0');
      }, wait: 4000 },
      { line: al.at('eod'), say: f('<b>日末</b>に補助元帳の合計をGLと照合します：¥{0} = ¥{0}。照合完了です。', num(AL_S2)), run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B2, []));
        a.text('bnc-al-gl', alGl(AL_S2, AL_CASH + AL_T2, 0));
        a.text('bnc-al-ok', f('✓ 補助元帳 {0} = GL {0}', num(AL_S2)));
        a.text('bnc-al-nt', hd('照合') + li('日末バッチの中で、営業日が切り替わる前に実行されます。') +
          li('監査人や規制当局は、毎日きちんと照合されていることを求めます。'));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-gl bnc-al-nt bnc-al-ok');
        wires(a, AL_WS, 'bnc-al-w0');
        a.flash('bnc-al-ok');
      }, wait: 3800 },
      { line: al.at('brk'), say: f('インターフェース障害で、¥{0}がGLにだけ記帳され、どの口座にも記帳されなかったとします。合計が食い違います。締め前に解消すべき<b>ブレーク</b>です。', num(AL_BRK)), run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B2, []));
        a.text('bnc-al-gl', alGl(AL_S2 + AL_BRK, AL_CASH + AL_T2, 0));
        a.text('bnc-al-brk', f('✗ ブレーク：GL {0} 対 補助元帳 {1} · 差額 {2}', num(AL_S2 + AL_BRK), num(AL_S2), num(AL_BRK)));
        a.text('bnc-al-nt', hd('ブレーク') + li('よくある原因：途中で止まったバッチ、手作業のGL記帳、重複メッセージ。') +
          li('オペレーション部門が原因を突き止め、訂正仕訳を記帳します。黙って修正することは決してありません。'));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-gl bnc-al-nt bnc-al-brk');
        wires(a, AL_WS, 'bnc-al-w0');
      }, wait: 4200 },
      { line: al.at('jp'), say: '日本では中核の元帳システムを<b>勘定系</b>（kanjoukei）と呼びます。元帳を保持し、仕訳を記帳し、すべての残高を管理します。', run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B2, []));
        a.text('bnc-al-gl', alGl(AL_S2, AL_CASH + AL_T2, -1));
        a.text('bnc-al-nt', hd('日本語では') + li(jp('勘定系', 'kanjoukei', 'core accounting system')) + li(jp('元帳', 'motochou', 'ledger')) +
          li(jp('仕訳', 'shiwake', 'journal entry')) + li(jp('残高', 'zandaka', 'balance')));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-gl bnc-al-nt bnc-al-moral');
        wires(a, AL_WS, 'bnc-al-w0');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'bank-balance-sheet': {
      facts: [
        ['資産', '銀行が保有するもの・受け取る権利のあるもの：貸出金、有価証券、現金、中央銀行の当座預金'],
        ['負債', '銀行が返すべきもの：顧客の預金、他行や市場からの借入、発行した債券'],
        ['純資産（自己資本）', '株主の出資金と内部留保。預金者に損失が及ぶ前に損失を吸収します'],
        ['レバレッジ', '資産 ÷ 自己資本。銀行は通常10〜20倍のレバレッジで運営され、一般企業よりはるかに高い水準です'],
        ['満期変換', '短期の預金で長期の貸出をまかなうこと。銀行業の中核サービスであり、中核リスクでもあります']
      ],
      pitfalls: [
        '預金が自分の名前付きで金庫に眠っていると考えること。預金は銀行に対する請求権で、その大半は貸し出されています。',
        '大きなバランスシートを「豊か」と読むこと。規模はあまり意味がなく、貸出の質と自己資本のクッションの方が重要です。',
        '預金が負債であることを忘れること。預金が増えれば、銀行の債務も増えます。'
      ],
      uses: [
        'アナリストはどの銀行分析でも、まずバランスシートから始めます：貸出の構成、預金基盤、有価証券、自己資本。',
        '市場部門やALM（資産負債管理）チームは、預金と貸出の満期のギャップを毎日監視しています。',
        '勘定系移行などのITプロジェクトでは、本番切替の前後でバランスシートの全項目を照合しなければなりません。'
      ],
      interview: [
        { q: '顧客の預金が銀行にとって負債なのはなぜですか？', a: '銀行はそのお金を、顧客の求めに応じて返さなければならないからです。預金で入ってきた現金は資産（多くは貸出に回る）となり、返済の約束が負債になります。' },
        { q: '自己資本比率8%とは、実際にはどういう意味ですか？', a: '自己資本が総資産の8%なので、レバレッジは約12.5倍です。資産の8%の損失で株主の資本が消えてしまうため、資本規制と貸出の質がとても重要になります。' }
      ]
    },
    'net-interest-margin': {
      facts: [
        ['資金利益（NII）', '貸出金・有価証券・現金で得た利息から、預金や借入に支払った利息を引いたもの'],
        ['利ざや（NIM）', 'NII ÷ 平均運用資産。バランスシート全体での利ざや'],
        ['金利改定', '貸出や預金の金利が変わること。変動金利の貸出はすぐに、固定金利は更新時にだけ改定されます'],
        ['預金ベータ', '政策金利の変化のうち、銀行が預金金利に反映させる割合'],
        ['日本', '長年のゼロ・マイナス金利でNIMは圧迫されました。日銀は2024年3月にマイナス金利を解除し、利上げを始めました']
      ],
      pitfalls: [
        'ある所ではNIIを総資産で割り、別の所では運用資産で割ること。どの分母を使ったか必ず明示しましょう。',
        '金利上昇を純粋なプラスとみなすこと。預金コストは追いつき、債券ポートフォリオは値下がりし、一部の借り手は債務不履行に陥ります。',
        '金利水準や貸出構成が大きく異なることに気づかずに、国をまたいでNIMを比べること。'
      ],
      uses: [
        '市場部門・ALMチームは毎月、金利シナリオ（例：+0.25ポイント、+1ポイント）でNIIをシミュレーションします。',
        'プライシング担当は、競争力を保ちつつ利ざやを守るよう貸出金利と預金金利を設定します。',
        '投資家は四半期決算でまずNIMを見て、銀行が金利サイクルにどう対応しているかを確認します。'
      ],
      interview: [
        { q: 'NIMはどう計算し、何によって動きますか？', a: 'NIIを平均運用資産で割ります。貸出と預金の金利差、資産構成（貸出か債券か）、調達構成（安い預金か市場調達か）、資産と負債の金利改定の速さによって動きます。' },
        { q: '利上げでまずNIIが増えるのはなぜですか？', a: '変動金利の貸出はすぐに金利が改定される一方、預金金利はゆっくりとしか上がらない（預金ベータが低い）ため、預金コストが追いつくまで利ざやが広がるからです。' }
      ]
    },
    'fees-and-profit': {
      facts: [
        ['非金利（手数料）収入', '口座・振込手数料、カード手数料、外為、投資信託・保険の販売手数料、融資組成手数料'],
        ['業務粗利益', 'NII + 手数料 + その他収益：銀行の収益'],
        ['与信費用控除前利益', '業務粗利益から営業経費を引いたもの（与信関係費用控除前）'],
        ['与信関係費用', '予想貸倒損失への新規引当金と償却額から、回収額を差し引いたもの'],
        ['経費率（OHR）', '経費 ÷ 業務粗利益。低いほど効率的']
      ],
      pitfalls: [
        '経費の伸びが上回っているのに収益の伸びを喜ぶこと。OHRに注目しましょう。',
        '与信関係費用が少なかった好調な1年を、新しい常態だと思うこと。与信関係費用は景気後退期に急増します。',
        '顧客への配慮なく手数料商品を強引に売ること。不適切販売は行政処分と信頼の失墜につながります。'
      ],
      uses: [
        '経営陣はこの流れをもとに、経費率の目標とIT予算を決めます。',
        '店舗・チャネルの見直しでは、バリューチェーンの各段階がコストに見合う収益を上げているかを問います。',
        '新システムのビジネスケースでは、経費と手数料収入への影響を示します。'
      ],
      interview: [
        { q: '銀行の業務粗利益から税引前利益までを説明してください。', a: '資金利益に手数料その他の収益を加えたものが業務粗利益です。営業経費を引くと与信費用控除前利益になり、さらに与信関係費用（引当金と償却）を引くと税引前利益になります。' },
        { q: '銀行が手数料収入を増やしたいのはなぜですか？', a: '手数料は金利や信用リスクの影響を受けにくいため、金利サイクルを通じて収益を安定させ、必要な資本も少なくて済むからです。' }
      ]
    },
    'accounts-and-ledgers': {
      facts: [
        ['補助元帳', '顧客口座ごとの詳細な記録：残高、商品、金利、取引'],
        ['総勘定元帳（GL）', '勘定科目ごとの合計（統制勘定）。ここから財務諸表が作られます'],
        ['複式簿記', 'すべての記帳で借方と貸方が等しく、帳簿は常に一致します'],
        ['経過計上', '利息を支払う前でも、発生・負担した分を日々記録すること'],
        ['照合', '補助元帳の合計がGLの統制勘定と一致するか確認すること。通常は毎日末に行います']
      ],
      pitfalls: [
        '顧客の視点で預金を考えること。銀行にとって顧客の預金は負債なので、貸方で増えます。',
        '残高を直接書き換えてブレークを直すこと。訂正は必ず承認された新しい仕訳で行い、監査証跡を残します。',
        '対応する補助元帳への記帳なしに、インターフェースからGLへ記帳させること。ブレークの典型的な原因です。'
      ],
      uses: [
        '勘定系移行では、稼働前に新旧システム間ですべての口座とGL項目を照合します。',
        '経理部門はGLをもとに、日次・月次・年次の決算を行います。',
        '監査人は仕訳をサンプル抽出し、貸借が一致し承認されているかを確認します。'
      ],
      interview: [
        { q: '顧客が現金を預け入れました。銀行の仕訳はどうなりますか？', a: '同額で、現金を借方に（資産が増える）、顧客の預金口座を貸方に（負債が増える）記帳します。' },
        { q: '日末のブレークとは何で、どう対処しますか？', a: '補助元帳の合計とGLの統制勘定との差異です。原因（例：インターフェース記帳の失敗や重複）を突き止め、承認された訂正仕訳を記帳し、根本原因を直します。' }
      ]
    }
  });
})();
