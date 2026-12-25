/* Figma for Developers track: Real-world lessons (level 'pro'): a handoff review before the sprint, building a
 * Japanese UI from an English design, and a design-token drift incident. Stage is 800 x 450 px; NOTES panel.
 * Notes rows are [key, text]; steps find their lines by key, so translations never drift.
 * Every step paints its full end state (`when` + view(a, k)), so a jump looks exactly like playback.
 * Classes and ids: fgd4-* (realworld.css); shared fgd-* pieces live in core.css.
 * People, companies and figures (Hoshizora Pay, Kumo Travel, Sakura Mart) are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var cls = function (a, ids, c, on) { if (on) a.add(ids, c); else a.rm(ids, c); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        return [].map.call(arguments, function (k) {
          var i = keys.indexOf(k);
          if (i < 0) throw new Error(name + ': no note line ' + k);
          return i;
        });
      }
    };
  };
  var S = [];
  var lesson = function (o) {
    var ids = Object.keys(o.when);
    S.push({
      level: 'pro', id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag, code: o.n.code, html: o.html,
      steps: o.steps.map(function (st, k) {
        return {
          line: st.line, say: st.say, wait: st.wait || 3600,
          run: function (a) {
            ids.forEach(function (id) {
              var r = o.when[id];
              if (k >= r[0] && (r[1] === undefined || k <= r[1])) a.show(id); else a.hide(id);
            });
            if (o.view) o.view(a, k);
            if (st.fx) st.fx(a);
          }
        };
      })
    });
  };
  var lines = function (pre, rows) {
    return rows.map(function (t, k) { return '<div class="fgd-ln" id="' + pre + k + '">' + t + '</div>'; }).join('');
  };

  /* ======================= 1. Handoff Review Before the Sprint ======================= */
  var hoN = notes('fd-handoff', [
    ['h1', '# Handoff Review Before the Sprint'],
    ['p1', 'Hoshizora Pay, Tokyo: checkout screen'],
    ['p2', 'Planning is tomorrow; review the file first'],
    ['s1', ''],
    ['h2', '# Walk the screen'],
    ['p3', '- States: loading, error, empty, disabled'],
    ['p4', '- Content: long text, zero items, big numbers'],
    ['p5', '- System: variables, components, detached parts'],
    ['s2', ''],
    ['h3', '# Sort what you find'],
    ['p6', '- Ask the designer: it changes the design'],
    ['p7', '- Decide in code: the system already answers it'],
    ['s3', ''],
    ['h4', '# Close the loop'],
    ['p8', '- One batch of comments, pinned to layers'],
    ['p9', '- Keep a 確認事項 (open questions) list'],
    ['p10', '- Estimate after the answers, not before'],
    ['s4', ''],
    ['h5', '# Takeaway'],
    ['p11', '- Missing states are hidden work']
  ]);
  /* [issue, kind, who decides, pin x, pin y, step it is found] */
  var ISSUES = [
    ['No loading state on Pay', 'state', 'ask', 196, 330, 1],
    ['No error state: card declined', 'state', 'ask', 40, 330, 1],
    ['Long shop name overflows', 'content', 'ask', 220, 76, 2],
    ['Empty cart not designed', 'content', 'ask', 220, 120, 2],
    ['3 hex colours, no variables', 'system', 'code', 150, 60, 3],
    ['Pay button is detached', 'system', 'code', 40, 360, 4]
  ];
  var KIND = { state: 'States', content: 'Content', system: 'System' };
  var count = function (f, v) { return ISSUES.filter(function (x) { return x[f] === v; }).length; };
  var ASK = count(2, 'ask'), CODE = count(2, 'code'), PTS0 = 3, PTS1 = 5;
  if (ISSUES.length !== 6 || ASK !== 4 || CODE !== 2 || count(1, 'state') !== 2) throw new Error('fd-handoff: data drifted');
  lesson({
    id: 'fd-handoff', title: 'Handoff Review Before the Sprint', pillar: 'Review', file: 'handoff-review.md',
    tag: 'Before you estimate, walk the file for <b>states, content and system</b> gaps, then send one batch of questions.',
    n: hoN,
    html:
      I('fgd4-ho-mk', 30, 52, '<span class="fgd-flabel">Checkout · Ready for dev</span><div class="fgd4-mock"><div class="fgd4-h">Order summary</div>' +
        '<div class="fgd4-li"><span>Hanabi Coffee</span><span>¥1,200</span></div><div class="fgd4-li"><span>Drip bag set</span><span>¥2,400</span></div>' +
        '<div class="fgd4-li"><span>Shipping</span><span>¥500</span></div><div class="fgd4-tot"><span>Total</span><span>¥4,100</span></div>' +
        '<div class="fgd4-pay" id="fgd4-ho-pay">Pay ¥4,100</div></div>', { w: 220, h: 320, cls: 'fgd-art hidden' }) +
      ISSUES.map(function (x, i) { return I('fgd4-ho-p' + i, x[3], x[4], String(i + 1), { cls: 'fgd4-pin hidden' }); }).join('') +
      I('fgd4-ho-log', 272, 40, '<div class="hd">Review log · Kenji</div>' +
        ISSUES.map(function (x, i) { return '<div class="fgd-row" id="fgd4-ho-r' + i + '"><i>' + (i + 1) + '</i><span id="fgd4-ho-t' + i + '">' + x[0] + '</span><em>' + KIND[x[1]] + '</em></div>'; }).join(''),
        { w: 300, cls: 'card gray fgd4-log hidden' }) +
      I('fgd4-ho-b0', 594, 40, '<div class="hd">Ask Mei</div><div class="fgd4-n">' + ASK + '</div><div class="fgd-note">changes the design</div>', { w: 186, cls: 'card amber fgd4-bin hidden' }) +
      I('fgd4-ho-b1', 594, 180, '<div class="hd">Decide in code</div><div class="fgd4-n">' + CODE + '</div><div class="fgd-note">tokens and the Button exist</div>', { w: 186, cls: 'card green fgd4-bin hidden' }) +
      I('fgd4-ho-est', 272, 300, '<div class="fgd-note">Estimate: <b id="fgd4-ho-pts"></b></div>', { w: 300, cls: 'card purple hidden' }) +
      moral('fgd4-ho-moral', 'Missing states are hidden work: find them before planning'),
    when: {
      'fgd4-ho-mk': [0], 'fgd4-ho-log': [1], 'fgd4-ho-p0': [1, 8], 'fgd4-ho-p1': [1, 8], 'fgd4-ho-p2': [2, 8], 'fgd4-ho-p3': [2, 8],
      'fgd4-ho-p4': [3, 8], 'fgd4-ho-p5': [4, 8], 'fgd4-ho-b0': [6], 'fgd4-ho-b1': [6], 'fgd4-ho-est': [8], 'fgd4-ho-moral': [9]
    },
    view: function (a, k) {
      ISSUES.forEach(function (x, i) {
        var id = 'fgd4-ho-r' + i;
        cls(a, id, 'fgd-off', k < x[5]);
        tone(a, id, k >= 6 ? (x[2] === 'ask' ? 'amber' : 'green') : k === 5 ? { state: 'blue', content: 'purple', system: 'red' }[x[1]] : null);
        a.text('fgd4-ho-t' + i, (k >= 7 && x[2] === 'ask' ? '✓ ' : '') + x[0]);
        tone(a, 'fgd4-ho-p' + i, k >= 6 ? (x[2] === 'ask' ? 'amber' : 'green') : 'red');
      });
      cls(a, 'fgd4-ho-mk', 'fgd-sel', k === 0);
      cls(a, 'fgd4-ho-b0', 'fgd-sel', k === 7);
      a.text('fgd4-ho-pts', PTS0 + ' → ' + PTS1 + ' points, with states and errors counted');
    },
    steps: [
      { line: hoN.at('h1', 'p1', 'p2'), say: 'Hoshizora Pay, a fictional Tokyo fintech. Sprint planning is tomorrow at 10:00, and the checkout screen is marked <b>ready for dev</b>. Kenji reviews it first.', wait: 4000 },
      { line: hoN.at('h2', 'p3'), say: 'He walks the <b>states</b> first. What does Pay look like while it loads? What if the card is declined? Neither is drawn.', fx: function (a) { a.flash('fgd4-ho-p0 fgd4-ho-p1'); } },
      { line: hoN.at('p4'), say: 'Then <b>content</b>: a 40-character shop name breaks the row, and nobody drew the empty cart.', fx: function (a) { a.flash('fgd4-ho-p2 fgd4-ho-p3'); } },
      { line: hoN.at('p5'), say: 'Then the <b>system</b>: three colours are raw hex codes, not variables. They look right, but they will not follow dark mode.', fx: function (a) { a.flash('fgd4-ho-p4'); } },
      { line: hoN.at('p5'), say: 'The Pay button is a <b>detached</b> instance: a plain frame with slightly different padding from the real Button.', fx: function (a) { a.flash('fgd4-ho-p5'); } },
      { line: hoN.at('h2'), say: 'The log has <b>' + ISSUES.length + '</b> items: ' + count(1, 'state') + ' states, ' + count(1, 'content') + ' content, ' + count(1, 'system') + ' system. Colour by kind shows where the gaps cluster.', wait: 3800 },
      { line: hoN.at('h3', 'p6', 'p7'), say: 'Sort them. <b>' + ASK + '</b> change the design, so they go to Mei, the designer. <b>' + CODE + '</b> the system already answers: use the tokens and the real Button.', wait: 4200 },
      { line: hoN.at('h4', 'p8', 'p9'), say: 'Kenji pins <b>one batch</b> of comments on the layers and keeps a 確認事項 (open questions) list. Mei answers all four before the meeting.', wait: 4000 },
      { line: hoN.at('p10'), say: 'With states and errors counted, the estimate grows from <b>' + PTS0 + ' to ' + PTS1 + ' points</b>. Better now than a surprise in the middle of the sprint.', wait: 3800 },
      { line: hoN.at('h5', 'p11'), say: 'Missing states are <b>hidden work</b>: find them before planning.' }
    ]
  });

  /* ======================= 2. Japanese UI: Text, Fonts and Line Breaks ======================= */
  var jaN = notes('fd-japanese-ui', [
    ['h1', '# Japanese UI: Text, Fonts and Line Breaks'],
    ['p1', 'Kumo Travel ships English and Japanese'],
    ['p2', 'The designs exist only in English'],
    ['s1', ''],
    ['h2', '# Width'],
    ['p3', '- A Japanese character is about 1 em wide'],
    ['p4', '- Fixed-width buttons break: use hug'],
    ['s2', ''],
    ['h3', '# Type'],
    ['p5', '- Body text needs more line height'],
    ['p6', '- Latin fonts have no Japanese glyphs'],
    ['p7', '- Stack: Noto Sans JP, Hiragino, Yu Gothic'],
    ['s3', ''],
    ['h4', '# Line breaks'],
    ['p8', '- Kinsoku: no 。 or 、 at a line start'],
    ['p9', '- line-break: strict for tighter rules'],
    ['p10', '- word-break: auto-phrase (Chromium)'],
    ['s4', ''],
    ['h5', '# In the file'],
    ['p11', '- String variables with an EN and a JA mode'],
    ['p12', '- Dates and yen in the local format'],
    ['s5', ''],
    ['h6', '# Takeaway'],
    ['p13', '- Design and test with real Japanese text']
  ]);
  var JA_LABEL = 'カートに入れる', EN_LABEL = 'Add to cart';
  var FS = 14, PADB = 12, FIXW = 110;
  var JA_W = JA_LABEL.length * FS, ROOM = FIXW - 2 * PADB, HUG = JA_W + 2 * PADB;
  if (JA_LABEL.length !== 7 || JA_W !== 98 || ROOM !== 86 || HUG !== 122 || !(JA_W > ROOM)) throw new Error('fd-japanese-ui: data drifted');
  var JA_CSS = [':lang(ja) body {', '  font-family: "Noto Sans JP",', '    "Hiragino Sans", "Yu Gothic", sans-serif;', '  line-height: 1.8;', '  line-break: strict;', '  word-break: auto-phrase;', '}'];
  var PARA = '東京駅から徒歩5分。朝食付きのプランは、前日まで変更できます。';
  lesson({
    id: 'fd-japanese-ui', title: 'Japanese UI: Text, Fonts and Line Breaks', pillar: 'Localization', file: 'japanese-ui.md',
    tag: 'An English design meets <b>Japanese text</b>: wider labels, taller lines, other fonts and stricter line breaks.',
    n: jaN,
    html:
      I('fgd4-ja-btn', 30, 40, '<div class="hd">Button · fixed ' + FIXW + '</div>' +
        '<div class="fgd4-brow">EN <span class="fgd4-jb" style="width:' + FIXW + 'px">' + EN_LABEL + '</span></div>' +
        '<div class="fgd4-brow" id="fgd4-ja-jrow">JA <span class="fgd4-jb" id="fgd4-ja-jb" style="width:' + FIXW + 'px">' + JA_LABEL + '</span></div>', { w: 360, cls: 'card gray hidden' }) +
      I('fgd4-ja-ctx', 410, 40, '<div class="hd">Kumo Travel</div><div class="fgd-note">EN + JA launch in March. The Figma file has English frames only.</div>', { w: 370, cls: 'card blue hidden' }) +
      I('fgd4-ja-calc', 410, 40, '<div class="hd">Why it breaks</div><div class="fgd-note" id="fgd4-ja-cv"></div>', { w: 370, cls: 'card red hidden' }) +
      I('fgd4-ja-lh', 30, 178, '<div class="hd">Line height</div><div class="fgd4-lbl">1.5</div><div class="fgd4-para">' + PARA + '</div>' +
        '<div class="fgd4-lbl">1.8</div><div class="fgd4-para fgd4-lh">' + PARA + '</div>', { w: 360, cls: 'card purple hidden' }) +
      I('fgd4-ja-kin', 30, 178, '<div class="hd">Kinsoku and phrases</div>' +
        '<div class="fgd4-two"><div><div class="fgd4-lbl">✗ bad</div><span class="fgd4-brk" id="fgd4-ja-k0">変更できます<br><mark>。</mark>ご確認ください</span></div>' +
        '<div><div class="fgd4-lbl">✓ strict</div><span class="fgd4-brk">変更できます。<br>ご確認ください</span></div></div>' +
        '<div class="fgd4-two" id="fgd4-ja-ph"><div><div class="fgd4-lbl">✗ mid-word</div><span class="fgd4-brk">朝食付きのプ<br><mark>ラン</mark>です</span></div>' +
        '<div><div class="fgd4-lbl">✓ auto-phrase</div><span class="fgd4-brk">朝食付きの<br>プランです</span></div></div>', { w: 360, cls: 'card amber hidden' }) +
      I('fgd4-ja-str', 30, 178, '<div class="hd">String variables · modes</div>' +
        '<div class="field"><i>cart/add</i><b>Add to cart · カートに入れる</b></div><div class="field"><i>trip/change</i><b>Change plan · プランを変更</b></div>' +
        '<div class="fgd4-lbl">Formats</div><div class="fgd4-fmt"><div class="field"><i>date</i><b>Dec 25, 2026 · 2026年12月25日</b></div>' +
        '<div class="field" id="fgd4-ja-yen"><i>price</i><b>¥12,800 (no decimals)</b></div></div>', { w: 360, cls: 'card green hidden' }) +
      I('fgd4-ja-css', 410, 178, '<div class="hd">CSS for Japanese text</div><div class="fgd-code">' + lines('fgd4-ja-c', JA_CSS) + '</div>', { w: 370, cls: 'card green hidden' }) +
      moral('fgd4-ja-moral', 'Design and test with real Japanese text'),
    when: {
      'fgd4-ja-btn': [0], 'fgd4-ja-ctx': [0, 0], 'fgd4-ja-calc': [1], 'fgd4-ja-lh': [3, 4], 'fgd4-ja-css': [3], 'fgd4-ja-kin': [5, 6], 'fgd4-ja-str': [7], 'fgd4-ja-moral': [9]
    },
    view: function (a, k) {
      cls(a, 'fgd4-ja-jrow', 'fgd-off', k < 1);
      cls(a, 'fgd4-ja-jb', 'fgd4-over', k === 1);
      a.css('fgd4-ja-jb', 'width', (k >= 2 ? HUG : FIXW) + 'px');
      tone(a, 'fgd4-ja-calc', k === 1 ? 'red' : 'green');
      a.text('fgd4-ja-cv', k === 1
        ? JA_LABEL.length + ' characters × ' + FS + ' px = <b>' + JA_W + ' px</b>, but the room is ' + FIXW + ' − 2 × ' + PADB + ' = <b>' + ROOM + ' px</b>.'
        : 'Hug + min-width ' + FIXW + ': ' + JA_W + ' + 2 × ' + PADB + ' = <b>' + HUG + ' px</b>. Both languages fit.');
      cls(a, 'fgd4-ja-ph', 'fgd-off', k < 6);
      cls(a, 'fgd4-ja-yen', 'fgd-off', k < 8);
      var L = { 3: [3], 4: [1, 2], 5: [4], 6: [5] };
      JA_CSS.forEach(function (t, i) { cls(a, 'fgd4-ja-c' + i, 'fgd-on', (L[k] || []).indexOf(i) >= 0); });
    },
    steps: [
      { line: jaN.at('h1', 'p1', 'p2'), say: 'Kumo Travel, a fictional booking app, launches in English and Japanese. The Figma file only has <b>English</b> frames.' },
      { line: jaN.at('h2', 'p3'), say: 'The Japanese label has ' + JA_LABEL.length + ' characters, each about <b>1 em</b> wide: ' + JA_W + ' px. The fixed button has only ' + ROOM + ' px inside. It overflows.', wait: 4000 },
      { line: jaN.at('p4'), say: 'Fix it in the component, not per string: <b>hug</b> the label with a min-width. The Japanese button grows to ' + HUG + ' px; English stays as it was.', wait: 3800 },
      { line: jaN.at('h3', 'p5'), say: 'Japanese body text feels cramped at 1.5. Many teams use about <b>1.7 to 1.8</b> for Japanese paragraphs. Compare the two blocks.', wait: 3800 },
      { line: jaN.at('p6', 'p7'), say: 'The design font, Inter, has <b>no Japanese glyphs</b>, so the browser picks a fallback. Set the stack yourself: a web font, then Mac and Windows system fonts.', wait: 4000 },
      { line: jaN.at('h4', 'p8', 'p9'), say: '<b>Kinsoku</b> rules say a line must not start with 。 or 、. Browsers apply them; <b>line-break: strict</b> makes them stricter.', wait: 3800 },
      { line: jaN.at('p10'), say: 'Japanese has no spaces, so lines can break mid-word. <b>word-break: auto-phrase</b> keeps phrases together in Chromium browsers when the page is lang="ja".', wait: 4000 },
      { line: jaN.at('h5', 'p11'), say: 'Ask the designer for <b>string variables</b> with an EN and a JA mode. Switch a frame to JA and every label changes, so layout problems show up in Figma.', wait: 4000 },
      { line: jaN.at('p12'), say: 'Formats change too: <b>2026年12月25日</b> for dates, and yen with no decimals. Use Intl.DateTimeFormat and Intl.NumberFormat with ja-JP.', wait: 3800 },
      { line: jaN.at('h6', 'p13'), say: 'Design and test with <b>real Japanese text</b>.' }
    ]
  });

  /* ======================= 3. Incident: Design and Code Drift ======================= */
  var drN = notes('fd-drift', [
    ['h1', '# Incident: Design and Code Drift'],
    ['p1', 'Sakura Mart syncs Figma variables to code'],
    ['p2', 'Figma → tokens.json → build → CSS → app'],
    ['s1', ''],
    ['h2', '# What happened'],
    ['p3', '- A variable was renamed and recoloured'],
    ['p4', '- The build passed: nothing checked names'],
    ['p5', '- The old CSS variable vanished'],
    ['p6', '- var() with a missing name = no background'],
    ['s2', ''],
    ['h3', '# Fix'],
    ['p7', '- Hotfix: keep the old name as an alias'],
    ['p8', '- Then move code to the new name'],
    ['s3', ''],
    ['h4', '# Prevent'],
    ['p9', '- CI: every var() in code must exist'],
    ['p10', '- Deprecate first, delete two releases later'],
    ['p11', '- Token changes get a developer review'],
    ['s4', ''],
    ['h5', '# Takeaway'],
    ['p12', '- A token rename is a breaking change']
  ]);
  var STAGES = [['Figma', 'variables'], ['tokens.json', 'sync job'], ['Build', 'Style Dictionary'], ['CSS', 'custom properties'], ['App', 'production']];
  var BX = function (i) { return 24 + i * 154; };
  var FILES = 14, TOKENS = 120;
  var TL = [['10:02', 'sync + build ✓'], ['10:05', 'deploy'], ['10:20', 'buttons blank'], ['10:31', 'alias hotfix'], ['10:38', 'recovered']];
  var mins = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var TTR = mins(TL[4][0]) - mins(TL[2][0]);
  if (TTR !== 18 || STAGES.length !== 5) throw new Error('fd-drift: data drifted');
  var TL_AT = [2, 3, 4, 6, 6];
  lesson({
    id: 'fd-drift', title: 'Incident: Design and Code Drift', pillar: 'Tokens', file: 'token-drift.md',
    tag: 'A renamed variable took the colour off every button. Trace it, <b>hotfix with an alias</b>, and add a check so it cannot happen again.',
    n: drN,
    html:
      svg(STAGES.slice(1).map(function (s, i) { return wire('fgd4-dr-w' + i, 'M ' + (BX(i) + 132) + ' 80 L ' + (BX(i + 1) - 4) + ' 80', { cls: 'drawn' }); }).join('')) +
      STAGES.map(function (s, i) { return I('fgd4-dr-s' + i, BX(i), 48, s[0] + '<small>' + s[1] + '</small>', { w: 132, cls: 'fgd4-box gray hidden' }); }).join('') +
      I('fgd4-dr-ck', BX(2) + 20, 122, '<span class="fgd-tag red">CI: missing var</span>', { cls: 'hidden' }) +
      I('fgd4-dr-diff', 24, 166, '<div class="hd">Variable change</div><div class="fgd-code">' +
        lines('fgd4-dr-d', ['- color/brand/primary  #E11D48', '+ color/bg/brand       #BE123C', '', 'grep: ' + FILES + ' files still use', '  --color-brand-primary', '+ alias: brand-primary → bg-brand']) + '</div>', { w: 300, cls: 'card amber hidden' }) +
      I('fgd4-dr-app', 344, 166, '<div class="hd">App · buttons</div><div class="fgd4-app" id="fgd4-dr-btns"><span>Buy</span><span>Add</span><span>Pay</span><span>Save</span></div>', { w: 200, cls: 'card gray hidden' }) +
      I('fgd4-dr-sev', 344, 300, '<span class="fgd4-sev">SEV2 · checkout</span>', { cls: 'hidden' }) +
      I('fgd4-dr-tl', 564, 166, '<div class="hd">Timeline</div>' +
        TL.map(function (t, i) { return '<div class="field" id="fgd4-dr-t' + i + '"><i>' + t[0] + '</i><b>' + t[1] + '</b></div>'; }).join(''), { w: 214, cls: 'card blue fgd4-tl hidden' }) +
      I('fgd4-dr-ttr', 564, 352, '<span class="fgd-note">time to recover: <b>' + TTR + ' min</b></span>', { w: 214, cls: 'hidden' }) +
      moral('fgd4-dr-moral', 'A token rename is a breaking change: alias, check, then delete'),
    when: {
      'fgd4-dr-s0': [0], 'fgd4-dr-s1': [0], 'fgd4-dr-s2': [0], 'fgd4-dr-s3': [0], 'fgd4-dr-s4': [0],
      'fgd4-dr-diff': [1], 'fgd4-dr-app': [3], 'fgd4-dr-tl': [2], 'fgd4-dr-sev': [4, 5], 'fgd4-dr-ck': [7], 'fgd4-dr-ttr': [8], 'fgd4-dr-moral': [9]
    },
    view: function (a, k) {
      tone(a, 'fgd4-dr-s0', k >= 1 ? 'purple' : 'gray');
      tone(a, 'fgd4-dr-s1 fgd4-dr-s2', k >= 2 ? 'green' : 'gray');
      tone(a, 'fgd4-dr-s2', k >= 7 ? 'red' : k >= 2 ? 'green' : 'gray');
      tone(a, 'fgd4-dr-s3', k >= 4 && k <= 5 ? 'red' : k >= 2 ? 'green' : 'gray');
      tone(a, 'fgd4-dr-s4', k >= 4 && k <= 5 ? 'red' : k >= 3 ? 'green' : 'gray');
      cls(a, 'fgd4-dr-btns', 'fgd4-broken', k >= 4 && k <= 5);
      [3, 4].forEach(function (i) { cls(a, 'fgd4-dr-d' + i, 'fgd-mute', k < 5); });
      cls(a, 'fgd4-dr-d5', 'fgd-mute', k < 6);
      cls(a, 'fgd4-dr-d3 fgd4-dr-d4', 'fgd-on', k === 5);
      cls(a, 'fgd4-dr-d5', 'fgd-on', k === 6);
      cls(a, 'fgd4-dr-d0 fgd4-dr-d1', 'fgd-on', k === 1);
      TL.forEach(function (t, i) { cls(a, 'fgd4-dr-t' + i, 'fgd-off', k < TL_AT[i]); });
    },
    steps: [
      { line: drN.at('h1', 'p1', 'p2'), say: 'Sakura Mart, a fictional grocery app, syncs Figma variables to code: <b>Figma → tokens.json → build → CSS → app</b>. ' + TOKENS + ' tokens flow through it.', wait: 4000 },
      { line: drN.at('h2', 'p3'), say: 'For a spring campaign the designer <b>renames</b> color/brand/primary to color/bg/brand and makes it darker, then publishes the library.', wait: 3800 },
      { line: drN.at('p4'), say: 'At 10:02 the sync job exports the JSON and the build turns it into CSS. Everything is <b>green</b>: no step checks for removed names.', fx: function (a) { a.send('fgd4-dr-s0', 'fgd4-dr-s1', 'json'); }, wait: 3800 },
      { line: drN.at('p4'), say: 'At 10:05 it ships. The new token is there, but <b>--color-brand-primary</b> no longer exists in the CSS.', fx: function (a) { a.send('fgd4-dr-s3', 'fgd4-dr-s4', 'deploy'); } },
      { line: drN.at('p5', 'p6'), say: 'At 10:20 support reports <b>blank buttons</b>. A var() pointing to a missing name with no fallback leaves the button with no background. SEV2.', wait: 4000 },
      { line: drN.at('p5'), say: 'Triage: a search shows <b>' + FILES + ' files</b> still use the old name. The design changed its name; the code never heard about it.', wait: 3800 },
      { line: drN.at('h3', 'p7', 'p8'), say: 'Hotfix at 10:31: add the old name back as an <b>alias</b> of the new one. Buttons return at 10:38. Moving the ' + FILES + ' files comes next, calmly.', wait: 4000 },
      { line: drN.at('h4', 'p9'), say: 'Prevent it: a CI step lists every var() used in code and <b>fails the build</b> if one is missing from the tokens. This rename would have stopped at build.', wait: 4000 },
      { line: drN.at('p10', 'p11'), say: 'And a process: deprecate a token first, delete it two releases later, and let a developer review token changes. Time to recover this time: <b>' + TTR + ' min</b>.', wait: 4000 },
      { line: drN.at('h5', 'p12'), say: 'A token rename is a <b>breaking change</b>: alias, check, then delete.' }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fd-handoff': {
      facts: [
        ['States', 'Default, hover, focus, loading, error, empty, disabled: each may need a design'],
        ['Edge content', 'Long names, zero items, very large numbers, missing images'],
        ['Comments', 'Figma comments can be pinned to a spot on a frame and replied to in threads'],
        ['確認事項 list', 'A shared list of open questions, common in Japanese projects, closed before work starts']
      ],
      pitfalls: [
        'Estimating from the happy path only, then finding the error and empty states mid-sprint.',
        'Asking questions one by one in chat, so answers get lost.',
        'Asking the designer about things the design system already answers.'
      ],
      uses: [
        'A 30–45 minute file review before every sprint planning.',
        'Client projects in Japan where the spec questions list is part of the deliverables.'
      ],
      interview: [
        { q: 'What do you check in a design before you estimate it?', a: 'States (loading, error, empty, disabled), edge content (long text, zero and large values), responsive behaviour, and whether it uses the design system\'s variables and components.' },
        { q: 'How do you handle open questions with the designer?', a: 'Collect them in one pass, pin them as comments on the exact layers, keep a list, and estimate after they are answered.' }
      ]
    },
    'fd-japanese-ui': {
      facts: [
        ['Full-width characters', 'Japanese kana and kanji are about 1 em wide each'],
        ['Kinsoku shori (禁則処理)', 'Rules that stop some characters, such as 。 and 、, from starting a line'],
        ['line-break: strict', 'CSS for stricter line-breaking rules in Chinese and Japanese text'],
        ['word-break: auto-phrase', 'CSS that breaks Japanese lines between phrases; supported in Chromium browsers']
      ],
      pitfalls: [
        'Fixed-width buttons and tabs sized for English labels.',
        'Relying on a Latin web font and getting a random fallback for Japanese.',
        'Testing with English placeholder text only, so layout bugs appear after translation.'
      ],
      uses: [
        'Apps launching in Japan with an English design system.',
        'Global teams in Tokyo that keep one Figma file with EN and JA string modes.'
      ],
      interview: [
        { q: 'What breaks most often when an English UI is translated to Japanese?', a: 'Fixed widths (buttons, tabs, table columns), cramped line height, missing Japanese fonts, bad line breaks, and English date and number formats.' },
        { q: 'How do you set fonts for a Japanese page?', a: 'A stack with a Japanese web font or system fonts, for example "Noto Sans JP", "Hiragino Sans", "Yu Gothic", sans-serif, and lang="ja" on the page.' }
      ]
    },
    'fd-drift': {
      facts: [
        ['Design token pipeline', 'Variables exported from Figma (plugin or API), turned into code by a build tool'],
        ['Style Dictionary', 'An open-source tool that turns token JSON into CSS, iOS, Android and other formats'],
        ['W3C Design Tokens format', 'A shared JSON format for tokens from a W3C community group ($value, $type)'],
        ['Missing var()', 'A custom property that does not exist, with no fallback, makes the declaration invalid; the property falls back to its default']
      ],
      pitfalls: [
        'Treating a token rename as a design-only change.',
        'A build that turns any JSON into CSS without checking what code uses.',
        'Deleting old tokens in the same release that adds the new ones.'
      ],
      uses: [
        'Design systems that ship tokens to web and mobile apps.',
        'Incident reviews in teams where design and code share one source of truth.'
      ],
      interview: [
        { q: 'A designer renamed a token and production broke. What do you change?', a: 'Hotfix with an alias, then add a CI check that every token used in code exists, deprecate before delete, and review token changes like API changes.' },
        { q: 'Why did the buttons become transparent instead of a default colour?', a: 'var() pointed to an undefined custom property with no fallback, so the background declaration became invalid and the property used its initial value, transparent.' }
      ]
    }
  });
})();
