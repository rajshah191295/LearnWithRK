/* Banking track: Intermediate lessons (level 'mid').
 * Core processes, systems, data and KPIs: the loan lifecycle, core banking architecture (the track's sample
 * architecture diagram), payments and clearing, and a KPI dashboard.
 * Same conventions as core.js: notes lines found by key, every step paints its full end state, numbers from
 * fixed data with checks that throw, sentences with numbers built with f('text {0}', value).
 * People, companies and figures are fictional examples. General education, not financial advice.
 * CSS: kit classes bnk- in core.css; this level's ids and classes bnm- in intermediate.css. */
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

  /* ======================= 1. The loan lifecycle ======================= */
  var LN_P = 12000000, LN_BP = 240, LN_N = 60;             /* principal ¥, annual rate (bp), months */
  var LN_R = LN_BP / 10000 / 12;
  var LN_PMT = Math.round(LN_P * LN_R / (1 - Math.pow(1 + LN_R, -LN_N)));
  var LN_ROWS = (function () {
    var b = LN_P, out = [];
    for (var m = 1; m <= 3; m++) { var it = Math.round(b * LN_R), pr = LN_PMT - it; b -= pr; out.push([m, it, pr, b]); }
    return out;
  })();
  var LN_TINT = LN_PMT * LN_N - LN_P;
  /* scorecard: [factor, points, tone] */
  var LN_SC = [['Years in business: 8', 25, 'blue'], ['Debt service cover: 1.6×', 30, 'green'], ['Clean repayment history', 20, 'purple'], ['Collateral: equipment', 10, 'amber']];
  var LN_SCORE = sum(LN_SC.map(function (r) { return r[1]; }));
  /* arrears buckets for Kaede Bank's whole loan book (¥ billion) */
  var LN_BK = [['Current', 600, 'green'], ['1–30 days late', 25, 'blue'], ['31–60 days', 10, 'amber'], ['61–90 days', 6, 'amber'], ['90+ days', 9, 'red']];
  var LN_BOOK = sum(LN_BK.map(function (r) { return r[1]; }));
  var LN_NPL = (100 * LN_BK[4][1] / LN_BOOK).toFixed(1);
  if (LN_PMT !== 212440 || LN_ROWS[0][1] !== 24000 || LN_ROWS[0][3] !== 11811560 || LN_ROWS[2][3] !== 11433548 || LN_TINT !== 746400 ||
    LN_SCORE !== 85 || LN_BOOK !== 650 || LN_NPL !== '1.4') throw new Error('loan-lifecycle: data');
  var ln = notes('loan-lifecycle', [
    ['h1', '# The loan lifecycle'],
    ['flow', 'Apply → check → score → approve → disburse → repay'],
    ['b1', ''],
    ['h2', '# Hinode Bakery (fictional) · business loan'],
    ['ask', f('¥{0} · {1} months · {2}% a year', num(LN_P), LN_N, (LN_BP / 100).toFixed(1))],
    ['chk', 'Check: identity, financial statements, credit history'],
    ['sc', f('Score {0} / 100 · 70+ approve · 50–69 refer · <50 decline', LN_SCORE)],
    ['dis', 'Disburse: Dr loan / Cr customer\'s account'],
    ['pmt', f('Equal monthly payment ¥{0}', num(LN_PMT))],
    ['b2', ''],
    ['h3', '# When payments stop'],
    ['arr', 'Arrears buckets: 1–30 · 31–60 · 61–90 · 90+ days'],
    ['npl', f('90+ days or unlikely to pay = non-performing ({0}%)', LN_NPL)],
    ['col', 'Collections, restructuring, recovery or write-off'],
    ['b3', ''],
    ['jp', '# 融資 · 審査 · 延滞 · 不良債権']
  ]);
  var LN_ST = [['Apply', 'gray'], ['Check', 'blue'], ['Score', 'purple'], ['Approve', 'green'], ['Disburse', 'green'], ['Repay', 'blue'], ['Arrears', 'red']];
  var LN_S = ids('bnm-ln-s', 7), LN_SW = ids('bnm-ln-sw', 6), LN_SL = ids('bnm-ln-sl', 4), LN_SB = ids('bnm-ln-sb', 4),
    LN_BL = ids('bnm-ln-bl', 5), LN_BB = ids('bnm-ln-bb', 5);
  var LN_ALL = LN_S.concat(LN_SL, LN_SB, LN_BL, LN_BB, ['bnm-ln-app', 'bnm-ln-tot', 'bnm-ln-bank', 'bnm-ln-cust', 'bnm-ln-tbl', 'bnm-ln-bh',
    'bnm-ln-npl', 'bnm-ln-nt', 'bnm-ln-moral']);
  var LN_PIPE = LN_S.join(' ') + ' bnm-ln-nt';
  var lnOn = function (a, k) { mark(a, LN_S, k < 0 ? [] : ['bnm-ln-s' + k], 'bnk-on'); };
  var lnTbl = function () {
    return hd(f('Repayment schedule · ¥{0} a month', num(LN_PMT))) + '<div class="bnk-tbl"><table><tr><th>' + 'Month' + '</th><th class="n">' + 'Interest' +
      '</th><th class="n">' + 'Principal' + '</th><th class="n">' + 'Balance' + '</th></tr>' +
      LN_ROWS.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="n">' + num(r[1]) + '</td><td class="n">' + num(r[2]) + '</td><td class="n">' + num(r[3]) + '</td></tr>'; }).join('') +
      '<tr><td>…</td><td class="n">…</td><td class="n">…</td><td class="n">…</td></tr><tr><td>' + LN_N + '</td><td></td><td></td><td class="n">0</td></tr></table></div>';
  };
  S.push({
    level: 'mid', id: 'loan-lifecycle', title: 'The Loan Lifecycle', pillar: 'Lending', file: 'loan-lifecycle.md',
    tag: 'A loan moves from <b>application</b> through <b>credit decision</b> and repayment, and sometimes into <b>arrears</b>.',
    code: ln.code,
    html: svg(range(6).map(function (k) { var x = 20 + k * 110 + 98; return wire('bnm-ln-sw' + k, 'M ' + x + ' 38 L ' + (x + 10) + ' 38', {}); }).join('')) +
      LN_ST.map(function (s, k) { return I('bnm-ln-s' + k, 20 + k * 110, 16, '<b>' + s[0] + '</b>', { w: 98, h: 44, cls: 'bnk-box ' + s[1] + ' hidden' }); }).join('') +
      I('bnm-ln-app', 20, 84, hd('Application') + li('<b>Hinode Bakery</b>, a family bakery, 8 years trading') +
        li(f('Asks for <b>¥{0}</b> over {1} months for a new oven line', num(LN_P), LN_N)), { w: 460, cls: 'card gray hidden' }) +
      LN_SC.map(function (r, k) {
        return I('bnm-ln-sl' + k, 0, 92 + k * 38, r[0], { w: 220, h: 30, cls: 'bnk-blab hidden' }) +
          I('bnm-ln-sb' + k, 230, 92 + k * 38, '<span>' + r[1] + '</span>', { w: r[1] * 7, h: 30, cls: 'bnk-bar ' + r[2] + ' hidden' });
      }).join('') +
      I('bnm-ln-tot', 20, 252, '', { w: 460, cls: 'bnk-tag green hidden' }) +
      I('bnm-ln-bank', 20, 100, '<b>Kaede Bank</b><small>loan account opened</small>', { w: 150, h: 60, cls: 'bnk-box purple hidden' }) +
      I('bnm-ln-cust', 330, 100, '<b>Hinode Bakery</b><small>current account</small>', { w: 150, h: 60, cls: 'bnk-box blue hidden' }) +
      I('bnm-ln-tbl', 20, 84, '', { w: 460, cls: 'card blue hidden' }) +
      I('bnm-ln-bh', 20, 76, f('Kaede Bank loan book by days late · total {0} (¥ bn)', LN_BOOK), { w: 460, cls: 'bnk-cap hidden' }) +
      LN_BK.map(function (r, k) {
        return I('bnm-ln-bl' + k, 0, 104 + k * 40, r[0], { w: 130, h: 32, cls: 'bnk-blab hidden' }) +
          I('bnm-ln-bb' + k, 140, 104 + k * 40, '<span>' + r[1] + '</span>', { w: Math.max(40, Math.round(r[1] * 0.5)), h: 32, cls: 'bnk-bar ' + r[2] + ' hidden' });
      }).join('') +
      I('bnm-ln-npl', 20, 320, '<small>Non-performing loan ratio</small><b>' + LN_NPL + '%</b><i>' + f('{0} ÷ {1}', LN_BK[4][1], LN_BOOK) + '</i>', { w: 220, cls: 'bnk-kpi red hidden' }) +
      I('bnm-ln-nt', 506, 84, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnm-ln-moral', 0, 404, 800, 'Lend carefully, watch every payment, act early on arrears'),
    steps: [
      { line: ln.at('h1', 'flow', 'h2', 'ask'), say: f('Hinode Bakery applies for a <b>¥{0}</b> loan. Every loan follows the same lifecycle.', num(LN_P)), run: function (a) {
        lnOn(a, 0);
        a.text('bnm-ln-nt', hd('Apply') + li('Through a branch, a relationship manager or online.') + li('The bank collects the purpose, amount, term and documents.'));
        paint(a, LN_ALL, LN_PIPE + ' bnm-ln-app');
        wires(a, LN_SW, LN_SW.join(' '));
      }, wait: 3600 },
      { line: ln.at('chk'), say: '<b>Check</b>: confirm who the customer is (KYC), read three years of accounts and look at past repayment records.', run: function (a) {
        lnOn(a, 1);
        a.text('bnm-ln-nt', hd('Check') + li('<b>KYC</b>: identity, owners, business purpose.') + li('<b>Financials</b>: sales, profit, existing debt.') +
          li('In Japan many small-business loans also carry a guarantee from a public <b>credit guarantee corporation</b> (信用保証協会).'));
        paint(a, LN_ALL, LN_PIPE + ' bnm-ln-app');
        wires(a, LN_SW, LN_SW.join(' '));
      }, wait: 4000 },
      { line: ln.at('sc'), say: f('A <b>scorecard</b> turns the facts into points: <b>{0}</b> out of 100, in the approve band.', LN_SCORE), run: function (a) {
        lnOn(a, 2);
        a.text('bnm-ln-tot', f('Score {0} / 100 → approve band (70+)', LN_SCORE));
        a.text('bnm-ln-nt', hd('Score') + li('Each factor adds points; cut-offs decide approve, refer to a person, or decline.') +
          li('Scorecards make decisions consistent and explainable. These weights are illustrative.'));
        paint(a, LN_ALL, LN_PIPE + ' ' + LN_SL.concat(LN_SB).join(' ') + ' bnm-ln-tot');
        wires(a, LN_SW, LN_SW.join(' '));
      }, wait: 4000 },
      { line: ln.at('sc'), say: 'Someone with enough <b>lending authority</b> approves it, with conditions: rate, term, collateral and reporting.', run: function (a) {
        lnOn(a, 3);
        a.text('bnm-ln-tot', f('Score {0} / 100 → approve band (70+)', LN_SCORE));
        a.text('bnm-ln-nt', hd('Approve') + li('Small loans: a branch manager. Large ones: a credit committee at head office.') +
          li('The decision and its reasons are recorded for audit.'));
        paint(a, LN_ALL, LN_PIPE + ' ' + LN_SL.concat(LN_SB).join(' ') + ' bnm-ln-tot');
        wires(a, LN_SW, LN_SW.join(' '));
        a.flash('bnm-ln-s3');
      }, wait: 3800 },
      { line: ln.at('dis'), say: f('<b>Disburse</b>: the core system opens a loan account and credits ¥{0} to the bakery\'s current account.', num(LN_P)), run: function (a) {
        lnOn(a, 4);
        a.text('bnm-ln-nt', hd('Disburse') + li('Debit <b>loan</b> (an asset for the bank), credit the customer\'s <b>deposit</b> (a liability).') +
          li('The money usually leaves soon, paid to the oven supplier.'));
        paint(a, LN_ALL, LN_PIPE + ' bnm-ln-bank bnm-ln-cust');
        wires(a, LN_SW, LN_SW.join(' '));
        a.send('bnm-ln-bank', 'bnm-ln-cust', f('¥{0}', num(LN_P)));
      }, wait: 3800 },
      { line: ln.at('pmt'), say: f('<b>Repay</b>: ¥{0} a month. Early payments are mostly interest; the principal share grows each month. Total interest: ¥{1}.', num(LN_PMT), num(LN_TINT)), run: function (a) {
        lnOn(a, 5);
        a.text('bnm-ln-tbl', lnTbl());
        a.text('bnm-ln-nt', hd('Repay') + li(f('Month 1 interest: ¥{0} × {1}% ÷ 12 = ¥{2}', num(LN_P), (LN_BP / 100).toFixed(1), num(LN_ROWS[0][1]))) +
          li('The core system collects each payment by direct debit and splits it into interest and principal.'));
        paint(a, LN_ALL, LN_PIPE + ' bnm-ln-tbl');
        wires(a, LN_SW, LN_SW.join(' '));
      }, wait: 4200 },
      { line: ln.at('h3', 'arr'), say: 'Across the whole book, some payments arrive late. Loans are grouped by <b>days past due</b> into arrears buckets.', run: function (a) {
        lnOn(a, 6);
        a.text('bnm-ln-nt', hd('Arrears') + li('A missed payment moves a loan from <b>current</b> to <b>1–30 days</b>.') +
          li('Most late payers catch up; each later bucket is more likely to end in a loss.'));
        paint(a, LN_ALL, LN_PIPE + ' bnm-ln-bh ' + LN_BL.concat(LN_BB).join(' '));
        wires(a, LN_SW, LN_SW.join(' '));
      }, wait: 4000 },
      { line: ln.at('npl'), say: f('Loans <b>90+ days</b> past due (or unlikely to pay) are <b>non-performing</b>: {0} of {1}, an NPL ratio of <b>{2}%</b>.', LN_BK[4][1], LN_BOOK, LN_NPL), run: function (a) {
        lnOn(a, 6);
        a.text('bnm-ln-nt', hd('Non-performing') + li('The 90-day line is the common international definition.') +
          li('Japan\'s disclosure categories also count borrowers judged unlikely to pay, even if not yet 90 days late.'));
        paint(a, LN_ALL, LN_PIPE + ' bnm-ln-bh ' + LN_BL.concat(LN_BB).join(' ') + ' bnm-ln-npl');
        wires(a, LN_SW, LN_SW.join(' '));
        a.flash('bnm-ln-bb4');
      }, wait: 4200 },
      { line: ln.at('col', 'jp'), say: 'Then <b>collections</b>: reminders, a new payment plan, selling collateral, or a write-off. In Japanese: 融資, 審査, 延滞, 不良債権.', run: function (a) {
        lnOn(a, -1);
        a.text('bnm-ln-nt', hd('In Japanese') + li(jp('融資', 'yuushi', 'lending')) + li(jp('審査', 'shinsa', 'credit review')) +
          li(jp('延滞', 'entai', 'arrears')) + li(jp('不良債権', 'furyou saiken', 'non-performing loan')));
        paint(a, LN_ALL, LN_PIPE + ' bnm-ln-bh ' + LN_BL.concat(LN_BB).join(' ') + ' bnm-ln-npl bnm-ln-moral');
        wires(a, LN_SW, LN_SW.join(' '));
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Core banking systems (sample architecture) ======================= */
  var CB_CH = [['Branch', 'gray'], ['ATM', 'gray'], ['Internet & app', 'blue'], ['Partner APIs', 'purple']];
  var CB_CO = [['CIF', 'customers'], ['Deposits', 'accounts'], ['Loans', 'schedules'], ['GL', 'ledger']];
  var CB_SU = [['Payments hub', 'purple'], ['Cards', 'blue'], ['AML monitoring', 'red'], ['CRM', 'green']];
  var CB_DA = [['Data warehouse', 'amber'], ['Regulatory reports', 'amber']];
  var CB_EOD = ['Accrue interest', 'Post fees and charges', 'Update the GL', 'Statements and reports', 'Roll the business date'];
  if (CB_CH.length !== 4 || CB_CO.length !== 4 || CB_SU.length !== 4 || CB_EOD.length !== 5) throw new Error('core-banking-architecture: data');
  var cb = notes('core-banking-architecture', [
    ['h1', '# Core banking: the system of record'],
    ['ch', 'Channels: branch, ATM, internet & app, partner APIs'],
    ['int', 'Integration layer: API gateway, ESB, message queues'],
    ['core', 'Core: CIF, deposits, loans, general ledger'],
    ['sur', 'Around it: payments hub, cards, AML, CRM'],
    ['dat', 'Data: warehouse, regulatory reporting'],
    ['b1', ''],
    ['h2', '# Two rhythms'],
    ['on', 'Online (day): each transaction posted in real time'],
    ['eod', 'End-of-day batch: interest, fees, GL, statements'],
    ['b2', ''],
    ['h3', '# Japanese system names'],
    ['jk', '勘定系 kanjoukei · core accounts'],
    ['jt', '対外系 taigaikei · external links (Zengin, cards)'],
    ['jj', '情報系 jouhoukei · data and analytics'],
    ['jc', 'チャネル系 · channels']
  ]);
  var CB_C = ids('bnm-cb-c', 4), CB_K = ids('bnm-cb-k', 4), CB_U = ids('bnm-cb-u', 4), CB_D = ids('bnm-cb-d', 2), CB_W = ids('bnm-cb-w', 6);
  var CB_ALL = CB_C.concat(CB_K, CB_U, CB_D, ['bnm-cb-gw', 'bnm-cb-core', 'bnm-cb-eod', 'bnm-cb-mode', 'bnm-cb-nt', 'bnm-cb-moral',
    'bnm-cb-l0', 'bnm-cb-l1', 'bnm-cb-l2', 'bnm-cb-l3']);
  var CB_LBL = 'bnm-cb-l0 bnm-cb-l1 bnm-cb-l2 bnm-cb-l3';
  var cbLabels = function (a, jpOn) {
    a.text('bnm-cb-l0', jpOn ? 'チャネル系' : 'Channels');
    a.text('bnm-cb-l1', jpOn ? '勘定系' : 'Core banking');
    a.text('bnm-cb-l2', jpOn ? '対外系 · 周辺系' : 'Surrounding systems');
    a.text('bnm-cb-l3', jpOn ? '情報系' : 'Data');
  };
  S.push({
    level: 'mid', id: 'core-banking-architecture', title: 'Core Banking Systems', pillar: 'Systems', file: 'architecture.md',
    tag: 'The <b>core banking system</b> holds every account and balance; channels and other systems connect to it through an <b>integration layer</b>.',
    code: cb.code,
    html: svg(
      wire('bnm-cb-w0', 'M 130 160 L 156 160', {}) + wire('bnm-cb-w1', 'M 256 160 L 286 160', {}) +
      wire('bnm-cb-w2', 'M 486 96 L 526 96', {}) + wire('bnm-cb-w3', 'M 486 150 L 526 150', {}) +
      wire('bnm-cb-w4', 'M 486 204 L 526 204', {}) + wire('bnm-cb-w5', 'M 386 256 L 386 284', { cls: 'dashed' })) +
      I('bnm-cb-l0', 16, 36, '', { w: 120, cls: 'bnk-cap bnk-c hidden' }) +
      CB_CH.map(function (c, k) { return I('bnm-cb-c' + k, 16, 64 + k * 50, '<b>' + c[0] + '</b>', { w: 114, h: 40, cls: 'bnk-box ' + c[1] + ' hidden' }); }).join('') +
      I('bnm-cb-gw', 158, 64, '<b>Integration layer</b><small>API gateway · ESB · queues</small>', { w: 96, h: 190, cls: 'bnk-box blue hidden' }) +
      I('bnm-cb-l1', 288, 36, '', { w: 198, cls: 'bnk-cap bnk-c hidden' }) +
      I('bnm-cb-core', 288, 64, '', { w: 198, h: 190, cls: 'bnm-region hidden' }) +
      CB_CO.map(function (c, k) {
        return I('bnm-cb-k' + k, 298 + (k % 2) * 92, 76 + Math.floor(k / 2) * 88, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', { w: 86, h: 76, cls: 'bnk-box green hidden' });
      }).join('') +
      I('bnm-cb-l2', 528, 36, '', { w: 252, cls: 'bnk-cap bnk-c hidden' }) +
      CB_SU.map(function (c, k) {
        return I('bnm-cb-u' + k, 528 + (k % 2) * 128, 64 + Math.floor(k / 2) * 72, '<b>' + c[0] + '</b>', { w: 122, h: 62, cls: 'bnk-box ' + c[1] + ' hidden' });
      }).join('') +
      I('bnm-cb-l3', 288, 262, '', { w: 198, cls: 'bnk-cap bnk-c hidden' }) +
      CB_D.map(function (id, k) { return I(id, 288 + k * 102, 286, '<b>' + CB_DA[k][0] + '</b>', { w: 96, h: 46, cls: 'bnk-box amber hidden' }); }).join('') +
      I('bnm-cb-mode', 528, 210, '', { w: 252, cls: 'bnk-tag hidden' }) +
      I('bnm-cb-eod', 528, 104, '', { w: 252, cls: 'card amber hidden' }) +
      I('bnm-cb-nt', 16, 346, '', { w: 764, cls: 'card gray bnk-side bnm-wide hidden' }) +
      moral('bnm-cb-moral', 0, 404, 800, 'One system of record, many systems around it'),
    steps: [
      { line: cb.at('h1', 'ch'), say: 'Customers reach the bank through <b>channels</b>: branches, ATMs, the app and partner APIs.', run: function (a) {
        cbLabels(a, false);
        a.text('bnm-cb-nt', li('Channels are what customers see. They hold <b>no balances</b> of their own: every request goes to the core.'));
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-nt');
        wires(a, CB_W, '');
      }, wait: 3400 },
      { line: cb.at('int'), say: 'An <b>integration layer</b> (API gateway, ESB, message queues) checks, routes and translates every request.', run: function (a) {
        cbLabels(a, false);
        a.text('bnm-cb-nt', li('It shields the old core from many new channels: authentication, rate limits, format conversion, logging.'));
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-gw bnm-cb-nt');
        wires(a, CB_W, 'bnm-cb-w0');
        a.send('bnm-cb-c2', 'bnm-cb-gw', 'request');
      }, wait: 3600 },
      { line: cb.at('core'), say: 'The <b>core</b> is the system of record: customer files (CIF), deposit and loan accounts, and the general ledger.', run: function (a) {
        cbLabels(a, false);
        a.text('bnm-cb-nt', li('Many cores are decades-old mainframe COBOL systems, very reliable and very hard to change.'));
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-gw bnm-cb-l1 bnm-cb-core ' + CB_K.join(' ') + ' bnm-cb-nt');
        wires(a, CB_W, 'bnm-cb-w0 bnm-cb-w1');
        a.send('bnm-cb-gw', 'bnm-cb-k1', 'post');
        a.later(700, function () { a.send('bnm-cb-k1', 'bnm-cb-k3', 'GL'); });
      }, wait: 4000 },
      { line: cb.at('sur'), say: 'Around the core sit specialist systems: a <b>payments hub</b> to clearing networks, cards, <b>AML monitoring</b> and CRM.', run: function (a) {
        cbLabels(a, false);
        a.text('bnm-cb-nt', li('Each connects through interfaces. A single transfer may touch the app, gateway, core, payments hub and AML checks.'));
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-gw bnm-cb-l1 bnm-cb-core ' + CB_K.join(' ') + ' bnm-cb-l2 ' + CB_U.join(' ') + ' bnm-cb-nt');
        wires(a, CB_W, 'bnm-cb-w0 bnm-cb-w1 bnm-cb-w2 bnm-cb-w3 bnm-cb-w4');
        a.send('bnm-cb-core', 'bnm-cb-u0', 'transfer');
      }, wait: 4000 },
      { line: cb.at('h2', 'on'), say: 'By day the core runs <b>online</b>: each withdrawal or transfer is posted at once, so balances are always current.', run: function (a) {
        cbLabels(a, false);
        a.text('bnm-cb-mode', '☀ Online · real-time posting');
        a.move('bnm-cb-mode', 528, 210);
        tone(a, 'bnm-cb-mode', 'blue');
        a.text('bnm-cb-nt', li('Online processing needs very high availability: an outage stops ATMs, transfers and the app together.'));
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-gw bnm-cb-l1 bnm-cb-core ' + CB_K.join(' ') + ' bnm-cb-l2 bnm-cb-u0 bnm-cb-u1 bnm-cb-mode bnm-cb-nt');
        wires(a, CB_W, 'bnm-cb-w0 bnm-cb-w1 bnm-cb-w2');
        a.send('bnm-cb-c1', 'bnm-cb-gw', '¥');
      }, wait: 3800 },
      { line: cb.at('eod'), say: 'At night the <b>end-of-day batch</b> runs: interest, fees, ledger updates, statements, and the business date moves on.', run: function (a) {
        cbLabels(a, false);
        a.text('bnm-cb-mode', '☾ End-of-day batch');
        a.move('bnm-cb-mode', 528, 64);
        tone(a, 'bnm-cb-mode', 'amber');
        a.text('bnm-cb-eod', CB_EOD.map(function (t, k) { return '<div class="bnm-eodl">' + (k + 1) + '. ' + t + '</div>'; }).join(''));
        a.text('bnm-cb-nt', li('If the batch overruns, the next morning\'s services can start late. Batch windows are watched closely.'));
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-gw bnm-cb-l1 bnm-cb-core ' + CB_K.join(' ') + ' bnm-cb-mode bnm-cb-eod bnm-cb-nt');
        wires(a, CB_W, 'bnm-cb-w0 bnm-cb-w1');
      }, wait: 4200 },
      { line: cb.at('dat'), say: 'Batch output feeds the <b>data warehouse</b> and <b>regulatory reports</b>, where analysis happens without slowing the core.', run: function (a) {
        cbLabels(a, false);
        a.text('bnm-cb-nt', li('Reports to the regulator, risk models and dashboards all read from this copy of the data, not from the live core.'));
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-gw bnm-cb-l1 bnm-cb-core ' + CB_K.join(' ') + ' bnm-cb-l2 ' + CB_U.join(' ') + ' bnm-cb-l3 ' + CB_D.join(' ') + ' bnm-cb-nt');
        wires(a, CB_W, CB_W.join(' '));
        a.send('bnm-cb-core', 'bnm-cb-d0', 'extract');
      }, wait: 4000 },
      { line: cb.at('h3', 'jk', 'jt', 'jj', 'jc'), say: 'Japanese banks name these layers: <b>勘定系</b> for the core, <b>対外系</b> for external links, <b>情報系</b> for data, and チャネル系 for channels.', run: function (a) {
        cbLabels(a, true);
        a.text('bnm-cb-nt', li('You will hear these words in every Japanese banking IT project, from proposals to test plans.'));
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-gw bnm-cb-l1 bnm-cb-core ' + CB_K.join(' ') + ' bnm-cb-l2 ' + CB_U.join(' ') + ' bnm-cb-l3 ' + CB_D.join(' ') + ' bnm-cb-nt');
        wires(a, CB_W, CB_W.join(' '));
      }, wait: 4200 },
      { line: cb.at('h1', 'core'), say: 'The core is the single <b>system of record</b>. Everything else reads from it or sends postings to it.', run: function (a) {
        cbLabels(a, false);
        paint(a, CB_ALL, CB_C.join(' ') + ' bnm-cb-l0 bnm-cb-gw bnm-cb-l1 bnm-cb-core ' + CB_K.join(' ') + ' bnm-cb-l2 ' + CB_U.join(' ') + ' bnm-cb-l3 ' + CB_D.join(' ') + ' bnm-cb-moral');
        wires(a, CB_W, CB_W.join(' '));
        a.flash('bnm-cb-core');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Payments and clearing ======================= */
  var PC_AMT = 80000;
  /* the day's interbank payments, ¥ million: [from, to, amount]; banks 0 Kaede, 1 Minato, 2 Hikari */
  var PC_BANKS = ['Kaede Bank', 'Minato Bank', 'Hikari Bank'];
  var PC_FL = [[0, 1, 500], [1, 0, 300], [0, 2, 200], [2, 0, 350], [1, 2, 400], [2, 1, 150]];
  var PC_GROSS = sum(PC_FL.map(function (r) { return r[2]; }));
  var PC_NET = range(3).map(function (b) { return sum(PC_FL.map(function (r) { return (r[1] === b ? r[2] : 0) - (r[0] === b ? r[2] : 0); })); });
  var PC_IN0 = sum(PC_FL.map(function (r) { return r[1] === 0 ? r[2] : 0; })), PC_OUT0 = sum(PC_FL.map(function (r) { return r[0] === 0 ? r[2] : 0; }));
  var PC_MOVED = sum(PC_NET.filter(function (v) { return v > 0; }));
  var PC_SAVE = Math.round(100 * (1 - PC_MOVED / PC_GROSS));
  if (PC_GROSS !== 1900 || PC_NET[0] !== -50 || PC_NET[1] !== -50 || PC_NET[2] !== 100 || sum(PC_NET) !== 0 || PC_MOVED !== 100 || PC_IN0 !== 650 || PC_OUT0 !== 700 || PC_SAVE !== 95) throw new Error('payments-and-clearing: data');
  var pc = notes('payments-and-clearing', [
    ['h1', '# A domestic transfer'],
    ['s1', f('Ito (Kaede Bank) sends ¥{0} to Yamada (Minato Bank)', num(PC_AMT))],
    ['s2', '1. Kaede debits Ito\'s account'],
    ['s3', '2. A message goes through the clearing system'],
    ['s4', '3. Minato credits Yamada, usually within seconds'],
    ['s5', '4. Later the banks settle with each other'],
    ['b1', ''],
    ['h2', '# Clearing and settlement'],
    ['clr', 'Clearing: exchange and match payment messages'],
    ['set', 'Settlement: move money between banks\' central-bank accounts'],
    ['net', f('Netting: gross {0} → net {1} (¥ million), {2}% less', num(PC_GROSS), PC_MOVED, PC_SAVE)],
    ['b2', ''],
    ['h3', '# Two settlement designs'],
    ['dns', 'Deferred net: less liquidity, risk until settled'],
    ['rtgs', 'RTGS: each payment settled at once, needs more cash'],
    ['b3', ''],
    ['h4', '# In Japan'],
    ['zg', '全銀システム Zengin: domestic interbank transfers'],
    ['boj', '日銀ネット BOJ-NET: settlement in BOJ current accounts'],
    ['mt', 'モアタイム More Time (2018): 24/7 at participating banks']
  ]);
  var PC_POS = [[20, 40], [330, 40], [175, 150]];
  var PC_B = ids('bnm-pc-b', 3), PC_NT = ids('bnm-pc-n', 3);
  var PC_ALL = PC_B.concat(PC_NT, ['bnm-pc-ito', 'bnm-pc-yam', 'bnm-pc-clr', 'bnm-pc-boj', 'bnm-pc-owe', 'bnm-pc-tbl', 'bnm-pc-side', 'bnm-pc-moral']);
  var PC_W = ['bnm-pc-w0', 'bnm-pc-w1', 'bnm-pc-w2', 'bnm-pc-w3', 'bnm-pc-w4'];
  var pcBank = function (a, k, sub, t) { a.text('bnm-pc-b' + k, '<b>' + PC_BANKS[k] + '</b><small>' + sub + '</small>'); tone(a, 'bnm-pc-b' + k, t); };
  var pcBanks2 = function (a, s0, s1) { pcBank(a, 0, s0, 'blue'); pcBank(a, 1, s1, 'green'); };
  var pcTbl = function () {
    return hd('Today\'s payments between three banks (¥ million)') + '<div class="bnk-tbl"><table><tr><th>' + 'From' + '</th><th>' + 'To' + '</th><th class="n">' + 'Amount' + '</th></tr>' +
      PC_FL.map(function (r) { return '<tr><td>' + PC_BANKS[r[0]] + '</td><td>' + PC_BANKS[r[1]] + '</td><td class="n">' + r[2] + '</td></tr>'; }).join('') +
      '<tr class="bnk-hl"><td colspan="2">' + 'Gross total' + '</td><td class="n">' + num(PC_GROSS) + '</td></tr></table></div>';
  };
  var pcNet = function (a) {
    PC_NET.forEach(function (v, k) {
      a.text('bnm-pc-n' + k, f('{0}: {1}', PC_BANKS[k], (v > 0 ? '+' : '') + v));
      tone(a, 'bnm-pc-n' + k, v > 0 ? 'green' : 'red');
    });
  };
  S.push({
    level: 'mid', id: 'payments-and-clearing', title: 'Payments and Clearing', pillar: 'Payments', file: 'payments.md',
    tag: 'Your transfer arrives in seconds, but the <b>banks settle</b> with each other later, often as one <b>net</b> amount.',
    code: pc.code,
    html: svg(wire('bnm-pc-w0', 'M 170 100 L 222 150', {}) + wire('bnm-pc-w1', 'M 278 150 L 330 100', {}) +
      wire('bnm-pc-w2', 'M 250 210 L 250 262', { cls: 'dashed' }) + wire('bnm-pc-w3', 'M 95 104 L 95 286', { cls: 'dashed' }) +
      wire('bnm-pc-w4', 'M 405 104 L 405 286', { cls: 'dashed' })) +
      PC_B.map(function (id, k) { return I(id, PC_POS[k][0], PC_POS[k][1], '', { w: 150, h: 60, cls: 'bnk-box hidden' }); }).join('') +
      I('bnm-pc-ito', 20, 0, '👤 Ito', { w: 150, cls: 'bnk-tag blue hidden' }) +
      I('bnm-pc-yam', 330, 0, '👤 Yamada', { w: 150, cls: 'bnk-tag green hidden' }) +
      I('bnm-pc-clr', 175, 150, '<b>Clearing</b><small>Zengin system</small>', { w: 150, h: 60, cls: 'bnk-box purple hidden' }) +
      I('bnm-pc-boj', 20, 290, '<b>Central bank current accounts</b><small>Bank of Japan</small>', { w: 460, h: 56, cls: 'bnk-box amber hidden' }) +
      I('bnm-pc-owe', 120, 226, '', { w: 260, cls: 'bnk-tag red hidden' }) +
      I('bnm-pc-tbl', 20, 40, '', { w: 460, cls: 'card gray hidden' }) +
      PC_NT.map(function (id, k) { return I(id, 20 + k * 158, 360, '', { w: 146, cls: 'bnk-tag hidden' }); }).join('') +
      I('bnm-pc-side', 506, 40, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnm-pc-moral', 0, 404, 800, 'Customers see seconds; banks settle the net'),
    steps: [
      { line: pc.at('h1', 's1', 's2'), say: f('Ito sends <b>¥{0}</b> from Kaede Bank to Yamada at Minato Bank. First Kaede checks the balance and <b>debits</b> Ito.', num(PC_AMT)), run: function (a) {
        pcBanks2(a, f('Ito −¥{0}', num(PC_AMT)), 'waiting');
        a.text('bnm-pc-side', hd('1 · Debit') + li('Kaede checks funds, limits and fraud rules, then posts the debit in its core system.'));
        paint(a, PC_ALL, 'bnm-pc-b0 bnm-pc-b1 bnm-pc-ito bnm-pc-yam bnm-pc-side');
        wires(a, PC_W, '');
        a.send('bnm-pc-ito', 'bnm-pc-b0', f('¥{0}', num(PC_AMT)));
      }, wait: 3800 },
      { line: pc.at('s3', 'clr'), say: 'Kaede sends a payment message to the <b>clearing system</b>, which checks it and passes it to Minato.', run: function (a) {
        pcBanks2(a, f('Ito −¥{0}', num(PC_AMT)), 'message received');
        a.text('bnm-pc-side', hd('2 · Clearing') + li('<b>Clearing</b> = exchanging and matching payment messages between banks.') +
          li('In Japan, domestic transfers between banks go through the <b>Zengin system</b> (全銀システム).'));
        paint(a, PC_ALL, 'bnm-pc-b0 bnm-pc-b1 bnm-pc-ito bnm-pc-yam bnm-pc-clr bnm-pc-side');
        wires(a, PC_W, 'bnm-pc-w0 bnm-pc-w1');
        a.send('bnm-pc-b0', 'bnm-pc-clr', 'msg');
        a.later(700, function () { a.send('bnm-pc-clr', 'bnm-pc-b1', 'msg'); });
      }, wait: 4000 },
      { line: pc.at('s4'), say: f('Minato <b>credits</b> Yamada straight away. Yamada can spend the ¥{0} now, though no money has moved between the banks yet.', num(PC_AMT)), run: function (a) {
        pcBanks2(a, f('Ito −¥{0}', num(PC_AMT)), f('Yamada +¥{0}', num(PC_AMT)));
        a.text('bnm-pc-side', hd('3 · Credit') + li('The customer experience ends here: money arrives in seconds.') +
          li('Minato is trusting that Kaede will pay it later.'));
        paint(a, PC_ALL, 'bnm-pc-b0 bnm-pc-b1 bnm-pc-ito bnm-pc-yam bnm-pc-clr bnm-pc-side');
        wires(a, PC_W, 'bnm-pc-w0 bnm-pc-w1');
        a.send('bnm-pc-b1', 'bnm-pc-yam', f('¥{0}', num(PC_AMT)));
      }, wait: 3800 },
      { line: pc.at('s5', 'set'), say: '<b>Settlement</b> is when Kaede actually pays Minato, by moving money between their accounts at the <b>central bank</b>.', run: function (a) {
        pcBanks2(a, f('Ito −¥{0}', num(PC_AMT)), f('Yamada +¥{0}', num(PC_AMT)));
        a.text('bnm-pc-owe', f('Kaede owes Minato ¥{0}', num(PC_AMT)));
        a.text('bnm-pc-side', hd('4 · Settlement') + li('Banks hold <b>current accounts</b> at the central bank, like customers hold accounts at a bank.') +
          li('Until settlement, the receiving bank carries a small credit risk on the sender.'));
        paint(a, PC_ALL, 'bnm-pc-b0 bnm-pc-b1 bnm-pc-ito bnm-pc-yam bnm-pc-clr bnm-pc-boj bnm-pc-owe bnm-pc-side');
        wires(a, PC_W, 'bnm-pc-w0 bnm-pc-w1 bnm-pc-w3 bnm-pc-w4');
      }, wait: 4000 },
      { line: pc.at('h2', 'clr'), say: f('Across a day, thousands of payments flow both ways. Between three banks here they add up to <b>{0}</b> (¥ million) gross.', num(PC_GROSS)), run: function (a) {
        a.text('bnm-pc-tbl', pcTbl());
        a.text('bnm-pc-side', hd('Gross flows') + li('Paying each one separately would need a lot of money in the central-bank accounts during the day.'));
        paint(a, PC_ALL, 'bnm-pc-tbl bnm-pc-side');
        wires(a, PC_W, '');
      }, wait: 3800 },
      { line: pc.at('net'), say: f('<b>Netting</b> adds up what each bank owes and is owed. Only the net amounts move: <b>{0}</b> instead of {1}, {2}% less.', PC_MOVED, num(PC_GROSS), PC_SAVE), run: function (a) {
        a.text('bnm-pc-tbl', pcTbl());
        pcNet(a);
        a.text('bnm-pc-side', hd('Net positions') + li(f('{0}: receives {1}, pays {2}', PC_BANKS[0], PC_IN0, PC_OUT0)) +
          li('The net positions always sum to zero.'));
        paint(a, PC_ALL, 'bnm-pc-tbl bnm-pc-side ' + PC_NT.join(' '));
        wires(a, PC_W, '');
      }, wait: 4200 },
      { line: pc.at('set'), say: f('At settlement time, Kaede and Minato each pay <b>{0}</b> and Hikari receives <b>{1}</b> through the central bank.', -PC_NET[0], PC_NET[2]), run: function (a) {
        pcNet(a);
        PC_NET.forEach(function (v, k) { pcBank(a, k, f('net {0}', (v > 0 ? '+' : '') + v), v > 0 ? 'green' : 'red'); });
        a.text('bnm-pc-side', hd('Deferred net settlement') + li('Payments are collected over a period and settled as net amounts at set times.') +
          li('To cover a bank failing before settlement, systems use collateral and shared guarantees.'));
        paint(a, PC_ALL, PC_B.join(' ') + ' bnm-pc-clr bnm-pc-boj bnm-pc-side ' + PC_NT.join(' '));
        wires(a, PC_W, 'bnm-pc-w2 bnm-pc-w3 bnm-pc-w4');
        a.send('bnm-pc-b0', 'bnm-pc-boj', String(-PC_NET[0]));
        a.later(500, function () { a.send('bnm-pc-b1', 'bnm-pc-boj', String(-PC_NET[1])); });
        a.later(1000, function () { a.send('bnm-pc-boj', 'bnm-pc-b2', String(PC_NET[2])); });
      }, wait: 4400 },
      { line: pc.at('h3', 'dns', 'rtgs'), say: '<b>RTGS</b> (real-time gross settlement) settles every payment one by one: no settlement risk, but it needs much more liquidity.', run: function (a) {
        PC_NET.forEach(function (v, k) { pcBank(a, k, f('net {0}', (v > 0 ? '+' : '') + v), v > 0 ? 'green' : 'red'); });
        pcNet(a);
        a.text('bnm-pc-side', hd('Net or gross?') + li('<b>Deferred net</b>: cheap on liquidity, risk until settled. Good for many small payments.') +
          li('<b>RTGS</b>: final at once. Used for large and urgent payments; in Japan, large Zengin transfers settle this way.'));
        paint(a, PC_ALL, PC_B.join(' ') + ' bnm-pc-clr bnm-pc-boj bnm-pc-side ' + PC_NT.join(' '));
        wires(a, PC_W, 'bnm-pc-w2 bnm-pc-w3 bnm-pc-w4');
      }, wait: 4400 },
      { line: pc.at('h4', 'zg', 'boj', 'mt'), say: 'In Japan: the <b>Zengin system</b> clears domestic transfers, <b>BOJ-NET</b> settles them, and <b>More Time</b> has allowed 24/7 transfers at participating banks since 2018.', run: function (a) {
        pcBanks2(a, f('Ito −¥{0}', num(PC_AMT)), f('Yamada +¥{0}', num(PC_AMT)));
        a.text('bnm-pc-side', hd('In Japanese') + li(jp('全銀システム', 'zengin shisutemu', 'interbank transfers')) + li(jp('日銀ネット', 'nichigin netto', 'BOJ-NET')) +
          li(jp('振込', 'furikomi', 'credit transfer')) + li(jp('決済', 'kessai', 'settlement')));
        paint(a, PC_ALL, 'bnm-pc-b0 bnm-pc-b1 bnm-pc-ito bnm-pc-yam bnm-pc-clr bnm-pc-boj bnm-pc-side bnm-pc-moral');
        wires(a, PC_W, 'bnm-pc-w0 bnm-pc-w1 bnm-pc-w3 bnm-pc-w4');
      }, wait: 4400 }
    ]
  });

  /* ======================= 4. Banking KPIs ======================= */
  /* Kaede Bank (¥ billion, from the Foundations lessons) and a fictional peer, Minato Bank */
  var KP_D = { assets: 1000, loans: 650, deposits: 800, equity: 80, nii: 12.9, fees: 4.6, exp: 11.0, pretax: 5.0, tax: 0.30, npl: 9, capital: 10.5 };
  var KP_NET = Math.round(KP_D.pretax * (1 - KP_D.tax) * 100) / 100;
  /* [key, name, value, unit, formula, good, tone, peer value] */
  var KP = [
    ['nim', 'NIM', (100 * KP_D.nii / KP_D.assets).toFixed(2), '%', 'NII ÷ earning assets', 'higher is better · 1% thin, 3% wide', 'blue', '1.10'],
    ['cir', 'Cost-income', String(Math.round(100 * KP_D.exp / (KP_D.nii + KP_D.fees))), '%', 'expenses ÷ revenue', 'lower is better · under 50% lean', 'amber', '72'],
    ['npl', 'NPL ratio', (100 * KP_D.npl / KP_D.loans).toFixed(1), '%', 'non-performing ÷ total loans', 'lower is better · under 2% healthy', 'red', '2.1'],
    ['roe', 'ROE', (100 * KP_NET / KP_D.equity).toFixed(1), '%', 'net profit ÷ equity', 'higher is better · above cost of capital', 'green', '3.0'],
    ['ldr', 'Loan-to-deposit', String(Math.round(100 * KP_D.loans / KP_D.deposits)), '%', 'loans ÷ deposits', 'balance · very high = funding risk', 'purple', '68'],
    ['cap', 'Capital ratio', KP_D.capital.toFixed(1), '%', 'capital ÷ risk-weighted assets', 'above the legal minimum, with a buffer', 'gray', '9.0']
  ];
  if (KP_NET !== 3.5 || KP[0][2] !== '1.29' || KP[1][2] !== '63' || KP[2][2] !== '1.4' || KP[3][2] !== '4.4' || KP[4][2] !== '81' || KP[5][2] !== '10.5') throw new Error('banking-kpis: data');
  var kp = notes('banking-kpis', [
    ['h1', '# Kaede Bank · KPI dashboard'],
    ['nim', f('NIM = NII ÷ earning assets = {0}%', KP[0][2])],
    ['cir', f('Cost-income = expenses ÷ revenue = {0}%', KP[1][2])],
    ['npl', f('NPL ratio = non-performing ÷ loans = {0}%', KP[2][2])],
    ['roe', f('ROE = net profit ÷ equity = {0}%', KP[3][2])],
    ['ldr', f('Loan-to-deposit = loans ÷ deposits = {0}%', KP[4][2])],
    ['cap', f('Capital ratio = capital ÷ risk-weighted assets = {0}%', KP[5][2])],
    ['b1', ''],
    ['h2', '# Read them together'],
    ['r1', 'Profitability: NIM, cost-income, ROE'],
    ['r2', 'Safety: NPL ratio, capital ratio, loan-to-deposit'],
    ['r3', 'Compare with peers and with last year'],
    ['b2', ''],
    ['jp', '# 不良債権比率 · 自己資本比率 · OHR · ROE']
  ]);
  var KP_T = KP.map(function (r) { return 'bnm-kp-' + r[0]; });
  var KP_ALL = KP_T.concat(['bnm-kp-side', 'bnm-kp-peer', 'bnm-kp-moral']);
  /* tile k shows its value when k < n; the others show a dash */
  var kpTiles = function (a, n, hl) {
    KP.forEach(function (r, k) {
      a.text(KP_T[k], '<small>' + r[1] + '</small><b>' + (k < n ? r[2] + r[3] : '–') + '</b><i>' + r[4] + '</i>');
      tone(a, KP_T[k], k < n ? r[6] : 'gray');
    });
    mark(a, KP_T, hl < 0 ? [] : [KP_T[hl]], 'bnm-hl');
  };
  var kpSide = function (a, k, extra) {
    var r = KP[k];
    a.text('bnm-kp-side', hd(r[1] + ' · ' + r[2] + r[3]) + li('<b>' + 'Formula' + '</b>: ' + r[4]) + li('<b>' + 'Guide' + '</b>: ' + r[5]) + (extra ? li(extra) : ''));
  };
  var kpPeer = function () {
    return hd('Kaede vs Minato Bank (fictional peer)') + '<div class="bnk-tbl"><table><tr><th>' + 'KPI' + '</th><th class="n">' + 'Kaede' + '</th><th class="n">' + 'Minato' + '</th></tr>' +
      KP.map(function (r) { return '<tr><td>' + r[1] + '</td><td class="n">' + r[2] + r[3] + '</td><td class="n">' + r[7] + r[3] + '</td></tr>'; }).join('') + '</table></div>';
  };
  var KP_STEP = [
    ['nim', 'NIM <b>{0}%</b>: the spread across the balance sheet. Thin, like most Japanese banks after years of low rates.', 'Ties straight to the rate cycle: watch it each quarter.'],
    ['cir', 'Cost-income <b>{0}%</b>: 63 yen of every 100 yen of revenue goes on running the bank.', 'Branches, staff and old IT systems keep this high.'],
    ['npl', 'NPL ratio <b>{0}%</b>: the share of loans 90+ days late or unlikely to pay.', 'A rising NPL ratio is an early warning of credit costs to come.'],
    ['roe', 'ROE <b>{0}%</b>: net profit of 3.5 (after an assumed 30% tax) on equity of 80.', 'Investors compare ROE with their cost of capital, often put around 8–10%.'],
    ['ldr', 'Loan-to-deposit <b>{0}%</b>: loans are well covered by stable deposits.', 'Very high means dependence on market funding; very low means idle deposits.'],
    ['cap', 'Capital ratio <b>{0}%</b> (from the regulatory report): capital against risk-weighted assets.', 'The Advanced level shows how risk weights work.']
  ];
  var kpSteps = KP_STEP.map(function (s, k) {
    return { line: kp.at(s[0]), say: f(s[1], KP[k][2]), run: function (a) {
      kpTiles(a, k + 1, k);
      kpSide(a, k, s[2]);
      paint(a, KP_ALL, KP_T.join(' ') + ' bnm-kp-side');
      a.flash(KP_T[k]);
    }, wait: 3800 };
  });
  S.push({
    level: 'mid', id: 'banking-kpis', title: 'Banking KPIs', pillar: 'KPIs', file: 'kpis.md',
    tag: 'Six numbers tell you most of a bank\'s story: <b>profitability</b> and <b>safety</b>, read together.',
    code: kp.code,
    html: KP.map(function (r, k) {
      return I(KP_T[k], 20 + (k % 3) * 158, 40 + Math.floor(k / 3) * 128, '', { w: 148, h: 112, cls: 'bnk-kpi bnm-kpt hidden' });
    }).join('') +
      I('bnm-kp-side', 506, 40, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      I('bnm-kp-peer', 20, 40, '', { w: 460, cls: 'card gray hidden' }) +
      moral('bnm-kp-moral', 0, 404, 800, 'Profitability and safety: read the KPIs as one story'),
    steps: [
      { line: kp.at('h1'), say: 'A <b>KPI dashboard</b> for Kaede Bank, built from the figures in the Foundations lessons.', run: function (a) {
        kpTiles(a, 0, -1);
        a.text('bnm-kp-side', hd('Six KPIs') + li('Three on <b>profitability</b>, three on <b>safety</b>.') + li('Ranges on the next steps are rough rules of thumb, not targets.'));
        paint(a, KP_ALL, KP_T.join(' ') + ' bnm-kp-side');
      }, wait: 3200 }
    ].concat(kpSteps, [
      { line: kp.at('h2', 'r1', 'r2', 'r3'), say: 'Read them <b>together</b> and against a peer: Kaede is more efficient and safer than Minato, but both earn low returns.', run: function (a) {
        a.text('bnm-kp-peer', kpPeer());
        a.text('bnm-kp-side', hd('The story') + li('Kaede: better margin, lower costs, fewer bad loans than Minato.') +
          li('Both have an ROE below a typical cost of capital: the classic Japanese regional bank problem.'));
        paint(a, KP_ALL, 'bnm-kp-peer bnm-kp-side');
      }, wait: 4400 },
      { line: kp.at('jp'), say: 'In Japanese: NPL ratio is <b>不良債権比率</b>, capital ratio <b>自己資本比率</b>; OHR and ROE are used as they are.', run: function (a) {
        kpTiles(a, 6, -1);
        a.text('bnm-kp-side', hd('In Japanese') + li(jp('不良債権比率', 'furyou saiken hiritsu', 'NPL ratio')) + li(jp('自己資本比率', 'jiko shihon hiritsu', 'capital ratio')) +
          li(jp('預貸率', 'yotairitsu', 'loan-to-deposit ratio')));
        paint(a, KP_ALL, KP_T.join(' ') + ' bnm-kp-side bnm-kp-moral');
      }, wait: 4200 }
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'loan-lifecycle': {
      facts: [
        ['Origination', 'Application, checks, scoring and approval: everything before the money is paid out'],
        ['Amortisation', 'Repaying a loan in instalments; with equal payments the interest share falls and the principal share grows each month'],
        ['Days past due (DPD)', 'How many days a payment is late; loans are grouped into arrears buckets by DPD'],
        ['Non-performing loan (NPL)', 'Usually 90+ days past due or judged unlikely to pay'],
        ['Credit guarantee', 'In Japan, public credit guarantee corporations guarantee many small-business loans, sharing the risk with the bank']
      ],
      pitfalls: [
        'Approving on collateral alone: the first question is whether the business can repay from its cash flow.',
        'Waiting until 90 days to act. Early contact at 1–30 days recovers far more.',
        'Changing loan terms quietly to hide arrears ("evergreening"): regulators and auditors look for exactly this.'
      ],
      uses: [
        'Loan origination systems (LOS) run the workflow from application to approval and hand the booked loan to the core.',
        'Collections teams work daily lists of accounts by arrears bucket.',
        'Risk teams track roll rates: the share of loans moving from one bucket to the next each month.'
      ],
      interview: [
        { q: 'Why are early payments on an amortising loan mostly interest?', a: 'Interest is charged on the outstanding balance, which is largest at the start. With a fixed payment, more of each payment goes to principal as the balance falls.' },
        { q: 'What is an NPL and why does it matter?', a: 'A loan 90+ days past due or unlikely to be repaid. NPLs earn no interest, need provisions and capital, and signal future credit losses.' }
      ]
    },
    'core-banking-architecture': {
      facts: [
        ['Core banking system', 'The system of record for customers, accounts, balances and the ledger'],
        ['CIF', 'Customer information file: one record per customer, linked to all their accounts'],
        ['Integration layer', 'API gateway, ESB and message queues that connect channels and other systems to the core'],
        ['End-of-day (EOD) batch', 'Night processing for interest, fees, ledger posting, statements and the business-date change'],
        ['勘定系 / 情報系 / 対外系', 'Japanese names for the core accounting, data and analytics, and external-connection systems']
      ],
      pitfalls: [
        'Letting every channel call the core directly: the core gets overloaded and every change touches many systems.',
        'Running heavy reports against the live core instead of a data warehouse copy.',
        'Ignoring the batch window: new products that add night processing can push the batch into the morning.'
      ],
      uses: [
        'Architecture diagrams like this one start every core banking modernisation proposal.',
        'Many Japanese regional banks share a joint-use core system run by an IT vendor to split the cost.',
        'Open-banking APIs are exposed through the integration layer, not from the core itself.'
      ],
      interview: [
        { q: 'What is the difference between online and batch processing in a core system?', a: 'Online processing posts each transaction in real time during the day. The batch runs at night for bulk work such as interest accrual, fees, GL updates and statements, then rolls the business date.' },
        { q: 'Why put an integration layer in front of a mainframe core?', a: 'It decouples channels from the core: security, routing, format conversion and rate limiting happen in one place, and the core can be changed or replaced behind a stable interface.' }
      ]
    },
    'payments-and-clearing': {
      facts: [
        ['Clearing', 'Exchanging, checking and matching payment messages between banks'],
        ['Settlement', 'The final transfer of money between banks, usually across their central-bank accounts'],
        ['Deferred net settlement (DNS)', 'Payments are netted and settled at set times: less liquidity needed, risk until settlement'],
        ['RTGS', 'Real-time gross settlement: each payment settled individually and with finality at once'],
        ['Zengin system', 'Japan\'s interbank network for domestic credit transfers; settlement is through BOJ-NET']
      ],
      pitfalls: [
        'Confusing the customer credit (seconds) with interbank settlement (later): the bank carries risk in between.',
        'Forgetting cut-off times and holidays when promising when a payment will arrive.',
        'Treating payment messages as fire-and-forget: duplicates and rejects need reconciliation every day.'
      ],
      uses: [
        'Payment hubs route each payment to the right network: Zengin, card schemes, SWIFT for cross-border.',
        'Treasury teams manage intraday liquidity so the bank can meet its settlement obligations.',
        'Payday and month-end peaks (in Japan, around the 25th and 五十日 days) drive capacity planning.'
      ],
      interview: [
        { q: 'Why do payment systems use netting?', a: 'Netting reduces the money that has to move between banks. In the lesson, gross flows of 1,900 become net payments of 100, so banks need far less liquidity.' },
        { q: 'When would you choose RTGS over deferred net settlement?', a: 'For large or time-critical payments where settlement risk must be removed at once, accepting the higher intraday liquidity need.' }
      ]
    },
    'banking-kpis': {
      facts: [
        ['NIM', 'Net interest income ÷ interest-earning assets'],
        ['Cost-income ratio (OHR)', 'Operating expenses ÷ revenue'],
        ['NPL ratio', 'Non-performing loans ÷ total loans'],
        ['ROE', 'Net profit ÷ equity; compared with the cost of capital'],
        ['Capital ratio', 'Capital ÷ risk-weighted assets; must stay above the regulatory minimum plus buffers']
      ],
      pitfalls: [
        'Reading one KPI alone: a high ROE can come from thin capital, a low cost-income ratio from under-investing in IT.',
        'Comparing banks with different business models (retail vs corporate, domestic vs international) without adjusting.',
        'Mixing period-end and average balances between banks or years.'
      ],
      uses: [
        'Management dashboards and board packs track these monthly.',
        'Regulators and rating agencies use them to compare banks and spot outliers.',
        'Data warehouse projects define each KPI once so every report shows the same number.'
      ],
      interview: [
        { q: 'Which KPIs would you check first on a bank you do not know?', a: 'Profitability (NIM, cost-income, ROE) and safety (NPL ratio, capital ratio, loan-to-deposit), then compare each with peers and with prior years.' },
        { q: 'Why can a bank with a good NIM still have a low ROE?', a: 'High costs, high credit costs or a large equity base can absorb the margin. ROE depends on the whole profit chain and on leverage.' }
      ]
    }
  });
})();
