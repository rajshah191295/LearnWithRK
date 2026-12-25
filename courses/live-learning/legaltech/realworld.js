/* Legal & LegalTech track: Real-world lessons (level 'pro'): a CLM rollout at a Japanese manufacturer,
 * the Japan LegalTech market seen by a vendor, and an incident where AI review missed a liability clause.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each note line has a fixed key and steps find
 * their lines by key (at() throws if a key is missing), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or a jump
 * lands on the same picture as playback. Every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. Every class and id starts with lgt4- (CSS: realworld.css); shared track classes
 * lgt1-node / lgt1-li / lgt1-side come from core.css, and lgt2-tile / lgt2-brow from intermediate.css.
 * People, companies and figures are fictional examples; prices are example prices. Japan facts are
 * structural, as of 2026. General education, not legal advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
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
          if (hit < 0) throw new Error('legaltech pro ' + name + ': note key not found: ' + arguments[k]);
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
  var card = function (a, id, title, rows, t) { a.text(id, hd(title) + rows.join('')); tone(a, id, t); };
  var tile = function (a, id, label, val, t) { a.text(id, '<small>' + label + '</small><b>' + val + '</b>'); tone(a, id, t); };
  var brow = function (label, w, val, t) {
    return '<div class="lgt2-brow ' + t + '"><span>' + label + '</span><i style="width:' + w + 'px"></i><b>' + val + '</b></div>';
  };

  var S = [];

  /* ======================= 1. Client case: CLM rollout ======================= */
  var cr = notes('clm-rollout-case', [
    ['h1', '# Client: Sakura Seiki (fictional manufacturer)'],
    ['l1', '- 2,000 staff · legal team (法務部) of 8'],
    ['l2', '- Pain: “Where is that contract?”'],
    ['', ''],
    ['h2', '# Measure first'],
    ['l3', '- Baseline: volume, paper share, cycle time'],
    ['l4', '- Stakeholders beyond legal'],
    ['', ''],
    ['h3', '# Plan in phases'],
    ['l5', '- Discover → pilot NDAs → scale → migrate'],
    ['l6', '- Change: make the new way the easy way'],
    ['l7', '- Legacy contracts: AI extraction + sample QA'],
    ['l8', '- Counterparties: keep a paper route'],
    ['', ''],
    ['h4', '# Results after 12 months'],
    ['l9', '- Faster, findable, less stamp duty'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['l10', '- Measure first, start small, fix the process']
  ]);
  var CR = { contracts: 2400, paperB: 85, paperA: 30, ctB: 21, ctA: 8, findB: 65, findA: 98, taxable: 900, duty: 4000 };
  var CR_DUTY_B = CR.taxable * CR.duty;
  var CR_DUTY_SAVED = Math.round(CR.taxable * (CR.paperB - CR.paperA) / CR.paperB) * CR.duty;
  var CR_PH = [['Discover', 4, 'gray'], ['Pilot: NDAs', 8, 'blue'], ['Scale: sales + purchasing', 12, 'purple'], ['Migrate + integrate', 10, 'amber']];
  var CR_WK = sum(CR_PH.map(function (p) { return p[1]; }));
  var CR_LEG = 8000, CR_QA = 800, CR_ERR = 24, CR_ERRPCT = Math.round(100 * CR_ERR / CR_QA);
  var CR_NDA_SELF = 60;
  if (CR_DUTY_B !== 3600000 || CR_DUTY_SAVED !== 2328000 || CR_WK !== 34 || CR_ERRPCT !== 3 || CR_QA * 10 !== CR_LEG) throw new Error('clm-rollout-case: data');
  var CR_T = ids('lgt4-a-t', 4), CR_P = ids('lgt4-a-p', 4);
  var CR_ALL = CR_T.concat(CR_P, ['lgt4-a-brief', 'lgt4-a-card', 'lgt4-a-ax', 'lgt4-a-side', 'lgt4-a-moral']);
  var crTiles = function (a, after) {
    tile(a, 'lgt4-a-t0', 'Contracts a year', num(CR.contracts), 'blue');
    tile(a, 'lgt4-a-t1', 'On paper', (after ? CR.paperA : CR.paperB) + '%', after ? 'green' : 'red');
    tile(a, 'lgt4-a-t2', 'Median cycle time', f('{0} days', after ? CR.ctA : CR.ctB), after ? 'green' : 'red');
    tile(a, 'lgt4-a-t3', 'Found within a day', (after ? CR.findA : CR.findB) + '%', after ? 'green' : 'amber');
  };
  /* phase bars: label column 170 px, then 34 weeks -> 306 px */
  var CR_PX = 9, CR_X0 = 180;
  var crOff = (function () { var o = [], s = 0; CR_PH.forEach(function (p) { o.push(s); s += p[1]; }); return o; })();
  var crPh = function (a, on) { mark(a, CR_P, on < 0 ? [] : ['lgt4-a-p' + on], 'lgt4-on'); };
  S.push({
    level: 'pro', id: 'clm-rollout-case', title: 'Client Case: A CLM Rollout at a Manufacturer', pillar: 'Client project', file: 'case-sakura.md',
    tag: 'A Japanese manufacturer moves <b>2,400 contracts a year</b> from paper and email to CLM, in phases, with numbers before and after.',
    code: cr.code,
    html: CR_T.map(function (t, k) { return I(t, 20 + k * 126, 20, '', { w: 116, h: 78, cls: 'lgt2-tile gray hidden' }); }).join('') +
      I('lgt4-a-brief', 20, 20, hd('Sakura Seiki · project brief') +
        fld('Business', 'precision parts maker, 2,000 staff') + fld('Legal team', '8 people, 2 of them 弁護士') +
        fld('Today', 'Word + email, printed, sealed, posted') + fld('Ask', '“Make contracts fast and findable”'), { w: 500, cls: 'card blue hidden' }) +
      CR_PH.map(function (p, k) {
        return I('lgt4-a-p' + k, 20, 128 + k * 40, '<span><b>' + p[0] + '</b><small>' + f('{0} weeks', p[1]) + '</small></span><i style="left:' + (CR_X0 + crOff[k] * CR_PX) + 'px;width:' + (p[1] * CR_PX) + 'px"></i>', { w: 500, h: 34, cls: 'lgt4-ph ' + p[2] + ' hidden' });
      }).join('') +
      I('lgt4-a-ax', 20, 292, f('week 0 → week {0}', CR_WK), { w: 500, cls: 'lgt4-ax hidden' }) +
      I('lgt4-a-card', 20, 120, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt4-a-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt4-a-moral', 0, 400, 800, 'Measure first, start small, fix the process'),
    steps: [
      { line: cr.at('h1', 'l1', 'l2'), say: '<b>Sakura Seiki</b>, a parts maker with a legal team of 8, asks for help: contracts are slow, and nobody can find the signed copies.', run: function (a) {
        side(a, 'lgt4-a-side', 'Your role', ['You are the consultant on the project.', 'First job: understand the problem in numbers.', 'Resist demoing tools on day one.']);
        paint(a, CR_ALL, 'lgt4-a-brief lgt4-a-side');
      }, wait: 4000 },
      { line: cr.at('h2', 'l3'), say: f('<b>Baseline</b> from two weeks of data: {0} contracts a year, {1}% on paper, a median of {2} days, and only {3}% found within a day.', num(CR.contracts), CR.paperB, CR.ctB, CR.findB), run: function (a) {
        crTiles(a, false);
        side(a, 'lgt4-a-side', 'How we measured', ['Sampled 200 recent contracts from email and cabinets.', 'Timed requests from first email to filed copy.', 'Asked staff to find 40 given contracts.']);
        paint(a, CR_ALL, CR_T.join(' ') + ' lgt4-a-side');
      }, wait: 4400 },
      { line: cr.at('l4'), say: 'Legal is not the only stakeholder. <b>Sales</b> and <b>purchasing</b> create the requests, <b>IT</b> runs the systems, <b>finance</b> pays the stamp duty.', run: function (a) {
        crTiles(a, false);
        card(a, 'lgt4-a-card', 'Stakeholders and what they want', [fld('Sales, purchasing', 'fast answers, simple forms'), fld('Legal (法務部)', 'control, fewer repeat questions'), fld('IT', 'single sign-on, security review'), fld('Finance', f('cut stamp duty: ¥{0}M a year', CR_DUTY_B / 1e6))], 'purple');
        side(a, 'lgt4-a-side', 'Tip', ['A sponsor outside legal speeds things up.', 'Here: the head of purchasing, who signs the most contracts.']);
        paint(a, CR_ALL, CR_T.join(' ') + ' lgt4-a-card lgt4-a-side');
      }, wait: 4400 },
      { line: cr.at('h3', 'l5'), say: f('The plan runs <b>{0} weeks</b> in four phases. It starts with <b>NDAs</b>: many, simple and low-risk, so quick wins come early.', CR_WK), run: function (a) {
        crTiles(a, false); crPh(a, -1);
        side(a, 'lgt4-a-side', 'Why phases', ['Each phase ends with a go / no-go review.', 'Lessons from the pilot shape the scale-up.', 'Users see value within two months.']);
        paint(a, CR_ALL, CR_T.join(' ') + ' ' + CR_P.join(' ') + ' lgt4-a-ax lgt4-a-side');
      }, wait: 4200 },
      { line: cr.at('l5'), say: f('The <b>NDA pilot</b>: one template, a self-service form for sales, e-signature. After 8 weeks, <b>{0}%</b> of NDAs need no lawyer.', CR_NDA_SELF), run: function (a) {
        crTiles(a, false); crPh(a, 1);
        side(a, 'lgt4-a-side', 'Pilot results', [f('{0}% self-service.', CR_NDA_SELF), 'Legal freed about a day a week.', 'Sales became the loudest supporter.']);
        paint(a, CR_ALL, CR_T.join(' ') + ' ' + CR_P.join(' ') + ' lgt4-a-ax lgt4-a-side');
      }, wait: 4000 },
      { line: cr.at('l6'), say: 'In the <b>scale</b> phase, some sales staff kept emailing drafts. The fix was to make the new way the easy way, not to send more reminders.', run: function (a) {
        crTiles(a, false); crPh(a, 2);
        card(a, 'lgt4-a-card', 'Change management', [li('Request button inside the sales tool they already use.'), li('A champion in each department answers questions.'), li('Rule: no contract number, no purchase order.')], 'purple');
        side(a, 'lgt4-a-side', 'Adoption beats features', ['Watch usage weekly by department.', 'Fix the form when people avoid it.']);
        paint(a, CR_ALL, CR_T.join(' ') + ' lgt4-a-card lgt4-a-side');
      }, wait: 4200 },
      { line: cr.at('l7'), say: f('<b>Migration</b>: {0} old PDFs. AI extracts parties, dates and renewal terms; people check a 10% sample of {1}. {2} errors, {3}%, lead to rule fixes.', num(CR_LEG), CR_QA, CR_ERR, CR_ERRPCT), run: function (a) {
        crTiles(a, false); crPh(a, 3);
        card(a, 'lgt4-a-card', 'Legacy contracts', [fld('Scanned PDFs', num(CR_LEG)), fld('Human QA sample (10%)', num(CR_QA)), fld('Errors found', f('{0} ({1}%)', CR_ERR, CR_ERRPCT), 'amber'), fld('Fix', 'improve extraction rules, re-run, re-check')], 'amber');
        side(a, 'lgt4-a-side', 'Why sample', ['Checking all 8,000 by hand costs months.', 'A sample measures the error rate.', 'Renewal dates get a full check: errors there cost money.']);
        paint(a, CR_ALL, CR_T.join(' ') + ' lgt4-a-card lgt4-a-side');
      }, wait: 4400 },
      { line: cr.at('l8'), say: f('Some counterparties still want paper and seals. Keep a <b>paper route</b>, track it, and the share falls from {0}% to <b>{1}%</b>.', CR.paperB, CR.paperA), run: function (a) {
        crTiles(a, false); tile(a, 'lgt4-a-t1', 'On paper', CR.paperA + '%', 'green');
        card(a, 'lgt4-a-card', 'Paper vs e-signature', [brow('Before', CR.paperB * 3, CR.paperB + '% paper', 'red'), brow('After', CR.paperA * 3, CR.paperA + '% paper', 'green'), li('Paper contracts are scanned into the same repository.')], 'green');
        side(a, 'lgt4-a-side', 'Stamp duty', ['Paper contracts of certain types pay stamp duty.', 'E-contracts do not, so finance gains too.']);
        paint(a, CR_ALL, CR_T.join(' ') + ' lgt4-a-card lgt4-a-side');
      }, wait: 4200 },
      { line: cr.at('h4', 'l9'), say: f('After 12 months: cycle time {0} → <b>{1} days</b>, {2}% found within a day, and about <b>¥{3}M</b> a year less stamp duty.', CR.ctB, CR.ctA, CR.findA, (CR_DUTY_SAVED / 1e6).toFixed(1)), run: function (a) {
        crTiles(a, true);
        card(a, 'lgt4-a-card', 'Before → after', [fld('Median cycle time', f('{0} → {1} days', CR.ctB, CR.ctA), 'green'), fld('Found within a day', f('{0}% → {1}%', CR.findB, CR.findA), 'green'),
          fld('Stamp duty saved (example)', f('≈ ¥{0} a year', num(CR_DUTY_SAVED)), 'green')], 'green');
        side(a, 'lgt4-a-side', 'Report it', ['Same measures as the baseline.', 'Show the numbers to every stakeholder.', 'Plan the next phase: obligations tracking.']);
        paint(a, CR_ALL, CR_T.join(' ') + ' lgt4-a-card lgt4-a-side');
      }, wait: 4400 },
      { line: cr.at('h5', 'l10'), say: '<b>Measure first, start small, fix the process.</b> The tool mattered less than the baseline, the pilot and the change work.', run: function (a) {
        crTiles(a, true);
        side(a, 'lgt4-a-side', 'Remember', ['Baseline numbers make the case.', 'Pilot where volume is high and risk low.', 'Plan migration and paper from the start.']);
        paint(a, CR_ALL, CR_T.join(' ') + ' lgt4-a-side lgt4-a-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The Japan LegalTech market ======================= */
  var jm = notes('japan-legaltech-market', [
    ['h1', '# The Japan LegalTech market (as of 2026)'],
    ['l1', '- Buyers: 法務部, law firms, other licensed professions'],
    ['', ''],
    ['h2', '# What changed'],
    ['l2', '- From seals (hanko) to e-contracts since 2020'],
    ['', ''],
    ['h3', '# Product segments'],
    ['l3', '- E-contracts, AI review, CLM, research, e-discovery'],
    ['', ''],
    ['h4', '# What shapes products'],
    ['l4', '- Attorney Act Art. 72; Japanese legal language'],
    ['', ''],
    ['h5', '# How companies buy'],
    ['l5', '- Ringi approval, security check sheets, references'],
    ['l6', '- A trial (PoC) before a contract'],
    ['', ''],
    ['h6', '# A vendor’s first year'],
    ['l7', '- Funnel: targets → meetings → trials → wins'],
    ['', ''],
    ['h7', '# Takeaway'],
    ['l8', '- Earn trust first, then scale']
  ]);
  /* Hoshi Review, a fictional AI review vendor, first year in Japan */
  var JM_F = [['Target companies', 200, 'gray'], ['First meetings', 60, 'blue'], ['Trials (PoC)', 24, 'purple'], ['Signed customers', 9, 'green']];
  var JM_WIN = Math.round(1000 * JM_F[3][1] / JM_F[0][1]) / 10, JM_TRIAL_WIN = Math.round(100 * JM_F[3][1] / JM_F[2][1]);
  var JM_SEATS = 15, JM_PRICE = 8000, JM_ARR = JM_F[3][1] * JM_SEATS * JM_PRICE * 12;
  if (JM_WIN !== 4.5 || JM_TRIAL_WIN !== 38 || JM_ARR !== 12960000) throw new Error('japan-legaltech-market: data');
  var JM_SEG = [['E-contracts', 'cloud signing, replaces the seal', 'green'], ['AI contract review', 'first-pass review against a playbook', 'purple'],
    ['CLM / contract management', 'repository, deadlines, workflow', 'blue'], ['Legal research', 'laws, cases, commentary', 'amber'], ['E-discovery', 'mostly for cross-border disputes', 'red']];
  var JM_S = ids('lgt4-b-s', 5), JM_FR = ids('lgt4-b-f', 4);
  var JM_ALL = JM_S.concat(JM_FR, ['lgt4-b-card', 'lgt4-b-side', 'lgt4-b-moral']);
  var jmSeg = function (a, on) {
    mark(a, JM_S, on, 'lgt1-on');
    mark(a, JM_S, on.length ? JM_S.filter(function (s) { return on.indexOf(s) < 0; }) : [], 'lgt1-dim');
  };
  S.push({
    level: 'pro', id: 'japan-legaltech-market', title: 'The Japan LegalTech Market', pillar: 'Japan market', file: 'japan-market.md',
    tag: 'Selling LegalTech in Japan means the shift from <b>hanko</b> to e-contracts, the limits of <b>Article 72</b>, and a buying process built on <b>trust</b>.',
    code: jm.code,
    html: JM_SEG.map(function (s, k) { return I('lgt4-b-s' + k, 20, 20 + k * 54, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 500, h: 46, cls: 'lgt1-node lgt4-seg ' + s[2] + ' hidden' }); }).join('') +
      JM_F.map(function (r, k) {
        var w = Math.max(Math.round(480 * Math.sqrt(r[1] / JM_F[0][1])), 170);
        return I('lgt4-b-f' + k, 20 + (480 - w) / 2, 20 + k * 50, '<b>' + r[0] + '</b><small>' + num(r[1]) + '</small>', { w: w, h: 42, cls: 'lgt4-fun ' + r[2] + ' hidden' });
      }).join('') +
      I('lgt4-b-card', 20, 20, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt4-b-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt4-b-moral', 0, 400, 800, 'Earn trust first, then scale'),
    steps: [
      { line: jm.at('h1', 'l1'), say: 'Japan’s legal buyers: company <b>法務部</b> teams (many staff are not admitted lawyers), law firms, and other licensed professions with their own fields.', run: function (a) {
        card(a, 'lgt4-b-card', 'Who buys', [fld('法務部', 'legal departments of companies: the biggest buyer'), fld('Law firms', 'from a few large Tokyo firms to many small offices'),
          fld('Other professions', '司法書士 (registrations), 弁理士 (patents), and more'), li('In-house 弁護士 numbers have grown fast, but many teams are mostly non-lawyers.')], 'blue');
        side(a, 'lgt4-b-side', 'Your example', ['<b>Hoshi Review</b>: a fictional AI review start-up.', 'It enters Japan this year.', 'Question: who to sell to, and how?']);
        paint(a, JM_ALL, 'lgt4-b-card lgt4-b-side');
      }, wait: 4400 },
      { line: jm.at('h2', 'l2'), say: 'Contracts were long signed with company <b>seals (hanko)</b> on paper. Remote work from 2020 pushed many companies to <b>e-contracts</b>, and the government cut seal rules in its own procedures.', run: function (a) {
        card(a, 'lgt4-b-card', 'From hanko to e-contracts', [li('Paper + seal + post: slow, and taxed by stamp duty.'), li('2020: staff came to the office just to stamp documents; that became a public issue.'), li('The government dropped seal requirements from most administrative procedures.'), li('E-contract services became the best-known LegalTech in Japan.')], 'green');
        side(a, 'lgt4-b-side', 'For Hoshi Review', ['Buyers already know cloud contracts.', 'E-contract data feeds review and CLM.']);
        paint(a, JM_ALL, 'lgt4-b-card lgt4-b-side');
      }, wait: 4600 },
      { line: jm.at('h3', 'l3'), say: 'Five product segments. <b>E-contracts</b> spread first; <b>AI review</b> and <b>contract management</b> grew next; e-discovery is mostly for cross-border cases.', run: function (a) {
        jmSeg(a, []);
        side(a, 'lgt4-b-side', 'Read the map', ['Many vendors bundle segments: e-contract + management.', 'Hoshi Review sits in AI review.', 'Partnering with an e-contract vendor is a shortcut.']);
        paint(a, JM_ALL, JM_S.join(' ') + ' lgt4-b-side');
      }, wait: 4200 },
      { line: jm.at('h4', 'l4'), say: 'Two things shape the product: <b>Article 72</b> limits legal work by non-lawyers, and Japanese contracts have their own language and structure.', run: function (a) {
        jmSeg(a, ['lgt4-b-s1']);
        card(a, 'lgt4-b-card', 'Product design for Japan', [li('Art. 72: support the customer’s legal staff; do not sell legal opinions.'), li('Party labels 甲 and 乙, long numbered articles, Japanese and bilingual versions.'), li('Playbooks written in Japanese, by Japanese lawyers.')], 'purple');
        side(a, 'lgt4-b-side', 'Before launch', ['Ask a Japanese lawyer to review the service design.', 'Read the 2023 Ministry of Justice guidance on AI review.']);
        paint(a, JM_ALL, 'lgt4-b-card lgt4-b-side');
      }, wait: 4400 },
      { line: jm.at('h5', 'l5'), say: 'Japanese companies buy carefully: a <b>ringi</b> approval across departments, a long <b>security check sheet</b>, and references from similar companies.', run: function (a) {
        card(a, 'lgt4-b-card', 'The buying process', [fld('稟議 (ringi)', 'written proposal approved by many managers'), fld('Security check sheet', 'dozens of questions on data and access'), fld('References', '“Which company like us uses it?”'), fld('Support', 'Japanese UI, documents and help desk')], 'amber');
        side(a, 'lgt4-b-side', 'What this means', ['Sales cycles of six months or more are normal.', 'Prepare security answers before the first meeting.', 'Your first customers become references.']);
        paint(a, JM_ALL, 'lgt4-b-card lgt4-b-side');
      }, wait: 4400 },
      { line: jm.at('l6'), say: 'Before signing, most buyers run a <b>trial (PoC)</b> on their own contracts, with clear success criteria agreed in advance.', run: function (a) {
        card(a, 'lgt4-b-card', 'A good trial plan', [li('4–8 weeks, on 50–100 of the customer’s own contracts.'), li('Success criteria written down: recall on key clauses, time saved.'), li('A named user in 法務部 and one in IT.'), li('A decision meeting booked at the start.')], 'purple');
        side(a, 'lgt4-b-side', 'Avoid', ['Open-ended free trials with no owner.', 'Testing only on sample contracts.']);
        paint(a, JM_ALL, 'lgt4-b-card lgt4-b-side');
      }, wait: 4200 },
      { line: jm.at('h6', 'l7'), say: f('Hoshi Review’s first year: {0} targets → {1} meetings → {2} trials → <b>{3} customers</b>. {4}% of trials convert.', JM_F[0][1], JM_F[1][1], JM_F[2][1], JM_F[3][1], JM_TRIAL_WIN), run: function (a) {
        side(a, 'lgt4-b-side', 'Read the funnel', [f('Win rate from first list: {0}%.', JM_WIN), 'Trials are the costly step: pick them well.', 'Lost trials teach what to fix.']);
        paint(a, JM_ALL, JM_FR.join(' ') + ' lgt4-b-side');
      }, wait: 4200 },
      { line: jm.at('l7'), say: f('At {0} seats × ¥{1} a month (example prices), {2} customers bring about <b>¥{3}M</b> a year: a start, not yet a business.', JM_SEATS, num(JM_PRICE), JM_F[3][1], (JM_ARR / 1e6).toFixed(1)), run: function (a) {
        card(a, 'lgt4-b-card', 'Year-one revenue (example prices)', [fld('Per customer', f('{0} seats × ¥{1} × 12', JM_SEATS, num(JM_PRICE))), fld('Customers', JM_F[3][1]), fld('Annual recurring revenue', f('¥{0}', num(JM_ARR)), 'green'),
          li('Next: partner with an e-contract vendor to reach more buyers.')], 'green');
        side(a, 'lgt4-b-side', 'Pricing models', ['Per seat: simple, common for review tools.', 'Per contract or envelope: common for e-signature.', 'Law firms often prefer firm-wide licences.']);
        paint(a, JM_ALL, 'lgt4-b-card lgt4-b-side');
      }, wait: 4400 },
      { line: jm.at('h7', 'l8'), say: '<b>Earn trust first</b>: Japanese product and support, ready security answers, a careful Art. 72 design and strong references. Then scale.', run: function (a) {
        jmSeg(a, ['lgt4-b-s1']);
        side(a, 'lgt4-b-side', 'Remember', ['From hanko to e-contracts opened the market.', 'Article 72 shapes what you may sell.', 'Ringi, security sheets, trials, references.']);
        paint(a, JM_ALL, JM_S.join(' ') + ' lgt4-b-side lgt4-b-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Incident: AI review missed a liability clause ======================= */
  var ic = notes('ai-review-incident', [
    ['h1', '# Incident: the uncapped liability'],
    ['l1', '- A claim arrives on a contract the AI passed'],
    ['', ''],
    ['h2', '# Respond'],
    ['l2', '- Triage: severity, owner, who to tell'],
    ['l3', '- Root cause: bilingual heading missed'],
    ['l4', '- Human factor: “0 flags” meant no reading'],
    ['l5', '- Contain: find every contract at risk'],
    ['l6', '- Re-review and fix the contracts'],
    ['', ''],
    ['h3', '# Prevent'],
    ['l7', '- Always-check list; “clause not found” is a flag'],
    ['l8', '- Bilingual test set; version every model'],
    ['', ''],
    ['h4', '# Blameless postmortem'],
    ['l9', '- Fix the system, share the lessons'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['l10', '- “No flags” is not “no risk”']
  ]);
  var IC = { claim: 80, batch: 340, min: 15, found: 6, reneg: 5, eval: 120 };
  var IC_H = IC.batch * IC.min / 60, IC_TOT = IC.found + 1, IC_ACC = IC_TOT - IC.reneg;
  if (IC_H !== 85 || IC_TOT !== 7 || IC_ACC !== 2) throw new Error('ai-review-incident: data');
  /* timeline: [day label, event, tone] */
  var IC_TL = [['Day 0', 'Claim arrives', 'red'], ['Day 1', 'Triage', 'amber'], ['Day 2', 'Contain', 'amber'], ['Days 3–9', 'Re-review', 'blue'], ['Day 14', 'Postmortem', 'purple'], ['Day 30', 'Fixes live', 'green']];
  var IC_N = ids('lgt4-c-n', 6), IC_W = ids('lgt4-c-w', 5);
  var IC_ALL = IC_N.concat(['lgt4-c-card', 'lgt4-c-side', 'lgt4-c-moral']);
  var icOn = function (a, upto, on) {
    mark(a, IC_N, on < 0 ? [] : ['lgt4-c-n' + on], 'lgt1-on');
    return IC_N.slice(0, upto + 1).join(' ') + ' ';
  };
  var icW = function (a, upto) { wires(a, IC_W, IC_W.slice(0, Math.max(upto, 0)).join(' ')); };
  S.push({
    level: 'pro', id: 'ai-review-incident', title: 'Incident: The AI Missed a Liability Cap', pillar: 'Incident', file: 'incident.md',
    tag: 'A signed contract with <b>unlimited liability</b> passed AI review with no flags. How the team responds, finds the cause and fixes the system.',
    code: ic.code,
    html: svg(range(5).map(function (k) { var x = 20 + k * 84 + 76; return wire('lgt4-c-w' + k, 'M ' + x + ' 50 L ' + (x + 8) + ' 50', {}); }).join('')) +
      IC_TL.map(function (t, k) { return I('lgt4-c-n' + k, 20 + k * 84, 20, '<b>' + t[0] + '</b><small>' + t[1] + '</small>', { w: 76, h: 60, cls: 'lgt1-node lgt4-tl ' + t[2] + ' hidden' }); }).join('') +
      I('lgt4-c-card', 20, 100, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt4-c-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt4-c-moral', 0, 400, 800, '“No flags” is not “no risk”'),
    steps: [
      { line: ic.at('h1', 'l1'), say: f('A customer claims <b>¥{0}M</b> in damages from Kitsune Foods. The contract has no liability cap, yet the AI review had shown <b>0 flags</b>.', IC.claim), run: function (a) {
        var on = icOn(a, 0, 0); icW(a, 0);
        card(a, 'lgt4-c-card', 'What we know', [fld('Contract', 'bilingual supply agreement, signed 2026'), fld('Liability clause', 'no cap', 'red'), fld('AI review result', '0 flags'), fld('Claim', f('¥{0}M', IC.claim), 'red')], 'red');
        side(a, 'lgt4-c-side', 'First feelings', ['“The AI failed.” Maybe; check before blaming.', 'Treat it like an IT incident: facts, timeline, owner.']);
        paint(a, IC_ALL, on + 'lgt4-c-card lgt4-c-side');
      }, wait: 4400 },
      { line: ic.at('h2', 'l2'), say: '<b>Triage</b>: high severity. The head of legal owns the claim with outside counsel; a legal-ops lead owns the review-process incident.', run: function (a) {
        var on = icOn(a, 1, 1); icW(a, 1);
        card(a, 'lgt4-c-card', 'Two tracks', [fld('The claim', 'head of legal + Aoba Law'), fld('The process', 'legal-ops lead + IT + the vendor'), fld('Tell', 'CFO, insurer as the policy requires')], 'amber');
        side(a, 'lgt4-c-side', 'Why two tracks', ['The claim needs legal strategy.', 'The process needs facts and fixes.', 'Mixing them slows both.']);
        paint(a, IC_ALL, on + 'lgt4-c-card lgt4-c-side');
      }, wait: 4200 },
      { line: ic.at('l3'), say: 'Root cause: the liability clause had a Japanese heading only, <b>損害賠償</b>. The model looked for English headings, did not label the clause, so it checked nothing.', run: function (a) {
        var on = icOn(a, 1, 1); icW(a, 1);
        card(a, 'lgt4-c-card', 'Why the tool missed it', [li('English column: no heading on this clause.'), li('Japanese column: 第12条（損害賠償）.'), li('The clause was never classified, so no playbook rule ran.'), li('The tool reported “no issues” instead of “clause not found”.')], 'red');
        side(a, 'lgt4-c-side', 'Ask “why” more than once', ['Why no flag? Not classified.', 'Why not classified? English-only headings.', 'Why not caught in tests? No bilingual test contracts.']);
        paint(a, IC_ALL, on + 'lgt4-c-card lgt4-c-side');
      }, wait: 4600 },
      { line: ic.at('l4'), say: 'The human factor: the reviewer saw a green “0 flags” screen and skimmed. This is <b>automation bias</b>: trusting the tool over your own reading.', run: function (a) {
        var on = icOn(a, 1, 1); icW(a, 1);
        card(a, 'lgt4-c-card', 'Automation bias', [li('A busy week: 30 contracts in the queue.'), li('Weeks of correct results built trust.'), li('Nothing required reading the liability clause.')], 'amber');
        side(a, 'lgt4-c-side', 'Not a blame story', ['The process allowed skimming.', 'Fix the process, not the person.']);
        paint(a, IC_ALL, on + 'lgt4-c-card lgt4-c-side');
      }, wait: 4200 },
      { line: ic.at('l5'), say: f('<b>Contain</b>: list every contract reviewed by the same model version, <b>{0}</b> of them, and switch the liability check to manual for now.', IC.batch), run: function (a) {
        var on = icOn(a, 2, 2); icW(a, 2);
        card(a, 'lgt4-c-card', 'Containment', [fld('Contracts by model v3', IC.batch), fld('Liability check', 'manual until fixed', 'amber'), fld('Model version per review', 'now logged')], 'amber');
        side(a, 'lgt4-c-side', 'Why it was possible', ['The CLM kept which version reviewed which contract.', 'Without that log, all contracts would need checking.']);
        paint(a, IC_ALL, on + 'lgt4-c-card lgt4-c-side');
      }, wait: 4200 },
      { line: ic.at('l6'), say: f('<b>Re-review</b>: {0} contracts × {1} minutes = <b>{2} hours</b>. {3} more uncapped clauses are found: {4} in all. {5} are renegotiated; {6} are accepted with sign-off.', IC.batch, IC.min, IC_H, IC.found, IC_TOT, IC.reneg, IC_ACC), run: function (a) {
        var on = icOn(a, 3, 3); icW(a, 3);
        card(a, 'lgt4-c-card', 'Re-review results', [fld(f('{0} × {1} min', IC.batch, IC.min), f('{0} h', IC_H)), fld('Uncapped liability found', IC_TOT, 'red'), fld('Renegotiated', IC.reneg, 'green'), fld('Accepted, low exposure, signed off', IC_ACC)], 'blue');
        side(a, 'lgt4-c-side', 'Prioritise', ['Largest contract values first.', 'Contracts near renewal can be fixed at renewal.']);
        paint(a, IC_ALL, on + 'lgt4-c-card lgt4-c-side');
      }, wait: 4600 },
      { line: ic.at('h3', 'l7', 'l8'), say: f('Fixes: an <b>always-check list</b>; “clause not found” becomes a flag; a <b>{0}-clause bilingual test set</b>; and every model version is tested before use.', IC.eval), run: function (a) {
        var on = icOn(a, 5, 5); icW(a, 5);
        card(a, 'lgt4-c-card', 'Prevention', [li('Always read: liability, indemnity, IP, governing law.'), li('Missing expected clause → a flag, not silence.'), li(f('Test set now includes {0} bilingual clauses.', IC.eval)), li('No new model version without passing the tests.')], 'green');
        side(a, 'lgt4-c-side', 'Layers', ['Tool fix: better classification.', 'Process fix: always-check list.', 'Data fix: bilingual tests.']);
        paint(a, IC_ALL, on + 'lgt4-c-card lgt4-c-side');
      }, wait: 4600 },
      { line: ic.at('h4', 'l9'), say: 'A <b>blameless postmortem</b> on day 14 writes down the timeline, causes and fixes, and shares them with the vendor and other teams.', run: function (a) {
        var on = icOn(a, 5, 4); icW(a, 5);
        card(a, 'lgt4-c-card', 'Postmortem outline', [fld('Summary', 'what happened, impact'), fld('Timeline', 'day 0 to day 30'), fld('Causes', 'tool · process · tests'), fld('Actions', 'owner and date for each')], 'purple');
        side(a, 'lgt4-c-side', 'Blameless', ['People report problems when they are not punished for it.', 'The vendor fixed the model for all its customers.']);
        paint(a, IC_ALL, on + 'lgt4-c-card lgt4-c-side');
      }, wait: 4200 },
      { line: ic.at('h5', 'l10'), say: '<b>“No flags” is not “no risk.”</b> Design AI review so silence is checked, high-risk clauses are always read, and every version is tested.', run: function (a) {
        var on = icOn(a, 5, -1); icW(a, 5);
        side(a, 'lgt4-c-side', 'Remember', ['Two tracks: the claim and the process.', 'Log model versions to contain fast.', 'Fix tool, process and tests together.']);
        paint(a, IC_ALL, on + 'lgt4-c-side lgt4-c-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'clm-rollout-case': {
      facts: [
        ['Baseline', 'Measurements before the change, used to prove the result'],
        ['Pilot', 'A small first phase on low-risk, high-volume work'],
        ['Champion', 'A respected user in each department who helps colleagues adopt the tool'],
        ['Metadata extraction', 'Pulling parties, dates and terms out of old contracts, often with AI plus human checks'],
        ['Stamp duty (印紙税)', 'A tax on certain paper documents in Japan; e-contracts are not taxed']
      ],
      pitfalls: [
        'Choosing the tool before measuring the problem, so success cannot be shown.',
        'Starting with the most complex contracts instead of NDAs.',
        'Forgetting counterparties who insist on paper, and losing those contracts outside the system.'
      ],
      uses: [
        'A consulting proposal for a legal department’s digital transformation.',
        'A business case to the CFO that includes stamp duty savings.',
        'Planning the migration of thousands of scanned contracts.'
      ],
      interview: [
        { q: 'How would you start a CLM project for a Japanese manufacturer?', a: 'Measure a baseline (volume, paper share, cycle time, findability), map stakeholders beyond legal, then pilot with NDAs: high volume, low risk, quick wins. Scale by department with champions, and plan migration and a paper route from the start.' },
        { q: 'How do you migrate 8,000 legacy contracts without checking each by hand?', a: 'Use AI to extract the key fields, check a random sample to measure the error rate, fix the extraction rules and re-run, and fully check the fields where errors cost money, such as renewal dates.' }
      ]
    },
    'japan-legaltech-market': {
      facts: [
        ['法務部 (homubu)', 'A company’s legal department; often many staff are not admitted lawyers'],
        ['Hanko to e-contracts', 'Since 2020 many companies moved from sealed paper contracts to cloud signing'],
        ['稟議 (ringi)', 'A written proposal approved in turn by several managers'],
        ['Security check sheet', 'A buyer’s questionnaire about data handling, access and certifications'],
        ['Attorney Act Art. 72', 'Limits legal work for others by non-lawyers; shapes AI review product design']
      ],
      pitfalls: [
        'Translating a foreign product UI and playbooks instead of building them with Japanese lawyers.',
        'Running open-ended trials with no success criteria or decision date.',
        'Under-estimating the time to pass security reviews and ringi approval.'
      ],
      uses: [
        'Planning a foreign LegalTech vendor’s entry into Japan.',
        'Choosing between direct sales and partnering with an e-contract vendor.',
        'Writing a trial plan for a Japanese legal department.'
      ],
      interview: [
        { q: 'What is different about selling LegalTech in Japan?', a: 'Buyers are mostly 法務部 teams with many non-lawyer staff; decisions go through ringi and security reviews; references from similar companies matter; Japanese UI and support are expected; and Article 72 limits what an AI service may offer.' },
        { q: 'Why did e-contracts take off in Japan around 2020?', a: 'Remote work made printing and stamping seals a visible problem, the government dropped seal rules in most administrative procedures, and e-contracts also avoid the stamp duty paid on certain paper contracts.' }
      ]
    },
    'ai-review-incident': {
      facts: [
        ['Automation bias', 'Trusting an automated result over your own judgement or reading'],
        ['Containment', 'Limiting the damage: find all affected items and stop new ones'],
        ['Model version log', 'A record of which model version reviewed each contract'],
        ['Always-check list', 'Clauses a person reads in full whatever the tool reports'],
        ['Blameless postmortem', 'A written review of an incident that fixes systems rather than blaming people']
      ],
      pitfalls: [
        'Treating “no flags” as “no issues” when the tool may not have recognised a clause.',
        'Testing only on English contracts when the business signs bilingual ones.',
        'Not logging model versions, so every past contract must be re-checked.'
      ],
      uses: [
        'Running an incident response for a LegalTech failure.',
        'Writing controls for an AI review rollout.',
        'Explaining AI risk to a general counsel or audit committee.'
      ],
      interview: [
        { q: 'An AI review tool missed a key clause. What do you do in the first week?', a: 'Split the claim from the process incident; find the root cause; contain by listing every contract reviewed by the same model version and switching that check to manual; re-review by priority; then fix tool, process and tests, and hold a blameless postmortem.' },
        { q: 'How do you design AI review so silence is safe?', a: 'Make “expected clause not found” a flag, keep an always-check list of high-risk clauses for a human, test every model version on your own bilingual contracts, and log versions so problems can be traced.' }
      ]
    }
  });
})();
