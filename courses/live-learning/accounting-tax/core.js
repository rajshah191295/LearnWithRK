/* Accounting, Audit & Tax for System Builders track: Foundations lessons (level 'core'):
 * double entry as data, journal → ledger → trial balance → statements, the chart of accounts, accruals.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; notes are [key, text] pairs and steps find
 * their lines by key (keys are never translated), so Japanese stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or jump lands on the same picture as playback.
 * Numbers on stage come from fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples (Kumo Labs K.K., Aoba Clinic ...).
 * General education, not accounting, tax or legal advice.
 * This file also defines window.TACC, the helper kit the other level files of this track reuse
 * (core.js always loads first). CSS: core.css (every class and id prefixed taccounting-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ======================= helper kit (shared by the whole track) ======================= */
  var TONES = 'gray blue green red amber purple';
  var T = window.TACC = {
    I: I, svg: svg, wire: wire, TONES: TONES,
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    ids: function (p, n) { return T.range(n).map(function (k) { return p + k; }); },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    /* f('Stock {0} → {1}', 50, 30): one translatable sentence with numbered slots */
    f: function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, k) { return String(args[+k + 1]); }); },
    num: function (n) { return (n < 0 ? '−' : '') + Math.abs(Math.round(n)).toLocaleString('en-US'); },
    yen: function (n) { return (n < 0 ? '−¥' : '¥') + Math.abs(Math.round(n)).toLocaleString('en-US'); },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="taccounting-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    small: function (html) { return '<div class="taccounting-small">' + html + '</div>'; },
    moral: function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral taccounting-moral hidden' }); },
    check: function (ok, name) { if (!ok) throw new Error('accounting-tax ' + name + ': data drifted'); },
    /* the side card: a heading and up to four items; an item is 'html' or ['html', 'taccounting-yes|no|warn'] */
    side: function (a, id, title, items) {
      a.text(id, T.hd(title) + items.map(function (x) { return typeof x === 'string' ? T.li(x) : T.li(x[0], x[1]); }).join(''));
    },
    sideBox: function (id) { return I(id, 490, 20, '', { w: 290, h: 366, cls: 'card gray taccounting-side hidden' }); },
    /* a table: cols = [[label, 'n'|'c'|''], ...]; rows = [[cell, ...], ...]; rcls(k) -> row class */
    tbl: function (cols, rows, rcls) {
      var h = '<table class="taccounting-t"><tr>' + cols.map(function (c) { return '<th class="' + (c[1] || '') + '">' + c[0] + '</th>'; }).join('') + '</tr>';
      rows.forEach(function (r, k) {
        var rc = typeof rcls === 'function' ? rcls(k, r) : (rcls && rcls[k]) || '';
        h += '<tr class="' + rc + '">' + r.map(function (v, j) { return '<td class="' + (cols[j][1] || '') + '">' + v + '</td>'; }).join('') + '</tr>';
      });
      return h + '</table>';
    },
    /* notes panel from [key, text] pairs; at('k1', 'k2') -> line index (or array) by key */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0) throw new Error('accounting-tax ' + name + ': no note line ' + arguments[k]);
            out.push(i);
          }
          return out.length === 1 ? out[0] : out;
        }
      };
    },
    /* show exactly the ids in `on` (space separated string or array) among `all` */
    paint: function (a, all, on) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      var off = all.filter(function (k) { return !keep[k]; });
      if (off.length) a.hide(off);
      if (list.length) a.show(list);
    },
    /* draw exactly the wires in `on` among `all` */
    wires: function (a, all, on) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
    },
    /* add class c to exactly the ids in `on` among `all` */
    mark: function (a, all, on, c) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
    },
    split: function (on) { return [].concat(on).join(' ').split(/\s+/).filter(Boolean); },
    line: function (x1, y1, x2, y2) { return 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2; },

    /* ---- accounting helpers ---- */
    /* the track's small chart of accounts: code -> name (codes are keys; names are display only) */
    ACC: {
      '1100': 'Cash and deposits', '1200': 'Accounts receivable', '1300': 'Prepaid expenses', '1400': 'Input consumption tax',
      '1500': 'Equipment', '1510': 'Accumulated depreciation',
      '2100': 'Accounts payable', '2200': 'Accrued expenses', '2300': 'Deferred revenue', '2400': 'Output consumption tax',
      '3100': 'Capital', '3200': 'Retained earnings',
      '4100': 'Revenue',
      '5100': 'Rent expense', '5200': 'Hosting expense', '5300': 'Depreciation', '5400': 'Insurance expense'
    },
    acc: function (code) { return code + ' ' + T.ACC[code]; },
    /* type from the first digit of the code: 1 asset, 2 liability, 3 equity, 4 revenue, 5 expense */
    kind: function (code) { return ['', 'asset', 'liability', 'equity', 'revenue', 'expense'][+code.charAt(0)]; },
    /* lines = [[code, debit, credit], ...] */
    drTotal: function (lines) { return T.sum(lines.map(function (l) { return l[1]; })); },
    crTotal: function (lines) { return T.sum(lines.map(function (l) { return l[2]; })); },
    balanced: function (lines) { return T.drTotal(lines) === T.crTotal(lines); },
    /* code -> debit minus credit, over many entries (each entry = list of lines) */
    ledger: function (entries) {
      var b = {};
      entries.forEach(function (lines) { lines.forEach(function (l) { b[l[0]] = (b[l[0]] || 0) + l[1] - l[2]; }); });
      return b;
    },
    /* Assets = Liabilities + Equity, where Equity includes revenue minus expenses */
    equation: function (bal) {
      var A = 0, L = 0, E = 0;
      Object.keys(bal).forEach(function (c) {
        var k = T.kind(c), v = bal[c];
        if (k === 'asset') A += v; else if (k === 'liability') L -= v; else E -= v;
      });
      return { A: A, L: L, E: E };
    },
    /* an entry as a table: account, debit, credit (+ a total row) */
    entryTbl: function (lines, rcls, noTotal) {
      var rows = lines.map(function (l) { return [T.acc(l[0]), l[1] ? T.num(l[1]) : '', l[2] ? T.num(l[2]) : '']; });
      if (!noTotal) rows.push(['Total', T.num(T.drTotal(lines)), T.num(T.crTotal(lines))]);
      return T.tbl([['Account', ''], ['Debit', 'n'], ['Credit', 'n']], rows, function (k) {
        if (!noTotal && k === lines.length) return 'tot';
        return typeof rcls === 'function' ? rcls(k) : (rcls && rcls[k]) || '';
      });
    },
    eqHtml: function (q, ok) {
      return '<div class="taccounting-eq' + (ok ? ' taccounting-okeq' : '') + '">' +
        '<div class="blue"><i>Assets</i><b>' + T.num(q.A) + '</b></div><span>=</span>' +
        '<div class="amber"><i>Liabilities</i><b>' + T.num(q.L) + '</b></div><span>+</span>' +
        '<div class="purple"><i>Equity</i><b>' + T.num(q.E) + '</b></div></div>';
    },
    /* vertical bars: items = [[label, value, tone?]], max = value of a full bar */
    bars: function (items, max) {
      return '<div class="taccounting-bars">' + items.map(function (it) {
        var h = Math.max(2, Math.round(100 * it[1] / max));
        return '<div><em>' + (it[1] ? T.num(it[1] / 1000) + 'k' : '0') + '</em><u class="' + (it[2] || '') + '" style="height:' + h + '%"></u><small>' + it[0] + '</small></div>';
      }).join('') + '</div>';
    },
    /* horizontal bars: items = [[label, value, tone?, text?]] */
    hbars: function (items, max, wmax) {
      return '<div class="taccounting-hbar">' + items.map(function (it) {
        var w = Math.max(3, Math.round((wmax || 200) * it[1] / max));
        return '<i>' + it[0] + '</i><span><u class="' + (it[2] || '') + '" style="width:' + w + 'px"></u><b>' + (it[3] !== undefined ? it[3] : T.num(it[1])) + '</b></span>';
      }).join('') + '</div>';
    },
    cell: function (title, body, tone, on) {
      return '<div class="taccounting-cell ' + (tone || '') + (on ? ' taccounting-on' : '') + '"><b>' + title + '</b>' + (body || '') + '</div>';
    }
  };
  var f = T.f, num = T.num, hd = T.hd, paint = T.paint, side = T.side, tbl = T.tbl, acc = T.acc;

  var S = [];

  /* ======================= 1. Double entry as data ======================= */
  var A_N = T.notes('double-entry-data', [
    ['h1', '# Double entry as data'],
    ['d1', 'Every business event becomes one journal entry'],
    ['d2', 'An entry has two or more lines: account, debit, credit'],
    ['s0', ''],
    ['h2', '# The rule'],
    ['r1', '- Total debits = total credits, in every entry'],
    ['r2', '- So Assets = Liabilities + Equity always holds'],
    ['s1', ''],
    ['h3', '# Which side?'],
    ['w1', '- Debit increases assets and expenses'],
    ['w2', '- Credit increases liabilities, equity and revenue'],
    ['s2', ''],
    ['h4', '# In a database'],
    ['b1', 'journal_entry (id, date, memo)'],
    ['b2', 'journal_line (entry_id, account, debit, credit)'],
    ['b3', '- Reject an entry whose lines do not balance'],
    ['s3', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Two sides, one total: the check lives in code']
  ]);
  /* Kumo Labs, April: [entry id, date, memo, lines] */
  var A_E = [
    ['JE-1', '2026-04-01', 'Owner invests cash', [['1100', 3000000, 0], ['3100', 0, 3000000]]],
    ['JE-2', '2026-04-10', 'Invoice to a customer', [['1200', 800000, 0], ['4100', 0, 800000]]],
    ['JE-3', '2026-04-12', 'Server: part paid, rest later', [['1500', 300000, 0], ['1100', 0, 100000], ['2100', 0, 200000]]]
  ];
  var A_BAD = [['5100', 200000, 0], ['1100', 0, 20000]];
  var A_Q = A_E.map(function (e, k) { return T.equation(T.ledger(A_E.slice(0, k + 1).map(function (x) { return x[3]; }))); });
  A_E.forEach(function (e) { T.check(T.balanced(e[3]), 'double-entry-data'); });
  A_Q.forEach(function (q) { T.check(q.A === q.L + q.E, 'double-entry-data equation'); });
  T.check(A_Q[2].A === 4000000 && A_Q[2].L === 200000 && A_Q[2].E === 3800000 && !T.balanced(A_BAD) &&
    T.drTotal(A_BAD) - T.crTotal(A_BAD) === 180000, 'double-entry-data');
  var A_ALL = ['taccounting-a-eq', 'taccounting-a-je', 'taccounting-a-sides', 'taccounting-a-db', 'taccounting-a-tag', 'taccounting-a-side', 'taccounting-a-moral'];
  var aJe = function (a, k, rcls) {
    var e = A_E[k];
    a.text('taccounting-a-je', hd(e[0] + ' · ' + e[2] + ' · ' + e[1]) + T.entryTbl(e[3], rcls));
  };
  var aDb = function (a, signed) {
    var ent = tbl([['id', ''], ['date', ''], ['memo', '']], A_E.map(function (e) { return [e[0], e[1], e[2]]; }));
    var rows = [], cls = [];
    A_E.forEach(function (e, k) {
      e[3].forEach(function (l) {
        rows.push(signed ? [e[0], acc(l[0]), num(l[1] - l[2])] : [e[0], acc(l[0]), l[1] ? num(l[1]) : '', l[2] ? num(l[2]) : '']);
        cls.push(k % 2 ? 'hi' : '');
      });
    });
    var cols = signed ? [['entry_id', ''], ['account', ''], ['amount', 'n']] : [['entry_id', ''], ['account', ''], ['debit', 'n'], ['credit', 'n']];
    if (signed) { rows.push(['', 'Sum of all lines', num(0)]); cls.push('tot ok'); }
    a.text('taccounting-a-db', hd('journal_entry') + ent + hd('journal_line') + tbl(cols, rows, cls));
  };
  S.push({
    level: 'core', id: 'double-entry-data', title: 'Double Entry as Data', pillar: 'Bookkeeping', file: 'double-entry.md',
    tag: 'Every business event is stored as <b>lines that balance</b>: debits equal credits, so the books can never drift out of shape.',
    code: A_N.code,
    html: I('taccounting-a-eq', 20, 20, '', { w: 450, h: 74, cls: 'hidden' }) +
      I('taccounting-a-je', 20, 108, '', { w: 450, cls: 'card blue taccounting-panel hidden' }) +
      I('taccounting-a-sides', 20, 108, '', { w: 450, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-a-db', 20, 20, '', { w: 450, h: 366, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-a-tag', 20, 318, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-a-side') +
      T.moral('taccounting-a-moral', 0, 398, 800, 'Two sides, one total: the check lives in code'),
    steps: [
      { line: A_N.at('h1', 'd1'), say: 'Accounting starts with one data shape. Meet <b>Kumo Labs K.K.</b>, a new software start-up: its books are empty, so the equation is 0 = 0 + 0.', run: function (a) {
        a.text('taccounting-a-eq', T.eqHtml({ A: 0, L: 0, E: 0 }, true));
        side(a, 'taccounting-a-side', 'Kumo Labs K.K.', ['A small software company in Fukuoka (fictional).', 'Every event in its business will become one <b>journal entry</b>.',
          'Assets = Liabilities + Equity. Every entry must keep this true.']);
        paint(a, A_ALL, 'taccounting-a-eq taccounting-a-side');
      }, wait: 3600 },
      { line: A_N.at('d2', 'r1'), say: 'The owner puts in ¥3,000,000. One entry, two lines: <b>debit</b> Cash, <b>credit</b> Capital. Both sides total 3,000,000.', run: function (a) {
        a.text('taccounting-a-eq', T.eqHtml(A_Q[0], true)); aJe(a, 0);
        a.text('taccounting-a-tag', f('Debits {0} = Credits {1} · balanced', num(T.drTotal(A_E[0][3])), num(T.crTotal(A_E[0][3]))));
        side(a, 'taccounting-a-side', 'One event, two sides', ['Cash (an asset) goes up.', 'Capital (equity, what the owner put in) goes up by the same amount.',
          ['The equation still holds: <b>3,000,000 = 0 + 3,000,000</b>.', 'taccounting-yes']]);
        paint(a, A_ALL, 'taccounting-a-eq taccounting-a-je taccounting-a-tag taccounting-a-side'); a.flash('taccounting-a-je');
      }, wait: 3800 },
      { line: A_N.at('h3', 'w1', 'w2'), say: '"Debit" and "credit" just mean <b>left</b> and <b>right</b>. Which one increases an account depends on its type.', run: function (a) {
        a.text('taccounting-a-eq', T.eqHtml(A_Q[0], true));
        a.text('taccounting-a-sides', hd('Which side increases the account?') + tbl([['Type', ''], ['Increase', 'c'], ['Decrease', 'c'], ['Example', '']], [
          ['Asset', 'Debit', 'Credit', 'Cash'], ['Expense', 'Debit', 'Credit', 'Rent'], ['Liability', 'Credit', 'Debit', 'Payables'],
          ['Equity', 'Credit', 'Debit', 'Capital'], ['Revenue', 'Credit', 'Debit', 'Sales']], ['hi', 'hi', '', '', '']));
        side(a, 'taccounting-a-side', 'Left and right', ['<b>Debit</b> side: assets and expenses grow here.', '<b>Credit</b> side: liabilities, equity and revenue grow here.',
          'This is why each entry has both: one account grows on the left, another on the right.']);
        paint(a, A_ALL, 'taccounting-a-eq taccounting-a-sides taccounting-a-side');
      }, wait: 4000 },
      { line: A_N.at('r2'), say: 'Kumo Labs invoices a customer ¥800,000. Receivables (an asset) go up, and <b>revenue</b> raises equity: the equation still balances.', run: function (a) {
        a.text('taccounting-a-eq', T.eqHtml(A_Q[1], true)); aJe(a, 1);
        a.text('taccounting-a-tag', f('Debits {0} = Credits {1} · balanced', num(T.drTotal(A_E[1][3])), num(T.crTotal(A_E[1][3]))));
        side(a, 'taccounting-a-side', 'Revenue is equity', ['Revenue belongs to the owners, so it sits on the equity side.', 'Nobody has paid yet: the asset is a <b>receivable</b>, not cash.',
          ['<b>3,800,000 = 0 + 3,800,000</b>', 'taccounting-yes']]);
        paint(a, A_ALL, 'taccounting-a-eq taccounting-a-je taccounting-a-tag taccounting-a-side'); a.flash('taccounting-a-je');
      }, wait: 3800 },
      { line: A_N.at('d2'), say: 'A <b>compound entry</b> has more than two lines. A ¥300,000 server: ¥100,000 paid now, ¥200,000 owed to the supplier.', run: function (a) {
        a.text('taccounting-a-eq', T.eqHtml(A_Q[2], true)); aJe(a, 2);
        a.text('taccounting-a-tag', f('Debits {0} = Credits {1} · balanced', num(T.drTotal(A_E[2][3])), num(T.crTotal(A_E[2][3]))));
        side(a, 'taccounting-a-side', 'Three lines, one entry', ['Debit Equipment 300,000.', 'Credit Cash 100,000 and Accounts payable 200,000.',
          ['Still one total: <b>4,000,000 = 200,000 + 3,800,000</b>.', 'taccounting-yes']]);
        paint(a, A_ALL, 'taccounting-a-eq taccounting-a-je taccounting-a-tag taccounting-a-side'); a.flash('taccounting-a-je');
      }, wait: 4000 },
      { line: A_N.at('h4', 'b1', 'b2'), say: 'In a database this is a <b>header table</b> and a <b>lines table</b>. Three entries, seven lines.', run: function (a) {
        aDb(a, false);
        side(a, 'taccounting-a-side', 'Header and lines', ['<b>journal_entry</b>: one row per event (date, memo, who, source).', '<b>journal_line</b>: one row per account touched.',
          'Balances are never stored by hand: they are sums over the lines.']);
        paint(a, A_ALL, 'taccounting-a-db taccounting-a-side');
      }, wait: 4000 },
      { line: A_N.at('r1', 'b2'), say: 'Many systems store one <b>signed amount</b> per line: debit positive, credit negative. Then "balanced" means the lines add up to <b>zero</b>.', run: function (a) {
        aDb(a, true);
        side(a, 'taccounting-a-side', 'Signed amounts', ['Debit = +, credit = −.', 'Each entry sums to 0, so all lines together sum to 0.',
          ['A one-line SQL check finds any broken entry: <b>GROUP BY entry_id HAVING SUM(amount) &lt;&gt; 0</b>.', 'taccounting-yes']]);
        paint(a, A_ALL, 'taccounting-a-db taccounting-a-side');
      }, wait: 4200 },
      { line: A_N.at('b3'), say: f('A typo: rent debited {0} but cash credited only {1}. The lines differ by {2}, so the system must <b>reject</b> the entry.', num(A_BAD[0][1]), num(A_BAD[1][2]), num(T.drTotal(A_BAD) - T.crTotal(A_BAD))), run: function (a) {
        a.text('taccounting-a-eq', T.eqHtml(A_Q[2], true));
        a.text('taccounting-a-je', hd('JE-4 · Pay April rent · rejected') + T.entryTbl(A_BAD, ['', 'bad']));
        a.text('taccounting-a-tag', f('Debits {0} ≠ Credits {1} · <b>rejected</b>', num(T.drTotal(A_BAD)), num(T.crTotal(A_BAD))));
        T.tone(a, 'taccounting-a-tag', 'red'); T.tone(a, 'taccounting-a-je', 'red');
        side(a, 'taccounting-a-side', 'Guard it in code', [['An unbalanced entry is never saved, not even as "fix later".', 'taccounting-no'],
          'Check it in the posting service <b>and</b> in the database (a constraint or a check job).', 'The equation above stays untouched.']);
        paint(a, A_ALL, 'taccounting-a-eq taccounting-a-je taccounting-a-tag taccounting-a-side');
      }, wait: 4200 },
      { line: A_N.at('h5', 't1'), say: 'Double entry is a <b>data integrity rule</b> that is 500 years old. Your job is to make it impossible to break.', run: function (a) {
        a.text('taccounting-a-eq', T.eqHtml(A_Q[2], true));
        T.tone(a, 'taccounting-a-tag', 'green'); T.tone(a, 'taccounting-a-je', 'blue');
        side(a, 'taccounting-a-side', 'Remember', [['Every entry: debits = credits.', 'taccounting-yes'], ['So the whole book: Assets = Liabilities + Equity.', 'taccounting-yes'],
          'Store lines, compute balances, reject anything that does not balance.']);
        paint(a, A_ALL, 'taccounting-a-eq taccounting-a-side taccounting-a-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Journal → ledger → trial balance → statements ======================= */
  var B_N = T.notes('journal-to-statements', [
    ['h1', '# From journal to statements'],
    ['p1', '1. Journal: every entry in date order'],
    ['p2', '2. Ledger: the same lines, grouped by account'],
    ['p3', '3. Trial balance: one balance per account'],
    ['p4', '4. Statements: P&L and balance sheet'],
    ['s0', ''],
    ['h2', '# Checks on the way'],
    ['c1', '- Journal: each entry balances'],
    ['c2', '- Trial balance: debit total = credit total'],
    ['c3', '- Balance sheet: Assets = Liabilities + Equity'],
    ['c4', '- A balanced TB can still hide a wrong account'],
    ['s1', ''],
    ['h3', '# Takeaway'],
    ['t1', 'Statements are a GROUP BY over the journal']
  ]);
  var B_E = [
    ['JE-1', '04-01', 'Owner invests', [['1100', 3000000, 0], ['3100', 0, 3000000]]],
    ['JE-2', '04-03', 'Buy laptop', [['1500', 300000, 0], ['1100', 0, 300000]]],
    ['JE-3', '04-10', 'Invoice customer', [['1200', 800000, 0], ['4100', 0, 800000]]],
    ['JE-4', '04-15', 'Pay rent', [['5100', 200000, 0], ['1100', 0, 200000]]],
    ['JE-5', '04-25', 'Customer pays', [['1100', 500000, 0], ['1200', 0, 500000]]],
    ['JE-6', '04-28', 'Hosting bill', [['5200', 120000, 0], ['2100', 0, 120000]]]
  ];
  var B_LINES = B_E.map(function (e) { return e[3]; });
  var B_ALLL = [].concat.apply([], B_LINES);
  var B_BAL = T.ledger(B_LINES);
  var B_CODES = Object.keys(B_BAL).sort();
  var B_TBD = T.sum(B_CODES.map(function (c) { return B_BAL[c] > 0 ? B_BAL[c] : 0; }));
  var B_TBC = T.sum(B_CODES.map(function (c) { return B_BAL[c] < 0 ? -B_BAL[c] : 0; }));
  var B_REV = -B_BAL['4100'], B_EXP = B_BAL['5100'] + B_BAL['5200'], B_PROFIT = B_REV - B_EXP;
  var B_ASSETS = B_BAL['1100'] + B_BAL['1200'] + B_BAL['1500'], B_LIAB = -B_BAL['2100'], B_CAP = -B_BAL['3100'];
  var B_CASH = B_ALLL.filter(function (l) { return l[0] === '1100'; });
  B_LINES.forEach(function (l) { T.check(T.balanced(l), 'journal-to-statements'); });
  T.check(T.drTotal(B_ALLL) === 4920000 && B_TBD === 3920000 && B_TBC === 3920000 && B_BAL['1100'] === 3000000 && B_PROFIT === 480000 &&
    B_ASSETS === 3600000 && B_LIAB === 120000 && B_ASSETS === B_LIAB + B_CAP + B_PROFIT && B_CODES.length === 8, 'journal-to-statements');
  var B_STAGE = T.ids('taccounting-b-p', 4);
  var B_ALL = B_STAGE.concat(['taccounting-b-main', 'taccounting-b-tag', 'taccounting-b-side', 'taccounting-b-moral']);
  var B_WIRES = T.ids('taccounting-b-w', 3);
  var B_PLABEL = ['Journal', 'Ledger', 'Trial balance', 'Statements'];
  var bJournal = function (upto, hiCode) {
    var rows = [], cls = [];
    B_E.slice(0, upto).forEach(function (e, k) {
      e[3].forEach(function (l, j) {
        rows.push([j ? '' : e[0], j ? '' : e[1], acc(l[0]), l[1] ? num(l[1]) : '', l[2] ? num(l[2]) : '']);
        cls.push(hiCode && l[0] === hiCode ? 'hi' : '');
      });
    });
    if (upto === B_E.length) { rows.push(['', '', 'Total', num(T.drTotal(B_ALLL)), num(T.crTotal(B_ALLL))]); cls.push('tot'); }
    return '<div class="taccounting-tight">' + tbl([['JE', ''], ['Date', ''], ['Account', ''], ['Debit', 'n'], ['Credit', 'n']], rows, cls) + '</div>';
  };
  var bStage = function (a, k) { T.mark(a, B_STAGE, B_STAGE[k], 'taccounting-on'); T.wires(a, B_WIRES, B_WIRES.slice(0, k)); };
  var bTb = function () {
    var rows = B_CODES.map(function (c) { return [acc(c), B_BAL[c] > 0 ? num(B_BAL[c]) : '', B_BAL[c] < 0 ? num(-B_BAL[c]) : '']; });
    rows.push(['Total', num(B_TBD), num(B_TBC)]);
    return tbl([['Account', ''], ['Debit balance', 'n'], ['Credit balance', 'n']], rows, function (k) { return k === B_CODES.length ? 'tot ok' : ''; });
  };
  S.push({
    level: 'core', id: 'journal-to-statements', title: 'Journal to Ledger to Statements', pillar: 'Bookkeeping', file: 'pipeline.md',
    tag: 'Six April events flow through <b>journal → ledger → trial balance → statements</b>, and the numbers balance at every stop.',
    code: B_N.code,
    html: svg(B_WIRES.map(function (id, k) { return wire(id, T.line(20 + k * 114 + 104, 42, 20 + (k + 1) * 114, 42), {}); }).join('')) +
      B_PLABEL.map(function (p, k) { return I(B_STAGE[k], 20 + k * 114, 20, '<b>' + p + '</b>', { w: 104, h: 44, cls: 'taccounting-node blue hidden' }); }).join('') +
      I('taccounting-b-main', 20, 78, '', { w: 450, h: 308, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-b-tag', 20, 345, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-b-side') +
      T.moral('taccounting-b-moral', 0, 398, 800, 'Statements are a GROUP BY over the journal'),
    steps: [
      { line: B_N.at('h1', 'p1'), say: 'Kumo Labs\' April starts. The <b>journal</b> records each event in date order: first three entries.', run: function (a) {
        bStage(a, 0);
        a.text('taccounting-b-main', hd('Journal · April') + bJournal(3));
        side(a, 'taccounting-b-side', 'Stop 1: the journal', ['The book of original entry: what happened, when, in which accounts.', 'Invest ¥3,000,000, buy a laptop, invoice a customer.']);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-main taccounting-b-side'));
      }, wait: 3600 },
      { line: B_N.at('p1', 'c1'), say: f('Three more events: rent, a customer payment and a hosting bill. Six entries, twelve lines, and both columns total <b>{0}</b>.', num(T.drTotal(B_ALLL))), run: function (a) {
        bStage(a, 0);
        a.text('taccounting-b-main', hd('Journal · April') + bJournal(6));
        side(a, 'taccounting-b-side', 'Check 1', [['Each entry balances, so the journal totals match.', 'taccounting-yes'], 'Order is by date, not by account. Hard to read "how much cash do we have?".']);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-main taccounting-b-side'));
      }, wait: 4000 },
      { line: B_N.at('p2'), say: f('<b>Posting</b> copies each line into its account\'s ledger. The Cash ledger collects four lines and ends at <b>{0}</b>.', num(B_BAL['1100'])), run: function (a) {
        bStage(a, 1);
        var dr = B_CASH.filter(function (l) { return l[1]; }), cr = B_CASH.filter(function (l) { return l[2]; });
        var cells = '<div class="th">Debit</div><div class="th">Credit</div>';
        for (var k = 0; k < Math.max(dr.length, cr.length); k++) cells += '<div class="n">' + (dr[k] ? num(dr[k][1]) : '') + '</div><div class="n">' + (cr[k] ? num(cr[k][2]) : '') + '</div>';
        cells += '<div class="n tot">' + num(T.drTotal(dr)) + '</div><div class="n tot">' + num(T.crTotal(cr)) + '</div>';
        a.text('taccounting-b-main', hd('Ledger · ' + acc('1100')) + '<div class="taccounting-tacct">' + cells + '</div>' +
          T.small(f('Balance = {0} − {1} = <b>{2}</b> (debit)', num(T.drTotal(dr)), num(T.crTotal(cr)), num(B_BAL['1100']))));
        side(a, 'taccounting-b-side', 'Stop 2: the ledger', ['Same lines, now grouped <b>by account</b>.', 'This "T" shape is the classic paper view: debits left, credits right.',
          'In SQL it is just: WHERE account = 1100.']);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-main taccounting-b-side'));
        a.send(B_STAGE[0], B_STAGE[1], '1100');
      }, wait: 4200 },
      { line: B_N.at('p3'), say: f('Do that for every account and keep only the balance. That list is the <b>trial balance</b>: eight accounts, debits and credits both <b>{0}</b>.', num(B_TBD)), run: function (a) {
        bStage(a, 2);
        a.text('taccounting-b-main', hd('Trial balance · 30 April') + bTb());
        side(a, 'taccounting-b-side', 'Stop 3: trial balance', ['One row per account: its net balance on the side where it is.', ['Check 2: debit total = credit total.', 'taccounting-yes']]);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-main taccounting-b-side'));
      }, wait: 4200 },
      { line: B_N.at('c2', 'c4'), say: 'A balanced trial balance proves <b>arithmetic</b>, not truth. Rent posted to Hosting by mistake would still balance.', run: function (a) {
        bStage(a, 2);
        a.text('taccounting-b-main', hd('Trial balance · 30 April') + bTb());
        side(a, 'taccounting-b-side', 'What it cannot catch', [['A wrong account on both sides of the error still balances.', 'taccounting-warn'], ['A missing entry (a bill never recorded) still balances.', 'taccounting-warn'],
          'Those need other checks: reconciliations and reviews (later lessons).']);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-main taccounting-b-side'));
      }, wait: 4200 },
      { line: B_N.at('p4'), say: f('Revenue and expense accounts form the <b>P&amp;L</b>: {0} revenue minus {1} expenses = <b>{2} profit</b>.', num(B_REV), num(B_EXP), num(B_PROFIT)), run: function (a) {
        bStage(a, 3);
        a.text('taccounting-b-main', hd('Profit and loss · April') + tbl([['Line', ''], ['Amount', 'n']], [
          ['Revenue', num(B_REV)], ['Rent expense', '−' + num(B_BAL['5100'])], ['Hosting expense', '−' + num(B_BAL['5200'])], ['Profit', num(B_PROFIT)]], ['', '', '', 'tot ok']));
        side(a, 'taccounting-b-side', 'Stop 4a: P&amp;L', ['Accounts 4xxx and 5xxx: what happened <b>during</b> the month.', 'Profit is not cash: the customer still owes 300,000.']);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-main taccounting-b-side'));
      }, wait: 4000 },
      { line: B_N.at('p4', 'c3'), say: f('The rest form the <b>balance sheet</b>. Profit joins equity, and Assets {0} = Liabilities {1} + Equity {2}.', num(B_ASSETS), num(B_LIAB), num(B_CAP + B_PROFIT)), run: function (a) {
        bStage(a, 3);
        a.text('taccounting-b-main', hd('Balance sheet · 30 April') + tbl([['Line', ''], ['Amount', 'n']], [
          [T.ACC['1100'], num(B_BAL['1100'])], [T.ACC['1200'], num(B_BAL['1200'])], [T.ACC['1500'], num(B_BAL['1500'])], ['Total assets', num(B_ASSETS)],
          [T.ACC['2100'], num(B_LIAB)], [T.ACC['3100'], num(B_CAP)], ['Profit for April', num(B_PROFIT)], ['Liabilities + equity', num(B_LIAB + B_CAP + B_PROFIT)]],
          ['', '', '', 'tot', '', '', '', 'tot ok']));
        side(a, 'taccounting-b-side', 'Stop 4b: balance sheet', ['Accounts 1xxx to 3xxx: what the company has and owes <b>at a moment</b>.', ['Check 3: both totals are 3,600,000.', 'taccounting-yes']]);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-main taccounting-b-side'));
      }, wait: 4200 },
      { line: B_N.at('h2', 'c1', 'c2', 'c3'), say: 'Three automatic checks guard the pipeline. In code each is a <b>sum that must match</b>, and a failing one should stop the report.', run: function (a) {
        bStage(a, 3);
        a.text('taccounting-b-main', hd('Checks a system can run') + tbl([['Check', ''], ['Left', 'n'], ['Right', 'n']], [
          ['Journal: debits = credits', num(T.drTotal(B_ALLL)), num(T.crTotal(B_ALLL))], ['TB: debit = credit balances', num(B_TBD), num(B_TBC)],
          ['BS: assets = liabilities + equity', num(B_ASSETS), num(B_LIAB + B_CAP + B_PROFIT)]], ['ok', 'ok', 'ok']));
        a.text('taccounting-b-tag', 'All three match → the report may be published');
        side(a, 'taccounting-b-side', 'Build them in', ['Run the checks after every posting batch, not only at month-end.', ['Fail loudly: a report with a broken check is worse than no report.', 'taccounting-no']]);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-main taccounting-b-tag taccounting-b-side'));
      }, wait: 4200 },
      { line: B_N.at('h3', 't1'), say: 'The whole pipeline is <b>group by account, sum, then map accounts to statement lines</b>. Nothing is typed twice.', run: function (a) {
        bStage(a, 3); T.mark(a, B_STAGE, B_STAGE, 'taccounting-on');
        side(a, 'taccounting-b-side', 'Remember', ['Journal = facts in date order.', 'Ledger and trial balance = the same facts summed by account.', ['Statements = accounts mapped to lines, with checks at each stop.', 'taccounting-yes']]);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-side taccounting-b-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. The chart of accounts ======================= */
  var C_N = T.notes('chart-of-accounts', [
    ['h1', '# Chart of accounts (勘定科目表)'],
    ['d1', 'The list of accounts a company may post to'],
    ['s0', ''],
    ['h2', '# Each account has'],
    ['a1', '- A code: its range tells the type (1xxx = asset …)'],
    ['a2', '- A type and a normal balance (debit or credit)'],
    ['a3', '- The statement line it rolls up to'],
    ['a4', '- Postable or header; a default tax code'],
    ['s1', ''],
    ['h3', '# Design rules'],
    ['r1', '- Keep accounts few; use dimensions for detail'],
    ['r2', '- Office, project, product: fields, not new accounts'],
    ['r3', '- Never reuse a code for a new meaning'],
    ['s2', ''],
    ['h4', '# Takeaway'],
    ['t1', 'The chart is master data: design it like a schema']
  ]);
  /* [range, type, normal balance, tone, examples] */
  var C_R = [['1000–1999', 'Assets', 'Debit', 'blue', 'Cash, receivables, equipment'], ['2000–2999', 'Liabilities', 'Credit', 'amber', 'Payables, accrued expenses, tax payable'],
    ['3000–3999', 'Equity', 'Credit', 'purple', 'Capital, retained earnings'], ['4000–4999', 'Revenue', 'Credit', 'green', 'Subscription and service revenue'],
    ['5000–6999', 'Expenses', 'Debit', 'red', 'Rent, hosting, salaries, depreciation']];
  var C_EXP = 40, C_OFF = 4, C_EXPLODED = C_EXP * C_OFF, C_DIM = C_EXP + C_OFF;
  T.check(C_EXPLODED === 160 && C_DIM === 44 && C_R.length === 5, 'chart-of-accounts');
  var C_ALL = ['taccounting-c-main', 'taccounting-c-tag', 'taccounting-c-side', 'taccounting-c-moral'];
  var cRanges = function (on) {
    return '<div class="taccounting-grid">' + C_R.map(function (r, k) {
      return T.cell(r[0] + ' · ' + r[1], on === 'nb' ? '<span>' + f('Normal balance: {0}', r[2]) + '</span>' : '<span>' + r[4] + '</span>', r[3], on === k);
    }).join('') + '</div>';
  };
  S.push({
    level: 'core', id: 'chart-of-accounts', title: 'The Chart of Accounts', pillar: 'Master data', file: 'chart.md',
    tag: 'The chart of accounts is the <b>schema</b> of the books: a few well-coded accounts plus dimensions beat hundreds of near-duplicates.',
    code: C_N.code,
    html: I('taccounting-c-main', 20, 20, '', { w: 450, h: 366, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-c-tag', 20, 340, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-c-side') +
      T.moral('taccounting-c-moral', 0, 398, 800, 'The chart is master data: design it like a schema'),
    steps: [
      { line: C_N.at('h1', 'd1'), say: 'The <b>chart of accounts</b> is the list of every account a company may post to. Every journal line must point to one of them.', run: function (a) {
        a.text('taccounting-c-main', hd('Kumo Labs · chart of accounts (extract)') + tbl([['Code', ''], ['Name', ''], ['Type', '']],
          ['1100', '1200', '1500', '2100', '2300', '3100', '4100', '5100', '5200'].map(function (c) { return [c, T.ACC[c], T.kind(c) === 'asset' ? 'Asset' : T.kind(c) === 'liability' ? 'Liability' : T.kind(c) === 'equity' ? 'Equity' : T.kind(c) === 'revenue' ? 'Revenue' : 'Expense']; })));
        side(a, 'taccounting-c-side', 'A list with rules', ['Japanese: <b>勘定科目表</b>. Each account is a 勘定科目.', 'Small firms may need 50–100 accounts; large groups have more, with a group chart for consolidation.']);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-side');
      }, wait: 3800 },
      { line: C_N.at('a1'), say: 'The <b>code range</b> tells the type at a glance. Many charts use 1 = assets, 2 = liabilities, 3 = equity, 4 = revenue, 5–6 = expenses.', run: function (a) {
        a.text('taccounting-c-main', hd('Code ranges') + cRanges(-1));
        side(a, 'taccounting-c-side', 'Codes carry meaning', ['Reports and checks can select by range, e.g. all 5xxx-6xxx for expenses.', 'Leave gaps (1100, 1200 …) so new accounts fit in order.',
          'The numbering is a company choice, not a law. Keep it consistent.']);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-side');
      }, wait: 4000 },
      { line: C_N.at('a2'), say: 'Each type has a <b>normal balance</b>: the side it usually sits on. A cash account with a credit balance is a red flag worth an alert.', run: function (a) {
        a.text('taccounting-c-main', hd('Normal balance by type') + cRanges('nb'));
        side(a, 'taccounting-c-side', 'Use it in checks', ['Normal balance = the side that increases the account.', ['Cash below zero, or a payable on the debit side, usually means an error or a missing entry.', 'taccounting-warn']]);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-side');
      }, wait: 4000 },
      { line: C_N.at('h2', 'a3', 'a4'), say: 'In the system an account is a <b>master record</b> with fields that drive posting, tax and reporting.', run: function (a) {
        a.text('taccounting-c-main', hd('Account master record') + tbl([['Field', ''], ['Value', '']], [
          ['code', '5200'], ['name (EN / JA)', 'Hosting expense / サーバー費'], ['type · normal balance', 'Expense · Debit'], ['statement line', 'P&amp;L · Operating expenses'],
          ['postable', 'Yes (not a header)'], ['default tax code', 'Taxable purchase 10%'], ['dimensions required', 'Office'], ['active from', '2026-04-01']], ['hi', '', '', '', '', '', '', '']));
        side(a, 'taccounting-c-side', 'Fields that do work', ['<b>Header</b> accounts (e.g. 5000 Expenses) only group others; posting to them is blocked.', 'The default tax code pre-fills consumption tax on each line.',
          'Translate names; never translate codes.']);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-side');
      }, wait: 4200 },
      { line: C_N.at('a3'), say: 'Accounts <b>roll up</b> to statement lines through a mapping table. Change the mapping, not the history, when the report layout changes.', run: function (a) {
        a.text('taccounting-c-main', hd('Mapping accounts to statement lines') + tbl([['Account', ''], ['Statement', ''], ['Line', '']], [
          [acc('1100'), 'Balance sheet', 'Current assets'], [acc('1200'), 'Balance sheet', 'Current assets'], [acc('1500'), 'Balance sheet', 'Fixed assets'],
          [acc('2100'), 'Balance sheet', 'Current liabilities'], [acc('4100'), 'P&amp;L', 'Net sales'], [acc('5100'), 'P&amp;L', 'Operating expenses'], [acc('5200'), 'P&amp;L', 'Operating expenses']]));
        side(a, 'taccounting-c-side', 'One more table', ['Several accounts → one line.', 'Different reports (tax, management, group) can use different mappings of the same accounts.']);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-side');
      }, wait: 4000 },
      { line: C_N.at('h3', 'r1'), say: f('Want rent per office? Making "Rent – Tokyo", "Rent – Osaka" … for {0} expense accounts × {1} offices gives <b>{2} accounts</b>.', C_EXP, C_OFF, C_EXPLODED), run: function (a) {
        a.text('taccounting-c-main', hd('Account explosion') + T.hbars([['One account per office', C_EXPLODED, 'red'], ['Account + office field', C_DIM, 'green']], C_EXPLODED, 220) +
          T.small(f('{0} × {1} = {2} accounts vs {0} accounts + {1} office values = {3} items to maintain', C_EXP, C_OFF, C_EXPLODED, C_DIM)));
        side(a, 'taccounting-c-side', 'Too many accounts', [['Every new office adds 40 accounts, mappings and budgets.', 'taccounting-no'], 'People pick the wrong one of many look-alikes.']);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-side');
      }, wait: 4200 },
      { line: C_N.at('r2'), say: 'Instead, keep one Rent account and put the office on the line as a <b>dimension</b>. "Rent by office" is then a simple GROUP BY.', run: function (a) {
        a.text('taccounting-c-main', hd('A journal line with dimensions') + tbl([['account', ''], ['office', ''], ['project', ''], ['debit', 'n']], [
          [acc('5100'), 'Tokyo', '—', num(150000)], [acc('5100'), 'Osaka', '—', num(50000)], [acc('5200'), 'Tokyo', 'PRJ-7', num(120000)]], ['ok', 'ok', '']) +
          T.small('GROUP BY account, office → rent per office, with 44 master items, not 160.'));
        a.text('taccounting-c-tag', 'Account = what kind of money · dimension = where / for what');
        side(a, 'taccounting-c-side', 'Dimensions', ['Typical ones: office or department, project, product, customer segment.', ['New office = one new dimension value. The chart does not change.', 'taccounting-yes']]);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-tag taccounting-c-side');
      }, wait: 4200 },
      { line: C_N.at('r3'), say: 'Never <b>reuse a code</b>. If 5250 meant "Software" last year and "Travel" this year, every year-on-year report silently compares the wrong things.', run: function (a) {
        a.text('taccounting-c-main', hd('Reusing code 5250') + tbl([['Year', ''], ['Code', ''], ['Meaning', ''], ['Amount', 'n']], [
          ['FY2025', '5250', 'Software licences', num(900000)], ['FY2026', '5250', 'Travel', num(240000)]], ['', 'bad']) +
          T.small('The report says "5250 fell 73%". The truth: two different costs.'));
        a.text('taccounting-c-tag', 'Do: close 5250, open a new code · keep "active from / to" dates');
        T.tone(a, 'taccounting-c-tag', 'amber');
        side(a, 'taccounting-c-side', 'Codes are forever', [['Retire an account with an end date; open a new code for a new meaning.', 'taccounting-yes'], 'Old entries keep pointing at the old code, so history stays true.']);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-tag taccounting-c-side');
      }, wait: 4200 },
      { line: C_N.at('h4', 't1'), say: 'Treat the chart like a <b>database schema</b>: version it, review changes, and keep codes stable for years.', run: function (a) {
        T.tone(a, 'taccounting-c-tag', 'green');
        a.text('taccounting-c-main', hd('Code ranges') + cRanges(-1));
        side(a, 'taccounting-c-side', 'Remember', ['Code ranges carry the type; normal balance drives checks.', 'Few accounts + dimensions for detail.', ['Stable codes, mappings for layouts, end dates for retirement.', 'taccounting-yes']]);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-side taccounting-c-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Accruals vs cash ======================= */
  var D_N = T.notes('accruals', [
    ['h1', '# Accrual basis'],
    ['d1', 'Record revenue when it is earned,'],
    ['d2', 'and costs when they are incurred, not when cash moves'],
    ['s0', ''],
    ['h2', '# Four timing cases'],
    ['k1', '- Deferred revenue: cash first, earn later (liability)'],
    ['k2', '- Accrued revenue: earn first, invoice later (asset)'],
    ['k3', '- Prepaid expense: pay first, use later (asset)'],
    ['k4', '- Accrued expense: use first, bill later (liability)'],
    ['s1', ''],
    ['h3', '# In a system'],
    ['y1', '- A schedule per contract creates the monthly entries'],
    ['y2', '- Check: the schedule adds up to the contract amount'],
    ['s2', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Cash says when money moved; accruals say when value moved']
  ]);
  var D_CONTRACT = 1200000, D_MONTHS = 12, D_MONTHLY = D_CONTRACT / D_MONTHS;
  var D_INS = 240000, D_INS_M = D_INS / D_MONTHS, D_HOST = 120000;
  var D_MLAB = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  var D_SCHED = T.range(D_MONTHS).map(function () { return D_MONTHLY; });
  T.check(D_MONTHLY === 100000 && T.sum(D_SCHED) === D_CONTRACT && D_INS_M === 20000 && D_MLAB.length === D_MONTHS, 'accruals');
  var D_ALL = ['taccounting-d-chart', 'taccounting-d-je', 'taccounting-d-grid', 'taccounting-d-tag', 'taccounting-d-side', 'taccounting-d-moral'];
  var dBars = function (mode) {
    var items = D_MLAB.map(function (m, k) {
      var v = mode === 'cash' ? (k === 0 ? D_CONTRACT : 0) : mode === 'def' ? D_CONTRACT - D_MONTHLY * (k + 1) : D_MONTHLY;
      return [m, v, mode === 'cash' ? 'amber' : mode === 'def' ? 'purple' : 'green'];
    });
    var title = mode === 'cash' ? 'Cash basis: revenue by month' : mode === 'def' ? 'Deferred revenue left at each month-end' : 'Accrual basis: revenue by month';
    return hd(title) + '<div style="height:150px">' + T.bars(items, D_CONTRACT) + '</div>';
  };
  var dGrid = function (on) {
    var g = [['Deferred revenue', 'Cash in April, service over 12 months. A liability until earned.', 'purple'],
      ['Accrued revenue', 'Work done in April, invoiced in May. An asset (unbilled receivable).', 'green'],
      ['Prepaid expense', 'Insurance paid for a year in April. An asset used up monthly.', 'blue'],
      ['Accrued expense', 'April hosting used, bill arrives in May. A liability.', 'amber']];
    return hd('Four timing cases') + '<div class="taccounting-grid" style="grid-template-columns:1fr 1fr">' + g.map(function (x, k) { return T.cell(x[0], x[1], x[2], on === k); }).join('') + '</div>';
  };
  S.push({
    level: 'core', id: 'accruals', title: 'Accruals: When Value Moves', pillar: 'Bookkeeping', file: 'accruals.md',
    tag: 'A ¥1,200,000 annual contract paid up front is <b>not</b> April revenue: accrual accounting spreads it over the months it is earned.',
    code: D_N.code,
    html: I('taccounting-d-chart', 20, 20, '', { w: 450, h: 205, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-d-je', 20, 238, '', { w: 450, cls: 'card blue taccounting-panel hidden' }) +
      I('taccounting-d-grid', 20, 20, '', { w: 450, h: 300, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-d-tag', 20, 340, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-d-side') +
      T.moral('taccounting-d-moral', 0, 398, 800, 'Cash says when money moved; accruals say when value moved'),
    steps: [
      { line: D_N.at('h1'), say: f('On 1 April, Aoba Clinic pays Kumo Labs <b>{0}</b> for one year of support. On a <b>cash basis</b> April shows it all and the other months show nothing.', T.yen(D_CONTRACT)), run: function (a) {
        a.text('taccounting-d-chart', dBars('cash'));
        side(a, 'taccounting-d-side', 'Cash basis', ['Revenue = cash received in the month.', ['April looks great, May to March look like a business with no customers.', 'taccounting-no']]);
        paint(a, D_ALL, 'taccounting-d-chart taccounting-d-side');
      }, wait: 3800 },
      { line: D_N.at('d1', 'd2'), say: f('On an <b>accrual basis</b>, revenue follows the service: {0} ÷ {1} months = <b>{2}</b> each month.', num(D_CONTRACT), D_MONTHS, num(D_MONTHLY)), run: function (a) {
        a.text('taccounting-d-chart', dBars('accrual'));
        side(a, 'taccounting-d-side', 'Accrual basis', ['Revenue when <b>earned</b>, costs when <b>incurred</b>.', ['Each month now shows what really happened in it.', 'taccounting-yes'],
          'Companies reporting under Japanese GAAP or IFRS use accrual accounting.']);
        paint(a, D_ALL, 'taccounting-d-chart taccounting-d-side');
      }, wait: 4000 },
      { line: D_N.at('k1'), say: 'On 1 April the cash comes in, but nothing is earned yet. The credit goes to <b>deferred revenue</b>, a liability: Kumo Labs owes a year of service.', run: function (a) {
        a.text('taccounting-d-chart', dBars('accrual'));
        a.text('taccounting-d-je', hd('1 April · receive payment') + T.entryTbl([['1100', D_CONTRACT, 0], ['2300', 0, D_CONTRACT]], null, true));
        side(a, 'taccounting-d-side', 'Cash first, earn later', ['Japanese: 前受金 or 前受収益 (契約負債 under the revenue standard).', 'The liability is the promise still to keep.']);
        paint(a, D_ALL, 'taccounting-d-chart taccounting-d-je taccounting-d-side');
      }, wait: 4000 },
      { line: D_N.at('k1'), say: f('At each month-end, {0} moves from the liability to revenue. The deferred balance falls by {0} a month and reaches <b>0</b> in March.', num(D_MONTHLY)), run: function (a) {
        a.text('taccounting-d-chart', dBars('def'));
        a.text('taccounting-d-je', hd('30 April · recognise one month') + T.entryTbl([['2300', D_MONTHLY, 0], ['4100', 0, D_MONTHLY]], null, true));
        side(a, 'taccounting-d-side', 'Release monthly', [f('After April: {0} left.', num(D_CONTRACT - D_MONTHLY)), ['After March: 0 left, 1,200,000 earned.', 'taccounting-yes']]);
        paint(a, D_ALL, 'taccounting-d-chart taccounting-d-je taccounting-d-side');
      }, wait: 4000 },
      { line: D_N.at('k4'), say: f('The reverse case: Kumo Labs used about {0} of hosting in April, but the bill only comes in May. April still bears the cost: an <b>accrued expense</b>.', num(D_HOST)), run: function (a) {
        a.text('taccounting-d-chart', dBars('accrual'));
        a.text('taccounting-d-je', hd('30 April · accrue hosting') + T.entryTbl([['5200', D_HOST, 0], ['2200', 0, D_HOST]], null, true));
        T.tone(a, 'taccounting-d-je', 'amber');
        side(a, 'taccounting-d-side', 'Use first, bill later', ['Japanese: 未払費用.', 'If the amount is not known yet, book a sound <b>estimate</b>; the real bill corrects it next month.']);
        paint(a, D_ALL, 'taccounting-d-chart taccounting-d-je taccounting-d-side');
      }, wait: 4000 },
      { line: D_N.at('k3'), say: f('And a <b>prepaid expense</b>: insurance of {0} paid in April for a year is an asset, used up at {1} a month.', num(D_INS), num(D_INS_M)), run: function (a) {
        a.text('taccounting-d-chart', dBars('accrual'));
        a.text('taccounting-d-je', hd('April · pay for a year, use one month') + T.entryTbl([['1300', D_INS, 0], ['1100', 0, D_INS], ['5400', D_INS_M, 0], ['1300', 0, D_INS_M]], null, true));
        T.tone(a, 'taccounting-d-je', 'blue');
        side(a, 'taccounting-d-side', 'Pay first, use later', ['Japanese: 前払費用.', f('Two entries: pay {0} into Prepaid, then move {1} to expense at month-end.', num(D_INS), num(D_INS_M))]);
        paint(a, D_ALL, 'taccounting-d-chart taccounting-d-je taccounting-d-side');
      }, wait: 4200 },
      { line: D_N.at('h2', 'k1', 'k2', 'k3', 'k4'), say: 'Four timing cases, one idea: when <b>cash</b> and <b>value</b> move in different months, a balance-sheet account carries the gap.', run: function (a) {
        a.text('taccounting-d-grid', dGrid(-1));
        side(a, 'taccounting-d-side', 'Which side?', ['Cash before value: deferred revenue (liability) or prepaid expense (asset).', 'Value before cash: accrued revenue (asset) or accrued expense (liability).']);
        paint(a, D_ALL, 'taccounting-d-grid taccounting-d-side');
      }, wait: 4200 },
      { line: D_N.at('h3', 'y1', 'y2'), say: f('Systems do this with a <b>schedule</b>: contract start, end and amount generate twelve entries of {0}, and a check proves they add up to {1}.', num(D_MONTHLY), num(D_CONTRACT)), run: function (a) {
        a.text('taccounting-d-chart', dBars('accrual'));
        a.text('taccounting-d-je', hd('Schedule row') + tbl([['contract', ''], ['start', ''], ['end', ''], ['amount', 'n'], ['per month', 'n']], [['AOBA-01', '2026-04', '2027-03', num(D_CONTRACT), num(D_MONTHLY)]]) +
          T.small(f('Check: {0} × {1} = {2}; any rounding remainder goes to the last month.', D_MONTHS, num(D_MONTHLY), num(T.sum(D_SCHED)))));
        T.tone(a, 'taccounting-d-je', 'green');
        side(a, 'taccounting-d-side', 'Automate it', ['A monthly job posts what each schedule says.', ['If a contract changes, change the schedule; never hand-edit past months.', 'taccounting-yes']]);
        paint(a, D_ALL, 'taccounting-d-chart taccounting-d-je taccounting-d-side');
      }, wait: 4200 },
      { line: D_N.at('h4', 't1'), say: f('April revenue: <b>{0}</b>, while April cash in was {1}. Both numbers are true; they answer different questions.', num(D_MONTHLY), num(D_CONTRACT)), run: function (a) {
        a.text('taccounting-d-chart', dBars('accrual'));
        a.text('taccounting-d-tag', f('April · revenue {0} · cash received {1}', num(D_MONTHLY), num(D_CONTRACT)));
        side(a, 'taccounting-d-side', 'Remember', ['Revenue when earned, cost when incurred.', 'The balance sheet holds the timing gaps.', ['Schedules + checks make accruals repeatable.', 'taccounting-yes']]);
        paint(a, D_ALL, 'taccounting-d-chart taccounting-d-tag taccounting-d-side taccounting-d-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'double-entry-data': {
      facts: [['Journal entry (仕訳)', 'One business event as two or more lines whose debits equal credits'], ['Debit / credit (借方 / 貸方)', 'Left / right side of an account; which side increases it depends on the account type'],
        ['Accounting equation', 'Assets = Liabilities + Equity; revenue and expenses are part of equity until closed'], ['Compound entry', 'An entry with more than two lines, e.g. part cash, part payable']],
      pitfalls: ['Storing account balances as editable numbers instead of computing them from lines.', 'Saving an unbalanced entry "to fix later": it breaks every report that follows.',
        'Using floating-point numbers for money. Store yen as integers (or a decimal type).', 'Letting debit and credit both be filled on the same line, which makes sums ambiguous.'],
      uses: ['The posting service of any accounting or ERP system validates balance before it commits.', 'Payment and wallet systems use double-entry ledgers so money can never appear or vanish.'],
      interview: [{ q: 'How would you model journal entries in a relational database?', a: 'A header table (id, date, memo, source, created_by) and a lines table (entry_id, account, signed amount or debit/credit, dimensions). Balances are sums over lines. Enforce that each entry sums to zero in the service and with a check in the database.' },
        { q: 'Why is a negative amount on one line not the same as a reversal?', a: 'A reversal is a new entry with the sides swapped, so the original stays visible. Editing a line to a negative number rewrites history and breaks the audit trail.' }]
    },
    'journal-to-statements': {
      facts: [['Journal (仕訳帳)', 'All entries in date order'], ['General ledger (総勘定元帳)', 'The lines grouped by account'], ['Trial balance (試算表)', 'One balance per account; debit total = credit total'],
        ['Profit and loss (損益計算書)', 'Revenue and expenses for a period'], ['Balance sheet (貸借対照表)', 'Assets, liabilities and equity at a date']],
      pitfalls: ['Believing a balanced trial balance means the books are right. Wrong-account and missing entries still balance.', 'Building statements from a separate copy of data instead of the ledger, so they drift.',
        'Forgetting that the current period\'s profit belongs in equity on the balance sheet.'],
      uses: ['Month-end reporting packs are generated from the trial balance plus a mapping to statement lines.', 'Auditors re-perform the trial balance from the journal as a basic data check.'],
      interview: [{ q: 'Your balance sheet does not balance but the trial balance does. Where do you look?', a: 'In the mapping from accounts to statement lines (an account mapped twice or not at all) and in whether current-period profit was carried into equity.' }]
    },
    'chart-of-accounts': {
      facts: [['Chart of accounts (勘定科目表)', 'The list of accounts a company may post to'], ['Normal balance', 'The side (debit or credit) on which an account usually sits'],
        ['Header account', 'A grouping account that cannot be posted to'], ['Dimension', 'An extra field on a line, such as office, project or product, used for analysis']],
      pitfalls: ['One account per office, product or customer: the chart explodes and errors multiply.', 'Reusing a retired code for a new meaning, which corrupts year-on-year comparisons.',
        'Changing account names in place without a history, so old reports look different when re-run.'],
      uses: ['ERP implementations spend weeks on the chart because posting rules, tax codes and reports all hang off it.', 'Group companies map local charts to a group chart for consolidation.'],
      interview: [{ q: 'Sales wants revenue by product. Do you add an account per product?', a: 'Usually no. Keep one or a few revenue accounts and add product as a dimension on the line. Reporting groups by the dimension; the chart stays small and stable.' }]
    },
    'accruals': {
      facts: [['Accrual basis (発生主義)', 'Record revenue when earned and costs when incurred'], ['Deferred revenue (前受金 / 契約負債)', 'Cash received for service not yet given: a liability'],
        ['Accrued expense (未払費用)', 'Cost incurred but not yet billed: a liability'], ['Prepaid expense (前払費用)', 'Paid for service not yet used: an asset']],
      pitfalls: ['Recognising an annual prepayment as revenue in the month the cash arrives.', 'Hand-typing monthly release entries instead of generating them from a schedule.',
        'Leaving rounding remainders unhandled, so a schedule does not add up to the contract.'],
      uses: ['Subscription businesses release deferred revenue monthly from billing schedules.', 'Month-end close books accrued expenses for services received but not yet invoiced.'],
      interview: [{ q: 'A customer pays ¥1,200,000 up front for a year. What happens in April?', a: 'Debit cash and credit deferred revenue ¥1,200,000 on receipt; at month-end move ¥100,000 from deferred revenue to revenue. April revenue is ¥100,000.' }]
    }
  });
})();
