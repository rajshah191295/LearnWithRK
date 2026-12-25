/* UI Design & Design Systems track: Advanced lessons (level 'adv'):
 * accessible components by default, theming (dark mode and brands), governance and versioning.
 * Stage is 800 x 450 px. Notes panel lines are found by fixed keys (notes() rows are [key, text]).
 * Every step paints its full end state; every number on stage comes from the fixed data below, with checks
 * (contrast ratios use the WCAG 2.x formula). People, companies and figures are fictional examples.
 * CSS: advanced.css (every class and id starts with uds3-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="uds3-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var moral = function (id, t) { return I(id, 0, 396, '<span>' + t + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('ui-design-systems adv ' + name + ': no note ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var lum = function (hex) {
    var c = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16) / 255; })
      .map(function (v) { return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  var ratio = function (fg, bg) {
    var x = lum(fg), y = lum(bg);
    return Math.round(100 * (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) / 100;
  };

  var S = [];

  /* ======================= 7. Accessible components ======================= */
  var N7 = notes('a11y', [
    ['h', '# Accessibility built into components'],
    ['once', 'Fix it once in the component → fixed on every screen'],
    ['', ''],
    ['kb', '# Keyboard'],
    ['tab', '- Tab moves through controls in a logical order'],
    ['ring', '- Focus is always visible (a ring with 3:1 contrast)'],
    ['dialog', '- Dialog: focus moves in, stays in, Esc closes, focus returns'],
    ['', ''],
    ['names', '# Names and messages'],
    ['label', '- Every input has a visible, linked label'],
    ['icon', '- Icon-only buttons get a name: aria-label="Close"'],
    ['err', '- Errors: text + icon, linked to the field'],
    ['', ''],
    ['native', '# Native first'],
    ['native1', 'A real <button> brings focus, Enter and Space for free'],
    ['', ''],
    ['test', '# Test'],
    ['test1', 'Automated checks + keyboard pass + screen reader'],
    ['', ''],
    ['take', '# Takeaway'],
    ['take1', 'Accessible by default, so every team gets it free']
  ]);
  /* where each component is used (screens) */
  var A_USES = [['Button', 120], ['Input', 85], ['Dialog', 14]];
  var A_TOTAL = sum(A_USES.map(function (u) { return u[1]; }));
  if (A_TOTAL !== 219) throw new Error('a11y: data');
  /* dialog parts: [id suffix, x, y, w, h] ; focusable order: close, input, cancel, delete */
  var DX = 50, DY = 52;
  var A_F = [[352, 14, 30, 30], [24, 150, 330, 38], [154, 222, 96, 38], [262, 222, 116, 38]].map(function (r) { return [DX + r[0], DY + r[1], r[2], r[3]]; });
  var A_BADGE = ids('uds3-a-n', 4);
  var A_ALL = A_BADGE.concat(['uds3-a-dlg', 'uds3-a-x', 'uds3-a-in', 'uds3-a-c', 'uds3-a-d', 'uds3-a-ring', 'uds3-a-side', 'uds3-a-err', 'uds3-a-page',
    'uds3-a-trig', 'uds3-a-bad', 'uds3-a-good', 'uds3-a-uses', 'uds3-a-moral']);
  var DLG = 'uds3-a-dlg uds3-a-x uds3-a-in uds3-a-c uds3-a-d';
  var ring = function (a, k) {
    var r = A_F[k];
    a.move('uds3-a-ring', r[0] - 5, r[1] - 5);
    a.css('uds3-a-ring', 'width', (r[2] + 10) + 'px');
    a.css('uds3-a-ring', 'height', (r[3] + 10) + 'px');
  };
  S.push({
    level: 'adv', id: 'uids-a11y', title: 'Accessible Components by Default', pillar: 'Accessibility', file: 'a11y.md',
    tag: 'Build keyboard, focus, names and errors <b>into the component</b>, and every screen inherits them.',
    code: N7.code,
    html:
      I('uds3-a-page', 30, 30, '<i></i><i></i><i></i>', { w: 420, h: 352, cls: 'uds3-page hidden' }) +
      I('uds3-a-dlg', DX, DY, '<b>Delete project?</b><p>This removes all 48 files. Type the project name to confirm.</p><label>Project name</label>', { w: 400, h: 280, cls: 'uds3-dlg hidden' }) +
      I('uds3-a-x', A_F[0][0], A_F[0][1], '×', { w: A_F[0][2], h: A_F[0][3], cls: 'uds3-x hidden' }) +
      I('uds3-a-in', A_F[1][0], A_F[1][1], 'sakura-site', { w: A_F[1][2], h: A_F[1][3], cls: 'uds3-in hidden' }) +
      I('uds3-a-c', A_F[2][0], A_F[2][1], 'Cancel', { w: A_F[2][2], h: A_F[2][3], cls: 'uds3-btn uds3-sec hidden' }) +
      I('uds3-a-d', A_F[3][0], A_F[3][1], 'Delete', { w: A_F[3][2], h: A_F[3][3], cls: 'uds3-btn uds3-dan hidden' }) +
      I('uds3-a-err', A_F[1][0], A_F[1][1] + 42, '⚠ The name does not match. Check the spelling.', { w: 340, cls: 'uds3-err hidden' }) +
      A_F.map(function (r, k) { return I(A_BADGE[k], r[0] - 12, r[1] - 12, String(k + 1), { w: 22, h: 22, cls: 'uds3-badge hidden' }); }).join('') +
      I('uds3-a-ring', A_F[0][0] - 5, A_F[0][1] - 5, '', { w: 40, h: 40, cls: 'uds3-ring hidden' }) +
      I('uds3-a-trig', 60, 340, 'Delete project…', { w: 150, h: 34, cls: 'uds3-btn uds3-sec hidden' }) +
      I('uds3-a-side', 480, 52, '', { w: 300, cls: 'card blue uds3-side hidden' }) +
      I('uds3-a-uses', 480, 52, hd('Used on') + A_USES.map(function (u) { return '<div class="uds3-use"><b>' + u[0] + '</b><span>' + u[1] + ' screens</span></div>'; }).join('') +
        '<div class="uds3-use uds3-tot"><b>Total</b><span>' + A_TOTAL + ' screens</span></div>', { w: 300, cls: 'card green hidden' }) +
      I('uds3-a-bad', 40, 80, hd('✗ A div that looks like a button') + '<code>&lt;div class="btn" onclick="save()"&gt;Save&lt;/div&gt;</code>' +
        '<ul><li>No keyboard focus</li><li>Enter and Space do nothing</li><li>Screen readers do not say “button”</li></ul>', { w: 340, cls: 'card red uds3-cmp hidden' }) +
      I('uds3-a-good', 420, 80, hd('✓ A real button') + '<code>&lt;button type="button"&gt;Save&lt;/button&gt;</code>' +
        '<ul><li>Focusable with Tab</li><li>Enter and Space work</li><li>Announced as “Save, button”</li></ul>', { w: 340, cls: 'card green uds3-cmp hidden' }) +
      moral('uds3-a-moral', 'Accessible by default, so every team gets it free'),
    steps: [
      { line: N7.at('h', 'once'), say: 'The Button, Input and Dialog components are used on <b>' + A_TOTAL + ' screens</b>. Fix accessibility once in the component and every one of them improves.', run: function (a) {
        paint(a, A_ALL, DLG + ' uds3-a-uses');
      }, wait: 3800 },
      { line: N7.at('kb', 'tab'), say: '<b>Tab</b> moves focus through the controls in reading order: close, the name field, Cancel, Delete.', run: function (a) {
        ring(a, 0);
        a.text('uds3-a-side', hd('Tab order') + li('Order follows the visual order: top to bottom, left to right.') + li('Shift + Tab goes back.'));
        paint(a, A_ALL, DLG + ' uds3-a-ring uds3-a-side ' + A_BADGE.join(' '));
        [1, 2, 3].forEach(function (k) { a.later(k * 700, function () { ring(a, k); }); });
      }, wait: 4000 },
      { line: N7.at('ring'), say: 'The <b>focus ring</b> must always be visible. Never remove the outline without a clear replacement with at least 3:1 contrast.', run: function (a) {
        ring(a, 1);
        a.text('uds3-a-side', hd('Visible focus') + li('<code>outline: none</code> with no replacement hides where the user is.', 'uds3-warn') +
          li('Design the ring once in the token set: colour, width, offset.', 'uds3-ok'));
        paint(a, A_ALL, DLG + ' uds3-a-ring uds3-a-side');
      }, wait: 3800 },
      { line: N7.at('dialog'), say: 'A <b>dialog</b> moves focus inside when it opens, keeps it inside, closes with <b>Esc</b>, and returns focus to the button that opened it.', run: function (a) {
        ring(a, 0);
        a.text('uds3-a-side', hd('Dialog behaviour') + li('Open → focus moves into the dialog.') + li('Tab stays inside while it is open.') + li('Esc or Cancel closes it.') + li('Focus goes back to “Delete project…”.'));
        paint(a, A_ALL, 'uds3-a-page uds3-a-trig ' + DLG + ' uds3-a-ring uds3-a-side');
        a.send('uds3-a-trig', 'uds3-a-x', 'focus');
      }, wait: 4000 },
      { line: N7.at('names', 'label', 'icon'), say: 'Every control needs a <b>name</b>. The field has a visible, linked label; the × icon button gets <code>aria-label="Close"</code> so screen readers say “Close, button”.', run: function (a) {
        ring(a, 0);
        a.text('uds3-a-side', hd('Accessible names') + li('<code>&lt;label for="pname"&gt;</code> links the label to the field.') + li('<code>&lt;button aria-label="Close"&gt;×&lt;/button&gt;</code>') +
          li('A placeholder is not a label: it disappears while typing.', 'uds3-warn'));
        paint(a, A_ALL, DLG + ' uds3-a-ring uds3-a-side');
      }, wait: 4200 },
      { line: N7.at('err'), say: 'An error is <b>text plus an icon</b>, linked to the field (for example with <code>aria-describedby</code>), so it is seen and also read out.', run: function (a) {
        ring(a, 1);
        a.add('uds3-a-in', 'uds3-bad');
        a.text('uds3-a-side', hd('Errors') + li('Say what is wrong and how to fix it.') + li('Keep the typed text; do not clear the field.') + li('Move focus to the first field with an error.'));
        paint(a, A_ALL, DLG + ' uds3-a-ring uds3-a-err uds3-a-side');
      }, wait: 4000 },
      { line: N7.at('native', 'native1'), say: '<b>Native first</b>: a real button gets focus, Enter and Space and the right role for free. A clickable div gets none of them.', run: function (a) {
        a.rm('uds3-a-in', 'uds3-bad');
        paint(a, A_ALL, 'uds3-a-bad uds3-a-good');
      }, wait: 3800 },
      { line: N7.at('test', 'test1'), say: 'Automated tools find only part of the problems. Add a <b>keyboard-only pass</b> and a <b>screen reader</b> check (such as NVDA or VoiceOver) to every component release.', run: function (a) {
        a.rm('uds3-a-in', 'uds3-bad');
        ring(a, 3);
        a.text('uds3-a-side', hd('Component checklist') + li('✓ Contrast of text and focus ring', 'uds3-ok') + li('✓ Works with keyboard only', 'uds3-ok') +
          li('✓ Name, role and state announced', 'uds3-ok') + li('✓ Target at least 24 × 24 px', 'uds3-ok') + li('✓ “Accessibility” section in the docs', 'uds3-ok'));
        paint(a, A_ALL, DLG + ' uds3-a-ring uds3-a-side');
      }, wait: 4000 },
      { line: N7.at('take', 'take1'), say: 'When the component is accessible by default, product teams get it <b>without extra work</b>, on all ' + A_TOTAL + ' screens.', run: function (a) {
        a.rm('uds3-a-in', 'uds3-bad');
        paint(a, A_ALL, DLG + ' uds3-a-uses uds3-a-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 8. Theming ======================= */
  var N8 = notes('theming', [
    ['h', '# Theme = one set of values for the semantic tokens'],
    ['read', 'Components read only semantic tokens'],
    ['', ''],
    ['dark', '# Dark mode'],
    ['naive', '- Swapping only background and text is not enough'],
    ['fix', '- Remap action colours too, then check contrast again'],
    ['elev', '- Raised surfaces get lighter, not darker'],
    ['', ''],
    ['brand', '# Several brands'],
    ['brand1', 'Same components, a new palette per brand'],
    ['matrix', '2 brands × 2 modes = 4 themes × 3 pairs = 12 checks'],
    ['', ''],
    ['limits', '# Limits'],
    ['may', '✓ Brands may change: colours, font family, corner radius'],
    ['fixed', '✗ Fixed: spacing, sizes, behaviour, focus style'],
    ['', ''],
    ['take', '# Takeaway'],
    ['take1', 'Theme by remapping tokens, and test every theme']
  ]);
  /* themes: [name, surface, text, action, on-action] */
  var TH = [
    ['Aozora · light', '#FFFFFF', '#111827', '#2563EB', '#FFFFFF'],
    ['Aozora · dark (first try)', '#111827', '#F9FAFB', '#2563EB', '#FFFFFF'],
    ['Aozora · dark', '#111827', '#F9FAFB', '#60A5FA', '#111827'],
    ['Midori · light', '#FFFFFF', '#111827', '#15803D', '#FFFFFF'],
    ['Midori · dark', '#111827', '#F9FAFB', '#4ADE80', '#111827']
  ];
  /* three checked pairs per theme: text on surface, action (link) on surface, label on action */
  var TH_R = TH.map(function (t) { return [ratio(t[2], t[1]), ratio(t[3], t[1]), ratio(t[4], t[3])]; });
  var TH_FINAL = [0, 2, 3, 4];
  var TH_CHECKS = TH_FINAL.length * 3;
  if (TH_R[0].join(',') !== '17.74,5.17,5.17' || TH_R[1][1] !== 3.43 || TH_R[2][1] !== 6.98 || TH_R[3][1] !== 5.02 || TH_R[4][1] !== 10.18 ||
    TH_CHECKS !== 12 || TH_FINAL.some(function (k) { return TH_R[k].some(function (r) { return r < 4.5; }); })) throw new Error('theming: data');
  var TH_PAIRS = ['text on surface', 'link on surface', 'label on button'];
  var TH_GRID = ids('uds3-b-g', TH_CHECKS);
  var TH_ALL = TH_GRID.concat(ids('uds3-b-r', 4), ['uds3-b-prev', 'uds3-b-tab', 'uds3-b-side', 'uds3-b-e0', 'uds3-b-e1', 'uds3-b-e2', 'uds3-b-gh', 'uds3-b-may', 'uds3-b-fix', 'uds3-b-moral']);
  var theme = function (a, k) {
    var t = TH[k];
    a.css('uds3-b-prev', '--s', t[1]); a.css('uds3-b-prev', '--x', t[2]); a.css('uds3-b-prev', '--a', t[3]); a.css('uds3-b-prev', '--o', t[4]);
    var r = TH_R[k];
    a.text('uds3-b-tab', hd(t[0]) +
      [['color.surface.default', t[1]], ['color.text.default', t[2]], ['color.action.primary', t[3]], ['color.text.on-action', t[4]]].map(function (row) {
        return '<div class="uds3-trow"><i style="background:' + row[1] + '"></i><code>' + row[0] + '</code><span>' + row[1] + '</span></div>';
      }).join('') +
      '<div class="uds3-checks">' + TH_PAIRS.map(function (p, j) {
        return '<span class="' + (r[j] >= 4.5 ? 'uds3-pass' : 'uds3-fail') + '">' + p + ' <b>' + r[j] + ':1</b></span>';
      }).join('') + '</div>');
  };
  var TH_VIEW = 'uds3-b-prev uds3-b-tab';
  S.push({
    level: 'adv', id: 'uids-theming', title: 'Theming: Dark Mode and Several Brands', pillar: 'Theming', file: 'theming.md',
    tag: 'A theme <b>remaps semantic tokens</b>; the components never change, but every theme is tested.',
    code: N8.code,
    html:
      I('uds3-b-prev', 40, 52, '<div class="uds3-bar"><b>Aozora Pay</b></div><div class="uds3-body"><h4>Your balance</h4><p>¥128,400 available</p>' +
        '<span class="uds3-link">View history</span><span class="uds3-pbtn">Send money</span></div>', { w: 300, h: 260, cls: 'uds3-prev hidden' }) +
      I('uds3-b-tab', 370, 52, '', { w: 400, cls: 'card gray uds3-tab hidden' }) +
      I('uds3-b-side', 370, 52, '', { w: 400, cls: 'card purple uds3-side hidden' }) +
      [['#111827', 'page · 0'], ['#1F2937', 'card · 1'], ['#374151', 'menu · 2']].map(function (e, k) {
        return I('uds3-b-e' + k, 50 + k * 50, 60 + k * 50, '<span>' + e[1] + '</span><small>' + e[0] + '</small>', { w: 230, h: 150, cls: 'uds3-elev hidden', style: 'background:' + e[0] + ';' });
      }).join('') +
      I('uds3-b-gh', 60, 56, '<span></span>' + TH_PAIRS.map(function (p) { return '<span>' + p + '</span>'; }).join(''), { w: 680, cls: 'uds3-gh hidden' }) +
      TH_GRID.map(function (id, k) {
        var t = Math.floor(k / 3), j = k % 3;
        return I(id, 260 + j * 160, 96 + t * 62, TH_R[TH_FINAL[t]][j] + ':1', { w: 140, h: 46, cls: 'uds3-cell hidden' });
      }).join('') +
      TH_FINAL.map(function (k, t) { return I('uds3-b-r' + t, 60, 96 + t * 62, TH[k][0], { w: 190, h: 46, cls: 'uds3-rl hidden' }); }).join('') +
      I('uds3-b-may', 40, 70, hd('✓ Brands may change') + li('Palette colours (through semantic tokens)') + li('Font family') + li('Corner radius'), { w: 340, cls: 'card green hidden' }) +
      I('uds3-b-fix', 420, 70, hd('✗ Stays the same') + li('Spacing and sizes') + li('Component behaviour') + li('Focus style and target size'), { w: 340, cls: 'card red hidden' }) +
      moral('uds3-b-moral', 'Theme by remapping tokens, and test every theme'),
    steps: [
      { line: N8.at('h', 'read'), say: 'The Aozora Pay screen reads only <b>semantic tokens</b>. A theme is just one set of values for them.', run: function (a) {
        theme(a, 0);
        paint(a, TH_ALL, TH_VIEW);
      }, wait: 3800 },
      { line: N8.at('dark', 'naive'), say: 'A first dark theme swaps only background and text. The link stays <b>#2563EB</b>: on dark grey that is ' + TH_R[1][1] + ':1, which <b>fails</b>.', run: function (a) {
        theme(a, 1);
        paint(a, TH_ALL, TH_VIEW);
        a.flash('uds3-b-tab', 'shake');
      }, wait: 4000 },
      { line: N8.at('fix'), say: 'The fix remaps <b>color.action.primary</b> to a lighter blue in dark mode, and the button label to dark text: ' + TH_R[2][1] + ':1, a pass.', run: function (a) {
        theme(a, 2);
        paint(a, TH_ALL, TH_VIEW);
      }, wait: 4000 },
      { line: N8.at('elev'), say: 'In dark mode, shadows are hard to see. Show <b>elevation</b> with lighter surfaces: the higher the layer, the lighter its grey.', run: function (a) {
        a.text('uds3-b-side', hd('Elevation in dark mode') + li('Page → card → menu: each level a step lighter.') + li('Avoid pure black (#000000) with pure white text; it can feel harsh.') + li('Keep surfaces as tokens too: surface.raised, surface.overlay.'));
        paint(a, TH_ALL, 'uds3-b-e0 uds3-b-e1 uds3-b-e2 uds3-b-side');
      }, wait: 4000 },
      { line: N8.at('brand', 'brand1'), say: 'A second brand, <b>Midori</b>, reuses every component with a green palette. White on #15803D is ' + TH_R[3][2] + ':1.', run: function (a) {
        theme(a, 3);
        paint(a, TH_ALL, TH_VIEW);
      }, wait: 3800 },
      { line: N8.at('brand1'), say: 'Midori dark uses a light green <b>#4ADE80</b> with dark label text: ' + TH_R[4][1] + ':1.', run: function (a) {
        theme(a, 4);
        paint(a, TH_ALL, TH_VIEW);
      }, wait: 3600 },
      { line: N8.at('matrix'), say: '2 brands × 2 modes = 4 themes, each with 3 key pairs: <b>' + TH_CHECKS + ' contrast checks</b> that run automatically on every token change.', run: function (a) {
        paint(a, TH_ALL, TH_GRID.join(' ') + ' uds3-b-gh uds3-b-r0 uds3-b-r1 uds3-b-r2 uds3-b-r3');
        TH_GRID.forEach(function (id, k) { a.later(k * 90, function () { a.flash(id); }); });
      }, wait: 4000 },
      { line: N8.at('limits', 'may', 'fixed'), say: 'Set <b>limits</b>: brands may change colours, font and radius, but spacing, sizes, behaviour and focus stay the same, or the system splits apart.', run: function (a) {
        paint(a, TH_ALL, 'uds3-b-may uds3-b-fix');
      }, wait: 4000 },
      { line: N8.at('take', 'take1'), say: 'Theme by <b>remapping tokens</b>, never by forking components, and test every theme like a release.', run: function (a) {
        theme(a, 2);
        paint(a, TH_ALL, TH_VIEW + ' uds3-b-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 9. Governance ======================= */
  var N9 = notes('governance', [
    ['h', '# A design system is a product with users'],
    ['drift', 'No care → teams detach, override and drift apart'],
    ['', ''],
    ['model', '# Team models'],
    ['models', 'Central team · federated (teams contribute) · hybrid'],
    ['', ''],
    ['flow', '# Contribution'],
    ['flow1', 'Propose → review → build → document → release'],
    ['', ''],
    ['ver', '# Semantic versioning'],
    ['patch', '- 3.4.1 → 3.4.2 patch: a bug fix'],
    ['minor', '- 3.4.2 → 3.5.0 minor: a new feature, nothing breaks'],
    ['major', '- 3.5.0 → 4.0.0 major: a breaking change'],
    ['dep', '- Deprecate first, give a migration guide, remove later'],
    ['', ''],
    ['metric', '# Measure'],
    ['adopt', 'Adoption = system instances ÷ all UI instances'],
    ['', ''],
    ['take', '# Takeaway'],
    ['take1', 'Version it, measure it, and make contributing easy']
  ]);
  /* [team, design-system instances, all UI instances] */
  var G_TEAMS = [['Checkout', 410, 460], ['Search', 300, 400], ['Account', 150, 300], ['Admin', 90, 300]];
  var G_PCT = G_TEAMS.map(function (t) { return Math.round(100 * t[1] / t[2]); });
  var G_ALL_DS = sum(G_TEAMS.map(function (t) { return t[1]; })), G_ALL_UI = sum(G_TEAMS.map(function (t) { return t[2]; }));
  var G_TOTAL = Math.round(100 * G_ALL_DS / G_ALL_UI), G_TARGET = 80;
  if (G_PCT.join(',') !== '89,75,50,30' || G_ALL_DS !== 950 || G_ALL_UI !== 1460 || G_TOTAL !== 65) throw new Error('governance: data');
  var G_BARS = ids('uds3-c-b', 4), G_LABS = ids('uds3-c-l', 4), G_FLOW = ids('uds3-c-f', 5), G_VER = ids('uds3-c-v', 4), G_MOD = ids('uds3-c-m', 3);
  var G_ALL = G_BARS.concat(G_LABS, G_FLOW, G_VER, G_MOD, ['uds3-c-h', 'uds3-c-tgt', 'uds3-c-tot', 'uds3-c-side', 'uds3-c-dep', 'uds3-c-doc', 'uds3-c-moral']);
  var G_BX = 160, G_BW = 420;
  var G_CHART = G_BARS.concat(G_LABS).join(' ') + ' uds3-c-h uds3-c-tot';
  var G_STEPS = [['Propose', 'issue + use case', 'gray'], ['Review', 'is it reusable?', 'blue'], ['Build', 'design + code', 'purple'], ['Document', 'usage, a11y', 'amber'], ['Release', 'changelog', 'green']];
  var G_VERS = [['3.4.1', 'today', 'gray'], ['3.4.2', 'patch · focus ring fix', 'green'], ['3.5.0', 'minor · new “link” variant', 'blue'], ['4.0.0', 'major · old prop removed', 'red']];
  S.push({
    level: 'adv', id: 'uids-governance', title: 'Keeping a Design System Healthy', pillar: 'Governance', file: 'governance.md',
    tag: 'A design system lives only if it is <b>versioned, measured and easy to contribute to</b>.',
    code: N9.code,
    html:
      I('uds3-c-h', 40, 50, 'Adoption by team (system instances ÷ all UI instances)', { w: 720, cls: 'uds3-cap hidden' }) +
      G_TEAMS.map(function (t, k) {
        return I(G_LABS[k], 40, 90 + k * 52, t[0], { w: 110, h: 36, cls: 'uds3-blab hidden' }) +
          I(G_BARS[k], G_BX, 90 + k * 52, '<span>' + G_PCT[k] + '%</span><small>' + t[1] + ' / ' + t[2] + '</small>',
            { w: Math.round(G_BW * G_PCT[k] / 100), h: 36, cls: 'uds3-gbar ' + (G_PCT[k] >= G_TARGET ? 'green' : G_PCT[k] >= 60 ? 'amber' : 'red') + ' hidden' });
      }).join('') +
      I('uds3-c-tgt', G_BX + Math.round(G_BW * G_TARGET / 100) - 1, 80, '<span>target ' + G_TARGET + '%</span>', { w: 2, h: 210, cls: 'uds3-tgt hidden' }) +
      I('uds3-c-tot', 40, 312, 'Overall: ' + G_ALL_DS + ' ÷ ' + G_ALL_UI + ' = <b>' + G_TOTAL + '%</b>', { w: 540, cls: 'uds3-formula hidden' }) +
      I('uds3-c-side', 470, 60, '', { w: 300, cls: 'card blue uds3-side hidden' }) +
      [['Central', 'One team builds everything', 'blue'], ['Federated', 'Product teams contribute; a small core reviews', 'green'], ['Hybrid', 'A core team plus contributors', 'purple']].map(function (m, k) {
        return I(G_MOD[k], 40 + k * 250, 110, hd(m[0]) + '<p>' + m[1] + '</p>', { w: 220, h: 140, cls: 'card ' + m[2] + ' uds3-mod hidden' });
      }).join('') +
      G_STEPS.map(function (s, k) {
        return I(G_FLOW[k], 24 + k * 154, 150, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 136, h: 74, cls: 'uds3-node ' + s[2] + ' hidden' });
      }).join('') +
      G_VERS.map(function (v, k) {
        return I(G_VER[k], 30 + k * 190, 110, '<b>' + v[0] + '</b><small>' + v[1] + '</small>', { w: 170, h: 84, cls: 'uds3-node ' + v[2] + ' hidden' });
      }).join('') +
      I('uds3-c-dep', 40, 230, '', { w: 720, cls: 'card amber uds3-side hidden' }) +
      I('uds3-c-doc', 40, 60, hd('Button · docs page') + '<div class="uds3-tabs"><span>Usage</span><span>Do / Don’t</span><span>Props</span><span>Accessibility</span><span>Changelog</span></div>' +
        '<div class="uds3-dd"><b>Do</b> use one primary button per view.</div><div class="uds3-dd uds3-dn"><b>Don’t</b> use a button to link to another page.</div>', { w: 400, cls: 'card gray hidden' }) +
      moral('uds3-c-moral', 'Version it, measure it, and make contributing easy'),
    steps: [
      { line: N9.at('h', 'drift'), say: 'One year in, teams use the system very differently: Checkout <b>' + G_PCT[0] + '%</b>, Admin only <b>' + G_PCT[3] + '%</b>. The rest is detached or home-made UI.', run: function (a) {
        paint(a, G_ALL, G_CHART);
      }, wait: 3800 },
      { line: N9.at('model', 'models'), say: 'Who builds the system? A <b>central</b> team, a <b>federated</b> model where product teams contribute, or a <b>hybrid</b> of both.', run: function (a) {
        paint(a, G_ALL, G_MOD.join(' '));
      }, wait: 3800 },
      { line: N9.at('flow', 'flow1'), say: 'A clear <b>contribution flow</b> turns “we built our own” into “we added it to the system”.', run: function (a) {
        paint(a, G_ALL, G_FLOW.join(' '));
        range(4).forEach(function (k) { a.later(k * 450, function () { a.send(G_FLOW[k], G_FLOW[k + 1], '▪'); }); });
      }, wait: 4000 },
      { line: N9.at('ver', 'patch', 'minor'), say: '<b>Semantic versioning</b> tells teams how risky an update is: a patch fixes a bug, a minor adds something new, and nothing breaks.', run: function (a) {
        paint(a, G_ALL, G_VER.slice(0, 3).join(' '));
      }, wait: 3800 },
      { line: N9.at('major'), say: 'A <b>major</b> version (4.0.0) may break things, for example removing an old prop. Teams must plan time to upgrade.', run: function (a) {
        paint(a, G_ALL, G_VER.join(' '));
        a.flash(G_VER[3]);
      }, wait: 3800 },
      { line: N9.at('dep'), say: '<b>Deprecate before you remove</b>: warn in 3.5, publish a migration guide (and a script if you can), remove only in 4.0.', run: function (a) {
        a.text('uds3-c-dep', hd('Deprecation path') + li('3.5.0 · old prop still works, shows a warning in the console and in the design tool') +
          li('Migration guide: before / after code, what to check') + li('4.0.0 · removed, after the announced window'));
        paint(a, G_ALL, G_VER.join(' ') + ' uds3-c-dep');
      }, wait: 4000 },
      { line: N9.at('metric', 'adopt'), say: 'Measure <b>adoption</b> = system instances ÷ all UI instances. Overall: ' + G_ALL_DS + ' ÷ ' + G_ALL_UI + ' = <b>' + G_TOTAL + '%</b>, against a target of ' + G_TARGET + '%.', run: function (a) {
        paint(a, G_ALL, G_CHART + ' uds3-c-tgt');
        a.flash('uds3-c-tot');
      }, wait: 4000 },
      { line: N9.at('h'), say: 'Treat the system like a <b>product</b>: a docs page per component, a changelog, office hours, and a short path from request to release.', run: function (a) {
        a.text('uds3-c-side', hd('Health signals') + li('Adoption per team, every month') + li('Detached or overridden instances') + li('Days from request to release') + li('Open issues and questions'));
        paint(a, G_ALL, 'uds3-c-doc uds3-c-side');
      }, wait: 4000 },
      { line: N9.at('take', 'take1'), say: '<b>Version</b> it, <b>measure</b> it, and make <b>contributing</b> easy; then teams choose the system because it is the fastest way.', run: function (a) {
        paint(a, G_ALL, G_CHART + ' uds3-c-tgt uds3-c-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'uids-a11y': {
      facts: [['WCAG 2.2', 'The W3C accessibility guidelines (2023); most rules apply at levels A and AA'],
        ['Focus visible (2.4.7)', 'Keyboard focus must be visible on every control'],
        ['Name, role, value (4.1.2)', 'Controls expose a name, a role and their state to assistive tech'],
        ['First rule of ARIA', 'If a native HTML element does the job, use it instead of adding ARIA to a div']],
      pitfalls: ['Removing the browser focus outline for looks and never adding a replacement.',
        'Using placeholder text as the only label.',
        'Trusting an automated scan alone: it cannot judge focus order, meaning or names.'],
      uses: ['An “Accessibility” section on each component page: keyboard keys, roles, tested screen readers.',
        'Release checklists that include a keyboard-only pass for new components.'],
      interview: [{ q: 'What must an accessible modal dialog do?', a: 'Move focus into the dialog when it opens, keep Tab inside it, close with Esc and a visible button, give it a name (its heading), and return focus to the control that opened it.' },
        { q: 'Why is accessibility more efficient in a design system?', a: 'Each fix is made once in a shared component and reaches every screen that uses it, instead of being repeated by every team.' }]
    },
    'uids-theming': {
      facts: [['Theme', 'A full set of values for the semantic tokens (light, dark, a brand)'],
        ['Mode', 'A variation of one theme, such as light or dark'],
        ['prefers-color-scheme', 'A CSS media feature that tells you if the user asked the system for light or dark'],
        ['Elevation in dark UI', 'Higher layers use lighter surfaces, because shadows barely show on dark backgrounds']],
      pitfalls: ['Inverting colours automatically and never checking the contrast of links and buttons.',
        'Letting each brand fork the components, so fixes must be made several times.',
        'Forgetting images, charts and illustrations that look wrong on dark backgrounds.'],
      uses: ['A white-label product sold to several clients, each with its own palette.',
        'Light and dark modes generated from one token source with automatic contrast checks.'],
      interview: [{ q: 'How do you add dark mode to an existing design system?', a: 'Make sure components read semantic tokens only, create a dark set of values for those tokens, re-check every key contrast pair, adjust elevation and imagery, and let users follow the system setting or choose.' },
        { q: 'What should a brand be allowed to change?', a: 'Things that carry identity, like palette, font family and radius. Keep spacing, sizes, behaviour and focus styles fixed, so the components stay usable and maintainable.' }]
    },
    'uids-governance': {
      facts: [['Semantic versioning', 'MAJOR.MINOR.PATCH: breaking change · new backwards-compatible feature · bug fix'],
        ['Deprecation', 'Marking something as “will be removed”, with a warning and a migration path'],
        ['Adoption', 'Share of UI built from system components, measured per team over time'],
        ['Federated model', 'Product teams contribute components; a small core team reviews and maintains']],
      pitfalls: ['Shipping breaking changes in a minor release, so teams stop trusting updates.',
        'A system team that says “no” to every request, so teams build their own.',
        'Measuring only how many components exist instead of how much they are used.'],
      uses: ['A monthly adoption report per product team for leadership.',
        'Codemods or search-and-replace scripts that move teams to a new major version.'],
      interview: [{ q: 'A team keeps detaching your components. What do you do?', a: 'Talk to them first: find out what is missing, look at the overrides to see the real need, then add a variant, fix the component, or document why the existing one fits. Track detached instances over time.' },
        { q: 'When is a change “major” in a design system?', a: 'When an existing use can break or look different without the team changing anything: removing or renaming a prop, changing default behaviour, or removing a token.' }]
    }
  });
})();
