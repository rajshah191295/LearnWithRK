/* Figma for Developers track: Intermediate lessons (level 'mid'): auto layout as flexbox, hug / fill / fixed
 * resizing, components and variants. Stage is 800 x 450 px; the right panel is a NOTES panel.
 * Notes rows are [key, text]; steps find their lines by key, so translations never drift.
 * Every step paints its full end state (`when` + view(a, k)), so a jump looks exactly like playback.
 * Classes and ids: fgd2-* (intermediate.css); shared fgd-* pieces live in core.css.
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
      level: 'mid', id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag, code: o.n.code, html: o.html,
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
  /* code lines: shown (k >= from), muted before, highlighted when k is in `on` */
  var codeState = function (a, pre, from, on, k) {
    from.forEach(function (f, i) {
      cls(a, pre + i, 'fgd-mute', k < f);
      cls(a, pre + i, 'fgd-on', (on[k] || []).indexOf(i) >= 0);
    });
  };

  /* ======================= 1. Auto Layout Is Flexbox ======================= */
  var alN = notes('fd-auto-layout', [
    ['h1', '# Auto Layout Is Flexbox'],
    ['p1', 'Without it, layers sit where they were dropped'],
    ['p2', 'Shift + A adds auto layout to a frame'],
    ['s1', ''],
    ['h2', '# Settings → CSS'],
    ['p3', '- Direction → flex-direction'],
    ['p4', '- Gap between items → gap'],
    ['p5', '- Padding → padding'],
    ['p6', '- Alignment → align-items, justify-content'],
    ['p7', '- Spacing mode "Auto" → space-between'],
    ['s2', ''],
    ['h3', '# Size of the frame'],
    ['p8', '- Hug = padding + items + gaps'],
    ['p9', '- Switch direction and the size follows'],
    ['s3', ''],
    ['h4', '# Takeaway'],
    ['p10', '- Read the panel, write the flexbox']
  ]);
  /* [label, width, height] in design px; drawn at K = 2 */
  var ITEMS = [['⚙', 24, 24], ['Filters', 64, 20], ['3', 28, 28]];
  var PX = 16, PY = 12, GP = 8, K = 2, FX = 30, FY = 84;
  var sum = function (i) { return ITEMS.reduce(function (s, it) { return s + it[i]; }, 0); };
  var max = function (i) { return Math.max.apply(null, ITEMS.map(function (it) { return it[i]; })); };
  var GAPS = GP * (ITEMS.length - 1);
  var ROW = [2 * PX + sum(1) + GAPS, 2 * PY + max(2)], COL = [2 * PX + max(1), 2 * PY + sum(2) + GAPS];
  if (ROW[0] !== 164 || ROW[1] !== 52 || COL[0] !== 96 || COL[1] !== 112) throw new Error('fd-auto-layout: data drifted');
  var LOOSE = { size: [180, 100], pos: [[22, 64], [74, 14], [142, 54]] };
  var place = function (mode, center) {
    var x = PX, y = PY;
    return ITEMS.map(function (it) {
      var p;
      if (mode === 'row') { p = [x, center ? PY + (max(2) - it[2]) / 2 : PY]; x += it[1] + GP; }
      else { p = [PX + (max(1) - it[1]) / 2, y]; y += it[2] + GP; }
      return p;
    });
  };
  var AL_CSS = ['.toolbar {', '  display: flex;', '  flex-direction: row;', '  gap: ' + GP + 'px;', '  padding: ' + PY + 'px ' + PX + 'px;',
    '  align-items: center;', '  width: fit-content;', '}'];
  var MG_Y = (PY + max(2) / 2) * K - 5;
  lesson({
    id: 'fd-auto-layout', title: 'Auto Layout Is Flexbox', pillar: 'Layout', file: 'auto-layout.md',
    tag: 'Every auto layout setting has a <b>flexbox</b> twin: direction, gap, padding and alignment.',
    n: alN,
    html:
      I('fgd2-al-fr', FX, FY, '<span class="fgd-flabel" id="fgd2-al-name">Toolbar</span>' +
        ITEMS.map(function (it, i) {
          return I('fgd2-al-i' + i, LOOSE.pos[i][0] * K, LOOSE.pos[i][1] * K, it[0], { w: it[1] * K, h: it[2] * K, cls: 'fgd2-it ' + ['blue', 'purple', 'amber'][i] });
        }).join('') +
        I('fgd2-al-mg', (PX + ITEMS[0][1]) * K, MG_Y, '<b>' + GP + '</b>', { w: GP * K, cls: 'fgd-mh hidden' }) +
        I('fgd2-al-mp', 0, MG_Y, '<b>' + PX + '</b>', { w: PX * K, cls: 'fgd-mh hidden' }) +
        I('fgd2-al-mt', (PX + ITEMS[0][1] + GP) * K + 70, 0, '<b>' + PY + '</b>', { h: PY * K, cls: 'fgd-mv hidden' }),
        { w: LOOSE.size[0] * K, h: LOOSE.size[1] * K, cls: 'fgd-art fgd2-frame hidden' }) +
      I('fgd2-al-dim', FX, 340, '', { cls: 'fgd-dim hidden' }) +
      I('fgd2-al-pn', 430, 44, '<div class="hd">Auto layout</div>' +
        '<div class="field" id="fgd2-al-f0"><i>Direction</i><b id="fgd2-al-dir">→ horizontal</b></div>' +
        '<div class="field" id="fgd2-al-f1"><i>Gap</i><b>' + GP + '</b></div>' +
        '<div class="field" id="fgd2-al-f2"><i>Padding</i><b>' + PY + ' · ' + PX + '</b></div>' +
        '<div class="field" id="fgd2-al-f3"><i>Align</i><b id="fgd2-al-aln">top left</b></div>', { w: 350, cls: 'card purple fgd2-panel hidden' }) +
      I('fgd2-al-css', 430, 214, '<div class="hd">CSS</div><div class="fgd-code">' + lines('fgd2-al-c', AL_CSS) + '</div>', { w: 350, cls: 'card green hidden' }) +
      moral('fgd2-al-moral', 'Read the auto layout panel, write the flexbox'),
    when: {
      'fgd2-al-fr': [0], 'fgd2-al-pn': [1], 'fgd2-al-css': [1], 'fgd2-al-mg': [3, 6], 'fgd2-al-mp': [4, 6], 'fgd2-al-mt': [4, 6],
      'fgd2-al-dim': [6], 'fgd2-al-moral': [8]
    },
    view: function (a, k) {
      var mode = k === 0 ? 'loose' : k >= 7 ? 'col' : 'row';
      var size = mode === 'loose' ? LOOSE.size : mode === 'row' ? ROW : COL;
      var pos = mode === 'loose' ? LOOSE.pos : place(mode, k >= 5);
      a.css('fgd2-al-fr', 'width', size[0] * K + 'px');
      a.css('fgd2-al-fr', 'height', size[1] * K + 'px');
      ITEMS.forEach(function (it, i) { a.move('fgd2-al-i' + i, pos[i][0] * K, pos[i][1] * K); });
      cls(a, 'fgd2-al-fr', 'fgd2-al', k >= 1);
      a.move('fgd2-al-dim', FX + size[0] * K / 2 - 40, FY + size[1] * K + 12);
      a.text('fgd2-al-dim', size[0] + ' × ' + size[1] + ' · hug');
      a.text('fgd2-al-dir', k >= 7 ? '↓ vertical' : '→ horizontal');
      a.text('fgd2-al-aln', k >= 5 ? 'center' : 'top left');
      a.text('fgd2-al-c2', k >= 7 ? '  flex-direction: column;' : '  flex-direction: row;');
      var F = { 2: [0], 3: [1], 4: [2], 5: [3], 7: [0] };
      [0, 1, 2, 3].forEach(function (i) { cls(a, 'fgd2-al-f' + i, 'fgd-sel', (F[k] || []).indexOf(i) >= 0); });
      codeState(a, 'fgd2-al-c', [1, 1, 2, 3, 4, 5, 6, 1], { 1: [1], 2: [2], 3: [3], 4: [4], 5: [5], 6: [6], 7: [2] }, k);
    },
    steps: [
      { line: alN.at('h1', 'p1'), say: 'Three items sit in a plain frame, placed <b>by hand</b>. Make the label longer and nothing moves to make room.' },
      { line: alN.at('p2'), say: '<b>Shift + A</b> turns the frame into an auto layout frame. The items snap into a row, like <b>display: flex</b>.', wait: 3600 },
      { line: alN.at('h2', 'p3'), say: 'Direction <b>horizontal</b> is <b>flex-direction: row</b>. Vertical would be column.' },
      { line: alN.at('p4'), say: 'The space between items is one number, the <b>gap</b>: ' + GP + ' px. In CSS it is simply <b>gap: ' + GP + 'px</b>, no margins needed.' },
      { line: alN.at('p5'), say: 'Padding is the space inside the frame edge: <b>' + PY + '</b> top and bottom, <b>' + PX + '</b> left and right, the same as CSS padding.' },
      { line: alN.at('p6', 'p7'), say: 'Alignment <b>center</b> lines the items up on their middle: <b>align-items: center</b>. Spacing mode "Auto" would be space-between.', wait: 3800 },
      { line: alN.at('h3', 'p8'), say: 'The frame <b>hugs</b> its content: ' + PX + ' + ' + sum(1) + ' + ' + GAPS + ' + ' + PX + ' = <b>' + ROW[0] + '</b> wide. Check it against the panel.', wait: 3800 },
      { line: alN.at('p9'), say: 'Switch to <b>vertical</b>: the items stack and the frame becomes ' + COL[0] + ' × ' + COL[1] + '. One CSS line changed.', wait: 3600 },
      { line: alN.at('h4', 'p10'), say: 'Read the auto layout panel, and write the <b>flexbox</b>.' }
    ]
  });

  /* ======================= 2. Hug, Fill and Fixed ======================= */
  var rzN = notes('fd-resizing', [
    ['h1', '# Hug, Fill and Fixed'],
    ['p1', 'Each child of an auto layout frame'],
    ['p2', 'has a resizing rule for width and height'],
    ['s1', ''],
    ['h2', '# The three rules'],
    ['p3', '- Fixed: always the same size'],
    ['p4', '- Hug contents: as big as its content'],
    ['p5', '- Fill container: takes the space left'],
    ['s2', ''],
    ['h3', '# In CSS'],
    ['p6', '- Fixed → width: 24px; flex: none'],
    ['p7', '- Hug → width: auto (fit-content)'],
    ['p8', '- Fill → flex: 1; min-width: 0'],
    ['p9', '- Max width → max-width'],
    ['s3', ''],
    ['h4', '# Escape the flow'],
    ['p10', '- Absolute position → position: absolute'],
    ['p11', '- Pin it with constraints (top, right)'],
    ['s4', ''],
    ['h5', '# Takeaway'],
    ['p12', '- Resize the frame to learn the rules']
  ]);
  var PAD = 8, GAP2 = 8, ICON = 24, BTN = 72, MAXW = 320, RX = 30, RY = 64;
  var FIXED = 2 * PAD + ICON + BTN + 2 * GAP2;
  var WIDTHS = [360, 360, 360, 360, 520, 520, 520, 360, 360];
  var fill = function (w, capped) { return capped ? Math.min(w - FIXED, MAXW) : w - FIXED; };
  if (FIXED !== 128 || fill(360) !== 232 || fill(520) !== 392 || fill(520, true) !== 320 || 520 - FIXED - MAXW !== 72) throw new Error('fd-resizing: data drifted');
  var MAP = [
    ['Fixed', 'width: 24px; flex: none;'], ['Hug', 'width: auto; /* content */'], ['Fill container', 'flex: 1; min-width: 0;'],
    ['Max width', 'max-width: 320px;'], ['Absolute', 'position: absolute; top; right;']
  ];
  lesson({
    id: 'fd-resizing', title: 'Hug, Fill and Fixed', pillar: 'Layout', file: 'resizing.md',
    tag: 'Each child is <b>fixed</b>, <b>hug</b> or <b>fill</b>. Resize the frame and the rules become CSS you can trust.',
    n: rzN,
    html:
      I('fgd2-rz-fr', RX, RY, '<span class="fgd-flabel">SearchBar</span>' +
        I('fgd2-rz-k0', PAD, PAD, '⌕', { w: ICON, cls: 'fgd2-kid blue' }) +
        I('fgd2-rz-k1', PAD + ICON + GAP2, PAD, 'Search trips…', { w: 232, cls: 'fgd2-kid fgd2-input green' }) +
        I('fgd2-rz-k2', 280, PAD, 'Search', { w: BTN, cls: 'fgd2-kid purple' }) +
        I('fgd2-rz-lo', 440, PAD, '', { w: 72, cls: 'fgd2-left hidden' }) +
        I('fgd2-rz-x', 349, -11, '×', { cls: 'fgd2-x hidden' }) +
        I('fgd2-rz-t0', -6, 64, '<span class="fgd-tag blue">Fixed 24</span>', { cls: 'hidden' }) +
        I('fgd2-rz-t1', 120, 64, '<span class="fgd-tag green" id="fgd2-rz-tv">Fill</span>', { cls: 'hidden' }) +
        I('fgd2-rz-t2', 276, 64, '<span class="fgd-tag purple">Hug 72</span>', { cls: 'hidden' }),
        { w: 360, h: 56, cls: 'fgd-art fgd2-rz hidden' }) +
      I('fgd2-rz-dim', RX, RY - 46, '', { cls: 'fgd-dim hidden' }) +
      I('fgd2-rz-fm', 570, 50, '<div class="hd">Fill width</div><div class="fgd2-big" id="fgd2-rz-fv"></div>' +
        '<div class="fgd1-cap">' + FIXED + ' = padding ' + 2 * PAD + ' + icon ' + ICON + ' + button ' + BTN + ' + gaps ' + 2 * GAP2 + '</div>', { w: 214, cls: 'card green hidden' }) +
      I('fgd2-rz-map', RX, 192, '<div class="hd">Figma → CSS</div>' +
        MAP.map(function (m, i) { return '<div class="field" id="fgd2-rz-m' + i + '"><i>' + m[0] + '</i><b>' + m[1] + '</b></div>'; }).join(''),
        { w: 520, cls: 'card gray fgd2-map hidden' }) +
      moral('fgd2-rz-moral', 'Resize the frame: the rules you see are the CSS you write'),
    when: {
      'fgd2-rz-fr': [0], 'fgd2-rz-dim': [0], 'fgd2-rz-t0': [1], 'fgd2-rz-t2': [2], 'fgd2-rz-t1': [3], 'fgd2-rz-fm': [3],
      'fgd2-rz-map': [1], 'fgd2-rz-x': [6], 'fgd2-rz-moral': [8]
    },
    view: function (a, k) {
      var W = WIDTHS[k], capped = k >= 5, f = fill(W, capped), left = W - FIXED - f;
      a.css('fgd2-rz-fr', 'width', W + 'px');
      a.css('fgd2-rz-k1', 'width', f + 'px');
      a.move('fgd2-rz-k2', PAD + ICON + GAP2 + f + GAP2, PAD);
      a.move('fgd2-rz-lo', PAD + ICON + GAP2 + f + GAP2 + BTN, PAD);
      a.css('fgd2-rz-lo', 'width', Math.max(left, 0) + 'px');
      if (k >= 5 && left > 0) a.show('fgd2-rz-lo'); else a.hide('fgd2-rz-lo');
      a.move('fgd2-rz-x', W - 11, -11);
      a.move('fgd2-rz-t1', PAD + ICON + GAP2 + f / 2 - 30, 64);
      a.move('fgd2-rz-t2', PAD + ICON + GAP2 + f + GAP2 - 2, 64);
      a.text('fgd2-rz-tv', 'Fill ' + f);
      a.text('fgd2-rz-dim', 'frame ' + W);
      a.text('fgd2-rz-fv', capped && W - FIXED > MAXW ? 'max ' + MAXW : W + ' − ' + FIXED + ' = ' + f);
      cls(a, 'fgd2-rz-fr', 'fgd-sel', k === 4 || k === 7);
      var M = { 1: [0], 2: [1], 3: [2], 4: [2], 5: [3], 6: [4], 7: [2, 3] };
      MAP.forEach(function (m, i) {
        cls(a, 'fgd2-rz-m' + i, 'fgd-off', k < [1, 2, 3, 5, 6][i]);
        cls(a, 'fgd2-rz-m' + i, 'fgd-sel', (M[k] || []).indexOf(i) >= 0);
      });
    },
    steps: [
      { line: rzN.at('h1', 'p1', 'p2'), say: 'A search bar, ' + WIDTHS[0] + ' px wide: an icon, an input and a button in a row. Each child has a <b>resizing rule</b>.' },
      { line: rzN.at('h2', 'p3', 'p6'), say: 'The icon is <b>Fixed</b> at ' + ICON + ' px. It never grows or shrinks: <b>width: 24px; flex: none</b>.' },
      { line: rzN.at('p4', 'p7'), say: 'The button <b>hugs</b> its content: label plus padding, ' + BTN + ' px here. In CSS that is the natural width, nothing to set.' },
      { line: rzN.at('p5', 'p8'), say: 'The input is <b>Fill container</b>: it takes what is left. ' + WIDTHS[0] + ' − ' + FIXED + ' = <b>' + fill(360) + ' px</b>. In CSS, <b>flex: 1</b>.', wait: 3800 },
      { line: rzN.at('p5'), say: 'Drag the frame to <b>' + WIDTHS[4] + '</b>. Only the input grows, to ' + fill(520) + ' px. Resizing the frame is the fastest way to learn the rules.', wait: 3800 },
      { line: rzN.at('p9'), say: 'The input has a <b>max width</b> of ' + MAXW + '. It stops there, and ' + (520 - FIXED - MAXW) + ' px stays empty at the end: <b>max-width: ' + MAXW + 'px</b>.', wait: 3800 },
      { line: rzN.at('h4', 'p10', 'p11'), say: 'The red close badge uses <b>absolute position</b>, pinned top right. It leaves the flow: <b>position: absolute</b>.', wait: 3600 },
      { line: rzN.at('p8', 'p9'), say: 'Back to ' + WIDTHS[7] + ': the input is ' + fill(360, true) + ' again, under its max, and the badge follows the corner. Add <b>min-width: 0</b> so long text can shrink.', wait: 3800 },
      { line: rzN.at('h5', 'p12'), say: 'Resize the frame: the rules you see are the <b>CSS</b> you write.' }
    ]
  });

  /* ======================= 3. Components, Variants and Props ======================= */
  var cpN = notes('fd-components', [
    ['h1', '# Components, Variants and Props'],
    ['p1', 'Main component (◆): the source'],
    ['p2', 'Instance (◇): a linked copy'],
    ['s1', ''],
    ['h2', '# How they behave'],
    ['p3', '- Edit the main, every instance updates'],
    ['p4', '- Overrides (text, colour) are kept'],
    ['p5', '- Detach = plain frame, link is lost'],
    ['s2', ''],
    ['h3', '# Variants'],
    ['p6', '- A set of versions in one component'],
    ['p7', '- Properties: Type, Size, State'],
    ['p8', '- Count = options multiplied'],
    ['s3', ''],
    ['h4', '# Component properties'],
    ['p9', '- Boolean (show the icon?)'],
    ['p10', '- Text (the label)'],
    ['p11', '- Instance swap (which icon)'],
    ['s4', ''],
    ['h5', '# In code'],
    ['p12', '- Properties are your props']
  ]);
  var TYPES = ['primary', 'secondary'], SIZES = ['md', 'sm'], STATES = ['default', 'hover', 'disabled'];
  var V1 = TYPES.length * SIZES.length, V2 = V1 * STATES.length;
  if (V1 !== 4 || V2 !== 12) throw new Error('fd-components: data drifted');
  var LABELS = ['Pay now', 'Save card', 'Cancel'];
  var CP_CODE = ['&lt;Button', '  variant="primary"', '  size="md"', '  icon={&lt;Lock /&gt;}', '&gt;', '  Pay now', '&lt;/Button&gt;'];
  lesson({
    id: 'fd-components', title: 'Components, Variants and Props', pillar: 'Components', file: 'components.md',
    tag: 'A <b>main component</b> drives its instances; its <b>variants and properties</b> are the props of your code component.',
    n: cpN,
    html:
      I('fgd2-cp-main', 30, 34, '<div class="hd">◆ Button</div><div style="text-align:center;padding:10px 0"><span class="fgd2-btn" id="fgd2-cp-mb">Button</span></div>',
        { w: 220, cls: 'card purple fgd2-main hidden' }) +
      I('fgd2-cp-scr', 30, 170, '<span class="fgd-flabel">Checkout</span>' +
        LABELS.map(function (l, i) { return '<div class="fgd2-inst" id="fgd2-cp-r' + i + '"><span id="fgd2-cp-m' + i + '">◇</span><span class="fgd2-btn" id="fgd2-cp-b' + i + '">Button</span></div>'; }).join(''),
        { w: 220, h: 180, cls: 'fgd-art hidden', style: 'padding:8px 14px' }) +
      I('fgd2-cp-var', 276, 34, '<div class="hd">◆ Button · variants</div><div class="fgd2-grid">' +
        SIZES.map(function (s) { return TYPES.map(function (t) { return '<span class="fgd2-btn fgd2-v2' + (t === 'secondary' ? ' fgd2-sec' : '') + (s === 'sm' ? ' fgd2-sm' : '') + '">' + t + ' ' + s + '</span>'; }).join(''); }).join('') +
        '</div><div class="fgd2-count" id="fgd2-cp-cnt"></div>', { w: 252, cls: 'card purple fgd2-main hidden' }) +
      I('fgd2-cp-props', 276, 222, '<div class="hd">Properties</div>' +
        '<div class="field"><i>Type · Size</i><b>variant</b></div><div class="field"><i>Has icon</i><b>boolean</b></div>' +
        '<div class="field"><i>Label</i><b>text</b></div><div class="field"><i>Icon</i><b>instance swap</b></div>', { w: 252, cls: 'card blue fgd2-props hidden' }) +
      I('fgd2-cp-code', 548, 48, '<div class="hd">Button.tsx usage</div><div class="fgd-code">' + lines('fgd2-cp-c', CP_CODE) + '</div>', { w: 236, cls: 'card green hidden' }) +
      I('fgd2-cp-det', 548, 250, '<span class="fgd-tag red">detached</span><div class="fgd-note">"Save card" is now a plain frame. Edits to the main no longer reach it.</div>', { w: 236, cls: 'hidden' }) +
      moral('fgd2-cp-moral', 'Component properties are your props'),
    when: {
      'fgd2-cp-main': [0], 'fgd2-cp-scr': [1], 'fgd2-cp-var': [4], 'fgd2-cp-props': [6], 'fgd2-cp-code': [7], 'fgd2-cp-det': [8], 'fgd2-cp-moral': [9]
    },
    view: function (a, k) {
      var ids = ['fgd2-cp-mb', 'fgd2-cp-b0', 'fgd2-cp-b1', 'fgd2-cp-b2'];
      ids.forEach(function (id) { cls(a, id, 'fgd2-v2', k >= 2); });
      LABELS.forEach(function (l, i) { a.text('fgd2-cp-b' + i, k >= 3 ? l : 'Button'); });
      cls(a, 'fgd2-cp-b2', 'fgd2-sec', k >= 3);
      cls(a, 'fgd2-cp-r1', 'fgd2-det', k >= 8);
      cls(a, 'fgd2-cp-b1', 'fgd2-v2', k >= 2 && k < 8);
      a.text('fgd2-cp-m1', k >= 8 ? '▣' : '◇');
      cls(a, 'fgd2-cp-main', 'fgd-sel', k === 2);
      a.text('fgd2-cp-cnt', k >= 5 ? '+ 3 states: ' + TYPES.length + ' × ' + SIZES.length + ' × ' + STATES.length + ' = ' + V2 : TYPES.length + ' types × ' + SIZES.length + ' sizes = ' + V1);
      cls(a, 'fgd2-cp-cnt', 'fgd2-bad', k >= 5);
      CP_CODE.forEach(function (t, i) { cls(a, 'fgd2-cp-c' + i, 'fgd-on', k === 7 && i >= 1 && i <= 5); });
    },
    steps: [
      { line: cpN.at('h1', 'p1'), say: 'The <b>main component</b> (◆) is the source of truth for a button. Designers edit it in one place.' },
      { line: cpN.at('p2'), say: 'The checkout screen uses three <b>instances</b> (◇). They are linked copies, not drawings.', fx: function (a) { a.flash('fgd2-cp-scr'); } },
      { line: cpN.at('h2', 'p3'), say: 'The designer rounds the main button into a <b>pill</b>. Every instance updates at once, just like changing one React component.', wait: 3600 },
      { line: cpN.at('p4'), say: 'Each instance has <b>overrides</b>: its own label, and "Cancel" uses the secondary look. Overrides survive edits to the main.', wait: 3600 },
      { line: cpN.at('h3', 'p6', 'p7'), say: '<b>Variants</b> put the versions in one set: ' + TYPES.length + ' types × ' + SIZES.length + ' sizes = <b>' + V1 + '</b> buttons.', wait: 3600 },
      { line: cpN.at('p8'), say: 'Add a State with ' + STATES.length + ' options and it becomes <b>' + V2 + '</b>. Hover and disabled are often better done in code than drawn as variants.', wait: 3800 },
      { line: cpN.at('h4', 'p9', 'p10', 'p11'), say: '<b>Component properties</b> add the rest: a boolean to show the icon, a text property for the label, an instance swap for the icon.', wait: 3800 },
      { line: cpN.at('h5', 'p12'), say: 'Now read them as <b>props</b>: variant, size, icon and children. Same names in Figma and code make handoff easy.', wait: 3600 },
      { line: cpN.at('p5'), say: '"Save card" was <b>detached</b>. It is a plain frame now: grey, square and out of date. Ask before you build it as a special case.', wait: 3800 },
      { line: cpN.at('h5'), say: 'Component properties are your <b>props</b>.' }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fd-auto-layout': {
      facts: [
        ['Shift + A', 'Adds auto layout to the selected frame (or wraps the selection in one)'],
        ['Gap', 'One spacing value between all items: CSS gap'],
        ['Spacing mode Auto', 'Items spread out to the edges: justify-content: space-between'],
        ['Wrap', 'Horizontal auto layout can wrap to new lines: flex-wrap: wrap']
      ],
      pitfalls: [
        'Adding margins to children when the frame already has a gap.',
        'Forgetting that negative gap or absolute children behave differently from normal flow.',
        'Building a fixed width when the frame hugs its content.'
      ],
      uses: [
        'Toolbars, button rows, cards and form fields: almost every UI part.',
        'Checking a design quickly: if it uses auto layout, the flexbox is right there in the panel.'
      ],
      interview: [
        { q: 'How does Figma auto layout map to CSS?', a: 'Direction is flex-direction, gap is gap, padding is padding, alignment is align-items and justify-content, and hug or fill decide the width rules.' },
        { q: 'A frame hugs three items 24, 64 and 28 wide with padding 16 and gap 8. How wide is it?', a: '16 + 24 + 64 + 28 + 8 + 8 + 16 = 164 px.' }
      ]
    },
    'fd-resizing': {
      facts: [
        ['Fixed', 'Same size whatever happens: width plus flex: none'],
        ['Hug contents', 'Size follows the content: the natural or fit-content width'],
        ['Fill container', 'Shares the free space: flex: 1 (with min-width: 0)'],
        ['Min / max width', 'Limits on a resizing child: min-width / max-width in CSS']
      ],
      pitfalls: [
        'Fill without min-width: 0, so a long text pushes the layout wider instead of shrinking.',
        'Reading a fill child\'s current width (232 px) as a fixed spec.',
        'Missing an absolute child and building it inside the flow.'
      ],
      uses: [
        'Search bars, headers and table rows that must work at any width.',
        'Testing a design by dragging the frame edge before writing code.'
      ],
      interview: [
        { q: 'Why add min-width: 0 to a fill child?', a: 'Flex items default to min-width: auto, so long content cannot shrink below its own size. min-width: 0 lets it shrink and truncate.' },
        { q: 'How do you find the real rule behind a width in a design?', a: 'Check the resizing setting in the panel, then resize the frame and watch which children change.' }
      ]
    },
    'fd-components': {
      facts: [
        ['Main component', 'The source; shown with a filled diamond icon'],
        ['Instance', 'A linked copy; it gets the main\'s changes and keeps its overrides'],
        ['Variant', 'One version inside a component set, chosen by variant properties'],
        ['Component properties', 'Boolean, text, instance swap and variant properties on a component']
      ],
      pitfalls: [
        'Building each variant as a separate component instead of one component with props.',
        'Missing a detached instance and copying its out-of-date look.',
        'Using different names in Figma and code, so every handoff needs a translation table.'
      ],
      uses: [
        'Planning the props of a React, Vue or SwiftUI component from the Figma properties.',
        'Keeping a design system library and a code library in step.'
      ],
      interview: [
        { q: 'What do Figma variants and properties tell a developer?', a: 'They list the props a component needs and their allowed values, for example variant: primary | secondary and size: sm | md.' },
        { q: 'Why can a growing variant count be a warning sign?', a: 'Options multiply: 2 × 2 × 3 = 12 versions. States like hover and disabled are usually handled by code, not drawn as separate variants.' }
      ]
    }
  });
})();
