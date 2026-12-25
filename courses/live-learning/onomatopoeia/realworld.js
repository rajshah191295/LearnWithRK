/* Japanese Onomatopoeia track: Real world lessons (level 'pro'): register at work, product copy for the Japan
 * market, and localizing manga sound effects.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by a Japanese key (`at` throws if missing).
 * Every step paints its full end state; every number on stage comes from the fixed data below, with checks.
 * People, companies, products and figures are fictional examples. Every Japanese sentence is original.
 * CSS: realworld.css (+ core.css shared pieces). Every class and id starts with onm-. */
(function () {
  'use strict';
  var I = LL.item;
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('onomatopoeia ' + name + ': note line not found: ' + arguments[k]);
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
  var jp = function (j, r, e) {
    return '<span class="onm-jp">' + j + '</span>' + (r ? '<span class="onm-ro">' + r + '</span>' : '') + (e ? '<span class="onm-en">' + e + '</span>' : '');
  };
  /* fmt('text {0} more {1}', a, b): numbers go into whole translatable sentences */
  var fmt = function (t) { var args = arguments; return t.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); };
  var S = [];

  /* ======================= 10. Register at work ======================= */
  var rgCode = [
    '# 場面で選ぶ · the same idea, three settings',
    'Team chat · meeting or internal mail · client email',
    '',
    'バタバタしてて → 立て込んでいて → 立て込んでおりまして',
    'ざっくり → おおまかに → 概算で',
    'ぎりぎり → なんとか間に合う → 期限までに',
    'サクッと → 手短に → 簡潔に',
    'ばっちり → 問題ありません → 万全です',
    '',
    '# どこでも使える · fine at every level',
    'しっかり · きちんと · はっきり · ゆっくり',
    '内容をしっかり確認いたします。',
    '',
    '# 書き直す · rewrite a chat line for a client',
    '',
    '# まとめ',
    '- 相手で言葉を変える · match the word to the reader'
  ];
  var rgAt = finder(rgCode, 'register');
  /* [team chat, internal, client, gloss] */
  var RG = [
    ['バタバタしてて', '立て込んでいて', '立て込んでおりまして', '“we’re swamped”'],
    ['ざっくり', 'おおまかに', '概算で', '“roughly”'],
    ['ぎりぎり', 'なんとか間に合う', '期限までに', '“just in time”'],
    ['サクッと', '手短に', '簡潔に', '“quickly, briefly”'],
    ['ばっちり', '問題ありません', '万全です', '“all set”']
  ];
  if (RG.length !== 5) throw new Error('register: pair data');
  RG.forEach(function (r) { rgAt(r[0] + ' → ' + r[1] + ' → ' + r[2]); });
  var RG_X = [24, 238, 452], RG_W = 200, RG_Y0 = 112, RG_DY = 54;
  var RG_HEAD = [['Team chat', 'casual'], ['Meeting · internal mail', 'polite'], ['Client email', 'formal']];
  var RG_TONE = ['amber', 'blue', 'green'];
  var rgCells = [];
  RG.forEach(function (r, k) { [0, 1, 2].forEach(function (j) { rgCells.push('onm-d1-c' + k + j); }); rgCells.push('onm-d1-g' + k); });
  var rgAll = ['onm-d1-h0', 'onm-d1-h1', 'onm-d1-h2', 'onm-d1-sf', 'onm-d1-rw', 'onm-d1-moral'].concat(rgCells);
  var RG_HEADS = 'onm-d1-h0 onm-d1-h1 onm-d1-h2';
  /* rows 0..k visible; row k builds left to right */
  var rgRows = function (a, k) {
    var on = [RG_HEADS];
    for (var r = 0; r <= k; r++) {
      [0, 1, 2].forEach(function (j) { a.rm('onm-d1-c' + r + j, 'onm-dim'); if (r < k) a.add('onm-d1-c' + r + j, 'onm-dim'); });
      on.push('onm-d1-c' + r + '0', 'onm-d1-g' + r);
      if (r < k) on.push('onm-d1-c' + r + '1', 'onm-d1-c' + r + '2');
    }
    return on.join(' ');
  };
  var rgBuild = function (a, k) {
    a.later(600, function () { a.spawn('onm-d1-c' + k + '1', 'onm-d1-c' + k + '0'); });
    a.later(1300, function () { a.spawn('onm-d1-c' + k + '2', 'onm-d1-c' + k + '1'); });
  };
  var rgStep = function (k, line, say) {
    return { line: line, say: say, run: function (a) { paint(a, rgAll, rgRows(a, k)); rgBuild(a, k); }, wait: 4200 };
  };
  S.push({
    level: 'pro', id: 'onm-register', title: 'At Work: Casual Words, Formal Words', pillar: 'Business', file: 'register.md',
    tag: 'Onomatopoeia are fine in a team chat, but a client email wants <b>formal words</b>. Learn each word with its formal partner.',
    code: rgCode.join('\n'),
    html:
      RG_HEAD.map(function (h, j) { return I('onm-d1-h' + j, RG_X[j], 50, h[0] + '<small>' + h[1] + '</small>', { w: RG_W, cls: 'card onm-colh ' + RG_TONE[j] + ' hidden' }); }).join('') +
      RG.map(function (r, k) {
        return [0, 1, 2].map(function (j) {
          return I('onm-d1-c' + k + j, RG_X[j], RG_Y0 + k * RG_DY, r[j], { w: RG_W, cls: 'card onm-cell ' + RG_TONE[j] + ' hidden' });
        }).join('') + I('onm-d1-g' + k, 660, RG_Y0 + k * RG_DY + 10, r[3], { w: 120, cls: 'onm-gl hidden' });
      }).join('') +
      I('onm-d1-sf', 60, 112, '<div class="hd">fine at every level</div><div class="onm-grid4">' +
        [['しっかり', 'shikkari', '“thoroughly”'], ['きちんと', 'kichinto', '“properly”'], ['はっきり', 'hakkiri', '“clearly”'], ['ゆっくり', 'yukkuri', '“slowly, at ease”']].map(function (w) {
          return '<div class="green"><b>' + w[0] + '</b><small>' + w[1] + '</small><small>' + w[2] + '</small></div>';
        }).join('') + '</div><div class="onm-ex" style="margin-top:10px">' +
        jp('内容をしっかり確認いたします。', 'naiyō o shikkari kakunin itashimasu', '“We will check the contents thoroughly.”') + '</div>', { w: 680, cls: 'card green hidden' }) +
      I('onm-d1-rw', 40, 56, '<div class="hd">to a client · Aoba Logistics (fictional)</div>' +
        '<div class="onm-msg onm-chat">今週<mark>バタバタしてて</mark>、<mark>ざっくり</mark>の見積もりなら金曜<mark>ぎりぎり</mark>で出せます！</div>' +
        '<div class="onm-en" style="margin:4px 0 10px">“Swamped this week, but I can get you a rough quote by Friday, just about!” (team chat)</div>' +
        '<div class="onm-msg onm-mail">今週は<mark class="onm-ok">立て込んでおります</mark>が、<mark class="onm-ok">概算</mark>のお見積もりでしたら金曜日<mark class="onm-ok">までに</mark>お送りいたします。</div>' +
        '<div class="onm-en" style="margin-top:4px">“We are very busy this week, but we can send a rough estimate by Friday.” (client email)</div>', { w: 720, cls: 'card gray hidden' }) +
      moral('onm-d1-moral', 'Match the word to the reader: casual in chat, formal for clients'),
    steps: [
      { line: rgAt('場面で選ぶ', '→ 立て込んで'), say: 'The same idea sounds different in a <b>team chat</b>, an <b>internal</b> meeting and a <b>client email</b>.', run: function (a) {
        paint(a, rgAll, RG_HEADS);
      }, wait: 3600 },
      rgStep(0, rgAt('バタバタしてて'), '<b>バタバタ</b> means hectic. To a client, say <b>立て込んでおりまして</b>, “we are very busy”.'),
      rgStep(1, rgAt('ざっくり'), '<b>ざっくり</b> is “rough, ballpark”. In formal writing, use <b>概算</b> (gaisan), a rough estimate.'),
      rgStep(2, rgAt('ぎりぎり →'), '<b>ぎりぎり</b> sounds risky to a client. Say what you will do: <b>期限までに</b>, “by the deadline”.'),
      rgStep(3, rgAt('サクッと'), '<b>サクッと</b> is casual “quick and easy”. In a meeting, <b>手短に</b>; in writing, <b>簡潔に</b>.'),
      rgStep(4, rgAt('ばっちり'), '<b>ばっちり</b> is “all set!”. For a client, <b>問題ありません</b> or <b>万全です</b>.'),
      { line: rgAt('どこでも使える', 'しっかり ·', '内容をしっかり'), say: 'Not all are casual: <b>しっかり, きちんと, はっきり, ゆっくり</b> are standard even in formal Japanese.', run: function (a) {
        paint(a, rgAll, 'onm-d1-sf');
      }, wait: 4200 },
      { line: rgAt('書き直す'), say: 'Now rewrite a chat line for a client. Swap each <b>casual</b> word for its <b>formal</b> partner, and keep the promise clear.', run: function (a) {
        paint(a, rgAll, 'onm-d1-rw');
      }, wait: 4800 },
      { line: rgAt('まとめ', '相手で'), say: 'Keep using onomatopoeia with your team. For clients, reach for the <b>formal partner</b>.', run: function (a) {
        paint(a, rgAll, rgRows(a, 4) + ' onm-d1-c41 onm-d1-c42 onm-d1-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 11. Product copy ======================= */
  var cpCode = [
    '# 商品コピー · Kumo Bakery (fictional)',
    'New 米粉パン (rice-flour bread), 12 stores',
    '課題 · task: one line for the shelf card (POP)',
    '',
    '# 声を数える · count the customers’ words',
    '200 tester comments, tagged by texture word',
    'もちもち 64 · ふわふわ 52 · しっとり 38 · サクサク 26 · other 20',
    '',
    '# 案 · three drafts',
    'A 国産米粉のパン (no texture word)',
    'B もちもち食感の米粉パン',
    'C 外はサクッ、中はもちもち',
    '',
    '# テスト · 6 stores each, 2 weeks',
    'A 90 · B 123 units per store per week',
    'Lift (123 − 90) ÷ 90 = +36.7%',
    '- 再テスト · one test is a signal, not proof: swap stores, repeat',
    '',
    '# 正直に · keep it true',
    '- The word must match the bread',
    '- Misleading claims: 景品表示法 (check the official source)',
    '- Visitors: もちもち → “mochi-mochi (soft and springy)”',
    '',
    '# まとめ',
    '- お客様の言葉を借りる · borrow their words, test, stay honest'
  ];
  var cpAt = finder(cpCode, 'copy');
  /* tester comments by texture word (fictional) */
  var CP_W = [['もちもち', 64, 'purple'], ['ふわふわ', 52, 'blue'], ['しっとり', 38, 'green'], ['サクサク', 26, 'amber'], ['other', 20, 'gray']];
  var CP_TOTAL = CP_W.reduce(function (s, w) { return s + w[1]; }, 0);
  if (CP_TOTAL !== 200) throw new Error('copy: comments must total 200');
  CP_W.slice(0, 4).forEach(function (w) { if (cpCode[cpAt('もちもち 64')].indexOf(w[0] + ' ' + w[1]) < 0) throw new Error('copy: notes and data disagree'); });
  var CP_PCT = CP_W.map(function (w) { return Math.round(w[1] / CP_TOTAL * 100); });
  if (CP_PCT.join() !== '32,26,19,13,10') throw new Error('copy: percent drifted');
  /* A/B test: units per store per week (fictional) */
  var CP_A = 90, CP_B = 123, CP_STORES = 6, CP_WEEKS = 2;
  var CP_LIFT = Math.round((CP_B - CP_A) / CP_A * 1000) / 10;
  if (CP_LIFT !== 36.7) throw new Error('copy: lift drifted');
  if (CP_STORES * 2 !== 12) throw new Error('copy: the two groups must cover the 12 stores');
  var CP_A_TOTAL = CP_A * CP_STORES * CP_WEEKS, CP_B_TOTAL = CP_B * CP_STORES * CP_WEEKS;
  if (CP_A_TOTAL !== 1080 || CP_B_TOTAL !== 1476) throw new Error('copy: totals drifted');
  var CP_QUOTES = ['<mark>もちもち</mark>してて、かむほど甘い。', '耳まで<mark>ふわふわ</mark>で驚いた。', '次の日も<mark>しっとり</mark>していた。'];
  var cpAll = ['onm-d2-br', 'onm-d2-qt', 'onm-d2-bars', 'onm-d2-in', 'onm-d2-dr', 'onm-d2-ab', 'onm-d2-cv', 'onm-d2-hn', 'onm-d2-moral'];
  var cpBars = function (a, fill, hi) {
    CP_W.forEach(function (w, k) {
      a.css('onm-d2-b' + k, '--v', '0%');
      a.text('onm-d2-n' + k, fill ? w[1] + ' · ' + CP_PCT[k] + '%' : '');
      a.rm('onm-d2-r' + k, 'onm-on');
      if (hi === k) a.add('onm-d2-r' + k, 'onm-on');
    });
    if (fill) a.later(300, function () { CP_W.forEach(function (w, k) { a.css('onm-d2-b' + k, '--v', (w[1] / CP_W[0][1] * 100) + '%'); }); });
  };
  var cpAB = function (a) {
    a.css('onm-d2-ia', '--h', '0px'); a.css('onm-d2-ib', '--h', '0px');
    a.later(300, function () { a.css('onm-d2-ia', '--h', Math.round(CP_A / CP_B * 100) + 'px'); a.css('onm-d2-ib', '--h', '100px'); });
  };
  S.push({
    level: 'pro', id: 'onm-copy', title: 'Selling Texture: Copy for the Japan Market', pillar: 'Marketing', file: 'copy.md',
    tag: 'A fictional bakery picks the line for a new bread: <b>count</b> the customers’ own words, <b>test</b> the copy, and keep it <b>true</b>.',
    code: cpCode.join('\n'),
    html:
      I('onm-d2-br', 40, 56, '<div class="hd">brief · Kumo Bakery (fictional)</div>' + jp('新しい米粉パン', 'atarashii komeko pan', '“a new rice-flour bread, launching in 12 stores”') +
        '<div class="onm-sub" style="margin-top:6px">Task: write one line for the shelf card (POP) next to the bread.</div>', { w: 720, cls: 'card amber hidden' }) +
      I('onm-d2-qt', 40, 166, fmt('<div class="hd">tester comments ({0} of {1})</div>', CP_QUOTES.length, CP_TOTAL) + CP_QUOTES.map(function (q) { return '<div class="onm-msg onm-chat" style="margin-top:6px;font-size:14px">' + q + '</div>'; }).join(''), { w: 320, cls: 'card gray hidden' }) +
      I('onm-d2-bars', 380, 166, fmt('<div class="hd">texture words in {0} comments</div>', CP_TOTAL) + '<div class="onm-bars">' + CP_W.map(function (w, k) {
        return '<b id="onm-d2-r' + k + '">' + w[0] + '</b><div class="onm-bar ' + w[2] + '"><i id="onm-d2-b' + k + '"></i></div><span id="onm-d2-n' + k + '"></span>';
      }).join('') + '</div>', { w: 380, cls: 'card gray hidden' }) +
      I('onm-d2-in', 40, 56, '<div class="hd">insight</div>' + jp('もちもち', 'mochi-mochi', fmt('“customers already use this word: {0}% of comments”', CP_PCT[0])) +
        fmt('<div class="onm-sub" style="margin-top:4px">サクサク ({0}%) is about the crust: good for contrast, not as the main word.</div>', CP_PCT[3]), { w: 720, cls: 'card purple hidden' }) +
      I('onm-d2-dr', 40, 166, '<div class="hd">three drafts</div>' +
        '<div class="onm-msg onm-chat" style="margin-top:6px"><b>A</b> 国産米粉のパン <span class="onm-sub">· no texture word</span></div>' +
        '<div class="onm-msg onm-mail" style="margin-top:6px"><b>B</b> もちもち食感の米粉パン</div>' +
        '<div class="onm-msg onm-chat" style="margin-top:6px"><b>C</b> 外はサクッ、中はもちもち</div>', { w: 320, cls: 'card gray hidden' }) +
      I('onm-d2-ab', 380, 166, '<div class="hd">loaves per store per week</div><div class="onm-ab">' +
        '<div class="gray"><i id="onm-d2-ia"></i><b>A · ' + CP_A + '</b><small>no texture word</small></div>' +
        '<div class="purple"><i id="onm-d2-ib"></i><b>B · ' + CP_B + '</b><small>もちもち食感</small></div></div>' +
        fmt('<div class="onm-sub" style="text-align:center;margin-top:4px">{0} stores each · {1} weeks · lift: ({2} − {3}) ÷ {3} = <b>+{4}%</b></div>', CP_STORES, CP_WEEKS, CP_B, CP_A, CP_LIFT), { w: 380, cls: 'card purple hidden' }) +
      I('onm-d2-cv', 40, 166, '<div class="hd">before you roll it out</div>' +
        '<div class="onm-sub">• Different stores, different customers: swap the copy between the groups and test again.</div>' +
        '<div class="onm-sub">• Check shelf position, weather and holidays in those weeks.</div>' +
        fmt('<div class="onm-sub">• {0} vs {1} loaves in total: a signal, not proof.</div>', CP_A_TOTAL, CP_B_TOTAL), { w: 320, cls: 'card amber hidden' }) +
      I('onm-d2-hn', 40, 56, '<div class="hd">keep it true</div>' +
        '<div class="onm-sub">• Only say もちもち if testers really find it springy.</div>' +
        '<div class="onm-sub">• Japan regulates misleading product claims under 景品表示法 (the Act against Unjustifiable Premiums and Misleading Representations). This is not legal advice: check the official source (消費者庁, the Consumer Affairs Agency).</div>' +
        '<div class="onm-sub" style="margin-top:6px">• For visitors, add a short English gloss:</div>' +
        jp('もちもち食感', 'mochi-mochi shokkan', '“mochi-mochi: soft and springy”'), { w: 720, cls: 'card green hidden' }) +
      moral('onm-d2-moral', 'Borrow the customers’ words, test them, keep them true'),
    steps: [
      { line: cpAt('商品コピー', '米粉パン', '課題'), say: 'A fictional bakery, <b>Kumo Bakery</b>, launches a rice-flour bread. It needs one line for the shelf card.', run: function (a) {
        paint(a, cpAll, 'onm-d2-br');
      }, wait: 3800 },
      { line: cpAt('声を数える', '200'), say: fmt('Start with the customers: <b>{0}</b> tester comments, each tagged by the texture word it uses.', CP_TOTAL), run: function (a) {
        cpBars(a, false, -1);
        paint(a, cpAll, 'onm-d2-br onm-d2-qt onm-d2-bars');
      }, wait: 3800 },
      { line: cpAt('もちもち 64'), say: fmt('Count them: もちもち <b>{0}</b>, ふわふわ {1}, しっとり {2}, サクサク {3}. One word leads.', CP_W[0][1], CP_W[1][1], CP_W[2][1], CP_W[3][1]), run: function (a) {
        cpBars(a, true, -1);
        paint(a, cpAll, 'onm-d2-br onm-d2-qt onm-d2-bars');
      }, wait: 4200 },
      { line: cpAt('もちもち 64'), say: fmt('<b>もちもち</b> is in {0}% of comments. Use the word customers <b>already use</b>; it rings true to the next buyer.', CP_PCT[0]), run: function (a) {
        cpBars(a, true, 0);
        paint(a, cpAll, 'onm-d2-in onm-d2-qt onm-d2-bars');
      }, wait: 4200 },
      { line: cpAt('案', 'A 国産', 'B もちもち', 'C 外は'), say: 'Write three drafts: <b>A</b> with no texture word, <b>B</b> with もちもち食感, <b>C</b> with a crisp-and-chewy contrast.', run: function (a) {
        cpBars(a, true, 0);
        paint(a, cpAll, 'onm-d2-in onm-d2-dr onm-d2-bars');
      }, wait: 4200 },
      { line: cpAt('テスト', 'A 90', '÷'), say: fmt('Test A against B in {0} stores each for {1} weeks: {2} vs {3} loaves per store per week, a lift of <b>+{4}%</b>.', CP_STORES, CP_WEEKS, CP_A, CP_B, CP_LIFT), run: function (a) {
        cpAB(a);
        paint(a, cpAll, 'onm-d2-br onm-d2-dr onm-d2-ab');
      }, wait: 4600 },
      { line: cpAt('再テスト'), say: 'One test is a <b>signal, not proof</b>. Swap the stores, repeat, and check shelf position and weather.', run: function (a) {
        cpAB(a);
        paint(a, cpAll, 'onm-d2-br onm-d2-cv onm-d2-ab');
      }, wait: 4200 },
      { line: cpAt('正直に', '景品表示法', 'もちもち →'), say: 'Keep the copy <b>true</b>: the bread must really be springy. Misleading claims are regulated, so check the official source.', run: function (a) {
        paint(a, cpAll, 'onm-d2-hn');
      }, wait: 4800 },
      { line: cpAt('まとめ', 'お客様の言葉'), say: 'Good copy borrows the <b>customers’ own words</b>, is <b>tested</b>, and stays <b>honest</b>.', run: function (a) {
        cpAB(a);
        paint(a, cpAll, 'onm-d2-in onm-d2-dr onm-d2-ab onm-d2-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 12. Manga sound effects ======================= */
  var mgCode = [
    '# 描き文字 · sound effects drawn into the art',
    'Comic: 夜のパン屋 “The Night Bakery” (fictional)',
    '',
    'ガラッ · a sliding door, opened fast (a sound)',
    'シーン · silence: a “sound” for no sound',
    'ドキッ · a sudden jolt of the heart',
    'キラキラ · a sparkle effect, no sound at all',
    '',
    '# 選択肢 · options for an English edition',
    'A 残す · keep the art, add a small gloss',
    'B 描き直す · redraw it in English',
    'C そのまま · leave background effects as they are',
    '',
    '# 計画 · 120 pages, 540 effects',
    'Redraw 108 × 30 min = 54 h',
    'Gloss 378 × 3 min = 18.9 h',
    'Leave 54 × 0 = 0 h · total 72.9 h',
    '',
    '# 用語集 · keep an SFX glossary',
    'シーン → (silence) every chapter, the same way',
    '',
    '# まとめ',
    '- 物語の音は描き直し、背景は残す · redraw story sounds, keep the rest'
  ];
  var mgAt = finder(mgCode, 'manga');
  var MG_PAGES = 120;
  /* plan: [how, count, minutes each, note key] */
  var MG_PLAN = [['Redraw', 108, 30], ['Gloss', 378, 3], ['Leave', 54, 0]];
  var MG_SFX = MG_PLAN.reduce(function (s, p) { return s + p[1]; }, 0);
  var MG_H = MG_PLAN.map(function (p) { return Math.round(p[1] * p[2] / 60 * 10) / 10; });
  var MG_TOT = Math.round(MG_H.reduce(function (s, h) { return s + h; }, 0) * 10) / 10;
  if (MG_SFX !== 540 || MG_H.join() !== '54,18.9,0' || MG_TOT !== 72.9) throw new Error('manga: plan numbers drifted');
  if (Math.round(MG_PLAN[0][1] / MG_SFX * 100) !== 20 || Math.round(MG_PLAN[1][1] / MG_SFX * 100) !== 70) throw new Error('manga: plan mix drifted');
  mgAt('108 × 30', '378 × 3', '54 × 0');
  /* sound effects on the panel: [id, text, x, y, class, gloss, english redraw, gloss x, gloss y] */
  var MG = [
    ['g', 'ガラッ', 60, 70, 'onm-tilt', 'SHK! (door)', 'SHK!', 60, 116],
    ['s', 'シーン', 120, 12, 'onm-soft', '(silence)', '…', 210, 18],
    ['d', 'ドキッ', 210, 70, 'onm-tilt2', 'BA-DUMP', 'BA-DUMP', 220, 112],
    ['k', 'キラキラ', 168, 262, 'onm-spark', 'sparkle', '✦ ✦', 168, 290]
  ];
  MG.forEach(function (m) { mgAt(m[1] + ' · '); });
  var mgIds = function (p) { return MG.map(function (m) { return 'onm-d3-' + p + m[0]; }); };
  var mgAll = ['onm-d3-pn', 'onm-d3-sd', 'onm-d3-pl', 'onm-d3-moral'].concat(mgIds('x'), mgIds('t'), mgIds('e'));
  var PANEL = [40, 56, 360, 330];
  var PANEL_SVG = '<svg width="352" height="322" viewBox="0 0 352 322" aria-hidden="true">' +
    '<rect class="onm-ink" x="30" y="60" width="130" height="230"/>' +
    '<g class="onm-door"><rect class="onm-ink" x="34" y="64" width="122" height="222" style="fill:color-mix(in srgb, var(--amber) 18%, var(--card))"/><path class="onm-ink" d="M140 170v20"/></g>' +
    '<circle class="onm-ink" cx="292" cy="160" r="26"/><path class="onm-ink" d="M282 158h4M298 158h4M285 172q7 5 14 0"/>' +
    '<path class="onm-ink" d="M292 186v70M292 206l-28 26M292 206l28 22M292 256l-20 50M292 256l20 50"/></svg>';
  /* which effects are shown, and in which form: 'jp' (original), 'gloss' (original + gloss), 'en' (redrawn) */
  var mgShow = function (a, n, mode, open) {
    var on = ['onm-d3-pn'];
    if (open) a.add('onm-d3-pn', 'onm-open'); else a.rm('onm-d3-pn', 'onm-open');
    MG.forEach(function (m, k) {
      if (k >= n) return;
      if (mode === 'en' && k !== 3) on.push('onm-d3-e' + m[0]);
      else on.push('onm-d3-x' + m[0]);
      if (mode === 'gloss' && k !== 3) on.push('onm-d3-t' + m[0]);
    });
    return on.join(' ');
  };
  var mgSide = function (a, html, t) { a.text('onm-d3-sd', html); a.rm('onm-d3-sd', 'gray blue green red amber purple'); a.add('onm-d3-sd', t || 'gray'); };
  S.push({
    level: 'pro', id: 'onm-manga', title: 'Manga Sound Effects and Localization', pillar: 'Localization', file: 'manga.md',
    tag: 'Manga draw sound effects <b>into the art</b>. An English edition must choose: gloss them, redraw them, or leave them.',
    code: mgCode.join('\n'),
    html:
      I('onm-d3-pn', PANEL[0], PANEL[1], PANEL_SVG, { w: PANEL[2], h: PANEL[3], cls: 'onm-panel hidden' }) +
      MG.map(function (m) {
        return I('onm-d3-x' + m[0], PANEL[0] + m[2], PANEL[1] + m[3], m[1], { cls: 'onm-sfx ' + m[4] + ' hidden' }) +
          I('onm-d3-t' + m[0], PANEL[0] + m[7], PANEL[1] + m[8], m[5], { cls: 'onm-gloss hidden' }) +
          I('onm-d3-e' + m[0], PANEL[0] + m[2], PANEL[1] + m[3], m[6], { cls: 'onm-en-sfx hidden' });
      }).join('') +
      I('onm-d3-sd', 420, 56, '', { w: 340, cls: 'card gray onm-ex hidden' }) +
      I('onm-d3-pl', 420, 56, fmt('<div class="hd">plan · {0} pages, {1} effects</div>', MG_PAGES, MG_SFX) + '<div class="onm-plan">' +
        '<span class="onm-h" style="text-align:left">how</span><span class="onm-h">count</span><span class="onm-h">min each</span><span class="onm-h">hours</span>' +
        MG_PLAN.map(function (p, k) { return '<b>' + p[0] + '</b><span>' + p[1] + '</span><span>' + p[2] + '</span><span>' + MG_H[k] + '</span>'; }).join('') +
        '<b class="onm-tot">Total</b><span class="onm-tot">' + MG_SFX + '</span><span class="onm-tot"></span><span class="onm-tot">' + MG_TOT + '</span></div>' +
        '<div class="onm-sub" style="margin-top:8px">Redraw the effects that carry the story (about 20%), gloss most (about 70%), leave pure background (about 10%).</div>', { w: 340, cls: 'card purple hidden' }) +
      moral('onm-d3-moral', 'Redraw the sounds that tell the story; gloss or keep the rest'),
    steps: [
      { line: mgAt('描き文字', '夜のパン屋'), say: 'In manga, sound effects are <b>描き文字</b> (kakimoji): lettering drawn into the art. Here is a panel from a fictional comic.', run: function (a) {
        mgSide(a, jp('描き文字', 'kakimoji', '“lettering drawn into the art”') + '<div class="onm-sub" style="margin-top:6px">Comic: 夜のパン屋, “The Night Bakery” (fictional).</div>', 'gray');
        paint(a, mgAll, mgShow(a, 0, 'jp', false) + ' onm-d3-sd');
      }, wait: 3800 },
      { line: mgAt('ガラッ · '), say: '<b>ガラッ</b>: a sliding door thrown open. A real sound, so it is a 擬音語.', run: function (a) {
        mgSide(a, jp('ガラッ', 'gara', '“a sliding door, opened fast”'), 'blue');
        paint(a, mgAll, mgShow(a, 1, 'jp', true) + ' onm-d3-sd');
      }, wait: 3800 },
      { line: mgAt('シーン · '), say: '<b>シーン</b> draws <b>silence</b>: the room goes quiet. A “sound” for no sound, a manga classic.', run: function (a) {
        mgSide(a, jp('シーン', 'shīn', '“dead silence”'), 'green');
        paint(a, mgAll, mgShow(a, 2, 'jp', true) + ' onm-d3-sd');
      }, wait: 3800 },
      { line: mgAt('ドキッ · ', 'キラキラ · '), say: '<b>ドキッ</b> is a jolt of the heart; <b>キラキラ</b> is a sparkle effect with no sound at all.', run: function (a) {
        mgSide(a, jp('ドキッ', 'doki', '“a sudden jolt of the heart”') + '<br>' + jp('キラキラ', 'kira-kira', '“sparkles in the air”'), 'purple');
        paint(a, mgAll, mgShow(a, 4, 'jp', true) + ' onm-d3-sd');
      }, wait: 4000 },
      { line: mgAt('選択肢', 'A 残す'), say: 'Option <b>A</b>: keep the art and add a <b>small gloss</b>. Cheap and faithful, but busier on the page.', run: function (a) {
        mgSide(a, '<div class="hd">option A · gloss</div><div class="onm-sub">+ keeps the original art<br>+ about 3 minutes per effect<br>− more small text on the page</div>', 'purple');
        paint(a, mgAll, mgShow(a, 4, 'gloss', true) + ' onm-d3-sd');
      }, wait: 4200 },
      { line: mgAt('B 描き直す'), say: 'Option <b>B</b>: <b>redraw</b> the effect in English. It reads smoothly but costs about 30 minutes each.', run: function (a) {
        mgSide(a, '<div class="hd">option B · redraw</div><div class="onm-sub">+ reads naturally in English<br>− about 30 minutes per effect<br>− touches the artist’s work: needs approval</div>', 'red');
        paint(a, mgAll, mgShow(a, 4, 'en', true) + ' onm-d3-sd');
      }, wait: 4200 },
      { line: mgAt('計画', '108 ×', '378 ×', '54 ×'), say: fmt('Mix them: redraw <b>{0}</b>, gloss <b>{1}</b>, leave {2}. {3} effects cost about <b>{4} hours</b>.', MG_PLAN[0][1], MG_PLAN[1][1], MG_PLAN[2][1], MG_SFX, MG_TOT), run: function (a) {
        paint(a, mgAll, mgShow(a, 4, 'gloss', true) + ' onm-d3-pl');
      }, wait: 4600 },
      { line: mgAt('用語集', 'シーン →'), say: 'Keep an <b>SFX glossary</b> so シーン becomes the same English every chapter, whoever translates it.', run: function (a) {
        mgSide(a, '<div class="hd">SFX glossary</div>' + MG.map(function (m) { return '<div class="onm-sub"><b>' + m[1] + '</b> → ' + m[5] + '</div>'; }).join(''), 'amber');
        paint(a, mgAll, mgShow(a, 4, 'gloss', true) + ' onm-d3-sd');
      }, wait: 4000 },
      { line: mgAt('まとめ', '物語の音'), say: 'The rule: <b>redraw</b> the sounds that tell the story, <b>gloss</b> the rest, and keep it consistent.', run: function (a) {
        paint(a, mgAll, mgShow(a, 4, 'gloss', true) + ' onm-d3-pl onm-d3-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'onm-register': {
      facts: [
        ['立て込んでおります', 'formal “we are very busy”; バタバタしておりまして is common too, but softer and more casual'],
        ['概算 gaisan', 'a rough estimate: 概算のお見積もり'],
        ['簡潔に kanketsu ni', 'briefly, concisely, for written Japanese'],
        ['万全 banzen', 'fully prepared, nothing missing: 準備は万全です'],
        ['しっかり · きちんと', 'mimetic words that are standard in formal Japanese']
      ],
      pitfalls: [
        'Writing ばっちりです to a client: friendly, but too casual for most first contacts.',
        'Saying ぎりぎり間に合います: it sounds like a risk. Say 期限までにお送りします.',
        'Thinking every mimetic word is casual and avoiding しっかり or はっきり too.'
      ],
      uses: [
        'Turning a chat message into a client email.',
        'Reading internal Slack or Teams chat full of バタバタ and サクッと.',
        'Giving a quote: 概算で、約50万円です (an example figure).'
      ],
      interview: [
        { q: 'How would you write “we are swamped this week” to a client?', a: '今週は立て込んでおりまして、… (then the plan: 金曜日までにご連絡いたします).' },
        { q: 'Name a mimetic word that is fine in a formal email.', a: 'しっかり: 内容をしっかり確認いたします。 Also きちんと and はっきり.' }
      ]
    },
    'onm-copy': {
      facts: [
        ['POP', 'a shelf card or sign next to a product in a Japanese shop'],
        ['食感 shokkan', 'texture; もちもち食感 and サクサク食感 are common on labels'],
        ['リフト lift', '(new − old) ÷ old, as a percent: (123 − 90) ÷ 90 = 36.7%'],
        ['景品表示法', 'the Japanese law against misleading product claims; check the official source (消費者庁)'],
        ['米粉 komeko', 'rice flour']
      ],
      pitfalls: [
        'Choosing the word the team likes instead of the word customers use.',
        'Trusting one short test in different stores as proof.',
        'Promising a texture the product does not have.'
      ],
      uses: [
        'Writing menus, labels and online shop titles in Japan.',
        'Planning a simple A/B test before a chain-wide change.',
        'Adding English glosses for visitors.'
      ],
      interview: [
        { q: 'Store group A sold 90 per store per week, B sold 123. What is the lift?', a: '(123 − 90) ÷ 90 = 0.367, so about +36.7%.' },
        { q: 'Why not roll out copy B at once?', a: 'Different stores have different customers and shelves. Swap the groups and repeat before deciding.' }
      ]
    },
    'onm-manga': {
      facts: [
        ['描き文字 kakimoji', 'lettering drawn into the art, such as sound effects'],
        ['効果音 kōkaon', 'sound effects in general'],
        ['シーン', 'the manga sign for silence'],
        ['ドキッ', 'a sudden jolt of the heart (surprise, a crush)'],
        ['SFX glossary', 'a list of each effect and its fixed English choice']
      ],
      pitfalls: [
        'Redrawing every effect: it costs a lot and can hurt the art.',
        'Translating シーン as a sound like “HUSH” in one chapter and “…” in the next.',
        'Changing the art without the rights holder’s approval.'
      ],
      uses: [
        'Planning the budget for a manga or webtoon localization.',
        'Writing a style guide for a translation team.',
        'Subtitling anime and games, where the same choices come up.'
      ],
      interview: [
        { q: 'Redraw 108 effects at 30 minutes and gloss 378 at 3 minutes. How many hours?', a: '108 × 30 = 3,240 min = 54 h; 378 × 3 = 1,134 min = 18.9 h; total 72.9 h.' },
        { q: 'Which effects should you redraw first?', a: 'The ones that carry the story: a door slammed at a key moment, a loud crash. Background effects can stay or get a small gloss.' }
      ]
    }
  });
})();
