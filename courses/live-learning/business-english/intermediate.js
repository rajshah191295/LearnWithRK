/* English for Japanese Speakers track: Intermediate lessons (level 'mid'): purpose-first email,
 * getting your turn in meetings, stand-up updates with the right tense.
 * Uses window.BEN from core.js. Every class and id starts with ben- (CSS: intermediate.css).
 * Every step paints its full end state. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, K = window.BEN;
  if (!K) throw new Error('business-english: core.js must load first');
  var S = [];

  /* ======================= 4. Purpose-first email ======================= */
  /* word-for-word from a Japanese email: [sentence, role label, kind: 0 other, 1 set phrase, 2 the request] */
  var EB = [
    ['Thank you as always for your continued support.', 'set phrase', 1],
    ['My name is Kenta Mori from Hoshino Digital.', 'who I am', 0],
    ['I am sorry to bother you when you are busy.', 'set phrase', 1],
    ['About the login screen we talked about last week, our team checked the design again.', 'background', 0],
    ['If it is not too much trouble, we would be grateful if you could kindly review the attached file.', 'the request', 2],
    ['Thank you for your kind consideration.', 'set phrase', 1]
  ];
  /* the English email: [sentence, role] */
  var EA = [
    ['Hi Laura,', 'greeting'],
    ['Could you review the attached login screen design by Thursday, 14 January?', 'the request'],
    ['We changed it after last week’s call: error messages now appear under each field.', 'details'],
    ['If anything is unclear, I’m happy to set up a short call.', 'offer help'],
    ['Best regards, Kenta', 'sign-off']
  ];
  var words = function (list) { return list.reduce(function (s, x) { return s + x[0].split(/\s+/).filter(Boolean).length; }, 0); };
  var EB_W = words(EB), EA_W = words(EA);
  if (EB_W !== 66 || EA_W !== 43) throw new Error('be-email: word counts drifted');
  if (new Date(2027, 0, 14).getDay() !== 4) throw new Error('be-email: 14 January 2027 is a Thursday');
  var emCode = [
    '# English email order',
    'Subject: action + date',
    'Hi Laura, (first names are normal)',
    'Line 1: the request or the purpose',
    'Then: details in short paragraphs',
    'Close: offer help, then sign off',
    '',
    '# Set phrases with no job in English',
    'いつもお世話になっております → drop it',
    'お忙しいところ恐縮ですが → drop it',
    'ご検討のほど… → Thanks for your help.',
    '',
    '# Dates',
    'Thursday, 14 January (weekday + month name)',
    '',
    '# Takeaway',
    '- The reader sees the ask in line one'
  ];
  var EB_IDS = EB.map(function (b, k) { return 'ben-m1-b' + k; });
  var EA_IDS = EA.map(function (b, k) { return 'ben-m1-a' + k; });
  var EM_ALL = ['ben-m1-lh', 'ben-m1-rh', 'ben-m1-sj', 'ben-m1-ct', 'ben-m1-moral'].concat(EB_IDS, EA_IDS);
  var emP = K.painter(EM_ALL);
  var emLeft = function (a, ask, phrases, faded) {
    EB.forEach(function (b, k) {
      var id = EB_IDS[k], t = 'gray';
      if (ask && b[2] === 2) t = 'amber';
      if (phrases && b[2] === 1) t = 'purple';
      K.tone(a, id, t);
      a.rm(id, 'dim');
      if (faded && b[2] !== 2) a.add(id, 'dim');
    });
  };
  var LEFT = 'ben-m1-lh ' + EB_IDS.join(' ');
  var block = function (id, x, y, s, role, tone) {
    return I(id, x, y, '<span class="ben-lb">' + role + '</span><div class="ben-m1-s">' + s + '</div>', { w: 370, cls: 'card ben-m1-bk ' + tone + ' hidden' });
  };
  S.push({
    level: 'mid', id: 'be-email', title: 'Purpose-First Email', pillar: 'Email', file: 'email.md',
    tag: 'A Japanese email builds up to the request. An English email puts <b>the request first</b>, then the details.',
    code: emCode.join('\n'),
    html: I('ben-m1-lh', 20, 10, '<span class="ben-lb">word for word from Japanese</span>', { w: 370, cls: 'hidden' }) +
      I('ben-m1-rh', 410, 10, '<span class="ben-lb">English order</span>', { w: 370, cls: 'hidden' }) +
      EB.map(function (b, k) { return block(EB_IDS[k], 20, 32 + k * 60, b[0], b[1], 'gray'); }).join('') +
      I('ben-m1-sj', 410, 32, '<span class="ben-lb">subject</span><div class="ben-m1-s"><b>Review by Thu 14 Jan: login screen design</b></div>', { w: 370, cls: 'card blue ben-m1-bk hidden' }) +
      EA.map(function (b, k) { return block(EA_IDS[k], 410, 96 + k * 58, b[0], b[1], k === 1 ? 'green' : 'blue'); }).join('') +
      I('ben-m1-ct', 410, 300, '<div class="ben-m1-cr"><span>before</span>' + K.bar('ben-m1-c0') + '<b>66 words</b></div>' +
        '<div class="ben-m1-cr"><span>after</span>' + K.bar('ben-m1-c1') + '<b>43 words</b></div>', { w: 370, cls: 'card amber hidden' }) +
      K.moral('ben-m1-moral', 'Put the request in the first line, with a date'),
    steps: [
      { line: [0], say: 'Kenta translated his Japanese email sentence by sentence. Each line is polite, but where is the point?',
        run: function (a) { emP(a, LEFT); emLeft(a, false, false, false); }, wait: 3600 },
      { line: [3], say: 'The <b>request</b> arrives in sentence five. A busy reader skims the top, sees no request, and moves on.',
        run: function (a) { emP(a, LEFT); emLeft(a, true, false, false); a.flash('ben-m1-b4'); }, wait: 3800 },
      { line: [7, 8, 9, 10], say: 'Three <b>set phrases</b> do a job in Japanese, but in English they only make the reader wait.',
        run: function (a) { emP(a, LEFT); emLeft(a, true, true, false); }, wait: 3800 },
      { line: [1], say: 'Start again in English order. The <b>subject</b> says what you need and by when.',
        run: function (a) { emP(a, LEFT + ' ben-m1-rh ben-m1-sj'); emLeft(a, true, true, false); a.flash('ben-m1-sj'); }, wait: 3400 },
      { line: [2, 3], say: 'A short greeting, then the <b>request in line one</b>, with a clear date: Thursday, 14 January.',
        run: function (a) { emP(a, LEFT + ' ben-m1-rh ben-m1-sj ben-m1-a0 ben-m1-a1'); emLeft(a, true, true, false); a.spawn('ben-m1-a1', 'ben-m1-b4'); }, wait: 3800 },
      { line: [4, 5], say: 'The <b>background</b> becomes one concrete detail. Then offer help if something is unclear.',
        run: function (a) { emP(a, LEFT + ' ben-m1-rh ben-m1-sj ben-m1-a0 ben-m1-a1 ben-m1-a2 ben-m1-a3'); emLeft(a, true, true, false); a.spawn('ben-m1-a2', 'ben-m1-b3'); }, wait: 3800 },
      { line: [5], say: 'Your name and company move to the <b>sign-off</b>. The set phrases are simply dropped.',
        run: function (a) { emP(a, LEFT + ' ben-m1-rh ben-m1-sj ' + EA_IDS.join(' ')); emLeft(a, true, true, true); a.spawn('ben-m1-a4', 'ben-m1-b1'); }, wait: 3600 },
      { line: [15], say: 'Shorter too: <b>66 words</b> down to <b>43</b>. The tone is still polite: “Could you …?”, “I’m happy to …”.',
        run: function (a) {
          emP(a, LEFT + ' ben-m1-rh ben-m1-sj ben-m1-ct ' + EA_IDS.slice(0, 3).join(' ')); emLeft(a, true, true, true);
          a.css('ben-m1-c0-f', 'width', '100%'); a.css('ben-m1-c1-f', 'width', (100 * EA_W / EB_W).toFixed(1) + '%');
        }, wait: 3600 },
      { line: [12, 13, 15, 16], say: 'Same politeness, new order: request, details, offer, sign-off.',
        run: function (a) { emP(a, LEFT + ' ben-m1-rh ben-m1-sj ' + EA_IDS.join(' ') + ' ben-m1-moral'); emLeft(a, true, true, true); }, wait: 3200 }
    ]
  });

  /* ======================= 5. Getting your turn in meetings ======================= */
  var MP = [['Mike', 'PM · US', 'blue'], ['Laura', 'design · UK', 'purple'], ['Priya', 'QA · India', 'amber'], ['Yuki', 'you · Tokyo', 'green']];
  var MX = [60, 260, 470, 700];
  /* talk time in minutes of a 30-minute meeting */
  var TALK0 = [14, 10, 6, 0], TALK1 = [10, 8, 6, 6], MEET = 30;
  var sum = function (v) { return v.reduce(function (s, x) { return s + x; }, 0); };
  if (sum(TALK0) !== MEET || sum(TALK1) !== MEET) throw new Error('be-meetings: talk time drifted');
  var API_LIMIT = 100, API_NEED = 150;
  if (!(API_NEED > API_LIMIT)) throw new Error('be-meetings: risk data');
  /* the four phrase types Yuki collects */
  var MPH = ['get the floor', 'check the meaning', 'a view + a reason', 'close the loop'];
  var mtCode = [
    '# Get the floor',
    'Sorry to jump in, could I add something?',
    'Can I come in here?',
    '# Check the meaning',
    'Just to check: do you mean A or B?',
    '# Give a view + a reason',
    'I see a risk with …, because …',
    'Building on Priya’s point, …',
    '# Close the loop',
    'So, to confirm: … by Wednesday.',
    '',
    '# Silence often reads as “I agree”',
    '- Say one thing early in the meeting',
    '# Takeaway',
    '- Short phrases buy you a turn'
  ];
  var MT_FIG = MP.map(function (p, k) { return 'ben-m2-f' + k; });
  var MT_ALL = MT_FIG.concat(['ben-m2-bm', 'ben-m2-by', 'ben-m2-tk', 'ben-m2-ph', 'ben-m2-moral']);
  var mtP = K.painter(MT_ALL);
  var BASE = MT_FIG.join(' ') + ' ben-m2-tk ben-m2-ph';
  var mtTalk = function (a, v) {
    v.forEach(function (m, k) { a.css('ben-m2-t' + k + '-f', 'width', (100 * m / MEET).toFixed(1) + '%'); a.text('ben-m2-v' + k, m + ' min'); });
  };
  var mtPh = function (a, n) { MPH.forEach(function (p, k) { a.rm('ben-m2-p' + k, 'ben-on'); if (k < n) a.add('ben-m2-p' + k, 'ben-on'); }); };
  var mtMood = function (a, m) { MT_FIG.forEach(function (id, k) { K.mood(a, id, m[k] || ''); }); };
  S.push({
    level: 'mid', id: 'be-meetings', title: 'Getting Your Turn in Meetings', pillar: 'Meetings', file: 'meetings.md',
    tag: 'In many English-speaking teams, <b>silence reads as agreement</b>. Four short phrase types get you into the talk.',
    code: mtCode.join('\n'),
    html: MP.map(function (p, k) { return K.fig(MT_FIG[k], MX[k], 150, p[0], p[1], p[2]); }).join('') +
      K.bub('ben-m2-bm', 30, 30, 400, 'bl', 'blue') +
      K.bub('ben-m2-by', 360, 30, 420, 'br', 'green') +
      I('ben-m2-tk', 20, 262, '<span class="ben-lb">talk time · 30-minute meeting</span>' + MP.map(function (p, k) {
        return '<div class="ben-m2-tr"><span>' + p[0] + '</span><div class="ben-m2-bw ' + p[2] + '">' + K.bar('ben-m2-t' + k) + '</div><b id="ben-m2-v' + k + '"></b></div>';
      }).join(''), { w: 470, cls: 'card gray hidden' }) +
      I('ben-m2-ph', 510, 262, '<span class="ben-lb">Yuki’s phrases</span>' + MPH.map(function (p, k) {
        return '<div class="ben-m2-pc" id="ben-m2-p' + k + '">' + (k + 1) + '. ' + p + '</div>';
      }).join(''), { w: 270, cls: 'card green hidden' }) +
      K.moral('ben-m2-moral', 'Silence is not neutral: use a short phrase to get a turn'),
    steps: [
      { line: [11], say: 'A 30-minute call with Mike, Laura and Priya. Yuki has a concern, but waits for a quiet pause. It never comes: <b>0 minutes</b>.',
        run: function (a) { mtP(a, BASE); mtTalk(a, TALK0); mtPh(a, 0); mtMood(a, []); }, wait: 3800 },
      { line: [11, 12], say: 'Mike hears no objection and decides. To him, <b>silence means yes</b>, not “I am still thinking”.',
        run: function (a) { mtP(a, BASE + ' ben-m2-bm'); mtTalk(a, TALK0); mtPh(a, 0); mtMood(a, ['', '', '', 'sad']);
          a.text('ben-m2-bm', 'Great, no objections. Let’s go with option A.'); }, wait: 3800 },
      { line: [0, 1], say: 'Step one: <b>get the floor</b>. A short apology plus a question is polite and normal in English meetings.',
        run: function (a) { mtP(a, BASE + ' ben-m2-by'); mtTalk(a, TALK0); mtPh(a, 1); mtMood(a, []);
          a.text('ben-m2-by', 'Sorry to jump in. Could I add something?'); }, wait: 3600 },
      { line: [3, 4], say: 'Step two: <b>check the meaning</b> before you argue. Offer two choices so the answer is easy.',
        run: function (a) { mtP(a, BASE + ' ben-m2-by'); mtTalk(a, TALK0); mtPh(a, 2); mtMood(a, []);
          a.text('ben-m2-by', 'Just to check: do you mean the public API or the admin screen?'); }, wait: 3600 },
      { line: [5, 6], say: 'Step three: <b>a view plus a reason</b>, with numbers. The API allows 100 calls a minute; the plan needs about 150.',
        run: function (a) { mtP(a, BASE + ' ben-m2-by'); mtTalk(a, TALK0); mtPh(a, 3); mtMood(a, []);
          a.text('ben-m2-by', 'I see a risk with option A: the API limit is 100 calls a minute, and we need about 150.'); }, wait: 4000 },
      { line: [7], say: 'A clear reason changes the decision. Nobody hears it as rude: it is <b>useful information</b>.',
        run: function (a) { mtP(a, BASE + ' ben-m2-bm'); mtTalk(a, TALK0); mtPh(a, 3); mtMood(a, ['hap', '', '', 'hap']);
          a.text('ben-m2-bm', 'Good catch. Let’s run a load test before we decide.'); }, wait: 3600 },
      { line: [8, 9], say: 'Step four: <b>close the loop</b>. Repeat the decision and your action with a day.',
        run: function (a) { mtP(a, BASE + ' ben-m2-by'); mtTalk(a, TALK0); mtPh(a, 4); mtMood(a, ['hap', '', '', 'hap']);
          a.text('ben-m2-by', 'So, to confirm: we test the limit first, and I’ll share the results by Wednesday.'); }, wait: 3800 },
      { line: [12], say: 'Next meeting: Yuki speaks for <b>6 of 30 minutes</b>, and the team hears the risk in time.',
        run: function (a) { mtP(a, BASE); mtTalk(a, TALK1); mtPh(a, 4); mtMood(a, ['', '', '', 'hap']); a.flash('ben-m2-tk'); }, wait: 3600 },
      { line: [13, 14], say: 'You do not need long speeches. Four short phrase types are enough to take part.',
        run: function (a) { mtP(a, BASE + ' ben-m2-moral'); mtTalk(a, TALK1); mtPh(a, 4); mtMood(a, ['', '', '', 'hap']); }, wait: 3200 }
    ]
  });

  /* ======================= 6. Stand-up updates ======================= */
  var COLS = ['To do', 'In progress', 'Review', 'Done'];
  /* tickets: [key, title] */
  var TK = [['PAY-141', 'Refund API'], ['PAY-142', 'Refund tests'], ['PAY-143', 'Staging access']];
  var TESTS_PASS = 7, TESTS_ALL = 10, PCT = Math.round(100 * TESTS_PASS / TESTS_ALL);
  if (PCT !== 70) throw new Error('be-standup: progress drifted');
  var suCode = [
    '# Three parts, about one minute',
    'Yesterday: I finished … (past simple)',
    'Today: I’m writing … (now)',
    'Plan: I’m going to … by 3 p.m.',
    'Blockers: I still haven’t got …',
    '',
    '# Common slips',
    'I have finished it yesterday → I finished it yesterday',
    'I will do it → I’m going to do it (a plan)',
    '',
    '# Numbers and estimates',
    '7 of 10 tests pass → about 70% done',
    'by end of day (EOD) · roughly · about',
    '',
    '# Takeaway',
    '- Done, doing, blocked: one tense each'
  ];
  var TK_IDS = TK.map(function (t, k) { return 'ben-m3-k' + k; });
  var COL_IDS = COLS.map(function (c, k) { return 'ben-m3-c' + k; });
  var SU_ALL = TK_IDS.concat(COL_IDS, ['ben-m3-sn', 'ben-m3-er', 'ben-m3-pg', 'ben-m3-fu', 'ben-m3-moral']);
  var suP = K.painter(SU_ALL);
  var BOARD = COL_IDS.concat(TK_IDS).join(' ');
  /* place: list of [col, slot, tone] per ticket */
  var suPlace = function (a, place) {
    place.forEach(function (p, k) { a.move(TK_IDS[k], 28 + p[0] * 192, 52 + p[1] * 48); K.tone(a, TK_IDS[k], p[2]); });
  };
  var suSay = function (a, part, en, ja, tense, t) {
    a.text('ben-m3-sp', part); a.text('ben-m3-se', en); a.text('ben-m3-sj', ja); a.text('ben-m3-st', tense); K.tone(a, 'ben-m3-sn', t);
  };
  var P0 = [[1, 0, 'blue'], [0, 0, 'gray'], [0, 1, 'gray']];
  var P1 = [[3, 0, 'green'], [0, 0, 'gray'], [0, 1, 'gray']];
  var P2 = [[3, 0, 'green'], [1, 0, 'blue'], [0, 0, 'gray']];
  var P3 = [[3, 0, 'green'], [1, 0, 'blue'], [1, 1, 'red']];
  S.push({
    level: 'mid', id: 'be-standup', title: 'Stand-Up Updates With the Right Tense', pillar: 'Updates', file: 'standup.md',
    tag: 'A stand-up update has three parts. Each part has its own tense: <b>finished</b>, <b>I’m doing</b>, <b>I’m going to</b>, <b>still haven’t</b>.',
    code: suCode.join('\n'),
    html: COLS.map(function (c, k) {
      return I(COL_IDS[k], 20 + k * 192, 12, '<div class="hd">' + c + '</div>', { w: 176, h: 186, cls: 'card gray ben-m3-col hidden' });
    }).join('') +
      TK.map(function (t, k) { return I(TK_IDS[k], 28, 52 + k * 48, '<b>' + t[0] + '</b> ' + t[1], { w: 160, cls: 'card ben-m3-tk gray hidden' }); }).join('') +
      I('ben-m3-sn', 20, 214, '<span class="ben-lb" id="ben-m3-sp"></span><span class="ben-en" id="ben-m3-se"></span><span class="ben-ja" id="ben-m3-sj"></span>' +
        '<div class="ben-m3-tn" id="ben-m3-st"></div>', { w: 560, cls: 'card gray hidden' }) +
      I('ben-m3-er', 20, 214, '<span class="ben-lb">common slip</span>' +
        '<div class="ben-row"><i>✗</i><span class="ben-no">I have finished it yesterday.</span></div>' +
        '<div class="ben-row"><i>✓</i><span class="ben-yes">I finished it yesterday.</span></div>' +
        '<div class="ben-row"><i>✓</i><span class="ben-yes">I’ve finished it. (no time word)</span></div>', { w: 560, cls: 'card red hidden' }) +
      I('ben-m3-pg', 600, 214, '<span class="ben-lb">tests passing</span><div class="ben-count">7 / 10</div>' + K.bar('ben-m3-pg') +
        '<div class="ben-small">“about 70% done”</div>', { w: 180, cls: 'card blue hidden' }) +
      I('ben-m3-fu', 20, 214, '<span class="ben-lb">Yuki’s update · about 45 seconds</span>' +
        '<div class="ben-m3-fl">Yesterday I finished the refund API.</div>' +
        '<div class="ben-m3-fl">Today I’m writing the tests. About 70% pass, and I’m going to open a pull request by 3 p.m.</div>' +
        '<div class="ben-m3-fl">I’m blocked on staging: I still haven’t got access. Could someone from Ops help after this?</div>', { w: 560, cls: 'card green hidden' }) +
      K.moral('ben-m3-moral', 'Done, doing, blocked: one clear tense for each'),
    steps: [
      { line: [0], say: 'A daily stand-up lasts about 15 minutes, so each person gets about one minute: <b>yesterday, today, blockers</b>.',
        run: function (a) { suP(a, BOARD); suPlace(a, P0); }, wait: 3600 },
      { line: [1], say: 'Finished work with a time word (<b>yesterday</b>) takes the <b>past simple</b>.',
        run: function (a) { suP(a, BOARD + ' ben-m3-sn'); suPlace(a, P1);
          suSay(a, 'yesterday', 'Yesterday I finished the refund API.', '昨日、返金APIを完成させました。', 'past simple · finished, with a time word', 'green'); }, wait: 3600 },
      { line: [6, 7], say: 'The most common slip: <b>have finished</b> plus <b>yesterday</b>. With a finished time, use the past simple.',
        run: function (a) { suP(a, BOARD + ' ben-m3-er'); suPlace(a, P1); a.flash('ben-m3-er'); }, wait: 3800 },
      { line: [2], say: 'Work happening now takes the <b>present continuous</b>: I’m writing, I’m testing, I’m fixing.',
        run: function (a) { suP(a, BOARD + ' ben-m3-sn'); suPlace(a, P2);
          suSay(a, 'today', 'Today I’m writing the tests for the refund API.', '今日は返金APIのテストを書いています。', 'present continuous · happening now', 'blue'); }, wait: 3600 },
      { line: [3, 8], say: 'A plan you already made takes <b>going to</b>. Add a time so others can plan around you.',
        run: function (a) { suP(a, BOARD + ' ben-m3-sn'); suPlace(a, P2);
          suSay(a, 'plan', 'I’m going to open a pull request by 3 p.m.', '午後3時までにプルリクエストを出す予定です。', 'going to · a plan you already made', 'blue'); }, wait: 3600 },
      { line: [4], say: 'Say blockers <b>clearly</b> and ask for help by name. <b>Still haven’t</b> means “not yet, and I am waiting”.',
        run: function (a) { suP(a, BOARD + ' ben-m3-sn'); suPlace(a, P3);
          suSay(a, 'blocker', 'I’m blocked: I still haven’t got access to staging. Could someone from Ops help?', 'ステージング環境へのアクセス権がまだなく、作業が止まっています。Opsの方、手伝っていただけますか。', 'still + haven’t · not yet', 'red'); }, wait: 4000 },
      { line: [10, 11, 12], say: 'Give progress as a number: 7 of 10 tests pass, so <b>about 70%</b>. Words like <b>about</b> and <b>roughly</b> show it is an estimate.',
        run: function (a) { suP(a, BOARD + ' ben-m3-sn ben-m3-pg'); suPlace(a, P3); a.css('ben-m3-pg-f', 'width', PCT + '%');
          suSay(a, 'progress', 'The tests are about 70% done.', 'テストは約70%完了しています。', 'about · roughly · by end of day', 'blue'); }, wait: 3800 },
      { line: [1, 2, 3, 4], say: 'Put together, the whole update takes <b>under a minute</b>.',
        run: function (a) { suP(a, BOARD + ' ben-m3-fu'); suPlace(a, P3); }, wait: 4000 },
      { line: [14, 15], say: 'One tense for each part keeps the update easy to follow.',
        run: function (a) { suP(a, BOARD + ' ben-m3-fu ben-m3-moral'); suPlace(a, P3); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'be-email': {
      facts: [['BLUF', '“Bottom line up front”: the main point or request comes first'], ['Subject line', 'Says the action and the date, e.g. “Review by Thu 14 Jan: …”'],
        ['Best regards', 'A safe, neutral sign-off for work email'], ['CC / BCC', 'Copy / blind copy: people who should see the email but not act']],
      pitfalls: ['Translating いつもお世話になっております as a first line.', 'Hiding the request in the last paragraph.',
        'Writing dates as 1/14 or 14/1: name the month.', 'One email with five unrelated requests.'],
      uses: ['Asking a client for review or approval.', 'Follow-up after a call, with the decisions and next steps.'],
      interview: [{ q: 'How do you structure an email that asks for a decision?', a: 'Subject with the action and date; first line asks for the decision; then two or three short points of context; a clear deadline; offer a call.' }]
    },
    'be-meetings': {
      facts: [['Get the floor', 'Phrases that ask for a turn: “Could I add something?”'], ['Clarify', '“Just to check: do you mean …?”'],
        ['Action item', 'A task with an owner and a date, agreed in the meeting'], ['Recap', 'A short summary of decisions at the end']],
      pitfalls: ['Waiting for a silent pause that never comes.', 'Nodding while not understanding: it is read as agreement.',
        'Raising a concern after the meeting by private chat only.'],
      uses: ['Sprint planning with an overseas team.', 'Client calls where decisions are made on the spot.'],
      interview: [{ q: 'You disagree with a senior colleague in a meeting. What do you say?', a: '“I see a risk with that: (fact or number). Could we check it before we decide?” A reason and a next step keep it professional.' }]
    },
    'be-standup': {
      facts: [['Daily Scrum', 'In Scrum, a daily event of at most 15 minutes'], ['Past simple', 'Finished action with a finished time: I fixed it yesterday'],
        ['Present perfect', 'Result now, no finished time: I’ve fixed it'], ['EOD', 'End of day (also: COB, close of business)']],
      pitfalls: ['“I have done it yesterday.”', 'Reading every ticket aloud instead of what changed.',
        'Hiding a blocker until the end of the sprint.'],
      uses: ['Daily stand-ups and written async updates in chat.', 'Weekly status emails to managers.'],
      interview: [{ q: 'Give a one-minute update on a task that is blocked.', a: '“Yesterday I finished X. Today I’m working on Y. I’m blocked on Z: I still haven’t got access. Could someone from Ops help me after this call?”' }]
    }
  });
})();
