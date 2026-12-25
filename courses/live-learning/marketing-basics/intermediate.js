/* Marketing Basics & Digital Marketing track: Intermediate lessons (level 'mid').
 * 4. Owned, earned and paid channels  5. Content marketing  6. How search engines find you (SEO).
 * Stage is 800 x 450 px; the right panel is a NOTES panel and step `line` numbers are 0-indexed note lines.
 * Steps build on each other and each sets its own end state, so a deep link matches playback.
 * Numbers come from the data at the top of each lesson and are checked by a throw.
 * Ids start with mkb2- (intermediate.css); shared mkb- classes live in core.css.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var card = function (id, x, y, w, hd, body, t, extra) {
    return I(id, x, y, (hd ? '<div class="hd">' + hd + '</div>' : '') + body, { w: w, cls: 'card ' + (t || 'gray') + ' hidden ' + (extra || '') });
  };
  var ln = function (html, id, cls) { return '<div class="mkb-ln' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + html + '</div>'; };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var S = [];

  /* ======================= 4. Owned, Earned and Paid ======================= */
  var COLS = [
    { t: 'green', hd: 'Owned', chips: ['Website', 'Email list', 'LINE official account'], traits: ['<b>Control:</b> high', '<b>Cost:</b> low to reuse', '<b>Speed:</b> slow to grow'] },
    { t: 'purple', hd: 'Earned', chips: ['Reviews', 'Press article', 'Shares'], traits: ['<b>Trust:</b> highest', '<b>Control:</b> low', '<b>Cost:</b> effort, not media'] },
    { t: 'blue', hd: 'Paid', chips: ['Search ads', 'Social ads', 'Sponsored posts'], traits: ['<b>Speed:</b> fast, scalable', '<b>Cost:</b> pay per view or click', '<b>Stops</b> when you stop paying'] }
  ];
  var BUDGET = 500000, SPLIT = [30, 10, 60];   /* owned, earned, paid (%) */
  var PART = SPLIT.map(function (p) { return BUDGET * p / 100; });
  if (SPLIT[0] + SPLIT[1] + SPLIT[2] !== 100 || PART[2] !== 300000 || PART[0] !== 150000 || PART[1] !== 50000) throw new Error('owned-earned-paid: data drifted');
  var colHtml = function (c, k) {
    return '<div class="mkb-chips">' + c.chips.map(function (x, j) { return '<span class="chip ' + c.t + ' hidden" id="mkb2-oe-c' + k + j + '">' + x + '</span>'; }).join('') + '</div>' +
      c.traits.map(function (x, j) { return ln(x, 'mkb2-oe-t' + k + j, 'hidden'); }).join('');
  };
  var flow = ['Paid ad brings a visitor', 'They join the email list', 'Happy members post reviews', 'Reviews bring new people'];
  S.push({
    level: 'mid', id: 'owned-earned-paid', title: 'Owned, Earned and Paid Channels', pillar: 'Channels', file: 'channels.md',
    tag: 'Three kinds of channel, three jobs: <b>rent</b> reach with paid, <b>keep</b> people with owned, and <b>earn</b> trust.',
    code: [
      '# Owned, Earned and Paid',
      'Three kinds of channel, each with a different job',
      '',
      '# Owned: you control it',
      '- Website, email list, LINE official account',
      '- Cheap to reuse, slow to grow',
      '',
      '# Earned: others choose to share',
      '- Reviews, press, word of mouth, shares',
      '- Most trusted, least control',
      '',
      '# Paid: you rent attention',
      '- Search ads, social ads, sponsored posts',
      '- Fast and scalable, stops when you stop paying',
      '',
      '# Make them work together',
      '- Paid brings people in, owned keeps them',
      '- Happy members create earned reach',
      '- Example: \u00a5500k a month, 60% paid, 30% owned, 10% earned',
      '',
      '# Takeaway',
      '- Rent reach, but build what you own'
    ].join('\n'),
    html:
      COLS.map(function (c, k) { return card('mkb2-oe-k' + k, 20 + k * 260, 40, 240, c.hd, colHtml(c, k), c.t, 'mkb2-col'); }).join('') +
      I('mkb2-oe-flow', 20, 258, flow.map(function (f, j) { return '<span class="chip ' + ['blue', 'green', 'purple', 'purple'][j] + '">' + f + '</span>'; }).join('<em>→</em>'),
        { w: 760, cls: 'mkb2-flow hidden' }) +
      card('mkb2-oe-bud', 20, 314, 760, 'Hanabi Yoga: ' + yen(BUDGET) + ' a month',
        '<div class="mkb2-stack">' +
        '<span class="blue" style="flex-basis:' + SPLIT[2] + '%">paid ' + SPLIT[2] + '% · ' + yen(PART[2]) + '</span>' +
        '<span class="green" style="flex-basis:' + SPLIT[0] + '%">owned ' + SPLIT[0] + '% · ' + yen(PART[0]) + '</span>' +
        '<span class="purple" style="flex-basis:' + SPLIT[1] + '%">' + SPLIT[1] + '%</span></div>' +
        '<div class="mkb-sm">earned ' + SPLIT[1] + '% · ' + yen(PART[1]) + ': community events and PR</div>', 'gray') +
      moral('mkb2-oe-moral', 'Rent reach, but build what you own'),
    steps: [
      { line: [0, 1], say: 'Hanabi Yoga runs online classes. Every channel it uses falls into one of three kinds: <b>owned, earned, paid</b>.', run: function (a) {
        a.show('mkb2-oe-k0 mkb2-oe-k1 mkb2-oe-k2');
      }, wait: 3400 },
      { line: [3, 4], say: '<b>Owned</b> channels belong to you: the website, the email list, a LINE official account.', run: function (a) {
        [0, 1, 2].forEach(function (j) { a.later(220 * j, function () { a.show('mkb2-oe-c0' + j); }); });
      }, wait: 3200 },
      { line: [5], say: 'You <b>control</b> them and can reuse them for almost nothing, but they grow slowly: each subscriber is earned one at a time.', run: function (a) {
        a.show('mkb2-oe-t00 mkb2-oe-t01 mkb2-oe-t02');
      }, wait: 3600 },
      { line: [7, 8], say: '<b>Earned</b> channels are what others choose to say about you: reviews, a press article, people sharing your post.', run: function (a) {
        [0, 1, 2].forEach(function (j) { a.later(220 * j, function () { a.show('mkb2-oe-c1' + j); }); });
      }, wait: 3400 },
      { line: [9], say: 'Earned reach is the <b>most trusted</b>, because you did not pay for it, and the least in your control.', run: function (a) {
        a.show('mkb2-oe-t10 mkb2-oe-t11 mkb2-oe-t12');
      }, wait: 3400 },
      { line: [11, 12], say: '<b>Paid</b> channels rent attention: search ads, social ads, sponsored posts.', run: function (a) {
        [0, 1, 2].forEach(function (j) { a.later(220 * j, function () { a.show('mkb2-oe-c2' + j); }); });
      }, wait: 3200 },
      { line: [13], say: 'Paid is <b>fast and scalable</b>, but the visitors <b>stop</b> the day the budget stops.', run: function (a) {
        a.show('mkb2-oe-t20 mkb2-oe-t21 mkb2-oe-t22'); a.add('mkb2-oe-t22', 'mkb-bad'); a.flash('mkb2-oe-t22');
      }, wait: 3400 },
      { line: [15, 16, 17], say: 'The three work best <b>together</b>: paid brings people in, owned keeps them, and happy members create earned reach.', run: function (a) {
        a.show('mkb2-oe-flow');
        a.send('mkb2-oe-k2', 'mkb2-oe-k0', 'visitor'); a.later(700, function () { a.send('mkb2-oe-k0', 'mkb2-oe-k1', 'review', 'ok'); });
      }, wait: 3800 },
      { line: [18], say: 'A simple split for ' + yen(BUDGET) + ' a month: <b>' + SPLIT[2] + '%</b> paid for reach, ' + SPLIT[0] + '% owned content, ' + SPLIT[1] + '% for community and PR.', run: function (a) {
        a.show('mkb2-oe-bud');
      }, wait: 3600 },
      { line: [20, 21], say: '<b>Rent</b> reach when you need it, but <b>build</b> what you own.', run: function (a) {
        a.show('mkb2-oe-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Content Marketing ======================= */
  var VIEWS = 6000, R_SIGN = 3, R_TRIAL = 20, R_JOIN = 25;
  var SIGN = VIEWS * R_SIGN / 100, TRIAL = SIGN * R_TRIAL / 100, JOIN = TRIAL * R_JOIN / 100;
  if (SIGN !== 180 || TRIAL !== 36 || JOIN !== 9) throw new Error('content-marketing: data drifted');
  var PIECES = [
    { t: 'purple', f: 'Article', title: '5 stretches for a desk-worker\u2019s back' },
    { t: 'blue', f: 'Short video', title: 'A 60-second stretch' },
    { t: 'green', f: 'Guide (PDF)', title: '7-day starter plan' }
  ];
  var CH = ['Search → blog', 'Instagram Reels', 'Email list'];
  var tile = function (id, x, small, big, sub, t) {
    return I(id, x, 268, '<small>' + small + '</small><b>' + big + '</b><i>' + sub + '</i>', { w: 160, cls: 'card mkb-tile mkb2-tl ' + t + ' hidden' });
  };
  var CAL = [
    ['Article', 'Desk-back stretches', '', 'Morning routine', ''],
    ['Short videos', '3 clips from it', '3 clips from it', '3 clips from it', '3 clips from it'],
    ['Email', 'Tip + guide link', 'Member story', 'Tip + guide link', 'Trial offer']
  ];
  S.push({
    level: 'mid', id: 'content-marketing', title: 'Content That Earns Attention', pillar: 'Content', file: 'content.md',
    tag: '<b>Help first, sell second</b>: answer real questions, then invite readers to the next step.',
    code: [
      '# Content Marketing',
      'Help first, sell second',
      '',
      '# Start with real questions',
      '- From sales chats, comments, search terms',
      '- One question = one piece of content',
      '',
      '# Pick the format',
      '- Article for search, short video for social, guide for email',
      '',
      '# Invite the next step',
      '- Offer something useful for an email address',
      '- Then nurture: tips, stories, a trial offer',
      '',
      '# Plan and reuse',
      '- One pillar piece, many small cuts',
      '- Publish on a steady rhythm',
      '',
      '# Takeaway',
      '- Answer real questions, then invite the next step'
    ].join('\n'),
    html:
      svg(PIECES.map(function (p, k) { return wire('mkb2-cm-w' + k, 'M512 ' + (68 + k * 74) + ' L548 ' + (68 + k * 74), { marker: 'm-arrow' }); }).join('')) +
      card('mkb2-cm-q', 20, 40, 240, 'Questions people ask',
        ln('“Yoga for a stiff back from desk work?”', 'mkb2-cm-q0') + ln('“Can I start if I\u2019m not flexible?”', 'mkb2-cm-q1') +
        ln('“A 10-minute morning routine?”', 'mkb2-cm-q2') + '<div class="mkb-sm">from chats, comments, search terms</div>', 'amber', 'mkb2-q') +
      PIECES.map(function (p, k) {
        return card('mkb2-cm-p' + k, 290, 40 + k * 74, 220, '<span id="mkb2-cm-f' + k + '" class="hidden">' + p.f + '</span>', ln(p.title), p.t, 'mkb2-pc');
      }).join('') +
      CH.map(function (c, k) { return I('mkb2-cm-c' + k, 556, 54 + k * 74, c, { w: 200, cls: 'chip big ' + PIECES[k].t + ' hidden' }); }).join('') +
      tile('mkb2-cm-n0', 20, 'article views', num(VIEWS), 'a month', 'purple') +
      tile('mkb2-cm-n1', 220, 'guide sign-ups', num(SIGN), R_SIGN + '% of views', 'green') +
      tile('mkb2-cm-n2', 420, 'trial class', num(TRIAL), R_TRIAL + '% of sign-ups', 'blue') +
      tile('mkb2-cm-n3', 620, 'new members', num(JOIN), R_JOIN + '% of trials', 'amber') +
      [0, 1, 2].map(function (k) { return I('mkb2-cm-a' + k, 189 + k * 200, 296, '→', { cls: 'mkb2-arrow hidden' }); }).join('') +
      card('mkb2-cm-cal', 20, 40, 760, 'Four-week content plan',
        '<div class="mkb2-cal"><span class="mkb2-ch"></span><span class="mkb2-ch">week 1</span><span class="mkb2-ch">week 2</span><span class="mkb2-ch">week 3</span><span class="mkb2-ch">week 4</span>' +
        CAL.map(function (r, i) {
          return r.map(function (c, j) { return '<span class="' + (j ? (c ? 'mkb2-c' + i : '') : 'mkb2-ch') + '">' + c + '</span>'; }).join('');
        }).join('') + '</div>' +
        '<div class="mkb-sm hidden" id="mkb2-cm-rh">Rhythm: 1 article every 2 weeks · 3 clips a week · 1 email a week</div>', 'gray') +
      moral('mkb2-cm-moral', 'Answer real questions, then invite the next step'),
    steps: [
      { line: [0, 1], say: 'People do not want ads; they want <b>answers</b>. Content marketing helps first and sells second.', run: function (a) {
        a.show('mkb2-cm-q');
      }, wait: 3200 },
      { line: [3, 4, 5], say: 'Hanabi collects <b>real questions</b> from chats, comments and search terms. Each question becomes one piece of content.', run: function (a) {
        [0, 1, 2].forEach(function (k) {
          a.later(350 * k, function () { a.show('mkb2-cm-p' + k); a.send('mkb2-cm-q' + k, 'mkb2-cm-p' + k, '?'); });
        });
      }, wait: 3800 },
      { line: [7, 8], say: 'Pick the <b>format</b> for where people look: an article for search, a short video for social, a guide for email.', run: function (a) {
        a.show('mkb2-cm-f0 mkb2-cm-f1 mkb2-cm-f2');
        a.draw('mkb2-cm-w0 mkb2-cm-w1 mkb2-cm-w2'); a.show('mkb2-cm-c0 mkb2-cm-c1 mkb2-cm-c2');
      }, wait: 3800 },
      { line: [10, 11], say: 'The article offers a free <b>7-day plan</b> for an email address. Of ' + num(VIEWS) + ' views, ' + R_SIGN + '% sign up: <b>' + SIGN + '</b> people.', run: function (a) {
        a.show('mkb2-cm-n0 mkb2-cm-n1 mkb2-cm-a0'); a.add('mkb2-cm-p2', 'glow');
      }, wait: 3800 },
      { line: [12], say: '<b>Nurture</b> them by email: tips, member stories, then a trial class. ' + TRIAL + ' try a class and <b>' + JOIN + '</b> become members.', run: function (a) {
        a.later(0, function () { a.show('mkb2-cm-n2 mkb2-cm-a1'); });
        a.later(500, function () { a.show('mkb2-cm-n3 mkb2-cm-a2'); });
      }, wait: 3800 },
      { line: [12], say: 'That is ' + JOIN + ' members from one article, and it keeps working every month without paying for each view.', run: function (a) {
        a.flash('mkb2-cm-n3'); a.add('mkb2-cm-n3', 'glow');
      }, wait: 3400 },
      { line: [14, 15], say: 'Plan ahead and <b>reuse</b>: one pillar article becomes three short clips and an email.', run: function (a) {
        a.hide('mkb2-cm-q mkb2-cm-p0 mkb2-cm-p1 mkb2-cm-p2 mkb2-cm-c0 mkb2-cm-c1 mkb2-cm-c2 mkb2-cm-w0 mkb2-cm-w1 mkb2-cm-w2');
        a.show('mkb2-cm-cal');
      }, wait: 3800 },
      { line: [16], say: 'A <b>steady rhythm</b> beats bursts: people and search engines learn when to expect you.', run: function (a) {
        a.show('mkb2-cm-rh'); a.flash('mkb2-cm-rh');
      }, wait: 3400 },
      { line: [18, 19], say: 'Answer <b>real questions</b>, then invite the <b>next step</b>.', run: function (a) {
        a.show('mkb2-cm-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. How Search Engines Find You ======================= */
  var IMP = 8000, CTR_BEFORE = 1.5, CTR_AFTER = 9, POS_BEFORE = 6, POS_AFTER = 2;
  var CLK_B = IMP * CTR_BEFORE / 100, CLK_A = IMP * CTR_AFTER / 100;
  if (CLK_B !== 120 || CLK_A !== 720 || CLK_A / CLK_B !== 6) throw new Error('seo-basics: data drifted');
  var RES = ['Desk stretches 101 · OfficeLife', 'Back pain at work · FitNote', 'Stretch guide · Kenko Clinic', 'Yoga for beginners · ZenDaily', 'Sit better · ChairCo blog'];
  var ME_T = '5 desk-back stretches · Hanabi';
  var ry = function (pos) { return 104 + (pos - 1) * 32; };
  /* result order before and after: index into RES, -1 = our page */
  var BEFORE = [0, 1, 2, 3, 4, -1], AFTER = [0, -1, 1, 2, 3, 4];
  if (BEFORE.indexOf(-1) + 1 !== POS_BEFORE || AFTER.indexOf(-1) + 1 !== POS_AFTER) throw new Error('seo-basics: order drifted');
  var placeRes = function (a, order) {
    order.forEach(function (r, k) {
      var el = r < 0 ? 'mkb2-se-me' : 'mkb2-se-r' + r;
      a.move(el, 540, ry(k + 1)); a.text(el + '-n', String(k + 1));
    });
  };
  var PG = [
    { id: 'mkb2-se-g0', x: 95, y: 78, w: 100, t: 'Home' },
    { id: 'mkb2-se-g1', x: 36, y: 146, w: 100, t: 'Blog' },
    { id: 'mkb2-se-g2', x: 156, y: 146, w: 100, t: 'Classes' },
    { id: 'mkb2-se-g3', x: 36, y: 206, w: 220, t: 'Blog post: 5 desk-back stretches' }
  ];
  var FX = ['✓ answers the question', '✓ clear title + headings', '✓ helpful, original', '✓ fast on mobile', '✓ linked from other pages'];
  S.push({
    level: 'mid', id: 'seo-basics', title: 'How Search Engines Find You', pillar: 'SEO', file: 'seo.md',
    tag: 'Search works in three steps, <b>crawl, index, rank</b>: be easy to find, then be the best answer.',
    code: [
      '# How Search Engines Find You',
      'Crawl → index → rank',
      '',
      '# 1. Crawl',
      '- Bots follow links and sitemaps to find pages',
      '',
      '# 2. Index',
      '- Pages are stored and sorted by topic',
      '- A noindex tag or a blocked page stays out',
      '',
      '# 3. Rank',
      '- Match the searcher\u2019s intent',
      '- Helpful, clear content; title and headings say the topic',
      '- Fast, mobile-friendly, linked from other pages',
      '',
      '# Measure',
      '- Impressions → clicks (CTR) → visits that convert',
      '',
      '# Takeaway',
      '- Write the best answer for the person searching'
    ].join('\n'),
    html:
      svg(wire('mkb2-se-l0', 'M128 110 L92 146', { marker: 'm-arrow' }) + wire('mkb2-se-l1', 'M162 110 L200 146', { marker: 'm-arrow' }) +
        wire('mkb2-se-l2', 'M86 178 L86 206', { marker: 'm-arrow' })) +
      card('mkb2-se-site', 20, 40, 252, 'hanabi-yoga.jp', '', 'gray', 'mkb2-site') +
      PG.map(function (g) { return I(g.id, g.x, g.y, g.t, { w: g.w, cls: 'mkb2-pg gray hidden' }); }).join('') +
      card('mkb2-se-idx', 290, 40, 222, 'Index',
        ln('desk back stretch → /blog/desk-back', 'mkb2-se-i0', 'hidden') + ln('yoga class online → /classes', 'mkb2-se-i1', 'hidden') +
        ln('noindex: /cart (kept out)', 'mkb2-se-i2', 'hidden mkb-bad'), 'purple', 'mkb2-idx') +
      card('mkb2-se-serp', 530, 40, 250, 'Search results', '', 'blue', 'mkb2-serp') +
      I('mkb2-se-qq', 540, 70, '⌕ yoga stretch for desk back', { w: 230, cls: 'mkb2-q2 hidden' }) +
      RES.map(function (r, k) { return I('mkb2-se-r' + k, 540, ry(BEFORE.indexOf(k) + 1), '<i id="mkb2-se-r' + k + '-n">' + (BEFORE.indexOf(k) + 1) + '</i>' + r, { w: 230, cls: 'mkb2-res hidden' }); }).join('') +
      I('mkb2-se-me', 540, ry(POS_BEFORE), '<i id="mkb2-se-me-n">' + POS_BEFORE + '</i>' + ME_T, { w: 230, cls: 'mkb2-res mkb2-me hidden' }) +
      I('mkb2-se-int', 290, 226, 'intent: learn how (informational)', { w: 222, cls: 'chip amber mkb2-wrap hidden' }) +
      I('mkb2-se-fx', 20, 276, FX.map(function (f, k) { return '<span class="chip green hidden" id="mkb2-se-x' + k + '">' + f + '</span>'; }).join(''), { w: 492, cls: 'mkb-chips hidden' }) +
      card('mkb2-se-m', 530, 322, 250, '',
        '<div class="mkb-sm" id="mkb2-se-m0">#' + POS_BEFORE + ' · CTR ' + CTR_BEFORE + '% → <b>' + CLK_B + ' clicks</b></div>' +
        '<div class="mkb-sm hidden" id="mkb2-se-m1">#' + POS_AFTER + ' · CTR ' + CTR_AFTER + '% → <b>' + CLK_A + ' clicks</b></div>', 'green') +
      moral('mkb2-se-moral', 'Write the best answer for the person searching'),
    steps: [
      { line: [0, 1], say: 'Hanabi\u2019s site has a few pages joined by <b>links</b>. Search engines find, store and rank them in three steps.', run: function (a) {
        a.show('mkb2-se-site mkb2-se-g0 mkb2-se-g1 mkb2-se-g2 mkb2-se-g3'); a.draw('mkb2-se-l0 mkb2-se-l1 mkb2-se-l2');
      }, wait: 3400 },
      { line: [3, 4], say: '<b>Crawl</b>: a bot starts from a known page and follows links (and the sitemap) to discover new pages.', run: function (a) {
        a.send('mkb2-se-g0', 'mkb2-se-g1', 'bot'); a.later(700, function () { a.send('mkb2-se-g1', 'mkb2-se-g3', 'bot'); });
        PG.forEach(function (g, k) { a.later(250 * k, function () { a.rm(g.id, 'gray'); a.add(g.id, 'blue'); }); });
      }, wait: 3600 },
      { line: [6, 7], say: '<b>Index</b>: found pages are stored and sorted by topic, like a library catalogue.', run: function (a) {
        a.show('mkb2-se-idx mkb2-se-i0 mkb2-se-i1');
      }, wait: 3400 },
      { line: [8], say: 'A page with a <b>noindex</b> tag, or one that bots are blocked from, stays out. The cart page should not show in search.', run: function (a) {
        a.show('mkb2-se-i2'); a.flash('mkb2-se-i2');
      }, wait: 3400 },
      { line: [10, 11], say: '<b>Rank</b>: for each search the engine orders pages by how well they answer it. Someone wants to <b>learn how</b>; Hanabi\u2019s post is only #' + POS_BEFORE + '.', run: function (a) {
        a.show('mkb2-se-serp mkb2-se-qq mkb2-se-me mkb2-se-int'); RES.forEach(function (r, k) { a.show('mkb2-se-r' + k); });
        a.flash('mkb2-se-me');
      }, wait: 3800 },
      { line: [12], say: 'Hanabi rewrites the post: it <b>answers the question</b> in the first lines, with a clear title and headings and original photos.', run: function (a) {
        a.show('mkb2-se-fx mkb2-se-x0 mkb2-se-x1 mkb2-se-x2');
      }, wait: 3800 },
      { line: [13], say: 'It also makes the page <b>fast on phones</b> and links to it from other pages. Weeks later the post sits at <b>#' + POS_AFTER + '</b>.', run: function (a) {
        a.show('mkb2-se-x3 mkb2-se-x4'); placeRes(a, AFTER); a.add('mkb2-se-me', 'glow');
      }, wait: 3800 },
      { line: [15, 16], say: 'Measure it: ' + num(IMP) + ' people saw the result. The click rate went from ' + CTR_BEFORE + '% to ' + CTR_AFTER + '%, so clicks went from ' + CLK_B + ' to <b>' + CLK_A + '</b>.', run: function (a) {
        a.show('mkb2-se-m mkb2-se-m1'); a.flash('mkb2-se-m1');
      }, wait: 3800 },
      { line: [18, 19], say: 'Be easy to find, then write the <b>best answer</b> for the person searching.', run: function (a) {
        a.show('mkb2-se-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'owned-earned-paid': {
      facts: [
        ['Owned media', 'channels you control: website, blog, email list, app, LINE official account, your social profiles'],
        ['Earned media', 'attention you did not pay for: reviews, press, word of mouth, shares, organic search results'],
        ['Paid media', 'attention you buy: search ads, social ads, display ads, sponsored posts'],
        ['Shared media', 'some teams add a fourth type for social posts; the line between types is fuzzy'],
        ['First-party data', 'what customers share with you directly, such as an email sign-up; it stays yours']
      ],
      pitfalls: [
        'Putting the whole budget into paid, so sales fall to zero the week ads pause.',
        'Building only on a platform you do not control, such as one social account, with no email list.',
        'Trying to “buy” earned media with fake reviews; it is dishonest and often against the law.',
        'Sending paid traffic to a page with no way to stay in touch (no sign-up, no follow).'
      ],
      uses: [
        'Planning a yearly budget across the three types, with a reason for each share.',
        'Turning paid visitors into owned contacts with a useful sign-up offer.',
        'Asking happy customers for reviews at the right moment, such as after a good class.'
      ],
      interview: [
        { q: 'Why not spend everything on paid ads if they work?', a: 'Paid reach stops when spending stops and gets more expensive as you scale. Owned channels keep the people you paid to reach, and earned reach adds trust that ads cannot buy.' },
        { q: 'Is a LINE official account owned or paid?', a: 'Owned: you control the account and can message the people who added it. Paying to promote the account or a message is paid media.' }
      ]
    },
    'content-marketing': {
      facts: [
        ['Content marketing', 'creating useful material so the right people find you and trust you before they buy'],
        ['Lead magnet', 'a free, useful item (guide, checklist, template) offered for an email address'],
        ['Nurture', 'a planned series of messages that helps a new contact move toward buying'],
        ['Pillar content', 'one big, deep piece on a topic that smaller pieces link to or are cut from'],
        ['Repurposing', 'turning one piece into several formats: clips, posts, an email, a slide']
      ],
      pitfalls: [
        'Writing about what the company wants to say instead of what customers ask.',
        'Publishing a lot for one month, then nothing for three.',
        'No next step: a great article with no sign-up, no link, no offer.',
        'Copying other people\u2019s articles; search engines and readers reward original, first-hand content.'
      ],
      uses: [
        'Collecting the ten most common customer questions and planning one piece for each.',
        'A free guide on the blog that grows the email list every month.',
        'A shared calendar so marketing, sales and support all know what goes out when.'
      ],
      interview: [
        { q: 'How do you decide what content to make?', a: 'Start from real questions in sales chats, support tickets, comments and search terms; pick those linked to buying; match the format to where those people look.' },
        { q: 'How do you measure content?', a: 'Not only views: track the next step each piece is meant to cause, such as sign-ups, trials and sales, and how long it keeps bringing them.' }
      ]
    },
    'seo-basics': {
      facts: [
        ['SEO', 'search engine optimisation: making pages easy to find and the best answer, to earn unpaid (organic) search visits'],
        ['Crawl · index · rank', 'find pages by links and sitemaps, store them, then order them for each search'],
        ['Search intent', 'what the searcher wants: learn (informational), go to a site (navigational), compare (commercial), buy (transactional)'],
        ['Title tag and meta description', 'often shown in the result; search engines may rewrite them'],
        ['Japan', 'Yahoo! JAPAN search has used Google\u2019s search technology since 2010, so the same basics apply to both']
      ],
      pitfalls: [
        'Stuffing the keyword into every sentence; it reads badly and does not help.',
        'Blocking a page by mistake (noindex left on after launch, robots.txt rule).',
        'Thin pages that repeat other sites instead of giving a real, original answer.',
        'Expecting results in days; changes in ranking usually take weeks.'
      ],
      uses: [
        'Checking search terms, clicks and indexing problems in a free tool such as Google Search Console.',
        'Planning blog posts around questions people really type.',
        'Fixing slow mobile pages and broken internal links.'
      ],
      interview: [
        { q: 'Explain how a search engine works in three steps.', a: 'It crawls the web by following links and sitemaps, indexes the pages it finds by topic, and for each search ranks the indexed pages by how well they meet the searcher\u2019s need.' },
        { q: 'Our page ranks but nobody clicks. What do you check?', a: 'The title and description shown in the result: do they match the intent and promise a clear answer? Also check the position: clicks fall sharply below the first few results. Official guidance: Google Search Central.' }
      ]
    }
  });
})();
