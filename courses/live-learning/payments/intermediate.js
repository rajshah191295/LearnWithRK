/* Payments & Cards track: Intermediate lessons (level 'mid'): the systems inside a PSP (sample architecture),
 * tokenisation, settlement files and reconciliation, and the payments KPIs.
 * Stage is 800 x 450 px. NOTES panel; steps find their note line by a fixed key (notes() rows are [key, text]).
 * Every step paints its full end state, so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Every class and id starts with pay- (CSS: core.css + intermediate.css).
 * People, companies and figures are fictional examples; fee rates are example rates. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + num(n); };
  var f = function (s) { var args = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="pay-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var box = function (title, sub) { return '<b>' + title + '</b><small>' + sub + '</small>'; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral pay-moral hidden' }); };

  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (!arguments[k] || i < 0) throw new Error('payments mid ' + name + ': note key not found: ' + arguments[k]);
          out.push(i);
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

  var S = [];

  /* ======================= 1. Inside a PSP: the systems map ======================= */
  var PS = notes('pay-psp-stack', [
    ['h1', '# Sample architecture: one card payment at a PSP'],
    ['c', '1. Checkout: hosted fields send the card to the vault'],
    ['v', '   Vault (PCI zone): card number → token'],
    ['g', '2. API gateway: auth, idempotency key, validation'],
    ['r', '3. Risk engine: a fraud score in milliseconds'],
    ['o', '4. Router: picks the acquirer (cost, approval, health)'],
    ['l', '5. Response: about 720 ms end to end'],
    ['', ''],
    ['h2', '# After the answer'],
    ['d', '- Ledger: double-entry record of every amount'],
    ['w', '- Webhooks: tell the shop’s server what happened'],
    ['s', '- Settlement and reconciliation: read acquirer files'],
    ['p', '- Payouts and disputes; data warehouse for KPIs'],
    ['', ''],
    ['h3', '# Takeaway'],
    ['t', 'A payment is a message flow plus a ledger']
  ]);
  /* [id suffix, x, y, w, h, tone, title, sub] */
  var PS_N = [
    ['chk', 20, 40, 130, 64, 'blue', 'Checkout', 'hosted fields · SDK'],
    ['api', 180, 40, 130, 64, 'blue', 'API gateway', 'auth · idempotency'],
    ['risk', 340, 40, 130, 64, 'red', 'Risk engine', 'fraud score'],
    ['rtr', 500, 40, 130, 64, 'purple', 'Router', 'picks an acquirer'],
    ['aqa', 660, 20, 130, 52, 'green', 'Acquirer A', 'domestic cards'],
    ['aqb', 660, 84, 130, 52, 'green', 'Acquirer B', 'backup · foreign cards'],
    ['vlt', 180, 176, 130, 64, 'amber', 'Token vault', 'card number ↔ token'],
    ['ldg', 340, 176, 130, 64, 'purple', 'Ledger', 'double-entry'],
    ['stl', 660, 176, 130, 64, 'green', 'Settlement', 'files · reconciliation'],
    ['whk', 340, 290, 130, 64, 'blue', 'Webhooks', 'tell the shop'],
    ['dsp', 500, 290, 130, 64, 'red', 'Disputes', 'chargebacks · evidence'],
    ['pay', 660, 290, 130, 64, 'green', 'Payouts', 'pay the merchants'],
    ['dwh', 20, 290, 290, 64, 'gray', 'Data warehouse', 'every event → KPIs and fraud models']
  ];
  var PS_ID = PS_N.map(function (n) { return 'pay-ps-' + n[0]; });
  var P = function (k) { return PS_ID[k]; };
  var PS_WD = [
    'M 152 72 L 176 72',            /* 0 checkout -> api */
    'M 312 72 L 336 72',            /* 1 api -> risk */
    'M 472 72 L 496 72',            /* 2 risk -> router */
    'M 632 66 L 656 48',            /* 3 router -> acquirer A */
    'M 632 80 L 656 108',           /* 4 router -> acquirer B */
    'M 85 106 L 85 208 L 176 208',  /* 5 checkout -> vault */
    'M 245 106 L 245 172',          /* 6 api -> vault (token lookup) */
    'M 560 106 L 440 172',          /* 7 router -> ledger */
    'M 405 242 L 405 286',          /* 8 ledger -> webhooks */
    'M 656 208 L 474 208',          /* 9 settlement -> ledger (match) */
    'M 725 138 L 725 172',          /* 10 acquirer files -> settlement */
    'M 725 242 L 725 286',          /* 11 settlement -> payouts */
    'M 360 242 L 300 286'           /* 12 ledger -> warehouse */
  ];
  var PS_W = ids('pay-ps-w', PS_WD.length);
  /* latency budget of one authorisation, in ms */
  var PS_LAT = [['shop → API', 40, 'blue'], ['risk', 15, 'red'], ['route', 5, 'purple'], ['acquirer → network → issuer', 620, 'green'], ['back', 40, 'blue']];
  var PS_MS = sum(PS_LAT.map(function (l) { return l[1]; }));
  if (PS_MS !== 720 || PS_N.length !== 13) throw new Error('pay-psp-stack: data drifted');
  var PS_ALL = PS_ID.concat(['pay-ps-pci', 'pay-ps-lat', 'pay-ps-moral']);
  var psLat = (function () {
    return hd(f('Latency budget: {0} ms', PS_MS)) + '<div class="pay-lat">' + PS_LAT.map(function (l) {
      var w = Math.max(5, Math.round(700 * l[1] / PS_MS));
      return '<span class="' + l[2] + '" style="width:' + w + 'px">' + (l[1] >= 40 ? l[1] + ' ms' : '') + '</span>';
    }).join('') + '</div>';
  })();
  var psPaint = function (a, n, w, hot, extra) {
    paint(a, PS_ALL, n.map(P).join(' ') + (extra ? ' ' + extra : ''));
    wires(a, PS_W, w.map(function (k) { return PS_W[k]; }).join(' '));
    mark(a, PS_ID, hot.map(P), 'pay-on');
  };
  var PS_CORE = [0, 1, 2, 3, 4, 5, 6], PS_CW = [0, 1, 2, 3, 4, 5, 6];

  S.push({
    level: 'mid', id: 'pay-psp-stack', title: 'Inside a PSP: The Systems Map', pillar: 'Systems', file: 'psp-architecture.md',
    tag: 'A sample architecture: follow one card payment through <b>checkout, vault, risk, router and acquirer</b>, then the <b>ledger</b>, settlement and payouts behind it.',
    code: PS.code,
    html:
      I('pay-ps-pci', 166, 150, '<span class="region-l">PCI zone</span>', { w: 158, h: 104, cls: 'region pay-pci hidden' }) +
      svg(PS_WD.map(function (d, k) { return wire(PS_W[k], d, { cls: (k === 9 || k === 12) ? 'dashed' : '' }); }).join('')) +
      PS_N.map(function (n, k) { return I(PS_ID[k], n[1], n[2], box(n[6], n[7]), { w: n[3], h: n[4], cls: 'pay-box ' + n[5] + ' hidden' }); }).join('') +
      I('pay-ps-lat', 20, 368, psLat, { w: 760, cls: 'card gray pay-card hidden' }) +
      moral('pay-ps-moral', 396, 'A payment is a message flow plus a ledger'),
    steps: [
      { line: PS.at('h1', 'c', 'v'), say: 'The shopper types the card into <b>hosted fields</b> served by the PSP. The number goes straight to the <b>token vault</b> in the PCI zone; the shop gets a token back.', run: function (a) {
        psPaint(a, [0, 6], [5], [6], 'pay-ps-pci'); a.flash(P(6));
      }, wait: 4200 },
      { line: PS.at('g'), say: 'The shop’s server calls the <b>API gateway</b> with the token, the amount and an <b>idempotency key</b>, so a retried request can never charge twice.', run: function (a) {
        psPaint(a, [0, 6, 1], [5, 0, 6], [1], 'pay-ps-pci');
      }, wait: 4000 },
      { line: PS.at('r'), say: f('The <b>risk engine</b> scores the payment in about {0} ms: velocity, device, amount, history. High scores are blocked or sent to 3-D Secure.', PS_LAT[1][1]), run: function (a) {
        psPaint(a, [0, 6, 1, 2], [5, 0, 6, 1], [2], 'pay-ps-pci');
      }, wait: 4000 },
      { line: PS.at('o'), say: 'The <b>router</b> picks an acquirer: A for domestic cards (cheaper, more approvals), B for foreign cards and as a backup when A is unhealthy.', run: function (a) {
        psPaint(a, [0, 6, 1, 2, 3, 4, 5], PS_CW, [3, 4], 'pay-ps-pci');
      }, wait: 4000 },
      { line: PS.at('l'), say: f('The acquirer sends the request through the network to the issuer and back. Most of the <b>{0} ms</b> budget is spent outside the PSP.', PS_MS), run: function (a) {
        psPaint(a, PS_CORE, PS_CW, [4], 'pay-ps-pci pay-ps-lat'); a.flash('pay-ps-lat');
      }, wait: 4000 },
      { line: PS.at('h2', 'd', 'w'), say: 'Every result is written to the <b>ledger</b> as double entries: what the PSP owes each shop, fees, refunds. <b>Webhooks</b> then tell the shop’s server, which updates the order.', run: function (a) {
        psPaint(a, PS_CORE.concat([7, 9]), PS_CW.concat([7, 8]), [7, 9], 'pay-ps-pci');
      }, wait: 4400 },
      { line: PS.at('s'), say: 'Each night the acquirers send <b>settlement files</b>. Reconciliation matches every line with the ledger before any money is paid out.', run: function (a) {
        psPaint(a, PS_CORE.concat([7, 9, 8, 11]), PS_CW.concat([7, 8, 9, 10, 11]), [8, 11], 'pay-ps-pci');
      }, wait: 4000 },
      { line: PS.at('p'), say: '<b>Disputes</b> handles chargebacks and evidence. The <b>data warehouse</b> collects every event: the source of approval-rate KPIs and the training data for fraud models.', run: function (a) {
        psPaint(a, range(13), PS_CW.concat([7, 8, 9, 10, 11, 12]), [10, 12], 'pay-ps-pci');
      }, wait: 4200 },
      { line: PS.at('h3', 't'), say: 'Two halves: a fast <b>message flow</b> that must answer in under a second, and a careful <b>ledger</b> that must never lose a yen.', run: function (a) {
        psPaint(a, range(13), PS_CW.concat([7, 8, 9, 10, 11, 12]), [], 'pay-ps-pci pay-ps-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Tokenisation ======================= */
  var TK = notes('pay-tokens', [
    ['h1', '# Card number (PAN): the thing thieves want'],
    ['p', '- Store it and every connected system is in PCI scope'],
    ['', ''],
    ['h2', '# PSP token'],
    ['t1', '- The vault keeps the PAN; the shop keeps tok_8Kd2pQx7'],
    ['t2', '- Works only at that PSP: switching means a migration'],
    ['', ''],
    ['h3', '# Network token'],
    ['n1', '- The card network issues a token PAN for this shop'],
    ['n2', '- Each payment carries a one-time cryptogram'],
    ['n3', '- Card reissued? The token stays valid'],
    ['', ''],
    ['h4', '# Subscription renewals: 10,000 a month'],
    ['r1', '- Card on file: 600 failed (6.0%)'],
    ['r2', '- Network tokens: 350 failed (3.5%)'],
    ['w', '- Phone wallets use a device token + biometrics'],
    ['x', '- Only the vault may turn a token back into a PAN'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t', 'Store tokens, not card numbers']
  ]);
  var TK_REN = 10000, TK_F0 = 600, TK_F1 = 350, TK_PRICE = 2400;
  var TK_REC = TK_F0 - TK_F1, TK_GAIN = TK_REC * TK_PRICE;
  var TK_P0 = (100 * TK_F0 / TK_REN).toFixed(1), TK_P1 = (100 * TK_F1 / TK_REN).toFixed(1);
  if (TK_REC !== 250 || TK_GAIN !== 600000 || TK_P0 !== '6.0' || TK_P1 !== '3.5') throw new Error('pay-tokens: data drifted');
  var TK_PAN = '4929 1234 5678 3456', TK_PAN2 = '4929 1234 9901 7781', TK_TOK = 'tok_8Kd2pQx7', TK_NT = '4929 8812 0045 7710';
  var TK_W = ['pay-tk-w0', 'pay-tk-w1', 'pay-tk-w2'];
  var TK_ALL = ['pay-tk-pan', 'pay-tk-psp', 'pay-tk-ntk', 'pay-tk-vault', 'pay-tk-tsp', 'pay-tk-chart', 'pay-tk-wal', 'pay-tk-lock', 'pay-tk-moral'];
  var tkPan = function (k) {
    return hd('Card number (PAN)') + '<div class="pay-tkn">' + (k ? TK_PAN2 : TK_PAN) + '</div>' +
      li(k ? 'Card lost and <b>reissued</b>: a new number' : '<b>Sensitive</b>: storing it pulls you into PCI scope');
  };
  var tkPsp = function (bad) {
    return hd('PSP token') + '<div class="pay-tkn">' + TK_TOK + '</div>' +
      li(bad ? 'Still points to the <b>old</b> card: renewal fails' : 'Kept by Hinoki Beans; useless to a thief');
  };
  var tkNt = function (re) {
    return hd('Network token') + '<div class="pay-tkn">' + TK_NT + '</div>' +
      li(re ? 'Same token, now linked to the <b>new</b> card' : 'Only for Hinoki Beans · cryptogram each time');
  };
  var tkVault = function (re) {
    return hd('PayLoom token vault') + li(TK_TOK + ' → ' + (re ? TK_PAN2 : TK_PAN).slice(0, 4) + ' •••• ' + (re ? TK_PAN : TK_PAN).slice(-4), 'pay-mono') +
      li('Only the vault can <b>detokenise</b>');
  };
  var tkBar = function (fails, t, lab) {
    var w = Math.round(300 * fails / TK_F0);
    return '<div class="pay-tkb"><span>' + lab + '</span><i class="' + t + '" style="width:' + w + 'px"></i><b>' + num(fails) + '</b></div>';
  };
  var TK_CHART = hd(f('Failed renewals of {0}', num(TK_REN))) + tkBar(TK_F0, 'red', 'Card on file') + tkBar(TK_F1, 'green', 'Network token') +
    li(f('{0} saved × {1} = <b>{2}</b> a month', num(TK_REC), yen(TK_PRICE), yen(TK_GAIN)));
  var tkPaint = function (a, on, w, st) {
    paint(a, TK_ALL, on); wires(a, TK_W, w);
    a.text('pay-tk-pan', tkPan(st.re)); a.text('pay-tk-psp', tkPsp(st.re)); a.text('pay-tk-ntk', tkNt(st.re)); a.text('pay-tk-vault', tkVault(st.re));
    tone(a, 'pay-tk-psp', st.re ? 'red' : 'blue');
    mark(a, ['pay-tk-pan', 'pay-tk-psp', 'pay-tk-ntk'], st.hot || [], 'pay-on');
  };

  S.push({
    level: 'mid', id: 'pay-tokens', title: 'Tokenisation: PSP Tokens and Network Tokens', pillar: 'Security', file: 'tokens.md',
    tag: 'Swap the card number for a <b>token</b>. PSP tokens cut your PCI scope; <b>network tokens</b> also survive a reissued card and lift approval rates.',
    code: TK.code,
    html:
      svg(wire(TK_W[0], 'M 185 112 L 185 132', {}) + wire(TK_W[1], 'M 352 60 L 380 60', {}) + wire(TK_W[2], 'M 352 300 L 380 210', { cls: 'dashed' })) +
      I('pay-tk-pan', 20, 18, '', { w: 330, cls: 'card amber pay-card hidden' }) +
      I('pay-tk-psp', 20, 138, '', { w: 330, cls: 'card blue pay-card hidden' }) +
      I('pay-tk-ntk', 20, 258, '', { w: 330, cls: 'card purple pay-card hidden' }) +
      I('pay-tk-vault', 384, 18, '', { w: 396, cls: 'card amber pay-card hidden' }) +
      I('pay-tk-lock', 384, 136, hd('Locked to one PSP') + li('Moving to another PSP needs a secure <b>vault-to-vault migration</b> of the card data'), { w: 396, cls: 'card red pay-card hidden' }) +
      I('pay-tk-tsp', 384, 136, hd('Network token service') + li('Issues the token, checks the <b>cryptogram</b>') + li('Updates the link when the issuer reissues a card'), { w: 396, cls: 'card purple pay-card hidden' }) +
      I('pay-tk-wal', 384, 136, hd('Phone wallet') + li('The phone holds a <b>device token</b>; fingerprint or face unlocks it') + li('The shop never sees the real card number'), { w: 396, cls: 'card green pay-card hidden' }) +
      I('pay-tk-chart', 384, 262, TK_CHART, { w: 396, cls: 'card gray pay-card hidden' }) +
      moral('pay-tk-moral', 400, 'Store tokens, not card numbers'),
    steps: [
      { line: TK.at('h1', 'p'), say: 'The <b>PAN</b> (primary account number) is what fraudsters steal. If you store it, every system that touches it falls under <b>PCI DSS</b>.', run: function (a) {
        tkPaint(a, 'pay-tk-pan', '', { hot: ['pay-tk-pan'] });
      }, wait: 3800 },
      { line: TK.at('h2', 't1'), say: f('The PSP’s <b>vault</b> keeps the PAN and gives the shop a token, {0}. A stolen token is useless outside the PSP.', TK_TOK), run: function (a) {
        tkPaint(a, 'pay-tk-pan pay-tk-psp pay-tk-vault', 'pay-tk-w0 pay-tk-w1', { hot: ['pay-tk-psp'] });
      }, wait: 4000 },
      { line: TK.at('t2'), say: 'The catch: a PSP token works <b>only at that PSP</b>. To switch, the card data must be migrated securely from one vault to the other.', run: function (a) {
        tkPaint(a, 'pay-tk-pan pay-tk-psp pay-tk-vault pay-tk-lock', 'pay-tk-w0 pay-tk-w1', { hot: ['pay-tk-psp'] }); a.flash('pay-tk-lock');
      }, wait: 4000 },
      { line: TK.at('h3', 'n1', 'n2'), say: 'A <b>network token</b> is issued by the card network: a different number, valid only for this shop. Each payment adds a one-time <b>cryptogram</b>, so a copied token cannot be replayed.', run: function (a) {
        tkPaint(a, 'pay-tk-pan pay-tk-psp pay-tk-vault pay-tk-ntk pay-tk-tsp', 'pay-tk-w0 pay-tk-w1 pay-tk-w2', { hot: ['pay-tk-ntk'] });
      }, wait: 4400 },
      { line: TK.at('n3'), say: 'Aoi loses the card and the issuer sends a new one with a <b>new number</b>. The PSP token still points to the old card, but the network token is relinked automatically.', run: function (a) {
        tkPaint(a, 'pay-tk-pan pay-tk-psp pay-tk-vault pay-tk-ntk pay-tk-tsp', 'pay-tk-w0 pay-tk-w1 pay-tk-w2', { re: true, hot: ['pay-tk-pan', 'pay-tk-ntk'] });
      }, wait: 4400 },
      { line: TK.at('h4', 'r1', 'r2'), say: f('Hinoki Beans runs {0} coffee subscriptions a month. With cards on file {1} renewals failed; with network tokens only {2}: <b>{3} a month</b> kept.', num(TK_REN), num(TK_F0), num(TK_F1), yen(TK_GAIN)), run: function (a) {
        tkPaint(a, 'pay-tk-pan pay-tk-psp pay-tk-vault pay-tk-ntk pay-tk-chart', 'pay-tk-w0 pay-tk-w1', { re: true, hot: ['pay-tk-ntk'] }); a.flash('pay-tk-chart');
      }, wait: 4400 },
      { line: TK.at('w'), say: 'Phone wallets work the same way: the phone holds a <b>device token</b> and unlocks it with a fingerprint or face. The shop never sees the real number.', run: function (a) {
        tkPaint(a, 'pay-tk-pan pay-tk-psp pay-tk-vault pay-tk-ntk pay-tk-wal pay-tk-chart', 'pay-tk-w0 pay-tk-w1', { re: true });
      }, wait: 4000 },
      { line: TK.at('x'), say: 'The crown jewel is <b>detokenisation</b>: turning a token back into a PAN. Only the vault may do it, with strict access control and logs.', run: function (a) {
        tkPaint(a, 'pay-tk-pan pay-tk-psp pay-tk-vault pay-tk-ntk pay-tk-chart', 'pay-tk-w0 pay-tk-w1', { re: true }); a.flash('pay-tk-vault');
      }, wait: 3800 },
      { line: TK.at('h5', 't'), say: 'Keep tokens in your systems, let the vault keep the card numbers, and prefer <b>network tokens</b> for cards you charge again and again.', run: function (a) {
        tkPaint(a, 'pay-tk-pan pay-tk-psp pay-tk-vault pay-tk-ntk pay-tk-chart pay-tk-moral', 'pay-tk-w0 pay-tk-w1', { re: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Settlement files and reconciliation ======================= */
  var RC = notes('pay-recon', [
    ['h1', '# Three sources for one day of sales'],
    ['s', '- Orders (OMS), the PSP settlement file, the bank'],
    ['', ''],
    ['h2', '# Match by payment id'],
    ['m', '- 4 orders match a sale line in the file'],
    ['x1', '- #106 is missing: authorised, never captured'],
    ['x2', '- A chargeback for old order #077 has no record'],
    ['', ''],
    ['h3', '# Gross to net'],
    ['g', '¥38,000 − ¥1,235 fees − ¥4,000 − ¥1,500 = ¥31,265'],
    ['b', '- The bank shows ¥31,265 on 3 December: matched'],
    ['', ''],
    ['h4', '# Book gross, track breaks'],
    ['j', '- Sales and fees as separate journal lines'],
    ['k', '- Match rate 80%; 2 breaks to close'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t', 'Book gross, match net, chase every break']
  ]);
  var RC_MDR = 3.25, RC_CB = 4000, RC_CBF = 1500;
  var RC_O = [['#101', 10000], ['#102', 6000], ['#103', 14000], ['#104', 8000], ['#106', 12000]];
  var RC_SALES = sum(RC_O.slice(0, 4).map(function (o) { return o[1]; }));
  var RC_FEE = Math.round(RC_SALES * RC_MDR / 100);
  var RC_NET = RC_SALES - RC_FEE - RC_CB - RC_CBF;
  var RC_RATE = Math.round(100 * 4 / RC_O.length);
  if (RC_SALES !== 38000 || RC_FEE !== 1235 || RC_NET !== 31265 || RC_RATE !== 80) throw new Error('pay-recon: data drifted');
  /* settlement file lines: [label, amount] */
  var RC_F = RC_O.slice(0, 4).map(function (o) { return [f('{0} sale', o[0]), o[1]]; }).concat([
    ['#077 chargeback', -RC_CB], ['Chargeback fee', -RC_CBF], [f('Fees {0}%', RC_MDR), -RC_FEE], ['Payout', RC_NET]]);
  var RC_OI = ids('pay-rc-o', 5), RC_FI = ids('pay-rc-f', 8);
  var RC_ALL = ['pay-rc-ho', 'pay-rc-hf', 'pay-rc-hb', 'pay-rc-b0', 'pay-rc-sum', 'pay-rc-moral'].concat(RC_OI, RC_FI);
  var RC_BASE = 'pay-rc-ho pay-rc-hf pay-rc-hb pay-rc-b0 ' + RC_OI.join(' ') + ' ' + RC_FI.join(' ');
  var rcRow = function (l, v) { return '<span>' + l + '</span><b>' + yen(v) + '</b>'; };
  /* st: tones for the 5 order rows, 8 file rows, 1 bank row */
  var rcPaint = function (a, st, sumHtml, extra) {
    paint(a, RC_ALL, RC_BASE + (sumHtml ? ' pay-rc-sum' : '') + (extra ? ' ' + extra : ''));
    RC_OI.forEach(function (id, k) { tone(a, id, st[0][k]); });
    RC_FI.forEach(function (id, k) { tone(a, id, st[1][k]); });
    tone(a, 'pay-rc-b0', st[2]);
    if (sumHtml) a.text('pay-rc-sum', sumHtml);
  };
  var G = 'gray', GR = 'green', R = 'red', A = 'amber';
  var RC_S0 = [[G, G, G, G, G], [G, G, G, G, G, G, G, G], G];
  var RC_S1 = [[GR, GR, GR, GR, G], [GR, GR, GR, GR, G, G, G, G], G];
  var RC_S2 = [[GR, GR, GR, GR, R], [GR, GR, GR, GR, G, G, G, G], G];
  var RC_S3 = [[GR, GR, GR, GR, R], [GR, GR, GR, GR, A, A, G, G], G];
  var RC_S4 = [[GR, GR, GR, GR, R], [GR, GR, GR, GR, A, A, A, A], G];
  var RC_S5 = [[GR, GR, GR, GR, R], [GR, GR, GR, GR, A, A, A, GR], GR];
  var RC_GROSS = hd('Gross to net') + li(f('{0} sales − {1} fees − {2} chargeback − {3} fee = <b>{4}</b>', yen(RC_SALES), yen(RC_FEE), yen(RC_CB), yen(RC_CBF), yen(RC_NET)), 'pay-mono');
  var RC_JRN = hd('Journal (book gross, not net)') + li(f('Bank {0} · Card fees {1} · Chargebacks {2} · Dispute fees {3} | Sales {4}', yen(RC_NET), yen(RC_FEE), yen(RC_CB), yen(RC_CBF), yen(RC_SALES)), 'pay-mono');
  var RC_KPI = hd('Daily reconciliation report') + li(f('Match rate <b>{0}%</b> (4 of 5 orders) · open breaks <b>2</b> · oldest <b>0 days</b>', RC_RATE));

  S.push({
    level: 'mid', id: 'pay-recon', title: 'Settlement Files and Reconciliation', pillar: 'Operations', file: 'reconciliation.md',
    tag: 'Match orders, the PSP’s <b>settlement file</b> and the bank deposit line by line. The money is right only when every <b>break</b> is explained.',
    code: RC.code,
    html:
      I('pay-rc-ho', 20, 14, box('Orders (OMS)', 'what the shop thinks it sold'), { w: 230, h: 52, cls: 'pay-box blue hidden' }) +
      I('pay-rc-hf', 270, 14, box('PSP settlement file', 'what PayLoom says it paid'), { w: 270, h: 52, cls: 'pay-box purple hidden' }) +
      I('pay-rc-hb', 560, 14, box('Bank statement', 'what really arrived'), { w: 220, h: 52, cls: 'pay-box green hidden' }) +
      RC_O.map(function (o, k) { return I(RC_OI[k], 20, 76 + k * 30, rcRow(f('{0} paid', o[0]), o[1]), { w: 230, cls: 'pay-rr gray hidden' }); }).join('') +
      RC_F.map(function (l, k) { return I(RC_FI[k], 270, 76 + k * 30, rcRow(l[0], l[1]), { w: 270, cls: 'pay-rr gray hidden' + (k === 7 ? ' pay-rr-tot' : '') }); }).join('') +
      I('pay-rc-b0', 560, 76, rcRow('3 Dec · PayLoom', RC_NET), { w: 220, cls: 'pay-rr gray hidden' }) +
      I('pay-rc-sum', 20, 322, '', { w: 760, cls: 'card gray pay-card hidden' }) +
      moral('pay-rc-moral', 400, 'Book gross, match net, chase every break'),
    steps: [
      { line: RC.at('h1', 's'), say: 'Hinoki Coffee’s online shop closes 1 December. Finance has <b>three sources</b>: the orders system, PayLoom’s settlement file and the bank statement.', run: function (a) {
        rcPaint(a, RC_S0, '');
      }, wait: 3800 },
      { line: RC.at('h2', 'm'), say: 'Match orders to file lines by <b>payment id</b>. Four orders match a sale line with the same amount.', run: function (a) {
        rcPaint(a, RC_S1, '');
      }, wait: 3600 },
      { line: RC.at('x1'), say: 'Order <b>#106</b> is marked paid but is not in the file. It was authorised but never <b>captured</b>; the hold expired, so the shop was never paid.', run: function (a) {
        rcPaint(a, RC_S2, hd('Break 1 · #106') + li('Capture job failed. Fix the job, then charge the customer again or cancel the order.')); a.flash(RC_OI[4]);
      }, wait: 4200 },
      { line: RC.at('x2'), say: f('The file holds a <b>chargeback</b> of {0} for old order #077, plus a {1} fee. The orders system knows nothing about it.', yen(RC_CB), yen(RC_CBF)), run: function (a) {
        rcPaint(a, RC_S3, hd('Break 2 · #077') + li('Post the reversal on the order and open a dispute case with evidence.')); a.flash(RC_FI[4] + ' ' + RC_FI[5]);
      }, wait: 4200 },
      { line: RC.at('h3', 'g'), say: f('PayLoom pays <b>net</b>: sales of {0}, minus {1} fees, the chargeback and its fee, gives a payout of {2}.', yen(RC_SALES), yen(RC_FEE), yen(RC_NET)), run: function (a) {
        rcPaint(a, RC_S4, RC_GROSS); a.flash(RC_FI[7]);
      }, wait: 4200 },
      { line: RC.at('b'), say: f('On 3 December the bank shows {0} from PayLoom. It equals the payout line, so the <b>cash is matched</b>.', yen(RC_NET)), run: function (a) {
        rcPaint(a, RC_S5, RC_GROSS); a.flash('pay-rc-b0');
      }, wait: 3800 },
      { line: RC.at('h4', 'j'), say: 'Book it <b>gross</b>: sales of the full amount, and card fees and chargebacks as their own lines. Booking only the net deposit hides your real fee cost.', run: function (a) {
        rcPaint(a, RC_S5, RC_JRN);
      }, wait: 4200 },
      { line: RC.at('k'), say: f('The daily report shows the <b>match rate</b> ({0}%) and the open breaks with their age. A break left for weeks becomes money nobody can find.', RC_RATE), run: function (a) {
        rcPaint(a, RC_S5, RC_KPI);
      }, wait: 4000 },
      { line: RC.at('h5', 't'), say: 'Every day: match orders to the file, the file to the bank, and give every break an owner and a deadline.', run: function (a) {
        rcPaint(a, RC_S5, RC_KPI, 'pay-rc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Payments KPIs ======================= */
  var KP = notes('pay-kpis', [
    ['h1', '# One month of online card payments'],
    ['a', '- 20,000 attempts'],
    ['p', '- 18,400 approved first time = 92.0%'],
    ['d', '- Declines: 1,200 soft, 400 hard'],
    ['r', '- Smart retry wins back 300 soft: 93.5%'],
    ['', ''],
    ['h2', '# Cost and risk'],
    ['c', '- Cost of acceptance = (fees + fraud + dispute fees) ÷ volume'],
    ['f', '- Fraud: in basis points (1 bp = 0.01%) of volume'],
    ['b', '- Chargeback ratio = chargebacks ÷ sales'],
    ['l', '- Latency (p95) and uptime of the payment path'],
    ['', ''],
    ['h3', '# Read them together'],
    ['x', '- Stricter fraud rules: less fraud, fewer approvals'],
    ['', ''],
    ['h4', '# Takeaway'],
    ['t', 'Approval rate is revenue; read it with fraud and cost']
  ]);
  var KP_ATT = 20000, KP_APP = 18400, KP_SOFT = 1200, KP_HARD = 400, KP_RET = 300, KP_AOV = 8000, KP_MDR = 3.25;
  var KP_FIN = KP_APP + KP_RET, KP_VOL = KP_FIN * KP_AOV, KP_FEES = Math.round(KP_VOL * KP_MDR / 100);
  var KP_FRAUD = 299200, KP_CB = 37, KP_CBF = 1500, KP_P95 = 850, KP_UP = 99.95;
  var KP_R1 = (100 * KP_APP / KP_ATT).toFixed(1), KP_R2 = (100 * KP_FIN / KP_ATT).toFixed(1);
  var KP_BPS = Math.round(10000 * KP_FRAUD / KP_VOL);
  var KP_COST = (100 * (KP_FEES + KP_FRAUD + KP_CB * KP_CBF) / KP_VOL).toFixed(2);
  var KP_CBR = (100 * KP_CB / KP_FIN).toFixed(2);
  var KP_DOWN = Math.round((100 - KP_UP) / 100 * 30 * 24 * 60 * 10) / 10;
  if (KP_APP + KP_SOFT + KP_HARD !== KP_ATT || KP_R1 !== '92.0' || KP_R2 !== '93.5' || KP_VOL !== 149600000 || KP_FEES !== 4862000 ||
    KP_BPS !== 20 || KP_COST !== '3.49' || KP_CBR !== '0.20' || KP_DOWN !== 21.6) throw new Error('pay-kpis: data drifted');
  var KP_BW = 560, KP_BX = 200;
  var kpW = function (n) { return Math.round(KP_BW * n / KP_ATT); };
  /* tiles: [name, value, formula, tone] */
  var KP_T = [
    ['Approval rate', KP_R2 + '%', f('{0} ÷ {1}', num(KP_FIN), num(KP_ATT)), 'green'],
    ['Cost of acceptance', KP_COST + '%', 'fees + fraud + dispute fees', 'amber'],
    ['Fraud', f('{0} bps', KP_BPS), f('{0} ÷ volume', yen(KP_FRAUD)), 'red'],
    ['Chargeback ratio', KP_CBR + '%', f('{0} ÷ {1} sales', KP_CB, num(KP_FIN)), 'red'],
    ['Auth latency p95', f('{0} ms', KP_P95), '95% answer faster', 'blue'],
    ['Uptime', KP_UP + '%', f('≈ {0} min down a month', KP_DOWN), 'blue']
  ];
  var KP_TI = ids('pay-kp-t', 6);
  var KP_ALL = ['pay-kp-la', 'pay-kp-ba', 'pay-kp-na', 'pay-kp-lp', 'pay-kp-bp', 'pay-kp-np', 'pay-kp-bs', 'pay-kp-bh', 'pay-kp-lr', 'pay-kp-br', 'pay-kp-nr', 'pay-kp-link', 'pay-kp-moral'].concat(KP_TI);
  var KP_FUN = 'pay-kp-la pay-kp-ba pay-kp-na pay-kp-lp pay-kp-bp pay-kp-np pay-kp-bs pay-kp-bh';
  var kpPaint = function (a, on, hot) {
    paint(a, KP_ALL, on); mark(a, KP_TI, hot || [], 'pay-on');
  };
  var kpTiles = function (n) { return KP_TI.slice(0, n).join(' '); };

  S.push({
    level: 'mid', id: 'pay-kpis', title: 'Payments KPIs: Approval, Cost and Risk', pillar: 'KPIs', file: 'kpis.md',
    tag: 'One month of card payments in six numbers: <b>approval rate</b>, cost of acceptance, fraud, chargeback ratio, latency and uptime, and why you read them together.',
    code: KP.code,
    html:
      I('pay-kp-la', 20, 22, 'Attempts', { w: 170, cls: 'pay-flab hidden' }) +
      I('pay-kp-ba', KP_BX, 16, '', { w: kpW(KP_ATT), h: 30, cls: 'pay-bar gray hidden' }) +
      I('pay-kp-na', KP_BX + 8, 22, num(KP_ATT), { w: 120, cls: 'pay-fnum hidden' }) +
      I('pay-kp-lp', 20, 64, 'Approved first time', { w: 170, cls: 'pay-flab hidden' }) +
      I('pay-kp-bp', KP_BX, 58, '', { w: kpW(KP_APP), h: 30, cls: 'pay-bar green hidden' }) +
      I('pay-kp-np', KP_BX + 8, 64, f('{0} · {1}%', num(KP_APP), KP_R1), { w: 200, cls: 'pay-fnum hidden' }) +
      I('pay-kp-bs', KP_BX + kpW(KP_APP) - 300, 96, f('soft {0}', num(KP_SOFT)), { w: 150, cls: 'pay-tag amber hidden' }) +
      I('pay-kp-bh', KP_BX + kpW(KP_APP) - 140, 96, f('hard {0}', num(KP_HARD)), { w: 140, cls: 'pay-tag red hidden' }) +
      I('pay-kp-lr', 20, 140, 'After smart retry', { w: 170, cls: 'pay-flab hidden' }) +
      I('pay-kp-br', KP_BX, 134, '', { w: kpW(KP_FIN), h: 30, cls: 'pay-bar green hidden' }) +
      I('pay-kp-nr', KP_BX + 8, 140, f('{0} · {1}%', num(KP_FIN), KP_R2), { w: 200, cls: 'pay-fnum hidden' }) +
      KP_T.map(function (t, k) {
        return I(KP_TI[k], 20 + (k % 3) * 256, 182 + Math.floor(k / 3) * 104,
          '<div class="pay-kn">' + t[0] + '</div><div class="pay-kv">' + t[1] + '</div><div class="pay-kf">' + t[2] + '</div>', { w: 244, h: 92, cls: 'pay-kpi ' + t[3] + ' hidden' });
      }).join('') +
      I('pay-kp-link', 150, 230, '⟷ trade-off', { w: 220, cls: 'pay-tag purple hidden' }) +
      moral('pay-kp-moral', 400, 'Approval rate is revenue; read it with fraud and cost'),
    steps: [
      { line: KP.at('h1', 'a'), say: f('One month of Hinoki Coffee’s online shop: <b>{0}</b> card payment attempts.', num(KP_ATT)), run: function (a) {
        kpPaint(a, 'pay-kp-la pay-kp-ba pay-kp-na');
      }, wait: 3200 },
      { line: KP.at('p', 'd'), say: f('{0} were approved first time: a <b>{1}% approval rate</b>. Of the declines, {2} were <b>soft</b> (try again later) and {3} <b>hard</b> (stolen or closed card).', num(KP_APP), KP_R1, num(KP_SOFT), num(KP_HARD)), run: function (a) {
        kpPaint(a, KP_FUN);
      }, wait: 4200 },
      { line: KP.at('r'), say: f('A <b>smart retry</b> of soft declines, at a better time or by another route, wins back {0}: now {1}%. Never retry hard declines; networks penalise it.', num(KP_RET), KP_R2), run: function (a) {
        kpPaint(a, KP_FUN + ' pay-kp-lr pay-kp-br pay-kp-nr ' + kpTiles(1), [KP_TI[0]]);
      }, wait: 4200 },
      { line: KP.at('h2', 'c'), say: f('<b>Cost of acceptance</b> adds fees, fraud losses and dispute fees, divided by the volume of {0}: {1}%. It is a truer cost than the MDR alone.', yen(KP_VOL), KP_COST), run: function (a) {
        kpPaint(a, KP_FUN + ' pay-kp-lr pay-kp-br pay-kp-nr ' + kpTiles(2), [KP_TI[1]]);
      }, wait: 4200 },
      { line: KP.at('f'), say: f('Fraud is counted in <b>basis points</b> of volume: {0} lost is {1} bps (0.{1}%).', yen(KP_FRAUD), KP_BPS), run: function (a) {
        kpPaint(a, KP_FUN + ' pay-kp-lr pay-kp-br pay-kp-nr ' + kpTiles(3), [KP_TI[2]]);
      }, wait: 3800 },
      { line: KP.at('b'), say: f('<b>Chargeback ratio</b>: {0} disputes on {1} sales = {2}%. Networks put merchants with high ratios into monitoring programmes with extra fees.', KP_CB, num(KP_FIN), KP_CBR), run: function (a) {
        kpPaint(a, KP_FUN + ' pay-kp-lr pay-kp-br pay-kp-nr ' + kpTiles(4), [KP_TI[3]]);
      }, wait: 4200 },
      { line: KP.at('l'), say: f('Engineering KPIs: <b>p95 latency</b> of {0} ms and <b>uptime</b> of {1}%, about {2} minutes down a month. Slow or down checkout is lost sales.', KP_P95, KP_UP, KP_DOWN), run: function (a) {
        kpPaint(a, KP_FUN + ' pay-kp-lr pay-kp-br pay-kp-nr ' + kpTiles(6), [KP_TI[4], KP_TI[5]]);
      }, wait: 4200 },
      { line: KP.at('h3', 'x'), say: 'Never read one KPI alone. Tighter fraud rules lower the <b>fraud bps</b> but also decline good customers, so the <b>approval rate</b> falls.', run: function (a) {
        kpPaint(a, KP_FUN + ' pay-kp-lr pay-kp-br pay-kp-nr ' + kpTiles(6) + ' pay-kp-link', [KP_TI[0], KP_TI[2]]);
      }, wait: 4200 },
      { line: KP.at('h4', 't'), say: 'Each point of approval rate is revenue. Track it by card type, issuer country and acquirer, and always next to fraud and cost.', run: function (a) {
        kpPaint(a, KP_FUN + ' pay-kp-lr pay-kp-br pay-kp-nr ' + kpTiles(6) + ' pay-kp-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pay-psp-stack': {
      facts: [
        ['Hosted fields', 'card input boxes served from the PSP’s domain inside the shop’s page, so card data never touches the shop’s servers'],
        ['Idempotency key', 'a unique id sent with a request; the same key twice returns the first result instead of charging again'],
        ['Token vault', 'a tightly controlled store that maps tokens to card numbers; the core of the PCI zone'],
        ['Routing', 'choosing which acquirer sends a payment, by cost, approval rate, card type and acquirer health'],
        ['Ledger', 'an append-only double-entry record of every amount the PSP owes or is owed'],
        ['Webhook', 'an HTTP call from the PSP to the shop’s server when a payment event happens']
      ],
      pitfalls: [
        'Treating the PSP’s API response as the only truth: always store webhook events and reconcile with settlement files.',
        'Retrying a timed-out payment without an idempotency key, which can charge the customer twice.',
        'Putting the vault on the same network as everything else, which pulls every system into PCI scope.'
      ],
      uses: [
        'Designing a payment platform for a marketplace or a large retailer.',
        'Choosing between one PSP and a payment orchestration layer over several PSPs.',
        'Explaining to auditors where card data flows and where it does not.'
      ],
      interview: [
        { q: 'Why does a payment API need idempotency keys?', a: 'Networks fail and clients retry. With a key, a repeated request returns the original result, so the customer is charged once.' },
        { q: 'Why keep a ledger instead of only a payments table with statuses?', a: 'Money must balance. A double-entry ledger records every movement (sale, fee, refund, payout) so balances can be proven and reconciled; statuses alone lose history.' }
      ]
    },
    'pay-tokens': {
      facts: [
        ['PAN', 'primary account number: the long number on the card'],
        ['PSP token', 'a reference to a card stored in a PSP’s vault; only that PSP can use it'],
        ['Network token', 'a token issued by the card network’s token service, limited to one merchant or device'],
        ['Cryptogram', 'a one-time value created for each network-token payment, so a copied token cannot be reused'],
        ['Lifecycle update', 'when the issuer reissues a card, the network keeps the token linked to the new card'],
        ['Detokenisation', 'turning a token back into a PAN; allowed only for the vault, with logging']
      ],
      pitfalls: [
        'Assuming tokens remove all PCI duties: the systems that collect card data and the vault are still in scope.',
        'Logging full card numbers in debug logs, which brings the log system into scope.',
        'Building on PSP tokens with no exit plan: ask early how card data can be migrated to another PSP.'
      ],
      uses: [
        'Subscriptions and saved cards: network tokens reduce failed renewals.',
        'One-click checkout in apps and on the web.',
        'Phone wallets and wearables, which hold a device token.'
      ],
      interview: [
        { q: 'What is the difference between a PSP token and a network token?', a: 'A PSP token is a reference inside one PSP’s vault and only works there. A network token is issued by the card network, works across processors for that merchant, carries a cryptogram per payment and stays valid when the card is reissued.' },
        { q: 'Why can network tokens raise approval rates?', a: 'Issuers trust the cryptogram, and the token is updated when the card changes, so fewer payments fail for expired or replaced cards.' }
      ]
    },
    'pay-recon': {
      facts: [
        ['Settlement file', 'the PSP’s or acquirer’s list of sales, refunds, fees and adjustments behind one payout'],
        ['Gross vs net', 'gross = full sale amounts; net = what is paid after fees and deductions'],
        ['Break', 'a line that does not match between two sources'],
        ['Match rate', 'the share of records matched automatically'],
        ['Capture failure', 'an authorised payment that was never captured, so it is never paid'],
        ['Chargeback deduction', 'a disputed amount taken back from a later payout']
      ],
      pitfalls: [
        'Booking the net deposit as revenue, which hides card fees and chargebacks.',
        'Matching by amount only: two orders of the same amount get swapped. Match by payment id.',
        'Letting old breaks pile up until month end, when nobody remembers the cause.'
      ],
      uses: [
        'Daily close for any business that takes card payments online.',
        'Finding lost revenue from failed captures or missing refunds.',
        'Checking that the PSP charged the contracted fee rate.'
      ],
      interview: [
        { q: 'Why can the payout differ from the day’s sales?', a: 'Fees are deducted, refunds and chargebacks from earlier days are netted, some sales may be held, and captures from one day can settle on another.' },
        { q: 'How would you design a reconciliation job?', a: 'Load orders, the settlement file and bank lines; match by payment id, then by payout id to the bank; flag every break with a reason, owner and age; book gross amounts with fees as separate lines.' }
      ]
    },
    'pay-kpis': {
      facts: [
        ['Approval (authorisation) rate', 'approved ÷ attempted payments; track first-attempt and after-retry'],
        ['Soft vs hard decline', 'soft: may succeed later (e.g. insufficient funds) · hard: will not (e.g. stolen card)'],
        ['Cost of acceptance', '(fees + fraud losses + dispute costs) ÷ volume'],
        ['Basis point (bp)', '0.01%; fraud is often reported in bps of volume'],
        ['Chargeback ratio', 'chargebacks ÷ sales in a period; networks monitor it'],
        ['p95 latency', '95% of requests are faster than this value']
      ],
      pitfalls: [
        'Celebrating low fraud while approval rate falls: you may be declining good customers.',
        'Retrying hard declines again and again, which networks penalise.',
        'Mixing counts and amounts: fraud by count and by value tell different stories.'
      ],
      uses: [
        'A weekly payments dashboard for the CFO and the e-commerce lead.',
        'Comparing acquirers or PSPs in a routing test.',
        'Setting targets for a fraud team that balance losses and lost sales.'
      ],
      interview: [
        { q: 'Approval rate fell from 93% to 88% overnight. What do you check first?', a: 'Split by acquirer, issuer, card type, country and decline code. A single acquirer or issuer usually points to an outage; a new fraud rule shows up as a jump in one decline reason.' },
        { q: 'Why measure cost of acceptance and not only the MDR?', a: 'Fraud losses, dispute fees and fixed fees can add a lot; the total cost per yen of sales is what affects margin.' }
      ]
    }
  });
})();
