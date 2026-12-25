/* History of Computing & AI track: Real-world lessons (level 'pro'):
 * modernising legacy systems (Japan's "2025 digital cliff"), date bugs (Y2K, 2038, the Reiwa era change),
 * and using AI history to judge a real AI pilot.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes() below).
 * Every step paints its full end state, so a jump or deep link lands on the same picture as playback.
 * Every number on stage is computed from the fixed data at the top of each lesson and checked (throws on drift).
 * Every class and id starts with hcx (shared CSS in core.css, extras in realworld.css).
 * Companies, people and figures are fictional; public facts (METI report, dates) are stated with care. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hcx-moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var words = function (s) { return s.split(/\s+/).filter(Boolean); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var pct = function (n, d) { return Math.round(n / d * 100); };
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
  var paint = function (a, all, shown) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (shown.trim()) a.show(words(shown));
  };
  var mark = function (a, all, shown, c) {
    var keep = {};
    words(shown).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 10. Legacy Systems and Japan's 2025 Cliff ======================= */
  var gN = notes('legacy-modernization', [
    ['t', '# Old code still runs the world'],
    ['a1', '- COBOL (1959) still runs many bank, insurance and government systems'],
    ['a2', '- The machines are reliable; the risk is lost knowledge'],
    ['b0', ''],
    ['h1', '# Japan: the “2025 digital cliff”'],
    ['m1', '- METI’s 2018 DX Report warned that old systems block change'],
    ['m2', '- Its estimate: losses of up to ¥12 trillion a year from 2025'],
    ['b1', ''],
    ['h2', '# Case (fictional): Minato Shinkin Bank'],
    ['c1', '- Core system from 1986: 6 modules, 1,440k lines of COBOL'],
    ['c2', '- 4 of the 5 people who know it are over 60'],
    ['b2', ''],
    ['h3', '# A safe plan'],
    ['p1', '- Inventory: size, links to other modules, who uses it'],
    ['p2', '- Move the least-linked slice first (strangler pattern)'],
    ['p3', '- Run old and new side by side; compare every result'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', '- Capture the knowledge, then modernise one slice at a time']
  ]);
  /* [name, kLOC, links to other modules] */
  var G_MOD = [['Accounts', 420, 5], ['Loans', 310, 4], ['Payments', 280, 4], ['Batch reports', 190, 2], ['Customer data', 150, 3], ['Branch screens', 90, 1]];
  var G_TOTAL = sum(G_MOD.map(function (m) { return m[1]; }));
  var G_ORDER = G_MOD.map(function (m, k) { return k; }).sort(function (x, y) { return G_MOD[x][2] - G_MOD[y][2] || G_MOD[x][1] - G_MOD[y][1]; });
  var G_DONE = [0, 1, 2, 3].map(function (n) { return sum(G_ORDER.slice(0, n).map(function (k) { return G_MOD[k][1]; })); });
  var G_PCT = G_DONE.map(function (d) { return pct(d, G_TOTAL); });
  var G_PEOPLE = [['Sato', 63], ['Ito', 61], ['Kato', 64], ['Mori', 60], ['Abe', 38]];
  var G_OVER = G_PEOPLE.filter(function (p) { return p[1] >= 60; }).length;
  var G_TX = 10000, G_MISS = 3;
  if (G_TOTAL !== 1440 || G_ORDER.join('') !== '534210' || G_PCT.join(',') !== '0,6,19,30' || G_OVER !== 4) throw new Error('legacy-modernization: data drifted');
  var G_MID = ids('hcx-j-m', 6);
  var gHome = function (k) { return [32, 96 + k * 38]; };
  var gCloud = function (slot) { return [492, 96 + slot * 38]; };
  var G_ALL = ['hcx-j-mf', 'hcx-j-tot', 'hcx-j-ppl', 'hcx-j-meti', 'hcx-j-inv', 'hcx-j-fac', 'hcx-j-cl', 'hcx-j-bar', 'hcx-j-par', 'hcx-j-next', 'hcx-j-moral'].concat(G_MID);
  /* moved = number of modules already in the cloud, in plan order */
  var gPaint = function (a, shown, moved, hot) {
    paint(a, G_ALL, shown);
    G_MOD.forEach(function (m, k) {
      var slot = G_ORDER.indexOf(k), p = slot < moved ? gCloud(slot) : gHome(k);
      a.move('hcx-j-m' + k, p[0], p[1]);
      tone(a, 'hcx-j-m' + k, slot < moved ? 'green' : 'gray');
    });
    mark(a, G_MID, hot >= 0 ? 'hcx-j-m' + hot : '', 'hcx-on');
    a.css('hcx-j-fill', 'width', G_PCT[moved] + '%');
    a.text('hcx-j-bt', f('Moved: {0}k of {1}k lines ({2}%)', fmt(G_DONE[moved]), fmt(G_TOTAL), G_PCT[moved]));
  };
  var G_BASE = 'hcx-j-mf hcx-j-tot ' + G_MID.join(' ');
  S.push({
    level: 'pro', id: 'legacy-modernization', title: 'Legacy Systems and Japan’s 2025 Cliff', pillar: 'Legacy', file: 'legacy.md',
    tag: 'Decades-old systems still run banks; modernise them <b>slice by slice</b>, after you capture what people know.',
    code: gN.code,
    html:
      I('hcx-j-mf', 20, 60, '<div class="hd">Mainframe · COBOL · since 1986</div>', { w: 300, h: 290, cls: 'hcx-box gray hidden' }) +
      G_MOD.map(function (m, k) {
        var p = gHome(k);
        return I('hcx-j-m' + k, p[0], p[1], '<span>' + m[0] + '</span><b>' + f('{0}k lines', m[1]) + '</b>', { w: 276, cls: 'hcx-mod gray hidden' });
      }).join('') +
      I('hcx-j-tot', 20, 14, f('Minato Shinkin Bank (fictional) · {0}k lines in total', fmt(G_TOTAL)), { w: 300, cls: 'hcx-tag gray hidden' }) +
      I('hcx-j-ppl', 340, 14, '<div class="hd">Who still knows it?</div><div class="hcx-ppl">' + G_PEOPLE.map(function (p, k) {
        return '<span id="hcx-j-pp' + k + '" class="hcx-person ' + (p[1] >= 60 ? 'red' : 'green') + '"><i></i><b>' + p[0] + '</b><small>' + f('age {0}', p[1]) + '</small></span>';
      }).join('') + '</div><small>' + f('{0} of {1} are over 60; the design notes are out of date', G_OVER, G_PEOPLE.length) + '</small>', { w: 440, cls: 'hcx-box red hidden' }) +
      I('hcx-j-meti', 340, 200, '<div class="hd">METI DX Report (2018)</div><small>warned that complex, poorly documented old systems block digital change, and estimated losses of up to ¥12 trillion a year from 2025 if nothing changed: the “2025 digital cliff” (2025年の崖)</small>', { w: 440, cls: 'hcx-box amber hidden' }) +
      I('hcx-j-inv', 340, 14, '<div class="hd">Inventory: start with the fewest links</div>' + G_ORDER.map(function (k, j) {
        return '<div class="hcx-row"><span>' + (j + 1) + '. ' + G_MOD[k][0] + '</span><b>' + f('{0} links · {1}k', G_MOD[k][2], G_MOD[k][1]) + '</b></div>';
      }).join(''), { w: 440, cls: 'hcx-box blue hidden' }) +
      I('hcx-j-fac', 330, 60, '<b>Router</b><small>sends each request to old or new</small>', { w: 140, h: 290, cls: 'hcx-box purple hcx-c hcx-fac hidden' }) +
      I('hcx-j-cl', 480, 60, '<div class="hd">New platform (cloud)</div>', { w: 300, h: 290, cls: 'hcx-box green hidden' }) +
      I('hcx-j-bar', 20, 358, '<div class="hcx-track"><i id="hcx-j-fill"></i></div><span id="hcx-j-bt"></span>', { w: 760, cls: 'hcx-prog hidden' }) +
      I('hcx-j-par', 480, 250, f('Parallel run: {0} transactions, <b>{1} mismatches</b>: a rounding rule nobody had written down', fmt(G_TX), G_MISS), { w: 300, cls: 'hcx-tag red hidden' }) +
      I('hcx-j-next', 480, 250, 'Core accounts go last, once the experts’ knowledge is written down and tested', { w: 300, cls: 'hcx-tag amber hidden' }) +
      moral('hcx-j-moral', 'Capture the knowledge, then modernise one slice at a time'),
    steps: [
      { line: gN.at('t', 'a1', 'c1'), say: f('Many banks still run on <b>COBOL</b>, a language from 1959. Meet a fictional shinkin bank: one core system from 1986, six modules, {0}k lines.', fmt(G_TOTAL)), run: function (a) {
        gPaint(a, G_BASE, 0, -1);
      }, wait: 4200 },
      { line: gN.at('a2', 'c2'), say: f('The machine is not the risk. The <b>people</b> are: {0} of the {1} engineers who understand it are over 60, and the documents are out of date.', G_OVER, G_PEOPLE.length), run: function (a) {
        gPaint(a, G_BASE + ' hcx-j-ppl', 0, -1);
      }, wait: 4200 },
      { line: gN.at('h1', 'm1', 'm2'), say: 'Japan’s government named this risk. METI’s 2018 <b>DX Report</b> warned of the “2025 digital cliff”, estimating losses of up to ¥12 trillion a year. (An estimate: check the official report for details.)', run: function (a) {
        gPaint(a, G_BASE + ' hcx-j-ppl hcx-j-meti', 0, -1);
      }, wait: 4800 },
      { line: gN.at('h3', 'p1'), say: 'A big-bang rewrite of everything is how famous failures happen. Start with an <b>inventory</b>: size, and how many other modules each one is tied to.', run: function (a) {
        gPaint(a, G_BASE + ' hcx-j-inv', 0, -1);
      }, wait: 4200 },
      { line: gN.at('p2'), say: f('Put a <b>router</b> in front, then move the least-linked slice: branch screens. Users notice nothing. Progress: {0}%.', G_PCT[1]), run: function (a) {
        gPaint(a, G_BASE + ' hcx-j-fac hcx-j-cl hcx-j-bar', 1, G_ORDER[0]);
      }, wait: 4200 },
      { line: gN.at('p2'), say: f('Next slice: batch reports. The new system slowly <b>strangles</b> the old one, like a vine around a tree. Progress: {0}%.', G_PCT[2]), run: function (a) {
        gPaint(a, G_BASE + ' hcx-j-fac hcx-j-cl hcx-j-bar', 2, G_ORDER[1]);
      }, wait: 4000 },
      { line: gN.at('p3'), say: f('Before customer data switches over, run old and new <b>side by side</b>. {0} transactions, {1} mismatches: a rounding rule that lived only in the old code.', fmt(G_TX), G_MISS), run: function (a) {
        gPaint(a, G_BASE + ' hcx-j-fac hcx-j-cl hcx-j-bar hcx-j-par', 2, G_ORDER[2]);
        a.flash('hcx-j-par');
      }, wait: 4600 },
      { line: gN.at('p3', 'k1'), say: f('Fix the rule, compare again, then switch. {0}% moved, with no outage. The heavily linked core waits until its knowledge is written down.', G_PCT[3]), run: function (a) {
        gPaint(a, G_BASE + ' hcx-j-fac hcx-j-cl hcx-j-bar hcx-j-next', 3, G_ORDER[2]);
      }, wait: 4400 },
      { line: gN.at('h4', 'k1'), say: 'History repeats in IT: every system becomes legacy. Teams that <b>write knowledge down</b> and move in small, tested slices avoid the cliff.', run: function (a) {
        gPaint(a, G_BASE + ' hcx-j-fac hcx-j-cl hcx-j-bar hcx-j-next hcx-j-moral', 3, -1);
      }, wait: 4000 }
    ]
  });

  /* ======================= 11. Y2K, 2038 and the Reiwa Era Change ======================= */
  var yN = notes('date-bugs', [
    ['t', '# Y2K: two-digit years'],
    ['a1', '- Memory was costly, so old systems stored 1975 as 75'],
    ['a2', '- In 2000, “00 − 75” gave −75 years'],
    ['b0', ''],
    ['h1', '# The fixes'],
    ['f1', '- Expand to four digits (the real fix)'],
    ['f2', '- Or a pivot window: 00–49 → 2000s, 50–99 → 1900s'],
    ['f3', '- Years of testing; most systems were fixed in time'],
    ['b1', ''],
    ['h2', '# Next: the year 2038'],
    ['y1', '- Many systems count seconds since 1970 in a signed 32-bit number'],
    ['y2', '- It runs out on 19 January 2038 at 03:14:07 UTC'],
    ['b2', ''],
    ['h3', '# Japan: era names (和暦)'],
    ['e1', '- Forms and systems often use the era: Heisei 31 → Reiwa 1'],
    ['e2', '- Reiwa began on 1 May 2019; the name came out on 1 April'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', '- Every date format has an end; find yours before it arrives']
  ]);
  var Y_BORN = 75, Y_NOW1 = 99, Y_NOW2 = 0;
  var Y_AGE1 = Y_NOW1 - Y_BORN, Y_AGE2 = Y_NOW2 - Y_BORN, Y_AGE3 = 2000 - (1900 + Y_BORN);
  var Y_PIVOT = 50, Y_WIN = [7, 49, 50, 99];
  var yWin = function (yy) { return yy < Y_PIVOT ? 2000 + yy : 1900 + yy; };
  var Y_MAX = Math.pow(2, 31) - 1, Y_MIN = -Math.pow(2, 31);
  var Y_D1 = new Date(Y_MAX * 1000).toISOString(), Y_D2 = new Date(Y_MIN * 1000).toISOString();
  var yIso = function (s) { return s.slice(0, 10) + ' ' + s.slice(11, 19) + ' UTC'; };
  /* Japanese era for a date: Reiwa from 2019-05-01, Heisei from 1989-01-08 */
  var toEra = function (y, m, d) {
    var key = y * 10000 + m * 100 + d;
    var era = key >= 20190501 ? ['令和', 2018] : key >= 19890108 ? ['平成', 1988] : ['昭和', 1925];
    var n = y - era[1];
    return era[0] + (n === 1 ? '元' : n) + '年' + m + '月' + d + '日';
  };
  var Y_ERA = [[2019, 4, 30], [2019, 5, 1], [2026, 12, 25]];
  var Y_ERA_S = Y_ERA.map(function (d) { return toEra(d[0], d[1], d[2]); });
  if (Y_AGE1 !== 24 || Y_AGE2 !== -75 || Y_AGE3 !== 25 || Y_WIN.map(yWin).join(',') !== '2007,2049,1950,1999' ||
      Y_D1 !== '2038-01-19T03:14:07.000Z' || Y_D2 !== '1901-12-13T20:45:52.000Z' ||
      Y_ERA_S.join('|') !== '平成31年4月30日|令和元年5月1日|令和8年12月25日') throw new Error('date-bugs: data drifted');
  var Y_BITS = function (neg) { return range(32).map(function (k) { return neg ? (k === 0 ? 1 : 0) : (k === 0 ? 0 : 1); }); };
  var Y_WC = ids('hcx-k-w', 4), Y_EC = ids('hcx-k-e', 3);
  var Y_ALL = ['hcx-k-rec', 'hcx-k-broke', 'hcx-k-fix', 'hcx-k-wt', 'hcx-k-cnt', 'hcx-k-eras', 'hcx-k-et', 'hcx-k-note', 'hcx-k-moral'].concat(Y_WC, Y_EC);
  var yRec = function (a, born, now, age, bad) {
    a.text('hcx-k-born', born); a.text('hcx-k-now', now); a.text('hcx-k-age', age);
    mark(a, ['hcx-k-ra'], bad ? 'hcx-k-ra' : '', 'hcx-bad');
    mark(a, ['hcx-k-ra'], !bad && now.length > 2 ? 'hcx-k-ra' : '', 'hcx-new');
  };
  var yCnt = function (a, neg) {
    Y_BITS(neg).forEach(function (b, k) { a.text('hcx-k-b' + k, String(b)); });
    mark(a, ['hcx-k-b0'], neg ? 'hcx-k-b0' : '', 'hcx-flip');
    a.text('hcx-k-cv', neg ? fmt(Y_MIN) : fmt(Y_MAX));
    a.text('hcx-k-cd', neg ? yIso(Y_D2) : yIso(Y_D1));
    tone(a, 'hcx-k-cnt', neg ? 'red' : 'blue');
  };
  var yPaint = function (a, shown, rec, neg) {
    paint(a, Y_ALL, shown);
    yRec.apply(null, [a].concat(rec));
    yCnt(a, neg);
  };
  var R_BAD = [String(Y_BORN), '00', String(Y_AGE2), true], R_OK = [String(Y_BORN), String(Y_NOW1), String(Y_AGE1), false], R_FIX = [String(1900 + Y_BORN), '2000', String(Y_AGE3), false];
  S.push({
    level: 'pro', id: 'date-bugs', title: 'Y2K, 2038 and the Reiwa Era Change', pillar: 'Dates', file: 'date-bugs.md',
    tag: 'Every way of storing dates <b>runs out</b> some day; good teams find the day before it arrives.',
    code: yN.code,
    html:
      I('hcx-k-rec', 20, 20, '<div class="hd">Customer record (1990s system)</div>' +
        '<div class="hcx-row"><span>birth year</span><b id="hcx-k-born">75</b></div>' +
        '<div class="hcx-row"><span>this year</span><b id="hcx-k-now">99</b></div>' +
        '<div class="hcx-row" id="hcx-k-ra"><span>age = this year − birth year</span><b id="hcx-k-age">24</b></div>', { w: 330, cls: 'hcx-box blue hidden' }) +
      I('hcx-k-broke', 370, 20, '<div class="hd">What broke on 1 January 2000</div><small>ages and loan terms came out negative · 2000 sorted before 1999 · expiry dates read as 1900 · so banks, airlines and governments spent years testing beforehand</small>', { w: 410, cls: 'hcx-box red hidden' }) +
      I('hcx-k-fix', 370, 20, '<div class="hd">Fix 1: store four digits</div><small>change every file, screen and report that holds a year: the real fix, and the costly one</small>', { w: 410, cls: 'hcx-box green hidden' }) +
      I('hcx-k-wt', 20, 150, f('Fix 2: a pivot window at {0} (cheaper, but it only moves the problem)', Y_PIVOT), { w: 760, cls: 'hcx-cap hidden' }) +
      Y_WIN.map(function (yy, k) {
        return I('hcx-k-w' + k, 20 + k * 192, 174, (yy < 10 ? '0' : '') + yy + ' → <b>' + yWin(yy) + '</b>', { w: 176, cls: 'hcx-tag ' + (yy < Y_PIVOT ? 'green' : 'amber') + ' hidden' });
      }).join('') +
      I('hcx-k-cnt', 20, 226, '<div class="hd">Seconds since 1970 in a signed 32-bit number</div><div class="hcx-bits">' + range(32).map(function (k) {
        return '<i id="hcx-k-b' + k + '">0</i>';
      }).join('') + '</div><div class="hcx-row"><span>value</span><b id="hcx-k-cv"></b></div><div class="hcx-row"><span>date</span><b id="hcx-k-cd"></b></div>', { w: 760, cls: 'hcx-box blue hidden' }) +
      I('hcx-k-et', 20, 20, 'Japanese era dates: same day, new era name', { w: 760, cls: 'hcx-cap hidden' }) +
      I('hcx-k-eras', 20, 46, '<div class="hcx-era"><span class="hcx-era0">平成 Heisei · 1989–2019</span><span class="hcx-era1">令和 Reiwa · from 1 May 2019</span></div>', { w: 760, cls: 'hidden' }) +
      Y_ERA.map(function (d, k) {
        return I('hcx-k-e' + k, 20 + k * 256, 110, '<div class="hd">' + d[0] + '-' + (d[1] < 10 ? '0' : '') + d[1] + '-' + (d[2] < 10 ? '0' : '') + d[2] + '</div><b class="hcx-jp">' + Y_ERA_S[k] + '</b>', { w: 240, cls: 'hcx-box ' + (k === 0 ? 'gray' : 'purple') + ' hidden' });
      }).join('') +
      I('hcx-k-note', 20, 200, '元年 (gannen) = “first year”. The new name was announced on 1 April 2019, one month ahead, so printed forms, calendars and code had very little time.', { w: 760, cls: 'hcx-tag amber hidden' }) +
      moral('hcx-k-moral', 'Every date format has an end; find yours before it arrives'),
    steps: [
      { line: yN.at('t', 'a1'), say: 'In the 1960s–80s memory was expensive, so programs stored years as two digits: <b>75</b> for 1975. In 1999 the maths still works: 99 − 75 = 24.', run: function (a) {
        yPaint(a, 'hcx-k-rec', R_OK, false);
      }, wait: 4200 },
      { line: yN.at('a2'), say: f('On 1 January 2000 the year becomes 00, and the same customer is suddenly <b>{0}</b> years old. Interest, ages, expiry dates: everything built on that subtraction breaks.', Y_AGE2), run: function (a) {
        yPaint(a, 'hcx-k-rec hcx-k-broke', R_BAD, false);
        a.flash('hcx-k-ra', 'shake');
      }, wait: 4400 },
      { line: yN.at('h1', 'f1'), say: f('The real fix is <b>four digits</b>: 2000 − 1975 = {0}. It means changing every file, screen and report that holds a year.', Y_AGE3), run: function (a) {
        yPaint(a, 'hcx-k-rec hcx-k-fix', R_FIX, false);
      }, wait: 4200 },
      { line: yN.at('f2', 'f3'), say: f('A cheaper patch: a <b>pivot window</b>. Below {0} means 2000s, {0} and above means 1900s. It works, but only until the window itself runs out.', Y_PIVOT), run: function (a) {
        yPaint(a, 'hcx-k-rec hcx-k-fix hcx-k-wt ' + Y_WC.join(' '), R_FIX, false);
      }, wait: 4400 },
      { line: yN.at('h2', 'y1'), say: f('The next cliff is already scheduled. Many systems count <b>seconds since 1970</b> in a signed 32-bit number. Its largest value, {0}, is {1}.', fmt(Y_MAX), yIso(Y_D1)), run: function (a) {
        yPaint(a, 'hcx-k-rec hcx-k-fix hcx-k-wt hcx-k-cnt ' + Y_WC.join(' '), R_FIX, false);
      }, wait: 4600 },
      { line: yN.at('y2'), say: f('One second later the top bit flips, the number turns <b>negative</b>, and the clock jumps back to {0}. Old embedded devices and file formats still carry this.', yIso(Y_D2)), run: function (a) {
        yPaint(a, 'hcx-k-rec hcx-k-fix hcx-k-wt hcx-k-cnt ' + Y_WC.join(' '), R_FIX, true);
        a.flash('hcx-k-b0');
      }, wait: 4600 },
      { line: yN.at('h3', 'e1', 'e2'), say: 'Japan had its own date event. Many forms and systems use the <b>era</b> year. On 1 May 2019 Heisei ended and Reiwa began, so year 31 became year 1 overnight.', run: function (a) {
        yPaint(a, 'hcx-k-et hcx-k-eras', R_FIX, true);
      }, wait: 4400 },
      { line: yN.at('e1', 'e2'), say: 'Same calendar, different labels. Code that assumed Heisei forever printed wrong dates. With only a month’s notice of the name, teams that had a <b>tested era table</b> were fine.', run: function (a) {
        yPaint(a, 'hcx-k-et hcx-k-eras hcx-k-note ' + Y_EC.join(' '), R_FIX, true);
      }, wait: 4600 },
      { line: yN.at('h4', 'k1'), say: 'Two-digit years, 32-bit seconds, era names: each format has a built-in end. Put <b>date limits</b> in your system’s risk list now.', run: function (a) {
        yPaint(a, 'hcx-k-et hcx-k-eras hcx-k-note hcx-k-moral ' + Y_EC.join(' '), R_FIX, true);
      }, wait: 4000 }
    ]
  });

  /* ======================= 12. Using History to Judge an AI Project ======================= */
  var hN = notes('ai-hype-check', [
    ['t', '# The request'],
    ['a1', '- Hokuto Parts (fictional): “Can an LLM answer our support tickets?”'],
    ['a2', '- A vendor promises 90% automation'],
    ['b0', ''],
    ['h1', '# Three warnings from history'],
    ['w1', '- Overpromise → winter: agree goals you can measure'],
    ['w2', '- Brittle rules → test with real, messy inputs'],
    ['w3', '- Benchmarks ≠ your work: measure on your own data'],
    ['b1', ''],
    ['h2', '# A small pilot'],
    ['p1', '- 400 past tickets; a person takes 12 minutes each today'],
    ['p2', '- The model drafts in polite Japanese; staff check every reply'],
    ['b2', ''],
    ['h3', '# Read the numbers'],
    ['r1', '- Count accepted, edited and rejected drafts'],
    ['r2', '- Count wrong facts, and the time really saved'],
    ['r3', '- Decide: scale, adjust, or stop'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', '- Judge AI by measured results on your own work']
  ]);
  var H_N = 400, H_ACC = 212, H_EDIT = 128, H_REJ = 60, H_WRONG = 18;
  var H_MIN = { base: 12, acc: 3, edit: 7, rej: 13 };
  var H_BASE = H_N * H_MIN.base, H_PILOT = H_ACC * H_MIN.acc + H_EDIT * H_MIN.edit + H_REJ * H_MIN.rej;
  var H_SAVE = pct(H_BASE - H_PILOT, H_BASE), H_USE = pct(H_ACC + H_EDIT, H_N), H_WP = Math.round(H_WRONG / H_N * 1000) / 10;
  if (H_ACC + H_EDIT + H_REJ !== H_N || H_BASE !== 4800 || H_PILOT !== 2312 || H_SAVE !== 52 || H_USE !== 85 || H_WP !== 4.5 || pct(H_ACC, H_N) !== 53) throw new Error('ai-hype-check: data drifted');
  var H_W = 700;
  var hw = function (n) { return Math.round(n / H_N * H_W); };
  var H_ALL = ['hcx-l-req', 'hcx-l-hype', 'hcx-l-w0', 'hcx-l-w1', 'hcx-l-w2', 'hcx-l-pilot', 'hcx-l-ft', 'hcx-l-fun', 'hcx-l-wrong', 'hcx-l-tt', 'hcx-l-t0', 'hcx-l-t1',
    'hcx-l-dec', 'hcx-l-rep', 'hcx-l-moral'];
  var hPaint = function (a, shown) { paint(a, H_ALL, shown); };
  var H_WARN = [['Overpromise → winter', 'AI winters followed big claims. Agree on goals you can measure before you start.', 'blue'],
    ['Brittle rules', 'Expert systems failed on cases nobody foresaw. Test with real, messy tickets, not demos.', 'amber'],
    ['Benchmarks ≠ your work', 'A top score on a public test says little about your products and your customers.', 'purple']];
  S.push({
    level: 'pro', id: 'ai-hype-check', title: 'Using History to Judge an AI Project', pillar: 'Judgement', file: 'ai-pilot.md',
    tag: 'AI history repeats a pattern of <b>big claims</b>; a measured pilot on your own work tells you what is real.',
    code: hN.code,
    html:
      I('hcx-l-req', 20, 14, '<div class="hd">Hokuto Parts, Nagoya (fictional)</div><small>support lead: “Can an LLM answer our customer tickets? A vendor says it automates 90%.”</small>', { w: 380, cls: 'hcx-box gray hidden' }) +
      I('hcx-l-hype', 420, 14, '<div class="hd">Sound familiar?</div><small>1960s: human-level AI promised within a generation · 1980s: expert systems sold as replacing specialists</small>', { w: 360, cls: 'hcx-box red hidden' }) +
      H_WARN.map(function (w, k) {
        return I('hcx-l-w' + k, 20 + k * 256, 120, '<div class="hd">' + w[0] + '</div><small>' + w[1] + '</small>', { w: 240, cls: 'hcx-box ' + w[2] + ' hidden' });
      }).join('') +
      I('hcx-l-pilot', 20, 14, '<div class="hd">Pilot design (2 weeks)</div>' +
        '<div class="hcx-row"><span>past tickets</span><b>' + H_N + '</b></div>' +
        '<div class="hcx-row"><span>today, per ticket</span><b>' + f('{0} min', H_MIN.base) + '</b></div>' +
        '<div class="hcx-row"><span>model</span><b>drafts only</b></div>' +
        '<div class="hcx-row"><span>staff</span><b>check every reply and its keigo</b></div>', { w: 380, cls: 'hcx-box blue hidden' }) +
      I('hcx-l-ft', 20, 196, f('What happened to the {0} drafts', H_N), { w: 760, cls: 'hcx-cap hidden' }) +
      I('hcx-l-fun', 20, 220, '<div class="hcx-stack">' +
        '<i class="green" style="width:' + hw(H_ACC) + 'px"><b>' + f('sent as is {0}', H_ACC) + '</b></i>' +
        '<i class="amber" style="width:' + hw(H_EDIT) + 'px"><b>' + f('edited {0}', H_EDIT) + '</b></i>' +
        '<i class="red" style="width:' + hw(H_REJ) + 'px"><b>' + f('rejected {0}', H_REJ) + '</b></i></div>' +
        '<small>' + f('usable (as is + edited): {0}% · not the vendor’s 90%', H_USE) + '</small>', { w: 760, cls: 'hcx-funnel hidden' }) +
      I('hcx-l-wrong', 420, 120, f('{0} drafts ({1}%) stated a wrong fact, such as a part number or a delivery date', H_WRONG, H_WP), { w: 360, cls: 'hcx-tag red hidden' }) +
      I('hcx-l-tt', 20, 290, 'Staff minutes for 400 tickets', { w: 760, cls: 'hcx-cap hidden' }) +
      I('hcx-l-t0', 20, 312, '<i class="hcx-hbar gray" style="width:' + Math.round(H_BASE / 8) + 'px"></i><span class="hcx-lbl">' + f('today: {0} min', fmt(H_BASE)) + '</span>', { w: 760, cls: 'hcx-bars3 hidden' }) +
      I('hcx-l-t1', 20, 342, '<i class="hcx-hbar green" style="width:' + Math.round(H_PILOT / 8) + 'px"></i><span class="hcx-lbl">' + f('with drafts: {0} min ({1}% less)', fmt(H_PILOT), H_SAVE) + '</span>', { w: 760, cls: 'hcx-bars3 hidden' }) +
      I('hcx-l-dec', 420, 14, '<div class="hd">Decision: adjust, then scale</div><small>keep a person on every reply · let the model search the product manuals (retrieval) · goal: wrong facts under 2% in the next pilot</small>', { w: 360, cls: 'hcx-box green hidden' }) +
      I('hcx-l-rep', 20, 190, '<div class="hd">Three lines for leadership</div><small>' + f('1. Drafts save about {0}% of staff time on real tickets.', H_SAVE) + '<br>' +
        f('2. {0}% of drafts had a wrong fact, so people must check.', H_WP) + '<br>3. Next: connect the manuals, re-test, then decide on rollout.</small>', { w: 760, cls: 'hcx-box purple hidden' }) +
      moral('hcx-l-moral', 'Judge AI by measured results on your own work'),
    steps: [
      { line: hN.at('t', 'a1', 'a2'), say: 'A fictional parts maker in Nagoya asks: can an LLM answer our support tickets? A vendor promises <b>90% automation</b>.', run: function (a) {
        hPaint(a, 'hcx-l-req');
      }, wait: 3800 },
      { line: hN.at('a2', 'h1'), say: 'You know this tune. In the 1960s and 1980s, confident claims about AI came before the <b>winters</b>. History is your best tool for asking good questions.', run: function (a) {
        hPaint(a, 'hcx-l-req hcx-l-hype');
      }, wait: 4000 },
      { line: hN.at('w1', 'w2', 'w3'), say: 'Three lessons apply: agree <b>measurable goals</b>; test on real, messy cases (expert systems broke on surprises); and do not trust public benchmark scores to predict your work.', run: function (a) {
        hPaint(a, 'hcx-l-req hcx-l-hype hcx-l-w0 hcx-l-w1 hcx-l-w2');
      }, wait: 4800 },
      { line: hN.at('h2', 'p1', 'p2'), say: f('So run a small pilot: {0} real past tickets. The model only <b>drafts</b> replies in polite Japanese; staff check every one. Today a ticket takes {1} minutes.', H_N, H_MIN.base), run: function (a) {
        hPaint(a, 'hcx-l-pilot');
      }, wait: 4400 },
      { line: hN.at('h3', 'r1'), say: f('Results: {0} drafts sent as is, {1} edited, {2} rejected. Usable: <b>{3}%</b>. Useful, but not the promised 90% automation.', H_ACC, H_EDIT, H_REJ, H_USE), run: function (a) {
        hPaint(a, 'hcx-l-pilot hcx-l-ft hcx-l-fun');
      }, wait: 4400 },
      { line: hN.at('r2'), say: f('Worse news hides in the details: <b>{0} drafts</b> ({1}%) stated a wrong fact, such as a part number. Without a human check, those reach customers.', H_WRONG, H_WP), run: function (a) {
        hPaint(a, 'hcx-l-pilot hcx-l-ft hcx-l-fun hcx-l-wrong');
        a.flash('hcx-l-wrong');
      }, wait: 4400 },
      { line: hN.at('r2'), say: f('Time is what matters to the team. Checking and fixing drafts took {0} minutes against {1} today: about <b>{2}% less</b> work.', fmt(H_PILOT), fmt(H_BASE), H_SAVE), run: function (a) {
        hPaint(a, 'hcx-l-pilot hcx-l-ft hcx-l-fun hcx-l-wrong hcx-l-tt hcx-l-t0 hcx-l-t1');
      }, wait: 4400 },
      { line: hN.at('r3'), say: 'Decision: not “stop” and not “automate everything”, but <b>adjust, then scale</b>: keep human review, let the model look things up in the manuals, and set a target for wrong facts.', run: function (a) {
        hPaint(a, 'hcx-l-pilot hcx-l-dec hcx-l-ft hcx-l-fun hcx-l-tt hcx-l-t0 hcx-l-t1');
      }, wait: 4600 },
      { line: hN.at('h4', 'k1'), say: 'The report to leadership is three plain lines, each backed by a number. That is how you avoid both hype and an AI winter in your own company.', run: function (a) {
        hPaint(a, 'hcx-l-pilot hcx-l-dec hcx-l-rep hcx-l-tt hcx-l-t0 hcx-l-t1 hcx-l-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'legacy-modernization': {
      facts: [['COBOL (1959)', 'Business language shaped by Grace Hopper’s earlier work; still common in finance and government'],
        ['Strangler fig pattern', 'Route traffic through a facade and replace the old system piece by piece'],
        ['Parallel run', 'Old and new process the same input; differences are investigated before switching'],
        ['2025年の崖', 'The “2025 digital cliff” in METI’s DX Report (2018)']],
      pitfalls: ['A big-bang rewrite with a fixed date: hidden rules surface late and the cut-over fails.',
        'Translating COBOL line by line without understanding the business rules it holds.',
        'Waiting until the last expert retires before writing anything down.'],
      uses: ['Banks, insurers and local governments in Japan are moving core systems to new platforms in stages.',
        'The same pattern works for any old monolith, not only mainframes.'],
      interview: [{ q: 'How would you reduce risk when replacing a legacy core system?', a: 'Inventory it, capture the knowledge, put a facade in front, move the least-coupled slices first, and run old and new in parallel with automatic comparison before each switch.' }]
    },
    'date-bugs': {
      facts: [['Y2K', 'Two-digit years failing at 2000; fixed through years of global remediation'],
        ['Year 2038 problem', 'Signed 32-bit Unix time overflows at 2038-01-19 03:14:07 UTC'],
        ['Pivot (windowing)', 'Reading two-digit years relative to a chosen cut-off year'],
        ['和暦 (wareki)', 'Japanese era years; Reiwa 1 started on 1 May 2019']],
      pitfalls: ['Calling Y2K a hoax: little went wrong because so much was fixed in advance.',
        'Hard-coding era names or start dates in many places instead of one tested table.',
        'Storing local time without a time zone.'],
      uses: ['Use 64-bit timestamps and ISO 8601 dates (2026-12-25) in data; format for people only at the edge.',
        'Japanese systems that print era dates keep an era table that can be updated without a code release.'],
      interview: [{ q: 'What is the year 2038 problem and how do you fix it?', a: 'Seconds since 1970 stored in a signed 32-bit integer overflow in January 2038. Use 64-bit time types and check databases, file formats and embedded devices that still use 32 bits.' }]
    },
    'ai-hype-check': {
      facts: [['Pilot', 'A small, time-boxed trial on real work with a baseline to compare against'],
        ['Baseline', 'How long or how well the work is done today, measured the same way'],
        ['Human in the loop', 'A person reviews or approves model output before it takes effect'],
        ['Retrieval (RAG)', 'The model looks up trusted documents and answers from them']],
      pitfalls: ['Measuring on demo inputs instead of real tickets.',
        'Counting “drafts produced” instead of time saved and errors made.',
        'No baseline, so nobody can say whether things got better.'],
      uses: ['Customer support, internal help desks, report drafting and code review assistants.',
        'In Japan, checking keigo and company-specific wording is part of the review.'],
      interview: [{ q: 'A vendor claims 90% automation. How do you check it?', a: 'Agree measurable goals, run a short pilot on our own real data with a baseline, count usable outputs, errors and real time saved, then decide to scale, adjust or stop.' }]
    }
  });
})();
