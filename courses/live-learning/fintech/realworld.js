/* FinTech & Digital Banking track: Real world lessons (level 'pro').
 * Japan's fintech market, a client case (a retailer launches a wallet), and an incident (the ledger does not match).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Market figures as published (METI, Immigration Services Agency), rounded. People, companies and other
 * figures are fictional examples. General education, not legal or financial advice.
 * CSS: core.css (shared kit classes ftk-) and realworld.css (ids and classes ftr-). */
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
  var yen = function (v) { return (v < 0 ? '−' : '') + '¥' + num(Math.abs(v)); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html) { return '<div class="ftk-li">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral ftk-moral hidden' }); };
  var sideBox = function (id) { return I(id, 506, 14, '', { w: 274, cls: 'card gray ftk-side hidden' }); };
  /* side panel: a heading and bullet lines */
  var side = function (a, id, title, lines) { a.text(id, hd(title) + lines.map(li).join('')); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('fintech ' + name + ': notes key not found: ' + arguments[k]);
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

  var S = [];

  /* ======================= 1. Japan's fintech market ======================= */
  var jm = notes('japan-fintech-market', [
    ['h1', '# Japan: cashless payment ratio (METI)'],
    ['tr', '2018 24.1% → 2024 42.8%'],
    ['goal', 'Goal of 40% by 2025 reached early; long-term aim 80%'],
    ['b1', ''],
    ['h2', '# What shapes the market'],
    ['pts', 'Points ecosystems and code (QR) payments'],
    ['sal', 'Digital salary payment allowed since April 2023'],
    ['api', 'Bank APIs; funds transfer firms can join Zengin'],
    ['cash', 'Cash still matters: older customers, small shops, disasters'],
    ['b2', ''],
    ['h3', '# Case: Wave Remit (fictional) enters Japan'],
    ['sz', 'About 3.8 million foreign residents (end of 2024)'],
    ['rev', '190,000 users × 10 transfers × ¥800 = ¥1.52 billion']
  ]);
  /* cashless ratio, % of private consumption (METI figures, rounded to 0.1) */
  var JM = [['2018', 24.1], ['2020', 29.7], ['2022', 36.0], ['2024', 42.8]], JM_GOAL = 40;
  var JM_RES = 3.8, JM_SHARE = 5, JM_TX = 10, JM_FEE = 800; /* residents in millions; share %; transfers a year; ¥ per transfer */
  var JM_USERS = Math.round(JM_RES * 1e6 * JM_SHARE / 100), JM_REV = JM_USERS * JM_TX * JM_FEE / 1e9;
  if (JM[3][1] <= JM_GOAL || JM[2][1] >= JM_GOAL || JM_USERS !== 190000 || Math.round(JM_REV * 100) !== 152) throw new Error('japan-fintech-market: data');
  var JM_BASE = 300, JM_PX = 5, JM_BX = 70, JM_DX = 100, JM_BW = 64;
  var JM_B = ids('ftr-jm-b', 4), JM_V = ids('ftr-jm-v', 4), JM_Y = ids('ftr-jm-y', 4), JM_T = ids('ftr-jm-t', 4), JM_K = ids('ftr-jm-k', 3);
  var JM_CHART = JM_B.concat(JM_V, JM_Y, ['ftr-jm-cap', 'ftr-jm-ax']).join(' ');
  var JM_ALL = JM_B.concat(JM_V, JM_Y, JM_T, JM_K, ['ftr-jm-cap', 'ftr-jm-ax', 'ftr-jm-goal', 'ftr-jm-gl', 'ftr-jm-side', 'ftr-jm-moral']);
  /* trend rows: [title, detail, tone] */
  var JM_TR = [
    ['Points and code payments', 'Big telecom and internet groups run wallets tied to their points', 'purple'],
    ['Digital salary payment', 'Since April 2023, salary can go to an approved wallet, if the worker agrees', 'green'],
    ['Open bank APIs and Zengin', 'Apps reach accounts by API; funds transfer firms may join Zengin', 'blue'],
    ['Cash still matters', 'Older customers, small shops, and power cuts after disasters', 'amber']
  ];
  S.push({
    level: 'pro', id: 'japan-fintech-market', title: 'Japan\'s FinTech Market', pillar: 'Japan market', file: 'japan-market.md',
    tag: 'Japan is going cashless fast but in its own way: <b>points</b>, <b>code payments</b>, trusted brands and close ties with banks.',
    code: jm.code,
    html:
      I('ftr-jm-cap', 20, 14, 'Cashless share of private consumption, %', { w: 464, cls: 'ftk-cap hidden' }) +
      I('ftr-jm-ax', 40, JM_BASE, '', { w: 430, h: 2, cls: 'ftk-axis hidden' }) +
      JM.map(function (r, k) {
        var h = Math.round(r[1] * JM_PX), x = JM_BX + k * JM_DX;
        return I('ftr-jm-b' + k, x, JM_BASE - h, '', { w: JM_BW, h: h, cls: 'ftk-bar ' + (r[1] > JM_GOAL ? 'green' : 'blue') + ' hidden' }) +
          I('ftr-jm-v' + k, x - 8, JM_BASE - h + 8, r[1].toFixed(1) + '%', { w: JM_BW + 16, cls: 'ftk-lab ftr-in hidden' }) +
          I('ftr-jm-y' + k, x, JM_BASE + 8, r[0], { w: JM_BW, cls: 'ftk-lab hidden' });
      }).join('') +
      I('ftr-jm-goal', 40, JM_BASE - JM_GOAL * JM_PX, '', { w: 430, h: 2, cls: 'ftk-axis ftr-goal hidden' }) +
      I('ftr-jm-gl', 40, JM_BASE - JM_GOAL * JM_PX - 24, 'Goal for 2025: 40%', { w: 160, cls: 'ftk-tag amber hidden' }) +
      JM_TR.map(function (r, k) {
        return I('ftr-jm-t' + k, 20, 20 + k * 66, '<i></i><span><b>' + r[0] + '</b><br>' + r[1] + '</span>', { w: 464, h: 58, cls: 'ftk-row ' + r[2] + ' hidden' });
      }).join('') +
      I('ftr-jm-k0', 20, 120, '<small>Foreign residents</small><b>' + num(JM_RES * 1e6) + '</b><i>end of 2024, about</i>', { w: 148, cls: 'ftk-kpi blue hidden' }) +
      I('ftr-jm-k1', 178, 120, '<small>Users at a 5% share</small><b>' + num(JM_USERS) + '</b><i>an assumption</i>', { w: 148, cls: 'ftk-kpi purple hidden' }) +
      I('ftr-jm-k2', 336, 120, '<small>Revenue a year</small><b>' + f('¥{0}B', JM_REV.toFixed(2), (JM_REV * 10).toFixed(1)) + '</b><i>' + f('{0} transfers × ¥{1}', JM_TX, JM_FEE) + '</i>', { w: 148, cls: 'ftk-kpi green hidden' }) +
      sideBox('ftr-jm-side') +
      moral('ftr-jm-moral', 'In Japan, trust, licences and partners decide the pace'),
    steps: [
      { line: jm.at('h1', 'tr'), say: f('Japan\'s <b>cashless ratio</b>, the share of consumer spending paid without cash, rose from {0}% in 2018 to <b>{1}%</b> in 2024, by METI\'s count.', JM[0][1], JM[3][1]), run: function (a) {
        side(a, 'ftr-jm-side', 'Cashless ratio', ['METI: the Ministry of Economy, Trade and Industry.', 'Counts cards, e-money and code payments against all private spending.',
          'Credit cards are still by far the largest part.']);
        paint(a, JM_ALL, JM_CHART + ' ftr-jm-side');
      }, wait: 4400 },
      { line: jm.at('goal'), say: 'The government aimed for <b>40% by 2025</b> and passed it in 2024. Its long-term aim is 80%, which would put Japan among the most cashless countries.', run: function (a) {
        side(a, 'ftr-jm-side', 'Why it matters to Japan', ['Cash is costly: ATMs, cash transport, counting at tills.', 'Shops are short of staff; cashless checkouts save time.']);
        paint(a, JM_ALL, JM_CHART + ' ftr-jm-goal ftr-jm-gl ftr-jm-side');
      }, wait: 4400 },
      { line: jm.at('h2', 'pts'), say: '<b>Code payments</b> (paying by QR code in an app) grew fastest. The biggest wallets belong to telecom and internet groups, and <b>points</b> keep customers inside their ecosystem.', run: function (a) {
        side(a, 'ftr-jm-side', 'Points ecosystems', ['Points earned on shopping, phone bills, cards and investing.', 'A new entrant competes with a whole ecosystem, not one app.']);
        paint(a, JM_ALL, 'ftr-jm-t0 ftr-jm-side');
      }, wait: 4400 },
      { line: jm.at('sal'), say: 'Since April 2023, employers may pay salary into an <b>approved funds transfer account</b>, if the worker agrees. Wallets can now compete for the primary account.', run: function (a) {
        side(a, 'ftr-jm-side', 'Digital salary payment', ['Only providers approved for it may receive salary.', 'Rules protect the balance if the provider fails.', 'Uptake so far is gradual.']);
        paint(a, JM_ALL, 'ftr-jm-t0 ftr-jm-t1 ftr-jm-side');
      }, wait: 4400 },
      { line: jm.at('api'), say: 'Banks offer <b>open APIs</b> to registered apps. Since 2022, funds transfer firms may also connect directly to <b>Zengin</b>, the national bank transfer system.', run: function (a) {
        side(a, 'ftr-jm-side', 'Rails', ['Zengin: the system behind domestic bank transfers.', 'Direct access cuts cost and dependence on one bank.']);
        paint(a, JM_ALL, 'ftr-jm-t0 ftr-jm-t1 ftr-jm-t2 ftr-jm-side');
      }, wait: 4200 },
      { line: jm.at('cash'), say: 'But <b>cash still matters</b>: many older people prefer it, some small shops avoid fees, and after earthquakes power cuts can stop card readers.', run: function (a) {
        side(a, 'ftr-jm-side', 'What Japanese customers expect', ['Very high quality and reliability.', 'Support in clear Japanese, by phone too.', 'Trusted brands and partners.']);
        paint(a, JM_ALL, JM_T.join(' ') + ' ftr-jm-side');
      }, wait: 4200 },
      { line: jm.at('h3', 'sz'), say: f('Case: Wave Remit, a fictional overseas money transfer app, studies Japan. There are about <b>{0}</b> foreign residents; at a 5% share it would have {1} users.', num(JM_RES * 1e6), num(JM_USERS)), run: function (a) {
        side(a, 'ftr-jm-side', 'Market sizing', ['Start from people, not from a market report.', 'Mark each assumption so it can be tested.']);
        paint(a, JM_ALL, 'ftr-jm-k0 ftr-jm-k1 ftr-jm-side');
      }, wait: 4400 },
      { line: jm.at('rev'), say: f('At {0} transfers a year and ¥{1} each, revenue is about <b>¥{2} million</b> a year. To earn it, Wave needs a licence and local partners.', JM_TX, JM_FEE, num(JM_REV * 1000)), run: function (a) {
        side(a, 'ftr-jm-side', 'Wave Remit\'s plan', ['Register as a funds transfer business (type 2).', 'A yen account at a partner bank.', 'eKYC with the residence card, support in several languages.']);
        paint(a, JM_ALL, JM_K.join(' ') + ' ftr-jm-side');
      }, wait: 4400 },
      { line: jm.at('h1', 'goal', 'sz'), say: 'Japan rewards patience: build trust, get the licence right, partner with the players customers already know, and the market is large.', run: function (a) {
        side(a, 'ftr-jm-side', 'Entry checklist', ['Licence and AML set-up.', 'Bank and ecosystem partners.', 'Japanese UX and support from day one.']);
        paint(a, JM_ALL, JM_K.join(' ') + ' ftr-jm-side ftr-jm-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Case: an embedded wallet for a retailer ======================= */
  var wc = notes('embedded-wallet-case', [
    ['h1', '# Client: Hikari Mart (fictional supermarkets)'],
    ['goal', '3 million app members · cut card fees, grow loyalty'],
    ['lic', 'Top up and pay only at Hikari → prepaid wallet'],
    ['opt', 'Partner platform: 6 months, not 18'],
    ['b1', ''],
    ['h2', '# Business case, per year'],
    ['ben', 'Card fees saved: ¥1,350M'],
    ['cost', 'Platform ¥144M · points ¥450M · operations ¥200M'],
    ['net', 'Net ¥556M · deposit ¥900M protected'],
    ['b2', ''],
    ['h3', '# Plan and risks'],
    ['ph', 'Phase 1 wallet → 2 bank top-up, pay-later → 3 offers'],
    ['rk', 'Top-up fraud · checkout outage · privacy']
  ]);
  var WC_MEM = 3000000, WC_ADOPT = 10, WC_SPEND = 25000, WC_FEE_BP = 150, WC_PTS_BP = 50;
  var WC_PLAT_SETUP = 150, WC_PLAT_PER = 40, WC_OPS = 200, WC_BAL = 6000; /* ¥ million; ¥ per wallet a month; ¥ million a year; ¥ average balance */
  var WC_W = WC_MEM * WC_ADOPT / 100;
  var WC_MOVED = WC_W * WC_SPEND / 1e6;           /* ¥ million a month moved to the wallet */
  var WC_BEN = WC_MOVED * 12 * WC_FEE_BP / 10000;  /* ¥ million a year */
  var WC_PLAT = WC_W * WC_PLAT_PER * 12 / 1e6, WC_PTS = WC_MOVED * 12 * WC_PTS_BP / 10000;
  var WC_NET = WC_BEN - WC_PLAT - WC_PTS - WC_OPS;
  var WC_UNUSED = WC_W * WC_BAL / 1e6, WC_DEP = WC_UNUSED / 2;
  var WC_PAYBACK = Math.ceil(WC_PLAT_SETUP / (WC_NET / 12));
  if (WC_W !== 300000 || WC_MOVED !== 7500 || WC_BEN !== 1350 || WC_PLAT !== 144 || WC_PTS !== 450 || WC_NET !== 556 || WC_UNUSED !== 1800 ||
    WC_DEP !== 900 || WC_PAYBACK !== 4) throw new Error('embedded-wallet-case: data');
  /* business case rows: [label, ¥ million a year, tone] */
  var WC_BC = [['Card fees saved (1.5% of moved spend)', WC_BEN, 'green'], ['Platform fees (¥40 per wallet a month)', -WC_PLAT, 'gray'],
    ['Points (0.5% of wallet spend)', -WC_PTS, 'purple'], ['Operations and support', -WC_OPS, 'gray'], ['Net benefit', WC_NET, 'blue']];
  var WC_PH = [['Phase 1 · months 0–6', 'Prepaid wallet and points in the app'], ['Phase 2 · months 7–12', 'Top-up from bank by API · pay-later via a licensed partner'],
    ['Phase 3 · months 13–18', 'Personal offers from purchase data, with consent']];
  var WC_RK = [['Top-up fraud with stolen cards', 'limits, card checks, a delay for new users'], ['Checkout outage', 'fall back to card payment at the till'],
    ['Privacy of purchase data', 'consent and purpose under Japan\'s privacy law'], ['Staff at 400 stores', 'training and a one-page guide']];
  var wcM = function (v) { return (v < 0 ? '−' : '+') + '¥' + num(Math.abs(v)) + 'M'; };
  var WC_K = ids('ftr-wc-k', 3), WC_R = ids('ftr-wc-r', 5), WC_P = ids('ftr-wc-p', 3), WC_X = ids('ftr-wc-x', 4);
  var WC_ALL = WC_K.concat(WC_R, WC_P, WC_X, ['ftr-wc-lic', 'ftr-wc-o0', 'ftr-wc-o1', 'ftr-wc-dep', 'ftr-wc-side', 'ftr-wc-moral']);
  var WC_TOP = WC_K.join(' ') + ' ftr-wc-side';
  S.push({
    level: 'pro', id: 'embedded-wallet-case', title: 'Case: A Retailer Launches a Wallet', pillar: 'Client project', file: 'wallet-case.md',
    tag: 'A supermarket chain wants its own wallet. Work through it like a consultant: <b>licence</b>, <b>build or partner</b>, <b>business case</b>, plan and risks.',
    code: wc.code,
    html:
      I('ftr-wc-k0', 20, 14, '<small>App members</small><b>' + num(WC_MEM) + '</b><i>Hikari Mart</i>', { w: 148, cls: 'ftk-kpi gray hidden' }) +
      I('ftr-wc-k1', 178, 14, '<small>Wallets at 10%</small><b>' + num(WC_W) + '</b><i>target, year 1</i>', { w: 148, cls: 'ftk-kpi blue hidden' }) +
      I('ftr-wc-k2', 336, 14, '<small>Spend moved / month</small><b>' + f('¥{0}B', WC_MOVED / 1000, WC_MOVED / 100) + '</b><i>' + f('{0} each', yen(WC_SPEND)) + '</i>', { w: 148, cls: 'ftk-kpi green hidden' }) +
      I('ftr-wc-lic', 20, 124, 'Top up and pay only at Hikari, no cash-out → <b>prepaid payment instrument</b>', { w: 464, cls: 'ftk-tag green hidden' }) +
      I('ftr-wc-o0', 20, 182, '<i></i><span><b>Build our own</b><br>18 months · about ¥600M · we run compliance</span><b>✗</b>', { w: 464, h: 50, cls: 'ftk-row gray hidden' }) +
      I('ftr-wc-o1', 20, 240, '<i></i><span><b>Prepaid platform partner</b><br>' + f('6 months · ¥{0}M set-up + ¥{1} per wallet a month', WC_PLAT_SETUP, WC_PLAT_PER) + '</span><b>✓</b>', { w: 464, h: 50, cls: 'ftk-row green hidden' }) +
      WC_BC.map(function (r, k) {
        return I('ftr-wc-r' + k, 20, 120 + k * 42, '<i></i><span>' + r[0] + '</span><b>' + wcM(r[1]) + '</b>', { w: 464, h: 36, cls: 'ftk-row ' + r[2] + ' hidden' + (k === 4 ? ' ftr-strong' : '') });
      }).join('') +
      I('ftr-wc-dep', 20, 336, f('Unused balances ¥{0}M → at least <b>¥{1}M</b> protected (cash, guarantee or trust)', num(WC_UNUSED), WC_DEP), { w: 464, cls: 'ftk-tag amber hidden' }) +
      WC_PH.map(function (r, k) { return I('ftr-wc-p' + k, 20 + k * 158, 124, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 148, h: 120, cls: 'ftk-box ' + ['green', 'blue', 'purple'][k] + ' hidden' }); }).join('') +
      WC_RK.map(function (r, k) { return I('ftr-wc-x' + k, 20, 124 + k * 52, '<i></i><span><b>' + r[0] + '</b><br>' + r[1] + '</span>', { w: 464, h: 46, cls: 'ftk-row red hidden' }); }).join('') +
      sideBox('ftr-wc-side') +
      moral('ftr-wc-moral', 'A wallet is a finance product: licence, partner, numbers, risks'),
    steps: [
      { line: wc.at('h1', 'goal'), say: f('Hikari Mart, a fictional supermarket chain, has {0} app members. It wants a wallet to <b>cut card fees</b> and keep shoppers loyal.', num(WC_MEM)), run: function (a) {
        side(a, 'ftr-wc-side', 'The brief', ['Goal: lower payment costs, more repeat visits.', 'Budget and timing: decide in this project.', 'You lead the discovery.']);
        paint(a, WC_ALL, 'ftr-wc-k0 ftr-wc-side');
      }, wait: 4200 },
      { line: wc.at('lic'), say: 'Discovery shows customers want to top up and pay at Hikari only, with <b>no cash-out</b>. That fits a <b>prepaid</b> wallet, the lightest licence.', run: function (a) {
        side(a, 'ftr-wc-side', 'Licence first', ['No cash-out, no sending to friends: no funds transfer licence needed.', 'Hikari registers as a prepaid issuer.']);
        paint(a, WC_ALL, 'ftr-wc-k0 ftr-wc-side ftr-wc-lic');
      }, wait: 4200 },
      { line: wc.at('opt'), say: 'Build or partner? A <b>prepaid platform partner</b> brings the ledger, the app parts and compliance tools, and launches in 6 months instead of 18.', run: function (a) {
        side(a, 'ftr-wc-side', 'Build vs partner', ['Hikari\'s strength is retail, not running a ledger.', 'Check the partner\'s uptime record and exit terms.', 'Keep the customer data and the brand.']);
        paint(a, WC_ALL, 'ftr-wc-k0 ftr-wc-side ftr-wc-lic ftr-wc-o0 ftr-wc-o1');
      }, wait: 4400 },
      { line: wc.at('h2', 'ben'), say: f('If {0} members each move {1} a month from cards to the wallet, that is ¥{2} million a month. Saving 1.5% in card fees is worth <b>¥{3}M</b> a year.', num(WC_W), yen(WC_SPEND), num(WC_MOVED), num(WC_BEN)), run: function (a) {
        side(a, 'ftr-wc-side', 'Benefits', [f('{0} × {1} × 12 × 1.5% = ¥{2}M.', num(WC_W), num(WC_SPEND), num(WC_BEN)), 'Card fees are the main saving; loyalty is a bonus.']);
        paint(a, WC_ALL, WC_TOP + ' ftr-wc-r0');
      }, wait: 4600 },
      { line: wc.at('cost'), say: f('Costs: platform fees ¥{0}M, points to make the wallet attractive ¥{1}M, and operations ¥{2}M a year.', WC_PLAT, WC_PTS, WC_OPS), run: function (a) {
        side(a, 'ftr-wc-side', 'Costs', ['Points are the biggest cost: test the rate.', 'Operations: support, reconciliation, the yearly report to the FSA.']);
        paint(a, WC_ALL, WC_TOP + ' ftr-wc-r0 ftr-wc-r1 ftr-wc-r2 ftr-wc-r3');
      }, wait: 4400 },
      { line: wc.at('net'), say: f('Net benefit: <b>¥{0}M</b> a year, so the ¥{1}M set-up pays back in about {2} months. But ¥{3}M of unused balances must be protected.', WC_NET, WC_PLAT_SETUP, WC_PAYBACK, num(WC_UNUSED)), run: function (a) {
        side(a, 'ftr-wc-side', 'Cash planning', [f('Half of ¥{0}M = <b>¥{1}M</b>.', num(WC_UNUSED), WC_DEP), 'A bank guarantee costs a fee but keeps cash free.', 'Show the CFO both options.']);
        paint(a, WC_ALL, WC_TOP + ' ' + WC_R.join(' ') + ' ftr-wc-dep');
        a.flash('ftr-wc-r4');
      }, wait: 4600 },
      { line: wc.at('h3', 'ph'), say: 'The plan runs in <b>three phases</b>, each with a go/no-go review: launch the wallet, add bank top-up and pay-later, then personal offers.', run: function (a) {
        side(a, 'ftr-wc-side', 'Phases', ['Phase 1 must prove adoption before Phase 2 spends more.', 'Pay-later comes through a licensed partner, not Hikari itself.']);
        paint(a, WC_ALL, WC_TOP + ' ' + WC_P.join(' '));
      }, wait: 4400 },
      { line: wc.at('rk'), say: 'Main <b>risks</b>, each with an owner and a control: fraud on top-ups, an outage at the checkout, privacy of purchase data, and staff readiness.', run: function (a) {
        side(a, 'ftr-wc-side', 'Risk log', ['Score each by impact and likelihood.', 'Rehearse the checkout outage before launch.', 'Review the log every two weeks.']);
        paint(a, WC_ALL, WC_TOP + ' ' + WC_X.join(' '));
      }, wait: 4400 },
      { line: wc.at('h1', 'net', 'ph'), say: 'The steering committee approves Phase 1. The order of the work was the lesson: <b>licence, partner, numbers, risks</b>.', run: function (a) {
        side(a, 'ftr-wc-side', 'Deliverables', ['Licence memo checked by lawyers.', 'Partner shortlist and scorecard.', 'Business case, phase plan, risk log.']);
        paint(a, WC_ALL, WC_TOP + ' ' + WC_P.join(' ') + ' ftr-wc-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Incident: the ledger does not match ======================= */
  var lb = notes('ledger-break-incident', [
    ['h1', '# Kumo Rails (fictional BaaS) · daily reconciliation'],
    ['src', 'Ledger total = bank pooled account = processor file'],
    ['brk', 'Break: ledger is ¥720,000 higher than the bank'],
    ['b1', ''],
    ['h2', '# Response'],
    ['sev', '06:20 Sev 2 declared · 07:00 partner bank told'],
    ['mat', '1,240,000 entries match · 36 do not'],
    ['rc', 'Root cause: refund retried without an idempotency key'],
    ['fix', 'Correcting entries, never deletes · Kumo covers ¥96,000'],
    ['com', 'Tell customers plainly; report to the bank'],
    ['b2', ''],
    ['h3', '# Postmortem actions'],
    ['act', 'Idempotency keys · hourly reconciliation · alert on any break']
  ]);
  var LB_LED = 2450000000, LB_BANK = 2449280000, LB_REF = 40000, LB_DUP = 18, LB_MATCH = 1240000;
  var LB_FILE = [90, 3600000], LB_LEDREF = [108, 4320000], LB_SHORT = 96000, LB_SHORT_N = 3;
  var LB_DIFF = LB_LED - LB_BANK, LB_AFTER = LB_LED - LB_DIFF + LB_SHORT;
  if (LB_DIFF !== LB_DUP * LB_REF || LB_LEDREF[0] - LB_FILE[0] !== LB_DUP || LB_LEDREF[1] - LB_FILE[1] !== LB_DIFF || LB_SHORT > LB_SHORT_N * LB_REF ||
    LB_AFTER !== LB_BANK + LB_SHORT || LB_DIFF !== 720000) throw new Error('ledger-break-incident: data');
  /* timeline: [time, event] */
  var LB_TL = [['06:00', 'Reconciliation job flags a break'], ['06:20', 'Sev 2 declared · incident lead named'], ['07:00', 'Partner bank told'],
    ['09:30', 'Root cause found'], ['11:00', 'Correcting entries posted'], ['15:00', 'Customers and bank informed']];
  var LB_ACT = [['Idempotency key on every call that moves money', 'engineering'], ['Reconciliation every hour, not once a day', 'finance ops'],
    ['Alert on any break above ¥0', 'finance ops'], ['Test timeouts and retries before each release', 'QA']];
  var LB_X = [20, 178, 336];
  var LB_S = ids('ftr-lb-s', 3), LB_T = ids('ftr-lb-t', 6), LB_K = ids('ftr-lb-k', 3), LB_C = ids('ftr-lb-c', 3), LB_F = ids('ftr-lb-f', 3), LB_A = ids('ftr-lb-a', 4);
  var LB_ALL = LB_S.concat(LB_T, LB_K, LB_C, LB_F, LB_A, ['ftr-lb-alert', 'ftr-lb-ok', 'ftr-lb-side', 'ftr-lb-moral']);
  var LB_TOP = LB_S.join(' ') + ' ftr-lb-side';
  /* fixed = after the correction: ledger and bank agree */
  var lbSet = function (a, fixed) {
    a.text('ftr-lb-s0', '<small>Ledger total</small><b>' + yen(fixed ? LB_AFTER : LB_LED) + '</b><i>' + f('refunds: {0} · {1}', fixed ? LB_FILE[0] : LB_LEDREF[0], yen(fixed ? LB_FILE[1] : LB_LEDREF[1])) + '</i>');
    a.text('ftr-lb-s1', '<small>Bank pooled account</small><b>' + yen(fixed ? LB_AFTER : LB_BANK) + '</b><i>' + (fixed ? f('after ¥{0} paid in', num(LB_SHORT)) : 'statement, 05:00') + '</i>');
    tone(a, 'ftr-lb-s0', fixed ? 'green' : 'red'); tone(a, 'ftr-lb-s1', fixed ? 'green' : 'amber');
  };
  var lbTL = function (n) { return LB_T.slice(0, n).join(' '); };
  S.push({
    level: 'pro', id: 'ledger-break-incident', title: 'Incident: The Ledger Does Not Match', pillar: 'Operations', file: 'ledger-incident.md',
    tag: 'In BaaS, the ledger says who owns the money and the bank holds it. When the two <b>do not match</b>, it is the most serious incident there is.',
    code: lb.code,
    html:
      I('ftr-lb-s0', LB_X[0], 14, '', { w: 148, cls: 'ftk-kpi red hidden ftr-src' }) +
      I('ftr-lb-s1', LB_X[1], 14, '', { w: 148, cls: 'ftk-kpi amber hidden ftr-src' }) +
      I('ftr-lb-s2', LB_X[2], 14, '<small>Processor settlement file</small><b>' + f('{0} refunds', LB_FILE[0]) + '</b><i>' + yen(LB_FILE[1]) + '</i>', { w: 148, cls: 'ftk-kpi gray hidden ftr-src' }) +
      I('ftr-lb-alert', 20, 124, '<span>' + f('Break: ledger is <b>{0}</b> higher than the money in the bank', yen(LB_DIFF)) + '</span>', { w: 464, h: 44, cls: 'ftk-alert hidden' }) +
      I('ftr-lb-ok', 20, 124, 'Ledger and bank agree again ✓', { w: 464, cls: 'ftk-tag green hidden' }) +
      LB_TL.map(function (r, k) { return I('ftr-lb-t' + k, 20, 180 + k * 36, '<b>' + r[0] + '</b><span>' + r[1] + '</span>', { w: 464, h: 30, cls: 'ftk-row ' + (k < 3 ? 'amber' : 'blue') + ' hidden' }); }).join('') +
      I('ftr-lb-k0', LB_X[0], 182, '<small>Entries matched</small><b>' + num(LB_MATCH) + '</b>', { w: 148, cls: 'ftk-kpi green hidden' }) +
      I('ftr-lb-k1', LB_X[1], 182, '<small>Unmatched</small><b>' + LB_DUP * 2 + '</b><i>in the ledger</i>', { w: 148, cls: 'ftk-kpi red hidden' }) +
      I('ftr-lb-k2', LB_X[2], 182, '<small>Duplicate refunds</small><b>' + f('{0} × {1}', LB_DUP, yen(LB_REF)) + '</b>', { w: 148, cls: 'ftk-kpi red hidden' }) +
      I('ftr-lb-c0', 20, 290, 'POST /refunds → timeout', { w: 140, cls: 'ftk-tag amber hidden' }) +
      I('ftr-lb-c1', 172, 290, 'Retry, no key', { w: 140, cls: 'ftk-tag amber hidden' }) +
      I('ftr-lb-c2', 324, 290, 'Refund posted twice', { w: 160, cls: 'ftk-tag red hidden' }) +
      I('ftr-lb-f0', 20, 182, '<i></i><span>' + f('Reverse the {0} duplicate credits with correcting entries', LB_DUP) + '</span>', { w: 464, h: 40, cls: 'ftk-row blue hidden' }) +
      I('ftr-lb-f1', 20, 230, '<i></i><span>' + f('{0} accounts: balance simply corrected', LB_DUP - LB_SHORT_N) + '</span>', { w: 464, h: 40, cls: 'ftk-row green hidden' }) +
      I('ftr-lb-f2', 20, 278, '<i></i><span>' + f('{0} accounts had already spent it: Kumo pays in {1}', LB_SHORT_N, yen(LB_SHORT)) + '</span>', { w: 464, h: 40, cls: 'ftk-row amber hidden' }) +
      LB_ACT.map(function (r, k) { return I('ftr-lb-a' + k, 20, 180 + k * 50, '<i></i><span>' + r[0] + '</span><em>' + r[1] + '</em>', { w: 464, h: 44, cls: 'ftk-row green hidden' }); }).join('') +
      sideBox('ftr-lb-side') +
      moral('ftr-lb-moral', 'In BaaS, the ledger is the product'),
    steps: [
      { line: lb.at('h1', 'src'), say: 'Every morning Kumo Rails, a fictional BaaS platform, checks that three numbers agree: its <b>ledger</b>, the partner bank\'s <b>pooled account</b>, and the card processor\'s file.', run: function (a) {
        lbSet(a, false); tone(a, 'ftr-lb-s0', 'blue'); tone(a, 'ftr-lb-s1', 'blue');
        side(a, 'ftr-lb-side', 'Reconciliation', ['Ledger: what each customer owns.', 'Bank: the real money held for them.', 'Processor: what really settled yesterday.']);
        paint(a, LB_ALL, LB_TOP);
      }, wait: 4400 },
      { line: lb.at('brk'), say: f('Today they do not. The ledger says customers own {0} more than the bank holds. If everyone withdrew, someone would be short.', yen(LB_DIFF)), run: function (a) {
        lbSet(a, false);
        side(a, 'ftr-lb-side', 'Why it is serious', ['It is customers\' money, held on trust.', 'The partner bank and its regulator care about it first.', 'Small breaks often hide big bugs.']);
        paint(a, LB_ALL, LB_TOP + ' ftr-lb-alert');
      }, wait: 4400 },
      { line: lb.at('h2', 'sev'), say: 'The on-call engineer declares a <b>Sev 2</b> incident. An incident lead runs it, and the partner bank is told within the hour, as the contract requires.', run: function (a) {
        lbSet(a, false);
        side(a, 'ftr-lb-side', 'Roles', ['Incident lead: decides and keeps time.', 'Investigators: finance ops and engineering.', 'Comms: one person for the bank and customers.']);
        paint(a, LB_ALL, LB_TOP + ' ftr-lb-alert ' + lbTL(3));
      }, wait: 4400 },
      { line: lb.at('mat'), say: f('Matching entry by entry: {0} agree, {1} do not. They are {2} refunds of {3} that appear <b>twice</b> in the ledger.', num(LB_MATCH), LB_DUP * 2, LB_DUP, yen(LB_REF)), run: function (a) {
        lbSet(a, false);
        side(a, 'ftr-lb-side', 'Narrow it down', [f('File: {0} refunds. Ledger: {1}.', LB_FILE[0], LB_LEDREF[0]), f('{0} × {1} = {2}: the whole break.', LB_DUP, yen(LB_REF), yen(LB_DIFF))]);
        paint(a, LB_ALL, LB_TOP + ' ftr-lb-alert ' + LB_K.join(' '));
      }, wait: 4400 },
      { line: lb.at('rc'), say: 'Root cause: the refund call to the processor <b>timed out</b>, so Kumo retried. With no <b>idempotency key</b>, the ledger could not tell the retry from a new refund.', run: function (a) {
        lbSet(a, false);
        side(a, 'ftr-lb-side', 'Idempotency key', ['A unique id sent with each request.', 'The same key twice means "the same request": do it once.', 'The first request had in fact succeeded.']);
        paint(a, LB_ALL, LB_TOP + ' ftr-lb-alert ' + LB_K.join(' ') + ' ' + LB_C.join(' '));
      }, wait: 4600 },
      { line: lb.at('fix'), say: f('The fix uses <b>correcting entries</b>, never deletes, so the history stays. {0} customers had already spent the extra money: Kumo pays in {1} itself.', LB_SHORT_N, yen(LB_SHORT)), run: function (a) {
        lbSet(a, true);
        side(a, 'ftr-lb-side', 'Make customers whole', ['Nobody\'s balance goes below zero.', 'Kumo may ask for the money back later, politely.', 'The audit trail shows every step.']);
        paint(a, LB_ALL, LB_TOP + ' ftr-lb-ok ' + LB_F.join(' '));
      }, wait: 4600 },
      { line: lb.at('com'), say: 'By 15:00 the affected customers get a short, plain message, and the bank gets a written report. The bank decides what to tell its regulator.', run: function (a) {
        lbSet(a, true);
        side(a, 'ftr-lb-side', 'Good incident comms', ['What happened, what it means for you, what we did.', 'No blame, no jargon.', 'In Japanese and English for this programme.']);
        paint(a, LB_ALL, LB_TOP + ' ftr-lb-ok ' + lbTL(6));
      }, wait: 4400 },
      { line: lb.at('h3', 'act'), say: 'The <b>blameless postmortem</b> asks how the system allowed it, and sets actions with owners: keys, hourly checks, alerts, retry tests.', run: function (a) {
        lbSet(a, true);
        side(a, 'ftr-lb-side', 'Postmortem', ['Timeline, impact, root cause, actions.', 'Shared with the partner bank.', 'Actions tracked until done.']);
        paint(a, LB_ALL, LB_TOP + ' ftr-lb-ok ' + LB_A.join(' '));
      }, wait: 4400 },
      { line: lb.at('h1', 'brk', 'act'), say: 'Customers trust a BaaS brand only if every yen in the ledger is really there. Reconcile often, design for retries, and fix in the open.', run: function (a) {
        lbSet(a, true);
        side(a, 'ftr-lb-side', 'Remember', ['A break above zero is an incident.', 'Retries are normal: make them safe.', 'Correct, never delete.']);
        paint(a, LB_ALL, LB_TOP + ' ftr-lb-ok ' + LB_A.join(' ') + ' ftr-lb-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-fintech-market': {
      facts: [
        ['Cashless ratio (キャッシュレス決済比率)', 'Cashless payments ÷ private consumption, as counted by METI'],
        ['Code payment (コード決済)', 'Paying by showing or scanning a QR or bar code in an app'],
        ['Points ecosystem (ポイント経済圏)', 'A group\'s services linked by one points programme'],
        ['Digital salary payment (デジタル給与払い)', 'Salary paid into an approved funds transfer account, with the worker\'s consent; allowed since April 2023'],
        ['Zengin system (全銀システム)', 'The network behind domestic bank transfers in Japan']
      ],
      pitfalls: [
        'Copying a product from another country without local partners or Japanese support.',
        'Underestimating how much customers expect reliability and polite, clear service.',
        'Sizing a market from a report instead of from people and assumptions you can test.'
      ],
      uses: [
        'Overseas fintechs plan their Japan entry with a licence and a partner bank first.',
        'Retailers join a points ecosystem or build their own wallet.',
        'Employers and wallets prepare for digital salary payment.'
      ],
      interview: [
        { q: 'What makes Japan\'s payments market different?', a: 'Cash stayed common for longer, credit cards lead cashless spending, code payments grew fast from 2018, and points ecosystems of big groups shape customer habits.' },
        { q: 'How would you size a remittance app for Japan?', a: 'Start from foreign residents (about 3.8 million at the end of 2024), assume a share, transfers per user and a fee, mark each assumption and test it.' }
      ]
    },
    'embedded-wallet-case': {
      facts: [
        ['Prepaid issuer', 'A company that issues stored value that can be spent but not cashed out'],
        ['Security deposit (発行保証金)', 'Protection for half the unused balance on each base date, once it is over ¥10 million'],
        ['Build vs partner', 'Choosing between your own platform and a provider\'s'],
        ['Go/no-go review', 'A decision point before a project spends more'],
        ['Risk log', 'A list of risks with impact, likelihood, owner and control']
      ],
      pitfalls: [
        'Counting the loyalty benefit but forgetting the cost of points.',
        'Forgetting the cash tied up to protect unused balances.',
        'Launching every feature at once instead of proving adoption first.'
      ],
      uses: [
        'Supermarkets, drugstores and railways run their own prepaid wallets.',
        'Consultants write the business case and phase plan for the board.',
        'Platform partners price per wallet and per transaction.'
      ],
      interview: [
        { q: 'A retailer asks if it should build its own wallet. What do you check first?', a: 'What the wallet must do (which decides the licence), whether to build or partner, a business case with benefits, costs and cash needs, then a phased plan and risks.' },
        { q: 'Why can a prepaid wallet need a lot of cash?', a: 'Half the unused balance on each base date must be protected, by cash deposit, a bank guarantee or a trust. With large balances that is a big sum.' }
      ]
    },
    'ledger-break-incident': {
      facts: [
        ['Reconciliation', 'Checking that two records of the same money agree, line by line'],
        ['Break', 'A difference found by reconciliation'],
        ['Idempotency key', 'A unique id that makes repeating a request safe'],
        ['Correcting entry', 'A new entry that reverses a wrong one; the original stays in the history'],
        ['Blameless postmortem', 'A review that looks for causes in the system, not people to blame']
      ],
      pitfalls: [
        'Ignoring small breaks; they often point to a bug that will grow.',
        'Deleting wrong entries, which destroys the audit trail.',
        'Telling the partner bank late, or only after the fix.'
      ],
      uses: [
        'Finance operations teams reconcile ledgers, bank accounts and processor files every day.',
        'Payment APIs accept an idempotency key on every request that moves money.',
        'Partner banks ask for incident reports and postmortems from BaaS providers.'
      ],
      interview: [
        { q: 'The ledger shows more customer money than the bank holds. What do you do?', a: 'Declare an incident, tell the partner bank, match entries to find the cause, fix with correcting entries, make customers whole, communicate, and run a blameless postmortem.' },
        { q: 'What is an idempotency key and why does it matter in payments?', a: 'A unique id sent with a request; repeating the request with the same key has no extra effect. It makes retries after timeouts safe, so money is not moved twice.' }
      ]
    }
  });
})();
