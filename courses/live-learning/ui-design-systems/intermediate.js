/* UI Design & Design Systems track: Intermediate lessons (level 'mid'):
 * components with variants and states, design tokens in three tiers, responsive layout.
 * Stage is 800 x 450 px. Notes panel lines are found by fixed keys (notes() rows are [key, text]).
 * Every step paints its full end state; every number on stage comes from the fixed data below, with checks.
 * People, companies and figures are fictional examples. CSS: intermediate.css (every class and id starts with uds2-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="uds2-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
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
          if (i < 0) throw new Error('ui-design-systems mid ' + name + ': no note ' + arguments[k]);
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
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };

  var S = [];

  /* ======================= 4. Components, variants and states ======================= */
  var N4 = notes('components', [
    ['h', '# Component · one reusable piece of UI'],
    ['copies', 'Copy-paste → many almost-equal versions'],
    ['props', 'One component + props → every version on demand'],
    ['', ''],
    ['anat', '# Anatomy of a button'],
    ['anat1', 'Container · label · optional icon · padding · radius'],
    ['', ''],
    ['api', '# Props (the component API)'],
    ['variant', '- variant: primary · secondary · ghost · danger'],
    ['size', '- size: sm 32 · md 40 · lg 48 px tall'],
    ['state', '- state: default · hover · focus · pressed · disabled · loading'],
    ['count', '4 × 3 × 6 = 72 looks from one component'],
    ['', ''],
    ['atomic', '# Build up in levels'],
    ['atomic1', 'atoms → molecules → organisms → templates → pages'],
    ['', ''],
    ['take', '# Takeaway'],
    ['take1', 'Design the props once; never redraw the 72 copies']
  ]);
  var C_VAR = ['primary', 'secondary', 'ghost', 'danger'];
  var C_SIZE = [['sm', 32], ['md', 40], ['lg', 48]];
  var C_STATE = ['default', 'hover', 'focus', 'pressed', 'disabled', 'loading'];
  var C_LOOKS = C_VAR.length * C_SIZE.length * C_STATE.length;
  /* the old inventory: 9 slightly different buttons found on 5 screens: [radius, colour tone, padding x, screen] */
  var C_OLD = [[4, 'blue', 14, 1], [8, 'blue', 18, 1], [20, 'purple', 16, 2], [6, 'blue', 12, 2], [0, 'green', 16, 3],
    [8, 'blue', 22, 3], [12, 'amber', 14, 4], [3, 'blue', 16, 5], [8, 'red', 18, 5]];
  var C_HEX = { blue: '#2563EB', purple: '#7C3AED', green: '#15803D', amber: '#B45309', red: '#DC2626' };
  var C_SCREENS = Math.max.apply(null, C_OLD.map(function (b) { return b[3]; }));
  if (C_LOOKS !== 72 || C_OLD.length !== 9 || C_SCREENS !== 5) throw new Error('components: data');
  var C_OLDI = ids('uds2-a-o', C_OLD.length), C_DOTS = ids('uds2-a-d', C_LOOKS), C_ANN = ids('uds2-a-n', 5), C_LV = ids('uds2-a-l', 5);
  var C_ALL = C_OLDI.concat(C_DOTS, C_ANN, C_LV, ['uds2-a-cnt', 'uds2-a-master', 'uds2-a-props', 'uds2-a-big', 'uds2-a-row', 'uds2-a-side',
    'uds2-a-f', 'uds2-a-moral']);
  var btn = function (variant, size, state, label) {
    return '<span class="uds2-btn uds2-v-' + variant + ' uds2-s-' + size + ' uds2-st-' + state + '">' + (state === 'loading' ? '<i class="uds2-spin"></i>' : '') + label + '</span>';
  };
  var cell = function (html, cap) { return '<div class="uds2-cell">' + html + '<small>' + cap + '</small></div>'; };
  /* annotations around the big (2x) button: [x, y, text] */
  var C_ANNS = [[14, 158, 'height 40'], [330, 100, 'radius 8'], [112, 224, 'padding 16'], [302, 224, 'gap 8'], [207, 224, 'icon 16']];
  var C_LEVELS = [['atoms', 'button, input, icon', 'blue'], ['molecules', 'search field', 'green'], ['organisms', 'site header', 'purple'],
    ['templates', 'page layout', 'amber'], ['pages', 'real content', 'gray']];
  S.push({
    level: 'mid', id: 'uids-components', title: 'Components, Variants and States', pillar: 'Components', file: 'components.md',
    tag: 'One component with clear <b>props</b> replaces dozens of near-copies.',
    code: N4.code,
    html:
      C_OLD.map(function (b, k) {
        var x = 40 + (k % 3) * 120, y = 70 + Math.floor(k / 3) * 70;
        return I(C_OLDI[k], x, y, '<span class="uds2-old" style="background:' + C_HEX[b[1]] + ';border-radius:' + b[0] + 'px;padding:0 ' + b[2] + 'px">Continue</span><small>screen ' + b[3] + '</small>',
          { w: 110, cls: 'uds2-oldw hidden' });
      }).join('') +
      I('uds2-a-cnt', 40, 290, C_OLD.length + ' button styles on ' + C_SCREENS + ' screens', { w: 340, cls: 'uds2-tag red hidden' }) +
      I('uds2-a-master', 120, 150, hd('Button') + btn('primary', 'md', 'default', 'Continue'), { w: 200, cls: 'card blue uds2-master hidden' }) +
      I('uds2-a-props', 420, 60, '', { w: 350, cls: 'card purple uds2-side hidden' }) +
      I('uds2-a-big', 120, 130, '<span class="uds2-bigbtn"><i class="uds2-ico">→</i>Continue</span>', { w: 300, h: 80, cls: 'uds2-bigw hidden' }) +
      C_ANNS.map(function (n, k) { return I(C_ANN[k], n[0], n[1], n[2], { w: 96, cls: 'uds2-ann hidden' }); }).join('') +
      I('uds2-a-row', 30, 70, '', { w: 740, cls: 'uds2-row hidden' }) +
      I('uds2-a-side', 420, 60, '', { w: 350, cls: 'card blue uds2-side hidden' }) +
      C_DOTS.map(function (id, k) {
        var v = Math.floor(k / 18), r = k % 18;
        return I(id, 60 + (r % 6) * 26 + v * 172, 120 + Math.floor(r / 6) * 26 + 0, '', { w: 20, h: 20, cls: 'uds2-dot ' + ['blue', 'gray', 'purple', 'red'][v] + ' hidden' });
      }).join('') +
      I('uds2-a-f', 60, 250, '', { w: 680, cls: 'uds2-formula hidden' }) +
      C_LEVELS.map(function (l, k) {
        return I(C_LV[k], 24 + k * 154, 150, '<b>' + l[0] + '</b><small>' + l[1] + '</small>', { w: 140, h: 76, cls: 'uds2-lv ' + l[2] + ' hidden' });
      }).join('') +
      moral('uds2-a-moral', 'Design the props once; never redraw the copies'),
    steps: [
      { line: N4.at('h', 'copies'), say: 'A team audit finds <b>' + C_OLD.length + ' different “Continue” buttons</b> on ' + C_SCREENS + ' screens: each one copied and tweaked a little.', run: function (a) {
        a.text('uds2-a-props', hd('Copy-paste drift') + li('Different radius, padding and colour each time.') + li('A brand change means fixing every copy by hand.', 'uds2-warn') + li('Users notice the small differences as “cheap”.'));
        paint(a, C_ALL, C_OLDI.join(' ') + ' uds2-a-cnt uds2-a-props');
        C_OLDI.forEach(function (id, k) { a.move(id, 40 + (k % 3) * 120, 70 + Math.floor(k / 3) * 70); });
      }, wait: 3800 },
      { line: N4.at('props'), say: 'They all become <b>one Button component</b>. Its <b>props</b> (settings) choose the look, so every screen gets the same, correct button.', run: function (a) {
        a.text('uds2-a-props', hd('Button · props') + li('<b>variant</b>: what kind of action') + li('<b>size</b>: how much space it takes') + li('<b>state</b>: what is happening now') + li('<b>icon</b>: optional, before or after the label'));
        paint(a, C_ALL, 'uds2-a-master uds2-a-props');
        C_OLDI.forEach(function (id) { a.move(id, 160, 160); });
      }, wait: 3800 },
      { line: N4.at('anat', 'anat1'), say: 'The <b>anatomy</b> fixes the parts and their sizes: 40 px tall, 16 px side padding, 8 px radius, a 16 px icon with an 8 px gap.', run: function (a) {
        a.text('uds2-a-side', hd('Anatomy (shown at 2×)') + li('Every number comes from the spacing and radius scales.') + li('Developers build it once; designers use the same part in the design tool.'));
        paint(a, C_ALL, 'uds2-a-big uds2-a-side ' + C_ANN.join(' '));
      }, wait: 3800 },
      { line: N4.at('api', 'variant'), say: '<b>Variants</b> say what kind of action it is: primary (main), secondary, ghost (very quiet) and danger (destroys data).', run: function (a) {
        a.text('uds2-a-row', C_VAR.map(function (v) { return cell(btn(v, 'md', 'default', 'Continue'), v); }).join(''));
        paint(a, C_ALL, 'uds2-a-row');
      }, wait: 3600 },
      { line: N4.at('size'), say: '<b>Sizes</b> come from a short list: sm ' + C_SIZE[0][1] + ', md ' + C_SIZE[1][1] + ' and lg ' + C_SIZE[2][1] + ' px tall. Larger sizes are easier to tap.', run: function (a) {
        a.text('uds2-a-row', C_SIZE.map(function (s) { return cell(btn('primary', s[0], 'default', 'Continue'), s[0] + ' · ' + s[1] + ' px'); }).join(''));
        paint(a, C_ALL, 'uds2-a-row');
      }, wait: 3600 },
      { line: N4.at('state'), say: '<b>States</b> show what is happening: hover, keyboard focus, pressed, disabled and loading all need a designed look, not just the default.', run: function (a) {
        a.text('uds2-a-row', C_STATE.map(function (s) { return cell(btn('primary', 'md', s, 'Continue'), s); }).join(''));
        paint(a, C_ALL, 'uds2-a-row');
      }, wait: 3800 },
      { line: N4.at('count'), say: C_VAR.length + ' variants × ' + C_SIZE.length + ' sizes × ' + C_STATE.length + ' states = <b>' + C_LOOKS + ' looks</b>, all from one component and one set of rules.', run: function (a) {
        a.text('uds2-a-f', C_VAR.length + ' variants × ' + C_SIZE.length + ' sizes × ' + C_STATE.length + ' states = <b>' + C_LOOKS + '</b>');
        paint(a, C_ALL, C_DOTS.join(' ') + ' uds2-a-f');
        range(4).forEach(function (v) { a.later(v * 300, function () { a.flash(C_DOTS[v * 18]); }); });
      }, wait: 3800 },
      { line: N4.at('atomic', 'atomic1'), say: 'Components build on each other: small <b>atoms</b> form <b>molecules</b>, then <b>organisms</b>, page <b>templates</b> and real <b>pages</b>.', run: function (a) {
        paint(a, C_ALL, C_LV.join(' '));
        C_LV.forEach(function (id, k) { a.later(k * 250, function () { a.flash(id); }); });
      }, wait: 3800 },
      { line: N4.at('take', 'take1'), say: 'Spend design time on the <b>props and states</b> once; then every screen reuses the same, tested piece.', run: function (a) {
        a.text('uds2-a-props', hd('Recap') + li('One component, clear props.') + li('Design every state, not only default.') + li('Fix once → fixed on every screen.', 'uds2-ok'));
        paint(a, C_ALL, 'uds2-a-master uds2-a-props uds2-a-moral');
        C_OLDI.forEach(function (id) { a.move(id, 160, 160); });
      }, wait: 4000 }
    ]
  });

  /* ======================= 5. Design tokens ======================= */
  var N5 = notes('tokens', [
    ['h', '# Design token · a named design decision'],
    ['hard', 'Hard-coded #2563EB in 140 places → 140 edits'],
    ['shape', 'name → value, stored once, used by design and code'],
    ['', ''],
    ['tiers', '# Three tiers'],
    ['prim', '1. Primitive: the raw palette (blue-600 = #2563EB)'],
    ['sem', '2. Semantic: the purpose (color.action.primary)'],
    ['comp', '3. Component: one part (button.primary.bg)'],
    ['', ''],
    ['change', '# Change once'],
    ['change1', 'Point action.primary at blue-700 → every button updates'],
    ['', ''],
    ['out', '# One source, many outputs'],
    ['out1', 'tokens.json → build step → CSS, iOS, Android'],
    ['', ''],
    ['name', '# Naming'],
    ['name1', 'Name by purpose, not by look: ✗ blue-button ✓ color.action.primary'],
    ['', ''],
    ['take', '# Takeaway'],
    ['take1', 'Components read semantic tokens; tokens read the palette']
  ]);
  /* hard-coded uses of #2563EB per app */
  var T_APPS = [['Web', 38], ['iOS', 52], ['Android', 27], ['Email', 23]];
  var T_HARD = sum(T_APPS.map(function (x) { return x[1]; }));
  /* primitives [name, hex]; semantics [name, primitive index]; components [name, semantic index] */
  var T_PRIM = [['blue-600', '#2563EB'], ['blue-700', '#1D4ED8'], ['gray-900', '#111827'], ['white', '#FFFFFF']];
  var T_SEM = [['color.action.primary', 0], ['color.text.default', 2], ['color.surface.default', 3], ['color.text.on-action', 3]];
  var T_COMP = [['button.primary.bg', 0], ['link.text', 0], ['button.primary.label', 3], ['card.bg', 2]];
  if (T_HARD !== 140 || T_SEM.length !== 4 || T_COMP.filter(function (c) { return c[1] === 0; }).length !== 2) throw new Error('tokens: data');
  var TX = [30, 290, 570], TW = [200, 230, 200], TY0 = 92, TDY = 62, TH = 44;
  var ty = function (k) { return TY0 + k * TDY; };
  var T_P = ids('uds2-b-p', 4), T_S = ids('uds2-b-s', 4), T_C = ids('uds2-b-c', 4), T_AP = ids('uds2-b-a', 4);
  /* wires: primitive -> semantic (one per semantic, plus the alternative from blue-700), semantic -> component */
  var tPS = function (p, s) { return 'M ' + (TX[0] + TW[0]) + ' ' + (ty(p) + TH / 2) + ' C ' + (TX[0] + TW[0] + 30) + ' ' + (ty(p) + TH / 2) + ' ' + (TX[1] - 30) + ' ' + (ty(s) + TH / 2) + ' ' + (TX[1] - 4) + ' ' + (ty(s) + TH / 2); };
  var tSC = function (s, c) { return 'M ' + (TX[1] + TW[1]) + ' ' + (ty(s) + TH / 2) + ' C ' + (TX[1] + TW[1] + 30) + ' ' + (ty(s) + TH / 2) + ' ' + (TX[2] - 30) + ' ' + (ty(c) + TH / 2) + ' ' + (TX[2] - 4) + ' ' + (ty(c) + TH / 2); };
  var T_WPS = T_SEM.map(function (s, k) { return 'uds2-b-ws' + k; }), T_WALT = 'uds2-b-walt', T_WSC = T_COMP.map(function (c, k) { return 'uds2-b-wc' + k; });
  var T_WIRES = T_WPS.concat(T_WSC, [T_WALT]);
  var T_ALL = T_P.concat(T_S, T_C, T_AP, ['uds2-b-h0', 'uds2-b-h1', 'uds2-b-h2', 'uds2-b-tot', 'uds2-b-json', 'uds2-b-side', 'uds2-b-one',
    'uds2-b-src', 'uds2-b-build', 'uds2-b-o0', 'uds2-b-o1', 'uds2-b-o2', 'uds2-b-moral']);
  var T_TIERS = T_P.concat(T_S, T_C, ['uds2-b-h0', 'uds2-b-h1', 'uds2-b-h2']).join(' ');
  var chip = function (name, hex) { return '<span class="uds2-tn"><i class="uds2-sw" style="background:' + hex + '"></i><code>' + name + '</code></span>'; };
  /* paint the component tier with the action colour coming from primitive `p` */
  var tComps = function (a, p) {
    T_COMP.forEach(function (c, k) {
      var hex = T_PRIM[T_SEM[c[1]][1] === 0 ? p : T_SEM[c[1]][1]][1];
      a.text(T_C[k], chip(c[0], hex) + '<small>' + hex + '</small>');
    });
    a.text(T_S[0], chip(T_SEM[0][0], T_PRIM[p][1]) + '<small>→ ' + T_PRIM[p][0] + '</small>');
  };
  S.push({
    level: 'mid', id: 'uids-tokens', title: 'Design Tokens in Three Tiers', pillar: 'Tokens', file: 'tokens.md',
    tag: 'A <b>token</b> names a design decision once, so design files and code read the same value.',
    code: N5.code,
    html: svg(T_SEM.map(function (s, k) { return wire(T_WPS[k], tPS(s[1], k), { marker: 'none' }); }).join('') +
        wire(T_WALT, tPS(1, 0), { marker: 'none', cls: 'uds2-hot' }) +
        T_COMP.map(function (c, k) { return wire(T_WSC[k], tSC(c[1], k), { marker: 'none' }); }).join('')) +
      T_APPS.map(function (x, k) {
        return I(T_AP[k], 40 + k * 184, 120, '<b>' + x[0] + '</b><code>#2563EB</code><span>× ' + x[1] + '</span>', { w: 168, h: 120, cls: 'uds2-app hidden' });
      }).join('') +
      I('uds2-b-tot', 200, 280, T_HARD + ' hard-coded copies of one colour', { w: 400, cls: 'uds2-tag red hidden' }) +
      I('uds2-b-json', 40, 70, '<pre>{\n  "color": {\n    "action": {\n      "primary": {\n        "$type": "color",\n        "$value": "{color.blue.600}"\n      }\n    }\n  }\n}</pre>', { w: 330, cls: 'uds2-code hidden' }) +
      I('uds2-b-side', 410, 70, '', { w: 360, cls: 'card blue uds2-side hidden' }) +
      ['Primitive', 'Semantic', 'Component'].map(function (h, k) {
        return I('uds2-b-h' + k, TX[k], 56, h, { w: TW[k], cls: 'uds2-cap uds2-c hidden' });
      }).join('') +
      T_PRIM.map(function (p, k) { return I(T_P[k], TX[0], ty(k), chip(p[0], p[1]) + '<small>' + p[1] + '</small>', { w: TW[0], h: TH, cls: 'uds2-tok purple hidden' }); }).join('') +
      T_SEM.map(function (s, k) { return I(T_S[k], TX[1], ty(k), chip(s[0], T_PRIM[s[1]][1]) + '<small>→ ' + T_PRIM[s[1]][0] + '</small>', { w: TW[1], h: TH, cls: 'uds2-tok blue hidden' }); }).join('') +
      T_COMP.map(function (c, k) { return I(T_C[k], TX[2], ty(k), '', { w: TW[2], h: TH, cls: 'uds2-tok green hidden' }); }).join('') +
      I('uds2-b-one', 250, 350, '1 edit instead of ' + T_HARD, { w: 300, cls: 'uds2-tag green hidden' }) +
      I('uds2-b-src', 40, 170, '<code>tokens.json</code><small>one source</small>', { w: 170, h: 70, cls: 'uds2-box purple hidden' }) +
      I('uds2-b-build', 280, 170, '<code>build step</code><small>for example Style Dictionary</small>', { w: 190, h: 70, cls: 'uds2-box amber hidden' }) +
      I('uds2-b-o0', 540, 90, '<b>CSS</b><code>--color-action-primary</code>', { w: 240, h: 56, cls: 'uds2-box blue hidden' }) +
      I('uds2-b-o1', 540, 177, '<b>iOS</b><code>Color.actionPrimary</code>', { w: 240, h: 56, cls: 'uds2-box blue hidden' }) +
      I('uds2-b-o2', 540, 264, '<b>Android</b><code>color_action_primary</code>', { w: 240, h: 56, cls: 'uds2-box blue hidden' }) +
      moral('uds2-b-moral', 'Components read semantic tokens; tokens read the palette'),
    steps: [
      { line: N5.at('h', 'hard'), say: 'Today the brand blue <b>#2563EB</b> is typed by hand ' + T_HARD + ' times across four apps. A brand change means ' + T_HARD + ' edits, and some will be missed.', run: function (a) {
        paint(a, T_ALL, T_AP.join(' ') + ' uds2-b-tot');
        wires(a, T_WIRES, '');
      }, wait: 3800 },
      { line: N5.at('shape'), say: 'A <b>design token</b> gives the decision a name and stores it once. Many teams use the JSON format of the W3C Design Tokens Community Group, with <code>$type</code> and <code>$value</code>.', run: function (a) {
        a.text('uds2-b-side', hd('Anatomy of a token') + li('<b>Name</b>: color.action.primary') + li('<b>Type</b>: color') + li('<b>Value</b>: a raw value, or a reference to another token in { }') +
          li('Design tools and code both read this one file.'));
        paint(a, T_ALL, 'uds2-b-json uds2-b-side');
        wires(a, T_WIRES, '');
      }, wait: 4000 },
      { line: N5.at('tiers', 'prim'), say: '<b>Primitive</b> tokens are the raw palette: every colour you may use, named by what it is (blue-600).', run: function (a) {
        tComps(a, 0);
        paint(a, T_ALL, T_P.join(' ') + ' uds2-b-h0');
        wires(a, T_WIRES, '');
      }, wait: 3400 },
      { line: N5.at('sem'), say: '<b>Semantic</b> tokens name the <b>purpose</b>: “the colour for main actions”. Each one points to a primitive.', run: function (a) {
        tComps(a, 0);
        paint(a, T_ALL, T_P.concat(T_S).join(' ') + ' uds2-b-h0 uds2-b-h1');
        wires(a, T_WIRES, T_WPS.join(' '));
      }, wait: 3600 },
      { line: N5.at('comp'), say: '<b>Component</b> tokens map one part of one component to a semantic token: the primary button background uses color.action.primary.', run: function (a) {
        tComps(a, 0);
        paint(a, T_ALL, T_TIERS);
        wires(a, T_WIRES, T_WPS.concat(T_WSC).join(' '));
      }, wait: 3800 },
      { line: N5.at('change', 'change1'), say: 'Rebrand: point <b>color.action.primary</b> at blue-700. The button and the link update everywhere: <b>1 edit instead of ' + T_HARD + '</b>.', run: function (a) {
        tComps(a, 1);
        paint(a, T_ALL, T_TIERS + ' uds2-b-one');
        wires(a, T_WIRES, T_WPS.slice(1).concat(T_WSC, [T_WALT]).join(' '));
        a.flash(T_S[0]); a.later(300, function () { a.flash(T_C[0]); a.flash(T_C[1]); });
      }, wait: 4000 },
      { line: N5.at('out', 'out1'), say: 'A <b>build step</b> turns the one token file into the formats each platform needs: CSS variables, iOS and Android resources.', run: function (a) {
        paint(a, T_ALL, 'uds2-b-src uds2-b-build uds2-b-o0 uds2-b-o1 uds2-b-o2');
        wires(a, T_WIRES, '');
        a.send('uds2-b-src', 'uds2-b-build', 'json');
        a.later(500, function () { ['uds2-b-o0', 'uds2-b-o1', 'uds2-b-o2'].forEach(function (o) { a.send('uds2-b-build', o, '▪'); }); });
      }, wait: 3800 },
      { line: N5.at('name', 'name1'), say: 'Name tokens by <b>purpose</b>. “blue-button” breaks the day the button turns green; “color.action.primary” still makes sense.', run: function (a) {
        a.text('uds2-b-side', hd('Good and bad names') + li('✗ <code>blue-button</code>: describes the look', 'uds2-warn') + li('✗ <code>color-2</code>: means nothing', 'uds2-warn') +
          li('✓ <code>color.action.primary</code>', 'uds2-ok') + li('✓ <code>color.text.danger</code>', 'uds2-ok') + li('Pattern: category · purpose · variant · state'));
        paint(a, T_ALL, 'uds2-b-json uds2-b-side');
        wires(a, T_WIRES, '');
      }, wait: 4000 },
      { line: N5.at('take', 'take1'), say: 'Components read <b>semantic</b> tokens; semantic tokens read the <b>palette</b>. That one layer of indirection makes change cheap.', run: function (a) {
        tComps(a, 1);
        paint(a, T_ALL, T_TIERS + ' uds2-b-moral');
        wires(a, T_WIRES, T_WPS.slice(1).concat(T_WSC, [T_WALT]).join(' '));
      }, wait: 4000 }
    ]
  });

  /* ======================= 6. Responsive layout ======================= */
  var N6 = notes('responsive', [
    ['h', '# Responsive layout · one page, every width'],
    ['shrink', 'A desktop layout shrunk onto a phone is unreadable'],
    ['', ''],
    ['bp', '# Breakpoints (mobile first)'],
    ['bp1', '360 px: 1 column · margin 16 · gutter 16'],
    ['bp2', '768 px: 2 columns · margin 24 · gutter 24'],
    ['bp3', '1280 px: 4 columns · container 1200 · gutter 32'],
    ['card', 'Card = (width − 2 × margin − gutters) ÷ columns'],
    ['', ''],
    ['touch', '# Touch targets'],
    ['touch1', 'WCAG 2.2 minimum 24 × 24 CSS px · Apple 44 pt · Material 48 dp'],
    ['', ''],
    ['reflow', '# Reflow and zoom (WCAG)'],
    ['reflow1', 'Works at 320 CSS px wide = 1280 px at 400% zoom'],
    ['', ''],
    ['cq', '# Content decides'],
    ['cq1', 'Break where the content breaks; container queries for components'],
    ['', ''],
    ['take', '# Takeaway'],
    ['take1', 'Design the smallest screen first, then let it grow']
  ]);
  /* [viewport width, columns, gutter, margin]; the 1280 margin centres a 1200 container */
  var BP = [[360, 1, 16, 16], [768, 2, 24, 24], [1280, 4, 32, 40]];
  var cardW = function (b) { return (b[0] - 2 * b[3] - (b[1] - 1) * b[2]) / b[1]; };
  var BPW = BP.map(cardW);
  if (BPW.join(',') !== '328,348,276' || BP[2][0] - 2 * BP[2][3] !== 1200) throw new Error('responsive: data');
  var R_K = 0.5, R_TOP = 84, R_CH = 104;
  var R_CARDS = ids('uds2-c-k', 4);
  var R_ALL = R_CARDS.concat(['uds2-c-vp', 'uds2-c-lab', 'uds2-c-side', 'uds2-c-t0', 'uds2-c-t1', 'uds2-c-t2', 'uds2-c-zoom', 'uds2-c-cq0', 'uds2-c-cq1', 'uds2-c-f', 'uds2-c-moral']);
  /* lay out the viewport frame and 4 cards: viewport b, using the layout of bp `lay` scaled to fit (for the "shrunk" view) */
  var rLayout = function (a, b, lay, x0) {
    var vw = b[0] * R_K, fx = x0 === undefined ? Math.round(400 - vw / 2) : x0, s = b[0] / lay[0];
    a.move('uds2-c-vp', fx, R_TOP - 26);
    a.css('uds2-c-vp', 'width', vw + 'px');
    var w = cardW(lay) * s * R_K, g = lay[2] * s * R_K, m = lay[3] * s * R_K, h = R_CH * (lay === b ? 0.5 : s * 0.5);
    var rows = Math.ceil(R_CARDS.length / lay[1]);
    a.css('uds2-c-vp', 'height', Math.round(26 + 2 * m + rows * h + (rows - 1) * g) + 'px');
    R_CARDS.forEach(function (id, k) {
      var col = k % lay[1], row = Math.floor(k / lay[1]);
      a.move(id, Math.round(fx + m + col * (w + g)), Math.round(R_TOP + m + row * (h + g)));
      a.css(id, 'width', Math.round(w) + 'px');
      a.css(id, 'height', Math.round(h) + 'px');
    });
  };
  var rLab = function (a, b, extra) {
    a.text('uds2-c-lab', 'viewport <b>' + b[0] + ' px</b> · ' + b[1] + ' col · gutter ' + b[2] + (extra || ''));
  };
  var R_VIEW = R_CARDS.join(' ') + ' uds2-c-vp uds2-c-lab';
  S.push({
    level: 'mid', id: 'uids-responsive', title: 'Responsive Layout and Breakpoints', pillar: 'Layout', file: 'responsive.md',
    tag: 'The same content <b>reflows</b> from one column on a phone to four on a laptop.',
    code: N6.code,
    html:
      I('uds2-c-vp', 220, R_TOP - 26, '<i></i><i></i><i></i>', { w: 180, h: 300, cls: 'uds2-vp hidden' }) +
      R_CARDS.map(function (id) { return I(id, 230, R_TOP, '<i></i><i></i>', { w: 160, h: 52, cls: 'uds2-card hidden' }); }).join('') +
      I('uds2-c-lab', 100, 22, '', { w: 600, cls: 'uds2-cap uds2-c hidden' }) +
      I('uds2-c-side', 470, 70, '', { w: 300, cls: 'card blue uds2-side hidden' }) +
      [[24, 'WCAG 2.2 minimum', '24 × 24 CSS px', 'amber'], [44, 'Apple guideline', '44 × 44 pt', 'blue'], [48, 'Material guideline', '48 × 48 dp', 'green']].map(function (t, k) {
        return I('uds2-c-t' + k, 60 + k * 240, 90, '<div class="uds2-tg" style="width:' + t[0] * 2 + 'px;height:' + t[0] * 2 + 'px"><span>+</span></div><b>' + t[1] + '</b><small>' + t[2] + '</small>', { w: 200, cls: 'uds2-tgw ' + t[3] + ' hidden' });
      }).join('') +
      I('uds2-c-zoom', 470, 70, '', { w: 300, cls: 'card purple uds2-side hidden' }) +
      I('uds2-c-cq0', 40, 80, '<div class="uds2-cqc uds2-cq-row"><i></i><div><b></b><b></b><b></b></div></div><small>wide container: image beside text</small>', { w: 420, cls: 'uds2-cq hidden' }) +
      I('uds2-c-cq1', 520, 80, '<div class="uds2-cqc"><i></i><div><b></b><b></b><b></b></div></div><small>narrow container: stacked</small>', { w: 220, cls: 'uds2-cq hidden' }) +
      I('uds2-c-f', 40, 320, '', { w: 720, cls: 'uds2-formula hidden' }) +
      moral('uds2-c-moral', 'Design the smallest screen first, then let it grow'),
    steps: [
      { line: N6.at('h', 'shrink'), say: 'A four-column desktop page squeezed onto a <b>360 px</b> phone: each card is about a quarter of its size, and the text would be far too small to read.', run: function (a) {
        rLayout(a, BP[0], BP[2], 140);
        rLab(a, BP[0], ' · desktop layout shrunk');
        a.text('uds2-c-side', hd('Shrunk, not responsive') + li('Cards are ' + Math.round(BPW[2] * BP[0][0] / BP[2][0]) + ' px wide instead of ' + BPW[2] + '.', 'uds2-warn') + li('Users pinch, zoom and scroll sideways.'));
        paint(a, R_ALL, R_VIEW + ' uds2-c-side');
        a.add('uds2-c-vp', 'uds2-bad');
      }, wait: 3800 },
      { line: N6.at('bp', 'bp1'), say: '<b>Mobile first</b>: design the narrowest screen first. At 360 px the cards stack in <b>one column</b>, each ' + BPW[0] + ' px wide.', run: function (a) {
        rLayout(a, BP[0], BP[0], 140);
        rLab(a, BP[0]);
        a.rm('uds2-c-vp', 'uds2-bad');
        a.text('uds2-c-side', hd('360 px · 1 column') + li('Card = ' + BP[0][0] + ' − 2 × ' + BP[0][3] + ' = <b>' + BPW[0] + ' px</b>') + li('One clear reading path, top to bottom.'));
        paint(a, R_ALL, R_VIEW + ' uds2-c-side');
      }, wait: 3800 },
      { line: N6.at('bp2'), say: 'At the <b>768 px</b> breakpoint there is room for <b>two columns</b>: (768 − 48 − 24) ÷ 2 = ' + BPW[1] + ' px per card.', run: function (a) {
        rLayout(a, BP[1], BP[1], 40);
        rLab(a, BP[1]);
        a.rm('uds2-c-vp', 'uds2-bad');
        a.text('uds2-c-side', hd('768 px · 2 columns') + li('Margin and gutter grow to ' + BP[1][2] + ' px.') + li('Card = <b>' + BPW[1] + ' px</b>'));
        paint(a, R_ALL, R_VIEW + ' uds2-c-side');
      }, wait: 3800 },
      { line: N6.at('bp3'), say: 'At <b>1280 px</b> the layout uses <b>four columns</b> inside a 1200 px container: (1200 − 3 × 32) ÷ 4 = ' + BPW[2] + ' px.', run: function (a) {
        rLayout(a, BP[2], BP[2]);
        rLab(a, BP[2], ' · container 1200');
        a.rm('uds2-c-vp', 'uds2-bad');
        a.text('uds2-c-f', BP.map(function (b, k) { return b[0] + ' px → <b>' + BPW[k] + '</b>'; }).join(' · '));
        paint(a, R_ALL, R_VIEW + ' uds2-c-f');
      }, wait: 3800 },
      { line: N6.at('card'), say: 'One formula gives every card width: <b>(width − 2 × margin − gutters) ÷ columns</b>. Margins and gutters are tokens that change per breakpoint.', run: function (a) {
        rLayout(a, BP[2], BP[2]);
        rLab(a, BP[2], ' · container 1200');
        a.text('uds2-c-f', '(1280 − 2 × 40 − 3 × 32) ÷ 4 = <b>' + BPW[2] + ' px</b>');
        paint(a, R_ALL, R_VIEW + ' uds2-c-f');
        a.flash('uds2-c-f');
      }, wait: 3800 },
      { line: N6.at('touch', 'touch1'), say: 'Fingers are wider than a mouse pointer. WCAG 2.2 sets a minimum target of <b>24 × 24 CSS px</b>; Apple and Material guidelines suggest 44 pt and 48 dp.', run: function (a) {
        paint(a, R_ALL, 'uds2-c-t0 uds2-c-t1 uds2-c-t2');
      }, wait: 3800 },
      { line: N6.at('reflow', 'reflow1'), say: 'WCAG also asks that content <b>reflows</b> at 320 CSS px wide without sideways scrolling, which is what a 1280 px screen shows at 400% zoom.', run: function (a) {
        rLayout(a, [320, 1, 16, 16], [320, 1, 16, 16], 140);
        rLab(a, [320, 1, 16, 16], ' · 400% zoom');
        a.text('uds2-c-zoom', hd('Reflow at 320 px') + li('Same content, one column, no sideways scroll.') + li('Text can be enlarged to 200% without loss.') + li('Exceptions: data tables, maps, diagrams.'));
        paint(a, R_ALL, R_VIEW + ' uds2-c-zoom');
      }, wait: 4000 },
      { line: N6.at('cq', 'cq1'), say: 'Pick breakpoints where <b>your content</b> starts to look wrong, not by device names. <b>Container queries</b> let one card adapt to the space its parent gives it.', run: function (a) {
        paint(a, R_ALL, 'uds2-c-cq0 uds2-c-cq1');
      }, wait: 3800 },
      { line: N6.at('take', 'take1'), say: 'Start with the <b>smallest screen</b>, add breakpoints only when content needs them, and keep targets big enough to tap.', run: function (a) {
        rLayout(a, BP[1], BP[1], 40);
        rLab(a, BP[1]);
        a.text('uds2-c-side', hd('Recap') + li('Mobile first, then 768, then 1280.') + li('Card width from one formula.') + li('Targets ≥ 24 px; reflow at 320 px.'));
        paint(a, R_ALL, R_VIEW + ' uds2-c-side uds2-c-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'uids-components': {
      facts: [['Component', 'A reusable piece of UI with a fixed anatomy and a set of props'],
        ['Props', 'The settings that choose a version: variant, size, state, icon…'],
        ['States', 'Default, hover, focus, pressed, disabled, loading; each needs its own look'],
        ['Atomic design', 'Brad Frost’s model: atoms → molecules → organisms → templates → pages']],
      pitfalls: ['Designing only the default state and leaving focus, disabled and loading to chance.',
        'A “boolean explosion”: ten on/off props that combine into versions nobody designed.',
        'Detaching a component in the design tool to tweak it, which breaks future updates.'],
      uses: ['A shared Button used by web, mobile and internal tools.',
        'Design reviews that check “which variant and size?” instead of pixel values.'],
      interview: [{ q: 'What makes a good component API?', a: 'A small number of clear props with names that describe purpose (variant="danger", not color="red"), sensible defaults, every state designed, and no combinations that produce an unreadable result.' },
        { q: 'Why design the disabled and focus states?', a: 'Users meet them every day. Focus is how keyboard users see where they are, and an unclear disabled state makes people think the product is broken.' }]
    },
    'uids-tokens': {
      facts: [['Design token', 'A named design decision (colour, space, type, radius, motion) stored once'],
        ['Primitive token', 'A raw value in the palette, named by what it is (blue-600)'],
        ['Semantic token', 'A purpose that points to a primitive (color.action.primary)'],
        ['DTCG format', 'JSON with $type and $value; references to other tokens are written in { }']],
      pitfalls: ['Letting components read primitives directly, so dark mode or a rebrand still needs many edits.',
        'Names that describe the look (blue-button) instead of the purpose.',
        'Too many tiers and tokens: nobody can find the right one, so people hard-code again.'],
      uses: ['Generating CSS variables and mobile resources from one file in CI.',
        'Switching themes (dark mode, brands) by remapping semantic tokens.'],
      interview: [{ q: 'Why add a semantic tier instead of using palette colours directly?', a: 'It separates purpose from value. Components ask for “the main action colour”; the theme decides which palette colour that is, so a rebrand or dark mode changes one mapping instead of every component.' },
        { q: 'What does a build step like Style Dictionary do?', a: 'It reads the token source file and writes platform outputs such as CSS custom properties, iOS and Android resources, so every platform uses the same values.' }]
    },
    'uids-responsive': {
      facts: [['Breakpoint', 'A width where the layout changes (for example 768 px: 1 → 2 columns)'],
        ['Mobile first', 'Design and code the narrowest layout first, then add rules for wider screens'],
        ['Target size (WCAG 2.2, 2.5.8)', 'At least 24 × 24 CSS px for pointer targets at level AA, with some exceptions'],
        ['Reflow (WCAG 1.4.10)', 'Content works at 320 CSS px wide without scrolling in two directions']],
      pitfalls: ['Picking breakpoints from device names, which change every year.',
        'Hiding important content on mobile instead of reordering it.',
        'Tiny icon buttons that are hard to hit with a thumb.'],
      uses: ['Card grids that go from 1 to 2 to 4 columns.',
        'Components that use container queries to switch between stacked and side-by-side layouts.'],
      interview: [{ q: 'How do you choose breakpoints?', a: 'Start with the smallest layout, widen the window, and add a breakpoint where the content starts to look wrong (lines too long, cards too wide). Then round to a few shared values.' },
        { q: 'What is the difference between a media query and a container query?', a: 'A media query reacts to the viewport size; a container query reacts to the size of a parent element, so the same component can adapt wherever it is placed.' }]
    }
  });
})();
