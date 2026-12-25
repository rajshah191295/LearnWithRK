/* Growth & Product Analytics track: Real world lessons (level 'pro').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one paint(a, k) that sets the whole picture for step k (toolkit TGRA from core.js).
 * Every class and id starts with tgrowthanal- (CSS: realworld.css + shared pieces in core.css).
 * People, companies and figures are fictional examples; prices are example prices. Rules on rewards and
 * personal data are mentioned for awareness only: general education, not legal advice. */
(function () {
  'use strict';
  var T = window.TGRA, PFX = 'tgrowthanal-';
  var lesson = T.lesson, steps = T.steps, cell = T.cell, pct = T.pct, comma = T.comma;
  var S = [];

  /* ======================= 12. Incident: a metric drop ======================= */
  (function () {
    var L = lesson('md');
    var PL = [['iOS', 700, 690], ['Web', 500, 495], ['Android', 800, 215]];
    var LAST = PL.reduce(function (s, p) { return s + p[1]; }, 0), NOW = PL.reduce(function (s, p) { return s + p[2]; }, 0);
    var CHG = PL.map(function (p) { return Math.round(100 * (p[2] / p[1] - 1)); });
    var DB = [2010, 1985];
    var AND = [200, 15];
    if (LAST !== 2000 || NOW !== 1400 || Math.round(100 * (NOW / LAST - 1)) !== -30 || CHG.join() !== '-1,-1,-73' ||
      AND[0] + AND[1] !== PL[2][2] || (100 * (DB[1] / DB[0] - 1)).toFixed(1) !== '-1.2') throw new Error('ga-metric-drop: data');
    var Q = ['1 · Real, or tracking?', '2 · Where is it?', '3 · Since when? What changed?', '4 · Fix, then tell people'];
    var QDONE = [5, 3, 4, 7];

    S.push({
      level: 'pro', id: 'ga-metric-drop', title: 'Incident: Sign-ups Fell 30% Overnight', pillar: 'Incident', file: 'triage.py',
      tag: 'A scary drop on the dashboard is often a <b>tracking</b> problem, not a product one. Triage calmly: <b>real or tracking</b>, <b>where</b>, <b>since when</b>, then <b>fix and tell</b>.',
      code: [
        '# Monday 09:30 JST: "sign-ups -30%!" — triage',
        'LAST = {"ios": 700, "web": 500, "android": 800}',
        'NOW  = {"ios": 690, "web": 495, "android": 215}',
        'print(sum(LAST.values()), sum(NOW.values()))   # 2000 1400',
        'for p in LAST:',
        '    print(p, f"{NOW[p] / LAST[p] - 1:+.0%}")   # -1% -1% -73%',
        'ANDROID_NOW = {"5.1": 200, "5.2": 15}          # 5.2 shipped Sunday',
        'DB = {"last": 2010, "now": 1985}               # backend truth',
        'print(f"{DB[\'now\'] / DB[\'last\'] - 1:+.1%}")   # -1.2%',
        '# verdict: tracking bug in Android 5.2, not a real drop'
      ].join('\n'),
      html:
        T.kpi(L, 'al', 20, 30, 250, 'Sign-ups in analytics · Mon vs Mon', 'red', 76) +
        L.I('an', 285, 30, '<div class="hd">Android by version</div><div class="' + PFX + 'mono">v5.1 · 200<br>v5.2 · <b>15</b> <small>(released Sunday)</small></div>', { w: 255, h: 76, cls: 'card amber hidden' }) +
        Q.map(function (q, i) { return L.I('q' + i, 560, 30 + i * 44, '<span id="' + L.id('q' + i) + '-t">' + q + '</span>', { w: 220, h: 36, cls: PFX + 'chk gray hidden' }); }).join('') +
        PL.map(function (p, i) { return T.bar(L, 'p' + i, 20, 124 + i * 40, 520, p[0], 'blue', { lw: 70, vw: 150, h: 34 }); }).join('') +
        T.kpi(L, 'db', 20, 248, 250, 'Accounts in the database', 'green', 62) +
        L.I('fx', 285, 248, '<span id="' + L.id('fx') + '-t">–</span>', { w: 495, h: 62, cls: PFX + 'note purple hidden' }) +
        T.note(L, 'n', 20, 322, 760, 'gray') +
        T.moral(L, 'moral', 'Before you react to a drop, check the tracking'),
      steps: steps([
        [[0, 3], 'Monday 09:30 in Tokyo. The dashboard says sign-ups fell <b>30%</b>: 2,000 last Monday, 1,400 today. The team chat is on fire.'],
        [[0], 'Don\'t guess. Run a calm <b>triage</b>: is it real or a tracking problem? Where is it? Since when, and what changed? Then fix it and tell people.'],
        [[1, 2, 4, 5], 'Split by platform: iOS <b>−1%</b>, web <b>−1%</b>, Android <b>−73%</b>. The drop lives in one place.'],
        [[6], 'Split Android by app version: v5.1 still sends 200 sign-ups, but v5.2, released on Sunday, sends only <b>15</b>.'],
        [[7, 8], 'Compare with the source of truth: the database created <b>1,985</b> accounts today vs 2,010 last week, −1.2%. People are signing up fine.'],
        [[9], 'Verdict: a <b>tracking bug</b>. Version 5.2 renamed the sign-up event, so the tracking-plan check rejected it. No real drop.'],
        [[9], 'Fix it: ship 5.2.1 with the right event name, <b>backfill</b> the missing days from server records, and alert on event volume per app version.'],
        [[0], 'Tell people early and plainly: what happened, the impact (reports only, not users), and when the numbers will be fixed. Annotate the chart.'],
        [[0], 'Afterwards, add the case to the release checklist: every new version gets a tracking test before it ships.', 3400]
      ], function (a, k) {
        var on = ['al'];
        if (k >= 1) on.push('q0', 'q1', 'q2', 'q3');
        if (k >= 2) on.push('p0', 'p1', 'p2');
        if (k >= 3) on.push('an');
        if (k >= 4) on.push('db');
        if (k >= 6) on.push('fx');
        if (k !== 8) on.push('n');
        if (k === 8) on.push('moral');
        L.only(a, on);
        L.t(a, 'al-v', k >= 5 ? '1,400 <small>(tracking)</small>' : '2,000 → 1,400 (−30%)');
        L.tone(a, 'al', k >= 5 ? 'gray' : 'red');
        L.t(a, 'db-v', '2,010 → 1,985 (−1.2%)');
        Q.forEach(function (q, i) {
          var done = k >= QDONE[i], now = (k === 1 && i === 0) || (k === 2 && i === 1) || (k === 3 && i === 2) || (k === 4 && i === 0) || (k === 6 && i === 3);
          L.tone(a, 'q' + i, done ? 'green' : now ? 'amber' : 'gray');
          L.t(a, 'q' + i + '-t', (done ? '✓ ' : '') + q);
        });
        PL.forEach(function (p, i) {
          T.setBar(a, L, 'p' + i, p[2] / 800, comma(p[1]) + ' → ' + comma(p[2]) + ' (' + (CHG[i] < 0 ? '−' : '+') + Math.abs(CHG[i]) + '%)');
          L.tone(a, 'p' + i, i === 2 && k >= 2 ? 'red' : 'blue');
          L.on(a, 'p' + i, PFX + 'hot', i === 2 && k === 2);
        });
        if (k >= 6) L.t(a, 'fx-t', k === 6 ? '<b>Fix:</b> 5.2.1 sends <b>signed_up</b> again · backfill from server records · alert: events per version drop > 50%' :
          '<b>Message:</b> "Sign-up <i>reporting</i> on Android 5.2 broke on Sunday. Real sign-ups are normal (−1.2%). Fixed numbers by Wednesday."');
        if (k === 0) T.setNote(a, L, 'n', 'red', 'First instinct: "The new landing page broke sign-ups! Roll it back!" Resist it for ten minutes.');
        if (k === 1) T.setNote(a, L, 'n', 'amber', 'Four questions, in order. Each one is answered with a split or a second source.');
        if (k === 2) T.setNote(a, L, 'n', 'amber', 'A real product problem usually hits every platform. A drop in one platform smells like a release.');
        if (k === 3) T.setNote(a, L, 'n', 'amber', 'Since Sunday, the day v5.2 went out. Old-version users still look normal.');
        if (k === 4) T.setNote(a, L, 'n', 'green', 'Backend says normal → the users are fine, the <b>measurement</b> is broken.');
        if (k === 5) T.setNote(a, L, 'n', 'purple', 'v5.2 sends "sign_up_completed" instead of <b>signed_up</b> → rejected as an unknown event.');
        if (k === 6) T.setNote(a, L, 'n', 'purple', 'Fix the cause, repair the history, and add the alert that would have caught it on Sunday.');
        if (k === 7) T.setNote(a, L, 'n', 'blue', 'Annotate the dashboard: "Android 5.2 tracking bug, Sun–Tue, backfilled". Future readers will thank you.');
        if (k === 2) L.flash(a, 'p2');
        if (k === 4) L.flash(a, 'db');
      })
    });
  })();

  /* ======================= 13. Japan launch: a referral loop ======================= */
  (function () {
    var L = lesson('jp');
    var CH = [['LINE', 0.9, 0.25], ['Copied link', 0.3, 0.15], ['Email', 0.1, 0.05]];
    var K = CH.reduce(function (s, c) { return s + c[1] * c[2]; }, 0);
    var SEED = 10000, TOTAL = SEED / (1 - K);
    var GEN = [0, 1, 2, 3].map(function (g) { return Math.round(SEED * Math.pow(K, g)); });
    var SHOWN = 0.168, HOLD = 0.140;
    if (K.toFixed(3) !== '0.275' || Math.round(TOTAL) !== 13793 || GEN.join() !== '10000,2750,756,208' ||
      (100 * (SHOWN - HOLD)).toFixed(1) !== '2.8' || 300 * 2 !== 600) throw new Error('ga-japan-launch: data');
    var W = [110, 96, 96, 110];
    var GX = [20, 166, 312, 458];

    S.push({
      level: 'pro', id: 'ga-japan-launch', title: 'Japan Launch: Measuring a Referral Loop', pillar: 'Japan market', file: 'referral.py',
      tag: 'A referral loop grows by the <b>viral coefficient</b> k = invites × conversion. Measure it per channel, prove it with a <b>holdout</b>, and remember k < 1 <b>amplifies</b> acquisition.',
      code: [
        '# TabiLog Japan · referral loop before Golden Week',
        'CHANNELS = {          # invites per new user, invite -> sign-up',
        '    "line":  (0.9, 0.25),',
        '    "link":  (0.3, 0.15),',
        '    "email": (0.1, 0.05),',
        '}',
        'k = sum(i * c for i, c in CHANNELS.values())',
        'print(round(k, 3))                 # 0.275  (< 1: the loop fades)',
        'seed = 10_000                      # new users in April',
        'total = seed / (1 - k)             # seed + seed*k + seed*k**2 + ...',
        'print(round(total))                # 13793',
        '# holdout: 10% of new users never see the invite prompt',
        'shown, holdout = 0.168, 0.140      # share who brought a friend',
        'print(f"{shown - holdout:+.1%}")   # +2.8% (points of real effect)',
        'reward = 300 * 2                   # ¥300 credit to each side'
      ].join('\n'),
      html:
        T.head(L, 'hd', 20, 34, 460, cell(W[0], 'channel') + cell(W[1], 'invites / user', 'r') + cell(W[2], '→ sign-up', 'r') + cell(W[3], 'new / user', 'r')) +
        CH.map(function (c, i) {
          return T.row(L, 'c' + i, 20, 58 + i * 40, 460, cell(W[0], '<b>' + c[0] + '</b>') + cell(W[1], '<span id="' + L.id('c' + i) + '-i">–</span>', 'r m') +
            cell(W[2], '<span id="' + L.id('c' + i) + '-c">–</span>', 'r m') + cell(W[3], '<span id="' + L.id('c' + i) + '-k">–</span>', 'r m b'), i ? 'gray' : 'green', 34);
        }).join('') +
        T.kpi(L, 'kk', 500, 34, 280, 'Viral coefficient k', 'purple', 62) +
        L.I('ho', 500, 108, '<div class="hd">10% holdout</div><div class="' + PFX + 'mono">prompt 16.8% · holdout 14.0%<br>real effect <b>+2.8 points</b></div>', { w: 280, h: 82, cls: 'card amber hidden' }) +
        T.label(L, 'gl', 20, 184, 'New users per round of the loop') +
        GEN.map(function (g, i) {
          return L.I('g' + i, GX[i], 206, '<small>' + (i ? 'round {n}'.replace('{n}', i) : 'April') + '</small><b>' + comma(g) + '</b>', { w: 120, h: 56, cls: PFX + 'gen ' + (i ? 'purple' : 'blue') + ' hidden' });
        }).join('') +
        LL.svg([0, 1, 2].map(function (i) { return L.A('a' + i, 'M ' + (GX[i] + 122) + ' 234 L ' + (GX[i + 1] - 4) + ' 234', PFX + 'arrow purple'); }).join('')) +
        T.kpi(L, 'kt', 600, 202, 180, 'Total ≈ seed ÷ (1 − k)', 'green', 64) +
        T.note(L, 'n', 20, 282, 760, 'gray') +
        T.moral(L, 'moral', 'Measure the loop, prove it with a holdout, then scale it'),
      steps: steps([
        [[0], 'TabiLog is launching in Japan. Travel planning peaks before <b>Golden Week</b> (late April to early May), so the team wants a referral loop running in April.'],
        [[1, 2, 3, 4, 5], 'Track invites by channel. Each new user sends on average <b>0.9</b> invites by LINE, 0.3 by copied link and 0.1 by email. In Japan, LINE is where friends talk.'],
        [[1, 2, 3, 4, 5], 'Then the share of invites that become sign-ups: <b>25%</b> for LINE, 15% for links, 5% for email. A personal message from a friend converts best.'],
        [[6, 7], 'Multiply and add: 0.9 × 25% + 0.3 × 15% + 0.1 × 5% = <b>k = 0.275</b> new users per new user. That is the <b>viral coefficient</b>.'],
        [[8, 9], 'Follow the loop: 10,000 April users bring 2,750, who bring 756, who bring 208, and so on. Each round shrinks because k is below 1.'],
        [[9, 10], 'In total 10,000 ÷ (1 − 0.275) ≈ <b>13,793</b> users. A loop with k below 1 <b>amplifies</b> acquisition; it does not replace it.'],
        [[11, 12, 13], 'Is the prompt the cause? A <b>10% holdout</b> never sees it, yet 14.0% of them bring a friend anyway, vs 16.8% with the prompt. Only <b>+2.8 points</b> is new.'],
        [[14], 'Price the reward: ¥300 credit to each side is ¥600 per referral. Rewards in Japan fall under premium and advertising rules, so check the Consumer Affairs Agency\'s official guidance.'],
        [[0], 'Report k per channel every week; if a LINE preview or message change moves it, you will see it within days.', 3400]
      ], function (a, k) {
        var on = ['hd', 'c0', 'c1', 'c2'];
        if (k >= 3) on.push('kk');
        if (k >= 4) on.push('gl', 'g0', 'g1', 'g2', 'g3', 'a0', 'a1', 'a2');
        if (k >= 5) on.push('kt');
        if (k >= 6) on.push('ho');
        if (k !== 8) on.push('n');
        if (k === 8) on.push('moral');
        L.only(a, on);
        CH.forEach(function (c, i) {
          L.t(a, 'c' + i + '-i', k >= 1 ? c[1].toFixed(1) : '–');
          L.t(a, 'c' + i + '-c', k >= 2 ? pct(c[2]) : '–');
          L.t(a, 'c' + i + '-k', k >= 3 ? (c[1] * c[2]).toFixed(3) : '–');
        });
        L.t(a, 'kk-v', '0.275');
        L.t(a, 'kt-v', '≈ 13,793');
        if (k === 0) T.setNote(a, L, 'n', 'blue', 'Goal: more trip planners before the Golden Week peak, at a lower cost than paid ads. Fictional plan, example figures.');
        if (k === 1) T.setNote(a, L, 'n', 'green', 'Make the LINE share easy: one tap, a clear preview card with the trip name and dates.');
        if (k === 2) T.setNote(a, L, 'n', 'gray', 'Conversion = sign-ups from invites ÷ invites sent, tracked with an invite id in the link.');
        if (k === 3) T.setNote(a, L, 'n', 'purple', '0.225 + 0.045 + 0.005 = <b>0.275</b>. LINE alone gives over 80% of the loop.');
        if (k === 4) T.setNote(a, L, 'n', 'purple', '10,000 × 0.275 = 2,750 · × 0.275 = 756 · × 0.275 = 208 · …');
        if (k === 5) T.setNote(a, L, 'n', 'green', 'k < 1: the loop adds about 38% on top of every user you win. k > 1 would grow on its own, which is rare.');
        if (k === 6) T.setNote(a, L, 'n', 'amber', 'Without the holdout you would credit the prompt with all 16.8%. The incremental effect is what you pay for.');
        if (k === 7) T.setNote(a, L, 'n', 'red', 'Reward ¥600 per referral vs search-ads CAC of ¥3,000. Before launch, confirm the reward design with legal (general education, not legal advice).');
        if (k === 3) L.flash(a, 'kk');
        if (k === 5) L.flash(a, 'kt');
      })
    });
  })();

  /* ======================= 14. The weekly growth review ======================= */
  (function () {
    var L = lesson('wr');
    var W11 = [5000, 0.80, 0.30], W12 = [5250, 0.80, 0.30];
    var ns = function (w) { return Math.round(w[0] * w[1] * w[2]); };
    var GUARD = [0.040, 0.065, 0.05];
    var IDEAS = [['Invite prompt after save', 7, 8, 8], ['LINE share card preview', 8, 7, 6], ['Daily push reminder', 6, 5, 9], ['New onboarding', 9, 4, 3]];
    var ICE = IDEAS.map(function (d) { return d[1] * d[2] * d[3]; });
    if (ns(W11) !== 1200 || ns(W12) !== 1260 || !(GUARD[1] > GUARD[2]) || ICE.join() !== '448,336,270,108') throw new Error('ga-weekly-review: data');
    var IN = [['i0', 'Active planners', '5,000 → 5,250', '+5%'], ['i1', 'Trips per planner', '0.80 → 0.80', '±0'], ['i2', 'Share rate', '30% → 30%', '±0']];
    var W = [208, 34, 34, 34, 64];

    S.push({
      level: 'pro', id: 'ga-weekly-review', title: 'Running the Weekly Growth Review', pillar: 'Operating rhythm', file: 'weekly_review.py',
      tag: 'Every week: explain the North Star through its <b>inputs</b>, check the <b>guardrails</b>, pick the next experiments with a simple <b>score</b>, and <b>write the decision down</b>.',
      code: [
        '# Weekly growth review · week 12 vs week 11',
        'W11 = {"planners": 5000, "trips_pp": 0.80, "share": 0.30}',
        'W12 = {"planners": 5250, "trips_pp": 0.80, "share": 0.30}',
        'def north_star(w): return w["planners"] * w["trips_pp"] * w["share"]',
        'print(round(north_star(W11)), round(north_star(W12)))   # 1200 1260',
        'GUARD = {"push_optout": (0.040, 0.065, 0.05)}   # last, now, limit',
        'for g, (last, now, limit) in GUARD.items():',
        '    print(g, "BREACH" if now > limit else "ok")  # push_optout BREACH',
        'IDEAS = {                      # impact, confidence, ease (1-10)',
        '    "invite prompt after save": (7, 8, 8),',
        '    "LINE share card preview":  (8, 7, 6),',
        '    "daily push reminder":      (6, 5, 9),',
        '    "new onboarding":           (9, 4, 3),',
        '}',
        'ice = {k: i * c * e for k, (i, c, e) in IDEAS.items()}',
        'print(max(ice, key=ice.get), ice)   # invite prompt after save: 448'
      ].join('\n'),
      html:
        T.kpi(L, 'ns', 20, 30, 200, 'North Star · shared trips', 'blue', 70) +
        IN.map(function (n, i) {
          return L.I(n[0], 232 + i * 184, 30, '<i>' + n[1] + '</i><b>' + n[2] + '</b><small>' + n[3] + '</small>', { w: 172, h: 70, cls: PFX + 'kpi ' + PFX + 'inp gray hidden' });
        }).join('') +
        L.I('g0', 20, 114, '<b class="' + PFX + 'bl" style="width:104px">Push opt-out</b><span class="' + PFX + 'bt ' + PFX + 'lim"><i id="' + L.id('g0') + '-f"></i></span><b class="' + PFX + 'bv" id="' + L.id('g0') + '-v" style="min-width:120px">–</b>', { w: 370, h: 40, cls: PFX + 'bar gray hidden' }) +
        L.I('g1', 410, 114, '<b class="' + PFX + 'bl" style="width:104px">Crash-free</b><span class="' + PFX + 'bt"><i id="' + L.id('g1') + '-f"></i></span><b class="' + PFX + 'bv" id="' + L.id('g1') + '-v" style="min-width:120px">–</b>', { w: 370, h: 40, cls: PFX + 'bar green hidden' }) +
        L.I('ann', 20, 162, 'Chart note · Tue: daily push campaign started', { cls: PFX + 'ann hidden' }) +
        T.head(L, 'hd', 20, 200, 470, cell(W[0], 'idea') + cell(W[1], 'I', 'r') + cell(W[2], 'C', 'r') + cell(W[3], 'E', 'r') + cell(W[4], 'ICE', 'r')) +
        IDEAS.map(function (d, i) {
          return T.row(L, 'r' + i, 20, 224 + i * 36, 470, cell(W[0], d[0]) + cell(W[1], String(d[1]), 'r m') + cell(W[2], String(d[2]), 'r m') + cell(W[3], String(d[3]), 'r m') +
            cell(W[4], '<span id="' + L.id('r' + i) + '-s">–</span>', 'r m b'), 'gray', 30);
        }).join('') +
        T.note(L, 'n', 510, 200, 270, 'gray') +
        T.moral(L, 'moral', 'Explain the number, respect the guardrails, decide and write it down'),
      steps: steps([
        [[0, 1, 2, 3, 4], 'Monday growth review. The North Star rose from <b>1,200</b> to <b>1,260</b> shared trips: +5%. Good news?'],
        [[1, 2, 3], 'Explain it with the inputs: active planners +5% (5,000 → 5,250), while trips per planner and the share rate are flat. All the growth came from reach.'],
        [[5, 6, 7], 'Now the guardrails. Push opt-out jumped from 4.0% to <b>6.5%</b>, over its 5% limit. Crash-free sessions are fine.'],
        [[5], 'The chart note explains it: a <b>daily push campaign</b> started on Tuesday. It pulled people back, and pushed others to turn notifications off.'],
        [[8, 9, 10, 11, 12, 13], 'Next, choose what to try. Score each idea for <b>impact</b>, <b>confidence</b> and <b>ease</b> from 1 to 10.'],
        [[14, 15], 'ICE = I × C × E. The invite prompt after saving a trip scores <b>448</b>, the LINE share card 336, daily push 270, the new onboarding 108.'],
        [[11], 'ICE is a rough sorting tool, not a precise truth. The daily push scores well on ease but breaks a guardrail, so it is out.'],
        [[15], 'Write the decision down: pause the daily push, A/B test the invite prompt (owner: Mei, readout in two weeks), re-check opt-outs next Monday.'],
        [[0], 'Same agenda every week: North Star, inputs, guardrails, experiments, decisions. Thirty minutes, written notes.', 3400]
      ], function (a, k) {
        var on = ['ns'];
        if (k >= 1) on.push('i0', 'i1', 'i2');
        if (k >= 2) on.push('g0', 'g1');
        if (k >= 3) on.push('ann');
        if (k >= 4) on.push('hd', 'r0', 'r1', 'r2', 'r3');
        if (k >= 1 && k !== 8) on.push('n');
        if (k === 8) on.push('moral');
        L.only(a, on);
        L.t(a, 'ns-v', '1,200 → 1,260');
        L.tone(a, 'i0', k >= 1 ? 'green' : 'gray');
        L.on(a, 'i0', 'glow', k === 1);
        T.setBar(a, L, 'g0', 0.065 / 0.10, '4.0% → 6.5%');
        L.tone(a, 'g0', 'red');
        L.on(a, 'g0', PFX + 'hot', k === 2 || k === 3);
        T.setBar(a, L, 'g1', 0.995, '99.5% · ok');
        IDEAS.forEach(function (d, i) {
          L.t(a, 'r' + i + '-s', k >= 5 ? String(ICE[i]) : '–');
          L.tone(a, 'r' + i, k >= 5 && i === 0 ? 'green' : k >= 6 && i === 2 ? 'red' : 'gray');
          L.on(a, 'r' + i, PFX + 'off', k >= 6 && i === 2);
        });
        if (k === 1) T.setNote(a, L, 'n', 'green', '5,250 × 0.80 × 30% = <b>1,260</b>. Reach did all the work this week.');
        if (k === 2) T.setNote(a, L, 'n', 'red', 'Limit 5%, now <b>6.5%</b>: a guardrail breach must be discussed before any celebration.');
        if (k === 3) T.setNote(a, L, 'n', 'amber', 'Reach went up because of the pushes; opt-outs went up for the same reason. Growth with a cost.');
        if (k === 4) T.setNote(a, L, 'n', 'gray', 'Impact: how much could it move an input? Confidence: how sure are we? Ease: how cheap is it to try?');
        if (k === 5) T.setNote(a, L, 'n', 'green', '7 × 8 × 8 = <b>448</b> · 8 × 7 × 6 = 336 · 6 × 5 × 9 = 270 · 9 × 4 × 3 = 108');
        if (k === 6) T.setNote(a, L, 'n', 'red', 'Guardrails beat scores: an idea that hurts users is dropped, however easy.');
        if (k === 7) T.setNote(a, L, 'n', 'purple', '<b>Decision log · week 12</b><br>1. Pause daily push<br>2. A/B test invite prompt · Mei · 2 weeks<br>3. Re-check opt-out next Monday');
        if (k === 5) L.flash(a, 'r0');
      })
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ga-metric-drop': {
      facts: [['Triage', 'Sort a problem fast: real or measurement, where, since when, what changed'], ['Source of truth', 'A second, independent count such as the accounts table'],
        ['Backfill', 'Re-loading missed or wrong history once the bug is fixed'], ['Annotation', 'A note on a chart that explains a known break in the data']],
      pitfalls: ['Rolling back a product change before checking the tracking.', 'Fixing the bug but leaving the broken days in the chart without a note.',
        'Telling stakeholders nothing until the full root cause is known.'],
      uses: ['On-call style checks for analytics teams after each app release.', 'Volume alerts per platform and app version on key events.'],
      interview: [{ q: 'A key metric drops 30% overnight. Walk me through your first hour.', a: 'Check whether it is real: compare with an independent source. Segment by platform, version, country and channel to find where. Line it up with releases and campaigns. Then fix, backfill, annotate and send a short, plain update.' }]
    },
    'ga-japan-launch': {
      facts: [['Viral coefficient k', 'New users each new user brings: invites per user × invite conversion'], ['Holdout group', 'Users kept away from a feature to measure its real effect'],
        ['Incremental effect', 'The part of a result caused by the change, beyond what would happen anyway'], ['Golden Week', 'A cluster of Japanese public holidays from late April to early May, a peak travel time']],
      pitfalls: ['Crediting the referral program with users who would have joined anyway.', 'Assuming k > 1 and planning budgets on runaway growth.',
        'Designing rewards without checking local rules on premiums and advertising.'],
      uses: ['Planning a launch around seasonal peaks such as Golden Week or year-end holidays.', 'Choosing share channels that fit local habits, such as LINE in Japan.'],
      interview: [{ q: 'Your referral program shows 16.8% of users referring a friend. Is that its effect?', a: 'Not necessarily. Compare with a holdout that never saw the prompt. If 14.0% refer anyway, only 2.8 points are incremental, and that is what the reward cost should be judged against.' }]
    },
    'ga-weekly-review': {
      facts: [['Metric tree', 'North Star at the top, input metrics below, guardrails beside'], ['ICE score', 'Impact × Confidence × Ease, a quick way to sort ideas'],
        ['Guardrail breach', 'A protected metric crossed its limit; it must be discussed first'], ['Decision log', 'A dated, written record of what was decided, by whom, and when to re-check']],
      pitfalls: ['Celebrating the North Star without asking which input moved it.', 'Treating ICE scores as exact and arguing over single points.',
        'Ending the meeting without owners and dates.'],
      uses: ['Weekly growth meetings in product teams.', 'Quarterly planning that rolls up the weekly decisions.'],
      interview: [{ q: 'How would you run a weekly growth meeting?', a: 'Fixed agenda: North Star and its inputs, guardrails, experiment results, then new experiments ranked by a simple score, ending with written decisions, owners and dates.' }]
    }
  });
})();
