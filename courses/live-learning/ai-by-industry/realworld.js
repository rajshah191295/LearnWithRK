/* AI Use Cases by Industry track — Real world (level 'pro'): running a use-case workshop with a client,
 * the post-mortem of a pilot that failed, and getting past "PoC fatigue" in the Japan market.
 * Stage is 800 x 450 px; notes panel lines are found by their exact full text (at('...')).
 * Every step calls render(a, n), which paints the complete picture for step n. Prefix: taibyindust-p-.
 * All companies, people and figures are fictional examples; every figure is computed and checked. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'taibyindust-p-';
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var scene = function (key) {
    var all = [];
    var id = function (k) { return P + key + '-' + k; };
    var ids = function (ks) { return ks.split(' ').filter(Boolean).map(id).join(' '); };
    var item = function (k, x, y, html, o) { o = o || {}; all.push(id(k)); o.cls = (o.cls || '') + ' hidden'; return I(id(k), x, y, html, o); };
    var paint = function (a, ks) {
      var on = ks.split(' ').filter(Boolean).map(id);
      var off = all.filter(function (i) { return on.indexOf(i) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
    return { id: id, ids: ids, item: item, paint: paint };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var onoff = function (a, ids, cls, on) { a[on ? 'add' : 'rm'](ids, cls); };
  var num = function (v) { return Math.round(v).toLocaleString('en-US'); };
  /* a person: initials in a coloured circle, name and role below */
  var person = function (s, k, x, y, ini, name, role, t) {
    return s.item(k, x, y, '<i class="taibyindust-p-av">' + ini + '</i><b>' + name + '</b><small>' + role + '</small>', { w: 92, cls: 'taibyindust-p-person ' + t });
  };
  var TT = ['blue', 'red', 'purple', 'green', 'amber'];

  var S = [];

  /* ======================= 1. Running a Use-Case Workshop ======================= */
  (function () {
    var s = scene('ws');
    var code = [
      '# Running a Use-Case Workshop',
      'Half a day with the people who own the problem',
      'Goal: two pilots with an owner each',
      '',
      '# Before',
      '- Agree the business goal and its KPI',
      '- Invite the frontline, IT and a sponsor',
      '',
      '# Agenda',
      '- Goals → pain points → ideas → score → owners',
      '',
      '# Diverge',
      '- Pain points from the floor, not from slides',
      '- A long list: quantity first',
      '',
      '# Converge',
      '- Merge duplicates, tag each idea with its type',
      '- Score value × feasibility, check risk',
      '',
      '# Close',
      '- Each pilot: owner, KPI, data check, date',
      '- Send the summary within a day'
    ];
    var at = finder(code, 'use-case-workshop');
    var AG = [['Goals', 30], ['Pain points', 45], ['Ideas', 45], ['Cluster', 30], ['Score', 45], ['Owners', 30]];
    var TOTAL = AG.reduce(function (t, x) { return t + x[1]; }, 0);
    /* idea funnel: raw ideas, after merging duplicates, scoring 12 or more, chosen pilots */
    var FUN = [['ideas', 24], ['after merging', 14], ['score ≥ 12', 6], ['pilots', 2]];
    /* the 24 sticky notes: type of each (index into TT), and which are kept after merging */
    var TYPE = [0, 1, 1, 0, 2, 3, 4, 1, 0, 3, 1, 4, 0, 3, 1, 4, 0, 2, 1, 3, 4, 0, 1, 3];
    var KEEP = [0, 1, 4, 5, 6, 8, 9, 11, 12, 15, 17, 19, 20, 22];
    var TOP6 = [1, 0, 6, 11, 9, 20];
    var PILOT = [1, 0];
    if (TOTAL !== 225 || TYPE.length !== FUN[0][1] || KEEP.length !== FUN[1][1] || TOP6.length !== FUN[2][1] || PILOT.length !== FUN[3][1]) throw new Error('use-case-workshop: data');
    TOP6.forEach(function (k) { if (KEEP.indexOf(k) < 0) throw new Error('use-case-workshop: top idea was merged'); });
    var html = s.item('h', 14, 4, '<div class="taibyindust-kick">Hoshino Parts · AI use-case workshop · goal: −20% scrap and downtime in 2 years</div>', { w: 772 });
    html += person(s, 'p0', 18, 30, 'KM', 'Ms Mori', 'plant head', 'amber') +
      person(s, 'p1', 18, 112, 'TA', 'Ms Abe', 'line leader', 'green') +
      person(s, 'p2', 18, 194, 'HI', 'Mr Ito', 'IT lead', 'blue') +
      person(s, 'p3', 18, 276, 'RK', 'Ren', 'facilitator', 'purple');
    html += s.item('ag', 130, 30, AG.map(function (x, k) {
      return '<span id="' + s.id('a' + k) + '" style="flex:' + x[1] + '">' + x[0] + '<small>' + x[1] + ' min</small></span>';
    }).join('') + '<em>' + TOTAL + ' min</em>', { w: 656, cls: 'taibyindust-p-agenda' });
    html += s.item('pn', 130, 84, ['scrap at welding', 'unplanned press stops', 'manual inspection', 'slow quotes'].map(function (t) {
      return '<span class="chip red">' + t + '</span>';
    }).join(' '), { w: 656, cls: 'taibyindust-p-chips' });
    html += s.item('wall', 130, 124, '<div class="taibyindust-p-wall">' + TYPE.map(function (t, k) {
      return '<i id="' + s.id('n' + k) + '" style="--k:' + k + '"></i>';
    }).join('') + '</div>', { w: 330, h: 196, cls: 'card taibyindust-card gray' });
    html += s.item('fn', 476, 124, '<div class="hd">Idea funnel</div>' + FUN.map(function (f, k) {
      return '<div class="taibyindust-p-fun" id="' + s.id('f' + k) + '"><i style="width:' + Math.round(f[1] / FUN[0][1] * 100) + '%"></i><b>' + f[1] + '</b><span>' + f[0] + '</span></div>';
    }).join(''), { w: 310, cls: 'card taibyindust-card purple' });
    html += s.item('pl', 130, 332, '<div class="taibyindust-p-pilot"><b>Weld defect detection</b><span>owner: Ms Abe · KPI: scrap rate · data check: 2 weeks</span></div>' +
      '<div class="taibyindust-p-pilot"><b>Press predictive maintenance</b><span>owner: Ms Mori · KPI: downtime h · data check: 2 weeks</span></div>', { w: 656 });
    html += s.item('m', 0, 404, '<span>Leave with two pilots, each with an owner, a KPI and a date</span>', { w: 800, cls: 'moral' });
    var render = function (a, n) {
      var on = 'h p0 p1 p2 p3';
      if (n >= 1) on += ' ag';
      if (n >= 2) on += ' pn';
      if (n >= 3) on += ' wall';
      if (n >= 4) on += ' fn';
      if (n >= 6) on += ' pl';
      if (n >= 7) on += ' m';
      s.paint(a, on);
      var stage = [0, 0, 1, 2, 3, 4, 5, 5][Math.min(n, 7)];
      AG.forEach(function (x, k) { onoff(a, s.id('a' + k), 'taibyindust-p-now', n >= 1 && k === stage); onoff(a, s.id('a' + k), 'taibyindust-p-done', n >= 1 && k < stage); });
      TYPE.forEach(function (t, k) {
        var nid = s.id('n' + k);
        tone(a, nid, n >= 4 ? TT[t] : 'gray');
        onoff(a, nid, 'taibyindust-on', n >= 3);
        onoff(a, nid, 'taibyindust-p-gone', n >= 4 && KEEP.indexOf(k) < 0);
        onoff(a, nid, 'taibyindust-p-low', n >= 5 && KEEP.indexOf(k) >= 0 && TOP6.indexOf(k) < 0);
        onoff(a, nid, 'taibyindust-p-star', n >= 6 && PILOT.indexOf(k) >= 0);
      });
      FUN.forEach(function (f, k) { onoff(a, s.id('f' + k), 'taibyindust-on', n >= [4, 4, 5, 6][k]); });
      onoff(a, s.id('p1'), 'glow', n === 2);
      onoff(a, s.id('p3'), 'glow', n === 3);
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    S.push({
      level: 'pro', id: 'use-case-workshop', title: 'Running a Use-Case Workshop', pillar: 'Workshop', file: 'use-case-workshop.md',
      tag: 'Half a day with the right people turns <b>24 ideas</b> into <b>2 pilots</b>, each with an owner, a KPI and a date.',
      code: code.join('\n'), html: html,
      steps: [
        { line: at('# Running a Use-Case Workshop', 'Half a day with the people who own the problem', 'Goal: two pilots with an owner each', '# Before', '- Agree the business goal and its KPI', '- Invite the frontline, IT and a sponsor'),
          say: 'Ren runs an AI workshop for Hoshino Parts. The goal was agreed beforehand: <b>−20% scrap and downtime</b> in two years. In the room: the sponsor, a line leader and IT.', run: go(0), wait: 4000 },
        { line: at('# Agenda', '- Goals → pain points → ideas → score → owners'),
          say: 'The agenda takes <b>' + TOTAL + ' minutes</b>: goals, pain points, ideas, clustering, scoring and owners. Ideas come <b>after</b> the pain points, never before.', run: go(1, 'ag'), wait: 3800 },
        { line: at('# Diverge', '- Pain points from the floor, not from slides'),
          say: 'Ms Abe, the line leader, names the real pains: <b>scrap at welding</b>, unplanned press stops, manual inspection, slow quotes. The frontline knows where money leaks.', run: go(2, 'pn'), wait: 4000 },
        { line: at('- A long list: quantity first'),
          say: 'Everyone writes ideas on sticky notes: <b>' + FUN[0][1] + ' ideas</b>. No judging yet; quantity first.', run: go(3, 'wall'), wait: 3400 },
        { line: at('# Converge', '- Merge duplicates, tag each idea with its type'),
          say: 'Now converge. Merge duplicates and tag each idea with its type (colour). ' + FUN[0][1] + ' ideas become <b>' + FUN[1][1] + '</b>.', run: go(4, 'fn'), wait: 3600 },
        { line: at('- Score value × feasibility, check risk'),
          say: 'Score each on value × feasibility and check risk. <b>' + FUN[2][1] + '</b> ideas score 12 or more.', run: go(5), wait: 3400 },
        { line: at('# Close', '- Each pilot: owner, KPI, data check, date'),
          say: 'Pick <b>two pilots</b>. Each leaves the room with an owner from the business, a KPI, a two-week data check and a date.', run: go(6, 'pl'), wait: 3800 },
        { line: at('- Send the summary within a day'),
          say: 'Send the summary within a day, while energy is high. Leave with two pilots, each with an <b>owner</b>, a <b>KPI</b> and a <b>date</b>.', run: go(7), wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. A Pilot That Failed ======================= */
  (function () {
    var s = scene('fp');
    var code = [
      '# A Pilot That Failed',
      'Kurenai Metals: camera inspection of parts',
      'The demo said 97% accurate',
      '',
      '# What happened on the line',
      '- 20,000 parts in a month, 100 defective',
      '- 70 caught, 30 missed, 597 false alarms',
      '',
      '# Accuracy hid the problem',
      '- Defects are rare, so accuracy looks great',
      '- Only about 1 alert in 10 was real',
      '',
      '# Root causes',
      '- No agreed success metric',
      '- Trained on one month of winter images',
      '- No owner on the line, no workflow change',
      '- Inspectors stopped trusting the alerts',
      '',
      '# Next time',
      '- Agree recall and precision targets first',
      '- Run in shadow mode across seasons',
      '- A line owner redesigns the inspection step'
    ];
    var at = finder(code, 'failed-pilot');
    var PARTS = 20000, DEF = 100, RECALL = 70, FA_RATE = 3;
    var TP = DEF * RECALL / 100, FN = DEF - TP, GOOD = PARTS - DEF, FP = GOOD * FA_RATE / 100, TN = GOOD - FP;
    var ACC = (TP + TN) / PARTS * 100, PREC = TP / (TP + FP) * 100;
    var CHECKED = [100, 78, 52, 30, 12];          /* % of alerts inspectors checked, weeks 1-5 */
    if (TP !== 70 || FN !== 30 || FP !== 597 || TN !== 19303 || ACC.toFixed(1) !== '96.9' || PREC.toFixed(1) !== '10.5') throw new Error('failed-pilot: data');
    var f1 = function (x) { return x.toFixed(1); };
    var html = s.item('h', 14, 4, '<div class="taibyindust-kick">Kurenai Metals · camera inspection pilot · post-mortem</div>', { w: 772 });
    html += s.item('demo', 14, 28, '<div class="hd">Demo day</div><b class="taibyindust-big">' + f1(ACC) + '%</b><div class="taibyindust-s">accuracy</div>', { w: 150, cls: 'card taibyindust-card green' });
    html += s.item('cm', 178, 28, '<div class="hd">One month on the line · ' + num(PARTS) + ' parts</div><div class="taibyindust-p-cm">' +
      '<span></span><b>defective</b><b>good</b>' +
      '<b>alert</b><i class="green" id="' + s.id('tp') + '">' + TP + '<small>caught</small></i><i class="red" id="' + s.id('fp') + '">' + FP + '<small>false alarms</small></i>' +
      '<b>no alert</b><i class="amber" id="' + s.id('fn') + '">' + FN + '<small>missed</small></i><i class="gray" id="' + s.id('tn') + '">' + num(TN) + '<small>correct OK</small></i>' +
      '</div>', { w: 330, cls: 'card taibyindust-card gray' });
    html += s.item('pr', 522, 28, '<div class="hd">Alerts that were real</div><div class="taibyindust-p-dots">' + range(20).map(function (k) {
      return '<i class="' + (k < 2 ? 'taibyindust-p-real' : '') + '"></i>';
    }).join('') + '</div><b class="taibyindust-big" style="--c:var(--red)">' + f1(PREC) + '%</b><span class="taibyindust-s"> precision: ' + TP + ' of ' + (TP + FP) + '</span>', { w: 264, cls: 'card taibyindust-card red' });
    html += s.item('ft', 14, 196, '<div class="hd">Alerts inspectors still checked</div><div class="taibyindust-p-weeks">' + CHECKED.map(function (v, k) {
      return '<div><i id="' + s.id('w' + k) + '" style="--v:' + v + '%"></i><span>wk ' + (k + 1) + '</span></div>';
    }).join('') + '</div>', { w: 250, cls: 'card taibyindust-card amber' });
    var CAUSES = ['No agreed success metric', 'One month of winter images', 'No line owner', 'Workflow unchanged', 'Alarm fatigue'];
    html += s.item('rc', 278, 196, '<div class="hd">Root causes</div>' + CAUSES.map(function (c, k) {
      return '<div class="taibyindust-p-cause" id="' + s.id('c' + k) + '"><i>✕</i>' + c + '</div>';
    }).join(''), { w: 240, cls: 'card taibyindust-card red' });
    html += s.item('nx', 532, 196, '<div class="hd">Next time</div><div class="taibyindust-t">• targets: recall ≥ 90%, precision ≥ 50%<br>• shadow mode across seasons<br>• line owner redesigns the step</div>', { w: 254, cls: 'card taibyindust-card green' });
    html += s.item('m', 0, 404, '<span>Pilots fail on metrics, data and ownership more often than on the model</span>', { w: 800, cls: 'moral' });
    var render = function (a, n) {
      var on = 'h demo';
      if (n >= 1) on += ' cm';
      if (n >= 3) on += ' pr';
      if (n >= 4) on += ' ft';
      if (n >= 5) on += ' rc';
      if (n >= 8) on += ' nx';
      if (n >= 9) on += ' m';
      s.paint(a, on);
      ['tp', 'fp', 'fn', 'tn'].forEach(function (k, j) { onoff(a, s.id(k), 'taibyindust-on', n >= 1 && (n >= 2 || j === 0 || j === 3)); });
      onoff(a, s.id('fp'), 'glow', n === 3);
      CHECKED.forEach(function (v, k) { onoff(a, s.id('w' + k), 'taibyindust-on', n >= 4); });
      var shownC = [0, 0, 0, 0, 0, 1, 3, 5, 5, 5][Math.min(n, 9)];
      if (n === 5) shownC = 2;
      CAUSES.forEach(function (c, k) { onoff(a, s.id('c' + k), 'taibyindust-on', k < shownC); });
      tone(a, s.id('demo'), n >= 3 ? 'gray' : 'green');
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    S.push({
      level: 'pro', id: 'failed-pilot', title: 'A Pilot That Failed', pillar: 'Post-mortem', file: 'failed-pilot.md',
      tag: 'A “97% accurate” inspection pilot was switched off after five weeks. The model was not the main problem.',
      code: code.join('\n'), html: html,
      steps: [
        { line: at('# A Pilot That Failed', 'Kurenai Metals: camera inspection of parts', 'The demo said 97% accurate'),
          say: 'Kurenai Metals piloted <b>camera inspection</b> of machined parts. On demo day the vendor showed <b>' + f1(ACC) + '% accuracy</b>. Everyone was happy.', run: go(0), wait: 3600 },
        { line: at('# What happened on the line', '- 20,000 parts in a month, 100 defective'),
          say: 'On the line, ' + num(PARTS) + ' parts went past the camera in a month. Only <b>' + DEF + '</b> were defective; ' + num(TN) + ' good parts passed correctly.', run: go(1, 'cm'), wait: 3800 },
        { line: at('- 70 caught, 30 missed, 597 false alarms'),
          say: 'The model caught <b>' + TP + '</b> defects and missed ' + FN + '. But it also raised <b>' + FP + ' false alarms</b> on good parts.', run: go(2), wait: 3600 },
        { line: at('# Accuracy hid the problem', '- Defects are rare, so accuracy looks great', '- Only about 1 alert in 10 was real'),
          say: 'Defects are rare, so accuracy looked great. But of ' + (TP + FP) + ' alerts only ' + TP + ' were real: <b>precision ' + f1(PREC) + '%</b>, about 1 in 10.', run: go(3, 'pr'), wait: 4000 },
        { line: at('- Inspectors stopped trusting the alerts'),
          say: 'Inspectors walked to the line for nine false alarms out of ten. By week 5 they checked only <b>' + CHECKED[4] + '%</b> of alerts. The pilot was switched off.', run: go(4, 'ft'), wait: 4000 },
        { line: at('# Root causes', '- No agreed success metric', '- Trained on one month of winter images'),
          say: 'The post-mortem, without blame, found the causes. Nobody had agreed <b>what success meant</b>. And the model was trained on one month of <b>winter</b> images; spring light changed the pictures.', run: go(5, 'rc'), wait: 4400 },
        { line: at('- No owner on the line, no workflow change'),
          say: 'No one on the line <b>owned</b> the pilot, and the inspection step never changed: inspectors still checked every part, so nothing was saved.', run: go(6), wait: 4000 },
        { line: at('- Inspectors stopped trusting the alerts', '# Root causes'),
          say: 'Put together: five causes, and only one of them is about the model itself. Alarm fatigue was the symptom.', run: go(7), wait: 3400 },
        { line: at('# Next time', '- Agree recall and precision targets first', '- Run in shadow mode across seasons', '- A line owner redesigns the inspection step'),
          say: 'Next time: agree <b>recall and precision targets</b> first, run in <b>shadow mode</b> (alerts logged, not acted on) across seasons, and give a line owner the job of redesigning the step.', run: go(8, 'nx'), wait: 4400 },
        { line: at('The demo said 97% accurate'),
          say: 'Pilots fail on <b>metrics, data and ownership</b> more often than on the model.', run: go(9), wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Japan: Getting Past PoC Fatigue ======================= */
  (function () {
    var s = scene('jp');
    var code = [
      '# Japan: Getting Past PoC Fatigue',
      'Many proofs of concept, few in production',
      'Called “PoC fatigue” (PoC疲れ)',
      '',
      '# Patterns often seen',
      '- Each PoC is a separate, small approval',
      '- Consensus approval (稟議) takes time',
      '- Vendors and SIers build; know-how leaves',
      '- No budget planned for production',
      '',
      '# Why adoption still grows',
      '- Labour shortage in an ageing society',
      '- Generative AI for office work',
      '',
      '# The fix',
      '- A business owner and KPI before the PoC',
      '- Go / no-go criteria agreed up front',
      '- Budget the path to production',
      '- Small start in production, with the frontline (現場)',
      '- Keep know-how in-house'
    ];
    var at = finder(code, 'japan-poc-fatigue');
    /* Yamabuki Foods (fictional): nine PoCs in two years and why eight stopped (reason index; -1 = in production) */
    var REASONS = ['no owner', 'no production budget', 'success unclear', 'data not ready'];
    var POC = [
      ['Chatbot', 0], ['Demand forecast', -1], ['Shelf camera', 3], ['Invoice reading', 1], ['Quality vision', 2],
      ['Route plan', 0], ['Recipe AI', 2], ['Churn model', 0], ['Energy saving', 1]
    ];
    var LIVE0 = POC.filter(function (p) { return p[1] < 0; }).length;
    var TALLY = REASONS.map(function (r, k) { return POC.filter(function (p) { return p[1] === k; }).length; });
    var NEXT = [3, 2];                                   /* next year: PoCs, in production */
    var R0 = Math.round(LIVE0 / POC.length * 100), R1 = Math.round(NEXT[1] / NEXT[0] * 100);
    if (POC.length !== 9 || LIVE0 !== 1 || TALLY.join() !== '3,2,2,1' || R0 !== 11 || R1 !== 67) throw new Error('japan-poc-fatigue: data');
    var html = s.item('h', 14, 4, '<div class="taibyindust-kick">Yamabuki Foods · 2 years of AI proofs of concept</div>', { w: 772 });
    html += s.item('tl', 14, 28, '<div class="taibyindust-p-tl">' + POC.map(function (p, k) {
      return '<div class="taibyindust-p-poc" id="' + s.id('q' + k) + '"><b>' + p[0] + '</b><small id="' + s.id('rs' + k) + '">' + (p[1] < 0 ? 'in production' : REASONS[p[1]]) + '</small></div>';
    }).join('') + '</div>', { w: 772, cls: 'card taibyindust-card gray' });
    html += s.item('rt', 14, 150, '<b class="taibyindust-big" style="--c:var(--red)">' + LIVE0 + ' of ' + POC.length + '</b><div class="taibyindust-s">reached production (' + R0 + '%)</div>', { w: 150, cls: 'card taibyindust-card red' });
    html += s.item('ty', 178, 150, '<div class="hd">Why they stopped</div>' + REASONS.map(function (r, k) {
      return '<div class="taibyindust-p-ty"><span>' + r + '</span><i style="width:' + TALLY[k] * 26 + 'px"></i><b>' + TALLY[k] + '</b></div>';
    }).join(''), { w: 268, cls: 'card taibyindust-card amber' });
    var PAT = ['separate small approvals', 'consensus (稟議) takes time', 'vendors build, know-how leaves', 'no production budget'];
    html += s.item('pt', 460, 150, '<div class="hd">Patterns often seen</div>' + PAT.map(function (t, k) {
      return '<div class="taibyindust-p-pat" id="' + s.id('pt' + k) + '">' + t + '</div>';
    }).join(''), { w: 326, cls: 'card taibyindust-card purple' });
    html += s.item('dr', 14, 246, '<span class="chip blue">labour shortage</span> <span class="chip green">generative AI at work</span>', { w: 150, cls: 'taibyindust-p-chips' });
    var FIX = ['owner + KPI first', 'go / no-go agreed up front', 'production budget planned', 'small start with 現場', 'know-how in-house'];
    html += s.item('fx', 460, 150, '<div class="hd">The fix</div>' + FIX.map(function (t) { return '<div class="taibyindust-p-fix">✓ ' + t + '</div>'; }).join(''), { w: 326, cls: 'card taibyindust-card green' });
    html += s.item('nx', 14, 318, '<div class="taibyindust-p-next"><b class="taibyindust-big" style="--c:var(--green)">' + NEXT[1] + ' of ' + NEXT[0] + '</b>' +
      '<span>next year: fewer PoCs, ' + R1 + '% reached production (was ' + R0 + '%)</span></div>', { w: 432, cls: 'card taibyindust-card green' });
    html += s.item('m', 0, 404, '<span>Fewer PoCs, each built to reach production</span>', { w: 800, cls: 'moral' });
    var render = function (a, n) {
      var on = 'h tl';
      if (n >= 1) on += ' rt';
      if (n >= 2) on += ' ty';
      if (n >= 3 && n < 6) on += ' pt';
      if (n >= 5) on += ' dr';
      if (n >= 6) on += ' fx';
      if (n >= 7) on += ' nx';
      if (n >= 8) on += ' m';
      s.paint(a, on);
      POC.forEach(function (p, k) {
        var q = s.id('q' + k);
        tone(a, q, n >= 1 ? (p[1] < 0 ? 'green' : 'red') : 'gray');
        onoff(a, q, 'taibyindust-on', true);
        onoff(a, s.id('rs' + k), 'taibyindust-on', n >= 2 || (n >= 1 && p[1] < 0));
      });
      PAT.forEach(function (t, k) { onoff(a, s.id('pt' + k), 'taibyindust-on', k < [0, 0, 0, 2, 4, 4][Math.min(n, 5)]); });
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    S.push({
      level: 'pro', id: 'japan-poc-fatigue', title: 'Japan: Getting Past PoC Fatigue', pillar: 'Japan', file: 'japan-poc-fatigue.md',
      tag: 'Many Japanese firms run PoC after PoC with little reaching production. Design each PoC to <b>reach production</b> from day one.',
      code: code.join('\n'), html: html,
      steps: [
        { line: at('# Japan: Getting Past PoC Fatigue', 'Many proofs of concept, few in production', 'Called “PoC fatigue” (PoC疲れ)'),
          say: 'Yamabuki Foods ran <b>' + POC.length + ' AI proofs of concept</b> in two years. Each one had a nice demo. Staff started calling it “PoC fatigue”.', run: go(0), wait: 3600 },
        { line: at('Many proofs of concept, few in production'),
          say: 'Only <b>' + LIVE0 + ' of ' + POC.length + '</b> reached production: the demand forecast. That is ' + R0 + '%.', run: go(1, 'rt'), wait: 3400 },
        { line: at('Many proofs of concept, few in production'),
          say: 'Why did the others stop? <b>No owner</b> (' + TALLY[0] + '), no budget for production (' + TALLY[1] + '), success never defined (' + TALLY[2] + '), data not ready (' + TALLY[3] + '). The models mostly worked.', run: go(2, 'ty'), wait: 4200 },
        { line: at('# Patterns often seen', '- Each PoC is a separate, small approval', '- Consensus approval (稟議) takes time'),
          say: 'Patterns often seen in Japan: a PoC is a <b>small, separate approval</b>, easy to start. Going to production needs a bigger consensus approval (<b>稟議</b>), which takes time.', run: go(3, 'pt'), wait: 4400 },
        { line: at('- Vendors and SIers build; know-how leaves', '- No budget planned for production'),
          say: 'Many firms rely on vendors and system integrators (SIers) to build, so <b>know-how leaves</b> with them. And nobody planned a budget for production.', run: go(4), wait: 4000 },
        { line: at('# Why adoption still grows', '- Labour shortage in an ageing society', '- Generative AI for office work'),
          say: 'Yet the pressure to adopt keeps growing: a <b>labour shortage</b> in an ageing society, and generative AI that helps with everyday office work.', run: go(5, 'dr'), wait: 3800 },
        { line: at('# The fix', '- A business owner and KPI before the PoC', '- Go / no-go criteria agreed up front', '- Budget the path to production', '- Small start in production, with the frontline (現場)', '- Keep know-how in-house'),
          say: 'The fix: a business <b>owner and KPI</b> before the PoC; go / no-go criteria written into the approval; a production budget planned; a <b>small start</b> in real work with the frontline; know-how kept in-house.', run: go(6, 'fx'), wait: 4800 },
        { line: at('- Go / no-go criteria agreed up front'),
          say: 'The next year Yamabuki ran only ' + NEXT[0] + ' PoCs, each built this way. <b>' + NEXT[1] + ' of ' + NEXT[0] + '</b> reached production: ' + R1 + '%.', run: go(7, 'nx'), wait: 3800 },
        { line: at('Called “PoC fatigue” (PoC疲れ)'),
          say: 'Run <b>fewer PoCs</b>, and build each one to reach production.', run: go(8), wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'use-case-workshop': {
      facts: [
        ['Sponsor', 'a senior leader who owns the goal and can approve budget'],
        ['Diverge / converge', 'first create many options without judging, then narrow them down with clear criteria'],
        ['Long list', 'every idea written down, including weak ones; merging comes later'],
        ['Use-case owner', 'a business person accountable for the KPI and the process change, not only IT'],
        ['Data check', 'a short look at the data a pilot needs, before anyone promises a result']
      ],
      pitfalls: [
        'Opening with a vendor demo, so every idea becomes “a chatbot”.',
        'Only managers in the room; the frontline who knows the pain is missing.',
        'Ending with a list of ideas but no owners, KPIs or dates.',
        'Scoring in the room without a shared definition of value and feasibility.'
      ],
      uses: [
        'Kick-off of an AI programme for a business unit.',
        'Pre-sales discovery with a new client.',
        'A yearly refresh of an AI roadmap.'
      ],
      interview: [
        { q: 'How do you stop a workshop from turning into a technology wish list?',
          a: 'Start with the business goal and the frontline’s pain points, ban tool names until ideas are scored, and make every idea say which KPI it moves.' },
        { q: 'What must exist for each pilot when the workshop ends?',
          a: 'A business owner, a KPI with a baseline, a short data check, a date for the go / no-go decision and the next meeting in the calendar.' }
      ]
    },
    'failed-pilot': {
      facts: [
        ['Recall', 'share of real defects the model catches (here 70 of 100 = 70%)'],
        ['Precision', 'share of alerts that are real (here 70 of 667 ≈ 10.5%)'],
        ['Accuracy paradox', 'when one class is rare, accuracy can be high even for a useless model'],
        ['Data drift', 'production data differs from training data, e.g. new lighting or season'],
        ['Shadow mode', 'the model runs on live data and logs its output, but nobody acts on it yet'],
        ['Blameless post-mortem', 'a review that looks for causes in the system, not someone to blame']
      ],
      pitfalls: [
        'Accepting a vendor’s accuracy figure without asking for recall and precision on your data.',
        'Testing on one short period, then meeting a new season in production.',
        'Adding alerts without changing the inspection process, so no cost is saved.',
        'Letting a pilot fade out instead of closing it with lessons learned.'
      ],
      uses: [
        'Writing pilot success criteria for a vision or fraud use case.',
        'A post-mortem template for an AI programme.',
        'Choosing a decision threshold with the people who handle alerts.'
      ],
      interview: [
        { q: 'A model is 96.9% accurate but the users hate it. What do you look at?',
          a: 'The confusion matrix: with rare defects, precision may be very low, so most alerts are false. Then the workflow: what each alert costs the user, and whether the threshold can move.' },
        { q: 'How would you restart this pilot?',
          a: 'Agree recall and precision targets with the line owner, collect images across seasons and lighting, run in shadow mode, tune the threshold, and redesign the inspection step before going live.' }
      ]
    },
    'japan-poc-fatigue': {
      facts: [
        ['PoC', 'proof of concept: a small test that a technique can work, before investing in production'],
        ['PoC fatigue (PoC疲れ)', 'a term used in Japan for many PoCs that never reach production'],
        ['稟議 (ringi)', 'a Japanese approval process where a proposal circulates for consensus and sign-off'],
        ['SIer', 'system integrator: an IT services firm that builds and runs systems for clients, widely used in Japan'],
        ['現場 (genba)', 'the frontline or workplace where the work actually happens'],
        ['Small start (スモールスタート)', 'begin in real production with a limited scope, then expand']
      ],
      pitfalls: [
        'Approving a PoC with no idea of who would pay for production.',
        'Measuring a PoC by whether the model works, not by whether the business changes.',
        'Leaving all know-how with the vendor, so each new use case starts from zero.',
        'Running many PoCs in parallel, each too small to matter.'
      ],
      uses: [
        'Writing a 稟議 that includes go / no-go criteria and a production budget.',
        'Designing a vendor contract with knowledge transfer and joint teams.',
        'Setting up an internal AI team that owns reusable data and platforms.'
      ],
      interview: [
        { q: 'A Japanese client has run eight AI PoCs and none is live. What do you propose?',
          a: 'Stop starting new PoCs. Pick one or two with a business owner and clear KPI, write go / no-go criteria and the production budget into the approval, start small in real work with the frontline, and build in-house skills alongside the vendor.' },
        { q: 'Why does consensus approval matter for AI projects?',
          a: 'Moving to production often needs a new, larger approval. If the PoC was not designed with that approval in mind (owner, numbers, risks), the project stalls after a successful demo.' }
      ]
    }
  });
})();
