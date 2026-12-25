/* Contracts & IT Law Basics track: Advanced lessons (level 'adv'): liability caps and indemnities,
 * cloud and outsourcing contracts (SLA maths, data, exit), AI and copyright.
 * Uses the stage kit window.TITLAW from core.js. Every class and id starts with titlaw- (CSS: advanced.css).
 * Every step paints its full end state. People, companies and figures are fictional examples.
 * General education, not legal advice: laws change, so check the official source (as of 2026). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var K = window.TITLAW, tone = K.tone, st = K.st, card = K.card, row = K.row, yen = K.yen;
  var S = [];

  /* ======================= 7. Liability Caps and Indemnities ======================= */
  var lb = K.notes('liability-risk', [
    ['t', '# Liability Caps and Indemnities'],
    ['t2', 'Who pays when it goes wrong, and how much'],
    '',
    ['h1', '# The tools'],
    ['cp', '- Cap: a ceiling, often 12 months of fees'],
    ['ex', '- Exclusions: indirect loss, lost profit'],
    ['sc', '- Super-cap: a higher ceiling for data breaches'],
    ['in', '- Indemnity: vendor defends IP claims, outside the cap'],
    ['gn', '- Gross negligence: a cap may not hold'],
    '',
    ['h2', '# Negotiating'],
    ['ng', '- Vendor wants low; client wants high'],
    ['ins', '- Insurance can fill the gap'],
    '',
    ['h3', '# Takeaway'],
    ['tk', '- Model real losses against the clause']
  ]);
  var FEE_M = 1.5, CAPM = 12, SUPER_X = 3;
  var CAP = FEE_M * CAPM, SUPER = CAP * SUPER_X;
  /* incident, loss (¥M), kind: d = direct, b = data breach, i = IP claim, x = lost profit */
  var INC = [['Outage, 2 days', 6, 'd'], ['Data breach', 45, 'b'], ['IP claim', 20, 'i'], ['Lost sales', 10, 'x']];
  var LOSS = INC.reduce(function (s, r) { return s + r[1]; }, 0), MAXV = 60;
  /* recovered per incident under each stage of the clause */
  var rec = function (stage) {
    return INC.map(function (r) {
      var v = r[1];
      if (r[2] === 'x' && stage >= 2) return 0;
      if (r[2] === 'b' && stage >= 3) return Math.min(v, SUPER);
      if (r[2] === 'i' && stage >= 4) return v;
      return stage >= 1 ? Math.min(v, CAP) : 0;
    });
  };
  var sum = function (a) { return a.reduce(function (s, v) { return s + v; }, 0); };
  if (CAP !== 18 || SUPER !== 54 || LOSS !== 81 || sum(rec(1)) !== 52 || sum(rec(2)) !== 42 || sum(rec(3)) !== 69 || sum(rec(4)) !== 71) throw new Error('liability-risk: data');
  var lbBars = INC.map(function (r, k) {
    return '<div class="titlaw-bar"><span>' + r[0] + '</span><div class="titlaw-trk"><i class="titlaw-loss" style="width:' + Math.round(r[1] / MAXV * 100) + '%"></i>' +
      '<i class="green" id="titlaw-lb-r' + k + '"></i><em id="titlaw-lb-l' + k + '" style="opacity:0"></em></div><b id="titlaw-lb-v' + k + '">' + yen(r[1]) + '</b></div>';
  }).join('');
  var lbAll = 'titlaw-lb-ch titlaw-lb-cl titlaw-lb-neg titlaw-lb-moral';
  var lbPaint = K.painter(lbAll);
  /* stage: 0 none, 1 cap, 2 + exclusions, 3 + super-cap, 4 + indemnity */
  var lbShow = function (a, stage) {
    var r = rec(stage);
    INC.forEach(function (row0, k) {
      a.css('titlaw-lb-r' + k, 'width', Math.round(r[k] / MAXV * 100) + '%');
      var capAt = row0[2] === 'b' && stage >= 3 ? SUPER : CAP;
      var noCap = stage < 1 || (row0[2] === 'i' && stage >= 4) || (row0[2] === 'x' && stage >= 2);
      a.css('titlaw-lb-l' + k, 'left', Math.round(capAt / MAXV * 100) + '%'); a.css('titlaw-lb-l' + k, 'opacity', noCap ? '0' : '1');
      a.text('titlaw-lb-v' + k, stage ? yen(r[k]) : yen(row0[1]));
    });
    a.text('titlaw-lb-tot', stage ? yen(sum(r)) + ' / ' + yen(LOSS) : yen(LOSS));
  };
  var lbRows = function (a, upto, hi) {
    for (var k = 0; k < 5; k++) st(a, 'titlaw-lb-c' + k, k === hi ? 'on' : k < upto ? 'ok' : 'dim');
  };
  var lbNeg = function (a, n) {
    a.css('titlaw-lb-n0 titlaw-lb-n1', 'opacity', n >= 1 ? '1' : '0'); a.css('titlaw-lb-n2', 'opacity', n >= 2 ? '1' : '0');
    st(a, 'titlaw-lb-n3', n >= 2 ? 'ok' : 'dim');
  };
  S.push({
    level: 'adv', id: 'liability-risk', title: 'Liability Caps and Indemnities', pillar: 'Risk', file: 'liability-risk.md',
    tag: 'Caps, exclusions, super-caps and indemnities decide <b>who carries which loss</b>. Test them against real incidents.',
    code: lb.code,
    html:
      card('titlaw-lb-ch', 20, 14, 440, 'Four incidents: loss and what the client recovers',
        lbBars + '<div class="titlaw-row" style="margin-top:10px"><span>Recovered / total loss</span><b id="titlaw-lb-tot">' + yen(LOSS) + '</b></div>' +
        '<div class="titlaw-cap">pale = loss · green = recovered · dashed = cap</div>', 'gray') +
      card('titlaw-lb-cl', 480, 14, 300, 'The liability clause',
        row('titlaw-lb-c0', 'Cap: 12 months of fees', '¥18.0M') +
        row('titlaw-lb-c1', 'Excluded: indirect loss, lost profit') +
        row('titlaw-lb-c2', 'Data breach super-cap: 3 ×', '¥54.0M') +
        row('titlaw-lb-c3', 'IP claims: indemnity, no cap') +
        row('titlaw-lb-c4', 'Gross negligence: cap may not hold'), 'blue') +
      card('titlaw-lb-neg', 20, 250, 760, 'The negotiation',
        '<div class="titlaw-neg"><div class="titlaw-neg-trk"></div>' +
        '<span class="titlaw-neg-m red" id="titlaw-lb-n0" style="left:6%"><b>Vendor: 3 months</b></span>' +
        '<span class="titlaw-neg-m amber" id="titlaw-lb-n1" style="left:92%"><b>Client: no cap</b></span>' +
        '<span class="titlaw-neg-m green" id="titlaw-lb-n2" style="left:42%"><b>Deal: 12 months + super-cap</b></span></div>' +
        row('titlaw-lb-n3', 'Gap above the cap → covered by cyber insurance'), 'gray') +
      K.moral('titlaw-lb-moral', 'Run your worst incidents through the clause before you sign'),
    steps: [
      { line: lb.at('t', 't2'), say: 'Sora Bakery pays Kumo <b>¥1.5M a month</b>. Here are four things that could go wrong, with their losses.', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch'); lbShow(a, 0); lbRows(a, 0, -1); lbNeg(a, 0);
      }, wait: 3400 },
      { line: lb.at('h1', 'cp'), say: 'A <b>cap</b> of 12 months of fees (¥18.0M) is the most Kumo pays per claim here. The breach and the IP claim are cut down.', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch titlaw-lb-cl'); lbShow(a, 1); lbRows(a, 0, 0); lbNeg(a, 0);
      }, wait: 4000 },
      { line: lb.at('ex'), say: '<b>Exclusions</b> remove indirect loss and lost profit. The lost sales now recover nothing.', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch titlaw-lb-cl'); lbShow(a, 2); lbRows(a, 1, 1); lbNeg(a, 0);
      }, wait: 3600 },
      { line: lb.at('sc'), say: 'A <b>super-cap</b> (3 × the cap, ¥54.0M) for data breaches lifts the ceiling where the biggest risk is. The ¥45.0M breach is now covered.', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch titlaw-lb-cl'); lbShow(a, 3); lbRows(a, 2, 2); lbNeg(a, 0);
      }, wait: 4000 },
      { line: lb.at('in'), say: 'An <b>indemnity</b>: if a third party claims Kumo’s code infringes its IP, Kumo defends and pays, outside the cap.', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch titlaw-lb-cl'); lbShow(a, 4); lbRows(a, 3, 3); lbNeg(a, 0);
      }, wait: 3800 },
      { line: lb.at('gn'), say: 'Caps have limits: in Japan, courts have refused to apply a cap when the vendor was <b>grossly negligent</b>. Wilful misconduct is usually carved out too.', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch titlaw-lb-cl'); lbShow(a, 4); lbRows(a, 4, 4); st(a, 'titlaw-lb-c4', 'warn'); lbNeg(a, 0);
      }, wait: 4000 },
      { line: lb.at('h2', 'ng'), say: 'In negotiation the <b>vendor</b> pushes for a low cap (3 months), the <b>client</b> for none at all.', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch titlaw-lb-cl titlaw-lb-neg'); lbShow(a, 4); lbRows(a, 5, -1); lbNeg(a, 1);
      }, wait: 3600 },
      { line: lb.at('ins'), say: 'They land on <b>12 months plus a super-cap</b>; the client covers the rest with cyber insurance. Each side carries risk it can manage.', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch titlaw-lb-cl titlaw-lb-neg'); lbShow(a, 4); lbRows(a, 5, -1); lbNeg(a, 2);
      }, wait: 3800 },
      { line: lb.at('h3', 'tk'), say: 'Do not argue about clauses in the abstract: run your <b>worst incidents</b> through them and look at what is left.', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch titlaw-lb-cl titlaw-lb-moral'); lbShow(a, 4); lbRows(a, 5, -1); lbNeg(a, 2);
      }, wait: 3400 }
    ]
  });

  /* ======================= 8. Cloud and Outsourcing Contracts ======================= */
  var cs = K.notes('cloud-sla', [
    ['t', '# Cloud and Outsourcing Contracts'],
    ['t2', 'You rent a service, so the contract is your control'],
    '',
    ['h1', '# Service levels'],
    ['sl', '- SLA: a measurable promise, e.g. 99.9% a month'],
    ['bd', '- 99.9% of 30 days = 43.2 minutes down allowed'],
    ['ex', '- Announced maintenance usually does not count'],
    ['cr', '- Miss it: service credits, often the only remedy'],
    '',
    ['h2', '# Data'],
    ['dl', '- Where it is stored; which subcontractors see it'],
    ['au', '- Audit rights and security reports'],
    '',
    ['h3', '# Exit'],
    ['xt', '- Data back in a usable format, then deleted'],
    '',
    ['h4', '# Takeaway'],
    ['tk', '- Plan for outages and for leaving, on day one']
  ]);
  var DAYS = 30, MIN = DAYS * 24 * 60, SLA = 99.9;
  var ALLOW = Math.round(MIN * (100 - SLA) / 100 * 10) / 10;
  var OUT = 190, MAINT = 60, DOWN = OUT - MAINT;
  var UP = Math.round((MIN - DOWN) / MIN * 10000) / 100;
  var TIERS = [[99.9, 0], [99.0, 10], [95.0, 25], [0, 100]];
  var tierOf = function (u) { for (var k = 0; k < TIERS.length; k++) if (u >= TIERS[k][0]) return k; return TIERS.length - 1; };
  var TIER = tierOf(UP), FEE = 800000, CREDIT = FEE * TIERS[TIER][1] / 100;
  if (MIN !== 43200 || ALLOW !== 43.2 || DOWN !== 130 || UP !== 99.7 || TIER !== 1 || CREDIT !== 80000) throw new Error('cloud-sla: data');
  var MAXD = 200;
  var csAll = 'titlaw-cs-calc titlaw-cs-tier titlaw-cs-ex titlaw-cs-data titlaw-cs-moral';
  var csPaint = K.painter(csAll);
  var csRows = function (a, n) { for (var k = 0; k < 4; k++) a.css('titlaw-cs-k' + k, 'display', k < n ? '' : 'none'); };
  var csBars = function (a, allow, down) {
    a.css('titlaw-cs-b0', 'width', allow ? Math.round(ALLOW / MAXD * 100) + '%' : '0%');
    a.css('titlaw-cs-b1', 'width', down === 2 ? Math.round(DOWN / MAXD * 100) + '%' : down === 1 ? Math.round(OUT / MAXD * 100) + '%' : '0%');
    a.text('titlaw-cs-b1-v', down === 1 ? OUT + ' min' : DOWN + ' min');
    a.css('titlaw-cs-b1-l', 'left', Math.round(ALLOW / MAXD * 100) + '%'); a.css('titlaw-cs-b1-l', 'opacity', allow && down ? '1' : '0');
  };
  var csTier = function (a, on) { TIERS.forEach(function (t, k) { st(a, 'titlaw-cs-t' + k, on ? (k === TIER ? 'bad' : 'dim') : ''); }); a.css('titlaw-cs-cr', 'display', on ? '' : 'none'); };
  var csData = function (a, n) { for (var k = 0; k < 4; k++) st(a, 'titlaw-cs-d' + k, k < n ? 'ok' : 'dim'); };
  S.push({
    level: 'adv', id: 'cloud-sla', title: 'Cloud and Outsourcing Contracts', pillar: 'Cloud', file: 'cloud-sla.md',
    tag: 'With cloud and outsourcing you rent control. The contract sets the <b>service level</b>, the data rules and the <b>exit</b>.',
    code: cs.code,
    html:
      card('titlaw-cs-calc', 20, 14, 400, 'Kumo’s hosting: the SLA in minutes',
        row('titlaw-cs-k0', 'One month of 30 days', '43,200 min') +
        row('titlaw-cs-k1', 'Promise: 99.9% uptime → allowed', '43.2 min') +
        row('titlaw-cs-k2', 'Outage 190 min, of which 60 announced maintenance', '130 min') +
        row('titlaw-cs-k3', 'Uptime this month', '99.70%') +
        K.bar('titlaw-cs-b0', 'allowed', '43.2 min') + K.bar('titlaw-cs-b1', 'counted', '130 min'), 'blue') +
      card('titlaw-cs-tier', 440, 14, 340, 'Service credit table',
        row('titlaw-cs-t0', '99.9% or more', 'none') + row('titlaw-cs-t1', '99.0% to under 99.9%', '10%') +
        row('titlaw-cs-t2', '95.0% to under 99.0%', '25%') + row('titlaw-cs-t3', 'under 95.0%', '100%') +
        '<div class="titlaw-row ok" id="titlaw-cs-cr"><span>Credit: 10% of ¥800,000</span><b>¥80,000</b></div>', 'gray') +
      I('titlaw-cs-ex', 440, 220, '<span class="chip amber">credits = sole remedy?</span> <span class="chip amber">credit only if claimed in time</span>', { w: 340, cls: 'titlaw-chips hidden' }) +
      card('titlaw-cs-data', 20, 250, 760, 'Data and exit clauses',
        '<div class="titlaw-grid2">' + row('titlaw-cs-d0', 'Data stored in: Japan region') + row('titlaw-cs-d1', 'Subcontractors: listed, notice of changes') +
        row('titlaw-cs-d2', 'Audit: yearly security report') + row('titlaw-cs-d3', 'Exit: data in CSV within 30 days, then deleted') + '</div>', 'purple') +
      K.moral('titlaw-cs-moral', 'Agree how you measure failure and how you leave, before you need either'),
    steps: [
      { line: cs.at('t', 't2'), say: 'Kumo runs on a hosting provider. It no longer controls the servers, so <b>the contract is its control</b>.', run: function (a) {
        csPaint(a, 'titlaw-cs-calc'); csRows(a, 1); csBars(a, 0, 0);
      }, wait: 3200 },
      { line: cs.at('h1', 'sl', 'bd'), say: 'The <b>SLA</b> promises 99.9% uptime. In a 30-day month (43,200 minutes) that allows only <b>43.2 minutes</b> of downtime.', run: function (a) {
        csPaint(a, 'titlaw-cs-calc'); csRows(a, 2); csBars(a, 1, 0);
      }, wait: 4000 },
      { line: cs.at('ex'), say: 'The service was down 190 minutes, but 60 were <b>announced maintenance</b>, which the SLA excludes. 130 minutes count.', run: function (a) {
        csPaint(a, 'titlaw-cs-calc'); csRows(a, 3); csBars(a, 1, 1); a.later(700, function () { csBars(a, 1, 2); });
      }, wait: 4000 },
      { line: cs.at('bd'), say: '130 counted minutes give an uptime of <b>99.70%</b>: well under the 99.9% promise.', run: function (a) {
        csPaint(a, 'titlaw-cs-calc'); csRows(a, 4); csBars(a, 1, 2);
      }, wait: 3400 },
      { line: cs.at('cr'), say: 'The credit table puts 99.70% in the 10% tier: <b>¥80,000</b> off an ¥800,000 monthly fee.', run: function (a) {
        csPaint(a, 'titlaw-cs-calc titlaw-cs-tier'); csRows(a, 4); csBars(a, 1, 2); csTier(a, true);
      }, wait: 3800 },
      { line: cs.at('cr'), say: 'Read the fine print: credits are often the <b>only remedy</b>, and only if you claim them in time. They rarely match the real business loss.', run: function (a) {
        csPaint(a, 'titlaw-cs-calc titlaw-cs-tier titlaw-cs-ex'); csRows(a, 4); csBars(a, 1, 2); csTier(a, true);
      }, wait: 4000 },
      { line: cs.at('h2', 'dl'), say: 'Data clauses: <b>where</b> the data is stored and which subcontractors can see it. This also feeds the APPI cross-border rules.', run: function (a) {
        csPaint(a, 'titlaw-cs-calc titlaw-cs-tier titlaw-cs-data'); csRows(a, 4); csBars(a, 1, 2); csTier(a, true); csData(a, 2);
      }, wait: 3800 },
      { line: cs.at('au'), say: '<b>Audit rights</b>: since you cannot inspect a cloud yourself, ask for regular security reports instead.', run: function (a) {
        csPaint(a, 'titlaw-cs-calc titlaw-cs-tier titlaw-cs-data'); csRows(a, 4); csBars(a, 1, 2); csTier(a, true); csData(a, 3);
      }, wait: 3600 },
      { line: cs.at('h3', 'xt'), say: 'The <b>exit</b> clause: your data back in a usable format within a set time, then deleted. Without it, leaving is hard.', run: function (a) {
        csPaint(a, 'titlaw-cs-calc titlaw-cs-tier titlaw-cs-data'); csRows(a, 4); csBars(a, 1, 2); csTier(a, true); csData(a, 4);
      }, wait: 3800 },
      { line: cs.at('h4', 'tk'), say: 'Agree how failure is <b>measured</b> and how you <b>leave</b>, before you need either.', run: function (a) {
        csPaint(a, 'titlaw-cs-calc titlaw-cs-tier titlaw-cs-data titlaw-cs-moral'); csRows(a, 4); csBars(a, 1, 2); csTier(a, true); csData(a, 4);
      }, wait: 3400 }
    ]
  });

  /* ======================= 9. AI, Data and Copyright ======================= */
  var ai = K.notes('ai-law', [
    ['t', '# AI, Data and Copyright'],
    ['t2', 'Two questions: training, and output'],
    '',
    ['h1', '# Training (Japan)'],
    ['tr', '- Copyright Act Art. 30-4: analysis use allowed'],
    ['lm', '- Not if the aim is to enjoy or copy the expression'],
    '',
    ['h2', '# Output'],
    ['op', '- Infringes if similar AND based on the work'],
    ['ow', '- Output with no human creativity may lack copyright'],
    '',
    ['h3', '# Contracts'],
    ['cd', '- May the vendor train on our data?'],
    ['pi', '- Personal data in prompts: APPI applies'],
    '',
    ['h4', '# Abroad'],
    ['eu', '- EU AI Act: duties by risk level'],
    '',
    ['h5', '# Takeaway'],
    ['tk', '- Check data in, output out, and the contract']
  ]);
  var PIPE = [['Training data', 'gray'], ['Training', 'gray'], ['Model', 'gray'], ['Prompt', 'gray'], ['Output', 'gray']];
  var PX = [20, 176, 332, 488, 644], PW = 136;
  if (PIPE.length !== PX.length || PX[4] + PW > 790) throw new Error('ai-law: layout');
  var aiHtml = svg(PX.slice(0, 4).map(function (x, k) { return wire('titlaw-ai-w' + k, 'M ' + (x + PW) + ' 46 L ' + (PX[k + 1] - 2) + ' 46', {}); }).join(''));
  PIPE.forEach(function (p, k) { aiHtml += I('titlaw-ai-p' + k, PX[k], 22, '<b>' + p[0] + '</b>', { w: PW, cls: 'card titlaw-node gray hidden' }); });
  aiHtml +=
    I('titlaw-ai-rule', 20, 96, '', { w: 470, cls: 'card gray hidden' }) +
    card('titlaw-ai-chk', 510, 96, 270, 'Contract checklist',
      row('titlaw-ai-k0', 'Vendor trains on our data?', 'opt-in') + row('titlaw-ai-k1', 'Who owns the output?', 'us') +
      row('titlaw-ai-k2', 'IP claims on output?', 'indemnity') + row('titlaw-ai-k3', 'Personal data in prompts?', 'rules'), 'blue') +
    card('titlaw-ai-eu', 20, 96, 470, 'EU AI Act: duties grow with risk',
      row('titlaw-ai-e0', 'Unacceptable: banned, e.g. social scoring') + row('titlaw-ai-e1', 'High risk: strict duties, e.g. hiring tools') +
      row('titlaw-ai-e2', 'Limited: be transparent, e.g. chatbots') + row('titlaw-ai-e3', 'Minimal: no new duties, e.g. spam filters'), 'purple') +
    K.moral('titlaw-ai-moral', 'Check the data going in, the output coming out, and the contract around both');
  var aiAll = 'titlaw-ai-p0 titlaw-ai-p1 titlaw-ai-p2 titlaw-ai-p3 titlaw-ai-p4 titlaw-ai-rule titlaw-ai-chk titlaw-ai-eu titlaw-ai-moral';
  var aiPaint = K.painter(aiAll);
  var aiPipe = function (a, tones) {
    PIPE.forEach(function (p, k) { tone(a, 'titlaw-ai-p' + k, tones[k] || 'gray'); });
    for (var k = 0; k < 4; k++) a.draw('titlaw-ai-w' + k);
  };
  var aiRule = function (a, head, big, small, t) {
    a.set('titlaw-ai-rule', '<div class="hd">' + head + '</div><div class="titlaw-big">' + big + '</div><div class="titlaw-sm">' + small + '</div>'); tone(a, 'titlaw-ai-rule', t);
  };
  var aiChk = function (a, s) { for (var k = 0; k < 4; k++) st(a, 'titlaw-ai-k' + k, s[k] || 'dim'); };
  var P5 = 'titlaw-ai-p0 titlaw-ai-p1 titlaw-ai-p2 titlaw-ai-p3 titlaw-ai-p4';
  S.push({
    level: 'adv', id: 'ai-law', title: 'AI, Data and Copyright', pillar: 'AI', file: 'ai-law.md',
    tag: 'For AI, ask two legal questions: may we <b>train</b> on this data, and does the <b>output</b> infringe? Then put the answers in the contract.',
    code: ai.code,
    html: aiHtml,
    steps: [
      { line: ai.at('t', 't2'), say: 'Kumo adds an AI feature that writes menu descriptions. The law asks about two places: the <b>training</b> and the <b>output</b>.', run: function (a) {
        aiPaint(a, P5); aiPipe(a, []);
      }, wait: 3400 },
      { line: ai.at('h1', 'tr'), say: 'In Japan, Copyright Act <b>Article 30-4</b> allows using works for data analysis, including AI training, without permission in many cases.', run: function (a) {
        aiPaint(a, P5 + ' titlaw-ai-rule'); aiPipe(a, ['green', 'green']);
        aiRule(a, 'Training in Japan', 'Analysis use: allowed', 'Using works to train a model is not “enjoying” them, so permission is often not needed.', 'green');
      }, wait: 4000 },
      { line: ai.at('lm'), say: 'There are limits: not when the aim is to <b>enjoy or reproduce</b> the works, or when it unreasonably harms the rights holder, e.g. copying a paid dataset.', run: function (a) {
        aiPaint(a, P5 + ' titlaw-ai-rule'); aiPipe(a, ['amber', 'amber']);
        aiRule(a, 'The limits', 'Not to copy the expression', 'Training aimed at reproducing a creator’s works, or using data sold for analysis, falls outside.', 'amber');
      }, wait: 4200 },
      { line: ai.at('h2', 'op'), say: 'For the <b>output</b>, the normal test applies: it infringes if it is similar to a work <b>and</b> based on it (依拠性).', run: function (a) {
        aiPaint(a, P5 + ' titlaw-ai-rule'); aiPipe(a, ['', '', '', '', 'red']);
        aiRule(a, 'The output', 'Similar + based on it', 'The same test as for a human copy. Filters and reviews lower the risk.', 'red');
      }, wait: 4000 },
      { line: ai.at('ow'), say: 'Text made by AI with <b>no human creative input</b> may not be protected by copyright at all, so the contract should say who may use it.', run: function (a) {
        aiPaint(a, P5 + ' titlaw-ai-rule'); aiPipe(a, ['', '', '', 'blue', 'amber']);
        aiRule(a, 'Who owns it?', 'Maybe nobody', 'Human choices and edits can make it a work. Agree the rights in the contract.', 'amber');
      }, wait: 4000 },
      { line: ai.at('h3', 'cd'), say: 'Buying an AI service? Ask if the vendor may <b>train on your data</b>. Here: only with Kumo’s opt-in.', run: function (a) {
        aiPaint(a, P5 + ' titlaw-ai-rule titlaw-ai-chk'); aiPipe(a, ['blue', 'blue', 'blue', 'blue', 'blue']); aiChk(a, ['on', 'ok', 'ok']);
        aiRule(a, 'In the contract', 'Data in, rights out', 'Training on customer data, output rights, and an indemnity for IP claims.', 'blue');
      }, wait: 3800 },
      { line: ai.at('pi'), say: 'Prompts can contain <b>personal data</b>. The APPI still applies: stay inside the purpose, and check what the vendor keeps.', run: function (a) {
        aiPaint(a, P5 + ' titlaw-ai-rule titlaw-ai-chk'); aiPipe(a, ['', '', '', 'purple']); aiChk(a, ['ok', 'ok', 'ok', 'on']);
        aiRule(a, 'Personal data', 'APPI still applies', 'Japan’s regulator has warned about entering personal data into AI services.', 'purple');
      }, wait: 3800 },
      { line: ai.at('h4', 'eu'), say: 'Selling into the EU? The <b>EU AI Act</b> sets duties by risk level, applying in phases from 2025. Check the current timeline.', run: function (a) {
        aiPaint(a, P5 + ' titlaw-ai-chk titlaw-ai-eu'); aiPipe(a, []); aiChk(a, ['ok', 'ok', 'ok', 'ok']);
        st(a, 'titlaw-ai-e0', 'bad'); st(a, 'titlaw-ai-e1', 'warn'); st(a, 'titlaw-ai-e2', 'on'); st(a, 'titlaw-ai-e3', 'ok');
      }, wait: 4000 },
      { line: ai.at('h5', 'tk'), say: 'Check the <b>data going in</b>, the <b>output coming out</b>, and the contract around both.', run: function (a) {
        aiPaint(a, P5 + ' titlaw-ai-chk titlaw-ai-moral'); aiPipe(a, ['green', 'green', 'green', 'green', 'green']); aiChk(a, ['ok', 'ok', 'ok', 'ok']);
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'liability-risk': {
      facts: [['Limitation of liability', 'A ceiling on damages, often a multiple of fees'], ['Super-cap', 'A higher ceiling for named risks such as data breaches'],
        ['Indemnity', 'A promise to defend and pay third-party claims, often for IP'], ['Indirect loss', 'Losses such as lost profit, often excluded'],
        ['Gross negligence (重過失)', 'Very serious carelessness; Japanese courts may not apply a cap']],
      pitfalls: ['A cap “per year” that is used up by the first incident.', 'Excluding “loss of data” when data is the whole service.',
        'Agreeing an indemnity with no duty to notify quickly and no control of the defence.'],
      uses: ['Contract negotiation playbooks with fallback positions.', 'Matching caps with cyber insurance limits.'],
      interview: [{ q: 'How would you set a liability cap for a SaaS deal?', a: 'Start from the fees (often 12 months), then list the worst realistic incidents. Add a super-cap for data breaches, keep IP indemnity outside the cap, and check insurance covers the gap.' }]
    },
    'cloud-sla': {
      facts: [['SLA', 'Service level agreement: a measurable promise, e.g. uptime'], ['Service credit', 'A discount when the SLA is missed'],
        ['99.9% a month', 'About 43 minutes of downtime in 30 days'], ['Sub-processor', 'A subcontractor that handles your data'],
        ['Exit plan', 'How data and service move out at the end']],
      pitfalls: ['Assuming credits cover real losses.', 'Missing the deadline to claim a credit.',
        'No exit clause, so data comes back late or in a closed format.'],
      uses: ['Choosing a cloud provider and comparing SLA tables.', 'Outsourcing contracts for operations (保守・運用).'],
      interview: [{ q: 'What do you check in a cloud contract besides price?', a: 'The SLA and how downtime is measured, the credit rules, where data is stored and who can see it, audit or security reports, and the exit: data return and deletion.' }]
    },
    'ai-law': {
      facts: [['Art. 30-4 (Japan)', 'Allows use of works for information analysis, with limits'], ['Reliance (依拠性)', 'The output was based on the earlier work'],
        ['EU AI Act', 'EU law with duties by risk level, in force since 2024'], ['Japan AI Promotion Act', 'A 2025 law setting basic AI policy; detailed rules sit in guidelines'],
        ['Opt-in training', 'The vendor may train on customer data only with permission']],
      pitfalls: ['Assuming Art. 30-4 makes any output safe.', 'Letting staff paste customer data into a public AI tool.',
        'Buying an AI service without checking how it uses your inputs.'],
      uses: ['AI clauses in SaaS contracts.', 'Internal rules for staff use of generative AI.'],
      interview: [{ q: 'Can we train a model on public web text in Japan?', a: 'Often yes, under Article 30-4, as long as the aim is analysis and not enjoying or copying the works, and rights holders are not unreasonably harmed. Output can still infringe if it is similar and based on a work.' }]
    }
  });
})();
