/* English for Japanese Speakers track: Advanced lessons (level 'adv'): code review comments,
 * saying no clearly, dates / time zones / big numbers.
 * Uses window.BEN from core.js. Every class and id starts with ben- (CSS: advanced.css).
 * Every step paints its full end state. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, K = window.BEN;
  if (!K) throw new Error('business-english: core.js must load first');
  var S = [];

  /* ======================= 7. Code review comments ======================= */
  var DIFF = [
    'def cart_total(items):',
    '    d = 0.1',
    '    total = 0',
    '    for i in range(len(items) - 1):',
    '        total += items[i].price',
    '    return total * (1 - d)'
  ];
  /* [label, blocking, comment, diff line (-1 = none), tone] */
  var CM = [
    ['issue (blocking)', true, 'This loop skips the last item. Could we use <code>for item in items:</code> instead?', 3, 'red'],
    ['nit', false, 'Maybe <code>discount</code> instead of <code>d</code>? Not blocking.', 1, 'gray'],
    ['question', false, 'Is the 10% rate fixed, or should it come from the config?', 1, 'blue'],
    ['praise', false, 'Nice test for the empty cart case!', -1, 'green']
  ];
  var BLOCKING = CM.filter(function (c) { return c[1]; }).length;
  if (CM.length !== 4 || BLOCKING !== 1) throw new Error('be-review: comment data');
  /* the bug, checked: three items priced 100, 200, 300 -> the loop only adds 300 of 600 */
  var PRICES = [100, 200, 300], BUGGY = PRICES.slice(0, PRICES.length - 1).reduce(function (s, p) { return s + p; }, 0);
  if (BUGGY !== 300) throw new Error('be-review: bug example drifted');
  var rvCode = [
    '# A good review comment',
    'Label: issue / suggestion / nit / question / praise',
    'What + why: This loop skips the last item.',
    'Suggest as a question: Could we use …?',
    '“Why did you do this?” sounds like blame',
    '→ “What was the reason for …?”',
    '',
    '# Blocking or not?',
    'issue → must fix before merge',
    'nit → small, optional',
    '',
    '# Short forms',
    'LGTM looks good to me · PTAL please take a look',
    'WIP work in progress · IMO in my opinion',
    '',
    '# Takeaway',
    '- Comment on the code, not the person'
  ];
  var CM_IDS = CM.map(function (c, k) { return 'ben-a1-c' + k; });
  var RV_ALL = ['ben-a1-df', 'ben-a1-au', 'ben-a1-rv', 'ben-a1-hs', 'ben-a1-vd', 'ben-a1-ab', 'ben-a1-moral'].concat(CM_IDS);
  var rvP = K.painter(RV_ALL);
  var BASE = 'ben-a1-df ben-a1-au ben-a1-rv';
  var rvLine = function (a, n) { DIFF.forEach(function (l, k) { a.rm('ben-a1-l' + k, 'ben-on'); if (k === n) a.add('ben-a1-l' + k, 'ben-on'); }); };
  S.push({
    level: 'adv', id: 'be-review', title: 'Kind, Clear Code Review Comments', pillar: 'Code review', file: 'code-review.md',
    tag: 'A review comment needs a <b>label</b>, <b>what and why</b>, and a <b>suggestion</b>. Ask about the code, never blame the person.',
    code: rvCode.join('\n'),
    html: I('ben-a1-df', 20, 14, '<span class="ben-lb">cart.py · pull request #57</span>' + DIFF.map(function (l, k) {
      return '<div class="ben-a1-ln" id="ben-a1-l' + k + '"><i>' + (k + 1) + '</i><code>' + l.replace(/ /g, '&nbsp;') + '</code></div>';
    }).join(''), { w: 400, cls: 'card gray hidden' }) +
      K.fig('ben-a1-au', 80, 230, 'Mike', 'author', 'blue') +
      K.fig('ben-a1-rv', 300, 230, 'Yuki', 'reviewer · you', 'green') +
      I('ben-a1-hs', 440, 14, '<span class="ben-lb">first draft</span><div class="ben-note ben-no">Wrong. Why did you do this?</div>' +
        '<div class="ben-small">なぜこうしたのですか？ (a neutral question in Japanese, but blame in English text)</div>', { w: 340, cls: 'card red hidden' }) +
      CM.map(function (c, k) {
        return I(CM_IDS[k], 440, 14 + k * 84, '<span class="ben-lb">' + c[0] + '</span><div class="ben-note">' + c[2] + '</div>', { w: 340, cls: 'card ' + c[4] + ' hidden' });
      }).join('') +
      I('ben-a1-vd', 20, 330, '<span class="ben-lb">verdict</span><div class="ben-note"><b>Request changes</b>: 1 blocking issue · 1 nit · 1 question · 1 praise</div>', { w: 400, cls: 'card amber hidden' }) +
      I('ben-a1-ab', 440, 14, '<span class="ben-lb">short forms in reviews</span>' +
        '<div class="ben-row"><i>LGTM</i><span>looks good to me<span class="ben-ja">問題なし・承認</span></span></div>' +
        '<div class="ben-row"><i>PTAL</i><span>please take a look<span class="ben-ja">確認をお願いします</span></span></div>' +
        '<div class="ben-row"><i>WIP</i><span>work in progress<span class="ben-ja">作業中</span></span></div>' +
        '<div class="ben-row"><i>nit</i><span>a small, optional point<span class="ben-ja">細かい指摘（任意）</span></span></div>' +
        '<div class="ben-row"><i>IMO</i><span>in my opinion<span class="ben-ja">私の意見では</span></span></div>', { w: 340, cls: 'card purple hidden' }) +
      K.moral('ben-a1-moral', 'Comment on the code, not the person'),
    steps: [
      { line: [0], say: 'Yuki reviews Mike’s pull request. She finds a bug, an unclear name and a hard-coded rate.',
        run: function (a) { rvP(a, BASE); rvLine(a, -1); K.mood(a, 'ben-a1-au', ''); }, wait: 3400 },
      { line: [4], say: 'Her first draft translates なぜこうしたのですか. In English text, <b>“Why did you do this?”</b> reads as blame.',
        run: function (a) { rvP(a, BASE + ' ben-a1-hs'); rvLine(a, 3); K.mood(a, 'ben-a1-au', 'sad'); }, wait: 3800 },
      { line: [1, 2, 3, 8], say: 'Rewrite it: a <b>label</b>, <b>what is wrong</b> (with 100, 200, 300 the loop adds only 300 of 600), and a <b>suggestion as a question</b>.',
        run: function (a) { rvP(a, BASE + ' ben-a1-c0'); rvLine(a, 3); K.mood(a, 'ben-a1-au', ''); a.flash('ben-a1-c0'); }, wait: 4000 },
      { line: [9], say: 'A <b>nit</b> is small and optional. Say so, so Mike does not treat it like a bug.',
        run: function (a) { rvP(a, BASE + ' ben-a1-c0 ben-a1-c1'); rvLine(a, 1); }, wait: 3400 },
      { line: [5], say: 'When you are not sure, ask a <b>real question</b>. Maybe there is a reason for the fixed 10%.',
        run: function (a) { rvP(a, BASE + ' ben-a1-c0 ben-a1-c1 ben-a1-c2'); rvLine(a, 1); }, wait: 3400 },
      { line: [1], say: 'Add <b>praise</b> for good work. It is normal in English reviews and keeps the tone friendly.',
        run: function (a) { rvP(a, BASE + ' ' + CM_IDS.join(' ')); rvLine(a, -1); K.mood(a, 'ben-a1-au', 'hap'); }, wait: 3400 },
      { line: [7, 8, 9], say: 'One blocking issue means <b>Request changes</b>. The nit and the question do not block the merge.',
        run: function (a) { rvP(a, BASE + ' ' + CM_IDS.join(' ') + ' ben-a1-vd'); rvLine(a, 3); K.mood(a, 'ben-a1-au', 'hap'); }, wait: 3600 },
      { line: [11, 12, 13], say: 'Short forms you will see in reviews and chat: <b>LGTM</b>, <b>PTAL</b>, <b>WIP</b>, <b>nit</b>, <b>IMO</b>.',
        run: function (a) { rvP(a, BASE + ' ben-a1-vd ben-a1-ab'); rvLine(a, -1); K.mood(a, 'ben-a1-au', 'hap'); }, wait: 3600 },
      { line: [15, 16], say: 'Clear labels and questions make reviews faster and friendlier.',
        run: function (a) { rvP(a, BASE + ' ' + CM_IDS.join(' ') + ' ben-a1-moral'); rvLine(a, -1); K.mood(a, 'ben-a1-au', 'hap'); }, wait: 3200 }
    ]
  });

  /* ======================= 8. Saying no clearly ======================= */
  var CAP = 40, USED = 38, DARK = 8, EXPORT = 8;
  if (USED + DARK !== 46 || !(USED + DARK > CAP) || USED - EXPORT + DARK !== 38) throw new Error('be-no: capacity data');
  var noCode = [
    '# A Japanese soft no',
    'ちょっと難しいかもしれません',
    '→ often heard as “hard, but possible”',
    '検討します → often heard as “probably yes”',
    '',
    '# A clear, kind no',
    'No: I’m afraid we can’t … in March.',
    'Reason: The release is already full.',
    'Options: April, or swap a feature.',
    'Question: Which do you prefer?',
    '',
    '# Takeaway',
    '- No + reason + options builds trust'
  ];
  var NO_ALL = ['ben-a2-cl', 'ben-a2-yu', 'ben-a2-bc', 'ben-a2-by', 'ben-a2-cp', 'ben-a2-th', 'ben-a2-tr', 'ben-a2-sx', 'ben-a2-moral'];
  var noP = K.painter(NO_ALL);
  var BASE2 = 'ben-a2-cl ben-a2-yu ben-a2-cp';
  /* capacity: points used, tone */
  var noCap = function (a, pts, t) {
    a.css('ben-a2-cp-f', 'width', Math.min(100, 100 * pts / CAP) + '%'); K.tone(a, 'ben-a2-cp', t);
    a.text('ben-a2-cv', pts + ' / ' + CAP + ' points');
  };
  var noSx = function (a, n) { for (var k = 0; k < 4; k++) { a.rm('ben-a2-s' + k, 'ben-on'); if (k < n) a.add('ben-a2-s' + k, 'ben-on'); } };
  var NO_MSG = [
    'I’m afraid we can’t add dark mode to the March release.',
    'I’m afraid we can’t add dark mode to the March release. It is already full: 38 of 40 points.',
    'I’m afraid we can’t add dark mode to the March release. It is already full: 38 of 40 points. We can ship it in April, or move the export feature to April to make room. Which do you prefer?'
  ];
  S.push({
    level: 'adv', id: 'be-no', title: 'Saying No Clearly and Kindly', pillar: 'Negotiation', file: 'saying-no.md',
    tag: 'A soft Japanese no is often heard as <b>yes</b>. In English, a kind no has four parts: <b>no, reason, options, question</b>.',
    code: noCode.join('\n'),
    html: K.fig('ben-a2-cl', 60, 168, 'Dana', 'client · US', 'purple') +
      K.fig('ben-a2-yu', 690, 168, 'Yuki', 'you · Tokyo', 'green') +
      K.bub('ben-a2-bc', 30, 20, 400, 'bl', 'purple') +
      K.bub('ben-a2-by', 340, 14, 440, 'br', 'green') +
      I('ben-a2-cp', 200, 176, '<span class="ben-lb">March release capacity</span>' + K.bar('ben-a2-cp') + '<div class="ben-a2-cv" id="ben-a2-cv"></div>', { w: 400, cls: 'card gray hidden' }) +
      I('ben-a2-th', 20, 278, '<span class="ben-lb">what Dana hears</span><div class="ben-note">“Difficult, but possible. They will try!”</div>', { w: 370, cls: 'card purple hidden' }) +
      I('ben-a2-tr', 410, 278, '<span class="ben-lb">1 March · release day</span><div class="ben-note">No dark mode. Dana planned a launch around it.</div>' +
        '<div class="ben-small">trust</div>' + K.bar('ben-a2-tr'), { w: 370, cls: 'card red hidden' }) +
      I('ben-a2-sx', 20, 278, '<span class="ben-lb">a clear, kind no</span><div class="ben-a2-sr">' +
        ['1 · no', '2 · reason', '3 · options', '4 · question'].map(function (s, k) { return '<span class="ben-a2-s" id="ben-a2-s' + k + '">' + s + '</span>'; }).join('') + '</div>',
        { w: 760, cls: 'card green hidden' }) +
      K.moral('ben-a2-moral', 'No + reason + options builds more trust than a vague maybe'),
    steps: [
      { line: [0], say: 'Dana, a client, asks for one more feature. The March release has <b>38 of 40 points</b> planned already.',
        run: function (a) { noP(a, BASE2 + ' ben-a2-bc'); noCap(a, USED, 'blue'); noSx(a, 0); K.mood(a, 'ben-a2-cl', ''); a.text('ben-a2-bc', 'Can you add dark mode to the March release?'); }, wait: 3600 },
      { line: [0], say: 'Dark mode is about <b>8 points</b>. 38 + 8 = 46, more than the team can deliver.',
        run: function (a) { noP(a, BASE2 + ' ben-a2-bc'); noCap(a, USED + DARK, 'red'); noSx(a, 0); a.text('ben-a2-bc', 'Can you add dark mode to the March release?'); a.flash('ben-a2-cp'); }, wait: 3600 },
      { line: [1], say: 'Yuki answers the Japanese way: “That might be <b>a little difficult</b>…” In Japanese, that is a polite no.',
        run: function (a) { noP(a, BASE2 + ' ben-a2-by'); noCap(a, USED + DARK, 'red'); noSx(a, 0); a.text('ben-a2-by', 'Hmm… that might be a little difficult.'); }, wait: 3600 },
      { line: [2, 3], say: 'Dana hears <b>“hard, but possible”</b>. She thinks the team will try.',
        run: function (a) { noP(a, BASE2 + ' ben-a2-by ben-a2-th'); noCap(a, USED + DARK, 'red'); noSx(a, 0); K.mood(a, 'ben-a2-cl', 'hap'); a.text('ben-a2-by', 'Hmm… that might be a little difficult.'); }, wait: 3600 },
      { line: [2], say: 'On 1 March there is no dark mode. The vague answer hurt <b>trust</b> more than a clear no would.',
        run: function (a) { noP(a, BASE2 + ' ben-a2-th ben-a2-tr'); noCap(a, USED + DARK, 'red'); noSx(a, 0); K.mood(a, 'ben-a2-cl', 'sad'); a.css('ben-a2-tr-f', 'width', '30%'); }, wait: 3800 },
      { line: [5, 6], say: 'Try again. Part one: a <b>clear no</b>. “I’m afraid” makes it polite, and it is still a no.',
        run: function (a) { noP(a, BASE2 + ' ben-a2-by ben-a2-sx'); noCap(a, USED + DARK, 'red'); noSx(a, 1); K.mood(a, 'ben-a2-cl', ''); a.text('ben-a2-by', NO_MSG[0]); }, wait: 3800 },
      { line: [7], say: 'Part two: a short <b>reason</b> with facts, so the no does not feel personal.',
        run: function (a) { noP(a, BASE2 + ' ben-a2-by ben-a2-sx'); noCap(a, USED, 'blue'); noSx(a, 2); K.mood(a, 'ben-a2-cl', ''); a.text('ben-a2-by', NO_MSG[1]); }, wait: 3800 },
      { line: [8, 9], say: 'Parts three and four: <b>options</b> and a <b>question</b>. Swapping the 8-point export feature keeps March at 38 of 40.',
        run: function (a) { noP(a, BASE2 + ' ben-a2-by ben-a2-sx'); noCap(a, USED - EXPORT + DARK, 'green'); noSx(a, 4); K.mood(a, 'ben-a2-cl', 'hap'); a.text('ben-a2-by', NO_MSG[2]); }, wait: 4200 },
      { line: [11, 12], say: 'Dana can now plan. A clear no with options is the polite choice in English.',
        run: function (a) { noP(a, BASE2 + ' ben-a2-by ben-a2-sx ben-a2-moral'); noCap(a, USED - EXPORT + DARK, 'green'); noSx(a, 4); K.mood(a, 'ben-a2-cl', 'hap'); a.text('ben-a2-by', NO_MSG[2]); }, wait: 3400 }
    ]
  });

  /* ======================= 9. Dates, time zones and big numbers ======================= */
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  /* the call: Tuesday 12 January 2027, 10:00 in Tokyo (JST = UTC+9, no daylight saving) */
  var CALL_UTC = Date.UTC(2027, 0, 12, 10 - 9, 0);
  /* [city, zone label, offset hours in January] */
  var ZONES = [['Tokyo', 'JST · UTC+9', 9], ['London', 'GMT · UTC+0', 0], ['New York', 'EST · UTC−5', -5]];
  var local = function (off) {
    var d = new Date(CALL_UTC + off * 3600000), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return { t: p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()), d: DAYS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] };
  };
  var ZT = ZONES.map(function (z) { return local(z[2]); });
  if (ZT[0].t !== '10:00' || ZT[0].d !== 'Tue 12 Jan' || ZT[1].t !== '01:00' || ZT[2].t !== '20:00' || ZT[2].d !== 'Mon 11 Jan') throw new Error('be-clarify: time zone data drifted');
  /* big numbers: [Japanese, value, English] */
  var NUM = [['1万', 1e4, '10 thousand'], ['10万', 1e5, '100 thousand'], ['100万', 1e6, '1 million'], ['1億', 1e8, '100 million']];
  if (NUM.some(function (n, k) { return n[1] !== [10000, 100000, 1000000, 100000000][k]; })) throw new Error('be-clarify: number table');
  var PRICE = 3500 * 1e4;
  if (PRICE !== 35000000) throw new Error('be-clarify: price drifted');
  var group = function (n, size) { var s = String(n), out = []; while (s.length > size) { out.unshift(s.slice(-size)); s = s.slice(0, -size); } out.unshift(s); return out; };
  var G4 = group(PRICE, 4), G3 = group(PRICE, 3);
  if (G4.join('|') !== '3500|0000' || G3.join('|') !== '35|000|000') throw new Error('be-clarify: grouping');
  var clCode = [
    '# Dates: 03/04/2027 is two dates',
    'US: month first → March 4',
    'UK, Europe: day first → 3 April',
    'Safe: 4 March 2027 or 2027-03-04',
    '',
    '# Times: always name the zone',
    '10:00 JST = 01:00 UTC',
    '= 20:00 the day before in New York (winter)',
    '',
    '# Big numbers: 万 groups by 4',
    '3,500万円 = 35,000,000 = 35 million yen',
    '1億 = 100 million',
    '',
    '# Check back',
    'Just to confirm: … is that right?',
    '# Takeaway',
    '- Name the month, the zone and the unit'
  ];
  var CL_ALL = ['ben-a3-dt', 'ben-a3-us', 'ben-a3-uk', 'ben-a3-sf', 'ben-a3-z0', 'ben-a3-z1', 'ben-a3-z2', 'ben-a3-gp', 'ben-a3-nt', 'ben-a3-ck', 'ben-a3-moral'];
  var clP = K.painter(CL_ALL);
  var DATES = 'ben-a3-dt ben-a3-us ben-a3-uk';
  var CLOCKS = 'ben-a3-z0 ben-a3-z1 ben-a3-z2';
  var clZones = function (a, on) { ZONES.forEach(function (z, k) { K.tone(a, 'ben-a3-z' + k, on && k === 2 ? 'red' : on ? 'blue' : 'gray'); a.text('ben-a3-zt' + k, on ? ZT[k].t : '10:00?'); a.text('ben-a3-zd' + k, on ? ZT[k].d : ''); }); };
  var clGroups = function (a, n) { a.rm('ben-a3-gp', 'ben-g1 ben-g2'); if (n) a.add('ben-a3-gp', 'ben-g' + n); };
  S.push({
    level: 'adv', id: 'be-clarify', title: 'Dates, Time Zones and Big Numbers', pillar: 'Clarity', file: 'dates-numbers.md',
    tag: 'Small things cause big mistakes: <b>03/04</b> is two dates, <b>10:00</b> needs a zone, and <b>万</b> does not map to thousand.',
    code: clCode.join('\n'),
    html: I('ben-a3-dt', 290, 14, '<div class="ben-a3-big">03/04/2027</div>', { w: 220, cls: 'card amber hidden' }) +
      I('ben-a3-us', 20, 100, '<span class="ben-lb">US · month first</span><div class="ben-en">March 4, 2027</div><span class="ben-ja">3月4日</span>', { w: 240, cls: 'card red hidden' }) +
      I('ben-a3-uk', 280, 100, '<span class="ben-lb">UK, Europe · day first</span><div class="ben-en">3 April 2027</div><span class="ben-ja">4月3日</span>', { w: 240, cls: 'card red hidden' }) +
      I('ben-a3-sf', 540, 100, '<span class="ben-lb">safe</span><div class="ben-en">4 March 2027</div><div class="ben-en">2027-03-04</div><span class="ben-ja">月は単語で、またはISO 8601</span>', { w: 240, cls: 'card green hidden' }) +
      ZONES.map(function (z, k) {
        return I('ben-a3-z' + k, 20 + k * 260, 236, '<span class="ben-lb">' + z[0] + ' · ' + z[1] + '</span><div class="ben-a3-big" id="ben-a3-zt' + k + '"></div><div class="ben-a3-zd" id="ben-a3-zd' + k + '"></div>',
          { w: 240, cls: 'card gray hidden' });
      }).join('') +
      I('ben-a3-gp', 20, 14, '<span class="ben-lb">3,500万円 · the same number, grouped two ways</span>' +
        '<div class="ben-a3-gr ben-a3-g4"><i>日本語 · by 4</i>' + G4.map(function (g) { return '<span>' + g + '</span>'; }).join('') + '<b>3,500万</b></div>' +
        '<div class="ben-a3-gr ben-a3-g3"><i>English · by 3</i>' + G3.map(function (g) { return '<span>' + g + '</span>'; }).join('') + '<b>35 million</b></div>', { w: 760, cls: 'card purple hidden' }) +
      I('ben-a3-nt', 20, 196, '<span class="ben-lb">learn these four</span>' + NUM.map(function (n) {
        return '<div class="ben-a3-nr"><span>' + n[0] + '</span><code>' + n[1].toLocaleString('en-US') + '</code><b>' + n[2] + '</b></div>';
      }).join(''), { w: 420, cls: 'card blue hidden' }) +
      I('ben-a3-ck', 20, 236, '<span class="ben-lb">check back</span><div class="ben-en">“Just to confirm: 35 million yen, by 4 March, and the call is at 10:00 JST. Is that right?”</div>', { w: 760, cls: 'card green hidden' }) +
      K.moral('ben-a3-moral', 'Name the month, the time zone and the unit'),
    steps: [
      { line: [0], say: 'A partner writes: “Please send the files by <b>03/04/2027</b>.” Which day is that?',
        run: function (a) { clP(a, 'ben-a3-dt'); }, wait: 3200 },
      { line: [1, 2], say: 'In the US it is <b>March 4</b>. In the UK and most of Europe it is <b>3 April</b>. A whole month apart.',
        run: function (a) { clP(a, DATES); a.flash('ben-a3-us ben-a3-uk'); }, wait: 3800 },
      { line: [3], say: 'Write the month as a word, or use the ISO format <b>2027-03-04</b>. Nobody can misread it.',
        run: function (a) { clP(a, DATES + ' ben-a3-sf'); }, wait: 3400 },
      { line: [5], say: '“Let’s talk at <b>10:00</b> on Tuesday 12 January.” Whose 10:00? The team is in three cities.',
        run: function (a) { clP(a, DATES + ' ben-a3-sf ' + CLOCKS); clZones(a, false); }, wait: 3600 },
      { line: [6, 7], say: '10:00 in Tokyo is 01:00 in London and <b>20:00 the day before</b> in New York. Always write the zone: <b>10:00 JST (01:00 UTC)</b>.',
        run: function (a) { clP(a, DATES + ' ben-a3-sf ' + CLOCKS); clZones(a, true); a.flash('ben-a3-z2'); }, wait: 4200 },
      { line: [9, 10], say: 'Numbers: Japanese groups digits by <b>four</b> (万, 億), English by <b>three</b> (thousand, million). 3,500万 is <b>35 million</b>.',
        run: function (a) { clP(a, 'ben-a3-gp'); clGroups(a, 2); }, wait: 4200 },
      { line: [11], say: 'Learn four anchors and convert from them: 1万 is 10 thousand, 100万 is 1 million, 1億 is 100 million.',
        run: function (a) { clP(a, 'ben-a3-gp ben-a3-nt'); clGroups(a, 2); }, wait: 3800 },
      { line: [13, 14], say: 'Then <b>check back</b>: repeat the key facts as a question. It is normal and professional, not rude.',
        run: function (a) { clP(a, 'ben-a3-gp ben-a3-ck'); clGroups(a, 2); }, wait: 3800 },
      { line: [15, 16], say: 'Month, zone, unit: three small habits that prevent costly mistakes.',
        run: function (a) { clP(a, 'ben-a3-gp ben-a3-ck ben-a3-moral'); clGroups(a, 2); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'be-review': {
      facts: [['Pull request (PR)', 'A request to merge a change; GitLab calls it a merge request (MR)'], ['Blocking', 'Must be fixed before the change can be merged'],
        ['Conventional Comments', 'A common labelling style: praise, nitpick, suggestion, issue, question …'], ['LGTM', '“Looks good to me”: approval']],
      pitfalls: ['“Why did you do this?” with no context.', 'Ten nits and no clear blocking issue.', 'Writing “you” everywhere: “you forgot…” instead of “this misses…”.'],
      uses: ['Reviews in GitHub or GitLab with an overseas team.', 'Replying to review comments on your own PR: “Good catch, fixed in a1b2c3.”'],
      interview: [{ q: 'How do you give critical feedback in a code review?', a: 'Label it, explain what and why with a concrete case, suggest a fix as a question, and separate blocking issues from nits.' }]
    },
    'be-no': {
      facts: [['I’m afraid …', 'A polite opener for bad news; the message stays clear'], ['Trade-off', 'Choosing one option means giving up another'],
        ['Scope', 'What is included in a release or project'], ['Counter-offer', 'An alternative you propose instead of a plain no']],
      pitfalls: ['“We will consider it” when the answer is no.', '“It’s difficult” with no clear yes or no.', 'Saying no with no reason or option.'],
      uses: ['Scope changes from clients.', 'Requests from other teams when your sprint is full.'],
      interview: [{ q: 'A client asks for a feature you cannot deliver on time. What do you say?', a: 'A clear no, a short reason with facts, two options (later date or a swap), then ask which they prefer.' }]
    },
    'be-clarify': {
      facts: [['ISO 8601', 'International date format: 2027-03-04 (year-month-day)'], ['JST', 'Japan Standard Time, UTC+9, no daylight saving time'],
        ['UTC', 'Coordinated Universal Time: the reference for time zones'], ['万 / 億', '10,000 / 100,000,000 = ten thousand / one hundred million']],
      pitfalls: ['Writing 03/04 to an international team.', 'Forgetting that many countries change their clocks in summer, but Japan does not.',
        'Saying “3,500 man yen” or “35 thousand” for 3,500万円.'],
      uses: ['Meeting invites across time zones.', 'Quotes, budgets and contracts in yen for foreign clients.'],
      interview: [{ q: 'How do you schedule a call with Tokyo, London and New York?', a: 'Pick a slot, write it in UTC and in each local zone, name the date with the month as a word, and send a calendar invite.' }]
    }
  });
})();
