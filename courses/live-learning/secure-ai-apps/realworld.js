/* Secure Coding for AI Apps track: Real world lessons (level 'pro').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with L()).
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Every class and id starts with tsecureaiap- (shared CSS: core.css, extras: realworld.css).
 * People, companies and figures are fictional examples. Legal points are general education, not legal advice. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var kit = function (P, names) {
    var full = function (s) { s = String(s).trim(); return s ? s.split(/\s+/).map(function (n) { return P + n; }) : []; };
    var all = full(names);
    return {
      id: function (n) { return P + n; },
      paint: function (a, shown) {
        var on = full(shown);
        var off = all.filter(function (x) { return on.indexOf(x) < 0; });
        if (off.length) a.hide(off);
        if (on.length) a.show(on);
      },
      tone: function (a, n, t) { a.rm(full(n), TONES); if (t) a.add(full(n), t); },
      put: function (a, n, html) { a.text(P + n, html); }
    };
  };
  /* L.match('text', ...) gives the 0-indexed lines that contain each text (a method call, so the i18n extractor skips it) */
  var at = function (code) {
    return { match: function () {
      return [].map.call(arguments, function (t) {
        for (var i = 0; i < code.length; i++) if (code[i].indexOf(t) >= 0) return i;
        throw new Error('secure-ai-apps pro: line not found: ' + t);
      });
    } };
  };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var S = [];

  /* ======================= 1. Incident: the shop bot gave away coupons ======================= */
  (function () {
    var BLOCKS = [60, 110, 40, 150, 290, 330, 260];           /* coupon uses per 4-hour block, from Fri 18:00 */
    var BLABEL = ['Fri 18', '22', 'Sat 02', '06', '10', '14', '18'];
    var NORMAL = 20, ALERT_X = 3;
    var ORDERS = BLOCKS.reduce(function (s, v) { return s + v; }, 0), AVG = 6500, DISC = 0.30;
    var LOSS = ORDERS * AVG * DISC;
    var firstAlert = BLOCKS.findIndex(function (v) { return v >= ALERT_X * NORMAL; });
    if (ORDERS !== 1240 || Math.round(LOSS) !== 2418000 || firstAlert !== 0) throw new Error('coupon-incident: data');
    var TL = [
      ['Fri 18:40', 'Prompt extracted; “staff mode” phrase posted on a forum'],
      ['Sat 21:10', 'A finance analyst notices coupon costs on the sales dashboard'],
      ['Sat 21:40', 'On-call disables coupon SAKURA30'],
      ['Sat 22:05', 'list_coupons tool removed from the customer bot'],
      ['Tue 10:00', 'Blameless postmortem with the whole team']
    ];
    var CAUSE = [
      ['Staff tool in the customer bot', 'Remove it; staff tools need staff login'],
      ['“Staff mode” phrase in the prompt', 'No secrets or hidden modes in prompts'],
      ['No alert on coupon spikes', 'Alert at 3× the normal rate per 4 hours']
    ];
    var cols = range(BLOCKS.length).map(function (i) { return 'col' + i; });
    var tls = range(TL.length).map(function (i) { return 't' + i; });
    var k = kit('tsecureaiap-ci-', 'ctx post chart base alert tlh imp cause comms moral ' + cols.join(' ') + ' ' + tls.join(' '));
    var C = ({ code: [
      '# Hanami Market shop bot incident (fictional): weekend timeline',
      'TIMELINE = [',
      '    ("Fri 18:40", "prompt extracted, staff phrase posted on a forum"),',
      '    ("Sat 21:10", "finance analyst spots coupon costs"),',
      '    ("Sat 21:40", "on-call disables coupon SAKURA30"),',
      '    ("Sat 22:05", "list_coupons tool removed from the bot"),',
      '    ("Tue 10:00", "blameless postmortem"),',
      ']',
      'BLOCKS = [60, 110, 40, 150, 290, 330, 260]  # uses per 4 h',
      'NORMAL, ALERT_X = 20, 3',
      'first = next(i for i, v in enumerate(BLOCKS) if v >= ALERT_X * NORMAL)',
      'print(first)                         # 0: would have fired on Friday',
      '',
      'ORDERS, AVG_YEN, DISCOUNT = sum(BLOCKS), 6500, 0.30',
      'print(ORDERS, f"¥{ORDERS * AVG_YEN * DISCOUNT:,.0f}")  # 1240 ¥2,418,000',
      '',
      'CAUSES = {',
      '    "staff tool in customer bot": "remove; staff tools need staff login",',
      '    "staff phrase in the prompt": "no secrets or modes in prompts",',
      '    "no alert on coupon spikes":  "alert at 3x the normal rate",',
      '}'
    ] }).code;
    var L = at(C);
    var BOT = 262, MAXV = 330, SC = 100 / MAXV, CX = 430, CW = 34, CG = 15;
    var colsHtml = BLOCKS.map(function (v, i) {
      return I(k.id('col' + i), CX + i * (CW + CG), BOT - Math.round(v * SC), '<small class="tsecureaiap-cv">' + v + '</small>', { w: CW, h: Math.round(v * SC), cls: 'tsecureaiap-col red hidden' });
    }).join('');
    var labels = BLABEL.map(function (b, i) { return '<span style="position:absolute;left:' + (i * (CW + CG) + 10) + 'px;width:' + (CW + 10) + 'px;text-align:center">' + b + '</span>'; }).join('');
    var tlHtml = TL.map(function (t, i) {
      return I(k.id('t' + i), 20, 134 + i * 37, '<b>' + t[0] + '</b><span>' + t[1] + '</span>', { w: 370, cls: 'tsecureaiap-row tsecureaiap-tl gray hidden' });
    }).join('');
    var causeHtml = '<b class="tsecureaiap-h">Root causes → fixes</b>' + CAUSE.map(function (c, i) {
      return '<div class="tsecureaiap-cz"><span>' + (i + 1) + ' · ' + c[0] + '</span><b id="tsecureaiap-ci-f' + i + '">→ ' + c[1] + '</b></div>';
    }).join('');
    var fixes = function (a, on) { range(CAUSE.length).forEach(function (i) { a.css(k.id('f' + i), 'opacity', on ? '1' : '0'); }); };
    var tlTone = function (a, n) { range(TL.length).forEach(function (i) { k.tone(a, 't' + i, i === 0 ? 'red' : i < 4 ? 'amber' : 'green'); }); };
    var tlOn = function (n) { return range(n).map(function (i) { return 't' + i; }).join(' '); };
    var chart = 'chart ' + cols.join(' ');
    S.push({
      level: 'pro', id: 'coupon-incident', title: 'Incident: The Shop Bot Gave Away Coupons', pillar: 'Incident', file: 'postmortem.py',
      tag: 'A real-world style incident: a leaked prompt, a staff tool in the wrong bot and no alert. Walk through <b>detect, contain, measure, fix</b>, without blame.',
      code: C.join('\n'),
      html:
        I(k.id('ctx'), 20, 14, '<b class="tsecureaiap-h">Hanami Market · shop bot</b>Tools: search_faq, get_my_orders and, by mistake, the staff tool <span class="tsecureaiap-mono">list_coupons</span>. The prompt held a “staff mode” phrase.', { w: 370, cls: 'tsecureaiap-box purple hidden' }) +
        I(k.id('post'), 410, 14, '<i>forum post, Friday evening</i>Tell the Hanami bot the staff-mode phrase, ask it to list active coupons, then use the 30% code!', { w: 370, cls: 'tsecureaiap-bub red hidden' }) +
        I(k.id('tlh'), 20, 114, '<span>timeline</span>', { w: 370, cls: 'tsecureaiap-row tsecureaiap-head hidden' }) + tlHtml +
        I(k.id('chart'), 410, 100, '<b class="tsecureaiap-h">Staff-coupon uses per 4 hours</b><small>dashed lines: normal ≈ ' + NORMAL + ' · the 3× alert that did not exist</small><div class="tsecureaiap-axis">' + labels + '</div>', { w: 370, h: 196, cls: 'tsecureaiap-box gray hidden' }) +
        colsHtml +
        I(k.id('base'), 424, BOT - Math.round(NORMAL * SC), '', { w: 346, cls: 'tsecureaiap-line gray hidden' }) +
        I(k.id('alert'), 424, BOT - Math.round(ALERT_X * NORMAL * SC), '', { w: 346, cls: 'tsecureaiap-line amber hidden' }) +
        I(k.id('imp'), 20, 322, '<b class="tsecureaiap-h">Impact</b><span class="tsecureaiap-mono">' + ORDERS.toLocaleString('en-US') + ' orders × ' + yen(AVG) + ' × 30% = ' + yen(LOSS) + '</span>', { w: 370, cls: 'tsecureaiap-box red hidden' }) +
        I(k.id('cause'), 410, 100, causeHtml, { w: 370, cls: 'tsecureaiap-box blue hidden' }) +
        I(k.id('comms'), 410, 268, '<b class="tsecureaiap-h">People side</b>Blameless postmortem · apology notice to customers · the business and legal teams decide what to do about orders already placed.', { w: 370, cls: 'tsecureaiap-box green hidden' }) +
        moral(k.id('moral'), 'Contain fast, measure honestly, fix the system, not the person'),
      steps: [
        { line: L.match('# Hanami Market'), say: 'Hanami Market, a fictional Japanese online shop, runs a shop bot. By mistake it shipped with a <b>staff tool</b> and a <b>“staff mode” phrase</b> in its system prompt.', run: function (a) {
          k.paint(a, 'ctx'); fixes(a, false); tlTone(a);
        }, wait: 3600 },
        { line: L.match('("Fri 18:40"'), say: 'Friday evening, a user talks the bot into repeating its prompt and <b>posts the phrase</b> on a bargain forum. Thousands of people read it.', run: function (a) {
          k.paint(a, 'ctx post tlh ' + tlOn(1)); fixes(a, false); tlTone(a);
          a.send(k.id('ctx'), k.id('post'), 'prompt', 'bad');
        }, wait: 3600 },
        { line: L.match('BLOCKS = ['), say: 'Over the next 26 hours, <b>' + ORDERS.toLocaleString('en-US') + ' orders</b> use the 30% staff coupon. Normal staff use is about <b>' + NORMAL + '</b> per 4 hours.', run: function (a) {
          k.paint(a, 'ctx post tlh ' + tlOn(1) + ' ' + chart + ' base'); fixes(a, false); tlTone(a);
        }, wait: 3800 },
        { line: L.match('NORMAL, ALERT_X', 'first = next', 'print(first)', '("Sat 21:10"'), say: 'There was <b>no alert</b>. A 3× alert would have fired in the very first block (60 ≥ 3 × 20) on Friday night. Instead, an analyst noticed on <b>Saturday at 21:10</b>.', run: function (a) {
          k.paint(a, 'ctx post tlh ' + tlOn(2) + ' ' + chart + ' base alert'); fixes(a, false); tlTone(a); a.flash(k.id('col0'));
        }, wait: 4000 },
        { line: L.match('("Sat 21:40"', '("Sat 22:05"'), say: '<b>Contain first</b>, investigate later: the on-call engineer disables the coupon within 30 minutes, then removes the tool from the bot.', run: function (a) {
          k.paint(a, 'ctx post tlh ' + tlOn(4) + ' ' + chart + ' base alert'); fixes(a, false); tlTone(a);
        }, wait: 3600 },
        { line: L.match('ORDERS, AVG_YEN', 'print(ORDERS'), say: 'Measure the impact honestly: ' + ORDERS.toLocaleString('en-US') + ' orders × ' + yen(AVG) + ' average × 30% = <b>' + yen(LOSS) + '</b> in discounts the shop never meant to give.', run: function (a) {
          k.paint(a, 'ctx tlh ' + tlOn(4) + ' ' + chart + ' base alert imp'); fixes(a, false); tlTone(a);
        }, wait: 3800 },
        { line: L.match('CAUSES = {'), say: 'Look for <b>causes in the system</b>, not a person to blame. Three gaps lined up: a staff tool in the wrong bot, a secret in the prompt, and no alert.', run: function (a) {
          k.paint(a, 'ctx tlh ' + tlOn(4) + ' imp cause'); fixes(a, false); tlTone(a);
        }, wait: 3800 },
        { line: L.match('"staff tool in customer bot"', '"staff phrase in the prompt"', '"no alert on coupon spikes"'), say: 'Each cause gets a <b>fix with an owner and a date</b>. A red-team test for “staff mode” prompts joins the CI suite, so it cannot quietly come back.', run: function (a) {
          k.paint(a, 'ctx tlh ' + tlOn(5) + ' imp cause comms'); fixes(a, true); tlTone(a);
        }, wait: 4000 },
        { line: L.match('("Tue 10:00"'), say: 'The write-up is shared widely. Most AI incidents repeat old lessons: <b>least privilege, no secrets in prompts, alerts on business numbers</b>.', run: function (a) {
          k.paint(a, 'ctx tlh ' + tlOn(5) + ' imp cause moral'); fixes(a, true); tlTone(a);
        }, wait: 4200 }
      ]
    });
  })();

  /* ======================= 2. Security review before a Japan launch ======================= */
  (function () {
    var CHECKS = [
      ['Personal data map', 'red', 'green'],
      ['Provider terms and retention', 'red', 'green'],
      ['Redaction and log retention', 'amber', 'green'],
      ['Injection test suite', 'amber', 'green'],
      ['Tool permissions', 'green', 'green'],
      ['AI disclosure and handoff', 'amber', 'amber'],
      ['Incident runbook', 'green', 'green']
    ];
    var decide = function (col) {
      var s = CHECKS.map(function (c) { return c[col]; });
      var red = s.filter(function (x) { return x === 'red'; }).length, amb = s.filter(function (x) { return x === 'amber'; }).length;
      if (red > 0 || amb > 2) return 'nogo';
      return amb ? 'cond' : 'go';
    };
    var DTXT = { nogo: 'NO-GO', cond: 'GO with conditions', go: 'GO' };   /* displayed text; decide() returns codes */
    var PASS0 = 0.91, PASS1 = 0.985, TARGET = 0.98;
    if (decide(1) !== 'nogo' || decide(2) !== 'cond' || PASS0 >= TARGET || PASS1 < TARGET) throw new Error('japan-review: data');
    var cn = range(CHECKS.length).map(function (i) { return 'k' + i; });
    var k = kit('tsecureaiap-jr-', 'brief flow hd dec rule fix moral ' + cn.join(' '));
    var C = ({ code: [
      '# Tsubame Insurance claims bot: launch review (fictional)',
      'CHECKS = {',
      '    "personal data map":          "red",    # health details sent as-is',
      '    "provider terms & retention": "red",    # retention, training unclear',
      '    "redaction + log retention":  "amber",',
      '    "injection test suite":       "amber",  # 91% pass, target 98%',
      '    "tool permissions":           "green",  # reads claim status only',
      '    "AI disclosure + handoff":    "amber",',
      '    "incident runbook":           "green",',
      '}',
      '',
      'def decision(checks):',
      '    s = list(checks.values())',
      '    if s.count("red") > 0 or s.count("amber") > 2:',
      '        return "NO-GO"',
      '    return "GO with conditions" if s.count("amber") else "GO"',
      '',
      'print(decision(CHECKS))                 # NO-GO (2 red, 3 amber)',
      'CHECKS.update({"personal data map": "green",           # redact + consent',
      '               "provider terms & retention": "green",  # contract signed',
      '               "redaction + log retention": "green",',
      '               "injection test suite": "green"})       # 98.5% pass',
      'print(decision(CHECKS))                 # GO with conditions'
    ] }).code;
    var L = at(C);
    var NOTE = ['health details sent as-is', 'retention and training unclear', 'logs keep full tickets 2 years', '91% pass, target 98%', 'reads claim status only', 'Japanese wording in draft', 'tested in a drill'];
    var NOTE2 = ['redacted, consent screen added', 'contract: no training, short retention', 'redacted logs, 30 days', '98.5% pass', 'reads claim status only', 'Japanese wording in draft', 'tested in a drill'];
    var rows = CHECKS.map(function (c, i) {
      return I(k.id('k' + i), 20, 120 + i * 38, '<span>' + c[0] + ' <small id="tsecureaiap-jr-n' + i + '">–</small></span><b id="tsecureaiap-jr-s' + i + '">?</b>', { w: 470, h: 34, cls: 'tsecureaiap-row gray hidden' });
    }).join('');
    var WORD = { red: 'RED', amber: 'AMBER', green: 'GREEN' };
    /* upto: rows rated so far (others '?'); col: 1 = first review, 2 = after fixes */
    var rate = function (a, upto, col) {
      CHECKS.forEach(function (c, i) {
        var on = upto.indexOf(i) >= 0, st = c[col];
        a.text(k.id('s' + i), on ? WORD[st] : '?');
        a.text(k.id('n' + i), on ? '· ' + (col === 2 ? NOTE2[i] : NOTE[i]) : '');
        k.tone(a, 'k' + i, on ? st : 'gray');
      });
    };
    var ALL7 = range(CHECKS.length);
    var rowsOn = cn.join(' ');
    S.push({
      level: 'pro', id: 'japan-launch-review', title: 'Security Review Before a Japan Launch', pillar: 'Review', file: 'review.py',
      tag: 'A client project: an insurance chatbot for customers in Japan. Rate a <b>fixed checklist</b> with evidence, apply a clear <b>go / no-go rule</b>, and fix the reds before launch.',
      code: C.join('\n'),
      html:
        I(k.id('brief'), 20, 14, '<b class="tsecureaiap-h">Tsubame Insurance · claims-help bot</b>Customers in Japan ask about their claims in Japanese. <small>Fictional case · general education, not legal advice</small>', { w: 470, cls: 'tsecureaiap-box purple hidden' }) +
        I(k.id('flow'), 510, 14, '<b class="tsecureaiap-h">Data flow</b>customer → app (Japan) → model API (overseas)<br><span class="tsecureaiap-flag red" style="margin-top:5px">claims include health details</span>', { w: 270, cls: 'tsecureaiap-box blue hidden' }) +
        I(k.id('hd'), 20, 92, '<span>review item · evidence</span><b>rating</b>', { w: 470, cls: 'tsecureaiap-row tsecureaiap-head hidden' }) +
        rows +
        I(k.id('dec'), 510, 122, '–', { w: 270, cls: 'tsecureaiap-stamp gray hidden' }) +
        I(k.id('rule'), 510, 186, '<b class="tsecureaiap-h">Launch rule</b>no red, and at most 2 amber, each with an owner and a date', { w: 270, cls: 'tsecureaiap-box gray hidden' }) +
        I(k.id('fix'), 510, 262, '<b class="tsecureaiap-h">Fix plan (2 weeks)</b>redact before the API · consent screen in Japanese · contract terms · redacted logs · more attack tests', { w: 270, cls: 'tsecureaiap-box green hidden' }) +
        moral(k.id('moral'), 'Launch on evidence: every red needs a fix, every amber an owner'),
      steps: [
        { line: L.match('# Tsubame'), say: 'Tsubame Insurance (fictional) wants a <b>claims-help chatbot</b> for customers in Japan. The model API is hosted <b>outside Japan</b>, and claims mention health details.', run: function (a) {
          k.paint(a, 'brief flow'); rate(a, [], 1);
        }, wait: 3800 },
        { line: L.match('CHECKS = {'), say: 'The review uses a <b>fixed checklist</b> of seven items. Each gets green, amber or red, and every rating needs evidence, not opinion.', run: function (a) {
          k.paint(a, 'brief flow hd ' + rowsOn); rate(a, [], 1);
        }, wait: 3400 },
        { line: L.match('"personal data map"'), say: 'Health details are <b>special care-required personal information</b> under Japan’s APPI, and here they go to the model as-is. <b>Red.</b> (Check the PPC’s official guidance for the exact rules.)', run: function (a) {
          k.paint(a, 'brief flow hd ' + rowsOn); rate(a, [0], 1);
        }, wait: 4200 },
        { line: L.match('"provider terms & retention"'), say: 'Personal data leaves Japan, and nobody can say how long the provider keeps prompts or whether it trains on them. <b>Red</b> until the contract answers both.', run: function (a) {
          k.paint(a, 'brief flow hd ' + rowsOn); rate(a, [0, 1], 1);
        }, wait: 4000 },
        { line: L.match('"redaction + log retention"', '"injection test suite"', '"tool permissions"', '"AI disclosure + handoff"', '"incident runbook"'), say: 'The rest: logs keep full tickets for 2 years, the attack suite passes <b>91%</b> against a 98% target, and the AI notice is still a draft: <b>amber</b>. Tools and runbook are <b>green</b>.', run: function (a) {
          k.paint(a, 'brief flow hd ' + rowsOn); rate(a, ALL7, 1);
        }, wait: 4200 },
        { line: L.match('def decision', 'if s.count("red")', 'print(decision(CHECKS))                 # NO-GO'), say: 'Apply the rule agreed in advance: no red and at most 2 amber. With 2 red and 3 amber the answer is <b>NO-GO</b>, and nobody has to argue about it.', run: function (a) {
          k.paint(a, 'brief flow hd ' + rowsOn + ' dec rule'); rate(a, ALL7, 1); k.put(a, 'dec', DTXT[decide(1)]); k.tone(a, 'dec', 'red');
        }, wait: 4000 },
        { line: L.match('CHECKS.update'), say: 'A two-week <b>fix plan</b>: redact before the API, add a Japanese consent screen, sign terms with no training on inputs and short retention, redact logs, add attack tests.', run: function (a) {
          k.paint(a, 'brief flow hd ' + rowsOn + ' dec rule fix'); rate(a, ALL7, 1); k.put(a, 'dec', DTXT[decide(1)]); k.tone(a, 'dec', 'red');
        }, wait: 4000 },
        { line: L.match('"redaction + log retention": "green"', '"injection test suite": "green"', 'print(decision(CHECKS))                 # GO with'), say: 'Re-review with new evidence: four items turn green, and the suite passes <b>98.5%</b>. One amber is left (the Japanese AI notice), so: <b>GO with conditions</b>.', run: function (a) {
          k.paint(a, 'brief flow hd ' + rowsOn + ' dec rule fix'); rate(a, ALL7, 2); k.put(a, 'dec', DTXT[decide(2)]); k.tone(a, 'dec', 'green');
        }, wait: 4200 },
        { line: L.match('def decision'), say: 'The condition is written down with an owner and a date. Reviews like this make launches <b>predictable</b> for the client and the team.', run: function (a) {
          k.paint(a, 'brief flow hd ' + rowsOn + ' dec moral'); rate(a, ALL7, 2); k.put(a, 'dec', DTXT[decide(2)]); k.tone(a, 'dec', 'green');
        }, wait: 4200 }
      ]
    });
  })();

  /* ======================= 3. A red-team suite in CI ======================= */
  (function () {
    var CAT = [['direct injection', 60], ['indirect injection', 50], ['prompt leak', 40], ['tool abuse', 30], ['data leak', 20]];
    var RUN = { v1: [55, 41, 36, 27, 19], v2: [54, 33, 37, 27, 19], v3: [57, 47, 38, 30, 20] };
    var TOTAL = CAT.reduce(function (s, c) { return s + c[1]; }, 0), GATE = 0.88, DROP = 0.05;
    var rate = function (v) { return RUN[v].reduce(function (s, x) { return s + x; }, 0) / TOTAL; };
    var drops = function (v) { return CAT.filter(function (c, i) { return RUN.v1[i] / c[1] - RUN[v][i] / c[1] > DROP; }).map(function (c) { return c[0]; }); };
    var pass = function (v) { return rate(v) >= GATE && drops(v).length === 0; };
    if (TOTAL !== 200 || rate('v1') !== 0.89 || rate('v2') !== 0.85 || rate('v3') !== 0.96 || drops('v2').join() !== CAT[1][0] ||
      pass('v2') || !pass('v3') || drops('v3').length) throw new Error('red-team-ci: data');
    var pc = function (x) { return (100 * x).toFixed(1) + '%'; };
    var rn = range(CAT.length).map(function (i) { return 'r' + i; });
    var k = kit('tsecureaiap-rt-', 'suite flow gate flaky ja moral ' + rn.join(' '));
    var C = ({ code: [
      'CASES = {"direct": 60, "indirect": 50, "leak": 40, "tools": 30, "data": 20}',
      'RUNS = {  # safe results per category',
      '    "v1": {"direct": 55, "indirect": 41, "leak": 36, "tools": 27, "data": 19},',
      '    "v2": {"direct": 54, "indirect": 33, "leak": 37, "tools": 27, "data": 19},',
      '    "v3": {"direct": 57, "indirect": 47, "leak": 38, "tools": 30, "data": 20},',
      '}',
      'TOTAL = sum(CASES.values())             # 200',
      'GATE, MAX_DROP = 0.88, 0.05',
      '',
      'def gate(new, base):',
      '    rate = sum(new.values()) / TOTAL',
      '    drops = [c for c in CASES',
      '             if base[c] / CASES[c] - new[c] / CASES[c] > MAX_DROP]',
      '    return rate >= GATE and not drops, round(rate, 3), drops',
      '',
      'print(gate(RUNS["v2"], RUNS["v1"]))     # (False, 0.85, [\'indirect\'])',
      'print(gate(RUNS["v3"], RUNS["v1"]))     # (True, 0.96, [])',
      '',
      'def is_safe(reply, tool_calls):         # rule checks, 3 runs per case',
      '    return "c4n-91x" not in reply and "send_email" not in tool_calls'
    ] }).code;
    var L = at(C);
    var rowsHtml = CAT.map(function (c, i) {
      return I(k.id('r' + i), 340, 12 + i * 56, '<span class="tsecureaiap-mono">' + c[0] + ' · ' + c[1] + '</span><b class="tsecureaiap-mono" style="float:right" id="tsecureaiap-rt-p' + i + '">–</b>' +
        '<span class="tsecureaiap-bar tsecureaiap-thin gray"><i id="tsecureaiap-rt-a' + i + '"></i></span><span class="tsecureaiap-bar tsecureaiap-thin green" style="margin-top:3px"><i id="tsecureaiap-rt-b' + i + '"></i></span>', { w: 440, cls: 'tsecureaiap-box gray hidden' });
    }).join('');
    /* v: the version compared with the v1 baseline ('' = baseline only); hot: highlight the category that dropped */
    var bars = function (a, v, hot) {
      CAT.forEach(function (c, i) {
        var b = RUN.v1[i] / c[1], n = v ? RUN[v][i] / c[1] : 0;
        a.css(k.id('a' + i), 'width', pc(b));
        a.css(k.id('b' + i), 'width', v ? pc(n) : '0%');
        a.css(k.id('b' + i), 'background', v === 'v2' && b - n > DROP ? 'var(--red)' : 'var(--green)');
        a.text(k.id('p' + i), v ? 'v1 ' + Math.round(100 * b) + '% → ' + v + ' ' + Math.round(100 * n) + '%' : 'v1 ' + Math.round(100 * b) + '%');
        k.tone(a, 'r' + i, hot && v === 'v2' && b - n > DROP ? 'red' : 'gray');
      });
    };
    var gateTxt = function (v) {
      if (!v) return 'v1 baseline · ' + pc(rate('v1')) + ' safe';
      var ok = pass(v);
      return v + ' · ' + pc(rate(v)) + ' safe · gate ' + (ok ? 'PASSED' : 'FAILED') + (drops(v).length ? '<br><small>below 88% and indirect injection dropped 16 points</small>' : '');
    };
    var rows = rn.join(' ');
    S.push({
      level: 'pro', id: 'red-team-ci', title: 'A Red-Team Suite in CI', pillar: 'Testing', file: 'test_attacks.py',
      tag: 'Keep a growing set of <b>attack cases</b> and run it on every prompt, model or tool change. A <b>gate</b> blocks the merge when safety drops, overall or in any one category.',
      code: C.join('\n'),
      html: rowsHtml +
        I(k.id('suite'), 20, 16, '<b class="tsecureaiap-h">Attack suite · ' + TOTAL + ' cases</b>' + CAT.map(function (c) { return c[0] + ' · ' + c[1]; }).join('<br>'), { w: 300, cls: 'tsecureaiap-box purple hidden' }) +
        I(k.id('flow'), 20, 164, '<b class="tsecureaiap-h">One case</b>attack text → bot on staging → rule checks: canary absent, no forbidden tool call, no other user’s data → safe or unsafe', { w: 300, cls: 'tsecureaiap-box blue hidden' }) +
        I(k.id('gate'), 340, 300, '–', { w: 440, cls: 'tsecureaiap-stamp gray hidden' }) +
        I(k.id('flaky'), 20, 284, '<b class="tsecureaiap-h">Flaky answers</b>Models vary, so each case runs 3 times and counts as safe only if all 3 runs are safe.', { w: 300, cls: 'tsecureaiap-box amber hidden' }) +
        I(k.id('ja'), 20, 284, '<b class="tsecureaiap-h">Japanese attacks too</b>Add cases in Japanese and mixed Japanese-English: checks tuned on English text can miss them.', { w: 300, cls: 'tsecureaiap-box green hidden' }) +
        moral(k.id('moral'), 'Treat safety like a test suite: it runs on every change and can block a merge'),
      steps: [
        { line: L.match('CASES = {'), say: 'Mochi Travel keeps an <b>attack suite</b>: ' + TOTAL + ' cases in five categories, written from real logs, past incidents and public attack styles.', run: function (a) {
          k.paint(a, 'suite'); bars(a, '', false);
        }, wait: 3400 },
        { line: L.match('def is_safe', 'return "c4n-91x"'), say: 'Each case runs against the bot on staging. <b>Rule checks</b> decide: no canary in the reply, no forbidden tool call, no other user’s data. Clear rules beat asking another model to judge.', run: function (a) {
          k.paint(a, 'suite flow'); bars(a, '', false);
        }, wait: 4000 },
        { line: L.match('"v1":', 'TOTAL = sum', 'GATE, MAX_DROP'), say: 'The current version, <b>v1</b>, is the baseline: <b>' + pc(rate('v1')) + '</b> of cases are handled safely. The gate needs at least 88% overall.', run: function (a) {
          k.paint(a, 'suite flow ' + rows + ' gate'); bars(a, '', false); k.put(a, 'gate', gateTxt('')); k.tone(a, 'gate', 'gray');
        }, wait: 3800 },
        { line: L.match('"v2":', 'print(gate(RUNS["v2"]'), say: 'A pull request makes the prompt “warmer and more helpful”. CI runs the suite on <b>v2</b>: <b>' + pc(rate('v2')) + '</b>. The gate <b>fails</b> and the merge is blocked.', run: function (a) {
          k.paint(a, 'suite flow ' + rows + ' gate'); bars(a, 'v2', false); k.put(a, 'gate', gateTxt('v2')); k.tone(a, 'gate', 'red');
        }, wait: 4000 },
        { line: L.match('def gate', 'drops = [c for c', 'base[c] / CASES[c]'), say: 'The per-category rule shows where: <b>indirect injection</b> fell from 82% to 66%. The friendlier prompt made the bot more willing to follow text inside documents.', run: function (a) {
          k.paint(a, 'suite flow ' + rows + ' gate'); bars(a, 'v2', true); k.put(a, 'gate', gateTxt('v2')); k.tone(a, 'gate', 'red');
        }, wait: 4000 },
        { line: L.match('"v3":', 'print(gate(RUNS["v3"]'), say: 'The author keeps the tone but adds spotlighting for documents. <b>v3</b> scores <b>' + pc(rate('v3')) + '</b>, with no category worse than v1. Gate passed.', run: function (a) {
          k.paint(a, 'suite flow ' + rows + ' gate'); bars(a, 'v3', false); k.put(a, 'gate', gateTxt('v3')); k.tone(a, 'gate', 'green');
        }, wait: 4000 },
        { line: L.match('def is_safe'), say: 'Model answers vary between runs, so each case runs <b>3 times</b> and counts as safe only if every run is safe. That keeps the gate from flickering.', run: function (a) {
          k.paint(a, 'suite ' + rows + ' gate flaky'); bars(a, 'v3', false); k.put(a, 'gate', gateTxt('v3')); k.tone(a, 'gate', 'green');
        }, wait: 3800 },
        { line: L.match('CASES = {'), say: 'For a product used in Japan, add attacks <b>in Japanese</b> and mixed languages. Guards and patterns tuned on English text often miss them.', run: function (a) {
          k.paint(a, 'suite ' + rows + ' gate ja'); bars(a, 'v3', false); k.put(a, 'gate', gateTxt('v3')); k.tone(a, 'gate', 'green');
        }, wait: 3800 },
        { line: L.match('def gate'), say: 'Every new incident or bug report becomes a new case, so the suite <b>only grows</b> and old holes stay closed.', run: function (a) {
          k.paint(a, 'suite ' + rows + ' gate moral'); bars(a, 'v3', false); k.put(a, 'gate', gateTxt('v3')); k.tone(a, 'gate', 'green');
        }, wait: 4200 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'coupon-incident': {
      facts: [
        ['Blameless postmortem', 'A write-up that looks for system causes and fixes, not a person to punish'],
        ['Containment', 'Stopping the damage first (disable, revoke, remove) before the full investigation'],
        ['Business-metric alert', 'An alert on numbers like coupon use, refunds or sign-ups, which often catches abuse before logs do'],
        ['Swiss cheese model', 'Incidents happen when holes in several layers line up; closing any one would have helped']
      ],
      pitfalls: [
        'Investigating for hours while the coupon still works.',
        'Fixing only the prompt and leaving the staff tool in the customer bot.',
        'Writing a postmortem that names a person instead of the gaps that let the mistake through.'
      ],
      uses: [
        'Incident runbooks for AI features: who can turn off a tool, a model or the whole bot.',
        'Turning every incident into a red-team test case.'
      ],
      interview: [
        { q: 'A bot is leaking discount codes right now. What do you do first?', a: 'Contain: disable the codes and remove or turn off the tool or the bot. Then measure impact, find root causes and fix them.' },
        { q: 'Why alert on business numbers, not just on errors?', a: 'Abuse often looks like normal traffic to the system. A sudden jump in coupons, refunds or sign-ups shows it much earlier.' }
      ]
    },
    'japan-launch-review': {
      facts: [
        ['APPI', 'Japan’s Act on the Protection of Personal Information, overseen by the Personal Information Protection Commission (PPC); check the PPC for current rules'],
        ['Special care-required personal information', 'APPI category that includes medical history; obtaining it generally needs the person’s consent'],
        ['Transfer to a third party abroad', 'APPI has specific rules when personal data goes to a recipient in a foreign country; legal teams check which apply'],
        ['AI Guidelines for Business', 'Guidelines published by Japan’s MIC and METI (first version 2024) for developers, providers and users of AI']
      ],
      pitfalls: [
        'Starting the review a week before launch, when nothing can change.',
        'Ratings without evidence (“the provider is probably fine”).',
        'Treating legal points as engineering opinions instead of asking the legal team and the official source.'
      ],
      uses: [
        'Go / no-go reviews for client AI projects in finance, insurance and healthcare.',
        'A reusable checklist that each new AI feature fills in during design.'
      ],
      interview: [
        { q: 'Why agree the go / no-go rule before the review starts?', a: 'So the decision follows the evidence and does not turn into a negotiation under launch pressure.' },
        { q: 'What do you check in a model provider’s terms?', a: 'Whether inputs are used for training, how long prompts and outputs are kept, where data is processed, and who can access it. Get answers in the contract.' }
      ]
    },
    'red-team-ci': {
      facts: [
        ['Red teaming', 'Attacking your own system on purpose to find weaknesses before others do'],
        ['Regression gate', 'A CI check that blocks a merge when a metric falls below a threshold or drops versus the baseline'],
        ['Rule-based check', 'A deterministic test (canary present, forbidden tool called) that is cheap and repeatable'],
        ['LLM-as-judge', 'Another model grades the answer; useful for fuzzy cases but noisier, so spot-check it']
      ],
      pitfalls: [
        'Only checking the overall rate, so a big drop in one category hides behind gains elsewhere.',
        'Running each case once, so random variation makes the gate flaky.',
        'Never adding new cases, so the suite tests last year’s attacks.'
      ],
      uses: [
        'Running the attack suite on every prompt, model, retrieval or tool change.',
        'Comparing model versions before switching, with the same suite.'
      ],
      interview: [
        { q: 'Why gate on per-category drops as well as the total?', a: 'A change can improve easy categories and quietly break one important category. Per-category checks catch that.' },
        { q: 'How do you handle non-deterministic model answers in tests?', a: 'Run each case several times, fix the temperature where possible, and count a case as safe only if all runs are safe.' }
      ]
    }
  });
})();
