/* AI for Everyday Work track: Intermediate lessons (level 'mid'): research with sources, writing and
 * editing in English and Japanese, summarising meetings and documents, spreadsheet analysis.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights its note lines,
 * looked up by their full text with `at` (it throws if a line is missing, so notes and steps cannot drift).
 * Every lesson draws its picture with one scene(a, k) function: step k paints the whole end state of
 * step k, so a deep link or a jump lands on the same picture as playback.
 * Every class and id starts with taieveryday-mid- (CSS: intermediate.css).
 * The assistant is provider-neutral. All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var P = 'taieveryday-mid-';
  var ST = 'taieveryday-mid-ok taieveryday-mid-bad taieveryday-mid-warn taieveryday-mid-info';
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('full line a', 'full line b') -> index (or array of indexes) of each note line */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the stage items listed in `on`; hide the other items of the lesson */
  var painter = function (all) {
    return function (a, on) {
      var list = on ? on.split(' ') : [];
      var off = all.filter(function (id) { return list.indexOf(id) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (list.length) a.show(list.join(' '));
    };
  };
  /* inner elements: on / off without leaving a gap */
  var vis = function (a, id, on) { if (on) a.rm(id, P + 'off'); else a.add(id, P + 'off'); };
  /* row status: '' | ok | bad | warn | info, with a badge text */
  var mark = function (a, row, badge, st, label) { a.rm(row, ST); if (st) a.add(row, P + st); a.text(badge, st ? label : ''); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  var S = [];

  /* ======================= 1. Research with Sources ======================= */
  var rsCode = [
    '# Research with Sources',
    'An answer without sources is a lead, not a fact',
    '',
    '# Ask for sources',
    '- Ask for a source link for each claim',
    '- Ask for the date of each source',
    '',
    '# Open every source',
    '- Does the page really say it?',
    '- Some links are wrong or made up',
    '',
    '# Mark each claim',
    '- Verified: the source says it',
    '- Not found: the source does not say it',
    '- Dated: true once, maybe not now',
    '',
    '# Primary beats secondary',
    '- Primary: the original report or data',
    '- Secondary: a blog or article about it',
    '- Follow the chain to the original',
    '',
    '# Before you use it',
    '- Use only verified claims',
    '- Keep the links in your notes'
  ];
  var rsAt = finder(rsCode, 'research-sources');
  var YEAR_NOW = 2026, YEAR_OLD = 2019, AGE = YEAR_NOW - YEAR_OLD;
  var CLAIMS = [
    { t: 'Hoshi sells its frozen gyoza at ¥398', hd: '[1] hoshi.example · official · 2026', note: 'The price page lists the gyoza at ¥398.' },
    { t: 'Sora cut its prices by 10% in spring', hd: '[2] news.example · article · 2026', note: 'The article is about a new factory. No price cut.' },
    { t: 'Frozen meals are 12% of the market', hd: '[3] stats.example · report · 2019', note: 'The figure is from 2019: 7 years old.' },
    { t: 'Shoppers rank taste above price', hd: '[4] blog.example · blog · 2026', note: 'A blog post that quotes a survey.' }
  ];
  /* claim states after each step (index = step) */
  var RS_STATE = [
    [], ['', '', '', ''], ['ok', '', '', ''], ['ok', 'bad', '', ''], ['ok', 'bad', 'warn', ''],
    ['ok', 'bad', 'warn', 'info'], ['ok', 'bad', 'warn', 'ok'], ['ok', 'bad', 'warn', 'ok'], ['ok', 'bad', 'warn', 'ok']
  ];
  var RS_LABEL = { ok: '✓ verified', bad: '✗ not on page', warn: '⏳ old data', info: '↪ secondary' };
  var rsEnd = RS_STATE[RS_STATE.length - 1];
  var rsUse = rsEnd.filter(function (s) { return s === 'ok'; }).length;
  if (AGE !== 7 || CLAIMS.length !== 4 || rsUse !== 2 || CLAIMS.length - rsUse !== 2) throw new Error('research-sources: data');
  var rsAll = [P + 'rs-q', P + 'rs-ans', P + 'rs-s0', P + 'rs-s1', P + 'rs-s2', P + 'rs-s3', P + 'rs-moral'];
  var rsPaint = painter(rsAll);
  var rsScene = function (a, k) {
    var on = [P + 'rs-q'];
    if (k >= 1) on.push(P + 'rs-ans');
    var src = Math.min(Math.max(k - 1, 0), 4);
    for (var j = 0; j < src; j++) on.push(P + 'rs-s' + j);
    if (k >= 8) on.push(P + 'rs-moral');
    rsPaint(a, on.join(' '));
    var st = RS_STATE[Math.min(k, RS_STATE.length - 1)];
    CLAIMS.forEach(function (c, j) { var s = st[j] || ''; mark(a, P + 'rs-c' + j, P + 'rs-b' + j, s, RS_LABEL[s]); });
    vis(a, P + 'rs-chain', k >= 6);
    vis(a, P + 'rs-tally', k >= 7);
  };
  S.push({
    level: 'mid', id: 'research-sources', title: 'Research with Sources', pillar: 'Research', file: 'research-sources.md',
    tag: 'Ask for a <b>source for every claim</b>, open each one, and use only what the source really says.',
    code: rsCode.join('\n'),
    html:
      I(P + 'rs-q', 20, 18, '<div class="hd">Kawabe Foods asks Aiko</div><div class="' + P + 'txt">What do rival frozen-meal brands charge, and why do shoppers pick them?</div>',
        { w: 370, cls: 'card blue hidden' }) +
      I(P + 'rs-ans', 20, 112, '<div class="hd">Assistant answer</div>' +
        CLAIMS.map(function (c, j) {
          return '<div class="' + P + 'row" id="' + P + 'rs-c' + j + '"><span>' + c.t + ' <sup>[' + (j + 1) + ']</sup></span><em id="' + P + 'rs-b' + j + '"></em></div>';
        }).join('') +
        '<div class="' + P + 'tally ' + P + 'off" id="' + P + 'rs-tally"><b>Use:</b> claims 1 and 4 · <b>Flag:</b> claims 2 and 3</div>',
        { w: 370, cls: 'card gray hidden' }) +
      CLAIMS.map(function (c, j) {
        return I(P + 'rs-s' + j, 420, 18 + j * 78, '<div class="hd">' + c.hd + '</div><div class="' + P + 'txt">' + c.note + '</div>' +
          (j === 3 ? '<div class="' + P + 'chain ' + P + 'off" id="' + P + 'rs-chain">→ Original: Mirai Research survey, 2026 ✓</div>' : ''),
          { w: 360, cls: 'card gray hidden' });
      }).join('') +
      moral(P + 'rs-moral', 'No source, no fact: open every link'),
    steps: [
      { line: rsAt('# Research with Sources', 'An answer without sources is a lead, not a fact'), say: 'Client Kawabe Foods asks Aiko about rival prices. Whatever the assistant says first is a <b>lead</b>, not yet a fact.', run: function (a) { rsScene(a, 0); }, wait: 3400 },
      { line: rsAt('# Ask for sources', '- Ask for a source link for each claim', '- Ask for the date of each source'), say: 'Aiko asks for a <b>source and a date</b> for each claim. Four claims come back, each with a number.', run: function (a) { rsScene(a, 1); a.flash(P + 'rs-ans'); }, wait: 3400 },
      { line: rsAt('# Open every source', '- Does the page really say it?'), say: 'She <b>opens</b> source 1. The official price page really lists the gyoza at ¥398: <b>verified</b>.', run: function (a) { rsScene(a, 2); a.flash(P + 'rs-s0'); }, wait: 3400 },
      { line: rsAt('- Some links are wrong or made up', '- Not found: the source does not say it'), say: 'Source 2 is a real article, but it never mentions a price cut. The claim is <b>not on the page</b>.', run: function (a) { rsScene(a, 3); a.flash(P + 'rs-s1'); }, wait: 3600 },
      { line: rsAt('- Dated: true once, maybe not now'), say: 'Source 3 is from 2019, 7 years ago. The market may look very different now: <b>old data</b>.', run: function (a) { rsScene(a, 4); a.flash(P + 'rs-s2'); }, wait: 3400 },
      { line: rsAt('# Primary beats secondary', '- Primary: the original report or data', '- Secondary: a blog or article about it'), say: 'Source 4 is a blog that quotes a survey. It is <b>secondary</b>: someone else’s reading of the data.', run: function (a) { rsScene(a, 5); a.flash(P + 'rs-s3'); }, wait: 3400 },
      { line: rsAt('- Follow the chain to the original'), say: 'Aiko follows the chain to the <b>original survey</b>. It says the same thing, so claim 4 is now verified.', run: function (a) { rsScene(a, 6); a.flash(P + 'rs-chain'); }, wait: 3400 },
      { line: rsAt('# Before you use it', '- Use only verified claims', '- Keep the links in your notes'), say: 'Result: <b>' + rsUse + ' of ' + CLAIMS.length + '</b> claims are usable. The other two go back as questions, and the links go into her notes.', run: function (a) { rsScene(a, 7); a.flash(P + 'rs-tally'); }, wait: 3600 },
      { line: rsAt('An answer without sources is a lead, not a fact'), say: '<b>No source, no fact</b>: open every link before it reaches the client.', run: function (a) { rsScene(a, 8); }, wait: 3200 }
    ]
  });

  /* ======================= 2. Writing and Editing, EN and JP ======================= */
  var weCode = [
    '# Writing and Editing, EN and JP',
    'You own the message; the assistant drafts',
    '',
    '# Draft from your notes',
    '- Give the facts, the reader and the goal',
    '- Ask for a short first draft',
    '',
    '# Edit for tone',
    '- Say who reads it and how formal it is',
    '- Cut filler; keep your own voice',
    '',
    '# Check the facts',
    '- Names, dates and amounts, one by one',
    '- Write dates so no one can misread them',
    '',
    '# Bilingual JP/EN',
    '- Ask for keigo for client emails',
    '- Check the same facts in both languages',
    '',
    '# Before you send',
    '- A native speaker reads external text',
    '- You are the one who signs it'
  ];
  var weAt = finder(weCode, 'write-edit-bilingual');
  var AMOUNT = 1250000, MAN = AMOUNT / 10000;
  if (MAN !== 125 || num(AMOUNT) !== '1,250,000') throw new Error('write-edit-bilingual: data');
  var EN = [
    'Hi Noriko! Quick heads-up: the tasting is now on 12 March. Quote is about ¥1.25M. Let me know!',
    'Dear Ms Ishida, The tasting has moved to 12 March. Our quote is ¥1,250,000 (excluding tax). Could you confirm by Friday? Kind regards, Aiko Mori',
    'Dear Ms Ishida, The tasting has moved to 3 December 2026. Our quote is ¥1,250,000 (excluding tax). Could you confirm by Friday? Kind regards, Aiko Mori'
  ];
  var JA = '株式会社カワベフーズ 石田様<br>いつもお世話になっております。<br>試食会の日程を 2026年12月3日 に変更いたしました。<br>' +
    'お見積りは ' + MAN + '万円(税抜)です。<br>金曜日までにご確認いただけますでしょうか。';
  var FACTS = ['Name', 'Date', 'Amount'];
  /* fact checks after each step: [EN, JP] per fact */
  var WE_CHECK = { 3: [['ok', ''], ['bad', ''], ['ok', '']], 4: [['ok', ''], ['ok', ''], ['ok', '']], 6: [['ok', 'ok'], ['ok', 'ok'], ['ok', 'ok']] };
  var WE_LABEL = { ok: '✓', bad: '✗' };
  var weAll = [P + 'we-notes', P + 'we-en', P + 'we-chk', P + 'we-ja', P + 'we-rev', P + 'we-moral'];
  var wePaint = painter(weAll);
  var weScene = function (a, k) {
    var on = [P + 'we-notes'];
    if (k >= 1) on.push(P + 'we-en');
    if (k >= 3) on.push(P + 'we-chk');
    if (k >= 5) on.push(P + 'we-ja');
    if (k >= 7) on.push(P + 'we-rev');
    if (k >= 8) on.push(P + 'we-moral');
    wePaint(a, on.join(' '));
    var v = k < 2 ? 0 : (k < 4 ? 1 : 2);
    a.text(P + 'we-enb', EN[v]);
    a.text(P + 'we-tn', v === 0 ? 'Tone: casual, like a chat' : 'Tone: polite, for a client');
    a.rm(P + 'we-tn', ST); a.add(P + 'we-tn', P + (v === 0 ? 'warn' : 'ok'));
    a.rm(P + 'we-en', 'gray green amber'); a.add(P + 'we-en', v === 0 ? 'amber' : (v === 2 ? 'green' : 'gray'));
    var ck = WE_CHECK[k >= 6 ? 6 : (k >= 4 ? 4 : 3)];
    FACTS.forEach(function (f, j) {
      ['e', 'j'].forEach(function (c, i) {
        var s = ck[j][i];
        a.rm(P + 'we-' + c + j, ST); if (s) a.add(P + 'we-' + c + j, P + s);
        a.text(P + 'we-' + c + j, s ? WE_LABEL[s] : '–');
      });
    });
  };
  S.push({
    level: 'mid', id: 'write-edit-bilingual', title: 'Writing and Editing, EN and JP', pillar: 'Writing', file: 'write-edit.md',
    tag: 'Let the assistant <b>draft and translate</b>; you set the tone and <b>check every name, date and amount</b>.',
    code: weCode.join('\n'),
    html:
      I(P + 'we-notes', 20, 18, '<div class="hd">Aiko’s notes</div><div class="' + P + 'txt">To: Ms Ishida, Kawabe Foods<br>Tasting moved to 12/3<br>Quote ¥' + num(AMOUNT) + ' (tax excl.)<br>Ask: confirm by Friday</div>',
        { w: 250, cls: 'card blue hidden' }) +
      I(P + 'we-en', 290, 18, '<div class="hd">English draft</div><div class="' + P + 'txt" id="' + P + 'we-enb"></div>' +
        '<div class="' + P + 'tone" id="' + P + 'we-tn"></div>', { w: 490, cls: 'card gray hidden' }) +
      I(P + 'we-chk', 20, 190, '<div class="hd">Fact check</div>' +
        '<div class="' + P + 'grid ' + P + 'ghd"><span></span><i>EN</i><i>JP</i></div>' +
        FACTS.map(function (f, j) {
          return '<div class="' + P + 'grid"><span>' + f + '</span><i id="' + P + 'we-e' + j + '"></i><i id="' + P + 'we-j' + j + '"></i></div>';
        }).join(''), { w: 250, cls: 'card gray hidden' }) +
      I(P + 'we-ja', 290, 190, '<div class="hd">Japanese version (keigo)</div><div class="' + P + 'txt" lang="ja">' + JA + '</div>',
        { w: 490, cls: 'card purple hidden' }) +
      I(P + 'we-rev', 20, 340, '<div class="' + P + 'txt">✓ Ms Ueda, a native speaker, read the Japanese before it went out.</div>', { w: 250, cls: 'card green hidden' }) +
      moral(P + 'we-moral', 'The assistant drafts; you check the facts and sign'),
    steps: [
      { line: weAt('# Writing and Editing, EN and JP', 'You own the message; the assistant drafts'), say: 'Aiko must tell client Ms Ishida that the tasting has moved. These are her <b>notes</b>: the facts, the reader, the ask.', run: function (a) { weScene(a, 0); }, wait: 3400 },
      { line: weAt('# Draft from your notes', '- Give the facts, the reader and the goal', '- Ask for a short first draft'), say: 'She gives the assistant the notes and asks for a <b>short first draft</b>. It is fast, but it sounds like a chat with a friend.', run: function (a) { weScene(a, 1); a.flash(P + 'we-en'); }, wait: 3600 },
      { line: weAt('# Edit for tone', '- Say who reads it and how formal it is', '- Cut filler; keep your own voice'), say: 'She says who reads it: “a client, formal, short”. The new draft is <b>polite</b> and gives the exact amount.', run: function (a) { weScene(a, 2); a.flash(P + 'we-tn'); }, wait: 3600 },
      { line: weAt('# Check the facts', '- Names, dates and amounts, one by one'), say: 'Now the <b>fact check</b>. Name ✓, amount ✓, but the date ✗: her “12/3” meant 3 December, and the draft turned it into <b>12 March</b>.', run: function (a) { weScene(a, 3); a.flash(P + 'we-e1'); }, wait: 4000 },
      { line: weAt('- Write dates so no one can misread them'), say: 'She writes the date so no one can misread it: <b>3 December 2026</b>. All three facts now pass in English.', run: function (a) { weScene(a, 4); a.flash(P + 'we-enb'); }, wait: 3400 },
      { line: weAt('# Bilingual JP/EN', '- Ask for keigo for client emails'), say: 'The client team reads Japanese, so she asks for a <b>keigo</b> version, polite business Japanese for a client email.', run: function (a) { weScene(a, 5); a.flash(P + 'we-ja'); }, wait: 3600 },
      { line: weAt('- Check the same facts in both languages'), say: 'She checks the <b>same facts</b> again in Japanese: 石田様, 2026年12月3日, and ' + MAN + '万円 = ¥' + num(AMOUNT) + '.', run: function (a) { weScene(a, 6); a.flash(P + 'we-j0 ' + P + 'we-j1 ' + P + 'we-j2'); }, wait: 3800 },
      { line: weAt('# Before you send', '- A native speaker reads external text', '- You are the one who signs it'), say: 'For external text, a <b>native speaker</b> reads it first. Aiko signs it, so Aiko answers for every word.', run: function (a) { weScene(a, 7); a.flash(P + 'we-rev'); }, wait: 3600 },
      { line: weAt('You own the message; the assistant drafts'), say: 'The assistant <b>drafts</b>; you check the facts and <b>sign</b>.', run: function (a) { weScene(a, 8); }, wait: 3200 }
    ]
  });

  /* ======================= 3. Summarising Meetings and Documents ======================= */
  var smCode = [
    '# Summarising Meetings and Documents',
    'A summary is only useful if it is true',
    '',
    '# Ask for a fixed shape',
    '- Decisions',
    '- Action items: owner + due date',
    '- Open questions',
    '',
    '# Check against the source',
    '- Every item points to a line',
    '- No owner said? Write "owner: TBD"',
    '- Dates must be said, not guessed',
    '',
    '# Long documents',
    '- Ask for key points with page numbers',
    '- Read the pages behind key decisions',
    '',
    '# Send it',
    '- Share it within a day',
    '- Ask: "Anything wrong or missing?"'
  ];
  var smAt = finder(smCode, 'summarise-meetings');
  var TR = [
    ['Ishida', 'Let’s start the pilot in January.'],
    ['Dev', 'Agreed, January works for us.'],
    ['Aiko', 'I’ll book the tasting room by 10 Dec.'],
    ['Ishida', 'Someone should send the cost sheet.'],
    ['Dev', 'Do we have a budget for ads?'],
    ['Ishida', 'Let’s decide that next week.']
  ];
  /* summary items: section, text, transcript lines behind it, invented owner? */
  var ITEMS = [
    { sec: 0, t: 'Pilot starts in January', src: [0, 1], bad: false },
    { sec: 1, t: 'Aiko books the tasting room · 10 Dec', src: [2], bad: false },
    { sec: 1, t: 'Dev sends the cost sheet · Friday', fix: 'Send the cost sheet · owner: TBD · date: TBD', src: [3], bad: true },
    { sec: 2, t: 'Ad budget? Decide next week', src: [4, 5], bad: false }
  ];
  var SECS = ['Decisions', 'Action items', 'Open questions'];
  var smBad = ITEMS.filter(function (x) { return x.bad; }).length;
  var smOk = ITEMS.length - smBad;
  if (TR.length !== 6 || ITEMS.length !== 4 || smBad !== 1 || smOk !== 3) throw new Error('summarise-meetings: data');
  /* which item is checked (and its status) after each step */
  var SM_STATE = [
    [], ['', '', '', ''], ['', '', '', ''], ['ok', '', '', ''], ['ok', 'ok', '', ''], ['ok', 'ok', 'bad', ''],
    ['ok', 'ok', 'warn', ''], ['ok', 'ok', 'warn', 'ok'], ['ok', 'ok', 'warn', 'ok'], ['ok', 'ok', 'warn', 'ok']
  ];
  var SM_FOCUS = { 3: 0, 4: 1, 5: 2, 6: 2, 7: 3 };
  var SM_LABEL = { ok: '✓ in transcript', bad: '✗ never said', warn: '? ask in send-out' };
  var SM_RES = {
    5: 'Nobody took this task in the meeting. The summary made up an owner and a date.',
    6: 'Fixed: owner and date are marked TBD, to settle in the send-out.',
    7: ITEMS.length + ' items: ' + smOk + ' traced to the transcript, ' + smBad + ' fixed.'
  };
  var smAll = [P + 'sm-tr', P + 'sm-sum', P + 'sm-res', P + 'sm-doc', P + 'sm-send', P + 'sm-moral'];
  var smPaint = painter(smAll);
  var smScene = function (a, k) {
    var on = [P + 'sm-tr'];
    if (k >= 1) on.push(P + 'sm-sum');
    if (k >= 5 && k <= 7) on.push(P + 'sm-res');
    if (k >= 8) on.push(P + 'sm-doc');
    if (k >= 9) on.push(P + 'sm-send', P + 'sm-moral');
    smPaint(a, on.join(' '));
    var st = SM_STATE[Math.min(k, SM_STATE.length - 1)];
    ITEMS.forEach(function (x, j) {
      vis(a, P + 'sm-i' + j, k >= 2);
      var s = st[j] || '';
      mark(a, P + 'sm-i' + j, P + 'sm-b' + j, s, SM_LABEL[s]);
    });
    a.text(P + 'sm-t2', k >= 6 ? ITEMS[2].fix : ITEMS[2].t);
    var f = SM_FOCUS[k];
    TR.forEach(function (t, j) {
      var hit = f !== undefined && ITEMS[f].src.indexOf(j) >= 0;
      a.rm(P + 'sm-l' + j, ST);
      if (hit) a.add(P + 'sm-l' + j, P + (ITEMS[f].bad ? (k === 5 ? 'bad' : 'warn') : 'ok'));
    });
    if (SM_RES[k]) a.text(P + 'sm-res', SM_RES[k]);
    a.rm(P + 'sm-res', 'red amber green'); a.add(P + 'sm-res', k === 5 ? 'red' : (k === 6 ? 'amber' : 'green'));
  };
  S.push({
    level: 'mid', id: 'summarise-meetings', title: 'Summarising Meetings and Documents', pillar: 'Summaries', file: 'summaries.md',
    tag: 'Ask for <b>decisions, actions and open questions</b>, then trace every item back to what was really said.',
    code: smCode.join('\n'),
    html:
      I(P + 'sm-tr', 20, 18, '<div class="hd">Transcript · 30 min call</div>' +
        TR.map(function (t, j) { return '<div class="' + P + 'line" id="' + P + 'sm-l' + j + '"><b>' + t[0] + ':</b> ' + t[1] + '</div>'; }).join(''),
        { w: 360, cls: 'card gray hidden' }) +
      I(P + 'sm-sum', 410, 18, '<div class="hd">Assistant summary</div>' +
        SECS.map(function (s, n) {
          return '<div class="' + P + 'sec">' + s + '</div>' + ITEMS.map(function (x, j) {
            if (x.sec !== n) return '';
            return '<div class="' + P + 'row ' + P + 'off" id="' + P + 'sm-i' + j + '"><span id="' + P + 'sm-t' + j + '">' + x.t + '</span><em id="' + P + 'sm-b' + j + '"></em></div>';
          }).join('');
        }).join(''), { w: 370, cls: 'card purple hidden' }) +
      I(P + 'sm-res', 20, 300, '', { w: 360, cls: 'card ' + P + 'txt hidden' }) +
      I(P + 'sm-doc', 20, 300, '<div class="hd">50-page contract?</div><div class="' + P + 'txt">Ask for key points with page numbers (p.4, p.12), then read those pages yourself.</div>',
        { w: 360, cls: 'card blue hidden' }) +
      I(P + 'sm-send', 410, 300, '<div class="' + P + 'txt">✉ Sent the same day: “Anything wrong or missing?”</div>', { w: 370, cls: 'card green hidden' }) +
      moral(P + 'sm-moral', 'Every line of a summary must point to the source'),
    steps: [
      { line: smAt('# Summarising Meetings and Documents', 'A summary is only useful if it is true'), say: 'A 30-minute call between Bluepine and Kawabe Foods. Aiko wants a summary, but a summary is only useful if it is <b>true</b>.', run: function (a) { smScene(a, 0); }, wait: 3400 },
      { line: smAt('# Ask for a fixed shape', '- Decisions', '- Action items: owner + due date', '- Open questions'), say: 'She asks for a <b>fixed shape</b>: decisions, action items with owner and date, open questions.', run: function (a) { smScene(a, 1); a.flash(P + 'sm-sum'); }, wait: 3400 },
      { line: smAt('- Action items: owner + due date'), say: 'The summary fills in: one decision, two actions, one open question. It looks complete. Now she <b>checks</b> it.', run: function (a) { smScene(a, 2); }, wait: 3400 },
      { line: smAt('# Check against the source', '- Every item points to a line'), say: 'Every item must <b>point to a line</b>. “Pilot starts in January” comes from Ishida and Dev: ✓.', run: function (a) { smScene(a, 3); a.flash(P + 'sm-i0'); }, wait: 3400 },
      { line: smAt('- Every item points to a line'), say: 'Aiko really said she would book the room by 10 Dec: owner and date are both in the transcript ✓.', run: function (a) { smScene(a, 4); a.flash(P + 'sm-i1'); }, wait: 3400 },
      { line: smAt('- Dates must be said, not guessed'), say: 'But nobody said Dev would send the cost sheet, or by Friday. The summary <b>made up</b> an owner and a date.', run: function (a) { smScene(a, 5); a.flash(P + 'sm-i2'); }, wait: 4000 },
      { line: smAt('- No owner said? Write "owner: TBD"'), say: 'She writes <b>owner: TBD</b> and date: TBD, and will ask in the send-out. A guessed owner is worse than an honest gap.', run: function (a) { smScene(a, 6); a.flash(P + 'sm-t2'); }, wait: 3800 },
      { line: smAt('- Open questions'), say: 'The open question traces to Dev and Ishida ✓. Result: ' + ITEMS.length + ' items, <b>' + smOk + ' traced</b>, ' + smBad + ' fixed.', run: function (a) { smScene(a, 7); a.flash(P + 'sm-res'); }, wait: 3600 },
      { line: smAt('# Long documents', '- Ask for key points with page numbers', '- Read the pages behind key decisions'), say: 'Same rule for <b>long documents</b>: ask for page numbers, then read the pages behind anything you will act on.', run: function (a) { smScene(a, 8); a.flash(P + 'sm-doc'); }, wait: 3600 },
      { line: smAt('# Send it', '- Share it within a day', '- Ask: "Anything wrong or missing?"'), say: 'She sends it the same day and asks: “Anything wrong or missing?” <b>Every line must point to the source.</b>', run: function (a) { smScene(a, 9); a.flash(P + 'sm-send'); }, wait: 3600 }
    ]
  });

  /* ======================= 4. Spreadsheet Analysis with AI ======================= */
  var ssCode = [
    '# Spreadsheet Analysis with AI',
    'The sheet calculates; the assistant explains',
    '',
    '# Describe the columns',
    '- Name each column and its unit',
    '- Say what one row means',
    '',
    '# Ask for formulas, not answers',
    '- Ask for a SUMIFS for East revenue',
    '- Put the formula in the sheet',
    '',
    '# Check a sample by hand',
    '- Recompute one or two rows',
    '- Numbers in prose are guesses until checked',
    '',
    '# Reconcile totals',
    '- Parts must add up to the whole',
    '- A gap means a wrong row or rule',
    '',
    '# Then ask "why?"',
    '- Let the assistant suggest reasons',
    '- You decide what the numbers mean'
  ];
  var ssAt = finder(ssCode, 'spreadsheet-analysis');
  var REG = ['North', 'East', 'West'], MON = ['Oct', 'Nov'];
  /* [region index, month index, units, price ¥] */
  var ROWS = [[0, 0, 120, 450], [1, 0, 200, 450], [2, 0, 90, 450], [0, 1, 150, 450], [1, 1, 180, 480], [2, 1, 110, 480]];
  var rev = ROWS.map(function (r) { return r[2] * r[3]; });
  var TOTAL = rev.reduce(function (s, v) { return s + v; }, 0);
  var regTot = REG.map(function (n, g) { return ROWS.reduce(function (s, r, j) { return s + (r[0] === g ? rev[j] : 0); }, 0); });
  var byMon = function (g, m) { var j = ROWS.findIndex(function (r) { return r[0] === g && r[1] === m; }); return rev[j]; };
  var growth = REG.map(function (n, g) { return Math.round((byMon(g, 1) / byMon(g, 0) - 1) * 100); });
  /* the assistant's prose answer used the October price for every East row */
  var EAST_GUESS = ROWS.reduce(function (s, r) { return s + (r[0] === 1 ? r[2] * 450 : 0); }, 0);
  var GAP = regTot[1] - EAST_GUESS;
  var SAMPLE = 4;
  if (TOTAL !== 391200 || regTot.join() !== '121500,176400,93300' || regTot[0] + regTot[1] + regTot[2] !== TOTAL ||
      EAST_GUESS !== 171000 || GAP !== 5400 || growth.join() !== '25,-4,30' || rev[SAMPLE] !== 86400) throw new Error('spreadsheet-analysis: data');
  var best = growth.indexOf(Math.max.apply(null, growth));
  var ssAll = [P + 'ss-tab', P + 'ss-cols', P + 'ss-f', P + 'ss-ans', P + 'ss-chk', P + 'ss-gr', P + 'ss-moral'];
  var ssPaint = painter(ssAll);
  var SS_CHK = {
    4: 'Row 5 by hand: ' + ROWS[SAMPLE][2] + ' × ¥' + ROWS[SAMPLE][3] + ' = ¥' + num(rev[SAMPLE]) + ' ✓ matches column E',
    5: 'The formula in the sheet says ¥' + num(regTot[1]) + '. The answer is ¥' + num(GAP) + ' short: it used the old ¥450 price for November.',
    6: 'North + East + West = ¥' + num(TOTAL) + ' = sum of column E ✓'
  };
  var ssScene = function (a, k) {
    var on = [P + 'ss-tab'];
    if (k >= 1) on.push(P + 'ss-cols');
    if (k >= 2) on.push(P + 'ss-f');
    if (k >= 3) on.push(P + 'ss-ans');
    if (k >= 4 && k <= 6) on.push(P + 'ss-chk');
    if (k >= 7) on.push(P + 'ss-gr');
    if (k >= 8) on.push(P + 'ss-moral');
    ssPaint(a, on.join(' '));
    ROWS.forEach(function (r, j) {
      a.rm(P + 'ss-r' + j, ST);
      if (k === 4 && j === SAMPLE) a.add(P + 'ss-r' + j, P + 'ok');
      if (k === 5 && r[0] === 1) a.add(P + 'ss-r' + j, P + (r[1] === 1 ? 'bad' : 'info'));
    });
    vis(a, P + 'ss-tot', k >= 6);
    if (SS_CHK[k]) a.text(P + 'ss-chk', SS_CHK[k]);
    a.rm(P + 'ss-chk', 'green red'); a.add(P + 'ss-chk', k === 5 ? 'red' : 'green');
    a.rm(P + 'ss-ans', 'gray red green'); a.add(P + 'ss-ans', k >= 5 ? 'red' : 'gray');
    vis(a, P + 'ss-fix', k >= 5);
    REG.forEach(function (n, g) { a.rm(P + 'ss-g' + g, ST); if (k >= 7) a.add(P + 'ss-g' + g, P + (g === best ? 'ok' : (growth[g] < 0 ? 'bad' : 'info'))); });
  };
  var bar = function (g) {
    var w = Math.round(Math.abs(growth[g]) * 3);
    return '<div class="' + P + 'gbar" id="' + P + 'ss-g' + g + '"><span>' + REG[g] + '</span><div class="' + P + 'gtrack"><i style="width:' + w + 'px"></i></div><b>' +
      (growth[g] > 0 ? '+' : '−') + Math.abs(growth[g]) + '%</b></div>';
  };
  S.push({
    level: 'mid', id: 'spreadsheet-analysis', title: 'Spreadsheet Analysis with AI', pillar: 'Data', file: 'spreadsheet.md',
    tag: 'Let the <b>sheet calculate</b> and the assistant explain: ask for formulas, check a row by hand, make totals reconcile.',
    code: ssCode.join('\n'),
    html:
      I(P + 'ss-tab', 20, 18, '<div class="hd">sales.xlsx · Kawabe Foods</div><table class="' + P + 'tbl"><tr><th>A Region</th><th>B Month</th><th>C Units</th><th>D Price ¥</th><th>E Revenue ¥</th></tr>' +
        ROWS.map(function (r, j) {
          return '<tr id="' + P + 'ss-r' + j + '"><td>' + REG[r[0]] + '</td><td>' + MON[r[1]] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td>' + num(rev[j]) + '</td></tr>';
        }).join('') +
        '<tr class="' + P + 'off ' + P + 'totr" id="' + P + 'ss-tot"><td colspan="4">Total</td><td>' + num(TOTAL) + '</td></tr></table>',
        { w: 430, cls: 'card gray hidden' }) +
      I(P + 'ss-cols', 470, 18, '<div class="hd">Columns, described</div><div class="' + P + 'txt">One row = one region in one month. C = packs sold, D = price per pack in ¥, E = C × D.</div>',
        { w: 310, cls: 'card blue hidden' }) +
      I(P + 'ss-f', 470, 122, '<div class="hd">Formula from the assistant</div><code class="' + P + 'code">=SUMIFS(E:E, A:A, "East")</code>',
        { w: 310, cls: 'card purple hidden' }) +
      I(P + 'ss-ans', 470, 206, '<div class="hd">Answer in prose</div><div class="' + P + 'txt">“East earned ¥' + num(EAST_GUESS) + ' in total.”</div>' +
        '<div class="' + P + 'txt ' + P + 'off" id="' + P + 'ss-fix"><b>Sheet: ¥' + num(regTot[1]) + '</b></div>',
        { w: 310, cls: 'card gray hidden' }) +
      I(P + 'ss-chk', 20, 300, '', { w: 430, cls: 'card ' + P + 'txt hidden' }) +
      I(P + 'ss-gr', 470, 300, '<div class="hd">Growth, Oct → Nov</div>' + REG.map(function (n, g) { return bar(g); }).join(''),
        { w: 310, cls: 'card gray hidden' }) +
      moral(P + 'ss-moral', 'The sheet calculates, the assistant explains, you check'),
    steps: [
      { line: ssAt('# Spreadsheet Analysis with AI', 'The sheet calculates; the assistant explains'), say: 'Dev has six rows of Kawabe sales. The client asks: which region <b>grew most</b> from October to November?', run: function (a) { ssScene(a, 0); }, wait: 3400 },
      { line: ssAt('# Describe the columns', '- Name each column and its unit', '- Say what one row means'), say: 'First he <b>describes the columns</b>: what one row means and the unit of each column. Now the assistant cannot mix up packs and yen.', run: function (a) { ssScene(a, 1); a.flash(P + 'ss-cols'); }, wait: 3600 },
      { line: ssAt('# Ask for formulas, not answers', '- Ask for a SUMIFS for East revenue', '- Put the formula in the sheet'), say: 'He asks for a <b>formula</b>, not an answer, and puts it in the sheet. The sheet does the maths, the same way every time.', run: function (a) { ssScene(a, 2); a.flash(P + 'ss-f'); }, wait: 3600 },
      { line: ssAt('- Numbers in prose are guesses until checked'), say: 'In the chat, the assistant also gives a number in prose: “East earned ¥' + num(EAST_GUESS) + '.” Is it right?', run: function (a) { ssScene(a, 3); a.flash(P + 'ss-ans'); }, wait: 3400 },
      { line: ssAt('# Check a sample by hand', '- Recompute one or two rows'), say: 'Dev checks <b>one row by hand</b>: ' + ROWS[SAMPLE][2] + ' × ¥' + ROWS[SAMPLE][3] + ' = ¥' + num(rev[SAMPLE]) + '. The sheet is right.', run: function (a) { ssScene(a, 4); a.flash(P + 'ss-r' + SAMPLE); }, wait: 3600 },
      { line: ssAt('- A gap means a wrong row or rule'), say: 'But the formula gives ¥' + num(regTot[1]) + ', not ¥' + num(EAST_GUESS) + '. A <b>¥' + num(GAP) + ' gap</b>: the prose answer used the old price for November.', run: function (a) { ssScene(a, 5); a.flash(P + 'ss-chk'); }, wait: 4000 },
      { line: ssAt('# Reconcile totals', '- Parts must add up to the whole'), say: 'Then he <b>reconciles</b>: the three region totals add up to ¥' + num(TOTAL) + ', the sum of column E. Nothing is missing.', run: function (a) { ssScene(a, 6); a.flash(P + 'ss-tot'); }, wait: 3600 },
      { line: ssAt('# Then ask "why?"', '- Let the assistant suggest reasons', '- You decide what the numbers mean'), say: '<b>' + REG[best] + '</b> grew most (+' + growth[best] + '%). The assistant can suggest why, but Dev decides what goes in the report.', run: function (a) { ssScene(a, 7); a.flash(P + 'ss-g' + best); }, wait: 3800 },
      { line: ssAt('The sheet calculates; the assistant explains'), say: 'The <b>sheet calculates</b>, the assistant explains, and you check.', run: function (a) { ssScene(a, 8); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'research-sources': {
      facts: [
        ['Primary source', 'The original: the company’s own page, the official statistics, the full survey report'],
        ['Secondary source', 'Someone else describing a primary source: news stories, blogs, summaries'],
        ['Made-up citation', 'An assistant can produce a link or title that looks real but does not exist, or does not say the claim'],
        ['Date of a source', 'Prices, market sizes and rules change; always note when the source was published']
      ],
      pitfalls: [
        'Trusting a claim because it has a link next to it, without opening the link.',
        'Quoting a blog’s reading of a survey instead of the survey itself.',
        'Using a number from years ago as if it were today’s.',
        'Mixing verified and unverified claims in one slide with no marking.'
      ],
      uses: [
        'Competitor and price checks before a client meeting.',
        'Background research for a proposal, with a source list at the end.',
        'Checking a figure someone quoted in a meeting.'
      ],
      interview: [
        { q: 'The assistant gave you five facts with links. What do you do before using them?', a: 'Open every link, check that the page really says the claim, note the date, and prefer the original source. Use only verified claims and flag the rest.' },
        { q: 'Why prefer a primary source?', a: 'Each retelling can drop context or change a number. The original shows the exact figure, the method and the date.' }
      ]
    },
    'write-edit-bilingual': {
      facts: [
        ['Brief', 'Facts, reader, goal and tone: the four things a good draft request contains'],
        ['Keigo', 'Polite Japanese: teineigo (です/ます), sonkeigo (raising the other person), kenjōgo (humbling yourself)'],
        ['Ambiguous date', '12/3 is 3 December in Japan and the US, but 12 March in the UK; write the month as a word'],
        ['Man (万)', 'Japanese counts in units of 10,000: ¥1,250,000 = 125万円']
      ],
      pitfalls: [
        'Sending the first draft without reading it as the receiver would.',
        'Checking the English and assuming the translation kept the same facts.',
        'Letting the tone drift too casual (or far too stiff) for the relationship.',
        'Sending machine-translated Japanese to a client with no native review.'
      ],
      uses: [
        'Client emails, meeting requests and polite reminders.',
        'Turning bullet notes into a short report.',
        'Japanese and English versions of the same announcement.'
      ],
      interview: [
        { q: 'How do you check a translated email?', a: 'List the hard facts (names, titles, dates, amounts, deadlines) and find each one in both versions. Then have a native speaker read the tone.' },
        { q: 'What do you put in a drafting request?', a: 'The facts, who will read it, what you want them to do, and the tone, plus any length limit.' }
      ]
    },
    'summarise-meetings': {
      facts: [
        ['Decision', 'Something the group agreed; it changes what people do next'],
        ['Action item', 'A task with one owner and a due date, both actually agreed'],
        ['Open question', 'Raised but not settled; note who will decide and when'],
        ['Traceability', 'Each summary line can be traced to a line or a page in the source']
      ],
      pitfalls: [
        'Accepting an owner or a date that nobody said: the summary filled a gap.',
        'Summaries that read well but drop the one disagreement that mattered.',
        'Acting on a long document’s summary without reading the key pages.',
        'Sending the summary days later, when nobody remembers the call.'
      ],
      uses: [
        'Minutes after client calls, with action items.',
        'Short briefs of long contracts, specs or reports, with page numbers.',
        'Handover notes when someone joins a project.'
      ],
      interview: [
        { q: 'The summary says “Ken will send the file by Friday”, but you do not remember that. What do you do?', a: 'Check the transcript. If nobody said it, change it to owner: TBD and ask in the send-out. Never let the summary assign work.' },
        { q: 'What shape should a meeting summary have?', a: 'Decisions, action items with owner and due date, and open questions, each traceable to what was said.' }
      ]
    },
    'spreadsheet-analysis': {
      facts: [
        ['SUMIFS', 'A spreadsheet function that adds the values in one column where other columns match conditions'],
        ['Sample check', 'Recompute a few rows by hand to confirm the logic'],
        ['Reconcile', 'Make sure parts add up to the total, so no row is lost or counted twice'],
        ['Growth %', '(new − old) ÷ old × 100']
      ],
      pitfalls: [
        'Copying a number the assistant wrote in prose into a report.',
        'Not saying the units, so packs, yen and thousands get mixed up.',
        'Uploading a whole customer file when a few anonymised rows would do.',
        'Stopping at “the formula ran” without checking that the total reconciles.'
      ],
      uses: [
        'Sales and cost summaries by region or month.',
        'Writing and explaining formulas you have not used before.',
        'Finding why two reports show different totals.'
      ],
      interview: [
        { q: 'Why ask for a formula rather than the answer?', a: 'A formula lives in the sheet, can be checked and reruns when data changes. A number in a chat is a one-off and may be miscalculated.' },
        { q: 'How do you know an analysis is complete?', a: 'A hand-checked sample matches, and the parts reconcile to the grand total.' }
      ]
    }
  });
})();
