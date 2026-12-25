/* UX Design Basics track: Real-world lessons (level 'pro'): a sign-up form case for a Japanese client,
 * prioritising findings with stakeholders, designing for users in Japan. Same conventions as core.js
 * (notes keys, cumulative steps, checked data, uxb prefix; level styles in realworld.css).
 * Japan facts are general education; check the official source. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* f('Text {0} and {1}', x, y): fill numbered holes (keeps whole sentences together for translation) */
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* notes(name, [[key, line], ...]) -> { code, at(key...) } : at() throws if a key is missing */
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  var FIG = '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="uxb-fb" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="uxb-fh" cx="32" cy="20" r="14"/>' +
    '<circle class="uxb-fe" cx="27" cy="18.5" r="1.8"/><circle class="uxb-fe" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="uxb-fm uxb-fm0" d="M27 26.5 L37 26.5"/>' +
    '<path class="uxb-fm uxb-fm1" d="M26 25 Q32 31 38 25"/>' +
    '<path class="uxb-fm uxb-fm2" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + role + '</small>', { w: 64, cls: 'uxb-fig ' + cls });
  };
  var mood = function (a, id, m) { a.rm(id, 'uxb-hap uxb-sad'); if (m) a.add(id, 'uxb-' + m); };
  var pct = function (n, d) { return Math.round(n / d * 100); };

  var S = [];

  /* ======================= 10. Case: A Sign-up Form That Leaks ======================= */
  var cN = notes('ux-form-case', [
    ['t', '# Case: Tsubame Fitness sign-up'],
    ['i', 'Client: online membership sign-up loses people'],
    ['b0', ''],
    ['h1', '# 1. Find the leak'],
    ['l1', '- Funnel: visit → start → address step → paid'],
    ['l2', '- Biggest drop = where to look first'],
    ['b1', ''],
    ['h2', '# 2. Watch 5 users on that step'],
    ['w1', '- Postal code with a hyphen is rejected'],
    ['w2', '- Full-width digits are rejected'],
    ['w3', '- Furigana accepted only in katakana'],
    ['w4', '- Full address typed by hand'],
    ['b2', ''],
    ['h3', '# 3. Fix'],
    ['f1', '- Accept both widths and hyphens; convert quietly'],
    ['f2', '- Postal code fills prefecture and city'],
    ['f3', '- Check each field as people type'],
    ['b3', ''],
    ['h4', '# 4. Measure again'],
    ['m1', '- Same funnel, same period length'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['k1', '- Fit the form to how people write their data']
  ]);
  var C_STAGES = ['Visited sign-up', 'Started form', 'Finished address', 'Paid'];
  var C_BEFORE = [8000, 5200, 2340, 2106], C_AFTER = [8000, 5200, 3380, 3042];
  var C_STUCK = [['Hyphen in postal code rejected', 4], ['Full-width digits rejected', 3], ['Furigana only in katakana', 2]];
  var C_TESTERS = 5;
  var rate1 = function (n, d) { return (n / d * 100).toFixed(1); };
  var C_DROP = C_BEFORE.slice(1).map(function (v, k) { return pct(v, C_BEFORE[k]); });
  if (C_DROP.join(',') !== '65,45,90' || pct(C_AFTER[2], C_AFTER[1]) !== 65 || rate1(C_BEFORE[3], C_BEFORE[0]) !== '26.3' || rate1(C_AFTER[3], C_AFTER[0]) !== '38.0') throw new Error('ux-form-case: data drifted');
  var cBar = function (k, v) { return pct(v, C_BEFORE[0]) + '%'; };
  S.push({
    level: 'pro', id: 'ux-form-case', title: 'Case: A Sign-up Form That Leaks', pillar: 'Client case', file: 'form-case.md',
    tag: 'Use the <b>funnel</b> to find the leak, <b>watch five users</b> on that step, fix the Japan-specific input rules, measure again.',
    code: cN.code,
    html:
      I('uxb4-c-fun', 20, 16, '<div class="hd">Sign-up funnel · last 30 days</div>' + C_STAGES.map(function (s, k) {
        return '<div class="uxb-brow" id="uxb4-c-r' + k + '"><span>' + s + '</span><div class="uxb-track"><i class="uxb-fill" id="uxb4-c-b' + k + '"></i></div><b id="uxb4-c-v' + k + '">' + C_BEFORE[k].toLocaleString('en-US') + '</b></div>';
      }).join('') + '<div class="uxb-cap" id="uxb4-c-cap">' + f('Paid ÷ visited = {0}%', rate1(C_BEFORE[3], C_BEFORE[0])) + '</div>', { w: 370, cls: 'card gray hidden' }) +
      I('uxb4-c-drop', 20, 176, f('Only {0}% of starters finish the address step', C_DROP[1]), { w: 370, cls: 'uxb-tag red hidden' }) +
      I('uxb4-c-test', 20, 222, '<div class="hd">' + f('Test with {0} users', C_TESTERS) + '</div>' + C_STUCK.map(function (s, k) {
        return '<div class="uxb-row uxb-off" id="uxb4-c-s' + k + '"><span>' + s[0] + '</span><b>' + s[1] + '/' + C_TESTERS + '</b></div>';
      }).join('') + '<div class="uxb-row uxb-off" id="uxb4-c-s3"><span>Address typed by hand</span><b>5/5</b></div>', { w: 370, cls: 'card amber hidden' }) +
      I('uxb4-c-ph', 556, 16, '<div class="uxb-ph-t">会員登録 2/3</div>' +
        '<div class="uxb-ph-l">フリガナ（セイ・メイ）</div><div class="uxb-ph-in" id="uxb4-c-i0">つばめ はなこ</div><div class="uxb-ph-msg uxb-off" id="uxb4-c-m0">全角カタカナで入力してください</div>' +
        '<div class="uxb-ph-l">郵便番号</div><div class="uxb-ph-in" id="uxb4-c-i1">150-0001</div><div class="uxb-ph-msg uxb-off" id="uxb4-c-m1">ハイフンなしで入力してください</div>' +
        '<div class="uxb-ph-l">住所</div><div class="uxb-ph-in" id="uxb4-c-i2">（手入力）</div>' +
        '<div class="uxb-ph-l">電話番号</div><div class="uxb-ph-in" id="uxb4-c-i3">０９０１２３４５６７８</div><div class="uxb-ph-msg uxb-off" id="uxb4-c-m3">半角数字で入力してください</div>' +
        '<div class="uxb-ph-btn">次へ</div>', { w: 224, cls: 'uxb-phone hidden' }) +
      I('uxb4-c-t0', 400, 66, 'Hiragana rejected', { w: 146, cls: 'uxb-tag red hidden' }) +
      I('uxb4-c-t1', 400, 128, 'Hyphen rejected', { w: 146, cls: 'uxb-tag red hidden' }) +
      I('uxb4-c-t2', 400, 180, 'No address lookup', { w: 146, cls: 'uxb-tag red hidden' }) +
      I('uxb4-c-t3', 400, 236, 'Full-width rejected', { w: 146, cls: 'uxb-tag red hidden' }) +
      moral('uxb4-c-moral', 'Fit the form to how people write their data'),
    steps: [
      { line: cN.at('t', 'i', 'h1', 'l1'), say: f('Tsubame Fitness, a gym chain, asks why online sign-ups are low. The <b>funnel</b>: {0} visits, {1} paid.', C_BEFORE[0].toLocaleString('en-US'), C_BEFORE[3].toLocaleString('en-US')), run: function (a) {
        a.show('uxb4-c-fun');
        C_BEFORE.forEach(function (v, k) { a.later(150 * k, function () { a.css('uxb4-c-b' + k, 'width', cBar(k, v)); }); });
      }, wait: 3800 },
      { line: cN.at('l2'), say: f('The biggest drop is the <b>address step</b>: only {0}% of people who start get past it. Start there, not with the home page.', C_DROP[1]), run: function (a) {
        a.show('uxb4-c-drop'); a.css('uxb4-c-b2', '--c', 'var(--red)'); a.flash('uxb4-c-drop');
      }, wait: 3800 },
      { line: cN.at('h2'), say: f('The team watches <b>{0} users</b> fill in that step on their own phones. This is the screen they see.', C_TESTERS), run: function (a) {
        a.show('uxb4-c-ph uxb4-c-test'); a.flash('uxb4-c-ph');
      }, wait: 3600 },
      { line: cN.at('w1'), say: f('{0} of {1} type the postal code <b>with a hyphen</b>, as it is usually written (150-0001). The form rejects it.', C_STUCK[0][1], C_TESTERS), run: function (a) {
        a.show('uxb4-c-t1'); a.add('uxb4-c-i1', 'uxb-err'); a.rm('uxb4-c-m1 uxb4-c-s0', 'uxb-off'); a.flash('uxb4-c-t1');
      }, wait: 3800 },
      { line: cN.at('w2', 'w3'), say: f('Phone numbers typed in <b>full-width</b> digits fail ({0} of {1}), and furigana in hiragana fails ({2} of {1}). The rules serve the database, not people.', C_STUCK[1][1], C_TESTERS, C_STUCK[2][1]), run: function (a) {
        a.show('uxb4-c-t0 uxb4-c-t3'); a.add('uxb4-c-i0 uxb4-c-i3', 'uxb-err'); a.rm('uxb4-c-m0 uxb4-c-m3 uxb4-c-s1 uxb4-c-s2', 'uxb-off');
      }, wait: 4000 },
      { line: cN.at('w4'), say: 'Everyone types the full address by hand, even though the <b>postal code</b> already tells the prefecture and city.', run: function (a) {
        a.show('uxb4-c-t2'); a.rm('uxb4-c-s3', 'uxb-off'); a.flash('uxb4-c-t2');
      }, wait: 3600 },
      { line: cN.at('h3', 'f1', 'f2', 'f3'), say: 'Fixes: accept both widths, hyphens and hiragana and <b>convert them quietly</b>; fill the address from the postal code; check fields as people type.', run: function (a) {
        a.rm('uxb4-c-i0 uxb4-c-i1 uxb4-c-i3', 'uxb-err'); a.add('uxb4-c-i0 uxb4-c-i1 uxb4-c-i2 uxb4-c-i3', 'uxb-ok');
        a.add('uxb4-c-m0 uxb4-c-m1 uxb4-c-m3', 'uxb-off');
        a.text('uxb4-c-i0', 'ツバメ ハナコ'); a.text('uxb4-c-i2', '東京都渋谷区…（自動入力）'); a.text('uxb4-c-i3', '09012345678');
        a.text('uxb4-c-t0', 'Converted to katakana'); a.text('uxb4-c-t1', 'Hyphen accepted'); a.text('uxb4-c-t2', 'Filled from postal code'); a.text('uxb4-c-t3', 'Converted to half-width');
        tone(a, 'uxb4-c-t0 uxb4-c-t1 uxb4-c-t2 uxb4-c-t3', 'green');
      }, wait: 4200 },
      { line: cN.at('h4', 'm1'), say: f('A month later the address step keeps <b>{0}%</b> instead of {1}%. Paid ÷ visited rises from {2}% to <b>{3}%</b>.', pct(C_AFTER[2], C_AFTER[1]), C_DROP[1], rate1(C_BEFORE[3], C_BEFORE[0]), rate1(C_AFTER[3], C_AFTER[0])), run: function (a) {
        a.hide('uxb4-c-drop'); a.css('uxb4-c-b2', '--c', 'var(--green)');
        C_AFTER.forEach(function (v, k) { a.css('uxb4-c-b' + k, 'width', cBar(k, v)); a.text('uxb4-c-v' + k, v.toLocaleString('en-US')); });
        a.set('uxb4-c-cap', f('Paid ÷ visited = {0}% → {1}%', rate1(C_BEFORE[3], C_BEFORE[0]), rate1(C_AFTER[3], C_AFTER[0])));
        tone(a, 'uxb4-c-fun', 'green');
      }, wait: 4200 },
      { line: cN.at('h5', 'k1'), say: 'Fit the form to how people <b>write their data</b>, not to how the database stores it.', run: function (a) {
        a.show('uxb4-c-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 11. Case: Prioritising Findings ======================= */
  var pN = notes('ux-prioritise', [
    ['t', '# Case: Hoshino Travel test results'],
    ['i', 'Six findings, one sprint: what first?'],
    ['b0', ''],
    ['h1', '# Score each finding'],
    ['s1', '- Score = users affected (of 5) × severity (1–4)'],
    ['s2', '- Add effort: S, M or L'],
    ['b1', ''],
    ['h2', '# Impact / effort matrix'],
    ['q1', '- Quick wins: high score, small effort → now'],
    ['q2', '- Big bets: high score, more effort → plan'],
    ['q3', '- Later: low score'],
    ['b2', ''],
    ['h3', '# Work with stakeholders'],
    ['w1', '- Answer opinions with evidence and an offer to test'],
    ['w2', '- Nemawashi: brief key people before the meeting'],
    ['w3', '- Report: top 3 issues, short video clips, quotes'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', '- Fix what hurts most users first, and show why']
  ]);
  /* [finding, users affected of 5, severity 1-4, effort] */
  var P_F = [
    ['Total price shown only at the end', 5, 3, 'M'],
    ['Date picker hard to use on phones', 4, 3, 'S'],
    ['Error codes instead of messages', 3, 3, 'S'],
    ['Card form clears on error', 2, 4, 'S'],
    ['Search filters hard to find', 3, 2, 'L'],
    ['Home banner ignored', 2, 1, 'M']
  ];
  var P_HIGH = 8;
  var P_SC = P_F.map(function (p) { return p[1] * p[2]; });
  var P_Q = P_F.map(function (p, k) { return P_SC[k] >= P_HIGH ? (p[3] === 'S' ? 'win' : 'bet') : 'later'; });
  if (P_SC.join(',') !== '15,12,9,8,6,2' || P_Q.join(',') !== 'bet,win,win,win,later,later') throw new Error('ux-prioritise: data drifted');
  /* chip positions inside the matrix (quadrant + slot) */
  var P_POS = { win: [[412, 64], [412, 104], [412, 144]], bet: [[600, 64]], later: [[600, 236], [600, 276]] };
  var pSlot = function (k) { var q = P_Q[k], n = 0; for (var j = 0; j < k; j++) if (P_Q[j] === q) n++; return P_POS[q][n]; };
  S.push({
    level: 'pro', id: 'ux-prioritise', title: 'Case: Prioritising Findings', pillar: 'Stakeholders', file: 'prioritise.md',
    tag: 'Score findings by <b>users affected × severity</b>, place them on an <b>impact/effort</b> matrix, and win support with evidence.',
    code: pN.code,
    html:
      I('uxb4-p-list', 20, 16, '<div class="hd">Findings · 5 users tested</div>' + P_F.map(function (p, k) {
        return '<div class="uxb4-f" id="uxb4-p-r' + k + '"><span>' + p[0] + '</span><em>' + p[1] + '×' + p[2] + '</em><b class="uxb-off" id="uxb4-p-s' + k + '">' + P_SC[k] + '</b><i>' + p[3] + '</i></div>';
      }).join(''), { w: 364, cls: 'card gray hidden' }) +
      I('uxb4-p-mx', 400, 16, '<div class="uxb4-q uxb4-qw"><span>Quick wins</span></div><div class="uxb4-q uxb4-qb"><span>Big bets</span></div>' +
        '<div class="uxb4-q uxb4-qf"><span>Fill-ins</span></div><div class="uxb4-q uxb4-ql"><span>Later</span></div>' +
        '<div class="uxb4-ax uxb4-axx">effort →</div><div class="uxb4-ax uxb4-axy">score ↑</div>', { w: 380, h: 340, cls: 'uxb4-mx hidden' }) +
      P_F.map(function (p, k) {
        var s = pSlot(k);
        return I('uxb4-p-c' + k, s[0], s[1], p[0], { w: 168, cls: 'uxb4-chip hidden' });
      }).join('') +
      I('uxb4-p-dir', 20, 262, '<div class="hd">Director: “Redesign the home banner first!”</div><div class="uxb-cap" id="uxb4-p-dirt">Data: 2 of 5 users noticed it; it blocked no one.</div>', { w: 364, cls: 'card amber hidden' }) +
      I('uxb4-p-nema', 20, 340, '<span class="chip purple">Nemawashi: 1:1 briefings before the meeting</span>', { w: 364, cls: 'hidden' }) +
      moral('uxb4-p-moral', 'Fix what hurts most users first, and show why'),
    steps: [
      { line: pN.at('t', 'i'), say: 'Hoshino Travel tested its booking site with five users. There are <b>six findings</b> and one two-week sprint.', run: function (a) {
        a.show('uxb4-p-list'); a.flash('uxb4-p-list');
      }, wait: 3400 },
      { line: pN.at('h1', 's1'), say: f('Score each one: <b>users affected × severity</b>. The total price shown only at the end hits all five users: 5 × 3 = <b>{0}</b>.', P_SC[0]), run: function (a) {
        P_F.forEach(function (p, k) { a.later(120 * k, function () { a.rm('uxb4-p-s' + k, 'uxb-off'); }); });
      }, wait: 3800 },
      { line: pN.at('s2', 'h2'), say: 'Add the <b>effort</b> from the developers, then place each finding on an <b>impact / effort</b> matrix.', run: function (a) {
        a.show('uxb4-p-mx');
        P_F.forEach(function (p, k) { a.later(120 * k, function () { a.show('uxb4-p-c' + k); }); });
      }, wait: 3800 },
      { line: pN.at('q1'), say: f('<b>Quick wins</b>: three findings score {0} or more and are small. They go into this sprint.', P_HIGH), run: function (a) {
        a.add('uxb4-p-c1 uxb4-p-c2 uxb4-p-c3', 'uxb4-go'); a.add('uxb4-p-r1 uxb4-p-r2 uxb4-p-r3', 'uxb4-on');
      }, wait: 3600 },
      { line: pN.at('q2'), say: 'The <b>big bet</b>: showing the full price early touches pricing rules and back-end work. Plan it as its own project.', run: function (a) {
        a.add('uxb4-p-c0', 'uxb4-plan'); a.flash('uxb4-p-c0');
      }, wait: 3600 },
      { line: pN.at('q3', 'w1'), say: 'The director wants the <b>home banner</b> first. It sits in “Later”. Answer with the evidence, and offer to test a new banner in the next round.', run: function (a) {
        a.show('uxb4-p-dir'); a.add('uxb4-p-c5', 'uxb4-hot'); a.flash('uxb4-p-c5');
      }, wait: 4000 },
      { line: pN.at('w2'), say: 'In many Japanese companies, decisions are prepared before the meeting. <b>Nemawashi</b>: brief the director and key people one by one first.', run: function (a) {
        a.show('uxb4-p-nema'); a.text('uxb4-p-dirt', 'Briefed 1:1 with clips: agrees to test the banner later.'); tone(a, 'uxb4-p-dir', 'green');
      }, wait: 4000 },
      { line: pN.at('w3'), say: 'The report is short: the <b>top three issues</b>, a 30-second clip of a user struggling for each, and their own words.', run: function (a) {
        a.add('uxb4-p-r0 uxb4-p-r1 uxb4-p-r2', 'uxb4-top'); a.flash('uxb4-p-r0 uxb4-p-r1 uxb4-p-r2');
      }, wait: 3600 },
      { line: pN.at('h4', 'k1'), say: 'Fix what hurts <b>most users</b> first, and show why.', run: function (a) {
        a.show('uxb4-p-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 12. Designing for Users in Japan ======================= */
  var jN = notes('ux-japan', [
    ['t', '# Designing for Users in Japan'],
    ['i', 'A global template needs local changes'],
    ['b0', ''],
    ['h1', '# Forms'],
    ['f1', '- Family name first, plus furigana for reading'],
    ['f2', '- Postal code first; it fills prefecture and city'],
    ['b1', ''],
    ['h2', '# Payment and tone'],
    ['p1', '- Offer more than cards: convenience store, bank, QR code, carrier billing'],
    ['p2', '- Polite です/ます copy; errors that apologise and guide'],
    ['b2', ''],
    ['h3', '# An ageing society'],
    ['a1', '- About 29% of people are 65 or older (2023)'],
    ['a2', '- Readable text size, strong contrast, simple steps'],
    ['b3', ''],
    ['h4', '# Rules (check the official source)'],
    ['r1', '- Since April 2024 private businesses must provide reasonable accommodation'],
    ['r2', '- JIS X 8341-3 is the web accessibility standard'],
    ['b4', ''],
    ['h5', '# Test locally'],
    ['l1', '- Recruit users in Japan; test in Japanese'],
    ['b5', ''],
    ['h6', '# Takeaway'],
    ['k1', '- Localise the flow, not just the words']
  ]);
  var J_ROWS = ['Name order + furigana', 'Postal code first', 'Local payment methods', 'Polite tone', 'Readable for older users', 'Tested with local users'];
  var J_OLD = 29;
  if (J_ROWS.length !== 6 || J_OLD < 25 || J_OLD > 33) throw new Error('ux-japan: data drifted');
  S.push({
    level: 'pro', id: 'ux-japan', title: 'Designing for Users in Japan', pillar: 'Japan market', file: 'japan.md',
    tag: 'Take a global sign-up flow and make it work in Japan: <b>names, addresses, payment, tone</b> and <b>older users</b>.',
    code: jN.code,
    html:
      I('uxb4-j-ph', 24, 12, '<div class="uxb-ph-t" id="uxb4-j-tt">Create account</div>' +
        '<div id="uxb4-j-name"><div class="uxb-ph-l">First name · Last name</div><div class="uxb-ph-in">Hanako · Tsubame</div></div>' +
        '<div id="uxb4-j-addr"><div class="uxb-ph-l">Street, City, ZIP</div><div class="uxb-ph-in">…</div></div>' +
        '<div id="uxb4-j-pay"><div class="uxb-ph-l">Payment</div><div class="uxb4-pays"><span class="chip">Card</span></div></div>' +
        '<div class="uxb-ph-btn" id="uxb4-j-btn">Submit</div><div class="uxb-ph-msg uxb-off" id="uxb4-j-msg">恐れ入りますが、郵便番号をご確認ください。</div>', { w: 252, cls: 'uxb-phone uxb4-jph hidden' }) +
      I('uxb4-j-list', 300, 12, '<div class="hd">Ready for Japan?</div>' + J_ROWS.map(function (r, k) {
        return '<div class="uxb-row uxb-dim" id="uxb4-j-r' + k + '"><span>' + r + '</span><b>✓</b></div>';
      }).join(''), { w: 236, cls: 'card green hidden' }) +
      I('uxb4-j-age', 552, 12, '<div class="hd">Age 65+</div><div class="uxb4-big">' + J_OLD + '%</div><div class="uxb-cap">of Japan’s population (2023)</div>', { w: 228, cls: 'card blue hidden' }) +
      I('uxb4-j-law', 552, 132, '<div class="hd">Rules to know</div><div class="uxb-cap">Since April 2024: reasonable accommodation required of private businesses. JIS X 8341-3: web accessibility standard. Education only: check the official source.</div>', { w: 228, cls: 'card amber hidden' }) +
      I('uxb4-j-loc', 300, 290, '<div class="hd">Test locally</div><div class="uxb-cap">Recruit 5 users in Japan, incl. 1–2 over 65. Test in Japanese, on their own phones.</div>', { w: 480, cls: 'card purple hidden' }) +
      moral('uxb4-j-moral', 'Localise the flow, not just the words'),
    steps: [
      { line: jN.at('t', 'i'), say: 'A global app copies its sign-up form to Japan. It is <b>translatable</b>, but it does not yet fit how people in Japan fill in forms.', run: function (a) {
        a.show('uxb4-j-ph uxb4-j-list'); a.flash('uxb4-j-ph');
      }, wait: 3600 },
      { line: jN.at('h1', 'f1'), say: 'Names: <b>family name first</b> (姓 then 名), plus <b>furigana</b> so staff know how to read the kanji.', run: function (a) {
        a.text('uxb4-j-name', '<div class="uxb-ph-l">姓 · 名</div><div class="uxb-ph-in">燕 · 花子</div><div class="uxb-ph-l">セイ · メイ</div><div class="uxb-ph-in">ツバメ · ハナコ</div>');
        a.text('uxb4-j-tt', '会員登録'); a.rm('uxb4-j-r0', 'uxb-dim'); a.add('uxb4-j-r0', 'uxb-on');
      }, wait: 3800 },
      { line: jN.at('f2'), say: 'Addresses run from big to small. The <b>7-digit postal code</b> comes first and fills the prefecture and city for you.', run: function (a) {
        a.text('uxb4-j-addr', '<div class="uxb-ph-l">〒 郵便番号</div><div class="uxb-ph-in">150-0001</div><div class="uxb-ph-l">都道府県 · 市区町村</div><div class="uxb-ph-in uxb-ok">東京都 · 渋谷区</div>');
        a.rm('uxb4-j-r1', 'uxb-dim'); a.add('uxb4-j-r1', 'uxb-on');
      }, wait: 3800 },
      { line: jN.at('h2', 'p1'), say: 'Payment: many people also pay at a <b>convenience store</b>, by bank transfer, by <b>QR code</b> or on their phone bill. Offer the common ones.', run: function (a) {
        a.text('uxb4-j-pay', '<div class="uxb-ph-l">お支払い方法</div><div class="uxb4-pays"><span class="chip">カード</span><span class="chip">コンビニ</span><span class="chip">銀行振込</span><span class="chip">QR</span><span class="chip">キャリア決済</span></div>');
        a.rm('uxb4-j-r2', 'uxb-dim'); a.add('uxb4-j-r2', 'uxb-on');
      }, wait: 3800 },
      { line: jN.at('p2'), say: 'Tone: buttons and messages use <b>polite です/ます</b> forms. An error first apologises, then says exactly what to check.', run: function (a) {
        a.text('uxb4-j-btn', '確認画面へ進む'); a.rm('uxb4-j-msg', 'uxb-off');
        a.rm('uxb4-j-r3', 'uxb-dim'); a.add('uxb4-j-r3', 'uxb-on');
      }, wait: 3800 },
      { line: jN.at('h3', 'a1', 'a2'), say: f('About <b>{0}%</b> of people in Japan are 65 or older. Larger text, strong contrast and few steps help them, and everyone else.', J_OLD), run: function (a) {
        a.show('uxb4-j-age'); a.add('uxb4-j-ph', 'uxb4-large');
        a.rm('uxb4-j-r4', 'uxb-dim'); a.add('uxb4-j-r4', 'uxb-on');
      }, wait: 4000 },
      { line: jN.at('h4', 'r1', 'r2'), say: 'Rules: since <b>April 2024</b>, private businesses must provide reasonable accommodation for people with disabilities. Check the official source for details.', run: function (a) {
        a.show('uxb4-j-law'); a.flash('uxb4-j-law');
      }, wait: 4000 },
      { line: jN.at('h5', 'l1'), say: 'Do not design from <b>stereotypes</b>. Recruit users in Japan, include older people, and test in Japanese on their own phones.', run: function (a) {
        a.show('uxb4-j-loc'); a.rm('uxb4-j-r5', 'uxb-dim'); a.add('uxb4-j-r5', 'uxb-on');
      }, wait: 3800 },
      { line: jN.at('h6', 'k1'), say: 'Localise the <b>flow</b>, not just the words.', run: function (a) {
        a.show('uxb4-j-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ux-form-case': {
      facts: [
        ['Funnel', 'the count of people at each step of a journey; the biggest drop shows where to look'],
        ['Full-width / half-width', 'Japanese text input can produce full-width (全角) or half-width (半角) letters and digits; good forms accept both'],
        ['Furigana', 'the reading of a name in kana, often asked in katakana; converting hiragana input is kinder than rejecting it'],
        ['Postal code lookup', 'Japan’s 7-digit postal codes map to a prefecture, city and area, so forms can fill them in'],
        ['Before / after', 'compare the same funnel over periods of the same length, and watch for other changes such as campaigns']
      ],
      pitfalls: [
        'Starting with the home page because it is the most visible, not where people actually leave.',
        'Error messages that only say “invalid”, without showing the expected format.',
        'Crediting the redesign for a rise that a sale or an ad campaign actually caused.'
      ],
      uses: [
        'Sign-up, insurance quote, bank account opening and e-commerce checkout forms in Japan.',
        'Any form where people type names, addresses or phone numbers.'
      ],
      interview: [
        { q: 'Sign-ups dropped after launch. How do you find out why?', a: 'Look at the funnel to find the step with the biggest drop, watch a few users complete that step, list the problems by how many people they hit, fix the worst, then compare the same funnel over a period of the same length.' }
      ]
    },
    'ux-prioritise': {
      facts: [
        ['Priority score', 'a simple score such as users affected × severity makes trade-offs visible; it is a guide, not a law'],
        ['Impact / effort matrix', 'a 2 × 2 grid: quick wins, big bets, fill-ins and later'],
        ['Nemawashi (根回し)', 'informal one-to-one consultation before a formal meeting, common in Japanese organisations'],
        ['Highlight reel', 'short video clips of users struggling; often more persuasive than any chart']
      ],
      pitfalls: [
        'Fixing the issues the loudest stakeholder cares about instead of those that hurt most users.',
        'A 60-page report nobody reads; keep it to the top issues with evidence.',
        'Surprising a senior person with bad news in a large meeting.'
      ],
      uses: [
        'Turning a usability test into a sprint plan.',
        'Client projects where the design team must justify choices to managers.'
      ],
      interview: [
        { q: 'A senior stakeholder disagrees with your findings. What do you do?', a: 'Meet them before the group meeting, show the clips and numbers, listen to their concern, and offer a small test of their idea. Agree on what evidence would change either side’s mind.' }
      ]
    },
    'ux-japan': {
      facts: [
        ['Name order', 'Japanese names are written family name first; forms usually split 姓 (family) and 名 (given) and ask for furigana'],
        ['Addresses', 'written from large to small: postal code, prefecture, city, area, block number, building'],
        ['Payment', 'besides cards, convenience-store payment, bank transfer, QR code payment and carrier billing are common'],
        ['Ageing', 'about 29% of Japan’s population was 65 or older in 2023 (Statistics Bureau of Japan estimate)'],
        ['Accessibility', 'the amended disability discrimination act made reasonable accommodation mandatory for private businesses from April 2024; JIS X 8341-3 is the web standard (education only, check the official source)']
      ],
      pitfalls: [
        'Translating the words but keeping “First name / Last name” and a ZIP field.',
        'Assuming one style fits all Japanese users; test with real local users instead.',
        'Casual or abrupt error messages that feel rude in Japanese.'
      ],
      uses: [
        'Launching a global app or SaaS product in Japan.',
        'Japanese companies redesigning services for older customers.'
      ],
      interview: [
        { q: 'What would you change first when bringing a sign-up form to Japan?', a: 'Name order and furigana, a postal-code-first address with lookup, acceptance of full- and half-width input, local payment methods and polite copy. Then I would test it with local users, including older people.' }
      ]
    }
  });
})();
