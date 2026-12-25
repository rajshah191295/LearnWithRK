/* HTML & CSS track: Advanced lessons (level 'adv'): accessibility, positioning and stacking, custom properties.
 * Contrast ratios are computed with the WCAG formula from the colours below; the stacking and theming demos
 * are real CSS (z-index, custom properties) changed step by step. Uses the kit window.HCK from core.js.
 * Every class and id starts with hcx- (CSS: advanced.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.HCK, I = K.I, esc = K.esc;
  var S = [];

  /* ======================= 7. Accessible by default ======================= */
  var lum7 = function (hex) {
    var c = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16) / 255; })
      .map(function (v) { return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  var ratio7 = function (fg, bg) { var x = lum7(fg), y = lum7(bg); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  var A7 = { BG: '#ffffff', OLD: '#999999', NEW: '#595959', AA: 4.5 };
  var A7_OLD = ratio7(A7.OLD, A7.BG).toFixed(2), A7_NEW = ratio7(A7.NEW, A7.BG).toFixed(2);
  if (A7_OLD !== '2.85' || A7_NEW !== '7.00' || +A7_OLD >= A7.AA || +A7_NEW < A7.AA) throw new Error('accessibility: contrast data');
  var PASS7 = [0, 1, 2, 3, 4, 5, 6, 6, 6];
  var C7 = { code: {
    sr: ['"edit text, blank"', '"Email, edit text"', '"Email, edit text"', '"Sign up, button"', '"Sign up, button"',
      '"Komorebi Bakery, image"', '"Email, invalid entry. Enter an email like name@example.com"', '', ''],
    email: 'name@example.com'
  } };
  var CHECKS7 = ['Every input has a label', 'Text contrast at least 4.5:1', 'Actions are real buttons',
    'Focus is visible, order is logical', 'Images have useful alt text', 'Errors in words, not colour alone'];
  var L7 = { code: [
    '<img src="logo.svg" alt="Komorebi Bakery">',
    '<label for="name">Name</label>',
    '<input id="name" autocomplete="name">',
    '<label for="email">Email</label>',
    '<input id="email" type="email"',
    '       aria-invalid="true" aria-describedby="email-err">',
    '<p id="email-err">Enter an email like name@example.com</p>',
    '<p class="hint">We send one email a month.</p>',
    '<button type="submit">Sign up</button>',
    '',
    '.hint { color: #595959; }   /* 7.00:1 on white; #999 was 2.85:1 */',
    ':focus-visible { outline: 3px solid #1d4ed8; outline-offset: 3px; }'
  ] }.code;
  var FL7 = K.finder(L7);
  var R7 = function (a, k) {
    var pass = PASS7[k];
    K.on(a, 'hcx-a7-f hcx-a7-ck', true);
    K.on(a, 'hcx-a7-l0 hcx-a7-l1', k >= 1);
    K.on(a, 'hcx-a7-ph0 hcx-a7-ph1', k === 0);
    a.css('hcx-a7-hint', 'color', k >= 2 ? A7.NEW : A7.OLD);
    K.cls(a, 'hcx-a7-btn', 'focus', k === 4);
    K.on(a, 'hcx-a7-t0 hcx-a7-t1 hcx-a7-t2', k === 4);
    K.cls(a, 'hcx-a7-logo', 'on', k === 5);
    K.on(a, 'hcx-a7-err', k >= 6);
    K.cls(a, 'hcx-a7-in1', 'bad', k >= 6);
    K.on(a, 'hcx-a7-sr', k <= 6);
    a.text('hcx-a7-srt', esc(C7.code.sr[k]));
    K.on(a, 'hcx-a7-test', k >= 7);
    CHECKS7.forEach(function (c, i) {
      var ok = i < pass;
      K.cls(a, 'hcx-a7-c' + i, 'hcx-good', ok);
      K.cls(a, 'hcx-a7-c' + i, 'hcx-bad', !ok);
      K.on(a, 'hcx-a7-ok' + i, ok);
      K.on(a, 'hcx-a7-no' + i, !ok);
    });
    a.text('hcx-a7-cr', (k >= 2 ? A7_NEW : A7_OLD) + ':1');
    a.text('hcx-a7-pn', String(pass));
    K.on(a, 'hcx-a7-moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'accessibility', title: 'Accessible by Default', pillar: 'Accessibility', file: 'signup.html',
    tag: 'Accessibility is mostly <b>good HTML and CSS</b>: labels, contrast, real buttons, visible focus, alt text and clear errors.',
    code: L7.join('\n'),
    html:
      I('hcx-a7-f', 20, 16, '<div class="hcx-a7-form">' +
        '<div class="hcx-a7-top"><span class="hcx-a7-logo" id="hcx-a7-logo">K</span><b>Join the bread club</b></div>' +
        '<div class="hcx-a7-lab hidden" id="hcx-a7-l0">Name</div>' +
        '<div class="hcx-a7-in"><span id="hcx-a7-ph0">Name</span><span class="hcx-a7-tab hidden" id="hcx-a7-t0">1</span></div>' +
        '<div class="hcx-a7-lab hidden" id="hcx-a7-l1">Email</div>' +
        '<div class="hcx-a7-in" id="hcx-a7-in1"><span id="hcx-a7-ph1">Email</span><span class="hcx-a7-tab hidden" id="hcx-a7-t1">2</span></div>' +
        '<div class="hcx-a7-err hidden" id="hcx-a7-err">⚠ Enter an email like ' + esc(C7.code.email) + '</div>' +
        '<div class="hcx-a7-hint" id="hcx-a7-hint">We send one email a month.</div>' +
        '<div class="hcx-a7-btn" id="hcx-a7-btn">Sign up<span class="hcx-a7-tab hidden" id="hcx-a7-t2">3</span></div>' +
        '</div>', { w: 390, cls: 'hidden' }) +
      K.box('hcx-a7-sr', 440, 16, 340, '<div class="hcx-hd">A screen reader says</div><div class="hcx-a7-sr" id="hcx-a7-srt"></div>', 'purple') +
      K.box('hcx-a7-test', 440, 16, 340, '<div class="hcx-hd">How to test</div>' +
        K.mini('Keyboard only') + K.mini('Screen reader') + K.mini('Zoom to 200%') + K.mini('Automated checker') +
        '<div class="hcx-sub">Automated tools find only part of the problems.</div>', 'blue') +
      K.box('hcx-a7-ck', 440, 112, 340, '<div class="hcx-hd">Checklist · passed <b id="hcx-a7-pn"></b> / ' + CHECKS7.length + '</div>' +
        CHECKS7.map(function (c, i) {
          var right = i === 1 ? '<span id="hcx-a7-cr"></span>' : K.mini('OK', 'ok', 'hcx-a7-ok' + i) + K.mini('Fix', 'no', 'hcx-a7-no' + i);
          if (i === 1) right += '<span class="hidden" id="hcx-a7-ok1"></span><span class="hidden" id="hcx-a7-no1"></span>';
          return K.field('hcx-a7-c' + i, c, right);
        }).join(''), 'gray') +
      K.moral('hcx-a7-moral', 'Use the right element, then check with a keyboard and a screen reader'),
    steps: K.steps(R7, [
      [FL7.ids('<input id="name"', '<input id="email"'), 'Placeholder text is not a label: it disappears as you type, and a screen reader may only say <b>"edit text"</b>.', 3800],
      [FL7.ids('<label for="name">', '<label for="email">'), 'A <b>&lt;label for&gt;</b> tied to the input id gives it a name. Clicking the label also focuses the field.', 3800, 'hcx-a7-c0'],
      [FL7.ids('.hint {', '<p class="hint">'), 'Grey <b>#999</b> on white is only <b>2.85:1</b>. WCAG AA asks for <b>4.5:1</b> for normal text; <b>#595959</b> gives 7.00:1.', 4200, 'hcx-a7-hint'],
      [FL7.ids('<button type="submit">'), 'A real <b>&lt;button&gt;</b> is announced as a button, gets focus with Tab and works with Enter and Space.', 3800, 'hcx-a7-c2'],
      [FL7.ids(':focus-visible'), 'Keyboard users must <b>see</b> where they are. Never remove the outline without a replacement; style <b>:focus-visible</b>. Tab order follows the HTML.', 4200, 'hcx-a7-btn'],
      [FL7.ids('<img src="logo.svg"'), 'Informative images need <b>alt text</b> that says what they show. Purely decorative ones get <b>alt=""</b> so they are skipped.', 3800, 'hcx-a7-logo'],
      [FL7.ids('aria-invalid', '<p id="email-err">'), 'Errors need <b>words</b>, not only a red border. <b>aria-describedby</b> makes the screen reader read the message with the field.', 4200, 'hcx-a7-err'],
      [FL7.ids('<label for="name">', '<button type="submit">'), 'Test with the <b>keyboard only</b>, a <b>screen reader</b> and 200% zoom. Automated checkers help, but they catch only part.', 4000, 'hcx-a7-test'],
      [FL7.ids('<label for="email">', '<button type="submit">'), 'Each fix was a small change in HTML or CSS. Built in from the start, accessibility costs very little.', 3400]
    ])
  });

  /* ======================= 8. Positioning and stacking ======================= */
  var P8 = { CARD: { x: 60, y: 110, w: 320, h: 180 }, REL: [20, 10], SCROLL: 50, HEADER: 40, STICKY_Y: 320 };
  var BLK8 = [0, 1, 2].map(function (i) { return P8.CARD.y + 44 + i * 42; });
  var BADGE8 = { x: P8.CARD.x + P8.CARD.w - 54, y: P8.CARD.y - 12 }, CORNER8 = { x: 424, y: 22 };
  if (BLK8.join() !== '154,196,238' || BADGE8.x !== 326 || BLK8[2] + 32 > P8.CARD.y + P8.CARD.h) throw new Error('positioning: data');
  var C8 = { code: {
    pos: ['static', 'relative', 'absolute', 'fixed', 'sticky'],
    cardA: '.card', cardB: '.card { position: relative }',
    head: 'header { position: fixed; top: 0 }', sticky: 'h2 { position: sticky; top: 40px }',
    par: ['parent · z-index: auto', 'parent · z-index: 1'], kid: 'child · z-index: 9999', sib: 'sibling · z-index: 2',
    names: ['A', 'B', 'C'], badge: 'NEW'
  } };
  var POSK8 = [0, 1, 2, 2, 3, 4, -1, -1, -1];
  var L8 = { code: [
    '.b     { position: relative; top: 10px; left: 20px; }',
    '.card  { position: relative; }   /* the anchor */',
    '.badge { position: absolute; top: -12px; right: 14px; }',
    '',
    'header { position: fixed; top: 0; }   /* stays on screen */',
    'h2     { position: sticky; top: 40px; } /* sticks while scrolling */',
    '',
    '.parent  { position: relative; z-index: 1; }  /* new stacking context */',
    '.child   { position: absolute; z-index: 9999; }',
    '.sibling { position: absolute; z-index: 2; }'
  ] }.code;
  var FL8 = K.finder(L8);
  var R8 = function (a, k) {
    var sc = k >= 4 ? P8.SCROLL : 0, gone = k >= 5;
    K.on(a, 'hcx-p8-vp', true);
    K.on(a, 'hcx-p8-card hcx-p8-b0 hcx-p8-b1 hcx-p8-b2', !gone);
    a.move('hcx-p8-card', P8.CARD.x, P8.CARD.y - sc);
    a.text('hcx-p8-cl', esc(k === 2 || k >= 4 ? C8.code.cardB : C8.code.cardA));
    BLK8.forEach(function (y, i) {
      var rel = i === 1 && k >= 1;
      a.move('hcx-p8-b' + i, 80 + (rel ? P8.REL[0] : 0), y - sc + (rel ? P8.REL[1] : 0));
    });
    K.tone(a, 'hcx-p8-b1', k >= 1 ? 'blue' : 'gray');
    K.on(a, 'hcx-p8-gh', k >= 1 && k <= 3);
    K.on(a, 'hcx-p8-bd', k >= 2 && !gone);
    if (k === 3) a.move('hcx-p8-bd', CORNER8.x, CORNER8.y); else a.move('hcx-p8-bd', BADGE8.x, BADGE8.y - sc);
    K.tone(a, 'hcx-p8-bd', k === 3 ? 'red' : 'amber');
    K.on(a, 'hcx-p8-hd', k >= 4);
    K.on(a, 'hcx-p8-st', k >= 4);
    a.move('hcx-p8-st', 40, gone ? P8.HEADER + 22 : P8.STICKY_Y - sc);
    K.tone(a, 'hcx-p8-st', gone ? 'purple' : 'gray');
    [0, 1, 2].forEach(function (i) {
      K.on(a, 'hcx-p8-p' + i, k >= 4);
      a.move('hcx-p8-p' + i, 40, (gone ? 110 : P8.STICKY_Y + 50 - sc) + i * 30);
    });
    C8.code.pos.forEach(function (p, i) {
      K.on(a, 'hcx-p8-k' + i, true);
      K.tone(a, 'hcx-p8-k' + i, POSK8[k] === i ? 'green' : 'gray');
      K.cls(a, 'hcx-p8-k' + i, 'glow', POSK8[k] === i);
    });
    K.on(a, 'hcx-p8-sx', k >= 6);
    a.css('hcx-p8-par', 'z-index', k >= 7 ? '1' : 'auto');
    a.text('hcx-p8-parl', esc(C8.code.par[k >= 7 ? 1 : 0]));
    K.on(a, 'hcx-p8-moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'positioning-stacking', title: 'Positioning and Stacking', pillar: 'Layout', file: 'position.css',
    tag: '<b>position</b> takes a box out of normal flow in five ways, and <b>z-index</b> decides what is on top, but only inside its <b>stacking context</b>.',
    code: L8.join('\n'),
    html:
      I('hcx-p8-vp', 20, 16, '<span class="region-l">viewport</span>', { w: 460, h: 366, cls: 'region hidden' }) +
      I('hcx-p8-card', P8.CARD.x, P8.CARD.y, '<div class="hcx-tag" id="hcx-p8-cl"></div>', { w: P8.CARD.w, h: P8.CARD.h, cls: 'card gray hidden' }) +
      I('hcx-p8-gh', 80, BLK8[1], '', { w: 280, cls: 'hcx-p8-ghost hidden' }) +
      C8.code.names.map(function (n, i) { return I('hcx-p8-b' + i, 80, BLK8[i], n, { w: 280, cls: 'card gray hcx-p8-blk hidden' }); }).join('') +
      K.chip('hcx-p8-bd', BADGE8.x, BADGE8.y, esc(C8.code.badge), 'amber') +
      [0, 1, 2].map(function (i) { return I('hcx-p8-p' + i, 40, P8.STICKY_Y + 50 + i * 30, '', { w: 400 - i * 60, cls: 'hcx-p8-bar hidden' }); }).join('') +
      I('hcx-p8-st', 40, P8.STICKY_Y, '<span class="hcx-tag">' + esc(C8.code.sticky) + '</span>', { w: 420, cls: 'card gray hidden' }) +
      I('hcx-p8-hd', 20, 16, '<span class="hcx-tag">' + esc(C8.code.head) + '</span>', { w: 460, cls: 'card blue hidden' }) +
      C8.code.pos.map(function (p, i) { return K.chip('hcx-p8-k' + i, 510, 20 + i * 40, 'position: ' + p, 'gray'); }).join('') +
      K.raw('hcx-p8-sx', 500, 226, '<div class="hcx-p8-sx">' +
        '<div class="hcx-p8-par" id="hcx-p8-par"><span id="hcx-p8-parl"></span><div class="hcx-p8-kid">' + esc(C8.code.kid) + '</div></div>' +
        '<div class="hcx-p8-sib">' + esc(C8.code.sib) + '</div></div>') +
      K.moral('hcx-p8-moral', 'Absolute needs a positioned ancestor; z-index only competes inside its stacking context'),
    steps: K.steps(R8, [
      [FL8.ids('.card  {'), 'Every element starts as <b>position: static</b>: it sits in normal flow, one block after another. top and left do nothing.'],
      [FL8.ids('.b     {'), '<b>relative</b> shifts B by 20px and 10px <b>visually</b>, but its old space stays reserved. Nothing else moves.', 3800, 'hcx-p8-b1'],
      [FL8.ids('.card  {', '.badge {'), '<b>absolute</b> takes the badge out of flow and places it against the nearest <b>positioned ancestor</b>: the card.', 4000, 'hcx-p8-bd'],
      [FL8.ids('.badge {'), 'Remove position: relative from the card, and the badge looks further up and lands in the <b>page corner</b>. A classic bug.', 4000, 'hcx-p8-bd'],
      [FL8.ids('header {'), '<b>fixed</b> pins the header to the <b>viewport</b>: the page scrolls underneath it.', 3600, 'hcx-p8-hd'],
      [FL8.ids('h2     {'), '<b>sticky</b> scrolls normally until it reaches top: 40px, then sticks there while its section scrolls past.', 4000, 'hcx-p8-st'],
      [FL8.ids('.child', '.sibling'), 'Overlapping boxes stack by <b>z-index</b>. With the parent at z-index auto, the child (9999) is above the sibling (2).', 4000, 'hcx-p8-sx'],
      [FL8.ids('.parent'), 'Give the parent <b>z-index: 1</b> and it forms a <b>stacking context</b>. The child\'s 9999 now only counts inside it, so it goes under the sibling.', 4400, 'hcx-p8-sx'],
      [FL8.ids('.parent', '.child', '.sibling'), 'When a z-index "does not work", look for the ancestor that created a stacking context.', 3400]
    ])
  });

  /* ======================= 9. Custom properties and theming ======================= */
  var T9 = { BLUE: '#1f6feb', TEAL: '#0f8b8d', ORANGE: '#d9480f', TEAL_D: '#3cc4c6', LBG: '#ffffff', LTX: '#1d2433', DBG: '#10141c', DTX: '#e6e9ef',
    SPACE: [8, 12], FALL: '#555555' };
  var HARD9 = { code: ['.btn   { background: ' + T9.BLUE + '; }', 'a      { color: ' + T9.BLUE + '; }', '.badge { border-color: ' + T9.BLUE + '; }'] }.code;
  var PAD9 = T9.SPACE.map(function (s) { return s * 2; });
  if (HARD9.filter(function (r) { return r.indexOf(T9.BLUE) >= 0; }).length !== 3 || PAD9.join() !== '16,24') throw new Error('custom-properties: data');
  /* per step: brand, bg, text, space, promo override */
  var ST9 = [
    [T9.BLUE, T9.LBG, T9.LTX, 8, ''], [T9.BLUE, T9.LBG, T9.LTX, 8, ''], [T9.TEAL, T9.LBG, T9.LTX, 8, ''],
    [T9.TEAL, T9.LBG, T9.LTX, 8, T9.ORANGE], [T9.TEAL, T9.LBG, T9.LTX, 8, T9.ORANGE], [T9.TEAL_D, T9.DBG, T9.DTX, 8, T9.ORANGE],
    [T9.TEAL, T9.LBG, T9.LTX, 8, T9.ORANGE], [T9.TEAL, T9.LBG, T9.LTX, 12, T9.ORANGE], [T9.TEAL, T9.LBG, T9.LTX, 12, T9.ORANGE]
  ];
  var C9 = { code: {
    hard: HARD9.join('\n'), names: ['--brand', '--bg', '--text', '--space', '--accent'],
    fall: '(not set) → ' + T9.FALL, promo: '.promo { --brand: ' + T9.ORANGE + '; }',
    theme: ['system: light', 'system: dark', 'system: dark · user: light'], badge: 'NEW'
  } };
  var L9 = { code: [
    ':root {',
    '  --brand: #1f6feb;',
    '  --bg: #ffffff;',
    '  --text: #1d2433;',
    '  --space: 8px;',
    '}',
    '.btn   { background: var(--brand); padding: var(--space) calc(var(--space) * 2); }',
    'a      { color: var(--brand); }',
    '.badge { border-color: var(--brand); }',
    '.promo { --brand: #d9480f; }       /* only inside .promo */',
    '.note  { color: var(--accent, #555555); }  /* fallback */',
    '',
    '@media (prefers-color-scheme: dark) {',
    '  :root { --bg: #10141c; --text: #e6e9ef; }',
    '}',
    '[data-theme="light"] { --bg: #ffffff; --text: #1d2433; }',
    '.card { padding: calc(var(--space) * 2); }   /* 16px, then 24px */'
  ] }.code;
  var FL9 = K.finder(L9);
  var R9 = function (a, k) {
    var s = ST9[k];
    K.on(a, 'hcx-c9-hard', k === 0);
    K.on(a, 'hcx-c9-tok', k >= 1);
    K.on(a, 'hcx-c9-pvi', true);
    a.css('hcx-c9-pv', '--hb', s[0]);
    a.css('hcx-c9-pv', '--hbg', s[1]);
    a.css('hcx-c9-pv', '--htx', s[2]);
    a.css('hcx-c9-pv', '--hsp', s[3] + 'px');
    a.css('hcx-c9-promo', '--hb', s[4]);
    [s[0], s[1], s[2]].forEach(function (v, i) {
      a.text('hcx-c9-v' + i, '<i class="hcx-c9-sw" style="background:' + v + '"></i>' + v);
    });
    a.text('hcx-c9-v3', s[3] + 'px');
    K.cls(a, 'hcx-c9-t0', 'hcx-hot', k === 2);
    K.cls(a, 'hcx-c9-t1 hcx-c9-t2', 'hcx-hot', k === 5 || k === 6);
    K.cls(a, 'hcx-c9-t3', 'hcx-hot', k === 7);
    K.on(a, 'hcx-c9-t4', k >= 4);
    K.cls(a, 'hcx-c9-t4', 'hcx-hot', k === 4);
    K.on(a, 'hcx-c9-pr', k === 3);
    K.on(a, 'hcx-c9-th', k === 5 || k === 6);
    a.text('hcx-c9-th', esc(C9.code.theme[k === 6 ? 2 : 1]));
    K.on(a, 'hcx-c9-sp', k >= 7);
    a.text('hcx-c9-sp', 'padding = ' + s[3] + ' × 2 = ' + s[3] * 2 + 'px');
    K.on(a, 'hcx-c9-moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'custom-properties', title: 'Custom Properties and Theming', pillar: 'Design systems', file: 'tokens.css',
    tag: 'Custom properties (<b>--name</b>) are variables the browser resolves <b>live</b>. Change one token and every rule that uses it updates.',
    code: L9.join('\n'),
    html:
      K.box('hcx-c9-hard', 20, 16, 330, '<div class="hcx-hd">The same colour, typed three times</div>' + K.code(C9.code.hard), 'red') +
      K.box('hcx-c9-tok', 20, 16, 330, '<div class="hcx-hd">Design tokens on :root</div>' +
        C9.code.names.map(function (n, i) {
          return K.field('hcx-c9-t' + i, esc(n), i === 4 ? esc(C9.code.fall) : '<span id="hcx-c9-v' + i + '"></span>');
        }).join(''), 'blue') +
      K.raw('hcx-c9-pvi', 380, 16, '<div id="hcx-c9-pv">' +
        '<b style="font-size:16px">Komorebi Bakery</b>' +
        '<div class="hcx-c9-row"><span class="hcx-c9-btn">Order now</span><span class="hcx-c9-link">See the menu</span></div>' +
        '<div class="hcx-c9-promo" id="hcx-c9-promo"><div class="hcx-c9-row"><span class="hcx-c9-badge">' + esc(C9.code.badge) + '</span><span class="hcx-c9-link">Winter sale</span></div></div>' +
        '</div>') +
      K.chip('hcx-c9-pr', 380, 200, esc(C9.code.promo), 'amber') +
      K.chip('hcx-c9-th', 380, 200, '', 'purple') +
      K.chip('hcx-c9-sp', 380, 200, '', 'green') +
      K.moral('hcx-c9-moral', 'Name each design decision once, as a token, and reuse it everywhere'),
    steps: K.steps(R9, [
      [FL9.ids('.btn   {', 'a      {', '.badge {'), 'Without variables, the brand colour <b>' + T9.BLUE + '</b> is typed in three rules. A rebrand means hunting through every file.', 3800, 'hcx-c9-hard'],
      [FL9.ids(':root {', '--brand:', '--bg:', '--text:', '--space:'), 'Define <b>design tokens</b> once on <b>:root</b>. Names starting with two dashes are custom properties.'],
      [FL9.ids('var(--brand); padding', 'color: var(--brand)', 'border-color: var(--brand)'), 'Rules read them with <b>var()</b>. Change --brand to teal, and the button, links and badge all follow at once.', 3800, 'hcx-c9-t0'],
      [FL9.ids('.promo {'), 'Custom properties <b>inherit</b> and can be set on any element. Inside .promo, --brand is orange; everywhere else it stays teal.', 4000, 'hcx-c9-promo'],
      [FL9.ids('.note  {'), 'A <b>fallback</b> goes after the comma: var(--accent, #555555) uses #555555 because --accent is not set.', 3600, 'hcx-c9-t4'],
      [FL9.ids('prefers-color-scheme', ':root { --bg: #10141c'), 'Dark mode is a token swap: when the system prefers dark, override <b>--bg</b> and <b>--text</b>. No component CSS changes.', 4000, 'hcx-c9-pvi'],
      [FL9.ids('[data-theme="light"]'), 'Let the user choose too: an attribute like <b>data-theme="light"</b> on the page overrides the system setting.', 3800],
      [FL9.ids('.card {', '--space:'), 'Spacing works the same way: with --space at 12px, <b>calc(var(--space) * 2)</b> becomes <b>24px</b> everywhere.', 3800, 'hcx-c9-sp'],
      [FL9.ids(':root {'), 'Tokens are the shared language between designers and developers: one name, one value, used everywhere.', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    accessibility: {
      facts: [['WCAG', 'Web Content Accessibility Guidelines from the W3C; level AA is the usual target'],
        ['Contrast (AA)', '4.5:1 for normal text, 3:1 for large text'],
        ['Accessible name', 'What assistive tech announces: from a label, the content, alt or aria-label'],
        [':focus-visible', 'Matches when the browser decides focus should be shown, such as keyboard use'],
        ['aria-describedby', 'Points to extra text that is read after the name, such as a hint or error']],
      pitfalls: ['outline: none on every element with no replacement focus style.',
        'Using colour alone (a red border) to show an error.',
        'alt="image" or the file name as alt text; describe what the image tells the user.',
        'Adding ARIA to fix what a native element would do for free.'],
      uses: ['Public sector, banking and large shops often require WCAG AA in contracts.',
        'In Japan, the national standard JIS X 8341-3 is aligned with WCAG; check the official source for current requirements.',
        'Accessibility also helps everyone: captions in quiet trains, big targets on small phones, clear errors.'],
      interview: [{ q: 'How do you make an icon-only button accessible?', a: 'Use a button element and give it a name: visually hidden text or aria-label, for example aria-label="Close". Mark the icon itself aria-hidden.' },
        { q: 'Grey text #767676 on white: does it pass AA?', a: 'Yes, just: it is about 4.54:1, above 4.5:1 for normal text.' }]
    },
    'positioning-stacking': {
      facts: [['static', 'Normal flow; the default'],
        ['relative', 'Offset visually; keeps its space; becomes an anchor for absolute children'],
        ['absolute', 'Out of flow; placed against the nearest positioned ancestor'],
        ['fixed', 'Placed against the viewport (unless an ancestor has a transform or filter)'],
        ['Stacking context', 'Created by position with z-index, opacity below 1, transform, isolation: isolate and more']],
      pitfalls: ['Forgetting position: relative on the parent, so absolute children fly to the page corner.',
        'Raising z-index to 9999 when the real problem is a parent\'s stacking context.',
        'sticky not sticking because a parent has overflow: hidden or the element has no top value.',
        'Using absolute positioning for whole layouts; it breaks as soon as content changes length.'],
      uses: ['Badges, tooltips and close buttons placed on a card.', 'Sticky table headers and section titles.',
        'Modals and toasts on top layers; the native dialog element shows a modal in the top layer.'],
      interview: [{ q: 'An absolutely positioned tooltip appears in the wrong place. What do you check first?', a: 'Which ancestor is positioned: the tooltip is placed against the nearest ancestor that is not static. Add position: relative to the intended parent.' },
        { q: 'Why can a z-index: 9999 element appear under a z-index: 2 element?', a: 'Because it is inside another stacking context (for example a parent with z-index: 1). Its z-index only orders it inside that parent.' }]
    },
    'custom-properties': {
      facts: [['--name', 'A custom property; case-sensitive; inherits by default'],
        ['var(--x, fallback)', 'Reads the value, or the fallback if it is not set'],
        ['Design token', 'A named design decision: colour, spacing, radius, font size'],
        ['prefers-color-scheme', 'Media feature for the user\'s light or dark system setting'],
        ['@property', 'Registers a custom property with a type, so it can be animated']],
      pitfalls: ['Expecting a variable to work inside a media query condition; @media (min-width: var(--x)) does not work.',
        'Naming tokens by value (--blue) instead of role (--brand); a rebrand makes the name a lie.',
        'Forgetting that a typo in var(--brnad) silently falls back to the inherited or initial value.',
        'Defining dark colours for text but forgetting borders and shadows.'],
      uses: ['Design systems ship tokens that both the design tool and the CSS use.', 'White-label products set a client\'s brand by overriding a few tokens.',
        'Dark mode and high-contrast themes as token sets.'],
      interview: [{ q: 'What is the difference between a Sass variable and a CSS custom property?', a: 'A Sass variable is replaced at build time. A custom property exists in the browser, inherits, can change per element or media query, and can be changed by JavaScript at run time.' },
        { q: 'How would you add dark mode to an existing site?', a: 'Move colours into tokens, set dark values under prefers-color-scheme: dark, and allow a user override with a data-theme attribute saved in localStorage.' }]
    }
  });
})();
