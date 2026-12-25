/* Legal & LegalTech track: Intermediate lessons (level 'mid'): contract lifecycle management in practice,
 * a sample legal systems architecture, and the KPIs and spend data a legal operations team runs on.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each note line has a fixed key and steps find
 * their lines by key (at() throws if a key is missing), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or a jump
 * lands on the same picture as playback. Every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. Every class and id starts with lgt2- (CSS: intermediate.css); shared track
 * classes lgt1-node / lgt1-li / lgt1-side come from core.css, which every page of the track loads.
 * People, companies and figures are fictional examples. General education, not legal advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* f('text {0} and {1}', x, y): one translatable string with numbers filled in */
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="lgt1-li">' + h + '</div>'; };
  var fld = function (k, v, t) { return '<div class="field' + (t ? ' ' + t : '') + '"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral lgt1-moral hidden' }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = keys.indexOf(arguments[k]);
          if (hit < 0) throw new Error('legaltech mid ' + name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };
  var brow = function (label, w, val, t) {
    return '<div class="lgt2-brow ' + t + '"><span>' + label + '</span><i style="width:' + w + 'px"></i><b>' + val + '</b></div>';
  };

  var S = [];

  /* ======================= 1. CLM in practice ======================= */
  var cl = notes('clm-workflow', [
    ['h1', '# Contract lifecycle management (CLM)'],
    ['l1', '- One system from request to renewal'],
    ['', ''],
    ['h2', '# 1 · Intake'],
    ['l2', '- One request form with the key data'],
    ['h3', '# 2 · Draft'],
    ['l3', '- Approved template; self-service for NDAs'],
    ['h4', '# 3 · Negotiate'],
    ['l4', '- The playbook flags every deviation'],
    ['h5', '# 4 · Approve'],
    ['l5', '- Routing by value and risk'],
    ['h6', '# 5 · Sign'],
    ['l6', '- E-signature, sealed file'],
    ['h7', '# 6 · Store and track'],
    ['l7', '- Metadata, obligations, renewal alerts'],
    ['', ''],
    ['h8', '# KPI: cycle time'],
    ['l8', '- Days from request to a signed, filed contract'],
    ['', ''],
    ['h9', '# Takeaway'],
    ['l9', '- Cut the waiting, not the lawyering']
  ]);
  /* [step, days before CLM, days with CLM] for one supply agreement at Kitsune Foods */
  var CL = [['Intake', 3, 1], ['Draft', 4, 1], ['Negotiate', 9, 5], ['Approve', 5, 1], ['Sign', 6, 1], ['Store', 3, 0]];
  var CL_B = sum(CL.map(function (r) { return r[1]; })), CL_A = sum(CL.map(function (r) { return r[2]; }));
  var CL_CUT = Math.round(100 * (CL_B - CL_A) / CL_B);
  var CL_NEG_CUT = Math.round(100 * (CL[2][1] - CL[2][2]) / CL[2][1]);
  var CL_WAIT_B = CL_B - CL[2][1], CL_WAIT_A = CL_A - CL[2][2];
  var CL_VALUE = 18, CL_LIMIT = 10, CL_NOTICE = 90;
  var CL_END = Date.UTC(2027, 2, 31), CL_ALERT = new Date(CL_END - CL_NOTICE * 864e5).toISOString().slice(0, 10);
  if (CL_B !== 30 || CL_A !== 9 || CL_CUT !== 70 || CL_NEG_CUT !== 44 || CL_WAIT_B !== 21 || CL_WAIT_A !== 4 || CL_ALERT !== '2026-12-31') throw new Error('clm-workflow: data');
  var CL_PX = 12, CL_X0 = 140, CL_Y0 = 52, CL_RH = 32;
  var offs = function (col) { var o = [], s = 0; CL.forEach(function (r) { o.push(s); s += r[col]; }); return o; };
  var CL_OB = offs(1), CL_OA = offs(2);
  var CL_L = ids('lgt2-a-l', 6), CL_BB = ids('lgt2-a-b', 6), CL_GB = ids('lgt2-a-g', 6);
  var CL_ALL = CL_L.concat(CL_BB, CL_GB, ['lgt2-a-hdr', 'lgt2-a-tot', 'lgt2-a-det', 'lgt2-a-side', 'lgt2-a-moral']);
  var clTot = function (a, after) {
    a.text('lgt2-a-tot', fld('Before CLM', f('{0} days', CL_B)) + (after ? fld('With CLM', f('{0} days · −{1}%', CL_A, CL_CUT), 'green') : ''));
  };
  var clDet = function (a, title, rows, t) { a.text('lgt2-a-det', hd(title) + rows.join('')); tone(a, 'lgt2-a-det', t); };
  /* show labels + all "before" bars + "after" bars 0..upto (upto = -1: none); highlight row `on` */
  var clRows = function (upto) {
    return CL_L.concat(CL_BB).join(' ') + ' ' + CL_GB.filter(function (g, k) { return k <= upto; }).join(' ');
  };
  var clOn = function (a, k) { mark(a, CL_L, k < 0 ? [] : ['lgt2-a-l' + k], 'lgt2-on'); };
  S.push({
    level: 'mid', id: 'clm-workflow', title: 'Contract Lifecycle Management in Practice', pillar: 'Process', file: 'clm.md',
    tag: 'A <b>CLM</b> system runs a contract from request to renewal, and most of the time it saves is <b>waiting</b>, not legal work.',
    code: cl.code,
    html:
      I('lgt2-a-hdr', 20, 14, '<b>' + 'Supply agreement · days per step' + '</b><span class="lgt2-key lgt2-kb">' + 'before' + '</span><span class="lgt2-key lgt2-kg">' + 'with CLM' + '</span>', { w: 500, cls: 'lgt2-hdr hidden' }) +
      CL.map(function (r, k) {
        var y = CL_Y0 + k * CL_RH;
        return I('lgt2-a-l' + k, 20, y, r[0], { w: 112, h: 28, cls: 'lgt2-rl hidden' }) +
          I('lgt2-a-b' + k, CL_X0 + CL_OB[k] * CL_PX, y + 2, '', { w: r[1] * CL_PX, h: 11, cls: 'lgt2-bar gray hidden' }) +
          I('lgt2-a-g' + k, CL_X0 + CL_OA[k] * CL_PX, y + 15, '', { w: Math.max(r[2] * CL_PX, 4), h: 11, cls: 'lgt2-bar green hidden' });
      }).join('') +
      I('lgt2-a-tot', 20, 248, '', { w: 500, cls: 'lgt2-tot hidden' }) +
      I('lgt2-a-det', 20, 248, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt2-a-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt2-a-moral', 0, 400, 800, 'Cut the waiting, not the lawyering'),
    steps: [
      { line: cl.at('h1', 'l1'), say: f('Today a supply agreement at Kitsune Foods takes <b>{0} days</b>: Word files by email, printing, a company seal, courier, scanning.', CL_B), run: function (a) {
        clOn(a, -1); clTot(a, false);
        side(a, 'lgt2-a-side', 'Before: email and paper', ['Requests arrive by email and chat.', 'Drafts live in personal folders.', 'Nobody can say where a contract is stuck.']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(-1) + ' lgt2-a-tot lgt2-a-side');
      }, wait: 4000 },
      { line: cl.at('h2', 'l2'), say: f('<b>Intake</b>: the business fills one form. Legal gets the counterparty, type and value at once: {0} day instead of {1}.', CL[0][2], CL[0][1]), run: function (a) {
        clOn(a, 0);
        clDet(a, '1 · Intake form', [fld('Counterparty', 'Hikari Logistics'), fld('Type', 'Supply agreement'), fld('Value', f('¥{0}M a year', CL_VALUE)), fld('Needed by', '1 April')], 'blue');
        side(a, 'lgt2-a-side', 'Why a form', ['No back-and-forth to collect facts.', 'Every request gets an ID and an owner.', 'The data feeds the later steps.']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(0) + ' lgt2-a-det lgt2-a-side');
      }, wait: 4000 },
      { line: cl.at('h3', 'l3'), say: '<b>Draft</b>: the system fills an approved template with the intake data. Simple NDAs can be generated by the business itself.', run: function (a) {
        clOn(a, 1);
        clDet(a, '2 · Draft from a template', [li('Template + <b>clause library</b> of approved wording.'), li('Intake fields fill in names, dates and prices.'), li('<b>Self-service</b>: a standard NDA needs no lawyer at all.')], 'blue');
        side(a, 'lgt2-a-side', 'Good to know', ['Templates are owned and versioned by legal.', 'Old drafts copied from email are the main source of errors.']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(1) + ' lgt2-a-det lgt2-a-side');
      }, wait: 3800 },
      { line: cl.at('h4', 'l4'), say: f('<b>Negotiate</b>: the other side’s redline is checked against the <b>playbook</b>. This is real legal work, so it drops least: {0} → {1} days.', CL[2][1], CL[2][2]), run: function (a) {
        clOn(a, 2);
        clDet(a, '3 · Playbook check of the redline', [fld('Liability cap: 12 months of fees', 'accept', 'green'), fld('Payment: 90 days instead of 60', 'fallback', 'amber'), fld('Unlimited liability for delay', 'red line', 'red')], 'purple');
        side(a, 'lgt2-a-side', 'The playbook', ['Preferred position, fallback, red line for each clause.', 'Juniors can negotiate inside the fallbacks.', 'Red lines go to a senior lawyer.']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(2) + ' lgt2-a-det lgt2-a-side');
      }, wait: 4200 },
      { line: cl.at('h5', 'l5'), say: f('<b>Approve</b>: rules route the contract. At ¥{0}M it is above the ¥{1}M limit, so it goes to the head of legal automatically.', CL_VALUE, CL_LIMIT), run: function (a) {
        clOn(a, 3);
        clDet(a, '4 · Approval matrix', [fld(f('Under ¥{0}M, on playbook', CL_LIMIT), 'legal manager'), fld(f('¥{0}M or more', CL_LIMIT), 'head of legal', 'amber'), fld('Any red-line clause', '+ finance director')], 'amber');
        side(a, 'lgt2-a-side', 'Before vs after', [f('Before: {0} days chasing signatures on a paper form.', CL[3][1]), f('After: {0} day, with reminders.', CL[3][2]), 'In Japan this often mirrors the 稟議 (ringi) approval chain.']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(3) + ' lgt2-a-det lgt2-a-side');
      }, wait: 4200 },
      { line: cl.at('h6', 'l6'), say: f('<b>Sign</b>: e-signature replaces printing, the seal and the courier: {0} days become {1}.', CL[4][1], CL[4][2]), run: function (a) {
        clOn(a, 4);
        clDet(a, '5 · E-signature', [li('Both sides sign online, in any order the contract needs.'), li('The final PDF is sealed; any change breaks the seal.'), li('An audit trail records who signed, when and from where.')], 'green');
        side(a, 'lgt2-a-side', 'Watch out', ['Some counterparties still ask for paper.', 'Keep a paper route, but make digital the default.']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(4) + ' lgt2-a-det lgt2-a-side');
      }, wait: 3800 },
      { line: cl.at('h7', 'l7'), say: f('<b>Store and track</b>: the signed file is filed with its dates. It renews unless cancelled {0} days ahead, so an alert fires on <b>{1}</b>.', CL_NOTICE, CL_ALERT), run: function (a) {
        clOn(a, 5);
        clDet(a, '6 · Repository record', [fld('Term', '2026-04-01 → 2027-03-31'), fld('Auto-renewal', f('yes · {0} days notice', CL_NOTICE)), fld('Renewal alert', CL_ALERT, 'amber'), fld('Obligation', 'monthly delivery report')], 'amber');
        side(a, 'lgt2-a-side', 'Filing is now automatic', ['Zero days: the record is created at signature.', 'Obligations get owners and due dates.', 'Searchable by party, date or clause.']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(5) + ' lgt2-a-det lgt2-a-side');
      }, wait: 4200 },
      { line: cl.at('h8', 'l8'), say: f('<b>Cycle time</b>, the main CLM KPI, falls from {0} to <b>{1} days</b>, a cut of {2}%.', CL_B, CL_A, CL_CUT), run: function (a) {
        clOn(a, -1); clTot(a, true);
        side(a, 'lgt2-a-side', 'Measure it', ['Start the clock at the request, not at first draft.', 'Track the median and the slowest 10%.', 'Show it per contract type.']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(5) + ' lgt2-a-tot lgt2-a-side');
      }, wait: 4000 },
      { line: cl.at('h9', 'l9'), say: f('Waiting time fell from {0} to {1} days; negotiation only by {2}%. <b>CLM cuts the waiting, not the lawyering.</b>', CL_WAIT_B, CL_WAIT_A, CL_NEG_CUT), run: function (a) {
        clOn(a, 2); clTot(a, true);
        side(a, 'lgt2-a-side', 'Remember', ['Intake → draft → negotiate → approve → sign → store.', 'Most days lost are hand-offs and paper.', 'Lawyers keep their time for the hard clauses.']);
        paint(a, CL_ALL, 'lgt2-a-hdr ' + clRows(5) + ' lgt2-a-tot lgt2-a-side lgt2-a-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. A sample legal systems architecture ======================= */
  var ar = notes('legal-systems-map', [
    ['h1', '# A legal department’s systems'],
    ['l1', '- Few systems, linked by shared IDs'],
    ['', ''],
    ['h2', '# Front door'],
    ['l2', '- Intake portal: every request, one place'],
    ['h3', '# Contracts'],
    ['l3', '- CLM + repository; e-signature'],
    ['l4', '- Counterparty data from CRM and ERP'],
    ['h4', '# Matters and spend'],
    ['l5', '- Matter management for disputes and advice'],
    ['l6', '- E-billing checks law-firm invoices'],
    ['', ''],
    ['h5', '# Core data'],
    ['l7', '- Contract, matter, invoice, counterparty'],
    ['l8', '- Access by matter (ethical walls)'],
    ['', ''],
    ['h6', '# Reporting'],
    ['l9', '- Warehouse + dashboards for KPIs'],
    ['', ''],
    ['h7', '# Takeaway'],
    ['l10', '- Design the data keys first, then the tools']
  ]);
  /* records held by Kitsune Foods' legal systems */
  var AR_DATA = [['Contract', 4200, 'CLM'], ['Matter', 310, 'Matter management'], ['Invoice', 1150, 'E-billing'], ['Counterparty', 2600, 'CRM / ERP']];
  var AR_TOTAL = sum(AR_DATA.map(function (d) { return d[1]; }));
  if (AR_TOTAL !== 8260) throw new Error('legal-systems-map: data');
  /* node grid: columns x 20/190/360, rows y 24/134/244, 150 x 64 */
  var AR_N = [
    ['users', 20, 24, 'Business users', 'sales · procurement · HR', 'gray'],
    ['intake', 190, 24, 'Intake portal', 'one front door', 'blue'],
    ['clm', 360, 24, 'CLM + repository', 'drafts · signed files', 'blue'],
    ['crm', 20, 134, 'CRM / ERP', 'customers · suppliers', 'gray'],
    ['matter', 190, 134, 'Matter management', 'disputes · advice', 'red'],
    ['esign', 360, 134, 'E-signature', 'sign · seal · audit trail', 'green'],
    ['erp', 20, 244, 'Accounting', 'pays invoices', 'gray'],
    ['ebill', 190, 244, 'E-billing', 'checks invoices', 'amber'],
    ['firms', 360, 244, 'Law firms', 'send invoices', 'purple']
  ];
  var AR_ID = function (k) { return 'lgt2-b-' + k; };
  var AR_W = [
    ['w0', 'M 170 56 L 188 56'], ['w1', 'M 340 56 L 358 56'], ['w2', 'M 265 88 L 265 132'], ['w3', 'M 435 88 L 435 132'],
    ['w4', 'M 170 140 L 200 90'], ['w5', 'M 265 198 L 265 242'], ['w6', 'M 360 276 L 342 276'], ['w7', 'M 190 276 L 172 276'],
    ['w8', 'M 95 308 L 95 334'], ['w9', 'M 265 308 L 265 334'], ['w10', 'M 510 66 L 526 66 L 526 360 L 512 360']
  ];
  var AR_WI = AR_W.map(function (w) { return 'lgt2-b-' + w[0]; });
  var AR_NI = AR_N.map(function (n) { return AR_ID(n[0]); });
  var AR_ALL = AR_NI.concat(['lgt2-b-bi', 'lgt2-b-data', 'lgt2-b-side', 'lgt2-b-moral']);
  var arNodes = function (list) { return list.split(' ').map(AR_ID).join(' '); };
  var arWires = function (list) { return list ? list.split(' ').map(function (w) { return 'lgt2-b-' + w; }).join(' ') : ''; };
  var arOn = function (a, list) { mark(a, AR_NI, list ? list.split(' ').map(AR_ID) : [], 'lgt1-on'); };
  var AR_FULL = 'users intake clm crm matter esign erp ebill firms';
  var AR_FULLW = 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9 w10';
  var arData = function () {
    return hd(f('Core data objects · {0} records', num(AR_TOTAL))) + AR_DATA.map(function (d) {
      return fld('<b>' + d[0] + '</b> · ' + d[2], num(d[1]));
    }).join('') + li('Shared keys: <b>counterparty ID</b> and <b>matter ID</b> link every record.');
  };
  S.push({
    level: 'mid', id: 'legal-systems-map', title: 'Legal Systems and Data: A Sample Architecture', pillar: 'Systems', file: 'systems.md',
    tag: 'A legal department runs on a few linked systems: <b>intake</b>, <b>CLM</b>, <b>e-signature</b>, <b>matters</b> and <b>e-billing</b>, joined by shared data.',
    code: ar.code,
    html: svg(AR_W.map(function (w) { return wire('lgt2-b-' + w[0], w[1], {}); }).join('')) +
      AR_N.map(function (n) { return I(AR_ID(n[0]), n[1], n[2], '<b>' + n[3] + '</b><small>' + n[4] + '</small>', { w: 150, h: 64, cls: 'lgt1-node ' + n[5] + ' hidden' }); }).join('') +
      I('lgt2-b-bi', 20, 336, '<b>' + 'Data warehouse + KPI dashboards' + '</b>', { w: 490, h: 46, cls: 'lgt1-node purple hidden' }) +
      I('lgt2-b-data', 20, 24, '', { w: 490, cls: 'card blue hidden' }) +
      I('lgt2-b-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt2-b-moral', 0, 400, 800, 'Design the data keys first, then the tools'),
    steps: [
      { line: ar.at('h1', 'l1'), say: 'Requests start with the <b>business</b>. Without a system they arrive by email, chat and hallway questions, and nobody can count them.', run: function (a) {
        arOn(a, 'users');
        side(a, 'lgt2-b-side', 'The starting point', ['Kitsune Foods has 6 lawyers and 1,200 requests a year.', 'Email inboxes are the “system” today.', 'Goal: every request tracked, every contract findable.']);
        paint(a, AR_ALL, arNodes('users') + ' lgt2-b-side'); wires(a, AR_WI, '');
      }, wait: 3800 },
      { line: ar.at('h2', 'l2'), say: 'An <b>intake portal</b> is the front door: one form, then routing. Contract requests go to CLM; disputes and advice become <b>matters</b>.', run: function (a) {
        arOn(a, 'intake');
        side(a, 'lgt2-b-side', 'Intake portal', ['A form or a chat bot in the tools staff already use.', 'Routes by type, value and urgency.', 'Gives the business a status page.']);
        paint(a, AR_ALL, arNodes('users intake clm matter') + ' lgt2-b-side'); wires(a, AR_WI, arWires('w0 w1 w2'));
        a.send('lgt2-b-users', 'lgt2-b-intake', 'request');
      }, wait: 4000 },
      { line: ar.at('h3', 'l3'), say: '<b>CLM</b> holds drafts, versions and the signed repository. It sends the final draft to <b>e-signature</b>, and the sealed file comes back.', run: function (a) {
        arOn(a, 'clm esign');
        side(a, 'lgt2-b-side', 'Contract systems', ['CLM is the system of record for contracts.', 'E-signature is often a separate service, linked by API.', 'The signed PDF and audit trail are stored together.']);
        paint(a, AR_ALL, arNodes('users intake clm matter esign') + ' lgt2-b-side'); wires(a, AR_WI, arWires('w0 w1 w2 w3'));
        a.send('lgt2-b-clm', 'lgt2-b-esign', 'final PDF');
      }, wait: 4000 },
      { line: ar.at('l4'), say: 'Counterparty names, addresses and deal values come from <b>CRM</b> (customers) and <b>ERP</b> (suppliers), so nobody types them twice.', run: function (a) {
        arOn(a, 'crm intake');
        side(a, 'lgt2-b-side', 'Master data', ['One counterparty ID across sales, purchasing and legal.', 'Wrong legal names on contracts are a common error.', 'Integration beats copy and paste.']);
        paint(a, AR_ALL, arNodes('users intake clm matter esign crm') + ' lgt2-b-side'); wires(a, AR_WI, arWires('w0 w1 w2 w3 w4'));
        a.send('lgt2-b-crm', 'lgt2-b-intake', 'party data');
      }, wait: 4000 },
      { line: ar.at('h4', 'l5'), say: '<b>Matter management</b> tracks each dispute or advice question: parties, deadlines, documents, the law firm and the budget.', run: function (a) {
        arOn(a, 'matter');
        side(a, 'lgt2-b-side', 'Matter management', ['Each matter has an ID, an owner and a budget.', 'Court deadlines get reminders.', 'Documents are filed by matter, not by person.']);
        paint(a, AR_ALL, arNodes('users intake clm matter esign crm') + ' lgt2-b-side'); wires(a, AR_WI, arWires('w0 w1 w2 w3 w4'));
      }, wait: 3800 },
      { line: ar.at('l6'), say: '<b>E-billing</b>: law firms send invoices electronically, often in the LEDES format. Each line is checked against the matter budget and billing rules, then paid.', run: function (a) {
        arOn(a, 'ebill firms');
        side(a, 'lgt2-b-side', 'E-billing', ['LEDES: a standard file format for legal invoices.', 'Task codes say what each hour was for.', 'Approved invoices go to accounting for payment.']);
        paint(a, AR_ALL, arNodes(AR_FULL) + ' lgt2-b-side'); wires(a, AR_WI, arWires('w0 w1 w2 w3 w4 w5 w6 w7'));
        a.send('lgt2-b-firms', 'lgt2-b-ebill', 'invoice');
      }, wait: 4200 },
      { line: ar.at('h5', 'l7', 'l8'), say: f('Under the boxes sit four data objects, <b>{0} records</b> in all. The counterparty ID and matter ID tie them together.', num(AR_TOTAL)), run: function (a) {
        a.text('lgt2-b-data', arData());
        side(a, 'lgt2-b-side', 'Access control', ['Legal data is confidential, often privileged.', '<b>Ethical walls</b>: only the matter team sees a sensitive matter.', 'Single sign-on and audit logs on every system.']);
        paint(a, AR_ALL, 'lgt2-b-data lgt2-b-side'); wires(a, AR_WI, '');
      }, wait: 4400 },
      { line: ar.at('h6', 'l9'), say: 'A <b>data warehouse</b> collects records from CLM, e-billing and accounting, so dashboards can show cycle time, volume and spend.', run: function (a) {
        arOn(a, 'clm ebill erp');
        side(a, 'lgt2-b-side', 'Reporting', ['Nightly loads are enough for most legal KPIs.', 'Clean IDs make the joins possible.', 'The next lesson reads these dashboards.']);
        paint(a, AR_ALL, arNodes(AR_FULL) + ' lgt2-b-bi lgt2-b-side'); wires(a, AR_WI, arWires(AR_FULLW));
      }, wait: 4000 },
      { line: ar.at('h7', 'l10'), say: 'Tools change every few years; the data model stays. <b>Design the shared keys first</b>, then choose the tools.', run: function (a) {
        arOn(a, '');
        side(a, 'lgt2-b-side', 'Remember', ['Front door → CLM / matters → sign / bill → report.', 'One counterparty ID, one matter ID.', 'Confidentiality is a design rule, not an add-on.']);
        paint(a, AR_ALL, arNodes(AR_FULL) + ' lgt2-b-bi lgt2-b-side lgt2-b-moral'); wires(a, AR_WI, arWires(AR_FULLW));
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Legal KPIs and spend data ======================= */
  var kp = notes('legal-kpis', [
    ['h1', '# Legal operations dashboard'],
    ['l1', '- Volume, speed, cost, quality'],
    ['', ''],
    ['h2', '# Volume'],
    ['l2', '- Requests by type'],
    ['h3', '# Speed'],
    ['l3', '- Cycle time: use the median'],
    ['h4', '# Self-service'],
    ['l4', '- Share of NDAs done without a lawyer'],
    ['', ''],
    ['h5', '# Spend'],
    ['l5', '- Outside counsel vs budget'],
    ['l6', '- Spend by law firm'],
    ['l7', '- Invoice review: lines cut'],
    ['', ''],
    ['h6', '# Good KPIs'],
    ['l8', '- Defined, owned, with a target and a trend'],
    ['', ''],
    ['h7', '# Takeaway'],
    ['l9', '- Few numbers, each tied to a decision']
  ]);
  /* Kitsune Foods legal, one quarter */
  var KP_REQ = [['Contracts', 180, 'blue'], ['Advice', 75, 'purple'], ['Compliance', 30, 'amber'], ['Disputes', 15, 'red']];
  var KP_RT = sum(KP_REQ.map(function (r) { return r[1]; }));
  var KP_CT = [['0–5 days', 120], ['6–10 days', 90], ['11–20 days', 60], ['21+ days', 30]];
  var KP_CTT = sum(KP_CT.map(function (r) { return r[1]; }));
  var KP_MED_BUCKET = (function () { var c = 0; for (var k = 0; k < KP_CT.length; k++) { c += KP_CT[k][1]; if (c >= KP_CTT / 2) return k; } return -1; })();
  var KP_NDA = 120, KP_SELF = 72, KP_SELFPCT = Math.round(100 * KP_SELF / KP_NDA);
  var KP_BUD = 40, KP_FIRMS = [['Aoba Law', 24, 'amber'], ['Minato Partners', 14, 'blue'], ['Kawa & Co.', 8, 'purple']];
  var KP_ACT = sum(KP_FIRMS.map(function (r) { return r[1]; })), KP_ACTPCT = Math.round(100 * KP_ACT / KP_BUD);
  var KP_LINES = 400, KP_FLAG = 32, KP_FLAGPCT = Math.round(100 * KP_FLAG / KP_LINES), KP_CUT = 2.3, KP_CUTPCT = Math.round(100 * KP_CUT / KP_ACT);
  var KP_CTMED = 9, KP_CTTARGET = 10;
  if (KP_RT !== 300 || KP_CTT !== KP_RT || KP_MED_BUCKET !== 1 || KP_SELFPCT !== 60 || KP_ACT !== 46 || KP_ACTPCT !== 115 || KP_FLAGPCT !== 8 || KP_CUTPCT !== 5) throw new Error('legal-kpis: data');
  var KP_T = ids('lgt2-c-t', 4);
  var KP_ALL = KP_T.concat(['lgt2-c-ch', 'lgt2-c-rules', 'lgt2-c-side', 'lgt2-c-moral']);
  var KP_TX = [20, 146, 272, 398];
  var kpTile = function (a, k, label, val, t) { a.text('lgt2-c-t' + k, '<small>' + label + '</small><b>' + val + '</b>'); tone(a, 'lgt2-c-t' + k, t); };
  var kpTiles = function (a, n) {
    kpTile(a, 0, 'Requests', n > 0 ? num(KP_RT) : '–', n > 0 ? 'blue' : 'gray');
    kpTile(a, 1, 'Median cycle time', n > 1 ? f('{0} days', KP_CTMED) : '–', n > 1 ? 'green' : 'gray');
    kpTile(a, 2, 'NDA self-service', n > 2 ? KP_SELFPCT + '%' : '–', n > 2 ? 'green' : 'gray');
    kpTile(a, 3, 'Spend vs budget', n > 3 ? KP_ACTPCT + '%' : '–', n > 3 ? 'red' : 'gray');
  };
  var kpChart = function (a, title, rows, t) { a.text('lgt2-c-ch', hd(title) + rows.join('')); tone(a, 'lgt2-c-ch', t); };
  S.push({
    level: 'mid', id: 'legal-kpis', title: 'Legal KPIs and Spend Data', pillar: 'KPIs', file: 'kpis.md',
    tag: 'A legal operations dashboard tracks <b>volume, speed, self-service and spend</b>, and each number should lead to a decision.',
    code: kp.code,
    html: KP_T.map(function (t, k) { return I(t, KP_TX[k], 20, '', { w: 116, h: 78, cls: 'lgt2-tile gray hidden' }); }).join('') +
      I('lgt2-c-ch', 20, 116, '', { w: 494, cls: 'card gray hidden' }) +
      I('lgt2-c-rules', 20, 116, hd('What makes a good legal KPI') +
        li('<b>Defined</b>: “cycle time = request to signed and filed”, written down.') +
        li('<b>Owned</b>: one person explains it each month.') +
        li('<b>Target and trend</b>: one number alone says little.') +
        li('<b>Tied to a decision</b>: e.g. spend over budget → review the firm panel.'), { w: 494, cls: 'card purple hidden' }) +
      I('lgt2-c-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt2-c-moral', 0, 400, 800, 'Few numbers, each tied to a decision'),
    steps: [
      { line: kp.at('h1', 'l1'), say: 'Legal is often seen as a cost with no numbers. A <b>legal operations</b> dashboard answers four questions: how much, how fast, how cheaply, how well.', run: function (a) {
        kpTiles(a, 0);
        side(a, 'lgt2-c-side', 'Legal operations', ['Runs legal like a business: budget, vendors, tools, data.', 'Data comes from intake, CLM and e-billing.', 'One quarter at Kitsune Foods.']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-side');
      }, wait: 3800 },
      { line: kp.at('h2', 'l2'), say: f('<b>Volume</b>: {0} requests this quarter, {1} of them contracts. Volume shows where people and tools are needed.', KP_RT, KP_REQ[0][1]), run: function (a) {
        kpTiles(a, 1);
        kpChart(a, f('Requests by type · {0}', KP_RT), KP_REQ.map(function (r) { return brow(r[0], Math.round(r[1] * 1.5), r[1], r[2]); }), 'blue');
        side(a, 'lgt2-c-side', 'Read it', [f('Contracts: {0}% of all work.', Math.round(100 * KP_REQ[0][1] / KP_RT)), 'Rising advice requests can mean a new product or law.', 'Count from intake, not from memory.']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-ch lgt2-c-side');
      }, wait: 4000 },
      { line: kp.at('h3', 'l3'), say: f('<b>Speed</b>: most contracts close within 10 days. The median is <b>{0} days</b>, inside the {1}-day target; {2} took over 20.', KP_CTMED, KP_CTTARGET, KP_CT[3][1]), run: function (a) {
        kpTiles(a, 2);
        kpChart(a, 'Cycle time · requests per band', KP_CT.map(function (r, k) { return brow(r[0], Math.round(r[1] * 2.2), r[1], k === KP_MED_BUCKET ? 'green' : 'gray'); }), 'green');
        side(a, 'lgt2-c-side', 'Why the median', ['A few huge deals pull the average up.', 'The median is the typical request.', 'Also watch the slow tail: those are the complaints.']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-ch lgt2-c-side');
      }, wait: 4200 },
      { line: kp.at('h4', 'l4'), say: f('<b>Self-service</b>: {0} of {1} NDAs were generated by the business from a template, <b>{2}%</b>, with no lawyer time.', KP_SELF, KP_NDA, KP_SELFPCT), run: function (a) {
        kpTiles(a, 3);
        kpChart(a, f('NDAs this quarter · {0}', KP_NDA), [brow('Self-service', Math.round(KP_SELF * 3), KP_SELF, 'green'), brow('By a lawyer', Math.round((KP_NDA - KP_SELF) * 3), KP_NDA - KP_SELF, 'gray')], 'green');
        side(a, 'lgt2-c-side', 'Why it matters', ['Every self-service NDA frees about an hour.', 'Lawyers move to work that needs judgement.', 'Check quality with spot reviews.']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-ch lgt2-c-side');
      }, wait: 4000 },
      { line: kp.at('h5', 'l5'), say: f('<b>Spend</b>: outside counsel cost ¥{0}M against a budget of ¥{1}M, <b>{2}%</b>. The tile turns red.', KP_ACT, KP_BUD, KP_ACTPCT), run: function (a) {
        kpTiles(a, 4);
        kpChart(a, 'Outside counsel · ¥ million', [brow('Budget', KP_BUD * 6, '¥' + KP_BUD + 'M', 'gray'), brow('Actual', KP_ACT * 6, '¥' + KP_ACT + 'M', 'red')], 'red');
        side(a, 'lgt2-c-side', 'Ask why', ['A new dispute? A firm over its estimate?', 'Budget per matter shows where it went.', 'The total alone hides the cause.']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-ch lgt2-c-side');
      }, wait: 4000 },
      { line: kp.at('l6'), say: f('By firm: <b>Aoba Law</b> took ¥{0}M of the ¥{1}M, mostly for one supplier dispute that ran over its estimate.', KP_FIRMS[0][1], KP_ACT), run: function (a) {
        kpTiles(a, 4);
        kpChart(a, 'Spend by law firm · ¥ million', KP_FIRMS.map(function (r) { return brow(r[0], r[1] * 12, '¥' + r[1] + 'M', r[2]); }), 'amber');
        side(a, 'lgt2-c-side', 'Decisions it drives', ['Ask the firm for a new estimate.', 'Move routine work to a cheaper firm.', 'Agree fixed or capped fees next year.']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-ch lgt2-c-side');
      }, wait: 4000 },
      { line: kp.at('l7'), say: f('<b>Invoice review</b>: {0} of {1} invoice lines ({2}%) broke the billing rules and were cut, saving ¥{3}M, {4}% of spend.', KP_FLAG, KP_LINES, KP_FLAGPCT, KP_CUT, KP_CUTPCT), run: function (a) {
        kpTiles(a, 4);
        kpChart(a, f('E-billing review · {0} lines', KP_LINES), [fld('Lines passed', num(KP_LINES - KP_FLAG), 'green'), fld('Lines cut', KP_FLAG, 'red'), fld('Typical reasons', 'block billing · junior training time'), fld('Saved', '¥' + KP_CUT + 'M', 'green')], 'amber');
        side(a, 'lgt2-c-side', 'Billing guidelines', ['Rules the firms agree to in advance.', '<b>Block billing</b>: many tasks in one time entry, hard to check.', 'Software flags the lines; a person decides.']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-ch lgt2-c-side');
      }, wait: 4400 },
      { line: kp.at('h6', 'l8'), say: 'A KPI is useful only when it is <b>defined, owned</b>, has a <b>target and a trend</b>, and is tied to a decision.', run: function (a) {
        kpTiles(a, 4);
        side(a, 'lgt2-c-side', 'Avoid', ['Counting hours worked: it rewards slowness.', 'Twenty KPIs nobody reads.', 'Numbers that change definition each month.']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-rules lgt2-c-side');
      }, wait: 4000 },
      { line: kp.at('h7', 'l9'), say: '<b>Four tiles, four decisions</b>: staff where the volume is, fix the slow tail, grow self-service, and manage the firms.', run: function (a) {
        kpTiles(a, 4);
        kpChart(a, 'This quarter’s actions', [fld('Volume', 'add a contract template for logistics'), fld('Speed', 'review the 30 slowest requests'), fld('Self-service', 'add the sales NDA'), fld('Spend', 'new estimate from Aoba Law', 'red')], 'gray');
        side(a, 'lgt2-c-side', 'Remember', ['Volume, speed, self-service, spend.', 'Median, not average, for cycle time.', 'Every red tile needs an owner and an action.']);
        paint(a, KP_ALL, KP_T.join(' ') + ' lgt2-c-ch lgt2-c-side lgt2-c-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'clm-workflow': {
      facts: [
        ['CLM', 'Contract lifecycle management: intake, drafting, negotiation, approval, signature, storage and obligations in one system'],
        ['Clause library', 'Approved clause wording with fallbacks, maintained by legal'],
        ['Approval matrix', 'Rules that send a contract to the right approver by value, type or risk'],
        ['Cycle time', 'Time from request to a signed, filed contract; usually reported as a median'],
        ['Auto-renewal and notice period', 'A contract that renews unless cancelled a set number of days before the end date']
      ],
      pitfalls: [
        'Starting with the repository and never fixing intake: the mess just moves into a new system.',
        'Putting every contract through the same heavy workflow: low-risk NDAs should be self-service.',
        'Measuring from first draft instead of from the request, which hides the waiting time.'
      ],
      uses: [
        'Rolling out self-service NDAs for the sales team.',
        'Building renewal alerts so the company stops paying for services it meant to cancel.',
        'Mapping approval rules onto an existing ringi approval chain in a Japanese company.'
      ],
      interview: [
        { q: 'Where does CLM save the most time, and why?', a: 'In the hand-offs: intake, approvals, signature and filing. Negotiation is real legal work and shrinks less. In our example waiting fell from 21 to 4 days while negotiation fell from 9 to 5.' },
        { q: 'What data should a contract record hold after signature?', a: 'Parties, contract type, value, start and end dates, renewal and notice terms, key obligations with owners and due dates, and a link to the signed file and its audit trail.' }
      ]
    },
    'legal-systems-map': {
      facts: [
        ['Intake portal', 'One front door for legal requests that routes them by type, value and urgency'],
        ['Matter management', 'System for disputes and advice: parties, deadlines, documents, outside counsel, budget'],
        ['E-billing', 'Electronic invoice review against budgets and billing guidelines; LEDES is a common file format'],
        ['Ethical wall', 'Access rule that keeps a sensitive matter visible only to its team'],
        ['Master data', 'Shared reference records, such as one ID per counterparty, used by many systems']
      ],
      pitfalls: [
        'Buying one tool per problem with no shared IDs, so no report can join contracts, matters and spend.',
        'Copying counterparty names by hand, which puts wrong legal entity names into signed contracts.',
        'Treating confidentiality as an afterthought: legal systems need per-matter access and audit logs from day one.'
      ],
      uses: [
        'Drawing the target architecture for a legal department’s three-year tool plan.',
        'Integrating e-signature with CLM so signed files file themselves.',
        'Feeding e-billing and CLM data to a warehouse for the legal KPI dashboard.'
      ],
      interview: [
        { q: 'Sketch the core systems of an in-house legal team.', a: 'An intake portal as front door; CLM with a repository plus e-signature for contracts; matter management and e-billing for disputes and outside counsel; links to CRM/ERP for counterparty data and to accounting for payments; a warehouse for reporting.' },
        { q: 'Why do legal systems need finer access control than most business systems?', a: 'They hold privileged and confidential material, such as dispute strategy or deal terms. Access by matter, ethical walls, single sign-on and audit logs keep it to the people who need it.' }
      ]
    },
    'legal-kpis': {
      facts: [
        ['Legal operations', 'The function that runs legal as a business: budget, vendors, tools, data'],
        ['Median cycle time', 'The middle value of request-to-signature times; robust against a few huge deals'],
        ['Self-service rate', 'Share of standard documents produced by the business without lawyer time'],
        ['Spend vs budget', 'Outside counsel actual ÷ budget; over 100% needs an explanation'],
        ['Billing guidelines', 'Rules for law-firm invoices, e.g. no block billing, no charges for training juniors']
      ],
      pitfalls: [
        'Reporting the average cycle time, which one big deal can distort.',
        'Tracking many KPIs with no owner, so none of them changes anything.',
        'Reading total spend without breaking it down by matter and firm.'
      ],
      uses: [
        'A quarterly report from the head of legal to the CFO.',
        'Choosing which firms stay on the panel next year.',
        'Proving the value of a CLM or self-service rollout with before/after numbers.'
      ],
      interview: [
        { q: 'Which four KPIs would you put on a legal dashboard first?', a: 'Request volume by type, median contract cycle time, self-service rate for standard documents, and outside counsel spend against budget, each with a target, an owner and a trend.' },
        { q: 'Outside counsel spend is 115% of budget. What do you do?', a: 'Break it down by matter and firm to find the cause, ask the firm for a new estimate, check invoices against the billing guidelines, and for next year consider fixed or capped fees and moving routine work in-house.' }
      ]
    }
  });
})();
