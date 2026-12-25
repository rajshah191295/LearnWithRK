/* React track: Real world lessons (level 'pro'): a stale-closure / effect-loop incident, accessible components,
 * testing components, structuring a mid-size app.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items and every step sets its values),
 * so jumping lands on the same picture as playback. Every class and id starts with treact-p- (CSS: realworld.css).
 * All people, companies and figures are fictional examples; numbers come from the fixed data and are checked. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var painter = function (all) {
    return function (a, shown) {
      var on = shown.split(' ');
      var off = all.split(' ').filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off.join(' '));
      a.show(shown);
    };
  };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'treact-p-note amber hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  var S = [];

  /* ======================= 1. Incident: stale closure & effect loop ======================= */
  var SC_TICKS = [1, 2, 3, 4, 5];                       /* seconds after mount */
  var SC_EXP = SC_TICKS.map(function (t) { return 0 + t; });
  var SC_STALE = SC_TICKS.map(function () { return 0 + 1; });   /* count is always 0 in the closure */
  var SC_LAT_MS = 200, SC_TABS = 6, SC_BEFORE = 12;      /* one round trip per 200 ms, 6 open tabs, normal rate */
  var SC_LOOP = 60000 / SC_LAT_MS * SC_TABS;
  var SC_REQ = [SC_BEFORE, SC_LOOP, SC_BEFORE];
  if (SC_LOOP !== 1800 || SC_LOOP / SC_BEFORE !== 150 || SC_EXP.join() !== '1,2,3,4,5' || SC_STALE.join() !== '1,1,1,1,1') throw new Error('stale-closure: data');
  var scCells = ids('treact-p-sc-a', SC_TICKS.length);
  var scNodes = ids('treact-p-sc-n', 4), scWires = ids('treact-p-sc-w', 4);
  var SC_ALL = 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-rq treact-p-sc-obj treact-p-sc-nt treact-p-sc-moral ' + scNodes.join(' ');
  var scPaint = painter(SC_ALL);
  var scTicks = function (a, vals, tn) { scCells.forEach(function (id, i) { a.text(id, vals ? String(vals[i]) : '–'); tone(a, id, vals ? tn : ''); }); };
  var scBars = function (a, n) {
    SC_REQ.forEach(function (v, i) {
      a.css('treact-p-sc-r' + i + 'b', 'width', i < n ? (100 * v / SC_LOOP).toFixed(1) + '%' : '0%');
      a.text('treact-p-sc-r' + i + 'v', i < n ? comma(v) : '–');
    });
  };
  var scLoop = function (a, on, tn) {
    if (on) { a.show(scNodes); a.add(scWires, 'drawn'); tone(a, scNodes, tn); } else { a.hide(scNodes); a.rm(scWires, 'drawn'); }
  };
  var tickRow = function (label, vals, idp) {
    return '<div class="treact-p-trow"><span class="treact-p-k">' + label + '</span>' + vals.map(function (v, i) {
      return '<span class="treact-p-tk"' + (idp ? ' id="' + idp + i + '"' : '') + '>' + v + '</span>';
    }).join('') + '</div>';
  };
  var NODE = [[420, 44, 'render'], [640, 44, 'effect runs'], [640, 176, 'fetchSales()'], [420, 176, 'setRows(data)']];

  S.push({
    level: 'pro', id: 'stale-closure', title: 'Incident: Stale Closure & Effect Loop', pillar: 'Debugging', file: 'Dashboard.jsx',
    tag: 'Two classic hook bugs in one deploy: an interval that reads a <b>stale value</b>, and an effect whose dependency changes on every render, causing a <b>fetch loop</b>.',
    code: [
      '// KumoMart ops dashboard (fictional)',
      'function LiveOrders() {',
      '  const [count, setCount] = useState(0);',
      '  useEffect(() => {',
      '    const id = setInterval(() => {',
      '      setCount(count + 1); // BUG: count is 0 here',
      '    }, 1000);',
      '    return () => clearInterval(id);',
      '  }, []);',
      '  // FIX: setCount(c => c + 1)',
      '}',
      '',
      'function Sales({ region }) {',
      '  const [rows, setRows] = useState([]);',
      '  const filters = { region, days: 7 }; // new each render',
      '  useEffect(() => {',
      '    fetchSales(filters).then(setRows);',
      '  }, [filters]); // BUG: always a new object',
      '  // FIX: useEffect(() => {',
      '  //   fetchSales({ region, days: 7 }).then(setRows);',
      '  // }, [region]);',
      '}'
    ].join('\n'),
    html: svg(
      wire('treact-p-sc-w0', 'M 542 62 L 638 62') +
      wire('treact-p-sc-w1', 'M 740 82 L 740 174') +
      wire('treact-p-sc-w2', 'M 638 194 L 542 194') +
      wire('treact-p-sc-w3', 'M 440 174 L 440 82')) +
      I('treact-p-sc-hl', 20, 8, 'KumoMart ops dashboard · incident <b>INC-214</b> (fictional)', { cls: 'label hidden' }) +
      I('treact-p-sc-tk', 20, 34, '<div class="hd">&lt;LiveOrders /&gt; · one tick per second</div>' +
        tickRow('Second', SC_TICKS) + tickRow('Expected', SC_EXP) + tickRow('On screen', SC_TICKS.map(function () { return '–'; }), 'treact-p-sc-a'),
        { w: 370, cls: 'card blue hidden' }) +
      I('treact-p-sc-rq', 20, 214, '<div class="hd">&lt;Sales /&gt; · API requests per minute</div>' +
        ['Before deploy', 'After deploy', 'After the fix'].map(function (l, i) {
          return '<div class="treact-p-brow"><span class="treact-p-bl">' + l + '</span><span class="treact-p-bar"><i id="treact-p-sc-r' + i + 'b"></i></span>' +
            '<b class="treact-p-bv" id="treact-p-sc-r' + i + 'v">–</b></div>';
        }).join(''), { w: 370, cls: 'card purple hidden' }) +
      NODE.map(function (n, i) { return I('treact-p-sc-n' + i, n[0], n[1], n[2], { w: 120, h: 36, cls: 'treact-p-node hidden' }); }).join('') +
      I('treact-p-sc-obj', 470, 106, '<span id="treact-p-sc-objt">–</span>', { w: 250, cls: 'treact-p-chip red hidden' }) +
      noteBox('treact-p-sc-nt', 410, 240, 370) +
      moral('treact-p-sc-moral', 'Stale value? Use the updater. Effect loop? Find what changes every render.'),
    steps: [
      { line: [0, 1, 2], say: 'Incident at <b>KumoMart</b> (fictional): after Monday’s deploy, the live order counter is stuck at <b>1</b>, and API traffic has exploded.', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-nt'); scLoop(a, false); scTicks(a, null); scBars(a, 0);
        note(a, 'treact-p-sc-nt', 'amber', 'Two symptoms, one deploy. Take them one at a time: first the counter, then the traffic.');
      }, wait: 3200 },
      { line: [3, 4, 5, 6, 7, 8], say: 'The interval is created once (deps <code>[]</code>), so its callback is a <b>closure</b> over the first render, where <code>count</code> is 0. Every tick sets 0 + 1 = <b>1</b>.', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-nt'); scLoop(a, false); scBars(a, 0);
        scTicks(a, SC_STALE, 'red');
        note(a, 'treact-p-sc-nt', 'red', 'The callback still sees <code>count = 0</code> from render 1. React re-renders, but this old function never gets the new value.');
      }, wait: 3600 },
      { line: [5, 9], say: 'Fix: the <b>functional updater</b> <code>setCount(c =&gt; c + 1)</code>. React passes the latest value, so the callback no longer reads <code>count</code> at all.', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-nt'); scLoop(a, false); scBars(a, 0);
        scTicks(a, SC_EXP, 'green');
        note(a, 'treact-p-sc-nt', 'green', 'Counter fixed: 1, 2, 3, 4, 5. No new dependency, so the interval is still created only once.');
      }, wait: 3400 },
      { line: [12, 13, 16], say: 'Second symptom, the sales panel: requests per minute went from <b>' + comma(SC_BEFORE) + '</b> to <b>' + comma(SC_LOOP) + '</b>, ' + (SC_LOOP / SC_BEFORE) + ' times the normal rate.', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-rq treact-p-sc-nt'); scLoop(a, false); scTicks(a, SC_EXP, 'green');
        a.later(250, function () { scBars(a, 2); });
        note(a, 'treact-p-sc-nt', 'red', 'The API team sees ' + comma(SC_LOOP) + ' requests a minute from the dashboard alone. Nobody is clicking anything.');
      }, wait: 3400 },
      { line: [14], say: '<code>filters</code> is a <b>new object on every render</b>. React compares dependencies with <code>Object.is</code>, so it always looks changed.', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-rq treact-p-sc-obj treact-p-sc-nt'); scLoop(a, false); scTicks(a, SC_EXP, 'green'); scBars(a, 2);
        tone(a, 'treact-p-sc-obj', 'red'); a.text('treact-p-sc-objt', 'Object.is(oldFilters, newFilters) → <b>false</b>');
        note(a, 'treact-p-sc-nt', 'amber', 'Same values inside, but a different object each time. Objects, arrays and functions made during render all behave like this.');
      }, wait: 3600 },
      { line: [15, 16, 17], say: 'The effect fetches, <code>setRows</code> triggers a render, the render makes a new <code>filters</code>, and the effect fires again: an <b>endless loop</b>.', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-rq treact-p-sc-obj treact-p-sc-nt ' + scNodes.join(' ')); scTicks(a, SC_EXP, 'green'); scBars(a, 2);
        scLoop(a, true, 'red');
        tone(a, 'treact-p-sc-obj', 'red'); a.text('treact-p-sc-objt', 'Object.is(oldFilters, newFilters) → <b>false</b>');
        a.send('treact-p-sc-n2', 'treact-p-sc-n3', 'rows', 'bad');
        note(a, 'treact-p-sc-nt', 'red', 'One round trip every ' + SC_LAT_MS + ' ms = ' + (60000 / SC_LAT_MS) + ' a minute per tab. × ' + SC_TABS + ' open tabs = <b>' + comma(SC_LOOP) + '</b> requests a minute.');
      }, wait: 3800 },
      { line: [18, 19, 20], say: 'Fix: depend on <b>primitives</b> (<code>[region]</code>) and build the object inside the effect, or wrap it in <code>useMemo</code>. Same region, so the effect is skipped.', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-rq treact-p-sc-obj treact-p-sc-nt ' + scNodes.join(' ')); scTicks(a, SC_EXP, 'green');
        scLoop(a, true, 'green'); a.rm('treact-p-sc-w3', 'drawn');
        scBars(a, 3);
        tone(a, 'treact-p-sc-obj', 'green'); a.text('treact-p-sc-objt', 'Object.is("kanto", "kanto") → <b>true</b> · skip');
        note(a, 'treact-p-sc-nt', 'green', 'The render no longer restarts the effect. Traffic is back to ' + comma(SC_BEFORE) + ' requests a minute.');
      }, wait: 3600 },
      { line: [3, 17], say: 'Prevention: make the <b>exhaustive-deps</b> lint rule an error in CI, and alert on requests per minute so a loop is caught in minutes.', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-rq treact-p-sc-nt'); scTicks(a, SC_EXP, 'green'); scBars(a, 3); scLoop(a, false);
        note(a, 'treact-p-sc-nt', 'blue', '<b>eslint-plugin-react-hooks</b> flags both bugs: the missing <code>count</code> dependency and an object that changes every render. Also add a cleanup that ignores late responses.');
      }, wait: 3800 },
      { line: [9, 20], say: 'Two bugs, one root idea: an effect sees the values of <b>the render that created it</b>.', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-rq treact-p-sc-nt treact-p-sc-moral'); scTicks(a, SC_EXP, 'green'); scBars(a, 3); scLoop(a, false);
        note(a, 'treact-p-sc-nt', 'blue', '<b>eslint-plugin-react-hooks</b> flags both bugs: the missing <code>count</code> dependency and an object that changes every render. Also add a cleanup that ignores late responses.');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Accessible components ======================= */
  var AY_SEV = ['red', 'amber', 'amber', 'blue', 'blue'];       /* critical, high, high, medium, medium */
  var AY_TASKS = 4, AY_KB_BEFORE = 1, AY_KB_AFTER = 4;
  var AY_CR = [3.1, 4.5, 7.2];                                   /* before, AA minimum, after */
  if (AY_KB_AFTER !== AY_TASKS || !(AY_CR[0] < AY_CR[1] && AY_CR[1] < AY_CR[2]) || AY_SEV.length !== 5) throw new Error('a11y: data');
  var AY_SEVL = ['Critical', 'High', 'High', 'Medium', 'Medium'];
  var AY_TXT = [
    'Reserve is a <code>&lt;div onClick&gt;</code>: no focus, no Enter key',
    'The card number input has no label',
    'Booking dialog: focus stays on the page behind',
    'The booking result is not announced',
    'Grey help text has a contrast of 3.1:1'
  ];
  var ayRows = ids('treact-p-ay-r', 5);
  var AY_ALL = 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-fc treact-p-ay-sc treact-p-ay-nt treact-p-ay-moral';
  var ayPaint = painter(AY_ALL);
  var ayFix = function (a, n) {
    ayRows.forEach(function (id, i) {
      a.text(id + 's', i < n ? 'Fixed' : 'Open');
      tone(a, id + 's', i < n ? 'green' : 'red');
    });
  };
  var aySr = function (a, html) { a.text('treact-p-ay-srt', html); };
  var ayFocus = function (a, n) {
    ['treact-p-ay-f0', 'treact-p-ay-f1', 'treact-p-ay-f2'].forEach(function (id, i) { tone(a, id, i < n ? (i === 1 ? 'purple' : 'green') : 'gray'); if (i < n) a.rm(id, 'dim'); else a.add(id, 'dim'); });
  };
  var ayScore = function (a, n) {
    a.text('treact-p-ay-c0', n > 0 ? AY_CR[0] + ':1 → <b>' + AY_CR[2] + ':1</b>' : AY_CR[0] + ':1');
    a.text('treact-p-ay-k0', n > 1 ? AY_KB_BEFORE + ' / ' + AY_TASKS + ' → <b>' + AY_KB_AFTER + ' / ' + AY_TASKS + '</b>' : AY_KB_BEFORE + ' / ' + AY_TASKS);
  };

  S.push({
    level: 'pro', id: 'a11y', title: 'Accessible Components', pillar: 'Accessibility', file: 'Booking.jsx',
    tag: 'An audit of a public library’s booking page: use <b>native elements</b>, label every input, manage <b>focus</b> in dialogs and announce results, then re-test with a keyboard.',
    code: [
      '// Hikari City Library booking (fictional)',
      '// BEFORE: <div onClick={reserve}>Reserve</div>',
      '<button type="button" onClick={openDialog}>',
      '  Reserve',
      '</button>',
      '',
      '<label htmlFor="card">Library card no.</label>',
      '<input id="card" value={card} onChange={onCard} />',
      '',
      'function BookingDialog({ open, onClose, children }) {',
      '  const ref = useRef(null);',
      '  useEffect(() => {',
      '    if (open) ref.current.showModal();',
      '    else ref.current.close();',
      '  }, [open]);',
      '  return <dialog ref={ref} onClose={onClose}>{children}</dialog>;',
      '}',
      '',
      '<p role="status">{message}</p>  // polite live region'
    ].join('\n'),
    html:
      I('treact-p-ay-hl', 20, 8, 'Hikari City Library (fictional) · pre-launch accessibility audit', { cls: 'label hidden' }) +
      I('treact-p-ay-tb', 20, 34, '<div class="hd">Audit findings</div>' + AY_TXT.map(function (t, i) {
        return '<div class="treact-p-arow" id="treact-p-ay-r' + i + '"><span class="treact-p-an">' + (i + 1) + '</span><span class="treact-p-at">' + t + '</span>' +
          '<span class="treact-p-sev ' + AY_SEV[i] + '">' + AY_SEVL[i] + '</span><span class="treact-p-st red" id="treact-p-ay-r' + i + 's">Open</span></div>';
      }).join(''), { w: 470, cls: 'card gray hidden' }) +
      I('treact-p-ay-sr', 510, 34, '<div class="hd">Screen reader says</div><div class="treact-p-say" id="treact-p-ay-srt">–</div>', { w: 270, cls: 'card purple hidden' }) +
      I('treact-p-ay-fc', 510, 150, '<div class="hd">Keyboard focus</div><div class="treact-p-fpath">' +
        '<span class="treact-p-chip" id="treact-p-ay-f0">Reserve</span><i>→</i><span class="treact-p-chip" id="treact-p-ay-f1">dialog</span><i>→</i>' +
        '<span class="treact-p-chip" id="treact-p-ay-f2">Reserve</span></div>', { w: 270, cls: 'card blue hidden' }) +
      I('treact-p-ay-sc', 20, 306, '<div class="field"><i>Help text contrast (AA needs 4.5:1)</i><b id="treact-p-ay-c0">–</b></div>' +
        '<div class="field"><i>Tasks possible with keyboard only</i><b id="treact-p-ay-k0">–</b></div>', { w: 470, cls: 'card green hidden' }) +
      noteBox('treact-p-ay-nt', 510, 252, 270) +
      moral('treact-p-ay-moral', 'Use the native element first; add ARIA only to fill the gaps.'),
    steps: [
      { line: [0], say: 'Hikari City (fictional) runs a public library. Before launch, an audit against <b>JIS X 8341-3</b>, Japan’s web accessibility standard, found <b>5</b> issues in the booking components.', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-nt'); ayFix(a, 0); ayFocus(a, 0); ayScore(a, 0);
        note(a, 'treact-p-ay-nt', 'amber', 'Public-sector sites in Japan are expected to meet this standard. It matches WCAG 2.0, so the same fixes apply worldwide.');
      }, wait: 3800 },
      { line: [1, 2, 3, 4], say: 'A <code>&lt;div&gt;</code> with <code>onClick</code> cannot be reached with Tab and ignores Enter. A real <code>&lt;button&gt;</code> gets focus, keys and a role for free.', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-nt'); ayFix(a, 1); ayFocus(a, 0); ayScore(a, 0);
        aySr(a, 'Before: “Reserve” (Tab skips it)<br>After: “Reserve, <b>button</b>”');
        note(a, 'treact-p-ay-nt', 'green', 'Finding 1 fixed with one tag. Adding <code>role</code>, <code>tabIndex</code> and key handlers to a div takes far more code.');
      }, wait: 3600 },
      { line: [6, 7], say: 'Link a <code>&lt;label&gt;</code> to the input with <code>htmlFor</code> and <code>id</code>. The screen reader now says what to type, and clicking the label focuses the field.', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-nt'); ayFix(a, 2); ayFocus(a, 0); ayScore(a, 0);
        aySr(a, '“Library card no., <b>edit text</b>”');
        note(a, 'treact-p-ay-nt', 'green', 'A placeholder is not a label: it disappears as soon as the user types.');
      }, wait: 3400 },
      { line: [9, 10, 11, 12, 13, 14, 15], say: 'The native <code>&lt;dialog&gt;</code> opened with <code>showModal()</code> moves focus inside, makes the page behind <b>inert</b>, and closes on Escape.', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-fc treact-p-ay-nt'); ayFix(a, 2); ayFocus(a, 2); ayScore(a, 0);
        aySr(a, '“Book a slot, <b>dialog</b>”');
        note(a, 'treact-p-ay-nt', 'blue', 'Tab now cycles inside the dialog only. A home-made div “modal” needs its own focus trap to do this.');
      }, wait: 3600 },
      { line: [13, 15], say: 'When the dialog closes, focus goes <b>back to the button</b> that opened it, so a keyboard user does not lose their place on the page.', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-fc treact-p-ay-nt'); ayFix(a, 3); ayFocus(a, 3); ayScore(a, 0);
        aySr(a, '“Reserve, <b>button</b>”');
        note(a, 'treact-p-ay-nt', 'green', 'Finding 3 fixed. Test it: open, press Escape, and check where the focus ring is.');
      }, wait: 3400 },
      { line: [18], say: 'Status messages go in a <b>live region</b>. <code>role="status"</code> is polite: it is read after the current speech, without moving focus.', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-fc treact-p-ay-nt'); ayFix(a, 4); ayFocus(a, 3); ayScore(a, 0);
        aySr(a, '“Booked: 2 Dec, 14:00”');
        note(a, 'treact-p-ay-nt', 'amber', 'Render the empty region on page load and change only its text. A region added at the same moment as its message is often not read.');
      }, wait: 3800 },
      { line: [0], say: 'Normal text needs a contrast ratio of at least <b>' + AY_CR[1] + ':1</b> (level AA). The grey help text at ' + AY_CR[0] + ':1 fails; the new colour gives ' + AY_CR[2] + ':1.', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-fc treact-p-ay-sc treact-p-ay-nt'); ayFix(a, 5); ayFocus(a, 3); ayScore(a, 1);
        aySr(a, '“Booked: 2 Dec, 14:00”');
        note(a, 'treact-p-ay-nt', 'green', 'All 5 findings fixed. Put the colour in a design token, so the fix reaches every component.');
      }, wait: 3600 },
      { line: [2, 7, 15, 18], say: 'Re-test like a user: with the <b>keyboard only</b>, ' + AY_KB_AFTER + ' of ' + AY_TASKS + ' tasks now work (before: ' + AY_KB_BEFORE + '). Then try a real screen reader such as NVDA or VoiceOver.', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-fc treact-p-ay-sc treact-p-ay-nt'); ayFix(a, 5); ayFocus(a, 3); ayScore(a, 2);
        aySr(a, '“Booked: 2 Dec, 14:00”');
        note(a, 'treact-p-ay-nt', 'blue', 'Automated checkers such as axe catch only part of the issues. Focus order and announcements need a person.');
      }, wait: 3800 },
      { line: [2, 18], say: 'Most fixes were <b>plain HTML</b>, not extra libraries: button, label, dialog, live region.', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-fc treact-p-ay-sc treact-p-ay-nt treact-p-ay-moral'); ayFix(a, 5); ayFocus(a, 3); ayScore(a, 2);
        aySr(a, '“Booked: 2 Dec, 14:00”');
        note(a, 'treact-p-ay-nt', 'blue', 'Automated checkers such as axe catch only part of the issues. Focus order and announcements need a person.');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Testing components ======================= */
  var TS_SUITE = [['Unit', 140, 2], ['Component', 60, 9], ['End-to-end', 8, 95]];   /* tests, seconds in CI */
  var TS_TOTAL = TS_SUITE.reduce(function (s, r) { return s + r[1]; }, 0);
  var TS_BRITTLE = 14, TS_USER = 0, TS_PRICE = 480;
  if (TS_TOTAL !== 208 || TS_SUITE[0][1] / TS_TOTAL < 0.6 || TS_BRITTLE !== 14) throw new Error('testing: data');
  var tsFlow = ids('treact-p-ts-f', 4);
  var TS_ALL = 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-ms treact-p-ts-q treact-p-ts-br treact-p-ts-su treact-p-ts-nt treact-p-ts-moral';
  var tsPaint = painter(TS_ALL);
  var tsSteps = function (a, n) {
    tsFlow.forEach(function (id, i) { a.text(id + 's', i < n ? '✓' : '·'); tone(a, id, i < n ? 'green' : 'gray'); });
  };
  var tsBadge = function (a, done) {
    a.text('treact-p-ts-bd', done ? '1 item in cart' : '0 items in cart'); tone(a, 'treact-p-ts-bd', done ? 'green' : 'gray');
  };
  var tsBars = function (a, on) {
    TS_SUITE.forEach(function (r, i) { a.css('treact-p-ts-u' + i + 'b', 'width', on ? (100 * r[1] / TS_SUITE[0][1]).toFixed(1) + '%' : '0%'); });
  };
  var FLOW = ['render(&lt;Menu /&gt;)', 'getByRole(\'button\')', 'user.click(button)', 'findByText(/1 item/)'];

  S.push({
    level: 'pro', id: 'testing', title: 'Testing Components', pillar: 'Quality', file: 'Menu.test.jsx',
    tag: 'Test what the user sees: render, find by <b>role</b>, act with <b>userEvent</b>, mock the network with <b>MSW</b>, and wait for the result. Skip implementation details.',
    code: [
      '// Menu.test.jsx · Vitest + React Testing Library',
      'import { render, screen } from \'@testing-library/react\';',
      'import userEvent from \'@testing-library/user-event\';',
      'import { http, HttpResponse } from \'msw\';',
      'import { server } from \'./mocks/server\';',
      '',
      'test(\'adds a latte to the cart\', async () => {',
      '  server.use(http.post(\'/api/cart\', () =>',
      '    HttpResponse.json({ items: 1 })));',
      '  const user = userEvent.setup();',
      '  render(<Menu />);',
      '  await user.click(',
      '    screen.getByRole(\'button\', { name: /add latte/i }));',
      '  expect(await screen.findByText(/1 item in cart/i))',
      '    .toBeInTheDocument();',
      '});'
    ].join('\n'),
    html:
      I('treact-p-ts-hl', 20, 8, 'Sakura Coffee (fictional) · order app', { cls: 'label hidden' }) +
      I('treact-p-ts-ph', 20, 34, '<div class="hd">Sakura Coffee</div><div class="field"><i>Latte</i><b>¥' + TS_PRICE + '</b></div>' +
        '<div class="treact-p-btnrow"><span class="treact-p-btn" id="treact-p-ts-btn">' + 'Add latte' + '</span></div>' +
        '<div class="treact-p-btnrow"><span class="treact-p-st" id="treact-p-ts-bd">–</span></div>', { w: 220, cls: 'card amber hidden' }) +
      I('treact-p-ts-fl', 260, 34, '<div class="hd">Test steps</div>' + FLOW.map(function (f, i) {
        return '<div class="treact-p-frow" id="treact-p-ts-f' + i + '"><code>' + f + '</code><b id="treact-p-ts-f' + i + 's">·</b></div>';
      }).join(''), { w: 260, cls: 'card blue hidden' }) +
      I('treact-p-ts-ms', 540, 34, '<div class="hd">MSW · mock API</div><code class="treact-p-mono">POST /api/cart → { items: 1 }</code>', { w: 240, cls: 'card purple hidden' }) +
      I('treact-p-ts-q', 540, 120, '<div class="hd">Query priority</div>' +
        '<div class="treact-p-ql"><b>1</b> getByRole</div><div class="treact-p-ql"><b>2</b> getByLabelText</div>' +
        '<div class="treact-p-ql"><b>3</b> getByText</div><div class="treact-p-ql"><b>4</b> getByTestId <small>(last resort)</small></div>', { w: 240, cls: 'card green hidden' }) +
      I('treact-p-ts-br', 260, 244, '<div class="hd">Refactor: useState → useReducer</div>' +
        '<div class="field"><i>Tests that read internal state</i><b class="treact-p-st red">' + TS_BRITTLE + ' broke</b></div>' +
        '<div class="field"><i>Tests that act like a user</i><b class="treact-p-st green">' + TS_USER + ' broke</b></div>', { w: 520, cls: 'card red hidden' }) +
      I('treact-p-ts-su', 260, 244, '<div class="hd">Test suite · ' + TS_TOTAL + ' tests</div>' + TS_SUITE.map(function (r, i) {
        return '<div class="treact-p-brow"><span class="treact-p-bl">' + r[0] + '</span><span class="treact-p-bar"><i id="treact-p-ts-u' + i + 'b"></i></span>' +
          '<b class="treact-p-bv">' + r[1] + '</b><small class="treact-p-bs">' + r[2] + ' s</small></div>';
      }).join(''), { w: 520, cls: 'card blue hidden' }) +
      noteBox('treact-p-ts-nt', 20, 244, 220) +
      moral('treact-p-ts-moral', 'Test behaviour, not implementation: find by role, act like a user.'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'Sakura Coffee (fictional) ships an <b>Add latte</b> button. The test should prove what a customer sees, using <b>Vitest</b> and <b>React Testing Library</b>.', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-fl treact-p-ts-nt'); tsSteps(a, 0); tsBadge(a, false); tsBars(a, false); a.rm('treact-p-ts-btn', 'glow');
        note(a, 'treact-p-ts-nt', 'amber', 'Four steps, like a person: open the menu, find the button, click it, check the cart.');
      }, wait: 3400 },
      { line: [10], say: '<code>render()</code> mounts the component into <b>jsdom</b>, a fake browser DOM. No window opens, but React renders for real.', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-nt'); tsSteps(a, 1); tsBadge(a, false); tsBars(a, false); a.rm('treact-p-ts-btn', 'glow');
        note(a, 'treact-p-ts-nt', 'blue', 'Wrap it in the same providers as the app (router, query client), or the component will not render.');
      }, wait: 3200 },
      { line: [11, 12], say: 'Find elements the way users do: <code>getByRole</code> with the accessible name. If the test cannot find the button by role, a screen reader user cannot either.', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-q treact-p-ts-nt'); tsSteps(a, 2); tsBadge(a, false); tsBars(a, false); a.add('treact-p-ts-btn', 'glow');
        note(a, 'treact-p-ts-nt', 'green', 'Role queries make your tests an accessibility check for free.');
      }, wait: 3600 },
      { line: [9, 11], say: '<code>user.click</code> fires the full event sequence a real click makes (pointer, focus, click), so handlers run as in the browser.', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-q treact-p-ts-nt'); tsSteps(a, 3); tsBadge(a, false); tsBars(a, false); a.add('treact-p-ts-btn', 'glow');
        a.flash('treact-p-ts-btn');
        note(a, 'treact-p-ts-nt', 'blue', 'Prefer <code>userEvent</code> to <code>fireEvent</code>: one call, the whole realistic sequence.');
      }, wait: 3200 },
      { line: [7, 8], say: 'The click sends a request. <b>MSW</b> (Mock Service Worker) catches it at the network layer and returns <code>{ items: 1 }</code>.', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-ms treact-p-ts-nt'); tsSteps(a, 3); tsBadge(a, false); tsBars(a, false); a.rm('treact-p-ts-btn', 'glow');
        a.send('treact-p-ts-btn', 'treact-p-ts-ms', 'POST');
        a.later(800, function () { a.send('treact-p-ts-ms', 'treact-p-ts-bd', '{ items: 1 }', 'ok'); });
        note(a, 'treact-p-ts-nt', 'purple', 'The component code runs unchanged, with no mocked fetch inside it. The same handlers can serve the dev server.');
      }, wait: 3600 },
      { line: [13, 14], say: '<code>findByText</code> waits for the async update (it retries for up to 1 second by default). The cart shows “1 item”, and the test <b>passes</b>.', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-ms treact-p-ts-nt'); tsSteps(a, 4); tsBadge(a, true); tsBars(a, false); a.rm('treact-p-ts-btn', 'glow');
        note(a, 'treact-p-ts-nt', 'green', 'Use <code>findBy</code> for things that appear later, <code>queryBy</code> to check something is absent.');
      }, wait: 3400 },
      { line: [6], say: 'Do not test <b>implementation details</b>. When the team moved from useState to useReducer, ' + TS_BRITTLE + ' tests that read internal state broke, though the app worked.', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-br treact-p-ts-nt'); tsSteps(a, 4); tsBadge(a, true); tsBars(a, false); a.rm('treact-p-ts-btn', 'glow');
        note(a, 'treact-p-ts-nt', 'red', 'A test that fails when the code is fine teaches the team to ignore red builds.');
      }, wait: 3600 },
      { line: [0], say: 'Suite shape: many fast <b>unit and component</b> tests, and a few slow <b>end-to-end</b> tests (for example Playwright) for the key journeys only.', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-su treact-p-ts-nt'); tsSteps(a, 4); tsBadge(a, true); a.rm('treact-p-ts-btn', 'glow');
        a.later(250, function () { tsBars(a, true); });
        note(a, 'treact-p-ts-nt', 'blue', TS_SUITE[2][1] + ' end-to-end tests take ' + TS_SUITE[2][2] + ' s; ' + (TS_SUITE[0][1] + TS_SUITE[1][1]) + ' unit and component tests take ' + (TS_SUITE[0][2] + TS_SUITE[1][2]) + ' s.');
      }, wait: 3600 },
      { line: [12, 13], say: 'A good component test reads like a user story, and survives a refactor.', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-su treact-p-ts-nt treact-p-ts-moral'); tsSteps(a, 4); tsBadge(a, true); tsBars(a, true); a.rm('treact-p-ts-btn', 'glow');
        note(a, 'treact-p-ts-nt', 'blue', TS_SUITE[2][1] + ' end-to-end tests take ' + TS_SUITE[2][2] + ' s; ' + (TS_SUITE[0][1] + TS_SUITE[1][1]) + ' unit and component tests take ' + (TS_SUITE[0][2] + TS_SUITE[1][2]) + ' s.');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Structuring a mid-size app ======================= */
  var AS_Q = ['Q1', 'Q2', 'Q3', 'Q4'];
  var AS_N = [20, 45, 80, 120];                          /* components at the end of each quarter */
  var AS_TYPE = ['src/', '  components/ (120 files)', '  hooks/', '  services/', '  utils/', '  pages/'];
  var AS_TYPE_HOT = [1, 2, 3, 4, 5];                     /* folders a shipment-filter change touches */
  var AS_FEAT = ['src/', '  app/', '  features/', '    shipments/', '    invoices/', '    auth/', '  shared/ui/', '  shared/lib/'];
  var AS_FEAT_HOT = [3];
  if (AS_N[0] !== 20 || AS_N[3] !== 120 || AS_TYPE_HOT.length !== 5 || AS_FEAT_HOT.length !== 1 || AS_TYPE[1].indexOf(String(AS_N[3])) < 0) throw new Error('app-structure: data');
  var AS_ALL = 'treact-p-as-hl treact-p-as-gr treact-p-as-ty treact-p-as-fe treact-p-as-sp treact-p-as-bd treact-p-as-nt treact-p-as-moral';
  var asPaint = painter(AS_ALL);
  var asTyIds = ids('treact-p-as-t', AS_TYPE.length), asFeIds = ids('treact-p-as-f', AS_FEAT.length), asSpIds = ids('treact-p-as-s', 4);
  var asHot = function (a, list, hot, tn) { list.forEach(function (id, i) { if (hot.indexOf(i) >= 0) { a.add(id, 'treact-p-hot'); tone(a, id, tn); } else { a.rm(id, 'treact-p-hot'); tone(a, id, ''); } }); };
  var asGrow = function (a, on) { AS_N.forEach(function (n, i) { a.css('treact-p-as-g' + i + 'b', 'height', on ? (100 * n / AS_N[3]).toFixed(1) + '%' : '0%'); }); };
  var asState = function (a, n) { asSpIds.forEach(function (id, i) { if (i < n) a.rm(id, 'dim'); else a.add(id, 'dim'); }); };

  S.push({
    level: 'pro', id: 'app-structure', title: 'Structuring a Mid-Size App', pillar: 'Architecture', file: 'structure.js',
    tag: 'When an app grows from 20 to 120 components: group code by <b>feature</b>, keep shared UI plain, give each kind of state <b>one home</b>, and guard the boundaries.',
    code: [
      '// src/ · feature folders (Minato portal, fictional)',
      '// app/          routes, providers, layout',
      '// features/',
      '//   shipments/  components/, hooks/, api.js, index.js',
      '//   invoices/   components/, hooks/, api.js, index.js',
      '//   auth/',
      '// shared/ui/    Button, Table, Dialog (no business logic)',
      '// shared/lib/   http client, date helpers',
      '',
      '// features/shipments/api.js · server state',
      'export function useShipments(filters) {',
      '  return useQuery({',
      '    queryKey: [\'shipments\', filters],',
      '    queryFn: () => http.get(\'/shipments\', { params: filters }),',
      '  });',
      '}',
      '',
      '// features/shipments/index.js · the public API',
      'export { ShipmentTable } from \'./components/ShipmentTable\';',
      'export { useShipments } from \'./api\';',
      '',
      '// lint: import other features only via their index.js'
    ].join('\n'),
    html:
      I('treact-p-as-hl', 20, 8, 'Minato Logistics (fictional) · shipment portal for business customers', { cls: 'label hidden' }) +
      I('treact-p-as-gr', 20, 34, '<div class="hd">Components in the app</div><div class="treact-p-gcols">' + AS_Q.map(function (q, i) {
        return '<div class="treact-p-gcol"><b>' + AS_N[i] + '</b><span class="treact-p-gbar"><i id="treact-p-as-g' + i + 'b"></i></span><small>' + q + '</small></div>';
      }).join('') + '</div>', { w: 500, cls: 'card blue hidden' }) +
      I('treact-p-as-ty', 20, 158, '<div class="hd">By type</div>' + AS_TYPE.map(function (l, i) {
        return '<div class="treact-p-tree" id="treact-p-as-t' + i + '">' + l + '</div>';
      }).join(''), { w: 240, cls: 'card gray hidden' }) +
      I('treact-p-as-fe', 280, 158, '<div class="hd">By feature</div>' + AS_FEAT.map(function (l, i) {
        return '<div class="treact-p-tree" id="treact-p-as-f' + i + '">' + l + '</div>';
      }).join(''), { w: 240, cls: 'card green hidden' }) +
      I('treact-p-as-sp', 540, 34, '<div class="hd">Where state lives</div>' +
        [['Server data', 'TanStack Query'], ['Filters, page', 'URL'], ['Open or closed', 'useState'], ['User, theme', 'context']].map(function (r, i) {
          return '<div class="treact-p-srow" id="treact-p-as-s' + i + '"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>';
        }).join(''), { w: 240, cls: 'card purple hidden' }) +
      I('treact-p-as-bd', 540, 250, '<div class="hd">Imports from invoices/</div>' +
        '<div class="treact-p-imp green"><code>shipments/index.js</code><b>✓</b></div>' +
        '<div class="treact-p-imp red"><code>shipments/components</code><b>✗</b></div>', { w: 240, cls: 'card amber hidden' }) +
      noteBox('treact-p-as-nt', 20, 346, 500) +
      moral('treact-p-as-moral', 'Group by feature, keep shared UI plain, give each kind of state one home.'),
    steps: [
      { line: [0], say: 'Minato Logistics (fictional) shipment portal: <b>' + AS_N[0] + '</b> components at launch, <b>' + AS_N[3] + '</b> a year later, and three squads working in it.', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-gr treact-p-as-nt');
        a.later(250, function () { asGrow(a, true); });
        note(a, 'treact-p-as-nt', 'amber', 'Builds are slow to review and changes collide. Time to look at the structure.');
      }, wait: 3400 },
      { line: [0], say: 'Folders by <b>type</b> (components/, hooks/, …) look tidy at first. Now one shipment filter change touches <b>' + AS_TYPE_HOT.length + '</b> folders.', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-gr treact-p-as-ty treact-p-as-nt'); asGrow(a, true);
        asHot(a, asTyIds, AS_TYPE_HOT, 'red');
        note(a, 'treact-p-as-nt', 'red', 'Every squad edits the same folders, so pull requests overlap.');
      }, wait: 3400 },
      { line: [1, 2, 3, 4, 5], say: 'Folders by <b>feature</b>: everything for shipments lives together. The same change stays in <b>' + AS_FEAT_HOT.length + '</b> folder, and one squad can own it.', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-gr treact-p-as-ty treact-p-as-fe treact-p-as-nt'); asGrow(a, true);
        asHot(a, asTyIds, AS_TYPE_HOT, 'red'); asHot(a, asFeIds, AS_FEAT_HOT, 'green');
        note(a, 'treact-p-as-nt', 'green', 'Deleting a feature becomes deleting one folder.');
      }, wait: 3400 },
      { line: [6, 7], say: '<code>shared/ui</code> holds plain building blocks (Button, Table, Dialog): no fetching, no business rules, so every feature can use them.', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-gr treact-p-as-ty treact-p-as-fe treact-p-as-nt'); asGrow(a, true);
        asHot(a, asTyIds, AS_TYPE_HOT, 'red'); asHot(a, asFeIds, [6, 7], 'blue');
        note(a, 'treact-p-as-nt', 'blue', 'Move code to shared/ only when a second feature needs it.');
      }, wait: 3400 },
      { line: [9, 10, 11, 12, 13, 14, 15], say: 'Keep <b>server data</b> in a data layer such as TanStack Query: caching, loading and refetching live in one hook, not in fetch calls spread across components.', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-ty treact-p-as-fe treact-p-as-sp treact-p-as-nt');
        asHot(a, asTyIds, [], ''); asHot(a, asFeIds, AS_FEAT_HOT, 'green'); asState(a, 1);
        note(a, 'treact-p-as-nt', 'purple', 'The query key includes the filters, so each filter set is cached on its own.');
      }, wait: 3600 },
      { line: [12], say: 'Then give every other kind of state one home: filters in the <b>URL</b> (shareable links), open or closed in <b>useState</b>, the current user in <b>context</b>.', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-ty treact-p-as-fe treact-p-as-sp treact-p-as-nt');
        asHot(a, asTyIds, [], ''); asHot(a, asFeIds, AS_FEAT_HOT, 'green'); asState(a, 4);
        note(a, 'treact-p-as-nt', 'purple', 'Copying server data into a global store is the usual source of stale screens.');
      }, wait: 3600 },
      { line: [17, 18, 19, 21], say: 'Each feature exposes a <b>public API</b> in its <code>index.js</code>. A lint rule blocks imports of another feature’s internals.', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-ty treact-p-as-fe treact-p-as-sp treact-p-as-bd treact-p-as-nt');
        asHot(a, asTyIds, [], ''); asHot(a, asFeIds, [3, 4], 'amber'); asState(a, 4);
        note(a, 'treact-p-as-nt', 'amber', 'The shipments squad can rename its files freely; only index.js is a promise.');
      }, wait: 3600 },
      { line: [0], say: 'Trade-off: this costs some setup. Move to it as the app and the team grow, not on day one with ' + AS_N[0] + ' components.', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-gr treact-p-as-fe treact-p-as-sp treact-p-as-bd treact-p-as-nt'); asGrow(a, true);
        asHot(a, asFeIds, [], ''); asState(a, 4);
        note(a, 'treact-p-as-nt', 'blue', 'A small app can start with one folder per page and split later.');
      }, wait: 3400 },
      { line: [3, 10, 18], say: 'Structure is for <b>people</b>: it lets each squad change its feature without stepping on the others.', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-gr treact-p-as-fe treact-p-as-sp treact-p-as-bd treact-p-as-nt treact-p-as-moral'); asGrow(a, true);
        asHot(a, asFeIds, [], ''); asState(a, 4);
        note(a, 'treact-p-as-nt', 'blue', 'A small app can start with one folder per page and split later.');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'stale-closure': {
      facts: [
        ['Stale closure', 'A function that keeps the values of the render it was created in, even after newer renders.'],
        ['Functional updater', '<code>setX(prev =&gt; next)</code>: React passes the latest state, so the callback needs no dependency.'],
        ['Object.is', 'How React compares each dependency. A new object or array is never equal to the old one.'],
        ['exhaustive-deps', 'The lint rule in eslint-plugin-react-hooks that checks effect dependency lists.']
      ],
      pitfalls: [
        'Silencing the lint rule with an empty <code>[]</code> instead of fixing the reason it complains.',
        'Putting objects, arrays or inline functions made during render into a dependency list.',
        'Forgetting a cleanup: late responses from an old request can overwrite newer data.'
      ],
      uses: [
        'Timers, polling and websockets on live dashboards.',
        'Data fetching on filter changes, where an incident can multiply API traffic.'
      ],
      interview: [
        { q: 'Why does <code>setCount(count + 1)</code> inside a <code>setInterval</code> with empty deps stop at 1?', a: 'The callback closes over <code>count</code> from the first render (0) and is never recreated. Use <code>setCount(c =&gt; c + 1)</code>.' },
        { q: 'How do you stop an effect that runs after every render?', a: 'Find the dependency that is recreated each render. Depend on primitives, create the object inside the effect, or memoise it with <code>useMemo</code>.' }
      ]
    },
    'a11y': {
      facts: [
        ['Accessible name', 'What a screen reader announces for an element: button text, a label or aria-label.'],
        ['Live region', 'An element whose changes are read out. <code>role="status"</code> is polite; <code>role="alert"</code> interrupts.'],
        ['Contrast (AA)', 'At least 4.5:1 for normal text and 3:1 for large text.'],
        ['JIS X 8341-3', 'Japan’s web accessibility standard; its 2016 edition matches WCAG 2.0.']
      ],
      pitfalls: [
        'A clickable <code>div</code> or <code>span</code> instead of a <code>button</code> or a link.',
        'Placeholder text used as the only label.',
        'Custom modals that leave focus behind them or do not return it on close.',
        'Trusting an automated checker score alone.'
      ],
      uses: [
        'Public-sector and education sites, where an accessibility standard is part of the contract.',
        'Design systems: fix a Button or Dialog once and every screen improves.'
      ],
      interview: [
        { q: 'When should you use ARIA attributes?', a: 'When no native HTML element does the job. Native elements bring role, focus and keyboard support; ARIA only adds meaning, not behaviour.' },
        { q: 'What must a modal dialog do with focus?', a: 'Move focus inside when it opens, keep Tab inside while open, close on Escape, and return focus to the element that opened it.' }
      ]
    },
    'testing': {
      facts: [
        ['React Testing Library', 'Renders components and finds elements the way users do: by role, label and text.'],
        ['userEvent', 'Simulates full user interactions (pointer, keyboard, focus), not single DOM events.'],
        ['findBy / queryBy', '<code>findBy</code> waits for something to appear; <code>queryBy</code> returns null when it is absent.'],
        ['MSW', 'Mock Service Worker: intercepts network requests in tests and in the browser, outside your code.']
      ],
      pitfalls: [
        'Asserting on state variables, hook calls or CSS class names: the tests break on every refactor.',
        'Using <code>getByTestId</code> everywhere, so the tests stop checking accessibility.',
        'Fixed sleeps instead of <code>findBy</code> or <code>waitFor</code>, which make tests slow and flaky.'
      ],
      uses: [
        'Component tests in CI for every pull request (Vitest or Jest).',
        'A few end-to-end tests (Playwright, Cypress) for sign-in, checkout and other key journeys.'
      ],
      interview: [
        { q: 'What is an implementation detail in a component test?', a: 'Anything a user cannot see or do: state names, internal functions, which hook is used. Test inputs and visible outputs instead.' },
        { q: 'Why mock the network with MSW instead of mocking fetch?', a: 'The component runs its real code path, the mocks can be reused in development, and switching HTTP clients does not break tests.' }
      ]
    },
    'app-structure': {
      facts: [
        ['Feature folder', 'One folder per business feature with its own components, hooks and API calls.'],
        ['Public API', 'An index.js that lists what other features may import; everything else is private.'],
        ['Server state', 'Data owned by the server; cache it with a data library (TanStack Query, SWR) instead of copying it into a store.'],
        ['URL state', 'Filters, sort and page in the URL, so links can be shared and the back button works.']
      ],
      pitfalls: [
        'Starting with a heavy architecture for a small app.',
        'A shared/ folder that slowly fills with business logic.',
        'Copying server data into global state, then fighting to keep it fresh.',
        'Deep relative imports into another feature’s internals.'
      ],
      uses: [
        'Client portals and admin apps that several squads extend over years.',
        'Splitting ownership with CODEOWNERS per feature folder.'
      ],
      interview: [
        { q: 'Feature folders or type folders: which and why?', a: 'Type folders are fine when small. As an app grows, feature folders keep related code together, reduce collisions between teams and make deleting a feature easy.' },
        { q: 'Where should a list filter live?', a: 'Usually in the URL search params: it survives reloads, can be shared, and works with the back button.' }
      ]
    }
  });
})();
