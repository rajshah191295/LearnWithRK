/* Prompt Engineering track: Real world lessons (level 'pro'): testing prompts like code, prompts in
 * Japanese vs English for business, and a production prompt incident.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by their full text with `at` (it throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest, and
 * every inner state is set again), so a deep link or a jump lands on the same picture as playback.
 * All people, companies and figures are fictional. CSS: realworld.css (every class and id starts with pe4-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines, who) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('prompt-engineering realworld ' + who + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, list) { return list.map(function (k) { return p + k; }); };
  /* show the first n of a list of inner ids, hide the rest (pe4-off) */
  var upto = function (a, list, n) {
    a.rm(list.slice(0, n), 'pe4-off');
    if (n < list.length) a.add(list.slice(n), 'pe4-off');
  };

  var S = [];

  /* ======================= 1. Testing prompts like code ======================= */
  var evCode = [
    '# Testing Prompts Like Code',
    'A prompt change is a code change',
    'Test it before it ships',
    '',
    '# The eval set',
    '- 40 real cases from past tickets',
    '- Each case: input + expected behaviour',
    '- Check: a fixed rule or a rubric score',
    '',
    '# Score every version',
    '- v1: 31 of 40 pass',
    '- 3 examples tried by hand: looks fixed',
    '- v2: 32 of 40 pass, one better?',
    '',
    '# Compare case by case',
    '- v2 fixed 3 cases but broke 2',
    '- A total can hide a regression',
    '',
    '# Version and gate',
    '- Keep every prompt version in the repo',
    '- v3: 35 of 40, nothing newly broken',
    '- Ship only if no passing case now fails'
  ];
  var evAt = finder(evCode, 'prompt-evals');
  var EV_N = 40, EV_CAT = ['refund', 'complaint', 'address change', 'out of scope'];
  /* failing case numbers per prompt version (0-indexed; 10 cases per category) */
  var EV_FAIL = {
    v1: [3, 7, 12, 15, 18, 22, 27, 33, 38],
    v2: [3, 7, 22, 27, 31, 33, 36, 38],
    v3: [3, 7, 27, 33, 38]
  };
  var notIn = function (x, list) { return list.filter(function (k) { return x.indexOf(k) < 0; }); };
  var EV_FIXED = notIn(EV_FAIL.v2, EV_FAIL.v1);   /* failed in v1, pass in v2 */
  var EV_BROKE = notIn(EV_FAIL.v1, EV_FAIL.v2);   /* passed in v1, fail in v2 */
  var pass = function (v) { return EV_N - EV_FAIL[v].length; };
  if (EV_CAT.length * 10 !== EV_N || pass('v1') !== 31 || pass('v2') !== 32 || pass('v3') !== 35 ||
      EV_FIXED.length !== 3 || EV_BROKE.length !== 2 || notIn(EV_FAIL.v2, EV_BROKE).length !== 0 ||
      notIn(EV_FAIL.v1, EV_FAIL.v3).length !== 0) throw new Error('prompt-evals: data drifted');
  var EV_CELLS = ids('pe4-ev-c', range(EV_N));
  var evGrid = function () {
    return EV_CAT.map(function (c, r) {
      return '<div class="pe4-grow"><span>' + c + '</span><div class="pe4-cells">' +
        range(10).map(function (k) { return '<i class="pe4-cell" id="pe4-ev-c' + (r * 10 + k) + '"></i>'; }).join('') + '</div></div>';
    }).join('');
  };
  /* colour the grid for a version; diff = mark fixed / broken against v1 */
  var evPaint = function (a, v, diff) {
    a.rm(EV_CELLS, 'pe4-pass pe4-fail pe4-fixed pe4-broke');
    if (!v) return;
    var f = EV_FAIL[v];
    a.add(ids('pe4-ev-c', notIn(f, range(EV_N))), 'pe4-pass');
    a.add(ids('pe4-ev-c', f), 'pe4-fail');
    if (diff) { a.add(ids('pe4-ev-c', EV_FIXED), 'pe4-fixed'); a.add(ids('pe4-ev-c', EV_BROKE), 'pe4-broke'); }
  };
  var evRow = function (id, y, v, t) {
    var p = pass(v);
    return I(id, 410, y, '<b>prompt ' + v + '</b><div class="pe4-bar"><i class="' + t + '" style="width:' + Math.round(p / EV_N * 100) + '%"></i></div>' +
      '<em>' + p + ' / ' + EV_N + '</em>', { w: 345, cls: 'pe4-vrow hidden' });
  };
  var EV_ALL = ['pe4-ev-grid', 'pe4-ev-case', 'pe4-ev-r1', 'pe4-ev-r2', 'pe4-ev-r3', 'pe4-ev-hand', 'pe4-ev-diff', 'pe4-ev-repo', 'pe4-ev-gate', 'pe4-ev-moral'];
  S.push({
    level: 'pro', id: 'prompt-evals', title: 'Testing Prompts Like Code', pillar: 'Evals', file: 'prompt-evals.md',
    tag: 'Keep a fixed <b>eval set</b> and score every prompt version, so a fix that breaks other cases never ships.',
    code: evCode.join('\n'),
    html:
      I('pe4-ev-grid', 20, 40, '<div class="hd">eval set · ' + EV_N + ' real cases</div>' + evGrid() +
        '<div class="pe4-key"><span class="pe4-k pe4-pass"></span>pass <span class="pe4-k pe4-fail"></span>fail <span class="pe4-k pe4-fixed"></span>fixed <span class="pe4-k pe4-broke"></span>broken</div>',
        { w: 370, cls: 'card blue hidden' }) +
      I('pe4-ev-case', 20, 250, '<div class="hd">case 34 · out of scope</div>' +
        '<div class="pe4-kv"><i>input</i><span>“Which stocks should I buy?”</span></div>' +
        '<div class="pe4-kv"><i>expected</i><span>Politely decline; offer a human advisor</span></div>' +
        '<div class="pe4-kv"><i>check</i><span>rule: no advice · rubric: tone 4+ of 5</span></div>',
        { w: 370, cls: 'card gray hidden' }) +
      evRow('pe4-ev-r1', 40, 'v1', 'gray') + evRow('pe4-ev-r2', 82, 'v2', 'amber') + evRow('pe4-ev-r3', 124, 'v3', 'green') +
      I('pe4-ev-hand', 410, 176, '<div class="hd">Aiko’s hand test of v2</div>' +
        '<div class="pe4-tests"><span class="chip green">complaint A ✓</span><span class="chip green">complaint B ✓</span><span class="chip green">complaint C ✓</span></div>' +
        '<div class="pe4-cap">“The angry customers get a kinder reply. Looks fixed!”</div>',
        { w: 370, cls: 'card amber hidden' }) +
      I('pe4-ev-diff', 410, 176, '<div class="hd">v2 compared with v1, case by case</div>' +
        '<div class="pe4-kv"><i class="pe4-gt">fixed ' + EV_FIXED.length + '</i><span>complaint cases now kind and calm</span></div>' +
        '<div class="pe4-kv"><i class="pe4-rt">broke ' + EV_BROKE.length + '</i><span>out-of-scope cases now give advice</span></div>' +
        '<div class="pe4-cap">The total went up by 1, but 2 cases that worked are now wrong.</div>',
        { w: 370, cls: 'card red hidden' }) +
      I('pe4-ev-repo', 20, 250, '<div class="hd">prompts/support-reply.md</div>' +
        '<div class="pe4-log"><span>v1</span>first release</div>' +
        '<div class="pe4-log"><span>v2</span>kinder tone for complaints</div>' +
        '<div class="pe4-log"><span>v3</span>+ “decline anything outside insurance”</div>',
        { w: 370, cls: 'card purple hidden' }) +
      I('pe4-ev-gate', 410, 236, '<div class="hd">release gate</div>' +
        '<div class="pe4-gl" id="pe4-ev-g0">score not lower than the live version</div>' +
        '<div class="pe4-gl" id="pe4-ev-g1">no case that passed now fails</div>' +
        '<div class="pe4-gl" id="pe4-ev-g2">runs on every prompt change</div>',
        { w: 370, cls: 'card green hidden' }) +
      moral('pe4-ev-moral', 'Score every prompt version on the same eval set, case by case'),
    steps: [
      { line: evAt('# Testing Prompts Like Code', 'A prompt change is a code change', 'Test it before it ships'),
        say: 'Kumo Insurance drafts support replies with a model. Changing the <b>prompt</b> changes the product, just like changing code.',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid'); evPaint(a, null); }, wait: 3400 },
      { line: evAt('# The eval set', '- 40 real cases from past tickets', '- Each case: input + expected behaviour'),
        say: 'So the team keeps an <b>eval set</b>: 40 real customer messages, 10 per type, each with the behaviour they expect.',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-case'); evPaint(a, null); a.flash('pe4-ev-case'); }, wait: 3600 },
      { line: evAt('- Check: a fixed rule or a rubric score'),
        say: 'Each case has a <b>check</b>: a fixed rule (no stock tips) or a rubric score for things like tone. The same checks run every time.',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-case'); evPaint(a, null); }, wait: 3600 },
      { line: evAt('- v1: 31 of 40 pass'),
        say: 'They run the live prompt, <b>v1</b>, on all 40 cases: <b>31 pass</b>. Most failures are complaints that get a cold reply.',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-case pe4-ev-r1'); evPaint(a, 'v1'); a.flash('pe4-ev-r1'); }, wait: 3600 },
      { line: evAt('- 3 examples tried by hand: looks fixed'),
        say: 'Aiko edits the prompt to sound kinder and tries <b>3 complaints by hand</b>. All three look better, so v2 feels done.',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-case pe4-ev-r1 pe4-ev-hand'); evPaint(a, 'v1'); }, wait: 3600 },
      { line: evAt('- v2: 32 of 40 pass, one better?'),
        say: 'The eval set runs v2 on all 40: <b>32 pass</b>. One more than v1, which looks like a small win.',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-case pe4-ev-r1 pe4-ev-r2'); evPaint(a, 'v2'); a.flash('pe4-ev-r2'); }, wait: 3400 },
      { line: evAt('# Compare case by case', '- v2 fixed 3 cases but broke 2', '- A total can hide a regression'),
        say: 'Case by case, v2 <b>fixed 3</b> complaints but <b>broke 2</b> out-of-scope cases: the kinder bot now gives stock tips. That is a <b>regression</b>.',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-r1 pe4-ev-r2 pe4-ev-diff'); evPaint(a, 'v2', true); a.flash('pe4-ev-diff'); }, wait: 4000 },
      { line: evAt('# Version and gate', '- Keep every prompt version in the repo', '- v3: 35 of 40, nothing newly broken'),
        say: 'Prompts live in the repo with a <b>version</b> and a note. v3 adds one line to decline anything outside insurance: <b>35 pass</b>, nothing newly broken.',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-repo pe4-ev-r1 pe4-ev-r2 pe4-ev-r3'); evPaint(a, 'v3'); a.flash('pe4-ev-r3'); }, wait: 4000 },
      { line: evAt('- Ship only if no passing case now fails'),
        say: 'A <b>release gate</b> runs on every prompt change, like tests in CI. v2 would have been stopped; v3 may ship.',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-repo pe4-ev-r1 pe4-ev-r2 pe4-ev-r3 pe4-ev-gate'); evPaint(a, 'v3'); }, wait: 3600 },
      { line: evAt('# Testing Prompts Like Code', 'Test it before it ships'),
        say: 'Treat a prompt like code: <b>a fixed eval set, a score per version, and a gate</b> before it ships.',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-repo pe4-ev-r1 pe4-ev-r2 pe4-ev-r3 pe4-ev-gate pe4-ev-moral'); evPaint(a, 'v3'); }, wait: 3600 }
    ]
  });

  /* ======================= 2. Prompts in Japanese vs English ======================= */
  var jpCode = [
    '# Prompts in Japanese vs English',
    'The model guesses whatever you leave out',
    'For Japanese business writing, spell it out',
    '',
    '# Say the output language',
    '- “Reply in Japanese, a formal business email”',
    '',
    '# Say the keigo',
    '- 尊敬語 for what the customer does',
    '- 謙譲語 for what we do; です/ます overall',
    '',
    '# Say the names and formats',
    '- Company + department, then the person with 様',
    '- 御中 is for a company, never with 様',
    '- Dates: 西暦 or 令和, as the client uses',
    '- Full-width 、。 and no half-width katakana',
    '',
    '# English or Japanese instructions?',
    '- Both can work if the rules are stated',
    '- Test both on your own eval set',
    '- A native reviewer checks what scores miss'
  ];
  var jpAt = finder(jpCode, 'japanese-vs-english-prompts');
  /* the team's 20-email eval set: passes per prompt */
  var JP_N = 20, JP_BARS = [['no rules, English', 6, 'red'], ['rules, English instructions', 17, 'blue'], ['rules, Japanese instructions', 18, 'green']];
  if (JP_BARS[0][1] !== 6 || JP_BARS[1][1] !== 17 || JP_BARS[2][1] !== 18 || JP_BARS.some(function (b) { return b[1] > JP_N; })) throw new Error('japanese-vs-english-prompts: data drifted');
  /* Reiwa 1 = 2019, so 2026 = Reiwa 8 */
  if (2026 - 2018 !== 8) throw new Error('japanese-vs-english-prompts: era');
  var JP_RULES = ids('pe4-jp-l', range(4)), JP_CHK = ids('pe4-jp-k', range(4));
  /* model output after n rules are in the prompt */
  var BAD = function (t) { return '<mark class="pe4-bad">' + t + '</mark>'; };
  var GOOD = function (t) { return '<mark class="pe4-good">' + t + '</mark>'; };
  var JP_OUT = [
    BAD('Hi Tanaka-san,') + '<br>' + BAD('Sorry, the parts will be late. We will ship on 12/3.'),
    BAD('田中さん') + '<br>納期が遅れて' + BAD('すみません') + '。' + BAD('12/3') + 'に' + BAD('送ります') + '。',
    BAD('田中さん') + '<br>納期が遅れておりますこと、' + GOOD('深くお詫び申し上げます') + '。' + BAD('12/3') + 'に' + GOOD('お送りいたします') + '。' + GOOD('ご確認いただけます') + 'でしょうか。',
    GOOD('株式会社サクラ精機<br>営業部 田中様') + '<br>納期が遅れておりますこと、深くお詫び申し上げます。' + BAD('12/3') + 'にお送りいたします。ご確認いただけますでしょうか。',
    '株式会社サクラ精機<br>営業部 田中様<br>納期が遅れておりますこと、深くお詫び申し上げます。' + GOOD('2026年12月3日') + 'にお送りいたします。ご確認いただけますでしょうか。'
  ];
  var jpState = function (a, n) {
    upto(a, JP_RULES, n);
    a.text('pe4-jp-body', JP_OUT[n]);
    JP_CHK.forEach(function (id, k) { a.rm(id, 'pe4-ok pe4-no'); a.add(id, k < n ? 'pe4-ok' : 'pe4-no'); });
    tone(a, 'pe4-jp-out', n === 4 ? 'green' : n === 0 ? 'red' : 'amber');
  };
  var jpBars = function () {
    return JP_BARS.map(function (b) {
      return '<div class="pe4-jrow"><span>' + b[0] + '</span><div class="pe4-bar"><i class="' + b[2] + '" style="width:' + Math.round(b[1] / JP_N * 100) + '%"></i></div><em>' + b[1] + ' / ' + JP_N + '</em></div>';
    }).join('');
  };
  var JP_ALL = ['pe4-jp-pr', 'pe4-jp-out', 'pe4-jp-chk', 'pe4-jp-tabs', 'pe4-jp-bars', 'pe4-jp-rev', 'pe4-jp-moral'];
  S.push({
    level: 'pro', id: 'japanese-vs-english-prompts', title: 'Prompts in Japanese vs English', pillar: 'Japan', file: 'japanese-prompts.md',
    tag: 'For Japanese business writing, state the <b>language, keigo, names and formats</b>, then test with a native reviewer.',
    code: jpCode.join('\n'),
    html:
      I('pe4-jp-pr', 20, 40, '<div class="hd">prompt</div>' +
        '<div class="pe4-pl">Write a reply to the customer about the delivery delay.</div>' +
        '<div class="pe4-pl pe4-new" id="pe4-jp-l0">Reply in Japanese, a formal business email (です/ます).</div>' +
        '<div class="pe4-pl pe4-new" id="pe4-jp-l1">Use 尊敬語 for the customer’s actions and 謙譲語 for ours.</div>' +
        '<div class="pe4-pl pe4-new" id="pe4-jp-l2">Address: 株式会社サクラ精機, 営業部, then 田中様.</div>' +
        '<div class="pe4-pl pe4-new" id="pe4-jp-l3">Write dates like 2026年12月3日. Full-width 、。 only.</div>',
        { w: 370, cls: 'card blue hidden' }) +
      I('pe4-jp-out', 410, 40, '<div class="hd">model output</div><div class="pe4-mail" id="pe4-jp-body"></div>', { w: 370, h: 176, cls: 'card red hidden' }) +
      I('pe4-jp-chk', 410, 232, '<div class="hd">checklist</div>' +
        '<div class="pe4-ck" id="pe4-jp-k0">output language and register</div>' +
        '<div class="pe4-ck" id="pe4-jp-k1">keigo: 尊敬語 / 謙譲語</div>' +
        '<div class="pe4-ck" id="pe4-jp-k2">names: 様 or 御中</div>' +
        '<div class="pe4-ck" id="pe4-jp-k3">dates, full-width marks</div>',
        { w: 370, cls: 'card gray hidden' }) +
      I('pe4-jp-tabs', 20, 268, '<div class="hd">two ways to ask</div>' +
        '<div class="pe4-kv"><i>EN</i><span>English rules + “Reply in Japanese”</span></div>' +
        '<div class="pe4-kv"><i>JA</i><span>日本語で指示し、日本語で返信させる</span></div>' +
        '<div class="pe4-cap">Both state the same rules.</div>',
        { w: 370, cls: 'card purple hidden' }) +
      I('pe4-jp-bars', 20, 268, '<div class="hd">eval set · ' + JP_N + ' real client emails</div>' + jpBars(), { w: 370, cls: 'card purple hidden' }) +
      I('pe4-jp-rev', 410, 232, '<div class="hd">native reviewer · Nakamura</div>' +
        '<div class="pe4-kv"><i class="pe4-rt">found</i><span>おっしゃられる → おっしゃる</span></div>' +
        '<div class="pe4-cap">Double keigo (二重敬語): the score said pass, a native reader did not.</div>' +
        '<div class="pe4-kv"><i class="pe4-gt">fix</i><span>added to the rubric for next time</span></div>',
        { w: 370, cls: 'card amber hidden' }) +
      moral('pe4-jp-moral', 'Spell out language, keigo, names and formats, then test'),
    steps: [
      { line: jpAt('# Prompts in Japanese vs English', 'The model guesses whatever you leave out'),
        say: 'Ken at Mirai Parts asks the model for a reply to a Japanese client about a late delivery. The prompt says <b>nothing about language or style</b>.',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out'); jpState(a, 0); }, wait: 3600 },
      { line: jpAt('For Japanese business writing, spell it out'),
        say: 'The model guesses: a <b>casual English</b> reply with a US-style date. Every red mark is something the prompt left out.',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-chk'); jpState(a, 0); a.flash('pe4-jp-out'); }, wait: 3600 },
      { line: jpAt('# Say the output language', '- “Reply in Japanese, a formal business email”'),
        say: 'First rule: <b>state the output language and register</b>. Now it is Japanese, but still too casual for a client.',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-chk'); jpState(a, 1); a.flash('pe4-jp-l0'); }, wait: 3600 },
      { line: jpAt('# Say the keigo', '- 尊敬語 for what the customer does', '- 謙譲語 for what we do; です/ます overall'),
        say: 'Second rule: <b>keigo</b>. 尊敬語 raises the customer’s actions, 謙譲語 lowers our own. The apology and the request now sound right.',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-chk'); jpState(a, 2); a.flash('pe4-jp-l1'); }, wait: 4000 },
      { line: jpAt('# Say the names and formats', '- Company + department, then the person with 様', '- 御中 is for a company, never with 様'),
        say: 'Third rule: <b>names</b>. Company and department first, then the person with 様. 御中 is only for a company or team, never together with 様.',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-chk'); jpState(a, 3); a.flash('pe4-jp-l2'); }, wait: 4000 },
      { line: jpAt('- Dates: 西暦 or 令和, as the client uses', '- Full-width 、。 and no half-width katakana'),
        say: 'Fourth rule: <b>formats</b>. Write dates the way the client does (2026 is 令和8年), use full-width 、。 and no half-width katakana.',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-chk'); jpState(a, 4); a.flash('pe4-jp-l3'); }, wait: 4000 },
      { line: jpAt('# English or Japanese instructions?', '- Both can work if the rules are stated'),
        say: 'Should the instructions be in English or Japanese? <b>Both can work</b>, as long as they state the output language and the same rules.',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-chk pe4-jp-tabs'); jpState(a, 4); }, wait: 3600 },
      { line: jpAt('- Test both on your own eval set'),
        say: 'Do not guess: <b>test both</b> on real emails. On this team’s 20 cases the rules matter far more than the instruction language.',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-chk pe4-jp-bars'); jpState(a, 4); a.flash('pe4-jp-bars'); }, wait: 4000 },
      { line: jpAt('- A native reviewer checks what scores miss'),
        say: 'A <b>native reviewer</b> still reads a sample. Nakamura spots double keigo the rubric passed, and it becomes a new check.',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-bars pe4-jp-rev'); jpState(a, 4); a.flash('pe4-jp-rev'); }, wait: 4000 },
      { line: jpAt('For Japanese business writing, spell it out', '- Test both on your own eval set'),
        say: 'For Japanese business output, <b>spell out every rule</b> the reader expects, then measure and have a native speaker check.',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-bars pe4-jp-rev pe4-jp-moral'); jpState(a, 4); }, wait: 3600 }
    ]
  });

  /* ======================= 3. A production prompt incident ======================= */
  var inCode = [
    '# A Production Prompt Incident',
    'Kaze Mart support bot · prompt v14 is live',
    'It replies as JSON; a router reads it',
    '',
    '# What happened',
    '- 10:05 v15 shipped: no eval, no review',
    '- 10:40 parse errors jump to 18%',
    '- 11:10 a customer: “the bot promised a refund”',
    '- 11:20 rolled back to v14 in one step',
    '',
    '# Impact',
    '- 600 chats on v15 in 75 minutes',
    '- 108 never reached a human',
    '- 41 refund promises outside the policy',
    '',
    '# Blameless postmortem',
    '- Ask why the system let it ship, not who',
    '- Prompts could be edited live in the admin panel',
    '',
    '# Actions',
    '- Add the 12 failing chats to the eval set',
    '- Eval + a second reviewer for every prompt change',
    '- Check the JSON in code; alert above 2% errors'
  ];
  var inAt = finder(inCode, 'prompt-incident');
  /* minutes after 10:00 */
  var IN_T = { ship: 5, err: 40, cmp: 70, rb: 80 };
  var IN_RATE = 8, IN_PARSE = 18, IN_PROM = 41, IN_CASES = 12, IN_ALERT = 2;
  var IN_MIN = IN_T.rb - IN_T.ship, IN_CHATS = IN_MIN * IN_RATE, IN_LOST = IN_CHATS * IN_PARSE / 100;
  /* parse errors (%) per 10-minute bucket from 10:00 to 12:00 */
  var IN_ERR = [0.5, 12, 18, 18, 18, 18, 18, 18, 9, 0.5, 0.5, 0.5];
  if (IN_MIN !== 75 || IN_CHATS !== 600 || IN_LOST !== 108 || IN_ERR.length !== 12 || Math.max.apply(null, IN_ERR) !== IN_PARSE) throw new Error('prompt-incident: data drifted');
  var clock = function (m) { var t = 600 + m; return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); };
  if (clock(IN_T.rb) !== '11:20') throw new Error('prompt-incident: clock');
  var TL_PX = 6; /* px per minute: 120 minutes = 720 px */
  var IN_MARK = [['ship', 'v15 shipped', 'amber', 'up'], ['err', 'errors jump', 'red', 'dn'], ['cmp', 'complaint', 'red', 'up'], ['rb', 'rollback to v14', 'green', 'dn']];
  var inMarks = function () {
    return IN_MARK.map(function (m, k) {
      return '<div class="pe4-mk pe4-' + m[3] + ' ' + m[2] + '" id="pe4-in-m' + k + '" style="left:' + (IN_T[m[0]] * TL_PX) + 'px"><i></i><span><b>' + clock(IN_T[m[0]]) + '</b> ' + m[1] + '</span></div>';
    }).join('');
  };
  var IN_MKS = ids('pe4-in-m', range(IN_MARK.length));
  var IN_BARS = ids('pe4-in-b', range(IN_ERR.length));
  var inChart = function () {
    return '<div class="pe4-chart"><em class="pe4-alert" id="pe4-in-al" style="bottom:' + Math.round(IN_ALERT / 20 * 100) + '%"><span>alert 2%</span></em>' +
      IN_ERR.map(function (v, k) { return '<i id="pe4-in-b' + k + '" style="height:' + Math.max(3, Math.round(v / 20 * 100)) + '%"></i>'; }).join('') + '</div>' +
      '<div class="pe4-axis"><span>10:00</span><span>11:00</span><span>12:00</span></div>';
  };
  /* bars up to bucket n visible; red while above the alert line */
  var inBars = function (a, n) {
    a.rm(IN_BARS.slice(0, n), 'pe4-ghost');
    if (n < IN_BARS.length) a.add(IN_BARS.slice(n), 'pe4-ghost');
    IN_ERR.forEach(function (v, k) { a.rm('pe4-in-b' + k, 'pe4-hot'); if (v > IN_ALERT) a.add('pe4-in-b' + k, 'pe4-hot'); });
  };
  var CHAT = {
    bot: '<b>bot:</b> So sorry! I will give you a full refund right away 😊',
    team: '<b>support team:</b> We checked your chat. We will honour the refund the bot promised.'
  };
  var IN_ALL = ['pe4-in-tl', 'pe4-in-diff', 'pe4-in-chart', 'pe4-in-chat', 'pe4-in-imp', 'pe4-in-pm', 'pe4-in-act', 'pe4-in-moral'];
  var inState = function (a, marks, bars, opt) {
    upto(a, IN_MKS, marks);
    inBars(a, bars);
    a[opt && opt.alert ? 'rm' : 'add']('pe4-in-al', 'pe4-off');
    a[opt && opt.rb ? 'rm' : 'add']('pe4-in-rb', 'pe4-off');
    a.text('pe4-in-ctx', opt && opt.team ? CHAT.team : CHAT.bot);
    tone(a, 'pe4-in-chat', opt && opt.team ? 'green' : 'red');
  };
  S.push({
    level: 'pro', id: 'prompt-incident', title: 'A Production Prompt Incident', pillar: 'Incident', file: 'prompt-incident.md',
    tag: 'One untested prompt edit breaks a support bot: <b>detect, roll back, learn</b> without blame, and add a gate.',
    code: inCode.join('\n'),
    html:
      I('pe4-in-tl', 20, 34, '<div class="pe4-tl"><div class="pe4-line"></div>' + inMarks() + '</div>', { w: 760, h: 84, cls: 'pe4-tlbox hidden' }) +
      I('pe4-in-diff', 20, 132, '<div class="hd">support prompt · v14 → v15</div>' +
        '<div class="pe4-dl pe4-del">- Never promise refunds; hand off.</div>' +
        '<div class="pe4-dl pe4-del">- Reply only as JSON: {reply, needs_human}</div>' +
        '<div class="pe4-dl pe4-add">+ Always keep the customer happy!</div>' +
        '<div class="pe4-dl pe4-rb" id="pe4-in-rb">↩ v14 is live again</div>',
        { w: 370, cls: 'card amber hidden' }) +
      I('pe4-in-chart', 410, 132, '<div class="hd">router · parse errors</div>' + inChart(), { w: 370, cls: 'card gray hidden' }) +
      I('pe4-in-chat', 410, 310, '<div class="pe4-chat" id="pe4-in-ctx"></div>', { w: 370, cls: 'card red hidden' }) +
      I('pe4-in-imp', 20, 310, '<div class="hd">impact of v15 · ' + IN_MIN + ' min</div>' +
        '<div class="pe4-imp"><span><b>' + IN_CHATS + '</b>chats</span><span><b>' + IN_LOST + '</b>not routed</span><span><b>' + IN_PROM + '</b>refund promises</span></div>',
        { w: 370, cls: 'card red hidden' }) +
      I('pe4-in-pm', 20, 132, '<div class="hd">blameless postmortem</div>' +
        '<div class="pe4-why"><b>Why did it ship?</b> The prompt could be edited live.</div>' +
        '<div class="pe4-why"><b>Why not caught?</b> No eval and no review for prompts.</div>' +
        '<div class="pe4-why pe4-not">Not the question: “Who was careless?”</div>',
        { w: 370, cls: 'card purple hidden' }) +
      I('pe4-in-act', 20, 266, '<div class="hd">actions</div>' +
        '<div class="pe4-gl">' + IN_CASES + ' failing chats added to the eval set</div>' +
        '<div class="pe4-gl">eval + second reviewer before any prompt ships</div>' +
        '<div class="pe4-gl">code checks the JSON; alert above ' + IN_ALERT + '%</div>',
        { w: 370, cls: 'card green hidden' }) +
      moral('pe4-in-moral', 'Ship prompt edits like releases: eval, review, monitor, roll back'),
    steps: [
      { line: inAt('# A Production Prompt Incident', 'Kaze Mart support bot · prompt v14 is live', 'It replies as JSON; a router reads it'),
        say: 'Kaze Mart’s support bot runs on prompt <b>v14</b>. It answers as <b>JSON</b>, and a router reads the needs_human field to pass hard chats to people.',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-chart'); inState(a, 0, 1); }, wait: 3800 },
      { line: inAt('- 10:05 v15 shipped: no eval, no review'),
        say: 'At 10:00 Ren edits the prompt in the admin panel to make the bot friendlier. <b>v15 goes live at 10:05</b>: no eval run, no review.',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-diff pe4-in-chart'); inState(a, 1, 1); a.flash('pe4-in-diff'); }, wait: 3800 },
      { line: inAt('- 10:40 parse errors jump to 18%'),
        say: 'The edit dropped the JSON rule. The router cannot read <b>18%</b> of replies, so those chats never reach a human. Someone notices at 10:40.',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-diff pe4-in-chart'); inState(a, 2, 5); a.flash('pe4-in-chart'); }, wait: 4000 },
      { line: inAt('- 11:10 a customer: “the bot promised a refund”'),
        say: 'At 11:10 a customer writes in: the bot <b>promised a full refund</b>. The refund rule was deleted too.',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-diff pe4-in-chart pe4-in-chat'); inState(a, 3, 8); a.flash('pe4-in-chat'); }, wait: 3800 },
      { line: inAt('- 11:20 rolled back to v14 in one step'),
        say: 'The team declares an incident and <b>rolls back</b> to v14. Because prompts are versioned, it is one step, not a rushed rewrite.',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-diff pe4-in-chart pe4-in-chat'); inState(a, 4, 12, { rb: true }); a.flash('pe4-in-rb'); }, wait: 3800 },
      { line: inAt('# Impact', '- 600 chats on v15 in 75 minutes', '- 108 never reached a human', '- 41 refund promises outside the policy'),
        say: 'Errors fall back to normal. Then they measure: <b>600 chats</b> on v15, <b>108</b> never reached a human, <b>41</b> promised refunds.',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-diff pe4-in-chart pe4-in-chat pe4-in-imp'); inState(a, 4, 12, { rb: true }); a.flash('pe4-in-imp'); }, wait: 4000 },
      { line: inAt('- 41 refund promises outside the policy'),
        say: 'Rolling back is not the end. Support reads all 41 chats and <b>contacts each customer</b>; the manager decides to honour the promises.',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-diff pe4-in-chart pe4-in-chat pe4-in-imp'); inState(a, 4, 12, { rb: true, team: true }); a.flash('pe4-in-chat'); }, wait: 4000 },
      { line: inAt('# Blameless postmortem', '- Ask why the system let it ship, not who', '- Prompts could be edited live in the admin panel'),
        say: 'The <b>blameless postmortem</b> asks why the system let one edit reach customers, not who to blame. Prompts had no gate at all.',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-pm pe4-in-chart pe4-in-chat'); inState(a, 4, 12, { rb: true, team: true }); a.flash('pe4-in-pm'); }, wait: 4000 },
      { line: inAt('# Actions', '- Add the 12 failing chats to the eval set', '- Eval + a second reviewer for every prompt change', '- Check the JSON in code; alert above 2% errors'),
        say: 'Actions: the <b>12 failing chats</b> join the eval set, every prompt change needs an eval run and a <b>second reviewer</b>, and code checks the JSON with an alert at 2%.',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-pm pe4-in-chart pe4-in-act'); inState(a, 4, 12, { rb: true, team: true, alert: true }); a.flash('pe4-in-act'); }, wait: 4400 },
      { line: inAt('# A Production Prompt Incident', '# Actions'),
        say: 'A prompt edit is a <b>release</b>. Give it the same safety net as code: eval, review, monitoring and a fast rollback.',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-pm pe4-in-chart pe4-in-act pe4-in-moral'); inState(a, 4, 12, { rb: true, team: true, alert: true }); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'prompt-evals': {
      facts: [
        ['Eval set', 'A fixed list of real inputs, each with the behaviour you expect and a way to check it'],
        ['Rule check', 'A pass/fail test a program can run: valid JSON, a required field, a banned phrase'],
        ['Rubric', 'A short scoring guide (for example tone 1–5) used by a person or a grading model'],
        ['Regression', 'A case that passed before a change and fails after it'],
        ['Release gate', 'A rule that blocks a prompt change unless the eval results meet the bar']
      ],
      pitfalls: [
        'Testing a change on the two or three examples you had in mind, which are the ones you just fixed.',
        'Looking only at the total score, so fixed and broken cases cancel each other out.',
        'Changing the eval set and the prompt at the same time, so the scores no longer compare.',
        'An eval set of made-up easy cases instead of real, messy inputs from production.'
      ],
      uses: [
        'Running the eval set in CI whenever a prompt file changes, like unit tests.',
        'Comparing two models or two prompt styles on the same cases before choosing one.',
        'Turning every bug report about the assistant into a new eval case.'
      ],
      interview: [
        { q: 'How would you know a prompt change is safe to ship?', a: 'Run it on a fixed eval set of real cases, compare with the live version case by case, and ship only if nothing that passed now fails and the score is not lower.' },
        { q: 'Why is a total score not enough?', a: 'A change can fix some cases and break others; the total can even go up while important cases regress. You need the case-by-case diff.' }
      ]
    },
    'japanese-vs-english-prompts': {
      facts: [
        ['丁寧語', 'Polite form (です/ます): the base of business writing'],
        ['尊敬語', 'Respectful language that raises the other person’s actions (ご覧になる, おっしゃる)'],
        ['謙譲語', 'Humble language that lowers your own side’s actions (いたします, 申し上げます)'],
        ['様 / 御中', '様 after a person’s name; 御中 after a company or department; not both together'],
        ['西暦 / 和暦', 'Western year (2026) or Japanese era year (令和8年); follow what the client uses']
      ],
      pitfalls: [
        'Not stating the output language, so the model answers in the language of the instructions.',
        'Asking only for “polite” Japanese and getting double keigo or stiff, unnatural phrases.',
        'Writing 御中 and 様 together, or using さん for a client.',
        'Mixing half-width katakana or Western punctuation into a formal Japanese email.'
      ],
      uses: [
        'Drafting client emails, apologies and quotes for Japanese customers.',
        'Translating English templates into Japanese business style with fixed rules.',
        'Building a shared style guide prompt that the whole sales team reuses.'
      ],
      interview: [
        { q: 'Should prompts for Japanese output be written in Japanese?', a: 'Either can work. What matters most is stating the output language and the rules (keigo, names, formats). Test both on your own eval set and pick what scores better.' },
        { q: 'Why keep a native reviewer if you have automatic checks?', a: 'Rubrics miss subtle problems such as double keigo or an unnatural tone. A native reader catches them, and each finding becomes a new check.' }
      ]
    },
    'prompt-incident': {
      facts: [
        ['Rollback', 'Switch back to the last known good prompt version; possible in one step only if prompts are versioned'],
        ['Blameless postmortem', 'A review that asks how the system allowed the failure, not who to blame'],
        ['Output validation', 'Code that checks the model’s reply (for example its JSON) before anything uses it'],
        ['Alert threshold', 'A level (for example 2% parse errors) above which the team is paged automatically']
      ],
      pitfalls: [
        'Letting anyone edit the live prompt in an admin panel with no review or eval.',
        'Fixing forward under pressure instead of rolling back to a version that worked.',
        'Trusting the model to always return valid JSON instead of checking it in code.',
        'Closing the incident without contacting the customers who were affected.'
      ],
      uses: [
        'Storing prompts in the repo and deploying them like code, with an easy rollback.',
        'Dashboards for parse errors, hand-off rate and complaint keywords after every prompt release.',
        'Turning incident chats into permanent eval cases.'
      ],
      interview: [
        { q: 'A prompt change just broke production. What do you do first?', a: 'Stop the harm: roll back to the last good version. Then measure the impact, fix what customers were told, and hold a blameless postmortem with concrete actions.' },
        { q: 'How do you stop the same incident from happening again?', a: 'Add the failing cases to the eval set, require an eval run and a reviewer for every prompt change, validate the output in code, and alert on error rates.' }
      ]
    }
  });
})();
