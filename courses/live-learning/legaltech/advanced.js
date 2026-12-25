/* Legal & LegalTech track: Advanced lessons (level 'adv'): e-discovery and technology-assisted review,
 * AI contract review against a playbook, and the rules and risks that shape LegalTech in Japan.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each note line has a fixed key and steps find
 * their lines by key (at() throws if a key is missing), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or a jump
 * lands on the same picture as playback. Every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. Every class and id starts with lgt3- (CSS: advanced.css); shared track classes
 * lgt1-node / lgt1-li / lgt1-side come from core.css, which every page of the track loads.
 * People, companies and figures are fictional examples. Laws are described as of 2026, in outline only.
 * General education, not legal advice. */
(function () {
  'use strict';
  var I = LL.item;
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
          if (hit < 0) throw new Error('legaltech adv ' + name + ': note key not found: ' + arguments[k]);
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
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };
  var card = function (a, id, title, rows, t) { a.text(id, hd(title) + rows.join('')); tone(a, id, t); };

  var S = [];

  /* ======================= 1. E-discovery funnel ======================= */
  var ed = notes('ediscovery-funnel', [
    ['h1', '# E-discovery'],
    ['l1', '- Find and hand over relevant electronic evidence'],
    ['l2', '- Starts with a legal hold: do not delete'],
    ['', ''],
    ['h2', '# Shrink the data'],
    ['l3', '- Collect from custodians'],
    ['l4', '- Remove duplicates and system files'],
    ['l5', '- Filter by date and custodian'],
    ['l6', '- Apply agreed search terms'],
    ['', ''],
    ['h3', '# Review'],
    ['l7', '- Linear review: people read everything'],
    ['l8', '- TAR: a model ranks, people review the top'],
    ['l9', '- Check recall and precision'],
    ['', ''],
    ['h4', '# Produce'],
    ['l10', '- Withhold privileged documents, log them'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['l11', '- Shrink first, then review smart, then prove it']
  ]);
  /* Kitsune Foods' US distribution dispute */
  var ED_CUST = 12;
  var ED = [['Collected', 600000, 'gray'], ['After de-duplication', 360000, 'blue'], ['Date + custodian filters', 180000, 'blue'],
    ['Search-term hits', 60000, 'purple'], ['Reviewed with TAR', 18000, 'amber'], ['Produced', 6900, 'green']];
  var ED_RATE = 50, ED_COST = 8000;
  var ED_LIN_H = ED[3][1] / ED_RATE, ED_LIN_Y = ED_LIN_H * ED_COST;
  var ED_TAR_H = ED[4][1] / ED_RATE, ED_TAR_Y = ED_TAR_H * ED_COST;
  var ED_REL = 9000, ED_FOUND = 7200, ED_PRIV = 300;
  var ED_RECALL = Math.round(100 * ED_FOUND / ED_REL), ED_PREC = Math.round(100 * ED_FOUND / ED[4][1]);
  var ED_DEDUP = Math.round(100 * (ED[0][1] - ED[1][1]) / ED[0][1]);
  if (ED_LIN_H !== 1200 || ED_LIN_Y !== 9600000 || ED_TAR_H !== 360 || ED_TAR_Y !== 2880000 || ED_RECALL !== 80 || ED_PREC !== 40 ||
    ED_FOUND - ED_PRIV !== ED[5][1] || ED_DEDUP !== 40) throw new Error('ediscovery-funnel: data');
  var ED_SC = 250 / Math.sqrt(ED[0][1]);
  var ED_R = ids('lgt3-a-r', 6);
  var ED_ALL = ED_R.concat(['lgt3-a-card', 'lgt3-a-side', 'lgt3-a-moral']);
  var edRow = function (k) {
    var r = ED[k];
    return '<i style="width:' + Math.max(Math.round(Math.sqrt(r[1]) * ED_SC), 6) + 'px"></i><span>' + r[0] + '</span><b>' + num(r[1]) + '</b>';
  };
  var edRows = function (n) { return ED_R.slice(0, n).join(' '); };
  var mny = function (n) { return '¥' + (n / 1e6).toFixed(2).replace(/0$/, '') + 'M'; };
  S.push({
    level: 'adv', id: 'ediscovery-funnel', title: 'E-Discovery: From Terabytes to Evidence', pillar: 'Disputes', file: 'ediscovery.md',
    tag: 'E-discovery shrinks <b>600,000 documents</b> to the few thousand that matter, using filters, search terms and <b>technology-assisted review</b>.',
    code: ed.code,
    html: ED.map(function (r, k) { return I('lgt3-a-r' + k, 20, 22 + k * 40, edRow(k), { w: 500, h: 34, cls: 'lgt3-frow ' + r[2] + ' hidden' }); }).join('') +
      I('lgt3-a-card', 20, 272, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt3-a-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt3-a-moral', 0, 400, 800, 'Shrink first, review smart, then prove it'),
    steps: [
      { line: ed.at('h1', 'l1', 'l2'), say: f('A US distributor sues Kitsune Foods. Before anything else, legal sends a <b>legal hold</b> to {0} custodians: keep everything that might be evidence.', ED_CUST), run: function (a) {
        card(a, 'lgt3-a-card', 'Legal hold notice', [fld('Custodians', f('{0} people', ED_CUST)), fld('Sources', 'email · chat · shared drives · laptops'), fld('Rule', 'do not delete or edit', 'red')], 'red');
        side(a, 'lgt3-a-side', 'Why first', ['Deleting evidence after a dispute starts can lead to court sanctions.', 'Auto-delete rules must be paused for these people.', 'Japanese civil procedure has no US-style discovery; Japanese companies meet it mostly in US cases.']);
        paint(a, ED_ALL, 'lgt3-a-card lgt3-a-side');
      }, wait: 4400 },
      { line: ed.at('h2', 'l3'), say: f('<b>Collect</b>: copies of mailboxes, chats and drives from the {0} custodians come to <b>{1} documents</b>.', ED_CUST, num(ED[0][1])), run: function (a) {
        side(a, 'lgt3-a-side', 'Collection', ['Forensic copies keep dates and authors intact.', 'Each item keeps its <b>chain of custody</b>: who took it, when.', 'Far too much to read: the funnel starts.']);
        paint(a, ED_ALL, edRows(1) + ' lgt3-a-side');
      }, wait: 3800 },
      { line: ed.at('l4'), say: f('<b>Processing</b> removes duplicates (the same email in five inboxes) and system files: {0} left, {1}% gone.', num(ED[1][1]), ED_DEDUP), run: function (a) {
        side(a, 'lgt3-a-side', 'Processing', ['Exact duplicates found by a hash of the file.', 'Near-duplicates and email threads grouped.', 'Text extracted so it can be searched.']);
        paint(a, ED_ALL, edRows(2) + ' lgt3-a-side');
      }, wait: 3800 },
      { line: ed.at('l5'), say: f('Only the contract period and the key people matter: <b>date and custodian filters</b> leave {0}.', num(ED[2][1])), run: function (a) {
        side(a, 'lgt3-a-side', 'Filters', ['Agree the date range with the other side.', 'Keep a record of every filter used.', 'The other side may challenge it later.']);
        paint(a, ED_ALL, edRows(3) + ' lgt3-a-side');
      }, wait: 3600 },
      { line: ed.at('l6'), say: f('<b>Search terms</b> agreed with the other side (product names, the distributor, “termination”) hit {0} documents.', num(ED[3][1])), run: function (a) {
        side(a, 'lgt3-a-side', 'Search terms', ['Test terms on a sample before agreeing.', 'Too broad: millions of hits. Too narrow: missed evidence.', 'Japanese text needs its own terms and tokenising.']);
        paint(a, ED_ALL, edRows(4) + ' lgt3-a-side');
      }, wait: 3800 },
      { line: ed.at('h3', 'l7'), say: f('<b>Linear review</b>: reviewers read all {0} at {1} documents an hour. That is {2} hours, about <b>{3}</b>.', num(ED[3][1]), ED_RATE, num(ED_LIN_H), mny(ED_LIN_Y)), run: function (a) {
        card(a, 'lgt3-a-card', 'Linear review', [fld(f('{0} docs ÷ {1} per hour', num(ED[3][1]), ED_RATE), f('{0} h', num(ED_LIN_H))), fld(f('× ¥{0} per reviewer hour', num(ED_COST)), mny(ED_LIN_Y), 'red')], 'red');
        side(a, 'lgt3-a-side', 'Review is the big cost', ['Usually the largest part of e-discovery spend.', 'Tired reviewers also make mistakes.']);
        paint(a, ED_ALL, edRows(4) + ' lgt3-a-card lgt3-a-side');
      }, wait: 4200 },
      { line: ed.at('l8'), say: f('<b>TAR</b>: lawyers code a sample, a model ranks the rest by likely relevance, and people review only the top <b>{0}</b>: {1} hours, about {2}.', num(ED[4][1]), ED_TAR_H, mny(ED_TAR_Y)), run: function (a) {
        card(a, 'lgt3-a-card', 'Technology-assisted review (TAR)', [fld('Linear review', mny(ED_LIN_Y)), fld(f('TAR: {0} docs, {1} h', num(ED[4][1]), ED_TAR_H), mny(ED_TAR_Y), 'green')], 'amber');
        side(a, 'lgt3-a-side', 'How TAR works', ['Reviewers code documents: relevant or not.', 'The model learns and re-ranks as they go.', 'Review stops when new relevant finds dry up.']);
        paint(a, ED_ALL, edRows(5) + ' lgt3-a-card lgt3-a-side');
      }, wait: 4400 },
      { line: ed.at('l9'), say: f('Prove it: a random sample estimates {0} relevant documents in the set; the review found {1}. <b>Recall {2}%</b>, precision {3}%.', num(ED_REL), num(ED_FOUND), ED_RECALL, ED_PREC), run: function (a) {
        card(a, 'lgt3-a-card', 'Validation', [fld('Recall = found ÷ all relevant', f('{0} ÷ {1} = {2}%', num(ED_FOUND), num(ED_REL), ED_RECALL), 'green'), fld('Precision = relevant ÷ reviewed', f('{0} ÷ {1} = {2}%', num(ED_FOUND), num(ED[4][1]), ED_PREC))], 'green');
        side(a, 'lgt3-a-side', 'Why recall matters', ['Courts care whether you found enough, not how.', 'Low precision only costs review time.', 'Document the method so it can be defended.']);
        paint(a, ED_ALL, edRows(5) + ' lgt3-a-card lgt3-a-side');
      }, wait: 4400 },
      { line: ed.at('h4', 'l10'), say: f('A <b>privilege review</b> holds back {0} lawyer–client documents and lists them on a privilege log. <b>{1}</b> are produced.', ED_PRIV, num(ED[5][1])), run: function (a) {
        card(a, 'lgt3-a-card', 'Production', [fld('Relevant found', num(ED_FOUND)), fld('Withheld as privileged (logged)', ED_PRIV, 'purple'), fld('Produced to the other side', num(ED[5][1]), 'green')], 'purple');
        side(a, 'lgt3-a-side', 'Privilege', ['Sending a privileged document by mistake can waive protection.', 'Agree a “claw-back” rule with the other side.', 'Every document gets a production number.']);
        paint(a, ED_ALL, edRows(6) + ' lgt3-a-card lgt3-a-side');
      }, wait: 4200 },
      { line: ed.at('h5', 'l11'), say: f('From {0} to {1}: <b>shrink</b> the data, <b>review smart</b> with TAR, and <b>prove</b> the result with recall.', num(ED[0][1]), num(ED[5][1])), run: function (a) {
        side(a, 'lgt3-a-side', 'Remember', ['Hold → collect → process → filter → search → review → produce.', 'TAR cut review cost by 70% here.', 'Recall is the number you defend.']);
        paint(a, ED_ALL, edRows(6) + ' lgt3-a-side lgt3-a-moral');
      }, wait: 4200 }
    ]
  });
  if (Math.round(100 * (ED_LIN_Y - ED_TAR_Y) / ED_LIN_Y) !== 70) throw new Error('ediscovery-funnel: saving');

  /* ======================= 2. AI contract review ======================= */
  var ai = notes('ai-contract-review', [
    ['h1', '# AI contract review'],
    ['l1', '- The playbook is the rulebook'],
    ['', ''],
    ['h2', '# How it works'],
    ['l2', '- Split the contract into clauses'],
    ['l3', '- Match each clause to the playbook'],
    ['l4', '- Flag deviations; suggest fallback text'],
    ['', ''],
    ['h3', '# Is it good enough?'],
    ['l5', '- Test on clauses with known answers'],
    ['l6', '- Recall: issues caught; precision: flags that are real'],
    ['', ''],
    ['h4', '# Controls'],
    ['l7', '- A lawyer owns every answer'],
    ['l8', '- Confidential data, cited sources, re-tests'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['l9', '- AI does the first pass; a lawyer decides']
  ]);
  /* an incoming NDA from Tsuru Robotics: [clause, finding 0 ok | 1 fallback | 2 red line | 3 not in playbook] */
  var AI_CL = [['Definition of confidential information', 0], ['Term: 5 years', 0], ['Liability: unlimited', 2], ['Governing law: Singapore', 1], ['Residual knowledge clause', 3]];
  var AI_T = ['green', 'amber', 'red', 'purple'];
  var AI_TXT = ['matches playbook', 'fallback', 'red line', 'not in playbook'];
  /* test set */
  var AI_SET = 400, AI_TP = 45, AI_FP = 15, AI_FN = 5;
  var AI_TN = AI_SET - AI_TP - AI_FP - AI_FN;
  var AI_REC = Math.round(100 * AI_TP / (AI_TP + AI_FN)), AI_PRE = Math.round(100 * AI_TP / (AI_TP + AI_FP));
  var AI_N = 200, AI_MAN = 60, AI_WITH = 20, AI_SAVE_H = Math.round(AI_N * (AI_MAN - AI_WITH) / 60);
  if (AI_TN !== 335 || AI_REC !== 90 || AI_PRE !== 75 || AI_SAVE_H !== 133) throw new Error('ai-contract-review: data');
  var AI_C = ids('lgt3-b-c', 5);
  var AI_ALL = ['lgt3-b-play', 'lgt3-b-doc'].concat(AI_C, ['lgt3-b-card', 'lgt3-b-cm', 'lgt3-b-side', 'lgt3-b-moral']);
  /* paint clause k's status: -1 grey (not checked) */
  var aiClause = function (a, k, st) {
    a.text('lgt3-b-c' + k, '<span>' + AI_CL[k][0] + '</span>' + (st < 0 ? '' : '<em>' + AI_TXT[st] + '</em>'));
    tone(a, 'lgt3-b-c' + k, st < 0 ? 'gray' : AI_T[st]);
  };
  /* mode 0 = unchecked, 1 = only ok clauses checked, 2 = all checked */
  var aiDoc = function (a, mode) {
    AI_CL.forEach(function (c, k) { aiClause(a, k, mode === 0 ? -1 : mode === 1 ? (c[1] === 0 ? 0 : -1) : c[1]); });
  };
  var AI_DOC = 'lgt3-b-doc ' + AI_C.join(' ');
  var cm = function (k, v, t) { return '<div class="lgt3-cm ' + t + '"><small>' + k + '</small><b>' + v + '</b></div>'; };
  S.push({
    level: 'adv', id: 'ai-contract-review', title: 'AI Contract Review with a Playbook', pillar: 'AI', file: 'ai-review.md',
    tag: 'AI review checks each clause against the team’s <b>playbook</b>, and is trusted only after it is <b>tested</b> and a lawyer owns the result.',
    code: ai.code,
    html:
      I('lgt3-b-play', 20, 20, hd('Playbook · NDA (extract)') +
        fld('Liability', 'cap = 12 months of fees · <u>never unlimited</u>') + fld('Governing law', 'Japan · fallback: Singapore') + fld('Term', '2–5 years'), { w: 500, cls: 'card purple hidden' }) +
      I('lgt3-b-doc', 20, 150, hd('Incoming NDA · Tsuru Robotics'), { w: 500, h: 226, cls: 'card gray hidden' }) +
      AI_CL.map(function (c, k) { return I('lgt3-b-c' + k, 32, 186 + k * 36, '', { w: 476, h: 30, cls: 'lgt3-cl gray hidden' }); }).join('') +
      I('lgt3-b-card', 20, 20, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt3-b-cm', 20, 128, '<div class="lgt3-cmg">' + cm('Flagged, real issue (TP)', AI_TP, 'green') + cm('Flagged, no issue (FP)', AI_FP, 'amber') +
        cm('Missed issue (FN)', AI_FN, 'red') + cm('Correctly passed (TN)', AI_TN, 'gray') + '</div>', { w: 500, cls: 'lgt3-cmw hidden' }) +
      I('lgt3-b-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt3-b-moral', 0, 400, 800, 'AI does the first pass; a lawyer decides'),
    steps: [
      { line: ai.at('h1', 'l1'), say: 'Before any AI, the team writes a <b>playbook</b>: for each clause, the preferred position, the fallback and the red line.', run: function (a) {
        side(a, 'lgt3-b-side', 'The playbook', ['Written by senior lawyers.', 'The AI is only as good as these rules.', 'Without one, the tool can only guess.']);
        paint(a, AI_ALL, 'lgt3-b-play lgt3-b-side');
      }, wait: 3800 },
      { line: ai.at('h2', 'l2'), say: f('An NDA arrives from <b>Tsuru Robotics</b>. The tool splits it into <b>{0} clauses</b> and labels each one by type.', AI_CL.length), run: function (a) {
        aiDoc(a, 0);
        side(a, 'lgt3-b-side', 'Step 1: split and label', ['Headings, numbering and wording identify each clause.', 'Bilingual contracts must be read in both languages.', 'A clause it cannot label is itself a warning.']);
        paint(a, AI_ALL, 'lgt3-b-play ' + AI_DOC + ' lgt3-b-side');
      }, wait: 3800 },
      { line: ai.at('l3'), say: 'Each clause is compared with the playbook. The definition and the 5-year term <b>match</b>: green.', run: function (a) {
        aiDoc(a, 1);
        side(a, 'lgt3-b-side', 'Step 2: compare', ['Same meaning, not same words, counts as a match.', 'Most clauses of a standard NDA pass.']);
        paint(a, AI_ALL, 'lgt3-b-play ' + AI_DOC + ' lgt3-b-side');
      }, wait: 3600 },
      { line: ai.at('l4'), say: 'Three findings: <b>unlimited liability</b> hits a red line, Singapore law is an allowed fallback, and the residuals clause is <b>not in the playbook</b>.', run: function (a) {
        aiDoc(a, 2); a.flash('lgt3-b-c2');
        side(a, 'lgt3-b-side', 'Step 3: flag', ['Red line: must change or escalate.', 'Fallback: acceptable, note it.', 'Unknown clause: a lawyer must read it.']);
        paint(a, AI_ALL, 'lgt3-b-play ' + AI_DOC + ' lgt3-b-side');
      }, wait: 4200 },
      { line: ai.at('l4'), say: 'For the red line the tool proposes the playbook’s wording, and <b>cites the source</b> so the lawyer can check it.', run: function (a) {
        aiDoc(a, 2);
        card(a, 'lgt3-b-card', 'Suggested redline · liability', [li('<s>Liability: unlimited</s> → “Each party’s total liability is capped at the fees paid in the 12 months before the claim.”'), fld('Source', 'NDA playbook, liability clause')], 'red');
        side(a, 'lgt3-b-side', 'Grounded suggestions', ['Text comes from approved wording, not invented.', 'A suggestion with no source is not used.']);
        paint(a, AI_ALL, 'lgt3-b-card ' + AI_DOC + ' lgt3-b-side');
      }, wait: 4200 },
      { line: ai.at('h3', 'l5'), say: f('Is it good enough? The team tests it on <b>{0} clauses</b> with known answers: {1} real issues caught, {2} false alarms, <b>{3} missed</b>.', AI_SET, AI_TP, AI_FP, AI_FN), run: function (a) {
        card(a, 'lgt3-b-card', f('Test set · {0} clauses reviewed by lawyers first', AI_SET), [fld('Real issues in the set', AI_TP + AI_FN), fld('Flags raised by the tool', AI_TP + AI_FP)], 'blue');
        side(a, 'lgt3-b-side', 'Build a test set', ['Use your own past contracts.', 'Include Japanese, English and bilingual ones.', 'Lawyers agree the right answer first.']);
        paint(a, AI_ALL, 'lgt3-b-card lgt3-b-cm lgt3-b-side');
      }, wait: 4400 },
      { line: ai.at('l6'), say: f('<b>Recall {0}%</b>: of {1} real issues it caught {2}. <b>Precision {3}%</b>: of {4} flags, {2} were real.', AI_REC, AI_TP + AI_FN, AI_TP, AI_PRE, AI_TP + AI_FP), run: function (a) {
        card(a, 'lgt3-b-card', 'Two numbers', [fld('Recall = TP ÷ (TP + FN)', f('{0} ÷ {1} = {2}%', AI_TP, AI_TP + AI_FN, AI_REC), 'green'), fld('Precision = TP ÷ (TP + FP)', f('{0} ÷ {1} = {2}%', AI_TP, AI_TP + AI_FP, AI_PRE), 'amber')], 'blue');
        side(a, 'lgt3-b-side', 'Which matters more?', ['A false alarm costs a minute of a lawyer’s time.', f('A miss can cost a lawsuit: {0} misses is the real risk.', AI_FN), 'Tune for high recall.']);
        paint(a, AI_ALL, 'lgt3-b-card lgt3-b-cm lgt3-b-side');
      }, wait: 4400 },
      { line: ai.at('h4', 'l7'), say: 'So a lawyer reviews every flag and always reads an <b>always-check list</b> (liability, IP, governing law), whatever the tool says.', run: function (a) {
        card(a, 'lgt3-b-card', 'Human in the loop', [li('The tool never sends anything to the counterparty.'), li('Always-check clauses are read in full, flags or not.'), li('The reviewing lawyer’s name is on every approval.')], 'green');
        side(a, 'lgt3-b-side', 'Why', [f('{0}% recall means some misses.', AI_REC), '“No flags” must never mean “no reading”.', 'Accountability stays with a person.']);
        paint(a, AI_ALL, 'lgt3-b-card ' + AI_DOC + ' lgt3-b-side');
      }, wait: 4200 },
      { line: ai.at('l8'), say: 'Three more controls: keep contract data <b>confidential</b>, allow only <b>cited</b> suggestions, and <b>re-test</b> every new model version.', run: function (a) {
        card(a, 'lgt3-b-card', 'Controls', [fld('Confidentiality', 'no training on our data · agreed data location'), fld('Grounding', 'suggestions only from the playbook, with source'), fld('Versioning', 'same test set, every model update')], 'purple');
        side(a, 'lgt3-b-side', 'Ask the vendor', ['Where is the data stored and for how long?', 'Is it used to train models?', 'What changed in this version, and how was it tested?']);
        paint(a, AI_ALL, 'lgt3-b-card lgt3-b-side');
      }, wait: 4200 },
      { line: ai.at('h5', 'l9'), say: f('With the AI first pass an NDA takes {0} minutes instead of {1}: about <b>{2} hours</b> saved on {3} NDAs a quarter.', AI_WITH, AI_MAN, AI_SAVE_H, AI_N), run: function (a) {
        aiDoc(a, 2);
        card(a, 'lgt3-b-card', 'Value', [fld(f('{0} NDAs × ({1} − {2}) min', AI_N, AI_MAN, AI_WITH), f('≈ {0} h a quarter', AI_SAVE_H), 'green'), fld('Spent on', 'the flagged clauses and harder contracts')], 'green');
        side(a, 'lgt3-b-side', 'Remember', ['Playbook first, tool second.', 'Measure recall on your own contracts.', 'A lawyer owns every answer.']);
        paint(a, AI_ALL, 'lgt3-b-card ' + AI_DOC + ' lgt3-b-side lgt3-b-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Rules and risks ======================= */
  var rr = notes('legal-rules-risks', [
    ['h1', '# Rules around LegalTech in Japan (as of 2026)'],
    ['l1', '- General education, not legal advice'],
    ['', ''],
    ['h2', '# Who may give legal advice'],
    ['l2', '- Attorney Act, Article 72 (弁護士法72条)'],
    ['h3', '# Confidentiality'],
    ['l3', '- Client secrets in the cloud and in AI tools'],
    ['h4', '# Personal data'],
    ['l4', '- APPI (個人情報保護法)'],
    ['h5', '# E-signatures and stamp duty'],
    ['l5', '- Electronic Signature Act (電子署名法)'],
    ['h6', '# Keeping records'],
    ['l6', '- Tax and e-bookkeeping rules'],
    ['', ''],
    ['h7', '# Risk register'],
    ['l7', '- Score = likelihood × impact'],
    ['l8', '- Controls lower the score'],
    ['', ''],
    ['h8', '# Takeaway'],
    ['l9', '- Build the rules in; review them every year']
  ]);
  var RR_RULE = [['Who may advise', 'purple'], ['Confidentiality', 'blue'], ['Personal data', 'amber'], ['E-signature', 'green'], ['Records', 'gray']];
  /* [risk, likelihood, impact, likelihood after controls, impact after, control] */
  var RR = [
    ['AI tool leaks client data', 3, 5, 1, 5, 'vendor terms, encryption, no training on our data'],
    ['AI misses a key clause', 4, 4, 2, 4, 'always-check list, tested recall'],
    ['Service gives legal opinions (Art. 72)', 2, 5, 1, 5, 'lawyer review, careful product design'],
    ['E-signature evidence lost', 2, 3, 1, 3, 'store the audit trail with the file'],
    ['Renewal date missed', 3, 3, 1, 3, 'repository alerts with owners']
  ];
  var RR_B = RR.map(function (r) { return r[1] * r[2]; }), RR_A = RR.map(function (r) { return r[3] * r[4]; });
  var RR_BT = sum(RR_B), RR_AT = sum(RR_A);
  if (RR_BT !== 56 || RR_AT !== 24 || RR_B.join() !== '15,16,10,6,9') throw new Error('legal-rules-risks: data');
  var RR_N = ids('lgt3-c-n', 5), RR_D = ids('lgt3-c-d', 5);
  var RR_ALL = RR_N.concat(RR_D, ['lgt3-c-det', 'lgt3-c-grid', 'lgt3-c-list', 'lgt3-c-side', 'lgt3-c-moral']);
  var GX = 44, GY = 34, CELL = 44;
  var heat = function (s) { return s >= 15 ? 'red' : s >= 8 ? 'amber' : 'green'; };
  var gridHtml = function () {
    var out = '';
    for (var imp = 5; imp >= 1; imp--) for (var lik = 1; lik <= 5; lik++) out += '<i class="' + heat(lik * imp) + '"></i>';
    return '<div class="lgt3-grid">' + out + '</div><span class="lgt3-ax lgt3-axx">' + 'likelihood →' + '</span><span class="lgt3-ax lgt3-axy">' + 'impact ↑' + '</span>';
  };
  /* dot position for risk k: cell from (likelihood, impact); a second dot in the same cell sits to the right */
  var dotXY = function (after) {
    var seen = {};
    return RR.map(function (r, k) {
      var l = after ? r[3] : r[1], m = after ? r[4] : r[2], key = l + '-' + m;
      var n = seen[key] || 0; seen[key] = n + 1;
      return [GX + (l - 1) * CELL + 2 + n * 21, GY + (5 - m) * CELL + 11];
    });
  };
  var RR_XYB = dotXY(false), RR_XYA = dotXY(true);
  var rrDots = function (a, after) { (after ? RR_XYA : RR_XYB).forEach(function (p, k) { a.move('lgt3-c-d' + k, p[0], p[1]); }); };
  var rrList = function (a, after) {
    a.text('lgt3-c-list', hd(after ? f('After controls · total {0}', RR_AT) : f('Risk scores · total {0}', RR_BT)) + RR.map(function (r, k) {
      var s = after ? RR_A[k] : RR_B[k];
      return '<div class="lgt3-rk ' + heat(s) + '"><em>' + (k + 1) + '</em><span>' + r[0] + '</span><b>' + s + '</b></div>';
    }).join(''));
  };
  var rrRule = function (a, k, title, rows) {
    mark(a, RR_N, k < 0 ? [] : ['lgt3-c-n' + k], 'lgt1-on');
    mark(a, RR_N, k < 0 ? [] : RR_N.filter(function (n, j) { return j !== k; }), 'lgt1-dim');
    card(a, 'lgt3-c-det', title, rows, k < 0 ? 'gray' : RR_RULE[k][1]);
  };
  var RR_TOP = RR_N.join(' ') + ' lgt3-c-det lgt3-c-side';
  S.push({
    level: 'adv', id: 'legal-rules-risks', title: 'Rules and Risks Around LegalTech', pillar: 'Regulation', file: 'rules-risks.md',
    tag: 'Five rule areas shape every LegalTech product in Japan, and a <b>risk register</b> turns them into controls you can check.',
    code: rr.code,
    html: RR_RULE.map(function (r, k) { return I('lgt3-c-n' + k, 20 + k * 101, 20, '<b>' + r[0] + '</b>', { w: 95, h: 54, cls: 'lgt1-node ' + r[1] + ' hidden' }); }).join('') +
      I('lgt3-c-det', 20, 92, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt3-c-grid', 0, 0, gridHtml(), { w: 270, h: 290, cls: 'lgt3-gridw hidden' }) +
      RR.map(function (r, k) { return I('lgt3-c-d' + k, RR_XYB[k][0], RR_XYB[k][1], String(k + 1), { w: 20, h: 20, cls: 'lgt3-dot hidden' }); }).join('') +
      I('lgt3-c-list', 280, 30, '', { w: 240, cls: 'card gray hidden' }) +
      I('lgt3-c-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt3-c-moral', 0, 400, 800, 'Build the rules in; review them every year'),
    steps: [
      { line: rr.at('h1', 'l1'), say: 'Five rule areas shape LegalTech in Japan: <b>who may advise</b>, confidentiality, personal data, e-signatures and record keeping.', run: function (a) {
        rrRule(a, -1, 'Read this as a map, not legal advice', [li('Laws change: check the current text and official guidance.'), li('We describe the structure, not exact clauses.'), li('Each area becomes a design rule and a risk.')]);
        side(a, 'lgt3-c-side', 'Why builders care', ['A great tool that breaks these rules cannot be sold.', 'Buyers’ legal teams will ask about each one.']);
        paint(a, RR_ALL, RR_TOP);
      }, wait: 4000 },
      { line: rr.at('h2', 'l2'), say: '<b>Article 72</b> of the Attorney Act bars non-lawyers from handling legal matters for a fee as a business. AI services must be designed with it in mind.', run: function (a) {
        rrRule(a, 0, 'Who may give legal advice', [li('Article 72 protects the lawyers’ (弁護士) monopoly on legal work for others, for a fee.'), li('In 2023 the Ministry of Justice published guidance on how AI contract review services relate to it.'), li('Typical design: the tool supports the customer’s own legal staff; judgement stays with them or a lawyer.')]);
        side(a, 'lgt3-c-side', 'Builder questions', ['Who is the user: a company’s own legal team, or the public?', 'Does the output read like a legal opinion on a specific case?', 'Get a lawyer’s view before launch.']);
        paint(a, RR_ALL, RR_TOP);
      }, wait: 4400 },
      { line: rr.at('h3', 'l3'), say: '<b>Confidentiality</b>: lawyers owe strict secrecy to clients, and contracts hold trade secrets. Cloud and AI vendors must keep that promise too.', run: function (a) {
        rrRule(a, 1, 'Confidentiality and privilege', [li('Contract terms with the vendor: confidentiality, data location, deletion.'), li('No use of customer documents to train shared models without consent.'), li('Encryption, access by matter, audit logs.')]);
        side(a, 'lgt3-c-side', 'Common question', ['“Is our data used to train your model?”', 'Have a clear, written answer.']);
        paint(a, RR_ALL, RR_TOP);
      }, wait: 4200 },
      { line: rr.at('h4', 'l4'), say: 'Contracts and e-discovery sets are full of names and emails. Japan’s <b>APPI</b> sets rules for using, securing and transferring personal data.', run: function (a) {
        rrRule(a, 2, 'Personal data (APPI)', [li('State the purpose of use; use data only for it.'), li('Security measures and oversight of vendors who handle the data.'), li('Extra rules for giving data to third parties and for sending it abroad.')]);
        side(a, 'lgt3-c-side', 'In practice', ['Know which country your AI vendor processes data in.', 'E-discovery for a US case often moves Japanese data abroad: plan it.']);
        paint(a, RR_ALL, RR_TOP);
      }, wait: 4200 },
      { line: rr.at('h5', 'l5'), say: 'The <b>Electronic Signature Act</b> lets a qualifying e-signature support a document’s authenticity, much like a seal. Paper contracts pay <b>stamp duty</b>; e-contracts do not.', run: function (a) {
        rrRule(a, 3, 'E-signatures and stamp duty', [li('Under the Act, a qualifying electronic signature gives a presumption that the document is genuine.'), li('Government Q&As in 2020 explained when cloud signing services can qualify.'), li('Stamp duty (印紙税) applies to certain paper documents; electronic contracts are not taxed.')]);
        side(a, 'lgt3-c-side', 'Why it sells', ['Stamp duty savings are an easy business case.', 'Keep the audit trail: it is the evidence.']);
        paint(a, RR_ALL, RR_TOP);
      }, wait: 4400 },
      { line: rr.at('h6', 'l6'), say: '<b>Records</b>: tax rules require keeping contracts for years, and contracts made electronically must be kept as electronic data that can be searched.', run: function (a) {
        rrRule(a, 4, 'Keeping records', [li('Keep contracts for the period tax law requires.'), li('Electronic Books Maintenance Act (電子帳簿保存法): e-contracts kept as data, with search and integrity rules.'), li('Printing an e-contract and filing the paper is not enough.')]);
        side(a, 'lgt3-c-side', 'Design rule', ['Search by date, amount and counterparty.', 'Protect files from silent edits.']);
        paint(a, RR_ALL, RR_TOP);
      }, wait: 4200 },
      { line: rr.at('h7', 'l7'), say: f('A <b>risk register</b> scores each risk: likelihood × impact, 1 to 5 each. The top two are an AI miss ({0}) and a data leak ({1}).', RR_B[1], RR_B[0]), run: function (a) {
        rrList(a, false); rrDots(a, false);
        side(a, 'lgt3-c-side', 'Scoring', ['15 or more: red, act now.', '8 to 14: amber, plan a control.', 'Under 8: green, watch.']);
        paint(a, RR_ALL, 'lgt3-c-grid ' + RR_D.join(' ') + ' lgt3-c-list lgt3-c-side');
      }, wait: 4400 },
      { line: rr.at('l8'), say: f('Controls mostly lower the <b>likelihood</b>; the impact of a leak stays high. The total falls from {0} to <b>{1}</b>.', RR_BT, RR_AT), run: function (a) {
        rrList(a, true); rrDots(a, true);
        side(a, 'lgt3-c-side', 'Controls', RR.slice(0, 3).map(function (r, k) { return '<b>' + (k + 1) + '</b> · ' + r[5]; }));
        paint(a, RR_ALL, 'lgt3-c-grid ' + RR_D.join(' ') + ' lgt3-c-list lgt3-c-side');
      }, wait: 4400 },
      { line: rr.at('h8', 'l9'), say: '<b>Build the rules into the design</b>, keep the register alive, and review it every year as laws and guidance change.', run: function (a) {
        rrList(a, true); rrDots(a, true);
        side(a, 'lgt3-c-side', 'Remember', ['Art. 72, confidentiality, APPI, e-signature, records.', 'Score, control, re-score.', 'Write “as of” dates on every rule summary.']);
        paint(a, RR_ALL, 'lgt3-c-grid ' + RR_D.join(' ') + ' lgt3-c-list lgt3-c-side lgt3-c-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ediscovery-funnel': {
      facts: [
        ['Legal hold', 'An instruction to keep all potentially relevant data once a dispute is expected'],
        ['Custodian', 'A person whose mailbox, chats and files may hold evidence'],
        ['De-duplication', 'Removing identical copies, usually found by a hash value'],
        ['TAR', 'Technology-assisted review: a model ranks documents by likely relevance from reviewers’ decisions'],
        ['Recall / precision', 'Share of all relevant documents found / share of reviewed documents that were relevant'],
        ['Privilege log', 'A list of documents withheld as privileged, with the reason']
      ],
      pitfalls: [
        'Sending the legal hold late, after auto-delete rules have already removed evidence.',
        'Agreeing search terms without testing them on a sample.',
        'Using TAR without a documented validation, so the result cannot be defended.'
      ],
      uses: [
        'A Japanese company sued in a US court preparing its document production.',
        'An internal investigation into a whistle-blower report.',
        'A regulator’s request for documents in a competition case.'
      ],
      interview: [
        { q: 'How would you cut e-discovery review cost without missing evidence?', a: 'Shrink the set first with de-duplication, date and custodian filters and tested search terms; then use TAR so people review the highest-ranked documents; then validate with a random sample to show recall is high enough.' },
        { q: 'Why is recall the key number in document review?', a: 'The duty is to find relevant documents. Low precision only costs review time, but low recall means evidence was missed, which can lead to court problems.' }
      ]
    },
    'ai-contract-review': {
      facts: [
        ['Playbook', 'The team’s rules per clause: preferred position, fallback, red line'],
        ['Clause classification', 'Labelling each part of a contract by type, e.g. liability or governing law'],
        ['Recall', 'Real issues caught ÷ all real issues (TP ÷ (TP + FN))'],
        ['Precision', 'Real issues ÷ all flags raised (TP ÷ (TP + FP))'],
        ['Grounding', 'Making suggestions only from approved sources and citing them']
      ],
      pitfalls: [
        'Buying a tool before writing a playbook, so it has nothing to check against.',
        'Testing on the vendor’s demo contracts instead of your own, including bilingual ones.',
        'Letting “no flags” replace reading the high-risk clauses (automation bias).'
      ],
      uses: [
        'First-pass review of incoming NDAs and standard supplier contracts.',
        'Checking a batch of old contracts for a clause, such as change of control.',
        'Training junior lawyers with the flags and the playbook side by side.'
      ],
      interview: [
        { q: 'A vendor says its AI is 95% accurate. What do you ask?', a: 'Accurate on what? I ask for recall and precision on a test set of our own contracts, including Japanese and bilingual ones, how data is handled, whether it is used for training, and how each new model version is re-tested.' },
        { q: 'How do you keep a lawyer accountable when AI reviews contracts?', a: 'The tool only suggests; a named lawyer approves. High-risk clauses are always read in full, suggestions must cite the playbook, and a missed clause is treated as a finding to fix in the process.' }
      ]
    },
    'legal-rules-risks': {
      facts: [
        ['Attorney Act Art. 72', 'Bars non-lawyers from handling legal matters for others for a fee as a business'],
        ['APPI', 'Act on the Protection of Personal Information: purpose, security, third-party and cross-border rules'],
        ['Electronic Signature Act', 'Gives qualifying electronic signatures a presumption of authenticity'],
        ['Stamp duty (印紙税)', 'A tax on certain paper documents; electronic contracts are not taxed'],
        ['Electronic Books Maintenance Act', 'Rules for keeping tax records, including e-contracts, as electronic data'],
        ['Risk register', 'A list of risks with likelihood, impact, owner and controls']
      ],
      pitfalls: [
        'Launching an AI service for the public without checking it against Article 72.',
        'Printing e-contracts for filing and deleting the electronic original.',
        'Scoring risks once and never updating them as laws, guidance and the product change.'
      ],
      uses: [
        'A security and compliance questionnaire from a Japanese buyer of a LegalTech product.',
        'Designing data storage for an AI review service.',
        'A yearly risk review of the legal department’s tools.'
      ],
      interview: [
        { q: 'Which Japanese rules would you check before launching an AI contract review service?', a: 'Article 72 of the Attorney Act and the 2023 Ministry of Justice guidance on AI contract review, confidentiality duties, the APPI for personal data and cross-border transfers, and, for signing and storage features, the Electronic Signature Act and record-keeping rules. Then get a lawyer’s review.' },
        { q: 'Why do controls often lower likelihood but not impact?', a: 'Controls such as encryption or tests make a bad event less likely, but if it still happens, a client data leak is just as serious. Impact falls only when less is at stake, for example by holding less data.' }
      ]
    }
  });
})();
