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
    ['h1', '# A bank\'s balance sheet'],
    ['as', 'Assets: what the bank owns or is owed'],
    ['li', 'Liabilities: what the bank owes others'],
    ['eq', 'Equity: the owners\' own money, the cushion'],
    ['rule', 'Assets = Liabilities + Equity'],
    ['b1', ''],
    ['h2', '# Kaede Bank (fictional) · ¥ billion'],
    ['fund', 'Funding: deposits 800 · borrowing 120 · equity 80'],
    ['uses', 'Uses: loans 650 · securities 250 · cash 100'],
    ['b2', ''],
    ['h3', '# Two first ratios'],
    ['er', 'Equity ratio = equity ÷ assets = 8%'],
    ['ldr', 'Loan-to-deposit = loans ÷ deposits = 81%'],
    ['b3', ''],
    ['h4', '# Why it matters'],
    ['w1', 'Your deposit is the bank\'s liability'],
    ['w2', 'Short-term deposits fund long-term loans'],
    ['w3', 'Thin equity: losses hurt fast']
  ]);
  /* [label, ¥ bn, tone, Japanese, reading] */
  var BS_A = [['Cash & central bank', 100, 'gray', '現金・預け金', 'genkin · azukekin'], ['Securities', 250, 'purple', '有価証券', 'yuuka shouken'],
    ['Loans', 650, 'blue', '貸出金', 'kashidashikin']];
  var BS_L = [['Deposits', 800, 'green', '預金', 'yokin'], ['Other borrowing', 120, 'amber', '借用金など', 'shakuyoukin'],
    ['Equity', 80, 'red', '純資産', 'junshisan']];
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
    level: 'core', id: 'bank-balance-sheet', title: 'A Bank\'s Balance Sheet', pillar: 'Business', file: 'balance-sheet.md',
    tag: 'Deposits are what a bank <b>owes</b>; loans are what it <b>owns</b>. Equity is the thin cushion between them.',
    code: bs.code,
    html:
      I('bnc-bs-ha', BS_XA, 58, 'Assets · what it owns', { w: BS_W, cls: 'bnk-cap bnk-c hidden' }) +
      I('bnc-bs-hl', BS_XL, 58, 'Liabilities + equity', { w: BS_W, cls: 'bnk-cap bnk-c hidden' }) +
      bsStack(BS_A, BS_XA, 'bnc-bs-ab') + bsStack(BS_L, BS_XL, 'bnc-bs-lb') +
      I('bnc-bs-sv', BS_XL, 12, 'Savers put money in', { w: BS_W, cls: 'bnk-tag green hidden' }) +
      I('bnc-bs-bw', BS_XA, 12, 'Borrowers take loans', { w: BS_W, cls: 'bnk-tag blue hidden' }) +
      I('bnc-bs-tot', BS_XA, 408, f('Assets {0} = liabilities {1} + equity {2}', BS_TA, BS_L[0][1] + BS_L[1][1], BS_L[2][1]), { w: 440, cls: 'bnk-tag purple hidden' }) +
      I('bnc-bs-loss', BS_XA, 330, f('A loss of {0} on loans ({1}% of them) wipes out all the equity', BS_L[2][1], BS_LP), { w: BS_W, h: 66, cls: 'bnk-alert hidden' }) +
      I('bnc-bs-mat', BS_XA, 408, 'Deposits can leave tomorrow · loans run for years', { w: 440, cls: 'bnk-tag amber hidden' }) +
      I('bnc-bs-side', 506, 40, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnc-bs-moral', 0, 400, 800, 'A bank borrows short from savers and lends long to borrowers'),
    steps: [
      { line: bs.at('h1', 'rule'), say: 'Every bank can be read as one <b>balance sheet</b>: what it owns on the left, what it owes and its own capital on the right.', run: function (a) {
        bsJp(a, false);
        bsSide(a, hd('Kaede Bank') + li('A fictional <b>regional bank</b>. All figures are in ¥ billion.') +
          li('The two sides must always be equal: <b>assets = liabilities + equity</b>.'));
        paint(a, BS_ALL, BS_COLS);
      }, wait: 3600 },
      { line: bs.at('li', 'fund', 'w1'), say: f('Savers bring <b>deposits</b> of {0}. For the bank this is a <b>liability</b>: money it must pay back when you ask.', BS_L[0][1]), run: function (a) {
        bsJp(a, false);
        bsSide(a, hd('Deposits · liability') + li('Your account balance is <b>your asset</b> and the <b>bank\'s debt</b> to you.') +
          li('Most deposits can be withdrawn at any time.'));
        paint(a, BS_ALL, BS_COLS + ' bnc-bs-lb0 bnc-bs-sv');
        a.flash('bnc-bs-lb0');
      }, wait: 3800 },
      { line: bs.at('eq', 'fund'), say: f('It also borrows {0} from other banks and markets, and the owners put in {1} of <b>equity</b>.', BS_L[1][1], BS_L[2][1]), run: function (a) {
        bsJp(a, false);
        bsSide(a, hd('Other funding') + li('<b>Borrowing</b>: from other banks, bond investors or the central bank.') +
          li('<b>Equity</b>: shareholders\' capital plus profits kept over the years.'));
        paint(a, BS_ALL, BS_COLS + ' bnc-bs-lb0 bnc-bs-lb1 bnc-bs-lb2');
        a.flash('bnc-bs-lb1 bnc-bs-lb2');
      }, wait: 3800 },
      { line: bs.at('as', 'uses'), say: f('Most of the money goes out again as <b>loans</b> ({0}): to homebuyers and companies. Loans are the bank\'s main <b>asset</b>.', BS_A[2][1]), run: function (a) {
        bsJp(a, false);
        bsSide(a, hd('Loans · asset') + li('A loan is money the borrower <b>owes the bank</b>, so it sits on the asset side.') +
          li('Loans earn the highest interest, and carry the most risk.'));
        paint(a, BS_ALL, BS_COLS + ' bnc-bs-lb0 bnc-bs-lb1 bnc-bs-lb2 bnc-bs-ab2 bnc-bs-bw');
        a.flash('bnc-bs-ab2');
      }, wait: 3800 },
      { line: bs.at('uses'), say: f('The rest is kept as <b>securities</b> ({0}, mostly bonds) and <b>cash</b> ({1}) so the bank can pay out deposits on demand.', BS_A[1][1], BS_A[0][1]), run: function (a) {
        bsJp(a, false);
        bsSide(a, hd('Liquidity buffer') + li('<b>Securities</b>: government and company bonds the bank can sell quickly.') +
          li('<b>Cash & central bank</b>: notes in ATMs and the bank\'s account at the central bank.'));
        paint(a, BS_ALL, BS_COLS + ' ' + BS_AB.concat(BS_LB).join(' '));
        a.flash('bnc-bs-ab0 bnc-bs-ab1');
      }, wait: 3800 },
      { line: bs.at('rule'), say: f('Both columns add up to <b>{0}</b>. That is not luck: every yen of funding is used somewhere.', BS_TA), run: function (a) {
        bsJp(a, false);
        bsSide(a, hd('It always balances') + li('Money that comes in on the right is held somewhere on the left.') +
          li('A bank\'s size is usually quoted as its <b>total assets</b>.'));
        paint(a, BS_ALL, BS_COLS + ' ' + BS_AB.concat(BS_LB).join(' ') + ' bnc-bs-tot');
      }, wait: 3600 },
      { line: bs.at('h3', 'er', 'w3'), say: f('Equity is only <b>{0}%</b> of assets: the bank is about {1} times leveraged. A loss of {2} on loans would wipe out the owners.', BS_ER, BS_LEV, BS_L[2][1]), run: function (a) {
        bsJp(a, false);
        bsSide(a, hd(f('Equity ratio {0}%', BS_ER)) + li(f('{0} ÷ {1} = {2}%', BS_L[2][1], BS_TA, BS_ER)) +
          li('Thin equity is normal for banks, which is why regulators set <b>minimum capital</b> rules.'));
        paint(a, BS_ALL, BS_COLS + ' ' + BS_AB.concat(BS_LB).join(' ') + ' bnc-bs-loss');
        a.flash('bnc-bs-lb2');
      }, wait: 4000 },
      { line: bs.at('ldr', 'w2'), say: f('Loans are <b>{0}%</b> of deposits. Deposits can leave tomorrow while loans run for years: this is <b>maturity transformation</b>.', BS_LDR), run: function (a) {
        bsJp(a, false);
        bsSide(a, hd(f('Loan-to-deposit {0}%', BS_LDR)) + li(f('{0} ÷ {1} = {2}%', BS_A[2][1], BS_L[0][1], BS_LDR)) +
          li('Turning short deposits into long loans is useful to the economy, but a sudden rush of withdrawals (a <b>bank run</b>) is the danger.'));
        paint(a, BS_ALL, BS_COLS + ' ' + BS_AB.concat(BS_LB).join(' ') + ' bnc-bs-mat');
      }, wait: 4000 },
      { line: bs.at('h2', 'fund', 'uses'), say: 'In Japanese bank reports you will see the same lines under these names.', run: function (a) {
        bsJp(a, true);
        bsSide(a, hd('In Japanese') + li(jp('預金', 'yokin', 'deposits')) + li(jp('貸出金', 'kashidashikin', 'loans')) +
          li(jp('有価証券', 'yuuka shouken', 'securities')) + li(jp('純資産', 'junshisan', 'net assets / equity')));
        paint(a, BS_ALL, BS_COLS + ' ' + BS_AB.concat(BS_LB).join(' ') + ' bnc-bs-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Net interest income and NIM ======================= */
  /* [label, balance ¥ bn, rate before (bp), rate after a rise (bp), tone]; interest in tenths of ¥ bn = balance × bp ÷ 1000 */
  var NI_A = [['Loans', 650, 200, 220, 'blue'], ['Securities', 250, 80, 80, 'purple'], ['Cash', 100, 10, 30, 'gray']];
  var NI_L = [['Deposits', 800, 20, 25, 'green'], ['Borrowing', 120, 50, 75, 'amber']];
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
    ['h1', '# Net interest income (NII)'],
    ['earn', 'Interest earned on loans, bonds and cash'],
    ['pay', 'minus interest paid on deposits and borrowing'],
    ['b1', ''],
    ['h2', '# Kaede Bank · ¥ billion a year'],
    ['ie', f('Earned: loans {0} + securities {1} + cash {2} = {3}', t1(niInt(NI_A[0], 0)), t1(niInt(NI_A[1], 0)), t1(niInt(NI_A[2], 0)), t1(NI_EARN[0]))],
    ['ix', f('Paid: deposits {0} + borrowing {1} = {2}', t1(niInt(NI_L[0], 0)), t1(niInt(NI_L[1], 0)), t1(NI_PAID[0]))],
    ['nii', f('NII = {0} − {1} = {2}', t1(NI_EARN[0]), t1(NI_PAID[0]), t1(NI_NII[0]))],
    ['b2', ''],
    ['h3', '# Net interest margin (NIM)'],
    ['nim', 'NIM = NII ÷ interest-earning assets'],
    ['nimv', f('{0} ÷ {1} = {2}%', t1(NI_NII[0]), num(NI_BASE), nimOf(0))],
    ['b3', ''],
    ['h4', '# When the policy rate rises 0.25 pt'],
    ['r1', 'Loan rates reprice fast; deposit rates follow slowly'],
    ['r2', f('NII {0} · NIM {1}% (this example)', t1(NI_NII[1]), nimOf(1))],
    ['b4', ''],
    ['jp', '# 資金利益 shikin rieki · net interest income']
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
    a.text('bnc-ni-ce', f('Interest earned · total {0}', t1(NI_EARN[ph])));
    a.text('bnc-ni-cp', f('Interest paid · total {0}', t1(NI_PAID[ph])));
    a.text('bnc-ni-nii', f('Net interest income = {0} − {1} = <b>{2}</b>', t1(NI_EARN[ph]), t1(NI_PAID[ph]), t1(NI_NII[ph])));
    a.text('bnc-ni-bw', '<b>Borrower</b><small>' + f('pays {0}%', pct(NI_A[0][2 + ph])) + '</small>');
    a.text('bnc-ni-sv', '<b>Saver</b><small>' + f('gets {0}%', pct(NI_L[0][2 + ph])) + '</small>');
  };
  var NI_EARNROWS = NI_AR.concat(NI_AL).join(' ') + ' bnc-ni-ce';
  var NI_PAIDROWS = NI_LR.concat(NI_LL).join(' ') + ' bnc-ni-cp';
  S.push({
    level: 'core', id: 'net-interest-margin', title: 'Net Interest Income and NIM', pillar: 'Business', file: 'nim.md',
    tag: 'A bank earns more on loans than it pays on deposits. The gap, <b>net interest income</b>, is most of its revenue.',
    code: ni.code,
    html: svg(wire('bnc-ni-w0', 'M 152 38 L 178 38', {}) + wire('bnc-ni-w1', 'M 312 38 L 338 38', {})) +
      I('bnc-ni-sv', 20, 12, '', { w: 130, h: 54, cls: 'bnk-box green hidden' }) +
      I('bnc-ni-bk', 180, 12, '<b>Kaede Bank</b><small>keeps the spread</small>', { w: 130, h: 54, cls: 'bnk-box purple hidden' }) +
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
      I('bnc-ni-k0', 20, 330, '<small>NIM today</small><b>' + nimOf(0) + '%</b>', { w: 200, cls: 'bnk-kpi purple hidden' }) +
      I('bnc-ni-k1', 240, 330, '<small>NIM after the rise</small><b>' + nimOf(1) + '%</b>', { w: 200, cls: 'bnk-kpi green hidden' }) +
      I('bnc-ni-side', 506, 40, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnc-ni-moral', 0, 404, 800, 'Banks live on the spread: earn on assets, pay on funding'),
    steps: [
      { line: ni.at('h1', 'earn', 'pay'), say: f('Savers get <b>{0}%</b> on deposits; borrowers pay <b>{1}%</b> on loans. The bank keeps the gap: the <b>spread</b>.', pct(NI_L[0][2]), pct(NI_A[0][2])), run: function (a) {
        niPaint(a, 0);
        a.text('bnc-ni-side', hd('The spread') + li('A bank borrows from savers at a low rate and lends to borrowers at a higher one.') +
          li('Interest is paid on every yen of the balance sheet, so small rate gaps add up.'));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side');
        wires(a, NI_W, NI_W.join(' '));
        a.send('bnc-ni-sv', 'bnc-ni-bk', '¥');
        a.later(600, function () { a.send('bnc-ni-bk', 'bnc-ni-bw', '¥'); });
      }, wait: 3800 },
      { line: ni.at('earn', 'ie'), say: f('Loans are the big earner: {0} × {1}% = <b>{2}</b> a year (¥ billion).', NI_A[0][1], pct(NI_A[0][2]), t1(niInt(NI_A[0], 0))), run: function (a) {
        niPaint(a, 0);
        a.text('bnc-ni-side', hd('Interest earned') + li('Each asset earns its own rate: balance × rate = interest.') +
          li('Loans earn the most, because they carry the most risk.'));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side bnc-ni-ce bnc-ni-al0 bnc-ni-ar0');
        wires(a, NI_W, NI_W.join(' '));
        a.flash('bnc-ni-ar0');
      }, wait: 3600 },
      { line: ni.at('ie'), say: f('Bonds and cash earn much less. Total interest earned: <b>{0}</b>.', t1(NI_EARN[0])), run: function (a) {
        niPaint(a, 0);
        a.text('bnc-ni-side', hd('Low-yield assets') + li('<b>Securities</b>: safe government bonds pay little.') +
          li('<b>Cash</b> and the central-bank account pay almost nothing, but keep the bank liquid.'));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side ' + NI_EARNROWS);
        wires(a, NI_W, NI_W.join(' '));
      }, wait: 3600 },
      { line: ni.at('pay', 'ix'), say: f('On the other side it pays interest on deposits and borrowing: <b>{0}</b> in total.', t1(NI_PAID[0])), run: function (a) {
        niPaint(a, 0);
        a.text('bnc-ni-side', hd('Interest paid') + li('Ordinary deposits pay a very low rate; time deposits a bit more.') +
          li('Market borrowing usually costs more than deposits, so a large deposit base is cheap funding.'));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side ' + NI_EARNROWS + ' ' + NI_PAIDROWS);
        wires(a, NI_W, NI_W.join(' '));
        a.flash('bnc-ni-lr0 bnc-ni-lr1');
      }, wait: 3600 },
      { line: ni.at('nii'), say: f('Earned minus paid is <b>net interest income</b>: {0} − {1} = <b>{2}</b>.', t1(NI_EARN[0]), t1(NI_PAID[0]), t1(NI_NII[0])), run: function (a) {
        niPaint(a, 0);
        a.text('bnc-ni-side', hd('Net interest income') + li('For a traditional bank, NII is often well over half of revenue.') +
          li('It pays for staff, systems and branches, and covers loan losses.'));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side ' + NI_EARNROWS + ' ' + NI_PAIDROWS + ' bnc-ni-nii');
        wires(a, NI_W, NI_W.join(' '));
      }, wait: 3600 },
      { line: ni.at('h3', 'nim', 'nimv'), say: f('To compare banks of any size, divide by earning assets: <b>NIM</b> = {0} ÷ {1} = <b>{2}%</b>.', t1(NI_NII[0]), num(NI_BASE), nimOf(0)), run: function (a) {
        niPaint(a, 0);
        a.text('bnc-ni-side', hd('Net interest margin') + li('NIM is the spread across the whole balance sheet.') +
          li('Rough guide: about 1% is thin, 3% or more is wide. Japanese banks have had thin margins for years.'));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side ' + NI_EARNROWS + ' ' + NI_PAIDROWS + ' bnc-ni-nii bnc-ni-k0');
        wires(a, NI_W, NI_W.join(' '));
        a.flash('bnc-ni-k0');
      }, wait: 3800 },
      { line: ni.at('h4', 'r1'), say: f('Now the policy rate rises 0.25 pt. Floating loans reprice to <b>{0}%</b>, but the bank raises deposit rates only to <b>{1}%</b>.', pct(NI_A[0][3]), pct(NI_L[0][3])), run: function (a) {
        niPaint(a, 1);
        a.text('bnc-ni-side', hd('Repricing') + li('Many loans are tied to a reference rate and move quickly.') +
          li('Banks pass on only part of a rise to depositors. The share they pass on is the <b>deposit beta</b>.') +
          li('Fixed-rate bonds keep their old rate until they mature.'));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side ' + NI_EARNROWS + ' ' + NI_PAIDROWS + ' bnc-ni-nii bnc-ni-k0');
        wires(a, NI_W, NI_W.join(' '));
        a.flash('bnc-ni-ar0 bnc-ni-lr0');
      }, wait: 4000 },
      { line: ni.at('r2'), say: f('Earned rises to {0}, paid to {1}: NII becomes <b>{2}</b> and NIM <b>{3}%</b>. Rising rates usually help banks, at first.', t1(NI_EARN[1]), t1(NI_PAID[1]), t1(NI_NII[1]), nimOf(1)), run: function (a) {
        niPaint(a, 1);
        a.text('bnc-ni-side', hd('Not a free lunch') + li('Depositors compare rates and may move money, so deposit rates catch up over time.') +
          li('Bonds bought at low rates lose market value when rates rise.') +
          li('Some borrowers struggle with higher payments.'));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side ' + NI_EARNROWS + ' ' + NI_PAIDROWS + ' bnc-ni-nii bnc-ni-k0 bnc-ni-k1');
        wires(a, NI_W, NI_W.join(' '));
        a.flash('bnc-ni-k1');
      }, wait: 4200 },
      { line: ni.at('jp'), say: 'In Japanese bank results, net interest income is <b>資金利益</b> (shikin rieki), and the loan-deposit spread is <b>預貸金利鞘</b> (yokashi rizaya).', run: function (a) {
        niPaint(a, 0);
        a.text('bnc-ni-side', hd('In Japanese') + li(jp('資金利益', 'shikin rieki', 'net interest income')) +
          li(jp('預貸金利鞘', 'yokashi rizaya', 'loan-deposit spread')) + li(jp('利回り', 'rimawari', 'yield')));
        paint(a, NI_ALL, NI_TOP + ' bnc-ni-side ' + NI_EARNROWS + ' ' + NI_PAIDROWS + ' bnc-ni-nii bnc-ni-moral');
        wires(a, NI_W, NI_W.join(' '));
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Fees and the profit chain ======================= */
  /* fee income in tenths of ¥ bn */
  var FP_FEE = [['Accounts & transfers', 12, 'gray'], ['Cards', 9, 'blue'], ['Foreign exchange', 6, 'purple'], ['Wealth & insurance sales', 14, 'green'],
    ['Loan fees', 5, 'amber']];
  var FP_NII = 129, FP_FEES = sum(FP_FEE.map(function (r) { return r[1]; }));
  var FP_REV = FP_NII + FP_FEES, FP_EXP = 110, FP_PPP = FP_REV - FP_EXP, FP_CC = 15, FP_PT = FP_PPP - FP_CC;
  var FP_CIR = Math.round(100 * FP_EXP / FP_REV);
  /* waterfall columns: [label, value, from, to, tone] (tenths) */
  var FP_COL = [['NII', FP_NII, 0, FP_NII, 'blue'], ['Fees', FP_FEES, FP_NII, FP_REV, 'green'], ['Revenue', FP_REV, 0, FP_REV, 'purple'],
    ['Expenses', FP_EXP, FP_PPP, FP_REV, 'amber'], ['Credit costs', FP_CC, FP_PT, FP_PPP, 'red'], ['Pretax profit', FP_PT, 0, FP_PT, 'green']];
  if (FP_FEES !== 46 || FP_REV !== 175 || FP_PPP !== 65 || FP_PT !== 50 || FP_CIR !== 63 || FP_NII !== NI_NII[0]) throw new Error('fees-and-profit: data');
  var fp = notes('fees-and-profit', [
    ['h1', '# The bank value chain'],
    ['vc', 'Gather deposits → lend & invest → move payments → manage risk'],
    ['b1', ''],
    ['h2', '# Fee income (non-interest income)'],
    ['fee', f('Kaede Bank: {0} a year (¥ billion)', t1(FP_FEES))],
    ['fees', 'Accounts, cards, FX, wealth & insurance sales, loan fees'],
    ['b2', ''],
    ['h3', '# From revenue to profit'],
    ['rev', f('Revenue = NII {0} + fees {1} = {2}', t1(FP_NII), t1(FP_FEES), t1(FP_REV))],
    ['exp', f('− expenses {0} (staff, systems, branches)', t1(FP_EXP))],
    ['ppp', f('= pre-provision profit {0}', t1(FP_PPP))],
    ['cc', f('− credit costs {0} (expected loan losses)', t1(FP_CC))],
    ['pt', f('= pretax profit {0}', t1(FP_PT))],
    ['b3', ''],
    ['h4', '# Cost-income ratio'],
    ['cir', f('Expenses ÷ revenue = {0} ÷ {1} = {2}%', t1(FP_EXP), t1(FP_REV), FP_CIR)],
    ['b4', ''],
    ['jp', '# 役務取引等利益 · 経費 · 与信関係費用 · OHR']
  ]);
  var FP_VC = [['Gather deposits', 'savers, companies', 'green'], ['Lend & invest', 'loans, bonds', 'blue'], ['Move payments', 'transfers, cards', 'purple'],
    ['Manage risk', 'credit, liquidity', 'amber']];
  var FP_BASE = 330, FP_SC = 1.2, FP_CX = 24, FP_CD = 78, FP_CW = 60;
  var FP_V = ids('bnc-fp-v', 4), FP_VW = ids('bnc-fp-vw', 3), FP_FL = ids('bnc-fp-fl', 5), FP_FB = ids('bnc-fp-fb', 5),
    FP_C = ids('bnc-fp-c', 6), FP_CL = ids('bnc-fp-cl', 6);
  var FP_ALL = FP_V.concat(FP_FL, FP_FB, FP_C, FP_CL, ['bnc-fp-fh', 'bnc-fp-axis', 'bnc-fp-side', 'bnc-fp-cir', 'bnc-fp-moral']);
  var FP_FEESET = FP_FL.concat(FP_FB).join(' ') + ' bnc-fp-fh';
  var fpCols = function (n) { return FP_C.slice(0, n).concat(FP_CL.slice(0, n)).join(' ') + ' bnc-fp-axis'; };
  S.push({
    level: 'core', id: 'fees-and-profit', title: 'Fees and the Profit Chain', pillar: 'Business', file: 'profit.md',
    tag: 'Interest plus <b>fees</b> is revenue; take away costs and <b>credit losses</b> and what is left is profit.',
    code: fp.code,
    html: svg(range(3).map(function (k) { var x = 20 + k * 118 + 106; return wire('bnc-fp-vw' + k, 'M ' + x + ' 140 L ' + (x + 10) + ' 140', {}); }).join('')) +
      FP_VC.map(function (r, k) {
        return I('bnc-fp-v' + k, 20 + k * 118, 96, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 106, h: 88, cls: 'bnk-box ' + r[2] + ' hidden' });
      }).join('') +
      I('bnc-fp-fh', 20, 60, f('Fee income by source · total {0} (¥ bn)', t1(FP_FEES)), { w: 460, cls: 'bnk-cap hidden' }) +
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
      I('bnc-fp-cir', 506, 300, '<small>Cost-income ratio</small><b>' + FP_CIR + '%</b><i>' + f('{0} ÷ {1}', t1(FP_EXP), t1(FP_REV)) + '</i>', { w: 274, cls: 'bnk-kpi amber hidden' }) +
      moral('bnc-fp-moral', 0, 404, 800, 'Profit = interest + fees − costs − credit losses'),
    steps: [
      { line: fp.at('h1', 'vc'), say: 'A bank\'s <b>value chain</b>: gather deposits, lend and invest them, move customers\' money, and manage the risks on the way.', run: function (a) {
        a.text('bnc-fp-side', hd('Value chain') + li('Each link earns money: <b>interest</b> from lending, <b>fees</b> from services.') +
          li('Each link also costs money: people, branches, IT and losses.'));
        paint(a, FP_ALL, FP_V.join(' ') + ' bnc-fp-side');
        wires(a, FP_VW, FP_VW.join(' '));
        mark(a, FP_V, [], 'bnk-on');
      }, wait: 3800 },
      { line: fp.at('h2', 'fee', 'fees'), say: f('Services earn <b>fees</b>: {0} a year at Kaede Bank. Selling investment funds and insurance is the biggest source.', t1(FP_FEES)), run: function (a) {
        a.text('bnc-fp-side', hd('Fee income') + li('Fees do not depend on interest rates, so they steady revenue.') +
          li('Japanese banks pushed fee business hard during the years of near-zero rates.'));
        paint(a, FP_ALL, FP_FEESET + ' bnc-fp-side');
        wires(a, FP_VW, '');
        a.flash('bnc-fp-fb3');
      }, wait: 3800 },
      { line: fp.at('h3', 'rev'), say: f('Build the profit chain. Start with net interest income: <b>{0}</b>.', t1(FP_NII)), run: function (a) {
        a.text('bnc-fp-side', hd('Step 1 · NII') + li('From the previous lesson: interest earned minus interest paid.'));
        paint(a, FP_ALL, fpCols(1) + ' bnc-fp-side');
        wires(a, FP_VW, '');
      }, wait: 3200 },
      { line: fp.at('rev'), say: f('Add fees on top: {0} + {1} = <b>{2}</b> of revenue (gross operating profit).', t1(FP_NII), t1(FP_FEES), t1(FP_REV)), run: function (a) {
        a.text('bnc-fp-side', hd('Step 2 · revenue') + li(f('Here fees are {0}% of revenue.', Math.round(100 * FP_FEES / FP_REV))) +
          li('Analysts like a healthy fee share: it makes the bank less rate-dependent.'));
        paint(a, FP_ALL, fpCols(3) + ' bnc-fp-side');
        wires(a, FP_VW, '');
        a.flash('bnc-fp-c2');
      }, wait: 3600 },
      { line: fp.at('exp', 'ppp'), say: f('Take away running costs of <b>{0}</b>: staff, IT systems and branches. That leaves {1} before loan losses.', t1(FP_EXP), t1(FP_PPP)), run: function (a) {
        a.text('bnc-fp-side', hd('Step 3 · expenses') + li('Staff is usually the largest cost, then IT and premises.') +
          li('Core banking systems and their maintenance are a big, sticky IT cost.'));
        paint(a, FP_ALL, fpCols(4) + ' bnc-fp-side');
        wires(a, FP_VW, '');
        a.flash('bnc-fp-c3');
      }, wait: 3800 },
      { line: fp.at('cc'), say: f('Then <b>credit costs</b> of {0}: money set aside for loans that will not be repaid.', t1(FP_CC)), run: function (a) {
        a.text('bnc-fp-side', hd('Step 4 · credit costs') + li('Provisions for expected losses plus loans written off.') +
          li('Small in good years, large in a recession: this line drives bank profits through the cycle.'));
        paint(a, FP_ALL, fpCols(5) + ' bnc-fp-side');
        wires(a, FP_VW, '');
        a.flash('bnc-fp-c4');
      }, wait: 3800 },
      { line: fp.at('pt'), say: f('What is left is <b>pretax profit: {0}</b>. Out of {1} of revenue, less than a third reaches the bottom line.', t1(FP_PT), t1(FP_REV)), run: function (a) {
        a.text('bnc-fp-side', hd('Step 5 · profit') + li(f('{0} − {1} − {2} = {3}', t1(FP_REV), t1(FP_EXP), t1(FP_CC), t1(FP_PT))) +
          li('Profit kept in the bank adds to equity, the cushion from lesson 1.'));
        paint(a, FP_ALL, fpCols(6) + ' bnc-fp-side');
        wires(a, FP_VW, '');
        a.flash('bnc-fp-c5');
      }, wait: 3800 },
      { line: fp.at('h4', 'cir'), say: f('The <b>cost-income ratio</b> shows efficiency: {0} ÷ {1} = <b>{2}%</b>. Lower is better.', t1(FP_EXP), t1(FP_REV), FP_CIR), run: function (a) {
        a.text('bnc-fp-side', hd('Efficiency') + li(f('{0} yen of every 100 yen of revenue goes on running the bank.', FP_CIR)) +
          li('Rough guide: under 50% is lean; many Japanese regional banks run well above 60%.'));
        paint(a, FP_ALL, fpCols(6) + ' bnc-fp-side bnc-fp-cir');
        wires(a, FP_VW, '');
        a.flash('bnc-fp-cir');
      }, wait: 4000 },
      { line: fp.at('jp'), say: 'In Japanese results: fees are <b>役務取引等利益</b>, expenses <b>経費</b>, credit costs <b>与信関係費用</b>, and cost-income is often called <b>OHR</b>.', run: function (a) {
        a.text('bnc-fp-side', hd('In Japanese') + li(jp('役務取引等利益', 'ekimu torihikitou rieki', 'net fees')) + li(jp('経費', 'keihi', 'expenses')) +
          li(jp('与信関係費用', 'yoshin kankei hiyou', 'credit costs')) + li('<b>OHR</b> · overhead ratio = cost-income'));
        paint(a, FP_ALL, fpCols(6) + ' bnc-fp-side bnc-fp-moral');
        wires(a, FP_VW, '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 4. Accounts, ledgers and double entry ======================= */
  /* customer accounts (¥): [name, balance today] */
  var AL_ACC = [['Aoki Yui', 120000], ['Mori Ken', 45000], ['Tanaka Foods Ltd', 830000]];
  var AL_CASH = 200000, AL_T1 = 30000, AL_T2 = 50000, AL_RATE = 0.002, AL_BRK = 10000;
  var AL_B0 = AL_ACC.map(function (r) { return r[1]; });
  var AL_B1 = [AL_ACC[0][1] - AL_T1, AL_ACC[1][1] + AL_T1, AL_ACC[2][1]];
  var AL_B2 = [AL_B1[0], AL_B1[1], AL_B1[2] + AL_T2];
  var AL_S0 = sum(AL_ACC.map(function (r) { return r[1]; })), AL_S1 = sum(AL_B1), AL_S2 = sum(AL_B2);
  var AL_ACCR = (AL_S2 * AL_RATE / 365).toFixed(2);
  if (AL_S0 !== 995000 || AL_S1 !== AL_S0 || AL_S2 !== 1045000 || AL_ACCR !== '5.73') throw new Error('accounts-and-ledgers: data');
  var al = notes('accounts-and-ledgers', [
    ['h1', '# Accounts and ledgers'],
    ['acct', 'Customer account = a row in a sub-ledger'],
    ['gl', 'General ledger (GL): one control account per type'],
    ['ctl', 'Sum of sub-ledger = GL control balance'],
    ['b1', ''],
    ['h2', '# Double entry'],
    ['dc', 'Every posting: debits = credits'],
    ['liab', 'Deposits are liabilities: credit raises, debit lowers'],
    ['t1', f('Transfer: Dr Aoki {0} / Cr Mori {0}', num(AL_T1))],
    ['t2', f('Cash in: Dr Cash {0} / Cr Tanaka {0}', num(AL_T2))],
    ['b2', ''],
    ['h3', '# Every day'],
    ['acc', 'Accrue interest: balance × rate ÷ 365'],
    ['eod', 'End of day: sub-ledgers must match the GL'],
    ['brk', 'A difference is a break: investigate before close'],
    ['b3', ''],
    ['jp', '# 勘定系 · 元帳 · 仕訳 · 残高']
  ]);
  /* sub-ledger table; hl = index of highlighted rows */
  var alSub = function (bal, hl) {
    return hd('Sub-ledger · customer deposits') + '<div class="bnk-tbl"><table><tr><th>' + 'Account' + '</th><th class="n">' + 'Balance (¥)' + '</th></tr>' +
      AL_ACC.map(function (r, k) {
        return '<tr' + (hl.indexOf(k) >= 0 ? ' class="bnk-hl"' : '') + '><td>' + r[0] + '</td><td class="n">' + num(bal[k]) + '</td></tr>';
      }).join('') + '<tr><td><b>' + 'Total' + '</b></td><td class="n"><b>' + num(sum(bal)) + '</b></td></tr></table></div>';
  };
  var alGl = function (dep, cash, hl) {
    return hd('General ledger') + '<div class="bnk-tbl"><table><tr><th>' + 'Control account' + '</th><th class="n">' + 'Balance (¥)' + '</th></tr>' +
      '<tr' + (hl === 0 ? ' class="bnk-hl"' : '') + '><td>' + 'Deposits (liability)' + '</td><td class="n">' + num(dep) + '</td></tr>' +
      '<tr' + (hl === 1 ? ' class="bnk-hl"' : '') + '><td>' + 'Cash (asset)' + '</td><td class="n">' + num(cash) + '</td></tr></table></div>';
  };
  var alJr = function (title, rows) {
    return hd(title) + '<div class="bnk-tbl"><table><tr><th>' + 'Debit (Dr)' + '</th><th>' + 'Credit (Cr)' + '</th><th class="n">' + 'Amount (¥)' + '</th></tr>' +
      rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td class="n">' + r[2] + '</td></tr>'; }).join('') + '</table></div>';
  };
  var AL_ALL = ['bnc-al-sl', 'bnc-al-gl', 'bnc-al-jr', 'bnc-al-nt', 'bnc-al-ok', 'bnc-al-brk', 'bnc-al-moral'];
  var AL_WS = ['bnc-al-w0'];
  S.push({
    level: 'core', id: 'accounts-and-ledgers', title: 'Accounts, Ledgers and Double Entry', pillar: 'Operations', file: 'ledgers.md',
    tag: 'Every yen a bank moves is posted twice, <b>debit and credit</b>, and the detail must always add up to the <b>general ledger</b>.',
    code: al.code,
    html: svg(wire('bnc-al-w0', 'M 170 196 L 170 226', {})) +
      I('bnc-al-sl', 20, 28, '', { w: 300, cls: 'card blue hidden' }) +
      I('bnc-al-gl', 20, 232, '', { w: 300, cls: 'card purple hidden' }) +
      I('bnc-al-jr', 344, 28, '', { w: 436, cls: 'card amber hidden' }) +
      I('bnc-al-nt', 344, 190, '', { w: 436, cls: 'card gray bnk-side hidden' }) +
      I('bnc-al-ok', 20, 374, '', { w: 300, cls: 'bnk-tag green hidden' }) +
      I('bnc-al-brk', 20, 370, '', { w: 300, h: 44, cls: 'bnk-alert hidden' }) +
      moral('bnc-al-moral', 0, 406, 800, 'Two sides to every posting, and the detail always equals the GL'),
    steps: [
      { line: al.at('h1', 'acct'), say: 'Each customer account is one row in a <b>sub-ledger</b>: the detailed list of who holds what.', run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B0, []));
        a.text('bnc-al-nt', hd('Sub-ledger') + li('The core banking system keeps one row per account: number, owner, product, balance, rate.') +
          li('A big bank has tens of millions of these rows.'));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-nt');
        wires(a, AL_WS, '');
      }, wait: 3600 },
      { line: al.at('gl', 'ctl'), say: f('The <b>general ledger</b> holds one control account per type. Customer deposits there must equal the sub-ledger total: <b>¥{0}</b>.', num(AL_S0)), run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B0, []));
        a.text('bnc-al-gl', alGl(AL_S0, AL_CASH, 0));
        a.text('bnc-al-nt', hd('General ledger (GL)') + li('The GL is what accounting and the balance sheet are built from.') +
          li('It does not list customers, only totals by account type.'));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-gl bnc-al-nt');
        wires(a, AL_WS, 'bnc-al-w0');
      }, wait: 3800 },
      { line: al.at('h2', 'liab', 't1'), say: f('Aoki pays Mori ¥{0}. The bank <b>debits</b> Aoki\'s deposit (it owes her less) and <b>credits</b> Mori\'s (it owes him more).', num(AL_T1)), run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B1, [0, 1]));
        a.text('bnc-al-gl', alGl(AL_S1, AL_CASH, -1));
        a.text('bnc-al-jr', alJr('Journal entry 1 · transfer', [['Deposit · Aoki', 'Deposit · Mori', num(AL_T1)]]));
        a.text('bnc-al-nt', hd('Liability side') + li('For the bank a deposit is a <b>liability</b>: a credit raises it, a debit lowers it.') +
          li('Both accounts are deposits, so the GL total does not change.'));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-gl bnc-al-jr bnc-al-nt');
        wires(a, AL_WS, 'bnc-al-w0');
        a.send('bnc-al-jr', 'bnc-al-sl', f('¥{0}', num(AL_T1)));
      }, wait: 4200 },
      { line: al.at('t2'), say: f('Tanaka Foods pays in ¥{0} cash. Debit <b>cash</b> (an asset goes up), credit Tanaka\'s <b>deposit</b> (a liability goes up).', num(AL_T2)), run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B2, [2]));
        a.text('bnc-al-gl', alGl(AL_S2, AL_CASH + AL_T2, 1));
        a.text('bnc-al-jr', alJr('Journal entry 2 · cash deposit', [['Cash', 'Deposit · Tanaka', num(AL_T2)]]));
        a.text('bnc-al-nt', hd('Both sides grow') + li(f('Cash {0} → {1}', num(AL_CASH), num(AL_CASH + AL_T2))) +
          li(f('Deposits {0} → {1}', num(AL_S1), num(AL_S2))));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-gl bnc-al-jr bnc-al-nt');
        wires(a, AL_WS, 'bnc-al-w0');
        a.send('bnc-al-jr', 'bnc-al-gl', f('¥{0}', num(AL_T2)));
      }, wait: 4200 },
      { line: al.at('dc'), say: 'In every entry, <b>debits equal credits</b>. That one rule lets the bank prove its books balance.', run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B2, []));
        a.text('bnc-al-gl', alGl(AL_S2, AL_CASH + AL_T2, -1));
        a.text('bnc-al-jr', alJr('Today\'s journal', [['Deposit · Aoki', 'Deposit · Mori', num(AL_T1)], ['Cash', 'Deposit · Tanaka', num(AL_T2)]]));
        a.text('bnc-al-nt', hd('Debits = credits') + li(f('Debits: {0} + {1} = {2}', num(AL_T1), num(AL_T2), num(AL_T1 + AL_T2))) +
          li(f('Credits: {0} + {1} = {2}', num(AL_T1), num(AL_T2), num(AL_T1 + AL_T2))) +
          li('A posting that does not balance is rejected by the system.'));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-gl bnc-al-jr bnc-al-nt');
        wires(a, AL_WS, 'bnc-al-w0');
      }, wait: 3800 },
      { line: al.at('h3', 'acc'), say: f('Each night the system <b>accrues</b> interest: ¥{0} × 0.2% ÷ 365 ≈ <b>¥{1}</b> owed to depositors for that day.', num(AL_S2), AL_ACCR), run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B2, []));
        a.text('bnc-al-gl', alGl(AL_S2, AL_CASH + AL_T2, -1));
        a.text('bnc-al-jr', alJr('Nightly accrual', [['Interest expense', 'Interest payable', AL_ACCR]]));
        a.text('bnc-al-nt', hd('Accrual') + li('Interest is earned day by day but paid to customers only at set dates.') +
          li('Accruing it daily keeps the profit and loss correct for any day.'));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-gl bnc-al-jr bnc-al-nt');
        wires(a, AL_WS, 'bnc-al-w0');
      }, wait: 4000 },
      { line: al.at('eod'), say: f('At <b>end of day</b> the sub-ledger total is checked against the GL: ¥{0} = ¥{0}. Reconciled.', num(AL_S2)), run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B2, []));
        a.text('bnc-al-gl', alGl(AL_S2, AL_CASH + AL_T2, 0));
        a.text('bnc-al-ok', f('✓ sub-ledger {0} = GL {0}', num(AL_S2)));
        a.text('bnc-al-nt', hd('Reconciliation') + li('Runs in the end-of-day batch, before the business date rolls over.') +
          li('Auditors and regulators expect a clean daily reconciliation.'));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-gl bnc-al-nt bnc-al-ok');
        wires(a, AL_WS, 'bnc-al-w0');
        a.flash('bnc-al-ok');
      }, wait: 3800 },
      { line: al.at('brk'), say: f('Suppose a failed interface posted ¥{0} to the GL but not to any account. The totals differ: a <b>break</b> to fix before close.', num(AL_BRK)), run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B2, []));
        a.text('bnc-al-gl', alGl(AL_S2 + AL_BRK, AL_CASH + AL_T2, 0));
        a.text('bnc-al-brk', f('✗ break: GL {0} vs sub-ledger {1} · difference {2}', num(AL_S2 + AL_BRK), num(AL_S2), num(AL_BRK)));
        a.text('bnc-al-nt', hd('Breaks') + li('Common causes: a half-finished batch, a manual GL entry, a duplicate message.') +
          li('Operations finds the cause and posts a correcting entry, never a silent edit.'));
        paint(a, AL_ALL, 'bnc-al-sl bnc-al-gl bnc-al-nt bnc-al-brk');
        wires(a, AL_WS, 'bnc-al-w0');
      }, wait: 4200 },
      { line: al.at('jp'), say: 'In Japan the core ledger system is called <b>勘定系</b> (kanjoukei): it keeps the 元帳 (ledgers), posts each 仕訳 (journal entry) and holds every 残高 (balance).', run: function (a) {
        a.text('bnc-al-sl', alSub(AL_B2, []));
        a.text('bnc-al-gl', alGl(AL_S2, AL_CASH + AL_T2, -1));
        a.text('bnc-al-nt', hd('In Japanese') + li(jp('勘定系', 'kanjoukei', 'core accounting system')) + li(jp('元帳', 'motochou', 'ledger')) +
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
        ['Assets', 'What the bank owns or is owed: loans, securities, cash and its account at the central bank'],
        ['Liabilities', 'What the bank owes: customer deposits, borrowing from other banks and markets, bonds it issued'],
        ['Equity (net assets)', 'Shareholders\' capital plus retained profits; it absorbs losses before depositors are hit'],
        ['Leverage', 'Assets ÷ equity. Banks typically run 10–20× leverage, far more than most companies'],
        ['Maturity transformation', 'Funding long-term loans with short-term deposits: the core service and the core risk of banking']
      ],
      pitfalls: [
        'Thinking a deposit sits in a vault with your name on it. It is a claim on the bank, and most of the money has been lent out.',
        'Reading a big balance sheet as "rich". Size says little; the quality of the loans and the equity cushion matter more.',
        'Forgetting that deposits are a liability: when deposits grow, the bank\'s debts grow too.'
      ],
      uses: [
        'Analysts start every bank review with the balance sheet: loan mix, deposit base, securities and equity.',
        'Treasury and ALM (asset-liability management) teams watch the gap between deposit and loan maturities every day.',
        'IT projects such as core banking migrations must reconcile every balance-sheet line before and after cut-over.'
      ],
      interview: [
        { q: 'Why is a customer deposit a liability for the bank?', a: 'Because the bank owes that money back to the customer on demand. The cash the deposit brought in becomes an asset (often lent out), and the promise to repay is the liability.' },
        { q: 'What does an 8% equity ratio mean in practice?', a: 'Equity is 8% of total assets, so the bank is about 12.5× leveraged. A loss of 8% of assets would wipe out the owners\' capital, which is why capital rules and loan quality matter so much.' }
      ]
    },
    'net-interest-margin': {
      facts: [
        ['Net interest income (NII)', 'Interest earned on loans, securities and cash minus interest paid on deposits and borrowing'],
        ['Net interest margin (NIM)', 'NII ÷ average interest-earning assets; the spread across the whole balance sheet'],
        ['Repricing', 'When a rate changes on a loan or deposit; floating-rate loans reprice quickly, fixed ones only at renewal'],
        ['Deposit beta', 'The share of a policy-rate change that a bank passes on to deposit rates'],
        ['Japan', 'Years of near-zero and negative rates squeezed NIM; the BOJ ended negative rates in March 2024 and began raising rates']
      ],
      pitfalls: [
        'Dividing NII by total assets in one place and by earning assets in another: always say which base you used.',
        'Assuming higher rates are pure gain. Deposit costs catch up, bond portfolios lose value and some borrowers default.',
        'Comparing NIM across countries without noticing that rate levels and loan mixes are very different.'
      ],
      uses: [
        'Treasury / ALM teams simulate NII under rate scenarios (for example +0.25 pt, +1 pt) every month.',
        'Pricing teams set loan and deposit rates to protect the margin while staying competitive.',
        'Investors read NIM first in quarterly results to see how a bank is handling the rate cycle.'
      ],
      interview: [
        { q: 'How do you calculate NIM, and what moves it?', a: 'NII divided by average interest-earning assets. It moves with the loan-deposit spread, the asset mix (more loans vs bonds), funding mix (cheap deposits vs market borrowing) and how fast assets and liabilities reprice.' },
        { q: 'Why can a rate rise lift NII at first?', a: 'Floating-rate loans reprice quickly while deposit rates rise slowly (a low deposit beta), so the spread widens until deposit costs catch up.' }
      ]
    },
    'fees-and-profit': {
      facts: [
        ['Non-interest (fee) income', 'Account and transfer fees, card fees, FX, sales commissions on funds and insurance, loan arrangement fees'],
        ['Gross operating profit', 'NII + fees + other income: the bank\'s revenue'],
        ['Pre-provision profit', 'Revenue minus operating expenses, before credit costs'],
        ['Credit costs', 'New provisions for expected loan losses plus write-offs, minus recoveries'],
        ['Cost-income ratio (OHR)', 'Expenses ÷ revenue; lower means more efficient']
      ],
      pitfalls: [
        'Celebrating revenue growth while expenses grow faster: watch the cost-income ratio.',
        'Reading one good year of low credit costs as the new normal; credit costs rise sharply in downturns.',
        'Pushing fee products hard without care for customers: mis-selling leads to regulator action and lost trust.'
      ],
      uses: [
        'Management sets cost-income targets and IT budgets from this chain.',
        'Branch and channel reviews ask how each link of the value chain earns its costs.',
        'Business cases for new systems show their effect on expenses and fee income.'
      ],
      interview: [
        { q: 'Walk me from revenue to pretax profit for a bank.', a: 'Net interest income plus fee and other income gives revenue. Subtract operating expenses to get pre-provision profit, then subtract credit costs (provisions and write-offs) to get pretax profit.' },
        { q: 'Why do banks want more fee income?', a: 'Fees depend less on interest rates and credit risk, so they steady revenue through the rate cycle and need little capital.' }
      ]
    },
    'accounts-and-ledgers': {
      facts: [
        ['Sub-ledger', 'The detailed record per customer account: balance, product, rate, transactions'],
        ['General ledger (GL)', 'Totals by account type (control accounts) from which the financial statements are built'],
        ['Double entry', 'Every posting has equal debits and credits, so the books always balance'],
        ['Accrual', 'Recording interest day by day as it is earned or owed, even before it is paid'],
        ['Reconciliation', 'Checking that sub-ledger totals equal the GL control accounts, usually every end of day']
      ],
      pitfalls: [
        'Thinking of deposits from the customer\'s view: for the bank, a customer\'s deposit is a liability, so it increases with a credit.',
        'Fixing a break by editing a balance directly. Corrections are always new, approved entries that leave an audit trail.',
        'Letting interfaces post to the GL without a matching sub-ledger posting: the classic source of breaks.'
      ],
      uses: [
        'Core banking migrations reconcile every account and GL line between the old and new system before go-live.',
        'Finance teams close the books daily, monthly and yearly from the GL.',
        'Auditors sample journal entries and check that each one balances and is authorised.'
      ],
      interview: [
        { q: 'A customer deposits cash. What is the journal entry for the bank?', a: 'Debit cash (an asset rises) and credit the customer\'s deposit account (a liability rises), for the same amount.' },
        { q: 'What is an end-of-day break and how do you handle it?', a: 'A difference between the sub-ledger total and its GL control account. Find the cause (for example a failed or duplicate interface posting), post an approved correcting entry, and fix the root cause.' }
      ]
    }
  });
})();
