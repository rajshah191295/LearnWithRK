/* Figma for Developers track: Foundations lessons (level 'core'): frames and layers, inspecting a design,
 * icons and image export. Stage is 800 x 450 px; the right panel is a NOTES panel.
 * Notes rows are [key, text]; steps find their lines by key (at('k1', 'k2')), so translations never drift.
 * Every step paints its full end state: `when` lists the steps each item is visible in, and view(a, k)
 * sets every class and text for step k, so jumping lands on the same picture as playback.
 * Shared pieces are fgd-* (core.css); this level's pieces are fgd1-*.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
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
      level: 'core', id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag, code: o.n.code, html: o.html,
      steps: o.steps.map(function (st, k) {
        return {
          line: st.line, say: st.say, wait: st.wait || 3400,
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

  /* ======================= 1. Frames, Layers and the Canvas ======================= */
  var frN = notes('fd-frames', [
    ['h1', '# Frames, Layers and the Canvas'],
    ['p1', 'A file has pages; each page is a canvas'],
    ['p2', 'Screens and parts live inside frames'],
    ['s1', ''],
    ['h2', '# The layers panel'],
    ['p3', '- Indent = nesting (parent and children)'],
    ['p4', '- Higher in the list = drawn on top'],
    ['s2', ''],
    ['h3', '# Frame or group?'],
    ['p5', '- Frame: own size, fill, clip, auto layout'],
    ['p6', '- Group: only wraps children, no box'],
    ['s3', ''],
    ['h4', '# Read it like the DOM'],
    ['p7', '- Frames often become elements'],
    ['p8', '- Bad names (Ellipse 4) hide the meaning'],
    ['p9', '- Hidden layers are not part of the design'],
    ['s4', ''],
    ['h5', '# Takeaway'],
    ['p10', '- Use the tree as a guide, then decide']
  ]);
  /* [layer name, icon, indent, becomes an HTML element?] */
  var LAYERS = [
    ['ProfileCard', '▣', 0, true], ['Ellipse 4', '○', 1, true], ['Info', '⊡', 1, false], ['Name', 'T', 2, true],
    ['Role', 'T', 2, true], ['Button', '▣', 1, true], ['Label', 'T', 2, false], ['Old badge', '◌', 1, false]
  ];
  var FR_W = 320, FR_H = 420;
  var FR_EL = LAYERS.filter(function (l) { return l[3]; }).length;
  if (LAYERS.length !== 8 || FR_EL !== 5) throw new Error('fd-frames: data drifted');
  var frRows = LAYERS.map(function (l, k) {
    return '<div class="fgd-row' + (l[2] ? ' fgd1-ind' + l[2] : '') + '" id="fgd1-fr-l' + k + '"><i>' + l[1] + '</i><span id="fgd1-fr-n' + k + '">' + l[0] + '</span></div>';
  }).join('');
  var HTML_LINES = ['&lt;article class="card"&gt;', '  &lt;img class="avatar"&gt;', '  &lt;h3&gt;Ren Sato&lt;/h3&gt;', '  &lt;p&gt;Product designer&lt;/p&gt;', '  &lt;button&gt;Follow&lt;/button&gt;', '&lt;/article&gt;'];
  /* which layer row each HTML line comes from */
  var LINE_OF = [0, 1, 3, 4, 5];
  lesson({
    id: 'fd-frames', title: 'Frames, Layers and the Canvas', pillar: 'Structure', file: 'frames.md',
    tag: 'Read the <b>layers panel</b> like a DOM tree: frames, groups and names tell you what to build.',
    n: frN,
    html:
      I('fgd1-fr-cv', 20, 20, '<span class="region-l">Page: Profile</span>', { w: 250, h: 360, cls: 'region hidden' }) +
      I('fgd1-fr-card', 45, 72, '<span class="fgd-flabel">ProfileCard</span><div class="fgd1-pc"><i class="fgd1-av"></i><b>Ren Sato</b><small>Product designer</small>' +
        '<span class="fgd1-bt">Follow</span><span class="fgd1-ghost" id="fgd1-fr-ghost">NEW</span></div>', { w: 200, h: 290, cls: 'fgd-art hidden' }) +
      I('fgd1-fr-dim', 104, 368, FR_W + ' × ' + FR_H, { cls: 'fgd-dim hidden' }) +
      I('fgd1-fr-lp', 290, 20, '<div class="hd">Layers</div>' + frRows, { w: 235, cls: 'card gray hidden' }) +
      I('fgd1-fr-why', 290, 318, '<div class="fgd-note amber"><b>Group</b>: a wrapper, no box of its own</div>' +
        '<div class="fgd-note blue"><b>Frame</b>: size, fill, clip, auto layout</div>', { w: 250, cls: 'hidden' }) +
      I('fgd1-fr-html', 548, 42, '<div class="hd">HTML you might write</div><div class="fgd-code">' + lines('fgd1-fr-h', HTML_LINES) + '</div>', { w: 236, cls: 'card green hidden' }) +
      I('fgd1-fr-tally', 548, 250, '<div class="fgd1-tally">' + LAYERS.length + ' layers → ' + FR_EL + ' elements</div>' +
        '<div class="fgd-note">The group and the label need no element; the hidden badge is skipped.</div>', { w: 236, cls: 'card purple hidden' }) +
      moral('fgd1-fr-moral', 'Read the tree like the DOM, then decide what each layer is'),
    when: {
      'fgd1-fr-cv': [0], 'fgd1-fr-card': [0], 'fgd1-fr-dim': [1], 'fgd1-fr-lp': [2], 'fgd1-fr-why': [3],
      'fgd1-fr-html': [5], 'fgd1-fr-tally': [7], 'fgd1-fr-moral': [8]
    },
    view: function (a, k) {
      cls(a, 'fgd1-fr-card', 'fgd-sel', k >= 1);
      a.text('fgd1-fr-n1', k >= 4 ? 'Avatar' : 'Ellipse 4');
      LAYERS.forEach(function (l, i) {
        var id = 'fgd1-fr-l' + i, t = null;
        if (k === 2 && i === 0) t = 'blue';
        if (k >= 3 && i === 2) t = 'amber';
        if (k >= 3 && (i === 5 || i === 0)) t = 'blue';
        if (k === 4 && i === 1) t = 'red';
        if (k >= 5 && l[3]) t = 'green';
        if (k >= 6 && i === 7) t = 'red';
        tone(a, id, t);
        cls(a, id, 'fgd-gone', (k >= 5 && (i === 2 || i === 6)) || (k >= 6 && i === 7));
      });
      HTML_LINES.forEach(function (t, i) { cls(a, 'fgd1-fr-h' + i, 'fgd-on', k >= 5 && i < LINE_OF.length); });
      cls(a, 'fgd1-fr-ghost', 'fgd-sel', k === 6);
    },
    steps: [
      { line: frN.at('h1', 'p1', 'p2'), say: 'A Figma file has <b>pages</b>, and each page is an endless canvas. Screens and parts are drawn inside <b>frames</b>.' },
      { line: frN.at('p2'), say: 'Click the card and Figma shows its real size: <b>' + FR_W + ' × ' + FR_H + '</b>. The drawing here is scaled down; the numbers are what you build.', fx: function (a) { a.flash('fgd1-fr-dim'); } },
      { line: frN.at('h2', 'p3', 'p4'), say: 'The <b>layers panel</b> is a tree. Indent means nesting, and a layer higher in the list is drawn on top of the ones below it.', fx: function (a) { a.flash('fgd1-fr-lp'); } },
      { line: frN.at('h3', 'p5', 'p6'), say: '<b>Info</b> is a group: it only wraps two texts. <b>Button</b> is a frame: it has its own size, fill and padding, like a real box.', wait: 3800 },
      { line: frN.at('p8'), say: 'A layer called <b>Ellipse 4</b> tells you nothing. Ask for clear names, or rename it in your notes: here it is the <b>Avatar</b>.', fx: function (a) { a.flash('fgd1-fr-l1'); } },
      { line: frN.at('h4', 'p7'), say: 'Now map the tree to <b>HTML</b>. Most frames and texts become elements; the group <b>Info</b> and the button label do not need one.', wait: 3800 },
      { line: frN.at('p9'), say: 'The <b>Old badge</b> layer is hidden (eye icon off). It is a leftover, not part of the design, so you skip it.', fx: function (a) { a.flash('fgd1-fr-l7'); } },
      { line: frN.at('p7', 'p9'), say: LAYERS.length + ' layers become only <b>' + FR_EL + ' elements</b>. The tree is a strong hint, not a rule you copy one to one.', fx: function (a) { a.flash('fgd1-fr-tally'); } },
      { line: frN.at('h5', 'p10'), say: 'Read the tree like the DOM, then <b>decide</b> what each layer really is.' }
    ]
  });

  /* ======================= 2. Inspecting Spacing, Size and Type ======================= */
  var spN = notes('fd-inspect', [
    ['h1', '# Inspecting Spacing, Size and Type'],
    ['p1', 'Select a layer to see its size'],
    ['p2', 'Hold Alt (Option on Mac) and hover'],
    ['p3', 'to see the distance to other layers'],
    ['s1', ''],
    ['h2', '# What to read'],
    ['p4', '- Size, padding, gap to neighbours'],
    ['p5', '- Fill, border, radius, shadow'],
    ['p6', '- Font, weight, size, line height'],
    ['s2', ''],
    ['h3', '# Turn it into CSS'],
    ['p7', '- px to rem: divide by 16 (the usual base)'],
    ['p8', '- Line height: 24 px / 16 px = 1.5'],
    ['p9', '- Match values to your spacing scale'],
    ['s3', ''],
    ['h4', '# Watch out'],
    ['p10', '- 175.53 px is a hug width, not a spec'],
    ['p11', '- Ask when a value is off the scale']
  ]);
  var BASE = 16, PAD_Y = 12, PAD_X = 24, RADIUS = 8, FONT = 16, LH = 24, TEXT_W = 128, GAP = 16, SC = 1.5;
  var BTN_W = TEXT_W + 2 * PAD_X, BTN_H = LH + 2 * PAD_Y;
  var rem = function (px) { return (px / BASE) + 'rem'; };
  if (BTN_W !== 176 || BTN_H !== 48 || rem(PAD_Y) !== '0.75rem' || rem(PAD_X) !== '1.5rem' || LH / FONT !== 1.5) throw new Error('fd-inspect: data drifted');
  var IN_Y = 60, IN_H = 44 * SC, BT_Y = IN_Y + IN_H + GAP * SC;
  var CSS_LINES = ['.btn {', '  padding: ' + rem(PAD_Y) + ' ' + rem(PAD_X) + ';', '  border-radius: ' + rem(RADIUS) + ';',
    '  background: var(--color-brand);', '  font: 600 ' + rem(FONT) + '/' + (LH / FONT) + ' Inter;', '}'];
  lesson({
    id: 'fd-inspect', title: 'Inspecting Spacing, Size and Type', pillar: 'Inspect', file: 'inspect.md',
    tag: 'Measure with <b>Alt + hover</b>, read the type, and turn pixels into <b>rem</b> and your spacing scale.',
    n: spN,
    html:
      I('fgd1-sp-in', 30, IN_Y, '<span class="fgd-flabel">Input</span>Work email', { w: 360, h: IN_H, cls: 'fgd-art fgd1-input hidden' }) +
      I('fgd1-sp-bt', 30, BT_Y, '<span class="fgd-flabel">Button / Primary</span>Book a demo', { w: BTN_W * SC, h: BTN_H * SC, cls: 'fgd1-btn hidden' }) +
      I('fgd1-sp-dim', 30 + BTN_W * SC / 2 - 34, BT_Y + BTN_H * SC + 10, BTN_W + ' × ' + BTN_H, { cls: 'fgd-dim hidden' }) +
      I('fgd1-sp-mt', 30 + BTN_W * SC / 2 + 70, BT_Y, '<b>' + PAD_Y + '</b>', { h: PAD_Y * SC, cls: 'fgd-mv hidden' }) +
      I('fgd1-sp-ml', 30, BT_Y + BTN_H * SC / 2 - 5, '<b>' + PAD_X + '</b>', { w: PAD_X * SC, cls: 'fgd-mh hidden' }) +
      I('fgd1-sp-mg', 330, IN_Y + IN_H, '<b>' + GAP + '</b>', { h: GAP * SC, cls: 'fgd-mv hidden' }) +
      I('fgd1-sp-spec', 430, 40, '<div class="hd">Inspect</div>' +
        '<div class="field" id="fgd1-sp-f0"><i>Size</i><b>' + BTN_W + ' × ' + BTN_H + '</b></div>' +
        '<div class="field" id="fgd1-sp-f1"><i>Padding</i><b>' + PAD_Y + ' · ' + PAD_X + '</b></div>' +
        '<div class="field" id="fgd1-sp-f2"><i>Radius · Fill</i><b>' + RADIUS + ' · color/brand</b></div>' +
        '<div class="field" id="fgd1-sp-f3"><i>Type</i><b>Inter 600 · ' + FONT + '/' + LH + '</b></div>', { w: 350, cls: 'card blue fgd1-spec hidden' }) +
      I('fgd1-sp-css', 430, 232, '<div class="hd">CSS (base ' + BASE + ' px)</div><div class="fgd-code">' + lines('fgd1-sp-c', CSS_LINES) + '</div>', { w: 350, cls: 'card green hidden' }) +
      I('fgd1-sp-dec', 30, 316, '<span class="fgd-tag red">W 175.53</span> <span class="fgd-note">came from the text; build hug width</span>', { w: 380, cls: 'hidden' }) +
      moral('fgd1-sp-moral', 'Measure, convert to your scale, never copy decimals'),
    when: {
      'fgd1-sp-in': [0], 'fgd1-sp-bt': [0], 'fgd1-sp-dim': [0], 'fgd1-sp-mt': [1], 'fgd1-sp-ml': [1], 'fgd1-sp-mg': [2],
      'fgd1-sp-spec': [3], 'fgd1-sp-css': [5], 'fgd1-sp-dec': [7], 'fgd1-sp-moral': [8]
    },
    view: function (a, k) {
      cls(a, 'fgd1-sp-bt', 'fgd-sel', k <= 1 || k >= 3);
      cls(a, 'fgd1-sp-in', 'fgd-sel', k === 2);
      [0, 1, 2, 3].forEach(function (i) { cls(a, 'fgd1-sp-f' + i, 'fgd-sel', (k === 3 && i < 3) || (k === 4 && i === 3)); });
      CSS_LINES.forEach(function (t, i) { cls(a, 'fgd1-sp-c' + i, 'fgd-on', (k === 5 && (i === 1 || i === 2)) || (k === 6 && i === 4)); });
    },
    steps: [
      { line: spN.at('h1', 'p1'), say: 'Select the button and Figma shows its size: <b>' + BTN_W + ' × ' + BTN_H + '</b>. That is the first fact you need.' },
      { line: spN.at('p2', 'p3'), say: 'Hold <b>Alt</b> (Option on Mac) and hover over the layer inside. Red lines show the padding: <b>' + PAD_Y + '</b> top and bottom, <b>' + PAD_X + '</b> left and right.', wait: 3800 },
      { line: spN.at('p4'), say: 'Hover the input with Alt still held: the <b>gap</b> between the two is <b>' + GAP + ' px</b>. Gaps matter as much as sizes.' },
      { line: spN.at('h2', 'p4', 'p5'), say: 'The inspect panel lists size, padding, radius <b>' + RADIUS + '</b> and the fill. Here the fill is a variable, <b>color/brand</b>, not a raw hex code.', wait: 3800 },
      { line: spN.at('p6'), say: 'Typography: Inter, weight 600, size <b>' + FONT + '</b>, line height <b>' + LH + '</b>. Check the check: ' + LH + ' + ' + PAD_Y + ' × 2 = ' + BTN_H + ', the button height.', wait: 3800 },
      { line: spN.at('h3', 'p7'), say: 'Now write CSS. With a base of ' + BASE + ' px, padding ' + PAD_Y + ' and ' + PAD_X + ' becomes <b>' + rem(PAD_Y) + ' ' + rem(PAD_X) + '</b>.' },
      { line: spN.at('p8'), say: 'Line height works best without a unit: ' + LH + ' ÷ ' + FONT + ' = <b>' + (LH / FONT) + '</b>, so it scales if the font size changes.' },
      { line: spN.at('h4', 'p9', 'p10', 'p11'), say: 'A width like <b>175.53</b> came from the text, not from a decision. Build a hug width, and ask when a value is off your scale.', wait: 3800 },
      { line: spN.at('h4'), say: '<b>Measure</b>, convert to your scale, and never copy decimals blindly.' }
    ]
  });

  /* ======================= 3. Icons, Images and Export ======================= */
  var exN = notes('fd-export', [
    ['h1', '# Icons, Images and Export'],
    ['p1', 'Not everything you see should be a file'],
    ['s1', ''],
    ['h2', '# Three choices per layer'],
    ['p2', '- Vector (icon, logo): export SVG'],
    ['p3', '- Photo: PNG, JPG or WebP at 1x and 2x'],
    ['p4', '- Shapes, shadows: build them in CSS'],
    ['s2', ''],
    ['h3', '# Icons'],
    ['p5', '- Export the whole 24 × 24 frame'],
    ['p6', '- Then all icons line up the same way'],
    ['s3', ''],
    ['h4', '# Photos'],
    ['p7', '- 2x = twice the width, four times the pixels'],
    ['p8', '- Native apps often need 3x as well'],
    ['s4', ''],
    ['h5', '# Logos and names'],
    ['p9', '- SVG export can outline the text'],
    ['p10', '- Agree one file naming pattern']
  ]);
  var HERO = [400, 240], SCALES = [1, 2, 3];
  var px = function (s) { return HERO[0] * s * HERO[1] * s; };
  if (px(2) !== 4 * px(1) || px(3) !== 9 * px(1)) throw new Error('fd-export: data drifted');
  var ASSETS = [['⌕', 'icon / search'], ['▧', 'hero photo'], ['✦', 'logo'], ['▢', 'card shadow']];
  /* start slot and bin slot of each asset */
  var HOME = [[36, 66], [36, 104], [36, 142], [36, 180]];
  var BIN = [[296, 62], [296, 222], [296, 98], [296, 324]];
  var MOVE_AT = [1, 3, 6, 5];
  lesson({
    id: 'fd-export', title: 'Icons, Images and Export', pillar: 'Assets', file: 'export.md',
    tag: 'Decide per layer: <b>SVG</b> for vectors, <b>1x / 2x</b> raster for photos, and <b>CSS</b> for plain shapes.',
    n: exN,
    html:
      I('fgd1-ex-sel', 20, 28, '<div class="hd">Selected layers</div>', { w: 220, h: 190, cls: 'card gray hidden' }) +
      I('fgd1-ex-b0', 280, 24, '<div class="hd">SVG</div>', { w: 240, h: 150, cls: 'card purple fgd1-bin hidden' }) +
      I('fgd1-ex-b1', 280, 184, '<div class="hd">PNG / WebP · 1x 2x</div>', { w: 240, h: 90, cls: 'card blue fgd1-bin hidden' }) +
      I('fgd1-ex-b2', 280, 288, '<div class="hd">Build in CSS</div>', { w: 240, h: 96, cls: 'card green fgd1-bin hidden' }) +
      ASSETS.map(function (s, i) { return I('fgd1-ex-a' + i, HOME[i][0], HOME[i][1], '<i>' + s[0] + '</i>' + s[1], { w: 196, cls: 'fgd1-asset hidden' }); }).join('') +
      I('fgd1-ex-icon', 550, 226, '<div class="hd">icon frame 24 × 24</div><div class="fgd1-icon"><span>⌕</span></div>' +
        '<div class="fgd1-cap">red box = safe area; the empty edge is part of the icon</div>', { w: 230, cls: 'card purple hidden' }) +
      I('fgd1-ex-out', 550, 40, '<div class="hd">Export: hero photo</div>' +
        SCALES.map(function (s) { return '<div class="field" id="fgd1-ex-s' + s + '"><i>' + s + 'x</i><b>' + HERO[0] * s + ' × ' + HERO[1] * s + '</b></div>'; }).join('') +
        '<div class="fgd1-cap" id="fgd1-ex-px">2x = ' + px(2) / px(1) + '× the pixels of 1x</div>', { w: 230, cls: 'card blue hidden' }) +
      I('fgd1-ex-css', 296, 358, '<span class="fgd-note">box-shadow · border-radius</span>', { w: 220, cls: 'hidden' }) +
      I('fgd1-ex-otl', 296, 138, '<span class="fgd-tag purple">Outline text: on</span>', { w: 220, cls: 'hidden' }) +
      I('fgd1-ex-names', 20, 232, '<div class="hd">File names</div><div class="fgd-code">' +
        lines('fgd1-ex-f', ['icon-search.svg', 'logo.svg', 'hero.webp', 'hero@2x.webp']) + '</div>', { w: 220, cls: 'card gray hidden' }) +
      moral('fgd1-ex-moral', 'Export only what CSS cannot draw, in the right format'),
    when: {
      'fgd1-ex-sel': [0], 'fgd1-ex-b0': [0], 'fgd1-ex-b1': [0], 'fgd1-ex-b2': [0],
      'fgd1-ex-a0': [0], 'fgd1-ex-a1': [0], 'fgd1-ex-a2': [0], 'fgd1-ex-a3': [0],
      'fgd1-ex-icon': [2], 'fgd1-ex-out': [3], 'fgd1-ex-css': [5], 'fgd1-ex-otl': [6], 'fgd1-ex-names': [7], 'fgd1-ex-moral': [8]
    },
    view: function (a, k) {
      ASSETS.forEach(function (s, i) {
        var p = k >= MOVE_AT[i] ? BIN[i] : HOME[i];
        a.move('fgd1-ex-a' + i, p[0], p[1]);
      });
      cls(a, 'fgd1-ex-s3', 'fgd-off', k < 4);
      cls(a, 'fgd1-ex-px', 'fgd-sel', k === 4);
    },
    steps: [
      { line: exN.at('h1', 'p1'), say: 'Four layers are selected for export. Before you click Export, decide <b>what each one really is</b>.' },
      { line: exN.at('h2', 'p2'), say: 'The search icon is a <b>vector</b>. Export it as SVG: it stays sharp at any size, and CSS can recolour it.', fx: function (a) { a.flash('fgd1-ex-a0'); } },
      { line: exN.at('h3', 'p5', 'p6'), say: 'Export the whole <b>24 × 24 frame</b>, not just the glyph path. The empty edge keeps every icon the same size and aligned.', wait: 3800 },
      { line: exN.at('h4', 'p3', 'p7'), say: 'The photo is raster. Export <b>1x</b> (' + HERO[0] + ' × ' + HERO[1] + ') and <b>2x</b> (' + HERO[0] * 2 + ' × ' + HERO[1] * 2 + ') for sharp, high-density screens.', fx: function (a) { a.flash('fgd1-ex-a1'); }, wait: 3800 },
      { line: exN.at('p7', 'p8'), say: 'Twice the width means <b>' + px(2) / px(1) + '×</b> the pixels, so file size grows fast. Native apps often want <b>3x</b> too: ' + HERO[0] * 3 + ' × ' + HERO[1] * 3 + '.', wait: 3800 },
      { line: exN.at('p4'), say: 'The card shadow is just a rounded box with a shadow. Do not export it: <b>CSS</b> draws it and it stays crisp and editable.', fx: function (a) { a.flash('fgd1-ex-a3'); } },
      { line: exN.at('h5', 'p9'), say: 'The logo goes to SVG too. Its text can be <b>outlined</b> in the SVG export, so it looks right without the font.', fx: function (a) { a.flash('fgd1-ex-a2'); } },
      { line: exN.at('p10'), say: 'Agree <b>one naming pattern</b> with the designer, so files land in the repo with clear, stable names.' },
      { line: exN.at('h1'), say: 'Export only what CSS cannot draw, in the <b>right format</b>.' }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fd-frames': {
      facts: [
        ['Frame', 'A box with its own size, fill, stroke, clip content option and optional auto layout'],
        ['Group', 'A wrapper whose bounds follow its children; it has no fill or padding of its own'],
        ['Section', 'A large area on the canvas that organises frames; often used to mark work as ready for dev'],
        ['Layer order', 'Higher in the layers panel = drawn in front of the layers below it']
      ],
      pitfalls: [
        'Copying every layer into a div: groups and decorative layers often need no element.',
        'Building hidden or off-frame layers that the designer forgot to delete.',
        'Guessing meaning from names like "Frame 231"; ask, or check the component it came from.'
      ],
      uses: [
        'Planning the HTML structure of a component before you write it.',
        'Spotting which parts are reusable components and which are one-off layout.'
      ],
      interview: [
        { q: 'How do you turn a Figma layer tree into markup?', a: 'Use it as a guide: frames usually become elements, groups often disappear, text becomes semantic tags. Then choose tags by meaning (button, h3, list), not by layer type.' },
        { q: 'What is the difference between a frame and a group?', a: 'A frame is a real box with its own size, fill, clipping and auto layout. A group only wraps children and its size follows them.' }
      ]
    },
    'fd-inspect': {
      facts: [
        ['Alt / Option + hover', 'Shows the distance from the selected layer to the one under the pointer'],
        ['rem', 'Size relative to the root font size, usually 16 px: 24 px = 1.5rem'],
        ['Unitless line height', '24 px on a 16 px font = 1.5; it scales with the font size'],
        ['Spacing scale', 'A fixed set of steps such as 4, 8, 12, 16, 24, 32 used for all gaps']
      ],
      pitfalls: [
        'Copying decimal widths that only came from text length.',
        'Reading padding from the outer frame when the inner layer has its own padding.',
        'Using px for font sizes everywhere, so user font settings stop working.'
      ],
      uses: [
        'Writing component CSS that matches the design to the pixel.',
        'Spotting off-scale values (13 px, 22 px) and asking before you build them.'
      ],
      interview: [
        { q: 'Why convert design pixels to rem?', a: 'rem follows the user\'s root font size, so text and spacing scale with their settings. With a 16 px base, divide by 16.' },
        { q: 'The design says 175.53 px wide. What do you build?', a: 'Usually a hug (fit-content) width with the given padding. The decimal came from the text, not from a design decision.' }
      ]
    },
    'fd-export': {
      facts: [
        ['SVG', 'Vector format: sharp at any size, small for icons, can use currentColor'],
        ['1x / 2x / 3x', 'Export scales; 2x has twice the width and height, four times the pixels'],
        ['Export settings', 'Per layer: format, scale or size, and a suffix like @2x'],
        ['Outline text', 'SVG export option that turns text into paths, so no font is needed']
      ],
      pitfalls: [
        'Exporting shadows, gradients or rounded boxes as images instead of writing CSS.',
        'Exporting only the icon path, so icons have different sizes and do not line up.',
        'Shipping a huge 3x photo to every web visitor.'
      ],
      uses: [
        'Building an icon set as SVG files or an SVG sprite.',
        'Serving responsive images with srcset (1x, 2x) on the web.'
      ],
      interview: [
        { q: 'When would you not export a layer as an image?', a: 'When CSS can draw it: solid shapes, borders, rounded corners, shadows and simple gradients. CSS is lighter and easier to change.' },
        { q: 'Why export icons as whole frames?', a: 'The fixed frame (for example 24 × 24) keeps the same padding around every icon, so they align and size the same in code.' }
      ]
    }
  });
})();
